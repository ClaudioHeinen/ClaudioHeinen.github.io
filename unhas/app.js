/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
const { CORES, ARTES, FORMATOS, TAMANHOS, BRILHOS, DEFS, cor, perfil, traco, unha, leque } = window.UNHAS;
document.body.insertAdjacentHTML("afterbegin", DEFS);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const parado = matchMedia("(prefers-reduced-motion:reduce)");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const din = v => "R$ " + v;
const dur = m => (m >= 60 ? Math.floor(m / 60) + "h" : "") + (m % 60 ? String(m % 60).padStart(m >= 60 ? 2 : 1, "0") + (m < 60 ? " min" : "") : "");
const pad = n => String(n).padStart(2, "0");
const hm = m => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const SEM = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const dataDe = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const diaTxt = s => { const d = dataDe(s); return SEM[d.getDay()] + ", " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1); };

const SERV = [
  { id: "al", n: "Alongamento em fibra", p: 190, m: 150, d: "Para quem quer comprimento, curto ou longo." },
  { id: "bg", n: "Banho de gel", p: 110, m: 90, d: "Na sua unha natural, para ela crescer sem quebrar.", natural: 1 },
  { id: "eg", n: "Esmaltação em gel", p: 75, m: 60, d: "Só a cor, na unha do jeito que ela está.", natural: 1 },
  { id: "m1", n: "Manutenção até 20 dias", p: 110, m: 90, d: "Para quem já tem alongamento e veio cedo." },
  { id: "m2", n: "Manutenção de 21 a 30 dias", p: 130, m: 120, d: "Para quem já tem alongamento e a unha já cresceu." },
];
const sv = id => SERV.find(s => s.id === id), ar = id => ARTES.find(a => a.id === id);
const SINAL = 40, ABRE = 9 * 60, FECHA = 19 * 60;
const L = (formato, tamanho, brilho, ...u) => ({ formato, tamanho, brilho, unhas: u.map(x => { const [c, a = "lisa"] = x.split("/"); return { cor: c, arte: a }; }) });
const todas = x => [x, x, x, x, x];
const PRONTAS = [
  ["Boca de cereja", L("amendoada", "media", "brilho", ...todas("cereja"))],
  ["Onça solta", L("bailarina", "longa", "brilho", "tangerina/onca", "tangerina/onca", "tangerina", "tangerina/onca", "tangerina/onca")],
  ["Francesa azul", L("quadrada", "media", "brilho", ...todas("cobalto/francesa"))],
  ["Jardim", L("oval", "media", "brilho", "chiclete", "chiclete/flor", "chiclete", "chiclete/flor", "chiclete")],
  ["Pega fogo", L("stiletto", "longa", "brilho", "preto/chama", "preto", "preto/chama", "preto", "preto/chama")],
  ["Café com leite", L("amendoada", "media", "fosco", "cafe", "leite", "cafe/degrade", "leite", "cafe")],
];
const FOTOS = [["cromado", "Cromado com pedraria"], ["arco-iris", "Pinceladas coloridas"], ["marmore", "Mármore com dourado"], ["inverno", "Inverno pintado à mão"], ["azul-ouro", "Azul e dourado"], ["francesa", "Francesinha longa"], ["lilas", "Lilás com glitter"]];

