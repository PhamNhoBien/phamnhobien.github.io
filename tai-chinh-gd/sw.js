/* Tai chinh gia dinh - service worker hien thong bao nhac lich (23/12/2026).
   Khong luu tam app, khong cham so lieu. Chi bat trang mo app khi mat mang. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.mode !== 'navigate' || r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).catch(function () { return new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><p style="font:16px system-ui;padding:24px">Mất mạng. Kiểm tra wifi hoặc 4G rồi mở lại app Tài chính gia đình.</p>', { headers: { 'content-type': 'text/html; charset=utf-8' } }); }));
});
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Tài chính gia đình', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Tài chính gia đình', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'tcgd', renotify: true,
    vibrate: [200, 100, 200], data: { url: self.registration.scope + '#lich' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data || {}).url || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    for (var i = 0; i < L.length; i++) if (L[i].url.indexOf(self.registration.scope) === 0 && 'focus' in L[i]) { L[i].postMessage({ tcgd_tab: 'lich' }); return L[i].focus(); }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
