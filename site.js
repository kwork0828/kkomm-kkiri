/* site.js · 모든 페이지 공통 작은 동작 (추적·개인정보 수집 없음)
   1) 상단 메뉴에서 지금 페이지가 보이도록 옆으로 밀어 주기
   2) 떠 있는 상담 버튼은 첫 화면과 문의 칸에서는 숨기기
   3) 휴대폰에서 강사 소개의 긴 목록 접어 두기 */
(function () {
  var d = document, menu = d.querySelector('.kk-menu'), on = menu && menu.querySelector('[aria-current=page]');
  if (on) menu.scrollLeft = Math.max(0, on.offsetLeft - menu.offsetLeft - 20);

  if (matchMedia('(max-width:760px)').matches) d.querySelectorAll('details[data-fold]').forEach(function (x) { x.open = false; });

  var fab = d.querySelector('.h-fab');
  if (fab && 'IntersectionObserver' in window) {
    var seen = new Set(), io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.isIntersecting ? 'add' : 'delete'](e.target); });
      d.body.classList.toggle('fab-off', seen.size > 0);
    });
    d.querySelectorAll('.h-hero,.cd-hero,#business,#contact,.site-footer').forEach(function (x) { io.observe(x); });
  }
})();
