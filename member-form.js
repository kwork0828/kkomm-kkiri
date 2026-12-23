/* member-form.js · 로그인, 수강 신청, 내 강의 화면이 함께 쓰는 것
   적는 칸(전화번호, 이메일, 비밀번호), 단추, 카카오·네이버·구글로 다녀오는 길. member.js 다음에 읽는다 */
window.MemberForm = (() => {
  'use strict';
  const M = window.Member, $ = (s, r = document) => r.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const busy = (b, text) => { if (text) { b.dataset.text = b.dataset.text || b.textContent; b.textContent = text; b.disabled = true; } else { b.textContent = b.dataset.text || b.textContent; b.disabled = false; } };
  const wrong = (box, e, ...more) => { box.textContent = e.message; box.append(...more); box.hidden = false; };
  const button = (text, fn, c = 'btn ghost-dark') => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = text; b.onclick = fn; return b; };
  const ua = navigator.userAgent, mobile = /Android|iPhone|iPad|iPod/i.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;

  /* ---------- 적는 칸 ---------- */
  document.addEventListener('input', e => {
    const i = e.target; if (i.getAttribute('aria-invalid')) i.removeAttribute('aria-invalid');
    if (i.type === 'tel' && i.selectionStart === i.value.length) { const n = i.value.replace(/\D/g, '').replace(/^82(?=1)/, '0').slice(0, 11); i.value = n.length < 4 ? n : n.length < 8 ? n.slice(0, 3) + '-' + n.slice(3) : n.slice(0, 3) + '-' + n.slice(3, -4) + '-' + n.slice(-4); } // 전화번호는 적는 대로 줄을 넣어 준다
    if (i.type === 'email') mailHelp(i);
    if (i.dataset.rules !== undefined) rules(i);
  });
  document.addEventListener('click', e => { const b = e.target.closest('.mb-eye'); if (b) show(b, b.getAttribute('aria-pressed') !== 'true'); });
  document.addEventListener('keyup', e => { const w = e.target.closest && e.target.closest('.mb-pw'), t = w && w.nextElementSibling; if (t && t.matches('.mb-caps') && e.getModifierState) t.hidden = !e.getModifierState('CapsLock'); });
  const show = (b, on) => { $('#' + b.getAttribute('aria-controls')).type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '가리기' : '보이기'; };
  const hide = f => f.querySelectorAll('.mb-eye').forEach(b => show(b, false)); // 브라우저가 비밀번호를 기억할 수 있게 보내는 순간에는 가린다
  /** 비밀번호 칸 하나. isNew면 지켜야 할 것을 적는 대로 표시해 준다 */
  const password = (id, label, isNew, name = isNew ? 'new-password' : 'current-password') => '<div class="mb-field"><label for="' + id + '">' + label + '</label><div class="mb-pw"><input id="' + id + '" type="password" autocomplete="' + name + '" maxlength="72"' + (isNew ? ' data-rules aria-describedby="' + id + '-r"' : '') + '><button type="button" class="mb-eye" aria-controls="' + id + '" aria-pressed="false">보이기</button></div><p class="mb-caps" role="status" hidden>대문자로 적히고 있습니다. 키보드의 Caps Lock을 꺼 주세요.</p>' + (isNew ? '<ul class="mb-rules" id="' + id + '-r"><li>여덟 글자 이상</li><li>영문</li><li>숫자</li></ul>' : '') + '</div>';
  const rules = i => { const v = i.value, li = $('#' + i.id + '-r').children; [v.length >= 8, /[a-z]/i.test(v), /\d/.test(v)].forEach((ok, n) => li[n].classList.toggle('ok', ok)); };
  const email = (id, label, sub) => '<div class="mb-field"><label for="' + id + '">' + label + '</label><input id="' + id + '" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="100" placeholder="hong@naver.com">' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';

  /* 이메일: 앞부분만 적으면 뒤를 골라 붙이게 하고, 흔히 틀리는 주소와 한글을 짚어 준다 */
  const ENDS = ['naver.com', 'gmail.com', 'daum.net', 'hanmail.net', 'nate.com'], SLIP = { 'naver.co': 0, 'naver.con': 0, 'naver.net': 0, 'naver.cm': 0, 'never.com': 0, 'gmail.co': 1, 'gmail.con': 1, 'gmail.net': 1, 'gmail.cm': 1, 'gamil.com': 1, 'gmial.com': 1, 'gmal.com': 1, 'daum.com': 2, 'daum.ne': 2, 'hanmail.com': 3, 'hanmail.ne': 3, 'nate.co': 4, 'nate.con': 4 };
  function mailHelp(i) {
    let box = i.nextElementSibling; if (!box || !box.matches('.mb-chips')) { box = document.createElement('div'); box.className = 'mb-chips'; i.after(box); }
    const v = i.value.trim().toLowerCase(), [id, end] = v.split('@'), list = /[ㄱ-ㆎ가-힣]/.test(v) || !id ? [] : end in SLIP ? [ENDS[SLIP[end]]] : ENDS.filter(e => e.startsWith(end || '') && e !== end).slice(0, 3);
    box.replaceChildren(...(/[ㄱ-ㆎ가-힣]/.test(v) ? ['이메일은 영문으로 적습니다. 키보드의 한/영 글쇠를 눌러 주세요.'] : []), ...(end in SLIP && list.length ? ['혹시 이 주소인가요? '] : []), ...list.map(e => button((end in SLIP ? id : '') + '@' + e, () => { i.value = id + '@' + e; box.hidden = true; i.removeAttribute('aria-invalid'); i.focus(); }, 'mb-chip')));
    box.hidden = !box.childNodes.length;
  }

  /* ---------- 카카오, 네이버, 구글 ---------- */
  const NAME = { mail: '이메일', kakao: '카카오', naver: '네이버', google: '구글' }, SAY = { kakao: '카카오 로그인', naver: '네이버 로그인', google: 'Google 계정으로 로그인' }; // 단추의 글과 모양은 세 회사가 정해 둔 것이다
  const LOGO = {
    kakao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M12 3C6.48 3 2 6.54 2 10.9c0 2.8 1.86 5.27 4.66 6.67l-.95 3.5c-.08.31.27.56.54.38l4.16-2.76c.52.06 1.05.1 1.59.1 5.52 0 10-3.54 10-7.89S17.52 3 12 3z"/></svg>',
    naver: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M15.18 12.56 8.61 3H3.17v18h5.7v-9.56L15.44 21h5.44V3h-5.7z"/></svg>',
    google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M3 6h18v12H3zM3 7l9 6 9-6"/></svg>'
  };
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return v === undefined ? null : false; } };
  /** 지금 켜져 있는 방법. mail은 비밀번호 찾기를 메일로 할 수 있는지다. 네이버처럼 아직 열지 않은 방법은 login?try=naver 로 시험한다 */
  let asked = null; const ways = () => asked = asked || M.call('ways', { try: new URLSearchParams(location.search).get('try') || undefined }).then(w => { store('kk-ways', w.ways); return w; });

  const url64 = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), any = () => url64(crypto.getRandomValues(new Uint8Array(24)));
  /* 다녀올 때 쓸 표: s는 돌아온 것이 내가 보낸 것인지, v는 이 브라우저가 보낸 것인지 확인한다. 누르는 순간에 카카오톡이 바로 열리게 미리 만들어 둔다 */
  const make = async () => { const v = any(); return { s: any(), v, n: url64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))) }; }; let card = null;
  const talk = () => { if (window.Kakao || $('#kakao-sdk')) return; const s = document.createElement('script'); s.id = 'kakao-sdk'; s.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js'; s.integrity = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj'; s.crossOrigin = 'anonymous'; document.head.append(s); }; // 휴대폰에서 카카오톡으로 바로 로그인하는 데 쓴다. 못 읽어도 카카오 로그인 화면으로 갈 수 있다

  /** 로그인하러 보낸다. about은 돌아와서 할 일: next(갈 곳), keep(자동 로그인), link(로그인 방법 더하기) */
  async function go(w, about, say) {
    if (w.way === 'google' && /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps|Threads|; wv\)/i.test(ua)) { // 구글은 앱 안의 화면에서 로그인을 막아 둔다
      if (/KAKAOTALK/i.test(ua)) return location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.origin + '/login');
      if (/Android/i.test(ua)) return location.href = 'intent://' + location.host + '/login#Intent;scheme=https;package=com.android.chrome;end';
      return say('구글은 앱 안의 화면에서 로그인을 막아 둡니다. 사파리를 열고 주소창에 ' + location.host + '/login 을 적어 주세요. 다른 방법은 여기서도 됩니다.');
    }
    const c = await (card = card || make()), back = location.origin + '/login'; card = null;
    if (!store('kk-social', { way: w.way, s: c.s, v: c.v, at: Date.now(), ...about() })) return say('이 브라우저는 로그인을 기억하지 못하게 되어 있습니다. 다른 브라우저에서 열어 주세요.');
    if (w.js && mobile && window.Kakao) try { if (!Kakao.isInitialized()) Kakao.init(w.js); return Kakao.Auth.authorize({ redirectUri: back, state: c.s, nonce: c.n }); } catch { /* 아래 주소로 간다 */ }
    location.href = w.url + '&redirect_uri=' + encodeURIComponent(back) + '&state=' + c.s + '&nonce=' + c.n;
  }
  /** 소셜 단추를 그린다. box 안의 .mb-social을 채우고, 켜진 것이 없으면 box를 숨긴다 */
  function social(box, about, say, only = () => true) {
    const last = store('kk-way'), put = list => {
      const L = (list || []).filter(w => SAY[w.way] && only(w.way)); box.hidden = !L.length; card = card || make(); if (mobile && L.some(w => w.js)) talk();
      $('.mb-social', box).replaceChildren(...L.map(w => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mb-by ' + w.way; b.innerHTML = LOGO[w.way] + '<span>' + SAY[w.way] + '</span>' + (last === w.way ? '<small>최근 로그인</small>' : ''); b.onclick = () => go(w, about, say); return b; }));
    };
    const kept = store('kk-ways'); if (kept) put(kept); else { box.hidden = false; $('.mb-social', box).innerHTML = '<i></i><i></i><i></i>'; } // 처음 온 사람에게는 자리부터 잡아 두어 화면이 밀리지 않게 한다
    return ways().then(w => { if (!kept || JSON.stringify(kept) !== JSON.stringify(w.ways)) put(w.ways); }, () => { if (!kept) box.hidden = true; });
  }
  /** 다녀온 사람: 주소에 붙어 온 글자를 지우고, 보낼 때 적어 둔 것과 맞춰 본다 */
  function back(q) { const k = store('kk-social'); store('kk-social', null); return k && k.s === q.get('state') && Date.now() - k.at < 6e5 ? k : null; }
  /** 로그인하는 방법의 목록. tail은 줄 끝에 붙일 것(끊기 단추) */
  const list = (L, tail) => '<ul class="mb-ways">' + L.map(w => '<li><i class="' + w.way + '">' + LOGO[w.way] + '</i><span><b>' + NAME[w.way] + '</b>' + (w.hint ? '<small>' + esc(w.hint) + '</small>' : '') + '</span>' + (tail ? tail(w) : '') + '</li>').join('') + '</ul>';

  return { $, esc, busy, wrong, button, show, hide, password, email, mobile, NAME, LOGO, store, ways, social, back, list };
})();
