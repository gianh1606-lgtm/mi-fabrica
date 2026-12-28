// Lo que la aplicación entiende de lo que él dice y lo que contesta ahí mismo, sin inteligencia artificial: palabras, no adivinanzas.
// Si no está segura, no contesta: lo pregunta, o lo manda a la fábrica. Ningún número sale de aquí si no vino del vigilante.
// En el teléfono queda como «Charla»; en las pruebas entra como módulo. PROTOTIPO del 28-12-2026: no está en el repositorio.
'use strict';
const Charla = (() => {
  const SEG = 1000, MIN = 60 * SEG, HORA = 60 * MIN, DIA = 24 * HORA, PALABRAS_MAX = 25, FRESCO = 10 * MIN;
  const NOMBRES = { llamastro: 'Llamastro', soplon: 'Tuerca', tribunal: 'Tribunal' }, REDES = { youtube: 'YouTube', facebook: 'Facebook', tiktok: 'TikTok' };

  // ── Lo dictado llega con tildes o sin ellas, con «¿» o sin él: se compara sin nada de eso ──
  const plano = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  // Lo que dice antes o después de decir lo que quiere. Se quita solo si queda algo
  const MULETILLA = /^(oye|oiga|mira|a ver|bueno|ya|ok|okey|hola|buenas|buenos dias|buenas tardes|buenas noches|porfa|porfavor|por favor|claude|fabrica|eh|este|ahora|entonces|y|pues|o sea|osea|sabes|tambien|ademas|pero|dime|dame|digame|pasame|cuentame|muestrame|ensename|(revisa|fijate|ve|verifica|averigua|checa)(?= (cuant|como|que|cual|cuando|si))|quiero (saber|ver|escuchar|oir|que me (digas|cuentes|muestres))(?! (mas|menos|otr[oa]s?|que))|si (puedes|se puede)|quisiera (saber|ver)(?! (mas|menos|otr[oa]s?))|necesito saber|me gustaria (saber|ver)(?! (mas|menos|otr[oa]s?|las? de))|(me )?(puedes|podrias) (decir|contar|mostrar)(me)?|si me puedes decir) (?=\S)/;
  const COLA = /(?<!^muchas) (porfa|porfavor|por favor|gracias|pues|ya|nomas|no mas|senor|causa|hermano|bro|pe|no)$/;
  function limpia(t) {
    let x = plano(t);
    for (let i = 0; i < 6 && MULETILLA.test(x); i++) x = x.replace(MULETILLA, '').trim();
    for (let i = 0; i < 3 && COLA.test(x); i++) x = x.replace(COLA, '');
    return x;
  }

  const CANAL = [['llamastro', /\b(llama ?astro|llamas ?tro|yama ?astro|la llama)\b/], ['soplon', /\b(tuercas?)\b/], ['tribunal', /\b(tribunal|la jueza|capi|capibara)\b/]];
  const RED = [['youtube', /\b(you ?tube|yutub|yutu|yt)\b/], ['facebook', /\b(face(book)?|feis(buk)?|fb)\b/], ['tiktok', /\b(tik ?tok|tic ?toc|tiktoc|tik toc|tic tok)\b/], ['instagram', /\b(instagram|insta|ig)\b/]];
  const halla = (lista, t) => { const van = lista.filter(([, r]) => r.test(t)); return van.length === 1 ? van[0][0] : null; };

  // ── Un sí o un no de verdad: solo palabras de decir que sí, o solo de decir que no. «Sí, pero más corto» y «no sé» no son ninguna de las dos ──
  const DE_SI = /^(si+|claro|dale|hazlo|ok|okey|okay|apruebalo|aprobado|apruebo|adelante|perfecto|correcto|acuerdo|bien)$/, CON_SI = /^(que|de|esta|lo|a|todo|quiero|por|favor|porfa|pues|ya|gracias|nomas|senor|me|parece)$/;
  const DE_NO = /^(no|nop|nones)$/, CON_NO = /^(mejor|todavia|gracias|por|ahora|dejalo|asi|lo|hagas|apruebo|quiero|nada|favor|porfa|ya|aun)$/;
  const solo = (t, de, con) => { const l = t.split(' '); return l.length <= 6 && l.some(x => de.test(x)) && l.every(x => de.test(x) || con.test(x)); };

  // ── ¿Pregunta o manda? Un pedido va siempre a la fábrica, aunque nombre las vistas o un canal ──
  const INTERROGA = /^(que|cual|cuales|cuant[oa]s?|como|cuando|donde|quien|quienes|por que|a que|de que|en que|para que|para cuant[oa]s?|con que|hay|esta|estan|estas|tengo|tienes|tiene|sigue|siguen|falta|faltan|llegue|puedo|salio|salieron|subio|subieron|algun[oa]?|se (subio|publico|rompio)|me (necesitas|falta|faltan))\b/;
  const QUE_HAGA = /^(que|a que) .*\b(habl|salg|se|teng|hag|cambi|us|dig|pong|muestr|cuent|empiec|termin|dur|sub|baj|publiqu|vay|qued|aparezc|llev|mejor|trabaj|dej|sig|quit|agregu|muev|cierr|abr|repit|mand|avis|respond|contest|prueb|busqu|evit|suen|oig|escuch|entiend|hay|camin|bail|grit|corr|mir|expliqu|ensen|nombr|incluy|comienc|acab|junt|pas|llegu|entr|parezc|pued|vuelv|viaj|compar)(e|a|es|as|en|an)\b/;
  const QUIERE = /^(yo )?(quiero|quisiera|necesito|me gustaria|me encantaria|prefiero|te pido|hay que|tienes que|tienen que|deberias|deberian|deberiamos|no quiero|deja de|dejen de|basta de|ya no|no (hagas|hagan|pongas|pongan|subas|suban|publiques|uses|usen|repitas|repitan|cambies|borres))\b/;
  const PIDE_SUAVE = /^(me )?(puedes|podrias|pueden|podrian) (hacer|cambiar|poner|quitar|agregar|subir|bajar|publicar|programar|arreglar|mejorar|crear|buscar|investigar|probar|corregir|separar|repetir|adelantar|mover)(me|le|les|lo|la)?\b/;
  const CON_PERO = /^(si|no) (pero|mejor|solo que|aunque|y (tambien|ademas))\b/;      // «Sí, pero más corto»: ni sí ni no, es un cambio
  const PEGADO = /\b(cambia|pon|quita|agrega|sube|baja|corrige|arregla|deja|mete|haz|abre|aplica|separa|revisa|investiga|repite)(le|les|lo|la|los|las|me)\b/;
  const ORDENA = /^(haz|hagan|hagamos|pon|pongan|pongamos|cambi(a|en|emos)|quit(a|en|emos)|agreg(a|uen|uemos)|public(a|alo|ala)|program(a|alo|ala)|borr(a|alo|ala)|arregla|revis(a|en)|mejor(a|alo|ala|ame|en|emos)|cre(a|ame|alo|en|emos)|prepar(a|ame|alo)|busc(a|ame|alo)|investiga|mand(a|ame|ale)|apag(a|alo)|prend(e|elo)|prueb(a|en|alo)|repit(e|an)|corrige|aument(a|ale|en)|evit(a|en)|avanz(a|en)|adelant(a|alo)|atras(a|alo)|rehaz(lo)?|elimin(a|alo)|respond(e|eles|an)|contest(a|ales|en)|metan|separa|junt(a|ame)|dejen|sub[ae]n?|baj[ae]n?|abr(e|an)|implement(a|en|emos)|apli(ca|quen|quemos)|incluy(e|an)|recuerda|acuerdate|asegurate|procura|considera|avisa(me)?|usen?|pausa|pausen|vuelve|vuelvan|deja|sigue|sigan|mueve|trabaj(a|en)|habl(a|en))\b/;
  const POR_HACER = /\b(cambiar|poner|quitar|agregar|publicar|programar|borrar|arreglar|mejorar|crear|preparar|investigar|repetir|corregir|aumentar|evitar|adelantar|atrasar|rehacer|eliminar|separar|juntar|incluir)(les?|l[oa]s?|me)?\b/;      // así escribe él: «cambiar de escenario en cada video»
  const EN_MEDIO = /\b(usa|cambia|pon|quita|agrega|haz|sube|baja) (est[eao]s?|es[eao]s?|el|la|los|las|mas|menos|un|una|otr[oa]s?|algo)\b/;
  const ES_REGLA = /\b(tiene que|tienen que|debe|deben|deberian?|jamas|nunca|no mas de|como maximo|como mucho|todos los dias)\b/;      // «los videos jamás pueden quedar en silencio»
  const conTilde = crudo => /^[^\p{L}]*((oye|mira|y|bueno|pues|dime|ya|ahora|claude|entonces|a ver|o sea|quiero saber)[^\p{L}]+)*(qué|cuál|cómo|cuánt|quién|dónde|cuándo)/iu.test(crudo);      // «Qué» con tilde pregunta; «que» sin tilde puede mandar
  function manda(t, crudo) {
    const haga = QUE_HAGA.test(t) && !conTilde(crudo);
    if (haga || QUIERE.test(t) || PIDE_SUAVE.test(t) || CON_PERO.test(t)) return true;
    if (/[¿?]/.test(crudo) || INTERROGA.test(t) || conTilde(crudo)) return false;
    return [PEGADO, ORDENA, POR_HACER, EN_MEDIO, ES_REGLA].some(x => x.test(t));
  }

  // ── Lo que se contesta aquí. En orden: gana la primera que calza ──
  const REGLAS = [
    ['deshacer', /^(deshaz(lo)?|deshacer|olvidalo|cancela(lo)?|cancelar|retiralo|me equivoque)\b/],
    ['al_dia', /^(pon(me|nos)? al (dia|tanto)|actualizame)\b/],
    ['razon', /\b(por que|a que se debe|como (hago|hacemos|puedo|mejoro|hacer|crezco|logro|llego)|(razon|motivo) de|que (puedo|podemos) hacer|que hago para|que (esta|anda) (fallando|pasando)|crecer)\b|^(porque|como asi)\b/],
    ['pagos', /(?<!\bme (?:van|va|empiezan|empieza) a )\bpagar\b|\b(debo pagar|mis pagos|(proximo|que) pagos?|cuota|vence)\b/],
    ['gasto', /\b(gast(o|a|as|amos|ando)|cuanto (pago|pagas|cuestan?)|cuestan?|pagando|suscripciones|cobros?|(me|nos) (cobran?|van a cobrar)|gastado|recarga|factura)\b/],
    ['mejor', /\b(mejor|mas (visto|vista|vistas)|va ganando|va adelante|ganador)\b/],
    ['monetizar', /\b(monetiz\w*|cobrar|me (pagan|pagaran|van a pagar|pague|paga|(empieza|empiezan) a pagar)|ganar|ganando|ganancias?|ingresos|plata|dinero|socios|requisitos?|para (llegar a )?(los |las )?(quinientos|500|mil|1000))\b/],
    ['subs', /\b(suscrit\w*|suscrib\w*|suscriptor\w*|seguidor\w*|subs|me (siguen?|sigue)|siguiendo)\b/],
    ['vistas', /\b(vistas?|(me|lo|los) (vio|vieron|ven|ve)|vieron|(estan?|andan?) viendo|cuanta gente|visualizacion\w*|reproduccion\w*|views|alcance)\b/],
    ['listos', /\b(cuantos videos|videos? (listos?|guardados?|por delante)|(hay|quedan|tenemos|tienes) videos|listos|para cuantos dias)\b/],
    ['haciendo', /\b(haciendo|que haces|en que (estas|andas|vas|van)|trabajando|filmando|armando|descansando|ocupad[oa]|terminaste|acabaste|(acabe|acabes|termine|termines) (el|ese|con))\b/],
    ['pedidos', /\b((mi|mis) pedidos?|lo que (te )?(pedi|dije|encargue)|ya lo hiciste|ya hiciste lo)\b/],
    ['salio', /\b(salio|salieron|publicado|subido|se publico|publicaron|publicaste|subiste|subieron|se subio)\b/],
    ['proximo', /\b(proximo|siguiente|que (video )?(sigue|sale|viene|toca)|cual (sigue|sale|viene|toca)|cuando (sale|toca|viene)|a que hora|video de (hoy|manana)|(sale|toca) (hoy|manana)|para manana|programado|(se va|van|vas) a (subir|publicar)|publicas|publican|se publica|cuando (suben|publican|cuelgan)|hay (un )?video|sale despues|de que (es|va|trata))\b/],
    ['propuesta', /\b(propuestas?|que propones|que apruebo|aprobar|aprobacion|(tienes|hay) .*ideas?)\b/],
    ['necesitas', /\b((me )?necesitas|hago algo|(tengo|tenga|deba|debo) que hacer|deba hacer|debo hacer|falta algo|algo pendiente|problemas?|algo (malo|mal)|errores|error|fallas?|rompio|roto|malogr\w*|paso algo|que falta)\b/],
    ['todo', /\b(como (te |les |le )?(va|van|vamos|estamos|estas|esta|estan|anda|andan|andamos)( todo| la fabrica| los canales)?|que tal|que hay de|resumen|novedad(es)?|todo (va )?(bien|en orden)|informe|que hay de nuevo|como te fue|que (ha )?(pasado|paso|hubo))\b/],
    ['gracias', /^(muchas )?gracias\b/], ['saludo', /^(hola|buenas|buenos dias|buenas tardes|buenas noches|que tal)$/],
    ['ayuda', /\b(ayuda|que (puedes|sabes) hacer|que te (puedo|pregunto|digo|pido)|que es esto|para que sirve(s)?|como funciona(s)?)\b/],
  ];
  const RELLENO = /\b(el|la|los|las|de|del|y|cia|compania|salvaje|con|en|canal|mi|a|que|hay|pasa|pasando|algo|funcionando|bien|esta|anda|va|le)\b/g;      // si solo nombra un canal o una red, quiere saber cómo va
  const DE_ANTES = /\b(ayer|semana|mes|total|en todo|hasta ahora|desde que|historico)\b/;

  /** {que, canal, red, antes}. «que»: una de REGLAS, «si», «no», «pedido», «canal», «red», «instagram», «vacio» o «duda». */
  function entiende(texto) {
    const crudo = String(texto || ''), t = limpia(crudo), corto = plano(crudo), e = { canal: halla(CANAL, t), red: halla(RED, t), antes: DE_ANTES.test(t), dicho: t }, es = que => ({ que, ...e });
    if (corto.length < 2) return es('vacio');
    if (solo(corto, DE_SI, CON_SI) && !/^(todo bien|bien)$/.test(corto)) return es('si');
    if (solo(corto, DE_NO, CON_NO) || /^(nada|dejalo asi|nada dejalo asi)$/.test(corto)) return es('no');
    if (/^(repitelo|repite|otra vez|dilo otra vez|que dijiste|como dijiste|no te (oi|escuche|entendi))$/.test(corto)) return es('repite');
    if (/^(callate|calla|silencio|para|ya para|shh+)$/.test(corto)) return es('calla');
    if (REGLAS[0][1].test(t)) return es('deshacer');
    if (REGLAS[1][1].test(t)) return es('todo');
    if (manda(t, crudo)) return es('pedido');
    if (e.red === 'instagram') return es('instagram');
    const r = REGLAS.slice(2).find(([, x]) => x.test(t)), nombra = lista => !lista.reduce((x, [, y]) => x.replace(y, ''), t).replace(RELLENO, '').trim();
    if (r && r[0] === 'todo' && (e.canal || e.red)) return es(e.canal ? 'canal' : 'red');
    return es(r ? r[0] : e.canal && nombra(CANAL) ? 'canal' : e.red && nombra(RED) ? 'red' : 'duda');
  }

  // ── Decirlo corto ──
  const cuantas = t => String(t).split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length;
  /** Frases enteras hasta 25 palabras; si la primera ya no cabe, se corta en una coma o en una palabra. */
  function corta(t, tope = PALABRAS_MAX) {
    const fs = String(t || '').match(/(?:[^.!?]|[.](?=\d))+[.!?…]*/g) || []; let r = '';
    for (const f of fs) { if (cuantas(r + f) > tope) break; r += f; }
    if (r.trim()) return r.trim();
    const p = String(t || '').trim().split(/\s+/).slice(0, tope).join(' '), c = p.lastIndexOf(',');
    return (c > p.length / 2 ? p.slice(0, c) : p) + '…';
  }
  const titulo = t => { const p = String(t || '').replace(/[\p{Extended_Pictographic}\u200D\uFE0F]/gu, '').trim().split(/\s+/); return `«${p.slice(0, 8).join(' ')}${p.length > 8 ? '…' : ''}»`; };
  const junta = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`;
  const hay = n => typeof n === 'number' && Number.isFinite(n);
  function numero(n) {
    if (n < 10000) return String(n);
    if (n < 999.5e3) return `${Math.round(n / 1000)} mil`;
    const m = n / 1e6, e = Math.ceil(m); return e - m < e * .03 && e !== m ? `casi ${e} ${e === 1 ? 'millón' : 'millones'}` : `${String(Math.floor(m * 10) / 10).replace('.', ',')} ${m < 1.05 ? 'millón' : 'millones'}`;
  }

  // ── La hora de Lima, dicha como la dice él ──
  const NUMS = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'], SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const dia = ms => Math.floor((ms - 5 * HORA) / DIA), lima = ms => new Date(ms - 5 * HORA);
  const aLas = ms => { const l = lima(ms), h = l.getUTCHours() % 12, m = l.getUTCMinutes(); return `a la${h === 1 ? '' : 's'} ${NUMS[h]}${m === 0 ? '' : m === 15 ? ' y cuarto' : m === 30 ? ' y media' : ` y ${m}`}`; };
  const queDia = (ms, ahora) => { const d = dia(ms) - dia(ahora); return d === 0 ? 'hoy' : d === 1 ? 'mañana' : d === -1 ? 'ayer' : `el ${SEMANA[lima(ms).getUTCDay()]}`; };
  const mayus = t => t.replace(/^\p{L}/u, x => x.toUpperCase());

  // ── De dónde sale cada número. Si el estado cambia de forma, se cambia solo aquí ──
  function lee(r, ahora) {
    const canales = (r.meta && r.meta.canales || []).filter(c => NOMBRES[c.canal]), redes = r.redes || {}, deHoy = dia(Date.parse(r.hora)) === dia(ahora);
    const salidas = (r.salidas || (r.proximo ? [{ ...r.proximo, titulo: r.proximo.titulo || null, salio: null }] : [])).filter(s => NOMBRES[s.canal] && !Number.isNaN(Date.parse(s.hora))).map(s => ({ ...s, ms: Date.parse(s.hora) })).sort((a, b) => a.ms - b.ms);
    const de = (red, canal) => { const x = redes[red]; if (!x || !deHoy) return null; const y = canal ? (x.canales || []).find(c => c.canal === canal) : x; return y && hay(y.hoy) ? y.hoy : null; };
    const delCanal = canal => { const l = ['youtube', 'facebook'].map(k => de(k, canal)).filter(hay); return l.length ? l.reduce((a, b) => a + b, 0) : null; };
    return { canales, salidas, de, delCanal, vistas: deHoy && hay(r.vistas) ? r.vistas : null, subs: deHoy && hay(r.subs) ? r.subs : null, vienen: salidas.filter(s => s.ms > ahora), hoy: salidas.filter(s => dia(s.ms) === dia(ahora)) };
  }

  const NO_TENGO = 'Eso no lo tengo aquí.', CLAVE = /\b(sk[-_]\w|AIza\w|gh[pos]_\w)|\b(?:\d[ -]?){13,19}\b/;
  // TikTok tarda en dar lo de hoy: mientras tanto, el total de los últimos treinta días, dicho así
  const TREINTA = (r, e) => { const l = e.red === 'tiktok' && r.redes && r.redes.tiktok ? r.redes.tiktok.canales.filter(c => hay(c.vistas) && (!e.canal || c.canal === e.canal)) : []; return l.length ? `${numero(l.reduce((t, c) => t + c.vistas, 0))} vistas en TikTok en treinta días${e.canal ? `, en ${NOMBRES[e.canal]}` : ''}. Las de hoy no llegan todavía.` : null; };
  const RESPONDE = {
    vistas(r, d, e) {
      if (e.antes) return hay(d.vistas) ? `Aquí solo tengo las de hoy: ${numero(d.vistas)}.` : null;
      if (e.red) { const n = d.de(e.red, e.canal), m = TREINTA(r, e); return !hay(n) && m ? m : hay(n) ? `${numero(n)} hoy en ${REDES[e.red]}${e.canal ? `, en ${NOMBRES[e.canal]}` : ''}.` : `${REDES[e.red]} todavía no me da las de hoy.`; }
      if (e.canal) { const n = d.delCanal(e.canal); return hay(n) ? `${numero(n)} hoy en ${NOMBRES[e.canal]}.` : hay(d.vistas) ? `Por canal no lo tengo. Entre los tres, ${numero(d.vistas)} hoy.` : null; }
      if (!hay(d.vistas)) return 'Todavía no tengo las vistas de hoy.';
      const partes = ['youtube', 'facebook'].map(k => [k, d.de(k)]).filter(x => hay(x[1])).sort((a, b) => b[1] - a[1]);
      return partes.length ? `${numero(d.vistas)} hoy: ${junta(partes.map(([k, n]) => `${numero(n)} en ${REDES[k]}`))}.` : `${numero(d.vistas)} hoy, entre YouTube y Facebook.`;
    },
    subs(r, d, e) {
      const suyo = d.canales.filter(c => !e.canal || c.canal === e.canal), mas = !e.canal && hay(d.subs) ? d.subs > 0 ? ` Hoy, ${d.subs} más.` : d.subs < 0 ? ` Hoy, ${-d.subs} menos.` : ' Hoy, ninguno nuevo.' : '';
      if (!suyo.length) return null;
      if (e.canal) { const f = r.meta.pide_subs - suyo[0].subs; return `${numero(suyo[0].subs)} en ${NOMBRES[e.canal]}.${f > 0 ? ` Faltan ${numero(f)} para los ${r.meta.pide_subs}.` : ''}`; }
      return `${junta(suyo.map(c => `${numero(c.subs)} en ${NOMBRES[c.canal]}`))}.${mas}`;
    },
    proximo(r, d, e, ahora) {
      const s = d.vienen.find(x => !e.canal || x.canal === e.canal);
      if (!s) return e.canal ? `No veo ninguno de ${NOMBRES[e.canal]} por salir.` : 'No hay ninguno por salir.';
      return `${mayus(queDia(s.ms, ahora))} ${aLas(s.ms)}, en ${NOMBRES[s.canal]}${s.titulo ? `: ${titulo(s.titulo)}` : ''}.`;
    },
    salio(r, d, e, ahora) {
      if (!r.salidas) return null;
      if (e.canal) {
        const s = d.hoy.find(x => x.canal === e.canal);
        return !s ? `Hoy no hay video de ${NOMBRES[e.canal]}.` : s.salio === true ? `Sí, salió ${aLas(s.ms)}.` : s.ms > ahora ? `Todavía no. Sale ${aLas(s.ms)}.` : `Tocaba ${aLas(s.ms)}. Falta comprobar que salió.`;
      }
      const ya = d.hoy.filter(s => s.salio === true), falta = d.hoy.filter(s => s.ms > ahora), duda = d.hoy.filter(s => s.ms <= ahora && s.salio !== true);
      return [ya.length ? `Hoy ${ya.length === 1 ? 'salió' : 'salieron'} ${junta(ya.map(s => NOMBRES[s.canal]))}.` : 'Hoy todavía no sale ninguno.', falta.length ? `Falta ${junta(falta.map(s => `${NOMBRES[s.canal]}, ${aLas(s.ms)}`))}.` : '', duda.length ? `Falta comprobar ${junta(duda.map(s => NOMBRES[s.canal]))}.` : ''].filter(Boolean).join(' ');
    },
    monetizar(r, d, e) {
      const c = d.canales.find(x => x.canal === e.canal) || (e.canal ? null : d.canales[0]); if (!c) return null;
      const subs = Math.max(0, r.meta.pide_subs - c.subs), vistas = hay(r.meta.pide_vistas) && hay(c.vistas90) ? Math.max(0, r.meta.pide_vistas - c.vistas90) : null;
      if (!subs && vistas === 0) return `${NOMBRES[c.canal]} ya llega. Hay que pedirlo en YouTube.`;
      const faltan = [subs ? `${numero(subs)} suscriptores` : '', vistas ? `${numero(vistas)} de vistas en noventa días` : ''].filter(Boolean);
      return `${c.peldano < 2 ? 'Falta mucho. ' : ''}A ${NOMBRES[c.canal]}${e.canal ? '' : ', el primero,'} le faltan ${junta(faltan)}.`;
    },
    listos(r, d, e) {
      const l = r.listos; if (!l) return null;
      if (e.canal) return hay(l[e.canal]) ? `${NOMBRES[e.canal]} tiene ${l[e.canal] || 'cero'} por delante.` : null;
      const van = Object.keys(NOMBRES).map(c => [c, +l[c] || 0]), t = van.reduce((a, x) => a + x[1], 0);
      return `${t} por delante: ${junta(van.map(([c, n]) => `${n} de ${NOMBRES[c]}`))}.`;
    },
    haciendo(r, d, e, ahora) {
      if (r.trabaja === undefined) return null;
      const w = r.trabaja, ms = w && Date.parse(w.desde), desde = ms ? `, desde ${aLas(ms).slice(2)}` : '';
      return !w ? 'Nada ahora. La próxima tanda empieza sola.' : w.quien === 'comunidad' ? 'Contesto los comentarios.' : w.quien === 'estudio' ? 'Busco temas nuevos.' : w.quien === 'repaso' ? 'Reviso cómo fue la semana.' : `${w.canal ? `Un video de ${NOMBRES[w.canal]}` : 'Un video'}${desde}.`;
    },
    necesitas(r, d) { return r.color === 'bad' || r.color === 'mute' ? corta(r.oir) : r.propuesta ? `Solo tu sí o tu no: «${r.propuesta.frase}».` : r.color === 'fix' ? `De ti, nada. ${corta(r.oir, 20)}` : 'Nada. Todo va solo.'; },
    propuesta(r) { return r.propuesta ? `«${r.propuesta.frase}». Óyela y dime sí o no.` : 'Ahora no hay nada que aprobar.'; },
    canal(r, d, e, ahora) {
      const c = d.canales.find(x => x.canal === e.canal), n = d.delCanal(e.canal), s = d.vienen.find(x => x.canal === e.canal); if (!c) return null;
      return `${NOMBRES[e.canal]}: ${numero(c.subs)} suscriptores${hay(n) ? ` y ${numero(n)} vistas hoy` : ''}. ${s ? `El próximo, ${queDia(s.ms, ahora)} ${aLas(s.ms)}.` : 'Sin video por salir.'}`;
    },
    red(r, d, e) {
      const n = d.de(e.red); if (!hay(n)) return TREINTA(r, e) || `${REDES[e.red]} todavía no me da las vistas de hoy.`;
      const l = Object.keys(NOMBRES).map(c => [c, d.de(e.red, c)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
      return `${REDES[e.red]}: ${numero(n)} hoy${l.length ? `. Va primero ${NOMBRES[l[0][0]]}, con ${numero(l[0][1])}` : ''}.`;
    },
    todo(r, d, e, ahora) {
      if (r.color !== 'ok' && r.color !== 'idea') return corta(`${r.frase}. ${r.oir}`);
      const s = d.vienen[0]; return ['Todo bien.', hay(d.vistas) ? `Van ${numero(d.vistas)} vistas hoy.` : '', s ? `El próximo, ${queDia(s.ms, ahora)} ${aLas(s.ms)}, en ${NOMBRES[s.canal]}.` : ''].filter(Boolean).join(' ');
    },
    pedidos(r) {
      const p = (r.pedidos || [])[0]; if (!p) return 'No me has pedido nada todavía.';
      return corta(`${titulo(p.texto)}: ${['anotado', 'espera'].includes(p.estado) ? ESPERA[p.va] || 'anotado.' : p.estado === 'haciendo' ? 'lo estoy haciendo.' : p.dicho}`);
    },
    instagram: () => 'En Instagram no publicamos. Tus redes son YouTube, Facebook y TikTok.',
    gracias: () => 'De nada.', saludo: (r, d, e, ahora) => RESPONDE.todo(r, d, e, ahora), ayuda: () => 'Pregúntame por vistas, suscriptores o videos. O pídeme un cambio.',
    mejor(r, d, e) {
      const l = Object.keys(REDES).filter(k => !e.red || k === e.red).map(k => [k, (r.redes || {})[k] && r.redes[k].mejor]).filter(x => x[1] && hay(x[1].vistas) && (!e.canal || x[1].canal === e.canal)).sort((a, b) => b[1].vistas - a[1].vistas)[0];
      return l ? `${titulo(l[1].titulo)}, de ${NOMBRES[l[1].canal]}: ${numero(l[1].vistas)} vistas en ${REDES[l[0]]}.` : null;
    },
    pagos(r, d, e, ahora) {
      if (!r.pagos) return null;
      const f = x => Date.parse(x.dia + 'T12:00:00-05:00'), l = r.pagos.filter(x => dia(f(x)) >= dia(ahora)).sort((a, b) => f(a) - f(b)), p = l.find(x => e.dicho.replace(/ /g, '').includes(plano(x.que).replace(/ /g, ''))) || l[0];
      if (!p) return 'No hay pagos por hacer.';
      const n = dia(f(p)) - dia(ahora); return `${p.que}: ${p.monto}, ${n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`}.`;
    },
    gasto: () => null,
  };

  // ── Lo que ve mientras la fábrica trabaja en lo suyo. «va» lo dice el vigilante ──
  const ESPERA = { ya: 'Lo estoy viendo. Te aviso.', turno: 'Estoy con un video. Apenas acabe lo veo, y te aviso.', fila: 'Estoy con otro pedido. Este sigue.', prueba: 'Estoy probando un cambio. Después sigue este.', manana: 'Hoy ya van dos. Este lo hago mañana.', cupo: 'Queda poco cupo. Lo hago cuando se renueve.', videos: 'Primero junto videos. Después lo hago.', tanda: 'Lo hace la próxima tanda.', apagado: 'Eso lo vemos en Claude.' };

  /**
   * Qué se hace con lo que dijo: {via, texto, boton, manda, e}. «via»: «aqui» (ya está contestado), «pedido» (se manda ya), «decidir» (sí o no a lo que está
   * abierto), «averigua» (no lo sabe el teléfono: con un toque se le pregunta a la fábrica) o «duda» (no se entendió: con un toque se manda igual). Sin ese
   * toque no sale nada: cada pedido abre una sesión en la nube y gasta cupo. «manda»: el texto que viaja.
   * `d`: {r: el estado del vigilante, recibido, oida: la propuesta que ya oyó o leyó, espera: el botón que ofrece el último mensaje, si es una pregunta}.
   * Con «espera», un «sí» contesta esa pregunta («confirma») y no la propuesta: vale siempre para lo último que se le preguntó.
   */
  function atiende(texto, d, ahora) {
    const e = entiende(texto), r = d && d.r, abierta = r && r.propuesta, de = (via, t, boton = null) => ({ via, texto: t && corta(t), boton, manda: ['pedido', 'averigua', 'duda'].includes(via) ? String(texto).trim().replace(/\s+/g, ' ') : null, e });
    if (CLAVE.test(texto)) return de('aqui', 'Eso parece una clave. No la mandes por aquí.');
    if (e.que === 'repite' || e.que === 'calla') return de(e.que, null);
    if (d && d.espera && (e.que === 'si' || e.que === 'no')) return e.que === 'si' ? de('confirma', null) : de('aqui', 'Está bien, lo dejo.');
    if (e.que === 'vacio') return de('duda', 'No te oí. Dilo otra vez.');
    if (e.que === 'si' || e.que === 'no') {
      if (!abierta) return de('aqui', 'Ahora no hay nada que aprobar.');
      return d.oida === abierta.id ? de('decidir', `${e.que === 'si' ? 'Sí' : 'No'} a «${abierta.frase}».`, 'Volver') : de('aqui', `Primero óyela: «${abierta.frase}».`, 'Oír');
    }
    if (e.que === 'pedido') { const x = de('pedido', null); return abierta && CON_PERO.test(plano(texto)) ? { ...x, manda: `Sobre la propuesta «${abierta.frase}»: ${x.manda}` } : x; }      // «Sí, pero más corto»: la propuesta sigue abierta y viaja el cambio
    if (e.que === 'deshacer') { const p = ((r && r.pedidos) || []).find(x => x.se_deshace); return p ? de('aqui', `¿Deshago ${titulo(p.texto)}?`, 'Deshacer') : de('aqui', 'No hay nada que deshacer.'); }
    if (e.que === 'razon') return de('averigua', 'Eso hay que pensarlo. ¿Lo averiguo?', 'Averiguar');
    if (e.que === 'duda') return de('duda', '¿Se lo pido a la fábrica?', 'Pedirlo');
    if (!r) return de('aqui', 'Todavía no tengo datos. Dame un segundo.');
    const dicho = RESPONDE[e.que](r, lee(r, ahora), e, ahora);
    if (!dicho) return de('averigua', `${NO_TENGO} ¿Lo averiguo?`, 'Averiguar');
    // Sin internet se dice de cuándo es el dato, nunca como si fuera de ahora. Lo que no trae ningún dato («no tengo», «nada») no lleva fecha
    const viejo = ahora - d.recibido > FRESCO && !['instagram', 'gracias', 'ayuda'].includes(e.que) && !/^(Todavía no|No |Ahora no|Nada|Aquí)/.test(dicho), ms = Date.parse(r.hora), cuando = queDia(ms, ahora);
    const dato = viejo ? ` Dato ${cuando === 'hoy' ? `de ${aLas(ms).slice(2)}` : cuando === 'ayer' ? 'de ayer' : `d${cuando}`}.` : '';
    return { ...de('aqui', dicho, e.que === 'propuesta' && r.propuesta ? 'Oír' : null), texto: corta(dicho, PALABRAS_MAX - cuantas(dato)) + dato };
  }

  // ── El hilo: lo que él dijo y lo que se le contestó, lo de aquí y lo de la fábrica juntos ──
  const HILO_MAX = 20, HILO_DIAS = 7;
  /** Cómo se ve un pedido en este momento: {ella, piensa, boton, sello}. «sello» cambia cuando cambia la respuesta: con eso se sabe si ya la leyó. */
  function comoVa(p, pendiente, red) {
    const dice = (ella, k) => ({ ella, piensa: false, boton: null, sello: `${ella}`, ...k });
    if (pendiente && pendiente.error) return dice(corta(pendiente.error), { boton: 'Abrir' });
    if (pendiente && !pendiente.enviado) return red === 'sin' ? dice('Sin internet. Lo mando apenas vuelva.') : dice(null, { piensa: true, sello: 'mandando' });
    if (!p || p.estado === 'anotado' || p.estado === 'espera') { const va = (p && p.va) || (pendiente && pendiente.va); return dice(ESPERA[va] || 'Anotado. Te aviso.', { boton: va === 'apagado' ? 'Abrir' : null }); }
    if (p.estado === 'haciendo') return dice('Lo estoy haciendo.', { piensa: true });
    if (p.estado === 'deshecho') return dice('Listo, quedó como antes.');
    return dice(corta(p.dicho), { boton: p.estado === 'conversar' || p.estado === 'no_pudo' ? 'Abrir' : p.se_deshace ? 'Deshacer' : null });
  }
  /**
   * `guardado`: lo que recuerda el teléfono, [{id, yo, ella, boton, hora, leido}]. Los pedidos («p-…») se cuentan con lo último que diga el vigilante, y los
   * que el teléfono no recuerda (lo volvió a unir, o nacieron de un «sí») entran por su hora. Lo último va al final, como en cualquier chat.
   */
  function hilo(guardado, r, pendientes, red, ahora) {
    const suyos = (r && r.pedidos) || [], sabe = new Set(guardado.map(x => x.id));
    const nuevos = suyos.filter(p => !sabe.has(p.id) && p.creado).map(p => ({ id: p.id, yo: p.tipo === 'si' ? `Sí: ${p.texto}` : p.texto, hora: Date.parse(p.creado), leido: null }));
    return [...guardado, ...nuevos].filter(x => ahora - x.hora < HILO_DIAS * DIA).sort((a, b) => a.hora - b.hora).slice(-HILO_MAX).map(x => {
      if (!/^p-/.test(x.id)) return { ...x, piensa: false, nueva: x.leido !== x.ella };
      const p = suyos.find(y => y.id === x.id), pend = pendientes.find(y => y.id === x.id && y.accion === 'pedir');
      if (!p && !pend && x.ella) return { ...x, piensa: false, nueva: x.leido !== x.ella };      // el vigilante ya no lo nombra: queda lo último que dijo
      const v = comoVa(p, pend, red); return { ...x, ...v, nueva: x.leido !== v.sello };
    });
  }

  // ── Cada cuánto pregunta mientras espera, en milésimas. Solo con la pantalla a la vista ──
  function cadaCuanto(p, ahora) {
    const paso = ahora - p.desde;
    if (p.estado === 'mandando') return paso < 15 * SEG ? 4 * SEG : paso < 2 * MIN ? 15 * SEG : MIN;      // todavía no llegó: Google a veces tropieza, y él está mirando los puntos
    if (p.estado !== 'haciendo' && p.va !== 'ya') return paso < 10 * MIN ? MIN : 5 * MIN;      // espera turno, o es para mañana: no hay apuro
    return paso < 3 * MIN ? 10 * SEG : paso < 10 * MIN ? 20 * SEG : paso < HORA ? MIN : 5 * MIN;
  }

  return { ESPERA, HILO_MAX, NOMBRES, PALABRAS_MAX, REDES, aLas, atiende, cadaCuanto, comoVa, corta, cuantas, entiende, hilo, lee, limpia, numero, plano, titulo };
})();
if (typeof module !== 'undefined') module.exports = Charla;
