// Chuyển các file WebP-trá-hình-.png trong art-gemini thành PNG thật
// bằng Chrome (CDP): mở tab ở origin localhost:8147, vẽ canvas, xuất toDataURL('image/png').
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const CDP = 'http://127.0.0.1:9222';
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const DIR = join(ROOT, 'public', 'assets', 'art-gemini');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

async function cdpJson(path, method = 'GET') {
  const r = await fetch(CDP + path, { method });
  if (!r.ok) throw new Error(`CDP ${path} -> ${r.status}`);
  return r.json();
}

async function main() {
  const files = (await readdir(DIR)).filter((f) => f.endsWith('.png')).sort();
  const webp = [];
  for (const f of files) {
    const b = await readFile(join(DIR, f));
    if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45) webp.push(f);
  }
  log(`Tìm thấy ${webp.length}/${files.length} file là WebP.`);
  if (!webp.length) return;

  // mở tab mới ở origin của server local
  await cdpJson('/json/new?http://localhost:8147/', 'PUT');
  await sleep(4000);
  const tabs = await cdpJson('/json/list');
  const tab = tabs.find((t) => t.type === 'page' && t.url.includes('localhost:8147'));
  if (!tab?.webSocketDebuggerUrl) throw new Error('Không mở được tab chuyển đổi.');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  });
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable');

  for (const f of webp) {
    const r = await send('Runtime.evaluate', {
      returnByValue: true,
      awaitPromise: true,
      expression: `(async () => {
        const img = new Image();
        img.src = '/assets/art-gemini/${f}?v=' + Date.now();
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        return c.toDataURL('image/png');
      })()`,
    });
    if (r.exceptionDetails) { log(`✗ ${f}: ${r.exceptionDetails.exception?.description?.slice(0, 120)}`); continue; }
    const b64 = (r.result?.value || '').replace(/^data:image\/png;base64,/, '');
    if (b64.length < 1000) { log(`✗ ${f}: rỗng`); continue; }
    await writeFile(join(DIR, f), Buffer.from(b64, 'base64'));
    log(`✔ ${f} → PNG (${(b64.length / 1024 / 1.37).toFixed(0)} KB)`);
  }

  ws.close();
  await cdpJson(`/json/close/${tab.id}`).catch(() => {});
  log('Xong chuyển đổi.');
}

main().catch((e) => { console.error('❌', e.message); process.exit(1); });
