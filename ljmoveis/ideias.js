/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
// Aba Ideias: sete ambientes em 3D. A luz foi calculada antes e vem pronta numa imagem,
// então o aparelho só precisa mostrar o resultado, sem luz nem sombra para calcular.
import * as T from '../lib/three-0.188.0.min.js';

export const IDEIAS = {
  cozinha: { nome: 'Cozinha', txt: 'Ilha em laca verde, armários amadeirados até o alto e nicho com LED sobre a bancada.', fundo: ['#ffdcb4', '#ffc98f'], raios: [[-1.7, 1.75, -1.6, .8, 4.6, 1.02], [-1.5, 1.5, -2.5, .55, 4.4, 1.02]] },
  quarto: { nome: 'Quarto', txt: 'Cabeceira ripada com LED por trás, criados suspensos e guarda-roupa de laca até o teto.', fundo: ['#16202e', '#0f1722'] },
  sala: { nome: 'Sala', expo: 1.3, txt: 'Painel ripado para a TV, rack suspenso e estante com luz em cada prateleira.', fundo: ['#ffd2a0', '#ffb26c'], raios: [[1.7, 1.25, -1.3, .7, 4.2, -1.36], [1.9, 1.75, -1.9, .4, 4.2, -1.36]] },
  banheiro: { nome: 'Banheiro', txt: 'Gabinete suspenso amadeirado e torre aberta para toalhas, com luz própria.', fundo: ['#2a1a12', '#1c110b'] },
  festeiro: { nome: 'Festeiro', txt: 'Armários dos dois lados da churrasqueira, nichos para copos e garrafas, mesa e bancos compridos.', fundo: ['#101a33', '#0a1020'] },
  lavanderia: { nome: 'Lavanderia', txt: 'Máquinas embutidas, bancada de apoio e armários altos para esconder o que não precisa aparecer.', fundo: ['#eef3f6', '#dfe8ee'], raios: [[-1.2, 1.35, -1, .7, 3.4, .95]] },
  externa: { nome: 'Área externa', txt: 'Bancada com churrasqueira, nicho iluminado e mesa debaixo do pergolado.', fundo: ['#56648f', '#ff9a4e'], clarao: true },
};
const PI = Math.PI, base = new URL('.', import.meta.url), preso = (v, a, b) => Math.min(b, Math.max(a, v));

function pintura(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }

