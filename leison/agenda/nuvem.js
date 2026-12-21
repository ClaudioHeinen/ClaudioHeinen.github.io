// Salva a agenda do Leison na nuvem (Supabase).
// Área do barbeiro: login de verdade; cada alteração sobe para a nuvem.
// Site público: lê só os horários ocupados (sem nome nem telefone) e manda reservas.
window.NUVEM=(()=>{
const URL='https://toikmybvgeovxrmzhbgf.supabase.co',CHAVE='sb_publishable_pXb41W4AlE0A-tSskAWNeg_PfsyG3lh';
const ID='leison',EMAIL='leison@agenda-leison.invalid';
const sb=supabase.createClient(URL,CHAVE);
const K=AG.KEY,SUJO=K+'-sujo',REV=K+'-rev',RAW=K+'-raw';
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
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
async function entrar(senha){const{data,error}=await sb.rpc('entrar',{p_email:EMAIL,p_senha:senha});if(error||!data)return{ok:false,erro:true};
if(!data.ok)return data;const r=await sb.auth.signInWithPassword({email:EMAIL,password:data.segredo});if(r.error)return{ok:false,erro:true};logado=true;await puxar();return{ok:true}}
async function sair(){logado=false;await sb.auth.signOut()}
async function sessao(){const{data}=await sb.auth.getSession();logado=!!(data&&data.session);return logado}
async function trocarSenha(nova){const{error}=await sb.rpc('trocar_senha',{p_nova:nova});return error?'tente de novo':''}

async function subir(){if(!logado){return}clearTimeout(timer);if(subindo){timer=setTimeout(subir,800);return}
subindo=true;aviso('salvando');
try{const{data,error}=await sb.from('agendas').update({data:AG.db,atualizado:new Date().toISOString()}).eq('id',ID).select('atualizado').single();
if(error)throw error;ls.set(REV,data.atualizado);ls.del(SUJO);aviso('salvo')}
catch(e){aviso('offline')}finally{subindo=false}}

async function puxar(){if(!logado)return;
try{if(ls.get(SUJO)){await subir();if(ls.get(SUJO))return}
const{data,error}=await sb.from('agendas').select('data,atualizado').eq('id',ID).single();if(error)throw error;
const vazio=!data.data||!data.data.config;
if(vazio){if(!AG.db.config)AG.db.config=AG.CFG0();await subir();}
else if(data.atualizado!==ls.get(REV)){ls.set(REV,data.atualizado);trocaLocal(data.data)}
await trazerReservas();aviso('salvo')}
catch(e){aviso('offline')}}

// reservas feitas pelo site entram na agenda
async function trazerReservas(){const{data,error}=await sb.from('reservas_site').select('id,item').eq('agenda',ID);if(error||!data||!data.length)return;
const tem=new Set(AG.db.avulsos.map(a=>a.id));for(const r of data)if(!tem.has(r.item.id))AG.db.avulsos.push(r.item);
AG.save();await subir();if(!ls.get(SUJO)){await sb.from('reservas_site').delete().in('id',data.map(r=>r.id))}
if(window.render)window.render()}

window.AG_aposSalvar=()=>{if(window.AG_PUB||!logado)return;ls.set(SUJO,'1');aviso('salvando');clearTimeout(timer);timer=setTimeout(subir,600)};
window.addEventListener('online',()=>{if(logado)puxar()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&logado)puxar()});

// ---- site público
async function publico(){try{const{data,error}=await sb.rpc('agenda_publica',{p_id:ID});if(error||!data||!data.config)return;
const raw=JSON.stringify(data);if(raw!==ls.get(RAW)){ls.set(RAW,raw);trocaLocal(data)}else if(window.AG_aoMudar)window.AG_aoMudar()}catch(e){}}
async function reservar(item){try{const{error}=await sb.rpc('reservar',{p_id:ID,p_item:item});return!error}catch(e){return false}}

return{entrar,sair,sessao,trocarSenha,puxar,publico,reservar,ouvir:f=>{ouvintes.push(f);if(estado)f(estado)},estado:()=>estado};
})();
