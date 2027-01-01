/* Măng Tre — logic hiển thị (trang chủ + trình đọc) */
const $ = (s, el = document) => el.querySelector(s);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' → ' + r.status);
  return r.json();
}

/* ---------- Trang chủ ---------- */
const CAT_LABELS = {
  'co-tich-vn': 'Cổ tích Việt Nam',
  'than-thoai': 'Thần thoại Việt Nam',
  'co-tich-nn': 'Cổ tích nước ngoài',
};
async function renderHome() {
  const wrap = $('#cards');
  const { stories } = await getJSON('data/index.json');
  const data = await Promise.all(stories.map((s) => getJSON(`data/stories/${s}.json`)));
  wrap.innerHTML = '';
  data.forEach((st, i) => {
    const card = el('div', 'card');
    const title = el('a', 'card-title', st.title);
    title.href = `story.html?slug=${st.slug}`;
    const cover = el('div', 'card-cover');
    const img = el('img');
    img.src = st.cover;
    img.alt = st.coverAlt;
    img.loading = i === 0 ? 'eager' : 'lazy';
    cover.append(img);
    const meta = el('div', 'card-meta');
    if (st.cat) meta.append(el('span', 'chip chip-cat cat-' + st.cat, CAT_LABELS[st.cat] || st.cat));
    meta.append(
      el('span', 'chip', st.age),
      el('span', 'chip', `≈ ${st.minutes} phút`),
      el('span', 'chip chip-orig', st.catOrigin || st.origin.name),
    );
    const ctaRead = el('a', 'card-cta', 'Đọc truyện');
    ctaRead.href = `story.html?slug=${st.slug}`;
    const ctaReader = el('a', 'card-cta card-cta-read', 'Đọc to 🎧');
    ctaReader.href = `reader.html?slug=${st.slug}`;
    const ctaBook = el('a', 'card-cta card-cta-alt', 'Truyện tranh 📖');
    ctaBook.href = `truyen-tranh.html?slug=${st.slug}`;
    const ctaRow = el('div', 'card-cta-row');
    ctaRow.append(ctaRead, ctaReader, ctaBook);
    card.dataset.slug = st.slug;
    card.dataset.feel = stickers()[st.slug]?.feel || '';
    card.dataset.cat = st.cat || '';
    card.append(cover, title, el('p', 'card-sub', st.subtitle), meta, ctaRow);
    wrap.append(card);
  });
  applyFeelFilter(currentFeel);
}

/* ---------- Dấu cảm xúc (localStorage) ---------- */
function stickers() {
  return MTStore.get('mt.stickers', {});
}
let currentFeel = '';
let currentCat = '';
function applyFeelFilter(feel) {
  currentFeel = feel;
  document.querySelectorAll('#cards .card:not(.card--skeleton)').forEach((c) => {
    c.hidden = (!!feel && c.dataset.feel !== feel) || (!!currentCat && c.dataset.cat !== currentCat);
  });
}
const ff = document.getElementById('feel-filter');
if (ff) {
  ff.addEventListener('click', (e) => {
    const b = e.target.closest('.feel-chip');
    if (!b) return;
    ff.querySelectorAll('.feel-chip').forEach((x) => x.classList.toggle('is-on', x === b));
    applyFeelFilter(b.dataset.feel);
  });
}
const cf = document.getElementById('cat-filter');
if (cf) {
  cf.addEventListener('click', (e) => {
    const b = e.target.closest('.cat-chip');
    if (!b) return;
    cf.querySelectorAll('.cat-chip').forEach((x) => x.classList.toggle('is-on', x === b));
    currentCat = b.dataset.cat;
    applyFeelFilter(currentFeel);
  });
}

/* ---------- D1: dãy đèn lồng 7 ngày ---------- */
function renderLanterns() {
  const row = document.getElementById('lantern-row');
  if (!row) return;
  let days = MTStore.get('mt.days', {});
  const today = new Date();
  const lit = new Set();
  // đi lùi từ hôm nay, đếm các ngày có đọc liên tiếp (bỏ qua ngày nghỉ? giữ tinh thần nhẹ: tính 7 ngày gần nhất có hoạt động)
  const keys = Object.keys(days).sort().reverse();
  for (const k of keys) { if (lit.size < 7) lit.add(k); }
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const on = lit.has(key);
    const l = document.createElement('div');
    l.className = 'lantern' + (on ? ' is-on' : '');
    l.innerHTML = `<svg viewBox="0 0 44 64" aria-hidden="true">
      <line x1="22" y1="0" x2="22" y2="7" stroke="#3E3128" stroke-width="2.4"/>
      <rect x="12" y="7" width="20" height="5" rx="2" fill="#3E3128"/>
      <path d="M10 14 Q22 10 34 14 L36 46 Q22 52 8 46 Z" fill="${on ? '#F2B950' : '#D8C9AE'}" stroke="#3E3128" stroke-width="2"/>
      <path d="M22 20 v18 M15 26 h14 M14 34 h16" stroke="${on ? '#E07856' : '#B9AA8C'}" stroke-width="2" stroke-linecap="round"/>
      <rect x="13" y="46" width="18" height="4.4" rx="2" fill="#3E3128"/>
      <line x1="22" y1="50" x2="22" y2="58" stroke="#3E3128" stroke-width="2"/>
    </svg><span>${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()]}</span>`;
    row.append(l);
  }
  let stars = 0;
  stars = MTStore.get('mt.stars', { n: 0 }).n || 0;
  const starEl = document.getElementById('lantern-stars');
  if (starEl) starEl.textContent = stars ? `Sao tập đọc của bé: ${'⭐'.repeat(Math.min(stars, 15))} (${stars})` : 'Bé đọc cùng AI ở mục Tập đọc để nhận sao nhé!';
}

