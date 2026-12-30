/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
// Salva a agenda do Leison na nuvem (Supabase).
// Área do barbeiro: login de verdade; cada alteração sobe para a nuvem.
// Site público: lê só os horários ocupados (sem nome nem telefone) e manda reservas.
window.NUVEM=(()=>{
const URL='https://toikmybvgeovxrmzhbgf.supabase.co',CHAVE='sb_publishable_pXb41W4AlE0A-tSskAWNeg_PfsyG3lh';
const ID='leison';
// site do cliente e área do barbeiro guardam a sessão em lugares diferentes
const sb=supabase.createClient(URL,CHAVE,window.AG_PUB?{auth:{storageKey:'leison-cliente-auth'}}:{});
const K=AG.KEY,SUJO=K+'-sujo',REV=K+'-rev',RAW=K+'-raw';
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
// veio: a agenda da nuvem já chegou neste aparelho. Antes disso nada sobe, para uma tela vazia nunca apagar a agenda.
let veio=!!ls.get(REV);
let logado=false,timer=null,subindo=false,estado='';const ouvintes=[];
function aviso(s){estado=s;ouvintes.forEach(f=>{try{f(s)}catch(e){}})}
// troca os dados sem recarregar a página (mantém as mesmas referências usadas pelas telas)
function trocaLocal(d){ls.set(K,JSON.stringify(d));const db=AG.db,cfg=db.config,serv=cfg&&cfg.serv;
for(const k of Object.keys(db))if(k!=='config')delete db[k];for(const k of Object.keys(d))if(k!=='config')db[k]=d[k];
if(!db.fixos)db.fixos=[];if(!db.avulsos)db.avulsos=[];
if(d.config){if(!cfg)db.config=d.config;else{const ns=d.config.serv||[];for(const k of Object.keys(d.config))if(k!=='serv')cfg[k]=d.config[k];if(serv)serv.splice(0,serv.length,...ns);else cfg.serv=ns}}
if(window.AG_aoMudar)window.AG_aoMudar();else if(window.render)window.render()}

// ---- área do barbeiro
// A senha é conferida no servidor (função entrar): 4 erros travam a conta por 15 min, em qualquer aparelho ou aba.
// Só com a senha certa o servidor devolve o segredo que abre a sessão.
async function entrar(email,senha){email=String(email||'').trim().toLowerCase();if(!email)return{ok:false};const{data,error}=await sb.rpc('entrar',{p_email:email,p_senha:senha});if(error||!data)return{ok:false,erro:true};
if(!data.ok)return data;const r=await sb.auth.signInWithPassword({email,password:data.segredo});if(r.error)return{ok:false,erro:true};logado=true;await puxar();if(!veio){logado=false;await sb.auth.signOut();return{ok:false,erro:true}}return{ok:true}}
// Esqueci a senha: o Supabase manda um link para o e-mail; ao voltar por ele, a página pede a senha nova.
async function esqueci(email){email=String(email||'').trim().toLowerCase();if(!email)return'email';const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});return error?(/rate|limit/i.test(error.message)?'limite':'erro'):''}
let rec=/type=recovery/.test(location.hash);
sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){rec=true;window.AG_recuperar&&window.AG_recuperar()}});
// Sair limpa a cópia deste aparelho, mas só depois que a nuvem recebeu tudo. Devolve false se algo ainda não subiu.
async function sair(){if(ls.get(SUJO)||subindo){await subir();for(let i=0;i<40&&(subindo||ls.get(SUJO))&&estado!=='offline';i++)await new Promise(r=>setTimeout(r,250));if(subindo||ls.get(SUJO))return false}
logado=false;clearTimeout(timer);try{await sb.auth.signOut()}catch(e){}[K,SUJO,REV,RAW].forEach(ls.del);return true}
async function sessao(){const{data}=await sb.auth.getSession();logado=!!(data&&data.session);return logado}
async function trocarSenha(nova){const{error}=await sb.rpc('trocar_senha',{p_nova:nova});return error?'tente de novo':''}

async function subir(){if(!logado||!veio){return}clearTimeout(timer);if(subindo){timer=setTimeout(subir,800);return}
subindo=true;aviso('salvando');
try{const{data,error}=await sb.from('agendas').update({data:AG.db,atualizado:new Date().toISOString()}).eq('id',ID).select('atualizado').single();
if(error)throw error;ls.set(REV,data.atualizado);ls.del(SUJO);aviso('salvo')}
catch(e){aviso('offline')}finally{subindo=false}}

