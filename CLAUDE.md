# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

A static web app suite for 김호성 선생님 (Korean history teacher), branded "Dive into HISTORY." It's deployed via GitHub Pages (`.nojekyll` present). No build system — pure vanilla HTML/CSS/JS loaded directly in the browser.

## 감사편지 트리도 별도 레포 (2026-11-05)

학교 축제용 **감사편지 트리**는 **`hoseong911/xmas`** 레포(로컬 `C:\Users\USER\Desktop\xmas`, 주소 `https://hoseong911.github.io/xmas/`)에서 만든다. 예전 `hoistory/xmas/` 폴더와 `test/xmas.test.mjs`, `shared/theme.css`의 `hi-preset-xmas`는 그 레포로 옮겼다. (2026-11-05 커밋 92c1314에서 여기 만들었다가 바로 떼어 냈다 — 지난 코드가 필요하면 그 커밋을 본다.)

- **같은 Firebase 프로젝트를 쓴다.** 컬렉션은 `xmas_letters` / `xmas_ornaments` / `xmas_teachers` / `xmas_teacher_pins` 와 `settings/xmas_config`.
- 그래서 **보안 규칙과 Cloud Function은 여기 남아 있다.** 규칙 파일은 프로젝트에 하나뿐이라 저쪽에도 두면 한쪽 배포가 다른 쪽을 덮어쓴다.
  - `firestore.rules`의 "감사편지 트리" 구역. **맨 아래 catch-all의 읽기 제외 목록에 `xmas_letters`와 `xmas_teacher_pins`가 들어 있다** — 규칙은 겹치면 OR로 합쳐지므로 거기서 빼지 않으면 위에서 닫아도 실제로는 열려 있다.
  - `functions/index.js`의 `xmasLetters`(선생님이 네 자리 번호로 자기 편지만 받아 가는 중개). 이 함수를 넣으면서 `functions/package.json` 런타임을 Node 22로 올렸다.
  - 배포: `firebase deploy --only firestore:rules --project ho0911seong-56638` / `firebase deploy --only functions:xmasLetters --project ho0911seong-56638`
- 앱이 왜 그렇게 생겼는지(데이터를 둘로 나눈 까닭 등)는 **저쪽 레포의 `CLAUDE.md`**에 있다.
- `shared/icons.js`에 그때 보탠 Lucide 아이콘 15개(send, mail, lock, user, heart 등)는 두루 쓸 만해서 여기에도 그대로 남겨 두었다.

## 2027 LMS는 별도 레포 (2026-10-25)

2027학년도 LMS는 **`hoseong911/lms2027`** 레포(로컬 `C:\Users\ho091\lms2027`, 주소 `https://hoseong911.github.io/lms2027/`)에서 만든다. 예전 `hoistory/lms2027/` 폴더와 `LMS2027*.md` 문서는 그 레포로 옮겼다.
- 같은 Firebase 프로젝트를 쓰므로 **2027 컬렉션 규칙도 이 레포의 `firestore.rules`("2027 LMS" 구역)에 있다.** 규칙 파일은 프로젝트에 하나뿐이다. 2027 작업 중 규칙을 바꾸면 여기서 배포하고 여기에도 커밋한다.
- 2026 `lms/`는 그대로다.

## Deployment

Push to `main` → GitHub Pages auto-deploys. No build step. Open any `.html` file directly in a browser to test locally.

## Architecture

### Hub structure
- `index.html` — Public-facing hub homepage (no login); reads cards/categories from Firestore and renders them. No standalone root admin — managed from `lms/admin.html`'s "아카이브" tab (2026-07-21, root `admin.html` deleted; see "루트 index.html / 아카이브 관리" below).

### Sub-apps
Each lives in its own folder with a consistent pattern:
- `<folder>/index.html` — Student view (requires student ID + name login)
- `<folder>/admin.html` — Teacher view (password-gated)

Current sub-apps (LMS 미션 체크 연결, `apps/` 하위): `blind_ryeo/`, `escape/`, `goryeo_choice/`, `j_brain/`, `j_yugyo/`, `j_interview/`, `j_science/`, `j_wartimeline/`, `s_threads/`, `sillaver/`, `samguk_goods/`, `museum/`
루트 앱 (LMS 연동이지만 미션 체크 앱 아님): `hismile/`, `survey/`, `ox/`
루트 앱 (LMS와 무관): `xmas/` (학교 축제용 감사편지 트리, 2026-11-05)

The `mission/` folder contains standalone single-file HTML pages (no sub-folder structure).

### LMS 통합 서브앱 (`lms/admin.html`의 미션 체크에서 연결되는 웹앱)
`lms/admin.html`은 자체 미션 카드(Firestore `cards` 컬렉션, `settings/lms_config`의 `mission_category` 값이 카테고리)를 관리한다. 카드에 `adminUrl`을 지정하면 (a) 미션 카드 목록에 "어드민" 버튼이 생기고 (b) 사이드바 "미션 체크" 하위에 자동으로 서브메뉴 항목이 생겨 바로 그 웹앱 어드민을 iframe으로 연다(예: `j_interview/`).

새 미션 웹앱의 `admin.html`을 만들 때 다음 패턴을 그대로 따른다(기준 예시: `j_interview/admin.html`):
- `<title>` 은 lms 자체 표기(콜론)를 따른다 — `index.html`은 "웹앱 이름", `admin.html`은 "웹앱 이름 : 관리자 모드". (아래 디자인 원칙의 일반 하이픈 형식과 다른, lms 계열 전용 컨벤션.)
- 상단 헤더는 로고/탭/로그아웃을 3열 그리드(`grid-template-columns:1fr auto 1fr`)로 배치하고 각 항목에 `grid-column`을 명시적으로 지정한다. `display:none`인 그리드 아이템은 auto-placement에서 완전히 빠지므로, 명시하지 않으면 로고·로그아웃을 숨겼을 때(임베드 시) 남은 탭이 1번 칸으로 밀려 들어가 중앙정렬이 깨진다.
- `const isEmbedded = window.self !== window.top;`로 lms 안에 iframe으로 열렸는지 판별한다. 임베드된 경우:
  - 로그인 게이트를 건너뛰고 바로 어드민 화면을 보여준다(이미 lms에 로그인돼 있으므로).
  - 자체 로고·로그아웃 버튼은 숨긴다(`body.embedded` 클래스로 제어).
  - `document.documentElement.classList.add('has-own-back')`를 반드시 추가한다 — lms가 이 마커를 보고 자기 쪽 상단의 중복된 "목록으로" 바를 자동으로 숨긴다(같은 origin이라 `frame.contentDocument`로 확인 가능).
  - 헤더 안에 자체 "목록으로" 버튼을 두고(탭과 같은 줄) 클릭 시 `window.parent.closeAppAdmin()`을 호출한다.
- 색상 팔레트는 lms/admin.html의 `:root` 토큰(`--primary:#1E3A8A`, `--accent:#2DD4BF`, `--canvas:#FAFAF9` 등)을 그대로 재사용해 lms와 통일된 톤을 유지한다.
- lms에 등록할 때 "어드민 URL"은 hoistory 루트 기준 상대경로로 입력한다(예: `j_interview/admin.html`, `../`로 시작하면 안 됨 — `lms/admin.html`의 `resolveAppUrl()`이 루트 기준으로 풀어준다).

### Shared utilities (`shared/`)
All modules are ES modules imported with a CDN-versioned Firebase path:

| File | Purpose |
|------|---------|
| `theme.css` | Design system. Apply via `<body class="hi-preset-XXX">`. Presets: `hi-preset-admin`, `hi-preset-blind`, `hi-preset-paper`, `hi-preset-mono-dark`, `hi-preset-naver`, `hi-preset-gallery`, `hi-preset-lms`. Token names use `--hi-*` prefix. |
| `auth.js` | Student roster load + ID/name verification. Call `initAuth(db)` once, then `mountLoginVerification({...})` to wire up login UI. Caches roster in localStorage for 24h. |
| `toast.js` | Three notification styles: `showToast()` (simple pill), `showRichToast()` (icon+title card), `showCelebration()` (big center popup). Also `subscribePickChannel()` for real-time teacher-pick events. |
| `profanity.js` | `containsBadWord(text)` — checks Korean/English profanity for student text submissions. |
| `textLimit.js` | Text input length limiting helpers. |

### Firebase
Single project `ho0911seong-56638`, used by all pages. The config is copy-pasted inline in each HTML file (standard for Firebase web apps).

- **Firestore**: Hub cards (`cards` collection, ordered by `order` field), categories (`settings/categories` doc, `list` array), admin sidebar links (`settings/admin_links` doc)
- **RTDB**: Student roster at `students/` path (used as SSOT for all student ID verification)

### Admin authentication
Password is hardcoded in each admin page's JS (`sessionStorage` key `admin_auth`). Not security-critical — the real data protection is Firebase security rules.

## Key patterns

**Category → card grouping**: Cards have a `category` field matching a key in the `settings/categories` list. Orphaned cards (category deleted) are shown in a warning zone in admin.

**Student login flow**: Enter 5-digit student ID → `auth.js` looks up RTDB → auto-fills name → student confirms → session begins. If roster is empty, any valid 5-digit ID passes.

**Drag-and-drop reordering** (admin hub): Uses HTML5 drag events. Drop recalculates global `order` integers for all cards across all categories in a single Firestore batch write.

**New sub-app checklist**: Copy an existing sub-app folder, update Firebase listeners, set `<body class="hi-preset-XXX">` for the right visual identity, register the admin URL in `settings/admin_links` via the admin console menu editor.

**Firestore 컬렉션 이름 규칙**: 신규 컬렉션은 반드시 `{앱이름}_{기능}` 형식의 snake_case로 짓는다. 예: `sillaver_posts`, `escape_stages`, `oxquiz_rankings`. 버전·연도·학기 번호를 이름에 절대 포함하지 않는다(`escape26_2`, `ox2606_*`, `silla_v3` 같은 패턴 금지). LMS 공통 인프라(`grade_records`, `class_lessons` 등)와 허브 설정(`cards`, `settings`)은 예외. camelCase 금지(`gradeOverrides` 같은 패턴 금지).

**제출/채점 데이터 표준 스키마 (신규 미션 앱)**: 미션 제출 데이터는 항상 Firestore에 저장한다(RTDB 아님 — `students` 로스터·토스트·간단 설정용으로만 RTDB 사용). 채점 결과는 제출 문서 자신의 필드에 저장하고(별도 경로 아님), 필드명은 `status`, 값은 `'pass' | 'fail'`(필드 없음 = 미채점)로 통일한다. 기존 6개 미션 앱 모두 이 규칙 통일 완료(interview/samguk_goods/sillaver는 이전, s_threads/goryeo_choice/blind_ryeo는 2026-07-21 이관). blind_ryeo의 `goryeo_grades` 별도 경로도 제거하고 post 문서의 `status` 필드로 통합됨. 기존 RTDB 데이터 마이그레이션이 필요하면 `tools/migrate_status_fields.html` 참고.

## 세션 시작 규칙
- 매 세션 시작 시 반드시 `git pull`을 먼저 실행한다. 사용자가 별도로 요청하지 않아도 항상 자동으로 실행한다.

## Git 규칙
- 코드 수정 후 확인 없이 바로 `git add → git commit → git push`를 자동으로 실행한다.
- push 전에 사용자 허락을 구하지 않는다.
- git 관련 작업(커밋, 푸시, 로컬 git 사용자 설정 등)은 매번 허락을 구하지 않고 바로 진행한다. 파괴적인 작업(reset --hard, force push, 브랜치 삭제 등)만 예외로 사전에 확인한다.

## 응답 규칙
- 모든 대화·주석·사용자 메시지는 한국어로 작성한다.

## 프로젝트 개요
김호성 선생님이 운영하는 역사 교육 웹앱 시리즈(HOISTORY). 중학교 역사 수업에서 사용한다.

## 공통 스택
- Firebase Realtime Database + Storage
- Firebase SDK v10.12.2 (shared/auth.js와 버전 통일 필수)
- Vanilla HTML/CSS/JS, 빌드 도구 없음
- Pretendard 폰트
- 학번 5자리 체계 (앞 1자리=학년, 2~3자리째=반(0n이면 n반), 4~5자리=학번)

## 공통 라이브러리 (항상 shared/에서 import)
- `theme.css` — `--hi-*` 토큰만 사용, 직접 색상값 금지
- `admin-base.css` — 어드민 공통 디자인 (어드민에서만 import)
- `auth.js` — `initAuth(db)` + `mountLoginVerification()` 패턴
- `toast.js` — `showToast` / `showRichToast` / `showCelebration`
- `textLimit.js` — `mountCharCounter` / `validateText` / `blockPaste`
- `profanity.js` — `containsBadWord`로 사용자 입력 검증

## 디자인 원칙
- body에 `hi-preset-*` 클래스 하나로 앱 정체성 결정
- 새 앱 만들 때 어떤 preset이 어울릴지 먼저 제안
- 컴포넌트는 `.hi-btn` / `.hi-card` / `.hi-input` / `.hi-tab` 등 기존 클래스 사용
- 새 클래스 만들 때도 `hi-*` 네이밍 컨벤션 따름
- **카드 가장자리 색 강조 띠("네일팁") 사용 금지 — 방향 불문(왼쪽·위·아래·오른쪽 모두)**
  - AI가 생성한 티가 나는 대표적인 패턴. `border-left`뿐 아니라 `border-top`에 색 띠를 두르는 것도 같은 이유로 금지(왼쪽을 막으면 위로 옮기지 말 것). 없어도 되는 장식이다.
  - 콘텐츠/카테고리 강조가 필요하면 **옅은 배경색 박스(배경 틴트)** 로 대체하거나, 제목 텍스트 색·작은 태그 칩으로 표현한다.
  - 예외: 레이아웃 구조용 얇은 중립색 border(사이드바 경계, 패널 구분선, 리스트 hairline 등)는 허용
- **버튼·링크·UI 요소에 화살표(←, →, ↑, ↓, ↗, ➡️ 등) 사용 절대 금지**
  - 유일한 예외: 정렬 방향을 명시해야 하는 버튼(예: 학번 ↑ / 학번 ↓), 리스트 순서 이동(↑↓)
  - 게임 콘텐츠 내 스탯 표시(생존↑ 등)는 허용
  - "뒤로가기", "다음", "콘솔", "열기" 같은 버튼에는 절대 붙이지 않는다
