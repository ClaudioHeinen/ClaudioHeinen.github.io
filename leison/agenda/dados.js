// Dados da agenda do Leison, usados pela agenda privada e pelo site de agendamento.
// Nesta demonstração ficam no navegador (localStorage).
window.AG=(()=>{
const KEY='leison-agenda-v1';
const CFG0=()=>({serv:[{id:'c',n:'Corte de cabelo',p:50,d:30},{id:'b',n:'Barba',p:30,d:30},{id:'cb',n:'Corte e barba',p:80,d:60},{id:'s',n:'Sobrancelha',p:10,d:10}],
 dias:[null,{a:'08:00',f:'20:00'},{a:'08:00',f:'20:00'},{a:'08:00',f:'20:00'},{a:'08:00',f:'20:00'},{a:'08:00',f:'20:00'},{a:'08:00',f:'20:00'}],// 0=domingo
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
function seed(){const t=today;return{fixos:[
{id:1,nome:'Marcos Schneider',fone:'55999110001',serv:'cb',inicio:nextWd(4),hora:'11:15',cada:3,ate:addD(nextWd(4),364),excl:[]},
{id:2,nome:'Jonas Weber',fone:'55999110002',serv:'c',inicio:nextWd(2),hora:'18:00',cada:2,ate:addD(nextWd(2),364),excl:[]},
{id:3,nome:'Ricardo Lang',fone:'55999110003',serv:'b',inicio:nextWd(6),hora:'09:00',cada:1,ate:addD(nextWd(6),364),excl:[]}],
avulsos:[{id:4,nome:'Pedro Klein',fone:'55999110004',serv:'c',dia:t,hora:'14:30'}]}}
let db;try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!db)db=seed();if(!db.config)db.config=CFG0();
const SERV=db.config.serv;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
// todos os horários de um dia: avulsos + ocorrências dos fixos
function doDia(dia){const r=[];
for(const f of db.fixos){if(dia<f.inicio||dia>f.ate||f.excl.includes(dia))continue;const diff=Math.round((parse(dia)-parse(f.inicio))/864e5);if(diff%(f.cada*7)===0)r.push({...f,dia,fixo:true})}
for(const a of db.avulsos)if(a.dia===dia)r.push({...a,fixo:false});
return r.sort((a,b)=>hm(a.hora)-hm(b.hora))}
function proximos(f,n){const r=[];let d=f.inicio;while(d<=f.ate&&r.length<n){if(d>=today&&!f.excl.includes(d))r.push(d);d=addD(d,f.cada*7)}return r}
// expediente do dia: {a,f} ou null se fechado / folga o dia todo
function expediente(dia){const e=db.config.dias[parse(dia).getDay()];if(!e)return null;if(db.config.folgas.some(x=>x.dia===dia&&!x.de))return null;return e}
const mh=m=>pad(Math.floor(m/60))+':'+pad(m%60);
function slots(dia){const e=expediente(dia);if(!e)return[];const r=[];for(let m=hm(e.a);m+30<=hm(e.f);m+=30)r.push(mh(m));return r}
function bloqueio(dia,a,b){return db.config.folgas.find(x=>x.dia===dia&&x.de&&hm(x.de)<b&&hm(x.ate||'23:59')>a)}
function livres(dia){return slots(dia).filter(h=>!conflito(dia,h,'_30'))}
function conflito(dia,h,serv,ignora){const a=hm(h),b=a+(serv==='_30'?30:sv(serv).d);const f=bloqueio(dia,a,b);if(f)return{nome:'Horário bloqueado',hora:f.de};return doDia(dia).find(o=>o.id!==ignora&&hm(o.hora)<b&&hm(o.hora)+sv(o.serv).d>a)}
function resumoHoras(){const g=[];const ord=[1,2,3,4,5,6,0];for(const w of ord){const e=db.config.dias[w];const k=e?e.a+'-'+e.f:'';const l=g[g.length-1];if(e&&l&&l.k===k&&ord.indexOf(l.ate)===ord.indexOf(w)-1)l.ate=w;else if(e)g.push({k,de:w,ate:w,e})}
const h=s=>{const[a,b]=s.split(':');return(+a)+'h'+(b==='00'?'':b)};return g.map(x=>(x.de===x.ate?WDs[x.de]:WDs[x.de]+' a '+WDs[x.ate].toLowerCase())+' '+h(x.e.a)+'–'+h(x.e.f)).join(' · ')||'Fechado'}
function waLembrete(o){const txt=`Olá ${o.nome.split(' ')[0]}! Lembrete da Leison Barber Shop: ${sv(o.serv).n} ${br(o.dia)} às ${hora(o.hora)}. Até lá!`;let f=o.fone.replace(/\D/g,'');if(f.length<=11)f='55'+f;return'https://wa.me/'+f+'?text='+encodeURIComponent(txt)}
return{KEY,SERV,CFG0,expediente,slots,resumoHoras,WD,WDs,pad,ymd,parse,addD,br,esc,sv,hm,hora,today,db,save,doDia,proximos,livres,conflito,waLembrete};
})();
