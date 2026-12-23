/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const RN=v=>Number.isInteger(v)?String(v):v.toFixed(2).replace('.',','),R=v=>'R$ '+v.toFixed(2).replace('.',',');
const ic=n=>`<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const CHAVE='hotdog-da-marta-1',SENHA='1234',FONE='5555999778675';

/* ---------- cardápio (preços e ingredientes do cardápio impresso da Marta) ---------- */
const NOME={especial:'Molho especial',alface:'Alface',tomate:'Tomate',pepino:'Pepino',molhoTomate:'Molho de tomate',hamburguer:'Hambúrguer',file:'Iscas de filé',frango:'Frango',coracao:'Coração de frango',calabresa:'Calabresa',bacon:'Bacon',strogoFrango:'Strogonoff de frango',strogoFile:'Strogonoff de filé',cebola:'Cebola na chapa',figo:'Figo',queijo:'Queijo',presunto:'Presunto',ovo:'Ovo',catupiry:'Catupiry',milho:'Milho',ervilha:'Ervilha',maionese:'Maionese caseira',ketchup:'Ketchup',mostarda:'Mostarda',pimenta:'Molho de pimenta',queijoRalado:'Queijo ralado',batataPalha:'Batata palha'};
const MOLHOS=['maionese','ketchup','mostarda','especial'];
const XIS=[...MOLHOS,'milho','ervilha','ovo','tomate','alface','presunto','queijo'];
const DOG=['especial','milho','ervilha','tomate','pepino','alface','mostarda','maionese','ketchup','batataPalha','queijoRalado'];
const PRE=['especial','milho','ervilha','tomate','ovo','presunto','queijo','mostarda','maionese','ketchup'];
const VAP=['especial','molhoTomate','catupiry','milho','ervilha','mostarda','maionese','ketchup','pimenta','queijoRalado'];
/* i: id, n: nome, p: preço (null = a Marta ainda não definiu), p2: com 2 salsichas, r: o que dá nome ao lanche */
const xis=(i,n,p,...r)=>({i,c:'xis',n,p,r,l:XIS,pao:'pao'}),dog=(i,n,p,p2,...r)=>({i,c:'dog',n,p,p2,r:['salsicha',...r],l:DOG,pao:'dog'}),pre=(i,n,p,...r)=>({i,c:'pre',n,p,r,l:PRE,pao:'prensa'}),beb=(i,n,p)=>({i,c:'beb',n,p});
const ITENS=[
 xis('xsalada','Xis salada',40,'hamburguer'),xis('xcalabresa','Xis calabresa',43,'calabresa'),xis('xfrango','Xis frango',43,'frango'),xis('xcoracao','Xis coração de frango',43,'coracao'),
 xis('xstrofrango','Xis strogonoff de frango',43,'strogoFrango'),xis('xstrofile','Xis strogonoff de filé',43,'strogoFile'),xis('xbacon','Xis bacon',43,'bacon'),xis('xacebolado','Xis acebolado',43,'hamburguer','cebola'),
 xis('xbatata','Xis batata palha',43,'hamburguer','batataPalha'),xis('xfile','Xis filé acebolado',43,'file','cebola'),xis('xmoda','Xis moda da casa',43,'hamburguer','figo','cebola'),xis('xtudo','Xis tudo',46,'hamburguer','bacon','calabresa'),
 dog('dtrad','Super dog tradicional',25,27),dog('dbacon','Super dog salsicha + bacon',27,30,'bacon'),dog('dcal','Super dog salsicha + calabresa',27,30,'calabresa'),dog('dstrofrango','Super dog salsicha + strogonoff de frango',27,30,'strogoFrango'),dog('dstrofile','Super dog salsicha + strogonoff de filé',27,30,'strogoFile'),dog('dcor','Super dog salsicha + coração de frango',27,30,'coracao'),
 pre('psimples','Prensadão simples',25),pre('pcal','Prensadão calabresa',28,'calabresa'),pre('pbacon','Prensadão bacon',28,'bacon'),pre('pstrofrango','Prensadão strogonoff de frango',28,'strogoFrango'),pre('pstrofile','Prensadão strogonoff de filé',28,'strogoFile'),pre('pcor','Prensadão coração',28,'coracao'),
 {i:'vsal',c:'vap',n:'Dog a vapor, salsicha',p:null,r:['salsicha'],l:VAP,pao:'dog',rn:{salsicha:'Salsicha de frango'}},{i:'vcal',c:'vap',n:'Dog a vapor, salsicha calabresa',p:null,r:['salsichaCal'],l:VAP,pao:'dog'},
 {i:'torradao',c:'tor',n:'Torradão',p:22,r:[],l:PRE,pao:'torra'},
 {i:'sand',c:'san',n:'Sanduíche',p:18,r:[],l:['especial','tomate','alface','presunto','queijo','mostarda','maionese','ketchup'],pao:'forma'},
 {i:'sandfrango',c:'san',n:'Sanduíche de frango',p:25,r:['frango'],l:['especial','tomate','alface','presunto','queijo','mostarda','maionese'],pao:'forma',rn:{frango:'Frango desfiado temperado'}},
 beb('lata','Refri lata',7),beb('r600','Refri 600 ml',10),beb('r2l','Refri 2 litros',15),beb('energ','Energético',15),beb('agua','Água mineral',5),beb('kappo','Suco Kappo',6),beb('sucol','Suco litro',15),beb('suq','Suquinho',7),beb('pote','Pote de maionese',3),beb('choco','Barra de chocolate',9)];
const CATS=[['xis','Xis','xis-p'],['dog','Hot dog','dog'],['pre','Prensados','prensado'],['vap','Dog a vapor','vapor'],['tor','Torradão','torradao'],['san','Sanduíche','sanduiche'],['beb','Bebidas','bebidas']];
const it=i=>ITENS.find(x=>x.i===i),nm=(o,k)=>o.rn&&o.rn[k]||({salsicha:'Salsicha',salsichaCal:'Salsicha calabresa'})[k]||NOME[k];
const PAO={forma:'Pão de sanduíche'};
const desc=o=>{const a=[PAO[o.pao]||'Pão',...o.r.map(k=>nm(o,k)),...o.l.map(k=>nm(o,k))].map((t,n)=>n?t.toLowerCase():t);return a.slice(0,-1).join(', ')+' e '+a.at(-1)+'.'};
const camadas=(o,sem=[],duas)=>[o.pao+'Baixo',...o.r,...o.l.filter(k=>!sem.includes(k)),...(duas?['salsicha2']:[]),...(o.pao==='dog'?[]:[o.pao+'Cima'])];

/* ---------- dados (só neste aparelho) ---------- */
const min=m=>Date.now()-m*60000;
const exemplo=()=>({cesta:[],fora:{},preco:{},meu:null,seq:4,pedidos:[
 {n:3,em:min(4),st:0,modo:'entrega',rua:'Rua das Flores, 120',bairro:'Centro',quando:'O quanto antes',nome:'Bia (exemplo)',pag:'Dinheiro',troco:'100',l:[{i:'xcoracao',q:1,u:43,det:['Sem tomate'],obs:''},{i:'dtrad',q:1,u:27,det:['2 salsichas'],obs:'Bastante batata palha'}]},
 {n:2,em:min(16),st:1,modo:'retira',quando:'O quanto antes',nome:'Jonas (exemplo)',pag:'Pix',l:[{i:'pbacon',q:2,u:28,det:[],obs:''},{i:'r2l',q:1,u:15,det:[],obs:''}]},
 {n:1,em:min(35),st:2,modo:'entrega',rua:'Rua do Moinho, 55',bairro:'Interior',quando:'O quanto antes',nome:'Ivete (exemplo)',pag:'Cartão',l:[{i:'xtudo',q:1,u:46,det:[],obs:''}]}]});
let D;function le(){D=null;try{D=JSON.parse(localStorage.getItem(CHAVE))}catch{}if(!D||!Array.isArray(D.pedidos)||!Array.isArray(D.cesta))D=exemplo()}
const grava=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(D))}catch{}};
le();
const preco=o=>D.preco[o.i]??o.p,preco2=o=>D.preco[o.i+':2']??o.p2,soma=l=>l.reduce((t,x)=>t+x.u*x.q,0);

/* ---------- horário de Santo Cristo ---------- */
const TURNOS=d=>d>=2&&d<=6?[[660,810],[1080,1350]]:[[1080,1350]];
const hm=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const DIA=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
function agora(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m:+p.hour*60+ +p.minute}}
function aberto(){const{d,m}=agora(),t=TURNOS(d).find(t=>m>=t[0]&&m<t[1]);if(t)return{ab:true,tx:'Aberto agora, até '+hm(t[1])};
 const h=TURNOS(d).find(t=>m<t[0]);return{ab:false,tx:h?'Fechado agora. Abre hoje às '+hm(h[0]):'Fechado agora. Abre amanhã às '+hm(TURNOS((d+1)%7)[0][0])}}
function hora(){const a=aberto();$('#hora').textContent=a.tx;$('#hora').classList.toggle('ab',a.ab)}
function horarios(){const{d,m}=agora(),o=aberto().ab?['O quanto antes']:[];
 for(let k=0;k<2;k++){const dd=(d+k)%7;for(const[a,b]of TURNOS(dd))for(let t=a+30;t<=b;t+=30)if(k||t>=m+30)o.push(`${k?'Amanhã':'Hoje'}, ${DIA[dd]}, às ${hm(t)}`)}
 F.quando.innerHTML=o.map(x=>`<option>${x}</option>`).join('')}

/* ---------- lista ---------- */
function linha(o){const p=preco(o),fora=D.fora[o.i];
 const pr=fora?'Acabou':p==null?'<span><small>Peça o preço</small></span>':o.p2?`<span>$${RN(p)}<small>2 sals. $${RN(preco2(o))}</small></span>`:'$'+RN(p);
 const dentro=`<h3>${o.n}</h3><p>${desc(o)}</p><span class="pr">${pr}</span>`;
 return p==null&&!fora?`<li><a class="it" data-i="${o.i}" target="_blank" rel="noopener" href="https://wa.me/${FONE}?text=${encodeURIComponent('Oi, Marta! Quanto está o '+o.n.toLowerCase()+'?')}">${dentro}</a></li>`:`<li><button class="it" type="button" data-i="${o.i}" ${fora?'disabled':''}>${dentro}</button></li>`}
const tit=([k,n,f])=>`<div class="tit"><img src="fotos/${f}.webp" alt="" loading="lazy"><h2>${n}</h2></div>`;
const ul=k=>`<ul class="itens">${ITENS.filter(o=>o.c===k).map(linha).join('')}</ul>`;
function lista(){const C=Object.fromEntries(CATS.map(c=>[c[0],c]));
 $('#lista').innerHTML=['xis','dog','pre'].map(k=>`<section class="sec" id="c-${k}"><div class="w">${tit(C[k])}<div class="colunas">${ul(k)}<div class="dentro" aria-hidden="true"><div class="quadro"><svg class="vivo" preserveAspectRatio="xMidYMax meet"></svg><b></b></div></div></div></div></section>`).join('')
 +`<div class="w trio t3">${['vap','tor','san'].map(k=>`<section class="sec" id="c-${k}">${tit(C[k])}${ul(k)}</section>`).join('')}</div>`
 +`<section class="sec" id="c-beb"><div class="w">${tit(C.beb)}<ul class="bebs">${ITENS.filter(o=>o.c==='beb').map(o=>`<li><b>${o.n}</b><span>${R(preco(o))}</span><button class="mais" type="button" data-b="${o.i}" ${D.fora[o.i]?'disabled':`aria-label="Pôr ${o.n} no pedido"`}>${D.fora[o.i]?'Acabou':ic('mais')}</button></li>`).join('')}</ul></div></section>`;
 document.querySelectorAll('.colunas').forEach(c=>{const l=c.querySelectorAll('.it');espia(l[l.length-1])});catOn='';marca()}
/* No computador, passar o mouse num lanche mostra ele por dentro. */
function espia(b){const q=b.closest('.colunas')?.querySelector('.quadro');if(!q||q.dataset.i===b.dataset.i||!matchMedia('(min-width:960px)').matches)return;q.dataset.i=b.dataset.i;const o=it(b.dataset.i);pilhaViva(q.querySelector('svg'),camadas(o),3,300);q.querySelector('b').textContent=o.n}
for(const ev of['mouseover','focusin'])$('#lista').addEventListener(ev,e=>{const b=e.target.closest('.it');if(b)espia(b)});
$('#lista').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.b){const o=it(b.dataset.b);poe({i:o.i,q:1,u:preco(o),det:[],obs:''})}else abreItem(it(b.dataset.i))};
$('#cats').innerHTML=CATS.map(c=>`<a href="#c-${c[0]}" data-vai><img src="fotos/${c[2]}.webp" alt="">${c[1]}</a>`).join('');
document.addEventListener('click',e=>{const a=e.target.closest('[data-vai]');if(!a)return;e.preventDefault();$(a.getAttribute('href')).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
let catOn='';
function marca(){if($('#loja').hidden)return;let k='';for(const c of CATS)if($('#c-'+c[0]).getBoundingClientRect().top<190)k=c[0];
 if(k===catOn)return;catOn=k;document.querySelectorAll('#cats a').forEach(a=>{const on=a.hash==='#c-'+k;a.classList.toggle('on',on);if(on){const w=$('#cats');w.scrollLeft=a.offsetLeft-w.clientWidth/2+a.clientWidth/2}})}
addEventListener('scroll',marca,{passive:true});
function barra(){const n=D.cesta.reduce((t,x)=>t+x.q,0);$('#barra').hidden=!n;$('#abre').innerHTML=`<span><span class="n">${n}</span>Ver pedido</span><span>${R(soma(D.cesta))}</span>`}
function poe(x){const ig=D.cesta.find(y=>y.i===x.i&&y.u===x.u&&y.obs===x.obs&&y.det.join()===x.det.join());ig?ig.q=Math.min(30,ig.q+x.q):D.cesta.push(x);grava();barra();
 const b=$('#abre');b.classList.remove('bate');void b.offsetWidth;b.classList.add('bate')}

/* ---------- lanche aberto ---------- */
const X_FECHA=$('#cesta .fx').outerHTML;
function abreItem(o){const d=$('#item');let q=1,u=0,det=[];
 d.innerHTML=X_FECHA+`<div class="vitr"><svg class="vivo" preserveAspectRatio="xMidYMax meet" aria-hidden="true"></svg></div>
 <form class="rola"><div class="cp"><h2 id="itN">${o.n}</h2>
 ${o.p2?`<fieldset><legend>Quantas salsichas?</legend><div class="seg"><label><input type="radio" name="sal" value="1" checked><span>1 salsicha<br>${R(preco(o))}</span></label><label><input type="radio" name="sal" value="2"><span>2 salsichas<br>${R(preco2(o))}</span></label></div></fieldset>`:''}
 <fieldset><legend>O que vai dentro</legend><p class="dica">Toque no que você não quer.</p><div class="fichas">${o.l.map(k=>`<label><input type="checkbox" name="tem" value="${k}" checked><span>${nm(o,k)}</span></label>`).join('')}</div></fieldset>
 <label class="cx">Recado para a Marta<textarea name="obs" maxlength="140" placeholder="Ex.: bem prensado"></textarea></label></div></form>
 <div class="rod"><div class="qt"><button type="button" data-q="-1" aria-label="Menos um">${ic('menos')}</button><output>1</output><button type="button" data-q="1" aria-label="Mais um">${ic('mais')}</button></div><button class="b" type="button" id="bota"></button></div>`;
 const f=d.querySelector('form');
 const at=()=>{const v=new FormData(f),tem=v.getAll('tem'),sem=o.l.filter(k=>!tem.includes(k)),duas=v.get('sal')==='2';
  u=duas?preco2(o):preco(o);det=[...(o.p2?[duas?'2 salsichas':'1 salsicha']:[]),...sem.map(k=>'Sem '+nm(o,k).toLowerCase())];
  pilhaViva(d.querySelector('.vivo'),camadas(o,sem,duas),2,210);
  d.querySelector('output').textContent=q;d.querySelector('#bota').innerHTML=`<span>Adicionar</span><span>${R(u*q)}</span>`};
 f.oninput=e=>{if(e.target.name!=='obs')at()};f.onsubmit=e=>e.preventDefault();
 d.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q=Math.min(20,Math.max(1,q+ +b.dataset.q));at()});
 d.querySelector('#bota').onclick=()=>{poe({i:o.i,q,u,det,obs:f.obs.value.trim()});d.close()};
 d.showModal();at()}
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-fecha]'))d.close()}));

/* ---------- fechar pedido ---------- */
const F=$('#fecha');
function cesta(){const v=!D.cesta.length;$('#dados').hidden=v;$('#ceR').hidden=v;
 $('#linhas').innerHTML=v?`<div class="vazio"><p>Seu pedido está vazio.</p><button class="b" type="button" data-fecha>Ver o cardápio</button></div>`:D.cesta.map((x,n)=>`<div class="lin"><div><b>${esc(it(x.i).n)}</b>${x.det.map(t=>`<small>${esc(t)}</small>`).join('')}${x.obs?`<small>Recado: ${esc(x.obs)}</small>`:''}</div><div class="vl">${R(x.u*x.q)}</div><div class="qt"><button type="button" data-n="${n}" data-v="-1" aria-label="${x.q>1?'Menos um':'Tirar do pedido'}">${ic(x.q>1?'menos':'x')}</button><output>${x.q}</output><button type="button" data-n="${n}" data-v="1" aria-label="Mais um">${ic('mais')}</button></div></div>`).join('');
 conta()}
function conta(){const e=F.modo.value==='entrega',s=soma(D.cesta);$('#ende').hidden=!e;$('#troco').hidden=F.pag.value!=='Dinheiro';
 $('#tot').innerHTML=`${e?'<div><span>Taxa de entrega</span><span>a Marta confirma</span></div>':''}<div class="f"><span>${e?'Lanches':'Total'}</span><span>${R(s)}</span></div>`;
 $('#manda').innerHTML=`${ic('zap')}<span style="flex:1;text-align:left">Enviar no WhatsApp</span><span>${R(s)}</span>`}
$('#abre').onclick=()=>{horarios();$('#er').hidden=true;cesta();$('#cesta').showModal()};
$('#linhas').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const n=+b.dataset.n,x=D.cesta[n],v=b.dataset.v;x.q=Math.min(30,x.q+ +v);if(x.q<1)D.cesta.splice(n,1);grava();cesta();barra();
 ($(`#linhas [data-n="${n}"][data-v="${v}"]`)||$('#cesta .fx')).focus()};
