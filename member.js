/* member.js · 회원가입과 로그인의 바탕. 모든 페이지의 머리에서 먼저 읽는다
   회원 정보는 이 홈페이지에 저장하지 않는다. 수강생 교실 서버(ROOM)에 물어보고, 이 브라우저에는 로그인 표시와 이름만 남긴다.
   로그인해 있으면 <html>에 data-member가 붙는다. 그때만 보일 것은 class="kk-in", 로그인 전에만 보일 것은 class="kk-out" (kk-theme.css)
   로그인, 수강 신청, 내 강의 화면을 그리는 일은 member-page.js가 한다 */
window.Member = (() => {
  'use strict';
  if (location.protocol === 'http:' && /(^|\.)(connectdream\.kr|kkoomkiri\.com)$/.test(location.hostname)) location.replace('https:' + location.href.slice(5)); // 전화번호와 숫자를 암호로 바꾸지 않고 보내는 일이 없게 한다
  const KEY = 'kk-member', ROOM = 'https://haru.kkoomkiri.com', PREVIEW = /\.pages\.dev$/.test(location.hostname);
  let kept = null, demo = null;
  const mark = () => document.documentElement.toggleAttribute('data-member', !!kept);
  const read = () => { try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { kept = null; } if (!kept || typeof kept.t !== 'string') kept = null; mark(); };
  const keep = v => { let ok = true; try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch { ok = false; } kept = v; mark(); return ok; };
  read();
  addEventListener('storage', e => { if (!e.key || e.key === KEY) read(); }); // 다른 창에서 로그인하거나 로그아웃했을 때
  addEventListener('pageshow', e => { if (e.persisted) read(); });            // 뒤로 가기로 돌아왔을 때

  const ask = async (what, b) => {
    const r = await fetch(ROOM + '/site/' + what, { method: 'POST', headers: { 'content-type': 'application/json', ...(kept ? { authorization: 'Bearer ' + kept.t } : {}) }, body: JSON.stringify(b) });
    return { status: r.status, j: await r.json().catch(() => ({})) };
  };
  const pretend = () => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'member-demo.js'; s.onload = () => ok(window.MemberDemo); s.onerror = no; document.head.append(s); });

  /** 교실 서버에 부탁한다. 잘 되면 답을, 안 되면 { message, status, at } 을 던진다. off는 서버에 닿지 못한 것 */
  async function call(what, b = {}) {
    let a;
    try { a = await (demo || ask)(what, b, kept && kept.t); }
    catch {
      if (PREVIEW && !demo) { demo = await pretend(); return call(what, b); } // 미리보기 주소에서 아직 서버가 없으면 흉내만 낸다
      throw { off: true, message: '교실 서버에 연결하지 못했습니다. 인터넷을 확인하고 잠시 뒤에 다시 해 주세요.' };
    }
    if (a.status === 401) keep(null);
    if (a.status !== 200) throw { ...a.j, status: a.status, message: a.j.error || '잠시 뒤에 다시 해 주세요.' };
    if (a.j.token && !keep({ t: a.j.token, name: a.j.me.name })) throw { message: '이 브라우저는 로그인을 기억하지 못하게 되어 있습니다. 다른 브라우저에서 열어 주세요.' };
    return a.j;
  }
  /** 이 기기에서 로그아웃한다. 같은 기기에서 열어 둔 교실도 함께 닫힌다 */
  async function out() { try { await call('logout'); } catch { /* 서버에 닿지 않아도 이 브라우저에서는 나간다 */ } keep(null); }

  return { call, out, drop: () => keep(null), get on() { return !!kept; }, get name() { return kept ? kept.name : ''; }, get demo() { return !!demo; } };
})();
