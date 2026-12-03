// 게임 규칙 (화면과 분리된 순수 계산만 담는다 → 테스트하기 쉬움)
(function (root) {
  const DAY_XP = { 1: 100, 2: 100, 3: 100, 4: 150, 5: 150, 6: 150, 7: 200, 8: 250 };
  const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7, 8];
  const FREE_DAYS = [1, 2, 3, 4, 5, 6, 7]; // 그린솔루션 수업에서 함께 실습한 날 (나머지는 인증키 필요)

  const LEVELS = [
    { lv: 1, min: 0, name: '씨앗', icon: '🌰' },
    { lv: 2, min: 200, name: '새싹', icon: '🌱' },
    { lv: 3, min: 500, name: '줄기', icon: '🌿' },
    { lv: 4, min: 800, name: '나무', icon: '🌳' },
    { lv: 5, min: 1200, name: '숲지기', icon: '🏆' },
  ];

  const BADGES = [
    { id: 'security', day: 1, icon: '🔐', name: '보안 설정 완료' },
    { id: 'prompt', day: 2, icon: '🧩', name: '프롬프트 설계자' },
    { id: 'voice', day: 3, icon: '🎙️', name: '말로 일하기' },
    { id: 'form', day: 4, icon: '📐', name: '양식 장인' },
    { id: 'mail', day: 5, icon: '📨', name: '메일→보고서' },
    { id: 'fact', day: 6, icon: '🔍', name: '팩트 체커' },
    { id: 'research', day: 7, icon: '📚', name: '리서처' },
    { id: 'ppt', day: 8, icon: '📊', name: 'PPT 제작자' },
    { id: 'graduate', day: null, icon: '🎓', name: '1주차 수료' },
  ];

  const START_GAP = 2;

  function totalXP(doneDays) {
    return doneDays.reduce((s, d) => s + (DAY_XP[d] || 0), 0);
  }

  function levelOf(xp) {
    let cur = LEVELS[0];
    for (const l of LEVELS) if (xp >= l.min) cur = l;
    return cur;
  }

  function levelProgress(xp) {
    const cur = levelOf(xp);
    const next = LEVELS.find((l) => l.lv === cur.lv + 1);
    if (!next) return { cur, next: null, toNext: 0, pct: 100 };
    const pct = Math.floor(((xp - cur.min) / (next.min - cur.min)) * 100);
    return { cur, next, toNext: next.min - xp, pct };
  }

  function earnedBadges(doneDays) {
    const ids = BADGES.filter((b) => b.day && doneDays.includes(b.day)).map((b) => b.id);
    if (ALL_DAYS.every((d) => doneDays.includes(d))) ids.push('graduate');
    return ids;
  }

  function isUnlocked(dayNum, hasKey) {
    return FREE_DAYS.includes(dayNum) || !!hasKey;
  }

  // ---------- 인증키 ----------
  // 키 원문은 사이트에 올리지 않고, 지문(SHA-256 해시)만 올린다 → 사이트 코드를 봐도 키를 알 수 없음
  const KEY_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 헷갈리는 0 O 1 I L 제외
  const cryptoObj = () => (typeof crypto !== 'undefined' ? crypto : require('crypto').webcrypto);

  function normalizeKey(k) {
    return String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  function makeKey() {
    const buf = new Uint8Array(8);
    cryptoObj().getRandomValues(buf);
    const s = Array.from(buf, (b) => KEY_CHARS[b % KEY_CHARS.length]).join('');
    return 'GRN-' + s.slice(0, 4) + '-' + s.slice(4);
  }

  async function hashKey(k) {
    const data = new TextEncoder().encode(normalizeKey(k));
    const digest = await cryptoObj().subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function verifyKey(input, hashes) {
    if (!normalizeKey(input)) return false;
    return hashes.includes(await hashKey(input));
  }

  // 날짜 문자열(YYYY-MM-DD) 사이의 일수
  function daysBetween(a, b) {
    const t = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
    return Math.round((t(b) - t(a)) / 86400000);
  }

  // 추격전: 시작 2칸 앞 / 실습 1개 = 내가 +1칸 / 실습 없이 지나간 날 = 애굽 병거 +1칸
  // (오늘은 아직 기회가 있으니 '지나간 날'에서 뺀다)
  function chase({ completedDates, startDate, today }) {
    if (!startDate) return { gap: START_GAP, caught: false, missed: 0 };
    const doneSet = new Set(completedDates);
    let missed = 0;
    for (let d = startDate; d < today; d = shift(d, 1)) if (!doneSet.has(d)) missed++;
    const gap = Math.max(0, START_GAP + completedDates.length - missed);
    return { gap, caught: gap === 0, missed };
  }

  function streak(dates, today) {
    const set = new Set(dates);
    let cursor = set.has(today) ? today : shift(today, -1);
    let n = 0;
    while (set.has(cursor)) { n++; cursor = shift(cursor, -1); }
    return n;
  }

  function shift(s, d) {
    const dt = new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10) + d));
    return dt.toISOString().slice(0, 10);
  }

  // 추격 배너: 내 위치(끝낸 실습 수)와 애굽 병거 위치, 안내 문구
  function chaseView({ done, total, gap, caught }) {
    const runner = done, chaser = done - gap;
    let msg;
    if (done >= total) msg = '🌊 홍해를 건넜어요! 1주차 완주';
    else if (caught) msg = '애굽 병거에 따라잡혔어요! 실습 하나면 다시 달아나요.';
    else msg = `애굽 병거가 ${gap}칸 뒤까지 쫓아왔어요.`;
    return { runner, chaser, msg };
  }

  const api = { chaseView, DAY_XP, LEVELS, BADGES, FREE_DAYS, ALL_DAYS, totalXP, levelOf, levelProgress, earnedBadges, isUnlocked, normalizeKey, makeKey, hashKey, verifyKey, chase, streak, daysBetween };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Game = api;
})(this);
