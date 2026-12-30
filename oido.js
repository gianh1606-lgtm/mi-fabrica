// El oído de la aplicación: él habla y sus palabras se van escribiendo. Usa el reconocimiento de voz del propio iPhone: gratis, sin claves y sin librerías.
// En el teléfono queda como «Oido»; en las pruebas entra como módulo.
//
// Del iOS 27.0 al 27.3 el micrófono queda sordo desde la segunda vez (WebKit 326 069; el arreglo entró el 14-12-2026 y todavía no llega a ningún iPhone):
// al soltarlo se apaga la sesión de audio, iOS para la captura y WebKit cree que sigue andando. Oye silencio, sin avisar, unos 45 segundos. Contra eso:
//   1. El latido: un sonido que no se oye mantiene viva la sesión mientras la hoja está abierta, y así nada se apaga entre una vez y otra.
//   2. La voz: si ya quedó sordo, se abre el micrófono, el teléfono habla (eso interrumpe la captura y la limpia) y apenas termina se abre otra vez.
//   3. El teclado: si ni así oye, se dice, y queda su micrófono de siempre, que no falla.
'use strict';
const Oido = (() => {
  const g = globalThis, SEG = 1000, SORDERA = 45 * SEG, DESCANSO = 60 * SEG, PASO = 250;
  // Cuánto se espera: a que abra, a que él conteste el permiso, a la primera palabra (la primera vez y las demás), a que siga tras una pausa, y en total
  const TOPES = { abrir: 8 * SEG, permiso: 60 * SEG, primera: 10 * SEG, despues: 6 * SEG, pausa: 3.5 * SEG, largo: 90 * SEG };
  const ahora = () => Date.now(), limpio = t => String(t || '').replace(/\s+/g, ' ').trim(), une = (a, b) => limpio(a + ' ' + b);
  const letras = t => limpio(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

  // El iPhone corrige lo que va escribiendo, y a veces tras una pausa empieza de cero y se olvida de lo anterior sin avisar. ¿Es la misma frase, o ya es otra?
  function misma(antes, nueva, hueco) {
    const a = letras(antes), b = letras(nueva), corta = Math.min(a.length, b.length);
    let i = 0, j = 0;
    while (i < corta && a[i] === b[i]) i++;
    while (j < corta - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    if (!corta) return true;
    if (a.length > 7 && b.length < a.length / 2) return i >= b.length * .8;      // se encogió mucho: solo es la misma si es su comienzo
    return i + j >= corta / 2 || hueco < 800;
  }

  // Los nombres que el iPhone no conoce y escribe a su manera
  const NOMBRES = [[/\b(?:ll|y)a\s?ma\s?a?s\s?tros?\b|\b(?:ll|y|j)ama\s?(?:a\s)?[cm]?a?e?s?\s?tros?\b/gi, 'Llamastro'], [/\b(?:tuercas?|puercas?|tuertas?|turcas?)\s+y\s+(?:[cs][ií]a\b\.?|compa[nñ][ií]a)/gi, 'Tuerca'], [/\bti[ck]k?\s?to[ck]k?\b/gi, 'TikTok'], [/\btribunal\s+salv\w+/gi, 'Tribunal'], [/\bcapi\b/gi, 'Capi']];
  const nombres = t => NOMBRES.reduce((s, [como, es]) => s.replace(como, es), t);

  // «Sí», «dale pues», «no, mejor no»: con una propuesta esperando, lo dicho puede ser la respuesta. Algo más largo, o que diga las dos cosas, es un pedido
  const SI = /^(si|sip|dale|claro|apruebo|aprobado|acepto|hazlo|adelante|ok|okey|okay)$/, NO = /^(no|nop|rechazo|rechazado|cancela|cancelalo)$/, BIEN = /^(ya|bien|listo|perfecto|acuerdo)$/, RELLENO = /^(por|favor|porfa|pues|esta|de|gracias|mejor|que|digo|le)$/;
  function siONo(t) {
    const p = limpio(t).toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').split(' ').filter(Boolean), no = p.some(x => NO.test(x)), si = p.some(x => SI.test(x) || !no && BIEN.test(x));
    if (p.length > 5 || si === no || !p.every(x => [SI, NO, BIEN, RELLENO].some(r => r.test(x)))) return null;
    return si ? 'si' : 'no';
  }

  const deApple = (ua, toques) => /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && toques > 1;
  // El iOS dice un número congelado; el que vale es el de «Version», que va con él
  function fallado(ua, toques) {
    const v = /Version\/(\d+)\.(\d+)/.exec(ua);
    return deApple(ua, toques) && !!v && +v[1] === 27 && +v[2] < 4;
  }

  // estados: nada · abriendo · permiso · escuchando · listo · silencio · sordo · sin_permiso · no_hay · error
  function crea(op = {}) {
    const o = { idiomas: ['es-MX', 'es-419', 'es-US', 'es-ES'], corrige: nombres, voz: () => null, alCambiar() {}, pausa: () => topes.pausa, cabe: Infinity, latido: true, ...op }, topes = { ...TOPES, ...op.topes };
    const nav = g.navigator || {}, ua = nav.userAgent || '', toques = nav.maxTouchPoints || 0, iphone = deApple(ua, toques), Reco = () => g.webkitSpeechRecognition || g.SpeechRecognition;
    let enfermo = fallado(ua, toques), estado = 'nada', motivo = null, antes = '', actual = null, reloj = null, idioma = 0, curas = 0, permiso = false;
    let riesgo = 0, usado = false, ctx = null, dicha = null, golpe = 0, golpeo = 0, empezo = 0, descanso = null, veces = 0, alcanza = true, tomada = null, duda = false, nadas = 0;

    const hecho = () => une(antes, actual ? actual.partes.join(' ') : '');
    const texto = () => o.corrige(une(hecho(), actual ? actual.vivo : ''));
    const foto = () => ({ estado, motivo, fijo: o.corrige(hecho()), vivo: o.corrige(actual ? actual.vivo : '') });
    function pasa(nuevo, porque = null) { estado = nuevo; motivo = porque; o.alCambiar(foto()); }

    // ── El latido ──
    function late() {
      const C = g.AudioContext || g.webkitAudioContext;
      if (!C || !o.latido) return;
      try {
        if (!ctx) {
          const c = ctx = new C(), onda = c.createOscillator(), volumen = c.createGain();
          onda.frequency.value = 30; volumen.gain.value = .0003;                  // tan grave y tan bajo que nadie lo oye, pero para el iPhone hay algo sonando
          onda.connect(volumen); volumen.connect(c.destination); onda.start();
          // Si algo interrumpe (la voz leyendo, una llamada) sin nadie dictando, la captura quedó limpia: ya no hay riesgo
          c.onstatechange = () => { if (c === ctx && c.state === 'interrupted' && !actual) { usado = false; riesgo = 0; } };
        }
        if (ctx.state !== 'running') { const p = ctx.resume(); p && p.catch && p.catch(() => {}); }      // no se espera: a veces tarda segundos en contestar
      } catch (e) { ctx = null; }
    }
    const latiendo = () => !!ctx && ctx.state === 'running';
    // Si el latido no alcanza, cortar es lo que deja sordo: se la deja abierta, sin hacerle caso, hasta que la voz la interrumpa. Así les funcionó a otros
    const porVoz = () => enfermo && !(o.latido && alcanza);
    // Mientras tanto el iPhone puede dejar prendido el punto naranja: al minuto de no dictar se apaga solo
    function apaga() {
      const c = ctx, r = tomada && tomada.r; ctx = tomada = null; g.clearTimeout(descanso);
      if (r) try { r.abort(); } catch (e) {}
      if (usado) riesgo = ahora() + SORDERA;
      usado = false;
      if (c) g.setTimeout(() => { try { c.close().catch(() => {}); } catch (e) {} }, 300);
    }
    function calla() {
      const u = dicha; dicha = null;
      if (u) { u.onend = u.onerror = null; try { g.speechSynthesis.cancel(); } catch (e) {} }
    }

    // ── Una vez que se abre el micrófono ──
    function abre(corrida = false) {
      const s = { r: new (Reco())(), nacio: ahora(), abierto: 0, cambio: 0, finales: 0, partes: [], prestada: false, vivo: '', tapada: false, rota: false, corrida }, r = s.r;
      const mia = f => e => { if (actual === s && !s.tapada) f(s, e); };          // lo que llega tarde de una vez anterior no cuenta
      r.lang = o.idiomas[idioma]; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
      r.onaudiostart = () => { if (actual !== s) return; s.abierto = ahora(); usado = permiso = true; veces++; if (!s.tapada) pasa('escuchando'); };
      r.onspeechstart = mia(() => sube(.6)); r.onresult = mia(recibe); r.onerror = mia(falla); r.onend = mia(acaba);
      actual = s; reloj = reloj || g.setInterval(mira, PASO);
      try { r.start(); } catch (e) { suelta(); return pasa('error', 'arranque'); }
      pasa(corrida ? 'escuchando' : 'abriendo');
      // La primera vez que abre la aplicación el iPhone pregunta: mientras su cuadro está puesto, la hoja puede decir qué tocar
      if (!permiso) try { nav.permissions.query({ name: 'microphone' }).then(p => { if (actual === s && !s.abierto && p.state === 'prompt') pasa('permiso'); }, () => {}); } catch (e) {}
    }
    function guarda(s, dice) {
      const u = s.partes.length - 1;
      if (!dice) dice = s.vivo;                                                   // un definitivo vacío: vale lo último que se vio
      if (dice && s.prestada && misma(s.partes[u], dice, Infinity)) s.partes[u] = dice; else if (dice) s.partes.push(dice);
      s.prestada = false; s.vivo = '';
    }
    function recibe(s, e) {
      const t = ahora(), era = une(s.partes.join(' '), s.vivo); let v = '';
      for (let i = 0; i < e.results.length; i++) {
        const dice = limpio(e.results[i][0] && e.results[i][0].transcript);
        if (!e.results[i].isFinal) v = une(v, dice); else if (i >= s.finales) { s.finales = i + 1; guarda(s, dice); }
      }
      if (v && s.vivo && !misma(s.vivo, v, t - s.cambio)) { s.partes.push(s.vivo); s.prestada = true; }
      if (v) s.vivo = v;
      const es = une(s.partes.join(' '), s.vivo);
      if (es === era) return;
      if (duda && curas) alcanza = false;                                         // lo oyó recién después de curarlo: antes estaba sordo aunque latía
      duda = false; nadas = 0;
      s.cambio = t; sube(.35 + .05 * Math.max(0, es.length - era.length)); pasa('escuchando');
      if (texto().length >= o.cabe) termina('lleno');
    }
    function falla(s, e) {
      const que = e.error, dice = e.message || ''; s.rota = true;
      if (texto()) return termina(que);                                           // lo que ya se entendió no se pierde por un tropiezo
      if ((que === 'language-not-supported' || que === 'service-not-allowed' && /not available/i.test(dice)) && idioma + 1 < o.idiomas.length) { idioma++; return abre(); }
      if ((que === 'not-allowed' && !/visible/i.test(dice)) || que === 'service-not-allowed') { suelta(); return pasa('sin_permiso', que === 'not-allowed' ? 'microfono' : 'dictado'); }
      if (que === 'network') { suelta(); return pasa('error', 'red'); }
      sordo(s, false);
    }
    // El iPhone la cierra solo, por ejemplo al minuto. Si él todavía está hablando, sigue otra sin que se note
    function acaba(s) {
      if (s.cambio && ahora() - s.cambio < topes.pausa) { antes = une(hecho(), s.vivo); return abre(true); }
      texto() ? termina('pausa') : sordo(s, false);
    }
    function mira() {
      const s = actual, t = ahora();
      if (!s || s.tapada) return;
      if (!s.abierto) { if (t - s.nacio > (permiso ? topes.abrir : topes.permiso)) sordo(s, false); return; }
      if (s.cambio) { const p = o.pausa(texto()); if (t - s.cambio > p || t - empezo > topes.largo) termina(t - s.cambio > p ? 'pausa' : 'largo'); return; }
      if (t - s.abierto > (s.corrida ? topes.pausa : curas ? topes.despues : topes.primera)) sordo(s);
    }
    function suelta() {
      const s = actual; actual = null; g.clearInterval(reloj); reloj = null; calla();
      if (!s) return;
      if (porVoz() && s.abierto && !s.rota) tomada = s;
      else { try { s.r.stop(); } catch (e) {} if (s.abierto && !(latiendo() && alcanza)) riesgo = ahora() + SORDERA; }
      g.clearTimeout(descanso); descanso = g.setTimeout(() => { if (!actual) apaga(); }, DESCANSO);
    }

    // ── Cuando no oye ──
    function sordo(s, viva = true) {
      if (s.corrida && antes) return termina('pausa');
      // O estaba sordo aunque latía, o él solo se quedó pensando: se sabe si después de curarlo sí lo oye. Recién ahí, «Dime» antes de cada vez
      if (iphone && veces > 1) { enfermo = true; duda = latiendo(); }
      if (curas++ < 1) { if (!viva) actual = null; return cura('No te oí. Dime otra vez.'); }
      suelta(); if (iphone) { enfermo = true; riesgo = ahora() + SORDERA; }
      pasa(iphone && ++nadas > 1 ? 'sordo' : 'silencio');
    }
    // El micrófono tiene que estar abierto cuando suena la voz (si no, no hay nada que interrumpir) y el nuevo se abre en el mismo instante en que termina
    function cura(frase) {
      if (!actual && tomada) { actual = tomada; tomada = null; reloj = reloj || g.setInterval(mira, PASO); } else if (!actual) abre();
      const s = actual, dilo = () => { if (actual === s) di(frase, () => { if (actual !== s) return; abre(); if (!iphone) try { s.r.abort(); } catch (e) {} }); };
      if (!s) return;
      s.tapada = true; pasa('abriendo', 'voz');
      s.abierto ? dilo() : g.setTimeout(dilo, 300);
    }
    function di(frase, sigue) {
      let ya = false;
      const fin = () => { if (ya) return; ya = true; g.clearTimeout(t); dicha = null; sigue(); }, t = g.setTimeout(fin, 1500 + 90 * frase.length);      // a veces no avisa que terminó
      if (!g.speechSynthesis || !g.SpeechSynthesisUtterance) return fin();
      const u = dicha = new g.SpeechSynthesisUtterance(frase), voz = o.voz();      // si nadie la sujeta, el teléfono la olvida a medio decir
      u.lang = voz ? voz.lang : 'es-MX'; if (voz) u.voice = voz;
      if (g.speechSynthesis.speaking || g.speechSynthesis.pending) g.speechSynthesis.cancel();      // una frase trabada deja mudas a las que siguen
      u.onend = u.onerror = fin; g.speechSynthesis.speak(u);
    }

    // ── Lo que usa la pantalla ──
    // Siempre dentro de un toque. Con «sigue» lo nuevo se agrega a lo que ya estaba; si él lo corrigió con el teclado, ahí va el texto corregido
    function escucha({ sigue = false } = {}) {
      if (actual) return;
      antes = typeof sigue === 'string' ? limpio(sigue) : sigue ? antes : '';
      curas = 0; duda = false; empezo = ahora(); g.clearTimeout(descanso);
      if (!Reco()) return pasa('no_hay');
      late();
      tomada || enfermo && ahora() < riesgo ? cura('Dime.') : abre();
    }
    // Devuelve al momento todo lo escrito, sin esperar al iPhone: muchas veces nunca manda el definitivo
    function termina(porque = 'pedido') {
      if (!actual) return o.corrige(antes);
      antes = texto(); suelta(); pasa(antes ? 'listo' : 'silencio', porque);
      return antes;
    }
    // Al cerrar la hoja o salir de la aplicación: suelta el micrófono y se apaga el punto naranja. Devuelve lo que llevaba escrito, por si hay que guardarlo
    function cierra() {
      const s = actual, dijo = texto();
      actual = null; g.clearInterval(reloj); reloj = null; antes = ''; calla();
      if (s) try { s.r.abort(); } catch (e) {}
      apaga();
      if (estado !== 'nada') pasa('nada');
      return dijo;
    }
    // El iPhone no deja medir el volumen mientras reconoce (el que mide deja sordo al otro). El nivel sube con cada palabra que entiende y baja solo
    const nivel = () => estado === 'escuchando' ? golpe * Math.exp((golpeo - ahora()) / 260) : 0;
    const sube = n => { golpe = Math.min(1, nivel() + n); golpeo = ahora(); };

    return { cierra, escucha, foto, nivel, termina, texto, get estado() { return estado; }, get oyendo() { return !!actual; }, get latidoSirve() { return alcanza; } };
  }

  // Mueve las barras de la onda. Devuelve cómo pararla
  function onda(barras, oido) {
    let sigue = !(g.matchMedia && g.matchMedia('(prefers-reduced-motion:reduce)').matches);
    const pinta = t => {
      if (!sigue) return;
      const n = oido.nivel(), vivo = oido.estado === 'escuchando';
      barras.forEach((b, i) => { b.style.transform = `scaleY(${(.14 + (vivo ? .05 : 0) * (1 + Math.sin(t / 420 + i)) + n * (.3 + .46 * Math.abs(Math.sin(t / 120 + i * 1.7)))).toFixed(3)})`; });
      g.requestAnimationFrame(pinta);
    };
    if (sigue) g.requestAnimationFrame(pinta);
    return () => { sigue = false; };
  }

  return { DESCANSO, SORDERA, TOPES, crea, fallado, misma, nombres, onda, siONo };
})();
if (typeof module !== 'undefined') module.exports = Oido;
