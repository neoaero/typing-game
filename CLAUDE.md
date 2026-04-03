# CLAUDE.md — Typing Game

This file provides guidance to Claude Code when working on this project.

---

## 프로젝트 개요

웹 기반 타이핑 게임.

| 구분 | Phase 1 (완료) | Phase 2 Step 1~4 (완료) | Phase 2 Step 5 (목표) |
|------|---------------|------------------------|-----------------------|
| 구조 | 단일 `index.html` | frontend / backend 파일 분리 | Docker 컨테이너화 |
| 인증 | 없음 (게스트) | 로그인/회원가입 | 동일 |
| 순위표 | localStorage | Python 백엔드 + SQLite DB | Cloud SQL (PostgreSQL) |
| 실행 | 파일 직접 열기 | 로컬 서버 (`python app.py`) | Cloud Run (GCP) |
| 배포 | 없음 | 없음 | GitHub Actions 자동 배포 |

---

## 파일 구조

### 현재 (Phase 2 Step 1~4 완료)

```
TypingGame/
├── CLAUDE.md
├── requirement.md
├── app.py                     # 서버 진입점 (python app.py)
├── requirements.txt           # Python 패키지
│
├── frontend/                  # 정적 파일 (Flask가 서빙)
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── data.js            # STORIES, WORDS 데이터
│       ├── game.js            # 게임 로직 (모드 A/B)
│       ├── api.js             # 백엔드 API 호출 전담
│       └── auth.js            # 로그인/회원가입 UI
│
├── backend/
│   ├── app.py                 # Flask 앱, Blueprint 등록
│   ├── database.py            # DB 연결, 테이블 초기화
│   ├── models.py              # CRUD 쿼리 함수
│   └── routes/
│       ├── auth.py            # /api/auth/*
│       └── scores.py          # /api/scores/*
│
└── data/
    └── typing_game.db         # SQLite (로컬 전용)
```

### 목표 (Phase 2 Step 5 추가 후)

```
TypingGame/
├── (기존 파일 유지)
├── Dockerfile                 # 컨테이너 이미지 정의
├── .env.example               # 환경변수 템플릿
├── .gcloudignore
├── cloudbuild.yaml            # Cloud Build 설정
│
└── .github/
    └── workflows/
        └── deploy.yml         # GitHub Actions CI/CD
```

---

## 기술 스택

### Frontend
- HTML / CSS / JavaScript (vanilla, 프레임워크 없음)
- API 통신: `fetch()` (CDN 불필요)
- 인증 상태: `sessionStorage` (탭 단위 유지)

### Backend
- **Python 3.9+**
- **Flask** — 경량 웹 프레임워크
- **Gunicorn** — 운영용 WSGI 서버 (로컬은 Flask dev server)
- **SQLite** (로컬) / **PostgreSQL** (운영, Cloud SQL)
- **bcrypt** — 비밀번호 해싱

### DB
- 로컬: `data/typing_game.db` (SQLite)
- 운영: Cloud SQL PostgreSQL — `DATABASE_URL` 환경변수로 전환
- ORM 없음 — 직접 쿼리 (`sqlite3` / `psycopg2`)

### 인프라 (Phase 2 Step 5)
- **Cloud Run** — 컨테이너 서버리스, HTTPS 자동
- **Cloud SQL** — PostgreSQL 완전 관리형 DB
- **Artifact Registry** — Docker 이미지 저장소
- **Secret Manager** — SECRET_KEY, DB 비밀번호 보관
- **GitHub Actions** — push 시 자동 빌드·배포

---

## API 설계

### 인증

| 메서드 | 경로 | 설명 | 요청 Body |
|--------|------|------|-----------|
| POST | `/api/auth/register` | 회원가입 | `{username, password}` |
| POST | `/api/auth/login` | 로그인 | `{username, password}` |
| POST | `/api/auth/logout` | 로그아웃 | — |
| GET  | `/api/auth/me` | 현재 로그인 사용자 | — |

