// Măng Tre — sinh bản ghi giọng đọc (Google TTS tiếng Việt, không cần key)
// Mỗi trang: cắt câu thành đoạn ≤190 ký tự → tải MP3 từng đoạn → ghép lại.
// Chạy: node tools/tts-google.mjs [slug]
import { writeFile, mkdir, stat } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const AUDIO = join(ROOT, 'public', 'assets', 'audio');
const DATA = join(ROOT, 'data', 'stories');
const BOOKS = {
  'chu-vit-xau-xi': { file: 'chu-vit-xau-xi.json' },
  'cay-tre-tram-dot': { file: 'cay-tre-tram-dot.json' },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);

function chunkText(text, max = 190) {
  const sentences = text.split(/(?<=[.!?…:])\s+/);
  const chunks = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + ' ' + s).trim().length <= max) { cur = (cur ? cur + ' ' : '') + s; }
    else {
      if (cur) chunks.push(cur);
      if (s.length <= max) cur = s;
      else { // câu dài quá: cắt tại dấu phẩy / khoảng trắng
        let piece = '';
        for (const w of s.split(' ')) {
          if ((piece + ' ' + w).length > max) { if (piece) chunks.push(piece.trim()); piece = w; }
          else piece = (piece ? piece + ' ' : '') + w;
        }
        cur = piece.trim();
      }
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

async function fetchTts(text) {
  const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=' + encodeURIComponent(text);
  for (let t = 1; t <= 4; t++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Referer: 'https://translate.google.com/' } });
      if (r.ok) {
        const b = Buffer.from(await r.arrayBuffer());
        if (b.length > 500 && b[0] === 0xff) return b;
      }
    } catch {}
    await sleep(1200 * t);
  }
  return null;
}

// khoảng lặng nhỏ giữa các câu: lấy từ một đoạn "dấu ba chấm" (~0.4s)
async function silence() {
  const b = await fetchTts('…');
  return b || Buffer.alloc(0);
}

function pageTexts(slug) {
  const st = JSON.parse(readFileSync(join(DATA, BOOKS[slug].file), 'utf8'));
  const pages = [{ key: 'cover', text: `${st.title}. ${st.subtitle}.` }];
  st.leozstudio.sections.forEach((s, i) => {
    pages.push({ key: 'p' + String(i + 1).padStart(2, '0'), text: [s.title + '.', ...s.paragraphs].join(' ') });
  });
  pages.push({ key: 'end', text: st.seedSentence });
  return pages;
}

async function main() {
  const want = process.argv[2];
  const sil = await silence();
  log('Khoảng lặng:', sil.length, 'bytes');
  for (const s of (want && BOOKS[want] ? [want] : Object.keys(BOOKS))) {
    const dir = join(AUDIO, s, 'google');
    await mkdir(dir, { recursive: true });
    const pages = pageTexts(s);
    for (const p of pages) {
      const file = join(dir, `${p.key}.mp3`);
      if (existsSync(file) && (await stat(file).catch(() => ({ size: 0 }))).size > 8000) continue;
      const chunks = chunkText(p.text);
      const parts = [];
      let fail = false;
      for (let i = 0; i < chunks.length; i++) {
        const b = await fetchTts(chunks[i]);
        if (!b) { log(`✗ ${s}/${p.key} đoạn ${i + 1}/${chunks.length}`); fail = true; break; }
        parts.push(b);
        if (i < chunks.length - 1 && sil.length) parts.push(sil);
        await sleep(350);
      }
      if (fail) continue;
      const out = Buffer.concat(parts);
      await writeFile(file, out);
      log(`✔ ${s}/google/${p.key}.mp3 — ${chunks.length} đoạn, ${(out.length / 1024).toFixed(0)} KB`);
    }
  }
  log('✅ Xong bản ghi giọng đọc.');
  process.exit(0);
}

main().catch((e) => { console.error('❌', e.message); process.exit(1); });
