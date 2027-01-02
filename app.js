'use strict';
{
const L = Logica, I = i => document.getElementById(i);

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), hoja = $('#hoja'), disco = $('#disco'), tira = $('#tira'), charla = $('#charla'), hilo = $('.hilo'), visor = $('#visor');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const entre = (x, a, b) => Math.min(b, Math.max(a, x)), mezcla = (a, b, f) => a + (b - a) * f, espera = ms => new Promise(r => setTimeout(r, ms));
const seguro = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = (id, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#${id}"/></svg>`;
const ARO = '<svg class="aro" viewBox="0 0 232 232" aria-hidden="true"><circle cx="116" cy="116" r="113" opacity=".16"/><circle class="va" cx="116" cy="116" r="113" pathLength="100" stroke-dasharray="0 200"/></svg>';

/* ═════════ los datos ═════════ */
const C = { soplon: { nombre: 'Tuerca', cara: 'caras/soplon.webp' }, llamastro: { nombre: 'Llamastro', cara: 'caras/llamastro.webp' }, tribunal: { nombre: 'Tribunal', cara: 'caras/tribunal.webp' } }, REDES = ['youtube', 'facebook', 'tiktok'], CAN = ['soplon', 'llamastro', 'tribunal'];
const PAG = ['pagos', 'inicio', ...CAN];                         // Inicio al medio: a un lado los pagos, al otro los canales, cada uno con lo suyo («cada canal es independiente», 2-01-2027)
const NOMBRE = { pagos: 'Pagos', inicio: 'Inicio', soplon: 'Tuerca', llamastro: 'Llamastro', tribunal: 'Tribunal', youtube: 'YouTube', facebook: 'Facebook', tiktok: 'TikTok' };
const GENTE = { youtube: 'suscriptores', facebook: 'seguidores', tiktok: 'seguidores' };
const COLOR = { pagos: 'var(--oro)', soplon: 'var(--soplon)', llamastro: 'var(--llamastro)', tribunal: 'var(--tribunal)', youtube: 'var(--youtube)', facebook: 'var(--facebook)', tiktok: 'var(--tiktok)' };
const MES = { ene: 'enero', feb: 'febrero', mar: 'marzo', abr: 'abril', may: 'mayo', jun: 'junio', jul: 'julio', ago: 'agosto', sep: 'septiembre', oct: 'octubre', nov: 'noviembre', dic: 'diciembre' };
const URGE = 3;                                                  // desde cuántos días antes se enciende la alerta de pago
const TARDE = 4, PRIMERO = '2027-01-01';                         // el que se pasó y nadie marcó se queda a la vista estos días. Los de antes de esa fecha no se preguntan: ya pasaron

/* 1234 → 1,234 · 1284530 → 1.28 M · lo que no es un número → – (nunca un cero inventado, ni un texto que se cuele) */
const num = x => typeof x !== 'number' || !Number.isFinite(x) ? '–' : x >= 1e6 ? (x < 1e7 ? Math.floor(x / 1e4) / 100 : Math.floor(x / 1e5) / 10) + ' M' : String(x).replace(/\B(?=(\d{3})+$)/g, ',');
/* la letra más grande que cabe */
const talla = (t, tope, ancho) => Math.min(tope, ancho / [...t].reduce((a, c) => a + (/[.,]/.test(c) ? .26 : c === ' ' ? .2 : c === 'M' ? .86 : c === '/' ? .3 : .585), 0)).toFixed(2) + 'rem';
const cara = (c, extra = '', clase = '') => `<span class="ro ${clase}"><img src="${C[c].cara}" alt="${C[c].nombre}">${extra}</span>`;
const dia = d => d.replace(/(\d+) (\w+)/, (_, n, m) => `${n} de ${MES[m] || m}`);

/* números y plata para decirlos en voz alta */
const UNI = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ');
const DEC = ',,,treinta,cuarenta,cincuenta,sesenta,setenta,ochenta,noventa'.split(','), CEN = ',ciento,doscientos,trescientos,cuatrocientos,quinientos,seiscientos,setecientos,ochocientos,novecientos'.split(',');
let escrito = false;      // lo mismo que se oye, para leerlo: con cifras, que de un vistazo se entienden
const por_escrito = f => { escrito = true; try { return f(); } finally { escrito = false; } };
function letras(n, forma = '') {
  if (!Number.isFinite(n)) return 'no sé cuántos'; if (escrito) return num(n); if (n < 0) return 'menos ' + letras(-n, forma); n = Math.round(n);
  const tres = x => x === 100 ? 'cien' : [CEN[x / 100 | 0], x % 100 < 30 ? (x % 100 ? UNI[x % 100] : '') : DEC[x % 100 / 10 | 0] + (x % 10 ? ' y ' + UNI[x % 10] : '')].filter(Boolean).join(' ');
  const mm = n / 1e6 | 0, mi = n % 1e6 / 1e3 | 0;
  let t = [mm && (mm === 1 ? 'un millón' : tres(mm) + ' millones'), mi && (mi === 1 ? 'mil' : tres(mi) + ' mil'), n % 1e3 && tres(n % 1e3)].filter(Boolean).join(' ') || 'cero';
  t = t.replace(/veintiuno (?=mil)/, 'veintiún ').replace(/uno (?=mil)/, 'un ');
  return forma === 'f' ? t.replace(/cientos/g, 'cientas').replace(/quinientos/g, 'quinientas').replace(/uno$/, 'una') : forma === 'm' ? t.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un') : t;
}
function plata(m) {
  if (escrito) return m; const x = /^(\D+?)\s*([\d,]+)(?:\.(\d+))?$/.exec(m); if (!x) return seguro(m); const [, signo, e, c] = x, n = +e.replace(/,/g, ''), dolar = /US/.test(signo);
  return `${letras(n, 'm')} ${dolar ? 'dólar' : 'sol'}${n === 1 ? '' : 'es'}${+c ? ' con ' + letras(+c) : ''}`;
}
/* la moneda, en chico: lo que se lee es la cifra */
const plataVer = m => { const x = /^(\D+?)\s*([\d.,]+)$/.exec(m); return x ? `<small class="moneda">${seguro(x[1])}</small>${x[2]}` : seguro(m); };
const fecha = d => { const [n, m] = d.split(' '); return `el ${n === '1' && !escrito ? 'primero' : letras(+n)} de ${MES[m] || m}`; };
const faltan = n => n === -1 ? 'Fue ayer' : n < 0 ? `Fue hace ${letras(-n, 'm')} días` : n === 0 ? 'Es hoy' : n === 1 ? 'Es mañana' : `Faltan ${letras(n, 'm')} días`;

const TRAZO = {
  idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900V15h7v-1.100A6 6 0 0012 3z"/>',
  ok: '<path d="M4 12.5l5.500 5.500L20 7"/>',
  fix: '<path d="M20 7.500a5 5 0 01-6.600 5.600L7 19.500a2 2 0 01-2.800-2.800l6.400-6.400A5 5 0 0116.500 4L13.800 6.700l.6 3 3 .6z"/>',
  bad: '<path d="M12 4v10M12 19v.1"/>',
  mute: '<path d="M4 9a12 12 0 0116 0M7.500 13a7 7 0 019 0M12 17.500v.1M4 4l16 16"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  espera: '<path d="M5 12v.1M12 12v.1M19 12v.1"/>',
  ojo: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 12v.1M4 4l16 16"/>',
  vuelve: '<path d="M8 4L4 8l4 4M4 8h10a5 5 0 010 11H8"/>',
  charla: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/>',
  celu: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18h2"/>',
  comparte: '<path d="M12 15V3M8 6.500L12 3l4 3.500M8 10H5v11h14V10h-3"/>',
  campana: '<path d="M6 16V11a6 6 0 0112 0v5l1.500 2h-15zM10.500 21h3"/>',
};
const dibuja = (k, ancho = 2.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZO[k]}</svg>`;

// ── Lo guardado en el teléfono. El sitio se comparte con otra aplicación: todo lleva «mf.» ──
const lee = k => { try { return JSON.parse(localStorage.getItem('mf.' + k)); } catch (e) { return null; } };
const pon = (k, v) => { try { v == null ? localStorage.removeItem('mf.' + k) : localStorage.setItem('mf.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const pendientes = () => { const p = lee('pendientes'); return Array.isArray(p) ? p.filter(x => x && x.id && x.accion) : []; };
const union = () => lee('union') || {};              // lo que va de la unión: { panel, pin, clave } mientras se junta y se manda
if (union().canal) pon('union', null);               // lo dejó la versión de antes, que pedía copiar un canal

// También en la memoria, por si el teléfono no deja guardarlo
let ultimo = lee('ultimo'); if (ultimo) { const r = L.limpio(ultimo.r); ultimo = r && ultimo.recibido > 0 ? { r, recibido: ultimo.recibido } : null; }
let red = 'bien', primera = true, vacias = 0, tropiezo = false, oida = null, tema = null, aviso = null, version = false;
/* un «sí» hablado vale para la propuesta solo si de eso se estaba hablando, y hace un momento */
const deEso = id => { tema = id && { id, hora: Date.now() }; }, enEso = () => tema && Date.now() - tema.hora < 3 * L.MIN ? tema.id : null;

let reloj; function di(t) { I('dicho').textContent = t; I('dicho').className = 'sale'; clearTimeout(reloj); reloj = setTimeout(() => { I('dicho').className = ''; }, 2600); }

// ── Hablar con el vigilante ──
let enCamino = null, enLectura = null;      // la pregunta que va viajando, y la que pide leer las redes: al volver se sueltan y se hacen otras, porque el teléfono pudo dejarlas congeladas
async function llama(datos, url = lee('panel'), suelta) {
  const mira = ['estado', 'refrescar', 'vista'].includes(datos.accion), corte = new AbortController(), t = setTimeout(() => corte.abort(), ['refrescar', 'vista'].includes(datos.accion) ? 45000 : 25000);
  if (!L.direccionBuena(url)) return { ok: false, que: 'sin_clave' };
  if (datos.accion === 'estado') enCamino = corte; suelta?.addEventListener('abort', () => corte.abort());
  if (datos.accion === 'refrescar') enLectura = corte;
  try {
    const r = await fetch(url, { method: 'POST', body: JSON.stringify(datos), keepalive: !mira, cache: 'no-store', referrerPolicy: 'no-referrer', signal: corte.signal });
    return L.lee(r.ok, await r.text());
  } catch (e) { return { ok: false, que: corte.signal.reason === 'vuelve' ? 'suelta' : 'red' }; } finally { clearTimeout(t); if (enCamino === corte) enCamino = null; if (enLectura === corte) enLectura = null; }
}
// Si el que no contesta es el vigilante, «Sin internet» sería mentira: se mira si nuestro propio sitio abre
async function hayInternet() {
  if (navigator.onLine === false) return false;
  try { return (await fetch('manifest.webmanifest?hay=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(8000) })).ok; } catch (e) { return false; }
}
let andando = null, otra = false; const recien_pedidos = new Map();      // los cambios que acaba de pedir, hasta que el Panel los nombre: {número: video}
function pregunta() {
  if (andando) { otra = true; return andando; }
  andando = (async () => { do { otra = false; let repite = false; try { repite = await vuelta(); } catch (e) { console.error(e); } if (!repite) primera = false; pinta(); } while (otra); })().finally(() => { andando = null; refresca(); });
  return andando;
}
function pon_estado(llego) {
  const bueno = ultimo ? L.conFrescos(llego, ultimo.r) : llego;
  vacias = 0; tropiezo = false; red = 'bien'; if (!union().clave) aviso = null;
  for (const x of bueno.pedidos || []) recien_pedidos.delete(x.id);
  pon('ultimo', ultimo = { r: bueno, recibido: Date.now() });
  if (bueno.pagos && bueno.pagos.length) {      // al llegar la fecha que sigue, se guarda la que ya pasó: de ahí sale «¿Pagaste…?»
    const antes = lee('cobros') || {}, hoy_ = new Date(Date.now() - 5 * L.HORA).toISOString().slice(0, 10), junto = p => { const a = antes[p.que] || {}; return [p.que, { ...p, visto: Date.now(), paso: a.dia && a.dia < p.dia && a.dia < hoy_ ? a.dia : a.paso || null }]; };
    pon('cobros', { ...antes, ...Object.fromEntries(bueno.pagos.map(junto)) });
  }
  pon('pendientes', L.trasEstado(pendientes(), bueno, Date.now()));
  cuenta_viejos();
  renueva(bueno.avisos);                         // va por su lado: la pantalla no la espera
}
// Los números que trae el estado son los de la última ronda del Panel, hasta dos horas viejos: no coincidían con los que él ve en cada red (30-12-2026). Con la aplicación
// abierta se leen en ese momento, unos cinco segundos, y se cambian solos. Si no se puede, quedan los de antes, con su hora
let leyendo = null, leyo = 0;
function refresca(otraVez) {
  const clave = lee('clave');
  if (leyendo || !clave || document.hidden || red !== 'bien' || !otraVez && Date.now() - leyo < 4 * L.MIN || !ultimo || !L.tocaLeer(ultimo.r, Date.now())) return;
  leyo = Date.now();
  leyendo = (async () => {
    let r = { que: 'red' };
    try { r = await llama({ clave, accion: 'refrescar' }); const bueno = r.ok && L.limpio(r); if (bueno && ultimo && lee('clave') === clave) pon('ultimo', ultimo = { ...ultimo, r: L.conNumeros(ultimo.r, bueno) }); } catch (e) { console.error(e); }
    leyendo = null; pinta();
    if (!otraVez && ['red', 'fallo'].includes(r.que)) setTimeout(() => refresca(true), 5000);      // Google a veces tropieza una vez. Al Panel de antes, que no sabe leer en el momento, no se le insiste
  })();
  pinta();
}
// Devuelve true si no le contestaron bien y va a preguntar otra vez en un momento
async function vuelta() {
  if (union().clave) await une(union());
  const clave = lee('clave');
  if (!clave) return;
  for (const p of L.porMandar(pendientes(), Date.now())) {
    const r = await llama(L.mensaje(clave, p));
    if (r.que === 'sin_clave') break;
    if (r.que === 'red') continue;                 // uno trabado no frena a los de atrás ni deja sin preguntar el estado
    if (r.que === 'negado') recien_pedidos.delete(p.id);
    pon('pendientes', L.trasMandar(pendientes(), p, r)); pinta();
  }
  const r = await llama({ clave, accion: 'estado' }), bueno = r.ok && L.limpio(r);
  if (r.que === 'suelta') return true;              // la soltamos nosotros: ya va otra
  if (bueno) { pon_estado(bueno); return false; }
  if (r.que === 'sin_clave') { if (++vacias > 1) { pon('ultimo', ultimo = null); pon('cobros', null); } } else if (vacias === 1) vacias = 0;      // ya no está unido: ni los pagos ni los pedidos se quedan a la vista
  if (r.que === 'red' && !await hayInternet()) { red = 'sin'; tropiezo = false; return false; }
  // Google a veces tropieza una vez: antes de decir que el vigilante no contesta, o que el teléfono ya no está unido, se pregunta de nuevo
  if (!tropiezo) { tropiezo = true; setTimeout(pregunta, 4000); return true; }
  if (r.que !== 'sin_clave') red = 'vigilante';
  return false;
}
const desunido = () => vacias > 1;

// ── Unir: la clave la crea este teléfono y se guarda antes de mandar su huella. Si se corta, se repite igual. La de antes sirve hasta que acepten la nueva ──
const hexa = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const huella = async t => hexa(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const COPIA = 'Deja el dedo sobre el enlace del correo, toca Copiar enlace, vuelve aquí y toca Pegar.', PIDE = `Pide en tu chat de la fábrica que abran la entrada. Te llega un correo nuevo. ${COPIA}`;
async function une(u) {
  const r = await llama({ accion: 'unir', pin: u.pin, huella: await huella(u.clave) }, u.panel);
  if (union().clave !== u.clave) return;                       // mientras viajaba, pegó otro
  if (r.ok) {
    pon('clave', u.clave); pon('panel', u.panel); pon('ultimo', ultimo = null); pon('union', null);
    vacias = 0; aviso = null; probo = false; if (!ocupado) etapa = ofrece();
    try { navigator.storage.persist(); } catch (e) {}
    return;
  }
  if (r.que !== 'negado' && r.que !== 'parar') {
    aviso = r.que === 'red' && !await hayInternet() ? { color: 'mute', dibujo: 'mute', frase: 'Sin internet', oir: 'Tu teléfono no tiene internet. Apenas vuelva, lo intento de nuevo.' }
      : { frase: 'No me contestan', oir: 'No me contestaron. Lo intento de nuevo en un rato. Si no pasa nada, vuelve a pegar lo mismo.' };
    return;
  }
  pon('union', { panel: u.panel });                              // ese PIN no se repite solo: gastaría los intentos
  aviso = r.que === 'negado' ? { frase: 'PIN equivocado', oir: `${r.error || 'Ese PIN no es.'} ${COPIA}` } : { frase: 'Entrada cerrada', oir: `${r.error || 'La entrada está cerrada.'} ${PIDE}` };
}
async function recibe(texto, conBoton) {
  const s = L.saca(texto), u = union();
  if (!s.url && !s.pin) { if (conBoton) { aviso = { frase: 'Copia otra vez', oir: `Eso no es lo que necesito. ${COPIA}` }; pinta(); } return; }
  const n = { panel: s.url || u.panel, pin: s.pin || u.pin }; I('pegado').value = '';
  if (n.panel && n.pin) n.clave = u.clave && u.panel === n.panel && u.pin === n.pin ? u.clave : hexa(crypto.getRandomValues(new Uint8Array(32)));
  if (!pon('union', n) || union().clave !== n.clave) { aviso = { frase: 'No pude guardar', oir: 'Tu teléfono no me deja guardar. Mira si le queda espacio y vuelve a pegar.' }; return pinta(); }
  if (!n.clave) {
    aviso = n.panel ? { frase: 'Falta el PIN', oir: `Ya tengo la dirección, pero le faltan los seis números del final. ${COPIA}` } : { frase: 'Falta la dirección', oir: `Ya tengo los seis números, pero falta la dirección. ${COPIA}` };
    return pinta();
  }
  aviso = { color: 'mute', dibujo: 'espera', frase: 'Un momento', oir: 'Estoy uniendo tu teléfono.' }; primera = true; pinta();
  await pregunta();
}

// ── Los avisos: el permiso lo da él con un toque, y desde ahí el teléfono se ocupa solo ──
const puede = 'PushManager' in window && 'Notification' in window && !!navigator.serviceWorker;
const ofrece = () => puede && L.ofreceAvisos(Notification.permission, lee('luego_avisos'), Date.now()) ? 'ofrece' : null;
// «etapa»: qué dice esa pantalla, o nada si no toca. Se decide al abrir, para que nunca le quite lo que está tocando
let etapa = ofrece(), ocupado = false, probo = false;
const aTiempo = (promesa, ms) => Promise.race([promesa, new Promise((_, no) => setTimeout(no, ms, new Error('tarda')))]);
// La de antes se da de baja primero: con otra llave el teléfono no dejaría hacer la nueva, y una que Apple ya mató volvería a salir tal cual
async function suscribe(llave) {
  const { pushManager } = await navigator.serviceWorker.ready, vieja = await pushManager.getSubscription();
  if (vieja) await vieja.unsubscribe();
  return pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: L.de64(llave) });
}
// Pide la llave, se suscribe y le dice al vigilante adónde mandar. El tope va porque el teléfono a veces no contesta ni que sí ni que no
async function entrega(mas) {
  const clave = lee('clave'), r = await llama({ clave, accion: 'avisar' });
  if (!r.ok) return r;
  let destino;
  try { const s = await aTiempo(suscribe(r.llave), 20000); destino = { url: s.endpoint, p256dh: L.a64(s.getKey('p256dh')), auth: L.a64(s.getKey('auth')) }; } catch (e) { return { ok: false, que: 'telefono' }; }
  return llama({ clave, accion: 'avisar', destino, ...mas });
}
async function activa() {
  if (ocupado) return;
  ocupado = probo = true; etapa = 'espera';
  let fin = 'ofrece';                                            // cerró la pregunta sin contestar: se le ofrece igual
  try {
    const pide = Notification.requestPermission();                 // antes de cualquier espera: si no, el iPhone lo niega
    calla(); pinta();
    const permiso = await aTiempo(pide, L.MIN).catch(() => {
      pide.then(x => { if (x === 'granted' && etapa === 'ofrece') activa(); }, () => {});      // contestó tarde: su «Permitir» vale igual
      return Notification.permission;
    });
    if (permiso === 'denied') fin = 'negado';
    if (permiso === 'granted') { const r = await entrega(); fin = L.comoQuedo(r, r.ok || !['red', 'telefono'].includes(r.que) || await hayInternet()); }
  } catch (e) { fin = 'no_pudo'; }
  ocupado = false; if (etapa === 'espera') etapa = fin;            // si mientras tanto tocó «Ahora no», no se le vuelve a poner delante
  pinta();
}
// Callada, y como mucho una vez cada vez que abre: el teléfono cambia de dirección sin avisar, y el vigilante borra las que murieron.
// Con la pantalla de avisos puesta no corre: le dejaría el botón sin responder
async function renueva(avisos) {
  if (!puede || ocupado || probo || etapa || Notification.permission !== 'granted') return;
  ocupado = probo = true;
  try {
    const s = await aTiempo(navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()), 20000);
    if (!s || (await huella(s.endpoint)).slice(0, 12) !== avisos) await entrega({ prueba: false });
  } catch (e) {} finally { ocupado = false; }
}


const PANTALLAS = {
  inicio: { color: 'idea', dibujo: 'comparte', frase: 'Ponla en inicio', oir: 'Primero ponla con tus aplicaciones. Toca compartir, el cuadrito con la flecha hacia arriba; si no lo ves, toca antes los tres puntos. Baja y elige Agregar a inicio. Después ábrela desde su icono nuevo, no desde aquí.' },
  unir: { color: 'idea', dibujo: 'celu', frase: 'Une tu iPhone', oir: 'Abre el correo que te llegó. Deja el dedo sobre el enlace y toca Copiar enlace. Vuelve aquí y toca Pegar. Si el teléfono pregunta, toca Pegar otra vez. Si no te llegó ningún correo, pide en tu chat de la fábrica que abran la entrada.' },
  otra: { color: 'idea', dibujo: 'celu', frase: 'Une tu iPhone', oir: `Tu teléfono ya no está unido. ${PIDE}` },
};
function modo() {
  if (navigator.standalone === false) return 'inicio';      // en Safari se gastaría el PIN: lo guardado ahí no pasa a la aplicación
  return !lee('clave') || desunido() || union().clave ? 'unir' : etapa ? 'avisos' : 'diario';
}
const mira = () => L.vista({ ultimo: ultimo, pendientes: pendientes(), despues: lee('despues'), ahora: Date.now(), red, primera, oida });

/* ═════════ de lo que contesta el Panel a lo que se pinta ═════════ */
let D = null, v = null, pagado = null;
const nada = l => l.filter(x => typeof x === 'number'), suma = l => nada(l).length ? nada(l).reduce((a, b) => a + b, 0) : null;
const horaDe = ms => L.cuando(new Date(ms).toISOString(), Date.now()).split(' ')[1], carga = () => app.dataset.estado === 'carga';
const clavePago = p => `${p.que}|${p.iso}`;
/* el mismo día, n meses después; un 31 cae el último del mes que no lo tiene */
const otroMes = (iso, n) => { const [a, m, d] = iso.split('-').map(Number), u = new Date(Date.UTC(a, m + n, 0)).getUTCDate(); return new Date(Date.UTC(a, m - 1 + n, Math.min(d, u))).toISOString().slice(0, 10); };
/* si un día el Panel no nombra un pago, se recuerda lo último que se supo de él. A los diez días sin oírlo se olvida: lo canceló */
const cobros = (van, ahora) => [...van, ...Object.values(lee('cobros') || {}).filter(x => x && x.que && x.dia && ahora - x.visto < 10 * L.DIA && !van.some(p => p.que === x.que))];
/* De cada pago, el primero que él no marcó, desde cuatro días atrás: el que se pasó se queda y el marcado salta al mes que sigue. «antes»: el que acaba de marcar, por si se equivocó.
   El que ya pasó es una fecha que dio el Panel («paso»), nunca restar un mes. Y se miran cinco años: aunque entre después de mucho, siempre hay uno por venir */
function cuota(p, idos, ahora) {
  const lejos = iso => L.dia(Date.parse(iso + 'T12:00:00-05:00')) - L.dia(ahora), ya = iso => idos.includes(`${p.que}|${iso}`), paso = ((lee('cobros') || {})[p.que] || {}).paso, van = [paso, ...[...Array(60)].map((_, n) => otroMes(p.dia, n))].filter((iso, i) => iso && lejos(iso) >= -TARDE && (i || lejos(iso) < 0 && iso >= PRIMERO)), iso = van.find(x => !ya(x)) || van[van.length - 1], [, m, n] = iso.split('-');
  return { que: p.que, monto: p.monto, nota: iso === p.dia && p.nota || '', iso, dia: `${+n} ${Object.keys(MES)[m - 1]}`, faltan: lejos(iso), antes: van.find(x => x < iso && ya(x)) || null };
}
function datos() {
  const r = ultimo && ultimo.r || {}, ahora = Date.now(), paso = r.hora ? L.dia(ahora) - L.dia(Date.parse(r.hora)) : 0, fresco = !!r.hora && paso === 0, redes = {};
  for (const k of REDES) {
    // Los números de TikTok llegan pocas veces al día («lento»): los suyos son del último día en que contó. «atras»: 0 si fue hoy, y entonces suma con las otras; 1 si fue ayer
    const x = r.redes && r.redes[k] || {}, dias = x.dias || Array(14).fill(null), can = x.canales || [], lento = k === 'tiktok', atras = lento && x.hora ? Math.max(0, L.dia(ahora) - L.dia(Date.parse(x.hora))) : 0, vale = lento && x.hora ? atras < 2 : fresco;
    redes[k] = { lento, atras, hora: x.hora || null, vistas_hoy: vale ? x.hoy ?? null : null, ayer: vale ? x.ayer ?? null : null, ganados_hoy: fresco ? x.seg_hoy ?? null : null, seguidores: x.seg ?? null, falta: x.falta || null, mejor: x.mejor || null,
      dias: paso > 0 && !(lento && x.hora) ? [...dias.slice(paso, -1), null, ...Array(Math.min(14, paso)).fill(null)].slice(-14) : dias,
      canales: [...can, ...L.CANALES.filter(c => !can.some(o => o.canal === c)).map(c => ({ canal: c }))].map(c => ({ canal: c.canal, hoy: vale ? c.hoy ?? null : null, seguidores: c.seg ?? null, vistas: c.vistas ?? null, ganados: fresco ? c.seg_hoy ?? null : null, dias: c.dias || null, mejor: c.mejor || null, gente: c.gente || null })) };
    // y mientras no se sepa ni eso, el total de sus videos de los últimos 30 días
    redes[k].total = lento && redes[k].vistas_hoy == null ? suma(redes[k].canales.map(c => c.vistas)) : null;
  }
  const crudas = r.salidas || (r.proximo && r.proximo.canal ? [{ canal: r.proximo.canal, hora: r.proximo.hora, titulo: '', salio: false }] : []);
  const sal = crudas.map(s => ({ ...s, ms: Date.parse(s.hora) })).filter(s => C[s.canal] && s.ms).sort((a, b) => a.ms - b.ms), pon1 = s => ({ ms: s.ms, video: s.video || null, v: s.v || '', canal: s.canal, titulo: s.titulo || '', cuando: L.cuando(s.hora, ahora), dia: L.cuando(s.hora, ahora).split(' ')[0], hora: horaDe(s.ms), dicha: L.horaDicha(s.hora, ahora), ya: s.salio === true });
  const idos = marcados();
  /* cada canal con lo suyo: sus tres redes, sus días y su video con más vistas. Nada se suma con otro canal */
  const canal = Object.fromEntries(CAN.map(c => {
    const suyas = Object.fromEntries(REDES.map(k => { const x = redes[k], y = x.canales.find(o => o.canal === c), corre = x.lento ? x.atras : paso; return [k, { red: k, lento: x.lento, atras: x.atras, hora: x.hora, falta: x.falta, hoy: y.hoy, seguidores: y.seguidores, ganados: y.ganados, vistas: y.vistas, gente: y.gente, dias: y.dias && (corre > 0 ? [...y.dias.slice(corre, x.lento ? 14 : 13), ...Array(Math.min(14, corre) + (x.lento ? 0 : 1)).fill(null)].slice(-14) : y.dias) }]; }));      // lo que iba ayer a las diez no es lo de ayer: ese día queda sin saberse. TikTok sí manda días enteros
    const van = REDES.filter(k => suyas[k].hoy != null && !suyas[k].atras), hoy = suma(van.map(k => suyas[k].hoy));
    // un día se sabe si YouTube o Facebook lo contaron; el de hoy es lo que se ve en el círculo
    const dias = [...Array(14)].map((_, i) => { const d = Object.fromEntries(REDES.map(k => [k, i === 13 ? van.includes(k) ? suyas[k].hoy : null : suyas[k].dias ? suyas[k].dias[i] : null])); return d.youtube == null && d.facebook == null && !(i === 13 && van.length) ? null : { ...d, suma: suma(REDES.map(k => d[k])) }; });
    const suyos = REDES.flatMap(k => { const x = r.redes && r.redes[k] || {}, y = (x.canales || []).find(o => o.canal === c); return (y && y.mejor ? [y.mejor] : [x.mejor, ...x.ultimos || []].filter(m => m && m.canal === c)).filter(m => m.vistas > 0).map(m => ({ titulo: m.titulo, vistas: m.vistas, red: k })); });
    return [c, { canal: c, redes: suyas, van, hoy, dias, mejor: suyos.sort((a, b) => b.vistas - a.vistas)[0] || null, proximo: sal.filter(s => s.canal === c && s.salio !== true && s.ms > ahora - 30 * L.MIN).map(pon1)[0] || null }];
  }));
  return {
    canal,
    gente: redes.youtube.seguidores ?? suma(v.meta.map(c => c.subs)),
    redes, salio: sal.filter(s => s.salio === true && L.dia(s.ms) === L.dia(ahora)).map(pon1), proximos: sal.filter(s => s.salio !== true && s.ms > ahora - 30 * L.MIN).slice(0, 9).map(pon1),
    meta: { pide: v.meta[0] ? v.meta[0].pide : 500, canales: v.meta.length ? v.meta : L.CANALES.map(c => ({ canal: c, subs: null })) },
    temas: r.temas || null, reservas: r.reservas || [], asegurados: r.salidas ? L.asegurados(r.salidas, ahora) : null, trabaja: r.trabaja || null, pedidos: r.pedidos || [],
    pagos: cobros(r.pagos || [], ahora).map(p => cuota(p, idos, ahora)).sort((a, b) => a.faltan - b.faltan),
  };
}

/* números para decirlos: lo que no se sabe se dice, nunca se inventa */
const de_ = t => /mill(ón|ones)$/.test(t) ? t + ' de' : t, vistas_ = n => `${de_(letras(n, 'f'))} vista${n === 1 ? '' : 's'}`, gente_ = (n, r) => `${de_(letras(n, 'm'))} ${n === 1 ? GENTE[r].slice(0, -2) : GENTE[r]}`;
const dice_pago = p => `${p.que}: ${plata(p.monto)}, ${fecha(p.dia)}. ${faltan(p.faltan)}.${p.nota ? ` ${p.nota[0].toUpperCase()}${p.nota.slice(1).replace(/[.\s]+$/, '')}.` : ''}`;
const plazo = n => n === 0 ? ['Hoy', ''] : n === 1 ? ['Mañana', ''] : n === -1 ? ['Ayer', ''] : n < 0 ? [String(-n), 'días tarde'] : [String(n), 'días'], tarde = p => p.faltan < 0;
/* lo de una red en un canal. «solo»: cuando se dice suelta, con el nombre del canal */
const hora_dicha = x => escrito ? a_las(x).replace(/^a /, '') : L.horaDicha(x.hora, Date.now()).replace(/^hoy a /, ''), sale_ = p => escrito ? `${p.dia.toLowerCase()} a la${p.hora.startsWith('1:') ? '' : 's'} ${p.hora}` : p.dicha;
function dice_red(c, r, solo) {
  const x = D.canal[c].redes[r], de = solo ? `En ${NOMBRE[r]}, ${NOMBRE[c]} ` : `${NOMBRE[r]}: `, vieja = x.hoy != null && !x.atras && pasada(x), gente = x.seguidores == null ? '' : `${solo ? ' y tiene ' : vieja || !escrito ? ', y ' : ' y '}${gente_(x.seguidores, r)}${x.ganados > 0 ? `, ${letras(x.ganados)} más hoy` : ''}`;
  if (x.hoy != null) return `${de}${solo ? x.atras ? 'sumó ' : 'lleva ' : ''}${vistas_(x.hoy)}${x.atras ? ' ayer' : solo ? ' hoy' : ''}${vieja ? `, hasta ${hora_dicha(x)}` : ''}${gente}.`;
  if (x.vistas != null) return `${de}${solo ? 'lleva ' : ''}${vistas_(x.vistas)} en los últimos treinta días.`;
  return `${x.falta === 'permiso' ? `A ${NOMBRE[r]} le falta un permiso para darme sus números.` : `${NOMBRE[r]} todavía no me da las vistas${x.lento ? '' : ' de hoy'}${solo ? ` de ${NOMBRE[c]}` : ''}.`}${x.seguidores == null ? '' : ` ${solo ? 'Tiene' : 'Ahí tiene'} ${gente_(x.seguidores, r)}${x.ganados > 0 ? `, ${letras(x.ganados)} más hoy` : ''}.`}`;
}
const sabe_algo = z => z.hoy != null || z.vistas != null || z.seguidores != null || z.falta === 'permiso';
/* la página de un canal, contada. Es lo mismo que se lee con el librito: solo cambia que ahí los números van en cifras */
function dice_canal(c) {
  const x = D.canal[c], m = x.mejor, p = x.proximo, punto = s => s.replace(/[.\s]+$/, '') + (/[?!]$/.test(s) ? '' : '.');
  return [app.dataset.estado === 'sin' && 'No tienes internet: esto es lo último que supe.', x.hoy == null ? `${NOMBRE[c]} todavía no tiene contadas las vistas de hoy.` : `${NOMBRE[c]} lleva ${vistas_(x.hoy)} hoy.`, ...REDES.filter(r => x.hoy != null || sabe_algo(x.redes[r])).map(r => dice_red(c, r)),
    m && `Su video con más vistas: ${punto(m.titulo)} Van ${vistas_(m.vistas)} en ${NOMBRE[m.red]}.`, p && `El próximo sale ${sale_(p)}${p.titulo ? `: ${punto(p.titulo)}` : '.'}`].filter(Boolean).join(' ');
}
/* y de un vistazo, para leer en Inicio: una línea por canal */
const dice_linea = c => { const x = D.canal[c], y = x.redes.youtube; return `${NOMBRE[c]}: ${x.hoy == null ? 'todavía sin las vistas de hoy' : `${vistas_(x.hoy)} hoy`}${y.seguidores == null ? '' : ` y ${gente_(y.seguidores, 'youtube')}${y.ganados > 0 ? `, ${letras(y.ganados)} más hoy` : ''}`}.`; };

/* ═════════ el estado de Inicio: una sola cosa a la vez, la más importante ═════════ */
const PAGUE = p => `<button class="pildora fuerte" style="--sobre:${tarde(p) ? '#fff' : 'var(--cafe)'}" data-haz="pague" data-pago="${seguro(clavePago(p))}">Ya pagué</button>`;
const VISTO = '<svg class="traza" viewBox="0 0 100 100"><path d="M23 53l18.500 18.500L78 32" pathLength="1" fill="none" stroke="currentColor" stroke-width="12.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* los ojitos del ser de luz: mientras pregunta, miran a los lados; de lo que todavía no se sabe, duermen. Nunca un guion */
const GIRA = '<svg class="espera-gira" viewBox="0 0 214 214" aria-hidden="true"><circle cx="107" cy="107" r="104.700" pathLength="100" stroke-dasharray="22 100"/></svg><svg class="ojitos" viewBox="0 0 214 214" aria-hidden="true"><rect x="72" y="86" width="15" height="42" rx="7.500"/><rect x="127" y="86" width="15" height="42" rx="7.500"/></svg>';
const DUERME = '<svg class="ojitos duermen" viewBox="0 0 214 214" aria-hidden="true"><path d="M62 110q15 15 30 0M122 110q15 15 30 0"/></svg>';
const botonDe = (b, lado) => b ? `<button class="pildora ${lado === 'si' && !b.corre && b.hace !== 'volver' ? 'fuerte' : ''} ${b.corre ? 'vence' : ''}" data-boton="${lado}">${seguro(b.texto)}</button>` : '';
const tocaPagar = () => !!(D && D.pagos[0] && D.pagos[0].faltan <= URGE);
/* el pago le gana a todo lo que no le pide nada (arreglando, sin noticias, sin internet) y, el mismo día o pasado, también a una idea. Solo lo rojo va antes */
const manda_pago = () => tocaPagar() && v.color !== 'bad' && !['Sin noticias', 'Sin vigilante'].includes(v.frase) && ![v.no, v.si].some(b => b && b.corre) && (!v.propuesta || D.pagos[0].faltan < 1);
function heroe() {
  // primero se escucha y después se decide: ningún botón nace apagado
  const p = D.pagos[0], pide = v.si && v.si.apagado ? `<button class="pildora fuerte escuchar" data-haz="oye"><span class="p1">${ico('oir')}Escuchar</span><span class="p2">${ico('pausa')}Callar</span></button>` : botonDe(v.no, 'no') + botonDe(v.si, 'si');
  if (pagado) return { k: 'pagado', c: 'var(--verde)', icono: VISTO, titulo: seguro(pagado.que) + ' pagado', oir: '', pide: '<button class="pildora" data-haz="deshacer">Deshacer</button>' };
  if (manda_pago()) {
    const [n, q] = plazo(p.faltan), mas = v.color === 'ok' ? '' : v.propuesta ? ' Además, te espera una idea.' : ' Además: ' + v.oir;
    return { c: tarde(p) ? 'var(--rojo)' : 'var(--oro)', tinta: tarde(p) ? '#fff' : 'var(--cafe)', k: 'toca', titulo: tarde(p) ? `¿Pagaste ${seguro(p.que)}?` : 'Paga ' + seguro(p.que), oir: (tarde(p) ? '¿Ya pagaste? ' : 'Ya toca pagar ') + dice_pago(p) + mas,
      icono: p.faltan < -1 ? `<small style="font-size:2.600rem;font-weight:800">Hace</small><b style="font-size:8rem">${-p.faltan}</b><small style="font-size:2.600rem;font-weight:800">días</small>` : `<b style="font-size:${talla(n, q ? 10.4 : 11.6, q ? 16 : n.length < 5 ? 12.8 : 15)}">${n}</b>${q ? `<small style="font-size:2.800rem;font-weight:800">${q}</small>` : ''}`,
      pide: `<span class="monto"><span>${plataVer(p.monto)}</span></span>${PAGUE(p)}` };
  }
  const base = { k: '', titulo: seguro(v.frase), oir: v.oir + (v.oir && tocaPagar() ? (tarde(p) ? ' Además, ¿ya pagaste? ' : ' Además, ya toca pagar ') + dice_pago(p) : ''), pide }, de = {
    ok: { c: 'var(--verde)', icono: VISTO }, idea: { c: 'var(--azul)', icono: v.dibujo === 'idea' ? '<svg><use href="#d-foco"/></svg>' : dibuja(v.dibujo), llama: !!(v.si && v.si.apagado) },
    fix: { c: 'var(--oro)', tinta: 'var(--cafe)', icono: dibuja('fix') }, bad: { c: 'var(--rojo)', icono: '<svg><use href="#d-mal"/></svg>' }, luego: { c: 'var(--rojo)', hueca: 1, icono: dibuja('reloj') },
  }[v.color] || { c: 'var(--gris)', hueca: 1, icono: v.dibujo === 'espera' ? GIRA : v.dibujo !== 'mute' ? dibuja(v.dibujo) : v.frase === 'Sin internet' ? '<svg><use href="#d-sin"/></svg>' : dibuja('reloj') };      // «Sin noticias» no es que falle su teléfono
  return { ...base, ...de };
}

/* ═════════ las páginas ═════════ */
const mas = g => g > 0 ? `<span class="mas">+${num(g)}</span>` : g < 0 ? `<span class="mas menos">−${num(-g)}</span>` : '';
const letraTitulo = t => `font-size:${Math.min(3.6, 39 / Math.max(1, t.length) / .55).toFixed(2)}rem`;
const hueso = (n, ancho) => n == null && carga() ? `<span class="hueso" style="width:${ancho}rem;height:.740em"></span>` : num(n);      // el número que viene en camino respira
/* el título en pocas palabras (veinte por página, contándolo todo): mejor una frase entera, y nunca acabado en «que», «de» o «la». Completo se oye al tocarlo */
function recorta(t, tope) {
  const p = t.split(/\s+/); if (p.length <= tope) return t; const f = p.slice(0, tope).findIndex((w, i) => i > 1 && /[.?!]$/.test(w)); if (f > 0) return p.slice(0, f + 1).join(' ');
  let n = tope; while (n > 3 && /^(a|al|como|con|cuando|de|del|donde|el|en|es|la|las|le|les|lo|los|me|no|o|para|pero|por|que|se|si|sin|su|sus|te|un|una|y|[¿¡].*)$/i.test(p[n - 1])) n--; return p.slice(0, n).join(' ').replace(/[,;:]$/, '') + '…';
}
/* y si con esas palabras no entra en su sitio, menos: nunca se corta a media palabra */
function que_quepa(x, t, n = 99) { x.textContent = recorta(t, n); for (n = Math.min(n, t.split(/\s+/).length) - 1; n > 2 && x.scrollHeight > x.clientHeight + 2; n--) x.textContent = recorta(t, n); }
/* cómo se llama cada día. «hace»: cuántos días atrás */
const CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], enLima = hace => new Date(Date.now() - 5 * L.HORA - hace * L.DIA), LARGO = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const nombre_dia = (hace, x) => hace + x.atras < 2 ? ['Hoy', 'Ayer'][hace + x.atras] : (d => `${LARGO[d.getUTCDay()]} ${d.getUTCDate()}`)(enLima(hace + x.atras));
const rotulo_dia = (hace, x) => { const n = hace + x.atras, d = CORTO[enLima(n).getUTCDay()]; return n > 1 ? `<small data-l="${d[0]}"></small>` : `<small>${['Hoy', 'Ayer'][n] || d}</small>`; };
/* los últimos días de un canal, siete como mucho: cada barra lleva sus redes una sobre otra, cada una de su color */
function barras(c) {
  const siete = D.canal[c].dias.slice(-7), pri = siete.findIndex(d => d && d.suma > 0), n = pri < 0 ? 0 : 7 - pri, top = Math.max(1, ...siete.map(d => d ? d.suma : 0));
  if (n < 2) return '';      // un solo día ya lo dice el círculo
  return `<div class="dias" style="--n:${n}">${siete.map((d, i) => { if (i < pri) return ''; const hace = 6 - i;
    return `<button data-dia="${hace}" class="${hace ? hace === 1 ? 'ayer' : '' : 'hoy'} ${d ? '' : 'hueco'}" style="--v:${d ? (d.suma / top).toFixed(4) : 0};--i:${i - pri}" aria-label="${nombre_dia(hace, { atras: 0 })}: ${d ? num(d.suma) + ' vistas' : 'no se sabe'}"><span><i>${d ? REDES.filter(r => d[r] > 0).map(r => `<s style="--c:${COLOR[r]};flex-grow:${d[r]}"></s>`).join('') : ''}</i></span>${rotulo_dia(hace, { atras: 0 })}</button>`; }).join('')}</div>`;
}
const PAGINA = {
  inicio() {
    const h = heroe(), pr = D.proximos[0];
    // las vistas de hoy de cada canal, sin sumarlas: lo que no se sabe no ocupa sitio. Se toca y lleva a su página
    const tres = CAN.filter(c => D.canal[c].hoy != null || carga()), corren = carga() || D.meta.canales.some(c => c.subs != null), letra = Math.min(...tres.map(c => parseFloat(talla(num(D.canal[c].hoy), 3.9, 10.4))), 3.9);
    const cabe_ = Math.max(...D.meta.canales.map(c => c.subs == null ? 0 : num(c.subs).length));      // la misma pista para los tres: si no, el de número más largo se vería más atrás
    const carriles = D.meta.canales.map(c => `<button class="carril" style="--v:${entre((c.subs || 0) / D.meta.pide, 0, 1)};--l:${cabe_}" data-dice="${c.subs == null ? 'Todavía no tengo los números de tus canales.' : `${C[c.canal].nombre} tiene ${gente_(c.subs, 'youtube')}. La ${c.subs < 500 ? 'primera meta' : 'meta'} es ${letras(c.subs < 500 ? 500 : D.meta.pide)}.`}"><span class="hecho"></span><span class="corre">${cara(c.canal)}${c.subs == null ? '' : `<b>${num(c.subs)}${(g => g > 0 ? `<em>+${num(g)}</em>` : '')(D.canal[c.canal].redes.youtube.ganados)}</b>`}</span></button>`).join('');
    // los de hoy, siempre a la vista: los que ya salieron con su visto y los que faltan, apagados
    const salio = D.salio.slice(-3), siguen = pr && pr.dia === 'Hoy' ? D.proximos.slice(1).filter(x => x.dia === 'Hoy') : [], chicas = [...salio.map(x => cara(x.canal, `<span class="ya">${ico('check')}</span>`)), ...siguen.map(x => cara(x.canal, '', 'falta'))].slice(-3), dice = pr ? pr.cuando : salio.length || v.proximo.frase === 'Sin video' ? 'Sin video' : '';
    return `<div class="alto ${h.pide ? 'pide' : ''}" style="--c:${h.c}"><h1 class="titulo" style="${letraTitulo(h.titulo)}">${h.titulo}</h1><div class="acciones">${h.pide || ''}</div></div>
    ${tres.length ? `<div class="numeros" style="--n:${tres.length}"><p>${rotulo_inicio()}</p>${tres.map(c => `<button class="numero" data-ir="${c}" style="--c:${COLOR[c]}"><span class="cifra" style="font-size:${letra}rem">${ico('ojo')}${hueso(D.canal[c].hoy, 6)}</span><span class="que">${NOMBRE[c]}</span></button>`).join('')}</div>` : ''}
    ${corren ? `<div class="tarjeta carrera"><div>${carriles}</div><div class="meta"><svg aria-hidden="true"><use href="#moneda"/></svg>${num(D.meta.pide)}</div></div>` : ''}
    ${dice || carga() ? `<button class="tarjeta fila ${chicas.length > 2 || dice.length > 12 ? 'muchos' : ''}" ${pr || salio.length ? `data-visor="${pr ? salio.length : 0}"` : ''}>${dice ? `${pr ? `<span class="mira">${cara(pr.canal, pr.video ? `<span class="se-ve">${ico('oir')}</span>` : '')}</span>` : ''}<span class="cuando">${seguro(dice)}</span><span class="salio">${chicas.join('')}</span>` : '<span class="hueso"></span><span class="hueso"></span>'}</button>` : ''}`;
  },
  pagos() {
    const p = pagado || D.pagos[0], q = D.pagos.filter(x => p && x.que !== p.que), ya = pagado || tocaPagar(); if (!p) return '<div class="debe"></div>';
    return `<div class="debe ${ya ? 'pide' : ''}" ${tarde(p) && !pagado ? 'style="--c:var(--rojo)"' : ''}><span class="cifra">${plataVer(p.monto)}</span><span class="que">${pagado ? seguro(p.que) + ', pagado' : p.faltan < -1 ? '' : dia(p.dia)}</span><div class="acciones">${pagado ? '<button class="pildora" data-haz="deshacer">Deshacer</button>' : ya ? PAGUE(p) : ''}</div></div>
    ${q.slice(0, 2).map(x => `<button class="tarjeta cuenta" ${x.antes ? `data-marcado="${seguro(x.que)}"` : `data-dice="${seguro(dice_pago(x))}"`}>${disquito(x)}<div><h2>${seguro(x.que)}</h2><p>${dia(x.dia)}</p></div><b>${plataVer(x.monto)}</b></button>`).join('')}`;
  },
  canal(c) {
    const x = D.canal[c], y = x.redes.youtube, m = x.mejor, dias = barras(c), largas = REDES.some(r => num(x.redes[r].hoy ?? x.redes[r].vistas).length > 5);
    return `<div class="red ${dias ? '' : 'sobra'} ${y.seguidores == null ? 'sin-gente' : ''} ${m ? '' : 'sin-mejor'}"><div class="alto">${y.seguidores == null ? '' : `<div class="gente"><span class="cifra">${num(y.seguidores)}</span>${mas(y.ganados)}<span class="que">${y.seguidores === 1 ? 'suscriptor' : 'suscriptores'}</span></div>`}</div>
    ${dias}
    <div class="tarjeta caras ${largas ? 'largas' : ''}">${REDES.map(r => { const z = x.redes[r], n = z.hoy ?? z.vistas; return `<button data-red="${r}" aria-label="${NOMBRE[r]}">${emblema(r)}${n == null ? `<b class="solo">${NOMBRE[r]}</b>` : `<b>${ico('ojo')}${num(n)}</b>`}<small>${bajo_red(z, x)}</small></button>`; }).join('')}</div>
    ${m ? `<button class="tarjeta fila" data-mejor><span class="mira">${emblema(m.red)}<svg class="corona" aria-hidden="true"><use href="#corona"/></svg></span><span class="titulito" data-t="${seguro(m.titulo)}" data-n="8"></span><b>${ico('ojo')}${num(m.vistas)}</b></button>` : ''}</div>`;
  },
};
/* cada red, con su color y su dibujo: se reconoce sin leer */
const emblema = r => `<span class="ro emblema" data-de="${r}" style="--c:${COLOR[r]}"><svg class="g" viewBox="0 0 48 48" aria-hidden="true"><use href="#g-${r}"/></svg></span>`;
/* debajo de cada red: su gente; TikTok no la da, así que dice de cuándo son sus números. Y la que lleva rato sin contestar, mientras la otra sí, también dice su hora: el círculo no la dice por ella */
const bajo_red = (z, x) => z.hoy != null && !z.lento && pasada(z) && !de_cuando(x.redes) ? relojito(z) : z.seguidores != null ? `${ico('gente')}${num(z.seguidores)}${z.ganados > 0 ? `<em>+${num(z.ganados)}</em>` : ''}` : z.hoy == null ? z.vistas == null ? '' : 'en un mes' : z.atras ? 'ayer' : z.lento && z.hora ? relojito(z) : '';
const relojito = z => ico('hora') + a_las(z).replace(/^a las? /, '');      // con el dibujo de un reloj sobran las palabras
/* el aro se va llenando mientras se acerca el día: vacío a un mes, lleno el mismo día */
const PLAZO = (n, r = 48) => `<svg class="plazo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}"/><circle cx="50" cy="50" r="${r}" pathLength="100" stroke-dasharray="${entre(100 - n / .3, 3, 100).toFixed(1)} 200"/></svg>`;
const disquito = (x, t = '') => { const [n, q] = t && t < 6 && x.faltan === 1 ? ['1', 'día'] : plazo(x.faltan); return `<span class="ro disquito ${x.antes ? 'hecho' : tarde(x) ? 'tarde' : x.faltan <= URGE ? 'ya-toca' : ''}" ${t && `style="--t:${t}rem"`}>${x.antes ? ico('check') : `${x.faltan > URGE ? PLAZO(x.faltan) : ''}<b style="font-size:calc(var(--t)*${(parseFloat(talla(n, .37, .78))).toFixed(3)})">${n}</b>${q ? `<span>${q.split(' ')[0]}</span>` : ''}`}</span>`; };
const redonda = (arriba, n, abajo) => `<small>${seguro(arriba)}</small><b style="font-size:${talla(n, 8.2, 17.4)}">${n}</b><small ${abajo.length > 10 ? 'class="ancha"' : ''}>${abajo}</small>`;
/* lo que se ve es de hace rato: sin internet, sin vigilante o todavía preguntando. Con «Sin noticias» la callada es la fábrica: los números llegan igual */
const callado = () => v.color === 'mute' && v.frase !== 'Sin noticias';
/* «hora» dice de cuándo es: si nadie contesta, o esa red lleva horas sin contestar, no se presenta como de ahora */
const pasada = x => !!x.hora && (callado() && !carga() || Date.now() - Date.parse(x.hora) > VIEJO), VIEJO = 20 * L.MIN;
/* a las nueve de la noche, «a las 9:05» parecía de hace un rato y era de la mañana: si es de la otra mitad del día, lo dice */
const manana_ = ms => new Date(ms - 5 * L.HORA).getUTCHours() < 12, a_las = x => { const ms = Date.parse(x.hora); return `a las ${horaDe(ms)}${manana_(ms) === manana_(Date.now()) ? '' : manana_(ms) ? ' am' : ' pm'}`.replace('a las 1:', 'a la 1:'); };
/* De cuándo son esas vistas: «actualizando», «a las 8:34» o nada, si son de ahora. Manda lo de YouTube y Facebook: los números de TikTok siempre llegan después, y su hora va debajo de ellos */
function de_cuando(redes) { const yf = ['youtube', 'facebook'].map(r => redes[r]).filter(z => (z.hoy ?? z.vistas_hoy) != null), viejas = yf.filter(pasada); return viejas.length && leyendo ? 'actualizando' : viejas.length && viejas.length === yf.length ? a_las(viejas.sort((a, b) => Date.parse(a.hora) - Date.parse(b.hora))[0]) : ''; }
/* si hoy falta YouTube o Facebook, también se dice: eso no es todo lo del canal */
const sin_red = redes => ['youtube', 'facebook'].filter(r => (redes[r].hoy ?? redes[r].vistas_hoy) == null).map(r => NOMBRE[r]), solo_ = l => l.length ? `sin ${l.join(' ni ')}` : '';
const rotulo_canal = c => de_cuando(D.canal[c].redes) || (l => l.length > 1 ? 'hoy en TikTok' : solo_(l))(sin_red(D.canal[c].redes)) || 'vistas hoy', rotulo_inicio = () => { const t = de_cuando(D.redes), l = solo_(sin_red(D.redes)); return t === 'actualizando' ? t : `vistas ${t || 'de hoy'}${l && ', ' + l}`; };
const sabe = c => !!D.canal[c] && D.canal[c].hoy != null, dormida = que => ({ hueca: 1, k: 'red', h: `<small>${que}</small>${carga() ? '<b class="hueso"></b>' : DUERME}` });
function celda_canal(c) {
  if (!sabe(c)) return { ...dormida(NOMBRE[c]), c: COLOR[c] }; const t = rotulo_canal(c), n = num(D.canal[c].hoy);
  return { c: COLOR[c], k: 'red suyo', h: `<img class="retrato" src="${C[c].cara}" alt=""><b style="font-size:${talla(n, 6.4, 16)}">${n}</b><small ${t.length > 11 ? 'class="ancha"' : ''}>${t}</small>` };
}
function celda_pagos() {
  const p = D.pagos[0], ya = tocaPagar(); if (pagado) return { c: 'var(--verde)', h: VISTO }; if (!p) return { ...dormida(NOMBRE.pagos), c: COLOR.pagos };
  return { hueca: !ya, aro: ya ? '' : PLAZO(p.faltan, 48.95), c: tarde(p) ? 'var(--rojo)' : COLOR.pagos, tinta: ya && (tarde(p) ? '#fff' : 'var(--cafe)'), k: 'red', h: redonda(p.que, ...plazo(p.faltan)) };
}
const celdas = () => { const h = heroe(); return [celda_pagos(), { ...h, h: h.icono }, ...CAN.map(celda_canal)]; };

let trazado = '';
function arma() {
  const h = heroe(), cc = celdas(), ya = tocaPagar(), traza = `${pagado ? 1 : 0}${h.k}${v.color}`;
  $('#luces').innerHTML = cc.map(x => `<div class="luz" style="--c:${x.c}"></div>`).join('');
  disco.innerHTML = '<span class="cuerpo"><span class="lente">' + cc.map(x => `<span class="capa ${x.hueca ? 'hueca' : ''}" style="--c:${x.c}">${x.aro || ''}</span>`).join('') + cc.map(x => `<span class="celda ${x.k || ''} ${x.hueca ? 'hueca' : ''}" style="color:${x.tinta || ''}">${x.h}</span>`).join('') + '</span>' + ARO + '</span>'
    + `<span class="chapa leer" role="button" aria-label="Leer">${ico('libro')}</span>`      // lo mismo que se oye, para leerlo: en el bus no puede ponerse a escuchar (2-01-2027)
    + `<span class="chapa oir">${ico('oir', 'p1')}${ico('pausa', 'p2')}${ico('otra', 'p3')}</span>`;
  disco.classList.toggle('estrena', traza !== trazado); trazado = traza;      // el visto se dibuja cuando cambia, no cada vez que llega un número
  $$('.pag').forEach(x => x.remove());
  hoja.insertAdjacentHTML('beforeend', PAG.map((p, i) => `<section class="pag" id="p-${p}" aria-label="${NOMBRE[p]}" style="--c:${COLOR[p] || h.c};grid-column:${i + 1}">${PAGINA[p] ? PAGINA[p]() : PAGINA.canal(p)}</section>`).join(''));
  tira.innerHTML = '<span class="marca" aria-hidden="true">' + PAG.map(p => `<i style="--c:${COLOR[p] || 'var(--boton)'}"></i>`).join('') + '</span>' + PAG.map(p => `<button data-ir="${p}" class="${p === 'pagos' && ya ? tarde(D.pagos[0]) ? 'aviso malo' : 'aviso' : p === 'inicio' && v.color === 'bad' ? 'aviso malo' : ''}" style="--sobre:${p === 'pagos' ? 'var(--cafe)' : p === 'inicio' ? 'var(--tinta)' : '#fff'}">${NOMBRE[p]}</button>`).join('');
  disco.classList.toggle('llama', !!h.llama);
}

/* ═════════ el dedo manda: círculo, luz, nombre y color van pegados a él ═════════ */
let ancho = 1, hoy = 1, cajas = [], pz = {};
const esc = [1, 1, 1, 1, 1], oye = [1, 1, 1, 1, 1];      // tamaño del círculo y si tiene algo que contar, página por página
function mide() {
  ancho = hoja.clientWidth;
  pz = { luz: $$('.luz'), capa: $$('.capa'), celda: $$('.celda'), rot: $$('#tira button'), tinte: $$('.marca i'), marca: $('.marca'), pag: $$('.pag'), oir: $('.chapa.oir'), leer: $('.chapa.leer'), cuerpo: $('.cuerpo') };
  cajas = pz.rot.map(b => [b.offsetLeft, b.offsetWidth]);
  hoja.scrollLeft = hoy * ancho; dedo();
}
function dedo() {
  const p = entre(hoja.scrollLeft / ancho, 0, 4), a = Math.min(3, Math.floor(p)), f = p - a, d = i => Math.abs(i - p), ve = (e, o) => { e.style.opacity = o; e.style.visibility = o > .004 ? 'visible' : 'hidden'; };
  for (let i = 0; i < 5; i++) {
    // el color nuevo entra como una cortina, por el borde de su página: mezclarlos los ensucia
    const entra = i === a + 1 && f > 0, o = i === a || entra ? 1 : 0;
    ve(pz.luz[i], entre(1 - d(i), 0, 1)); ve(pz.capa[i], o); pz.capa[i].style.clipPath = entra ? `inset(0 0 0 ${(entre(((1 - f) * 43 - 10.8) / 21.4, 0, 1) * 100).toFixed(2)}%)` : 'none';
    pz.tinte[i].style.opacity = o; pz.tinte[i].style.clipPath = entra ? `inset(0 0 0 ${((1 - f) * 100).toFixed(2)}%)` : 'none';
    ve(pz.celda[i], entre(1 - d(i) * 1.9, 0, 1)); pz.celda[i].style.transform = `translateX(${(i - p) * 15}rem) scale(${1 - Math.min(1, d(i)) * .14})`;
    pz.rot[i].style.setProperty('--a', entre(1 - d(i), 0, 1).toFixed(3));
    if (d(i) < .6 && !pz.pag[i].classList.contains('vista')) { pz.pag[i].classList.add('vista'); if (!vistas_ya.has(i)) { vistas_ya.add(i); pz.pag[i].classList.add('nueva'); } };
  }
  const s = mezcla(esc[a], esc[a + 1], f), h1 = mezcla(1, .84 / s, entre((1 - s) / .3, 0, 1)) * mezcla(oye[a], oye[a + 1], f);
  disco.style.transform = `scale(${(s * (1 - .05 * Math.sin(Math.PI * f))).toFixed(4)})`;
  pz.oir.style.scale = pz.leer.style.scale = Math.max(.001, h1).toFixed(3); pz.cuerpo.style.setProperty('--h1', h1.toFixed(3)); pz.cuerpo.style.setProperty('--h2', h1.toFixed(3));
  pz.marca.style.transform = `translateX(${mezcla(cajas[a][0], cajas[a + 1][0], f)}px)`; pz.marca.style.width = mezcla(cajas[a][1], cajas[a + 1][1], f) + 'px';
}
function ir(p) { const i = PAG.indexOf(p); if (i < 0) return; quiere = i; moviendo = true; clearTimeout(reposo); reposo = setTimeout(para, 400); hoja.scrollTo({ left: i * ancho, behavior: quieto ? 'instant' : 'smooth' }); }
let reposo, tapa = 0, dedos = 0, puso = 0, quiere = null;
/* nada se rehace con el dedo puesto: el iPhone bota el toque si la pieza cambió antes de levantarlo. A los ocho segundos se suelta, por si el teléfono no avisó */
addEventListener('touchstart', e => { dedos = e.touches.length; puso = Date.now(); quiere = null; }, { passive: true, capture: true });
for (const q of ['touchend', 'touchcancel']) addEventListener(q, e => { dedos = e.touches.length; if (!dedos) setTimeout(pinta, 350); }, { passive: true, capture: true });
const ocupada = () => hablando || moviendo || raton || dedos && Date.now() - puso < 8000 || pz.celda?.some(z => z.dataset.otro);
hoja.addEventListener('scroll', () => { dedo(); moviendo = true; clearTimeout(reposo); reposo = setTimeout(para, 110); }, { passive: true });
/* a medio camino hay un dedo puesto o todavía corre: se espera. Si a los dos segundos sigue ahí, se acomoda sola */
function para(n = 0) {
  const p = hoja.scrollLeft / ancho, i = Math.round(p);
  if (Math.abs(p - i) > .02) { if (n > 18 && !dedos) hoja.scrollTo({ left: i * ancho, behavior: 'smooth' }); reposo = setTimeout(para, 110, n > 18 ? 0 : n + 1); return; }
  if (quiere != null && quiere !== i) { const j = quiere; quiere = null; return ir(PAG[j]); }
  quiere = null; moviendo = false; setTimeout(pinta, 0); llega();
}
function llega() { const i = Math.round(hoja.scrollLeft / ancho); if (i === hoy || !pz.pag) return; hoy = i; calla(); repon(); marca_pagina(); }      // esta es la página de ahora
addEventListener('resize', () => { if (D) mide(); });
function marca_pagina() { app.dataset.pag = PAG[hoy]; pz.rot.forEach((b, k) => k === hoy ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); pz.pag.forEach((x, k) => { x.inert = k !== hoy; }); nombra(); }
/* para quien usa la voz del teléfono: el círculo dice lo que enseña, y lo de atrás no se lee con algo encima */
function nombra() { disco.setAttribute('aria-label', `${hoy === 1 ? heroe().titulo.replace(/&\w+;/g, ' ') : `${NOMBRE[PAG[hoy]]}: ${[...pz.celda[hoy].children].map(x => x.textContent.trim()).filter(Boolean).join(' ')}`}. ${disco.classList.contains('habla') ? 'Callar' : 'Escuchar'}`); }
new MutationObserver(() => { hoja.inert = !!(app.dataset.charla || app.dataset.visor); }).observe(app, { attributes: true, attributeFilter: ['data-charla', 'data-visor'] });
document.addEventListener('touchstart', () => {}, { passive: true });   // sin esto Safari no enciende :active
/* con ratón también se arrastra, y con las flechas del teclado se pasa de página */
let raton = null;
hoja.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) raton = { x: e.clientX, s: hoja.scrollLeft, m: 0, t: e.timeStamp }; });
addEventListener('pointermove', e => { if (!raton) return; const dx = e.clientX - raton.x; if (Math.abs(dx) > 6) raton.m = 1; if (raton.m) { hoja.classList.add('arrastra'); hoja.scrollLeft = raton.s - dx; } });
addEventListener('pointerup', e => { if (!raton) return; const r = raton; raton = null; if (!r.m) return; tapa = e.timeStamp; const dx = e.clientX - r.x, i = entre(Math.round(r.s / ancho) - (Math.abs(dx) > 60 ? Math.sign(dx) : 0), 0, 4); hoja.scrollTo({ left: i * ancho, behavior: 'smooth' }); setTimeout(() => hoja.classList.remove('arrastra'), 520); });
addEventListener('keydown', e => { if (e.target.matches('input,textarea') || !D) return; if (e.key === 'Escape') cierra(); const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k && !app.dataset.charla && !app.dataset.visor) ir(PAG[entre(hoy + k, 0, 4)]); });

/* un resorte chico para lo que no puede hacer CSS */
function resorte(x, a, paso, rig = 260, fre = 27) { if (quieto) return paso(a); let v = 0, t = performance.now(); requestAnimationFrame(function f(n) { const dt = Math.min(.032, Math.max(.001, (n - t) / 1000)); t = n; v += ((a - x) * rig - v * fre) * dt; x += v * dt; if (Math.abs(a - x) < .0008 && Math.abs(v) < .01) return paso(a); paso(x); requestAnimationFrame(f); }); }


/* ═════════ el círculo grande es la pantalla de la calculadora: lo que tocas abajo sale arriba ═════════ */
let volver;
function ensena(i, arriba, n, abajo) { const z = pz.celda[i]; z.innerHTML = redonda(arriba, n, abajo); z.dataset.otro = 1; clearTimeout(volver); volver = setTimeout(repon, 4200); if (!quieto) $('b', z).animate([{ opacity: 0, transform: 'translateY(.18em) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.2,.4,1)' }); }
function repon() { clearTimeout(volver); $$('.dias .toca').forEach(x => x.classList.remove('toca')); const cc = celdas(); pz.celda?.forEach((z, i) => { if (z.dataset.otro && D) { delete z.dataset.otro; z.innerHTML = cc[i].h; } }); setTimeout(pinta, 0); }
function toca_dia(b) {
  const c = PAG[hoy], hace = +b.dataset.dia, d = D.canal[c].dias[13 - hace], ya = b.classList.contains('toca'), suena = disco.classList.contains('habla'); calla(); repon(); if (ya || !hace && suena) return;
  if (!hace) return cuenta(disco, dice_canal(c));                // el de hoy ya está en el círculo: se cuenta
  const hay = d ? REDES.filter(r => d[r] != null) : [], falta = REDES.filter(r => !hay.includes(r));      // de ese día falta una red: se dice, para que la cuenta le dé
  b.classList.add('toca'); ensena(hoy, nombre_dia(hace, { atras: 0 }), num(d ? d.suma : null), hay.length === 2 ? `sin ${NOMBRE[falta[0]]}` : hay.length === 1 ? `en ${NOMBRE[hay[0]]}` : 'vistas');
}
/* una red de este canal: se oye, y arriba salen sus vistas */
function toca_red(b) {
  const c = PAG[hoy], r = b.dataset.red, z = D.canal[c].redes[r], ya = $('.ro', b).classList.contains('habla'); if (ya) return calla(); repon(); cuenta($('.ro', b), dice_red(c, r, 1));
  if (z.seguidores != null) ensena(hoy, NOMBRE[r], num(z.seguidores), z.seguidores === 1 ? GENTE[r].slice(0, -2) : GENTE[r]);
}

/* ═════════ pintar: solo se rehace si algo cambió, y nunca debajo del dedo ni mientras habla ═════════ */
let firma = '', moviendo = false, estrenada = false;
const vistas_ya = new Set();
const crece = (l, i, a) => { const van = l.van ||= {}; if ((van[i]?.a ?? l[i]) === a) return; const yo = van[i] = { a }; resorte(l[i], a, x => { if (van[i] !== yo) return; l[i] = x; dedo(); }); };      // manda el último
function arma_todo() {
  const e = heroe(), chico = e.pide ? .654 : 1, habla_ = i => i === 1 ? carga() ? 0 : e.oir || app.dataset.estado === 'sin' ? 1 : 0 : carga() && (i ? !sabe(PAG[i]) : !D.pagos.length) ? 0 : 1, antes = $$('.cifra,.celda b').map(x => x.textContent), llego = disco.dataset.era === 'carga' && !carga();
  disco.dataset.era = app.dataset.estado; arma();
  if (!estrenada) { esc[1] = chico; oye.forEach((_, i) => { oye[i] = habla_(i); }); estrenada = true; } else if (llego && !quieto) { if (esc.van) delete esc.van[1]; esc[1] = chico * .88; }      // ya contestaron: el círculo entra con un saltito
  mide(); marca_pagina(); $$('.titulito').forEach(x => que_quepa(x, x.dataset.t, +x.dataset.n)); crece(esc, 1, chico); oye.forEach((_, i) => crece(oye, i, habla_(i)));
  if (!quieto && antes.length) $$('.cifra,.celda b').forEach((x, i) => { if (antes[i] !== x.textContent) x.animate([{ opacity: 0, transform: 'translateY(.22em) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); });      // y solo se mueve el número que cambió
}
function pinta() {
  const m = modo(), d = m === 'diario';
  v = d ? mira() : m === 'avisos' ? L.AVISOS[etapa] : { ...PANTALLAS[m === 'unir' && lee('clave') ? 'otra' : m], ...(m === 'unir' && aviso ? { color: 'bad', dibujo: 'bad', ...aviso } : {}) };
  if (hablando && hablando.frase != null && hablando.frase !== v.frase) return calla();      // lo que suena y lo que se ve dicen siempre lo mismo
  I('puerta').hidden = d;
  if (!d) {
    I('entrar').hidden = m !== 'unir'; I('avisar').hidden = m !== 'avisos';
    I('puerta').style.setProperty('--c', { ok: 'var(--verde)', fix: 'var(--oro)', bad: 'var(--rojo)', mute: '#666' }[v.color] || 'var(--azul)'); I('puerta').style.setProperty('--sobre', v.color === 'fix' ? 'var(--cafe)' : '#fff');
    const s = v.dibujo + !!hablando; if (I('p-disco').dataset.s !== s) { I('p-disco').dataset.s = s; I('p-disco').innerHTML = dibuja(v.dibujo) + `<span class="chapa oir">${ico(hablando ? 'pausa' : 'oir')}</span>`; }
    I('p-frase').textContent = v.frase;
    if (m === 'avisos') { I('activar').style.visibility = v.activa ? '' : 'hidden'; I('activar').setAttribute('aria-disabled', !!v.ocupada); I('activar').textContent = v.activa || ''; I('luego').textContent = v.sale; }
    return;
  }
  if (pagado && Date.now() > pagado.hasta) pagado = null;
  D = datos(); app.dataset.estado = v.dibujo === 'espera' && v.color === 'mute' ? 'carga' : v.frase === 'Sin internet' && v.color === 'mute' ? 'sin' : 'ok'; app.toggleAttribute('data-pago', manda_pago() || !!pagado);
  const f = JSON.stringify([D, v, !!pagado, CAN.map(c => [rotulo_canal(c), rotulo_inicio(), REDES.map(r => bajo_red(D.canal[c].redes[r], D.canal[c]))])]);      // los rótulos cambian con la hora aunque los números sean los mismos
  if (f !== firma && !ocupada()) { firma = f; arma_todo(); }
  if (abierta && !abierta.suena && !dedos) { pinta_hoja(); pide_fotos(); }
  if (app.dataset.visor && !app.dataset.charla && !dedos) al_dia_visor();
  turnos(); const n = !app.dataset.charla && !!sinLeer().length, h = $('.hablame'); if (h.classList.contains('nuevo') !== n) { h.classList.toggle('nuevo', n); h.innerHTML = n ? ico('oir') + 'Te contesté' : ico('mic') + 'Háblame'; }
  festeja();
}

/* ═════════ la voz: la del teléfono, por frases, y solo suena si arranca con un toque ═════════ */
let hablando = null, vela = null, solto = false;
async function despierto(si) {                                   // al bloquearse el teléfono se calla: mientras habla, no se bloquea
  const antes = vela; vela = null;
  try { if (antes) (await antes).release(); } catch (e) {}
  if (si && navigator.wakeLock) { const mia = vela = navigator.wakeLock.request('screen'); mia.catch(() => {}); }
}
function corta_voz(entera) { const h = hablando; hablando = null; if (!h) return; cancelAnimationFrame(h.id); clearInterval(h.guardia); despierto(false); try { speechSynthesis.cancel(); } catch (e) {} h.fin?.(entera); setTimeout(pinta, 0); }
const calla = () => corta_voz(false);
function decir(texto, { avance, palabra, fin, frase = null } = {}) {
  calla(); const partes = L.frases(texto), ps = partes.join(' ').split(/\s+/), ini = []; let tot = 0;
  if (!partes.length) return;
  for (const w of ps) { ini.push(tot); tot += 150 + w.length * 46 + (/[.?!:]$/.test(w) ? 330 : /,$/.test(w) ? 150 : 0); }
  const yo = hablando = { fin, frase, piezas: [], quieta: 0 }; let t0 = performance.now(), ult = -1, viva = false, acabo = false, desde = 0;
  const nacio = Date.now();
  if (window.speechSynthesis) try {
    const voz = L.mejorVoz(speechSynthesis.getVoices());
    partes.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p), base = desde; desde += p.split(/\s+/).length;
      u.lang = voz ? voz.lang : 'es-MX'; if (voz) u.voice = voz;
      u.onstart = () => { viva = solto = true; t0 = performance.now() - ini[base]; };
      u.onboundary = e => { if (e.name && e.name !== 'word') return; const k = base + p.slice(0, e.charIndex + 1).split(/\s+/).length - 1; if (ini[k] != null) t0 = performance.now() - ini[k]; };
      if (i === partes.length - 1) u.onend = () => { if (hablando === yo) acabo = true; };
      yo.piezas.push(u); speechSynthesis.speak(u);                // si nadie las sujeta, el teléfono las olvida a medio leer
    });
    // El iPhone a veces la corta y no avisa: si queda muda, se da por terminada, pero no por oída
    yo.guardia = setInterval(() => { yo.quieta = speechSynthesis.speaking || speechSynthesis.pending ? 0 : yo.quieta + 1; if (hablando === yo && viva && !acabo && (yo.quieta > 3 || performance.now() - t0 > tot + 8000)) corta_voz(false); }, 400);
  } catch (e) {}
  despierto(true);
  (function paso() {
    if (hablando !== yo) return; const t = performance.now() - t0; let i = ult; while (i + 1 < ps.length && ini[i + 1] <= t) i++;
    if (i !== ult) { ult = i; palabra?.(i); if (disco.classList.contains('habla') && !quieto) $('.lente', disco)?.animate([{ scale: 1 }, { scale: 1.022 }, { scale: 1 }], { duration: 300, easing: 'ease-out' }); }
    avance?.(entre(t / tot, 0, 1));
    if (acabo || !viva && t >= tot + 120) { if (!viva && Date.now() - nacio > 1000) di('Aquí no hay voz'); corta_voz(viva); } else yo.id = requestAnimationFrame(paso);
  })();
}
try { speechSynthesis.getVoices(); } catch (e) {}                 // el iPhone las carga recién cuando se le piden
/* un círculo cualquiera (el grande, una cara, un pago) cuenta lo suyo con su aro */
function cuenta(ro, texto, luego, frase) {
  if (ro.classList.contains('habla')) return calla();
  if (!texto) return; calla(); if (!$('.aro', ro)) ro.insertAdjacentHTML('beforeend', ARO);
  const va = $('.aro .va', ro), marca_ = si => { ro.classList.toggle('habla', si); if (ro === disco) app.toggleAttribute('data-suena', si); nombra(); }; marca_(true);
  decir(texto, { frase, avance: x => va.setAttribute('stroke-dasharray', `${(x * 100).toFixed(2)} 200`), fin: bien => { marca_(false); if (ro !== disco) repon(); luego?.(bien); } });
}
/* lo que cuenta la página donde está: igual para oírlo que para leerlo */
function que_cuenta() {
  const p = PAG[hoy]; if (p === 'inicio') return heroe().oir; if (C[p]) return dice_canal(p);
  return pagado ? `${pagado.que}: pagado.` : D.pagos[0] ? (tarde(D.pagos[0]) ? '¿Ya pagaste? ' : 'Lo próximo es ') + dice_pago(D.pagos[0]) + (escrito ? D.pagos.slice(1).map(x => ' ' + dice_pago(x)).join('') : '') : 'Todavía no tengo tus pagos.';
}
/* ═════════ la hoja: los mismos números, con gráficos, para leer en el bus («con sus grafiquitos, como una aplicación profesional», 2-01-2027) ═════════
   Cada canal con lo suyo; la de Inicio, el resumen de todo; la de Pagos, los suyos. Los dibujos los hace hoja.js; aquí se junta lo que enseñan y lo que se oye */
const LETRA_DIA = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], MESES = Object.values(MES), minuto = ms => { const u = new Date(ms - 5 * L.HORA); return u.getUTCHours() * 60 + u.getUTCMinutes(); };
/* «Lunes 4» si es de esta semana; si no, «24 de enero» */
function fecha_corta(iso) { const ms = Date.parse(iso.length > 10 ? iso : iso + 'T12:00:00-05:00'), u = new Date(ms - 5 * L.HORA), n = L.dia(ms) - L.dia(Date.now()); return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n > 0 && n < 7 ? `${LARGO[u.getUTCDay()]} ${u.getUTCDate()}` : `${u.getUTCDate()} de ${MESES[u.getUTCMonth()]}`; }
const faltan_min = ms => { const n = Math.max(0, Math.round((ms - Date.now()) / L.MIN)), h = n / 60 | 0; return n < 1 ? 'ya sale' : `en ${h ? `${h} h${n % 60 && h < 12 ? ` ${n % 60} min` : ''}` : `${n} min`}`; };
/* la copia chica de cada video, para verlo antes de que salga: la trae el robot por el Panel, en pedazos. Solo de los que todavía no salen */
const trae = (video, tipo, parte = 0, suelta) => llama({ clave: lee('clave'), accion: 'vista', video, tipo, parte }, undefined, suelta), de_video = x => ({ video: x.video, v: x.v, titulo: x.titulo, dia: x.dia, hora: x.hora, pm: manana_(x.ms) ? 'am' : 'pm' });
const CAMBIO = 5 * L.HORA, pidio = video => !!video && (D.pedidos.some(p => p.video === video && ['anotado', 'espera', 'haciendo', 'tanda'].includes(p.estado)) || pendientes().some(p => p.video === video && !p.error) || [...recien_pedidos.values()].includes(video));
/* hasta qué hora se puede pedir un cambio: cinco horas antes de que salga, como lo cuenta el Panel */
const hasta_cambio = x => { const ms = x.ms - CAMBIO, d = L.dia(ms) - L.dia(Date.now()); return ms <= Date.now() ? null : `${d ? d === 1 ? 'mañana ' : `${LARGO[new Date(ms - 5 * L.HORA).getUTCDay()].toLowerCase()} ` : ''}${horaDe(ms)} ${manana_(ms) ? 'am' : 'pm'}`; };
function ficha_de(c) {
  const x = D.canal[c], R = x.redes, m = ((ultimo && ultimo.r.meta || {}).canales || []).find(y => y.canal === c) || {}, gente = { youtube: R.youtube.gente, facebook: R.facebook.gente }, mes = k => gente[k] && gente[k].mes, p = x.proximo;
  const s = L.semana(x.dias, gente), co = L.cobrar({ subs: R.youtube.seguidores ?? m.subs, vistas90: m.vistas90, sigue: R.facebook.seguidores, ritmo: { youtube: mes('youtube'), facebook: mes('facebook') } }, Date.now());
  return { canal: c, nombre: NOMBRE[c], color: COLOR[c], cara: C[c].cara, internet: app.dataset.estado !== 'sin',
    hoy: { total: x.hoy, rotulo: rotulo_canal(c), redes: Object.fromEntries(REDES.map(k => { const z = R[k]; return [k, { hoy: z.atras ? null : z.hoy, antes: z.atras ? z.hoy : null, cuando: z.atras ? 'ayer' : null, gente: z.seguidores, nueva: z.ganados, hora: z.hoy != null && !z.atras && pasada(z) ? a_las(z).replace(/^a las? /, '') : null }]; })) },
    dias: x.dias.slice(-7).map((d, i) => { const hace = 6 - i; return { ...(d || { youtube: null, facebook: null, tiktok: null, suma: null }), nombre: ['Hoy', 'Ayer'][hace] || LETRA_DIA[enLima(hace).getUTCDay()], largo: nombre_dia(hace, { atras: 0 }) }; }),
    semana: { ...s, mejor: s.mejor && { ...s.mejor, nombre: ['Hoy', 'Ayer'][s.mejor.hace] || LARGO[enLima(s.mejor.hace).getUTCDay()] } }, mejor: x.mejor,
    cobrar: { ...co, facebook: { ...co.facebook, reels: co.facebook.reels && fecha_corta(co.facebook.reels) } }, proximo: p && { ...de_video(p), foto: fotos.get(p.video + p.v) || null }, tema: D.temas && D.temas[c] || { haciendo: null, cambio: false, sigue: null } };
}
function resumen_de() {
  const p = D.pagos[0], paga_ = manda_pago(), u = enLima(0), salen = [...D.salio, ...D.proximos.filter(x => x.dia === 'Hoy')], pr = salen.find(x => !x.ya), suyo = c => ({ canal: c, nombre: NOMBRE[c], color: COLOR[c], cara: C[c].cara }), t = c => D.temas && D.temas[c] || {};
  return { fecha: `${LARGO[u.getUTCDay()]} ${u.getUTCDate()} de ${MESES[u.getUTCMonth()]}`, rotulo: rotulo_inicio(),
    estado: { color: pagado ? 'ok' : paga_ ? tarde(p) ? 'bad' : 'fix' : v.color, frase: pagado ? `${pagado.que} pagado` : paga_ ? tarde(p) ? `¿Pagaste ${p.que}?` : `Paga ${p.que}` : v.frase, dice: en_frases(por_escrito(() => heroe().oir)) },
    canales: CAN.map(c => ({ ...suyo(c), hoy: D.canal[c].hoy, redes: Object.fromEntries(REDES.map(k => { const z = D.canal[c].redes[k]; return [k, z.atras ? null : z.hoy]; })) })),
    salen: salen.map(x => ({ ...suyo(x.canal), hora: x.hora, pm: manana_(x.ms) ? 'am' : 'pm', minuto: minuto(x.ms), salio: x.ya })), minuto_ahora: minuto(Date.now()), falta: pr ? faltan_min(pr.ms) : null,
    haciendo: CAN.filter(c => t(c).haciendo).map(c => ({ ...suyo(c), titulo: t(c).haciendo, cambio: t(c).cambio })), sigue: CAN.filter(c => t(c).sigue).map(c => ({ ...suyo(c), titulo: t(c).sigue })),
    asegurados: D.asegurados ? CAN.map(c => { const a = D.asegurados[c]; return { ...suyo(c), dias: a.dias, hasta: a.hasta === null ? null : fecha_corta(new Date(Date.now() - 5 * L.HORA + a.hasta * L.DIA).toISOString().slice(0, 10)) }; }) : [], nombres: [...Array(7)].map((_, n) => LETRA_DIA[enLima(-n).getUTCDay()]),
    reservas: D.reservas.map(x => ({ que: x.que, queda: x.queda, llena: x.llena && fecha_corta(x.llena) })) };
}
const pagos_de = () => ({ pagos: D.pagos.map(p => ({ que: p.que, monto: p.monto, dia: dia(p.dia), faltan: p.faltan, nota: p.nota, clave: clavePago(p), toca: p.faltan <= URGE, tarde: tarde(p), antes: !!p.antes })) });
const en_frases = t => t.split(/(?<=[.?!])\s+(?=[\p{Lu}\d¿¡«])/u).filter(Boolean);
/* Lo mismo, dicho, parte por parte: mientras se oye, se enciende en la hoja la parte que suena */
const punto_ = s => s.replace(/[.\s]+$/, '') + (/[?!]$/.test(s) ? '' : '.'), y_ = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`, dice_dia = hace => hace < 2 ? ['hoy', 'ayer'][hace] : `el ${LARGO[enLima(hace).getUTCDay()].toLowerCase()}`;
const dice_cambio = x => { const dif = Math.round(Math.abs(x - 1) * 100); return x == null || x <= 0 ? '' : dif < 3 ? ' Casi igual que la semana anterior.' : x >= 1.95 ? ` ${Math.round(x * 10) / 10} veces la semana anterior.` : ` Un ${letras(dif, 'm')} por ciento ${x > 1 ? 'más' : 'menos'} que la semana anterior.`; };
function dice_ficha(c) {
  const f = ficha_de(c), x = D.canal[c], s = f.semana, p = x.proximo, t = f.tema, y = f.cobrar.youtube, b = f.cobrar.facebook, ayer = x.dias[12], van = f.dias.filter(d => d.suma != null).length, nueva = suma([s.nuevos.youtube, s.nuevos.facebook]);
  return [
    ['hoy', [app.dataset.estado === 'sin' && 'No tienes internet: esto es lo último que supe.', x.hoy == null ? `${NOMBRE[c]} todavía no tiene contadas las vistas de hoy.` : `${NOMBRE[c]} lleva ${vistas_(x.hoy)} hoy.`, ...REDES.filter(r => x.hoy != null || sabe_algo(x.redes[r])).map(r => dice_red(c, r))]],
    ['viene', [p && `El próximo sale ${sale_(p)}${p.titulo ? `: ${punto_(p.titulo)}` : '.'}`, t.haciendo && `${t.cambio ? 'Ahora le hago tu cambio a este' : 'Ahora hago este'}: ${punto_(t.haciendo)}`, t.sigue && `Después viene: ${punto_(t.sigue)}`]],
    ['dias', [ayer && `Ayer hizo ${vistas_(ayer.suma)}.`]],
    ['semana', van < 2 ? [] : [`En los últimos ${letras(van, 'm')} días suma ${vistas_(s.total)}.${dice_cambio(s.cambio)}`, s.mejor && `Su mejor día fue ${dice_dia(s.mejor.hace)}.`, nueva > 0 && `${nueva === 1 ? 'Llegó una persona nueva' : `Llegaron ${letras(nueva, 'f')} personas nuevas`}.`]],
    ['mejor', [f.mejor && `Su video con más vistas: ${punto_(f.mejor.titulo)} Van ${vistas_(f.mejor.vistas)} en ${NOMBRE[f.mejor.red]}.`]],
    ['cobrar', [b.falta != null && (b.falta ? `Para cobrar en Facebook le faltan ${gente_(b.falta, 'facebook')}.` : 'En Facebook ya llega a las Estrellas: hay que pedirlas.'), y.falta != null && `En YouTube ${y.falta ? `le faltan ${gente_(y.falta, 'youtube')}` : 'ya tiene los suscriptores'}${y.vistas != null ? `, y lleva ${letras(y.vistas, 'f')} de las ${vistas_(y.pide_vistas).replace(/^un millón/, 'un millón')} que pide en noventa días` : ''}.`, 'En Perú, TikTok todavía no paga por vistas.']],
  ].map(([k, l]) => [k, l.filter(Boolean).join(' ')]).filter(x => x[1]);
}
function dice_resumen() {
  const r = resumen_de(), ya = r.salen.filter(x => x.salio), van = [...D.proximos.filter(x => x.dia === 'Hoy')], QUE = { filmar: 'Para filmar', voces: 'Para las voces', revisar: 'Para revisar', pensar: 'Lo de pensar' }, cada = {};
  for (const x of D.asegurados ? CAN : []) { const h = D.asegurados[x].hasta; if (h !== null) (cada[h] ||= []).push(NOMBRE[x]); }
  const hasta = Object.keys(cada).sort((a, b) => b - a).map(h => `hasta ${h < 2 ? ['hoy', 'mañana'][h] : `el ${LARGO[enLima(-h).getUTCDay()].toLowerCase()}`} en ${y_(cada[h])}`);
  return [
    ['estado', [heroe().oir]], ['hoy', CAN.filter(c => D.canal[c].hoy != null || D.canal[c].redes.youtube.seguidores != null).map(dice_linea)],
    ['salen', [ya.length && `Hoy ya ${ya.length === 1 ? 'salió' : 'salieron'} ${y_(ya.map(x => x.nombre))}.`, van.length && `${ya.length ? 'Falta' : 'Hoy sale'}${van.length === 1 ? '' : 'n'} ${y_(van.map(x => `${NOMBRE[x.canal]}, ${x.dicha.replace(/^hoy /, '')}`))}.`]],
    ['haciendo', [...r.haciendo.map(x => `${x.cambio ? 'Le hago tu cambio a uno de' : 'Ahora hago uno de'} ${x.nombre}: ${punto_(x.titulo)}`), ...r.sigue.map(x => `En ${x.nombre} sigue: ${punto_(x.titulo)}`)]],
    ['asegurados', [hasta.length && `Hay videos ${y_(hasta)}.`]],
    ['reservas', r.reservas.map(x => x.queda != null ? `${QUE[x.que]} queda el ${letras(Math.round(x.queda * 100))} por ciento${x.llena ? `, y se llena ${/^(Hoy|Mañana)$/.test(x.llena) ? x.llena.toLowerCase() : `el ${x.llena.toLowerCase()}`}` : ''}.` : x.llena ? `${QUE[x.que]} se renueva ${/^(Hoy|Mañana)$/.test(x.llena) ? x.llena.toLowerCase() : `el ${x.llena.toLowerCase()}`}.` : '')],
  ].map(([k, l]) => [k, l.filter(Boolean).join(' ')]).filter(x => x[1]);
}
const HOJA = {
  canal: c => ({ html: () => Hoja.ficha(ficha_de(c)), dice: () => dice_ficha(c), color: COLOR[c], nombre: NOMBRE[c] }),
  inicio: () => ({ html: () => Hoja.resumen(resumen_de()), dice: dice_resumen, nombre: 'Resumen' }),
  pagos: () => ({ html: () => Hoja.pagos(pagos_de()), dice: () => [['pagos', que_cuenta() + D.pagos.slice(1).map(x => ' ' + dice_pago(x)).join('')]], nombre: 'Pagos' }),
};
let abierta = null;      // la hoja que está abierta: cómo se pinta, qué dice y lo último que se pintó
function abre_leer() {
  const p = PAG[hoy], h = C[p] ? HOJA.canal(p) : HOJA[p](); calla(); repon(); abierta = { ...h, era: '' }; const el = I('leer'); pinta_hoja(); el.setAttribute('aria-label', h.nombre); el.inert = el.hidden = I('velo').hidden = false; Hoja.entra(el); pide_fotos();
  if (p === 'inicio' && v.propuesta && !manda_pago()) { oida = v.propuesta; deEso(oida); pinta(); }      // leer una idea vale igual que oírla
}
/* llegaron números nuevos con la hoja abierta: cambian ahí mismo, sin moverla ni soltar el día que eligió */
function pinta_hoja() {
  const t = abierta.html(), el = I('leer'), firma_ = t.replace(/hg\d+/g, ''); if (firma_ === abierta.era) return; const r = $('.h-hoja', el), s = r ? r.scrollTop : 0, d = $('.h-este', el)?.dataset.dia, otra = !!abierta.era; abierta.era = firma_; el.innerHTML = t;
  const h = $('.h-hoja', el); if (otra && h) { h.scrollTop = s; if (d) { const b = $(`[data-dia="${d}"]`, h); if (b) Hoja.toca(el, { target: b }); } Hoja.jala(h); }
}
/* se va bajando, como subió; mientras baja ya no responde */
function cierra_hoja() {
  if (!abierta) return; if (abierta.suena) calla(); abierta = null; const el = I('leer'), h = $('.h-hoja', el), fuera = () => { if (abierta) return; el.hidden = true; el.innerHTML = ''; }; I('velo').hidden = el.inert = true;
  if (quieto || !h) return fuera(); h.style.translate = ''; h.classList.add('h-baja'); setTimeout(fuera, 340);
}
/* se oye lo mismo que se lee, y cada parte se enciende mientras suena */
function escucha_hoja(b) {
  if (hablando) return calla(); const yo = abierta, l = yo.dice(), cuantas = l.map(x => L.frases(x[1]).join(' ').split(/\s+/).length), ini = cuantas.map((_, i) => cuantas.slice(0, i).reduce((a, n) => a + n, 0)), el = I('leer'); let era = -1; if (!l.length) return;
  yo.suena = true; b.classList.add('habla');
  decir(l.map(x => x[1]).join(' '), { palabra: i => { let k = ini.length - 1; while (k > 0 && ini[k] > i) k--; if (k === era) return; era = k; $$('.h-bloque', el).forEach(x => x.classList.toggle('suena', x.dataset.b === l[k][0])); const q = $(`.h-bloque[data-b="${l[k][0]}"]`, el); if (q && Date.now() - toco_hoja > 4000) q.scrollIntoView({ block: 'center', behavior: quieto ? 'instant' : 'smooth' }); },
    fin: () => { yo.suena = false; $$('.suena', el).forEach(x => x.classList.remove('suena')); $$('.habla', el).forEach(x => x.classList.remove('habla')); } });
}
let toco_hoja = 0; I('leer').addEventListener('touchmove', () => { toco_hoja = Date.now(); }, { passive: true });      // si la está bajando él con el dedo, no se la mueve la voz
/* las fotos llegan después que los números: cuando llega una, se pone en su sitio */
const fotos = new Map(), pedidas = new Set();
function pide_fotos() {
  if (!D || !abierta) return; for (const x of D.proximos.slice(0, 9)) { const k = x.video + x.v; if (!x.video || pedidas.has(k) || !$(`[data-video="${x.video}"]`, I('leer'))) continue; pedidas.add(k);
    Videos.foto(x.video, x.v, trae).then(f => { if (f) { fotos.set(k, f); Hoja.foto(I('leer'), x.video, f); } else setTimeout(() => pedidas.delete(k), 60000); }, () => setTimeout(() => pedidas.delete(k), 60000)); }
}
function escucha() { const id = manda_pago() ? null : v.propuesta, h = heroe(); cuenta(disco, h.oir, bien => { if (bien && id) { oida = id; deEso(id); recien = Date.now(); } }, v.frase); }
let recien = 0;

/* ═════════ tocar ═════════ */
let golpe = { t: -1e9, x: 0, y: 0 };
app.addEventListener('click', e => {
  if (e.timeStamp - tapa < 60) return;                           // venía de arrastrar, no de tocar
  dedos = 0; const g = golpe; if (e.isTrusted) golpe = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  if (e.isTrusted && golpe.t - g.t < 400 && Math.hypot(golpe.x - g.x, golpe.y - g.y) < 16) return;      // el segundo golpe de un toque doble no cuenta: debajo del dedo ya hay otro botón
  if (e.target.closest('.titulo')) return heroe().oir ? abre_leer() : undefined;
  if (e.target === I('velo')) return cierra_hoja();
  if (e.target.closest('#leer,#festejo')) { const b = e.target.closest('[data-haz]'); return b ? EN_LA_HOJA[b.dataset.haz]?.(b) : void (abierta && Hoja.toca(I('leer'), e)); }
  if (e.target.closest('#visor')) return;                        // el de los videos se maneja solo
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (b.id === 'p-disco') return hablando ? calla() : (decir(v.oir, { frase: v.frase }), pinta());
  if (b.closest('#puerta')) return;
  if (b === disco) {
    if (D) llega(); if (e.target.closest('.leer')) return abre_leer(); if (hoy === 1) return app.dataset.estado === 'sin' && !('pago' in app.dataset) ? reintenta() : escucha();
    return cuenta(disco, que_cuenta());
  }
  if (s.ir) return s.ir === PAG[hoy] && !moviendo ? disco.click() : ir(s.ir);      // el de la página donde ya está cuenta lo mismo que el círculo: se oye sin estirar el dedo
  if (s.boton) return hace(v[s.boton]);
  if (s.haz) return HAZ[s.haz]?.(b);
  if (s.marcado) { const x = D.pagos.find(p => p.que === s.marcado); if (x && x.antes) { calla(); repon(); ensena_pagado({ ...x, iso: x.antes }); } return; }
  if (s.dia) return toca_dia(b);
  if (s.visor) { pidio_ver = null; return abre_visor(+s.visor, $('.ro', b)); }
  if (s.red) return toca_red(b);
  if ('mejor' in s) { const m = D.canal[PAG[hoy]].mejor; return m && cuenta($('.ro', b), `El más visto de ${NOMBRE[PAG[hoy]]}: ${m.titulo.replace(/[.\s]+$/, '')}. Van ${vistas_(m.vistas)} en ${NOMBRE[m.red]}.`); }
  if (s.dice) return cuenta($('.ro', b), s.dice);
  if ('cierra' in s) return cierra();
  if ('escribe' in s) return escribe();
  if (b.matches('.hablame')) { const n = sinLeer(); return n.length && !app.dataset.charla ? ensena_pedido(n[0]) : oreja(); }
  if (b.matches('#escrito .deja')) { const i = $('#escrito input'); i.value = ''; i.blur(); I('escrito').hidden = true; delete app.dataset.voz; return; }
  if (b.matches('.deja')) return cierra();
  if (b.matches('.oye .manda')) return oido.termina();
  if (b.matches('.boca')) return repite(b);
  if (s.t) return toque(s.t, b.closest('.turno'));
});
function hace(b) {
  if (!b || !b.hace) return;
  if (['si', 'no'].includes(b.hace) && Date.now() - recien < 700) return;      // acaban de salir debajo de su dedo: ese toque era para «Callar»
  if (b.hace === 'abrir') { calla(); window.open(b.enlace, '_blank', 'noopener'); return; }
  if (b.hace === 'despues') { calla(); pon('despues', { ...lee('despues'), aviso: L.avisoDe(ultimo.r), hasta: L.manana(Date.now()) }); return pinta(); }
  if (b.hace === 'volver') return vuelveAtras('decidir', v.propuesta);
  if (b.apagado) return escucha();
  calla(); decide(b.hace, v.propuesta, v.frase);
}
/* vale lo último que dijo: un «no» después de un «sí», o al revés, reemplaza al que todavía no sale */
function decide(dice, id, frase) { tocado = Date.now(); pon('pendientes', pendientes().filter(p => !(p.accion === 'decidir' && p.id === id && !p.enviado))); return anota({ accion: 'decidir', id, dice, texto: `Dije que ${dice === 'si' ? 'sí' : 'no'} a la propuesta: ${frase}` }, L.ARREPENTIRSE); }
const ensena_pagado = p => { repon(); pagado = { ...p, clave: clavePago(p), hasta: Date.now() + 8000 }; pinta(); setTimeout(pinta, 8050); };
const marcados = () => [lee('pagados'), ultimo && ultimo.r.pagados, []].find(Array.isArray);
/* le avisa al Panel, para que no suene más. Solo si es uno que ya sabe de esto. Va por la misma fila que lo demás: si no hay internet, sale después */
function cuenta_pago(p, pagado) {
  if (!ultimo || !ultimo.r.pagados) return; const id = clavePago(p), antes = pendientes().find(x => x.accion === 'pague' && x.id === id);
  pon('pendientes', pendientes().filter(x => !(x.accion === 'pague' && x.id === id)));
  if (pagado || !antes || !L.corre(antes, Date.now())) anota({ accion: 'pague', id, que: p.que, dia: p.iso, pagado }, pagado ? L.ARREPENTIRSE : 0);
}
/* los que marcó cuando el Panel todavía no guardaba pagos: se los cuenta una vez, o le seguirían sonando. Solo los que todavía pueden sonar */
let contados = false;
function cuenta_viejos() {
  if (contados || !ultimo.r.pagados) return; contados = true;
  for (const k of marcados()) { const [que, dia] = String(k).split('|'); if (L.dia(Date.parse(dia + 'T12:00:00-05:00')) - L.dia(Date.now()) >= -TARDE && !ultimo.r.pagados.includes(k) && !pendientes().some(x => x.accion === 'pague' && x.id === k)) anota({ accion: 'pague', id: k, que, dia, pagado: true }, 0); }
}
function paga(p) { if (!pon('pagados', [clavePago(p), ...marcados()].slice(0, 40))) return false; cuenta_pago(p, true); return true; }
/* lo que se toca dentro de la hoja */
const EN_LA_HOJA = {
  cierra: () => I('festejo').hidden ? cierra_hoja() : fin_festejo(), escucha: b => escucha_hoja(b), pague: b => { const p = D.pagos.find(x => clavePago(x) === b.dataset.pago); cierra_hoja(); if (p) HAZ.pague(b); },
  ver: b => { pidio_ver = b.dataset.video; const i = los_videos().findIndex(x => x.video === b.dataset.video); calla(); if (i >= 0) abre_visor(i, b); },
  mejor: () => { const m = D.canal[PAG[hoy]]?.mejor; if (hablando) return calla(); if (m) decir(`El más visto de ${NOMBRE[PAG[hoy]]}: ${punto_(m.titulo)} Van ${vistas_(m.vistas)} en ${NOMBRE[m.red]}.`); },
};
const HAZ = {
  oye: () => escucha(),
  pague(b) { if (Date.now() - tocado < 500) return; tocado = Date.now(); calla(); const p = D.pagos.find(x => clavePago(x) === b.dataset.pago); if (!p) return pinta(); if (!paga(p)) return di('No se guardó'); ensena_pagado(p); },
  deshacer() { if (!pagado || Date.now() - tocado < 500) return; tocado = Date.now(); pon('pagados', marcados().filter(x => x !== pagado.clave)); cuenta_pago(pagado, false); pagado = null; pinta(); },
};
async function reintenta() { const g = $('.p3', disco); g?.classList.add('gira'); red = navigator.onLine === false ? 'sin' : 'bien'; await Promise.all([pregunta(), espera(700)]); g?.classList.remove('gira'); pinta(); }

/* ═════════ hablarle ═════════ */
let turno = null, duda = null, sonando = 0, hablaba = null, negado = false;      // «hablaba»: lo último que entendió, para que «¿y en Facebook?» sepa de qué
/* el ser de luz: solo acompaña. Nace al abrir la charla y se suelta al cerrarla; si no pudiera nacer, todo lo demás sigue igual */
let orbe = null, seva = 0, reposa = 0, nacio = 0;
function ser(como) {
  clearTimeout(seva); clearTimeout(reposa);
  if (como === 'nada') { seva = setTimeout(() => { try { orbe?.para(); } catch (e) {} orbe = null; }, 260); return; }
  const falta = como === 'abre' ? 0 : nacio + 300 - performance.now(); if (como === 'abre') nacio = performance.now();      // que se le vea nacer
  if (falta > 0) { reposa = setTimeout(ser, falta, como); return; }
  try { if (!orbe) orbe = Orbe.crea(I('orbe')); orbe.estado(como); if (como === 'calla' || como === 'falla') reposa = setTimeout(() => orbe?.estado('duerme'), 9000); } catch (e) { orbe = null; }
}
/* si las palabras no caben, el ser se encoge y les deja el sitio */
/* lo largo ocupa más alto: los turnos de antes también crecen, así que el que se está leyendo se vuelve a poner arriba */
const cabe = () => { const era = app.dataset.largo; delete app.dataset.largo; if (turno && turno.scrollHeight > hilo.clientHeight + 4) app.dataset.largo = 1; if (turno && app.dataset.largo !== era) { coloca = Date.now(); al_turno(); } };
let coloca = 0; const al_turno = () => { if (turno) hilo.scrollTop = app.dataset.charla === 'escucha' ? hilo.scrollHeight : turno.offsetTop; }; new ResizeObserver(() => { if (Date.now() - coloca < 900) al_turno(); }).observe(hilo);      // el hilo crece de a poco: se lo acompaña hasta que termina
$('.ondas').innerHTML = '<i></i>'.repeat(30);
const barritas = $$('.ondas i');
const oido = Oido.crea({ cabe: Charla.DICTADO_MAX, topes: { largo: 240e3 }, pausa: t => Charla.clara(t) ? 1800 : 3500, latido: !(Date.now() - lee('latido') < L.DIA), voz: () => L.mejorVoz(window.speechSynthesis ? speechSynthesis.getVoices() : []), alCambiar: oyendo });
function ondea(n) {
  if (app.dataset.voz !== 'oye') { sonando = 0; return; } const f = .3 + oido.nivel() * .7;
  barritas.forEach((b, i) => { const t = n / 1000, c = Math.sin((i + .5) / 30 * Math.PI); b.style.transform = `scaleY(${(.1 + c * f * Math.abs(Math.sin(i * .9 + t * 7.3) * .55 + Math.sin(i * 2.3 - t * 5.1) * .45)).toFixed(3)})`; });
  orbe?.nivel(oido.nivel()); sonando = requestAnimationFrame(ondea);
}
function nuevo_turno(sitio) { const t = document.createElement('div'); t.className = 'turno'; if (cambio && !sitio) t.dataset.video = cambio.video; hilo.append(t); if (!sitio) hilo.scrollTop = t.offsetTop; return t; }
function escribe_vivo(firme, flojo) {
  const p = $('.vivo', turno), t = `${firme} ${flojo}`.trim(); if (!p || !t) return; if (p.classList.contains('espera')) { p.classList.remove('espera'); p.innerHTML = ''; }
  const ps = (t[0].toUpperCase() + t.slice(1)).split(/\s+/), n = firme.trim() ? firme.trim().split(/\s+/).length : 0, hay = p.children;
  ps.forEach((w, i) => { let s = hay[i]; if (!s) { s = document.createElement('span'); p.append(s); orbe?.palabra(); } if (s.textContent !== w + ' ') s.textContent = w + ' '; s.className = i >= n && i === ps.length - 1 ? 'duda' : ''; });
  while (hay.length > ps.length) hay[hay.length - 1].remove(); if (!app.dataset.largo) cabe(); hilo.scrollTop = hilo.scrollHeight;
}
const avisa_vivo = t => { const p = turno && $('.vivo.espera', turno); if (p) p.textContent = t; };
function abre_charla() { if (app.dataset.charla) return; hilo.innerHTML = ''; for (const p of (v.pedidos || []).slice(0, 3).reverse()) turno_pedido(p.id, p.texto); }
const sin_contestar = () => { for (const t of $$('.turno', hilo)) if ($('.piensa', t) && !('pedido' in t.dataset)) t.remove(); };
function oreja() {
  if (negado) return location.reload();                          // el iPhone guarda el «No permitir» hasta que la página se vuelve a cargar: así pregunta otra vez
  calla(); repon(); abre_charla();
  if (!solto) try { speechSynthesis.speak(new SpeechSynthesisUtterance('')); solto = true; } catch (e) {}      // Safari solo suelta la voz con un toque
  if (turno && $('.vivo', turno)) turno.remove(); sin_contestar();
  delete app.dataset.largo; app.dataset.charla = 'escucha'; app.dataset.voz = 'oye'; ser('abre'); if (!sonando) sonando = requestAnimationFrame(ondea);
  turno = nuevo_turno(); turno.innerHTML = CABEZA() + '<p class="vivo espera">Un momento</p>'; despierto(true); oido.escucha();
}
function oyendo(s) {
  if (app.dataset.voz !== 'oye') return;
  if (s.estado === 'permiso') return avisa_vivo('Toca Permitir');
  if (s.estado === 'escuchando') { avisa_vivo(cambio ? '¿Qué le cambio?' : 'Te escucho'); ser('escucha'); return escribe_vivo(s.fijo, s.vivo); }
  if (s.estado === 'abriendo' || s.estado === 'nada') return;
  despierto(false); if (!oido.latidoSirve) pon('latido', Date.now());
  if (s.estado === 'listo') { const t = oido.texto(); delete app.dataset.voz; return !t ? cierra() : s.motivo !== 'pedido' && (s.motivo !== 'pausa' || Charla.colgada(t)) && que_quiere(t).via === 'pedido' ? a_medias(t) : responde(t); }
  if (s.estado === 'silencio') { if (s.motivo === 'pedido') return cierra(); delete app.dataset.voz; ser('falla'); return avisa_vivo('No te oí'); }
  // sordo, sin permiso o sin internet: quedan a la vista Háblame, el teclado y cómo cerrar
  negado = s.estado === 'sin_permiso' && s.motivo === 'microfono'; delete app.dataset.voz; ser('falla'); avisa_vivo(negado ? 'Falta tu permiso' : 'Usa el teclado');
}
/* se cortó a media frase (se llenó, entró una llamada, cambió de aplicación): mandarlo así puede decir lo contrario de lo que quiso. Se pregunta */
function a_medias(t, suena = true) {
  const a = que_quiere(t), m = a.via === 'pedido' ? a.manda : '', b = !m ? null : m.length > Charla.PEDIDO_MAX ? 'Abrir' : 'Pedirlo'; app.dataset.charla = 'responde'; burbuja(t, false); turno.dataset.manda = m; duda = b && { boton: b, manda: m };
  pone(turno, `Hasta ahí te oí. ${!b ? 'Dilo otra vez.' : b === 'Abrir' ? 'Llévalo a tu chat.' : '¿Lo pido así?'}`, { boton: b, suena });
}
function ajusta(p) { const r = document.createRange(); r.selectNodeContents(p); p.style.width = 'auto'; p.style.width = 'fit-content'; const w = r.getBoundingClientRect().width, e = getComputedStyle(p); if (w) p.style.width = Math.ceil(w + parseFloat(e.paddingLeft) * 2 + 1) + 'px'; }
const BARRAS = '<span class="barras">' + [0, 1, 2, 3].map(n => `<i style="--n:${n}"></i>`).join('') + '</span>', PIENSA = '<span class="piensa">' + [0, 1, 2].map(n => `<i style="--n:${n}"></i>`).join('') + '</span>';
function burbuja(t, vivo) {
  turno.innerHTML = `${turno.dataset.pedido ? '' : CABEZA()}<p class="el">${seguro(t)}</p><div class="ella"><button class="ro boca" aria-label="Oír otra vez">${PIENSA}</button></div>`; const p = $('.el', turno); ajusta(p);
  if (vivo && !quieto) p.animate([{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
}
/* «Volver», en la charla, anula lo que acaba de pedir: ahí se lee «Cancelar», porque no hay adónde volver */
const toques = b => b ? `<div class="toques">${[].concat(b).map(x => `<button class="pildora ${x === 'Volver' ? 'vence' : ''} ${['No', 'Volver', 'Deshacer', 'No pagué'].includes(x) ? 'floja' : ''}" data-t="${seguro(x)}">${x === 'Volver' ? 'Cancelar' : seguro(x)}</button>`).join('')}</div>` : '';
/* se ve «1,234» y se oye 1234; lo que va entre comillas no se toca: puede ser un año en un título */
const coma = t => { let cita = 0; return String(t).split(' ').map(w => { if (w.includes('«')) cita = 1; const r = cita ? w : w.replace(/^\d{4,}/, n => n.replace(/\B(?=(\d{3})+$)/g, ',')); if (w.includes('»')) cita = 0; return r; }).join(' '); };
/* lo que contesta: el texto palabra por palabra, la cosa de la que habla y, si hace falta, un botón */
function pone(t, texto, { boton, muestra, suena = true } = {}) {
  $$('.muestra,.dicho,.toques', t).forEach(x => x.remove());
  if (muestra) $('.ella', t).insertAdjacentHTML('beforeend', `<div class="muestra">${muestra}</div>`);
  t.insertAdjacentHTML('beforeend', `<p class="dicho">${coma(texto).split(/\s+/).map(w => `<span>${seguro(w)}</span>`).join(' ')}</p>${toques(boton)}`); t.dataset.texto = texto; if (t === turno) cabe();
  if (suena) { turno = t; leer_respuesta(); } else { $$('.dicho span', t).forEach(x => { x.className = 'ya-va'; }); $('.boca', t).innerHTML = ico('oir'); if (t === turno && !hablando && app.dataset.voz !== 'oye') ser('calla'); }
}
let miro = 0; const baja_a = n => { if (n > 0 && Date.now() - miro > 4000) hilo.scrollTop += n; };      // si está mirando lo de antes con el dedo, no se lo baja
hilo.addEventListener('touchmove', () => { miro = Date.now(); }, { passive: true });
function leer_respuesta(luego) {
  const t = turno, b = $('.boca', t), ps = $$('.dicho span', t), c = document.createElement('i'); if (!ps.length) return; calla(); c.className = 'cursor'; b.innerHTML = BARRAS + ARO; b.classList.add('habla');
  const va = $('.aro .va', b), hasta = i => { for (let k = 0; k <= i && k < ps.length; k++) if (!ps[k].className) ps[k].className = 'ya-va'; const w = ps[Math.min(i, ps.length - 1)]; w.after(c); baja_a(w.getBoundingClientRect().bottom - hilo.getBoundingClientRect().bottom + 40); orbe?.palabra(); };
  ser('contesta'); decir(t.dataset.texto, { palabra: hasta, avance: x => va.setAttribute('stroke-dasharray', `${(x * 100).toFixed(2)} 200`), fin: bien => { ps.forEach(x => { x.className = 'ya-va'; }); c.remove(); const q = $('.toques', t); if (q) baja_a(q.getBoundingClientRect().bottom - hilo.getBoundingClientRect().bottom + 40); b.classList.remove('habla'); b.innerHTML = ico('oir'); if (app.dataset.charla && app.dataset.voz !== 'oye') ser('calla'); luego?.(bien); } });
}
function repite(b) { if (b.classList.contains('habla')) return calla(); if ($('.piensa', b)) return; turno = b.closest('.turno'); leer_respuesta(); }
/* lo que contesta también se ve: los números de cada red, las caras, los días que faltan. Dice lo mismo que el texto */
const fila = h => h && h.length ? `<div class="tarjeta fila">${[].concat(h).join('')}</div>` : '', parte = (arriba, abajo, c = '') => `<span class="parte" style="--c:${c}">${arriba}${abajo}</span>`;
const en_red = (n, r) => parte(`<b>${num(n)}</b>`, `<span class="donde">${NOMBRE[r]}</span>`, COLOR[r]), en_cara = (c, t, extra = '', clase = '') => parte(cara(c, extra, clase), `<b class="bajo">${t}</b>`), VA = `<span class="ya">${ico('check')}</span>`;
function muestra(e, dijo = '') {
  const R = D.redes, de = (r, c) => (R[r].canales.find(y => y.canal === c) || {}), HOY = REDES.filter(r => !R[r].atras), redes = (l, f) => fila(l.map(r => [r, f(r)]).filter(x => x[1] != null).map(([r, n]) => en_red(n, r)));
  const caras = f => fila(L.CANALES.map(c => [c, f(c)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]).map(([c, n]) => en_cara(c, num(n)))), hoy_ = c => suma(HOY.map(r => de(r, c).hoy));
  const una = c => { const x = D.meta.canales.find(y => y.canal === c); return x && x.subs != null ? fila([cara(c), `<b>${num(x.subs)}</b>`, '<svg class="monedita" aria-hidden="true"><use href="#moneda"/></svg>']) : ''; };
  const s = {
    vistas() {
      // ayer, cada canal lo suyo; de la red que no se sabe, el texto lo dice
      const fue = (c, r) => (D.canal[c].dias[12] || {})[r] ?? null; if (e.cuando === 'ayer') return e.canal ? e.red ? '' : redes(REDES, r => fue(e.canal, r)) : caras(c => suma((e.red ? [e.red] : REDES).map(r => fue(c, r)))) || redes(e.red ? [e.red] : REDES, r => [R[r].ayer, R[r].vistas_hoy][R[r].atras]); if (e.antes) return '';
      if (e.canal) return e.red ? '' : redes(HOY, r => de(r, e.canal).hoy); if (/^\S+( mil)? hoy: |^Hoy, \d/.test(dijo)) return redes(HOY, r => R[r].vistas_hoy);      // preguntó por las redes, o por el total
      return e.red ? caras(c => R[e.red].total != null ? de(e.red, c).vistas : de(e.red, c).hoy) : caras(hoy_);
    },
    red: () => s.vistas(), canal: () => una(e.canal), monetizar: () => e.canal ? una(e.canal) : '',
    comparar() { if (!e.red || R[e.red].atras) return ''; const l = (e.red ? [e.red] : HOY).filter(r => R[r].vistas_hoy != null && R[r].ayer != null), n = k => num(suma(l.map(r => R[r][k]))); return l.length && dijo.includes('Ayer') ? fila([parte(`<b>${n('vistas_hoy')}</b>`, '<span class="donde gris">Hoy</span>'), parte(`<b>${n('ayer')}</b>`, '<span class="donde gris">Ayer</span>')]) : ''; },
    mejor() {
      if (!dijo.includes('«')) return /canal/.test(e.dicho) && !e.red && !e.canal ? caras(hoy_) : '';
      const [r, m] = REDES.filter(r => !e.red || r === e.red).map(r => [r, e.canal && de(r, e.canal).mejor ? { ...de(r, e.canal).mejor, canal: e.canal } : R[r].mejor]).filter(x => x[1] && x[1].vistas != null && (!e.canal || x[1].canal === e.canal)).sort((a, b) => b[1].vistas - a[1].vistas)[0] || [];
      return m ? fila([`<span class="mira">${cara(m.canal)}<svg class="corona" aria-hidden="true"><use href="#corona"/></svg></span>`, en_red(m.vistas, r)]) : '';
    },
    subs() {
      if (/ en YouTube y .* en Facebook\./.test(dijo)) return fila([en_red(D.gente, 'youtube'), en_red(R.facebook.seguidores, 'facebook')]); if (e.antes) return '';
      if (/^Hoy, .* más en /.test(dijo)) return fila(L.CANALES.map(c => [c, suma(['youtube', 'facebook'].map(r => de(r, c).ganados))]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(([c, n]) => en_cara(c, `+${num(n)}`))); if (/^Entre YouTube/.test(dijo)) return caras(c => suma(['youtube', 'facebook'].map(r => de(r, c).seguidores)));
      return e.red === 'facebook' ? e.canal ? '' : caras(c => de('facebook', c).seguidores) : e.red === 'tiktok' ? '' : e.canal ? una(e.canal) : caras(c => (D.meta.canales.find(y => y.canal === c) || {}).subs);
    },
    proximo() {
      const l = D.proximos.filter(x => x.ms > Date.now() && (!e.canal || x.canal === e.canal) && (e.cuando !== 'manana' || x.dia === 'Mañana') && (e.cuando !== 'hoy' || x.dia === 'Hoy')); if (!l.length || e.cuando === 'pasado') return '';
      return e.cuando === 'manana' && l.length > 1 ? fila(l.slice(0, 4).map(x => en_cara(x.canal, x.hora))) : fila([cara(l[0].canal), `<b class="cuando">${l[0].cuando}</b>`]);
    },
    salio: () => e.canal || e.antes || e.red && e.red !== 'youtube' && !dijo.includes(' En YouTube, ') ? '' : fila([...D.salio, ...D.proximos.filter(x => x.dia === 'Hoy')].slice(0, 4).map(x => en_cara(x.canal, x.hora, x.ya ? VA : '', x.ya ? '' : 'falta'))),
    listos: () => { const l = ultimo && ultimo.r.listos; return l && !e.canal ? caras(c => l[c]) : ''; },
    pagos() { const l = D.pagos.filter(x => dijo.includes(x.que)).slice(0, 3); return l.length === 1 ? fila([disquito(l[0], 6.4), `<b>${plataVer(l[0].monto)}</b>`]) : fila(l.map(x => parte(disquito(x, 5), `<span class="donde gris">${seguro(x.que)}</span>`))); },
  };
  return s[e.que] ? s[e.que]() : '';
}
/* qué quiso decir, con lo último que se sabe */
function que_quiere(t) {
  const r = ultimo && ultimo.r, abierta = r && r.propuesta && (v.si || v.no) && v.propuesta === r.propuesta.id, dijo = abierta && pendientes().find(p => p.accion === 'decidir' && p.id === r.propuesta.id && !p.enviado);
  return Charla.atiende(t, { gris: v.color === 'mute' && r && v.frase !== r.frase ? v.frase : null, dijo: dijo ? dijo.dice : null, pendiente: duda && duda.manda, antes: hablaba && Date.now() - hablaba.hora < 3 * L.MIN ? hablaba.e : null, recibido: ultimo ? ultimo.recibido : 0, oida: enEso(), espera: duda && duda.boton, pago: duda && duda.pago, seguro: duda && duda.seguro,
    r: r && { ...r, avisa: avisa(), propuesta: abierta ? r.propuesta : null, pagos: (r.pagos || D.pagos.length) && D.pagos.map(p => ({ que: p.que, monto: p.monto, dia: p.iso })) } }, Date.now());
}
const DE_LA_IDEA = ['propuesta', 'necesitas', 'idea_ayuda', 'idea_como', 'idea_riesgo', 'si_quizas', 'no_quizas', 'nose'];
const DE_NUMEROS = ['vistas', 'red', 'canal', 'comparar', 'mejor', 'numeros'];
async function responde(t) {
  app.dataset.charla = 'piensa'; ser('piensa'); const yo = turno; burbuja(t, true); cabe(); if (cambio && va_de_cambio(t, yo)) return; let a = que_quiere(t);
  // su «sí» o su «no» todavía no sale: «cancela», «me equivoqué», «espera» o «todavía no» lo retiran
  const va = pendientes().find(p => p.accion === 'decidir' && L.corre(p, Date.now())); if (va && ['deshacer', 'dejalo', 'no_quizas', 'espera', 'luego'].includes(a.e.que)) { tocado = 0; vuelveAtras('decidir', va.id); duda = null; app.dataset.charla = 'responde'; return pone(yo, 'Está bien, no mandé nada.'); }
  if (!['pedido', 'confirma', 'decidir'].includes(a.via)) {      // lo que pide o decide se guarda ya. Solo un número espera a que llegue el de ahora
    if (ultimo && Date.now() - ultimo.recibido > 10 * L.MIN && red !== 'sin') await Promise.race([pregunta(), espera(4000)]);
    else if (leyendo && DE_NUMEROS.includes(a.e.que)) await Promise.race([leyendo, espera(6000)]);
    await espera(350); if (turno !== yo || !app.dataset.charla) return; a = que_quiere(t);
  }
  const r = ultimo && ultimo.r, antes = duda; if (!['repite', 'calla'].includes(a.via)) deEso(a.via === 'decidir' || DE_LA_IDEA.includes(a.e.que) ? enEso() : null);      // hablaron de otra cosa: un «ok, gracias» ya no es su sí
  duda = null; hablaba = { e: a.e, hora: Date.now() }; app.dataset.charla = 'responde'; pregunta();
  if (a.via === 'pedido') return pide(a.manda, yo, yo.dataset.video);
  if (a.via === 'confirma') { if (antes.boton === 'Deshacer') return deshaz(yo); if (antes.boton === 'Ver') return ve_video(yo.previousElementSibling?.dataset.ver); if (antes.boton === 'Ya pagué') return marca(antes.pago, yo); if (['Oír', 'Sí', 'No'].includes(antes.boton)) return lee_idea(yo); if (antes.boton !== 'Abrir') return pide(antes.manda, yo, yo.dataset.video); duda = antes; yo.dataset.manda = antes.manda; return pone(yo, 'Toca «Abrir».', { boton: 'Abrir' }); }      // otra aplicación solo se abre con un toque
  if (a.via === 'calla') return pone(yo, a.texto, { suena: false });
  if (['deshacer', 'dejalo', 'no_pague'].includes(a.e.que)) {      // se arrepintió de lo último que hizo: un pago marcado, o un pedido que todavía está en su teléfono
    const x = sinSalir().pop(), m = marcado && !(x && x.desde - L.ARREPENTIRSE > marcado.hora) && (a.e.que === 'dejalo' ? yo.previousElementSibling === marcado.t : Date.now() - marcado.hora < 3 * L.MIN) ? marcado : null;
    if (m) return desmarca(m, yo); if (x && a.e.que !== 'no_pague') { retira(x.id); return pone(yo, 'Está bien, no lo mandé.'); }
  }
  if (a.boton === 'Oír' && ['si', 'no', 'si?', 'no?', 'propuesta'].includes(a.e.que)) return lee_idea(yo);      // en vez de mandarlo a tocar «Oír», se le lee
  if (a.via === 'repite') return pone(yo, yo.previousElementSibling?.dataset.texto || 'Todavía no te dije nada.');
  if (a.via === 'decidir') { yo.dataset.decidio = r.propuesta.id; return decide(a.e.que, r.propuesta.id, r.propuesta.frase) ? pone(yo, a.texto, { boton: 'Volver' }) : pone(yo, 'No se guardó.'); }
  if (!a.boton && a.via === 'aqui' && v.si && v.si.hace === 'abrir' && ['necesitas', 'todo', 'saludo', 'razon', 'queja'].includes(a.e.que)) { yo.dataset.abre = 1; return pone(yo, a.texto, { boton: 'Abrir' }); }      // la voz dice «Toca Abrir»: tiene que haber qué tocar
  const verlo = a.via === 'aqui' && a.e.ver && D.proximos.find(x => x.video && a.texto.includes(NOMBRE[x.canal]) && (a.e.cuando !== 'manana' || x.dia === 'Mañana') && (a.e.cuando !== 'hoy' || x.dia === 'Hoy')); if (verlo) { a.boton = 'Ver'; yo.dataset.ver = verlo.video; }      // «déjame ver el video»: se le abre
  if (a.boton) { duda = { boton: a.boton, manda: a.manda, pago: a.pago, seguro: a.e.que === 'pague' }; yo.pago = a.pago; }
  if (['si_quizas', 'no_quizas'].includes(a.e.que)) yo.dataset.idea = r.propuesta.id;
  yo.dataset.manda = a.manda || ''; pone(yo, a.texto, { boton: a.boton, muestra: a.via === 'aqui' ? muestra(a.e, a.texto) : '' });
}
/* Abrió la charla desde un video: lo que diga es su cambio, tal cual, aunque no suene a pedido («la música está muy fuerte», «más lento»). Una pregunta clara se contesta igual.
   «Déjalo así» lo suelta: si todavía no salía, se retira. Pedido ya uno, lo que sigue («gracias», «cuándo sale», «cancela eso») lo contesta la charla de siempre */
const LO_DEJA = ['dejalo', 'deshacer', 'no', 'no?', 'gusta', 'listo', 'nose', 'gracias', 'adios', 'calla', 'luego', 'si', 'si?'], OTRA_VEZ = ['vacio', 'repite', 'espera', 'aqui_estoy', 'perdon'];
function va_de_cambio(t, yo) {
  const a = Charla.atiende(t, { r: ultimo && ultimo.r, recibido: Date.now() }, Date.now()), q = Charla.sinCambio(t) ? 'dejalo' : a.e.que, x = cambio, medias = duda && duda.boton === 'Pedirlo' && duda.manda, sale = sinSalir().find(p => p.video === x.video), dice = (d, k) => { app.dataset.charla = 'responde'; pone(yo, d, k); return true; }; if (Charla.esClave(t)) return false;
  if (medias && ['si', 'si?'].includes(q)) { duda = null; app.dataset.charla = 'responde'; pide(medias, yo, x.video); return true; }      // «¿Lo pido así?», de un dictado que se cortó
  if (duda && !medias && ['si', 'si?', 'no', 'no?'].includes(q)) return false;      // le contesta a otra pregunta («Lo vemos en tu chat»), no a la del video
  if (Charla.noSale(t)) { yo.dataset.manda = `No publiques el video «${x.titulo}», de ${NOMBRE[x.canal]} (${x.dia.toLowerCase()} ${x.hora}).`; duda = { boton: 'Abrir', manda: yo.dataset.manda }; return dice('Para que ese video no salga, dilo en tu chat.', { boton: 'Abrir' }); }      // un cambio no lo frenaría: a su hora saldría el de antes
  if (['dejalo', 'deshacer', 'no', 'no?'].includes(q) && (sale || pidio(x.video))) { duda = null; if (sale) retira(sale.id); return dice(sale ? 'Está bien, no lo mandé. Sale como está.' : 'Ese cambio ya lo mandé. Si no llega a tiempo, sale como estaba.'); }
  if (!medias && pidio(x.video) || a.via === 'aqui' && Charla.clara(t)) return false; const ritmo = q === 'repite' && /\b(lento|despacio|rapido)\b/.test(Charla.plano(t)); duda = null;
  if (OTRA_VEZ.includes(q) && !ritmo) return dice('¿Qué le cambio? Dímelo todo junto.'); if (LO_DEJA.includes(q) && (q === 'dejalo' || a.via !== 'pedido')) return dice('Está bien. Sale como está.');
  app.dataset.charla = 'responde'; pide(t, yo, x.video); return true;
}
function pide(texto, t, video) {
  if (t.dataset.pedido) return;                                  // ese ya salió
  if (!texto || texto.length < 3) return pone(t, 'Dilo otra vez.');
  if (Charla.esClave(texto)) return pone(t, 'Eso parece una clave. No la mandes por aquí.');
  if (texto.length > Charla.PEDIDO_MAX) { t.dataset.manda = texto; duda = { boton: 'Abrir', manda: texto }; return pone(t, 'Eso es largo. Llévalo a tu chat: va entero.', { boton: 'Abrir' }); }
  const id = L.nuevoId(crypto.getRandomValues(new Uint8Array(4))); t.dataset.pedido = id; t.dataset.sello = '';
  if (video) recien_pedidos.set(id, video);
  if (!anota({ accion: 'pedir', id, texto, ...(video && { video, va: 'cambio' }) }, L.ARREPENTIRSE)) { recien_pedidos.delete(id); delete t.dataset.pedido; pone(t, 'No se guardó.'); }
}
/* los pedidos que todavía no salen del teléfono: están en sus cinco segundos, o no hay internet */
const sinSalir = () => pendientes().filter(p => p.accion === 'pedir' && !p.enviado && !p.error && (L.corre(p, Date.now()) || red === 'sin'));
function retira(id) {
  recien_pedidos.delete(id);
  pon('pendientes', pendientes().filter(p => !(p.accion === 'pedir' && p.id === id)));
  for (const t of $$('.turno[data-pedido]', hilo)) if (t.dataset.pedido === id) { delete t.dataset.pedido; delete t.dataset.sello; pone(t, 'Está bien, no lo mandé.', { suena: false }); }
  pinta();
}
function deshaz(t) { const p = (ultimo && ultimo.r.pedidos || []).find(x => x.se_deshace); if (!p) return pone(t, 'No hay nada que deshacer.'); t.dataset.pedido = p.id; t.dataset.sello = ''; deshace(p); }
function toque(que, t) {
  calla(); const id = t.dataset.pedido, p = id && (v.pedidos || []).find(x => x.id === id); duda = null; turno = t;
  if (que === 'No pagué') return t.marcado && desmarca(t.marcado, t);
  if (que === 'Pedirlo') return pide(t.dataset.manda, t, t.dataset.video);
  if (que === 'Sí' || que === 'No') { const q = ultimo.r.propuesta; if (!q || t.dataset.idea !== q.id) return pone(t, 'Esa ya no espera respuesta.'); t.dataset.decidio = q.id; return decide(que === 'Sí' ? 'si' : 'no', q.id, q.frase) ? pone(t, `${que} a «${q.frase}».`, { boton: 'Volver' }) : pone(t, 'No se guardó.'); }
  if (que === 'Ya pagué') return marca(t.pago, t);
  if (que === 'Ver') return ve_video(t.dataset.ver);
  if (que === 'Oír') return lee_idea(t);
  if (que === 'Volver' && t.dataset.decidio) { if (Date.now() - tocado < 500) return; if (!pendientes().some(x => x.accion === 'decidir' && x.id === t.dataset.decidio && L.corre(x, Date.now()))) return pone(t, 'Eso ya salió.'); vuelveAtras('decidir', t.dataset.decidio); return pone(t, 'Está bien, no mandé nada.'); }
  if (que === 'Volver' && id && pendientes().some(x => x.accion === 'pedir' && x.id === id)) return sinSalir().some(x => x.id === id) ? retira(id) : pone(t, 'Eso ya salió.');
  if (que === 'Volver') return vuelve({ id });
  if (que === 'Deshacer') return id ? deshace({ id }) : deshaz(t);
  if (que === 'Abrir') return t.dataset.abre ? hace(v.si) : p ? conversa(p) : a_su_chat(t.dataset.manda);
}
function ve_video(video) { const i = los_videos().findIndex(x => x.video === video); cierra(); if (i >= 0) abre_visor(i); }
/* la idea, leída entera; al terminar, ahí mismo se contesta */
function lee_idea(t) {
  const q = ultimo.r.propuesta; if (!q) return; turno = t; t.dataset.idea = q.id; pone(t, q.oir, { suena: false, boton: 'Oír' }); $$('.dicho span', t).forEach(x => { x.className = ''; });
  leer_respuesta(bien => { if (!bien || !app.dataset.charla) return; oida = q.id; deEso(oida); $('.toques', t)?.remove(); t.insertAdjacentHTML('beforeend', toques(['No', 'Sí'])); cabe(); hilo.scrollTop = hilo.scrollHeight; pinta(); });
}
let marcado = null;      // el último pago que marcó hablando, y en qué respuesta
function marca(p, t) {
  if (!p) return; const bien = paga({ que: p.que, iso: p.dia }); pinta(); if (!bien) return pone(t, 'No se guardó.');
  t.marcado = marcado = { que: p.que, iso: p.dia, hora: Date.now(), t };
  return pone(t, `Listo. ${p.que}, pagado.`, { boton: 'No pagué', muestra: fila([`<span class="ro disquito hecho" style="--t:6.400rem">${ico('check')}</span>`, `<b>${plataVer(p.monto)}</b>`]) });
}
function desmarca(m, t) { marcado = null; pon('pagados', marcados().filter(x => x !== clavePago(m))); cuenta_pago(m, false); pinta(); return pone(t, `Está bien. ${m.que}, sin pagar.`); }
/* su chat, con lo que dijo ya escrito: él solo toca enviar. Si la dirección del Panel no es la de escribir, queda copiado para pegar */
function a_su_chat(texto) {
  const url = L.enlaceBueno(ultimo && ultimo.r.proyecto), bien = copia(texto); if (!url) return di(bien ? 'Copiado: pégalo en tu chat' : 'Dilo en tu chat');
  const u = new URL(url), escribe = /^\/code\/new$/.test(u.pathname) && texto.length <= 1500; if (escribe) u.searchParams.set('q', texto);      // si no cabe entero en la dirección no se corta: va copiado
  window.open(u.href, '_blank', 'noopener'); if (!escribe) di(bien ? 'Copiado: pégalo' : 'Dilo ahí');
}
/* ¿le va a sonar cuando le contesten? El Panel de antes no avisaba de eso, y no lo dice */
const avisa = () => puede && Notification.permission === 'granted' && !!ultimo && ultimo.r.avisa;
/* lo que él pidió y lo que la fábrica contesta después, en su mismo sitio */
function como_va(id) {
  const p = (ultimo && ultimo.r.pedidos || []).find(x => x.id === id), d = pendientes().find(x => x.id === id && x.accion === 'deshacer');
  const sale = pendientes().find(x => x.id === id && x.accion === 'pedir'); if (sale && L.corre(sale, Date.now())) return { ella: red === 'sin' ? 'Sin internet. Lo mando apenas vuelva.' : Charla.comoVa(sale.va ? { estado: 'anotado', va: sale.va } : null, null, red, avisa()).ella, boton: 'Volver', sello: 'sale' };
  if (d && !d.error) return L.corre(d, Date.now()) ? { ella: 'Lo voy a deshacer.', boton: 'Volver', sello: 'deshago' } : { ella: 'Anotado. Lo deshago.', sello: 'deshecho' };
  const suyo = d || pendientes().find(x => x.id === id); return Charla.comoVa(p || (recien_pedidos.has(id) && !suyo ? { estado: 'anotado', va: 'cambio' } : undefined), suyo, red, avisa());
}
function turno_pedido(id, texto) { const antes = turno; turno = nuevo_turno(true); turno.dataset.pedido = id; burbuja(texto || 'Tu pedido', false); turno = antes; }
function turnos() {
  if (!app.dataset.charla) return;
  const abierta = ultimo && ultimo.r.propuesta && ultimo.r.propuesta.id; for (const t of $$('.turno[data-idea]', hilo)) if (!t.dataset.decidio && (t.dataset.idea !== abierta || pendientes().some(p => p.accion === 'decidir' && p.id === abierta))) $('.toques', t)?.remove();      // esa idea ya se contestó, o el Panel trae otra: su «Sí» no puede valer para la que sigue
  for (const t of $$('.turno[data-decidio]', hilo)) if (!pendientes().some(p => p.accion === 'decidir' && p.id === t.dataset.decidio && L.corre(p, Date.now()))) $('.toques', t)?.remove();      // pasados los cinco segundos ya salió: no se ofrece volver
  for (const t of $$('.turno[data-pedido]', hilo)) {
    const e = como_va(t.dataset.pedido); if (t.dataset.sello === e.sello) continue;
    if ('sello' in t.dataset && !e.boton && (!e.ella || e.ella === t.dataset.texto)) { $('.toques', t)?.remove(); t.dataset.sello = e.sello; if (e.ella && t === turno) lei(t.dataset.pedido, e.sello); continue; }      // dice lo mismo: no se repite en voz alta
    const nuevo = 'sello' in t.dataset; if (nuevo && hablando && e.ella) continue;                // no se le quita la palabra a lo que está sonando
    t.dataset.sello = e.sello; if (e.ella) { pone(t, e.ella, { boton: e.boton, suena: nuevo && t === turno && app.dataset.voz !== 'oye' }); if (e.piensa) t.dataset.sigue = 1; }
    if (t === turno) lei(t.dataset.pedido, e.sello);             // la que quedó arriba no la vio ni la oyó: al cerrar, el botón lo dice
  }
}
function lei(id, sello) { pon('leidos', { ...Object.fromEntries(Object.entries(lee('leidos') || {}).slice(-40)), [id]: sello }); }
function sinLeer() {
  const suyos = [...pendientes().filter(p => p.error && ['pedir', 'decidir'].includes(p.accion)), ...(ultimo && ultimo.r.pedidos || []).filter(p => ['hecho', 'tanda', 'conversar', 'no_pudo'].includes(p.estado))], sabe = lee('leidos');
  if (!sabe) { if (ultimo) pon('leidos', Object.fromEntries(suyos.map(p => [p.id, como_va(p.id).sello]))); return []; }      // la primera vez, lo de antes ya lo vio en la aplicación de antes
  return suyos.filter(p => sabe[p.id] !== como_va(p.id).sello);
}
function ensena_pedido(p) { calla(); hilo.innerHTML = ''; app.dataset.charla = 'responde'; ser('abre'); turno = nuevo_turno(); burbuja(p.texto || 'Tu pedido', false); turno.dataset.pedido = p.id; turno.dataset.sello = ''; pinta(); }
/* el teclado: lo saca él con un toque */
function teclado() { app.dataset.voz = 'escribe'; I('escrito').hidden = false; }
function escribe() { calla(); oido.cierra(); teclado(); $('#escrito input').focus(); }
I('escrito').addEventListener('submit', e => { e.preventDefault(); const i = $('#escrito input'), t = i.value.trim().replace(/\s+/g, ' '); if (t.length < 2) return i.focus(); if (t.length > Charla.DICTADO_MAX) return di('Dilo más corto'); i.value = ''; i.blur(); I('escrito').hidden = true; delete app.dataset.voz; if (turno && $('.vivo', turno)) turno.remove(); sin_contestar(); turno = nuevo_turno(); responde(t); });
$('#escrito input').addEventListener('blur', () => setTimeout(() => { if ($('#escrito input').value || document.activeElement === $('#escrito input')) return; I('escrito').hidden = true; if (app.dataset.voz === 'escribe') delete app.dataset.voz; }, 250));
/* la barra sube solo si él está escribiendo: al volver de otra aplicación, el iPhone a veces cree que aquel teclado sigue puesto */
const sobre_teclado = () => { const w = window.visualViewport, z = I('voz'), k = w && document.activeElement === $('#escrito input') ? z.offsetTop + z.offsetHeight + 10 - w.offsetTop - w.height : 0; z.style.transform = k > 40 ? `translateY(-${Math.round(k)}px)` : ''; };
for (const q of ['resize', 'scroll']) window.visualViewport?.addEventListener(q, sobre_teclado);
for (const q of ['focus', 'blur']) $('#escrito input').addEventListener(q, () => setTimeout(sobre_teclado, 60));

/* ═════════ sus videos: el de hoy y los que vienen, para verlos antes de que salgan y, si quiere, pedir un cambio (2-01-2027) ═════════
   «no es obligatorio, igual va a salir»: nada espera su visto bueno. El dibujo y la bajada los hace videos.js */
let pidio_ver = null;      // el que tocó en la hoja de un canal, aunque le falten muchos días y no entre en los nueve de la lista
const los_nueve = () => { const l = [...D.salio.slice(-3), ...D.proximos].slice(0, 9), x = CAN.map(c => D.canal[c].proximo).find(p => p && p.video && p.video === pidio_ver); return !x || l.some(y => y.video === x.video) ? l : [...l.slice(0, 8), x]; };
const los_videos = () => los_nueve().map(x => ({ ...de_video(x), canal: x.canal, nombre: NOMBRE[x.canal], color: COLOR[x.canal], cara: C[x.canal].cara, salio: x.ya, cambios: x.video && x.v && !x.ya ? hasta_cambio(x) : null, mudo: !!x.video && !x.v && !x.ya, pidio: pidio(x.video) }));      // «v» llega cuando la fábrica ya sabe recoger los cambios: antes de eso, ni se ofrece
let en_video = 0, los_de_antes = '';
/* pidió un cambio, o uno ya salió: lo de abajo se pone al día sin cortar lo que está viendo */
function al_dia_visor() { const l = los_videos(), f = JSON.stringify(l); if (!l.length) return cierra(); if (f !== los_de_antes) { los_de_antes = f; Videos.actualiza(l); } }
function abre_visor(i, desde) {
  const lista = los_videos(); calla(); if (!lista.length) return; en_video = lista[i] ? i : 0; los_de_antes = JSON.stringify(lista);
  Videos.abre(visor, { lista, i: en_video, trae, alPedir: pide_cambio, alCerrar: cierra, alCambiar: n => { en_video = n; calla(); }, avisa: t => { I('dicho').textContent = t; } });      // ya está escrito sobre el video: esto es solo para quien lo escucha con VoiceOver, y encima taparía el botón
  app.dataset.visor = 'quieto';
  if (desde && !quieto) { const a = app.getBoundingClientRect(), r = desde.getBoundingClientRect(), x = r.left - a.left + r.width / 2, y = r.top - a.top + r.height / 2; visor.animate([{ clipPath: `circle(${r.width / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(a.width, a.height)}px at ${x}px ${y}px)` }], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)' }); }
}
/* «Pedir un cambio»: lo dice, y viaja con el número de ese video. La charla se abre encima; al cerrarla, el video sigue ahí */
let cambio = null;
function pide_cambio(video) { const x = los_videos().find(y => y.video === video); if (!x) return; if (!x.cambios) return di('Ya no da tiempo'); cambio = x; oreja(); }
const CABEZA = () => cambio ? `<div class="de-cual">${cara(cambio.canal)}<p><small>${NOMBRE[cambio.canal]}, ${cambio.dia.toLowerCase()} ${cambio.hora}</small>${seguro(cambio.titulo)}</p></div>` : '';

/* ═════════ el festejo: llegó a una meta. Cada una, una sola vez ═════════ */
function festeja() {
  if (!ultimo || !D || document.hidden || hablando || abierta || app.dataset.charla || app.dataset.visor || !I('festejo').hidden || !I('puerta').hidden || app.dataset.estado !== 'ok') return;
  const ya = lee('festejados') || [], k = x => `${x.red}|${x.canal}|${x.meta}`, x = (ultimo.r.festejos || []).find(y => !ya.includes(k(y))); if (!x || !pon('festejados', [k(x), ...ya].slice(0, 60))) return;
  const el = I('festejo'); el.innerHTML = Hoja.festejo({ canal: x.canal, nombre: NOMBRE[x.canal], color: COLOR[x.canal], cara: C[x.canal].cara, meta: x.meta, red: x.red, que: GENTE[x.red], sigue: x.sigue, pide: 500 }); el.hidden = false; Hoja.entra(el);
}
function fin_festejo() { I('festejo').hidden = true; I('festejo').innerHTML = ''; setTimeout(pinta, 0); }

function cierra() {
  calla(); if (!app.dataset.charla && !app.dataset.visor) return I('festejo').hidden ? cierra_hoja() : fin_festejo();      // de lo de más arriba a lo de abajo
  if (app.dataset.charla) { if (app.dataset.voz === 'oye') despierto(false); delete app.dataset.voz; oido.cierra(); delete app.dataset.charla; delete app.dataset.largo; ser('nada'); I('escrito').hidden = true; turno = duda = null; cambio = null; pinta(); } else { delete app.dataset.visor; Videos.cierra(); pinta(); }
}

/* lo que se abrió se cierra bajándolo con el dedo */
for (const e of [charla, visor]) {
  let y0 = null, x0 = 0, dy = 0, va = 0;      // «va»: 1 hacia abajo, -1 de costado
  e.addEventListener('touchstart', t => { y0 = app.dataset.voz === 'oye' || t.touches.length > 1 || e === charla && hilo.scrollTop > (turno?.offsetTop || 0) + 2 ? null : t.touches[0].clientY; x0 = t.touches[0].clientX; dy = va = 0; }, { passive: true });
  e.addEventListener('touchmove', t => { if (y0 == null) return; const q = t.touches[0], d = q.clientY - y0, l = Math.abs(q.clientX - x0); if (!va && Math.max(Math.abs(d), l) > 8) va = l > Math.abs(d) ? -1 : 1; if (va !== 1) return; dy = Math.max(0, d); if (dy > 8 && !(e === charla && hilo.children.length > 1)) { e.style.transition = 'none'; e.style.translate = `0 ${dy * .7}px`; e.style.opacity = 1 - dy / 700; } }, { passive: true });
  const fin = () => { e.style.transition = e.style.translate = e.style.opacity = ''; if (dy > 120 && !(e === charla && hilo.children.length > 1)) cierra(); y0 = null; dy = 0; }; e.addEventListener('touchend', fin); e.addEventListener('touchcancel', fin);
}




// Se guarda antes de decir «Anotado». La espera también queda guardada: si cierra la aplicación en esos cinco segundos, su respuesta no se pierde
const alVencer = desde => setTimeout(() => { pinta(); pregunta(); }, desde - Date.now() + 30);
function anota(p, espera) {
  const todo = { ...p, desde: Date.now() + espera };
  if (!pon('pendientes', L.agrega(pendientes(), todo))) { di('No se guardó'); return false; }
  alVencer(todo.desde);
  pinta();
  return true;
}
let tocado = 0;
function vuelveAtras(accion, id) {
  const ahora = Date.now();
  if (ahora - tocado < 500) return;                         // el segundo golpe de un toque doble no es arrepentirse
  pon('pendientes', pendientes().filter(p => !(p.accion === accion && p.id === id && p.desde > ahora))); pinta();
}
const deshace = p => { tocado = Date.now(); anota({ accion: 'deshacer', id: p.id }, L.ARREPENTIRSE); };
const vuelve = p => vuelveAtras('deshacer', p.id);
function copia(texto) {
  const t = document.createElement('textarea'); t.value = texto; t.style.cssText = 'position:fixed;top:0;opacity:0;user-select:text;-webkit-user-select:text';
  document.body.append(t); t.select(); t.setSelectionRange(0, texto.length);
  let bien = false; try { bien = document.execCommand('copy'); } catch (e) {}
  t.remove();
  if (bien || !navigator.clipboard) di(bien ? 'Copiado' : 'No pude copiar'); else navigator.clipboard.writeText(texto).then(() => di('Copiado'), () => di('No pude copiar'));
  return bien;
}
function conversa(p) {
  const url = L.enlaceBueno(ultimo && ultimo.r.proyecto);
  const bien = copia(p.texto || p.frase);
  if (!url) return;
  cierra(); window.open(url, '_blank', 'noopener');
  if (!bien) return pinta();                                            // lo que dictó no se suelta hasta que esté copiado
  const d = lee('despues') || {}; pon('despues', { ...d, vistos: [p.id, ...d.vistos || []].slice(0, 20) });
  pon('pendientes', pendientes().filter(x => !(x.error && x.id === p.id)));
  pinta();
}

I('pegar').onclick = async () => {
  let t = null;
  try { t = await navigator.clipboard.readText(); } catch (e) {}
  if (!t) {                                                // no lo deja leer, o el enlace le llega vacío: queda el recuadro para pegar con el dedo
    aviso = { color: 'idea', dibujo: 'celu', frase: 'Pega aquí', oir: 'Deja el dedo sobre el recuadro y toca Pegar.' }; pinta();
    return I('pegado').focus();
  }
  recibe(t, true);
};
I('pegado').oninput = () => recibe(I('pegado').value, false);
// Lo pegado con el dedo no se escribe en el recuadro: si no, al mover el teléfono le saldría «Deshacer pegar»
I('pegado').onpaste = e => { const d = e.clipboardData, t = d && (d.getData('text/plain') || d.getData('text/uri-list')); if (t) { e.preventDefault(); recibe(t, true); } };
I('activar').onclick = activa;
I('luego').onclick = () => { pon('luego_avisos', Date.now()); etapa = null; calla(); pinta(); };


// ── Cuándo pregunta: al abrir, tras cada toque y cada cinco minutos, solo si se está viendo ──
/* la versión nueva: el aviso de que ya está a veces no llega al iPhone, así que también se mira si cambió la caja donde se guarda */
let cajas_ = null; const mira_caja = () => window.caches ? caches.keys().then(k => k.filter(x => x.startsWith('mi-fabrica-')).sort().join(), () => null) : Promise.resolve(null);
mira_caja().then(k => { cajas_ = k; });
const puede_estrenar = () => !hablando && !ocupado && !app.dataset.charla && I('velo').hidden && !$('#escrito input').value;
let ultima = 0; const visto = {};      // el Panel no dice desde cuándo espera un pedido: se cuenta desde que se vio aquí
// Con la charla abierta y un pedido esperando, pregunta más seguido
function cadaCuanto() {
  if (!app.dataset.charla) return 5 * L.MIN;
  const p = (ultimo && ultimo.r.pedidos || []).find(x => ['anotado', 'espera', 'haciendo'].includes(x.estado)), m = pendientes().find(x => x.accion === 'pedir' && !x.error);
  return m ? Charla.cadaCuanto({ estado: 'mandando', desde: m.desde }, Date.now()) : p ? Charla.cadaCuanto({ estado: p.estado, va: p.va, desde: Date.parse(p.creado) || (visto[p.id + p.estado] ??= Date.now()) }, Date.now()) : 5 * L.MIN;
}
app.addEventListener('click', () => { if (Date.now() - ultima > 30000) { ultima = Date.now(); pregunta(); } });
// Si se va dentro de los cinco segundos ya no se arrepintió: sale en ese momento, y no el día que vuelva a abrir
let seFue = 0;      // a qué hora guardó el teléfono
function seVa() {
  seFue = Date.now();
  calla(); const quedo = oido.cierra(); if (app.dataset.voz === 'oye') { delete app.dataset.voz; if (quedo && turno) a_medias(quedo, false); else { turno?.remove(); turno = hilo.lastElementChild; if (turno) { app.dataset.charla = 'responde'; ser('calla'); } else cierra(); } }      // si al volver dijera «Te escucho», tendría que estar escuchando
  const ahora = Date.now(), van = pendientes().filter(p => L.corre(p, ahora) || !p.enviado && !p.error);
  if (!van.length) return;
  pon('pendientes', pendientes().map(p => L.corre(p, ahora) ? { ...p, desde: ahora } : p));
  // Derecho, sin esperar a la vuelta que esté en camino: el teléfono la congela. Si se repite al volver, lleva el mismo número
  for (const p of van) llama(L.mensaje(lee('clave'), p)).then(r => { if (r.que === 'negado') recien_pedidos.delete(p.id); pon('pendientes', L.trasMandar(pendientes(), p, r)); });
}
function vuelveAMirar() {
  if (document.hidden) return seVa();
  if (seFue && Date.now() - seFue > 10 * L.MIN && !(duda && duda.manda) && !$('#escrito input').value) { for (let n = 0; n < 4 && (app.dataset.charla || app.dataset.visor || abierta); n++) cierra(); if (D) { hoja.scrollLeft = ancho; llega(); } }      // lo que quedó abierto es de otro rato y taparía lo de ahora. Lo que dejó a medio dictar no se toca
  if (version && puede_estrenar()) return location.reload();
  mira_caja().then(k => { if (k && cajas_ && k !== cajas_ && puede_estrenar()) location.reload(); });
  probo = false; if (!ocupado) etapa = ofrece();
  primera = true; red = navigator.onLine === false ? 'sin' : 'bien'; ultima = Date.now(); leyo = 0; pinta(); enCamino?.abort('vuelve'); enLectura?.abort('vuelve'); pregunta();
  navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
}
document.addEventListener('visibilitychange', vuelveAMirar);
addEventListener('pageshow', e => { if (e.persisted) vuelveAMirar(); });
addEventListener('pagehide', seVa);
addEventListener('online', () => { leyo = 0; pregunta(); }); addEventListener('offline', () => { red = 'sin'; enLectura?.abort('vuelve'); pinta(); });
setInterval(() => { if (document.hidden) return; pinta(); if (Date.now() - ultima >= cadaCuanto()) { ultima = Date.now(); pregunta(); } }, 15000);

if (navigator.serviceWorker) {
  const habia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { version = habia; });      // lo nuevo se estrena la próxima vez que mire, nunca a medio toque
  navigator.serviceWorker.addEventListener('message', () => { if (!document.hidden) { ultima = Date.now(); pregunta(); } });      // llegó un aviso mientras la mira
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
for (const p of pendientes()) if (L.corre(p, Date.now())) alVencer(p.desde);      // cerró y volvió a abrir dentro de los cinco segundos
ultima = Date.now(); pregunta(); pinta();

/* el iPhone pinta el primer cuadro con una medida que no es, y un instante después da la buena: hasta entonces solo se ve el fondo */
const nace = () => app.classList.remove('nace');
if (navigator.standalone && innerHeight >= screen.height) { addEventListener('resize', () => requestAnimationFrame(nace), { once: true }); setTimeout(nace, 400); } else nace();
}
