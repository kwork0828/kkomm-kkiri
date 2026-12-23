/* member-demo.js · 미리보기 주소(pages.dev)에서 교실 서버가 아직 없을 때만 쓰는 흉내
   화면을 눌러 볼 수 있게 서버인 척 답한다. 적은 것은 아무 데도 보내지 않고, 창을 닫으면 사라진다.
   실제 주소(connectdream.kr, kkoomkiri.com)에서는 읽지 않는다. 진짜 규칙은 교실 서버의 src/site.js에 있다 */
window.MemberDemo = (() => {
  'use strict';
  const KEY = 'kk-demo', digits = s => String(s || '').replace(/\D/g, ''), get = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } }, set = v => { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY); return v; };
  const PRICE = { basic: 190000, standard: 0 }, today = () => new Date(Date.now() + 324e5).toISOString().slice(0, 10);
  const info = m => ({ name: m.name, last4: m.last4, plan: m.plan, state: m.leave ? 'leave' : m.plan !== 'none' ? 'on' : m.ask ? 'wait' : 'none', ask: m.ask || null, leave: m.leave || null, orders: m.orders || [], refund: { paid: m.plan !== 'none' ? PRICE[m.plan] : 0, back: m.plan !== 'none' ? PRICE[m.plan] : 0 }, opens: '2027-02-15', until: '2027-08-14', open: false, opened: 0, done: 0, total: 72, next: '1-1', studied: 0 });
  const yes = j => ({ status: 200, j }), no = (error, at, status = 400) => ({ status, j: { error, at } });
  const bar = document.createElement('p'); bar.className = 'mb-demo'; bar.setAttribute('role', 'note'); bar.textContent = '미리보기 화면입니다. 실제로 가입되거나 결제되지 않고, 창을 닫으면 사라집니다.'; document.body.prepend(bar);

  return async (what, b, token) => {
    await new Promise(r => setTimeout(r, 350)); let m = get();
    if (what === 'signup') {
      const phone = digits(b.phone), pin = String(b.pin || '');
      if (!/\p{L}/u.test(b.name || '')) return no('이름을 적어 주세요.', 'name');
      if (!/^0\d{8,10}$/.test(phone)) return no('전화번호를 끝까지 적어 주세요. 예: 010 다음 여덟 자리', 'phone');
      if (!/^\d{4}$/.test(pin)) return no('앞으로 쓸 숫자 네 자리를 적어 주세요.', 'pin');
      if (/^(\d)\1{3}$|^(0123|1234|2345|3456|4567|5678|6789|4321|1004|1212)$/.test(pin) || pin === phone.slice(-4)) return no('남이 맞히기 쉬운 숫자입니다. 다른 네 자리로 정해 주세요.', 'pin');
      if (!b.agree) return no('만 14세 이상이고 이용약관에 동의한다는 칸을 눌러 주세요.', 'agree');
      m = set({ name: b.name.trim(), last4: phone.slice(-4), phone, pin, plan: 'none', ask: null }); return yes({ token: 'demo-token-only-for-preview', me: info(m) });
    }
    if (what === 'login') return m && m.phone === digits(b.phone) && m.pin === b.pin ? yes({ token: 'demo-token-only-for-preview', me: info(m) }) : no('미리보기에서는 회원가입을 먼저 해 주세요. 아무 이름과 번호를 적어도 됩니다.', 'phone', 403);
    if (!m || !token) return no('로그인이 끝났습니다. 다시 로그인해 주세요.', '', 401);
    if (what === 'apply') { m.ask = b.do === 'drop' ? null : { plan: b.plan || (m.ask ? m.ask.plan : 'basic'), paid: !!b.paid || !!(m.ask && m.ask.paid), at: Date.now() }; set(m); return yes({ me: info(m) }); }
    if (what === 'me') { if (m.ask && m.ask.paid && Date.now() - m.ask.at > 7000) { m.plan = m.ask.plan; m.ask = null; m.orders = [{ plan: m.plan, amount: PRICE[m.plan], back: 0, status: 'paid', paid: today(), canceled: null }]; set(m); } return yes({ me: info(m) }); } // 7초 뒤에 선생님이 확인한 것으로 친다
    if (what === 'cancel') { m.leave = b.do === 'drop' ? null : { at: Date.now(), bye: !!b.bye }; set(m); return yes({ me: info(m) }); }
    if (what === 'ticket') return yes({ url: 'haru/' });
    if (what === 'pin') { if (b.old !== m.pin) return no('지금 쓰는 숫자 네 자리가 맞지 않습니다.', 'old', 403); if (!/^\d{4}$/.test(b.pin)) return no('새로 쓸 숫자 네 자리를 적어 주세요.', 'pin'); m.pin = b.pin; set(m); return yes({ ok: true }); }
    if (what === 'quit') { if (b.pin !== m.pin) return no('지금 쓰는 숫자 네 자리가 맞지 않습니다.', 'old', 403); set(null); return yes({ ok: true }); }
    return yes({ ok: true });
  };
})();