- **사용자에게 보이는 문구에 가운뎃점(·, U+00B7) 사용 절대 금지**
  - AI가 생성한 티가 나고 사용자가 싫어한다. 항목 구분은 조사(와/과, 및), 쉼표, 괄호, 슬래시(/), 공백 등 자연스러운 표현으로 대체한다.
  - 적용 범위: 학생 index.html + 어드민 admin.html + 슬라이드/모달 등 실제 화면에 렌더되는 모든 텍스트(정적 HTML, 템플릿 문자열, select 옵션, confirm/alert 문구 포함). 새 문구를 쓰거나 기존 문구를 손볼 때 `·`가 있는지 확인하고 없앤다.
  - 예외: 수업/게임 콘텐츠 자체의 고유명사 병렬(예: "이황·조식", "동인·서인", "경기·충청")과 코드/CSS 주석, Claude에 보내는 프롬프트 문자열은 건드리지 않는다.
- **모든 화면(학생 index.html + 어드민 admin.html + preview)에 유니코드 이모지 사용 절대 금지 — 전부 SVG 아이콘으로**
  - 아이콘은 반드시 공용 헬퍼 `shared/icons.js`로 렌더한다: `import { icon, resolveIcon } from '../../shared/icons.js';` → `icon('crown', 22)`. 필요한 아이콘이 없으면 `icons.js`의 `PATHS`에 Lucide SVG를 추가하고 쓴다(임의로 다른 SVG를 인라인하지 말 것).
  - 로그인 화면·상단바 제목·탭 버튼·섹션 헤더·버튼 레이블·상태 표시·메뉴 아이콘·정오답 마크 전부 이모지 없이 SVG로.
  - **콘텐츠 대표 아이콘도 이모지 문자 대신 아이콘 이름을 데이터로 저장한다**: 데이터 필드는 `emoji`가 아니라 `icon`(Lucide 이름)으로 두고, 렌더는 `icon(resolveIcon(item.icon||item.emoji), size)`로 한다. `resolveIcon`이 과거 이모지 문자를 자동 매핑하므로 기존 Firestore 데이터도 그대로 렌더된다. 어드민에서 아이콘을 고르게 하려면 자유 입력 대신 `ICON_NAMES` 기반 select(또는 `shared/icon-picker.js`)를 쓴다.
  - 정적 HTML에 박힌 아이콘은 `<span data-icon="이름" data-icon-size="24"></span>`로 두고, 스크립트 말미에서 `document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon, el.dataset.iconSize?+el.dataset.iconSize:24));`로 주입한다.
  - 인라인 SVG 정렬은 공용 `.hi-ic { vertical-align: middle }`(theme.css)로 처리된다.
  - 유일한 예외: 순서 이동용 ↑↓(리스트 재정렬), Claude에 보내는 프롬프트 문자열 내부의 기호 등 UI 표면이 아닌 곳.
- **어드민 탭(main-tabs / sub-tabs) 항상 중앙 정렬** — `justify-content: center` 필수
- **어드민 사이드바/탭의 메뉴 라벨은 (콘텐츠 이름·데이터 항목이 아닌 카테고리 메뉴에 한해) 항상 영문 대문자로 표기** (예: `FEED`, `ANSWER`, `QUESTION`, `SETTING`, `SYSTEM`, `STUDENT`, `CARDS`, `UPLOAD`, `STATUS`). 새 앱을 만들거나 기존 한글 탭을 발견하면 짧고 명확한 영단어로 바꾸고, 이미 쓰인 라벨과 겹치는 개념이면 그 단어를 그대로 재사용해 앱마다 통일한다.
  - 예외: 에피소드 제목·강의 회차처럼 콘텐츠 자체의 이름(고유명사·번호)인 서브탭은 번역하지 않는다(예: escape의 "프롤로그"/"엔딩", 반별 탭의 "1반"~"6반").
- **어드민 브라우저 `<title>` 형식: `"웹앱 제목 - 관리자 모드"`**
- **웹앱 어드민 본문 폭은 공용 `.admin-container`(`shared/admin-base.css`)의 1000px을 그대로 쓴다.** 어드민은 표·목록·반 태그처럼 가로로 늘어나는 것이 많아 넉넉해야 한다. 앱마다 `max-width`를 따로 덮어쓰지 말고, 좁아서 잘리는 곳이 생기면 공용값을 올린다(2026-08-31에 720px에서 올림).
- **어드민 로그인 화면 구조**: login-icon 없이, login-title = 웹앱 이름(크게), login-sub = "관리자 모드"(작은 텍스트)
- 버튼은 가급적 중앙정렬

## 파일 구조
- 학생용: `index.html`
- 선생님용: `lms/admin.html` (루트 아카이브 관리 포함, 2026-07-21부터 — 루트 자체 `admin.html`은 없음)
- 도구: `/tools/*.html`
- `apps/` — LMS **미션 체크** 탭에 직접 연결되는 수업 활동 앱만 넣는다. LMS와 연동되더라도 미션 체크 앱이 아닌 것(예: `hismile/`, `survey/`)은 루트에 둔다.

## 코드 스타일
- 한글 주석, 사용자 메시지 한국어
- 모바일 우선 (`max-width: 600px` 분기)
- shared/의 import 경로는 상대경로(`../shared/`)나 절대경로(`/hoistory/shared/`) — 새 앱마다 어떤 걸 쓰는지 확인

## 루트 index.html / 아카이브 관리

**배경**: 거의 모든 실사용 기능이 LMS로 이전됐다. 루트는 이제 (a) 학생이 LMS로 들어가는 진입점 + 지난 자료 아카이브 열람, (b) 동료 교사들이 둘러보는 링크트리 역할만 하면 된다. 남은 관리 기능(카드 공개/수정/삭제, 카테고리 CRUD)이 너무 작아져서 로그인 화면·상단바·Firebase 초기화를 통째로 갖춘 별도 `admin.html`을 유지할 이유가 없다고 판단 — **루트 `admin.html`은 삭제**하고 `lms/admin.html`에 "아카이브" 탭으로 흡수함(같은 Firebase Auth 계정을 쓰므로 보안상 분리할 이유도 없었음).

**index.html**: 구조는 유지(기존 링크트리+아카이브 아코디언). "ADMIN" 버튼 링크를 `admin.html` → `lms/admin.html`로 변경. 비주얼(색상/폰트)은 이후 2026-07-21 세션에서 추가로 손봄 — 아래 "루트 index.html 비주얼 리디자인" 참고.

**`lms/admin.html`의 "아카이브" 탭** (사이드바 `nav-dark`, "각종 콘텐츠"와 "학생 관리" 사이에 위치, 서브메뉴 CARDS/CATEGORY/ADD):
- **CARDS**: "LMS 미션 카드" 패널(미션 체크에서 공개·잠금해제한 카드 중 아직 아카이브에 안 올라간 것 자동 나열) + 이미 공개된 아카이브 카드 목록(수정/삭제/공개-비공개 토글). 카드 데이터는 `getDocs`로 매번 새로 불러오는 방식(다른 탭처럼 onSnapshot 구독 안 씀 — lms/admin.html 기존 관례를 따름).
- **CATEGORY**: `settings/categories`(`{list:[{key,en,ko}]}`) CRUD, 최대 4개, 추가/삭제만(순서 변경 없음).
- **ADD**: LMS를 거치지 않는 외부 자료(링크 등)를 직접 추가하는 보조 기능 — 아이콘(`shared/icon-picker.js`)/카테고리/제목/설명/URL 입력.
- 관련 함수는 전부 `renderArchive*`/`archive*` 접두어(`lms/admin.html`, `contentsMoveCard` 함수 직후에 위치). 이 파일은 `<script type="module">` 하나로 전체가 돌아가므로, 인라인 `onclick`이 참조하는 새 함수는 반드시 `window.함수명 = 함수명`으로도 노출해야 한다([[feedback_lms_module_window_expose]] 그대로 적용됨).

**LMS 미션 카드 → 아카이브 공개 메커니즘** ("가져오기" 수동 모드를 대체함):
LMS에서 미션 카드를 만들고 공개(잠금 해제)하면, 같은 Firestore `cards` 컬렉션에 `category`가 `settings/lms_config.mission_category` 값으로 저장된다(기존과 동일한 데이터 구조). 이걸 루트 아카이브에 노출할지는 별도 단계로 분리했다:
- 아카이브 CARDS 탭에 "LMS 미션 카드" 패널이 자동으로 뜬다 — `category === mission_category && !locked`인 카드를 나열(수동으로 찾아 들어갈 필요 없음).
- 학생 허브(index.html)에는 이 시점까지 전혀 안 뜬다 — index.html은 `settings/categories`에 등록된 카테고리만 렌더링하는데 `mission_category`는 그 목록에 없기 때문에 자동으로 비공개 상태.
- 관리자가 "아카이브에 공개" 버튼을 누르면 카테고리 선택 + 설명(desc) 입력 폼이 펼쳐진다. 설명란은 `adminConfig/{appKey}/archive`(RTDB)의 topic/intent가 있으면 자동으로 채워지되(appKey는 `url.split('/')[1]`), 직접 수정 가능. "게시하기"를 누르면 **원본과 무관한 새 `cards` 문서를 addDoc으로 생성**(`sourceMissionId: <원본 docId>` 필드로 출처만 표시)하고 그걸 index.html이 렌더링한다.
- **컬렉션을 나누지 않기로 함**: 문서 단위로 이미 독립된 사본이 생성되므로(다른 docId), LMS 쪽에서 원본 미션 카드를 나중에 삭제해도(수업에서 더 이상 안 씀) 루트에 이미 공개된 사본은 영향받지 않는다. 컬렉션을 분리하면 index.html 쿼리·firestore.rules를 이중으로 관리해야 해서 오히려 복잡도만 늘어난다고 판단(2026-07-21 결정, 사용자 질문에 대한 답변).
- 이미 사본이 만들어진 미션 카드는 목록에서 "✓ 공개됨" 배지로 표시되고 버튼이 사라짐(같은 카드를 실수로 중복 게시하는 것 방지, `sourceMissionId` 매칭으로 판별).


## LMS 미션 체크 자동 연동 (2026-08-27)

`lms/admin.js`의 **성적 체크**는 미션 항목을 손으로 체크하지 않고, 강의에 연결된 미션 앱의 제출·채점 결과를 그대로 끌어온다.

- **연결 고리**: 미션 카드(`cards`)의 `lessonNum`(연결 강의번호) == 성적 체크에서 고른 개념 강의 번호. 카드 `url`의 `apps/<앱키>/...`에서 앱키를 뽑아 `MISSION_SOURCES` 표를 찾는다.
- **`MISSION_SOURCES`** (`lms/admin.js`, `missionAutoDetect()` 바로 위): `{ coll, timeFields, graded }`. 새 앱을 연동하려면 여기 한 줄만 추가한다. 표에 없는 앱은 예전처럼 수동 체크.
- **판정 규칙** (2026-08-31 개정):
  - 달성 = 그 학생 제출물이 **전부** `status === 'pass'`. 하나라도 `fail`이면 미달성.
  - 미채점(`pass`/`fail`이 아님)이면 **달성과 기한을 둘 다 끈다**(판정 자체가 없는 상태라 미제출과 같이 본다). 웹앱 어드민에서 통과/미흡을 누르는 순간 실시간 구독이 다시 계산한다.
  - 미흡(`fail`)은 판정이 난 것이라 기한 체크는 제출 시각 기준을 그대로 따른다(생각 체크의 '조금 미흡'과 같은 규칙).
  - 기한 = `class_progress` 스케줄의 그 반 수업일과 **가장 이른 제출 시각**을 비교. 스케줄 정보가 없으면 통과로 둔다(정보 부족으로 불이익 주지 않음). 판정 함수는 생각 체크와 같은 `thScheduledDate()`를 재사용.
  - **웹앱 어드민의 채점이 언제나 기준이다.** 자동 감지를 막는 건 (a) 결석 처리된 학생, (b) 이번 세션에 표에서 직접 만진 칸 두 가지뿐이다(`gradeCanAutoApply(sid, block)` / `_gradeManualEdit`, 열쇠는 `sid|mission` 형태로 **항목별**).
  - **예전 규칙(제거됨)**: "이미 저장된 채점 기록이 있는 학생(`savedSet`)은 덮어쓰지 않는다". 저장은 개념/미션/생각을 학생 전원에 대해 한꺼번에 쓰기 때문에, [성적 반영]을 한 번이라도 누른 강의는 그 순간부터 자동 감지가 영구히 죽는 버그가 있었다. 다시 넣지 말 것.
- **반영 시점**: 표를 열어 둔 채 채점이 바뀌면 실시간으로 따라오고(`startMissionLive`), [불러오기] 때 저장값과 달라진 학생은 **이미 반영(공개)한 반에 한해** 학생 성적 문서까지 바로 갱신한다(`gradePushLive`). 아직 반영하지 않은 반은 표만 바뀐다 — 공개 시점은 선생님이 정하는 것이므로.
- **연동된 앱**: `j_interview`(interview_joseon_answers), `j_wartimeline`(j_wartimeline_results), `j_brain`(j_brain_works), `j_4cut`(fourcut_submissions), `museum`(museum_works).
- **`fourcut_submissions` 예외**: 학번당 1문서짜리 가벼운 요약 컬렉션을 따로 둔다 — 학생이 공유할 때 제출 사실·시각을 남기고(`apps/j_4cut/index.html`의 `saveSubmissionMark`), 선생님이 작품별 통과/미흡을 누를 때 합산 `status`를 써 넣는다(`apps/j_4cut/admin.html`의 `syncSubmissionSummary`). **채점 결과를 제출 문서 자신에 둔다는 표준 스키마의 유일한 예외**이며, 이유는 오직 이미지 용량이다. 작품별 `status`는 표준대로 `fourcut_works` 문서에 그대로 남는다.

## 국립중앙박물관 관람 활동지 (`apps/museum`, 2026-11-26)

인천동양중학교 3학년 전환기 교육 활동(역사와 미술) 박물관 관람용 모바일 활동지.

