/* ======================= dynamisme de match : élan, adversaire qui réagit, habitudes, énergie, micro-réactions, difficulté adaptative ======================= */
/* 1. élan du match */
function momAdd(M,v){if(!M||M.fast||M.done)return;M.mom=clamp((M.mom||0)+v,-100,100);
  if(M.tf&&M.min<M.tf.until)return;
  if(M.mom>=100){M.tf=M.eng&&M.engOn?{side:'u',until:M.min+99,untilT:performance.now()+25000}:{side:'u',until:M.min+2};if(M.eng)M.eng.statC={};M.mom=30;say(M.shownMin||M.min,`🔥 TEMPS FORT pour ${S.teams[0].name} ! La tribune s’enflamme !`,'info');SND.roar(1);SND.crowd(true,1);onoPush('TEMPS FORT !',RPL*.6,RGZ,true)}
  else if(M.mom<=-100){M.tf=M.eng&&M.engOn?{side:'o',until:M.min+99,untilT:performance.now()+20000}:{side:'o',until:M.min+2};if(M.eng)M.eng.statC={};M.mom=-30;say(M.shownMin||M.min,`⚠️ ${M.opp.name} met la pression ! Tenez bon en défense !`,'foul');SND.ooh()}}
function momHTML(){return `<div class="momw" aria-label="Élan du match"><small>${esc(S.teams[0].short||'GR')}</small><div class="mom"><span class="mid"></span><i id="momi"></i></div><small id="momo">ADV</small><b id="momtf"></b></div>`}
function momRefresh(M){const i=$('#momi');if(!i)return;const v=M.mom||0;i.style.left=v>=0?'50%':(50+v/2)+'%';i.style.width=Math.abs(v)/2+'%';i.style.background=v>=0?'#1E9E68':'#ef6c00';
  const o=$('#momo');if(o)o.textContent=(M.opp.short||M.opp.name.slice(0,3)).toUpperCase();const t=$('#momtf');if(t)t.textContent=M.tf&&M.min<M.tf.until?(M.tf.side==='u'?'🔥 Temps fort':'⚠️ Pression'):''}
/* 2. le coach adverse réagit */
function aiCoach(M){if(M.fast||!M.opp)return;const d=M.us-M.them,H=heroOn()?heroP():null;
  if(H&&!M.markDone&&M.h.g>=2){M.markDone=true;M.mark=true;say(M.min,`🧠 Le coach de ${M.opp.name} réagit : MARQUAGE INDIVIDUEL sur ${first(H)} ! (une-deux ou appel de balle pour s’en libérer)`,'foul')}
  if(!M.pressDone&&d>=2){M.pressDone=true;M.oppPress=true;say(M.min,`🧠 ${M.opp.name} passe en PRESSING ! (consigne « Gardez la balle » pour le contrer)`,'foul')}
  if(M.oppPress&&d<1){M.oppPress=false}
  if(!M.orgDone&&d>=3){M.orgDone=true;M.orgueil=M.min+6;say(M.min,`😤 Réaction d’orgueil de ${M.opp.name} ! (consigne « Tous en défense » pour résister)`,'foul')}}
