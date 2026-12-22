/* Guia da física da Tmrt (PT e EN). Dados: dados-tmrt.json, gerado por _scripts/tmrt_dados.py. Cada hora: [I direta, D difusa, R refletida, L chão, L céu e paredes, Tmrt BIO-met, T superfície, T ar, UTCI] */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en', D;
  function tr(pt, en) { return EN ? en : pt; }
  fetch((EN ? '../../../projetos/fisica-tmrt/' : '') + 'dados-tmrt.json').then(function (r) { return r.json(); }).then(function (d) { D = d; inicia(); }).catch(function (e) { console.error('tmrt: dados', e); });
  function inicia() {
  var SG = 5.67e-8, AK = 0.7 / 0.97, $ = function (i) { return document.getElementById(i); };
  function num(v, d) { var s = v.toFixed(d == null ? 1 : d); return EN ? s : s.replace('.', ','); }
  function sin(v, d) { var t = num(Math.abs(v), d); return (/^[0,.]+$/.test(t) ? '' : v > 0 ? '+' : '−') + t; }
  function el(t, at, p) { var e = document.createElementNS('http://www.w3.org/2000/svg', t); for (var k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; }
  function T(E) { return Math.pow(E / SG, 0.25) - 273.15; }
  var PARC = [
    ['dir', tr('Sol direto', 'Direct sun'), '#eab02c', tr('Vem em linha reta do sol e é igual nos dois pavimentos. Perto do meio-dia é o mais forte, mas pega o corpo de cima, onde a área é pequena.', 'It comes in a straight line from the sun and is the same for both pavements. Around noon it is at its strongest, but it hits the body from above, where the area is small.')],
    ['dif', tr('Sol espalhado pelo céu', 'Sun scattered by the sky'), '#f6dc9a', tr('A parte da radiação solar que o ar e as nuvens espalham. Num dia limpo como o simulado, é pequena e não muda com o pavimento.', 'The part of solar radiation scattered by the air and clouds. On a clear day like the simulated one, it is small and does not change with the pavement.')],
    ['ref', tr('Sol refletido', 'Reflected sun'), '#f26b1d', tr('O que chão e paredes devolvem. É a parcela que o pavimento refletivo mais muda, e ela atinge o corpo por baixo e pelos lados.', 'What the ground and walls send back. It is the component the reflective pavement changes most, and it reaches the body from below and from the sides.')],
    ['chao', tr('Calor do chão', 'Heat from the ground'), '#36424a', tr('Todo corpo quente emite radiação, dia e noite. O pavimento refletivo está mais frio e emite menos. É um ganho real, mas pequeno perto do sol refletido.', 'Every warm body emits radiation, day and night. The reflective pavement is cooler and emits less. The gain is real, but small next to the reflected sun.')],
    ['ceu', tr('Calor do céu e das paredes', 'Heat from the sky and walls'), '#a3b4be', tr('O ar, as nuvens e as fachadas também emitem calor. É uma parcela grande, mas quase igual nos dois casos.', 'The air, the clouds and the façades emit heat too. It is a large component, but almost the same in both cases.')]
  ];
  function parcelas(b, m, h) { var x = D.b[b][m][h]; return [AK * D.b[b].fp[h] * x[0], AK * x[1] / 2, AK * x[2] / 2, x[3] / 2, x[4] / 2]; }
  function soma(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function abas(id, fn) { var bs = $(id).querySelectorAll('button'); function m(b) { bs.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); fn(b); } bs.forEach(function (b) { b.addEventListener('click', function () { m(b); }); }); m(bs[0]); }

  /* 1. três temperaturas */
  (function () {
    var a = D.b.alvaro.asf[7], r = D.b.alvaro.ref[7], P = function (v) { return (v - 30) / 50 * 100; };
    [[tr('Chão', 'Ground'), tr('superfície do pavimento', 'pavement surface'), 6], [tr('Ar', 'Air'), tr('a 1,4 m de altura', '1.4 m above the ground'), 7], [tr('Radiante média', 'Mean radiant'), tr('Tmrt, o que irradia para a pessoa', 'Tmrt, what radiates to the person'), 5]].forEach(function (l) {
      var x = a[l[2]], y = r[l[2]], cor = y > x ? 'var(--t-ref)' : 'var(--t-frio)', perto = Math.abs(x - y) < 4;
      var e = { 7: D.energia.alvaro.tar, 6: D.energia.alvaro.ts, 5: D.energia.alvaro.tm }[l[2]];
      $('tmTer').insertAdjacentHTML('beforeend', '<div class="nm"><b>' + l[0] + '</b><span>' + l[1] + '</span></div><div class="tm-tr" role="img" aria-label="' + l[0] + tr(': de ', ': from ') + num(x) + tr(' para ', ' to ') + num(y) + ' °C"><i style="left:' + P(Math.min(x, y)) + '%;width:' + Math.abs(P(x) - P(y)) + '%;background:' + cor + '"></i><u style="left:' + P(x) + '%"></u><u class="r" style="left:' + P(y) + '%;border-color:' + cor + '"></u><s style="left:' + (P(x) + (perto ? 5 : 0)) + '%">' + num(x) + '</s><s style="left:' + (P(y) - (perto ? 5 : 0)) + '%;color:' + cor + '">' + num(y) + '</s></div><div class="dl" style="color:' + cor + '">' + sin(e) + ' °C</div>');
    });
    // celular: o valor fica ao lado do nome
    if (matchMedia('(max-width: 620px)').matches) document.querySelectorAll('#tmTer .dl').forEach(function (d) { d.parentNode.insertBefore(d, d.previousElementSibling); });
  })();

  /* 2. conta aberta */
  var st = { b: 'alvaro', m: 'asf', h: 7, p: 2, t: null }, S = {};
  (function cena() {
    var sv = $('tmCena'), df = el('defs', {}, sv);
    PARC.forEach(function (p) { var m = el('marker', { id: 'mk-' + p[0], viewBox: '0 0 10 10', refX: 4, refY: 5, markerWidth: 16, markerHeight: 16, markerUnits: 'userSpaceOnUse', orient: 'auto' }, df); el('path', { d: 'M0 0L10 5L0 10z', fill: p[2] }, m); });
    S.ceu = el('rect', { width: 360, height: 320, fill: '#eaf0f3' }, sv);
    el('rect', { x: 0, y: 90, width: 46, height: 180, fill: '#d6cfc1' }, sv); el('rect', { x: 314, y: 120, width: 46, height: 150, fill: '#cfc7b8' }, sv);
    [[10, 110], [10, 150], [10, 190], [328, 140], [328, 180]].forEach(function (q) { el('rect', { x: q[0], y: q[1], width: 20, height: 20, fill: '#9fb3bf' }, sv); });
    S.pav = el('rect', { x: 0, y: 270, width: 360, height: 50, class: 'pv' }, sv);
    S.sol = el('circle', { r: 17, fill: '#eab02c' }, sv);
    var pe = el('g', { fill: '#1f6fa8' }, sv); el('circle', { cx: 180, cy: 142, r: 13 }, pe); el('path', { d: 'M164 159h32l5 50h-9l-3 59h-18l-3-59h-9z' }, pe);
    S.g = PARC.map(function (p) { return el('g', { class: 's', stroke: p[2], fill: 'none', 'stroke-linecap': 'butt' }, sv); });
    function ln(i, d) { return el('path', { d: d, 'marker-end': 'url(#mk-' + PARC[i][0] + ')' }, S.g[i]); }
    S.dir = ln(0, ''); ln(1, 'M112 62L152 116'); ln(1, 'M262 50L212 116');
    ln(2, 'M76 266L146 204'); ln(2, 'M284 266L214 204');
    ln(3, 'M122 268C122 250 134 244 150 241'); ln(3, 'M238 268C238 250 226 244 210 241');
    ln(4, 'M50 150C80 140 110 180 150 172'); ln(4, 'M310 170C280 160 250 190 210 180');
    S.rot = el('text', { x: 180, y: 300, 'text-anchor': 'middle' }, sv);
  })();
  function desenha() {
    var h = st.h, a = parcelas(st.b, 'asf', h), r = parcelas(st.b, 'ref', h), c = st.m === 'asf' ? a : r, hr = D.horas[h];
    var Ta = T(soma(a)), Tr = T(soma(r));
    $('tmTa').textContent = num(Ta) + ' °C'; $('tmTr').textContent = num(Tr) + ' °C'; $('tmHoraTxt').textContent = tr(hr + 'h', hr + ':00');
    [['tmBa', a], ['tmBr', r]].forEach(function (q) { $(q[0]).innerHTML = q[1].map(function (v, i) { return '<i style="width:' + v / 9 + '%;background:' + PARC[i][2] + ';opacity:' + (st.p === i ? 1 : .55) + '"></i>'; }).join(''); });
    var f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.p : null;
    $('tmLin').innerHTML = '<thead><tr><th scope="col">' + tr('Parcela (W/m²)</th><th scope="col">asfalto</th><th scope="col">refletivo</th><th scope="col">diferença', 'Component (W/m²)</th><th scope="col">asphalt</th><th scope="col">reflective</th><th scope="col">difference') + '</th></tr></thead><tbody>' + PARC.map(function (p, i) { var d = Math.round(r[i] - a[i]); return '<tr class="' + (st.p === i ? 'on' : '') + '"><td><button type="button" data-p="' + i + '" aria-pressed="' + (st.p === i) + '"><i style="background:' + p[2] + '"></i>' + p[1] + '</button></td><td>' + Math.round(a[i]) + '</td><td>' + Math.round(r[i]) + '</td><td class="' + (d > 0 ? 'mais' : d < 0 ? 'menos' : '') + '">' + sin(d, 0) + '</td></tr>'; }).join('') + '</tbody>';
    if (f != null) { var bt = $('tmLin').querySelector('[data-p="' + f + '"]'); if (bt) bt.focus({ preventScroll: true }); }
    $('tmExp').textContent = PARC[st.p][3];
    $('tmBio').textContent = tr('Nesta hora, o BIO-met dá ', 'At this hour, BIO-met gives ') + num(D.b[st.b].asf[h][5]) + tr(' e ', ' and ') + num(D.b[st.b].ref[h][5]) + ' °C.';
    var dia = c[0] > 2, t = Math.max(0, Math.min(1, (hr - 5.4) / 11.9)), sx = 30 + 300 * t, sy = 215 - 185 * Math.sin(Math.PI * t);
    S.sol.setAttribute('cx', sx); S.sol.setAttribute('cy', sy); S.sol.style.opacity = dia ? 1 : 0;
    var dx = 180 - sx, dy = 142 - sy, L = Math.hypot(dx, dy); S.dir.setAttribute('d', 'M' + (sx + dx / L * 24) + ' ' + (sy + dy / L * 24) + 'L' + (180 - dx / L * 26) + ' ' + (142 - dy / L * 26));
    S.ceu.setAttribute('fill', dia ? '#eaf0f3' : '#b4c1c9'); S.pav.setAttribute('fill', st.m === 'asf' ? '#3b4246' : '#e4e1d8');
    S.rot.textContent = st.m === 'asf' ? tr('asfalto comum', 'ordinary asphalt') : tr('pavimento refletivo', 'reflective pavement'); S.rot.style.fill = st.m === 'asf' ? '#fff' : '#1d2326';
    S.g.forEach(function (g, i) { g.setAttribute('stroke-width', Math.max(1.5, c[i] / (i > 2 ? 34 : 14))); g.style.opacity = c[i] < 1.5 ? 0 : st.p === i ? 1 : .5; });
  }
  $('tmLin').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) { b.focus(); st.p = +b.dataset.p; desenha(); } });
  abas('tmBairro', function (b) { st.b = b.dataset.b; desenha(); });
  abas('tmPav', function (b) { st.m = b.dataset.m; desenha(); });
  $('tmHora').addEventListener('input', function () { st.h = +this.value; desenha(); });
  $('tmPlay').addEventListener('click', function () {
    var pl = this; if (st.t) { clearInterval(st.t); st.t = null; pl.classList.remove('tocando'); return; }
    pl.classList.add('tocando'); st.t = setInterval(function () { st.h = (st.h + 1) % 18; $('tmHora').value = st.h; desenha(); }, 800);
  });

  /* curva T^4 */
  (function () { var d = ''; for (var t = 0; t <= 80; t += 4) d += (t ? 'L' : 'M') + (20 + t * 2.7) + ' ' + (82 - (SG * Math.pow(t + 273.15, 4)) / 882 * 72); $('curvaT4').setAttribute('d', d); })();

  /* 3. caminhos da energia */
  (function () {
    var e = D.energia.alvaro, t = e.rs, it = [[tr('o ar deixou de receber', 'no longer reaching the air'), -e.h, '#1f6fa8'], [tr('o solo deixou de guardar', 'no longer stored in the soil'), -e.g, '#6d93ad'], [tr('o chão deixou de irradiar', 'no longer radiated by the ground'), -e.lu, '#36424a']];
    $('tmCam').innerHTML = '<div><p><b>' + tr('O que a rua deixou de receber', 'What the street stopped receiving') + '</b></p><div class="fx">' + it.map(function (x) { return '<span style="width:' + x[1] / t * 100 + '%;background:' + x[2] + '"><b>' + Math.round(x[1]) + '</b></span>'; }).join('') + '</div><ul>' + it.map(function (x) { return '<li><i style="background:' + x[2] + '"></i>' + x[0] + '</li>'; }).join('') + '</ul></div><div><p><b>' + tr('O que passou a ser refletido', 'What is now reflected') + '</b></p><div class="fx"><span style="width:100%;background:#c9500f"><b>' + Math.round(t) + ' W/m²</b><em class="tx" style="font-style:normal">' + tr('de sol a mais, para o céu, as fachadas e quem estiver no caminho', 'of extra sun, towards the sky, the façades and anyone in the way') + '</em></span></div></div>';
  })();

  /* 4. empate */
  var A = D.b.alvaro.asf[7], R = D.b.alvaro.ref[7], fp = D.b.alvaro.fp[7];
  function E(al, ts) { var k = (al - 0.1) / 0.4, x = function (i) { return A[i] + (R[i] - A[i]) * k; }; var lu = 0.9 * SG * Math.pow(ts + 273.15, 4) + 0.1 * x(4); return { r: AK * x(2) / 2, l: (lu + x(4)) / 2, t: AK * (fp * x(0) + (x(1) + x(2)) / 2) + (lu + x(4)) / 2 }; }
  var E0 = E(0.1, A[6]);
  function empate(al) { var lo = -40, hi = 60; for (var i = 0; i < 50; i++) { var m = (lo + hi) / 2; if (E(al, m).t > E0.t) hi = m; else lo = m; } return lo; }
  function duelo(k) {
    var al = +$('tmAlb').value, ts = +$('tmTs').value, x = E(al, ts), d1 = x.r - E0.r, d2 = x.l - E0.l, dT = T(x.t) - T(E0.t);
    $('tmAlbT').textContent = num(al, 2); $('tmTsT').textContent = num(ts) + ' °C';
    $('tmD1t').textContent = sin(d1, 0) + ' W/m²'; $('tmD1').style.width = Math.abs(d1) / 1.5 + '%';
    $('tmD2n').textContent = d2 > 0.5 ? tr('Calor emitido a mais no corpo', 'Extra emitted heat on the body') : tr('Calor emitido a menos no corpo', 'Less emitted heat on the body'); $('tmD2t').textContent = sin(d2, 0) + ' W/m²';
    $('tmD2').style.width = Math.min(100, Math.abs(d2) / 1.5) + '%'; $('tmD2').style.background = d2 > 0.5 ? 'var(--t-chao)' : 'var(--t-frio)';
    $('tmVer').innerHTML = '<b style="color:' + (dT > .05 ? '#c4520f' : dT < -.05 ? 'var(--t-frio)' : 'inherit') + '">' + sin(dT) + tr(' °C de Tmrt', ' °C of Tmrt') + '</b>' + (dT > .05 ? tr('O sol refletido vence: a pessoa recebe mais radiação que no asfalto comum.', 'The reflected sun wins: the person receives more radiation than on ordinary asphalt.') : dT < -.05 ? tr('O chão frio vence: a pessoa recebe menos radiação que no asfalto comum.', 'The cool ground wins: the person receives less radiation than on ordinary asphalt.') : tr('Empate: a pessoa recebe a mesma radiação que no asfalto comum.', 'Break-even: the person receives the same radiation as on ordinary asphalt.'));
    $('tmBts').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === k); });
  }
  function vai(k) {
    if (k === 'asf') { $('tmAlb').value = 0.1; $('tmTs').value = A[6]; }
    if (k === 'sim') { $('tmAlb').value = 0.5; $('tmTs').value = R[6]; }
    if (k === 'emp') { $('tmTs').value = empate(+$('tmAlb').value); }
    duelo(k);
  }
  $('tmBts').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) vai(b.dataset.k); });
  ['tmAlb', 'tmTs'].forEach(function (i) { $(i).addEventListener('input', function () { duelo(); }); });
  vai('sim');

  /* onde a pessoa está: [nome, x em metros no corte] */
  var POS = [[tr('meio da rua', 'middle of the street'), 9], [tr('borda da rua', 'edge of the street'), 13.5], [tr('calçada, junto à rua', 'sidewalk, by the street'), 16.5], [tr('de 3 a 5 m da rua', '3 to 5 m away'), 19], [tr('de 5 a 8 m da rua', '5 to 8 m away'), 21.5], [tr('mais de 8 m da rua', 'over 8 m away'), 27]], on = { b: 'alvaro', h: 7, p: 0 }, oc = {};
  (function () {
    var sv = $('onCena'), M = 16, Y = 92;
    el('rect', { width: 480, height: 120, fill: '#eaf0f3', rx: 6 }, sv);
    el('rect', { x: 0, y: Y, width: 480, height: 28, fill: '#b9b3a4' }, sv);
    oc.cone = el('path', { fill: '#f26b1d', opacity: .28 }, sv);
    el('rect', { x: 3 * M, y: Y, width: 12 * M, height: 9, fill: '#fff', stroke: '#8f8a7c' }, sv);
    oc.p = el('g', { fill: '#1f6fa8' }, sv); el('circle', { cx: 0, cy: -24, r: 4.2 }, oc.p); el('path', { d: 'M-5.5-19h11l1.6 10h-3l-.8 9h-6.6l-.8-9h-3z' }, oc.p);
    el('text', { x: 9 * M, y: Y + 22, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: '#1d2326' }, sv).textContent = tr('pavimento refletivo, 12 m', 'reflective pavement, 12 m');
    oc.M = M; oc.Y = Y;
  })();
  function onde() {
    var L = D.dist[on.b][on.h], v = L[on.p], x = POS[on.p][1], g = function (d) { return Math.atan(d / 1.4) * 180 / Math.PI; };
    oc.p.setAttribute('transform', 'translate(' + x * oc.M + ' ' + oc.Y + ')');
    oc.cone.setAttribute('d', 'M' + x * oc.M + ' ' + (oc.Y - 1.4 * oc.M) + 'L' + 3 * oc.M + ' ' + oc.Y + 'H' + 15 * oc.M + 'z');
    $('onNome').textContent = POS[on.p][0]; $('onP').setAttribute('aria-valuetext', POS[on.p][0]);
    $('onV').textContent = Math.round((g(15 - x) - g(3 - x)) / 1.8) + '%';
    [['onT', v[0], 1], ['onU', v[1], 1]].forEach(function (q) { var e = $(q[0]); e.textContent = sin(q[1], q[2]) + ' °C'; e.style.color = q[1] >= .05 ? '#c4520f' : q[1] <= -.05 ? 'var(--t-frio)' : 'inherit'; });
    $('onBars').innerHTML = '<p>' + tr('Mudança no UTCI às ' + D.horas[on.h] + 'h, com pavimento refletivo (°C)', 'Change in UTCI at ' + D.horas[on.h] + ':00 with reflective pavement (°C)') + '</p>' + POS.map(function (p, i) { var u = L[i][1], w = Math.abs(u) / 2.6 * 78, neg = u < 0; return '<div class="on-l' + (i === on.p ? ' on' : '') + '"><span>' + p[0] + '</span><div><i style="' + (neg ? 'right:78%' : 'left:22%') + ';width:' + w + '%;background:' + (neg ? 'var(--t-frio)' : 'var(--t-ref)') + '"></i><s style="left:' + (22 + (neg ? 0 : w)) + '%">' + sin(u) + '</s></div></div>'; }).join('');
  }
  $('onP').addEventListener('input', function () { on.p = +this.value; onde(); });
  abas('onB', function (b) { on.b = b.dataset.b; onde(); }); abas('onH', function (b) { on.h = +b.dataset.h; onde(); });
  $('onArea').textContent = tr('Às 12h, isso acontece em ', 'At 12:00, this happens in ') + Math.round(D.menor.alvaro * 100) + tr('% da área aberta do Álvaro Weyne e em ', '% of the open area of Álvaro Weyne and in ') + Math.round(D.menor.meireles * 100) + tr('% da do Meireles.', '% of that of Meireles.');

  /* 5. sol e sombra */
  abas('tmSB', function (bt) {
    var q = D.sombra[bt.dataset.b];
    $('tmSS').innerHTML = [['sol', tr('Chão ao sol', 'Ground in the sun')], ['som', tr('Chão na sombra', 'Ground in the shade')]].map(function (z) {
      var x = q[z[0]];
      return '<div><h3>' + z[1] + '</h3>' + [['tm', tr('Temperatura radiante média', 'Mean radiant temperature'), 80], ['ut', 'UTCI', 80]].map(function (v) {
        var p = x[v[0]]; return '<p class="m">' + v[1] + ': ' + sin(p[1] - p[0]) + ' °C</p>' + [tr('asfalto', 'asphalt'), tr('refletivo', 'reflective')].map(function (n, i) { return '<div class="b ' + (i ? 'r' : '') + '"><span>' + n + '</span><div><i style="width:' + p[i] / v[2] * 100 + '%"></i></div><b>' + num(p[i]) + ' °C</b></div>'; }).join('');
      }).join('') + '</div>';
    }).join('');
    $('tmSN').textContent = q.som.n + tr(' de ', ' of ') + (q.som.n + q.sol.n).toLocaleString(tr('pt-BR', 'en-US')) + tr(' neste bairro.', ' in this neighbourhood.');
  });
  }
})();
