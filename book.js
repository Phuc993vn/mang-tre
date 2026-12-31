/* Măng Tre — chế độ truyện tranh (sách tranh từng trang) */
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

/* Ưu tiên tranh Gemini (PNG) nếu đã generate, không thì về tranh SVG vẽ tay.
   Đường dẫn .svg → thử PNG trùng tên trong art-gemini; đường dẫn khác (PNG trực tiếp) → dùng ngay. */
const artTried = new Set();
function setArt(imgEl, artPath) {
  if (!/\.svg$/.test(artPath)) { imgEl.removeAttribute('src'); imgEl.src = artPath; return; }
  // đường dẫn có thể relative (assets/art/...) hoặc tuyệt đối (/assets/art/...) — xử lý cả hai
  const jpg = artPath.replace('assets/art/', 'assets/art-gemini/').replace(/\.svg$/, '.jpg');
  imgEl.removeAttribute('src');
  imgEl.onerror = () => {
    imgEl.onerror = null;
    artTried.add(jpg);
    imgEl.src = artPath;
  };
  imgEl.src = artTried.has(jpg) ? artPath : jpg;
}

function isRefrain(p, refrain) {
  return p.startsWith(refrain.split(',')[0]);
}

async function run() {
  const slug = new URLSearchParams(location.search).get('slug') || 'cay-tre-tram-dot';
  const st = await getJSON(`data/stories/${slug}.json`);
  document.title = `${st.title} (truyện tranh) — Măng Tre`;
  $('#lnk-doc').href = `story.html?slug=${slug}`;

  const pages = [
    { type: 'cover' },
    ...st.leozstudio.sections.map((s, i) => ({ type: 'scene', i })),
    { type: 'end' },
  ];
  let cur = 0;
  const stage = $('#book-stage');
  const dots = $('#book-dots');

  function makeStar() {
    const ns = 'http://www.w3.org/2000/svg';
    const star = document.createElementNS(ns, 'svg');
    star.setAttribute('viewBox', '0 0 60 60');
    star.setAttribute('class', 'seed-star');
    star.innerHTML = '<path d="M30 6 L34 24 L52 30 L34 36 L30 54 L26 36 L8 30 L26 24 Z" fill="#F2B950" stroke="#3E3128" stroke-width="2.4" stroke-linejoin="round"/>';
    return star;
  }

  function render() {
    stage.innerHTML = '';
    const pg = pages[cur];
    if (pg.type === 'cover') {
      const cov = el('section', 'bk-page bk-cover');
      const img = el('img', 'bk-cover-img');
      setArt(img, st.cover);
      img.alt = st.coverAlt;
      const band = el('div', 'bk-cover-band');
      band.append(
        el('p', 'bk-kicker', 'Măng Tre kể bằng văn phong Leoz-Studio'),
        el('h1', 'bk-cover-title', st.title),
        el('p', 'bk-cover-sub', st.subtitle),
        el('p', 'bk-open hand', 'bấm nút › để lật trang'),
      );
      cov.append(img, band);
      stage.append(cov);
    } else if (pg.type === 'scene') {
      const s = st.leozstudio.sections[pg.i];
      const page = el('section', 'bk-page bk-scene');
      const art = el('div', 'bk-art');
      const img = el('img');
      setArt(img, s.art);
      img.alt = s.artAlt;
      art.append(img);
      const no = el('span', 'bk-pageno', String(pg.i + 1));
      const txt = el('div', 'bk-text');
      // kể liền mạch: không tiêu đề cảnh, chỉ lời kể dưới tranh
      s.paragraphs.forEach((p) => {
        txt.append(el('p', isRefrain(p, st.leozstudio.refrain) ? 'refrain' : null, p));
      });
      page.append(art, no, txt);
      stage.append(page);
    } else {
      const end = el('section', 'bk-page bk-end');
      const seed = el('div', 'seed');
      seed.append(makeStar(), el('p', 'seed-label', 'hạt giống để bé mang theo ngủ'), el('p', 'seed-text', `“${st.seedSentence}”.`));
      end.append(
        makeStar(),
        el('h2', 'bk-end-title', 'Hết chuyện!'),
        el('p', 'bk-end-sub', st.title + ' — kể lại theo Leoz-Studio'),
        seed,
        el('p', 'hand bk-end-note', 'ngủ ngoan nhé, bé của mình'),
      );
      stage.append(end);
    }
    stage.querySelector('.bk-page')?.classList.add('page-enter');
    dots.innerHTML = '';
    pages.forEach((_, i) => {
      const d = el('button', 'bk-dot' + (i === cur ? ' on' : ''), i === 0 ? 'B' : i === pages.length - 1 ? '★' : String(i));
      d.title = i === 0 ? 'Bìa' : i === pages.length - 1 ? 'Trang kết' : `Cảnh ${i}`;
      d.onclick = () => { cur = i; render(); if (voice.playing) setTimeout(() => playCurrent(), 200); };
      dots.append(d);
    });
    $('#b-prev').disabled = cur === 0;
    $('#b-next').disabled = cur === pages.length - 1;
    $('#book-count').textContent = cur === 0 ? 'bìa' : `${cur} / ${pages.length - 2} · cảnh ${cur}`;
  }

  $('#b-prev').onclick = () => { if (cur > 0) { cur--; render(); if (voice.playing) setTimeout(() => playCurrent(), 200); } };
  $('#b-next').onclick = () => { if (cur < pages.length - 1) { cur++; render(); if (voice.playing) setTimeout(() => playCurrent(), 200); } };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') $('#b-next').click();
    if (e.key === 'ArrowLeft') $('#b-prev').click();
  });
  let touchX = null;
  stage.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (dx < -40) $('#b-next').click();
    if (dx > 40) $('#b-prev').click();
    touchX = null;
  }, { passive: true });

  /* ---- Đọc truyện thành tiếng ---- */
  const voice = {
    mode: 'hoai-my',         // hoai-my | nam-minh | browser-vi
    rate: 1,
    auto: true,
    playing: false,
  };
  const audio = new Audio();
  audio.preservesPitch = true;
  if (location.hostname === 'localhost') window.__bkAudio = audio; // tiện kiểm tra
  const vPlay = $('#v-play'), vIcon = $('#v-play-icon'), vText = vPlay.querySelector('.voice-play-text');
  const vVoice = $('#v-voice'), vRate = $('#v-rate'), vAuto = $('#v-auto');

  function pageKey() { return cur === 0 ? 'cover' : cur === pages.length - 1 ? 'end' : 'p' + String(cur).padStart(2, '0'); }
  function pageText() {
    const pg = pages[cur];
    if (pg.type === 'cover') return `${st.title}. ${st.subtitle}.`;
    if (pg.type === 'end') return `Hết chuyện! ${st.seedSentence}`;
    const s = st.leozstudio.sections[pg.i];
    return [s.title + '.', ...s.paragraphs].join(' ');
  }

  let browserVoices = [];
  function loadVoices() { browserVoices = speechSynthesis.getVoices(); }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function pickBrowserVoice() {
    // ưu tiên giọng Microsoft natural (Edge/Orca), rồi Google vi, rồi bất kỳ giọng Việt nào
    const natural = browserVoices.find((v) => /natural|neural/i.test(v.name) && /^vi/i.test(v.lang));
    if (natural) return natural;
    const gg = browserVoices.find((v) => /google/i.test(v.name) && /vi|vn/i.test(v.lang + ' ' + v.name));
    if (gg) return gg;
    return browserVoices.find((v) => /^vi/i.test(v.lang)) || browserVoices[0] || null;
  }

  function setPlaying(on) {
    voice.playing = on;
    vIcon.textContent = on ? '⏸' : '▶';
    vText.textContent = on ? 'Đang đọc…' : 'Đọc truyện';
    vPlay.classList.toggle('is-playing', on);
  }

  function stopAll() {
    audio.pause();
    audio.removeAttribute('src');
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    setPlaying(false);
  }

  function advance() {
    if (!voice.auto) return;
    if (cur < pages.length - 1) { $('#b-next').click(); setTimeout(() => playCurrent(), 500); }
    else setPlaying(false);
  }

  function playCurrent() {
    stopAll();
    const key = pageKey();
    if (voice.mode === 'hoai-my' || voice.mode === 'nam-minh') {
      audio.src = `assets/audio/${slug}/${voice.mode}/${key}.mp3`;
      audio.playbackRate = voice.rate;
      audio.onended = advance;
      audio.onerror = () => { setPlaying(false); vText.textContent = 'Chưa có bản ghi — chọn giọng khác'; };
      audio.play().then(() => setPlaying(true)).catch(() => { vText.textContent = 'Bấm lại nút đọc'; });
      return;
    }
    if (!('speechSynthesis' in window)) { vText.textContent = 'Trình duyệt không có giọng'; return; }
    const u = new SpeechSynthesisUtterance(pageText());
    const v = pickBrowserVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'vi-VN';
    u.rate = voice.rate;
    u.onend = advance;
    u.onerror = () => setPlaying(false);
    speechSynthesis.speak(u);
    setPlaying(true);
  }

  vPlay.onclick = () => { voice.playing ? stopAll() : playCurrent(); };
  vVoice.onchange = () => { voice.mode = vVoice.value; if (voice.playing) playCurrent(); };
  vRate.onchange = () => {
    voice.rate = parseFloat(vRate.value);
    audio.playbackRate = voice.rate;
    if (voice.playing && voice.mode === 'browser-vi') playCurrent();
  };
  vAuto.onchange = () => { voice.auto = vAuto.checked; };

  render();
}

run().catch((e) => { $('#book-stage').innerHTML = `<p class="story-loading">Không mở được sách (${e.message}).</p>`; });