function markFree(M){if(M&&M.mark){M.mark=false;say(M.shownMin||M.min,`💨 ${first(heroP())} se libère du marquage individuel !`,'info')}}
/* 4 + 6. énergie du joueur ⭐ et difficulté qui s'adapte */
function heroF(){const M=ui.match,H=heroP();if(!H)return 1;const db=M&&M.dreamB?1.05:1;const dm=S.diffMode==='facile'?1.08:S.diffMode==='expert'?.9:1;const ef=clamp(.72+.28*(H.energy??100)/100,.72,1),ad=M&&M.adapt?M.adapt:1,mk=M&&M.mark?.85:1;return ef*ad*mk*dm*db}
function adaptAfter(M,ok){if(!M)return;M.adS=ok?(M.adS||0)+1:0;M.adapt=ok?clamp(1-.06*Math.min(M.adS,4),.76,1):clamp((M.adapt||1)+.08,.76,1.06)}
/* 5. micro-réactions */
const MICRO=[['⚡ Rebond ! Touche vite pour suivre la balle !','récupère le rebond'],['🏃 Balle perdue au milieu : récupère-la !','récupère la balle perdue'],['✋ Passe adverse hasardeuse : intercepte !','intercepte la passe'],['🚀 Relance rapide possible : lance-la !','lance une relance éclair']];
function microEvent(M){tip('micro');const k=pick(MICRO),el=document.createElement('div');el.className='micro';el.innerHTML=`<b>${k[0]}</b><div class="qbar"><i id="mib"></i></div>`;document.body.appendChild(el);SND.ding();
  let fin=false;const t0=performance.now(),T=1600*(DIFF());
  const end=(tap)=>{if(fin)return;fin=true;const ok=tap&&R()<.72;el.classList.add(ok?'ok':'ko');el.querySelector('b').textContent=tap?(ok?'✅ Réussi !':'❌ Raté…'):'⌛ Trop tard…';
    if(ok){missionEv('micro');momAdd(M,12);say(M.shownMin||M.min,`⚡ ${S.teams[0].name} ${k[1]} !`,'info');M.boost=(M.boost||0)+.04}else momAdd(M,-6);setTimeout(()=>el.remove(),600)};
  const tk=t=>{if(fin)return;const r=1-(t-t0)/T,b=el.querySelector('#mib');if(b)b.style.width=Math.max(0,r*100)+'%';if(r<=0){end(false);return}requestAnimationFrame(tk)};requestAnimationFrame(tk);
  el.addEventListener('pointerdown',e=>{e.preventDefault();end(true)})}

/* ======================= commentateur rigolo, secrets, pochettes, collection & encyclopédie, force des rivaux ======================= */
/* ---------- commentateur rigolo ---------- */
const FUN={goal:['Mais quelle FUSÉE ! Le gardien cherche encore la balle !','BUUUT ! Même la mascotte fait la danse du ventilo !','Le filet a demandé une pause après ce tir !','Incroyable ! Ce ballon avait un GPS !','Goooal ! Le public saute si fort que les tribunes font trampoline !'],
 miss:['Oh là là… cette balle est partie faire les courses !','Raté ! Le ballon voulait voir la tribune de plus près.','Ça, c’était un tir pour les pigeons !','Le poteau dit merci pour le bisou !'],
 save:['Quel arrêt ! Ce gardien a des aimants dans les gants !','Le gardien fait le mur… tout seul !','Arrêt de super-héros ! Il lui manque juste la cape !'],
 foul:['Aïe aïe aïe, l’arbitre sort son regard de prof de maths !','Faute ! Même le chien du voisin a aboyé !'],
 annul:['Annulé ! Le cercle, c’est comme la cour de récré : faut être dedans !','Joli… mais hors du cercle ! L’arbitre a des yeux de faucon.'],
 pc:['Corner court ! Tout le monde retient son souffle… et son goûter !','Corner court ! Les défenseurs se cachent derrière leurs crosses !'],
 opp:['Bon… on va dire que le gardien regardait un papillon.','Ils marquent… mais la revanche arrive, promis !']};
function funnyFrame(M,f){if(!S.funny||M.fast||R()>.55)return;let k=null,t=f.t||'';
  if(f.annul)k='annul';else if(f.goal==='u')k='goal';else if(f.goal==='o')k='opp';else if(/[Aa]rrêt|repousse|sauve/.test(t))k='save';else if(/à côté|au-dessus|poteau|trop long/.test(t))k='miss';else if(/^Faute/.test(t))k='foul';else if(/[Cc]orner court pour/.test(t))k='pc';
  if(!k)return;const l=pick(FUN[k]);setTimeout(()=>{if(ui.match===M){say(M.shownMin||M.min,'🎙️ '+l,'info');if(S.boing&&k==='miss'){SND.toc(1.6);setTimeout(()=>SND.toc(1.9),120);setTimeout(()=>SND.toc(2.2),240)}if(k==='goal'&&S.confetti)confettiBurst()}},700)}
