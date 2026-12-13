import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const serviceFolders = {
  veneers: /^(?:veneers?|laminate|لم[یي]ن[یي]ت|زیبایی|لمینیت و زیبایی)$/i,
  biomimetic: /^(?:biomimetic|بایومیمتیک|بیومیمتیک)$/i,
  filling: /^(?:filling|restoration|ترمیم|ترمیم دندان)$/i,
  implant: /^(?:implants?|ایمپلنت|کاشت دندان)$/i,
  'root-canal': /^(?:root[ _-]canal|عصب[‌ ]?کشی|درمان ریشه)$/i,
  whitening: /^(?:whitening|bleaching|بلیچینگ|سفید[‌ ]?کردن دندان)$/i,
};

async function hashFile(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

async function readOptional(file) {
  try { return await readFile(file, 'utf8'); }
  catch (error) {
    if (error.code === 'ENOENT') return '';
    throw error;
  }
}

export async function scanClinicalCases(assets, automationDir, imageExtensions) {
  const groups = new Map();
  for (const asset of assets) {
    const folders = asset.relativePath.split('/').slice(0, -1);
    const [treatment, caseFolder] = folders;
    const serviceId = Object.entries(serviceFolders).find(([, rule]) => rule.test(treatment?.trim() ?? ''))?.[0] ?? null;
    const source = [treatment, caseFolder].filter(Boolean).join('/') || '.';
    const group = groups.get(source) ?? { source, serviceId, files: [] };
    const kind = imageExtensions.has(path.extname(asset.relativePath).toLowerCase()) ? 'image' : 'notes';
    group.files.push({ file: asset.relativePath, kind, sha256: await hashFile(asset.fullPath) });
    groups.set(source, group);
  }

  const dir = path.join(automationDir, 'clinical-review');
  await mkdir(dir, { recursive: true });
  const handled = JSON.parse(await readOptional(path.join(dir, 'handled.json')) || '{}');
  const pending = [];
  for (const group of [...groups.values()].sort((a, b) => a.source.localeCompare(b.source))) {
    group.files.sort((a, b) => a.file.localeCompare(b.file));
    const seen = new Set();
    const files = group.files.filter(file => {
      if (seen.has(file.sha256)) return false;
      seen.add(file.sha256);
      return true;
    });
    const entry = { ...group, files };
    const revision = createHash('sha256').update(JSON.stringify(entry)).digest('hex');
    if (handled[group.source] === revision) continue;

    const route = group.serviceId ? '/services/' + group.serviceId + '/#cases' : null;
    pending.push({ ...entry, route, revision });
  }

  const queuePath = path.join(dir, 'latest.json');
  const queue = JSON.stringify(pending, null, 2) + '\n';
  if (queue !== await readOptional(queuePath)) {
    const temporary = queuePath + '.' + process.pid;
    await writeFile(temporary, queue);
    await rename(temporary, queuePath);
  }
  return pending.length;
}
