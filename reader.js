// Măng Tre — reader.js: trình đọc toàn màn hình
// A1 chuyển khung theo nhịp đọc · A5 song ngữ VI-EN · A6 tập đọc (Lexend + thước đọc)
// B1 kể phân vai + karaoke · B2 SFX & mixer · B6 đọc cùng AI · D5 dấu cảm xúc
import { Sfx, SFX_KEYWORDS } from './sfx.js';

const $ = (s, p = document) => p.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = new URLSearchParams(location.search).get('slug') || 'cay-tre-tram-dot';
const sfx = new Sfx();

const st = await fetch(`data/stories/${slug}.json`).then((r) => r.json());
const settings = load('mt.reader', {});
function load(k, d) { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch (e) { return d; } }
function save() { localStorage.setItem('mt.reader', JSON.stringify(settings)); }

/* ---------- dựng danh sách khung ---------- */
const panels = [];
panels.push({ kind: 'cover', art: st.cover, alt: st.coverAlt, bubbles: [{ t: `${st.title}`, cls: 'rd-bubble--title' }, { t: st.subtitle }] });
st.leozstudio.sections.forEach((s, i) => {
  const bs = [];
  if (s.caption) bs.push({ t: s.caption, cls: 'rd-bubble--cap', en: s.en?.caption });
  s.paragraphs.forEach((p, j) => bs.push({ t: p, en: s.en?.paragraphs?.[j] }));
  panels.push({ kind: 'scene', no: i + 1, art: s.art, alt: s.artAlt, title: s.title, bubbles: bs });
});
panels.push({ kind: 'end', art: st.cover, alt: st.coverAlt, bubbles: [{ t: 'Hết chuyện!', cls: 'rd-bubble--end' }, { t: `“${st.seedSentence}”`, cls: 'rd-bubble--seed' }] });

let idx = 0;
let lang = settings.lang || 'vi'; // vi | en | both
let learn = !!settings.learn;
let roles = !!settings.roles;
let auto = !!settings.auto;

$('#rd-title').textContent = st.title;
$('#rd-open').href = `story.html?slug=${slug}`;
document.title = `${st.title} (đọc to) — Măng Tre`;

/* ---------- vẽ khung ---------- */
const layers = [$('#rd-panel-a'), $('#rd-panel-b')];
let curLayer = 0;

function langLines(b) {
  if (lang === 'vi') return [b.t];
  if (lang === 'en') return b.en ? [b.en] : [b.t];
  return b.en ? [b.t, b.en] : [b.t];
}

function renderPanel(i, layer) {
  const p = panels[i];
  layer.innerHTML = '';
  const art = document.createElement('figure');
  art.className = 'rd-art';
  const img = document.createElement('img');
  img.src = p.art.replace('assets/art/', 'assets/art-gemini/');
  img.alt = p.alt; img.loading = 'eager'; img.draggable = false;
  art.append(img);

  const txt = document.createElement('div');
  txt.className = 'rd-text';
  p.bubbles.forEach((b, bi) => {
    const div = document.createElement('p');
    div.className = 'rd-bubble ' + (b.cls || '');
    div.dataset.bi = bi;
    langLines(b).forEach((line, li) => {
      const span = document.createElement('span');
      span.className = 'rd-line' + (li > 0 ? ' rd-line--en' : '');
      // tách từ để tô sáng khi đọc
      line.split(/\s+/).forEach((w, wi, arr) => {
        const ws = document.createElement('span');
        ws.className = 'rd-w'; ws.textContent = w;
        span.append(ws, ' ');
      });
      div.append(span);
      if (b.cls !== 'rd-bubble--cap' && lang !== 'en' && li === 0 && lang === 'both') {
        // nút loa phát âm câu (VI)
      }
    });
    // nút loa nhỏ cho từng câu
    const say = document.createElement('button');
    say.className = 'rd-say';
    say.title = 'Đọc to câu này';
    say.innerHTML = '🔈';
    say.addEventListener('click', (e) => { e.stopPropagation(); speakLine(b); });
    div.append(say);
    txt.append(div);
  });
  layer.append(art, txt);
  layer.dataset.i = i;
  return layer;
}

