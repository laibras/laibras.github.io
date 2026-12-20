/* Projeto 5: zonas climáticas locais (LCZ4r) em Fortaleza.
   Um só script para as páginas PT e EN (o idioma vem de <html lang>).
   Dados: dados-lcz.json e quadros.webp, gerados por _scripts/lcz4r_pagina.R */
(function () {
  'use strict';
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var BASE = new URL('.', document.currentScript.src).href;
  var NS = 'http://www.w3.org/2000/svg';

  function fmt(v, d, sinal) {
    if (d === undefined) d = 1;
    var s = Math.abs(v).toFixed(d);
    if (!EN) s = s.replace('.', ',');
    if (v < 0 && Number(s.replace(',', '.')) !== 0) s = '−' + s;
    else if (sinal && Number(s.replace(',', '.')) !== 0) s = '+' + s;
    return s;
  }
  function el(tag, attrs, pai) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  }
  function $(id) { return document.getElementById(id); }

  /* ---------- Nomes ---------- */
  var NOMES = {
    alvaro: 'Álvaro Weyne', velha: 'Vila Velha', jardim: 'Bom Jardim', coco: EN ? 'Cocó Park' : 'Parque do Cocó',
    pici: 'Pici', paupina: 'Paupina', mondubim: 'Mondubim', messejana: 'Messejana', fatima: 'Fátima', meireles: 'Meireles'
  };

  /* Classes de Stewart & Oke (2012). Faixas = tabela usada pelo LCZ4r. */
  var LCZ = [
    null,
    { c: '1', cor: '#910613', pt: 'Compacta de prédios altos', en: 'Compact high-rise', dpt: 'Prédios de mais de 10 andares, colados, quase sem árvores.', den: 'Towers over 10 storeys, packed together, few or no trees.', svf: [.2, .4], ar: [3, 3], bsf: [40, 60], isf: [40, 60], psf: [0, 10], h: [26, 26] },
    { c: '2', cor: '#D9081C', pt: 'Compacta de prédios médios', en: 'Compact mid-rise', dpt: 'Prédios de 3 a 9 andares, colados, chão quase todo pavimentado.', den: 'Buildings of 3 to 9 storeys, packed together, mostly paved.', svf: [.3, .6], ar: [.75, 2], bsf: [40, 70], isf: [40, 70], psf: [0, 20], h: [10, 25] },
    { c: '3', cor: '#FF0A22', pt: 'Compacta de prédios baixos', en: 'Compact low-rise', dpt: 'Casas e prédios de 1 a 3 andares, colados, ruas estreitas e pouca vegetação.', den: 'Houses and buildings of 1 to 3 storeys, packed together, narrow streets, little vegetation.', svf: [.2, .6], ar: [.75, 1.5], bsf: [40, 70], isf: [40, 70], psf: [0, 30], h: [3, 10] },
    { c: '4', cor: '#C54F1E', pt: 'Aberta de prédios altos', en: 'Open high-rise', dpt: 'Torres altas com espaço entre elas, gramados e árvores.', den: 'Tall towers with open space, lawns and trees between them.', svf: [.5, .7], ar: [.75, 1.25], bsf: [20, 40], isf: [20, 40], psf: [30, 40], h: [26, 26] },
    { c: '5', cor: '#FF6628', pt: 'Aberta de prédios médios', en: 'Open mid-rise', dpt: 'Prédios de 3 a 9 andares espaçados, com áreas verdes.', den: 'Spaced buildings of 3 to 9 storeys with green areas.', svf: [.5, .8], ar: [.3, .75], bsf: [20, 40], isf: [20, 40], psf: [20, 40], h: [10, 25] },
    { c: '6', cor: '#FF985E', pt: 'Aberta de prédios baixos', en: 'Open low-rise', dpt: 'Casas de 1 a 3 andares com quintais, gramados e árvores.', den: 'Houses of 1 to 3 storeys with yards, lawns and trees.', svf: [.6, .9], ar: [.3, .75], bsf: [20, 40], isf: [20, 40], psf: [30, 60], h: [3, 10] },
    { c: '7', cor: '#FDED3F', pt: 'Leve de prédios baixos', en: 'Lightweight low-rise', dpt: 'Construções leves de um andar, muito juntas, chão de terra.', den: 'Dense single-storey lightweight buildings on bare ground.', svf: [.2, .5], ar: [1, 2], bsf: [60, 90], isf: [60, 90], psf: [0, 30], h: [2, 4] },
    { c: '8', cor: '#BBBBBB', pt: 'Grandes construções baixas', en: 'Large low-rise', dpt: 'Galpões, shoppings e armazéns baixos, com muito estacionamento.', den: 'Low warehouses, malls and depots with large parking areas.', svf: [.75, .75], ar: [.1, .3], bsf: [30, 50], isf: [30, 50], psf: [0, 20], h: [3, 10] },
    { c: '9', cor: '#FFCBAB', pt: 'Esparsamente construída', en: 'Sparsely built', dpt: 'Poucas construções pequenas espalhadas em meio à vegetação.', den: 'A few small buildings scattered in natural cover.', svf: [.85, .85], ar: [.1, .25], bsf: [10, 20], isf: [10, 20], psf: [60, 80], h: [3, 10] },
    { c: '10', cor: '#565656', pt: 'Indústria pesada', en: 'Heavy industry', dpt: 'Estruturas industriais, tanques e chaminés, chão pavimentado ou de terra.', den: 'Industrial structures, tanks and stacks on paved or bare ground.', svf: [.6, .9], ar: [.2, .5], bsf: [20, 30], isf: [20, 30], psf: [40, 50], h: [5, 15] },
    { c: 'A', cor: '#006A18', pt: 'Árvores densas', en: 'Dense trees', dpt: 'Mata fechada ou parque arborizado.', den: 'Closed woodland or heavily wooded park.', svf: [.35, .35], ar: [1.5, 1.5], bsf: [9, 9], isf: [0, 10], psf: [90, 100], h: [3, 30] },
    { c: 'B', cor: '#00A926', pt: 'Árvores esparsas', en: 'Scattered trees', dpt: 'Árvores espaçadas sobre vegetação baixa.', den: 'Spaced trees over low plants.', svf: [.5, .8], ar: [.25, .75], bsf: [9, 9], isf: [0, 10], psf: [90, 100], h: [3, 15] },
    { c: 'C', cor: '#628432', pt: 'Arbustos', en: 'Bush, scrub', dpt: 'Arbustos e vegetação lenhosa baixa.', den: 'Open shrubs and short woody plants.', svf: [.7, .9], ar: [.25, 1], bsf: [9, 9], isf: [0, 10], psf: [90, 100], h: [2.9, 2.9] },
    { c: 'D', cor: '#B5DA7F', pt: 'Vegetação rasteira', en: 'Low plants', dpt: 'Gramados, capim e plantações.', den: 'Grassland, herbs and crops.', svf: [.9, .9], ar: [.1, .1], bsf: [9, 9], isf: [0, 10], psf: [90, 100], h: [.9, .9] },
    { c: 'E', cor: '#000000', pt: 'Rocha ou pavimento', en: 'Bare rock or paved', dpt: 'Rocha exposta ou grandes áreas pavimentadas.', den: 'Exposed rock or large paved areas.', svf: [.9, .9], ar: [.1, .1], bsf: [9, 9], isf: [0, 10], psf: [0, 10], h: [.24, .24] },
    { c: 'F', cor: '#FCF7B1', pt: 'Solo exposto ou areia', en: 'Bare soil or sand', dpt: 'Terra ou areia sem cobertura, como dunas e praias.', den: 'Uncovered soil or sand, such as dunes and beaches.', svf: [.9, .9], ar: [.1, .1], bsf: [9, 9], isf: [0, 10], psf: [90, 100], h: [.23, .23] },
    { c: 'G', cor: '#656BFA', pt: 'Água', en: 'Water', dpt: 'Lagoas, rios e mar.', den: 'Lakes, rivers and sea.', svf: [.9, .9], ar: [.1, .1], bsf: [9, 9], isf: [0, 10], psf: [90, 100], h: [0, 0] }
  ];
  function nomeLcz(i) { return EN ? LCZ[i].en : LCZ[i].pt; }

  /* Estado compartilhado: classe em destaque (tipos ↔ mapa) */
  var ouvintes = [];
  var classeSel = 0;
  function selecionaClasse(i) { classeSel = i; ouvintes.forEach(function (f) { f(i); }); }

  /* ===================================================================
     1. Os 17 tipos, desenhados em isometria
     =================================================================== */
  function rnd(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function iso(x, y, z) { return [50 + (x - y) * 9, 46 + (x + y) * 4.5 - z]; }
  function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }

  function cena(i) {
    var R = rnd(i * 977 + 3), it = [], chao = '#d5dbd4';
    function B(x, y, w, d, h, leve) { it.push({ t: 'b', x: x, y: y, w: w, d: d, h: h, leve: leve }); }
    function T(x, y, s, sem) { it.push({ t: 't', x: x, y: y, s: s || 1, sem: sem }); }
    function grade(n, passo, tam, hmin, hvar, ini) {
      for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) B((ini || 0) + a * passo, (ini || 0) + b * passo, tam, tam, hmin + R() * hvar);
    }
    var k, x, y;
    switch (i) {
      case 1: chao = '#b8c0c3'; grade(3, 1.7, 1.35, 30, 12, .15); break;
      case 2: chao = '#b8c0c3'; grade(4, 1.27, 1.08, 11, 7, .07); break;
      case 3: chao = '#c2c7c3'; grade(5, 1, .9, 3.5, 2.5, .05); break;
      case 4: chao = '#cfd9c6'; [[.3, .3], [3.1, .4], [.4, 3.1], [3.2, 3.2]].forEach(function (p) { B(p[0], p[1], 1.5, 1.5, 31 + R() * 10); });
        T(2.4, 1.2); T(1.3, 2.5); T(2.6, 2.6, .8); T(4.3, 2.3, .8); break;
      case 5: chao = '#cfd9c6'; grade(3, 1.75, 1.05, 12, 6, .3); T(1.55, 1.55, .7); T(3.3, 1.6, .7); T(1.6, 3.3, .7); T(3.3, 3.35, .7); break;
      case 6: chao = '#d2dcc8'; grade(3, 1.75, 1.1, 4, 1.5, .25); T(1.6, .8, .8); T(3.4, 2.6, .8); T(.8, 3.4, .8); T(2.6, 4.5, .7); T(4.5, 1.4, .7); break;
      case 7: chao = '#dccdb0'; grade(5, 1, .82, 2.2, .8, .09); it.forEach(function (o) { o.leve = true; }); break;
      case 8: chao = '#b8c0c3'; B(.3, .3, 2.6, 1.9, 6); B(.3, 2.7, 2.1, 2, 5); B(3.2, .4, 1.5, 4.2, 6.5); break;
      case 9: chao = '#d2dcc8'; B(.6, .7, .9, .9, 4); B(3.2, 1.1, .9, .9, 3.5); B(1.6, 3.4, .9, .9, 4);
        T(2.2, .6); T(4.3, 3.2); T(.5, 2.4); T(3.3, 4.4, .8); T(2.6, 2.4, .7); break;
      case 10: chao = '#a8afb1'; B(.3, .3, 2.2, 2.2, 9); B(2.9, .4, 1.8, 1.4, 7); B(.5, 3, 1.6, 1.6, 6);
        B(3.4, 3.1, .3, .3, 26); B(4.1, 3.5, .3, .3, 21); B(2.8, 2.6, .9, .9, 4); break;
      case 11: chao = '#6f8d5f'; for (k = 0; k < 26; k++) T(.35 + R() * 4.3, .35 + R() * 4.3, .95 + R() * .4); break;
      case 12: chao = '#c8d6b2'; [[.9, 1], [3.4, .7], [2.2, 2.4], [.8, 3.6], [4, 3.2], [2.9, 4.4], [1.5, .2]].forEach(function (p) { T(p[0], p[1], .9 + R() * .3); }); break;
      case 13: chao = '#cdd2ad'; for (k = 0; k < 18; k++) T(.3 + R() * 4.4, .3 + R() * 4.4, .45 + R() * .2, true); break;
      case 14: chao = '#c4daa0'; break;
      case 15: chao = '#8b9396'; break;
      case 16: chao = '#ecdcab'; break;
      case 17: chao = '#7fa8d8'; break;
    }
    it.sort(function (a, b) { return (a.x + (a.w || 0) / 2 + a.y + (a.d || 0) / 2) - (b.x + (b.w || 0) / 2 + b.y + (b.d || 0) / 2); });
    return { chao: chao, it: it };
  }

  function desenhaTipo(svg, i) {
    var c = cena(i);
    var A = iso(0, 0, 0), Bp = iso(5, 0, 0), C = iso(5, 5, 0), D = iso(0, 5, 0);
    // laje do terreno
    el('polygon', { points: pts([D, C, [C[0], C[1] + 4], [D[0], D[1] + 4]]), fill: '#9aa6ad' }, svg);
    el('polygon', { points: pts([Bp, C, [C[0], C[1] + 4], [Bp[0], Bp[1] + 4]]), fill: '#7f8c94' }, svg);
    el('polygon', { points: pts([A, Bp, C, D]), fill: c.chao }, svg);
    if (i === 14) for (var g = 0; g < 7; g++) el('line', { x1: iso(.3, g * .7 + .3, 0)[0], y1: iso(.3, g * .7 + .3, 0)[1], x2: iso(4.7, g * .7 + .3, 0)[0], y2: iso(4.7, g * .7 + .3, 0)[1], stroke: '#a9c97f', 'stroke-width': .8 }, svg);
    if (i === 16) { var r = rnd(5); for (g = 0; g < 40; g++) { var p = iso(r() * 5, r() * 5, 0); el('circle', { cx: p[0], cy: p[1], r: .45, fill: '#c9b57a' }, svg); } }
    if (i === 17) for (g = 1; g < 5; g++) { var q1 = iso(.6, g, 0), q2 = iso(2.2, g, 0), q3 = iso(2.8, g - .3, 0), q4 = iso(4.4, g - .3, 0);
      el('path', { d: 'M' + q1 + 'L' + q2 + 'M' + q3 + 'L' + q4, stroke: '#c9dcf2', 'stroke-width': .8, fill: 'none' }, svg); }
    if (i === 15) { el('path', { d: 'M' + iso(0, 2.5, 0) + 'L' + iso(5, 2.5, 0), stroke: '#f4f6f7', 'stroke-width': .7, 'stroke-dasharray': '2 2' }, svg); }
    c.it.forEach(function (o) {
      if (o.t === 'b') {
        var x = o.x, y = o.y, w = o.w, d = o.d, h = o.h;
        var a = iso(x, y, 0), b = iso(x + w, y, 0), cc = iso(x + w, y + d, 0), dd = iso(x, y + d, 0);
        var a2 = iso(x, y, h), b2 = iso(x + w, y, h), c2 = iso(x + w, y + d, h), d2 = iso(x, y + d, h);
        var cores = o.leve ? ['#f3e6c4', '#cdb98b', '#b09c6f'] : ['#eef1f2', '#b7c3c9', '#8e9fa8'];
        el('polygon', { points: pts([dd, cc, c2, d2]), fill: cores[1] }, svg);
        el('polygon', { points: pts([b, cc, c2, b2]), fill: cores[2] }, svg);
        el('polygon', { points: pts([a2, b2, c2, d2]), fill: cores[0] }, svg);
      } else {
        var base = iso(o.x, o.y, 0), alt = o.sem ? 1.5 * o.s : 5 * o.s;
        el('ellipse', { cx: base[0] + 1.2, cy: base[1] + .4, rx: 2.6 * o.s, ry: 1.2 * o.s, fill: 'rgba(40,60,40,.18)' }, svg);
        if (!o.sem) el('line', { x1: base[0], y1: base[1], x2: base[0], y2: base[1] - alt, stroke: '#7a5f45', 'stroke-width': .9 }, svg);
        el('circle', { cx: base[0], cy: base[1] - alt - 1.4 * o.s, r: 2.6 * o.s, fill: i === 11 ? (o.s > 1.15 ? '#2f6b34' : '#3b7d3e') : '#4f9447' }, svg);
      }
    });
  }

  function montaTipos(dados) {
    var caixa = $('lczTipos'), info = $('lczInfo');
    if (!caixa) return;
    caixa.innerHTML = '';
    var area = {};
    dados.areas.forEach(function (a) { area[+a.lcz] = a.area_perc; });
    for (var i = 1; i <= 17; i++) (function (i) {
      var bt = document.createElement('button');
      bt.type = 'button'; bt.className = 'lz-tipo' + (area[i] ? '' : ' ausente'); bt.dataset.c = i;
      var svg = el('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' });
      desenhaTipo(svg, i);
      bt.appendChild(svg);
      var leg = document.createElement('span');
      leg.innerHTML = '<i style="background:' + LCZ[i].cor + '"></i>LCZ ' + LCZ[i].c;
      bt.appendChild(leg);
      bt.setAttribute('aria-label', 'LCZ ' + LCZ[i].c + ': ' + nomeLcz(i));
      bt.addEventListener('click', function () { selecionaClasse(classeSel === i ? 0 : i); });
      bt.addEventListener('mouseenter', function () { mostraInfo(i); });
      bt.addEventListener('focus', function () { mostraInfo(i); });
      caixa.appendChild(bt);
    })(i);
    caixa.addEventListener('mouseleave', function () { mostraInfo(classeSel || 3); });

    function faixa(v, u, d) {
      if (d === undefined) d = 0;
      return v[0] === v[1] ? fmt(v[0], d) + u : fmt(v[0], d) + '–' + fmt(v[1], d) + u;
    }
    function mostraInfo(i) {
      var L = LCZ[i];
      var pct = area[i] ? fmt(area[i], 1) + '%' : (EN ? 'not mapped' : 'não aparece');
      info.innerHTML =
        '<p class="lz-info-cod"><i style="background:' + L.cor + '"></i>LCZ ' + L.c + '</p>' +
        '<h3>' + nomeLcz(i) + '</h3><p>' + (EN ? L.den : L.dpt) + '</p>' +
        '<dl>' +
        '<div><dt>' + (EN ? 'Height of roughness elements' : 'Altura de prédios ou árvores') + '</dt><dd>' + faixa(L.h, ' m', L.h[0] < 1 && L.h[0] > 0 ? 2 : (L.h[0] % 1 ? 1 : 0)) + '</dd></div>' +
        '<div><dt>' + (EN ? 'Sky view factor' : 'Fator de céu visível') + '</dt><dd>' + faixa(L.svf, '', 2) + '</dd></div>' +
        '<div><dt>' + (EN ? 'Aspect ratio (H/W)' : 'Relação altura/largura da rua') + '</dt><dd>' + faixa(L.ar, '', 2) + '</dd></div>' +
        '<div><dt>' + (EN ? 'Building surface fraction' : 'Área coberta por prédios') + '</dt><dd>' + faixa(L.bsf, '%') + '</dd></div>' +
        '<div><dt>' + (EN ? 'Pervious surface fraction' : 'Área permeável') + '</dt><dd>' + faixa(L.psf, '%') + '</dd></div>' +
        '<div class="lz-info-forta"><dt>' + (EN ? 'Share of Fortaleza' : 'Parte de Fortaleza') + '</dt><dd>' + pct + '</dd></div>' +
        '</dl>';
    }
    ouvintes.push(function (i) {
      [].forEach.call(caixa.children, function (b) { b.classList.toggle('on', +b.dataset.c === i); b.setAttribute('aria-pressed', +b.dataset.c === i); });
      caixa.classList.toggle('tem-sel', i > 0);
      if (i) mostraInfo(i);
    });
    mostraInfo(3);
  }

  /* ===================================================================
     Grade (mapa LCZ em UTM, 100 m)
     =================================================================== */
  function decodGrade(g) {
    var v = new Uint8Array(g.ncol * g.nrow), p = 0;
    g.lcz.split(',').forEach(function (s) { var a = s.split(':'), n = +a[0], c = +a[1]; v.fill(c, p, p + n); p += n; });
    return v;
  }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  var RGB = LCZ.map(function (L) { return L ? hex(L.cor) : [255, 255, 255]; });

  /* Marcadores das estações sobre um mapa */
  function estacoes(svg, dados, comValor) {
    var g = el('g', { class: 'lz-est' }, svg), out = {};
    dados.estacoes.forEach(function (e) {
      var gg = el('g', { transform: 'translate(' + e.col.toFixed(1) + ' ' + e.row.toFixed(1) + ')' }, g);
      el('circle', { r: 3.4, class: 'lz-est-pt' }, gg);
      var t = el('text', { x: 5.5, y: 2.6, class: 'lz-est-nome' }, gg);
      t.textContent = NOMES[e.station] || e.station;
      if (e.station === 'meireles' || e.station === 'paupina' || e.station === 'messejana') { t.setAttribute('x', -5.5); t.setAttribute('text-anchor', 'end'); }
      out[e.station] = { g: gg, t: t };
    });
    return out;
  }

  /* ===================================================================
     2. Mapa LCZ de Fortaleza
     =================================================================== */
  function montaMapa(dados, grade) {
    var cv = $('mapaLcz'); if (!cv) return;
    var G = dados.grade, E = 3;
    cv.width = G.ncol * E; cv.height = G.nrow * E;
    var ctx = cv.getContext('2d');
    var img = ctx.createImageData(G.ncol, G.nrow);
    var tmp = document.createElement('canvas'); tmp.width = G.ncol; tmp.height = G.nrow;
    function pinta(sel) {
      for (var k = 0; k < grade.length; k++) {
        var c = grade[k], o = k * 4;
        if (!c) { img.data[o + 3] = 0; continue; }
        var r = RGB[c];
        if (sel && c !== sel) { img.data[o] = 236 + (r[0] - 236) * .13; img.data[o + 1] = 238 + (r[1] - 238) * .13; img.data[o + 2] = 236 + (r[2] - 236) * .13; }
        else { img.data[o] = r[0]; img.data[o + 1] = r[1]; img.data[o + 2] = r[2]; }
        img.data[o + 3] = 255;
      }
      tmp.getContext('2d').putImageData(img, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, cv.width, cv.height);
    }
    var svg = $('mapaLczEst');
    svg.setAttribute('viewBox', '0 0 ' + G.ncol + ' ' + G.nrow);
    estacoes(svg, dados);

    // legenda com barras de área
    var leg = $('mapaLeg');
    var lista = dados.areas.slice().sort(function (a, b) { return b.area_perc - a.area_perc; });
    var max = lista[0].area_perc;
    lista.forEach(function (a) {
      var i = +a.lcz, bt = document.createElement('button');
      bt.type = 'button'; bt.dataset.c = i;
      bt.innerHTML = '<span class="nm"><i style="background:' + LCZ[i].cor + '"></i><b>' + LCZ[i].c + '</b> ' + nomeLcz(i) + '</span>' +
        '<span class="br"><em style="width:' + (100 * a.area_perc / max).toFixed(1) + '%"></em></span><span class="pc">' + fmt(a.area_perc, 1) + '%</span>';
      bt.addEventListener('click', function () { selecionaClasse(classeSel === i ? 0 : i); });
      bt.addEventListener('mouseenter', function () { if (!classeSel) pinta(i); });
      bt.addEventListener('mouseleave', function () { if (!classeSel) pinta(0); });
      leg.appendChild(bt);
    });
    ouvintes.push(function (i) {
      pinta(i);
      [].forEach.call(leg.children, function (b) { b.classList.toggle('on', +b.dataset.c === i); b.setAttribute('aria-pressed', +b.dataset.c === i); });
      leg.classList.toggle('tem-sel', i > 0);
    });
    // dica ao passar o mouse
    var dica = $('mapaLczDica');
    cv.addEventListener('mousemove', function (ev) {
      var r = cv.getBoundingClientRect();
      var col = Math.floor((ev.clientX - r.left) / r.width * G.ncol), row = Math.floor((ev.clientY - r.top) / r.height * G.nrow);
      var c = grade[row * G.ncol + col];
      if (!c) { dica.hidden = true; return; }
      dica.hidden = false;
      dica.textContent = 'LCZ ' + LCZ[c].c + ' · ' + nomeLcz(c);
      dica.style.left = (ev.clientX - r.left) + 'px'; dica.style.top = (ev.clientY - r.top) + 'px';
    });
    cv.addEventListener('mouseleave', function () { dica.hidden = true; });
    pinta(0);
  }

  /* ===================================================================
     3. Um dia em 24 horas (72 mapas krigados, em tons de cinza no PNG)
     =================================================================== */
  // rampa sequencial: areia clara → laranja da sinalização → telha escura
  var RAMPA = ['#f6f1e7', '#f8d6ad', '#f5a467', '#f26b1d', '#c9461a', '#8a2a12'];
  var RAMPA_RGB = RAMPA.map(hex);
  var TMIN = 26.5, TMAX = 34.5;
  function corTemp(t) {
    var u = Math.max(0, Math.min(1, (t - TMIN) / (TMAX - TMIN))) * (RAMPA.length - 1);
    var k = Math.min(RAMPA.length - 2, Math.floor(u)), f = u - k, a = RAMPA_RGB[k], b = RAMPA_RGB[k + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }

  function montaDia(dados, quadros) {
    var cv = $('mapaTemp'); if (!cv) return;
    var G = dados.grade, Q = dados.quadros, E = 3, N = G.ncol * G.nrow;
    cv.width = G.ncol * E; cv.height = G.nrow * E;
    var ctx = cv.getContext('2d'), tmp = document.createElement('canvas');
    tmp.width = G.ncol; tmp.height = G.nrow;
    var tctx = tmp.getContext('2d'), img = tctx.createImageData(G.ncol, G.nrow);
    // tabela de cores para os 255 níveis
    var LUT = []; for (var q = 0; q < 255; q++) LUT.push(corTemp(Q.min + q * Q.passo));
    // média da cidade por quadro
    var medias = [];
    for (var f = 0; f < 72; f++) { var s = 0, n = 0; for (var k = 0; k < N; k++) { var v = quadros[f * N + k]; if (v < 255) { s += v; n++; } } medias.push(Q.min + s / n * Q.passo); }

    var grupo = 0, hora = 12, tocando = null;
    var svg = $('mapaTempEst'); svg.setAttribute('viewBox', '0 0 ' + G.ncol + ' ' + G.nrow);
    var marc = estacoes(svg, dados, true);
    var GRUPOS = ['d19', 'seca', 'chuvosa'];

    function desenha() {
      var f = grupo * 24 + hora, o = f * N;
      for (var k = 0; k < N; k++) {
        var v = quadros[o + k], p = k * 4;
        if (v === 255) { img.data[p + 3] = 0; continue; }
        var c = LUT[v]; img.data[p] = c[0]; img.data[p + 1] = c[1]; img.data[p + 2] = c[2]; img.data[p + 3] = 255;
      }
      tctx.putImageData(img, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(tmp, 0, 0, cv.width, cv.height);
      $('tempHoraTxt').textContent = (hora < 10 ? '0' : '') + hora + ':00';
      $('tempHora').value = hora;
      $('tempMedia').textContent = fmt(medias[f], 1) + ' °C';
      var ct = dados.ciclo_temp[GRUPOS[grupo]];
      dados.estacoes.forEach(function (e) {
        marc[e.station].t.textContent = fmt(ct[e.station][hora], 1);
      });
      curva();
    }
    // curva da média da cidade ao longo do dia
    var cs = $('tempCurva'), W = 300, H = 120, ml = 30, mb = 20, mt = 8;
    function xh(h) { return ml + h / 23 * (W - ml - 8); }
    function yt(t) { return mt + (1 - (t - 26) / (33 - 26)) * (H - mt - mb); }
    function curva() {
      cs.innerHTML = '';
      [27, 29, 31, 33].forEach(function (t) {
        el('line', { x1: ml, x2: W - 8, y1: yt(t), y2: yt(t), class: 'gr' }, cs);
        el('text', { x: ml - 5, y: yt(t) + 3.5, 'text-anchor': 'end', class: 'ax' }, cs).textContent = t + '°';
      });
      [0, 6, 12, 18, 23].forEach(function (h) { el('text', { x: xh(h), y: H - 5, 'text-anchor': 'middle', class: 'ax' }, cs).textContent = h + 'h'; });
      for (var g2 = 0; g2 < 3; g2++) {
        var d = ''; for (var h = 0; h < 24; h++) d += (h ? 'L' : 'M') + xh(h).toFixed(1) + ' ' + yt(medias[g2 * 24 + h]).toFixed(1);
        el('path', { d: d, class: 'ln' + (g2 === grupo ? ' on' : '') }, cs);
      }
      el('line', { x1: xh(hora), x2: xh(hora), y1: mt, y2: H - mb, class: 'cur' }, cs);
      el('circle', { cx: xh(hora), cy: yt(medias[grupo * 24 + hora]), r: 4.5, class: 'pt' }, cs);
    }
    $('tempHora').addEventListener('input', function () { hora = +this.value; para(); desenha(); });
    var abas = $('tempAbas');
    [].forEach.call(abas.children, function (b, i) {
      b.addEventListener('click', function () {
        grupo = i;
        [].forEach.call(abas.children, function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-selected', j === i); });
        desenha();
      });
    });
    var btn = $('tempPlay');
    function para() { if (tocando) { clearInterval(tocando); tocando = null; btn.classList.remove('tocando'); btn.setAttribute('aria-label', EN ? 'Play' : 'Animar'); } }
    btn.addEventListener('click', function () {
      if (tocando) { para(); return; }
      btn.classList.add('tocando'); btn.setAttribute('aria-label', EN ? 'Pause' : 'Pausar');
      tocando = setInterval(function () { hora = (hora + 1) % 24; desenha(); }, 650);
    });
    // dica de temperatura no ponto
    var dica = $('mapaTempDica');
    cv.addEventListener('mousemove', function (ev) {
      var r = cv.getBoundingClientRect();
      var col = Math.floor((ev.clientX - r.left) / r.width * G.ncol), row = Math.floor((ev.clientY - r.top) / r.height * G.nrow);
      var v = quadros[(grupo * 24 + hora) * N + row * G.ncol + col];
      if (v === undefined || v === 255) { dica.hidden = true; return; }
      dica.hidden = false; dica.textContent = fmt(Q.min + v * Q.passo, 1) + ' °C';
      dica.style.left = (ev.clientX - r.left) + 'px'; dica.style.top = (ev.clientY - r.top) + 'px';
    });
    cv.addEventListener('mouseleave', function () { dica.hidden = true; });
    // escala de cores
    var esc = $('tempEscala');
    esc.style.background = 'linear-gradient(90deg,' + RAMPA.join(',') + ')';
    desenha();
  }

  /* ===================================================================
     4. Ilha de calor ao longo do dia (cada estação − Cocó)
     =================================================================== */
  function montaIlha(dados) {
    var svg = $('ilhaGraf'); if (!svg) return;
    var W = 640, H = 330, ml = 44, mr = 100, mt = 14, mb = 30, YMIN = -1, YMAX = 4;
    var per = 'todo', sel = 'paupina';
    var urb = dados.estacoes.map(function (e) { return e.station; }).filter(function (s) { return s !== 'coco'; });
    var lczDe = {}; dados.estacoes.forEach(function (e) { lczDe[e.station] = e.lcz; });
    function xh(h) { return ml + h / 23 * (W - ml - mr); }
    function yv(v) { return mt + (YMAX - v) / (YMAX - YMIN) * (H - mt - mb); }
    function media(p) { var c = dados.ciclo_ilha[p], m = []; for (var h = 0; h < 24; h++) { var s = 0; urb.forEach(function (k) { s += c[k][h]; }); m.push(s / urb.length); } return m; }
    function caminho(v) { var d = ''; v.forEach(function (y, h) { d += (h ? 'L' : 'M') + xh(h).toFixed(1) + ' ' + yv(y).toFixed(1); }); return d; }
    var chips = $('ilhaEst');
    urb.slice().sort(function (a, b) { return NOMES[a].localeCompare(NOMES[b]); }).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k;
      b.innerHTML = NOMES[k] + ' <small>LCZ ' + LCZ[lczDe[k]].c + '</small>';
      b.addEventListener('click', function () { sel = k; desenha(); });
      chips.appendChild(b);
    });
    var abas = $('ilhaAbas');
    [].forEach.call(abas.children, function (b) {
      b.addEventListener('click', function () { per = b.dataset.p; desenha(); });
    });
    var dica = $('ilhaDica'), guia;
    function desenha() {
      svg.innerHTML = '';
      [].forEach.call(abas.children, function (b) { b.classList.toggle('on', b.dataset.p === per); b.setAttribute('aria-selected', b.dataset.p === per); });
      [].forEach.call(chips.children, function (b) { b.classList.toggle('on', b.dataset.k === sel); b.setAttribute('aria-pressed', b.dataset.k === sel); });
      // faixas de noite (antes de 5:30 e depois de 17:45, aprox. em Fortaleza)
      el('rect', { x: xh(0), y: mt, width: xh(5.5) - xh(0), height: H - mt - mb, class: 'noite' }, svg);
      el('rect', { x: xh(17.75), y: mt, width: xh(23) - xh(17.75), height: H - mt - mb, class: 'noite' }, svg);
      for (var v = YMIN; v <= YMAX; v++) {
        el('line', { x1: ml, x2: W - mr, y1: yv(v), y2: yv(v), class: v === 0 ? 'zero' : 'gr' }, svg);
        el('text', { x: ml - 7, y: yv(v) + 4, 'text-anchor': 'end', class: 'ax' }, svg).textContent = fmt(v, 0, true) + (v === YMAX ? ' °C' : '');
      }
      for (var h = 0; h <= 23; h += 3) el('text', { x: xh(h), y: H - 9, 'text-anchor': 'middle', class: 'ax' }, svg).textContent = h + 'h';
      el('text', { x: xh(.2), y: mt + 14, class: 'ax noite-txt' }, svg).textContent = EN ? 'night' : 'noite';
      el('text', { x: xh(11.6), y: mt + 14, 'text-anchor': 'middle', class: 'ax' }, svg).textContent = EN ? 'day' : 'dia';
      var c = dados.ciclo_ilha[per];
      urb.forEach(function (k) { if (k !== sel) el('path', { d: caminho(c[k]), class: 'ln-outra' }, svg); });
      var m = media(per);
      el('path', { d: caminho(m), class: 'ln-media' }, svg);
      el('path', { d: caminho(c[sel]), class: 'ln-sel' }, svg);
      // rótulos diretos no fim
      var ys = [yv(m[23]), yv(c[sel][23])];
      if (Math.abs(ys[0] - ys[1]) < 14) { var mid = (ys[0] + ys[1]) / 2, s0 = ys[0] <= ys[1] ? -1 : 1; ys[0] = mid + s0 * 7; ys[1] = mid - s0 * 7; }
      el('text', { x: W - mr + 6, y: ys[0] + 4, class: 'rot-media' }, svg).textContent = EN ? 'urban mean' : 'média urbana';
      el('text', { x: W - mr + 6, y: ys[1] + 4, class: 'rot-sel' }, svg).textContent = NOMES[sel];
      el('text', { x: xh(16.2), y: yv(0) + 15, 'text-anchor': 'middle', class: 'ax' }, svg).textContent = NOMES.coco + ' = 0';
      guia = el('line', { y1: mt, y2: H - mb, class: 'guia', visibility: 'hidden' }, svg);
      var alvo = el('rect', { x: ml, y: mt, width: W - ml - mr, height: H - mt - mb, fill: 'transparent' }, svg);
      alvo.addEventListener('mousemove', function (ev) {
        var r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W;
        var hh = Math.max(0, Math.min(23, Math.round((x - ml) / (W - ml - mr) * 23)));
        guia.setAttribute('x1', xh(hh)); guia.setAttribute('x2', xh(hh)); guia.setAttribute('visibility', 'visible');
        dica.hidden = false;
        dica.innerHTML = '<b>' + hh + 'h</b><span class="s">' + NOMES[sel] + ': ' + fmt(c[sel][hh], 1, true) + ' °C</span><span class="m">' + (EN ? 'Urban mean' : 'Média urbana') + ': ' + fmt(m[hh], 1, true) + ' °C</span>';
        var px = xh(hh) / W * r.width;
        dica.style.left = px + 'px'; dica.style.top = (yv(Math.max(c[sel][hh], m[hh])) / H * r.height) + 'px';
      });
      alvo.addEventListener('mouseleave', function () { dica.hidden = true; guia.setAttribute('visibility', 'hidden'); });
    }
    desenha();
  }

  /* ===================================================================
     5. Anomalias de dia e de noite por estação
     =================================================================== */
  function montaAnom(dados) {
    var cx = $('anomGraf'); if (!cx) return;
    var per = 'todo', LIM = 2;
    var lczDe = {}; dados.estacoes.forEach(function (e) { lczDe[e.station] = e.lcz; });
    var abas = $('anomAbas');
    [].forEach.call(abas.children, function (b) { b.addEventListener('click', function () { per = b.dataset.p; desenha(); }); });
    function barra(v) {
      var w = Math.min(Math.abs(v), LIM) / LIM * 50;
      return '<div class="an-trilho"><i class="' + (v >= 0 ? 'q' : 'f') + '" style="' + (v >= 0 ? 'left:50%' : 'right:50%') + ';width:' + w.toFixed(1) + '%"></i>' +
        '<span class="' + (v >= 0 ? 'q' : 'f') + '" style="' + (v >= 0 ? 'left:calc(50% + ' + w.toFixed(1) + '% + 6px)' : 'right:calc(50% + ' + w.toFixed(1) + '% + 6px)') + '">' + fmt(v, 1, true) + '</span></div>';
    }
    function desenha() {
      [].forEach.call(abas.children, function (b) { b.classList.toggle('on', b.dataset.p === per); b.setAttribute('aria-selected', b.dataset.p === per); });
      var A = dados.anomalias[per].slice().sort(function (a, b) { return b.daylight - a.daylight; });
      var h = '<div class="an-cab"><span></span><span>' + (EN ? 'Day' : 'Dia') + '</span><span>' + (EN ? 'Night' : 'Noite') + '</span></div>';
      A.forEach(function (a) {
        var L = LCZ[lczDe[a.station]];
        h += '<div class="an-linha"><span class="an-nome">' + NOMES[a.station] + ' <small><i style="background:' + L.cor + '"></i>LCZ ' + L.c + '</small></span>' + barra(a.daylight) + barra(a.nighttime) + '</div>';
      });
      h += '<div class="an-esc"><span></span><span><b>' + fmt(-2, 0) + '</b><b>0</b><b>' + fmt(2, 0, true) + ' °C</b></span><span><b>' + fmt(-2, 0) + '</b><b>0</b><b>' + fmt(2, 0, true) + ' °C</b></span></div>';
      cx.innerHTML = h;
    }
    desenha();
  }

  /* ===================================================================
     6. Dois bairros
     =================================================================== */
  function dentro(p, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function montaBairros(dados, grade) {
    var cx = $('bairrosMapas'); if (!cx) return;
    var G = dados.grade, B = dados.bairros;
    ['lr', 'hr'].forEach(function (k) {
      var b = B[k], svg = $('bairro-' + k);
      var xs = b.contorno.map(function (p) { return p[0]; }), ys = b.contorno.map(function (p) { return p[1]; });
      var x0 = Math.floor(Math.min.apply(0, xs)) - 1, x1 = Math.ceil(Math.max.apply(0, xs)) + 1;
      var y0 = Math.floor(Math.min.apply(0, ys)) - 1, y1 = Math.ceil(Math.max.apply(0, ys)) + 1;
      var lado = Math.max(x1 - x0, y1 - y0);
      var cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2;
      svg.setAttribute('viewBox', (cxm - lado / 2) + ' ' + (cym - lado / 2) + ' ' + lado + ' ' + lado);
      var clip = el('clipPath', { id: 'clip-' + k }, el('defs', {}, svg));
      el('polygon', { points: b.contorno.map(function (p) { return p.join(','); }).join(' ') }, clip);
      var gf = el('g', { opacity: .28 }, svg), gd = el('g', { 'clip-path': 'url(#clip-' + k + ')' }, svg);
      for (var r = Math.floor(cym - lado / 2); r < cym + lado / 2; r++) for (var c = Math.floor(cxm - lado / 2); c < cxm + lado / 2; c++) {
        if (r < 0 || c < 0 || r >= G.nrow || c >= G.ncol) continue;
        var v = grade[r * G.ncol + c]; if (!v) continue;
        var at = { x: c, y: r, width: 1.02, height: 1.02, fill: LCZ[v].cor };
        el('rect', at, gf); el('rect', at, gd);
      }
      el('polygon', { points: b.contorno.map(function (p) { return p.join(','); }).join(' '), class: 'bairro-borda' }, svg);
      // composição
      var comp = $('comp-' + k), h = '';
      Object.keys(b.classes).sort(function (a, c) { return b.classes[c] - b.classes[a]; }).forEach(function (c) {
        if (b.classes[c] < 1) return;
        h += '<span><i style="background:' + LCZ[+c].cor + '"></i>LCZ ' + LCZ[+c].c + ' ' + fmt(b.classes[c], 0) + '%</span>';
      });
      comp.innerHTML = h;
      $('area-' + k).textContent = fmt(b.area_km2, 2) + ' km²';
    });
    // parâmetros lado a lado
    var P = [
      ['HRE', EN ? 'Mean height of buildings and trees' : 'Altura média de prédios e árvores', ' m', 1, 25],
      ['AR', EN ? 'Street aspect ratio (H/W)' : 'Relação altura/largura das ruas (H/W)', '', 2, 2],
      ['SVF', EN ? 'Sky view factor' : 'Fator de céu visível', '', 2, 1],
      ['BSF', EN ? 'Building surface fraction' : 'Área coberta por prédios', '%', 0, 70],
      ['PSF', EN ? 'Pervious surface fraction' : 'Área permeável', '%', 0, 70]
    ];
    var t = $('bairrosPar'), h = '';
    P.forEach(function (p) {
      var f = B.fortaleza[p[0]];
      h += '<div class="bp-linha"><p>' + p[1] + '</p>';
      [['lr', 'Álvaro Weyne'], ['hr', 'Meireles']].forEach(function (q) {
        var v = B[q[0]][p[0]];
        h += '<div class="bp-barra ' + q[0] + '"><span>' + q[1] + '</span><div class="bp-trilho"><b style="width:' + (100 * Math.min(v, p[4]) / p[4]).toFixed(1) + '%"></b><i style="left:' + (100 * f / p[4]).toFixed(1) + '%" title="Fortaleza"></i></div><strong>' + fmt(v, p[3]) + p[2] + '</strong></div>';
      });
      h += '</div>';
    });
    t.innerHTML = h;
    // estações mais próximas: anomalias do período todo
    var A = {}; dados.anomalias.todo.forEach(function (a) { A[a.station] = a; });
    ['alvaro', 'meireles'].forEach(function (s) {
      var e = $('anom-' + s); if (!e) return;
      e.innerHTML = (EN ? 'Day ' : 'Dia ') + '<b>' + fmt(A[s].daylight, 1, true) + ' °C</b> · ' + (EN ? 'Night ' : 'Noite ') + '<b>' + fmt(A[s].nighttime, 1, true) + ' °C</b>';
    });
  }

  /* ---------- Carga ---------- */
  var pd = fetch(BASE + 'dados-lcz.json').then(function (r) { return r.json(); });
  var pq = new Promise(function (ok, erro) {
    var im = new Image(); im.onload = function () { ok(im); }; im.onerror = erro; im.src = BASE + 'quadros.webp';
  });
  pd.then(function (dados) {
    var grade = decodGrade(dados.grade);
    montaTipos(dados);
    montaMapa(dados, grade);
    montaIlha(dados);
    montaAnom(dados);
    montaBairros(dados, grade);
    selecionaClasse(0);
    return pq.then(function (im) {
      var c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      var x = c.getContext('2d'); x.drawImage(im, 0, 0);
      var px = x.getImageData(0, 0, im.width, im.height).data, q = new Uint8Array(im.width * im.height);
      for (var i = 0; i < q.length; i++) q[i] = px[i * 4];
      montaDia(dados, q);
    });
  }).catch(function (e) {
    console.error(e);
    document.querySelectorAll('.lz-carregando').forEach(function (n) { n.textContent = EN ? 'Could not load the data. Open the page through a web server.' : 'Não foi possível carregar os dados. Abra a página por um servidor (Live Server).'; });
  });
})();
