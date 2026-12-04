// 화면 그리기 + 진도 저장 (localStorage)
(function () {
  const KEY = 'green-ai-7day-v1';
  const $ = (id) => document.getElementById(id);

  // ---------- 저장소 ----------
  // state = { done: { [dayNum]: 'YYYY-MM-DD' }, checks: { [dayNum]: [bool,...] }, startDate, hasKey }
  // 저장소를 못 쓰는 환경(일부 미리보기·보안 설정)에서는 메모리에만 보관
  const store = (function () {
    try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return localStorage; }
    catch (e) { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => (m[k] = v), removeItem: (k) => delete m[k] }; }
  })();
  function load() {
    try { return Object.assign({ done: {}, checks: {}, startDate: null, hasKey: false }, JSON.parse(store.getItem(KEY)) || {}); }
    catch (e) { return { done: {}, checks: {}, startDate: null, hasKey: false }; }
  }
  function save() { store.setItem(KEY, JSON.stringify(state)); }
  let state = load();

  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  const doneDays = () => Object.keys(state.done).map(Number);

  const courseBridge = "<aside class=\"dream-bridge\"><p><strong>이제 예시를 내 업무에 적용해 보세요.</strong><br>정규과정에서는 내 업무용 결과 양식과 검토 기준까지 만듭니다.</p><a href=\"index.html#course\">꿈끼리AI 정규과정 보기 →</a></aside>";

  // ---------- 공통 ----------
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function promptHTML(s) { return esc(s).replace(/\[([^\]\n]+)\]/g, '<span class="hl">[$1]</span>'); }
  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }
  function fillSite() {
    document.querySelectorAll('.site-name').forEach((e) => (e.textContent = SITE.name));
    document.querySelectorAll('.author').forEach((e) => (e.textContent = SITE.author));
    document.querySelectorAll('.author-role').forEach((e) => (e.textContent = SITE.authorRole));
  }
  function setCTA(text, left, right) {
    $('ctaText').innerHTML = text;
    const L = $('ctaL'), R = $('ctaR');
    L.textContent = left[0]; L.onclick = left[1];
    R.textContent = right[0]; R.onclick = right[1]; R.disabled = !!right[2];
  }
  function nextDay() {
    const d = DAYS.find((x) => !state.done[x.n]);
    return d ? d.n : DAYS.length;
  }

  // ---------- 챌린지 (메인) ----------
  const WEEKS = [
    { no: 1, title: '수업에서 함께 한 실습', meta: '지침 · 프롬프트 · 음성 · 양식 · 메일 · 출처 · 리서치', days: [1, 2, 3, 4, 5, 6, 7] },
    { no: 2, title: '심화 실습', meta: 'PPT · 엑셀 · 회의록 · 자동화', days: [8], soon: ['엑셀 데이터 한눈에 보기', '회의록 한 장 요약', '주간보고 자동으로 쓰기'] },
  ];
  const THUMB = ['#DDF2E6', '#FCEBD5', '#E3ECFA', '#F6E1EA', '#FFF3C9', '#E2F3F1', '#EDE5F7', '#E8EEE9'];
  function renderDays() {
    const done = doneDays();
    const total = DAYS.length;
    const ch = Game.chase({ completedDates: Object.values(state.done), startDate: state.startDate, today: today() });
    const view = Game.chaseView({ done: done.length, total, gap: ch.gap, caught: ch.caught });
    renderChase($('banner'), view, total);
    $('cbarFill').style.width = Math.max(2, (done.length / total) * 100) + '%';
    $('cmsg').textContent = view.msg;
    $('ccount').textContent = `${done.length} / ${total}`;
    $('dsub').textContent = `완료 ${done.length}/${total} · 수업 실습 DAY 1~7은 바로 열려요 · DAY 8부터 인증키`;
    $('weeks').innerHTML = WEEKS.map((w) => {
      const cards = w.days.map((n) => {
        const d = DAYS.find((x) => x.n === n);
        const open = Game.isUnlocked(n, state.hasKey);
        const st = state.done[n] ? ['done', '완료'] : open ? ['open', '열림'] : ['lock', '잠김'];
        const icon = Game.BADGES.find((b) => b.day === n).icon;
        return `<a class="card ${open ? '' : 'locked'}" onclick="location.hash='#/day/${n}'">
          <div class="thumb" style="background:${THUMB[(n - 1) % THUMB.length]}"><span>${icon}</span><small>${esc(d.out)}</small>${open ? '' : '<em>🔒</em>'}</div>
          <div class="ct"><small>${n}일차</small><b>${esc(d.title)}</b><small>${d.min}분</small></div>
          <span class="st ${st[0]}">${st[1]}</span></a>`;
      });
      (w.soon || []).forEach((t) => cards.push(`<div class="card soon"><div class="thumb"><span>🌱</span><em>🔒</em></div>
          <div class="ct"><small>준비 중</small><b>${esc(t)}</b><small>곧 열려요</small></div><span class="st lock">준비 중</span></div>`));
      return `<section class="wkx"><div class="wh"><span class="no">${w.no}주차</span><h2>${w.title}</h2><span class="meta2">${w.meta}</span></div>
        <div class="cards">${cards.join('')}</div></section>`;
    }).join('');
  }

  // ---------- 소개 ----------
  function renderAbout() {
    const done = doneDays();
    $('dots').innerHTML = DAYS.map((d) => {
      const cls = state.done[d.n] ? 'done' : (Game.FREE_DAYS.includes(d.n) ? 'free' : '');
      return `<div class="dot ${cls}" onclick="location.hash='#/day/${d.n}'">${state.done[d.n] ? '✓' : d.n}<small>${d.out}</small></div>`;
    }).join('');

    renderCTA(done);
  }

  // ---------- 내 진도 ----------
  function renderMe() {
    const done = doneDays();
    const xp = Game.totalXP(done);
    const p = Game.levelProgress(xp);
    const ch = Game.chase({ completedDates: Object.values(state.done), startDate: state.startDate, today: today() });
    const earned = Game.earnedBadges(done);
    const nextBadge = Game.BADGES.find((b) => !earned.includes(b.id));
    const last = Math.max(0, ...done);
    const lastDay = DAYS.find((d) => d.n === last);
    $('pcard').innerHTML = `
      <span class="badge">${done.length ? `DAY ${last} 완료` : '아직 시작 전'}</span>
      <h3>${lastDay ? lastDay.result : '첫 실습을 시작해 보세요'}</h3>
      <div style="text-align:left;font-size:13px"><b>${p.cur.icon} Lv.${p.cur.lv} ${p.cur.name}</b> · ${xp} XP
        <div class="xpbar"><i style="width:${p.pct}%"></i></div></div>
      <div class="row"><span>끝낸 실습</span><b>${done.length} / ${DAYS.length}</b></div>
      <div class="row"><span>애굽 병거와 거리</span><b>${ch.caught ? '🐎 잡혔어요! 하나만 끝내면 탈출' : `${ch.gap}칸 앞서는 중`}</b></div>
      <div class="row"><span>연속 학습</span><b>🔥 ${Game.streak(Object.values(state.done), today())}일</b></div>
      <div class="row"><span>다음 레벨까지</span><b>${p.next ? `${p.toNext} XP` : '최고 레벨!'}</b></div>
      <div class="row"><span>다음 배지</span><b>${nextBadge ? `${nextBadge.icon} ${nextBadge.name}` : '모두 획득 🎉'}</b></div>
      <div class="badges">${Game.BADGES.map((b) => `<div class="bdg ${earned.includes(b.id) ? '' : 'off'}"><b>${b.icon}</b>${b.name}</div>`).join('')}</div>`;

  }

  function renderCTA(done) {
    const nd = nextDay();
    setCTA(done.length ? `다음 실습: <b>DAY ${nd}</b> · ${DAYS[nd - 1].title}` : '수업에서 함께 한 <b>DAY 1~7</b>은 바로 열려요.',
      ['▶ 첫 실습 보기', () => (location.hash = '#/day/1')],
      [done.length ? `이어서 하기 · DAY ${nd}` : '지금 시작하기', () => (location.hash = '#/day/' + nd)]);
  }

  // ---------- DAY 상세 ----------
  function blockHTML(b) {
    switch (b.t) {
      case 'h': return `<h3>${esc(b.v)}</h3>`;
      case 'p': return `<p class="p">${esc(b.v)}</p>`;
      case 'warn': return `<div class="warn">⚠️ ${esc(b.v)}</div>`;
      case 'tip': return `<div class="tipbox">💡 ${esc(b.v)}</div>`;
      case 'list': return `<ul class="plain">${b.v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
      case 'table': return `<table class="tbl"><tr>${b.v[0].map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${b.v.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
      case 'prompt': return `<div class="prompt"><button class="copy">복사</button>${promptHTML(b.v)}</div>`;
      default: return '';
    }
  }

  function renderDay(n) {
    const d = DAYS.find((x) => x.n === n);
    if (!d) { location.hash = '#/'; return; }
    const open = Game.isUnlocked(n, state.hasKey);
    const isDone = !!state.done[n];
    const head = `
      <div class="back" onclick="location.hash='#/'">← 1주차 실습 목록</div>
      <span class="pill ${isDone ? 'done' : 'free'}" style="display:inline-block;margin-top:14px">DAY ${n} · ${isDone ? '완료' : d.lv}</span>
      <h1>${esc(d.title)}</h1>
      <div class="meta">${d.lv} · ${d.min}분 · 완료하면 +${Game.DAY_XP[n]} XP, ${Game.BADGES.find((b) => b.day === n).icon} 배지</div>
      <div class="box2"><div><h4>🎯 오늘의 결과물</h4>${esc(d.result)}</div><div><h4>✅ 완료 조건</h4>아래 완료 체크 ${d.checks.length}개</div></div>`;

    if (!open) {
      $('dayBody').innerHTML = head + `<div class="lock-box">🔒 <b>이 실습은 인증키가 필요해요</b><p class="p">강사에게 받은 개인 인증키를 입력하세요. (예: GRN-XXXX-XXXX)</p>
        <input id="codeIn" placeholder="GRN-XXXX-XXXX" onkeydown="if(event.key==='Enter')App.tryCode(${n})"><button onclick="App.tryCode(${n})">열기</button></div>`;
      setCTA('DAY 1~7은 인증키 없이 볼 수 있어요.', ['← 목록', () => (location.hash = '#/')], ['DAY 1 보기', () => (location.hash = '#/day/1')]);
      return;
    }

    const checks = state.checks[n] || d.checks.map(() => isDone);
    $('dayBody').innerHTML = head + d.blocks.map(blockHTML).join('') + `
      <h3>완료 체크</h3>
      <ul class="check">${d.checks.map((c, i) => `<li><input type="checkbox" data-i="${i}" ${checks[i] ? 'checked' : ''}> ${esc(c)}</li>`).join('')}</ul>
      ${isDone ? `<div class="donebox">🎉 ${state.done[n]}에 완료한 실습이에요</div>` : ''}
      ${isDone && (n === 1 || n === 7) ? courseBridge : ''}`;

    // 복사 버튼
    $('dayBody').querySelectorAll('.prompt').forEach((box, i) => {
      const text = d.blocks.filter((b) => b.t === 'prompt')[i].v;
      box.querySelector('.copy').onclick = () => copy(text);
    });
    // 체크박스
    $('dayBody').querySelectorAll('.check input').forEach((cb) => {
      cb.onchange = () => {
        const arr = state.checks[n] || d.checks.map(() => false);
        arr[+cb.dataset.i] = cb.checked; state.checks[n] = arr; save(); updateDayCTA(n);
      };
    });
    updateDayCTA(n);
  }

  function updateDayCTA(n) {
    const d = DAYS.find((x) => x.n === n);
    const checks = state.checks[n] || [];
    const all = d.checks.every((_, i) => checks[i]);
    const nxt = n < DAYS.length && (n !== 7 || state.hasKey) ? n + 1 : null;
    if (state.done[n]) {
      setCTA('완료한 실습이에요. 다음으로 넘어가세요!', ['← 목록', () => (location.hash = '#/')],
        [nxt ? `다음 실습 · DAY ${nxt}` : '내 진도 보기', () => (nxt ? (location.hash = '#/day/' + nxt) : (location.hash = '#/me'))]);
    } else {
      setCTA(all ? '모두 체크했어요! 완료를 눌러 주세요.' : `완료 체크 ${d.checks.length}개를 채우면 <b>+${Game.DAY_XP[n]} XP</b>`,
        ['← 목록', () => (location.hash = '#/')], [`🌱 DAY ${n} 완료하기`, () => complete(n), !all]);
    }
  }

  function complete(n) {
    const before = Game.levelOf(Game.totalXP(doneDays()));
    const t = today();
    if (!state.startDate) state.startDate = t;
    state.done[n] = t; save();
    const after = Game.levelOf(Game.totalXP(doneDays()));
    const badge = Game.BADGES.find((b) => b.day === n);
    let msg = `🎉 +${Game.DAY_XP[n]} XP · ${badge.icon} ${badge.name} 배지 획득!`;
    if (after.lv > before.lv) msg = `⬆️ 레벨 업! ${after.icon} Lv.${after.lv} ${after.name} · ` + msg;
    if (Game.earnedBadges(doneDays()).includes('graduate')) msg = '🎓 1주차 완주! 수료 배지를 받았어요';
    toast(msg);
    renderDay(n);
  }

  function copy(text) {
    const ok = () => toast('📋 복사했어요. ChatGPT에 붙여넣으세요');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, () => fallback(text, ok));
    else fallback(text, ok);
  }
  function fallback(text, ok) {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); ok(); } catch (e) { toast('복사가 안 돼요. 직접 드래그해서 복사해 주세요'); }
    ta.remove();
  }

  // ---------- 체험용 추격전 ----------
  const Demo = (function () {
    let me = 3, weed = 1, day = 3;
    function draw() {
      $('track').innerHTML = Array.from({ length: 7 }, (_, i) => {
        const c = i + 1; let who = '';
        if (c === me) who = '🚶'; if (c === weed) who = c === me ? '💥' : '🐎';
        return `<div class="cell ${c < me ? 'passed' : ''}">${who ? `<span class="who">${who}</span>` : c}</div>`;
      }).join('');
      const gap = me - weed;
      $('gs').innerHTML = gap <= 0 ? '<b>애굽 병거에 잡혔어요!</b> 실습 하나면 다시 달아나요.' : `끝낸 날 <b>${me - 1}</b> · 병거와 <b>${gap}칸</b>`;
      $('gq').textContent = `${day}일째예요. 끝낼까요, 미룰까요?`;
    }
    function move(x) {
      if (me === 7 && x > 0) { me = 3; weed = 1; day = 3; draw(); return; }
      day++;
      if (x > 0) { me = Math.min(7, me + 1); if (me === 7) toast('🎓 체험 완주! 다시 누르면 처음부터'); }
      else weed = Math.min(me, weed + 1);
      draw();
    }
    return { draw, move };
  })();

  // ---------- 라우팅 ----------
  function route() {
    const m = location.hash.match(/^#\/day\/(\d+)/);
    document.querySelectorAll('.view').forEach((e) => e.classList.remove('on'));
    const h = location.hash;
    document.body.classList.toggle('nocta', !m && h !== '#/about');
    if (m) { $('v-day').classList.add('on'); renderDay(+m[1]); }
    else if (h === '#/about') { $('v-about').classList.add('on'); renderAbout(); }
    else if (h === '#/me') { $('v-me').classList.add('on'); renderMe(); }
    else { $('v-days').classList.add('on'); renderDays(); }
    window.scrollTo(0, 0);
  }



  window.App = {
    nextDay,
    tryCode(n) {
      const input = $('codeIn').value;
      Game.verifyKey(input, window.KEY_HASHES || []).then((ok) => {
        if (ok) { state.hasKey = true; state.keyHint = Game.normalizeKey(input).slice(-4); save(); toast('🔓 인증 완료! 잠긴 실습이 모두 열렸어요'); renderDay(n); }
        else toast('인증키가 맞지 않아요. 받은 키를 다시 확인해 주세요');
      }).catch(() => toast('이 환경에서는 인증할 수 없어요. 사이트 주소(https)로 접속해 주세요'));
    },
    reset() {
      if (confirm('진도를 모두 지울까요? 되돌릴 수 없어요.')) { store.removeItem(KEY); state = load(); route(); toast('진도를 초기화했어요'); }
    },
  };
  window.Demo = Demo;

  fillSite();
  Demo.draw();
  window.addEventListener('hashchange', route);
  route();
})();
