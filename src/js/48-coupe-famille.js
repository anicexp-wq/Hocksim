/* ======================= COUPE DE LA FAMILLE : chaque mois, les parties de la maison s'affrontent (chacun joue ses matchs contre l'équipe de l'autre) ======================= */
const FC_KEY='hmj-famcup';
function fcLoad(){let F={};try{F=JSON.parse(localStorage.getItem(FC_KEY)||'{}')||{}}catch(e){}F.res=F.res||{};F.hist=F.hist||[];F.pend=F.pend||{};const mo=new Date().toISOString().slice(0,7);
  if(F.id&&F.id!==mo){const t=fcTable(F);if(Object.keys(F.res).length&&t[0])fcCrown(F,t[0].k,true)}if(F.id!==mo){F.id=mo;F.res={};F.done=false}return F}
const fcSave=F=>{try{localStorage.setItem(FC_KEY,JSON.stringify(F))}catch(e){}};
function fcSlots(){return Object.keys(SLOTS).filter(k=>{const d=slotData(k);return d&&d.teams&&d.players&&d.teams[0]})}
function fcInfo(k){const d=slotData(k),H=d.heroMode&&d.players.find(p=>p.id===d.hero);return {k,cat:SLOTS[k].cat,team:d.teams[0].name,color:d.teams[0].color,hero:H?first(H):null,H,season:d.season||1}}
function fcTable(F){const ks=fcSlots(),T={};ks.forEach(k=>T[k]={k,p:0,w:0,l:0,gf:0,ga:0,pts:0});
  Object.entries(F.res).forEach(([key,r])=>{const [h,a]=key.split('>');if(!T[h]||!T[a])return;const so=r.a===r.b;T[h].p++;T[a].p++;T[h].gf+=r.a;T[h].ga+=r.b;T[a].gf+=r.b;T[a].ga+=r.a;
    if(r.win){T[h].w++;T[a].l++;T[h].pts+=so?2:3;T[a].pts+=so?1:0}else{T[a].w++;T[h].l++;T[a].pts+=so?2:3;T[h].pts+=so?1:0}});
  return Object.values(T).sort((x,y)=>y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf)}
