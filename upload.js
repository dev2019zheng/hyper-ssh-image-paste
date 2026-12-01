const {execFile} = require('child_process');

const remoteCommand = [
  'umask 077',
  'dir=$(mktemp -d /tmp/hyper-image.XXXXXXXXXX) || exit 1',
  'if cat > "$dir/image.png"; then printf "%s\\n" "$dir/image.png";',
  'else rm -f "$dir/image.png"; rmdir "$dir"; exit 1; fi'
].join('\n');

function upload(destination, png) {
  if (!/^(?:[A-Za-z0-9_][A-Za-z0-9_.-]*@)?[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(destination)) {
    return Promise.reject(new Error('请输入 SSH 别名、主机名或 user@host'));
  }
  return new Promise((resolve, reject) => {
    const args = ['-T', '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes',
      '-o', 'ConnectTimeout=10', '-o', 'RemoteCommand=none',
      '-o', 'ClearAllForwardings=yes', destination, `sh -c '${remoteCommand}'`];
    const child = execFile('/usr/bin/ssh', args, {timeout: 60000, maxBuffer: 65536},
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(stderr.trim() || error.message));
          return;
        }
        const path = stdout.trim();
        if (!/^\/tmp\/hyper-image\.[A-Za-z0-9]{10}\/image\.png$/.test(path)) {
          reject(new Error('SSH 返回了无法识别的图片路径'));
          return;
        }
        resolve(path);
      });
    // execFile reports process failures. A closed pipe alone must not crash Hyper.
    child.stdin.on('error', () => {});
    child.stdin.end(png);
  });
}

module.exports = {upload};
