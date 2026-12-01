const {execFileSync} = require('child_process');
const {lstatSync} = require('fs');

function connectionForPane(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) return null;

  const uid = process.getuid();
  const directory = '/tmp/hyper-image-' + uid;
  try {
    const info = lstatSync(directory);
    if (!info.isDirectory() || info.uid !== uid || (info.mode & 0o777) !== 0o700) return null;

    // The pane's shell stays alive while SSH owns the terminal's foreground group.
    const foreground = execFileSync('/bin/ps', ['-p', String(pid), '-o', 'tpgid='], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 250
    }).trim();
    if (!/^[1-9][0-9]*$/.test(foreground)) return null;

    const path = directory + '/' + foreground;
    const socket = lstatSync(path);
    return socket.isSocket() && socket.uid === uid ? path : null;
  } catch {
    return null;
  }
}

module.exports = {connectionForPane};
