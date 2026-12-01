const {upload} = require('./upload');
const terminalInstances = new Set();
const listenerKey = Symbol.for('hyper-ssh-image-paste.listener');
let uploading = false;

function selectDestination(document) {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = `<form method="dialog">
    <label>图片上传目标（最终主机）<br>
      <input name="destination" placeholder="SSH 别名或 user@host" required autofocus>
    </label>
    <p><button value="cancel" formnovalidate>取消</button>
    <button value="upload">上传并粘贴</button></p>
  </form>`;
  const input = dialog.querySelector('input');
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      const destination = dialog.returnValue === 'upload' ? input.value.trim() : '';
      dialog.remove();
      resolve(destination);
    }, {once: true});
    document.body.appendChild(dialog);
    dialog.showModal();
  });
}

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
      const destination = await selectDestination(win.document);
      if (!destination || !terminalInstances.has(instance) || !instance.props.isTermActive) return;
      terminal.focus();
      const path = await upload(destination, png);
      if (terminalInstances.has(instance) && instance.term === terminal &&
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
