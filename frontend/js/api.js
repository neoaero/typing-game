/* =====================================================
   api.js — 백엔드 통신 전담 모듈
   game.js / auth.js 는 fetch 를 직접 호출하지 않음
===================================================== */

const API_BASE = '';   // 동일 origin (Flask가 frontend 서빙)

async function _request(method, path, body) {
  const opts = {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== undefined) opts.body = JSON.stringify(body);
  const res = await fetch(API_BASE + path, opts);
  let data;
  try {
    data = await res.json();
  } catch (_) {
    throw new Error(`서버 오류 (HTTP ${res.status})`);
  }
  if (!res.ok) throw new Error(data.error || '서버 오류');
  return data;
}

/* --- 인증 --- */
async function apiRegister(username, password) {
  return _request('POST', '/api/auth/register', { username, password });
}

async function apiLogin(username, password) {
  return _request('POST', '/api/auth/login', { username, password });
}

async function apiLogout() {
  return _request('POST', '/api/auth/logout');
}

async function apiGetMe() {
  return _request('GET', '/api/auth/me');
}

/* --- 점수 --- */
async function apiSaveScore(mode, lang, score, durationSec) {
  return _request('POST', '/api/scores', {
    mode,
    lang,
    score,
    duration_sec: durationSec,
  });
}

async function apiGetRanking(mode, lang, limit) {
  const l = limit || 10;
  return _request('GET', '/api/scores/ranking?mode=' + mode + '&lang=' + lang + '&limit=' + l);
}
