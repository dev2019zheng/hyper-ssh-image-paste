const {upload} = require('./upload');
const {connectionForPane} = require('./connection');
const {join} = require('path');

const terminalInstances = new Set();
const listenerKey = Symbol.for('hyper-ssh-image-paste.listener');
let uploading = false;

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
  const {clipboard} = require('electron');
  if (win[listenerKey]) win.removeEventListener('paste', win[listenerKey], true);

  const paste = async (event) => {
    const instance = [...terminalInstances].find(({props, term}) =>
      props.isTermActive && term?.element?.contains(event.target));
    if (!instance) return;
    const terminal = instance.term;
    if (!terminal.modes?.bracketedPasteMode) return;

    const image = clipboard.readImage();
    if (image.isEmpty()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (uploading) return;

    uploading = true;
    try {
      const png = image.toPNG();
      if (png.length > 20 * 1024 * 1024) throw new Error('PNG 超过 20 MiB');
      const pid = instance.props.imagePastePid;
      const connection = await connectionForPane(pid);
      if (!connection) throw new Error('当前窗格没有可用的 SSH 连接。请重开 Hyper 窗格后用 ssh 连接。');
      const path = await upload(connection, png);
      const sameConnection = instance.props.imagePastePid === pid &&
        await connectionForPane(pid).catch(() => null) === connection;
      if (sameConnection && terminalInstances.has(instance) && instance.term === terminal &&
          instance.props.isTermActive && win.document.hasFocus() &&
          terminal.element?.contains(win.document.activeElement) &&
          terminal.modes?.bracketedPasteMode) {
        terminal.paste(path);
      } else {
        new win.Notification('图片已上传，请手动粘贴路径', {body: path});
      }
    } catch (error) {
      new win.Notification('SSH 图片上传失败', {body: error.message});
    } finally {
      uploading = false;
    }
  };

  win[listenerKey] = paste;
  win.addEventListener('paste', paste, true);
};
