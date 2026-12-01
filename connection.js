const {execFile} = require('child_process');
const {lstat} = require('fs/promises');
const {promisify} = require('util');

const run = promisify(execFile);
const ps = async (args) => (await run('/bin/ps', args, {timeout: 3000})).stdout.trim();

async function connectionForPane(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) return null;
  const tty = await ps(['-p', String(pid), '-o', 'tty=']);
  if (!tty || tty === '??' || tty === '?') return null;

  const uid = process.getuid();
  const directory = '/tmp/hyper-image-' + uid;
  const info = await lstat(directory).catch(() => null);
  if (!info?.isDirectory() || info.uid !== uid || (info.mode & 0o777) !== 0o700) return null;

  const active = [];
  const processes = await ps(['-t', tty, '-o', 'pid=,stat=']);
  for (const line of processes.split('\n')) {
    const [processId, status] = line.trim().split(/\s+/);
    if (!/^\d+$/.test(processId) || !status?.includes('+')) continue;
    const path = directory + '/' + processId;
    const socket = await lstat(path).catch(() => null);
    if (socket?.isSocket() && socket.uid === uid) active.push(path);
  }
  return active.length === 1 ? active[0] : null;
}

module.exports = {connectionForPane};
