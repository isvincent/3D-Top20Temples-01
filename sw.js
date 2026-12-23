// 離線快取。更新網站內容時，請把 VERSION 加一，使用者下次開啟就會換成新版。
const VERSION = 'v2', CACHE = 'taiwan-temples-' + VERSION;
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'js/main.js', 'js/engine.js', 'js/kit.js', 'js/arch.js', 'js/props.js', 'js/people.js', 'js/stage.js', 'js/scenes.js', 'js/world.js', 'js/data.js', 'js/physics.js', 'js/island.js', 'js/audio.js', 'js/speech.js', 'js/map.js', 'vendor/three.min.js', 'vendor/gsap.min.js', 'vendor/Tone.js', 'assets/dem.png', 'assets/temple-kai.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const EXTRA = ['vendor/rapier.mjs', 'vendor/maplibre-gl.mjs', 'vendor/maplibre-gl-worker.mjs', 'vendor/maplibre-gl.css']; // 較大的檔案，抓不到也不影響安裝
// 有些主機（如 Cloudflare）會把 index.html 轉址到 /，瀏覽器不接受以轉址回應開啟頁面，因此重新包裝
const plain = r => r && r.redirected ? new Response(r.body, { status: r.status, headers: r.headers }) : r;
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(CACHE); await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))); await Promise.allSettled(EXTRA.map(u => c.add(new Request(u, { cache: 'reload' })))); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('taiwan-temples-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return; // 衛星影像直接走網路，不快取
  e.respondWith((async () => { const c = await caches.open(CACHE), hit = await c.match(r, { ignoreSearch: true }); if (hit) return plain(hit); try { const n = await fetch(r); if (n.ok) c.put(r, n.clone()); return n; } catch (err) { if (r.mode === 'navigate') return plain(await c.match('./')) || Response.error(); throw err; } })());
});
