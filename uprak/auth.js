/* Minimal client-side auth for demo — localStorage users and session
   Note: Demo only. For production, implement secure backend auth.
*/
(function(){
  'use strict';
  const USERS_KEY = 'gh_users_v1';
  const SESSION_KEY = 'gh_session_v1';

  // DOM refs
  const authModal = document.getElementById('auth-modal');
  const authClose = document.getElementById('auth-close');
  const loginForm = document.getElementById('auth-login-form');
  const regForm = document.getElementById('auth-register-form');
  const switchToReg = document.getElementById('switch-to-register');
  const switchToLogin = document.getElementById('switch-to-login');
  const loginError = document.getElementById('login-error');
  const regError = document.getElementById('reg-error');
  const authArea = document.getElementById('auth-area');
  const forgotBtn = document.getElementById('forgot-password');

  // simple util
  function toHex(buffer){ return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2,'0')).join(''); }
  async function hashPassword(pw){ if(window.crypto?.subtle?.digest){ const enc = new TextEncoder(); const hash = await crypto.subtle.digest('SHA-256', enc.encode(String(pw))); return toHex(hash); } return String(pw); }

  function loadUsers(){ try{ return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; } catch(e){ return {}; } }
  function saveUsers(u){ try{ localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch(e){ console.warn('users save failed', e); } }

  function loadSession(){
    try{
      const s = JSON.parse(localStorage.getItem(SESSION_KEY));
      if(!s) return null;
      if(s.expiry && Date.now() > s.expiry){
        // expired
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return s;
    } catch(e){ return null; }
  }
  function saveSession(session, remember=false){
    try{
      const now = Date.now();
      // expiry: 30d if remember, else 24h
      const expiry = remember ? now + (1000 * 60 * 60 * 24 * 30) : now + (1000 * 60 * 60 * 24);
      const s = Object.assign({}, session, { expiry });
      localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      return s;
    } catch(e){ console.warn('session save failed', e); return null; }
  }
  function clearSession(){ localStorage.removeItem(SESSION_KEY); }

  function openModal(){ if(!authModal) return; authModal.setAttribute('aria-hidden','false'); authModal.style.display='flex'; showLogin(); }
  function closeModal(){ if(!authModal) return; authModal.setAttribute('aria-hidden','true'); authModal.style.display='none'; loginError.textContent=''; regError.textContent=''; }

  function showLogin(){ if(loginForm && regForm){ loginForm.style.display='block'; regForm.style.display='none'; loginError.textContent=''; regError.textContent=''; } }
  function showRegister(){ if(loginForm && regForm){ loginForm.style.display='none'; regForm.style.display='block'; loginError.textContent=''; regError.textContent=''; } }

  function createLoginButton(){
    const btn = document.createElement('button'); btn.id='btn-login-open'; btn.className='btn btn-primary'; btn.textContent='Masuk';
    btn.addEventListener('click', openModal);
    return btn;
  }

  function updateAuthArea(){
    const sess = loadSession();
    authArea.innerHTML = '';
    if(sess && sess.username){
      const pill = document.createElement('div'); pill.className = 'user-pill'; pill.tabIndex = 0;
      pill.innerHTML = `<strong style="margin-right:8px">${sess.username}</strong> ▾`;
      const menu = document.createElement('div'); menu.className = 'user-menu'; menu.role = 'menu';
      menu.innerHTML = `<a href="#" id="user-logout">Keluar</a><a href="profil.html">Profil</a>`;
      authArea.appendChild(pill); authArea.appendChild(menu);

      pill.addEventListener('click', ()=> menu.classList.toggle('open'));
      authArea.querySelector('#user-logout')?.addEventListener('click', (e) => { e.preventDefault(); logout(); });
      // close menu when clicking outside
      document.addEventListener('click', (ev) => { if(!authArea.contains(ev.target)) menu.classList.remove('open'); });
    } else {
      authArea.appendChild(createLoginButton());
    }
  }

  async function registerUser(username, password){
    regError.textContent = '';
    username = (username || '').trim().toLowerCase();
    if(!username || !password){ regError.textContent = 'Isi username & password.'; return; }
    if(password.length < 6){ regError.textContent = 'Password minimal 6 karakter.'; return; }
    const users = loadUsers();
    if(users[username]){ regError.textContent = 'Username sudah digunakan.'; return; }
    const hpw = await hashPassword(password);
    users[username] = { username, passwordHash: hpw, createdAt: new Date().toISOString() };
    saveUsers(users);
    // login after register (default not remember)
    const token = Math.random().toString(36).slice(2,10);
    saveSession({ username, token }, false);
    updateAuthArea();
    closeModal();
  }

  async function loginUser(username, password, remember=false){
    loginError.textContent = '';
    username = (username || '').trim().toLowerCase();
    if(!username || !password){ loginError.textContent = 'Isi username & password.'; return; }
    const users = loadUsers();
    if(!users[username]){ loginError.textContent = 'Akun tidak ditemukan.'; return; }
    const hpw = await hashPassword(password);
    if(users[username].passwordHash !== hpw){ loginError.textContent = 'Password salah.'; return; }
    const token = Math.random().toString(36).slice(2,16);
    saveSession({ username, token }, !!remember);
    updateAuthArea();
    closeModal();
  }

  function logout(){
    clearSession();
    updateAuthArea();
  }

  // forgot password demo (client-only)
  function forgotPasswordFlow(){
    const email = document.getElementById('login-username')?.value || prompt('Masukkan email/username untuk reset password (demo):');
    if(!email) { alert('Email / username diperlukan'); return; }
    // demo: simulate sending
    alert(`Instruksi reset pasword dikirim (demo). Periksa email: ${String(email)}`);
  }

  // Bindings
  document.addEventListener('DOMContentLoaded', () => {
    updateAuthArea();

    document.getElementById('auth-close')?.addEventListener('click', closeModal);
    document.getElementById('switch-to-register')?.addEventListener('click', showRegister);
    document.getElementById('switch-to-login')?.addEventListener('click', showLogin);

    loginForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const un = document.getElementById('login-username').value;
      const pw = document.getElementById('login-password').value;
      const remember = document.getElementById('login-remember')?.checked === true;
      loginUser(un, pw, remember);
    });

    regForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const un = document.getElementById('reg-username').value;
      const pw = document.getElementById('reg-password').value;
      const pw2 = document.getElementById('reg-password-confirm').value;
      if(pw !== pw2){ regError.textContent = 'Konfirmasi password tidak cocok.'; return; }
      registerUser(un, pw);
    });

    document.getElementById('menu-toggle')?.addEventListener('click', ()=> {
      const nav = document.getElementById('nav-list');
      const open = nav.classList.toggle('open');
      document.getElementById('menu-toggle')?.setAttribute('aria-expanded', String(open));
    });

    // forgot password
    forgotBtn?.addEventListener('click', forgotPasswordFlow);

    document.addEventListener('keydown', (e) => {
      if(e.key === 'Escape' && authModal && authModal.getAttribute('aria-hidden') === 'false') closeModal();
    });

    authModal?.addEventListener('click', (e) => { if(e.target === authModal) closeModal(); });

    // Show/hide password toggle
    const toggleBtn = document.getElementById('toggle-password');
    const pwdField = document.getElementById('login-password');
    if(toggleBtn && pwdField){
      toggleBtn.addEventListener('click', () => {
        const visible = pwdField.type === 'text';
        pwdField.type = visible ? 'password' : 'text';
        toggleBtn.textContent = visible ? '👁️' : '🙈';
        toggleBtn.setAttribute('aria-pressed', String(!visible));
      });
    }

    // Social login simulation: auto-register/login demo
    document.querySelectorAll('.social-btn').forEach(b => {
      b.addEventListener('click', async () => {
        const provider = b.dataset.provider || 'social';
        // simple visual feedback
        b.disabled = true; b.textContent = '...';
        await new Promise(r => setTimeout(r, 900));
        b.disabled = false;
        // fake create account & login demo: username = provider + timestamp
        const username = `${provider}_${Date.now().toString(36).slice(4,10)}`;
        const users = loadUsers();
        if(!users[username]){ users[username] = { username, passwordHash: 'social' }; saveUsers(users); }
        // save session & update UI
        const token = Math.random().toString(36).slice(2,12);
        saveSession({ username, token }, true);
        updateAuthArea();
        closeModal();
        alert(`Masuk sebagai ${username} via ${provider} (demo)`);
      });
    });

    // form client validation: highlight invalid fields
    const forms = [loginForm, regForm].filter(Boolean);
    forms.forEach(f => {
      f.addEventListener('submit', (ev) => {
        // use constraints API
        if(!f.checkValidity()){
          ev.preventDefault(); ev.stopPropagation();
          const firstInvalid = f.querySelector(':invalid'); firstInvalid?.focus();
          return;
        }
        // otherwise continue as before (existing submit handlers)
      });
    });
  });

  // public API
  window.Auth = {
    login: loginUser,
    register: registerUser,
    logout,
    session: loadSession,
    users: loadUsers,
    openModal,
    closeModal
  };

  document.getElementById('auth-open').addEventListener('click', () => {
    document.getElementById('auth-modal').setAttribute('aria-hidden', 'false');
    document.getElementById('auth-modal').style.display = 'flex';
  });

  document.getElementById('auth-close').addEventListener('click', () => {
    document.getElementById('auth-modal').setAttribute('aria-hidden', 'true');
    document.getElementById('auth-modal').style.display = 'none';
  });

})();