**사전(교실)과 사후(교실) 단계는 없앴다 (2026-12-02).** 박물관 현장 미션 하나뿐이라 단계를 고르는 표지는 없앴다(renderHome 제거, `PHASES[0]` 고정). **들어가면 미션 목록부터 열리고** 거기서 1~8번 미션을 골라 들어간다. 목록은 안쪽으로는 마지막 장(`n`)이지만 **번호 줄에서는 맨 앞**에 두고, 첫 미션의 [이전]도 목록으로 간다(`pageOf`가 저장된 쪽수가 없으면 `n`을 돌려줘 목록부터 연다). 목록의 상태는 글이 아니라 **배지 두 개**다 — 필수/선택 + 했어요/아직(`b-done`, `b-todo`). 번호 줄의 쪽수(1 / 8)는 뺐다.
상단부는 **한 줄 카드 하나**다(`.who`) — `학번 이름`, 구분선, 단계 제목, 제출했으면 제출함까지 한 줄. 제목과 소제목, 번호 줄까지 모두 가운데 정렬이고, 미션 안내 글(`phase.intro`)은 목록 쪽으로 옮겼다. 사전에서 고른 유물을 현장에서 찾는 구조였던 m1은 현장에서 바로 고르고 질문하는 미션으로 바꿨다(`m1_artifact`, `m1_room`, `m1_question`; 옛 `m1_found`, `m1_alt`는 없앴다). 되살리지 말 것. 예전의 위쪽 3탭도 없다.

**모둠 관람은 없앴다 (2026-11-30).** 모든 학생이 개인으로 자기 활동지를 낸다. 제출은 원래부터 `museum_works/{학번}`이라 저장 구조는 그대로이고, `missions.js`의 `MODES`, `ROLES`, 섹션과 문항의 `modes`, 모둠 전용 미션(모둠 관람 계획, 모둠 포즈 챌린지), 학생 화면의 관람 방법 고르기, 어드민의 모둠 표시를 모두 걷어냈다. 되살리지 말 것.

- **한 장에 미션(섹션) 하나다 (2026-11-30).** 위쪽 번호 동그라미로 아무 미션에나 가고, 아래 [이전]/[다음]으로 넘긴다. 마지막 장은 "확인하고 제출" 장으로, 미션마다 완료, 필수 칸이 비었어요, 안 함을 보여 주고 거기서만 제출한다. [다음]은 빈칸을 막지 않는다(박물관에서 붐비는 전시실은 건너뛰었다가 돌아오게). 제출 때 빈 필수 칸이 있으면 처음 걸린 미션 장으로 넘어간다. 단계마다 보던 장은 `state.page[단계 id]`로 임시 저장에 같이 남는다.
- 미션 하나 안의 칸들(사진과 답 등)은 한 장에 같이 둔다. 칸 하나씩 쪼개면 미션 설명과 장소를 놓친다.

- **`missions.js` import에 `?v=날짜`가 붙어 있다.** `sw.js`가 .js를 캐시 우선으로 주기 때문에, 날짜를 안 올리면 학생이 새로고침해도 옛 문항이 한 번 더 뜬다. 문항을 고칠 때 `index.html`과 `admin.html` 두 곳의 날짜를 같이 올린다(체험판 빌더는 이 `?v=`를 떼고 담는다).
- **새로고침하면 보던 미션 장에서 이어진다.** 쓰던 글, 사진 있음 여부, 보던 장 번호를 `museum_draft_{학번}`(localStorage)에 같이 둔다.
- **문항은 `missions.js` 한 곳에 있고 학생 화면과 어드민이 같이 읽는다.** 문항 id가 `answers`의 열쇠이므로 이미 낸 답이 있으면 id를 바꾸지 않는다.
- 학생 신원은 j_brain처럼 LMS가 남긴 `lms_sid`, `lms_sname`을 읽는다. 없으면 "수업 홈에서 들어와 주세요" 화면만 뜬다.
- `museum_works/{학번}`: `answers`(단계 구분 없이 문항 id별), `phases`(단계별 마지막 제출 시각 ms), `photos`(문항 id별 사진 있음 여부), `status`. (모둠 칸 네 개는 2026-11-30에 없앴다.)
  `submittedAt`은 **처음 낸 시각이라 다시 내도 바뀌지 않는다**(성적 체크의 기한 판정 기준). 낼 때마다 바뀌는 것은 `updatedAt`.
- 사진은 `museum_photos/{학번}_{문항id}`에 따로 둔다(어드민 목록이 사진까지 통째로 받지 않게). 기기에서 긴 변 1024px JPEG로 줄여 400KB 안으로 맞춘다(2026-12-02에 1280px·600KB에서 줄였다). 제출은 사진 먼저, 작품 문서 나중.

### 사진 검사 두 단계 (2026-12-02)

얼토당토 않은 사진을 받지 않기 위해 사진을 고른 즉시 두 번 본다. **둘 다 학생 화면(`index.html`)에서 한다.**

1. **기계 검사(`blankReason`, 공짜)** — 64x64로 줄여 평균 밝기와 밝기 표준편차를 본다. 너무 어둡거나(24 미만), 하얗게 날아갔거나(244 초과), 한 색만 찍혔으면(표준편차 10 미만) **그 자리에서 거부**한다. 천장, 주머니, 손가락을 걸러내는 용도다. 기준은 느슨하게 뒀다 — 멀쩡한 사진을 잘못 막는 것이 박물관 현장에서 더 나쁘다.
2. **Claude 검사(`askPhotoOk`)** — 긴 변 512px 사본을 `claudeProxy`(이미 있는 함수, 새로 만들지 않았다)로 보내 `claude-haiku-4-5-20251001`에게 박물관 사진인지 묻고 `{"v":"ok"}` / `{"v":"no","why":...}`를 받는다. **프롬프트는 되도록 ok를 주게 느슨하게 썼다** — 처음엔 박물관 건물 외관 사진까지 no가 나왔다(2026-12-02 실제 사진으로 확인). 12초 안에 답이 없거나 인터넷이 끊기면 `null`이고, 그때는 통과시킨다.

no가 나오면 사진을 **저장하지 않고** 경고와 함께 [다시 찍기] / [그대로 올리기]를 보여 준다. 그대로 올리면 `check:'suspect'`, 검사를 못 했으면 `check:'unchecked'`가 붙는다. 이 값은 사진 문서의 `check` 필드와 작품 문서의 `photoChecks` 맵에 같이 들어간다 — **어드민 목록이 사진을 받지 않고도 표시할 수 있어야 해서 두 곳에 둔다.**

학생이 Firebase Auth를 쓰지 않으므로 이 표시는 **규칙으로 지킬 수 없다**(학생 화면 코드가 정직하게 쓰는 것에 의존한다). 작정하고 우회하면 피할 수 있다는 뜻이고, 그래도 눈속임 사진 대부분은 걸린다.
- 쓰는 중인 글은 localStorage(`museum_draft_학번`), 사진은 IndexedDB에 임시로 둔다. 다른 기기에서 열면 서버에 낸 것을 채워 준다.
- **학번 30600(선생님 본인 계정)은 어드민에서 뺀다**(`SKIP_SIDS`, 2026-12-02). 명단을 읽을 때와 제출을 받을 때 두 곳에서 걸러 목록, 한 명씩, 통계에 모두 안 나온다.
- 어드민은 **ANSWER(목록)와 `한 명씩` 두 탭**이다(`한 명씩`은 2026-12-02 추가). 한 명씩은 반 필터 안에서 **학번순**으로 ← → 단추나 좌우 화살표 키로 넘긴다. 미제출 학생도 자리에 두고 "아직 내지 않았습니다"로 보여 준다. 두 탭이 같은 `bodyHtml`/`wireBody`를 쓴다 — 답과 사진, 채점 단추를 한 번만 만든다.
- 어드민은 ANSWER 한 탭이다. 학생 카드를 펼치면 단계별 답과 사진이 보이고 통과와 미흡을 누른다(같은 것을 다시 누르면 미채점).
- 박물관 휴실(2027-01-28까지 2층 불교회화실, 목칠공예실, 서화실 3실과 4실 / 3층 불교조각실, 금속공예실)은 미션에서 뺐다. 휴실이 끝나거나 전시가 바뀌면 `missions.js`의 `ROOMS`, `CLOSED_NOTE`를 고친다.
- 전시실 이름은 가운뎃점을 빼고 띄어 쓴다(선사고대관, 중근세관, 분청사기 백자실). 2026-11-30에 사전수업 슬라이드와 맞췄다. 박물관 안내판에는 가운뎃점이 들어 있으니 수업에서 한 번 짚어 준다.
- 유물은 정식 명칭으로 적는다(금동미륵보살반가사유상, 개성 경천사지 십층석탑, 황남대총 북분 금관).
- 글꼴은 제목 Paperlogy, 본문 Pretendard다. Paperlogy woff2 두 벌은 `shared/fonts/`에 있고 앱 안에서 `@font-face`로 불러온다(CDN 없음). `hi-preset-paper`의 `--hi-font`가 Noto Serif KR이라 body 블록에서 Pretendard로 덮어쓴다 — 안 그러면 토스트가 명조로 뜬다.
- 체험판(`museum-class` 레포의 `tools/make-demo.js`)은 한 파일이라 `shared/fonts` 경로를 못 읽는다. 빌드할 때 woff2를 data URI로 바꿔 넣는다.
- 규칙(`museum_works`, `museum_photos`)은 **2026-12-02에 배포했다.** 가짜 학번으로 제출, 사진 올리기, 채점 칸 조작 거부(403)까지 실제로 확인했다. 규칙을 고치면 `firebase deploy --only firestore:rules --project ho0911seong-56638`를 다시 돌린다(배포 전 `git pull`).

### 볼펜 뽑기 (2026-12-03)

학생이 활동지에 처음 들어오면 **활동지 위에 뽑기 창(`#drawModal`)이 먼저 뜬다.** 모양은 **HOISTORY LMS 일일 뽑기 창을 그대로 옮겼다**(선생님 요청, 2026-12-03): 남색 머리말, 정사각형 판 안에서 당첨과 꽝 칸이 슬롯처럼 돌다가 멈춘다. **색은 활동지 색으로 통일했다(선생님 결정, 2026-12-03)**: 모양만 LMS(`lms/index.css`의 `#lotteryModal`)이고, `--lt-*` 변수에 활동지의 청자빛과 먹색(`--hi-accent*`, `--hi-bg-*`)을 담았다. 선물과 당첨 강조는 붉은 갈색(`--mu-red`) 하나로 쓴다. LMS의 남색, 주황, 금색을 다시 들이지 말 것. 제목 글꼴은 LMS처럼 Gowun Batang이다. 서버 답을 기다리는 동안은 두 칸을 빠르게 돌리고(`.loop`), 답이 오면 LMS의 `ltRoll`처럼 띠를 결과 칸까지 감속해 당긴다. 당첨이면 붉은 갈색 판과 종이꽃(활동지 색), 꽝이면 차분한 종이색 판에 굿즈 안내. 처음 만든 캡슐 뽑기 기계는 허접해 보인다고 해서 없앴다. 되살리지 말 것. 당첨자는 **현장 활동지를 제출해야** 선생님께 볼펜을 받는다(화면에서 계속 안내한다).

- **뽑기는 서버 함수 `museumDraw`(functions/index.js)만 한다.** 학생이 Auth 없이 학번만으로 들어오므로 화면에서 뽑으면 결과 조작이나 다시 뽑기를 막을 수 없다. 함수가 RTDB `/students` 명단에 있는 학번인지 보고, 트랜잭션으로 한 사람 한 번과 당첨 인원 마감을 지킨다.
- 방식은 **선생님 결정: 확률 고정, 선착순 마감.** 누구나 `prob`(기본 5%)로 뽑고 당첨이 `maxWinners`(기본 5명) 나오면 그 뒤로는 모두 꽝. 5%면 160명 기준 평균 8명꼴이라 다섯 자리는 대개 앞쪽 100명 안에서 찬다. 어드민 `뽑기` 탭에서 바꾼다.
- `museum_draws/{학번}`: `win`, `order`(몇 번째로 뽑았나), `at`, `name`, `given`(볼펜 줌, 어드민만 바꿈). `museum_draw_meta/state`: `prob`, `maxWinners`(어드민), `drawn`, `winners`(함수가 셈). **두 컬렉션 다 학생은 못 읽는다** — 선생님 결정으로 남은 볼펜 개수와 당첨자 명단을 숨긴다. **규칙 맨 아래 catch-all의 제외 목록에도 넣어야 실제로 닫힌다**(처음 배포 때 빠뜨려서 인증 없이 읽혔다. 2026-12-03에 고치고 403 확인).
- 학생 화면은 결과를 `museum_draw_{학번}`(localStorage)에 남겨 다음에 들어올 때 서버에 묻지 않는다. 기록이 없으면 `peek`으로 이미 뽑았는지만 물어본다(다른 기기). 이 값을 고쳐도 화면만 바뀌고 볼펜은 어드민 명단 기준이다.
- 인터넷이 끊겨 못 뽑으면 [다시 돌리기]와 "뽑기는 나중에 하고 활동지 먼저 하기"가 나오고, 활동지 위에 "아직 볼펜 뽑기를 안 했어요" 띠가 남는다. 당첨자에게는 그 자리에 "볼펜 당첨" 띠가 뜬다.
- 설정 문서(`museum_draw_meta/state`)가 없으면 기본값(5%, 5명)을 쓴다. 처음 배포 때 `Number(null)`이 0이라 인원 0명으로 읽히는 버그가 있었다(고침).
- **학번 30600(선생님)은 연습 모드**: 몇 번이든 뽑을 수 있고 기록도 당첨 인원도 건드리지 않는다.
- 배포: `firebase deploy --only functions:museumDraw,firestore:rules --project ho0911seong-56638`.

- **우수 학생 굿즈 안내(2026-12-03)**: 활동 정도에 따라 우수 학생을 뽑아 박물관 굿즈를 준다는 말을 **눈에 띄는 띠(`.goods`, 빨간 테두리와 선물 아이콘)**로 미션 목록 안내 아래와 제출한 뒤 제출 단추 위에 둔다(선생님이 강조해 달라고 함). 뽑기 창에서도 볼펜 선물과 굿즈 안내를 같은 모양의 상자(`.lt-gift`)로 크게 보여 준다. 우수 학생을 고르는 기능은 없고 선생님이 어드민에서 보고 정한다.

- **엑셀로 저장(2026-12-03)**: 어드민 ANSWER 탭 왼쪽 위 단추. 지금 고른 반(전체면 모두)을 학번순 한 줄씩 .xlsx로 저장한다(SheetJS 0.18.5, 누를 때만 받아 옴). 앞 열은 반, 학번, 이름, 제출, 처음과 마지막 제출 시각, 채점, 사진 수, 확인 필요 사진, 볼펜 당첨이고 그 뒤는 `missions.js`의 문항마다 한 칸("미션 제목: 문항")이라 문항을 고쳐도 손댈 필요가 없다. 사진은 "사진 있음"만 적는다. 안 낸 학생도 미제출로 들어간다.

