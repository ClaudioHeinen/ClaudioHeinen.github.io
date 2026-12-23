/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const parado = matchMedia("(prefers-reduced-motion:reduce)"), estreita = matchMedia("(max-width:860px)");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0"), hm = m => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const dataDe = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const diaTxt = s => { const d = dataDe(s); return SEMANA[d.getDay()] + ", " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1); };
const junta = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1];
const um = n => n.split(" ")[0];
const aperta = (sel, f) => $$(sel).forEach(b => b.setAttribute("aria-pressed", f(b)));

/* ---------- conteúdo (o que cada clínica troca) ---------- */
// x e y: posição no rosto, de 0 a 1, na foto fotos/rosto.webp
const ZONAS = [
  { id: "testa", n: "Testa", x: .41, y: .215, q: ["Linhas", "Oleosidade", "Manchas"] },
  { id: "olhos", n: "Olhos", x: .53, y: .43, q: ["Olheiras", "Linhas finas", "Bolsas"] },
  { id: "nariz", n: "Nariz", x: .375, y: .495, q: ["Cravos", "Poros", "Vasinhos"] },
  { id: "bochecha", n: "Bochecha", x: .575, y: .555, q: ["Manchas", "Marcas de espinha", "Vermelhidão"] },
  { id: "boca", n: "Boca", x: .39, y: .628, q: ["Linhas em volta", "Pelos", "Ressecamento"] },
  { id: "queixo", n: "Queixo", x: .40, y: .735, q: ["Espinhas", "Pelos", "Contorno"] },
  { id: "pescoco", n: "Pescoço", x: .45, y: .81, q: ["Flacidez", "Linhas", "Manchas de sol"] },
];
const zn = id => ZONAS.find(z => z.id === id);
const COND = [["gravida", "Grávida", "está grávida"], ["isotretinoina", "Isotretinoína nos últimos meses", "tomou isotretinoína há poucos meses"], ["sol", "Tomei sol esta semana", "tomou sol esta semana"], ["acido", "Uso ácido em casa", "usa ácido em casa"], ["ferida", "Herpes ou ferida aberta", "tem herpes ou ferida aberta"]];
const cd = id => COND.find(c => c[0] === id)[2];
// barra: melhor esperar. fala: dá para fazer, avisando antes.
// posso: [atividade] = [dia em que dá com cuidado, dia liberado, o cuidado]
const ATIV = [["trab", "Trabalhar"], ["make", "Usar maquiagem"], ["treino", "Treinar"], ["sol", "Tomar sol"], ["acido", "Usar ácidos em casa"]];
const TRAT = [
  { id: "limpeza", n: "Limpeza de pele", min: 80, quem: "Tainara", foto: "limpeza", alt: "Aparelho de limpeza passa na testa de uma cliente de touca", d: "Vapor, extração do que está entupido e uma máscara para acalmar.",
    sente: "Pressão na hora da extração, mais no nariz", ses: "Uma, repetida a cada 30 a 45 dias", total: 1, cada: 30, volta: "No mesmo dia, um pouco vermelha", barra: ["ferida"], fala: ["gravida", "isotretinoina", "acido"],
    posso: { trab: [0, 0], make: [1, 1], treino: [1, 1], sol: [1, 3, "só com protetor"], acido: [3, 3] }, fase: [[0, "Rosada nas áreas de extração. Só água fria e protetor."], [1, "A vermelhidão costuma baixar. Lave com sabonete suave."], [3, "Volta à sua rotina de casa."]] },
  { id: "micro", n: "Microagulhamento", min: 60, quem: "Lívia", foto: "micro", alt: "Caneta de microagulhamento perto do rosto de uma cliente deitada", d: "Uma caneta com agulhas bem finas faz microfuros na pele, que se recupera produzindo colágeno.",
    sente: "Ardência. Antes vai um anestésico em creme", ses: "De 3 a 5, uma por mês", total: 4, cada: 30, volta: "Dois dias, com cara de quem pegou sol", barra: ["gravida", "isotretinoina", "sol", "ferida"], fala: ["acido"],
    posso: { trab: [0, 2, "vai aparecer a vermelhidão"], make: [2, 3, "só base mineral"], treino: [2, 3, "leve, sem suar muito"], sol: [15, 30, "com protetor e chapéu"], acido: [7, 7] }, fase: [[0, "Vermelha e quente, como depois da praia. Não passe nada além do que a clínica mandou."], [2, "Mais seca e áspera. Hidrate e não puxe as pelinhas."], [5, "A superfície já fechou. Protetor todo dia."], [15, "Por fora está normal. Por dentro a pele ainda trabalha."]] },
  { id: "peeling", n: "Peeling químico", min: 40, quem: "Lívia", foto: "peeling", alt: "Profissional aplica produto com pincel no rosto de uma cliente", d: "Um ácido escolhido para a sua pele solta a camada de cima, que descama nos dias seguintes.",
    sente: "Calor e pinicação por alguns minutos", ses: "De 3 a 6, a cada 15 a 30 dias", total: 4, cada: 21, volta: "Descama do terceiro ao sétimo dia", barra: ["gravida", "isotretinoina", "sol", "ferida"], fala: ["acido"],
    posso: { trab: [0, 7, "a pele vai descamar"], make: [2, 7, "marca onde descama"], treino: [2, 3, "leve, sem suar muito"], sol: [15, 30, "com protetor e chapéu"], acido: [10, 10] }, fase: [[0, "Repuxando e um pouco rosada."], [3, "Começa a descamar. Não puxe: deixa marca."], [7, "A descamação costuma terminar."], [15, "Pele nova pede protetor de manhã e à tarde."]] },
  { id: "laser", n: "Depilação a laser", min: 30, quem: "Lívia", foto: "laser", alt: "Aplicação de laser na perna de uma cliente", d: "A luz aquece a raiz do pelo. Venha com a área raspada na véspera, sem cera nem pinça.",
    sente: "Estalinhos quentes, com ar frio junto", ses: "De 8 a 10, a cada 30 a 45 dias", total: 8, cada: 35, volta: "Na hora", barra: ["gravida", "sol", "ferida"], fala: ["isotretinoina", "acido"],
    posso: { trab: [0, 0], make: [1, 1], treino: [1, 2, "se não estiver ardendo"], sol: [7, 15, "com protetor na área"], acido: [5, 5] }, fase: [[0, "Bolinhas em volta dos pelos, que somem em horas."], [2, "Pele calma. Hidrate a área."], [7, "Os pelos começam a cair sozinhos."], [15, "Raspe se precisar. Cera e pinça, não."]] },
  { id: "drenagem", n: "Drenagem linfática", min: 60, quem: "Tainara", foto: "drenagem", alt: "Pernas erguidas sobre um sofá claro, com as mãos na panturrilha", d: "Massagem lenta e leve, no sentido da circulação, para quem se sente inchada.",
    sente: "Nada. Muita gente dorme", ses: "Uma ou duas por semana, conforme o caso", total: 6, cada: 7, volta: "Na hora", barra: ["ferida"], fala: ["gravida"],
    posso: { trab: [0, 0], make: [0, 0], treino: [0, 0], sol: [0, 0], acido: [0, 0] }, fase: [[0, "Beba água. É normal ir mais vezes ao banheiro."], [2, "Nenhum cuidado especial."]] },
  { id: "linhas", n: "Linhas de expressão", min: 30, quem: "Lívia", foto: "linhas", alt: "Profissional de luvas examina a lateral do rosto de uma cliente", d: "Aplicação em pontos marcados no rosto. O produto e a dose são definidos na avaliação.",
    sente: "Picadas rápidas, com gelo antes", ses: "Uma, com revisão em 15 dias", total: 1, cada: 15, volta: "No mesmo dia", barra: ["gravida", "ferida"], fala: ["isotretinoina"],
    posso: { trab: [0, 0], make: [1, 1], treino: [1, 2, "leve, sem baixar a cabeça"], sol: [1, 2, "sem calor forte no rosto"], acido: [2, 2] }, fase: [[0, "Não deite nem massageie o rosto nas primeiras horas."], [1, "Pode ficar um roxinho no ponto da picada."], [3, "O efeito aparece aos poucos, ao longo dos dias."], [15, "Hora da revisão com a Lívia."]] },
];
const tr = id => TRAT.find(t => t.id === id);
const AVAL = 40, ABRE = 9 * 60, FECHA = 18 * 60, NOMES = { "Lívia": "Lívia Prates", "Tainara": "Tainara Dorn" };
const nomeS = s => s === "avaliacao" ? "Avaliação" : tr(s).n, durS = s => s === "avaliacao" ? AVAL : tr(s).min, quemS = s => s === "avaliacao" ? "Lívia" : tr(s).quem;

