/* AI·AX 자동화 교실.
   - 체험판과 full.html: 서버 없이 움직인다. 적은 내용은 이 브라우저에만 남는다
   - 수강생 교실(R이 있을 때): 본문은 여는 순간에 한 강씩 받고, 적은 내용은 서버에 저장한다. 서버 쪽은 daily-vibecoding 저장소의 classroom/src/ax.js */
(() => {
const D = window.AX;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = (() => { const e = $('#me'); return e ? JSON.parse(e.textContent) : null; })(); // 수강생 교실에서 서버가 적어 준 것
const KEY = R ? 'ax-room-' + R.id : 'ax-class-v1', NEW = { size: 1, tool: 'a', les: {}, w: {}, job: '' };
const kept = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const keep = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} };

/* ---------- 저장: 수강생 교실에서는 조각(U 설정, L:3 강, W:3 해 보기)마다 바뀐 것만 서버로 보낸다. 보내지 못한 것만 이 기기에 남긴다 ---------- */
const HD = { 'x-hanjang': '1' }, cut = s => { const o = { U: { size: s.size, tool: s.tool, job: s.job, sc: s.sc } }; for (const n in s.les) o['L:' + n] = s.les[n]; for (const n in s.w) o['W:' + n] = s.w[n]; return o; };
const lay = (s, k, v) => { if (k === 'U') Object.assign(s, v || {}); else { const o = k[0] === 'L' ? s.les : s.w, n = k.slice(2); if (v) o[n] = v; else delete o[n]; } };
let S = Object.assign(JSON.parse(JSON.stringify(NEW)), R ? {} : kept()), sent = {}, wait = {}, timer = 0, busy = false, since = R ? R.t : 0;
if (R) { for (const k in R.parts) { sent[k] = JSON.stringify(R.parts[k]); lay(S, k, R.parts[k]); } wait = kept(); for (const k in wait) lay(S, k, JSON.parse(wait[k])); delete R.parts; }
const some = () => Object.keys(wait).length, tell = (t, bad) => { const a = $('#sv'), b = $('#bn'); if (a) a.textContent = t; if (b) { b.hidden = !bad; b.firstChild.textContent = bad ? t : ''; } };
const later = ms => { clearTimeout(timer); timer = setTimeout(push, ms); };
function save() {
  if (!R) return keep(S);
  const now = cut(S); for (const k of new Set([...Object.keys(now), ...Object.keys(sent)])) { const t = k in now ? JSON.stringify(now[k]) : 'null'; if (t === (sent[k] || 'null')) delete wait[k]; else wait[k] = t; }
  keep(some() ? wait : null); if (some()) { tell('저장하는 중입니다.'); later(1200); }
}
async function push(last) {
  const job = { ...wait }, ks = Object.keys(job), text = JSON.stringify({ parts: job }); if (!ks.length || busy) return; busy = true; let again = 1200;
  try {
    const r = await fetch('state', { method: 'PUT', headers: { ...HD, 'content-type': 'application/json' }, body: text, keepalive: last === true && text.length < 20000 });
    if (r.status === 401) { again = 0; return gone(); } const j = await r.json().catch(() => ({})); if (!r.ok) { again = r.status < 500 ? 0 : 15000; return tell(j.error || '저장하지 못했습니다. 잠시 뒤에 다시 해 보겠습니다.', true); }
    ks.forEach(k => { if (job[k] === 'null') delete sent[k]; else sent[k] = job[k]; if (wait[k] === job[k]) delete wait[k]; }); keep(some() ? wait : null); if (!some()) tell('저장했습니다.');
  } catch { again = 15000; tell('인터넷이 끊긴 것 같습니다. 적은 것은 이 기기에 두었다가, 이어지면 저장합니다.', true); }
  finally { busy = false; if (some() && again) later(again); }
}
/** 다른 기기에서 하다가 돌아왔을 때 새로 적힌 것을 받아 온다 */
async function pull() {
  if (some()) return push();
  try { const r = await fetch('state?since=' + since, { headers: HD }); if (r.status === 401) return gone(); if (!r.ok || some()) return; const j = await r.json(); let n = 0; since = j.t; for (const k in j.parts) { const t = JSON.stringify(j.parts[k]); if (t !== sent[k]) { sent[k] = t; lay(S, k, j.parts[k]); n++; } } if (n) { size(); route(true); } } catch {}
}
const gone = () => { const b = $('#bn'); b.hidden = false; b.innerHTML = `<span>로그인이 끝났습니다. 적은 것은 이 기기에 두었습니다. </span><a href="${esc(R.site)}/classroom?go=ax">다시 들어오기</a>`; };
const les = n => (S.les[n] = Object.assign({ st: [], ck: [], qz: [], note: '', fin: '' }, S.les[n]));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[(.+?)\]\]/g, '<dfn>$1</dfn>').replace(/\{\{(.+?)\}\}/g, '<kbd>$1</kbd>');
const won = n => Math.round(n).toLocaleString('en-US');
const img = (n, cls = '', alt = '') => { const i = D.img[n]; return i ? `<img class="ch ${cls}" src="${i.u}" width="${i.w}" height="${i.h}" alt="${esc(alt)}" loading="lazy">` : ''; };
const mapj = (a, f) => a.map(f).join('');

