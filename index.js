const {upload} = require('./upload');
const {connectionForPane} = require('./connection');
const {join} = require('path');

const terminalInstances = new Set();
const listenerKey = Symbol.for('hyper-ssh-image-paste.listener');
const uploads = new WeakSet();
const connectionEvent = 'hyper-ssh-image-paste:connection';
const uploadEvent = 'hyper-ssh-image-paste:upload';
const maxPngBytes = 20 * 1024 * 1024;

exports.onApp = () => {
  if (process.platform !== 'darwin') return;
  const {ipcMain} = require('electron');
  if (ipcMain[listenerKey]) ipcMain.removeListener(connectionEvent, ipcMain[listenerKey]);
  ipcMain[listenerKey] = (event, pid) => {
    event.returnValue = connectionForPane(pid);
  };
  ipcMain.on(connectionEvent, ipcMain[listenerKey]);

  ipcMain.removeHandler(uploadEvent);
  ipcMain.handle(uploadEvent, (_event, pid, socket, png) => {
    if (!ArrayBuffer.isView(png) || png.byteLength > maxPngBytes) throw new Error('PNG 超过 20 MiB');
    if (!socket || connectionForPane(pid) !== socket) throw new Error('当前窗格的 SSH 连接已改变');
    return upload(socket, Buffer.from(png));
  });
};

exports.decorateEnv = (env) => {
  if (process.platform !== 'darwin') return env;
  const bin = join(__dirname, 'bin');
  return {...env, HYPER_SSH_IMAGE_PASTE_BIN: bin, PATH: bin + ':' + (env.PATH || '/usr/bin:/bin')};
};

exports.getTermProps = (uid, parent, props) => ({
  ...props,
  imagePastePid: parent.sessions?.[uid]?.pid
});

exports.decorateTerm = (Term, {React}) => class ImagePasteTerm extends React.Component {
  captureTerm = (instance) => {
    if (this.instance) terminalInstances.delete(this.instance);
    this.instance = instance;
    if (instance) terminalInstances.add(instance);
    this.props.onDecorated?.(instance);
  };

  render() {
    return React.createElement(Term, {...this.props, onDecorated: this.captureTerm});
  }
};

exports.onRendererWindow = (win) => {
  if (process.platform !== 'darwin') return;
  const {clipboard, ipcRenderer} = require('electron');
  if (win[listenerKey]) win.removeEventListener('paste', win[listenerKey], true);

  const paste = async (event) => {
    const instance = [...terminalInstances].find(({props, term}) =>
      props.isTermActive && term?.element?.contains(event.target));
    if (!instance) return;
    const terminal = instance.term;
    if (!terminal.modes?.bracketedPasteMode) return;

    const image = clipboard.readImage();
    if (image.isEmpty()) return;
    const pid = instance.props.imagePastePid;
    // Decide during the paste event so a local pane keeps Hyper's native paste.
    const socket = ipcRenderer.sendSync(connectionEvent, pid);
    if (!socket) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (uploads.has(terminal)) return;

    uploads.add(terminal);
    try {
      const png = image.toPNG();
      if (png.length > maxPngBytes) throw new Error('PNG 超过 20 MiB');
      const path = await ipcRenderer.invoke(uploadEvent, pid, socket, png);
      if (terminalInstances.has(instance) && instance.term === terminal &&
          instance.props.isTermActive && instance.props.imagePastePid === pid &&
          win.document.hasFocus() &&
          terminal.element?.contains(win.document.activeElement) &&
          terminal.modes?.bracketedPasteMode && ipcRenderer.sendSync(connectionEvent, pid) === socket) {
        terminal.paste(path);
      }
    } catch (error) {
      console.warn('[hyper-ssh-image-paste]', error.message);
    } finally {
      uploads.delete(terminal);
    }
  };

  win[listenerKey] = paste;
  win.addEventListener('paste', paste, true);
};
