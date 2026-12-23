/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
// Bragadini: mesma interface da nuvem do Leison (window.NUVEM), mas SEM servidor.
// Tudo fica guardado no navegador (localStorage). Site e área do barbeiro, abertos no mesmo
// aparelho, enxergam os mesmos dados. Em outro aparelho, começa vazio.
// Senhas são guardadas só como hash SHA-256; como roda no navegador, isso não é proteção de verdade.
window.NUVEM=(()=>{
const P='bragadini-';
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(P+k))}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(P+k,JSON.stringify(v));return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(P+k)}catch(e){}}};
const ouvintes=[];let estado='';
function aviso(s){estado=s;ouvintes.forEach(f=>{try{f(s)}catch(e){}})}
async function hash(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('bragadini|'+t));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')}
// trava de 4 erros por 15 minutos
function trava(chave){const t=ls.get('trava-'+chave)||{n:0,ate:0};if(t.ate>Date.now())return{ok:false,bloq_min:Math.ceil((t.ate-Date.now())/60000)};return null}
function erro(chave){const t=ls.get('trava-'+chave)||{n:0,ate:0};t.n++;if(t.n>=4){t.n=0;t.ate=Date.now()+15*60000;ls.set('trava-'+chave,t);return{ok:false,bloq_min:15}}ls.set('trava-'+chave,t);return{ok:false,restam:4-t.n}}
const acerto=chave=>ls.del('trava-'+chave);

// ---- área do barbeiro. Acesso inicial: ze@bragadini.demo / bragadini (troque em "Trocar senha").
const B0={email:'ze@bragadini.demo',h:'',ini:'bragadini'};
async function conta(){const b=ls.get('barbeiro')||B0;if(!b.h){b.h=await hash(b.ini);delete b.ini;ls.set('barbeiro',b)}return b}
async function entrar(email,senha){email=String(email||'').trim().toLowerCase();if(!email)return{ok:false};const tv=trava('barb');if(tv)return tv;
const b=await conta();if(email!==b.email||await hash(senha)!==b.h)return erro('barb');acerto('barb');ls.set('barb-sessao',1);await puxar();return{ok:true}}
async function esqueci(){return'erro'}
async function sair(){ls.del('barb-sessao')}
async function sessao(){return!!ls.get('barb-sessao')}
async function trocarSenha(nova){if(ls.get('barb-sessao')&&!window.AG_PUB){const b=await conta();b.h=await hash(nova);ls.set('barbeiro',b);return''}
const c=cliAtual();if(!c)return'tente de novo';const L=clientes();L[c.fone].h=await hash(nova);ls.set('clientes',L);return''}

// a agenda (AG.db) já é salva pelo dados.js no localStorage; aqui só recarrega se outra aba mudou
function relê(){try{const d=JSON.parse(localStorage.getItem(AG.KEY));if(!d)return;const db=AG.db,cfg=db.config,serv=cfg&&cfg.serv;
for(const k of Object.keys(db))if(k!=='config')delete db[k];for(const k of Object.keys(d))if(k!=='config')db[k]=d[k];
if(!db.fixos)db.fixos=[];if(!db.avulsos)db.avulsos=[];
if(d.config&&cfg){const ns=d.config.serv||[];for(const k of Object.keys(d.config))if(k!=='serv')cfg[k]=d.config[k];if(serv)serv.splice(0,serv.length,...ns)}}catch(e){}
if(window.AG_aoMudar)window.AG_aoMudar();else if(window.render)window.render()}
async function puxar(){relê();aviso('salvo')}
window.AG_aposSalvar=()=>{if(!window.AG_PUB)aviso('salvo')};
addEventListener('storage',e=>{if(e.key===AG.KEY)relê()});

// ---- site público
async function publico(){relê()}
const minhasAbertas=f=>AG.db.avulsos.filter(a=>a.cli===f&&a.dia>=AG.today);
async function reservar(item){const c=cliAtual();if(!c)return'login';if(minhasAbertas(c.fone).length>=4)return'muitas';
if(AG.conflito(item.dia,item.hora,item.serv))return'erro';
AG.db.avulsos.push({id:Date.now(),dia:item.dia,hora:item.hora,serv:item.serv,nome:c.nome,fone:c.fone,cli:c.fone,site:true,pago:false});AG.save();return true}