/* ---------- 도식 ---------- */
const miniChart = {
  bar: () => `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M8 62H114" class="ax"/><rect x="18" y="26" width="22" height="36" class="a"/><rect x="50" y="8" width="22" height="54" class="b"/><rect x="82" y="50" width="22" height="12" class="a"/></svg>`,
  line: () => `<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M8 62H114" class="ax"/><path d="M14 46L38 50L62 34L86 44L110 14" class="ln"/><circle cx="110" cy="14" r="4.5" class="pt"/></svg>`,
  part: () => `<svg viewBox="0 0 120 70" aria-hidden="true"><rect x="8" y="24" width="46" height="24" class="a"/><rect x="54" y="24" width="38" height="24" class="b"/><rect x="92" y="24" width="20" height="24" class="c"/></svg>`,
  tbl: () => `<svg viewBox="0 0 120 70" aria-hidden="true"><rect x="10" y="10" width="100" height="50" class="w"/><path d="M10 26H110M10 43H110M44 10V60" class="ax"/><path d="M52 19H76M52 35H92M52 52H84M17 35H36M17 52H33" class="tx"/></svg>`
};
const FIG = {
  steps: f => `<ol class="f-steps">${mapj(f.items, (i, k) => `<li style="--k:${k}"><b>${fmt(i[0])}</b><p>${fmt(i[1])}</p><span>${fmt(i[2])}</span></li>`)}</ol>`,
  quad: f => `<div class="f-quad"><span class="qy t">${f.y[0]}</span><div class="qb">${mapj(f.zone, (z, k) => `<i class="z${k}">${z}</i>`)}${mapj(f.dots, d => `<span class="dot${d[1] > 62 ? ' lft' : ''}" style="left:${d[1]}%;bottom:${d[2]}%"><u></u>${esc(d[0])}</span>`)}</div><span class="qy b">${f.y[1]}</span><div class="qx"><span>${f.x[0]}</span><span>${f.x[1]}</span></div></div>`,
  table: f => `<div class="f-table"><table><thead><tr>${mapj(f.head, h => `<th scope="col">${fmt(h)}</th>`)}</tr></thead><tbody>${mapj(f.rows, r => `<tr>${mapj(r, (c, k) => k ? `<td data-l="${esc(f.head[k])}">${c === '' ? '-' : fmt(c)}</td>` : `<th scope="row">${fmt(c)}</th>`)}</tr>`)}</tbody></table></div>`,
  vs: f => `<div class="f-vs">${mapj([f.l, f.r], (p, k) => `<div class="p${k}${p.bad ? ' bad' : ''}${p.me ? ' me' : ''}"><h4>${fmt(p.t)}</h4><small>${fmt(p.tag)}</small><ul>${mapj(p.items, i => `<li>${fmt(i)}</li>`)}</ul></div>`)}</div>`,
  bars: f => `<div class="f-bars">${mapj(f.groups, g => `<div class="g"><b>${g[0]}</b><div class="bar">${mapj(g[1], (v, k) => `<span class="s${k}" style="flex:${v[1]}"><em>${v[0]}</em><small class="wd1">${won(v[1])}</small><small class="nr1">${+(v[1] / 10000).toFixed(1)}만</small></span>`)}</div></div>`)}<p class="tot"><span></span>두 줄의 길이가 같습니다. 합계 <b>${f.total}</b></p></div>`,
  ui: f => { const pin = k => { const i = f.at.indexOf(k); return i < 0 ? '' : `<sup>${i + 1}</sup>`; };
    return `<div class="f-ui"><div class="win"><div class="bar"><u></u><u></u><u></u><span>${esc(f.name)}</span></div><div class="bd"><div class="sd">${mapj(f.side, (s, k) => `<span>${esc(s)}${pin(k)}</span>`)}</div><div class="mn"><p>${esc(f.main)}${pin('main')}</p>${f.chat ? '' : `<div class="ft">${mapj(f.foot, (s, k) => `<span>${esc(s)}${pin('f' + k)}</span>`)}</div>`}</div>${f.chat ? `<div class="cht"><p>클로드 대화${pin('chat')}</p><div class="ft">${mapj(f.foot, (s, k) => `<span>${esc(s)}${pin('f' + k)}</span>`)}</div></div>` : ''}</div></div><ol class="pins">${mapj(f.pins, p => `<li><b>${esc(p[0])}</b> ${esc(p[1])}</li>`)}</ol></div>`; },
  doc: f => `<div class="f-doc${f.mono ? ' mono' : ''}"><p class="dt">${esc(f.title)}</p><dl>${mapj(f.lines, (l, k) => `<div><dt${/^[\w-]+$/.test(l[0]) && !/[가-힣]/.test(l[0]) ? ' class="mo"' : ''}>${esc(l[0])}</dt><dd>${fmt(l[1])}</dd><span class="nt">${esc(f.notes[k] || '')}</span></div>`)}</dl></div>`,
  flow: f => `<ol class="f-flow${f.fork ? ' fork' : ''}">${mapj(f.items, i => `<li><b>${fmt(i[0])}</b><span>${fmt(i[1])}</span></li>`)}</ol>`,
  layers: f => `<ol class="f-layers">${mapj(f.items, (i, k) => `<li style="--k:${k}"><b>${fmt(i[0])}</b><span>${fmt(i[1])}</span></li>`)}</ol>`,
  desk: f => `<div class="f-desk">${mapj(f.items, (i, k) => `<div class="d${k}"><div class="lb"><b>${esc(i[0])}</b><small>${esc(i[1])}</small></div><div class="fl">${mapj(i[2], x => `<span>${esc(x)}</span>`)}</div></div>`)}</div>`,
  tree: f => `<ul class="f-tree">${mapj(f.items, i => `<li class="${i[3] ? 'dir' : ''}" style="--d:${i[0]}"><b>${esc(i[1])}</b>${i[2] ? `<small>${esc(i[2])}</small>` : ''}</li>`)}</ul>`,
  hub: f => `<div class="f-hub"><div class="mid">${esc(f.mid)}</div>${mapj(f.items, (i, k) => `<div class="n${k}"><b>${fmt(i[0])}</b><span>${fmt(i[1])}</span></div>`)}</div>`,
  loop: f => `<div class="f-loop"><div class="mid">${esc(f.mid)}</div>${mapj(f.items, (i, k) => `<div class="n${k}"><b>${k + 1}. ${fmt(i[0])}</b><span>${fmt(i[1])}</span></div>`)}<i class="r0"></i><i class="r1"></i><i class="r2"></i><i class="r3"></i></div>`,
  gantt: f => { const end = r => Math.max(...r[1].map(b => b[1])); const a = end(f.rows[0]), b = Math.max(...f.rows.slice(1).map(end));
    return `<div class="f-gantt">${mapj(f.rows, (r, k) => `<div class="rw${k ? '' : ' one'}"><b>${esc(r[0])}</b><div class="tk">${mapj(r[1], x => `<span class="c-${x[3]}" style="left:${x[0] / f.max * 100}%;width:${(x[1] - x[0]) / f.max * 100}%">${esc(x[2])}</span>`)}</div></div>`)}<p class="tot">차례대로 ${a}분, 나눠서 ${b}분</p></div>`; },
  stack: f => `<div class="f-stack">${mapj(f.rows, r => { const t = r[1].reduce((s, x) => s + x[1], 0); return `<div class="rw"><b>${esc(r[0])} <em>${t}분</em></b><div class="tk">${mapj(r[1], x => `<span class="c-${x[2]}" style="width:${x[1] / f.max * 100}%"></span>`)}</div><ul>${mapj(r[1], x => `<li><u class="c-${x[2]}"></u>${esc(x[0])} ${x[1]}분</li>`)}</ul></div>`; })}</div>`,
  day: f => { const pc = v => (v - f.from) / (f.to - f.from) * 100, tm = v => `${Math.floor(v)}시${v % 1 ? ' ' + Math.round(v % 1 * 60) + '분' : ''}`; const hrs = []; for (let h = f.from; h <= f.to; h++) hrs.push(h);
    return `<div class="f-day"><div class="hr"><span></span><div>${mapj(hrs, h => `<i style="left:${pc(h)}%">${h}시</i>`)}</div></div>${mapj(f.lanes, (l, k) => `<div class="ln l${k}"><b>${esc(l[0])}</b><div>${mapj(l[1], x => `<span style="left:${pc(x[0])}%"><u style="width:${Math.max(1.5, pc(x[1]) - pc(x[0])) * 5}px"></u><small>${tm(x[0])}</small>${esc(x[2])}</span>`)}</div></div>`)}</div>`; },
  light: f => `<div class="f-light">${mapj(f.items, (i, k) => `<div class="l${k}"><i aria-hidden="true"></i><div><b>${esc(i[0])}: ${esc(i[1])}</b><p>${esc(i[2])}</p></div><strong>${esc(i[3])}</strong></div>`)}</div>`,
  charts: f => `<div class="f-charts">${mapj(f.items, i => `<div>${miniChart[i[2]]()}<p>${esc(i[0])}</p><b>${esc(i[1])}</b></div>`)}</div>`
};
const figure = f => `<figure class="fig k-${f.k}">${FIG[f.k](f)}<figcaption>${fmt(f.cap)}</figcaption></figure>`;

