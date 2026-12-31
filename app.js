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
const C = { soplon: { nombre: 'Tuerca', cara: 'caras/soplon.webp' }, llamastro: { nombre: 'Llamastro', cara: 'caras/llamastro.webp' }, tribunal: { nombre: 'Tribunal', cara: 'caras/tribunal.webp' } }, REDES = ['youtube', 'facebook', 'tiktok'];
const PAG = ['pagos', 'inicio', ...REDES];                       // Inicio al medio: a un lado los pagos, al otro las redes
const NOMBRE = { pagos: 'Pagos', inicio: 'Inicio', youtube: 'YouTube', facebook: 'Facebook', tiktok: 'TikTok' };
const GENTE = { youtube: 'suscriptores', facebook: 'seguidores', tiktok: 'seguidores' };
const COLOR = { pagos: 'var(--oro)', youtube: 'var(--youtube)', facebook: 'var(--facebook)', tiktok: 'var(--tiktok)' };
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
function letras(n, forma = '') {
  if (!Number.isFinite(n)) return 'no sé cuántos'; if (n < 0) return 'menos ' + letras(-n, forma); n = Math.round(n);
  const tres = x => x === 100 ? 'cien' : [CEN[x / 100 | 0], x % 100 < 30 ? (x % 100 ? UNI[x % 100] : '') : DEC[x % 100 / 10 | 0] + (x % 10 ? ' y ' + UNI[x % 10] : '')].filter(Boolean).join(' ');
  const mm = n / 1e6 | 0, mi = n % 1e6 / 1e3 | 0;
  let t = [mm && (mm === 1 ? 'un millón' : tres(mm) + ' millones'), mi && (mi === 1 ? 'mil' : tres(mi) + ' mil'), n % 1e3 && tres(n % 1e3)].filter(Boolean).join(' ') || 'cero';
  t = t.replace(/veintiuno (?=mil)/, 'veintiún ').replace(/uno (?=mil)/, 'un ');
  return forma === 'f' ? t.replace(/cientos/g, 'cientas').replace(/quinientos/g, 'quinientas').replace(/uno$/, 'una') : forma === 'm' ? t.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un') : t;
}
function plata(m) {
  const x = /^(\D+?)\s*([\d,]+)(?:\.(\d+))?$/.exec(m); if (!x) return seguro(m); const [, signo, e, c] = x, n = +e.replace(/,/g, ''), dolar = /US/.test(signo);
  return `${letras(n, 'm')} ${dolar ? 'dólar' : 'sol'}${n === 1 ? '' : 'es'}${+c ? ' con ' + letras(+c) : ''}`;
}
/* la moneda, en chico: lo que se lee es la cifra */
const plataVer = m => { const x = /^(\D+?)\s*([\d.,]+)$/.exec(m); return x ? `<small class="moneda">${seguro(x[1])}</small>${x[2]}` : seguro(m); };
const fecha = d => { const [n, m] = d.split(' '); return `el ${n === '1' ? 'primero' : letras(+n)} de ${MES[m] || m}`; };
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
async function llama(datos, url = lee('panel')) {
  const mira = ['estado', 'refrescar'].includes(datos.accion), corte = new AbortController(), t = setTimeout(() => corte.abort(), datos.accion === 'refrescar' ? 45000 : 25000);
  if (!L.direccionBuena(url)) return { ok: false, que: 'sin_clave' };
  if (datos.accion === 'estado') enCamino = corte;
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
let andando = null, otra = false;
function pregunta() {
  if (andando) { otra = true; return andando; }
  andando = (async () => { do { otra = false; let repite = false; try { repite = await vuelta(); } catch (e) { console.error(e); } if (!repite) primera = false; pinta(); } while (otra); })().finally(() => { andando = null; refresca(); });
  return andando;
}
function pon_estado(llego) {
  const bueno = ultimo ? L.conFrescos(llego, ultimo.r) : llego;
  vacias = 0; tropiezo = false; red = 'bien'; if (!union().clave) aviso = null;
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
const cuenta_hoy = x => x.vistas_hoy != null && !x.atras;
function datos() {
  const r = ultimo && ultimo.r || {}, ahora = Date.now(), paso = r.hora ? L.dia(ahora) - L.dia(Date.parse(r.hora)) : 0, fresco = !!r.hora && paso === 0, redes = {};
  for (const k of REDES) {
    // Los números de TikTok llegan pocas veces al día («lento»): los suyos son del último día en que contó. «atras»: 0 si fue hoy, y entonces suma con las otras; 1 si fue ayer
    const x = r.redes && r.redes[k] || {}, dias = x.dias || Array(14).fill(null), can = x.canales || [], lento = k === 'tiktok', atras = lento && x.hora ? Math.max(0, L.dia(ahora) - L.dia(Date.parse(x.hora))) : 0, vale = lento && x.hora ? atras < 2 : fresco;
    redes[k] = { lento, atras, hora: x.hora || null, vistas_hoy: vale ? x.hoy ?? null : null, ayer: vale ? x.ayer ?? null : null, ganados_hoy: fresco ? x.seg_hoy ?? null : null, seguidores: x.seg ?? null, falta: x.falta || null, mejor: x.mejor || null,
      dias: paso > 0 && !(lento && x.hora) ? [...dias.slice(paso, -1), null, ...Array(Math.min(14, paso)).fill(null)].slice(-14) : dias,
      canales: [...can, ...L.CANALES.filter(c => !can.some(o => o.canal === c)).map(c => ({ canal: c }))].map(c => ({ canal: c.canal, hoy: vale ? c.hoy ?? null : null, seguidores: c.seg ?? null, vistas: c.vistas ?? null })) };
    // y mientras no se sepa ni eso, el total de sus videos de los últimos 30 días
    redes[k].total = lento && redes[k].vistas_hoy == null ? suma(redes[k].canales.map(c => c.vistas)) : null;
  }
  const subs = suma(v.meta.map(c => c.subs)), y = redes.youtube, f = redes.facebook;
  const vistas = fresco && Number.isFinite(r.vistas) ? r.vistas : null, crudas = r.salidas || (r.proximo && r.proximo.canal ? [{ canal: r.proximo.canal, hora: r.proximo.hora, titulo: '', salio: false }] : []);
  const sal = crudas.map(s => ({ ...s, ms: Date.parse(s.hora) })).filter(s => C[s.canal] && s.ms).sort((a, b) => a.ms - b.ms), pon1 = s => ({ ms: s.ms, canal: s.canal, titulo: s.titulo || '', cuando: L.cuando(s.hora, ahora), dia: L.cuando(s.hora, ahora).split(' ')[0], hora: horaDe(s.ms), dicha: L.horaDicha(s.hora, ahora), ya: s.salio === true });
  const idos = marcados();
  return {
    // los suscriptores son los de YouTube: los mismos de la carrera a la moneda. Los de Facebook viven en su página
    todo: { vistas_hoy: vistas, ayer: (l => l.every(x => x.ayer != null) ? suma(l.map(x => x.ayer)) : null)([y, f, ...(cuenta_hoy(redes.tiktok) ? [redes.tiktok] : [])]), gente: y.seguidores ?? subs, ganados_hoy: y.seguidores != null ? y.ganados_hoy : fresco && Number.isFinite(r.subs) ? r.subs : null },
    redes, salio: sal.filter(s => s.salio === true && L.dia(s.ms) === L.dia(ahora)).map(pon1), proximos: sal.filter(s => s.salio !== true && s.ms > ahora - 30 * L.MIN).slice(0, 9).map(pon1),
    meta: { pide: v.meta[0] ? v.meta[0].pide : 500, canales: v.meta.length ? v.meta : L.CANALES.map(c => ({ canal: c, subs: null })) },
    pagos: cobros(r.pagos || [], ahora).map(p => cuota(p, idos, ahora)).sort((a, b) => a.faltan - b.faltan),
  };
}

/* números para decirlos: lo que no se sabe se dice, nunca se inventa */
const de_ = t => /mill(ón|ones)$/.test(t) ? t + ' de' : t, vistas_ = n => `${de_(letras(n, 'f'))} vista${n === 1 ? '' : 's'}`, gente_ = (n, r) => `${de_(letras(n, 'm'))} ${n === 1 ? GENTE[r].slice(0, -2) : GENTE[r]}`;
const dice_pago = p => `${p.que}: ${plata(p.monto)}, ${fecha(p.dia)}. ${faltan(p.faltan)}.${p.nota ? ` ${p.nota[0].toUpperCase()}${p.nota.slice(1).replace(/[.\s]+$/, '')}.` : ''}`;
const plazo = n => n === 0 ? ['Hoy', ''] : n === 1 ? ['Mañana', ''] : n === -1 ? ['Ayer', ''] : n < 0 ? [String(-n), 'días tarde'] : [String(n), 'días'], tarde = p => p.faltan < 0;
const dice_canal = (c, r) => D.redes[r].total != null && c.vistas != null ? `${C[c.canal].nombre} lleva ${vistas_(c.vistas)} en los últimos treinta días.` : `${C[c.canal].nombre} ${c.hoy == null ? 'todavía no tiene las vistas de hoy' : D.redes[r].atras ? `sumó ${vistas_(c.hoy)} ayer` : `lleva ${vistas_(c.hoy)} hoy${pasada(D.redes[r]) ? `, hasta ${L.horaDicha(D.redes[r].hora, Date.now()).replace(/^hoy a /, '')}` : ''}`}${c.seguidores == null ? '' : ` y tiene ${gente_(c.seguidores, r)}`}.`;
function dice_red(r) {
  const x = D.redes[r], n = x.vistas_hoy, g = x.ganados_hoy, cola = x.seguidores == null ? '' : ` Tienes ${gente_(x.seguidores, r)}${g > 0 ? `, ${letras(g)} más hoy` : ''}.`;
  const uno = x.canales.find(c => c.hoy > 0), va = uno ? ` ${C[uno.canal].nombre} va primero.` : '', vieja = pasada(x) ? `${app.dataset.estado === 'sin' ? 'No tienes internet. ' : ''}Esto es de ${L.horaDicha(x.hora, Date.now())}. `.replace(' de el ', ' del ') : '';
  if (x.total != null) return `${vieja}En ${NOMBRE[r]} van ${vistas_(x.total)} en los últimos treinta días. Las del último día todavía no me llegan.${cola}`;
  if (n == null) return `${vieja}${x.falta === 'permiso' ? `A ${NOMBRE[r]} le falta un permiso para darme sus números.` : `${NOMBRE[r]} todavía no me da las vistas${x.lento ? '' : ' de hoy'}.`}${x.ayer == null || x.lento ? '' : ` Ayer fueron ${letras(x.ayer, 'f')}.`}${cola}`;
  if (x.lento) return `${vieja}En ${NOMBRE[r]} ${x.atras ? 'fueron' : 'van'} ${vistas_(n)} ${x.atras ? 'ayer' : 'hoy'}${x.ayer != null && n > x.ayer ? x.atras ? ', más que el día anterior' : ', y ya pasaste a ayer' : ''}. Sus números me llegan pocas veces al día.${va}`;
  // hoy va a medias y ayer fue entero: solo se compara cuando ya le ganó
  return `${vieja}En ${NOMBRE[r]} van ${vistas_(n)} hoy${x.ayer != null && n > x.ayer ? ', y ya pasaste a ayer' : ''}.${x.ayer != null && n < x.ayer ? ` Ayer, en todo el día, fueron ${letras(x.ayer, 'f')}.` : ''}${va}${cola}`;
}
/* los dos números grandes de Inicio, también en voz alta: de dónde salen */
function dice_todo(que) {
  const { facebook: f, tiktok: t } = D.redes, x = D.todo, { vieja, van, faltan } = de_la_suma(), partes = van.map(r => `${letras(D.redes[r].vistas_hoy, 'f')} en ${NOMBRE[r]}`), junta = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`;
  // cada red atrasada dice de qué hora es la suya; si son YouTube y Facebook a la vez, se dice una sola vez, al empezar
  const atrasadas = van.filter(r => pasada(D.redes[r]) && !(vieja && r !== 'tiktok')).map(r => ` Las de ${NOMBRE[r]} son de ${L.horaDicha(D.redes[r].hora, Date.now())}.`).join('');
  if (que === 'vistas') return x.vistas_hoy == null ? 'Todavía no tengo las vistas de hoy.' : `${vieja ? `Esto es de ${L.horaDicha(vieja.hora, Date.now())}. ` : ''}Hoy van ${vistas_(x.vistas_hoy)}${partes.length > 1 ? `: ${junta(partes)}` : van.length ? ` en ${NOMBRE[van[0]]}` : ''}.${van.length ? faltan.map(r => ` ${NOMBRE[r]} todavía no me da las suyas.`).join('') : ''}${t.vistas_hoy != null && t.atras ? ' TikTok todavía no cuenta las de hoy.' : ''}${atrasadas}`;
  return `${x.gente == null ? 'Todavía no sé cuántos suscriptores tienes' : `Tienes ${gente_(x.gente, 'youtube')} en YouTube${x.ganados_hoy > 0 ? `, ${letras(x.ganados_hoy)} más hoy` : ''}`}.${f.seguidores == null ? '' : ` En Facebook, ${gente_(f.seguidores, 'facebook')}.`}`;
}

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
const flecha = (a, b) => a == null || b == null || a <= b ? '' : `<span class="mas">${ico('sube')}</span>`;      // hoy va a medias: nunca se dice que va peor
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
const rotulo_dia = (hace, x, duo) => { const n = hace + x.atras, d = CORTO[enLima(n).getUTCDay()]; return n > 1 && !duo ? `<small data-l="${d[0]}"></small>` : `<small>${['Hoy', 'Ayer'][n] || d}</small>`; };
/* los últimos días, siete como mucho. La de hoy es un vaso que se va llenando hasta lo de ayer: así se ve que el día no acabó. Con dos, van echadas y con su número */
function barras(x) {
  const siete = x.dias.slice(-7), pri = siete.findIndex(d => d != null), n = pri < 0 ? 0 : 7 - pri, duo = n === 2, top = Math.max(1, ...nada(siete)), largo = Math.max(1, ...nada(siete).map(d => num(d).length));
  if (n < 2) return '';      // un solo día ya lo dice el círculo
  return `<div class="dias ${duo ? 'duo' : ''}" style="--n:${n};--l:${largo}">${siete.map((d, i) => { if (i < pri) return ''; const hace = 6 - i, vaso = !duo && !hace && !x.atras && siete[5] > (d || 0) ? `<u style="--v:${(siete[5] / top).toFixed(4)};--f:${((d || 0) / siete[5]).toFixed(4)}"></u>` : '';
    return `<button data-dia="${hace}" class="${hace ? hace === 1 ? 'ayer' : '' : 'hoy'} ${d == null ? 'hueco' : ''}" style="--v:${(Math.max(0, d || 0) / top).toFixed(4)};--i:${i - pri}" aria-label="${nombre_dia(hace, x)}: ${d == null ? 'no se sabe' : num(d) + ' vistas'}">${duo ? `${rotulo_dia(hace, x, 1)}<i></i>${d == null ? '' : `<b>${num(d)}</b>`}` : `<span>${vaso}<i></i></span>${rotulo_dia(hace, x)}`}</button>`; }).join('')}</div>`;
}
const PAGINA = {
  inicio() {
    const h = heroe(), t = D.todo, pr = D.proximos[0];
    // lo que no se sabe no ocupa sitio
    const dos = [['vistas', t.vistas_hoy, rotulo_suma(), flecha(t.vistas_hoy, t.ayer), 11], ['gente', t.gente, 'suscriptores', mas(t.ganados_hoy), 8.5]].filter(x => x[1] != null || carga());
    const gana = Math.abs(t.ganados_hoy || 0), largo = dos.some(x => num(x[1]).length > 5) || gana > 99 || gana > 0 && t.gente > 999, letra = largo ? Math.min(...dos.map(x => parseFloat(talla(num(x[1]), 5.8, 15.5)))) : 5.8, corren = carga() || D.meta.canales.some(c => c.subs != null);
    const cabe_ = Math.max(...D.meta.canales.map(c => c.subs == null ? 0 : num(c.subs).length));      // la misma pista para los tres: si no, el de número más largo se vería más atrás
    const carriles = D.meta.canales.map(c => `<button class="carril" style="--v:${entre((c.subs || 0) / D.meta.pide, 0, 1)};--l:${cabe_}" data-dice="${c.subs == null ? 'Todavía no tengo los números de tus canales.' : `${C[c.canal].nombre} tiene ${gente_(c.subs, 'youtube')}. La ${c.subs < 500 ? 'primera meta' : 'meta'} es ${letras(c.subs < 500 ? 500 : D.meta.pide)}.`}"><span class="hecho"></span><span class="corre">${cara(c.canal)}${c.subs == null ? '' : `<b>${num(c.subs)}</b>`}</span></button>`).join('');
    // los de hoy, siempre a la vista: los que ya salieron con su visto y los que faltan, apagados
    const salio = D.salio.slice(-3), siguen = pr && pr.dia === 'Hoy' ? D.proximos.slice(1).filter(x => x.dia === 'Hoy') : [], chicas = [...salio.map(x => cara(x.canal, `<span class="ya">${ico('check')}</span>`)), ...siguen.map(x => cara(x.canal, '', 'falta'))].slice(-3), dice = pr ? pr.cuando : salio.length || v.proximo.frase === 'Sin video' ? 'Sin video' : '';
    return `<div class="alto ${h.pide ? 'pide' : ''}" style="--c:${h.c}"><h1 class="titulo" style="${letraTitulo(h.titulo)}">${h.titulo}</h1><div class="acciones">${h.pide || ''}</div></div>
    ${dos.length ? `<div class="numeros ${dos.length < 2 ? 'uno' : ''}">${dos.map(([k, n, que, punta, ancho]) => `<button class="numero" data-cuenta="${k}"><span class="cifra" style="font-size:${letra}rem">${hueso(n, ancho)}${largo ? '' : punta}</span><span class="que">${largo ? punta : ''}${que}</span></button>`).join('')}</div>` : ''}
    ${corren ? `<div class="tarjeta carrera"><div>${carriles}</div><div class="meta"><svg aria-hidden="true"><use href="#moneda"/></svg>${num(D.meta.pide)}</div></div>` : ''}
    ${dice || carga() ? `<button class="tarjeta fila ${chicas.length > 2 || dice.length > 12 ? 'muchos' : ''}" ${pr || salio.length ? `data-visor="${pr ? salio.length : 0}"` : ''}>${dice ? `${pr ? `<span class="mira">${cara(pr.canal)}</span>` : ''}<span class="cuando">${seguro(dice)}</span><span class="salio">${chicas.join('')}</span>` : '<span class="hueso"></span><span class="hueso"></span>'}</button>` : ''}`;
  },
  pagos() {
    const p = pagado || D.pagos[0], q = D.pagos.filter(x => p && x.que !== p.que), ya = pagado || tocaPagar(); if (!p) return '<div class="debe"></div>';
    return `<div class="debe ${ya ? 'pide' : ''}" ${tarde(p) && !pagado ? 'style="--c:var(--rojo)"' : ''}><span class="cifra">${plataVer(p.monto)}</span><span class="que">${pagado ? seguro(p.que) + ', pagado' : p.faltan < -1 ? '' : dia(p.dia)}</span><div class="acciones">${pagado ? '<button class="pildora" data-haz="deshacer">Deshacer</button>' : ya ? PAGUE(p) : ''}</div></div>
    ${q.slice(0, 2).map(x => `<button class="tarjeta cuenta" ${x.antes ? `data-marcado="${seguro(x.que)}"` : `data-dice="${seguro(dice_pago(x))}"`}>${disquito(x)}<div><h2>${seguro(x.que)}</h2><p>${dia(x.dia)}</p></div><b>${plataVer(x.monto)}</b></button>`).join('')}`;
  },
  red(r) {
    const x = D.redes[r], cifra = c => x.total != null ? c.vistas : c.hoy, dias = barras(x);
    // sin el mejor video todavía, la corona es del canal que va primero; si tampoco se sabe, no hay recuadro
    const g = x.canales.filter(c => cifra(c) > 0).sort((a, b) => cifra(b) - cifra(a))[0], m = x.mejor || g && { canal: g.canal, vistas: cifra(g) };
    const nadie = x.canales.every(c => cifra(c) == null);          // tres guiones no dicen nada: mientras tanto, sus nombres
    const dice = !m ? '' : m.titulo ? `El que mejor va. ${seguro(m.titulo)}${m.vistas == null ? '' : `. ${vistas_(m.vistas)}.`}` : `${C[m.canal].nombre} va primero, con ${vistas_(m.vistas)}${x.total != null ? ' en los últimos treinta días' : x.atras ? ' ayer' : ' hoy'}.`;
    return `<div class="red ${dias ? '' : 'sobra'} ${x.seguidores == null ? 'sin-gente' : ''} ${m ? '' : 'sin-mejor'}"><div class="alto">${x.seguidores == null ? '' : `<div class="gente"><span class="cifra">${num(x.seguidores)}</span>${mas(x.ganados_hoy)}<span class="que">${x.seguidores === 1 ? GENTE[r].slice(0, -2) : GENTE[r]}</span></div>`}</div>
    ${dias}
    <div class="tarjeta caras ${x.canales.some(c => num(cifra(c)).length > 5) ? 'largas' : ''}">${x.canales.map(c => `<button data-canal="${c.canal}" data-dice="${dice_canal(c, r)}">${cara(c.canal)}${nadie ? `<b class="solo">${C[c.canal].nombre}</b>` : cifra(c) == null ? '' : `<b>${ico('ojo')}${num(cifra(c))}</b>`}</button>`).join('')}</div>
    ${m ? `<button class="tarjeta fila" data-dice="${dice}"><span class="mira">${cara(m.canal)}<svg class="corona" aria-hidden="true"><use href="#corona"/></svg></span>${m.titulo ? `<span class="titulito" data-t="${seguro(m.titulo)}" data-n="${20 - 7 - rotulo_red(x).split(' ').length - (dias ? 2 : 0) - (x.seguidores == null ? 0 : 1) - (nadie && !x.lento ? 1 : 0)}"></span>` : `<span class="nombre">${C[m.canal].nombre}</span>`}${m.vistas == null ? '' : `<b>${ico('ojo')}${num(m.vistas)}</b>`}</button>` : ''}</div>`;
  },
};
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
const rotulo_red = x => x.total != null ? 'vistas en un mes' : x.atras ? 'vistas ayer' : !pasada(x) ? 'vistas hoy' : leyendo && !x.lento ? 'actualizando' : a_las(x);
/* Lo que se suma en Inicio. «van»: las que contaron hoy; «faltan»: de YouTube y Facebook, la que no se sabe; «vieja»: la más atrasada de esas dos, solo si las dos lo están: con una al día, la suma no es de esa hora.
   TikTok no entra en eso, porque sus números siempre llegan después: lo dice su página, y la voz */
function de_la_suma() {
  const yf = ['youtube', 'facebook'], hay = yf.filter(r => D.redes[r].vistas_hoy != null), viejas = hay.filter(r => pasada(D.redes[r]));
  return { van: REDES.filter(r => cuenta_hoy(D.redes[r])), faltan: yf.filter(r => !hay.includes(r)), viejas, vieja: viejas.length && viejas.length === hay.length ? viejas.map(r => D.redes[r]).sort((a, b) => Date.parse(a.hora) - Date.parse(b.hora))[0] : null };
}
function rotulo_suma() {
  const { van, faltan, viejas, vieja } = de_la_suma();
  return !van.length ? 'vistas hoy' : viejas.length && leyendo ? 'actualizando' : faltan.length ? van.length > 1 ? `hoy, sin ${NOMBRE[faltan[0]]}` : `en ${NOMBRE[van[0]]} hoy` : vieja ? `vistas ${a_las(vieja)}` : viejas.length ? 'vistas hoy, o más' : 'vistas hoy';
}
const sabe = r => !!D.redes[r] && (D.redes[r].total != null || D.redes[r].vistas_hoy != null), dormida = que => ({ hueca: 1, k: 'red', h: `<small>${que}</small>${carga() ? '<b class="hueso"></b>' : DUERME}` });
function celda_red(r) {
  const x = D.redes[r]; if (!sabe(r)) return { ...dormida(NOMBRE[r]), c: COLOR[r] };
  return { c: COLOR[r], k: 'red', h: redonda(NOMBRE[r], num(x.total ?? x.vistas_hoy), rotulo_red(x)) };
}
function celda_pagos() {
  const p = D.pagos[0], ya = tocaPagar(); if (pagado) return { c: 'var(--verde)', h: VISTO }; if (!p) return { ...dormida(NOMBRE.pagos), c: COLOR.pagos };
  return { hueca: !ya, aro: ya ? '' : PLAZO(p.faltan, 48.95), c: tarde(p) ? 'var(--rojo)' : COLOR.pagos, tinta: ya && (tarde(p) ? '#fff' : 'var(--cafe)'), k: 'red', h: redonda(p.que, ...plazo(p.faltan)) };
}
const celdas = () => { const h = heroe(); return [celda_pagos(), { ...h, h: h.icono }, ...REDES.map(celda_red)]; };

let trazado = '';
function arma() {
  const h = heroe(), cc = celdas(), ya = tocaPagar(), traza = `${pagado ? 1 : 0}${h.k}${v.color}`;
  $('#luces').innerHTML = cc.map(x => `<div class="luz" style="--c:${x.c}"></div>`).join('');
  disco.innerHTML = '<span class="cuerpo"><span class="lente">' + cc.map(x => `<span class="capa ${x.hueca ? 'hueca' : ''}" style="--c:${x.c}">${x.aro || ''}</span>`).join('') + cc.map(x => `<span class="celda ${x.k || ''} ${x.hueca ? 'hueca' : ''}" style="color:${x.tinta || ''}">${x.h}</span>`).join('') + '</span>' + ARO + '</span>'
    + REDES.map((r, i) => { const x = D.redes[r]; return x.ayer == null || !(x.vistas_hoy > x.ayer) ? '' : `<span class="chapa va sube" data-i="${i + 2}">${ico('sube')}</span>`; }).join('')
    + `<span class="chapa oir">${ico('oir', 'p1')}${ico('pausa', 'p2')}${ico('otra', 'p3')}</span>`;
  disco.classList.toggle('estrena', traza !== trazado); trazado = traza;      // el visto se dibuja cuando cambia, no cada vez que llega un número
  $$('.pag').forEach(x => x.remove());
  hoja.insertAdjacentHTML('beforeend', PAG.map((p, i) => `<section class="pag" id="p-${p}" aria-label="${NOMBRE[p]}" style="--c:${COLOR[p] || h.c};grid-column:${i + 1}">${PAGINA[p] ? PAGINA[p]() : PAGINA.red(p)}</section>`).join(''));
  tira.innerHTML = '<span class="marca" aria-hidden="true">' + PAG.map(p => `<i style="--c:${COLOR[p] || 'var(--boton)'}"></i>`).join('') + '</span>' + PAG.map(p => `<button data-ir="${p}" class="${p === 'pagos' && ya ? tarde(D.pagos[0]) ? 'aviso malo' : 'aviso' : p === 'inicio' && v.color === 'bad' ? 'aviso malo' : ''}" style="--sobre:${p === 'pagos' ? 'var(--cafe)' : p === 'inicio' ? 'var(--tinta)' : '#fff'}">${NOMBRE[p]}</button>`).join('');
  disco.classList.toggle('llama', !!h.llama);
}

/* ═════════ el dedo manda: círculo, luz, nombre y color van pegados a él ═════════ */
let ancho = 1, hoy = 1, cajas = [], pz = {};
const esc = [1, 1, 1, 1, 1], oye = [1, 1, 1, 1, 1], flechas = [1];      // tamaño del círculo y si tiene algo que contar, página por página
function mide() {
  ancho = hoja.clientWidth;
  pz = { luz: $$('.luz'), capa: $$('.capa'), celda: $$('.celda'), va: $$('.chapa.va'), rot: $$('#tira button'), tinte: $$('.marca i'), marca: $('.marca'), pag: $$('.pag'), oir: $('.chapa.oir'), cuerpo: $('.cuerpo') };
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
  let h2 = 0; for (const e of pz.va) { const o = entre(1 - d(+e.dataset.i) * 2.4, 0, 1) * flechas[0], k = .4 + o * .6; ve(e, o); e.style.transform = `scale(${k})`; if (o) h2 = Math.max(h2, k * Math.min(1, o * 3)); }
  const s = mezcla(esc[a], esc[a + 1], f), h1 = mezcla(1, .84 / s, entre((1 - s) / .3, 0, 1)) * mezcla(oye[a], oye[a + 1], f);
  disco.style.transform = `scale(${(s * (1 - .05 * Math.sin(Math.PI * f))).toFixed(4)})`;
  pz.oir.style.scale = Math.max(.001, h1).toFixed(3); pz.cuerpo.style.setProperty('--h1', h1.toFixed(3)); pz.cuerpo.style.setProperty('--h2', h2.toFixed(3));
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
function nombra() { disco.setAttribute('aria-label', `${hoy === 1 ? heroe().titulo.replace(/&\w+;/g, ' ') : [...pz.celda[hoy].children].map(x => x.textContent.trim()).filter(Boolean).join(' ') || NOMBRE[PAG[hoy]]}. ${disco.classList.contains('habla') ? 'Callar' : 'Escuchar'}`); }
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
function ensena(i, arriba, n, abajo) { const z = pz.celda[i]; crece(flechas, 0, 0); z.innerHTML = redonda(arriba, n, abajo); z.dataset.otro = 1; clearTimeout(volver); volver = setTimeout(repon, 4200); if (!quieto) $('b', z).animate([{ opacity: 0, transform: 'translateY(.18em) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.2,.4,1)' }); }
function repon() { clearTimeout(volver); crece(flechas, 0, 1); $$('.dias .toca').forEach(x => x.classList.remove('toca')); const cc = celdas(); pz.celda?.forEach((z, i) => { if (z.dataset.otro && D) { delete z.dataset.otro; z.innerHTML = cc[i].h; } }); setTimeout(pinta, 0); }
function toca_dia(b) {
  const r = PAG[hoy], x = D.redes[r], hace = +b.dataset.dia, ya = b.classList.contains('toca'), suena = disco.classList.contains('habla'); calla(); repon(); if (ya || !hace && suena) return;
  if (!hace) return cuenta(disco, dice_red(r));                  // el de hoy ya está en el círculo: se cuenta
  b.classList.add('toca'); ensena(hoy, nombre_dia(hace, x), num(x.dias[x.dias.length - 1 - hace]), 'vistas');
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
  const f = JSON.stringify([D, v, !!pagado, REDES.map(r => rotulo_red(D.redes[r])), rotulo_suma()]);      // los rótulos cambian con la hora aunque los números sean los mismos
  if (f !== firma && !ocupada()) { firma = f; arma_todo(); }
  turnos(); const n = !app.dataset.charla && !!sinLeer().length, h = $('.hablame'); if (h.classList.contains('nuevo') !== n) { h.classList.toggle('nuevo', n); h.innerHTML = n ? ico('oir') + 'Te contesté' : ico('mic') + 'Háblame'; }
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
function escucha() { const id = manda_pago() ? null : v.propuesta, h = heroe(); cuenta(disco, h.oir, bien => { if (bien && id) { oida = id; deEso(id); recien = Date.now(); } }, v.frase); }
let recien = 0;

/* ═════════ tocar ═════════ */
let golpe = { t: -1e9, x: 0, y: 0 };
app.addEventListener('click', e => {
  if (e.timeStamp - tapa < 60) return;                           // venía de arrastrar, no de tocar
  dedos = 0; const g = golpe; if (e.isTrusted) golpe = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  if (e.isTrusted && golpe.t - g.t < 400 && Math.hypot(golpe.x - g.x, golpe.y - g.y) < 16) return;      // el segundo golpe de un toque doble no cuenta: debajo del dedo ya hay otro botón
  if (e.target.closest('.titulo')) { const h = heroe(); if (!h.oir) return; I('leer').textContent = h.oir; I('leer').scrollTop = 0; I('leer').hidden = I('velo').hidden = false; if (v.propuesta && !manda_pago()) { oida = v.propuesta; deEso(oida); pinta(); } return; }
  if (e.target === I('velo') || e.target === I('leer') && !String(getSelection())) { I('leer').hidden = I('velo').hidden = true; return; }      // se cierra tocándola en cualquier parte
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (b.id === 'p-disco') return hablando ? calla() : (decir(v.oir, { frase: v.frase }), pinta());
  if (b.closest('#puerta')) return;
  if (b === disco) {
    if (D) llega(); if (hoy === 1) return app.dataset.estado === 'sin' && !('pago' in app.dataset) ? reintenta() : escucha();
    return cuenta(disco, hoy ? dice_red(PAG[hoy]) : pagado ? `${pagado.que}: pagado.` : D.pagos[0] ? (tarde(D.pagos[0]) ? '¿Ya pagaste? ' : 'Lo próximo es ') + dice_pago(D.pagos[0]) : 'Todavía no tengo tus pagos.');
  }
  if (s.ir) return s.ir === PAG[hoy] && !moviendo ? disco.click() : ir(s.ir);      // el de la página donde ya está cuenta lo mismo que el círculo: se oye sin estirar el dedo
  if (s.boton) return hace(v[s.boton]);
  if (s.haz) return HAZ[s.haz]?.(b);
  if (s.cuenta) return cuenta(disco, dice_todo(s.cuenta));
  if (s.marcado) { const x = D.pagos.find(p => p.que === s.marcado); if (x && x.antes) { calla(); repon(); ensena_pagado({ ...x, iso: x.antes }); } return; }
  if (s.dia) return toca_dia(b);
  if (s.visor) return abre_visor(+s.visor, $('.ro', b));
  if (s.canal) { const c = D.redes[PAG[hoy]].canales.find(x => x.canal === s.canal), ya = $('.ro', b).classList.contains('habla'); if (ya) return calla(); repon(); cuenta($('.ro', b), s.dice); return c.seguidores == null ? undefined : ensena(hoy, C[c.canal].nombre, num(c.seguidores), GENTE[PAG[hoy]]); }
  if (s.dice) return cuenta($('.ro', b), s.dice);
  if ('cierra' in s) return cierra();
  if ('escribe' in s) return escribe();
  if (b.matches('.hablame')) { const n = sinLeer(); return n.length && !app.dataset.charla ? ensena_pedido(n[0]) : oreja(); }
  if (b.matches('#escrito .deja')) { const i = $('#escrito input'); i.value = ''; i.blur(); I('escrito').hidden = true; delete app.dataset.voz; return; }
  if (b.matches('.deja')) return cierra();
  if (b.matches('.oye .manda')) return oido.termina();
  if (b.matches('.boca')) return repite(b);
  if (s.t) return toque(s.t, b.closest('.turno'));
  if (b.matches('.grande')) { const x = programa[toma_n]; return x && cuenta($('.ro', b), `${C[x.canal].nombre} ${x.ya ? 'ya salió' : 'sale'} ${x.dicha}.${x.titulo ? ` Se llama: ${x.titulo}` : ''}`); }
  if (s.toma) return toma(+s.toma);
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
const cabe = () => { delete app.dataset.largo; if (turno && turno.scrollHeight > hilo.clientHeight + 4) app.dataset.largo = 1; };
$('.ondas').innerHTML = '<i></i>'.repeat(30);
const barritas = $$('.ondas i');
const oido = Oido.crea({ cabe: Charla.DICTADO_MAX, topes: { largo: 240e3 }, pausa: t => Charla.clara(t) ? 1800 : 3500, latido: !(Date.now() - lee('latido') < L.DIA), voz: () => L.mejorVoz(window.speechSynthesis ? speechSynthesis.getVoices() : []), alCambiar: oyendo });
function ondea(n) {
  if (app.dataset.voz !== 'oye') { sonando = 0; return; } const f = .3 + oido.nivel() * .7;
  barritas.forEach((b, i) => { const t = n / 1000, c = Math.sin((i + .5) / 30 * Math.PI); b.style.transform = `scaleY(${(.1 + c * f * Math.abs(Math.sin(i * .9 + t * 7.3) * .55 + Math.sin(i * 2.3 - t * 5.1) * .45)).toFixed(3)})`; });
  orbe?.nivel(oido.nivel()); sonando = requestAnimationFrame(ondea);
}
function nuevo_turno(sitio) { const t = document.createElement('div'); t.className = 'turno'; hilo.append(t); if (!sitio) hilo.scrollTop = t.offsetTop; return t; }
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
  turno = nuevo_turno(); turno.innerHTML = '<p class="vivo espera">Un momento</p>'; despierto(true); oido.escucha();
}
function oyendo(s) {
  if (app.dataset.voz !== 'oye') return;
  if (s.estado === 'permiso') return avisa_vivo('Toca Permitir');
  if (s.estado === 'escuchando') { avisa_vivo('Te escucho'); ser('escucha'); return escribe_vivo(s.fijo, s.vivo); }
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
  turno.innerHTML = `<p class="el">${seguro(t)}</p><div class="ella"><button class="ro boca" aria-label="Oír otra vez">${PIENSA}</button></div>`; const p = $('.el', turno); ajusta(p);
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
      if (e.cuando === 'ayer') return e.canal ? '' : redes(e.red ? [e.red] : REDES, r => [R[r].ayer, R[r].vistas_hoy][R[r].atras]); if (e.antes) return '';
      if (e.canal) return e.red ? '' : redes(HOY, r => de(r, e.canal).hoy);
      return e.red ? sabe(e.red) ? caras(c => R[e.red].total != null ? de(e.red, c).vistas : de(e.red, c).hoy) : '' : e.porCanal ? caras(hoy_) : redes(HOY, r => R[r].vistas_hoy);
    },
    red: () => s.vistas(), canal: () => una(e.canal), monetizar: () => e.canal ? una(e.canal) : '',
    comparar() { if (e.red && R[e.red].atras) return ''; const l = (e.red ? [e.red] : HOY).filter(r => R[r].vistas_hoy != null && R[r].ayer != null), n = k => num(suma(l.map(r => R[r][k]))); return l.length && dijo.includes('Ayer') ? fila([parte(`<b>${n('vistas_hoy')}</b>`, '<span class="donde gris">Hoy</span>'), parte(`<b>${n('ayer')}</b>`, '<span class="donde gris">Ayer</span>')]) : ''; },
    mejor() {
      if (!dijo.includes('«')) return /canal/.test(e.dicho) && !e.red && !e.canal ? caras(hoy_) : '';
      const [r, m] = REDES.filter(r => !e.red || r === e.red).map(r => [r, R[r].mejor]).filter(x => x[1] && x[1].vistas != null && (!e.canal || x[1].canal === e.canal)).sort((a, b) => b[1].vistas - a[1].vistas)[0] || [];
      return m ? fila([`<span class="mira">${cara(m.canal)}<svg class="corona" aria-hidden="true"><use href="#corona"/></svg></span>`, en_red(m.vistas, r)]) : '';
    },
    subs() {
      if (/ en YouTube y .* en Facebook\./.test(dijo)) return fila([en_red(D.todo.gente, 'youtube'), en_red(R.facebook.seguidores, 'facebook')]); if (e.antes) return '';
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
  app.dataset.charla = 'piensa'; ser('piensa'); const yo = turno; burbuja(t, true); cabe(); let a = que_quiere(t);
  // su «sí» o su «no» todavía no sale: «cancela», «me equivoqué», «espera» o «todavía no» lo retiran
  const va = pendientes().find(p => p.accion === 'decidir' && L.corre(p, Date.now())); if (va && ['deshacer', 'dejalo', 'no_quizas', 'espera', 'luego'].includes(a.e.que)) { tocado = 0; vuelveAtras('decidir', va.id); duda = null; app.dataset.charla = 'responde'; return pone(yo, 'Está bien, no mandé nada.'); }
  if (!['pedido', 'confirma', 'decidir'].includes(a.via)) {      // lo que pide o decide se guarda ya. Solo un número espera a que llegue el de ahora
    if (ultimo && Date.now() - ultimo.recibido > 10 * L.MIN && red !== 'sin') await Promise.race([pregunta(), espera(4000)]);
    else if (leyendo && DE_NUMEROS.includes(a.e.que)) await Promise.race([leyendo, espera(6000)]);
    await espera(350); if (turno !== yo || !app.dataset.charla) return; a = que_quiere(t);
  }
  const r = ultimo && ultimo.r, antes = duda; if (!['repite', 'calla'].includes(a.via)) deEso(a.via === 'decidir' || DE_LA_IDEA.includes(a.e.que) ? enEso() : null);      // hablaron de otra cosa: un «ok, gracias» ya no es su sí
  duda = null; hablaba = { e: a.e, hora: Date.now() }; app.dataset.charla = 'responde'; pregunta();
  if (a.via === 'pedido') return pide(a.manda, yo);
  if (a.via === 'confirma') { if (antes.boton === 'Deshacer') return deshaz(yo); if (antes.boton === 'Ya pagué') return marca(antes.pago, yo); if (['Oír', 'Sí', 'No'].includes(antes.boton)) return lee_idea(yo); if (antes.boton !== 'Abrir') return pide(antes.manda, yo); duda = antes; yo.dataset.manda = antes.manda; return pone(yo, 'Toca «Abrir».', { boton: 'Abrir' }); }      // otra aplicación solo se abre con un toque
  if (a.via === 'calla') return pone(yo, a.texto, { suena: false });
  if (['deshacer', 'dejalo', 'no_pague'].includes(a.e.que)) {      // se arrepintió de lo último que hizo: un pago marcado, o un pedido que todavía está en su teléfono
    const x = sinSalir().pop(), m = marcado && !(x && x.desde - L.ARREPENTIRSE > marcado.hora) && (a.e.que === 'dejalo' ? yo.previousElementSibling === marcado.t : Date.now() - marcado.hora < 3 * L.MIN) ? marcado : null;
    if (m) return desmarca(m, yo); if (x && a.e.que !== 'no_pague') { retira(x.id); return pone(yo, 'Está bien, no lo mandé.'); }
  }
  if (a.boton === 'Oír' && ['si', 'no', 'si?', 'no?', 'propuesta'].includes(a.e.que)) return lee_idea(yo);      // en vez de mandarlo a tocar «Oír», se le lee
  if (a.via === 'repite') return pone(yo, yo.previousElementSibling?.dataset.texto || 'Todavía no te dije nada.');
  if (a.via === 'decidir') { yo.dataset.decidio = r.propuesta.id; return decide(a.e.que, r.propuesta.id, r.propuesta.frase) ? pone(yo, a.texto, { boton: 'Volver' }) : pone(yo, 'No se guardó.'); }
  if (!a.boton && a.via === 'aqui' && v.si && v.si.hace === 'abrir' && ['necesitas', 'todo', 'saludo', 'razon', 'queja'].includes(a.e.que)) { yo.dataset.abre = 1; return pone(yo, a.texto, { boton: 'Abrir' }); }      // la voz dice «Toca Abrir»: tiene que haber qué tocar
  if (a.boton) { duda = { boton: a.boton, manda: a.manda, pago: a.pago, seguro: a.e.que === 'pague' }; yo.pago = a.pago; }
  if (['si_quizas', 'no_quizas'].includes(a.e.que)) yo.dataset.idea = r.propuesta.id;
  yo.dataset.manda = a.manda || ''; pone(yo, a.texto, { boton: a.boton, muestra: a.via === 'aqui' ? muestra(a.e, a.texto) : '' });
}
function pide(texto, t) {
  if (t.dataset.pedido) return;                                  // ese ya salió
  if (!texto || texto.length < 3) return pone(t, 'Dilo otra vez.');
  if (Charla.esClave(texto)) return pone(t, 'Eso parece una clave. No la mandes por aquí.');
  if (texto.length > Charla.PEDIDO_MAX) { t.dataset.manda = texto; duda = { boton: 'Abrir', manda: texto }; return pone(t, 'Eso es largo. Llévalo a tu chat: va entero.', { boton: 'Abrir' }); }
  const id = L.nuevoId(crypto.getRandomValues(new Uint8Array(4))); t.dataset.pedido = id; t.dataset.sello = '';
  if (!anota({ accion: 'pedir', id, texto }, L.ARREPENTIRSE)) { delete t.dataset.pedido; pone(t, 'No se guardó.'); }
}
/* los pedidos que todavía no salen del teléfono: están en sus cinco segundos, o no hay internet */
const sinSalir = () => pendientes().filter(p => p.accion === 'pedir' && !p.enviado && !p.error && (L.corre(p, Date.now()) || red === 'sin'));
function retira(id) {
  pon('pendientes', pendientes().filter(p => !(p.accion === 'pedir' && p.id === id)));
  for (const t of $$('.turno[data-pedido]', hilo)) if (t.dataset.pedido === id) { delete t.dataset.pedido; delete t.dataset.sello; pone(t, 'Está bien, no lo mandé.', { suena: false }); }
  pinta();
}
function deshaz(t) { const p = (ultimo && ultimo.r.pedidos || []).find(x => x.se_deshace); if (!p) return pone(t, 'No hay nada que deshacer.'); t.dataset.pedido = p.id; t.dataset.sello = ''; deshace(p); }
function toque(que, t) {
  calla(); const id = t.dataset.pedido, p = id && (v.pedidos || []).find(x => x.id === id); duda = null; turno = t;
  if (que === 'No pagué') return t.marcado && desmarca(t.marcado, t);
  if (que === 'Pedirlo') return pide(t.dataset.manda, t);
  if (que === 'Sí' || que === 'No') { const q = ultimo.r.propuesta; if (!q || t.dataset.idea !== q.id) return pone(t, 'Esa ya no espera respuesta.'); t.dataset.decidio = q.id; return decide(que === 'Sí' ? 'si' : 'no', q.id, q.frase) ? pone(t, `${que} a «${q.frase}».`, { boton: 'Volver' }) : pone(t, 'No se guardó.'); }
  if (que === 'Ya pagué') return marca(t.pago, t);
  if (que === 'Oír') return lee_idea(t);
  if (que === 'Volver' && t.dataset.decidio) { if (Date.now() - tocado < 500) return; if (!pendientes().some(x => x.accion === 'decidir' && x.id === t.dataset.decidio && L.corre(x, Date.now()))) return pone(t, 'Eso ya salió.'); vuelveAtras('decidir', t.dataset.decidio); return pone(t, 'Está bien, no mandé nada.'); }
  if (que === 'Volver' && id && pendientes().some(x => x.accion === 'pedir' && x.id === id)) return sinSalir().some(x => x.id === id) ? retira(id) : pone(t, 'Eso ya salió.');
  if (que === 'Volver') return vuelve({ id });
  if (que === 'Deshacer') return id ? deshace({ id }) : deshaz(t);
  if (que === 'Abrir') return t.dataset.abre ? hace(v.si) : p ? conversa(p) : a_su_chat(t.dataset.manda);
}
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
  const sale = pendientes().find(x => x.id === id && x.accion === 'pedir'); if (sale && L.corre(sale, Date.now())) return { ella: red === 'sin' ? 'Sin internet. Lo mando apenas vuelva.' : Charla.comoVa(null, null, red, avisa()).ella, boton: 'Volver', sello: 'sale' };
  if (d && !d.error) return L.corre(d, Date.now()) ? { ella: 'Lo voy a deshacer.', boton: 'Volver', sello: 'deshago' } : { ella: 'Anotado. Lo deshago.', sello: 'deshecho' };
  return Charla.comoVa(p, d || pendientes().find(x => x.id === id), red, avisa());
}
function turno_pedido(id, texto) { const antes = turno; turno = nuevo_turno(true); burbuja(texto || 'Tu pedido', false); turno.dataset.pedido = id; turno = antes; }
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

/* ═════════ el programa: lo que salió hoy y lo que viene ═════════ */
/* su color (el que ya trae cada cara) y su escenario: el juzgado, las tuercas, el cielo */
const TUERCA = (x, y, r, k) => `<g class="rueda"><path fill-rule="evenodd" d="${[0, 1, 2, 3, 4, 5].map(i => `${i ? 'L' : 'M'}${(x + r * Math.cos(i * Math.PI / 3 + .3)).toFixed(1)} ${(y + r * Math.sin(i * Math.PI / 3 + .3)).toFixed(1)}`).join('')}Z M${x + r * k} ${y}a${r * k} ${r * k} 0 1 0 ${-2 * r * k} 0a${r * k} ${r * k} 0 1 0 ${2 * r * k} 0Z"/></g>`;
const FONDO = {
  soplon: ['#eb9a2c', 1, TUERCA(38, 70, 78, .5) + TUERCA(262, 158, 52, .5) + TUERCA(250, 452, 92, .5) + TUERCA(34, 402, 46, .5)],
  llamastro: ['#e58a12', 1.12, `<g class="flota"><circle cx="222" cy="88" r="40"/><ellipse cx="222" cy="88" rx="74" ry="15" fill="none" stroke="currentColor" stroke-width="7" transform="rotate(-20 222 88)"/></g>${[[40, 52, 5], [92, 110, 3.500], [130, 40, 4], [34, 150, 3], [262, 176, 4], [22, 226, 4]].map(([x, y, r], n) => `<circle class="brilla" style="--n:${n}" cx="${x}" cy="${y}" r="${r}"/>`).join('')}<path d="M-10 522V432l70-78 52 56 66-88 74 92 52-40v148Z"/>`],
  tribunal: ['#cfa20d', 1, `<path d="M147 34 270 104H24ZM24 114h246v18H24Z"/>${[40, 94, 176, 230].map(x => `<path d="M${x - 5} 142h34v10h-34ZM${x} 158h24v262h-24ZM${x - 5} 426h34v10h-34Z"/>`).join('')}<path d="M14 446h266v22H14ZM-6 476h306v60H-6Z"/>`],
};
let toma_n = 0, programa = [];
function abre_visor(i, desde) {
  calla(); programa = [...D.salio.slice(-3), ...D.proximos]; if (!programa.length) return;
  // una fila por día y una cara por video: hoy, mañana y pasado, de un vistazo
  const dias = [...new Set(programa.map(x => x.dia))].slice(0, 3); programa = programa.filter(x => dias.includes(x.dia)); if (!programa[i]) i = 0;
  visor.classList.toggle('uno', programa.length === 1); visor.style.setProperty('--mas', [0, 8, 5, .6][dias.length] + 'rem'); visor.style.setProperty('--letra', dias.includes('Miércoles') ? '2rem' : '2.2rem'); visor.style.setProperty('--n', Math.max(3, ...dias.map(d => programa.filter(x => x.dia === d).length)));
  $('.programa').innerHTML = dias.map(d => `<div class="jornada"><b>${d}</b>${programa.map((x, k) => x.dia === d ? `<button data-toma="${k}" aria-label="${C[x.canal].nombre}, ${x.cuando}">${cara(x.canal, x.ya ? VA : '')}<small>${x.hora}</small></button>` : '').join('')}</div>`).join('');
  toma(i); app.dataset.visor = 'quieto';
  if (desde && !quieto) { const a = app.getBoundingClientRect(), r = desde.getBoundingClientRect(), x = r.left - a.left + r.width / 2, y = r.top - a.top + r.height / 2; visor.animate([{ clipPath: `circle(${r.width / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(a.width, a.height)}px at ${x}px ${y}px)` }], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)' }); }
}
function toma(i) {
  calla(); toma_n = i; const x = programa[i], [c, , e] = FONDO[x.canal]; visor.style.setProperty('--c', c); $('.escena').innerHTML = e; $('.grande img').src = C[x.canal].cara; $('.grande img').alt = C[x.canal].nombre;
  $('.lema').innerHTML = x.ya ? `<span class="ya">${ico('check')}</span>Ya salió` : seguro(x.cuando); que_quepa($('.lee-titulo'), x.titulo); $$('.programa button').forEach((b, k) => b.classList.toggle('este', k === i));
}
function cierra() {
  calla(); I('leer').hidden = I('velo').hidden = true;
  if (app.dataset.charla) { if (app.dataset.voz === 'oye') despierto(false); delete app.dataset.voz; oido.cierra(); delete app.dataset.charla; delete app.dataset.largo; ser('nada'); I('escrito').hidden = true; turno = duda = null; pinta(); } else delete app.dataset.visor;
}

/* lo que se abrió se cierra bajándolo con el dedo */
for (const e of [charla, visor]) {
  let y0 = null, dy = 0;
  e.addEventListener('touchstart', t => { y0 = app.dataset.voz === 'oye' || e === charla && hilo.scrollTop > (turno?.offsetTop || 0) + 2 ? null : t.touches[0].clientY; dy = 0; }, { passive: true });
  e.addEventListener('touchmove', t => { if (y0 == null) return; dy = Math.max(0, t.touches[0].clientY - y0); if (dy > 8 && !(e === charla && hilo.children.length > 1)) { e.style.transition = 'none'; e.style.translate = `0 ${dy * .7}px`; e.style.opacity = 1 - dy / 700; } }, { passive: true });
  const fin = () => { e.style.transition = e.style.translate = e.style.opacity = ''; if (dy > 120 && !(e === charla && hilo.children.length > 1)) cierra(); y0 = null; }; e.addEventListener('touchend', fin); e.addEventListener('touchcancel', fin);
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
  for (const p of van) llama(L.mensaje(lee('clave'), p)).then(r => pon('pendientes', L.trasMandar(pendientes(), p, r)));
}
function vuelveAMirar() {
  if (document.hidden) return seVa();
  if (seFue && Date.now() - seFue > 10 * L.MIN && !(duda && duda.manda) && !$('#escrito input').value) { cierra(); cierra(); if (D) { hoja.scrollLeft = ancho; llega(); } }      // lo que quedó abierto es de otro rato y taparía lo de ahora. Lo que dejó a medio dictar no se toca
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
