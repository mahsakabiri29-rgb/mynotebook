import test from 'node:test';
import assert from 'node:assert/strict';
import { collectNotes, reviewProjects } from '../src/lib/project-notes.mjs';

const note = {project:'abrz', point:'متن نمونه',locator:'ص ۲۳'};
const post = {id:'sample',collection:'alphabet',data:{paper:'Sample',references:['Other'],projectNotes:[note]}};
const withData = changes => ({...post, data:{...post.data,...changes}});

test('only approved articles contribute, once, to the specified project', () => {
  assert.equal(collectNotes([withData({draft:true})],'abrz').length,0);
  assert.equal(collectNotes([post],'failsafe').length,0);
  assert.equal(collectNotes([post,post],'abrz').length,1);
  assert.equal(collectNotes([post],'abrz')[0].citation,'Sample');
  assert.equal(collectNotes([withData({projectNotes:[{...note,reference:1}]})],'abrz')[0].citation,'Other');
});
test('an absent citation, missing location or a self-link prevents the build', () => {
  for (const change of [{reference:3},{locator:' '},{project:'alphabet'},{point:''}]) {
    assert.throws(()=>collectNotes([withData({projectNotes:[{...note,...change}]})],change.project||'abrz'));
  }
  assert.throws(()=>collectNotes([withData({paper:''})],'abrz'));
});
test('topic hints are private review prompts, never publication decisions', () => {
  const matches = reviewProjects('Self-etch 10-MDP', 'alphabet');
  assert.deepEqual(matches.map(n=>n.project),['abrz','failsafe']);
  assert.deepEqual(matches.map(n=>n.keywordMatch),[true,false]);
  assert.ok(matches.every(n=>n.decision==='pending'));
  assert.equal(reviewProjects('', 'notebook').length,3);
});
