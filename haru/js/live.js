/* 하루 한 장 - 눌러 보는 부품
   켜고 끄기(mix), 손잡이(knob), 코드 고치기(play), 실행(run). 화면 결과는 막힌 상자(iframe)와 따로 떨어진 일꾼(Worker) 안에서만 돈다. */
(function () {
  const { esc, md, icon } = UI, $ = (q, r) => r.querySelector(q), $$ = (q, r) => [...r.querySelectorAll(q)];
  const NAME = { html: '뼈대 (HTML)', css: '옷 (CSS)', js: '움직임 (자바스크립트)' };
  const BASE = 'body{margin:0;padding:14px 16px;font:18px/1.6 "Pretendard","Malgun Gothic","Apple SD Gothic Neo",sans-serif;color:#15231B;background:#fff;word-break:keep-all}h1,h2,h3,p,ul{margin-top:0;margin-bottom:.6em}button,input{font:inherit;padding:6px 14px}';
  const HOOK = '<script>addEventListener("error",function(e){parent.postMessage({hj:"err",m:e.message,l:e.lineno},"*")})<\/script>';
  const safe = s => String(s || '').replace(/<\/(script|style)/gi, '<\\/$1');
  function page(html, css, js) { // 화면 한 장. line은 움직임 코드가 시작되는 줄 번호
    const a = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>' + BASE + '</style><style>' + safe(css) + '</style>' + (js ? HOOK : '') + '</head><body>' + (html || '');
    return { line: a.split('\n').length, doc: a + (js ? '<script>' + safe(js) + '<\/script>' : '') + '</body></html>' };
  }
  const frame = (h, t) => '<iframe title="' + t + '" sandbox="allow-scripts" style="height:' + (h || 220) + 'px"></iframe>';
  const tries = a => a && a.length ? '<ul class="lv-try">' + a.map(t => '<li>' + icon('right') + '<span>' + md(t) + '</span></li>').join('') + '</ul>' : '';
  const codeBox = t => '<pre class="codeview">' + esc(t) + '</pre>';
  const rowsOf = t => Math.min(16, Math.max(3, String(t).split('\n').length + 1));

  /* 오류 문구를 우리말로 한 줄 풀어 준다. 원래 문구도 그대로 보여 준다. */
  function hint(m) {
    let r;
    if ((r = /(\S+) is not defined/.exec(m))) return '"' + r[1] + '"라는 이름표를 찾지 못했다는 뜻입니다. 철자가 같은지 보세요.';
    if ((r = /(\S+) is not a function/.exec(m))) return '"' + r[1] + '"는 부를 수 있는 함수가 아니라는 뜻입니다. 이름이 맞는지 보세요.';
    if (/Cannot (read|set) propert/.test(m)) return '비어 있는 것에서 무언가를 꺼내려 했다는 뜻입니다.';
    if (/Unexpected end/.test(m)) return '괄호나 따옴표가 덜 닫혔다는 뜻입니다. 짝을 세어 보세요.';
    if (/Unexpected|Invalid or unexpected|missing \)/.test(m)) return '글자나 기호가 있을 자리가 아닌 곳에 있다는 뜻입니다. 괄호, 따옴표, 쉼표를 보세요.';
    if (/Assignment to constant/.test(m)) return 'const로 붙인 이름표는 바꿀 수 없다는 뜻입니다. let으로 적으면 바꿀 수 있습니다.';
    if (/has already been declared/.test(m)) return '같은 이름표를 두 번 만들었다는 뜻입니다.';
    if (/before initialization/.test(m)) return '이름표를 붙이기 전에 먼저 불렀다는 뜻입니다. 줄의 차례를 보세요.';
    return '';
  }
  const errHtml = (m, l) => { m = String(m).replace(/^Uncaught /, ''); const h = hint(m); return '<b>빨간 글씨가 나왔습니다' + (l > 0 ? ' (' + l + '째 줄)' : '') + '</b><code>' + esc(m) + '</code>' + (h ? '<span>' + esc(h) + '</span>' : ''); };

  const H = {
    mix(el, b) {
      const m = b.mix, on = { html: true, css: false, js: false };
      el.innerHTML = '<div class="lv-bar"><b>재료를 켜고 꺼 보세요</b><span class="chips">' + ['html', 'css', 'js'].map(k => '<button type="button" class="chip" data-k="' + k + '" aria-pressed="' + on[k] + '">' + NAME[k] + '</button>').join('') + '</span></div>' + frame(m.h, '켜 놓은 재료로 만든 화면') + '<p class="lv-msg" aria-live="polite"></p><details class="lv-more"><summary>세 가지 코드 보기</summary>' + ['html', 'css', 'js'].map(k => '<h4>' + NAME[k] + '</h4>' + codeBox(m[k] || '')).join('') + '</details>';
      const draw = () => { $('iframe', el).srcdoc = page(on.html ? m.html : '', on.css ? m.css : '', on.html && on.js ? m.js : '').doc; $('.lv-msg', el).textContent = !on.html ? '뼈대를 빼면 아무것도 남지 않습니다. 옷과 움직임은 뼈대가 있어야 붙습니다.' : on.css && on.js ? '세 가지가 모두 모였습니다. 단추도 눌러 보세요.' : on.css ? '옷만 입은 화면입니다. 단추를 눌러도 아직 아무 일도 없습니다.' : on.js ? '모양은 밋밋해도 단추는 움직입니다.' : '뼈대만 있는 화면입니다. 글과 단추는 있지만 꾸밈이 없습니다.'; };
      $$('.chip', el).forEach(c => c.addEventListener('click', () => { const k = c.dataset.k; on[k] = !on[k]; c.setAttribute('aria-pressed', on[k]); draw(); })); draw();
    },
    knob(el, b) {
      const n = b.knob, v = {}; n.k.forEach(o => { v[o.id] = o.v; });
      const fill = (t, f) => t.replace(/\{(\w+)\}/g, (m, id) => id in v ? f(v[id]) : m);
      el.innerHTML = '<div class="lv-knobs">' + n.k.map(o => '<label><span>' + md(o.l) + '<output class="num"></output></span><input type="range" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.v + '" data-k="' + o.id + '"></label>').join('') + '</div>' + (n.html ? '<div class="lv-screen"><div class="lv-shadow" style="height:' + (n.h || 200) + 'px"></div></div>' : '') + (n.css ? '<pre class="codeview lv-css"></pre>' : '') + (n.out ? '<dl class="lv-sum">' + n.out.map(o => '<div><dt>' + md(o.l) + '</dt><dd class="num" aria-live="polite"></dd></div>').join('') + '</dl>' : '') + tries(n.try);
      const holder = $('.lv-shadow', el), root = holder && holder.attachShadow({ mode: 'open' });
      const draw = () => {
        n.k.forEach((o, i) => { $$('output', el)[i].textContent = Number(v[o.id]).toLocaleString('ko-KR') + (o.u || ''); });
        if (root) root.innerHTML = '<style>' + BASE.replace(/body\{/, '.body{min-height:100%;box-sizing:border-box;') + fill(n.css || '', String).replace(/(^|[\s,}])body(?=[\s,{.:])/g, '$1.body') + '</style><div class="body">' + fill(n.html, String) + '</div>';
        if (n.css) $('.lv-css', el).innerHTML = esc(n.css).replace(/\{(\w+)\}/g, (m, id) => id in v ? '<mark>' + v[id] + '</mark>' : m);
        if (n.out) n.out.forEach((o, i) => { const r = o.f(v); $$('.lv-sum dd', el)[i].textContent = (typeof r === 'number' ? (Math.round(r * 10) / 10).toLocaleString('ko-KR') : r) + (o.u || ''); });
      };
      $$('input[type=range]', el).forEach(i => i.addEventListener('input', () => { v[i.dataset.k] = +i.value; draw(); })); draw();
    },
    play(el, b) {
      const p = b.play, key = p.edit || 'css', first = p[key] || ''; let t = 0;
      el.innerHTML = '<p class="lv-t">' + icon('wand') + '<span>' + md(p.t || '') + '</span></p><div class="lv-two"><div class="lv-code"><div class="lv-bar"><b>' + NAME[key] + '</b><button type="button" class="btn small" data-r="1">처음으로</button></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="고치는 칸: ' + NAME[key] + '" rows="' + rowsOf(first) + '"></textarea></div><div class="lv-screen"><div class="lv-bar"><b>손님 화면</b></div>' + frame(p.h, '고친 코드의 화면') + '</div></div><p class="lv-msg" aria-live="polite"></p>' + tries(p.try) + (key !== 'html' && p.html ? '<details class="lv-more"><summary>함께 쓰인 뼈대 보기</summary>' + codeBox(p.html) + '</details>' : '');
      const a = $('textarea', el), msg = $('.lv-msg', el), f = $('iframe', el); a.value = first; let line = 0;
      const draw = () => { const c = { html: p.html, css: p.css, js: p.js }; c[key] = a.value; const d = page(c.html, c.css, c.js); line = d.line; msg.className = 'lv-msg'; msg.textContent = ''; f.srcdoc = d.doc; if (p.ok && a.value !== first && new RegExp(p.ok).test(a.value)) { msg.className = 'lv-msg yes'; msg.innerHTML = md(p.okt || '바뀌었습니다. 화면과 견주어 보세요.'); } };
      el._err = d => { msg.className = 'lv-msg bad'; msg.innerHTML = errHtml(d.m, key === 'js' ? d.l - line + 1 : 0); };
      a.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, key === 'js' ? 700 : 250); });
      $('[data-r]', el).addEventListener('click', () => { a.value = first; draw(); a.focus(); }); draw();
    },
    run(el, b) {
      const r = b.run; let w = null, t = 0;
      el.innerHTML = '<p class="lv-t">' + icon('wand') + '<span>' + md(r.t || '고쳐 보고 실행을 눌러 보세요.') + '</span></p><div class="lv-code"><div class="lv-bar"><b>코드</b><button type="button" class="btn small" data-r="1">처음으로</button></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="고치는 칸: 코드" rows="' + rowsOf(r.code) + '"></textarea></div><p class="lv-go"><button type="button" class="btn main" data-go="1">' + icon('play') + '실행</button></p><div class="lv-res" aria-live="polite"><b>결과</b><pre>실행을 누르면 여기에 나옵니다.</pre><p class="lv-msg"></p></div>' + tries(r.try);
      const a = $('textarea', el), out = $('pre', el), msg = $('.lv-msg', el); a.value = r.code;
      const stop = () => { clearTimeout(t); if (w) { w.terminate(); w = null; } };
      const bad = h => { msg.className = 'lv-msg bad'; msg.innerHTML = h; };
      const go = () => {
        stop(); const got = []; out.textContent = ''; msg.className = 'lv-msg'; msg.textContent = '';
        const head = 'const __f=v=>typeof v==="string"?v:typeof v==="number"||v===undefined||v===null||typeof v==="boolean"?String(v):typeof v==="function"?"함수":JSON.stringify(v);const show=(...a)=>postMessage({o:a.map(__f).join(" ")});const console={log:show,info:show,warn:show,error:show};';
        const url = URL.createObjectURL(new Blob([head + '\n' + a.value + '\n;postMessage({end:1})'], { type: 'text/javascript' }));
        try { w = new Worker(url); } catch (e) { return bad('<b>이 브라우저에서는 실행할 수 없습니다.</b><span>크롬이나 엣지에서 열어 주세요.</span>'); }
        w.onmessage = e => { if (e.data.end) { stop(); if (!got.length) out.textContent = '(화면에 찍은 것이 없습니다)'; return; } if (got.length < 200) { got.push(e.data.o); out.textContent = got.join('\n'); } };
        w.onerror = e => { e.preventDefault(); stop(); bad(errHtml(e.message, e.lineno - 1)); };
        t = setTimeout(() => { stop(); bad('<b>2초가 지나도 끝나지 않아 멈췄습니다.</b><span>끝나는 조건이 없는 되풀이일 수 있습니다.</span>'); }, 2000);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      };
      $('[data-go]', el).addEventListener('click', go);
      a.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } });
      $('[data-r]', el).addEventListener('click', () => { stop(); a.value = r.code; out.textContent = '실행을 누르면 여기에 나옵니다.'; msg.textContent = ''; msg.className = 'lv-msg'; a.focus(); });
    }
  };
  addEventListener('message', e => { if (!e.data || e.data.hj !== 'err') return; const f = $$('.lv iframe', document).find(i => i.contentWindow === e.source), el = f && f.closest('.lv'); if (el && el._err) el._err(e.data); });
  UI.mount = root => $$('[data-live]', root).forEach(el => { if (el._on) return; el._on = true; H[el.dataset.live](el, UI.reg[+el.dataset.reg]); });
})();