### 점수

| 메서드 | 경로 | 설명 | 요청 Body / 파라미터 |
|--------|------|------|----------------------|
| POST | `/api/scores` | 점수 저장 (로그인 필요) | `{mode, lang, score, duration_sec}` |
| GET  | `/api/scores/ranking` | 순위표 조회 | `?mode=a&lang=ko&limit=10` |

> 모든 응답은 JSON. 오류 시 `{"error": "메시지"}` 반환.

---

## DB 스키마

```sql
-- 사용자
CREATE TABLE users (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    username     TEXT    NOT NULL UNIQUE,
    password_hash TEXT   NOT NULL,
    created_at   TEXT    DEFAULT (datetime('now'))
);

-- 점수 기록
CREATE TABLE scores (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id),
    mode         TEXT    NOT NULL,  -- 'a' (타자연습) | 'b' (타자게임)
    lang         TEXT    NOT NULL,  -- 'ko' | 'en' | 'mix'
    score        INTEGER NOT NULL,  -- 모드A: 타수/분, 모드B: 점수
    duration_sec INTEGER,           -- 모드A: 경과 시간(초)
    created_at   TEXT    DEFAULT (datetime('now'))
);
```

---

## Frontend ↔ Backend 연동 규칙

### api.js 역할
모든 fetch 호출은 `api.js`에 함수로 정의한다. `game.js`와 `auth.js`는 직접 fetch를 호출하지 않는다.

```js
// api.js 예시
const API_BASE = 'http://localhost:5000';

async function apiLogin(username, password) { ... }
async function apiSaveScore(mode, lang, score, durationSec) { ... }
async function apiGetRanking(mode, lang, limit = 10) { ... }
```

### 인증 흐름
1. 로그인 성공 → Flask 서버가 세션 쿠키 발급
2. 이후 요청은 쿠키 자동 포함 (`fetch(..., { credentials: 'include' })`)
3. 비로그인 상태에서도 게임 플레이 가능 — 점수 저장만 불가

### 점수 저장 흐름
```
게임 종료
  → auth.js: 로그인 여부 확인
  → 로그인 O: api.js → POST /api/scores → DB 저장
  → 로그인 X: 결과 화면에 "로그인하면 순위에 등록됩니다" 안내
```

---

## 개발 원칙

- Frontend는 순수 HTML/CSS/JS 유지 — 빌드 도구 없음
- Backend는 Python + Flask만 사용 — Django/SQLAlchemy 등 불필요
- DB는 SQLite 단일 파일 — 별도 DB 서버 없음
- CORS: 개발 중 `flask-cors`로 허용, 배포 시 동일 origin
- 비밀번호는 반드시 bcrypt 해싱 저장 — 평문 저장 금지
- 세션은 Flask 기본 세션(쿠키 기반) 사용

---

## 구현 전략 — 컨텍스트 절약형 분할 방식

> 각 Step은 독립적으로 검증 가능하며, 이전 결과물에 누적 추가한다.
> 각 Step 완료 후 사용자 확인을 받고 다음 Step으로 진행한다.

### Phase 1 — MVP ✅ 완료 (index.html 단일 파일)

| Step | 목표 | 상태 |
|------|------|------|
| 1 | 뼈대 UI + 화면 라우팅 | ✅ 완료 |
| 2 | 모드 A 타자 연습 동작 | ✅ 완료 |
| 3 | 모드 B 타자 게임 동작 | ✅ 완료 |
| 4 | 통합 마무리 (타이머 선택, 언어 연결) | ✅ 완료 |

### Phase 2 — Core Features + 구조 전환

| Step | 목표 | 상태 |
|------|------|------|
| 1 | 파일 분리 (frontend/backend 구조) | ✅ 완료 |
| 2 | 백엔드 기반 (Flask + SQLite) | ✅ 완료 |
| 3 | 인증 API + 로그인 UI | ✅ 완료 |
| 4 | 점수 저장 + DB 순위표 | ✅ 완료 |
| 5 | GCP 배포 + CI/CD 자동화 | 🔲 진행 예정 |