/* ---------- secrets ---------- */
const SECRETS={GREZ:['🌟','Maillot doré débloqué pour ton équipe !','goldKit'],CONFETTI:['🎊','Pluie de confettis à chaque but !','confetti'],NEIGE:['❄️','La neige tombe sur le stade !','snow'],BOING:['🤪','Bruitages rigolos activés !','boing'],DRAGON:['🐉','Carte légendaire « Ryū le Dragon » ajoutée à ta collection !','L4'],FANTOME:['👻','Carte secrète « Le Fantôme du Stampia » ajoutée à ta collection !','L1'],COMETE:['☄️','Carte secrète « Capitaine Comète » ajoutée à ta collection !','L2'],HALLOWEEN:['🎃','Mode Halloween activé (citrouilles dans les tribunes) !','evHal'],NOEL:['🎄','Mode Noël activé (neige et bonnets) !','evNoel']};
const HINTS=['🤫 Indice secret : les dragons cachent un mot… leur propre nom !','🤫 Indice secret : un maillot en or ? Tape simplement le nom du club.','🤫 Indice secret : quand il fait très froid, tape ce qui tombe du ciel.','🤫 Indice secret : une fête de petits papiers colorés…','🤫 Indice secret : un ballon qui rebondit fait…','🤫 Indice secret : un joueur invisible hante la rue du Stampia.','🤫 Indice secret : une étoile filante a une longue queue…'];
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z]/g,'');
function openSecrets(){S.secrets=S.secrets||[];const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Codes secrets"><h2>🔑 Codes secrets</h2><p class="hint">Des indices se cachent dans le jeu (après certains matchs, dans la Gazette…). Tape un code :</p>
   <div class="row"><input id="seccode" class="ssel" maxlength="16" placeholder="CODE" style="text-transform:uppercase;flex:1"><button class="btn go" data-act="secok">Valider</button></div><p id="secmsg" class="pctl">&nbsp;</p>
   <p><b>Trouvés (${S.secrets.length}/${Object.keys(SECRETS).length})</b></p><div class="lkgrid txt">${S.secrets.map(c=>{const z=SECRETS[c];const tog=['goldKit','confetti','snow','boing','evHal','evNoel'].includes(z[2]);return `<button class="lkt${tog&&S[z[2]]?' on':''}" ${tog?`data-act="sectog" data-v="${z[2]}"`:''}><b class="lktxt">${z[0]} ${c}</b><small>${tog?(S[z[2]]?'activé':'désactivé'):'débloqué'}</small></button>`}).join('')||'<p class="hint">Aucun pour l’instant…</p>'}</div>
   <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-act="closeinfo">Fermer</button></div></div>`;}
function trySecret(){const c=norm($('#seccode').value),z=SECRETS[c],msg=$('#secmsg');if(!z){msg.textContent='❌ Ce code n’existe pas… cherche encore !';SND.ko();return}
  S.secrets=S.secrets||[];if(S.secrets.includes(c)){msg.textContent='Déjà trouvé !';return}S.secrets.push(c);
  if(z[2].startsWith('L')){collAdd(z[2])}else S[z[2]]=true;unlock('secret');save();SND.fanfare&&SND.fanfare();confettiBurst();toast(`${z[0]} Secret trouvé : ${z[1]}`);openSecrets()}
function confettiBurst(){const el=document.createElement('div');el.className='confetti';el.innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${R()*100}%;background:hsl(${i*37%360},90%,60%);animation-delay:${R()*.4}s;transform:rotate(${R()*360}deg)"></i>`).join('');document.body.appendChild(el);setTimeout(()=>el.remove(),2600)}
let EGG=0,EGGT=0;
function eggTap(){const t=performance.now();if(t-EGGT>1500)EGG=0;EGGT=t;EGG++;if(EGG>=7){EGG=0;if(!(S.badges||{}).egg){unlock('egg');toast('🥚 Œuf caché trouvé ! Tu es un vrai chercheur de secrets !')}confettiBurst();SND.ding()}}
function eventNow(){if(!S)return null;if(S.evHal)return 'hal';if(S.evNoel)return 'noel';const d=new Date(),m=d.getMonth()+1,j=d.getDate();if((m===10&&j>=20)||(m===11&&j<=2))return 'hal';if((m===12&&j>=15)||(m===1&&j<=6))return 'noel';if((m===2&&j>=10)||(m===3&&j<=5))return 'carn';return null}
function eventBannerHTML(){const e=eventNow();if(!e)return '';return `<div class="evban ${e}">${{hal:'🎃 Événement Halloween : citrouilles dans les tribunes et carte spéciale à gagner dans les pochettes !',noel:'🎄 Événement Noël : neige sur le stade et carte spéciale dans les pochettes !',carn:'🎭 Carnaval : confettis à chaque but et carte spéciale dans les pochettes !'}[e]}</div>`}
/* ---------- collection (pochettes) + encyclopédie ---------- */
const LEG=[['L1','Le Fantôme du Stampia','👻','Un joueur invisible qui hante la rue du Stampia.'],['L2','Capitaine Comète','☄️','Il traverse le terrain comme une étoile filante.'],['L3','La Muraille de Grez','🧱','Aucun ballon n’est jamais passé.'],['L4','Ryū le Dragon','🐉','Le capitaine de l’Académie des Dragons.'],['L5','Citrouille Masquée','🎃','Ne joue que pendant Halloween…'],['L6','Le Bonhomme de Neige','⛄','Ne joue que pendant Noël…']];
const RAR={c:['Commune','#9aa5b1'],r:['Rare','#1E88E5'],e:['Épique','#8E24AA'],l:['Légendaire','#FFB300']};
function collPool(){const P=[];S.teams.forEach(t=>{if(t.id===0)return;P.push({k:'c'+t.id,r:'c',t:'blason'});P.push({k:'k'+t.id,r:'r',t:'capitaine'})});
  Object.keys(SPECIALS).forEach(k=>P.push({k:'h'+k,r:'e',t:'coup'}));RSPEC.forEach((s,i)=>P.push({k:'r'+i,r:'e',t:'coup'}));LEG.forEach(l=>P.push({k:l[0],r:'l',t:'legende'}));return P}
