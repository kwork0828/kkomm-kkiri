# 그린 AI 챌린지 (green-ai-challenge)

`https://green-ai-challenge.vercel.app` 에 배포된 Vercel 프로젝트 `site`의 소스를 그대로 옮긴 저장소입니다.

- 원본 배포: Vercel 프로젝트 `site` (프로덕션 배포 `3d164Ps8H`, 2026-12-01 경 `vercel deploy` CLI로 배포)
- 배포 URL: https://green-ai-challenge.vercel.app
- 소스 회수: Vercel 배포 화면의 Source 탭에 있는 7개 파일을 배포 URL에서 그대로 내려받아 옮겼습니다. 빌드 과정이 없는 정적 사이트라 배포본이 곧 소스입니다.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 화면 골격. `#/`, `#/about`, `#/me` 해시 라우팅 |
| `style.css` | 전체 스타일 (Pretendard CDN 사용) |
| `data.js` | 사이트 설정 + 1주차 실습 8개 콘텐츠 (`window.SITE`) |
| `app.js` | 화면 렌더링, 진도 저장(localStorage 키 `green-ai-7day-v1`) |
| `chase.js` | DAY 4 실습 데모(보고서 변환 예시) |
| `game.js` | 미니 게임/데모 |
| `keys.js` | 참가 인증키의 SHA-256 지문 목록(`window.KEY_HASHES`). 원문 키는 들어 있지 않습니다. |

## 로컬에서 보기

빌드 도구가 필요 없는 정적 사이트입니다.

```bash
# 아무 정적 서버나 사용
python3 -m http.server 8000
# → http://localhost:8000
```

## 배포

Vercel에 GitHub 저장소를 연결하면 `main` 브랜치 push 시 자동 배포됩니다.
프로젝트 설정에서 Framework Preset은 `Other`, Build Command는 비움, Output Directory는 `.`(또는 비움)으로 두면 됩니다.

## 참고 (원본 배포에 없던 것들)

- `keys.js` 맨 위 주석이 가리키는 `tools/make-keys.js`(인증키 지문 생성 스크립트)는 배포본에 포함되어 있지 않습니다.
- `data.js` 주석이 참조하는 `docs/실습자료_리뉴얼.md` 원본 문서도 배포본에는 없습니다.
