// Măng Tre — night.js: B3 Radio tắt đèn (đồng hồ cát + fade-out) · B5 playlist truyện đêm
const $ = (s, p = document) => p.querySelector(s);

const night = {
  sim: localStorage.getItem('mt.nightSim') === '1',
  get active() { return this.sim || new Date().getHours() >= 20 || new Date().getHours() < 5; },
};
$('#nt-sim').classList.toggle('is-on', night.sim);
$('#nt-sim').addEventListener('click', () => {
  night.sim = !night.sim;
  localStorage.setItem('mt.nightSim', night.sim ? '1' : '0');
  $('#nt-sim').classList.toggle('is-on', night.sim);
  toast(night.sim ? '🧪 Đang giả lập sau 20:00 — đọc chậm, âm lượng mềm' : 'Đã tắt giả lập');
});

/* danh sách truyện */
const { stories } = await fetch('data/index.json').then((r) => r.json());
const picked = new Set(JSON.parse(localStorage.getItem('mt.night.pick') || '[]'));
const pickBox = $('#nt-pick');
for (const s of stories) {
  const st = await fetch(`data/stories/${s}.json`).then((r) => r.json());
  const card = document.createElement('button');
  card.className = 'nt-pick-card' + (picked.has(s) ? ' is-on' : '');
  card.dataset.slug = s;
  card.innerHTML = `<img src="${st.cover}" alt=""><span>${st.title}</span><small>≈ ${st.minutes} phút</small>`;
  card.addEventListener('click', () => {
    if (picked.has(s)) picked.delete(s);
    else {
      if (picked.size >= 3) { toast('Chọn tối đa 3 truyện cho một đêm nhé!'); return; }
      picked.add(s);
    }
    localStorage.setItem('mt.night.pick', JSON.stringify([...picked]));
    card.classList.toggle('is-on', picked.has(s));
  });
  pickBox.append(card);
}

/* phát playlist tuần tự */
let queue = [];
let audio = null;
let stopped = true;
let timerMin = 0, timerEnd = 0, timerHandle = null;
let fadeHandle = null;
let waveRAF = 0;

async function trackSrc(slug, key) {
  return `assets/audio/${slug}/hoai-my/${key}.mp3`;
}
async function buildQueue() {
  const out = [];
  for (const s of picked) {
    const st = await fetch(`data/stories/${s}.json`).then((r) => r.json());
    out.push({ slug: s, key: 'cover', title: st.title, text: `${st.title}. ${st.subtitle}.` });
    st.leozstudio.sections.forEach((sec, i) => out.push({ slug: s, key: `p${String(i + 1).padStart(2, '0')}`, title: st.title }));
    out.push({ slug: s, key: 'end', title: st.title });
  }
  return out;
}

const ac = new (window.AudioContext || window.webkitAudioContext)();
const analyser = ac.createAnalyser(); analyser.fftSize = 256;
async function playNext() {
  if (stopped) return;
  if (!queue.length) { stop(true); toast('🎧 Hết danh sách — chúc bé ngủ ngon 🌙'); return; }
  const t = queue.shift();
  $('#nt-now').textContent = `Đang kể: ${t.title} · ${t.key}`;
  audio = new Audio(await trackSrc(t.slug, t.key));
  audio.crossOrigin = 'anonymous';
  try { const src = ac.createMediaElementSource(audio); src.connect(analyser); analyser.connect(ac.destination); } catch (e) {}
  if (night.active) { audio.playbackRate = 0.9; audio.volume = 0.72; } // B5: sau 20:00 đọc chậm + mềm
  try { await audio.play(); } catch (e) { /* chờ tương tác */ }
  drawWave();
  audio.onended = () => setTimeout(playNext, 900);
  audio.onerror = () => setTimeout(playNext, 300);
}

