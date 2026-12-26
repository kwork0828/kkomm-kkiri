/* login-page.js · 로그인 화면(/login): 로그인, 회원가입, 아이디 찾기, 비밀번호 찾기, 새 비밀번호 정하기
   누가 회원인지는 교실 서버가 안다. 여기서는 적은 것을 보내고(member.js) 답을 보여 주기만 한다 */
(() => {
  'use strict';
  const M = window.Member, F = window.MemberForm, { $, esc, busy, wrong, button } = F, q = new URLSearchParams(location.search), err = $('#notice'), wait = $('#wait');
  const safe = s => { const m = (s || '').match(/^\/?(classroom|apply)(?:\.html)?(\?(?:to=\d{1,2}-\d|go=(?:1|ax)|plan=(basic|standard)))?$/); return m ? '/' + m[1] + (m[2] || '') : '/classroom'; }; let next = safe(q.get('next'));
  const VIEW = {
    in: ['로그인', '신청한 강의는 "내 강의"에서 이어서 볼 수 있습니다.'],
    join: ['회원가입', '가입하면 유료 과정을 신청하고, 휴대폰과 컴퓨터에서 이어서 공부할 수 있습니다.'],
    find: ['아이디 찾기', '가입할 때 적은 이름과 전화번호를 적어 주세요.'],
    forgot: ['비밀번호 찾기', '새 비밀번호를 정하는 방법을 알려 드립니다.'],
    reset: ['새 비밀번호 정하기', '앞으로 쓸 비밀번호를 두 번 적어 주세요.']
  };
  const link = v => '?' + new URLSearchParams({ ...(v === 'in' ? {} : { tab: v }), ...(q.get('next') ? { next } : {}), ...(q.get('try') ? { try: q.get('try') } : {}) });
  const title = (t, sub) => { $('#page-title').textContent = t; $('#page-sub').textContent = sub; document.title = t + ' | 커넥트드림'; };

  /** 화면 하나를 연다. push가 있으면 뒤로 가기로 돌아올 수 있게 주소에 남긴다 */
  function open(v, push) {
    if (!VIEW[v]) v = 'in'; for (const k in VIEW) $('#' + k).hidden = k !== v;
    wait.hidden = err.hidden = true; $('#steps').hidden = !(next.startsWith('apply') && /^(in|join)$/.test(v)); title(...VIEW[v]);
    if (v === 'join') joining(); if (v === 'forgot') forgot(); if (push) { history.pushState({ v }, '', link(v)); scrollTo(0, 0); $('#page-title').focus({ preventScroll: true }); }
  }
  addEventListener('popstate', () => open(new URLSearchParams(location.search).get('tab') || 'in'));
  document.addEventListener('click', e => { const a = e.target.closest('[data-view]'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); open(a.dataset.view, true); } });
  document.querySelectorAll('[data-view]').forEach(a => { a.href = link(a.dataset.view); });
  const say = m => { wrong(err, { message: m }); err.scrollIntoView({ block: 'center' }); };

  /** 적은 것을 보낸다. at은 틀린 칸을 찾아 주는 표 */
  async function send(form, what, body, at, done, more = () => []) {
    const b = $('[type=submit]', form), box = $('.mb-err', form); if (b.disabled) return;
    busy(b, '잠시만 기다려 주세요'); box.hidden = true; F.hide(form);
    try { const a = await M.call(what, body); done(a); } catch (e) {
      wrong(box, e, ...more(e)); busy(b); const i = at[e.at] && $(at[e.at]); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } else box.scrollIntoView({ block: 'nearest' });
    }
  }
  const stop = (form, id, message) => { const i = $(id); wrong($('.mb-err', form), { message }); i.setAttribute('aria-invalid', 'true'); i.focus(); }; // 보내기 전에 알 수 있는 것
  const val = id => $(id).value.trim(), keep = () => $('#keep').checked;
  const enter = way => { F.store('kk-way', way); location.replace(next); };

  /* ---------- 로그인 ---------- */
  $('#in').onsubmit = e => {
    e.preventDefault(); if (!val('#in-mail')) return stop(e.target, '#in-mail', '아이디로 쓰는 이메일을 적어 주세요.'); if (!$('#in-pw').value) return stop(e.target, '#in-pw', '비밀번호를 적어 주세요.');
    send(e.target, 'login', { mail: val('#in-mail'), pw: $('#in-pw').value, keep: keep() }, { mail: '#in-mail', pw: '#in-pw' }, () => enter('mail'));
  };

  /* ---------- 회원가입. 소셜로 처음 온 사람이면 이메일과 비밀번호 칸을 빼고 받은 표(join)를 함께 보낸다 ---------- */
  let ticket = null; try { ticket = JSON.parse(sessionStorage.getItem('kk-join')); if (!ticket || Date.now() - ticket.at > 17e5) ticket = null; } catch { /* 처음부터 하면 된다 */ }
  const hold = t => { ticket = t; try { if (t) sessionStorage.setItem('kk-join', JSON.stringify(t)); else sessionStorage.removeItem('kk-join'); } catch { /* 새로 고치지만 않으면 된다 */ } };
  function joining() {
    const s = !!ticket; $('#up-by-mail').hidden = s; $('#up-by-social').hidden = !s; $('#join .mb-quick').classList.toggle('off', s); $('#join .mb-links').hidden = s; if (!s) return;
    title('거의 다 됐습니다', F.NAME[ticket.way] + ' 계정을 확인했습니다. 이름과 전화번호만 적으면 끝납니다.'); $('#up-way').innerHTML = F.list([{ way: ticket.way }]);
  }
  $('#up-other').onclick = () => { hold(null); open('join'); scrollTo(0, 0); };
  $('#join').onsubmit = e => {
    e.preventDefault(); const f = e.target, s = ticket;
    if (!s) { if (!val('#up-mail')) return stop(f, '#up-mail', '아이디로 쓸 이메일을 적어 주세요.'); if (!$('#up-pw').value) return stop(f, '#up-pw', '앞으로 쓸 비밀번호를 정해 주세요.'); if ($('#up-pw').value !== $('#up-pw2').value) return stop(f, '#up-pw2', '두 번 적은 비밀번호가 다릅니다. 한 번 더 적어 주세요.'); }
    up({ ...(s ? { join: s.join } : { mail: val('#up-mail'), pw: $('#up-pw').value }), name: val('#up-name'), phone: val('#up-phone'), agree: $('#up-terms').checked, keep: s ? s.keep : keep() });
  };
  function up(body) {
    send($('#join'), 'signup', body, { mail: '#up-mail', pw: '#up-pw', name: '#up-name', phone: '#up-phone', agree: '#up-terms' }, () => { const way = ticket ? ticket.way : 'mail'; hold(null); enter(way); }, e => {
      const more = [], back = () => { hold(null); open('in', true); };
      if (e.at === 'other') more.push(button('번호를 함께 쓰는 다른 사람입니다', () => up({ ...body, other: true })));
      if (ticket && e.ways) more.push(' 로그인한 뒤에 "내 강의"에서 ' + F.NAME[ticket.way] + ' 로그인을 더할 수 있습니다.');
      if (/^(login|other|join)$/.test(e.at)) more.push(button('로그인하러 가기', () => { if (body.mail && e.at === 'login' && !e.ways) $('#in-mail').value = body.mail; back(); }));
      if (e.off && next.startsWith('apply')) { const a = document.createElement('a'); a.href = window.ACADEMY_DATA.course.pay; a.target = '_blank'; a.rel = 'noopener'; a.className = 'text-link'; a.textContent = '결제부터 먼저 하기 ↗'; more.push(document.createElement('br'), '급하시면 결제를 먼저 하셔도 됩니다. 나중에 같은 이름과 전화번호로 가입하면 이어집니다. ', a); }
      return more;
    });
  }

  /* ---------- 아이디 찾기 ---------- */
  $('#find').onsubmit = e => {
    e.preventDefault(); const f = e.target, out = $('#found'); out.hidden = true;
    send(f, 'find', { name: val('#find-name'), phone: val('#find-phone') }, { name: '#find-name', phone: '#find-phone' }, a => {
      busy($('[type=submit]', f)); const L = a.ways, go = (v, t, c) => button(t, () => open(v, true), c);
      out.innerHTML = L.length ? '<h2>이렇게 가입하셨습니다</h2>' + F.list(L) + '<p>' + (L.some(w => w.way === 'mail') ? '이메일은 남이 알 수 없게 가운데를 가렸습니다.' : '비밀번호는 따로 없습니다. 로그인 화면에서 ' + F.NAME[L[0].way] + ' 단추를 누르세요.') + '</p>' : '<h2>아직 회원가입을 하지 않으셨습니다</h2><p>결제한 기록은 있습니다. 같은 이름과 전화번호로 가입하면 바로 이어집니다.</p>';
      const row = document.createElement('div'); row.className = 'enroll-actions'; row.append(...(L.length ? [go('in', '로그인하러 가기', 'btn primary'), ...(L.some(w => w.way === 'mail') ? [go('forgot', '비밀번호 찾기')] : [])] : [go('join', '회원가입하기', 'btn primary')])); out.append(row); out.hidden = false; out.scrollIntoView({ block: 'nearest' });
    });
  };

  /* ---------- 비밀번호 찾기: 메일로 보낼 수 있으면 메일로, 아니면 문자로 부탁받는다 ---------- */
  function forgot() { F.ways().then(w => { $('#by-mail').hidden = !w.mail; $('#by-text').hidden = w.mail; }, () => { /* 문자 안내가 이미 보인다 */ }); }
  $('#by-text .btn').hidden = !F.mobile; $('#by-text dl').hidden = F.mobile;
  $('#by-mail').onsubmit = e => {
    e.preventDefault(); const f = e.target; if (!val('#forgot-mail')) return stop(f, '#forgot-mail', '가입할 때 쓴 이메일을 적어 주세요.');
    send(f, 'forgot', { mail: val('#forgot-mail') }, { mail: '#forgot-mail' }, () => { f.innerHTML = '<h2>메일을 보냈습니다</h2><p>가입한 이메일이면 몇 분 안에 도착합니다. 메일에 든 단추를 누르면 새 비밀번호를 정할 수 있습니다. 하루 안에 한 번만 쓸 수 있습니다.</p><p>안 보이면 스팸함도 봐 주세요. 그래도 없으면 다른 방법으로 가입하셨을 수 있습니다.</p>'; });
  };

  /* ---------- 새 비밀번호 정하기: 문자나 메일로 받은 주소(#reset=열쇠)를 눌러서 온 사람 ---------- */
  async function reset(key) {
    open('reset'); const f = $('#reset'); f.hidden = true; wait.textContent = '주소를 확인하는 중입니다.'; wait.hidden = false;
    try {
      const a = await M.call('reset', { do: 'look', key }); wait.hidden = true; f.hidden = false; title(a.name + '님의 새 비밀번호', VIEW.reset[1]);
      $('#re-id').innerHTML = a.mail ? '<p class="mb-idline"><small>아이디</small><b>' + esc(a.mail) + '</b></p><details class="mb-more"><summary>아이디도 새로 정하기</summary>' + F.email('re-mail', '새 아이디로 쓸 이메일', '비워 두면 쓰던 아이디를 그대로 씁니다.') + '</details>' : F.email('re-mail', '아이디로 쓸 이메일');
      f.onsubmit = e => {
        e.preventDefault(); if (!a.mail && !val('#re-mail')) return stop(f, '#re-mail', '아이디로 쓸 이메일을 적어 주세요.'); if (!$('#re-pw').value) return stop(f, '#re-pw', '새 비밀번호를 적어 주세요.'); if ($('#re-pw').value !== $('#re-pw2').value) return stop(f, '#re-pw2', '두 번 적은 비밀번호가 다릅니다. 한 번 더 적어 주세요.');
        send(f, 'reset', { key, mail: val('#re-mail'), pw: $('#re-pw').value }, { mail: '#re-mail', pw: '#re-pw' }, () => enter('mail'));
      };
    } catch (e) { open('forgot'); say(e.message); }
  }

  /* ---------- 카카오, 네이버, 구글에서 돌아온 사람 ---------- */
  async function back() {
    const k = F.back(q), code = q.get('code'), name = k ? F.NAME[k.way] : ''; q.delete('try'); if (k) next = safe(k.next); history.replaceState(null, '', location.pathname); open('in');
    if (!k) return say('로그인을 시작한 창이 아니거나 시간이 지났습니다. 여기서 단추를 한 번만 더 눌러 주세요.');
    if (!code) return k.link ? location.replace(next) : say(/denied|cancel/i.test(q.get('error') || '') ? name + ' 로그인을 그만두셨습니다. 다른 방법으로 해도 됩니다.' : name + ' 로그인을 마치지 못했습니다. 단추를 다시 눌러 주세요.');
    $('#in').hidden = true; wait.textContent = name + ' 계정을 확인하는 중입니다.'; wait.hidden = false;
    try {
      const a = await M.call('social', { way: k.way, code, v: k.v, keep: k.keep, link: k.link }); if (k.link) return location.replace(next + '#added'); if (!a.join) return enter(k.way);
      hold({ way: a.way, join: a.join, keep: k.keep, at: Date.now() }); open('join');
    } catch (e) {
      open('in'); if (!k.link) return say(e.message);
      $('#in').hidden = true; title('로그인 방법을 더하지 못했습니다', ''); say(e.message); err.append(button('내 강의로 돌아가기', () => location.replace(next)));
    }
  }

  document.querySelectorAll('.mb-quick').forEach(box => F.social(box, () => ({ next, keep: keep() }), say));
  const key = (location.hash.match(/^#reset=([\w-]{43})$/) || [])[1];
  if (key) { history.replaceState(null, '', location.pathname); reset(key); } else if (q.get('state') && (q.get('code') || q.get('error'))) back(); else if (M.on && q.get('tab') !== 'forgot') location.replace(next); else open(q.get('tab') || 'in'); // 로그인해 있어도 비밀번호를 잊었을 수는 있다
})();
