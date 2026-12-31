// Măng Tre Cổ Tích — auth.js v3: Đăng nhập / Đăng ký đầy đủ chức năng
// Nút header: [Đăng nhập] viền trắng + [Đăng ký] xanh #0E7A5F · Modal 2 tab đầy đủ
// Vào bằng tài khoản (username + mật khẩu), hồ sơ nhanh, PIN phụ huynh, Google nếu cấu hình.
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
  function norm(s) { return (s || '').trim().toLowerCase(); }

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

  function login(u, remember) {
    MTAuth.user = u;
    const a = loadAuth();
    a.last = u.id;
    a.session = remember === false ? 'temp' : 'keep';
    saveAuth(a);
    if (u.kind === 'kid') migrateShared(u.id);
    if (remember === false) sessionStorage.setItem('mt.tempLogin', '1');
    MTAuth._emit();
    closeModal();
    toast(u.kind === 'parent' ? '👨‍👩‍👧 Đã vào khu phụ huynh' : '👋 Chào ' + u.name + '!');
  }
  window.__mtLogin = login;
  function logout() { MTAuth.user = null; sessionStorage.removeItem('mt.tempLogin'); saveAuth({ ...loadAuth(), last: null }); MTAuth._emit(); openModal('login'); }
  window.__mtLogout = logout;

  /* ---------- modal ---------- */
  let modal = null;
  const AVATARS = ['🐣', '🐼', '🦊', '🐢', '🐰', '🐸', '🐙', '🦉', '🐝', '🦄', '🐳', '🐿️'];
  const COLORS = ['#F2B950', '#7FA07C', '#7FB5C9', '#C96B84', '#E07856', '#9F8CC9'];

  function buildModal() {
    modal = document.createElement('div');
    modal.className = 'auth-modal';
    modal.hidden = true;
    document.body.append(modal);
  }

  function renderModal(tab, sub) {
    sub = sub || 'none'; // none | account | parent | forgot
    const users = readUsers();
    const auth = loadAuth();
    const hasParent = !!auth.pin;
    const gcid = localStorage.getItem('cfg.googleClientId');
    const cards = users.map((u) => `
      <button class="auth-user" data-id="${u.id}" style="--uc:${u.color}">
        <span class="auth-avatar">${u.avatar}</span><span>${u.name}</span>${u.pass ? '<small>🔒</small>' : ''}
      </button>`).join('');

    modal.innerHTML = `
      <div class="auth-sheet" role="dialog" aria-label="Tài khoản">
        <button class="auth-x" data-close aria-label="Đóng">✕</button>
        <img class="auth-logo" src="assets/icons/logo.png" alt="Măng Tre Cổ Tích">
        <div class="auth-tabs" role="tablist">
          <button class="auth-tab ${tab === 'login' ? 'is-on' : ''}" data-tab="login">Đăng nhập</button>
          <button class="auth-tab ${tab === 'signup' ? 'is-on' : ''}" data-tab="signup">Đăng ký</button>
        </div>

        <!-- ============ TAB ĐĂNG NHẬP ============ -->
        <div class="auth-pane" data-pane="login" ${tab === 'login' ? '' : 'hidden'}>

          ${sub === 'account' ? '' : `
            <h3 class="auth-h">Chào mừng trở lại! 👋</h3>
            <p class="auth-sub">Vào tài khoản để giữ đèn lồng, sao và dấu cảm xúc của bé.</p>
            <button class="auth-bigbtn" data-sub="account">
              <span class="auth-bigbtn-ico">👤</span>
              <span class="auth-bigbtn-txt">Vào bằng<br>tài khoản</span>
              <span class="auth-bigbtn-arrow">→</span>
            </button>
            ${users.length ? `<div class="auth-or"><span>hoặc chọn nhanh hồ sơ bé</span></div><div class="auth-users">${cards}</div>` : ''}
            <div class="auth-row">
              <button class="auth-linkbtn" data-sub="parent">👨‍👩‍👧 Tôi là phụ huynh</button>
              ${gcid ? '<button class="auth-linkbtn" data-way="google">🔵 Dùng Google</button>' : ''}
            </div>
          `}

          ${sub === 'account' ? `
            <h3 class="auth-h">Đăng nhập tài khoản</h3>
            <label>Tên đăng nhập <input id="li-user" autocomplete="username" placeholder="tên bé hoặc tên đăng ký"></label>
            <label>Mật khẩu
              <span class="auth-passbox"><input id="li-pass" type="password" autocomplete="current-password" placeholder="mật khẩu">
              <button type="button" class="auth-eye" data-eye="li-pass" aria-label="Hiện mật khẩu">👁</button></span>
            </label>
            <div class="auth-formrow">
              <label class="auth-check"><input type="checkbox" id="li-remember" checked> Ghi nhớ tôi</label>
              <button class="auth-linkbtn" data-sub="forgot">Quên mật khẩu?</button>
            </div>
            <button class="auth-go auth-go--green" id="li-go">Đăng nhập</button>
            <p class="auth-back"><button class="auth-linkbtn" data-sub="none">← cách vào khác</button></p>
          ` : ''}

          ${sub === 'forgot' ? `
            <h3 class="auth-h">Đặt lại mật khẩu</h3>
            <p class="auth-note">Nhập tên hồ sơ cần đặt lại và PIN phụ huynh. Đúng thì mật khẩu cũ được xoá — bé vào bằng hồ sơ nhanh, phụ huynh đặt lại sau trong phần đăng ký.</p>
            <label>Tên hồ sơ <input id="fg-user" placeholder="tên bé"></label>
            <label>PIN phụ huynh <input id="fg-pin" type="password" inputmode="numeric" maxlength="6" placeholder="••••"></label>
            <button class="auth-go" id="fg-go">Xoá mật khẩu cũ →</button>
            <p class="auth-back"><button class="auth-linkbtn" data-sub="account">← quay lại đăng nhập</button></p>
          ` : ''}

          ${sub === 'parent' ? `
            <h3 class="auth-h">👨‍👩‍👧 Dành cho phụ huynh</h3>
            ${hasParent ? `
              <label>Mã PIN phụ huynh
                <span class="auth-passbox"><input id="auth-pin" inputmode="numeric" maxlength="6" type="password" placeholder="••••">
                <button type="button" class="auth-eye" data-eye="auth-pin" aria-label="Hiện PIN">👁</button></span>
              </label>
              <button class="auth-go" id="auth-pin-go">Vào khu phụ huynh →</button>
            ` : `
              <p class="auth-note">Lần đầu — hãy đặt một mã PIN chỉ phụ huynh biết (bé không nên biết nhé).</p>
              <label>Mã PIN (4–6 số) <input id="auth-newpin" inputmode="numeric" maxlength="6" type="password" placeholder="••••"></label>
              <label>Nhập lại PIN <input id="auth-newpin2" inputmode="numeric" maxlength="6" type="password" placeholder="••••"></label>
              <button class="auth-go" id="auth-pin-set">Đặt PIN và vào →</button>
            `}
            <p class="auth-back"><button class="auth-linkbtn" data-sub="none">← cách vào khác</button></p>
          ` : ''}
        </div>

        <!-- ============ TAB ĐĂNG KÝ ============ -->
        <div class="auth-pane" data-pane="signup" ${tab === 'signup' ? '' : 'hidden'}>
          <h3 class="auth-h">Tạo tài khoản cho bé 🌱</h3>
          <label>Tên hiển thị <input id="su-name" maxlength="20" placeholder="Ví dụ: Bảo Bảo"></label>
          <label>Tên đăng nhập <small>(dùng để đăng nhập, không dấu)</small>
            <input id="su-login" maxlength="20" placeholder="baobao"></label>
          <div class="auth-two">
            <label>Mật khẩu <input id="su-pass" type="password" placeholder="từ 4 ký tự"></label>
            <label>Nhập lại <input id="su-pass2" type="password" placeholder="nhập lại"></label>
          </div>
          <p class="auth-note">💡 Bé còn nhỏ, chưa cần mật khẩu? Bỏ trống cả hai ô — tài khoản vẫn tạo được.</p>
          <div class="auth-pickwrap"><span class="auth-picklbl">Bạn đồng hành</span>
            <div class="auth-pick" id="auth-avatar-pick">${AVATARS.map((a, i) => `<button data-a="${a}" class="${i === 0 ? 'is-on' : ''}">${a}</button>`).join('')}</div></div>
          <div class="auth-pickwrap"><span class="auth-picklbl">Màu yêu thích</span>
            <div class="auth-pick" id="auth-color-pick">${COLORS.map((c, i) => `<button data-c="${c}" class="${i === 0 ? 'is-on' : ''}" style="background:${c}"></button>`).join('')}</div></div>
          <button class="auth-go auth-go--green" id="su-go">Đăng ký</button>
          <p class="auth-note">Dữ liệu chỉ lưu trên máy này — không internet, không quảng cáo.</p>
        </div>
      </div>`;
    bindModal();
  }

  function bindModal() {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close]')) { closeModal(); return; }
      const t = e.target.closest('.auth-tab');
      if (t) { renderModal(t.dataset.tab); return; }
      const sub = e.target.closest('[data-sub]');
      if (sub) { renderModal('login', sub.dataset.sub); return; }
      if (e.target.closest('[data-way="google"]')) { startGoogle(); return; }
      const eye = e.target.closest('.auth-eye');
      if (eye) {
        const inp = modal.querySelector('#' + eye.dataset.eye);
        inp.type = inp.type === 'password' ? 'text' : 'password';
        return;
      }
      const userBtn = e.target.closest('.auth-user');
      if (userBtn) {
        const u = readUsers().find((x) => x.id === userBtn.dataset.id);
        if (u) login(u, true);
        return;
      }
      const pick = e.target.closest('.auth-pick button');
      if (pick) {
        pick.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', b === pick));
        return;
      }
    });

    /* đăng nhập bằng tài khoản */
    modal.querySelector('#li-go')?.addEventListener('click', () => {
      const q = norm(modal.querySelector('#li-user').value);
      const pass = modal.querySelector('#li-pass').value;
      if (!q || !pass) { toast('Nhập đủ tên đăng nhập và mật khẩu nhé!'); return; }
      const u = readUsers().find((x) => norm(x.login) === q || norm(x.name) === q);
      if (!u) { toast('Không tìm thấy tài khoản này — kiểm tra tên hoặc bấm Đăng ký nhé!'); return; }
      if (!u.pass) { toast('Tài khoản này không đặt mật khẩu — chọn nhanh hồ sơ bên dưới nhé!'); return; }
      if (hash(pass) !== u.pass) { toast('Mật khẩu chưa đúng.'); return; }
      login(u, modal.querySelector('#li-remember').checked);
    });
    modal.querySelector('#li-pass')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') modal.querySelector('#li-go').click(); });

    /* quên mật khẩu */
    modal.querySelector('#fg-go')?.addEventListener('click', () => {
      const q = norm(modal.querySelector('#fg-user').value);
      const pin = modal.querySelector('#fg-pin').value.trim();
      const users = readUsers();
      const u = users.find((x) => norm(x.name) === q || norm(x.login) === q);
      if (!u) { toast('Không tìm thấy hồ sơ này.'); return; }
      if (pin !== loadAuth().pin) { toast('PIN phụ huynh chưa đúng.'); return; }
      delete u.pass;
      writeUsers(users);
      toast('Đã xoá mật khẩu — bé vào bằng chọn nhanh hồ sơ nhé!');
      renderModal('login');
    });

    /* đăng ký */
    modal.querySelector('#su-go')?.addEventListener('click', () => {
      const name = (modal.querySelector('#su-name')?.value || '').trim();
      const loginName = norm(modal.querySelector('#su-login')?.value || name);
      const p1 = modal.querySelector('#su-pass')?.value || '';
      const p2 = modal.querySelector('#su-pass2')?.value || '';
      if (!name) { toast('Nhập tên hiển thị cho bé nhé!'); return; }
      if (!loginName) { toast('Cần tên đăng nhập (không dấu).'); return; }
      if ((p1 || p2) && p1.length < 4) { toast('Mật khẩu cần từ 4 ký tự!'); return; }
      if (p1 !== p2) { toast('Hai ô mật khẩu chưa giống nhau!'); return; }
      const users = readUsers();
      if (users.some((x) => norm(x.login) === loginName)) { toast('Tên đăng nhập này đã có người dùng — chọn tên khác nhé!'); return; }
      const avatar = modal.querySelector('#auth-avatar-pick .is-on')?.dataset.a || '🐣';
      const color = modal.querySelector('#auth-color-pick .is-on')?.dataset.c || '#F2B950';
      const u = { id: 'u' + Date.now().toString(36), name, login: loginName, avatar, color, kind: 'kid', created: Date.now() };
      if (p1) u.pass = hash(p1);
      users.push(u); writeUsers(users);
      login(u, true);
    });

    /* PIN phụ huynh */
    modal.querySelector('#auth-pin-set')?.addEventListener('click', () => {
      const p1 = modal.querySelector('#auth-newpin').value.trim();
      const p2 = modal.querySelector('#auth-newpin2').value.trim();
      if (!/^\d{4,6}$/.test(p1)) { toast('PIN cần 4–6 chữ số nhé!'); return; }
      if (p1 !== p2) { toast('Hai lần nhập chưa giống nhau.'); return; }
      saveAuth({ ...loadAuth(), pin: p1 });
      login({ id: 'parent', name: 'Phụ huynh', avatar: '👨‍👩‍👧', color: '#7FA07C', kind: 'parent' }, true);
      location.href = 'parent.html';
    });
    modal.querySelector('#auth-pin-go')?.addEventListener('click', () => {
      const p = modal.querySelector('#auth-pin').value.trim();
      if (p === loadAuth().pin) {
        login({ id: 'parent', name: 'Phụ huynh', avatar: '👨‍👩‍👧', color: '#7FA07C', kind: 'parent' }, true);
        location.href = 'parent.html';
      } else toast('PIN chưa đúng — thử lại nhé!');
    });
  }

  function openModal(tab, sub) {
    if (!modal) buildModal();
    renderModal(tab || 'login', sub);
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-in'));
  }
  function closeModal() { if (modal) { modal.classList.remove('is-in'); setTimeout(() => { modal.hidden = true; }, 350); } }

  /* ---------- Google (khi đã cấu hình Client ID ở khu phụ huynh) ---------- */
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
                u = { id: 'g' + info.sub.slice(0, 10), name: info.given_name || info.name || 'Bạn', login: norm(info.email || '').split('@')[0], avatar: '🦄', color: '#7FB5C9', kind: 'kid', google: info.sub };
                users.push(u); writeUsers(users);
              }
              login(u, true);
            } catch (e) { toast('Không đọc được thông tin Google.'); }
          },
        });
        google.accounts.id.prompt();
      } catch (e) { toast('Google Sign-In chưa chạy được trên trình duyệt này.'); }
    };
    document.head.append(s);
  }

  /* ---------- cặp nút [Đăng nhập] [Đăng ký] trên thanh ---------- */
  function mountButtons() {
    const bar = document.querySelector('.topbar, .rd-bar, .nt-bar, .sky-bar');
    if (!bar) return;
    const wrap = document.createElement('div');
    wrap.className = 'auth-btns';
    bar.append(wrap);
    const paint = () => {
      const u = MTAuth.user;
      // trang chủ: LUÔN hiện cặp nút [Đăng nhập] [Đăng ký] như mẫu
      const home = document.body.dataset.page === 'home';
      if (u && u.id && !home) {
        wrap.innerHTML = `<button class="auth-userchip" title="Đổi người dùng / đăng xuất">
          <span class="auth-chip-av" style="background:${u.color}">${u.avatar}</span> ${u.name}${u.kind === 'parent' ? ' 🛡️' : ''}</button>`;
        wrap.querySelector('.auth-userchip').addEventListener('click', () => openModal('login'));
      } else {
        wrap.innerHTML = `
          <button class="auth-btln">Đăng nhập</button>
          <button class="auth-btsu">Đăng ký</button>`;
        wrap.querySelector('.auth-btln').addEventListener('click', () => openModal('login', 'account'));
        wrap.querySelector('.auth-btsu').addEventListener('click', () => openModal('signup'));
      }
    };
    MTAuth.onChange(paint); paint();
  }

  /* ---------- khởi động ---------- */
  function boot() {
    const auth = loadAuth();
    if (auth.session === 'temp' && sessionStorage.getItem('mt.tempLogin') !== '1') auth.last = null;
    const last = readUsers().find((u) => u.id === auth.last);
    if (last) MTAuth.user = last;
    else if (auth.last === 'parent' && auth.pin) MTAuth.user = { id: 'parent', name: 'Phụ huynh', avatar: '👨‍👩‍👧', color: '#7FA07C', kind: 'parent' };
    else if (document.body.dataset.page === 'home' && auth.last === null && !readUsers().length && !sessionStorage.getItem('mt.asked')) {
      sessionStorage.setItem('mt.asked', '1');
      setTimeout(() => openModal('signup'), 700); // lần đầu vào trang chủ: mời đăng ký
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
