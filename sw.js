// Para que abra sin internet y para que lleguen los avisos. Solo guarda la pantalla, nunca lo que contesta el vigilante.
// VERSION sale de los demás archivos: al cambiar cualquiera, la prueba dice cuál poner, y el teléfono la estrena solo.
'use strict';
const VERSION = '8812c184';
const CAJA = 'mi-fabrica-' + VERSION, AQUI = new URL('./', location.href);
const ARCHIVOS = ['index.html', 'app.js', 'logica.js', 'oido.js', 'charla.js', 'orbe.js', 'hoja.js', 'hoja.css', 'videos.js', 'videos.css', 'manifest.webmanifest', 'iconos/180.png', 'iconos/192.png', 'caras/llamastro.webp', 'caras/soplon.webp', 'caras/tribunal.webp'];

// Con la versión en la dirección, el sitio no puede dar un archivo viejo que se quede guardado como si fuera el nuevo
async function guarda() {
  const caja = await caches.open(CAJA);
  await Promise.all(ARCHIVOS.map(async f => {
    const r = await fetch(new URL(`${f}?v=${VERSION}`, AQUI), { cache: 'reload' });
    if (!r.ok) throw new Error(f);
    await caja.put(new URL(f, AQUI), r);
  }));
  await self.skipWaiting();
}
// El sitio se comparte: solo se borran cajas nuestras
async function limpia() {
  for (const k of await caches.keys()) if (k.startsWith('mi-fabrica-') && k !== CAJA) await caches.delete(k);
  await self.clients.claim();
}
async function sirve(pedido, archivo) {
  return await (await caches.open(CAJA)).match(new URL(archivo, AQUI)) || fetch(pedido);
}

// Un video que ya bajó, por pedazos, como los pide el iPhone: es el segundo camino, si no lo abre desde la memoria (videos.js)
const GUARDADO = new URL('guardado/', AQUI).pathname;
async function pedazo(pedido) {
  const r = await (await caches.open('mf-videos')).match(pedido.url); if (!r) return new Response(null, { status: 404 });
  const b = await r.blob(), m = /^bytes=(\d+)-(\d*)$/.exec(pedido.headers.get('range') || ''), de = m ? +m[1] : 0, a = Math.min(m && m[2] ? +m[2] : b.size - 1, b.size - 1);
  if (de > a) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.size}` } });
  return new Response(b.slice(de, a + 1), { status: m ? 206 : 200, headers: { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': String(a + 1 - de), ...(m && { 'Content-Range': `bytes ${de}-${a}/${b.size}` }) } });
}

// Desde iOS 18.4 el aviso lo enseña el propio teléfono y esto ni corre; en uno más viejo, o si le llega igual, lo enseña esto con lo mismo.
// Pase lo que pase se enseña algo: al que recibe un aviso y se lo calla, Apple le quita el permiso
async function avisa(datos) {
  let a = null;
  try { a = datos.json().notification; } catch (e) {}    // llegó vacío o roto
  const dice = (x, si_no) => typeof x === 'string' && x.trim() ? x : si_no, { title, body } = a || {};
  await self.registration.showNotification(dice(title, 'Mi fábrica'), { body: dice(body, 'Ábrela para ver qué pasa'), icon: new URL('iconos/192.png', AQUI).href, lang: 'es' });
  for (const c of await nuestras()) c.postMessage('mira');      // si la está mirando, que no siga viendo «Todo bien» debajo del aviso
}
// En el mismo sitio vive otra aplicación: solo cuentan las ventanas nuestras
const nuestras = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(c => c.url.startsWith(AQUI.href));
async function abre() {
  const [abierta] = await nuestras();
  if (abierta) try { return await abierta.focus(); } catch (e) {}
  return self.clients.openWindow(AQUI.href);
}

self.addEventListener('install', e => e.waitUntil(guarda()));
self.addEventListener('activate', e => e.waitUntil(limpia()));
self.addEventListener('push', e => e.waitUntil(avisa(e.data)));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(abre()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== AQUI.origin || !u.pathname.startsWith(AQUI.pathname)) return;
  if (u.pathname.startsWith(GUARDADO) && u.pathname.endsWith('.mp4')) return e.respondWith(pedazo(e.request));
  const archivo = u.pathname.slice(AQUI.pathname.length) || 'index.html';
  if (e.request.mode === 'navigate' ? archivo === 'index.html' : !u.search && ARCHIVOS.includes(archivo)) e.respondWith(sirve(e.request, archivo));
});
