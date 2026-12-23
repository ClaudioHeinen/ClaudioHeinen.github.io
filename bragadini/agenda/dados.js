/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
// Dados da agenda do Leison, usados pela agenda privada e pelo site de agendamento.
// Ficam salvos só no navegador (localStorage, ver nuvem.js). Não há servidor.
window.AG=(()=>{
const KEY='bragadini-agenda-v1';// sem nuvem: site e painel usam a mesma cópia no aparelho
const CFG0=()=>({serv:[{id:'c',n:'Corte de cabelo',p:45,d:30},{id:'b',n:'Barba',p:45,d:30,t:'Feita com toalha quente para melhor experiência'},{id:'cb',n:'Corte de cabelo e barba',p:90,d:60},{id:'pf',n:'Combo pai e filho',p:80,d:60},{id:'h',n:'Hidratação',p:35,d:10,t:'Hidratação capilar para força e revitalização'},{id:'n',n:'Higienização de nariz com cera',p:35,d:10,t:'Cera quente, limpeza e respiração melhor'},{id:'pb',n:'Pacote Bronze',p:85,d:30,t:'2 cortes, uso mensal'},{id:'pp',n:'Pacote Prata',p:170,d:60,t:'2 cortes e 2 barbas, uso mensal'},{id:'po',n:'Pacote Ouro',p:245,d:60,t:'2 cortes e 4 barbas, uso mensal'}],
 dias:[null,null,{a:'08:00',f:'18:30'},{a:'08:00',f:'18:30'},{a:'08:00',f:'18:30'},{a:'08:00',f:'19:30'},{a:'08:00',f:'17:30'}],// 0=domingo
 folgas:[]});
const WD=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],WDs=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const br=s=>{const d=parse(s);return WDs[d.getDay()]+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sv=id=>db.config.serv.find(s=>s.id===id)||{id,n:'Serviço removido',p:0,d:30};
const hm=h=>{const[a,b]=h.split(':').map(Number);return a*60+b};
const hora=h=>h.replace(':','h');
const today=ymd(new Date());
function nextWd(wd){let s=today;while(parse(s).getDay()!==wd)s=addD(s,1);return s}
function seed(){return{fixos:[],avulsos:[]}}
let db;try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!db)db=seed();if(!db.config)db.config=CFG0();
const SERV=db.config.serv;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}if(window.AG_aposSalvar)window.AG_aposSalvar()};
// todos os horários de um dia: avulsos + ocorrências dos fixos
function doDia(dia){const r=[];
for(const f of db.fixos){if(dia<f.inicio||dia>f.ate||f.excl.includes(dia))continue;const diff=Math.round((parse(dia)-parse(f.inicio))/864e5);if(diff%(f.cada*7)===0)r.push({...f,dia,fixo:true})}
for(const a of db.avulsos)if(a.dia===dia)r.push({...a,fixo:false});
return r.sort((a,b)=>hm(a.hora)-hm(b.hora))}
function proximos(f,n){const r=[];let d=f.inicio;while(d<=f.ate&&r.length<n){if(d>=today&&!f.excl.includes(d))r.push(d);d=addD(d,f.cada*7)}return r}
// Celular brasileiro: DDD válido + 9 + 8 dígitos. Devolve "55DDD9XXXXXXXX" ou null.
const DDDS='11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' ');
function foneOk(s){let n=String(s||'').replace(/\D/g,'').replace(/^0+/,'');if(n.length===13&&n.startsWith('55'))n=n.slice(2);else if(n.length>=13&&n.length<=14)n=n.slice(-11);if(n.length!==11)return null;if(!DDDS.includes(n.slice(0,2))||n[2]!=='9')return null;if(/^(\d)\1{7}$/.test(n.slice(3)))return null;return'55'+n}
function foneMask(s){let n=String(s||'').replace(/\D/g,'');if(n.length>11&&n.startsWith('55'))n=n.slice(2);n=n.slice(0,11);if(n.length<=2)return n?'('+n:'';if(n.length<=7)return'('+n.slice(0,2)+') '+n.slice(2);return'('+n.slice(0,2)+') '+n.slice(2,7)+'-'+n.slice(7)}
const FONE_MSG='Digite um celular com DDD, por exemplo (18) 99123-4567.';
// expediente do dia: {a,f} ou null se fechado / folga o dia todo
function expediente(dia){const e=db.config.dias[parse(dia).getDay()];if(!e)return null;if(db.config.folgas.some(x=>x.dia===dia&&!x.de))return null;return e}
const mh=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const passo=()=>+db.config.passo||30;
// horários de início: de "passo" em "passo", com encaixe. Se um atendimento ocupa o horário,
// o próximo começa quando ele termina (ex.: corte e barba 14h-15h -> próximo 15h, não 15h20).
function ocupado(dia){const o=doDia(dia).map(x=>[hm(x.hora),hm(x.hora)+sv(x.serv).d,x.id]);
for(const f of db.config.folgas)if(f.dia===dia&&f.de)o.push([hm(f.de),hm(f.ate||'23:59'),'bloq']);return o}
function slots(dia,ignora){const e=expediente(dia);if(!e)return[];const P=passo(),fim=hm(e.f),oc=ocupado(dia).filter(x=>x[2]!==ignora),r=[];let m=hm(e.a),g=0;
while(m+P<=fim&&g++<400){const o=oc.filter(x=>x[0]<m+P&&x[1]>m).sort((a,b)=>a[0]-b[0])[0];if(o){m=Math.max(m+1,o[1]);continue}r.push(mh(m));m+=P}return r}
function bloqueio(dia,a,b){return db.config.folgas.find(x=>x.dia===dia&&x.de&&hm(x.de)<b&&hm(x.ate||'23:59')>a)}
function livres(dia){return slots(dia).filter(h=>!conflito(dia,h,'_p'))}
function conflito(dia,h,serv,ignora){const a=hm(h),b=a+(serv==='_p'||serv==='_30'?passo():sv(serv).d);const e=expediente(dia);if(e&&b>hm(e.f))return{nome:'Passa do horário de fechar',hora:e.f};const f=bloqueio(dia,a,b);if(f)return{nome:'Horário bloqueado',hora:f.de};return doDia(dia).find(o=>o.id!==ignora&&hm(o.hora)<b&&hm(o.hora)+sv(o.serv).d>a)}
function resumoHoras(){const g=[];const ord=[1,2,3,4,5,6,0];for(const w of ord){const e=db.config.dias[w];const k=e?e.a+'-'+e.f:'';const l=g[g.length-1];if(e&&l&&l.k===k&&ord.indexOf(l.ate)===ord.indexOf(w)-1)l.ate=w;else if(e)g.push({k,de:w,ate:w,e})}
const h=s=>{const[a,b]=s.split(':');return(+a)+'h'+(b==='00'?'':b)};return g.map(x=>(x.de===x.ate?WDs[x.de]:WDs[x.de]+' a '+WDs[x.ate].toLowerCase())+' '+h(x.e.a)+'–'+h(x.e.f)).join(' · ')||'Fechado'}
function waLembrete(o){const txt=`Olá ${o.nome.split(' ')[0]}! Lembrete da Bragadini Barbearia: ${sv(o.serv).n} ${br(o.dia)} às ${hora(o.hora)}. Até lá!`;let f=o.fone.replace(/\D/g,'');if(f.length<=11)f='55'+f;return'https://wa.me/'+f+'?text='+encodeURIComponent(txt)}
return{KEY,SERV,passo,foneOk,foneMask,FONE_MSG,CFG0,expediente,slots,resumoHoras,WD,WDs,pad,ymd,parse,addD,br,esc,sv,hm,hora,today,db,save,doDia,proximos,livres,conflito,waLembrete};
})();
