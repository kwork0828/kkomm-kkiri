/*!
 * pwa.js · 꿈끼리AI 앱 설치 도우미 (빌더 마리아 bm-install.js 기반)
 * - 서비스워커 등록 (오프라인일 때 마지막 화면 보여주기)
 * - 주소에 ?install=1 이 있거나, data-kk-install 버튼을 누르면 기기에 맞는 설치 안내 창
 *   · Android·PC(Chrome/Edge): [설치] 버튼으로 바로 설치
 *   · iPhone/iPad: 공유 → 홈 화면에 추가 안내
 *   · 카카오톡·인스타 등 앱 안 브라우저: 외부 브라우저로 열기 안내
 * 추적·개인정보 수집 없음.
 */
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }

  var deferred = null;
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var ua = navigator.userAgent;
  var inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|Line\/|DaumApps|Threads/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    var b = document.getElementById('kk-ins-go'); if (b) { b.disabled = false; b.textContent = '설치'; }
  });
  window.addEventListener('appinstalled', function () { close(); toast('설치가 끝났어요. 홈 화면에서 열어 보세요.'); });

  var css = '#kk-ins{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;font-family:Pretendard,"Malgun Gothic",sans-serif}' +
    '@media(min-width:640px){#kk-ins{align-items:center}}' +
    '#kk-ins .b{background:#f7f7f1;color:#182920;width:100%;max-width:420px;border-radius:22px 22px 0 0;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
    '@media(min-width:640px){#kk-ins .b{border-radius:22px}}' +
    '#kk-ins h2{margin:0;font-size:20px;font-weight:850;letter-spacing:-.04em}#kk-ins p{margin:8px 0 0;line-height:1.6;color:#455e53}' +
    '#kk-ins ol{margin:14px 0 0;padding:0;list-style:none;display:grid;gap:8px}#kk-ins li{background:#eaf0e5;border-radius:12px;padding:12px 14px;font-weight:700}' +
    '#kk-ins .r{display:flex;gap:8px;margin-top:18px}#kk-ins button{flex:1;min-height:48px;border-radius:12px;font-size:16px;font-weight:800;cursor:pointer;border:0}' +
    '#kk-ins .p{background:#1d5544;color:#fff}#kk-ins .p:disabled{opacity:.5}#kk-ins .s{background:#fff;border:1px solid #d7ded2;color:#182920}';

  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }
  function close() { var m = document.getElementById('kk-ins'); if (m) m.remove(); }
  function toast(t) { var x = el('<div role="status" style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#112923;color:#fff;padding:12px 18px;border-radius:999px;z-index:2147483001;font-weight:700">' + t + '</div>'); document.body.appendChild(x); setTimeout(function () { x.remove(); }, 2500); }

  function show() {
    close();
    if (standalone) { toast('이미 앱으로 실행 중이에요.'); return; }
    var body;
    if (inApp) {
      body = '<p>카카오톡·인스타그램 안에서는 설치가 안 돼요. ' + (ios ? 'Safari' : 'Chrome') + '로 열어 주세요.</p>' +
        (android ? '<div class="r"><button class="p" id="kk-ext">Chrome으로 열기</button></div>'
                 : '<ol><li>1. 오른쪽 아래 ⋯ 메뉴</li><li>2. ‘Safari로 열기’</li><li>3. 공유 → 홈 화면에 추가</li></ol>') +
        '<div class="r"><button class="s" id="kk-copy">주소 복사</button><button class="s" id="kk-x">닫기</button></div>';
    } else if (ios) {
      body = '<p>Safari에서 두 번만 누르면 홈 화면에 앱처럼 설치돼요.</p><ol><li>1. 화면 아래 공유 버튼 <b>⬆︎</b></li><li>2. ‘홈 화면에 추가’ → 추가</li></ol><div class="r"><button class="s" id="kk-x">확인</button></div>';
    } else {
      body = '<p>' + (android ? '휴대폰 홈 화면' : '바탕화면과 시작 메뉴') + '에 아이콘이 생기고, 앱처럼 바로 열 수 있어요.</p>' +
        '<div class="r"><button class="s" id="kk-x">나중에</button><button class="p" id="kk-ins-go" ' + (deferred ? '' : 'disabled') + '>' + (deferred ? '설치' : '준비 중…') + '</button></div>' +
        '<p id="kk-hint" style="font-size:13px;display:none">설치 버튼이 켜지지 않으면 ' + (android ? '오른쪽 위 ⋮ → 앱 설치' : '주소창 오른쪽 설치 아이콘(⊕)') + '을 눌러 주세요.</p>';
    }
    var m = el('<div id="kk-ins" role="dialog" aria-modal="true" aria-label="꿈끼리AI 설치"><style>' + css + '</style><div class="b"><h2>꿈끼리AI 앱으로 설치하기</h2>' + body + '</div></div>');
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
    var x = document.getElementById('kk-x'); if (x) { x.onclick = close; x.focus(); }
    var go = document.getElementById('kk-ins-go');
    if (go) {
      go.onclick = function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; close(); }); };
      setTimeout(function () { if (!deferred) { var h = document.getElementById('kk-hint'); if (h) h.style.display = 'block'; } }, 3000);
    }
    var ext = document.getElementById('kk-ext');
    if (ext) ext.onclick = function () { var u = new URL(location.href); location.href = 'intent://' + u.host + u.pathname + '#Intent;scheme=https;package=com.android.chrome;end'; };
    var cp = document.getElementById('kk-copy');
    if (cp) cp.onclick = function () { navigator.clipboard && navigator.clipboard.writeText(location.origin + location.pathname).then(function () { toast('주소를 복사했어요'); }); };
  }
  window.kkInstall = show;

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-kk-install]');
    if (t) { e.preventDefault(); show(); }
  });

  var params = new URLSearchParams(location.search);
  if (params.get('install') === '1' && !standalone) {
    params.delete('install');
    history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(show, 400); });
    else setTimeout(show, 400);
  }
})();
