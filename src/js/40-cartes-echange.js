/* ======================= CARTES : échange 3 doubles → 1 carte plus rare · nouvelles super cartes MYTHIQUES ======================= */
RAR.m=['Mythique','#ff3dbb'];
const RORD=['c','r','e','l','m'];
const MYTH=[['MH','Ultime','⭐','Ta carte ultime, en version holographique.'],['MR','Rival Ultime','😤','Ton plus grand rival, en version holographique.'],
  ['M3','Le Phénix de Feu','🔥','Il renaît de ses cendres à chaque défaite.'],['M4','Le Roi du Gazon','👑','Personne ne connaît mieux le terrain que lui.'],
  ['M5','Comète Arc-en-ciel','🌈','Sa frappe laisse une traînée de toutes les couleurs.'],['M6','Le Gardien de l’Univers','🌌','Il arrête même les étoiles filantes.'],
  ['M7','La Crosse d’Or','🏑','Forgée pour le plus grand joueur de tous les temps.'],['M8','Le Lion de Belgique','🦁','Le rugissement qui fait trembler les filets.']];
const _collPool0=collPool;
collPool=function(){return _collPool0().concat(MYTH.map(m=>({k:m[0],r:'m',t:'mythe'})))};
const _collCard0=collCard;
collCard=function(x,big){if(x.r!=='m')return _collCard0(x,big);const has=collHas(x.k),n=(S.coll||{})[x.k]||0,m=MYTH.find(z=>z[0]===x.k),H=heroP&&heroP();let art=`<span class="cc-emo">${m[2]}</span>`,nm=m[1],sub=m[3];
  if(x.k==='MH'&&H){art=capPortrait({...figOf(H),gk:false});nm=first(H)+' Ultime'}
  if(x.k==='MR'){const R0=typeof carRival==='function'&&S.car?carRival():null,id=R0?R0.club:(S.story&&S.story.rival);if(id!=null&&S.teams[id]){const t=team(id),c=capOf(id);art=capPortrait({color:t.color,num:c.num,seed:c.seed,look:c.look});nm=c.name+' Ultime'}}
  return has||big?`<div class="ccl myth" style="--rc:${RAR.m[1]}"><div class="cc-art">${art}</div><b>${esc(nm)}</b><small>${esc(sub)}</small><span class="cc-r">✨ ${RAR.m[0]}${n>1?` · ×${n}`:''}</span></div>`
    :`<div class="ccl lock myth" style="--rc:${RAR.m[1]}"><div class="cc-art"><span class="cc-emo">❓</span></div><b>???</b><small>✨ ${RAR.m[0]} · seulement par échange</small></div>`};
function collDbl(r){const P=collPool(),rk=new Set(P.filter(x=>x.r===r).map(x=>x.k));return Object.entries(S.coll||{}).filter(([k])=>rk.has(k)).reduce((a,[,n])=>a+Math.max(0,n-1),0)}
function tradeHTML(){const rows=RORD.slice(0,4).map((r,i)=>{const n=collDbl(r),to=RORD[i+1];return `<div class="trow" style="--a:${RAR[r][1]};--b:${RAR[to][1]}"><span class="tdbl"><b>${n}</b> double${n>1?'s':''} ${RAR[r][0].toLowerCase()}${n>1?'s':''}</span>
    <button class="btn ${n>=3?'go':''} sm" data-act="cardtrade" data-v="${r}" ${n>=3?'':'disabled'}>3 ${RAR[r][0]}${'s'} → 1 ${to==='m'?'✨ ':''}${RAR[to][0]}</button></div>`}).join('');
  return `<div class="tradebox"><b>🔁 Atelier d’échange</b><small>3 doubles de la même rareté → 1 carte de la rareté au-dessus (une nouvelle si possible). Les cartes ✨ Mythiques ne s’obtiennent qu’ici !</small>${rows}</div>`}
collectionHTML=function(){const P=collPool(),own=P.filter(x=>collHas(x.k)).length,myth=P.filter(x=>x.r==='m');
  const sec=(title,f)=>{const l=P.filter(f);return `<h3 style="margin:14px 0 6px">${title} <small class="hint">${l.filter(x=>collHas(x.k)).length}/${l.length}</small></h3><div class="ccgrid">${l.map(x=>collCard(x)).join('')}</div>`};
  return `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn go" data-act="packopen" ${S.packs>0?'':'disabled'}>🎁 Ouvrir une pochette (${S.packs||0})</button></div>${tradeHTML()}
   <p class="hint">Collection : <b>${own}/${P.length}</b> cartes. On gagne une pochette à chaque victoire (et parfois après un nul).</p>
   ${sec('✨ Super cartes mythiques',x=>x.r==='m')}${sec('🌟 Légendes secrètes',x=>x.r==='l')}${encyHTML()}${sec('😤 Capitaines',x=>x.t==='capitaine')}${sec('🛡️ Blasons des clubs',x=>x.t==='blason')}`};
function cardTrade(r){const i=RORD.indexOf(r),to=RORD[i+1];if(i<0||!to||collDbl(r)<3)return;const P=collPool(),rk=new Set(P.filter(x=>x.r===r).map(x=>x.k));let need=3;
  const ks=Object.keys(S.coll).filter(k=>rk.has(k)&&S.coll[k]>1).sort((a,b)=>S.coll[b]-S.coll[a]);
  while(need>0){const k=ks.find(k=>S.coll[k]>1);if(!k)break;S.coll[k]--;need--;ks.sort((a,b)=>S.coll[b]-S.coll[a])}
  if(need>0){toast('Pas assez de doubles');return}
  const ev=eventNow();let pool=P.filter(x=>x.r===to);if(to==='l')pool=pool.filter(x=>!['L5','L6'].includes(x.k)||(x.k==='L5'&&ev==='hal')||(x.k==='L6'&&ev==='noel'));
  const fresh=pool.filter(x=>!collHas(x.k)),card=pick(fresh.length?fresh:pool),isNew=!collHas(card.k);collAdd(card.k);
  if(card.r==='m'&&isNew){S.coins=(S.coins||0)+100;if(MYTH.every(m=>collHas(m[0])))unlock('mythe')}save();
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box small packbox" role="dialog" aria-modal="true" aria-label="Échange"><h2>🔁 Échange réussi !</h2><p class="hint">3 doubles ${RAR[r][0].toLowerCase()}s fondent en une carte ${RAR[to][0].toLowerCase()}…</p>
   <div class="tradeone"><div class="pkc" id="tc"><div class="pkback">?</div><div class="pkfront">${collCard(card,true)}${isNew?'<span class="pknew">NOUVEAU !</span>':'<span class="pknew dbl">Double</span>'}</div></div></div>
   <p class="hint" id="tch">Touche la carte pour la retourner !</p><div class="row" style="justify-content:flex-end"><button class="btn go" data-act="carddone" id="tcok" hidden>${card.r==='m'&&isNew?'Incroyable ! (+100 🪙)':'Super !'}</button></div></div>`;
  $('#tc').addEventListener('pointerdown',()=>{const c=$('#tc');if(c.classList.contains('flip'))return;c.classList.add('flip');SND.ding();if(card.r==='l'||card.r==='m'){confettiBurst();SND.fanfare&&SND.fanfare()}$('#tcok').hidden=false;$('#tch').textContent=''})}
