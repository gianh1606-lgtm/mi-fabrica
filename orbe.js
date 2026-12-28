// El ser de luz que aparece cuando él le habla a la aplicación: una gota de seda luminosa con dos ojitos. Sin librerías y sin nada de afuera.
// En el teléfono queda como «Orbe»; en las pruebas entra como módulo.
//
//   const o = Orbe.crea(lienzo);      // un elemento vacío y con tamaño: va mejor cuadrado, de 300 a 340 puntos. La luz se sale un poco de él, sin mover la página
//   o.estado('escucha');              // duerme · abre · escucha · piensa · contesta · calla · falla
//   o.nivel(.6);                      // la fuerza de la voz, de 0 a 1, cuantas veces se quiera; si no llega, se mueve solo
//   o.palabra();                      // un latidito por palabra
//   o.color('#2fe388');               // sin nada, vuelve al verde de la aplicación
//   o.para();                         // deja de dibujar y suelta todo; después ya no hace nada
//
// Gasta poco: el resplandor y las ondas se dibujan una vez y solo se estiran; lo único que se pinta en cada cuadro es la gota.
// Se detiene solo si no se ve, si la página pasa al fondo o si él pidió menos movimiento (ahí queda quieto y cambia con un fundido).
'use strict';
const Orbe = (() => {
  const g = globalThis, VERDE = '#2fe388', BORDE = 1.5, HALO = 2.75, NITIDEZ = 3, TOPE = 760, RADIO = .31;
  const tope = (x, a, b) => Math.max(a, Math.min(b, x)), mezcla = (a, b, k) => a + (b - a) * k, hacia = (v, dt) => 1 - Math.exp(-dt * v);
  const resorte = (x, v, m, k, c, dt) => { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { v += (-k * (x - m) - c * v) * h; x += v * h; } return [x, v]; };

  // ── Cómo está en cada estado. talla y alto: tamaño y cuánto baja; luz: el cuerpo; halo: el resplandor; ladea: grados; ondas: 1 salen, -1 entran;
  //    ojo: cuán abierto; curva: 1 contento, -1 dormido; pena: ojitos caídos; ritmo: qué tan rápido corre la seda; foto: el momento que se ve si está quieto ──
  const DEBE = { talla: 1, alto: 0, luz: 1, halo: 1, gris: 0, ladea: 0, corre: 0, ondas: 0, tiembla: 0, gira: 0, ojo: 1, curva: 0, pena: 0, aplasta: 0, ritmo: 1, respira: .012, mira: [0, 0], foto: 20 };
  const ESTADOS = {
    duerme: { talla: .84, alto: .05, luz: .60, halo: .42, ojo: 0, curva: -1, ritmo: .4, respira: .034, aplasta: .035, mira: [0, .35] },
    abre: { talla: 1.02, halo: 1.15, ojo: 1.12, mira: [0, -.15] },
    escucha: { talla: 1.03, halo: 1.1, ladea: -11, corre: .07, ondas: -1, tiembla: .15, ojo: 1.14, mira: [-.25, -.42] },
    piensa: { talla: .95, luz: 1.10, halo: 1.3, gira: 1, tiembla: .08, ojo: .82, ritmo: 3.6, mira: [.5, -.75] },
    contesta: { halo: 1.15, ondas: 1, tiembla: .10, ojo: 1, ritmo: 1.5, mira: [0, -.12] },
    calla: { talla: .97, halo: .9, ojo: 0, curva: 1, ritmo: .8, respira: .02 },
    falla: { talla: .84, alto: .13, luz: .62, halo: .26, gris: .76, ojo: .74, pena: 1, ritmo: .22, respira: .016, aplasta: .07, mira: [0, .75] },
  };
  for (const k in ESTADOS) ESTADOS[k] = { ...DEBE, ...ESTADOS[k] };
  const NUMEROS = Object.keys(DEBE).filter(k => typeof DEBE[k] === 'number' && !['ojo', 'curva', 'foto', 'talla', 'ladea'].includes(k));

  // ── Los colores: cinco luces por ser. Las del verde están afinadas a mano; las de otro color guardan la misma distancia entre ellas ──
  const aLab = h => {
    const [r, v, b] = [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
    const l = Math.cbrt(.4122214708 * r + .5363325363 * v + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * v + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * v + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  };
  const aRgb = ([L, a, b]) => {
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(c => tope(c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055, 0, 1));
  };
  const BASE = ['#00301c', '#00b259', '#0fd6c0', '#b4ffd2', VERDE].map(aLab), GRIS = ['#15161b', '#565b67', '#7d8493', '#c9cfdb', '#8a90a0'].map(aLab);
  function paleta(hex) {
    let h = String(hex || '').trim().toLowerCase();
    if (/^#[\da-f]{3}$/.test(h)) h = '#' + [...h.slice(1)].map(c => c + c).join('');
    if (!/^#[\da-f]{6}$/.test(h)) return null;
    if (h === VERDE) return BASE.map(c => [...c]);
    const pol = c => [c[0], Math.hypot(c[1], c[2]), Math.atan2(c[2], c[1])], n = pol(aLab(h)), u = pol(BASE[4]), azul = n[2] < -1.2 && n[2] > -2.6 ? -1 : 1;
    const L = tope(n[0], .5, .86);
    return BASE.map((c, i) => { const p = pol(c), giro = i === 2 ? .62 * azul : 0, l = i === 3 ? .93 : p[0] * mezcla(L / u[0], 1, .35), C = n[1] * (i === 3 ? .42 : p[1] / u[1]), t = n[2] + giro; return [l, C * Math.cos(t), C * Math.sin(t)]; });
  }

  // ── La gota: seda de luz por dentro, un borde encendido y, al pensar, una luz que le da la vuelta ──
  const SOMBRA = `precision highp float;
uniform vec2 uC,uJ;uniform float uR,uT,uE,uP,uG,uV,uL,uB2,uQ;uniform vec3 uA,uB,uK,uH;
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
float n3(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);vec2 o=vec2(0.,1.);
 return 1.5*mix(mix(mix(dot(h33(i),f),dot(h33(i+o.yxx),f-o.yxx),u.x),mix(dot(h33(i+o.xyx),f-o.xyx),dot(h33(i+o.yyx),f-o.yyx),u.x),u.y),
 mix(mix(dot(h33(i+o.xxy),f-o.xxy),dot(h33(i+o.yxy),f-o.yxy),u.x),mix(dot(h33(i+o.xyy),f-o.xyy),dot(h33(i+o.yyy),f-o.yyy),u.x),u.y),u.z);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
 vec2 p=(gl_FragCoord.xy-uC)/uR,p0=p;p*=vec2(1.-uQ*.6,1.+uQ);
 float L=length(p);if(L>1.5){gl_FragColor=vec4(0.);return;}
 float th=atan(p.y,p.x);vec2 d=p/max(L,1e-4);
 float o=n3(vec3(d*.8,uT*.22))*.045;
 o+=uE*(.050*sin(2.*th+uT*2.1)*sin(uT*3.1)+.042*sin(3.*th-uT*1.7+1.)+.026*sin(4.*th+uT*3.3)*cos(uT*2.3)+.016*sin(5.*th-uT*4.1)+.03);
 float b0=1.+o,r=L/b0,px=1.25/uR,gi=pow(max(0.,.5+.5*cos(th-uG)),5.)*uP;
 vec3 col=vec3(0.);float a=0.;
 if(r<1.+px*2.){
  float rr=min(r,1.),z=sqrt(max(0.,1.-rr*rr));
  vec2 pp=rot(uP*(1.-rr)*2.6)*p/b0;vec3 N=vec3(p/b0,z),q=vec3(pp,z);
  q.xz=rot(uT*.17)*q.xz;q.yz=rot(uT*.12+.6)*q.yz;
  float t=uT*.18;
  vec2 w2=vec2(n3(q*.8+vec3(0.,0.,t)),n3(q*.8+vec3(5.2,1.3,-t)));vec3 w=vec3(w2,(w2.x-w2.y)*.7);
  float f=n3(q*.75+w*.62+vec3(0.,t,0.)),g=n3(q*.6-w*.5+vec3(3.,t,1.));
  float fi=f*2.7+g*1.2+dot(N,vec3(1.5,1.1,.7))*1.5+uT*.24,s=pow(.5+.5*sin(fi),2.),s2=pow(.5+.5*sin(fi*2.1+1.3),5.);
  float ab=-N.y;
  vec3 b=mix(uA,uB,clamp(smoothstep(-1.,.9,g*.9+f*.5+ab*.55)+s*.12,0.,1.));
  b=mix(b,uK,smoothstep(-.25,.95,ab+w.x*.55)*.72);
  b+=uH*(s*.13+s2*.12)*(.32+.68*rr);
  b+=uH*pow(max(0.,ab*.62+z*.22+.06),2.)*.46;
  float fr=pow(1.-z,1.7);
  b+=mix(uB,uH,.28+.6*fr)*fr*(.88+.30*ab);
  b+=uH*gi*(fr*1.1+.10*rr);
  vec3 lz=normalize(vec3(-.40,.76,.50));float br=max(dot(N,lz),0.);
  b+=uH*(pow(br,26.)*.30+pow(br,5.)*.05);
  vec2 e1=(p0-uJ-vec2(-.31,0.))*vec2(1.5,1.),e2=(p0-uJ-vec2(.31,0.))*vec2(1.5,1.);
  b+=uH*(exp(-dot(e1,e1)*22.)+exp(-dot(e2,e2)*22.))*.17;
  b*=uB2;col=mix(b,b*1.06+.03,uL);a=1.-smoothstep(1.-px,1.+px,r);
 }
 float e=max(r-1.,0.),ha=clamp((.40+.45*gi)*exp(-e*8.5)*uV*mix(1.,.6,uL)*(1.+.4*uE)*(1.-smoothstep(1.2,1.5,L)),0.,1.);
 vec3 rgb=mix(mix(uB,uH,.5*exp(-e*9.)*(1.-uL))*ha,clamp(col,0.,1.),a);float al=mix(ha,1.,a);
 rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*al;
 gl_FragColor=vec4(rgb,al);
}`;
  const DATOS = ['uC', 'uJ', 'uR', 'uT', 'uE', 'uP', 'uG', 'uV', 'uL', 'uB2', 'uQ', 'uA', 'uB', 'uK', 'uH'];

  const nada = () => {}, MUDO = { estado: nada, nivel: nada, palabra: nada, color: nada, para: nada };
  const crea = lienzo => { try { return lienzo && g.document && lienzo.appendChild ? nace(lienzo) : { ...MUDO }; } catch { return { ...MUDO }; } };

  function nace(lienzo) {
    const doc = lienzo.ownerDocument, molde = doc.createElement('div'); molde.innerHTML = '<svg></svg>'; const SVG = molde.firstChild.namespaceURI;
    const pon = (tipo, papa, estilo) => { const e = doc.createElement(tipo); Object.assign(e.style, { position: 'absolute', left: '50%', top: '50%', pointerEvents: 'none' }, estilo); papa.append(e); return e; };
    const medio = q => { try { return g.matchMedia(q); } catch { return { matches: false }; } }, claro = medio('(prefers-color-scheme: light)'), menos = medio('(prefers-reduced-motion: reduce)');

    const suelto = g.getComputedStyle && g.getComputedStyle(lienzo).position === 'static', posAntes = lienzo.style.position;
    if (suelto) lienzo.style.position = 'relative';
    // «contain: layout» hace que la luz que se sale no le abra barras a la página
    const caja = pon('div', lienzo, { left: '0', top: '0', width: '100%', height: '100%', contain: 'layout style', userSelect: 'none' });
    caja.setAttribute('aria-hidden', 'true');
    const cuerpo = pon('div', caja, { width: '0', height: '0', willChange: 'transform' });
    const halo = pon('canvas', cuerpo, { willChange: 'transform,opacity' }), ondas = [0, 1, 2].map(() => pon('canvas', cuerpo, { willChange: 'transform,opacity', opacity: '0' }));
    const previo = pon('div', cuerpo, { borderRadius: '50%' }), tela = pon('canvas', cuerpo, { opacity: '0', transition: 'opacity .25s' });
    const cara = doc.createElementNS(SVG, 'svg'); Object.assign(cara.style, { position: 'absolute', overflow: 'visible', pointerEvents: 'none', fill: '#fff', stroke: 'none' }); cuerpo.append(cara);
    const ojos = [-1, 1].map(s => { const q = doc.createElementNS(SVG, 'rect'), c = doc.createElementNS(SVG, 'path'); c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-linecap', 'round'); c.style.display = 'none'; cara.append(q, c); return { s, q, c, ve: 0 }; });

    // ── Cómo está ahora ──
    let nombre = 'duerme', E = ESTADOS.duerme, vivo = true, seVe = true, R = 0, pide = 0, antes = 0, desde = 0, salta = 0, lento = 0, cuenta = 0, nitidez = NITIDEZ, reloj = 0;
    let meta = BASE, col = BASE.map(c => [...c]), pintado = '', luzEn = 0, rgb = [];
    const v = { ...E, vt: 0, ojo: 0, vo: 0, vl: 0, tb: 0, golpe: 0, voz: 0, t: 20, fase: 0, giro: 1, mx: 0, my: .3, onda: 0, da: 1, resp: 0 };
    let voz = 0, vozEn = -1e9, guino = 3, saca = 0, sx = 0, sy = 0;
    const quieto = () => !!menos.matches, ya = () => (g.performance ? g.performance.now() : Date.now()) / 1000;

    // ── La tarjeta de video, si hay ──
    let gl = null, P = null, U = null, enlace = null;
    function prende() {
      U = null; gl = null; tela.style.opacity = '0'; previo.style.display = '';
      try {
        gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
        if (!gl) return;
        const arma = (t, x) => { const o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); gl.attachShader(P, o); };
        P = gl.createProgram(); enlace = gl.getExtension('KHR_parallel_shader_compile');
        arma(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); arma(gl.FRAGMENT_SHADER, SOMBRA); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P);
      } catch { gl = null; }
    }
    function lista() {      // sin trabar la entrada: se pregunta en cada cuadro si ya terminó de prepararse
      if (U) return true;
      if (!gl || (enlace && !gl.isContextLost() && !gl.getProgramParameter(P, enlace.COMPLETION_STATUS_KHR))) return false;
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { gl = null; return false; }
      gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = {}; for (const n of DATOS) U[n] = gl.getUniformLocation(P, n);
      return true;
    }

    // ── El resplandor y la onda: se dibujan una vez por color y después solo se estiran ──
    const css = (c, a = 1) => `rgba(${c.map(x => Math.round(x * 255)).join(',')},${a})`;
    function pintaLuz() {
      const N = 288, x = halo.getContext('2d'), L = claro.matches; halo.width = halo.height = N; if (!x) return;
      const im = x.createImageData(N, N), D = im.data, [, B, , H] = rgb;
      for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i += 4) {
        const l = Math.hypot(k - N / 2 + .5, j - N / 2 + .5) / (N / 2) * HALO, e = Math.max(l - 1, 0), f = tope((HALO - l) / (HALO * .5), 0, 1);
        const a = (.29 * Math.exp(-e * 2.9) + .15 * Math.exp(-e * 1.05)) * f * f * (3 - 2 * f) * (L ? .8 : 1), m = L ? 0 : .18 * Math.exp(-e * 5);
        for (let c = 0; c < 3; c++) D[i + c] = mezcla(B[c], H[c], m) * 255;
        D[i + 3] = a * 255 + Math.random();
      }
      x.putImageData(im, 0, 0);
      const M = 520; for (const o of ondas) { o.width = o.height = M; const y = o.getContext('2d'); if (!y) continue; const r = M / 2 - 14; for (const [w, a] of [[16, .07], [9, .13], [3.4, .85]]) { y.beginPath(); y.arc(M / 2, M / 2, r, 0, 7); y.lineWidth = w; y.strokeStyle = css(L ? B : rgb[4], a); y.stroke(); } }
      previo.style.background = `radial-gradient(circle at 34% 20%, ${css(H, .45)}, transparent 32%), radial-gradient(circle at 50% 36%, ${css(B)} 30%, ${css(rgb[2])} 76%, ${css(H)} 100%)`;
    }
    const talla = (e, w) => Object.assign(e.style, { width: w + 'px', height: w + 'px', marginLeft: -w / 2 + 'px', marginTop: -w / 2 + 'px' });
    function mide() {
      const n = Math.min(lienzo.clientWidth, lienzo.clientHeight || lienzo.clientWidth) * RADIO; if (!(n > 4)) { R = 0; return; }
      R = n; const w = 2 * R * BORDE, px = Math.round(Math.min(w * Math.min(g.devicePixelRatio || 1, nitidez), TOPE));
      if (tela.width !== px) tela.width = tela.height = px;
      talla(tela, w); talla(halo, 2 * R * HALO); talla(previo, 2 * R); ondas.forEach(o => talla(o, 2 * R * 520 / 492));
      cara.setAttribute('width', 2 * R); cara.setAttribute('height', 2 * R); cara.setAttribute('viewBox', '-1 -1 2 2'); Object.assign(cara.style, { left: -R + 'px', top: -R + 'px' });
    }

    // ── Un cuadro ──
    function avanza(dt, t) {
      const fijo = quieto();
      for (const k of NUMEROS) v[k] += (E[k] - v[k]) * (fijo ? 1 : hacia(k === 'gris' || k === 'luz' ? 3.2 : 5, dt));
      if (fijo) { Object.assign(v, { talla: E.talla, ojo: E.ojo, curva: E.curva, ladea: E.ladea, golpe: 0, voz: nombre === 'contesta' ? .5 : .2, t: E.foto, fase: .62, resp: 0, giro: nombre === 'piensa' ? 1.1 : 0, mx: E.mira[0], my: E.mira[1], tb: E.tiembla, onda: Math.abs(E.ondas), da: E.ondas || 1 }); }
      else {
        [v.talla, v.vt] = resorte(v.talla, v.vt, E.talla, 170, 15, dt);
        [v.ladea, v.vl] = resorte(v.ladea, v.vl, E.ladea + (nombre === 'escucha' ? 2.2 * Math.sin(t * .9) : nombre === 'contesta' ? 3 * Math.sin(t * 1.5) : nombre === 'piensa' ? 5 * Math.sin(t * 1.1) : 0), 90, 12, dt);
        // La voz: la de verdad si llegó hace poco; si no, una inventada con el ritmo de quien habla
        const habla = nombre === 'contesta', oye = nombre === 'escucha', sabe = t - vozEn < .5;
        const sola = habla ? tope(.42 + .34 * Math.sin(t * 13.1) * Math.sin(t * 2.7 + 1) + .26 * Math.sin(t * 7.3), 0, 1) * (Math.sin(t * 1.15) > -.86 ? 1 : .2) : oye ? .14 + .10 * Math.sin(t * 2.3) : 0;
        const suena = habla || oye ? (sabe ? voz : sola) : 0; v.voz += (suena - v.voz) * hacia(suena > v.voz ? 26 : 9, dt);
        v.golpe *= Math.exp(-dt * 4.2);
        const e = Math.max(E.tiembla + v.voz * (habla ? .62 : .42), v.golpe); v.tb += (e - v.tb) * hacia(e > v.tb ? 22 : 7, dt);
        v.t += dt * (v.ritmo + v.tb * 1.1); v.fase = (v.fase + dt * (.34 + v.voz * .12)) % 1; v.giro -= dt * 4.6 * v.gira;
        v.resp = Math.sin((t - desde) * (nombre === 'duerme' ? 1.25 : nombre === 'falla' ? .95 : 1.9)) * v.respira;
        v.onda += (Math.abs(E.ondas) - v.onda) * hacia(4, dt); if (E.ondas) { if (v.da !== E.ondas && v.onda < .4) v.da = E.ondas; else if (v.da !== E.ondas) v.onda *= Math.exp(-dt * 14); }
        // Los ojitos: parpadean y buscan
        let abre = E.ojo; if (abre > .3) { if (t > guino) { abre = 0; if (t > guino + .10) guino = t + (nombre === 'escucha' ? 2.6 : 1.8) + Math.random() * 3.4; } } else guino = t + 1.6;
        [v.ojo, v.vo] = resorte(v.ojo, v.vo, abre, 620, 32, dt);
        v.curva += ((v.ojo < .16 ? E.curva : 0) - v.curva) * hacia(14, dt);
        if (t > saca) { saca = t + .8 + Math.random() * 1.6; sx = (Math.random() - .5) * .5; sy = (Math.random() - .5) * .3; }
        const suelta = E.ojo > .3 ? (nombre === 'falla' ? .3 : 1) : 0, gx = nombre === 'piensa' ? .55 * Math.sin(t * 1.4) : E.mira[0] + sx * suelta, gy = E.mira[1] + sy * suelta;
        v.mx += (gx - v.mx) * hacia(9, dt); v.my += (gy - v.my) * hacia(9, dt);
      }
      const k = fijo ? 1 : hacia(7, dt); col.forEach((c, i) => { for (let j = 0; j < 3; j++) c[j] += (meta[i][j] - c[j]) * k; });
    }
    function dibuja() {
      if (!R) return;
      const firma = col.map(c => c.map(x => x.toFixed(2))).join() + claro.matches;
      if (firma !== pintado && (quieto() || !pintado || ya() - luzEn > .1)) { pintado = firma; luzEn = ya(); rgb = col.map(aRgb); pintaLuz(); }
      const tono = v.gris > .004 ? col.map((c, i) => aRgb(c.map((x, j) => mezcla(x, GRIS[i][j], v.gris)))) : col.map(aRgb), L = claro.matches, s = Math.max(.05, v.talla + v.resp + v.tb * .02), r = R * s, a = v.ladea * Math.PI / 180;
      cuerpo.style.transform = `translate3d(${(v.corre * R).toFixed(2)}px,${(v.alto * R - v.resp * R * .5).toFixed(2)}px,0)`;
      halo.style.transform = `scale(${(s * (1 + v.tb * .10)).toFixed(4)})`; halo.style.opacity = tope(v.halo * (.80 + .35 * v.tb) * (1 - v.gris * .55), 0, 1).toFixed(3);
      ondas.forEach((o, i) => { const k = (v.fase + i / 3) % 1, q = v.da < 0 ? 1 - k : k, z = v.onda * (1 - q) ** 2 * tope(q / .12, 0, 1) * (L ? .55 : .52) * (.75 + v.voz * .7); o.style.opacity = z.toFixed(3); if (z > .002) o.style.transform = `scale(${(s * (1.06 + q * .95)).toFixed(4)})`; });
      // Dónde caen los ojos, ya con la cabeza ladeada
      const lx = v.mx * .17 + Math.sin(a) * .22, ly = v.my * .15 + v.pena * .03;
      if (lista()) {
        const n = tela.width, c = n / 2; gl.viewport(0, 0, n, n); gl.uniform2f(U.uC, c, c); gl.uniform2f(U.uJ, lx, -ly); gl.uniform1f(U.uR, r * n / (2 * R * BORDE));
        for (const [k, x] of [['uT', v.t], ['uE', tope(v.tb, 0, 1.1)], ['uP', v.gira], ['uG', v.giro], ['uV', v.halo * (1 - v.gris * .5)], ['uL', L ? 1 : 0], ['uB2', L ? mezcla(v.luz, 1, .45) : v.luz], ['uQ', v.aplasta]]) gl.uniform1f(U[k], x);
        ['uA', 'uB', 'uK', 'uH'].forEach((k, i) => gl.uniform3fv(U[k], tono[i])); gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (tela.style.opacity !== '1') { tela.style.opacity = '1'; previo.style.display = 'none'; }
      } else { previo.style.transform = `scale(${(s * (1 + v.aplasta * .5)).toFixed(3)},${(s * (1 - v.aplasta)).toFixed(3)})`; previo.style.opacity = tope(v.luz, .4, 1).toFixed(2); previo.style.filter = v.gris > .05 ? `grayscale(${v.gris.toFixed(2)})` : ''; }
      // La cara
      const ab = tope(v.ojo, 0, 1.25), f = x => (x * s).toFixed(4), curva = Math.abs(v.curva) > .02 && ab < .3;
      cara.style.transform = `rotate(${v.ladea.toFixed(2)}deg)`; cara.style.opacity = mezcla(1, .82, v.gris).toFixed(2);
      for (const o of ojos) {
        const x = o.s * .31 + lx, w = mezcla(.27, .158, Math.min(1, ab * (1 + .35 * v.pena))), h = mezcla(.062, .40, ab) * (1 + v.voz * (nombre === 'contesta' ? .10 : 0));
        if (o.ve !== curva) { o.ve = curva; o.q.style.display = curva ? 'none' : ''; o.c.style.display = curva ? '' : 'none'; }
        if (curva) { const c = v.curva, y = ly + (c < 0 ? .02 : 0); o.c.setAttribute('d', `M${f(x - .135)} ${f(y + .055 * c)}C${f(x - .105)} ${f(y - .125 * c)} ${f(x + .105)} ${f(y - .125 * c)} ${f(x + .135)} ${f(y + .055 * c)}`); o.c.setAttribute('stroke-width', f(mezcla(.062, c < 0 ? .072 : .105, Math.abs(c)))); }
        else { o.q.setAttribute('x', f(x - w / 2)); o.q.setAttribute('y', f(ly - h / 2)); o.q.setAttribute('width', f(w)); o.q.setAttribute('height', f(h)); o.q.setAttribute('rx', f(Math.min(w, h) / 2)); o.q.setAttribute('transform', v.pena > .01 ? `rotate(${(-o.s * 17 * v.pena).toFixed(1)} ${f(x)} ${f(ly)})` : ''); }
      }
    }
    function cuadro() {
      pide = 0; if (!vivo) return;
      const t = ya(), pasa = t - antes;
      try {
        // Si el teléfono se cansa, menos detalle. Dormido o triste basta la mitad de los cuadros
        if (pasa < .2 && ++cuenta > 90) { lento = mezcla(lento, pasa, .03); if (lento > .042 && nitidez > 1) { nitidez = Math.max(1, nitidez - 1); lento = 0; cuenta = 0; mide(); } }
        antes = t; salta += pasa;
        const calmo = t - desde > 1.6 && (nombre === 'duerme' || nombre === 'falla');
        if (!calmo || salta > .028) { avanza(tope(salta, .001, .05), t); salta = 0; dibuja(); }
      } catch { /* un cuadro perdido no es motivo para molestar a nadie */ }
      sigue();
    }
    const puede = () => vivo && seVe && R > 0 && !doc.hidden;
    function sigue() { if (!pide && puede() && !quieto()) pide = g.requestAnimationFrame(cuadro); }
    function foto() { if (!vivo || !R) return; try { avanza(.016, ya()); dibuja(); if (gl && !U) { clearTimeout(reloj); reloj = setTimeout(foto, 60); } } catch { /* queda como estaba */ } }
    function despierta() { if (!puede()) { if (pide) g.cancelAnimationFrame(pide); pide = 0; return; } if (quieto()) return foto(); antes = ya(); salta = 0; sigue(); }
    function funde() { clearTimeout(reloj); caja.style.transition = 'opacity .16s ease-in'; caja.style.opacity = '0'; reloj = setTimeout(() => { foto(); caja.style.transition = 'opacity .32s ease-out'; caja.style.opacity = '1'; }, 170); }

    // ── Lo que lo hace detenerse y volver ──
    const suelta = [], oye = (o, q, f) => { if (o && o.addEventListener) { o.addEventListener(q, f); suelta.push(() => o.removeEventListener(q, f)); } };
    oye(doc, 'visibilitychange', despierta); oye(g, 'pageshow', despierta); oye(menos, 'change', () => { caja.style.opacity = '1'; despierta(); }); oye(claro, 'change', despierta);
    oye(tela, 'webglcontextlost', e => { e.preventDefault(); gl = U = null; tela.style.opacity = '0'; previo.style.display = ''; }); oye(tela, 'webglcontextrestored', () => { if (vivo) { prende(); despierta(); } });
    const remide = () => { if (vivo) { mide(); despierta(); } };
    if (g.ResizeObserver) { const o = new g.ResizeObserver(remide); o.observe(lienzo); suelta.push(() => o.disconnect()); } else oye(g, 'resize', remide);
    if (g.IntersectionObserver) { const o = new g.IntersectionObserver(l => { seVe = l[l.length - 1].isIntersecting; despierta(); }); o.observe(lienzo); suelta.push(() => o.disconnect()); }
    desde = antes = ya(); guino = desde + 2.4; prende(); mide(); despierta();

    const seguro = f => (...a) => { if (vivo) try { f(...a); } catch { /* nunca le falla a la pantalla */ } };
    return {
      estado: seguro(q => {
        if (!Object.prototype.hasOwnProperty.call(ESTADOS, q) || q === nombre) return;
        nombre = q; E = ESTADOS[q]; desde = ya(); guino = desde + 1.8;
        if (quieto()) return puede() ? funde() : foto();
        if (q === 'abre') { v.talla = Math.min(v.talla, .30); v.vt = 5; v.ojo = 0; v.vo = 0; v.golpe = .9; }      // nace de un punto de luz
        else if (q === 'escucha') v.golpe = Math.max(v.golpe, .6);
        else if (q === 'calla') { v.golpe = Math.max(v.golpe, .5); v.vt += .8; }
        else if (q === 'falla') v.vt -= 1.2;
        despierta();
      }),
      nivel: seguro(n => { n = +n; if (Number.isFinite(n)) { voz = tope(n, 0, 1); vozEn = ya(); } }),
      palabra: seguro(() => { if (quieto()) return; v.golpe = Math.max(v.golpe, .55 + Math.random() * .3); v.vt += .55; }),
      color: seguro(h => { const p = paleta(h || VERDE); if (p) { meta = p; if (quieto()) foto(); } }),
      para: () => {
        if (!vivo) return; vivo = false; clearTimeout(reloj);
        try { if (pide) g.cancelAnimationFrame(pide); suelta.forEach(f => f()); const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch { /* ya no importa */ }
        gl = U = P = null; caja.remove(); for (const c of [tela, halo, ...ondas]) c.width = c.height = 0; if (suelto) lienzo.style.position = posAntes;
      },
    };
  }
  return { crea };
})();
if (typeof module !== 'undefined') module.exports = Orbe;
