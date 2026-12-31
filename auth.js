// Măng Tre Cổ Tích — auth.js v2: cặp nút Đăng nhập / Đăng ký (pill, xanh #0E7A5F) + modal 2 tab
// Chạy hoàn toàn tại máy (localStorage) — không gửi dữ liệu đi đâu.
(function () {
  'use strict';

  /* ---------- kho lưu theo người dùng ---------- */
  function uid() { return MTAuth.user ? MTAuth.user.id : null; }
  function ukey(k) { return uid() ? 'mtu.' + uid() + '.' + k : k; }
  const MTStore = {
    get(k, def) { try { const v = localStorage.getItem(ukey(k)); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(ukey(k), JSON.stringify(v)); } catch (e) {} },
    raw(k) { return localStorage.getItem(ukey(k)); },
    rawSet(k, v) { localStorage.setItem(ukey(k), v); },
  };
  window.MTStore = MTStore;

  function loadAuth() { try { return JSON.parse(localStorage.getItem('mt.auth') || '{}'); } catch (e) { return {}; } }
  function saveAuth(a) { localStorage.setItem('mt.auth', JSON.stringify(a)); }
  function readUsers() { try { return JSON.parse(localStorage.getItem('mt.users') || '[]'); } catch (e) { return []; } }
  function writeUsers(l) { localStorage.setItem('mt.users', JSON.stringify(l)); }
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return 'h' + h; }

  const MTAuth = { user: null, listeners: [], onChange(fn) { this.listeners.push(fn); }, _emit() { this.listeners.forEach((f) => { try { f(this.user); } catch (e) {} }); } };
  window.MTAuth = MTAuth;

  function migrateShared(userId) {
    if (localStorage.getItem('mt.migrated') === '1') return;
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
  function logout() { MTAuth.user = null; saveAuth({ ...loadAuth(), last: null }); MTAuth._emit(); openModal('login'); }
  window.__mtLogout = logout;

  /* ---------- modal 2 tab: Đăng nhập / Đăng ký ---------- */
  let modal = null;
  const AVATARS = ['🐣', '🐼', '🦊', '🐢', '🐰', '🐸', '🐙', '🦉', '🐝', '🦄', '🐳', '🐿️'];
  const COLORS = ['#F2B950', '#7FA07C', '#7FB5C9', '#C96B84', '#E07856', '#9F8CC9'];

  function buildModal() {
    modal = document.createElement('div');
    modal.className = 'auth-modal';
    modal.hidden = true;
    document.body.append(modal);
    renderModal('login');
  }

  function renderModal(tab) {
    const users = readUsers();
    const auth = loadAuth();
    const hasParent = !!auth.pin;
    const gcid = localStorage.getItem('cfg.googleClientId');
    const cards = users.map((u) => `
      <button class="auth-user" data-id="${u.id}" style="--uc:${u.color}">
        <span class="auth-avatar">${u.avatar}</span><span>${u.name}</span>${u.pass ? '<small>🔒 có mật khẩu</small>' : ''}
      </button>`).join('');

    modal.innerHTML = `
      <div class="auth-sheet" role="dialog" aria-label="Tài khoản">
        <button class="auth-x" data-close aria-label="Đóng">✕</button>
        <img class="auth-logo" src="assets/icons/logo.png" alt="">
        <div class="auth-tabs" role="tablist">
          <button class="auth-tab ${tab === 'login' ? 'is-on' : ''}" data-tab="login">Đăng nhập</button>
          <button class="auth-tab ${tab === 'signup' ? 'is-on' : ''}" data-tab="signup">Đăng ký</button>
        </div>

        <!-- TAB ĐĂNG NHẬP -->
        <div class="auth-pane" data-pane="login" ${tab === 'login' ? '' : 'hidden'}>
          ${users.length ? `<p class="auth-sub">Chọn hồ sơ của bé:</p><div class="auth-users">${cards}</div>` : '<p class="auth-sub">Chưa có tài khoản — hãy bấm <b>Đăng ký</b> để tạo nhé!</p>'}
          <div class="auth-row">
            <button class="auth-linkbtn" data-way="parent">👨‍👩‍👧 Tôi là phụ huynh (PIN)</button>
            ${gcid ? '<button class="auth-linkbtn" data-way="google">🔵 Dùng Google</button>' : ''}
          </div>
          <div class="auth-mini" data-mini="parent" hidden>
            ${hasParent ? `
              <label>Mã PIN phụ huynh <input id="auth-pin" inputmode="numeric" maxlength="6" type="password" placeholder="••••"></label>
              <button class="auth-go" id="auth-pin-go">Vào khu phụ huynh →</button>
            ` : `
              <p class="auth-note">Lần đầu — đặt mã PIN chỉ phụ huynh biết (bé không nên biết nhé).</p>
              <label>Mã PIN (4–6 số) <input id="auth-newpin" inputmode="numeric" maxlength="6" type="password" placeholder="••••"></label>
              <label>Nhập lại PIN <input id="auth-newpin2" inputmode="numeric" maxlength="6" type="password" placeholder="••••"></label>
              <button class="auth-go" id="auth-pin-set">Đặt PIN và vào →</button>
            `}
          </div>
        </div>

        <!-- TAB ĐĂNG KÝ -->
        <div class="auth-pane" data-pane="signup" ${tab === 'signup' ? '' : 'hidden'}>
          <label>Tên của bé <input id="auth-name" maxlength="20" placeholder="Ví dụ: Bảo Bảo"></label>
          <label>Mật khẩu <small>(bé nhỏ có thể bỏ trống)</small>
            <input id="auth-pass" type="password" maxlength="20" placeholder="từ 4 ký tự"></label>
          <div class="auth-pickwrap"><span class="auth-picklbl">Bạn đồng hành:</span>
            <div class="auth-pick" id="auth-avatar-pick">${AVATARS.map((a, i) => `<button data-a="${a}" class="${i === 0 ? 'is-on' : ''}">${a}</button>`).join('')}</div></div>
          <div class="auth-pickwrap"><span class="auth-picklbl">Màu:</span>
            <div class="auth-pick" id="auth-color-pick">${COLORS.map((c, i) => `<button data-c="${c}" class="${i === 0 ? 'is-on' : ''}" style="background:${c}"></button>`).join('')}</div></div>
          <button class="auth-go auth-go--green" id="auth-create">Tạo tài khoản →</button>
          <p class="auth-note">Dữ liệu chỉ lưu trên máy này — không cần internet, không quảng cáo.</p>
        </div>
      </div>`;
    bindModal();
  }

  function bindModal() {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close]')) { closeModal(); return; }
      const t = e.target.closest('.auth-tab');
      if (t) { renderModal(t.dataset.tab); return; }
      const way = e.target.closest('[data-way]');
      if (way) {
        if (way.dataset.way === 'parent') { const m = modal.querySelector('[data-mini="parent"]'); m.hidden = !m.hidden; return; }
        if (way.dataset.way === 'google') startGoogle();
        return;
      }
      const userBtn = e.target.closest('.auth-user');
      if (userBtn) {
        const u = readUsers().find((x) => x.id === userBtn.dataset.id);
        if (!u) return;
        if (u.pass) {
          askPass(u);
        } else login(u);
        return;
      }
      const pick = e.target.closest('.auth-pick button');
      if (pick) {
        pick.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', b === pick));
        return;
      }
    });
    modal.querySelector('#auth-create')?.addEventListener('click', () => {
      const name = (modal.querySelector('#auth-name')?.value || '').trim() || 'Bé yêu';
      const pass = modal.querySelector('#auth-pass')?.value || '';
      if (pass && pass.length < 4) { toast('Mật khẩu cần từ 4 ký tự nhé!'); return; }
      const avatar = modal.querySelector('#auth-avatar-pick .is-on')?.dataset.a || '🐣';
      const color = modal.querySelector('#auth-color-pick .is-on')?.dataset.c || '#F2B950';
      const users = readUsers();
      const u = { id: 'u' + Date.now().toString(36), name, avatar, color, kind: 'kid', created: Date.now() };
      if (pass) u.pass = hash(pass);
      users.push(u); writeUsers(users);
      login(u);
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

  /* hồ sơ có mật khẩu: yêu cầu nhập trước khi vào */
  function askPass(u) {
    const pane = modal.querySelector('[data-pane="login"]');
    let box = pane.querySelector('[data-mini="pass"]');
    if (!box) {
      box = document.createElement('div');
      box.className = 'auth-mini';
      box.dataset.mini = 'pass';
      pane.append(box);
    }
    box.hidden = false;
    box.innerHTML = `
      <label>Nhập mật khẩu của <b>${u.name}</b> <input id="auth-upass" type="password" placeholder="mật khẩu"></label>
      <button class="auth-go" id="auth-upass-go">Đăng nhập →</button>`;
    box.querySelector('#auth-upass-go').addEventListener('click', () => {
      if (hash(box.querySelector('#auth-upass').value) === u.pass) login(u);
      else toast('Mật khẩu chưa đúng.');
    });
    box.querySelector('#auth-upass').focus();
  }

  function openModal(tab) { if (!modal) buildModal(); if (tab) renderModal(tab); modal.hidden = false; requestAnimationFrame(() => modal.classList.add('is-in')); }
  function closeModal() { if (modal) { modal.classList.remove('is-in'); setTimeout(() => { modal.hidden = true; }, 350); } }

  /* ---------- Google (chỉ khi đã cấu hình) ---------- */
  function startGoogle() {
    const cid = localStorage.getItem('cfg.googleClientId');
    if (!cid) return;
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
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
              login(u);
            } catch (e) { toast('Không đọc được thông tin Google.'); }
          },
        });
        google.accounts.id.prompt();
      } catch (e) { toast('Google Sign-In chưa chạy được trên trình duyệt này.'); }
    };
    document.head.append(s);
  }

  /* ---------- cặp nút trên thanh: [Đăng nhập] [Đăng ký] ---------- */
  function mountButtons() {
    const bar = document.querySelector('.topbar, .rd-bar, .nt-bar, .sky-bar');
    if (!bar) return;
    const wrap = document.createElement('div');
    wrap.className = 'auth-btns';
    bar.append(wrap);
    const paint = () => {
      const u = MTAuth.user;
      if (u && u.id) {
        wrap.innerHTML = `<button class="auth-userchip" title="Bấm để đổi người dùng / đăng xuất">
          <span class="auth-chip-av" style="background:${u.color}">${u.avatar}</span> ${u.name}${u.kind === 'parent' ? ' 🛡️' : ''}</button>`;
        wrap.querySelector('.auth-userchip').addEventListener('click', () => openModal('login'));
      } else {
        wrap.innerHTML = `
          <button class="auth-btln">Đăng nhập</button>
          <button class="auth-btsu">Đăng ký</button>`;
        wrap.querySelector('.auth-btln').addEventListener('click', () => openModal('login'));
        wrap.querySelector('.auth-btsu').addEventListener('click', () => openModal('signup'));
      }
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
      setTimeout(() => openModal('signup'), 700); // lần đầu: mời đăng ký
    }
    mountButtons();
    MTAuth._emit();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.mtToast = window.mtToast || function (msg) {
    let t = document.querySelector('.auth-toast');
    if (!t) { t = document.createElement('div'); t.className = 'auth-toast'; document.body.append(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2600);
  };
  function toast(m) { window.mtToast(m); }
})();
