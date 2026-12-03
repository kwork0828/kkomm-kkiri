// 추격 배너: 애굽 병거가 이스라엘 백성을 쫓는 픽셀 그림 (출애굽기 14장 모티브)
// 그림은 글자 지도(스프라이트)로 그려요. 한 글자 = 한 칸, '.' = 빈칸
(function () {
  const PX = 6; // 한 칸 크기
  const PAL = {
    k: '#2A1C14', s: '#D99A6C', w: '#EFE6D2', h: '#5A3A22', b: '#3F6FB5', B: '#2C4F86',
    t: '#8A5A2B', f: '#4A3220', y: '#E0B040', R: '#A8322A', p: '#B8B8B8', W: '#F7F7F7',
    H: '#8B5A2B', m: '#3B2414', x: '#6B4423',
  };

  // 지팡이를 든 나그네 (오른쪽으로 걷는 중)
  const WALK_TOP = [
    '...........t',
    '....wwww...t',
    '...wwwwww..t',
    '...wssks...t',
    '...wssss...t',
    '...whhhh...t',
    '....hhh....t',
    '...bbbbbbsst',
    '..bbbbbbb..t',
    '..bbBbbbb..t',
    '..bbBbbbb..t',
    '..bbBbbbb..t',
  ];
  const WALK_A = WALK_TOP.concat(['...bb..bb..t', '..bb....bb.t', '.ff......ff.', '............']);
  const WALK_B = WALK_TOP.concat(['...bb.bb...t', '...bb.bb...t', '...ff.ff....', '............']);

  // 병거 (군사 + 바퀴)
  const CAR_TOP = [
    '....yyy.......',
    '...yyyyy......',
    '....ssks......',
    '....ssss......',
    '...RRRRRsspppW',
    '...RRRRR......',
    '..yyyyyyyyyy..',
    '..yRRRRRRRRy..',
    '..yRyRRRRyRy..',
    '..yRRRRRRRRy..',
    '..yyyyyyyyyyxx',
  ];
  const CAR_A = CAR_TOP.concat(['...kkkk.......', '..kk.y.k......', '..k.yyyk......', '..kk.y.k......', '...kkkk.......']);
  const CAR_B = CAR_TOP.concat(['...kkkk.......', '..ky..yk......', '..k.yy.k......', '..ky..yk......', '...kkkk.......']);

  // 말
  const HORSE_TOP = [
    '................',
    '...........mm...',
    '..........mHHH..',
    '..........HHHHH.',
    '.........mHHkHHH',
    '.........mHHHHHH',
    '........mHHH.HH.',
    '........mHHH....',
    '.mHHHHHHHHHH....',
    'mmHHHHHHHHHH....',
    'm.HHHHHHHHHH....',
    'm.HHHHHHHHH.....',
  ];
  const HORSE_A = HORSE_TOP.concat(['...H.H...H.H....', '...H..H..H..H...', '..H...H..H...H..', '..k...k..k...k..']);
  const HORSE_B = HORSE_TOP.concat(['...H.H...H.H....', '...H.H...H.H....', '...H.H...H.H....', '...k.k...k.k....']);

  function sprite(rows, ox, oy) {
    let out = '';
    rows.forEach((r, y) => {
      for (let x = 0; x < r.length; x++) {
        const c = PAL[r[x]];
        if (c) out += `<rect x="${ox + x * PX}" y="${oy + y * PX}" width="${PX}" height="${PX}" fill="${c}"/>`;
      }
    });
    return out;
  }
  // 두 장면을 번갈아 보여 주는 애니메이션
  function anim(a, b) { return `<g class="fa">${a}</g><g class="fb">${b}</g>`; }

  // 배경: 해질녘 사막 + 피라미드 + 오른쪽 끝 홍해
  function scene() {
    let s = '';
    const sky = ['#2B1B3D', '#3D2350', '#5A2C5C', '#7E3A5E', '#A8505A', '#D07050', '#E8955A'];
    sky.forEach((c, i) => (s += `<rect x="0" y="${i * 24}" width="1000" height="24" fill="${c}"/>`));
    s += '<rect x="700" y="60" width="48" height="48" fill="#F6C66A"/><rect x="694" y="66" width="60" height="36" fill="#F6C66A"/>';
    // 별
    [[80, 20], [210, 34], [330, 14], [470, 30], [560, 12], [850, 24], [930, 40]].forEach(([x, y]) => (s += `<rect x="${x}" y="${y}" width="4" height="4" fill="#F7E7C0" opacity=".8"/>`));
    // 계단식 피라미드
    function pyr(cx, base, h, c, c2) {
      let o = '';
      for (let i = 0; i < h; i++) {
        const w = (h - i) * 12;
        o += `<rect x="${cx - w / 2}" y="${base - (i + 1) * 8}" width="${w}" height="8" fill="${i % 2 ? c2 : c}"/>`;
      }
      return o;
    }
    s += pyr(170, 168, 9, '#6A3A4A', '#5E3242') + pyr(290, 168, 6, '#6A3A4A', '#5E3242') + pyr(560, 168, 7, '#5E3242', '#55303E');
    // 모래 땅
    s += '<rect x="0" y="168" width="1000" height="24" fill="#C98A52"/><rect x="0" y="192" width="1000" height="68" fill="#A86E40"/>';
    for (let x = 0; x < 1000; x += 40) s += `<rect x="${x + (x % 80 ? 10 : 0)}" y="${178 + (x % 120 ? 0 : 6)}" width="16" height="4" fill="#DDA06A"/>`;
    // 홍해 (오른쪽 끝, 갈라진 바닷길)
    s += '<rect x="900" y="96" width="100" height="164" fill="#2F6FA8"/><rect x="900" y="96" width="100" height="12" fill="#5FA3D8"/>';
    s += '<rect x="936" y="96" width="28" height="164" fill="#D8A36A"/><rect x="930" y="96" width="6" height="164" fill="#8FC6EE"/><rect x="964" y="96" width="6" height="164" fill="#8FC6EE"/>';
    s += '<g class="wave"><rect x="908" y="130" width="14" height="4" fill="#8FC6EE"/><rect x="978" y="160" width="14" height="4" fill="#8FC6EE"/><rect x="910" y="200" width="14" height="4" fill="#8FC6EE"/><rect x="976" y="230" width="14" height="4" fill="#8FC6EE"/></g>';
    return s;
  }

  // view = Game.chaseView 결과, total = 전체 실습 수
  window.renderChase = function (el, view, total) {
    // 나그네는 왼쪽 300px에서 출발해 홍해(오른쪽 끝)까지 걸어가요
    const x0 = 300, span = (860 - x0) / total;
    const groundY = 236;
    const rx = x0 + view.runner * span;
    // 병거는 늘 화면에 보이도록, 거리 1칸 = 50px (최대 4칸까지 표시)
    const gap = Math.max(0, Math.min(4, view.runner - view.chaser));
    const cx = rx - 144 - gap * 50;
    let ticks = '';
    for (let i = 0; i <= total; i++) ticks += `<rect x="${x0 + i * span + 34}" y="${groundY + 6}" width="4" height="10" fill="#7A4A28"/>`;
    const caught = view.chaser >= view.runner && view.runner < total;
    el.innerHTML = `<svg viewBox="0 0 1000 260" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" role="img" aria-label="${view.msg}">
      ${scene()}${ticks}
      <g class="chaser" transform="translate(${cx},${groundY - 96})">
        ${anim(sprite(CAR_A, 0, 0) + sprite(HORSE_A, 78, 0), sprite(CAR_B, 0, 0) + sprite(HORSE_B, 78, 0))}
        <g transform="translate(40,-30)"><rect width="92" height="24" rx="12" fill="#A8322A"/><text x="46" y="17" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">애굽 병거</text></g>
      </g>
      <g class="runner ${caught ? 'shake' : ''}" transform="translate(${rx},${groundY - 96})">
        ${anim(sprite(WALK_A, 0, 0), sprite(WALK_B, 0, 0))}
        <circle cx="36" cy="-16" r="13" fill="#F2C230" stroke="#8A6A10" stroke-width="2"/><text x="36" y="-11" text-anchor="middle" font-size="14" font-weight="800" fill="#4A3A00">${view.runner}</text>
      </g>
    </svg>`;
  };
})();
