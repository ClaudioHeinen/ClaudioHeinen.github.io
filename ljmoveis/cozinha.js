/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
// Cozinha 3D da LJ: tudo é gerado por código e se refaz conforme a largura da parede.
import * as T from '../lib/three-0.188.0.min.js';

// a parede é sempre o oposto do móvel, em cor e em claridade, para ele saltar à frente
export const ACABAMENTOS = {
  verde:    { nome: 'Laca verde',        tipo: 'laca',     cor: '#2f5140', parede: '#e4d6c2' },
  azul:     { nome: 'Laca azul',         tipo: 'laca',     cor: '#28455f', parede: '#e6d3b6' },
  vinho:    { nome: 'Laca vinho',        tipo: 'laca',     cor: '#6a2433', parede: '#e2cfc0' },
  areia:    { nome: 'Laca areia',        tipo: 'laca',     cor: '#cfc4ae', parede: '#3f5450' },
  branco:   { nome: 'Melamina branca',   tipo: 'melamina', cor: '#e6e7e3', parede: '#8f4a33' },
  carvalho: { nome: 'Melamina amadeirada', tipo: 'melamina', cor: '#ffffff', parede: '#2f4448', madeira: true },
};

const FUNDO = .58, FRENTE = .018, TORRE = .62, ALT = 2.2, V = T.Vector3;
const suave = (a, b, k, dt) => T.MathUtils.damp(a, b, k, dt);

/* ---------- texturas ---------- */
function tela(w, h, f) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
let semente = 7;
const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
// degradê branco -> transparente, de cima para baixo
const texGrad = (pot = 2) => tela(4, 128, (g, w, h) => { for (let y = 0; y < h; y++) { g.fillStyle = `rgba(255,255,255,${(1 - y / h) ** pot})`; g.fillRect(0, y, w, 1); } });
const texFoco = () => tela(128, 256, (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = y / h, ab = .12 + v * .8, d = Math.abs(x / w - .5) * 2 / ab, i = (y * w + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * Math.max(0, 1 - d * d) ** 1.5 * (1 - v) ** 1.3;
  }
  g.putImageData(im, 0, 0);
});

// feixe de sol: macio nas bordas, some nas pontas
const texRaio = () => tela(64, 128, (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = Math.sin(Math.PI * x / w) ** 2, b = Math.min(1, y / h * 5) * (1 - y / h) ** 1.4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * a * b; }
  g.putImageData(im, 0, 0);
});

