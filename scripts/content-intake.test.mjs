import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, mkdtemp, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import AdmZip from 'adm-zip';

const root = path.resolve(import.meta.dirname,'..');
function samplePDF() {
  const stream = 'BT /F1 12 Tf 20 100 Td (Objective: compare two layouts for a sample reading journal.) Tj ET';
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    '<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((s,i)=>{offsets.push(pdf.length); pdf+=(i+1)+' 0 obj\n'+s+'\nendobj\n';});
  const offset = pdf.length;
  return pdf+'xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+offset+'\n%%EOF';
}
test('private review for five formats, duplicates, unchanged and revised sources',async()=>{
  const area = path.join(root,'.automation');
  await mkdir(area,{recursive:true});
  const demo = process.env.DENTOTALK_DEMO === '1';
  const dir = demo ? path.join(area,'trial') : await mkdtemp(path.join(area,'test-'));
  const inbox = path.join(dir,'inbox');
  try {
    await mkdir(path.join(inbox,'abrz'),{recursive:true});
    const zip = new AdmZip();
    zip.addFile('word/document.xml',Buffer.from('<w:document><w:p><w:t>مطالعات متفرقه</w:t></w:p><w:tbl><w:tr><w:tc><w:p><w:t>ستون</w:t></w:p></w:tc></w:tr></w:tbl></w:document>'));
    const note = '# یادداشت آزمایشی\n\nاین متن برای بررسی نمایش دفترچه یادگیری نوشته شده است.';
    const samples = {'note.md':note,'copy.md':note,'everyone.txt':'راهنمای بیمار\nاین نمونه برای آزمایش نوشته شده است.',
      'abrz/source.pdf':samplePDF(),'study.docx':zip.toBuffer(),'image.png':await readFile(path.join(root,'public','og.png'))};
    for (const [file,body] of Object.entries(samples)) await writeFile(path.join(inbox,file),body);
    function run() {
      execFileSync(process.execPath,[path.join(root,'scripts/content-intake.mjs'),'--dry-run','--fixture'],{cwd:root,env:{...process.env,DENTOTALK_CONTENT_INBOX:inbox}});
    }
    run();
    const state = async()=>JSON.parse(await readFile(path.join(dir,'content-intake-state.json'),'utf8')).files;
    const entries = await state();
    assert.equal(Object.values(entries).filter(v=>v.status==='review').length,5);
    assert.equal(Object.values(entries).filter(v=>v.status==='duplicate').length,1);
    const review = JSON.parse(await readFile(path.join(dir,entries[path.join(inbox,'study.docx')].review,'source.json'),'utf8'));
    assert.deepEqual(review.projectReview.map(item=>item.project),['alphabet','abrz','failsafe']);
    assert.ok(review.projectReview.every(item=>item.decision==='pending'));
    const draft = async f=>readFile(path.join(dir,entries[path.join(inbox,f)].review,'draft.md'),'utf8');
    assert.match(await draft('study.docx'),/\| ستون \|/);
    assert.match(await draft('abrz/source.pdf'),/صفحهٔ 1.*Objective/);
    assert.match(await draft('everyone.txt'),/draft: true/);
    const originals = await readdir(inbox,{recursive:true});
    run();
    assert.deepEqual(await state(),entries);
    if (!demo) {
      const folder = path.join(dir,'برای دندانپزشکان','projects','adhesive dentistry A to Z','new');
      await mkdir(folder,{recursive:true});
      const file = path.join(folder,'new-note.md');
      await writeFile(file,'# یک فصل تازه\n\nنمونهٔ مستقل برای پوشهٔ پروژه');
      run();
      const first = (await state())[file];
      assert.equal(first.review.split(path.sep)[1],'alphabet');
      run();
      assert.deepEqual((await state())[file],first);
    }
    await writeFile(path.join(inbox,'everyone.txt'),samples['everyone.txt']+' نسخهٔ دوم.');
    run();
    assert.notEqual((await state())[path.join(inbox,'everyone.txt')].review,entries[path.join(inbox,'everyone.txt')].review);
    assert.deepEqual(await readdir(inbox,{recursive:true}),originals);
  } finally { if (!demo) await rm(dir,{recursive:true,force:true}); }
});

test('office scans group files by treatment and case and reopen revisions privately', async () => {
  const dir = await mkdtemp(path.join(root, '.automation', 'clinical-test-'));
  try {
    const inbox = path.join(dir, 'inbox');
    const office = path.join(dir, 'خدمات مطب');
    const veneers = path.join(office, 'laminate');
    const filling = path.join(office, 'ترمیم دندان', 'کیس ۲');
    const unknown = path.join(office, 'تعیین نشده');
    for (const folder of [inbox, veneers, filling, unknown]) await mkdir(folder, {recursive: true});
    const photo = await readFile(path.join(root, 'public', 'og.png'));
    await writeFile(path.join(veneers, '01-before.PNG'), photo);
    await writeFile(path.join(veneers, '02-copy.png'), photo);
    const notes = path.join(veneers, 'notes.txt');
    await writeFile(notes, 'یک کیس آزمایشی');
    await writeFile(path.join(filling, 'result.png'), photo);
    await writeFile(path.join(unknown, 'unknown.png'), photo);

    const review = path.join(dir, 'clinical-review');
    const scan = async () => {
      execFileSync(process.execPath, [path.join(root, 'scripts', 'content-intake.mjs'), '--dry-run', '--fixture'],
        {cwd: root, env: {...process.env, DENTOTALK_CONTENT_INBOX: inbox}});
      return JSON.parse(await readFile(path.join(review, 'latest.json'), 'utf8'));
    };
    const entries = await scan();
    const laminate = entries.find(item => item.source === 'laminate');
    assert.equal(laminate.route, '/services/veneers/#cases');
    assert.deepEqual(laminate.files.map(file => file.kind), ['image', 'notes']);
    assert.equal(entries.find(item => item.serviceId === 'filling').source, 'ترمیم دندان/کیس ۲');
    assert.equal(entries.find(item => item.source === 'تعیین نشده').route, null);
    await writeFile(path.join(review, 'handled.json'), JSON.stringify({laminate: laminate.revision}));
    assert.ok(!(await scan()).some(item => item.source === 'laminate'));
    await writeFile(notes, 'نسخهٔ تغییریافته');
    const updated = (await scan()).find(item => item.source === 'laminate');
    assert.notEqual(updated.revision, laminate.revision);
    assert.deepEqual(await readFile(path.join(veneers, '01-before.PNG')), photo);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

