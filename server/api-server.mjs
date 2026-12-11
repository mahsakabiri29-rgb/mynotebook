// Lightweight API server for dentotalk.ir:
//   - POST /api/visits          -> increments & returns { total, page }
//   - GET  /api/comments?slug=  -> returns approved comments for a page
//   - POST /api/comments        -> saves pending comment & emails admin with Approve/Delete links
//   - GET  /api/comments/moderate?id=...&action=approve|delete&token=... -> approves/deletes comment
//
// Configured via environment variables (never commit secrets to git):
//   PORT=3030
//   DATA_FILE=/var/lib/dentotalk/data.json
//   SITE_URL=https://dentotalk.ir
//   ADMIN_EMAIL=you@gmail.com
//   SMTP_HOST=smtp.gmail.com
//   SMTP_PORT=465
//   SMTP_USER=you@gmail.com
//   SMTP_PASS=your-gmail-app-password
//   MODERATION_SECRET=random-hex-secret

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

const PORT = Number(process.env.PORT || 3030);
const DATA_FILE = process.env.DATA_FILE || path.join(process.cwd(), 'data', 'api-data.json');
const SITE_URL = (process.env.SITE_URL || 'https://dentotalk.ir').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_USER = process.env.SMTP_USER || ADMIN_EMAIL;
const SMTP_PASS = process.env.SMTP_PASS || '';
const SECRET = process.env.MODERATION_SECRET || crypto.randomBytes(24).toString('hex');

fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

function loadData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return { visits: { total: 0, pages: {} }, comments: [] };
  }
}

function saveData(data) {
  const tmp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_FILE);
}

const data = loadData();
const recentHits = new Map(); // key: ip|path -> timestamp (dedupe within 10 min)

const mailer =
  SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null;

