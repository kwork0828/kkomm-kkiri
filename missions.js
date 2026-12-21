/* 꿈끼리AI 보너스 실전 과제 — 데이터 + 체크판(브라우저 저장, 서버·로그인 없음) */
(() => {
  'use strict';
  const KEY = 'kk-missions-v1';

  const MISSIONS = [
    {
      id: 'm1', no: '01', cat: '돈 아끼기', level: '하', time: '30분',
      title: '구독료 지도 만들기',
      spark: '쓰던 유료 앱을 하나씩 직접 만들어 매달 나가는 구독을 8개까지 줄인 개발자',
      summary: '메일함에 흩어진 결제 메일을 모아 AI에게 표로 정리시키고, 겹치는 구독 하나를 찾아 끊습니다.',
      prep: ['ChatGPT·Claude·Gemini 중 하나', '내 메일함(또는 카드사 결제 문자)'],
      output: '월 구독 표 1장 + 이번 달에 끊을 구독 1개',
      steps: [
        '메일함 검색창에 영수증 OR 결제 OR 구독 OR receipt 를 넣고 최근 6개월 메일을 찾습니다.',
        '메일 제목·날짜·금액만 복사합니다. 카드번호·주소·이름은 지웁니다.',
        '처음에는 아래 예시 자료 그대로 붙여 넣어 결과 모양을 먼저 봅니다.',
        '내 자료로 바꿔 다시 돌리고, 표에서 확인필요 표시된 것부터 봅니다.',
        '끊을 것 하나를 정해 해지는 내가 직접 합니다.'
      ],
      prompts: [{
        label: '복사용 프롬프트',
        text: `아래는 최근 6개월 결제 내역이야. 매달(또는 매년) 반복되는 구독만 골라 표로 정리해 줘.
열: 서비스명 | 금액(원) | 주기 | 결제일 | 마지막 결제일 | 상태(사용중/해지됨/확인필요)

그다음
1) 한 달 고정비 합계 (달러는 '달러 그대로' 따로 적기)
2) 기능이 겹치는 서비스 묶음, 하나만 남긴다면 무엇을 왜 남길지
3) 마지막 결제가 2달 넘게 없으면 '해지됐을 수 있음' 표시
4) 각 서비스 해지 메뉴 위치 (모르면 '공식 도움말 확인'이라고만)
추측한 내용은 (추정)이라고 표시해.

[결제 내역 - 예시]
2026-10-03 AI챗A Plus 정기결제 29,000원
2026-10-13 쇼핑몰 멤버십 월회비 7,890원
2026-10-15 AI챗B Pro $22.00
2026-10-30 서버 호스팅 갱신 37,939원
2026-11-03 AI챗A Plus 정기결제 29,000원
2026-11-13 쇼핑몰 멤버십 월회비 7,890원
2026-11-15 AI챗B Pro $22.00
2026-12-01 서버 호스팅 환불 37,939원
2026-12-03 AI챗A Plus 정기결제 취소 안내
2026-12-13 쇼핑몰 멤버십 월회비 7,890원`
      }],
      done: ['월 고정비 합계가 숫자로 나왔다', '겹치는 구독을 1개 이상 찾았다', '해지 여부를 내가 직접 정했다'],
      memo: '강사가 직접 해 보니 6개월 결제 메일이 100건 넘게 나왔지만, 메일 기준으로 지금도 매달 빠져나가는 구독은 2개뿐이었습니다. 이미 끊긴 줄 몰랐던 것, 환불된 것도 함께 정리됩니다.',
      safe: '결제·해지는 AI가 대신하지 않습니다. 카드번호·주소는 붙여 넣지 마세요.'
    },
    {
      id: 'm2', no: '02', cat: '사업 아이디어', level: '중', time: '60분',
      title: '내 분야 빈칸 지도 만들기',
      spark: '스팀 게임 14만 개를 한 장의 지도에 펼쳐 아무도 만들지 않은 빈자리를 찾은 사례',
      summary: '경쟁 상품 30개를 주제×대상 표에 올려, 비어 있는 칸에서 내 다음 상품을 찾습니다.',
      prep: ['AI 도구 하나(웹 검색이 되면 더 편함)', '내 분야 판매 플랫폼 2곳 (예: 스마트스토어, 크몽, 클래스101, 숨고)'],
      output: '주제×대상 표 1장 + 빈칸 상품 아이디어 3개',
      steps: [
        '내가 팔거나 만들고 싶은 분야를 하나 정합니다. (예: 반찬, 필라테스, 엑셀 강의)',
        '플랫폼 2곳에서 경쟁 상품 30개의 제목·가격·대상을 표로 모읍니다. 직접 복사해도 되고 AI 웹 검색에 맡겨도 됩니다.',
        '처음에는 아래 예시로 결과 모양을 먼저 봅니다.',
        '내 목록으로 바꿔 빈칸 3개를 고르고, 그중 하나로 상품 한 줄 소개를 만듭니다.',
        '실제 수요는 검색량·후기 수로 한 번 더 확인합니다.'
      ],
      prompts: [{
        label: '복사용 프롬프트',
        text: `아래는 내 분야 경쟁 상품 목록이야(제목 | 가격 | 대상).
1) 각 상품을 '주제'와 '대상' 두 기준으로 분류해 줘. 주제·대상 이름은 각각 8개 이하로 묶어.
2) 가로=대상, 세로=주제인 표를 만들고 칸마다 상품 개수를 적어 줘.
3) 0개 또는 1개인 칸 중 수요가 있을 만한 칸 3개를 골라 이유를 써 줘.
4) 그중 하나로 '상품 이름 + 한 줄 소개 + 가격 제안'을 3안 만들어 줘.
수요에 대한 추측은 (추측)이라고 표시해.

[경쟁 상품 목록 - 예시]
챗GPT 왕초보 입문 | 39,000원 | 일반
엑셀 자동화 with AI | 120,000원 | 직장인
AI로 블로그 수익화 | 89,000원 | 부업
AI 이미지로 굿즈 만들기 | 59,000원 | 부업
업무보고서 AI 작성법 | 99,000원 | 직장인
노코드 앱 만들기 | 149,000원 | 일반
AI 상세페이지 만들기 | 79,000원 | 온라인 판매자
ChatGPT 글쓰기 비법 | 45,000원 | 일반`
      }],
      done: ['주제×대상 표에 개수가 채워졌다', '빈칸 3개와 이유가 나왔다', '상품 한 줄 소개를 하나 골랐다'],
      memo: '강사가 클래스101·탈잉·크몽·인프런의 AI 강의 1,467개를 모아 같은 방법으로 표를 만들어 보니, 직장인 대상 업무자동화 강의는 170개가 넘었지만 사장님 대상 업무자동화 강의는 3개뿐이었습니다. 붐비는 칸보다 빈칸에서 시작하면 같은 내용도 다르게 팔립니다. (2026년 12월, 제목 기준 자동 분류)',
      safe: '경쟁 상품 문구를 그대로 베끼지 말고 구조만 참고하세요.'
    },
    {
      id: 'm3', no: '03', cat: '직접 만들기', level: '중', time: '60분',
      title: '유료 앱 대신 내 체크리스트 앱 만들기',
      spark: '아기 기록 앱이 갑자기 유료로 바뀌자 같은 앱을 직접 만들어 무료로 푼 부모',
      summary: '코딩 없이 말로 설명해서, 휴대폰에서 바로 쓰는 한 파일짜리 체크리스트 앱을 만듭니다.',
      prep: ['Claude(아티팩트) 또는 ChatGPT(캔버스)', '돈 내거나 불편하게 쓰던 앱 하나 (습관·과제·가계부 등)'],
      output: '내 휴대폰에서 열리는 HTML 앱 파일 1개',
      steps: [
        '바꾸고 싶은 앱을 하나 고르고, 꼭 필요한 기능을 3개만 적습니다.',
        '아래 프롬프트를 붙여 넣고 미리보기 화면에서 직접 눌러 봅니다.',
        '불편한 점 1개만 골라 "이 부분을 이렇게 바꿔 줘"라고 고칩니다.',
        '완성본을 HTML 파일로 내려받아 휴대폰에서 열어 봅니다.',
        '일주일 써 보고 원래 앱을 끊을지 정합니다.'
      ],
      prompts: [{
        label: '복사용 프롬프트',
        text: `HTML 파일 하나로 동작하는 '과제 체크리스트' 앱을 만들어 줘.
- 기능 3개: 과제 추가·삭제, 완료 체크, 진행률 막대
- 데이터는 브라우저(localStorage)에만 저장. 서버·로그인·외부 전송 없음
- 휴대폰 화면 기준, 글자와 버튼은 크게
- '진행 상황 복사' 버튼: "과제 5개 중 3개 완료 (60%)" 같은 문장을 클립보드에 복사
- 처음 열면 예시 과제 3개가 들어 있게
코드 전체를 한 파일로 줘.`
      }],
      done: ['휴대폰에서 앱이 열렸다', '체크하고 새로고침해도 기록이 남았다', '내가 고친 기능이 1개 이상 있다'],
      memo: '이 페이지 위의 "내 과제 체크판"도 같은 방식(브라우저 저장, 서버 없음)으로 만들었습니다. 수강생 진도표·출석 체크용으로 유료 도구를 쓰기 전에 먼저 만들어 보세요.',
      safe: '다른 사람의 이름·연락처를 넣는 앱이라면 파일을 공유하지 말고 내 기기에서만 쓰세요.'
    },
    {
      id: 'm4', no: '04', cat: '안전 점검', level: '중', time: '30분',
      title: '내 PC 건강검진',
      spark: '컴퓨터가 유난히 뜨거워 온도 측정기를 만들었다가 숨어 있던 채굴 프로그램을 찾아낸 사례',
      summary: '읽기 전용 명령으로 CPU를 많이 쓰는 프로그램과 시작프로그램을 뽑고, AI에게 정체를 물어봅니다. (Windows 기준)',
      prep: ['Windows PC', 'AI 도구 하나'],
      output: '정상 / 필요할 때만 / 정체 확인 필요 3칸 표',
      steps: [
        '시작 메뉴에서 PowerShell을 엽니다. (관리자 권한 필요 없음)',
        '아래 점검 명령을 그대로 붙여 넣고 Enter를 누릅니다. 이 명령은 목록만 보여 주고 아무것도 바꾸지 않습니다.',
        '결과를 복사해 두 번째 프롬프트 아래에 붙여 넣습니다. 사용자 이름이 보이는 경로는 지워도 됩니다.',
        '정체 확인 필요 항목은 파일 속성 > 디지털 서명 탭에서 만든 회사를 확인합니다.',
        '안 쓰는 시작프로그램은 작업 관리자 > 시작 앱에서 끕니다. 삭제는 회사·용도를 확인한 뒤 직접 합니다.'
      ],
      prompts: [
        {
          label: '점검 명령 (PowerShell, 읽기 전용)',
          text: `Get-Process | Sort-Object CPU -Descending | Select-Object -First 15 Name, CPU, Path | Format-Table -AutoSize
Get-CimInstance Win32_StartupCommand | Select-Object Name, Command | Format-Table -AutoSize`
        },
        {
          label: '결과 해석 프롬프트',
          text: `아래는 내 윈도우 PC의 CPU 사용 상위 프로그램과 시작프로그램 목록이야.
각 항목을 ①정상(만든 회사·용도) ②필요할 때만 켜면 되는 것 ③정체 확인 필요 로 나눠 표로 정리해 줘.
③은 왜 의심스러운지와 확인 방법(파일 서명 보기 등)을 알려 줘.
원격제어 프로그램이 있으면 따로 표시해 줘.
삭제 명령은 주지 말고, 끄는 위치(작업 관리자 > 시작 앱)만 알려 줘.

[결과 붙여넣기]`
        }
      ],
      done: ['3칸 표가 나왔다', '정체 확인 필요 항목의 만든 회사를 확인했다', '안 쓰는 시작프로그램 1개를 껐다(또는 없음을 확인했다)'],
      memo: '낯선 이름이 알고 보니 은행·관공서 보안 프로그램이나 회사 문서보안 프로그램인 경우가 많습니다. 반대로 원격제어 프로그램(예: AnyDesk·TeamViewer)이 시작프로그램에 있다면 내가 직접 설치했는지 꼭 확인하세요.',
      safe: 'AI가 준 삭제·레지스트리 수정 명령은 바로 실행하지 마세요. 이 과제는 보기만 합니다.'
    },
    {
      id: 'm5', no: '05', cat: '공부', level: '하', time: '40분',
      title: '영상 10편을 한 장 가이드로',
      spark: '개발자 취업 팟캐스트 83편, 40시간 분량을 작은 가이드북 한 권으로 줄인 사례',
      summary: '같은 주제 유튜브 영상 여러 편의 자막을 모아, 공통 핵심과 체크리스트만 남긴 내 가이드를 만듭니다.',
      prep: ['AI 도구 하나 (자막이 길면 Claude·NotebookLM이 편함)', '같은 주제 유튜브 영상 5~10편'],
      output: '출처 표시가 달린 한 장짜리 가이드',
      steps: [
        '배우고 싶은 주제를 하나 정합니다. (예: 면접 준비, 스마트스토어 시작)',
        '영상 5~10편을 고르고, 영상 설명란 아래 "스크립트 표시"를 눌러 자막을 복사합니다.',
        '영상마다 [영상1 제목]처럼 이름을 붙여 한 번에 붙여 넣습니다.',
        '아래 프롬프트로 정리하고, 중요한 내용 2개는 원래 영상에서 직접 확인합니다.',
        '체크리스트 10개 중 오늘 할 것 하나에 표시합니다.'
      ],
      prompts: [{
        label: '복사용 프롬프트',
        text: `아래는 같은 주제 유튜브 영상 여러 편의 자막이야. 영상마다 [영상1 제목]처럼 구분해 뒀어.
1) 여러 영상에서 공통으로 나온 핵심 7가지
2) 영상끼리 의견이 다른 부분과 각자 댄 근거
3) 내가 바로 할 수 있는 체크리스트 10개
4) 모든 내용 뒤에 (영상번호) 출처 표시
자막에 없는 내용은 쓰지 말고, 애매하면 '자막에서 확인 안 됨'이라고 적어.

[영상1 제목]
(자막 붙여넣기)
[영상2 제목]
(자막 붙여넣기)`
      }],
      done: ['출처 번호가 붙은 가이드가 나왔다', '핵심 2개를 원래 영상에서 확인했다', '오늘 할 일 1개를 골랐다'],
      memo: '강사도 영상 하나에서 33가지 사례를 뽑아 이 과제 페이지를 만들었습니다. 자막을 읽히면 10분짜리 영상도 1분 안에 핵심만 남길 수 있습니다.',
      safe: '자막 정리본을 내 블로그에 올릴 때는 원래 영상 출처를 꼭 함께 적으세요.'
    },
    {
      id: 'm6', no: '06', cat: '직접 만들기', level: '상', time: '60분',
      title: '사기 전에 3D로 미리 배치해 보기',
      spark: '새 침대가 딸 방에 들어갈지 몰라 방 사진과 치수로 3D 방을 만들어 걸어 다녀 본 부부',
      summary: '방 치수와 가구 크기만으로 웹에서 돌려 보는 3D 배치 도구를 만듭니다.',
      prep: ['Claude(아티팩트) 또는 ChatGPT(캔버스)', '줄자, 사려는 가구의 상세페이지 크기'],
      output: '가구를 끌어 옮겨 볼 수 있는 3D 방 1개',
      steps: [
        '방 가로·세로·높이와 문·창문 위치를 잽니다.',
        '사려는 가구와 이미 있는 가구 크기를 적습니다.',
        '아래 예시 숫자로 먼저 만들어 본 뒤, 내 숫자로 바꿉니다.',
        '가구를 끌어 옮기며 문 열림·통로 폭을 확인합니다.',
        '이상한 점(겹침 표시 안 됨 등)은 한 번에 하나씩 고쳐 달라고 합니다.'
      ],
      prompts: [{
        label: '복사용 프롬프트',
        text: `three.js로 HTML 한 파일짜리 3D 방 배치 도구를 만들어 줘.
- 방: 가로 320cm, 세로 280cm, 높이 230cm
- 문: 아래쪽 벽 왼쪽 끝, 폭 90cm, 방 안쪽으로 열림 → 문이 열리는 범위를 바닥에 반원으로 표시
- 창문: 오른쪽 벽 가운데, 폭 150cm, 바닥에서 90cm 높이
- 가구(cm): 침대 200x150x45, 책상 120x60x75, 옷장 100x60x200 (서로 다른 색, 이름표)
- 마우스(휴대폰은 손가락)로 가구를 바닥 위에서 끌어 옮기기, 버튼으로 90도 회전
- 가구끼리 겹치거나 문 열림 범위에 걸리면 빨갛게 표시
- '위에서 보기' / '비스듬히 보기' 버튼, 가구 사이 통로 폭(cm) 표시`
      }],
      done: ['3D 방이 열리고 가구를 옮길 수 있다', '내 방 치수로 바꿨다', '겹침·문 열림 표시를 확인했다'],
      memo: '집 도면과 사진 몇 장으로 지어지지 않은 집을 걸어 보는 것까지 같은 방식입니다. 가게 진열대·강의실 책상 배치에도 그대로 쓸 수 있습니다.',
      safe: 'AI 3D는 참고용입니다. 실제 구매 전에는 문틀·엘리베이터 반입 크기를 꼭 다시 재세요.'
    }
  ];

  /* ---------- 화면 만들기 ---------- */
  const el = (tag, attrs = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else n.setAttribute(k, v);
    }
    for (const c of [].concat(kids)) if (c) n.append(c);
    return n;
  };

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 저장 불가 환경 */ } };

  const copyText = async (text, btn) => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const t = el('textarea', { 'aria-hidden': 'true' }); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove();
    }
    if (btn) { const old = btn.textContent; btn.textContent = ok ? '복사했어요' : '복사 실패 - 직접 선택하세요'; setTimeout(() => { btn.textContent = old; }, 1600); }
  };

  const card = (m, state) => {
    const prompts = m.prompts.map((p) => {
      const btn = el('button', { class: 'ms-copy', type: 'button', text: '복사' });
      btn.addEventListener('click', () => copyText(p.text, btn));
      return el('div', { class: 'ms-prompt' }, [
        el('div', { class: 'ms-prompt-bar' }, [el('b', { text: p.label }), btn]),
        el('pre', {}, el('code', { text: p.text }))
      ]);
    });
    const cb = el('input', { type: 'checkbox', 'data-id': m.id });
    cb.checked = !!state[m.id];
    cb.addEventListener('change', () => { const s = read(); if (cb.checked) s[m.id] = new Date().toISOString().slice(0, 10); else delete s[m.id]; write(s); refresh(); });
    const memo = m.memo && !m.memo.startsWith('MEMO_') ? el('p', { class: 'ms-note' }, [el('b', { text: '강사 메모' }), document.createTextNode(m.memo)]) : null;
    return el('article', { class: 'academy-card ms-card', id: m.id, 'data-cat': m.cat }, [
      el('div', { class: 'ms-head' }, [
        el('span', { class: 'ms-no', text: '과제 ' + m.no }),
        el('span', { class: 'tag', text: m.cat }),
        el('span', { class: 'ms-meta', text: '난이도 ' + m.level + ' · ' + m.time })
      ]),
      el('h2', { text: m.title }),
      el('p', { class: 'ms-spark' }, [el('b', { text: '영감을 준 사례' }), document.createTextNode(m.spark)]),
      el('p', { class: 'ms-sum', text: m.summary }),
      el('div', { class: 'ms-grid' }, [
        el('div', {}, [el('h3', { text: '준비물' }), el('ul', { class: 'plain-list' }, m.prep.map((x) => el('li', { text: x })))]),
        el('div', {}, [el('h3', { text: '결과물' }), el('p', { text: m.output })])
      ]),
      el('h3', { text: '순서' }),
      el('ol', { class: 'ms-steps' }, m.steps.map((x) => el('li', { text: x }))),
      ...prompts,
      el('h3', { text: '완료 기준' }),
      el('ul', { class: 'plain-list' }, m.done.map((x) => el('li', { text: x }))),
      memo,
      el('p', { class: 'ms-safe' }, [el('b', { text: '주의' }), document.createTextNode(m.safe)]),
      el('label', { class: 'ms-done' }, [cb, document.createTextNode(' 이 과제를 끝냈어요')])
    ]);
  };

  const list = document.getElementById('ms-list');
  const chips = document.getElementById('ms-chips');
  const prog = document.getElementById('ms-progress');
  const count = document.getElementById('ms-count');
  if (!list) return;

  const refresh = () => {
    const s = read();
    const n = MISSIONS.filter((m) => s[m.id]).length;
    prog.max = MISSIONS.length; prog.value = n;
    count.textContent = MISSIONS.length + '개 중 ' + n + '개 완료 (' + Math.round((n / MISSIONS.length) * 100) + '%)';
    document.querySelectorAll('.ms-card').forEach((c) => c.classList.toggle('is-done', !!s[c.id]));
    document.querySelectorAll('.ms-toc a').forEach((a) => a.classList.toggle('is-done', !!s[a.dataset.id]));
  };

  const state = read();
  MISSIONS.forEach((m) => list.append(card(m, state)));

  const toc = document.getElementById('ms-toc');
  if (toc) MISSIONS.forEach((m) => toc.append(el('li', {}, el('a', { href: '#' + m.id, 'data-id': m.id, text: m.no + ' ' + m.title }))));

  const cats = ['전체', ...new Set(MISSIONS.map((m) => m.cat))];
  cats.forEach((c, i) => {
    const b = el('button', { class: 'chip', type: 'button', 'aria-pressed': i === 0 ? 'true' : 'false', text: c });
    b.addEventListener('click', () => {
      chips.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      document.querySelectorAll('.ms-card').forEach((cd) => { cd.hidden = !(c === '전체' || cd.dataset.cat === c); });
    });
    chips.append(b);
  });

  document.getElementById('ms-copy-status').addEventListener('click', (e) => {
    const s = read();
    const doneList = MISSIONS.filter((m) => s[m.id]).map((m) => '- 과제 ' + m.no + ' ' + m.title + ' (' + s[m.id] + ')');
    const n = doneList.length;
    const text = '[꿈끼리AI 실전 과제] ' + MISSIONS.length + '개 중 ' + n + '개 완료 (' + Math.round((n / MISSIONS.length) * 100) + '%)' + (n ? '\n' + doneList.join('\n') : '');
    copyText(text, e.currentTarget);
  });
  document.getElementById('ms-reset').addEventListener('click', () => {
    if (confirm('이 브라우저에 저장된 과제 체크를 모두 지울까요?')) { write({}); document.querySelectorAll('.ms-done input').forEach((x) => { x.checked = false; }); refresh(); }
  });

  window.KK_MISSIONS = MISSIONS;
  refresh();
})();
