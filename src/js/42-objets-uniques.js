/* ======================= OBJETS UNIQUES : gagnés par des exploits, ils personnalisent ton joueur ⭐ ======================= */
const UQ_SLOTS=[['crosse','🏑','Crosse'],['tete','🎀','Tête'],['pieds','👟','Chaussures'],['poignets','⌚','Poignets'],['trainee','💫','Traînée de balle'],['aura','✨','Aura'],['titre','🏷️','Surnom'],['fete','🎆','Célébration']];
/* [id, emplacement, icône, nom, comment le gagner, effet, compteur (clé, objectif) ] */
const UQ=[
 ['crCom','crosse','☄️','Crosse Comète','Marquer 3 buts dans un même match (triplé).',{stick:'#3DB8FF',grip:'#ffffff'}],
 ['crCap','crosse','©️','Crosse du Capitaine','Accepter le brassard de capitaine dans ta carrière.',{stick:'#D4AF37',grip:'#B3122E'}],
 ['crMyt','crosse','🌈','Crosse Mythique','Obtenir une super carte ✨ mythique.',{stick:'#B23DFF',grip:'#FF3DBB'}],
 ['tFeu','tete','🔥','Bandeau de Feu','Gagner 5 matchs d’affilée.',{acc:'band',accC:'#FF6A00'},['streak',5]],
 ['tOr','tete','👑','Bandeau d’Or','Finir une saison champion de ta division.',{acc:'band',accC:'#D4AF37'}],
 ['pEcl','pieds','⚡','Chaussures Éclair','Réussir 8 belles actions dans un même match.',{shoe:'#C6FF00'}],
 ['pOr','pieds','🥇','Chaussures d’Or','Marquer 25 buts avec ton joueur ⭐.',{shoe:'#D4AF37'},['goals',25]],
 ['wMur','poignets','🧱','Poignets de la Muraille','Récupérer 5 ballons dans un même match.',{wrist:'#9AA3AE'}],
 ['bArc','trainee','🌈','Traînée Arc-en-ciel','Être élu joueur du match 5 fois.',{trail:'rainbow'},['motm',5]],
 ['bFeu','trainee','🔥','Traînée de Flammes','Marquer sur un corner court.',{trail:'#FF6A00'}],
 ['aOr','aura','🌟','Aura Dorée','Devenir « Espoir national » dans ta carrière.',{aura:'#FFC928'}],
 ['aGla','aura','❄️','Aura de Glace','Gagner 3 matchs sans encaisser de but.',{aura:'#7FDBFF'},['clean',3]],
 ['nSni','titre','🎯','« le Sniper »','Réussir 10 tirs parfaits (dans le vert).',{title:'le Sniper'},['perfect',10]],
 ['nMag','titre','🪄','« le Magicien »','Réussir 5 une-deux.',{title:'le Magicien'},['onetwo',5]],
 ['nEcl','titre','💨','« l’Éclair »','Réussir 20 « pousse et file ».',{title:'l’Éclair'},['push',20]],
 ['fFeu','fete','🎆','Feu d’artifice','Marquer dans 3 matchs de suite.',{fete:'feux'},['gstreak',3]]];
function uqS(){if(!S.uniq||typeof S.uniq!=='object')S.uniq={own:{},eq:{},prog:{},q:[]};const U=S.uniq;U.own=U.own||{};U.eq=U.eq||{};U.prog=U.prog||{};U.q=Array.isArray(U.q)?U.q:[];return U}
function uqEq(slot){if(!S||!S.uniq||!S.uniq.eq)return null;const id=S.uniq.eq[slot];return id?UQ.find(x=>x[0]===id):null}
function uqFx(k){for(const [slot] of UQ_SLOTS){const it=uqEq(slot);if(it&&it[5][k]!=null)return it[5][k]}return null}
function uniqSig(){const U=S&&S.uniq;return U&&U.eq?Object.values(U.eq).join(','):''}
function uqTitle(){const t=uqFx('title');return t?' '+t:''}
/* ---------- gagner un objet ---------- */
function uqGive(id){const U=uqS();if(U.own[id])return;const it=UQ.find(x=>x[0]===id);if(!it)return;U.own[id]=S.season||1;if(!U.eq[it[1]])U.eq[it[1]]=id;U.q.push(id);save();
  try{toast(`🎖️ OBJET UNIQUE : ${it[2]} ${it[3]} !`);SND.fanfare&&SND.fanfare()}catch(e){}}
