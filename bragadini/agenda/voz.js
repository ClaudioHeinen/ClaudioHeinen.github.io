/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
// Entende frases como "Cláudio Heinen quarta dia 12 de janeiro às 9h30, corte e barba, a cada 3 semanas"
// e devolve {nome, dia, hora, serv, cada, fone} com o que conseguir achar.
window.VOZ=(()=>{
const tira=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const MES=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const SEM={domingo:0,segunda:1,terca:2,quarta:3,quinta:4,sexta:5,sabado:6};
const NUM={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30};
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function ler(frase,servs){
  const orig=frase.trim();let t=' '+tira(orig).replace(/[,.;!?]/g,' ').replace(/\s+/g,' ')+' ';
  // números por extenso -> dígitos (ex.: "nove e meia", "a cada tres semanas")
  t=' '+t.trim().split(' ').map(w=>NUM[w]!==undefined?String(NUM[w]):w).join(' ')+' ';
  const r={};const hoje=new Date();hoje.setHours(0,0,0,0);
  // telefone
  const tel=t.replace(/(\d)[ -](?=\d)/g,'$1').match(/\d{10,13}/);if(tel){r.fone=tel[0];t=t.replace(/[\d -]{10,}/,' ')}
  // repetição
  let m;
  if(/toda (a )?semana|todas as semanas|semanal/.test(t))r.cada=1;
  if((m=t.match(/(?:a cada|de) (\d) (?:em \d )?semanas?/)))r.cada=+m[1];
  if((m=t.match(/de (\d+) em \d+ dias/)))r.cada=Math.max(1,Math.round(+m[1]/7));
  if(/quinzenal/.test(t))r.cada=2;
  t=t.replace(/toda (a )?semana|todas as semanas|semanal|quinzenal|(a cada|de) \d (em \d )?semanas?|de \d+ em \d+ dias/g,' ');
  // data
  if((m=t.match(/(?:dia )?(\d{1,2})(?: de | ?\/ ?)(\d{1,2}|[a-z]+)/))&&(MES.indexOf(m[2])>=0||/^\d+$/.test(m[2]))){
    const d=+m[1],mes=/^\d+$/.test(m[2])?+m[2]-1:MES.indexOf(m[2]);let y=hoje.getFullYear();let x=new Date(y,mes,d);if(x<hoje)x=new Date(y+1,mes,d);r.dia=ymd(x);t=t.replace(m[0],' ')}
  else if((m=t.match(/dia (\d{1,2})/))){const d=+m[1];let x=new Date(hoje.getFullYear(),hoje.getMonth(),d);if(x<hoje)x=new Date(hoje.getFullYear(),hoje.getMonth()+1,d);r.dia=ymd(x);t=t.replace(m[0],' ')}
  if(/depois de amanha/.test(t)){const x=new Date(hoje);x.setDate(x.getDate()+2);r.dia=r.dia||ymd(x)}
  else if(/ amanha /.test(t)){const x=new Date(hoje);x.setDate(x.getDate()+1);r.dia=r.dia||ymd(x)}
  else if(/ hoje /.test(t))r.dia=r.dia||ymd(hoje);
  for(const w in SEM){if(t.includes(' '+w)){if(!r.dia){const x=new Date(hoje);while(x.getDay()!==SEM[w])x.setDate(x.getDate()+1);r.dia=ymd(x)}r.wd=SEM[w]}}
  t=t.replace(/depois de amanha|amanha|hoje|(segunda|terca|quarta|quinta|sexta|sabado|domingo)(-| )?(feira)?/g,' ');
  // hora
  if(/meio[ -]dia/.test(t)){r.hora='12:00';t=t.replace(/meio[ -]dia( e meia)?/,s=>{if(/meia/.test(s))r.hora='12:30';return' '})}
  if(!r.hora&&(m=t.match(/(?:as |a |pras |para as )?(\d{1,2})(?: ?(?:h|:|horas?) ?(\d{2})?| e meia| e (\d{1,2})(?: minutos)?|(?= da (?:manha|tarde|noite)))( da (manha|tarde|noite))?/))){
    let h=+m[1],mi=m[2]?+m[2]:/e meia/.test(m[0])?30:m[3]?+m[3]:0;if(/tarde|noite/.test(m[0])&&h<12)h+=12;
    if(h<24&&mi<60){r.hora=pad(h)+':'+pad(mi);t=t.replace(m[0],' ')}}
  if(!r.hora&&(m=t.match(/ (?:as|pras) (\d{1,2}) /))){r.hora=pad(+m[1])+':00';t=t.replace(m[0],' ')}
  // serviço: o nome mais comprido que aparecer na frase
  const alias=[['corte e barba','cb'],['cabelo e barba','cb'],['barba e cabelo','cb'],['sobrancelha','s'],['barba','b'],['corte','c'],['cabelo','c']];
  const lista=[...servs.map(s=>[tira(s.n),s.id]),...alias].sort((a,b)=>b[0].length-a[0].length);
  for(const [n,id] of lista){if(t.includes(' '+n+' ')||t.includes(' '+n)){if(servs.some(s=>s.id===id)){r.serv=id;t=t.replace(n,' ');break}}}
  t=t.replace(/corte de cabelo|corte|cabelo|barba|sobrancelha/g,' ');
  // nome: o que sobrou, sem palavras de comando
  const lixo=new Set(['marcar','marca','agendar','agenda','agende','marque','coloca','colocar','bota','botar','cliente','o','a','os','as','pro','pra','para','com','no','na','de','do','da','dia','feira','e','um','uma','horario','hora','horas','fixo','fixa','sempre','por','favor','em','ate','semanas','semana','minutos','manha','tarde','noite','telefone','whatsapp','zap','numero','celular','fone','servico','meia']);
  const ws=orig.split(/\s+/).map(w=>w.replace(/[,.;!?]/g,''));const resto=t.split(' ').filter(w=>w&&!lixo.has(w)&&!/^\d/.test(w));
  const mark=ws.map(w=>{const k=tira(w);const ix=resto.indexOf(k);if(ix>=0){resto.splice(ix,1);return true}return false});
  const con=new Set(['da','de','do','dos','das']);const keep=[];
  ws.forEach((w,i)=>{if(mark[i]||(con.has(tira(w))&&mark[i-1]&&mark[i+1]))keep.push(w)});
  if(keep.length)r.nome=keep.map(w=>con.has(tira(w))?tira(w):w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
  return r}
return{ler}})();
