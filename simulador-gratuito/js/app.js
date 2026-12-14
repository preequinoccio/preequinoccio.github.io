/* Simulador de admisión — Pre Equinoccio
   Lógica de la aplicación: registro, examen cronometrado, resultados y revisión.
   Funciona sin servidor: el avance se guarda en el navegador del estudiante. */
(function () {
  'use strict';

  var C = window.CONFIG, B = window.BANCO || {};
  var AREAS = C.areas, AREA = {};
  AREAS.forEach(function (a) { AREA[a.id] = a; });
  var N_AREA = C.preguntasPorArea, TOTAL = AREAS.length * N_AREA, DUR = C.minutosTotales * 60;
  // Modo: ?modo=repaso → retroalimentación al instante y sin reloj. Sin parámetro → modo prueba.
  var REPASO = /[?&]modo=repaso\b/.test(location.search), SUF = REPASO ? '-repaso' : '';
  var K_STATE = 'eq-sim-v1-estado' + SUF, K_HIST = 'eq-sim-v1-historial' + SUF, K_SEEN = 'eq-sim-v1-vistas', K_ALUMNO = 'eq-sim-v1-alumno';
  var LETTERS = ['A', 'B', 'C', 'D', 'E'];
  var S = null, tickId = null, warned = {}, revFilter = 'todas';

  // ——— Utilidades ———
  function $(id) { return document.getElementById(id); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* almacenamiento no disponible */ } }
  function del(k) { try { localStorage.removeItem(k); } catch (e) { /* nada */ } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(s) {
    return String(s)
      .replace(/√\{([^{}]+)\}/g, '√<span class="rad">$1</span>')
      .replace(/\[\[(.+?)\|(.+?)\]\]/g, '<span class="frac"><span class="num">$1</span><span class="den">$2</span></span>');
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mmss(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function humanTime(sec) { sec = Math.round(sec); var m = Math.floor(sec / 60), s = sec % 60; return m + ' min ' + (s < 10 ? '0' : '') + s + ' s'; }
  function fecha(ts) { try { return new Date(ts).toLocaleString('es-EC', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return new Date(ts).toISOString(); } }
  function show(id) { ['s-inicio', 's-examen', 's-resultado', 's-revision'].forEach(function (s) { $(s).classList.toggle('hidden', s !== id); }); window.scrollTo(0, 0); }
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.add('hidden'); }, ms || 3200); }
  function persist() { if (S) save(K_STATE, S); }
  function isFig(s) { return /^\s*<svg/.test(s); }

  // ——— Cédula ecuatoriana (dígito verificador, módulo 10) ———
  function cedulaValida(c) {
    if (!/^\d{10}$/.test(c)) return false;
    var prov = parseInt(c.slice(0, 2), 10);
    if (!((prov >= 1 && prov <= 24) || prov === 30)) return false;
    if (parseInt(c[2], 10) >= 6) return false;
    var coef = [2, 1, 2, 1, 2, 1, 2, 1, 2], sum = 0;
    for (var i = 0; i < 9; i++) { var p = parseInt(c[i], 10) * coef[i]; sum += p > 9 ? p - 9 : p; }
    return (10 - (sum % 10)) % 10 === parseInt(c[9], 10);
  }

  // ——— Diálogo ———
  function dialog(title, body, actions) {
    $('dlg-title').textContent = title;
    $('dlg-body').innerHTML = body;
    var box = $('dlg-actions'); box.innerHTML = '';
    actions.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn ' + (a.cls || ''); b.textContent = a.label;
      b.addEventListener('click', function () { closeDialog(); if (a.fn) a.fn(); });
      box.appendChild(b);
    });
    $('dlg').classList.remove('hidden');
    var last = box.lastChild; if (last) last.focus();
  }
  function closeDialog() { $('dlg').classList.add('hidden'); }
  function dialogOpen() { return !$('dlg').classList.contains('hidden'); }

  // ——— Selección de preguntas: 5 al azar por área, evitando repetir las ya vistas en este dispositivo ———
  function pickItems() {
    var seen = load(K_SEEN, {}), items = [];
    AREAS.forEach(function (a) {
      var bank = B[a.id] || [];
      var all = bank.map(function (_, i) { return i; });
      var vistas = seen[a.id] || [];
      var nuevas = all.filter(function (i) { return vistas.indexOf(i) < 0; });
      if (nuevas.length < N_AREA) { vistas = []; nuevas = all; }
      var elegidas = shuffle(nuevas).slice(0, N_AREA);
      seen[a.id] = vistas.concat(elegidas);
      elegidas.forEach(function (i) {
        var q = bank[i], ord = shuffle(q.o.map(function (_, k) { return k; }));
        items.push({ a: a.id, i: i, ord: ord, sel: null, flag: false });
      });
    });
    save(K_SEEN, seen);
    return items;
  }

  // ================= INICIO =================
  function prepararModo() {
    var otro = REPASO ? location.pathname : location.pathname + '?modo=repaso';
    var sw = '<div class="modo-sw" role="group" aria-label="Modo del simulador">' +
      '<a href="' + location.pathname + '"' + (REPASO ? '' : ' class="on" aria-current="page"') + '>Modo prueba</a>' +
      '<a href="' + location.pathname + '?modo=repaso"' + (REPASO ? ' class="on" aria-current="page"' : '') + '>Modo repaso</a></div>';
    document.querySelector('.hero-copy').insertAdjacentHTML('afterbegin', sw);
    if (!REPASO) return;
    document.title = 'Modo repaso · ' + document.title;
    document.querySelector('.hero-copy .eyebrow').textContent = 'Gratuito · Modo repaso';
    document.querySelector('.hero-copy h1').textContent = 'Practica y aprende de cada pregunta';
    document.querySelector('.hero-copy .lead').textContent = 'Sin reloj. Al elegir una respuesta ves al instante si acertaste y la explicación del ejercicio.';
    var f = document.querySelectorAll('.facts li b'); if (f[2]) { f[2].textContent = '∞'; f[2].nextElementSibling.textContent = 'sin reloj'; }
    var bub = document.querySelector('.matty-say .bubble'); if (bub) bub.innerHTML = '<b>¡Hola! Soy Matty.</b> Aquí no hay apuro: si te equivocas, te explico por qué. Así aprendes.';
    $('timer').setAttribute('aria-label', 'Aciertos');
    $('timer').innerHTML = '<span class="rep-ico" aria-hidden="true">✓</span><span id="t-txt">0</span>';
    $('timer').classList.add('rep');
    var lg = document.querySelector('#panel .legend');
    if (lg) lg.innerHTML = '<span><i class="lg lg-ok"></i>Correcta</span><span><i class="lg lg-bad"></i>Incorrecta</span><span><i class="lg lg-empty"></i>Sin responder</span><span><i class="lg lg-flag"></i>Marcada</span>';
  }

  function renderInicio() {
    $('areas-list').innerHTML = AREAS.map(function (a) {
      return '<div class="area-pill"><i style="background:' + a.color + '"></i>' + esc(a.nombre) + '</div>';
    }).join('');
    var al = load(K_ALUMNO, null);
    if (al) { $('f-nombre').value = al.nombre || ''; $('f-colegio').value = al.colegio || ''; }

    var st = load(K_STATE, null), box = $('resume-box');
    box.classList.add('hidden');
    if (st && !st.done) {
      var rem = (st.endAt - Date.now()) / 1000;
      if (rem <= 0 && !REPASO) { S = st; finish(true, true); return; }
      var resp = st.items.filter(function (x) { return x.sel !== null; }).length;
      box.innerHTML = (REPASO ? '<b>Tienes un repaso en curso.</b><br>' + esc(st.alumno.nombre) + ' · ' + resp + ' de ' + TOTAL + ' respondidas.' :
        '<b>Tienes una evaluación en curso.</b><br>' + esc(st.alumno.nombre) + ' · ' + resp + ' de ' + TOTAL + ' respondidas · quedan ' + mmss(rem) + '. El tiempo siguió corriendo.') +
        '<div class="row"><button class="btn btn-primary" id="btn-continuar" type="button">Continuar evaluación</button><button class="btn" id="btn-descartar" type="button">Descartar</button></div>';
      box.classList.remove('hidden');
      $('btn-continuar').onclick = function () { S = st; startExam(); };
      $('btn-descartar').onclick = function () {
        dialog('¿Descartar la evaluación en curso?', '<p>Se perderán las respuestas de ese intento.</p>', [
          { label: 'Cancelar' }, { label: 'Descartar', cls: 'btn-primary', fn: function () { del(K_STATE); renderInicio(); } }]);
      };
    } else if (st && st.done) {
      box.innerHTML = '<b>Tu último resultado:</b> ' + st.res.total + ' de ' + TOTAL + ' aciertos (' + st.res.pct + ' %).' +
        '<div class="row"><button class="btn" id="btn-ver-ultimo" type="button">Ver resultado</button></div>';
      box.classList.remove('hidden');
      $('btn-ver-ultimo').onclick = function () { S = st; renderResultado(); show('s-resultado'); };
    }

    var hist = load(K_HIST, []), h = $('historial');
    if (hist.length) {
      h.innerHTML = '<h4>Tus intentos en este dispositivo</h4><table>' + hist.slice(-5).reverse().map(function (r) {
        return '<tr><td>' + esc(fecha(r.fecha)) + '</td><td>' + r.total + ' / ' + TOTAL + '</td></tr>';
      }).join('') + '</table>';
      h.classList.remove('hidden');
    } else h.classList.add('hidden');
  }

  function setErr(id, msg) { $('e-' + id).textContent = msg || ''; var inp = $('f-' + id); if (inp && inp.tagName === 'INPUT' && inp.type !== 'checkbox') inp.classList.toggle('bad', !!msg); }

  function onRegistro(ev) {
    ev.preventDefault();
    var nombre = $('f-nombre').value.trim().replace(/\s+/g, ' ');
    var cedula = '';
    var colegio = $('f-colegio').value.trim().replace(/\s+/g, ' ');
    var ok = true;
    if (nombre.split(' ').length < 2 || nombre.length < 5) { setErr('nombre', 'Escribe al menos un nombre y un apellido.'); ok = false; } else setErr('nombre');
    setErr('colegio');
    if (!$('f-acepto').checked) { setErr('acepto', 'Debes aceptar para continuar.'); ok = false; } else setErr('acepto');
    if (!ok) return;
    var alumno = { nombre: nombre, cedula: cedula, colegio: colegio };
    save(K_ALUMNO, alumno);
    var reglas = REPASO ? '<ul>' +
      '<li><b>' + TOTAL + ' preguntas</b> de 8 áreas, sin límite de tiempo.</li>' +
      '<li>Al elegir una opción ves <b>al instante</b> si acertaste y la explicación.</li>' +
      '<li>La primera respuesta que elijas es la que cuenta: piensa antes de tocar.</li>' +
      '<li>Puedes salir y volver: tu avance se guarda en este dispositivo.</li></ul>' : null;
    dialog(REPASO ? 'Modo repaso' : 'Antes de empezar', reglas || ('<ul>' +
      '<li><b>' + TOTAL + ' preguntas</b> de 8 áreas, en este orden: ' + AREAS.map(function (a) { return a.corto; }).join(', ') + '.</li>' +
      '<li>Tienes <b>' + Math.round(DUR / 60) + ' minutos</b>. El tiempo empieza al pulsar «Comenzar» y no se detiene.</li>' +
      '<li>Puedes cambiar tus respuestas, saltar preguntas y <b>marcarlas</b> para revisarlas después.</li>' +
      '<li>Cada acierto vale 1 punto. Los errores no restan: responde todo.</li>' +
      '<li>Si el tiempo se acaba, la evaluación se entrega sola.</li></ul>' +
      '<p>Busca un lugar tranquilo y evita salir de esta página.</p>'), [
      { label: 'Volver' },
      { label: 'Comenzar ahora', cls: 'btn-primary', fn: function () {
        var now = Date.now();
        S = { id: now.toString(36), alumno: alumno, items: pickItems(), idx: 0, start: now, endAt: now + DUR * 1000, done: false, salidas: 0 };
        warned = {};
        persist(); startExam();
      } }]);
  }

  // ================= EXAMEN =================
  function aciertos() { return S.items.filter(function (x) { return x.sel === 0; }).length; }
  function startExam() {
    $('st-nombre').textContent = S.alumno.nombre;
    $('st-cedula').textContent = REPASO ? 'Modo repaso' : 'Modo prueba';
    $('st-colegio').textContent = S.alumno.colegio || '';
    if (!S.alumno.colegio) { Array.prototype.forEach.call(document.querySelectorAll('.student-strip .dotsep.hide-sm'), function (e) { e.classList.add('hidden'); }); }
    $('c-total').textContent = TOTAL;
    buildMap();
    show('s-examen');
    renderQ();
    clearInterval(tickId); tick(); tickId = setInterval(tick, 250);
  }

  function tick() {
    if (!S || S.done) return;
    if (REPASO) { $('t-txt').textContent = aciertos(); return; }
    var rem = (S.endAt - Date.now()) / 1000;
    $('t-txt').textContent = mmss(Math.ceil(rem));
    var t = $('timer');
    t.classList.toggle('warn', rem <= 600 && rem > 300);
    t.classList.toggle('danger', rem <= 300);
    [[600, 'Quedan 10 minutos.'], [300, 'Quedan 5 minutos. Revisa las preguntas sin responder.'], [60, 'Queda 1 minuto.']].forEach(function (w) {
      if (rem <= w[0] && rem > w[0] - 2 && !warned[w[0]]) { warned[w[0]] = true; toast(w[1], 4000); }
    });
    if (rem <= 0) finish(true);
  }

  function renderQ() {
    var it = S.items[S.idx], q = B[it.a][it.i], ar = AREA[it.a];
    var sec = AREAS.indexOf(ar) + 1;
    var figOpts = q.o.every(isFig);
    var h = '<div class="q-head"><span class="q-num">Pregunta ' + (S.idx + 1) + '</span>' +
      '<span class="q-area"><i style="background:' + ar.color + '"></i>' + esc(ar.nombre) + '</span>' +
      (it.flag ? '<span class="q-flagged">⚑ Marcada</span>' : '') +
      '<span class="q-sec">Sección ' + sec + ' de ' + AREAS.length + '</span></div>' +
      '<div class="q-text">' + fmt(q.q) + '</div>' + (q.fig || '') +
      '<ul class="opts' + (figOpts ? ' opts-fig' : '') + '" role="radiogroup">' +
      it.ord.map(function (oi, k) {
        var on = it.sel === oi;
        if (REPASO && it.sel !== null) {
          var cls = oi === 0 ? ' correct' : (on ? ' wrong' : ' dim'), tag = oi === 0 ? (on ? '✓ Tu respuesta' : '✓ Correcta') : (on ? '✗ Tu respuesta' : '');
          return '<li><div class="opt rep' + cls + '"><span class="letter">' + LETTERS[k] + '</span><span class="otext">' + fmt(q.o[oi]) + '</span>' + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</div></li>';
        }
        return '<li><button class="opt' + (on ? ' sel' : '') + '" type="button" role="radio" aria-checked="' + on + '" data-oi="' + oi + '">' +
          '<span class="letter">' + LETTERS[k] + '</span><span class="otext">' + fmt(q.o[oi]) + '</span></button></li>';
      }).join('') + '</ul>' +
      (REPASO && it.sel !== null ? '<div class="fb ' + (it.sel === 0 ? 'ok' : 'bad') + '" role="status" id="fb"><b>' + (it.sel === 0 ? '¡Correcto!' : 'Incorrecto') + '</b><p>' + fmt(q.e) + '</p></div>' :
       (it.sel !== null && !REPASO ? '<div class="q-tools"><button class="linkbtn" id="btn-borrar" type="button">Borrar mi respuesta</button></div>' : ''));
    $('qcard').innerHTML = h;
    Array.prototype.forEach.call($('qcard').querySelectorAll('.opt'), function (b) {
      b.addEventListener('click', function () { choose(parseInt(b.getAttribute('data-oi'), 10)); });
    });
    var bb = $('btn-borrar'); if (bb) bb.addEventListener('click', function () { it.sel = null; persist(); renderQ(); updateMap(); });

    $('c-actual').textContent = S.idx + 1;
    $('btn-prev').disabled = S.idx === 0;
    $('btn-next').textContent = S.idx === TOTAL - 1 ? 'Finalizar ›' : 'Siguiente ›';
    var fb = $('btn-flag'); fb.classList.toggle('on', it.flag); fb.setAttribute('aria-pressed', it.flag);
    fb.querySelector('span').textContent = it.flag ? 'Marcada' : 'Marcar';
    updateMap();
  }

  function choose(oi) {
    var it = S.items[S.idx];
    if (REPASO && it.sel !== null) return; // en repaso la primera respuesta queda fija
    it.sel = oi; persist(); renderQ();
    if (REPASO) {
      tick();
      var fb = $('fb'); if (fb && fb.getBoundingClientRect().bottom > window.innerHeight) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  function go(i) { if (i < 0 || i >= TOTAL) return; S.idx = i; persist(); renderQ(); closePanel(); var top = $('qcard').getBoundingClientRect().top + window.scrollY - 110; if (window.scrollY > top) window.scrollTo(0, Math.max(0, top)); }

  function buildMap() {
    var n = 0;
    $('mapa').innerHTML = AREAS.map(function (a) {
      var btns = '';
      for (var k = 0; k < N_AREA; k++, n++) btns += '<button type="button" data-i="' + n + '" aria-label="Pregunta ' + (n + 1) + '">' + (n + 1) + '</button>';
      return '<div class="mapa-group"><h4><i style="background:' + a.color + '"></i>' + esc(a.nombre) + '</h4><div class="mapa-btns">' + btns + '</div></div>';
    }).join('');
    Array.prototype.forEach.call($('mapa').querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () { go(parseInt(b.getAttribute('data-i'), 10)); });
    });
  }
  function updateMap() {
    var resp = 0;
    Array.prototype.forEach.call($('mapa').querySelectorAll('button'), function (b) {
      var i = parseInt(b.getAttribute('data-i'), 10), it = S.items[i];
      b.classList.toggle('ans', it.sel !== null && !REPASO);
      if (REPASO) { b.classList.toggle('ok', it.sel === 0); b.classList.toggle('bad', it.sel !== null && it.sel !== 0); }
      b.classList.toggle('flag', it.flag);
      b.classList.toggle('cur', i === S.idx);
      if (it.sel !== null) resp++;
    });
    $('st-resp').textContent = resp;
    $('progress-bar').style.width = (resp / TOTAL * 100) + '%';
  }

  function openPanel() { $('panel').classList.add('open'); $('scrim').classList.remove('hidden'); $('btn-mapa').setAttribute('aria-expanded', 'true'); }
  function closePanel() { $('panel').classList.remove('open'); $('scrim').classList.add('hidden'); $('btn-mapa').setAttribute('aria-expanded', 'false'); }

  function askFinish() {
    var sin = [], marc = [];
    S.items.forEach(function (it, i) { if (it.sel === null) sin.push(i + 1); if (it.flag) marc.push(i + 1); });
    var body = '<div class="dlg-stats"><div><b>' + (TOTAL - sin.length) + '</b><span>respondidas</span></div><div><b>' + sin.length + '</b><span>sin responder</span></div><div><b>' + marc.length + '</b><span>marcadas</span></div></div>' +
      (sin.length ? '<p>Sin responder: ' + sin.join(', ') + '. Los errores no restan puntos: conviene responder todo.</p>' : '<p>Respondiste todas las preguntas.</p>') +
      (REPASO ? '<p>Llevas <b>' + aciertos() + '</b> aciertos. Al finalizar verás tu resultado por área.</p>' :
      '<p>Quedan <b>' + mmss((S.endAt - Date.now()) / 1000) + '</b>. Una vez que finalices no podrás cambiar tus respuestas.</p>');
    dialog(REPASO ? '¿Terminar el repaso?' : '¿Finalizar la evaluación?', body, [
      { label: sin.length ? 'Ir a la primera sin responder' : 'Seguir revisando', fn: function () { if (sin.length) go(sin[0] - 1); } },
      { label: 'Finalizar', cls: 'btn-primary', fn: function () { finish(false); } }]);
  }

  // ================= RESULTADO =================
  function finish(porTiempo, silencioso) {
    if (!S || S.done) return;
    clearInterval(tickId);
    var now = Math.min(Date.now(), S.endAt);
    var porArea = {}, total = 0;
    AREAS.forEach(function (a) { porArea[a.id] = 0; });
    S.items.forEach(function (it) { if (it.sel === 0) { porArea[it.a]++; total++; } });
    S.done = true; S.finAt = now; S.porTiempo = !!porTiempo;
    S.res = { total: total, pct: Math.round(total / TOTAL * 100), porArea: porArea, seg: Math.round((now - S.start) / 1000),
      respondidas: S.items.filter(function (x) { return x.sel !== null; }).length };
    persist();
    var hist = load(K_HIST, []); hist.push({ fecha: now, total: total }); save(K_HIST, hist.slice(-20));
    if (!REPASO) enviar();
    renderResultado();
    show('s-resultado');
    if (porTiempo && !silencioso) dialog('Se acabó el tiempo', '<p>Tu evaluación se entregó automáticamente con las respuestas que alcanzaste a marcar.</p>', [{ label: 'Ver resultado', cls: 'btn-primary' }]);
    if (porTiempo && silencioso) toast('El tiempo de tu evaluación terminó mientras estabas fuera. Este es tu resultado.', 5000);
  }

  function enviar() {
    if (!C.endpoint) return;
    var r = S.res, payload = {
      intento: S.id, fecha: new Date(S.finAt).toISOString(), nombre: S.alumno.nombre, cedula: S.alumno.cedula, colegio: S.alumno.colegio,
      aciertos: r.total, total: TOTAL, porcentaje: r.pct, respondidas: r.respondidas, tiempo_seg: r.seg, por_tiempo: S.porTiempo, salidas_pestana: S.salidas || 0
    };
    AREAS.forEach(function (a) { payload[a.id] = r.porArea[a.id]; });
    try { fetch(C.endpoint, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }); } catch (e) { /* sin conexión */ }
  }

  function mensaje(p) {
    if (p >= 80) return ['¡Excelente nivel!', 'Estás respondiendo al ritmo de quienes obtienen cupo. Mantén la práctica con simuladores completos para no bajar el nivel.'];
    if (p >= 60) return ['¡Buen resultado!', 'Tienes una base sólida. Con un plan enfocado en tus áreas más débiles puedes subir varios puntos antes de la prueba.'];
    if (p >= 40) return ['Vas por buen camino', 'Ya dominas parte de la prueba, pero hay vacíos que te pueden costar el cupo. La preparación ordenada marca la diferencia.'];
    return ['Este es tu punto de partida', 'Lo importante es saber dónde estás, y ahora lo sabes. Con un plan de estudio por áreas, este número cambia rápido.'];
  }

  function renderResultado() {
    var r = S.res, a = S.alumno, m = mensaje(r.pct);
    var vals = AREAS.map(function (x) { return r.porArea[x.id]; });
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    var best = AREAS.filter(function (x) { return r.porArea[x.id] === mx; }).map(function (x) { return x.nombre; });
    var weak = AREAS.filter(function (x) { return r.porArea[x.id] === mn; }).map(function (x) { return x.nombre; });
    var circ = 2 * Math.PI * 42, dash = circ * r.total / TOTAL;
    var wa = 'https://wa.me/' + C.whatsapp + '?text=';
    var msg1 = 'Hola Pre Equinoccio, soy ' + a.nombre + (a.colegio ? ' del colegio ' + a.colegio : '') + '. Rendí el simulador en línea y obtuve ' + r.total + '/' + TOTAL + '. Quiero reservar un cupo para el simulador gratuito presencial.';
    var msg2 = 'Hola Pre Equinoccio, soy ' + a.nombre + '. Rendí el simulador en línea (' + r.total + '/' + TOTAL + ') y quiero información sobre los programas de preparación.';

    $('resultado').innerHTML = '<div class="res">' +
      '<div class="print-only"><h2>Resultado del simulador de admisión' + (REPASO ? ' (modo repaso)' : '') + '</h2><p>' + esc(a.nombre) + (a.cedula ? ' · C.I. ' + esc(a.cedula) : '') + (a.colegio ? ' · ' + esc(a.colegio) : '') + ' · ' + esc(fecha(S.finAt)) + '</p></div>' +
      '<div class="res-top">' +
        '<section class="card res-score">' +
          '<div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#E6EAF4" stroke-width="10"/>' +
          '<circle cx="50" cy="50" r="42" fill="none" stroke="#C8962E" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + dash.toFixed(1) + ' ' + circ.toFixed(1) + '"/></svg>' +
          '<div class="t"><div><b>' + r.total + '</b><small>de ' + TOTAL + ' aciertos</small></div></div></div>' +
          '<div>' + (REPASO ? '<span class="rep-badge">Modo repaso</span>' : '') + '<h2>' + r.pct + ' % de aciertos</h2><p class="who">' + esc(a.nombre) + (a.colegio ? ' · ' + esc(a.colegio) : '') + '</p>' +
          '<div class="res-kpis"><span class="kpi">Tiempo: <b>' + humanTime(r.seg) + '</b></span><span class="kpi">Respondidas: <b>' + r.respondidas + '/' + TOTAL + '</b></span>' +
          (S.porTiempo ? '<span class="kpi">Entregada <b>por tiempo</b></span>' : '') +
          (S.salidas ? '<span class="kpi">Salidas de la página: <b>' + S.salidas + '</b></span>' : '') + '</div></div>' +
        '</section>' +
        '<section class="card res-matty"><img src="assets/matty.jpg" alt="Matty"><div><h3>' + m[0] + '</h3><p>' + m[1] + '</p></div></section>' +
      '</div>' +
      '<section class="card res-areas"><h3>Resultado por área</h3><p class="sub">Aciertos sobre 5 preguntas en cada área.</p><div class="bars">' +
        AREAS.map(function (x) {
          var v = r.porArea[x.id], cls = (v === mx && mx !== mn) ? ' best' : ((v === mn && mx !== mn) ? ' weak' : ''), cells = '';
          for (var k = 0; k < N_AREA; k++) cells += '<span' + (k < v ? ' class="on"' : '') + '></span>';
          return '<div class="bar-row' + cls + '"><div class="name"><i style="background:' + x.color + '"></i>' + esc(x.nombre) + '</div><div class="bar-track">' + cells + '</div><div class="val">' + v + '/' + N_AREA + '</div></div>';
        }).join('') + '</div>' +
        (mx !== mn ? '<div class="insight"><div class="good"><b>Tu fortaleza</b>' + best.join(', ') + '</div><div class="weak"><b>Para reforzar</b>' + weak.join(', ') + '</div></div>' : '') +
      '</section>' +
      '<section class="card res-cta"><div><h3>¿Qué tan cerca estás del cupo?</h3><p>Rinde gratis nuestro simulador presencial en Calderón. Mientras tú das la prueba, tu familia recibe una charla sobre el ingreso a la universidad. Ven con tu representante o, si no puede asistir, con su autorización firmada. Cupos limitados cada mes.</p></div>' +
        '<div class="btns"><a class="btn btn-wa" target="_blank" rel="noopener" href="' + wa + encodeURIComponent(msg1) + '">Reservar mi cupo por WhatsApp</a>' +
        '<a class="btn" target="_blank" rel="noopener" href="' + wa + encodeURIComponent(msg2) + '">Conocer los programas</a></div></section>' +
      '<div class="res-actions"><button class="btn btn-primary" id="btn-revisar" type="button">Revisar mis respuestas</button>' +
        '<button class="btn" id="btn-imprimir" type="button">Descargar o imprimir resultado</button>' +
        '<button class="btn" id="btn-nuevo" type="button">Nuevo intento</button>' +
        '<a class="btn" href="' + location.pathname + (REPASO ? '' : '?modo=repaso') + '">' + (REPASO ? 'Pasar al modo prueba' : 'Practicar en modo repaso') + '</a></div>' +
      '<p class="res-note">Este simulador es una herramienta de práctica del Preuniversitario Equinoccio. No es la prueba oficial de ninguna universidad y su resultado no predice el puntaje del examen real.</p>' +
    '</div>';
    $('btn-revisar').onclick = function () { revFilter = 'todas'; renderRevision(); show('s-revision'); };
    $('btn-imprimir').onclick = function () { window.print(); };
    $('btn-nuevo').onclick = function () {
      dialog('¿Empezar un nuevo intento?', '<p>Tendrás otras preguntas del banco. Tus datos se mantienen.</p>', [
        { label: 'Cancelar' }, { label: 'Nuevo intento', cls: 'btn-primary', fn: function () { del(K_STATE); S = null; renderInicio(); show('s-inicio'); } }]);
    };
  }

  // ================= REVISIÓN =================
  function renderRevision() {
    var filtros = [['todas', 'Todas'], ['mal', 'Incorrectas'], ['vacias', 'Sin responder']].concat(AREAS.map(function (a) { return [a.id, a.corto]; }));
    $('filtros').innerHTML = filtros.map(function (f) { return '<button type="button" class="chip' + (revFilter === f[0] ? ' on' : '') + '" data-f="' + f[0] + '">' + esc(f[1]) + '</button>'; }).join('');
    Array.prototype.forEach.call($('filtros').querySelectorAll('.chip'), function (b) {
      b.addEventListener('click', function () { revFilter = b.getAttribute('data-f'); renderRevision(); });
    });
    var html = '';
    S.items.forEach(function (it, n) {
      var ok = it.sel === 0, vacia = it.sel === null;
      if (revFilter === 'mal' && (ok || vacia)) return;
      if (revFilter === 'vacias' && !vacia) return;
      if (AREA[revFilter] && it.a !== revFilter) return;
      var q = B[it.a][it.i], ar = AREA[it.a], figOpts = q.o.every(isFig);
      html += '<article class="card rv"><div class="rv-head"><span class="q-num">Pregunta ' + (n + 1) + '</span>' +
        '<span class="q-area"><i style="background:' + ar.color + '"></i>' + esc(ar.nombre) + '</span>' +
        '<span class="rv-badge ' + (vacia ? 'none' : (ok ? 'ok' : 'bad')) + '">' + (vacia ? 'Sin responder' : (ok ? 'Correcta' : 'Incorrecta')) + '</span></div>' +
        '<div class="q-text">' + fmt(q.q) + '</div>' + (q.fig || '') +
        '<ul class="opts' + (figOpts ? ' opts-fig' : '') + '">' + it.ord.map(function (oi, k) {
          var cls = oi === 0 ? ' correct' : (oi === it.sel ? ' wrong' : ''), tag = oi === 0 ? '✓ Correcta' : (oi === it.sel ? '✗ Tu respuesta' : '');
          if (oi === 0 && it.sel === 0) tag = '✓ Tu respuesta';
          return '<li><div class="opt' + cls + '"><span class="letter">' + LETTERS[k] + '</span><span class="otext">' + fmt(q.o[oi]) + '</span>' + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</div></li>';
        }).join('') + '</ul>' +
        '<div class="rv-exp"><b>Explicación.</b> ' + fmt(q.e) + '</div></article>';
    });
    $('revision-lista').innerHTML = html || '<p class="res-note">No hay preguntas en este filtro.</p>';
  }

  // ================= EVENTOS =================
  function bind() {
    $('form-registro').addEventListener('submit', onRegistro);
    $('btn-prev').addEventListener('click', function () { go(S.idx - 1); });
    $('btn-next').addEventListener('click', function () { if (S.idx === TOTAL - 1) askFinish(); else go(S.idx + 1); });
    $('btn-flag').addEventListener('click', function () { var it = S.items[S.idx]; it.flag = !it.flag; persist(); renderQ(); });
    $('btn-finalizar').addEventListener('click', function () { closePanel(); askFinish(); });
    $('btn-mapa').addEventListener('click', openPanel);
    $('panel-close').addEventListener('click', closePanel);
    $('scrim').addEventListener('click', closePanel);
    $('btn-volver-res').addEventListener('click', function () { show('s-resultado'); });

    document.addEventListener('keydown', function (e) {
      if ($('s-examen').classList.contains('hidden') || !S || S.done) return;
      if (dialogOpen()) { if (e.key === 'Escape') closeDialog(); return; }
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      var it = S.items[S.idx], k = e.key.toUpperCase(), pos = 'ABCD'.indexOf(k);
      if (pos < 0 && '1234'.indexOf(e.key) >= 0) pos = parseInt(e.key, 10) - 1;
      if (pos >= 0 && pos < it.ord.length) { choose(it.ord[pos]); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { go(S.idx + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(S.idx - 1); e.preventDefault(); }
    });

    document.addEventListener('visibilitychange', function () {
      if (REPASO || !S || S.done || $('s-examen').classList.contains('hidden')) return;
      if (document.hidden) { S.salidas = (S.salidas || 0) + 1; persist(); }
      else {
        tick();
        if (!S.done) toast('Saliste de la página del simulador (' + S.salidas + (S.salidas === 1 ? ' vez' : ' veces') + '). En la prueba real no está permitido.', 4200);
      }
    });
    window.addEventListener('beforeunload', function (e) {
      if (!REPASO && S && !S.done && !$('s-examen').classList.contains('hidden')) { persist(); e.preventDefault(); e.returnValue = ''; }
    });
  }

  // ——— Arranque ———
  function check() {
    var faltan = AREAS.filter(function (a) { return !B[a.id] || B[a.id].length < N_AREA; });
    if (faltan.length) { document.body.insertAdjacentHTML('afterbegin', '<p style="background:#fde8e6;padding:12px;margin:0">Faltan preguntas en: ' + faltan.map(function (a) { return a.nombre; }).join(', ') + '</p>'); }
  }
  check();
  prepararModo();
  bind();
  renderInicio();
})();