/* ---------- agenda da demonstração, só neste aparelho ---------- */
const CHAVE = "poro-demo-v1";
const FERIADO = ["12-25", "01-01"];
const DIAS = (() => { const r = [], d = new Date(); for (let i = d.getHours() >= 16 ? 1 : 0; r.length < 8; i++) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (x.getDay() && !FERIADO.includes(ymd(x).slice(5))) r.push(ymd(x)); } return r; })();
const semente = () => [
  { id: 1, dia: DIAS[0], ini: 540, serv: "avaliacao", nome: "Marina Alves", marcas: { bochecha: ["Manchas", "Marcas de espinha"], testa: ["Oleosidade"] }, cond: ["acido"] },
  { id: 2, dia: DIAS[0], ini: 630, serv: "micro", nome: "Joice Kern", marcas: {}, cond: ["sol"], feitas: 2 },
  { id: 3, dia: DIAS[0], ini: 630, serv: "limpeza", nome: "Paula Ritter", marcas: {}, cond: [], feitas: 0 },
  { id: 4, dia: DIAS[0], ini: 840, serv: "laser", nome: "Renata Dias", marcas: {}, cond: [], feitas: 5 },
  { id: 5, dia: DIAS[1], ini: 600, serv: "peeling", nome: "Luiza Heck", marcas: {}, cond: [], feitas: 1 },
  { id: 6, dia: DIAS[1], ini: 900, serv: "avaliacao", nome: "Tainá Moraes", marcas: { olhos: ["Olheiras"], queixo: ["Contorno"] }, cond: [] },
  { id: 7, dia: DIAS[2], ini: 570, serv: "drenagem", nome: "Débora Nunes", marcas: {}, cond: ["gravida"], feitas: 3 },
];
let agenda;
const le = () => {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE)); if (!Array.isArray(l)) return null;
    return l.filter(a => a && typeof a.dia === "string" && typeof a.nome === "string" && Number.isFinite(a.ini) && (a.serv === "avaliacao" || tr(a.serv))).map(a => ({ ...a, marcas: a.marcas || {}, cond: Array.isArray(a.cond) ? a.cond.filter(c => COND.some(x => x[0] === c)) : [] }));
  } catch (e) { return null; }
};
const grava = () => { try { localStorage.setItem(CHAVE, JSON.stringify(agenda)); } catch (e) { /* modo privado: vale só nesta visita */ } };
agenda = le();
if (!Array.isArray(agenda) || !agenda.some(a => a.dia >= DIAS[0])) { agenda = semente(); grava(); }