F.oninput=e=>{e.target.removeAttribute('aria-invalid');if(['modo','pag'].includes(e.target.name))conta()};
F.onsubmit=e=>{e.preventDefault();if(!D.cesta.length)return;const en=F.modo.value==='entrega',falta=[];
 const pede=(c,ok,m)=>{if(ok)c.removeAttribute('aria-invalid');else{c.setAttribute('aria-invalid','true');falta.push([c,m])}};
 if(en){pede(F.rua,F.rua.value.trim().length>3,'Escreva a rua e o número.');pede(F.bairro,F.bairro.value.trim().length>1,'Escreva o bairro ou a localidade.')}
 pede(F.nome,F.nome.value.trim().length>1,'Escreva seu nome.');
 const tx=F.pag.value==='Dinheiro'?F.troco.value.trim():'',tr=tx?Number(tx.replace(',','.')):0;
 if(tx)pede(F.troco,tr>=soma(D.cesta),'O troco precisa ser para um valor maior que o total.');
 $('#er').hidden=!falta.length;if(falta.length){$('#er').textContent=falta.map(f=>f[1]).join(' ');falta[0][0].focus();return}
 const n=D.seq++,p={n,em:Date.now(),st:0,modo:F.modo.value,rua:en?F.rua.value.trim():'',bairro:en?F.bairro.value.trim():'',quando:F.quando.value,nome:F.nome.value.trim(),pag:F.pag.value,troco:tr?String(tr):'',l:D.cesta};
 D.pedidos.unshift(p);D.cesta=[];D.meu=n;grava();$('#cesta').close();location.hash='pedido';open(zap(p),'_blank','noopener')};

