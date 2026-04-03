# Requirement — Typing Game

## 1. 프로젝트 목표

웹 기반 타이핑 게임 (한국어/영어 지원).
- **Phase 1**: 단일 HTML 파일로 완성된 MVP ✅
- **Phase 2+**: Frontend / Backend 분리 구조로 전환하여 로그인·랭킹·DB 기능 추가

---

## 2. 게임 모드

| 모드 | 이름 | 설명 |
|------|------|------|
| A | 타자 연습 | 문단/문장 단위로 타이핑하는 클래식 연습 모드 |
| B | 타자 게임 | 단어가 위에서 아래로 떨어지는 아케이드 게임 모드 |

---

## 3. 개발 단계 로드맵

### Phase 1 — 핵심 기능 (MVP)
> 목표: 게임이 돌아가는 최소 기능 구현. 스타일보다 동작 우선.
> **구현 방식**: 컨텍스트 절약을 위해 4 Steps으로 분할. 각 Step 완료 후 검증 → 다음 Step 진행.

#### Step 1 — 뼈대 UI + 화면 라우팅 (~150줄)
- [ ] `index.html` 기본 구조 (HTML + CSS 변수 + JS 섹션)
- [ ] 다크 기본 테마 (CSS 변수로 색상 정의)
- [ ] 상단 컨트롤: 언어 선택 버튼(한/영/혼합), 모드 선택 버튼(타자연습/타자게임)
- [ ] 모드 A / 모드 B DOM 구조 (로직 없음)
- [ ] `showModeA()`, `showModeB()` 화면 전환 함수

> **검증**: 버튼 클릭 시 화면이 전환되는가

#### Step 2 — 모드 A 타자 연습 동작 (+~150줄)
- [ ] 문장 데이터 JS 배열 (한/영/혼합 각 3문단 × 3문장, 스토리형)
- [ ] 문장 렌더링 + 글자 단위 색상 피드백 (초록/빨강/커서)
- [ ] 문장 완료 감지 → 다음 문장 자동 이동
- [ ] 타이머 (1분 고정) → 종료 시 결과 텍스트 표시
- [ ] 재시작 버튼

> **검증**: 9문장 완주 또는 1분 후 결과가 표시되는가

#### Step 3 — 모드 B 타자 게임 동작 (+~150줄)
- [ ] 단어 데이터 JS 배열 (한/영/혼합 각 20~30개)
- [ ] 단어 낙하 애니메이션 (`CSS transform` + `setInterval`)
- [ ] 입력 일치 시 해당 단어 즉시 제거
- [ ] 바닥 도달 시 하트 1개 감소 (기본 5개) → 0개 시 게임오버 표시
- [ ] 점수: 단어 글자 수 기반 획득
- [ ] 재시작 버튼

> **검증**: 단어가 떨어지고, 치면 사라지고, 못 치면 하트가 감소하는가

#### Step 4 — 통합 마무리 (+~100줄)
- [ ] 언어 선택 → 모드 A/B 데이터 전환 연결
- [ ] 모드 A 타이머 선택 버튼 활성화 (30초/1분/2분/3분), 게임 중 비활성화
- [ ] 모드 A 타수/분 기초 계산 및 결과 화면 표시
- [ ] 모드 B 최종 점수 + 제거 단어 수 결과 화면
- [ ] 전체 플로우 검증 및 버그 수정

> **검증**: 언어 전환 → 각 모드 플레이 → 결과 → 재시작 전체 흐름

---

### Phase 2 — 구조 전환 + Core Features
> 목표: Frontend/Backend 분리 구조로 전환하고 로그인·DB 순위표 추가.
> **구현 방식**: 4 Steps으로 분할. 각 Step 완료 후 검증 → 다음 Step 진행.

#### Step 1 — 프로젝트 구조 분리 (~100줄 변경)
- [ ] `frontend/` 디렉토리 생성, `index.html` 이동
- [ ] `frontend/css/style.css` 분리
- [ ] `frontend/js/data.js` — STORIES, WORDS 배열 분리
- [ ] `frontend/js/game.js` — 게임 로직 분리
- [ ] `frontend/js/api.js` — 빈 API 함수 틀 작성 (fetch 준비)
- [ ] `frontend/js/auth.js` — 로그인 UI 틀 작성

