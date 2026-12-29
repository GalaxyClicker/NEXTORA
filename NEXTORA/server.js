const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 4173);
const STAFF_EMAIL = 'nextorahosting@outlook.com';
const AUTH_FILE = path.join(ROOT, '.nextora-staff.json');
const EDITABLE = new Set(['index.html', 'styles.css', 'script.js', 'translations.js', 'planner.js', 'setup-guide.js']);
const sessions = new Map();
const attempts = new Map();

function send(res, status, value, type = 'application/json; charset=utf-8', headers = {}) {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', ...headers });
  res.end(type.startsWith('application/json') ? JSON.stringify(value) : value);
}

function localRequest(req) {
  const host = (req.headers.host || '').split(':')[0].toLowerCase();
  const origin = req.headers.origin;
  return ['127.0.0.1', 'localhost'].includes(host) && (!origin || /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let text = '';
    req.on('data', chunk => {
      text += chunk;
      if (text.length > 2_100_000) { reject(new Error('Request too large')); req.destroy(); }
    });
    req.on('end', () => { try { resolve(JSON.parse(text || '{}')); } catch { reject(new Error('Invalid JSON')); } });
    req.on('error', reject);
  });
}

async function readAuth() {
  try { return JSON.parse(await fs.readFile(AUTH_FILE, 'utf8')); } catch { return null; }
}

function session(req) {
  const token = (req.headers.cookie || '').match(/(?:^|;\s*)nextora_staff=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token || (sessions.get(token) || 0) < Date.now()) { if (token) sessions.delete(token); return null; }
  return token;
}

function issueSession(res) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + 8 * 60 * 60 * 1000);
  res.setHeader('Set-Cookie', `nextora_staff=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`);
}

function rateLimited(ip) {
  const now = Date.now();
  let item = attempts.get(ip);
  if (!item || now - item.start > 10 * 60 * 1000) item = { start: now, count: 0 };
  item.count += 1; attempts.set(ip, item);
  return item.count > 8;
}

async function route(req, res) {
  if (!localRequest(req)) return send(res, 403, { error: 'Use the local address on this computer.' });
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === 'GET' && url.pathname === '/staff') {
    return send(res, 200, await fs.readFile(path.join(ROOT, 'staff.html'), 'utf8'), 'text/html; charset=utf-8');
  }
  if (req.method === 'GET' && url.pathname === '/api/state') {
    return send(res, 200, { setupRequired: !(await readAuth()), authenticated: Boolean(session(req)) });
  }
  if (req.method === 'POST' && ['/api/setup', '/api/login'].includes(url.pathname)) {
    if (rateLimited(req.socket.remoteAddress || 'local')) return send(res, 429, { error: 'Too many attempts. Wait ten minutes before trying again.' });
    let data;
    try { data = await readBody(req); } catch (error) { return send(res, 400, { error: error.message }); }
    if (String(data.email || '').trim().toLowerCase() !== STAFF_EMAIL) return send(res, 401, { error: 'Email or password is incorrect.' });
    const password = String(data.password || '');
    if (url.pathname === '/api/setup') {
      if (await readAuth()) return send(res, 409, { error: 'Staff password has already been set. Sign in instead.' });
      if (password.length < 16 || password.length > 256) return send(res, 400, { error: 'Choose a password with 16 to 256 characters.' });
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.scryptSync(password, salt, 64).toString('hex');
      try { await fs.writeFile(AUTH_FILE, JSON.stringify({ email: STAFF_EMAIL, salt, hash }), { flag: 'wx', mode: 0o600 }); }
      catch { return send(res, 409, { error: 'Staff setup already exists. Sign in instead.' }); }
      issueSession(res); return send(res, 200, { ok: true });
    }
    const auth = await readAuth();
    if (!auth || auth.email !== STAFF_EMAIL) return send(res, 401, { error: 'Email or password is incorrect.' });
    const candidate = crypto.scryptSync(password, auth.salt, 64);
    const expected = Buffer.from(auth.hash, 'hex');
    if (candidate.length !== expected.length || !crypto.timingSafeEqual(candidate, expected)) return send(res, 401, { error: 'Email or password is incorrect.' });
    issueSession(res); return send(res, 200, { ok: true });
  }
  if (req.method === 'POST' && url.pathname === '/api/logout') {
    const token = session(req); if (token) sessions.delete(token);
    return send(res, 200, { ok: true }, 'application/json; charset=utf-8', { 'Set-Cookie': 'nextora_staff=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
  }
  if (url.pathname.startsWith('/api/')) {
    if (!session(req)) return send(res, 401, { error: 'Sign in first.' });
    if (req.method === 'GET' && url.pathname === '/api/file') {
      const name = url.searchParams.get('name');
      if (!EDITABLE.has(name)) return send(res, 400, { error: 'That file is not editable here.' });
      return send(res, 200, { content: await fs.readFile(path.join(ROOT, name), 'utf8') });
    }
    if (req.method === 'PUT' && url.pathname === '/api/file') {
      let data;
      try { data = await readBody(req); } catch (error) { return send(res, 400, { error: error.message }); }
      if (!EDITABLE.has(data.name) || typeof data.content !== 'string') return send(res, 400, { error: 'Choose a listed website file.' });
      if (Buffer.byteLength(data.content, 'utf8') > 2_000_000) return send(res, 413, { error: 'File is too large.' });
      await fs.writeFile(path.join(ROOT, data.name), data.content, 'utf8');
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'Not found.' });
  }
  if (req.method === 'GET') {
    const name = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    if (!EDITABLE.has(name)) return send(res, 404, 'Not found.', 'text/plain; charset=utf-8');
    const type = name.endsWith('.html') ? 'text/html; charset=utf-8' : name.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8';
    return send(res, 200, await fs.readFile(path.join(ROOT, name), 'utf8'), type);
  }
  return send(res, 404, { error: 'Not found.' });
}

http.createServer((req, res) => {
  route(req, res).catch(() => { if (!res.headersSent) send(res, 500, { error: 'Local editor error.' }); else res.destroy(); });
}).listen(PORT, '127.0.0.1', () => console.log(`NEXTORA staff editor: http://127.0.0.1:${PORT}/staff`));