// ---- conta do cliente (celular + senha)
const clientes=()=>ls.get('clientes')||{};
function cliAtual(){const f=ls.get('cli-sessao');const L=clientes();return f&&L[f]?{fone:f,...L[f]}:null}
async function cliEntrar(fone,senha){const tv=trava('c'+fone);if(tv)return tv;const c=clientes()[fone];if(!c||c.h!==await hash(senha))return erro('c'+fone);acerto('c'+fone);ls.set('cli-sessao',fone);return{ok:true}}
async function cliCriar(nome,fone,senha,email){const L=clientes();if(L[fone])return{ok:false,erro:'existe'};email=String(email||'').trim().toLowerCase();
if(email&&Object.values(L).some(c=>c.email===email))return{ok:false,erro:'email_existe'};
L[fone]={nome:String(nome).trim().slice(0,60),h:await hash(senha),email};ls.set('clientes',L);ls.set('cli-sessao',fone);return{ok:true}}
async function cliSessao(){return!!cliAtual()}
async function meuEmail(){const c=cliAtual();return c?c.email||'':''}
async function definirEmail(e){e=String(e||'').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return{ok:false,erro:'email'};const c=cliAtual();if(!c)return{ok:false,erro:'rede'};const L=clientes();
if(Object.entries(L).some(([f,x])=>f!==c.fone&&x.email===e))return{ok:false,erro:'email_existe'};L[c.fone].email=e;ls.set('clientes',L);return{ok:true,email:e}}
async function minhas(){const c=cliAtual();if(!c)return null;relê();return{nome:c.nome,fone:c.fone,itens:minhasAbertas(c.fone).sort((a,b)=>(a.dia+a.hora).localeCompare(b.dia+b.hora))}}
async function desmarcar(id){const c=cliAtual();if(!c)return'erro';const a=AG.db.avulsos.find(x=>Number(x.id)===Number(id)&&x.cli===c.fone);if(!a)return'erro';if(a.pago)return'pago';
const[y,m,d]=a.dia.split('-').map(Number),[h,mi]=a.hora.split(':').map(Number);if(new Date(y,m-1,d,h,mi)-Date.now()<2*3600e3)return'tarde';
AG.db.avulsos=AG.db.avulsos.filter(x=>x!==a);AG.db.avisos=(AG.db.avisos||[]).concat({t:`${c.nome} desmarcou ${AG.br(a.dia)} às ${a.hora}.`,em:Date.now()});AG.save();return true}
async function cliSair(){ls.del('cli-sessao')}
// pagamento online: precisa de servidor; por enquanto o site mostra "pague na barbearia"
async function pagar(){return{erro:'sem_pagamento'}}

// ---- loja (produtos e pedidos)
const prods=()=>ls.get('produtos')||[],peds=()=>ls.get('pedidos')||[];
const fotoUrl=f=>f||'';
async function produtos(){return prods().sort((a,b)=>(a.ordem||0)-(b.ordem||0)||a.id-b.id)}
async function salvarProduto(p){const v={nome:String(p.nome||'').trim().slice(0,80),descricao:String(p.descricao||'').trim().slice(0,300),preco:Math.max(0,+p.preco||0),estoque:Math.max(0,Math.floor(+p.estoque||0)),ativo:p.ativo!==false,foto:p.foto||null,ordem:+p.ordem||0};
const L=prods();let r;if(p.id){const i=L.findIndex(x=>x.id===p.id);if(i<0)return null;r=L[i]={...L[i],...v}}else{r={...v,id:Date.now()};L.push(r)}return ls.set('produtos',L)?r:null}
async function apagarProduto(id){return ls.set('produtos',prods().filter(x=>x.id!==id))}
// a foto vira um texto (data URL) pequeno, para caber no aparelho
function encolher(file){return new Promise((ok,no)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const m=600,k=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.78))};img.onerror=()=>{URL.revokeObjectURL(u);no()};img.src=u})}
async function enviarFoto(file){try{return await encolher(file)}catch(e){return null}}
async function apagarFoto(){}
async function pedidosLoja(){return peds().sort((a,b)=>a.criado<b.criado?1:-1).slice(0,60)}
function devolve(o){const L=prods();for(const i of o.itens){const p=L.find(x=>x.id===i.id);if(p)p.estoque+=i.qtd}ls.set('produtos',L)}
async function mudarPedido(id,st){const L=peds(),o=L.find(x=>String(x.id)===String(id));if(!o)return false;if(st==='cancelado'&&o.status!=='cancelado'&&o.status!=='entregue')devolve(o);o.status=st;return ls.set('pedidos',L)}
async function fazerPedido(itens){const c=cliAtual();if(!c)return{erro:'login'};const L=peds();if(L.filter(o=>o.cli===c.fone&&(o.status==='novo'||o.status==='separado')).length>=3)return{erro:'muitos'};
const P_=prods(),lin=[];for(const it of itens){const p=P_.find(x=>x.id===it.id&&x.ativo);if(!p)return{erro:'sumiu'};const q=Math.min(10,Math.max(1,Math.floor(+it.qtd||1)));if(p.estoque<q)return{erro:'estoque',tem:p.estoque,nome:p.nome};lin.push({p,q})}
for(const{p,q}of lin)p.estoque-=q;ls.set('produtos',P_);
const o={id:L.reduce((m,x)=>Math.max(m,x.id),100)+1,criado:new Date().toISOString(),status:'novo',cli:c.fone,nome:c.nome,fone:c.fone,itens:lin.map(({p,q})=>({id:p.id,nome:p.nome,preco:p.preco,qtd:q})),total:lin.reduce((t,{p,q})=>t+p.preco*q,0)};
L.push(o);ls.set('pedidos',L);return{ok:true,id:o.id,total:o.total}}
async function meusPedidos(){const c=cliAtual();return c?peds().filter(o=>o.cli===c.fone).sort((a,b)=>a.criado<b.criado?1:-1).slice(0,20):[]}
async function cancelarPedido(id){const c=cliAtual();const L=peds(),o=L.find(x=>x.id===id&&c&&x.cli===c.fone);if(!o||o.status!=='novo')return false;devolve(o);o.status='cancelado';return ls.set('pedidos',L)}

return{fotoUrl,produtos,salvarProduto,apagarProduto,enviarFoto,apagarFoto,pedidosLoja,mudarPedido,fazerPedido,meusPedidos,cancelarPedido,pagar,cliEntrar,cliCriar,cliSessao,meuEmail,definirEmail,minhas,desmarcar,cliSair,entrar,esqueci,emRecuperacao:()=>false,fimRecuperacao:()=>{},sair,sessao,trocarSenha,puxar,publico,reservar,ouvir:f=>{ouvintes.push(f);if(estado)f(estado)},estado:()=>estado};
})();
