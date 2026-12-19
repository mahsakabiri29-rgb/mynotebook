import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

const secret = randomBytes(32).toString('hex');
const siteUrl = 'https://dentotalk.example';
const sign = (id, action) => createHmac('sha256', secret).update(`${id}:${action}`).digest('hex');

test('only the author of an approved comment reply can publish or edit it via a scoped private link', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'dentotalk-replies-'));
  const child = spawn(process.execPath, ['server/api-server.mjs'], {
    env: { ...process.env, PORT: '0', DATA_FILE: path.join(dir, 'data.json'), SITE_URL: siteUrl,
      MODERATION_SECRET: secret, ADMIN_EMAIL: '', SMTP_USER: '', SMTP_PASS: '' },
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    }
    await rm(dir, { recursive: true, force: true });
  });

  const base = await new Promise((resolve, reject) => {
    child.stdout.on('data', (chunk) => {
      const match = /listening on 127\.0\.0\.1:(\d+)/.exec(chunk.toString());
      if (match) resolve(`http://127.0.0.1:${match[1]}`);
    });
    child.on('error', reject);
    child.on('exit', (code) => reject(new Error(`API process exited: ${code}`)));
  });

  const slug = '/everyone/local-reply-test/';
  const name = 'خوانندهٔ آزمایشی';
  const email = 'reader@example.test';
  const commentBody = 'یادداشت آزمایشی';
  const create = await fetch(`${base}/api/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, name, body: commentBody, email }),
  });
  assert.equal(create.status, 201);
  const { id } = await create.json();
  const token = sign(id, 'reply');
  const replyPath = `/api/comments/reply?id=${id}&token=${token}`;
  const apiComments = async () => (await (await fetch(`${base}/api/comments?slug=${encodeURIComponent(slug)}`)).json()).comments;
  const postReply = (body, options = {}) => fetch(`${base}/api/comments/reply`, {
    method: 'POST', headers: options.headers,
    body: new URLSearchParams({ id, token, body, ...options.fields }),
  });

  assert.deepEqual(await apiComments(), []);
  assert.equal((await postReply('پاسخ پیش از تأیید')).status, 404);
  assert.equal((await postReply('پاسخ بدون مجوز', { fields: { token: '' } })).status, 403);
  const approvalUrl = `${base}/api/comments/moderate?id=${id}&action=approve&token=${sign(id, 'approve')}`;
  const approval = await fetch(approvalUrl);
  assert.equal(approval.status, 200);
  assert.ok((await approval.text()).includes(replyPath.replace('&', '&amp;')));
  assert.equal(approval.headers.get('referrer-policy'), 'no-referrer');

  const editor = await fetch(base + replyPath);
  const editorHtml = await editor.text();
  assert.equal(editor.status, 200);
  assert.match(editorHtml, /<form method="post" action="\/api\/comments\/reply">/);
  assert.ok(editorHtml.includes(commentBody));
  assert.ok(!editorHtml.includes(email));
  assert.equal(editor.headers.get('cache-control'), 'no-store');
  assert.match(editor.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal((await apiComments())[0].reply, undefined);
  assert.equal((await postReply('آزمون', { fields: { token: sign(id, 'approve') } })).status, 403);
  assert.equal((await postReply('آزمون', { headers: { Origin: 'https://external.example' } })).status, 403);
  assert.equal((await postReply('آزمون', { headers: { Origin: 'null', 'Sec-Fetch-Site': 'cross-site' } })).status, 403);
  assert.equal((await postReply('آزمون', { headers: { Origin: 'null', 'Sec-Fetch-Site': 'same-site' } })).status, 403);
  assert.equal((await postReply('آزمون', { headers: { Origin: 'null', 'Sec-Fetch-Site': 'same-origin' }, fields: { token: '' } })).status, 403);
  assert.equal((await postReply('پاسخ مرورگر', { headers: { Origin: 'null', 'Sec-Fetch-Site': 'same-origin' } })).status, 200);
  assert.equal((await postReply(' ')).status, 400);
  assert.equal((await postReply('م'.repeat(2001))).status, 400);
  assert.equal((await postReply('م'.repeat(1900), { headers: { Origin: siteUrl } })).status, 200);

  const replyBody = 'ممنون، این متن ساده است: <b>HTML نیست</b>';
  assert.equal((await postReply(replyBody)).status, 200);
  const [record, ...others] = await apiComments();
  assert.deepEqual(others, []);
  assert.deepEqual(Object.keys(record).sort(), ['body', 'createdAt', 'name', 'reply']);
  assert.deepEqual(Object.keys(record.reply).sort(), ['body', 'updatedAt']);
  assert.equal(record.reply.body, replyBody);
  assert.match(await (await fetch(base + replyPath)).text(), /&lt;b&gt;HTML نیست&lt;\/b&gt;/);
  assert.equal((await fetch(`${base}/api/comments/moderate?id=${id}&action=delete&token=${sign(id, 'delete')}`)).status, 200);
  assert.deepEqual(await apiComments(), []);
  assert.equal((await postReply('پس از حذف')).status, 404);
});