function signAction(id, action) {
  return crypto.createHmac('sha256', SECRET).update(`${id}:${action}`).digest('hex');
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readJsonBody(req, maxBytes = 16_384) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function sendHtml(res, status, title, message) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html>
<html lang="fa" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title>
<style>body{font-family:Tahoma,sans-serif;background:#f7f9fc;color:#1c212b;display:grid;place-items:center;min-height:100vh;margin:0;padding:1.5rem}
.card{background:#fff;border:1px solid #e5e8ee;border-radius:14px;padding:2rem;max-width:460px;text-align:center;line-height:1.9}
a{display:inline-block;margin-top:1rem;color:#1b468c;font-weight:700;text-decoration:none}</style></head>
<body><div class="card"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p><a href="${SITE_URL}">بازگشت به سایت ←</a></div></body></html>`);
}

async function notifyAdmin(comment) {
  if (!mailer || !ADMIN_EMAIL) return;
  const approveUrl = `${SITE_URL}/api/comments/moderate?id=${comment.id}&action=approve&token=${signAction(comment.id, 'approve')}`;
  const deleteUrl = `${SITE_URL}/api/comments/moderate?id=${comment.id}&action=delete&token=${signAction(comment.id, 'delete')}`;

  await mailer.sendMail({
    from: `"دفترچهٔ علمی من" <${SMTP_USER}>`,
    to: ADMIN_EMAIL,
    subject: `نظر جدید در سایت: ${comment.title || comment.slug}`,
    html: `<div dir="rtl" style="font-family:Tahoma,sans-serif;line-height:1.9;color:#1c212b;max-width:560px">
      <h3 style="color:#1b468c">نظر جدید در dentotalk.ir</h3>
      <p><strong>مطلب:</strong> <a href="${SITE_URL}${escapeHtml(comment.slug)}">${escapeHtml(comment.title || comment.slug)}</a></p>
      <p><strong>نام نویسنده:</strong> ${escapeHtml(comment.name)}</p>
      ${comment.email ? `<p><strong>ایمیل:</strong> ${escapeHtml(comment.email)}</p>` : ''}
      <div style="background:#f7f9fc;border:1px solid #e5e8ee;border-radius:10px;padding:12px 16px;margin:12px 0;white-space:pre-wrap">${escapeHtml(comment.body)}</div>
      <p style="margin-top:18px">
        <a href="${approveUrl}" style="display:inline-block;background:#0f766e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;margin-left:10px">✓ تأیید و نمایش در سایت</a>
        <a href="${deleteUrl}" style="display:inline-block;background:#c2574a;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">✕ حذف نظر</a>
      </p>
    </div>`,
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  try {
    // 0. Appointment booking form (multipart: name, phone, problem, up to 3 photos)
    if (pathname === '/api/appointment' && req.method === 'POST') {
      const contentType = String(req.headers['content-type'] || '');
      if (!contentType.includes('multipart/form-data')) {
        return sendJson(res, 400, { error: 'فرم نامعتبر است.' });
      }

      // خواندن multipart ساده با Busboy در صورت موجود بودن؛ وگرنه خطای راهنما
      let Busboy;
      try {
        ({ default: Busboy } = await import('busboy'));
      } catch {
        return sendJson(res, 500, { error: ' busboy نصب نشده است.' });
      }

      const bb = Busboy({
        headers: req.headers,
        limits: { files: 3, fileSize: 5 * 1024 * 1024 },
      });

      const fields = {};
      /** @type {Array<import('nodemailer').SendMailOptions['attachments'][number]>} */
      const attachments = [];

      await new Promise((resolve, reject) => {
        bb.on('field', (name, val) => {
          fields[name] = String(val).slice(0, 1200);
        });
        bb.on('file', (name, stream, info) => {
          const chunks = [];
          stream.on('data', (c) => chunks.push(c));
          stream.on('end', () => {
            if (chunks.length) {
              attachments.push({
                filename: `photo-${attachments.length + 1}-${info.filename || 'image'}`.slice(0, 120),
                content: Buffer.concat(chunks),
                contentType: info.mimeType || 'application/octet-stream',
              });
            }
          });
        });
        bb.on('error', reject);
        bb.on('close', resolve);
        req.pipe(bb);
      });

      if (fields.website) {
        return sendJson(res, 200, { ok: true }); // honeypot
      }

      const name = (fields.name || '').trim().slice(0, 80);
      const phone = (fields.phone || '').trim().slice(0, 20);
      const problem = (fields.problem || '').trim() || '—';

      if (!name || !phone) {
        return sendJson(res, 400, { error: 'نام و شماره تماس الزامی است.' });
      }
      // اعتبارسنجی سمت سرور شمارهٔ ایرانی (09xxxxxxxxx یا +989…)
      if (!/^(\+98|0|0098)?9\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
        return sendJson(res, 400, { error: 'شماره تماس معتبر نیست.' });
      }

      if (!mailer || !ADMIN_EMAIL) {
        return sendJson(res, 503, {
          error: 'ثبت اینترنتی نوبت موقتاً فعال نیست؛ لطفاً با تلفن مطب تماس بگیرید.',
        });
      }

      try {
        await mailer.sendMail({
          from: `"Dentotalk نوبت" <${SMTP_USER}>`,
          to: ADMIN_EMAIL,
          subject: `درخواست نوبت جدید — ${name}`,
          html: `<div dir="rtl" style="font-family:Tahoma,sans-serif;line-height:1.9;color:#1c212b;max-width:560px">
            <h3 style="color:#1b468c">درخواست نوبت جدید از dentotalk.ir</h3>
            <p><strong>نام:</strong> ${escapeHtml(name)}</p>
            <p><strong>تلفن:</strong> <span dir="ltr">${escapeHtml(phone)}</span></p>
            <p><strong>شرح مشکل:</strong></p>
            <div style="background:#f7f9fc;border:1px solid #e5e8ee;border-radius:10px;padding:12px 16px;margin:12px 0;white-space:pre-wrap">${escapeHtml(problem)}</div>
            <p>${attachments.length ? `${attachments.length} عکس پیوست دارد.` : 'بدون عکس.'}</p>
          </div>`,
          attachments,
        });
      } catch (error) {
        console.error('Appointment email error:', error.message);
        return sendJson(res, 502, {
          error: 'ارسال درخواست انجام نشد؛ لطفاً با تلفن مطب تماس بگیرید.',
        });
      }

      return sendJson(res, 201, { ok: true });
    }

    // 1. Visit counter
    if (pathname === '/api/visits' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const pagePath = String(body.path || '/').slice(0, 200);
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
      const key = `${ip}|${pagePath}`;
      const now = Date.now();
      const last = recentHits.get(key) || 0;

      if (now - last > 10 * 60 * 1000) {
        recentHits.set(key, now);
        data.visits.total = (data.visits.total || 0) + 1;
        data.visits.pages[pagePath] = (data.visits.pages[pagePath] || 0) + 1;
        saveData(data);
        if (recentHits.size > 5000) recentHits.clear();
      }

      return sendJson(res, 200, {
        total: data.visits.total || 0,
        page: data.visits.pages[pagePath] || 1,
      });
    }

    // 2. Get approved comments
    if (pathname === '/api/comments' && req.method === 'GET') {
      const slug = url.searchParams.get('slug') || '';
      const approved = data.comments
        .filter((c) => c.slug === slug && c.status === 'approved')
        .map(({ name, body, createdAt }) => ({ name, body, createdAt }));
      return sendJson(res, 200, { comments: approved });
    }

    // 3. Submit new comment (pending -> email admin)
    if (pathname === '/api/comments' && req.method === 'POST') {
      const body = await readJsonBody(req);
      if (body.website) {
        return sendJson(res, 200, { ok: true }); // honeypot
      }
      const slug = String(body.slug || '').trim().slice(0, 200);
      const title = String(body.title || '').trim().slice(0, 200);
      const name = String(body.name || '').trim().slice(0, 80);
      const email = String(body.email || '').trim().slice(0, 120);
      const text = String(body.body || '').trim().slice(0, 2000);

      if (!slug || !name || !text) {
        return sendJson(res, 400, { error: 'نام و متن نظر الزامی است.' });
      }

      const comment = {
        id: crypto.randomBytes(8).toString('hex'),
        slug,
        title,
        name,
        email,
        body: text,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      data.comments.push(comment);
      saveData(data);

      notifyAdmin(comment).catch((err) => {
        console.error('Email notify error:', err.message);
      });

      return sendJson(res, 201, { ok: true, id: comment.id });
    }

    // 4. One-click email moderation
    if (pathname === '/api/comments/moderate' && req.method === 'GET') {
      const id = url.searchParams.get('id') || '';
      const action = url.searchParams.get('action') || '';
      const token = url.searchParams.get('token') || '';

      if (!id || !['approve', 'delete'].includes(action) || token !== signAction(id, action)) {
        return sendHtml(res, 403, 'لینک نامعتبر است', 'این لینک تأیید معتبر نیست یا منقضی شده است.');
      }

      const idx = data.comments.findIndex((c) => c.id === id);
      if (idx === -1) {
        return sendHtml(res, 404, 'نظر پیدا نشد', 'این نظر قبلاً حذف شده است.');
      }

      if (action === 'approve') {
        data.comments[idx].status = 'approved';
        saveData(data);
        return sendHtml(res, 200, 'نظر تأیید شد ✓', 'این نظر الان در سایت نمایش داده می‌شود.');
      } else {
        data.comments.splice(idx, 1);
        saveData(data);
        return sendHtml(res, 200, 'نظر حذف شد', 'این نظر برای همیشه حذف شد و در سایت نمایش داده نمی‌شود.');
      }
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 400, { error: err.message || 'Bad request' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`dentotalk API listening on 127.0.0.1:${PORT}`);
});