async function puxar(){if(!logado)return;
try{if(veio&&ls.get(SUJO)){await subir();if(ls.get(SUJO))return}
const{data,error}=await sb.from('agendas').select('data,atualizado').eq('id',ID).single();if(error)throw error;
const vazio=!data.data||!data.data.config,novo=!veio;veio=true;
if(vazio){if(!AG.db.config)AG.db.config=AG.CFG0();await subir();}
else if(novo||data.atualizado!==ls.get(REV)){ls.set(REV,data.atualizado);ls.del(SUJO);trocaLocal(data.data)}
await trazerReservas();if(await trazerPag()&&window.render)window.render();aviso('salvo')}
catch(e){aviso('offline')}}

// desmarcações feitas pelos clientes saem da agenda e viram aviso
async function trazerCancel(){const{data,error}=await sb.from('cancelamentos').select('id,item_id,texto').eq('agenda',ID);if(error||!data||!data.length)return false;
const ids=new Set(data.map(c=>Number(c.item_id)));AG.db.avulsos=AG.db.avulsos.filter(a=>!ids.has(Number(a.id)));
AG.db.avisos=(AG.db.avisos||[]).concat(data.map(c=>({t:c.texto,em:Date.now()})));AG.save();await subir();
if(!ls.get(SUJO))await sb.from('cancelamentos').delete().in('id',data.map(c=>c.id));return true}
// pagamentos aprovados no Mercado Pago marcam o horário como pago
async function trazerPag(){const{data,error}=await sb.from('pagamentos').select('id,item_id,status').eq('agenda',ID).eq('status','approved');if(error||!data||!data.length)return false;
const ids=new Set(data.map(c=>Number(c.item_id)));let n=0;for(const a of AG.db.avulsos)if(ids.has(Number(a.id))&&!a.pago){a.pago=true;n++}
if(n){AG.save();await subir()}if(!ls.get(SUJO)&&AG.db.avulsos.some(a=>ids.has(Number(a.id))))await sb.from('pagamentos').delete().in('id',data.filter(c=>AG.db.avulsos.some(a=>Number(a.id)===Number(c.item_id))).map(c=>c.id));return n>0}
// reservas feitas pelo site entram na agenda
async function trazerReservas(){const mudou=await trazerCancel();if(mudou&&window.render)window.render();const{data,error}=await sb.from('reservas_site').select('id,item').eq('agenda',ID);if(error||!data||!data.length)return;
const tem=new Set(AG.db.avulsos.map(a=>a.id));for(const r of data)if(!tem.has(r.item.id))AG.db.avulsos.push(r.item);
AG.save();await subir();if(!ls.get(SUJO)){await sb.from('reservas_site').delete().in('id',data.map(r=>r.id))}
if(window.render)window.render()}

window.AG_aposSalvar=()=>{if(window.AG_PUB||!logado)return;ls.set(SUJO,'1');aviso('salvando');clearTimeout(timer);timer=setTimeout(subir,600)};
window.addEventListener('online',()=>{if(logado)puxar()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&logado)puxar()});

// ---- site público
async function publico(){try{const{data,error}=await sb.rpc('agenda_publica',{p_id:ID});if(error||!data||!data.config)return;
const raw=JSON.stringify(data);if(raw!==ls.get(RAW)){ls.set(RAW,raw);trocaLocal(data)}else if(window.AG_aoMudar)window.AG_aoMudar()}catch(e){}}
async function reservar(item){try{const{error}=await sb.rpc('reservar',{p_id:ID,p_item:item});return error?(/login/.test(error.message)?'login':/muitas/.test(error.message)?'muitas':'erro'):true}catch(e){return'erro'}}

