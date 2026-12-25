import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const api = spawn(npmCmd, ['run', 'server'], { stdio: 'inherit', shell: isWin });
const web = spawn(npmCmd, ['run', 'dev'], { stdio: 'inherit', shell: isWin });

function shutdown() {
  api.kill('SIGTERM');
  web.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

api.on('exit', (code) => {
  if (code && code !== 0) console.error(`[dev-all] API exited with code ${code}`);
});
web.on('exit', (code) => {
  if (code && code !== 0) console.error(`[dev-all] Web exited with code ${code}`);
});
