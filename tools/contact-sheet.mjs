// Lập bảng thumbnail toàn bộ trang của 2 quyển tranh → .tmp/sheet-<slug>.jpg
// để soi tranh trùng nhau. Dùng Chrome canvas (local server 8147 làm origin).
import { writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const CDP = 'http://127.0.0.1:9222';
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const BOOKS = [
  { slug: 'sua-tich-dua-hau', data: 'sua-tich-dua-hau.json' },
  { slug: 'coc-kien-troi', data: 'coc-kien-troi.json' },
  { slug: 'con-rong-chau-tien', data: 'con-rong-chau-tien.json' },
  { slug: 'gio-va-mat-troi', data: 'gio-va-mat-troi.json' },
  { slug: 'kien-va-bo-cau', data: 'kien-va-bo-cau.json' },
];

async function cdpJson(path, method = 'GET') { const r = await fetch(CDP + path, { method }); if (!r.ok) throw new Error(`CDP ${path} -> ${r.status}`); return r.json(); }

// mở tab ở origin local
await cdpJson('/json/new?http://localhost:8147/', 'PUT').catch(() => {});
await sleep(3500);
const tabs = await cdpJson('/json/list');
const tab = tabs.find((t) => t.type === 'page' && /localhost:8147\/?$/.test(t.url));
if (!tab) throw new Error('Không mở được tab. Chạy server 8147 chưa?');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable');

for (const b of BOOKS) {
  const st = JSON.parse(readFileSync(join(ROOT, 'data', 'stories', b.data), 'utf8'));
  const paths = [st.cover.replace('assets/art/', 'assets/art-gemini/').replace(/\.svg$/, '.png'), ...st.leozstudio.sections.map((s) => /\.svg$/.test(s.art) ? s.art.replace('assets/art/', 'assets/art-gemini/').replace(/\.svg$/, '.png') : s.art)];
  const labels = ['BÌA', ...st.leozstudio.sections.map((_, i) => String(i + 1))];
  const r = await send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const paths = ${JSON.stringify(paths)};
      const labels = ${JSON.stringify(labels)};
      const W = 300, H = 230, COLS = 6, PAD = 8;
      const rows = Math.ceil(paths.length / COLS);
      const c = document.createElement('canvas');
      c.width = COLS * (W + PAD) + PAD; c.height = rows * (H + 34 + PAD) + PAD;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#333'; ctx.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < paths.length; i++) {
        try {
          const img = new Image();
          img.src = paths[i] + '?v=' + Date.now() + i;
          await img.decode();
          const x = PAD + (i % COLS) * (W + PAD), y = PAD + Math.floor(i / COLS) * (H + 34 + PAD);
          const r = Math.min(W / img.naturalWidth, H / img.naturalHeight);
          const w = img.naturalWidth * r, h = img.naturalHeight * r;
          ctx.drawImage(img, x + (W - w) / 2, y + (H - h) / 2, w, h);
          ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif';
          ctx.fillText(labels[i], x + 6, y + H + 26);
        } catch (e) { /* bỏ qua ô hỏng */ }
      }
      return c.toDataURL('image/jpeg', 0.8);
    })()`,
  });
  if (r.exceptionDetails) { console.error(`Lỗi ${b.slug}:`, r.exceptionDetails.exception?.description?.slice(0, 200)); continue; }
  const b64 = (r.result?.value || '').replace(/^data:image\/jpeg;base64,/, '');
  if (b64.length < 1000) { console.error(`Rỗng ${b.slug}`); continue; }
  await writeFile(join(ROOT, '.tmp', `sheet-${b.slug}.jpg`), Buffer.from(b64, 'base64'));
  console.log(`✔ .tmp/sheet-${b.slug}.jpg (${paths.length} trang)`);
}

ws.close();
await cdpJson(`/json/close/${tab.id}`).catch(() => {});
process.exit(0);