export function criaIdeias(canvas, { parado }) {
  const rend = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); rend.toneMapping = T.AgXToneMapping;
  const cam = new T.PerspectiveCamera(36, 1.6, .1, 200), carr = new T.TextureLoader(), guardados = new Map(), texturas = new Map();
  let atual = null, pedido = 0, W = 0, H = 0, rodando = false, visivel = false, ult = 0, espera = 0, escala = 1, dpr = 0, soma = 0, conta = 0, mao = null;
  const giro = { az: 0, el: 0, zoom: 1, azA: 0, elA: 0, zoomA: 1 };
  const imagem = arq => new Promise((sim, nao) => carr.load(new URL(arq, base).href, sim, undefined, nao));
  const textura = n => { if (!texturas.has(n)) texturas.set(n, imagem(`fotos/tx/${n}.webp`).then(t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; return t; })); return texturas.get(n); };
  const gRaio = pintura(64, 128, (g, w, h) => { const m = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; m.data[i] = m.data[i + 1] = m.data[i + 2] = 255; m.data[i + 3] = 255 * Math.sin(PI * x / w) ** 2 * Math.min(1, y / h * 5) * (1 - y / h) ** 1.3; } g.putImageData(m, 0, 0); });
  const gDisco = pintura(128, 128, (g, w) => { const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); d.addColorStop(0, '#fff'); d.addColorStop(.12, 'rgba(255,255,255,.75)'); d.addColorStop(.4, 'rgba(255,255,255,.18)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, w, w); });
  const brilho = (map, color, opacity) => new T.MeshBasicMaterial({ map, color, opacity, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });

  async function carrega(id) {
    const [dados, a, b] = await Promise.all([fetch(new URL(`ideias/${id}.bin`, base)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }), imagem(`ideias/${id}-a.webp`), imagem(`ideias/${id}-b.webp`)]);
    const n = new DataView(dados).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(dados, 4, n))), ini = 4 + n, luz = { A: a, B: b }, cena = new T.Scene(), d = IDEIAS[id];
    for (const t of [a, b]) { t.flipY = false; t.channel = 1; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 2; }
    await Promise.all(h.lotes.map(async l => {
      const g = new T.BufferGeometry(), abre = (o, k, usa, de, ate) => { const q = new Uint16Array(dados, ini + o, l.n * k), v = new Float32Array(l.n * usa); for (let i = 0; i < l.n; i++) for (let j = 0; j < usa; j++) v[i * usa + j] = de[j] + q[i * k + j] / 65535 * (ate[j] - de[j]); return new T.BufferAttribute(v, usa); };
      g.setAttribute('position', abre(l.p, 4, 3, l.a0, l.a1)); g.setAttribute('uv', abre(l.u, 2, 2, l.u0, l.u1)); g.setAttribute('uv1', abre(l.w, 2, 2, [0, 0], [1, 1]));
      const c = new Uint8Array(dados, ini + l.c, l.n * 4), v = new Float32Array(l.n * 3); for (let i = 0; i < l.n; i++) for (let j = 0; j < 3; j++) v[i * 3 + j] = (c[i * 4 + j] / 255) ** 2.2 * l.cm;
      g.setAttribute('color', new T.BufferAttribute(v, 3)); g.setIndex(new T.BufferAttribute(new (l.i32 ? Uint32Array : Uint16Array)(dados, ini + l.i, l.ni), 1));
      cena.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, map: l.tex ? await textura(l.tex) : null, lightMap: luz[l.g] || null, lightMapIntensity: h.luz * PI, side: l.dupla ? T.DoubleSide : 0 })));
    }));
    cena.background = pintura(4, 128, (g, w, q) => { const r = g.createLinearGradient(0, 0, 0, q * .75); r.addColorStop(0, d.fundo[0]); r.addColorStop(1, d.fundo[1]); g.fillStyle = r; g.fillRect(0, 0, w, q); });
    for (const [x, y, z, l, alt, rot] of d.raios || []) { const p = new T.Mesh(new T.PlaneGeometry(l, alt), brilho(gRaio, '#ffcf9a', .2)); p.position.set(x, y, -z); p.rotation.z = rot; p.renderOrder = 3; cena.add(p); }
    if (d.clarao) { // sol na lente: o halo e os reflexos que andam para o lado oposto da tela
      const sol = new T.Vector3(...h.sol || [38.6, 11.5, -38.4]); cena.userData.clarao = [[0, 26, '#ffb26a', .75], [0, 9, '#fff0d8', 1], [.55, 1.5, '#ff9a5c', .22], [.9, .7, '#ffd9a0', .3], [1.35, 2.4, '#7fb0ff', .12], [1.7, 1, '#ff8a5c', .2]].map(([t, r, c, o]) => { const p = new T.Mesh(new T.PlaneGeometry(1, 1), brilho(gDisco, c, o)); if (t) p.material.depthTest = false; p.renderOrder = 4; p.userData = { t, r, sol }; cena.add(p); return p; });
    }
    return { cena, h };
  }
  const v1 = new T.Vector3(), v2 = new T.Vector3();
  function mira() {
    const { h, cena } = atual, a = h.az + giro.az, e = preso(h.el + giro.el, -.02, .5), r = h.r * giro.zoom, asp = W / H, meia = Math.tan(h.fov * PI / 360) * 1.6;
    cam.aspect = asp; cam.fov = 2 * Math.atan(Math.max(Math.tan(h.fov * PI / 360), meia * (asp < 1 ? .66 : .94) / asp) * (asp > 1.6 ? 1.6 / asp * .5 + .5 : 1)) * 180 / PI; cam.updateProjectionMatrix();
    cam.position.set(h.alvo[0] + r * Math.sin(a) * Math.cos(e), Math.max(.3, h.alvo[1] + r * Math.sin(e)), h.alvo[2] + r * Math.cos(a) * Math.cos(e)); cam.lookAt(...h.alvo); cam.updateMatrixWorld();
    for (const p of cena.userData.clarao || []) {
      const { t, r: raio, sol } = p.userData; if (!t) { p.position.copy(sol); p.scale.setScalar(raio); } else { v1.copy(sol).project(cam); v2.set(v1.x * (1 - t), v1.y * (1 - t), .5).unproject(cam).sub(cam.position).normalize(); p.position.copy(cam.position).addScaledVector(v2, 5); p.scale.setScalar(raio * .5); } p.quaternion.copy(cam.quaternion);
    }
  }
  function pontos(mov) { const d = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.5) * (mov ? escala : 1); if (Math.abs(d - dpr) < .01) return false; dpr = d; rend.setPixelRatio(d); rend.setSize(W, H, false); return true; }
  function passo(t) {
    const cru = t - ult, dt = Math.min(.05, cru / 1000 || .016); ult = t; let vivo = false;
    for (const k of ['az', 'el', 'zoom']) { const f = giro[k + 'A'], n = parado() ? f : T.MathUtils.damp(giro[k], f, mao ? 16 : 3.2, dt); if (Math.abs(f - n) > .0004) vivo = true; giro[k] = vivo ? n : f; }
    if (vivo && cru < 500 && ++conta) { soma += cru; if (conta >= 6) { if (soma / conta > 34 && escala > .55) escala = Math.max(.55, escala * .8); soma = conta = 0; } }
    pontos(vivo); mira(); rend.render(atual.cena, cam);
    if (vivo && visivel) requestAnimationFrame(passo); else { rodando = false; clearTimeout(espera); espera = setTimeout(() => { if (!rodando && pontos(false)) rend.render(atual.cena, cam); }, 140); }
  }
  const acorda = () => { if (!rodando && visivel && atual && W) { rodando = true; ult = performance.now(); requestAnimationFrame(passo); } };
  function tamanho() { const r = canvas.parentElement.getBoundingClientRect(); if (!r.width || (r.width === W && r.height === H)) return; W = r.width; H = r.height; dpr = 0; if (atual) { pontos(false); mira(); rend.render(atual.cena, cam); } acorda(); }
  const move = (a, e) => { giro.azA = preso(giro.azA + a, -.55, .55); giro.elA = preso(giro.elA + e, -.12, .3); acorda(); };
  canvas.addEventListener('pointerdown', e => { mao = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!mao) return; move(-(e.clientX - mao.x) * .0032, (e.clientY - mao.y) * .0025); mao = { x: e.clientX, y: e.clientY }; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { mao = null; });
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, .06], ArrowDown: [0, -.06] }[e.key]; if (k) { e.preventDefault(); move(...k); } });
  canvas.addEventListener('webglcontextrestored', acorda);
  new ResizeObserver(tamanho).observe(canvas.parentElement);
  new IntersectionObserver(es => { visivel = es.at(-1).isIntersecting; acorda(); }).observe(canvas);
  const pega = id => { if (!guardados.has(id)) guardados.set(id, carrega(id).catch(e => { guardados.delete(id); throw e; })); return guardados.get(id); };
  return {
    carrega: pega,
    async mostra(id) {
      const p = ++pedido, c = await pega(id); if (p !== pedido) return false; atual = c; rend.toneMappingExposure = IDEIAS[id].expo || 1.1 * c.h.expo; Object.assign(giro, { az: parado() ? 0 : .34, el: 0, zoom: parado() ? 1 : 1.06, azA: 0, elA: 0, zoomA: 1 }); tamanho(); acorda(); return true;
    },
    aproxima() { giro.zoomA = giro.zoomA < .9 ? 1 : .66; acorda(); return giro.zoomA < .9; }, move, get nivel() { return { escala, dpr, desenhos: rend.info.render.calls, tri: rend.info.render.triangles, W, H }; },
  };
}
