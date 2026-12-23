/*! © 2026 Heinen & Co. Site de propriedade da Heinen & Co. Proibida a cópia ou reprodução, total ou parcial, sem autorização por escrito. */
/* Desenhos da demo de lanches. Cada camada é desenhada com a base em y=0 e sobe para o negativo. */
const INK='#1d0d08';
const ln='stroke="'+INK+'" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const onda=(x0,x1,n,topo,base,amp)=>{const w=(x1-x0)/n;let d=`M${x0} ${topo}H${x1}V${base}`;for(let i=0;i<n;i++){const x=x1-w*i;d+=`Q${x-w/2} ${base+(i%2?-amp:amp)} ${x-w} ${base}`}return d+'Z'};
/* h = quanto a camada ocupa na pilha; r = ordem de baixo para cima */
const CAMADAS={
 base:{r:0,h:28,s:`<path d="M36-30H264V-18Q264 2 238 2H62Q36 2 36-18Z" fill="#e08a2c" ${ln}/><path d="M50-10Q58-5 70-5H150" fill="none" stroke="#f6bd6c" stroke-width="5" stroke-linecap="round"/>`},
 basexis:{r:0,h:22,s:`<path d="M22-24H278V-14Q278 2 258 2H42Q22 2 22-14Z" fill="#dc8a35" ${ln}/><path d="M40-9H130" stroke="#f3bd74" stroke-width="5" stroke-linecap="round"/>`},
 alface:{r:2,h:12,s:`<path d="${onda(20,280,9,-14,-2,13)}" fill="#5fb02f" ${ln}/><path d="M50-8q14 8 26 0M130-8q14 8 26 0M210-8q14 8 26 0" fill="none" stroke="#b5e07a" stroke-width="3.5" stroke-linecap="round"/>`},
 tomate:{r:3,h:13,s:`<rect x="40" y="-14" width="104" height="15" rx="7" fill="#e5321e" ${ln}/><rect x="154" y="-14" width="104" height="15" rx="7" fill="#e5321e" ${ln}/><path d="M58-7h22M94-7h16M172-7h16M202-7h26" stroke="#ff9b7c" stroke-width="4" stroke-linecap="round"/>`},
 carne:{r:4,h:27,s:`<rect x="30" y="-29" width="240" height="30" rx="14" fill="#6b3017" ${ln}/><path d="M58-17h10M92-10h14M130-19h12M166-9h10M200-18h16M238-11h8" stroke="#a5552c" stroke-width="5" stroke-linecap="round"/>`},
 carne2:{r:6,h:27,s:`<rect x="30" y="-29" width="240" height="30" rx="14" fill="#6b3017" ${ln}/><path d="M52-11h12M86-19h14M124-10h12M160-18h12M206-10h14M236-19h8" stroke="#a5552c" stroke-width="5" stroke-linecap="round"/>`},
 frango:{r:5,h:22,s:`<path d="M34-4Q26-24 52-22Q66-32 86-23Q108-33 126-22Q150-32 170-22Q192-33 212-22Q238-32 254-20Q276-18 264-2Q150 6 34-4Z" fill="#f0c98b" ${ln}/><path d="M70-12q10-6 20 0M130-10q10-6 20 0M196-12q10-6 20 0" fill="none" stroke="#c48a45" stroke-width="4" stroke-linecap="round"/>`},
 queijo:{r:7,h:8,s:`<path d="M26-9H274L252 0L236 14L216 0H150L128 20L106 0H70L58 9L46 0Z" fill="#ffd84a" ${ln}/>`},
 cheddar:{r:8,h:9,s:`<path d="M30-10H270V0Q262 0 262 12Q254 24 246 10Q244 0 232 0H186Q178 0 178 14Q170 28 162 12Q160 0 148 0H98Q90 0 90 10Q80 20 74 8Q72 0 60 0H30Z" fill="#ff9315" ${ln}/>`},
 presunto:{r:9,h:9,s:`<path d="${onda(28,272,6,-9,-1,9)}" fill="#f58f93" ${ln}/><path d="M60-5h40M150-5h30M220-5h20" stroke="#ffd0d0" stroke-width="3.5" stroke-linecap="round"/>`},
 bacon:{r:10,h:13,s:`<path d="M22-12Q48-24 74-12T126-12T178-12T230-12T280-12V-1Q254-11 230-1T178-1T126-1T74-1T22-1Z" fill="#c22a1c" ${ln}/><path d="M28-6Q50-16 74-6T126-6T178-6T230-6T274-7" fill="none" stroke="#ffc9ae" stroke-width="4"/>`},
 coracao:{r:11,h:18,s:rep(8,i=>`<path transform="translate(${40+i*31} -8) rotate(${i%2?14:-12})" d="M-14-3Q-12-12-3-10Q8-12 13-2Q8 10-3 9Q-14 8-14-3Z" fill="${i%2?'#8a3a22':'#74301b'}" ${ln}/>`)},
 ovo:{r:12,h:15,s:`<path d="M34-3Q30-17 60-13Q92-20 128-14Q180-20 214-13Q262-18 268-4Q262 12 238 3Q216 14 190 3Q150 10 112 3Q88 16 70 3Q44 8 34-3Z" fill="#fff" ${ln}/><path d="M112-14Q116-38 146-38T182-14Q146-6 112-14Z" fill="#ffb300" ${ln}/><path d="M128-26q6-6 14-5" stroke="#fff0b8" stroke-width="5" fill="none" stroke-linecap="round"/>`},
 milho:{r:13,h:13,s:rep(17,i=>`<circle cx="${36+i*14.3}" cy="${i%2?-10:-3}" r="8" fill="${i%3===1?'#6fbf34':'#ffcf26'}" ${ln}/>`)},
 cebola:{r:14,h:10,s:`<rect x="46" y="-10" width="76" height="11" rx="5.5" fill="#f3d9ef" ${ln}/><rect x="112" y="-12" width="78" height="11" rx="5.5" fill="#f3d9ef" ${ln}/><rect x="182" y="-10" width="76" height="11" rx="5.5" fill="#f3d9ef" ${ln}/><path d="M60-5h44M128-7h44M198-5h44" stroke="#a64f9b" stroke-width="3"/>`},
 picles:{r:15,h:9,s:rep(4,i=>`<rect x="${44+i*54}" y="-9" width="48" height="10" rx="5" fill="#7fa12a" ${ln}/>`)},
 maio:{r:16,h:8,s:`<path d="M44-9H256Q264-2 252 3Q244 16 234 3H176Q168 20 156 4H96Q86 14 78 3H52Q38 0 44-9Z" fill="#fffbe9" ${ln}/>`},
 topo:{r:20,h:76,s:`<path d="M34 0Q28-78 150-80Q272-78 266 0Q266 4 258 4H42Q34 4 34 0Z" fill="#ec9a34" ${ln}/><path d="M56-26Q66-56 104-64" fill="none" stroke="#ffd18a" stroke-width="7" stroke-linecap="round"/>${[[112,-50],[150,-64],[190,-54],[134,-30],[176,-32],[222,-34],[84,-34]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" transform="rotate(${i*37} ${x} ${y})" fill="#fff1cf" stroke="${INK}" stroke-width="2.5"/>`).join('')}`},
 topoxis:{r:20,h:44,s:`<path d="M20 0V-12Q22-44 74-46H226Q278-44 280-12V0Q280 4 272 4H28Q20 4 20 0Z" fill="#e2923b" ${ln}/><path d="M74-38L58-6M118-38L104-6M162-38L150-6M206-38L196-6M246-34L240-6" stroke="#8b4413" stroke-width="7" stroke-linecap="round"/>`}
};
const ordem=l=>[...l].sort((a,b)=>CAMADAS[a].r-CAMADAS[b].r);
const altura=l=>l.reduce((t,k)=>t+CAMADAS[k].h,0);
function pilha(l,cls=''){l=ordem(l);const H=altura(l);let y=0;
 const g=l.map(k=>{const s=`<g transform="translate(0 ${-y})">${CAMADAS[k].s}</g>`;y+=CAMADAS[k].h;return s}).join('');
 return `<svg class="${cls}" viewBox="0 ${-H-10} 300 ${H+18}" aria-hidden="true">${g}</svg>`}
/* Pilha viva: só a camada nova cai, as outras escorregam para o lugar. */
function pilhaViva(svg,l,folga=0,min=250){l=ordem(l);const NS='http://www.w3.org/2000/svg',tem={};
 [...svg.children].forEach(g=>{if(l.includes(g.dataset.k))tem[g.dataset.k]=g;else g.remove()});
 let y=0;const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 l.forEach((k,i)=>{let g=tem[k],novo=!g;if(novo){g=document.createElementNS(NS,'g');g.dataset.k=k;g.innerHTML=CAMADAS[k].s;g.style.transform=`translate(0px,${-y-(calmo?0:260)}px)`;if(!calmo)g.style.opacity=0}
  if(svg.children[i]!==g)svg.insertBefore(g,svg.children[i]||null);
  const fim=`translate(0px,${-y}px)`;if(novo){g.getBoundingClientRect();g.style.transitionDelay=svg.dataset.pronto?'0ms':i*70+'ms'}else g.style.transitionDelay='0ms';
  g.style.transform=fim;g.style.opacity=1;y+=CAMADAS[k].h+folga});
 svg.dataset.pronto='1';const H=Math.max(min,y+14);svg.setAttribute('viewBox',`0 ${-H} 300 ${H+8}`)}

/* Pizza vista de cima: cada metade recebe os recheios do sabor. */
const P=[[-42,-52],[34,-60],[66,-14],[8,-18],[-66,0],[-26,20],[40,34],[-46,58],[6,68],[72,42],[-8,-84],[-82,-34]];
const SAB={
 calabresa:{q:'#ffd257',t:P.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="14" fill="#c8321c" ${ln}/><path d="M${x-5} ${y-3}h2M${x+3} ${y+4}h2" stroke="#ffb198" stroke-width="4" stroke-linecap="round"/>`)},
 frango:{q:'#ffdc7a',t:P.map(([x,y],i)=>i%2?`<circle cx="${x}" cy="${y}" r="13" fill="#fffaf0" ${ln}/>`:`<path d="M${x-14} ${y+4}Q${x-10} ${y-14} ${x+4} ${y-9}Q${x+18} ${y-4} ${x+10} ${y+8}Q${x-4} ${y+14} ${x-14} ${y+4}Z" fill="#dfa45c" ${ln}/>`)},
 marguerita:{q:'#ffe07e',t:P.map(([x,y],i)=>i%2?`<path d="M${x-14} ${y}Q${x} ${y-16} ${x+15} ${y}Q${x} ${y+14} ${x-14} ${y}Z" fill="#3f9a32" ${ln}/>`:`<circle cx="${x}" cy="${y}" r="14" fill="#ee4a2f" ${ln}/><circle cx="${x}" cy="${y}" r="5" fill="#ffc0a3"/>`)},
 portuguesa:{q:'#ffd669',t:P.map(([x,y],i)=>i%3===0?`<circle cx="${x}" cy="${y}" r="14" fill="#fff" ${ln}/><circle cx="${x}" cy="${y}" r="6.5" fill="#ffb300"/>`:i%3===1?`<rect x="${x-12}" y="${y-10}" width="24" height="20" rx="4" fill="#f58f93" ${ln}/>`:`<circle cx="${x}" cy="${y}" r="9" fill="#40521b" ${ln}/><circle cx="${x}" cy="${y}" r="3" fill="#d9e6a0"/>`)},
 coracao:{q:'#ffd257',t:P.map(([x,y],i)=>`<path transform="translate(${x} ${y}) rotate(${i*47})" d="M-13-3Q-11-12-3-10Q8-12 12-2Q8 10-3 9Q-13 8-13-3Z" fill="#7c341e" ${ln}/>`)},
 chocolate:{q:'#5b2a17',t:P.map(([x,y],i)=>`<path transform="translate(${x} ${y}) rotate(${i*60})" d="M0 14Q-14 4-11-7Q0-14 11-7Q14 4 0 14Z" fill="#e8283c" ${ln}/>`)}
};
let nPz=0;
function pizza(a,b,cls=''){const id='pz'+(++nPz),meia=(s,c)=>`<g clip-path="url(#${id}${c})"><circle r="98" fill="${SAB[s].q}"/>${SAB[s].t.join('')}</g>`;
 return `<svg class="${cls}" viewBox="-126 -126 252 252" aria-hidden="true"><clipPath id="${id}a"><rect x="-130" y="-130" width="${b?130:260}" height="260"/></clipPath><clipPath id="${id}b"><rect x="0" y="-130" width="130" height="260"/></clipPath><circle r="120" fill="#d98a36" ${ln}/><circle r="103" fill="#c8321c" ${ln}/>${meia(a,'a')}${b?meia(b,'b'):''}<path d="M-120 0H120M-60-104L60 104M60-104L-60 104" stroke="${INK}" stroke-width="2.5" opacity=".55"/>${b?`<path d="M0-122V122" stroke="${INK}" stroke-width="7"/>`:''}</svg>`}

