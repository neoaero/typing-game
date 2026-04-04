/* =====================================================
   공통 상태
===================================================== */
let currentLang = 'ko';
let currentMode = 'a';

/* =====================================================
   모드 A 상태
===================================================== */
let modeA = {
  sentences:    [],
  idx:          0,
  state:        'idle',   // 'idle' | 'playing' | 'done'
  timerSec:     60,
  selectedTime: 60,
  intervalId:   null,
  startTime:    null,
  correctChars: 0,
  composing:    false,
  previewOn:    true,
};

/* =====================================================
   UI 잠금/해제 헬퍼
===================================================== */
function lockControls() {
  document.querySelectorAll('[id^="lang-"]').forEach(b => b.disabled = true);
  document.querySelectorAll('.mode-btn').forEach(b => b.disabled = true);
  document.querySelectorAll('.btn-timer').forEach(b => b.disabled = true);
}

function unlockControls() {
  document.querySelectorAll('[id^="lang-"]').forEach(b => b.disabled = false);
  document.querySelectorAll('.mode-btn').forEach(b => b.disabled = false);
  document.querySelectorAll('.btn-timer').forEach(b => b.disabled = false);
}

/* =====================================================
   타이머 선택
===================================================== */
function setTimer(sec) {
  if (modeA.state === 'playing') return;
  modeA.selectedTime = sec;
  modeA.timerSec     = sec;
  document.querySelectorAll('.btn-timer').forEach(b => b.classList.remove('active'));
  const idMap = { 30: 't-30', 60: 't-60', 120: 't-120', 180: 't-180' };
  const btn = document.getElementById(idMap[sec]);
  if (btn) btn.classList.add('active');
  updateTimerDisplay();
}

/* =====================================================
   언어 선택
===================================================== */
function setLang(lang) {
  if (modeA.state === 'playing' || modeB.state === 'playing') return;
  currentLang = lang;
  document.querySelectorAll('[id^="lang-"]').forEach(b => b.classList.remove('active'));
  document.getElementById('lang-' + lang).classList.add('active');
}

/* =====================================================
   모드 전환
===================================================== */
function showModeA() {
  currentMode = 'a';
  document.getElementById('panel-a').classList.add('active');
  document.getElementById('panel-b').classList.remove('active');
  document.getElementById('mode-a-btn').classList.add('active');
  document.getElementById('mode-b-btn').classList.remove('active');
}

function showModeB() {
  if (modeA.state === 'playing') stopModeA();
  currentMode = 'b';
  document.getElementById('panel-b').classList.add('active');
  document.getElementById('panel-a').classList.remove('active');
  document.getElementById('mode-b-btn').classList.add('active');
  document.getElementById('mode-a-btn').classList.remove('active');
}

/* =====================================================
   모드 A — 헬퍼
===================================================== */
function getFlatSentences(lang) {
  return STORIES[lang].flat();
}

function renderSentence(sentence) {
  const box = document.getElementById('sentence-current');
  box.innerHTML = sentence.split('').map((ch, i) =>
    `<span class="char-pending" data-i="${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`
  ).join('');
  const first = box.querySelector('[data-i="0"]');
  if (first) first.className = 'char-cursor';
}

function updateFeedback(inputVal) {
  const sentence = modeA.sentences[modeA.idx];
  const spans = document.getElementById('sentence-current').querySelectorAll('span');
  spans.forEach((span, i) => {
    const ch = inputVal[i];
    if (ch === undefined) {
      span.className = i === inputVal.length ? 'char-cursor' : 'char-pending';
    } else if (ch === sentence[i]) {
      span.className = 'char-correct';
    } else {
      span.className = 'char-wrong';
    }
  });
}

function updateTimerDisplay() {
  const m = String(Math.floor(modeA.timerSec / 60)).padStart(2, '0');
  const s = String(modeA.timerSec % 60).padStart(2, '0');
  const el = document.getElementById('timer-a');
  el.textContent = m + ':' + s;
  el.classList.toggle('warning', modeA.timerSec <= 10);
}

function updateProgress() {
  const total = modeA.sentences.length;
  const para = Math.floor(modeA.idx / 3) + 1;
  const sent = (modeA.idx % 3) + 1;
  document.getElementById('progress-info').textContent =
    `문단 ${para}/3  문장 ${sent}/3  (전체 ${modeA.idx + 1}/${total})`;
}