### 어드민과 LMS 연결 (2026-12-02)

- 어드민은 **명단(RTDB `/students`) 기준으로 안 낸 학생까지** 보여 준다 — 낸 학생 카드 아래에 흐린 "미제출" 카드가 학번순으로 붙는다. 제출 여부를 보는 화면이라 빈자리가 보여야 한다.
- 낸 학생 카드에는 제출, 사진 n장, 제출 시각이 뜨고, `photoChecks`에 표시가 있으면 **"확인 필요 n"** 배지와 위쪽 통계 칩이 나온다. 펼치면 그 사진 아래에 왜 표시됐는지("학생이 경고를 보고도 올린 사진입니다" / "사진 검사를 하지 못했습니다")가 붙는다.
- **LMS 미션 카드로 등록했다** — `cards` 컬렉션, 문서 id `6nCpluZCsyQbi78vbOl2`, `category:'mission_check'`, `url:'apps/museum/index.html'`, `adminUrl:'apps/museum/admin.html'`, `order:11`. `adminUrl`이 있으면 LMS 어드민 사이드바의 "미션 체크" 서브메뉴에 저절로 뜬다(`renderMissionSidebarSubnav`) — 그래서 어드민 메뉴를 따로 만들지 않았다.
- **카드는 2026-12-02에 공개했다(`locked:false`).** 학생 허브의 미션 체크에 바로 뜬다. `lessonNum`은 비워 뒀다 — `class_lessons`를 훑어봐도 전환기 교육 활동에 해당하는 강의가 없다(강의는 24~36 조선사뿐). 비워 두면 `_isAheadOfMyClass`가 판단을 보류해 **모든 반에 바로 보인다**. 성적 체크의 미션 자동 감지를 쓰려면 강의 번호를 넣어야 한다(`MISSION_SOURCES`의 `museum` 줄은 이미 있다).
- 미션 카드는 `withStudentParams`를 거치지 않고 **같은 창에서 `href`로 이동**한다(`makeIconItem`). 그래서 URL에 학번이 붙지 않고, 대신 같은 탭의 sessionStorage `lms_sid`가 그대로 살아 있어 활동지가 학생을 알아본다 — 다른 미션 앱과 같은 방식이다.

## 뇌구조도 머리 그림과 글자 자리 (j_brain, 2026-09-21)

`apps/j_brain`의 머리 그림은 선생님이 올린 레포 파일이다. **원본은 `brain.png`(1.1MB), 화면이 쓰는 것은 같은 크기로 다시 구운 `brain.webp`(91KB)** 이며 `brain.js`의 `HEAD_IMG`가 webp를 가리킨다. png를 지우지 말 것 — 그림을 고칠 때의 원본이다.

### 글자가 못 들어가는 곳 (`BLOCKED`)

**면류관과 옷깃만 막고 나머지는 머리 안이든 밖이든 다 쓴다.** `brain.js`의 `BLOCKED`는 64x64 칸(한 칸 = VB 5)짜리 표이고 눈대중이 아니라 그림을 캔버스로 읽어 만든 값이다.

1. 흰 배경이 아닌 화소를 모은다(선과 면이 모두 들어온다).
2. **열기**(반지름 6으로 깎았다 부풀리기)로 가는 선을 지운다 — 머리 윤곽선과 목선은 사라지고 면류관, 유(구슬 술), 옷깃 같은 덩어리만 남는다. 이 한 단계가 핵심이다.
3. 글자가 닿지 않게 반지름 9로 한 번 더 부풀린 뒤 칸으로 줄인다.

**그림을 바꾸면 이 표를 다시 재야 한다.** 예전에 타원 하나(`FIELD_ROWS`)로 잡던 방식은 버렸다 — 면류관이 왼쪽 위를 비스듬히 덮고 있어 타원으로는 머릿속만 겨우 쓰게 되고 그림의 절반이 놀았다.

### 구름과 자리 잡기

- 키워드는 네모 상자가 아니라 **구름**이다(`cloudPath`). 타원 위에 점을 고르게 찍고 이웃한 두 점을 바깥으로 불룩한 호로 이어 가리비 모양을 만든다. 네모에 혹을 붙이는 방식으로는 테두리를 길 하나로 그릴 수 없어 실선/점선을 가를 수 없다.
- **테두리가 곧 상태 표시다. 점선 = 까닭을 아직 안 씀, 실선 = 씀**(`.bm-open`). 예전에 칩 밑에 점을 찍던 표시(`bm-need`)는 없앴다.
- 구름은 글자 네모를 품어야 하므로 가로 1.44배, 세로 1.56배로 잡는다(네모의 모서리가 타원 안에 들어오는 값).
- **새 키워드가 앉는 자리 차례(`ANCHORS`)는 가로를 눌러 퍼진다.** `HEART`(이마와 턱 사이)에서 가까운 빈자리부터 고르되 가로 거리에 `SPREAD_X`(2.2)를 곱한다. 그냥 동그랗게 퍼뜨리면 쓸 수 있는 데가 눈높이 아래로 가로로 넓어 여덟 개가 한 줄로만 늘어서고 이마가 통째로 비었다.
- **`settle()`이 그린 뒤에 자리를 잡는다.** 글자 상자를 실제로 재서 구름을 씌우고, 막힌 데에 걸쳤거나 이미 놓인 구름과 겹치면 `findSpot()`이 나선으로 가장 가까운 빈자리를 찾는다. 낱말 길이와 비중에 따라 구름 크기가 제각각이라 놓을 때 좌표만 보고는 알 수 없기 때문이다. 갤러리와 어드민에서도 돌아가므로 예전 좌표로 저장된 작품도 제자리에 들어와 보인다(저장값은 건드리지 않고 화면만 고친다).
- 끌어 옮길 때도 같은 표를 본다. 막힌 데에 닿으면 한 축씩 따로 시도해 **가장자리를 따라 미끄러진다**(면류관 위로는 끌려 들어가지 않는다).
- 임금 이름표(`.bm-name`)를 옷깃 위에 두는 것은 우연이 아니다 — 거기가 막힌 칸이라 구름이 절대 오지 않는다.

### 크기

- 무대는 최대 560px, 칩 글자 크기는 `fitFont()`가 무대 폭에 비례해 정한다. 그래서 **폰에서 그림이 작아져도 들어가는 키워드 수는 데스크톱과 같다** — 글자가 같은 비율로 줄기 때문이다.
- 한 인물당 기본 8칸(`DEFAULT_CONFIG.maxChips`). 어드민 SETTING에서 조절한다.
- 두 임금은 **같은 그림 한 장**을 쓰고 색(`--bm-yeongjo` / `--bm-jeongjo`)과 이름표로만 갈라진다. 색을 입히려 CSS filter를 걸면 관의 금색과 붉은 깃까지 같이 돌아가 딴 그림이 된다.
- 구름 색도 임금별로 갈린다. `brain.js`가 무대에 `.bm-side-<임금>` 을 붙이고 거기서 `--bm-cloud-fill`(연한 채움) / `--bm-cloud-line`(진한 테두리) / `--bm-cloud-sel`(고른 것)을 정한다. **양쪽 HTML에 구름 색을 따로 적지 말 것** — 학생 화면과 어드민이 어긋난다.
- 머리 그림 바탕이 흰색이라 그림을 담는 칸(학생 무대, 갤러리 카드, 크게 보기, 어드민 미리보기)은 모두 **흰색**이다. 반투명 바탕을 쓰면 그림의 네모가 드러난다.
- 학생 화면은 `hi-preset-paper` 를 쓰되 `--hi-*` 색을 body 에서 먹빛 남색으로 덮어쓴다(프리셋의 금색이 흰 그림 옆에서 바랜 종이처럼 보였다). **`shared/theme.css` 를 고치지 말 것** — 같은 프리셋을 다른 앱도 쓴다.

### 설정 (`settings/j_brain_config`)

- `intro` — 활동 첫 화면 안내글. 어드민 SETTING의 [활동 안내글]에서 고치고, **빈 줄 하나가 문단 구분**이다. 기본값은 `brain.js`의 `DEFAULT_INTRO`. 맨 아래 "두 임금의 머릿속을 채워 보세요" 한 줄은 `index.html`에 붙박이라 이 글에 없다.
- `aiPrompt` — 까닭 자동 검토가 보는 눈. 어드민 SETTING의 [까닭 자동 검토 기준]에서 고친다. 기본값은 `brain.js`의 `DEFAULT_AI_PROMPT`.
- `keywords`, `maxChips`, `minChips` — 예전 그대로.
- **까닭은 글자 수를 제한하지 않는다.** 세는 칸도 안내 문구도 없고, 칸이 글에 맞춰 자란다. 저장할 때만 `NOTE_HARD_CAP`(1000자)으로 조용히 끊는다. 예전 `noteMax` 설정은 없앴다 — 되살리지 말 것.

### 채점: 두 관문(키워드 분류 / 까닭)을 다 넘어야 통과 (2026-09-28 개정)

기준은 **`brain.js`의 `gradeWork()` 한 곳에만** 있다. 어드민 카드에 적히는 "왜 미흡인지"와 자동 채점이 찍는 도장이 같은 셈을 써야 하기 때문이다 — 둘이 갈리면 선생님이 보는 까닭과 결과가 어긋난다. 임계값도 `GRADE`에서 가져와 입력칸에 넣는다(HTML에 숫자를 따로 적지 말 것).

- **관문 A — 키워드 분류.** 임금마다 따로 본다(한쪽만 잘하고 평균으로 넘어가는 길을 막는다). 임금별 **정답률 `GRADE.rate`(75%) 이상 + 정답 `minOk`(3)개 이상 + 고유 키워드 `minOwn`(2)개 이상**, 그리고 **함정은 전체 0개**. 셋을 같이 보는 이유는 `gradeWork()` 위 주석에 적어 두었다(비율만 보면 많이 놓은 학생이 불리하고, 개수만 보면 몇 개만 놓고 끝내는 길이 열리며, `both`만 돌려 놓으면 가려낸 것 없이 100%가 된다).
- **관문 B — 까닭.** 빠진 것 없음 + 키워드 되풀이 아님(이름을 지우고 `minNoteBody`(8)자 이상 남을 것) + **같은 임금 안에** 똑같은 까닭 없음(`both`를 두 임금에 넣고 같은 까닭을 쓰는 것은 봐준다) + **AI 검토가 부실이 아닐 것**.
- **[자동 채점] 은 통과·미흡·보류 셋으로 가른다.** 기계가 확실히 아는 미달이면 `fail`, 둘 다 넘고 AI가 충실/보통이면 `pass`, **그 밖(검토 전 · stale · AI 부실)은 `hold` 로 아무것도 쓰지 않는다** — 미채점 그대로 두고 선생님이 읽고 누른다. **이미 선생님이 눌러 둔 학생은 건드리지 않는다.**
- **AI 판정만으로 미흡을 찍는 일은 없다.** AI가 할 수 있는 것은 통과 도장을 보류하는 것뿐이다. "나쁜 판정은 사람이 내린다"는 원칙은 그대로다.
- **[까닭 자동 검토]** — 학생 한 명을 `claudeProxy`로 한 번 부르고(haiku-4-5), `aiReview: {level, comment, weak, at}` 를 작품 문서에 쓴다. `level` 은 `good`/`mid`/`weak` 세 값이고 화면에는 충실·보통·부실로 뜬다. **이 버튼 자체는 `status` 에 손대지 않는다** — status 를 쓰는 것은 [자동 채점]과 선생님뿐이다.
  - 한 명을 한 번에 보내는 이유: "크기와 까닭이 어울리는가"는 한 사람의 두 임금을 같이 봐야 따질 수 있다.
  - 이미 본 사람은 다시 부르지 않는다. **검토한 뒤에 학생이 다시 냈으면**(`submittedAt > aiReview.at`) stale 로 보아 다시 검토 대상이 되고, 화면에는 "AI 충실 · 수정됨" 처럼 회색 배지로 뜬다.
  - 셋씩 나란히 부른다(`worker()` 세 개). 한 명씩이면 한 반에 너무 오래 걸리고, 한꺼번에 다 부르면 막힌다.
  - 키워드 정오는 프롬프트에서 "정답표로 이미 따로 세고 있으니 판정을 걸지 말라"고 못박아 둔다. 안 그러면 같은 잘못이 두 번 깎인다.
- `j_brain_works` 규칙에서 **`status` 와 `aiReview` 는 어드민만 쓴다.** 학생이 다시 제출해도 그 두 칸은 못 건드린다(`diff().affectedKeys().hasAny([...])`).

## 사화 네컷 만화 이미지는 레포 파일 (2026-08-31)

`apps/j_4cut`의 만화 그림은 **레포에 직접 올린 파일**에서 끌어온다. 사건 순서대로 무오사화 `1`, 갑자사화 `2`, 기묘사화 `3`이며, 확장자는 `resolveEventImage()`가 png/jpg/jpeg/webp 순으로 찾아 먼저 열리는 것을 쓴다(어드민과 학생 화면에 같은 함수가 각각 들어 있다).

- 예전에는 어드민에서 파일을 올려 `settings/fourcut_img_<id>`에 base64로 넣었다. Firestore 문서 1MB 상한 때문에 긴 변 2400px부터 품질을 낮춰가며 다시 굽는 코드가 있었고, 그만큼 화질이 깎였다. 레포 파일에는 그 제약이 없다. **업로드 UI를 되살리지 말 것.**
- 어드민에는 [그림 다시 불러오기]만 남았다(`?t=` 캐시 무시). 그림을 바꾸려면 파일을 다시 푸시하고 이 버튼을 누른다.
- 캐시하는 주소는 `im.src`(브라우저가 푼 절대 주소)다. 상대 주소를 그대로 쓰면 학생 화면의 완성 이미지 합성(html2canvas가 DOM을 복제해 그린다)에서 그림을 못 찾을 수 있다.
- 그림은 같은 origin이라 canvas가 오염되지 않는다. 다른 도메인에서 끌어오면 `toDataURL`이 막히므로 외부 URL로 바꾸지 말 것.
- 말풍선 기본 배치와 본문은 그대로 `settings/fourcut_content`에 저장된다. 저장 버튼은 이제 그것만 쓴다.

## LMS 슬라이드 그림의 가벼운 사본 (2026-10-13)