function collHas(k){return ((S.coll||{})[k]||0)>0||(k[0]==='k'&&(S.rivCards||{})[+k.slice(1)])}
function collAdd(k){S.coll=S.coll||{};S.coll[k]=(S.coll[k]||0)+1}
function collDraw(){const P=collPool(),ev=eventNow();const roll=R(),r=roll<.03?'l':roll<.16?'e':roll<.46?'r':'c';
  let pool=P.filter(x=>x.r===r);if(r==='l'){pool=pool.filter(x=>x.k==='L1'||x.k==='L2'||x.k==='L3'||(x.k==='L5'&&ev==='hal')||(x.k==='L6'&&ev==='noel'))}
  if(ev&&R()<.15){const e=ev==='hal'?'L5':ev==='noel'?'L6':null;if(e)return P.find(x=>x.k===e)}
  return pick(pool.length?pool:P.filter(x=>x.r==='c'))}
function collCard(x,big){const has=collHas(x.k),n=(S.coll||{})[x.k]||0,rr=RAR[x.r],k=x.k;let art='',nm='',sub='';
  if(k[0]==='c'){const t=team(+k.slice(1));art=`<span class="cc-crest" style="background:${t.color}">${esc(t.short||t.name.slice(0,2))}</span>`;nm=t.name;sub='Blason'}
  else if(k[0]==='k'){const id=+k.slice(1),t=team(id),c=capOf(id);art=capPortrait({color:t.color,num:c.num,seed:c.seed,look:c.look});nm=c.name;sub=`Capitaine · ${t.name}`}
  else if(k[0]==='h'){const s=SPECIALS[k.slice(1)];art=`<span class="cc-emo">${s.ic}</span>`;nm=s.n;sub='Coup du capitaine ⭐'}
  else if(k[0]==='r'){const s=RSPEC[+k.slice(1)],own=Object.keys(S.caps||{}).find(id=>S.caps[id].spec===+k.slice(1));art=`<span class="cc-emo">${s.ic}</span>`;nm=s.n;sub=own?`Coup de ${S.caps[own].name}`:'Coup d’un capitaine rival'}
  else{const l=LEG.find(z=>z[0]===k);art=`<span class="cc-emo">${l[2]}</span>`;nm=l[1];sub=l[3]}
  return has||big?`<div class="ccl" style="--rc:${rr[1]}"><div class="cc-art">${art}</div><b>${esc(nm)}</b><small>${esc(sub)}</small><span class="cc-r">${rr[0]}${n>1?` · ×${n}`:''}</span></div>`
    :`<div class="ccl lock" style="--rc:${rr[1]}"><div class="cc-art"><span class="cc-emo">❓</span></div><b>???</b><small>${rr[0]}</small></div>`}