/* ---------- dados da demonstração ---------- */
const CHAVE = "garra-demo-v1";
const DIAS = (() => { const r = [], d = new Date(); for (let i = d.getHours() >= 16 ? 1 : 0; r.length < 8; i++) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (x.getDay()) r.push(ymd(x)); } return r; })();
const semente = () => [
  { id: 1, dia: DIAS[0], ini: 540, serv: "m2", nome: "Marina Alves", look: PRONTAS[2][1], sinal: true },
  { id: 2, dia: DIAS[0], ini: 900, serv: "al", nome: "Paula Ritter", look: PRONTAS[4][1], sinal: true, foto: "fotos/cromado.webp" },
  { id: 3, dia: DIAS[1], ini: 600, serv: "bg", nome: "Tainá Moraes", look: PRONTAS[3][1], sinal: true },
  { id: 4, dia: DIAS[1], ini: 930, serv: "al", nome: "Joice Kern", look: PRONTAS[1][1], sinal: false },
  { id: 5, dia: DIAS[2], ini: 660, serv: "eg", nome: "Renata Dias", look: PRONTAS[0][1], sinal: true },
].map(a => ({ ...a, ...conta(a.look, a.serv) }));
const grava = () => { try { localStorage.setItem(CHAVE, JSON.stringify(agenda)); } catch (e) { /* sem espaço ou modo privado: segue só nesta visita */ } };
let agenda;
try { agenda = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { agenda = null; }
if (!Array.isArray(agenda) || !agenda.some(a => a.dia >= DIAS[0])) { agenda = semente(); grava(); }

/* ---------- estado ---------- */
const copia = o => JSON.parse(JSON.stringify(o));
const novo = () => ({ look: copia(PRONTAS[0][1]), alvo: null, serv: "al", dia: DIAS[0], ini: null, foto: null, fotoNome: "", passo: "escolha", nome: "", fone: "", pele: 2, aba: "cor", feito: null });
let S = novo();

function conta(look, serv) {
  const s = sv(serv), pr = look.unhas.reduce((t, u) => t + ar(u.arte).p, 0) * 2, mi = look.unhas.reduce((t, u) => t + ar(u.arte).m, 0) * 2;
  const extra = { cromado: 20, gato: 25 }[look.brilho] || 0;
  const arr = Math.ceil(mi / 15) * 15;
  return { preco: s.p + pr + extra, base: s.p, extra: pr + extra, min: s.m + arr };
}

/* ---------- a mão ---------- */
const DEDOS = [
  { n: "mindinho", x: 488, y: 826, r: -38.5, w: 122, leito: 120, luz: 12 },
  { n: "anelar", x: 686, y: 466, r: -14.4, w: 140, leito: 138, luz: 14 },
  { n: "médio", x: 903, y: 302, r: -6.4, w: 150, leito: 136, luz: 14 },
  { n: "indicador", x: 1174, y: 438, r: 18.6, w: 152, leito: 108, luz: 10 },
  { n: "polegar", x: 1424, y: 911, r: 96.5, w: 148, leito: 128, luz: -22 },
];
const T = d => `translate(${d.x} ${d.y}) rotate(${d.r}) scale(${d.w / 100})`;
$("#unhas").innerHTML = DEDOS.map((d, i) => `<g class="u" data-u="${i}" tabindex="0" role="button" transform="${T(d)}"><g class="p"></g><path class="anel"/></g>`).join("");
$("#sombras").innerHTML = DEDOS.map(() => `<path fill="#1a0208" opacity=".26" style="filter:blur(10px)"/>`).join("");
const pinturas = $$("#unhas .p"), aneis = $$("#unhas .anel"), sombras = $$("#sombras path");
let perfis = DEDOS.map(d => perfil(S.look.formato, S.look.tamanho, d.leito));
const opc = i => ({ leito: DEDOS[i].leito, brilho: S.look.brilho, luz: DEDOS[i].luz });
function moldes() {
  perfis.forEach((p, i) => { const d = traco(p); aneis[i].setAttribute("d", d); sombras[i].setAttribute("d", d); sombras[i].setAttribute("transform", `translate(-10 24) ${T(DEDOS[i])}`); });
}
function seca(i) { pinturas[i].innerHTML = unha(S.look.unhas[i], perfis[i], opc(i)); }
let quadro = 0;
const sai = k => 1 - Math.pow(1 - k, 3);
// O esmalte novo desce da cutícula até a ponta, um dedo depois do outro.
function pinta(quais, atraso = 90) {
  if (!quais.length) return;
  cancelAnimationFrame(quadro); moldes();
  const outras = DEDOS.map((_, i) => i).filter(i => !quais.includes(i)); outras.forEach(seca);
  if (parado.matches) return quais.forEach(seca);
  const cort = quais.map(i => {
    pinturas[i].querySelectorAll(".nova").forEach(e => e.remove());
    pinturas[i].insertAdjacentHTML("beforeend", `<g class="nova"><clipPath id="pc${i}"><rect x="-70" y="-60" width="140" height="0" rx="46"/></clipPath><g clip-path="url(#pc${i})">${unha(S.look.unhas[i], perfis[i], opc(i))}</g></g>`);
    return pinturas[i].querySelector("#pc" + i + " rect");
  });
  const t0 = performance.now();
  (function passo(t) {
    let falta = false;
    quais.forEach((i, j) => {
      if (!cort[j]) return;
      const k = Math.min(1, Math.max(0, (t - t0 - j * atraso) / 520));
      if (k < 1) { cort[j].setAttribute("height", sai(k) * (perfis[i][25] + 130)); falta = true; } else { seca(i); cort[j] = null; }
    });
    if (falta) quadro = requestAnimationFrame(passo);
  })(t0);
}
function lixa() {
  cancelAnimationFrame(quadro);
  const de = perfis, para = DEDOS.map(d => perfil(S.look.formato, S.look.tamanho, d.leito)), t0 = performance.now();
  (function passo(t) {
    const k = parado.matches ? 1 : Math.min(1, (t - t0) / 420), e = sai(k);
    perfis = de.map((p, i) => p.map((v, j) => v + (para[i][j] - v) * e));
    moldes(); DEDOS.forEach((_, i) => seca(i));
    if (k < 1) quadro = requestAnimationFrame(passo);
  })(t0);
}
const quais = () => S.alvo === null ? [0, 1, 2, 3, 4] : [S.alvo];
const refU = () => S.look.unhas[S.alvo ?? 2];
function tema() {
  const n = {}; S.look.unhas.forEach(u => n[u.cor] = (n[u.cor] || 0) + 1);
  const c = cor(Object.keys(n).sort((a, b) => n[b] - n[a])[0]), r = document.documentElement.style;
  r.setProperty("--g", c.g); r.setProperty("--t", c.t); r.setProperty("--esm", c.c);
  $("meta[name=theme-color]").content = c.t;
}

/* ---------- mesa de escolhas ---------- */
const am = (n, formato, tamanho, brilho = "brilho") => { const p = perfil(formato, tamanho, 128); return `<svg viewBox="-54 -4 108 ${Math.round(p[25] + 8)}" aria-hidden="true">${unha(n, p, { leito: 128, brilho })}</svg>`; };
$("#cores").innerHTML = CORES.map(c => `<button type="button" data-cor="${c.id}">${am({ cor: c.id, arte: "lisa" }, "oval", "media")}${c.n}</button>`).join("");
$("#formas").innerHTML = FORMATOS.map(f => { const p = perfil(f.id, "media", 128); return `<button type="button" data-formato="${f.id}"><svg viewBox="-56 -6 112 ${Math.round(p[25] + 12)}" aria-hidden="true"><path d="${traco(p)}"/></svg>${f.n}</button>`; }).join("");
$("#tams").innerHTML = TAMANHOS.map(t => `<button type="button" data-tamanho="${t.id}">${t.n}</button>`).join("");
$("#brilhos").innerHTML = BRILHOS.map(b => `<button type="button" data-brilho="${b.id}">${b.n}</button>`).join("");
$("#peles").innerHTML = [["1", "clara", "#e9b999"], ["2", "média", "#c08863"], ["3", "escura", "#6d4630"]].map(([k, n, c]) => `<button type="button" data-pele-b="${k}" aria-label="Pele ${n}" style="background-color:${c}"></button>`).join("");
const ABAS = [["cor", "Cor"], ["arte", "Desenho"], ["formato", "Formato"], ["brilho", "Acabamento"]];
$(".abas").innerHTML = ABAS.map(([k, n]) => `<button type="button" data-ir="${k}">${n}</button>`).join("");
$("#prontas").innerHTML = PRONTAS.map(([n, l], i) => { const c = cor(l.unhas[2].cor); return `<button type="button" data-pronta="${i}" style="--cg:${c.g};--ct:${c.t}">${leque(l)}<b>${n}</b>${din(conta(l, "al").preco)}</button>`; }).join("");
$("#mural").innerHTML = FOTOS.map(([f, n]) => `<button type="button" data-foto="${f}" aria-label="Quero igual: ${n}"><img src="fotos/${f}.webp" alt="" loading="lazy"></button>`).join("");

let corArtes = "";
function mesa() {
  const u = refU(), liga = (sel, attr, v) => $$(sel).forEach(b => b.setAttribute("aria-pressed", b.dataset[attr] === v));
  if (corArtes !== u.cor) { corArtes = u.cor; $("#artes").innerHTML = ARTES.map(a => `<button type="button" data-arte="${a.id}">${am({ cor: u.cor, arte: a.id }, "oval", "media")}${a.n}</button>`).join(""); }
  liga("[data-cor]", "cor", u.cor); liga("[data-arte]", "arte", u.arte);
  liga("[data-formato]", "formato", S.look.formato); liga("[data-tamanho]", "tamanho", S.look.tamanho); liga("[data-brilho]", "brilho", S.look.brilho);
  liga("[data-ir]", "ir", S.aba); liga("[data-pele-b]", "peleB", String(S.pele));
  $$(".grupo[data-aba]").forEach(g => g.classList.toggle("on", g.dataset.aba === S.aba));
  $$("#unhas .u").forEach((g, i) => { g.classList.toggle("sel", S.alvo === i); g.setAttribute("aria-pressed", S.alvo === i); g.setAttribute("aria-label", `Unha do ${DEDOS[i].n}: ${cor(S.look.unhas[i].cor).n}, ${ar(S.look.unhas[i].arte).n.toLowerCase()}`); });
  $("#dica").innerHTML = S.alvo === null ? "Toque em uma unha para mudar só ela." : `Pintando só o ${DEDOS[S.alvo].n}. <button type="button" data-todas>Voltar para todas</button>`;
  document.body.dataset.pele = S.pele;
  const c = conta(S.look, S.serv);
  $("#cPreco").textContent = din(c.preco); $("#cTempo").textContent = `${sv(S.serv).n}, ${dur(c.min)}`;
}
// O horário escolhido pode não caber mais quando o desenho ou o serviço muda.
function confere() { if (S.ini !== null && !livres(S.dia, conta(S.look, S.serv).min).includes(S.ini)) S.ini = null; }
function muda() { confere(); if (S.passo !== "escolha") { S.passo = "escolha"; $("#conta").hidden = false; } tema(); mesa(); cresce(); fluxo(); }

/* ---------- manutenção ---------- */
function cresce() {
  const v = +$("#dias").value, d = DEDOS[2], p = perfil(S.look.formato, S.look.tamanho === "curta" ? "media" : S.look.tamanho, d.leito);
  $("#cu").innerHTML = `<g transform="${T(d)}">${unha(S.look.unhas[2], p, { ...opc(2), cresceu: v / 45 * .46 })}</g>`;
  $("#cs").innerHTML = `<path d="${traco(p)}" transform="translate(-10 24) ${T(d)}" fill="#1a0208" opacity=".26" style="filter:blur(10px)"/>`;
  $("#diasN").value = v;
  const [t, x, s, b] = v < 14 ? ["Ainda não.", "Está novinha. Volte perto dos 20 dias.", "m1", "Já deixar marcado"]
    : v <= 20 ? ["Está na hora boa.", `Manutenção até 20 dias: ${din(sv("m1").p)}, ${dur(sv("m1").m)}.`, "m1", "Marcar manutenção"]
    : v <= 30 ? ["Sim, vem logo.", `Manutenção de 21 a 30 dias: ${din(sv("m2").p)}, ${dur(sv("m2").m)}.`, "m2", "Marcar manutenção"]
    : ["Passou do ponto.", `Depois de 30 dias é mais seguro fazer de novo: ${din(sv("al").p)}, ${dur(sv("al").m)}.`, "al", "Marcar alongamento novo"];
  const h = `<b>${t}</b>${x}`; if ($("#vered").innerHTML !== h) $("#vered").innerHTML = h;
  $("#btManut").textContent = b; $("#btManut").dataset.serv = s;
}
$("#dias").addEventListener("input", cresce);

/* ---------- marcar ---------- */
function livres(dia, min) {
  const oc = agenda.filter(a => a.dia === dia), r = [], agora = new Date(), h = ymd(agora) === dia ? agora.getHours() * 60 + agora.getMinutes() + 30 : 0;
  for (let m = ABRE; m + min <= FECHA; m += 30) if (m >= h && oc.every(a => m + min <= a.ini || m >= a.ini + a.min)) r.push(m);
  return r;
}
const nomeLook = l => {
  const cs = [...new Set(l.unhas.map(u => cor(u.cor).n))], as = [...new Set(l.unhas.map(u => u.arte))].filter(a => a !== "lisa").map(a => ar(a).n.toLowerCase());
  const j = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1];
  return j(cs) + (as.length ? " com " + j(as) : "");
};
const forma = l => `${FORMATOS.find(f => f.id === l.formato).n} ${TAMANHOS.find(t => t.id === l.tamanho).n.toLowerCase()}, ${BRILHOS.find(b => b.id === l.brilho).n.toLowerCase()}`;
function fluxo() {
  const c = conta(S.look, S.serv), el = $("#fluxo");
  if (S.passo === "escolha") {
    const hs = livres(S.dia, c.min);
    el.innerHTML = `<div class="flx"><div>
    <h2 id="hq">Marque com esse desenho</h2>
    <h3>O que vamos fazer?</h3>
    <div class="serv">${SERV.map(s => `<button type="button" data-serv="${s.id}" aria-pressed="${s.id === S.serv}"><span class="pt"></span><b>${s.n}</b><small>${s.d}</small><i>${din(s.p)}<small>${dur(s.m)}</small></i></button>`).join("")}</div>
    <h3>Que dia?</h3>
    <div class="linha">${DIAS.map(d => `<button type="button" data-dia="${d}" aria-pressed="${d === S.dia}">${SEM[dataDe(d).getDay()]}<b>${pad(dataDe(d).getDate())}</b></button>`).join("")}</div>
    <h3>Que horas?</h3>
    ${hs.length ? `<div class="horas">${hs.map(h => `<button type="button" data-hora="${h}" aria-pressed="${h === S.ini}"><b>${hm(h)}</b>até ${hm(h + c.min)}</button>`).join("")}</div>` : `<p class="vaz">Nesse dia não sobrou espaço de ${dur(c.min)}. Tente outro dia.</p>`}
    </div>
    <aside class="resumo" aria-label="Resumo">${leque(S.look)}<dl>
    <div><dt>Unhas</dt><dd>${nomeLook(S.look)}</dd></div><div><dt>Formato</dt><dd>${forma(S.look)}</dd></div>
    ${S.foto ? `<div><dt class="ref"><img src="${S.foto}" alt="Foto de referência"></dt><dd><button type="button" class="ref" data-sem-foto>Tirar a foto</button></dd></div>` : ""}
    <div><dt>${sv(S.serv).n}</dt><dd>${din(c.base)}</dd></div>${c.extra ? `<div><dt>Desenho e acabamento</dt><dd>${din(c.extra)}</dd></div>` : ""}
    <div><dt>Tempo</dt><dd>${dur(c.min)}</dd></div><div><dt>Quando</dt><dd>${S.ini === null ? "a escolher" : diaTxt(S.dia) + " às " + hm(S.ini)}</dd></div>
    <div class="tot"><dt>Total</dt><dd>${din(c.preco)}</dd></div></dl>
    <button type="button" class="bt" id="segue" ${S.ini === null ? "disabled" : ""}>${S.ini === null ? "Escolha o horário" : "Continuar"}</button></aside></div>`;
  } else if (S.passo === "dados") {
    el.innerHTML = `<form class="est" id="fd" novalidate><h2 id="hq">Quem vem?</h2><p>${diaTxt(S.dia)}, das ${hm(S.ini)} às ${hm(S.ini + c.min)}.</p>
    <label class="c" for="nome">Nome</label><input class="c" id="nome" autocomplete="name" maxlength="60" value="${esc(S.nome)}">
    <label class="c" for="fone">WhatsApp com DDD</label><input class="c" id="fone" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="55 99999-9999" value="${esc(S.fone)}">
    <p class="erro" id="erro" role="alert"></p>
    <button class="bt">Ir para o sinal de ${din(SINAL)}</button><button type="button" class="bt v" data-passo="escolha">Voltar</button></form>`;
  } else if (S.passo === "sinal") {
    el.innerHTML = `<div class="est"><h2 id="hq">Segure o horário com o sinal</h2><p class="val">${din(SINAL)}</p>
    <p>Pix copia e cola. No dia você paga os ${din(c.preco - SINAL)} que faltam.</p>
    <p class="pixc">00020126EXEMPLO-DE-PIX-GARRA-NAIL-STUDIO-5204000053039865405${SINAL}.00</p>
    <button type="button" class="bt" id="pago">Simular Pix pago</button><button type="button" class="bt v" data-passo="dados">Voltar</button>
    <p>Demonstração: nenhum pagamento é feito. No site real, a confirmação do Pix chega sozinha.</p></div>`;
  } else {
    const a = agenda.find(x => x.id === S.feito); if (!a) { S.passo = "escolha"; return fluxo(); }
    el.innerHTML = `<div class="est ok"><h2 id="hq">Está marcado, ${esc(a.nome.split(" ")[0])}!</h2>
    <div class="cartao">${leque(a.look)}<p class="q">${diaTxt(a.dia)}<br>${hm(a.ini)}</p><p>${sv(a.serv).n}, até ${hm(a.ini + a.min)}<br>Sinal pago. Faltam ${din(a.preco - SINAL)} no dia.</p></div>
    <button type="button" class="bt" id="verP">Ver como a Bia recebe</button><button type="button" class="bt v" id="outra">Marcar outra</button></div>`;
  }
}
function vaiPara(p) { S.passo = p; fluxo(); const m = $("#marcar"); m.scrollIntoView({ block: "start" }); m.focus({ preventScroll: true }); $("#conta").hidden = p !== "escolha"; }

