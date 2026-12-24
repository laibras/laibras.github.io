/* Guia da forma dos agregados. Dados em dados.js (FORMA).
   Usado pelas páginas PT e EN: tr('português', 'inglês') escolhe pelo lang do <html>. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const EN = document.documentElement.lang === 'en';
  const tr = (pt, en) => EN ? en : pt;
  const num = (v, d) => v.toLocaleString(EN ? 'en-US' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- Pedra em 3D: um único WebGL desenha todas, copiadas para cada canvas ---------- */
  const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
  const FRAG = `
precision highp float;
uniform vec2 res, foco; uniform vec3 eixos; uniform mat3 rot;
uniform float ang, tex, zoom;
float h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float rugas(vec3 p){
  float s = 0., a = .5; p = p * 9. + 7.;
  for (int k = 0; k < 5; k++) { s += a * ruido(p); p = p * 2.07 + 3.1; a *= .56; }
  return s;
}
float plano(vec3 q, vec3 n, float d){ return dot(q, normalize(n)) - d; }
float macro(vec3 p){
  vec3 q = p / eixos;
  float bola = length(q) - 1.;
  float m = max(plano(q, vec3(1,.12,.1), .86), plano(q, vec3(-1,.2,-.12), .88));
  m = max(m, plano(q, vec3(.1,1,.14), .84));   m = max(m, plano(q, vec3(-.16,-1,.1), .85));
  m = max(m, plano(q, vec3(.08,-.1,1), .82));  m = max(m, plano(q, vec3(.1,.16,-1), .84));
  m = max(m, plano(q, vec3(1,1,.7), .98));     m = max(m, plano(q, vec3(-1,.9,.9), 1.));
  m = max(m, plano(q, vec3(.9,-1,.5), 1.));    m = max(m, plano(q, vec3(-.8,-.9,.95), .97));
  m = max(m, plano(q, vec3(.7,.6,-1), 1.));    m = max(m, plano(q, vec3(-.9,-.5,-.9), .98));
  m = max(m, plano(q, vec3(.1,-1,-.9), 1.));   m = max(m, plano(q, vec3(-.3,1,-.8), 1.));
  return mix(bola, m, ang) * min(eixos.x, min(eixos.y, eixos.z));
}
float mapa(vec3 p){
  float d = macro(p);
  if (d < .06) d -= tex * .045 * (rugas(p) - .5);
  return d;
}
void main(){
  vec2 uv = (2. * gl_FragCoord.xy - res) / res.y / zoom + foco;
  vec3 ro = rot * vec3(uv, 3.), rd = rot * vec3(0., 0., -1.);
  vec3 fundo = vec3(.914, .933, .941);
  float t = 1., d = 1.;
  for (int k = 0; k < 150; k++) { d = mapa(ro + rd * t); if (d < .0006 || t > 5.) break; t += d * .62; }
  if (t > 5. || d > .01) { gl_FragColor = vec4(fundo, 1.); return; }
  vec3 p = ro + rd * t;
  vec2 e = vec2(max(.0022, .0045 / zoom), 0.);
  vec3 n = normalize(vec3(mapa(p + e.xyy) - mapa(p - e.xyy), mapa(p + e.yxy) - mapa(p - e.yxy), mapa(p + e.yyx) - mapa(p - e.yyx)));
  vec3 l1 = rot * normalize(vec3(-.55, .75, .6)), l2 = rot * normalize(vec3(.8, -.1, .5));
  float luz = .30 + .72 * max(dot(n, l1), 0.) + .20 * max(dot(n, l2), 0.);
  float brilho = (1. - tex) * .16 * pow(max(dot(n, normalize(l1 - rd)), 0.), 24.);
  vec3 cor = vec3(.50, .56, .60) * (1. + tex * .35 * (rugas(p * 1.7) - .5));
  gl_FragColor = vec4(cor * luz + brilho, 1.);
}`;
  const Pedra = (function () {
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([tipo, src]) => {
      const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
    });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = {}; ['res', 'foco', 'eixos', 'rot', 'ang', 'tex', 'zoom'].forEach(k => u[k] = gl.getUniformLocation(pr, k));
    return function (alvo, o) {
      const w = alvo.width, h = alvo.height;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      const cy = Math.cos(o.gy), sy = Math.sin(o.gy), cx = Math.cos(o.gx), sx = Math.sin(o.gx);
      gl.uniformMatrix3fv(u.rot, false, [cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx]);
      gl.uniform2f(u.res, w, h); gl.uniform2fv(u.foco, o.foco || [0, 0]); gl.uniform3fv(u.eixos, o.eixos);
      gl.uniform1f(u.ang, o.ang); gl.uniform1f(u.tex, o.tex); gl.uniform1f(u.zoom, o.zoom || 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      alvo.getContext('2d').drawImage(cv, 0, 0);
    };
  })();
  if (!Pedra) document.querySelectorAll('.fa-sem3d').forEach(e => { e.hidden = false; });

  // junta vários pedidos num só desenho por quadro
  function pintor(alvo, o) {
    let espera = false;
    return function () {
      if (!Pedra || espera) return;
      espera = true;
      requestAnimationFrame(() => { espera = false; Pedra(alvo, o); if (o.caixa) caixa3d(alvo, o); });
    };
  }
  // caixa em volta da partícula, com o nome das três medidas
  function caixa3d(alvo, o) {
    const c = alvo.getContext('2d'), h = alvo.height, w = alvo.width;
    const cy = Math.cos(o.gy), sy = Math.sin(o.gy), cx = Math.cos(o.gx), sx = Math.sin(o.gx);
    const e = o.eixos.map(v => v * .95);
    const tela = p => { const q = [p[0] * e[0], p[1] * e[1], p[2] * e[2]];
      return [w / 2 + (cy * q[0] - sy * q[2]) * o.zoom * h / 2, h / 2 - (sy * sx * q[0] + cx * q[1] + cy * sx * q[2]) * o.zoom * h / 2]; };
    const olho = [sy * cx, -sx, cy * cx].map(v => v < 0 ? -1 : 1);   // canto da caixa mais perto de quem olha
    c.strokeStyle = '#f26b1d'; c.lineWidth = 3; c.lineJoin = 'round';
    c.font = '600 26px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const rotulos = [];
    for (let k = 0; k < 3; k++) for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const i = (k + 1) % 3, j = (k + 2) % 3;
      if (a !== olho[i] && b !== olho[j]) continue;                  // arestas escondidas atrás
      const p = [0, 0, 0], q = [0, 0, 0]; p[k] = -1; q[k] = 1; p[i] = q[i] = a; p[j] = q[j] = b;
      const P = tela(p), Q = tela(q);
      c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(Q[0], Q[1]); c.stroke();
      if ((a === olho[i]) !== (b === olho[j])) rotulos.push([k, (P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, Math.hypot(P[0] - Q[0], P[1] - Q[1])]);
    }
    // cada medida é escrita na aresta de fora: a mais baixa (comprimento e espessura) ou a mais à direita (largura)
    [tr('comprimento', 'length'), tr('largura', 'width'), tr('espessura', 'thickness')].forEach((nome, k) => {
      const r = rotulos.filter(t => t[0] === k).sort((s, t) => k === 1 ? t[1] - s[1] : t[2] - s[2])[0];
      if (!r || r[3] < 30) return;
      const lw = c.measureText(nome).width + 18, x = Math.max(lw / 2 + 4, Math.min(w - lw / 2 - 4, r[1])), y = Math.max(20, Math.min(h - 20, r[2]));
      c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(x - lw / 2, y - 18, lw, 36);
      c.fillStyle = '#1d2326'; c.fillText(nome, x, y + 1);
    });
  }
  function girar(alvo, o, pintar) {
    let ult = null;
    alvo.addEventListener('pointerdown', e => { ult = [e.clientX, e.clientY]; alvo.setPointerCapture(e.pointerId); });
    alvo.addEventListener('pointermove', e => {
      if (!ult) return;
      o.gy -= (e.clientX - ult[0]) * .01;
      o.gx = Math.max(-1.5, Math.min(1.5, o.gx - (e.clientY - ult[1]) * .01));
      ult = [e.clientX, e.clientY]; pintar();
    });
    ['pointerup', 'pointercancel'].forEach(n => alvo.addEventListener(n, () => { ult = null; }));
    alvo.addEventListener('keydown', e => {
      const k = { ArrowLeft: [0, .15], ArrowRight: [0, -.15], ArrowUp: [.15, 0], ArrowDown: [-.15, 0] }[e.key];
      if (!k) return;
      e.preventDefault(); o.gx = Math.max(-1.5, Math.min(1.5, o.gx + k[0])); o.gy += k[1]; pintar();
    });
  }

  /* ---------- 1. Três distâncias ---------- */
  const BASE = { eixos: [1, .72, .6], ang: .85, tex: .8, gx: -.42, gy: .5 };
  if (Pedra) {
    Pedra($('faLonge'), Object.assign({ zoom: .8 }, BASE));
    Pedra($('faPerto'), Object.assign({ zoom: 2.5, foco: [.62, .3] }, BASE));
    Pedra($('faLupa'), Object.assign({ zoom: 8, foco: [.12, .1] }, BASE));
  }

  /* ---------- 2. Forma ---------- */
  const forma = { eixos: [1, .75, .6], ang: .6, tex: .5, gx: -.45, gy: .55, zoom: .78, caixa: true };
  const pintaForma = pintor($('faForma'), forma);
  girar($('faForma'), forma, pintaForma);
  const LIM = 2 / 3, MIN = .2;
  const mx = v => 52 + (v - MIN) / (1 - MIN) * 340, my = v => 352 - (v - MIN) / (1 - MIN) * 340;
  const NOMES = { cubica: tr('Cúbica', 'Cubic'), lamelar: tr('Lamelar', 'Flat'), along: tr('Alongada', 'Elongated'), ambas: tr('Lamelar e alongada', 'Flat and elongated') };
  const classe = (a, b) => a >= LIM ? (b >= LIM ? 'cubica' : 'lamelar') : (b >= LIM ? 'along' : 'ambas');
  (function () {
    const rot = (k, x, y) => `<text class="cl" data-c="${k}" x="${x}" y="${y}" text-anchor="middle">${NOMES[k]}</text>`;
    $('faMapa').innerHTML =
      `<rect x="52" y="12" width="340" height="340" fill="#f7f7f7"/>
       <rect id="faZona" fill="#ffe6d6"/>
       <path d="M${mx(LIM)} 12V352M52 ${my(LIM)}H392" stroke="#a3b4be" stroke-dasharray="5 5"/>
       <rect x="52" y="12" width="340" height="340" fill="none" stroke="#c9d0d4"/>` +
      FORMA.dims.map(d => `<circle cx="${mx(d[0]).toFixed(1)}" cy="${my(Math.min(1, d[1])).toFixed(1)}" r="3" fill="#36424a" opacity=".38"/>`).join('') +
      rot('along', mx(.433), 32) + rot('cubica', mx(.833), 32) + rot('ambas', mx(.433), 342) + rot('lamelar', mx(.833), 342) +
      `<text x="222" y="382" text-anchor="middle">${tr('largura ÷ comprimento', 'width ÷ length')} →</text>
       <text transform="translate(18 182) rotate(-90)" text-anchor="middle">${tr('espessura ÷ largura', 'thickness ÷ width')} →</text>
       <text x="52" y="368" text-anchor="middle">${num(MIN, 1)}</text><text x="392" y="368" text-anchor="middle">1</text>
       <text x="44" y="356" text-anchor="end">${num(MIN, 1)}</text><text x="44" y="18" text-anchor="end">1</text>
       <circle id="faPonto" r="9" fill="#f26b1d" stroke="#fff" stroke-width="2.5"/>`;
  })();
  function atualForma() {
    const a = +$('faLarg').value, b = +$('faEsp').value, I = a, S = a * b, c = classe(a, b);
    forma.eixos = [1, I, S]; pintaForma();
    $('faLargV').textContent = num(a, 2); $('faEspV').textContent = num(b, 2);
    $('faPonto').setAttribute('cx', mx(a)); $('faPonto').setAttribute('cy', my(b));
    const z = $('faZona'), dir = a >= LIM, cima = b >= LIM;
    z.setAttribute('x', dir ? mx(LIM) : 52); z.setAttribute('width', dir ? 392 - mx(LIM) : mx(LIM) - 52);
    z.setAttribute('y', cima ? 12 : my(LIM)); z.setAttribute('height', cima ? my(LIM) - 12 : 352 - my(LIM));
    document.querySelectorAll('#faMapa .cl').forEach(t => t.classList.toggle('on', t.dataset.c === c));
    $('faClasse').textContent = NOMES[c];
    $('faEsf').textContent = num(Math.cbrt(S * I), 2);   // (S·I/L²)^(1/3), com L = 1
  }
  ['faLarg', 'faEsp'].forEach(id => $(id).addEventListener('input', atualForma));
  (function () {
    const m = $('faMapa'); let on = false;
    const ir = e => {
      const r = m.getBoundingClientRect(), k = 400 / r.width;
      const v = (p, o, s) => Math.max(MIN, Math.min(1, MIN + s * (p - o) / 340 * (1 - MIN)));
      $('faLarg').value = v((e.clientX - r.left) * k, 52, 1); $('faEsp').value = v((e.clientY - r.top) * k, 352, -1);
      atualForma();
    };
    m.addEventListener('pointerdown', e => { on = true; m.setPointerCapture(e.pointerId); ir(e); });
    m.addEventListener('pointermove', e => { if (on) ir(e); });
    ['pointerup', 'pointercancel'].forEach(n => m.addEventListener(n, () => { on = false; }));
  })();
  atualForma();

  /* ---------- 3. Angularidade: contorno real, gasto aos poucos ---------- */
  const N = 160;
  function reamostrar(pts, n) {
    const f = pts.concat([pts[0]]), s = [0];
    for (let i = 1; i < f.length; i++) s.push(s[i - 1] + Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1]));
    const L = s[s.length - 1], out = [];
    for (let i = 0, j = 0; i < n; i++) {
      const t = L * i / n; while (s[j + 1] < t) j++;
      const k = (t - s[j]) / (s[j + 1] - s[j] || 1);
      out.push([f[j][0] + (f[j + 1][0] - f[j][0]) * k, f[j][1] + (f[j + 1][1] - f[j][1]) * k]);
    }
    return out;
  }
  function suavizar(p, sg) {
    const n = p.length, r = Math.min(n >> 1, Math.ceil(sg * 3)), w = []; let tot = 0;
    for (let k = -r; k <= r; k++) { const g = Math.exp(-k * k / (2 * sg * sg)); w.push(g); tot += g; }
    return p.map((_, i) => {
      let x = 0, y = 0;
      for (let k = -r; k <= r; k++) { const q = p[(i + k + 2 * n) % n], g = w[k + r]; x += g * q[0]; y += g * q[1]; }
      return [x / tot, y / tot];
    });
  }
  const caixa = p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const orig = reamostrar(FORMA.contorno, N), cx0 = caixa(orig);
  function gasto(sg) {   // mantém comprimento e largura, para mudar só os cantos
    const p = suavizar(orig, sg), c = caixa(p);
    return reamostrar(p.map(q => [
      cx0[0] + (q[0] - c[0]) / (c[2] - c[0]) * (cx0[2] - cx0[0]),
      cx0[1] + (q[1] - c[1]) / (c[3] - c[1]) * (cx0[3] - cx0[1])]), N);
  }
  function viradas(p) {
    const dir = p.map((q, i) => { const r = p[(i + 1) % N]; return Math.atan2(r[1] - q[1], r[0] - q[0]); });
    return p.map((_, i) => {   // direção 3 pontos à frente menos a atual, atribuída ao meio do trecho
      const a = dir[(i - 2 + N) % N], b = dir[(i + 1) % N];
      return Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) * 180 / Math.PI;
    });
  }
  const cor = g => { const k = Math.min(1, Math.max(0, (g - 12) / 45)), m = (a, b) => Math.round(a + (b - a) * k); return `rgb(${m(143, 242)},${m(163, 107)},${m(174, 29)})`; };
  function atualAng() {
    const d = +$('faGasto').value, p = gasto(1.1 + Math.pow(d, 1.6) * 9), v = viradas(p);
    const lar = cx0[2] - cx0[0], alt = cx0[3] - cx0[1], e = Math.min(300 / lar, 230 / alt);
    const X = q => 200 + (q[0] - (cx0[0] + cx0[2]) / 2) * e, Y = q => 150 + (q[1] - (cx0[1] + cx0[3]) / 2) * e;
    const f = x => x.toFixed(1);
    let s = '<path fill="#36424a" d="M' + p.map(q => f(X(q)) + ' ' + f(Y(q))).join('L') + 'Z"/>', g = '';
    p.forEach((q, i) => {
      const r = p[(i + 1) % N], c = cor(v[i]);
      s += `<path d="M${f(X(q))} ${f(Y(q))}L${f(X(r))} ${f(Y(r))}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      const h = Math.min(v[i], 100) * 2.1;
      g += `<rect x="${f(40 + i * 350 / N)}" y="${f(250 - h)}" width="${f(350 / N - .4)}" height="${f(h)}" fill="${c}"/>`;
    });
    $('faCont').innerHTML = s + `<circle cx="${f(X(p[0]))}" cy="${f(Y(p[0]))}" r="6" fill="#fff" stroke="#1d2326" stroke-width="2"/>`;
    $('faGraf').innerHTML = [0, 30, 60, 90].map(t => `<path d="M40 ${250 - t * 2.1}H390" stroke="#e1e3df"/><text x="34" y="${254 - t * 2.1}" text-anchor="end">${t}°</text>`).join('') + g +
      '<circle cx="40" cy="250" r="6" fill="#fff" stroke="#1d2326" stroke-width="2"/><text x="215" y="278" text-anchor="middle">' + tr('uma volta pelo contorno', 'one lap around the outline') + ' →</text><text x="40" y="22">' + tr('mudança de direção', 'change of direction') + '</text>';
    $('faMaior').textContent = num(Math.max(...v), 0) + '°';
  }
  $('faGasto').addEventListener('input', atualAng); atualAng();

  /* ---------- Classes: Al-Rousan (2004) e Ibiapina (2018) / DNIT 432/2020, Anexo D ---------- */
  const ANGULOS = tr(['Arredondado', 'Subarredondado', 'Subangular', 'Angular'], ['Rounded', 'Sub-rounded', 'Sub-angular', 'Angular']);
  const FORMAS2D = tr(['Circular', 'Semicircular', 'Semialongado', 'Alongado'], ['Circular', 'Semi-circular', 'Semi-elongated', 'Elongated']);
  const CLASSES = {
    tx: { min: 0, max: 1000, passo: 5, dec: 0, ini: 500, nome: tr('Índice de textura', 'Texture index'),
      a: [[165, 275, 350, 460], tr(['Polido', 'Macio', 'Baixa rugosidade', 'Rugosidade moderada', 'Alta rugosidade'], ['Polished', 'Smooth', 'Low roughness', 'Moderate roughness', 'High roughness'])],
      b: [[260, 440, 600, 825], tr(['Polido', 'Macio', 'Pouco rugoso', 'Moderadamente rugoso', 'Muito rugoso'], ['Polished', 'Smooth', 'Slightly rough', 'Moderately rough', 'Very rough'])] },
    ang: { min: 0, max: 10000, passo: 50, dec: 0, ini: 2000, nome: tr('Índice de angularidade', 'Angularity index'),
      a: [[2100, 4000, 5400], ANGULOS],
      b: [[1260, 4080, 7180], ANGULOS] },
    esf: { min: 0.2, max: 1, passo: 0.01, dec: 2, ini: 0.75, nome: tr('Esfericidade', 'Sphericity'),
      a: [[0.6, 0.7, 0.8], tr(['Achatado/alongado', 'Baixa esfericidade', 'Esfericidade moderada', 'Alta esfericidade'], ['Flat/elongated', 'Low sphericity', 'Moderate sphericity', 'High sphericity'])],
      b: [[0.5, 0.7, 0.9], tr(['Achatado/alongado', 'Pouco esférico', 'Moderadamente esférico', 'Muito esférico'], ['Flat/elongated', 'Slightly spherical', 'Moderately spherical', 'Very spherical'])] },
    f2d: { min: 0, max: 20, passo: 0.1, dec: 1, ini: 6, nome: tr('Forma 2D', 'Form 2D'),
      a: [[6.5, 8, 10.5], FORMAS2D], b: [[4, 11, 15.5], FORMAS2D] }
  };
  const posto = (v, lim) => lim.filter(x => v >= x).length;

  /* ---------- 4. Textura ---------- */
  function atualTex(i) {
    const t = FORMA.fotos[i], n = t.linha.length;
    $('faFoto').src = $('faFoto').dataset.pasta + t.img;
    $('faPerfil').innerHTML = [0, 255].map(y => `<path d="M70 ${240 - y * .8}H390" stroke="#e1e3df"/>`).join('') +
      '<text x="63" y="245" text-anchor="end">' + tr('preto', 'black') + '</text><text x="63" y="41" text-anchor="end">' + tr('branco', 'white') + '</text>' +
      '<path fill="none" stroke="#f26b1d" stroke-width="1.8" stroke-linejoin="round" d="M' +
      t.linha.map((v, k) => (70 + k * 320 / (n - 1)).toFixed(1) + ' ' + (240 - v * .8).toFixed(1)).join('L') + '"/>' +
      '<text x="230" y="268" text-anchor="middle">' + tr('posição na linha laranja da foto', 'position along the orange line') + ' →</text>';
    $('faIndice').textContent = num(t.tx, 0);
    $('faIndiceCl').textContent = CLASSES.tx.b[1][posto(t.tx, CLASSES.tx.b[0])];
    document.querySelectorAll('#faTexAbas button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
  }
  document.querySelectorAll('#faTexAbas button').forEach((b, i) => b.addEventListener('click', () => atualTex(i)));
  atualTex(0);

  /* ---------- 5. Monte a sua ---------- */
  const EIXOS = { cubica: [.86, .8, .76], lamelar: [1, .84, .3], along: [1.08, .5, .46] };
  const esc = { f: 'cubica', a: '1', t: '1' };
  const monte = { eixos: EIXOS.cubica, ang: 1, tex: 1, gx: -.5, gy: .55, zoom: .92 };
  const pintaMonte = pintor($('faMonte'), monte);
  girar($('faMonte'), monte, pintaMonte);
  const FRASE = {
    '11': tr('Cantos vivos e superfície áspera: lembra uma pedra recém-britada.', 'Sharp corners and a rough surface: like freshly crushed stone.'),
    '00': tr('Sem cantos e lisa: lembra um seixo de rio, rolado pela água.', 'No corners and smooth: like a river pebble, rolled by the water.'),
    '10': tr('Parece contradição, mas existe: uma rocha de cristais muito finos pode quebrar com cantos vivos e faces lisas.', 'It sounds like a contradiction, but it exists: a very fine-grained rock can break with sharp corners and smooth faces.'),
    '01': tr('Também é possível: os cantos já se gastaram, mas de perto a superfície continua áspera.', 'Also possible: the corners have worn away, but up close the surface is still rough.')
  };
  function atualMonte() {
    monte.eixos = EIXOS[esc.f]; monte.ang = +esc.a; monte.tex = +esc.t; pintaMonte();
    $('faNome').innerHTML = `<b>${NOMES[esc.f]}, ${esc.a === '1' ? tr('angulosa', 'angular') : tr('arredondada', 'rounded')} ${tr('e', 'and')} ${esc.t === '1' ? tr('áspera', 'rough') : tr('lisa', 'smooth')}</b><span>${FRASE[esc.a + esc.t]}</span>`;
    document.querySelectorAll('#faOps button').forEach(b => { const on = esc[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  document.querySelectorAll('#faOps button').forEach(b => b.addEventListener('click', () => { esc[b.dataset.k] = b.dataset.v; atualMonte(); }));
  atualMonte();

  /* ---------- 6. Do número ao nome ---------- */
  let prop = 'tx';
  function montarClasses(p) {
    prop = p; const C = CLASSES[p], pc = v => (v - C.min) / (C.max - C.min) * 100;
    [['faBarA', C.a], ['faBarB', C.b]].forEach(([id, [lim, nomes]]) => {
      const f = [C.min].concat(lim, [C.max]);
      $(id).innerHTML = nomes.map((n, i) => `<i style="left:${pc(f[i])}%;width:${pc(f[i + 1]) - pc(f[i])}%" title="${n}"></i>`).join('') +
        lim.map((v, i) => `<s${i % 2 ? ' class="b"' : ''} style="left:${pc(v)}%">${num(v, C.dec && 1)}</s>`).join('') + '<u></u>';
    });
    const miudos = p === 'f2d', pilha = {};
    if (miudos) {   // são centenas de partículas: uma barra por faixa de valor, em vez de um ponto por partícula
      FORMA.valores[p].forEach(v => { const k = Math.floor(pc(v) / 1.25); pilha[k] = (pilha[k] || 0) + 1; });
      const topo = Math.max(...Object.values(pilha));
      $('faPts').innerHTML = Object.entries(pilha).map(([k, n]) => `<b style="left:${k * 1.25}%;height:${n / topo * 100}%"></b>`).join('');
      $('faPts').style.height = '84px';
    } else $('faPts').innerHTML = FORMA.valores[p].map(v => {
      const k = Math.round(pc(v) / 1.25), n = pilha[k] = (pilha[k] || 0) + 1;
      return `<i data-v="${v}" style="left:${k * 1.25}%;bottom:${(n - 1) * 7}px"></i>`;
    }).join('');
    if (!miudos) $('faPts').style.height = Math.max(...Object.values(pilha)) * 7 + 6 + 'px';
    $('faLegPontos').hidden = miudos; $('faLegBarras').hidden = !miudos;
    const r = $('faVal'); r.min = C.min; r.max = C.max; r.step = C.passo; r.value = C.ini;
    document.querySelectorAll('#faClAbas button').forEach(b => { const on = b.dataset.p === p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    atualClasses();
  }
  function atualClasses() {
    const C = CLASSES[prop], v = +$('faVal').value, vs = FORMA.valores[prop];
    const pct = [['faBarA', 'faClA', C.a], ['faBarB', 'faClB', C.b]].map(([bar, nome, [lim, nomes]]) => {
      const c = posto(v, lim);
      $(bar).querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i === c));
      $(bar).querySelector('u').style.left = (v - C.min) / (C.max - C.min) * 100 + '%';
      $(nome).textContent = nomes[c];
      return Math.round(vs.filter(x => posto(x, lim) === c).length / vs.length * 100);
    });
    $('faFrase').innerHTML = `${C.nome}: <b>${num(v, C.dec)}</b>. ` + tr(`Das partículas reais do gráfico, ${pct[0]}% ficam nessa classe na primeira divisão e ${pct[1]}% na segunda.`,
      `Of the real particles in the chart, ${pct[0]}% fall in this class in the first system and ${pct[1]}% in the second.`);
  }
  document.querySelectorAll('#faClAbas button').forEach(b => b.addEventListener('click', () => montarClasses(b.dataset.p)));
  $('faVal').addEventListener('input', atualClasses);
  montarClasses('tx');
})();
