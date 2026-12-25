/* 내 가계부 서비스 워커: 화면 파일을 저장해 빨리 열고, 웹 알림을 받아 보여줘요. */
const CACHE = 'gagyebu-v24';
const FILES = ['./', './index.html', './app.js', './manifest.webmanifest', './chagok-icon-180.png', './chagok-icon-192.png', './chagok-icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 화면 파일: 새 버전을 먼저 받아 보고, 안 되면 저장해 둔 것
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});

function idb(mode, fn) {
  return new Promise((res, rej) => {
    const o = indexedDB.open('gagyebu', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('kv');
    o.onsuccess = () => { const tx = o.result.transaction('kv', mode); const r = fn(tx.objectStore('kv')); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); };
    o.onerror = () => rej(o.error);
  });
}
// 서버는 내용 없이 "새 알림 있음" 신호만 보내요. 여기서 내 시트의 알림함을 읽어 보여줘요.
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let cfg = null, items = [];
    try { cfg = await idb('readonly', s => s.get('cfg')); } catch (err) { cfg = null; }
    if (cfg && cfg.server && cfg.key) {
      try {
        const r = await fetch(`${cfg.server}?action=inbox&key=${encodeURIComponent(cfg.key)}&since=0&_=${Date.now()}`, { redirect: 'follow', cache: 'no-store' });
        const j = await r.json();
        const all = (j && Array.isArray(j.items)) ? j.items : [];
        const lastT = Number(cfg.lastT) || 0;
        items = lastT ? all.filter(x => (Number(x.t) || 0) > lastT) : all.slice(-1);
        if (!items.length && all.length) items = all.slice(-1);
      } catch (err) { items = []; }
    }
    if (!items.length) return self.registration.showNotification('차곡차곡', { body: '새 기록이 있어요. 눌러서 확인해 보세요.', icon: 'chagok-icon-192.png', badge: 'chagok-icon-192.png', tag: 'gagyebu' });
    for (const it of items) {
      await self.registration.showNotification(String(it.title || '차곡차곡'), { body: String(it.body || ''), icon: 'chagok-icon-192.png', badge: 'chagok-icon-192.png', tag: 'gb' + it.t, data: { t: it.t } });
    }
    try { cfg.lastT = Number(items[items.length - 1].t) || Date.now(); await idb('readwrite', s => s.put(cfg, 'cfg')); } catch (err) { /* 다음에 다시 */ }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) { c.navigate && c.navigate('./#home'); return c.focus(); }
    return self.clients.openWindow('./#home');
  }));
});