/* ---------- pedido ---------- */
const linhasC=p=>`<ul>${p.l.map(x=>`<li>${x.q}x ${esc(it(x.i).n)}${x.det.map(t=>`<small>${esc(t)}</small>`).join('')}${x.obs?`<small class="obs">${esc(x.obs)}</small>`:''}</li>`).join('')}</ul>`;
const onde=p=>p.modo==='entrega'?`Entregar: ${p.rua}, ${p.bairro}`:'Busca na praça';
const paga=p=>`${p.pag}${p.troco?', troco para '+R(+p.troco):''}`;
function zap(p){const t=['*Pedido pelo site*','',...p.l.map(x=>`*${x.q}x ${it(x.i).n}* (${R(x.u*x.q)})${x.det.length?'\n   '+x.det.join(', '):''}${x.obs?'\n   Recado: '+x.obs:''}`),'',`*Total: ${R(soma(p.l))}*${p.modo==='entrega'?' + taxa de entrega':''}`,`Pagamento: ${paga(p)}`,onde(p),`Para: ${p.quando}`,`Nome: ${p.nome}`];return`https://wa.me/${FONE}?text=${encodeURIComponent(t.join('\n'))}`}
const LOGO=$('.marca').outerHTML,topoT=`<div class="linha">${LOGO}<a class="area" href="#">Ver o cardápio</a></div>`;
function enviado(){const p=D.pedidos.find(x=>x.n===D.meu),m=$('#enviado');
 m.innerHTML=`<div class="w">${topoT}${p?`<div class="pronto"><div><h1>Falta só enviar</h1><p class="big">O WhatsApp abre com o pedido escrito. Aperte enviar por lá e a Marta responde${p.modo==='entrega'?' com a taxa de entrega':''}.</p><div class="botoes"><a class="b" href="${esc(zap(p))}" target="_blank" rel="noopener">${ic('zap')}Abrir o WhatsApp</a><a class="b vz" href="#">Voltar ao cardápio</a></div></div>
 <div class="com"><header><b>${esc(p.nome)}</b><span>${R(soma(p.l))}</span></header>${linhasC(p)}<p>${esc(onde(p))}</p><p>${esc(p.quando)}</p><p>${esc(paga(p))}</p></div></div>`:'<h1>Nenhum pedido aberto</h1>'}</div>`}

