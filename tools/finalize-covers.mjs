// Hoàn tất bìa truyện mới: cắt watermark góc (110px phải+dưới) → JPEG 1600px → xóa PNG to.
// Dùng: node tools/finalize-covers.mjs <slug1> [slug2 ...]
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const DIR = join(ROOT, 'assets', 'art-gemini');
const SLUGS = process.argv.slice(2);
if (!SLUGS.length) { console.error('Dùng: node tools/finalize-covers.mjs <slug1> [slug2 ...]'); process.exit(1); }

for (const slug of SLUGS) {
  const png = join(DIR, `${slug}-cover.png`);
  const jpg = join(DIR, `${slug}-cover.jpg`);
  if (!existsSync(png)) {
    console.log(`${slug}: bỏ qua ${existsSync(jpg) ? '(đã có .jpg)' : '(không có .png)'}`);
    continue;
  }
  try {
    execSync(`powershell -NoProfile -ExecutionPolicy Bypass -File "${join(ROOT, 'tools', 'finalize-one.ps1')}" -src "${png}" -dst "${jpg}"`, { stdio: 'inherit' });
    unlinkSync(png);
    console.log(`✔ ${slug}-cover.jpg (${Math.round(readFileSync(jpg).length / 1024)} KB)`);
  } catch (e) {
    console.log(`✗ ${slug}: ${e.message.slice(0, 100)}`);
  }
}
console.log('Xong bìa.');
