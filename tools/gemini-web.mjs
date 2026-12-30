// Măng Tre — tạo tranh qua tab Gemini (đã đăng nhập) điều khiển bằng CDP 9222.
// Cách làm (theo ý chủ truyện): MỘT hội thoại cho cả truyện —
//   tin 1: dán TOÀN BỘ truyện Leoz-Studio bằng tiếng Việt + yêu cầu bảng nhân vật
//   tin 2: yêu cầu xuất một lượt 7 tranh (bìa + 6 cảnh), mỗi tranh gắn đúng trích đoạn
//   tin 3+: nhắc tiếp các cảnh còn thiếu cho tới khi đủ
// Chạy: node tools/gemini-web.mjs [cay-tre|chu-vit]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const CDP = 'http://127.0.0.1:9222';
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'public', 'assets', 'art-gemini');
const TMP = join(ROOT, '.tmp');
const DATA = join(ROOT, 'data', 'stories');

const STORIES = {
  'cay-tre': { file: 'cay-tre-tram-dot.json' },
  'chu-vit': { file: 'chu-vit-xau-xi.json' },
};

const STYLE_VN = `Tranh minh họa sách thiếu nhi, màu gouache phẳng mềm có vân giấy nhẹ. Bảng màu ấm cố định: nền kem #FBF3E4, nâu mực ấm #3E3128, đất nung #E07856, xanh râu #7FA07C, vàng mật #F2B950, xanh trời nhạt #7FB5C9, hồng trái mơ #C96B84. Nét tròn trịa thân thiện, mắt chấm tròn, má hồng, không bóng đổ gắt, ánh sáng dịu từ trái trên. TUYỆT ĐỐI không có chữ, số, logo hay watermark trong tranh. Khung ngang tỉ lệ 4:3.`;
const NEG_VN = `Không đổi nhân vật so với bảng nhân vật đã vẽ ở trên. Không chữ hay số trong tranh, không watermark, không chân tay thừa, không mặt méo mó, không màu neon, không ảnh chụp thực, không dựng 3D.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

async function cdpJson(path, method = 'GET') {
  const r = await fetch(CDP + path, { method });
  if (!r.ok) throw new Error(`CDP ${path} -> ${r.status}. Browser còn mở không?`);
  return r.json();
}

class Tab {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && this.pending.has(m.id)) { const { res, rej } = this.pending.get(m.id); this.pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } }); }
  static async open() {
    let tabs = await cdpJson('/json/list');
    let tab = tabs.find((t) => t.type === 'page' && t.url.includes('gemini.google.com'));
    if (!tab) {
      log('Không thấy tab Gemini — tạo tab mới...');
      await cdpJson('/json/new?url=https://gemini.google.com/app', 'PUT');
      await sleep(5000);
      tabs = await cdpJson('/json/list');
      tab = tabs.find((t) => t.type === 'page' && t.url.includes('gemini.google.com')) || tabs.find((t) => t.type === 'page');
    }
    if (!tab?.webSocketDebuggerUrl) throw new Error('Không lấy được webSocketDebuggerUrl.');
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
  async screenshot(file, note = '') {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    await writeFile(file, Buffer.from(r.data, 'base64'));
    log('📸 ảnh chụp lưu:', file, note);
  }
}

const PAGE_HELPERS = `
window.__h = {
  editor() {
    return document.querySelector('div[contenteditable="true"][role="textbox"]')
      || document.querySelector('rich-textarea div[contenteditable="true"]')
      || document.querySelector('textarea[aria-label]');
  },
  focusEditor() {
    const ed = this.editor();
    if (!ed) return 'NO_EDITOR';
    ed.focus();
    return 'OK';
  },
  editorLen() {
    const ed = this.editor();
    return ed ? ed.textContent.trim().length : -1;
  },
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

// gọi helper trong trang — nếu trang vừa tải lại (window.__h mất) thì tiêm lại rồi thử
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
  throw new Error('Trang không phản hồi sau nhiều lần thử.');
}

