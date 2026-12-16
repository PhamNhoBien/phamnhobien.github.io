/* Phung su nhan tai - service worker chi de hien thong bao tren man hinh (16/12/2026).
   Khong co fetch handler: khong luu tam app, khong dung toi so lieu. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    for (var i = 0; i < L.length; i++) { if (L[i].url.indexOf(self.registration.scope) === 0 && 'focus' in L[i]) return L[i].focus(); }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
