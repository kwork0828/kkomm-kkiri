# AGENTS.md: 커넥트드림 홈페이지 작업 규칙 (AI 도구 공통)

이 저장소를 수정하는 AI 에이전트(Codex, Claude Code, Aside 등)는 작업 전에 이 파일을 먼저 읽습니다.

## 브랜드와 사람
- 이름: **커넥트드림**(ConnectDream) 하나만 씁니다. 사업자 상호도 같습니다. 슬로건: "AI로 꿈을 잇고 함께 이루는 사람들, 커넥트드림입니다."
- 옛 이름 "꿈끼리AI"는 2026-12-25에 화면, 메일 제목, 검색용 정보, 공유 이미지, PDF에서 모두 뺐습니다. 새로 쓰지 않습니다. 다른 저장소나 도구에서 만든 파일(`haru/`, `ax/`, `ax-course.html`)을 넣은 뒤에는 `git grep -n 꿈끼리 -- "*.html" "*.js" "*.txt" "*.webmanifest"`로 다시 들어오지 않았는지 봅니다. `haru.kkoomkiri.com`(교실 주소), `kkoomkiri.com`(다른 사이트)은 실제 주소라 그대로 둡니다. 인스타그램은 @connectdream.kr(2026-12-25), 스레드는 @connectdream_ai입니다(2026-12-30).
- 강사: 황준식 · 한국미래교육연구소 대표 · AI 교육·업무자동화. 연락: 010-7926-3160, lovesj1978@naver.com, 링크 모음 https://connectdream.kr/links, 유튜브 @connectdream
- 응답·문구는 한국어, 쉬운 존댓말. 경력·자격은 홈 하단 `#about`에 실제 제공 자료 그대로만 쓰고 지어내지 않습니다.

## 구조 원칙
- 빌드 없는 정적 HTML/CSS/JS. 프레임워크·서버 코드·추적 스크립트를 추가하지 않습니다.
- 개인정보를 받는 곳은 회원가입·로그인·내 강의(`login.html`, `classroom.html`)뿐입니다. 적은 내용은 이 저장소나 사이트에 저장하지 않고 교실 서버(`https://haru.kkoomkiri.com/site/...`)로만 보냅니다. 다른 개인정보 폼은 새로 만들지 않습니다.
- `privacy.html`은 약속입니다. 모으는 정보, 지우는 때, 맡기는 곳을 바꾸면 `privacy.html`, 가입 화면의 안내, 교실의 정리 규칙(비공개 저장소 `classroom/src/admin.js`의 `sweep`)을 함께 고칩니다. 실제와 다르게 적지 않습니다. `terms.html`과 `refund.html`을 바꿀 때는 사용자에게 먼저 묻고, 시행 7일 전(불리한 것은 30일 전)에 `notices.html`에 알립니다.
- 취소·환불·탈퇴는 가입과 신청만큼 쉬워야 합니다. "내 강의"의 신청 단추를 없애거나 숨기지 않고, 까닭을 묻거나 되묻는 창을 끼워 넣지 않습니다.
- 상단 고정 메뉴는 모든 페이지에서 동일: 무료 강의 · 유료 과정 · AI/AX 솔루션 · 수준진단 · 내 강의 · 커넥트드림 소개(about.html) · 강사 소개 · 커넥트드림 LINK. 오른쪽 단추는 로그인 전에는 "로그인", 로그인한 뒤에는 "내 강의"입니다.
- 무료 = 커넥트드림 30일 챌린지(텍스트 실습 전부 공개). 유료 = 하루 한 장 바이브코딩 12주 72장(1·2장만 실습까지 공개). 1기: 베이직 190,000원, 스탠다드 390,000원. 개강 2027년 2월 15일. 정가와 할인율은 적지 않음. 학습 시간은 "27시간"으로 적고, 작품 만드는 시간은 따로라고 함께 밝힘. 72장은 이 저장소가 아니라 수강생 교실(`haru.kkoomkiri.com`)에만 있음. 신청 단추는 `apply.html`로 가고, 로그인한 뒤 래피드 https://www.latpeed.com/products/vz7_3 에서 결제. 가격·링크·개강일 변경 시 index.html·paid-course.html(둘 다 화면과 JSON-LD)·academy-data.js의 `course`·refund.html·notices.html·llms.txt를 함께 수정.
- 유료 교재 본문은 이 공개 저장소에 올리지 않습니다. 여기에는 제목, 목표, 만들 것, 오늘의 질문만 둡니다. 체험판(`haru/`)의 1·2장만 예외입니다.
- `haru/`는 비공개 저장소 `daily-vibecoding`의 `도구/홈페이지판.mjs`가 만든 체험판입니다. 여기서 직접 고치지 말고 원본을 고친 뒤 다시 만들어 넣습니다. 교재 화면이라 상단 메뉴와 `kk-theme.css` 토큰 규칙은 적용하지 않습니다.
- 옛 챌린지 주소(`/#/day/N`)와 진도 키(`green-ai-7day-v1`)를 깨지 않습니다.
- 실습 예시는 가상 자료만. 타 사이트(오토프로그, 실로노무, 트루러닝, 제대로AI)의 문장·영상·예제를 복사하지 않고 구조만 참고합니다(`docs/curriculum-benchmark.md`).

## 디자인 기준 (v3)
- 색·글자 크기·간격·버튼은 `kk-theme.css` 맨 위 토큰만 고칩니다. 홈은 `home.css`, 소개는 `about-v2.css`가 토큰을 가져다 씁니다. 페이지마다 새 색이나 새 버튼을 만들지 않습니다.
- 모바일 기준: 글자 14px 이상(본문 16~17px), 누르는 곳 44px 이상, 첫 화면에 주 버튼 1개. 이모지 아이콘은 쓰지 않습니다.
- `site.js`는 모든 페이지 공통(메뉴 위치, 상담 버튼 숨김, 목록 접기)입니다.
- 사이트 안 링크는 상대 주소로 적고, canonical·og:url은 `https://connectdream.kr/페이지`(.html 없이)로 통일합니다. (운영 `main` → kkoomkiri.com / Cloudflare Pages, `connectdream-v4` → connectdream.kr / GitHub Pages)

## 작업 방식
- 수정 후 PC(1366px)와 모바일(390px, 320px)에서 가로 넘침이 없는지 확인합니다.
- 커밋 메시지는 한국어로 무엇을 바꿨는지 한 줄. `main`에 push하면 연결된 호스팅이 자동 배포되므로, 큰 변경은 브랜치에서 미리보기 후 병합합니다.
- 운영 상세는 `docs/operations.md`를 따릅니다.
- 로고는 2026-12-29 확정한 버건디(`#6E1423`) v2 로고입니다. 머리글은 `img/connectdream-logo.png`, SNS 프로필·검색용은 `img/connectdream-logo-square.png`, 공유 그림은 `og.png`(1200×630, 흰 바탕 가운데 로고)입니다. 탭과 앱 아이콘은 로고의 비상구와 C·D 심볼만 쓴 `icons/`의 그림이고 루트 `favicon.ico`도 있습니다. 링크 모음 페이지 본문의 새싹 표시(`dream-mark.svg`)는 2026-12-25 사용자 요청에 따라 그대로 둡니다.