### Phase 3 — Polish (별도 진행)
> requirement.md 참고. Phase 2 완료 후 별도 스텝 설계.

---

## 도구·스킬 활용 가이드

### 준비 상태

| 도구/스킬 | 종류 | 준비 상태 |
|-----------|------|-----------|
| **TodoWrite** | 내장 tool | 즉시 사용 가능 |
| **Plan subagent** | 내장 Agent | 즉시 사용 가능 |
| **Explore subagent** | 내장 Agent | 즉시 사용 가능 |
| **WebSearch / WebFetch** | 내장 tool | 즉시 사용 가능 |
| **`/simplify` skill** | 내장 skill | 즉시 사용 가능 (수동 실행) |
| **PostToolUse hook** | settings.json | ✅ 설정 완료 (`~/.claude/settings.json`) |

### 도구별 사용 기준

| 도구/스킬 | 언제 사용 | 생략 가능 조건 |
|-----------|-----------|----------------|
| **TodoWrite** | 각 Step 시작 시 체크리스트 등록, 완료 시 체크 | 없음 (항상 사용) |
| **Plan subagent** | 새 게임 로직 또는 백엔드 구조 설계 전 | 단순 연결/수정 작업 시 |
| **`/simplify` skill** | 각 Step 코드 완료 직후 | 수정이 10줄 이하인 경우 |
| **Explore subagent** | 파일 분리 후 코드 관계 추적, 버그 탐색 | 파일이 3개 이하인 경우 |
| **WebSearch** | Flask/SQLite API, 한글 IME 등 기술 이슈 | 알고 있는 패턴은 직접 작성 |

---

## Phase 2 훅 주석 규칙

코드 내 구현 예정 위치는 아래 형식으로 표시:

```js
// Phase 2: flash animation here
// Phase 2: API로 순위표 교체
// Phase 2: 로그인 후 점수 저장
// Phase 3: 파티클 이펙트
```

---

## 실행

```bash
# 로컬 개발 (Phase 2 Step 1~4)
cd TypingGame
pip install -r requirements.txt
python app.py
# → http://localhost:5001

# 환경변수 설정 (로컬 .env 파일)
cp .env.example .env
# .env 파일 편집 후 실행

# 운영 배포 (Phase 2 Step 5 이후)
# git push → GitHub Actions 자동 실행 → Cloud Run 배포
# → https://<service>-<hash>-<region>.run.app
```

## GCP 초기 설정 순서 (수작업, 1회)

> Step 5 구현 시작 전 아래를 먼저 수행해야 한다.

```bash
# 1. gcloud CLI 설치 및 로그인
gcloud auth login
gcloud config set project <PROJECT_ID>

# 2. 필요 API 활성화
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com

# 3. Artifact Registry 저장소 생성
gcloud artifacts repositories create typing-game \
  --repository-format=docker \
  --location=asia-northeast3

# 4. Cloud SQL 인스턴스 생성 (db-f1-micro = 최소 사양)
gcloud sql instances create typing-game-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=asia-northeast3

# 5. DB 및 사용자 생성
gcloud sql databases create typing_game --instance=typing-game-db
gcloud sql users create appuser \
  --instance=typing-game-db \
  --password=<안전한_비밀번호>

# 6. Secret Manager 시크릿 등록
echo -n "<안전한_SECRET_KEY>" | \
  gcloud secrets create flask-secret-key --data-file=-
echo -n "postgresql+pg8000://appuser:<비밀번호>@/<DB명>?unix_sock=/cloudsql/<INSTANCE_CONNECTION_NAME>" | \
  gcloud secrets create database-url --data-file=-

# 7. Cloud Run 서비스 계정 권한 부여
# (Step 5 구현 시 자동화 스크립트 제공)
```