const novo = () => ({ zona: "olhos", marcas: {}, cond: [], trat: "limpeza", depois: "limpeza", serv: "avaliacao", dia: DIAS[0], ini: null, nome: "", fone: "", passo: "escolha", feito: null });
let S = novo();
const zonasMarcadas = m => ZONAS.filter(z => (m[z.id] || []).length);
const total = m => Object.values(m).reduce((t, q) => t + q.length, 0);
const resumoM = m => zonasMarcadas(m).map(z => `${z.n}: ${junta(m[z.id]).toLowerCase()}`);
const mapa = (m, b) => `<div class="mapa" style="--b:${b}px"><div class="cm"><img src="fotos/rosto.webp" alt="${total(m) ? "Rosto com os pontos marcados: " + esc(resumoM(m).join("; ")) : "Rosto sem pontos marcados"}">${zonasMarcadas(m).map(z => `<i style="left:${z.x * 100}%;top:${z.y * 100}%"></i>`).join("")}</div></div>`;

/* ---------- a lupa ---------- */
const AUM = 2.3;
const rosto = $("#rosto"), lupa = $("#lupa"), vB = $(".vidro .branca"), vW = $(".vidro .wood"), braco = $("#braco");
const [pS, p1, p2] = braco.querySelectorAll("path"), [j1, j2] = braco.querySelectorAll("circle");
let chao = 0, W = 0, H = 0, D = 0, folga = 0, px = .41, py = .1, anima = 0;
function mede() {
  W = rosto.offsetWidth; H = rosto.offsetHeight; D = lupa.offsetWidth; folga = parseFloat(getComputedStyle(lupa).paddingLeft);
  chao = rosto.parentElement.offsetHeight - (estreita.matches ? 0 : 68);
  for (const v of [vB, vW]) v.style.width = W * AUM + "px";
  j1.setAttribute("r", D * .035); j2.setAttribute("r", D * .035);
  poe(px, py);
}
function poe(x, y) {
  px = x; py = y;
  const X = x * W, Y = y * H, r = D / 2 - folga;
  // Perto do pescoço a foto sobe junto, para a lupa nunca ficar cortada.
  const sobe = Math.max(0, Math.min(rosto.offsetTop + H - chao, rosto.offsetTop + Y + D / 2 + 6 - chao));
  rosto.style.transform = `translateY(${-sobe}px)`;
  lupa.style.transform = `translate(${X}px,${Y}px)`;
  const t = `translate(${r - X * AUM}px,${r - Y * AUM}px)`; vB.style.transform = t; vW.style.transform = t;
  // O braço da luminária: dois ossos presos na borda direita da tela.
  const palco = rosto.parentElement.getBoundingClientRect(), R = rosto.getBoundingClientRect();
  const ax = Math.min(palco.right - R.left, W) + 20, ay = sobe - H * .06, ang = Math.atan2(ay - Y, ax - X) , bx = X + Math.cos(ang - .1) * D * .53, by = Y + Math.sin(ang - .1) * D * .53;
  const dx = ax - bx, dy = ay - by, d = Math.hypot(dx, dy) || 1, L = Math.max(W * .3, d * .57), h = Math.sqrt(Math.max(0, L * L - d * d / 4));
  const cx = bx + dx / 2 + dy / d * h * -1, cy = by + dy / 2 + dx / d * h;
  // O cotovelo dobra para fora do rosto.
  const ex = Math.max(cx, bx + dx / 2 - dy / d * h), ey = ex === cx ? cy : by + dy / 2 - dx / d * h;
  p1.setAttribute("d", `M${bx} ${by}L${ex} ${ey}`); p2.setAttribute("d", `M${ex} ${ey}L${ax} ${ay}`);
  pS.setAttribute("d", `M${bx - 10} ${by + 26}L${ex - 10} ${ey + 26}L${ax - 10} ${ay + 26}`);
  j1.setAttribute("cx", bx); j1.setAttribute("cy", by); j2.setAttribute("cx", ex); j2.setAttribute("cy", ey);
  if (pega) { const z = perto(x, y)[0]; if (z.id !== S.zona) { S.zona = z.id; zona(); } }
}
const perto = (x, y) => ZONAS.map(z => [z, Math.hypot(z.x - x, (z.y - y) * H / W)]).sort((a, b) => a[1] - b[1])[0];
function vai(x, y, ms = 650) {
  cancelAnimationFrame(anima);
  if (parado.matches) return poe(x, y);
  const x0 = px, y0 = py, t0 = performance.now();
  (function passo(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 4); poe(x0 + (x - x0) * e, y0 + (y - y0) * e); if (k < 1) anima = requestAnimationFrame(passo); })(t0);
}
const irZona = id => { mexeu = true; const z = zn(id); S.zona = id; zona(); vai(z.x, z.y); };
let pega = null;
const pos = e => { const r = rosto.getBoundingClientRect(); return [(e.clientX - r.left) / W, (e.clientY - r.top) / H]; };
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
let mexeu = false, toque = null;
lupa.addEventListener("pointerdown", e => { mexeu = true; toque = [e.clientX, e.clientY]; cancelAnimationFrame(anima); const [x, y] = pos(e); pega = [px - x, py - y]; lupa.setPointerCapture(e.pointerId); e.stopPropagation(); });
lupa.addEventListener("pointermove", e => { if (!pega) return; const [x, y] = pos(e); poe(lim(x + pega[0], .16, .8), lim(y + pega[1], .06, .83)); });
lupa.addEventListener("pointercancel", () => pega = null);
lupa.addEventListener("pointerup", e => {
  pega = null;
  // Toque parado em cima de um ponto que a lupa está cobrindo.
  if (Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) > 6) return;
  const [z, dist] = perto(...pos(e)); if (dist * W < 26) irZona(z.id);
});
lupa.addEventListener("click", e => e.stopPropagation());
rosto.addEventListener("click", e => { if (e.target.closest("button")) return; const x = lim(pos(e)[0], .16, .8), y = lim(pos(e)[1], .06, .83); S.zona = perto(x, y)[0].id; zona(); vai(x, y); });
lupa.addEventListener("keydown", e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); irZona(ZONAS[(ZONAS.findIndex(z => z.id === S.zona) + k + 7) % 7].id); });

