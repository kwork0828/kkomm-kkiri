# 운영 가이드

## 배포 구조 (목표)
- GitHub `kwork0828/kkomm-kkiri` `main` → **Cloudflare Pages** 자동 배포 → 도메인 **kkoomkiri.com** (+ `www` → 본 도메인으로 이동)
- Cloudflare Pages 설정: Framework preset `None`, Build command 비움, Build output directory `/`(루트)
- 정적 파일 요청은 무료 플랜에서 무제한이며, 상업 사이트 운영이 가능합니다. Vercel Hobby는 개인·비상업용이라 공식 운영에는 쓰지 않습니다.

## 도메인
- kkoomkiri.com: Cloudflare Registrar(원가, .com 연 약 $11.17). **자동 갱신 켜기**, 결제 카드 만료일 관리.
- 명함 QR은 인포크(https://link.inpock.co.kr/kkoomkiri)에 연결하고, 인포크 첫 버튼을 https://kkoomkiri.com 으로 둡니다.

## 기존 Vercel 프로젝트
- `site`(green-ai-challenge.vercel.app)는 이 저장소 `main`과 연결돼 있어 push 시 함께 갱신됩니다. Cloudflare 이전이 끝나면 Vercel 쪽 Git 연결을 끊거나 프로젝트를 정리합니다.
- `kkoomkiri-ai-site-v2`, `kkoomkiri-academy-review`는 이전 공개본·검토본입니다. 새 도메인 안착 후 정리합니다.

## 모집·판매를 열 때
일정·수강료·제공 범위·환불 기준을 확정한 판매 페이지를 먼저 만들고 `brand-config.js`의 `checkoutUrl`과 `courseFacts`를 함께 입력합니다. 유료 자료는 이 공개 저장소가 아니라 권한 관리가 되는 플랫폼에 둡니다.
