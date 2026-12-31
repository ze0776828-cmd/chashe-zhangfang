/* 断网也能打开：第一次联网时把页面存下来，以后先用存好的，联网时悄悄换成新的 */
const NAME = 'zhangfang-871d7aa441', FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-mask.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('zhangfang-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // 从微信、WPS 里「分享」过来的表格：先存着，打开页面时再导入
  if (e.request.method === 'POST' && u.pathname.endsWith('/share')) {
    e.respondWith((async () => { try { const f = (await e.request.formData()).getAll('files'), c = await caches.open('zf-share'); for (const x of f) await c.put('shared/' + encodeURIComponent(x.name || '账单'), new Response(x)); } catch (x) { /* 收不到就只打开页面 */ } return Response.redirect('./?shared=1', 303); })()); return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await c.match('./'))) || fetch(e.request)));
});
