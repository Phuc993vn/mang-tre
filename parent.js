// Măng Tre Cổ Tích — parent.js: bảng điều khiển phụ huynh
const $ = (s, p = document) => p.querySelector(s);

const FEELS = { warm: '🧣 Ấm áp', wow: '😲 Bất ngờ', thrill: '🫣 Hồi hộp', funny: '😄 Buồn cười', again: '🔁 Muốn nghe lại' };

function authData() { try { return JSON.parse(localStorage.getItem('mt.auth') || '{}'); } catch (e) { return {}; } }
function users() { try { return JSON.parse(localStorage.getItem('mt.users') || '[]'); } catch (e) { return []; } }

/* cổng PIN */
function gate() {
  const a = authData();
  const isParent = MTAuth.user?.kind === 'parent';
  if (isParent) { $('#pt-root').hidden = false; return; }
  $('#pt-gate').hidden = false;
  $('#pt-pin-go').addEventListener('click', tryPin);
  $('#pt-pin').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryPin(); });
  function tryPin() {
    if ($('#pt-pin').value.trim() === a.pin) {
      MTAuth.user = { id: 'parent', name: 'Phụ huynh', avatar: '👨‍👩‍👧', color: '#7FA07C', kind: 'parent' };
      $('#pt-gate').hidden = true; $('#pt-root').hidden = false; render();
    } else window.mtToast('PIN chưa đúng.');
  }
}

function perUser(id, key, def) {
  try { const v = localStorage.getItem('mtu.' + id + '.' + key); return v === null ? def : JSON.parse(v); }
  catch (e) { return def; }
}

/* thống kê */
function render() {
  const kids = users();
  const stat = (l, v) => `<div class="pt-stat"><strong>${v}</strong><span>${l}</span></div>`;

  // tổng hợp mọi hồ sơ + dữ liệu dùng chung (khách)
  let days = {}, stars = 0, stickers = {};
  const collect = (uid) => {
    const d = uid ? perUser(uid, 'mt.days', {}) : (JSON.parse(localStorage.getItem('mt.days') || '{}'));
    Object.keys(d).forEach((k) => { days[k] = Math.max(days[k] || 0, d[k]); });
    const s = uid ? perUser(uid, 'mt.stars', { n: 0 }) : (JSON.parse(localStorage.getItem('mt.stars') || '{"n":0}'));
    stars += s.n || 0;
    const st = uid ? perUser(uid, 'mt.stickers', {}) : (JSON.parse(localStorage.getItem('mt.stickers') || '{}'));
    Object.assign(stickers, st);
  };
  kids.forEach((u) => collect(u.id));
  collect(null);

  const week = Object.keys(days).filter((k) => { const t = new Date(k + 'T23:59'); return Date.now() - t < 7 * 864e5; }).length;
  $('#pt-stats').innerHTML =
    stat('đèn lồng tuần này', week + '/7') +
    stat('sao tập đọc', stars) +
    stat('truyện đã đóng dấu', Object.keys(stickers).length) +
    stat('hồ sơ bé', kids.length);

  // dãy đèn 7 ngày
  const today = new Date();
  let html = '';
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const on = !!days[key];
    html += `<div class="lantern ${on ? 'is-on' : ''}"><svg viewBox="0 0 44 64" aria-hidden="true">
      <line x1="22" y1="0" x2="22" y2="7" stroke="#3E3128" stroke-width="2.4"/>
      <rect x="12" y="7" width="20" height="5" rx="2" fill="#3E3128"/>
      <path d="M10 14 Q22 10 34 14 L36 46 Q22 52 8 46 Z" fill="${on ? '#F2B950' : '#D8C9AE'}" stroke="#3E3128" stroke-width="2"/>
      <rect x="13" y="46" width="18" height="4.4" rx="2" fill="#3E3128"/></svg>
      <span>${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()]}</span></div>`;
  }
  $('#pt-lanterns').innerHTML = html;

  // dấu cảm xúc
  const entries = Object.entries(stickers).sort((a, b) => b[1].ts - a[1].ts);
  $('#pt-feels').innerHTML = entries.length
    ? entries.map(([slug, v]) => `<span class="pt-feel">${(FEELS[v.feel] || v.feel).split(' ')[0]} <b>${slug}</b></span>`).join('')
    : '<p class="pt-note">Chưa có dấu nào — bé đọc xong truyện sẽ được mời đóng dấu nhé.</p>';

  // hồ sơ
  $('#pt-users').innerHTML = kids.map((u) => `
    <div class="pt-user">
      <span class="pt-user-av" style="background:${u.color}">${u.avatar}</span>
      <strong>${u.name}</strong>
      <small>${(perUser(u.id, 'mt.stars', { n: 0 }).n || 0)} ⭐</small>
      <button data-del="${u.id}" class="pt-mini" title="Xoá hồ sơ">✕</button>
    </div>`).join('') || '<p class="pt-note">Chưa có hồ sơ bé nào.</p>';

  // cài đặt
  $('#pt-timer').value = localStorage.getItem('cfg.defaultTimer') || '0';
  $('#pt-lang').value = localStorage.getItem('cfg.defaultLang') || 'vi';
  $('#pt-night').checked = localStorage.getItem('cfg.autoNight') !== '0';
  $('#pt-gcid').value = localStorage.getItem('cfg.googleClientId') || '';
}

$('#pt-users')?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-del]');
  if (!b) return;
  if (!confirm('Xoá hồ sơ này? Tiến độ của hồ sơ sẽ mất.')) return;
  const list = users().filter((u) => u.id !== b.dataset.del);
  localStorage.setItem('mt.users', JSON.stringify(list));
  render();
});
$('#pt-adduser')?.addEventListener('click', () => {
  const name = $('#pt-newname').value.trim() || 'Bé';
  const av = ['🐣', '🐼', '🦊', '🐢', '🐰', '🐸'][Math.floor(Math.random() * 6)];
  const co = ['#F2B950', '#7FA07C', '#7FB5C9', '#C96B84'][Math.floor(Math.random() * 4)];
  const list = users(); list.push({ id: 'u' + Date.now().toString(36), name, avatar: av, color: co, kind: 'kid' });
  localStorage.setItem('mt.users', JSON.stringify(list));
  $('#pt-newname').value = '';
  render();
});
$('#pt-save')?.addEventListener('click', () => {
  localStorage.setItem('cfg.defaultTimer', $('#pt-timer').value);
  localStorage.setItem('cfg.defaultLang', $('#pt-lang').value);
  localStorage.setItem('cfg.autoNight', $('#pt-night').checked ? '1' : '0');
  const g = $('#pt-gcid').value.trim();
  if (g) localStorage.setItem('cfg.googleClientId', g); else localStorage.removeItem('cfg.googleClientId');
  window.mtToast('💾 Đã lưu cài đặt gia đình!');
});
$('#pt-export')?.addEventListener('click', () => {
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('mt') || k.startsWith('mtu') || k.startsWith('cfg')) dump[k] = localStorage.getItem(k);
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 1)], { type: 'application/json' }));
  a.download = 'mang-tre-du-lieu.json';
  a.click();
});
$('#pt-logout')?.addEventListener('click', () => { window.__mtLogout(); location.href = './'; });

gate();
if (MTAuth.user?.kind === 'parent') render();
