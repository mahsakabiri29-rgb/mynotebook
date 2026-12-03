// Auto-sync watcher for GitHub (origin main)
// Polls git status every 30s, waits for 20s of quiet stability, then commits & pushes.
// Single-instance via .autosync.lock (PID check). Safe when offline: commits locally and pushes once online.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = fs.realpathSync(path.resolve(__dirname, '..'));
const LOCK_FILE = path.join(REPO, '.autosync.lock');
const LOG_FILE = path.join(REPO, '.autosync-log.txt');
const GIT_LOCK = path.join(REPO, '.git', 'index.lock');

const POLL_MS = 30_000;
const QUIET_MS = 20_000;
const MAX_LOG_LINES = 200;

function nowStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function log(msg) {
  const line = `[${nowStamp()}] ${msg}\n`;
  try {
    fs.appendFileSync(LOG_FILE, line, 'utf8');
    const lines = fs.readFileSync(LOG_FILE, 'utf8').split('\n');
    if (lines.length > MAX_LOG_LINES + 20) {
      fs.writeFileSync(LOG_FILE, lines.slice(-MAX_LOG_LINES).join('\n'), 'utf8');
    }
  } catch {
    // ignore log errors
  }
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireLock() {
  if (fs.existsSync(LOCK_FILE)) {
    const raw = fs.readFileSync(LOCK_FILE, 'utf8').trim();
    const pid = Number.parseInt(raw, 10);
    if (isPidAlive(pid)) {
      process.exit(0);
    }
  }
  fs.writeFileSync(LOCK_FILE, String(process.pid), 'utf8');
}

function releaseLock() {
  try {
    if (fs.existsSync(LOCK_FILE)) {
      const pid = Number.parseInt(fs.readFileSync(LOCK_FILE, 'utf8').trim(), 10);
      if (pid === process.pid) fs.unlinkSync(LOCK_FILE);
    }
  } catch {
    // ignore
  }
}

function git(args) {
  return execFileSync('git', args, {
    cwd: REPO,
    encoding: 'utf8',
    windowsHide: true,
    timeout: 60_000,
  }).trim();
}

let lastSnapshot = '';
let lastChangedAt = 0;
let busy = false;

function tick() {
  if (busy) return;
  if (fs.existsSync(GIT_LOCK)) return;
  busy = true;

  try {
    const status = git(['status', '--porcelain']);

    if (status) {
      if (status !== lastSnapshot) {
        lastSnapshot = status;
        lastChangedAt = Date.now();
        return;
      }

      if (Date.now() - lastChangedAt < QUIET_MS) {
        return;
      }

      // Stable changes ready to commit
      const fileCount = status.split('\n').filter(Boolean).length;
      git(['add', '-A']);

      let hasStaged = true;
      try {
        execFileSync('git', ['diff', '--cached', '--quiet'], {
          cwd: REPO,
          windowsHide: true,
        });
        hasStaged = false;
      } catch {
        hasStaged = true;
      }

      if (hasStaged) {
        const stamp = nowStamp().slice(0, 16);
        const msg = `همگام‌سازی خودکار (${stamp}) — ${fileCount} فایل`;
        git(['commit', '-m', msg]);
        log(`COMMIT OK: ${msg}`);
      }

      lastSnapshot = '';
      lastChangedAt = 0;
    } else {
      lastSnapshot = '';
      lastChangedAt = 0;
    }

    // Push any unpushed commits (including ones committed while offline)
    const aheadRaw = git(['rev-list', '--count', 'origin/main..HEAD']);
    const ahead = Number.parseInt(aheadRaw, 10) || 0;
    if (ahead > 0) {
      git(['push', 'origin', 'main']);
      log(`PUSH OK: ${ahead} commit(s) pushed to origin/main`);
    }
  } catch (err) {
    const detail = (err && err.stderr ? String(err.stderr) : err?.message || String(err))
      .replace(/\s+/g, ' ')
      .slice(0, 240);
    log(`SYNC WARN: ${detail}`);
  } finally {
    busy = false;
  }
}

acquireLock();
log(`Auto-sync started (PID ${process.pid}) in ${REPO}`);

process.on('SIGINT', () => {
  releaseLock();
  process.exit(0);
});
process.on('SIGTERM', () => {
  releaseLock();
  process.exit(0);
});
process.on('exit', releaseLock);

tick();
setInterval(tick, POLL_MS);
