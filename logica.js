// Lo que piensa la aplicación, sin tocar la pantalla. En el teléfono queda como «Logica»; en las pruebas entra como módulo.
'use strict';
const Logica = (() => {
  const MIN = 60000, HORA = 60 * MIN, DIA = 24 * HORA;
  const TOPE_DATOS = 8 * HORA, TOPE_MIRADA = 90 * MIN, ARREPENTIRSE = 5000;
  const ES_VIDEO = /^(soplon|llamastro|tribunal)-\d{8}-\d{6}$/, RESERVAS = ['filmar', 'voces', 'revisar', 'pensar'];
  const CANALES = ['llamastro', 'soplon', 'tribunal'], COLORES = ['ok', 'fix', 'bad', 'idea', 'mute'];

  // ── La hora de Lima: siempre cinco horas menos, esté donde esté el teléfono ──
  const SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DICHAS = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'];
  const lima = ms => new Date(ms - 5 * HORA);
  const dia = ms => Math.floor((ms - 5 * HORA) / DIA);
  const manana = ahora => (dia(ahora) + 1) * DIA + 5 * HORA;
  function queDia(ms, ahora) {
    const d = dia(ms) - dia(ahora);
    return d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : d === -1 ? 'Ayer' : SEMANA[lima(ms).getUTCDay()];
  }
  function cuando(hora, ahora) {
    const ms = Date.parse(hora);
    if (Number.isNaN(ms)) return '–';
    const l = lima(ms);
    return `${queDia(ms, ahora)} ${l.getUTCHours() % 12 || 12}:${String(l.getUTCMinutes()).padStart(2, '0')}`;
  }
  function horaDicha(hora, ahora) {
    const ms = Date.parse(hora);
    if (Number.isNaN(ms)) return 'hace rato';
    const l = lima(ms), h = l.getUTCHours(), m = l.getUTCMinutes(), d = dia(ahora) - dia(ms) > 6 ? `el ${l.getUTCDate()} de ${MESES[l.getUTCMonth()]}` : queDia(ms, ahora).toLowerCase();
    return `${SEMANA.some(s => s.toLowerCase() === d) ? 'el ' + d : d} a la${h % 12 === 1 ? '' : 's'} ${DICHAS[h % 12]}${m ? ' y ' + m : ''} de la ${h < 6 ? 'madrugada' : h < 12 ? 'mañana' : h < 19 ? 'tarde' : 'noche'}`;
  }
  const numero = n => typeof n !== 'number' || !Number.isFinite(n) ? '–' : n < 10000 ? String(n) : n < 1e6 ? Math.floor(n / 1000) + ' mil' : (Math.floor(n / 1e5) / 10 + 'M').replace('.', ',');

  // ── Unir: la dirección y los seis números, juntos o por separado, con espacios o renglones de más ──
  const flojo = s => [...s].map(c => c.replace(/[./]/, '\\$&')).join('\\s*');
  const DIRECCION = new RegExp(flojo('https://script.google.com/macros/s/') + '([\\w\\-\\s]+?)' + flojo('/exec'), 'i');
  const direccionBuena = u => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u || '');
  function saca(pegado) {
    const t = String(pegado || '').replace(/[\u200b-\u200d\u2060\ufeff]/g, ''), m = DIRECCION.exec(t);
    const resto = (m ? t.replace(m[0], '\n') : t).replace(/https?:\S+/gi, '\n');
    const seis = lista => (lista || []).map(x => x.replace(/\D/g, '')).filter(x => x.length === 6).pop();
    return { url: m ? `https://script.google.com/macros/s/${m[1].replace(/\s/g, '')}/exec` : null, pin: seis(resto.match(/\d+/g)) || seis(resto.match(/\d(?:[\s-]*\d)*/g)) || null };
  }

  // ── Lo que contesta el vigilante ──
  function lee(bien, texto) {
    if (!bien) return { ok: false, que: 'fallo' };
    if (!texto.trim()) return { ok: false, que: 'sin_clave' };
    try {
      const r = JSON.parse(texto);
      return r && typeof r.ok === 'boolean' ? r : { ok: false, que: 'fallo' };
    } catch (e) { return { ok: false, que: 'fallo' }; }
  }
  // Del estado queda solo lo que tiene buena forma. Uno que no se puede pintar no sirve: guardarlo dejaría la pantalla en blanco cada vez que abra
  const objetos = x => (Array.isArray(x) ? x : []).filter(o => o && typeof o === 'object'), letras = x => typeof x === 'string' ? x : '', objeto = x => x && typeof x === 'object' && !Array.isArray(x) ? x : null;
  // Lo que el Panel nuevo agrega: redes, salidas, pagos, listos y en qué trabaja. Si no llega, no se inventa
  const entero = x => typeof x === 'number' && Number.isFinite(x) ? Math.round(x) : null, corto = (x, n) => letras(x).trim().slice(0, n), fechaBuena = x => typeof x === 'string' && !Number.isNaN(Date.parse(x)) ? x : null;
  function limpiaRed(x) {
    // los ceros de antes de su primera vista son días que todavía no se contaban: no es que no hubo, es que no se sabe
    const m = objeto(x.mejor), crudos = (Array.isArray(x.dias) ? x.dias : []).slice(-14).map(entero), n = crudos.length, primera = crudos.findIndex(d => d > 0), sin = i => crudos[i] === 0 && (primera < 0 || i < primera), dias = crudos.map((d, i) => sin(i) ? null : d);
    // cada canal va por su lado: sus días, lo que ganó hoy y su video con más vistas. El Panel de antes no los mandaba: entonces van en null
    const suyos = d => { const l = (Array.isArray(d) ? d : []).slice(-14).map(entero); return !l.length ? null : [...Array(14 - l.length).fill(null), ...l].map((n, i) => n === 0 && (dias[i - 14 + dias.length] ?? null) === null ? null : n); }, suMejor = y => objeto(y) && corto(y.titulo, 120) ? { titulo: corto(y.titulo, 120), vistas: entero(y.vistas) } : null;
    // cuánta gente nueva trae: esta semana, la de antes, y en los últimos días que se saben
    const suGente = y => objeto(y) ? { semana: entero(y.semana), antes: entero(y.antes), mes: Array.isArray(y.mes) && entero(y.mes[0]) !== null && entero(y.mes[1]) > 0 ? [entero(y.mes[0]), entero(y.mes[1])] : null } : null;
    return { hoy: sin(n - 1) ? null : entero(x.hoy), ayer: sin(n - 2) ? null : entero(x.ayer), seg: entero(x.seg), seg_hoy: entero(x.seg_hoy), dias: [...Array(14 - dias.length).fill(null), ...dias],
      canales: objetos(x.canales).filter((c, i, t) => CANALES.includes(c.canal) && t.findIndex(o => o.canal === c.canal) === i).map(c => ({ canal: c.canal, hoy: sin(n - 1) ? null : entero(c.hoy), seg: entero(c.seg), vistas: entero(c.vistas), ...('seg_hoy' in c && { seg_hoy: entero(c.seg_hoy) }), ...('dias' in c && { dias: suyos(c.dias) }), ...('mejor' in c && { mejor: suMejor(c.mejor) }), ...('gente' in c && { gente: suGente(c.gente) }) })),
      ultimos: objetos(x.ultimos).filter(u => CANALES.includes(u.canal) && corto(u.titulo, 120) && fechaBuena(u.salio)).slice(0, 8).map(u => ({ canal: u.canal, titulo: corto(u.titulo, 120), vistas: entero(u.vistas), hoy: entero(u.hoy), salio: u.salio })),
      mejor: m && CANALES.includes(m.canal) && corto(m.titulo, 120) ? { canal: m.canal, titulo: corto(m.titulo, 120), vistas: entero(m.vistas) } : null, hora: fechaBuena(x.hora), falta: ['permiso', 'espera'].includes(x.falta) ? x.falta : null };
  }
  // El Panel da por salido todo lo que el robot no nombra. Si en la misma respuesta dice que ese no está, o que el robot no contesta, no se sabe que salió: va sin visto
  const loNiega = (r, s) => r.color === 'bad' && letras(r.oir).split(' Además: ').some(t => /^El robot que publica /.test(t) || !!letras(s.titulo) && t.includes(`«${s.titulo}»`) && /(está|trabado|quedó) en YouTube/.test(t));
  // En Facebook y en TikTok: «si» (salió), «va» (está por salir), «no» (no salió) o null, que todavía no se sabe. El Panel de antes no lo decía: entonces ni se nombra
  const enOtras = s => Object.fromEntries(['facebook', 'tiktok'].filter(k => k in s).map(k => [k, ['si', 'va', 'no'].includes(s[k]) ? s[k] : null]));
  function nuevos(r) {
    const n = {}, redes = objeto(r.redes), listos = objeto(r.listos), t = objeto(r.trabaja);
    if ('redes' in r) n.redes = redes && Object.fromEntries(['youtube', 'facebook', 'tiktok'].filter(k => objeto(redes[k])).map(k => [k, limpiaRed(redes[k])]));
    if ('salidas' in r) n.salidas = Array.isArray(r.salidas) ? objetos(r.salidas).filter(s => CANALES.includes(s.canal) && fechaBuena(s.hora)).slice(0, 30).map(s => ({ ...(ES_VIDEO.test(s.video) && { video: s.video, v: /^[0-9a-f]{8}$/.test(s.v) ? s.v : '' }), canal: s.canal, hora: s.hora, titulo: corto(s.titulo, 120), salio: s.salio === true && !loNiega(r, s), ...enOtras(s) })) : null;
    if ('pagos' in r) n.pagos = objetos(r.pagos).filter(p => corto(p.que, 24) && /^\d{4}-\d\d-\d\d$/.test(letras(p.dia)) && fechaBuena(p.dia)).slice(0, 12).map(p => ({ que: corto(p.que, 24), monto: typeof p.monto === 'number' ? String(p.monto) : corto(p.monto, 16), dia: p.dia, nota: corto(p.nota, 120) }));
    if ('pagados' in r) n.pagados = Array.isArray(r.pagados) ? r.pagados.filter(x => typeof x === 'string').slice(0, 40) : null;
    if ('listos' in r) n.listos = listos && Object.fromEntries(CANALES.map(c => [c, entero(listos[c])]));
    // lo del 2-01-2027: en qué tema va cada canal, cuánto queda de lo que se gasta haciendo videos, y las metas para festejar. El Panel de antes no lo mandaba
    const temas = objeto(r.temas), tema = x => corto(x, 120) || null;
    if ('temas' in r) n.temas = temas && Object.fromEntries(CANALES.map(c => { const x = objeto(temas[c]) || {}; return [c, { haciendo: tema(x.haciendo), cambio: x.cambio === true, sigue: tema(x.sigue) }]; }));
    if ('reservas' in r) n.reservas = Array.isArray(r.reservas) ? objetos(r.reservas).filter((x, i, l) => RESERVAS.includes(x.que) && l.findIndex(y => y.que === x.que) === i).map(x => ({ que: x.que, queda: typeof x.queda === 'number' && x.queda >= 0 && x.queda <= 1 ? x.queda : null, llena: fechaBuena(x.llena) })) : null;
    if ('festejos' in r) n.festejos = objetos(r.festejos).filter(x => CANALES.includes(x.canal) && ['youtube', 'facebook'].includes(x.red) && entero(x.meta) > 0 && fechaBuena(x.hora)).slice(0, 6).map(x => ({ canal: x.canal, red: x.red, meta: entero(x.meta), sigue: entero(x.sigue) > entero(x.meta) ? entero(x.sigue) : null, hora: x.hora }));
    if ('trabaja' in r) n.trabaja = t && { video: corto(t.video, 80), desde: fechaBuena(t.desde), canal: CANALES.includes(t.canal) ? t.canal : null, quien: corto(t.quien, 20) };
    return n;
  }
  function limpio(r) {
    if (!objeto(r) || !letras(r.frase).trim() || !letras(r.oir).trim()) return null;
    const meta = objeto(r.meta), proximo = objeto(r.proximo), p = objeto(r.propuesta), n = { ...r, ...nuevos(r) };
    return { ...n, vistas: suman(n), mirada: objeto(r.mirada), enlace: letras(r.enlace), proyecto: letras(r.proyecto), proximo: proximo && { ...proximo, oir: letras(proximo.oir) },
      meta: meta && { canales: objetos(meta.canales).map(c => ({ ...c, subs: entero(c.subs), vistas90: entero(c.vistas90), peldano: entero(c.peldano) })), pide_subs: meta.pide_subs > 0 ? +meta.pide_subs : 500, oir: letras(meta.oir) },
      avisos: /^[0-9a-f]{12}$/.test(letras(r.avisos)) ? r.avisos : null, avisa: r.avisa === true, propuesta: p && letras(p.id) && letras(p.frase) && letras(p.oir) ? p : null, pedidos: objetos(r.pedidos).filter(x => letras(x.id)).map(x => ({ ...x, texto: letras(x.texto), dicho: letras(x.dicho), ...('video' in x && { video: ES_VIDEO.test(x.video) ? x.video : null }) })) };
  }
  // ── La semana, el camino a cobrar y hasta qué día hay videos (2-01-2027). Lo que no se sabe va en null, nunca en cero ──
  const REDES = ['youtube', 'facebook', 'tiktok'], sumar = l => { const x = l.filter(n => typeof n === 'number'); return x.length ? x.reduce((a, b) => a + b, 0) : null; };
  /**
   * Los últimos siete días de un canal, con el de hoy. `dias`: catorce, del más viejo al de hoy, cada uno {youtube, facebook, tiktok, suma} o null. `gente`: {youtube, facebook}, cada una {semana}.
   * «cambio» es cuántas veces la semana de antes, y solo con las redes que se saben enteras en las dos: comparar otra cosa sería engañarlo.
   */
  function semana(dias, gente = {}) {
    const siete = dias.slice(-7), antes = dias.slice(-14, -7), de = (l, r) => sumar(l.map(d => d && d[r])), por = Object.fromEntries(REDES.map(r => [r, de(siete, r)]));
    const firmes = antes.length === 7 ? REDES.filter(r => [...antes, ...siete].every(d => d && typeof d[r] === 'number')) : [], a = sumar(firmes.map(r => de(antes, r))), b = sumar(firmes.map(r => de(siete, r)));
    const top = siete.reduce((m, d, i) => d && d.suma > 0 && (m === null || d.suma > siete[m].suma) ? i : m, null), nueva = r => gente[r] && typeof gente[r].semana === 'number' ? gente[r].semana : null;
    return { total: sumar(REDES.map(r => por[r])), por, mejor: top === null ? null : { hace: 6 - top, suma: siete[top].suma }, cambio: a > 0 ? b / a : null, nuevos: { youtube: nueva('youtube'), facebook: nueva('facebook') } };
  }

  /* Lo que pide cada red para pagar, comprobado en sus páginas oficiales el 2-01-2027. YouTube: primero los aportes del público y después los anuncios (20 millones desde el 1-02-2027).
     Facebook: las estrellas; por los reels paga solo con invitación, y la página tiene que tener treinta días. TikTok no paga por vistas en el Perú */
  const YOUTUBE_PIDE = [{ gente: 500, vistas: 3e6, da: 'Aportes del público' }, { gente: 1000, vistas: 20e6, da: 'Anuncios' }], FACEBOOK_PIDE = 500, FACEBOOK_30 = '2027-01-21';
  const MESES_ = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
  /** Cuándo llega a este paso: null si todavía no se puede saber, {quieto} si no está creciendo, {lejos} si faltan más de tres años, {dia, dicho} si se puede decir: «agosto» o, si falta más de un año, «2028». `mes`: [cuántos ganó, en cuántos días]. */
  function llega(van, pide, mes, ahora) {
    if (typeof van !== 'number' || van >= pide || !mes || mes[1] < 5) return null;
    if (mes[0] <= 0) return { quieto: true };
    const dias = Math.ceil((pide - van) / (mes[0] / mes[1])); if (dias > 1095) return { lejos: true };
    const dia = new Date(ahora + dias * DIA - 5 * HORA).toISOString().slice(0, 10), [a, m] = dia.split('-'); return { dia, dicho: dias < 330 ? `${MESES_[m - 1]}${a === new Date(ahora - 5 * HORA).toISOString().slice(0, 4) ? '' : ` de ${a}`}` : a };      // a más de un año, el mes sería adivinar
  }
  /** El camino a cobrar de un canal, red por red. `x`: {subs, vistas90, sigue (en Facebook), ritmo: {youtube, facebook}} */
  function cobrar(x, ahora) {
    const n = y => typeof y === 'number' ? y : null, subs = n(x.subs), vistas = n(x.vistas90), sigue = n(x.sigue), paso = subs !== null && vistas !== null && subs >= 500 && vistas >= 3e6 ? 1 : 0, pide = YOUTUBE_PIDE[paso], r = x.ritmo || {};
    return {
      facebook: { van: sigue, pide: FACEBOOK_PIDE, falta: sigue === null ? null : Math.max(0, FACEBOOK_PIDE - sigue), llega: llega(sigue, FACEBOOK_PIDE, r.facebook, ahora), da: 'Estrellas', reels: ahora < Date.parse(FACEBOOK_30 + 'T00:00:00-05:00') ? FACEBOOK_30 : null },
      youtube: { paso: paso + 1, van: subs, pide: pide.gente, falta: subs === null ? null : Math.max(0, pide.gente - subs), llega: llega(subs, pide.gente, r.youtube, ahora), vistas, pide_vistas: pide.vistas, da: pide.da },
      tiktok: { paga: false },
    };
  }

  /** Hasta qué día tiene video cada canal, sin huecos: {canal: {dias: siete, desde hoy, con verdadero donde hay; hasta: cuántos días desde hoy, o null}}. Si el de hoy no está, se cuenta desde mañana. */
  function asegurados(salidas, ahora) {
    return Object.fromEntries(CANALES.map(c => {
      const hay = new Set((salidas || []).filter(s => s.canal === c).map(s => dia(Date.parse(s.hora)) - dia(ahora))), desde = hay.has(0) ? 0 : 1; let i = desde; while (hay.has(i)) i++;
      return [c, { dias: [...Array(7)].map((_, n) => hay.has(n)), hasta: i > desde ? i - 1 : null }];
    }));
  }

  const SITIOS = ['tiktok.com', 'facebook.com', 'youtube.com', 'claude.ai', 'elevenlabs.io', 'github.com'];
  function enlaceBueno(e) {
    try {
      const u = new URL(e);
      return u.protocol === 'https:' && !u.username && !u.port && SITIOS.some(s => u.hostname === s || u.hostname.endsWith('.' + s)) ? u.href : null;
    } catch (x) { return null; }
  }

  // ── Los avisos que llegan al teléfono ──
  // Se ofrecen si nunca contestó y no dijo «Ahora no» hace poco. Un «Ahora no» que está en el futuro es de un reloj que se corrigió: no cuenta
  const ofreceAvisos = (permiso, dijoLuego, ahora) => permiso === 'default' && !(ahora >= dijoLuego && ahora - dijoLuego < 3 * DIA);
  const REPITE = 'Toca Activar otra vez. Si sigue igual, toca Ahora no: lo intento solo la próxima vez que abras.';
  const pantalla = (frase, oir, mas) => ({ color: 'idea', dibujo: 'campana', frase, oir, activa: null, sale: 'Ahora no', ...mas });
  // «activa» es lo que dice el botón grande, si hay; «sale», el que lleva a la pantalla principal
  const AVISOS = {
    ofrece: pantalla('Activa los avisos', 'Falta un toque para que te lleguen los avisos. Toca Activar y, cuando tu teléfono pregunte, toca Permitir.', { activa: 'Activar' }),
    espera: pantalla('Activa los avisos', 'Si tu teléfono pregunta, toca Permitir. Lo demás lo hago yo.', { activa: 'Un momento', ocupada: true }),
    listo: pantalla('Avisos activados', 'Listo. Te acabo de mandar uno de prueba.', { color: 'ok', dibujo: 'ok', sale: 'Seguir' }),
    sin_prueba: pantalla('Falta comprobar', 'Ya diste permiso, pero el aviso de prueba no salió. Si el próximo tampoco sale, te llega al correo.', { color: 'fix', sale: 'Seguir' }),
    negado: pantalla('Avisos apagados', 'Tu teléfono no me deja mandarte avisos. Para prenderlos, abre Ajustes, entra a Notificaciones, busca Mi fábrica y permite las notificaciones. Cuando vuelvas a abrirme, lo demás lo hago yo.', { color: 'mute' }),
    sin_internet: pantalla('Sin internet', 'Ya diste permiso, pero tu teléfono no tiene internet. Cuando vuelva, toca Activar. Si ya no ves el botón, lo hago yo solo.', { color: 'mute', dibujo: 'mute', activa: 'Activar' }),
    no_contesta: pantalla('No me contestan', `Ya diste permiso, pero el vigilante no me contestó. ${REPITE}`, { color: 'bad', dibujo: 'bad', activa: 'Activar' }),
    no_sabe: pantalla('Todavía no puedo', 'Ya diste permiso, pero el vigilante todavía no puede mandarte avisos. Toca Ahora no. Cuando pueda, los activo solo.', { color: 'mute', dibujo: 'reloj' }),
    no_pudo: pantalla('No se pudo', `Ya diste permiso, pero algo no terminó bien. ${REPITE}`, { color: 'bad', dibujo: 'bad', activa: 'Activar' }),
  };
  // En qué quedó «Activar» con el permiso ya dado. Un vigilante que no conoce esto contesta vacío, igual que a una clave mala: si de verdad es la clave, lo dice el estado
  const comoQuedo = (r, hayInternet) => r.ok ? r.llego ? 'listo' : 'sin_prueba' : !hayInternet ? 'sin_internet' : r.que === 'red' ? 'no_contesta' : r.que === 'sin_clave' || r.que === 'negado' ? 'no_sabe' : 'no_pudo';
  // Las llaves viajan en base64 de direcciones, sin los «=» del final
  const a64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const de64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

  // ── Leer en voz alta ──
  // El iPhone corta lo muy largo y a veces ni avisa: va por frases, y ninguna pasa del tope
  function frases(texto, tope = 180) {
    const salida = [];
    for (let f of String(texto || '').match(/(?:[^.!?:\n]|[.:](?=\d))+[.!?:]*/g) || []) {
      f = f.trim();
      while (f.length > tope) {
        const trozo = f.slice(0, tope), corte = Math.max(trozo.lastIndexOf(', ') + 1, trozo.lastIndexOf('; ') + 1) || trozo.lastIndexOf(' ');
        salida.push(f.slice(0, corte > 0 ? corte : tope).trim());
        f = f.slice(corte > 0 ? corte : tope).trim();
      }
      if (/[\p{L}\p{N}]/u.test(f)) salida.push(f);
    }
    return salida;
  }
  const IDIOMAS = ['es-pe', 'es-mx', 'es-us', 'es-es'];
  function mejorVoz(voces) {
    const nota = v => {
      const l = v.lang.replace('_', '-').toLowerCase(), i = IDIOMAS.indexOf(l), n = `${v.voiceURI} ${v.name}`.toLowerCase();
      const calidad = /premium/.test(n) ? 0 : /enhanced|mejorada/.test(n) ? 1 : /super-compact/.test(n) ? 3 : 2;
      return (/eloquence/.test(n) ? 1000 : 0) + (i < 0 ? IDIOMAS.length : i) * 10 + calidad;      // las «eloquence» suenan a robot: solo si no hay otra
    };
    return [...voces || []].filter(v => /^es\b/i.test((v.lang || '').replace('_', '-'))).sort((a, b) => nota(a) - nota(b))[0] || null;
  }

  // ── Lo que falta mandar: se guarda antes de mandarse y siempre con el mismo número, para que salga una sola vez ──
  const nuevoId = azar => 'p-' + [...azar].slice(0, 4).map(b => b.toString(16).padStart(2, '0')).join('');
  // Todavía puede arrepentirse. Una hora más lejana que eso es de un reloj que se corrigió: no se espera
  const corre = (p, ahora) => p.desde > ahora && p.desde - ahora <= ARREPENTIRSE;
  const porMandar = (pendientes, ahora) => pendientes.filter(p => !p.enviado && !p.error && !corre(p, ahora));
  const mensaje = (clave, p) => p.accion === 'pague' ? { clave, accion: 'pague', que: p.que, dia: p.dia, pagado: p.pagado } : p.accion === 'pedir' ? { clave, accion: 'pedir', id: p.id, texto: p.texto, ...(p.video && { video: p.video }) } : p.accion === 'decidir' ? { clave, accion: 'decidir', id: p.id, dice: p.dice } : { clave, accion: 'deshacer', id: p.id };
  const mismo = (a, b) => a.accion === b.accion && a.id === b.id;
  const agrega = (pendientes, p) => pendientes.some(x => mismo(x, p)) ? pendientes : [...pendientes, p];
  // Un «no insistas» no se pierde: lo que dictó queda a la vista, para conversarlo
  function trasMandar(pendientes, p, r) {
    if (r.ok) return pendientes.map(x => mismo(x, p) ? { ...x, enviado: true } : x);
    if (r.que === 'parar' && r.error) return pendientes.map(x => mismo(x, p) ? { ...x, espera: r.error } : x);      // «hoy no»: sigue guardado y se intenta otra vez, pero él oye por qué
    if (r.que !== 'negado') return pendientes;
    return pendientes.map(x => mismo(x, p) ? { ...x, error: r.error || 'No se pudo.' } : x);
  }
  // Con noticias frescas se olvida lo que el vigilante ya refleja. A las 24 horas se olvida igual, para que pueda volver a tocar
  function trasEstado(pendientes, r, ahora) {
    return pendientes.filter(p => {
      if (!p.enviado) return !p.error || ahora - p.desde < 7 * DIA;
      if (p.accion === 'pedir' || ahora - p.desde > DIA) return false;
      if (p.accion === 'decidir') return !!r.propuesta && r.propuesta.id === p.id;
      return (r.pedidos || []).some(x => x.id === p.id && x.se_deshace);
    });
  }

  // ── Sus pedidos ──
  const DICE = { anotado: 'Anotado', espera: 'Anotado', haciendo: 'Lo estoy haciendo', hecho: 'Hecho', tanda: 'Lo hace la próxima tanda', conversar: 'Esto lo conversamos', no_pudo: 'Esto lo conversamos', deshecho: 'Deshecho' };
  const DIBUJO = { anotado: 'reloj', espera: 'reloj', haciendo: 'fix', hecho: 'ok', tanda: 'ok', conversar: 'charla', no_pudo: 'charla', deshecho: 'vuelve' };
  // «vistos»: los que ya abrió para conversar, que dejan de ir primero
  function pedidos(r, pendientes, ahora, vistos) {
    const hecho = (p, estado, dicho, mas) => ({ id: p.id, texto: p.texto || '', frase: DICE[estado], dibujo: DIBUJO[estado], oir: `${p.texto ? `Pediste: ${p.texto.replace(/[.\s]+$/, '')}. ` : ''}${dicho || DICE[estado]}`, boton: null, ...mas });
    const mios = pendientes.filter(p => p.accion === 'pedir' || p.accion === 'decidir' && p.error).reverse().map(p => p.error ? hecho(p, 'conversar', p.error, { boton: 'Abrir' }) : hecho(p, 'anotado', p.enviado ? 'Anotado.' : 'Lo tengo guardado en tu teléfono. Sale cuando me contesten, con la aplicación abierta.'));
    const suyos = (r && r.pedidos || []).filter(p => DICE[p.estado] && !mios.some(m => m.id === p.id)).map(p => {
      const d = pendientes.find(x => x.accion === 'deshacer' && x.id === p.id);
      if (d && d.error) return hecho(p, 'conversar', d.error, { boton: 'Abrir' });
      if (d) return corre(d, ahora) ? hecho(p, p.estado, p.dicho, { boton: 'Volver' }) : hecho(p, 'anotado', 'Anotado. Lo voy a deshacer.');
      return hecho(p, p.estado, p.dicho, { boton: DICE[p.estado] === DICE.conversar ? 'Abrir' : p.se_deshace ? 'Deshacer' : null });
    });
    const todos = [...mios, ...suyos], falta = p => p.frase === DICE.conversar && !vistos.includes(p.id);
    return [...todos.filter(falta), ...todos.filter(p => !falta(p))];
  }

  // ── Qué se pinta ──
  // Cuánto tiempo tienen los datos: lo que ya tenían al llegar más lo que pasó en el reloj del teléfono desde entonces
  function edades({ r, recibido }, ahora) {
    const paso = ahora - recibido, de = hora => Date.parse(r.hora) - Date.parse(hora) + paso, sana = x => paso < -MIN || Number.isNaN(x) ? Infinity : x;
    return { datos: sana(de(r.datos_de)), mirada: sana(de(r.mirada && r.mirada.hora)) };
  }
  // Nunca verde con datos viejos. «primera»: acaba de abrir y todavía no le contestan. No se acusa a nadie, pero tampoco se repite un «Todo bien» de hace
  // rato: si abrió porque le llegó un aviso, sería mentira. Tampoco si lleva un cuarto de hora preguntando y nadie le contesta
  function porQueGris({ ultimo, ahora, red, primera }) {
    if (red === 'sin') return 'Sin internet';
    if (!ultimo) return primera ? 'Un momento' : 'Sin vigilante';
    const e = edades(ultimo, ahora);
    if (e.mirada < TOPE_MIRADA && e.datos < TOPE_DATOS) return ultimo.r.color !== 'ok' || ahora - ultimo.recibido <= 5 * MIN ? null : primera ? 'Un momento' : red === 'vigilante' && ahora - ultimo.recibido > 15 * MIN ? 'Sin vigilante' : null;
    return primera ? 'Un momento' : e.mirada >= TOPE_MIRADA ? 'Sin vigilante' : 'Sin noticias';
  }
  function oirGris(frase, r, ahora) {
    const van = r && (r.salidas || (r.proximo ? [r.proximo] : [])), igual = !van ? '' : van.some(s => Date.parse(s.hora) > ahora) ? 'Los videos que ya estaban listos salen igual. ' : 'Ya no veo ningún video por salir. ';      // no se le tranquiliza con videos que no hay
    if (frase === 'Un momento') return 'Estoy preguntando cómo va todo. Dame un segundo.';
    if (frase === 'Sin noticias') return r && r.frase === frase ? r.oir : `Hace más de ocho horas que la fábrica no da señales. ${igual}Prefiero decirte esto antes que un todo bien que no sea verdad.`;
    const antes = r ? `Lo último que supe, ${horaDicha(r.hora, ahora)}, fue ${dia(Date.parse(r.hora)) === dia(ahora) ? `esto. ${r.oir}` : `esto: ${r.frase}.`}` : 'Todavía no tengo nada guardado.';      // el «hoy sale» de ayer ya no es hoy
    return (frase === 'Sin internet' ? 'Tu teléfono no tiene internet. ' : `El vigilante no contesta. ${r && r.frase === 'Sin noticias' ? '' : igual}Si mañana sigue así, dilo en tu chat de la fábrica. `) + antes;
  }
  // Dos respuestas pueden cruzarse en el camino: la que salió antes de leer las redes no tapa los números que ya se ven, solo trae lo demás
  const DE_LAS_REDES = ['redes', 'vistas', 'subs', 'meta'], horaRed = (r, k) => r && r.redes && r.redes[k] && r.redes[k].hora ? Date.parse(r.redes[k].hora) : NaN;
  const masVieja = (a, b) => ['youtube', 'facebook'].some(k => horaRed(a, k) < horaRed(b, k)), losDe = r => Object.fromEntries(DE_LAS_REDES.map(k => [k, r[k]]));
  const conFrescos = (nuevo, antes) => masVieja(nuevo, antes) ? { ...nuevo, ...losDe(antes) } : nuevo;
  // De la que leyó las redes se toman solo los números: mientras viajaba, él pudo contestar una idea o mandar un pedido
  const conNumeros = (antes, leido) => masVieja(leido, antes) || dia(Date.parse(leido.hora)) !== dia(Date.parse(antes.hora)) ? antes : { ...antes, ...losDe(leido) };
  // Las de hoy: lo que suman las páginas, para que siempre cuadre con ellas. Lo que TikTok contó ayer es de ayer, y sin YouTube ni Facebook no hay suma
  function suman(r) {
    const x = r.redes, de = k => x[k] && x[k].hoy !== null && (k !== 'tiktok' || !!x[k].hora && dia(Date.parse(x[k].hora)) === dia(Date.parse(r.hora))) ? [x[k].hoy] : [], yf = x ? ['youtube', 'facebook'].flatMap(de) : [];
    return !x ? entero(r.vistas) : yf.length ? [...yf, ...de('tiktok')].reduce((a, b) => a + b, 0) : null;
  }
  // Con la aplicación abierta, un número de más de cuatro minutos se pide otra vez: el Panel solo lee las redes cada dos horas
  const FRESCO = 4 * MIN, tocaLeer = (r, ahora) => ['youtube', 'facebook'].some(k => ahora - horaRed(r, k) > FRESCO);
  // Con lo que se oye adentro: dos problemas pueden llevar la misma frase, y «Después» no debe tapar al segundo
  const avisoDe = r => `${r.frase}|${r.enlace || ''}|${r.oir}`;
  function vista(e) {
    const { ultimo, pendientes = [], despues = null, ahora, oida = null } = e, r = ultimo ? ultimo.r : null, gris = porQueGris(e);
    const deHoy = r && dia(Date.parse(r.hora)) === dia(ahora), sigue = r && r.proximo && Date.parse(r.proximo.hora) > ahora - 30 * MIN && CANALES.includes(r.proximo.canal);
    const canales = (r && r.meta && r.meta.canales || []).filter(c => CANALES.includes(c.canal)), pide = r && r.meta && r.meta.pide_subs || 500;
    const v = {
      color: 'mute', dibujo: 'mute', hora: '', no: null, si: null, propuesta: null,
      vistas: deHoy ? numero(r.vistas) : '–', subs: deHoy ? numero(r.subs) : '–',
      meta: canales.map(c => ({ canal: c.canal, subs: c.subs, pide, parte: Math.max(0, Math.min(100, 100 * c.subs / pide)) || 0, peldano: Math.max(0, Math.min(5, Math.floor(c.peldano) || 0)) })),
      oirMeta: r && r.meta && r.meta.oir || 'Todavía no tengo los números de tus canales.',
      proximo: sigue ? { canal: r.proximo.canal, frase: cuando(r.proximo.hora, ahora), oir: r.proximo.oir } : r && !r.proximo && !gris ? { canal: null, frase: 'Sin video', oir: 'No hay ningún video programado.' } : { canal: null, frase: '–', oir: 'Todavía no sé cuál es el próximo video.' },
      pedidos: pedidos(r, pendientes, ahora, despues && despues.vistos || []),
    };
    // Mientras puede arrepentirse nada le quita «Volver» de abajo del dedo: ni otro color ni quedarse sin internet
    const dijo = pendientes.find(p => p.accion === 'decidir' && corre(p, ahora));
    if (dijo) {
      const si = dijo.dice === 'si', volver = { texto: 'Volver', hace: 'volver' }, elegido = { texto: si ? 'Sí' : 'No', hace: null, corre: true };
      return { ...v, color: 'idea', dibujo: 'idea', propuesta: dijo.id, frase: `Dijiste que ${si ? 'sí' : 'no'}`, oir: `Dijiste que ${si ? 'sí' : 'no'}. Si te arrepientes, toca Volver.`, no: si ? volver : elegido, si: si ? elegido : volver };
    }
    if (gris) return { ...v, frase: gris, oir: oirGris(gris, r, ahora), dibujo: gris === 'Un momento' ? 'espera' : gris === 'Sin vigilante' ? 'ojo' : 'mute', hora: r ? cuando(r.hora, ahora) : '' };
    Object.assign(v, { color: COLORES.includes(r.color) ? r.color : 'mute', frase: r.frase, oir: r.oir });
    v.dibujo = v.color === 'mute' && r.frase === 'Sin vigilante' ? 'ojo' : v.color;
    if (v.color === 'bad') {
      const abre = enlaceBueno(r.enlace) || enlaceBueno(r.proyecto);
      v.si = abre ? { texto: 'Abrir', hace: 'abrir', enlace: abre } : null;
      if (despues && despues.aviso === avisoDe(r) && ahora < despues.hasta) Object.assign(v, { color: 'luego', dibujo: 'reloj', frase: 'Queda para mañana' });
      else v.no = { texto: 'Después', hace: 'despues' };
    }
    const p = v.color === 'idea' && r.propuesta;
    if (p) {
      const dicho = pendientes.find(x => x.accion === 'decidir' && x.id === p.id);
      Object.assign(v, { propuesta: p.id, frase: p.frase, oir: p.oir });
      if (dicho && dicho.error) Object.assign(v, { frase: DICE.conversar, dibujo: 'charla', oir: dicho.error });
      else if (dicho) Object.assign(v, { frase: 'Anotado', dibujo: 'ok', oir: `Anotado. Dijiste que ${dicho.dice === 'si' ? 'sí' : 'no'}.` });
      else if (!(Date.parse(p.vence) <= ahora)) Object.assign(v, { no: { texto: 'No', hace: 'no', apagado: oida !== p.id }, si: { texto: 'Sí', hace: 'si', apagado: oida !== p.id } });
    }
    return v;
  }

  return { ARREPENTIRSE, AVISOS, CANALES, DIA, HORA, MIN, a64, agrega, asegurados, avisoDe, cobrar, comoQuedo, conFrescos, conNumeros, corre, cuando, de64, dia, direccionBuena, edades, enlaceBueno, frases, horaDicha, lee, limpio, manana, mejorVoz, mensaje, nuevoId, numero, ofreceAvisos, pedidos, porMandar, saca, semana, tocaLeer, trasEstado, trasMandar, vista };
})();
if (typeof module !== 'undefined') module.exports = Logica;