/* ---------- 공통 조각 ---------- */
const jobText = p => S.job ? p.replaceAll('[1강에서 고른 일]', S.job) : p;
let prompts = [];
const promptBox = (p, label = 'AI에게 보낼 말') => { prompts.push(p); return `<div class="pbox"><div class="ph"><span>${label}</span><button type="button" class="cp" data-cp="${prompts.length - 1}">복사</button></div><pre>${esc(jobText(p)).replace(/\[[^\]\n]{2,40}\]/g, '<mark>$&</mark>')}</pre></div>`; };
const copy = async (t, b) => {
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch {} a.remove(); }
  const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = ok ? '복사했습니다' : '직접 끌어서 복사하세요'; setTimeout(() => { b.textContent = o; }, 1800);
};
const down = (name, text) => { const u = URL.createObjectURL(new Blob([(/\.csv$/.test(name) ? '\ufeff' : '') + text], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); };

/* ---------- 해 보기 ---------- */
const W = {
  scorer(el, w, n) {
    const def = [['주간보고 쓰기', 1, 180, 1], ['고객 문의 분류', 5, 20, 1], ['회의 기록 정리', 2, 40, 1], ['환불 결정', 2, 15, 3], ['급여 계산', 1, 60, 3], ['사진 이름 바꾸기', 1, 15, 1]];
    const st = S.w[n] || (S.w[n] = { r: def });
    const lv = ['', '고치면 됨', '조금 곤란', '큰일'];
    el.innerHTML = `<div class="w-score"><div class="tb"><div class="hd"><span>하는 일</span><span>한 주에</span><span>한 번에</span><span>틀리면</span></div><div class="rows"></div><button type="button" class="btn line add">한 줄 더하기</button></div><div class="mp"></div></div><div class="pick" aria-live="polite"></div>`;
    const rows = $('.rows', el);
    const list = () => { rows.innerHTML = mapj(st.r, (r, i) => `<div class="r" data-i="${i}"><input type="text" value="${esc(r[0])}" maxlength="20" aria-label="${i + 1}번째 일 이름"><label><input type="number" min="0" max="50" value="${r[1]}" aria-label="한 주에 몇 번">번</label><label><input type="number" min="0" max="600" value="${r[2]}" aria-label="한 번에 몇 분">분</label><select aria-label="틀리면">${[1, 2, 3].map(v => `<option value="${v}"${v === r[3] ? ' selected' : ''}>${lv[v]}</option>`).join('')}</select></div>`); };
    const draw = () => {
      const c = st.r.map((r, i) => ({ i, t: r[0], m: r[1] * r[2], k: r[3] })).filter(x => x.t.trim()), mx = Math.max(60, ...c.map(x => x.m));
      const seen = {};
      const dots = c.map(x => { const key = x.k; seen[key] = (seen[key] || 0) + 1; return [x.t, [0, 14, 48, 84][x.k] + (seen[key] % 2 ? 0 : 9), 8 + x.m / mx * 78]; });
      dots.sort((a, b) => a[2] - b[2]); const last = {}; dots.forEach(d => { const g = d[1] > 40 ? (d[1] > 75 ? 2 : 1) : 0; if (last[g] !== undefined && d[2] - last[g] < 9) d[2] = last[g] + 9; last[g] = d[2]; });
      $('.mp', el).innerHTML = FIG.quad({ x: ['틀려도 고치면 됨', '틀리면 큰일'], y: ['시간을 많이 씀', '시간을 적게 씀'], zone: ['먼저 맡깁니다', '초안만 맡깁니다', '나중에 봅니다', '사람이 합니다'], dots });
      const safe = c.filter(x => x.k < 3 && x.m > 0).sort((a, b) => (b.m / b.k) - (a.m / a.k)), best = safe[0], sum = c.reduce((s, x) => s + x.m, 0);
      $('.pick', el).innerHTML = best ? `<p>적은 일에 한 주 <b>${won(sum)}분</b>을 씁니다. 첫 후보는 <b>${esc(best.t)}</b>, 한 주 ${won(best.m)}분입니다.</p><button type="button" class="btn go" data-t="${esc(best.t)}">${S.job === best.t ? '내 업무로 정했습니다' : '이 일을 내 업무로 정하기'}</button>` : '<p>틀려도 고칠 수 있는 일을 하나 이상 적어 보세요.</p>';
    };
    list(); draw();
    el.addEventListener('input', e => { const r = e.target.closest('.r'); if (!r) return; const f = [...r.querySelectorAll('input,select')]; st.r[+r.dataset.i] = [f[0].value, Math.max(0, +f[1].value || 0), Math.max(0, +f[2].value || 0), +f[3].value]; save(); draw(); });
    el.addEventListener('click', e => { if (e.target.closest('.add')) { if (st.r.length < 10) { st.r.push(['', 1, 10, 1]); save(); list(); draw(); $$('.r', el).pop().querySelector('input').focus(); } } const g = e.target.closest('.go'); if (g) { S.job = g.dataset.t; save(); g.textContent = '내 업무로 정했습니다'; refreshJob(); } });
  },
  sorter(el, w, n) {
    const st = S.w[n] || (S.w[n] = { a: {} });
    const row = (it, i) => { const a = st.a[i], ok = a === it[1]; return `<li class="${a === undefined ? '' : ok ? 'ok' : 'ng'}" data-i="${i}"><p>${esc(it[0])}</p><div class="bk">${mapj(w.buckets, (b, k) => `<button type="button" data-k="${k}" aria-pressed="${a === k}">${esc(b)}</button>`)}</div>${a === undefined ? '' : `<p class="why">${ok ? '맞습니다. ' : `다시 생각해 볼까요? ${esc(w.buckets[it[1]])} 쪽입니다. `}${esc(it[2])}</p>`}</li>`; };
    const draw = () => { const v = Object.keys(st.a).length, g = w.items.filter((it, i) => st.a[i] === it[1]).length; el.innerHTML = `<ol class="w-sort">${mapj(w.items, row)}</ol><p class="cnt" aria-live="polite">${v ? `${w.items.length}개 가운데 ${v}개를 골랐고, ${g}개가 맞습니다.` : '단추를 눌러 골라 보세요.'}</p>`; };
    draw();
    el.addEventListener('click', e => { const b = e.target.closest('.bk button'); if (!b) return; const i = +b.closest('li').dataset.i; st.a[i] = +b.dataset.k; save(); const li = b.closest('li'); li.outerHTML = row(w.items[i], i); const v = Object.keys(st.a).length, g = w.items.filter((it, k) => st.a[k] === it[1]).length; $('.cnt', el).textContent = `${w.items.length}개 가운데 ${v}개를 골랐고, ${g}개가 맞습니다.`; $(`li[data-i="${i}"] [data-k="${st.a[i]}"]`, el).focus(); });
  },
  builder(el, w, n) {
    const st = S.w[n] || (S.w[n] = {});
    const val = f => st[f.id] ?? f.v;
    const text = () => w.out.replace(/\{\{(\w+)\}\}/g, (_, id) => val(w.fields.find(f => f.id === id)).trim() || '[비어 있음]');
    el.innerHTML = `<div class="w-build"><div class="fs">${mapj(w.fields, f => `<label><span>${esc(f.l)}</span>${f.area || f.v.length > 26 ? `<textarea rows="${f.area ? Math.max(2, f.v.split('\n').length + 1) : 2}" data-f="${f.id}">${esc(val(f))}</textarea>` : `<input type="text" data-f="${f.id}" value="${esc(val(f))}">`}</label>`)}<button type="button" class="btn txt rst">예시로 되돌리기</button></div><div class="pv"><div class="ph"><span>${esc(w.file)}</span><button type="button" class="cpb">복사</button><button type="button" class="dl">내려받기</button></div><pre></pre></div></div>`;
    const draw = () => { $('pre', el).textContent = text(); }; draw();
    el.addEventListener('input', e => { if (e.target.dataset.f) { st[e.target.dataset.f] = e.target.value; save(); draw(); } });
    el.addEventListener('click', e => { if (e.target.closest('.cpb')) copy(text(), e.target); if (e.target.closest('.dl')) down(w.file, text()); if (e.target.closest('.rst')) { Object.keys(st).forEach(k => delete st[k]); save(); w.fields.forEach(f => { $(`[data-f="${f.id}"]`, el).value = f.v; }); draw(); } });
  },
  spot(el, w, n) {
    const st = S.w[n] || (S.w[n] = { f: [] }); let miss = '';
    const draw = () => { el.innerHTML = `<div class="w-spot"><table><thead><tr>${mapj(w.table.head, h => `<th>${h}</th>`)}<th><span class="sr">고르기</span></th></tr></thead><tbody>${mapj(w.table.rows, (r, i) => { const f = st.f.includes(i); return `<tr class="${f ? 'hit' : ''}">${mapj(r, (c, k) => `<td class="${k > 1 ? 'nm' : ''}">${typeof c === 'number' ? won(c) : c}</td>`)}<td><button type="button" data-i="${i}" ${f ? 'disabled' : ''}>${f ? '찾음' : '이상함'}</button></td></tr>`; })}</tbody></table><div class="res" aria-live="polite">${miss ? `<p class="ms">${miss}</p>` : ''}${mapj(w.ans.filter(a => st.f.includes(a[0])), a => `<p class="okp">${esc(a[1])}</p>`)}${st.f.length === w.ans.length ? `<p class="fin">${esc(w.fin)}</p>` : `<p class="cnt">두 곳 가운데 ${st.f.length}곳을 찾았습니다.</p>`}</div></div>`; };
    draw();
    el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i, r = w.table.rows[i]; if (w.ans.some(a => a[0] === i)) { st.f.push(i); miss = ''; save(); } else miss = `${r[0]} ${r[1]}: ${won(r[2])} 곱하기 ${won(r[3])}은 ${won(r[2] * r[3])}. 이 줄은 맞습니다.`; draw(); });
  },
  lines(el, w, n) {
    const st = S.w[n] || (S.w[n] = { f: {} }); const all = w.lines.filter(l => l[1]).length;
    const draw = () => { const g = w.lines.filter((l, i) => l[1] && st.f[i]).length; el.innerHTML = `<div class="w-lines">${mapj(w.lines, (l, i) => `<div class="${st.f[i] ? (l[1] ? 'hit' : 'fine') : ''}"><button type="button" data-i="${i}" aria-expanded="${!!st.f[i]}">${esc(l[0])}</button>${st.f[i] ? `<p>${esc(l[2])}</p>` : ''}</div>`)}</div><p class="cnt" aria-live="polite">${g === all ? esc(w.fin) : `고칠 문장 ${all}개 가운데 ${g}개를 찾았습니다.`}</p>`; };
    draw(); el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; st.f[b.dataset.i] = 1; save(); draw(); $(`[data-i="${b.dataset.i}"]`, el).focus(); });
  },
  report(el, w, n) {
    const st = S.w[n] || (S.w[n] = { o: [] }), N = D.N, t = ['결론을 맨 앞에', '숫자 옆에 견줄 값', '글 대신 그래프', '정할 것은 질문으로', '자세한 표는 접기'];
    const days = Object.values(N.byDay), dn = ['월', '화', '수', '목', '금'], mx = Math.max(...days), it = N.byItem;
    el.innerHTML = `<div class="w-rep"><div class="tg">${mapj(t, (x, i) => `<button type="button" role="switch" aria-checked="${st.o.includes(i)}" data-i="${i}"><u></u>${x}</button>`)}<p class="cnt" aria-live="polite"></p></div><div class="ph1"><div class="scr"></div></div></div>`;
    const draw = () => {
      const o = i => st.o.includes(i);
      const concl = `<h5>매출은 ${N.total}, 지난주보다 ${N.rate} 늘었습니다</h5>`;
      const nums = o(1) ? `<div class="kp"><span><small>매출</small><b>${N.total}</b><em>지난주 ${N.last}</em></span><span><small>문의</small><b>12건</b><em>지난주 9건</em></span><span><small>배송 문의</small><b>5건</b><em>12건 가운데 가장 많음</em></span></div>` : `<p>매출은 ${N.total}이고 문의는 12건이며 그중 배송 문의가 5건입니다.</p>`;
      const chart = o(2) ? `<div class="bc">${mapj(days, (v, i) => `<span><em>${(v / 10000).toFixed(1)}만</em><i style="height:${v / mx * 74}px"></i>${dn[i]}</span>`)}</div>` : `<p>${mapj(days, (v, i) => `${dn[i]}요일 매출은 ${won(v)}원이었고${i < 4 ? ', ' : ' '}`)}금요일이 가장 높은 것으로 확인되었습니다. 요일마다 차이가 있었으며 수요일과 금요일이 상대적으로 높았고 목요일은 낮은 편이었습니다.</p>`;
      const ask = o(3) ? `<p class="ask"><b>정해 주세요</b>제주 배송비 안내를 누가 맡을까요?</p>` : `<p>제주 배송비와 관련하여 홈페이지에 안내가 없다는 의견이 있었으며 추후 검토가 필요할 것으로 보입니다.</p>`;
      const det = `<table>${Object.keys(it).map(k => `<tr><td>${k}</td><td>${it[k][0]}개</td><td>${won(it[k][1])}원</td></tr>`).join('')}</table>`;
      const more = o(4) ? `<details><summary>품목별 매출 보기</summary>${det}</details>` : `<p>품목별로는 ${Object.keys(it).map(k => `${k} ${it[k][0]}개 ${won(it[k][1])}원`).join(', ')}입니다. 판매표 15줄을 요일별, 품목별로 각각 더해 합계가 같은 것을 확인하였고 자료는 공유 폴더에 있습니다.</p>${det}`;
      const intro = `<p>안녕하세요. 이번 주 운영 현황을 정리하여 보고드립니다. 자료는 판매표와 문의 기록을 바탕으로 하였습니다.</p>`;
      $('.scr', el).innerHTML = (o(0) ? concl : intro) + nums + chart + (o(0) ? '' : `<p>종합하면 이번 주 매출은 지난주보다 늘어난 것으로 나타났습니다.</p>`) + ask + more;
      const h = $('.scr', el).scrollHeight / 460; $('.cnt', el).textContent = `지금 길이는 휴대폰 화면 ${h < 1.05 ? '한 개' : h.toFixed(1) + '개'}입니다.${st.o.length === 5 ? ' 첫 줄과 마지막 질문만 봐도 됩니다.' : ''}`;
    };
    draw(); el.addEventListener('click', e => { const b = e.target.closest('[role=switch]'); if (!b) return; const i = +b.dataset.i; st.o = st.o.includes(i) ? st.o.filter(x => x !== i) : [...st.o, i]; b.setAttribute('aria-checked', st.o.includes(i)); save(); draw(); });
  },
  triage(el, w, n) {
    const def = { txt: D.inq.join('\n'), r: { '배송': '배송, 도착, 출발, 주소, 받아야', '교환·반품': '반품, 교환, 바꿔, 불량', '단체 주문': '단체, 학교, 어린이집, 로고 인쇄' }, pri: 0 };
    const st = S.w[n] || (S.w[n] = JSON.parse(JSON.stringify(def)));
    el.innerHTML = `<div class="w-tri"><label class="big"><span>문의 붙여 넣기 (한 줄에 하나)</span><textarea rows="6" data-t></textarea></label><fieldset><legend>갈래를 정하는 낱말</legend>${mapj(Object.keys(def.r), k => `<label><span>${k}</span><input type="text" data-r="${k}"></label>`)}<label class="ckb"><input type="checkbox" data-p> "주소"가 있으면 배송을 먼저 보기</label></fieldset><div class="rs" aria-live="polite"></div></div>`;
    $('[data-t]', el).value = st.txt; $$('[data-r]', el).forEach(i => { i.value = st.r[i.dataset.r]; }); $('[data-p]', el).checked = !!st.pri;
    const draw = () => {
      const L = st.txt.split('\n').map(x => x.trim()).filter(Boolean), cnt = {}; Object.keys(st.r).concat('확인 필요').forEach(k => { cnt[k] = 0; });
      const out = L.map((x, i) => { const hit = []; for (const k in st.r) { const m = st.r[k].split(',').map(s => s.trim()).filter(s => s && x.includes(s)); if (m.length) hit.push([k, m]); } let c = '확인 필요', why = hit.length ? hit.map(h => h[1][0]).join(', ') : '맞는 낱말 없음'; if (st.pri && x.includes('주소')) { c = '배송'; why = '주소'; } else if (hit.length === 1) { c = hit[0][0]; why = hit[0][1].join(', '); } cnt[c]++; return `<tr class="${c === '확인 필요' ? 'chk' : ''}"><td>${i + 1}</td><td>${esc(x)}</td><td>${c}</td><td>${esc(why)}</td></tr>`; });
      const mx = Math.max(1, ...Object.values(cnt));
      $('.rs', el).innerHTML = `<div class="tb">${Object.entries(cnt).map(([k, v]) => `<div class="${k === '확인 필요' ? 'chk' : ''}"><span>${k}</span><i><u style="width:${v / mx * 100}%"></u></i><b>${v}</b></div>`).join('')}<p>합계 <b>${L.length}건</b></p></div><div class="sc"><table><thead><tr><th>번호</th><th>문의</th><th>갈래</th><th>까닭이 된 낱말</th></tr></thead><tbody>${out.join('')}</tbody></table></div>`;
    };
    draw(); el.addEventListener('input', e => { const t = e.target; if ('t' in t.dataset) st.txt = t.value; else if (t.dataset.r) st.r[t.dataset.r] = t.value; else if ('p' in t.dataset) st.pri = t.checked ? 1 : 0; save(); draw(); });
  },
  roi(el, w, n) {
    const st = S.w[n] || (S.w[n] = { f: 1, b: 180, a: 5, c: 25, x: 15 }), F = [['f', '한 주에 몇 번', '번'], ['b', '맡기기 전, 한 번에', '분'], ['a', '맡긴 뒤, 자료 넣기', '분'], ['c', '맡긴 뒤, 확인하기', '분'], ['x', '맡긴 뒤, 고치기', '분']];
    el.innerHTML = `<div class="w-roi"><div class="fs">${mapj(F, f => `<label><span>${f[1]}</span><span class="in"><input type="number" min="0" max="2000" data-k="${f[0]}" value="${st[f[0]]}">${f[2]}</span></label>`)}</div><div class="rs" aria-live="polite"></div></div>`;
    const draw = () => { const after = st.a + st.c + st.x, d = (st.b - after) * st.f, m = d * 52 / 12, mx = Math.max(st.b, after, 1); $('.rs', el).innerHTML = FIG.stack({ max: mx, rows: [['맡기기 전', [['내가 한 시간', st.b, 'e']]], ['맡긴 뒤', [['자료 넣기', st.a, 'b'], ['확인', st.c, 'e'], ['고치기', st.x, 'd']]]] }) + `<p class="big">${d > 0 ? `한 주에 <b>${won(d)}분</b>, 한 달이면 약 <b>${m >= 60 ? (m / 60).toFixed(1) + '시간' : won(m) + '분'}</b>이 남습니다.` : d === 0 ? '아직 줄어든 시간이 없습니다.' : `오히려 한 주에 <b>${won(-d)}분</b> 더 걸립니다. 확인과 고치기 가운데 큰 쪽부터 봅니다.`}</p>`; };
    draw(); el.addEventListener('input', e => { if (e.target.dataset.k) { st[e.target.dataset.k] = Math.max(0, +e.target.value || 0); save(); draw(); } });
  }
};

