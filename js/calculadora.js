/* Calculadora de nota de postulación — Preuniversitario Equinoccio
   Para actualizar las ponderaciones de un periodo, edita solo el objeto U. */
(function () {
  'use strict';
  var U = {
    UCE: { examen: 0.50, grado: 0.50, grupos: [{ nombre: 'Todas las carreras', preguntas: 150 }] },
    EPN: {
      examen: 0.75, grado: 0.25,
      grupos: [
        { nombre: 'Ingeniería y Ciencias · 90 preguntas', preguntas: 90 },
        { nombre: 'Administración · 50 preguntas', preguntas: 50 }
      ]
    },
    ESPE: { examen: 0.50, grado: 0.50, grupos: [{ nombre: 'Todas las carreras', preguntas: 0 }] }
  };

  var form = document.getElementById('calc');
  if (!form) return;
  function $(s) { return form.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(form.querySelectorAll(s)); }
  var st = { u: 'UCE', modo: 'nota', grupo: 0 };
  var res = $('#calc-res'), err = $('#calc-err');

  function num(v) {
    v = String(v || '').trim().replace(/\s/g, '').replace(',', '.');
    if (v === '' || !/^\d*\.?\d*$/.test(v)) return NaN;
    return parseFloat(v);
  }
  function fmt(n, d) { return n.toLocaleString('es-EC', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function acciones() {
    var t = 0;
    $$('.aa input[type=checkbox]:checked').forEach(function (c) { t += parseInt(c.value, 10); });
    return t + parseInt($('#aa-vul').value, 10) * 5;
  }
  function limpiar() { res.hidden = true; err.textContent = ''; }
  function pct(x) { return Math.round(x * 100) + ' %'; }

  function pintar() {
    var u = U[st.u];
    $$('.calc-uni button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-u') === st.u ? 'true' : 'false'); });
    $$('.calc-modo button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === st.modo ? 'true' : 'false'); });
    $('#calc-peso').innerHTML = 'Examen <b>' + pct(u.examen) + '</b> · Nota de grado <b>' + pct(u.grado) + '</b>';
    var sel = $('#calc-grupo');
    if (u.grupos.length > 1) {
      sel.innerHTML = u.grupos.map(function (g, i) { return '<option value="' + i + '">' + g.nombre + '</option>'; }).join('');
      if (st.grupo >= u.grupos.length) st.grupo = 0;
      sel.value = st.grupo; sel.hidden = false;
    } else { sel.hidden = true; st.grupo = 0; }
    $('#f-examen').hidden = st.modo !== 'nota';
    $('#f-meta').hidden = st.modo !== 'meta';
    var aa = acciones();
    $('#aa-total').textContent = aa ? '+' + aa : '';
  }

  function calcular() {
    var u = U[st.u], g = u.grupos[st.grupo], aa = acciones();
    var nota = num($('#c-nota').value);
    var campo = st.modo === 'nota' ? '#c-examen' : '#c-meta';
    var valor = num($(campo).value);
    err.textContent = '';
    if (isNaN(nota) || nota < 0 || nota > 10) { err.textContent = 'Escribe tu nota de grado, de 0 a 10.'; res.hidden = true; $('#c-nota').focus(); return; }
    if (isNaN(valor) || valor > 1000 || valor < (st.modo === 'nota' ? 0 : 1)) {
      err.textContent = st.modo === 'nota' ? 'Escribe tu puntaje del examen, de 0 a 1000.' : 'Escribe tu meta, de 1 a 1000.';
      res.hidden = true; $(campo).focus(); return;
    }
    var grado = nota * 100 * u.grado, html, alerta = false;

    if (st.modo === 'nota') {
      var ex = valor * u.examen, total = Math.min(1000, grado + ex + aa);
      html = '<span class="calc-k">Tu nota de postulación · ' + st.u + '</span>' +
        '<div class="calc-big">' + fmt(total, 2) + '<small> /1000</small></div>' +
        '<div class="calc-bar"><i style="width:' + grado / 10 + '%"></i><i class="ex" style="width:' + ex / 10 + '%"></i>' +
        (aa ? '<i class="aa" style="width:' + Math.max(0, total - grado - ex) / 10 + '%"></i>' : '') + '</div>' +
        '<div class="calc-pills"><span><i class="d"></i>Nota de grado <b>' + fmt(grado, 2) + '</b></span>' +
        '<span><i class="d ex"></i>Examen <b>' + fmt(ex, 2) + '</b></span>' +
        (aa ? '<span><i class="d aa"></i>Adicionales <b>+' + aa + '</b></span>' : '') + '</div>';
    } else {
      var necesita = (valor - grado - aa) / u.examen;
      if (necesita > 1000) {
        alerta = true;
        html = '<span class="calc-k">Meta ' + fmt(valor, 0) + ' · ' + st.u + '</span>' +
          '<div class="calc-big">No alcanzable</div>' +
          '<p>Tu máximo posible es <b>' + fmt(Math.min(1000, grado + 1000 * u.examen + aa), 2) + '</b>.</p>';
      } else if (necesita <= 0) {
        html = '<span class="calc-k">Meta ' + fmt(valor, 0) + ' · ' + st.u + '</span>' +
          '<div class="calc-big" style="font-size:clamp(30px,6vw,40px)">¡Ya la alcanzas!</div>';
      } else {
        html = '<span class="calc-k">Necesitas en el examen · ' + st.u + '</span>' +
          '<div class="calc-big">' + fmt(necesita, 2) + '<small> /1000</small></div>' +
          '<div class="calc-bar"><i class="ex" style="width:' + necesita / 10 + '%"></i></div>' +
          '<div class="calc-pills"><span><i class="d ex"></i><b>' + fmt(necesita / 10, 1) + ' %</b> del examen</span>' +
          (g.preguntas ? '<span><i class="d ex"></i>≈ <b>' + Math.ceil(g.preguntas * necesita / 1000 - 1e-9) + '/' + g.preguntas + '</b> correctas</span>' : '') + '</div>';
      }
    }
    html += '<p><a href="https://edwiningav-gif.github.io/simulador-gratuito/" target="_blank" rel="noopener">Ponte a prueba en el simulador gratuito →</a></p>';
    res.className = 'calc-res' + (alerta ? ' alerta' : '');
    res.innerHTML = html;
    res.hidden = false;
    res.style.animation = 'none'; void res.offsetWidth; res.style.animation = '';
    if (res.getBoundingClientRect().bottom > window.innerHeight) res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  $$('.calc-uni button').forEach(function (b) { b.addEventListener('click', function () { st.u = b.getAttribute('data-u'); pintar(); limpiar(); }); });
  $$('.calc-modo button').forEach(function (b) { b.addEventListener('click', function () { st.modo = b.getAttribute('data-m'); pintar(); limpiar(); }); });
  $('#calc-grupo').addEventListener('change', function () { st.grupo = parseInt(this.value, 10); limpiar(); });
  $$('input, #aa-vul').forEach(function (i) { i.addEventListener('input', function () { pintar(); limpiar(); }); });
  form.addEventListener('submit', function (e) { e.preventDefault(); calcular(); });
  pintar();
})();
