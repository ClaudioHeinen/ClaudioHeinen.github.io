/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const zap = (texto, n = "5555999422293") => `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
$$("[data-wa]").forEach(a => a.href = zap(a.dataset.wa, a.dataset.n));

// A rua: um comércio aceso por vez, e o painel diz o que fazemos por ele.
const quero = o => zap(`Olá! Vim pelo site da Heinen & Co. e quero ${o}.`);
const LOJAS = [
  ["Barbearia", "O cliente escolhe o corte e o horário pelo celular. Você vê quem vem num painel só seu.", "Testar a agenda", "barbearia/"],
  ["Lancheria", "O cliente monta o pedido sozinho, e ele chega pronto na cozinha, com endereço e pagamento.", "Testar o cardápio", "lanches/"],
  ["Loja de roupas", "Sua vitrine aberta depois que a porta fecha. A peça e o tamanho chegam escolhidos no seu WhatsApp.", "Testar a loja", "roupas/"],
  ["Salão de beleza", "A cliente escolhe o serviço e marca o horário sem precisar esperar você largar a escova.", "Quero uma agenda online", quero("uma agenda online para o meu salão")],
  ["Pet shop", "Banho e tosa com hora marcada pelo site, sem perder o telefone tocando com o cachorro na banheira.", "Testar o petshop", "petshop/"],
  ["Oficina", "Quem fica na mão procura no Google. Telefone, horário e endereço certos trazem o carro até você.", "Quero arrumar meu perfil", quero("arrumar o perfil da minha empresa no Google")],
];
const rua = $("#rua"), lojas = $$(".loja"), cena = $(".cena"), diz = $("#diz"), vai = $("#vai");
const estreita = matchMedia("(max-width:860px)"), parado = matchMedia("(prefers-reduced-motion:reduce)");
let atual = -1;

function moldura() {
  if (estreita.matches) { cena.style.removeProperty("--w"); return; }
  const l = lojas[Math.max(atual, 0)];
  cena.style.setProperty("--w", l.offsetWidth + "px");
  cena.style.setProperty("--x", l.getBoundingClientRect().left - cena.getBoundingClientRect().left + "px");
}
function acende(i) {
  if (i === atual) return;
  const primeira = atual < 0;
  atual = i;
  lojas.forEach((l, j) => {
    l.classList.toggle("on", j === i);
    l.classList.toggle("acende", j === i);
    l.setAttribute("aria-pressed", j === i);
  });
  const [nome, texto, acao, link] = LOJAS[i];
  if (!primeira) {
    diz.querySelector("h2").textContent = nome;
    diz.querySelector("p").textContent = texto;
    vai.firstChild.textContent = acao + " ";
    vai.href = link;
    diz.classList.remove("muda"); void diz.offsetWidth; diz.classList.add("muda");
  }
  moldura();
}
lojas.forEach((l, i) => l.addEventListener("click", () => {
  if (estreita.matches) rua.scrollTo({ left: i * l.offsetWidth, behavior: parado.matches ? "auto" : "smooth" });
  else acende(i);
}));
// No celular quem escolhe é o dedo: acende a que parar dentro da moldura.
let espera;
rua.addEventListener("scroll", () => {
  if (!estreita.matches) return;
  clearTimeout(espera);
  espera = setTimeout(() => acende(Math.min(lojas.length - 1, Math.max(0, Math.round(rua.scrollLeft / lojas[0].offsetWidth)))), 70);
}, { passive: true });
addEventListener("resize", moldura);
moldura();
setTimeout(() => { if (atual < 0) acende(0); }, parado.matches ? 0 : 700);

// Qual eletricista?
$$(".res").forEach(b => b.addEventListener("click", () => {
  $$(".res").forEach(x => x.classList.toggle("esc", x === b));
  const r = $("#resp");
  r.hidden = false;
  r.textContent = b.dataset.r === "b"
    ? "Você decidiu em segundos, sem conhecer nenhum dos dois. Seu cliente decide do mesmo jeito."
    : "Pode até ser o melhor da cidade. Mas sem horário, foto ou resposta, muita gente nem chega a ligar.";
}));

// O pedido fica guardado no Supabase (a chave é pública: só permite incluir, nunca ler) e o WhatsApp abre em seguida.
const NUVEM = "https://gsbjdurroexafcvglyqg.supabase.co/rest/v1/contatos", CHAVE = "sb_publishable_kSCYvbNE97ZMebukijLgUQ_bT31Nlbe";
const fone = $("[name=fone]");
fone.addEventListener("input", () => fone.setCustomValidity(""));
$("#form").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target), cru = f.get("fone").trim();
  // Sem "+" é número do Brasil; com "+" vale qualquer país. Guarda sempre com o código do país.
  let num = cru.replace(/\D/g, "");
  const fora = /^(\+|00)/.test(cru) && !/^(00)?55/.test(num);
  if (fora) num = num.replace(/^00/, "");
  else num = "55" + num.replace(/^(00)?55(?=\d{10,11}$)/, "");
  if (!(fora ? /^[1-9]\d{7,14}$/ : /^55[1-9]\d9?\d{8}$/).test(num)) {
    fone.setCustomValidity("Confira o número com DDD. Se for de fora do Brasil, comece com + e o código do país.");
    fone.reportValidity();
    return;
  }
  const negocio = f.get("nome").trim(), procura = f.get("quer");
  fetch(NUVEM, {
    method: "POST", keepalive: true,
    headers: { apikey: CHAVE, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ negocio, whatsapp: num, procura }),
  }).then(r => {
    $("#nota").textContent = r.ok ? "Pedido recebido. Se o WhatsApp não abriu, chamamos você no número informado." : "Não conseguimos guardar o pedido. Envie a mensagem pelo WhatsApp que abriu.";
  }).catch(() => { $("#nota").textContent = "Não conseguimos guardar o pedido. Envie a mensagem pelo WhatsApp que abriu."; });
  open(zap(`Olá! Vim pelo site da Heinen & Co. Meu negócio é ${negocio} e procuro: ${procura}.`), "_blank", "noopener");
});
