// Lo que la aplicación entiende de lo que él dice y lo que contesta ahí mismo, sin inteligencia artificial: palabras, no adivinanzas.
// Al instante va solo lo corto y claro. Lo largo viaja entero, como pedido. Si no está segura, pregunta. Ningún número sale de aquí si no vino del Panel.
// En el teléfono queda como «Charla»; en las pruebas entra como módulo.
'use strict';
const Charla = (() => {
  const L = typeof Logica === 'undefined' ? require('./logica.js') : Logica;      // la cuenta del camino a cobrar y de los días asegurados es la misma que la de la hoja: lo que se oye y lo que se ve no se contradicen
  const SEG = 1000, MIN = 60 * SEG, HORA = 60 * MIN, DIA = 24 * HORA, PALABRAS_MAX = 25, FRESCO = 10 * MIN;
  const CORTO = { palabras: 14, letras: 100 };      // más que eso no se contesta de memoria: va entero
  const PEDIDO_MAX = 600, DICTADO_MAX = 3000;       // lo que acepta «pedir» en panel.gs, y lo que se oye antes de cortar: lo que pasa de 600 no se corta, se lleva entero a su chat
  const NOMBRES = { llamastro: 'Llamastro', soplon: 'Tuerca', tribunal: 'Tribunal' }, REDES = { youtube: 'YouTube', facebook: 'Facebook', tiktok: 'TikTok' };
  const lista = (...l) => l.join('|');
  /** ¿La frase entera se arma con esas piezas? Frases de nueve palabras como mucho: con texto repetido (el dictado a veces lo hace) una expresión así no acabaría nunca. */
  const entera = l => { const x = new RegExp(`^(?:(?:${l})(?: |$))+$`); return { test: t => t.split(' ').length <= 9 && x.test(t) }; };

  // ── Lo dictado llega con tildes o sin ellas, con «¿» o sin él: se compara sin nada de eso ──
  const plano = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  // Dedazos y mañas del dictado que cambian el sentido: «para rodo» es «para todo»; «hazl o», «hazlo»; «cuánto cubo me queda», «cupo»
  const DEDAZOS = [[/\brodo\b/g, 'todo'], [/\bt[ai]das\b/g, 'todas'], [/\bha[zs] ?l ?o\b(?! que\b)/g, 'hazlo'], [/\bhaz (\w{2,}[ai]do|hecho|puesto|visto|dicho)\b/g, 'has $1'], [/\bcubos?\b(?=.*\b(queda|google|claude)\b)/g, 'cupo'], [/\bcom[eo]? (?=[bv]a[sn]?\b)/g, 'como '], [/\bcomo b(?=a[sn]?\b)/g, 'como v'], [/\b[vb][eio]d[ei]o(?=s?\b)/g, 'video'], [/\bq\b/g, 'que'], [/\b(xq|pq|porq)\b/g, 'por que'], [/\b(\w+)( \1)+\b/g, '$1']];
  const claro = t => DEDAZOS.reduce((x, [a, b]) => x.replace(a, b), plano(t));
  const cuantas = t => String(t).split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length;
  // Lo que dice antes, en medio o después de decir lo que quiere. Se quita solo si queda algo
  const MULETILLA = /^(oye|oiga|mira|a ver|bueno|ya|ok|okey|hola|buenas|buenos dias|buenas tardes|buenas noches|porfa|porfavor|por favor|claude|fabrica|eh+|mm+|este|ahora|entonces|y|pues|o sea|osea|sabes|tambien|ademas|pero|disculpa|perdon|la verdad|en verdad|digamos|una (pregunta|consulta|cosa)|te (pregunto|consulto)|solo|solamente|nada mas|dime|dame|digame|pasame|cuentame|muestrame|ensename|(revisa|fijate|ve|verifica|averigua|checa)(?= (cuant|como|que|cual|cuando|si))|quiero (saber|ver|escuchar|oir|que me (digas|cuentes|muestres))(?! (mas|menos|otr[oa]s?|que))|queria (saber|ver)|si (puedes|se puede)|quisiera (saber|ver)(?! (mas|menos|otr[oa]s?))|necesito saber|me gustaria (saber|ver)(?! (mas|menos|otr[oa]s?|las? de))|(me )?(puedes|podrias) (decir|contar|mostrar)(me)?|si me puedes decir) (?=\S)/;
  const EN_MEDIO_NADA = / (?:o sea|osea|porfa|porfavor|por favor|digamos|me entiendes|eh+|mm+|pues) (?=\S)/g;
  const COLA = /(?<!^muchas) (porfa|porfavor|por favor|gracias|pues|ya|nomas|no mas|senor|causa|hermano|bro|pe|no|o que|etcetera|(?:pero|y) (?:sigue|no pares|continua)(?: \w+){0,3})$/;
  function limpia(t) {
    let x = claro(t).replace(EN_MEDIO_NADA, ' ');
    for (let i = 0; i < 8 && MULETILLA.test(x); i++) x = x.replace(MULETILLA, '').trim();
    for (let i = 0; i < 4 && COLA.test(x); i++) x = x.replace(COLA, '');
    return x;
  }

  const CANAL = [['llamastro', /\b((ll|y|j)ama ?(a )?[cm]?a?e?s? ?tros?|la llama|la llamita)\b/], ['soplon', /\b(tuercas?|puercas? y [cs]ia|tuertas? y [cs]ia|turcas? y [cs]ia)\b/], ['tribunal', /\b(tribunal(es)?|la juez(a)?|capi|capy|kapi|capibara|carpincho)\b/]];
  const RED = [['youtube', /\b(you ?tu(be?|ve)?|yutub?e?|yt)\b/], ['facebook', /\b(face(book)?|feis(buk)?|fb)\b/], ['tiktok', /\b(ti[ck]k? ?t[oa][ck]k?)\b/], ['instagram', /\b(instagram|insta|ig)\b/]];
  const halla = (l, t) => { const van = l.filter(([, r]) => r.test(t)); return van.length === 1 ? van[0][0] : null; };
  const CUANDO = [['ayer', /\bayer\b/], ['pasado', /\bpasado manana\b/], ['manana', /(?<!\bla )\bmanana\b/], ['semana', /\b(semana|siete dias|7 dias|ultimos dias)\b/], ['total', /^(?!.*(?<!hasta )\bhoy\b).*\b(mes|total|hasta (ahora|hoy)|desde (que|siempre)|historico|acumulad[oa]s?|en toda la vida)\b/], ['hoy', /\bhoy\b/]];
  const CADA = /\b(todo|todos|todas|cada|las tres|los tres|separad[oa]s?|redes|canales|por (red|canal))\b/, POR_CANAL = /\b(cada canal|por canal|(los|mis|tres) canales)\b/;
  const SERVICIO = [['chatgpt', /\b(cha[tg]? ?g?[ptj]?[pt]t?|chat ?gepete|gepete|gpt|gtp|open ?ai)\b/], ['google', /\b(google|gugul|gugle|gogle)\b/], ['elevenlabs', /\b(eleven( ?la[bp]s?)?|(11|once)( ?(labs?|las))?|(la|las|de) voz|voces)\b/], ['claude', /\b(claude|anthropic)\b/]];

  // ── ¿Contesta que sí o que no? Se arma con piezas: tiene que ser un sí de principio a fin. «Sí, pero más corto» no aprueba nada: es un cambio ──
  const HACER = '(?:(?:autoriz|guard|us|quit|public|prueb|prob|sub|conect|program|cierr|encend|enciend|prend|apag|activ|sig|continu|avanc|avanz|mand|envi|pong|agreg|arm|instal|cambi|corrig|arregl|aplic|ejecut|empiez|empez|empiec|comienz|inici|lanz|confirm|constru|construy|pas|mont|levant|intent|configur|optimiz|termin|acab|complet|met|sac|borr|elimin|descarg|baj|investig|revis|cre|mejor|junt|separ|implement|incluy|repit|actualiz|abr|trabaj|organiz|grab|hag)(?:a|e|ue|an|en|uen|amos|emos|uemos)|pon|haz)(?:se)?(?:l[oa]s?)?';
  const SI_FUERTE = lista('s+i+p?', 'claro', 'dale', 'ok(?:ey|ay)?', 'perfecto', 'adelante', '(?:de )?acuerdo', 'por supuesto', 'obvi[oa](?:mente)?', 'correcto', 'exacto', 'excelente', 'genial', 'apruebo', 'aprobad[oa]', 'aprueba(?:l[oa]s?)?', 'acept(?:o|ado|ada)', 'de una', 'esta (?:muy )?bien', 'me parece(?: (?:muy |super )?(?:bien|perfecto|genial|excelente|buena idea))?', '(?:muy )?buena idea', 'hazl[oa]s?', 'hagamosl[oa]', 'procede', 'vale', '(?:te )?doy (?:mi )?permiso', 'tienes (?:mi )?permiso', 'autorizad[oa]', 'permiso concedido');
  const SI_FLOJO = lista('ya', 'listo', 'bueno', 'bien', 'me gustan?', 'me encantan?', 'chevere', 'bacan', 'vamos');
  const DE_ADORNO = lista('que si', 'l[oa] (?:apruebo|quiero|acepto)', 'quiero(?: es[oea])?', 'por ?favor', 'porfa', '(?:muchas )?gracias', 'pues', 'nomas', 'no mas', 'pe', 'ahora(?: mismo| ya)?', 'de una vez', 'hoy(?: mismo)?', '(?:a )?tod[oa]s?', 'a es[oea]', 'a est[ea]', 'a la propuesta', '(?:a )?l[oa]s (?:dos|tres|cuatro|cinco)', 'amb[oa]s', 'es[oea]s?', 'est[oea]s?', 'tu(?: mismo)?', 'tal cual', 'asi(?: mismo| nomas)?', 'como (?:dices|dijiste|esta)', 'lo que (?:dices|dijiste|propones)', 'no hay problema', 'sin problemas?', 'por que no', 'senor', 'claude', 'entonces', 'solo eso', 'de verdad');
  const NO_FUERTE = lista('no+p?', 'nones', 'nel', 'negativo', 'para nada', 'de ninguna manera', 'ni hablar', '(?:claro|obvio|por supuesto) que no', 'rechaz(?:o|ado|ada|al[oa])', 'descartal[oa]', 'que no');
  const NO_ADORNO = lista('(?:muchas )?gracias', 'por (?:ahora|hoy|favor|el momento)', 'porfa', 'todavia', 'aun', 'mejor', 'ahora', 'hoy', 'asi', 'pues', 'nomas', 'es[oea]', 'a es[oea]', '(?:a )?todo', 'nada', 'dejal[oa]s?(?: asi| ahi| nomas| igual| tal cual| como (?:esta|estan|estaba))?', 'l[oa] (?:hagas|hagan|quiero|apruebo)', '(?:hace falta|es necesario)', 'quiero', 'tampoco', 'senor', 'claude', 'de momento', 'esta vez');
  const PEGADITO = '[a-z]{2,}(?:a|e|i|on)(?:se)?l[oa]s?';      // tras un «sí», «constrúyela» no necesita estar en ninguna lista
  const TODO_SI = entera(lista(SI_FUERTE, SI_FLOJO, HACER, DE_ADORNO)), SI_Y_HAZ = { x: new RegExp(`^(?:s+i+p?|claro|dale|ok(?:ey|ay)?)(?: (?:${lista(SI_FUERTE, DE_ADORNO)}))* ${PEGADITO}(?: (?:${DE_ADORNO}))*$`), test(t) { return t.split(' ').length <= 9 && this.x.test(t); } }, CON_SI = new RegExp(`(?:^| )(?:${SI_FUERTE})(?: |$)`), ABRE_SI = new RegExp(`^(?:${SI_FUERTE}) `), ABRE_FLOJO = new RegExp(`^(?:${SI_FLOJO}|${HACER})(?: |$)`), ADORNADO = entera(lista(SI_FUERTE, SI_FLOJO, DE_ADORNO)), ABRE_ALGO = new RegExp(`^(?:${SI_FUERTE}|${SI_FLOJO})(?: |$)`), RESERVA_YA = /^((?:\S+ ){1,6}?)(?:pero|aunque|solo que|excepto|menos|salvo|sin|siempre y cuando|con la condicion)\b/, CON_RESERVA = { test: t => { const x = RESERVA_YA.exec(t); return !!x && ABRE_ALGO.test(x[1]) && ADORNADO.test(x[1].trim()); } }, SOLO_HACER = entera(lista(HACER, DE_ADORNO));
  const TODO_NO = entera(lista(NO_FUERTE, NO_ADORNO)), CON_NO = new RegExp(`(?:^| )(?:${NO_FUERTE})(?: |$)`);
  const RESERVA = /\b(pero|aunque|solo que|excepto|menos|salvo|sin|mejor|en vez|en lugar|siempre y cuando|condicion|cuando|despues|luego|mas tarde|manana|todavia|aun|antes|primero|no|ni|tampoco|cambi\w+|modific\w+|agreg\w+|anad\w+|ponle|quitale|tambien|ademas|otr[oa]s?|mas|distint[oa]|diferente|solo)\b/;
  const SI_CONDICION = /^si (puedes?|podrias|pudieras|quieres|quisieras|es|son|esta|estan|hay|hubiera|no|se|te|le|les|lo|la|los|las|me|tienes?|crees|salen?|van?|vas|fuera|funciona|cuesta|gasta|sirve|falta|acaso|alguien|algun|en|con|un|una|el)\b/;      // «si puedes, cambia el final» no es un sí
  /** 'si' o 'no' de principio a fin; 'si?' y 'no?' cuando lo parece y hay que preguntarle; 'cambio' si dice que sí con condiciones; o null. */
  function respuesta(texto) {
    const crudo = String(texto || ''), t = claro(crudo), n = cuantas(t);
    if (/[¿?]/.test(crudo) || !t) return null;
    if (CON_RESERVA.test(t)) return 'cambio';
    if (n > 9) return null;
    if (/^(si|no) o (no|si)$/.test(t)) return null;
    if (TODO_NO.test(t) && CON_NO.test(t) || /^(nada )?(dejal[oa]s?|que (se )?quede) (asi|igual|tal cual|como (esta|estan|estaba))( nomas| no mas| por favor| gracias)*$|^nada$|^ya no( quiero)?( gracias)?$/.test(t)) return 'no';
    const conTildeSi = /^[^\p{L}]*sí/iu.test(crudo) || /^[^\p{L}]*si\s*[,.;:!]/iu.test(crudo);
    if (TODO_SI.test(t) && (CON_SI.test(t) || ABRE_FLOJO.test(t))) return CON_SI.test(t) ? 'si' : 'si?';
    if (SI_Y_HAZ.test(t)) return 'si';
    if (!conTildeSi && SI_CONDICION.test(t)) return null;
    if (ABRE_SI.test(t)) return RESERVA.test(t.replace(ABRE_SI, '')) ? 'cambio' : n <= 5 ? 'si?' : null;
    if (/^(no (me )?(gustan?|convence|parece|interesa|sirven?|creo|lo veo)|eso no|no hace falta|olvidalo|cancela(lo)?)\b/.test(t) && n <= 6 && !/\b(pero|mejor|cambia|que)\b/.test(t)) return 'no?';
    return null;
  }

  // ── Parar: lo dice en serio y desde el teléfono no se puede. Nunca se le contesta como si ya estuviera hecho ──
  const PARA = lista('par(?:a|en|al[oa]|ale|enl[oa])', 'det(?:en(?:te|l[oa])?|engan(?:l[oa])?)', 'fren(?:a|en|al[oa])', 'apag(?:a|uen|al[oa])', 'paus(?:a|en|al[oa])', 'suspend(?:e|an|el[oa])', 'stop'), QUE_PARA = lista('todo', 'toda', 'todos', 'todas', 'eso', 'ya', 'ahora(?: mismo)?', 'la fabrica', 'los? (?:videos?|robot|canales)', 'las (?:tareas|tandas|publicaciones)', 'videos?', 'mas', 'nada', 'de (?:trabajar|publicar|subir(?: videos)?|hacer videos)', 'por (?:hoy|ahora|favor)', 'porfa', 'hoy', 'un rato', 'pues', 'claude', 'esta semana');
  const PARAR_ = new RegExp(`^(?:(?:${PARA})(?: (?:${QUE_PARA}))+|no (?:publiqu|sub|saqu|hag)(?:e|en|as|es|an) (?:nada|mas|ningun(?: video)?)(?: (?:${QUE_PARA}))*)$`), PARAR = { test: t => t.split(' ').length <= 9 && PARAR_.test(t) }, CALLA = /^(callate|calla|silencio|shh+|no hables|para|ya para|para ya|detente|stop)$/;

  // ── ¿Pregunta o manda? Un pedido va siempre a la fábrica, aunque nombre las vistas o un canal ──
  const INTERROGA = /^(que|cual|cuales|cuant[oa]s?|como|cuando|donde|quien|quienes|por que|a que|de que|en que|para que|para cuant[oa]s?|con que|hay|esta|estan|estas|has|tengo|tenemos|tienes|tiene|debo|sigue|sigues|siguen|falta|faltan|llegue|puedo|salio|salieron|subio|subieron|algun[oa]?|se (subio|publico|rompio)|me (necesitas|falta|faltan))\b/;
  const QUE_PREGUNTA = /^(a )?que (es|son|fue|eran?|hay|hubo|hora|dia|canal(es)?|videos?|red(es)?|tal|paso|pasa|pasan|pasando|ha|han|has|haces?|estas?|estan|andas?|sigue|sale|salen|salio|salieron|viene|toca|falta|faltan|necesitas|puedo|puedes|podemos|sabes|tengo|tenemos|tienes|hago|hacemos|dice|dices|dijiste|(me|te|se|le|nos) (falt|recomiend|cuent|v[ao]|aport|tra[ei]|sirv|conv|cobr|toca|di[cj]|pued|quier|deb|gast|parec|pas|sub|public|est|necesit|pid|ped|qued|sal|vien|ofrec|propon|hac|gust|dedic)\w*|propones|propuestas?|apruebo|opinas|significa|quiere|quieres|onda|numeros|novedad(es)?|pagos?|debo|tan|mas|van?|voy|vas|sirve|cuesta|crees|recomiendas|porcentaje|tema|suscripciones|poc[oa]s?|much[oa]s?|buen[oa]?s?|mal[oa]?s?|bien|bonit[oa]s?|lind[oa]s?|fe[oa]s?|rar[oa]s?|pena|lastima|car[oa]|lent[oa]|rapido|aburrid[oa]s?|chevere|genial|bacan|risa|miedo|increible|grande)\b/;
  const QUIERE = /^(yo )?(quiero|quisiera|necesito|me gustaria|me encantaria|prefiero|te pido|hay que|tienes que|tienen que|deberias|deberian|deberiamos|no quiero|deja de|dejen de|basta de|ya no|no (hagas|hagan|pongas|pongan|subas|suban|publiques|uses|usen|repitas|repitan|cambies|borres)|vamos a|a partir de (ahora|hoy)|desde (ahora|hoy))\b/;
  const PIDE_SUAVE = /^(me )?(puedes|podrias|pueden|podrian|podemos|podriamos) (?!(decir|contar|mostrar|explicar|ver)(me)?\b)\w+(r|rlo|rla|rle|rme|rlos|rlas|rles)\b/;
  const SUGIERE = /^(por que no|(que (tal|te parece|opinas|dices) )?si) (me |le |les |lo |la )?(hac|pon|cambi|us|prob|prueb|public|sub|agreg|quit|separ|mejor|junt|saqu|sac|met|dej|empez|empiez|arm|cre)\w*(as|es|amos|emos|imos)\b/;      // «¿y si hacemos uno de dinosaurios?»
  const QUE_HAGA = /\bque (no )?((se|me|le|les|lo|la|los|las|nos|ya|cada|el|todos) )?(\w+ )?(habl|salg|se|teng|hag|cambi|us|dig|pong|muestr|cuent|empiec|termin|dur|sub|baj|publiqu|vay|qued|aparezc|llev|mejor|trabaj|dej|sig|quit|agregu|muev|cierr|abr|repit|mand|avis|respond|contest|prueb|busqu|evit|suen|oig|escuch|entiend|hay|camin|bail|grit|corr|mir|expliqu|ensen|nombr|incluy|comienc|acab|junt|pas|llegu|entr|parezc|pued|vuelv|viaj|compar|cuadr|empalm|dibuj|pint|cort|orden|est)(e|a|en|an|es|as)\b/, AVISA = /\b(avisa|recuerda|notifica)(me|nos|melo)\b/;
  // «Para mañana quiero…», «en Tribunal que hable más…»: el sitio o el día van delante y la orden después
  const DONDE = /^((en|para|a|de|con|el de|lo de|los de) )?((el|la|los|las) )?((canal|video|videos) (de |en )?)?(tribunal( salvaje)?|tuercas?( y cia)?|llama ?a?stro|la llama|la jueza|capi|you ?tube|face(book)?|tik ?tok|hoy|manana|la semana|esta semana|el proximo video|proximo video|siguiente video)\b ?/;
  const PEGADO = /\b(cambia|pon|quita|agrega|sube|baja|corrige|arregla|deja|mete|haz|abre|aplica|separa|revisa|investiga|repite|pasa|manda|envia|prueba|compara|descarga|incluye|crea|junta|saca|busca|escribe|programa|publica|guarda|usa|termina|acaba|implementa|configura|modifica|adapta|mejora|actualiza|instala|conecta|corta|alarga|acorta|reemplaza|optimiza)(le|les|lo|la|los|las|me)\b|\bexplica(le|les)\b/;
  const VERBOS = 'haz|hagan|hagamos|pon|pongan|pongamos|cambi(?:a|en|emos)|quit(?:a|en|emos)|agreg(?:a|uen|uemos)|public(?:a|alo|ala)|program(?:a|alo|ala)|borr(?:a|alo|ala)|arregla|revis(?:a|en)|mejor(?:a|alo|ala|ame|en|emos)|cre(?:a|ame|alo|en|emos)|prepar(?:a|ame|alo)|busc(?:a|ame|alo)|investiga(?:me)?|mand(?:a|ame|ale)|apag(?:a|alo)|prend(?:e|elo)|enciende|activa|desactiva|prueb(?:a|en|alo)|repit(?:e|an)|corrige|aument(?:a|ale|en)|reduce|evit(?:a|en)|avanz(?:a|en)|adelant(?:a|alo)|atras(?:a|alo)|rehaz(?:lo)?|elimin(?:a|alo)|respond(?:e|eles|an)|contest(?:a|ales|en)|metan|mete|saca|separa|junt(?:a|ame)|dejen|sub[ae]n?|baj[ae]n?|abr(?:e|an)|implement(?:a|en|emos)|apli(?:ca|quen|quemos)|incluy(?:e|an)|recuerda(?:me)?|acuerdate|asegurate|procura|considera|avisa(?:me)?|us(?:a|en)|utiliz(?:a|en)|pausa|pausen|vuelve|vuelvan|deja|sigan|mueve|trabaj(?:a|en)|habl(?:a|en)|pas(?:a|en)|descarg(?:a|uen)|compara|configura|adapta|modifica|escribe|traduce|analiza|termina|guarda|envia|comparte|copia|graba|dibuja|anima|pinta|agranda|achica|alarga|acorta|corta|limpia|actualiza|instala|conecta|produce|genera|muevan|optimiza|reemplaza|sustituye|regresa|intenta(?:lo)?|verifica|comprueba|asegura(?:te)?';
  const ORDENA = new RegExp(`^(?:${VERBOS})\\b`);
  const POR_HACER = /\b(cambiar|poner|quitar|agregar|publicar|programar|borrar|arreglar|mejorar|crear|preparar|investigar|repetir|corregir|aumentar|evitar|adelantar|atrasar|rehacer|eliminar|separar|juntar|incluir|pasar|configurar|optimizar)(les?|l[oa]s?|me)?\b/;      // «cambiar el final de los videos»
  const EN_MEDIO = /\b(usa|cambia|pon|quita|agrega|haz|sube|baja|descarga|prueba|pasa) (est[eao]s?|es[eao]s?|el|la|los|las|mas|menos|un|una|otr[oa]s?|algo|de)\b/;
  const ES_REGLA = /\b(tiene que|tienen que|debe|deben|deberian?|jamas|nunca|no mas de|como maximo|como mucho|todos los dias)\b/;      // «los videos nunca deben pasar de un minuto»
  // ¿Está preguntando? Con «¿», con un «qué» o un «cuánto» en cualquier parte, por cómo empieza, o porque le habla a la fábrica en pasado: «ya cambiaste lo que te pedí»
  const pregunto = (t, crudo) => /[¿?]|(^|\s)(qué|cuál|cómo|cuánt|quién|dónde|cuándo)/iu.test(crudo) || INTERROGA.test(t) && !/^estan? (mal|rar|fe[oa]|muy)/.test(t) || /^(he|hemos|se han?) (ganado|subido|tenido|sacado|hecho|llegado)\b|^\w{2,}(aste|iste)\b|\balgun[oa]?\b|\bo (no|falta|ya|todavia)( \w+)?$/.test(t);
  // Lo largo: ¿pregunta («¿cuánto…», «ya salió…», «dime si…») y no manda nada en ninguna parte («quiero que…», «así que revisa…», «cámbiale…»)?
  const MANDA_YA = /\b(quiero|quisiera|necesito|me gustaria|prefiero|pido) que (?!me (digas?|cuentes?|muestres?)\b)|\b(asi que|entonces|mejor|tambien|y) (haz|hagan|pon|pongan|busca|revisa|cambia|sube|baja|quita|agrega|usa|prueba)/;
  // Los signos solos no bastan: «¿se puede hacer que el capibara use otra voz?» es un pedido
  const preguntaLarga = (t, crudo, corto) => { const s = t.replace(DONDE, ''); return (/(^|[^\p{L}])(qué|cuál(es)?|cómo|cuánt\p{L}*|quién|dónde|cuándo)(?=[^\p{L}]|$)/iu.test(crudo) || /\b(cuant[oa]s?|a que hora|(ya|si) (salio|salieron)|hay (algo|algun\w*))\b/.test(corto) || DIME.test(corto)) && ![MANDA_YA, PEGADO, EN_MEDIO, ES_REGLA].some(x => x.test(t)) && ![QUIERE, PIDE_SUAVE, SUGIERE, ORDENA].some(x => x.test(t) || x.test(s)); };
  const NO_LO_VE = /\bno (me |te |se |nos )*(lo |la |los |las )?(veo|vemos|ven?|sale|salen|salio|salieron|aparecen?|encuentro|funciona|carga|suena|escucha|llegan?|llego|estan?)\b/;
  const conTilde = crudo => /^[^\p{L}]*((oye|mira|y|bueno|pues|dime|ya|ahora|claude|entonces|a ver|o sea|quiero saber|también|pero)[^\p{L}]+)*(qué|cuál|cómo|cuánt|quién|dónde|cuándo)/iu.test(crudo);      // «Qué» con tilde pregunta; «que» sin tilde puede mandar
  function manda(t, crudo) {
    const pregunta = /[¿?]/.test(crudo) || conTilde(crudo);
    if (!conTilde(crudo) && !/¿ *que\b/i.test(crudo) && /^(a )?que /.test(t) && !QUE_PREGUNTA.test(t) && cuantas(t) > 2) return true;      // «que Llamastro hable de volcanes»
    const s = t.replace(DONDE, '').replace(/^de (hoy|manana|ayer) /, '').trim(), sola = QUE_HAGA.test(t) && !pregunta && !INTERROGA.test(t) && !/\bhaga algo\b/.test(t);
    if (sola || AVISA.test(t) || [t, s].some(x => QUIERE.test(x) || PIDE_SUAVE.test(x) || SUGIERE.test(x)) || !pregunta && s !== t && ORDENA.test(s)) return true;
    if (pregunta || INTERROGA.test(t)) return !/^[^¿?]*\?\s*$/.test(crudo) && [PEGADO, EN_MEDIO].some(x => x.test(t)) && !INTERROGA.test(t);
    return [PEGADO, ORDENA, POR_HACER, EN_MEDIO, ES_REGLA].some(x => x.test(t));
  }

  // ── Lo que se contesta aquí. En orden: gana la primera que calza ──
  const REGLAS = [
    ['deshacer', /^(deshaz(lo)?|deshacer|olvida(lo)?|cancela(lo)?|cancelar|retira(lo)?|borra(lo)?( eso)?$|me equivoque|(ya )?no lo (hagas|mandes|pidas|cambies))\b/],
    ['al_dia', /^(pon(me|nos)? al (dia|tanto)|actualizame)\b/],
    ['sigue', /^(sigue|continua|avanza|dale|sigan)( (nomas|no mas|tu|asi|en lo tuyo|en eso|trabajando|con (lo tuyo|eso|todo)|adelante|todo|pues))*$/],
    ['adios', /\b((me voy|voy) a (dormir|descansar)|hasta manana|chau|chao|adios|nos vemos|descansa)\b/],
    ['razon', /\b(por que|a que se debe|como es posible|como (hago|hacemos|puedo|mejoro|hacer|crezco|logro|llego)|como (lo |la )?(harias|hiciste|haces|has hecho|obtienes|funciona todo)|(tu|el|un) plan\b|(razon|motivo) de|que (puedo|podemos) hacer|que hago para|que (esta|anda) (fallando|pasando)|crecer|explica(me|lo|melo)?|en que consiste|que significa|recomiendas|que tal si|que opinas|que (me )?conviene|para que (quieres|necesitas|es|son|me serviria)|(que|cual) es exactamente|cual es el problema)\b|^(porque|como asi)\b/],
    ['pague', /^(ya |recien )?(lo )?(pague|cancele|abone)( ya)?$|\b(ya|recien) (lo )?(pague|cancele|abone|pagado)\b|^(pague|cancele|abone) |\bpagos? .*\bya (lo hice|esta)\b/],
    ['cupo', /\b(cupos?|creditos?|unidades|saldo|tokens?|reservas?)\b/],
    ['tema', /\btemas?\b|\bde que (va a ser|sera|seran|van a ser|tratara)\b/],
    ['monetizar', /\b(monetiz\w*|(?<!(me|nos|se) (va|van) a )cobrar|me (pagan|pagaran|van a pagar|pague|paga|(empieza|empiezan) a pagar)|ganar|(?<!\bvan? )ganando|gan(o|e|ado) (plata|dinero|algo)|ganancias?|ingresos|plata|dinero|socios|requisitos?)\b/],
    ['gastaste', /\b(has|haz|he|hemos|ha|se ha|se esta|estas) (gastad[oa]|gastando|pagad[oa]|cobrad[oa]|comprad[oa])\b/],
    ['pagos', /\b(pagar(le|la|las)?|pagos?|pagamos|cuest(a|an)|vencen?|vencimientos?|suscripci(on|ones)|mensualidad(es)?|cuotas?|cobros?|(me|nos|se) (cobran?|van? a cobrar)|cobran?|gast(o|os|a|as|amos|ado)|deudas?|debo(?! hacer)|recarga|facturas?|recibos?)\b/],
    ['monetizar', /\b(vistas|suscriptores|seguidores|subs) (mas )?(necesito|me faltan?|hacen falta|faltan)\b/],
    ['comparar', /\b((mas|menos|mejor|peor|igual) que (ayer|antes|la semana)|(sub\w+|baj\w+) o (sub\w+|baj\w+)|(sub|baj)(en|an|e|a|imos|amos|ieron|aron|iendo|ando) las vistas|las vistas (sub|baj)(en|an|ieron|aron)|(vamos|estamos) (subiendo|bajando|mejor|peor)|comparad[oa] con|contra ayer)\b/],
    ['mejor', /\b(mejor|mas (visto|vista|vistas)|va(n)? ganando|va adelante|gana|ganador|donde me ven|(que|cual) (red|canal)( \w+){0,3} mas)\b/],
    ['subs', /\b(suscrit\w*|suscrib\w*|suscriptor\w*|seguidor\w*|subs|fans|me (siguen?|sigue)|siguiendo)\b/],
    ['monetizar', /\bpara (llegar a )?(los |las )?(quinientos|500|mil|1000)\b/],
    ['vistas', /\b(vistas?|vistitas|visitas|estadisticas?|(me|lo|los|nos|han|ha) (vio|vieron|ven|ve|visto)|vieron|(estan?|andan?) viendo|cuanta gente|visualizacion\w*|reproduccion\w*|views|alcance|numeros)\b/],
    ['listos', /\b(cuantos videos(?! (ya |se |me |te |hoy |ayer )*(sali|subi|publi|he |ha |has |hemos |han ))|videos? (listos?|guardados?|por delante|para la semana)|(hay|quedan|tenemos|tienes) (mas )?videos|listos|en cola|para cuantos dias|asegurad[oa]s?|hasta (cuando|que dia) (hay|tengo|tenemos|tienes|alcanzan?|llegan?)( (los|mis))?( videos?)?)\b/],
    ['pedidos', /\b((mi|mis) (pedidos?|encargos?)|lo que (te )?(pedi|dije|encargue|habia pedido)|ya lo hiciste|ya hiciste lo|en que quedo|como va lo de)\b/],
    ['salio', /\b(salio|salieron|publicado|subido|se publico|publicaron|publicaste|subiste|subieron|se subio|colgaron|colgado)\b/],
    ['haciendo', /\b(haciendo|que haces|en que (estas|andas|vas|van)|trabajando|filmando|armando|descansando|despierto|ocupad[oa]|con que video|terminaste|acabaste|ya (termino|acabo)|(termino|acabo) o|(acabe|acabes|termine|termines) (el|ese|con))\b/],
    ['proximo', /\b(proximo|siguiente|que (videos? )?(sigue|sale|salen|viene|vienen|toca|tocan)|cual (sigue|sale|viene|toca)|cuando (sale|toca|viene)|a que hora|video de (hoy|manana)|(salen?|tocan?|vienen?) (hoy|manana|ahora)|(para|y|el de|los de) (pasado )?manana|programado|(se va|van|vas) a (subir|publicar)|publicas|publican|se publica|cuando (suben|publican|cuelgan)|hay (un )?video|sale despues|despues (cual )?sale|(ver|muestrame|ensename) (el|ese|este|mi) (ultimo |nuevo |proximo )?video|^el (ultimo |nuevo )?video( (generado|nuevo|hecho|terminado|listo))*$|de que (es|va|trata))\b/],
    ['propuesta', /\b(propuestas?|que propones|que apruebo|aprobar|aprobacion|proponer|(tienes|hay) .*ideas?)\b/],
    ['necesitas', /\b((me )?necesitas|hago algo|(tengo|tenga|deba|debo) que hacer|deba hacer|debo hacer|hace falta|falta algo|algo pendiente|problemas?|algo (malo|mal)|errores|error|fallas?|rompio|roto|malogr\w*|paso algo|que falta)\b/],
    ['queja', /\bse (ha |han )?(desconect|cay|tranc|trab|colg|malogr|cerr|rompi|borr|apag)\w*|\bno (me |le |se )?(funciona|carga|abre|aparece|suena|ve|oye|escucha|deja|entra)n?\b|\besta (malograd|trabad|caid|rot|colgad)\w*/],
    ['gusta', /^(me (gusta|encanta)n?|(esta|quedo|quedaron|estan) (muy |super )?(bonit[oa]s?|bien|buen[oa]s?|buenaz[oa]|genial|perfect[oa]s?|chevere)|que (bonit[oa]|buen[oa]|chevere|bacan))( (asi|como (esta|quedo|va|estan|quedaron)|mucho|bastante|todo|la aplicacion|el video|los videos))*$/],
    ['todo', /\b(como (te |les |le |me |nos )?(va|vas|van|vamos|estamos|estas|esta|estan|anda|andas|andan|andamos|fue|salio|amanecio)( todo| la fabrica| los canales)?|que tal|que hay de|resumen|reporte|informe|novedad(es)?|todo (va )?(bien|en orden|tranquilo)|(esta|sigue|anda|va) (todo )?(funcionando|andando|caminando)( bien| todo)*|(todo funciona|funciona todo)( bien)?|^que (pasa|hay|onda)$|que hay de nuevo|que me cuentas|algo nuevo|como te fue|que (ha )?(pasado|paso|hubo))\b/],
    ['saludo', /^(hola|buenas|buenos dias|buenas tardes|buenas noches|que tal)$/],
    ['ayuda', /\b(ayuda|que (mas )?(puedes|sabes) hacer|que te (puedo|pregunto|digo|pido)|que es esto|para que sirve(s)?|como funciona(s)?|quien (eres|habla|es))\b/],
  ];
  const GENTE = [
    ['aqui_estoy', /^(alo+|hey+|ey|oye|oiga|hola hola|(me|nos) (oyes|escuchas|estas oyendo|estas escuchando)|estas (ahi|aqui|despierto)|sigues ahi|hay alguien)$/],
    ['espera', /^(espera(te|me)?|un (momento|momentito|segundo|ratito)|ahorita|aguanta)$/],
    ['listo', /^((ya|ok|okey|okay|listo|bueno|bien|muy bien|perfecto|dale|claro|correcto|excelente|entiendo|entendido|ya entendi|esta bien|esta perfecto|eso (nomas|no mas|es todo|seria todo)|nada|nada mas|no nada|ninguno|ninguna|(despues|luego|mas tarde|al rato) (te )?(digo|hablo|veo)|ya fue)( |$))+$/],
    ['dejalo', /^(olvidalo|dejalo|dejalo (ahi|asi)|no importa|no pasa nada|ya no|mejor no|no ya no|nada olvidalo)$/],
    ['repite', /^(no (te )?(entiendo|entendi|oigo|oi|escucho|escuche)( (nada|bien))?|(que|como) (dices|dijiste|dices tu)|repiteme(lo)?( eso| otra vez)?|(puedes|podrias) repetir(lo|melo)?|mas (despacio|lento))$/],
    ['perdon', /^(no (me entiendes|entiendes|sirves|sabes)( nada)?|(que|eres) (mal[oa]|inutil|brut[oa]|tont[oa])|asi no( es)?|no (era|es) eso)$/],
    ['noche', /^(buenos dias|buenas tardes|buenas noches|buen dia|buenas|hola)( (hola|claude|fabrica|como (estas|vas|andas|te va)|que tal))*$/],
    ['hora', /^(que hora (es|son)|que hora tienes|dime la hora|la hora)$/], ['fecha', /^(que (dia|fecha) (es|estamos)( hoy)?|a (que|cuanto) (dia )?estamos( hoy)?)$/],
    ['gusta', /^(?!.*\b(pero|haz|hagan|haga|hace|mas|otr[oa]s?|quiero|pon|cambia|repite|sigue|que (hable|salga|sea))\b)(me (gusto|encanto|gusta|encanta)( (mucho|bastante|harto))?|(bacan|chevere|buenazo|que (bonit[oa]|buen[oa]|chevere|bacan|lind[oa]|genial|emocion|alegria)))( (el|los|ese|este) .*)?$/],
    ['no_gusta', /^(no me (gusto|gusta|gustan|gustaron|convence|convencio)|(esta|quedo|salio) (muy )?(fe[oa]|mal|aburrid[oa]))\b(?!.*\b(que|cambia|pon|quita|mejor)\b)|^(el|la|los|las) .* no me (gusto|gusta|gustan|gustaron|convence)$/],
  ];
  const NO_PAGUE = /^((no|todavia|aun|perdon|disculpa|espera|mentira) )*no (lo |la )?(he |hemos )?(pague|pago|pagamos|pagado|cancele|cancelado|abone|abonado)( (todavia|aun|nada|eso|ese|google|chat ?gpt|eleven ?la[bp]s?))*$/;
  const CUANTO_VOY = /^(y )?(en total )?(cuant[oa]s?|como) (voy|vamos|llev(?:o|a|an|amos)|teng?(?:o|emos)|tiene|hice|hizo|hicimos|van?|hay)( (ya|hoy|ayer|ahora|en todo|en total|hasta ahora))*$/;
  const RELLENO = /\b(el|la|los|las|de|del|y|cia|compania|salvaje|con|en|canal|mi|a|que|hay|pasa|pasando|algo|funcionando|bien|esta|anda|va|le|como|hablame|tal|numeros|todo|todas|redes)\b/g;      // si solo nombra un canal o una red, quiere saber cómo va
  // Si no pregunta, solo se contesta cuando lo dicho es el nombre del dato y nada más: «vistas de hoy», sí; «las vistas no están bien», no
  const DATO = new Set('el la los las lo un una de del en por para con a al y e o mi mis tu me te se que es son esta estan va van vamos lleva llevo llevamos tengo tenemos hay ya ahora mismo total todo todos todas cada red redes canal canales vistas vista vistitas visitas reproducciones views alcance visualizaciones numeros numero estadisticas suscriptores suscriptor seguidores seguidor subs fans video videos proximo siguiente ultimo mejor mas visto pago pagos pagar suscripciones suscripcion resumen corto rapido breve general informe listos guardados pedido pedidos encargo encargos fecha hora dia mes cia compania salvaje cuanto cuantos cuantas cuanta como hasta tres dos gente nuevos nuevo tanto llego llegue ganamos gane'.split(' ')), SOLO_DATO = ['vistas', 'subs', 'numeros', 'proximo', 'salio', 'pagos', 'listos', 'pedidos', 'mejor', 'haciendo'];
  const VIDEO = /\b(video|short|corto)\b/, COMO_LE_FUE = /\b(como (le )?(va|fue|esta|anda|salio)|cuant\w* (vistas |le |gente )?(tiene|hizo|lleva|sac\w+|vio|vieron|fue)|cuanto hizo|cuantas vistas|que tal)\b/;
  const DIME = /\b(dime|dame|digame|muestrame|ensename|cuentame|pasame|saber|ver|decir|mostrar(me)?|revisa|verifica|averigua|fijate|resumen)\b/, POCO = /\b(tan |muy |que |solo |apenas |tantas )(poc[oa]s?|poquit\w*|\d+)\b/, MALO = /\b(mal|error|raros?|feos?|equivocad\w+|incorrect\w+|sin|no)\b/;
  const SIGUE_IGUAL = ['vistas', 'subs', 'proximo', 'salio', 'mejor', 'listos', 'monetizar', 'comparar', 'red', 'canal', 'semana', 'tema'];
  // De qué país, de qué edad, hombres o mujeres. «El de la ciudad perdida» no: ese es un video
  // «Déjame ver el video de hoy»: quiere verlo, no que se cambie nada. «Quiero ver videos más largos» sí es un pedido
  const VER_VIDEO = /^(?:(?:dejame|quiero|quisiera|puedo|podria|me dejas|necesito|se puede) (?:ver|mirar)|muestrame|ensename|ver|mirar) (?:el |los |mi |mis |ese |este |tu )?(?:ultimo |proximo |siguiente |nuevo )?videos?(?: (?:nuevo|listo|terminado|hecho|antes|ya|que (?:sale|viene|sigue|sube|subes|hiciste|va a salir|vas? a subir|van a subir))\b.*| (?:de |del |en )?(?:el |la )?(?:hoy|manana|tuercas?|llama\w*|tribunal|jueza)\b.*)?$/;
  const PUBLICO = /\b(que|cual|cuales|cuantos) (pais|paises|ciudad|ciudades|edad|edades)\b|\b(pais|paises|ciudad|ciudades|hombres|mujeres)\b.*\b(ven?|vieron|miran?|siguen?)\b|\b(ven?|miran?|siguen?)\b.*\b(hombres|mujeres)\b/;
  // Con una propuesta abierta, sus preguntas son sobre ella: «¿eso qué me aporta?», «¿cómo sería?», «¿cuesta algo?»
  const DE_LA_IDEA = [['idea_ayuda', /\b(para que|que (me |nos )?(aporta|gano|ganamos|beneficia|trae)|de que (me |nos )?(sirve|serviria)|por que (lo |la )?(quieres|propones|dices)|(cual es la|que) (ventaja|beneficio)|en que (me |nos )?(ayuda|beneficia))\b/], ['idea_riesgo', /\b(perjudica|riesgos?|peligro|afecta|cuesta|gasta|gastar|cobran?|quita videos|malo)\b/], ['idea_como', /\b(como (seria|es eso|funciona|lo harias|va a ser|quedaria)|en que consiste|(que|cual) es (eso|exactamente|la propuesta|la idea)|explica(me|lo|melo)?|no (la |lo |te )?entiend[oi]|mas detalles?|de que (se )?trata)\b/]];

  /**
   * {que, canal, red, cuando, cada, antes, dicho}. «que»: una de REGLAS, «si», «no», «si?», «no?», «cambio», «pedido», «canal», «red», «instagram», «parar», «vacio» o «duda».
   * `previo`: lo que entendió la vez anterior, si fue hace un momento: así «¿y en Facebook?» sabe de qué se hablaba. `espera`: hay algo suyo por contestar, y «ya», «me gusta» o
   * «no me convence» pueden ser la respuesta («si?», «no?»); si no hay nada esperando, son otra cosa.
   */
  function entiende(texto, previo, espera = false, abierta = espera) {
    const crudo = String(texto || ''), t = limpia(crudo), corto = claro(crudo), n = cuantas(t);
    const cuando = (CUANDO.find(([, x]) => x.test(t)) || [null])[0], e = { canal: halla(CANAL, t), red: halla(RED, t), cuando, cada: CADA.test(t), porCanal: POR_CANAL.test(t), antes: ['ayer', 'semana', 'total'].includes(cuando), dicho: t, entero: corto }, es = que => ({ que, ...e });
    if (corto.length < 2) return es('vacio');
    // «Todavía no», «ahora no», «después»: con algo por aprobar no es un «no»: queda esperando
    if (abierta && /^((todavia|aun|ahora|por ahora|por el momento|hoy) no|no (todavia|aun|por ahora|ahora|por el momento)|(despues|luego|mas tarde|otro dia)( (te digo|lo veo|vemos))?|(lo|la) (pienso|voy a pensar)|dejame pensar(lo|la)?)$/.test(corto)) return es('luego');
    // «Ok, gracias»: si no se le preguntó nada, es solo gracias; si se le preguntó, puede ser un sí, y se le vuelve a preguntar
    if (/^((ya|ok|okey|okay|listo|bueno|bien|muy bien|perfecto|claro|de acuerdo|esta bien|excelente|genial|chevere|bacan|nada mas|eso es todo|no|no nada|nada) )*(muchas )?gracias$/.test(corto)) return es(!espera ? 'gracias' : /\bno\b/.test(corto) ? 'no' : /^(ya|ok|okey|okay|listo|bueno|bien|muy|perfecto|claro|de|esta|excelente|genial)\b/.test(corto) ? 'si?' : 'gracias');
    if (NO_PAGUE.test(corto) && !/\?/.test(crudo)) return es('no_pague');
    const gente = GENTE.find(([, x]) => x.test(corto) || x.test(t));
    if (gente && !(espera && ['listo', 'dejalo', 'gusta', 'no_gusta'].includes(gente[0])) && !(/\?/.test(crudo) && ['listo', 'dejalo', 'espera', 'gusta', 'no_gusta'].includes(gente[0]))) return es(gente[0] === 'noche' ? 'saludo' : gente[0]);
    const dice = respuesta(crudo); if (dice && (espera || !/\?$/.test(dice))) return es(dice);
    if (/^(repitelo|repite|otra vez|dilo otra vez|que dijiste|como dijiste|no te (oi|escuche|entendi)|como|que)$/.test(corto)) return es('repite');
    if (/^no (lo )?se$/.test(corto)) return es('nose');
    if (CALLA.test(corto)) return es('calla');
    if (PARAR.test(t) || PARAR.test(corto)) return es('parar');
    const larga = n > CORTO.palabras || t.length > CORTO.letras; if (larga && !preguntaLarga(t, crudo, corto)) return es('pedido');
    if (larga && NO_LO_VE.test(t)) return es('duda');      // «¿qué pasó con el de hoy, que no lo veo en Facebook?»: se queja, no quiere un número
    if (/^((ya|ok|listo|bueno|nada mas|eso es todo) )*(muchas )?gracias\b/.test(corto)) {      // «Gracias, pero cambia el final»: vale lo que viene después
      const x = entiende(crudo.replace(/^[^\p{L}]*((ya|ok|listo|bueno|nada\s+m[aá]s|eso\s+es\s+todo)[^\p{L}]+)*((muchas\s+)?gracias)[^\p{L}]*/iu, ''), previo, espera); return ['vacio', 'duda', 'sigue', 'gusta', 'listo', 'dejalo', 'si', 'si?', 'nose'].includes(x.que) ? es('gracias') : x;
    }
    for (const [que, x] of REGLAS.slice(0, 4)) if (x.test(t)) return es(que === 'al_dia' ? 'todo' : que);
    if (CUANTO_VOY.test([...CANAL, ...RED].reduce((x, [, y]) => x.replace(y, ''), t).replace(/ (en|de|con|el|la)(?= |$)/g, '').replace(/\s+/g, ' ').trim()) && !/^como/.test(t)) return es(e.red === 'instagram' ? 'instagram' : e.canal ? 'canal' : e.red ? 'red' : 'vistas');
    if (/^(que|cual) (canal|red|video)\b/.test(t) && /\b(mas|mejor|primero|gana|ganando|adelante)\b/.test(t) && !/\b(menos|peor|sale|sigue|toca)\b/.test(t)) return es('mejor');
    if (/\b((sub\w+|baj\w+) o (sub\w+|baj\w+)|^(sub|baj)(en|an) las vistas$)/.test(t)) return es('comparar');
    if (VIDEO.test(t) && COMO_LE_FUE.test(t) && !/\b(suscri\w+|seguidor\w*|listos|pago\w*)\b/.test(t) || /\bvistas? .*\b(el|la) (video )?del? /.test(t) && !e.canal && !e.red && !e.cuando) return es('video');
    if (VER_VIDEO.test(t) || VER_VIDEO.test(corto)) return { ...es('proximo'), ver: true };
    if (!larga && manda(t, crudo)) return es('pedido');
    if (PUBLICO.test(t)) return es('duda');      // de eso no llega nada
    if (e.red === 'instagram') return es('instagram');
    const nombra = l => !l.reduce((x, [, y]) => x.replace(y, ''), t).replace(RELLENO, '').trim(), soloHueco = !CUANDO.concat(CANAL, RED).reduce((x, [, y]) => x.replace(y, ''), t).replace(RELLENO, '').replace(/\bcada\b/g, '').trim();
    // «¿Y en Facebook?», «¿y Tribunal?», «de todo, todas las redes»: es lo mismo de antes, en otro sitio
    if (previo && SIGUE_IGUAL.includes(previo.que) && soloHueco && !(e.canal && /\bcomo (le )?(va|van|esta|estan|anda|andan|fue)\b/.test(t)) && (e.canal || e.red || e.cuando || e.cada)) return { ...e, sigue: true, que: previo.que, canal: e.canal || (e.cada && e.porCanal ? null : previo.canal), red: e.red || (e.cada || e.canal && previo.red === 'tiktok' && previo.que === 'subs' ? null : previo.red), cuando: e.cuando || previo.cuando };
    if (['manana', 'pasado'].includes(e.cuando) && (soloHueco || /\b(videos?|sal\w+|vien\w+|toca\w*|hay|que|cual\w*|y)\b/.test(t)) && !/\b(pag\w+|cobr\w+|cuesta)\b/.test(t)) return es('proximo');
    if (/^(que |cuantos |los |hay )*videos (hay |salen |tocan |tenemos |van a salir )?(para |de )?hoy$|^hoy (que |cuantos )?videos (hay|salen|tocan)$/.test(t)) return es('salio');
    if (/^(hoy (sale|hay|toca)( (un |algun )?video)?|(sale|hay|toca) (un |algun )?video hoy)$/.test(t)) return es('proximo');
    if (e.porCanal && soloHueco || /^(cuant\w+ )?(es )?(por|cada) canal( cuant\w+)?( es| va| hoy)*$/.test(t)) return es('vistas');
    if (/^(hay|tengo|tenemos|tienes) (algun |un )?(problemas?|errore?s?|fallas?)\b/.test(t)) return es('necesitas');      // aunque después nombre los videos de hoy: si hay algo en rojo, es lo que quiere oír
    const r = REGLAS.slice(4).find(([, x]) => x.test(t));
    if (r && r[0] === 'subs' && /\bvistas?\b/.test(t)) return es(e.canal ? 'canal' : e.red ? 'red' : 'numeros');      // las dos cosas de una vez
    if (r && r[0] === 'monetizar' && SERVICIO.some(([, x]) => x.test(t)) && !/\bmonetiz/.test(t)) return es('pagos');
    if (r && r[0] === 'razon' && SERVICIO.some(([, x]) => x.test(t)) && /\b(cuanto|cuando|cuesta|precio)\b/.test(t)) return es('pagos');
    if (r && r[0] === 'todo' && e.cuando === 'semana' && !e.red) return es('semana');      // «¿cómo le fue a Tuerca esta semana?»
    if (r && r[0] === 'todo' && (e.canal || e.red)) return es(e.canal ? 'canal' : 'red');
    if (r && ['vistas', 'subs', 'numeros'].includes(r[0]) && POCO.test(t)) return es('razon');      // «¡qué pocas vistas!»: no quiere el número, quiere saber por qué
    if (r && SOLO_DATO.includes(r[0]) && !pregunto(t, crudo) && !DIME.test(corto)) {
      const sobra = [...CANAL, ...RED, ...CUANDO, ...SERVICIO].reduce((x, [, y]) => x.replace(y, ' '), t).split(' ').filter(x => x && !DATO.has(x));
      if (sobra.length > 1 || MALO.test(sobra.join(' '))) return es('duda');
    }
    if (r) return es(r[0]);
    if (!larga && SERVICIO.some(([, x]) => x.test(t)) && /\b(cuanto|cuando|dia|fecha|pag\w+)\b/.test(t)) return es('pagos');
    if (e.cuando === 'semana' && soloHueco && !e.red) return es('semana');      // «mi semana», «la semana de Tuerca»
    if (e.canal && nombra(CANAL)) return es('canal');
    if (e.red && nombra(RED)) return es('red');
    if (e.cada && soloHueco && /\b(redes|cada red|las tres)\b/.test(t)) return es('vistas');      // «de todo, todas las redes», sin nada antes
    return es('duda');
  }

  const RAPIDAS = ['vistas', 'subs', 'numeros', 'proximo', 'salio', 'canal', 'red', 'monetizar', 'listos', 'haciendo', 'pagos', 'todo', 'mejor', 'comparar', 'necesitas', 'saludo', 'gracias', 'video', 'semana', 'tema', 'cupo'];
  /** ¿Lo dicho ya es una pregunta corta, entera y clara? Si acaba en «de», «en» o «y», todavía le falta. */
  const clara = t => cuantas(t) > 1 && cuantas(t) <= 9 && RAPIDAS.includes(entiende(t).que) && !/ (de|del|en|la|el|los|las|y|o|con|por|para|a|al|que|un|una|mi|mis|cada|sobre)$|^que (el|la|los|las|me|no|se|llama\w*|tuercas?|tribunal|capi\w*)\b/.test(claro(t));

  /** ¿El pedido quedó a medias? «Quiero que Tuerca hable del», «…nunca me publiques un video si» */
  const colgada = t => { const x = claro(t), n = cuantas(t); return n > 3 && / (de|del|en|la|el|los|las|y|o|con|por|para|a|al|que|un|una|mi|mis|su|sus|cada|sobre|sin|pero|cuando|como|porque|se|le|me|ni|hasta|desde|entre)$/.test(x) || n > 6 && / (si|no|nunca)$/.test(x); };

  // ── Decirlo corto ──
  /** Frases enteras hasta 25 palabras; si la primera ya no cabe, se corta en una coma o en una palabra. */
  function corta(t, tope = PALABRAS_MAX) {
    t = String(t || '').replace(/(mill[oó]n(?:es)?) (vistas|suscriptores|seguidores)/g, '$1 de $2');      // «dos millones de vistas»
    const fs = t.match(/(?:«[^»]*»|[^.!?]|[.](?=\d))+[.!?…]*/g) || []; let r = '';
    for (const f of fs) { if (cuantas(r + f) > tope) break; r += f; }
    if (r.trim()) return r.trim();
    const p = String(t || '').trim().split(/\s+/).slice(0, tope).join(' '), c = p.lastIndexOf(',');
    return (c > p.length / 2 ? p.slice(0, c) : p) + '…';
  }
  const titulo = (t, tope = 8) => { const p = String(t || '').replace(/[\p{Extended_Pictographic}\u200D\uFE0F]/gu, '').trim().split(/\s+/); return `«${p.slice(0, tope).join(' ')}${p.length > tope ? '…' : ''}»`; }, NOMBRE_ENTERO = 14;      // el nombre de un video se dice entero: cortado a la mitad suena a error
  const breve = t => cuantas(t) <= PALABRAS_MAX ? String(t) : String(t).replace(/(video )«([^»]+)»/gi, (_, a, x) => a + titulo(x, 5));      // si no cabe, lo que se acorta es el título, no lo que pasó
  const junta = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`;
  const hay = n => typeof n === 'number' && Number.isFinite(n);
  function numero(n) {
    if (n < 10000) return String(n);
    if (n < 999.5e3) return `${Math.round(n / 1000)} mil`;
    const m = n / 1e6, e = Math.ceil(m); return e - m < e * .03 && e !== m ? `casi ${e} ${e === 1 ? 'millón' : 'millones'}` : `${Math.floor(m * 10) / 10} ${m < 1.05 ? 'millón' : 'millones'}`;
  }
  /** El signo de los soles se oye «ese barra»: se dicen los soles y, si hay, los céntimos, como en la bodega. */
  const dinero = m => { const x = /^\s*(S\/\.?|US\$|USD|\$)\s*([\d.,]+)\s*$/i.exec(String(m || '')); if (!x) return String(m || ''); const [e, k] = x[2].replace(/,(?=\d{3})/g, '').split(/[.,]/), n = +e; return `${e} ${/^s/i.test(x[1]) ? n === 1 ? 'sol' : 'soles' : n === 1 ? 'dólar' : 'dólares'}${+k ? ` con ${k}` : ''}`; };

  // ── La hora de Lima, dicha como la dice él ──
  const NUMS = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'], SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const dia = ms => Math.floor((ms - 5 * HORA) / DIA), lima = ms => new Date(ms - 5 * HORA);
  const aLas = ms => { const l = lima(ms), h = l.getUTCHours() % 12, m = l.getUTCMinutes(); return `a la${h === 1 ? '' : 's'} ${NUMS[h]}${m === 0 ? '' : m === 15 ? ' y cuarto' : m === 30 ? ' y media' : ` y ${m}`}`; };
  const queDia = (ms, ahora) => { const d = dia(ms) - dia(ahora); return d === 0 ? 'hoy' : d === 1 ? 'mañana' : d === -1 ? 'ayer' : Math.abs(d) > 6 ? `el ${lima(ms).getUTCDate()} de ${MESES[lima(ms).getUTCMonth()]}` : `el ${SEMANA[lima(ms).getUTCDay()]}`; };
  const mayus = t => t.replace(/^\p{L}/u, x => x.toUpperCase());

  // ── De dónde sale cada número. Si el estado cambia de forma, se cambia solo aquí ──
  function lee(r, ahora) {
    const canales = (r.meta && r.meta.canales || []).filter(c => NOMBRES[c.canal] && hay(c.subs)), redes = r.redes || {}, deHoy = dia(Date.parse(r.hora)) === dia(ahora);
    const salidas = (r.salidas || (r.proximo ? [{ ...r.proximo, titulo: r.proximo.titulo || null, salio: null }] : [])).filter(s => NOMBRES[s.canal] && !Number.isNaN(Date.parse(s.hora))).map(s => ({ ...s, ms: Date.parse(s.hora), ya: s.salio === true || !!s.salio && s.salio.youtube === 'salio' })).sort((a, b) => a.ms - b.ms);
    const suyo = (red, canal) => { const x = redes[red]; return !x ? null : canal ? (x.canales || []).find(c => c.canal === canal) || null : x; };
    const atras = red => red === 'tiktok' && redes.tiktok && redes.tiktok.hora ? dia(ahora) - dia(Date.parse(redes.tiktok.hora)) : deHoy ? 0 : 9, de = (red, canal) => { const y = atras(red) < 2 && suyo(red, canal); return y && hay(y.hoy) ? y.hoy : null; }, seg = (red, canal) => { const y = suyo(red, canal); return y && hay(y.seg) ? y.seg : null; };
    const ayer = red => { const y = suyo(red) || {}, n = [y.ayer, y.hoy][atras(red)]; return hay(n) ? n : null; };      // los números de TikTok llegan pocas veces al día: antes de su cuenta de hoy, lo de ayer es lo último que contó
    const TRES = Object.keys(REDES), YF = ['youtube', 'facebook'], hoyDe = (red, canal) => atras(red) === 0 ? de(red, canal) : null, leida = red => Date.parse((redes[red] || {}).hora), manana = ms => lima(ms).getUTCHours() < 12;      // `de` puede ser lo de ayer; `hoyDe`, nunca
    /** «hasta las cuatro y 21», si lo de hoy de esa red se leyó hace más de veinte minutos: nunca como si fuera de ahora. Si es de la otra mitad del día, lo dice: a las nueve de la noche, «las nueve y 5» son otras. */
    const hasta = red => { const ms = leida(red), h = lima(ms).getUTCHours(); return ahora - ms > 20 * MIN && dia(ms) === dia(ahora) ? `hasta ${aLas(ms).slice(2)}${manana(ms) === manana(ahora) ? '' : ` de la ${h < 6 ? 'madrugada' : h < 12 ? 'mañana' : h < 19 ? 'tarde' : 'noche'}`}` : ''; };
    /** Le agrega a lo que se dice, mientras quepa, hasta qué hora es lo de cada red atrasada. TikTok va al final: sus números siempre llegan después. */
    const cola = (dicho, reds = TRES) => {
      const l = []; for (const k of reds.filter(x => hay(hoyDe(x)) && hasta(x))) { const y = l.find(x => x[0] === hasta(k)); if (y) y[1].push(REDES[k]); else l.push([hasta(k), [REDES[k]]]); }
      return l.reduce((a, [h, r]) => { const mas = `${a} ${junta(r)}, ${h}.`; return cuantas(mas) <= PALABRAS_MAX ? mas : a; }, dicho);
    };
    const sabidas = YF.filter(k => hay(hoyDe(k))), hastaTodas = sabidas.length && sabidas.every(hasta) ? `, ${hasta(sabidas.slice().sort((a, b) => leida(a) - leida(b))[0])}` : '', faltan = YF.filter(k => !hay(hoyDe(k))).map(k => REDES[k]);
    const suma = l => l.every(hay) && l.length ? l.reduce((a, b) => a + b, 0) : null, delCanal = canal => { const l = TRES.map(k => hoyDe(k, canal)).filter(hay); return l.length ? l.reduce((a, b) => a + b, 0) : null; };
    /** Un canal por su lado, día por día: cuánto hizo «hace» tantos días en esa red. null si no se sabe, o si el Panel es de antes y no lo manda. */
    const hizo = (red, canal, hace) => { const y = suyo(red, canal), i = 13 - hace + Math.min(atras(red), 9), n = y && y.dias && i >= 0 && i < 14 ? y.dias[i] : null; return hay(n) ? n : null; };
    /** Ese día entero de un canal, sumando sus redes. Uno de antes en que solo se sabe lo de TikTok no se cuenta: parecería un día malo. */
    const suDia = (canal, hace) => { const l = TRES.map(k => hizo(k, canal, hace)); return hace && !hay(l[0]) && !hay(l[1]) || !l.some(hay) ? null : l.filter(hay).reduce((a, b) => a + b, 0); };
    const total = red => { const x = redes[red], l = x && (x.canales || []).map(c => c.vistas).filter(hay); return l && l.length ? l.reduce((a, b) => a + b, 0) : null; };
    const van = TRES.filter(k => hay(hoyDe(k))), solo = van.length && faltan.length ? ` en ${junta(van.map(k => REDES[k]))}` : '';      // falta una red: lo que se suma no es el total. A TikTok no se le espera: casi siempre llega después
    return { solo, canales, redes, salidas, de, hoyDe, hasta, hastaTodas, cola, faltan, atras, TRES, seg, ayer, hizo, suDia, suma, delCanal, total, deHoy, vistas: deHoy && hay(r.vistas) ? r.vistas : null, subs: deHoy && hay(r.subs) ? r.subs : null, vienen: salidas.filter(s => s.ms > ahora && !s.ya), hoy: salidas.filter(s => dia(s.ms) === dia(ahora)) };
  }
  const canalDe = video => Object.keys(NOMBRES).find(c => String(video || '').startsWith(c + '-')) || null;
  const deMas = l => l.filter(x => hay(x[1])).sort((a, b) => b[1] - a[1]);

  const NO_TENGO = 'Eso no lo tengo aquí.', CLAVE = /\b(sk[-_]\w|AIza\w|AQ\.\w{6}|gh[pousr]_\w|github_pat_|ya29\.|1\/\/0\w|EAA\w{12}|eyJ[\w-]{10,}\.)|\b(?:\d[ -]?){13,19}\b|\bmi (contrase[nñ]a|clave|pin)\b.*\b(es|por)\b|\bcontrase[nñ]a de .*\b(es|por)\b|\b(clave|c[oó]digo|pin)\b.*\b(es|por):? \S*(?:\d{3}|[a-z_]\d|\d[a-z_])/i;
  const FALTA = { permiso: 'A TikTok le falta un permiso para darme sus números.', espera: 'TikTok todavía no me da sus números.' };
  /** El pago que ya toca, en corto; '' si no toca ninguno. Va antes que «Nada» y que «Todo bien» */
  const cobro = (x, ahora) => dia(Date.parse(x.dia + 'T12:00:00-05:00')) - dia(ahora), plazo = n => n === -1 ? 'era ayer' : n < 0 ? `era hace ${-n} días` : n === 0 ? 'es hoy' : n === 1 ? 'es mañana' : `faltan ${n} días`;
  const tocaPagar = (r, ahora) => { const p = (r.pagos || []).slice().sort((a, b) => cobro(a, ahora) - cobro(b, ahora))[0], n = p ? cobro(p, ahora) : 9; return n > 3 ? '' : n < 0 ? `¿Ya pagaste ${p.que}? ${mayus(plazo(n))}.` : `Paga ${p.que}: ${dinero(p.monto)}, ${plazo(n)}.`; };
  const YF_ = ['youtube', 'facebook'];      // las que dicen su gente: TikTok no la da
  /* cada canal con su número, del que más al que menos; dicho en fila; y una cola que se agrega solo si cabe */
  const cada = f => deMas(Object.keys(NOMBRES).map(c => [c, f(c)])), cuales = l => junta(l.map(([c, n]) => `${NOMBRES[c]} ${numero(n)}`)), con = (a, b) => cuantas(a + (b || '')) <= PALABRAS_MAX ? a + (b || '') : a;
  const RESPONDE = {
    vistas(r, d, e) {
      const YF = ['youtube', 'facebook'];      // de estas dos se dice también lo que falta; TikTok entra si tiene su número
      if (/\bvideos? (?:de(?:l| la| los| las)?|sobre) (?!hoy|ayer|manana|llama|tuerca|tribunal|you|face|tik|la jueza|capi|mis|todos)\w/.test(e.dicho)) return null;      // por video no hay números: mejor decirlo que dar los del canal
      if (e.cuando === 'ayer' || e.cuando === 'semana') {      // cada canal con lo suyo; de la red que no se sabe, se dice que falta
        // en la semana, TikTok entra con los días que se saben, igual que en la hoja de cada canal
        const ayer = e.cuando === 'ayer', reds = e.red ? [e.red] : d.TRES, hace = ayer ? [1] : [0, 1, 2, 3, 4, 5, 6], junto = l => { const x = l.filter(hay); return x.length ? x.reduce((a, b) => a + b, 0) : null; };
        const quienes = e.canal ? [e.canal] : Object.keys(NOMBRES), van = deMas(quienes.map(c => [c, e.red || ayer ? junto(reds.flatMap(k => hace.map(h => d.hizo(k, c, h)))) : junto(hace.map(h => d.suDia(c, h)))])), dias = hace.filter(h => reds.some(k => quienes.some(c => hay(d.hizo(k, c, h))))).length;
        const sin = (e.red ? [] : d.TRES).filter(k => !quienes.some(c => hace.some(h => hay(d.hizo(k, c, h))))).map(k => REDES[k]);
        if (van.length && (ayer || dias > 1)) return `${ayer ? 'Ayer' : `En ${dias} días`}${e.red ? ` en ${REDES[e.red]}` : sin.length ? `, sin ${junta(sin)}` : ''}: ${cuales(van)}.${ayer ? '' : ' Es lo que llevo contado.'}`;
      }
      if (e.cuando === 'ayer') {
        if (e.canal) return null;
        const l = (e.red ? [e.red] : d.TRES).map(k => [k, d.ayer(k)]), van = deMas(l), sin = l.filter(x => !hay(x[1]) && (e.red || YF.includes(x[0]))).map(x => REDES[x[0]]);
        return van.length ? `Ayer, ${junta(van.map(([k, n]) => `${numero(n)} en ${REDES[k]}`))}.${sin.length ? ` De ${junta(sin)} no lo tengo.` : ''}` : null;
      }
      if (e.cuando === 'semana') {
        if (e.canal) return null;
        const l = (e.red ? [e.red] : YF).map(k => { const u = ((d.redes[k] || {}).dias || []).slice(-7).filter(hay); return [k, u.length ? u.reduce((a, b) => a + b, 0) : null, u.length]; }).filter(x => hay(x[1]) && x[2] > 1);
        return l.length ? `${junta(l.map(([k, n, u]) => `${numero(n)} en ${REDES[k]} en ${u} días`))}. Es lo que llevo contado.` : null;
      }
      if (e.cuando === 'total') {
        const c = d.canales.filter(x => hay(x.vistas90) && (!e.canal || x.canal === e.canal)), y = e.red && e.red !== 'youtube' ? null : d.suma(c.map(x => x.vistas90)), k = e.red && e.red !== 'tiktok' || e.canal ? null : d.total('tiktok');
        const l = [hay(y) ? `En YouTube, ${numero(y)} en noventa días.` : '', hay(k) ? `En TikTok, ${numero(k)} en treinta días.` : '', !e.red && !e.canal ? 'De Facebook no lo tengo.' : ''].filter(Boolean); return hay(y) || hay(k) ? l.join(' ') : null;
      }
      if (e.red === 'tiktok') {
        const x = d.redes.tiktok || {}, n = d.de('tiktok', e.canal), y = e.canal ? ((x.canales || []).find(c => c.canal === e.canal) || {}).vistas : d.total('tiktok'), donde = e.canal ? `, en ${NOMBRES[e.canal]}` : '';
        if (x.falta) return FALTA[x.falta] || FALTA.espera;
        const l = e.canal ? [] : cada(c => d.de('tiktok', c)); if (l.length > 1) return `${d.atras('tiktok') ? 'Ayer' : 'Hoy'} en TikTok, ${cuales(l)}${d.hasta('tiktok') && ', ' + d.hasta('tiktok')}.`;
        return hay(n) ? `${numero(n)} ${d.atras('tiktok') ? 'ayer' : 'hoy'} en TikTok${donde}${d.hasta('tiktok') && ', ' + d.hasta('tiktok')}.${hay(y) ? ` En treinta días, ${numero(y)}.` : ''}` : hay(y) ? `${numero(y)} en TikTok${donde}, en treinta días. Lo del último día todavía no llega.` : FALTA.espera;
      }
      if (e.red) { const n = d.de(e.red, e.canal), l = e.canal ? [] : cada(c => d.de(e.red, c)); if (l.length > 1) return `Hoy en ${REDES[e.red]}, ${cuales(l)}${d.hasta(e.red) && ', ' + d.hasta(e.red)}.`; return hay(n) ? `${numero(n)} hoy en ${REDES[e.red]}${e.canal ? `, en ${NOMBRES[e.canal]}` : ''}${d.hasta(e.red) && ', ' + d.hasta(e.red)}.` : `${REDES[e.red]} todavía no me da las de hoy.`; }
      if (e.canal) {
        const l = deMas(d.TRES.map(k => [k, d.hoyDe(k, e.canal)])), n = d.delCanal(e.canal);
        return !hay(n) ? hay(d.vistas) ? `Por canal no lo tengo. Entre los tres, ${numero(d.vistas)} hoy.` : null : d.cola(l.length > 1 ? `${NOMBRES[e.canal]} lleva ${numero(n)} hoy: ${junta(l.map(([k, x]) => `${numero(x)} en ${REDES[k]}`))}.` : `${numero(n)} hoy en ${NOMBRES[e.canal]}, en ${REDES[l[0][0]]}.`, l.map(x => x[0]));
      }
      // cada canal va por su lado: la suma de los tres no le sirve (2-01-2027). Solo si pregunta por las redes, o por el total, se dice por redes
      const tarda = hay(d.de('tiktok')) && d.atras('tiktok') ? ' TikTok todavía no cuenta las de hoy.' : '';
      if (e.porCanal || !/\b(red|redes|total|suma|sumando|junto|juntos|entre (los|las) tres)\b/.test(e.dicho)) { const l = cada(d.delCanal); if (l.length) return d.cola(`Hoy${d.solo}, ${cuales(l)}.${tarda}`); }
      const l = deMas(d.TRES.map(k => [k, d.hoyDe(k)])), falta = `${d.faltan.length ? ` De ${junta(d.faltan)} no lo tengo.` : ''}${tarda}`;
      if (!l.length) return hay(d.vistas) ? `${numero(d.vistas)} hoy.` : 'Todavía no tengo las vistas de hoy.';
      const partes = junta(l.map(([k, n]) => `${numero(n)} en ${REDES[k]}`)), s = l.reduce((a, x) => a + x[1], 0);
      return d.cola(`${l.length > 1 && (!hay(d.vistas) || s === d.vistas) ? `${numero(s)} hoy: ` : 'Hoy, '}${partes}.${falta}`);      // si las partes no suman lo de la pantalla, no se dice un total que se contradiga
    },
    /** La semana de un canal: lo que sumó, su gente nueva y su mejor día. Sin canal, cada uno lo suyo. */
    semana(r, d, e, ahora) {
      if (!e.canal) return RESPONDE.vistas(r, d, { ...e, cuando: 'semana' }, ahora);
      const dias = [0, 1, 2, 3, 4, 5, 6].map(h => d.suDia(e.canal, h)), van = dias.filter(hay); if (van.length < 2) return null;
      const top = dias.reduce((m, n, h) => n > 0 && (m === null || n > dias[m]) ? h : m, null), gente = YF_.map(k => { const y = ((d.redes[k] || {}).canales || []).find(c => c.canal === e.canal); return y && y.gente ? y.gente.semana : null; }).filter(hay), nueva = gente.length ? gente.reduce((a, b) => a + b, 0) : 0;
      return con(`${NOMBRES[e.canal]}, en ${van.length} días: ${numero(van.reduce((a, b) => a + b, 0))} vistas${nueva > 0 ? ` y ${numero(nueva)} ${nueva === 1 ? 'persona nueva' : 'personas nuevas'}` : ''}.`, top === null ? '' : ` Su mejor día, ${queDia(ahora - top * DIA, ahora)}, con ${numero(dias[top])}.`);
    },
    /** En qué tema va y cuál sigue. Sin canal, lo que se está haciendo; si ahora no hay ninguno, lo que sigue en el primero que tenga. */
    tema(r, d, e) {
      if (!r.temas) return null; const t = c => r.temas[c] || {}, suyo = c => [t(c).haciendo && `${t(c).cambio ? 'Le hago tu cambio a' : 'Ahora hago'} ${titulo(t(c).haciendo, NOMBRE_ENTERO)}, en ${NOMBRES[c]}.`, t(c).sigue && `${t(c).haciendo ? 'Después' : `En ${NOMBRES[c]} sigue`} ${titulo(t(c).sigue, NOMBRE_ENTERO)}.`].filter(Boolean);
      const quien = e.canal || Object.keys(NOMBRES).find(c => t(c).haciendo) || ['soplon', 'llamastro', 'tribunal'].find(c => t(c).sigue), l = quien ? suyo(quien) : []; return l.length ? l.join(' ') : e.canal ? `De ${NOMBRES[e.canal]} todavía no hay tema.` : null;
    },
    numeros: (r, d) => { const l = cada(d.delCanal); return l.length && d.canales.length ? `Hoy${d.solo}, ${cuales(l)} vistas. Suscriptores: ${junta(d.canales.map(c => `${NOMBRES[c.canal]} ${numero(c.subs)}`))}.` : null; },
    subs(r, d, e) {
      const mas = n => hay(n) && n > 0 ? ` Hoy, ${numero(n)} más.` : n < 0 ? ` Hoy, ${numero(-n)} menos.` : n === 0 ? ' Hoy, ninguno nuevo.' : '';
      if (e.red === 'tiktok') return 'TikTok no me da los seguidores, solo las vistas.';
      // de cada canal, los suyos, y los de hoy, de qué canal son (2-01-2027: «cada canal es independiente»). `hoy` se agrega si cabe
      const gano = (k, c) => { const x = d.deHoy && ((d.redes[k] || {}).canales || []).find(y => y.canal === c); return x && hay(x.seg_hoy) ? x.seg_hoy : null; }, junto = (l, f) => { const x = l.map(f).filter(hay); return x.length ? x.reduce((a, b) => a + b, 0) : null; };
      const hoy = reds => { const l = deMas(Object.keys(NOMBRES).map(c => [c, junto(reds, k => gano(k, c))])), van = l.filter(x => x[1] > 0); return !l.length ? null : van.length ? ` Hoy, ${junta(van.map(([c, n]) => `${numero(n)} más en ${NOMBRES[c]}`))}.` : l.every(x => x[1] === 0) ? ' Hoy, ninguno nuevo.' : ''; };
      if (e.red === 'facebook' && !e.canal) { const l = cada(c => d.seg('facebook', c)); if (l.length > 1) return con(`En Facebook, ${cuales(l)}.`, hoy(['facebook']) ?? mas(d.deHoy ? (d.redes.facebook || {}).seg_hoy : null)); }
      if (e.red === 'facebook') { const n = d.seg('facebook', e.canal), x = d.redes.facebook || {}; return hay(n) ? `${numero(n)} en Facebook${e.canal ? `, en ${NOMBRES[e.canal]}` : ''}.${e.canal || !d.deHoy ? '' : mas(x.seg_hoy)}` : 'Facebook todavía no me da los seguidores.'; }
      if (e.cuando === 'ayer' || e.cuando === 'semana') return hay(d.subs) ? `De antes no lo tengo.${mas(d.subs)}` : null;
      const suyo = d.canales.filter(c => !e.canal || c.canal === e.canal); if (!suyo.length) return null;
      if (e.canal) { const f = r.meta.pide_subs - suyo[0].subs, n = e.red ? null : d.seg('facebook', e.canal); return `${numero(suyo[0].subs)} en ${NOMBRES[e.canal]}${hay(n) ? `, y ${numero(n)} en Facebook` : ''}.${f > 0 ? ` Faltan ${numero(f)} para los ${r.meta.pide_subs}.` : ''}`; }
      const y = suyo.reduce((a, c) => a + c.subs, 0), f = d.seg('facebook'), gf = d.deHoy && (d.redes.facebook || {}).seg_hoy, dos = hay(d.subs) || hay(gf) ? (d.subs || 0) + (gf || 0) : null;
      if (!e.red && /\b(nuev\w+|gan\w+|sub(i|io|ieron|ido|imos|iste)|entr\w+|llegaron|mas hoy)\b/.test(e.dicho)) { const suyos = hoy(YF_); if (suyos) return suyos === ' Hoy, ninguno nuevo.' ? 'Hoy, ninguno todavía.' : con(suyos.slice(1, -1), ', entre YouTube y Facebook') + '.'; const l = [['YouTube', d.subs], ['Facebook', gf]].filter(x => x[1] > 0); return dos === null ? null : l.length ? `Hoy, ${junta(l.map(([k, n]) => `${n} más en ${k}`))}.` : 'Hoy, ninguno todavía.'; }
      if (!e.red && e.cuando !== 'total' && !/\b(red|redes)\b/.test(e.dicho) && /\bseguidor|me sigue|fans/.test(e.dicho)) { const l = cada(c => junto(YF_, k => d.seg(k, c))); if (l.length > 1 && hay(f)) return con(`Entre YouTube y Facebook: ${cuales(l)}.`, hoy(YF_) || ''); }
      if (!e.red && hay(f) && (e.cada || e.cuando === 'total' || /\bseguidor|me sigue|fans/.test(e.dicho))) return `${numero(y + f)}: ${numero(y)} en YouTube y ${numero(f)} en Facebook.${mas(dos)}`;
      return con(`${mayus(junta(suyo.map(c => `${numero(c.subs)} en ${NOMBRES[c.canal]}`)))}.`, hoy(['youtube']) ?? mas(d.subs));
    },
    comparar(r, d, e) {
      if (!e.red && !e.canal && d.deHoy && !/\bsemana|mes\b/.test(e.dicho)) {      // cada canal contra lo suyo de ayer. TikTok no entra: sus números llegan después
        const todos = Object.keys(NOMBRES), reds = YF_.filter(k => todos.some(c => hay(d.hoyDe(k, c)) && hay(d.hizo(k, c, 1)))), sin = d.TRES.filter(k => !reds.includes(k)).map(k => REDES[k]);
        const l = todos.map(c => [c, d.suma(reds.map(k => d.hoyDe(k, c))), d.suma(reds.map(k => d.hizo(k, c, 1)))]).filter(x => hay(x[1]) && hay(x[2])).sort((a, b) => b[1] - a[1]);
        if (l.length) return `Hasta ahora, sin ${junta(sin)}: ${l.map(([c, h, a]) => `${NOMBRES[c]} ${numero(h)}, ayer ${numero(a)}`).join('. ')}.`;
      }
      const l = (e.red ? [e.red] : d.TRES).map(k => [k, e.red ? d.de(k) : d.hoyDe(k), (d.redes[k] || {}).ayer]).filter(x => hay(x[1]) && hay(x[2])); if (e.canal || !l.length || /\bsemana|mes\b/.test(e.dicho)) return null;
      const [h, a] = [1, 2].map(i => l.reduce((t, x) => t + x[i], 0)), suyas = l.map(x => x[0]), todas = suyas.length === d.TRES.length;
      if (e.red === 'tiktok' && d.atras('tiktok')) return `TikTok sumó ${numero(h)} ayer. El día anterior, ${numero(a)}.`;
      // si alguna queda fuera, se dice cuáles son: con otro total que el de la portada y sin decir por qué, no le cuadraba. A media mañana hoy siempre pierde: se dan los dos números y no se juzga
      return d.cola(`${todas ? 'Hoy van' : `En ${junta(suyas.map(k => REDES[k]))} van`} ${numero(h)}${todas ? '' : ' hoy'}${h > a ? '. Ya pasó lo de ayer' : ''}. Ayer, el día entero, fueron ${numero(a)}.`, suyas);
    },
    /** De la hora, y de la salida si el Panel es el de antes, solo se sabe lo de YouTube: de las otras dos se dice que no se sabe. */
    soloYoutube(que, r, d, e, ahora) { const x = RESPONDE[que](r, d, { ...e, red: null }, ahora); return x && `De ${REDES[e.red]} no lo sé. En YouTube, ${x[0].toLowerCase()}${x.slice(1).replace(/: «[^»]*»/, '')}`; },
    proximo(r, d, e, ahora) {
      if (e.red && e.red !== 'youtube') return RESPONDE.soloYoutube('proximo', r, d, e, ahora);
      const que_dia = { manana: [1, 'Mañana', 'mañana'], pasado: [2, 'Pasado', 'pasado mañana'] }[e.cuando];
      if (que_dia && !e.canal) { const l = d.vienen.filter(s => dia(s.ms) === dia(ahora) + que_dia[0]); return l.length ? `${que_dia[1]}: ${junta(l.map(s => `${NOMBRES[s.canal]} ${aLas(s.ms)}`))}.` : `Para ${que_dia[2]} todavía no veo ninguno.`; }
      const s = d.vienen.find(x => (!e.canal || x.canal === e.canal) && (!que_dia || dia(x.ms) === dia(ahora) + que_dia[0]) && (e.cuando !== 'hoy' || dia(x.ms) === dia(ahora)));
      if (!s && e.cuando === 'hoy') return RESPONDE.salio(r, d, e, ahora) || 'Hoy ya no queda ninguno por salir.';
      if (!s) return e.canal ? `No veo ninguno de ${NOMBRES[e.canal]} por salir${que_dia ? ` ${que_dia[2]}` : ''}.` : 'No hay ninguno por salir.';
      return `${mayus(queDia(s.ms, ahora))} ${aLas(s.ms)}, en ${NOMBRES[s.canal]}${s.titulo ? `: ${titulo(s.titulo, NOMBRE_ENTERO)}` : ''}.`;
    },
    /** Los de hoy en Facebook o en TikTok, donde sale un rato después. El robot confirma cerca de una hora más tarde que de verdad salió: hasta ahí no se sabe, y se dice. null si el Panel no lo manda. */
    salioEn(r, d, e, ahora) {
      const en = REDES[e.red], l = d.hoy.filter(s => s[e.red] !== undefined && (!e.canal || s.canal === e.canal)), s = l[0], va = s && s[e.red]; if (!s) return null;
      if (e.canal) return va === 'si' ? `Sí, ya salió en ${en}.` : va === 'no' ? `No, en ${en} no salió.${s.ya ? ' En YouTube, sí.' : ''}` : va !== 'va' ? RESPONDE.soloYoutube('salio', r, d, e, ahora).replace('no lo sé', 'todavía no lo sé')
        : s.ms > ahora ? `Todavía no. En YouTube sale ${aLas(s.ms)}, y en ${en} un rato después.` : `Todavía no. En ${en} sale un rato después que en YouTube.`;
      const [si, no, falta, duda] = ['si', 'no', 'va', null].map(x => l.filter(y => y[e.red] === x).map(y => NOMBRES[y.canal])), salio = x => `${x.length > 1 ? 'salieron' : 'salió'} ${junta(x)}.`;
      return [si.length ? `Hoy en ${en} ${salio(si)}` : !no.length && !duda.length ? `Hoy en ${en} todavía no sale ninguno.` : '', no.length ? `${si.length ? 'No' : `Hoy en ${en} no`} ${salio(no)}` : '', duda.length ? `De ${junta(duda)}${si.length + no.length ? '' : `, en ${en},`} todavía no lo sé.` : '', falta.length ? `Falta${falta.length > 1 ? 'n' : ''} ${junta(falta)}.` : ''].filter(Boolean).join(' ');
    },
    salio(r, d, e, ahora) {
      if (e.red && e.red !== 'youtube' && !e.antes) return RESPONDE.salioEn(r, d, e, ahora) || RESPONDE.soloYoutube('salio', r, d, e, ahora);
      if (e.cuando === 'ayer') { const l = [...new Set(['youtube', 'facebook'].flatMap(k => ((d.redes[k] || {}).ultimos || []).filter(x => NOMBRES[x.canal] && dia(Date.parse(x.salio)) === dia(ahora) - 1).map(x => x.canal)))]; return l.length ? `Ayer ${l.length === 1 ? 'salió' : 'salieron'} ${junta(l.map(c => NOMBRES[c]))}.` : null; }
      if (!r.salidas || e.antes) return null;
      if (e.canal) {
        const s = d.hoy.find(x => x.canal === e.canal);
        return !s ? `Hoy no hay video de ${NOMBRES[e.canal]}.` : s.ya ? `Sí, salió ${aLas(s.ms)}.` : s.ms > ahora ? `Todavía no. Sale ${aLas(s.ms)}.` : `Tocaba ${aLas(s.ms)}. Falta comprobar que salió.`;
      }
      const ya = d.hoy.filter(s => s.ya), falta = d.hoy.filter(s => s.ms > ahora && !s.ya), duda = d.hoy.filter(s => s.ms <= ahora && !s.ya);
      return [ya.length ? `Hoy ${ya.length === 1 ? 'salió' : 'salieron'} ${junta(ya.map(s => NOMBRES[s.canal]))}.` : duda.length ? '' : 'Hoy todavía no sale ninguno.', falta.length ? `Falta${falta.length > 1 ? 'n' : ''} ${junta(falta.map(s => `${NOMBRES[s.canal]} ${aLas(s.ms)}`))}.` : '', duda.length ? `Falta comprobar ${junta(duda.map(s => NOMBRES[s.canal]))}.` : ''].filter(Boolean).join(' ');
    },
    video(r, d, e, ahora) {
      const todos = ['youtube', 'facebook'].flatMap(k => [...((d.redes[k] || {}).ultimos || []), (d.redes[k] || {}).mejor].filter(x => x && hay(x.vistas) && NOMBRES[x.canal]).map(x => ({ ...x, red: k, ms: Date.parse(x.salio) || 0, llano: plano(x.titulo) })));
      const palabras = e.dicho.split(' ').filter(x => x.length > 3 && !/^(cuant\w*|vistas?|video|short|como|tiene|hizo|lleva|sobre|salio|ayer|manana|ultimo|canal|tuercas?|tribunal|llamastro|jueza|llama|youtube|facebook|tiktok|para|este|esta|esos|todo|todos|hasta|ahora|gente|vieron|saco|mejor|peor|semana)$/.test(x));
      const suyos = l => l.filter(x => (!e.canal || x.canal === e.canal) && (!e.red || x.red === e.red)), nota = x => palabras.filter(p => new RegExp(`\\b${p.slice(0, 5)}`).test(x.llano)).length;
      let l = palabras.length ? suyos(todos).filter(x => nota(x)).sort((a, b) => nota(b) - nota(a) || b.ms - a.ms) : suyos(todos).filter(x => x.ms && (e.cuando !== 'ayer' || dia(x.ms) === dia(ahora) - 1) && (e.cuando !== 'hoy' || dia(x.ms) === dia(ahora))).sort((a, b) => b.ms - a.ms);
      if (!l.length) return !palabras.length && e.cuando === 'hoy' ? RESPONDE.salio(r, d, e, ahora) : null;
      const este = l.filter(x => x.canal === l[0].canal && x.llano.slice(0, 18) === l[0].llano.slice(0, 18)), van = Object.values(Object.fromEntries(este.map(x => [x.red, x]))).sort((a, b) => b.vistas - a.vistas);
      return `${titulo(l[0].titulo, NOMBRE_ENTERO)}: ${junta(van.map(x => `${numero(x.vistas)} en ${REDES[x.red]}`))}.`;
    },
    /** Cuánto falta para cobrar, red por red: la misma cuenta que enseña la hoja de cada canal. Si no dice de cuál, el que va primero. */
    monetizar(r, d, e, ahora) {
      if (e.red === 'tiktok') return 'En Perú, TikTok todavía no paga por vistas.';
      const suyo = (k, c) => ((d.redes[k] || {}).canales || []).find(x => x.canal === c) || {}, mes = (k, c) => (suyo(k, c).gente || {}).mes, de = c => { const y = d.canales.find(x => x.canal === c) || {}; return L.cobrar({ subs: y.subs, vistas90: y.vistas90, sigue: d.seg('facebook', c), ritmo: { youtube: mes('youtube', c), facebook: mes('facebook', c) } }, ahora); };
      const y = e.canal || (d.canales[0] || {}).canal, f = e.canal || (cada(c => d.seg('facebook', c))[0] || [])[0], quien = c => `${NOMBRES[c]}${e.canal ? '' : ', el primero,'}`;
      const paso = (x, que) => !x.llega || !/\bcuando\b/.test(e.dicho) ? '' : x.llega.quieto ? ' Estos días no creció.' : ` ${que}, a este paso, ${x.llega.lejos ? 'en más de tres años' : `en ${x.llega.dicho}`}.`;      // la gente se puede calcular; las vistas que pide YouTube, no: por eso se dice de qué es esa fecha
      const yt = y && de(y).youtube, fb = f && de(f).facebook;
      if (e.red === 'facebook') return !fb || fb.falta === null ? null : fb.falta ? con(`A ${quien(f)} le faltan ${numero(fb.falta)} seguidores para las Estrellas de Facebook.`, paso(fb, 'Los') || ' Por los reels paga solo con invitación.').replace(/ Los, a este paso, /, ' A este paso, ') : `${NOMBRES[f]} ya llega a las Estrellas de Facebook. Hay que pedirlas.`;
      if (!yt || yt.falta === null) return null;
      if (!e.red && e.cada && fb && fb.falta) return corta(`En YouTube, a ${NOMBRES[y]} le faltan ${numero(yt.falta)} suscriptores. En Facebook, a ${NOMBRES[f]}, ${numero(fb.falta)} seguidores. TikTok no paga por vistas.`);
      const vistas = hay(yt.vistas) ? Math.max(0, yt.pide_vistas - yt.vistas) : null, faltan = [yt.falta ? `${numero(yt.falta)} suscriptores` : '', vistas ? `${numero(vistas)} de vistas en noventa días` : ''].filter(Boolean);
      if (!faltan.length) return vistas === null ? null : `${NOMBRES[y]} ya llega. Hay que pedirlo en YouTube.`;
      return con(`A ${quien(y)} le faltan ${junta(faltan)}.`, paso(yt, 'Los suscriptores') || (vistas === null && yt.falta ? ' Después, las vistas.' : ''));
    },
    listos(r, d, e, ahora) {
      const l = r.listos; if (!l || !e.canal && !Object.keys(NOMBRES).every(c => hay(l[c]))) return null;
      // hasta qué día alcanzan, sin huecos: «Tuerca y Llamastro, hasta el lunes»
      const a = r.salidas ? L.asegurados(r.salidas, ahora) : {}, hasta = c => a[c] && a[c].hasta !== null ? queDia(ahora + a[c].hasta * DIA, ahora) : null;
      if (e.canal) return hay(l[e.canal]) ? `${NOMBRES[e.canal]} tiene ${l[e.canal] || 'cero'} por delante${hasta(e.canal) ? `: alcanzan hasta ${hasta(e.canal)}` : ''}.` : null;
      const van = Object.keys(NOMBRES).map(c => [c, +l[c] || 0]), t = van.reduce((x, y) => x + y[1], 0), dias = {}; for (const c of Object.keys(NOMBRES)) if (hasta(c)) (dias[hasta(c)] ||= []).push(NOMBRES[c]);
      return con(`${t} por delante: ${junta(van.map(([c, n]) => `${n} de ${NOMBRES[c]}`))}.`, Object.keys(dias).length ? ` ${Object.entries(dias).map(([x, l]) => `${junta(l)}, hasta ${x}`).join('. ')}.` : '');
    },
    haciendo(r, d, e, ahora) {
      if (r.trabaja === undefined) return null;
      const w = r.trabaja, ms = w && Date.parse(w.desde), desde = ms ? `, desde ${aLas(ms).slice(2)}` : '', c = w && (w.canal || canalDe(w.video));
      const que = c && r.temas && r.temas[c] && r.temas[c].haciendo; return !w ? 'Ahora nada. El próximo video empieza solo.' : con(`${c ? `Un video de ${NOMBRES[c]}` : 'Un video'}${desde}.`, que ? ` Se llama ${titulo(que, NOMBRE_ENTERO)}.` : '');
    },
    mejor(r, d, e, ahora) {
      if (e.cuando === 'ayer' && !/\b(canal|canales|red|redes|donde)\b/.test(e.dicho)) { const x = ['youtube', 'facebook'].flatMap(k => ((d.redes[k] || {}).ultimos || []).filter(y => hay(y.vistas) && NOMBRES[y.canal] && (!e.canal || y.canal === e.canal) && (!e.red || k === e.red) && dia(Date.parse(y.salio)) === dia(ahora) - 1).map(y => ({ ...y, red: k }))).sort((a, b) => b.vistas - a.vistas)[0]; return x ? `De los de ayer, ${titulo(x.titulo, NOMBRE_ENTERO)}: ${numero(x.vistas)} en ${REDES[x.red]}.` : null; }
      if (/\b(canal|canales)\b/.test(e.dicho) && !e.canal) { const l = deMas(Object.keys(NOMBRES).map(c => [c, e.red ? d.de(e.red, c) : d.delCanal(c)])); return l.length ? d.cola(`${e.red && d.atras(e.red) ? 'Ayer' : 'Hoy'}, ${NOMBRES[l[0][0]]}: ${numero(l[0][1])} vistas${e.red ? ` en ${REDES[e.red]}` : d.solo}.${l[1] ? ` Sigue ${NOMBRES[l[1][0]]}, con ${numero(l[1][1])}.` : ''}`, e.red ? [e.red] : d.TRES) : null; }
      if (/\b(red|redes|donde)\b/.test(e.dicho)) { const l = deMas(d.TRES.map(k => [k, d.hoyDe(k, e.canal)])); return l.length > 1 ? d.cola(`Hoy, ${REDES[l[0][0]]}: ${numero(l[0][1])} vistas. ${junta(l.slice(1).map(([k, n]) => `${REDES[k]}, ${numero(n)}`))}.`) : null; }
      // de un canal, el más visto suyo; si el Panel es de antes, el que mejor va de cada red
      const suyo = k => { const x = d.redes[k] || {}, y = e.canal && (x.canales || []).find(c => c.canal === e.canal); return y && y.mejor ? { ...y.mejor, canal: e.canal } : x.mejor; };
      const l = Object.keys(REDES).filter(k => !e.red || k === e.red).map(k => [k, suyo(k)]).filter(x => x[1] && hay(x[1].vistas) && NOMBRES[x[1].canal] && (!e.canal || x[1].canal === e.canal)).sort((a, b) => b[1].vistas - a[1].vistas)[0];
      return l ? `${titulo(l[1].titulo, NOMBRE_ENTERO)}, de ${NOMBRES[l[1].canal]}: ${numero(l[1].vistas)} vistas en ${REDES[l[0]]}.` : null;
    },
    pagos(r, d, e, ahora) {
      if (!r.pagos || !r.pagos.length) return r.pagos ? 'Todavía no tengo tus pagos.' : null;
      if (halla(SERVICIO, e.dicho) === 'claude') return `Ese no lo llevo. Llevo ${junta(r.pagos.map(p => p.que))}.`;
      const f = x => Date.parse(x.dia + 'T12:00:00-05:00'), fecha = (x, conMes) => { const l = lima(f(x)); return `el ${l.getUTCDate()}${conMes ? ` de ${MESES[l.getUTCMonth()]}` : ''}`; };
      const l = r.pagos.slice().sort((a, b) => f(a) - f(b)); if (!l.length) return 'Todavía no tengo tus pagos.';
      const nombra = SERVICIO.filter(([, x]) => x.test(e.dicho)), cual = nombra.length === 1 ? nombra[0][0] : null, p = cual && l.find(x => plano(x.que).replace(/ /g, '').includes(cual)), en = x => { const n = dia(f(x)) - dia(ahora); return ` ${mayus(plazo(n))}.`; };
      if (cual && !p) return null;
      if (p) return `${p.que}: ${dinero(p.monto)}, ${fecha(p, true)}.${en(p)}`;
      if (e.cuando === 'hoy' && dia(f(l[0])) !== dia(ahora)) return `Hoy no. Lo próximo: ${l[0].que}, ${dinero(l[0].monto)}, ${fecha(l[0], true)}.`;
      if (/\b(al mes|mensual|cada mes|total|por todo|junto)\b/.test(e.dicho)) {
        const suma = {}; for (const x of l) { const y = /^(\d+) (sol|dólar)(?:es)?(?: con (\d+))?$/.exec(dinero(x.monto)); if (!y) return null; const k = y[2] === 'sol' ? 'S/' : 'US$'; suma[k] = (suma[k] || 0) + parseFloat(`${y[1]}.${y[3] || 0}`); }
        return `${junta(Object.entries(suma).map(([m, n]) => dinero(`${m} ${n.toFixed(2)}`)))} al mes.`;
      }
      if (/\b(proxim[oa]|primero|sigue|ahora|toca|cuantos dias|cuanto falta)\b/.test(e.dicho) || l.length === 1) return `Lo próximo: ${l[0].que}, ${dinero(l[0].monto)}, ${fecha(l[0], true)}.${en(l[0])}`;
      return `${l.slice(0, 3).map((x, i) => `${x.que}, ${dinero(x.monto)}, ${fecha(x, i === 0 || lima(f(x)).getUTCMonth() !== lima(f(l[i - 1])).getUTCMonth())}`).join('. ')}.`;
    },
    necesitas(r, d, e, ahora = Date.now()) { const p = tocaPagar(r, ahora); if (r.color === 'bad') return corta(`${breve(r.oir)} ${p}`); return corta([p, r.color === 'mute' ? r.oir : r.propuesta ? `${p ? 'Y tu' : 'Solo tu'} sí o tu no: «${r.propuesta.frase}».` : p ? '' : r.color === 'fix' ? `De ti, nada. ${corta(r.oir, 20)}` : 'Nada. Todo va solo.'].filter(Boolean).join(' ')); },
    propuesta(r) { return r.propuesta ? `«${r.propuesta.frase}». Óyela y dime sí o no.` : 'Ahora no hay nada que aprobar.'; },
    idea_ayuda: r => corta(r.propuesta.ayuda), idea_como: r => corta(`${r.propuesta.que} ${r.propuesta.como}`), idea_riesgo: r => { const n = r.propuesta.cuesta_videos; return corta(`${n > 0 ? `Cuesta lo que ${n === 1 ? 'un video' : n + ' videos'}.` : `No cuesta dinero${n === 0 ? ' ni videos' : ''}.`} ${r.propuesta.no_perjudica}`); },
    canal(r, d, e, ahora) {
      const c = d.canales.find(x => x.canal === e.canal), n = d.delCanal(e.canal), s = d.vienen.find(x => x.canal === e.canal); if (!c) return null;
      return `${NOMBRES[e.canal]}: ${numero(c.subs)} suscriptores${hay(n) ? ` y ${numero(n)} vistas hoy${d.solo}${d.hastaTodas}` : ''}. ${s ? `El próximo, ${queDia(s.ms, ahora)} ${aLas(s.ms)}.` : 'Sin video por salir.'}`;
    },
    red(r, d, e) {
      if (e.red === 'tiktok') return RESPONDE.vistas(r, d, { ...e, cuando: null });
      const van = cada(c => d.de(e.red, c)), suyos = cada(c => d.seg(e.red, c)); if (van.length > 1) return con(`${REDES[e.red]} hoy${d.hasta(e.red) && ', ' + d.hasta(e.red)}: ${cuales(van)}.`, suyos.length > 1 ? ` ${e.red === 'youtube' ? 'Suscriptores' : 'Seguidores'}: ${cuales(suyos)}.` : '');
      const n = d.de(e.red), g = d.seg(e.red); if (!hay(n)) return `${REDES[e.red]} todavía no me da las vistas de hoy.${hay(g) ? ` Tienes ${numero(g)} seguidores.` : ''}`;
      const l = deMas(Object.keys(NOMBRES).map(c => [c, d.de(e.red, c)])).filter(x => x[1] > 0);
      return `${REDES[e.red]}: ${numero(n)} hoy${d.hasta(e.red) && ', ' + d.hasta(e.red)}${l.length ? `. Va primero ${NOMBRES[l[0][0]]}, con ${numero(l[0][1])}` : ''}.${hay(g) ? ` Tienes ${numero(g)} ${e.red === 'youtube' ? 'suscriptores' : 'seguidores'}.` : ''}`;
    },
    todo(r, d, e, ahora) {
      const p = tocaPagar(r, ahora); if (r.color === 'bad') return RESPONDE.necesitas(r, d, e, ahora); if (r.color !== 'ok' && r.color !== 'idea') return corta(`${p ? p + ' ' : ''}${r.frase}. ${breve(r.oir)}`);
      const s = d.vienen[0]; return [p || 'Todo bien.', (l => l.length ? `Hoy va primero ${NOMBRES[l[0][0]]}, con ${numero(l[0][1])} vistas${d.solo}${d.hastaTodas}.` : '')(cada(d.delCanal).filter(x => x[1] > 0)), s ? `El próximo, ${queDia(s.ms, ahora)} ${aLas(s.ms)}, en ${NOMBRES[s.canal]}.` : '', r.propuesta ? `Espera tu sí: «${r.propuesta.frase}».` : ''].filter(Boolean).join(' ');
    },
    pedidos(r, d, e) {
      const l = r.pedidos || []; if (!l.length) return 'No me has pedido nada todavía.';
      const suyas = new Set(e.dicho.split(' ').filter(x => x.length > 4 && !/^(pedid|pedi|dije|encarg|quedo|sobre|hiciste)/.test(x))), igual = p => plano(p.texto).split(' ').filter(x => suyas.has(x)).length, p = l.slice().sort((a, b) => igual(b) - igual(a))[0];
      const falta = teAviso(ESPERA[p.va] || 'Anotado.', r.avisa); return corta(`${titulo(p.texto)}: ${['anotado', 'espera'].includes(p.estado) ? falta[0].toLowerCase() + falta.slice(1) : p.estado === 'haciendo' ? 'lo estoy haciendo.' : p.dicho}`);
    },
    instagram: () => 'En Instagram no publicamos. Tus redes son YouTube, Facebook y TikTok.',
    gracias: () => 'De nada.', saludo: (r, d, e, ahora) => `${/buen(os)? dias?/.test(e.entero) ? 'Buenos días' : /buenas tardes/.test(e.entero) ? 'Buenas tardes' : /buenas noches/.test(e.entero) ? 'Buenas noches' : 'Hola'}. ${RESPONDE.todo(r, d, e, ahora)}`,
    aqui_estoy: () => 'Aquí estoy. Dime.', espera: () => 'Te espero.', listo: () => 'Listo.', dejalo: () => 'Está bien, lo dejo.', perdon: () => 'Perdón. Dímelo de otra forma.', luego: () => 'Está bien. Ahí te espera.', no_pague: () => 'Está bien. Sigue pendiente.', no_gusta: () => '¿Qué le cambio? Dímelo todo junto.',
    hora: (r, d, e, ahora) => `${lima(ahora).getUTCHours() % 12 === 1 ? 'Es' : 'Son'} ${aLas(ahora).slice(2)}.`, fecha: (r, d, e, ahora) => `Hoy es ${SEMANA[lima(ahora).getUTCDay()]} ${lima(ahora).getUTCDate()}.`, ayuda: () => 'Pregúntame por vistas, seguidores, videos o pagos. O pídeme un cambio.',
    sigue: () => 'Sigo. Si te necesito, te aviso.', adios: () => 'Descansa. Yo sigo, y si te necesito te aviso.', gusta: () => '¡Qué bueno!', nose: () => 'Sin apuro. Aquí te espera.',
    /** Cuánto queda de lo que se gasta haciendo videos, y cuándo se llena. Va por lo que hace cada cosa, no por su marca. */
    cupo(r, d, e, ahora) {
      if (!r.reservas || !r.reservas.length) return null; const de = { google: 'filmar', elevenlabs: 'voces', chatgpt: 'revisar', claude: 'pensar' }[halla(SERVICIO, e.dicho)], l = r.reservas.filter(x => !de || x.que === de), QUE = { filmar: 'Para filmar', voces: 'Para las voces', revisar: 'Para revisar', pensar: 'Lo de pensar' };
      const llena = x => x.llena ? queDia(Date.parse(x.llena.length > 10 ? x.llena : x.llena + 'T12:00:00-05:00'), ahora) : '', dice = (x, largo) => hay(x.queda) ? `${QUE[x.que]}, ${Math.round(x.queda * 100)} %${largo && llena(x) ? `; se llena ${llena(x)}` : ''}.` : llena(x) ? `${QUE[x.que]} se renueva ${llena(x)}.` : '';
      const van = l.map(x => dice(x, l.length === 1 || hay(x.queda) && x.queda < .2)).filter(Boolean); return van.length ? van.reduce((a, b) => con(a, ' ' + b)) : null;
    },
    gastaste: () => null, pague: () => null,
  };

  // ── Lo que ve mientras la fábrica trabaja en lo suyo. «va» lo dice el vigilante ──
  const ESPERA = { ya: 'Lo estoy viendo. Te contesto aquí.', turno: 'Estoy con un video. Apenas acabe lo veo.', fila: 'Estoy con otra cosa. Este sigue.', prueba: 'Estoy probando un cambio. Después sigue este.', manana: 'Hoy ya no alcanza. Este sigue mañana.', cupo: 'Esta semana ya no alcanza. Lo hago la próxima.', videos: 'Primero junto videos. Después lo hago.', tanda: 'Lo hago con el próximo video.', cambio: 'Anotado. Empiezo a cambiarlo en un rato.', apagado: 'Eso lo vemos en tu chat.' };
  /** Con los avisos activados, y un Panel que avisa cuando le contestan, no hace falta que se quede mirando. */
  const teAviso = (t, avisa) => avisa ? t.replace('Te contesto aquí', 'Te aviso') : t;

  /**
   * Qué se hace con lo que dijo: {via, texto, boton, manda, e}. «via»: «aqui» (ya está contestado), «pedido» (se manda ya, entero), «decidir» (sí o no a lo que
   * está abierto), «averigua» (hay que pensarlo o no está en el teléfono) o «duda» (no se entendió). En las dos últimas no sale nada sin un toque: van dos pedidos
   * al día. «manda»: el texto, entero, que viaja con ese toque. Botones: «Sí» y «No» deciden; «Abrir» lleva a su chat con `manda` escrito; «Pedirlo» lo manda a la
   * fábrica; «Oír» y «Deshacer», como siempre.
   * `d`: {r: el estado del Panel, recibido, oida: la propuesta que ya oyó y de la que se está hablando, espera: el botón que ofrece el último mensaje, si es una
   * pregunta, pago: el que ofrece ese botón, seguro: ya se le preguntó si de verdad lo marca, gris: la frase de la pantalla si lo que se sabe es de hace rato, antes: el `e` de la vez anterior si fue hace poco, pendiente: el texto que esperaba ese botón, dijo: lo que acaba de decidir y todavía no sale}. Con «espera», un «sí» contesta esa pregunta y no la propuesta.
   */
  function atiende(texto, d, ahora) {
    const r = d && d.r, abierta = r && r.propuesta, oida = !!abierta && d.oida === abierta.id, pregunto_ = oida || !!(d && d.espera), e = entiende(texto, d && d.antes, pregunto_, !!abierta || pregunto_), suyo = String(texto).trim().replace(/\s+/g, ' ');
    const de = (via, t, boton = null) => ({ via, texto: t && corta(t), boton, manda: ['pedido', 'averigua', 'duda'].includes(via) || boton === 'Abrir' ? suyo : null, e });
    const marco = p => { const l = lima(Date.parse(p.dia + 'T12:00:00-05:00')); return { ...de('aqui', `¿Marco ${p.que} como pagado, el del ${l.getUTCDate()} de ${MESES[l.getUTCMonth()]}?`, 'Ya pagué'), pago: p, e: { ...e, que: 'pague' } }; };
    const decide = dice => ({ ...de('decidir', `${dice === 'si' ? 'Sí' : 'No'} a «${abierta.frase}».`, 'Volver'), e: { ...e, que: dice } });
    if (CLAVE.test(texto)) return { ...de('aqui', 'Eso parece una clave. No la mandes por aquí.'), manda: null };
    if (e.que === 'repite') return de(e.que, null);
    if (e.que === 'calla') return de(e.que, /\b(para|detente|stop)\b/.test(claro(texto)) ? 'Me callo. Para parar la fábrica, dilo en tu chat.' : 'Está bien.');
    if (d && d.espera && ['si', 'no', 'si?', 'no?'].includes(e.que)) {
      if (e.que[0] === 'n') return de('aqui', 'Está bien, lo dejo.');
      if (d.espera === 'Ya pagué' && d.pago && !d.seguro) return marco(d.pago);      // «ok, gracias» a «Paga Google: faltan 2 días» no es que ya pagó: se le pregunta
      return oida && (d.espera === 'Sí' || d.espera === 'No') ? decide(d.espera === 'Sí' ? 'si' : 'no') : de('confirma', null);
    }
    if (e.que === 'vacio') return de('duda', 'No te oí. Dilo otra vez.');
    if (['aqui_estoy', 'espera', 'listo', 'dejalo', 'perdon', 'luego', 'no_gusta', 'no_pague', 'hora', 'fecha'].includes(e.que)) return de('aqui', RESPONDE[e.que](r, null, e, ahora));
    if (['si', 'no', 'si?', 'no?'].includes(e.que)) {
      if (d.dijo && e.que.startsWith(d.dijo)) return de('aqui', 'Listo.');      // ya lo dijo hace un momento
      if (!abierta) return de('aqui', e.que[0] === 'n' ? 'Está bien.' : 'Ahora no hay nada que aprobar.');
      if (!oida) return de('aqui', `Primero óyela: «${abierta.frase}».`, 'Oír');
      if (e.que === 'si' || e.que === 'no') return decide(e.que);
      return { ...de('aqui', `¿Digo que ${e.que === 'si?' ? 'sí' : 'no'} a «${abierta.frase}»?`, e.que === 'si?' ? 'Sí' : 'No'), e: { ...e, que: e.que === 'si?' ? 'si_quizas' : 'no_quizas' } };
    }
    if (e.que === 'cambio') return { ...de('pedido', null), manda: d && d.pendiente ? `${d.pendiente}. ${suyo}` : abierta ? `Sobre la propuesta «${abierta.frase}»: ${suyo}` : suyo };      // la propuesta sigue abierta y viaja lo que dijo
    if (e.que === 'nose' && !abierta) return de('aqui', 'Está bien. Aquí estoy.');
    if (e.que === 'parar') return de('aqui', 'Desde aquí no puedo parar la fábrica. Lo vemos en tu chat.', 'Abrir');
    if (e.que === 'pedido') return de('pedido', null);
    if (e.que === 'deshacer') { const p = ((r && r.pedidos) || []).find(x => x.se_deshace); return p ? de('aqui', `¿Deshago ${titulo(p.texto)}?`, 'Deshacer') : de('aqui', (r && r.pedidos || []).some(x => ['anotado', 'espera', 'haciendo'].includes(x.estado)) ? 'Ya salió. Cuando quede, lo puedes deshacer.' : 'No hay nada que deshacer.'); }
    const idea = abierta && (['razon', 'duda', 'ayuda', 'pagos', 'gastaste', 'necesitas', 'repite', 'monetizar'].includes(e.que) || /^(de que (es|va|trata|se trata)|que es|cual es|como es)$/.test(e.dicho)) && !e.canal && !e.red && DE_LA_IDEA.find(([, x]) => x.test(e.dicho));
    if (idea && typeof abierta.ayuda === 'string') return { ...de('aqui', RESPONDE[idea[0]](r), 'Oír'), e: { ...e, que: idea[0] } };
    if (e.que === 'pague') { const x = (r && r.pagos || []).slice().sort((a, b) => a.dia < b.dia ? -1 : 1), k = (SERVICIO.find(([, y]) => y.test(e.dicho)) || [])[0], p = k ? x.find(y => plano(y.que).replace(/ /g, '').includes(k)) : x[0]; return p ? marco(p) : de('aqui', 'Todavía no tengo tus pagos.'); }
    if (e.que === 'queja') return r && ['bad', 'fix', 'mute'].includes(r.color) ? de('aqui', RESPONDE.necesitas(r)) : /[¿?]/.test(texto) ? de('averigua', `${NO_TENGO} Lo vemos en tu chat.`, 'Abrir') : de('duda', 'No te entendí. ¿Se lo pido a la fábrica?', 'Pedirlo');
    if (e.que === 'razon' && r && ['bad', 'fix', 'mute'].includes(r.color) && /\b(fall|mal|pas[aoó]|sali?o?|error|rojo|amarill)/.test(e.dicho)) return de('aqui', RESPONDE.necesitas(r));
    if (e.que === 'razon') return de('averigua', 'Eso hay que pensarlo. Lo vemos en tu chat.', 'Abrir');
    if (e.que === 'duda') return pregunto(e.dicho, String(texto)) ? de('averigua', `${NO_TENGO} Lo vemos en tu chat.`, 'Abrir') : de('duda', 'No te entendí. ¿Se lo pido a la fábrica?', 'Pedirlo');
    if (!r) return de('aqui', 'Todavía no tengo datos. Dame un segundo.');
    // con lo de hace rato no se dice «todo bien» ni «nada»: se dice de cuándo es, como en la pantalla
    if (d.gris && ['todo', 'saludo', 'necesitas', 'propuesta', 'haciendo'].includes(e.que)) {
      const p = tocaPagar(r, ahora), t0 = Date.parse(r.hora), supe = r.color === 'idea' ? 'te esperaba una idea' : r.frase[0].toLowerCase() + r.frase.slice(1);
      return de('aqui', `${d.gris === 'Un momento' ? 'Todavía no me contestan' : d.gris}. Lo último que supe${Number.isNaN(t0) ? '' : `, ${queDia(t0, ahora)} ${aLas(t0)}`}: ${supe}.${p ? ' ' + p : ''}`);
    }
    const dicho = RESPONDE[e.que](r, lee(r, ahora), e, ahora) || (e.sigue && e.canal ? RESPONDE.canal(r, lee(r, ahora), e, ahora) : null);
    if (!dicho) return de('averigua', `${NO_TENGO} Lo vemos en tu chat.`, 'Abrir');
    // Sin internet se dice de cuándo es el dato, nunca como si fuera de ahora. Lo que no trae ningún dato («no tengo», «nada») no lleva fecha
    const viejo = ahora - d.recibido > FRESCO && (/\d/.test(dicho) || ['salio', 'proximo'].includes(e.que)) && !['pagos', 'instagram'].includes(e.que), ms = Date.parse(r.hora), cuando = queDia(ms, ahora);
    const dato = viejo && !Number.isNaN(ms) ? ` Dato ${cuando === 'hoy' ? `de ${aLas(ms).slice(2)}` : cuando === 'ayer' ? 'de ayer' : `d${cuando}`}.` : '';
    const debe = ['necesitas', 'todo'].includes(e.que) && r.color !== 'bad' && tocaPagar(r, ahora) ? r.pagos.slice().sort((a, b) => cobro(a, ahora) - cobro(b, ahora))[0] : null;      // con su botón: así un «sí» también vale
    return { ...de('aqui', dicho, debe ? 'Ya pagué' : e.que === 'propuesta' && r.propuesta ? 'Oír' : null), pago: debe, texto: corta(dicho, PALABRAS_MAX - cuantas(dato)) + dato };
  }

  /** Cómo se ve un pedido en este momento: {ella, piensa, boton, sello}. «sello» cambia cuando cambia la respuesta: con eso se sabe si ya la leyó. `avisa`: le va a sonar cuando le contesten. */
  function comoVa(p, pendiente, red, avisa) {
    const dice = (ella, k) => ({ ella, piensa: false, boton: null, sello: `${ella}`, ...k });
    if (pendiente && pendiente.error) return dice(corta(pendiente.error), { boton: 'Abrir' });
    if (pendiente && !pendiente.enviado) return pendiente.espera ? dice(corta(pendiente.espera)) : red === 'sin' ? dice('Sin internet. Lo mando apenas vuelva.') : red === 'vigilante' || Date.now() - pendiente.desde > 20 * SEG ? dice('No me contestan. Lo guardé y sale apenas pueda.') : dice(null, { piensa: true, sello: 'mandando' });      // tres puntos para siempre parecen una falla
    if (!p || p.estado === 'anotado' || p.estado === 'espera') { const va = (p && p.va) || (pendiente && pendiente.va); return dice(teAviso(ESPERA[va] || 'Anotado. Te contesto aquí.', avisa), { boton: va === 'apagado' ? 'Abrir' : null }); }
    if (p.estado === 'haciendo') return dice('Lo estoy haciendo.', { piensa: true });
    if (p.estado === 'deshecho') return dice('Listo, quedó como antes.');
    return dice(corta(p.dicho), { boton: p.estado === 'conversar' || p.estado === 'no_pudo' ? 'Abrir' : p.se_deshace ? 'Deshacer' : null });
  }
  // ── Cada cuánto pregunta mientras espera, en milésimas. Solo con la pantalla a la vista ──
  function cadaCuanto(p, ahora) {
    const paso = ahora - p.desde;
    if (p.estado === 'mandando') return paso < 15 * SEG ? 4 * SEG : paso < 2 * MIN ? 15 * SEG : MIN;      // todavía no llegó: Google a veces tropieza, y él está mirando los puntos
    if (p.estado !== 'haciendo' && p.va !== 'ya') return paso < 10 * MIN ? MIN : 5 * MIN;      // espera turno, o es para mañana: no hay apuro
    return paso < 3 * MIN ? 10 * SEG : paso < 10 * MIN ? 20 * SEG : paso < HORA ? MIN : 5 * MIN;
  }

  // ── Viendo un video antes de que salga: «no le cambies nada» no es un cambio, y «no lo publiques» tampoco (desde aquí no se puede frenar). La frase entera: «no cambies la música» y «no subas tanto la voz» sí lo son ──
  const DETRAS = '(?: (?:este|ese|el|la|video|por favor|porfa|todavia|hoy|mejor|ya|nomas|no mas|gracias|asi|todo|nada|pues|no))*$', DELANTE = '^(?:(?:no|nada|mejor|bueno|ya|ok|asi|todo bien|esta bien|por favor|porfa|entonces|y|pues|oye|no me gusta|no me convence|este|ese|el|video) )*';
  const SIN_CAMBIO = new RegExp(DELANTE + '(?:dejal[oa](?: (?:asi|igual|tal cual|ahi|como (?:esta|estaba)))?|que (?:se )?(?:salga|quede|vaya) (?:asi|igual|tal cual|como (?:esta|estaba))|no (?:le |lo |la )?cambi(?:es|en)|sin (?:ningun )?cambios?|no hay (?:ningun )?cambios?|ningun cambio|no (?:le )?hagas nada|(?:esta|quedo) (?:bien|perfecto|bueno|genial|chevere) asi|asi (?:esta|queda) (?:bien|perfecto))' + DETRAS);
  const NO_SALE = new RegExp(DELANTE + '(?:no (?:lo |la )?(?:subas?|suban|publiques?|publiquen|saques?|saquen)|que no (?:salga|se (?:publique|suba)|lo (?:suban|publiquen|saquen))|no quiero que (?:salga|se (?:publique|suba)|lo (?:subas?|suban|publiques?|publiquen|saques?|saquen))|no (?:debe|puede|deberia|tiene que) salir|(?:paralo|frenalo|detenlo)|(?:para|frena|deten|cancela|borra|elimina|quita) (?:el|este|ese) video)' + DETRAS);
  return { sinCambio: t => SIN_CAMBIO.test(plano(t)), noSale: t => NO_SALE.test(plano(t)), clara, colgada, esClave: t => CLAVE.test(t), DICTADO_MAX, ESPERA, NOMBRES, PALABRAS_MAX, PEDIDO_MAX, REDES, atiende, cadaCuanto, comoVa, corta, cuantas, dinero, entiende, numero, plano, respuesta };
})();
if (typeof module !== 'undefined') module.exports = Charla;