/* ---------- Trang truyện ---------- */
function isRefrain(p, refrain) {
  const stem = refrain.split(',')[0]; // "Tre ơi" / "Khác một chút"
  return p.startsWith(stem);
}

function renderScene(section, st, compare) {
  // kể liền mạch: không hiện số cảnh hay tiêu đề, chỉ tranh + lời kể
  const sc = el('section', 'scene');
  const art = el('figure', 'scene-art');
  const img = el('img');
  // ưu tiên tranh Gemini (PNG) nếu có, trang .svg làm phương án dự phòng
  if (/\.svg$/.test(section.art)) {
    const jpg = section.art.replace('assets/art/', 'assets/art-gemini/').replace(/\.svg$/, '.jpg');
    img.onerror = () => { img.onerror = null; img.src = section.art; };
    img.src = jpg;
  } else {
    img.src = section.art;
  }
  img.alt = section.artAlt;
  img.loading = 'lazy';
  art.append(img);
  sc.append(art, el('p', 'scene-cap', section.caption));

  section.paragraphs.forEach((p) => {
    sc.append(el('p', isRefrain(p, st.leozstudio.refrain) ? 'refrain' : null, p));
  });
  return sc;
}

function renderSeed(st) {
  const seed = el('div', 'seed');
  const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  star.setAttribute('viewBox', '0 0 60 60');
  star.setAttribute('class', 'seed-star');
  star.innerHTML = '<path d="M30 6 L34 24 L52 30 L34 36 L30 54 L26 36 L8 30 L26 24 Z" fill="#F2B950" stroke="#3E3128" stroke-width="2.4" stroke-linejoin="round"/>';
  seed.append(star, el('p', 'seed-label', 'hạt giống để bé mang theo ngủ'), el('p', 'seed-text', `“${st.seedSentence}”.`));
  return seed;
}

function renderGlossary(st) {
  if (!st.glossary?.length) return null;
  const g = el('div', 'glossary');
  g.append(el('h3', null, 'Chú thích cho bé'));
  const dl = el('dl');
  st.glossary.forEach((it) => {
    dl.append(el('dt', null, it.term + ': '), el('dd', null, it.note));
  });
  g.append(dl);
  return g;
}

function renderOrigPane(st) {
  const pane = el('aside', 'orig-pane');
  pane.append(el('h3', null, '📖 ' + st.original.label));
  pane.append(el('p', 'orig-src', st.origin.detail + ' — ' + st.origin.license));
  st.original.paragraphs.forEach((p) => pane.append(el('p', null, p)));
  return pane;
}

