// Source tracking and private review drafts. Approval is a separate command.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, stat, writeFile, rename } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { prepareReview } from './content-review.mjs';
import { scanClinicalCases } from './clinical-intake.mjs';
import path from 'node:path';
import AdmZip from 'adm-zip';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const INBOX = path.resolve(process.env.DENTOTALK_CONTENT_INBOX || path.join(ROOT, 'inbox'));
const AUTOMATION_DIR = process.argv.includes('--fixture') ? path.dirname(INBOX) : path.join(ROOT, '.automation');
if (process.argv.includes('--fixture') && !AUTOMATION_DIR.startsWith(path.join(ROOT,'.automation')+path.sep)) throw Error('Fixture must be private');
const REPORT_DIR = path.join(AUTOMATION_DIR, 'reports');
const STATE_PATH = path.join(AUTOMATION_DIR, 'content-intake-state.json');
const REPORT_PATH = path.join(REPORT_DIR, 'latest-report.md');
const STATE_VERSION = 2;
const alphabetSource = 'برای دندانپزشکان/projects/adhesive dentistry A to Z';
const clinicalSource = 'خدمات مطب';
// These exact source editions already have chapters, even if a PDF is renamed.
const publishedAlphabet = new Map([
  ['21dfb8f1550cb172bda2717d8078a6df3a796022dcb7d5c203147a11449749ee','ch01-deep-caries-removal'],
  ['58b320b6c267b32befdb0533857c013249a36734acd87fe4344e29cfa9ee6f29','ch02-evolution-adhesive'],
  ['0815d71add1ca8f87196295cf88868fa49a17b4bc4363a5304cb91c265e9d268','ch03-immediate-dentin-sealing'],
  ['5af1a85bf74f255a5692f04b76ce9f4f21107b5f3ef0f2d0c90f741451cc2181','ch03-self-etch-adhesives'],
]);

if (!process.argv.includes('--dry-run')) {
  console.error('This scanner is dry-run only. Run: npm run content:dry-run');
  process.exit(2);
}

const collectionInfo = {
  everyone: { label: 'برای همه', target: 'src/content/everyone/' },
  professionals: { label: 'مطالعات متفرقه', target: 'src/content/professionals/' },
  alphabet: { label: 'پروژهٔ Alphabet of Adhesive Dentistry', target: 'src/content/alphabet/' },
  failsafe: { label: 'پروژهٔ Failure-Safe Dentistry', target: 'src/content/failsafe/' },
  abrz: { label: 'پروژهٔ ABRZ', target: 'src/content/abrz/' },
  notebook: { label: 'دفترچهٔ یادگیری', target: 'src/content/notebook/' },
};

const supported = new Set([
  '.pdf', '.doc', '.docx', '.md', '.mdx', '.txt',
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tif', '.tiff', '.avif', '.heic',
]);
const imageExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tif', '.tiff', '.avif', '.heic']);

const readJson = async (file, fallback) => {
  try { return JSON.parse(await readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return fallback; throw error; }
};

async function walk(dir, base = dir) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); }
  catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const found = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name.startsWith('~$') || entry.name === '_processed' || entry.name === 'node_modules') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...await walk(fullPath, base));
    else if (entry.isFile() && supported.has(path.extname(entry.name).toLowerCase())) {
      found.push({ fullPath, relativePath: path.relative(base, fullPath).replaceAll('\\', '/') });
    }
  }
  return found;
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function decodeXml(text) {
  return text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function extractDocx(buffer) {
  const zip = new AdmZip(buffer);
  const document = zip.getEntry('word/document.xml');
  if (!document) throw new Error('فایل Word بدنهٔ استاندارد document.xml ندارد.');
  const xml = zip.readAsText(document);
  const text = xml
    .replace(/<w:tab\b[^>]*\/>/g, '\t')
    .replace(/<w:br\b[^>]*\/>/g, '\n')
    .replace(/<\/w:tc>/g, ' | ')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '');
  return decodeXml(text).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

async function extractPdf(buffer) {
  const task = pdfjs.getDocument({ data: new Uint8Array(buffer), useSystemFonts: true });
  const doc = await task.promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber++) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '));
  }
  const metadata = await doc.getMetadata().catch(() => null);
  const result = { text: pages.join('\n'), pageCount: doc.numPages, metadataTitle: metadata?.info?.Title || '' };
  await task.destroy();
  return result;
}

