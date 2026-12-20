/* ======================= MON COMPLEXE (bâtiments à construire) + MASCOTTE VIVANTE ======================= */
const CB=[
  {k:'tribune',ic:'🏟️',n:'Tribune',max:4,base:1,cost:[0,120,260,450,700],fx:l=>`${30+l*15} % de places remplies · +${3*(l-1)} 🪙 de billets à domicile`,d:'Plus de rangées et plus de supporters dans le stade 3D.'},
  {k:'buvette',ic:'🍟',n:'Buvette',max:3,base:0,cost:[80,180,350],fx:l=>`+${5*l} 🪙 à chaque match à domicile`,d:'Frites et chocolat chaud : ça rapporte !'},
  {k:'boutique',ic:'🛍️',n:'Boutique du club',max:3,base:0,cost:[90,200,380],fx:l=>`+${2*l} 🪙 à chaque match`,d:'Écharpes et maillots : plus de drapeaux dans les tribunes.'},
  {k:'clubhouse',ic:'🏠',n:'Club-house',max:3,base:1,cost:[0,150,320,520],fx:l=>`+${10*(l-1)} % de pièces gagnées en match`,d:'Un club-house plus grand, avec étage et drapeau, derrière le but.'},
  {k:'lights',ic:'💡',n:'Projecteurs',max:3,base:1,cost:[0,140,300],fx:l=>l>=2?'Matchs du soir débloqués'+(l>=3?' · 8 pylônes':''):'Éclairage de base',d:'Joue tes matchs sous les projecteurs, de nuit.'}];
function clubS(){if(!S.club||typeof S.club!=='object')S.club={lv:{},night:false};const C=S.club;C.lv=C.lv||{};CB.forEach(b=>{if(C.lv[b.k]==null)C.lv[b.k]=b.base});return C}
const clubLvl=k=>{try{return clubS().lv[k]||0}catch(e){return 0}};
function cbCost(b){const l=clubLvl(b.k);return l>=b.max?null:b.cost[l]}
function clubUp(k){const b=CB.find(x=>x.k===k),cost=b&&cbCost(b);if(cost==null)return;if((S.coins||0)<cost){toast(`Il te manque ${cost-(S.coins||0)} 🪙`);return}
  S.coins-=cost;clubS().lv[k]++;save();SND.fanfare&&SND.fanfare();try{confettiBurst()}catch(e){}toast(`🏗️ ${b.n} niveau ${clubLvl(k)} construit !`);if(CB.every(x=>clubLvl(x.k)>=x.max))unlock('batisseur');openComplex(k)}