/* ---------- painel ---------- */
let P = { dentro: false, dia: null, msg: null };
const hoje = dataDe(DIAS[0]);
const atras = n => ymd(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - n));
const VENCE = [["Camila Prado", 22], ["Luiza Heck", 25], ["Débora Nunes", 29]];
function painel() {
  const el = $("#painel");
  if (!P.dentro) {
    el.innerHTML = `<div class="painel"><form class="est" id="fs"><h2>Agenda da Bia</h2><p>Área só da profissional. Na demonstração a senha é <b>1234</b>.</p><label class="c" for="pin">Senha</label><input class="c" id="pin" type="password" inputmode="numeric" autocomplete="off"><p class="erro" id="erro" role="alert"></p><button class="bt">Entrar</button></form></div>`;
    return;
  }
  P.dia ??= DIAS[0];
  const l = agenda.filter(a => a.dia === P.dia).sort((a, b) => a.ini - b.ini);
  let h = "", t = ABRE;
  const vago = (a, b) => b - a >= 60 ? `<div class="livre">${hm(a)} às ${hm(b)} livre, cabe ${b - a >= 150 ? "um alongamento" : b - a >= 90 ? "um banho de gel" : "uma esmaltação"}</div>` : "";
  l.forEach(a => {
    const c = cor(a.look.unhas[2].cor), falta = a.preco - (a.sinal ? SINAL : 0), m = "a" + a.id;
    h += vago(t, a.ini) + `<div class="at ${a.id === S.feito ? "novo" : ""}"><div class="h"><b>${hm(a.ini)}</b><span>até ${hm(a.ini + a.min)}</span></div>
    <div class="corpo"><div class="amostra" style="background:${c.g}">${leque(a.look)}</div><div><b>${esc(a.nome)}</b><p>${sv(a.serv).n}<br>${nomeLook(a.look)}<br>${forma(a.look)}<br>${a.sinal ? "Sinal pago, faltam " + din(falta) : "Sinal pendente, total " + din(falta)}</p></div></div>
    <div class="acts">${a.foto ? `<img class="rf" src="${a.foto}" alt="Foto de referência que a cliente mandou">` : ""}<button type="button" data-msg="${m}">${a.sinal ? "Lembrar" : "Cobrar sinal"}</button></div>
    ${P.msg === m ? recado(a.sinal ? `Oi, ${a.nome.split(" ")[0]}! Passando para lembrar: ${SEMANA[dataDe(a.dia).getDay()]} às ${hm(a.ini)} tem ${sv(a.serv).n.split(/ até| de 21/)[0].toLowerCase()} aqui na Garra. Já separei a sua cor. Até lá!` : `Oi, ${a.nome.split(" ")[0]}! Para segurar o seu horário de ${SEMANA[dataDe(a.dia).getDay()]} às ${hm(a.ini)}, falta só o sinal de ${din(SINAL)} por Pix.`) : ""}</div>`;
    t = Math.max(t, a.ini + a.min);
  });
  h += vago(t, FECHA);
  el.innerHTML = `<div class="painel"><div class="pd"><div class="topo"><h2>Agenda da Bia</h2><div class="nums"><div><b>${l.length}</b><span>${l.length === 1 ? "cliente" : "clientes"}</span></div><div><b>${din(l.reduce((s, a) => s + a.preco, 0))}</b><span>no dia</span></div><div><b>${l.length ? dur(l.reduce((s, a) => s + a.min, 0)) : "0h"}</b><span>de mesa</span></div></div></div>
  <div class="linha">${DIAS.map(d => `<button type="button" data-pdia="${d}" aria-pressed="${d === P.dia}">${SEM[dataDe(d).getDay()]}<b>${pad(dataDe(d).getDate())}</b></button>`).join("")}</div>
  <div class="ag">${h}</div>
  <h3>Hora de chamar para a manutenção</h3><div class="vence">${VENCE.map(([n, d], i) => `<div><div><b>${n}</b><br>${d} dias desde ${atras(d).split("-").reverse().slice(0, 2).join("/")}</div><button type="button" data-msg="v${i}">Chamar</button>${P.msg === "v" + i ? recado(`Oi, ${n.split(" ")[0]}! Sua unha fez ${d} dias. Até os 30 ainda dá para fazer só a manutenção, por ${din(sv("m2").p)}. Quer que eu guarde um horário?`) : ""}</div>`).join("")}</div>
  </div></div>`;
}
const recado = t => `<div class="msg" role="status">${esc(t)}<small>No site real, este texto abre pronto no WhatsApp da cliente.</small></div>`;
function ver(p) {
  $("#cliente").hidden = p; $("#painel").hidden = !p;
  $("#vC").setAttribute("aria-pressed", !p); $("#vP").setAttribute("aria-pressed", p);
  history.replaceState(null, "", p ? "#painel" : location.pathname + location.search);
  if (p) painel();
  scrollTo(0, 0);
}

