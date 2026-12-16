/* Phung su nhan tai - service worker de hien thong bao tren man hinh (16/12/2026).
   16/12/2026 (anh giao): them Web Push - may chu gui thong bao ca khi app da dong han; so tren bieu tuong = so ghi nhan chua xem.
   Khong co fetch handler: khong luu tam app, khong dung toi so lieu. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
/* 16/12/2026: Chrome Android ban cu can service worker co fetch handler moi cho 'Cai dat ung dung'. Chi bat trang mo app (navigate) cung nguon, lay thang tu mang, khong luu tam, khong cham so lieu. */
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.mode !== 'navigate' || r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).catch(function () { return new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><p style="font:16px system-ui;padding:24px">Mất mạng. Kiểm tra wifi hoặc 4G rồi mở lại app Nhân tài.</p>', { headers: { 'content-type': 'text/html; charset=utf-8' } }); }));
});
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Phụng sự nhân tài', body: e.data ? e.data.text() : '' }; }
  var tab = d.tab === 'gv' || d.tab === 'cg' ? d.tab : '';
  var viec = [self.registration.showNotification(d.title || 'Phụng sự nhân tài', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-180.png', tag: d.tag || 'pnt', renotify: true,
    vibrate: [200, 100, 200], data: { url: self.registration.scope + (tab ? '#tab=' + tab : ''), tab: tab }
  })];
  try {
    var n = Number(d.badge);
    if (isFinite(n) && self.navigator) {
      if (n > 0 && self.navigator.setAppBadge) viec.push(self.navigator.setAppBadge(n).catch(function () {}));
      else if (n === 0 && self.navigator.clearAppBadge) viec.push(self.navigator.clearAppBadge().catch(function () {}));
    }
  } catch (x) { /* may khong ho tro so tren bieu tuong */ }
  e.waitUntil(Promise.all(viec));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var dt = e.notification.data || {}, url = dt.url || self.registration.scope, tab = dt.tab || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    for (var i = 0; i < L.length; i++) {
      if (L[i].url.indexOf(self.registration.scope) === 0 && 'focus' in L[i]) { if (tab) L[i].postMessage({ pnt_tab: tab }); return L[i].focus(); }
    }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