/* ---------- área da Marta (prévia: senha e dados só neste aparelho) ---------- */
let dentro=false,aba='fila',conf=0;try{dentro=sessionStorage.getItem(CHAVE)==='1'}catch{}
const PROX=p=>['Pôr na chapa',p.modo==='entrega'?'Saiu para entrega':'Está pronto',p.modo==='entrega'?'Entregue':'Retirado'][p.st];
const ETAPAS=[['Novos',0],['Na chapa',1],['Saindo',2],['Entregues',3]];
const haQuanto=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'agora':m<60?`há ${m} min`:m<1440?`há ${m/60|0} h`:`há ${m/1440|0} d`};
const cPreco=(k,v,rot)=>`<label class="val">R$<input inputmode="decimal" maxlength="6" data-p="${k}" value="${v==null?'':RN(v)}" aria-label="${rot}"></label>`;
function coz(){const m=$('#coz');
 if(!dentro){m.innerHTML=`<div class="w">${topoT}<form class="entra"><h1>Área da Marta</h1><p>Aqui ficam os pedidos e os preços. Nesta prévia a senha é <b>1234</b>.</p><label class="cx">Senha<input type="password" name="s" inputmode="numeric" autocomplete="off"></label><p class="er" role="alert" hidden>Senha errada. Nesta prévia é 1234.</p><button class="b es">Entrar</button></form></div>`;
  m.querySelector('form').onsubmit=e=>{e.preventDefault();if(e.target.s.value===SENHA){dentro=true;try{sessionStorage.setItem(CHAVE,'1')}catch{}coz()}else{m.querySelector('.er').hidden=false;e.target.s.select()}};return}
 const a=D.pedidos,cols=ETAPAS;
 m.innerHTML=`<div class="w">${topoT}<h1>Pedidos</h1><p class="aviso">Prévia: aparecem aqui os pedidos feitos neste aparelho, mais três de exemplo. Os clientes já conseguem pedir pelo WhatsApp de qualquer celular.</p>
 <div class="nums"><span><b>${a.filter(p=>p.st<3).length}</b> abertos</span><span><b>${R(a.reduce((t,p)=>t+soma(p.l),0))}</b> em pedidos</span></div>
 <div class="abas"><button type="button" data-a="fila" aria-pressed="${aba==='fila'}">Pedidos</button><button type="button" data-a="card" aria-pressed="${aba==='card'}">Cardápio e preços</button></div>
 ${aba==='fila'?`<p class="dica">Arraste o pedido para mudar de etapa. Passou sem querer? Arraste de volta.</p><div class="fila">${cols.map(([n,s])=>{const l=a.filter(p=>p.st===s).sort((x,y)=>x.em-y.em);return`<section class="col" data-st="${s}"><h2>${n} (${l.length})</h2>${l.map(p=>`<article class="com" data-ped="${p.n}"><header><b>${esc(p.nome)}</b><span>${haQuanto(p.em)}</span><span class="pega" title="Arraste para outra etapa">${ic('pega')}</span></header>${linhasC(p)}<p>${esc(onde(p))}</p>${p.quando!=='O quanto antes'?`<p><span class="tag">${esc(p.quando)}</span></p>`:''}<p><b>${R(soma(p.l))}</b>, ${esc(paga(p))}</p><div class="ac">${s<3?`<button class="b es" type="button" data-av="${p.n}">${PROX(p)}</button>`:''}${s?`<button class="b vz" type="button" data-vo="${p.n}">${ic('volta')}Voltar etapa</button>`:`<button class="b vz" type="button" data-can="${p.n}">Cancelar</button>`}</div></article>`).join('')||'<p class="nada">Nenhum pedido aqui.</p>'}</section>`}).join('')}</div>`
 :`<div class="liga"><p style="padding-top:14px">Mude um preço ou marque o que acabou. O cardápio do site muda na hora.</p>${CATS.map(c=>`<h2>${c[1]}</h2>${ITENS.filter(o=>o.c===c[0]).map(o=>`<div class="op"><span>${o.n}</span><div>${cPreco(o.i,preco(o),'Preço de '+o.n)}${o.p2?`<div style="height:6px"></div>${cPreco(o.i+':2',preco2(o),'Preço de '+o.n+' com 2 salsichas')}`:''}</div><label class="tem"><input type="checkbox" data-f="${o.i}" ${D.fora[o.i]?'':'checked'} aria-label="Tem ${o.n}"><span>${D.fora[o.i]?'Acabou':'Tem'}</span></label></div>`).join('')}`).join('')}</div>`}</div>`}