function collectionHTML(){const P=collPool(),own=P.filter(x=>collHas(x.k)).length,dbl=Object.values(S.coll||{}).reduce((a,n)=>a+Math.max(0,n-1),0);
  const sec=(title,f)=>{const l=P.filter(f);return `<h3 style="margin:14px 0 6px">${title} <small class="hint">${l.filter(x=>collHas(x.k)).length}/${l.length}</small></h3><div class="ccgrid">${l.map(x=>collCard(x)).join('')}</div>`};
  return `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn go" data-act="packopen" ${S.packs>0?'':'disabled'}>🎁 Ouvrir une pochette (${S.packs||0})</button><button class="btn" data-act="packtrade" ${dbl>=3?'':'disabled'}>🔁 3 doubles → 1 pochette (${dbl} doubles)</button></div>
   <p class="hint">Collection : <b>${own}/${P.length}</b> cartes. On gagne une pochette à chaque victoire (et parfois après un nul).</p>
   ${sec('🌟 Légendes secrètes',x=>x.r==='l')}${encyHTML()}${sec('😤 Capitaines',x=>x.t==='capitaine')}${sec('🛡️ Blasons des clubs',x=>x.t==='blason')}`}
function encyHTML(){const seen=S.seen||{},all=[...Object.keys(SPECIALS).map(k=>({k:'h'+k,s:{...SPECIALS[k],k}})),...RSPEC.map((s,i)=>({k:'r'+i,s}))];
  const known=all.filter(x=>collHas(x.k)||seen[x.k]).length;
  return `<h3 style="margin:14px 0 6px">📖 Encyclopédie des coups spéciaux <small class="hint">${known}/${all.length} découverts</small></h3><div class="ency">${all.map(x=>{const ok=collHas(x.k)||seen[x.k],own=x.k[0]==='r'?Object.keys(S.caps||{}).find(id=>S.caps[id].spec===+x.k.slice(1)):null;
    return ok?`<div class="ency-i"><span class="cc-emo">${x.s.ic}</span><div><b>${esc(x.s.n)}</b><small>${x.k[0]==='h'?esc(x.s.d||'Coup du capitaine ⭐'):own?`Coup de ${esc(S.caps[own].name)} (${esc(team(+own).name)})`:'Coup d’un capitaine rival'}${collHas(x.k)?' · 🃏 carte obtenue':' · 👀 vu en match'}</small></div><button class="btn sm" data-act="encyfx" data-v="${x.k}">▶ Effet</button></div>`
      :`<div class="ency-i lock"><span class="cc-emo">❓</span><div><b>???</b><small>Pas encore découvert : affronte des capitaines ou ouvre des pochettes.</small></div></div>`}).join('')}</div>`}