/* ---------- 영어 단추 풀이: 따라 하기에 나온 단추만 모아 보여 준다 ---------- */
const MENU = { 'Settings': '설정', 'Projects': '프로젝트', 'Personalize': '맞춤 설정', 'Your Claude': '내 클로드', 'Instructions': '지시문', 'Create': '만들기', 'New Project': '새 프로젝트', 'Incognito mode': '기억을 쓰지 않는 방식', 'Capabilities': '기능', 'Skills': '스킬', 'Import': '가져오기', 'Create new skill': '새 스킬 만들기', 'Code execution and file creation': '코드 실행과 파일 만들기', 'Permissions': '권한', 'Guard': '지키며 일하기(기본)', 'Read only': '읽기만', 'Can edit': '고칠 수 있는 곳', 'Customize': '맞춤 설정', 'Connectors': '연결', 'Always allow': '늘 허락', 'Always ask': '늘 묻기', 'Blocked': '막음', 'Extensions': '확장 기능', 'Install': '설치', 'File': '파일', 'Open Folder': '폴더 열기', 'Rewind code to here': '여기로 되돌리기', 'Routines': '예약한 일', 'Repeat': '반복', 'Weekly': '매주', 'Advanced': '고급 설정', 'Scheduled': '예약', 'New task': '새 일', 'Set up manually': '직접 정하기', 'Run now': '지금 실행', 'Run history': '실행 기록', 'Ask first': '먼저 묻기', 'Skip confirmation': '묻지 않기', 'Manual': '하나씩 허락', 'Auto': '알아서 진행', 'Dictate': '받아쓰기' };
const menu = L => { const m = [...new Set([...(L.en || []), ...[...L.steps.map(s => [s.x, s.a, s.c].join(' ')).join(' ').matchAll(/\{\{(.+?)\}\}/g)].flatMap(x => x[1].split(' > '))])].filter(k => MENU[k]); return m.length ? `<div class="enb"><p><b>이 강에 나오는 영어 단추</b>화면이 우리말이면 오른쪽 뜻으로 찾습니다.</p><ul>${mapj(m, k => `<li><kbd>${k}</kbd>${MENU[k]}</li>`)}</ul></div>` : ''; };

