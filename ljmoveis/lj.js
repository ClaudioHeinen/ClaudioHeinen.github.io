/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
import { criaCozinha, ACABAMENTOS } from './cozinha.js';
import { criaToque } from './toque.js';

const ZAP = '5555981103107';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const raiz = document.documentElement, palco = $('#cozinha'), painel = $('#painel');
const metros = v => v.toFixed(2).replace('.', ',') + ' m';
const calmo = matchMedia('(prefers-reduced-motion:reduce)');
const url = new URLSearchParams(location.search), limite = v => Math.min(4.4, Math.max(2.2, v));
let cor = Object.hasOwn(ACABAMENTOS, url.get('cor') || '') ? url.get('cor') : 'verde', larg = limite(parseFloat((url.get('largura') || '').replace(',', '.'))) || (innerWidth < 760 ? 2.6 : 3.4), coz = null, mexeuLargura = false, voltaFoco = null;

const PARTES = {
  chapa: { ponto: 'Chapa', tit: 'Chapa de MDF de 18 mm', txt: 'O MDF é fibra de madeira prensada. A melamina cobre os dois lados com a mesma cor ou o mesmo desenho de madeira.',
    dl: [['Espessura', '18 mm'], ['Superfície', 'Melamina'], ['Marcas', 'Berneck, Eucatex, Duratex, Arauco e outras'], ['Também', 'Chapa impermeável, madeira e lâmina de madeira']], nota: 'Amostra ampliada para mostrar as camadas.' },
  interior: { ponto: 'Interior', tit: 'Por dentro, tudo branco', txt: 'O interior é de chapa branca, com melamina dos dois lados. Fica mais fácil enxergar, limpar e organizar o que você guarda.',
    dl: [['Fundos', 'Brancos, de 6 mm, com melamina dos dois lados'], ['Onde', 'Gavetas, armários, balcões e aéreos'], ['Umidade', 'Mais resistente. Não é à prova d’água']], acao: ['Fechar a porta', 'Abrir a porta'] },
  tampo: { ponto: 'Caixa dupla', tit: 'Caixa dupla, 36 mm', txt: 'Por dentro vai a caixa branca. Por fora vai o tamponamento, na cor do móvel. Juntos, eles dobram a espessura da lateral.',
    dl: [['Por dentro', 'MDF de 18 mm, branco'], ['Por fora', 'MDF de 18 mm, na cor do móvel'], ['Juntos', '36 mm']], acao: ['Encostar o tamponamento', 'Separar o tamponamento'] },
  gaveta: { ponto: 'Gavetas', tit: 'Corrediça telescópica', txt: 'Os trilhos de metal deslizam um dentro do outro. A gaveta corre firme e vem para fora, com o fundo à vista.',
    dl: [['Onde vai', 'Nas duas laterais da gaveta']], acao: ['Fechar a gaveta', 'Abrir a gaveta'] },
  dobradica: { ponto: 'Portas', tit: 'Dobradiça com amortecimento', txt: 'Solte a porta e repare no final: ela freia sozinha e encosta sem bater.',
    dl: [['Onde vai', 'Nas portas dos móveis'], ['Porta', 'A mesma cor dos dois lados']], acao: ['Soltar a porta', 'Abrir a porta'] },
  laca: { ponto: 'Pintura', tit: 'Pintura laca', txt: 'A laca é pintada na peça. O resultado é uma superfície lisa, de cor uniforme, sem o desenho da madeira.',
    dl: [], cores: true, nota: 'Cores de exemplo. A sua é definida no projeto, e o site muda junto com a cozinha.' },
  led: { ponto: 'LED', tit: 'LED já incluso no serviço', txt: 'A instalação da iluminação faz parte do móvel. Aqui a fita clareia a bancada e os spots destacam o nicho.',
    dl: [['Fita', 'Embaixo dos armários'], ['Spots', 'Dentro do nicho']], led: true },
  pedra: { ponto: 'Bancada', tit: 'Granito, mármore ou quartzo', txt: 'A LJ faz os móveis. A pedra da bancada é feita por parceiros que já trabalham com ela.',
    dl: [], nota: 'Eletrodomésticos e decoração não são vendidos pela LJ. Aparecem aqui só para compor a cena.' },
  medida: { ponto: 'Medida', tit: 'Feito para a sua parede', txt: 'Arraste a medida e veja os módulos se ajustarem, sem sobrar vão no canto.', dl: [], regua: true },
};
const ORDEM = Object.keys(PARTES);