function showPanel(i, dir = 1) {
  idx = Math.max(0, Math.min(panels.length - 1, i));
  const next = layers[curLayer ^ 1];
  renderPanel(idx, next);
  next.hidden = false;
  next.classList.remove('is-out-l', 'is-out-r', 'is-in-l', 'is-in-r');
  const cur = layers[curLayer];
  cur.classList.remove('is-in-l', 'is-in-r');
  void cur.offsetWidth;
  cur.classList.add(dir > 0 ? 'is-out-l' : 'is-out-r');
  next.classList.add(dir > 0 ? 'is-in-r' : 'is-in-l');
  curLayer ^= 1;
  setTimeout(() => { layers[curLayer ^ 1].hidden = true; }, 620);
  $('#rd-count').textContent = `${idx + 1}/${panels.length}`;
  $('#rd-bar-fill').style.width = ((idx + 1) / panels.length * 100) + '%';
  stopReading(false);
  setActiveBubble(-1);
  triggerSfx(panels[idx]);
  markReadToday();
  updateRuler();
}

/* ---------- A1: khung "thở" theo bubble đang đọc ---------- */
function setActiveBubble(bi, progress = 0) {
  const layer = layers[curLayer];
  layer.querySelectorAll('.rd-bubble').forEach((b) => b.classList.remove('is-active', 'is-done'));
  if (bi < 0) {
    layer.querySelector('.rd-art img').style.transform = '';
    updateRuler();
    return;
  }
  const bubbles = [...layer.querySelectorAll('.rd-bubble')];
  bubbles.forEach((b, i) => { if (i < bi) b.classList.add('is-done'); });
  const b = bubbles[bi];
  if (!b) return;
  b.classList.add('is-active');
  // phóng nhẹ theo nhịp (guided panel flow)
  const img = layer.querySelector('.rd-art img');
  const n = bubbles.length;
  const t = n <= 1 ? 0.5 : bi / (n - 1);
  const originX = 20 + t * 60; // quét ngang nhẹ
  img.style.transformOrigin = `${originX}% 55%`;
  img.style.transform = 'scale(1.07)';
  b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  updateRuler(b);
}

/* ---------- A6: thước đọc màu ấm ---------- */
const ruler = $('#rd-ruler');
function updateRuler(activeBubble) {
  if (!learn) { ruler.hidden = true; return; }
  ruler.hidden = false;
  const b = activeBubble || layers[curLayer].querySelector('.rd-bubble.is-active');
  if (!b) { ruler.style.opacity = '0'; return; }
  const top = b.getBoundingClientRect().top;
  const h = b.getBoundingClientRect().height;
  ruler.style.opacity = '1';
  ruler.style.top = Math.max(8, top - 6) + 'px';
  ruler.style.height = Math.min(h + 12, window.innerHeight * 0.5) + 'px';
}

/* ---------- B2: SFX theo từ khoá của khung ---------- */
function triggerSfx(p) {
  if (!$('#rd-sfx-on').checked) return;
  const text = p.bubbles.map((b) => b.t).join(' ');
  const done = new Set();
  for (const [re, name] of SFX_KEYWORDS) {
    if (done.has(name)) continue;
    if (re.test(text)) { sfx.play(name); done.add(name); if (done.size >= 2) break; }
  }
}

/* ---------- Đọc to: edge audio (narrator) + phân vai + karaoke ---------- */
let audio = null;
let utterQueue = [];
let karaokeTimer = null;

function audioKey(p, kind = 'p') {
  if (p.kind === 'cover') return 'cover';
  if (p.kind === 'end') return 'end';
  return `p${String(p.no).padStart(2, '0')}`;
}
function audioSrc(p) { return `assets/audio/${slug}/hoai-my/${audioKey(p)}.mp3`; }

