/* 표지와 파트 그림 */
(function () {
  const { C, L, rect, path, circ, ell, limb, hand, person, svg, steam, page } = window.DRAW, S = window.SCENES;
  const text = (x, y, t, o = {}) => '<text x="' + x + '" y="' + y + '" font-family="Pretendard, Malgun Gothic, sans-serif" font-weight="800" font-size="' + (o.size || 24) + '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || C.line) + '">' + t + '</text>';

  /* ---------- 되풀이해 쓰는 도우미 ---------- */
  const bg = (c = C.mint2, w = 640, h = 330) => rect(0, 0, w, h, c, 0, 'style="stroke:none"');
  const thick = (d, w = 5, c = C.line) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const turn = (deg, x, y, g) => '<g transform="rotate(' + deg + ' ' + x + ' ' + y + ')">' + g + '</g>';
  // 등장인물
  const KIM = { top: C.navy, style: 'wave', hair: '#6B776F' };
  const CHEF = { top: C.white, chef: true, hat: 'chef', style: 'short', hair: C.dark };
  const MAN = { top: C.navy, style: 'thin', hair: '#8D9A92', glasses: true };
  const STAFF = { top: C.white, apron: C.green, style: 'short', hair: C.dark };
  // 손이 갈 자리(그림 전체 기준)를 주면 팔꿈치를 셈한다. 셋째 값이 'up'이면 팔꿈치를 위로 든다
  const elbow = (o, k, t) => {
    const hx = (t[0] - o.x) / o.s, hy = (t[1] - o.y) / o.s, ax = 23 * k, ay = -100;
    const dx = hx - ax, dy = hy - ay, d = Math.hypot(dx, dy) || 1, u = Math.max(26.5, d * 0.515), h = Math.sqrt(u * u - d * d / 4);
    const c = [1, -1].map(m => [ax + dx / 2 - m * h * dy / d, ay + dy / 2 + m * h * dx / d]);
    const score = p => t[2] === 'up' ? -p[1] : p[1] + k * p[0] * 0.9;
    const e = score(c[0]) > score(c[1]) ? c[0] : c[1];
    return [[ax, ay], e.map(v => Math.round(v * 10) / 10), [Math.round(hx * 10) / 10, Math.round(hy * 10) / 10]];
  };
  // 사람: L, R은 화면 왼손과 오른손이 닿을 자리
  const who = (o) => {
    const q = Object.assign({}, o);
    if (o.L) q.armL = elbow(o, -1, o.L);
    if (o.R) q.armR = elbow(o, 1, o.R);
    return person(q);
  };
  // 탁자나 물건 위로 팔만 한 번 더 그린다
  const arm = (o, side) => {
    const a = elbow(o, side === 'L' ? -1 : 1, o[side]);
    return '<g transform="translate(' + o.x + ' ' + o.y + ') scale(' + o.s + ')">' + limb(a, o.top) + hand(...a[2]) + '</g>';
  };
  // 탁자: 왼쪽, 오른쪽, 윗면 높이, 바닥 높이
  const table = (x1, x2, y, f) => path('M' + (x1 + 22) + ' ' + (y + 14) + ' V' + f + ' M' + (x2 - 22) + ' ' + (y + 14) + ' V' + f, 'none', 'style="stroke-width:8"') + rect(x1, y, x2 - x1, 15, C.wood, 2);

  const pot = (x, y, w, h) => path('M' + x + ' ' + (y - h) + ' H' + (x + w) + ' V' + (y - 7) + ' Q' + (x + w) + ' ' + y + ' ' + (x + w - 7) + ' ' + y + ' H' + (x + 7) + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - 7) + 'Z', C.red) + thick('M' + (x - 10) + ' ' + (y - h + 13) + ' H' + x + ' M' + (x + w) + ' ' + (y - h + 13) + ' H' + (x + w + 10), 6);
  // 차양: 줄무늬 천
  const awning = (x, y, w, h, n) => {
    const k = w / n; let g = '';
    for (let i = 0; i < n; i++) g += path('M' + (x + i * k) + ' ' + y + ' h' + k + ' v' + h + ' a' + k / 2 + ' ' + k / 2.6 + ' 0 0 1 ' + -k + ' 0Z', i % 2 ? C.white : C.green);
    return g;
  };
  const checks = (x, y, w, h, n) => {
    let g = rect(x, y, w, h, C.white, 5) + rect(x + w / 2 - 17, y - 8, 34, 15, C.grey, 4);
    for (let i = 0; i < n; i++) { const yy = y + 30 + i * (h - 56) / (n - 1); g += thick('M' + (x + 13) + ' ' + yy + ' l6 7 l11 -14', 5.5, C.green) + thick('M' + (x + 45) + ' ' + yy + ' H' + (x + w - 14), 5.5, C.grey); }
    return g;
  };

  /* 표지: 책상 앞 김영희와 AI 요리사. 왼쪽 3분의 1은 글 자리로 비워 둔다 */
  S.cover = () => {
    let b = bg(C.mint2, 960, 420);
    // 창밖의 작은 가게
    b += '<g transform="translate(-10 0)">' + rect(528, 34, 156, 160, C.blue, 4) + path('M529 166 H683 V193 H529Z', C.mint);
    b += rect(562, 104, 88, 76, C.white, 2) + rect(575, 134, 26, 46, C.wood, 2) + rect(612, 136, 28, 24, C.yellow, 2) + awning(555, 96, 102, 16, 6) + rect(570, 60, 72, 34, C.yellow, 4) + text(606, 86, '가게', { size: 24 });
    b += '<rect x="528" y="34" width="156" height="160" rx="4" fill="none" stroke="' + C.white + '" stroke-width="9"/><rect x="523" y="29" width="166" height="170" rx="6" fill="none" ' + L + '/>' + rect(514, 196, 184, 12, C.wood, 2) + '</g>';
    // 사람
    const kim = { ...KIM, x: 442, y: 410, s: 1.65, legs: false, face: 'smile', L: [386, 330], R: [524, 330] };
    const chef = { ...CHEF, x: 838, y: 410, s: 1.65, legs: false, face: 'grin', L: [742, 272], R: [872, 322] };
    b += who(kim) + who(chef);
    // 책상
    b += path('M356 386 V420 M912 386 V420', 'none', 'style="stroke-width:10"');
    b += path('M356 318 H914 L940 372 H328Z', C.wood) + rect(328, 372, 612, 16, C.wood, 2);
    // 노트북
    b += '<g transform="translate(-10 0)">' + rect(543, 218, 124, 104, C.dark, 6) + rect(551, 226, 108, 88, C.white, 2) + rect(558, 233, 94, 14, C.green, 2) + rect(558, 254, 44, 32, C.blue, 2) + thick('M612 260 H650 M612 272 H642 M560 300 H650', 5, C.grey);
    b += path('M540 320 H670 L684 342 H526Z', C.grey) + thick('M556 330 H654', 4, C.white) + '</g>';
    // 하루 한 장과 빨간 색연필
    b += '<g transform="translate(356 335) skewX(-14)">' + rect(0, 0, 154, 33, C.white, 2) + text(97, 25, '하루 한 장', { size: 23 }) + '</g>';
    b += '<path d="M364 298 L392 351" stroke="' + C.line + '" stroke-width="12" stroke-linecap="round"/><path d="M364 298 L389 345" stroke="' + C.red + '" stroke-width="7" stroke-linecap="round"/>';
    b += arm(kim, 'L') + arm(kim, 'R');
    // 접시에 담은 웹페이지
    b += ell(722, 264, 56, 12, C.white) + page(688, 162, 68, 100);
    return svg(960, 420, '책상에서 김영희가 노트북을 보고, 옆에서 요리사가 접시에 완성된 웹페이지를 담아 내민다', b);
  };

  /* 1부 문 열기 */
  S.part1 = () => {
    let b = bg(C.mint2, 960, 300);
    b += '<rect x="0" y="284" width="960" height="16" fill="' + C.mint + '"/>' + path('M0 284 H960');
    b += path('M112 284 V214', 'none', 'style="stroke-width:9"') + circ(112, 168, 40, C.green) + circ(84, 196, 24, C.green) + circ(140, 196, 24, C.green);
    // 가게
    b += rect(222, 66, 440, 218, C.white, 3);
    b += rect(246, 130, 104, 88, C.blue, 3) + path('M298 130 V218') + rect(240, 218, 116, 10, C.wood, 2);
    b += rect(560, 130, 84, 88, C.blue, 3) + rect(554, 218, 96, 10, C.wood, 2) + path('M584 218 l-5 -22 h28 l-5 22z', C.red) + circ(593, 184, 14, C.green);
    b += rect(424, 96, 116, 188, C.yellow, 2);
    const kim = { ...KIM, x: 482, y: 284, s: 1.12, face: 'grin', L: [396, 188], R: [548, 128] };
    b += awning(212, 58, 460, 24, 10);
    b += rect(352, 8, 180, 50, C.yellow, 6) + text(442, 44, '우리 가게', { size: 32 });
    b += who(kim);
    b += path('M424 96 L384 104 V296 L424 284Z', C.wood) + path('M414 116 L394 120 V176 L414 174Z', C.blue) + circ(394, 206, 4.5, C.yellow) + arm(kim, 'L');
    b += who({ ...MAN, top: C.green, x: 742, y: 290, s: 1.18, face: 'smile', L: [690, 130] });
    b += who({ x: 862, y: 290, s: 1.18, top: C.red, style: 'bob', hair: C.hair, face: 'grin', R: [890, 218] });
    b += path('M880 220 q10 -22 20 0', 'none', 'style="stroke-width:4"') + path('M868 220 H912 L916 262 H864Z', C.yellow);
    return svg(960, 300, '김영희가 가게 문을 활짝 열고 찾아온 손님 두 사람을 반긴다', b);
  };

  /* 2부 주방 들여다보기 */
  S.part2 = () => {
    let b = bg(C.mint2, 960, 300);
    b += '<rect x="0" y="222" width="960" height="66" fill="' + C.mint + '"/>' + path('M0 288 H960');
    b += '<g transform="translate(-78 0)">' + rect(318, 26, 566, 184, C.white, 4) + rect(332, 40, 538, 170, C.yellow, 2);
    // 매달린 조리 도구
    b += path('M770 60 H856') + path('M786 60 V108 M812 60 V100 M840 60 V108') + circ(786, 120, 13, C.grey) + rect(803, 98, 18, 32, C.grey, 4) + ell(840, 121, 10, 14, C.grey);
    const chef = { ...CHEF, x: 594, y: 272, s: 1.18, legs: false, face: 'grin', L: [503, 128], R: [668, 158] };
    b += who(chef);
    b += pot(436, 206, 96, 48) + ell(484, 158, 48, 9, C.yellow) + steam(462, 142);
    b += turn(-14, 503, 128, ell(490, 134, 46, 8, C.grey)) + arm(chef, 'L');
    // 펼친 장부
    b += rect(658, 94, 104, 82, C.red, 4) + path('M664 100 Q690 94 710 103 Q730 94 756 100 V168 Q730 162 710 170 Q690 162 664 168Z', C.white) + path('M710 103 V170');
    b += thick('M674 116 H699 M674 131 H699 M674 146 H699 M721 116 H746 M721 131 H746 M721 146 H738', 4.5, C.grey) + arm(chef, 'R');
    b += path('M306 208 H896 V224 H306Z', C.wood);
    const kim = { ...KIM, x: 276, y: 288, s: 1.25, face: 'grin', R: [346, 206] };
    b += turn(5, 276, 288, who(kim)) + '</g>';
    return svg(960, 300, '김영희가 배식구 너머 주방을 들여다보고, 요리사가 냄비 속과 펼친 장부를 보여 준다', b);
  };

  /* 3부 안심하고 맡기기 */
  S.part3 = () => {
    let b = bg(C.mint2, 960, 300);
    b += '<rect x="0" y="284" width="960" height="16" fill="' + C.mint + '"/>' + path('M0 284 H960');
    b += checks(70, 44, 112, 146, 4);
    // 뒤에서 일하는 두 사람
    const st = { ...STAFF, x: 552, y: 276, s: 1.12, legs: false, face: 'smile', L: [512, 190], R: [592, 190] };
    const chef = { ...CHEF, x: 770, y: 276, s: 1.12, legs: false, face: 'smile', R: [826, 140], L: [738, 206] };
    b += who(st) + who(chef);
    b += rect(450, 216, 460, 68, C.white, 2) + rect(438, 204, 484, 14, C.wood, 2);
    b += path('M524 186 Q552 146 580 186Z', C.yellow) + ell(552, 188, 46, 8, C.white) + arm(st, 'L') + arm(st, 'R');
    b += pot(812, 204, 84, 40) + ell(854, 164, 42, 7, C.yellow) + thick('M846 162 L828 120', 6) + arm(chef, 'R') + steam(874, 152);
    // 김영희
    const kim = { ...KIM, x: 304, y: 292, s: 1.42, face: 'smile', R: [366, 172] };
    b += who(kim);
    b += path('M366 146 H402 Q402 172 390 176 H378 Q366 172 366 146Z', C.white) + path('M366 153 q-12 1 -9 10 q3 6 13 4') + ell(384, 146, 18, 5, C.red) + steam(384, 134) + arm(kim, 'R');
    // 허리의 열쇠 꾸러미
    const k = (d) => turn(d, 344, 226, circ(344, 247, 10, C.yellow) + circ(344, 247, 3.5, C.white) + rect(340, 257, 8, 28, C.yellow, 1) + rect(348, 267, 8, 6, C.yellow, 1) + rect(348, 277, 8, 6, C.yellow, 1));
    b += k(20) + k(-20) + '<circle cx="344" cy="226" r="12" fill="none" stroke="' + C.line + '" stroke-width="9"/><circle cx="344" cy="226" r="12" fill="none" stroke="' + C.white + '" stroke-width="4"/>';
    return svg(960, 300, '허리에 열쇠를 찬 김영희가 차를 마시고, 뒤에서 직원과 요리사가 일한다', b);
  };
})();