/* ---------- toques ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("button,.u"); if (!b) return;
  const d = b.dataset;
  if (d.u) { S.alvo = S.alvo === +d.u ? null : +d.u; mesa(); }
  else if ("todas" in d) { S.alvo = null; mesa(); }
  else if (d.cor) { const q = quais(); q.forEach(i => S.look.unhas[i].cor = d.cor); muda(); pinta(q); }
  else if (d.arte) { const q = quais(); q.forEach(i => S.look.unhas[i].arte = d.arte); muda(); pinta(q); }
  else if (d.brilho) { S.look.brilho = d.brilho; muda(); pinta([0, 1, 2, 3, 4]); }
  else if (d.formato || d.tamanho) {
    if (d.formato) S.look.formato = d.formato; else S.look.tamanho = d.tamanho;
    if (d.tamanho && d.tamanho !== "curta" && sv(S.serv).natural) S.serv = "al";
    muda(); lixa();
  }
  else if (d.ir) { S.aba = d.ir; mesa(); }
  else if (d.peleB) { S.pele = +d.peleB; mesa(); }
  else if (d.pronta) { S.look = copia(PRONTAS[d.pronta][1]); S.alvo = null; if (sv(S.serv).natural) S.serv = "al"; muda(); perfis = DEDOS.map(x => perfil(S.look.formato, S.look.tamanho, x.leito)); scrollTo({ top: 0, behavior: parado.matches ? "auto" : "smooth" }); pinta([0, 1, 2, 3, 4], 130); }
  else if (d.foto) { const f = `fotos/${d.foto}.webp`; foto(S.foto === f ? null : f); }
  else if ("semFoto" in d) foto(null);
  else if (b.id === "btManut") { S.serv = d.serv; muda(); vaiPara("escolha"); }
  else if (d.serv) { S.serv = d.serv; if (sv(d.serv).natural && S.look.tamanho !== "curta") { S.look.tamanho = "curta"; lixa(); } muda(); }
  else if (d.dia) { S.dia = d.dia; S.ini = null; fluxo(); }
  else if (d.hora) { S.ini = +d.hora; fluxo(); }
  else if (b.id === "segue") vaiPara("dados");
  else if (d.passo) vaiPara(d.passo);
  else if (b.id === "pago") {
    const c = conta(S.look, S.serv);
    if (!livres(S.dia, c.min).includes(S.ini)) { S.ini = null; return vaiPara("escolha"); }
    S.feito = Date.now(); agenda.push({ id: S.feito, dia: S.dia, ini: S.ini, serv: S.serv, nome: S.nome, fone: S.fone, look: copia(S.look), foto: S.foto, sinal: true, preco: c.preco, min: c.min }); grava(); vaiPara("ok");
  }
  else if (b.id === "outra") { S.ini = null; S.foto = null; marcaFoto(); vaiPara("escolha"); }
  else if (b.id === "verP") { P.dia = S.dia; P.msg = null; ver(true); }
  else if (b.id === "vC") ver(false);
  else if (b.id === "vP") ver(true);
  else if (d.pdia) { P.dia = d.pdia; P.msg = null; painel(); }
  else if (d.msg) { P.msg = P.msg === d.msg ? null : d.msg; painel(); }
  else if (b.id === "zera") { agenda = semente(); grava(); S = novo(); P = { dentro: false, dia: null, msg: null }; $("#dias").value = 21; perfis = DEDOS.map(x => perfil(S.look.formato, S.look.tamanho, x.leito)); marcaFoto(); $("#conta").hidden = false; muda(); fluxo(); pinta([0, 1, 2, 3, 4]); ver(false); }
  // A tela é redesenhada a cada toque: devolve o foco a quem usa teclado.
  if (!b.isConnected) { const k = Object.keys(d)[0]; if (k) document.querySelector(`[data-${k.replace(/[A-Z]/g, m => "-" + m.toLowerCase())}="${CSS.escape(d[k])}"]`)?.focus({ preventScroll: true }); }
});
$("#unhas").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.target.closest(".u")?.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "fd") {
    S.nome = $("#nome").value.trim(); S.fone = $("#fone").value.trim();
    const n = S.fone.replace(/\D/g, "");
    if (S.nome.length < 2) { $("#erro").textContent = "Escreva o seu nome."; $("#nome").focus(); }
    else if (n.length < 10 || n.length > 13) { $("#erro").textContent = "Confira o WhatsApp: DDD e número."; $("#fone").focus(); }
    else vaiPara("sinal");
  } else if (e.target.id === "fs") {
    if ($("#pin").value === "1234") { P.dentro = true; painel(); } else { $("#erro").textContent = "Senha errada. Na demonstração é 1234."; $("#pin").select(); }
  }
});
function marcaFoto() { $$("[data-foto]").forEach(b => b.setAttribute("aria-pressed", S.foto === `fotos/${b.dataset.foto}.webp`)); $("#refmsg").textContent = S.foto ? "Foto guardada. Ela vai junto com o seu horário." : ""; }
function foto(f) { S.foto = f; marcaFoto(); if (S.passo === "escolha") fluxo(); }
$("#arq").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const im = await createImageBitmap(f), k = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    foto(c.toDataURL("image/jpeg", .75));
  } catch (x) { $("#refmsg").textContent = "Não consegui abrir essa foto. Tente uma em JPG ou PNG."; }
});
// A barra de preço some quando o resumo já está na tela.
new IntersectionObserver(([x]) => $("#conta").classList.toggle("fora", x.isIntersecting), { rootMargin: "0px 0px -35% 0px" }).observe($("#marcar"));
addEventListener("storage", e => { if (e.key === CHAVE && e.newValue) { agenda = JSON.parse(e.newValue); if (!$("#painel").hidden) painel(); else if (S.passo === "escolha") { confere(); fluxo(); } } });

document.documentElement.style.transition = "none";
muda(); fluxo(); marcaFoto(); moldes();
S.look.unhas.forEach((u, i) => pinturas[i].innerHTML = unha({ cor: "nude", arte: "lisa" }, perfis[i], { ...opc(i), brilho: "fosco" }));
if (location.hash === "#painel") ver(true);
requestAnimationFrame(() => { document.documentElement.style.transition = ""; setTimeout(() => pinta([0, 1, 2, 3, 4], 170), parado.matches ? 0 : 350); });