> **검증**: 파일 분리 후 게임 동작이 Phase 1과 동일한가

#### Step 2 — 백엔드 기반 구축
- [ ] `requirements.txt` 작성 (Flask, flask-cors, bcrypt)
- [ ] `backend/database.py` — SQLite 연결, users/scores 테이블 생성
- [ ] `backend/models.py` — User/Score CRUD 쿼리 함수
- [ ] `backend/app.py` — Flask 앱 생성, frontend 정적 파일 서빙
- [ ] `python app.py` 실행 시 `http://localhost:5000` 에서 게임 접근 가능

> **검증**: 서버 실행 후 브라우저에서 게임이 정상 표시되는가

#### Step 3 — 인증 API + 로그인 UI
- [ ] `backend/routes/auth.py` — POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me
- [ ] `frontend/js/api.js` — apiLogin(), apiRegister(), apiLogout(), apiGetMe() 구현
- [ ] `frontend/js/auth.js` — 로그인/회원가입 모달 UI
- [ ] 헤더에 로그인 상태 표시 (로그인 시 사용자명 + 로그아웃 버튼)
- [ ] 비로그인 상태에서도 게임 플레이 가능 (점수 저장만 불가)

> **검증**: 회원가입 → 로그인 → 사용자명 표시 → 로그아웃 흐름

#### Step 4 — 점수 저장 + DB 순위표
- [ ] `backend/routes/scores.py` — POST /api/scores, GET /api/scores/ranking
- [ ] `frontend/js/api.js` — apiSaveScore(), apiGetRanking() 구현
- [ ] 게임 종료 시 로그인 상태면 자동 점수 저장
- [ ] 결과 화면에 DB 기반 순위표 표시 (상위 10개, 내 기록 하이라이트)
- [ ] 비로그인 종료 시 "로그인하면 순위에 등록됩니다" 안내

> **검증**: 플레이 → 종료 → DB 저장 → 순위표에 내 기록 표시

#### Step 5 — GCP 배포 + CI/CD 자동화

> **목표**: 로컬에서만 실행되던 앱을 인터넷에 공개하고, 코드 push 시 자동 배포되도록 한다.

##### 아키텍처 선택 근거

| 옵션 | 장점 | 단점 | 결론 |
|------|------|------|------|
| Compute Engine (VM) | SQLite 그대로 사용 | VM 직접 관리, 수작업 배포 | ❌ |
| App Engine Standard | 배포 간단 | SQLite 비지속성 (재시작 시 데이터 소실) | ❌ |
| **Cloud Run + Cloud SQL** | 완전 관리형, 스케일 to zero, HTTPS 자동, CI/CD 연동 용이 | DB 마이그레이션 필요 | ✅ **채택** |

##### 최종 배포 아키텍처

```
GitHub (main push)
  │
  ▼ GitHub Actions
Cloud Build (이미지 빌드 & push)
  │
  ▼
Artifact Registry (Docker 이미지 저장)
  │
  ▼
Cloud Run (Flask 서버)            ← HTTPS 자동 (*.run.app)
  │  psycopg2 / SQLAlchemy
  ▼
Cloud SQL (PostgreSQL)            ← DB 데이터 영구 보존
  │
  └── Secret Manager (DB 비밀번호, SECRET_KEY)
```

##### 수작업 필요 항목 (1회성 초기 설정)

> 아래 항목은 GCP 콘솔 또는 `gcloud` CLI로 직접 수행해야 한다.
> Claude가 자동화할 수 없는 권한/결제/계정 작업이다.

| # | 작업 | 방법 | 예상 소요 |
|---|------|------|-----------|
| 1 | GCP 프로젝트 생성 | GCP Console → 새 프로젝트 | 2분 |
| 2 | 결제 계정 연결 | Console → 결제 | 5분 |
| 3 | API 활성화 | `gcloud services enable` (스크립트 제공) | 2분 |
| 4 | Cloud SQL 인스턴스 생성 | Console 또는 `gcloud sql instances create` | 5분 |
| 5 | DB/사용자 생성 | `gcloud sql databases/users create` | 2분 |
| 6 | Secret Manager 시크릿 등록 | `gcloud secrets create` | 3분 |
| 7 | Cloud Run 서비스 계정 권한 설정 | IAM → 역할 바인딩 | 3분 |
| 8 | GitHub → Cloud Build 연결 | Cloud Build Console → 트리거 | 5분 |
| 9 | GitHub Secrets 등록 | GitHub → Settings → Secrets | 2분 |

