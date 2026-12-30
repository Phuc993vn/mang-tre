// Thu gọn 3 tranh mới (8MB PNG 2304px) → JPEG 1600px, cập nhật JSON trỏ .jpg
import { writeFile, readFile } from 'node:fs/promises';
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const CDP = 'http://127.0.0.1:9222';
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const DIR = join(ROOT, 'public', 'assets', 'art-gemini');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FILES = ['chu-vit-s4.png', 'chu-vit-p02.png', 'cay-tre-p08.png'];

// mở tab ở origin server local
await (await fetch(CDP + '/json/new?http://localhost:8147/', { method: 'PUT' }).catch(() => {}));
await sleep(3500);
const tabs = await (await fetch(CDP + '/json/list')).json();
const tab = tabs.find((t) => t.type === 'page' && /localhost:8147\/?$/.test(t.url));
if (!tab) throw new Error('Không mở được tab local.');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable');

for (const f of FILES) {
  const base = f.replace(/\.png$/, '');
  const r = await send('Runtime.evaluate', {
    awaitPromise: true, returnByValue: true,
    expression: `(async () => {
      const img = new Image();
      img.src = '/assets/art-gemini/${f}?v=' + Date.now();
      await img.decode();
      const W = 1600;
      const c = document.createElement('canvas');
      c.width = W; c.height = Math.round(img.naturalHeight * W / img.naturalWidth);
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.92).split(',')[1];
    })()`,
  });
  if (r.exceptionDetails) { console.error('Lỗi', f, r.exceptionDetails.exception?.description?.slice(0, 120)); continue; }
  const b = Buffer.from(r.result.value, 'base64');
  await writeFile(join(DIR, base + '.jpg'), b);
  console.log(`✔ ${base}.jpg (${(b.length / 1024).toFixed(0)} KB)`);
}

ws.close();
await (await fetch(CDP + `/json/close/${tab.id}`).catch(() => {}));

// cập nhật JSON
const MAP = [
  { file: 'data/stories/chu-vit-xau-xi.json', from: 'assets/art-gemini/chu-vit-s4.png', to: 'assets/art-gemini/chu-vit-s4.jpg' },
  { file: 'data/stories/chu-vit-xau-xi.json', from: 'assets/art-gemini/chu-vit-p02.png', to: 'assets/art-gemini/chu-vit-p02.jpg' },
  { file: 'data/stories/cay-tre-tram-dot.json', from: 'assets/art-gemini/cay-tre-p08.png', to: 'assets/art-gemini/cay-tre-p08.jpg' },
];
for (const m of MAP) {
  const p = join(ROOT, m.file);
  let txt = readFileSync(p, 'utf8');
  if (txt.includes(m.from)) { txt = txt.split(m.from).join(m.to); writeFileSync(p, txt, 'utf8'); console.log('JSON:', m.to); }
}

// xoá bản PNG 8MB
for (const f of FILES) { const p = join(DIR, f); if (existsSync(p)) unlinkSync(p); console.log('xoá', f); }
console.log('Xong.');
process.exit(0);
