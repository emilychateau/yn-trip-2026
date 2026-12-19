// 离线缓存：有网络时拿最新版，没网络时用上次存下的
const C = "yn-1797701698938";
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(["./", "./index.html", "./apple-touch-icon.png", "./icon-192.png", "./manifest.webmanifest"].map(u => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // 网络 4 秒没回应（例如在中国被挡）就直接用手机里存的版本，不会一直转圈
  const cached = () => caches.match(e.request).then(r => r || caches.match("./index.html"));
  // 绕过浏览器的 HTTP 缓存（GitHub Pages 会缓存 10 分钟），确保拿到最新版
  const net = fetch(e.request.url, { cache: "no-cache" }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); } return r; });
  e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(() => cached().then(r => r || net)));
});