/* acabamento: muda a cozinha e a página */
function botoesCor(alvo, so) {
  alvo.replaceChildren(...Object.entries(ACABAMENTOS).filter(([, a]) => !so || a.tipo === so).map(([id, a]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cor'; b.dataset.id = id; b.title = a.nome; b.setAttribute('aria-label', a.nome); b.setAttribute('aria-pressed', id === cor);
    const i = document.createElement('i'); i.style.setProperty('--c', a.madeira ? '#c39c6e' : a.cor); b.append(i); b.onclick = () => { corAntes = null; pinta(id); }; return b;
  }));
}
function pinta(id) {
  cor = id; raiz.dataset.cor = id; coz?.acabamento(id); $('#corNome').textContent = ACABAMENTOS[id].nome; $('#acab').value = ACABAMENTOS[id].nome;
  $$('.cor').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  $('meta[name=theme-color]').content = getComputedStyle(raiz).getPropertyValue('--chao').trim();
}

/* largura */
let fila = 0;
function mostraLarg() {
  $$('[data-larg]').forEach(e => { e.textContent = metros(larg); }); $$('[data-regua]').forEach(e => { e.value = larg; e.setAttribute('aria-valuetext', metros(larg)); });
  $('#cota').textContent = metros(larg); raiz.style.setProperty('--wd', 82 + (larg - 2.2) / 2.2 * 30);
}
document.addEventListener('input', e => { if (!e.target.matches('[data-regua]')) return; larg = +e.target.value; mexeuLargura = true; mostraLarg(); if (!fila) fila = setTimeout(() => { fila = 0; coz?.mede(larg); }, 50); $('#form').larg.value = metros(larg); });
document.addEventListener('change', e => { if (e.target.matches('[data-regua]')) setTimeout(() => coz?.fimMedida(), 900); });

/* LED */
function led(sim) { coz?.acende(sim); raiz.dataset.luz = sim ? 'on' : 'off'; $$('[data-led]').forEach(b => { b.textContent = sim ? 'Apagar o LED' : 'Acender o LED'; b.setAttribute('aria-pressed', sim); }); }
document.addEventListener('click', e => { if (e.target.closest('[data-led]')) led(raiz.dataset.luz !== 'on'); });

/* painel de cada peça */
let atual = null, peca = null, ledAntes = false;
let corAntes = null;
const tudoAberto = () => $('#tudo').getAttribute('aria-pressed') === 'true';
function voltaCor() { if (corAntes) { const c = corAntes; corAntes = null; pinta(c); } }
function acaoPeca() { const b = $('#pAcao'); if (b) b.textContent = PARTES[atual].acao[coz.aberto(peca) ? 0 : 1]; }
function abre(id, k) {
  const p = PARTES[id]; if (!coz) return;
  if (!atual) { voltaFoco = document.activeElement; ledAntes = raiz.dataset.luz === 'on'; }
  if (atual === id && k && k === peca) { coz.abre(k, !coz.aberto(k)); acaoPeca(); return; }
  if (peca && !tudoAberto()) coz.abre(peca, false);
  if (id === 'laca' && ACABAMENTOS[cor].tipo !== 'laca') { corAntes = cor; pinta('verde'); } else if (id !== 'laca') voltaCor();
  if (atual === 'led' && id !== 'led' && !ledAntes) led(false);
  atual = id; peca = k && coz.principal(id) ? k : coz.principal(id); coz.mostra(id, peca); palco.classList.add('foco'); painel.hidden = false; painel.scrollTop = 0;
  { const q = palco.getBoundingClientRect(); if (q.top < -2 || q.bottom > innerHeight + 2) palco.scrollIntoView({ block: 'start' }); }
  if (peca) coz.abre(peca, true);
  if (id === 'led') led(true);
  $('#pTit').textContent = p.tit; $('#pTxt').textContent = p.txt; $('#pNota').textContent = p.nota || '';
  $('#pDl').replaceChildren(...p.dl.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; }));
  const x = $('#pExtra'); x.replaceChildren();
  if (p.acao) { x.innerHTML = '<button type="button" class="bt cheio" id="pAcao"></button>'; $('#pAcao').onclick = () => { coz.abre(peca, !coz.aberto(peca)); acaoPeca(); }; acaoPeca(); }
  if (p.cores) { const d = document.createElement('div'); d.dataset.cores = 'laca'; botoesCor(d, 'laca'); x.append(d); }
  if (p.led) { x.innerHTML = '<button type="button" class="bt cheio" data-led></button>'; led(true); }
  if (p.regua) { x.innerHTML = '<label class="regua"><span>Largura da parede: <b data-larg></b></span><input type="range" data-regua min="2.2" max="4.4" step="0.05"></label>'; mostraLarg(); }
  $('#pTit').focus({ preventScroll: true }); coz.acorda();
}
function fecha() {
  if (!atual) return; const volta = voltaFoco; voltaCor(); if (peca) coz.abre(peca, false); if (atual === 'led' && !ledAntes) led(false);
  atual = peca = null; painel.hidden = true; palco.classList.remove('foco'); coz.mostra(null); tudo(false); volta?.focus?.({ preventScroll: true }); if (volta?.matches?.('[data-ver]')) volta.scrollIntoView({ block: 'center' });
}
const vizinho = n => abre(ORDEM[(ORDEM.indexOf(atual) + n + ORDEM.length) % ORDEM.length]);
$('#fecha').onclick = fecha; $('#ant').onclick = () => vizinho(-1); $('#prox').onclick = () => vizinho(1);
addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
function tudo(sim) { coz?.abreTudo(sim); const b = $('#tudo'); b.textContent = sim ? 'Fechar tudo' : 'Abrir tudo'; b.setAttribute('aria-pressed', sim); }
$('#tudo').onclick = () => tudo($('#tudo').getAttribute('aria-pressed') !== 'true');
$$('[data-ver]').forEach(b => { b.onclick = () => { abre(b.dataset.ver); voltaFoco = b; }; });