##### 코드 변경 항목 (Claude가 구현)

- [ ] `backend/database.py` — SQLite → PostgreSQL 전환 (`psycopg2`, 환경변수로 연결)
- [ ] `backend/models.py` — PostgreSQL 문법 호환 (`%s` 플레이스홀더)
- [ ] `requirements.txt` — `psycopg2-binary`, `gunicorn` 추가
- [ ] `Dockerfile` — 컨테이너 이미지 정의
- [ ] `.github/workflows/deploy.yml` — GitHub Actions CI/CD 파이프라인
- [ ] `cloudbuild.yaml` — Cloud Build 설정 (대안)
- [ ] `.env.example` — 환경변수 템플릿 (`.env`는 gitignore)
- [ ] `backend/app.py` — 환경변수 기반 설정, 로컬/운영 분기

##### 환경변수 목록

| 변수 | 설명 | 로컬 값 | 운영 값 |
|------|------|---------|---------|
| `ENV` | 실행 환경 | `development` | `production` |
| `SECRET_KEY` | Flask 세션 키 | 임의 문자열 | Secret Manager |
| `DATABASE_URL` | DB 연결 문자열 | `sqlite:///data/typing_game.db` | `postgresql://...` |
| `GCP_PROJECT_ID` | GCP 프로젝트 ID | — | 실제 프로젝트 ID |
| `CLOUD_SQL_INSTANCE` | Cloud SQL 연결명 | — | `project:region:instance` |

##### 비용 추산 (소규모 게임 기준)

| 서비스 | 무료 한도 | 초과 시 |
|--------|-----------|---------|
| Cloud Run | 월 200만 요청, 360k vCPU-초 | $0.00002400/vCPU-초 |
| Cloud SQL (db-f1-micro) | 없음 | ~$10/월 |
| Artifact Registry | 0.5GB 무료 | $0.10/GB |
| **예상 월 비용** | | **$10~15/월** (Cloud SQL 주도) |

> Cloud SQL을 끄고 싶을 때: 인스턴스를 중지하면 스토리지 비용($0.17/GB)만 과금됨.

> **검증**: `git push` → GitHub Actions 실행 → Cloud Run 자동 배포 → 공개 URL 접속

---

**[Phase 2 — 게임 기능 고도화]** (구조 전환 완료 후 추가)

**[모드 A — 타자 연습]**
- [ ] 속도 지표 4단계 표시
  - 실시간 타수/분: 정확히 완성된 단어만 반영, 갱신 시 flash 애니메이션
  - 문장 평균: 문장 완료 시 파란색으로 표시
  - 문단 평균: 문단 완료 시 보라색으로 표시
  - 최종 평균: 게임 종료 시 초록색으로 표시
- [ ] 결과 화면: 애니메이션 카드로 최종 타수/분 표시

**[모드 B — 타자 게임]**
- [ ] 하트 UI: 하트 감소 시 시각적 피드백 (흔들림 또는 깜빡임)
- [ ] 게임 종료 버튼 (모드 A와 동일 방식)

---

### Phase 3 — 폴리싱 (Polish)
> 목표: 시각적 완성도와 몰입감 향상. 세부 UX 다듬기.

**[공통]**
- [ ] 전체 다크 테마 디자인 완성 (배경, 폰트, 색상 체계 통일)
- [ ] 모드 전환 애니메이션 (페이드 인/아웃)
- [ ] 언어 전환 시 부드러운 UI 전환

**[모드 A — 타자 연습]**
- [ ] 커서 위치 블록/밑줄 스타일 애니메이션
- [ ] 문장 전환 시 슬라이드 애니메이션
- [ ] 문단/문장 평균 팝업 표시 (완료 시 잠깐 표시 후 사라짐)
- [ ] 결과 카드 등장 애니메이션 강화