슬라이드는 `lms/img/{강번호}_{번호}`를 png → jpg → jpeg → webp → gif 순으로 찾는다(`SlideRenderImgFallback`). 그래서 같은 이름의 jpg와 webp가 같이 있으면 jpg가 먼저 열린다. 무거운 원본은 **`lms/img/orig/`로 옮기고** 그 자리에는 webp만 둔다(긴 변 2400px, 품질 85). 원본을 지우지 말 것 — 그림을 고칠 때 쓴다.

- 36강: `36_1`(4.0MB → 87KB), `36_4`(19.4MB, 10584×13226 → 257KB), `36_5`(5.3MB → 708KB)

## 네컷 작품은 그림을 따로 저장한다 (2026-08-31)

`fourcut_works/{학번}`은 **메타데이터만** 두고(약 1.5KB), 그림 본문은 `fourcut_images/{학번}`에 따로 넣는다. 문서 id가 같아서 짝이 저절로 맞는다.

- **왜**: 갤러리와 어드민은 목록을 만들려고 작품 문서를 통째로 받는다. 그림이 같이 들어 있던 시절엔 한 건이 752KB(그중 99.8%가 이미지)라 160명이면 117MB가 오갔다. **`fourcut_works`에 `image` 필드를 다시 넣지 말 것.**
- 그림은 **실제로 보는 것만** 가져온다. 학생 갤러리는 지금 보는 한 장과 다음 한 장, 어드민 목록은 화면에 들어온 카드만(IntersectionObserver, `rootMargin:400px`), 한 명씩 보기는 지금 사람과 다음 사람. 받은 것은 `workImg` 캐시에 담아 다시 받지 않는다.
- 그림이 문서 안에 있던 시절의 작품도 그대로 열린다 — `loadWorkImage()`가 `w.image`가 있으면 그걸 먼저 쓴다.
- 제출은 **그림 먼저, 목록 문서 나중**이다. 반대로 하면 목록에는 떴는데 그림이 없는 순간이 생긴다. 삭제는 두 문서를 같이 지운다.
- 완성 그림은 두 벌 만든다 — 학생이 내려받는 원본(1080px, 품질 0.85)과 저장본(800px, 품질 0.72). 화면에서 보는 데는 800px이면 충분하다(`composeImage()` / `shrinkDataUrl()`).

## 성적 체크는 저장 버튼이 없다 (2026-08-31)

**체크를 누르는 순간이 곧 저장이자 반영이다.** 개별 체크박스, 열 전체 선택, 이름 앞 행 체크박스, 결석 토글 네 가지 모두 `gradeQueueSave()`로 들어가 400ms 디바운스 뒤 `writeBatch`로 `grade_records`에 `published: true`로 쓴다. 그래서 [임시 저장]과 반별 [갱신] 버튼을 없앴다(`saveGradeRecords` / `refreshClassGrades` / `refreshAllPublishedClasses` 삭제). 되살리지 말 것 — 누르는 걸 잊으면 표만 맞고 성적은 옛날 값으로 남는 게 원래 문제였다.

- **아직 한 번도 공개하지 않은 반**에서 첫 체크를 누르면 그 반 **전체**를 함께 쓴다. 한 명만 써 두고 반을 공개하면 나머지 학생 화면이 비기 때문이다. 이때만 토스트로 알린다.
- 남은 버튼은 [성적 반영하기] / [반영 취소] 둘뿐이다. 자동 감지만으로 채워져 손댈 게 없는 반은 이 버튼으로 처음 공개한다(`publishClassGrades`).
- 저장 상태는 버튼 자리의 `#gradeAutoSaveLbl`에 "저장 중… / 저장됨 HH:MM / 저장 실패"로 뜬다. 실패한 학번은 큐에 되돌려 두므로 다음 체크 때 같이 저장된다.
- 강의를 새로 불러올 때 대기열(`_gradePendingSave`)과 타이머를 반드시 비운다 — 안 그러면 이전 강의 체크가 새 강의에 쓰인다.

### [전체 갱신] (`gradeRefreshAllLessons`)

강의 선택 줄에 있는 버튼(불러오기 옆). **만들어 둔 모든 강의**를 지금 채점 결과 기준으로 다시 계산해 저장한다. 웹앱에서 뒤늦게 채점을 고쳤거나 표를 안 열어 둔 채 학생이 늦게 낸 것을 한 번에 따라잡는 용도이며, 강의를 고르지 않아도 눌린다.

- 이미 반영(공개)한 반만 갱신한다. 저장된 성적이 없는 학생, 결석 학생, 개념 체크(자동 소스 없음), 미실시로 꺼 둔 항목은 건드리지 않는다.
- 생각 체크는 **제출한 학생만** 다시 매긴다(불러오기 때와 같은 규칙).
- 강의마다 컬렉션을 다시 읽으면 읽기가 강의 수만큼 곱해지므로, 필요한 컬렉션(cards / grade_lecture_config / grade_publish_status / grade_records / think_lectures / think_submissions / gradeOverrides / 미션 앱별 제출 컬렉션)을 **먼저 한 번씩만 통째로 읽고** 계산은 메모리에서 한다. 여기에 컬렉션을 강의별로 다시 읽는 코드를 넣지 말 것.
- 미션 판정은 `missionVerdictFor()` 한 곳에 모여 있다. 불러오기(`missionAutoDetect`)와 전체 갱신이 같은 함수를 쓰므로, 규칙을 바꾸려면 여기만 고친다.

## 성적 피드백 즉시 노출 (2026-08-27)

피드백도 작성 즉시 저장되지만(`persistFeedbackOnly()`), 체크 쪽과 달리 **반영 상태(`published`)를 건드리지 않고 `feedback` 필드만 병합**한다. 학생 `lms/index.js`가 미반영 강의의 피드백을 `feedbacks` 배열로 따로 모아 보여주므로, 아직 공개하지 않은 반이어도 피드백은 바로 보인다. 점수와 "세부 채점 내역"은 그대로 공개된 강의만 쓴다.

피드백 템플릿(`settings/feedback_templates`)은 두 곳에서 쓴다 — 템플릿 모달의 "일괄 적용"(피드백이 비어 있는 학생에게만)과, 개별 피드백 모달의 템플릿 고르기 줄(`renderGradeFeedbackTplSelect` / `insertFeedbackTemplateIntoInput`). 개별 쪽은 고른 템플릿으로 입력칸을 **통째로 덮어쓴다**(2026-09-17 변경, 그전에는 커서 자리에 끼워 넣었다). 잘못 고른 템플릿을 지우고 다시 고르는 손이 더 많이 갔기 때문이며, 커서는 글 끝에 두어 바로 이어 쓸 수 있게 한다.

## 대시보드 공개 관리의 [수정] 버튼 (2026-08-31)

미션 Check 항목의 [수정]은 카드에 `adminUrl`이 적혀 있으면 그 **웹앱 어드민을 오버레이로 연다**(`openAppAdmin`). 채점하러 들어갈 일이 카드 설정을 고칠 일보다 훨씬 많아서다. `adminUrl`이 없는 카드만 예전처럼 미션 카드 편집 탭으로 간다. 개념/생각 Check의 [수정]은 그대로 각 편집 탭으로 간다.

## 성적 체크 표 조작 (2026-08-31)

- **이름 앞 체크박스**(`.grade-row-cb`): 그 학생의 **실시 중인 항목** 달성과 기한을 한 번에 켜고 끈다. 미실시로 꺼 둔 항목은 표에 열이 없으므로 세지 않는다(`gradeRowBlocks()`). 결석 학생은 비활성.
- **이름 클릭**: 결석 표시/해제. 결석이면 세 항목을 미달성으로 고정하고, 이미 반영한 반이면 학생 성적까지 바로 갱신한다. 체크박스 클릭이 여기까지 올라가지 않도록 `stopPropagation`이 걸려 있다.
- 결석 취소선은 `td.tc-name` 전체가 아니라 `.tc-name-label`에만 긋는다(td에 걸면 앞의 체크박스까지 지워진 것처럼 보인다).

## 생각 체크 통과/미흡 토글 (2026-08-31)

교사가 AI 채점 결과를 손으로 뒤집으면(`thToggleOverride`) 세 가지가 함께 움직인다.
- `gradeOverrides` 저장(기존 동작)
- **포인트**: 미흡으로 내리면 그 강의 생각 체크 지급분을 회수하고, 통과로 올리면 포인트가 없을 때 10pt를 준다. 토글을 되돌리면 회수/지급도 되돌린다. 지금 걸려 있는 효과는 제출 문서의 `ovrState` / `ovrRemovedPt` / `ovrGrantedPt`에 적어 두므로 여러 번 눌러도 어긋나지 않는다(`thApplyOverrideXP`). 재채점하면 이 필드도 초기화된다.
- **성적 체크**: 표가 열려 있으면 그 자리에서 고치고, 안 열려 있으면 `grade_lecture_config.thinkLectureDocId`로 강의를 거꾸로 찾아 `grade_records`의 생각 칸만 덮어쓴다(`thPushThinkStandalone`). 아직 반영하지 않은 반, 저장된 성적이 없는 학생, 결석 학생은 건드리지 않는다.

## 슬라이드 글꼴 크기 설정 (2026-08-27)

**항목 정의는 `lms/slide-render.js`의 `FONT_SPEC` 한 곳뿐이다.** 어드민 디자인 탭의 슬라이더와 수업 화면(`lecture.html`)의 CSS 변수 주입이 같은 표를 읽으므로, 조절 항목을 늘리려면 여기 한 줄만 추가하면 양쪽에 동시에 반영된다.

- 구조: 섹션(표지 / Dive / 개념 Check / 미션 Check / 생각 Check / 공통) > 그룹(슬라이드 형식) > 행(조절 항목). 행의 `key`는 `settings/class_design`의 `fonts`에 저장되는 이름, `v`는 CSS 변수명.
- 어드민 패널은 `ceRenderFontPanel()`이 스펙에서 **생성**한다(항목이 47개라 HTML로 적어 두면 관리가 안 됨). 섹션마다 `<details>`로 접히고 안쪽은 2열로 흐른다.
- **미션 Check는 개념 Check와 같은 CSS 규칙을 쓴다.** 그래서 미션 값은 변수 이름 뒤에 `-m`을 붙여 따로 저장하고, `slide-style.css`의 `.slide-mission { ... }` 블록에서 `--fs-rows-label: var(--fs-rows-label-m, var(--fs-rows-label))` 식으로 갈아끼운다. 새 항목을 추가하면 이 블록에도 한 줄 넣어야 미션에 반영된다.
- `SlideRender.normalizeFonts(fonts)`가 예전 설정(개념/미션이 `label`·`body`·`bodyMission` 3개만 갖고 있던 시절)을 형식별 값으로 펴 준다. 이미 있는 값은 건드리지 않으므로 **저장을 다시 안 해도 화면이 이전과 똑같이 나온다.** 연표 연도는 예전에 `calc(--fs-label * 1.1)`이었으므로 그 비율로 환산한다.
- `label`/`body`/`bodyMission`은 슬라이더에서 빠졌지만 데이터에는 그대로 남긴다 — 스펙에 아직 안 올라온 CSS 규칙이 있어도 예전처럼 동작하게 하는 안전판이다.
- 페이지(슬라이드) 단위 예외는 콘텐츠 편집의 "형식 변경 / 페이지 설정"에 있는 글자 크기 입력칸이며, `renderSlideHTML`이 그 슬라이드에만 인라인 스타일로 변수를 덮어쓴다.
  - **덮어쓸 변수는 `PAGE_FS_VARS`(`renderSlideHTML` 바로 위) 한 표에 형식별로 적혀 있다.** 형식마다 본문이 읽는 변수가 다르기 때문이다(행 나열 `--fs-rows-body`, 사료 인용 `--fs-qt-text`, 연표 `--fs-tl-text` …). `--fs-body`도 함께 남기지만 그건 스펙에 아직 안 올라온 규칙을 위한 안전판일 뿐이다.
  - 2026-09-21 이전에는 `--fs-body` 하나만 덮어썼다. 디자인 탭이 형식별 변수를 **언제나** 채우기 때문에 `--fs-body`는 어느 규칙에도 닿지 못했고, 그래서 **중앙 나열을 뺀 모든 형식에서 페이지별 글자 크기가 통째로 먹지 않았다**(중앙 나열만 따로 손봐 둔 상태였다). 새 형식을 만들면 이 표에 한 줄을 더해야 그 형식에서도 먹는다.

## OX 퀴즈 (`ox/`, 2026-09-14)

LMS 허브의 **각종 콘텐츠**에서 들어가는 복습용 OX 퀴즈. `apps/` 밑이 아니라 루트에 두는 것은 미션 체크 앱이 아니기 때문이다(`hismile/`, `survey/`와 같은 자리).

- **구버전 `apps/oxquiz/`는 2026-10-08에 완전히 걷어냈다.** compat SDK에 `ox2606_*` 컬렉션(이름 규칙이 금지한 형태)을 쓰던 옛 버전이고, LMS 어디에서도 링크되지 않은 고립 상태였다. 파일·Firestore 데이터(문항 400개)·`firestore.rules` 블록을 모두 지웠다(이관하지 않기로 함). 문제는 전부 `ox_questions`로 들어간다.
- **모달이 아니라 화면 이동이다.** LMS 각종 콘텐츠 카드를 등록할 때 "팝업으로 열기"를 **체크하지 않으면** `lms/index.js`의 `makeIconItem()`이 `<a href>`로 만들어 같은 창에서 이동한다. LMS 쪽 코드는 손댈 게 없다.
- **로그인 화면이 없다.** 학생이 누구인지는 LMS가 남긴 `sessionStorage.lms_sid` / `lms_sname`(없으면 `localStorage.lms_autosave_*`)에서 읽는다(`apps/j_sahwa`와 같은 방식). 둘 다 없으면 "수업 홈에서 열어 주세요" 화면만 띄운다.
- **강의 = `class_lessons.num`.** 문제의 `lessonNum`이 곧 그 번호다. 제목은 `class_lessons`에서 끌어오되 강의가 없어도 번호만으로 목록에 남는다(문제가 사라지지 않게).
- **여러 강의를 묶어 푼다.** 강의 카드가 체크 토글이고, 하나 이상 고르면 아래 시작 막대에서 `10 / 20 / 30 / 50 / 전체` 중 출제 수를 고른다. 한 강의에 쏠리지 않게 **강의마다 한 바퀴씩 돌아가며 뽑은 뒤 전체를 다시 섞는다**(`samplePool`). 그냥 무작위로 뽑으면 특정 강의만 몰릴 수 있다.
- **중간에 그만두면 아무것도 남지 않는다.** 끝까지 푼 것만 기록·포인트 대상이다.

