/* Preuniversitario Equinoccio — comportamiento del sitio */
(function () {
  'use strict';
  var WA = '593985581849';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // Sombra de la barra al desplazarse
  var hdr = $('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Menú móvil
  var burger = $('.burger'), mnav = $('.mnav');
  function setMenu(open) {
    if (!burger || !mnav) return;
    mnav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.innerHTML = open ? burger.getAttribute('data-close') : burger.getAttribute('data-open');
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!mnav.classList.contains('open')); });
  $$('.mnav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1180) setMenu(false); });

  // Menús desplegables: solo uno abierto a la vez y se cierran al elegir una opción
  var items = $$('.nav-item');
  var soltar = function () { var a = document.activeElement; if (a && a.closest && a.closest('.nav-item')) a.blur(); };
  items.forEach(function (it) {
    it.addEventListener('mouseenter', function () { var a = document.activeElement; if (a && a.closest && a.closest('.nav-item') && !it.contains(a)) a.blur(); });
    $$('.drop a', it).forEach(function (a) { a.addEventListener('click', soltar); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') soltar(); });

  // Buscador de programas (portada)
  var finder = $('#finder');
  if (finder) {
    var q = $('#finder-q'), chips = $$('.chip', finder), rows = $$('.prog-row', finder), empty = $('.prog-empty', finder), sel = 'todos';
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var apply = function () {
      var t = norm(q.value.trim()), n = 0;
      rows.forEach(function (r) {
        var ok = (sel === 'todos' || (' ' + r.getAttribute('data-for') + ' ').indexOf(' ' + sel + ' ') >= 0) && (!t || norm(r.textContent).indexOf(t) >= 0);
        r.hidden = !ok; if (ok) n++;
      });
      empty.hidden = n > 0;
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        sel = c.getAttribute('data-f');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        apply();
      });
    });
    q.addEventListener('input', apply);
  }

  // Subnavegación: resalta la sección visible
  var sub = $('.subnav');
  if (sub && 'IntersectionObserver' in window) {
    var links = $$('a', sub), map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var current = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (current) current.classList.remove('on');
          current = map[en.target.id];
          if (current) {
            current.classList.add('on');
            // Solo desplaza la barra de pestañas en horizontal; nunca mueve la página
            var bar = current.parentNode;
            if (bar && bar.scrollWidth > bar.clientWidth) {
              bar.scrollLeft = current.offsetLeft - (bar.clientWidth - current.offsetWidth) / 2;
            }
          }
        }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  // Formularios que preparan un mensaje de WhatsApp (el sitio no guarda datos)
  $$('form[data-wa]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('.form-err', f), out = $('.form-out', f);
      var missing = $$('[required]', f).filter(function (i) { return i.type === 'checkbox' ? !i.checked : !i.value.trim(); });
      if (missing.length) { err.textContent = 'Completa los campos marcados con * para continuar.'; missing[0].focus(); out.classList.remove('show'); return; }
      var tel = $$('input[type=tel]', f).filter(function (i) { var v = i.value.replace(/\s+/g, ''); return v && !/^0\d{8,9}$/.test(v); });
      if (tel.length) { err.textContent = 'Revisa el número de celular: debe tener 10 dígitos, por ejemplo 0991234567.'; tel[0].focus(); out.classList.remove('show'); return; }
      err.textContent = '';
      var lines = [f.getAttribute('data-wa')];
      $$('[data-l]', f).forEach(function (i) {
        var v = '';
        if (i.type === 'checkbox') { if (!i.checked) return; v = 'sí'; }
        else v = i.value.trim();
        if (v) lines.push(i.getAttribute('data-l') + ': ' + v);
      });
      var groups = {};
      $$('input[type=checkbox][data-g]:checked', f).forEach(function (c) { (groups[c.getAttribute('data-g')] = groups[c.getAttribute('data-g')] || []).push(c.value); });
      Object.keys(groups).forEach(function (g) { lines.push(g + ': ' + groups[g].join(', ')); });
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      $('a', out).href = url;
      out.classList.add('show');
      $('a', out).focus();
    });
  });

  // Al llegar con un ancla (#seccion), volver a ubicarla cuando terminen de cargar fuentes e imágenes
  // (solo si la persona todavía no empezó a desplazarse por su cuenta)
  if (location.hash.length > 1) {
    var moved = false;
    var stop = function () { moved = true; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, stop, { passive: true, once: true }); });
    var fix = function () {
      if (moved) return;
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) t.scrollIntoView({ behavior: 'auto' });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(fix, 60); });
    window.addEventListener('load', function () { setTimeout(fix, 60); });
  }

  // Año en el pie
  $$('.year').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  // Responde a la ventana "Elige tu simulador" para que sepa que la web sigue abierta en otra pestaña
  try {
    var canal = new BroadcastChannel('pre-equinoccio-web');
    canal.onmessage = function (e) { if (e.data === '¿hay-web?') canal.postMessage('hay-web'); };
  } catch (err) { /* navegador sin BroadcastChannel */ }
})();
