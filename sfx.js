// Măng Tre — sfx.js: hiệu ứng âm thanh tổng hợp (Web Audio API) + bộ trộn nền 3 kênh
// Không dùng file ngoài — mọi âm thanh được tổng hợp tại máy.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this._amb = {}; // các kênh nền
  }
  _ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }
  _noiseBuffer(sec = 2) {
    const len = Math.floor(this.ctx.sampleRate * sec);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02; // brown-ish
      d[i] = last * 3.2;
    }
    return buf;
  }
  _env(node, t0, a, peak, d, end = 0.0001) {
    const g = node.gain;
    g.setValueAtTime(0.0001, t0);
    g.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + a);
    g.exponentialRampToValueAtTime(end, t0 + a + d);
  }
  play(name) {
    if (!this.enabled || !this._ensure()) return;
    const t = this.ctx.currentTime + 0.02;
    const fn = this['_' + name];
    if (typeof fn === 'function') fn.call(this, t);
  }

  /* ---- 12+ hiệu ứng ---- */
  _wind(t) { // gió rừng
    const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuffer(3.4); src.loop = false;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(320, t);
    f.frequency.linearRampToValueAtTime(720, t + 1.4); f.frequency.linearRampToValueAtTime(260, t + 3.0); f.Q.value = 0.8;
    const g = this.ctx.createGain(); this._env(g, t, 0.5, 0.5, 2.8);
    src.connect(f).connect(g).connect(this.master); src.start(t); src.stop(t + 3.4);
  }
  _thunder(t) { // sấm dồn
    const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuffer(2.6);
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(90, t + 2.2);
    const g = this.ctx.createGain(); this._env(g, t, 0.06, 0.9, 2.3);
    src.connect(f).connect(g).connect(this.master); src.start(t); src.stop(t + 2.6);
  }
  _door(t) { // cửa gỗ kêu
    const o = this.ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(170, t); o.frequency.linearRampToValueAtTime(90, t + 0.75);
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 480; f.Q.value = 6;
    const g = this.ctx.createGain(); this._env(g, t, 0.09, 0.28, 0.9);
    o.connect(f).connect(g).connect(this.master); o.start(t); o.stop(t + 1.0);
  }
  _steps(t) { // bước chân trên đất
    for (let i = 0; i < 4; i++) {
      const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuffer(0.3);
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240;
      const g = this.ctx.createGain(); const t0 = t + i * 0.42;
      this._env(g, t0, 0.005, 0.5, 0.14);
      src.connect(f).connect(g).connect(this.master); src.start(t0); src.stop(t0 + 0.3);
    }
  }
  _stream(t) { // suối chảy
    const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuffer(4); src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900;
    const f2 = this.ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 3200;
    const g = this.ctx.createGain(); this._env(g, t, 0.8, 0.32, 3.0);
    src.connect(f).connect(f2).connect(g).connect(this.master); src.start(t); src.stop(t + 4);
  }
  _chimes(t) { // chuông gió
    const notes = [1318, 1568, 1760, 2093, 2637];
    notes.forEach((hz, i) => {
      const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz;
      const g = this.ctx.createGain(); const t0 = t + i * 0.22 + Math.random() * 0.1;
      this._env(g, t0, 0.01, 0.16, 1.3);
      o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + 1.4);
    });
  }
  _flute(t) { // sáo tre ngắn
    const notes = [523, 587, 659, 784];
    notes.forEach((hz, i) => {
      const o = this.ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz;
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
      const g = this.ctx.createGain(); const t0 = t + i * 0.34;
      this._env(g, t0, 0.07, 0.3, 0.42);
      o.connect(f).connect(g).connect(this.master); o.start(t0); o.stop(t0 + 0.6);
    });
  }
  _magic(t) { // phép màu lấp lánh
    for (let i = 0; i < 9; i++) {
      const o = this.ctx.createOscillator(); o.type = 'sine';
      o.frequency.value = 1046 + Math.random() * 1568;
      const g = this.ctx.createGain(); const t0 = t + i * 0.07;
      this._env(g, t0, 0.008, 0.12, 0.5);
      o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + 0.55);
    }
  }
  _rain(t) { // mưa lộp độp
    const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuffer(3.2);
    const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500;
    const g = this.ctx.createGain(); this._env(g, t, 0.6, 0.3, 2.4);
    src.connect(f).connect(g).connect(this.master); src.start(t); src.stop(t + 3.2);
  }
  _bird(t) { // chim líu lo
    for (let i = 0; i < 3; i++) {
      const o = this.ctx.createOscillator(); o.type = 'sine';
      const t0 = t + i * 0.3;
      o.frequency.setValueAtTime(1900 + Math.random() * 500, t0);
      o.frequency.exponentialRampToValueAtTime(2600 + Math.random() * 600, t0 + 0.09);
      o.frequency.exponentialRampToValueAtTime(1700, t0 + 0.18);
      const g = this.ctx.createGain(); this._env(g, t0, 0.01, 0.14, 0.2);
      o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + 0.25);
    }
  }
  _paddle(t) { // mái chèo khua nước
    for (let i = 0; i < 3; i++) {
      const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuffer(0.4);
      const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 2;
      const g = this.ctx.createGain(); const t0 = t + i * 0.55;
      this._env(g, t0, 0.04, 0.4, 0.3);
      src.connect(f).connect(g).connect(this.master); src.start(t0); src.stop(t0 + 0.45);
    }
  }
  _cricket(t) { // dế đêm
    for (let i = 0; i < 6; i++) {
      const o = this.ctx.createOscillator(); o.type = 'square'; o.frequency.value = 4200;
      const g = this.ctx.createGain(); const t0 = t + i * 0.13;
      this._env(g, t0, 0.004, 0.05, 0.06);
      o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + 0.08);
    }
  }
  _pop(t) { // bọt nước / quả burst
    const o = this.ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(600, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.12);
    const g = this.ctx.createGain(); this._env(g, t, 0.005, 0.4, 0.16);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.2);
  }

  /* ---- Bộ trộn nền 3 kênh ---- */
  ambStart(key) {
    if (!this._ensure()) return;
    if (this._amb[key]) { this._amb[key].g.gain.cancelScheduledValues(this.ctx.currentTime); return; }
    const g = this.ctx.createGain(); g.gain.value = 0; g.connect(this.master);
    const nodes = [];
    if (key === 'rain') { // Mưa đêm
      const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuffer(4); src.loop = true;
      const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200;
      const f2 = this.ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 5200;
      src.connect(f).connect(f2).connect(g); src.start(); nodes.push(src);
    } else if (key === 'forest') { // Gió rừng
      const src = this.ctx.createBufferSource(); src.buffer = this._noiseBuffer(5); src.loop = true;
      const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.6;
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.13;
      const lg = this.ctx.createGain(); lg.gain.value = 180;
      lfo.connect(lg).connect(f.frequency); lfo.start();
      src.connect(f).connect(g); src.start(); nodes.push(src, lfo);
    } else if (key === 'lullaby') { // Nhạc ru êm
      const notes = [349.23, 415.30, 466.16, 415.30, 349.23, 311.13]; // gam dịu
      let i = 0;
      const o = this.ctx.createOscillator(); o.type = 'sine';
      const og = this.ctx.createGain(); og.gain.value = 0.16;
      o.connect(og).connect(g); o.start();
      const step = () => {
        if (!this._amb[key]) { o.stop(); return; }
        o.frequency.setTargetAtTime(notes[i % notes.length], this.ctx.currentTime, 0.25);
        i++; this._amb[key].timer = setTimeout(step, 2400);
      };
      step(); nodes.push(o);
    }
    this._amb[key] = { g, nodes };
    g.gain.setTargetAtTime(this._ambVol(key), this.ctx.currentTime, 1.2);
  }
  _ambVol(key) {
    const v = parseFloat(localStorage.getItem('mt.amb.' + key) || '');
    return isNaN(v) ? 0.35 : v;
  }
  ambVolume(key, v) {
    localStorage.setItem('mt.amb.' + key, String(v));
    if (this._amb[key]) this._amb[key].g.gain.setTargetAtTime(v, this.ctx.currentTime, 0.3);
  }
  ambStop(key) {
    const a = this._amb[key];
    if (!a) return;
    clearTimeout(a.timer);
    a.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
    const nodes = a.nodes;
    setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch (e) {} }), 1400);
    delete this._amb[key];
  }
}

/* ánh xạ từ khoá trong câu chuyện -> hiệu ứng */
export const SFX_KEYWORDS = [
  [/mưa|lộp độp|nước trời/i, 'rain'],
  [/sấm|rầm|sét/i, 'thunder'],
  [/gió|thổi phù|xào xạc/i, 'wind'],
  [/cửa|cốc cốc|gõ/i, 'door'],
  [/bước chân|đi từng bước|chân bước|bước tới/i, 'steps'],
  [/suối|dòng nước|nước chảy/i, 'stream'],
  [/chuông|leng keng/i, 'chimes'],
  [/sáo|tiếng hát líu|líu lo/i, 'flute'],
  [/phép|tiên|phát sáng|lấp lánh|ấn phép/i, 'magic'],
  [/chim|hót|líu lo/i, 'bird'],
  [/thuyền|mái chèo|khua/i, 'paddle'],
  [/dế|côn trùng đêm|tối khuya/i, 'cricket'],
  [/tõm|splash|nước bắn/i, 'pop'],
];
