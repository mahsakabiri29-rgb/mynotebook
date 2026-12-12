import path from 'node:path';
import { reviewProjects } from '../src/lib/project-notes.mjs';
import { access, mkdir, mkdtemp, writeFile, rename, rm } from 'node:fs/promises';
import AdmZip from 'adm-zip';

const decode = s => s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
const plain = xml => [...xml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map(m => decode(m[1])).join('');

// Preserve table order and Word image relationship IDs. Assets stay in private review storage.
async function wordBody(buffer, dir) {
  const zip = new AdmZip(buffer);
  const rels = zip.getEntry('word/_rels/document.xml.rels');
  const media = new Map();
  if (rels) for (const [tag] of zip.readAsText(rels).matchAll(/<Relationship\s[^>]+>/g)) {
    const id = tag.match(/\bId="([^"]+)"/)?.[1];
    const target = tag.match(/\bTarget="(media\/[^"]+)"/)?.[1];
    if (!id || !target || !/\.(png|jpe?g|gif|webp)$/i.test(target)) continue;
    const entry = zip.getEntry('word/' + target);
    if (!entry || entry.header.size > 25e6) continue;
    const name = 'figure-' + (media.size + 1) + path.extname(target).toLowerCase();
    await writeFile(path.join(dir,name),entry.getData());
    media.set(id,name);
  }
  function paragraph(xml) {
    const images = [...xml.matchAll(/r:embed="([^"]+)"/g)].map(m => media.get(m[1])).filter(Boolean);
    return [plain(xml), ...images.map(name => '![' + 'تصویر منبع؛ نیازمند بررسی مجوز' + '](' + name + ')')].filter(Boolean).join('\n\n');
  }
  const xml = zip.readAsText('word/document.xml');
  return [...xml.matchAll(/<w:tbl\b[\s\S]*?<\/w:tbl>|<w:p\b[\s\S]*?<\/w:p>/g)].map(([block]) => {
    if (!block.startsWith('<w:tbl')) return paragraph(block);
    const rows = [...block.matchAll(/<w:tr\b[\s\S]*?<\/w:tr>/g)].map(([row]) =>
      [...row.matchAll(/<w:tc\b[\s\S]*?<\/w:tc>/g)].map(([cell]) => paragraph(cell).replace(/\|/g,'\\|').replace(/\n+/g,' ')));
    if (!rows[0]?.length) return '';
    rows.splice(1,0,rows[0].map(()=>'---'));
    return rows.map(cells=>'| ' + cells.join(' | ') + ' |').join('\n');
  }).filter(Boolean).join('\n\n');
}

function paperNotes(text) {
  // Review excerpts are locally traceable to individual pages, never a public article.
  const excerpts = [];
  for (const [i,page] of text.split('\n').entries()) {
    const sentences = page.match(/[^.!?؟]+[.!?؟](?=\s|$)/gu) ?? [];
    const ranked = sentences.filter(s => s.trim().length >= 35 && s.trim().length <= 420);
    const sentence = ranked.find(s => /conclu|result|purpose|objective|finding|هدف|نتیجه|یافته/i.test(s)) ?? ranked[0];
    if (sentence) excerpts.push('صفحهٔ ' + (i+1) + ' — «' + sentence.trim() + '»');
    if (excerpts.length === 3) break;
  }
  return excerpts.length ? excerpts.join('\n\n') : 'استخراج جملهٔ قابل استناد ممکن نشد. صفحهٔ اصلی باید خوانده شود.';
}

export async function prepareReview({ root, record, text, buffer, sourcePath }) {
  const relative = path.join('review',record.proposedCollection,record.sha256);
  const target = path.join(root,relative);
  try { await access(path.join(target,'source.json')); return relative; }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
  await mkdir(path.dirname(target),{recursive:true});
  const tmp = await mkdtemp(path.join(path.dirname(target),'.writing-'));
  try {
    let body;
    if (record.kind === 'image') {
      body = 'پیوست پیشنهادی برای بازبینی تصویر، مجوز، اطلاعات هویتی و انتخاب مطلب مرتبط.';
    } else if (record.kind === 'pdf') {
      body = '## یادداشت اولیهٔ منبع\n\n' + paperNotes(text) + '\n\n## برداشت نویسنده\n\nدر انتظار یادداشت نویسنده.';
    } else {
      body = record.kind === 'docx' ? await wordBody(buffer,tmp) : text.trim();
    }
    const clean = s => s.replace(/\s+/g,' ').trim();
    const meta = ['---','title: ' + JSON.stringify(clean(record.title)),
      'description: ' + JSON.stringify(record.kind === 'pdf' ? 'یادداشت مطالعه دربارهٔ ' + clean(record.title) : clean(body.replace(/[#*|]/g,' ')).slice(0,150)),
      'pubDate: ' + new Date().toISOString().slice(0,10),'draft: true',
      'kind: ' + (record.kind === 'pdf' ? 'reading-note' : 'article')];
    if (record.proposedCollection === 'alphabet') meta.push('chapter: 0', 'status: reading'); // assign actual chapter during review
    await writeFile(path.join(tmp,'draft.md'),[...meta,'---','',body,''].join('\n'));
    await writeFile(path.join(tmp,'source.json'),JSON.stringify({...record,sourcePath,projectReview:reviewProjects(text,record.proposedCollection)},null,2));
    await rename(tmp,target);
  } finally { await rm(tmp,{recursive:true,force:true}); }
  return relative;
}