async function hasAudio(p) {
  try { const r = await fetch(audioSrc(p), { method: 'HEAD' }); return r.ok; } catch (e) { return false; }
}

function stopReading(clearUi = true) {
  if (audio) { audio.pause(); audio = null; }
  speechSynthesis.cancel();
  utterQueue = [];
  clearInterval(karaokeTimer); karaokeTimer = null;
  if (clearUi) $('#rd-play').textContent = '🔊';
}

/* B1: gán vai theo đặc điểm câu */
function roleOf(text, p) {
  if (p && p.kind !== 'scene') return 'narrator';
  const dialogue = /[“”]/.test(text);
  const mystic = /Bụt|ông Trời|tiên|thần|mộng|Rồng|Trời/i.test(text);
  const villain = /dì ghẻ|phú ông|giận|đập/i.test(text);
  if (mystic) return 'mystic';
  if (villain && dialogue) return 'villain';
  if (dialogue) return 'hero';
  return 'narrator';
}
const ROLE_TUNE = {
  narrator: { pitch: 1, rate: 1 },
  hero: { pitch: 1.25, rate: 1.05 },
  mystic: { pitch: 0.7, rate: 0.82 },
  villain: { pitch: 0.85, rate: 1.18 },
};

/* karaoke ước lượng theo số ký tự */
function startKaraoke(p, durationMs) {
  const bubbles = [...layers[curLayer].querySelectorAll('.rd-bubble')];
  const lens = p.bubbles.map((b) => langLineOf(b).length);
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const starts = lens.map((l) => { const s = acc / total; acc += l; return s; });
  const t0 = performance.now();
  clearInterval(karaokeTimer);
  karaokeTimer = setInterval(() => {
    const frac = Math.min(1, (performance.now() - t0) / durationMs);
    let bi = starts.findIndex((s, i) => frac >= s && (i === starts.length - 1 || frac < starts[i + 1]));
    if (bi < 0) bi = bubbles.length - 1;
    setActiveBubble(bi, frac);
    // tô sáng từ trong bubble đang đọc
    const b = bubbles[bi];
    if (b) {
      const seg = (frac - starts[bi]) / Math.max(0.0001, (starts[bi + 1] ?? 1) - starts[bi]);
      const words = [...b.querySelectorAll('.rd-w')];
      const upto = Math.round(seg * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < upto));
    }
    if (frac >= 1) clearInterval(karaokeTimer);
  }, 120);
}
function langLineOf(b) {
  if (lang === 'en' && b.en) return b.en;
  return b.t;
}

async function playPanel() {
  const p = panels[idx];
  stopReading(false);
  $('#rd-play').textContent = '⏸️';
  if (roles && speechSynthesis.getVoices().some((v) => /^vi/i.test(v.lang))) {
    // kể phân vai bằng Web Speech
    let delay = 0;
    p.bubbles.forEach((b, i) => {
      const text = langLineOf(b);
      const role = roleOf(text, p);
      const est = Math.max(1400, text.length * 78);
      setTimeout(() => {
        const u = new SpeechSynthesisUtterance(text);
        const v = speechSynthesis.getVoices().find((x) => /^vi/i.test(x.lang));
        if (v) u.voice = v;
        u.pitch = ROLE_TUNE[role].pitch; u.rate = ROLE_TUNE[role].rate * 0.96;
        speechSynthesis.speak(u);
        setActiveBubble(i);
        const bubbles = [...layers[curLayer].querySelectorAll('.rd-bubble')];
        const bEl = bubbles[i];
        if (bEl) {
          const words = [...bEl.querySelectorAll('.rd-w')];
          const t0 = performance.now();
          const tick = setInterval(() => {
            const seg = Math.min(1, (performance.now() - t0) / est);
            const upto = Math.round(seg * words.length);
            words.forEach((w, wi) => w.classList.toggle('is-lit', wi < upto));
            if (seg >= 1) clearInterval(tick);
          }, 120);
        }
      }, delay);
      delay += est + 220;
    });
    setTimeout(() => finishPanel(), delay + 400);
    return;
  }
  if (await hasAudio(p)) {
    audio = new Audio(audioSrc(p));
    audio.playbackRate = nightMode() ? 0.92 : 1;
    await audio.play().catch(() => {});
    startKaraoke(p, (audio.duration || 12) * 1000 / audio.playbackRate);
    audio.onended = () => finishPanel();
    return;
  }
  // fallback: Web Speech đơn giản + karaoke ước lượng
  const b0 = p.bubbles[0];
  const text = p.bubbles.map((b) => langLineOf(b)).join(' ');
  const u = new SpeechSynthesisUtterance(text);
  const v = speechSynthesis.getVoices().find((x) => /^vi/i.test(x.lang));
  if (v) u.voice = v; u.lang = 'vi-VN';
  u.rate = 0.96;
  const est = Math.max(2400, text.length * 72);
  startKaraoke(p, est);
  speechSynthesis.speak(u);
  setTimeout(() => finishPanel(), est + 500);
}