/* plan du complexe en SVG */
function complexSVG(sel){const L=k=>clubLvl(k),club=S.teams[0].color,ms=mascS(),hl=k=>sel===k?'stroke="#FFC928" stroke-width="3"':'';
  const tr=L('tribune'),rows=3+tr*2;let stand='';for(let r=0;r<rows;r++){const y=70-r*7;stand+=`<rect x="40" y="${y}" width="280" height="7" fill="${r%2?'#5b6676':'#475262'}"/>`;
    for(let i=0;i<28;i++){if(((i*7+r*13)%10)<(10-(3+tr*1.5)))continue;stand+=`<circle cx="${46+i*10}" cy="${y+3.5}" r="2.4" fill="${i%5===0?'#ddd':i%2?club:'hsl('+(i*47%360)+',50%,60%)'}"/>`}}
  const ch=L('clubhouse'),bu=L('buvette'),bo=L('boutique'),li=L('lights');
  const tower=(x,y)=>`<g><rect x="${x-1.5}" y="${y-30-li*6}" width="3" height="${30+li*6}" fill="#8f99a6"/><rect x="${x-7}" y="${y-36-li*6}" width="14" height="7" rx="2" fill="${li>=2?'#FFF4B8':'#dfe6ee'}"/>${li>=2?`<circle cx="${x}" cy="${y-33-li*6}" r="14" fill="#FFF4B8" opacity=".25"/>`:''}</g>`;
  const towers=[[22,108],[338,108],[22,300],[338,300]].concat(li>=3?[[180,96],[180,318]]:[]).map(p=>tower(...p)).join('');
  const plot=(x,y,w,h,lab)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#8bbf6a" stroke="#6a9a4d" stroke-dasharray="4 3"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="16">➕</text><text x="${x+w/2}" y="${y+h+12}" text-anchor="middle" font-size="9" fill="#24401a" font-weight="700">${lab}</text>`;
  return `<svg class="cbsvg" viewBox="0 0 360 400" role="img" aria-label="Plan du complexe">
   <rect width="360" height="400" fill="#7cb85a"/><path d="M0 360 H360" stroke="#b9a98a" stroke-width="40"/>
   <g data-act="cbsel" data-v="tribune" class="cbg" ${hl('tribune')}><rect x="36" y="${70-rows*7+2}" width="288" height="${rows*7+6}" fill="none" ${hl('tribune')}/>${stand}<rect x="36" y="${70-rows*7-2}" width="288" height="5" fill="#e9edf2"/></g>
   <rect x="40" y="110" width="280" height="190" rx="4" fill="#1D5FAA" stroke="#fff" stroke-width="2"/><path d="M180 110 V300" stroke="#fff" stroke-width="1.5"/><path d="M40 160 A45 45 0 0 1 40 250 M320 160 A45 45 0 0 0 320 250" fill="none" stroke="#fff" stroke-width="1.5"/>
   <g data-act="cbsel" data-v="lights" class="cbg">${towers}</g>
   <g data-act="cbsel" data-v="clubhouse" class="cbg"><rect x="2" y="${190-ch*8}" width="30" height="${40+ch*16}" rx="3" fill="#d9c9a8" ${hl('clubhouse')}/><rect x="0" y="${186-ch*8}" width="34" height="6" fill="#8a3b2a"/>${ch>=2?`<rect x="6" y="${196-ch*8}" width="22" height="6" fill="#9fd3ff"/>`:''}<rect x="6" y="${214}" width="22" height="6" fill="#9fd3ff"/>${ch>=3?`<path d="M17 ${186-ch*8} V${166-ch*8}" stroke="#555" stroke-width="1.5"/><path d="M17 ${166-ch*8} h14 l-4 5 l4 5 h-14z" fill="${club}"/>`:''}</g>
   <g data-act="cbsel" data-v="buvette" class="cbg">${bu?`<rect x="60" y="322" width="54" height="28" rx="4" fill="#F2A541" ${hl('buvette')}/><path d="M56 324 l31 -16 l31 16z" fill="#E0182D"/><text x="87" y="341" text-anchor="middle" font-size="13">🍟${bu>=2?'☕':''}${bu>=3?'🌭':''}</text>`:plot(60,318,54,30,'Buvette')}</g>
   <g data-act="cbsel" data-v="boutique" class="cbg">${bo?`<rect x="246" y="322" width="54" height="28" rx="4" fill="${club}" ${hl('boutique')}/><path d="M242 324 l31 -16 l31 16z" fill="#2B3A4F"/><text x="273" y="341" text-anchor="middle" font-size="13">🧣${bo>=2?'👕':''}${bo>=3?'🧢':''}</text>`:plot(246,318,54,30,'Boutique')}</g>
   <g data-act="mascopen" class="cbg"><rect x="158" y="318" width="44" height="34" rx="6" fill="#b5835a"/><path d="M154 320 l26 -14 l26 14z" fill="#6b4a2e"/><text x="180" y="346" text-anchor="middle" font-size="${16+ms.lvl*3}">${ms.sp?mascEmoji():'❔'}</text></g>
  </svg>`}