function calcCpm(liveChars = 0) {
  if (!modeA.startTime) return 0;
  const elapsedMin = (Date.now() - modeA.startTime) / 60000;
  if (elapsedMin < 0.01) return 0;
  return Math.round(((modeA.correctChars + liveChars) * 2) / elapsedMin);
}

/* =====================================================
   모드 A — 게임 흐름
===================================================== */
function startModeA() {
  modeA.sentences    = getFlatSentences(currentLang);
  modeA.idx          = 0;
  modeA.state        = 'playing';
  modeA.timerSec     = modeA.selectedTime;
  modeA.correctChars = 0;
  modeA.startTime    = Date.now();

  document.getElementById('result-a').classList.remove('active');
  document.getElementById('stat-cpm').textContent = '0';
  document.getElementById('btn-start-a').textContent = '재시작';
  document.getElementById('btn-stop-a').style.display = 'inline-block';

  lockControls();

  renderSentence(modeA.sentences[0]);
  updatePreview();
  updateProgress();
  updateTimerDisplay();

  const input = document.getElementById('typing-input-a');
  input.value = '';
  input.disabled = false;
  input.placeholder = '타이핑을 시작하세요...';
  input.focus();

  input.addEventListener('compositionstart', onCompositionStart);
  input.addEventListener('compositionend',   onCompositionEnd);
  input.addEventListener('input',            onInputA);

  clearInterval(modeA.intervalId);
  modeA.intervalId = setInterval(tickTimer, 1000);
}

function updatePreview() {
  const next = modeA.sentences[modeA.idx + 1];
  const previewEl = document.getElementById('sentence-preview');
  previewEl.textContent = next || '(마지막 문장입니다)';
  previewEl.classList.toggle('hidden', !modeA.previewOn);
  document.getElementById('sentence-current').classList.toggle('no-preview', !modeA.previewOn);
}

function togglePreview() {
  modeA.previewOn = !modeA.previewOn;
  const btn = document.getElementById('btn-preview');
  btn.classList.toggle('active', modeA.previewOn);
  updatePreview();
}

function tickTimer() {
  modeA.timerSec--;
  updateTimerDisplay();
  document.getElementById('stat-cpm').textContent = calcCpm();
  if (modeA.timerSec <= 0) endModeA();
}

function onCompositionStart() { modeA.composing = true; }
function onCompositionEnd(e) {
  modeA.composing = false;
  onInputA(e);
}

function onInputA(e) {
  if (modeA.composing) return;
  const val = e.target.value;
  updateFeedback(val);

  const sentence = modeA.sentences[modeA.idx];

  // A-1: 매 키입력마다 현재 문장의 연속 정타 수를 포함해 타수 즉시 갱신
  let liveChars = 0;
  for (let i = 0; i < val.length; i++) {
    if (val[i] === sentence[i]) liveChars++;
    else break;
  }
  document.getElementById('stat-cpm').textContent = calcCpm(liveChars);

  if (val === sentence) {
    modeA.correctChars += sentence.length;
    document.getElementById('stat-cpm').textContent = calcCpm();
    modeA.idx++;

    if (modeA.idx >= modeA.sentences.length) {
      endModeA();
      return;
    }

    e.target.value = '';
    renderSentence(modeA.sentences[modeA.idx]);
    updatePreview();
    updateProgress();
  }
}

function stopModeA() {
  endModeA();
}

function endModeA() {
  clearInterval(modeA.intervalId);
  modeA.state = 'done';

  const elapsedSec = modeA.startTime
    ? Math.round((Date.now() - modeA.startTime) / 1000)
    : modeA.selectedTime;

  const input = document.getElementById('typing-input-a');
  input.disabled = true;
  input.value = '';
  input.removeEventListener('compositionstart', onCompositionStart);
  input.removeEventListener('compositionend',   onCompositionEnd);
  input.removeEventListener('input',            onInputA);

  document.getElementById('btn-stop-a').style.display = 'none';
  document.getElementById('btn-start-a').textContent = '다시 시작';

  unlockControls();

  const cpm = calcCpm();
  document.getElementById('result-cpm-a').textContent = cpm;
  document.getElementById('result-sub-a').textContent =
    `완료 문장 ${modeA.idx} / ${modeA.sentences.length}개`;
  document.getElementById('result-a').classList.add('active');
  document.getElementById('progress-info').textContent = '';

  _postGame('a', cpm, elapsedSec, 'ranking-notice-a', 'ranking-a');
}

