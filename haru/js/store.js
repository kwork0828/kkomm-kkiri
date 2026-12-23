/* 하루 한 장 - 학습 기록 (이 컴퓨터 안에만 저장) */
(function () {
  const KEY = 'hanjang.v1';
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => { d = d ? new Date(d) : new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const dayOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const blank = () => ({ v: 1, updatedAt: 0, profile: { name: '', dream: '', level: 'first', days: [1, 2, 3, 4, 5, 6], tone: 'warm' }, ui: { size: 0, theme: 'paper', rate: 0.95, model: 'sonnet', free: false }, startedAt: '', lessons: {}, projects: {}, cards: {}, log: [], weekly: {} });
  const merge = s => { const b = blank(); s = s && typeof s === 'object' ? s : {}; for (const k of Object.keys(b)) if (s[k] === undefined || s[k] === null) s[k] = b[k]; s.profile = Object.assign(b.profile, s.profile); s.ui = Object.assign(b.ui, s.ui); return s; };

  const Store = {
    s: blank(), server: null, _t: null,
    load() { try { this.s = merge(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { this.s = blank(); } return this.s; },
    save() {
      this.s.updatedAt = Date.now();
      try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) { this.full = true; }
      if (this.server) { clearTimeout(this._t); this._t = setTimeout(() => this.push(), 500); }
    },
    push() { return fetch('/api/state', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-hanjang': '1' }, body: JSON.stringify(this.s), keepalive: JSON.stringify(this.s).length < 60000 }).catch(() => {}); },
    notes(list) { return fetch('/api/notes', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-hanjang': '1' }, body: JSON.stringify(list) }).catch(() => {}); },
    async connect() { // 로컬 코치 서버가 켜져 있으면 파일에 저장된 기록과 맞춘다
      if (window.HANJANG_STATIC || !/^http/.test(location.protocol)) return null;
      try {
        const h = await (await fetch('/api/health', { headers: { 'x-hanjang': '1' } })).json();
        if (!h || h.app !== 'hanjang') return null;
        this.server = h;
        const f = await (await fetch('/api/state', { headers: { 'x-hanjang': '1' } })).json();
        if (f && f.updatedAt > (this.s.updatedAt || 0)) { this.s = merge(f); localStorage.setItem(KEY, JSON.stringify(this.s)); }
        else if (this.s.updatedAt) this.push();
        return h;
      } catch (e) { return null; }
    },
    replace(o) { if (!o || o.v !== 1 || typeof o.lessons !== 'object') throw new Error('학습 기록 파일이 아닙니다.'); this.s = merge(o); this.save(); },
    reset() { this.s = blank(); this.save(); },
    rec(id) { const L = this.s.lessons; if (!L[id]) L[id] = { step: 0, reached: 0, done: false, verdict: '', at: ymd(), sec: 0, quiz: {}, explain: '', mood: '', checks: {}, memo: {}, feedbacks: [], thread: [] }; return L[id]; },
    proj(id) { const P = this.s.projects; if (!P[id]) P[id] = { versions: [], cur: -1 }; return P[id]; }
  };

  /* 연속 공부: 공부하기로 한 요일만 센다. 빠진 날은 그 주의 휴식카드 1장이 막아 준다. */
  Store.streak = function (dates, days, today) {
    const set = new Set(dates); if (!set.size) return { n: 0, cardUsed: false };
    const first = [...set].sort()[0]; const t = today || ymd();
    const wk = d => { const m = new Date(d); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return ymd(m); };
    let n = 0; const used = {};
    for (let d = dayOf(first); ymd(d) <= t; d.setDate(d.getDate() + 1)) {
      const k = ymd(d); const plan = days.includes(d.getDay());
      if (set.has(k)) n++;
      else if (plan && k !== t) { const w = wk(d); if (!used[w]) used[w] = 1; else { n = 0; } }
    }
    return { n, cardUsed: !!used[wk(dayOf(t))] };
  };

  /* 되짚기: 1, 3, 7, 15, 30장 앞에서 배운 것을 한 문제씩 묻는다. 지난번에 틀린 문제가 먼저 나온다. (장 번호 기준, 하루 3~5문제) */
  const GAP = [1, 3, 7, 15, 30];
  Store.learnCard = function (key, no) { if (!this.s.cards[key]) this.s.cards[key] = { no, seen: 0, ok: 0, miss: false }; };
  Store.gradeCard = function (key, ok) { const c = this.s.cards[key]; if (!c) return; c.seen = (c.seen || 0) + 1; if (ok) c.ok = (c.ok || 0) + 1; c.miss = !ok; };
  Store.dueCards = function (no) {
    const all = Object.entries(this.s.cards).map(([k, c]) => Object.assign({}, c, { k })).filter(c => c.no < no);
    const out = [], add = c => { if (c && !out.includes(c.k) && out.length < 5) out.push(c.k); };
    all.filter(c => c.miss).sort((a, b) => a.no - b.no).slice(0, 2).forEach(add);
    GAP.forEach(g => add(all.filter(c => c.no === no - g && !out.includes(c.k)).sort((a, b) => a.seen - b.seen || (a.k < b.k ? -1 : 1))[0]));
    all.filter(c => !out.includes(c.k)).sort((a, b) => a.seen - b.seen || b.no - a.no || (a.k < b.k ? -1 : 1)).forEach(c => { if (out.length < 3) add(c); });
    return out;
  };

  Store.ymd = ymd; Store.dayOf = dayOf; Store.blank = blank; Store.merge = merge;
  window.Store = Store;
})();
