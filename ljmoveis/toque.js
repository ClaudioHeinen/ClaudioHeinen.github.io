/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
import { ACABAMENTOS } from './cozinha.js';

/* Passe a mão: luz rasante sobre quatro superfícies, em WebGL2 puro.
   Medidas em centímetros. Uma tela só, uma chamada de desenho por faixa. */
const LUZ = { alt: 3.6, raio: 17, chave: .82, enche: .56, olho: 46 };
// lado: cm que a textura cobre | rel: relevo | rug: [vezes, soma] | janela: reflexo largo | borda: maciez dele | fundo: profundidade (cm) | expo: baixa a base clara para o reflexo aparecer
const MATERIAIS = [
  { id: 'carvalho', lado: 20, rel: 1.5, rug: [1, 0], brilho: 1, janela: 0, borda: 1, fundo: 0, sombra: .8, expo: .8 },
  { id: 'laca', lado: 16, rel: .11, rug: [1, 0], brilho: .35, janela: 8, borda: 1.1, fundo: 0, sombra: 0, semCor: true },
  { id: 'mdf', lado: 15, rel: 3, rug: [1, 0], brilho: .6, janela: 0, borda: 1, fundo: 0, sombra: .8 },
  { id: 'pedra', lado: 26, rel: .12, turvo: 6, rug: [1, 0], brilho: 1, janela: 7, borda: .3, fundo: .5, sombra: 0, expo: .57 },
];
const ABERTA = 2.1, DESCANSO = [.3, .24];

