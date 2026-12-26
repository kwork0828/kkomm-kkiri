/*!
 * pwa.js · 커넥트드림 앱 설치 도우미
 * - 서비스워커 등록 (오프라인일 때 마지막 화면 보여주기)
 * - [data-kk-install] 버튼을 누르거나 주소에 ?install=1 이 있으면 기기에 맞는 설치 안내 창
 *   · Android·PC(Chrome/Edge/삼성인터넷): beforeinstallprompt 이벤트를 잡아 두었다가 [지금 설치] 버튼으로 바로 설치
 *   · iPhone/iPad: 공유 버튼(□↑) → 홈 화면에 추가 안내
 *   · 이벤트가 아직 없는 브라우저: 브라우저 메뉴(⋮) → 앱 설치 / 홈 화면에 추가 안내
 *   · 카카오톡·인스타 등 앱 안 브라우저: 외부 브라우저로 열기 안내
 * - 이미 앱으로 실행 중이면(standalone) 설치 버튼·안내를 숨긴다
 * 추적·개인정보 수집 없음.
 */
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }

  var root = document.documentElement;
  var deferred = null;
  var ua = navigator.userAgent;
  var inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|Line\/|DaumApps|Threads/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  var mq = window.matchMedia ? matchMedia('(display-mode: standalone)') : null;

  function isStandalone() { return (mq && mq.matches) || navigator.standalone === true; }
  function syncStandalone() { root.classList.toggle('kk-standalone', isStandalone()); }
  syncStandalone();
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', syncStandalone); else if (mq.addListener) mq.addListener(syncStandalone); }

  var st = document.createElement('style');
  st.textContent = 'html.kk-standalone [data-kk-install]{display:none!important}';
  document.head.appendChild(st);

  var css = '#kk-ins{position:fixed;inset:0;z-index:2147483000;background:rgba(11,26,20,.55);display:flex;align-items:flex-end;justify-content:center;font-family:Pretendard,"Malgun Gothic","Apple SD Gothic Neo",sans-serif}' +
    '@media(min-width:640px){#kk-ins{align-items:center;padding:20px}}' +
    '#kk-ins .b{background:#f7f7f1;color:#13201a;width:100%;max-width:420px;border-radius:24px 24px 0 0;padding:24px 24px calc(24px + env(safe-area-inset-bottom));box-shadow:0 20px 60px rgba(0,0,0,.3);max-height:92vh;overflow:auto}' +
    '@media(min-width:640px){#kk-ins .b{border-radius:24px;padding:28px}}' +
    '#kk-ins .k{display:inline-block;margin:0 0 10px;padding:5px 12px;border-radius:999px;background:#e9fbbf;color:#1d5544;font-size:13px;font-weight:800;line-height:1.4}' +
    '#kk-ins h2{margin:0;font-size:21px;font-weight:900;letter-spacing:-.04em;line-height:1.3}' +
    '#kk-ins p{margin:10px 0 0;font-size:15px;line-height:1.65;color:#4d5a53}' +
    '#kk-ins ol{margin:16px 0 0;padding:0;list-style:none;display:grid;gap:8px;counter-reset:ins}' +
    '#kk-ins li{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e0e5dc;border-radius:14px;padding:12px 14px;font-size:15px;font-weight:700;line-height:1.45}' +
    '#kk-ins li:before{counter-increment:ins;content:counter(ins);flex:none;width:24px;height:24px;border-radius:999px;background:#1d5544;color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center}' +
    '#kk-ins .r{display:flex;gap:8px;margin-top:20px}' +
    '#kk-ins button{flex:1;min-height:50px;padding:10px 14px;border-radius:999px;font:inherit;font-size:16px;font-weight:800;cursor:pointer;border:1.5px solid #13201a;background:#fff;color:#13201a}' +
    '#kk-ins button:hover{background:#e9fbbf}' +
    '#kk-ins .p{background:#13201a;color:#fff}#kk-ins .p:hover{background:#1d5544;border-color:#1d5544}' +
    '#kk-ins .p:disabled{opacity:.45;cursor:default}';

  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }
  var prevOverflow = '';
  function onKey(e) { if (e.key === 'Escape') close(); }
  function close() {
    var m = document.getElementById('kk-ins');
    if (m) m.remove();
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = prevOverflow;
  }
  function toast(t) {
    var x = el('<div role="status" style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#112923;color:#fff;padding:12px 18px;border-radius:999px;z-index:2147483001;font-weight:700;font-size:15px;max-width:calc(100% - 32px)">' + t + '</div>');
    document.body.appendChild(x);
    setTimeout(function () { x.remove(); }, 2600);
  }

  function body() {
    if (inApp) {
      return '<p class="k">브라우저에서 열어 주세요</p>' +
        '<h2 id="kk-ins-t">앱처럼 설치하려면 브라우저로 열어요</h2>' +
        '<p>카카오톡·인스타그램 안에서는 홈 화면에 추가가 안 돼요. ' + (ios ? 'Safari' : 'Chrome') + '에서 이 주소를 열어 주세요.</p>' +
        (android ? '<div class="r"><button type="button" class="p" id="kk-ext">Chrome으로 열기</button></div>'
                 : '<ol><li>오른쪽 위 <b>더보기 메뉴</b> → <b>' + (ios ? 'Safari' : 'Chrome') + '으로 열기</b></li><li>화면 아래 <b>공유 버튼(□↑)</b> → <b>홈 화면에 추가</b></li></ol>') +
        '<div class="r"><button type="button" class="s" id="kk-copy">주소 복사</button><button type="button" class="s" id="kk-x">닫기</button></div>';
    }
    if (ios) {
      return '<p class="k">Safari · 홈 화면에 추가</p>' +
        '<h2 id="kk-ins-t">커넥트드림을 앱으로 설치</h2>' +
        '<p>하단 공유 버튼(□↑) → 홈 화면에 추가를 누르면 주소창 없이 앱처럼 쓸 수 있어요.</p>' +
        '<ol><li>화면 아래 <b>공유 버튼(□↑)</b> 누르기</li><li><b>홈 화면에 추가</b> 누르기</li><li>오른쪽 위 <b>추가</b> 누르기</li></ol>' +
        '<div class="r"><button type="button" class="p" id="kk-x">확인</button></div>';
    }
    if (deferred) {
      return '<p class="k">' + (android ? '휴대폰 홈 화면' : '바탕화면·시작 메뉴') + '</p>' +
        '<h2 id="kk-ins-t">커넥트드림을 앱으로 설치</h2>' +
        '<p>' + (android ? '휴대폰 홈 화면' : '바탕화면과 시작 메뉴') + '에 아이콘이 생기고, 주소창 없이 앱처럼 바로 열 수 있어요.</p>' +
        '<div class="r"><button type="button" class="s" id="kk-x">나중에</button><button type="button" class="p" id="kk-ins-go">지금 설치</button></div>';
    }
    return '<p class="k">설치 안내</p>' +
      '<h2 id="kk-ins-t">커넥트드림을 앱으로 설치</h2>' +
      '<p>' + (android ? '휴대폰 홈 화면' : '바탕화면과 시작 메뉴') + '에 아이콘이 생기고, 주소창 없이 앱처럼 바로 열 수 있어요.</p>' +
      '<ol><li>브라우저 오른쪽 위 <b>메뉴(<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="vertical-align:-2px"><circle cx="12" cy="5" r="2.3"/><circle cx="12" cy="12" r="2.3"/><circle cx="12" cy="19" r="2.3"/></svg>)</b> 누르기</li><li><b>앱 설치</b> 또는 <b>홈 화면에 추가</b> 누르기</li></ol>' +
      (android ? '' : '<p style="font-size:13px">주소창 오른쪽에 보이는 설치 아이콘을 눌러도 돼요.</p>') +
      '<div class="r"><button type="button" class="p" id="kk-x">확인</button></div>';
  }

  function show() {
    close();
    if (isStandalone()) { toast('이미 앱으로 실행 중이에요.'); return; }
    var m = el('<div id="kk-ins" role="dialog" aria-modal="true" aria-labelledby="kk-ins-t"><style>' + css + '</style><div class="b">' + body() + '</div></div>');
    document.body.appendChild(m);
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    var go = document.getElementById('kk-ins-go');
    if (go) go.onclick = function () {
      if (!deferred) return;
      var p = deferred; deferred = null;
      go.disabled = true; go.textContent = '확인 중…';
      p.prompt();
      p.userChoice.then(function (r) {
        close();
        if (r && r.outcome === 'dismissed') toast('설치를 취소했어요. 필요할 때 다시 설치할 수 있어요.');
      }).catch(function () { close(); });
    };
    var x = document.getElementById('kk-x');
    if (x) { x.onclick = close; x.focus(); }
    var ext = document.getElementById('kk-ext');
    if (ext) ext.onclick = function () {
      var u = new URL(location.href);
      location.href = 'intent://' + u.host + u.pathname + u.search + '#Intent;scheme=https;package=com.android.chrome;end';
    };
    var cp = document.getElementById('kk-copy');
    if (cp) cp.onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(location.origin + location.pathname).then(function () { toast('주소를 복사했어요'); });
    };
  }
  window.kkInstall = show;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (document.getElementById('kk-ins')) show();
  });
  window.addEventListener('appinstalled', function () {
    root.classList.add('kk-standalone');
    close();
    toast('설치가 끝났어요. 홈 화면에서 열어 보세요.');
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-kk-install]');
    if (t) { e.preventDefault(); show(); }
  });

  var params = new URLSearchParams(location.search);
  if (params.get('install') === '1' && !isStandalone()) {
    params.delete('install');
    history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(show, 400); });
    else setTimeout(show, 400);
  }
})();
