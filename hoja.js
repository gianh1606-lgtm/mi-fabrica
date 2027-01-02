// La hoja que sube (un canal, o todo) y el festejo de una meta, dibujados. Solo devuelven HTML: los datos y los toques los pone app.js.
// Lo que no se sabe llega en null, y entonces no se pinta o se ve punteado: nunca un cero inventado. Sus estilos, en hoja.css.
'use strict';
const Hoja = (() => {
  const REDES = ['youtube', 'facebook', 'tiktok'], RED = { youtube: 'YouTube', facebook: 'Facebook', tiktok: 'TikTok' }, GENTE = { youtube: 'suscriptores', facebook: 'seguidores', tiktok: 'seguidores' };
  const RESERVA = { filmar: 'Filmar', voces: 'Voces', revisar: 'Revisar', pensar: 'Pensar' };
  const sabe = v => typeof v === 'number' && Number.isFinite(v), entre = (x, a, b) => Math.min(b, Math.max(a, x)), lista = l => (Array.isArray(l) ? l : []).filter(Boolean);
  const seguro = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mayus = t => { t = String(t ?? ''); return t.charAt(0).toUpperCase() + t.slice(1); };
  const suma = o => REDES.reduce((t, r) => t + (sabe(o?.[r]) ? o[r] : 0), 0), algo = o => REDES.some(r => sabe(o?.[r]));
  const fmt = n => String(Math.round(n)).replace('-', '−').replace(/\B(?=(\d{3})+$)/g, ',');
  /* donde cabe poco: 128,453 → 128 mil · 12,845,306 → 12.8 M. Al tocar el día sale entero */
  const corto = n => n >= 1e6 ? (n < 1e8 ? Math.floor(n / 1e5) / 10 : Math.floor(n / 1e6)) + ' M' : n >= 1e5 ? Math.floor(n / 1000) + ' mil' : fmt(n);
  const grande = n => n >= 1e6 && n % 1e5 === 0 ? `${n / 1e6} ${n === 1e6 ? 'millón' : 'millones'}` : fmt(n);
  /* la letra más grande que cabe en ese ancho */
  const ocupa = t => [...String(t)].reduce((a, c) => a + (/[.,:ijlI1]/.test(c) ? c === '1' ? .56 : .28 : c === ' ' ? .22 : /[mwMW]/.test(c) ? .88 : .575), 0);
  const talla = (t, tope, ancho) => Math.min(tope, ancho / ocupa(t)).toFixed(2) + 'rem';

  /* los dibujos que index.html no trae */
  const MIOS = {
    lapiz: '<path d="M4.500 19.500l1-4.300L16.300 4.400a2.100 2.100 0 0 1 3.300 3.300L8.800 18.500Z"/>', der: '<path d="M9 5l7 7-7 7"/>', mas: '<path d="M12 5v14M5 12h14"/>',
    igual: '<path d="M5.500 9.200h13M5.500 14.800h13"/>', alerta: '<path d="M12 4.500v9"/><path d="M12 19.300v.01" stroke-width="4"/>', idea: '<path d="M9.300 17c0-2-2.700-3-2.700-6.800a5.400 5.400 0 0 1 10.800 0c0 3.800-2.700 4.800-2.700 6.800ZM10 20.800h4"/>', carta: '<path d="M4 6.500h16v11H4zM4.500 7l7.500 6 7.500-6"/>', bandera: '<path d="M6 21V4M6 4.500h11.500l-2.600 4 2.600 4H6" />',
  };
  const ic = (k, x = '') => `<svg class="i ${x}"${MIOS[k] ? ' viewBox="0 0 24 24"' : ''} aria-hidden="true">${MIOS[k] || `<use href="#${k}"/>`}</svg>`;
  const cara = (x, c = '') => `<span class="h-cara ${c}"><img src="${seguro(x.cara)}" alt=""></span>`;
  const emb = r => `<span class="h-emb" data-r="${r}" style="--r:var(--${r})" role="img" aria-label="${RED[r]}"><svg viewBox="0 0 48 48"><use href="#g-${r}"/></svg></span>`;
  const embNo = r => `<span class="h-emb h-no" role="img" aria-label="${RED[r]}, sin dato"><svg viewBox="0 0 44 44"><circle class="h-puntos" cx="22" cy="22" r="19.500" stroke-width="2.800" pathLength="18" stroke-dasharray="0 1"/><use href="#g-${r}" x="10" y="10" width="24" height="24"/></svg></span>`;
  const num = (v, z = '', c = '') => `<b class="h-n ${c}" data-n="${v}"${z ? ` style="font-size:${z}"` : ''}>${fmt(v)}</b>`;
  const NADA = '<b class="h-n h-nada" role="img" aria-label="sin dato"></b>';
  const sec = (t, mas = '') => `<h2 class="h-sec h-pz">${t}${mas}</h2>`;
  const bloque = (b, x) => x ? `<section class="h-bloque" data-b="${b}">${x}</section>` : '';
  const tx = (t, z = 1.9) => { const n = String(t).length; return `<span class="h-tx" style="font-size:${(z * (n > 90 ? .84 : n > 60 ? .9 : 1)).toFixed(2)}rem">${seguro(t)}</span>`; };

  /* ───── los aros: lleno es lo que hay, puntitos es lo que falta o no se sabe ───── */
  let serie = 0;
  const V = Math.PI * 2, punto = (c, r, a) => [c + r * Math.sin(a * V), c - r * Math.cos(a * V)], xy = (c, r, a) => punto(c, r, a).map(n => n.toFixed(2)).join(' ');
  const arco = (c, r, a, b) => { b = Math.min(b, a + .99995); return `M${xy(c, r, a)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${xy(c, r, b)}`; };
  const luz = (id, color, h) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${h}"><stop offset="0" style="stop-color:color-mix(in srgb,${color} 90%,#fff)"/><stop offset="1" style="stop-color:${color}"/></linearGradient>`;
  const puntitos = (c, r, a, b, paso, gr) => { const n = Math.max(1, Math.round((b - a) * V * r / paso)); return Array.from({ length: n + (b - a < 1 ? 1 : 0) }, (_, i) => { const [x, y] = punto(c, r, a + (b - a) * i / n); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${gr}" fill="var(--gris)" opacity=".7"/>`; }).join(''); };
  /* el aro de un día, repartido por red */
  function aroRedes(dia, t, w, signos) {
    dia = dia || {};
    const c = t / 2, r = c - w / 2, cap = w / 2 / (V * r), hueco = (signos ? 4 : 3) / (V * r), total = suma(dia);
    const faltan = REDES.filter(x => !sabe(dia[x])), hay = REDES.filter(x => dia[x] > 0), nada = signos ? .1 : .13, minimo = 2 * cap + hueco + .0005, libre = 1 - faltan.length * nada;
    if (!total) return `<svg viewBox="0 0 ${t} ${t}" aria-hidden="true">${algo(dia) ? `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--h-surco)" stroke-width="${w}"/>` : puntitos(c, r, 0, 1, w * .62, w * .11)}</svg>`;
    let parte = hay.map(x => dia[x] / total * libre); const chicos = parte.map(p => p < minimo), deMas = parte.reduce((s, p, i) => s + (chicos[i] ? minimo - p : 0), 0), gordo = parte.reduce((s, p, i) => s + (chicos[i] ? 0 : p), 0);
    parte = parte.map((p, i) => chicos[i] ? minimo : p - deMas * p / gordo);
    let a = 0, defs = '', s = ''; const solo = hay.length === 1 && !faltan.length;
    hay.forEach((x, i) => {
      const id = 'hg' + ++serie, a0 = solo ? 0 : a + cap + hueco / 2, a1 = solo ? 1 : a + parte[i] - cap - hueco / 2; defs += luz(id, `var(--${x})`, t);
      s += `<path class="h-va" d="${arco(c, r, a0, Math.max(a1, a0 + .0004))}" pathLength="1" stroke-dasharray="1 2" stroke="url(#${id})" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
      if (signos) { const [px, py] = punto(c, r, a0), g = w * .62; s += `<use href="#g-${x}" x="${(px - g / 2).toFixed(1)}" y="${(py - g / 2).toFixed(1)}" width="${g}" height="${g}" style="color:${x === 'tiktok' ? 'var(--sobre-tiktok)' : '#fff'}"/>`; }
      a += parte[i];
    });
    faltan.forEach(x => {
      if (signos) { const m = a + nada / 2, [px, py] = punto(c, r, m), g = w * .66; s += puntitos(c, r, a + hueco * 1.7, m - .026, 7, 1.9) + puntitos(c, r, m + .026, a + nada - hueco * 1.7, 7, 1.9) + `<use href="#g-${x}" x="${(px - g / 2).toFixed(1)}" y="${(py - g / 2).toFixed(1)}" width="${g}" height="${g}" style="color:var(--gris)"/>`; }
      else s += puntitos(c, r, a + hueco * 2, a + nada - hueco * 2, 6, 1.5);
      a += nada;
    });
    return `<svg viewBox="0 0 ${t} ${t}" aria-hidden="true"><defs>${defs}</defs>${s}</svg>`;
  }
  const aroMeta = (v, color, t, w) => { const c = t / 2, r = c - w / 2, id = 'hg' + ++serie; return sabe(v) ? `<svg viewBox="0 0 ${t} ${t}" aria-hidden="true"><defs>${luz(id, color, t)}</defs><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--h-surco)" stroke-width="${w}"/>${v > 0 ? `<path class="h-va" d="${arco(c, r, 0, entre(v, .0005, 1))}" pathLength="1" stroke-dasharray="1 2" fill="none" stroke="url(#${id})" stroke-width="${w}" stroke-linecap="round"/>` : ''}</svg>` : `<svg viewBox="0 0 ${t} ${t}" aria-hidden="true">${puntitos(c, r, 0, 1, 12, 2.2)}</svg>`; };
  const medidor = v => { const t = 124, w = 13, c = 62, r = c - w / 2, a = -.36, b = .36, col = v < .25 ? 'var(--baja)' : 'var(--verde)', id = 'hg' + ++serie; return sabe(v) ? `<svg viewBox="0 0 ${t} ${t}" aria-hidden="true"><defs>${luz(id, col, t)}</defs><path d="${arco(c, r, a, b)}" fill="none" stroke="var(--h-surco)" stroke-width="${w}" stroke-linecap="round"/>${v > 0 ? `<path class="h-va" pathLength="1" stroke-dasharray="1 2" d="${arco(c, r, a, a + (b - a) * v)}" fill="none" stroke="url(#${id})" stroke-width="${w}" stroke-linecap="round"/>` : ''}</svg>` : `<svg viewBox="0 0 ${t} ${t}" aria-hidden="true">${puntitos(c, r, a, b, 12.6, 2.4)}</svg>`; };

  /* ───── el cartel de un video: su foto si ya llegó; si no, su personaje en el color del canal ───── */
  const DIBUJO = '<svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#fff"><circle cx="45" cy="56" r="74" opacity=".07"/><circle cx="45" cy="56" r="54" opacity=".08"/><circle cx="45" cy="56" r="37" opacity=".1"/></g><path d="M0 118c20-12 34-9 50-2s28 4 40-5v49H0Z" opacity=".2"/><path d="M0 134c16-7 32-4 48 2s30 3 42-3v27H0Z" opacity=".24"/></svg>';
  const RAYOS = `<svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#fff" opacity=".13">${Array.from({ length: 12 }, (_, i) => `<path d="M45 84L${xy(0, 150, i / 12 - .021).split(' ').map((n, j) => (+n + [45, 84][j]).toFixed(1)).join(' ')}L${xy(0, 150, i / 12 + .021).split(' ').map((n, j) => (+n + [45, 84][j]).toFixed(1)).join(' ')}Z"/>`).join('')}</g><circle cx="45" cy="84" r="39" fill="#fff" opacity=".16"/></svg>`;
  const cartel = (x, { foto, video, ver, rey } = {}) => `<span class="h-cartel${rey ? ' h-del-rey' : ''}"${video ? ` data-foto="${seguro(video)}"` : ''}>${rey ? RAYOS : DIBUJO}${cara(x)}${rey ? '<svg class="h-corona" viewBox="0 0 24 24" aria-hidden="true"><use href="#corona"/></svg>' : ''}${foto ? `<img class="h-foto" src="${seguro(foto)}" alt="">` : ''}${ver ? `<span class="h-tocar">${ic('oir')}</span>` : ''}</span>`;

  /* ───── la cabecera, que no se va ───── */
  const tope = (izq, nombre, z) => `<header class="h-tope">${izq}<h1 style="font-size:${z}">${seguro(nombre)}</h1><button class="h-bt h-oir" data-haz="escucha" aria-label="Escuchar">${ic('voz-sale', 'h-p1')}${ic('pausa', 'h-p2')}</button><button class="h-bt" data-haz="cierra" aria-label="Cerrar">${ic('cierra')}</button></header>`;
  const VACIA = `<div class="h-vacia"><svg viewBox="0 0 160 160" aria-hidden="true">${puntitos(80, 74, 0, 1, 15, 2.6)}</svg>${ic('hora')}<p>Todavía sin números</p></div>`;
  const hoja = (color, cabeza, cuerpo, mas = '') => `<div class="h-hoja"${mas} style="--c:${seguro(color || 'var(--gris)')}">${cabeza}${cuerpo || VACIA}</div>`;

  /* ═════════ la ficha de un canal ═════════ */
  const nuevos = n => n > 0 ? `<span class="h-nuevos" aria-label="${n} ${n === 1 ? 'persona nueva' : 'personas nuevas'}">${ic('gente')}+${fmt(n)}</span>` : '';
  const aLas = h => /^\d{1,2}:\d\d/.test(h) && h.length < 9 ? `a las ${h}` : typeof h === 'string' && h.length < 17 && !/\d{4}-/.test(h) ? h : 'hoy';
  function hoyDe(h) {
    if (!h) return '';
    const redes = h.redes || {}, v = Object.fromEntries(REDES.map(r => [r, redes[r]?.hoy])), hay = REDES.some(r => sabe(redes[r]?.hoy) || sabe(redes[r]?.antes));
    if (!sabe(h.total) && !hay && !h.rotulo) return '';
    const cada = r => { const x = redes[r] || {}; return sabe(x.hoy) ? `<div>${emb(r)}${num(x.hoy, talla(fmt(x.hoy), 3, 12))}<p class="h-pie"><span>${seguro(x.hora ? aLas(x.hora) : 'hoy')}</span>${nuevos(x.nueva)}</p></div>` : sabe(x.antes) ? `<div class="h-apaga">${embNo(r)}${num(x.antes, talla(fmt(x.antes), 3, 12))}<p class="h-pie"><span>${seguro(x.cuando || 'antes')}</span>${nuevos(x.nueva)}</p></div>` : `<div class="h-apaga">${embNo(r)}${NADA}<p class="h-pie">${nuevos(x.nueva)}</p></div>`; };
    return bloque('hoy', `<div class="h-hoy h-pz"><div class="h-aro">${aroRedes(v, 284, 29, true)}<div class="h-medio">${sabe(h.total) ? num(h.total, talla(fmt(h.total), 7.4, 18.6)) : ic('hora')}${h.rotulo ? `<span class="h-e">${seguro(h.rotulo)}</span>` : ''}</div></div>${hay ? `<div class="h-tres">${REDES.map(cada).join('')}</div>` : ''}</div>`);
  }
  function viene(x) {
    const p = x.proximo, t = x.tema || {}, ver = p && p.video;
    if (!(p && (p.titulo || p.hora)) && !t.haciendo && !t.sigue) return '';
    const fila = p && (p.titulo || p.hora) ? `<${ver ? `button class="h-fila h-toca" data-haz="ver" data-video="${seguro(p.video)}" aria-label="Ver el video antes de que salga: ${seguro(p.titulo)}"` : 'div class="h-fila"'}>${cartel(x, { foto: p.foto, video: p.video, ver })}<span class="h-dice">${p.dia ? `<span class="h-e">${seguro(p.dia)}</span>` : ''}${p.hora ? `<b class="h-n">${seguro(p.hora)}<small>${seguro(p.pm)}</small></b>` : ''}${p.titulo ? tx(p.titulo) : ''}</span></${ver ? 'button' : 'div'}>` : '';
    const luego = (que, tema, ya) => tema ? `<div class="h-luego${ya ? ' h-ya' : ''}"><span class="h-lapiz">${ya ? '<svg class="h-gira" viewBox="0 0 44 44" aria-hidden="true"><path d="' + arco(22, 20, 0, .3) + '"/></svg>' : ''}${ic(que === 'Cambiando' ? 'otra' : ya ? 'lapiz' : 'hora')}</span><div><p class="h-e">${que}</p>${tx(tema, 1.75)}</div></div>` : '';
    return bloque('viene', `${sec('Lo que viene')}<div class="h-c h-viene h-pz">${fila}${luego(t.cambio ? 'Cambiando' : 'Haciendo ahora', t.haciendo, true)}${luego('Después', t.sigue)}</div>`);
  }

  /* el gráfico por día: cada barra lleva sus redes una sobre otra, y punteada la que falta */
  const detalle = d => `<div class="h-cual"><p class="h-e">${seguro(d.largo || d.nombre)}</p>${sabe(d.suma) ? num(d.suma, talla(fmt(d.suma), 6, 21.5)) : NADA}</div>${sabe(d.suma) ? `<div class="h-reparte">${REDES.map(r => `<p>${sabe(d[r]) ? `<b class="h-n">${fmt(d[r])}</b>${emb(r)}` : `${NADA}${embNo(r)}`}</p>`).join('')}</div>` : ''}`;
  const ALTO = 14;      // lo que mide la barra más alta, en rem
  function barra(d, esc) {
    const v = REDES.map(r => sabe(d[r]) ? d[r] : 0), alto = d.suma * esc, sobra = alto - ALTO, g = v.indexOf(Math.max(...v)); let h = v.map(n => n * esc);
    if (!d.suma) return '<span class="h-barra"><s class="h-cero"></s></span>';
    if (sobra > .01) { if (h[g] - sobra >= 3.2) h[g] -= sobra; else h = h.map(n => n * ALTO / alto); }      // al que se sale de escala se le quita un pedazo del medio, y el corte se ve: las otras redes siguen a la misma escala que los demás días
    return `<span class="h-barra">${REDES.map((r, i) => v[i] ? `<s class="${sobra > .01 && i === g ? 'h-parte' : ''}" style="--r:var(--${r});height:${Math.max(.3, h[i]).toFixed(2)}rem"></s>` : '').join('')}</span>`;
  }
  function dias(x) {
    const dd = (Array.isArray(x.dias) ? x.dias : []).map(d => d || {}), tot = dd.map(d => sabe(d.suma) ? d.suma : null), hay = tot.filter(t => t !== null).sort((a, b) => b - a); if (!hay.length) return '';
    const [uno, dos = 0] = hay, corta = dos > 0 && uno > 2.6 * dos, esc = uno ? (corta ? ALTO * .42 / dos : ALTO / uno) : 0, mejor = tot.indexOf(uno);      // si un día pasa de largo a los demás, los demás mandan en la altura
    return bloque('dias', `${sec('Vistas por día')}<div class="h-c h-dias h-pz"><div class="h-elegido" aria-live="polite">${detalle(dd[mejor])}</div><div class="h-barras">${dd.map((d, i) => `<button data-dia="${i}" data-que="${seguro(JSON.stringify(d))}" class="${i === mejor ? 'h-este' : ''}" aria-pressed="${i === mejor}" style="--k:${i}" aria-label="${seguro(d.largo || d.nombre)}: ${tot[i] === null ? 'sin dato' : fmt(tot[i]) + ' vistas'}">${tot[i] === null ? '<i class="h-hueco h-todo"></i>' : `<span class="h-v">${corto(tot[i])}</span>${sabe(d.youtube) && sabe(d.facebook) ? '' : '<i class="h-hueco"></i>'}${barra(d, esc)}`}<span class="h-dia">${seguro(d.nombre)}</span></button>`).join('')}</div></div>`);
  }

  function semana(s) {
    if (!s || !sabe(s.total) && !s.mejor && !s.nuevos) return '';
    const por = s.por || {}, hay = REDES.filter(r => por[r] > 0), n = s.nuevos || {}, gn = REDES.filter(r => sabe(n[r])), total = gn.reduce((t, r) => t + n[r], 0), c = s.cambio, m = s.mejor;
    const dif = Math.round(Math.abs(c - 1) * 100), contra = !sabe(c) || c <= 0 ? '' : dif < 3 ? ['', 'igual', '<b>Casi igual</b> que la semana anterior'] : c < 1 ? ['h-menos', 'baja', `<b>${dif}% menos</b> que la semana anterior`] : c >= 1.95 ? ['h-mas', 'sube', `<b>${String(Math.round(c * 10) / 10)} veces</b> la semana anterior`] : ['h-mas', 'sube', `<b>${dif}% más</b> que la semana anterior`];
    const carta = sabe(s.total) ? `<div class="h-c h-pz"><div class="h-total">${num(s.total, talla(fmt(s.total), 6.6, 27))}<span class="h-e">vistas</span></div>${hay.length ? `<div class="h-tubo">${hay.map(r => `<i style="--r:var(--${r});flex:${por[r]} 0 0"></i>`).join('')}</div><div class="h-ley">${hay.map(r => `<p>${emb(r)}${num(por[r], suma(por) >= 1e7 ? '1.7rem' : '')}</p>`).join('')}</div>` : ''}${contra ? `<p class="h-contra ${contra[0]}"><span>${ic(contra[1])}</span><span>${contra[2]}</span></p>` : ''}</div>` : '';
    const loseta = [m && m.nombre ? `<div class="h-c h-pz"><span class="h-e">Mejor día</span><b class="h-n" style="font-size:${talla(m.nombre, 4.2, 16)}">${seguro(m.nombre)}</b><span class="h-abajo">${sabe(m.suma) ? `${ic('ojo')}<b>${fmt(m.suma)}</b>` : ''}</span></div>` : '',
      gn.length ? `<div class="h-c h-pz"><span class="h-e">Gente nueva</span><b class="h-n" style="font-size:${talla('+' + fmt(total), 4.2, 16)}">${total > 0 ? '+' : ''}${fmt(total)}</b><span class="h-abajo${gn.map(r => fmt(n[r])).join('').length > 8 ? ' h-junta' : ''}">${gn.filter(r => n[r] || !gn.some(r => n[r])).map(r => `${emb(r)}<b>${fmt(n[r])}</b>`).join('')}</span></div>` : ''].filter(Boolean);
    return carta || loseta.length ? bloque('semana', `${sec('Esta semana')}${carta}${loseta.length ? `<div class="h-losetas">${loseta.join('')}</div>` : ''}`) : '';
  }
  function mejor(x) {
    const m = x.mejor; if (!m || !m.titulo) return ''; const r = REDES.includes(m.red) ? m.red : null, de = r ? 'button' : 'div';
    return bloque('mejor', `${sec('Su video más visto')}<${de} class="h-c h-rey h-pz${r ? ' h-toca' : ''}"${r ? ` data-haz="mejor" data-red="${r}"` : ''}>${cartel(x, { rey: true })}<span class="h-dice">${sabe(m.vistas) ? num(m.vistas, talla(fmt(m.vistas), 5.2, 21)) : ''}${r ? `<span class="h-con">${emb(r)}<span class="h-e">${sabe(m.vistas) ? 'vistas' : RED[r]}</span></span>` : ''}${tx(m.titulo)}</span></${de}>`);
  }

  /* el camino a cobrar. Llegar es «para poder pedirlo», nunca «ya cobra» */
  const ritmo = (l, que = 'A este paso') => !l ? '' : l.quieto ? ['pausa', 'Estos días no creció'] : l.lejos ? ['hora', `${que}, en más de 3 años`] : l.dicho ? ['hora', `${que}, en ${seguro(l.dicho)}`] : '';
  const pieRitmo = (l, mas = '', que) => { const t = ritmo(l, que); return t || mas ? `<div class="h-ritmos">${t ? `<p>${ic(t[0])}<span>${t[1]}</span></p>` : ''}${mas}</div>` : ''; };
  const reloj = (van, pide, color, t, w) => `<div class="h-reloj">${aroMeta(sabe(van) && pide > 0 ? van / pide : null, color, t, w)}<div class="h-medio">${sabe(van) ? num(van, talla(fmt(van), t * .038, t * .064)) : NADA}${sabe(pide) ? `<span class="h-e" style="font-size:${talla('de ' + grande(pide), t > 150 ? 1.7 : 1.5, t * .07)}">de ${grande(pide)}</span>` : ''}</div></div>`;
  const marca = r => `<span class="h-marca">${emb(r)}${RED[r]}</span>`;
  function cobrar(c) {
    if (!c) return ''; const f = c.facebook, y = c.youtube, t = c.tiktok; let s = '';
    if (f && sabe(f.pide)) { const falta = sabe(f.falta) ? f.falta : sabe(f.van) ? Math.max(0, f.pide - f.van) : null;
      s += `<div class="h-c h-pz"><div class="h-puerta">${reloj(f.van, f.pide, 'var(--facebook)', 164, 16)}<div class="h-lado">${marca('facebook')}${falta === null ? '<span class="h-e">Seguidores</span>' : falta > 0 ? `<span class="h-falta"><span class="h-e">Faltan</span><b class="h-n">${fmt(falta)}</b><span class="h-e">seguidores</span></span>` : `<span class="h-llego">${ic('check')}Llegó</span>`}${f.da ? `<p class="h-para">para poder pedir <b>${seguro(f.da)}</b></p>` : ''}</div></div>${pieRitmo(f.llega, `<p>${ic('carta')}<span>${f.reels ? `Reels: la invitación se pide desde el <b>${seguro(f.reels)}</b>` : 'Por los reels, con invitación'}</span></p>`)}</div>`; }
    if (y && sabe(y.pide)) { const dos = sabe(y.pide_vistas);
      s += `<div class="h-c h-pz"><div class="h-cima">${marca('youtube')}${y.da ? `<span class="h-para">para poder pedir<br><b>${seguro(y.da)}</b></span>` : ''}</div><div class="h-pasos${dos ? '' : ' h-uno'}"><div>${reloj(y.van, y.pide, 'var(--youtube)', 138, 14)}<span class="h-e">suscriptores</span></div>${dos ? `${ic('mas')}<div>${reloj(y.vistas, y.pide_vistas, 'var(--youtube)', 138, 14)}<span class="h-e">vistas en 90 días</span></div>` : ''}</div>${pieRitmo(y.llega, '', 'Los suscriptores')}</div>`; }
    if (t && t.paga === false) s += `<div class="h-c h-sin h-pz">${emb('tiktok')}<div><b>TikTok</b><p>En Perú todavía no paga por vistas</p></div></div>`;
    return s ? bloque('cobrar', sec('Camino a cobrar') + s) : '';
  }
  function ficha(x) { x = x || {}; return hoja(x.color, tope(cara(x), x.nombre, talla(x.nombre, 3.4, 20)), hoyDe(x.hoy) + viene(x) + dias(x) + semana(x.semana) + mejor(x) + cobrar(x.cobrar)); }

  /* ═════════ el resumen de todo ═════════ */
  const ESTADO = { ok: ['var(--verde)', 'check'], fix: ['var(--oro)', 'alerta'], bad: ['var(--rojo)', 'alerta'], idea: ['var(--azul)', 'idea'], mute: ['var(--gris)', 'hora'] };
  const renglones = l => lista(l).flatMap(t => String(t).split(/(?<=[.?!…])\s+(?=[¿¡«A-ZÁÉÍÓÚÑ])/)).map(t => t.trim()).filter(Boolean);      // una frase por renglón: lo largo se lee sin perderse
  function estado(e) {
    if (!e || !e.frase) return ''; const k = ESTADO[e.color] ? e.color : 'mute', l = k === 'ok' ? [] : renglones(e.dice);      // cuando todo va bien no se escribe nada más: lo demás de la hoja ya lo cuenta
    return bloque('estado', `<div class="h-estado h-pz" data-color="${k}"><span class="h-sello">${ic(ESTADO[k][1])}</span><b style="font-size:${talla(e.frase, 4.4, e.frase.length > 15 ? 52 : 30)}">${seguro(e.frase)}</b></div>${l.length ? `<div class="h-c h-recado h-pz${l.length > 3 ? ' h-largo' : ''}">${l.map(t => `<p>${seguro(t)}</p>`).join('')}</div>` : ''}`);
  }
  function aros(x) {
    const l = lista(x.canales); if (!l.some(c => sabe(c.hoy) || algo(c.redes))) return ''; const r = x.rotulo || '', vistas = /^vistas/i.test(r);
    return bloque('hoy', `${sec(vistas ? seguro(mayus(r)) : 'Vistas', r && !vistas ? `<span>${seguro(r)}</span>` : `<span class="h-clave">${REDES.map(k => l.some(c => sabe(c.redes?.[k])) ? emb(k) : embNo(k)).join('')}</span>`)}<div class="h-canales h-pz" style="--n:${l.length}">${l.map(c => `<div><div class="h-aro">${aroRedes(c.redes, 116, 13, false)}${cara(c)}</div>${sabe(c.hoy) ? num(c.hoy, talla(fmt(c.hoy), 3.9, 12.2)) : NADA}<span class="h-e">${seguro(c.nombre)}</span></div>`).join('')}</div>`);
  }
  /* el arco del día, de nueve de la mañana a siete de la noche: cada cara en su hora, y encendido lo que ya pasó */
  function salen(x) {
    const l = lista(x.salen).filter(s => sabe(s.minuto)).sort((a, b) => a.minuto - b.minuto); if (!l.length) return '';
    const R = 160, W = .6, cx = 199, cy = 194, junto = l.length > 7 ? W / (l.length - 1) : .0565, de = m => (entre((m - 540) / 600, 0, 1) - .5) * W, a = l.map(s => de(s.minuto));
    for (let i = 1; i < a.length; i++) a[i] = Math.max(a[i], a[i - 1] + junto); if (a.at(-1) > W / 2) { a[a.length - 1] = W / 2; for (let i = a.length - 2; i >= 0; i--) a[i] = Math.min(a[i], a[i + 1] - junto); }      // dos a la misma hora se hacen sitio
    const sitio = (q, r) => `left:${((cx + r * Math.sin(q * V)) / 10).toFixed(2)}rem;top:${((cy - r * Math.cos(q * V)) / 10).toFixed(2)}rem`;
    const va = sabe(x.minuto_ahora) && x.minuto_ahora > 540 ? de(x.minuto_ahora) : -1, pr = l.find(s => !s.salio), quien = pr && lista(x.canales).find(c => c.canal === pr.canal), debajo = [quien && quien.nombre, x.falta].filter(Boolean).join(', ');
    const via = Array.from({ length: 61 }, (_, i) => { const q = (i / 60 - .5) * W, ya = q <= va; return `<circle cx="${(cx + R * Math.sin(q * V)).toFixed(1)}" cy="${(cy - R * Math.cos(q * V)).toFixed(1)}" r="${ya ? 2.6 : 2.1}" fill="var(${ya ? '--verde' : '--riel'})"/>`; }).join('');
    return bloque('salen', `${sec(l.length > 1 ? 'Salen hoy' : 'Sale hoy')}<div class="h-c h-cielo h-pz"><svg viewBox="0 0 398 280" aria-hidden="true">${via}</svg>${l.map((s, i) => `<span class="h-sale${a[i] < 0 ? ' h-izq' : ''}" style="--c:${seguro(s.color)};${sitio(a[i], R)}">${cara(s)}${s.salio ? `<i>${ic('check')}</i>` : ''}</span><b class="h-hora" style="${sitio(a[i], R - 38 - 8 * Math.abs(Math.sin(a[i] * V)))}">${seguro(s.hora)}</b>`).join('')}<div class="h-centro">${pr ? `<b class="h-n">${seguro(pr.hora)}<small>${seguro(pr.pm)}</small></b>${debajo ? `<span class="h-e" style="font-size:${talla(debajo, 1.7, 16.8)}">${seguro(debajo)}</span>` : ''}` : `<span class="h-hecho">${ic('check')}</span><span class="h-e">${l.length > 1 ? 'Ya salieron' : 'Ya salió'}</span>`}</div></div>`);
  }
  function haciendo(x) {
    const h = lista(x.haciendo).filter(t => t.titulo), s = lista(x.sigue).filter(t => t.titulo); if (!h.length && !s.length) return '';
    return bloque('haciendo', `${sec(h.length ? 'Haciendo ahora' : 'Lo que sigue')}${h.map(t => `<div class="h-c h-ahora h-pz" style="--c:${seguro(t.color)}"><span class="h-rueda"><svg class="h-gira" viewBox="0 0 78 78" aria-hidden="true"><circle cx="39" cy="39" r="36"/><path d="${arco(39, 36, 0, .3)}"/></svg>${cara(t)}</span><div><p class="h-e">${seguro(t.nombre)}${t.cambio ? `<span>${ic('otra')}Cambiando</span>` : ''}</p>${tx(t.titulo, 2.1)}</div></div>`).join('')}${s.length ? `<div class="h-c h-sigue h-pz">${s.map((t, i) => `<div>${cara(t)}<div>${h.length && !i ? '<p class="h-e">Después</p>' : ''}${tx(t.titulo, 1.75)}</div></div>`).join('')}</div>` : ''}`);
  }
  const abrevia = t => { const [a, ...b] = String(t).split(' '); return b.length ? [a.slice(0, 3), ...b].join(' ') : a; };      // Miércoles 13 → Mié 13
  function asegurados(x) {
    const l = lista(x.asegurados).filter(c => Array.isArray(c.dias) && c.dias.length); if (!l.length) return '';
    const tiras = d => { let s = ''; for (let i = 0; i < d.length; i++) if (d[i]) { let j = i; while (d[j + 1]) j++; s += `<i style="--a:${i / d.length * 100}%;--w:${(j - i + 1) / d.length * 100}%"></i>`; i = j; } return s; };
    return bloque('asegurados', `${sec('Videos listos hasta')}<div class="h-c h-listos h-pz">${l.map(c => `<div class="h-linea" style="--c:${seguro(c.color)}">${cara(c)}<div class="h-tira" style="--n:${c.dias.length}">${tiras(c.dias)}${c.dias.map((d, i) => `<span class="${d ? 'h-si' : ''}">${seguro(x.nombres?.[i])}</span>`).join('')}</div>${c.hasta ? `<b style="font-size:${talla(abrevia(c.hasta), 2.1, 6.9)}">${seguro(abrevia(c.hasta))}</b>` : `<b class="h-ninguno">${c.dias.some(Boolean) ? '' : 'Ninguno'}</b>`}</div>`).join('')}</div>`);
  }
  function reservas(x) {
    const l = lista(x.reservas).filter(r => r.que && (sabe(r.queda) || r.llena)); if (!l.length) return '';
    return bloque('reservas', `${sec('Reservas')}<div class="h-reservas">${l.map(r => { const q = sabe(r.queda) ? entre(r.queda, 0, 1) : null; return `<div class="h-c h-pz"><div class="h-med">${medidor(q)}${q !== null ? `<b class="h-n"><span data-n="${Math.round(q * 100)}">${Math.round(q * 100)}</span><small>%</small></b>` : ic('hora')}</div><b class="h-que">${seguro(RESERVA[r.que] || mayus(r.que))}</b>${r.llena ? `<span class="h-vuelve" aria-label="Se llena: ${seguro(r.llena)}">${ic('otra')}<span>${seguro(String(r.llena).replace(':00', ''))}</span></span>` : ''}</div>`; }).join('')}</div>`);
  }
  function resumen(x) { x = x || {}; const k = ESTADO[x.estado?.color] ? x.estado.color : 'mute', f = x.fecha || 'Resumen'; return hoja(ESTADO[k][0], tope('', f, talla(f, 2.6, 26)), estado(x.estado) + aros(x) + salen(x) + haciendo(x) + asegurados(x) + reservas(x), ` data-color="${k}"`); }

  /* ═════════ los pagos: cuántos días faltan, cuánto es, y lo que suman al mes ═════════ */
  function pagos(x) {
    const l = lista(x && x.pagos), p = l[0], color = f => f.tarde ? 'var(--rojo)' : f.toca ? 'var(--oro)' : 'var(--azul)', plazo = n => n === 0 ? ['Hoy', ''] : n === 1 ? ['Mañana', ''] : n === -1 ? ['Ayer', ''] : [String(Math.abs(n)), n < 0 ? 'días tarde' : 'días'];
    const cabeza = tope('', 'Pagos', talla('Pagos', 3.4, 20)); if (!p) return hoja('var(--oro)', cabeza, bloque('pagos', '<div class="h-c h-recado h-pz"><p>Todavía no tengo tus pagos.</p></div>'));
    const llena = n => entre(1 - n / 30, .03, 1), monto = (m, z, ancho) => { const q = /^(\D+?)\s*([\d.,]+)$/.exec(m || ''); return q ? `<b class="h-n" style="font-size:${talla(q[1] + q[2], z, ancho)}"><small>${seguro(q[1])}</small>${q[2]}</b>` : `<b class="h-n" style="font-size:${z * .7}rem">${seguro(m)}</b>`; };
    const [n, q] = plazo(p.faltan), grande_ = `<div class="h-hoy h-pz"><div class="h-aro">${aroMeta(llena(p.faltan), color(p), 284, 29)}<div class="h-medio"><b class="h-n" style="font-size:${talla(n, q ? 9.6 : 6.4, 17)}">${n}</b>${q ? `<span class="h-e">${q}</span>` : ''}</div></div><div class="h-pago"><b class="h-quien">${seguro(p.que)}</b>${monto(p.monto, 5.2, 30)}<span class="h-e">${seguro(p.dia)}</span>${p.nota ? `<p>${seguro(mayus(p.nota))}</p>` : ''}${p.toca ? `<button class="h-pague" data-haz="pague" data-pago="${seguro(p.clave)}" style="--c:${color(p)};--sobre:${p.tarde ? '#fff' : 'var(--cafe)'}">Ya pagué</button>` : ''}</div></div>`;
    const fila = f => { const [a, b] = plazo(f.faltan); return `<div class="h-c h-cuenta h-pz"><span class="h-chico">${aroMeta(llena(f.faltan), color(f), 62, 6)}<b class="h-n" style="font-size:${talla(a, 2, 4)}">${a}</b></span><div><b>${seguro(f.que)}</b><p>${seguro(f.dia)}${b ? `, ${b === 'días' ? `en ${a}` : a} ${b}` : ''}</p></div>${monto(f.monto, 2.6, 14)}</div>`; };
    /* al mes, cada moneda por su lado */
    const junto = new Map(); let sabe_ = true; for (const f of l) { const m = /^(\D+?)\s*([\d.,]+)$/.exec(f.monto || ''); if (!m) { sabe_ = false; break; } junto.set(m[1], (junto.get(m[1]) || 0) + Math.round(parseFloat(m[2].replace(/,/g, '')) * 100)); }
    const mes = sabe_ && l.length > 1 ? bloque('mes', `${sec('Al mes')}<div class="h-losetas h-mes">${[...junto].map(([s, v]) => `<div class="h-c h-pz">${monto(`${s} ${(v / 100).toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, 3.8, 15.4)}<span class="h-e">${/US/.test(s) ? 'en dólares' : 'en soles'}</span></div>`).join('')}</div>`) : '';
    return hoja(color(p), cabeza, bloque('pagos', grande_ + (l.length > 1 ? sec('Después') + l.slice(1).map(fila).join('') : '')) + mes);
  }

  /* ═════════ el festejo de una meta ═════════ */
  function festejo(x) {
    if (!x || !sabe(x.meta)) return ''; const n = fmt(x.meta), z = parseFloat(talla(n, 18.6, 36.5)), medio = ocupa(n) * z / 2 + 1.4, r = REDES.includes(x.red) ? x.red : null, pide = sabe(x.pide) && x.pide >= x.meta ? x.pide : null, fin = pide || (x.sigue > x.meta ? x.sigue : x.meta) || 1, v = entre(x.meta / fin, 0, 1);      // primero, la moneda; pasada la moneda, la meta que sigue
    /* el confeti sale de la cara y se queda flotando donde no tapa ni el número ni la cara. Siempre cae igual: no depende de la suerte */
    let h = 4242; const az = () => (h = h * 16807 % 2147483647) / 2147483647, papeles = [], COL = ['#fff', 'var(--oro)', '#ffe3a6', 'color-mix(in srgb,var(--c) 48%,#000)', 'color-mix(in srgb,var(--c) 42%,#fff)'];
    for (let i = 0; i < 900 && papeles.length < 46; i++) { const px = (az() - .5) * 42, py = -43 + az() * 47; if (Math.abs(px) < medio && py > -33 && py < -14.5 || Math.abs(px) < 13.5 && py <= -33 && py > -38.5 || Math.abs(px) < 11 && py >= -14.5 && py < -9.5 || Math.hypot(px, py) < 10.2 || py > -2 && Math.abs(px) < 15 || papeles.some(p => Math.hypot(p[0] - px, p[1] - py) < 3.5)) continue; papeles.push([px, py]); }
    const papel = papeles.map(([px, py], i) => { const a = .8 + az() * .6; return `<i class="h-papel" style="--x:${px.toFixed(1)}rem;--y:${py.toFixed(1)}rem;--a:${a.toFixed(2)}rem;--l:${(i % 3 ? a * 2.1 : a).toFixed(2)}rem;--g:${Math.round(az() * 360)}deg;--d:${(.15 + az() * .2).toFixed(2)}s;--k1:${COL[i % 5]}"></i>`; }).join('');
    return `<div class="h-fiesta" style="--c:${seguro(x.color || 'var(--verde)')}" role="dialog" aria-label="${seguro(x.nombre)} llegó a ${n} ${seguro(x.que)}">${[64, 48, 33].map((w, k) => `<i class="h-halo" style="--w:${w}rem;--k:${k}"></i>`).join('')}<svg class="h-monte" viewBox="0 0 430 360" preserveAspectRatio="none" aria-hidden="true"><path class="h-m1" d="M0 124C60 70 100 86 150 52S300 12 430 108v252H0Z"/><path class="h-m2" d="M0 158C92 142 134 20 215 20S338 142 430 158v202H0Z"/></svg>${papel}
      <p class="h-llego-a">${seguro(x.nombre)} llegó a</p><b class="h-n h-gran" data-n="${x.meta}" data-desde="${Math.round(x.meta * .6)}" style="font-size:${z}rem">${n}</b><p class="h-de-que">${r ? emb(r) : ''}${seguro(x.que || GENTE[r] || '')}</p>${cara(x, 'h-heroe')}
      <div class="h-camino" style="--v:${v.toFixed(4)}"><div class="h-recta"><u></u>${cara(x)}${pide ? '<svg viewBox="0 0 56 56" aria-hidden="true"><use href="#moneda"/></svg>' : `<span class="h-meta">${ic('bandera')}</span>`}</div><div class="h-pieres"><span>${v < 1 ? `${fin - x.meta === 1 ? 'Falta' : 'Faltan'} ${fmt(fin - x.meta)}` : 'Meta cumplida'}</span><b>${fmt(fin)}</b></div></div><button class="h-vamos" data-haz="cierra">¡Vamos!</button></div>`;
  }

  /* ═════════ lo que se mueve ═════════ */
  const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function cuenta(e, demora = 0) {
    const v = +e.dataset.n, d = +(e.dataset.desde || 0); if (v === d) return; const t0 = performance.now() + demora; e.textContent = fmt(d);
    const paso = t => { const q = entre((t - t0) / 750, 0, 1), s = 1 - (1 - q) ** 4; e.textContent = fmt(d + (v - d) * s); if (q < 1 && e.isConnected) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
  }
  /** Arranca los movimientos. Se llama una vez, apenas se pone el HTML. Sin llamarla, todo se ve igual pero quieto. */
  function entra(el) {
    const f = el.matches('.h-fiesta') ? el : el.querySelector('.h-fiesta'); if (f) { if (!quieto()) { f.classList.add('h-anima'); f.querySelectorAll('[data-n]').forEach(n => cuenta(n, 150)); } return; }
    const h = el.matches('.h-hoja') ? el : el.querySelector('.h-hoja'); if (!h) return; jala(h); if (quieto()) return;
    h.classList.add('h-anima'); let tanda = 0; const ve = x => { if (x.classList.contains('h-ve')) return; x.classList.add('h-ve'); x.querySelectorAll('[data-n]').forEach(n => cuenta(n)); };
    const mira = new IntersectionObserver(l => { let k = 0; l.filter(x => x.isIntersecting).forEach(x => { mira.unobserve(x.target); setTimeout(ve, k++ * 70 + (tanda ? 0 : 220), x.target); }); tanda++; }, { root: h, rootMargin: '0px 0px -3% 0px' }); h.querySelectorAll('.h-pz').forEach(x => mira.observe(x));
  }
  /* de la cabecera se jala para cerrar: es lo mismo que tocar la equis */
  function jala(h) {
    const t = h.querySelector('.h-tope'); let y0 = null, d = 0;
    t.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; y0 = e.clientY; d = 0; t.setPointerCapture(e.pointerId); h.style.transition = 'none'; });
    t.addEventListener('pointermove', e => { if (y0 === null) return; d = Math.max(0, e.clientY - y0); h.style.translate = `0 ${d}px`; });
    ['pointerup', 'pointercancel'].forEach(k => t.addEventListener(k, e => { if (y0 === null) return; y0 = null; h.style.transition = ''; if (k === 'pointerup' && d > h.clientHeight * .13) h.querySelector('[data-haz=cierra]').click(); h.style.translate = ''; }));
  }
  /** Lo que pasa dentro al tocar: elegir un día. Devuelve verdadero si lo atendió. */
  function toca(el, e) {
    const b = e.target.closest?.('[data-dia]'); if (!b || !el.contains(b)) return false;
    b.parentNode.querySelectorAll('[data-dia]').forEach(x => { x.classList.toggle('h-este', x === b); x.setAttribute('aria-pressed', x === b); });
    b.closest('.h-dias').querySelector('.h-elegido').innerHTML = detalle(JSON.parse(b.dataset.que)); return true;
  }
  /** La foto de un video, cuando llega después de abrir la hoja: se pone encima del dibujo sin volver a pintar nada. */
  function foto(el, video, url) { el.querySelectorAll('.h-cartel').forEach(c => { if (!url || c.dataset.foto !== video || c.querySelector('.h-foto')) return; const i = new Image(); i.className = 'h-foto h-llega'; i.alt = ''; i.onload = () => c.querySelector('.h-cara').after(i); i.src = url; }); }

  return { ficha, resumen, pagos, festejo, entra, toca, foto, jala };
})();
if (typeof module !== 'undefined') module.exports = Hoja;