// ---- conta do cliente (celular + senha). A senha é conferida no servidor, com o mesmo limite de 4 tentativas.
const emailCli=f=>'c'+String(f).replace(/\D/g,'')+'@'+ID+'.clientes.invalid';
async function abrir(email,segredo){const r=await sb.auth.signInWithPassword({email,password:segredo});return!r.error}
async function cliEntrar(fone,senha){const{data,error}=await sb.rpc('entrar_cliente',{p_agenda:ID,p_fone:fone,p_senha:senha});if(error||!data)return{ok:false,erro:true};if(!data.ok)return data;return await abrir(data.email,data.segredo)?{ok:true}:{ok:false,erro:true}}
async function cliCriar(nome,fone,senha,email){const{data,error}=await sb.rpc('criar_conta',{p_agenda:ID,p_nome:nome,p_fone:fone,p_senha:senha,p_email:email||null});if(error||!data)return{ok:false,erro:'rede'};if(!data.ok)return data;return await abrir(data.email,data.segredo)?{ok:true}:{ok:false,erro:'rede'}}
async function cliSessao(){const{data}=await sb.auth.getSession();return!!(data&&data.session&&data.session.user)}
// e-mail do cliente (para recuperar a senha)
async function meuEmail(){const{data:s}=await sb.auth.getSession();const u=s&&s.session&&s.session.user;if(!u)return'';return/\.invalid$/.test(u.email||'')?'':u.email}
async function definirEmail(e){const{data,error}=await sb.rpc('definir_email',{p_email:e});return error||!data?{ok:false,erro:'rede'}:data}
async function minhas(){const{data,error}=await sb.rpc('minhas_reservas',{p_id:ID});return error?null:data}
async function desmarcar(id){const{error}=await sb.rpc('desmarcar',{p_id:ID,p_item:id});return error?(/tarde/.test(error.message)?'tarde':/pago/.test(error.message)?'pago':'erro'):true}
async function cliSair(){await sb.auth.signOut()}
async function meusDados(){const{data,error}=await sb.rpc('meus_dados');return error?null:data}
async function excluirConta(senha){const{data,error}=await sb.rpc('excluir_conta',{p_senha:senha});if(error||!data)return{ok:false,erro:'rede'};if(data.ok)try{await sb.auth.signOut({scope:'local'})}catch(e){}return data}
// pagamento online (Mercado Pago do Leison): devolve o endereço do checkout ou um código de erro
async function pagar(item){try{const{data,error}=await sb.functions.invoke('pagar',{body:{agenda:ID,item}});if(data&&data.url)return{url:data.url};
let e='erro';try{const j=error&&error.context&&await error.context.json();if(j&&j.erro)e=j.erro}catch(x){}return{erro:e}}catch(e){return{erro:'erro'}}}

// ---- loja (produtos e pedidos). Preço e estoque são conferidos no servidor (fazer_pedido).
const BK='produtos';
const fotoUrl=f=>f?sb.storage.from(BK).getPublicUrl(f).data.publicUrl:'';
async function produtos(){const{data,error}=await sb.from('produtos').select('*').eq('agenda',ID).order('ordem').order('id');return error?null:data}
async function salvarProduto(p){const v={nome:String(p.nome||'').trim().slice(0,80),descricao:String(p.descricao||'').trim().slice(0,300),preco:Math.max(0,+p.preco||0),estoque:Math.max(0,Math.floor(+p.estoque||0)),ativo:p.ativo!==false,foto:p.foto||null,ordem:+p.ordem||0};
const q=p.id?sb.from('produtos').update(v).eq('id',p.id):sb.from('produtos').insert({...v,agenda:ID});const{data,error}=await q.select().single();return error?null:data}
async function apagarProduto(id){const{error}=await sb.from('produtos').delete().eq('id',id);return!error}
// diminui a foto no aparelho (até 900px, JPEG) antes de enviar
function encolher(file){return new Promise((ok,no)=>{const img=new Image(),u=URL_.createObjectURL(file);img.onload=()=>{const m=900,k=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL_.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(),'image/jpeg',.82)};img.onerror=()=>{URL_.revokeObjectURL(u);no()};img.src=u})}
const URL_=window.URL;
async function enviarFoto(file){try{const b=await encolher(file);const nome=ID+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.jpg';const{error}=await sb.storage.from(BK).upload(nome,b,{contentType:'image/jpeg',cacheControl:'31536000'});return error?null:nome}catch(e){return null}}
async function apagarFoto(f){if(f)await sb.storage.from(BK).remove([f])}
async function pedidosLoja(){const{data,error}=await sb.from('pedidos').select('*').eq('agenda',ID).order('criado',{ascending:false}).limit(60);return error?null:data}
async function mudarPedido(id,st){const{data,error}=await sb.rpc('mudar_pedido',{p_id:id,p_status:st});return!error&&data===true}
async function fazerPedido(itens){try{const{data,error}=await sb.rpc('fazer_pedido',{p_agenda:ID,p_itens:itens});return error?{erro:'rede'}:data}catch(e){return{erro:'rede'}}}
async function meusPedidos(){const{data:s}=await sb.auth.getSession();const u=s&&s.session&&s.session.user;if(!u)return[];const{data,error}=await sb.from('pedidos').select('*').eq('cliente',u.id).order('criado',{ascending:false}).limit(20);return error?[]:data}
async function cancelarPedido(id){const{data,error}=await sb.rpc('cancelar_pedido',{p_id:id});return!error&&data===true}

return{fotoUrl,produtos,salvarProduto,apagarProduto,enviarFoto,apagarFoto,pedidosLoja,mudarPedido,fazerPedido,meusPedidos,cancelarPedido,pagar,cliEntrar,cliCriar,cliSessao,meuEmail,definirEmail,minhas,desmarcar,cliSair,meusDados,excluirConta,entrar,esqueci,emRecuperacao:()=>rec,fimRecuperacao:()=>{rec=false},sair,sessao,trocarSenha,puxar,publico,reservar,ouvir:f=>{ouvintes.push(f);if(estado)f(estado)},estado:()=>estado};
})();