const caixa=(cor,rec)=>`<svg viewBox="0 0 300 250" aria-hidden="true">${rec}<path d="M52 120Q150 160 248 120L226 238H74Z" fill="${cor}" ${ln}/><path d="M104 150L110 232M150 156V234M196 150L190 232" stroke="#fff" stroke-width="14"/></svg>`;
const palitos=c=>rep(12,i=>`<rect x="${58+i*15.4}" y="${28+(i*37%44)}" width="17" height="130" rx="3" transform="rotate(${(i-5.5)*3} ${66+i*15.4} 150)" fill="${c}" ${ln}/>`);
const OUTROS={
 fritas:caixa('#d9220f',palitos('#ffcb3d')),
 fritastudo:caixa('#d9220f',palitos('#ffcb3d')+`<path d="M62 96Q70 60 110 78Q150 46 190 74Q232 62 240 100Q236 132 222 112Q214 150 200 116Q170 128 158 112Q150 150 138 114Q100 128 92 110Q82 136 74 112Q60 116 62 96Z" fill="#ff9315" ${ln}/><path d="M96 78l26 10M150 70l24 14M196 84l22 8M124 98l22 6" stroke="#c22a1c" stroke-width="11" stroke-linecap="round"/>`),
 polenta:caixa('#2f8a2b',palitos('#ffe27a')),
 minuta:`<svg viewBox="0 0 300 250" aria-hidden="true"><ellipse cx="150" cy="140" rx="138" ry="92" fill="#fff" ${ln}/><ellipse cx="150" cy="136" rx="112" ry="70" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".35"/><path d="M56 128Q60 82 108 84Q146 88 140 126Q130 158 92 156Q58 154 56 128Z" fill="#fffaf0" ${ln}/><path d="M78 110l8 4M100 100l8 4M94 130l8 4M116 120l8 4M80 134l6 2" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M132 150Q150 112 202 122Q250 132 238 164Q214 196 160 186Q128 176 132 150Z" fill="#7a3819" ${ln}/><path d="M156 150l40 24M178 140l40 24" stroke="#b7652f" stroke-width="6" stroke-linecap="round"/><path d="M152 92Q156 70 188 74Q236 72 238 100Q230 126 196 120Q152 120 152 92Z" fill="#fff" ${ln}/><circle cx="196" cy="97" r="14" fill="#ffb300" ${ln}/><path d="M84 176l36-14M80 188l44-8M96 200l36-10" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M84 176l36-14M80 188l44-8M96 200l36-10" stroke="#ffcb3d" stroke-width="8" stroke-linecap="round"/></svg>`,
 lata:`<svg viewBox="0 0 300 250" aria-hidden="true"><path d="M104 40L112 22H188L196 40V216L186 234H114L104 216Z" fill="#2f8a2b" ${ln}/><path d="M104 40H196M104 216H196" ${ln}/><path d="M104 150Q150 80 196 110V146Q150 120 104 186Z" fill="#fff"/><path d="M118 52V200" stroke="#8fd07f" stroke-width="7" stroke-linecap="round"/></svg>`,
 garrafa:`<svg viewBox="0 0 300 250" aria-hidden="true"><rect x="132" y="8" width="36" height="20" rx="4" fill="#ffc21a" ${ln}/><path d="M136 28H164V58Q196 76 196 112V228Q196 240 184 240H116Q104 240 104 228V112Q104 76 136 58Z" fill="#43210f" ${ln}/><rect x="104" y="124" width="92" height="62" fill="#ffc21a" ${ln}/><path d="M118 158q32-30 64 0" fill="none" stroke="#d9220f" stroke-width="11" stroke-linecap="round"/><path d="M118 104Q120 88 134 78" fill="none" stroke="#a4643c" stroke-width="7" stroke-linecap="round"/></svg>`,
 suco:`<svg viewBox="0 0 300 250" aria-hidden="true"><path d="M176 70L206 8" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M176 70L206 8" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M94 52H206L192 238H108Z" fill="#fff" ${ln}/><path d="M98 92Q124 80 150 92T202 92L191 236H109Z" fill="#ff9315" ${ln}/><circle cx="98" cy="62" r="32" fill="#ffb84a" ${ln}/><path d="M98 36V88M75 48L121 76M121 48L75 76" stroke="#fff" stroke-width="4"/><path d="M116 120L122 214" stroke="#ffd08a" stroke-width="7" stroke-linecap="round"/></svg>`
};
