// Măng Tre Cổ Tích — auth.js: đăng nhập nhiều cách + hồ sơ bé + phụ huynh
// Chạy hoàn toàn tại máy (localStorage) — không gửi dữ liệu đi đâu.
// Cách vào: (1) chọn/tạo hồ sơ bé nhanh (2) phụ huynh bằng PIN (3) Google nếu đã cấu hình.
(function () {
  'use strict';

  /* ---------- kho lưu theo người dùng ---------- */
  function uid() { return MTAuth.user ? MTAuth.user.id : null; }
  function ukey(k) { return uid() ? 'mtu.' + uid() + '.' + k : k; }

  const MTStore = {
    get(k, def) {
      try { const v = localStorage.getItem(ukey(k)); return v === null ? def : JSON.parse(v); }
      catch (e) { return def; }
    },
    set(k, v) { try { localStorage.setItem(ukey(k), JSON.stringify(v)); } catch (e) {} },
    raw(k) { return localStorage.getItem(ukey(k)); },
    rawSet(k, v) { localStorage.setItem(ukey(k), v); },
  };
  window.MTStore = MTStore;

  /* ---------- dữ liệu auth ---------- */
  function loadAuth() {
    try { return JSON.parse(localStorage.getItem('mt.auth') || '{}'); }
    catch (e) { return {}; }
  }
  function saveAuth(a) { localStorage.setItem('mt.auth', JSON.stringify(a)); }

  const MTAuth = {
    user: null,        // {id, name, avatar, color, kind:'kid'|'parent'}
    parents: null,     // { pin: '1234', question, answer }
    listeners: [],
    onChange(fn) { this.listeners.push(fn); },
    _emit() { this.listeners.forEach((f) => { try { f(this.user); } catch (e) {} }); },
  };
  window.MTAuth = MTAuth;

  function readUsers() {
    try { return JSON.parse(localStorage.getItem('mt.users') || '[]'); }
    catch (e) { return []; }
  }
  function writeUsers(list) { localStorage.setItem('mt.users', JSON.stringify(list)); }

  /* chuyển dữ liệu dùng chung (mt.*) sang hồ sơ đầu tiên khi tạo lần đầu */
  function migrateShared(userId) {
    const done = localStorage.getItem('mt.migrated') === '1';
    if (done) return;
    ['mt.days', 'mt.stars', 'mt.stickers', 'mt.reader', 'mt.night.pick', 'mt.nightSim'].forEach((k) => {
      const v = localStorage.getItem(k);
      if (v !== null) localStorage.setItem('mtu.' + userId + '.' + k, v);
    });
    localStorage.setItem('mt.migrated', '1');
  }

  function login(u) {
    MTAuth.user = u;
    saveAuth({ ...loadAuth(), last: u.id });
    if (u.kind === 'kid') migrateShared(u.id);
    MTAuth._emit();
    closeModal();
    toast(u.kind === 'parent' ? '👨‍👩‍👧 Đã vào khu phụ huynh' : '👋 Chào ' + u.name + '!');
  }
  window.__mtLogin = login;

  function logout() {
    MTAuth.user = null;
    saveAuth({ ...loadAuth(), last: null });
    MTAuth._emit();
    openModal();
  }
  window.__mtLogout = logout;

  /* ---------- modal đăng nhập ---------- */
  let modal = null;
  const AVATARS = ['🐣', '🐼', '🦊', '🐢', '🐰', '🐸', '🐙', '🦉', '🐝', '🦄', '🐳', '🐿️'];
  const COLORS = ['#F2B950', '#7FA07C', '#7FB5C9', '#C96B84', '#E07856', '#9F8CC9'];

  function buildModal() {
    modal = document.createElement('div');
    modal.className = 'auth-modal';
    modal.id = 'auth-modal';
    modal.hidden = true;
    document.body.append(modal);
    renderModal();
  }

  function renderModal() {
    const users = readUsers();
    const auth = loadAuth();
    const hasParent = !!auth.pin;
    const gcid = localStorage.getItem('cfg.googleClientId');
    const cards = users.map((u) => `
      <button class="auth-user" data-id="${u.id}" style="--uc:${u.color}">
        <span class="auth-avatar">${u.avatar}</span><span>${u.name}</span>
      </button>`).join('');
    modal.innerHTML = `
      <div class="auth-sheet" role="dialog" aria-label="Đăng nhập">
        <button class="auth-x" data-close aria-label="Đóng">✕</button>
        <img class="auth-logo" src="assets/icons/logo.png" alt="">
        <h2>Chào mừng đến Măng Tre Cổ Tích!</h2>
        <p class="auth-sub">Chọn cách vào nhé — dữ liệu của bé chỉ lưu trên máy này.</p>
        ${users.length ? `<div class="auth-users">${cards}</div>` : ''}
        <div class="auth-ways">
          <button class="auth-way" data-way="quick">⚡ <strong>Tạo tài khoản nhanh</strong><small>chọn tên + bạn đồng hành</small></button>
          <button class="auth-way" data-way="parent">👨‍👩‍👧 <strong>Dành cho phụ huynh</strong><small>${hasParent ? 'đăng nhập bằng PIN' : 'thiết lập PIN lần đầu'}</small></button>
          ${gcid ? `<button class="auth-way" data-way="google">🔵 <strong>Đăng nhập Google</strong><small>tài khoản Google của gia đình</small></button>` : ''}
          <button class="auth-way auth-way--ghost" data-way="guest">🚶 Vào xem nhanh, không cần tài khoản</button>
        </div>
        <div class="auth-pane" data-pane="quick" hidden>
          <label>Tên của bé <input id="auth-name" maxlength="20" placeholder="Ví dụ: Bảo Bảo"></label>
          <div class="auth-pick" id="auth-avatar-pick">${AVATARS.map((a, i) => `<button data-a="${a}" class="${i === 0 ? 'is-on' : ''}">${a}</button>`).join('')}</div>
          <div class="auth-pick" id="auth-color-pick">${COLORS.map((c, i) => `<button data-c="${c}" class="${i === 0 ? 'is-on' : ''}" style="background:${c}"></button>`).join('')}</div>
          <button class="auth-go" id="auth-create">Tạo và vào đọc →</button>
        </div>
        <div class="auth-pane" data-pane="parent" hidden>
          ${hasParent ? `
            <label>Nhập PIN phụ huynh <input id="auth-pin" inputmode="numeric" maxlength="6" type="password" placeholder="••••"></label>
            <button class="auth-go" id="auth-pin-go">Vào khu phụ huynh →</button>
          ` : `
            <p class="auth-note">Lần đầu: hãy đặt một mã PIN chỉ phụ huynh biết (bé không nên biết nhé).</p>
            <label>Mã PIN (4–6 số) <input id="auth-newpin" inputmode="numeric" maxlength="6" type="password" placeholder="••••"></label>
            <label>Nhập lại PIN <input id="auth-newpin2" inputmode="numeric" maxlength="6" type="password" placeholder="••••"></label>
            <button class="auth-go" id="auth-pin-set">Đặt PIN và vào →</button>
          `}
        </div>
      </div>`;
    bindModal();
  }

  function bindModal() {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close]')) closeModal();
      const way = e.target.closest('[data-way]');
      if (way) {
        const w = way.dataset.way;
        if (w === 'guest') { login({ id: null, name: 'Khách', avatar: '🚶', color: '#B9AA8C', kind: 'kid' }); location.reload(); return; }
        if (w === 'parent') { showPane('parent'); return; }
        if (w === 'quick') { showPane('quick'); modal.querySelector('#auth-name')?.focus(); return; }
        if (w === 'google') startGoogle();
        return;
      }
      const userBtn = e.target.closest('.auth-user');
      if (userBtn) {
        const u = readUsers().find((x) => x.id === userBtn.dataset.id);
        if (u) login(u);
        return;
      }
      const av = e.target.closest('#auth-avatar-pick button');
      if (av) {
        modal.querySelectorAll('#auth-avatar-pick button').forEach((b) => b.classList.toggle('is-on', b === av));
        return;
      }
      const cl = e.target.closest('#auth-color-pick button');
      if (cl) {
        modal.querySelectorAll('#auth-color-pick button').forEach((b) => b.classList.toggle('is-on', b === cl));
        return;
      }
    });
    modal.querySelector('#auth-create')?.addEventListener('click', () => {
      const name = (modal.querySelector('#auth-name')?.value || '').trim() || 'Bé yêu';
      const avatar = modal.querySelector('#auth-avatar-pick .is-on')?.dataset.a || '🐣';
      const color = modal.querySelector('#auth-color-pick .is-on')?.dataset.c || '#F2B950';
      const users = readUsers();
      const u = { id: 'u' + Date.now().toString(36), name, avatar, color, kind: 'kid', created: Date.now() };
      users.push(u); writeUsers(users);
      login(u); location.reload();
    });
    modal.querySelector('#auth-pin-set')?.addEventListener('click', () => {
      const p1 = modal.querySelector('#auth-newpin').value.trim();
      const p2 = modal.querySelector('#auth-newpin2').value.trim();
      if (!/^\d{4,6}$/.test(p1)) { toast('PIN cần 4–6 chữ số nhé!'); return; }
      if (p1 !== p2) { toast('Hai lần nhập chưa giống nhau.'); return; }
      saveAuth({ ...loadAuth(), pin: p1 });
      login({ id: 'parent', name: 'Phụ huynh', avatar: '👨‍👩‍👧', color: '#7FA07C', kind: 'parent' });
      location.href = 'parent.html';
    });
    modal.querySelector('#auth-pin-go')?.addEventListener('click', () => {
      const p = modal.querySelector('#auth-pin').value.trim();
      if (p === loadAuth().pin) {
        login({ id: 'parent', name: 'Phụ huynh', avatar: '👨‍👩‍👧', color: '#7FA07C', kind: 'parent' });
        location.href = 'parent.html';
      } else toast('PIN chưa đúng — thử lại nhé!');
    });
  }

  function showPane(w) {
    modal.querySelectorAll('.auth-pane').forEach((p) => { p.hidden = p.dataset.pane !== w; });
  }
  function openModal() { if (!modal) buildModal(); modal.hidden = false; requestAnimationFrame(() => modal.classList.add('is-in')); }
  function closeModal() { if (modal) { modal.classList.remove('is-in'); setTimeout(() => { modal.hidden = true; }, 350); } }

  /* ---------- Google (chỉ khi đã cấu hình Client ID trong khu phụ huynh) ---------- */
  function startGoogle() {
    const cid = localStorage.getItem('cfg.googleClientId');
    if (!cid) return;
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true; s.defer = true;
    s.onload = () => {
      try {
        google.accounts.id.initialize({
          client_id: cid,
          callback: (resp) => {
            try {
              const info = JSON.parse(atob(resp.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
              let users = readUsers();
              let u = users.find((x) => x.google === info.sub);
              if (!u) {
                u = { id: 'g' + info.sub.slice(0, 10), name: info.given_name || info.name || 'Bạn', avatar: '🦄', color: '#7FB5C9', kind: 'kid', google: info.sub };
                users.push(u); writeUsers(users);
              }
              login(u); location.reload();
            } catch (e) { toast('Không đọc được thông tin Google.'); }
          },
        });
        google.accounts.id.prompt();
      } catch (e) { toast('Google Sign-In chưa chạy được trên trình duyệt này.'); }
    };
    document.head.append(s);
  }

  /* ---------- nút hồ sơ trên thanh ---------- */
  function mountChip() {
    const bar = document.querySelector('.topbar, .rd-bar, .nt-bar, .sky-bar');
    if (!bar) return;
    const chip = document.createElement('button');
    chip.className = 'auth-chip';
    chip.addEventListener('click', () => {
      const u = MTAuth.user;
      if (u && u.kind === 'parent') { location.href = 'parent.html'; return; }
      openModal();
      if (u && u.id) renderModal(); // hiển thị danh sách + cách đổi
    });
    bar.append(chip);
    const paint = () => {
      const u = MTAuth.user;
      if (!u || !u.id) { chip.innerHTML = '👤 <span>Đăng nhập</span>'; chip.title = 'Đăng nhập / tạo tài khoản'; return; }
      chip.innerHTML = `<span class="auth-chip-av" style="background:${u.color}">${u.avatar}</span> <span>${u.name}</span>` +
        (u.kind === 'parent' ? ' 🛡️' : '');
      chip.title = 'Bấm để đổi người dùng / đăng xuất';
    };
    MTAuth.onChange(paint); paint();
  }

  /* ---------- khởi động ---------- */
  function boot() {
    const auth = loadAuth();
    const last = readUsers().find((u) => u.id === auth.last);
    if (last) MTAuth.user = last;
    else if (auth.last === 'parent' && auth.pin) MTAuth.user = { id: 'parent', name: 'Phụ huynh', avatar: '👨‍👩‍👧', color: '#7FA07C', kind: 'parent' };
    else if (auth.last === null && !readUsers().length && !sessionStorage.getItem('mt.asked')) {
      sessionStorage.setItem('mt.asked', '1');
      setTimeout(openModal, 700); // lần đầu ghé thăm: mời tạo tài khoản
    }
    mountChip();
    MTAuth._emit();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* toast dùng chung */
  window.mtToast = window.mtToast || function (msg) {
    let t = document.querySelector('.auth-toast');
    if (!t) { t = document.createElement('div'); t.className = 'auth-toast'; document.body.append(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2600);
  };
  function toast(m) { window.mtToast(m); }
})();
