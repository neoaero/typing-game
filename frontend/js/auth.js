/* =====================================================
   auth.js — 로그인/회원가입 모달 UI
===================================================== */

let _currentUser = null;   // { id, username } | null

/* =====================================================
   초기화 — 페이지 로드 시 로그인 상태 복원
===================================================== */
async function initAuth() {
  try {
    const data = await apiGetMe();
    _setUser(data.user);
  } catch (_) {
    _setUser(null);
  }
}

/* =====================================================
   내부 상태 갱신 + 헤더 렌더
===================================================== */
function _setUser(user) {
  _currentUser = user;
  _renderAuthHeader();
}

function getCurrentUser() {
  return _currentUser;
}

function _renderAuthHeader() {
  const area = document.getElementById('auth-area');
  if (!area) return;
  if (_currentUser) {
    area.innerHTML = `
      <span class="auth-username">${_currentUser.username}</span>
      <button class="btn auth-btn" onclick="handleLogout()">로그아웃</button>
    `;
  } else {
    area.innerHTML = `
      <button class="btn auth-btn" onclick="showAuthModal('login')">로그인</button>
      <button class="btn auth-btn" onclick="showAuthModal('register')">회원가입</button>
    `;
  }
}

/* =====================================================
   모달 표시 / 닫기
===================================================== */
function showAuthModal(tab) {
  const modal = document.getElementById('auth-modal');
  modal.classList.add('active');
  switchTab(tab);
  document.getElementById('auth-username').focus();
}

function hideAuthModal() {
  document.getElementById('auth-modal').classList.remove('active');
  _clearForm();
}

function switchTab(tab) {
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('auth-submit').textContent = tab === 'login' ? '로그인' : '회원가입';
  document.getElementById('auth-submit').dataset.tab = tab;
  _clearError();
}

function _clearForm() {
  document.getElementById('auth-username').value = '';
  document.getElementById('auth-password').value = '';
  _clearError();
}

function _clearError() {
  const el = document.getElementById('auth-error');
  el.textContent = '';
  el.style.display = 'none';
}

function _showError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.style.display = 'block';
}

/* =====================================================
   폼 제출 — 로그인 또는 회원가입
===================================================== */
async function handleAuthSubmit() {
  const tab      = document.getElementById('auth-submit').dataset.tab;
  const username = document.getElementById('auth-username').value.trim();
  const password = document.getElementById('auth-password').value;
  const btn      = document.getElementById('auth-submit');

  _clearError();
  btn.disabled = true;

  try {
    const user = tab === 'login'
      ? await apiLogin(username, password)
      : await apiRegister(username, password);
    _setUser(user);
    hideAuthModal();
  } catch (err) {
    _showError(err.message);
  } finally {
    btn.disabled = false;
  }
}

/* =====================================================
   로그아웃
===================================================== */
async function handleLogout() {
  try { await apiLogout(); } catch (_) { /* ignore */ }
  _setUser(null);
}

/* =====================================================
   Enter 키 제출 지원
===================================================== */
function onAuthKeydown(e) {
  if (e.key === 'Enter') handleAuthSubmit();
}

/* =====================================================
   모달 외부 클릭 시 닫기
===================================================== */
function onModalBackdropClick(e) {
  if (e.target.id === 'auth-modal') hideAuthModal();
}