/* ---------- 화면 ---------- */
const app = $('#app'), bar = $('#where');
const isFin = n => !!(S.les[n] && S.les[n].fin);
const open = n => R ? R.open || R.free.includes(n) : !!D.LESSONS[n];
const kd = d => { const [y, m, n] = d.split('-').map(Number); return `${m}월 ${n}일(${'일월화수목금토'[new Date(y, m - 1, n).getDay()]})`; };
const KEPT = R ? '적는 대로 저장되고, 다른 기기에서도 이어집니다. 다른 사람의 이름이나 전화번호는 적지 마세요.' : '이 브라우저에만 저장됩니다.';
const nextUp = () => { const l = D.LIST.find(x => open(x.n) && !isFin(x.n)); return l ? l.n : 0; };
const link = n => `#/l/${n}`;
const PL = D.PLUS || [], meta = n => n <= 15 ? D.LIST[n - 1] : PL[n - 16], nm = n => n <= 15 ? `${n}강` : meta(n).tag, wn = m => m.w ? `${m.w}주. ${D.WEEKS[m.w - 1].t}` : `${m.tag}. ${m.when}`;

function home() {
  const fin = D.LIST.filter(l => isFin(l.n)).length, nx = nextUp(), nl = D.LIST[nx - 1];
  document.title = `${D.COURSE.name} 교실`;
  bar.textContent = '';
  app.innerHTML = `${R && R.board ? `<p class="bd1"><b>알림</b>${esc(R.board)}</p>` : ''}<section class="hm"><div><h1>내 일 하나를<br>AI에게 맡기는 5주</h1><p>코딩을 몰라도 됩니다. 한 강에 하나씩 만들고, 5주 뒤에는 월요일 아침 초안이 저절로 와 있게 합니다.</p>
  ${nl ? `<a class="btn go" href="${link(nx)}">${fin ? '이어서 하기' : '시작하기'}: ${nl.n}강</a>` : D.trial ? `<a class="btn go" href="${D.more}">전체 과정 보기</a>` : `<a class="btn go" href="#/out">내 결과물 모아 보기</a>`}${R ? `<p class="rm"><b>${esc(R.name)}님</b> ${R.open ? '' : `1강과 2강, 준비편은 지금 볼 수 있습니다. 나머지는 ${kd(R.opens)}에 열립니다. `}${R.test ? '선생님 미리 보기입니다.' : `${kd(R.until)}까지 볼 수 있습니다.`}</p>` : ''}
  <div class="pg" role="img" aria-label="15강 가운데 ${fin}강을 마쳤습니다">${mapj(D.LIST, l => `<i class="${isFin(l.n) ? 'on' : ''}"></i>`)}</div><small>15강 가운데 ${fin}강을 마쳤습니다</small></div>
  <div class="hi"><p class="say">안녕하세요, 끼리예요. 손은 빠른데 대리님 회사 일은 아직 몰라요. 하나씩 알려 주세요.</p>${img(1, '', '두 손을 모으고 인사하는 코끼리 끼리')}</div></section>
  <section class="how"><h2>한 강은 이렇게 흘러갑니다</h2>${FIG.flow({ items: [['이야기', '가람 대리와 끼리의 하루'], ['읽기', '그림 세 장으로 원리'], ['해 보기', '눌러 보는 연습'], ['따라 하기', '어사이드나 클로드에서'], ['확인', '문제 셋과 결과물']] })}<p class="lg"><span><u class="me"></u>초록은 내가 하는 일</span><span><u class="kk"></u>보라는 끼리(AI)가 하는 일</span></p></section>
  <section class="map"><h2>과정 지도</h2>${mapj(D.WEEKS, w => `<div class="wk"><div class="wh">${img(w.img)}<div><b>${w.n}주. ${w.t}</b><p>${w.d}</p></div></div><ol>${mapj(D.LIST.filter(l => l.w === w.n), l => `<li><a href="${link(l.n)}" class="${isFin(l.n) ? 'fin' : ''}${open(l.n) ? '' : ' lk'}"><span class="no">${l.n}</span><span><b>${l.t}</b><small>${l.s}</small></span><em>${isFin(l.n) ? '마침' : open(l.n) ? l.min + '분' : R ? kd(R.opens).replace(/\(.\)/, '') : '수강생'}</em></a></li>`)}</ol></div>`)}</section>${PL.length ? `<section class="map plus"><h2>곁에 두는 준비편과 보강편</h2><div class="wk"><div class="wh">${img(5)}<div><b>필요할 때 꺼내 봅니다</b><p>진도에는 들어가지 않습니다. 컴퓨터가 서툴면 준비편부터, 나머지는 적힌 때에 보면 알맞습니다.</p></div></div><ol>${mapj(PL, l => `<li><a href="${link(l.n)}" class="${isFin(l.n) ? 'fin' : ''}${open(l.n) ? '' : ' lk'}"><span class="no">${l.n === 16 ? '준' : l.n - 16}</span><span><b>${l.t}</b><small>${l.when}. ${l.s}</small></span><em>${isFin(l.n) ? '마침' : open(l.n) ? l.min + '분' : kd(R.opens).replace(/\(.\)/, '')}</em></a></li>`)}</ol></div></section>` : ''}`;
}

