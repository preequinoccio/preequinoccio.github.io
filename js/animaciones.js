/* Preuniversitario Equinoccio — capa de movimiento */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (quieto || !('IntersectionObserver' in window)) return; // la web se ve completa y quieta
  root.classList.add('mo');

  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  // 1) Barra de progreso de lectura
  var barra = d.createElement('div'); barra.className = 'progreso'; barra.setAttribute('aria-hidden', 'true');
  d.body.appendChild(barra);
  var raf = 0;
  function progreso() {
    raf = 0;
    var h = d.documentElement.scrollHeight - window.innerHeight;
    barra.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
  }
  window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(progreso); }, { passive: true });
  progreso();

  // 2) Titular del hero: sube palabra por palabra
  var h1 = d.querySelector('.hero h1, .phero h1');
  if (h1 && !h1.querySelector('.split-w')) {
    var i = 0;
    h1.innerHTML = h1.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="split-w"><span style="--i:' + (i++) + '">' + w + '</span></span>';
    }).join(' ');
    h1.setAttribute('aria-label', h1.textContent.trim().replace(/\s+/g, ' '));
    requestAnimationFrame(function () { requestAnimationFrame(function () { h1.classList.add('split-ready'); }); });
  }

  // 3) Hero: manchas de luz y chispas doradas
  var hero = d.querySelector('.hero');
  if (hero) {
    ['b1', 'b2', 'b3'].forEach(function (c) { var b = d.createElement('i'); b.className = 'blob ' + c; b.setAttribute('aria-hidden', 'true'); hero.insertBefore(b, hero.firstChild); });
    ['s1', 's2 g', 's3', 's4 g', 's5'].forEach(function (c) { var s = d.createElement('i'); s.className = 'chispa ' + c; s.setAttribute('aria-hidden', 'true'); hero.appendChild(s); });
    var cta = d.querySelector('.hero .btn-gold'); if (cta) cta.classList.add('pulso');
  }

  // 4) Elementos que aparecen al bajar (con escalonado por grupo)
  var grupos = [
    ['.hero .kicker, .hero .lead, .hero-btns', 'r', 0.5],
    ['.hero-art', 'r zoom', 0.3],
    ['.phero .crumbs, .phero .lead', 'r', 0.5],
    ['.split-txt > .kicker, .split-txt > .h2, .split-txt > .lead', 'r', 0],
    ['.split-art', 'r zoom', 0],
    ['.sec-head', 'r izq', 0],
    ['.band > .wrap > .kicker, .band > .wrap > .h2, .band > .wrap > .lead', 'r', 0],
    ['.pillars li', 'r', 0], ['.stat', 'r', 0], ['.cards .card', 'r', 0],
    ['.tool', 'r', 0], ['.prog-row', 'r', 0], ['.steps li', 'r', 0],
    ['.chips', 'r', 0], ['.search', 'r', 0],
    ['.gold-in .txt', 'r izq', 0], ['.gold-in > img', 'r zoom', 0.1], ['.gold-in .go', 'r der', 0.2],
    ['.prose > h3, .prose > p, .prose > ul, .prose > ol, .prose > dl, .prose > .meta, .prose > .grid, .prose > .tbl, .prose > .go, .prose > details, .prose > div', 'r', 0],
    ['footer .wrap > *', 'r', 0]
  ];
  var vistos = [];
  grupos.forEach(function (g) {
    var padre = null, n = 0;
    $$(g[0]).forEach(function (el) {
      if (el.closest('.hdr, .mnav, .subnav') || el.classList.contains('r')) return;
      // Dentro de la calculadora no se anima para no mover lo que se está usando
      if (el.closest('#calc, .calc-wrap')) return;
      var p = el.parentNode; if (p !== padre) { padre = p; n = 0; }
      g[1].split(' ').forEach(function (c) { el.classList.add(c); });
      el.style.setProperty('--d', (g[2] + Math.min(n, 7) * 0.09).toFixed(2) + 's');
      n++; vistos.push(el);
    });
  });
  // Al terminar la entrada se quita la clase 'r' para que no frene las animaciones de hover
  function entrar(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    var ret = parseFloat(el.style.getPropertyValue('--d')) || 0;
    setTimeout(function () { el.classList.remove('r', 'izq', 'der', 'zoom'); el.style.removeProperty('--d'); }, 1300 + ret * 1000);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { entrar(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  vistos.forEach(function (el) { io.observe(el); });
  // Seguro: si algo no se activó (impresión, pestaña en segundo plano), se muestra
  setTimeout(function () { vistos.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight) entrar(el); }); }, 1800);
  window.addEventListener('beforeprint', function () { vistos.forEach(function (el) { el.classList.add('in'); el.classList.remove('r', 'izq', 'der', 'zoom'); }); });

  // 5) Matty sigue suavemente el ratón (solo con puntero fino)
  var fino = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var arte = d.querySelector('.hero-art');
  if (fino && arte && hero) {
    var img = arte.querySelector('img'), br = arte.querySelector('.compass'), tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    var mover = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      if (img) img.style.translate = (cx * 18).toFixed(2) + 'px ' + (cy * 12).toFixed(2) + 'px';
      if (br) br.style.translate = (-cx * 14).toFixed(2) + 'px ' + (-cy * 10).toFixed(2) + 'px';
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) requestAnimationFrame(mover); else run = false;
    };
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      if (!run) { run = true; requestAnimationFrame(mover); }
    });
    hero.addEventListener('mouseleave', function () { tx = 0; ty = 0; if (!run) { run = true; requestAnimationFrame(mover); } });
  }

  // 6) Tarjetas: inclinación 3D sutil bajo el cursor
  if (fino) {
    $$('.cards .card').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.classList.add('tilt-on');
        c.style.transform = 'perspective(900px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 7).toFixed(2) + 'deg) translateY(-8px)';
      });
      c.addEventListener('mouseleave', function () { c.classList.remove('tilt-on'); c.style.transform = ''; });
    });
    // Botones principales con efecto imán
    $$('.hero .btn, .gold-band .btn, .go').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + 'px';
      });
      b.addEventListener('mouseleave', function () { b.style.translate = ''; });
    });
  }
})();
