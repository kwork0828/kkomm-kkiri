/* academy.js · 강의 목록, 강의 상세, 내 강의 (무료 30일 챌린지와 유료 12주 과정)
   강의 자료와 과정 이름, 가격은 academy-data.js에 있습니다. 진도는 이 브라우저에만 저장합니다. */
(() => {
  'use strict';
  const data = window.ACADEMY_DATA, page = document.body.dataset.page, $ = id => document.getElementById(id);
  const C = data.course, STORE = 'dream-academy-v1';

  /* 저장: 무료는 free-1, 유료 12주 과정은 haru-1. 예전 유료 과정(paid-1) 기록과 섞이지 않게 이름을 나누었다. */
  const read = () => { try { return JSON.parse(localStorage.getItem(STORE)) || { done: {} }; } catch { return { done: {} }; } };
  let state = read();
  if (!state.done || typeof state.done !== 'object') state = { done: {} };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); return true; } catch { return false; } };
  try { // 옛 7일 챌린지에서 끝낸 날을 한 번만 옮겨 온다
    const old = JSON.parse(localStorage.getItem('green-ai-7day-v1'));
    if (old && !state.imported) { for (let i = 1; i <= 7; i++) if (old.done?.[i]) state.done['free-' + i] = true; state.imported = true; save(); }
  } catch {}

  const key = (t, n) => (t === 'paid' ? 'haru' : t) + '-' + n;
  const url = (t, n) => 'lesson.html?' + (t === 'paid' ? 'track=paid&' : '') + 'day=' + n;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const freeCount = () => data.free.filter(x => state.done[key('free', x.day)]).length;
  const dayOf = n => (n - 1) % 6 + 1;                                  // 그 주의 몇째 장인지. 여섯째 장은 주간 작품
  const isOpen = (t, n) => t !== 'paid' || n <= C.open;                // 유료는 앞의 두 장만 맛보기로 연다
  const none = '<p class="academy-card">검색 결과가 없습니다. 다른 단어로 검색해 보세요.</p>';

  /* 강의 목록 */
  const FREE = [[1, 7, 'AI 활용 기본기'], [8, 14, '회의와 문서 실습'], [15, 21, '자료 조사와 검증'], [22, 30, '반복 업무와 완주 프로젝트']];
  const row = (t, x, no, tag) => '<li><a class="lesson-row" href="' + url(t, x.day) + '"><span class="day">' + no + '</span><span><b>' + esc(x.title) + '</b><small>' + (t === 'paid' && dayOf(x.day) === 6 ? '주간 작품' : '결과물') + ' · ' + esc(x.result) + '</small></span>' + (tag ? '<span class="tag">' + tag + '</span>' : '<span></span>') + '</a></li>';

  const freeList = shown => FREE.map(([a, b, title], i) => {
    const list = shown.filter(x => x.day >= a && x.day <= b);
    return list.length ? '<section class="course-section"><h2><span>0' + (i + 1) + '</span> ' + title + '</h2><ul>' + list.map(x => row('free', x, 'DAY ' + String(x.day).padStart(2, '0'), state.done[key('free', x.day)] ? '완료' : '바로 실습')).join('') + '</ul></section>' : '';
  }).join('');

  const paidList = (shown, searching) => data.parts.map(p => {
    const weeks = data.weeks.filter(w => w.part === p.part && shown.some(x => x.week === w.week));
    return weeks.length ? '<section class="course-section"><h2><span>' + p.part + '부</span> ' + esc(p.title) + ' <small class="wk-span">' + p.span + '</small></h2>' + weeks.map(w =>
      '<details class="wk"' + (searching || w.week === 1 ? ' open' : '') + '><summary><span class="wk-no">' + w.week + '주</span><span><b>' + esc(w.title) + '</b><small>' + esc(w.learn) + '</small></span></summary><ul>'
      + shown.filter(x => x.week === w.week).map(x => row('paid', x, w.week + '-' + dayOf(x.day), state.done[key('paid', x.day)] ? '완료' : isOpen('paid', x.day) ? '무료로 보기' : '')).join('') + '</ul></details>').join('') + '</section>' : '';
  }).join('');

  function catalog(t) {
    const input = $('lesson-search'), week = Object.fromEntries((data.weeks || []).map(w => [w.week, w]));
    const chips = t === 'free' ? ['보고서', '회의', '검증', '프롬프트'] : ['안내장', '홈페이지', '방명록', '로그인', 'AI 비서'];
    const textOf = x => { const w = t === 'paid' ? week[x.week] : {}; return [x.title, x.q, x.goal, x.task, x.check, x.result, w.title, w.learn, w.make].join(' ').toLowerCase(); };
    $('chips').innerHTML = chips.map(x => '<button type="button" class="chip" aria-pressed="false">' + x + '</button>').join('');
    function draw() {
      const text = input.value.trim().toLowerCase(), words = text.split(/\s+/).filter(Boolean);
      const shown = data[t].filter(x => words.every(w => textOf(x).includes(w)));
      $('count').textContent = t === 'free' ? shown.length + ' / ' + data.free.length + '강 · ' + freeCount() + '일 완료' : shown.length + ' / ' + data.paid.length + '장';
      for (const b of $('chips').children) b.setAttribute('aria-pressed', String(b.textContent.toLowerCase() === text));
      $('catalog').innerHTML = shown.length ? (t === 'free' ? freeList(shown) : paidList(shown, words.length > 0)) : none;
    }
    input.addEventListener('input', draw);
    $('chips').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') { input.value = input.value === e.target.textContent ? '' : e.target.textContent; draw(); } });
    draw();
  }

  /* 내 강의 */
  function room() {
    const n = freeCount(), next = data.free.find(x => !state.done[key('free', x.day)]);
    const last = state.last, lt = last && { free: 'free', haru: 'paid' }[last.track], recent = lt && data[lt].find(x => x.day === last.day);
    $('room').innerHTML = '<div class="room-grid"><section class="academy-card"><span class="tag">무료 · 30일 챌린지</span><h2>' + n + ' / 30일 완료</h2><progress max="30" value="' + n + '" aria-label="무료 과정 진도"></progress><a class="btn dark" href="' + (next ? url('free', next.day) : 'free-course.html') + '">' + (next ? 'DAY ' + next.day + ' ' + (n ? '이어서 하기' : '시작하기') : '강의 다시 보기') + ' →</a></section>'
      + '<section class="academy-card"><span class="tag">최근 본 강의</span><h2>' + esc(recent?.title || '아직 본 강의가 없어요') + '</h2><a class="text-link" href="' + (recent ? url(lt, last.day) : 'free-course.html') + '">' + (recent ? '최근 강의 열기' : '무료 강의 둘러보기') + ' →</a></section></div>'
      + '<section class="academy-card enrollment"><span class="tag">' + esc(C.badge) + '</span><h2>' + esc(C.name) + '</h2><p>' + esc(C.size) + ' · ' + esc(C.lead) + '<br>' + esc(C.price) + '</p><a class="text-link" href="paid-course.html">수강 신청 안내 보기 →</a><p class="small">이미 신청하셨다면 <a href="' + esc(C.room) + '">수강생 교실</a>에서 이어서 공부하세요. 이름, 전화번호, 숫자 네 자리로 들어갑니다.</p></section>';
  }

  /* 강의 상세 */
  function video(t, n) {
    const v = window.ACADEMY_VIDEOS?.[t + '-' + n];
    return '<section class="academy-card"><h2>영상으로 따라 하기</h2>' + (typeof v === 'string' && /^[A-Za-z0-9_-]{11}$/.test(v)
      ? '<div class="lesson-video"><iframe loading="lazy" title="이 강의 따라 하기 영상" src="https://www.youtube-nocookie.com/embed/' + v + '" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><a href="https://www.youtube.com/watch?v=' + v + '">유튜브에서 영상 열기</a></div>'
      : '<p>영상은 준비 중입니다. 지금은 위 실습 미션을 먼저 따라 해보세요.</p>') + '</section>';
  }
  function lesson() {
    const q = new URLSearchParams(location.search), t = q.get('track') === 'paid' ? 'paid' : 'free', n = Number(q.get('day') || 1);
    const x = data[t].find(x => x.day === n), list = t + '-course.html', open = isOpen(t, n), cp = data.checkpoints?.[key(t, n)];
    if (!x) { $('lesson').innerHTML = '<div class="academy-card">해당 강의가 없습니다. <a href="' + list + '">강의 목록으로</a></div>'; return; }
    $('page-title').textContent = x.title; document.title = x.title + ' | 꿈끼리AI';
    if (t === 'paid') { // 유료는 머리글에 과정 이름과 오늘의 질문을 보여 준다
      document.querySelector('.academy-kicker').textContent = C.name + ' · ' + x.week + '주 ' + dayOf(n) + '일차';
      $('page-title').nextElementSibling.textContent = x.q;
    }
    if (open) { state.last = { track: t === 'paid' ? 'haru' : 'free', day: n }; save(); }
    const tag = t === 'free' ? '무료 · DAY ' + n : '유료 · ' + x.week + '주 ' + dayOf(n) + '일차 · ' + (open ? '무료 미리보기' : '커리큘럼');
    const locked = '<p>이 장의 글과 그림, 실습은 수강생에게 열립니다. 어떤 과정인지 먼저 보고 싶다면 <a href="' + url('paid', 1) + '">첫 장을 무료로 해 보세요</a>. 신청은 <a href="paid-course.html#plans">유료 과정 안내</a>에서 할 수 있습니다.</p>';
    const mission = '<h2>실습 미션</h2><p>' + esc(x.task) + '</p><h2>완료 체크</h2><p>' + esc(x.check) + '</p><p>가상 자료나 사용이 승인된 자료로 실습하세요.</p><button id="mark" class="btn dark" type="button"></button><p id="mark-status" role="status"></p>';
    const more = t === 'paid' && open ? '<section class="academy-card"><h2>수강하면 이 장에서 더 하는 것</h2><p>눌러 보는 그림이 든 읽을거리, 확인 문제 세 개, 내 설명에 빨간 색연필로 답해 주는 AI 코치 검사가 이어집니다.</p><a class="text-link" href="paid-course.html#inside">교재 화면 보기 →</a></section>' : '';
    $('lesson').innerHTML = '<div class="lesson-nav"><a href="' + list + '">← 강의 목록</a><a href="classroom.html">내 강의 →</a></div>'
      + '<article class="academy-card lesson-detail"><span class="tag">' + tag + '</span><h2>오늘의 목표</h2><p>' + esc(x.goal) + '</p><h2>만들 결과물</h2><p>' + esc(x.result) + '</p>' + (open ? mission : locked) + '</article>'
      + (cp ? '<section class="academy-card"><h2>프로젝트 확인점</h2><p>' + esc(cp) + '</p></section>' : '') + (t === 'free' ? video(t, n) : more)
      + '<div class="lesson-nav">' + (n > 1 ? '<a href="' + url(t, n - 1) + '">← 이전 강의</a>' : '<span></span>') + (n < data[t].length ? '<a href="' + url(t, n + 1) + '">다음 강의 →</a>' : '<a href="classroom.html">내 강의 →</a>') + '</div>';
    if (!open) return;
    const b = $('mark'), k = key(t, n), update = () => { const done = Boolean(state.done[k]); b.textContent = done ? '완료 취소' : '완료로 표시'; b.setAttribute('aria-pressed', String(done)); };
    update();
    b.addEventListener('click', () => { state.done[k] = !state.done[k]; const ok = save(); update(); $('mark-status').textContent = ok ? (state.done[k] ? '이 브라우저에 완료를 저장했습니다.' : '완료를 취소했습니다.') : '이 브라우저에서 저장을 사용할 수 없습니다.'; });
  }

  if (page === 'free' || page === 'paid') catalog(page); else if (page === 'room') room(); else if (page === 'lesson') lesson();
})();
