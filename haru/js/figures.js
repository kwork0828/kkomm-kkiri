/* 하루 한 장 - 글과 도식을 화면으로 바꾸는 부품 */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // **굵게**  ==형광펜==  [[낱말]]  [글](주소)  역따옴표 = 코드
  const md = s => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/==([^=]+)==/g, '<mark>$1</mark>')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '<button type="button" class="term" data-a="term" data-w="$1">$2</button>')
    .replace(/\[\[([^\]]+)\]\]/g, '<button type="button" class="term" data-a="term" data-w="$1">$1</button>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const plain = s => String(s || '').replace(/\*\*|==|`/g, '').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  const P = {
    today: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3', list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.500 12h.01M4.500 18h.01', note: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', book: 'M12 6.500C10 5 7 4.500 4 4.500v14c3 0 6 .5 8 2 2-1.500 5-2 8-2v-14c-3 0-6 .5-8 2zM12 6.500v14', gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v3M12 18v3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M3 12h3M18 12h3M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100',
    check: 'M4 12.500l5 5L20 6.500', x: 'M6 6l12 12M18 6L6 18', talk: 'M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', redo: 'M20 11a8 8 0 10-2.300 6M20 5v6h-6', undo: 'M4 11a8 8 0 112.300 6M4 5v6h6', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', save: 'M12 4v11M7 11l5 5 5-5M4 20h16', up: 'M12 20V8M7 12l5-5 5 5M4 4h16', right: 'M5 12h14M13 6l6 6-6 6', left: 'M19 12H5M11 6l-6 6 6 6', play: 'M7 4.500v15l12-7.500z', stop: 'M6 6h12v12H6z', phone: 'M7 3h10v18H7zM11 18h2', pc: 'M3 5h18v11H3zM9 20h6M12 16v4', open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', wand: 'M5 19L16 8M14 4v4M12 6h4M19 11v4M17 13h4', help: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.500 9.500a2.500 2.500 0 114 2c-1 .7-1.500 1.200-1.500 2.500M12 17h.01', warn: 'M12 4l9 16H3zM12 10v4M12 17h.01', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3', cloud: 'M7 18a4 4 0 01-.5-8A6 6 0 0118 9.500 4.500 4.500 0 0117.500 18z', sign: 'M4 5h16v7H4zM12 12v8M8 20h8', pot: 'M5 10h14v7a3 3 0 01-3 3H8a3 3 0 01-3-3zM3 10h18M9 6V4M12 6V3M15 6V4', ledger: 'M6 4h12v16H6zM9 4v16M12 9h3M12 13h3', slip: 'M7 3h10v18l-2.500-2-2.500 2-2.500-2L7 21zM10 8h4M10 12h4', clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2', send: 'M4 12l16-8-6 16-3-7z', print: 'M7 9V4h10v5M5 9h14v8h-3M8 14h8v6H8zM5 17h3', people: 'M8 11a3 3 0 100-6 3 3 0 000 6zM2.500 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M16.500 11a2.500 2.500 0 100-5M16 14c3 0 5.500 2 5.500 5', star: 'M12 4l2.400 5.200 5.600.6-4.200 3.800 1.200 5.600L12 16.300 7 19.200l1.200-5.600L4 9.800l5.600-.6z', file: 'M6 3h8l4 4v14H6zM14 3v4h4', folder: 'M3 6h7l2 2h9v11H3z', key: 'M8 8a4 4 0 100 8 4 4 0 000-8zM12 12h9M18 12v4M15 12v3', video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3z'
  };
  const icon = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (P[n] || P.today) + '"/></svg>';

  const cap = b => (b.cap || b.src) ? '<figcaption>' + (b.cap ? md(b.cap) : '') + (b.src ? '<span class="src">' + md(b.src) + '</span>' : '') + '</figcaption>' : '';
  const fig = (b, inner, cls) => '<figure class="fig ' + (b.wide ? 'wide ' : '') + (cls || '') + '">' + inner + cap(b) + '</figure>';
  const box = s => '<div class="fig-in">' + s + '</div>';
  const barRows = rows => '<ul class="bars">' + rows.map(r => '<li class="' + (r.hi ? 'hi' : '') + '"><span>' + md(r.t) + '</span><div class="b"><i style="--w:' + Math.max(2, r.v / (r.max || 100) * 100) + '%"></i></div><strong class="num">' + esc(r.show || r.v) + '</strong></li>').join('') + '</ul>';

  /* 눌러 보는 부품은 내용을 여기에 적어 두고 번호로 찾는다. 화면을 바꿀 때마다 비운다. */
  const REG = [];
  const reg = o => REG.push(o) - 1;
  const live = (b, k) => fig(b, '<div class="lv" data-live="' + k + '" data-reg="' + reg(b) + '"></div>', 'live');

  /* 꺾은선 그래프. 빈 곳(null)은 잇지 않는다. */
  const TONE = { green: 'var(--green)', red: 'var(--red)', blue: 'var(--blue)', grey: '#93A89C' };
  function lineChart(d) {
    const say = d.ys.map(y => plain(y.t) + ' ' + y.v.map((v, i) => d.x[i] + ' ' + (v == null ? '없음' : d.num === false ? '' : v)).join(', ')).join('. ');
    const draw = (W, H, fit, cls) => {
    const L = d.num === false ? 26 : 54, R = 20, T = 20, B = 44, n = d.x.length, all = d.ys.flatMap(s => s.v.filter(v => v != null)), min = d.min || 0, max = d.max || Math.ceil(Math.max(...all) * 1.15);
    const X = i => L + (W - L - R) * (n < 2 ? .5 : i / (n - 1)), Y = v => T + (H - T - B) * (1 - (v - min) / (max - min)), f = v => v.toFixed(1);
    let s = [0, .25, .5, .75, 1].map(k => { const v = min + (max - min) * k; return '<path d="M' + L + ' ' + f(Y(v)) + 'H' + (W - R) + '" stroke="var(--line-2)" stroke-width="1.5"/>' + (d.num === false ? '' : '<text x="' + (L - 9) + '" y="' + f(Y(v) + 6) + '" text-anchor="end">' + Math.round(v).toLocaleString('ko-KR') + '</text>'); }).join('');
    const every = Math.ceil(n / fit);
    s += d.x.map((t, i) => i % every ? '' : '<text x="' + f(X(i)) + '" y="' + (H - 13) + '" text-anchor="' + (i === 0 && n > 1 ? 'start' : i === n - 1 && n > 1 ? 'end' : 'middle') + '">' + esc(t) + '</text>').join('');
    d.ys.forEach((y, k) => {
      const c = TONE[y.c] || (y.hi ? TONE.green : k ? '#93A89C' : TONE.blue); let p = '', on = false;
      y.v.forEach((v, i) => { if (v == null) { on = false; return; } p += (on ? 'L' : 'M') + f(X(i)) + ' ' + f(Y(v)); on = true; });
      s += '<path d="' + p + '" fill="none" stroke="' + c + '" stroke-width="' + (y.hi ? 5 : 3.5) + '" stroke-linejoin="round" stroke-linecap="round"' + (y.dash ? ' stroke-dasharray="3 10"' : '') + '/>' + (n <= 14 ? y.v.map((v, i) => v == null ? '' : '<circle cx="' + f(X(i)) + '" cy="' + f(Y(v)) + '" r="' + (y.hi ? 6 : 4.5) + '" fill="var(--paper)" stroke="' + c + '" stroke-width="3"/>').join('') : '');
    });
    (d.marks || []).forEach((m, i) => { const y = d.ys.find(q => q.hi) || d.ys[0], v = y.v[m.i] == null ? max : y.v[m.i], top = Y(v) - 24 < 14 ? Y(v) + 26 : Y(v) - 24; s += '<circle cx="' + f(X(m.i)) + '" cy="' + f(top) + '" r="13" fill="var(--red)"/><text x="' + f(X(m.i)) + '" y="' + f(top + 6) + '" text-anchor="middle" style="fill:var(--paper);font-weight:800">' + (i + 1) + '</text>'; });
    return '<svg class="' + cls + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(say) + '">' + s + '</svg>'; };
    return '<div class="linec">' + (d.y ? '<p class="yl">' + md(d.y) + '</p>' : '') + draw(560, 300, 7, 'pc') + draw(340, 270, 4, 'ph') + '<ul class="lg">' + d.ys.map((y, k) => '<li><i style="background:' + (TONE[y.c] || (y.hi ? TONE.green : k ? '#93A89C' : TONE.blue)) + '"></i>' + md(y.t) + '</li>').join('') + '</ul>' + (d.marks ? '<ol class="mk">' + d.marks.map((m, i) => '<li><i>' + (i + 1) + '</i><span>' + md(m.t) + '</span></li>').join('') + '</ol>' : '') + '</div>';
  }

  const PINS = [
    { x: 11.7, y: 13.500, t: '간판과 주소', d: '인터넷 주소(도메인). 손님이 가게를 찾아오게 합니다.' },
    { x: 15.900, y: 66, t: '문단속', d: '보안. 아무나 주방이나 장부에 못 들어가게 합니다.' },
    { x: 31.200, y: 33, t: '손님 자리', d: '내 눈에 보이는 화면. 휴대폰이나 컴퓨터입니다.' },
    { x: 43.500, y: 40, t: '종업원과 주문서', d: '화면과 주방 사이를 오가는 심부름꾼. 주문서가 "요청"입니다.' },
    { x: 64.500, y: 50, t: '주방', d: '서버. 손님 눈에는 안 보이지만 음식을 만드는 곳입니다.' },
    { x: 93.500, y: 38, t: '장부와 냉장고', d: '데이터베이스. 단골 이름, 예약, 재료를 적어 두고 보관합니다.' }
  ];

  const B = {
    p: b => '<p data-say>' + md(b.p) + '</p>',
    h: b => '<h2 data-say>' + md(b.h) + '</h2>',
    ul: b => '<ul class="dash">' + b.ul.map(x => '<li data-say>' + md(x) + '</li>').join('') + '</ul>',
    tip: b => '<div class="tip" data-say><b>' + md(b.t || '알아 두기') + '</b>' + md(b.tip) + '</div>',
    warn: b => '<div class="tip warn" data-say><b>' + md(b.t || '조심하기') + '</b>' + md(b.warn) + '</div>',
    scene: b => fig(b, window.SCENES[b.scene](), ''),
    flow: b => fig(b, box('<ol class="flow">' + b.flow.map(x => '<li>' + icon(x.i) + '<b>' + md(x.t) + '</b><span>' + md(x.d) + '</span></li>').join('') + '</ol>' + (b.loop ? '<div class="loopback"><span>' + md(b.loop) + '</span></div>' : '')), ''),
    vs: b => fig(b, '<div class="vs">' + b.vs.map(c => '<div class="' + (c.good ? 'good' : '') + '"><h3>' + md(c.t) + '</h3><ul>' + c.items.map(x => '<li>' + icon(c.good ? 'check' : (c.ic || 'x')) + '<span>' + md(x) + '</span></li>').join('') + '</ul></div>').join('') + '</div>'),
    map: b => { // 식당 전체 그림 + 번호
      const list = PINS.map((p, i) => Object.assign({}, p, (b.pins || [])[i] || {}));
      return fig(Object.assign({ wide: true }, b), '<div data-pins><div class="pinbox">' + window.SCENES.restaurant() + list.map((p, i) => '<button type="button" class="pin" style="left:' + p.x + '%;top:' + p.y + '%" data-a="pin" data-i="' + i + '" aria-pressed="false" aria-label="' + (i + 1) + '번 ' + esc(p.t) + '">' + (i + 1) + '</button>').join('') + '</div><div class="pins">' + list.map((p, i) => '<button type="button" data-a="pin" data-i="' + i + '" aria-pressed="false" data-say><i>' + (i + 1) + '</i><b>' + md(p.t) + '</b><span>' + md(p.d) + '</span></button>').join('') + '</div></div>');
    },
    trip: b => fig(Object.assign({ wide: true }, b), '<div class="trip" data-trip="0" data-steps="' + esc(JSON.stringify(b.trip)) + '"><div class="pinbox">' + window.SCENES.restaurant() + '<svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline class="all" points="' + b.trip.map(s => s.x + ',' + s.y).join(' ') + '"/><polyline class="gone" points="' + b.trip[0].x + ',' + b.trip[0].y + '"/></svg><div class="slip" style="left:' + b.trip[0].x + '%;top:' + b.trip[0].y + '%">' + esc(b.trip[0].s) + '</div></div><div class="now" aria-live="polite"><i>1<small>/ ' + b.trip.length + '</small></i><div><b>' + md(b.trip[0].t) + '</b><p>' + md(b.trip[0].d) + '</p></div><div class="row"><button type="button" class="btn small" data-a="trip" data-d="-1" disabled>이전 칸</button><button type="button" class="btn small main" data-a="trip" data-d="1">다음 칸</button></div></div></div>'),
    bars: b => fig(b, box(barRows(b.bars))),
    light: b => fig(b, box('<ul class="light">' + b.light.map(x => '<li class="' + x.c + '"><i>' + icon({ go: 'check', check: 'eye', stop: 'x' }[x.c]) + '</i><div data-say><b>' + md(x.t) + '</b><span>' + md(x.d) + '</span></div></li>').join('') + '</ul>')),
    slip: b => fig(b, box('<div class="slipform"><h3>' + md(b.t || '주문서') + '</h3><dl>' + b.slip.map((r, i) => '<div><dt>' + (i + 1) + '. ' + md(r.t) + '<small>' + md(r.s || '') + '</small></dt><dd>' + md(r.eg) + '</dd></div>').join('') + '</dl></div>')),
    anat: b => fig(b, '<p class="anat">' + b.anat.map(x => x.k ? '<span class="k' + x.k + '">' + md(x.t) + '<sup>' + esc(x.l) + '</sup></span> ' : md(x.t) + ' ').join('') + '</p>'),
    nextw: b => fig(b, box('<div class="next-w" data-next="' + esc(JSON.stringify(b.nextw)) + '"><p class="lead">' + md(b.nextw.lead) + ' <span class="blank">?</span></p><div class="opts">' + b.nextw.opts.map((o, i) => '<button type="button" class="chip" data-a="nextw" data-i="' + i + '" aria-pressed="false">' + esc(o.w) + '</button>').join('') + '</div><div class="res" aria-live="polite"></div></div>')),
    spot: b => { const s = b.spot; return fig(b, '<div class="spot ' + (s.code ? 'cd' : '') + '" data-reg="' + reg(b) + '">' + (s.order ? '<p><b>' + md(s.h1 || '내가 한 주문') + '</b></p><div class="say-box" style="margin:.4rem 0 1rem">' + md(s.order) + '</div>' : '') + '<p><b>' + md(s.h2 || 'AI가 만든 안내장') + '</b> <span class="muted">' + md(s.ask || '내가 말하지 않은 줄을 눌러 보세요.') + ' (' + s.parts.filter(x => x.bad).length + '개)</span></p><div class="poster">' + s.parts.map((p, i) => '<button type="button" data-a="spot" data-i="' + i + '"><span>' + (s.code ? esc(p.t) : md(p.t)) + '</span></button>').join('') + '</div></div>'); },
    chat: b => fig(b, box('<ul class="chat">' + b.chat.map(m => '<li class="' + m.w + '" data-say><small>' + (m.w === 'me' ? '나' : 'AI') + '</small>' + md(m.t) + '</li>').join('') + '</ul>')),
    table: b => fig(b, '<div class="scroll"><table class="tbl n' + b.table.head.length + '" role="table"><thead role="rowgroup"><tr role="row">' + b.table.head.map(x => '<th scope="col" role="columnheader">' + md(x) + '</th>').join('') + '</tr></thead><tbody role="rowgroup">' + b.table.rows.map(r => '<tr role="row">' + r.map((x, i) => '<td role="cell" data-h="' + esc(plain(b.table.head[i])) + '">' + (i ? '<div>' + md(x) + '</div>' : md(x)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'),
    rewrite: b => fig(b, box('<ul class="rewrite">' + b.rewrite.map(r => '<li><div class="bad">' + md(r.bad) + '</div><div class="slot"><button type="button" class="btn small" style="margin-top:.5rem" data-a="rewrite" data-g="' + esc(r.good) + '">내가 먼저 바꿔 말해 보고, 눌러서 비교하기</button></div></li>').join('') + '</ul>')),
    ticks: b => '<div class="ticks" data-ticks="' + esc(b.id || 't') + '">' + b.ticks.map((x, i) => '<label><input type="checkbox" data-a="tick" data-i="' + i + '"><span>' + md(x) + '</span></label>').join('') + '</div>',
    code: b => fig(b, '<div class="codeview" role="img" aria-label="코드 예시">' + b.code.map(l => '<div class="' + (l.n ? 'hl' : '') + '">' + esc(l.c || ' ') + (l.n ? '<i>' + l.n + '</i>' : '') + '</div>').join('') + '</div>' + (b.notes ? '<ol class="pins" style="grid-template-columns:1fr">' + b.notes.map((n, i) => '<li style="display:grid;grid-template-columns:1.9rem 1fr;gap:.6rem"><i>' + (i + 1) + '</i><span style="color:inherit">' + md(n) + '</span></li>').join('') + '</ol>' : '')),
    line: b => fig(b, box(lineChart(b.line))),
    stack: b => fig(b, box('<ol class="stack">' + b.stack.map(x => '<li class="' + (x.c || '') + '"><div data-say><b>' + md(x.t) + '</b>' + (x.s ? '<span>' + md(x.s) + '</span>' : '') + '</div>' + (x.tag ? '<em>' + md(x.tag) + '</em>' : '') + '</li>').join('') + '</ol>')),
    quad: b => { const q = b.quad, cell = i => { const c = q.c[i] || {}; return '<div class="cl ' + (c.c || '') + '"><b>' + md(c.t || '') + '</b>' + (c.s ? '<span>' + md(c.s) + '</span>' : '') + '</div>'; }; return fig(b, box('<div class="quad"><i></i><b class="ax">' + md(q.x[0]) + '</b><b class="ax">' + md(q.x[1]) + '</b><b class="ax y">' + md(q.y[0]) + '</b>' + cell(0) + cell(1) + '<b class="ax y">' + md(q.y[1]) + '</b>' + cell(2) + cell(3) + '</div>')); },
    tree: b => fig(b, box('<ul class="tree">' + b.tree.map(x => '<li class="' + (x.hi ? 'hi' : '') + '" style="--d:' + (x.d || 0) + '"><span class="nm">' + icon(x.k === 'dir' ? 'folder' : 'file') + '<b>' + esc(x.n) + '</b></span>' + (x.s ? '<span class="ds">' + md(x.s) + '</span>' : '') + '</li>').join('') + '</ul>')),
    time: b => fig(b, box('<ol class="time">' + b.time.map(x => '<li class="' + (x.k || 'ok') + '"><i>' + (x.k === 'todo' ? '' : icon({ ok: 'check', bad: 'x', now: 'star' }[x.k || 'ok'])) + '</i><div data-say><b>' + md(x.t) + '</b>' + (x.s ? '<span>' + md(x.s) + '</span>' : '') + '</div></li>').join('') + '</ol>')),
    pair: b => { const any = b.pair.some(p => p.good); return fig(b, '<div class="pairs">' + b.pair.map(p => '<div class="' + (p.good ? 'good' : '') + '"><h3>' + (any ? icon(p.good ? 'check' : 'x') : '') + '<span>' + md(p.t) + '</span></h3><div class="in">' + p.html + '</div></div>').join('') + '</div>'); },
    pick: b => fig(b, box('<div class="pick" data-reg="' + reg(b) + '"><p class="ask-q" data-say>' + md(b.pick.q) + '</p><div class="opts">' + b.pick.opts.map((o, i) => '<button type="button" class="chip" data-a="pick" data-i="' + i + '" aria-pressed="false">' + md(o.t) + '</button>').join('') + '</div><div class="res" aria-live="polite"></div></div>')),
    flip: b => fig(b, '<ul class="flip">' + b.flip.map(c => '<li><button type="button" data-a="flip" aria-expanded="false" class="' + (c.c || '') + '"><span class="f">' + md(c.f) + '</span><span class="b" hidden>' + md(c.b) + '</span><small>생각해 보고 누르기</small></button></li>').join('') + '</ul>'),
    mix: b => live(b, 'mix'), knob: b => live(b, 'knob'), play: b => live(b, 'play'), run: b => live(b, 'run'),
    win: b => fig(b, '<div class="win"><div class="bar"><i></i><i></i><i></i><span>' + md(b.win.url) + '</span>' + (b.win.urln ? '<b class="ptr">' + b.win.urln + '</b>' : '') + '</div><div class="in">' + b.win.html + '</div></div>')
  };
  const block = b => { for (const k of Object.keys(B)) if (k in b) return B[k](b); return ''; };
  const blocks = list => (list || []).map(block).join('');
  const sayText = b => { const k = Object.keys(b)[0]; return ['p', 'h', 'tip', 'warn'].includes(k) ? plain(b[k]) : ''; };

  let sid = 0;
  const stamp = (cls) => { const id = 'st' + (++sid); return '<span class="stamp ' + (cls || '') + '" role="img" aria-label="참 잘했어요 도장"><svg viewBox="0 0 120 120"><defs><path id="' + id + '" d="M60 60 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0"/></defs><g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="55" stroke-width="4.500"/><circle cx="60" cy="60" r="33" stroke-width="2"/></g><g fill="currentColor" font-family="Maru Buri, Nanum Myeongjo, serif" font-weight="700"><text font-size="12.500" letter-spacing="1.500"><textPath href="#' + id + '" startOffset="2%">하루 한 장 바이브코딩</textPath><textPath href="#' + id + '" startOffset="57%">오늘도 한 걸음</textPath></text><text x="60" y="57" font-size="19" text-anchor="middle">참 잘</text><text x="60" y="78" font-size="19" text-anchor="middle">했어요</text></g></svg></span>'; };

  window.UI = { esc, md, plain, icon, block, blocks, barRows, stamp, sayText, kinds: Object.keys(B), reg: REG, clear: () => { REG.length = 0; }, mount: () => {} };
})();
