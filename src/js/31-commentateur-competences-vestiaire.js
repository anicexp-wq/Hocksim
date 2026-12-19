/* ======================= v84 : commentateur en direct · arbre de compétences · vestiaire ======================= */
/* ---------- 4. commentateur vocal en direct ---------- */
const COM={t:0,quiet:0,recent:[]};
/* niveau : 0 coupé · 1 discret (défaut) · 2 normal · 3 bavard */
function comLvl(){if(!S||S.comLive===false)return 0;return S.comLvl??1}
function comOn(){return comLvl()>0}
const COMP={gap:[1e9,9000,5500,3200],hero:[0,.3,.55,.85],minor:[0,0,.12,.3],fill:[1e9,60000,38000,22000]};
function comSay(txt,gap,prio=false){if(!comOn()||!txt||!SND.say)return false;const M=ui.match;if(!M||M.fast)return false;const n=performance.now(),g=gap??COMP.gap[comLvl()];if(!prio&&n-COM.t<g)return false;
  const clean=String(txt).replace(/[\u{1F300}-\u{1FAFF}☀-➿⭐©]/gu,'').replace(/\s+/g,' ').trim();if(!clean||COM.recent.includes(clean))return false;
  COM.recent.push(clean);if(COM.recent.length>10)COM.recent.shift();COM.t=n;SND.say(clean,prio);return true}
function comPick(arr){const fresh=arr.filter(x=>!COM.recent.some(r=>r.startsWith(x.slice(0,12))));return pick(fresh.length?fresh:arr)}
function comTone(M){const d=M.us-M.them;return d>=2?'lead':d<=-2?'trail':d===0?'tie':d>0?'up':'down'}
const COMB={
  feint:['Quelle feinte de {h} !','{h} efface son vis-à-vis !','Oh, le joli crochet de {h} !','{h} le laisse sur place !','Petit pont… non, grosse feinte de {h} !','{h} passe comme une flèche !','Magnifique dribble de {h} !','Le défenseur est parti dans le mauvais sens !'],
  push:['{h} pousse la balle et s’envole !','{h} accélère, personne ne suit !','Quelle pointe de vitesse pour {h} !','{h} part dans l’espace !','Ça file sur l’aile !'],
  tackle:['Tacle propre de {h} !','{h} récupère le ballon !','Bien vu {h}, balle récupérée !','Intervention parfaite de {h} !','{h} ne laisse rien passer !','Quel retour défensif de {h} !'],
  icp:['{h} lit le jeu et intercepte !','Interception de {h} !','{h} avait tout compris !','Passe coupée par {h} !'],
  pass:['Superbe passe de {h} !','{h} trouve son coéquipier !','Belle vision de {h} !','Une passe millimétrée !','{h} distribue le jeu !'],
  shot:['{h} arme sa frappe…','{h} tente sa chance !','{h} déclenche !','Tir de {h} !'],
  perfect:['Frappe parfaite de {h} !','Quelle puissance !','Un boulet de canon !','Celle-là, elle est partie fort !'],
  duel:['Duel !','Face à face…','Un contre un !'],
  lost:['Ballon perdu…','Pas cette fois !','Le défenseur a bien lu.'],
  spec:['Attention, coup spécial !','Le coup spécial de {h} !']};
const COMF={lead:['{me} déroule son jeu.','{me} maîtrise ce match.','Belle domination de {me}.','{me} fait tourner le ballon.'],trail:['{me} doit réagir.','Allez {me}, on y croit !','Il faut accélérer pour {me}.','Le public pousse derrière {me} !'],
  tie:['Le match est très serré.','Tout reste possible.','Personne ne lâche rien.','Quel suspense !'],up:['{me} mène, mais rien n’est fait.','Il faut tenir ce score.','{me} garde la tête devant.'],down:['{me} est mené, mais ça peut revenir.','Encore un effort pour {me} !','Rien n’est perdu !']};