async function typePrompt(tab, text, tries = 5) {
  for (let i = 1; i <= tries; i++) {
    const focus = await h(tab, 'window.__h.focusEditor()');
    if (focus !== 'OK') { log(`  gõ lần ${i}: ${focus} — chờ 5s...`); await sleep(5000); continue; }
    await sleep(300);
    // xoá chữ cũ: Ctrl+A + Delete
    await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
    await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
    await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
    await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
    await sleep(200);
    await tab.send('Input.insertText', { text });
    await sleep(500);
    const len = (await h(tab, 'window.__h.editorLen()')) || 0;
    if (len > 10) return;
    log(`  gõ lần ${i}: FAIL (len=${len}) — chờ 5s...`);
    await sleep(5000);
  }
  await tab.screenshot(join(TMP, 'gemini-fail.png'));
  throw new Error('Không gõ được prompt. Xem .tmp/gemini-fail.png');
}

async function sendNow(tab) {
  await tab.eval(`(() => { const b = window.__h.sendBtn(); if (b) { b.click(); return 'CLICKED'; } return 'NO_BTN'; })()`);
  await tab.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
}

// Chờ ảnh mới: đợi số ảnh tăng và Gemini nghỉ tay (không còn nút Dừng), số liệu ổn định 2 lần liên tiếp
async function waitImages(tab, beforeCount, timeoutMs) {
  const t0 = Date.now();
  let stable = 0, lastCount = beforeCount;
  while (Date.now() - t0 < timeoutMs) {
    await sleep(3000);
    const now = (await h(tab, 'window.__h.imgs().length')) || 0;
    const busy = await h(tab, 'window.__h.busy()');
    if (now > lastCount) { lastCount = now; stable = 0; } else stable++;
    if (now > beforeCount && !busy && stable >= 2) {
      await sleep(2000);
      const srcs = await h(tab, 'window.__h.imgs()');
      return srcs.slice(beforeCount);
    }
  }
  const srcs = await h(tab, 'window.__h.imgs()');
  return srcs.length > beforeCount ? srcs.slice(beforeCount) : null;
}

