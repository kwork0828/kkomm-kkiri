/* member.js · 회원가입과 로그인의 바탕. 모든 페이지의 머리에서 먼저 읽는다
   회원 정보는 이 홈페이지에 저장하지 않는다. 수강생 교실 서버(ROOM)에 물어보고, 이 브라우저에는 로그인 표시와 이름만 남긴다.
   로그인해 있으면 <html>에 data-member가 붙는다. 그때만 보일 것은 class="kk-in", 로그인 전에만 보일 것은 class="kk-out" (kk-theme.css)
   로그인 화면은 login-page.js, 수강 신청과 내 강의는 member-page.js가 그리고, 둘이 함께 쓰는 것은 member-form.js에 있다 */
window.Member = (() => {
  'use strict';
  if (location.protocol === 'http:' && /(^|\.)(connectdream\.kr|kkoomkiri\.com)$/.test(location.hostname)) location.replace('https:' + location.href.slice(5)); // 비밀번호와 전화번호를 암호로 바꾸지 않고 보내는 일이 없게 한다
  const KEY = 'kk-member', ROOM = 'https://haru.kkoomkiri.com';
  let kept = null;
  const mark = () => document.documentElement.toggleAttribute('data-member', !!kept);
  const read = () => { try { kept = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY)); } catch { kept = null; } if (!kept || typeof kept.t !== 'string') kept = null; mark(); };
  /** 로그인 표시를 남긴다. brief면("자동 로그인"을 끔) 이 창에만 남겨서, 창을 닫으면 없어진다 */
  const keep = (v, brief) => { let ok = true; try { for (const s of [localStorage, sessionStorage]) if (v && s === (brief ? sessionStorage : localStorage)) s.setItem(KEY, JSON.stringify(v)); else s.removeItem(KEY); } catch { ok = !v; } kept = v; mark(); return ok; };
  read();
  addEventListener('storage', e => { if (!e.key || e.key === KEY) read(); }); // 다른 창에서 로그인하거나 로그아웃했을 때
  addEventListener('pageshow', e => { if (e.persisted) read(); });            // 뒤로 가기로 돌아왔을 때

  const ask = async (what, b, t = kept && kept.t) => {
    const r = await fetch(ROOM + '/site/' + what, { method: 'POST', keepalive: what === 'logout', headers: { 'content-type': 'application/json', ...(t ? { authorization: 'Bearer ' + t } : {}) }, body: JSON.stringify(b) });
    return { status: r.status, j: await r.json().catch(() => ({})) };
  };

  /** 교실 서버에 부탁한다. 잘 되면 답을, 안 되면 { message, status, at } 을 던진다. off는 서버에 닿지 못한 것 */
  async function call(what, b = {}) {
    let a;
    try { a = await ask(what, b); } catch { throw { off: true, message: '교실 서버에 연결하지 못했습니다. 인터넷을 확인하고 잠시 뒤에 다시 해 주세요.' }; }
    if (a.status === 401) keep(null);
    if (a.status !== 200) throw { ...a.j, status: a.status, message: a.j.error || '잠시 뒤에 다시 해 주세요.' };
    if (a.j.token && !keep({ t: a.j.token, name: a.j.me.name }, b.keep === false)) throw { message: '이 브라우저는 로그인을 기억하지 못하게 되어 있습니다. 다른 브라우저에서 열어 주세요.' };
    return a.j;
  }
  /** 이 기기에서 로그아웃한다. 같은 기기에서 열어 둔 교실도 함께 닫힌다. 누르자마자 창을 닫아도 되게 이 브라우저에서 먼저 지운다 */
  async function out() { const t = kept && kept.t; keep(null); try { await ask('logout', {}, t); } catch { /* 서버에 닿지 않아도 이 브라우저에서는 나갔다 */ } }

  return { call, out, drop: () => keep(null), get on() { return !!kept; }, get name() { return kept ? kept.name : ''; } };
})();
