# AGENTS.md — 꿈끼리AI 작업 규칙 (AI 도구 공통)

이 저장소를 수정하는 AI 에이전트(Codex, Claude Code, Aside 등)는 작업 전에 이 파일을 먼저 읽습니다.

## 브랜드와 사람
- 브랜드: **꿈끼리AI** (SNS·사업자 통일 예정). 슬로건: "AI 로 꿈을 꾸고 이루는 사람들끼리, 꿈끼리 AI 입니다."
- 사업자 상호: **커넥트드림**(ConnectDream). 꿈끼리AI는 커넥트드림이 운영하는 AI 교육 브랜드로 적고, 하단 문구도 이 관계를 따릅니다.
- 강사: 황준식 · 한국미래교육연구소 대표 · AI 교육·업무자동화. 연락: 010-7926-3160, lovesj1978@naver.com, 인포크 https://link.inpock.co.kr/kkoomkiri, 유튜브 @koom_kiri
- 응답·문구는 한국어, 쉬운 존댓말. 경력·자격은 홈 하단 `#about`에 실제 제공 자료 그대로만 쓰고 지어내지 않습니다.

## 구조 원칙
- 빌드 없는 정적 HTML/CSS/JS. 프레임워크·서버 코드·추적 스크립트·개인정보 수집 폼을 추가하지 않습니다.
- 상단 고정 메뉴는 모든 페이지에서 동일: 무료 강의 · 유료 과정 · AI/AX 솔루션 · 수준진단 · 내 강의 · 커넥트드림 소개(about.html) · 강사 소개 · 꿈끼리 LINK.
- 무료 = 꿈끼리AI 30일 챌린지(텍스트 실습 전부 공개). 유료 = 하루 한 장 바이브코딩 12주 72장(1·2장만 실습까지 공개). 1기 20% 할인: 베이직 490,000원(정가 612,500), 스탠다드 790,000원(정가 987,500). 결제는 둘 다 래피드 https://www.latpeed.com/products/vz7_3. 가격·링크·개강일 변경 시 index.html·paid-course.html(둘 다 화면과 JSON-LD)·academy-data.js의 `course`·refund.html·notices.html·llms.txt를 함께 수정.
- 유료 교재 본문은 이 공개 저장소에 올리지 않습니다. 여기에는 제목, 목표, 만들 것, 오늘의 질문만 둡니다. 체험판(`haru/`)의 1·2장만 예외입니다.
- `haru/`는 비공개 저장소 `daily-vibecoding`의 `도구/홈페이지판.mjs`가 만든 체험판입니다. 여기서 직접 고치지 말고 원본을 고친 뒤 다시 만들어 넣습니다. 교재 화면이라 상단 메뉴와 `kk-theme.css` 토큰 규칙은 적용하지 않습니다.
- 옛 챌린지 주소(`/#/day/N`)와 진도 키(`green-ai-7day-v1`)를 깨지 않습니다.
- 실습 예시는 가상 자료만. 타 사이트(오토프로그, 실로노무, 트루러닝, 제대로AI)의 문장·영상·예제를 복사하지 않고 구조만 참고합니다(`docs/curriculum-benchmark.md`).

## 디자인 기준 (v3)
- 색·글자 크기·간격·버튼은 `kk-theme.css` 맨 위 토큰만 고칩니다. 홈은 `home.css`, 소개는 `about-v2.css`가 토큰을 가져다 씁니다. 페이지마다 새 색이나 새 버튼을 만들지 않습니다.
- 모바일 기준: 글자 14px 이상(본문 16~17px), 누르는 곳 44px 이상, 첫 화면에 주 버튼 1개. 이모지 아이콘은 쓰지 않습니다.
- `site.js`는 모든 페이지 공통(메뉴 위치, 상담 버튼 숨김, 목록 접기, connectdream.kr 주소일 때 이름 표시)입니다.
- 사이트 안 링크는 상대 주소로 적고, canonical·og:url은 `https://connectdream.kr/페이지`(.html 없이)로 통일합니다. (운영 `main` → kkoomkiri.com / Cloudflare Pages, `connectdream-v4` → connectdream.kr / GitHub Pages)

## 작업 방식
- 수정 후 PC(1366px)와 모바일(390px, 320px)에서 가로 넘침이 없는지 확인합니다.
- 커밋 메시지는 한국어로 무엇을 바꿨는지 한 줄. `main`에 push하면 연결된 호스팅이 자동 배포되므로, 큰 변경은 브랜치에서 미리보기 후 병합합니다.
- 운영 상세는 `docs/operations.md`를 따릅니다.