function restartModeA() {
  startModeA();
}

/* =====================================================
   단어 낙하 게임 — 상수 및 상태
===================================================== */
const FALL_AREA_H  = 380;
const WORD_H       = 34;
const BASE_SPEED   = 0.6;
const SPAWN_MS     = 1800;
const MAX_WORDS    = 6;
const MAX_HEARTS   = 5;

let modeB = {
  state:     'idle',
  words:     [],
  hearts:    MAX_HEARTS,
  score:     0,
  cleared:   0,
  rafId:     null,
  spawnId:   null,
  elapsed:   0,
  tickCount: 0,
  pool:      [],
  areaH:     FALL_AREA_H,
};

/* =====================================================
   모드 B — 헬퍼
===================================================== */
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function renderHearts() {
  const full  = '❤️'.repeat(modeB.hearts);
  const empty = '🖤'.repeat(MAX_HEARTS - modeB.hearts);
  document.getElementById('hearts-display').textContent = full + empty;
}

function currentSpeed() {
  return BASE_SPEED + Math.floor(modeB.score / 100) * 0.15;
}

function currentSpawnMs() {
  return Math.max(600, SPAWN_MS - Math.floor(modeB.score / 100) * 150);
}

/* =====================================================
   모드 B — 단어 생성
===================================================== */
function spawnWord() {
  if (modeB.state !== 'playing') return;
  if (modeB.words.length >= MAX_WORDS) return;

  if (modeB.pool.length === 0) {
    modeB.pool = shuffleArray(WORDS[currentLang]);
  }

  const active = new Set(modeB.words.map(w => w.text));
  let text = modeB.pool.find(w => !active.has(w));
  if (!text) text = modeB.pool[0];
  modeB.pool = modeB.pool.filter(w => w !== text);

  const area  = document.getElementById('fall-area');
  const areaW = area.clientWidth;
  const el    = document.createElement('div');
  el.className   = 'falling-word';
  el.textContent = text;
  area.appendChild(el);

  const wordW = el.offsetWidth;
  const x = Math.floor(Math.random() * Math.max(1, areaW - wordW - 16)) + 8;
  const y = -WORD_H;

  el.style.left = x + 'px';
  el.style.top  = y + 'px';

  modeB.words.push({ el, x, y, text, speed: currentSpeed() });
}

/* =====================================================
   모드 B — 게임 루프 (rAF)
===================================================== */
function gameLoop() {
  if (modeB.state !== 'playing') return;

  modeB.tickCount++;
  if (modeB.tickCount % 60 === 0) modeB.elapsed++;

  const toRemove = [];

  modeB.words.forEach(w => {
    w.y += w.speed;
    w.el.style.top = w.y + 'px';

    if (w.y + WORD_H >= modeB.areaH) {
      toRemove.push(w);
      w.el.remove();
      modeB.hearts--;
      renderHearts();

      if (modeB.hearts <= 0) {
        endModeB();
        return;
      }
    }
  });

  modeB.words = modeB.words.filter(w => !toRemove.includes(w));

  if (modeB.state === 'playing') {
    modeB.rafId = requestAnimationFrame(gameLoop);
  }
}

/* =====================================================
   모드 B — 입력 처리
===================================================== */
function onInputB(e) {
  const val = e.target.value.trim();
  if (!val) return;

  modeB.words.forEach(w => {
    w.el.classList.toggle('matched', w.text.startsWith(val));
  });

  const match = modeB.words.find(w => w.text === val);
  if (match) {
    match.el.remove();
    modeB.words = modeB.words.filter(w => w !== match);
    modeB.score   += match.text.length * 10;
    modeB.cleared += 1;
    document.getElementById('stat-score').textContent = modeB.score;
    e.target.value = '';
    modeB.words.forEach(w => w.el.classList.remove('matched'));
  }
}