const SEC = [['story', '이야기'], ['read', '읽기'], ['try', '해 보기'], ['do', '따라 하기'], ['quiz', '확인 문제'], ['end', '마무리']];
/** 수강생 교실: 본문은 여는 순간에 서버에서 한 강씩 받는다 */
let why = '';
async function bring(n) {
  app.innerHTML = '<p class="ld" role="status">여는 중입니다.</p>'; why = '인터넷 연결을 확인하고 다시 열어 주세요.';
  try { const r = await fetch('l/' + n, { headers: HD }), j = await r.json().catch(() => ({})); if (r.ok) D.LESSONS[n] = j; else { why = j.error || '잠시 뒤에 다시 열어 주세요.'; if (r.status === 401) gone(); } } catch {}
}
function lesson(n) {
  const m = meta(n), L = D.LESSONS[n];
  document.title = `${nm(n)} ${m.t} | ${D.COURSE.name}`; prompts = [];
  if (!L && R) { bar.textContent = nm(n); app.innerHTML = `<section class="lock">${img(m.img)}<div><p class="wn">${wn(m)}</p><h1 tabindex="-1">${n > 15 ? '' : n + '강. '}${m.t}</h1><p>${m.goal}</p><p><b>${esc(why)}</b></p><p class="bt"><a class="btn go" href="#/">과정 지도로 가기</a>${open(n) ? '<button type="button" class="btn line" id="retry">다시 열기</button>' : ''}</p></div></section>`; return; }
  if (!L) { bar.textContent = `${n}강`; app.innerHTML = `<section class="lock">${img(m.img)}<div><p class="wn">${wn(m)}</p><h1 tabindex="-1">${n}강. ${m.t}</h1><p>${m.goal}</p><p><b>만들 것</b> ${m.out}</p><p>3강부터 15강은 온라인 수강생 교실에서 열립니다. 1강과 2강은 지금 바로 해 볼 수 있습니다.</p><p class="bt"><a class="btn go" href="${D.more}">과정 안내 보기</a><a class="btn line" href="#/l/1">1강 해 보기</a></p></div></section>`; return; }
  const st = les(n);
  const prev = n > 15 ? null : n > 1 ? D.LIST[n - 2] : null, next = n > 15 ? null : D.LIST[n] || null;
  app.innerHTML = `<div class="ls"><nav class="rail" aria-label="이 강의 차례"><p>${nm(n)}</p><ol>${mapj(SEC, s => `<li><a href="#${s[0]}" data-s="${s[0]}">${s[1]}</a></li>`)}</ol></nav><article>
  <header id="story" class="sec st"><p class="wn">${wn(m)}</p><h1 tabindex="-1">${n > 15 ? '' : n + '강. '}${m.t}</h1><p class="gl">${m.goal}</p><dl class="mt"><div><dt>만들 것</dt><dd>${m.out}</dd></div><div><dt>걸리는 시간</dt><dd>약 ${m.min}분</dd></div></dl>
  <div class="tale"><div>${mapj(L.story, p => `<p>${fmt(p)}</p>`)}</div><div class="kk"><p class="say">${fmt(L.say)}</p>${img(m.img, '', '코끼리 끼리')}</div></div></header>
  <section id="read" class="sec rd">${mapj(L.parts, p => `<div class="pt"><h2>${fmt(p.h)}</h2>${mapj(p.p, x => `<p>${fmt(x)}</p>`)}${figure(p.fig)}</div>`)}</section>
  <section id="try" class="sec ty"><h2>${esc(L.widget.t)}</h2><p>${fmt(L.widget.d)}</p><div class="wd"></div></section>
  <section id="do" class="sec dd"><h2>따라 하기</h2><div class="tool" role="group" aria-label="쓸 도구"><button type="button" data-tool="a" aria-pressed="${S.tool === 'a'}">어사이드로</button><button type="button" data-tool="c" aria-pressed="${S.tool === 'c'}">클로드로</button></div>${menu(L)}
  <ol class="stp">${mapj(L.steps, (s, i) => `<li><div class="sh"><h3>${fmt(s.t)}</h3><label><input type="checkbox" data-st="${i}" ${st.st.includes(i) ? 'checked' : ''}>했어요</label></div>${s.x ? `<p>${fmt(s.x)}</p>` : ''}${s.a ? `<p class="tl ta"><b>어사이드</b>${fmt(s.a)}</p>` : ''}${s.c ? `<p class="tl tc"><b>클로드</b>${fmt(s.c)}</p>` : ''}${s.p ? promptBox(s.p) : ''}${s.see ? `<p class="see"><b>이렇게 나오면 됩니다</b>${fmt(s.see)}</p>` : ''}</li>`)}</ol>
  <div class="stk">${img(48)}<div><h3>막히면</h3>${mapj(L.stuck, s => `<details><summary>${esc(s[0])}</summary><p>${fmt(s[1])}</p></details>`)}</div></div></section>
  <section id="quiz" class="sec qz"><h2>확인 문제</h2><ol>${mapj(L.quiz, (q, i) => `<li data-q="${i}"><p>${fmt(q.q)}</p><div class="ch3">${mapj(q.c, (c, k) => `<button type="button" data-k="${k}">${esc(c)}</button>`)}</div><p class="why" aria-live="polite"></p></li>`)}</ol></section>
  <section id="end" class="sec en"><h2>마무리</h2><ul class="rc">${mapj(L.recap, r => `<li>${fmt(r)}</li>`)}</ul>
  <h3>다 됐는지 살펴보기</h3><div class="ck">${mapj(L.done, (d, i) => `<label><input type="checkbox" data-ck="${i}" ${st.ck.includes(i) ? 'checked' : ''}><span>${esc(d)}</span></label>`)}</div>
  <h3><label for="note">내 결과물: ${m.out}</label></h3><p>만든 것을 붙여 넣거나, 무엇을 했는지 적어 둡니다. ${KEPT}</p><textarea id="note" rows="6" maxlength="40000" placeholder="여기에 적습니다"></textarea><p id="sv" class="sm" role="status"></p>
  <div class="bt"><button type="button" class="btn line" id="coach">AI에게 검사받는 글 복사</button><button type="button" class="btn go" id="fin">${st.fin ? '마친 강입니다' : '이 강 마치기'}</button></div><p id="fmsg" aria-live="polite"></p>
  <h3>참고한 공식 문서</h3><ul class="rf">${mapj(L.ref, r => `<li><a href="${r[1]}" target="_blank" rel="noopener">${esc(r[0])}</a></li>`)}</ul><p class="sm">${(L.chk || D.COURSE.checked).replaceAll('-', '. ')}. 에 확인한 내용입니다. 화면과 요금은 바뀔 수 있습니다.</p>
  <nav class="pn" aria-label="앞뒤 강">${prev ? `<a href="${link(prev.n)}"><small>앞 강</small>${prev.n}강. ${prev.t}</a>` : '<span></span>'}${next ? `<a class="nx" href="${link(next.n)}"><small>다음 강</small>${next.n}강. ${next.t}</a>` : n > 15 ? '<a class="nx" href="#/"><small>돌아가기</small>과정 지도</a>' : `<a class="nx" href="#/out"><small>모아 보기</small>내 결과물</a>`}</nav></section></article></div>`;
  app.dataset.tool = S.tool;
  $('#note').value = st.note;
  W[L.widget.k]($('.wd'), L.widget, n);

  $$('[data-q]').forEach(li => { const i = +li.dataset.q, q = L.quiz[i]; const show = k => { const ok = k === q.a; $$('button', li).forEach((b, x) => { b.className = x === k ? (ok ? 'ok' : 'ng') : ''; b.disabled = ok; }); $('.why', li).textContent = ok ? '맞습니다. ' + q.why : '아쉽습니다. 읽기에서 찾아보고 다시 골라 보세요.'; }; if (st.qz.includes(i)) show(q.a); li.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; const k = +b.dataset.k; show(k); if (k === q.a && !st.qz.includes(i)) { st.qz.push(i); save(); } }); });
  $('.rail').addEventListener('click', e => { const a = e.target.closest('[data-s]'); if (a) { e.preventDefault(); $('#' + a.dataset.s).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const id = e.target.id, k = SEC.findIndex(s => s[0] === id); $$('.rail a').forEach((a, i) => { a.classList.toggle('on', i === k); a.classList.toggle('pa', i < k); }); bar.textContent = `${nm(n)}. ${SEC[k][1]}`; $('#prog').style.width = `${(k + 1) / SEC.length * 100}%`; } }), { rootMargin: '-30% 0px -65% 0px' });
  $$('.sec').forEach(s => io.observe(s));
}
const tog = (arr, i, on) => on ? (arr.includes(i) ? arr : [...arr, i]) : arr.filter(x => x !== i);
app.addEventListener('change', e => { const n = cur(); if (!n || !D.LESSONS[n]) return; const st = les(n), t = e.target; if (t.dataset.st) st.st = tog(st.st, +t.dataset.st, t.checked); if (t.dataset.ck) st.ck = tog(st.ck, +t.dataset.ck, t.checked); save(); });
app.addEventListener('input', e => { if (e.target.id === 'note') { les(cur()).note = e.target.value; save(); } if (e.target.dataset.sc) { S.sc = S.sc || {}; S.sc[e.target.dataset.sc] = +e.target.value; save(); scoreSum(); } });
app.addEventListener('click', e => {
  const c = e.target.closest('[data-cp]'); if (c) copy(jobText(prompts[+c.dataset.cp]), c);
  const t = e.target.closest('[data-tool]'); if (t && t.tagName === 'BUTTON') { S.tool = t.dataset.tool; save(); app.dataset.tool = S.tool; $$('.tool button').forEach(b => b.setAttribute('aria-pressed', b === t)); }
  const f = e.target.closest('[data-file]'); if (f) down(f.dataset.file, D.FILES[f.dataset.file]);
  const n = cur();
  if (e.target.id === 'coach') { const m = meta(n), L = D.LESSONS[n], st = les(n); copy(`나는 AI 업무 자동화를 배우는 비전공자야. 아래는 오늘 만든 "${m.out}"이야. 친절하지만 꼼꼼한 코치로서 검사해 줘.\n\n오늘의 목표: ${m.goal}\n살펴볼 기준:\n${L.done.map(d => '- ' + d).join('\n')}\n\n1. 기준마다 "됨 / 아직"과, 그렇게 본 까닭이 된 내 문장을 옮겨 적어.\n2. 잘한 점 하나, 고칠 점 두 개를 쉬운 말로 알려 줘.\n3. 다시 써 주지 말고, 내가 고칠 수 있게 질문을 하나 해 줘.\n4. 내 글에 이름, 전화번호 같은 개인정보가 있으면 먼저 알려 줘.\n\n[내 결과물]\n${st.note.trim() || '(여기에 결과물을 붙여 넣기)'}`, e.target); }
  if (e.target.id === 'fin') { const L = D.LESSONS[n], st = les(n), a = L.quiz.length - st.qz.length, b = L.done.length - st.ck.length; if (a || b) { $('#fmsg').textContent = `아직 남은 것이 있습니다. ${[a ? `확인 문제 ${a}개` : '', b ? `살펴보기 ${b}개` : ''].filter(Boolean).join(', ')}를 마치면 됩니다.`; } else { st.fin = st.fin || new Date().toLocaleDateString('sv'); save(); e.target.textContent = '마친 강입니다'; $('#fmsg').textContent = `${n > 15 ? nm(n) + ', 끝까지' : n + '강을'} 마쳤습니다. 수고하셨습니다.`; } }
  if (e.target.id === 'dlall') down('내_결과물.md', allNotes());
  if (e.target.id === 'retry') route();
  if (e.target.id === 'wipe' && confirm(R ? '적어 둔 내용과 진도를 모두 지울까요? 다른 기기에서도 지워지고, 되돌릴 수 없습니다.' : '이 브라우저에 적어 둔 내용을 모두 지울까요? 되돌릴 수 없습니다.')) { S = { ...JSON.parse(JSON.stringify(NEW)), size: S.size }; save(); route(); }
});
const refreshJob = () => { $$('.pbox').forEach((b, i) => { $('pre', b).innerHTML = esc(jobText(prompts[i])).replace(/\[[^\]\n]{2,40}\]/g, '<mark>$&</mark>'); }); };