### 포인트 규칙 (`shared/xp.js`의 `addOxQuizXP`) — 2026-10-08 전면 교체

**맞힌 문제 +1pt, 틀린 문제 -1pt를 합산해 다 푼 시점에 한 번에 적립한다. 하루 한 번만 받는다.**

- 어느 강의를 골랐든, 몇 문제를 풀었든 **그날 첫 한 판만** 점수가 된다. 강의별로 따로 세던 예전 규칙(`oxLessonDay`)은 없앴다.
- **다 푼 순간 그날 몫을 쓴 것으로 친다.** 합이 0이거나 음수여도 다시 풀어 만회할 수 없다 — 이게 가감점의 압력을 만드는 부분이라, 여기를 "0점이면 재도전 허용"으로 풀면 찍기를 막지 못한다.
- 많이 틀려 합이 음수면 누적에서 **깎인다.** 다만 누적 점수가 0 밑으로는 내려가지 않는다(`Math.max(0, prevTotal + net)`).
- `dailyMax`(기본 50pt)는 하루 상한으로만 남는다. 50문제를 다 맞히면 +50pt가 최대치다.
- 판정은 전부 RTDB 트랜잭션 하나 안에서 한다(다중 탭·연타로도 두 번 못 받는다). 저장 위치는 `xp/students/{sid}/dailyOX/{날짜}`(오늘 적립된 pt)와 `xp/students/{sid}/oxDay`(오늘 몫을 썼으면 오늘 날짜)다. `dailyOX`는 **오늘 것만 남기고** 지난 날짜를 트랜잭션에서 걷어낸다.
- 적립 내역 문구는 `note: 'OX 퀴즈 참여'` 한 가지다. 강의 번호(`lec`)는 더 넣지 않는다 — 여러 강의를 섞어 풀기 때문에 한 강의로 적을 수가 없다.
- 지급 수치(ptPer / dailyMax / 켜고 끄기)는 **LMS 어드민의 경험치 설정**에서 조절된다. 코드 기본값(`DEFAULT_ACTIVITIES`)은 설정이 아예 없을 때만 쓰이므로, 실제 값을 바꾸려면 어드민 쪽을 고쳐야 한다.

### 데이터

| 컬렉션 | 내용 |
|--------|------|
| `ox_questions` | 문제은행. `{ lessonNum, text, answer:'O'\|'X', explain, order }` |
| `ox_records/{학번}` | 학생별 **누적 요약**. `{ sessions, correct, total, points, lessons:{ 강의번호: {attempts, correct, total, bestRate, lastRate, lastAt} } }` |
| `ox_sessions` | 풀이 한 건씩. 어드민이 학생을 펼칠 때만 읽는다 |

요약과 세션을 나눈 이유는 어드민 목록 때문이다. 세션을 전량 조회하면 학기가 갈수록 읽기가 눈덩이처럼 불어나므로, 목록은 학번당 1장인 요약만 읽고 상세를 열 때만 그 학생 세션을 가져온다. `ox_records.points`는 화면용 사본일 뿐이고 실제 경험치는 언제나 RTDB 트랜잭션이 정한다.

### 어드민 (`ox/admin.html`)

`CONTENTS` / `ANSWER` 두 탭(`apps/j_interview/admin.html`과 같은 구조).

- **CONTENTS**: 위에서부터 엑셀 올리기 → 새 문제 추가(접힘) → 강의 선택 → 문제 목록(접힘) 순서다. 엑셀 업로드는 `A:강의 / B:문제 / C:정답 / D:해설` 네 칸이고 첫 줄은 제목 줄로 건너뛴다. 강의 칸이 비면 강의 선택에서 고른 강의로 들어간다. 빈 양식 내려받기와 전체 내보내기도 같은 자리에 있다.
- **새 문제 추가는 강의 번호를 직접 적는다.** 강의 선택과 상관없이 적은 번호로 들어가고, 저장하면 목록이 그 강의로 넘어간다. LMS에도 없고 문제도 없는 번호면 오타일 수 있어 한 번 묻는다. 수정할 때는 번호를 바꿔 다른 강의로 옮길 수도 있다.
- **문제 순서는 손으로 정하지 않는다.** 학생에게는 무작위로 나가므로 목록은 늘 O 먼저, 그 안에서 가나다순이다(`byAnswerText`). 예전 문서에 남은 `order` 필드는 더 읽지도 쓰지도 않는다.
- **ANSWER**: 반 필터 + 학생별 누적 표(푼 횟수, 푼 강의 수, 정답/문항, 정답률, 포인트). 행을 누르면 강의별 누적과 참여 기록이 뜬다. 탭으로 들어올 때마다 `ox_records`를 다시 읽는다.
- 명단은 RTDB `/students`에서 읽는데 **키가 학번이 아니다** — 학번은 값 안의 `studentId`(또는 `id`)다. `shared/auth.js`와 같은 방식으로 읽어야 한다.

## 일일 뽑기 (`lms/index.js`의 `LOTTERY` + `shared/xp.js`의 `addLotteryXP`)

### 횟수는 활동으로 늘어난다 (2026-10-08)

기본 하루 1회에 더해, 아래 활동을 **그날 처음 해내면 한 번씩 더** 뽑는다. 셋 다 하면 최대 4회.

| 활동 | 티켓 키 | 찍히는 자리 |
|------|---------|-------------|
| OX 퀴즈 | `oxQuiz` | `addOxQuizXP`의 트랜잭션 |
| 히스토리 마일리지 | `mileage` | `addXP(..., ticket)` |
| 타이핑 복습 | `typingReview` | `addXP(..., ticket)` |

- 저장 위치는 `xp/students/{sid}/lotteryTickets/{활동} = 날짜`다. **날짜를 값으로 들고 있어서 다음 날이면 저절로 무효**가 된다 — 따로 청소하는 코드가 없는 게 의도다.
- 몇 번 썼는지는 `lotteryUsed = { day, n }`이 센다. 남은 횟수 판정은 **전부 `addLotteryXP`의 트랜잭션 안**에서 하므로 다중 탭·연타로 더 뽑을 수 없다.
- 티켓은 **지급이 실제로 성사된 트랜잭션 안에서만** 찍힌다. 이미 받은 활동을 또 해도 늘지 않는다.
- OX 퀴즈는 점수가 0이거나 음수여도 끝까지 풀었으면 티켓을 준다(참여에 주는 몫).
- **티켓과 경험치는 따로다 — 복습을 했으면 XP가 안 붙어도 티켓은 준다(2026-10-12).**
  타이핑 복습은 한 강의로 받을 수 있는 횟수(`perLectureMax`, 기본 10회)를 다 쓰면 XP가
  안 붙는데, 그 뒤로는 티켓도 같이 막혀 있었다. 지금은 `addTypingReviewXP`가 지급이
  막힌 것을 확인한 뒤 `addLotteryTicket('typingReview')`로 티켓만 따로 찍는다.
  호출부(`lecture.html`)가 정답률 90%를 넘겨야만 그 함수를 부르므로 거기가 곧
  "복습을 해냈다"는 자리다. OX 퀴즈와 마일리지는 날짜 게이트뿐이라 이 구멍이 없다
  (막히는 경우 = 오늘 이미 받음 = 티켓도 이미 있음).

### 보너스 뽑기 (`lotteryBonus`)

`xp/students/{sid}/lotteryBonus`는 **날짜와 무관하게 남아 있는 추가 뽑기 횟수**다(숫자).

- `addLotteryXP`는 **오늘치(기본 1 + 활동 티켓)를 먼저 쓰고**, 그걸 다 쓴 뒤에만 보너스에서
  한 장씩 꺼낸다. 날짜가 없으므로 다음 날로 넘어가도 사라지지 않는다 — 날짜가 지나면
  무효가 되는 활동 티켓과 반대로 동작하는 게 의도다.
- 만든 이유: 위의 화면 갱신 버그로 못 쓴 횟수를 뒤늦게 돌려주려고 만들었다. 다만
  **실제 보상은 보너스 뽑기가 아니라 50pt 일괄 지급으로 했다**(2026-10-12, 선생님 결정 —
  실수로 못 뽑게 한 것이니 운에 다시 맡기지 않고 그냥 점수로 줬다). 대상 14명에게 50pt를
  넣고 넣어 두었던 `lotteryBonus`는 같이 0으로 회수했다. 기록은 각 학생의
  `history/makeup20261012`(`type:'manual'`, `note:'뽑기 횟수 오류 보상'`)에 남아 있다.
- 그래서 **지금 이 필드를 쓰고 있는 학생은 없다.** 기능은 멀쩡히 돌아가므로 나중에 상으로
  뽑기를 더 줄 때 쓰면 된다. 넣는 길은 아직 어드민 화면에 없고
  `firebase database:set /xp/students/{학번}/lotteryBonus -d N`으로 넣는다.
- 학생 화면은 뽑기 모달 머리말에 "(보너스 N회 포함)"으로 알려 준다.
- 뒤늦게 점수로 보상할 때는 `database:update /xp/students/{학번}`에 `total`, `level`,
  `history/<고유키>`를 함께 넘기면 한 번에 끝난다(슬래시가 들어간 키는 깊은 경로로 병합된다).
  **`level`을 같이 고치는 것을 잊지 말 것** — `total`만 바꾸면 레벨이 옛 값으로 남는다.
- **남은 횟수는 `lotteryStateFrom(state)`로 xp 구독에서 받는다(2026-10-12).** 복습 활동은 전부
  다른 문서에서 끝난다 — OX 퀴즈와 마일리지는 모달 iframe, 타이핑 복습은 새 탭(lecture.html).
  그래서 `lms/index.js`가 켤 때 한 번 읽어 둔 현황만 들고 있으면 티켓이 찍혀도 그 화면은
  "오늘은 다 뽑았습니다"가 그대로 남았다(실제로 열흘 동안 17건의 추가 뽑기가 쓰이지 못했다).
  `initLottery()`가 `onXPChange`에 걸어 두므로 지금은 티켓이 찍히는 순간 배너와 버튼이
  따라온다. **티켓을 찍는 자리를 늘릴 때 화면 갱신 코드를 따로 넣을 필요가 없다** — 같은
  학생 노드에 쓰면 구독이 알아서 가져온다.
- `shared/xp.js`를 고쳐 **새 export를 쓰게 되면 임포트 URL의 `?v=`를 반드시 올린다**
  (`lms/index.js`의 `"../shared/xp.js?v=..."`). 서비스워커가 정적 자원을 캐시 우선으로 주므로
  버전을 안 올리면 옛 xp.js가 먼저 나오고, 없는 export를 임포트하다 **페이지 전체가 안 뜬다.**

### 스페셜 S는 기간 한정이다 (2026-11-01까지)

- `LT_SPECIAL` = `{ rank:'S', tickets:1, pt:1000 }`, 확률 **0.05%**.
- **표의 합이 1000에서 2000으로 바뀌었다.** 0.05%는 1000분의 0.5라 정수로 못 적는다. 각 등수의 티켓을 전부 2배로 늘리고(확률은 그대로) S 한 장을 끼운 뒤, 합을 2000으로 맞추려고 10등에서 한 장을 뺐다.
- `LT_SPECIAL_UNTIL = '2026-11-01'`을 지나면 `ltTable()`이 S를 빼고 그 한 장을 10등에 돌려준다. **합은 언제나 2000이다.** 끝낼 때 상수만 지우면 되고 다른 곳은 손댈 게 없다.
- `rank`가 숫자가 아닌 유일한 경우다(`'S'`). `ltRankLabel`·기록 문구·스테이지 클래스(`.lt-stage.rS`)가 이걸 따로 받는다. 기간이 지나도 `ltById('S')`는 찾을 수 있어야 한다 — 지난 기록을 보여 줘야 하므로 `LOTTERY` 원본에서 찾는다.

## 열공 마일리지 인증 판정 (`hismile/`)

### 상태는 통과와 보류 둘뿐이다 (2026-10-12)

**실패(`fail`)를 완전히 없앴다.** 기계가 잘못 본 것을 학생이 되돌릴 길이 없는 게 문제였다
(하루에 13건이 실패로 떨어진 날도 있었다). 지금은 통과가 아니면 **전부 보류**이고, 보류는
선생님 검토줄에 들어간다. 옛 기록 61건은 지웠다. **실패 상태를 다시 만들지 말 것** — 코드
어디에도 `'fail'`을 쓰지 않으며, 읽는 쪽은 모두 `result === 'pass' ? 'pass' : 'pending'`로
본다(옛 데이터나 빈 값이 섞여도 보류로 흘러가게).

| 관문 | 걸리면 |
|---|---|
| 제출 전 검사(글자 수, 비속어, 하루 1회, 인증 시간) | 토스트만, 기록 없음 |
| 기계 검사(같은 사진·베낀 글) | **보류** (예전엔 실패) |
| AI 6항목 중 하나라도 `no` | **보류** (예전엔 실패) |
| `no` 없이 `unsure`가 있음 / AI가 판정 못 함 | 보류 |
| 전부 `yes` | 통과 → 누적 +1일, 경험치, 뽑기 티켓 |

- **항목별 판정 표.** 학생 결과 화면에 가로 6칸 표로 어느 항목이 달성·미흡·애매인지 보여 준다.
  칸 이름과 순서는 `certCheck.js`의 `CHECK_LABELS` 한 곳이 정하고 **학생 화면과 어드민이 같이
  쓴다**(두 곳에 따로 적으면 선생님이 보는 항목과 학생이 본 항목이 갈린다). 기계 검사에서 걸려
  AI까지 가지 않은 건은 `checks`가 비어 있어 표를 그리지 않고 사유만 보여 준다.