$('#coz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset;
 if(g.a){aba=g.a;coz();$(`[data-a="${aba}"]`).focus()}
 const mv=g.av||g.vo;if(mv){const p=D.pedidos.find(x=>x.n==mv);p.st=Math.min(3,Math.max(0,p.st+(g.av?1:-1)));grava();coz();($(`[data-ped="${mv}"] .ac button`)||$('#coz [data-a]')).focus({preventScroll:true})}
 if(g.can){if(conf!==g.can){conf=g.can;b.textContent='Certeza?';setTimeout(()=>{if(conf===g.can){conf=0;if(b.isConnected)b.textContent='Cancelar'}},4000);return}
  conf=0;D.pedidos=D.pedidos.filter(x=>x.n!=g.can);grava();coz();$('#coz [data-a]').focus({preventScroll:true})}});
$('#coz').addEventListener('change',e=>{const{f,p}=e.target.dataset;
 if(f){if(e.target.checked)delete D.fora[f];else D.fora[f]=1;e.target.nextElementSibling.textContent=e.target.checked?'Tem':'Acabou';grava()}
 if(p){const id=p.split(':')[0],o=it(id),v=Number(e.target.value.trim().replace(',','.'));
  if(e.target.value.trim()&&v>0&&v<1000)D.preco[p]=v;
  else if(!e.target.value.trim()&&o.p==null)delete D.preco[p];
  const at=p.endsWith(':2')?preco2(o):preco(o);e.target.value=at==null?'':RN(at);grava()}});

