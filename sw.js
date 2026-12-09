/* HH Desk – Service Worker
 * - Trang chính (index.html): ưu tiên mạng để luôn nhận bản mới, mất mạng thì dùng bản đã lưu.
 * - Thư viện CDN (Tailwind, Lucide, pdf.js, font): lưu lại sau lần tải đầu, mở app khi offline vẫn chạy.
 * - Không bao giờ lưu cache các lệnh gọi AI (Google Gemini).
 * Khi phát hành bản mới, tăng VERSION để xóa cache cũ.
 */
const VERSION = 'hh-desk-v6';
const SHELL_CACHE = `${VERSION}-shell`;
const CDN_CACHE = `${VERSION}-cdn`;

const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-64.png'
];

const CDN = [
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];

const CDN_HOSTS = ['cdn.tailwindcss.com', 'unpkg.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    await shell.addAll(SHELL);
    const cdn = await caches.open(CDN_CACHE);
    // Lưu sẵn thư viện; lỗi mạng ở bước này không chặn việc cài đặt.
    await Promise.all(CDN.map(async url => {
      try {
        const res = await fetch(new Request(url, { mode: 'no-cors' }));
        if (res && (res.ok || res.type === 'opaque')) await cdn.put(url, res);
      } catch (_) { /* thử lại khi trang tải thư viện */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('hh-desk-') && !k.startsWith(VERSION)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
    ]);
    if (res && res.ok) cache.put(fallbackUrl || request, res.clone());
    return res;
  } catch (_) {
    const cached = await cache.match(fallbackUrl || request, { ignoreSearch: true });
    if (cached) return cached;
    return new Response('<h1 style="font-family:sans-serif">Không có mạng</h1><p style="font-family:sans-serif">Hãy kết nối mạng và mở lại HH Desk.</p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CDN_CACHE);
  const cached = await cache.match(request, { ignoreVary: true }) || await cache.match(request.url, { ignoreVary: true });
  if (cached) {
    // Tailwind CDN không đánh số phiên bản: cập nhật ngầm ở nền.
    if (new URL(request.url).hostname === 'cdn.tailwindcss.com') {
      fetch(request).then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(request, res); }).catch(() => {});
    }
    return cached;
  }
  const res = await fetch(request);
  if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  const network = fetch(request).then(res => { if (res && res.ok) cache.put(request, res.clone()); return res; }).catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('googleapis.com') && url.hostname.startsWith('generativelanguage')) return;

  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, new URL('./index.html', self.registration.scope).href));
    return;
  }
  if (CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(req));
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(req));
  }
});
