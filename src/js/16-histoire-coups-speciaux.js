/* ---------- mode histoire ---------- */
const CAST={pres:['🎩',()=>S.pres?S.pres.name:'Le président','le président'],adj:['🧢',()=>'Max','entraîneur adjoint'],jour:['📰',()=>'Julie','journaliste de la Gazette'],
  rival:['😤',()=>'Coach Bruno',()=>`entraîneur de ${team(S.story.rival).name}`],inst:['🎒',()=>'Mme Durant','institutrice'],trial:['🧒',()=>S.story.trialName||'Le jeune','joueur à l’essai'],sup:['📣',()=>'Kévin','chef des supporters']};
function pickRival(){const ids=divIds(S.div).filter(id=>id!==0);const w=ids.find(id=>/Wavre|Ottignies|Rixensart|Louvain|Namur/.test(team(id).name));return w??ids.sort((a,b)=>(team(b).att+team(b).def)-(team(a).att+team(a).def))[0]}
function storyInit(){S.story={season:S.season,done:{},rival:pickRival(),trialName:null,trialId:null,trialEnd:null,school:null,derbyRes:null}}
function storyNext(){
  if(!S||S.storyOff) return null;
  if(!S.story||S.story.season!==S.season) storyInit();
  const st=S.story,D=st.done,r=S.round,nm=nextMatch();
  if(!D.intro&&r===0) return 'intro';
  if(st.derbyRes) return 'derbyPost';
  if(st.trialEnd) return 'trialEnd';
  if(st.school&&st.school.done&&!D.schoolPost) return 'schoolPost';
  if(!D.rival&&r>=3&&r<S.fixtures.length) return 'rival';
  if(D.rival&&nm&&!nm.cup&&nm.opp===st.rival&&!D['derby'+r]) return 'derby';
  if(!D.trial&&r>=6&&r<S.fixtures.length-3) return 'trial';
  if(!D.school&&r>=9&&nm&&!nm.cup&&nm.home) return 'school';
  if(!D.final&&r>=12&&r<S.fixtures.length) return 'final';
  if(!D.chant&&r>=2&&!S.chant) return 'chant';
  if(!D.epi&&S.seasonDone) return 'epi';
  return null;
}
function sceneData(id){
  const r=S.round, st=S.story, me=S.teams[0].name, H=S.heroMode?heroP():null, rv=st.rival!=null?team(st.rival).name:'', tb=table(), rank=tb.findIndex(x=>x.id===0)+1, rk=rank===1?'1er':rank+'e';
  switch(id){
    case 'intro':return {t:'Une nouvelle saison commence',l:[['pres',`Bienvenue, coach ! Cette saison, ${me} joue en ${LEAGUE[S.div]}. J’ai confiance en toi.`],['adj','Salut, moi c’est Max, ton adjoint. Je serai là à chaque match pour t’aider.'],['jour',H?`Toute la Gazette a hâte de voir ${first(H)} en action !`:'La Gazette suivra tous vos matchs de près !']]};
    case 'rival':return {t:'Un rival se déclare',l:[['jour',`Scoop ! L’entraîneur de ${rv} a parlé de vous dans la Gazette…`],['rival',`${me} ? Ils n’ont aucune chance contre nous. Le derby, c’est pour nous !`],['adj','On va lui répondre sur le terrain. Les matchs contre eux seront des derbys spéciaux !']]};
    case 'derby':return {t:'Jour de derby !',l:[['sup',`Tout le village est venu ! Le public va chanter pour ${me} !`],['rival','Préparez-vous à perdre…'],['adj',`C’est le derby contre ${rv} : donnez tout, les enfants ! Une victoire remontera le moral de tout le monde.`]]};
    case 'derbyPost':{const w=st.derbyRes==='w',d=st.derbyRes==='d';return {t:w?'Derby gagné !':d?'Derby accroché':'Derby perdu…',l:w?[['jour',`Victoire dans le derby ! Tout ${townOf(me)} fait la fête !`],['rival','Bon… bien joué. Mais on se revoit au match retour !'],['pres','Bravo coach ! La confiance du club est au sommet.']]:d?[['rival','Match nul… vous avez eu de la chance.'],['adj','Un point dans le derby, c’est pas mal. La prochaine fois, on gagne !']]:[['rival','Je vous l’avais dit !'],['adj','Tête haute. On prendra notre revanche, j’en suis sûr.']]}}
    case 'trial':{const pos=pick(['D','M','A']);st.trialPos=pos;st.trialName=st.trialName||pick(['Tom','Nathan','Lucas','Maël','Enzo','Timéo']);return {t:'Un joueur à l’essai',l:[['adj',`Un jeune d’un autre club voudrait jouer avec nous pendant 3 matchs : ${st.trialName}, ${POS[pos].toLowerCase()}.`],['trial','Bonjour coach ! Je peux venir m’entraîner avec vous ?']],c:[['👍 L’accueillir','trialYes'],['Non merci','trialNo']]}}
    case 'trialEnd':{const e=st.trialEnd;return {t:'Au revoir !',l:[['trial',`Merci coach ! ${e.g?`J’ai marqué ${e.g} but${e.g>1?'s':''} avec vous, c’était génial !`:'J’ai appris plein de choses avec vous !'}`],['adj',`${st.trialName} retourne dans son club. Il reviendra peut-être nous voir !`]]}}
    case 'school':return {t:'Visite de l’école',l:[['inst','Bonjour coach ! Toute ma classe viendra voir votre prochain match à domicile !'],['adj','Défi : marquer au moins 3 buts devant les enfants !']]};
    case 'schoolPost':{const ok=st.school.ok;return {t:ok?'Défi réussi !':'Défi manqué',l:ok?[['inst','Les enfants ont adoré ! Ils veulent tous faire du hockey maintenant !'],['adj','3 buts ou plus : défi réussi, bravo !']]:[['inst','Les enfants se sont bien amusés quand même !'],['adj','Pas 3 buts cette fois, mais on a bien joué.']]}}
    case 'final':return {t:'La dernière ligne droite',l:[['pres',`Plus que ${S.fixtures.length-r} match${S.fixtures.length-r>1?'s':''} ! On est ${rk} de ${LEAGUE[S.div]}. ${rank<=2&&S.div>0?'La montée est toute proche !':rank===1?'Le titre est à portée de crosse !':'Chaque point compte !'}`],['adj','Pensez à faire souffler les joueurs fatigués. On y va ensemble !']]};
    case 'chant':return {t:'Les supporters s’organisent',l:[['sup',`Salut coach ! Avec les parents, on voudrait un vrai chant pour ${me}.`],['adj','Enregistre votre chant avec le bouton 📣 : la tribune le reprendra pendant les matchs !']],c:[['📣 Créer le chant','chantGo'],['Plus tard','none']]};
    case 'epi':{const r2=(S.palmares||[]).slice(-1)[0]||{};return {t:'Fin de saison',l:[['jour',`Saison ${S.season} terminée : ${me} finit ${rk} de ${LEAGUE[S.div]}${r2.cup==='win'?' et gagne la coupe':''} !`],['pres',r2.move==='up'?'Une montée ! Je suis fier de toi, coach.':r2.rank===1?'Champions ! Quelle saison !':'Merci pour cette saison, coach. On repart encore plus fort !'],['adj','Les joueurs ont grandi. Vivement la saison prochaine !']]}}
  }
  return null;
}
function openScene(id){
  const d=sceneData(id); if(!d){S.story.done[id]=true;return}
  const who=k=>{const c=CAST[k];return [c[0],typeof c[1]==='function'?c[1]():c[1],typeof c[2]==='function'?c[2]():c[2]]};
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box small scene" role="dialog" aria-modal="true" aria-label="Histoire">
   <p class="scene-t">📖 ${esc(d.t)}</p>
   ${d.l.map(([k,txt],i)=>{const [em,nm,role]=who(k);return `<div class="sline" style="animation-delay:${i*.45}s"><span class="sav">${em}</span><div class="sbub"><b>${esc(nm)}</b><small> · ${esc(role)}</small><p>${esc(txt)}</p></div></div>`}).join('')}
   <div class="row" style="justify-content:flex-end;margin-top:10px">${d.c?d.c.map(([l,a])=>`<button class="btn ${a==='none'||a==='trialNo'?'':'go'}" data-act="scene" data-v="${id}|${a}">${esc(l)}</button>`).join(''):`<button class="btn" data-act="storyoff">Couper l’histoire</button><button class="btn go" data-act="scene" data-v="${id}|ok">Continuer ▶</button>`}</div></div>`;
  SND.ding();
}
function sceneDone(id,a){
  const st=S.story; if(id==='derby') st.done['derby'+S.round]=true; else st.done[id]=true;
  if(id==='derbyPost'){const w=st.derbyRes==='w';if(w){S.players.forEach(p=>p.moral=clamp(moralOf(p)+8,10,100));if(S.pres)S.pres.conf=clamp(S.pres.conf+8,0,100);const H=heroP();if(H&&S.heroMode)H.xp=(H.xp||0)+30;unlock('derby')}else if(st.derbyRes==='l')S.players.forEach(p=>p.moral=clamp(moralOf(p)-4,10,100));st.derbyRes=null}
  if(id==='trialEnd') st.trialEnd=null;
  if(id==='school') st.school={active:true};
  if(id==='schoolPost') st.school.shown=true;
  if(a==='trialYes') trialJoin();
  save(); closeModal(); render();
  if(a==='chantGo') openChant();
}
function trialJoin(){
  const st=S.story, pos=st.trialPos||'M', b=Math.round(S.players.reduce((s,p)=>s+ovr(p),0)/S.players.length)+rint(0,4), bias={D:{def:10},M:{tech:8},A:{att:10}}[pos];
  const k=x=>clamp(b+rint(-4,4)+(bias[x]||0)-6,35,92), used=new Set(S.players.map(p=>p.num));let num=30;while(used.has(num))num++;
  const p={id:'tr'+S.season+'_'+rint(100,999),name:st.trialName,num,pos,att:k('att'),def:k('def'),vit:k('vit'),tech:k('tech'),energy:100,goals:0,mins:0,apps:0,motm:0,hist:[],trial:true,trialLeft:3,moral:85};
  p.base={att:p.att,def:p.def,vit:p.vit,tech:p.tech}; S.players.push(p); st.trialId=p.id;
  if(S.squad.length<SQUAD_MAX) S.squad.push(p.id); else {const out=S.squad.filter(id=>!S.lineup.includes(id)).pop(); if(out) S.squad[S.squad.indexOf(out)]=p.id}
  toast(`🧒 ${p.name} rejoint l’équipe pour 3 matchs !`);
}
function storyAfterMatch(M,cnt){
  const st=S.story; if(!st||S.storyOff) return;
  if(M.derby) st.derbyRes=M.us>M.them?'w':M.us<M.them?'l':'d';
  if(st.school&&st.school.active&&!st.school.done&&!M.cup){st.school.done=true;st.school.active=false;st.school.ok=M.us>=3;if(st.school.ok){unlock('ecole');S.players.forEach(p=>p.moral=clamp(moralOf(p)+5,10,100))}}
  const tp=st.trialId&&byId(st.trialId);
  if(tp){tp.trialLeft--;if(tp.trialLeft<=0){st.trialEnd={g:tp.goals};S.players=S.players.filter(p=>p.id!==tp.id);S.squad=S.squad.filter(id=>id!==tp.id);if(S.lineup.includes(tp.id))S.lineup=autoLineup(S.squad.length>=NB?S.squad:S.players.map(p=>p.id));ensurePC();st.trialId=null}}
}
function storyCheck(){if(ui.tab!=='club'||!S)return;if(navigator.webdriver&&!/story/.test(location.search))return;setTimeout(()=>{const m=$('#modal');if(document.querySelector('.cmk')||!m.hidden||ui.match||ui.tab!=='club')return;const id=storyNext();if(id)openScene(id)},700)}

/* ---------- coups spéciaux des capitaines et rivalités ---------- */
const SPECIALS={
 tornade:{n:'Frappe Tornade',ic:'🌪️',t:'att',col:'#5ad1ff',d:'Un tir surpuissant qui tourbillonne'},
 meteore:{n:'Lob Météore',ic:'☄️',t:'att',col:'#ff7a2e',d:'Un tir lobé qui retombe en flammes'},
 fantome:{n:'Dribble Fantôme',ic:'👻',t:'mid',col:'#c9b6ff',d:'Efface toute la défense puis frappe'},
 eclair:{n:'Passe Éclair',ic:'⚡',t:'mid',col:'#ffe14d',d:'Une passe fulgurante pour un but assuré'},
 acier:{n:'Mur d’Acier',ic:'🛡️',t:'def',col:'#b0bec5',d:'Un tacle infranchissable, puis contre-attaque'},
 aimant:{n:'Crosse Aimant',ic:'🧲',t:'def',col:'#ff5a7a',d:'Intercepte la balle à coup sûr'},
 titan:{n:'Main de Titan',ic:'🖐️',t:'save',col:'#ffd21f',d:'Le gardien arrête l’impossible'}};
const SPEC_NEED=3;
function heroSpec(alt){const H=heroP();if(!H)return null;S.heroSpec=S.heroSpec||{};let k=S.heroSpec.k;if(!k||!SPECIALS[k])k={A:'tornade',M:'fantome',D:'acier',G:'titan'}[H.pos]||'tornade';
  if(alt){k=S.heroSpec.k2&&SPECIALS[S.heroSpec.k2]?S.heroSpec.k2:(['def','save'].includes(SPECIALS[k].t)?'tornade':'acier')}
  const t=typeof specTier==='function'?specTier():0,nm=(alt?'':(S.heroSpec.name||'').trim())||SPECIALS[k].n;return {k,...SPECIALS[k],name:nm+(t>=16?' ULTIME':''),alt:!!alt}}
const specFits=(k,type,inside=true)=>{const t=SPECIALS[k].t;if(k==='tornade'||k==='meteore')return type==='att'&&inside;return type==='save'?t==='save':type==='def'?t==='def':(type==='att'||type==='mid')&&(t==='att'||t==='mid')};
const specNeed=M=>M&&M.pil&&S.pilot!==false&&S.engine!=='classic'?5:SPEC_NEED;
const specReady=M=>M&&(M.hs||0)>=specNeed(M);
function joyHud(){return `<button class="joytog" data-act="joytog" title="Actions au joystick">${joyOn()?'🎮':'🔘'}</button>`}
function capHud(M){if(!M||!M.cap)return '';const r=RSPEC[M.cap.spec];return `<span id="capc" class="${(M.oc||0)>=3?'hot':''}">😤 ${esc(M.cap.name)} ${r.ic} ${Math.min(M.oc||0,3)}/3</span>`}
function specHud(M){const sp=heroSpec();if(!sp||!heroOn())return '';const r=specReady(M);return `<span id="hspec" class="${r?'ready':''}">${sp.ic} ${r?'Coup spécial prêt !':`${Math.min(M.hs||0,specNeed(M))}/${specNeed(M)}`}</span>`}
function specHudRefresh(M){const cc=$('#capc');if(cc&&M.cap){const r=RSPEC[M.cap.spec];cc.className=(M.oc||0)>=3?'hot':'';cc.textContent=`😤 ${M.cap.name} ${r.ic} ${Math.min(M.oc||0,3)}/3`}const e=$('#hspec');if(!e)return;const sp=heroSpec(),r=specReady(M);e.className=r?'ready':'';e.textContent=`${sp.ic} ${r?'Coup spécial prêt !':`${Math.min(M.hs||0,specNeed(M))}/${specNeed(M)}`}`}
/* le coup spécial du joueur ⭐ réussi : déroulé garanti */
function specFrames(M,hm,sp){
  const H=heroP(),h=first(H),st=M.st,n=hm.n||2,F=[],fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:M.min},x));let goal=false;
  M.h.ok++;unlock('special');missionEv('spec');
  if(sp.k==='tornade'||sp.k==='meteore'){st.u.sh++;M.us++;M.scorers.push(H.id);M.h.g++;goal=true;
    fr([84,50],`${sp.ic} ${sp.name.toUpperCase()} !`,'hero',1,{who:H.id});fr([97,50],`BUT ! ${h} marque grâce à « ${sp.name} » !`,'goal',2.8,{who:H.id,goal:'u'})}
  else if(sp.k==='fantome'){st.u.sh++;M.us++;M.scorers.push(H.id);M.h.g++;goal=true;
    fr([74,40],`${sp.ic} ${sp.name.toUpperCase()} ! ${h} disparaît…`,'hero',.9,{who:H.id});fr([86,60],`…et réapparaît derrière toute la défense !`,'',.9,{who:H.id});fr([97,50],`BUT ! ${h} marque après « ${sp.name} » !`,'goal',2.8,{who:H.id,goal:'u'})}
  else if(sp.k==='eclair'){const b=pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G'));st.u.sh++;M.us++;M.scorers.push(b.id);M.h.a++;goal=true;
    fr([84,rint(38,62)],`${sp.ic} ${sp.name.toUpperCase()} ! La balle file vers ${first(b)} !`,'hero',1,{who:b.id});fr([97,50],`BUT de ${first(b)} ! « ${sp.name} » de ${h} !`,'goal',2.8,{who:b.id,goal:'u'})}
  else if(sp.k==='acier'||sp.k==='aimant'){M.h.rec++;
    fr(oPos(n,40),`${sp.ic} ${sp.name.toUpperCase()} ! ${h} récupère la balle !`,'hero',1.2,{who:H.id});fr([55,50],`${h} lance la contre-attaque !`,'hero',.8,{who:H.id,heroMoment:'mid',n})}
  else {M.h.sv++;st.o.sh++;fr([6,50],`${sp.ic} ${sp.name.toUpperCase()} ! ${h} arrête l’impossible !`,'',1.6,{who:H.id})}
  return {F,goal};
}
/* capitaines adverses */
const RSPEC=[['Frappe Tornade','🌪️'],['Lob Météore','☄️'],['Dribble Fantôme','👻'],['Passe Éclair','⚡'],['Tir Boomerang','🪃'],['Frappe du Dragon','🐉'],['Revers Tonnerre','🌩️'],['Slalom Serpent','🐍'],['Flèche Polaire','❄️'],['Frappe Volcan','🌋'],['Tir Comète','💫'],['Crochet Mirage','🌀'],['Push Cyclone','🌊'],['Frappe Fusée','🚀'],['Déviation Laser','🔦'],['Tir Arc-en-ciel','🌈'],['Frappe Séisme','💥'],['Dribble Ninja','🥷'],['Tir Faucon','🦅'],['Frappe Lune','🌙'],['Tir Fantasma','🎭'],['Frappe Samouraï','⚔️'],['Tir Tigre','🐯'],['Frappe Étoile','⭐'],['Lob Plume','🪶']].map(([n,ic])=>({n,ic}));
const CAP_NAMES=['Max','Victor','Jules','Nathan','Théo','Gabriel','Raphaël','Sacha','Mathis','Elio','Côme','Robin','Malo','Noam','Timothée','Oscar','Aaron','Lenny','Léandre','Marius'];
const capLine=(cap)=>{const n=RSPEC[cap.spec].n;return [`Personne n’a jamais arrêté « ${n} » !`,`Prépare-toi : « ${n} » arrive !`,`Cette fois, « ${n} » va faire la différence !`,`Tu vas découvrir « ${n} »…`][(cap.num+cap.spec)%4]};
function capOf(id){S.caps=S.caps||{};if(S.caps[id]&&typeof S.caps[id].spec!=='number')delete S.caps[id];if(!S.caps[id]){const t=team(id),h=(hsh(t.name+'capitaine')>>>0),ks=['tornade','meteore','fantome','eclair'];
  S.caps[id]={name:CAP_NAMES[h%CAP_NAMES.length],num:[7,8,9,10,11][(h>>>3)%5],spec:(id-1+RSPEC.length)%RSPEC.length,seed:'cap'+t.name,look:{hair:(h>>>7)%8,hc:(h>>>9)%HAIRX.length,skin:(h>>>11)%SKINX.length,eye:(h>>>13)%EYES.length,face:['cool','det','smile'][(h>>>15)%3]}}}
  return S.caps[id]}
function capFig(M,cap){return {color:M.opp.color,num:cap.num,gk:false,seed:cap.seed,look:cap.look,nm:cap.name.toUpperCase()}}
function riv(id){S.riv=S.riv||{};return S.riv[id]=S.riv[id]||{m:0,w:0,d:0,l:0,blk:0,conc:0,heat:0}}
function rivalSpecial(M){setTimeout(()=>tip('rival'),5200);
  const cap=M.cap,si=(cap.spec2!=null&&M.capUses%2===0)?cap.spec2:cap.spec,sp=RSPEC[si],R0=riv(M.opp.id),line=capLine(cap);S.seen=S.seen||{};S.seen['r'+si]=1;
  say(M.min,`⚔️ ${cap.name}, capitaine de ${M.opp.name}, déclenche ${sp.ic} « ${sp.n} » !`,'foul');
  const after=()=>{
    if(heroOn()&&!M.fast){const H=heroP();ui.hm={type:'def',n:2,phase:'choose',counter:true};
      const el=document.createElement('div');el.className='sheet';el.id='sheet';
      el.innerHTML=`<div class="sheetin"><div class="row" style="justify-content:space-between"><b class="who">⚔️ ${esc(first(H))} contre ${esc(cap.name)}</b></div><p class="sit">Bloque « ${esc(sp.n)} » de ${esc(cap.name)} ! Zone minuscule et curseur rapide : il faut un timing parfait…</p><div class="choices"><button class="btn spec" data-hero="counter" data-s="${H.pos==='G'?'def':'def'}">⚔️ Contrer !<small>Défense ${H.def}</small></button></div></div>`;
      document.body.appendChild(el);SND.ding();sheetReserve()}
    else{const goal=R()<.55;M.st.o.sh++;if(goal){M.them++;R0.conc++}
      M.q=[{b:goal?[2,50]:[8,45],t:goal?`${cap.name} marque grâce à « ${sp.n} »…`:`« ${sp.n} » de ${cap.name} est arrêté !`,c:goal?'bad':'',d:goal?2:1.3,min:M.min,oi:goal?2:null,goal:goal?'o':null}];M.running=true;loop()}
  };
  cutIn(capFig(M,cap),false,`${cap.name} : ${line}`,after,{ono:sp.n.toUpperCase()+' !',noEnd:true,aura:'#ff5a7a',rival:true,fx:fxRec(sp),noImpact:true});
}
function counterFrames(M,ok,touched){
  const H=heroP(),h=first(H),cap=M.cap,sp=RSPEC[cap.spec],R0=riv(M.opp.id),F=[],fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:M.min},x));M.st.o.sh++;
  if(ok){M.h.ok++;H.pos==='G'?M.h.sv++:M.h.rec++;R0.blk++;R0.heat=Math.min(100,R0.heat+12);unlock('rival');const H2=heroP();H2.xp=(H2.xp||0)+25;
    fr([12,50],`⚔️ ${h} bloque « ${sp.n} » de ${cap.name} ! Incroyable !`,'goal',1.8,{who:H.id});onoPush('BLOQUÉ !',8,RGZ,true)}
  else{M.h.ko++;M.them++;R0.conc++;fr([2,50],touched?`${h} touche la balle… mais « ${sp.n} » de ${cap.name} est trop puissant : but !`:`${cap.name} marque grâce à « ${sp.n} »…`,'bad',2,{oi:M.capIdx||2,goal:'o',valid:true})}
  return F;
}
function capPortrait(o){const hs=shHS(lookParts(o));if(STYLE==='cartoon'){const hc=189-(189-62)*hs,r=33*hs;return figToon({...o,view:'front',pose:{e:'det'}}).replace('viewBox="-33 -24 166 216"',`viewBox="${(50-r*1.3).toFixed(1)} ${(hc-r*1.8).toFixed(1)} ${(r*2.7).toFixed(1)} ${(r*3.05).toFixed(1)}"`)}const hc=187-(187-31)*hs;return figShonen({...o,view:'front',pose:{e:'det'}}).replace('viewBox="-33 -24 166 216"',`viewBox="16 ${(hc-39).toFixed(1)} 68 76"`)}
function openRivals(){
  const ids=[...new Set(divIds(S.div).filter(id=>id!==0).concat(Object.keys(S.riv||{}).map(Number)))];
  const list=ids.map(id=>{const cap=capOf(id),R0=riv(id),t=team(id),sp=RSPEC[cap.spec];return {id,cap,R0,t,sp}}).sort((a,b)=>b.R0.heat-a.R0.heat||b.R0.m-a.R0.m);
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box fit rivbox" role="dialog" aria-modal="true" aria-label="Rivaux">
   <div class="row" style="justify-content:space-between;flex:none"><h2 style="font-size:24px">⚔️ Les capitaines rivaux</h2><button class="btn go" data-act="closeinfo">Fermer</button></div>
   <p class="hint" style="flex:none;margin:4px 0 8px">Chaque capitaine a son coup spécial. Il le déclenche quand son équipe enchaîne les attaques : à toi de le contrer !</p>
   <div class="rivlist">${list.map(({id,cap,R0,t,sp})=>`<div class="rivc" style="--rc:${t.color}"><div class="rivp">${capPortrait({color:t.color,num:cap.num,seed:cap.seed,look:cap.look})}</div>
     <div class="rivi"><b>${esc(cap.name)}</b> <small>capitaine de ${esc(t.name)} · n°${cap.num}</small><div class="rivs">${sp.ic} ${esc(sp.n)}</div><q>${esc(capLine(cap))}</q>
     ${rivTalHTML(id)}${capOf(id).story?`<div class="rivr">🆕 ${esc(capOf(id).story)}</div>`:''}<div class="rivr">${tierChip(rivTier(id))} Niveau ${rivLvl(id)} · ${['Inconnu','Premier duel','Revanche','Respect','Respect'][rivStage(R0)]} · 🏆 ${R0.hold==='u'?'trophée chez Grez':R0.hold==='o'?'trophée chez eux':'trophée en jeu'}</div><div class="rivr">${R0.m?`${R0.w}V ${R0.d}N ${R0.l}D · tes contres : ${R0.blk} · ses buts sur son coup : ${R0.conc} · ses contres sur ton coup : ${R0.capBlk||0}`:'Pas encore affronté'}</div>
     <div class="xp"><i><b style="width:${R0.heat}%;background:var(--hot)"></b></i><small>Rivalité ${R0.heat}</small></div></div></div>`).join('')}</div></div>`;
}

