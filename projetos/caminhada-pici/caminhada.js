(async function () {
  const BASE = new URL('.', document.currentScript.src).href, EN = document.documentElement.lang === 'en';   // a página em inglês usa estes mesmos arquivos
  const tr = (pt, en) => EN ? en : pt;
  const $ = id => document.getElementById(id);
  const D = await (await fetch(BASE + 'dados.json?v=2')).json(), P = D.pontos, N = P.length;
  const fmt = (v, c = 1) => EN ? v.toFixed(c) : v.toFixed(c).replace('.', ',');
  const NOME = { asfalto: tr('Asfalto', 'Asphalt'), paralelepipedo: tr('Paralelepípedo', 'Cobblestone'), intertravado: tr('Bloco intertravado', 'Interlocking block') };
  const LUZ = { sol: tr('ao sol', 'in the sun'), sombra: tr('na sombra', 'in the shade'), incerto: tr('luz incerta', 'uncertain light') };
  const PT = tr('Ponto', 'Point');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (pai, tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; pai.appendChild(e); return e; };
  const ESTREITO = matchMedia('(max-width: 760px)').matches;   // gráficos desenhados na largura da tela, para o texto não encolher
  let atual = 24;

  // leitura das temperaturas: atlas cinza 7x4, valor = (T - 10) * 4
  let atlas = null; const im = new Image();
  im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); atlas = x.getImageData(0, 0, c.width, c.height); };
  im.src = BASE + 'temperaturas.png?v=1';
  const ler = (i, u, v) => { if (!atlas) return null; const x = i % 7 * 128 + Math.min(127, u * 128 | 0), y = (i / 7 | 0) * 96 + Math.min(95, v * 96 | 0); return atlas.data[(y * atlas.width + x) * 4] / 4 + 10; };

  // mapa
  const mp = $('cpMapa'); mp.setAttribute('viewBox', `0 0 ${D.mapa[0]} ${D.mapa[1]}`);
  el(mp, 'image', { href: BASE + 'img/mapa.webp', width: D.mapa[0], height: D.mapa[1] });
  const pts = D.rota.map(p => p.join()).join(' ');
  el(mp, 'polyline', { points: pts, class: 'rota' }); el(mp, 'polyline', { points: pts, class: 'rota2' });
  const bol = D.lim.map((p, i) => { const c = el(mp, 'circle', { cx: p[0], cy: p[1], r: 11, class: P[i].sol }); el(c, 'title', {}, `${PT} ${i}`); c.addEventListener('click', () => ir(i)); return c; });
  const rot = (i, t, dx, dy, a) => el(mp, 'text', { x: D.lim[i][0] + dx, y: D.lim[i][1] + dy, 'text-anchor': a }, t);
  rot(0, tr('Início', 'Start'), 22, 14, 'start'); rot(27, tr('Fim', 'End'), 0, 44, 'middle');

  // barras: temperatura em cada ponto
  const LB = ESTREITO ? 400 : 1000, bs = $('cpBarras'), bw = (LB - 40) / N, fo = ESTREITO ? 3 : 5;
  bs.setAttribute('viewBox', `0 0 ${LB} 144`);
  const by = t => 118 - (t - 25) * 3.2;
  [30, 40, 50].forEach(t => { el(bs, 'line', { x1: 34, x2: LB, y1: by(t), y2: by(t), class: 'eixo' }); el(bs, 'text', { x: 26, y: by(t) + 5, 'text-anchor': 'end' }, t); });
  const bar = P.map((p, i) => { const r = el(bs, 'rect', { x: 38 + i * bw, y: by(p.ts), width: bw - fo, height: 118 - by(p.ts), rx: 2, class: 'b ' + p.sol }); el(r, 'title', {}, `${PT} ${i}: ${fmt(p.ts)} °C, ${LUZ[p.sol]}`); r.addEventListener('click', () => ir(i)); if (i % (ESTREITO ? 6 : 3) === 0) el(bs, 'text', { x: 38 + i * bw + (bw - fo) / 2, y: 138, 'text-anchor': 'middle' }, i); return r; });

  // foto com a térmica por cima
  const cx = $('cpFoto'), faixa = $('cpFaixa'), alvo = $('cpAlvo'), dica = $('cpDica');
  const corte = v => { v = Math.max(0, Math.min(100, v)); cx.style.setProperty('--corte', v + '%'); faixa.value = v; };
  faixa.addEventListener('input', () => corte(+faixa.value));
  const pos = e => { const r = cx.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  let arrasta = false;
  cx.addEventListener('pointerdown', e => { arrasta = true; cx.setPointerCapture(e.pointerId); corte(pos(e)[0] * 100); });
  cx.addEventListener('pointermove', e => {
    const [u, v] = pos(e); if (arrasta) corte(u * 100);
    const t = u >= 0 && u < 1 && v >= 0 && v < 1 ? ler(atual, u, v) : null;
    dica.hidden = t == null || arrasta || e.pointerType === 'touch';
    if (!dica.hidden) { dica.textContent = (t <= 10 ? tr('abaixo de 10', 'below 10') : fmt(t, 0)) + ' °C'; dica.style.left = Math.max(8, Math.min(92, u * 100)) + '%'; dica.style.top = Math.max(12, v * 100) + '%'; }
  });
  ['pointerup', 'pointercancel'].forEach(n => cx.addEventListener(n, () => arrasta = false));
  cx.addEventListener('pointerleave', () => dica.hidden = true);

  function ir(i) {
    atual = (i + N) % N; const p = P[atual], k = String(atual).padStart(2, '0');
    $('cpImgFoto').src = `${BASE}img/foto-${k}.webp`; $('cpImgTerm').src = `${BASE}img/termica-${k}.webp`;
    $('cpImgFoto').alt = `${tr('Foto do ponto', 'Photo of point')} ${atual}: ${NOME[p.pav].toLowerCase()} ${LUZ[p.sol]}`;
    $('cpTit').textContent = `${PT} ${atual} ${tr('de', 'of')} ${N - 1}`;
    $('cpSub').textContent = `${NOME[p.pav]} ${LUZ[p.sol]}`;
    alvo.style.left = p.x + '%'; alvo.style.top = p.y + '%'; alvo.classList.toggle('esq', p.x > 60);
    alvo.firstElementChild.textContent = fmt(p.ts) + ' °C'; dica.hidden = true;
    bol.forEach((c, j) => { c.classList.toggle('ativo', j === atual); c.setAttribute('r', j === atual ? 19 : 11); }); bar.forEach((r, j) => r.classList.toggle('ativo', j === atual));
    [1, N - 1].forEach(d => { const n = String((atual + d) % N).padStart(2, '0'); new Image().src = `${BASE}img/foto-${n}.webp`; new Image().src = `${BASE}img/termica-${n}.webp`; });
  }
  $('cpAnt').onclick = () => ir(atual - 1); $('cpProx').onclick = () => ir(atual + 1);
  document.querySelectorAll('.cp-ir').forEach(b => b.addEventListener('click', () => { ir(+b.dataset.p); $('caminhada').scrollIntoView(); }));
  corte(50); ir(24);

  // pontos: sol x sombra, 13h x 19h
  const LG = ESTREITO ? 400 : 1000, g = $('cpPontos'), gx = t => 22 + (t - 20) * (LG - 48) / 40;
  g.setAttribute('viewBox', `0 0 ${LG} 304`);
  const LIN = [[tr('Asfalto ao sol', 'Asphalt in the sun'), p => p.sol === 'sol' && p.pav === 'asfalto'], [tr('Paralelepípedo ao sol', 'Cobblestone in the sun'), p => p.sol === 'sol' && p.pav === 'paralelepipedo'], [tr('Na sombra, qualquer pavimento', 'In the shade, any pavement'), p => p.sol === 'sombra']];
  [20, 30, 40, 50, 60].forEach(t => { el(g, 'line', { x1: gx(t), x2: gx(t), y1: 14, y2: 276, class: 'eixo' }); el(g, 'text', { x: gx(t), y: 298, 'text-anchor': 'middle' }, t + ' °C'); });
  const media = (a, k) => { a = a.filter(p => p[k] != null); return a.reduce((s, p) => s + p[k], 0) / a.length; }, grupos = [];
  LIN.forEach(([nome, f], l) => {
    const y = 62 + l * 90, a = P.filter(f), cor = l < 2 ? 'sol' : 'sombra';
    el(g, 'text', { x: 26, y: y - 26, class: 'forte' }, nome);
    const c = a.map((p, j) => [el(g, 'circle', { cx: 0, cy: y + (j % 3 - 1) * 9, r: 7, class: cor, 'fill-opacity': .6 }), p]);
    const m = el(g, 'g', { class: 'media' }); el(m, 'line', { x1: 0, x2: 0, y1: y - 20, y2: y + 20, stroke: '#1d2326', 'stroke-width': 3 }); const t = el(m, 'text', { x: 0, y: y + 38, 'text-anchor': 'middle', class: 'forte' });
    grupos.push([a, c, m, t]);
  });
  function hora(k) {
    document.querySelectorAll('#cpHora button').forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-selected', b.dataset.k === k); });
    grupos.forEach(([a, c, m, t]) => { c.forEach(([e, p]) => { e.style.opacity = p[k] == null ? 0 : 1; e.style.transform = `translateX(${gx(p[k] ?? 30)}px)`; }); const v = media(a, k); m.style.transform = `translateX(${gx(v)}px)`; t.textContent = tr('média ', 'mean ') + fmt(v, 0) + ' °C'; });
    const so = media(P.filter(p => p.sol === 'sol'), k), sb = media(P.filter(p => p.sol === 'sombra'), k);
    $('cpResumo').textContent = k === 'ts'
      ? tr(`Às 13h, os pontos ao sol têm em média ${fmt(so, 0)} °C e os pontos na sombra, ${fmt(sb, 0)} °C.`, `At 1 pm, points in the sun average ${fmt(so, 0)} °C and points in the shade, ${fmt(sb, 0)} °C.`)
      : tr(`Às 19h, os mesmos locais têm em média ${fmt(so, 0)} °C e ${fmt(sb, 0)} °C: a diferença some.`, `At 7 pm, the same places average ${fmt(so, 0)} °C and ${fmt(sb, 0)} °C: the difference is gone.`);
  }
  document.querySelectorAll('#cpHora button').forEach(b => b.onclick = () => hora(b.dataset.k));
  hora('ts');

  // índice de calor
  const LH = ESTREITO ? 400 : 960, h = $('cpAr'), hx = i => 36 + i * (LH - 48) / 26, hy = v => 250 - (v - 30) * 28;
  h.setAttribute('viewBox', `0 0 ${LH} 284`);
  el(h, 'rect', { x: 36, y: hy(32.1), width: LH - 48, height: 250 - hy(32.1), fill: '#e3efe6' });
  [30, 32, 34, 36, 38].forEach(v => { el(h, 'line', { x1: 36, x2: LH - 12, y1: hy(v), y2: hy(v), class: 'eixo' }); el(h, 'text', { x: 28, y: hy(v) + 5, 'text-anchor': 'end' }, v); });
  el(h, 'text', { x: LH - 18, y: hy(30.2), 'text-anchor': 'end' }, tr('faixa de conforto em Fortaleza', 'comfort range in Fortaleza'));
  [['hi13', '#f26b1d', tr('13h', '1 pm'), ESTREITO ? -26 : -14], ['hi19', '#36424a', tr('19h', '7 pm'), -12]].forEach(([k, cor, nome, dy]) => { el(h, 'polyline', { points: P.slice(0, 27).map((p, i) => hx(i) + ',' + hy(p[k])).join(' '), fill: 'none', stroke: cor, 'stroke-width': 3, 'stroke-linejoin': 'round' }); el(h, 'text', { x: hx(0) + 4, y: hy(P[0][k]) + dy, class: 'forte' }, nome); });
  for (let i = 0; i < 27; i += ESTREITO ? 6 : 3) el(h, 'text', { x: hx(i), y: 274, 'text-anchor': 'middle' }, i);

  // abrigo do sensor: 60 quadros pré-renderizados (o modelo 3D não é publicado)
  const ab = $('cpAbrigo'), ax = ab.getContext('2d'), fo60 = new Image(); let q = 26, ult = 0, seg = null, vis = false;
  const quadro = () => { const i = ((Math.floor(q) % 60) + 60) % 60; ax.drawImage(fo60, i % 10 * 420, (i / 10 | 0) * 420, 420, 420, 0, 0, 420, 420); };
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anda = t => { if (!vis || seg) { ult = 0; return; } if (ult) { q += (t - ult) / 130; quadro(); } ult = t; requestAnimationFrame(anda); };
  const liga = () => { if (!parado && vis && !seg) requestAnimationFrame(anda); };
  fo60.onload = () => { quadro(); new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v !== vis) { vis = v; ult = 0; liga(); } }).observe(ab); };
  fo60.src = BASE + 'img/abrigo.webp?v=1';
  ab.addEventListener('pointerdown', e => { seg = [e.clientX, q]; ab.setPointerCapture(e.pointerId); });
  ab.addEventListener('pointermove', e => { if (seg) { q = seg[1] + (e.clientX - seg[0]) / 7; quadro(); } });
  ['pointerup', 'pointercancel'].forEach(n => ab.addEventListener(n, () => { seg = null; ult = 0; liga(); }));
})();
