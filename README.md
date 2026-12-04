# 꿈끼리AI 홈페이지

> AI 로 꿈을 꾸고 이루는 사람들끼리, 꿈끼리 AI 입니다.

황준식 강사의 실무 AI 교육 사이트입니다. 빌드 과정이 없는 **정적 사이트**라 이 저장소의 파일이 그대로 배포본입니다.

- 운영 목표 주소: https://kkoomkiri.com (Cloudflare Pages)
- 이전 공개본: https://kkoomkiri-ai-site-v2.vercel.app · 검토본: https://kkoomkiri-academy-review.vercel.app

## 다른 노트북에서 이어서 작업하기

```bash
git clone https://github.com/kwork0828/kkomm-kkiri.git
cd kkomm-kkiri
git pull            # 이미 받아둔 경우 최신으로 맞추기
```

1. 폴더를 VS Code로 열고 `index.html`을 Live Preview(또는 `npx serve .`, `python -m http.server 8000`)로 엽니다.
2. AI 도구(Codex, Claude Code, Aside 등)에게는 먼저 **`AGENTS.md`를 읽으라고** 하세요. 작업 규칙과 지금까지의 결정 사항이 정리돼 있습니다.
3. 수정 후 `git add . && git commit -m "변경 내용" && git push` 하면 연결된 호스팅이 자동 배포합니다.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html`, `dream.css`, `dream.js` | 홈(브랜드, 무료·유료 카드, 강사 소개, 출강 문의) |
| `brand-config.js` | 인포크·유튜브·문의·모집/판매 링크 설정 |
| `free-course.html`, `paid-course.html`, `lesson.html`, `classroom.html` | 무료 30일 챌린지, 유료 12강, 강의 상세, 내 강의 |
| `academy-data.js`, `academy.js`, `academy.css`, `academy-videos.js` | 강의 원고 데이터, 검색·진도, 강의별 유튜브 ID |
| `assessment.html`, `assessment.js` | 12문항 AI 활용 수준진단 |
| `notices.html` | 공지사항(정적) |
| `refund.html` | 결제·환불 규정 |
| `challenge.html`, `app.js`, `data.js`, `game.js`, `chase.js`, `keys.js`, `style.css` | 기존 그린 AI 7일 챌린지(옛 `/#/day/N` 주소 호환) |
| `docs/` | 커리큘럼 벤치마킹, 촬영 가이드, 운영 가이드 |

## 자주 하는 수정

- **유튜브 영상 연결**: `academy-videos.js`에 `'free-1': '영상ID11자리'` 형식으로 추가
- **공지 올리기**: `notices.html`의 `<article class="panel">` 블록을 복사해 위에 추가
- **유료 결제**: 페이앱 결제링크(`https://www.payapp.kr/L/z4ppSC`)가 `index.html`·`paid-course.html`에 들어 있습니다. 가격·링크 변경 시 `refund.html`·`notices.html`도 함께 수정
- **환불규정**: `refund.html`

진도는 로그인 없이 브라우저 `localStorage`(`dream-academy-v1`, 옛 챌린지는 `green-ai-7day-v1`)에 저장되므로 기기·도메인 간에 옮겨지지 않습니다.