const COMFUN={lead:['Même la mascotte applaudit !','On commande déjà les frites pour fêter ça ?','Le coach adverse cherche ses lunettes…'],trail:['Le coach se gratte la tête…','Même les pigeons retiennent leur souffle !','Quelqu’un a vu le ballon ?'],tie:['Suspense insoutenable, j’en mange mon micro !'],up:['Les supporters chantent faux mais fort !'],down:['Allez, on se réveille !','Un petit chocolat chaud et ça repart !']};
function comHero(M,k){const L=comLvl();if(!L||M.fast)return;const H=heroP(),b=COMB[k];if(!b)return;const big=k==='perfect'||k==='spec';if(!big&&R()>COMP.hero[L])return;comSay(comPick(b).replace('{h}',H?first(H):'notre joueur').replace(/\b(de|que) ([AEIOUYÉÈÊÂÎaeiouyéè])/g,(m0,w,c)=>(w==='de'?'d’':'qu’')+c),big?COMP.gap[L]*.5:undefined)}
function comMinor(M,t){const L=comLvl();if(!L||M.fast||!t)return;if(!/frappe|tir|arr[eê]t|intercepte|corner|carton|poteau|côté/i.test(t))return;if(R()>COMP.minor[L])return;comSay(t)}
function comFiller(M){const L=comLvl();if(!L||M.fast)return;const n=performance.now();if(n-COM.t<COMP.fill[L])return;const me=S.teams[0].name,tn=comTone(M),left=MATCH_MIN-M.min;
  let t=left===5?`Plus que cinq minutes ! ${M.us} à ${M.them}.`:left===10&&L>1?'Dix minutes à jouer.':comPick((S.funny&&R()<.4?COMFUN:COMF)[tn]).replace('{me}',me);comSay(t,0)}
