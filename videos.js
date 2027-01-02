// Los videos que están por salir, para verlos antes: los baja por pedazos, los guarda en el teléfono y los reproduce ahí mismo.
// Dibuja dentro de lo que le den y no sabe nada del resto de la aplicación. En la página hacen falta, en la regla de seguridad:
// img-src blob:, media-src 'self' blob: y style-src 'self'; y que ni el «sw.js» ni la aplicación borren la caja «mf-videos».
'use strict';
const Videos = (() => {
  const CAJA = 'mf-videos', JUNTOS = 3, ESPERA = 60000, RESPIRO = 700, ATASCO = 5000;
  const TIPO = { jpg: 'image/jpeg', mp4: 'video/mp4' }, LOTE = 'guardado/';
  const seguro = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  // Con la aplicación escondida el teléfono congela la red: se insiste cuando vuelva, no mientras tanto
  const alaVista = () => document.hidden ? new Promise(r => document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.removeEventListener('visibilitychange', f); r(); } })) : null;

  // ── Lo guardado en el teléfono. Si no deja guardar (o no hay sitio), todo esto contesta «no hay» y se sigue igual ──
  const raiz = (video, v) => `${video}-${v}.`;
  const sitio = n => new URL(LOTE + encodeURIComponent(n), location.href).href;
  const nombre = r => decodeURIComponent(new URL(r.url).pathname.split('/').pop());
  const conCaja = async f => { try { return await f(await caches.open(CAJA)); } catch (e) { return null; } };
  const lee = (n, tipo) => conCaja(async c => { const r = await c.match(sitio(n)); return r ? new Blob([await r.blob()], { type: TIPO[tipo] }) : null; });
  const guarda = (n, blob) => conCaja(async c => { await c.put(sitio(n), new Response(blob)); return true; });
  const borra = si => conCaja(async c => { for (const r of await c.keys()) if (si(nombre(r))) await c.delete(r); });
  // Se van los que ya no están en la lista; y de los que ya salieron, el video: uno publicado no se vuelve a ver
  const limpia = lista => { const quedan = lista.filter(x => x.video).map(x => [raiz(x.video, x.v), x.salio]); return borra(n => !quedan.some(([r, salio]) => n.startsWith(r) && !(salio && n.startsWith(r + 'mp4')))); };

  // ── Bajar: el primer pedazo dice cuántos son; los demás, de a tres ──
  function bytes(t) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(t);
    const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b;
  }
  // Nunca van más de tres a la vez, sean del video que sean, y primero los del que está mirando
  let van = 0; const cola = [];
  function sigue() { while (van < JUNTOS && cola.length) { const k = Math.max(0, cola.findIndex(x => x.base === mirando())), { f, r } = cola.splice(k, 1)[0]; van++; f().then(r, () => r(MAL())).finally(() => { van--; sigue(); }); } }
  const enTurno = (base, f) => new Promise(r => { cola.push({ base, f, r }); sigue(); });
  const MAL = error => ({ ok: false, que: 'fallo', error });

  async function intenta(trae, video, tipo, parte, corta) {
    for (let n = 0; ; n++) {
      if (corta?.aborted) return MAL();
      let r, reloj; try { r = await Promise.race([trae(video, tipo, parte, corta), new Promise(s => { reloj = setTimeout(s, ESPERA); })]); } catch (e) {} clearTimeout(reloj);
      if (r && r.ok) try { const b = bytes(r.datos); if (b.length) return { ok: true, partes: r.partes || 1, pesa: r.pesa || 0, trozo: new Blob([b]) }; } catch (e) {}      // llegó roto: cuenta como que no llegó
      if (r && r.que === 'negado') return { ok: false, que: 'negado', error: r.error };
      if (n) return MAL(r && !r.ok && r.error);
      await pausa(RESPIRO); await alaVista();
    }
  }
  // Lo que se quedó a medias: los pedazos que ya llegaron no se piden otra vez, ni aunque cierre la aplicación
  const medias = new Map(), enteros = new Map();
  async function aMedias(base) {
    if (medias.has(base)) return medias.get(base);
    const m = { base, partes: 0, pesa: 0, trozos: new Map(), camino: new Map() };
    await conCaja(async c => { for (const r of await c.keys()) { const n = nombre(r); if (!n.startsWith(base + '.')) continue; const [parte, partes, pesa] = n.slice(base.length + 1).split('.').map(Number); if (m.partes && (m.partes !== partes || m.pesa !== pesa)) continue; m.partes = partes; m.pesa = pesa; m.trozos.set(parte, await (await c.match(r)).blob()); } });
    if (!medias.has(base)) medias.set(base, m);
    return medias.get(base);
  }
  const olvida = base => { medias.delete(base); return borra(n => n.startsWith(base + '.')); };
  function pide(m, parte, baja1, tipo) {
    if (m.trozos.has(parte)) return Promise.resolve({ ok: true });
    if (!m.camino.has(parte)) m.camino.set(parte, (tipo === 'mp4' ? enTurno(m.base, baja1) : baja1()).then(r => {
      m.camino.delete(parte); if (!r.ok) return r;
      if (m.partes && (m.partes !== r.partes || m.pesa !== r.pesa)) return { ok: false, que: 'otro' };      // lo cambiaron mientras bajaba: un pedazo de cada uno no hace un video
      m.partes = r.partes; m.pesa = r.pesa; m.trozos.set(parte, r.trozo);
      if (r.partes > 1) guarda(`${m.base}.${parte}.${r.partes}.${r.pesa}`, r.trozo);
      return r;
    }));
    return m.camino.get(parte);
  }
  async function baja(video, v, tipo, trae, { va, corta } = {}, otra = false) {
    const base = raiz(video, v) + tipo, ya = enteros.get(base) || await lee(base, tipo);
    if (ya) return { ok: true, blob: ya };
    const m = await aMedias(base), una = parte => pide(m, parte, () => intenta(trae, video, tipo, parte, corta), tipo);
    const lleva = () => { let b = 0; for (const t of m.trozos.values()) b += t.size; return b; }, cuenta = () => { if (va && !corta?.aborted) va(!m.partes ? 0 : m.pesa ? Math.min(1, lleva() / m.pesa) : m.trozos.size / m.partes); };
    cuenta();
    let mal = null; if (!m.partes) { const r = await una(0); if (r.ok) cuenta(); else mal = r; }
    if (!mal) { const faltan = []; for (let i = 0; i < m.partes; i++) if (!m.trozos.has(i)) faltan.push(i);
      // El primero que falla avisa ya; los que estaban en camino llegan y se guardan solos
      mal = await new Promise(listo => { let n = faltan.length; if (!n) return listo(null); const tira = async () => { while (!mal && faltan.length) { const r = await una(faltan.shift()); if (!r.ok) { mal = mal || r; return listo(mal); } cuenta(); if (!--n) listo(null); } }; for (let k = 0; k < JUNTOS; k++) tira(); }); }
    if (corta?.aborted) return MAL();
    if (!mal && m.pesa && lleva() !== m.pesa) mal = { ok: false, que: 'otro' };
    if (mal) { if (mal.que !== 'otro') return mal; await olvida(base); return otra ? MAL() : baja(video, v, tipo, trae, { va, corta }, true); }
    const blob = new Blob(Array.from({ length: m.partes }, (_, i) => m.trozos.get(i)), { type: TIPO[tipo] });
    if (!await guarda(base, blob) && tipo === 'mp4' && !corta?.aborted) enteros.set(base, blob);      // no deja guardar: se queda en la memoria mientras esté abierto
    await olvida(base);
    return { ok: true, blob };
  }

  // ── Las fotos: una sola dirección por foto, la pida quien la pida. Las que pidió la aplicación no se sueltan al cerrar: las tiene puestas en otra parte ──
  const fotos = new Map();
  function foto(video, v, trae, mia) {
    if (!video) return Promise.resolve(null);
    const n = raiz(video, v) + 'jpg'; let f = fotos.get(n);
    if (!f) {
      f = { url: null, fuera: false, suelta: false }; fotos.set(n, f);
      f.p = baja(video, v, 'jpg', trae).then(r => { if (r.ok && !f.suelta) return f.url = URL.createObjectURL(r.blob); if (fotos.get(n) === f) fotos.delete(n); return null; }, () => { fotos.delete(n); return null; });
    }
    if (mia !== true) f.fuera = true;
    return f.p;
  }
  function sueltaFotos(si) { for (const [n, f] of fotos) if (si(n, f)) { f.suelta = true; if (f.url) URL.revokeObjectURL(f.url); fotos.delete(n); } }

  // ── La pantalla ──
  const ico = (n, x = '') => `<svg class="i ${x}" viewBox="0 0 24 24" aria-hidden="true">${{
    cae: '<path d="M4.8 8.8 12 16l7.200-7.200"/>', der: '<path d="M8.800 4.800 16 12l-7.200 7.200"/>', check: '<path d="M5 12.800l4.500 4.500L19 7.500"/>',
    ver: '<path d="M7.500 5.200v13.600a1.300 1.300 0 0 0 2 1.100l10.400-6.800a1.300 1.300 0 0 0 0-2.200L9.500 4.100a1.300 1.300 0 0 0-2 1.100Z" fill="currentColor" stroke="none"/>',
    otra: '<path d="M20 12a8 8 0 1 1-2.400-5.700M20.300 2.800v4.800h-4.800"/>', hora: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.300l3.400 2"/>',
    mic: '<rect x="8.200" y="1.800" width="7.600" height="13" rx="3.800" fill="currentColor" stroke="none"/><path d="M4.900 11.300a7.100 7.100 0 0 0 14.200 0M12 18.600V22M8.600 22h6.800" stroke-width="2.100"/>'
  }[n]}</svg>`;
  const tinte = x => `--c:${seguro(String(x.color || 'var(--gris)').replace(/[;{}]/g, ''))}`;
  const cara = x => x.cara ? `<img src="${seguro(x.cara)}" alt="" draggable="false">` : '';
  const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const cuando = x => { const h = [x.hora, x.pm].filter(Boolean).join(' '); return [x.dia, h].filter(Boolean).join(/\d$/.test(x.dia || '') ? ', ' : ' '); };
  const hasta = t => (/^1:/.test(t) ? 'hasta la ' : /^\d/.test(t) ? 'hasta las ' : 'hasta ') + t;
  const seVe = x => !!x.video && !x.salio;

  const toma = (x, k) => `<button class="v-toma" data-k="${k}" data-va="quieto" style="${tinte(x)}"><span class="v-cartel"><span class="v-dibujo">${cara(x)}</span></span>
    ${seVe(x) ? `<span class="v-gordo"><svg class="v-aro" viewBox="0 0 130 130" aria-hidden="true"><circle class="v-pista" cx="65" cy="65" r="59"/><circle class="v-lleno" cx="65" cy="65" r="59" pathLength="100" stroke-dasharray="0 200"/></svg><span class="v-disco">${ico('ver', 'v-ver')}${ico('otra', 'v-otra')}<b class="v-por"></b><span class="v-puntos"><i></i><i></i><i></i></span></span></span><span class="v-dice" role="status"></span><span class="v-avance" aria-hidden="true"><span>0:00</span><i></i><span></span></span>` : ''}</button>`;
  const caras = lista => lista.map((x, k) => `${k && lista.length > 3 && lista[k - 1].dia !== x.dia ? '<i></i>' : ''}<button data-ir="${k}" style="${tinte(x)}" aria-label="${seguro([x.nombre, cuando(x)].filter(Boolean).join(', '))}">${cara(x)}${x.salio ? `<span class="v-visto">${ico('check')}</span>` : ''}</button>`).join('');
  const nota = (i, t) => `<p class="v-nota">${ico(i)}${t}</p>`;
  const abajo = x => x.salio ? nota('check', 'Ya salió') : !x.video ? nota('hora', 'Todavía no se puede ver') : x.pidio ? nota('check', 'Cambio pedido') : x.mudo ? '' : !x.cambios ? nota('hora', 'Ya no da tiempo de cambiarlo')
    : `<button class="v-pedir">${ico('mic')}<span><b>Pedir un cambio</b><small>${seguro(hasta(x.cambios))}</small></span></button>`;

  let V = null, saca = null;      // lo abierto: uno solo a la vez; y lo que falta quitar de lo último que se cerró
  const mirando = () => { const x = V && V.lista[V.i]; return x && x.video ? raiz(x.video, x.v) + 'mp4' : ''; };
  const $ = s => V.el.querySelector(s);

  function abre(el, { lista = [], i = 0, trae, alPedir, alCerrar, alCambiar, avisa } = {}) {
    cierra(); saca?.();
    lista = lista.slice(0, 9); if (!lista.length) { el.innerHTML = ''; return; }
    limpia(lista); sueltaFotos(n => !lista.some(x => x.video && n.startsWith(raiz(x.video, x.v))));
    const n = lista.length;
    el.innerHTML = `<div class="v-visor" role="group" aria-label="Los videos que están por salir"><div class="v-luz"></div>
      <div class="v-barra"><button class="v-cierra" aria-label="Cerrar">${ico('cae')}</button><div class="v-caras${n > 3 ? ' v-muchas' : ''}"${n > 1 ? '' : ' hidden'}>${caras(lista)}</div></div>
      <div class="v-carrete">${lista.map(toma).join('')}</div>
      <div class="v-pie"><b class="v-cuando"></b><p class="v-titulo"></p></div>
      <div class="v-manos"><div class="v-hace"></div>${n > 1 ? `<button class="v-sigue">${ico('der')}</button>` : ''}</div></div>`;
    const raizV = el.firstElementChild, car = raizV.querySelector('.v-carrete');
    V = { el: raizV, car, lista, i: -1, op: { trae, alPedir, alCerrar, alCambiar, avisa }, tomas: [...raizV.querySelectorAll('.v-toma')].map(e => ({ e, va: 'quieto', q: 0, dice: '', foto: false })), corta: new AbortController(), vid: null, url: null, base: '', otro: false, tiene: null, ancho: 0, aqui: 0, escribe: 0 };
    const yo = V, op = { signal: yo.corta.signal };
    raizV.addEventListener('click', toca, op);
    car.addEventListener('scroll', desliza, { passive: true, ...op });
    document.addEventListener('visibilitychange', () => { if (document.hidden) calla(); }, op); addEventListener('pagehide', calla, op);
    yo.mide = new ResizeObserver(() => { if (V === yo && car.clientWidth && car.clientWidth !== V.ancho) { V.ancho = car.clientWidth; lleva(V.i, true); ajusta(); } }); yo.mide.observe(car);
    pon(Math.min(Math.max(0, i | 0), n - 1), true); V.ancho = car.clientWidth; lleva(V.i, true);
  }

  // Lo que cambia al pasar de un video a otro
  function pon(k, ya) {
    const antes = V.i, x = V.lista[k], n = V.lista.length; if (k === antes) return; calla(); V.i = k;
    V.el.style.cssText = tinte(x);
    V.tomas.forEach((t, j) => { t.e.classList.toggle('v-este', j === k); pinta(j); });
    V.el.querySelectorAll('.v-caras button').forEach((b, j) => { b.classList.toggle('v-este', j === k); j === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    const fila = $('.v-caras'), b = fila.querySelector('.v-este'); if (b) fila.scrollTo({ left: b.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2, behavior: ya || quieto() ? 'instant' : 'smooth' });
    const s = $('.v-sigue'); if (s) { const o = V.lista[(k + 1) % n]; s.style.cssText = tinte(o).replace('--c', '--otro'); s.setAttribute('aria-label', k + 1 < n ? 'Siguiente video' : 'Volver al primero'); }
    clearTimeout(V.escribe); clearTimeout(V.aqui);
    if (ya) { escribe(); llego(); } else { $('.v-pie').classList.add('v-cambia'); $('.v-hace').classList.add('v-cambia'); V.escribe = setTimeout(escribe, 160); V.aqui = setTimeout(llego, 260); }      // si pasa de largo por tres, no se piden las fotos ni se avisa de cada uno
  }
  function escribe() {
    const x = V.lista[V.i], c = cuando(x), q = $('.v-cuando'), t = $('.v-titulo');
    q.textContent = c; q.hidden = !c; q.classList.toggle('v-largo', c.length > 16); t.textContent = x.titulo || '';
    $('.v-hace').innerHTML = abajo(x); ajusta(); for (const s of ['.v-pie', '.v-hace']) $(s).classList.remove('v-cambia');
  }
  function ajusta() { const t = $('.v-titulo'); t.classList.remove('v-chico'); if (t.scrollHeight > t.clientHeight + 2) t.classList.add('v-chico'); }
  function llego() { if (V.luego) return actualiza(V.luego); const k = V.i; trefoto(k).then(() => V && V.i === k && trefoto(k + 1)); V.op.alCambiar?.(k, V.lista[k]); }
  async function trefoto(k) {
    const yo = V, x = V.lista[k], t = V.tomas[k]; if (!x || !x.video || t.foto) return; t.foto = true; t.e.classList.add('v-espera');
    const url = await foto(x.video, x.v, yo.op.trae, true); if (V !== yo) return;
    if (!url) { t.foto = false; return t.e.classList.remove('v-espera'); }
    const im = new Image(); im.alt = ''; im.className = 'v-foto'; im.src = url; try { await im.decode(); } catch (e) { if (V === yo) t.e.classList.remove('v-espera'); return; }
    if (V !== yo) return; t.e.classList.remove('v-espera'); t.e.querySelector('.v-dibujo').after(im);
  }

  function lleva(k, ya) { const e = V.tomas[k].e; V.car.scrollTo({ left: e.offsetLeft - (V.car.clientWidth - e.offsetWidth) / 2, behavior: ya || quieto() || Math.abs(k - V.i) > 2 ? 'instant' : 'smooth' }); }
  function desliza() {
    if (!V || V.car.clientWidth !== V.ancho) return;      // giró el teléfono o recién aparece: todavía no es el dedo
    const m = V.car.scrollLeft + V.ancho / 2; let k = 0, d = 1e9; V.tomas.forEach(({ e }, j) => { const x = Math.abs(e.offsetLeft + e.offsetWidth / 2 - m); if (x < d) { d = x; k = j; } });
    pon(k);
  }

  const LABEL = { quieto: 'Ver el video', busca: 'Bajando el video', baja: 'Bajando el video', rueda: 'Pausar', pausa: 'Seguir', fin: 'Ver otra vez', falla: 'Probar otra vez', negado: 'Todavía no se puede ver' };
  function pinta(k) {
    const t = V.tomas[k], x = V.lista[k], e = t.e, mio = k === V.i; if (e.dataset.va !== t.va) e.dataset.va = t.va;
    e.setAttribute('aria-label', mio && seVe(x) ? LABEL[t.va] : [x.titulo, cuando(x)].filter(Boolean).join(', ')); e.tabIndex = mio ? 0 : -1;
    if (!seVe(x)) return;
    const p = Math.floor(t.q * 100); e.querySelector('.v-lleno').setAttribute('stroke-dasharray', `${t.q ? t.q * 100 : 0} 200`); e.classList.toggle('v-nada', !t.q);
    e.querySelector('.v-por').innerHTML = t.q ? `${p}<small>%</small>` : ''; e.querySelector('.v-dice').textContent = t.dice;
  }
  const esta = (k, va, dice = '') => { const t = V.tomas[k]; t.va = va; t.dice = dice; pinta(k); };

  function toca(e) {
    const b = e.target.closest('button'); if (!b || !V) return; const x = V.lista[V.i];
    if (b.classList.contains('v-cierra')) { const f = V.op.alCerrar; cierra(); return f && f(); }
    if (b.classList.contains('v-sigue')) return lleva((V.i + 1) % V.lista.length);
    if (b.dataset.ir) return lleva(+b.dataset.ir);
    if (b.classList.contains('v-pedir')) { calla(); return V.op.alPedir?.(x.video, x); }
    if (b.classList.contains('v-toma')) +b.dataset.k === V.i ? tocaVideo(V.i) : lleva(+b.dataset.k);
  }
  function tocaVideo(k) {
    const x = V.lista[k], t = V.tomas[k]; if (!seVe(x) || ['negado', 'baja', 'busca'].includes(t.va)) return;
    if (t.va === 'rueda') return calla();
    if (V.tiene === k && t.va !== 'falla') return suena(k);
    prepara(k); esta(k, 'busca'); trae1(k);
  }
  // El iPhone solo deja sonar lo que nace de un toque. Al video se le da permiso aquí, vacío todavía, y lo conserva para cuando termine de bajar
  function prepara(k) {
    sueltaVideo();
    if (!V.vid) {
      const v = V.vid = document.createElement('video'), yo = V, op = { signal: V.corta.signal }, si = f => () => { if (V === yo && V.tiene != null) f(V.tiene); };
      v.className = 'v-video'; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disablePictureInPicture = true; v.disableRemotePlayback = true; v.tabIndex = -1;
      v.addEventListener('playing', si(j => { V.tomas[j].e.classList.add('v-hay'); esta(j, 'rueda'); late(); }), op);
      v.addEventListener('pause', si(j => { if (!v.ended) esta(j, 'pausa'); anda(); }), op);      // también cuando lo pausa el teléfono: una llamada, los audífonos
      v.addEventListener('ended', si(j => { anda(); esta(j, 'fin'); setTimeout(() => { if (V === yo && V.luego) actualiza(V.luego); }, 1200); }), op);
      v.addEventListener('timeupdate', si(anda), op); v.addEventListener('loadedmetadata', si(anda), op);
      v.addEventListener('error', si(j => { if (otroCamino(j)) return; const base = V.base; enteros.delete(base); borra(n => n.startsWith(base)); sueltaVideo(); falla(j, 'No se pudo abrir'); }), op);      // lo guardado está roto: fuera, para que al repetir baje de nuevo
    }
    V.tomas[k].e.querySelector('.v-cartel').append(V.vid); V.vid.load(); V.vid.play()?.catch(() => {});
  }
  async function trae1(k) {
    const yo = V, x = V.lista[k], va = q => { if (V !== yo) return; yo.tomas[k].q = q; esta(k, 'baja'); };
    yo.tomas[k].q = 0;
    const r = await baja(x.video, x.v, 'mp4', yo.op.trae, { va, corta: yo.corta.signal }); if (V !== yo) return;
    if (!r.ok) return r.que === 'negado' ? dice(k, 'negado', r.error || 'Todavía no se puede ver') : falla(k, r.error || 'No bajó');
    if (yo.tomas[k].va === 'baja' && yo.tomas[k].q < 1) va(1);
    if (!quieto() && yo.tomas[k].va === 'baja') { await pausa(260); if (V !== yo) return; }      // que se vea cerrar el aro
    yo.tomas[k].q = 0; esta(k, 'quieto');
    if (V.i !== k || document.hidden || !seVe(V.lista[k])) return;      // ya está en otro: queda guardado y no suena por su cuenta
    if (V.tiene !== k) { sueltaVideo(); V.tomas[k].e.querySelector('.v-cartel').append(V.vid); }
    V.base = raiz(x.video, x.v) + 'mp4'; V.otro = false; V.url = URL.createObjectURL(r.blob); V.tiene = k; V.vid.src = V.url; suena(k);
  }
  const dice = (k, va, t) => { t = String(t).trim().replace(/\.$/, ''); esta(k, va, t); V.op.avisa?.(t); }, falla = (k, t) => dice(k, 'falla', t);
  function suena(k) {
    const v = V.vid; if (v.ended) v.currentTime = 0;
    v.play()?.catch(() => { if (V && V.vid === v && V.tiene === k && v.paused && V.tomas[k].va !== 'falla') esta(k, v.currentTime ? 'pausa' : 'quieto'); });      // no lo dejó sonar solo: ya está bajado, con otro toque suena
    // Dice que suena y no avanza: les ha pasado a las aplicaciones guardadas en el inicio del iPhone
    const yo = V, t = v.currentTime; clearTimeout(yo.vela); yo.vela = setTimeout(() => { if (V === yo && V.tiene === k && !v.paused && v.currentTime === t && !otroCamino(k)) { sueltaVideo(); falla(k, 'No se pudo abrir'); } }, ATASCO);
  }
  // El segundo camino: si no lo abre desde la memoria, se lo da por pedazos lo guardado en el teléfono («sw.js»). A más de una versión del iPhone le ha fallado uno de los dos
  function otroCamino(k) {
    if (V.otro || enteros.has(V.base) || !navigator.serviceWorker?.controller) return false;
    V.otro = true; V.vid.src = sitio(V.base); if (V.url) URL.revokeObjectURL(V.url); V.url = null; suena(k); return true;
  }
  function calla() { if (V && V.vid && V.tiene != null && !V.vid.paused) V.vid.pause(); }
  function anda() {
    if (!V || V.tiene == null) return; const v = V.vid, a = V.tomas[V.tiene].e.querySelector('.v-avance'), d = v.duration; if (!isFinite(d) || !d) return;
    a.children[0].textContent = reloj(v.currentTime); a.children[1].style.setProperty('--p', Math.min(1, v.currentTime / d)); a.children[2].textContent = reloj(d);
  }
  function late() { const yo = V; if (quieto()) return; (function paso() { if (V !== yo || !V.vid || V.vid.paused) return; anda(); requestAnimationFrame(paso); })(); }      // la línea, pareja; «timeupdate» avisa cuatro veces por segundo y se vería a saltos
  function sueltaVideo() {
    if (!V || !V.vid) return; const k = V.tiene, v = V.vid; V.tiene = null; v.pause(); v.removeAttribute('src'); v.load(); if (V.url) URL.revokeObjectURL(V.url); V.url = null;
    if (k != null) { V.tomas[k].e.classList.remove('v-hay'); esta(k, 'quieto'); }
  }

  // Cambió algo de lo que se está viendo (se pidió un cambio, uno ya salió): se pone al día sin cortar el video
  function actualiza(lista) {
    if (!V) return; lista = lista.slice(0, 9); const clave = x => `${x.video}-${x.v}`, mismo = lista.length === V.lista.length && lista.every((x, k) => clave(x) === clave(V.lista[k]) && seVe(x) === seVe(V.lista[k]));
    V.luego = null;
    if (!mismo) {
      const aqui = V.lista[V.i], k = lista.findIndex(x => aqui.video ? x.video === aqui.video : clave(x) === clave(aqui));
      // lo está viendo o bajando: la lista nueva espera a que acabe o pase a otro. Mientras tanto, solo se ponen al día sus letras
      if (['rueda', 'pausa', 'baja', 'busca'].includes(V.tomas[V.i].va)) { V.luego = lista; if (k >= 0) { V.lista[V.i] = { ...lista[k], v: aqui.v, salio: aqui.salio }; clearTimeout(V.escribe); escribe(); } return; }
      return abre(V.el.parentNode, { ...V.op, lista, i: k < 0 ? 0 : k });
    }
    V.lista = lista; clearTimeout(V.escribe); escribe(); V.tomas.forEach((_, k) => pinta(k));
  }
  function cierra() {
    if (!V) return; const { el, corta, mide, escribe: a, aqui: b } = V;
    sueltaVideo(); corta.abort(); mide.disconnect(); clearTimeout(a); clearTimeout(b); clearTimeout(V.vela); V.vid?.remove(); V = null;
    cola.splice(0).forEach(x => x.r(MAL())); [medias, enteros].forEach(m => m.forEach((_, k) => m.delete(k))); sueltaFotos((n, f) => !f.fuera);
    el.inert = true; saca = () => { clearTimeout(t); saca = null; el.remove(); }; const t = setTimeout(() => saca?.(), 500);      // lo dibujado se queda el medio segundo que tarda en irse la pantalla
  }

  return { CAJA, abre, actualiza, cierra, foto };
})();
if (typeof module !== 'undefined') module.exports = Videos;
