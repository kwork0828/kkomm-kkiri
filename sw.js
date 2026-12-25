// 커넥트드림 서비스워커: 항상 인터넷의 최신 파일을 먼저 쓰고(네트워크 우선),
// 인터넷이 끊겼을 때만 마지막으로 본 화면을 보여줘요. /api/ 와 다른 사이트 요청은 건드리지 않아요.
const CACHE = 'kk-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || url.searchParams.has('state')) return; // state는 카카오·네이버·구글에서 돌아온 주소에 붙는다. 한 번만 쓰는 글자라 담아 두지 않는다
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('/') : Response.error())))
  );
});