$("#pontos").innerHTML = ZONAS.map(z => `<button type="button" tabindex="-1" data-zona="${z.id}" aria-label="${z.n}" style="left:${z.x * 100}%;top:${z.y * 100}%"></button>`).join("");
function zona() {
  const z = zn(S.zona), m = S.marcas[z.id] || [];
  $("#zona").textContent = z.n;
  $("#queixas").innerHTML = z.q.map(q => `<button type="button" data-q="${q}" aria-pressed="${m.includes(q)}">${q}</button>`).join("");
  lupa.setAttribute("aria-valuenow", ZONAS.indexOf(z) + 1); lupa.setAttribute("aria-valuetext", z.n);
}
function conta() {
  $$("#pontos button").forEach(b => b.classList.toggle("tem", !!(S.marcas[b.dataset.zona] || []).length));
  const n = total(S.marcas);
  $("#contaT").textContent = n ? resumoM(S.marcas).join(". ") : "Marque no rosto o que você quer conversar.";
  $("#conta .bt").textContent = n ? "Levar à avaliação" : "Marcar avaliação";
}
function luz(l) {
  if (l === "wood" && !vW.getAttribute("src")) vW.src = "fotos/rosto-wood.webp";
  $("#abre").classList.toggle("wood", l === "wood"); aperta("[data-luz]", b => b.dataset.luz === l);
  $("meta[name=theme-color]").content = l === "wood" ? "#140a3a" : "#c8b5f5";
}

/* ---------- tratamentos ---------- */
const situa = t => { const b = S.cond.filter(c => t.barra.includes(c)), f = S.cond.filter(c => t.fala.includes(c)); return b.length ? ["nao", b] : f.length ? ["fala", f] : null; };
function lista() {
  const ficha = $("#ficha"); ficha.remove();
  $("#lista").innerHTML = TRAT.map(t => { const s = situa(t); return `<li><button type="button" class="n" data-trat="${t.id}" aria-expanded="${t.id === S.trat}" aria-controls="ficha">${t.n}${s ? `<span class="av ${s[0]}">${s[0] === "nao" ? "Espere" : "Avise antes"}</span>` : ""}</button></li>`; }).join("");
  aperta("[data-cond]", b => S.cond.includes(b.dataset.cond));
  const n = TRAT.filter(t => (situa(t) || [])[0] === "nao").length;
  $("#condT").textContent = S.cond.length ? (n ? `${n} ${n === 1 ? "tratamento fica" : "tratamentos ficam"} para depois. ` : "") + "Isso já vai anotado na sua ficha." : "Toque para ver o que dá para fazer agora e o que é melhor esperar.";
  onde(ficha);
  if (!S.trat) { ficha.hidden = true; return; }
  const t = tr(S.trat), s = situa(t); ficha.hidden = false;
  ficha.innerHTML = `<img class="fo" src="fotos/${t.foto}.webp" alt="${t.alt}"><p>${t.d}</p>
  ${s ? `<span class="al ${s[0]}">${s[0] === "nao" ? `Melhor esperar, já que você ${junta(s[1].map(cd))}. Na avaliação a Lívia diz quando dá.` : `Avise antes de marcar que você ${junta(s[1].map(cd))}. A profissional decide se adapta ou espera.`}</span>` : ""}
  <dl><div><dt>O que se sente</dt><dd>${t.sente}</dd></div><div><dt>Duração</dt><dd>${t.min} minutos</dd></div><div><dt>Sessões</dt><dd>${t.ses}</dd></div><div><dt>Volta à rotina</dt><dd>${t.volta}</dd></div><div><dt>Quem faz</dt><dd>${NOMES[t.quem]}</dd></div><div><dt>Valor</dt><dd>Por escrito, no plano da avaliação</dd></div></dl>`;
}
function onde(f = $("#ficha")) { const li = $(`[data-trat="${S.trat}"]`)?.parentElement; if (estreita.matches && li) li.append(f); else $(".dois").append(f); }
estreita.addEventListener("change", () => { if (!estreita.matches && !S.trat) S.trat = "limpeza"; lista(); });

