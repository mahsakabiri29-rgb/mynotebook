import path from 'node:path';
import { spawn } from 'node:child_process';

const api = spawn(process.execPath, ['server/api-server.mjs'], {
  stdio: 'inherit',
  env: process.env,
});

const astro = spawn(process.execPath, [path.resolve('node_modules/astro/astro.js'), 'dev'], {
  stdio: 'inherit',
  env: process.env,
});

let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  api.kill();
  astro.kill();
  process.exitCode = code;
}

api.on('error', (error) => {
  console.error('Could not start the booking API:', error.message);
  stop(1);
});
astro.on('error', (error) => {
  console.error('Could not start Astro:', error.message);
  stop(1);
});
api.on('exit', (code) => {
  if (!stopping) stop(code ?? 1);
});
astro.on('exit', (code) => {
  if (!stopping) stop(code ?? 0);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => stop(0));
}
