const {upload} = require('./upload');
const {readFileSync} = require('fs');
const {join} = require('path');

const terminalInstances = new Set();
const listenerKey = Symbol.for('hyper-ssh-image-paste.listener');
let uploading = false;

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
  const {clipboard} = require('electron');
  if (win[listenerKey]) win.removeEventListener('paste', win[listenerKey], true);

  const paste = async (event) => {
    const instance = [...terminalInstances].find(({props, term}) =>
      props.isTermActive && term?.element?.contains(event.target));
    if (!instance) return;
    const terminal = instance.term;
    if (!terminal.modes?.bracketedPasteMode) return;

    let host;
    try {
      const {profiles} = JSON.parse(readFileSync(join(__dirname, 'settings.json'), 'utf8'));
      if (profiles && Object.hasOwn(profiles, win.profileName)) host = profiles[win.profileName];
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('hyper-ssh-image-paste:', error);
      return;
    }
    if (!host) return;

    const image = clipboard.readImage();
    if (image.isEmpty()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (uploading) return;

    uploading = true;
    try {
      const png = image.toPNG();
      if (png.length > 20 * 1024 * 1024) throw new Error('PNG 超过 20 MiB');
      const path = await upload(host, png);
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
