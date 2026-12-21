/* 雅思备考网 Service Worker — 静态资源离线缓存 */
// 版本号升级会触发 activate 清理旧缓存；每次发布改动后请递增此版本号。
const CACHE = 'ielts-site-v11';

// 只缓存导航站自身的核心小文件（不含 practice/practice-atlas 的大体积资源）
const CORE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './words.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './wechat-qr.png',
  './service/index.html',
  './service/wechat-qr.png',
  './teacher/index.html',
  './teacher/wechat-qr.png',
  './learn/index.html',
  './learn/words.js',
  './awesome/index.html',
  './ad/index.html',
  './ads.js',
  './adslot.js',
  './stats.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 只处理同源请求
  if (url.origin !== self.location.origin) return;
  // words/（词光）是独立应用，自带缓存策略，主站不介入，避免缓存膨胀
  if (url.pathname.indexOf('/words/') === 0) return;
  // toolbox/（运营工具箱）不缓存：密文与解锁逻辑都不应进离线缓存
  if (url.pathname.indexOf('/toolbox/') === 0) return;

  // 网络优先（network-first）：先拿线上最新版本，成功则更新缓存；断网时才回退缓存。
  // 这样每次发布后用户刷新即可看到新内容，不会卡在旧缓存上。
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
  );
});
