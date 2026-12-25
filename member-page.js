/* member-page.js · 수강 신청(apply)과 내 강의(classroom) 화면. 로그인 화면은 login-page.js
   누가 회원이고 무엇을 신청했는지는 교실 서버가 안다. 여기서는 물어보고(member.js) 그리기만 한다.
   과정 이름, 금액, 결제 주소는 academy-data.js의 course에 있다 */
(() => {
  'use strict';
  const M = window.Member, F = window.MemberForm, { $, esc, busy, wrong, button } = F, D = window.ACADEMY_DATA, C = D.course, page = document.body.dataset.page, q = new URLSearchParams(location.search);
  const planOf = id => C.plans.find(p => p.id === id) || C.plans[0], sold = p => /^[\d,]+원$/.test(p.price); // 금액이 정해진 방식만 신청을 받는다
  const date = s => { const [y, m, d] = s.split('-').map(Number); return y + '년 ' + m + '월 ' + d + '일(' + '일월화수목금토'[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] + ')'; };
  const plain = s => date(s).replace(/\(.\)$/, ''); // 좁은 칸에는 요일을 뺀다
  const chapter = id => { const [w, d] = id.split('-').map(Number), x = D.paid[(w - 1) * 6 + d - 1]; return { when: w + '주 ' + d + '일차', title: x ? x.title : '' }; };
  const title = (t, sub) => { $('#page-title').textContent = t; if (sub !== undefined) $('#page-sub').textContent = sub; };
  const steps = n => '<ol class="mb-steps" aria-label="신청하고 공부하는 순서">' + ['회원가입', '신청과 결제', '공부 시작'].map((t, i) => '<li' + (i + 1 < n ? ' class="ok"' : i + 1 === n ? ' aria-current="step"' : '') + '>' + (i + 1) + '. ' + t + '</li>').join('') + '</ol>';
  const payLink = (text, c) => '<a class="' + c + '" data-pay href="' + esc(C.pay) + '" target="_blank" rel="noopener">' + text + '</a>';
  const won = n => Number(n || 0).toLocaleString('ko-KR') + '원', kst = t => new Date(t + 324e5).toISOString().slice(0, 10); // 한국 날짜
  const more = (t, body) => '<details class="mb-more"><summary>' + t + '</summary>' + body + '</details>', ERR = '<p class="mb-err" role="alert" hidden></p>', go = (t, c = 'primary') => '<button class="btn ' + c + '" type="submit">' + t + '</button>';
  const write = me => '<dl class="mb-write"><div><dt>이름</dt><dd>' + esc(me.name) + '</dd></div><div><dt>전화번호</dt><dd>끝자리가 ' + esc(me.last4) + '인 번호</dd></div></dl>';

  /* ---------- 수강 신청 ---------- */
  async function apply() {
    const box = $('#apply'), plan = q.get('plan'), here = 'apply.html' + (plan ? '?plan=' + planOf(plan).id : ''), door = 'login.html?tab=join&next=' + encodeURIComponent(here); let me;
    if (!M.on) return location.replace(door);
    try { me = (await M.call('me')).me; } catch (e) {
      if (e.status === 401) return location.replace(door.replace('tab=join&', ''));
      box.innerHTML = '<section class="academy-card"><h2>지금은 신청을 적어 둘 수 없습니다</h2><p>' + esc(e.message) + '</p><p>결제를 먼저 하셔도 됩니다. 가입할 때 적은 이름과 전화번호를 결제 화면에도 똑같이 적어 주시면 나중에 이어집니다.</p><div class="enroll-actions"><button type="button" class="btn primary" onclick="location.reload()">다시 해 보기</button>' + payLink('결제부터 먼저 하기 ↗', 'btn dark') + '</div></section>'; return;
    }
    if (me.state === 'leave') return location.replace('classroom.html'); // 취소를 신청해 둔 사람이 한 번 더 결제하는 일이 없게
    if (me.state === 'on') { title('이미 수강하고 계십니다'); box.innerHTML = '<section class="academy-card"><h2>' + esc(C.name) + '</h2><p>' + esc(planOf(me.plan).name) + '으로 수강 중입니다. "내 강의"에서 이어서 공부하세요.</p><a class="btn primary" href="classroom.html">내 강의로 가기</a></section>'; return; }
    let pick = plan ? planOf(plan) : me.ask ? planOf(me.ask.plan) : C.plans[0]; if (!sold(pick) && !plan) pick = C.plans.find(sold) || pick;
    if (me.state === 'wait' && !plan) back(); else form();

    function form() {
      box.innerHTML = '<form class="mb-apply" novalidate><div><section class="academy-card"><h2>수강 방식</h2><div class="mb-plans">' + C.plans.map(p => '<label class="mb-plan' + (sold(p) ? '' : ' off') + '"><input type="radio" name="plan" value="' + p.id + '"' + (p === pick && sold(p) ? ' checked' : '') + (sold(p) ? '' : ' disabled') + '><span><b>' + esc(p.name) + '</b><strong>' + esc(p.price) + '</strong><small>' + (sold(p) ? esc(p.has) : '금액이 정해지면 신청을 받습니다. 먼저 알고 싶으면 문의해 주세요.') + '</small></span></label>').join('') + '</div><p class="small">' + esc(C.size) + ' · ' + esc(C.start) + ' 개강 · 6개월 동안 볼 수 있습니다. <a href="paid-course.html" target="_blank">과정 자세히 보기</a></p></section></div>'
        + '<section class="academy-card mb-pay"><h2>결제할 금액</h2><p class="mb-sum"><span></span><strong></strong></p><h3>결제 화면에 이렇게 적어 주세요</h3>' + write(me) + '<p class="small">가입할 때 적은 것과 같아야 교실이 바로 이어집니다.</p><label class="mb-check"><input type="checkbox" id="read"><span><a href="refund.html" target="_blank">환불규정</a>을 읽었습니다. 개강 전에 취소하면 모두, 개강 뒤에는 열어 본 장의 몫을 빼고 돌려받습니다.</span></label>' + ERR + payLink('결제하러 가기 ↗', 'btn primary mb-go') + '<p class="small">래피드 결제 화면이 새 창으로 열립니다. 카드 번호는 이 홈페이지에 남지 않습니다.</p></section></form>';
      const err = $('.mb-err', box), sum = () => { const on = $('[name=plan]:checked', box); if (on) pick = planOf(on.value); $('.mb-sum span', box).textContent = pick.name; $('.mb-sum strong', box).textContent = pick.price; }; sum();
      box.onchange = () => { sum(); err.hidden = true; };
      $('[data-pay]', box).onclick = e => {
        const no = (m, i) => { e.preventDefault(); wrong(err, { message: m }); if (i) i.focus(); };
        if (!$('[name=plan]:checked', box)) return no('수강 방식을 골라 주세요.', $('[name=plan]:not(:disabled)', box)); if (!$('#read').checked) return no('환불규정을 읽고 확인 칸을 눌러 주세요.', $('#read'));
        M.call('apply', { plan: pick.id }).catch(() => { /* 적어 두지 못해도 결제는 할 수 있다 */ }); setTimeout(back, 400);
      };
    }
    function back() { // 결제 창을 열어 둔 뒤, 또는 결제하러 갔다가 돌아온 뒤
      title('결제를 마치셨나요?', '결제를 마쳤으면 아래 단추를 눌러 주세요. 확인되는 대로 교실이 열립니다.');
      box.innerHTML = '<section class="academy-card"><h2>' + esc(pick.name) + ' <small>' + esc(pick.price) + '</small></h2><p>새로 열린 래피드 화면에서 결제합니다. 이름과 전화번호는 이렇게 적어 주세요.</p>' + write(me) + ERR + '<div class="enroll-actions"><button type="button" class="btn primary" id="paid">결제했습니다</button>' + payLink('결제 화면 다시 열기 ↗', 'btn dark') + '</div><p class="small"><button type="button" class="mb-link" id="again">수강 방식 다시 고르기</button></p></section>';
      $('#paid').onclick = async e => { busy(e.target, '알리는 중입니다'); try { await M.call('apply', { plan: pick.id, paid: 1 }); location.href = 'classroom.html'; } catch (x) { if (x.status === 409) location.href = 'classroom.html'; else { wrong($('.mb-err', box), x); busy(e.target); } } };
      $('#again').onclick = () => { title('수강 신청', ''); form(); }; box.onchange = null;
      document.onvisibilitychange = async () => { if (document.hidden) return; try { if ((await M.call('me')).me.state === 'on') location.href = 'classroom.html'; } catch { /* 단추로 알릴 수 있다 */ } }; // 결제 알림이 연결되어 있으면 돌아왔을 때 이미 열려 있다
    }
  }

  /* ---------- 내 강의 ---------- */
  const box = $('#member'); let timer = 0, polls = 0, state = '';
  /** 주소에 to(볼 장)나 go(교실 문에서 로그인하러 온 사람)가 있으면 로그인한 뒤에 교실까지 바로 데려간다 */
  async function room() {
    const to = (q.get('to') || '').match(/^\d{1,2}-\d$/), ax = q.get('go') === 'ax', straight = to || ax || q.get('go') === '1';
    if (!M.on) { if (straight) return location.replace('login.html?next=' + encodeURIComponent('classroom.html?' + (to ? 'to=' + to[0] : ax ? 'go=ax' : 'go=1'))); return guest(); }
    if (!box.children.length) box.innerHTML = '<p class="academy-card" role="status">내 강의를 불러오는 중입니다.</p>';
    try {
      const { me } = await M.call('me'), added = location.hash === '#added'; draw(me); if (!straight && !added) return;
      history.replaceState(null, '', location.pathname); q.delete('to'); q.delete('go');
      if (added) { $('#ways-note').textContent = '로그인하는 방법을 더했습니다.'; $('#me').scrollIntoView(); } else if (ax) { const b = $('#ax-go'); if (b) axEnter(b); } else if (me.state === 'on') enter($('#go'), to && to[0]);
    } catch (e) { if (e.status === 401) return guest(e.message); box.innerHTML = '<section class="academy-card"><h2>내 강의를 불러오지 못했습니다</h2><p>' + esc(e.message) + '</p><div class="enroll-actions"><button type="button" class="btn primary" id="again">다시 해 보기</button><a class="btn dark" href="' + esc(C.room) + '">교실로 바로 가기</a></div></section>'; $('#again').onclick = room; }
  }
  async function enter(b, to) {
    busy(b, '교실을 여는 중입니다'); const err = $('.mb-err', box); err.hidden = true;
    try { location.href = (await M.call('ticket', to ? { to } : {})).url; } catch (e) { if (e.status === 401) return guest(e.message); wrong(err, e); busy(b); }
  }
  function guest(why) {
    state = ''; clearTimeout(timer); box.className = '';
    title('내 강의', '유료 과정은 로그인하고 공부합니다. 어디까지 했는지 기억해 두었다가 휴대폰과 컴퓨터에서 이어 드립니다.');
    box.innerHTML = '<section class="academy-card"><h2>로그인하면 내 강의가 보입니다</h2>' + (why ? '<p>' + esc(why) + '</p>' : '') + '<div class="enroll-actions"><a class="btn primary" href="login.html">로그인</a><a class="btn dark" href="login.html?tab=join">회원가입</a></div><p class="small">아직 신청 전이면 <a href="paid-course.html">유료 과정 안내</a>를 먼저 보세요. 무료 강의는 로그인하지 않아도 아래에서 이어집니다.</p></section>';
  }
  const card = (tag, h, body) => '<section class="academy-card mb-now">' + (tag ? '<span class="tag">' + esc(tag) + '</span>' : '') + '<h2>' + h + '</h2>' + body + '</section>';
  const VIEW = {
    none: () => ['아직 신청한 과정이 없습니다. 첫 두 장은 무료로 먼저 해 볼 수 있습니다.', card(C.badge.replace(/^유료 · /, ''), esc(C.name), '<p>' + esc(C.size) + ' · ' + esc(C.lead) + '</p><div class="enroll-actions"><a class="btn primary" href="apply.html">수강 신청하기</a><a class="btn dark" href="haru/">첫 두 장 무료로 해 보기</a></div><p class="small"><a href="paid-course.html">과정과 수강료 자세히 보기</a></p>')],
    wait: me => {
      const p = planOf(me.ask.plan), drop = '<p class="small"><button type="button" class="mb-link" id="drop">신청 그만두기</button></p>';
      return me.ask.paid ? ['결제를 확인하고 있습니다.', card(p.name + ' · 확인 중', '교실을 준비하고 있습니다', steps(3) + '<p>결제했다고 알려 주셨습니다. 확인되면 이 자리에 "공부 시작하기" 단추가 나타납니다. 보통 24시간 안에 열립니다(영업일 기준). 이 화면은 저절로 바뀌니 닫고 나중에 다시 들어와도 됩니다.</p><div class="enroll-actions"><button type="button" class="btn primary" id="look">지금 확인하기</button><a class="btn dark" href="haru/">기다리는 동안 첫 장 해 보기</a></div><p class="small" id="looked" role="status"></p><p class="small">하루가 지나도 열리지 않으면 <a href="./#business">문의하기</a>로 알려 주세요.</p>' + more('신청 취소·환불', cancel(me)))]
        : ['결제가 아직 확인되지 않았습니다.', card(p.name + ' · 결제 전', '결제를 마치셨나요?', steps(2) + '<p>마쳤으면 "결제했습니다"를 눌러 주세요. 아직이면 결제 화면에 이름과 전화번호를 이렇게 적어 주세요.</p>' + write(me) + ERR + '<div class="enroll-actions"><button type="button" class="btn primary" id="paid">결제했습니다</button><a class="btn dark" href="apply.html?plan=' + p.id + '">결제하러 가기</a></div>' + drop)];
    },
    on: me => {
      const n = me.next && chapter(me.next), early = !me.open, tried = early && !['1-1', '1-2'].includes(me.next), first = !me.done && !me.opened;
      const what = !n ? '<p class="mb-next"><small>다 끝냈습니다</small><b>' + me.total + '장을 모두 마치셨습니다. 축하합니다.</b></p>' : tried ? '<p class="mb-next"><small>미리 보기를 다 하셨습니다</small><b>나머지 장은 ' + date(me.opens) + '에 열립니다.</b></p>' : '<p class="mb-next"><small>' + (first ? '첫 장' : '다음 장') + ' · ' + n.when + '</small><b>' + esc(n.title) + '</b></p>';
      return [early ? date(me.opens) + '에 개강합니다. 첫 두 장은 지금 먼저 해 볼 수 있습니다.' : '오늘도 한 장이면 됩니다.', card(planOf(me.plan).name + ' · 수강 중', esc(C.name), '<progress max="' + me.total + '" value="' + me.done + '" aria-label="' + me.total + '장 가운데 끝낸 장"></progress><p class="mb-count"><b>' + me.done + '장</b> 끝냄, 모두 ' + me.total + '장</p>' + what + ERR + '<button type="button" class="btn primary mb-go" id="go">' + (!n || tried ? '교실 열기' : first ? '공부 시작하기' : '이어서 공부하기') + ' →</button>'
        + '<dl class="cr-facts mb-facts"><div><dt>개강한 날</dt><dd>' + plain(me.opens) + '</dd></div><div><dt>볼 수 있는 마지막 날</dt><dd>' + plain(me.until) + '</dd></div><div><dt>열어 본 장</dt><dd>' + me.opened + '장</dd></div></dl>' + more('수강 취소·환불 신청', cancel(me))).replace('<dt>개강한 날</dt>', early ? '<dt>개강하는 날</dt>' : '$&')];
    },
    leave: me => ['수강 취소를 신청하셨습니다.', card('취소 신청함', '환불을 준비하고 있습니다', '<p>' + (me.refund.paid ? '교실은 닫아 두었습니다. ' : '') + '3영업일 안에 돌려드립니다. 카드 결제를 취소하면 카드사에 따라 실제로 들어오기까지 며칠 더 걸릴 수 있습니다.</p><dl class="mb-write"><div><dt>신청한 날</dt><dd>' + date(kst(me.leave.at)) + '</dd></div><div><dt>돌려받을 금액</dt><dd>' + (me.refund.paid ? won(me.refund.back) : '결제 기록을 확인해서 알려 드립니다') + '</dd></div><div><dt>회원 정보</dt><dd>' + (me.leave.bye ? '환불이 끝나면 지웁니다' : '그대로 둡니다') + '</dd></div></dl>' + ERR + '<div class="enroll-actions"><button type="button" class="btn ghost-dark" id="stay">신청 거두고 계속 공부하기</button><a class="btn ghost-dark" href="./#business">문의하기</a></div>')],
    over: me => ['볼 수 있는 기간이 끝났습니다.', card('기간 끝남', esc(C.name), '<p>' + date(me.until) + '까지 볼 수 있었습니다. ' + me.total + '장 가운데 ' + me.done + '장을 끝내셨습니다. 더 보고 싶으면 문의해 주세요. 공부한 기록은 기간이 끝나고 90일 동안 남아 있습니다.</p><div class="enroll-actions"><a class="btn primary" href="./#business">문의하기</a><a class="btn dark" href="apply.html">다시 신청하기</a></div>')],
    closed: () => ['지금은 수강하고 있지 않습니다.', card('취소됨', esc(C.name), '<p>수강이 취소되었습니다. 다시 신청하면 하던 곳에서 이어집니다. 취소한 적이 없으면 문의해 주세요.</p><div class="enroll-actions"><a class="btn primary" href="apply.html">다시 신청하기</a><a class="btn dark" href="./#business">문의하기</a></div>')]
  };
  /* ---------- AI·AX 자동화: 로그인은 함께 쓰고 진도, 날짜, 취소는 따로다. 교실 서버의 src/ax.js가 me.ax로 알려 준다 ---------- */
  const axOwing = me => !!me.ax && (me.ax.state === 'leave' || me.ax.state === 'on' && me.ax.paid > 0 && me.ax.back !== 0);
  const axSub = x => x.state === 'on' ? x.open ? '오늘도 한 강이면 됩니다.' : date(x.opens) + '에 개강합니다. 준비편과 1강, 2강은 지금 먼저 해 볼 수 있습니다.' : x.state === 'leave' ? 'AI·AX 자동화의 수강 취소를 신청하셨습니다.' : '지금은 수강하고 있지 않습니다.';
  function axCard(me) {
    const x = me.ax, NAME = 'AI·AX 자동화', ask = '<a class="btn dark" href="./#business">문의하기</a>'; if (!x) return '';
    const put = (tag, h, b) => card(tag, h, b).replace('<section ', '<section id="ax" ');
    if (x.state === 'leave') return put(NAME + ' · 취소 신청함', '환불을 준비하고 있습니다', '<p>AI·AX 교실은 닫아 두었습니다. 3영업일 안에 돌려드립니다. 카드사에 따라 실제로 들어오기까지 며칠 더 걸릴 수 있습니다.</p><dl class="mb-write"><div><dt>신청한 날</dt><dd>' + date(kst(x.leave)) + '</dd></div><div><dt>돌려받을 금액</dt><dd>' + (x.paid && x.back !== null ? won(x.back) : '연 강을 셈해서 알려 드립니다') + '</dd></div></dl>' + ERR + '<div class="enroll-actions"><button type="button" class="btn ghost-dark" id="ax-stay">신청 거두고 계속 공부하기</button>' + ask + '</div>');
    if (x.state !== 'on') return put(NAME, x.state === 'over' ? '볼 수 있는 기간이 끝났습니다' : '수강이 닫혀 있습니다', '<p>' + (x.state === 'over' ? date(x.until) + '까지 볼 수 있었습니다. ' : '') + x.total + '강 가운데 ' + x.done + '강을 마치셨습니다. 더 보고 싶으면 문의해 주세요.</p><div class="enroll-actions">' + ask + '</div>');
    const can = x.next && (x.open || x.next.free), first = !x.done && !x.opened;
    return put(NAME + ' · 수강 중', '내 일 하나를 AI에게 맡기는 5주', '<progress max="' + x.total + '" value="' + x.done + '" aria-label="' + x.total + '강 가운데 마친 강"></progress><p class="mb-count"><b>' + x.done + '강</b> 마침, 모두 ' + x.total + '강</p>'
      + (!x.next ? '<p class="mb-next"><small>다 마쳤습니다</small><b>' + x.total + '강을 모두 마치셨습니다. 축하합니다.</b></p>' : can ? '<p class="mb-next"><small>' + (first ? '첫 강' : '다음 강') + '</small><b>' + x.next.n + '강. ' + esc(x.next.t) + '</b></p>' : '<p class="mb-next"><small>미리 볼 수 있는 강을 다 하셨습니다</small><b>나머지는 ' + date(x.opens) + '에 열립니다.</b></p>')
      + ERR + '<button type="button" class="btn primary mb-go" id="ax-go" data-n="' + (can ? x.next.n : '') + '">' + (!can ? '교실 열기' : first ? '공부 시작하기' : '이어서 공부하기') + ' →</button><dl class="cr-facts mb-facts"><div><dt>' + (x.open ? '개강한 날' : '개강하는 날') + '</dt><dd>' + plain(x.opens) + '</dd></div><div><dt>볼 수 있는 마지막 날</dt><dd>' + plain(x.until) + '</dd></div><div><dt>열어 본 강</dt><dd>' + x.opened + '강</dd></div></dl>'
      + more('AI·AX 수강 취소·환불 신청', '<form id="ax-leave" class="mb-leave" novalidate><p>' + (!x.paid ? '결제한 기록을 확인해서 돌려받을 금액을 알려 드립니다.' : x.back !== null ? '개강 전이라 낸 금액 ' + won(x.back) + '을 모두 돌려드립니다.' : '연 강을 셈해서 돌려받을 금액을 알려 드립니다.') + '</p><p>신청하면 AI·AX 교실이 바로 닫히고, 3영업일 안에 돌려드립니다. 그 전에는 신청을 거둘 수 있습니다.' + (me.state === 'on' ? ' ' + esc(C.name) + '은 그대로 이어집니다.' : '') + (x.done ? ' 적어 둔 글을 남기고 싶으면 먼저 교실의 "내 결과물"에서 내려받아 두세요.' : '') + '</p>' + ERR + go('AI·AX 수강 취소 신청하기', 'ghost-dark') + '</form>'));
  }
  async function axEnter(b) {
    busy(b, '교실을 여는 중입니다'); const err = $('#ax .mb-err'); err.hidden = true;
    try { location.href = (await M.call('ax', { do: 'ticket', n: +b.dataset.n || 0 })).url; } catch (e) { if (e.status === 401) return guest(e.message); wrong(err, e); busy(b); }
  }
  /** 수강 취소(환불) 신청. 신청할 때보다 어렵지 않아야 하므로 까닭을 묻거나 비밀번호를 다시 적게 하지 않는다 */
  function cancel(me, bye) {
    const r = me.refund, how = !r.paid ? '결제한 기록을 확인해서 돌려받을 금액을 알려 드립니다.' : !me.open ? '개강 전이라 낸 금액을 모두 돌려드립니다.' : '낸 금액에서 열어 본 장의 몫을 빼고 돌려드립니다(<a href="refund.html">환불규정</a>).';
    return '<form class="mb-leave" novalidate><p>' + how + '</p>' + (r.paid ? '<dl class="mb-write"><div><dt>낸 금액</dt><dd>' + won(r.paid) + '</dd></div>' + (me.open ? '<div><dt>열어 본 장</dt><dd>' + me.total + '장 가운데 ' + me.opened + '장</dd></div>' : '') + '<div><dt>돌려받을 금액</dt><dd>' + won(r.back) + '</dd></div></dl>' : '')
      + '<p>' + (me.state === 'on' ? '신청하면 교실이 바로 닫히고, ' : '신청하시면 ') + '3영업일 안에 돌려드립니다. 그 전에는 신청을 거둘 수 있습니다.' + (me.done ? ' 공부한 기록을 남기고 싶으면 먼저 교실의 설정에서 내보내 두세요.' : '') + (bye ? ' 환불이 끝나면 회원 정보를 지웁니다.' : '') + '</p>' + (bye || me.ax && /on|leave/.test(me.ax.state) ? '' : '<label class="mb-check"><input type="checkbox" name="bye"><span>환불이 끝나면 회원 정보도 지워 주세요(회원 탈퇴).</span></label>') + ERR + go(bye ? '수강 취소하고 탈퇴 신청하기' : '수강 취소 신청하기', 'ghost-dark') + '</form>';
  }
  const owing = me => (me.state === 'on' || me.state === 'wait' && me.ask.paid) && !(me.refund.paid && !me.refund.back); // 돌려드릴 돈이 있으면 환불부터 한다
  const bills = me => { const all = [...me.orders, ...(me.ax ? me.ax.orders.map(o => ({ ...o, ax: 1 })) : [])]; return !all.length ? '' : '<h3>결제 기록</h3><ul class="mb-bills">' + all.map(o => '<li>' + (o.paid ? '<span>' + date(o.paid) + '</span>' : '') + '<b>' + (o.ax ? 'AI·AX 자동화' : esc(planOf(o.plan).name)) + (o.amount ? ' ' + won(o.amount) : '') + ' 결제</b>' + (o.status === 'canceled' ? '<span>' + date(o.canceled) + '</span><b>' + (o.back ? won(o.back) + ' ' : '') + '환불</b>' : '') + '</li>').join('') + '</ul>'; };
  const hasMail = me => me.ways.some(w => w.way === 'mail');
  /** 로그인하는 방법: 무엇으로 들어오는지 보여 주고, 더하거나 끊는다. 하나만 남으면 끊는 단추를 보이지 않는다 */
  const ways = me => '<h3>로그인하는 방법</h3>' + F.list(me.ways, me.ways.length > 1 ? w => '<button type="button" class="mb-link" data-cut="' + w.way + '" aria-label="' + F.NAME[w.way] + ' 로그인 끊기">끊기</button>' : null) + '<p class="small" id="ways-note" role="status"></p>'
    + '<details class="mb-more" id="add"><summary>로그인 방법 더하기</summary><p>다른 방법을 이어 두면 그것으로도 들어올 수 있습니다. 공부한 기록은 하나로 이어집니다.</p>' + ERR + '<div class="mb-quick"><div class="mb-social"></div></div>' + (hasMail(me) ? '' : '<form id="mail" novalidate><h4>이메일과 비밀번호 만들기</h4>' + F.email('add-mail', '아이디로 쓸 이메일') + F.password('add-pw', '비밀번호 정하기', true) + ERR + go('만들기') + '</form>') + '</details>'
    + (hasMail(me) ? more('비밀번호 바꾸기', '<form id="repw" novalidate>' + F.password('pw-old', '지금 쓰는 비밀번호') + F.password('pw-new', '새 비밀번호', true) + ERR + go('바꾸기') + '<p class="small" role="status"></p><p class="small">지금 쓰는 비밀번호가 생각나지 않으면 <a href="login.html?tab=forgot">비밀번호 찾기</a>를 눌러 주세요.</p></form>') : '');
  function draw(me) {
    state = me.state; const lone = me.ax && state === 'none', [sub, main] = lone ? [axSub(me.ax), ''] : VIEW[state](me); title(me.name + '님, 안녕하세요', sub); // AI·AX만 듣는 분께는 그것만 보인다
    box.className = 'mb-two'; box.innerHTML = '<div class="mb-col">' + main + axCard(me) + '</div><section class="academy-card mb-me" id="me"><h2>내 정보</h2><dl class="mb-write"><div><dt>이름</dt><dd>' + esc(me.name) + '</dd></div><div><dt>전화번호</dt><dd>끝자리 ' + esc(me.last4) + '</dd></div></dl>'
      + bills(me) + ways(me)
      + more('회원 탈퇴', me.state === 'leave' ? '<p>' + (me.leave.bye ? '탈퇴도 함께 신청하셨습니다. 환불이 끝나면 회원 정보를 지웁니다.' : '수강 취소를 신청해 두셨습니다. 환불이 끝난 뒤에 회원 정보도 지울까요?') + '</p>' + (me.leave.bye ? '' : ERR + '<button type="button" class="btn ghost-dark" id="bye">환불이 끝나면 탈퇴하기</button>')
        : axOwing(me) ? '<p>' + (me.ax.state === 'leave' ? 'AI·AX 자동화의 환불이 끝나면 탈퇴할 수 있습니다.' : 'AI·AX 자동화를 수강하고 계십니다. 돌려드릴 수강료가 있으니, AI·AX 자동화의 "수강 취소·환불 신청"을 먼저 해 주세요. 환불이 끝나면 여기서 탈퇴할 수 있습니다.') + '</p>'
        : owing(me) ? cancel(me, true)
        : '<form id="quit" novalidate><p>회원 정보를 바로 지웁니다. 되돌릴 수 없습니다. 결제한 적이 있으면 결제 기록과 장을 연 기록만 법에 따라 5년 동안 남습니다.</p><div class="mb-field"><label for="quit-name">잘못 누른 것이 아니면 이름을 적어 주세요</label><input id="quit-name" type="text" autocomplete="off" maxlength="30"></div>' + ERR + go('탈퇴하기', 'ghost-dark') + '</form>')
      + '<div class="mb-out"><button type="button" class="btn ghost-dark" id="out">로그아웃</button><span class="small">함께 쓰는 컴퓨터라면 꼭 눌러 주세요.</span></div></section>';

    const on = (id, fn) => { const x = $('#' + id); if (x) x.onclick = () => fn(x); };
    on('go', b => enter(b, me.open || ['1-1', '1-2'].includes(me.next) ? me.next : ''));
    on('paid', async b => { busy(b, '알리는 중입니다'); try { draw((await M.call('apply', { paid: 1 })).me); } catch (e) { if (e.status === 409) return room(); wrong($('.mb-err', box), e); busy(b); } });
    on('drop', async b => { busy(b, '지우는 중입니다'); try { draw((await M.call('apply', { do: 'drop' })).me); } catch { room(); } });
    on('look', async b => { busy(b, '확인하는 중입니다'); await room(); const s = $('#looked'); if (s) s.textContent = '아직 확인 중입니다. 조금 뒤에 다시 보겠습니다.'; });
    const ask2 = async (b, body, err) => { busy(b, '잠시만 기다려 주세요'); err.hidden = true; try { draw((await M.call('cancel', body)).me); scrollTo(0, 0); } catch (e) { if (e.status === 401) return guest(e.message); wrong(err, e); busy(b); } };
    on('ax-go', axEnter); on('ax-stay', b => axAsk(b, 'stay', $('#ax .mb-err')));
    const axAsk = async (b, what, err) => { busy(b, '잠시만 기다려 주세요'); err.hidden = true; try { draw((await M.call('ax', { do: what })).me); $('#ax').scrollIntoView(); } catch (e) { if (e.status === 401) return guest(e.message); wrong(err, e); busy(b); } }, axf = $('#ax-leave');
    if (axf) axf.onsubmit = e => { e.preventDefault(); const b = $('[type=submit]', axf); if (!b.disabled) axAsk(b, 'leave', $('.mb-err', axf)); };
    box.querySelectorAll('.mb-leave:not(#ax-leave)').forEach(f => { f.onsubmit = e => { e.preventDefault(); const b = $('[type=submit]', f); if (!b.disabled) ask2(b, { bye: f.bye ? f.bye.checked : true }, $('.mb-err', f)); }; });
    on('stay', b => ask2(b, { do: 'drop' }, $('.mb-err', box))); on('bye', b => ask2(b, { bye: true }, $('.mb-err', b.parentNode)));
    on('out', async b => { busy(b, '나가는 중입니다'); await M.out(); guest('로그아웃했습니다.'); scrollTo(0, 0); });

    /** 내 정보의 양식 하나. at은 틀린 칸을 찾아 주는 표 */
    const ask = (id, what, body, at, done) => { const f = $('#' + id); if (f) f.onsubmit = async e => { e.preventDefault(); const b = $('[type=submit]', f), err = $('.mb-err', f); if (b.disabled) return; busy(b, '잠시만 기다려 주세요'); err.hidden = true; F.hide(f); try { const a = await M.call(what, body()); busy(b); done(a, f); } catch (x) { if (x.status === 401) return guest(x.message); wrong(err, x); busy(b); const i = at[x.at] && $(at[x.at]); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } } }; };
    const told = t => { $('#ways-note').textContent = t; $('#ways-note').scrollIntoView({ block: 'center' }); };
    ask('repw', 'password', () => ({ old: $('#pw-old').value, pw: $('#pw-new').value }), { old: '#pw-old', pw: '#pw-new' }, (a, f) => { f.reset(); f.querySelectorAll('.ok').forEach(l => l.classList.remove('ok')); $('[role=status]:not(.mb-caps)', f).textContent = '바꾸었습니다. 다음부터 새 비밀번호로 로그인하세요. 다른 기기에서는 다시 로그인해야 합니다.'; });
    ask('mail', 'mail', () => ({ mail: $('#add-mail').value, pw: $('#add-pw').value }), { mail: '#add-mail', pw: '#add-pw' }, a => { draw(a.me); told('이제 이메일과 비밀번호로도 로그인할 수 있습니다.'); });
    ask('quit', 'quit', () => ({ name: $('#quit-name').value }), { name: '#quit-name' }, () => { M.drop(); F.store('kk-way', null); guest('탈퇴했습니다. 회원 정보를 지웠습니다.'); scrollTo(0, 0); });
    box.querySelectorAll('[data-cut]').forEach(b => { b.onclick = () => {
      const li = b.closest('li'), name = F.NAME[b.dataset.cut], sure = document.createElement('div'); sure.className = 'mb-sure'; sure.innerHTML = '<p>' + name + '로는 더 로그인할 수 없게 됩니다. 끊을까요?</p>' + ERR;
      const yes = button('끊기', async () => { busy(yes, '끊는 중입니다'); try { draw((await M.call('cut', { way: b.dataset.cut })).me); told(name + ' 로그인을 끊었습니다.'); } catch (e) { if (e.status === 401) return guest(e.message); wrong($('.mb-err', sure), e); busy(yes); } });
      sure.append(yes, button('그대로 두기', () => { sure.remove(); b.hidden = false; b.focus(); })); li.append(sure); b.hidden = true; yes.focus();
    }; });
    const add = $('#add'), quick = $('.mb-quick', add);
    F.social(quick, () => ({ next: 'classroom.html', link: true }), m => wrong($('.mb-err', add), { message: m }), w => !me.ways.some(x => x.way === w)).then(() => { add.hidden = quick.hidden && hasMail(me); }); // 더할 것이 없으면 접어 둔 칸째 감춘다
    later();
  }
  /* 기다리는 동안 10초마다 다시 물어본다. 교실이 열리면 저절로 바뀐다. 무언가 펼쳐 놓고 적는 중이면 건드리지 않는다 */
  const later = () => { clearTimeout(timer); if (state === 'wait' && polls++ < 90) timer = setTimeout(() => document.hidden ? later() : look(), 10000); };
  async function look() {
    const was = state;
    try { const { me } = await M.call('me'); if (me.state !== was || !$('details[open],.mb-sure', box)) { draw(me); if (me.state !== was) scrollTo(0, 0); return; } } catch (e) { if (e.status === 401) return guest(e.message); }
    later();
  }

  if (page === 'apply') apply(); else if (page === 'room') {
    room(); addEventListener('pageshow', e => { if (e.persisted) room(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && M.on && $('#look,#paid,#go,#ax-go')) { polls = 0; look(); } }); // 결제하거나 공부하고 돌아왔을 때
  }
})();
