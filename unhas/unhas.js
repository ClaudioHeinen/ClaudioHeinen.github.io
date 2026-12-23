/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
/* Desenha as unhas. Medidas locais: a unha tem 100 de largura, a cutícula fica em y=0 e a ponta em y>0. */
(() => {
  const CORES = [
    { id: "cereja", n: "Cereja", c: "#b3072b", g: "#f794ae", t: "#3d0413" },
    { id: "tangerina", n: "Tangerina", c: "#ff4d12", g: "#b4d2ff", t: "#0c1f4a" },
    { id: "cobalto", n: "Cobalto", c: "#1a35e0", g: "#ffb48f", t: "#3a1206" },
    { id: "pistache", n: "Pistache", c: "#9fbf5a", g: "#e7a3da", t: "#3a0b38" },
    { id: "leite", n: "Leite", c: "#f7ece4", g: "#f2705a", t: "#2b0505" },
    { id: "cafe", n: "Café", c: "#4b2114", g: "#9fd8c8", t: "#0b2e28" },
    { id: "lilas", n: "Lilás", c: "#a98be6", g: "#cde567", t: "#23300a" },
    { id: "chiclete", n: "Chiclete", c: "#ff3d97", g: "#8ed3ef", t: "#06293d" },
    { id: "preto", n: "Preto", c: "#17121a", g: "#c9b6f2", t: "#1d1035" },
    { id: "nude", n: "Nude", c: "#d9a083", g: "#8cc5a6", t: "#0b2b1d" },
  ];
  // Preço e minutos por unha; as duas mãos contam.
  const ARTES = [
    { id: "lisa", n: "Lisa", p: 0, m: 0 },
    { id: "francesa", n: "Francesinha", p: 3, m: 2 },
    { id: "degrade", n: "Degradê", p: 4, m: 3 },
    { id: "poa", n: "Poá", p: 2, m: 2 },
    { id: "coracao", n: "Coração", p: 3, m: 2 },
    { id: "flor", n: "Flor", p: 4, m: 3 },
    { id: "chama", n: "Chama", p: 5, m: 4 },
    { id: "onca", n: "Oncinha", p: 5, m: 4 },
  ];
  const FORMATOS = [
    { id: "oval", n: "Oval" },
    { id: "quadrada", n: "Quadrada" },
    { id: "amendoada", n: "Amendoada" },
    { id: "bailarina", n: "Bailarina" },
    { id: "stiletto", n: "Stiletto" },
  ];
  const TAMANHOS = [{ id: "curta", n: "Curta", e: 24 }, { id: "media", n: "Média", e: 62 }, { id: "longa", n: "Longa", e: 112 }];
  const BRILHOS = [{ id: "brilho", n: "Brilho" }, { id: "fosco", n: "Fosco" }, { id: "cromado", n: "Cromado" }, { id: "gato", n: "Olho de gato" }];
  const NATURAL = "#e9b9a6";

  const cor = id => CORES.find(c => c.id === id) || CORES[0];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

  // Metade direita do contorno, sempre com o mesmo número de pontos, para um formato virar o outro.
  function perfil(formato, tamanho, leito) {
    let e = TAMANHOS.find(t => t.id === tamanho).e, B = leito;
    if (formato === "stiletto") e += 26;
    if (formato === "quadrada") e -= 8;
    const T = B + e, ini = [0, 0, 28, 0, 48, 14, 50, 44, 51, 70];
    return {
      quadrada: [...ini, 51, B * .9, 50, B, 49, B + e * .3, 48, B + e * .6, 47, T - 7, 46.5, T - 1, 41, T, 0, T + 1.5],
      oval: [...ini, 51, B * .9, 50, B, 49, B + e * .35, 45, T - 20, 34, T - 9, 26, T - 2, 13, T, 0, T],
      amendoada: [...ini, 51, B * .8, 49, B * .94, 46, B + e * .4, 33, T - 24, 18, T - 8, 12, T - 2, 6, T, 0, T],
      bailarina: [...ini, 51, B * .85, 49, B, 43, B + e * .35, 35, B + e * .7, 28, T - 4, 27, T - 1, 23, T, 0, T + .8],
      stiletto: [...ini, 51, B * .78, 48.5, B * .92, 42, B + e * .3, 17, T - 40, 5, T - 8, 3, T - 2, 1.5, T, 0, T],
    }[formato];
  }
  const f1 = v => Math.round(v * 10) / 10;
  function traco(p) {
    const P = i => `${f1(p[i])} ${f1(p[i + 1])}`, N = i => `${f1(-p[i])} ${f1(p[i + 1])}`;
    return `M${P(0)}C${P(2)} ${P(4)} ${P(6)}C${P(8)} ${P(10)} ${P(12)}C${P(14)} ${P(16)} ${P(18)}C${P(20)} ${P(22)} ${P(24)}` +
      `C${N(22)} ${N(20)} ${N(18)}C${N(16)} ${N(14)} ${N(12)}C${N(10)} ${N(8)} ${N(6)}C${N(4)} ${N(2)} ${N(0)}Z`;
  }

  const FLOR = (x, y, r, a, b) => [0, 72, 144, 216, 288].map(g => `<ellipse cx="${x}" cy="${y - r * .62}" rx="${r * .42}" ry="${r * .56}" fill="${a}" transform="rotate(${g} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * .27}" fill="${b}"/>`;
  const CORACAO = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-14 -1 -9 -12 -3.5 -10.500C-1 -10 0 -7.5 0 -6C0 -7.5 1 -10 3.5 -10.500C9 -12 14 -1 0 9Z" fill="${c}"/>`;
  const ONCA = [[-32, .16, 20], [6, .1, 80], [34, .24, 140], [-8, .28, 10], [-36, .4, 60], [20, .43, 200], [-12, .54, 120], [38, .6, 30], [-34, .68, 170], [8, .72, 70], [-14, .86, 20], [22, .9, 110]];

  function arte(n, T, leito) {
    const C = cor(n.cor), par = C.g, nude = mix(NATURAL, "#fff1ea", .25);
    const R = c => `<rect x="-60" y="-10" width="120" height="${T + 20}" fill="${c}"/>`;
    switch (n.arte) {
      case "francesa": { const y = Math.max(leito * .8, T - 78); return R(nude) + `<path d="M-60 ${y - 26}Q0 ${y + 40} 60 ${y - 26}V${T + 20}H-60Z" fill="${C.c}"/>`; }
      case "degrade": return R(nude) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<rect x="-60" y="${T * (.22 + i * .05)}" width="120" height="${T}" fill="${C.c}" opacity=".19"/>`).join("") + `<rect x="-60" y="${T * .8}" width="120" height="${T}" fill="${C.c}" opacity=".5"/>`;
      case "poa": { let s = ""; for (let l = 0, y = 26; y < T + 10; y += 27, l++) for (let x = l % 2 ? -36 : -54; x < 60; x += 36) s += `<circle cx="${x}" cy="${y}" r="7.5" fill="${par}"/>`; return R(C.c) + s; }
      case "coracao": return R(C.c) + CORACAO(0, T * .47, 2.7, par);
      case "flor": return R(C.c) + FLOR(-10, T * .4, 30, par, mix(C.c, "#ffffff", .75)) + FLOR(24, T * .66, 19, par, mix(C.c, "#ffffff", .75)) + FLOR(-28, T * .74, 13, par, mix(C.c, "#ffffff", .75));
      case "chama": return R(C.c) + `<path d="M-60 ${T + 20}V${T * .6}C-46 ${T * .74} -40 ${T * .7} -38 ${T * .44}C-22 ${T * .54} -26 ${T * .74} -14 ${T * .74}C-4 ${T * .72} -12 ${T * .44} 4 ${T * .26}C4 ${T * .46} 22 ${T * .52} 18 ${T * .7}C30 ${T * .7} 24 ${T * .52} 36 ${T * .4}C38 ${T * .56} 50 ${T * .62} 60 ${T * .56}V${T + 20}Z" fill="${par}"/><path d="M-60 ${T + 20}V${T * .82}C-44 ${T * .9} -40 ${T * .8} -36 ${T * .7}C-26 ${T * .8} -24 ${T * .9} -12 ${T * .88}C0 ${T * .86} -4 ${T * .66} 4 ${T * .52}C8 ${T * .66} 16 ${T * .74} 14 ${T * .86}C28 ${T * .86} 28 ${T * .74} 36 ${T * .64}C38 ${T * .78} 50 ${T * .84} 60 ${T * .78}V${T + 20}Z" fill="${mix(C.g, "#ffffff", .62)}"/>`;
      case "onca": { const b = mix(C.c, "#ffffff", .55), e = mix(C.c, "#120808", .72); return R(b) + ONCA.map(([x, y, g]) => `<g transform="translate(${x} ${f1(y * T)}) rotate(${g})"><ellipse rx="9" ry="7" fill="${C.c}"/><path d="M-10 -5C-4 -13 8 -12 12 -3M11 4C6 12 -4 12 -9 7" fill="none" stroke="${e}" stroke-width="5.5" stroke-linecap="round"/></g>`).join(""); }
      default: return R(C.c);
    }
  }

  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="u-lado"><stop offset="0" stop-color="#1a0208" stop-opacity=".5"/><stop offset=".14" stop-color="#1a0208" stop-opacity=".2"/><stop offset=".34" stop-color="#1a0208" stop-opacity="0"/><stop offset=".78" stop-color="#1a0208" stop-opacity="0"/><stop offset=".94" stop-color="#1a0208" stop-opacity=".18"/><stop offset="1" stop-color="#1a0208" stop-opacity=".4"/></linearGradient>
  <linearGradient id="u-fim" x2="0" y2="1"><stop offset="0" stop-color="#1a0208" stop-opacity=".34"/><stop offset=".09" stop-color="#1a0208" stop-opacity="0"/><stop offset=".6" stop-color="#1a0208" stop-opacity="0"/><stop offset="1" stop-color="#1a0208" stop-opacity=".26"/></linearGradient>
  <radialGradient id="u-luz"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="u-jan" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="u-cro"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".16" stop-color="#fff" stop-opacity=".25"/><stop offset=".3" stop-color="#fff" stop-opacity=".92"/><stop offset=".4" stop-color="#fff" stop-opacity=".2"/><stop offset=".52" stop-color="#000" stop-opacity=".34"/><stop offset=".64" stop-color="#fff" stop-opacity=".12"/><stop offset=".78" stop-color="#fff" stop-opacity=".78"/><stop offset=".88" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
  <linearGradient id="u-gat" x1="0" y1=".3" x2="1" y2=".7"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".34" stop-color="#000" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".66" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></linearGradient>
  <linearGradient id="u-nat" x2="0" y2="1"><stop offset="0" stop-color="#f3d3c6"/><stop offset="1" stop-color="${NATURAL}"/></linearGradient></defs></svg>`;

  let serie = 0;
  /* n {cor, arte}; p = perfil; o = {leito, brilho, luz (lado do reflexo), cresceu (0 a 1 do leito)} */
  function unha(n, p, o) {
    const T = p[25], id = "un" + (++serie), d = traco(p), L = o.luz ?? 14, topo = (o.cresceu || 0) * o.leito;
    const full = f => `<rect x="-51" y="-1" width="102" height="${f1(T + 3)}" fill="${f}"/>`;
    let brilho;
    if (o.brilho === "fosco") brilho = `<ellipse cx="${L}" cy="${T * .36}" rx="34" ry="${T * .4}" fill="url(#u-luz)" opacity=".2"/>`;
    else if (o.brilho === "cromado") brilho = full("url(#u-cro)") + `<ellipse cx="${L}" cy="${T * .22}" rx="26" ry="${T * .16}" fill="url(#u-luz)" opacity=".8"/>`;
    else brilho = (o.brilho === "gato" ? full("url(#u-gat)") : "") +
      `<ellipse cx="${L}" cy="${T * .4}" rx="27" ry="${T * .42}" fill="url(#u-luz)" opacity=".42"/>` +
      `<path d="M${L - 4} ${T * .14}C${L} ${T * .105} ${L + 9} ${T * .105} ${L + 13} ${T * .15}C${L + 18} ${T * .28} ${L + 17} ${T * .5} ${L + 12} ${T * .66}C${L + 7} ${T * .64} ${L + 3} ${T * .6} ${L + 1} ${T * .54}C${L - 5} ${T * .42} ${L - 6} ${T * .26} ${L - 4} ${T * .14}Z" fill="url(#u-jan)" opacity=".8"/>` +
      `<path d="M-41 ${T * .3}Q-45 ${T * .5} -40 ${T * .7}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/>`;
    const tinta = topo
      ? `<rect x="-60" y="-5" width="120" height="${T}" fill="url(#u-nat)"/><path d="M-60 ${topo + 52}C-48 ${topo + 14} -28 ${topo} 0 ${topo}S48 ${topo + 14} 60 ${topo + 52}V${topo + 46}C48 ${topo + 6} 28 ${topo - 7} 0 ${topo - 7}S-48 ${topo + 6} -60 ${topo + 46}Z" fill="#5b2a1c" opacity=".4"/><clipPath id="${id}t"><path d="M-60 ${topo + 52}C-48 ${topo + 14} -28 ${topo} 0 ${topo}S48 ${topo + 14} 60 ${topo + 52}V${T + 9}H-60Z"/></clipPath><g clip-path="url(#${id}t)">${arte(n, T, o.leito)}</g>`
      : arte(n, T, o.leito);
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${tinta}${full("url(#u-lado)")}${full("url(#u-fim)")}${brilho}</g><path d="${d}" fill="none" stroke="#1a0208" stroke-opacity=".35" stroke-width="1.6"/>`;
  }

  // Mostruário: as cinco unhas em leque, como as pontas de amostra do balcão.
  function leque(look, cls = "") {
    const p = perfil(look.formato, look.tamanho, 128);
    const g = look.unhas.map((n, i) => { const a = (i - 2) * 19; return `<g transform="rotate(${a} 0 300) translate(0 ${-20 + Math.abs(i - 2) * 5}) rotate(180)"><path d="${traco(p)}" transform="translate(5 -7)" fill="#1a0208" opacity=".22"/>${unha(n, p, { leito: 128, brilho: look.brilho, luz: -14 })}</g>`; });
    return `<svg class="leque ${cls}" viewBox="-305 -330 610 392" aria-hidden="true">${[0, 4, 1, 3, 2].map(i => g[i]).join("")}</svg>`;
  }

  window.UNHAS = { CORES, ARTES, FORMATOS, TAMANHOS, BRILHOS, DEFS, cor, perfil, traco, unha, leque };
})();