function finishPanel() {
  clearInterval(karaokeTimer);
  const words = layers[curLayer].querySelectorAll('.rd-w.is-lit');
  words.forEach((w) => w.classList.remove('is-lit'));
  if (idx === panels.length - 1) { openStickers(); return; }
  if (auto) { showPanel(idx + 1, 1); setTimeout(() => playPanel(), 700); }
  else $('#rd-play').textContent = '🔊';
}

function nightMode() { return settings.nightSim || new Date().getHours() >= 20; }

/* nút loa nhỏ: đọc 1 câu (VI hoặc EN tuỳ dòng) */
function speakLine(b) {
  speechSynthesis.cancel();
  const useEn = lang === 'en' && b.en;
  const text = useEn ? b.en : b.t;
  const u = new SpeechSynthesisUtterance(text);
  const v = speechSynthesis.getVoices().find((x) => useEn ? /^en/i.test(x.lang) : /^vi/i.test(x.lang));
  if (v) u.voice = v;
  u.lang = useEn ? 'en-US' : 'vi-VN';
  u.rate = useEn ? 0.9 : 0.95;
  speechSynthesis.speak(u);
}

/* ---------- B6: đọc cùng AI ---------- */
const alongPop = $('#rd-along-pop');
let alongStars = load('mt.stars', { n: 0 }).n;
function renderStars() {
  $('#rd-along-stars').textContent = '⭐'.repeat(Math.min(alongStars, 12)) || 'Chưa có sao — đọc thử nhé!';
}
function currentPracticeSentence() {
  const p = panels[idx];
  for (const b of p.bubbles) {
    const t = b.t.replace(/[“”]/g, '');
    if (t.length >= 12 && t.length <= 90) return t;
  }
  return p.bubbles[0]?.t || st.title;
}
function openAlong() {
  $('#rd-along-sentence').textContent = currentPracticeSentence();
  $('#rd-along-cheer').textContent = '';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  $('#rd-along-mic').hidden = !SR;
  $('#rd-along-done').hidden = !!SR;
  renderStars();
  alongPop.hidden = false;
}
$('#rd-along').addEventListener('click', () => { stopReading(); openAlong(); });
$('#rd-along-x').addEventListener('click', () => { alongPop.hidden = true; });
$('#rd-along-model').addEventListener('click', () => {
  const u = new SpeechSynthesisUtterance($('#rd-along-sentence').textContent);
  const v = speechSynthesis.getVoices().find((x) => /^vi/i.test(x.lang));
  if (v) u.voice = v; u.lang = 'vi-VN'; u.rate = 0.82;
  speechSynthesis.speak(u);
});
const CHEERS = ['Giỏi quá! Con đọc thật hay! 🌟', 'Wow, đọc trôi chảy luôn! ⭐', 'Bé đọc hay như AI kể chuyện! ✨', 'Tuyệt vời, mommy nghe thích lắm! 💛'];
const NUDGES = ['Gần rồi! Con thử đọc lại nhé, không sao đâu ạ!', 'Khá lắm! Thêm một lần nữa cho mượt nhé!'];
function normVi(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, '').trim(); }
function similarity(a, b) {
  const A = new Set(normVi(a).split(/\s+/).filter(Boolean));
  const B = new Set(normVi(b).split(/\s+/).filter(Boolean));
  if (!A.size || !B.size) return 0;
  let hit = 0; A.forEach((w) => { if (B.has(w)) hit++; });
  return hit / Math.max(A.size, B.size);
}
$('#rd-along-mic').addEventListener('click', () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  const rec = new SR();
  rec.lang = 'vi-VN'; rec.interimResults = false; rec.maxAlternatives = 3;
  $('#rd-along-cheer').textContent = 'AI đang nghe con đọc… 🎧';
  rec.onresult = (e) => {
    const heard = [...e.results[0]].map((r) => r.transcript).join(' ');
    const score = similarity($('#rd-along-sentence').textContent, heard);
    if (score >= 0.45) {
      alongStars++; localStorage.setItem('mt.stars', JSON.stringify({ n: alongStars }));
      $('#rd-along-cheer').textContent = CHEERS[Math.floor(Math.random() * CHEERS.length)];
      renderStars(); toast('⭐ Bé nhận được 1 sao đọc!');
    } else {
      $('#rd-along-cheer').textContent = NUDGES[Math.floor(Math.random() * NUDGES.length)];
    }
  };
  rec.onerror = () => { $('#rd-along-cheer').textContent = 'Micro nghỉ một chút — con bấm "Con đọc xong rồi!" nhé!'; $('#rd-along-done').hidden = false; };
  rec.start();
});
$('#rd-along-done').addEventListener('click', () => {
  alongStars++; localStorage.setItem('mt.stars', JSON.stringify({ n: alongStars }));
  $('#rd-along-cheer').textContent = CHEERS[Math.floor(Math.random() * CHEERS.length)];
  renderStars();
});

