// Thu nho moi trang .png (pXX/sXX) trong art-gemini -> .jpg 1600px, xoa .png,
// cap nhat "art" trong data/stories/*.json tu .png sang .jpg.
// Bo qua file .png nao van la WebP (chua webp2png) — bao loi de chay lai buoc do truoc.
// Dung: node tools/finalize-pages.mjs [--dry]
import { readdir, readFile, writeFile, unlink, rename, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const DRY = process.argv.includes('--dry');
const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const DIR = join(ROOT, 'assets', 'art-gemini');
const STORIES = join(ROOT, 'data', 'stories');
const log = (...a) => console.log(...a);

const files = (await readdir(DIR)).filter((f) => /^.*-p\d+\.png$|^.*-s\d+\.png$/.test(f));
const webpLeft = [];
for (const f of files) {
  const b = await readFile(join(DIR, f));
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45) webpLeft.push(f);
}
if (webpLeft.length) { console.error('❌ Con WebP chua chuyen PNG, chay webp2png truoc:', webpLeft.join(', ')); process.exit(1); }

let done = 0, skip = 0;
for (const f of files) {
  const jpg = f.replace(/\.png$/, '.jpg');
  const pJpg = join(DIR, jpg);
  let has = true; try { await access(pJpg, constants.F_OK); } catch { has = false; }
  if (has) { skip++; continue; }
  if (DRY) { log(`(dry) ${f} -> ${jpg}`); done++; continue; }
  try {
    execSync(`powershell -NoProfile -ExecutionPolicy Bypass -File "${join(ROOT, 'tools', 'shrink-one.ps1')}" -src "${join(DIR, f)}" -dst "${pJpg}"`, { stdio: 'pipe' });
    const kb = Math.round((await readFile(pJpg)).length / 1024);
    await unlink(join(DIR, f));
    log(`✔ ${jpg} (${kb} KB)`); done++;
  } catch (e) { log(`✗ ${f}: ${e.message.slice(0, 80)}`); }
}
log(`Trang: ${done} thu nho, ${skip} bo qua (da co).`);

// chuyen sheet ra .tmp (khong dung tren web)
for (const f of (await readdir(DIR)).filter((x) => x.endsWith('-sheet.png'))) {
  if (!DRY) await rename(join(DIR, f), join(ROOT, '.tmp', f));
  log(`sheet -> .tmp/${f}`);
}

// cap nhat JSON
if (!DRY) {
  for (const j of (await readdir(STORIES)).filter((x) => x.endsWith('.json'))) {
    const p = join(STORIES, j);
    let txt = await readFile(p, 'utf8');
    const before = txt;
    txt = txt.replace(/(assets\/art-gemini\/[^"']+?-(?:p\d+|s\d+))\.png/g, '$1.jpg');
    if (txt !== before) { await writeFile(p, txt); log(`↻ ${j}: art -> .jpg`); }
  }
}
log('Xong.');