function frontMatterTitle(text) {
  const match = text.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
  const title = match?.[1]?.match(/^title:\s*(.+)$/m)?.[1]?.trim();
  return title?.replace(/^['"]|['"]$/g, '') || '';
}

function normalize(text) {
  return text.toLowerCase().replace(/[\u200c\u200f\u202a-\u202e]/g, ' ')
    .replace(/[\u064a\u0649]/g, 'ی').replace(/\u0643/g, 'ک')
    .replace(/<[^>]*>/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
}

function fromFilename(filename) {
  return path.basename(filename, path.extname(filename)).replace(/[_.-]+/g, ' ').trim();
}

function classify(relativePath, text) {
  const folder = relativePath.split('/')[0].toLowerCase();
  if (['alphabet', 'failsafe', 'abrz'].includes(folder)) {
    return { collection: folder, confidence: 'بالا', reason: 'پوشهٔ پروژه را نویسنده مشخص کرده است.' };
  }
  const pathKey = normalize(relativePath);
  const content = normalize(text.slice(0, 100_000));
  const corpus = `${pathKey} ${content}`;
  const projectRules = [
    ['abrz', /\babrz\b|acid base resistant zone|ناحیه مقاوم به اسید و باز/],
    ['failsafe', /failure safe|failsafe|failure tolerant|fail safe|فیلر سیف/],
    ['alphabet', /alphabet of adhesive dentistry|الفبای ادهزیو|adhesive dentistry alphabet/],
  ];
  for (const [collection, rule] of projectRules) {
    if (rule.test(corpus)) return { collection, confidence: 'بالا', reason: 'نام/محتوا با پروژهٔ مطالعاتی موجود تطبیق دارد.' };
  }
  if (/\bnotebook\b|دفترچه یادگیری|تجربه بالینی|یادداشت شخصی|پرسش باز/.test(corpus)) {
    return { collection: 'notebook', confidence: 'متوسط', reason: 'نشانه‌های یادداشت شخصی یا دفترچه دیده شد.' };
  }
  if (/\beveryone\b|برای همه|راهنمای بیمار|سوال رایج|سؤال رایج|بیماران/.test(corpus)) {
    return { collection: 'everyone', confidence: 'متوسط', reason: 'نشانه‌های محتوای عمومی/بیمار دیده شد.' };
  }
  if (/\bprofessionals\b|دندانپزشکان|دندان پزشکان|مقاله|مطالعه|clinical|randomized|systematic review/.test(corpus)) {
    return { collection: 'professionals', confidence: 'متوسط', reason: 'موضوع تخصصی است، اما پروژهٔ مشخصی با اطمینان پیدا نشد.' };
  }
  return { collection: 'professionals', confidence: 'پایین', reason: 'پیشنهاد پیش‌فرض برای مطالعات متفرقه؛ بازبینی انسانی لازم است.' };
}

function privacyFlags(text, extension) {
  const flags = [];
  if (/نام بیمار|کد ملی|شماره پرونده|پرونده بیمار|patient name|medical record|patient id/i.test(text)) {
    flags.push('بازبینی محرمانگی: نشانهٔ اطلاعات بیمار در متن دیده شد.');
  }
  if (/\b\d{10}\b/.test(text) || /\b09\d{9}\b/.test(text) || /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text)) {
    flags.push('بازبینی محرمانگی: شناسه، شماره یا ایمیل احتمالی در متن دیده شد.');
  }
  if (imageExts.has(extension)) flags.push('تصویر با OCR یا تشخیص محتوای بصری بررسی نمی‌شود؛ مجوز و نبود اطلاعات بیمار باید دستی تأیید شود.');
  return flags;
}

function findExactDuplicate(text, existing) {
  const normalized = normalize(text);
  if (!normalized) return '';
  for (const item of existing) {
    if (normalized === item.normalized) return item.path;
  }
  return '';
}

await mkdir(AUTOMATION_DIR,{recursive:true});
const lock = path.join(AUTOMATION_DIR,'intake.lock');
try { writeFileSync(lock,String(process.pid),{flag:'wx'}); }
catch(e) { if(e.code !== 'EEXIST') throw e; throw Error('اسکن دیگری در حال اجراست؛ اگر اجرای قبلی قطع شد، پس از بررسی PID قفل محلی را بردارید.'); }
process.on('exit',()=>{ try { unlinkSync(lock); } catch {} });
const state = await readJson(STATE_PATH, { version: STATE_VERSION, files: {} });
if (state.version !== STATE_VERSION || !state.files) state.files = {};
const existingFiles = await walk(path.join(ROOT, 'src', 'content'));
const existingContent = [];
for (const item of existingFiles) {
  if (!['.md', '.mdx'].includes(path.extname(item.fullPath).toLowerCase())) continue;
  const content = await readFile(item.fullPath, 'utf8');
  const body = content.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/, '');
  const citation = content.match(/^paper:\s*(.+)$/m)?.[1] || '';
  existingContent.push({ path: path.relative(ROOT, item.fullPath).replaceAll('\\', '/'), normalized: normalize(body), title: frontMatterTitle(content), doi: citation.match(/10\.\d{4,9}\/[\w./-]+/i)?.[0].toLowerCase() });
}

if (!(await stat(INBOX)).isDirectory()) throw new Error('مسیر ورودی پوشه نیست.');
const inputs = await walk(INBOX);
const scanRoots = [INBOX];
const fixture = process.argv.includes('--fixture');
let clinicalPending = null;
let clinicalError = null;
if (fixture || !process.env.DENTOTALK_CONTENT_INBOX) {
  const sourceRoot = fixture ? AUTOMATION_DIR : ROOT;
  const projectFolder = path.join(sourceRoot, alphabetSource);
  scanRoots.push(projectFolder);
  for (const input of await walk(projectFolder)) {
    inputs.push({...input, relativePath: alphabetSource + '/' + input.relativePath, collection: 'alphabet'});
  }
  const officeFolder = path.join(sourceRoot, clinicalSource);
  scanRoots.push(officeFolder);
  try {
    clinicalPending = await scanClinicalCases(await walk(officeFolder), AUTOMATION_DIR, imageExts);
  } catch (error) {
    clinicalError = { source: clinicalSource, error: error.message };
  }
}
inputs.sort((a,b) => a.relativePath.localeCompare(b.relativePath));
const currentHashes = new Map();
const bodies = new Map();
const candidates = [];
const errors = clinicalError ? [clinicalError] : [];

for (const input of inputs) {
  const extension = path.extname(input.fullPath).toLowerCase();
  try {
    const fileStat = await stat(input.fullPath);
    if (fileStat.size > 50 * 1024 * 1024) throw new Error('فایل از سقف ۵۰ مگابایت بزرگ‌تر است؛ بازبینی دستی لازم است.');
    const buffer = await readFile(input.fullPath);
    const digest = sha256(buffer);
    const absolute = input.fullPath;
    const previous = state.files[absolute];
    const knownChapter = publishedAlphabet.get(digest);
    if (knownChapter && existingContent.some(item=>item.path === 'src/content/alphabet/'+knownChapter+'.md')) {
      state.files[absolute] = {sha256:digest, status:'published', chapter:knownChapter};
      continue;
    }
    if (previous?.sha256 === digest && previous.status === 'review') {
      currentHashes.set(absolute, digest);
      if (previous.bodyHash) bodies.set(previous.bodyHash,absolute);
      continue;
    }
    const kind = imageExts.has(extension) ? 'image' : extension === '.pdf' ? 'pdf' : extension === '.docx' ? 'docx' : extension === '.doc' ? 'legacy-word' : 'text';
    let text = '';
    let title = fromFilename(input.fullPath);
    let pageCount = null;

    if (kind === 'text') {
      text = buffer.toString('utf8').replace(/^\uFEFF/, '');
      title = frontMatterTitle(text)
        || text.match(/^#\s+(.+)$/m)?.[1]?.trim()
        || text.split(/\r?\n/).find((line) => line.trim())?.trim()
        || title;
      text = text.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/, '');
    } else if (kind === 'docx') {
      text = extractDocx(buffer);
      title = text.split(/\r?\n/).find((line) => line.trim())?.trim() || title;
    } else if (kind === 'legacy-word') {
      try { text = execFileSync('antiword',['-m','UTF-8.txt',absolute],{encoding:'utf8',timeout:30000,windowsHide:true}); }
      catch { text = ''; } // Kept in review for Word conversion when the converter is unavailable.
    } else if (kind === 'pdf') {
      const result = await extractPdf(buffer);
      text = result.text;
      title = result.metadataTitle || text.split(/\r?\n/).find((line) => line.trim())?.trim() || title;
      pageCount = result.pageCount;
    }

    const route = input.collection
      ? {collection:input.collection, confidence:'بالا', reason:'فایل در پوشهٔ منابع پروژهٔ الفبا قرار دارد.'}
      : classify(input.relativePath, text || input.relativePath);
    const duplicatePath = findExactDuplicate(text, existingContent);
    const doi = text.slice(0,9000).match(/\bdoi\s*:\s*(10\.\d{4,9}\/[\w./-]+)/i)?.[1].toLowerCase();
    const related = doi && existingContent.find(item=>item.doi === doi);
    const bodyHash = text.trim() ? sha256(normalize(text)) : '';
    const priorHashPath = [...currentHashes.entries()].find(([, hash]) => hash === digest)?.[0] || bodies.get(bodyHash) || '';
    if (bodyHash && !priorHashPath) bodies.set(bodyHash,absolute);
    currentHashes.set(absolute, digest);
    const change = !previous ? 'new' : previous.sha256 === digest ? 'unchanged' : 'changed';
    const flags = privacyFlags(text, extension);
    if (kind === 'pdf') flags.push('PDF خام منبع محسوب می‌شود؛ پیش‌نویس خلاصه فقط پس از بررسی انسانی آماده شود.');
    if (!text.trim() && kind !== 'image') flags.push('متن قابل استخراج پیدا نشد؛ احتمالاً فایل اسکن‌شده است و OCR/بازبینی دستی لازم دارد.');
    if (!/doi|https?:\/\/|references|منابع|رفرنس/i.test(text) && kind !== 'image') flags.push('منبع/ارجاع در متن پیدا نشد؛ هیچ منبعی خودکار ساخته نمی‌شود.');
    if (duplicatePath) flags.push(`تطبیق دقیق با محتوای موجود: ${duplicatePath}`);
    if (priorHashPath) flags.push(`فایل تکراری در پوشهٔ ورودی: ${path.relative(INBOX, priorHashPath).replaceAll('\\', '/')}`);
    if (kind === 'image') flags.push('برای تصویر، متن جایگزین و محل استفاده باید پس از بازبینی دستی تعیین شود.');

    const record = {
      source: input.relativePath,
      kind,
      title: title.slice(0, 180),
      sizeBytes: fileStat.size,
      sha256: digest,
      change,
      proposedCategory: collectionInfo[route.collection].label,
      proposedCollection: route.collection,
      suggestedTarget: collectionInfo[route.collection].target,
      confidence: route.confidence,
      reason: route.reason,
      extractedCharacters: text.length,
      ...(pageCount ? { pdfPages: pageCount } : {}),
      flags,
      approvalRequired: true,
      relatedArticle: related?.path || '',
    };
    const review = duplicatePath || priorHashPath ? null : await prepareReview({
      root: AUTOMATION_DIR, record, text, buffer, sourcePath: absolute,
    });
    record.review = review;
    if (change !== 'unchanged' || previous?.review !== review) candidates.push(record);
    state.files[absolute] = { sha256: digest, bodyHash, review, status: review ? 'review' : 'duplicate' };
  } catch (error) {
    errors.push({ source: input.relativePath, error: error.message });
  }
}

const now = new Date().toISOString();
state.version = STATE_VERSION;
state.lastScan = now;
await mkdir(REPORT_DIR, { recursive: true });
const pending = Object.values(state.files).filter(f => f.review);

const lines = [
  '# گزارش آزمایشی دریافت محتوا — DentoTalk',
  '',
  `زمان اجرا: ${now}`,
  `پوشه‌های بررسی‌شده: ${scanRoots.join(' · ')}`,
  `تعداد فایل‌های پشتیبانی‌شده در ورودی: ${inputs.length}`,
  `فایل جدید/تغییریافته برای بازبینی: ${candidates.length}`,
  ...(clinicalPending === null ? [] : [`نمونه‌درمان در صف خصوصی: ${clinicalPending} · clinical-review/latest.json`]),
  `خطاهای خواندن: ${errors.length}`,
  '',
  '> اجرای آزمایشی فقط گزارش و فهرست محلی می‌سازد. هیچ محتوای سایت یا فایل اصلی تغییر نکرده است.',
  '> این اسکنر محتوای علمی را خودکار تأیید یا منتشر نمی‌کند. دسته‌بندی پیشنهادی باید انسانی بازبینی شود.',
  '',
];

if (candidates.length === 0 && !clinicalPending && !errors.length) lines.push('در این اجرا فایل جدید یا تغییریافته‌ای پیدا نشد؛ سایت بدون تغییر باقی ماند.', '');
for (const item of candidates) {
  lines.push(`## ${item.title}`, '', `- فایل: \`${item.source}\` (${item.kind}, ${item.sizeBytes} bytes)`, `- وضعیت: ${item.change}`, `- دستهٔ پیشنهادی: ${item.proposedCategory} → \`${item.suggestedTarget}\``, `- اطمینان دسته‌بندی: ${item.confidence}`, `- دلیل: ${item.reason}`, `- متن استخراج‌شده: ${item.extractedCharacters} نویسه${item.pdfPages ? `، ${item.pdfPages} صفحه` : ''}`, '- تأیید انسانی پیش از انتشار: لازم', ...(item.flags.length ? ['', ...item.flags.map((flag) => `- ⚠ ${flag}`)] : []), '');
}
if (errors.length) {
  lines.push('## خطاها', '', ...errors.map((item) => `- \`${item.source}\`: ${item.error}`), '');
}
lines.push('## پرونده‌های بازبینی محلی', '', ...[...new Set(pending.map(f => f.review))].map(p => '- ' + p), '');
lines.push('## نگاشت سایت', '', '- «برای همه» → `everyone`', '- پروژه‌های مطالعاتی → `alphabet`، `failsafe` یا `abrz` بر اساس نام/محتوا', '- مطالعات متفرقه → `professionals`', '- دفترچهٔ یادگیری → `notebook`', '', 'فایل‌های تصویر فقط شناسایی می‌شوند؛ OCR، بررسی مجوز و تشخیص اطلاعات بیمار خودکار نیست.', '');
await writeFile(REPORT_PATH, lines.join('\n'), 'utf8');
if (candidates.length || errors.length) await writeFile(path.join(REPORT_DIR, now.replaceAll(':','-')+'.md'),lines.join('\n'),'utf8');
const temporaryState = STATE_PATH + '.' + process.pid;
await writeFile(temporaryState, JSON.stringify(state, null, 2), 'utf8');
await rename(temporaryState, STATE_PATH);
if (errors.length) process.exitCode = 1;

console.log(lines.join('\n'));
console.log(`گزارش ذخیره شد: ${path.relative(ROOT, REPORT_PATH)}`);
console.log('فایل‌های اصلی و محتوای سایت تغییر نکردند.');
