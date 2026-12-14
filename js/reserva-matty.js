/* Reserva de "Matty te acompaña" — Preuniversitario Equinoccio
   Clases: martes y jueves de 15h00 a 17h00 (hora de Ecuador, UTC−5).
   Reserva con al menos 24 horas de anticipación.
   Al pulsar "Reservar": se abre WhatsApp con la reserva lista para enviar
   y, a la vez, se envía al correo de Edwin mediante un Google Apps Script
   (proyecto "Reservas Matty te acompaña" en su cuenta; código en apps-script/reservas-matty.gs). */
(function () {
  'use strict';
  var ENVIO = 'https://script.google.com/macros/s/AKfycbxeatsIX7yI6diwtBoyee0NPupNcJsKLtCcLmkzQiMJmf8IsIMvAwI4gL4BBdIk93Bo/exec';
  var WHATSAPP = '593985581849';
  var DIAS_CLASE = [2, 4];          // 2 = martes, 4 = jueves
  var HORA_INICIO_UTC = 20;         // 15h00 en Ecuador = 20h00 UTC
  var ANTICIPACION_H = 24;
  var CUANTAS = 6;                  // fechas que se muestran

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var form = $('rm'); if (!form) return;
  var formC = $('rc');

  // Pestañas: Reservar / Cancelar
  function pestana(cual) {
    var res = cual !== 'cancelar';
    $('tab-reservar').setAttribute('aria-selected', String(res));
    $('tab-cancelar').setAttribute('aria-selected', String(!res));
    form.hidden = !res; form.style.display = res ? '' : 'none';
    formC.hidden = res; formC.style.display = res ? 'none' : '';
    $('rm-ok').hidden = true;
    $('tab-cancelar').parentNode.style.display = '';
  }
  window.addEventListener('hashchange', function () {
    if (location.hash === '#cancelar') { pestana('cancelar'); $('tab-cancelar').scrollIntoView({ block: 'center' }); }
  });
  $('tab-reservar').addEventListener('click', function () { pestana('reservar'); });
  $('tab-cancelar').addEventListener('click', function () { pestana('cancelar'); });
  if (location.hash === '#cancelar') pestana('cancelar');

  // Código de reserva: 6 caracteres sin letras ni números que se confundan
  function codigo() {
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = '', r = new Uint32Array(6);
    (window.crypto || window.msCrypto).getRandomValues(r);
    for (var i = 0; i < 6; i++) c += A[r[i] % A.length];
    return c;
  }

  // Fechas disponibles: próximos martes y jueves que cumplen las 24 horas
  function fechas() {
    var out = [], ahora = Date.now(), ec = new Date(ahora - 5 * 3600e3);
    var y = ec.getUTCFullYear(), m = ec.getUTCMonth(), d = ec.getUTCDate();
    for (var k = 0; out.length < CUANTAS && k < 60; k++) {
      var inicio = Date.UTC(y, m, d + k, HORA_INICIO_UTC, 0), f = new Date(inicio);
      if (DIAS_CLASE.indexOf(f.getUTCDay()) < 0) continue;
      if (inicio - ahora < ANTICIPACION_H * 3600e3) continue;
      var iso = f.getUTCFullYear() + '-' + ('0' + (f.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + f.getUTCDate()).slice(-2);
      out.push({ ts: inicio, iso: iso, dia: DIAS[f.getUTCDay()], num: f.getUTCDate(), mes: MESES[f.getUTCMonth()],
        texto: DIAS[f.getUTCDay()] + ' ' + f.getUTCDate() + ' de ' + MESES[f.getUTCMonth()] + ' de ' + f.getUTCFullYear() });
    }
    return out;
  }
  var lista = fechas(), elegida = null;
  $('rm-dias').innerHTML = lista.map(function (f, i) {
    return '<button type="button" class="rm-dia" role="radio" aria-checked="false" data-i="' + i + '">' +
      '<small>' + f.dia + '</small><b>' + f.num + '</b><span>' + f.mes + '</span></button>';
  }).join('');
  Array.prototype.forEach.call($('rm-dias').querySelectorAll('.rm-dia'), function (b) {
    b.addEventListener('click', function () {
      elegida = lista[+b.getAttribute('data-i')];
      Array.prototype.forEach.call($('rm-dias').querySelectorAll('.rm-dia'), function (x) { x.setAttribute('aria-checked', String(x === b)); });
      $('rm-err').textContent = '';
    });
  });

  formC.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var c = $('rc-codigo').value.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9]{6}$/.test(c)) { $('rc-err').textContent = 'El código tiene 6 letras o números. Revísalo en tu mensaje de WhatsApp.'; return; }
    $('rc-err').textContent = '';
    var btn = formC.querySelector('.rc-go'); btn.disabled = true; btn.textContent = 'Cancelando…';
    var fin = function (html, ok) {
      btn.disabled = false; btn.textContent = 'Cancelar reserva';
      if (!ok) { $('rc-err').innerHTML = html; return; }
      formC.hidden = true; formC.style.display = 'none'; $('tab-cancelar').parentNode.style.display = 'none';
      var box = $('rm-ok'); box.innerHTML = html; box.hidden = false; box.focus();
    };
    var waAyuda = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hola Pre Equinoccio, necesito ayuda con mi reserva de Matty te acompaña. Mi código es ' + c + '.');
    fetch(ENVIO, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion: 'cancelar', Codigo: c }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.ok) return fin('<span class="rm-ok-ic" aria-hidden="true">✓</span><h2>Reserva cancelada</h2><p>Tu clase del <b>' + esc(j.fecha) + '</b> quedó cancelada. No aplica multa.</p><p class="rm-otra"><a href="reserva-matty.html">Hacer una nueva reserva</a></p>', true);
        var m = { 'no-encontrada': 'No encontramos una reserva con ese código. Revísalo o <a href="' + waAyuda + '" target="_blank" rel="noopener">escríbenos por WhatsApp</a>.',
          'ya-cancelada': 'Esa reserva ya estaba cancelada.',
          'plazo': 'Falta menos de 24 horas para tu clase' + (j.fecha ? ' del ' + esc(j.fecha) : '') + ', así que ya no se puede cancelar en línea. <a href="' + waAyuda + '" target="_blank" rel="noopener">Escríbenos por WhatsApp</a>: aplica la multa de USD 2,50.',
          'codigo': 'El código no es válido.' }[j.motivo] || 'No se pudo cancelar. Inténtalo de nuevo.';
        fin(m, false);
      })
      .catch(function () { fin('No pudimos conectar. Revisa tu internet e inténtalo de nuevo.', false); });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nombre = $('rm-nombre').value.trim().replace(/\s+/g, ' ');
    var materia = $('rm-materia').value, tema = $('rm-tema').value.trim(), ejercicio = $('rm-ejercicio').value.trim();
    var falta = [];
    if (nombre.split(' ').length < 2) falta.push('tus nombres y apellidos');
    if (!materia) falta.push('la materia');
    if (tema.length < 3) falta.push('el tema');
    if (!elegida) falta.push('la fecha');
    if (falta.length) { $('rm-err').textContent = 'Falta: ' + falta.join(', ') + '.'; return; }
    if (!$('rm-multa').checked) { $('rm-err').textContent = 'Para reservar debes aceptar la condición de la multa por inasistencia.'; return; }
    if (!$('rm-acepto').checked) { $('rm-err').textContent = 'Marca la casilla de aceptación para continuar.'; return; }
    // Por si la página quedó abierta mucho tiempo: se vuelve a comprobar la anticipación
    if (elegida.ts - Date.now() < ANTICIPACION_H * 3600e3) { $('rm-err').textContent = 'Esa fecha ya no cumple las 24 horas de anticipación. Elige otra.'; return; }
    $('rm-err').textContent = '';

    var cod = codigo();
    var msg = 'Hola Pre Equinoccio, quiero reservar una clase de Matty te acompaña.\n' +
      '• Código de reserva: ' + cod + '\n' +
      '• Estudiante: ' + nombre + '\n• Materia: ' + materia + '\n• Tema: ' + tema + '\n' +
      (ejercicio ? '• Ejercicio: ' + ejercicio + '\n' : '') +
      '• Fecha: ' + elegida.texto + ', de 15h00 a 17h00\n' +
      '• Acepto la multa de USD 2,50 si no asisto y no cancelo con 24 horas de anticipación.';
    var waUrl = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);

    // 1) WhatsApp: se abre dentro del mismo clic para que el navegador no lo bloquee
    var win = null; try { win = window.open(waUrl, '_blank', 'noopener'); } catch (e) { /* bloqueado */ }

    // 2) Correo
    var btn = form.querySelector('.rm-go'); btn.disabled = true; btn.textContent = 'Enviando…';
    var datos = { Codigo: cod, Estudiante: nombre, Materia: materia, Tema: tema, Ejercicio: ejercicio || '—', Fecha: elegida.texto, FechaISO: elegida.iso, Horario: '15h00 a 17h00', Multa: 'Aceptó la multa de USD 2,50 por inasistencia sin reagendar con 24 h',
      Enviado: new Date().toLocaleString('es-EC', { timeZone: 'America/Guayaquil' }) };
    var listo = function (correoOk) {
      form.hidden = true; form.style.display = 'none'; $('tab-cancelar').parentNode.style.display = 'none';
      var ok = $('rm-ok');
      ok.innerHTML = '<span class="rm-ok-ic" aria-hidden="true">✓</span><h2>¡Reserva enviada!</h2>' +
        '<p><b>' + esc(elegida.texto) + '</b>, de 15h00 a 17h00 · ' + esc(materia) + ': ' + esc(tema) + '</p>' +
        '<div class="rm-codigo"><small>Tu código de reserva</small><b>' + cod + '</b><span>Guárdalo: lo necesitas para cancelar.</span></div>' +
        (correoOk ? '<p>Tu reserva llegó a nuestro correo.</p>' : '<p>No pudimos enviarla por correo. Asegúrate de enviarla por WhatsApp.</p>') +
        '<p class="rm-recuerda">Si no puedes asistir, cancela con tu código en <a href="reserva-matty.html#cancelar">Cancelar reserva</a> con al menos 24 horas de anticipación para evitar la multa de USD 2,50.</p>' +
        '<p><b>Último paso:</b> envía el mensaje en WhatsApp.' + (win ? ' Si no se abrió,' : '') + ' Usa este botón:</p>' +
        '<a class="btn btn-wa" href="' + waUrl + '" target="_blank" rel="noopener">Enviar por WhatsApp</a>' +
        '<p class="rm-otra"><a href="reserva-matty.html">Hacer otra reserva</a></p>';
      ok.hidden = false; ok.focus(); ok.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    // text/plain evita la verificación previa (CORS) de Apps Script
    fetch(ENVIO, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json(); })
      .then(function (j) { listo(!!(j && j.ok)); })
      .catch(function () { listo(false); });
  });
})();