/* ---------- depois ---------- */
const IC = { sim1: '<path d="M4 13l5 5L20 6"/>', cui: '<path d="M12 4v10M12 19.500v.1"/>', nao: '<path d="M6 6l12 12M18 6L6 18"/>' };
function posso() {
  const t = tr(S.depois), d = +$("#dia").value;
  $("#qual").value = t.id; $("#dia").style.setProperty("--p", d / 30 * 100 + "%");
  const txt = d === 0 ? "No dia" : d === 1 ? "1 dia depois" : d + " dias depois";
  $("#diaN").textContent = txt; $("#dia").setAttribute("aria-valuetext", txt);
  $("#pele").textContent = [...t.fase].reverse().find(f => d >= f[0])[1];
  $("#posso").innerHTML = ATIV.map(([k, n]) => { const [c, l, o] = t.posso[k], s = d >= l ? "sim1" : d >= c ? "cui" : "nao";
    return `<li class="${s}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[s]}</svg><div><b>${n}</b>${s === "sim1" ? "Pode" : s === "cui" ? "Pode, " + o : `Ainda não. Libera ${c - d === 1 ? "no dia seguinte" : `em ${c - d} dias`}`}</div></li>`; }).join("");
}

/* ---------- marcar ---------- */
function livres(dia, serv) {
  if (dia < ymd(new Date())) return [];
  const min = durS(serv), oc = agenda.filter(a => a.dia === dia && quemS(a.serv) === quemS(serv)), g = new Date(), h = ymd(g) === dia ? g.getHours() * 60 + g.getMinutes() + 30 : 0, r = [];
  for (let m = ABRE; m + min <= FECHA; m += 30) if (m >= h && !(m < 780 && m + min > 720) && oc.every(a => m + min <= a.ini || m >= a.ini + durS(a.serv))) r.push(m);
  return r;
}
function fluxo() {
  const el = $("#fluxo"), hs = livres(S.dia, S.serv);
  if (S.ini !== null && !hs.includes(S.ini) && S.passo !== "ok") S.ini = null;
  if (S.passo === "escolha") {
    const m = resumoM(S.marcas), c = COND.filter(x => S.cond.includes(x[0])).map(x => x[1]), av = S.serv === "avaliacao", trava = !av && (situa(tr(S.serv)) || [])[0] === "nao" ? S.cond.filter(x => tr(S.serv).barra.includes(x)) : null;
    el.innerHTML = `<div class="flx"><div><h2 id="hq">Marque a sua ${av ? "avaliação" : "sessão"}</h2>
    <h3>É a primeira vez?</h3><div class="chips"><button type="button" data-serv="avaliacao" aria-pressed="${S.serv === "avaliacao"}">Sim, quero a avaliação</button><button type="button" data-serv="sessao" aria-pressed="${S.serv !== "avaliacao"}">Já tenho plano, quero a próxima sessão</button></div>
    ${S.serv !== "avaliacao" ? `<h3>Sessão de quê?</h3><div class="chips">${TRAT.map(t => `<button type="button" data-serv="${t.id}" aria-pressed="${t.id === S.serv}">${t.n}</button>`).join("")}</div>` : ""}
    ${S.aviso ? `<p class="al2" role="alert">${S.aviso}</p>` : ""}<h3>Que dia?</h3><div class="dias" role="group" aria-label="Dia">${DIAS.map(d => `<button type="button" data-dia="${d}" aria-pressed="${d === S.dia}" aria-label="${diaTxt(d)}">${SEM[dataDe(d).getDay()]}<b>${pad(dataDe(d).getDate())}</b></button>`).join("")}</div>
    <h3>Que horas?</h3>${hs.length ? `<div class="horas" role="group" aria-label="Hora">${hs.map(h => `<button type="button" data-hora="${h}" aria-pressed="${h === S.ini}">${hm(h)}</button>`).join("")}</div>` : `<p>Esse dia já encheu. Tente o próximo.</p>`}</div>
    <aside class="resumo" aria-label="Resumo">${mapa(S.marcas, 24)}<div class="in"><dl>
    <div><dt>Horário</dt><dd>${nomeS(S.serv)}, ${durS(S.serv)} min com ${NOMES[quemS(S.serv)]}</dd></div>
    <div><dt>Na lupa</dt><dd>${m.length ? m.map(esc).join("<br>") : `<a href="#abre">Marcar no rosto</a>`}</dd></div>
    ${c.length ? `<div><dt>Avisos</dt><dd>${c.join("<br>")}</dd></div>` : ""}
    <div><dt>Quando</dt><dd>${S.ini === null ? "a escolher" : diaTxt(S.dia) + ", às " + hm(S.ini)}</dd></div></dl>
    ${trava ? `<p class="trava">Melhor esperar, já que você ${junta(trava.map(cd))}. Marque uma avaliação e a Lívia diz quando dá.</p><button type="button" class="bt" data-serv="avaliacao">Trocar por avaliação</button>` : `<button type="button" class="bt" id="segue" ${S.ini === null ? "disabled" : ""}>${S.ini === null ? "Escolha o horário" : "Continuar"}</button>`}</div></aside></div>`;
  } else if (S.passo === "dados") {
    el.innerHTML = `<form class="est" id="fd" novalidate><h2 id="hq">Quem vem?</h2><p>${nomeS(S.serv)}, ${diaTxt(S.dia)}, às ${hm(S.ini)}.</p>
    <label for="nome">Nome</label><input id="nome" autocomplete="name" maxlength="60" aria-describedby="erro" value="${esc(S.nome)}"><label for="fone">WhatsApp com DDD</label><input id="fone" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="55 99999-9999" aria-describedby="erro" value="${esc(S.fone)}">
    <p class="erro" id="erro" role="alert"></p><button class="bt">Confirmar horário</button><button type="button" class="bt v" data-passo="escolha">Voltar</button></form>`;
  } else {
    const a = agenda.find(x => x.id === S.feito); if (!a) { S.passo = "escolha"; return fluxo(); }
    el.innerHTML = `<div class="ok">${mapa(a.marcas, 26)}<div><h2 id="hq">Até lá, ${esc(um(a.nome))}!</h2><p class="q">${diaTxt(a.dia)}<br>às ${hm(a.ini)}</p><p>${nomeS(a.serv)} com ${NOMES[quemS(a.serv)]}, ${durS(a.serv)} minutos. Venha sem maquiagem e traga o nome dos remédios que usa.</p>
    <div class="est"><button type="button" class="bt" id="verP">Ver como a clínica recebe</button><button type="button" class="bt v" id="outra">Marcar outro</button></div></div></div>`;
  }
}
function passo(p) { S.passo = p; fluxo(); const m = $("#marcar"); m.scrollIntoView({ block: "start" }); m.focus({ preventScroll: true }); }