async function download(tab, src, file) {
  const variants = [src.replace(/=[^=#]*$/, '=s0'), src];
  // 1) tải trực tiếp (URL công khai)
  for (const u of variants) {
    try {
      const r = await fetch(u);
      if (r.ok) {
        const b = Buffer.from(await r.arrayBuffer());
        if (b.length > 20000) { await writeFile(file, b); return b.length; }
      }
    } catch {}
  }
  // 2) lấy qua chính trang (có cookie) — Page.getResourceContent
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

// ---------- dựng prompt tiếng Việt từ dữ liệu truyện ----------

function firstSentences(paragraphs, maxChars = 220) {
  const text = paragraphs.join(' ');
  const parts = text.split(/(?<=[.!?…])\s+/);
  let out = '';
  for (const p of parts) { if ((out + ' ' + p).trim().length > maxChars && out) break; out = (out + ' ' + p).trim(); }
  return out;
}

function loadStory(slug) {
  const cfg = STORIES[slug];
  const st = JSON.parse(readFileSync(join(DATA, cfg.file), 'utf8'));
  const secs = st.leozstudio.sections.map((s) => ({
    file: s.art.replace(/^.*\//, '').replace(/\.svg$/, ''),
    title: s.title,
    quote: firstSentences(s.paragraphs),
    alt: s.artAlt,
  }));
  const cover = st.cover.replace(/^.*\//, '').replace(/\.svg$/, '');
  const fullText = [
    `TRUYỆN: ${st.title} — ${st.subtitle}`,
    ...(st.leozstudio.sections.flatMap((s, i) => [``, `Cảnh ${i + 1} — ${s.title}:`, ...s.paragraphs])),
  ].join('\n');
  return { title: st.title, subtitle: st.subtitle, coverFile: cover, coverAlt: st.coverAlt, sections: secs, fullText };
}

const SHEETS_VN = {
  'cay-tre': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, các nhân vật đứng cạnh nhau toàn thân, nhìn thẳng, cùng tỉ lệ để so sánh:
(1) KHOAI — cậu bé nông dân nghèo hiền lành chừng 15 tuổi, gầy mà khỏe, áo nâu vá nhiều mảnh, quàng khăn rằn xanh đen, mặt tròn hiền, mắt đen to, tóc đen ngắn, chân trần.
(2) BỤT — ông lão hiền từ tóc trắng búi nhỏ, râu bạc dài, áo choàng vàng cam ngoài áo nâu, dép gỗ, mắt cười cong, tay chống gậy tre.
(3) PHÙ — bác phú ông béo tham lam, bụng to tròn, áo lụa đỏ tía, khăn lục bình xanh đậm, mắt hí cong, đeo nhẫn vàng.
(4) CÂY TRE TRĂM ĐỐT — cây tre cao vàng-xanh ánh bí mật, trăm đốt rõ, một đốt hé mở như rương nhỏ tỏa ánh vàng ấm.`,
  'chu-vit': `Bảng nhân vật (character sheet) trên nền kem #FBF3E4, các nhân vật đứng cạnh nhau toàn thân, cùng tỉ lệ:
(1) CHÚ VỊT XẤU XÍ — vịt con to hơn đàn anh em, lông xám nâu không đều, mỏ xám đậm, cổ hơi dài, mắt to hiền buồn, chân xám.
(2) MẸ VỊT — lông nâu nhạt đều, mỏ vàng cam, mắt hiền chăm chút.
(3) SÁU VỊT CON — lông vàng bông xốp dễ thương giống hệt nhau.
(4) HAI THIÊN NGA TRẮNG — lông trắng tinh, mỏ cam, cổ cong thanh thoát.`,
};

function sheetMessage(slug, story) {
  return `Mình đang làm một quyển tranh thiếu nhi bằng giọng kể rất nhẹ nhàng, ấm áp, hoàn toàn không rùng rợm, bối cảnh là làng quê Việt Nam. Đây là TOÀN BỘ câu chuyện "${story.title}" (${story.subtitle}).

"""${story.fullText}"""

NHIỆM VỤ 1 — Hãy đọc kỹ câu chuyện trên, nắm chắc từng nhân vật, tính cách và bối cảnh Việt Nam của truyện. Sau đó vẽ: ${SHEETS_VN[slug]}

${STYLE_VN}`;
}

function scenesMessage(story) {
  const lines = [
    `Tuyệt vời! Giờ NHIỆM VỤ 2 — dựa vào câu chuyện mình đã gửi và bảng nhân vật vừa vẽ (giữ nhân vật ĐÚNG như bảng, không đổi trang phục/màu lông/khuôn mặt), hãy vẽ ${story.sections.length + 1} TRANG TRUYỆN TRANH. Mỗi tranh là MỘT khung ngang 4:3 RIÊNG BIỆT (không ghép lưới, không nhiều cảnh trong một tấm), đúng thứ tự từ trên xuống dưới:`,
    ``,
    `[TRANG BÌA] ${story.coverAlt}`,
  ];
  story.sections.forEach((s, i) => {
    lines.push(``);
    lines.push(`[TRANH ${i + 1} — "${s.title}"] Trích đúng đoạn truyện: "${s.quote}" — Yêu cầu hình ảnh: ${s.alt}`);
  });
  lines.push(``);
  lines.push(`Vẽ đủ ${story.sections.length + 1} tranh, tranh nào cũng đúng nhân vật, đúng hoàn cảnh đoạn truyện tương ứng.`);
  lines.push(STYLE_VN);
  lines.push(NEG_VN);
  return lines.join('\n');
}

function continueMessage(story, missing) {
  const lines = [
    `Tiếp tục vẽ những tranh còn thiếu nhé — vẫn đúng bảng nhân vật ở đầu hội thoại, mỗi tranh MỘT khung ngang 4:3 riêng biệt, đúng thứ tự:`,
    ``,
  ];
  for (const m of missing) lines.push(`[${m.label}] Trích đoạn: "${m.quote}" — Hình ảnh: ${m.alt}`, ``);
  lines.push(STYLE_VN, NEG_VN);
  return lines.join('\n');
}

// ---------- chạy một truyện ----------

async function runStory(tab, slug) {
  const story = loadStory(slug);
  const wanted = [
    { label: 'TRANG BÌA', file: story.coverFile, quote: story.coverAlt, alt: story.coverAlt },
    ...story.sections.map((s, i) => ({ label: `TRANH ${i + 1}`, file: s.file, quote: s.quote, alt: s.alt })),
  ];

  log(`📗 ${slug} (${story.title}): mở hội thoại mới...`);
  await tab.send('Page.navigate', { url: 'https://gemini.google.com/app' });
  await sleep(6000);
  await tab.eval(PAGE_HELPERS);

  // tin 1: cả truyện + bảng nhân vật
  log('  tin 1: gửi cả truyện + yêu cầu bảng nhân vật...');
  let before = 0;
  await typePrompt(tab, sheetMessage(slug, story));
  await sendNow(tab);
  let srcs = await waitImages(tab, before, 300000);
  if (!srcs?.length) { await tab.screenshot(join(TMP, `fail-${slug}-sheet.png`)); throw new Error(`${slug}: không thấy ảnh bảng nhân vật (xem .tmp/fail-${slug}-sheet.png)`); }
  const sheetFile = join(OUT, `${slug}-sheet.png`);
  const n = await download(tab, srcs[srcs.length - 1], sheetFile);
  if (!n) { await tab.screenshot(join(TMP, `fail-${slug}-sheet.png`)); throw new Error(`${slug}: không tải được bảng nhân vật`); }
  log(`  ✔ bảng nhân vật (${(n / 1024).toFixed(0)} KB)`);
  before = srcs.length;

  // tin 2: yêu cầu xuất một lượt cả bìa + các tranh
  log(`  tin 2: yêu cầu ${wanted.length} tranh một lượt...`);
  await sleep(3000);
  await typePrompt(tab, scenesMessage(story));
  await sendNow(tab);
  let got = [];
  srcs = await waitImages(tab, before, 540000);
  if (srcs?.length) {
    before += srcs.length;
    got.push(...srcs);
  }
  log(`  nhận được ${got.length}/${wanted.length} tranh sau tin 2`);

  // tin 3+: nhắc tiếp cảnh còn thiếu (tối đa 3 lần nhắc)
  for (let round = 1; got.length < wanted.length && round <= 3; round++) {
    const missing = wanted.slice(got.length);
    log(`  tin ${2 + round}: nhắc tiếp ${missing.length} tranh còn thiếu...`);
    await sleep(4000);
    await typePrompt(tab, continueMessage(story, missing));
    await sendNow(tab);
    srcs = await waitImages(tab, before, 540000);
    if (!srcs?.length) { log('    (không có tranh mới — thử vòng sau)'); continue; }
    before += srcs.length;
    got.push(...srcs);
    log(`    +${srcs.length} tranh (tổng ${got.length}/${wanted.length})`);
  }

  // lưu theo thứ tự
  let saved = 0;
  for (let i = 0; i < Math.min(got.length, wanted.length); i++) {
    const file = join(OUT, `${wanted[i].file}.png`);
    const size = await download(tab, got[i], file);
    if (size) { saved++; log(`  ✔ ${wanted[i].file}.png (${(size / 1024).toFixed(0)} KB)`); }
    else log(`  ✗ không tải được ${wanted[i].file}`);
  }
  if (saved < wanted.length) {
    log(`  ⚠ ${slug}: thiếu ${wanted.length - saved} tranh — chạy lại lệnh này sẽ thử phần còn thiếu.`);
  } else {
    log(`  ✅ ${slug}: đủ ${saved} tranh.`);
  }
}

async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(TMP, { recursive: true });
  const tab = await Tab.open();
  log('Đã nối tab:', tab.targetInfo.url);
  await tab.eval(PAGE_HELPERS);
  const want = process.argv[2];
  const slugs = want && STORIES[want] ? [want] : Object.keys(STORIES);
  const failed = [];
  for (const s of slugs) {
    try { await runStory(tab, s); }
    catch (e) { log(`❌ ${s}: ${e.message}`); failed.push(s); }
  }
  log(failed.length ? `⚠ Xong với lỗi ở: ${failed.join(', ')}` : '✅ Xong toàn bộ. Chạy: powershell -File tools/trim-watermark.ps1');
  process.exit(failed.length ? 2 : 0);
}

main().catch((e) => { console.error('❌', e.message); process.exit(1); });