/* =====================================================
   모드 B — 게임 흐름
===================================================== */
function startModeB() {
  modeB.state    = 'playing';
  modeB.words    = [];
  modeB.hearts   = MAX_HEARTS;
  modeB.score    = 0;
  modeB.cleared  = 0;
  modeB.elapsed  = 0;
  modeB.tickCount = 0;
  modeB.pool     = shuffleArray(WORDS[currentLang]);
  modeB.areaH    = document.getElementById('fall-area').clientHeight || FALL_AREA_H;

  document.getElementById('stat-score').textContent = '0';
  document.getElementById('gameover-overlay').classList.remove('active');
  document.getElementById('fall-placeholder').style.display = 'none';
  document.getElementById('ranking-section-b').style.display = 'none';
  renderHearts();

  document.querySelectorAll('.falling-word').forEach(el => el.remove());

  document.getElementById('btn-start-b').textContent = '재시작';
  document.getElementById('btn-stop-b').style.display = 'inline-block';

  lockControls();

  const input = document.getElementById('typing-input-b');
  input.value = '';
  input.disabled = false;
  input.focus();
  input.addEventListener('input', onInputB);

  spawnWord();
  scheduleSpawn();

  cancelAnimationFrame(modeB.rafId);
  modeB.rafId = requestAnimationFrame(gameLoop);
}

function stopModeB() {
  endModeB();
}

function endModeB() {
  modeB.state = 'done';

  cancelAnimationFrame(modeB.rafId);
  clearTimeout(modeB.spawnId);

  const input = document.getElementById('typing-input-b');
  input.disabled = true;
  input.value = '';
  input.removeEventListener('input', onInputB);

  document.getElementById('btn-stop-b').style.display = 'none';
  document.getElementById('btn-start-b').textContent = '다시 시작';

  unlockControls();

  document.getElementById('go-score').textContent = modeB.score;
  document.getElementById('go-words').textContent = `처리한 단어: ${modeB.cleared}개`;
  document.getElementById('gameover-overlay').classList.add('active');
  document.getElementById('ranking-section-b').style.display = 'block';

  _postGame('b', modeB.score, null, 'ranking-notice-b', 'ranking-b');
}

function scheduleSpawn() {
  clearInterval(modeB.spawnId);
  if (modeB.state !== 'playing') return;
  modeB.spawnId = setTimeout(() => {
    spawnWord();
    scheduleSpawn();
  }, currentSpawnMs());
}

function restartModeB() {
  startModeB();
}

/* =====================================================
   점수 저장 + 순위표 — 공통 헬퍼
===================================================== */
async function _postGame(mode, score, durationSec, noticeId, tableId) {
  const user      = getCurrentUser();
  const noticeEl  = document.getElementById(noticeId);
  const tableEl   = document.getElementById(tableId);

  // 순위표 로딩 표시
  if (tableEl) tableEl.innerHTML = '<p class="ranking-loading">순위 불러오는 중...</p>';
  if (noticeEl) noticeEl.style.display = 'none';

  // 로그인 상태면 점수 저장
  if (user) {
    try { await apiSaveScore(mode, currentLang, score, durationSec); } catch (_) {}
  } else {
    if (noticeEl) {
      noticeEl.textContent = '로그인하면 순위에 등록됩니다.';
      noticeEl.style.display = 'block';
    }
  }

  // 순위표 불러오기
  try {
    const data = await apiGetRanking(mode, currentLang);
    _renderRanking(tableEl, data.ranking, user ? user.username : null);
  } catch (_) {
    if (tableEl) tableEl.innerHTML = '';
  }
}

function _renderRanking(container, rows, myUsername) {
  if (!container) return;
  if (!rows || rows.length === 0) {
    container.innerHTML = '<p class="ranking-empty">아직 기록이 없습니다.</p>';
    return;
  }
  const items = rows.map((r, i) => {
    const mine = myUsername && r.username === myUsername ? ' ranking-mine' : '';
    return `<tr class="${mine}">
      <td class="rank-num">${i + 1}</td>
      <td class="rank-user">${r.username}</td>
      <td class="rank-score">${r.score}</td>
    </tr>`;
  }).join('');
  container.innerHTML =
    `<table class="ranking-table">
      <thead><tr><th>#</th><th>플레이어</th><th>점수</th></tr></thead>
      <tbody>${items}</tbody>
    </table>`;
}

/* =====================================================
   페이지 초기화
===================================================== */
(function init() {
  updateTimerDisplay();
})();