/* Arrastar o pedido entre as etapas. Mouse: o cartão inteiro. Toque: os pontinhos, para não atrapalhar a rolagem.
   No celular as etapas ficam uma embaixo da outra, então aparece uma barra com as quatro para soltar. */
let A=null;
function alvo(x,y){for(const e of document.elementsFromPoint(x,y)){const z=e.closest('[data-st]');if(z)return z}return null}
$('#coz').addEventListener('pointerdown',e=>{const c=e.target.closest('[data-ped]');if(!c||A||e.button||e.target.closest('button,a')||(e.pointerType!=='mouse'&&!e.target.closest('.pega')))return;
 A={c,n:c.dataset.ped,x:e.clientX,y:e.clientY,id:e.pointerId,on:false}});
function largaPedido(){if(!A)return;cancelAnimationFrame(A.raf);A.f?.remove();A.b?.remove();A.c.classList.remove('saiu');document.body.classList.remove('arrasta');document.querySelectorAll('.sobre').forEach(z=>z.classList.remove('sobre'));A=null}
addEventListener('pointermove',e=>{if(!A||e.pointerId!==A.id)return;const dx=e.clientX-A.x,dy=e.clientY-A.y;
 if(!A.on){if(Math.hypot(dx,dy)<6)return;A.on=true;const r=A.c.getBoundingClientRect(),f=A.f=A.c.cloneNode(true);f.removeAttribute('data-ped');f.className='com voa';f.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px`;document.body.append(f);
  A.c.classList.add('saiu');document.body.classList.add('arrasta');getSelection().removeAllRanges();
  if(!matchMedia('(min-width:960px)').matches){A.b=document.createElement('div');A.b.className='solta';A.b.innerHTML=ETAPAS.map(([n,s])=>`<div data-st="${s}">${n}</div>`).join('');document.body.append(A.b)}
  const rola=()=>{if(!A)return;const h=innerHeight,v=A.b?0:A.cy>h-70?12:A.cy<70?-12:0;if(v)scrollBy(0,v);A.raf=requestAnimationFrame(rola)};A.cy=e.clientY;rola()}
 A.cy=e.clientY;A.f.style.transform=`translate(${dx}px,${dy}px) rotate(1.5deg)`;
 const z=alvo(e.clientX,e.clientY);document.querySelectorAll('.sobre').forEach(q=>q!==z&&q.classList.remove('sobre'));z?.classList.add('sobre')});
addEventListener('pointerup',e=>{if(!A||e.pointerId!==A.id)return;const z=A.on&&alvo(e.clientX,e.clientY),n=A.n;largaPedido();if(!z)return;
 const p=D.pedidos.find(x=>x.n==n),s=+z.dataset.st;if(p&&p.st!==s){p.st=s;grava();const y=scrollY;coz();scrollTo(0,y)}});
addEventListener('pointercancel',largaPedido);
addEventListener('keydown',e=>{if(e.key==='Escape')largaPedido()});

/* ---------- telas ---------- */
let tela='';
function rota(){const h=location.hash,t=h==='#painel'?'coz':h==='#pedido'?'enviado':'loja';
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 for(const x of['loja','enviado','coz'])$('#'+x).hidden=x!==t;
 if(t!==tela)scrollTo(0,0);tela=t;
 if(t==='loja'){lista();barra();hora()}else if(t==='enviado')enviado();else coz()}
addEventListener('hashchange',rota);
setInterval(hora,60000);
/* Duas abas no mesmo aparelho conversam: preço mudado no painel aparece no cardápio. */
addEventListener('storage',e=>{if(e.key!==CHAVE)return;le();if(tela==='coz'){if(dentro){largaPedido();coz()}}else if(tela==='loja'){lista();barra()}});
rota();
