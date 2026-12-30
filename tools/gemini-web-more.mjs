// Măng Tre — vẽ THÊM tranh cho "Chú Vịt Xấu Xí" ngay trong hội thoại đã có
// (bảng nhân vật + 7 tranh đầu ở đầu hội thoại) để nhân vật giữ nguyên.
// Đọc data/stories/chu-vit-xau-xi.json, tìm các trang art-gemini/*.png chưa có file
// rồi nhờ Gemini vẽ theo đúng trích đoạn từng trang. Chạy: node tools/gemini-web-more.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, basename } from 'node:path';

const CDP = 'http://127.0.0.1:9222';
const CONV = 'https://gemini.google.com/app/200d56a9b26695c9'; // hội thoại Chú Vịt Xấu Xí (đã có bảng nhân vật + 7 tranh)
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'public', 'assets', 'art-gemini');
const TMP = join(ROOT, '.tmp');
const STORY = JSON.parse(readFileSync(join(ROOT, 'data', 'stories', 'chu-vit-xau-xi.json'), 'utf8'));

const STYLE_VN = `Tranh minh họa sách thiếu nhi, màu gouache phẳng mềm có vân giấy nhẹ. Bảng màu ấm cố định: nền kem #FBF3E4, nâu mực ấm #3E3128, đất nung #E07856, xanh râu #7FA07C, vàng mật #F2B950, xanh trời nhạt #7FB5C9, hồng trái mơ #C96B84. Nét tròn trịa thân thiện, mắt chấm tròn, má hồng, không bóng đổ gắt, ánh sáng dịu từ trái trên. TUYỆT ĐỐI không có chữ, số, logo hay watermark trong tranh. Khung ngang tỉ lệ 4:3.`;
const NEG_VN = `Không đổi nhân vật so với bảng nhân vật và các tranh đã vẽ ở đầu hội thoại. Không chữ hay số trong tranh, không watermark, không chân tay thừa, không mặt méo mó, không màu neon, không ảnh chụp thực, không dựng 3D.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

async function cdpJson(path, method = 'GET') {
  const r = await fetch(CDP + path, { method });
  if (!r.ok) throw new Error(`CDP ${path} -> ${r.status}`);
  return r.json();
}

class Tab {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && this.pending.has(m.id)) { const { res, rej } = this.pending.get(m.id); this.pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } }); }
  static async open() {
    const tabs = await cdpJson('/json/list');
    const tab = tabs.find((t) => t.type === 'page' && t.url.includes('gemini.google.com'));
    if (!tab?.webSocketDebuggerUrl) throw new Error('Không thấy tab Gemini đang mở.');
    await cdpJson(`/json/activate/${tab.id}`).catch(() => {});
    const ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
    const t = new Tab(ws);
    await t.send('Runtime.enable');
    await t.send('Page.enable');
    t.targetInfo = tab;
    return t;
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('Lỗi trong trang: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result?.value;
  }
  async screenshot(file) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    await writeFile(file, Buffer.from(r.data, 'base64'));
    log('📸 ảnh chụp lưu:', file);
  }
}

const PAGE_HELPERS = `
window.__h = {
  editor() {
    return document.querySelector('div[contenteditable="true"][role="textbox"]')
      || document.querySelector('rich-textarea div[contenteditable="true"]')
      || document.querySelector('textarea[aria-label]');
  },
  focusEditor() { const ed = this.editor(); if (!ed) return 'NO_EDITOR'; ed.focus(); return 'OK'; },
  editorLen() { const ed = this.editor(); return ed ? ed.textContent.trim().length : -1; },
  sendBtn() {
    const btns = [...document.querySelectorAll('button[aria-label]')];
    return btns.find(b => /gửi|send/i.test(b.getAttribute('aria-label')) && !b.disabled)
      || btns.find(b => /gửi|send/i.test(b.getAttribute('aria-label')));
  },
  imgs() {
    return [...document.querySelectorAll('img')]
      .map(i => i.src)
      .filter(s => (s.includes('lh3.google.com/gg/') || s.includes('googleusercontent'))
        && !s.includes('=s32') && !s.includes('w64-h64') && !s.includes('/ogw/'));
  },
  busy() {
    const stopBtn = [...document.querySelectorAll('button[aria-label]')]
      .some(b => /dừng|stop/i.test(b.getAttribute('aria-label')) && !b.disabled);
    return stopBtn || !!document.querySelector('mat-progress-bar, .response-loading, mat-spinner');
  },
};
'HELPERS_OK'
`;

async function h(tab, expr, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { return await tab.eval(expr); }
    catch (e) {
      const m = String(e.message);
      if (m.includes('undefined') || m.includes('__h') || m.includes('Lỗi trong trang')) {
        await sleep(1500);
        try { await tab.eval(PAGE_HELPERS); } catch {}
        continue;
      }
      throw e;
    }
  }
  throw new Error('Trang không phản hồi.');
}

// chờ editor xuất hiện (trang đang sinh tranh thì ẩn editor) — tối đa timeoutMs
async function waitEditorReady(tab, timeoutMs = 120000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const r = await h(tab, 'window.__h.focusEditor()');
    if (r === 'OK') return true;
    await sleep(5000);
  }
  return false;
}

async function typePrompt(tab, text) {
  for (let i = 1; i <= 10; i++) {
    const focus = await h(tab, 'window.__h.focusEditor()');
    if (focus !== 'OK') {
      log(`  gõ lần ${i}: ${focus} — chờ 8s...`);
      await sleep(8000);
      continue;
    }
    await sleep(300);
    await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
    await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
    await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
    await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
    await sleep(200);
    await tab.send('Input.insertText', { text });
    await sleep(500);
    const len = (await h(tab, 'window.__h.editorLen()')) || 0;
    if (len > 10) return true;
    log(`  gõ lần ${i}: FAIL (len=${len}) — chờ 8s...`);
    await sleep(8000);
  }
  await tab.screenshot(join(TMP, 'gemini-fail.png'));
  return false;
}

async function sendNow(tab) {
  await h(tab, `(() => { const b = window.__h.sendBtn(); if (b) { b.click(); return 'CLICKED'; } return 'NO_BTN'; })()`);
  await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
}

async function waitImages(tab, beforeCount, timeoutMs) {
  const t0 = Date.now();
  let stable = 0, lastCount = beforeCount;
  while (Date.now() - t0 < timeoutMs) {
    await sleep(3000);
    const now = (await h(tab, 'window.__h.imgs().length')) || 0;
    const busy = await h(tab, 'window.__h.busy()');
    if (now > lastCount) { lastCount = now; stable = 0; } else stable++;
    if (now > beforeCount && !busy && stable >= 3) {
      await sleep(2500);
      const srcs = await h(tab, 'window.__h.imgs()');
      return srcs.slice(beforeCount);
    }
  }
  const srcs = await h(tab, 'window.__h.imgs()');
  return srcs.length > beforeCount ? srcs.slice(beforeCount) : null;
}

async function download(tab, src, file) {
  const variants = [src.replace(/=[^=#]*$/, '=s0'), src];
  for (const u of variants) {
    try {
      const r = await fetch(u);
      if (r.ok) {
        const b = Buffer.from(await r.arrayBuffer());
        if (b.length > 20000) { await writeFile(file, b); return b.length; }
      }
    } catch {}
  }
  try {
    const tree = await tab.send('Page.getFrameTree');
    const fid = tree.frameTree.frame.id;
    for (const u of variants) {
      try {
        const rc = await tab.send('Page.getResourceContent', { frameId: fid, url: u });
        if (rc?.content) {
          const b = Buffer.from(rc.content, rc.base64Encoded ? 'base64' : 'utf8');
          if (b.length > 20000) { await writeFile(file, b); return b.length; }
        }
      } catch {}
    }
  } catch {}
  return 0;
}

function buildMessage(missing, first) {
  const lines = [];
  if (first) {
    lines.push(`Quyển truyện tranh "Chú Vịt Xấu Xí" của mình cần DÀY THÊM: mỗi trang chỉ một tranh nên bé đọc chưa đã. Giờ mình cần vẽ THÊM ${missing.length} trang chèn giữa các tranh đã có.`);
    lines.push(`Lưu ý quan trọng: nhân vật (chú vịt xấu xí, mẹ vịt, sáu vịt con vàng, cậu mèo đen, chị gà chân ngắn, bà lão, thiên nga trắng) phải GIỐNG HỆT bảng nhân vật và các tranh đã vẽ ở đầu hội thoại — đúng màu lông, đúng khuôn mặt, chỉ khác khoảnh khắc và bối cảnh.`);
  } else {
    lines.push(`Tiếp tục vẽ những tranh còn thiếu nhé — vẫn đúng nhân vật như bảng đầu hội thoại, mỗi tranh một khung ngang 4:3 riêng biệt, đúng thứ tự:`);
  }
  lines.push(`Mỗi tranh là MỘT khung ngang 4:3 RIÊNG BIỆT (không ghép lưới, không nhiều cảnh trong một tấm), vẽ đúng khoảnh khắc của đoạn truyện được trích ngay dưới đây:`);
  lines.push(``);
  missing.forEach((m, i) => {
    lines.push(`[TRANG THÊM ${i + 1} — chèn vào sau câu "${m.after}"]`);
    lines.push(`Trích đoạn trang này: "${m.quote}"`);
    lines.push(`Bức tranh phải thể hiện: ${m.alt}`);
    lines.push(``);
  });
  lines.push(`Vẽ đủ ${missing.length} tranh nhé.`);
  lines.push(STYLE_VN);
  lines.push(NEG_VN);
  return lines.join('\n');
}

async function main() {
  await mkdir(OUT, { recursive: true });

  // các trang cần tranh mới: art trỏ art-gemini/*.png mà chưa có file
  const secs = STORY.leozstudio.sections;
  const missing = [];
  for (let i = 0; i < secs.length; i++) {
    const a = secs[i].art;
    if (a.includes('art-gemini') && a.endsWith('.png') && !existsSync(join(ROOT, 'public', a))) {
      const prev = secs[i - 1]?.paragraphs?.at(-1) ?? 'trang bìa';
      missing.push({
        file: basename(a),
        after: (prev || '').slice(0, 40),
        quote: secs[i].paragraphs.join(' ').slice(0, 260),
        alt: secs[i].artAlt,
      });
    }
  }
  if (!missing.length) { log('Không thiếu tranh nào — xong rồi!'); process.exit(0); }
  log(`Cần vẽ thêm ${missing.length} tranh: ${missing.map((m) => m.file.replace('.png', '')).join(', ')}`);

  const tab = await Tab.open();
  log('Đã nối tab:', tab.targetInfo.url);
  log('Mở lại hội thoại Chú Vịt Xấu Xí...');
  await tab.send('Page.navigate', { url: CONV });
  await sleep(7000);
  await tab.eval(PAGE_HELPERS);

  // chờ hội thoại ổn định (ảnh cũ tải xong, số lượng đứng yên)
  let stable0 = 0, c0 = -1;
  while (stable0 < 3) {
    const n = (await h(tab, 'window.__h.imgs().length')) || 0;
    if (n === c0) stable0++; else { stable0 = 0; c0 = n; }
    await sleep(3000);
  }
  let before = c0;
  log(`Hội thoại sẵn sàng — ${before} ảnh sẵn có.`);

  const got = [];
  let round = 0;
  while (got.length < missing.length && round < 4) {
    round++;
    const rest = missing.slice(got.length);
    log(`Tin ${round}: nhờ vẽ ${rest.length} tranh...`);
    if (!(await waitEditorReady(tab))) { await tab.screenshot(join(TMP, 'gemini-fail.png')); log('❌ Editor không bao giờ xuất hiện.'); break; }
    if (!(await typePrompt(tab, buildMessage(rest, round === 1)))) { log('❌ Không gõ được.'); break; }
    await sleep(500);
    await sendNow(tab);
    const srcs = await waitImages(tab, before, 600000);
    if (!srcs?.length) { log('  (không có tranh mới — thử vòng sau)'); await sleep(3000); continue; }
    before += srcs.length;
    got.push(...srcs);
    log(`  +${srcs.length} tranh (tổng ${got.length}/${missing.length})`);
  }

  let saved = 0;
  for (let i = 0; i < Math.min(got.length, missing.length); i++) {
    const file = join(OUT, missing[i].file);
    const size = await download(tab, got[i], file);
    if (size) { saved++; log(`✔ ${missing[i].file} (${(size / 1024).toFixed(0)} KB)`); }
    else log(`✗ không tải được ${missing[i].file}`);
  }
  log(saved === missing.length
    ? `✅ Đủ ${saved} tranh mới. Chạy: powershell -File tools/trim-watermark.ps1`
    : `⚠ Được ${saved}/${missing.length} — chạy lại lệnh này để vẽ nốt phần thiếu.`);
  process.exit(saved === missing.length ? 0 : 2);
}

main().catch((e) => { console.error('❌', e.message); process.exit(1); });