/* ---------- D5: dấu cảm xúc ---------- */
const stickerPop = $('#rd-sticker-pop');
function openStickers() {
  const mine = load('mt.stickers', {});
  if (mine[slug]) $('#rd-sticker-note').textContent = 'Con đã đóng dấu truyện này rồi — đổi dấu khác cũng được nhé!';
  else $('#rd-sticker-note').textContent = '';
  stickerPop.hidden = false;
}
$('#rd-sticker-x').addEventListener('click', () => { stickerPop.hidden = true; });
$('#rd-stickers').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-feel]');
  if (!btn) return;
  const mine = load('mt.stickers', {});
  mine[slug] = { feel: btn.dataset.feel, ts: Date.now() };
  localStorage.setItem('mt.stickers', JSON.stringify(mine));
  $('#rd-sticker-note').textContent = 'Đã lưu vào Đèn lồng của con 🏮';
  setTimeout(() => { stickerPop.hidden = true; }, 900);
});

/* ---------- D1: đánh dấu ngày đọc ---------- */
function markReadToday() {
  if (markReadToday.done) return;
  markReadToday.done = true;
  try {
    const days = JSON.parse(localStorage.getItem('mt.days') || '{}');
    const today = new Date().toISOString().slice(0, 10);
    days[today] = (days[today] || 0) + 1;
    localStorage.setItem('mt.days', JSON.stringify(days));
  } catch (e) {}
}

