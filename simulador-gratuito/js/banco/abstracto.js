/* Razonamiento Lógico-Abstracto — 30 preguntas, nivel medio-alto.
   22 preguntas gráficas (figuras dibujadas en SVG) y 8 de lógica verbal.
   Convención: la PRIMERA opción es la correcta; el simulador las mezcla al mostrarlas. */
window.BANCO = window.BANCO || {};
(function () {
  var INK = '#0B1F4B', GRAY = '#A3ACC2', GOLD = '#C8962E', SOFT = '#C9D0E0', PAPER = '#FFFFFF';
  var ST = 'stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"';

  function fillOf(f) { return f === 'f' ? INK : (f === 'g' ? GRAY : PAPER); }
  function svg(inner, vb) {
    return '<svg class="fg" viewBox="' + (vb || '0 0 100 100') + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
  }
  function n1(v) { return Math.round(v * 10) / 10; }

  // ——— Primitivas ———
  function polyPts(n, cx, cy, r, rot) {
    var p = [];
    for (var i = 0; i < n; i++) {
      var a = (-90 + rot + i * 360 / n) * Math.PI / 180;
      p.push(n1(cx + r * Math.cos(a)) + ',' + n1(cy + r * Math.sin(a)));
    }
    return p.join(' ');
  }
  function poly(n, o) {
    o = o || {};
    return '<polygon points="' + polyPts(n, o.cx || 50, o.cy || 50, o.r || 38, o.rot || 0) + '" fill="' + fillOf(o.f) + '" ' + ST + '/>';
  }
  function circ(o) {
    o = o || {};
    return '<circle cx="' + (o.cx || 50) + '" cy="' + (o.cy || 50) + '" r="' + (o.r || 32) + '" fill="' + fillOf(o.f) + '" ' + ST + '/>';
  }
  function sq(o) {
    o = o || {}; var s = o.s || 58, cx = o.cx || 50, cy = o.cy || 50;
    return '<rect x="' + (cx - s / 2) + '" y="' + (cy - s / 2) + '" width="' + s + '" height="' + s + '" fill="' + fillOf(o.f) + '" ' + ST + '/>';
  }
  // c = círculo, s = cuadrado, t = triángulo
  function shp(k, f, cx, cy, size) {
    size = size || 1; cx = cx || 50; cy = cy || 50;
    if (k === 'c') return circ({ cx: cx, cy: cy, r: 32 * size, f: f });
    if (k === 's') return sq({ cx: cx, cy: cy, s: 56 * size, f: f });
    return poly(3, { cx: cx, cy: cy + 6 * size, r: 40 * size, f: f });
  }
  function arrow(a, o) {
    o = o || {}; var cx = o.cx || 50, cy = o.cy || 50, L = o.len || 32;
    return '<g transform="rotate(' + a + ' ' + cx + ' ' + cy + ')">' +
      '<line x1="' + cx + '" y1="' + (cy + L) + '" x2="' + cx + '" y2="' + (cy - L + 12) + '" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      '<polygon points="' + cx + ',' + (cy - L - 3) + ' ' + (cx - 11) + ',' + (cy - L + 14) + ' ' + (cx + 11) + ',' + (cy - L + 14) + '" fill="' + INK + '"/></g>';
  }
  var CORNER = { TL: [24, 24], TR: [76, 24], BR: [76, 76], BL: [24, 76] };
  function frameDotArrow(corner, ang) {
    var p = CORNER[corner];
    return '<rect x="8" y="8" width="84" height="84" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="2"/>' +
      arrow(ang, { len: 20 });
  }
  function dotsTri(n) {
    var R = 1; while (R * (R + 1) / 2 < n) R++;
    var sp = Math.min(17, 80 / R), out = '', k = 0;
    for (var i = 0; i < R && k < n; i++) {
      for (var j = 0; j <= i && k < n; j++, k++) {
        var x = 50 + (j - i / 2) * sp, y = 50 + (i - (R - 1) / 2) * sp * 0.92;
        out += '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(sp * 0.3) + '" fill="' + INK + '"/>';
      }
    }
    return out;
  }
  var POS = { 1: [[50, 50]], 2: [[29, 50], [71, 50]], 3: [[50, 27], [27, 71], [73, 71]] };
  function multi(k, n) {
    return POS[n].map(function (p) { return shp(k, 'n', p[0], p[1], 0.36); }).join('');
  }
  var SEG = { t: [20, 20, 80, 20], b: [20, 80, 80, 80], l: [20, 20, 20, 80], r: [80, 20, 80, 80],
    h: [20, 50, 80, 50], v: [50, 20, 50, 80], d1: [20, 20, 80, 80], d2: [80, 20, 20, 80] };
  function segs(list) {
    var o = '<rect x="20" y="20" width="60" height="60" fill="none" stroke="' + SOFT + '" stroke-width="1.5" stroke-dasharray="3 3"/>';
    list.forEach(function (k) {
      var s = SEG[k];
      o += '<line x1="' + s[0] + '" y1="' + s[1] + '" x2="' + s[2] + '" y2="' + s[3] + '" stroke="' + INK + '" stroke-width="5.5" stroke-linecap="round"/>';
    });
    return o;
  }
  function tetro(cells, o) {
    o = o || {}; var s = 19;
    var rs = cells.map(function (c) { return c[0]; }), cs = cells.map(function (c) { return c[1]; });
    var cr = (Math.min.apply(null, rs) + Math.max.apply(null, rs) + 1) / 2,
        cc = (Math.min.apply(null, cs) + Math.max.apply(null, cs) + 1) / 2, g = '';
    cells.forEach(function (c) {
      g += '<rect x="' + n1((c[1] - cc) * s) + '" y="' + n1((c[0] - cr) * s) + '" width="' + s + '" height="' + s + '" fill="' + fillOf(o.f || 'f') + '" stroke="' + INK + '" stroke-width="3"/>';
    });
    return '<g transform="translate(50 50) rotate(' + (o.rot || 0) + ') scale(' + (o.mir ? -1 : 1) + ' 1)">' + g + '</g>';
  }
  function grid(n, items, size) {
    size = size || 72; var s = size / n, x0 = 50 - size / 2, o = '';
    items.forEach(function (it) {
      var x = x0 + it.c * s, y = x0 + it.r * s;
      if (it.t === 'f' || it.t === 'fo') o += '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(s) + '" height="' + n1(s) + '" fill="' + INK + '"/>';
      if (it.t === 'o' || it.t === 'fo') o += '<circle cx="' + n1(x + s / 2) + '" cy="' + n1(y + s / 2) + '" r="' + n1(s * 0.3) + '" fill="#fff" stroke="' + (it.t === 'fo' ? '#fff' : INK) + '" stroke-width="2.5"/>';
    });
    for (var i = 0; i <= n; i++) {
      o += '<line x1="' + x0 + '" y1="' + n1(x0 + i * s) + '" x2="' + (x0 + size) + '" y2="' + n1(x0 + i * s) + '" stroke="' + INK + '" stroke-width="2"/>' +
           '<line x1="' + n1(x0 + i * s) + '" y1="' + x0 + '" x2="' + n1(x0 + i * s) + '" y2="' + (x0 + size) + '" stroke="' + INK + '" stroke-width="2"/>';
    }
    return o;
  }
  function cellsOf(list) { return list.map(function (p) { return { r: p[0], c: p[1], t: 'f' }; }); }
  // Transformaciones de patrones en cuadrícula n×n
  var TR = {
    mirH: function (r, c, n) { return [r, n - 1 - c]; },
    flipV: function (r, c, n) { return [n - 1 - r, c]; },
    rot90: function (r, c, n) { return [c, n - 1 - r]; },
    rot180: function (r, c, n) { return [n - 1 - r, n - 1 - c]; }
  };
  function tf(list, n, k) { return list.map(function (p) { return TR[k](p[0], p[1], n); }); }

  var PIP = { 0: [], 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]],
    4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]],
    6: [[.25, .2], [.75, .2], [.25, .5], [.75, .5], [.25, .8], [.75, .8]] };
  function domino(a, b) {
    var x = 28, w = 44, h = 42;
    var o = '<rect x="' + x + '" y="8" width="' + w + '" height="84" rx="7" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<line x1="' + (x + 5) + '" y1="50" x2="' + (x + w - 5) + '" y2="50" stroke="' + INK + '" stroke-width="2.5"/>';
    [[a, 8], [b, 50]].forEach(function (pair) {
      PIP[pair[0]].forEach(function (p) {
        o += '<circle cx="' + n1(x + 5 + p[0] * (w - 10)) + '" cy="' + n1(pair[1] + 3 + p[1] * (h - 6)) + '" r="4.3" fill="' + INK + '"/>';
      });
    });
    return o;
  }
  var Q = svg('<rect x="10" y="10" width="80" height="80" rx="10" fill="#FBF6EC" stroke="' + GOLD + '" stroke-width="3" stroke-dasharray="6 5"/>' +
    '<text x="50" y="66" text-anchor="middle" font-size="44" font-weight="700" font-family="Montserrat,Arial,sans-serif" fill="' + GOLD + '">?</text>');

  // ——— Composiciones para el enunciado ———
  function row(items) {
    return '<div class="fig-row">' + items.map(function (x) { return '<div class="fig-cell">' + x + '</div>'; }).join('') + '</div>';
  }
  function mat(items) {
    return '<div class="fig-mat">' + items.map(function (x) { return '<div class="fig-cell">' + x + '</div>'; }).join('') + '</div>';
  }
  function analog(a, b, c) {
    return '<div class="fig-analog"><div class="pair"><div class="fig-cell">' + a + '</div><span class="sep">es a</span><div class="fig-cell">' + b + '</div></div>' +
      '<span class="sep sep-big">como</span><div class="pair"><div class="fig-cell">' + c + '</div><span class="sep">es a</span><div class="fig-cell">' + Q + '</div></div></div>';
  }
  function wide(inner, vb, cls) { return '<div class="fig-wide' + (cls ? ' ' + cls : '') + '">' + svg(inner, vb) + '</div>'; }

  // ——— Figuras de enunciado especiales ———
  function triCount() {
    var t = (55 - 8) / 84, xl = n1(50 - 42 * t), xr = n1(50 + 42 * t), L = 'stroke="' + INK + '" stroke-width="3" stroke-linecap="round"';
    return '<polygon points="50,8 8,92 92,92" fill="#fff" ' + ST + '/>' +
      '<line x1="50" y1="8" x2="36" y2="92" ' + L + '/><line x1="50" y1="8" x2="64" y2="92" ' + L + '/>' +
      '<line x1="' + xl + '" y1="55" x2="' + xr + '" y2="55" ' + L + '/>';
  }
  function net(cells) {
    var s = 24, rs = cells.map(function (c) { return c[0]; }), cs = cells.map(function (c) { return c[1]; });
    var R = Math.max.apply(null, rs) + 1, C = Math.max.apply(null, cs) + 1, o = '';
    cells.forEach(function (c) {
      var x = 4 + c[1] * s, y = 4 + c[0] * s;
      o += '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
        '<text x="' + (x + s / 2) + '" y="' + (y + s / 2 + 6) + '" text-anchor="middle" font-size="16" font-weight="700" font-family="Montserrat,Arial,sans-serif" fill="' + INK + '">' + c[2] + '</text>';
    });
    return { inner: o, vb: '0 0 ' + (C * s + 8) + ' ' + (R * s + 8) };
  }
  function gear(cx, cy, r, label) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + INK + '" stroke-width="7" stroke-dasharray="4.2 4.2"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 3.5) + '" fill="#EEF1F7" stroke="' + INK + '" stroke-width="2"/>' +
      '<text x="' + cx + '" y="' + (cy + 6) + '" text-anchor="middle" font-size="17" font-weight="700" font-family="Montserrat,Arial,sans-serif" fill="' + INK + '">' + label + '</text>';
  }
  function spinTag(x, y) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="18" font-family="Arial,sans-serif" fill="' + GOLD + '" font-weight="700">↻</text>';
  }
  function balance(x0, left, right) {
    var o = '', bx1 = x0 + 26, bx2 = x0 + 134, by = 30;
    o += '<polygon points="' + (x0 + 80) + ',' + by + ' ' + (x0 + 69) + ',76 ' + (x0 + 91) + ',76" fill="#EEF1F7" stroke="' + INK + '" stroke-width="2.5"/>';
    o += '<line x1="' + (x0 + 60) + '" y1="77" x2="' + (x0 + 100) + '" y2="77" stroke="' + INK + '" stroke-width="3"/>';
    o += '<line x1="' + bx1 + '" y1="' + by + '" x2="' + bx2 + '" y2="' + by + '" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
    [[bx1, left], [bx2, right]].forEach(function (pan) {
      var x = pan[0], items = pan[1], n = items.length, py = 58;
      o += '<line x1="' + x + '" y1="' + by + '" x2="' + (x - 24) + '" y2="' + py + '" stroke="' + INK + '" stroke-width="1.5"/>' +
           '<line x1="' + x + '" y1="' + by + '" x2="' + (x + 24) + '" y2="' + py + '" stroke="' + INK + '" stroke-width="1.5"/>' +
           '<path d="M' + (x - 28) + ' ' + py + ' Q ' + x + ' ' + (py + 10) + ' ' + (x + 28) + ' ' + py + '" fill="none" stroke="' + INK + '" stroke-width="3"/>';
      items.forEach(function (k, i) {
        var cx = x + (i - (n - 1) / 2) * 14, cy = py - 7;
        if (k === 'c') o += '<circle cx="' + cx + '" cy="' + cy + '" r="5.5" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="1.5"/>';
        if (k === 's') o += '<rect x="' + (cx - 5.5) + '" y="' + (cy - 5.5) + '" width="11" height="11" fill="' + INK + '"/>';
        if (k === 't') o += '<polygon points="' + polyPts(3, cx, cy + 1, 7, 0) + '" fill="#fff" stroke="' + INK + '" stroke-width="1.8"/>';
      });
    });
    return o;
  }
  // Recorrido por el borde de una cuadrícula 3×3, en sentido horario
  var BORDER = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]];
  function tracker(b, c) {
    var pb = BORDER[b % 8], pc = c === null ? null : BORDER[c % 8];
    var items = [];
    if (pc && pb[0] === pc[0] && pb[1] === pc[1]) items.push({ r: pb[0], c: pb[1], t: 'fo' });
    else {
      items.push({ r: pb[0], c: pb[1], t: 'f' });
      if (pc) items.push({ r: pc[0], c: pc[1], t: 'o' });
    }
    return svg(grid(3, items, 78));
  }

  var Lpiece = [[0, 0], [1, 0], [2, 0], [2, 1]];
  var Tpiece = [[0, 0], [0, 1], [0, 2], [1, 1]];
  var A10 = [[0, 0], [1, 0], [1, 1], [2, 2]], C10 = [[0, 0], [0, 1], [1, 2], [2, 1]];
  var P19 = [[0, 0], [0, 1], [1, 0], [2, 2], [3, 3], [1, 3]];
  var netCross = net([[0, 1, 'E'], [1, 0, 'A'], [1, 1, 'B'], [1, 2, 'C'], [1, 3, 'D'], [2, 1, 'F']]);
  var netStair = net([[0, 0, 'A'], [0, 1, 'B'], [1, 1, 'C'], [1, 2, 'D'], [2, 2, 'E'], [2, 3, 'F']]);
  var mirrorLine = '<line x1="92" y1="6" x2="92" y2="94" stroke="' + GOLD + '" stroke-width="2.5" stroke-dasharray="5 4"/>';

  BANCO.abstracto = [
    // 1. Rotación constante
    { q: '¿Qué figura continúa la serie?',
      fig: row([svg(arrow(0)), svg(arrow(45)), svg(arrow(90)), svg(arrow(135)), Q]),
      o: [svg(arrow(180)), svg(arrow(225)), svg(arrow(315)), svg(arrow(0))],
      e: 'La flecha gira 45° en sentido horario en cada paso. Después de 135° sigue 180°: la flecha apunta hacia abajo.' },
    // 2. Rotación con giros crecientes
    { q: '¿Qué figura continúa la serie?',
      fig: row([svg(arrow(0)), svg(arrow(45)), svg(arrow(135)), svg(arrow(270)), Q]),
      o: [svg(arrow(90)), svg(arrow(0)), svg(arrow(315)), svg(arrow(180))],
      e: 'Los giros en sentido horario crecen: 45°, 90°, 135°. El siguiente es de 180°: 270° + 180° = 450°, que equivale a 90° (la flecha apunta a la derecha).' },
    // 3. Dos movimientos simultáneos
    { q: 'La flecha y el punto se mueven con reglas distintas. ¿Qué figura continúa la serie?',
      fig: row([svg(frameDotArrow('TL', 0)), svg(frameDotArrow('BL', 45)), svg(frameDotArrow('BR', 90)), svg(frameDotArrow('TR', 135)), Q]),
      o: [svg(frameDotArrow('TL', 180)), svg(frameDotArrow('TR', 180)), svg(frameDotArrow('TL', 225)), svg(frameDotArrow('BL', 180))],
      e: 'El punto recorre las esquinas en sentido antihorario (arriba-izquierda → abajo-izquierda → abajo-derecha → arriba-derecha) y vuelve a arriba-izquierda. La flecha gira 45° en sentido horario: le toca 180°.' },
    // 4. Lados de polígonos
    { q: 'Cuente los lados de cada figura. ¿Qué figura continúa la serie?',
      fig: row([svg(poly(3, { cy: 56 })), svg(poly(5)), svg(poly(4, { rot: 45 })), svg(poly(6)), svg(poly(5)), Q]),
      o: [svg(poly(7)), svg(poly(6)), svg(poly(8)), svg(poly(4, { rot: 45 }))],
      e: 'Los lados siguen el patrón 3, 5, 4, 6, 5: se alternan +2 y −1. Después de 5 toca +2: una figura de 7 lados (heptágono).' },
    // 5. Números triangulares
    { q: '¿Qué figura continúa la serie?',
      fig: row([svg(dotsTri(1)), svg(dotsTri(3)), svg(dotsTri(6)), svg(dotsTri(10)), Q]),
      o: [svg(dotsTri(15)), svg(dotsTri(14)), svg(dotsTri(16)), svg(dotsTri(13))],
      e: 'Cada figura agrega una fila con un punto más que la anterior: 1, 3, 6, 10 (+2, +3, +4). Sigue +5: 15 puntos formando un triángulo completo de 5 filas.' },
    // 6. Matriz forma × relleno
    { q: '¿Qué figura completa la matriz?',
      fig: mat([svg(shp('c', 'n')), svg(shp('s', 'g')), svg(shp('t', 'f')),
                svg(shp('s', 'f')), svg(shp('t', 'n')), svg(shp('c', 'g')),
                svg(shp('t', 'g')), svg(shp('c', 'f')), Q]),
      o: [svg(shp('s', 'n')), svg(shp('s', 'f')), svg(shp('s', 'g')), svg(shp('c', 'n'))],
      e: 'En cada fila y en cada columna aparecen una vez el círculo, el cuadrado y el triángulo, y una vez cada relleno (blanco, gris y negro). A la última fila le faltan el cuadrado y el relleno blanco.' },
    // 7. Matriz cantidad × forma
    { q: '¿Qué figura completa la matriz?',
      fig: mat([svg(multi('c', 1)), svg(multi('c', 2)), svg(multi('c', 3)),
                svg(multi('s', 2)), svg(multi('s', 3)), svg(multi('s', 1)),
                svg(multi('t', 3)), svg(multi('t', 1)), Q]),
      o: [svg(multi('t', 2)), svg(multi('t', 3)), svg(multi('s', 2)), svg(multi('t', 1))],
      e: 'Cada fila usa una sola forma (círculos, cuadrados, triángulos) y en cada fila y columna aparecen las cantidades 1, 2 y 3 una sola vez. Faltan 2 triángulos.' },
    // 8. Superposición (o exclusivo)
    { q: 'En cada fila, la tercera figura se obtiene a partir de las dos primeras. ¿Qué figura falta?',
      fig: mat([svg(segs(['d1', 't'])), svg(segs(['d1', 'b'])), svg(segs(['t', 'b'])),
                svg(segs(['h', 'v'])), svg(segs(['v', 'l'])), svg(segs(['h', 'l'])),
                svg(segs(['d2', 'r', 'h'])), svg(segs(['d1', 'r'])), Q]),
      o: [svg(segs(['d1', 'd2', 'h'])), svg(segs(['d1', 'd2', 'h', 'r'])), svg(segs(['r'])), svg(segs(['d1', 'd2']))],
      e: 'Se superponen las dos primeras figuras: los trazos que aparecen solo en una se conservan y los que se repiten en ambas desaparecen. En la última fila se repite el trazo vertical derecho, que se elimina.' },
    // 9. Analogía: giro + inversión de relleno
    { q: 'Observe la relación entre las dos primeras figuras. ¿Qué figura completa la analogía?',
      fig: analog(svg(tetro(Lpiece, { f: 'f' })), svg(tetro(Lpiece, { f: 'n', rot: 90 })), svg(tetro(Tpiece, { f: 'n' }))),
      o: [svg(tetro(Tpiece, { f: 'f', rot: 90 })), svg(tetro(Tpiece, { f: 'f', rot: 270 })), svg(tetro(Tpiece, { f: 'n', rot: 90 })), svg(tetro(Tpiece, { f: 'f' }))],
      e: 'La primera figura gira 90° en sentido horario y cambia de relleno (negro ↔ blanco). La T blanca debe girar 90° en sentido horario y volverse negra.' },
    // 10. Analogía: reflejo horizontal
    { q: 'Observe la relación entre las dos primeras figuras. ¿Qué figura completa la analogía?',
      fig: analog(svg(grid(3, cellsOf(A10), 72)), svg(grid(3, cellsOf(tf(A10, 3, 'mirH')), 72)), svg(grid(3, cellsOf(C10), 72))),
      o: [svg(grid(3, cellsOf(tf(C10, 3, 'mirH')), 72)), svg(grid(3, cellsOf(tf(C10, 3, 'flipV')), 72)),
          svg(grid(3, cellsOf(tf(C10, 3, 'rot90')), 72)), svg(grid(3, cellsOf(C10), 72))],
      e: 'La segunda figura es el reflejo de la primera respecto de un eje vertical (lo de la izquierda pasa a la derecha). Ninguna rotación produce ese resultado. Se aplica el mismo reflejo a la tercera figura.' },
    // 11. Figura diferente (imagen especular)
    { q: 'Tres de estas figuras son la misma pieza girada. ¿Cuál es diferente?',
      o: [svg(tetro(Lpiece, { mir: true, rot: 90 })), svg(tetro(Lpiece, { rot: 0 })), svg(tetro(Lpiece, { rot: 180 })), svg(tetro(Lpiece, { rot: 270 }))],
      e: 'Tres opciones son la misma pieza en forma de L girada 0°, 180° y 270°. La diferente es su imagen en un espejo: por más que se gire, no coincide con las otras.' },
    // 12. Dominós
    { q: '¿Qué ficha continúa la serie?',
      fig: row([svg(domino(1, 5)), svg(domino(3, 4)), svg(domino(5, 3)), svg(domino(0, 2)), Q]),
      o: [svg(domino(2, 1)), svg(domino(1, 1)), svg(domino(2, 0)), svg(domino(0, 1))],
      e: 'Arriba se suman 2 puntos y, como el máximo es 6, al pasar de 6 se vuelve a empezar desde 0 (5 + 2 → 0, luego 2). Abajo se resta 1: 5, 4, 3, 2, 1.' },
    // 13. Conteo de triángulos
    { q: '¿Cuántos triángulos hay en total en la figura?',
      fig: '<div class="fig-solo">' + svg(triCount()) + '</div>',
      o: ['12', '9', '10', '8'],
      e: 'Con vértice en la punta superior hay 6 triángulos que llegan a la línea horizontal (3 simples, 2 dobles y 1 triple) y otros 6 que llegan a la base. Total: 12.' },
    // 14. Conteo de cuadrados
    { q: '¿Cuántos cuadrados hay en total en la cuadrícula de 4 × 4?',
      fig: '<div class="fig-solo">' + svg(grid(4, [], 84)) + '</div>',
      o: ['30', '16', '25', '20'],
      e: 'Cuadrados de 1 × 1: 16; de 2 × 2: 9; de 3 × 3: 4; de 4 × 4: 1. Total: 16 + 9 + 4 + 1 = 30.' },
    // 15. Desarrollo del cubo (cruz)
    { q: 'Al armar el cubo a partir de este desarrollo, ¿qué letra queda en la cara opuesta a la A?',
      fig: '<div class="fig-solo fig-net">' + svg(netCross.inner, netCross.vb) + '</div>',
      o: ['C', 'B', 'D', 'E'],
      e: 'En una fila de cuatro cuadrados, las caras separadas por una intermedia quedan opuestas: A con C y B con D. E y F, que salen de B, también son opuestas entre sí.' },
    // 16. Desarrollo del cubo (escalera)
    { q: 'Al armar el cubo a partir de este desarrollo, ¿qué letra queda en la cara opuesta a la B?',
      fig: '<div class="fig-solo fig-net">' + svg(netStair.inner, netStair.vb) + '</div>',
      o: ['E', 'D', 'F', 'A'],
      e: 'Tomando C como base: B se levanta como pared posterior y E queda como pared frontal, frente a ella. Los otros pares opuestos son A con D, y C con F.' },
    // 17. Recorrido con saltos crecientes
    { q: 'El cuadro negro recorre el borde de la cuadrícula en sentido horario. ¿Dónde estará en la siguiente figura?',
      fig: row([tracker(0, null), tracker(1, null), tracker(3, null), tracker(6, null), Q]),
      o: [tracker(2, null), tracker(7, null), tracker(4, null), tracker(5, null)],
      e: 'Avanza 1, 2, 3 casillas; ahora le toca avanzar 4. Desde la esquina inferior izquierda, 4 casillas en sentido horario lo llevan a la esquina superior derecha.' },
    // 18. Dos elementos que se encuentran
    { q: 'El cuadro negro y el círculo blanco se mueven por el borde de la cuadrícula. ¿Qué figura sigue?',
      fig: row([tracker(0, 4), tracker(1, 2), tracker(2, 0), tracker(3, 6), Q]),
      o: [tracker(4, 4), tracker(4, 6), tracker(5, 4), tracker(4, 2)],
      e: 'El cuadro negro avanza 1 casilla en sentido horario; el círculo avanza 2 casillas en sentido antihorario. En el siguiente paso ambos llegan a la esquina inferior derecha y coinciden.' },
    // 19. Simetría especular
    { q: 'La línea punteada es un espejo. ¿Cuál es la imagen reflejada de la figura?',
      fig: '<div class="fig-solo">' + svg(grid(4, cellsOf(P19), 76) + mirrorLine) + '</div>',
      o: [svg(grid(4, cellsOf(tf(P19, 4, 'mirH')), 76)), svg(grid(4, cellsOf(tf(P19, 4, 'rot90')), 76)),
          svg(grid(4, cellsOf(tf(P19, 4, 'flipV')), 76)), svg(grid(4, cellsOf(tf(P19, 4, 'rot180')), 76))],
      e: 'En un espejo vertical cada casilla conserva su fila y cambia de lado: la columna 1 pasa a ser la 4, la 2 pasa a ser la 3. Las otras opciones son giros o un reflejo de arriba abajo.' },
    // 20. Engranajes en línea
    { q: 'El engranaje A gira en sentido horario. ¿En qué sentido gira el engranaje D?',
      fig: wide(spinTag(30, 10) + gear(30, 42, 24, 'A') + gear(80, 42, 24, 'B') + gear(130, 42, 24, 'C') + gear(180, 42, 24, 'D'), '0 -8 210 80'),
      o: ['Antihorario', 'Horario', 'No gira', 'Alterna de sentido'],
      e: 'Dos engranajes en contacto giran en sentidos opuestos: A horario, B antihorario, C horario y D antihorario.' },
    // 21. Engranajes bloqueados
    { q: 'Los tres engranajes están en contacto entre sí. Si se intenta girar A en sentido horario, ¿qué ocurre?',
      fig: '<div class="fig-solo fig-gears">' + svg(spinTag(48, 6) + gear(48, 36, 24, 'A') + gear(98, 36, 24, 'B') + gear(73, 79, 24, 'C'), '0 -12 146 120') + '</div>',
      o: ['El sistema se bloquea y ninguno gira', 'C gira en sentido horario', 'C gira en sentido antihorario', 'Solo giran A y B'],
      e: 'A y B deberían girar en sentidos opuestos, y C también opuesto a ambos, lo cual es imposible: con tres engranajes en contacto mutuo el sistema se traba.' },
    // 22. Balanzas
    { q: 'Ambas balanzas están en equilibrio. ¿Cuántos triángulos equilibran a 4 círculos?',
      fig: wide(balance(0, ['c', 'c'], ['s', 's', 's']) + balance(186, ['s'], ['t', 't']), '0 0 346 84', 'fig-bal'),
      o: ['12', '8', '6', '10'],
      e: '2 círculos = 3 cuadrados, así que 4 círculos = 6 cuadrados. Cada cuadrado equivale a 2 triángulos: 6 × 2 = 12 triángulos.' },
    // ——— Lógica verbal ———
    { q: 'Todos los médicos son profesionales. Algunos profesionales son deportistas. ¿Qué se puede concluir con certeza?',
      o: ['No se puede asegurar que algún médico sea deportista.', 'Algunos médicos son deportistas.', 'Ningún médico es deportista.', 'Todos los deportistas son profesionales.'],
      e: 'Los profesionales deportistas podrían no ser médicos. Las premisas no permiten afirmar ni negar que algún médico sea deportista.' },
    { q: 'Ana es más alta que Bea. Carla es más baja que Bea, pero más alta que Dora. Elena es más alta que Ana. ¿Quién ocupa el tercer lugar en estatura, de mayor a menor?',
      o: ['Bea', 'Ana', 'Carla', 'Elena'],
      e: 'El orden es Elena > Ana > Bea > Carla > Dora. El tercer lugar es Bea.' },
    { q: '«Si llueve, el partido se suspende». Se sabe que el partido no se suspendió. Entonces:',
      o: ['No llovió.', 'Llovió.', 'Pudo haber llovido.', 'El partido se jugó bajo la lluvia.'],
      e: 'Si la consecuencia no ocurrió, la condición tampoco (modus tollens): si hubiera llovido, el partido se habría suspendido.' },
    { q: '¿Cuál es la negación de «Todos los estudiantes aprobaron el examen»?',
      o: ['Al menos un estudiante no aprobó el examen.', 'Ningún estudiante aprobó el examen.', 'Todos los estudiantes reprobaron el examen.', 'Algunos estudiantes aprobaron el examen.'],
      e: 'Para que «todos aprobaron» sea falso basta un solo caso en contra: al menos uno no aprobó.' },
    { q: '«Si estudio, entonces apruebo». ¿Cuál de las siguientes afirmaciones es equivalente?',
      o: ['Si no apruebo, entonces no estudié.', 'Si apruebo, entonces estudié.', 'Si no estudio, entonces no apruebo.', 'Estudio y no apruebo.'],
      e: 'Una condicional equivale a su contrarrecíproca: «si no B, entonces no A». Las opciones 2 y 3 son la recíproca y la inversa, que no son equivalentes.' },
    { q: 'La hija de la única hermana de mi madre es mi:',
      o: ['prima', 'sobrina', 'tía', 'hermana'],
      e: 'La única hermana de mi madre es mi tía; su hija es mi prima.' },
    { q: 'Si el día que sigue a mañana es jueves, ¿qué día fue anteayer?',
      o: ['Domingo', 'Lunes', 'Sábado', 'Martes'],
      e: 'El día que sigue a mañana es pasado mañana: jueves. Entonces hoy es martes y anteayer fue domingo.' },
    { q: 'Andrés dice: «Beto miente». Beto dice: «Carlos miente». Carlos dice: «Andrés y Beto mienten». Cada uno dice siempre la verdad o siempre miente. ¿Quién dice la verdad?',
      o: ['Solo Beto', 'Solo Andrés', 'Andrés y Carlos', 'Solo Carlos'],
      e: 'Si Beto dice la verdad, Carlos miente y Andrés miente; Carlos miente porque Beto no miente: todo es coherente. Si Beto mintiera, Andrés y Carlos dirían la verdad, pero Carlos afirma que Andrés miente: contradicción.' }
  ];
})();