**[모드 B — 타자 게임]**
- [ ] 단어 제거 시 파티클/폭발 이펙트
- [ ] 단어 바닥 도달 시 화면 흔들림(shake) 효과
- [ ] 배경 시각 효과 (별 흐름, 격자 등 — 게임 분위기 강화)
- [ ] 연속 성공 콤보 시스템 및 콤보 표시 UI

---

## 4. 공통 — 언어 선택

- **한국어 / 영어 / 혼합** 3가지
- 혼합: 한국어 문장 안에 영어 단어/표현이 자연스럽게 섞임
- 게임 시작 전 버튼 선택, 게임 중 변경 불가

---

## 5. 모드 A — 타자 연습 상세 스펙

### 5-1. 구성
- 문단 3개 × 문장 3개 = 총 9문장
- 한 화면: 현재 문장(색상 피드백) + 구분선 + 다음 문장(미리보기)

### 5-2. 글자 색상 피드백

| 상태 | 색상 |
|------|------|
| 맞은 글자 | 초록 |
| 틀린 글자 | 빨강 |
| 현재 커서 위치 | 밑줄 또는 블록 커서 |
| 미입력 | 기본 색 |

### 5-3. 속도 측정 (타수/분)

**계산식**: `올바르게 완성된 글자 수 × 2(자모 환산) / 경과 분`

| 지표 | 갱신 조건 | 색상 |
|------|-----------|------|
| 실시간 속도 | 단어 정확 완성 시만 갱신 + flash 애니메이션 | 기본 |
| 문장 평균 | 문장 완료 시 | 파란색 |
| 문단 평균 | 문단 완료 시 | 보라색 |
| 최종 평균 | 게임 종료 시 | 초록색 |

### 5-4. 제한 시간
- 30초 / 1분(기본) / 2분 / 3분 버튼 선택
- 게임 중 비활성화

### 5-5. 게임 제어 버튼

| 버튼 | 표시 조건 | 스타일 |
|------|-----------|--------|
| 재시작 | 게임 시작 후 항상 | 기본 |
| 게임 종료 | 게임 진행 중 | 빨간 테두리 |

- 게임 종료 클릭 → 타이머 정지 → `endGame()` 실행
- 종료 후: "게임 종료" 버튼 숨김, "다시 시작"만 표시

### 5-6. 결과 화면
- 애니메이션 카드로 최종 타수/분 표시
- 순위표: localStorage, 상위 10개, 현재 기록 초록 하이라이트

---

## 6. 모드 B — 타자 게임 상세 스펙

### 6-1. 기본 규칙
- 단어가 위에서 아래로 낙하
- 정확한 입력 시 해당 단어 즉시 제거
- 바닥 도달 시 하트 1개 감소
- 하트 0개 → 게임 오버

### 6-2. 하트 시스템
- 기본 5개
- 감소 시 시각적 피드백

### 6-3. 난이도 자동 상승 (Phase 2~)
- 경과 시간에 따라 낙하 속도 증가
- 동시 출현 단어 수 증가

### 6-4. 점수
- 단어 제거 시: 글자 수 × 배율
- 게임 오버 시 최종 점수 + 제거 단어 수 표시
- 순위표: localStorage, 상위 10개

---

## 7. 문장/단어 데이터

### 타자 연습용 (스토리 문장)
- 한국어: 한국을 배경으로 한 이야기 (3문단 × 3문장)
- 영어: Fantasy world short story (3문단 × 3문장)
- 혼합: 한국어 문장 안에 영어 표현이 섞인 이야기

### 타자 게임용 (단어 목록)
- 한국어: 명사/동사/형용사 단어 목록
- 영어: Common English words (다양한 길이)
- 혼합: 한국어 + 영어 단어 랜덤 혼합

> 모든 데이터는 `index.html` 내부 JS 배열로 정의

---

## 8. 화면 구성 (모드 A)