function openComplex(sel){const m=$('#modal');m.hidden=false;sel=sel||'tribune';const b=CB.find(x=>x.k===sel)||CB[0],l=clubLvl(b.k),cost=cbCost(b),C=clubS();
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Mon complexe"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <h2>🏗️ Mon complexe</h2><p class="hint" style="margin:0 0 6px">Touche un bâtiment pour le construire ou l’agrandir. Tu as <b>${S.coins||0} 🪙</b>.</p>${complexSVG(sel)}
   <div class="cbpan"><div class="cbh"><span class="cbic">${b.ic}</span><div><b>${b.n}</b> · niveau ${l}/${b.max}<small>${esc(b.d)}</small></div></div>
    <p>Effet actuel : <b>${l?esc(b.fx(l)):'pas encore construit'}</b>${l<b.max?`<br>Niveau ${l+1} : ${esc(b.fx(l+1))}`:''}</p>
    ${cost!=null?`<button class="btn go" data-act="cbup" data-v="${b.k}" ${S.coins<cost?'aria-disabled="true"':''}>🏗️ ${l?'Agrandir':'Construire'} · ${cost} 🪙</button>`:'<p class="hint">✅ Niveau maximum !</p>'}
    ${b.k==='lights'&&l>=2?`<div class="seg sm" style="margin-top:8px"><button data-act="cbnight" data-v="0" aria-pressed="${!C.night}">☀️ Matchs de jour</button><button data-act="cbnight" data-v="1" aria-pressed="${!!C.night}">🌙 Matchs du soir</button></div>`:''}</div>
   <div class="cbchips">${CB.map(x=>`<button class="btn sm${x.k===sel?' go':''}" data-act="cbsel" data-v="${x.k}">${x.ic} ${clubLvl(x.k)}/${x.max}</button>`).join('')}<button class="btn sm" data-act="mascopen">🐾 Mascotte</button></div></div>`}
/* revenus des bâtiments, ajoutés aux pièces d'après-match */
const _coinsAfterC=coinsAfter;coinsAfter=function(M,won){const c=_coinsAfterC(M,won);let b=0;try{const home=M.home!==false;
    if(home)b+=5*clubLvl('buvette')+3*Math.max(0,clubLvl('tribune')-1);b+=2*clubLvl('boutique');b+=Math.round(c*.1*Math.max(0,clubLvl('clubhouse')-1));if(b)S.coins=(S.coins||0)+b;
    mascAfterMatch(M,won)}catch(e){}return c+b};

/* ---------- mascotte vivante ---------- */
const MASC_SP={chien:['🐶','Pixel'],ours:['🐻','Nounours'],renard:['🦊','Roxy'],hibou:['🦉','Hulul'],pingouin:['🐧','Glagla'],dragon:['🐲','Flammèche'],lion:['🦁','Rugi'],panda:['🐼','Bambou']};
const MASC_LV=[[0,'Bébé'],[15,'Junior'],[45,'Champion'],[100,'Légende']];
function mascS(){if(!S.masc||typeof S.masc!=='object'){S.masc={sp:null,name:'',xp:0,lvl:0,day:{}};try{const v=S.vest&&S.vest.mascot;if(v&&v!=='none'&&MASC_SP[v])S.masc.sp=v,S.masc.name=MASC_SP[v][1]}catch(e){}}
  const m=S.masc;m.day=m.day||{};m.lvl=MASC_LV.reduce((a,[x],i)=>m.xp>=x?i:a,0);return m}
const mascEmoji=()=>{const m=mascS();return m.sp?MASC_SP[m.sp][0]:'🥚'};
function mascXP(n,why){const m=mascS();if(!m.sp)return;const l0=m.lvl;m.xp+=n;mascS();if(m.lvl>l0){setTimeout(()=>{toast(`🎉 ${m.name} grandit : ${MASC_LV[m.lvl][1]} !`);try{confettiBurst()}catch(e){}},1600);if(m.lvl>=3)unlock('mascotte')}}
function mascAfterMatch(M,won){const m=mascS();if(!m.sp)return;mascXP((won?3:M.us===M.them?2:1)+Math.min(3,M.us||0))}
function mascFig(size,anim){const m=mascS(),l=m.lvl;return `<span class="mascf${anim?' '+anim:''}" style="font-size:${size*(1+l*.15)}px"><span class="me">${mascEmoji()}</span>${l>=1?'<span class="ma sc">🧣</span>':''}${l===2?'<span class="ma hat">🧢</span>':''}${l>=3?'<span class="ma hat">👑</span><span class="ma sp">✨</span>':''}</span>`}
const today=()=>new Date().toISOString().slice(0,10);
function openMascot(anim){const m=$('#modal'),M0=mascS();m.hidden=false;
  if(!M0.sp){m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Choisis ta mascotte"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>🥚 Adopte ta mascotte</h2><p>Elle grandit avec tes matchs, fête tes buts et porte les couleurs du club. Choisis-la (c’est gratuit) :</p>
    <div class="mascpick">${Object.entries(MASC_SP).map(([k,[e,n]])=>`<button class="btn" data-act="mascadopt" data-v="${k}"><span style="font-size:36px">${e}</span><small>${n}</small></button>`).join('')}</div></div>`;return}
  const nx=MASC_LV[M0.lvl+1],d=M0.day[today()]||{};
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Ma mascotte"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <h2>🐾 ${esc(M0.name)}</h2><div class="mascstage" style="--club:${S.teams[0].color}">${mascFig(70,anim)}${anim==='hug'?'<span class="hearts">💖💖💖</span>':''}</div>
   <p style="text-align:center"><b>${MASC_LV[M0.lvl][1]}</b> · ${M0.xp} XP${nx?` · encore ${nx[0]-M0.xp} XP pour devenir <b>${nx[1]}</b>`:' · niveau maximum !'}</p>
   <div class="fpbar"><i style="width:${nx?Math.round((M0.xp-MASC_LV[M0.lvl][0])/(nx[0]-MASC_LV[M0.lvl][0])*100):100}%;background:${S.teams[0].color}"></i><b>${MASC_LV[M0.lvl][1]}</b></div>
   <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn" data-act="maschug">🤗 Câlin${d.hug?' ✓':''}</button><button class="btn" data-act="mascfeed">🍎 Goûter · 10 🪙${d.feed?' ✓':''}</button><button class="btn" data-act="mascdance">💃 Danse !</button></div>
   <p class="hint">Chaque match la fait grandir (victoire +3, nul +2, défaite +1, +1 par but). Un câlin et un goûter par jour donnent un bonus. Au niveau Junior elle reçoit l’écharpe du club, Champion la casquette, Légende la couronne. Elle fête chacun de tes buts en match !</p>
   <label class="mascname">Son nom : <input id="mascnm" maxlength="14" value="${esc(M0.name)}"><button class="btn sm" data-act="mascname">OK</button></label></div>`}
function mascAct(a,v){const m=mascS(),d=m.day[today()]=m.day[today()]||{};const ks=Object.keys(m.day);if(ks.length>10)delete m.day[ks[0]];
  if(a==='adopt'){m.sp=v;m.name=MASC_SP[v][1];m.xp=0;try{vestS();S.vest.mascot=VEST.mascot.some(z=>z[0]===v)?v:S.vest.mascot}catch(e){}save();return openMascot('dance')}
  if(a==='hug'){if(!d.hug){d.hug=1;mascXP(1)}SND.ding&&SND.ding();save();return openMascot('hug')}
  if(a==='feed'){if(d.feed){toast(`${m.name} a déjà eu son goûter aujourd’hui 😋`);return}if((S.coins||0)<10){toast('Il te manque des pièces 🪙');return}S.coins-=10;d.feed=1;mascXP(3);save();return openMascot('eat')}
  if(a==='dance'){SND.fanfare&&SND.fanfare();return openMascot('dance')}
  if(a==='name'){const i=$('#mascnm');const n=(i&&i.value||'').trim().slice(0,14);if(n){m.name=n;save();toast('✅ Nom enregistré : '+n)}return openMascot()}}
/* la mascotte fête les buts en match (médaillon) */
const MASC={sc:null,until:0};
function mascGoalDraw(c,W,H,t,M){if(!M||M.fast)return;const m=mascS();if(!m.sp)return;if(MASC.m!==M){MASC.m=M;MASC.sc=M.us;MASC.until=0}
  if(M.us>MASC.sc){MASC.until=performance.now()+2800}MASC.sc=M.us;const now=performance.now();if(now>MASC.until)return;
  const e=1-(MASC.until-now)/2800,k=Math.min(1,e*6,(1-e)*7),sz=Math.min(64,H*.16)*(1+m.lvl*.12),x=W-sz*1.1,y=H*.62+(1-k)*sz*2,j=Math.abs(Math.sin(t/120))*sz*.35;
  c.save();c.globalAlpha=Math.max(0,k);c.fillStyle='rgba(15,36,64,.55)';c.beginPath();c.roundRect(x-sz*.85,y-sz*1.45,sz*1.7,sz*1.9,14);c.fill();
  c.translate(x,y-j);c.rotate(Math.sin(t/90)*.35);c.font=`${sz}px sans-serif`;c.textAlign='center';c.textBaseline='bottom';c.fillText(mascEmoji(),0,0);
  if(m.lvl>=1){c.font=`${sz*.45}px sans-serif`;c.fillText('🧣',0,sz*.05)}if(m.lvl===2){c.font=`${sz*.45}px sans-serif`;c.fillText('🧢',0,-sz*.72)}if(m.lvl>=3){c.font=`${sz*.5}px sans-serif`;c.fillText('👑',0,-sz*.75)}
  c.restore();c.save();c.globalAlpha=Math.max(0,k);c.font=`900 ${Math.round(sz*.22)}px "Baloo 2",sans-serif`;c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=3;const tx=`${m.name} danse !`;c.strokeText(tx,x,y+sz*.35);c.fillText(tx,x,y+sz*.35);c.restore()}
const _tfDrawM=tfDraw;tfDraw=function(c,W,H,t,M){_tfDrawM(c,W,H,t,M);try{mascGoalDraw(c,W,H,t,M)}catch(e){}};

FEAT.push({k:'complexe',h:'club',ic:'🏗️',n:'Mon complexe',d:'Construis tribune, buvette, boutique, club-house et projecteurs.',at:0,act:'complexe',badge:()=>{const n=CB.reduce((a,b)=>a+clubLvl(b.k),0);return n+' 🏗️'}},
  {k:'mascotte',h:'club',ic:'🐾',n:'Ma mascotte',d:'Elle grandit avec tes matchs et fête tes buts.',at:0,act:'mascopen',badge:()=>{const m=mascS();return m.sp?MASC_LV[m.lvl][1]:'à adopter'}});
BADGES.push(['batisseur','🏗️','Bâtisseur','Construire tout le complexe au maximum'],['mascotte','👑','Mascotte légendaire','Faire grandir sa mascotte jusqu’au niveau Légende']);