const fcMonth=id=>{const [y,m]=id.split('-');return ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][+m-1]+' '+y};
function fcCrown(F,k,silent){if(F.done&&!silent)return;const I=fcInfo(k);F.hist.unshift({id:F.id,k,cat:I.cat,team:I.team,hero:I.hero});if(F.hist.length>12)F.hist.pop();F.pend[k]=(F.pend[k]||0)+100;F.done=true}
function fcPending(){try{const F=fcLoad(),n=F.pend[SLOT];if(n){delete F.pend[SLOT];fcSave(F);S.coins=(S.coins||0)+n;unlock('famcup');save();setTimeout(()=>{toast(`🏠 Tu as gagné la Coupe de la famille ! +${n} 🪙`);try{albCard('🏠','Coupe de la famille','Champion de la maison !','card')}catch(e){}},800)}}catch(e){}}
function openFamCup(){fcPending();const F=fcLoad();fcSave(F);const ks=fcSlots(),m=$('#modal');m.hidden=false;
  if(ks.length<2){m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Coupe de la famille"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>🏠 Coupe de la famille</h2><p>Il faut au moins <b>deux parties</b> (U8, U10 ou U12) pour jouer la coupe. Crée une autre partie avec le bouton des catégories en haut de l’écran !</p></div>`;return}
  const T=fcTable(F),me=SLOT,others=ks.filter(k=>k!==me),total=ks.length*(ks.length-1),played=Object.keys(F.res).filter(x=>{const [h,a]=x.split('>');return ks.includes(h)&&ks.includes(a)}).length;
  const card=k=>{const I=fcInfo(k);return `<div class="fccard${k===me?' me':''}" style="--c:${I.color}"><div class="fcfig">${I.H?figSVG({color:I.color,num:I.H.num,seed:I.H.id+I.H.name,look:I.H.look}):'🏑'}</div><b>${esc(I.hero||I.team)}</b><small>${I.cat} · ${esc(I.team)}</small></div>`};
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Coupe de la famille"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <h2>🏠 Coupe de la famille · ${fcMonth(F.id)}</h2><p class="hint" style="margin:0 0 6px">Chacun joue <b>ses</b> matchs contre l’équipe des autres (contrôlée par l’ordinateur, avec leur joueur ⭐ en capitaine). Les équipes sont mises au même niveau : c’est le meilleur joueur qui gagne ! Victoire 3 pts, victoire aux tirs au but 2 pts, défaite aux tirs au but 1 pt.</p>
   <div class="fccards">${ks.map(card).join('<span class="fcvs">VS</span>')}</div>
   <table class="fctab"><tr><th></th><th>J</th><th>G</th><th>P</th><th>Buts</th><th>Pts</th></tr>${T.map((r,i)=>{const I=fcInfo(r.k);return `<tr class="${r.k===me?'me':''}"><td>${i===0&&r.p?'👑 ':''}<b>${esc(I.hero||I.cat)}</b> <small>${I.cat}</small></td><td>${r.p}</td><td>${r.w}</td><td>${r.l}</td><td>${r.gf}-${r.ga}</td><td><b>${r.pts}</b></td></tr>`}).join('')}</table>
   <h3>Tes matchs (${SLOTS[me].cat})</h3><div class="fcmatches">${others.map(k=>{const I=fcInfo(k),r=F.res[me+'>'+k];return `<div class="fcm"><span>contre <b>${esc(I.hero||I.team)}</b> <small>(${I.cat})</small></span>${r?`<b class="${r.win?'ok':'ko'}">${r.a}-${r.b}${r.a===r.b?' (t.a.b.)':''} ${r.win?'✅':'❌'}</b>`:`<button class="btn sm go" data-act="fcplay" data-v="${k}">▶️ Jouer</button>`}</div>`}).join('')}</div>
   <p class="hint">${played}/${total} matchs joués dans la maison.${played<total?' Les autres doivent jouer leurs matchs sur leur partie.':' La coupe est terminée !'}</p>
   ${F.hist.length?`<h3>Les champions de la maison</h3><p>${F.hist.slice(0,6).map(h=>`🏆 ${fcMonth(h.id)} : <b>${esc(h.hero||h.cat)}</b> (${h.cat})`).join('<br>')}</p>`:''}</div>`}
function fcPlay(k){const I=fcInfo(k),d=slotData(k);if(!d)return;const boost=Math.min(4,(d.season||1)-1),id=specialTeam('fam_'+k,I.team,I.color,boost,{flag:'🏠'}),t=S.teams[id];t.name=I.team;t.color=I.color;lvlTeam(t,boost*.5);
  S.caps=S.caps||{};if(I.H)S.caps[id]={name:first(I.H),num:I.H.num,spec:(hsh(I.H.name)>>>0)%RSPEC.length,seed:I.H.id+I.H.name,look:I.H.look};
  ui.famGo=true;ui.famOpp=id;ui.famK=k;closeModal();ui.tab='club';startMatch()}
function fcEnd(M,win){ui.famGo=false;const k=ui.famK;if(!k)return;const F=fcLoad();F.res[SLOT+'>'+k]={a:M.us,b:M.them,win:!!win,d:Date.now()};
  const ks=fcSlots(),total=ks.length*(ks.length-1),played=Object.keys(F.res).filter(x=>{const [h,a]=x.split('>');return ks.includes(h)&&ks.includes(a)}).length;
  if(played>=total&&!F.done){const t=fcTable(F);fcCrown(F,t[0].k);toast(`🏠 La Coupe de la famille est finie : bravo ${fcInfo(t[0].k).hero||fcInfo(t[0].k).cat} !`)}fcSave(F);fcPending();
  toast(win?`🏠 Victoire contre ${fcInfo(k).hero||fcInfo(k).cat} dans la Coupe de la famille !`:`🏠 Défaite contre ${fcInfo(k).hero||fcInfo(k).cat}… revanche le mois prochain !`)}
const _nextMatchF=nextMatch;nextMatch=function(){if(ui.famGo&&ui.famOpp!=null&&S.teams[ui.famOpp])return {cup:true,special:'fam',opp:ui.famOpp,home:true};if(ui.wnGo&&S.wn&&S.wn.next!=null)return {cup:true,special:'wn',opp:S.wn.next,home:true};return _nextMatchF()};
const _specialAdvanceF=specialAdvance;specialAdvance=function(M,win){if(M.special==='fam'){MATCH_MIN=isU8()?30:50;HALF=isU8()?15:25;return fcEnd(M,win)}if(M.special==='wn'){MATCH_MIN=isU8()?30:50;HALF=isU8()?15:25;return wnEnd(M,win)}return _specialAdvanceF(M,win)};
const _trophyItemsF=trophyItems;trophyItems=function(){const it=_trophyItemsF();try{const F=fcLoad();F.hist.filter(h=>h.k===SLOT).forEach(h=>it.push({ic:'🏠',t:'Coupe de la famille',s:fcMonth(h.id),gold:1}));
  (S.wnHist||[]).forEach(h=>it.push({ic:h.won?'🌍':'🥈',t:h.won?'Tournoi des Nations':'Finaliste des Nations',s:`${h.flag} ${h.name} · saison ${h.season}`,gold:h.won?1:0}))}catch(e){}return it};
FEAT.push({k:'famcup',h:'famille',ic:'🏠',n:'Coupe de la famille',d:'Chaque mois, les frères et sœurs s’affrontent avec leurs équipes.',at:0,act:'famcup',badge:()=>{try{const F=fcLoad(),n=fcSlots().filter(k=>k!==SLOT&&!F.res[SLOT+'>'+k]).length;return n?n+' à jouer':'✓'}catch(e){return ''}}});
BADGES.push(['famcup','🏠','Champion de la maison','Gagner la Coupe de la famille']);

/* adversaire spécial mis au niveau de ta division (équitable) */
function lvlTeam(t,delta){try{const ids=divIds(S.div).filter(id=>id!==0),avg=k=>ids.reduce((a,id)=>a+(S.teams[id][k]||0),0)/Math.max(1,ids.length);['att','def','mid','gk'].forEach(k=>t[k]=Math.round(avg(k)+delta))}catch(e){}}