/* ---------- effets spéciaux des coups spéciaux (scène plein écran dessinée) ---------- */
const FXR={tornade:{path:'spiral',trail:'wind',actor:'🌪️',bg:'#0b2533',col:'#5ad1ff'},meteore:{path:'lob',trail:'fire',ball:'☄️',bg:'#2a0d04',col:'#ff7a2e',erupt:false},
 fantome:{path:'zig2',trail:'ghost',ghosts:true,bg:'#1a1430',col:'#c9b6ff'},eclair:{path:'zigzag',trail:'electric',bolts:true,bg:'#07071c',col:'#ffe14d'},
 acier:{def:'wall',bg:'#1d232b',col:'#b0bec5'},aimant:{def:'magnet',bg:'#2a0b14',col:'#ff5a7a'},titan:{def:'hand',bg:'#2a2205',col:'#ffd21f'}};
const FXE={'🌪️':FXR.tornade,'☄️':FXR.meteore,'👻':FXR.fantome,'⚡':FXR.eclair,'🪃':{path:'curve',actor:'🪃',trail:'wind'},'🐉':{path:'straight',actor:'🐉',trail:'fire'},'🌩️':{path:'zigzag',bolts:true,trail:'electric'},
 '🐍':{path:'snake',actor:'🐍',trail:'green'},'❄️':{path:'straight',trail:'ice',shards:true},'🌋':{path:'lob',trail:'fire',erupt:true},'💫':{path:'curve',trail:'star'},'🌀':{path:'straight',mirage:true,trail:'wind'},
 '🌊':{path:'wave',trail:'water'},'🚀':{path:'straight',ball:'🚀',trail:'fire'},'🔦':{path:'straight',laser:true,trail:'electric'},'🌈':{path:'lob',trail:'rainbow'},'💥':{path:'straight',shake:true,cracks:true,trail:'fire'},
 '🥷':{path:'zig2',smoke:true,actor:'🥷',trail:'smoke'},'🦅':{path:'curve',actor:'🦅',trail:'wind'},'🌙':{path:'lob',moon:true,trail:'star'},'🎭':{path:'zig2',mirage:true,actor:'🎭',trail:'ghost'},
 '⚔️':{path:'straight',slash:true,trail:'wind'},'🐯':{path:'straight',claws:true,actor:'🐯',trail:'fire'},'⭐':{path:'curve',trail:'star',burst:true},'🪶':{path:'lob',feathers:true,trail:'wind'}};
