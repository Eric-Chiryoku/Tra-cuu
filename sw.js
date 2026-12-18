/* Service worker: chạy offline cho "Tra cứu thiết bị nhà ga Long Thành".
   Đổi VERSION mỗi khi cập nhật nội dung để điện thoại tải bản mới. */
const VERSION = 'v1-2026-12-18';
const SHELL = 'shell-' + VERSION;   // trang + dữ liệu, tải sẵn khi cài
const MEDIA = 'media-v1';           // bản vẽ, ảnh: lưu dần khi xem (giữ qua các bản)

const PRECACHE = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png',
  './img/hero.jpg',
  './data/devices.json', './data/electrical.json', './data/gates.json', './data/hvac.json',
  './data/hvimg.json', './data/kdimg.json', './data/kiemdinh.json', './data/library.json',
  './data/mab.json', './data/maps.json', './data/om.json', './data/om_text.json', './data/pbb.json',
  './data/plcpos.json', './data/positions.json', './data/thang.json',
  './data/thang_maps.json', './data/vdgs.json',
  './ase/vdgs.html', './ase/apron.jpg',
  './pbb3d/index.html', './pbb3d/model.html', './pbb3d/pbb.json', './pbb3d/img/layout.jpg',
  './vendor/three/three.module.js', './vendor/three/controls/OrbitControls.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

const isPage = u => u.pathname.endsWith('/') || u.pathname.endsWith('.html') || u.pathname.endsWith('.json');

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Fonts: dùng bản đã lưu, cập nhật ngầm
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(MEDIA).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  // Trang và dữ liệu: ưu tiên mạng (để có bản mới), mất mạng thì lấy bản lưu
  if (isPage(url)) {
    e.respondWith(
      fetch(req).then(r => {
        if (r.ok) { const cp = r.clone(); caches.open(SHELL).then(c => c.put(req, cp)); }
        return r;
      }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // Ảnh, bản vẽ, thư viện: lấy bản lưu, chưa có thì tải và lưu lại
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(MEDIA).then(c => c.put(req, cp)); }
      return r;
    }))
  );
});

// Nút "Tải offline": nhận danh sách file và lưu toàn bộ, báo tiến độ
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'cache-all') return;
  const src = e.source;
  e.waitUntil((async () => {
    const list = await (await fetch('./assets.json', {cache: 'no-store'})).json();
    const c = await caches.open(MEDIA);
    let done = 0, fail = 0;
    const queue = list.slice();
    const worker = async () => {
      while (queue.length) {
        const p = queue.shift();
        try {
          if (!(await c.match(p))) { const r = await fetch(p); if (r.ok) await c.put(p, r); else fail++; }
        } catch { fail++; }
        done++;
        if (done % 5 === 0 || done === list.length) src.postMessage({type: 'cache-progress', done, total: list.length, fail});
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  })());
});
