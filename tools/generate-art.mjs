// Măng Tre — sinh tranh Gemini bằng API (nano banana)
// Cách chạy:
//   1) Tạo file E:\truyen-thieunhi\.gemini-key chứa API key (lấy ở aistudio.google.com/apikey)
//      hoặc set biến môi trường GEMINI_API_KEY
//   2) node tools/generate-art.mjs            -> generate cả 2 truyện
//      node tools/generate-art.mjs cay-tre    -> chỉ truyện Cây Tre
// Tranh ghi đè vào public/assets/art-gemini/*.png — chế độ truyện tranh tự dùng PNG này.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { STYLE, NEG, STORIES } from './prompts.mjs';

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'public', 'assets', 'art-gemini');
const MODEL = 'gemini-2.5-flash-image';
const DELAY_MS = 8000; // nể free-tier

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const f = join(ROOT, '.gemini-key');
  if (existsSync(f)) return (await readFile(f, 'utf8')).trim();
  return null;
}

async function callGemini(key, parts) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '4:3' } },
    }),
  });
  const j = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(j?.error?.message || res.status + ' ' + res.statusText);
    err.status = res.status;
    throw err;
  }
  const imgPart = j?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data || p.inline_data?.data);
  if (!imgPart) throw new Error('Gemini không trả ảnh: ' + (j?.promptFeedback?.blockReason || 'không rõ lý do'));
  const d = imgPart.inlineData || imgPart.inline_data;
  return { data: d.data, mime: d.mimeType || d.mime_type || 'image/png' };
}

async function gen(key, name, text, refImage) {
  const parts = [{ text }];
  if (refImage) parts.push({ inlineData: { mimeType: refImage.mime, data: refImage.data } });
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await callGemini(key, parts);
    } catch (e) {
      if (e.status === 429 && attempt < 3) {
        console.log(`  ⏳ ${name}: bị giới hạn tốc độ, chờ 60s...`);
        await sleep(60000);
        continue;
      }
      throw e;
    }
  }
}

async function runStory(key, slug) {
  const cfg = STORIES[slug];
  if (!cfg) throw new Error('Không biết truyện: ' + slug);
  console.log(`\n📗 ${slug} — tạo character sheet...`);
  const sheet = await gen(key, slug + '-sheet', cfg.sheet);
  await writeFile(join(OUT, `${slug}-sheet.png`), Buffer.from(sheet.data, 'base64'));
  for (const sc of cfg.scenes) {
    const prompt = `${sc.prompt} Match the characters EXACTLY to the attached reference sheet. ${STYLE} ${NEG}`;
    console.log(`  🎨 ${sc.file}...`);
    const img = await gen(key, sc.file, prompt, sheet);
    await writeFile(join(OUT, `${sc.file}.png`), Buffer.from(img.data, 'base64'));
    console.log('  ✔ ' + sc.file + '.png');
    await sleep(DELAY_MS);
  }
}

async function main() {
  const key = await getKey();
  if (!key) {
    console.error('❌ Chưa có API key Gemini. Dán key vào E:\\truyen-thieunhi\\.gemini-key hoặc set GEMINI_API_KEY.');
    process.exit(1);
  }
  await mkdir(OUT, { recursive: true });
  const want = process.argv[2];
  const slugs = want && STORIES[want] ? [want] : Object.keys(STORIES);
  for (const s of slugs) await runStory(key, s);
  console.log('\n✅ Xong. Mở lại trang truyện tranh (F5 nếu còn ảnh cũ).');
}

main().catch((e) => { console.error('❌ Lỗi:', e.message); process.exit(1); });
