/* 하루 한 장 - 삽화 (전부 직접 그린 SVG) */
(function () {
  const C = { line: '#17392A', skin: '#F3CFB2', skin2: '#E9BE9D', green: '#1F6B4A', mint: '#D3E6DA', mint2: '#EAF3ED', blue: '#7DADE0', navy: '#2F5D97', red: '#CC3A2E', white: '#FFFFFF', grey: '#9AA8A0', hair: '#57645D', dark: '#2A3A32', wood: '#D9C3A0', yellow: '#F4D77A' };
  const L = 'stroke="' + C.line + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const rect = (x, y, w, h, f, r = 3, extra = '') => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '" ' + L + ' ' + extra + '/>';
  const path = (d, f = 'none', extra = '') => '<path d="' + d + '" fill="' + f + '" ' + L + ' ' + extra + '/>';
  const circ = (x, y, r, f, extra = '') => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + L + ' ' + extra + '/>';
  const ell = (x, y, rx, ry, f, extra = '') => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + L + ' ' + extra + '/>';
  // 팔다리: 굵은 선 두 겹으로 테두리 있는 막대를 만든다
  const limb = (pts, color, w = 11) => {
    const d = 'M' + pts.map(p => p.join(' ')).join(' L');
    return '<path d="' + d + '" fill="none" stroke="' + C.line + '" stroke-width="' + (w + 5) + '" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"/>';
  };
  const hand = (x, y) => circ(x, y, 6.5, C.skin);

  /* 사람: 발 가운데가 (0,0), 키 약 170 */
  function person(o) {
    const p = Object.assign({ x: 0, y: 0, s: 1, flip: false, top: C.green, bottom: C.dark, hair: C.hair, style: 'short', legs: true, face: 'smile', glasses: false, chef: false, apron: false, hat: null, armL: [[-23, -100], [-34, -76], [-30, -54]], armR: [[23, -100], [34, -76], [30, -54]], armBack: null }, o);
    let g = '';
    if (p.legs) {
      g += limb([[-10, -54], [-11, -8]], p.bottom, 13) + limb([[10, -54], [11, -8]], p.bottom, 13);
      g += path('M-22 0 q0 -9 10 -9 h5 v9z', C.line) + path('M4 0 v-9 h5 q11 0 11 9z', C.line);
    }
    if (p.armBack === 'L') g += limb(p.armL, p.top) + hand(...p.armL[p.armL.length - 1]);
    if (p.armBack === 'R') g += limb(p.armR, p.top) + hand(...p.armR[p.armR.length - 1]);
    // 몸통
    g += path('M-15 -112 Q-27 -110 -28 -96 L-24 -50 Q0 -44 24 -50 L28 -96 Q27 -110 15 -112 Q0 -104 -15 -112Z', p.top);
    if (p.chef) g += path('M0 -107 V-50') + '<circle cx="-7" cy="-90" r="1.9" fill="' + C.line + '"/><circle cx="-7" cy="-76" r="1.9" fill="' + C.line + '"/><circle cx="-7" cy="-62" r="1.9" fill="' + C.line + '"/>';
    if (p.apron) g += path('M-15 -88 H15 L20 -38 Q0 -32 -20 -38Z', p.apron) + path('M-15 -88 L-10 -110 M15 -88 L10 -110');
    // 목, 머리
    g += path('M-6 -118 V-109 Q0 -103 6 -109 V-118Z', C.skin2);
    if (p.style === 'bob') g += path('M-23 -138 Q-24 -165 0 -165 Q24 -165 23 -138 L22 -120 Q16 -114 12 -120 L-12 -120 Q-16 -114 -22 -120Z', p.hair);
    if (p.style === 'wave') g += path('M-20 -124 Q-30 -130 -25 -140 Q-31 -152 -20 -157 Q-15 -169 -2 -166 Q12 -171 19 -159 Q31 -154 25 -141 Q31 -130 20 -124Z', p.hair);
    g += circ(-18.5, -136, 4, C.skin2) + circ(18.5, -136, 4, C.skin2);
    g += circ(0, -138, 18.5, C.skin);
    if (p.style === 'short') g += path('M-19 -139 Q-22 -161 0 -161 Q22 -161 19 -139 Q15 -150 6 -151 Q-8 -150 -13 -150 Q-17 -146 -19 -139Z', p.hair);
    if (p.style === 'thin') g += path('M-19 -136 Q-23 -148 -16 -153 Q-15 -146 -19 -136Z', p.hair) + path('M19 -136 Q23 -148 16 -153 Q15 -146 19 -136Z', p.hair);
    if (p.style === 'bob') g += path('M-19 -140 Q-16 -157 2 -156 Q17 -155 19 -140 Q8 -143 2 -150 Q-6 -142 -19 -140Z', p.hair);
    if (p.style === 'wave') g += path('M-19 -140 Q-19 -157 0 -157 Q19 -157 19 -140 Q13 -150 5 -147 Q-3 -152 -9 -147 Q-16 -148 -19 -140Z', p.hair);
    // 얼굴
    const eye = (x) => '<ellipse cx="' + x + '" cy="-138" rx="2" ry="2.5" fill="' + C.line + '"/>';
    g += eye(-6.5) + eye(6.5);
    const m = { smile: 'M-6 -129 Q0 -123 6 -129', talk: null, puzzled: 'M-5 -127 Q-1 -130 5 -126', flat: 'M-5 -127 H5', grin: null }[p.face];
    if (m) g += '<path d="' + m + '" fill="none" stroke="' + C.line + '" stroke-width="2.2" stroke-linecap="round"/>';
    if (p.face === 'talk') g += '<ellipse cx="0" cy="-127.500" rx="4" ry="3.600" fill="' + C.red + '" stroke="' + C.line + '" stroke-width="1.8"/>';
    if (p.face === 'grin') g += '<path d="M-7 -130 Q0 -120 7 -130Z" fill="#fff" stroke="' + C.line + '" stroke-width="2" stroke-linejoin="round"/>';
    if (p.face === 'puzzled') g += '<path d="M-10 -145 L-4 -144 M4 -147 L10 -149" fill="none" stroke="' + C.line + '" stroke-width="2.2" stroke-linecap="round"/>';
    if (p.glasses) g += '<circle cx="-7" cy="-138" r="6" fill="none" stroke="' + C.line + '" stroke-width="1.8"/><circle cx="7" cy="-138" r="6" fill="none" stroke="' + C.line + '" stroke-width="1.8"/><path d="M-1 -138 H1" stroke="' + C.line + '" stroke-width="1.8"/>';
    if (p.hat === 'chef') g += path('M-15 -152 Q-30 -156 -25 -170 Q-22 -181 -10 -178 Q0 -190 11 -178 Q23 -181 25 -170 Q29 -156 15 -152Z', C.white) + path('M-15 -152 H15 V-145 Q0 -149 -15 -145Z', C.white);
    if (p.hat && p.hat !== 'chef') g += path('M-19 -147 Q-18 -165 0 -165 Q18 -165 19 -147Z', p.hat) + path('M-25 -146 Q0 -153 25 -146 Q24 -142 0 -146 Q-24 -142 -25 -146Z', p.hat);
    if (p.armBack !== 'L') g += limb(p.armL, p.top) + hand(...p.armL[p.armL.length - 1]);
    if (p.armBack !== 'R') g += limb(p.armR, p.top) + hand(...p.armR[p.armR.length - 1]);
    return '<g transform="translate(' + p.x + ' ' + p.y + ') scale(' + (p.flip ? -p.s : p.s) + ' ' + p.s + ')">' + g + '</g>';
  }
  const svg = (w, h, label, body) => '<svg class="scene" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  const steam = (x, y) => '<path d="M' + x + ' ' + y + ' q-7 -9 0 -18 q7 -9 0 -18" fill="none" stroke="' + C.grey + '" stroke-width="3" stroke-linecap="round"/>';
  const page = (x, y, w, h) => rect(x, y, w, h, C.white, 5) + rect(x + 6, y + 7, w - 12, h * 0.16, C.green, 2) + rect(x + 6, y + h * 0.31, w - 12, h * 0.27, C.blue, 2) +
    [0.68, 0.78, 0.88].map((k, i) => '<path d="M' + (x + 8) + ' ' + (y + h * k) + ' H' + (x + w - (i === 2 ? w * 0.4 : 8)) + '" stroke="' + C.grey + '" stroke-width="3.500" stroke-linecap="round"/>').join('');

  const S = {};

  /* 1. 동네 식당 단면도: 이 과정 전체의 비유 그림 */
  S.restaurant = () => {
    let b = '';
    b += rect(0, 0, 960, 430, C.mint2, 0, 'style="stroke:none"');
    b += '<rect x="0" y="392" width="960" height="38" fill="' + C.mint + '"/>';
    // 건물
    b += rect(190, 62, 752, 330, C.white, 4);
    b += path('M176 62 H956 L940 34 H192Z', C.green);
    // 거리: 간판, 문, 자물쇠
    b += path('M74 62 V92 M150 62 V92') + path('M56 62 H190');
    b += rect(44, 90, 136, 50, C.green, 6) + rect(56, 101, 112, 28, C.white, 4) + '<path d="M68 115 H156" stroke="' + C.grey + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="20 9"/>';
    b += rect(118, 186, 74, 206, C.wood, 4) + rect(130, 200, 50, 74, C.blue, 3);
    b += path('M141 318 v-9 a11 11 0 0 1 22 0 v9', 'none', 'style="stroke-width:5"') + rect(134, 317, 36, 30, C.yellow, 4) + circ(152, 329, 3.2, C.line) + path('M152 331 v7');
    b += path('M30 392 V300') + circ(30, 282, 24, C.green) + circ(18, 300, 15, C.green) + circ(43, 300, 15, C.green);
    // 홀: 손님, 탁자, 휴대폰
    b += rect(214, 92, 70, 54, C.mint2, 3) + path('M249 92 V146 M214 119 H284');
    b += person({ x: 300, y: 404, s: 1.18, legs: false, top: C.navy, style: 'wave', hair: '#6B776F', armL: [[-22, -98], [-30, -72], [-9, -70]], armR: [[22, -98], [30, -72], [10, -70]] });
    b += rect(286, 300, 28, 42, C.dark, 5) + rect(290, 305, 20, 30, C.blue, 2);
    b += path('M232 344 H372 V356 H232Z', C.wood) + path('M248 356 V392 M356 356 V392', 'none', 'style="stroke-width:6"');
    b += ell(345, 340, 15, 5, C.white);
    // 홀과 주방 사이 벽, 배식구
    b += rect(478, 62, 18, 330, C.mint, 0) + rect(470, 212, 34, 74, C.white, 2) + path('M458 286 H516 V296 H458Z', C.wood);
    // 종업원과 주문서
    b += person({ x: 418, y: 392, s: 1.12, top: C.white, apron: C.green, style: 'short', hair: C.dark, armR: [[23, -100], [34, -96], [44, -114]], armL: [[-23, -100], [-31, -76], [-25, -54]] });
    b += '<g transform="rotate(8 476 254)">' + rect(461, 232, 27, 38, C.white, 2) + '<path d="M467 242 H482 M467 250 H482 M467 258 H476" stroke="' + C.red + '" stroke-width="3" stroke-linecap="round"/></g>';
    // 주방
    b += path('M520 112 H760') + path('M548 112 V130 M590 112 V126 M632 112 V130') + circ(548, 141, 11, C.grey) + rect(582, 126, 16, 26, C.grey, 4) + ell(632, 141, 9, 11, C.grey);
    b += person({ x: 690, y: 404, s: 1.18, legs: false, top: C.white, chef: true, hat: 'chef', style: 'short', hair: C.dark, face: 'grin', flip: true, armR: [[23, -100], [44, -92], [58, -70]], armL: [[-23, -100], [-30, -78], [-24, -58]] });
    b += rect(536, 322, 216, 70, C.grey, 4) + rect(552, 342, 56, 40, C.white, 3) + circ(640, 338, 5, C.white) + circ(664, 338, 5, C.white) + circ(688, 338, 5, C.white);
    b += path('M560 284 H632 V316 Q632 322 626 322 H566 Q560 322 560 316Z', C.red) + path('M552 290 H560 M632 290 H640', 'none', 'style="stroke-width:5"') + steam(582, 276) + steam(608, 272);
    // 창고: 냉장고, 장부
    b += rect(768, 62, 14, 330, C.mint, 0);
    b += rect(798, 176, 66, 216, C.blue, 6) + path('M798 252 H864') + path('M808 214 V236 M808 266 V300', 'none', 'style="stroke-width:5"');
    b += path('M876 268 H934 V278 H876Z', C.wood) + '<g>' + rect(886, 214, 38, 54, C.red, 3) + path('M894 214 V268') + rect(900, 226, 17, 11, C.white, 1) + '</g>';
    return svg(960, 430, '동네 식당을 옆에서 자른 그림. 왼쪽부터 간판과 자물쇠가 있는 문, 손님이 앉은 홀, 주문서를 든 종업원, 요리사가 있는 주방, 냉장고와 장부가 있는 창고', b);
  };

  /* 2. 노트북에서 나온 요리사 */
  S.cook = () => {
    let b = rect(0, 0, 640, 330, C.mint2, 0, 'style="stroke:none"');
    b += person({ x: 150, y: 350, s: 1.36, legs: false, top: C.navy, style: 'thin', hair: '#8D9A92', glasses: true, face: 'talk', armR: [[23, -98], [42, -84], [54, -106]], armL: [[-23, -98], [-32, -74], [-20, -52]] });
    b += path('M232 92 q0 -26 34 -26 h64 q34 0 34 26 v14 q0 26 -34 26 h-66 l-26 18 l7 -20 q-13 -6 -13 -24z', C.white) + '<path d="M260 92 H338 M260 108 H318" stroke="' + C.navy + '" stroke-width="6" stroke-linecap="round"/>';
    b += path('M372 268 L392 150 H590 L570 268Z', C.dark) + path('M384 258 L401 160 H579 L562 258Z', C.mint);
    b += '<clipPath id="lap"><path d="M384 258 L394 200 L396 0 H640 L562 258Z"/></clipPath><g clip-path="url(#lap)">' + person({ x: 482, y: 344, s: 1.3, legs: false, top: C.white, chef: true, hat: 'chef', style: 'short', hair: C.dark, face: 'grin', armL: [[-23, -98], [-44, -90], [-58, -98]], armR: [[23, -98], [34, -76], [26, -56]] }) + '</g>';
    b += ell(398, 214, 38, 9, C.white) + page(374, 138, 48, 72);
    b += path('M348 268 H594 L604 282 H338Z', C.grey);
    b += path('M30 282 H624 V298 H30Z', C.wood) + path('M60 298 V330 M594 298 V330', 'none', 'style="stroke-width:8"');
    return svg(640, 330, '한 사람이 노트북에 말하자, 화면에서 나온 요리사가 접시에 웹페이지를 담아 내놓는다', b);
  };

  /* 3. 진열장 모형 음식 */
  S.model = () => {
    let b = rect(0, 0, 640, 330, C.mint2, 0, 'style="stroke:none"');
    b += rect(206, 56, 228, 232, C.white, 4) + rect(206, 236, 228, 52, C.wood, 3) + path('M196 56 H444 L434 30 H206Z', C.green);
    b += path('M268 176 H372 Q368 230 344 236 H296 Q272 230 268 176Z', C.red) + ell(320, 176, 52, 13, C.yellow);
    b += '<path d="M300 172 V116 M310 174 V112 M320 175 V110 M330 174 V113 M340 172 V117" stroke="' + C.yellow + '" stroke-width="7" stroke-linecap="round"/><path d="M296 172 V118 M344 172 V118" stroke="' + C.line + '" stroke-width="1.6" opacity=".35"/>';
    b += path('M286 118 L372 90 M286 109 L366 80', 'none', 'style="stroke-width:5"');
    b += '<path d="M222 74 L258 74 M222 84 L240 84" stroke="' + C.blue + '" stroke-width="5" stroke-linecap="round" opacity=".7"/>';
    b += person({ x: 116, y: 312, s: 1.24, top: C.white, chef: true, hat: 'chef', style: 'short', hair: C.dark, face: 'grin', armR: [[23, -100], [48, -94], [74, -104]], armL: [[-23, -100], [-35, -78], [-22, -60]] });
    b += person({ x: 522, y: 312, s: 1.24, top: C.navy, style: 'bob', hair: '#6B776F', face: 'puzzled', armL: [[-23, -100], [-48, -92], [-70, -104]], armR: [[23, -100], [35, -78], [28, -56]] });
    b += '<circle cx="386" cy="190" r="28" fill="#ffffff" fill-opacity=".45" ' + L + '/>' + path('M413 188 L434 184', 'none', 'style="stroke-width:9"');
    b += '<path d="M372 182 q6 -10 16 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
    b += path('M0 312 H640');
    return svg(640, 330, '요리사가 진열장의 모형 국수를 자랑하고, 사장님은 돋보기로 진짜인지 살펴본다', b);
  };

  /* 4. 두루뭉술한 주문 */
  S.vague = () => {
    let b = rect(0, 0, 640, 330, C.mint2, 0, 'style="stroke:none"');
    const bubble = (x, y, r) => circ(x, y, r, C.white);
    b += person({ x: 160, y: 330, s: 1.28, legs: false, top: C.navy, style: 'thin', hair: '#8D9A92', face: 'talk', armR: [[23, -100], [42, -104], [50, -128]], armL: [[-23, -100], [-32, -76], [-20, -54]] });
    b += path('M64 262 H262 V276 H64Z', C.wood) + path('M84 276 V330 M242 276 V330', 'none', 'style="stroke-width:7"');
    b += path('M218 66 q0 -22 26 -22 h40 q26 0 26 22 v10 q0 22 -26 22 h-42 l-20 15 l5 -17 q-9 -5 -9 -20z', C.white) + '<path d="M240 72 q8 -10 16 0 t16 0 t16 0" fill="none" stroke="' + C.navy + '" stroke-width="5" stroke-linecap="round"/>';
    b += person({ x: 372, y: 316, s: 1.26, top: C.white, chef: true, hat: 'chef', style: 'short', hair: C.dark, face: 'puzzled', armR: [[23, -100], [42, -118], [21, -142]], armL: [[-23, -100], [-34, -76], [-28, -56]] });
    b += circ(420, 96, 5, C.white) + circ(436, 86, 7, C.white);
    b += bubble(486, 66, 42) + bubble(572, 128, 42) + bubble(490, 190, 42);
    // 찌개
    b += path('M462 62 H510 V76 Q508 86 498 86 H474 Q464 86 462 76Z', C.dark) + ell(486, 62, 24, 6, C.red) + steam(480, 54) + steam(493, 54);
    // 케이크
    b += path('M549 130 H595 V152 H549Z', C.white) + path('M549 130 q6 9 11.500 0 q6 9 11.500 0 q6 9 11.500 0 q6 9 11.500 0', C.red) + path('M572 130 V114') + '<ellipse cx="572" cy="109" rx="3.500" ry="5.500" fill="' + C.yellow + '" ' + L + '/>';
    // 생선
    b += path('M462 192 Q482 172 508 190 L520 180 V204 L508 194 Q482 212 462 192Z', C.blue) + circ(474, 190, 2, C.line);
    b += path('M0 316 H640');
    return svg(640, 330, '손님이 두루뭉술하게 주문하자 요리사가 찌개, 케이크, 생선구이를 떠올리며 머리를 긁적인다', b);
  };

  /* 5. 맛보고 한 가지만 고치기 */
  S.taste = () => {
    let b = rect(0, 0, 640, 330, C.mint2, 0, 'style="stroke:none"');
    b += person({ x: 170, y: 336, s: 1.3, legs: false, top: C.navy, style: 'wave', hair: '#6B776F', face: 'flat', armL: [[-23, -100], [-36, -108], [-13, -119]], armR: [[23, -100], [48, -92], [74, -84]] });
    b += path('M150 180 L122 176', 'none', 'style="stroke-width:4"');
    b += person({ x: 482, y: 336, s: 1.3, legs: false, top: C.white, chef: true, hat: 'chef', style: 'short', hair: C.dark, face: 'smile', armL: [[-23, -100], [-52, -88], [-83, -78]], armR: [[23, -100], [34, -76], [26, -56]] });
    b += path('M30 262 H610 V280 H30Z', C.wood) + path('M60 280 V330 M580 280 V330', 'none', 'style="stroke-width:8"');
    const jar = (x, c, on) => (on ? '<circle cx="' + x + '" cy="230" r="48" fill="' + C.yellow + '" opacity=".55"/>' : '') + rect(x - 16, 214, 32, 48, C.white, 5) + rect(x - 16, 232, 32, 30, c, 4) + rect(x - 13, 204, 26, 11, C.grey, 3);
    b += jar(326, C.white, true) + jar(560, C.red) + jar(598, C.green);
    b += path('M62 236 H122 Q120 260 104 262 H80 Q64 260 62 236Z', C.red) + ell(92, 236, 30, 7, C.yellow) + steam(84, 226) + steam(102, 224);
    return svg(640, 330, '사장님이 국을 맛보고 소금통 하나만 가리키고, 요리사는 그 통만 집는다', b);
  };

  /* 6. 산행 모임이 안내장을 본다 */
  S.hikers = () => {
    let b = rect(0, 0, 640, 330, C.mint2, 0, 'style="stroke:none"');
    b += path('M-20 250 L110 92 L200 196 L300 60 L430 210 L520 120 L660 260 V340 H-20Z', C.mint) + path('M272 98 L300 60 L332 97 L316 92 L302 104 L288 92Z', C.white);
    const tree = (x, y, c, s = 1) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + path('M0 0 V-34', 'none', 'style="stroke-width:7"') + circ(0, -56, 26, c) + circ(-17, -42, 16, c) + circ(17, -42, 16, c) + '</g>';
    b += tree(52, 300, C.red, 1.15) + tree(590, 300, C.yellow, 1.2) + tree(530, 292, C.red, .8);
    b += '<rect x="0" y="296" width="640" height="34" fill="' + C.wood + '"/>' + path('M0 296 H640');
    b += person({ x: 170, y: 312, s: 1.12, top: C.green, style: 'thin', hair: '#8D9A92', glasses: true, armR: [[23, -100], [35, -80], [46, -70]] });
    b += person({ x: 470, y: 312, s: 1.12, top: C.blue, style: 'bob', hair: C.hair, hat: C.red, armL: [[-23, -100], [-35, -80], [-46, -70]] });
    b += person({ x: 246, y: 316, s: 1.14, top: C.yellow, style: 'wave', hair: '#6B776F', face: 'grin', armR: [[23, -100], [33, -78], [28, -56]] });
    b += person({ x: 396, y: 316, s: 1.14, top: C.white, style: 'short', hair: '#7C8981', hat: C.green, face: 'smile', armL: [[-23, -100], [-33, -78], [-28, -56]] });
    b += person({ x: 321, y: 320, s: 1.2, top: C.red, style: 'bob', hair: '#6B776F', face: 'grin', armL: [[-23, -100], [-32, -74], [-10, -72]], armR: [[23, -100], [32, -74], [10, -72]] });
    b += rect(304, 204, 34, 54, C.dark, 6) + page(308, 210, 26, 42);
    return svg(640, 330, '가을 산에서 산행 모임 회원들이 휴대폰 속 안내장을 함께 보며 웃는다', b);
  };

  window.SCENES = S;
  /* 다른 삽화 파일(js/scenes/*.js)도 같은 붓과 물감을 쓴다 */
  window.DRAW = { C, L, rect, path, circ, ell, limb, hand, person, svg, steam, page };
})();