/* ---------- painel da clínica ---------- */
let P = { dentro: false, dia: null, sel: null, msg: null };
const soma = (s, n) => { const d = dataDe(s); d.setDate(d.getDate() + n); while (!d.getDay() || FERIADO.includes(ymd(d).slice(5))) d.setDate(d.getDate() + 1); return ymd(d); };
const HOJE = [
  { n: "Camila Prado", t: "Peeling químico, dia 3", m: "Oi, Camila! Terceiro dia do peeling: agora é normal descamar. Não puxe as pelinhas e reforce o protetor. Se arder muito, me mande uma foto." },
  { n: "Simone Alff", t: "Microagulhamento, dia 2", m: "Oi, Simone! Hoje a pele costuma ficar seca e áspera. Continue com o hidratante que passei. Maquiagem só mineral, e nada de sol." },
  { n: "Bruna Lenz", t: "Depilação a laser, sessão 4 faz 38 dias", m: "Oi, Bruna! Já dá para fazer a sessão 5 do laser. Tenho quinta às 15h. Fica bom? Lembre de raspar na véspera." },
];
const recado = t => `<div class="msg" role="status">${esc(t)}<small>No site real, este texto abre pronto no WhatsApp da cliente.</small></div>`;
function painel() {
  const el = $("#painel");
  if (!P.dentro) { el.innerHTML = `<form class="est" id="fs"><h2>Agenda da clínica</h2><p>Área só da equipe. Na demonstração a senha é <b>1234</b>.</p><label for="pin">Senha</label><input id="pin" type="password" inputmode="numeric" autocomplete="off"><p class="erro" id="erro" role="alert"></p><button class="bt">Entrar</button></form>`; return; }
  P.dia ??= DIAS[0];
  const h0 = ymd(new Date()), dias = [...new Set([h0, ...DIAS])].filter(d => d >= h0);
  const l = agenda.filter(a => a.dia === P.dia).sort((a, b) => a.ini - b.ini), a = l.find(x => x.id === P.sel) || l[0];
  const alerta = x => { if (x.serv === "avaliacao") return x.cond.length ? ["Avisou que " + junta(x.cond.map(cd)), 0] : null; const b = x.cond.filter(c => tr(x.serv).barra.includes(c)), f = x.cond.filter(c => tr(x.serv).fala.includes(c)); return b.length ? [`Não fazer hoje: ${junta(b.map(cd))}`, 1] : f.length ? [`Conferir antes: ${junta(f.map(cd))}`, 0] : null; };
  let det = `<p>Nenhum horário marcado nesse dia.</p>`;
  if (a) {
    const al = alerta(a), t = a.serv === "avaliacao" ? null : tr(a.serv), f = a.feitas || 0, n = t ? Math.max(t.total, f) : 0, ev = t && f < n ? f + 1 : 0, temM = total(a.marcas) > 0, reg = ev && !a.volta && a.dia <= DIAS[0] && !(al && al[1]);
    const texto = al && al[1] ? `Oi, ${um(a.nome)}! Vi que você ${junta(a.cond.map(cd))}. Para sua segurança, ${a.cond.some(c => c === "gravida" || c === "isotretinoina") ? `a sessão de ${t.n.toLowerCase()} fica para depois. Quer vir conversar para montarmos outro plano?` : `vamos passar a sessão de ${t.n.toLowerCase()} para outra data? Tenho ${diaTxt(soma(a.dia, 14))}.`}` : `Oi, ${um(a.nome)}! Passando para confirmar: ${diaTxt(a.dia)}, às ${hm(a.ini)}, ${nomeS(a.serv).toLowerCase()} aqui na Poro. Venha sem maquiagem. Até lá!`;
    det = `<article class="det ${temM ? "" : "so"}">${temM ? mapa(a.marcas, 30) : ""}<div class="dt"><h3>${esc(a.nome)}</h3><p>${nomeS(a.serv)}, ${hm(a.ini)} às ${hm(a.ini + durS(a.serv))}, com ${NOMES[quemS(a.serv)]}</p>
    ${al ? `<div class="aviso">${al[0]}</div>` : ""}
    ${temM ? `<dl>${zonasMarcadas(a.marcas).map(z => `<div><dt>${z.n}</dt><dd>${junta(a.marcas[z.id])}</dd></div>`).join("")}</dl>` : a.serv === "avaliacao" ? "<p>Não marcou nada na lupa. Comece perguntando o que incomoda.</p>" : ""}
    ${t ? `<b>${n > 1 ? `${f} de ${n} sessões feitas` : f ? "Sessão feita" : "Sessão única"}</b><div class="sess" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < f ? "f" : ""}"></i>`).join("")}</div>${a.volta ? `<p>${n > 1 && f < n ? "Próxima" : "Retorno"} a partir de ${diaTxt(a.volta)}. A Poro lembra você de chamar.</p>` : ""}` : ""}
    ${reg ? `<button type="button" class="bt" data-sessao="${a.id}">Registrar sessão ${ev}</button> ` : ""}<button type="button" class="bt ${reg ? "v" : ""}" data-msg="a${a.id}">${al && al[1] ? "Propor outra data" : "Confirmar por mensagem"}</button>
    ${P.msg === "a" + a.id ? recado(texto) : ""}</div></article>`;
  }
  el.innerHTML = `<div class="ptopo"><h2 tabindex="-1">Agenda da clínica</h2><div class="dias" role="group" aria-label="Dia">${dias.map(d => `<button type="button" data-pdia="${d}" aria-pressed="${d === P.dia}" aria-label="${diaTxt(d)}">${SEM[dataDe(d).getDay()]}<b>${pad(dataDe(d).getDate())}</b></button>`).join("")}</div></div>
  <div class="pg"><div class="ag">${l.map(x => { const al = alerta(x); return `<button type="button" data-sel="${x.id}" aria-pressed="${x === a}"><time>${hm(x.ini)}</time><span><b>${esc(x.nome)}</b><small>${nomeS(x.serv)}, ${quemS(x.serv)}${total(x.marcas) ? `, ${total(x.marcas)} ${total(x.marcas) === 1 ? "ponto" : "pontos"} na lupa` : ""}</small>${al ? `<em>${al[0]}</em>` : ""}</span></button>`; }).join("")}</div>${det}</div>
  <section class="msgs"><h3>Mensagens para mandar hoje</h3><ul>${HOJE.map((h, i) => `<li><div><b>${h.n}</b><small>${h.t}</small></div><button type="button" class="bt v" data-msg="h${i}">Ver mensagem</button>${P.msg === "h" + i ? recado(h.m) : ""}</li>`).join("")}</ul></section>`;
}
function ver(p) {
  $("#cliente").hidden = p; $("#painel").hidden = !p; aperta("#vC", () => !p); aperta("#vP", () => p);
  history.replaceState(null, "", p ? "#painel" : location.pathname + location.search);
  if (p) painel(); else mede();
  scrollTo({ top: 0, behavior: "instant" });
}

/* ---------- toques ---------- */
// Quem usa teclado não perde o lugar quando a lista é redesenhada.
const foca = s => $(s)?.focus({ preventScroll: true });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset, troca = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
  if (d.zona) irZona(d.zona);
  else if (d.q) { S.marcas[S.zona] = troca(S.marcas[S.zona] || [], d.q); zona(); conta(); fechaOk(); foca(`[data-q="${d.q}"]`); }
  else if (d.luz) luz(d.luz);
  else if (d.cond) { S.cond = troca(S.cond, d.cond); lista(); fechaOk(); }
  else if (d.trat) {
    const y = b.getBoundingClientRect().top; S.trat = estreita.matches && S.trat === d.trat ? null : d.trat; if (S.trat) S.depois = S.trat;
    lista(); posso(); const n = $(`[data-trat="${d.trat}"]`); if (estreita.matches) scrollBy({ top: n.getBoundingClientRect().top - y, behavior: "instant" }); foca(`[data-trat="${d.trat}"]`);
  }
  else if (d.serv) { S.serv = d.serv === "sessao" ? (S.serv === "avaliacao" ? S.trat || "limpeza" : S.serv) : d.serv; fluxo(); foca(`[data-serv="${d.serv}"]`); }
  else if (d.dia) { S.dia = d.dia; S.ini = null; fluxo(); foca(`[data-dia="${d.dia}"]`); }
  else if (d.hora) { S.aviso = ""; S.ini = +d.hora; fluxo(); foca(`[data-hora="${d.hora}"]`); }
  else if (b.id === "segue") passo("dados");
  else if (d.passo) passo(d.passo);
  else if (b.id === "outra") { S.ini = null; passo("escolha"); }
  else if (b.id === "verP") { const a = agenda.find(x => x.id === S.feito); if (!a) return passo("escolha"); P.dia = a.dia; P.sel = a.id; P.msg = null; ver(true); foca(P.dentro ? `[data-sel="${a.id}"]` : "#pin"); }
  else if (b.id === "vC") ver(false);
  else if (b.id === "vP") ver(true);
  else if (d.pdia) { P.dia = d.pdia; P.sel = P.msg = null; painel(); foca(`[data-pdia="${d.pdia}"]`); }
  else if (d.sel) { P.sel = +d.sel; P.msg = null; painel(); foca(`[data-sel="${d.sel}"]`); if (estreita.matches) $(".det").scrollIntoView({ block: "start" }); }
  else if (d.msg) { P.msg = P.msg === d.msg ? null : d.msg; painel(); foca(`[data-msg="${d.msg}"]`); }
  else if (d.sessao) { const a = agenda.find(x => x.id === +d.sessao); a.feitas = (a.feitas || 0) + 1; a.volta = soma(a.dia, tr(a.serv).cada); grava(); painel(); foca(`[data-sel="${a.id}"]`); }
  else if (b.id === "zera") { agenda = semente(); grava(); S = novo(); P = { dentro: P.dentro, dia: null, sel: null, msg: null }; $("#dia").value = 1; luz("branca"); tudo(); ver(!$("#painel").hidden); irZona("olhos"); }
});
const fechaOk = () => { if (S.passo !== "escolha") { if (S.passo === "ok") S.ini = null; S.passo = "escolha"; } fluxo(); };
document.addEventListener("submit", e => {
  e.preventDefault();
  const erro = (t, c) => { $("#erro").textContent = t; $$("[aria-invalid]").forEach(x => x.removeAttribute("aria-invalid")); $(c).setAttribute("aria-invalid", "true"); $(c).focus(); };
  if (e.target.id === "fs") { if ($("#pin").value !== "1234") return erro("Senha errada. Na demonstração é 1234.", "#pin"); P.dentro = true; painel(); return foca(P.sel ? `[data-sel="${P.sel}"]` : "#painel h2"); }
  S.nome = $("#nome").value.trim(); S.fone = $("#fone").value.trim();
  const num = S.fone.replace(/\D/g, "").replace(/^0+/, "").replace(/^55(?=\d{10,11}$)/, "");
  if (!/\p{L}{2}/u.test(S.nome)) return erro("Escreva o seu nome.", "#nome");
  if (!/^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(num)) return erro("Confira o WhatsApp com DDD.", "#fone");
  if (!livres(S.dia, S.serv).includes(S.ini)) { S.ini = null; S.aviso = "Esse horário acabou de ser ocupado. Escolha outro."; return passo("escolha"); }
  S.feito = Date.now(); agenda.push({ id: S.feito, dia: S.dia, ini: S.ini, serv: S.serv, nome: S.nome, fone: S.fone, marcas: JSON.parse(JSON.stringify(S.marcas)), cond: [...S.cond], feitas: 0 }); grava(); passo("ok");
});
document.addEventListener("input", e => { if (e.target.id === "nome" || e.target.id === "fone") S[e.target.id] = e.target.value; });
$("#dia").addEventListener("input", posso);
$("#qual").addEventListener("change", e => { S.depois = e.target.value; posso(); });
// Duas abas abertas conversam: a cliente marca numa, a clínica vê na outra.
addEventListener("storage", e => { if (e.key !== CHAVE) return; const n = le(); if (!Array.isArray(n)) return; agenda = n; if (!$("#painel").hidden) { if (P.dentro) painel(); } else if (S.passo !== "dados") fluxo(); });
new ResizeObserver(() => { if (rosto.offsetWidth) mede(); }).observe(rosto);

function tudo() { zona(); conta(); lista(); posso(); fluxo(); }
$("#qual").innerHTML = TRAT.map(t => `<option value="${t.id}">${t.n}</option>`).join("");
$("#cond").innerHTML = COND.map(([k, n]) => `<button type="button" data-cond="${k}" aria-pressed="false">${n}</button>`).join("");
tudo();
if (location.hash === "#painel") ver(true);
mede();
// A lupa chega sozinha: desce da testa até o olho para mostrar que se mexe.
setTimeout(() => { if (!mexeu) vai(zn("olhos").x, zn("olhos").y, 1700); }, parado.matches ? 0 : 500);
// Nitidez de verdade dentro da lupa, depois que a página já abriu.
const nitida = new Image(); nitida.onload = () => { vB.src = nitida.src; }; nitida.src = "fotos/rosto-g.webp";
// Na hora de marcar, a barra de baixo sai da frente dos botões.
new IntersectionObserver(([e]) => $("#conta").classList.toggle("fora", e.isIntersecting), { rootMargin: "0px 0px -35% 0px" }).observe($("#marcar"));
addEventListener("hashchange", () => { const p = location.hash === "#painel"; if (p && $("#painel").hidden) ver(true); });
