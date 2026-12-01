const {execFile} = require('child_process');

const remoteCommand = [
  'umask 077',
  'dir=$(mktemp -d /tmp/hyper-image.XXXXXXXXXX) || exit 1',
  'if cat > "$dir/image.png"; then printf "%s\\n" "$dir/image.png";',
  'else rm -f "$dir/image.png"; rmdir "$dir"; exit 1; fi'
].join('\n');

function upload(socket, png) {
  return new Promise((resolve, reject) => {
    // The only route is the existing mux socket, even if it closes during paste.
    const args = ['-F', '/dev/null', '-S', socket, '-T', '-o', 'BatchMode=yes',
      '-o', 'ProxyCommand=/usr/bin/false', 'hyper-image.invalid', `sh -c '${remoteCommand}'`];
    const child = execFile('/usr/bin/ssh', args, {timeout: 60000, maxBuffer: 65536},
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(stderr.trim() || error.message));
          return;
        }
        const lines = stdout.trimEnd().split('\n');
        const path = lines[lines.length - 1];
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
