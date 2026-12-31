// Vẽ lại MỘT tranh trong hội thoại Gemini đã có sẵn (nhân vật giữ nguyên).
// Dùng: node tools/redraw.mjs <tệp-prompt.txt> <tên-file-ảnh-đích> <khoá-hội-thoại>
//   tệp-prompt.txt: nội dung tin nhắn gửi Gemini (tiếng Việt)
import { writeFile, readdir, copyFile, rm, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const CDP = 'http://127.0.0.1:9222';
const CONVS = {
  'chu-vit-xau-xi': 'https://gemini.google.com/app/200d56a9b26695c9',
  'cay-tre-tram-dot': 'https://gemini.google.com/app/49bb517b3cac60b7',
  'rua-va-tho': 'https://gemini.google.com/app/5a7637e33f3bba8d',
};
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'assets', 'art-gemini');
const DLDIR = join(ROOT, '.tmp', 'dl');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

const [promptFile, destFile, convKey] = process.argv.slice(2);
const CONV = CONVS[convKey] || (convKey && convKey.startsWith('http') ? convKey : null);
if (!promptFile || !destFile || !CONV) {
  console.error('Dùng: node tools/redraw.mjs <tệp-prompt.txt> <ảnh-đích.png> <khoá-hội-thoại | URL https://gemini.google.com/app/...>');
  process.exit(1);
}
const MSG = readFileSync(promptFile, 'utf8').trim();

async function cdpJson(path, method = 'GET') { const r = await fetch(CDP + path, { method }); if (!r.ok) throw new Error(`CDP ${path} -> ${r.status}`); return r.json(); }

const tabs = await cdpJson('/json/list');
const tab = tabs.find((t) => t.type === 'page' && t.url.includes('gemini.google.com'));
if (!tab) throw new Error('Không thấy tab Gemini.');
await cdpJson(`/json/activate/${tab.id}`, 'PUT').catch(() => {});
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable');

const PAGE_HELPERS = `
window.__h = {
  editor() { return document.querySelector('div[contenteditable="true"][role="textbox"]') || document.querySelector('textarea[aria-label]'); },
  focusEditor() { const ed = this.editor(); if (!ed) return 'NO_EDITOR'; ed.focus(); return 'OK'; },
  editorLen() { const ed = this.editor(); return ed ? ed.textContent.trim().length : -1; },
  sendBtn() { return [...document.querySelectorAll('button[aria-label]')].find(b => /gửi|send/i.test(b.getAttribute('aria-label')) && !b.disabled); },
  imgs() { return [...document.querySelectorAll('img')].map(i => i.src).filter(s => s.includes('lh3.google.com/gg') && !s.includes('=s32') && !s.includes('w64-h64') && !s.includes('/ogw/')); },
  busy() { const b = [...document.querySelectorAll('button[aria-label]')].some(b => /dừng|stop/i.test(b.getAttribute('aria-label')) && !b.disabled); return b || !!document.querySelector('mat-progress-bar, .response-loading, mat-spinner'); },
}; 'OK'`;
async function h(expr) { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.result?.value; }

log(`Mở hội thoại ${CONV}...`);
await send('Page.navigate', { url: CONV });
await sleep(7000);
await send('Runtime.evaluate', { expression: PAGE_HELPERS });

let stable = 0, c0 = -1;
while (stable < 3) { const n = (await h('window.__h.imgs().length')) || 0; if (n === c0) stable++; else { stable = 0; c0 = n; } await sleep(3000); }
log(`Sẵn sàng — ${c0} ảnh.`);

for (let i = 0; i < 15; i++) {
  if ((await h('window.__h.focusEditor()')) === 'OK') break;
  await sleep(8000);
}
await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
await sleep(200);
await send('Input.insertText', { text: MSG });
await sleep(500);
log(`Đã gõ (${(await h('window.__h.editorLen()')) || 0} ký tự)`);
await h(`(() => { const b = window.__h.sendBtn(); if (b) b.click(); return 'SENT'; })()`);
await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
log('Đã gửi — chờ tranh...');

let stable2 = 0, last = c0, srcs = null;
const t0 = Date.now();
while (Date.now() - t0 < 420000) {
  await sleep(3000);
  const now = (await h('window.__h.imgs().length')) || 0;
  const busy = await h('window.__h.busy()');
  if (now > last) { last = now; stable2 = 0; } else stable2++;
  if (now > c0 && !busy && stable2 >= 3) { await sleep(2500); srcs = (await h('window.__h.imgs()')).slice(c0); break; }
}
if (!srcs?.length) { log('❌ Không thấy tranh mới'); process.exit(2); }
log(`Có ${srcs.length} tranh mới.`);

// TẢI XUỐNG qua menu chính thức: cuộn ảnh cuối vào giữa → click mở chế độ ảnh → menu ⋮ → "Tải xuống"
await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DLDIR }).catch(() => {});
for (const f of await readdir(DLDIR).catch(() => [])) await rm(join(DLDIR, f), { force: true }).catch(() => {});

const pt = await send('Runtime.evaluate', {
  awaitPromise: true, returnByValue: true,
  expression: `(() => new Promise((res) => {
    const imgs = [...document.querySelectorAll('img')].filter(i => i.src.includes('lh3.google.com/gg'));
    const img = imgs[imgs.length - 1];
    if (!img) return res(null);
    img.scrollIntoView({ block: 'center' });
    setTimeout(() => { const r = img.getBoundingClientRect(); res({ x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }); }, 700);
  }))()`,
});
if (!pt.result?.value) { log('❌ Không định vị được ảnh'); process.exit(2); }
const { x, y } = pt.result.value;

await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' });
await sleep(600);
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
await sleep(3000);

const more = await send('Runtime.evaluate', {
  returnByValue: true,
  expression: `(() => {
    const cands = [...document.querySelectorAll('button[aria-label]')].filter(b => /lựa chọn khác|more options/i.test(b.getAttribute('aria-label')));
    if (!cands.length) return 'NO';
    cands[cands.length - 1].click();
    return 'OK';
  })()`,
});
if (more.result?.value !== 'OK') { log('❌ Không thấy menu ⋮'); process.exit(2); }
await sleep(1500);
const item = await send('Runtime.evaluate', {
  returnByValue: true,
  expression: `(() => {
    const els = [...document.querySelectorAll('[role=menuitem], button, [class*=menu-item]')];
    const dl = els.filter(e => /tải xuống|download/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.innerText || '')));
    if (!dl.length) return 'NO';
    dl[dl.length - 1].click();
    return 'OK';
  })()`,
});
if (item.result?.value !== 'OK') { log('❌ Không thấy mục Tải xuống'); process.exit(2); }

let got = null;
for (let i = 0; i < 45; i++) {
  await sleep(1000);
  const files = (await readdir(DLDIR).catch(() => [])).filter((f) => !f.endsWith('.crdownload'));
  if (files.length) { got = join(DLDIR, files[0]); break; }
}
if (!got) { log('❌ Không có file tải về'); process.exit(2); }
const dest = join(OUT, destFile);
await copyFile(got, dest);
const kb = Math.round((await stat(dest)).size / 1024);
log(`✔ ${destFile} (${kb} KB)`);
// thoát chế độ ảnh về hội thoại
await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }).catch(() => {});
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }).catch(() => {});
process.exit(0);