function encyFX(k){const s=k[0]==='h'?{...SPECIALS[k.slice(1)],k:k.slice(1)}:RSPEC[+k.slice(1)],H=heroP();cutIn(H?{...figOf(H),gk:false}:{color:'#1E9E68',num:7,seed:'x'},false,'',()=>{},{only:[2],fx:fxRec(s),ono:s.n.toUpperCase()+' !',noImpact:k[0]==='r'})}
function openPack(){tip('pack');if(!(S.packs>0))return;S.packs--;const cards=[collDraw(),collDraw(),collDraw()].sort((a,b)=>'clre'.indexOf(a.r)-'clre'.indexOf(b.r));const news=cards.map(c=>!collHas(c.k));cards.forEach(c=>collAdd(c.k));save();
  const m=$('#modal');m.hidden=false;let step=0;
  m.innerHTML=`<div class="box small packbox" role="dialog" aria-modal="true" aria-label="Pochette"><h2>🎁 Pochette de cartes</h2><div class="pack" id="pk"><span>🏑</span><b>HOCKEY JUNIOR</b><small>Touche pour déchirer !</small></div>
   <div class="pkcards" id="pkc">${cards.map((c,i)=>`<div class="pkc" data-i="${i}"><div class="pkback">?</div><div class="pkfront">${collCard(c,true)}${news[i]?'<span class="pknew">NOUVEAU !</span>':'<span class="pknew dbl">Double</span>'}</div></div>`).join('')}</div>
   <p class="hint" id="pkh">&nbsp;</p><div class="row" style="justify-content:flex-end"><button class="btn go" data-act="closeinfo" id="pkok" hidden>Super !</button></div></div>`;
  $('#pk').addEventListener('pointerdown',()=>{if(step)return;step=1;$('#pk').classList.add('torn');SND.whoosh();setTimeout(()=>{$('#pk').remove();$('#pkc').classList.add('on');$('#pkh').textContent='Touche chaque carte pour la retourner !'},450)});
  $('#pkc').addEventListener('pointerdown',e=>{const c=e.target.closest('.pkc');if(!c||c.classList.contains('flip'))return;c.classList.add('flip');const i=+c.dataset.i;SND.ding();if(cards[i].r==='l'){confettiBurst();SND.fanfare&&SND.fanfare()}
    if(document.querySelectorAll('.pkc.flip').length===3){$('#pkok').hidden=false;$('#pkh').textContent=''}})}
function packTrade(){S.coll=S.coll||{};let need=3;for(const k of Object.keys(S.coll)){while(need>0&&S.coll[k]>1){S.coll[k]--;need--}}if(need===0){S.packs=(S.packs||0)+1;save();toast('🔁 3 doubles échangés contre 1 pochette !');render()}}
/* ---------- force des rivaux = niveau de carte ---------- */
function rivTier(id){const t=team(id);if(!t)return 0;const avg=(t.att+t.def+t.mid+t.gk)/4;let k=Math.round((avg-44)/2.6)+(rivLvl(id)-1);if(t.special==='boss')k=Math.max(k,17);if(t.special&&t.special!=='boss')k=Math.max(k,11);return clamp(k,0,19)}
function tierChip(i){const t=TIERS[i];return `<span class="tchip" style="background:${['#7a4e28','#7d8084','#a0672f','#4a5562','#9aa5b1','#c9971a','#8fb6c2','#178a5a','#2059c9','#c21d3f','#6fb6d8','#c400b8','#222','#6a2fa0','#8a6a3a','#5a1fa0','#d06fd0','#8a0000','#c99a00','#000'][i]}">${t[3]} ${t[1]}</span>`}
function tierCompare(id){const r=rivTier(id),h=specTier();return `<p class="hint">Carte du capitaine : ${tierChip(r)} · ta carte : ${tierChip(h)} ${r>h+1?'→ <b>il est plus fort que toi !</b>':r<h-1?'→ tu es plus fort que lui !':'→ vous êtes au même niveau.'}</p>`}

