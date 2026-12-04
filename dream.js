(() => {
  'use strict';
  const q = (id) => document.getElementById(id);
  const cfg = window.DREAM_BRAND || {};
  const safeLink = (str) => {
    try { const u = new URL(str); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null; } catch { return null; }
  };
  const profile = safeLink(cfg.profileUrl) || q('profile-link').href;
  q('profile-link').href = profile;
  const company = safeLink(cfg.businessUrl);
  q('business-link').href = company || profile;
  if (company) q('business-link').textContent = '기업·기관 출강 문의 ↗';
  const youtube = safeLink(cfg.youtubeUrl);
  if (youtube) q('youtube-link').href = youtube;
  const enroll = safeLink(cfg.checkoutUrl);
  const waitlist = safeLink(cfg.waitlistUrl);
  const facts = typeof cfg.courseFacts === 'string' ? cfg.courseFacts.trim() : '';
  const cta = q('course-cta');
  
  if (enroll && facts) {
    cta.href = enroll;
    cta.textContent = '수강 신청 안내 보기 ↗';
    q('course-state').textContent = '모집 중';
    q('course-facts').textContent = facts;
    q('course-state').parentElement.firstElementChild.textContent = facts;
    q('course-note').textContent = '수강 조건과 환불 안내를 판매 페이지에서 확인하세요.';
  } else if (waitlist) {
    cta.href = waitlist;
    cta.textContent = '모집 소식 신청하기 ↗';
    q('course-note').textContent = '연락처는 신청 페이지에서 직접 입력합니다. 지금은 결제하지 않습니다.';
  }
  
})();

(() => {const links=[...document.querySelectorAll('.pinned-nav a')];const update=()=>{for(const a of links){if(a.hash && a.hash===location.hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}};update();addEventListener('hashchange',update)})();