/* pontos sobre a cozinha */
const pontos = {};
for (const id of ORDEM) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i><span></span>'; b.lastChild.textContent = PARTES[id].ponto; b.setAttribute('aria-label', PARTES[id].tit); b.dataset.p = id; b.onclick = () => abre(id); pontos[id] = b; $('#pontos').append(b); }

// área livre da tela onde a cozinha precisa caber
function regiao() {
  const W = palco.clientWidth, H = palco.clientHeight, deita = innerHeight <= 500 && innerWidth > innerHeight, cel = W <= 760 && !deita;
  if (atual) { const p = painel.offsetWidth, h = painel.offsetHeight; return cel ? { x: 0, y: 64, w: W, h: Math.max(160, H - h - 64) } : deita ? { x: 8, y: 8, w: W - p - 16, h: H - 16 } : { x: W * .03, y: 80, w: W - p - W * .09, h: H - 110 }; }
  if (W > 1080 || deita) return { x: W * .355, y: 84, w: W * .625, h: Math.max(200, H - 84 - $('#mesa').offsetHeight + 40) };
  const topo = $('#diz').offsetTop + $('#diz').offsetHeight + 8, base = $('#mesa').offsetHeight - (cel ? 30 : 0);
  return { x: W * .02, y: topo, w: W * .96, h: Math.max(180, H - topo - base) };
}
function aoMover(p2, a) {
  if (!atual) for (const id of ORDEM) { const p = p2(a[id]); pontos[id].style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; }
  const c = $('#cota'), on = atual === 'medida' || (mexeuLargura && coz?.medindo); c.hidden = !on;
  if (on) { const p = p2(a.topo); c.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`; }
}

/* ideias: o 3D só é baixado quando a pessoa chega perto */
let gostei = null;
{
  const cena = $('#cena'), abas = $('#abas'), espera = $('#iEspera'); let ver3d = null, IDEIAS, ids = [], aba = null, vez = 0;
  async function mostra(id, foca) {
    const n = ++vez, d = IDEIAS[id]; aba = id;
    for (const b of abas.children) { const on = b.dataset.id === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) { if (foca) b.focus({ preventScroll: true }); abas.scrollTo({ left: b.offsetLeft - (abas.clientWidth - b.offsetWidth) / 2, behavior: calmo.matches ? 'auto' : 'smooth' }); } }
    $('#fala').setAttribute('aria-labelledby', 'aba-' + id); $('#iNome').textContent = d.nome; $('#iTxt').textContent = d.txt; $('#iPerto').setAttribute('aria-pressed', false); $('#iPerto').textContent = 'Ver de perto';
    if (!ver3d) { cena.style.backgroundImage = `url(ideias/${id}.jpg)`; return; }
    cena.classList.add('troca'); const aviso = setTimeout(() => { espera.textContent = 'Montando o ambiente…'; }, 400);
    try { await Promise.all([ver3d.carrega(id), new Promise(r => setTimeout(r, calmo.matches ? 0 : 260))]); if (n === vez) { await ver3d.mostra(id); espera.textContent = ''; } }
    catch (e) { console.warn(e); if (n === vez) espera.textContent = 'Não deu para abrir este ambiente. Toque na aba de novo.'; }
    clearTimeout(aviso); if (n === vez) cena.classList.remove('troca');
  }
  new IntersectionObserver(async (es, o) => {
    if (!es.some(e => e.isIntersecting)) return; o.disconnect();
    const m = await import('./ideias.js'); IDEIAS = m.IDEIAS; ids = Object.keys(IDEIAS);
    abas.append(...ids.map(id => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'aba-' + id; b.dataset.id = id; b.setAttribute('aria-controls', 'fala'); b.textContent = IDEIAS[id].nome; b.onclick = () => mostra(id); return b; }));
    abas.onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); mostra(ids[(ids.indexOf(aba) + k + ids.length) % ids.length], true); } };
    try { ver3d = m.criaIdeias($('#telaIdeias'), { parado: () => calmo.matches }); window.IDEIAS3D = ver3d; } catch (e) { console.warn(e); $('#telaIdeias').hidden = $('#iPerto').hidden = true; }
    mostra(ids.includes(url.get('ideia')) ? url.get('ideia') : ids[0]);
  }, { rootMargin: '700px' }).observe(cena);
  $('#iPerto').onclick = e => { const p = ver3d.aproxima(); e.target.setAttribute('aria-pressed', p); e.target.textContent = p ? 'Ver inteiro' : 'Ver de perto'; };
  $('#iQuero').onclick = () => { gostei = aba; $$('#amb .bt').find(b => b.textContent === IDEIAS[aba].nome)?.click(); $('#orcamento').scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth' }); $('#form').nome.focus({ preventScroll: true }); };
}

/* orçamento */
$('#amb').append(...['Cozinha', 'Quarto', 'Banheiro', 'Sala', 'Lavanderia', 'Festeiro', 'Área externa', 'Loja', 'Escritório ou comércio', 'Espaço público', 'Outro'].map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bt'; b.textContent = n; b.setAttribute('aria-pressed', !i); b.onclick = () => { $$('#amb .bt').forEach(o => o.setAttribute('aria-pressed', o === b)); }; return b; }));
$('#acab').append(...['Ainda não sei', ...Object.values(ACABAMENTOS).map(a => a.nome), 'Laca em outra cor', 'Melamina em outra cor', 'Lâmina de madeira', 'Madeira', 'Chapa impermeável'].map(n => new Option(n, n)));
$('#form').noValidate = true;
$('#form').onsubmit = e => {
  e.preventDefault(); const f = e.target, nome = f.nome.value.trim();
  if (!nome) { $('#erro').textContent = 'Escreva seu nome para o Juliano saber quem está chamando.'; f.nome.setAttribute('aria-invalid', 'true'); f.nome.focus(); return; }
  $('#erro').textContent = ''; f.nome.removeAttribute('aria-invalid');
  const l = [`Olá, Juliano! Me chamo ${nome} e quero um orçamento de móvel sob medida.`, `Ambiente: ${$('#amb [aria-pressed=true]').textContent}`, `Acabamento: ${f.acab.value}`];
  if (f.larg.value.trim()) l.push(`Largura da parede: ${f.larg.value.trim()}`); if (f.ideia.value.trim()) l.push(`Ideia: ${f.ideia.value.trim()}`);
  if (gostei) l.push(`Ideia do site que gostei: ${location.origin}${location.pathname}?ideia=${gostei}#ideias`);
  // o link reabre a cozinha do jeito que a pessoa deixou
  else l.push(`Modelo que montei: ${location.origin}${location.pathname}?cor=${cor}&largura=${larg.toFixed(2)}`);
  location.href = `https://wa.me/${ZAP}?text=${encodeURIComponent(l.join('\n'))}`;
};

/* início */
criaToque($('#toque'));
botoesCor($('[data-cores=todas]')); pinta(cor); if (!url.has('cor')) $('#acab').selectedIndex = 0; mostraLarg();
document.fonts.ready.then(() => {
  try {
    coz = criaCozinha($('#tela'), { regiao, aoTocar: abre, aoMover, parado: () => calmo.matches });
    coz.acabamento(cor); coz.comeca(larg); palco.classList.add('pronto'); window.LJ = coz;
  } catch (e) { console.warn(e); palco.classList.add('sem3d'); $('#carrega').textContent = ''; }
});
