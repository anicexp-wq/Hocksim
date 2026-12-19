/* ---------- cartes à collectionner ---------- */
const TIERS=[['bois','Bois',0,'🪵'],['pierre','Pierre',6,'🪨'],['bronze','Bronze',12,'🥉'],['fer','Fer',20,'⚙️'],['argent','Argent',30,'🥈'],['or','Or',42,'🥇'],['platine','Platine',56,'💿'],['emeraude','Émeraude',72,'💚'],['saphir','Saphir',90,'💙'],['rubis','Rubis',110,'❤️'],
 ['diamant','Diamant',135,'💎'],['anormal','Anormal',165,'👾'],['elite','Élite',200,'🎖️'],['champion','Champion',240,'🏆'],['historique','Historique',290,'📜'],['mythique','Mythique',350,'🔮'],['legende','Légende',420,'🌈'],['monstre','Monstre',500,'👹'],['dieu','Dieu',600,'⚡'],['invincible','Invincible',720,'♾️']];
const tierIdx=k=>TIERS.findIndex(x=>x[0]===k);
function cardPts(p){const c=p.career||{};return ((c.goals||0)+p.goals)*3+((c.motm||0)+p.motm)*5+(c.apps||0)+p.apps+(S.heroMode&&p.id===S.hero?lvlOf(p)*3+((S.natStats&&S.natStats.apps)||0)*4+((S.natStats&&S.natStats.medals.filter(m=>m.m==='🥇').length)||0)*15:0)}
function tierOf(p){const pts=cardPts(p);let t=TIERS[0];TIERS.forEach(x=>{if(pts>=x[2])t=x});return t}
function checkCards(silent){
  S.cardTier=S.cardTier||{};
  S.players.forEach(p=>{const t=tierOf(p),prev=S.cardTier[p.id];
    if(!silent&&prev&&tierIdx(t[0])>tierIdx(prev)){toast(`${t[3]} Carte ${t[1]} débloquée : ${p.name} ! (niveau ${tierIdx(t[0])+1}/20)`);SND.ding();if(tierIdx(t[0])>=tierIdx('or'))unlock('card_gold');if(tierIdx(t[0])>=tierIdx('legende'))unlock('card_leg');if(t[0]==='invincible'){unlock('card_inv');celebrate('CARTE INVINCIBLE !','')}}
    S.cardTier[p.id]=t[0]});
}
function cardFront(p){
  const t=tierOf(p), fig={...figOf(p),gk:p.pos==='G'};
  return `<div class="cf"><div class="ctop"><span class="covr">${ovr(p)}</span><span class="cpos">${p.pos}</span><span class="ctier">${t[3]} ${t[1]}</span></div>
    <div class="cav">${figSVG(fig)}</div>
    <div class="cname">${S.heroMode&&p.id===S.hero?'⭐ ':''}${esc(p.name)}</div>
    <div class="cnum">#${p.num} · ${esc(POS[p.pos])}</div>
    <div class="cstats">${['att','def','vit','tech'].map(k=>`<span><b>${p[k]}</b>${['ATT','DÉF','VIT','TEC'][['att','def','vit','tech'].indexOf(k)]}</span>`).join('')}</div>
    <div class="cclub">${esc(S.teams[0].name)} · ${catOf()}</div></div>`;
}
function cardHTML(p){return `<button class="ccard ${tierOf(p)[0]}" data-act="card" data-id="${p.id}" aria-label="Carte de ${esc(p.name)}">${cardFront(p)}</button>`}
function albumHTML(){
  const list=[...S.players].sort((a,b)=>cardPts(b)-cardPts(a));
  const cnt=k=>list.filter(p=>tierOf(p)[0]===k).length, have=TIERS.filter(t=>cnt(t[0]));
  return `<p class="hint" style="margin:0 0 6px">${have.map(t=>`${t[3]} ${cnt(t[0])} ${t[1].toLowerCase()}`).join(' · ')}</p><details class="tierlist"><summary>Les 20 niveaux de cartes</summary><div>${TIERS.map((t,i)=>`<span class="tchip" style="background:${['#7a4e28','#7d8084','#a0672f','#4a5562','#9aa5b1','#c9971a','#8fb6c2','#178a5a','#2059c9','#c21d3f','#6fb6d8','#c400b8','#222','#6a2fa0','#8a6a3a','#5a1fa0','#d06fd0','#8a0000','#c99a00','#000'][i]}">${i+1}. ${t[3]} ${t[1]} <small>${t[2]} pts</small></span>`).join('')}</div></details><p class="hint" style="margin:6px 0 10px">Les cartes montent avec les buts, les matchs, les titres de joueur du match (et le niveau du joueur ⭐).</p>
   <div class="album">${list.map(cardHTML).join('')}</div>${rivCardsHTML()}`;
}
function openCard(id){
  const p=byId(id), t=tierOf(p), c=p.career||{}, pts=cardPts(p), nx=TIERS.find(x=>x[2]>pts); t.lvl=tierIdx(t[0])+1;
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="cardview" role="dialog" aria-modal="true" aria-label="Carte de ${esc(p.name)}">
   <div class="flip" id="flip"><div class="ccard big ${t[0]} face">${cardFront(p)}</div>
    <div class="ccard big ${t[0]} face back"><div class="cf"><div class="cname" style="margin-top:6px">${esc(p.name)}</div><div class="cnum">Carte ${t[1]} · ${pts} points</div>
     <div class="cbk">${[['Matchs',(c.apps||0)+p.apps],['Buts',(c.goals||0)+p.goals],['Joueur du match',(c.motm||0)+p.motm],['Minutes',(c.mins||0)+p.mins]].map(([l,v])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
     ${S.heroMode&&p.id===S.hero?`<p class="cnum">⭐ Niveau ${lvlOf(p)} · célébration : ${celebName(celebOf(p))}</p>`:`<p class="cnum">Célébration : ${celebName(celebOf(p))}</p>`}
     <p class="cnum">${nx?`Encore ${nx[2]-pts} points pour la carte ${nx[1]}`:'Carte au niveau maximum !'}</p></div></div></div>
   <p class="hint" style="color:#fff;text-align:center;margin:12px 0 8px">Touche la carte pour la retourner</p>
   <div class="row" style="justify-content:center"><button class="btn go" data-act="closeinfo">Fermer</button></div></div>`;
  m.querySelector('#flip').addEventListener('click',e=>e.currentTarget.classList.toggle('flipped'));
  if(tierIdx(t[0])>=tierIdx('or')) SND.ding();
}

/* ---------- La Gazette : une de journal après chaque match ---------- */
const townOf=n=>String(n).replace(/\s+HC$/,'').replace(/\s+Ducks$/,'').replace(/\s+Sport$/,'');
function buildGazette(M,cnt,motm,heroRes,cupWin){
  const me=S.teams[0], opp=M.opp, H=S.heroMode?heroP():null, win=M.us>M.them||(M.cup&&M.us===M.them&&M.so===0), lose=M.us<M.them||(M.cup&&M.us===M.them&&M.so===1);
  const sc=Object.entries(cnt).map(([id,n])=>[byId(id),n]).sort((a,b)=>b[1]-a[1]);
  const top=sc[0], hat=sc.find(([,n])=>n>=3), heroG=H&&cnt[H.id], gk=byId(S.lineup[0]);
  const T=me.name.toUpperCase(), O=opp.name, pick1=a=>a[Math.floor(R()*a.length)];
  const gctx={T,O,me:me.name,H,win,lose,hat,heroG,gk,top},prevH=new Set((S.gazettes||[]).slice(-4).map(x=>x.head));let head=gazHead(M,gctx);for(let k=0;k<12&&prevH.has(head);k++)head=gazHead(M,gctx);let heroInHead=!!(H&&((hat&&hat[0].id===H.id)||(heroG&&win)));
  const scorersTxt=sc.map(([p,n])=>`${p.name}${n>1?` (${n})`:''}`).join(', ');
  const sub=`Score final ${M.us}-${M.them}${M.soScore?` (tirs au but ${M.soScore})`:''}. ${scorersTxt?`Buts : ${scorersTxt}.`:'Aucun but de notre côté.'}${M.pcg?' Un corner court a fait mouche.':''}${motm?` ${motm.name} est élu joueur du match.`:''}`;
  const photoP=heroG?H:top?top[0]:(win&&M.them===0&&gk&&R()<.6)?gk:(motm||H||gk), celebrating=!!(cnt[photoP.id]);
  const ptype=(lose&&M.cap&&R()<.5)?'rival':(win&&M.us-M.them>=3&&R()<.5)?'team':'player';
  const caption=celebrating?`${first(photoP)} célèbre son but d’un${['glisse','danse'].includes(celebOf(photoP))?'e':''} ${celebName(celebOf(photoP)).replace(/^\S+\s/,'').toLowerCase()}.`:`${first(photoP)} s’est battu jusqu’au bout.`;
  const tb=table().slice(0,8).map((r,i)=>({n:team(r.id).name,p:r.pts,me:r.id===0,i:i+1}));
  const jr=M.cup?null:S.round; // S.round déjà avancé : journée jouée = S.round
  const others=M.cup?[]:(S.fixtures[jr-1]||[]).filter(f=>f.h!==0&&f.a!==0&&f.hs!=null).slice(0,2).map(f=>`${team(f.h).name} ${f.hs}-${f.as} ${team(f.a).name}`);
  const nx=nextMatch(); const next=nx?`${nx.cup?'Coupe · ':''}${nx.home?'contre':'à'} ${team(nx.opp).name}`:'Fin de saison';
  const quotes=win?['Quel esprit d’équipe aujourd’hui !','Les enfants ont tout donné, bravo !','On a bien joué ensemble, c’est ça le hockey !']:lose?['On apprend de chaque match, on reviendra plus forts.','Il faudra travailler nos corners courts.','Tête haute, les efforts étaient là !']:['Un point, c’est toujours bon à prendre.','On aurait pu gagner, mais bravo à tous.'];
  if(M.derby&&!/DERBY/.test(head)) head='DERBY : '+head;
  const lastP=(S.gazettes||[]).slice(-1)[0], paper=pick(PAPERS.filter(x=>!lastP||x!==lastP.paper)), special=!!(M.special||(M.cup&&M.cupStage===2)||hat||M.derby||(win&&M.wasBehind));
  if(heroInHead) unlock('une');
  return {season:S.season,label:M.cup?`Coupe · ${CUPN[M.cupStage]}`:`${LEAGUE[S.div]} · Journée ${jr}`,cat:catOf(),team:{n:me.name,c:me.color},opp:{n:O,c:opp.color},us:M.us,them:M.them,so:M.soScore||null,home:M.home,
    head,sub,caption:ptype==='rival'?`${M.cap.name}, capitaine de ${O}, a fait mal aujourd’hui.`:ptype==='team'?`Toute l’équipe fête la large victoire !`:caption,photo:{id:photoP.id,cel:celebrating?celebOf(photoP):null,type:ptype,team:ptype==='team'?Object.keys(cnt).concat(S.lineup).filter((v,i,a)=>a.indexOf(v)===i).slice(0,4):null,cap:ptype==='rival'?capFig(M,M.cap):null},paper,special,boxes:gazBoxes(M,null,win,lose,H),
    note:heroRes&&H?{n:H.name,v:heroRes.note}:motm?{n:motm.name,v:null}:null,tb,others,next,quote:pick1(quotes)};
}
function wrapText(c,txt,x,y,maxW,lh,maxLines=4){const words=txt.split(' ');let line='',n=0;for(const w of words){const t=line?line+' '+w:w;if(c.measureText(t).width>maxW&&line){c.fillText(line,x,y);y+=lh;line=w;if(++n>=maxLines-1){}}else line=t}if(line)c.fillText(line,x,y);return y+lh}
function loadImg(im){return new Promise(r=>{if(im.complete&&im.naturalWidth)return r();im.onload=()=>r();im.onerror=()=>r();setTimeout(r,800)})}
/* ---------- Gazette : plus de variété ---------- */
const PAPERS=['LA GAZETTE DE {T}','LE PETIT CROSSEUR','L’ÉCHO DU STAMPIA','{T} SPORT HEBDO','LE CRI DU CLUB-HOUSE','LA CROSSE ENCHAÎNÉE'];
const FACTS=['Au hockey, un but ne compte que si le tir part de l’intérieur du cercle.','La balle de hockey pèse à peu près le poids d’une orange.','Une crosse de hockey n’a qu’un seul côté plat : on joue seulement avec celui-là !','Lors d’un corner court, les défenseurs attendent derrière la ligne de fond.','Le gardien est le seul joueur qui peut toucher la balle avec les pieds… dans son cercle.','La Belgique est championne olympique de hockey (Tokyo 2021) !','Un carton vert, c’est 2 minutes hors du terrain ; un jaune, au moins 5.','Il est interdit de lever la crosse au-dessus des épaules de manière dangereuse.','Le hockey se joue sur gazon synthétique souvent mouillé pour que la balle glisse mieux.','Un match de jeunes se joue souvent sur un demi-terrain avec moins de joueurs.'];
const HORO=['Bélier : ton tir du revers va surprendre tout le monde cette semaine.','Taureau : bois de l’eau à la mi-temps, les étoiles l’exigent.','Gémeaux : une une-deux magique t’attend au prochain match.','Cancer : ton gardien sentira le vent tourner… dans le bon sens.','Lion : rugis dans la tribune, ton équipe t’entendra !','Vierge : range ton sac, tes protège-tibias se cachent.','Balance : passe la balle, le partage porte bonheur.','Scorpion : un corner court piquant se prépare.','Sagittaire : vise le petit filet, il t’attend.','Capricorne : un entraînement de plus et tu voleras.','Verseau : ta crosse a des super-pouvoirs ce week-end.','Poissons : glisse comme un poisson entre les défenseurs.'];
const LETTERS=['« Mon petit-fils m’a appris ce qu’était un corner court. Maintenant je crie plus fort que tout le monde ! » — Mamie Josée','« Les frites du club-house méritent aussi une médaille. » — Un supporter affamé','« Qui a encore oublié sa gourde sur le banc ? » — Le coach (agacé)','« J’ai fabriqué une banderole géante. Elle ne rentre pas dans la voiture. » — Kévin, chef des supporters','« Mon chien aboie à chaque but. Il a beaucoup aboyé aujourd’hui ! » — Un voisin du terrain'];
const COACHQ={w:['Quel esprit d’équipe aujourd’hui !','Les enfants ont tout donné, bravo !','On a bien joué ensemble, c’est ça le hockey !','J’ai vu des passes que je n’avais jamais vues !','On savoure ce soir, on travaille dès demain.','Le banc a poussé autant que le terrain !'],l:['On apprend de chaque match, on reviendra plus forts.','Il faudra travailler nos corners courts.','Tête haute, les efforts étaient là !','On a manqué un peu de lucidité devant le but.','Ce n’est qu’un match, la saison est longue !'],d:['Un point, c’est toujours bon à prendre.','On aurait pu gagner, mais bravo à tous.','Match très serré, les deux équipes méritaient de gagner.']};
function gazBoxes(M,g,win,lose,H){const st=M.st||{u:{},o:{}},B=[],me=S.teams[0].name;
  const cand=[()=>({t:'LE CHIFFRE DU MATCH',l:pick([`${st.u.sh||0} tirs pour ${me} contre ${st.o.sh||0} pour ${M.opp.name}.`,`${st.u.pc||0} corner(s) court(s) obtenu(s).`,`${M.feed.length} actions racontées en direct !`,`${Object.values(M.played).filter(x=>x>0).length} joueurs ont foulé la pelouse.`])}),
    ()=>S.mystery&&!S.mystery.solved&&S.mystery.clues.length?({t:'🔍 L’ENQUÊTE DU TROPHÉE',l:S.mystery.clues[S.mystery.clues.length-1]}):null,()=>({t:'LE SAVIEZ-VOUS ?',l:pick(FACTS)}),()=>({t:'L’HOROSCOPE DU HOCKEY',l:pick(HORO)}),()=>({t:'COURRIER DES LECTEURS',l:pick(LETTERS)}),
    ()=>({t:'LE MOT DU COACH',l:`« ${pick(COACHQ[win?'w':lose?'l':'d'])} »`}),
    ()=>S.pres?({t:'LE PRÉSIDENT RÉAGIT',l:`« ${win?'Je suis fier de ce club !':lose?'On garde confiance, j’y crois.':'Il faudra viser plus haut la prochaine fois.'} » — ${S.pres.name}`}):null,
    ()=>M.cap?({t:'LA PHRASE DU RIVAL',l:`« ${win?'La prochaine fois, ce sera différent !':lose?'Je vous l’avais dit !':'Rien n’est réglé entre nous…'} » — ${M.cap.name}, capitaine de ${M.opp.name}`}):null,
    ()=>{const inj=S.players.filter(p=>p.injNew);return inj.length?{t:'L’INFIRMERIE',l:inj.map(p=>`${first(p)} (${p.injT}) : ${p.inj} match(s) d’absence.`).join(' ')}:null},
    ()=>M.tf?{t:'LE BAROMÈTRE',l:M.tf.side==='u'?`🔥 Un temps fort a fait trembler les tribunes !`:`⚠️ ${M.opp.name} a mis une grosse pression à un moment.`}:null,
    ()=>H&&M.h&&M.h.ok?{t:`LE CARNET DE ${first(H).toUpperCase()}`,l:`${M.h.ok} action(s) réussie(s), ${M.h.g} but(s), ${M.h.a} passe(s) décisive(s).`}:null];
  const pool=shuffle(cand.slice()).map(f=>f()).filter(Boolean);return pool.slice(0,2)}
function gazHead(M,ctx){const {T,O,me,H,win,lose,hat,heroG,gk,top}=ctx,d=M.us-M.them;
  if(M.special==='boss')return win?pick([`${T} TERRASSE LE DRAGON !`,`Les Dragons tombent face à ${me} !`,`Ryū vaincu : soirée historique !`]):pick([`Le Dragon était trop fort… cette fois`,`Défaite honorable face aux Dragons`]);
  if(M.special==='euro')return win?pick([`${T} BRILLE EN EUROPE !`,`Exploit européen pour ${me} !`]):pick([`L’Europe s’arrête ici pour ${me}`,`Aventure européenne terminée, mais quelle fierté !`]);
  if(M.cup&&win&&M.cupStage===2)return pick([`${T} REMPORTE LA COUPE !`,`LA COUPE EST POUR ${T} !`,`Soirée de gala : ${me} soulève la coupe !`]);
  if(M.cup&&win)return pick([`Coupe : ${me} file en ${CUPN[M.cupStage+1].toLowerCase()} !`,`Qualification en coupe : on continue !`,`${me} poursuit sa route en coupe`]);
  if(M.cup)return pick([`Fin de l’aventure en coupe face à ${O}`,`La coupe, c’est fini… pour cette année`]);
  if(hat)return pick([`Triplé historique pour ${first(hat[0])} !`,`${first(hat[0])} ×3 : la tribune chavire !`,`Coup du chapeau signé ${first(hat[0])} !`]);
  if(win&&M.wasBehind)return pick([`REMONTADA ! ${me} renverse ${O} !`,`Mené, ${me} ne lâche rien et gagne !`,`Quel retournement contre ${O} !`]);
  if(win&&M.lateWin)return pick([`Victoire au bout du suspense !`,`${me} crucifie ${O} dans les dernières minutes !`]);
  if(heroG&&win)return pick([`${first(H)} fait chavirer ${O} !`,`${first(H)}, héros du jour !`,`${first(H)} met ${O} à genoux !`,`Le show ${first(H)} continue !`,`${first(H)} encore décisif !`]);
  if(win&&d>=4)return pick([`${T} ÉCRASE ${O.toUpperCase()} !`,`Démonstration de ${me} face à ${O}`,`Festival offensif : ${M.us} buts !`,`${O} n’a rien vu venir !`]);
  if(win&&M.them===0)return pick([`Cage inviolée : ${gk?first(gk):'le gardien'} dégoûte ${O}`,`Le mur de ${me} a tenu bon`,`Zéro but encaissé : la défense en béton !`]);
  if(win)return pick([`${me} arrache la victoire face à ${O}`,`Victoire précieuse contre ${O}`,`Trois points de plus pour ${me} !`,`${me} fait plier ${O}`,top?`${first(top[0])} guide ${me} vers la victoire`:`Une victoire collective !`]);
  if(!lose)return M.us===0?pick([`0-0 : les gardiens à l’honneur`,`Aucun but, mais quel combat !`]):pick([`Match nul plein de suspense contre ${O}`,`${me} et ${O} dos à dos`,`Partage des points après un match animé`]);
  if(d<=-4)return pick([`Soirée difficile face à ${O}`,`${O} trop fort ce week-end, on se relève !`]);
  return pick([`Coup dur face à ${O}, mais ${me} y croit`,`${O} plus fort ce week-end`,`Défaite de justesse face à ${O}`,M.cap?`${M.cap.name} fait la différence pour ${O}`:`Il a manqué un petit rien`])}

async function drawGazette(cv,g){
  const W=720,H=1040,c=cv.getContext('2d');cv.width=W;cv.height=H;
  const p=byId(g.photo.id); const fig=p?{...figOf(p),gk:p.pos==='G'&&S.lineup[0]===p.id}:null; const im=fig?spr(g.photo.cel?fig:{...fig,pose:{l:18,s:-40}}):null; if(im) await loadImg(im);
  const SER='Georgia,"Times New Roman",serif';
  c.fillStyle='#f3eddf';c.fillRect(0,0,W,H);
  for(let i=0;i<1400;i++){c.fillStyle=`rgba(120,100,60,${Math.random()*.05})`;c.fillRect(Math.random()*W,Math.random()*H,2,2)}
  c.fillStyle='#1a1a1a';c.textAlign='center';
  c.font=`900 58px ${SER}`;c.fillText((g.paper||'LA GAZETTE DE {T}').replace('{T}',townOf(g.team.n).toUpperCase()),W/2,78,W-50);
  if(g.special){c.save();c.fillStyle='#b3121f';c.translate(W-70,40);c.rotate(.35);c.fillRect(-90,-16,180,32);c.fillStyle='#fff';c.font=`900 15px ${SER}`;c.fillText('ÉDITION SPÉCIALE',0,5);c.restore();c.fillStyle='#1a1a1a'}
  c.fillRect(30,92,W-60,4);c.fillRect(30,100,W-60,1.5);
  c.font=`italic 17px ${SER}`;c.fillText(`Saison ${g.season} · ${g.label} · Hockey ${g.cat} · Prix : 1 sourire`,W/2,124);
  c.fillRect(30,136,W-60,1.5);
  c.font=`900 44px ${SER}`;let y=wrapText(c,g.head,W/2,190,W-60,48,3);
  c.font=`italic 19px ${SER}`;c.fillStyle='#333';y=wrapText(c,g.sub,W/2,y+2,W-90,25,4);
  // photo
  const py=y+6, ph=g.boxes?255:330, px=30, pw=W-60;
  const gr=c.createLinearGradient(0,py,0,py+ph);gr.addColorStop(0,'#2a4a78');gr.addColorStop(.45,'#1D5FAA');gr.addColorStop(1,'#18528F');c.fillStyle=gr;c.fillRect(px,py,pw,ph);
  for(let i=0;i<260;i++){c.fillStyle=`hsl(${Math.random()*360},40%,${55+Math.random()*25}%)`;c.beginPath();c.arc(px+Math.random()*pw,py+8+Math.random()*90,2.4,0,7);c.fill()}
  c.fillStyle='rgba(255,255,255,.85)';c.fillRect(px,py+105,pw,3);
  c.save();c.beginPath();c.rect(px,py,pw,ph);c.clip();const FH=Math.round(ph*.74);
  if(g.photo.type==='team'&&g.photo.team){const ids=g.photo.team.map(byId).filter(Boolean);for(let k=0;k<ids.length;k++){const fi=spr({...figOf(ids[k]),gk:false,pose:{s:40,e:'shout'}});await loadImg(fi);const h=FH*.85,w=h/1.3,fx=W/2+(k-(ids.length-1)/2)*130,fy=py+ph-14;c.drawImage(fi,fx-w/2,fy-h,w,h)}}
  else if(g.photo.type==='rival'&&g.photo.cap){const fi=spr({...g.photo.cap,view:'front',pose:{e:'det'}});await loadImg(fi);const h=FH,w=h/1.3;c.drawImage(fi,W/2-w/2,py+ph-14-h,w,h)}
  else if(im){const h=FH,w=h/1.3,fx=W/2,fy=py+ph-14;if(g.photo.cel)drawCele(c,im,fx,fy,w,h,380,g.photo.cel,1,g.team.c);else c.drawImage(im._c||im,fx-w/2,fy-h,w,h)}
  c.restore();
  c.filter='grayscale(1) contrast(1.1)';c.drawImage(cv,px,py,pw,ph,px,py,pw,ph);c.filter='none';
  c.strokeStyle='#1a1a1a';c.lineWidth=2;c.strokeRect(px,py,pw,ph);
  c.font=`italic 16px ${SER}`;c.fillStyle='#333';c.fillText(g.caption,W/2,py+ph+22,W-60);
  // colonnes
  const cy=py+ph+44;c.fillStyle='#1a1a1a';c.fillRect(30,cy,W-60,1.5);c.fillRect(W/2,cy+10,1.5,H-cy-60);
  c.textAlign='left';c.font=`900 20px ${SER}`;c.fillText('LE SCORE',40,cy+32);
  c.font=`700 30px ${SER}`;c.fillText(`${g.team.n} ${g.us} – ${g.them}`,40,cy+72,W/2-60);c.font=`20px ${SER}`;c.fillText(g.opp.n+(g.so?` (t.a.b. ${g.so})`:''),40,cy+100,W/2-60);
  let ly=cy+128;
  if(g.note){c.font=`900 18px ${SER}`;c.fillText(g.note.v!=null?'LA NOTE DE LA RÉDACTION':'JOUEUR DU MATCH',40,ly);c.font=`18px ${SER}`;c.fillText(g.note.v!=null?`⭐ ${g.note.n} : ${g.note.v}/10`:`⭐ ${g.note.n}`,40,ly+26,W/2-60);ly+=58}
  (g.boxes&&g.boxes.length?g.boxes:[{t:'LE MOT DU COACH',l:`« ${g.quote} »`}]).forEach(bx=>{if(ly>H-150)return;c.font=`900 18px ${SER}`;c.fillText(bx.t,40,ly,W/2-60);c.font=`italic 16px ${SER}`;ly=wrapText(c,bx.l,40,ly+24,W/2-70,20,3)+12});
  ly=Math.min(ly,H-100);
  c.font=`900 20px ${SER}`;c.fillText('PROCHAIN MATCH',40,ly+14);c.font=`18px ${SER}`;c.fillText(g.next,40,ly+40,W/2-60);
  const rx=W/2+18;c.font=`900 20px ${SER}`;c.fillText(g.real?'LES BUTEURS':g.label.startsWith('Coupe')?'LE CLASSEMENT':`CLASSEMENT ${g.label.split(' ·')[0]}`,rx,cy+32);
  c.font=`17px ${SER}`;g.tb.forEach((r,i)=>{const yy=cy+60+i*25;c.font=`${r.me?'700 ':''}17px ${SER}`;c.fillText(`${r.i}. ${r.n}`,rx,yy,W/2-100);c.textAlign='right';c.fillText(g.real?`${r.p} ⚽`:`${r.p} pts`,W-40,yy);c.textAlign='left'});
  if(g.others.length){const oy=cy+60+g.tb.length*25+22;c.font=`900 20px ${SER}`;c.fillText('LES AUTRES RÉSULTATS',rx,oy);c.font=`16px ${SER}`;g.others.slice(0,H-oy-90>40?2:1).forEach((t,i)=>c.fillText(t,rx,oy+26+i*23,W/2-58))}
  c.fillRect(30,H-44,W-60,1.5);c.textAlign='center';c.font=`italic 14px ${SER}`;c.fillText('Hockey Manager Junior · édition imprimée avec amour au club-house',W/2,H-20);
}
function openGazette(i){
  const G=S.gazettes||[]; if(i==null) i=G.length-1; const g=G[i]; if(!g) return;
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="gazbox" role="dialog" aria-modal="true" aria-label="La Gazette">
    <canvas id="gazc" class="gazc"></canvas>
    <div class="row" style="justify-content:center;margin-top:10px">
     ${i>0?`<button class="btn" data-act="gazgo" data-v="${i-1}">◀</button>`:''}
     <button class="btn blue" data-act="gazsave">📤 Partager / enregistrer</button>
     ${i<G.length-1?`<button class="btn" data-act="gazgo" data-v="${i+1}">▶</button>`:''}
     <button class="btn go" data-act="closeinfo">Fermer</button></div></div>`;
  SND.whoosh(); drawGazette($('#gazc'),g);
}
async function saveGazette(){
  const cv=$('#gazc'); if(!cv) return;
  cv.toBlob(async blob=>{if(!blob)return;const file=new File([blob],'gazette.png',{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'La Gazette'});return}}catch(e){}
    const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='gazette.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);toast('📰 Gazette enregistrée')},'image/png');
}
function gazListHTML(){
  const G=S.gazettes||[]; if(!G.length) return '';
  return `<div class="panel" style="margin-top:22px"><h2>📰 La Gazette</h2>${[...G].map((g,i)=>[g,i]).reverse().slice(0,5).map(([g,i])=>`<button class="gazrow" data-act="gazgo" data-v="${i}"><small>${esc(g.label)}</small><b>${esc(g.head)}</b></button>`).join('')}</div>`;
}