export function criaCozinha(canvas, { regiao, aoTocar, aoMover, parado }) {
  // sem placa de vídeo o navegador desenha pelo processador: já começa no modo leve
  const semPlaca = (() => { try { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'), n = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); g.getExtension('WEBGL_lose_context')?.loseContext(); return /swiftshader|llvmpipe|software|basic render/i.test(n); } catch { return false; } })();
  let leve = semPlaca;
  const rend = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  rend.toneMapping = T.NeutralToneMapping; rend.toneMappingExposure = .94;
  rend.shadowMap.enabled = true; rend.shadowMap.type = T.PCFShadowMap; rend.shadowMap.autoUpdate = false;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .2, 120);
  const ambiente = () => { const pm = new T.PMREMGenerator(rend); cena.environment?.dispose(); cena.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); }; ambiente();

  /* ---------- materiais ---------- */
  // as texturas entram quando chegam; a cozinha já aparece antes, com cor lisa
  const CORES = {
    laca: { roughness: .4, envMapIntensity: .42 }, lisa: { roughness: .55, envMapIntensity: .8 }, dentro: { color: '#d4bc9d', roughness: .6 }, pedra: { color: '#ece9e3', roughness: .36 },
    mdf: { color: '#b99b74', roughness: .95 }, aco: { color: '#d6d8d8', fosco: '#868b8c', metalness: 1, roughness: .26 }, escuro: { color: '#1b1d1d', roughness: .35, metalness: .3 },
    fresta: { color: '#1b1d1d', roughness: .8 }, cuba: { color: '#b9bdbe', fosco: '#8f9495', metalness: .75, roughness: .38 }, vidro: { color: '#0c0f10', roughness: .06, metalness: .2 }, louca: { color: '#f1eee6', roughness: .32, side: T.DoubleSide }, limao: { color: '#e8bd2c', roughness: .5 },
    folha: { color: '#4d7040', roughness: .7 }, barro: { color: '#b5694a', roughness: .85 }, parede: { roughness: .92 }, piso: { color: '#cdb89c', roughness: .5 }, branca: { color: '#f4f4f1', roughness: .5 },
  };
  // dois jogos: o completo, e um rápido que só aparece enquanto um aparelho fraco está em movimento
  const JOGOS = [{}, {}], M = {}; let fino = !leve;
  for (const k in CORES) {
    const { fosco, ...c } = CORES[k], { roughness, metalness, envMapIntensity, ...l } = c;
    JOGOS[0][k] = new T.MeshStandardMaterial(c); JOGOS[1][k] = new T.MeshLambertMaterial({ ...l, ...(fosco && { color: fosco }) }); // sem reflexo, o metal precisa de um cinza próprio
    for (const j of JOGOS) j[k].userData.k = k;
  }
  function usa(completo) {
    if (completo === fino && M.laca) return false; fino = completo; Object.assign(M, JOGOS[fino ? 0 : 1]);
    cena.traverse(o => { const k = o.material?.userData.k; if (k) o.material = M[k]; }); return true;
  }
  usa(fino);
  const carr = new T.TextureLoader(), base = new URL('fotos/tx/', import.meta.url);
  const poe = (k, arq, metros, tom) => carr.load(new URL(arq + '.webp', base).href, t => {
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / metros, 1 / metros); t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace;
    for (const j of JOGOS) { j[k].map = t; j[k].color.set(tom); j[k].needsUpdate = true; } acorda();
  });
  poe('dentro', 'carvalho-cor', .6, '#d9c2a4'); poe('piso', 'piso-cor', 1.7, '#c9b8a4'); poe('pedra', 'pedra-cor', 1.6, '#dedbd6'); poe('mdf', 'mdf-cor', .3, '#fff');
  const luzQuente = '#ffd3a0';
  const fita = new T.MeshBasicMaterial({ color: '#fff' }), brilho = [];
  const tG = texGrad(2.1), tF = texFoco();
  const mGlow = (map, f) => { const m = new T.MeshBasicMaterial({ map, color: luzQuente, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }); brilho.push([m, f]); return m; };
  const gParede = mGlow(tG, .42), gPedra = mGlow(tG, .2), gFoco = mGlow(tF, .7);
  const gRaio = new T.MeshBasicMaterial({ map: texRaio(), color: '#ffcf96', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
  const sombra = new T.MeshBasicMaterial({ map: texGrad(1.6), color: '#000', transparent: true, opacity: .34, depthWrite: false });
  const linha = new T.MeshBasicMaterial({ color: '#fff' });

  /* ---------- ambiente ---------- */
  const plano = (w, h, m, x, y, z, rx = 0, pai = cena) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.x = rx; p.receiveShadow = !m.isMeshBasicMaterial; pai.add(p); return p; };
  const chaoParede = [plano(90, 14, M.parede, 0, 7, 0), plano(90, 40, M.piso, 0, 0, 20, -Math.PI / 2)]; for (const q of chaoParede) { const u = q.geometry.attributes.uv, { width: a, height: b } = q.geometry.parameters; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); }
  const rod = new T.Mesh(new T.BoxGeometry(90, .09, .015), M.parede); rod.position.set(0, .045, .008); cena.add(rod); chaoParede.push(rod); for (const o of chaoParede) o.renderOrder = 1; // por último: o que o móvel cobre não é pintado duas vezes

  const hemi = new T.HemisphereLight('#fdfbf4', '#b9a58c', 1.15), sol = new T.SpotLight('#ffcd9a', 4.2, 0, .36, .12, 0), recorte = new T.DirectionalLight('#ffd2a0', 1); // recorte: vem de trás e acende só o topo e a lateral do móvel
  sol.position.set(-6, 4.7, 7.4); sol.target.position.set(.45, 1.15, .1); recorte.position.set(5, 3.2, -2);
  sol.castShadow = true; sol.shadow.mapSize.setScalar(leve || innerWidth < 760 ? 1024 : 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .012; sol.shadow.radius = 3;
  sol.shadow.camera.near = 2; sol.shadow.camera.far = 18;
  cena.add(hemi, sol, sol.target, recorte);
  // caixilho invisível: só projeta a sombra da janela
  const jan = new T.Group(), mj = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  for (const [w, h, x, y] of [[6, 3, 0, 2.06], [6, 3, 0, -2.06], [3, 8, -2.06, 0], [3, 8, 2.06, 0], [.045, 2, 0, 0], [2, .04, 0, .14]]) { const b = new T.Mesh(new T.BoxGeometry(w, h, .05), mj); b.position.set(x, y, 0); b.castShadow = true; jan.add(b); }
  jan.position.copy(sol.position).lerp(sol.target.position, .42); jan.lookAt(sol.position); cena.add(jan);

  // sol atravessando a poeira do ar
  for (const [x, l, z] of [[-2.5, .5, .9], [-1.5, .75, 1], [-.35, .42, 1.1]]) { const p = plano(l, 5.4, gRaio, x, 2.1, z); p.rotation.z = .72; p.renderOrder = 3; }

  // duas luzes de LED, ligadas só à noite; o resto do brilho é pintura (degradês)
  const pontosLuz = [[3.4, 1.1], [1.5, 1.6]].map(([d, q]) => { const p = new T.PointLight(luzQuente, 0, d, q); p.visible = false; cena.add(p); return p; });

  /* ---------- peças ---------- */
  let fin = ACABAMENTOS.verde;
  const frente = () => fin.madeira ? M.dentro : fin.tipo === 'laca' ? M.laca : M.lisa;
  let G = new T.Group(), W = 3.2, moveis = new Map(), alvos = [], ancoras = {}, medida, amostra, camadas, est = {};
  cena.add(G);
  function emMetros(g) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, a = rnd() * 3, b = rnd() * 3;
    for (let i = 0; i < p.count; i++) {
      const X = Math.abs(n.getX(i)), Y = Math.abs(n.getY(i)), Z = Math.abs(n.getZ(i));
      if (Y > X && Y > Z) u.setXY(i, a + p.getZ(i), b + p.getX(i)); else if (X > Z) u.setXY(i, a + p.getZ(i), b + p.getY(i)); else u.setXY(i, a + p.getX(i), b + p.getY(i));
    }
    return g;
  }
  const caixa = (w, h, d, m, x, y, z, pai = G) => { const o = new T.Mesh(emMetros(new T.BoxGeometry(w, h, d)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const canto = (w, h, d, m, x, y, z, pai = G, r = .0025) => { const o = new T.Mesh(emMetros(new T.RoundedBoxGeometry(w, h, d, 1, r)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const cil = (r, h, m, x, y, z, pai = G, r2 = r) => { const o = new T.Mesh(new T.CylinderGeometry(r2, r, h, 18), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const marca = (o, dados) => { o.userData = dados; alvos.push(o); return o; };
  const E = .018;

  // caixa aberta na frente, chapa por chapa
  function corpo(x, y, w, h, d, prats = 1, mat = M.branca, tampo = true) {
    caixa(E, h, d, mat, x + E / 2, y + h / 2, d / 2); caixa(E, h, d, mat, x + w - E / 2, y + h / 2, d / 2);
    caixa(w - 2 * E, E, d, mat, x + w / 2, y + E / 2, d / 2); if (tampo) caixa(w - 2 * E, E, d, mat, x + w / 2, y + h - E / 2, d / 2);
    caixa(w - 2 * E, h - 2 * E, .006, M.branca, x + w / 2, y + h / 2, .006);
    for (let i = 1; i <= prats; i++) caixa(w - 2 * E, E, d - .05, mat, x + w / 2, y + h * i / (prats + 1), d / 2 - .02);
  }
  let todas = false; const alvoDe = k => ({ g0: .45, g1: .72, g2: 1, tp: 0 })[k] ?? .89;
  const mover = (k, tipo, obj, extra) => { const v = est[k] || { a: todas ? alvoDe(k) : 0, alvo: todas ? alvoDe(k) : 0 }; est[k] = v; moveis.set(k, { tipo, obj, v, extra }); };

  function porta(k, x, y, w, h, d, { puxador = true, parte = 'dobradica', mat = frente() } = {}) {
    const p = new T.Group(), f = .0014; p.position.set(x + f, y + f, d + .002); G.add(p);
    const pw = w - 2 * f, ph = h - 2 * f;
    marca(canto(pw, ph, FRENTE, mat, pw / 2, ph / 2, FRENTE / 2, p), { parte, k });
    caixa(w - .0002, h - .0002, .001, M.fresta, pw / 2, ph / 2, .0012, p).castShadow = false; // fresta escura entre as frentes
    if (puxador) canto(.15, .009, .022, M.aco, pw - .1, ph - .035, FRENTE + .011, p, .003);
    for (const yy of [.09, ph - .09]) {
      const c = cil(.0175, .012, M.aco, .04, yy, -.006, p); c.rotation.x = Math.PI / 2;
      canto(.05, .05, .003, M.aco, .042, yy, -.002, p, .001);
      canto(.05, .02, .012, M.aco, .014, yy, -.012, p, .003);           // braço
      canto(.012, .03, .1, M.aco, x + E + .007, y + f + yy, d - .062, G, .003); // calço na lateral
    }
    mover(k, 'porta', p, p.position.x);
  }
  function gaveta(k, x, y, w, h, d) {
    const p = new T.Group(), f = .0014; p.position.set(x, y, 0); G.add(p);
    marca(canto(w - 2 * f, h - 2 * f, FRENTE, frente(), w / 2, h / 2, d + .002 + FRENTE / 2, p), { parte: 'gaveta', k });
    caixa(w - .0002, h - .0002, .001, M.fresta, w / 2, h / 2, d + .0032, p).castShadow = false;
    canto(.18, .009, .022, M.aco, w / 2, h - .035, d + FRENTE + .013, p, .003);
    const bw = w - 2 * E - .028, bh = h * .62, bd = .5, z0 = d - bd / 2, yb = .03;
    for (const s of [-1, 1]) caixa(.015, bh, bd, M.branca, w / 2 + s * (bw / 2 - .0075), yb + bh / 2, z0, p);
    caixa(bw - .03, bh, .015, M.branca, w / 2, yb + bh / 2, z0 - bd / 2 + .0075, p); caixa(bw - .03, .008, bd, M.branca, w / 2, yb + .008, z0, p);
    // corrediça telescópica: fixa, do meio e a que vai com a gaveta
    const meio = new T.Group(); meio.position.set(x, y, 0); G.add(meio); const yt = yb + bh * .5;
    for (const s of [-1, 1]) {
      const xs = w / 2 + s * (bw / 2 + .007);
      canto(.004, .045, .48, M.aco, x + xs + s * .005, y + yt, z0, G, .001);
      canto(.005, .034, .46, M.aco, xs + s * .001, yt, z0, meio, .001);
      canto(.004, .022, .48, M.aco, xs - s * .003, yt, z0, p, .001);
    }
    if (k.endsWith('2')) for (let i = 0; i < 5; i++) { const c = canto(.016, .008, .2, M.aco, w / 2 - .15 + i * .075, yb + .02, z0 + .05, p, .003); c.castShadow = false; }
    mover(k, 'gaveta', p, meio);
  }

  // junta tudo que tem o mesmo material numa peça só: de centenas de desenhos por quadro para poucas dezenas.
  // as peças clicáveis ficam invisíveis, só para o toque encontrar
  function funde(pai) {
    const lotes = new Map();
    for (const o of [...pai.children]) {
      if (!o.isMesh) continue;
      o.updateMatrix(); const k = o.material.uuid + o.castShadow + o.receiveShadow + o.renderOrder, g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix);
      if (!lotes.has(k)) lotes.set(k, { o, gs: [] }); lotes.get(k).gs.push(g);
      if (alvos.includes(o)) o.visible = false; else { pai.remove(o); o.geometry.dispose(); }
    }
    for (const { o, gs } of lotes.values()) {
      const g = new T.BufferGeometry();
      for (const [a, t] of [['position', 3], ['normal', 3], ['uv', 2]]) {
        const v = new Float32Array(gs.reduce((n, x) => n + x.attributes[a].array.length, 0)); let i = 0;
        for (const x of gs) { v.set(x.attributes[a].array, i); i += x.attributes[a].array.length; }
        g.setAttribute(a, new T.BufferAttribute(v, t));
      }
      const m = new T.Mesh(g, o.material); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; pai.add(m);
    }
  }

  function monta() {
    G.traverse(o => o.geometry?.dispose()); cena.remove(G); G = new T.Group(); cena.add(G); moveis = new Map(); alvos = []; semente = 11;
    const x0 = -W / 2, xb = x0 + TORRE, B = W - TORRE - E, n = Math.max(3, Math.round(B / .6)), w = B / n, xm = i => xb + i * w;
    const chapa = o => marca(o, { parte: 'chapa' });

    /* torre */
    // caixa branca de 18 mm por dentro e tamponamento de 18 mm por fora, rente às portas: 36 mm
    const xt0 = x0 + E, wt = TORRE - 2 * E, F = FUNDO + .002 + FRENTE;
    corpo(xt0, .1, wt, .78, FUNDO, 1); porta('t1', xt0, .1, wt, .78, FUNDO);
    corpo(xt0, 1.5, wt, .7 - E, FUNDO, 1); porta('t2', xt0, 1.5, wt, .7 - E, FUNDO, { puxador: false });
    corpo(xt0, .88, wt, .62, FUNDO, 0);
    for (const x of [x0 + E / 2, xb - E / 2]) chapa(caixa(E, ALT - .1, F, frente(), x, .1 + (ALT - .1) / 2, F / 2));
    chapa(caixa(wt, E, F, frente(), x0 + TORRE / 2, ALT - E / 2, F / 2));
    const fo = (o) => marca(o, { parte: 'pedra' });
    fo(canto(wt - .006, .6, .03, M.escuro, x0 + TORRE / 2, 1.19, FUNDO + .005)); fo(canto(wt - .06, .36, .008, M.vidro, x0 + TORRE / 2, 1.12, FUNDO + .022));
    canto(TORRE - .14, .014, .02, M.aco, x0 + TORRE / 2, 1.345, FUNDO + .045); for (const s of [-1, 0, 1]) { const b = cil(.016, .02, M.aco, x0 + TORRE / 2 + s * .12, 1.43, FUNDO + .028); b.rotation.x = Math.PI / 2; }

    /* balcão */
    chapa(caixa(W, .0985, FUNDO, frente(), 0, .04925, FUNDO / 2)); // rodapé na cor do móvel: fecha o vão na frente e nas laterais
    for (let i = 0; i < n; i++) {
      const g = i === n - 2; corpo(xm(i), .1, w, .76, FUNDO, g ? 0 : 1, M.branca, i > 0);
      if (g) { const hs = [.3, .26, .2]; let y = .1; hs.forEach((h, j) => { gaveta('g' + j, xm(i), y, w, h, FUNDO); y += h; }); }
      else porta('b' + i, xm(i), .1, w, .76, FUNDO);
    }
    const tp = new T.Group(); G.add(tp); marca(caixa(E, .76, F, frente(), W / 2 - E / 2, .48, F / 2, tp), { parte: 'tampo', k: 'tp' }); mover('tp', 'tampa', tp);
    const mP = o => marca(o, { parte: 'pedra' });
    const xs = xm(0) + w / 2 + .04, x1 = xb + B + E + .012, zt = FUNDO + .045, cx = .19, z1 = .16, z2 = .46, yt = .876;
    mP(caixa(xs - cx - xb, .032, zt, M.pedra, (xb + xs - cx) / 2, yt, zt / 2)); mP(caixa(x1 - xs - cx, .032, zt, M.pedra, (x1 + xs + cx) / 2, yt, zt / 2));
    mP(caixa(cx * 2, .032, z1, M.pedra, xs, yt, z1 / 2)); mP(caixa(cx * 2, .032, zt - z2, M.pedra, xs, yt, (zt + z2) / 2));
    for (const s of [-1, 1]) caixa(.004, .17, z2 - z1, M.cuba, xs + s * cx, .79, (z1 + z2) / 2); for (const z of [z1, z2]) caixa(cx * 2, .17, .004, M.cuba, xs, .79, z); caixa(cx * 2, .004, z2 - z1, M.cuba, xs, .706, (z1 + z2) / 2); cil(.03, .004, M.escuro, xs, .71, (z1 + z2) / 2);
    mP(caixa(B + E, .6, .014, M.pedra, xb + (B + E) / 2, 1.192, .007));

    /* pia, torneira e cooktop (só composição) */
    
    cil(.011, .3, M.escuro, xs, 1.04, .085); const arco = new T.Mesh(new T.TorusGeometry(.075, .011, 12, 28, Math.PI), M.escuro); arco.position.set(xs, 1.19, .16); arco.rotation.y = Math.PI / 2; arco.castShadow = true; G.add(arco); cil(.011, .05, M.escuro, xs, 1.166, .235);
    const xc = xm(n - 2) + w / 2; canto(Math.min(.54, w - .04), .008, .44, M.vidro, xc, .896, .32, G, .002);
    for (const [a, b] of [[-.13, .1], [.13, .1], [-.13, -.1], [.13, -.1]]) { const t = new T.Mesh(new T.TorusGeometry(.055, .0035, 8, 32), M.escuro); t.position.set(xc + a, .902, .32 + b); t.rotation.x = Math.PI / 2; G.add(t); cil(.02, .008, M.aco, xc + a, .904, .32 + b); }

    /* aéreos + nicho */
    const DA = .34;
    const FA = DA + .002 + FRENTE, ya = 1.5 + E, ha = .7 - 2 * E;
    for (let i = 0; i < n - 1; i++) { corpo(xm(i), ya, w, ha, DA, 1); porta('a' + i, xm(i), ya, w, ha, DA, { puxador: false, mat: M.dentro }); }
    const xn = xm(n - 1), wn = w; corpo(xn, ya, wn, ha, FA, 1, M.dentro);
    chapa(caixa(E, .7, FA, M.dentro, W / 2 - E / 2, 1.85, FA / 2)); for (const y of [1.5 + E / 2, 2.2 - E / 2]) chapa(caixa(B, E, FA, M.dentro, xb + B / 2, y, FA / 2));
    marca(caixa(wn - .04, .62, .002, M.dentro, xn + wn / 2, 1.85, .012), { parte: 'led' });
    caixa(w - .06, .02, DA - .03, M.escuro, xc, 1.489, DA / 2);

    /* LED: fita embaixo dos aéreos, spots no nicho */
    const lf = B - .04; const f1 = caixa(lf, .006, .012, fita, xb + B / 2, 1.496, DA - .05); f1.castShadow = false; marca(f1, { parte: 'led' });
    plano(B, .6, gParede, xb + B / 2, 1.19, .0155, 0, G).renderOrder = 2; const gp = plano(B, FUNDO, gPedra, xb + B / 2, .8935, FUNDO / 2 + .02, -Math.PI / 2, G); gp.renderOrder = 2;
    for (const y of [2.162, 1.838]) for (const s of [.28, .72]) {
      const d = cil(.022, .004, fita, xn + wn * s, y, .17); d.castShadow = false;
      const a = plano(.26, .32, gFoco, xn + wn * s, y - .163, .0145, 0, G); a.renderOrder = 2;
    }
    pontosLuz[0].position.set(xb + B * .5, 1.3, .7); pontosLuz[1].position.set(xn + wn / 2, 2.05, .24);

    /* sombras de contato */
    plano(B, .22, sombra, xb + B / 2, 1.38, .0148, 0, G).renderOrder = 1; const sc = plano(W + .1, .5, sombra, 0, .002, FUNDO + .19, -Math.PI / 2, G); sc.renderOrder = 1;

    /* objetos de cena */
    const xf = xm(n - 1) + w * .55;
    const tig = new T.Mesh(new T.LatheGeometry([[.045, 0], [.05, .004], [.1, .04], [.125, .075], [.12, .075], [.095, .043], [.04, .01], [0, .01]].map(p => new T.Vector2(...p)), 40), M.louca); tig.position.set(xf, .892, .36); tig.castShadow = tig.receiveShadow = true; G.add(tig);
    for (const [a, b, c] of [[-.045, .06, .02], [.045, .062, .025], [0, .06, -.045], [.005, .1, .005]]) { const l = new T.Mesh(new T.SphereGeometry(.036, 24, 16), M.limao); l.scale.x = 1.22; l.position.set(xf + a, .892 + b, .36 + c); l.rotation.y = a * 40; l.castShadow = true; G.add(l); }
    const tab = canto(.26, .4, .02, M.dentro, xf + .06, 1.085, .06, G, .01); tab.rotation.x = -.13;
    const yn = 1.859, xq = xn + wn / 2; cil(.045, .12, M.louca, xq - .13, yn + .06, .18); cil(.035, .09, M.louca, xq - .03, yn + .045, .2); cil(.05, .09, M.barro, xq + .13, yn + .045, .18, G, .062);
    for (let i = 0; i < 22; i++) { const l = new T.Mesh(new T.SphereGeometry(.032, 8, 6), M.folha), a = i * 2.4, r = .015 + (i % 5) * .013; l.scale.set(.75, .22, 1.35); l.position.set(xq + .13 + Math.cos(a) * r, yn + .1 + (i % 7) * .014, .18 + Math.sin(a) * r); l.rotation.set(Math.sin(a) * .8, -a + 1.57, Math.cos(a) * .5); l.castShadow = true; G.add(l); }
    for (let i = 0; i < 5; i++) cil(.075, .01, M.louca, xq - .09, 1.541 + i * .012, .18); for (let i = 0; i < 2; i++) cil(.036, .075, M.barro, xq + .06 + i * .085, 1.574, .19, G, .042);

    /* o que se guarda dentro: aparece ao abrir */
    const xg = xm(n - 1) + w / 2;
    for (let i = 0; i < 6; i++) cil(.1, .011, M.louca, xg - .1, .125 + i * .014, .3); cil(.085, .13, M.aco, xg + .13, .184, .28); cil(.09, .012, M.escuro, xg + .13, .255, .28);
    for (const [a, h, m] of [[-.17, .15, M.limao], [-.06, .19, M.barro], [.05, .15, M.louca], [.16, .19, M.folha]]) cil(.042, h, m, xg + a, .489 + h / 2, .3);
    const xt = x0 + TORRE / 2; for (const [a, h, m] of [[-.17, .2, M.louca], [-.05, .16, M.limao], [.07, .2, M.louca], [.18, .14, M.barro]]) cil(.048, h, m, xt + a, .499 + h / 2, .32);
    canto(.24, .16, .26, M.dentro, xt - .12, .2, .32, G, .012); canto(.2, .2, .24, M.barro, xt + .14, .22, .32, G, .012);

    /* linhas de medida */
    medida = new T.Group(); const L = (a, b, x, y) => { const m = new T.Mesh(new T.BoxGeometry(a, b, .004), linha); m.position.set(x, y, FUNDO); medida.add(m); };
    L(W, .006, 0, 2.31); L(.006, .09, -W / 2, 2.31); L(.006, .09, W / 2, 2.31); medida.visible = vis.medida; G.add(medida);

    /* amostra da chapa, ampliada */
    amostra = new T.Group(); amostra.position.set(W / 2 + .12, .78, 1.05); amostra.rotation.set(-.42, .5, 0); G.add(amostra);
    const pf = canto(.42, .3, .005, fin.tipo === 'laca' ? M.branca : frente(), 0, 0, 0, amostra, .002), nu = canto(.42, .3, .062, M.mdf, 0, 0, 0, amostra, .001), pt = canto(.42, .3, .005, fin.tipo === 'laca' ? M.branca : frente(), 0, 0, 0, amostra, .002); camadas = [pf, nu, pt];
    [pf, nu, pt].forEach(chapa); amostra.scale.setScalar(Math.max(.001, vis.am)); amostra.visible = vis.am > .01; poeAmostra();

    ancoras = {
      laca: new V(xm(n > 3 ? 1 : 0) + w * .5, .5, FUNDO + .02), medida: new V(x0 + TORRE / 2, 2.08, FUNDO + .02), led: new V(xq, 1.86, .3),
      pedra: new V(xm(1) + w * .15, 1.2, .02), gaveta: new V(xc, .71, FUNDO + .03), dobradica: new V(xm(n - 1) + w * .5, .5, FUNDO + .03), interior: new V(x0 + TORRE / 2, .5, FUNDO + .02), tampo: new V(W / 2, .72, .3), chapa: new V(W / 2, .24, .3),
      topo: new V(0, 2.31, FUNDO), am: amostra.position.clone(), xd: xm(n - 1), w, xc, n,
    };
    for (const k in est) if (!moveis.has(k)) delete est[k];
    funde(G); for (const m of moveis.values()) { funde(m.obj); if (m.tipo === 'gaveta') funde(m.extra); aplica(m); }
    rend.shadowMap.needsUpdate = true;
  }
  function poeAmostra() { const s = vis.ex; camadas[0].position.z = .034 + s * .11; camadas[2].position.z = -.034 - s * .11; }
  const aplica = m => { for (const o of m.obj.children) if (o.material.userData.k === 'fresta') o.visible = m.v.a < .02; if (m.tipo === 'tampa') m.obj.position.x = m.v.a * .11; else if (m.tipo === 'porta') { m.obj.rotation.y = -m.v.a * 1.75; m.obj.position.x = m.extra + .02 * Math.min(1, m.v.a / .5); } else { m.obj.position.z = m.v.a * .43; m.extra.position.z = m.v.a * .215; } };

  /* ---------- câmera ---------- */
  const vis = { medida: false, am: 0, ex: 0 };
  let parte = null, peca = null, noite = 0, noiteAlvo = 0, giro = { az: 0, el: 0 };
  const camA = { t: new V(0, 1.1, .2), az: .3, el: .1, w: 3.4, h: 2.3, rx: 0, ry: 0, rw: 1, rh: 1 };
  function vista() {
    const a = ancoras, r = {
      medida: [new V(0, 1.2, .3), .12, .06, W * 1.1, 2.6], chapa: [a.am, .1, .1, .85, .72], gaveta: [new V(a.xc + .06, .7, .84), .8, .36, .85, .72],
      interior: [new V(-W / 2 + TORRE * .8, .52, .72), .42, .14, 1, 1.02],
      tampo: [new V(W / 2 - .02, .62, .5), .52, .2, .62, .62],
      dobradica: [new V(a.xd + a.w * .32, .52, .72), .5, .16, .9, 1.05], laca: [new V(a.xd - a.w * .8, .62, .5), -.42, .12, 1.5, 1.1], led: [new V(a.xd - a.w * .1, 1.5, .3), .34, .02, 1.5, 1.5], pedra: [new V(a.xc + a.w * .1, 1.0, .3), .3, .24, 1.6, 1],
    }[parte];
    if (r && peca && moveis.has(peca)) { const o = moveis.get(peca).obj; if (parte === 'gaveta') r[0].y = o.position.y + .06; else if (parte === 'dobradica') { const alto = peca[0] === 'a' || peca === 't2'; r[0].x = o.position.x + a.w * .32; if (alto) { r[0].y = 1.84; r[0].z = .5; r[2] = -.06; } } }
    return r || [new V(0, 1.08, .25), .3, .1, W * 1.03 + .12, 2.3];
  }
  let W0 = 0, H0 = 0;
  const tmp = new V();
  let area = null, ini = null;
  function camera(dt) {
    const [t, az, el, w, h] = vista(), r = area ||= regiao(), k = dt === Infinity ? 1e4 : ini?.mexeu ? 16 : 5, d = dt === Infinity ? 1 : dt, c = camA; let mx = 0;
    const s = (o, p, v, esc = 1) => { const n = suave(o[p], v, k, d); mx = Math.max(mx, Math.abs(n - v) / esc); o[p] = n; };
    s(c.t, 'x', t.x); s(c.t, 'y', t.y); s(c.t, 'z', t.z); s(c, 'az', az + giro.az); s(c, 'el', T.MathUtils.clamp(el + giro.el, -.12, .95)); s(c, 'w', w); s(c, 'h', h);
    s(c, 'rx', r.x + r.w / 2, 300); s(c, 'ry', r.y + r.h / 2, 300); s(c, 'rw', r.w, 300); s(c, 'rh', r.h, 300);
    const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * W0 / H0;
    const dist = Math.max(c.w / 2 / th / (c.rw / W0), c.h / 2 / tv / (c.rh / H0)) + .35;
    cam.position.set(c.t.x + dist * Math.sin(c.az) * Math.cos(c.el), Math.max(.12, c.t.y + dist * Math.sin(c.el)), c.t.z + dist * Math.cos(c.az) * Math.cos(c.el));
    cam.lookAt(c.t); cam.setViewOffset(W0, H0, W0 / 2 - c.rx, H0 / 2 - c.ry, W0, H0); cam.updateMatrixWorld();
    return mx > .0006;
  }
  const tela2d = v => { tmp.copy(v).project(cam); return { x: (tmp.x + 1) / 2 * W0, y: (1 - tmp.y) / 2 * H0 }; };

  /* ---------- luz ---------- */
  const cP = new T.Color(), cPn = new T.Color(); const corF = new T.Color(fin.cor), corP = new T.Color(fin.parede);
  function luz() {
    const n = noite, dia = 1 - n;
    sol.intensity = 4.3 * dia; hemi.intensity = (.95 - .5 * dia) * (fino ? 1 : 1.75); hemi.color.set('#ffe9cf').lerp(cPn.set('#8fb2ff'), n); recorte.color.set('#ffd2a0').lerp(cPn.set('#6f9dff'), n); recorte.intensity = 1.9 + .5 * n; cena.environmentIntensity = .1 + .26 * dia;
    pontosLuz.forEach((p, i) => { p.visible = n > 0; p.intensity = n * [1.1, .5][i]; });
    for (const [m, f] of brilho) m.opacity = n * f; gRaio.opacity = .17 * dia;
    fita.color.set('#d9d7d0').lerp(cP.set('#fff1dc').multiplyScalar(1.15), n);
    M.parede.color.copy(corP).multiplyScalar(1 - .35 * n); rend.setClearColor(cPn.copy(M.parede.color).multiplyScalar(.12 + .62 * dia)); M.laca.color.copy(corF); M.lisa.color.copy(corF);
  }

  /* ---------- laço: só desenha quando algo muda ---------- */
  /* nitidez que se ajusta ao aparelho: em movimento, só os pontos que ele aguenta; parado, a imagem inteira */
  let escala = semPlaca ? .75 : 1, dprAtual = 0, espera = 0, sombraVelha = false, antes = 0, soma = 0, conta = 0, anterior = 0, semGanho = 0, travada = false;
  const dprCheio = () => Math.min(devicePixelRatio || 1, W0 < 700 ? 2 : 1.5);
  function nitidez(mov) {
    const d = mov ? dprCheio() * escala : dprCheio(); if (Math.abs(d - dprAtual) < .01) return false;
    dprAtual = d; rend.setPixelRatio(d); rend.setSize(W0, H0, false); return true;
  }
  const PISO = .5; // abaixo disso a imagem em movimento fica quadriculada
  function regula(t) {
    if (antes) { const q = t - antes; if (q < 1000) { soma += q; conta++; } } antes = t; if (conta < 6 || travada) return;
    const media = soma / conta; soma = conta = 0;
    if (media < 34) { anterior = 0; return; }
    if (anterior && media > anterior * .93 && ++semGanho > 1) { travada = true; if (media < 40) escala = 1; return; } // o limite não é o desenho (ex.: economia de bateria)
    anterior = media;
    if (!leve && escala <= .75) leve = true; else if (escala > PISO) escala = Math.max(PISO, escala * (media > 60 ? .75 : .87)); else travada = true;
  }

  // parou: refaz a imagem com todos os pontos e os materiais completos
  function capricha() { if (rodando) return; const a = nitidez(false), b = usa(true); if (a || b) { luz(); rend.render(cena, cam); } }

  let ult = 0, rodando = false, visivel = true, pronto = false;
  function passo(t) {
    const dt = Math.min(.05, (t - ult) / 1000 || .016); ult = t; let vivo = false, sm = false;
    const jafoi = parado();
    for (const m of moveis.values()) {
      const v = m.v; if (v.a === v.alvo) continue; vivo = sm = true;
      if (jafoi) v.a = v.alvo;
      else if (v.alvo > v.a) { v.a = suave(v.a, v.alvo, 4.5, dt); if (v.alvo - v.a < .002) v.a = v.alvo; }
      else v.a = Math.max(v.alvo, v.a - dt * (v.a > .24 ? 1.7 : Math.max(.05, v.a * 1.9))); // cai solta e o amortecedor segura no fim
      aplica(m);
    }
    const amA = parte === 'chapa' ? 1 : 0; for (const k of ['am', 'ex']) if (Math.abs(vis[k] - amA) > .001) { vis[k] = jafoi ? amA : suave(vis[k], amA, k === 'am' ? 7 : 2.6, dt); if (Math.abs(vis[k] - amA) <= .001) vis[k] = amA; vivo = sm = true; }
    amostra.visible = vis.am > .01; amostra.scale.setScalar(Math.max(.001, vis.am)); poeAmostra();
    if (Math.abs(noite - noiteAlvo) > .002) { noite = jafoi ? noiteAlvo : suave(noite, noiteAlvo, 4, dt); vivo = true; } else noite = noiteAlvo;
    const df = Math.max(...['r', 'g', 'b'].flatMap(c => [Math.abs(corF[c] - alvoF[c]), Math.abs(corP[c] - alvoP[c])]));
    if (df > .0015) { const k = jafoi ? 1 : 1 - Math.exp(-6 * dt); corF.lerp(alvoF, k); corP.lerp(alvoP, k); vivo = true; } else { corF.copy(alvoF); corP.copy(alvoP); }
    if (camera(jafoi ? Infinity : dt)) vivo = true;
    if (vivo) usa(!leve);
    luz(); if (sm) sombraVelha = true; if (sombraVelha && (!leve || !vivo)) { rend.shadowMap.needsUpdate = true; sombraVelha = false; }
    if (vivo) { regula(t); nitidez(true); }
    rend.render(cena, cam); aoMover(tela2d, ancoras);
    if (vivo && visivel) requestAnimationFrame(passo); else { rodando = false; antes = 0; clearTimeout(espera); espera = setTimeout(capricha, 160); }
  }
  const acorda = () => { if (!rodando && visivel && pronto) { rodando = true; ult = performance.now(); requestAnimationFrame(passo); } };
  const alvoF = new T.Color(fin.cor), alvoP = new T.Color(fin.parede);

  function tamanho() {
    const r = canvas.parentElement.getBoundingClientRect(); if (!r.width || !r.height || (r.width === W0 && r.height === H0)) return; W0 = r.width; H0 = r.height;
    area = null; dprAtual = 0; nitidez(false); cam.aspect = W0 / H0; cam.updateProjectionMatrix(); if (pronto) { camera(Infinity); rend.render(cena, cam); aoMover(tela2d, ancoras); } acorda();
  }

  /* ---------- toque ---------- */
  const raio = new T.Raycaster(); let miraEm = 0;
  const mira = e => { const r = canvas.getBoundingClientRect(); raio.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return raio.intersectObjects(alvos.filter(o => o.parent !== amostra || amostra.visible), false)[0]?.object.userData; };
  canvas.addEventListener('pointerdown', e => { ini = { x: e.clientX, y: e.clientY, az: giro.az, el: giro.el, mexeu: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!ini) { if (e.pointerType === 'mouse' && !rodando && e.timeStamp - miraEm > 60) miraEm = e.timeStamp, canvas.style.cursor = mira(e) ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - ini.x, dy = e.clientY - ini.y; if (Math.hypot(dx, dy) > 7) ini.mexeu = true;
    if (ini.mexeu) { canvas.style.cursor = 'grabbing'; const l = T.MathUtils.clamp; giro.az = l(ini.az - dx * .005, -1.25, .75); giro.el = l(ini.el + dy * .004, -.3, .6); acorda(); }
  });
  canvas.addEventListener('pointerup', e => { const i = ini; ini = null; canvas.style.cursor = 'grab'; if (i && !i.mexeu) { const d = mira(e); if (d) aoTocar(d.parte, d.k); } });
  canvas.addEventListener('pointercancel', () => { ini = null; });
  canvas.addEventListener('webglcontextrestored', () => { ambiente(); rend.shadowMap.needsUpdate = true; acorda(); });

  const api = {
    get largura() { return W; }, get parte() { return parte; }, get medindo() { return vis.medida; }, get aceso() { return noiteAlvo === 1; }, get abertas() { return [...moveis.values()].some(m => m.v.alvo > 0); },
    principal: p => p === 'gaveta' ? 'g2' : p === 'dobradica' ? 'b' + (ancoras.n - 1) : p === 'interior' ? 't1' : p === 'tampo' ? 'tp' : null,
    aberto: k => moveis.get(k)?.v.alvo > 0,
    abre(k, sim) { const m = moveis.get(k); if (m) { m.v.alvo = sim ? 1 : 0; acorda(); } },
    abreTudo(sim) { todas = sim; for (const [k, m] of moveis) m.v.alvo = sim ? alvoDe(k) : 0; acorda(); },
    mostra(p, k = null) { area = null; const ult = moveis.get('b' + (ancoras.n - 1)).v; if (p === 'tampo') ult.alvo = 1; else if (parte === 'tampo' && !todas) ult.alvo = 0; parte = p; peca = k; giro.az = giro.el = 0; vis.medida = medida.visible = p === 'medida'; acorda(); },
    acende(sim) { noiteAlvo = sim ? 1 : 0; acorda(); },
    acabamento(id) { fin = ACABAMENTOS[id]; alvoF.set(fin.cor); alvoP.set(fin.parede); if (pronto) monta(); acorda(); },
    mede(m, ver = true) { W = m; if (ver) vis.medida = true; monta(); acorda(); },
    fimMedida() { if (parte !== 'medida') { vis.medida = medida.visible = false; acorda(); } },
    comeca(m) { W = m; monta(); pronto = true; tamanho(); camera(Infinity); }, tamanho, acorda() { area = null; acorda(); }, get nivel() { return { leve, fino, dpr: dprAtual, escala, desenhos: rend.info.render.calls }; }, gira(az, el) { giro.az = az; giro.el = el; acorda(); },
  };
  new ResizeObserver(tamanho).observe(canvas.parentElement);
  new IntersectionObserver(es => { visivel = es.at(-1).isIntersecting; acorda(); }).observe(canvas);
  return api;
}
