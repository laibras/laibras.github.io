/* Projeto 7: pavimento refletivo (ENVI-met). Dados: dados-envimet.json (modelos e médias) + energia.webp (mapas hora a hora). */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';
  var BASE = EN ? '../../../projetos/pavimento-refletivo/' : '';
  var NS = 'http://www.w3.org/2000/svg';
  function num(v, d) { var s = v.toFixed(d == null ? 1 : d); return EN ? s : s.replace('.', ','); }
  function sinal(v, d) { return (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), d); }
  function el(tag, at, pai) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (pai) pai.appendChild(e); return e; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mistura(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgb(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
  function rampa(stops) { // stops: [[valor, '#cor'], ...]
    var s = stops.map(function (p) { return [p[0], hex(p[1])]; });
    return function (v) {
      if (v <= s[0][0]) return s[0][1];
      for (var i = 1; i < s.length; i++) if (v <= s[i][0]) return mistura(s[i - 1][1], s[i][1], (v - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
      return s[s.length - 1][1];
    };
  }
  function abas(id, aoEscolher, inicial) {
    var cx = document.getElementById(id); if (!cx) return;
    var bs = cx.querySelectorAll('button');
    function marca(b) { bs.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); }
    bs.forEach(function (b) { b.addEventListener('click', function () { marca(b); aoEscolher(b); }); });
    marca(bs[inicial || 0]); aoEscolher(bs[inicial || 0]);
  }

  /* ---------- 1. Albedo ---------- */
  var ALB = [
    { a: 0.1, ts: 0, ta: 0, sw: 0 },
    { a: 0.3, ts: -3.4, ta: -1.0, sw: 150 },
    { a: 0.4, ts: -7.0, ta: -1.4, sw: 303 },
    { a: 0.5, ts: -9.6, ta: -1.7, sw: 405 }
  ];
  var cena = document.getElementById('albCena'), albEls = {};
  if (cena) {
    var defs = el('defs', {}, cena);
    var gc = el('linearGradient', { id: 'pvCeu', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#dfe8ee' }, gc); el('stop', { offset: 1, 'stop-color': '#f4f6f7' }, gc);
    var mk = el('marker', { id: 'pvSeta', viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0 0L10 5L0 10z', fill: '#f2a01d' }, mk);
    el('rect', { x: 0, y: 0, width: 480, height: 280, fill: 'url(#pvCeu)', rx: 6 }, cena);
    el('circle', { cx: 70, cy: 52, r: 24, fill: '#f6b93b' }, cena);
    // casas dos lados
    el('path', { d: 'M18 214V150h70v64z', fill: '#cfc7b8' }, cena);
    el('path', { d: 'M14 152l39-26 39 26z', fill: '#b9806a' }, cena);
    el('path', { d: 'M392 214V138h76v76z', fill: '#cfc7b8' }, cena);
    el('rect', { x: 404, y: 154, width: 18, height: 18, fill: '#9fb3bf' }, cena);
    el('rect', { x: 438, y: 154, width: 18, height: 18, fill: '#9fb3bf' }, cena);
    // calçadas e rua
    el('rect', { x: 0, y: 214, width: 120, height: 10, fill: '#c9c6bb' }, cena);
    el('rect', { x: 360, y: 214, width: 120, height: 10, fill: '#c9c6bb' }, cena);
    albEls.pav = el('rect', { x: 120, y: 216, width: 240, height: 14, fill: '#3b4246', class: 'pv-pav' }, cena);
    el('rect', { x: 0, y: 230, width: 480, height: 50, fill: '#a89f8f' }, cena);
    el('text', { x: 240, y: 258, 'text-anchor': 'middle', 'font-size': 12, fill: '#fff', 'font-weight': 600 }, cena).textContent = EN ? 'pavement and soil' : 'pavimento e solo';
    // pessoa na calçada
    var p = el('g', { fill: '#36424a' }, cena);
    el('circle', { cx: 380, cy: 170, r: 6 }, p);
    el('path', { d: 'M374 178h12l2 22h-4l-1 14h-6l-1-14h-4z' }, p);
    // raios
    el('line', { x1: 88, y1: 68, x2: 228, y2: 212, stroke: '#f2a01d', 'stroke-width': 12, 'marker-end': 'url(#pvSeta)' }, cena);
    albEls.ref1 = el('line', { x1: 240, y1: 212, x2: 330, y2: 110, stroke: '#f2a01d', 'stroke-width': 2, 'marker-end': 'url(#pvSeta)', class: 'pv-raio' }, cena);
    albEls.ref2 = el('line', { x1: 246, y1: 212, x2: 366, y2: 180, stroke: '#f2a01d', 'stroke-width': 2, 'marker-end': 'url(#pvSeta)', class: 'pv-raio' }, cena);
    // calor no pavimento
    albEls.calor = el('g', { fill: 'none', stroke: '#e0552b', 'stroke-width': 2, 'stroke-linecap': 'round', class: 'pv-raio' }, cena);
    [150, 190, 290, 320].forEach(function (x) { el('path', { d: 'M' + x + ' 208c-6-8 6-12 0-20s6-12 0-20' }, albEls.calor); });
    albEls.txt = el('text', { x: 240, y: 30, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: '#1d2326' }, cena);
    var pavCor = rampa([[0.1, '#3b4246'], [0.5, '#dcd9cf']]);
    abas('albAbas', function (b) {
      var d = ALB[+b.dataset.i];
      albEls.pav.setAttribute('fill', rgb(pavCor(d.a)));
      var w = Math.max(1.5, d.a * 24);
      albEls.ref1.setAttribute('stroke-width', w); albEls.ref2.setAttribute('stroke-width', w * 0.7);
      albEls.ref2.style.opacity = d.a > 0.2 ? 1 : 0.4;
      albEls.calor.style.opacity = 1 - (d.a - 0.1) * 1.8;
      albEls.txt.textContent = EN ? 'Albedo ' + num(d.a) + ': ' + Math.round(d.a * 100) + '% of solar radiation goes back up'
        : 'Albedo ' + num(d.a) + ': ' + Math.round(d.a * 100) + '% da radiação solar volta para cima';
      var ref = d.a === 0.1 ? ' <em class="pv-ref">' + (EN ? 'reference' : 'referência') + '</em>' : '';
      document.getElementById('albTs').innerHTML = sinal(d.ts) + ' °C' + ref;
      document.getElementById('albTa').innerHTML = sinal(d.ta) + ' °C' + ref;
      document.getElementById('albSw').innerHTML = (d.sw ? '+' : '') + d.sw + ' W/m²' + ref;
    }, 3);
  }

  /* ---------- Dados ---------- */
  var D = null, atlas = null, atlasT = null;
  function leAtlas(im) {
    var c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    var cx = c.getContext('2d'); cx.drawImage(im, 0, 0);
    var px = cx.getImageData(0, 0, im.width, im.height).data, v = new Uint8Array(im.width * im.height);
    for (var i = 0; i < v.length; i++) v[i] = px[i * 4];
    return { w: im.width, v: v };
  }
  function b64(s) { var t = atob(s), a = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; }
  Promise.all([
    fetch(BASE + 'dados-envimet.json').then(function (r) { return r.json(); }),
    new Promise(function (ok, erro) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = erro; im.src = BASE + 'energia.webp'; }),
    new Promise(function (ok, erro) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = erro; im.src = BASE + 'temperatura.webp'; })
  ]).then(function (r) {
    atlasT = leAtlas(r[2]);
    D = r[0];
    atlas = leAtlas(r[1]);
    ['alvaro', 'meireles'].forEach(function (b) { D.bairros[b].z = b64(D.bairros[b].alturas); D.bairros[b].s = b64(D.bairros[b].solo); });
    iniciaIso(); iniciaEnergia(); iniciaCurva(); iniciaTemp();
  }).catch(function (e) { console.error('pavimento: dados', e); });

  var NI = 129, NJ = 127;

  /* ---------- 2. Modelo 3D (isométrico) ---------- */
  var iso = { b: 'alvaro', claro: false };
  function iniciaIso() {
    abas('isoBairro', function (b) { iso.b = b.dataset.b; desenhaIso(); });
    abas('isoPav', function (b) { iso.claro = b.dataset.p === '1'; desenhaIso(); });
    window.addEventListener('resize', function () { clearTimeout(iso.t); iso.t = setTimeout(desenhaIso, 150); });
  }
  function desenhaIso() {
    var cv = document.getElementById('isoCanvas'); if (!cv || !D) return;
    var B = D.bairros[iso.b], z = B.z, s = B.s;
    var W = 1040, cw = 3.9, ch = cw * 0.5, hz = 1.55, topo = 150, H = Math.round((NI + NJ) * ch + topo + 24);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var ox = W / 2 - (NI - NJ) * cw / 2, oy = topo;
    function P(i, r, h) { return [ox + (i - r) * cw, oy + (i + r) * ch - h * hz]; }
    function poli(pts, cor) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); g.fillStyle = cor; g.fill(); g.strokeStyle = cor; g.lineWidth = 0.7; g.stroke(); }
    var corPav = iso.claro ? '#f6f4ee' : '#4b5459', corSolo = '#b9b09c';
    // chão (r = linha de cima para baixo: r = 126 - j)
    for (var r = 0; r < NJ; r++) for (var i = 0; i < NI; i++) {
      var k = (NJ - 1 - r) * NI + i;
      if (z[k] > 0) continue;
      poli([P(i, r, 0), P(i + 1, r, 0), P(i + 1, r + 1, 0), P(i, r + 1, 0)], s[k] === 1 ? corPav : corSolo);
    }
    var baixo = hex('#ecc9a4'), alto = hex('#a4502a');
    for (var d = 0; d < NI + NJ - 1; d++) for (r = Math.max(0, d - NI + 1); r <= Math.min(NJ - 1, d); r++) {
      i = d - r; k = (NJ - 1 - r) * NI + i;
      var h = z[k];
      if (h > 0) {
        var c = mistura(baixo, alto, Math.min(1, h / 60));
        poli([P(i, r + 1, 0), P(i + 1, r + 1, 0), P(i + 1, r + 1, h), P(i, r + 1, h)], rgb(c.map(function (x) { return x * 0.86; })));
        poli([P(i + 1, r, 0), P(i + 1, r + 1, 0), P(i + 1, r + 1, h), P(i + 1, r, h)], rgb(c.map(function (x) { return x * 0.72; })));
        poli([P(i, r, h), P(i + 1, r, h), P(i + 1, r + 1, h), P(i, r + 1, h)], rgb(c));
      } else if (s[k] === 2) {
        var q = P(i + 0.5, r + 0.5, 7);
        g.beginPath(); g.ellipse(q[0], q[1], cw * 1.7, cw * 1.2, 0, 0, 7); g.fillStyle = 'rgba(96,142,84,.92)'; g.fill();
      }
    }
    var leg = document.querySelector('.pv-leg .pa'); if (leg) leg.classList.toggle('claro', iso.claro);
    var n = document.getElementById('isoNum');
    if (n) n.innerHTML = '<div><dt>' + (EN ? 'Tallest building' : 'Prédio mais alto') + '</dt><dd>' + Math.round(B.altmax) + ' m</dd></div>' +
      '<div><dt>' + (EN ? 'Built' : 'Construído') + '</dt><dd>' + Math.round(B.pred_frac * 100) + '%</dd></div>' +
      '<div><dt>' + (EN ? 'Paved streets' : 'Ruas pavimentadas') + '</dt><dd>' + Math.round(B.pav_frac * 100) + '%</dd></div>';
  }

  /* ---------- 3. Mapas de energia ---------- */
  var en = { m: 'dq', h: 6, timer: null };
  var rampaQ = rampa([[-80, '#d6e2ea'], [0, '#f7f3ea'], [250, '#f9c79f'], [550, '#f26b1d'], [900, '#6e270b']]);
  var rampaD = rampa([[-380, '#173f63'], [-200, '#3f86bd'], [-60, '#b9d6ea'], [0, '#f7f5f0'], [40, '#f26b1d']]);
  var ESC = { ctl: [-80, 900, rampaQ], ref: [-80, 900, rampaQ], dq: [-380, 40, rampaD] };
  function valor(bi, h, i, j) { // bi: 0 alvaro, 1 meireles; j = linha do ENVI-met (0 = sul)
    var c = atlas.v[(bi * 254 + j) * atlas.w + h * NI + i], dd = atlas.v[(bi * 254 + NJ + j) * atlas.w + h * NI + i];
    if (!c) return null;
    var ctl = (c - 1) * 4 - 80, dq = (dd - 1) * 2 - 410;
    return en.m === 'ctl' ? ctl : en.m === 'ref' ? ctl + dq : dq;
  }
  function iniciaEnergia() {
    abas('enModo', function (b) { en.m = b.dataset.m; desenhaEnergia(); }, 2);
    var rg = document.getElementById('enHora'), play = document.getElementById('enPlay');
    rg.addEventListener('input', function () { en.h = +rg.value; desenhaEnergia(); });
    play.addEventListener('click', function () {
      if (en.timer) { clearInterval(en.timer); en.timer = null; play.classList.remove('tocando'); return; }
      play.classList.add('tocando');
      en.timer = setInterval(function () { en.h = (en.h + 1) % 18; rg.value = en.h; desenhaEnergia(); }, 650);
    });
    [['enMapaA', 'enDicaA', 0], ['enMapaM', 'enDicaM', 1]].forEach(function (a) {
      var cv = document.getElementById(a[0]), dc = document.getElementById(a[1]);
      cv.addEventListener('mousemove', function (e) {
        var r = cv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * NI), y = Math.floor((e.clientY - r.top) / r.height * NJ);
        var v = (i >= 0 && i < NI && y >= 0 && y < NJ) ? valor(a[2], en.h, i, NJ - 1 - y) : null;
        if (v == null) { dc.hidden = true; return; }
        dc.hidden = false; dc.textContent = (en.m === 'dq' ? sinal(v, 0) : num(v, 0)) + ' W/m²';
        dc.style.left = (e.clientX - r.left) + 'px'; dc.style.top = (e.clientY - r.top + cv.offsetTop) + 'px';
      });
      cv.addEventListener('mouseleave', function () { dc.hidden = true; });
    });
    desenhaEnergia();
  }
  function desenhaEnergia() {
    if (!atlas) return;
    var esc = ESC[en.m];
    [['enMapaA', 0], ['enMapaM', 1]].forEach(function (a) {
      var cv = document.getElementById(a[0]), g = cv.getContext('2d'), im = g.createImageData(NI, NJ);
      for (var y = 0; y < NJ; y++) for (var i = 0; i < NI; i++) {
        var v = valor(a[1], en.h, i, NJ - 1 - y), o = (y * NI + i) * 4;
        var c = v == null ? [54, 66, 74] : esc[2](v);
        im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    });
    var h = D.horas[en.h];
    document.getElementById('enHoraTxt').textContent = (h < 10 ? '0' : '') + h + ':00';
    var e = document.getElementById('enEscala'), pts = [];
    for (var t = 0; t <= 10; t++) pts.push(rgb(esc[2](esc[0] + (esc[1] - esc[0]) * t / 10)) + ' ' + t * 10 + '%');
    e.style.background = 'linear-gradient(90deg,' + pts.join(',') + ')';
    document.getElementById('enEscalaNum').innerHTML = en.m === 'dq'
      ? '<span>−380</span><span>0</span><span>+40</span>' : '<span>−80</span><span>400</span><span>900</span>';
    document.getElementById('enEscalaTit').textContent = en.m === 'dq'
      ? (EN ? 'Reflective minus ordinary asphalt (W/m²). Blue: less energy.' : 'Refletivo menos asfalto comum (W/m²). Azul: menos energia.')
      : (EN ? 'Sensible heat + ground flux (W/m²)' : 'Calor sensível + fluxo para o solo (W/m²)');
    lampadas();
    marcaCurva();
  }
  function lampadas() {
    var cx = document.getElementById('enLamp'); if (!cx) return;
    var dq = D.bairros.alvaro.media_pav.dq[en.h], n = Math.round(-dq / 10);
    if (n < 1) {
      cx.innerHTML = '<p>' + (EN ? 'At this hour the streets lose almost nothing (Álvaro Weyne).' : 'Nesta hora, as ruas quase não perdem energia (Álvaro Weyne).') + '</p>';
      return;
    }
    var ic = '<svg viewBox="0 0 13 17" aria-hidden="true"><circle cx="6.5" cy="6" r="5" fill="#f6b93b"/><rect x="4" y="11" width="5" height="4" rx="1" fill="#8fa3ae"/></svg>';
    cx.innerHTML = '<p>' + (EN ? 'Less energy on each m² of street (Álvaro Weyne): about ' : 'A menos sobre cada m² de rua (Álvaro Weyne): cerca de ') +
      '<b>' + n + '</b> ' + (EN ? (n === 1 ? '10 W LED bulb' : '10 W LED bulbs') : (n === 1 ? 'lâmpada LED de 10 W' : 'lâmpadas LED de 10 W')) + '</p>' +
      '<div class="pv-lamp-ic">' + new Array(n + 1).join(ic) + '</div>';
  }

  /* ---------- 4. Curva da redução média ---------- */
  var cv4 = {};
  function iniciaCurva() {
    var sv = document.getElementById('enCurva'); if (!sv) return;
    var L = 56, R = 620, T = 20, Bt = 262, y0 = 15, y1 = -140;
    function X(k) { return L + (R - L) * k / 17; }
    function Y(v) { return T + (Bt - T) * (y0 - v) / (y0 - y1); }
    for (var v = 0; v >= -140; v -= 20) {
      el('line', { x1: L, x2: R, y1: Y(v), y2: Y(v), class: v === 0 ? 'zero' : 'gr' }, sv);
      el('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end', class: 'ax' }, sv).textContent = v === 0 ? '0' : '−' + Math.abs(v);
    }
    D.horas.forEach(function (h, k) { if (h % 3 === 2 || h === 5) el('text', { x: X(k), y: Bt + 18, 'text-anchor': 'middle', class: 'ax' }, sv).textContent = h + 'h'; });
    el('text', { x: 14, y: (T + Bt) / 2, transform: 'rotate(-90 14 ' + (T + Bt) / 2 + ')', 'text-anchor': 'middle', class: 'ax' }, sv).textContent = 'W/m²';
    [['alvaro', 'a'], ['meireles', 'm']].forEach(function (p) {
      var dq = D.bairros[p[0]].media.dq, d = dq.map(function (v, k) { return X(k) + ' ' + Y(v); }).join(' L');
      el('path', { d: 'M' + X(0) + ' ' + Y(0) + ' L' + d + ' L' + X(17) + ' ' + Y(0) + 'Z', class: 'area-' + p[1] }, sv);
      el('path', { d: 'M' + d, class: 'ln-' + p[1] }, sv);
    });
    var A = D.bairros.alvaro.media.dq, M = D.bairros.meireles.media.dq;
    el('text', { x: X(6) + 10, y: Y(A[6]) + 4, class: 'rot', fill: '#f26b1d' }, sv).textContent = num(A[6], 0).replace('-', '−');
    el('text', { x: X(6), y: Y(M[6]) - 14, 'text-anchor': 'middle', class: 'rot', fill: '#36424a' }, sv).textContent = num(M[6], 0).replace('-', '−');
    cv4.cur = el('line', { y1: T, y2: Bt, class: 'cur' }, sv); cv4.X = X;
    marcaCurva();
  }
  function marcaCurva() { if (cv4.cur) { var x = cv4.X(en.h); cv4.cur.setAttribute('x1', x); cv4.cur.setAttribute('x2', x); } }

  /* ---------- 5. Temperaturas (Álvaro Weyne) ---------- */
  var tp = { v: 'ts', m: 'dif', h: 7, timer: null };
  var rampaT = rampa([[22, '#e7eef2'], [30, '#f7f3ea'], [38, '#f9c79f'], [46, '#f26b1d'], [56, '#6e270b']]);
  var rampaTa = rampa([[26, '#e7eef2'], [30, '#f7f3ea'], [34, '#f9c79f'], [37, '#f26b1d'], [40, '#6e270b']]);
  var rampaDT = rampa([[-10, '#173f63'], [-5, '#3f86bd'], [-1.5, '#b9d6ea'], [0, '#f7f5f0'], [1.5, '#f26b1d']]);
  var rampaDTa = rampa([[-2, '#173f63'], [-1, '#3f86bd'], [-0.3, '#b9d6ea'], [0, '#f7f5f0'], [0.3, '#f26b1d']]);
  function escT() {
    if (tp.m === 'dif') return tp.v === 'ts' ? [-10, 1.5, rampaDT] : [-2, 0.3, rampaDTa];
    return tp.v === 'ts' ? [22, 56, rampaT] : [26, 40, rampaTa];
  }
  function valT(h, i, j) {
    var c = D.temp.cod[tp.v], lin = tp.v === 'ts' ? 0 : 2;
    var a = atlasT.v[(lin * NJ + j) * atlasT.w + h * NI + i], b = atlasT.v[((lin + 1) * NJ + j) * atlasT.w + h * NI + i];
    if (!a) return null;
    var ta = (a - 1) * c[1] + c[0], tb = (b - 1) * c[1] + c[0];
    return tp.m === 'asf' ? ta : tp.m === 'ref' ? tb : tb - ta;
  }
  var tpc = {};
  function iniciaTemp() {
    if (!document.getElementById('tpMapa') || !D.temp) return;
    abas('tpVar', function (b) { tp.v = b.dataset.v; curvaTemp(); desenhaTemp(); });
    abas('tpModo', function (b) { tp.m = b.dataset.m; desenhaTemp(); }, 2);
    var rg = document.getElementById('tpHora'), play = document.getElementById('tpPlay');
    rg.addEventListener('input', function () { tp.h = +rg.value; desenhaTemp(); });
    play.addEventListener('click', function () {
      if (tp.timer) { clearInterval(tp.timer); tp.timer = null; play.classList.remove('tocando'); return; }
      play.classList.add('tocando');
      tp.timer = setInterval(function () { tp.h = (tp.h + 1) % 18; rg.value = tp.h; desenhaTemp(); }, 650);
    });
    var cv = document.getElementById('tpMapa'), dc = document.getElementById('tpDica');
    cv.addEventListener('mousemove', function (e) {
      var r = cv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * NI), y = Math.floor((e.clientY - r.top) / r.height * NJ);
      var v = (i >= 0 && i < NI && y >= 0 && y < NJ) ? valT(tp.h, i, NJ - 1 - y) : null;
      if (v == null) { dc.hidden = true; return; }
      dc.hidden = false; dc.textContent = (tp.m === 'dif' ? sinal(v) : num(v)) + ' °C';
      dc.style.left = (e.clientX - r.left) + 'px'; dc.style.top = (e.clientY - r.top + cv.offsetTop) + 'px';
    });
    cv.addEventListener('mouseleave', function () { dc.hidden = true; });
    curvaTemp(); desenhaTemp();
  }
  function desenhaTemp() {
    var esc = escT(), cv = document.getElementById('tpMapa'), g = cv.getContext('2d'), im = g.createImageData(NI, NJ);
    for (var y = 0; y < NJ; y++) for (var i = 0; i < NI; i++) {
      var v = valT(tp.h, i, NJ - 1 - y), o = (y * NI + i) * 4, c = v == null ? [54, 66, 74] : esc[2](v);
      im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    var h = D.horas[tp.h];
    document.getElementById('tpHoraTxt').textContent = (h < 10 ? '0' : '') + h + ':00';
    var pts = [];
    for (var t = 0; t <= 10; t++) pts.push(rgb(esc[2](esc[0] + (esc[1] - esc[0]) * t / 10)) + ' ' + t * 10 + '%');
    document.getElementById('tpEscala').style.background = 'linear-gradient(90deg,' + pts.join(',') + ')';
    var f = function (v) { return (tp.m === 'dif' ? sinal(v) : num(v, 0)); };
    document.getElementById('tpEscalaNum').innerHTML = '<span>' + f(esc[0]) + '</span><span>' + (tp.m === 'dif' ? '0' : f((esc[0] + esc[1]) / 2)) + '</span><span>' + f(esc[1]) + ' °C</span>';
    document.getElementById('tpEscalaTit').textContent = tp.m === 'dif'
      ? (EN ? 'Reflective minus ordinary asphalt. Blue: cooler.' : 'Refletivo menos asfalto comum. Azul: mais frio.')
      : (tp.v === 'ts' ? (EN ? 'Surface temperature' : 'Temperatura da superfície') : (EN ? 'Air temperature at 1.4 m' : 'Temperatura do ar a 1,4 m'));
    if (tpc.cur) { var x = tpc.X(tp.h); tpc.cur.setAttribute('x1', x); tpc.cur.setAttribute('x2', x); }
  }
  function curvaTemp() {
    var sv = document.getElementById('tpCurva'); sv.innerHTML = '';
    var s = tp.v === 'ts' ? D.temp.ts_pav : D.temp.tar_med;
    document.getElementById('tpCurvaTit').textContent = tp.v === 'ts'
      ? (EN ? 'Mean surface temperature of the streets (°C)' : 'Superfície média das ruas ao longo do dia (°C)')
      : (EN ? 'Mean air temperature of the area at 1.4 m (°C)' : 'Ar a 1,4 m, média do recorte, ao longo do dia (°C)');
    var lo = tp.v === 'ts' ? 20 : 26, hi = tp.v === 'ts' ? 52 : 38;
    var L = 26, R = 296, T = 8, B = 112;
    var X = function (k) { return L + (R - L) * k / 17; }, Y = function (v) { return T + (B - T) * (hi - v) / (hi - lo); };
    for (var v = lo; v <= hi; v += (tp.v === 'ts' ? 8 : 4)) {
      el('line', { x1: L, x2: R, y1: Y(v), y2: Y(v), class: 'gr' }, sv);
      el('text', { x: L - 4, y: Y(v) + 3, 'text-anchor': 'end', class: 'ax' }, sv).textContent = v;
    }
    D.horas.forEach(function (h, k) { if (h % 6 === 5 || h === 22) el('text', { x: X(k), y: B + 14, 'text-anchor': 'middle', class: 'ax' }, sv).textContent = h + 'h'; });
    el('path', { d: 'M' + s.asf.map(function (v, k) { return X(k) + ' ' + Y(v); }).join(' L'), class: 'ln-m' }, sv);
    el('path', { d: 'M' + s.ref.map(function (v, k) { return X(k) + ' ' + Y(v); }).join(' L'), class: 'ln-a' }, sv);
    tpc.cur = el('line', { y1: T, y2: B, class: 'cur' }, sv); tpc.X = X;
  }
})();