function uqAdd(k,n=1){const U=uqS();U.prog[k]=(U.prog[k]||0)+n;UQ.forEach(it=>{if(it[6]&&it[6][0]===k&&U.prog[k]>=it[6][1])uqGive(it[0])})}
function uqSet(k,v){const U=uqS();U.prog[k]=v;UQ.forEach(it=>{if(it[6]&&it[6][0]===k&&v>=it[6][1])uqGive(it[0])})}
function uqAfterMatch(M,heroRes,motm){if(!S.heroMode||!heroP())return;const U=uqS(),H=heroP(),win=M.us>M.them,h=heroRes&&heroRes.h||M.h||{};
  if(heroRes&&M.played&&M.played[S.hero]){if((h.g||0)>=3)uqGive('crCom');if((M.h.ok||0)>=8)uqGive('pEcl');if((M.h.rec||0)>=5)uqGive('wMur');
    uqSet('gstreak',(h.g||0)>0?(U.prog.gstreak||0)+1:0);if(M.pcxGoalHero)uqGive('bFeu')}
  uqSet('streak',win?(U.prog.streak||0)+1:0);if(win&&M.them===0)uqAdd('clean');
  uqSet('goals',H.goals||0);uqSet('motm',H.motm||0);
  if(S.car){if(S.car.ch&&S.car.ch.captain)uqGive('crCap');if((S.car.rank||0)>=6)uqGive('aOr')}
  if(S.coll&&Object.keys(S.coll).some(k=>/^M/.test(k)))uqGive('crMyt');
}
/* compteurs pendant le match (tirs parfaits, « pousse et file ») */
const _uqPilEv=pilEv;pilEv=function(M,k,v){if(M&&!M.fast&&(k==='perfect'||k==='push'))uqAdd(k);return _uqPilEv(M,k,v)};
const _uqGood=pilGood;pilGood=function(M,txt,kind){if(txt&&String(txt).includes('UNE-DEUX'))uqAdd('onetwo');return _uqGood(M,txt,kind)};
/* ---------- effets visibles ---------- */
const _uqLook=lookParts;
lookParts=function(o){const r=_uqLook(o);if(!o||!o.uq)return r;const st=uqFx('stick'),gr=uqFx('grip'),acc=uqFx('acc'),accC=uqFx('accC'),sh=uqFx('shoe'),wr=uqFx('wrist');
  if(st&&!o.gk)r.stickC=st;if(gr)r.gripC=gr;if(sh)r.shoe=sh;if(acc){r.acc=wr?'bandwrist':acc;r.accC=accC}else if(wr){r.acc=r.acc==='band'?'bandwrist':'wrist';if(!acc)r.accC=wr}return r};
function uqTrailCol(t){const v=uqFx('trail');if(!v)return null;if(v==='rainbow'){const h=(t/6)%360;return `hsl(${h},95%,60%)`}return v}
function uqHeroBall(M){if(!M||!M.eng||!S.heroMode)return false;const hi=pilHi(M);if(hi<0){const i=S.lineup.indexOf(S.hero);if(i<0)return false;const B=M.eng.ball;return !!((B.own&&B.own.s==='u'&&B.own.i===i)||(B.fl&&B.fl.from&&B.fl.from.s==='u'&&B.fl.from.i===i))}
  const B=M.eng.ball;return !!((B.own&&B.own.s==='u'&&B.own.i===hi)||(B.fl&&B.fl.from&&B.fl.from.s==='u'&&B.fl.from.i===hi))}
/* ---------- page « Mes objets uniques » ---------- */
function uqProgTxt(it){const U=uqS();if(!it[6])return '';const v=Math.min(U.prog[it[6][0]]||0,it[6][1]);return ` <b>(${v}/${it[6][1]})</b>`}
function openUniq(){const U=uqS(),H=heroP();if(!H)return;const m=$('#modal');m.hidden=false;const own=UQ.filter(x=>U.own[x[0]]).length;
  const prev=capPortrait({...figOf(H),gk:false});
  m.innerHTML=`<div class="box mid fit uqbox" role="dialog" aria-modal="true" aria-label="Objets uniques"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <div class="carhead"><span class="carface">${prev}</span><div><h2 style="margin:0">🎖️ Objets uniques</h2><p class="hint" style="margin:2px 0">${esc(first(H))}${esc(uqTitle())} · <b>${own}/${UQ.length}</b> objets</p><small class="hint">Chaque objet est unique : on ne peut pas l’acheter, il faut le gagner par un exploit ! Équipe-le pour le voir sur ton joueur, en match et en 3D.</small></div></div>
   ${UQ_SLOTS.map(([slot,ic,nm])=>`<h3 style="margin:14px 0 6px">${ic} ${nm}</h3><div class="uqgrid">${UQ.filter(x=>x[1]===slot).map(it=>{const has=U.own[it[0]],on=U.eq[slot]===it[0];
     return `<div class="uqc ${has?'':'lock'} ${on?'on':''}"><i>${has?it[2]:'🔒'}</i><b>${esc(it[3])}</b><small>${esc(it[4])}${has?'':uqProgTxt(it)}</small>${has?`<button class="btn sm ${on?'':'go'}" data-act="uqeq" data-v="${slot}|${on?'':it[0]}">${on?'Retirer':'Équiper'}</button>`:''}</div>`}).join('')}</div>`).join('')}</div>`}
function uqReveal(id){const it=UQ.find(x=>x[0]===id);if(!it)return false;const m=$('#modal');m.hidden=false;const H=heroP();
  m.innerHTML=`<div class="box small uqrev" role="dialog" aria-modal="true" aria-label="Objet unique"><p class="uqrt">🎖️ OBJET UNIQUE GAGNÉ !</p><div class="uqbig">${it[2]}</div><h2 style="margin:4px 0">${esc(it[3])}</h2><p class="hint">${esc(it[4])}</p>
   <p>Il est déjà équipé sur ${esc(H?first(H):'ton joueur')} : regarde-le en match !</p><div class="row" style="justify-content:center;gap:8px"><button class="btn" data-act="uqopen">🎖️ Mes objets</button><button class="btn go" data-act="closeinfo">Génial !</button></div></div>`;
  try{confettiBurst()}catch(e){}return true}
function uqCheck(){try{if(!S.heroMode||ui.tab!=='club'||ui.match)return;const U=uqS();if(!U.q.length)return;if(navigator.webdriver&&!window.__uqTest)return;
  setTimeout(()=>{const m=$('#modal');if(!m.hidden||ui.match)return;const id=U.q.shift();save();uqReveal(id)},2300)}catch(e){console.warn(e)}}