- **같은 날 내 기록은 항상 한 건만 남는다 (2026-10-15, 키를 고정했다).** 저장 키가 push id가
  아니라 **`학번_날짜`** 이고(`hismile/index.html`의 `certKey`), 같은 날 다시 내면 같은 자리를
  덮어쓴다. **다시 push로 바꾸지 말 것.**
  - 그전에는 push로 넣고 "같은 날 내 보류를 지우는" 루프를 돌렸는데 **한 번도 동작하지 않았다.**
    학생에게는 Firebase Auth 세션이 없고(`shared/auth.js`는 학번·이름 검증만 한다) 삭제는
    `newData.exists()`가 false라 규칙 `"auth != null || newData.exists()"`에 막혔으며, 그 실패는
    `catch`의 `console.warn`으로 삼켜졌다. 그래서 한 학생이 하루에 보류를 열 몇 건씩 쌓았다.
    덮어쓰기는 `newData`가 있어 규칙을 손대지 않고도 통과한다 — 학생에게 삭제 권한을 주지
    않으려고 이 길을 골랐다.
  - 고정 키를 쓰면서 push id로 시간순을 알 수 없게 돼 제출 시각을 **`ts`(ms, 서버 시각 보정)** 로
    적는다. 어드민 목록 정렬(`hismile/admin.html`의 `byIdDesc`)과 LMS 대시보드의 "새 인증 N"
    판정(`lms/admin.js`의 `dbCertSeen`)이 `ts`를 먼저 보고, `ts`가 없는 옛 기록만 예전처럼
    push id를 코드 단위로 비교한다. `lms_db_cert_seen`에 남아 있던 push id 문자열은 숫자가
    아니면 기준 없음으로 보고 다시 잡는다.
  - 옛 push id 기록은 그대로 남아 있다. 이미 쌓인 중복은 어드민 CERTS의
    **[같은 날 중복 정리]**(`cleanDupCerts`)로 걷어낸다 — 학번과 날짜로 묶어 통과가 있으면 그
    묶음의 보류를 전부, 전부 보류면 마지막 한 건만 남기고 지운다. 통과 기록은 지우지 않는다.
- **하루 제출 횟수에 상한이 있다 (2026-10-15).** `AI_TRIES_PER_DAY`(3)를 넘기면 AI를 부르지
  않고 바로 보류로 넣고, `SUBMITS_PER_DAY`(6)를 넘기면 토스트만 띄우고 받지 않는다. 몇 번째
  제출인지는 기록의 `tries`에 적히고 어드민 인증 카드에도 보인다. **남은 횟수를 학생 화면에
  안내하지 않는다** — 검증 규칙을 알려 주면 그 선까지 긁어 보게 된다.
- **같은 날 안에서 고쳐 내는 길을 막지 않는다.** `precheck`에 `today`를 넘겨 **오늘 낸 내 기록은
  중복 사진·글 검사에서 뺀다**. 예전에는 안내를 보고 사진은 그대로 두고 글만 고쳐 내면 방금
  남은 내 보류의 `photoHash`에 걸려 '같은 사진' 보류가 또 떴다. 어제 이전 내 기록과 다른 학생
  기록은 그대로 본다 — 막아야 할 것은 그쪽이다.
- **[선생님께 직접 제출하기]** — 판정까지 가지 못하고 제출 자체가 끝나지 않았을 때(사진 읽기·
  업로드·통신 오류) 결과 칸에 나오는 버튼이다. AI를 거치지 않고 바로 보류로 넣는다. 예전에는
  토스트만 뜨고 아무 기록도 남지 않아 학생이 될 때까지 다시 눌러야 했다. 사진 업로드가
  실패해도 글만이라도 남긴다(선생님이 학생을 불러 확인할 수 있게).
- **어드민 [반려] 버튼은 없앴다.** 반려가 곧 보류라 누를 의미가 없다. 정말 아닌 것은 [기록 삭제]로
  지운다. 통과 건의 [보류로 내리기]는 그대로다(누적 -1일, 경험치 회수).
- 판정 모델은 **`claude-haiku-4-5-20251001`** 이다(2026-10-12에 `claude-opus-5-5`에서 내렸다).
  미흡이 실패가 아니라 보류로 가므로 판정이 조금 무뎌도 선생님이 걸러 낼 수 있다.
- `writing_ok` 기준은 **느슨하다.** 개념·사건 이름이 **하나라도** 있고 느낀 점이 오늘 공부와
  이어지면 통과다(예전엔 이름 2개 이상 + 생각이 드러날 것을 요구해 너무 빡셌다). 애매하면
  `yes`로 하라고 프롬프트에 못박아 두었다 — 글솜씨를 보는 자리가 아니라 칸만 채운 글을
  걸러 내는 자리다.
- 학생 화면의 [통과 기준] 안내와 입력칸 안내 문구는 `certCheck.js`의 프롬프트와 **같은 기준을
  적어야 한다**(한쪽만 고치면 안내와 판정이 어긋난다).

## 공지 본문 서식 (`lms/index.js`의 `annFormat`)

| 쓰는 법 | 결과 |
|---------|------|
| `**굵게**` | `<strong>` |
| `((글자))` | 강조색(주황) |
| `((빨강:글자))` | 이름 붙인 색 — 빨강 / 파랑 / 초록 / 보라 / 주황 |

- 색 이름은 `ANN_COLORS` **화이트리스트로만** 통과시킨다. 본문이 `style`에 임의의 값을 꽂을 수 있으면 공지가 CSS를 쓰는 통로가 되기 때문이다. 모르는 이름이 오면 바꾸지 않고 원문 그대로 둔다(선생님이 오타를 바로 알아보게).
- **반드시 `esc()`를 거친 문자열을 넘긴다.** 순서는 esc → 서식 → 링크다. 링크 정규식이 `<`를 안 먹으므로 앞서 만든 태그를 넘어가 잡아먹지 않는다.
- `**`와 마찬가지로 **한 줄 안에서만** 걸린다. 줄을 넘기면 안 걸리는 게 의도다(닫는 표시를 깜빡했을 때 글 전체가 물드는 걸 막는다).

## 공지 댓글 막기 (2026-10-10)

공지 작성 폼의 **댓글 막기** 체크가 `announcements.commentsOff = true`를 쓴다. 학생 화면(`lms/index.js` `renderAnnCmForm`)은 입력 칸을 감추고 "이 공지는 댓글을 달 수 없어요"를 띄우며, 이미 달린 댓글은 그대로 보인다. 화면만 가리는 게 아니라 `firestore.rules`의 `annCommentsOff()`가 새 댓글 생성을 막는다 — **규칙은 GitHub Pages로 배포되지 않으므로 `firebase deploy --only firestore:rules`를 따로 해야 한다.**

어드민 공지 목록은 대시보드와 설정 NOTICE 모두 댓글 수 칸을 보여 준다. 댓글을 막은 글은 숫자 옆에 자물쇠가 붙는다. 대시보드에서 숫자를 누르면 본문과 댓글이 같이 펼쳐진다.

## 학습 활동 이용 시간 (2026-10-09)

**히스토리 마일리지, 타이핑 복습, OX 퀴즈는 평일 15:00~24:00, 주말과 공휴일 06:00~24:00(KST)에만 열린다.** 규칙은 `shared/util.js`의 `studyClosedReason(ms, holidays)` 한 곳뿐이다(예전 `typingBlockReason`의 "평일 08:30~15:00만 차단" 규칙은 없앴다).

- 시각은 언제나 RTDB 서버 시각(`Date.now() + .info/serverTimeOffset`)을 KST로 옮겨 판정한다. 기기 시계나 `toISOString()`(UTC) 날짜를 그대로 쓰지 말 것.
- 공휴일 목록은 `settings/holidays`(`{dates:['YYYY-MM-DD']}`)이고 LMS 어드민 **설정 SYSTEM의 [공휴일 지정]**에서 추가하거나 지운다. 재량휴업일도 여기에 넣는다. 문서가 없으면 `DEFAULT_HOLIDAYS`(2026년 공휴일 + 11/19, 11/20 재량휴업일)를 쓴다.
- `util.js`는 페이지마다 `?v=`가 달라 모듈 인스턴스가 따로 생기므로 공휴일을 모듈 상태로 들고 있지 않는다. 각 페이지가 `loadHolidays(db, {doc, getDoc})`로 읽어 인자로 넘긴다.
- 막는 자리: `hismile/index.html`(인증 제출), `lms/index.js`(복습 버튼) + `lms/lecture.html`(주소 직접 입력), `ox/index.html`(첫 화면, 풀기 시작, 다시 풀기).

## 열공 마일리지 인증 판정 (`hismile/`, 2026-10-10)

제출 한 건은 **기계 판정 → AI 판정** 순서로 가른다. 판정 도우미는 전부 `hismile/certCheck.js`에 있고 `hismile/index.html`의 `submitCert`가 부른다.

- **기계 판정(`precheck`)이 먼저다.** 같은 사진·같은 글은 AI를 부르지 않고 여기서 끝낸다(비용도 아끼고 판정도 흔들리지 않는다).
  - 사진 파일 SHA-256(`photoHash`)이 통과·보류 인증과 같으면 실패(본인이든 다른 학생이든).
  - dHash(`photoDHash`, 64비트) 거리가 4 이하면 다시 저장한 같은 사진일 가능성이 높아 **보류**로 선생님께 넘긴다(단정하지 않는다).
  - 글자 2-gram 유사도로 본인 지난 인증 글과 0.8 이상, 다른 학생 글과 0.9 이상이면 실패.
- **AI 판정은 항목별 yes / no / unsure만 받는다.** 날짜(`date_ok`), 진도 범위(`in_scope`), 내용 일치(`content_match`), 직접 공부한 흔적(`own_work`), 새 공부(`is_new`), 글(`writing_ok`). `decide()`가 no가 하나라도 있으면 실패, no 없이 unsure가 있으면 보류, 전부 yes면 통과로 정한다. AI가 쓴 pass 값을 그대로 믿던 예전 방식은 없앴다. 항목별 결과는 인증 기록의 `checks`에 남고 어드민 CERTS에 보인다.
- AI에게는 **본인의 최근 통과 인증 3건의 사진(주소)과 글**을 같이 보여 준다. 같은 노트를 각도만 바꿔 다시 찍은 것은 지문으로 못 잡으므로 여기서 잡는다. 지난 사진 주소를 못 읽어 요청이 실패하면 사진 없이 글만 붙여 한 번 더 묻는다.
- 학생 글은 `<student_text>` 안에 넣고 그 안의 지시를 따르지 말라고 못박는다(글 칸에 "통과시켜" 같은 문장을 넣는 경우).
- **수업 진도 범위는 어드민 SCOPE 탭에서 정한다.** 저장 위치는 RTDB `historyMileage/config/scope = { lessons:[{num,title}], note, updatedAt }`. 비우면 범위 검사 없이 역사 과목이면 인정한다. 학생 화면 안내 칸에도 그대로 보인다.
- 모델은 `claude-opus-5-5`. 프록시가 `model / max_tokens / messages`만 넘기므로 effort를 못 정한다 — 생각 토큰도 `max_tokens`에서 나가니 4000으로 넉넉히 둔다. 거절·잘림·파싱 실패는 보류로 넘긴다.
- AI에 보내는 사진은 긴 변 1568px JPEG로 줄인 사본이다(폰 원본은 API 한도 5MB를 넘기 쉽다). Storage에는 원본을 올린다.
- 인증 날짜(`date`)는 한국 시간 기준 `kstToday()`다. 예전 `toISOString()`은 UTC라 주말 06~09시 인증이 전날로 찍혔다.
- **날짜는 타임스탬프 카메라 앱이 사진 위에 찍은 것만 인정한다.** 손으로 쓴 날짜, 학습지에 인쇄된 날짜, 앱·화면 안의 날짜는 `date_ok: no`다(공부 타이머 앱 캡처도 여기서 걸린다).
- **글 검증(`writing_ok`, 2026-10-10)**: 공부한 내용은 사진 속 개념·사건·인물을 2개 이상 들어 설명해야 하고, 느낀 점은 그날 내용과 이어진 생각이어야 한다. "24강 복습", "뿌듯했다"류는 실패. AI는 글을 고쳐 쓰지 않고 빠진 것만 `writing_feedback`으로 알려 준다. 글자 수 하한은 공부한 내용 30자, 느낀 점 20자(공백 제외).
- 입력 칸 예시 문장은 수업 진도와 **다른 시대**(고려)로 둔다. 같은 시대면 학생이 그대로 베낀다.
- **선생님 검토(승인·반려·회수)는 `hismile/certReview.js`의 `reviewCert` 한 곳에서 한다.** 화면은 hismile 어드민 CERTS(통과/보류/실패 서브메뉴)뿐이다. 인증 기록·누적 일수·경험치를 한 번의 다중 경로 update로 쓴다.
- **LMS 대시보드에는 목록을 두지 않는다.** 상단 통계 줄의 "열공 마일리지 검토" 칩(채점 대기 옆)에 보류·실패 건수만 있고, 누르면 `hismile/admin.html?tab=certs&r=pending|fail`을 앱 어드민으로 연다. 새로 들어온 인증은 "새 인증 N" 표시가 붙는데, 기준은 그 브라우저 localStorage `lms_db_cert_seen`의 마지막 본 push id다(처음 여는 브라우저는 그 시점을 기준으로 잡는다). 앱 어드민을 닫으면 건수를 다시 센다.
  - 통과로 바꾸면 +1일, 경험치는 **선생님이 인증 카드의 입력 칸에 적은 값**이다. 칸에는 회수했던 건(`revoked.xp`)이면 그 금액, 처음 승인이면 지금 설정값이 미리 들어 있다(`defaultPassXp`). 통과에서 내리면 -1일, 그 인증으로 **실제 받은** 경험치(`grantedXp`, 없으면 그날의 `mileage` 지급 기록)를 회수한다. 설정값이 나중에 올라도 예전 인증은 예전 금액으로 회수하기 위해서다.
  - 경험치 기록은 `type:'manual', src:'mileageReview'`로 남고 LMS 경험치 기록에는 "열공 마일리지 검토"로 보인다.
  - 예전 `overrideCert`는 누적 일수만 바꾸고 경험치는 건드리지 않았다(보류 승인 시 경험치 미지급, 통과 취소 시 경험치 잔존).
- 새로 통과한 인증에는 실제 받은 경험치가 `grantedXp`로 적힌다(`addMileageXP` 결과).
- 2026-10-10 지난 인증 61건을 회수해 보류로 돌렸다: 같은 자료 재사용 17, 화면 촬영 10, 수업 진도(조선시대) 밖 30, 손으로 쓴 날짜 4. 해당 인증에는 `audit {kind: reuse|screen|scope|handdate, note}`와 `revoked {xp, days, histKey}`가 있다.

## 대시보드 로딩 2단계 (`lms/admin.js`의 `dbLoad`, 2026-10-10)