```
[ 타이핑 게임 ]    [한국어] [영어] [혼합]    [타자연습] [타자게임]

  [30초] [1분●] [2분] [3분]          남은 시간: 00:58

  ┌────────────────────────────────────────────┐
  │  사과는 빨간색 과일이고, apple은 영어입니다.  │  ← 현재 문장 (색상 피드백)
  ├────────────────────────────────────────────┤
  │  다음 문장이 여기에 미리 표시됩니다.          │  ← 다음 문장 (어두운 색)
  └────────────────────────────────────────────┘

  [ 입력창 ]

  실시간: 320타/분   문장평균: 310(파랑)   문단평균: 305(보라)

  [재시작]  [게임 종료 🔴]
```

---

## 9. 화면 구성 (모드 B)

```
[ 타자 게임 ]     [한국어] [영어] [혼합]

  점수: 1240    하트: ❤️❤️❤️❤️❤️

  ┌────────────────────────────────────┐
  │         apple                      │
  │                  바나나             │
  │    cloud                           │
  │                       기차          │
  └────────────────────────────────────┘

  [ 입력창 ]

  [재시작]  [게임 종료 🔴]
```

---

## 10. 아키텍처 구조

### 로컬 개발 (Phase 2 Step 1~4)

```
브라우저 (Frontend)
  │  fetch() + credentials: 'include'
  ▼
Flask 서버 (Backend) — localhost:5001
  ├── /api/auth/*     ← 인증 처리
  ├── /api/scores/*   ← 점수 저장·조회
  └── /frontend/*     ← 정적 파일 서빙 (HTML/CSS/JS)
        │
        ▼
  SQLite DB (data/typing_game.db)
  ├── users   (id, username, password_hash, created_at)
  └── scores  (id, user_id, mode, lang, score, duration_sec, created_at)
```

### 운영 배포 (Phase 2 Step 5)

```
브라우저
  │  HTTPS (자동)
  ▼
Cloud Run (Flask + Gunicorn)       ← *.run.app 공개 URL
  │  psycopg2
  ▼
Cloud SQL (PostgreSQL)             ← 데이터 영구 보존
  │
  └── Secret Manager               ← SECRET_KEY, DB 비밀번호
```

### Frontend ↔ Backend 연동 원칙
- 모든 API 호출은 `api.js`에 함수로 캡슐화 — game.js는 직접 fetch 금지
- 인증: Flask 세션 쿠키 방식 (`credentials: 'include'`)
- 에러 처리: API 응답 `{"error": "메시지"}` 형식 통일
- 비로그인 게임 플레이 허용 — 점수 저장만 로그인 필요

---

## 11. 비기능 요구사항

- Frontend: 빌드 도구 없음, 순수 HTML/CSS/JS
- Backend: Python 3.9+, Flask, SQLite (로컬) / PostgreSQL (운영)
- 외부 라이브러리 최소화 (Frontend CDN 허용, Backend pip만 사용)
- 비밀번호 bcrypt 해싱 필수 — 평문 저장 금지
- 최신 크롬/파이어폭스/사파리 지원
- 데스크톱 우선, 모바일은 선택사항
- 운영 환경: HTTPS 필수, 환경변수로 시크릿 관리

---

## 변경 이력

| 날짜 | 내용 |
|------|------|
| 2026-04-01 | 초안 작성 |
| 2026-04-01 | 상세 요구사항 반영 — 2모드, 언어선택, 속도측정, 순위표, 하트시스템 |
| 2026-04-01 | 개발 3단계 로드맵 추가 (Phase 1 MVP → Phase 2 Core → Phase 3 Polish) |
| 2026-04-02 | Phase 1을 4 Steps으로 분할 — 컨텍스트 절약형 구현 전략 반영 |
| 2026-04-02 | 도구·스킬 활용 가이드 추가 — Plan/TodoWrite/simplify/Explore/WebSearch 적용 기준 |
| 2026-04-02 | Phase 1 MVP 구현 완료 — Step 1~4 (index.html 1148줄) |
| 2026-04-02 | Phase 2 아키텍처 전환 설계 — Frontend/Backend 분리, Python Flask, SQLite, 로그인·DB 순위표 |
| 2026-04-03 | Phase 2 Step 5 추가 — GCP Cloud Run + Cloud SQL 배포, GitHub Actions CI/CD |
