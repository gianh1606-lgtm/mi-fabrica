// Para que abra sin internet. Solo guarda la pantalla, nunca lo que contesta el vigilante.
// VERSION sale de los demás archivos: al cambiar cualquiera, la prueba dice cuál poner, y el teléfono la estrena solo.
'use strict';
const VERSION = '921a4d1d';
const CAJA = 'mi-fabrica-' + VERSION, AQUI = new URL('./', location.href);
const ARCHIVOS = ['index.html', 'logica.js', 'manifest.webmanifest', 'iconos/180.png', 'iconos/192.png', 'caras/llamastro.png', 'caras/soplon.png', 'caras/tribunal.png'];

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

self.addEventListener('install', e => e.waitUntil(guarda()));
self.addEventListener('activate', e => e.waitUntil(limpia()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== AQUI.origin || !u.pathname.startsWith(AQUI.pathname)) return;
  const archivo = u.pathname.slice(AQUI.pathname.length) || 'index.html';
  if (e.request.mode === 'navigate' ? archivo === 'index.html' : !u.search && ARCHIVOS.includes(archivo)) e.respondWith(sirve(e.request, archivo));
});
