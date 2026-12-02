// مهم: غيّري VERSION مع كل نشر جديد عشان المتصفح يحدّث اللعبة
const VERSION = 'v2.11.10';
const C = 'lqma-' + VERSION;
const CORE = ['./', 'index.html', 'game.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(CORE.map(u => fetch(new Request(u, { cache: 'reload' })).then(r => c.put(u, r))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const netFirst = e.request.mode === 'navigate'
    || url.pathname.endsWith('/')
    || url.pathname.endsWith('/index.html')
    || url.pathname.endsWith('/game.js')
    || url.pathname.endsWith('/sw.js');
  if (netFirst) {
    // الشبكة أولاً لصفحة اللعبة وملفاتها عشان أي تحديث يوصل فورًا، مع رجوع للكاش لو مفيش نت
    e.respondWith(
      fetch(e.request.url, { cache: 'no-store' }).then(resp => {
        const cp = resp.clone();
        caches.open(C).then(c => c.put(e.request, cp));
        return resp;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
  } else {
    // الأيقونات والملفات الثابتة من الكاش أولاً
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(resp => {
        const cp = resp.clone();
        caches.open(C).then(c => c.put(e.request, cp));
        return resp;
      }))
    );
  }
});