/* ---------- 6. arbre de compétences du joueur ⭐ ---------- */
const SKB={drib:['⚔️','Dribbleur','Feintes plus sûres et « pousse et file » plus difficile à couper.'],but:['🥅','Buteur','Zone verte du tir plus large et frappes plus puissantes.'],mur:['🛡️','Mur','Tacles plus réussis, même d’un peu plus loin.'],men:['🤝','Meneur','Passes plus précises, moins souvent interceptées.']};
const SKMAX=5;
function skL(k){return Math.min(SKMAX,((S&&S.sk)||{})[k]||0)}
function skSpent(){const s=(S&&S.sk)||{};return Object.keys(SKB).reduce((a,k)=>a+(s[k]||0),0)}
function skAvail(){const H=heroP();if(!H||!S.heroMode)return 0;return Math.max(0,lvlOf(H)-1-skSpent())}
function openSkills(){const H=heroP();if(!H)return;const m=$('#modal');m.hidden=false;const av=skAvail();
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Compétences"><div class="row" style="justify-content:space-between;flex:none"><h2>🌳 Compétences de ${esc(first(H))}</h2><button class="btn sm" data-act="closeinfo">Fermer</button></div>
   <p class="hint" style="margin:4px 0 10px">Niveau ${lvlOf(H)} · ${av?`<b class="skav">${av} point${av>1?'s':''} à placer !</b>`:'Gagne des niveaux en match pour obtenir des points.'} Chaque niveau du joueur ⭐ donne 1 point.</p>
   <div class="skgrid">${Object.entries(SKB).map(([k,[ic,n,d]])=>{const l=skL(k);return `<div class="skc"><div class="skh"><span class="ski">${ic}</span><b>${n}</b></div><p>${d}</p>
     <div class="skp">${Array.from({length:SKMAX},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div><small>${skEff(k,l)}</small>
     <button class="btn ${av&&l<SKMAX?'go':''} sm" data-act="skup" data-v="${k}" ${av&&l<SKMAX?'':'disabled'}>${l>=SKMAX?'MAX':'＋ Améliorer'}</button></div>`}).join('')}</div>
   <p class="hint">Les bonus s’appliquent quand tu joues ton joueur ⭐ en direct (mode pilote ou manette).</p>${skSpent()?'<button class="btn sm" data-act="skreset" style="margin-top:6px">↺ Replacer mes points</button>':''}</div>`}
function skEff(k,l){if(!l)return 'Pas encore de bonus';return {drib:`+${l*3} % de réussite des feintes · « pousse et file » coupé ${l*10} % moins souvent`,but:`Zone verte +${l*5} % · frappes +${l*3} %`,mur:`+${l*3} % de réussite des tacles · portée +${(l*.15).toFixed(2)} m`,men:`Passes interceptées ${l*10} % moins souvent`}[k]}
/* ---------- 8. vestiaire personnalisable ---------- */
const VEST={
  wall:[['bleu','#2c5d8f',0,'Bleu nuit'],['vert','#2f7d5a',30,'Vert gazon'],['orange','#d9773a',30,'Orange'],['violet','#6a4c9c',30,'Violet'],['club','club',40,'Couleur du club'],['bois','#8a5a36',50,'Bois']],
  poster:[['star','⭐',0,'Mon joueur ⭐'],['crosses','🏑',30,'Crosses croisées'],['dragon','🐉',40,'Dragon'],['lion','🦁',40,'Lion'],['eclair','⚡',30,'Éclair'],['fusee','🚀',40,'Fusée'],['arc','🌈',30,'Arc-en-ciel'],['coupe','🏆',50,'La Coupe'],['champion','🏅',99999,'Champion de la semaine']],
  mascot:[['none','',0,'Aucune'],['chien','🐶',80,'Chien'],['ours','🐻',80,'Ours'],['renard','🦊',80,'Renard'],['hibou','🦉',80,'Hibou'],['pingouin','🐧',80,'Pingouin'],['dragon','🐲',120,'Petit dragon']],
  deco:[['guirlande','💡',60,'Guirlande lumineuse'],['tapis','🟥',50,'Tapis du club'],['ballons','⚪',40,'Panier de balles'],['plante','🪴',30,'Plante'],['radio','📻',40,'Radio']]};
function vestS(){S.vest=S.vest||{wall:'bleu',posters:['star',null,null],mascot:'none',deco:[]};S.vestOwn=S.vestOwn||{wall:['bleu'],poster:['star'],mascot:['none'],deco:[]};return S.vest}
function vestOwned(cat,k){const o=S.vestOwn[cat]||[];return o.includes(k)||VEST[cat].find(x=>x[0]===k)?.[2]===0}
function vestSVG(){const V=vestS(),H=heroP(),club=S.teams[0].color,wall=(VEST.wall.find(x=>x[0]===V.wall)||VEST.wall[0])[1],wc=wall==='club'?club:wall,dk=shade(wc,.7);
  const nTro=(S.palmares||[]).filter(p=>p.rank===1||p.cup==='win').length,nBadge=Object.keys(S.badges||{}).length;
  const poster=(k,x)=>{if(!k)return `<rect x="${x}" y="22" width="52" height="64" rx="4" fill="none" stroke="rgba(255,255,255,.35)" stroke-dasharray="4 4"/><text x="${x+26}" y="58" text-anchor="middle" font-size="10" fill="rgba(255,255,255,.6)">+ poster</text>`;
    const it=VEST.poster.find(z=>z[0]===k);const inner=k==='star'&&H?`<image href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(capPortrait({...figOf(H),gk:false}))}" x="${x+4}" y="26" width="44" height="50"/>`:`<text x="${x+26}" y="62" text-anchor="middle" font-size="30">${it[1]}</text>`;
    return `<g><rect x="${x}" y="22" width="52" height="64" rx="4" fill="#fff8e8" stroke="#1d1d24" stroke-width="2.5" transform="rotate(${(x%7)-3} ${x+26} 54)"/><g transform="rotate(${(x%7)-3} ${x+26} 54)">${inner}<text x="${x+26}" y="82" text-anchor="middle" font-size="7" font-weight="800" fill="#1d1d24">${esc(it[3].toUpperCase())}</text></g><circle cx="${x+26}" cy="24" r="2.5" fill="#e53935"/></g>`};
  const lockers=[0,1,2,3,4].map(i=>{const x=36+i*58,me=i===2;return `<g><rect x="${x}" y="104" width="50" height="96" rx="4" fill="${me?club:'#9aa7b6'}" stroke="#1d1d24" stroke-width="2.5"/><path d="M${x+8} 114 h34 M${x+8} 120 h34 M${x+8} 126 h34" stroke="rgba(0,0,0,.25)" stroke-width="2"/>${me&&H?`<image href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(capPortrait({...figOf(H),gk:false}))}" x="${x+7}" y="132" width="36" height="40"/><text x="${x+25}" y="190" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" stroke="#1d1d24" stroke-width="2" paint-order="stroke">${H.num}</text>`:`<circle cx="${x+40}" cy="160" r="2.6" fill="#1d1d24"/>`}</g>`}).join('');
  const tro=Array.from({length:Math.min(6,nTro)},(_,i)=>`<text x="${236+i*20}" y="98" font-size="17">🏆</text>`).join('')||`<text x="300" y="96" text-anchor="middle" font-size="9" fill="rgba(255,255,255,.7)">Tes trophées iront ici</text>`;
  const mas=VEST.mascot.find(z=>z[0]===V.mascot),dec=V.deco||[];
  return `<svg class="vestsvg" viewBox="0 0 360 260" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="260" fill="${wc}"/><rect y="0" width="360" height="8" fill="${dk}"/>
   ${dec.includes('guirlande')?`<path d="M0 12 Q45 30 90 12 T180 12 T270 12 T360 12" stroke="#333" stroke-width="1.5" fill="none"/>${Array.from({length:12},(_,i)=>`<circle cx="${15+i*30}" cy="${16+(i%2)*5}" r="4" fill="${['#FFD21F','#ff5aa5','#39d0ff','#7CFF6B'][i%4]}"/>`).join('')}`:''}
   ${poster(V.posters[0],22)}${poster(V.posters[1],86)}${poster(V.posters[2],150)}
   <rect x="226" y="98" width="128" height="6" rx="2" fill="#6b4a2e"/>${tro}<text x="290" y="118" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${nBadge} badge${nBadge>1?'s':''}</text>
   <rect y="200" width="360" height="60" fill="${shade(wc,.55)}"/>${dec.includes('tapis')?`<ellipse cx="180" cy="236" rx="120" ry="16" fill="${club}" stroke="#1d1d24" stroke-width="2"/>`:''}
   ${lockers}<rect x="40" y="206" width="280" height="12" rx="4" fill="#a8743f" stroke="#1d1d24" stroke-width="2.5"/><path d="M60 218 v18 M300 218 v18" stroke="#1d1d24" stroke-width="4"/>
   ${dec.includes('ballons')?`<g><rect x="318" y="214" width="30" height="26" rx="4" fill="#555" stroke="#1d1d24" stroke-width="2"/>${[[324,214],[333,212],[342,214],[328,208],[338,207]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#1d1d24"/>`).join('')}</g>`:''}
   ${dec.includes('plante')?'<text x="6" y="244" font-size="30">🪴</text>':''}${dec.includes('radio')?'<text x="244" y="204" font-size="18">📻</text>':''}
   ${mas&&mas[1]?`<text class="vmas" x="150" y="210" font-size="34">${mas[1]}</text>`:''}</svg>`}
function openVest(tab){vestS();const m=$('#modal');m.hidden=false;const V=S.vest,cat=tab||ui.vTab||'poster';ui.vTab=cat;
  const items=VEST[cat].map(([k,ic,price,n])=>{const own=vestOwned(cat,k),on=cat==='poster'?V.posters.includes(k):cat==='deco'?(V.deco||[]).includes(k):V[cat]===k;
    const sw=cat==='wall'?`<span class="vsw" style="background:${ic==='club'?S.teams[0].color:ic}"></span>`:`<span class="vic">${ic||'∅'}</span>`;
    return `<button class="vit${on?' on':''}" data-act="vbuy" data-c="${cat}" data-v="${k}">${sw}<b>${esc(n)}</b><small>${own?(on?'✔ installé':'Installer'):price>=99999?'🔒 5 défis du jour':`${price} 🪙`}</small></button>`}).join('');
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Vestiaire"><div class="row" style="justify-content:space-between;flex:none"><h2>🏠 Mon vestiaire</h2><span class="hint" style="margin:0">${S.coins||0} 🪙</span><button class="btn sm" data-act="closeinfo">Fermer</button></div>
   <div class="vestwrap">${vestSVG()}</div>
   <div class="seg sm" style="margin:8px 0">${[['poster','🖼️ Posters'],['mascot','🐾 Mascotte'],['wall','🎨 Murs'],['deco','✨ Déco']].map(([k,l])=>`<button data-act="vtab" data-v="${k}" aria-pressed="${cat===k}">${l}</button>`).join('')}</div>
   ${cat==='poster'?'<p class="hint" style="margin:0 0 6px">Jusqu’à 3 posters : touche un poster installé pour le retirer.</p>':''}
   <div class="vgrid">${items}</div></div>`}
function vestBuy(cat,k){const V=vestS(),it=VEST[cat].find(x=>x[0]===k);if(!it)return;
  if(!vestOwned(cat,k)){if(it[2]>=99999){toast('🔒 Réussis 5 défis du jour dans la semaine pour ce poster !');return}if((S.coins||0)<it[2]){toast('Pas assez de pièces 🪙 : gagne des matchs et des défis !');return}S.coins-=it[2];S.vestOwn[cat]=(S.vestOwn[cat]||[]).concat([k]);SND.ding();toast(`🛍️ ${it[3]} acheté !`)}
  if(cat==='poster'){const i=V.posters.indexOf(k);if(i>=0)V.posters[i]=null;else{const e=V.posters.indexOf(null);if(e>=0)V.posters[e]=k;else{V.posters.shift();V.posters.push(k)}}}
  else if(cat==='deco'){V.deco=V.deco||[];V.deco=V.deco.includes(k)?V.deco.filter(x=>x!==k):V.deco.concat([k])}
  else V[cat]=k;save();openVest(cat)}

