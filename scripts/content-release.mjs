import path from 'node:path';
import { readFile, mkdir, writeFile, cp, mkdtemp, rm, stat, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { inspectBuild } from './content-quality.mjs';

const root = path.resolve(import.meta.dirname,'..');
const area = path.join(root,'.automation');
const [reviewArg,slug,approval,extra] = process.argv.slice(2);
if (!reviewArg || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || '') || extra) throw Error('content:preview -- <review directory> <english-slug> [approved-preview-hash]');
const dir = path.resolve(reviewArg);
const rel = path.relative(area,dir).split(path.sep).join('/');
if (!/^(trial\/)?review\/(everyone|notebook|professionals|alphabet|failsafe|abrz)\/[a-f0-9]{64}$/.test(rel)) throw Error('Invalid review path');
const collection = path.basename(path.dirname(dir));
const source = JSON.parse(await readFile(path.join(dir,'source.json'),'utf8'));
const markdown = await readFile(path.join(dir,'draft.md'),'utf8');
if (!/^---\r?\n[\s\S]*?\r?\ndraft: true\r?\n[\s\S]*?^---$/m.test(markdown)) throw Error('Expected review frontmatter with draft: true');
if (collection === 'alphabet' && !/^chapter: [1-9]\d*$/m.test(markdown)) throw Error('Assign the reviewed chapter number first.');
if (source.kind === 'image') throw Error('Attach the reviewed image to its article.');
if (createHash('sha256').update(await readFile(source.sourcePath)).digest('hex') !== source.sha256) throw Error('Source changed since review; rescan.');
const route = (['abrz','failsafe'].includes(collection)?'/professionals/':'/')+collection+'/'+slug;
const dest = 'src/content/'+collection+'/'+slug+'.md';
const files = new Map();
const article = markdown.replace(/^draft: true$/m,'draft: false').replace(/!\[([^\]]*)\]\(([\w.-]+\.(?:png|jpe?g|webp|gif))\)/gi,(_,alt,name)=>{
  const url = '/images/intake/'+collection+'/'+slug+'/'+name;
  files.set('public'+url,name);
  return '!['+alt+']('+url+')';
});
const outputs = new Map([[dest,Buffer.from(article)]]);
for (const [file,name] of files) outputs.set(file,await readFile(path.join(dir,name)));
const signature = createHash('sha256');
for (const [file,data] of outputs) signature.update(file+'\0').update(data);
const token = signature.digest('hex');
if (approval && (approval !== token || rel.startsWith('trial/'))) throw Error('Approval does not match preview.');
for (const file of outputs.keys()) {
  try { await stat(path.join(root,file)); throw Error('Destination exists; review this as an update: '+file); }
  catch(e) { if(e.code !== 'ENOENT') throw e; }
}
const sandbox = await mkdtemp(path.join(area,'preview-'));
const build = cwd => execFileSync(process.execPath,[path.join(root,'node_modules/astro/astro.js'),'build'],{cwd,stdio:'pipe',timeout:180000});
const git = args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const report = {route,token,approved:false};
try {
  for (const file of ['src','public','astro.config.mjs','tsconfig.json','package.json']) await cp(path.join(root,file),path.join(sandbox,file),{recursive:true});
  // Build two snapshots in the same environment to identify inherited defects.
  build(sandbox);
  const baseline = await inspectBuild(path.join(sandbox,'dist'));
  for (const [file,data] of outputs) {
    await mkdir(path.dirname(path.join(sandbox,file)),{recursive:true});
    await writeFile(path.join(sandbox,file),data,{flag:'wx'});
  }
  build(sandbox);
  const candidate = await inspectBuild(path.join(sandbox,'dist'),route);
  report.quality = candidate;
  report.inherited = baseline.errors;
  if (candidate.pages !== baseline.pages+1 || candidate.errors.some(e=>!baseline.errors.includes(e))) throw Error('Candidate failed site quality checks');
  const tests = (await readdir(path.join(root,'scripts'))).filter(f=>f.endsWith('.test.mjs'));
  execFileSync(process.execPath,['--test',...tests.map(f=>path.join(root,'scripts',f))],{cwd:root,stdio:'inherit'});
  if (approval) {
    if (git(['status','--porcelain'])) throw Error('Finish pending Git changes before applying.');
    for (const [file,data] of outputs) {
      await mkdir(path.dirname(path.join(root,file)),{recursive:true});
      await writeFile(path.join(root,file),data,{flag:'wx'});
    }
    const names = [...outputs.keys()];
    git(['add','--',...names]);
    git(['commit','--only','-m','Add reviewed DentoTalk article '+slug,'--',...names]);
    report.approved = true;
  }
} catch (e) {
  report.error = String(e.stderr || e.message).slice(-1800);
  process.exitCode = 1;
} finally {
  await rm(sandbox,{recursive:true,force:true});
  await writeFile(path.join(dir,'quality.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}