대시보드를 열 때 받는 양이 약 5MB였고(생각 체크 제출물 전체 2.7MB, 경험치 전체 0.9MB, 공지 열람 기록 0.8MB), 전부 끝나야 한 번에 그려서 "불러오는 중"이 오래 떴다.
- **1단계**: 강의·카드·생각 체크 강의·학생 명단·공지 목록만 받고 바로 그린다.
- **2단계**: 오늘 집계(경험치), 채점 대기, 공지 조회·댓글, 열공 마일리지 건수, 수업일 자동 공개를 따로 받아 끝나는 대로 그 칸만 채운다(`dbRenderSoon`). 아직인 칸은 "…"(`dbWait`).
- **채점 대기는 제출물을 다 받지 않는다.** 강의마다 `getCountFromServer`로 "전체 − thGraded==true"를 센다(채점 전 제출물엔 thGraded 필드가 없어 미채점만 바로 고를 수 없다). 테스트 학생 제출은 `id in testIds`로 받아 빼고, 미채점이 남은 강의만 제출물을 받아 가장 최근 반(`ungradedCls`)을 찾는다.
- 다시 그릴 때 학생 검색 칸 입력과 결과는 살려 둔다. 새로고침 때는 기존 화면을 둔 채 바꾼다.
- **모바일에서 느렸던 2단계를 가볍게(2026-10-13)**: 오늘 집계는 경험치 전체(0.94MB) 대신 명단 학생마다 `lastAttendance`/`lastTypingReview`/`lottery/day` 세 칸만 묻는다(`dbLoadToday`). RTDB `orderByChild`는 `database.rules.json`에 `.indexOn`이 없어 서버가 전체를 보내므로 쓰지 않았다. 공지 조회/좋아요는 열람 기록 전체(0.8MB) 대신 공지마다 `getCountFromServer`로 개수만 세고, 명단은 숫자를 눌렀을 때 그 공지 것만 받는다(`openAnnStats`). 미채점 반 찾기는 제출물 전체(강의당 0.25MB) 대신 REST `runQuery`의 `select`로 학번, 채점 여부, 제출 시각만 받는다(`fsSelectWhere`, 압축 6KB 안팎). 웹 SDK는 필드를 골라 받지 못한다.

## LMS 학생 화면이 깨져 보이지 않게 (2026-10-13)

접속이 불안정하면 HTML만 들어오고 `index.css`/`index.js`가 빠져, 로그인, 동의, 뽑기, 레벨 업 창이 꾸밈 없이 한 줄로 다 펼쳐진 화면이 떴다(서비스워커는 새 `?v=` 파일을 못 받으면 빈손으로 끝난다). 이제 `lms/index.html` 머리의 인라인 style이 html에 `lms-ready`가 붙기 전까지 본문을 숨긴다. `index.js`는 첫 줄에서 `index.css`의 `--lms-css-ok:1`을 확인해 `lms-ready`를 붙이고, 디자인이 빠졌으면 `lms-fail`을 붙인다. JS가 안 돌면 인라인 스크립트가 load 뒤 1.5초(또는 20초)에 `lms-fail`을 붙인다. `lms-fail`이면 "접속이 불안정합니다. 새로고침하여 재접속해 주세요."와 [새로고침]만 보인다. `--lms-css-ok`를 지우지 말 것.

## 뽑기 현황 (경험치 관리 > LOTTERY, 2026-10-13)

- `lms/admin.js`의 `lt*` 함수(`ltLoad`, `ltRender`). 뽑기만을 위한 기록은 따로 없고, 학생마다
  `history`에 남는 `type:'lottery'` 기록을 모아서 보여 준다. 등수는 `note` 글자("일일 뽑기 3등")에서 읽는다.
- 기간(오늘 / 최근 7일 / 전체)과 반 필터가 요약, 등수별 통계, 최근 뽑기, 학생별 참여 네 칸에 모두 걸린다.
- 설정 확률은 `LT_ADMIN_TABLE`에 학생 화면(`lms/index.js`의 `LOTTERY`)을 옮겨 적은 것이다.
  **확률표를 바꾸면 두 곳을 같이 고친다.**
- SETTINGS에 있던 "일일 뽑기 기록 초기화" 카드는 이 화면 맨 아래로 옮겼다.

## 생각 체크: 한꺼번에 들어온 글은 되돌린다 (2026-10-13)

- 휴대폰 키보드의 클립보드 칩은 `paste`도 `insertFromPaste`도 거치지 않고 평범한 타이핑처럼
  들어와 붙여넣기 차단을 빠져나갔다. 그래서 `lms/index.js`의 생각 체크 `input` 처리에서
  **한 번에 `THINK_JUMP_BLOCK`(20)자 이상 늘면 직전 글로 되돌리고** 붙여넣기 시도(`pasteTry`)로 센다.
- 실행 취소/다시 실행(`historyUndo`/`historyRedo`)은 학생 자기 글을 살리는 것이라 막지 않는다.
- 음성 입력으로 한 번에 긴 문장이 들어오는 것도 같이 막힌다(의도).
- 기준값을 바꾸면 어드민 경고(`thWriteWarnings`의 "한번에 N자", 30자부터)와의 관계도 같이 본다.
- **다른 창(`blurCount`, 2026-10-13)**: 화면 분할이나 떠 있는 창으로 AI 앱을 옆에 띄우면 화면이
  가려지지 않아 이탈(`visibilitychange`)로 안 잡힌다. 그래서 `window` blur 가운데 화면이 가려지지
  않은 것만 따로 센다. 우리 쪽 confirm/alert는 `thinkDialog()`로 감싸 세지 않는다. 알림창을 내려도
  찍힐 수 있어 채점에는 안 넣고 어드민 경고에 "다른 창 N회"로만 보여 준다.
  `firestore.rules`의 고쳐 쓰기 허용 목록에 `blurCount`를 넣었다 — **규칙을 배포해야** 고쳐 쓸 때도
  저장된다(배포 전에는 고쳐 쓸 때 그 필드만 빼고 저장한다).

## 수업 설문조사 (`survey/`, 2026-11-02 학기별 분리)
설문은 주소의 `?s=`로 학기를 고른다. **새 컬렉션을 만들지 않는다**(컬렉션 이름에 학기를 넣는 것이 금지라서).
- 목록은 `survey-core.js`의 `SURVEYS` 표 한 곳. `main`(1학기, `?s=main`) / `2026-2`(2학기). `?s=` 없이 열면 `CURRENT_SURVEY`(지금은 `2026-2`)가 뜬다. 새 설문은 표에 한 줄과 기본 문항(`DEFAULT_CONFIG_*`)을 더하고 `CURRENT_SURVEY`를 옮긴다.
- 2학기 미션 선택지는 24강 이후 강의에 연결된(`lessonNum`) LMS 미션 카드 제목 그대로다. 2학기 지필평가는 1회뿐이라 `s3q2`가 없다.
- 문항은 `survey_config/{설문 id}`. 문서가 없으면 코드의 기본 문항을 띄우고, 관리자 [설문 편집]에서 저장하는 순간 문서가 생긴다.
- 응답은 모두 `survey_responses`에 넣고 `surveyId` 필드로 가른다. **1학기 응답 153건은 이 필드가 없으므로 `main`으로 본다**(`matchesSurvey`). 통계와 개별 응답, [전체 초기화]는 지금 설문 것만 다룬다 — 초기화를 컬렉션 전체 삭제로 되돌리지 말 것(다른 학기 응답까지 지워진다).
- 같은 질문은 학기가 달라도 같은 문항 id를 쓴다(학기끼리 비교용). 2학기에 새로 생긴 복습 활동과 포인트 문항만 `sec6`/`s6q*`.

### 어드민은 따로 있다 (2026-11-02 분리)

예전에는 `index.html` 안에 숨은 오버레이였고 학생 화면 맨 아래 "관리자"를 눌러 열었다. 지금은 **`survey/admin.html`** 한 페이지이고, 학생 화면의 "관리자"는 그리로 가는 링크다(보던 학기의 `?s=`를 달고 간다).
- 파일 구성: `survey-core.js`(설문 목록과 기본 문항, Firebase, 공용 도우미 — 학생과 어드민이 같이 import) / `index.js`(학생) / `admin.js`(어드민). **문항 기본값을 고칠 자리는 `survey-core.js` 하나뿐이다.**
- 어드민 탭 넷: 설문 편집 / 미리보기 / 응답 통계 / 개별 응답. 상단 드롭다운으로 학기를 바꾼다(주소의 `?s=`가 바뀌며 다시 로드).
- 로그인은 페이지 전체를 가리는 게이트다(Firebase Auth, 다른 어드민과 같은 계정).

### 설문 편집: 섹션·문항 추가/삭제/순서 (2026-11-03)

[설문 편집] 탭에서 섹션 추가·삭제·위아래 이동, 섹션마다 문항 추가(5점 척도/복수 선택/주관식)·삭제·위아래 이동, 문항별 "필수" 끄고 켜기를 한다. 5점 척도 라벨은 `SCALE_PRESETS`(동의 정도/난도/도움 정도) 세트로 한 번에 바꿀 수 있다. [저장하기] 전까지는 메모리만 바뀌고(미리보기에는 바로 비침), 저장 안 하고 나가려 하면 브라우저가 묻는다.
- **새 문항·섹션 id는 시각 기반(`q_xxxx`, `sec_xxxx`)이다. `s4q8`처럼 번호를 이어 붙이지 말 것.** 응답이 `answers[문항 id]`로 저장되므로, 지운 문항 번호를 다시 쓰면 예전 응답이 새 문항의 답으로 잡힌다. 기존 문항 id는 절대 바꾸지 않는다(학기 비교용).
- **문항 유형은 만들 때만 고른다.** 응답이 쌓인 문항의 유형을 바꾸면 저장된 답(숫자/배열/글)과 어긋나서 일부러 막았다.
- 이미 저장된 문항·섹션을 지우면 확인을 받는다. 응답 문서 속 그 답은 남지만 통계·개별 응답·엑셀에서는 안 보인다(config에 있는 문항만 그리므로).
- 저장 전 검사(`validateConfig`): 섹션 1개 이상, 빈 섹션/빈 제목/빈 질문 불가, 척도 라벨 5칸 모두, 복수 선택은 선택지 1개 이상·빈칸 없음·**중복 금지**(답이 선택지 글자 그대로 저장돼 통계에서 구분이 안 됨).
- 필수를 끈 문항은 학생 화면에서 질문 뒤에 "(선택)"이 붙고, 그런 문항이 하나라도 있으면 시작 화면 안내 문구가 "(선택) 표시가 없는 항목은 모두 필수"로 바뀐다.

### LMS에서 열기 (2026-11-03)

설문은 LMS "각종 콘텐츠" 카드로 연다. 카드는 `cards` 컬렉션 문서일 뿐이므로 **코드에 설문 자리가 따로 없다** — 어드민의 각종 콘텐츠 탭에서 주소를 `survey/index.html?s=2026-2`로 넣어 카드를 만들고, 비공개(`locked`) 토글이나 공개일(`openAt`)로 여닫는다. 비공개 카드는 학생 허브에서 아예 안 보인다(흐린 잠금 표시도 없다).
- `lms/index.js`의 `withStudentParams()`가 각종 콘텐츠 카드 주소에 `embed=1&sid=학번&sn=이름`을 붙인다(마일리지 모달과 같은 규약). 바깥 주소(`://` 포함)에는 안 붙인다. 미션 체크 카드는 건드리지 않는다 — 미션 앱들은 자기 로그인을 쓴다.
- 설문 쪽은 `PREFILLED`(= `sid` 형식이 맞고 `sn`이 있음)일 때 시작 화면의 학번·이름 입력칸을 `.intro-who` 확인 문구로 바꾸고, [시작하기]가 바로 1번 섹션으로 간다. 세션에 남은 학번보다 주소로 온 쪽을 믿는다(같은 탭을 다른 학생이 이어 열 수 있으므로).
- `embed=1`이면 맨 아래 "관리자" 링크(`.app-footer`)를 숨긴다.
- **공개일(`openAt`, 'YYYY-MM-DD')**: 각종 콘텐츠 카드에만 있는 필드다. 적어 두면 그날 0시(KST)가 지나야 학생 허브에 나온다(`shared/util.js`의 `cardOpenAtPassed`, 테스트는 `test/util.test.mjs`). 비워 두면 예전과 똑같이 바로 나오므로 이미 있는 카드는 영향이 없다. 비공개(`locked`)가 날짜보다 먼저 걸러지므로, 공개일로 열 카드는 공개(눈 뜬 상태)로 두어야 한다.
  - 어드민 각종 콘텐츠 탭의 추가·수정 폼에 날짜 칸이 있고, 아직 날짜가 안 된 카드는 목록에 "N월 N일 공개 예정 · 아직 학생에게 안 보입니다"가 빨갛게 붙는다(눈이 떠 있어도 안 보이는 것이 헷갈려서).
  - 날짜는 `kstDate(serverNow())`로 잰다(어드민은 기기 시계로 재며, 목록 표시용이라 괜찮다). RTDB에서 서버 시차를 받기 전 아주 짧은 동안은 기기 시계를 쓰므로, 하루라도 일찍 보면 안 되는 것(시험 등)에는 쓰지 않는다. 이미 열어 둔 화면은 자정이 지나도 그대로다.
  - 2학기 설문 카드는 `openAt: '2026-11-05'`로 만들어 두었다.

### 미리보기 (`?preview=1`)

학생 화면을 그대로 쓰되 주소에 `preview=1`이 붙으면 **학번을 묻지 않고, 응답 검증 없이 모든 화면을 넘겨볼 수 있고, 제출해도 저장되지 않는다.** `&step=N`으로 아무 화면이나 바로 연다(0=시작, 1~N=섹션, N+1=제출 완료).
- 어드민 미리보기 탭은 이걸 iframe으로 띄우고 섹션 바로가기 버튼을 붙인 것이다.
- iframe이 뜨면 `survey-preview-ready`를 부모에게 보내고, 어드민이 **지금 편집 중인(저장 전) config**를 `survey-preview-config`로 돌려준다. 그래서 저장하기 전에도 고친 문항이 그대로 비친다. 학생이 화면을 넘기면 `survey-preview-step`으로 알려 위쪽 버튼 표시를 맞춘다.
- 미리보기는 sessionStorage에 아무것도 쓰지 않는다(학생 진행 상황을 덮어쓰지 않게).
- `survey/_preview.html`은 PC 1440 / 패드 820 / 폰 390을 한 화면에 나란히 띄우는 개발용 도구다(`npm run preview` 뒤 `/hoistory/survey/_preview.html`).