function fxRec(sp){let r=(sp.k&&FXR[sp.k])||FXE[sp.ic]||{path:'straight',trail:'fire'};if(sp.k&&SPECIALS[sp.k]&&!sp.alt&&typeof customSpec==='function'&&customSpec()&&!r.def)r=customFxRec(r);return {bg:'#120d1e',col:'#ff5a7a',...r,boost:!!(sp.k&&SPECIALS[sp.k]&&typeof specTier==='function'&&specTier()>=10)}}
function fxRun(cv,rec,opt={}){
  const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');c.scale(dpr,dpr);
  const t0=performance.now(),DUR=1900,A=[W*.16,H*.8],G=[W*.84,H*.3],trail=[],parts=[];let spawn=0,done=false;
  const nx=-(G[1]-A[1]),ny=G[0]-A[0],nl=Math.hypot(nx,ny),px=nx/nl,py=ny/nl;
  const pos=u=>{const l=[A[0]+(G[0]-A[0])*u,A[1]+(G[1]-A[1])*u],k=(1-u);let o=0,dx=0,dy=0;
    switch(rec.path){case 'lob':dy=-Math.sin(u*Math.PI)*H*.5;break;case 'spiral':dx=Math.cos(u*20)*70*k;dy=Math.sin(u*20)*70*k;break;
      case 'zigzag':o=(Math.abs(((u*6)%2)-1)*2-1)*55*k;break;case 'zig2':o=Math.sign(Math.sin(u*Math.PI*5))*70*k;break;case 'curve':o=Math.sin(u*Math.PI)*H*.28;break;
      case 'snake':o=Math.sin(u*Math.PI*6)*45;break;case 'wave':o=Math.sin(u*Math.PI*4)*65;break;default:o=Math.sin(u*Math.PI)*25}
    return [l[0]+px*o+dx,l[1]+py*o+dy]};
  const emo=(e,x,y,s,a=1,rot=0)=>{c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.font=`${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(e,0,0);c.restore()};
  const frame=now=>{
    if(done||!document.body.contains(cv))return;const T=Math.min(1,(now-t0)/DUR),u=clamp((T-.12)/.8,0,1)*(opt.noImpact?.85:1);
    c.save();if(rec.shake&&T>.3){c.translate((R()-.5)*14,(R()-.5)*14)}
    c.fillStyle=rec.bg;c.fillRect(-20,-20,W+40,H+40);
    c.strokeStyle=rec.col;c.globalAlpha=.35;for(let i=0;i<40;i++){const a=i/40*Math.PI*2+T*.6;c.lineWidth=2+(i%3);c.beginPath();c.moveTo(G[0]+Math.cos(a)*60,G[1]+Math.sin(a)*60);c.lineTo(G[0]+Math.cos(a)*Math.max(W,H),G[1]+Math.sin(a)*Math.max(W,H));c.stroke()}c.globalAlpha=1;
    if(rec.moon)emo('🌙',W*.78,H*.16,Math.min(W,H)*.35,.9);
    if(rec.def){ /* coups défensifs */
      const B=[W*.36,H*.58],S0=[W*.92,H*.22],v=Math.min(1,T/.55),bp=[S0[0]+(B[0]-S0[0])*v,S0[1]+(B[1]-S0[1])*v];
      if(rec.def==='wall'){const h=Math.min(1,Math.max(0,(T-.25)/.2));c.fillStyle='#8a96a3';c.strokeStyle='#000';c.lineWidth=4;const wx=B[0]-40,wy=B[1]-H*.35*h;c.fillRect(wx,wy,34,H*.4*h);c.strokeRect(wx,wy,34,H*.4*h);c.fillStyle='#cfd8dc';for(let k=0;k<6;k++){c.beginPath();c.arc(wx+17,wy+20+k*H*.06,4,0,7);c.fill()}}
      if(rec.def==='magnet'){emo('🧲',B[0]-30,B[1],90,1,-.6);c.strokeStyle=rec.col;c.lineWidth=3;for(let k=0;k<3;k++){c.beginPath();c.arc(B[0]-30,B[1],50+k*30+((T*200)%30),-.9,.9);c.stroke()}}
      if(rec.def==='hand'){emo('🖐️',B[0]-10,B[1],60+200*Math.min(1,T/.5),1)}
      const stop=T>.55;const bb=stop?[B[0]+20+(rec.def==='wall'?-Math.sin((T-.55)*8)*30:0),B[1]+(rec.def==='wall'?-(T-.55)*80:0)]:bp;
      trail.push(bb);if(trail.length>14)trail.shift();trail.forEach((q,i)=>{c.globalAlpha=i/trail.length*.5;c.fillStyle=rec.col;c.beginPath();c.arc(q[0],q[1],10*i/trail.length,0,7);c.fill()});c.globalAlpha=1;
      c.fillStyle='#FFD21F';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.arc(bb[0],bb[1],16,0,7);c.fill();c.stroke();
      if(stop&&T<.75){c.strokeStyle='#fff';c.lineWidth=4;for(let k=0;k<10;k++){const a=k/10*Math.PI*2;c.beginPath();c.moveTo(bb[0]+Math.cos(a)*26,bb[1]+Math.sin(a)*26);c.lineTo(bb[0]+Math.cos(a)*(46+(T-.55)*200),bb[1]+Math.sin(a)*(46+(T-.55)*200));c.stroke()}}
    } else {
      if(rec.erupt){spawn+=1;if(spawn%2===0)parts.push({x:R()*W,y:H+10,vx:(R()-.5)*2,vy:-6-R()*6,e:null,col:R()<.5?'#ff5a00':'#ffd21f',s:6+R()*10,l:1})}
      if(rec.feathers&&R()<.3)parts.push({x:R()*W,y:-20,vx:(R()-.5),vy:1.5+R(),e:'🪶',s:30,l:1,rot:R()*6});
      if(rec.cracks&&T>.3){c.strokeStyle='#fff';c.lineWidth=3;for(let k=0;k<7;k++){const a=k/7*Math.PI*2+.3;c.beginPath();c.moveTo(W/2,H/2);let x=W/2,y=H/2;for(let j=0;j<5;j++){x+=Math.cos(a+(j%2?.4:-.4))*W*.08;y+=Math.sin(a+(j%2?.4:-.4))*W*.08;c.lineTo(x,y)}c.stroke()}}
      const b=pos(u);trail.push(b);if(trail.length>22)trail.shift();
      if(rec.laser&&u>0){c.strokeStyle='rgba(255,60,60,.9)';c.lineWidth=18;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(b[0],b[1]);c.stroke();c.strokeStyle='#fff';c.lineWidth=6;c.stroke()}
      if(rec.mirage)[-1,1].forEach(s=>{c.globalAlpha=.45;c.fillStyle='#FFD21F';c.beginPath();c.arc(b[0]+px*s*50,b[1]+py*s*50,15,0,7);c.fill();c.globalAlpha=1});
      if(rec.ghosts&&u>0&&u<1&&(spawn++)%7===0)parts.push({x:b[0],y:b[1],vx:0,vy:-.6,e:'👻',s:70,l:1});
      if(rec.smoke&&u>0&&(spawn++)%4===0)parts.push({x:b[0],y:b[1],vx:(R()-.5)*2,vy:-.5,e:null,col:'rgba(180,180,190,.7)',s:24+R()*20,l:1,grow:1});
      if(rec.shards&&u>0&&R()<.6)parts.push({x:b[0],y:b[1],vx:(R()-.5)*6,vy:(R()-.5)*6,e:'❄️',s:22,l:1});
      if(rec.bolts&&u>0){c.strokeStyle='#fff';c.lineWidth=3;for(let k=0;k<2;k++){let x=b[0]+(R()-.5)*120,y=0;c.beginPath();c.moveTo(x,y);while(y<b[1]){x+=(R()-.5)*40;y+=30;c.lineTo(x,y)}c.lineTo(b[0],b[1]);c.stroke()}}
      /* traînée */
      trail.forEach((q,i)=>{const k=i/trail.length;c.globalAlpha=k*.85;
        switch(rec.trail){case 'fire':c.fillStyle=`hsl(${20+k*30},100%,${50+k*20}%)`;c.beginPath();c.arc(q[0],q[1],6+k*20,0,7);c.fill();break;
          case 'ice':c.fillStyle=`rgba(180,230,255,${k})`;c.beginPath();c.arc(q[0],q[1],5+k*14,0,7);c.fill();break;
          case 'electric':if(i){c.strokeStyle=i%2?'#fff':rec.col;c.lineWidth=2+k*5;c.beginPath();c.moveTo(trail[i-1][0]+(R()-.5)*8,trail[i-1][1]+(R()-.5)*8);c.lineTo(q[0],q[1]);c.stroke()}break;
          case 'rainbow':c.fillStyle=`hsl(${i*18},90%,60%)`;c.beginPath();c.arc(q[0],q[1],8+k*12,0,7);c.fill();break;
          case 'star':emo('✦',q[0]+(R()-.5)*20,q[1]+(R()-.5)*20,10+k*18,k);break;
          case 'water':c.fillStyle=`rgba(80,170,255,${k})`;c.beginPath();c.arc(q[0],q[1],6+k*16,0,7);c.fill();break;
          case 'ghost':c.fillStyle=`rgba(200,180,255,${k*.6})`;c.beginPath();c.arc(q[0],q[1],8+k*16,0,7);c.fill();break;
          case 'green':c.fillStyle=`rgba(90,220,120,${k})`;c.beginPath();c.arc(q[0],q[1],5+k*14,0,7);c.fill();break;
          case 'smoke':c.fillStyle=`rgba(160,160,170,${k*.6})`;c.beginPath();c.arc(q[0],q[1],8+k*18,0,7);c.fill();break;
          default:if(i){c.strokeStyle=`rgba(255,255,255,${k})`;c.lineWidth=2+k*8;c.beginPath();c.moveTo(trail[i-1][0],trail[i-1][1]);c.lineTo(q[0],q[1]);c.stroke()}}});
      c.globalAlpha=1;
      parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.l-=.012;if(p.grow)p.s+=.6;if(p.e)emo(p.e,p.x,p.y,p.s,Math.max(0,p.l),p.rot||0);else{c.globalAlpha=Math.max(0,p.l);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill();c.globalAlpha=1}});
      for(let i=parts.length-1;i>=0;i--)if(parts[i].l<=0)parts.splice(i,1);
      if(rec.actor&&u>0)emo(rec.actor,b[0]-px*-10-60,b[1]-40,Math.min(W,H)*.22,.95,rec.path==='spiral'?T*8:0);
      if(rec.slash&&T>.45&&T<.75){c.strokeStyle='#fff';c.lineWidth=14;c.beginPath();c.moveTo(W*.1,H*.15);c.lineTo(W*.9,H*.85);c.stroke();c.strokeStyle=rec.col;c.lineWidth=5;c.stroke()}
      if(rec.claws&&T>.5)for(let k=0;k<3;k++){c.strokeStyle='#ff3b3b';c.lineWidth=10;c.beginPath();c.moveTo(W*.3+k*40,H*.25);c.lineTo(W*.5+k*40,H*.7);c.stroke()}
      if(rec.boost&&u>0)for(let k=0;k<5;k++)emo(pick(['✨','⭐','💫']),b[0]+(R()-.5)*120,b[1]+(R()-.5)*120,18+R()*16,.8);
      if(rec.ball)emo(rec.ball,b[0],b[1],64,1,Math.atan2(G[1]-A[1],G[0]-A[0])+(rec.ball==='🚀'?Math.PI/4:0));
      else{const g=c.createRadialGradient(b[0],b[1],2,b[0],b[1],34);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(b[0],b[1],34,0,7);c.fill();c.fillStyle='#FFD21F';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.arc(b[0],b[1],15,0,7);c.fill();c.stroke()}
      if(!opt.noImpact&&u>=1){const k=(T-.92)/.08;c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.arc(G[0],G[1],20+k*160,0,7);c.stroke();if(rec.burst)for(let i=0;i<12;i++)emo('⭐',G[0]+Math.cos(i)*k*180,G[1]+Math.sin(i)*k*180,26)}
    }
    c.restore();if(T<1)requestAnimationFrame(frame);else done=true};
  requestAnimationFrame(frame);
}

