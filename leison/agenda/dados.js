// Dados da agenda do Leison, usados pela agenda privada e pelo site de agendamento.
// Nesta demonstração ficam no navegador (localStorage).
window.AG=(()=>{
const KEY='leison-agenda-v1';
const SERV=[{id:'c',n:'Corte de cabelo',p:50,d:30},{id:'b',n:'Barba',p:30,d:30},{id:'cb',n:'Corte e barba',p:80,d:60},{id:'s',n:'Sobrancelha',p:10,d:10}];
const ABRE=8,FECHA=20,FECHADO=[0];// domingo
const WD=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],WDs=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const br=s=>{const d=parse(s);return WDs[d.getDay()]+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sv=id=>SERV.find(s=>s.id===id)||SERV[0];
const hm=h=>{const[a,b]=h.split(':').map(Number);return a*60+b};
const hora=h=>h.replace(':','h');
const today=ymd(new Date());
function nextWd(wd){let s=today;while(parse(s).getDay()!==wd)s=addD(s,1);return s}
function seed(){const t=today;return{fixos:[
{id:1,nome:'Marcos Schneider',fone:'55999110001',serv:'cb',inicio:nextWd(4),hora:'11:15',cada:3,ate:addD(nextWd(4),364),excl:[]},
{id:2,nome:'Jonas Weber',fone:'55999110002',serv:'c',inicio:nextWd(2),hora:'18:00',cada:2,ate:addD(nextWd(2),364),excl:[]},
{id:3,nome:'Ricardo Lang',fone:'55999110003',serv:'b',inicio:nextWd(6),hora:'09:00',cada:1,ate:addD(nextWd(6),364),excl:[]}],
avulsos:[{id:4,nome:'Pedro Klein',fone:'55999110004',serv:'c',dia:t,hora:'14:30'}]}}
let db;try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!db)db=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
// todos os horários de um dia: avulsos + ocorrências dos fixos
function doDia(dia){const r=[];
for(const f of db.fixos){if(dia<f.inicio||dia>f.ate||f.excl.includes(dia))continue;const diff=Math.round((parse(dia)-parse(f.inicio))/864e5);if(diff%(f.cada*7)===0)r.push({...f,dia,fixo:true})}
for(const a of db.avulsos)if(a.dia===dia)r.push({...a,fixo:false});
return r.sort((a,b)=>hm(a.hora)-hm(b.hora))}
function proximos(f,n){const r=[];let d=f.inicio;while(d<=f.ate&&r.length<n){if(d>=today&&!f.excl.includes(d))r.push(d);d=addD(d,f.cada*7)}return r}
function livres(dia){const ocup=doDia(dia);const r=[];for(let m=ABRE*60;m<FECHA*60;m+=30){const fim=m+30;if(!ocup.some(o=>{const a=hm(o.hora),b=a+sv(o.serv).d;return a<fim&&b>m}))r.push(pad(Math.floor(m/60))+':'+pad(m%60))}return r}
function conflito(dia,h,serv,ignora){const a=hm(h),b=a+sv(serv).d;return doDia(dia).find(o=>o.id!==ignora&&hm(o.hora)<b&&hm(o.hora)+sv(o.serv).d>a)}
function waLembrete(o){const txt=`Olá ${o.nome.split(' ')[0]}! Lembrete da Leison Barber Shop: ${sv(o.serv).n} ${br(o.dia)} às ${hora(o.hora)}. Até lá!`;let f=o.fone.replace(/\D/g,'');if(f.length<=11)f='55'+f;return'https://wa.me/'+f+'?text='+encodeURIComponent(txt)}
return{KEY,SERV,ABRE,FECHA,FECHADO,WD,WDs,pad,ymd,parse,addD,br,esc,sv,hm,hora,today,db,save,doDia,proximos,livres,conflito,waLembrete};
})();