async function renderStory() {
  const slug = new URLSearchParams(location.search).get('slug') || 'cay-tre-tram-dot';
  const st = await getJSON(`data/stories/${slug}.json`);
  document.title = `${st.title} — Măng Tre`;

  const root = $('#story-root');
  root.innerHTML = '';

  /* đầu truyện */
  const head = el('header', 'story-head');
  const meta = el('div', 'card-meta');
  meta.append(el('span', 'chip', st.age), el('span', 'chip', `≈ ${st.minutes} phút đọc`), el('span', 'chip chip-orig', st.origin.name));
  head.append(meta, el('h1', null, st.title), el('p', 'story-sub', st.subtitle));
  const origin = el('p', 'story-origin');
  const b = el('strong', null, 'Nguồn: ');
  origin.append(b, document.createTextNode(`${st.origin.name} — ${st.origin.license}. `), document.createTextNode(st.origin.detail));
  head.append(origin);
  const cover = el('figure', 'story-cover');
  const cimg = el('img');
  cimg.src = st.cover;
  cimg.alt = st.coverAlt;
  cover.append(cimg);
  head.append(cover);
  root.append(head);

  /* thanh công cụ */
  const bar = el('div', 'reader-bar');
  const seg = el('div', 'seg');
  const btnPh = el('button', null, 'Bản Leoz-Studio');
  const btnCmp = el('button', null, 'So sánh với bản gốc');
  const btnDiff = el('button', null, 'Phân tích khác biệt');
  btnPh.setAttribute('aria-pressed', 'true');
  seg.append(btnPh, btnCmp, btnDiff);
  const fs = el('div', 'fontstep');
  const bA = el('button', null, 'A−');
  const bB = el('button', null, 'A+');
  bA.title = 'Chữ nhỏ hơn'; bB.title = 'Chữ to hơn';
  fs.append(bA, bB);
  const bookLink = el('a', 'book-link', '📖 Dạng truyện tranh');
  bookLink.href = `truyen-tranh.html?slug=${st.slug}`;
  const prog = el('div', 'progress');
  const progIn = el('i');
  prog.append(progIn);
  bar.append(seg, fs, bookLink, el('span', 'spacer'), prog);
  root.append(bar);

  /* vùng đọc */
  const readArea = el('div', 'compare');
  root.append(readArea);

  const qMode = new URLSearchParams(location.search).get('mode');
  let mode = ['leoz', 'compare', 'diff'].includes(qMode) ? qMode : 'leoz';

  function drawLeoz(withOrig) {
    readArea.className = 'compare';
    readArea.innerHTML = '';
    const phCol = el('div', 'ph-col');
    if (withOrig) readArea.append(renderOrigPane(st));
    readArea.append(phCol);
    st.leozstudio.sections.forEach((s) => phCol.append(renderScene(s, st, withOrig)));
    phCol.append(renderSeed(st));
    const g = renderGlossary(st);
    if (g) phCol.append(g);
  }

  function drawDiff() {
    readArea.className = 'diff';
    readArea.innerHTML = '';
    const notes = st.compareNotes || [];
    const head = el('header', 'diff-head');
    head.append(el('h2', 'diff-title', 'Phân tích khác biệt — bản gốc ↔ bản Leoz-Studio'));
    head.append(el('p', 'diff-lead', 'Cùng một cốt truyện, kể bằng hai giọng. Bảng dưới tách từng nút chuyện: bản gốc nói gì, bản Leoz-Studio nói gì, và vì sao đổi.'));
    const tally = el('div', 'diff-tally');
    const counts = {};
    notes.forEach((n) => { counts[n.kind] = (counts[n.kind] || 0) + 1; });
    ['giữ nút cốt', 'làm dịu', 'lược bớt', 'thêm mới', 'đổi giọng kể'].forEach((k) => {
      tally.append(el('span', 'diff-chip k-' + k.replace(/ /g, '-'), (counts[k] || 0) + ' · ' + k));
    });
    head.append(tally);
    readArea.append(head);
    notes.forEach((n, i) => {
      const row = el('article', 'diff-row');
      const top = el('div', 'diff-row-top');
      top.append(el('span', 'diff-no', String(i + 1).padStart(2, '0')), el('h3', 'diff-beat', n.beat), el('span', 'diff-chip k-' + n.kind.replace(/ /g, '-'), n.kind));
      row.append(top);
      const cols = el('div', 'diff-cols');
      const o = el('div', 'diff-col diff-col-orig');
      o.append(el('h4', null, 'Bản gốc'), el('p', null, n.orig));
      const p = el('div', 'diff-col diff-col-pt');
      p.append(el('h4', null, 'Bản Leoz-Studio'), el('p', null, n.pt));
      cols.append(o, p);
      row.append(cols, el('p', 'diff-note', n.note));
      readArea.append(row);
    });
  }

  function draw() {
    if (mode === 'diff') drawDiff();
    else drawLeoz(mode === 'compare');
    btnPh.classList.toggle('on', mode === 'leoz');
    btnCmp.classList.toggle('on', mode === 'compare');
    btnDiff.classList.toggle('on', mode === 'diff');
    const pressed = { leoz: btnPh, compare: btnCmp, diff: btnDiff };
    Object.values(pressed).forEach((b) => b.setAttribute('aria-pressed', 'false'));
    pressed[mode].setAttribute('aria-pressed', 'true');
    const u = new URL(location);
    u.searchParams.set('mode', mode);
    history.replaceState(null, '', u);
  }
  btnPh.onclick = () => { mode = 'leoz'; draw(); };
  btnCmp.onclick = () => { mode = 'compare'; draw(); };
  btnDiff.onclick = () => { mode = 'diff'; draw(); };
  draw();

  /* cỡ chữ */
  let size = Number(localStorage.getItem('mt-fs') || 17);
  const applyFs = () => {
    document.documentElement.style.setProperty('--fs', size + 'px');
    localStorage.setItem('mt-fs', String(size));
  };
  applyFs();
  bA.onclick = () => { size = Math.max(14, size - 1); applyFs(); };
  bB.onclick = () => { size = Math.min(24, size + 1); applyFs(); };

  /* thanh tiến độ đọc */
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progIn.style.width = (max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0) + '%';
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- chạy ---------- */
const page = document.body.dataset.page;
if (page === 'home') {
  renderLanterns();
  renderHome().catch((e) => { $('#cards').innerHTML = `<p class="story-loading">Không tải được kệ truyện (${e.message}). Chắc сервер chưa chạy? Mở start.bat xem sao nhé.</p>`; });
} else if (page === 'story') {
  renderStory().catch((e) => { $('#story-root').innerHTML = `<p class="story-loading">Không tải được truyện (${e.message}).</p>`; });
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
