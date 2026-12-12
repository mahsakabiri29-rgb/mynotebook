import path from 'node:path';
import { readFile, readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { parse } from 'parse5';

export async function inspectBuild(dir, expected = '') {
  const paths = (await readdir(dir,{recursive:true,withFileTypes:true})).filter(e=>e.isFile()).map(e=>path.relative(dir,path.join(e.parentPath,e.name)));
  const files = new Set(paths.map(p=>p.split(path.sep).join('/')));
  const errors = [];
  let pages = 0, links = 0, images = 0;
  const origin = 'https://dentotalk.ir';
  const pageFile = p => [p, p.replace(/\/$/,'') + '/index.html'].map(s=>s.replace(/^\/+/,'')).find(s=>files.has(s));
  const index = JSON.parse(await readFile(path.join(dir,'search.json'),'utf8'));
  const maps = (await Promise.all(paths.filter(p=>/^sitemap-\d+\.xml$/.test(p)).map(p=>readFile(path.join(dir,p),'utf8')))).join('');
  if (!maps || !files.has('sitemap-index.xml')) errors.push('sitemap missing');
  for (const item of index) if (!pageFile(item.u)) errors.push('search.json → ' + item.u);
  const targets = new Set(), sources = new Set();
  let sectionListed = false;
  const category = expected.split('/').slice(0,-1).join('/');
  const listing = category === '/professionals' ? '/professionals/reading-room' : category;
  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    pages++;
    const route = '/' + file.replace(/(^|\/)index\.html$/,'$1');
    const doc = parse(await readFile(path.join(dir,file),'utf8'));
    let canonical, description;
    const queue = [doc];
    while (queue.length) {
      const n = queue.pop();
      queue.push(...n.childNodes ?? []);
      const a = Object.fromEntries((n.attrs ?? []).map(v=>[v.name,v.value]));
      if (n.tagName === 'link' && a.rel === 'canonical') canonical = a.href;
      if (n.tagName === 'meta' && a.name === 'description') description = a.content;
      const raw = n.tagName === 'img' || n.tagName === 'script' ? a.src : ['a','link'].includes(n.tagName) ? a.href : null;
      if (!raw) continue;
      const url = new URL(raw,origin+route);
      if (url.origin !== origin || url.pathname.startsWith('/api/')) continue;
      links++;
      if (n.tagName === 'img') images++;
      if (expected && route.replace(/\/$/,'') === listing && url.pathname.replace(/\/$/,'') === expected) sectionListed = true;
      const key = route.replace(/\/$/,'');
      const linked = url.pathname.replace(/\/$/,'');
      if ('data-project-target' in a) targets.add(key + ' → ' + linked);
      if ('data-note-source' in a) sources.add(linked + ' → ' + key);
      const target = pageFile(decodeURIComponent(url.pathname));
      if (!target) errors.push(file + ' → ' + raw);
    }
    if (expected && route.replace(/\/$/,'') === expected && (!description?.trim() || canonical?.replace(/\/$/,'') !== origin+expected)) errors.push('page metadata');
  }
  if (expected && (!sectionListed || !index.some(i=>i.u === expected) || !maps.includes(origin + expected + '/<') && !maps.includes(origin + expected + '<'))) errors.push('category/search/sitemap missing: '+expected);
  for (const pair of new Set([...targets,...sources])) {
    if (!targets.has(pair) || !sources.has(pair)) errors.push('Incomplete project note: ' + pair);
  }
  return {pages,links,images,errors:[...new Set(errors)]};
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await inspectBuild(path.resolve(process.argv[2] || 'dist'));
  console.log(JSON.stringify(result,null,2));
  if (result.errors.length) process.exitCode = 1;
}