const VERT = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}';
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uCorT,uNor,uRugT;
uniform float uCm,uLado,uRel,uBrilho,uJanela,uBorda,uFundo,uSombra,uAlfa,uSemCor,uExpo,uTurvo,uRaio,uChave,uEnche,uOlho;
uniform vec2 uC,uRug; uniform vec3 uL,uCor;
out vec4 sai;
vec2 gx,gy;
vec3 nor(vec2 p){vec3 n=textureGrad(uNor,vec2(p.x,-p.y)/uLado,gx,gy).xyz*(255./127.)-128./127.;n.xy*=uRel;return normalize(vec3(n.xy,max(n.z,.08)));}
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
float caixa(vec2 q,vec2 b,float s){vec2 d=smoothstep(b+s,b-s,abs(q));return d.x*d.y;}
void main(){
  vec2 p=gl_FragCoord.xy*uCm; gx=vec2(uCm/uLado,0); gy=vec2(0,-uCm/uLado);
  vec3 V=normalize(vec3(uC-p,uOlho)), n=nor(p);
  vec2 pc=p-V.xy/V.z*uFundo; // a cor da pedra mora abaixo do polimento
  vec3 alb=uSemCor>.5?uCor:lin(textureGrad(uCorT,vec2(pc.x,-pc.y)/uLado,gx,gy).rgb);
  float r=clamp(textureGrad(uRugT,vec2(p.x,-p.y)/uLado,gx,gy).r*uRug.x+uRug.y,.06,1.);
  vec3 Lv=uL-vec3(p,0); float d=length(Lv); vec3 L=Lv/d;
  // sombra do relevo: soma a inclinação do normal no caminho até a luz
  float som=1.;
  if(uSombra>0.){
    float lh=length(L.xy); vec2 dir=L.xy/max(lh,1e-3); float inc=L.z/max(lh,.05),h=0.,o=0.,s=max(uCm*1.4,.022);
    for(int i=1;i<=6;i++){vec3 m=nor(p+dir*s*(float(i)-.5));h-=dot(m.xy,dir)/m.z*s;o=max(o,h/(s*float(i))-inc);}
    som=1.-uSombra*smoothstep(0.,.45,o);
  }
  float nl=max(dot(n,L),0.), q=1./(1.+d*d/(uRaio*uRaio));
  float ras=min(nl/mix(1.,max(L.z,.16),.72),2.4); // rasante sem escurecer o plano
  vec3 quente=vec3(1.,.955,.88), fria=vec3(.93,.97,1.);
  vec3 F=normalize(vec3(.55,-.35,.75));
  vec3 cor=alb*uExpo*(quente*uChave*1.35*ras*q*som+fria*uEnche*(.45+.75*max(dot(n,F),0.)));
  // GGX
  vec3 H=normalize(L+V); float nh=max(dot(n,H),0.),nv=max(dot(n,V),.05),a=r*r,a2=a*a,k=nh*nh*(a2-1.)+1.;
  float D=a2/(3.1416*k*k),G=.5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-4),f=.04+.96*pow(1.-max(dot(H,V),0.),5.);
  cor+=quente*min(D*G*f*nl*3.2,6.)*q*som*uBrilho*3.;
  // janela larga refletida
  if(uJanela>0.){
    float A=60.; vec3 m=textureGrad(uNor,vec2(p.x,-p.y)/uLado,gx*uTurvo,gy*uTurvo).xyz*(255./127.)-128./127.; m=normalize(vec3(m.xy*uRel,1.)); // normal mais macio: 8 bits serrilham o reflexo
    vec3 R=reflect(-V,m); vec2 hit=p+R.xy/max(R.z,.1)*A;
    vec2 c=(uL.xy*(A+uOlho)-uC*A)/uOlho; vec2 b=vec2(3.,4.2)*(A+uOlho)/uOlho; vec2 w=hit-c; w.x+=w.y*.16;
    float s=uBorda*(A+uOlho)/uOlho;
    float j=caixa(w,b,s)*(1.-.75*exp(-pow(w.x/(.16*b.x),2.)))*(1.-.75*exp(-pow((w.y-.1*b.y)/(.1*b.y),2.))); // caixilhos
    float halo=exp(-dot(w,w)/(b.y*b.y*5.));
    cor+=fria*uJanela*(j*.85+halo*.18)*(.04+.96*pow(1.-nv,5.));
  }
  cor=mix(cor,1.-exp(-(cor-.7)/.3)*.3,step(.7,cor));
  cor=srgb(clamp(cor,0.,1.))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;
  sai=vec4(cor,1.)*uAlfa;
}`;

export function criaToque(section) {
  const caixa = section.querySelector('.toque-luz'), tela = caixa.querySelector('canvas'), fundos = [...caixa.querySelectorAll('i')];
  const botoes = [...section.querySelectorAll('.toque-nomes button')], nomes = section.querySelector('.toque-nomes');
  const frase = section.querySelector('.toque-frase'), regua = section.querySelector('input[type=range]');
  const raiz = document.documentElement, calmo = matchMedia('(prefers-reduced-motion:reduce)'), estreito = matchMedia('(max-width:760px)');
  const base = new URL('fotos/tx/', import.meta.url);

  let gl = null, prog = null, u = {}, pedido = false, visivel = false, rodando = false, ult = 0, W = 0, H = 0, nitidez = 1, lentos = 0, inteira = true, espera = 0;
  let ativo = 0, varre = -1, varreu = false, mexeu = false;
  const pesos = [0, 0, 0, 0], alvo = [0, 0, 0, 0];       // largura de cada faixa, soma 1
  const luz = [.1, .24], luzA = [.1, .24];               // 0..1 na caixa, y para baixo
  const laca = [0, 0, 0], lacaA = [0, 0, 0];
  const mats = MATERIAIS.map(m => ({ ...m, img: null, tx: null, alfa: 0 }));

  /* ---------- faixas e luz ---------- */
  function miraFaixas() { const t = estreito.matches ? 0 : 1, s = ABERTA + 3; alvo.forEach((_, i) => { alvo[i] = t ? (i === ativo ? ABERTA : 1) / s : +(i === ativo); }); }
  const bordas = p => { let x = 0; return p.map(w => [x, x += w]); };
  function descansa() { const [a, b] = bordas(alvo)[ativo]; luzA[0] = a + (b - a) * DESCANSO[0]; luzA[1] = DESCANSO[1]; }
  function poeFaixas() { const v = pesos.map(p => `minmax(0,${(p * 100).toFixed(3)}fr)`).join(' '); section.style.setProperty('--faixas', v); if (estreito.matches) nomes.style.gridTemplateColumns = '1fr 1fr'; else nomes.style.gridTemplateColumns = ''; }
  function escreveRegua() { const v = Math.round(luzA[0] * 100); regua.value = v; regua.setAttribute('aria-valuetext', v < 34 ? `À esquerda, ${v}%` : v > 66 ? `À direita, ${v}%` : `No meio, ${v}%`); }
  function escolhe(i, comLuz) {
    ativo = i; varre = -1; botoes.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); fundos.forEach((f, k) => f.classList.toggle('on', k === i));
    const s = botoes[i].querySelector('span').textContent; if (frase.textContent !== s) frase.textContent = s;
    miraFaixas(); if (comLuz) { descansa(); escreveRegua(); } carrega(); acorda();
  }
  function leCor() {
    const a = ACABAMENTOS[raiz.dataset.cor], hex = a && !a.madeira ? a.cor : getComputedStyle(raiz).getPropertyValue('--chao').trim();
    section.style.setProperty('--laca', hex); const n = parseInt(hex.slice(1), 16);
    [n >> 16, n >> 8 & 255, n & 255].forEach((c, i) => { c /= 255; lacaA[i] = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); acorda();
  }

  /* ---------- WebGL ---------- */
  function semGL() { gl = null; section.classList.add('sem-gl'); }
  function monta() {
    gl = tela.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return semGL();
    prog = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(prog, o); gl.deleteShader(o); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) { console.warn(gl.getProgramInfoLog(prog)); semGL(); } return; }
    gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray()); gl.enable(gl.SCISSOR_TEST);
    u = {}; for (let i = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(prog, i).name; u[n] = gl.getUniformLocation(prog, n); }
    gl.uniform1i(u.uCorT, 0); gl.uniform1i(u.uNor, 1); gl.uniform1i(u.uRugT, 2);
    gl.uniform1f(u.uRaio, LUZ.raio); gl.uniform1f(u.uChave, LUZ.chave); gl.uniform1f(u.uEnche, LUZ.enche); gl.uniform1f(u.uOlho, LUZ.olho);
    for (const m of mats) if (m.img) sobe(m);
  }
  function sobe(m) {
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    m.tx = m.img.map((img, i) => {
      if (!img) return null; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      if (i === 2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t;
    });
  }
  const imagem = n => new Promise((ok, ruim) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), ruim); i.onerror = () => ruim(new Error(n)); i.src = new URL(n + '.webp', base); });
  // o material escolhido entra primeiro na fila
  let baixando = false;
  async function carrega() {
    if (baixando || !pedido || !gl) return; baixando = true;
    for (let m; (m = [mats[ativo], ...mats].find(x => !x.img && !x.falhou));) {
      try { const img = await Promise.all([m.semCor ? null : imagem(m.id + '-cor'), imagem(m.id + '-normal'), imagem(m.id + '-rug')]); m.img = img; if (gl && !gl.isContextLost()) sobe(m); acorda(); }
      catch { m.falhou = true; fundos[mats.indexOf(m)].style.backgroundImage = m.semCor ? '' : `url(${new URL(m.id + '-cor.webp', base)})`; }
    }
    baixando = false;
  }
  function desenha() {
    gl.viewport(0, 0, tela.width, tela.height); gl.scissor(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const larg = Math.min(34, Math.max(15, 15 + (W - 390) / 70)), cm = larg / tela.width, alt = tela.height * cm;
    const lx = luz[0] * larg, ly = (1 - luz[1]) * alt;
    gl.uniform1f(u.uCm, cm); gl.uniform3fv(u.uCor, laca);
    bordas(pesos).forEach(([a, b], i) => {
      const m = mats[i], x0 = Math.round(a * tela.width), x1 = Math.round(b * tela.width); if (!m.tx || x1 <= x0) return;
      const e = (b - a) * larg, meio = (a + b) / 2 * larg, x = Math.min(b * larg - e * .24, Math.max(a * larg + e * .24, lx)); // cada faixa segura a luz perto da borda mais próxima
      gl.scissor(x0, 0, x1 - x0, tela.height);
      const px = luz[0] >= a && luz[0] <= b ? lx : x;
      gl.uniform3f(u.uL, px, ly, LUZ.alt); gl.uniform2f(u.uC, meio - (px - meio) * .5, alt / 2 - (ly - alt / 2) * .5);
      for (const [n, v] of [['uLado', m.lado], ['uRel', m.rel], ['uBrilho', m.brilho], ['uJanela', m.janela], ['uBorda', m.borda], ['uFundo', m.fundo], ['uSombra', m.sombra], ['uSemCor', +!!m.semCor], ['uAlfa', m.alfa], ['uTurvo', m.turvo || 1], ['uExpo', m.semCor ? 1 - .36 * Math.min(1, Math.max(...laca) / .8) : m.expo || 1]]) gl.uniform1f(u[n], v);
      gl.uniform2fv(u.uRug, m.rug);
      m.tx.forEach((t, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t || m.tx[1]); });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }

  /* ---------- laço: só desenha quando algo muda ---------- */
  function passo(t) {
    const dt = Math.min(.05, Math.max(.001, (t - ult) / 1000)), ja = calmo.matches; ult = t; let vivo = false;
    // aparelho lento: menos pixels em vez de engasgo
    if (dt > .04) { if (++lentos > 3 && nitidez > .3) { nitidez *= .65; lentos = 0; } } else lentos = Math.max(0, lentos - 1);
    clearTimeout(espera); inteira = false; pontos();
    if (!visivel) { rodando = false; return; }
    const segue = (v, a, k, eps) => { for (let i = 0; i < v.length; i++) { const d = a[i] - v[i]; if (!d) continue; if (ja || Math.abs(d) < eps) v[i] = a[i]; else { v[i] += d * (1 - Math.exp(-k * dt)); vivo = true; } } };
    if (varre >= 0) {
      varre += dt / 2; const k = Math.min(1, varre), s = k * k * (3 - 2 * k), [a, b] = bordas(alvo)[ativo], fim = a + (b - a) * DESCANSO[0];
      const ida = Math.sin(s * Math.PI); luz[0] = luzA[0] = fim + (.94 - fim) * ida; luz[1] = luzA[1] = DESCANSO[1] + .3 * ida; vivo = true; if (k === 1) { varre = -1; descansa(); escreveRegua(); }
    }
    const antes = pesos.join(); segue(pesos, alvo, 7, .0008); if (pesos.join() !== antes) poeFaixas();
    segue(luz, luzA, 11, .0006); segue(laca, lacaA, 6, .001);
    for (const m of mats) if (m.tx && m.alfa < 1) { m.alfa = ja ? 1 : Math.min(1, m.alfa + dt * 3); vivo = true; }
    if (gl && !gl.isContextLost()) desenha();
    if (vivo) requestAnimationFrame(passo); else { rodando = false; if (nitidez < 1) espera = setTimeout(() => { inteira = true; if (pontos() && gl && visivel && !gl.isContextLost()) desenha(); }, 160); } // parou: imagem inteira
  }
  function acorda() { if (rodando || !visivel) return; rodando = true; ult = performance.now(); requestAnimationFrame(passo); }
  function pontos() {
    const d = Math.min(devicePixelRatio || 1, W <= 760 ? 2 : 1.75) * (inteira ? 1 : nitidez), w = Math.round(W * d), h = Math.round(H * d);
    if (tela.width === w && tela.height === h) return false;
    tela.width = w; tela.height = h; return true;
  }
  function mede() {
    const r = caixa.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height;
    if (pontos() && gl && visivel && !gl.isContextLost()) desenha();
    acorda();
  }

  /* ---------- entrada ---------- */
  const move = e => { const r = caixa.getBoundingClientRect(); varre = -1; mexeu = true; luzA[0] = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); luzA[1] = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); escreveRegua(); acorda(); };
  caixa.addEventListener('pointermove', move); caixa.addEventListener('pointerdown', move);
  caixa.addEventListener('click', e => { if (estreito.matches) return; const x = (e.clientX - caixa.getBoundingClientRect().left) / W, i = bordas(pesos).findIndex(([a, b]) => x >= a && x <= b); if (i >= 0 && i !== ativo) escolhe(i, false); });
  botoes.forEach((b, i) => b.addEventListener('click', () => { mexeu = true; escolhe(i, true); }));
  regua.addEventListener('input', () => { varre = -1; mexeu = true; luzA[0] = regua.value / 100; escreveRegua(); acorda(); });
  estreito.addEventListener('change', () => { miraFaixas(); pesos.splice(0, 4, ...alvo); poeFaixas(); descansa(); escreveRegua(); acorda(); });
  new MutationObserver(leCor).observe(raiz, { attributes: true, attributeFilter: ['data-cor'] });
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); for (const m of mats) { m.tx = null; m.alfa = 0; } });
  tela.addEventListener('webglcontextrestored', () => { monta(); carrega(); acorda(); });

  /* ---------- início ---------- */
  miraFaixas(); pesos.splice(0, 4, ...alvo); poeFaixas(); descansa(); luz.splice(0, 2, ...luzA); escolhe(0, true); leCor(); laca.splice(0, 3, ...lacaA);
  new ResizeObserver(mede).observe(caixa);
  const perto = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; perto.disconnect(); pedido = true; monta(); carrega(); acorda(); }, { rootMargin: '600px 0px' }); perto.observe(caixa);
  new IntersectionObserver(es => {
    const e = es.at(-1); visivel = e.isIntersecting;
    if (e.intersectionRatio > .4 && !varreu) { varreu = true; if (!mexeu && !calmo.matches) varre = 0; }
    acorda();
  }, { threshold: [0, .42] }).observe(caixa);
  return { escolhe: i => escolhe(i, true) };
}
