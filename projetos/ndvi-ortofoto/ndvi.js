/* NDVI e copas: tudo é recalculado no navegador a partir da foto infravermelha (canal R = infravermelho,
   G = vermelho, B = verde) e do atlas de alturas (R = altura/0,25 m, G = copa final/0,125 m, B = prédio). */
(function () {
  const N = 1000, base = document.currentScript.src.replace(/[^/]*$/, '');
  const cv = document.getElementById('ndMapa'), cx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const EN = document.documentElement.lang === 'en', tr = (pt, en) => EN ? en : pt;
  const num = (v, c) => { const s = v.toFixed(c).replace('-', '−'); return EN ? s : s.replace('.', ','); };
  const NDVI = [[-.2, [195, 202, 206]], [.1, [241, 241, 234]], [.25, [211, 228, 166]], [.5, [95, 168, 90]], [.75, [20, 83, 45]]];
  const ALT = [[0, [241, 241, 234]], [3, [205, 214, 219]], [10, [143, 163, 174]], [30, [54, 66, 74]], [60, [22, 28, 32]]];
  const COPA = [[2, [196, 224, 138]], [8, [95, 168, 90]], [15, [20, 83, 45]]];
  const C = { arv: [47, 143, 78], gra: [196, 224, 138], alt: [143, 163, 174] };
  const css = c => 'rgb(' + c.map(Math.round) + ')';
  function rampa(s, v) {
    if (v <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) if (v <= s[i][0]) {
      const t = (v - s[i - 1][0]) / (s[i][0] - s[i - 1][0]), a = s[i - 1][1], b = s[i][1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    return s[s.length - 1][1];
  }
  const tabela = (s, a, b) => Array.from({ length: 512 }, (_, i) => rampa(s, a + (b - a) * i / 511));
  const tN = tabela(NDVI, -1, 1), tA = tabela(ALT, 0, 64), tC = tabela(COPA, 0, 32);
  const grad = (s, a, b) => 'linear-gradient(90deg,' + s.filter(p => p[0] >= a && p[0] <= b).map(p => css(p[1]) + ' ' + (p[0] - a) / (b - a) * 100 + '%') + ')';
  const VISTAS = {
    foto: { t: tr('A foto infravermelha', 'The infrared photo'), p: tr('O infravermelho aparece em vermelho. Quanto mais vivo o vermelho, mais a planta reflete. Telhado de cerâmica fica amarelado, e o asfalto, cinza-azulado.', 'Infrared is shown in red. The brighter the red, the more the plant reflects. Clay roofs look yellowish, and asphalt looks blue-grey.') },
    ndvi: { t: tr('O índice de vegetação', 'The vegetation index'), p: tr('O que é planta fica verde. Só que a grama e a copa ficam da mesma cor: o NDVI não sabe a altura das coisas.', 'Plants turn green. But grass and canopy get the same colour: the NDVI does not know how tall things are.') },
    altura: { t: tr('A altura acima do chão', 'Height above the ground'), p: tr('Aqui acontece o contrário: o laser vê tudo o que é alto, mas não sabe se é prédio ou árvore.', 'Here it is the other way round: the laser sees everything that is tall, but does not know whether it is a building or a tree.') },
    juntos: { t: tr('Os dois juntos', 'Both together'), p: tr('Verde e alto ao mesmo tempo é árvore. Mexa nos cortes e veja o que entra e o que sai.', 'Green and tall at the same time is a tree. Move the thresholds and see what comes in and what drops out.') },
    copa: { t: tr('O mapa de copas', 'The canopy map'), p: tr('O resultado depois da limpeza. Cada ponto guarda a altura da copa em metros, e o resto vale zero.', 'The result after the clean-up. Each point stores the canopy height in metres, and everything else is zero.') }
  };
  let bairro = 'coco', vista = 'foto', dados = {}, pedido = 0;
  function pixels(url) {
    return new Promise((ok, erro) => {
      const im = new Image();
      im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); ok(g.getImageData(0, 0, N, N).data); };
      im.onerror = erro; im.src = url;
    });
  }
  async function carregar(b) {
    if (!dados[b]) {
      const [f, a] = await Promise.all([pixels(base + 'foto-' + b + '.webp'), pixels(base + 'altura-' + b + '.webp')]);
      const nd = new Float32Array(N * N);
      for (let i = 0, j = 0; i < nd.length; i++, j += 4) nd[i] = (f[j] - f[j + 1]) / Math.max(f[j] + f[j + 1], 1);
      dados[b] = { f, a, nd };
    }
    return dados[b];
  }
  async function desenhar() {
    const meu = ++pedido;
    let d;
    try { d = await carregar(bairro); } catch (e) { $('ndTexto').textContent = tr('Não foi possível carregar as imagens. Abra a página por um servidor (Live Server).', 'The images could not be loaded. Open the page through a server (Live Server).'); return; }
    if (meu !== pedido) return;
    const lim = +$('ndLim').value, hm = +$('ndAlt').value, im = cx.createImageData(N, N), o = im.data;
    let arv = 0, gra = 0, alt = 0, copa = 0, soma = 0;
    for (let i = 0, j = 0; i < N * N; i++, j += 4) {
      const v = d.nd[i], h = d.a[j] * .25, k = d.a[j + 1] * .125;
      let c;
      if (vista === 'foto') c = [d.f[j], d.f[j + 1], d.f[j + 2]];
      else if (vista === 'ndvi') c = tN[Math.round((v + 1) / 2 * 511)];
      else if (vista === 'altura') c = tA[Math.min(511, Math.round(h / 64 * 511))];
      else {
        const z = 150 + (d.f[j] + d.f[j + 1] + d.f[j + 2]) / 3 * .4; c = [z, z + 2, z + 3];
        if (vista === 'juntos') {
          if (v >= lim && h >= hm && h <= 30) { c = C.arv; arv++; }
          else if (v >= lim && h < hm) { c = C.gra; gra++; }
          else if (h >= hm) { c = C.alt; alt++; }
        } else if (k > 0) { c = tC[Math.min(511, Math.round(k / 32 * 511))]; copa++; soma += k; }
      }
      o[j] = c[0]; o[j + 1] = c[1]; o[j + 2] = c[2]; o[j + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    const V = VISTAS[vista], pc = n => num(n / N / N * 100, 1) + '%';
    $('ndTitulo').textContent = V.t; $('ndTexto').textContent = V.p;
    document.querySelectorAll('.nd-ctrl').forEach(e => e.hidden = vista !== 'juntos');
    $('ndLimV').textContent = num(lim, 2); $('ndAltV').textContent = num(hm, 1) + ' m';
    $('ndVoltar').hidden = vista !== 'juntos' || (lim === .15 && hm === 2);
    const li = (c, n, v) => `<li><i style="background:${css(c)}"></i>${n}<b>${v}</b></li>`;
    const esc = (g, a, b, c) => `<div class="lz-escala" style="background:${g}"></div><div class="lz-escala-num"><span>${a}</span><span>${b}</span><span>${c}</span></div>`;
    $('ndLeg').innerHTML =
      vista === 'juntos' ? '<ul class="nd-leg">' + li(C.arv, tr('Verde e alto: árvore', 'Green and tall: tree'), pc(arv)) + li(C.gra, tr('Verde e baixo: grama, arbusto', 'Green and low: grass, shrub'), pc(gra)) + li(C.alt, tr('Alto, sem ser árvore: construção', 'Tall, not a tree: building'), pc(alt)) + '</ul>' :
      vista === 'copa' ? '<ul class="nd-leg">' + li(C.arv, tr('Área coberta por copas', 'Area covered by canopy'), pc(copa)) + li(rampa(COPA, 5), tr('Altura média da copa', 'Mean canopy height'), num(soma / Math.max(copa, 1), 1) + ' m') + '</ul>' + esc(grad(COPA, 2, 15), '2 m', '', tr('15 m ou mais', '15 m or more')) :
      vista === 'ndvi' ? esc(grad(NDVI, -.2, .75), tr('−0,2', '−0.2'), 'NDVI', tr('0,75', '0.75')) :
      vista === 'altura' ? esc(grad(ALT, 0, 60), '0', tr('altura', 'height'), tr('60 m ou mais', '60 m or more')) : '';
    cv.setAttribute('aria-label', V.t + tr(', recorte de 500 m no ', ', 500 m clip in ') + (bairro === 'coco' ? 'Cocó' : 'Pirambu'));
  }
  function abas(id, attr, f) {
    const bs = [...$(id).querySelectorAll('button')];
    bs.forEach(b => b.addEventListener('click', () => {
      bs.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      f(b.dataset[attr]); $('ndDica').hidden = true; desenhar();
    }));
  }
  abas('ndBairro', 'b', v => bairro = v); abas('ndVista', 'v', v => vista = v);
  let quadro = 0;
  ['ndLim', 'ndAlt'].forEach(i => $(i).addEventListener('input', () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(desenhar); }));
  $('ndVoltar').addEventListener('click', () => { $('ndLim').value = .15; $('ndAlt').value = 2; desenhar(); });
  cv.addEventListener('pointermove', e => {
    const d = dados[bairro]; if (!d) return;
    const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x, q = $('ndDica');
    q.textContent = 'NDVI ' + num(d.nd[i], 2) + ' · ' + (d.a[i * 4] === 255 ? tr('mais de 63 m', 'over 63 m') : num(d.a[i * 4] * .25, 1) + ' m');
    q.hidden = false; q.style.left = Math.min(Math.max(x / N * r.width, 80), r.width - 80) + 'px'; q.style.top = y / N * r.height + (y < 90 ? 60 : 0) + 'px';
  });
  cv.addEventListener('pointerleave', () => $('ndDica').hidden = true);
  desenhar();
})();
