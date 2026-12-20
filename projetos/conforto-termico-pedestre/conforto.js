/* Projeto 8: conforto térmico de quem anda na rua (ENVI-met + BioMet, Álvaro Weyne).
   Dados: dados-conforto.json (médias horárias) + conforto.webp (mapas de Tmrt e UTCI hora a hora). Gerados por _scripts/conforto_dados.py. */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';
  var BASE = EN ? '../../../projetos/conforto-termico-pedestre/' : '';
  var NS = 'http://www.w3.org/2000/svg', NI = 129, NJ = 127;
  function num(v, d) { var s = v.toFixed(d == null ? 1 : d); return EN ? s : s.replace('.', ','); }
  function sinal(v, d) { return (v > 0.049 ? '+' : v < -0.049 ? '−' : '') + num(Math.abs(v), d); }
  function el(tag, at, pai) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (pai) pai.appendChild(e); return e; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mistura(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgb(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
  function rampa(stops) {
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
  function relogio(h) { return (h < 10 ? '0' : '') + h + ':00'; }
  function tocador(rg, play, estado, desenha) {
    rg.addEventListener('input', function () { estado.h = +rg.value; desenha(); });
    play.addEventListener('click', function () {
      if (estado.timer) { clearInterval(estado.timer); estado.timer = null; play.classList.remove('tocando'); return; }
      play.classList.add('tocando');
      estado.timer = setInterval(function () { estado.h = (estado.h + 1) % 18; rg.value = estado.h; desenha(); }, 700);
    });
  }

  /* Faixas do UTCI: escala original e zona neutra local de Fortaleza (Petalas, 2015) */
  var GLOBAL = [
    [9, 26, EN ? 'no thermal stress' : 'sem estresse térmico', '#dfeaf0'],
    [26, 32, EN ? 'moderate heat stress' : 'calor moderado', '#fbe3cf'],
    [32, 38, EN ? 'strong heat stress' : 'calor forte', '#f9c79f'],
    [38, 46, EN ? 'very strong heat stress' : 'calor muito forte', '#f49a62'],
    [46, 99, EN ? 'extreme heat stress' : 'calor extremo', '#d9581c']
  ];
  var LOCAL = [
    [9, 27.4, EN ? 'discomfort from cold' : 'desconforto pelo frio', '#dfeaf0'],
    [27.4, 31.1, EN ? 'comfort' : 'conforto', '#e9f0e2'],
    [31.1, 35.5, EN ? 'discomfort from heat' : 'desconforto pelo calor', '#f9c79f'],
    [35.5, 99, EN ? 'heat discomfort for most people' : 'desconforto pelo calor para a maioria', '#f49a62']
  ];
  function faixa(v, esc) { for (var i = 0; i < esc.length; i++) if (v < esc[i][1]) return esc[i]; return esc[esc.length - 1]; }

  var D = null, atlas = null;
  function leAtlas(im) {
    var c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    var cx = c.getContext('2d'); cx.drawImage(im, 0, 0);
    var px = cx.getImageData(0, 0, im.width, im.height).data, v = new Uint8Array(im.width * im.height);
    for (var i = 0; i < v.length; i++) v[i] = px[i * 4];
    return { w: im.width, v: v };
  }
  Promise.all([
    fetch(BASE + 'dados-conforto.json').then(function (r) { return r.json(); }),
    new Promise(function (ok, erro) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = erro; im.src = BASE + 'conforto.webp'; })
  ]).then(function (r) {
    D = r[0]; atlas = leAtlas(r[1]);
    iniciaCorte(); iniciaMapas(); iniciaRegua();
  }).catch(function (e) { console.error('conforto: dados', e); });

  /* ---------- 1. O sol de cima e o sol de baixo ---------- */
  var cc = { m: 'asf', b: 'alvaro', h: 7, timer: null }, ce = {};
  function iniciaCorte() {
    var sv = document.getElementById('ccCena'); if (!sv) return;
    var defs = el('defs', {}, sv);
    var gc = el('linearGradient', { id: 'ccCeu', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    ce.c1 = el('stop', { offset: 0, 'stop-color': '#dfe8ee' }, gc); ce.c2 = el('stop', { offset: 1, 'stop-color': '#f4f6f7' }, gc);
    var mk = el('marker', { id: 'ccSetaS', viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 3.2, markerHeight: 3.2, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0 0L10 5L0 10z', fill: '#f2a01d' }, mk);
    el('rect', { x: 0, y: 0, width: 480, height: 300, fill: 'url(#ccCeu)', rx: 6 }, sv);
    ce.sol = el('circle', { r: 20, fill: '#f6b93b' }, sv);
    // Álvaro Weyne: casas baixas e coladas
    ce.casas = el('g', {}, sv);
    el('path', { d: 'M0 226V140h96v86z', fill: '#cfc7b8' }, ce.casas);
    el('path', { d: 'M-4 142l52-30 52 30z', fill: '#b9806a' }, ce.casas);
    el('rect', { x: 30, y: 168, width: 20, height: 22, fill: '#9fb3bf' }, ce.casas);
    el('path', { d: 'M384 226V150h96v76z', fill: '#d6cfc1' }, ce.casas);
    el('rect', { x: 404, y: 172, width: 20, height: 20, fill: '#9fb3bf' }, ce.casas);
    // Meireles: torres
    ce.torres = el('g', {}, sv);
    el('rect', { x: 0, y: 40, width: 84, height: 186, fill: '#cfc7b8' }, ce.torres);
    el('rect', { x: 396, y: 70, width: 84, height: 156, fill: '#d6cfc1' }, ce.torres);
    for (var yy = 56; yy < 220; yy += 20) {
      el('rect', { x: 12, y: yy, width: 60, height: 8, fill: '#9fb3bf' }, ce.torres);
      if (yy > 80) el('rect', { x: 408, y: yy, width: 60, height: 8, fill: '#9fb3bf' }, ce.torres);
    }
    el('rect', { x: 0, y: 226, width: 110, height: 8, fill: '#c9c6bb' }, sv);
    el('rect', { x: 370, y: 226, width: 110, height: 8, fill: '#c9c6bb' }, sv);
    ce.pav = el('rect', { x: 110, y: 228, width: 260, height: 12, fill: '#3b4246', class: 'cc-pav' }, sv);
    el('rect', { x: 0, y: 240, width: 480, height: 60, fill: '#a89f8f' }, sv);
    ce.direto = el('line', { stroke: '#f2a01d', 'stroke-width': 9, 'marker-end': 'url(#ccSetaS)', class: 'cc-raio' }, sv);
    ce.lw = el('g', { fill: 'none', stroke: '#d9581c', 'stroke-linecap': 'round', class: 'cc-raio' }, sv);
    [150, 196, 282, 330].forEach(function (x) { el('path', { d: 'M' + x + ' 222c-7-9 7-13 0-22s7-13 0-22s7-13 0-22' }, ce.lw); });
    ce.ref = el('g', { stroke: '#f2a01d', 'marker-end': 'url(#ccSetaS)', class: 'cc-raio' }, sv);
    el('line', { x1: 206, y1: 224, x2: 236, y2: 182 }, ce.ref);
    el('line', { x1: 290, y1: 224, x2: 262, y2: 184 }, ce.ref);
    // pedestre no meio da rua
    var p = el('g', { fill: '#36424a' }, sv);
    el('circle', { cx: 249, cy: 152, r: 8 }, p);
    el('path', { d: 'M240 163h18l3 30h-5l-1 33h-6l-1-20l-1 20h-6l-1-33h-5z' }, p);
    var lg = el('g', { class: 'cc-rot' }, sv);
    el('path', { d: 'M28 274c-4-5 4-7 0-12', fill: 'none', stroke: '#fff', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, lg);
    ce.rotLw = el('text', { x: 40, y: 273, fill: '#fff' }, lg);
    el('line', { x1: 262, y1: 276, x2: 270, y2: 262, stroke: '#fff', 'stroke-width': 2.5 }, lg);
    ce.rotRef = el('text', { x: 280, y: 273, fill: '#fff' }, lg);
    abas('ccBairro', function (b) { cc.b = b.dataset.b; desenhaCorte(); });
    abas('ccPav', function (b) { cc.m = b.dataset.m; desenhaCorte(); });
    tocador(document.getElementById('ccHora'), document.getElementById('ccPlay'), cc, desenhaCorte);
    desenhaCorte();
  }
  function desenhaCorte() {
    var Bd = D.bairros[cc.b], m = cc.m, k = cc.h, h = D.horas[k];
    var sw = Bd.swr.pav[m][k], lw = Bd.lw[m][k], soma = sw + lw;
    ce.casas.style.display = cc.b === 'alvaro' ? '' : 'none';
    ce.torres.style.display = cc.b === 'alvaro' ? 'none' : '';
    var t = (h - 5.5) / 12, dia = t > 0 && t < 1;
    var sx = 40 + 400 * Math.max(0, Math.min(1, t)), sy = 250 - 210 * Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
    ce.sol.setAttribute('cx', sx); ce.sol.setAttribute('cy', sy); ce.sol.style.opacity = dia && sy < 200 ? 1 : 0;
    ce.c1.setAttribute('stop-color', dia ? '#dfe8ee' : '#9fb0bb'); ce.c2.setAttribute('stop-color', dia ? '#f4f6f7' : '#c9d2d8');
    var dx = 249 - sx, dy = 150 - sy, L = Math.sqrt(dx * dx + dy * dy) || 1;
    ce.direto.setAttribute('x1', sx + dx / L * 26); ce.direto.setAttribute('y1', sy + dy / L * 26);
    ce.direto.setAttribute('x2', 249 - dx / L * 18); ce.direto.setAttribute('y2', 150 - dy / L * 18);
    ce.direto.style.opacity = dia && sy < 200 && sw > 5 ? 1 : 0;
    ce.pav.setAttribute('fill', m === 'ref' ? '#e4e1d8' : '#3b4246');
    ce.ref.setAttribute('stroke-width', Math.max(0.01, sw / 46)); ce.ref.style.opacity = sw > 3 ? 1 : 0;
    ce.lw.setAttribute('stroke-width', Math.max(1, (lw - 360) / 22));
    ce.rotRef.textContent = (EN ? 'solar reflected: ' : 'sol refletido: ') + Math.round(sw) + ' W/m²';
    ce.rotLw.textContent = (EN ? 'heat emitted: ' : 'calor emitido: ') + Math.round(lw) + ' W/m²';
    document.getElementById('ccHoraTxt').textContent = relogio(h);
    var o = m === 'asf' ? 'ref' : 'asf';
    var tm = Bd.tmrt.pav[m][k], ut = Bd.utci.pav[m][k];
    var dTm = tm - Bd.tmrt.pav[o][k], dUt = ut - Bd.utci.pav[o][k], dSo = soma - (Bd.swr.pav[o][k] + Bd.lw[o][k]);
    var cmp = m === 'ref' ? (EN ? ' vs. asphalt' : ' que no asfalto') : (EN ? ' vs. reflective' : ' que no refletivo');
    function dif(v, u, d) { return '<em class="cc-dif">' + sinal(v, d) + ' ' + u + cmp + '</em>'; }
    document.getElementById('ccSobe').innerHTML = Math.round(soma) + ' W/m²' + dif(dSo, 'W/m²', 0);
    document.getElementById('ccTmrt').innerHTML = num(tm) + ' °C' + dif(dTm, '°C');
    var f = faixa(ut, GLOBAL);
    document.getElementById('ccUtci').innerHTML = num(ut) + ' °C' + dif(dUt, '°C');
    var ch = document.getElementById('ccUtciCat'); ch.textContent = f[2]; ch.style.background = f[3];
  }

  /* ---------- 2. Mapas de Tmrt e UTCI (dois bairros) ---------- */
  var mp = { v: 'tmrt', m: 'dif', h: 7, timer: null }, mpc = [];
  var BAIRROS = [['alvaro', 'A'], ['meireles', 'M']];
  var R = {
    tmrt: rampa([[20, '#e7eef2'], [35, '#f7f3ea'], [50, '#f9c79f'], [65, '#f26b1d'], [80, '#6e270b']]),
    utci: rampa([[24, '#e7eef2'], [29, '#f7f3ea'], [36, '#f9c79f'], [43, '#f26b1d'], [50, '#6e270b']]),
    dtmrt: rampa([[-1, '#3f86bd'], [0, '#f7f5f0'], [3, '#f9c79f'], [8, '#f26b1d'], [14, '#6e270b']]),
    dutci: rampa([[-1.5, '#3f86bd'], [0, '#f7f5f0'], [0.6, '#f9c79f'], [1.6, '#f26b1d'], [3, '#6e270b']])
  };
  function escM() {
    if (mp.m === 'dif') return mp.v === 'tmrt' ? [-1, 14, R.dtmrt] : [-1.5, 3, R.dutci];
    return mp.v === 'tmrt' ? [20, 80, R.tmrt] : [24, 50, R.utci];
  }
  function valM(bi, h, i, j) {
    var c = D.cod[mp.v], lin = bi * 4 + (mp.v === 'tmrt' ? 0 : 2);
    var a = atlas.v[(lin * NJ + j) * atlas.w + h * NI + i], b = atlas.v[((lin + 1) * NJ + j) * atlas.w + h * NI + i];
    if (!a) return null;
    var va = (a - 1) * c[1] + c[0], vb = (b - 1) * c[1] + c[0];
    return mp.m === 'asf' ? va : mp.m === 'ref' ? vb : vb - va;
  }
  function iniciaMapas() {
    if (!document.getElementById('mpMapaA')) return;
    abas('mpVar', function (b) { mp.v = b.dataset.v; curvasM(); desenhaM(); });
    abas('mpModo', function (b) { mp.m = b.dataset.m; desenhaM(); }, 2);
    tocador(document.getElementById('mpHora'), document.getElementById('mpPlay'), mp, desenhaM);
    BAIRROS.forEach(function (bb, bi) {
      var cv = document.getElementById('mpMapa' + bb[1]), dc = document.getElementById('mpDica' + bb[1]);
      cv.addEventListener('mousemove', function (e) {
        var r = cv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * NI), y = Math.floor((e.clientY - r.top) / r.height * NJ);
        var v = (i >= 0 && i < NI && y >= 0 && y < NJ) ? valM(bi, mp.h, i, NJ - 1 - y) : null;
        if (v == null) { dc.hidden = true; return; }
        dc.hidden = false; dc.textContent = (mp.m === 'dif' ? sinal(v) : num(v)) + ' °C';
        dc.style.left = (e.clientX - r.left) + 'px'; dc.style.top = (e.clientY - r.top + cv.offsetTop) + 'px';
      });
      cv.addEventListener('mouseleave', function () { dc.hidden = true; });
    });
    curvasM(); desenhaM();
  }
  function desenhaM() {
    var esc = escM(), k = mp.h;
    BAIRROS.forEach(function (bb, bi) {
      var cv = document.getElementById('mpMapa' + bb[1]), g = cv.getContext('2d'), im = g.createImageData(NI, NJ);
      for (var y = 0; y < NJ; y++) for (var i = 0; i < NI; i++) {
        var v = valM(bi, k, i, NJ - 1 - y), o = (y * NI + i) * 4, c = v == null ? [54, 66, 74] : esc[2](v);
        im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      var s = D.bairros[bb[0]][mp.v].pav;
      document.getElementById('mpRes' + bb[1]).innerHTML = (EN ? 'Streets: ' : 'Ruas: ') + '<b>' + num(s.asf[k]) + '</b> → <b>' + num(s.ref[k]) + ' °C</b> (' + sinal(s.ref[k] - s.asf[k]) + ')';
      var c4 = mpc[bi]; if (c4) { var x = c4.X(k); c4.cur.setAttribute('x1', x); c4.cur.setAttribute('x2', x); }
    });
    document.getElementById('mpHoraTxt').textContent = relogio(D.horas[k]);
    var pts = [];
    for (var t = 0; t <= 10; t++) pts.push(rgb(esc[2](esc[0] + (esc[1] - esc[0]) * t / 10)) + ' ' + t * 10 + '%');
    document.getElementById('mpEscala').style.background = 'linear-gradient(90deg,' + pts.join(',') + ')';
    var f = function (v) { return mp.m === 'dif' ? sinal(v) : num(v, 0); };
    document.getElementById('mpEscalaNum').innerHTML = '<span>' + f(esc[0]) + '</span><span>' + (mp.m === 'dif' ? '0' : f((esc[0] + esc[1]) / 2)) + '</span><span>' + f(esc[1]) + ' °C</span>';
    document.getElementById('mpEscalaTit').textContent = mp.m === 'dif'
      ? (EN ? 'Reflective minus ordinary asphalt. Orange: hotter for people.' : 'Refletivo menos asfalto comum. Laranja: mais calor para quem passa.')
      : (mp.v === 'tmrt' ? (EN ? 'Mean radiant temperature at 1.4 m' : 'Temperatura radiante média a 1,4 m') : (EN ? 'UTCI at 1.4 m' : 'UTCI a 1,4 m'));
  }
  function curvasM() {
    var tm = mp.v === 'tmrt', lo = tm ? 20 : 24, hi = tm ? 80 : 48, passo = tm ? 20 : 8;
    BAIRROS.forEach(function (bb, bi) {
      var sv = document.getElementById('mpCurva' + bb[1]); sv.innerHTML = '';
      var s = D.bairros[bb[0]][mp.v].pav;
      var L = 26, Rr = 296, T = 8, B = 92;
      var X = function (k) { return L + (Rr - L) * k / 17; }, Y = function (v) { return T + (B - T) * (hi - v) / (hi - lo); };
      for (var v = lo; v <= hi; v += passo) {
        el('line', { x1: L, x2: Rr, y1: Y(v), y2: Y(v), class: 'gr' }, sv);
        el('text', { x: L - 4, y: Y(v) + 3, 'text-anchor': 'end', class: 'ax' }, sv).textContent = v;
      }
      D.horas.forEach(function (h, k) { if (h % 6 === 5 || h === 22) el('text', { x: X(k), y: B + 14, 'text-anchor': 'middle', class: 'ax' }, sv).textContent = h + 'h'; });
      el('path', { d: 'M' + s.asf.map(function (v, k) { return X(k) + ' ' + Y(v); }).join(' L'), class: 'ln-m' }, sv);
      el('path', { d: 'M' + s.ref.map(function (v, k) { return X(k) + ' ' + Y(v); }).join(' L'), class: 'ln-a' }, sv);
      mpc[bi] = { cur: el('line', { y1: T, y2: B, class: 'cur' }, sv), X: X };
    });
  }

  /* ---------- 3. Qual régua usar ---------- */
  var rg = { esc: 'global', b: 'alvaro' };
  function iniciaRegua() {
    if (!document.getElementById('rgCurva')) return;
    abas('rgBairro', function (b) { rg.b = b.dataset.b; desenhaRegua(); });
    abas('rgEscala', function (b) { rg.esc = b.dataset.e; desenhaRegua(); });
  }
  function desenhaRegua() {
    var sv = document.getElementById('rgCurva'); sv.innerHTML = '';
    var esc = rg.esc === 'global' ? GLOBAL : LOCAL;
    var L = 56, Rr = 620, T = 16, B = 262, lo = 22, hi = 50;
    var X = function (k) { return L + (Rr - L) * k / 17; }, Y = function (v) { return T + (B - T) * (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo); };
    esc.forEach(function (f) {
      var y0 = Y(f[1]), y1 = Y(f[0]); if (y1 - y0 < 1) return;
      el('rect', { x: L, y: y0, width: Rr - L, height: y1 - y0, fill: f[3], opacity: 0.75 }, sv);
      el('text', { x: Rr - 8, y: y0 + 15, 'text-anchor': 'end', class: 'rg-faixa' }, sv).textContent = f[2];
    });
    for (var v = 24; v <= 48; v += 4) {
      el('line', { x1: L, x2: L - 5, y1: Y(v), y2: Y(v), class: 'ax-tick' }, sv);
      el('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end', class: 'ax' }, sv).textContent = v;
    }
    D.horas.forEach(function (h, k) { if (h % 3 === 2 || h === 5) el('text', { x: X(k), y: B + 18, 'text-anchor': 'middle', class: 'ax' }, sv).textContent = h + 'h'; });
    el('text', { x: 14, y: (T + B) / 2, transform: 'rotate(-90 14 ' + (T + B) / 2 + ')', 'text-anchor': 'middle', class: 'ax' }, sv).textContent = 'UTCI (°C)';
    var s = D.bairros[rg.b].utci.area;
    el('path', { d: 'M' + s.asf.map(function (v, k) { return X(k) + ' ' + Y(v); }).join(' L'), class: 'ln-m' }, sv);
    el('path', { d: 'M' + s.ref.map(function (v, k) { return X(k) + ' ' + Y(v); }).join(' L'), class: 'ln-a' }, sv);
    var cont = esc.map(function () { return 0; });
    s.asf.forEach(function (v) { for (var i = 0; i < esc.length; i++) if (v < esc[i][1]) { cont[i]++; break; } });
    var cx = document.getElementById('rgResumo'); cx.innerHTML = '';
    esc.forEach(function (f, i) {
      if (!cont[i]) return;
      var d = document.createElement('div'); d.style.borderColor = f[3];
      d.innerHTML = '<strong>' + cont[i] + ' h</strong><span></span>';
      d.querySelector('span').textContent = f[2];
      cx.appendChild(d);
    });
  }
})();