/* ---------- toast ---------- */
function toast(msg) {
  const t = $('#rd-toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h);
  t._h = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- thanh điều khiển ---------- */
$('#rd-play').addEventListener('click', () => {
  if (audio && !audio.paused) { audio.pause(); $('#rd-play').textContent = '🔊'; return; }
  if (speechSynthesis.speaking) { stopReading(); return; }
  playPanel();
});
$('#rd-auto').addEventListener('click', (e) => {
  auto = !auto; settings.auto = auto; save();
  e.currentTarget.classList.toggle('rd-ico--off', !auto);
  e.currentTarget.title = auto ? 'Tự chuyển khung: BẬT' : 'Tự chuyển khung: TẮT';
  toast(auto ? '⏭️ Tự chuyển khung theo nhịp đọc: BẬT' : '⏭️ Tự chuyển khung: TẮT');
});
$('#rd-lang').addEventListener('click', (e) => {
  lang = lang === 'vi' ? 'en' : lang === 'en' ? 'both' : 'vi';
  settings.lang = lang; save();
  e.currentTarget.textContent = lang === 'both' ? 'VI+EN' : lang.toUpperCase();
  if (lang === 'en' && !hasAnyEn()) toast('Bản EN đang được thêm dần — truyện này tạm hiển thị tiếng Việt');
  stopReading();
  renderPanel(idx, layers[curLayer]);
});
function hasAnyEn() { return st.leozstudio.sections.some((s) => s.en); }
$('#rd-learn').addEventListener('click', (e) => {
  learn = !learn; settings.learn = learn; save();
  document.body.classList.toggle('rd-learn', learn);
  e.currentTarget.classList.toggle('rd-chip--off', !learn);
  updateRuler();
  toast(learn ? '🔤 Chế độ tập đọc BẬT — chữ to, thước đọc màu ấm' : '🔤 Tắt chế độ tập đọc');
});
$('#rd-roles').addEventListener('click', (e) => {
  roles = !roles; settings.roles = roles; save();
  e.currentTarget.classList.toggle('rd-chip--off', !roles);
  stopReading();
  toast(roles ? '🎭 AI kể phân vai: BẬT' : '🎭 Kể một giọng (đọc mượt)');
});
$('#rd-mixer').addEventListener('click', () => {
  const pop = $('#rd-mixer-pop');
  pop.hidden = !pop.hidden;
});
document.addEventListener('click', (e) => {
  const pop = $('#rd-mixer-pop');
  if (!pop.hidden && !pop.contains(e.target) && !$('#rd-mixer').contains(e.target)) pop.hidden = true;
});

/* mixer */
document.querySelectorAll('.rd-mixer-row input[data-amb]').forEach((r) => {
  r.value = localStorage.getItem('mt.amb.' + r.dataset.amb) || 0.35;
  r.addEventListener('input', () => { sfx._ensure() && sfx.ambVolume(r.dataset.amb, parseFloat(r.value)); });
});
document.querySelectorAll('.rd-amb-tgl').forEach((b) => {
  b.addEventListener('click', () => {
    const k = b.dataset.tgl;
    if (sfx._amb[k]) { sfx.ambStop(k); b.textContent = 'Bật'; b.classList.remove('is-on'); }
    else { sfx._ensure() && sfx.ambStart(k); b.textContent = 'Tắt'; b.classList.add('is-on'); }
  });
});
$('#rd-sfx-on').addEventListener('change', (e) => { sfx.enabled = e.target.checked; });

/* điều hướng */
$('#rd-prev').addEventListener('click', () => showPanel(idx - 1, -1));
$('#rd-next').addEventListener('click', () => showPanel(idx + 1, 1));
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') showPanel(idx + 1, 1);
  if (e.key === 'ArrowLeft') showPanel(idx - 1, -1);
  if (e.key === ' ' && e.target === document.body) { e.preventDefault(); $('#rd-play').click(); }
  if (e.key === 'Escape') location.href = './';
});
let touchX = 0;
$('#rd-stage').addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
$('#rd-stage').addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 60) showPanel(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
}, { passive: true });
window.addEventListener('resize', () => updateRuler());

/* hồi phục trạng thái */
$('#rd-lang').textContent = lang === 'both' ? 'VI+EN' : lang.toUpperCase();
if (learn) { document.body.classList.add('rd-learn'); $('#rd-learn').classList.remove('rd-chip--off'); }
if (auto) $('#rd-auto').classList.remove('rd-ico--off');
if (roles) $('#rd-roles').classList.remove('rd-chip--off');
if (!hasAnyEn()) $('#rd-lang').title = 'Truyện chưa có bản EN — đang thêm dần';

/* bắt đầu */
showPanel(0, 1);
