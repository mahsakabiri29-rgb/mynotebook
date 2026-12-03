import fs from 'node:fs';
import { spawn } from 'node:child_process';

const realDir = fs.realpathSync('C:\\daftarche');
const child = spawn('npm.cmd', ['run', 'dev'], {
  cwd: realDir,
  stdio: 'inherit',
  shell: true,
});

child.on('exit', (code) => process.exit(code ?? 0));
