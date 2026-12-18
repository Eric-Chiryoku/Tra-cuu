/* Bản cũ của trang dùng service worker để chạy offline. File này gỡ bộ nhớ đệm cũ
   để mọi máy tự tải phiên bản mới, sau đó tự hủy đăng ký. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
  })());
});
