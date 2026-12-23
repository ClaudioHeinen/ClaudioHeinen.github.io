/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
/* Desenhos dos lanches da Marta. Cada camada tem a base em y=0 e sobe para o negativo. */
const INK='#140a04';
const ln=`stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const onda=(x0,x1,n,topo,base,amp)=>{const w=(x1-x0)/n;let d=`M${x0} ${topo}H${x1}V${base}`;for(let i=0;i<n;i++){const x=x1-w*i;d+=`Q${x-w/2} ${base+(i%2?-amp:amp)} ${x-w} ${base}`}return d+'Z'};
const pingo=(cor,x0,x1,gotas)=>`<path d="M${x0}-8H${x1}Q${x1+8}-2 ${x1} 2${gotas.map(([x,h])=>`H${x+9}Q${x+8} ${h} ${x} ${h}T${x-9} 2`).join('')}H${x0}Q${x0-8}-2 ${x0}-8Z" fill="${cor}" ${ln}/>`;
const grelha=(y0,y1)=>`<path d="${rep(6,i=>`M${58+i*37} ${y0}l-9 ${y1-y0}`)}" stroke="#7d3d12" stroke-width="7" stroke-linecap="round" fill="none"/>`;
const fatia=(cor,miolo,h)=>`<rect x="26" y="${-h}" width="248" height="${h+2}" rx="9" fill="${cor}" ${ln}/><rect x="40" y="${-h+8}" width="220" height="${h-14}" rx="5" fill="${miolo}"/>`;
const carninha=(a,b)=>rep(9,i=>`<path transform="translate(${42+i*27} ${i%2?-12:-7}) rotate(${(i*41)%50-25})" d="M-17-5Q-4-12 15-7Q20 0 14 6Q-4 9-17 5Q-21 0-17-5Z" fill="${i%2?a:b}" ${ln}/>`);
/* r = ordem de baixo para cima; h = quanto a camada sobe a pilha */
const CAMADAS={
 paoBaixo:{r:0,h:25,s:`<path d="M24-27H276V-16Q276 2 246 2H54Q24 2 24-16Z" fill="#e39a42" ${ln}/><path d="M46-9Q60-5 80-5H150" stroke="#ffd18c" stroke-width="5" stroke-linecap="round" fill="none"/>`},
 prensaBaixo:{r:0,h:21,s:`<path d="M14-23H286V-12Q286 2 268 2H32Q14 2 14-12Z" fill="#dc8c35" ${ln}/><path d="M36-8H140" stroke="#ffcb85" stroke-width="5" stroke-linecap="round"/>`},
 dogBaixo:{r:0,h:44,s:`<path d="M6-46Q0-58 16-58H284Q300-58 294-46Q280 4 232 4H68Q20 4 6-46Z" fill="#eba552" ${ln}/><path d="M34-28Q46-8 76-7H150" stroke="#ffd79b" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M20-50H280" stroke="#fff0cf" stroke-width="6" stroke-linecap="round"/>`},
 torraBaixo:{r:0,h:26,s:fatia('#a85a1c','#e9ab56',28)},
 formaBaixo:{r:0,h:26,s:fatia('#a9713d','#e8c394',28)+rep(9,i=>`<circle cx="${54+i*24}" cy="${i%2?-10:-17}" r="2.4" fill="#8a5426"/>`)},
 especial:{r:1,h:7,s:pingo('#f2a07a',40,262,[[226,17],[120,12]])},
 alface:{r:2,h:12,s:`<path d="${onda(16,284,9,-14,-2,13)}" fill="#66b52f" ${ln}/><path d="M46-8q14 8 26 0M130-8q14 8 26 0M214-8q14 8 26 0" fill="none" stroke="#c3e98a" stroke-width="3.5" stroke-linecap="round"/>`},
 tomate:{r:3,h:13,s:`<rect x="36" y="-14" width="108" height="15" rx="7" fill="#e5321e" ${ln}/><rect x="154" y="-14" width="108" height="15" rx="7" fill="#e5321e" ${ln}/><path d="M56-7h22M94-7h16M174-7h16M206-7h26" stroke="#ffa285" stroke-width="4" stroke-linecap="round"/>`},
 pepino:{r:4,h:10,s:rep(5,i=>`<rect x="${32+i*48}" y="-10" width="44" height="11" rx="5.5" fill="#a9cf5c" ${ln}/>`)},
 molhoTomate:{r:4,h:8,s:pingo('#c9301a',36,264,[[232,18],[150,14],[70,20]])},
 salsicha:{r:5,h:29,s:`<rect x="-8" y="-31" width="316" height="32" rx="16" fill="#cf4a2a" ${ln}/><path d="M22-21H190" stroke="#ff9a72" stroke-width="6" stroke-linecap="round"/>`},
 salsicha2:{r:6,h:29,s:`<rect x="-8" y="-31" width="316" height="32" rx="16" fill="#cf4a2a" ${ln}/><path d="M22-21H150M172-21h16" stroke="#ff9a72" stroke-width="6" stroke-linecap="round"/>`},
 salsichaCal:{r:5,h:29,s:`<rect x="-8" y="-31" width="316" height="32" rx="16" fill="#9c2a17" ${ln}/><path d="M22-21H120" stroke="#e8745a" stroke-width="6" stroke-linecap="round"/>${rep(9,i=>`<circle cx="${40+i*28}" cy="${i%2?-10:-15}" r="3.4" fill="#f3b8a0"/>`)}`},
 hamburguer:{r:6,h:27,s:`<rect x="28" y="-29" width="244" height="30" rx="14" fill="#6b3017" ${ln}/><path d="M58-17h10M92-10h14M130-19h12M166-9h10M200-18h16M238-11h8" stroke="#b05f33" stroke-width="5" stroke-linecap="round"/>`},
 file:{r:7,h:19,s:carninha('#8a4a28','#6f3519')},
 frango:{r:7,h:22,s:`<path d="M30-4Q22-24 50-22Q64-32 86-23Q108-33 126-22Q150-32 170-22Q192-33 212-22Q238-32 256-20Q280-18 268-2Q150 6 30-4Z" fill="#f4d29a" ${ln}/><path d="M66-12q10-6 20 0M130-10q10-6 20 0M196-12q10-6 20 0" fill="none" stroke="#c48a45" stroke-width="4" stroke-linecap="round"/>`},
 coracao:{r:7,h:18,s:rep(9,i=>`<path transform="translate(${34+i*29} -8) rotate(${i%2?14:-12})" d="M-14-3Q-12-12-3-10Q8-12 13-2Q8 10-3 9Q-14 8-14-3Z" fill="${i%2?'#94402a':'#7a331d'}" ${ln}/>`)},
 calabresa:{r:8,h:12,s:rep(5,i=>`<rect x="${26+i*50}" y="-12" width="48" height="13" rx="6" fill="#b72a18" ${ln}/><path d="M${38+i*50}-6h5M${54+i*50}-5h6" stroke="#ffb39c" stroke-width="4" stroke-linecap="round"/>`)},
 bacon:{r:9,h:13,s:`<path d="M18-12Q46-24 74-12T126-12T178-12T230-12T284-12V-1Q254-11 230-1T178-1T126-1T74-1T18-1Z" fill="#c22a1c" ${ln}/><path d="M26-6Q50-16 74-6T126-6T178-6T230-6T276-7" fill="none" stroke="#ffc9ae" stroke-width="4"/>`},
 strogoFrango:{r:10,h:22,s:`<path d="M26-12Q40-30 84-24Q120-34 160-25Q214-34 260-20Q282-12 270 0Q258 6 252 0Q246 22 234 16Q226 10 226 1H120Q114 18 102 13Q94 8 94 1H40Q20 0 26-12Z" fill="#f3a765" ${ln}/>${rep(5,i=>`<rect x="${52+i*42}" y="${i%2?-21:-16}" width="24" height="13" rx="5" fill="#fbe3b8" stroke="${INK}" stroke-width="2.5"/>`)}`},
 strogoFile:{r:10,h:22,s:`<path d="M26-12Q40-30 84-24Q120-34 160-25Q214-34 260-20Q282-12 270 0Q258 6 252 0Q246 22 234 16Q226 10 226 1H120Q114 18 102 13Q94 8 94 1H40Q20 0 26-12Z" fill="#e08a55" ${ln}/>${rep(5,i=>`<rect x="${52+i*42}" y="${i%2?-21:-16}" width="26" height="12" rx="5" fill="#7a3a1d" stroke="${INK}" stroke-width="2.5"/>`)}`},
 cebola:{r:11,h:11,s:`<path d="M30-4Q50-16 74-5T122-5T170-5T218-5T270-5" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M30-4Q50-16 74-5T122-5T170-5T218-5T270-5" fill="none" stroke="#f0cf9a" stroke-width="6" stroke-linecap="round"/>`},
 figo:{r:12,h:13,s:rep(5,i=>`<ellipse cx="${50+i*50}" cy="-6" rx="22" ry="8" fill="#6e7a24" ${ln}/><ellipse cx="${50+i*50}" cy="-6" rx="12" ry="3.4" fill="#d99a3a"/>`)},
 queijo:{r:13,h:8,s:`<path d="M22-9H278L254 0L236 14L216 0H150L128 20L106 0H70L58 9L46 0Z" fill="#ffd84a" ${ln}/>`},
 presunto:{r:14,h:9,s:`<path d="${onda(26,274,6,-9,-1,9)}" fill="#f58f93" ${ln}/><path d="M60-5h40M150-5h30M220-5h20" stroke="#ffd0d0" stroke-width="3.5" stroke-linecap="round"/>`},
 ovo:{r:15,h:15,s:`<path d="M32-3Q28-17 60-13Q92-20 128-14Q180-20 214-13Q264-18 270-4Q262 12 238 3Q216 14 190 3Q150 10 112 3Q88 16 70 3Q44 8 32-3Z" fill="#fff" ${ln}/><path d="M112-14Q116-38 146-38T182-14Q146-6 112-14Z" fill="#ffb300" ${ln}/><path d="M128-26q6-6 14-5" stroke="#fff0b8" stroke-width="5" fill="none" stroke-linecap="round"/>`},
 catupiry:{r:16,h:12,s:`<path d="M34-6Q44-18 66-12Q88-22 112-13Q138-22 160-13Q186-22 208-13Q240-20 264-8Q272 2 258 3Q244 14 234 3H150Q142 18 130 3H46Q30 4 34-6Z" fill="#fff6dc" ${ln}/>`},
 milho:{r:17,h:9,s:rep(11,i=>`<circle cx="${40+i*22}" cy="${i%2?-8:-4}" r="8" fill="#ffcf26" ${ln}/>`)},
 ervilha:{r:18,h:9,s:rep(10,i=>`<circle cx="${51+i*22}" cy="${i%2?-7:-3}" r="7.5" fill="#6fbf34" ${ln}/>`)},
 maionese:{r:19,h:7,s:pingo('#fffbe9',46,254,[[214,18],[132,22],[78,12]])},
 ketchup:{r:20,h:7,s:pingo('#dd2412',54,250,[[190,20],[104,15]])},
 mostarda:{r:21,h:7,s:pingo('#ffbf1f',60,244,[[228,15],[156,21]])},
 pimenta:{r:22,h:5,s:rep(9,i=>`<circle cx="${52+i*25}" cy="${i%2?-6:-1}" r="4.6" fill="#d21f0c" stroke="${INK}" stroke-width="2.5"/>`)},
 queijoRalado:{r:22.5,h:12,s:`<g stroke-linecap="round">${rep(26,i=>{const x=42+(i*61%218),y=-3-(i*23%13),d=i%2?9:-9;return `<path d="M${x-9} ${y}q9 ${d} 18 0" stroke="${INK}" stroke-width="7.5" fill="none"/><path d="M${x-9} ${y}q9 ${d} 18 0" stroke="${i%3?'#ffefb8':'#fff9e2'}" stroke-width="3.6" fill="none"/>`})}</g>`},
 batataPalha:{r:23,h:26,s:`<g stroke-linecap="round">${rep(30,i=>{const x=38+(i*53%226),y=-4-(i*31%27)*(1-Math.abs(x-150)/170),a=(i*67%130)-65,c=Math.cos(a*Math.PI/180)*17,s=Math.sin(a*Math.PI/180)*11;return `<path d="M${(x-c).toFixed(1)} ${(y-s).toFixed(1)}L${(x+c).toFixed(1)} ${(y+s).toFixed(1)}" stroke="${INK}" stroke-width="9"/><path d="M${(x-c).toFixed(1)} ${(y-s).toFixed(1)}L${(x+c).toFixed(1)} ${(y+s).toFixed(1)}" stroke="${i%3?'#ffc93a':'#ffe07c'}" stroke-width="4.5"/>`})}</g>`},
 paoCima:{r:30,h:58,s:`<path d="M20 0Q14-58 150-60T280 0Q280 4 272 4H28Q20 4 20 0Z" fill="#eda448" ${ln}/><path d="M62-34Q104-50 160-49Q214-48 242-32Q206-24 150-24T62-34Z" fill="#c9752a"/><path d="M42-16Q46-30 58-36" fill="none" stroke="#ffd999" stroke-width="7" stroke-linecap="round"/>`},
 prensaCima:{r:30,h:40,s:`<path d="M12 0V-14Q14-40 56-42H244Q286-40 288-14V0Q288 4 280 4H20Q12 4 12 0Z" fill="#e2923b" ${ln}/>${grelha(-34,-6)}`},
 torraCima:{r:30,h:30,s:`<g transform="translate(0 -1)">${fatia('#a85a1c','#e9ab56',28)}</g>`+grelha(-23,-10)},
 formaCima:{r:30,h:30,s:`<g transform="translate(0 -1)">${fatia('#a9713d','#e8c394',28)}</g>`+rep(9,i=>`<circle cx="${54+i*24}" cy="${i%2?-12:-19}" r="2.4" fill="#8a5426"/>`)}
};
const ordem=l=>[...l].sort((a,b)=>CAMADAS[a].r-CAMADAS[b].r);
/* Pilha viva: só a camada nova cai, as outras escorregam para o lugar. */
function pilhaViva(svg,l,folga=0,min=250){l=ordem(l);const NS='http://www.w3.org/2000/svg',tem={};
 [...svg.children].forEach(g=>{if(l.includes(g.dataset.k))tem[g.dataset.k]=g;else g.remove()});
 let y=0;const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 l.forEach((k,i)=>{let g=tem[k];const novo=!g;if(novo){g=document.createElementNS(NS,'g');g.dataset.k=k;g.innerHTML=CAMADAS[k].s;g.style.transform=`translate(0px,${-y-(calmo?0:220)}px)`;if(!calmo)g.style.opacity=0}
  if(svg.children[i]!==g)svg.insertBefore(g,svg.children[i]||null);
  if(novo)g.getBoundingClientRect();
  g.style.transitionDelay=novo&&!svg.dataset.pronto?i*45+'ms':'0ms';
  g.style.transform=`translate(0px,${-y}px)`;g.style.opacity=1;y+=CAMADAS[k].h+folga});
 svg.dataset.pronto='1';const H=Math.max(min,y+16);svg.setAttribute('viewBox',`-14 ${-H} 328 ${H+8}`)}