$('#nt-start').addEventListener('click', async () => {
  if (!picked.size) { toast('Bé chọn truyện trước nhé!'); return; }
  await ac.resume();
  stopped = false;
  queue = await buildQueue();
  $('#nt-start').hidden = true; $('#nt-stop').hidden = false;
  $('#nt-note').textContent = night.active ? '🌙 Chế độ ru ngủ đang bật: đọc chậm, âm lượng mềm.' : 'Đang phát — sau 20:00 sẽ tự chuyển chế độ ru ngủ.';
  if (timerMin) armTimer(timerMin);
  playNext();
  markReadToday();
});
$('#nt-stop').addEventListener('click', () => stop(true));
function stop(done) {
  stopped = true;
  if (audio) { audio.pause(); audio = null; }
  queue = [];
  cancelAnimationFrame(waveRAF);
  clearTimeout(timerHandle); clearInterval(fadeHandle);
  $('#nt-start').hidden = false; $('#nt-stop').hidden = true;
  $('#nt-clock').textContent = '--:--';
  $('#nt-sand-top').setAttribute('height', 66);
  $('#nt-sand-bot').setAttribute('height', 60);
  $('#nt-stream').setAttribute('opacity', 0);
  if (done) $('#nt-now').textContent = '';
}

/* B3: hẹn giờ + đồng hồ cát + fade-out */
document.querySelectorAll('.nt-tgl').forEach((b) => {
  b.addEventListener('click', () => {
    timerMin = +b.dataset.min;
    document.querySelectorAll('.nt-tgl').forEach((x) => x.classList.toggle('is-on', x === b));
    if (!stopped) armTimer(timerMin);
    toast(`⏳ Hẹn ${timerMin} phút — hết giờ tự hạ nhỏ dần rồi tắt.`);
  });
});
function armTimer(min) {
  clearTimeout(timerHandle); clearInterval(fadeHandle);
  timerEnd = Date.now() + min * 60000;
  const total = min * 60000;
  $('#nt-stream').setAttribute('opacity', 1);
  timerHandle = setTimeout(() => {
    if (!audio) return;
    // fade-out 8 giây
    const v0 = audio.volume;
    let t = 0;
    fadeHandle = setInterval(() => {
      t += 0.1;
      audio.volume = Math.max(0, v0 * (1 - t / 8));
      if (t >= 8) { clearInterval(fadeHandle); stop(true); toast('🌙 Hết giờ — đèn tắt, bé ngủ ngon!'); }
    }, 100);
  }, total);
  const tick = setInterval(() => {
    if (stopped) { clearInterval(tick); return; }
    const left = Math.max(0, timerEnd - Date.now());
    const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
    $('#nt-clock').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const frac = 1 - left / total;
    $('#nt-sand-top').setAttribute('height', Math.max(0, 66 * (1 - frac)));
    $('#nt-sand-top').setAttribute('y', 10 + 66 * frac);
    $('#nt-sand-bot').setAttribute('height', Math.min(60, 60 * frac));
    $('#nt-sand-bot').setAttribute('y', 148 - Math.min(60, 60 * frac));
    if (left <= 0) clearInterval(tick);
  }, 500);
}

/* sóng âm */
const cvs = $('#nt-wave'), ctx2 = cvs.getContext('2d');
function drawWave() {
  cancelAnimationFrame(waveRAF);
  const data = new Uint8Array(analyser.frequencyBinCount);
  const draw = () => {
    waveRAF = requestAnimationFrame(draw);
    analyser.getByteFrequencyData(data);
    ctx2.clearRect(0, 0, cvs.width, cvs.height);
    ctx2.lineWidth = 2.5;
    for (let ch = 0; ch < 3; ch++) {
      ctx2.strokeStyle = ['#F2B950', '#E07856', '#7FB5C9'][ch];
      ctx2.globalAlpha = 0.85 - ch * 0.25;
      ctx2.beginPath();
      for (let i = 0; i < 90; i++) {
        const v = data[(i * 2 + ch * 30) % data.length] / 255;
        const y = 60 + Math.sin(i / 6 + performance.now() / 900 + ch) * (6 + v * 34);
        const x = 30 + i * 6;
        i ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y);
      }
      ctx2.stroke();
    }
  };
  draw();
}

/* đèn lồng: nghe truyện cũng tính ngày đọc */
function markReadToday() {
  try {
    const days = JSON.parse(localStorage.getItem('mt.days') || '{}');
    const today = new Date().toISOString().slice(0, 10);
    days[today] = (days[today] || 0) + 1;
    localStorage.setItem('mt.days', JSON.stringify(days));
  } catch (e) {}
}

function toast(msg) {
  let t = $('.nt-toast');
  if (!t) { t = document.createElement('div'); t.className = 'nt-toast'; document.body.append(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2800);
}