function files() {
  document.title = `연습 자료 | ${D.COURSE.name}`; bar.textContent = '';
  const k = Object.keys(D.FILES);
  app.innerHTML = `<section class="pgh">${img(29)}<div><h1 tabindex="-1">연습 자료</h1><p>가상의 문구 회사 "도담문구"의 자료입니다. 모두 지어낸 것이라 마음 놓고 AI에 넣어도 됩니다.${D.trial ? ' 체험판에는 2강에서 쓰는 파일만 있습니다.' : ''}</p></div></section><div class="fls">${mapj(k, f => `<article><div class="sh"><div><h2>${f}</h2><p>${D.FILE_NOTE[f]}</p></div><button type="button" class="btn go" data-file="${f}">내려받기</button></div><details><summary>내용 보기</summary><pre>${esc(D.FILES[f])}</pre></details></article>`)}</div>`;
}
const CRIT = [['일의 범위', '들어가는 자료와 나오는 결과가 한 줄씩 적혀 있다'], ['근거', '숫자와 문장마다 어디서 왔는지 댈 수 있다'], ['다시 쓰기', '스킬이나 주문서로 다른 주에도 같은 결과가 난다'], ['안전', '보내기, 지우기, 돈은 사람이 누르고 끄는 법이 있다'], ['효과', '확인하는 시간까지 넣어 전후를 쟀다']];
const allNotes = () => `# AI·AX 자동화 결과물\n\n내 업무: ${S.job || '정하지 않음'}\n\n` + D.LIST.filter(l => open(l.n)).map(l => `## ${l.n}강. ${l.out}\n마친 날: ${S.les[l.n]?.fin || '아직'}\n\n${S.les[l.n]?.note?.trim() || '(비어 있음)'}\n`).join('\n') + PL.filter(l => S.les[l.n]?.note?.trim()).map(l => `\n## ${l.tag}. ${l.out}\n\n${S.les[l.n].note.trim()}\n`).join('');
const scoreSum = () => { const t = CRIT.reduce((s, c, i) => s + (S.sc?.[i] || 0), 0), e = $('#sum'); if (e) e.textContent = `${t}점 / 10점${t >= 8 ? '. 수료작으로 내도 좋습니다.' : ''}`; };
function outs() {
  document.title = `내 결과물 | ${D.COURSE.name}`; bar.textContent = '';
  app.innerHTML = `<section class="pgh">${img(39)}<div><h1 tabindex="-1">내 결과물</h1><p>강마다 적어 둔 것을 한 파일로 모읍니다. ${R ? `교실에 저장되어 있습니다. ${R.test ? '' : kd(R.until) + '까지 볼 수 있으니, 그 전에 내려받아 두세요.'}` : '이 브라우저에만 저장되니, 가끔 내려받아 두세요.'}</p><p class="bt"><button type="button" class="btn go" id="dlall">한 파일로 내려받기</button><button type="button" class="btn txt" id="wipe">모두 지우기</button></p></div></section>
  <ol class="ol">${mapj([...D.LIST, ...PL].filter(l => open(l.n)), l => { const t = S.les[l.n]?.note?.trim(); return `<li><a href="${link(l.n)}"><span class="no">${l.n > 15 ? (l.n === 16 ? '준' : '+' + (l.n - 16)) : l.n}</span><span><b>${l.out}</b><small>${t ? esc(t.slice(0, 80)) : '아직 적지 않았습니다'}</small></span><em>${isFin(l.n) ? '마침' : ''}</em></a></li>`; })}</ol>
  ${D.trial ? '' : `<section class="crit"><h2>수료작 스스로 채점하기</h2><p>0점은 없음, 1점은 조금, 2점은 분명히 있음입니다.</p>${mapj(CRIT, (c, i) => `<label><span><b>${c[0]}</b>${c[1]}</span><select data-sc="${i}">${[0, 1, 2].map(v => `<option value="${v}"${(S.sc?.[i] || 0) === v ? ' selected' : ''}>${v}점</option>`).join('')}</select></label>`)}<p id="sum" aria-live="polite"></p></section>`}`;
  scoreSum();
}
const cur = () => +(location.hash.match(/^#\/l\/(\d+)/) || [])[1] || 0;
async function route(stay) {
  const h = location.hash, n = cur(), y = scrollY; $('#prog').style.width = 0;
  if (n >= 1 && n <= 15 + PL.length) { if (R && !D.LESSONS[n]) { await bring(n); if (location.hash !== h) return; } lesson(n); } else if (h === '#/files') files(); else if (h === '#/out') outs(); else home();
  $$('.top nav a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === (h || '#/')));
  if (stay === true) return scrollTo(0, y);
  scrollTo(0, 0); const t = $('h1', app); if (t && h && h !== '#/') t.focus({ preventScroll: true });
}
const size = () => { document.documentElement.dataset.size = S.size; $$('#sz button').forEach((b, i) => b.setAttribute('aria-pressed', i === S.size)); };
$('#sz').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.size = +b.dataset.z; save(); size(); } });
addEventListener('hashchange', route); size(); route();
if (R) { if (some()) later(300); let out = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { out = Date.now(); push(true); } else if (Date.now() - out > 20000) pull(); }); addEventListener('online', () => push()); }
})();
