/* 하루 한 장 바이브코딩 - 화면과 동작 */
(function () {
  const { esc, md, plain, icon, blocks, stamp } = UI;
  const S = Store, $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => [...(r || document).querySelectorAll(q)];
  const STEP = { review: '되짚기', read: '읽기', do: '따라 하기', quiz: '확인 문제', coach: '코치 검사' };
  const STAGE = 72, DAYN = ['일', '월', '화', '수', '목', '금', '토'];
  const info = id => ALL.find(x => x.id === id);
  /* 교실(classroom): 본문을 여는 순간 한 장씩 서버에서 받아 온다. 그 전에는 META에 목표와 시간만 있다. classroom/client.js 가 window.Room을 만든다 */
  const ROOM = window.Room, META = window.META || {};
  const card = id => LESSONS[id] || META[id], has = id => !!card(id), here = id => !!LESSONS[id];
  /* 홈페이지 체험판: 앞의 몇 장만 들어 있다. 도구/홈페이지판.mjs 가 켠다 */
  const TRIAL = window.HANJANG_TRIAL, LATER = TRIAL ? '수강 후 열림' : '준비 중';
  const stepsOf = id => info(id).no === 1 ? ['read', 'do', 'quiz', 'coach'] : ['review', 'read', 'do', 'quiz', 'coach'];
  const lessonOf = id => S.s.lessons[id];
  const isDone = id => !!(lessonOf(id) && lessonOf(id).done);
  const free = () => !!TRIAL || !!S.s.ui.free; // 둘러보기: 순서와 상관없이 모든 장을 열어 둔다. 도장은 코치 검사를 받아야 찍힌다.
  const shut = id => !!ROOM && ROOM.shut(id); // 교실의 개강일 전에는 첫 두 장만 열린다
  const isOpen = id => { const n = info(id).no; return !shut(id) && (free() || n === 1 || isDone(ALL[n - 2].id)); };
  /* 3주차부터는 내 컴퓨터의 코딩 AI와 일한다. 주마다 쓰는 폴더 */
  const WORK = { 3: 'shop', 4: 'shop', 5: 'dues', 6: 'health', 7: 'guestbook', 8: 'broken', 9: 'memo', 10: 'check', 11: 'helper', 12: 'myapp' };
  /* 주마다 정한 폴더와 다른 날. ''는 폴더를 쓰지 않는 날, NEW는 폴더를 처음 만드는 날, HAND는 코딩 AI 없이 손으로 여는 날 */
  const DAY = { '3-1': '', '4-2': '', '4-3': '', '7-1': '', '7-3': '', '8-3': 'shop', '8-4': 'shop', '9-4': '', '10-1': 'guestbook', '10-2': '', '10-3': '', '10-4': '', '10-5': 'shop', '11-1': '' };
  const NEW = ['3-2', '5-1', '6-1', '7-2', '8-1', '9-1', '10-6', '11-2', '12-1'], HAND = ['7-5'];
  const workOf = x => x.id in DAY ? DAY[x.id] : WORK[x.w];
  const workSay = x => NEW.includes(x.id) ? '이 폴더를 새로 만듭니다.' : HAND.includes(x.id) ? '파일 탐색기에서 이 폴더를 엽니다.' : '코딩 AI에서 이 폴더를 엽니다.';
  /* 앱 안의 실습장(1~2주차)에서 저장하는 파일 이름과 코드 구경 안내 */
  const LABS = { w1: { file: tp => tp + ' 안내장', see: '지금은 구경만 하세요. 아는 글자가 보이나요? 다음 주에 읽는 법을 배웁니다.' }, w2: { file: () => '나의 소개 페이지', see: '이번 주에 배운 이름표를 찾아보세요. 글을 고치고 싶으면 태그 이름으로 요리사에게 말하면 됩니다.' } };
  const labOf = L => LABS[L.practice.lab] || LABS.w1;
  const isPass = id => isDone(id) && lessonOf(id).verdict !== 'again'; // 진도율은 코치가 통과시킨 장만 센다
  const doneList = () => ALL.filter(x => isPass(x.id));
  const nextLesson = () => ALL.find(x => !isDone(x.id));
  const label = x => x.w + '주 ' + (x.sat ? '작품' : x.d + '일째');
  const nameOf = x => label(x) + ' ' + (x.sat ? x.t.replace(/^작품 \d+\. /, '') : x.t);
  const dateK = s => { const d = S.dayOf(s); return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.'; };
  const streak = () => S.streak(S.s.log.map(l => l.date), S.s.profile.days);
  const endDay = () => { // 고른 요일에 하루 한 장씩 하면 72장이 끝나는 날
    let n = ALL.filter(x => !isDone(x.id)).length; if (!n) return '';
    const d = S.dayOf(ROOM ? ROOM.first(S.ymd()) : S.ymd()); if (S.s.log.some(l => l.date === S.ymd())) d.setDate(d.getDate() + 1);
    for (;; d.setDate(d.getDate() + 1)) if (S.s.profile.days.includes(d.getDay()) && --n === 0) return S.ymd(d);
  };
  const endLine = () => { const e = endDay(); return e ? '이 요일에 한 장씩 하면 <b class="num">' + dateK(e) + '</b>에 72장이 끝납니다. ' : ''; };
  const online = () => S.server && S.server.coach;
  let busy = null;

  /* ---------- 공통 ---------- */
  function toast(t) { const o = $('.toast'); if (o) o.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3200); }
  async function copy(t, msg) {
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
    toast(msg || '복사했습니다. 붙여 넣을 곳에서 Ctrl + V를 누르세요.');
  }
  function applyUi() { const u = S.s.ui, h = document.documentElement; h.dataset.size = u.size; h.dataset.theme = u.theme === 'board' ? 'board' : 'paper'; $$('.sizes button').forEach((b, i) => b.setAttribute('aria-pressed', i === u.size)); }
  function modal(html, cls) { const d = $('#dlg'); d.className = cls || ''; d.innerHTML = '<div class="pad">' + html + '</div>'; if (!d.open) d.showModal(); }
  const closeBtn = '<div class="row" style="justify-content:flex-end"><button type="button" class="btn small" data-a="close">닫기</button></div>';

  /* 코치 서버에 묻기 */
  async function ask(mode, text) {
    if (ROOM && mode === 'make') return ROOM.make(text, cur.id);
    const r = await fetch('/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', 'x-hanjang': '1' }, body: JSON.stringify({ mode, text, tone: S.s.profile.tone, model: S.s.ui.model, lesson: cur ? cur.id : '' }) });
    if (ROOM && r.status === 401) ROOM.gone();
    const j = await r.json().catch(() => ({ error: '코치 서버의 답을 읽지 못했습니다.' }));
    if (!r.ok || j.error) throw new Error(j.error || '코치와 연결하지 못했습니다.');
    return j.data;
  }
  function startWait(key) { busy = { key, t: Date.now(), timer: setInterval(() => { const e = $('[data-wait="' + key + '"]'); if (e) e.textContent = Math.round((Date.now() - busy.t) / 1000) + '초'; }, 1000) }; }
  function endWait() { if (busy) clearInterval(busy.timer); busy = null; }
  const waitBox = (key, t, sub) => '<div class="wait" role="status"><i></i><div>' + t + ' <span class="num" data-wait="' + key + '">0초</span><br><span class="muted" style="font-weight:400">' + sub + '</span></div></div>';

  /* ---------- 오늘 ---------- */
  function strip(x, rec) {
    const v = rec && rec.done && rec.verdict !== 'again';
    return '<div class="strip"><div><b>' + label(x) + '</b></div><div class="d-name"><span class="lab-t">이름</span><span class="name">' + esc(S.s.profile.name || '') + '</span></div><div class="d-date"><span class="lab-t">날짜</span><span class="num">' + dateK(rec && rec.doneAt || S.ymd()) + '</span></div><div class="seal"><span class="lab-t">확인</span>' + (v ? stamp() : '') + '</div></div>';
  }
  function grid() {
    const nx = nextLesson(); let h = '<table class="grid"><thead><tr><th></th>' + ['1', '2', '3', '4', '5', '작품'].map(t => '<th scope="col">' + t + '</th>').join('') + '</tr></thead><tbody>';
    CURRICULUM.forEach((p, pi) => p.weeks.forEach((w, wi) => {
      h += '<tr class="' + (pi && !wi ? 'part' : '') + '"><th scope="row">' + w.w + '주</th>' + ALL.filter(x => x.w === w.w).map(x => {
        const r = lessonOf(x.id), nm = nameOf(x);
        if (r && r.done) return '<td><a class="cell done ' + (r.verdict === 'again' ? 'again' : '') + '" href="#/l/' + x.id + (r.verdict === 'again' ? '/coach' : '') + '" aria-label="' + esc(nm) + (r.verdict === 'again' ? ', 다시 보기' : ', 도장 받음') + '" title="' + esc(x.t) + '"><span>' + (r.verdict === 'again' ? '또' : '참') + '</span></a></td>';
        if (nx && x.id === nx.id && has(x.id) && !shut(x.id)) return '<td><a class="cell now" href="#/l/' + x.id + '" aria-label="' + esc(nm) + ', 지금 할 차례" title="' + esc(x.t) + '">' + (r && r.reached ? '중' : S.s.log.some(l => l.date === S.ymd()) ? '다음' : '오늘') + '</a></td>';
        return '<td><span class="cell" title="' + esc(x.t) + '"><span class="sr">' + esc(nm) + ', 아직</span></span></td>';
      }).join('') + '</tr>';
    }));
    return h + '</tbody></table>';
  }
  function pageHome() {
    const x = nextLesson(), dn = doneList(), pct = Math.round(dn.length / STAGE * 100), st = streak(), wk = weekCount();
    const again = ALL.filter(y => isDone(y.id) && !isPass(y.id));
    const last = [...ALL].reverse().map(y => ({ y, r: lessonOf(y.id) })).find(o => o.r && o.r.feedbacks.length);
    let left;
    if (x && shut(x.id)) left = '<section class="sheet pad"><p class="q-label">개강을 기다리는 중</p><h1 class="today-q">' + esc(ROOM.when) + '에 ' + label(x) + '가 열립니다.</h1><p class="today-t">미리 해 본 첫 두 장은 언제든 다시 볼 수 있습니다. 한 번 더 고쳐 쓰면 도장이 또렷해집니다.</p><div class="row" style="margin-top:1.3rem"><a class="btn main" href="#/map">12주 동안 만드는 것 보기</a></div></section>';
    else if (x && has(x.id)) {
      const L = card(x.id), r = lessonOf(x.id), sp = stepsOf(x.id), cur = r ? r.step : 0;
      const doneToday = S.s.log.some(l => l.date === S.ymd());
      left = '<section class="sheet">' + strip(x, r) + '<div class="pad"><p class="q-label">' + (x.sat ? '이번 주 작품' : doneToday ? '다음 질문' : '오늘의 질문') + '</p><h1 class="today-q">' + esc(x.q) + '</h1><p class="today-t">' + esc(x.t) + '</p><dl class="facts"><dt>오늘 하는 일</dt><dd>' + esc(L.goal) + '</dd><dt>걸리는 시간</dt><dd class="num">' + L.min + '분 안팎</dd><dt>이번 주에 만드는 것</dt><dd>' + esc(x.week.make) + '</dd></dl><ol class="dots">' + sp.map((k, i) => { const d = r && i < r.reached; return '<li class="' + (d ? 'done' : i === cur ? 'now' : '') + '"><i>' + (d ? icon('check') : i + 1) + '</i>' + STEP[k] + '</li>'; }).join('') + '</ol><a class="btn main big" href="#/l/' + x.id + '">' + (r && r.reached ? STEP[sp[cur]] + '부터 이어서 하기' : doneToday ? '한 장 더 하기' : '오늘 한 장 시작하기') + icon('right') + '</a>' + (doneToday ? '<p class="muted" style="margin-top:.9rem">오늘 몫은 이미 끝냈습니다. 여기서 쉬어도 좋습니다.</p>' : '') + '</div></section>';
    } else {
      left = '<section class="sheet pad"><p class="q-label">' + (x ? '여기까지 왔습니다' : '졸업') + '</p><h1 class="today-q">' + (x ? (TRIAL ? '체험 두 장을 끝까지 마쳤습니다.' : '지금 열린 장을 모두 끝냈습니다.') : '72장을 모두 끝냈습니다.') + '</h1><p class="today-t">' + (x ? '다음은 <b>' + esc(nameOf(x)) + '</b>입니다. ' + (TRIAL ? '여기부터는 수강생에게 열립니다. 12주 동안 무엇을 만드는지는 커리큘럼에서 볼 수 있습니다.' : '아직 준비 중입니다. 그동안 "또" 도장이 찍힌 장을 고쳐 쓰거나 코치 노트를 읽어 보세요.') : '이제 내 가게를 열 차례입니다.') + '</p><div class="row" style="margin-top:1.3rem">' + (TRIAL ? '<a class="btn main" href="' + esc(TRIAL.url) + '">과정 안내 보기</a>' : '') + '<a class="btn ' + (TRIAL ? '' : 'main') + '" href="#/notes">코치 노트 보기</a><a class="btn" href="#/map">커리큘럼 보기</a></div></section>';
    }
    const memo = last ? '<section class="sheet memo"><h2>코치의 쪽지 (' + label(last.y) + ')</h2><p class="pen">' + esc(last.r.feedbacks[last.r.feedbacks.length - 1].data.headline || '수고하셨습니다') + '</p>' + (last.r.feedbacks[last.r.feedbacks.length - 1].data.next ? '<p><b>해 볼 일</b> ' + esc(last.r.feedbacks[last.r.feedbacks.length - 1].data.next) + '</p>' : '') + '</section>' : '';
    const ag = again.length ? '<section class="sheet pad"><h2 style="font-size:1.15rem">한 번 더 쓰면 도장이 찍힙니다</h2><ul style="margin-top:.7rem;display:grid;gap:.6rem">' + again.map(y => '<li class="row" style="justify-content:space-between"><span>' + esc(nameOf(y)) + '</span><a class="btn small" href="#/l/' + y.id + '/coach">' + icon('note') + '다시 쓰기</a></li>').join('') + '</ul></section>' : '';
    return '<div class="today"><div class="side">' + (ROOM ? ROOM.board() : '') + left + memo + ag + '</div><div class="side"><section class="sheet attend"><div class="pad"><h2>진도율</h2><div class="big-pct"><b class="num">' + pct + '%</b><span class="num">72장 가운데 ' + dn.length + '장' + (again.length ? ', 다시 볼 장 ' + again.length : '') + '</span></div><div class="track" role="img" aria-label="진도율 ' + pct + '퍼센트"><i style="width:' + (dn.length ? Math.max(2, dn.length / STAGE * 100) : 0) + '%"></i></div>' + grid() + '<ul class="legend"><li><span class="cell done"><span>참</span></span>통과</li><li><span class="cell done again"><span>또</span></span>다시 보기</li><li><span class="cell now" style="font-size:0">.</span>지금 차례</li></ul></div><div class="mini" style="border-top:1px solid var(--line-2)"><div><b class="num">' + st.n + '일</b><span>연속 공부</span></div><div><b class="num">' + wk + '/' + S.s.profile.days.length + '</b><span>이번 주</span></div><div><b>' + (st.cardUsed ? '씀' : '1장') + '</b><span>휴식카드</span></div></div></section></div></div>';
  }
  function weekCount() { const m = new Date(); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); const k = S.ymd(m); return S.s.log.filter(l => l.date >= k).length; }

  /* ---------- 처음 만나기 ---------- */
  function pageHello() {
    const p = S.s.profile, lv = [['first', '컴퓨터가 아직 낯설어요'], ['some', '문서와 인터넷은 해요'], ['ok', '웬만한 건 혼자 해요']];
    return '<div class="hello sheet">' + (SCENES.cover || SCENES.cook)() + '<div class="pad"><div><h1>하루 한 장, 말로 만드는 첫 화면</h1><p style="margin-top:.6rem">여러분은 식당 사장님이고, AI는 요리사입니다. 주문하고, 맛보고, 다시 말하는 법을 하루 30분씩 배웁니다. 다 읽고 나면 코치가 빨간 색연필로 검사해 줍니다.</p></div><label class="field"><span>이름<small>출석부에 적힙니다</small></span><input id="h-name" maxlength="12" autocomplete="off" value="' + esc(p.name) + '" placeholder="예: 김영희"></label><fieldset class="field"><legend style="font-weight:800;margin-bottom:.45rem">컴퓨터는 얼마나 익숙하세요?</legend><div class="chips">' + lv.map(l => '<button type="button" class="chip" data-a="lv" data-v="' + l[0] + '" aria-pressed="' + (p.level === l[0]) + '">' + l[1] + '</button>').join('') + '</div></fieldset><label class="field"><span>만들어 보고 싶은 것<small>없으면 비워 두세요</small></span><input id="h-dream" maxlength="60" autocomplete="off" value="' + esc(p.dream) + '" placeholder="예: 우리 가게 메뉴판"></label><fieldset class="field"><legend style="font-weight:800;margin-bottom:.45rem">공부할 요일</legend><div class="chips">' + [1, 2, 3, 4, 5, 6, 0].map(d => '<button type="button" class="chip" data-a="day" data-v="' + d + '" aria-pressed="' + p.days.includes(d) + '">' + DAYN[d] + '</button>').join('') + '</div><p class="muted" style="margin-top:.5rem;font-size:.95rem">' + endLine() + '빠진 날이 있어도 매주 휴식카드 한 장이 연속 기록을 지켜 줍니다.</p></fieldset><div class="row"><button type="button" class="btn main big" data-a="hello-go">첫 장 펴기' + icon('right') + '</button><button type="button" class="btn plain" data-a="look">' + (TRIAL ? '커리큘럼 먼저 보기' : '먼저 둘러보기') + '</button></div><p class="muted" style="font-size:.92rem">' + (ROOM ? '기록은 교실에 저장됩니다. 휴대폰이나 다른 컴퓨터로 들어와도 하던 곳부터 이어집니다.' : window.HANJANG_STATIC ? '이름과 기록은 지금 쓰는 브라우저 안에만 남습니다. 어디로도 보내지 않습니다.' : '이름과 기록은 이 컴퓨터 안에만 남습니다.') + '</p></div></div>';
  }

  /* ---------- 커리큘럼 ---------- */
  function pageMap() {
    const nx = nextLesson();
    return '<header class="page-h"><h1>12주 커리큘럼</h1><p>하루 한 장씩 닷새를 배우고, 여섯째 날에는 작품 하나를 만듭니다. 모두 72장입니다. 60장 이상 끝내고, 작품을 10개 이상 만들고, 코치 인터뷰를 3번 마치면 수료입니다.</p></header>' + CURRICULUM.map(p => {
      const ids = ALL.filter(x => x.part === p), dn = ids.filter(x => isPass(x.id)).length;
      return '<section class="part"><header><i>' + p.n + '</i><h2>' + esc(p.name) + ' <small class="muted num" style="font-family:var(--sans);font-size:.9rem;font-weight:600">' + dn + '/' + ids.length + '장</small></h2><p>' + esc(p.end) + '</p></header>' + (SCENES['part' + p.n] ? '<div class="part-pic">' + SCENES['part' + p.n]() + '</div>' : '') + '<div class="weeks">' + p.weeks.map(w => {
        const L = ALL.filter(x => x.w === w.w), d2 = L.filter(x => isPass(x.id)).length, ready = has(w.w + '-1');
        return '<details class="week sheet" ' + (nx && nx.w === w.w ? 'open' : '') + '><summary><b>' + w.w + '주</b><div><h3>' + esc(w.t) + '</h3><p>' + esc(w.key) + '. 작품: ' + esc(w.make) + '</p></div><span class="st num">' + (ready ? d2 + '/6장' : LATER) + '</span></summary><ol class="lst">' + L.map(x => {
          const r = lessonOf(x.id), open = has(x.id) && isOpen(x.id), nm = '<span class="num">' + (x.sat ? '작품' : x.d + '일') + '</span><span>' + esc(x.t) + '<br><small>' + esc(x.q) + '</small></span>';
          if (open) return '<li><a href="#/l/' + x.id + '">' + nm + '<span class="tag ' + (r && r.done ? 'dn' : 'go') + '">' + (r && r.done ? (r.verdict === 'again' ? '다시 보기' : '통과') : r && r.reached ? '하는 중' : '열기') + '</span></a></li>';
          return '<li><div>' + nm + '<span class="tag">' + (shut(x.id) ? '개강하면 열림' : has(x.id) ? '앞 장 먼저' : LATER) + '</span></div></li>';
        }).join('') + '</ol></details>';
      }).join('') + '</div></section>';
    }).join('') + '<p style="margin-top:2rem"><a href="#/refs">이 과정을 만들 때 참고한 곳</a></p>';
  }

  /* ---------- 레슨 ---------- */
  let cur = null; // {id, step}
  function pageLesson(id, stepName) {
    const x = info(id), L = LESSONS[id];
    if (x && !L && has(id) && isOpen(id)) { // 교실에서 처음 여는 장
      const mine = () => location.hash.replace(/^#\/?/, '').split('/')[1] === id;
      ROOM.load(id).then(() => { if (mine()) go(); }, e => { if (mine()) $('#main').innerHTML = '<div class="sheet empty"><p>' + esc(e.message) + '</p><p class="row" style="margin-top:1rem;justify-content:center"><button type="button" class="btn main" data-a="again">다시 열기</button><a class="btn" href="#/">오늘 화면으로</a></p></div>'; });
      return '<div class="sheet empty"><p role="status">' + label(x) + ' 장을 펴는 중입니다.</p></div>';
    }
    if (!x || !L || !isOpen(id)) { const nx = nextLesson(); return '<div class="sheet empty"><p>' + (x && shut(id) ? '이 장은 ' + esc(ROOM.when) + '에 열립니다. 그때까지 첫 두 장을 해 볼 수 있습니다.' : x && has(id) ? '앞 장을 끝내면 이 장이 열립니다.' : TRIAL ? '이 장은 수강생에게 열립니다. 체험판에서는 첫 두 장을 끝까지 해 볼 수 있습니다.' : '이 장은 아직 준비 중입니다.') + '</p><p class="row" style="margin-top:1rem;justify-content:center">' + (nx && has(nx.id) && isOpen(nx.id) ? '<a class="btn main" href="#/l/' + nx.id + '">' + label(nx) + ' 이어서 하기</a>' : '') + '<a class="btn" href="#/map">커리큘럼 보기</a>' + (TRIAL && !L ? '<a class="btn" href="' + esc(TRIAL.url) + '">과정 안내 보기</a>' : '') + '</p></div>'; }
    const r = S.rec(id), sp = stepsOf(id);
    if (stepName === 'end' && r.done) { cur = { id, step: 'end' }; return pageEnd(x, L, r); }
    let i = sp.indexOf(stepName); if (i < 0) i = Math.min(r.step, sp.length - 1); if (i > r.reached && !free()) i = r.reached;
    if (r.step !== i) { r.step = i; S.save(); } cur = { id, step: sp[i] };
    const k = sp[i], nxName = sp[i + 1];
    const body = { review: stepReview, read: stepRead, do: stepDo, quiz: stepQuiz, coach: stepCoach }[k](x, L, r);
    const okNext = canNext(id, k, r);
    return '<article class="sheet">' + strip(x, r) + '<nav class="steps" aria-label="오늘 할 순서">' + sp.map((s, n) => '<button type="button" data-a="step" data-s="' + s + '" class="' + (n < r.reached ? 'done' : '') + '" ' + (n === i ? 'aria-current="step"' : '') + (n > r.reached && !free() ? ' disabled' : '') + '><i>' + (n < r.reached && n !== i ? icon('check') : n + 1) + '</i><span>' + STEP[s] + '</span></button>').join('') + '</nav>' +
      (k === 'read' ? '<header class="l-head"><h1 tabindex="-1">' + esc(x.q) + '</h1><p>' + esc(x.t) + '. 읽는 데 10분쯤 걸립니다.</p></header>' : '<header class="l-head ' + (k !== 'do' ? '' : L.practice.lab ? 'full' : 'mid') + '"><h1 tabindex="-1">' + esc({ review: '지난 내용을 먼저 떠올려 봅니다', do: L.practice.title || L.goal, quiz: x.sat ? '이번 주를 얼마나 기억하나요?' : '읽고 해 본 것을 확인합니다', coach: '코치에게 내 말로 설명합니다' }[k]) + '</h1></header>') +
      '<div class="l-body">' + body + '</div><footer class="foot">' + (i ? '<button type="button" class="btn small" data-a="step" data-s="' + sp[i - 1] + '">' + icon('left') + '이전</button>' : '<a class="btn small" href="#/">' + icon('left') + '나가기</a>') + (nxName ? '<span class="say" id="why-next">' + (okNext ? '' : { review: '문제를 모두 풀면 넘어갑니다', quiz: '문제를 모두 맞히면 넘어갑니다' }[k] || '') + '</span><button type="button" class="btn main" data-a="go-next" ' + (okNext ? '' : 'disabled') + '>다음: ' + STEP[nxName] + icon('right') + '</button>' : '<span class="say">' + (!r.feedbacks.length ? '검사를 받으면 도장이 찍힙니다' : r.verdict === 'again' && !r.rewrite ? '고쳐 쓰면 바로 도장을 받을 수 있습니다' : '') + '</span><button type="button" class="btn main" data-a="finish" ' + (r.feedbacks.length && !(busy && busy.key === 'review') ? '' : 'disabled') + '>' + (r.verdict === 'again' ? '오늘은 여기까지' : r.feedbacks.length ? '오늘 공부 마치기' : '도장 받고 끝내기') + '</button>') + '</footer></article>';
  }
  function canNext(id, k, r) {
    if (free()) return true;
    if (k === 'review') return !r.review || r.review.keys.every(q => (r.review.ans[q] || {}).ok);
    if (k === 'quiz') return LESSONS[id].quiz.every((_, n) => (r.quiz[n] || {}).ok);
    return true;
  }
  const quizItem = (n, q, a, key, order, from) => {
    a = a || { picked: [] }; const seq = order || q.c.map((_, i) => i), miss = a.picked.filter(i => i !== q.a);
    return '<li><div class="qn">' + (n + 1) + (a.ok ? '<svg viewBox="0 0 60 60" aria-hidden="true">' + (miss.length ? '<path d="M30 6 L36 23 L54 23 L40 34 L45 52 L30 41 L15 52 L20 34 L6 23 L24 23 Z"/>' : '<path d="M44 9 C20 0 3 18 6 34 C10 54 42 58 52 38 C58 24 46 8 28 7"/>') + '</svg>' : miss.length ? '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M48 6 L12 54"/></svg>' : '') + '</div><fieldset><legend>' + (from ? '<small class="from">' + from + '</small>' : '') + md(q.q) + '</legend>' + seq.map((i, pos) => '<button type="button" class="choice ' + (a.ok && i === q.a ? 'right' : miss.includes(i) ? 'miss' : '') + '" data-a="' + key + '" data-n="' + n + '" data-i="' + i + '" ' + (a.ok || miss.includes(i) ? 'disabled' : '') + '><i>' + '가나다라'[pos] + '</i><span>' + md(q.c[i]) + '</span></button>').join('') + (a.ok ? '<p class="why"><b>' + (miss.length ? '이제 맞았습니다.' : '맞았습니다.') + '</b> ' + md(q.why) + '</p>' : miss.length ? '<p class="why"><b>아깝습니다. 힌트:</b> ' + md(q.hint) + '</p>' : '') + '</fieldset></li>';
  };
  const shuffle = (n, seed) => { const a = [...Array(n).keys()]; let s = seed * 9301 + 49297; for (let i = n - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  function stepReview(x, L, r) {
    if (!r.review || (!r.review.keys.length && !r.done)) { r.review = { keys: S.dueCards(x.no).filter(k => here(k.split('#')[0])), ans: {} }; S.save(); }
    if (!r.review.keys.length) return '<div class="col"><p>오늘 되짚을 문제가 없습니다. 바로 읽기로 넘어가세요.</p></div>';
    return '<div class="col"><p class="muted">책을 보지 않고 떠올리는 것만으로도 오래 기억됩니다. 틀려도 괜찮습니다. 틀린 문제는 내일 다시 나옵니다.</p><ol class="quiz">' + r.review.keys.map((k, n) => { const [id, i] = k.split('#'); return quizItem(n, LESSONS[id].quiz[+i], r.review.ans[k], 'rv', shuffle(LESSONS[id].quiz[+i].c.length, x.no * 7 + n), label(info(id)) + '에서 배운 것'); }).join('') + '</ol></div>';
  }
  const speakBtn = () => '<div class="tool">' + ('speechSynthesis' in window ? '<button type="button" class="btn small" data-a="speak">' + icon('play') + '<span>소리로 듣기</span></button>' : '') + '<button type="button" class="btn small" data-a="askq">' + icon('help') + '모르는 말 묻기</button></div>';
  const vlink = v => { const o = (window.VIDEOS || {})[v]; return o ? '<a href="https://www.youtube.com/watch?v=' + v + '" target="_blank" rel="noopener">' + esc(o.t) + '</a> <span class="muted">(' + esc(o.c) + ')</span>' : ''; };
  const refs = L => { const a = (L.ref || []).map(vlink).filter(Boolean); return a.length ? '<div class="refs"><b>이 장을 쓸 때 참고한 영상</b><ul>' + a.map(t => '<li>' + icon('video') + '<span>' + t + '</span></li>').join('') + '</ul></div>' : ''; };
  function stepRead(x, L) {
    return speakBtn() + '<div class="prose col" id="prose">' + blocks(L.read) + (L.more ? '<details class="more" style="margin-top:2.2rem;border-top:1px solid var(--line)"><summary style="cursor:pointer;font-weight:800;padding:1rem 0">더 알고 싶다면: ' + esc(L.more.t) + ' <span class="muted" style="font-weight:400">(안 읽어도 됩니다)</span></summary><div class="prose">' + blocks(L.more.b) + '</div></details>' : '') + refs(L) + '</div>';
  }

  /* 따라 하기 + 실습장 */
  const lab = { prompt: '', fresh: false, phone: false, pair: false, err: '', said: '', code: '' };
  const topicOf = L => (L.practice.lab && S.proj(L.practice.lab).topic) || '산악회 가을 산행';
  function stepDo(x, L, r) {
    const P = L.practice, tp = topicOf(L);
    const steps = P.steps.map((s, n) => {
      let h = s.b ? blocks(s.b) : '';
      if (s.topic) { const pj = S.proj(P.lab); h += '<div class="chips">' + s.topic.map(t => '<button type="button" class="chip" data-a="topic" data-v="' + esc(t) + '" aria-pressed="' + (pj.topic === t) + '">' + esc(t) + '</button>').join('') + '</div><label class="field"><span>직접 쓰기</span><input data-in="topic" maxlength="40" value="' + (pj.topic && !s.topic.includes(pj.topic) ? esc(pj.topic) : '') + '" placeholder="예: 부녀회 김장 나눔"></label>'; }
      if (s.form) h += '<div style="display:grid;gap:.7rem">' + s.form.f.map((f, i) => '<label class="field"><span>' + (i + 1) + '. ' + esc(f[0]) + '</span><textarea rows="2" style="min-height:3.6rem" data-in="memo" data-k="f' + n + '_' + i + '" placeholder="' + esc(f[1]) + '">' + esc(r.memo['f' + n + '_' + i] || '') + '</textarea></label>').join('') + '</div><button type="button" class="btn" data-a="' + (P.lab ? 'form' : 'copy-form') + '" data-n="' + n + '">' + icon(P.lab ? 'slip' : 'copy') + (P.lab ? '한 장으로 묶어 주문칸에 넣기' : '한 장으로 묶어 복사하기') + '</button>';
      if (s.dl) h += '<div class="dl">' + [].concat(s.dl).map(d => '<div><button type="button" class="btn" data-a="dl" data-f="' + esc(d.f) + '" data-name="' + esc(d.name) + '" data-to="' + esc(d.to || workOf(x) || '') + '">' + icon('save') + esc(d.l) + '</button><span class="muted">파일 이름: <code>' + esc(d.name) + '</code></span></div>').join('') + '</div>';
      if (s.say) h += '<div class="say-box' + (s.mono ? ' mono' : '') + '">' + esc(s.say.replace('{topic}', tp)) + '</div><button type="button" class="btn" data-a="' + (P.lab ? 'fill' : 'copy-say') + '" data-n="' + n + '">' + icon(P.lab ? 'right' : 'copy') + (P.lab ? '주문칸에 넣기' : s.mono ? '이 글 복사하기' : '이 말 복사하기') + '</button>';
    if (s.ask) h += '<div class="say-box">' + esc(s.ask) + '</div><button type="button" class="btn" data-a="copy-ask" data-n="' + n + '">' + icon('copy') + '이 말 복사하기</button>';
      if (s.ticks) h += '<div class="ticks">' + s.ticks.map((t, i) => '<label><input type="checkbox" data-a="ptick" data-k="t' + n + '_' + i + '" ' + (r.memo['t' + n + '_' + i] ? 'checked' : '') + '><span>' + md(t) + '</span></label>').join('') + '</div>';
      if (s.memo) h += '<label class="field"><span>' + esc(s.memo.l) + '</span><textarea data-in="memo" data-k="' + s.memo.k + '" ' + (s.memo.big ? '' : 'rows="2" style="min-height:3.6rem"') + ' placeholder="' + esc(s.memo.ph) + '">' + esc(r.memo[s.memo.k] || '') + '</textarea></label>';
      if (s.help) h += '<details class="help"><summary>잘 안 되나요?</summary><dl>' + s.help.map(q => '<dt>' + esc(q[0]) + '</dt><dd>' + md(q[1]) + '</dd>').join('') + '</dl></details>';
      return '<li class="' + (r.checks[n] ? 'ok' : '') + '"><header><i>' + (n + 1) + '</i><h2>' + esc(s.t) + '</h2></header><div class="in">' + h + '</div><label class="check"><input type="checkbox" data-a="check" data-n="' + n + '" ' + (r.checks[n] ? 'checked' : '') + '><span>' + esc(s.check) + '</span></label></li>';
    }).join('');
    const wk = !P.lab && workOf(x);
    return '<div class="col" style="max-width:' + (P.lab ? '100%' : '46rem') + '"><p style="margin-bottom:1.2rem;max-width:46rem">' + md(P.intro) + '</p>' + (wk ? '<p class="where">' + icon('folder') + '<span><b>오늘 일할 곳</b> <code>C:\\ai\\' + wk + '</code> ' + workSay(x) + '</span></p>' : '') + '</div><div class="do ' + (P.lab ? '' : 'one') + '"><div><ol class="do-steps">' + steps + '</ol><p class="stuck-p"><button type="button" class="btn small" data-a="stuck">' + icon('help') + '막혔어요, 코치에게 묻기</button></p></div>' + (P.lab ? '<section class="lab" id="lab" aria-label="실습장">' + labHtml(L) + '</section>' : '') + '</div>';
  }
  function labHtml(L) {
    const pj = S.proj(L.practice.lab), v = pj.versions, c = v[pj.cur], on = online(), mk = busy && busy.key === 'make', two = lab.pair && v.length > 1;
    const fr = (o, t) => '<iframe title="' + t + '" sandbox="allow-scripts allow-forms allow-modals" srcdoc="' + esc(o.html) + '"></iframe>';
    let h = '<header><span>실습장</span><small>' + (on ? '요리사: ' + (ROOM ? '교실 AI' : 'Claude 연결됨') : '요리사: 다른 AI를 빌려 씁니다') + '</small></header><div class="lab-in">';
    h += '<textarea class="ask" id="lab-ask" aria-label="요리사에게 할 말" placeholder="요리사에게 할 말. 왼쪽의 주문칸에 넣기를 누르거나 직접 적으세요.">' + esc(lab.prompt) + '</textarea><div class="row tight">';
    h += on ? '<button type="button" class="btn main" data-a="make" ' + (mk ? 'disabled' : '') + '>' + icon('pot') + '시키기</button>' : '<button type="button" class="btn main" data-a="other">' + icon('copy') + '다른 AI에게 시키기</button><button type="button" class="btn small" data-a="sample">연습용 결과 넣기</button>';
    if (v.length) h += '<div class="seg" role="group" aria-label="만드는 방법"><button type="button" data-a="fresh" data-v="0" aria-pressed="' + !lab.fresh + '">지금 것 고치기</button><button type="button" data-a="fresh" data-v="1" aria-pressed="' + lab.fresh + '">처음부터 새로</button></div>';
    h += '</div>';
    if (lab.err) h += '<p class="err" role="alert">' + esc(lab.err) + '</p>';
    else if (lab.said && !mk) h += '<p class="said"><b>요리사의 말</b> ' + esc(lab.said) + '</p>';
    h += '<div class="view ' + (lab.phone ? 'phone ' : '') + '"><div class="bar">';
    if (v.length) h += v.map((o, i) => '<button type="button" class="chip" data-a="ver" data-i="' + i + '" aria-pressed="' + (i === pj.cur) + '" title="' + esc(o.prompt || '연습용 결과') + '">' + (i + 1) + '판</button>').join('') + '<span class="gap"></span>' + (v.length > 1 ? '<button type="button" class="chip" data-a="pair" aria-pressed="' + lab.pair + '">1판과 나란히</button>' : '') + '<button type="button" class="chip" data-a="phone" aria-pressed="' + lab.phone + '">휴대폰 크기</button>';
    else h += '<span>결과 화면</span>';
    h += '</div><div class="screen ' + (two ? 'pair' : '') + '">' + (mk ? '<div class="none">' + waitBox('make', '요리사가 만들고 있습니다.', '보통 15초에서 1분쯤 걸립니다.') + '</div>' : c ? (two ? '<div class="half"><b>1판</b>' + fr(v[0], '1판') + '</div><div class="half"><b>' + (pj.cur + 1) + '판</b>' + fr(c, (pj.cur + 1) + '판 결과') + '</div>' : fr(c, (pj.cur + 1) + '판 결과')) : '<div class="none"><p>아직 아무것도 없습니다.<br>주문을 넣으면 여기에 차려집니다.</p></div>') + '</div></div>';
    h += '<div class="row tight lab-tools">' + (c ? '<button type="button" class="btn small" data-a="big">' + icon('open') + '크게 보기</button><button type="button" class="btn small" data-a="save-file">' + icon('save') + '내 컴퓨터에 저장</button><button type="button" class="btn small" data-a="see-code">' + icon('file') + '코드 구경</button>' : '') + (on ? '<button type="button" class="btn small plain" data-a="other">다른 AI로 하기</button><button type="button" class="btn small plain" data-a="sample">연습용 결과 넣기</button>' : '') + '</div>';
    return h + '</div>';
  }
  function otherAi() {
    modal('<h2>다른 AI에게 시키기</h2><p class="muted">챗GPT, 제미나이, 클로드 무엇이든 됩니다. 만든 코드를 받아 와서 여기에 차립니다.</p><ol class="mini-steps"><li><span>주문을 복사합니다.<br><button type="button" class="btn small main" data-a="copy-order" style="margin-top:.4rem">' + icon('copy') + '주문 복사하기</button></span></li><li><span>AI를 열어 붙여 넣고(Ctrl + V) 보냅니다.<br><a href="https://chatgpt.com" target="_blank" rel="noopener">챗GPT 열기</a> · <a href="https://gemini.google.com" target="_blank" rel="noopener">제미나이 열기</a> · <a href="https://claude.ai" target="_blank" rel="noopener">클로드 열기</a></span></li><li><span>기호가 가득한 <b>코드 상자의 복사 단추</b>를 누르고, 돌아와 아래에 붙여 넣습니다.</span></li></ol><textarea class="codebox" id="lab-code" spellcheck="false" aria-label="코드 붙여 넣는 칸" placeholder="여기에 코드를 붙여 넣으세요">' + esc(lab.code) + '</textarea><p id="code-err" class="err" role="alert" hidden></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn small" data-a="sample">연습용 결과 넣기</button><button type="button" class="btn small" data-a="close">닫기</button><button type="button" class="btn small main" data-a="show-code">화면으로 보기</button></div>', 'wide-dlg');
  }
  function paintLab() { const e = $('#lab'); if (e && cur) e.innerHTML = labHtml(LESSONS[cur.id]); }
  function addVersion(o) { const pj = S.proj(LESSONS[cur.id].practice.lab); pj.versions.push(Object.assign({ at: Date.now(), lesson: cur.id }, o)); if (pj.versions.length > 24) pj.versions.splice(1, 1); pj.cur = pj.versions.length - 1; lab.err = ''; lab.fresh = false; S.save(); if (S.full) toast('저장 공간이 거의 찼습니다. 설정에서 기록을 내보내 두세요.'); }
  function extractHtml(t) {
    t = String(t || '').trim(); const f = t.match(/```(?:html)?\s*([\s\S]*?)```/i); if (f) t = f[1].trim();
    const a = t.search(/<!doctype|<html/i), z = t.toLowerCase().lastIndexOf('</html>');
    if (a >= 0) return t.slice(a, z > 0 ? z + 7 : undefined);
    return /<[a-z][\s\S]*>/i.test(t) ? '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><body>' + t + '</body></html>' : '';
  }
  function makeText(L) { // 만드는 AI에게 건넬 글
    const pj = S.proj(L.practice.lab), c = pj.versions[pj.cur], past = pj.versions.slice(0, pj.cur + 1).map(v => v.prompt).filter(Boolean).slice(-8);
    return (past.length && !lab.fresh ? '[지금까지의 부탁]\n' + past.map((p, i) => (i + 1) + '. ' + p.replace(/\n/g, ' / ')).join('\n') + '\n\n' : '') + (c && !lab.fresh ? '[지금 코드]\n' + c.html + '\n\n' : '') + '[이번 부탁]\n' + lab.prompt.trim();
  }

  function stepQuiz(x, L, r) { return '<div class="col"><ol class="quiz">' + L.quiz.map((q, n) => quizItem(n, q, r.quiz[n], 'qz', shuffle(q.c.length, x.no * 31 + n * 17 + 5))).join('') + '</ol></div>'; }

  /* ---------- 코치 검사 ---------- */
  function markText(text, marks) {
    const hit = []; (marks || []).forEach((m, i) => { const q = (m.quote || '').trim(); const at = q ? text.indexOf(q) : -1; if (at >= 0 && !hit.some(h => at < h.e && at + q.length > h.s)) hit.push({ s: at, e: at + q.length, i, k: m.kind }); });
    hit.sort((a, b) => a.s - b.s); let o = '', p = 0;
    hit.forEach(h => { o += esc(text.slice(p, h.s)) + '<u class="' + (h.k === 'fix' ? 'fix' : 'good') + '">' + esc(text.slice(h.s, h.e)) + '</u><sup>' + (h.i + 1) + '</sup>'; p = h.e; });
    return o + esc(text.slice(p));
  }
  const dots = n => '<span role="img" aria-label="5점 가운데 ' + n + '점">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span>';
  function graded(f, pop) {
    const d = f.data, pass = d.verdict !== 'again';
    let h = '<div class="graded">' + (pass ? '<span class="big-stamp">' + stamp(pop ? 'pop' : '') + '</span>' : '') + '<p class="pen">' + esc(d.headline || (pass ? '잘 하셨습니다' : '한 번만 더 볼까요?')) + '</p><p class="written">' + markText(f.text || '', d.marks) + '</p>';
    if (d.marks && d.marks.length) h += '<ol class="notes">' + d.marks.map((m, i) => '<li><i>' + (i + 1) + '</i><span>' + ((f.text || '').includes((m.quote || '').trim()) ? '' : '"' + esc(m.quote) + '" ') + esc(m.note) + '</span></li>').join('') + '</ol>';
    if (d.scores) h += '<ul class="score"><li>핵심을 잡았나 ' + dots(d.scores.understand) + '</li><li>내 말로 했나 ' + dots(d.scores.words) + '</li><li>직접 해 봤나 ' + dots(d.scores.doing) + '</li></ul>';
    h += '<div class="fb">' + [['praise', '잘한 점'], ['fix', pass ? '한 걸음 더' : '고칠 점'], ['easy', '쉽게 다시 말하면'], ['raw', '코치의 답'], ['next', '해 볼 일']].filter(k => d[k[0]]).map(k => '<section><h3>' + k[1] + '</h3><p style="white-space:pre-line">' + esc(d[k[0]]) + '</p></section>').join('') + '</div></div>';
    return h;
  }
  function stepCoach(x, L, r) {
    const E = L.explain, f = r.feedbacks[r.feedbacks.length - 1], wt = busy && busy.key === 'review';
    let h = '<div class="col">';
    if (wt) return h + '<p class="written">' + esc(r.explain) + '</p>' + waitBox('review', '코치가 색연필을 들고 읽는 중입니다.', '10초에서 30초쯤 걸립니다.') + '</div>';
    if (f && !r.rewrite) {
      h += graded(f, r.pop); r.pop = false;
      if (f.data.question) {
        h += '<section style="margin-top:1.6rem"><h2 style="font-size:1.2rem">코치가 묻습니다</h2><p style="margin-top:.4rem;font-size:1.08rem">' + esc(f.data.question) + '</p><div class="thread">' + r.thread.map(t => '<div class="' + t.w + '">' + esc(t.t) + '</div>').join('') + '</div>';
        if (busy && busy.key === 'reply') h += '<div style="margin-top:.8rem">' + waitBox('reply', '코치가 답을 읽는 중입니다.', '잠시만 기다려 주세요.') + '</div>';
        else if (r.thread.length < 6 && !(r.thread.length && !r.thread[r.thread.length - 1].more)) h += '<label class="field" style="margin-top:.8rem"><span>내 답<small>건너뛰어도 됩니다</small></span><textarea id="reply" rows="3" placeholder="생각나는 대로 적어 보세요."></textarea></label><div class="row" style="margin-top:.6rem"><button type="button" class="btn" data-a="reply">' + icon('send') + (online() ? '코치에게 답하기' : '적어 두기') + '</button></div>';
        h += '</section>';
      }
      h += '<p class="row" style="margin-top:1.6rem"><button type="button" class="btn ' + (f.data.verdict === 'again' ? 'main big' : 'small') + '" data-a="rewrite-ex">' + icon('note') + '고쳐 써서 다시 검사받기</button><button type="button" class="btn small" data-a="askq">' + icon('help') + '코치에게 더 묻기</button></p></div>';
      return h;
    }
    if (E.qs) h += '<p style="font-size:1.12rem;font-weight:600;line-height:1.7">' + esc(E.q) + '</p><p class="muted" style="margin:.3rem 0 1rem">세 가지를 묻습니다. 사람에게 말하듯이, 두세 문장씩이면 됩니다.</p>';
    h += (E.qs ? '' : '<p style="font-size:1.12rem;font-weight:600;line-height:1.7">' + esc(E.q) + '</p>') + '<details style="margin:.6rem 0 .8rem"><summary style="cursor:pointer;font-weight:800;color:var(--green)">무엇을 써야 할지 모르겠어요</summary><p style="margin-top:.4rem">이런 것이 들어가면 좋습니다. 그대로 베끼지 말고 내 말로 바꿔 보세요.</p><ul class="dash" style="margin-top:.3rem">' + E.points.map(p => '<li style="padding-left:1rem">· ' + esc(p) + '</li>').join('') + '</ul></details>' + (E.qs ? E.qs.map((q, i) => '<label class="field iv"><span><i>' + (i + 1) + '</i>' + esc(q) + '</span><textarea class="lined" data-in="memo" data-k="qs' + i + '" placeholder="' + (i ? '' : esc(E.ph)) + '">' + esc(r.memo['qs' + i] || '') + '</textarea></label>').join('') : '<label class="sr" for="explain">내 설명</label><textarea class="lined" id="explain" placeholder="' + esc(E.ph) + '">' + esc(r.explain) + '</textarea>') + '<p class="muted" style="font-size:.95rem;margin-top:.4rem">맞춤법은 보지 않습니다. 자판이 느리면 윈도우 키를 누른 채 H를 눌러 말로 적어도 됩니다.</p>';
    h += '<fieldset style="margin-top:1.2rem"><legend style="font-weight:800;margin-bottom:.45rem">오늘은 어땠나요?</legend><div class="chips">' + ['쉬웠어요', '알맞았어요', '어려웠어요'].map(m => '<button type="button" class="chip" data-a="mood" data-v="' + m + '" aria-pressed="' + (r.mood === m) + '">' + m + '</button>').join('') + '</div></fieldset>';
    if (lab.cerr) h += '<p class="err" role="alert" style="margin-top:1rem">' + esc(lab.cerr) + '</p>';
    const viaCopy = '<ol class="mini-steps"><li><span>아래 단추로 코치에게 보낼 글을 복사합니다.<br><button type="button" class="btn small" data-a="copy-review" style="margin-top:.4rem">' + icon('copy') + '보낼 글 복사하기</button></span></li><li><span><a href="https://chatgpt.com" target="_blank" rel="noopener">챗GPT</a>, <a href="https://gemini.google.com" target="_blank" rel="noopener">제미나이</a>, <a href="https://claude.ai" target="_blank" rel="noopener">클로드</a> 가운데 하나에 붙여 넣고 보냅니다.</span></li><li><span>돌아온 답을 통째로 복사해 아래에 붙여 넣습니다.</span></li></ol><label class="field"><span>AI 코치의 답</span><textarea id="paste" rows="4" placeholder="여기에 붙여 넣으세요"></textarea></label><button type="button" class="btn" data-a="paste-review" style="margin-top:.6rem">답 저장하기</button>';
    h += '<div class="paths" style="margin-top:1.4rem">';
    if (online()) h += '<button type="button" class="btn main big" data-a="review">' + icon('note') + '코치에게 검사받기</button>';
    h += '<details class="help" style="background:var(--desk-2)" ' + (online() ? '' : 'open') + '><summary style="color:inherit">' + (online() ? '다른 AI에게 검사받기' : 'AI에게 검사받기') + '</summary><div style="padding:.2rem 1rem 1rem">' + viaCopy + '</div></details><details class="help" style="background:var(--desk-2)" ' + (r.self ? 'open' : '') + '><summary style="color:inherit" data-a="self-open">AI 없이 스스로 검사하기</summary><div style="padding:.2rem 1rem 1rem"><p><b>모범 설명</b></p><p class="tip" style="margin:.3rem 0 .8rem">' + esc(E.model) + '</p><p style="margin-bottom:.5rem"><b>내 글에 들어 있는 것에 표시하세요.</b></p><div class="ticks">' + E.points.map((p, i) => '<label><input type="checkbox" class="self" data-i="' + i + '"><span>' + esc(p) + '</span></label>').join('') + '</div><button type="button" class="btn" data-a="self-review" style="margin-top:.8rem">스스로 검사 마치기</button></div></details></div></div>';
    return h;
  }
  /* 코치의 기억: 지난번에 짚은 점을 다음 검사 때 함께 보낸다. 저장만 하고 읽지 않으면 피드백이 쌓여도 나아지지 않는다. */
  function lastWord(id) {
    const x = info(id), mine = S.rec(id).feedbacks.slice(-1)[0], v = t => (t || '').trim() || '없음';
    if (mine) return '[이 장을 지난번에 검사한 결과] 판정: ' + (mine.data.verdict === 'again' ? '한 번 더' : '통과') + '\n그때 쓴 글: ' + v(mine.text).replace(/\n/g, ' ') + '\n짚은 점: ' + v(mine.data.fix) + '\n코치의 질문: ' + v(mine.data.question);
    const y = [...ALL].reverse().find(k => k.no < x.no && lessonOf(k.id) && lessonOf(k.id).feedbacks.length); if (!y) return '';
    const d = lessonOf(y.id).feedbacks.slice(-1)[0].data;
    return '[지난번 ' + label(y) + ' "' + y.t + '" 검사 때 코치가 남긴 말]\n짚은 점: ' + v(d.fix) + '\n해 볼 일: ' + v(d.next) + '\n코치의 질문: ' + v(d.question);
  }
  function reviewText(id) { // 코치에게 보내는 기록. 이름은 넣지 않는다(개인정보처리방침에 그렇게 적었다)
    const x = info(id), L = LESSONS[id], r = S.rec(id), E = L.explain, p = S.s.profile;
    const pj = L.practice.lab ? S.proj(L.practice.lab) : null, mine = pj ? pj.versions.filter(v => v.lesson === id) : [];
    const memo = L.practice.steps.filter(s => s.memo && r.memo[s.memo.k]).map(s => '- ' + s.memo.l + ': ' + r.memo[s.memo.k]);
    return ['[오늘의 장] ' + label(x) + ' "' + x.t + '". 질문: ' + x.q,
      '[핵심]\n' + E.points.map((t, i) => (i + 1) + '. ' + t).join('\n'),
      '[자주 하는 오해]\n' + E.miss.map(t => '- ' + t).join('\n'),
      '[모범 설명: 견주어 보는 용도입니다. 배우는 분에게 그대로 보여 주지 마세요]\n' + E.model,
      '[배우는 분] 컴퓨터: ' + { first: '아직 낯섦', some: '문서와 인터넷 정도', ok: '웬만큼 혼자 함' }[p.level] + (p.dream ? ', 만들고 싶은 것: ' + p.dream : ''),
      '[확인 문제] ' + L.quiz.map((q, n) => { const a = r.quiz[n]; return (n + 1) + '번 ' + (!a || !a.ok ? '안 풂' : a.picked.length === 1 ? '한 번에 맞힘' : a.picked.length + '번 만에 맞힘'); }).join(', '),
      '[실습 기록] 표시한 단계 ' + Object.values(r.checks).filter(Boolean).length + '/' + L.practice.steps.length + (mine.length ? '\nAI에게 한 부탁:\n' + mine.map(v => '- ' + (v.prompt || '(연습용 결과를 넣어 봄)').replace(/\n/g, ' / ')).join('\n') : '') + (memo.length ? '\n적어 둔 것:\n' + memo.join('\n') : ''),
      '[오늘의 느낌] ' + (r.mood || '고르지 않음'), lastWord(id),
      E.qs ? '[코치 인터뷰] ' + E.q + '\n' + E.qs.map((q, i) => '질문 ' + (i + 1) + '. ' + q).join('\n') + '\n(번호마다 답이 하나씩 있습니다. 세 답을 모두 읽고, 가장 약한 답 하나를 골라 고칠 점으로 짚어 주세요.)' : '[질문] ' + E.q, '[배우는 분의 설명]\n"""\n' + r.explain.trim() + '\n"""'].filter(Boolean).join('\n\n');
  }
  function askText(id, q) { // 궁금한 것을 물을 때 함께 보내는 것: 오늘 배운 것, 이미 배운 낱말, 앞으로 배울 장
    const x = info(id), L = LESSONS[id], old = Object.entries(WORDS).filter(([, w]) => info(w.w) && info(w.w).no < x.no).map(([k]) => k), nw = (L.words || []).filter(k => WORDS[k]).map(k => k + ' = ' + plain(WORDS[k].e));
    return ['[오늘의 장] ' + label(x) + ' "' + x.t + '". 질문: ' + x.q, '[오늘 배운 것]\n' + L.recap.concat(L.explain.points).map(t => '- ' + plain(t)).join('\n'), nw.length ? '[오늘 나온 낱말]\n' + nw.join('\n') : '', old.length ? '[이미 배운 낱말] ' + old.join(', ') : '', '[앞으로 배울 장]\n' + ALL.filter(y => y.no > x.no && !y.sat).map(y => { const ws = Object.keys(WORDS).filter(k => WORDS[k].w === y.id); return y.w + '주차 ' + y.d + '일째: ' + y.t + (ws.length ? ' (' + ws.join(', ') + ')' : ''); }).join('\n'), '[배우는 분의 물음]\n"""\n' + q + '\n"""'].filter(Boolean).join('\n\n');
  }
  function stuckText(id, t) { // 막혔을 때 함께 보내는 것: 실습 단계와 교재의 도움말, 실제 단추 이름. 코치가 없는 것을 지어내지 않게 한다
    const x = info(id), P = LESSONS[id].practice, r = S.rec(id), pj = P.lab && S.proj(P.lab), c = pj && pj.versions[pj.cur], one = s => plain(s).replace(/\s+/g, ' ').trim();
    const steps = P.steps.map((s, i) => [(i + 1) + '. ' + one(s.t) + (r.checks[i] ? ' (함)' : ''), ...(s.b || []).flatMap(b => [b.p, b.warn, ...(b.ul || [])]).filter(v => typeof v === 'string').map(v => '   ' + one(v)), s.say ? '   AI에게 보낼 말: ' + one(s.say).slice(0, 160) : '', ...(s.help || []).map(([q, a]) => '   이럴 때 "' + one(q) + '": ' + one(a))].filter(Boolean).join('\n')).join('\n');
    return ['[오늘의 장] ' + label(x) + ' "' + x.t + '"', '[실습 단계와 도움말]\n' + steps,
      pj ? '[실습장의 모양] 실습 단계 옆(휴대폰은 아래)에 있습니다. 위에서부터 주문칸, "시키기" 단추, 결과 화면입니다. 결과가 나오면 그 위에 "1판", "2판" 단추가 생겨 앞의 것을 다시 볼 수 있습니다. 맨 아래에 "크게 보기", "내 컴퓨터에 저장", "코드 구경", "다른 AI로 하기", "연습용 결과 넣기"가 있습니다.\n이럴 때 "결과가 비었거나 하얗게만 나와요": 단계에 있는 "주문칸에 넣기"를 다시 누르고 "시키기"를 한 번 더 누릅니다. 그래도 같으면 "다른 AI로 하기"를 누릅니다.\n이럴 때 "말해도 안 바뀌어요": 아직 안 바뀐 것의 이름(제목, 본문 글, 단추, 배경 같은 것)과 얼마나 바꿀지를 콕 집어 다시 시킵니다.\n이럴 때 "엉뚱하게 바뀌었어요": 결과 위의 앞 판 단추를 눌러 되돌린 다음 다시 시킵니다.\n이럴 때 "1분 넘게 안 나와요": "시키기"를 한 번 더 누릅니다.' : '[일하는 곳] 이 장에는 실습장이 없습니다. 위 단계에 적힌 프로그램과 사이트에서 합니다.',
      c ? '[마지막 부탁] ' + (c.prompt || '연습용 결과') + '\n[지금 코드 앞부분]\n' + c.html.slice(0, 5000) : '', '[막힌 곳: 배우는 분이 쓴 글]\n"""\n' + t + '\n"""'].filter(Boolean).join('\n\n');
  }
  /* 다른 AI가 돌려준 글을 읽는다. 제목 이름이나 꾸밈 기호가 조금 달라도 알아듣는다. */
  const HEADS = [['headline', '총평|한 줄 평|한줄평'], ['good', '잘 쓴 곳|잘 쓴 문장|잘한 문장'], ['bad', '고칠 곳|고칠 문장'], ['praise', '잘한 점|칭찬'], ['fix', '고칠 점|한 걸음 더|아쉬운 점'], ['easy', '쉬운 설명|쉽게 다시 말하면|쉽게 다시|쉽게 말하면'], ['question', '코치의 질문|코치 질문|질문'], ['next', '내일 할 일|해 볼 일|다음 할 일|할 일'], ['scores', '점수'], ['verdict', '판정']];
  function parseCopied(t) {
    const o = {}; let k = '';
    t.replace(/\r/g, '').split('\n').forEach(line => {
      const s = line.replace(/\*\*|__/g, '').replace(/^\s*(?:[#>*•-]+\s*)*(?:\d+[.)]\s+)?/, '').trim();
      const h = HEADS.find(([, re]) => new RegExp('^(?:' + re + ')\\s*(?:[:\\uFF1A]|$)').test(s));
      if (h) { k = h[0]; const v = s.replace(new RegExp('^(?:' + h[1] + ')\\s*[:\\uFF1A]?\\s*'), ''); if (v) o[k] = (o[k] ? o[k] + '\n' : '') + v; }
      else if (k && s) o[k] = (o[k] ? o[k] + '\n' : '') + s;
    });
    const none = v => /^[("“]?없음[)"”.]*$/.test((v || '').trim()) ? '' : (v || '').trim();
    const marks = []; ['good', 'bad'].forEach(kd => (o[kd] || '').split('\n').forEach(l => { const m = l.match(/["“”'‘’「]([^"“”'‘’「」]{2,80})["“”'‘’」]\s*[|:,\uFF1A~\-]*\s*(.*)$/); if (m) marks.push({ quote: m[1].trim(), kind: kd === 'good' ? 'good' : 'fix', note: m[2].trim() || (kd === 'good' ? '잘 쓴 곳입니다.' : '한 번 더 살펴볼 곳입니다.') }); }));
    const d = { headline: (o.headline || '').split('\n')[0], praise: none(o.praise), fix: none(o.fix), easy: none(o.easy), question: none(o.question), next: none(o.next), marks };
    const n = (o.scores || '').replace(/\/\s*5/g, '').match(/[1-5]/g) || []; if (n.length === 3) d.scores = { understand: +n[0], words: +n[1], doing: +n[2] };
    d.verdict = /한 번 더|재도전|다시/.test(o.verdict || '') ? 'again' : 'pass';
    if (!d.praise && !d.fix) { d.raw = t.trim(); d.headline = d.headline || '코치의 답을 받았습니다'; }
    return d;
  }
  /* 공부 일지: 장마다 글 파일(.md) 하나. 옵시디언이나 메모장으로 열린다. */
  const noteName = x => (label(x) + '. ' + x.t.replace(/^작품 \d+\. /, '')).replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
  function noteText(x) {
    const r = lessonOf(x.id), L = LESSONS[x.id], f = r.feedbacks.slice(-1)[0], d = f.data, sc = d.scores, pv = ALL[x.no - 2], day = S.ymd(f.at);
    const words = Object.entries(WORDS).filter(([, w]) => w.w === x.id), asked = L.practice.lab ? S.proj(L.practice.lab).versions.filter(v => v.lesson === x.id && v.prompt) : [], li = t => String(t).replace(/\s*\n\s*/g, ' / ');
    const part = (h, t) => t ? '\n## ' + h + '\n\n' + t + '\n' : '', row = (h, t) => t ? '- **' + h + '** ' + li(t) + '\n' : '';
    return '---\n장: ' + x.id + '\n날짜: ' + day + '\n판정: ' + (r.verdict === 'again' ? '한 번 더' : '통과') + (sc ? '\n점수: ' + (sc.understand + sc.words + sc.doing) : '') + '\n---\n\n# ' + noteName(x) + '\n\n> ' + x.q + '\n'
      + part('내 말로 쓴 답', f.text)
      + part('코치의 빨간 펜', d.raw ? d.raw : (row('총평', d.headline) + row('잘한 점', d.praise) + row('고칠 점', d.fix) + row('쉽게 다시 말하면', d.easy) + row('해 볼 일', d.next)).trimEnd())
      + part('코치의 꼬리 질문', d.question ? d.question + (r.thread.length ? '\n\n' + r.thread.map(m => '- **' + (m.w === 'me' ? '나' : '코치') + '** ' + li(m.t)).join('\n') : '') : '')
      + part('AI에게 시킨 말', asked.map((v, i) => (i + 1) + '. ' + li(v.prompt)).join('\n'))
      + part('오늘 기억할 것', L.recap.map((t, i) => (i + 1) + '. ' + plain(t)).join('\n'))
      + part('오늘 만난 낱말', words.map(([k, w]) => '- **' + k + '** ' + plain(w.e)).join('\n'))
      + part('고쳐 쓰기 전 글', r.feedbacks.slice(0, -1).map(v => '- ' + S.ymd(v.at) + ': ' + li(v.text)).join('\n'))
      + (pv && lessonOf(pv.id) && lessonOf(pv.id).feedbacks.length ? '\n지난 장: [[' + noteName(pv) + ']]\n' : '');
  }
  const noDay = v => String(v.why).replace(info(v.lesson) ? /^(\d일째|작품)(에서는|에서|에는|에|의|,)?\s+/ : /^$/, '');
  function weekNote(w) { const d = S.s.weekly[w].data, ul = a => a.map(t => '- ' + t).join('\n'); return '---\n주차: ' + w + '\n날짜: ' + S.ymd(S.s.weekly[w].at) + '\n---\n\n# ' + w + '주차 돌아보기\n\n' + (d.raw ? d.raw + '\n' : d.summary + '\n\n## 잘한 점\n\n' + ul(d.strengths) + '\n\n## 한 번 더 볼 곳\n\n' + ul(d.weak.map(v => (info(v.lesson) ? '[[' + noteName(info(v.lesson)) + ']] ' : '') + noDay(v) + ' ' + v.how)) + '\n\n## 다음 주에 할 일\n\n' + ul(d.plan) + '\n\n> ' + d.message + '\n'); }
  const allNotes = () => ALL.filter(x => here(x.id) && lessonOf(x.id) && lessonOf(x.id).feedbacks.length).map(x => ({ name: noteName(x), text: noteText(x) })).concat(Object.keys(S.s.weekly).map(w => ({ name: w + '주차 돌아보기', text: weekNote(w) })));
  const syncNotes = () => S.server && !ROOM && S.notes(allNotes());
  function addFeedback(id, source, data) { const r = S.rec(id); r.feedbacks.push({ at: Date.now(), source, text: r.explain.trim(), data }); r.verdict = data.verdict || 'pass'; r.rewrite = false; r.thread = []; r.pop = true; lab.cerr = ''; complete(id); syncNotes(); }
  function complete(id) { // 코치 검사를 받는 순간 오늘 몫을 끝낸 것으로 적는다
    const x = info(id), r = S.rec(id), first = !r.done;
    r.done = true; r.doneAt = r.doneAt || S.ymd(); r.reached = stepsOf(id).length;
    if (first) { S.s.log.push({ date: S.ymd(), lesson: id }); LESSONS[id].quiz.forEach((q, n) => { const k = id + '#' + n; S.learnCard(k, x.no); }); }
    S.save();
  }
  function finish(id) { complete(id); location.hash = '#/l/' + id + '/end'; }
  function pageEnd(x, L, r) {
    const st = streak(), nx = nextLesson(), dn = doneList().length, again = r.verdict === 'again';
    return '<article class="sheet"><div class="finish">' + (again ? '<p class="pen" style="font-size:2.6rem">내일 한 번 더!</p>' : stamp('pop')) + '<h2 tabindex="-1">' + label(x) + (x.sat ? '을' : '를') + ' 마쳤습니다</h2><p class="muted num">연속 ' + st.n + '일째, 전체 ' + dn + '/72장</p><ol>' + L.recap.map((t, i) => '<li><i>' + (i + 1) + '</i><span>' + esc(t) + '</span></li>').join('') + '</ol>' + (again ? '<p class="tip warn" style="max-width:34rem;margin:0 auto 1.2rem;text-align:left"><b>도장은 아직입니다</b>다음 장은 열렸으니 걱정하지 마세요. 코치가 짚어 준 곳을 고쳐 다시 쓰면 도장이 찍히고 진도율이 올라갑니다.</p>' : '') + '<div class="row" style="justify-content:center"><a class="btn main" href="#/">오늘 화면으로</a>' + (again ? '<a class="btn" href="#/l/' + x.id + '/coach">지금 고쳐 쓰기</a>' : '') + (x.sat ? '<a class="btn" href="#/notes">이번 주 돌아보기</a>' : '') + '<button type="button" class="btn" data-a="proof">' + icon('copy') + '인증 글 복사</button></div>' + (nx ? '<p class="muted" style="margin-top:1.5rem">다음 장: ' + esc(nx.q) + '</p>' : '') + '</div></article>';
  }

  /* ---------- 코치 노트 ---------- */
  const weekText = w => ALL.filter(x => x.w === w && lessonOf(x.id) && here(x.id) && (lessonOf(x.id).done || lessonOf(x.id).reached)).map(x => { const r = lessonOf(x.id), f = r.feedbacks[r.feedbacks.length - 1]; return '[' + x.id + ' ' + x.t + '] ' + (r.done ? '끝냄' : '하다가 멈춤') + ', ' + Math.round(r.sec / 60) + '분, 느낌: ' + (r.mood || '없음') + '\n확인 문제: ' + LESSONS[x.id].quiz.map((q, n) => { const a = r.quiz[n]; return (n + 1) + '번 ' + (a && a.ok ? a.picked.length + '번 만에' : '안 풂'); }).join(', ') + '\n내 설명: ' + (r.explain || '없음') + (f && f.data.scores ? '\n코치 점수(5점): 핵심 ' + f.data.scores.understand + ', 내 말 ' + f.data.scores.words + ', 실습 ' + f.data.scores.doing : '') + (f && f.data.fix ? '\n코치가 짚은 점: ' + f.data.fix : ''); }).join('\n\n');
  function chart(rows) {
    const W = 480, H = 230, L = 34, B = 38, n = rows.length, gap = (W - L - 14) / Math.max(n, 6), y = v => 14 + (H - B - 14) * (1 - v / 15);
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="코치 점수 흐름">' + [0, 5, 10, 15].map(v => '<path d="M' + L + ' ' + y(v) + 'H' + W + '" stroke="var(--line-2)"/><text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>').join('') + rows.map((r, i) => { const x = L + gap * i + gap * .2, bw = gap * .6; return '<rect x="' + x + '" y="' + y(r.v) + '" width="' + bw + '" height="' + (y(0) - y(r.v)) + '" rx="3" fill="' + (r.again ? 'var(--red)' : 'var(--green)') + '"/><text x="' + (x + bw / 2) + '" y="' + (y(r.v) - 6) + '" text-anchor="middle" style="font-weight:700;fill:var(--ink)">' + r.v + '</text><text x="' + (x + bw / 2) + '" y="' + (H - 12) + '" text-anchor="middle">' + r.t + '</text>'; }).join('') + '</svg>';
  }
  function pageNotes() {
    const L = ALL.filter(x => lessonOf(x.id) && lessonOf(x.id).feedbacks.length), rows = L.map(x => ({ x, f: lessonOf(x.id).feedbacks.slice(-1)[0] })).filter(o => o.f.data.scores).map(o => ({ t: o.x.id, v: o.f.data.scores.understand + o.f.data.scores.words + o.f.data.scores.doing, again: o.f.data.verdict === 'again' })).slice(-12);
    const weeks = [...new Set(L.map(x => x.w))];
    let h = '<header class="page-h"><h1>코치 노트</h1><p>검사받은 글이 모두 여기 모입니다. 예전에 쓴 글을 보면 얼마나 늘었는지 알 수 있습니다.</p>' + (L.length ? '<div class="row" style="margin-top:.9rem"><button type="button" class="btn small" data-a="export-notes">' + icon('save') + '공부 일지 내려받기</button>' + (S.server && !ROOM ? '<span class="muted">앱 폴더의 학습기록 안 "공부 일지"에도 날마다 글 파일로 쌓입니다.</span>' : '') + '</div>' : '') + '</header>';
    if (!L.length) return h + '<div class="sheet empty"><p>아직 검사받은 글이 없습니다. 한 장을 끝내면 코치의 빨간 글씨가 여기에 남습니다.</p><p style="margin-top:1rem"><a class="btn main" href="#/">오늘 한 장 펴기</a></p></div>';
    h += '<div class="cols"><div>' + [...L].reverse().map((x, i) => { const r = lessonOf(x.id); return '<details class="entry sheet" ' + (i ? '' : 'open') + '><summary>' + esc(nameOf(x)) + '<small class="num">' + dateK(S.ymd(r.feedbacks.slice(-1)[0].at)) + '</small></summary>' + graded(r.feedbacks.slice(-1)[0]) + (r.thread.length ? '<div class="pad" style="padding-top:0"><p><b>코치의 질문</b> ' + esc(r.feedbacks.slice(-1)[0].data.question) + '</p><div class="thread">' + r.thread.map(t => '<div class="' + t.w + '">' + esc(t.t) + '</div>').join('') + '</div></div>' : '') + '</details>'; }).join('') + '</div><div class="side">';
    if (rows.length) h += '<section class="sheet pad"><h2 style="font-size:1.15rem">점수 흐름</h2><p class="muted" style="font-size:.93rem;margin-bottom:.5rem">핵심, 내 말, 실습을 더한 점수입니다. 15점이 가장 높습니다.</p>' + chart(rows) + '</section>';
    h += weeks.map(w => { const v = S.s.weekly[w], wt = busy && busy.key === 'week' + w; return '<section class="sheet memo"><h2>' + w + '주차 돌아보기</h2>' + (wt ? '<div style="margin-top:.7rem">' + waitBox('week' + w, '한 주 기록을 읽는 중입니다.', '30초쯤 걸립니다.') + '</div>' : v ? weekly(v.data) + '<p style="margin-top:.8rem"><button type="button" class="btn small" data-a="weekly" data-w="' + w + '">다시 돌아보기</button></p>' : '<p>한 주 동안 쓴 글과 문제 기록을 모아 잘한 점과 약한 곳을 짚어 드립니다.</p><p style="margin-top:.7rem"><button type="button" class="btn" data-a="weekly" data-w="' + w + '">' + (online() ? '코치에게 맡기기' : '기록 복사해서 AI에게 맡기기') + '</button></p>') + (lab.werr ? '<p class="err" style="margin-top:.7rem">' + esc(lab.werr) + '</p>' : '') + '</section>'; }).join('');
    return h + '</div></div>';
  }
  const weekly = d => d.raw ? '<p style="white-space:pre-line">' + esc(d.raw) + '</p>' : '<p class="pen">' + esc(d.message) + '</p><p>' + esc(d.summary) + '</p><h3 style="font-family:var(--sans);font-size:1rem;margin-top:.9rem">잘한 점</h3><ul class="dash prose">' + d.strengths.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul><h3 style="font-family:var(--sans);font-size:1rem;margin-top:.9rem">한 번 더 볼 곳</h3><ul class="dash prose">' + d.weak.map(t => '<li>' + (info(t.lesson) ? '<a href="#/l/' + esc(t.lesson) + '">' + label(info(t.lesson)) + '</a> ' : '') + esc(noDay(t)) + ' <b>' + esc(t.how) + '</b></li>').join('') + '</ul><h3 style="font-family:var(--sans);font-size:1rem;margin-top:.9rem">다음 주에 할 일</h3><ul class="dash prose">' + d.plan.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>';

  /* ---------- 낱말장 ---------- */
  let hide = false; const shown = new Set();
  function pageWords() {
    const known = Object.entries(WORDS).filter(([, w]) => isOpen(w.w));
    return '<header class="page-h"><h1>낱말장</h1><p>지금까지 만난 낱말 ' + known.length + '개입니다. 뜻을 가리고 먼저 떠올려 보면 훨씬 오래 남습니다.</p><div class="row" style="margin-top:.9rem"><button type="button" class="btn small" data-a="hide" aria-pressed="' + hide + '">' + icon('eye') + (hide ? '뜻 보이기' : '뜻 가리고 외우기') + '</button></div></header><div class="words">' + known.map(([k, w]) => '<section class="sheet word"><h3>' + esc(k) + '<small>' + label(info(w.w)) + '</small></h3>' + (hide && !shown.has(k) ? '<button type="button" class="cover" data-a="show" data-w="' + esc(k) + '">뜻을 말해 본 다음 눌러 보세요</button>' : '<p>' + esc(w.e) + '</p><p class="like">식당에 빗대면: ' + esc(w.l) + '</p>') + '</section>').join('') + '</div>';
  }

  /* ---------- 참고한 곳 ---------- */
  function pageRefs() {
    const V = window.VIDEOS || {}, use = {}; ALL.forEach(x => has(x.id) && (card(x.id).ref || []).forEach(v => (use[v] = use[v] || []).push(x)));
    const by = {}; Object.keys(V).forEach(v => (by[V[v].c] = by[V[v].c] || []).push(v));
    return '<header class="page-h"><h1>참고한 곳</h1><p>이 과정의 글과 그림은 모두 새로 썼습니다. 무엇을 다룰지 정하고 빠진 것을 찾을 때 아래 공개 강의와 공식 문서의 도움을 받았습니다. 더 깊이 알고 싶으면 원래 강의를 보세요.</p></header><div class="set">' + Object.keys(by).map(c => '<section class="sheet pad"><h2>유튜브 ' + esc(c) + '</h2><ul class="vids">' + by[c].map(v => '<li>' + icon('video') + '<div><a href="https://www.youtube.com/watch?v=' + v + '" target="_blank" rel="noopener">' + esc(V[v].t) + '</a><br><small class="muted">' + (use[v] || []).map(x => '<a href="#/l/' + x.id + '">' + label(x) + '</a>').join(', ') + '</small></div></li>').join('') + '</ul></section>').join('') + '<section class="sheet pad"><h2>공식 문서와 기관</h2><ul class="vids">' + (window.DOCS || []).map(d => '<li>' + icon('book') + '<div><a href="' + d[1] + '" target="_blank" rel="noopener">' + esc(d[0]) + '</a></div></li>').join('') + '</ul><p class="muted" style="font-size:.95rem">도구의 화면과 요금은 자주 바뀝니다. 글과 다르면 공식 문서가 맞습니다.</p></section></div>';
  }

  /* ---------- 설정 ---------- */
  function pageSet() {
    const p = S.s.profile, u = S.s.ui, on = online(), ch = (a, v, cur, t) => '<button type="button" class="chip" data-a="' + a + '" data-v="' + v + '" aria-pressed="' + (cur === v) + '">' + t + '</button>';
    return '<header class="page-h"><h1>설정</h1></header><div class="set"><section class="sheet pad"><h2>코치 연결</h2>' + (ROOM ? ROOM.coachBox(on) : on ? '<div class="state">' + icon('check') + '<div><b>연결되었습니다.</b><br>이 컴퓨터의 Claude Code가 코치와 요리사를 맡습니다. 쓰는 만큼 내 Claude 이용 한도에서 빠집니다.</div></div>' : '<div class="state off">' + icon('warn') + '<div><b>연결되지 않았습니다.</b><br>' + (window.HANJANG_STATIC ? '홈페이지에서는 코치가 자동으로 연결되지 않습니다. 검사는 다른 AI에 복사해서 받거나 스스로 할 수 있습니다.' : S.server ? '이 컴퓨터에서 Claude Code를 찾지 못했습니다. 설치하고 로그인한 뒤 다시 켜 주세요.' : '폴더의 "시작하기"를 두 번 눌러 켜면 자동으로 연결됩니다. 지금처럼 열어도 공부는 할 수 있고, 검사는 다른 AI에 복사해서 받거나 스스로 할 수 있습니다.') + '</div></div>') + '<fieldset class="field"><legend style="font-weight:800;margin-bottom:.45rem">코치의 말투</legend><div class="chips">' + ch('tone', 'warm', p.tone, '다정하게') + ch('tone', 'plain', p.tone, '담백하게') + ch('tone', 'strict', p.tone, '꼼꼼하게') + '</div></fieldset>' + (ROOM ? '' : '<fieldset class="field"><legend style="font-weight:800;margin-bottom:.45rem">코치의 속도</legend><div class="chips">' + ch('model', 'sonnet', u.model, '보통 (Sonnet)') + ch('model', 'opus', u.model, '느리지만 깊게 (Opus)') + '</div></fieldset>') + '</section>' + (ROOM ? ROOM.meBox() : '') + '<section class="sheet pad"><h2>화면과 소리</h2><fieldset class="field"><legend style="font-weight:800;margin-bottom:.45rem">화면</legend><div class="chips">' + ch('theme', 'paper', u.theme, '흰 종이') + ch('theme', 'board', u.theme, '칠판') + '</div></fieldset><fieldset class="field"><legend style="font-weight:800;margin-bottom:.45rem">읽어 주는 빠르기</legend><div class="chips">' + ch('rate', '0.8', String(u.rate), '천천히') + ch('rate', '0.95', String(u.rate), '보통') + ch('rate', '1.15', String(u.rate), '빠르게') + '</div></fieldset></section><section class="sheet pad"><h2>나와 공부 계획</h2><label class="field"><span>이름</span><input data-in="name" maxlength="12" value="' + esc(p.name) + '"></label><label class="field"><span>만들어 보고 싶은 것</span><input data-in="dream" maxlength="60" value="' + esc(p.dream) + '"></label><fieldset class="field"><legend style="font-weight:800;margin-bottom:.45rem">공부할 요일</legend><div class="chips">' + [1, 2, 3, 4, 5, 6, 0].map(d => '<button type="button" class="chip" data-a="day" data-v="' + d + '" aria-pressed="' + p.days.includes(d) + '">' + DAYN[d] + '</button>').join('') + '</div><p class="muted" style="margin-top:.5rem;font-size:.95rem">' + endLine() + '</p></fieldset></section><section class="sheet pad" ' + (TRIAL ? 'hidden' : '') + '><h2>장 여는 차례</h2><div class="chips">' + ch('free', '0', u.free ? '1' : '0', '한 장씩 차례로') + ch('free', '1', u.free ? '1' : '0', '모두 열어 두기') + '</div><p class="muted" style="font-size:.95rem">처음 배울 때는 한 장씩 차례로를 권합니다. 모두 열어 두어도 도장은 코치 검사를 받아야 찍힙니다.' + (ROOM ? ' 한 번 연 장은 그만두고 환불받을 때 쓴 것으로 셈합니다.' : '') + '</p></section><section class="sheet pad"><h2>학습 기록</h2><p>' + (ROOM ? '기록은 교실에 자동으로 저장됩니다. 휴대폰이나 다른 컴퓨터로 들어와도 하던 곳부터 이어집니다. 내 컴퓨터에도 남기고 싶으면 내보내기를 누르세요.' : S.server ? '기록은 앱 폴더 안의 "학습기록" 폴더에 자동으로 저장됩니다. 폴더를 통째로 옮기면 다른 컴퓨터에서도 이어서 할 수 있습니다. 그 안의 "공부 일지"는 메모장이나 옵시디언으로 열어 볼 수 있습니다.' : '기록은 지금 쓰는 브라우저 안에만 있습니다. 다른 컴퓨터로 옮기거나 브라우저 기록을 지우기 전에 꼭 내보내 두세요.') + '</p><div class="row"><button type="button" class="btn small" data-a="export">' + icon('save') + '기록 내보내기</button><label class="btn small">' + icon('up') + '기록 가져오기<input type="file" accept=".json,application/json" class="sr" data-in="import"></label><button type="button" class="btn small plain" data-a="reset">처음부터 다시 하기</button></div></section></div>';
  }

  /* ---------- 화면 바꾸기 ---------- */
  function route() {
    stopSpeak(); UI.clear(); const h = location.hash.replace(/^#\/?/, '').split('/');
    const main = $('#main'); let html, nav = '';
    if (!S.s.startedAt && h[0] !== 'set') { html = pageHello(); }
    else if (h[0] === 'l') { html = pageLesson(h[1], h[2]); nav = 'home'; }
    else if (h[0] === 'map') { html = pageMap(); nav = 'map'; }
    else if (h[0] === 'notes') { html = pageNotes(); nav = 'notes'; }
    else if (h[0] === 'words') { html = pageWords(); nav = 'words'; }
    else if (h[0] === 'set') { html = pageSet(); nav = 'set'; }
    else if (h[0] === 'refs') { html = pageRefs(); nav = 'map'; }
    else { html = pageHome(); nav = 'home'; }
    if (h[0] !== 'l') cur = null;
    main.innerHTML = html; UI.mount(main);
    $$('.nav a').forEach(a => a.dataset.n === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = (cur ? label(info(cur.id)) + ' · ' : '') + '하루 한 장 바이브코딩';
  }
  function go() { route(); window.scrollTo(0, 0); const t = $('#main h1[tabindex], #main h2[tabindex]'); if (t) t.focus({ preventScroll: true }); }
  function keep() { const y = window.scrollY; route(); window.scrollTo(0, y); }

  /* ---------- 소리로 듣기 ---------- */
  let say = null;
  function stopSpeak() { if (say) { say.stop = true; speechSynthesis.cancel(); $$('.saying').forEach(e => e.classList.remove('saying')); say = null; const b = $('[data-a="speak"]'); if (b) b.innerHTML = icon('play') + '<span>소리로 듣기</span>'; } }
  function speak(btn) {
    if (say) return stopSpeak();
    const list = $$('#prose [data-say]').filter(e => e.offsetParent), me = say = { stop: false }; let i = 0;
    const v = speechSynthesis.getVoices().filter(o => /^ko/i.test(o.lang)); const voice = v.find(o => /natural|google/i.test(o.name)) || v[0];
    btn.innerHTML = icon('stop') + '<span>그만 듣기</span>';
    const next = () => {
      $$('.saying').forEach(e => e.classList.remove('saying'));
      if (me.stop || i >= list.length) return stopSpeak();
      const e = list[i++]; e.classList.add('saying'); e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
      const u = new SpeechSynthesisUtterance(e.innerText); u.lang = 'ko-KR'; u.rate = +S.s.ui.rate; if (voice) u.voice = voice; u.onend = () => { if (!me.stop) next(); }; u.onerror = () => { if (!me.stop) stopSpeak(); };
      speechSynthesis.speak(u);
    };
    next();
  }

  /* ---------- 단추 동작 ---------- */
  const rec = () => S.rec(cur.id);
  const A = {
    size: t => { S.s.ui.size = +t.dataset.v; S.save(); applyUi(); },
    close: () => $('#dlg').close(),
    term: t => { const k = t.dataset.w, w = WORDS[k]; if (w) modal('<h2>' + esc(k) + '</h2><p style="font-size:1.1rem">' + esc(w.e) + '</p><p class="tip">식당에 빗대면: <b style="display:inline">' + esc(w.l) + '</b></p>' + closeBtn); },
    lv: t => { keepHello(); S.s.profile.level = t.dataset.v; route(); },
    day: t => { if (!S.s.startedAt) keepHello(); const d = +t.dataset.v, a = S.s.profile.days, i = a.indexOf(d); if (i < 0) a.push(d); else if (a.length > 1) a.splice(i, 1); S.save(); keep(); },
    'hello-go': () => { keepHello(); if (!S.s.profile.name) { toast('출석부에 적을 이름을 알려 주세요.'); $('#h-name').focus(); return; } S.s.startedAt = S.ymd(); S.save(); location.hash = '#/l/1-1'; go(); },
    step: t => { location.hash = '#/l/' + cur.id + '/' + t.dataset.s; },
    'go-next': () => { const sp = stepsOf(cur.id), i = sp.indexOf(cur.step), r = rec(); r.reached = Math.max(r.reached, i + 1); S.save(); location.hash = '#/l/' + cur.id + '/' + sp[i + 1]; },
    finish: () => finish(cur.id),
    speak,
    /* 도식 */
    pin: t => { const r = t.closest('[data-pins]'), i = t.dataset.i, on = t.getAttribute('aria-pressed') !== 'true'; $$('[data-a="pin"]', r).forEach(b => b.setAttribute('aria-pressed', on && b.dataset.i === i)); },
    trip: t => { const r = t.closest('[data-trip]'), st = JSON.parse(r.dataset.steps); let i = +r.dataset.trip + +t.dataset.d; if (i >= st.length) i = 0; if (i < 0) return; r.dataset.trip = i; const s = st[i], sl = $('.slip', r); sl.style.left = s.x + '%'; sl.style.top = s.y + '%'; sl.textContent = s.s; $('.gone', r).setAttribute('points', st.slice(0, i + 1).map(p => p.x + ',' + p.y).join(' ')); $('.now i', r).innerHTML = (i + 1) + '<small>/ ' + st.length + '</small>'; $('.now b', r).textContent = s.t; $('.now p', r).innerHTML = md(s.d); const b = $$('.now .btn', r); b[0].disabled = i === 0; b[1].textContent = i === st.length - 1 ? '처음부터' : '다음 칸'; },
    nextw: t => { const r = t.closest('[data-next]'), d = JSON.parse(r.dataset.next), o = d.opts[+t.dataset.i]; $$('.chip', r).forEach(b => b.setAttribute('aria-pressed', b === t)); $('.blank', r).textContent = o.w; $('.res', r).innerHTML = UI.barRows(d.opts.map((q, i) => ({ t: q.w, v: q.v, show: q.v + '%', hi: i === 0 }))) + '<p style="margin-top:.8rem">' + (t.dataset.i === '0' ? '저절로 떠올랐을 겁니다. 많이 들어 본 말이니까요.' : '말은 되지만, 사람들이 훨씬 많이 쓰는 말은 따로 있습니다.') + ' AI도 이렇게 가장 이어질 만한 말을 고릅니다. <span class="muted">(숫자는 이해를 돕는 예시입니다)</span></p>'; },
    spot: t => { const s = UI.reg[+t.closest('[data-reg]').dataset.reg].spot, p = s.parts[+t.dataset.i]; if ($('small', t)) return; t.classList.add(p.bad ? 'bad' : 'ok'); t.insertAdjacentHTML('beforeend', '<small>' + (p.bad ? esc(s.bl || (s.h2 ? '찾았습니다.' : '지어냄.')) : '괜찮음.') + ' ' + md(p.why) + '</small>'); },
    pick: t => { const r = t.closest('[data-reg]'), a = UI.reg[+r.dataset.reg].pick.opts, o = a[+t.dataset.i], any = a.some(q => q.ok); $$('.chip', r).forEach(b => b.setAttribute('aria-pressed', b === t)); $('.res', r).innerHTML = '<p class="' + (any ? o.ok ? 'yes' : 'no' : '') + '">' + (any ? '<b>' + (o.ok ? '좋은 선택입니다.' : '다시 생각해 볼까요?') + '</b> ' : '') + md(o.r) + '</p>'; },
    flip: t => { const on = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', on); $('.b', t).hidden = !on; $('small', t).textContent = on ? '다시 덮기' : '생각해 보고 누르기'; },
    rewrite: t => { t.parentElement.innerHTML = '<p class="good">' + md(t.dataset.g) + '</p>'; },
    /* 문제 */
    qz: t => { const r = rec(), n = t.dataset.n, i = +t.dataset.i, a = r.quiz[n] || (r.quiz[n] = { picked: [] }); a.picked.push(i); a.ok = i === LESSONS[cur.id].quiz[n].a; S.save(); keep(); refocus('[data-a="qz"][data-n="' + n + '"]:not([disabled])'); },
    rv: t => { const r = rec(), k = r.review.keys[+t.dataset.n], [id, q] = k.split('#'), i = +t.dataset.i, a = r.review.ans[k] || (r.review.ans[k] = { picked: [] }); a.picked.push(i); a.ok = i === LESSONS[id].quiz[+q].a; if (a.picked.length === 1) S.gradeCard(k, a.ok); S.save(); keep(); refocus('[data-a="rv"][data-n="' + t.dataset.n + '"]:not([disabled])'); },
    /* 실습 */
    topic: t => { S.proj(LESSONS[cur.id].practice.lab).topic = t.dataset.v; S.save(); keep(); },
    fill: t => { const L = LESSONS[cur.id], s = L.practice.steps[+t.dataset.n]; lab.prompt = s.say.replace('{topic}', topicOf(L)); lab.fresh = false; toLab(); },
    form: t => { const L = LESSONS[cur.id], n = +t.dataset.n, f = L.practice.steps[n].form, r = rec(), v = f.f.map((q, i) => [q[0], (r.memo['f' + n + '_' + i] || '').trim()]); if (v.filter(q => q[1]).length < 2) return toast('두 칸 이상은 채워 주세요.'); lab.prompt = f.fresh ? v.map(q => q[0] + ': ' + (q[1] || '아직 안 정함')).join('\n') + '\n' + f.end : v.map(q => q[1]).filter(Boolean).map(s => /[.!?]$/.test(s) ? s : s + '.').join(' '); lab.fresh = !!f.fresh; toLab(); },
    'copy-say': t => copy(LESSONS[cur.id].practice.steps[+t.dataset.n].say),
    'copy-ask': t => copy(LESSONS[cur.id].practice.steps[+t.dataset.n].ask),
    'copy-form': t => { const n = +t.dataset.n, f = LESSONS[cur.id].practice.steps[n].form, r = rec(), v = f.f.map((q, i) => [q[0], (r.memo['f' + n + '_' + i] || '').trim()]); if (v.filter(q => q[1]).length < Math.min(2, f.f.length)) return toast(f.f.length > 1 ? '두 칸 이상은 채워 주세요.' : '빈칸을 채워 주세요.'); copy(v.map(q => q[0] + ': ' + (q[1] || '아직 안 정함')).join('\n') + (f.end ? '\n\n' + f.end : '')); },
    dl: t => { const c = (window.FILES || {})[t.dataset.f]; if (!c) return toast('연습용 파일을 찾지 못했습니다.'); download(t.dataset.name, c, /\.html?$/.test(t.dataset.name) ? 'text/html' : 'text/plain'); toast('다운로드 폴더에 저장했습니다.' + (t.dataset.to ? ' C:\\ai\\' + t.dataset.to + ' 폴더로 옮겨 주세요.' : '')); },
    fresh: t => { lab.prompt = $('#lab-ask').value; lab.fresh = t.dataset.v === '1'; paintLab(); },
    make: async () => { const L = LESSONS[cur.id], id = cur.id; lab.prompt = $('#lab-ask').value; if (lab.prompt.trim().length < 4) return toast('요리사에게 할 말을 먼저 적어 주세요.'); if (busy) return toast('앞의 일이 끝나면 다시 눌러 주세요.'); const text = makeText(L), prompt = lab.prompt.trim(); lab.err = ''; lab.said = ''; startWait('make'); paintLab(); try { const d = await ask('make', text), html = extractHtml(d.html); if (!html) throw new Error('화면으로 바꿀 코드를 받지 못했습니다. 한 번 더 시켜 보세요.'); endWait(); if (cur && cur.id === id) { addVersion({ prompt, html, by: 'claude' }); lab.said = d.said; lab.prompt = ''; } } catch (e) { endWait(); lab.err = e.message; } paintLab(); },
    'copy-order': () => { lab.prompt = $('#lab-ask').value; if (lab.prompt.trim().length < 4) return toast('요리사에게 할 말을 먼저 적어 주세요.'); copy(makeText(LESSONS[cur.id]) + '\n\n결과는 HTML 파일 하나로, CSS와 자바스크립트까지 그 안에 넣어서, 전체 코드를 코드 상자 하나로 보여 줘.'); },
    other: () => { lab.prompt = $('#lab-ask').value; otherAi(); },
    'show-code': () => { lab.code = $('#lab-code').value; const h = extractHtml(lab.code); if (!h) { const e = $('#code-err'); e.hidden = false; e.textContent = '코드가 보이지 않습니다. AI의 설명이 아니라 코드 상자 안의 내용을 복사했는지 확인해 주세요.'; return; } addVersion({ prompt: ($('#lab-ask').value || '').trim(), html: h, by: 'paste' }); lab.code = ''; lab.prompt = ''; lab.said = ''; $('#dlg').close(); paintLab(); },
    sample: () => { const L = LESSONS[cur.id], pj = S.proj(L.practice.lab), used = pj.versions.filter(v => v.lesson === cur.id).map(v => v.sample), k = L.practice.samples.find(s => !used.includes(s)); if (!k) return toast('이 장의 연습용 결과를 모두 넣었습니다.'); addVersion({ prompt: ($('#lab-ask').value || '').trim(), html: SAMPLES[k].html, sample: k, by: 'sample' }); lab.said = SAMPLES[k].note; lab.prompt = ''; if ($('#dlg').open) $('#dlg').close(); paintLab(); },
    ver: t => { lab.prompt = $('#lab-ask').value; S.proj(LESSONS[cur.id].practice.lab).cur = +t.dataset.i; S.save(); paintLab(); },
    pair: () => { lab.prompt = $('#lab-ask').value; lab.pair = !lab.pair; paintLab(); },
    phone: () => { lab.prompt = $('#lab-ask').value; lab.phone = !lab.phone; paintLab(); },
    big: () => { const pj = S.proj(LESSONS[cur.id].practice.lab), w = window.open('', '_blank'); if (!w) return toast('새 창이 막혔습니다. 주소창 오른쪽의 팝업 차단을 풀어 주세요.'); w.document.title = '크게 보기'; w.document.body.style.cssText = 'margin:0'; const f = w.document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals'); f.style.cssText = 'border:0;width:100vw;height:100vh;display:block'; f.srcdoc = pj.versions[pj.cur].html; w.document.body.append(f); },
    'save-file': () => { const L = LESSONS[cur.id], pj = S.proj(L.practice.lab); download(labOf(L).file(topicOf(L)).replace(/[\\/:*?"<>|]/g, '') + '.html', pj.versions[pj.cur].html, 'text/html'); toast('다운로드 폴더에 저장했습니다.'); },
    'see-code': () => { const pj = S.proj(LESSONS[cur.id].practice.lab); modal('<h2>' + (pj.cur + 1) + '판의 코드</h2><p class="muted">' + labOf(LESSONS[cur.id]).see + '</p><pre class="codeview" style="max-height:50vh;overflow:auto;padding:1rem;margin:0">' + esc(pj.versions[pj.cur].html) + '</pre><div class="row" style="justify-content:flex-end"><button type="button" class="btn small" data-a="copy-code">복사하기</button><button type="button" class="btn small" data-a="close">닫기</button></div>', 'wide-dlg'); },
    'copy-code': () => { const pj = S.proj(LESSONS[cur.id].practice.lab); copy(pj.versions[pj.cur].html, '코드를 복사했습니다.'); },
    stuck: () => { modal('<h2>어디에서 막혔나요?</h2><label class="field"><span>지금 보이는 것을 그대로 적어 주세요</span><textarea id="stuck" rows="4" placeholder="예: 시키기를 눌렀는데 하얀 화면만 나와요"></textarea></label><div id="stuck-out"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn small" data-a="close">닫기</button><button type="button" class="btn small main" data-a="stuck-go">' + (online() ? '코치에게 묻기' : '질문 복사하기') + '</button></div>'); },
    'stuck-go': async () => { const t = $('#stuck').value.trim(); if (t.length < 3) return toast('무엇이 안 되는지 한 줄만 적어 주세요.'); const L = LESSONS[cur.id], text = stuckText(cur.id, t); if (!online()) return copy(COACH.base + '\n\n' + COACH.help.replace(/- (calm|look|doit|say|then): /g, '- ') + '\n\n' + text); if (busy) return toast('앞의 일이 끝나면 다시 눌러 주세요.'); startWait('help'); $('#stuck-out').innerHTML = waitBox('help', '코치가 살펴보는 중입니다.', '10초에서 30초쯤 걸립니다.'); try { const d = await ask('help', text); endWait(); const o = $('#stuck-out'); if (o) o.innerHTML = '<div class="fb"><p>' + esc(d.calm) + '</p><section><h3>먼저 볼 것</h3><ul>' + d.look.map(s => '<li>· ' + esc(s) + '</li>').join('') + '</ul></section><section><h3>지금 해 볼 한 가지</h3><p>' + esc(d.doit) + '</p></section>' + (d.say ? '<section><h3>AI에게 이렇게 말해 보세요</h3><p class="say-box">' + esc(d.say) + '</p>' + (L.practice.lab ? '<button type="button" class="btn small" style="margin-top:.5rem" data-a="use-say" data-s="' + esc(d.say) + '">주문칸에 넣기</button>' : '<button type="button" class="btn small" style="margin-top:.5rem" data-a="copy-text" data-t="' + esc(d.say) + '">' + icon('copy') + '이 말 복사하기</button>') + '</section>' : '') + '<p class="muted">' + esc(d.then) + '</p></div>'; } catch (e) { endWait(); const o = $('#stuck-out'); if (o) o.innerHTML = '<p class="err">' + esc(e.message) + '</p>'; } },
    askq: () => { modal('<h2>궁금한 것 물어보기</h2><p class="muted">오늘 글에서 모르는 말이나 더 알고 싶은 것을 적어 주세요. 길게 쓰지 않아도 됩니다.</p><div class="chips">' + ['더 쉽게 다시 설명해 주세요', '예를 하나 들어 주세요', '한 걸음 더 알려 주세요'].map(q => '<button type="button" class="chip" data-a="askq-set" data-v="' + q + '">' + q + '</button>').join('') + '</div><label class="field"><span class="sr">질문</span><textarea id="askq" rows="3" placeholder="예: 요청이 뭔지 아직 잘 모르겠어요"></textarea></label><div id="askq-out"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn small" data-a="close">닫기</button><button type="button" class="btn small main" data-a="askq-go">' + (online() ? '코치에게 묻기' : '질문 복사하기') + '</button></div>'); },
    'askq-set': t => { const a = $('#askq'); a.value = t.dataset.v; a.focus(); },
    'askq-go': async () => { const t = $('#askq').value.trim(); if (t.length < 2) return toast('궁금한 것을 한 줄 적어 주세요.'); const text = askText(cur.id, t); if (!online()) return copy(COACH.base + '\n\n' + COACH.ask.replace(/- (answer|like|where|try): /g, '- ') + '\n\n' + text); if (busy) return toast('앞의 일이 끝나면 다시 눌러 주세요.'); startWait('ask'); $('#askq-out').innerHTML = waitBox('ask', '코치가 답을 쓰는 중입니다.', '10초에서 30초쯤 걸립니다.'); try { const d = await ask('ask', text); endWait(); const o = $('#askq-out'); if (o) o.innerHTML = '<div class="fb"><p>' + esc(d.answer) + '</p>' + (d.like ? '<p class="tip"><b style="display:inline">식당에 빗대면</b> ' + esc(d.like) + '</p>' : '') + (d.where ? '<p class="muted">' + esc(d.where) + '</p>' : '') + (d.try ? '<section><h3>지금 확인해 보기</h3><p>' + esc(d.try) + '</p></section>' : '') + '</div>'; } catch (e) { endWait(); const o = $('#askq-out'); if (o) o.innerHTML = '<p class="err">' + esc(e.message) + '</p>'; } },
    'copy-text': t => copy(t.dataset.t),
    free: t => { S.s.ui.free = t.dataset.v === '1'; S.save(); keep(); },
    look: () => { keepHello(); if (!ROOM) S.s.ui.free = true; S.s.startedAt = S.ymd(); S.save(); location.hash = '#/map'; go(); },
    'use-say': t => { lab.prompt = t.dataset.s; lab.fresh = false; $('#dlg').close(); toLab(); },
    /* 코치 */
    mood: t => { const r = rec(), e = $('#explain'); if (e) r.explain = e.value; r.mood = t.dataset.v; S.save(); keep(); },
    review: async () => { if (!readExplain()) return; if (busy) return toast('앞의 일이 끝나면 다시 눌러 주세요.'); const id = cur.id; lab.cerr = ''; startWait('review'); keep(); try { const d = await ask('review', reviewText(id)); endWait(); addFeedback(id, 'claude', d); } catch (e) { endWait(); lab.cerr = e.message; } if (cur && cur.id === id) go(); },
    'copy-review': () => { if (!readExplain()) return; const C = COACH; copy(C.base + '\n- ' + C.tone[S.s.profile.tone] + '\n\n' + C.review.split('[쓰는 법]')[0] + C.copyFormat + '\n\n=== 여기부터 배우는 분의 기록 ===\n\n' + reviewText(cur.id)); },
    'paste-review': () => { if (!readExplain()) return; const t = $('#paste').value.trim(); if (t.length < 20) return toast('AI의 답을 붙여 넣어 주세요.'); addFeedback(cur.id, 'paste', parseCopied(t)); go(); },
    'self-review': () => { if (!readExplain()) return; const E = LESSONS[cur.id].explain, on = $$('.self').map(c => c.checked), n = on.filter(Boolean).length, miss = E.points.filter((_, i) => !on[i]); addFeedback(cur.id, 'self', { headline: n >= 2 ? '스스로 검사까지 마쳤습니다' : '한 번만 더 써 볼까요?', marks: [], praise: n ? '핵심 ' + E.points.length + '가지 가운데 ' + n + '가지를 내 말로 적었습니다.' : '', fix: miss.length ? '아직 빠진 것이 있습니다.\n· ' + miss.join('\n· ') + '\n이 가운데 하나만 골라 한 문장 더 적어 보세요.' : '', next: '내일 되짚기에서 오늘 문제를 다시 만납니다.', verdict: n >= 2 ? 'pass' : 'again' }); go(); },
    'rewrite-ex': () => { rec().rewrite = true; keep(); const e = $('#explain'); if (e) e.focus(); },
    reply: async () => { const r = rec(), id = cur.id, t = $('#reply').value.trim(); if (t.length < 2) return toast('답을 적어 주세요.'); const f = r.feedbacks[r.feedbacks.length - 1]; r.thread.push({ w: 'me', t, more: false }); S.save(); if (!online()) { toast('코치 노트에 적어 두었습니다.'); return keep(); } if (busy) return; startWait('reply'); keep(); try { const d = await ask('reply', reviewText(id) + '\n\n[코치가 던진 질문] ' + f.data.question + '\n\n[주고받은 말]\n' + r.thread.map(m => (m.w === 'me' ? '배우는 분: ' : '코치: ') + m.t).join('\n')); endWait(); r.thread.push({ w: 'co', t: d.reply + (d.ask ? '\n' + d.ask : ''), more: !!d.ask }); S.save(); syncNotes(); } catch (e) { endWait(); r.thread.pop(); toast(e.message); } if (cur && cur.id === id) keep(); },
    proof: () => { const x = info(cur.id), r = rec(), f = r.feedbacks.slice(-1)[0]; copy('[하루 한 장 바이브코딩] ' + label(x) + ' 완료\n\n오늘의 질문: ' + x.q + '\n내 말로 쓴 답: ' + (r.explain.trim() || LESSONS[cur.id].recap.map(plain).join(' / ')) + (f && f.data.headline ? '\n코치 한마디: ' + f.data.headline : '') + '\n\n연속 ' + streak().n + '일째, 전체 ' + doneList().length + '/72장', '인증 글을 복사했습니다. 단체방에 붙여 넣어 보세요.'); },
    weekly: async t => { const w = +t.dataset.w, text = '[' + w + '주차 기록]\n\n' + weekText(w); if (!online()) return copy(COACH.base + '\n\n' + COACH.weekly.replace(/- (summary|strengths|weak|plan|message): /g, '- ') + '\n\n' + text); if (busy) return toast('앞의 일이 끝나면 다시 눌러 주세요.'); lab.werr = ''; startWait('week' + w); keep(); try { const d = await ask('weekly', text); endWait(); S.s.weekly[w] = { at: Date.now(), data: d }; S.save(); syncNotes(); } catch (e) { endWait(); lab.werr = e.message; } if (/^#\/notes/.test(location.hash)) keep(); },
    /* 낱말, 설정 */
    hide: () => { hide = !hide; shown.clear(); keep(); }, show: t => { shown.add(t.dataset.w); keep(); },
    tone: t => { S.s.profile.tone = t.dataset.v; S.save(); keep(); }, model: t => { S.s.ui.model = t.dataset.v; S.save(); keep(); }, theme: t => { S.s.ui.theme = t.dataset.v; S.save(); applyUi(); keep(); }, rate: t => { S.s.ui.rate = +t.dataset.v; S.save(); keep(); },
    'export-notes': () => { const n = allNotes(); if (!n.length) return toast('아직 일지가 없습니다. 한 장을 끝내면 생깁니다.'); download('하루한장_공부일지_' + S.ymd() + '.md', n.map(o => o.text.replace(/^---\n[\s\S]*?\n---\n\n/, '')).join('\n\n---\n\n'), 'text/markdown'); toast('다운로드 폴더에 저장했습니다.'); },
    export: () => download('하루한장_학습기록_' + S.ymd() + '.json', JSON.stringify(S.s, null, 1), 'application/json'),
    reset: () => modal('<h2>처음부터 다시 할까요?</h2><p>출석부, 안내장, 코치 노트가 모두 지워집니다. 되돌릴 수 없으니 먼저 기록을 내보내 두는 것이 좋습니다.</p><div class="row" style="justify-content:flex-end"><button type="button" class="btn small" data-a="export">먼저 내보내기</button><button type="button" class="btn small" data-a="close">그만두기</button><button type="button" class="btn small main" data-a="reset-go">모두 지우기</button></div>'),
    again: () => go(), leave: () => ROOM.leave(),
    'reset-go': () => { S.reset(); $('#dlg').close(); applyUi(); location.hash = '#/'; go(); }
  };
  function refocus(q) { const e = $(q); if (e) e.focus({ preventScroll: true }); else { const b = $('[data-a="go-next"]:not([disabled])'); if (b) b.focus({ preventScroll: true }); } }
  function keepHello() { const n = $('#h-name'), d = $('#h-dream'); if (n) S.s.profile.name = n.value.trim(); if (d) S.s.profile.dream = d.value.trim(); }
  function readExplain() {
    const e = $('#explain'), r = rec(), qs = LESSONS[cur.id].explain.qs;
    if (qs) { const a = qs.map((q, i) => (r.memo['qs' + i] || '').trim()), k = a.findIndex(t => t.length < 10); if (k >= 0) { toast((k + 1) + '번 질문에 한두 문장을 적어 주세요.'); const t = $('[data-k="qs' + k + '"]'); if (t) t.focus(); return false; } r.explain = a.map((t, i) => (i + 1) + '. ' + t).join('\n'); S.save(); return true; }
    if (e) r.explain = e.value; S.save(); if (r.explain.trim().length < 15) { toast('한두 문장만 더 적어 주세요.'); if (e) e.focus(); return false; } return true;
  }
  function toLab() { paintLab(); const e = $('#lab'); if (e && matchMedia('(max-width:1080px)').matches) e.scrollIntoView({ behavior: 'smooth' }); const a = $('#lab-ask'); if (a) a.focus({ preventScroll: true }); }
  function download(name, text, type) { const u = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; const f = A[t.dataset.a];
    if (t.type === 'checkbox') return; if (f) f(t);
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.a === 'check') { rec().checks[t.dataset.n] = t.checked; t.closest('li').classList.toggle('ok', t.checked); S.save(); }
    if (t.dataset.a === 'ptick') { rec().memo[t.dataset.k] = t.checked; S.save(); }
    if (t.dataset.in === 'import' && t.files[0]) t.files[0].text().then(x => { S.replace(JSON.parse(x)); applyUi(); toast('기록을 가져왔습니다.'); location.hash = '#/'; if (ROOM) ROOM.fill().then(go); else go(); }).catch(() => toast('학습 기록 파일이 아닙니다.'));
  });
  document.addEventListener('input', e => {
    const t = e.target, k = t.dataset && t.dataset.in;
    if (t.id === 'lab-ask') lab.prompt = t.value;
    if (t.id === 'explain' && cur) { rec().explain = t.value; later(); }
    if (k === 'memo') { rec().memo[t.dataset.k] = t.value; later(); }
    if (k === 'topic' && cur) { S.proj(LESSONS[cur.id].practice.lab).topic = t.value.trim(); $$('[data-a="topic"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === t.value.trim())); later(); }
    if (k === 'name') { S.s.profile.name = t.value.trim(); later(); } if (k === 'dream') { S.s.profile.dream = t.value.trim(); later(); }
  });
  let lt = 0; const later = () => { clearTimeout(lt); lt = setTimeout(() => { lt = 0; S.save(); }, 400); };
  addEventListener('hashchange', go);
  addEventListener('beforeunload', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); if (lt) S.save(); });
  setInterval(() => { if (cur && cur.step !== 'end' && !document.hidden) { const r = lessonOf(cur.id); if (r && !r.done) { r.sec += 15; S.save(); } } }, 15000);

  if (ROOM) ROOM.start({ go, keep, toast, modal, applyUi });
  else { S.load(); applyUi(); go(); S.connect().then(h => { applyUi(); if (h) { route(); syncNotes(); } }); }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
  window.HANJANG = { reviewText, parseCopied, extractHtml, markText, streak };
})();
