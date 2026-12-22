# 운영 가이드

## 배포 구조 (목표)
- **connectdream.kr**: GitHub `kwork0828/kkomm-kkiri` `connectdream-v4` 브랜치 → **GitHub Pages** (루트 `CNAME`=`connectdream.kr`, `.nojekyll`). DNS는 가비아에서 A `185.199.108.153`~`111.153` · `www` CNAME `kwork0828.github.io`.
- GitHub `kwork0828/kkomm-kkiri` `main` → **Cloudflare Pages** 자동 배포 → 도메인 **kkoomkiri.com** (+ `www` → 본 도메인으로 이동)
- Cloudflare Pages 설정: Framework preset `None`, Build command 비움, Build output directory `/`(루트)
- 정적 파일 요청은 무료 플랜에서 무제한이며, 상업 사이트 운영이 가능합니다. Vercel Hobby는 개인·비상업용이라 공식 운영에는 쓰지 않습니다.

## 도메인
- kkoomkiri.com: Cloudflare Registrar(원가, .com 연 약 $11.17). **자동 갱신 켜기**, 결제 카드 만료일 관리.
- 명함 QR은 인포크(https://link.inpock.co.kr/kkoomkiri)에 연결하고, 인포크 첫 버튼을 https://kkoomkiri.com 으로 둡니다.

## 기존 Vercel 프로젝트
- `site`(green-ai-challenge.vercel.app)는 이 저장소 `main`과 연결돼 있어 push 시 함께 갱신됩니다. Cloudflare 이전이 끝나면 Vercel 쪽 Git 연결을 끊거나 프로젝트를 정리합니다.
- `kkoomkiri-ai-site-v2`, `kkoomkiri-academy-review`는 이전 공개본·검토본입니다. 새 도메인 안착 후 정리합니다.

## 결제 (2026-12-04 개설)
- 페이앱 개인판매자 계정 `kkoomkiri` (비사업자 카드 수수료 4.0%, VAT 별도, 정산 D+3, 비실물은 서류·업종 심사 후 정산, 보증보험 요청 가능)
- 결제링크: https://www.payapp.kr/L/z4ppSC — 상품 "AI 업무자동화 실전반 1기 (12강)", 99,000원
- 결제 알림이 오면 24시간 안에 결제자에게 개강 일정·수강 방법 문자 안내(사이트·결제완료 문구에 약속됨)
- 2026-12-23 유료 과정을 「하루 한 장 바이브코딩」(12주 72장)으로 바꿈. 결제사 상품(래피드 `vz7_3`, 페이앱 `z4ppSC`)의 이름·기간·구성은 옛 과정 그대로라 따로 고쳐야 함
- 환불: refund.html 기준(개강 전 전액, 개강 뒤에는 열어 본 장의 몫을 빼고 환불). 페이앱 관리자 > 결제현황에서 결제 취소
- 사업자등록·통신판매업 신고 후에는 토스페이먼츠 등 PG로 옮기고 사업자 정보를 푸터에 표시합니다. 개인은 6개월간 20회 미만·1,200만 원 미만이면 통신판매업 신고 면제 범위입니다.
- 유료 자료는 공개 저장소가 아니라 권한 관리가 되는 곳(비공개 링크·라이브 수업)으로 제공합니다.
- 체험판(`haru/`, 1·2장)은 비공개 저장소 `daily-vibecoding`에서 `node 도구/홈페이지판.mjs <이 저장소>/haru`로 다시 만듭니다. 72장이 모두 든 수강생판(`--all`)은 이 저장소에 넣지 않습니다.
