/* ---------- feu d'artifice lors d'un but ---------- */
function celebrate(big,sub){
  SND.pops();
  if(navigator.vibrate) navigator.vibrate([60,40,60,40,140]);
  document.querySelectorAll('.fx,.fxlab').forEach(e=>e.remove());
  const lab=document.createElement('div');lab.className='fxlab';lab.innerHTML=`<b${big.length>12?' class="xl"':big.length>6?' class="long"':''}>${esc(big)}</b><span>${esc(sub)}</span>`;document.body.appendChild(lab);
  setTimeout(()=>lab.remove(),2600);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv=document.createElement('canvas');cv.className='fx';document.body.appendChild(cv);
  const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;
  const c=cv.getContext('2d');c.scale(dpr,dpr);
  const cols=[S.teams[0].color,'#FFC928','#FFFFFF','#FF6FA0','#6FD3FF'];
  const rockets=[],parts=[];let t0=null,last=null;
  for(let i=0;i<7;i++) rockets.push({at:i*.22+Math.random()*.1,x:W*(.15+Math.random()*.7),y:H,ty:H*(.18+Math.random()*.3),vy:-H*1.1,col:cols[i%cols.length],done:false});
  function boom(r){const n=46+Math.floor(Math.random()*20);for(let i=0;i<n;i++){const a=Math.PI*2*i/n+Math.random()*.2,v=90+Math.random()*170;
    parts.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,col:Math.random()<.25?'#FFFFFF':r.col,s:2+Math.random()*2.5})}}
  function tick(t){
    if(t0===null){t0=t;last=t} const dt=Math.min(.04,(t-last)/1000),el=(t-t0)/1000;last=t;
    c.clearRect(0,0,W,H);
    rockets.forEach(r=>{if(r.done||el<r.at)return;r.y+=r.vy*dt;c.fillStyle='#FFE9A8';c.beginPath();c.arc(r.x,r.y,3,0,7);c.fill();
      c.strokeStyle='rgba(255,233,168,.5)';c.lineWidth=2;c.beginPath();c.moveTo(r.x,r.y);c.lineTo(r.x,r.y+18);c.stroke();
      if(r.y<=r.ty){r.done=true;boom(r)}});
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.vy+=160*dt;p.vx*=.985;p.vy*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*.75;
      if(p.life<=0){parts.splice(i,1);continue}c.globalAlpha=Math.max(0,p.life);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill()}
    c.globalAlpha=1;
    if(el<3.2) requestAnimationFrame(tick); else cv.remove();
  }
  requestAnimationFrame(tick);
}
function flashBad(){
  if(navigator.vibrate) navigator.vibrate(120);
  const d=document.createElement('div');d.className='fxbad';document.body.appendChild(d);setTimeout(()=>d.remove(),900);
}

/* ---------- badges ---------- */
const BADGES=[
 ['mythe','✨','Collection mythique','Obtenir les 8 super cartes mythiques'],['capitaine','©️','Capitaine','Accepter le brassard dans ta carrière'],['fidele','❤️','Fidèle au club','Refuser un grand club pour rester chez toi'],['essai','🔍','Repéré !','Réussir un match d’essai dans un grand club'],
 ['first_win','🥇','Première victoire','Gagner un match'],
 ['first_goal','⚽','Premier but','Marquer un but'],
 ['hat','🎩','Coup du chapeau','Un joueur marque 3 buts dans un match'],
 ['clean','🧱','Cage inviolée','Gagner sans encaisser de but'],
 ['big','💥','Démonstration','Gagner avec 4 buts d’écart'],
 ['streak5','🔥','Invincibles','5 matchs de suite sans défaite'],
 ['pc_goal','🎯','Spécialiste PC','Marquer sur corner court'],
 ['hero_goal','⭐','Mon premier but','Le joueur incarné marque'],
 ['hero_lvl5','🚀','Niveau 5','Le joueur incarné atteint le niveau 5'],
 ['saves10','🧤','Mur infranchissable','10 arrêts avec le joueur incarné'],
 ['perfect','🏅','Séance parfaite','5 sur 5 à un mini-jeu d’entraînement'],
 ['so_win','🥅','Nerfs d’acier','Gagner une séance de tirs au but'],
 ['cup','🏆','Vainqueur de la coupe','Gagner la coupe'],
 ['up','⬆️','Montée','Monter de division'],
 ['champ','🎖️','Champion','Être champion de sa division'],
 ['grand','👑','Grand champion','Être champion LFH1'],
 ['all_play','💚','Coach juste','Faire jouer tout l’effectif sur une saison'],
 ['duel','🤝','Fair-play','Jouer un match amical à 2'],
 ['style','🎨','Look d’enfer','Personnaliser son joueur'],
 ['card_gold','🃏','Carte en or','Obtenir une carte Or'],
 ['card_leg','🌈','Carte de légende','Obtenir une carte Légende ou plus'],
 ['card_inv','♾️','Invincible','Obtenir une carte Invincible (niveau 20)'],
 ['celeb','🎉','Showman','Choisir sa célébration de but'],
 ['une','📰','À la une','Le joueur ⭐ fait la une de la Gazette'],
 ['nat','🇧🇪','Sélectionné','Jouer avec la sélection nationale'],
 ['nat_gold','🥇','Champion international','Gagner le Tournoi des 4 nations'],
 ['pres','🎩','Président comblé','Réussir les 3 objectifs du président'],
 ['voice','🎤','Voix de star','Enregistrer son cri de but'],
 ['jongle','🤹','Roi du jonglage','Réussir 20 jongles'],
 ['special','⚡','Coup spécial','Réussir son coup spécial'],
 ['duo','💞','Duo de choc','Atteindre 100 % d’affinité avec un coéquipier'],
 ['euro','🇪🇺','Champions d’Europe','Gagner la Coupe d’Europe juniors'],
 ['boss','🐉','Tueur de dragons','Battre l’Académie des Dragons'],
 ['catup','📏','On grandit !','Passer dans la catégorie supérieure'],
 ['secret','🔑','Chercheur de secrets','Trouver un code secret'],
 ['duel1v1','⚔️','Roi du duel','Gagner le duel au finish'],
 ['detective','🔍','Super détective','Retrouver le trophée volé'],
 ['dreamteam','🌟','Dream Team','Gagner le match des étoiles'],
 ['saga','📖','Héros de l’aventure','Terminer une aventure à choix'],
 ['freres','🤝','Frères de crosse','Jouer un match des frères'],
 ['voyage','🗺️','Globe-trotter','Terminer la tournée mondiale'],
 ['ecoles','🏫','Champions des écoles','Gagner le tournoi des écoles'],
 ['mondial','🌍','Champions du monde','Gagner le Mondial des clubs'],
 ['mini','🧸','Grand frère en or','Marquer 5 buts au mini-hockey'],
 ['reel','🏃','Sportif pour de vrai','Valider un défi réel'],
 ['egg','🥚','Œuf caché','Trouver l’œuf caché du club'],
 ['rival','⚔️','Briseur de rêves','Contrer le coup spécial d’un capitaine rival'],
 ['chant','📣','Tribune en feu','Enregistrer un chant de supporters'],
 ['derby','🔥','Roi du derby','Gagner un derby'],
 ['ecole','🎒','Idole de l’école','Réussir le défi de l’école'],
 ['vraimatch','🏟️','Sur le vrai terrain','Enregistrer un vrai match'],
 ['groupe','💬','Esprit d’équipe','Répondre dans le groupe de l’équipe'],
 ['m_revers','🔄','Maître du revers','3 étoiles au revers'],['m_slap','💥','Maître du slap','3 étoiles au slap'],['m_aerienne','🌈','Maître de l’aérienne','3 étoiles à l’aérienne'],['m_3d','🦘','Maître du 3D','3 étoiles au 3D'],['m_tomahawk','🪓','Maître du tomahawk','3 étoiles au tomahawk'],['m_drag','🌪️','Maître du drag-flick','3 étoiles au drag-flick'],['m_duel','⚔️','Maître du duel','3 étoiles au duel 1 contre 1']
];
const TQ=[];let tOn=false;
function toast(t){if(TQ.length>=4)TQ.splice(0,TQ.length-3);TQ.push(t);if(!tOn)nextToast()}
function nextToast(){const t=TQ.shift();if(!t){tOn=false;return}tOn=true;const d=document.createElement('div');d.className='toast';d.style.top='calc(env(safe-area-inset-top,0px) + 12px)';d.textContent=t;document.body.appendChild(d);setTimeout(()=>{d.remove();nextToast()},2600)}
function unlock(id){if(!S)return;S.badges=S.badges||{};if(S.badges[id])return;S.badges[id]={s:S.season};const b=BADGES.find(x=>x[0]===id);if(b){toast(`${b[1]} Badge débloqué : ${b[2]}`);SND.ding()}}
function matchBadges(M,cnt){
  const w=M.us>M.them||(M.cup&&M.us===M.them&&M.so===0);
  if(w)unlock('first_win'); if(M.us>0)unlock('first_goal'); if(Object.values(cnt).some(n=>n>=3))unlock('hat');
  if(M.us>M.them&&M.them===0)unlock('clean'); if(M.us-M.them>=4)unlock('big');
  S.unbeaten=M.us>=M.them?(S.unbeaten||0)+1:0; if(S.unbeaten>=5)unlock('streak5');
  if(M.pcg)unlock('pc_goal');
  if(S.heroMode&&S.hero){if(cnt[S.hero])unlock('hero_goal');S.heroSaves=(S.heroSaves||0)+(M.h.sv||0);if(S.heroSaves>=10)unlock('saves10');if(lvlOf(heroP())>=5)unlock('hero_lvl5')}
}
function badgesHTML(){
  const B=S.badges||{}, n=BADGES.filter(b=>B[b[0]]).length;
  return `<div class="panel" style="margin-top:22px"><h2>Badges <span class="hint">${n}/${BADGES.length}</span></h2><div class="badges">${BADGES.map(([id,ic,nm,d])=>`<div class="bdg${B[id]?' on':''}"><span>${ic}</span><b>${esc(nm)}</b><small>${esc(B[id]?`Saison ${B[id].s}`:d)}</small></div>`).join('')}</div></div>`;
}

/* ---------- coupe ---------- */
const CUPAT=[4,8,12], CUPN=['Quart de finale','Demi-finale','Finale'];
function newCup(){const others=shuffle(S.teams.filter(t=>t.id!==0&&!t.special).map(t=>t.id)).slice(0,7);return {season:S.season,stage:0,alive:true,won:false,rounds:[shuffle([0,...others])],played:[false,false,false],winner:null,outAt:null}}
function cupOpp(){const r=S.cup.rounds[S.cup.stage],i=r.indexOf(0);return r[i%2?i-1:i+1]}
function nextMatch(){
  if(ui.natGo&&S.natBak)return {cup:true,special:'nat',opp:ui.natOpp,home:true};
  if(ui.carGo&&S.carBak)return {cup:true,special:'cartrial',opp:ui.carOpp,home:true};
  if(ui.dailyGo)return {cup:true,special:'daily',opp:ui.dailyOpp,home:true};
  if(ui.bossGo&&S.boss&&S.boss.season===S.season&&!S.boss.done)return {cup:true,special:'boss',opp:S.boss.id,home:false};
  if(ui.dreamGo&&S.dreamBak)return {cup:true,special:'dream',opp:ui.dreamOpp,home:true};
  if(ui.coopGo&&S.coopG)return {cup:true,special:'coop',opp:ui.coopOpp,home:true};
  if(ui.tourGo)return {cup:true,special:'tour',opp:ui.tourOpp,home:false};
  if(ui.schoolGo&&S.schoolT&&S.schoolT.alive)return {cup:true,special:'school',opp:S.schoolT.opps[S.schoolT.stage],home:true};
  const w=S.world;if(w&&w.season===S.season&&w.alive&&w.stage<2&&!S.seasonDone&&S.round>=WORLDAT[w.stage]&&!w.played[w.stage])return {cup:true,special:'world',opp:w.opps[w.stage],home:true};
  const e=S.euro;if(e&&e.season===S.season&&e.alive&&e.stage<2&&!S.seasonDone&&S.round>=EUROAT[e.stage]&&!e.played[e.stage])return {cup:true,special:'euro',opp:e.opps[e.stage],home:true};
  const c=S.cup;
  if(c&&c.alive&&c.stage<3&&S.round>=CUPAT[c.stage]&&S.round<S.fixtures.length&&!c.played[c.stage]) return {cup:true,opp:cupOpp(),home:true};
  const f=nextFix(); return f?{f,opp:f.h===0?f.a:f.h,home:f.h===0}:null;
}
function cupTie(a,b){const A=team(a),B=team(b),x=quickGoals(A.att,B.def,B.gk),y=quickGoals(B.att,A.def,A.gk);return x===y?(R()<.5?a:b):x>y?a:b}
function cupAdvance(win){
  const c=S.cup, r=c.rounds[c.stage], nxt=[];
  for(let i=0;i<r.length;i+=2){const a=r[i],b=r[i+1];nxt.push(a===0||b===0?(win?0:(a===0?b:a)):cupTie(a,b))}
  c.played[c.stage]=true; if(!win){c.alive=false;c.outAt=c.stage}
  c.stage++;
  if(nxt.length===1){c.winner=nxt[0];if(nxt[0]===0){c.won=true;unlock('cup')}return}
  c.rounds.push(nxt);
  if(!c.alive){let cur=nxt;while(cur.length>1){const n2=[];for(let i=0;i<cur.length;i+=2)n2.push(cupTie(cur[i],cur[i+1]));c.rounds.push(n2);cur=n2}c.winner=cur[0];c.stage=3}
}
function cupHTML(){
  const c=S.cup; if(!c) return '';
  const st=c.won?'🏆 Vainqueur de la coupe !':c.alive&&c.stage<3?`Prochain tour : ${CUPN[c.stage]} (après la journée ${CUPAT[c.stage]})`:c.outAt!=null?`Éliminé en ${CUPN[c.outAt].toLowerCase()}${c.winner!=null?` · vainqueur : ${team(c.winner).name}`:''}`:'';
  return `<div class="panel" style="margin-top:22px"><h2>🏆 Coupe</h2><p class="hint" style="margin:0 0 8px">${esc(st)}</p>
   ${c.rounds.map((r,i)=>`<p style="margin:8px 0 4px"><b>${CUPN[i]||''}</b></p><div class="dchips">${r.map((id,j)=>`${j%2?'<span class="vs2">–</span>':''}<span class="dchip${id===0?' me':''}${c.rounds[i+1]&&!c.rounds[i+1].includes(id)?' lost':''}"><span class="chip" style="background:${team(id).color}"></span>${esc(team(id).name)}</span>${j%2&&j<r.length-1?'<span class="sep"></span>':''}`).join('')}</div>`).join('')}
   ${c.winner!=null?`<p style="margin:8px 0 0"><b>Vainqueur : ${c.winner===0?'🏆 ':''}${esc(team(c.winner).name)}</b></p>`:''}</div>`;
}

/* ---------- tirs au but (coupe et amical à 2) ---------- */
let SO=null;
function soTeamSave(st){
  st=st||S; const t=st.teams[0], gk=st.players.find(p=>p.id===st.lineup[0]);
  const field=st.players.filter(p=>st.lineup.includes(p.id)&&p.id!==st.lineup[0]).sort((a,b)=>b.att-a.att).slice(0,5);
  return {name:t.name+(st.cat&&st!==S?` (${st.cat})`:''),color:t.color,human:true,
    shooters:field.map(p=>({name:p.name.split(' ')[0],num:p.num,att:p.att,seed:p.id+p.name,look:p.look})),
    gk:{name:gk?gk.name.split(' ')[0]:'Gardien',num:gk?gk.num:1,def:gk?gk.def:55,seed:gk?gk.id+gk.name:'g',look:gk&&gk.look}};
}
function soTeamAI(t,human){return {name:t.name,color:t.color,human:!!human,shooters:[7,9,10,11,8].map(n=>({name:'n°'+n,num:n,att:t.att,seed:t.name+n})),gk:{name:'le gardien',num:1,def:t.gk,seed:t.name+'gk'}}}
const soWho=i=>SO.cfg.mode==='duo'?`Joueur ${i+1}`:(i===0?'Toi':SO.cfg.teams[1].name);
function openShootout(cfg){
  SO={cfg,k:0,sc:[0,0],taken:[0,0],marks:[[],[]],phase:null,shot:null,started:false};
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box mid fit sobox" role="dialog" aria-modal="true" aria-label="Tirs au but">
   <h2 style="font-size:21px;flex:none">🥅 ${esc(cfg.title||'Tirs au but')}</h2>
   <div class="sotop" id="sotop"></div>
   <div class="sofield" id="sof"><div class="sogoal">${[0,1,2].map(z=>`<button class="soz" data-so="z${z}" aria-label="${['Gauche','Milieu','Droite'][z]}"></button>`).join('')}</div>
     <div class="sokeep" id="sok"></div><div class="soshoot" id="sos"></div><div class="soball" id="sob"></div><div class="sores" id="sor"></div></div>
   <div id="soctl"></div></div>`;
  soNext();
}
function soTop(){
  const T=SO.cfg.teams, n=Math.max(5,SO.taken[0],SO.taken[1]);
  const dots=i=>Array.from({length:n},(_,j)=>{const v=SO.marks[i][j];return `<i class="${v===1?'g':v===0?'x':''}"></i>`}).join('');
  $('#sotop').innerHTML=`<div class="sot"><b>${esc(T[0].name)}</b><span class="dots">${dots(0)}</span></div><div class="sosc">${SO.sc[0]} - ${SO.sc[1]}</div><div class="sot"><b>${esc(T[1].name)}</b><span class="dots">${dots(1)}</span></div>`;
}
function soNext(){
  const T=SO.cfg.teams, s=SO.k%2, ks=1-s, sh=T[s].shooters[Math.floor(SO.k/2)%T[s].shooters.length];
  Object.assign(SO,{s,ks,sh,shot:null,kz:null});
  const kp=$('#sok'),b=$('#sob'),sp=$('#sos'); kp.className='sokeep';b.className='soball';b.style.left='50%';b.style.top='80%';$('#sor').className='sores';
  kp.innerHTML=figSVG({color:T[ks].color,num:T[ks].gk.num,gk:true,seed:T[ks].gk.seed,look:T[ks].gk.look});
  sp.innerHTML=figSVG({color:T[s].color,num:sh.num,gk:false,seed:sh.seed,look:sh.look,flip:true});
  document.querySelectorAll('.soz').forEach(z=>z.classList.remove('pick','hit'));
  soTop();
  if(SO.cfg.mode==='duo') soSet('hand');
  else if(T[s].human) soSet('pick');
  else {SO.shot={z:rint(0,2),q:.3+R()*.7};soSet('dive')}
}
function soSet(ph){
  SO.phase=ph; const T=SO.cfg.teams, big=(l,v)=>`<button class="btn go bigbtn" data-so="${v}">${l}</button>`;
  const zones=`<div class="zones"><button class="btn" data-so="z0">◀ Gauche</button><button class="btn" data-so="z1">Milieu</button><button class="btn" data-so="z2">Droite ▶</button></div>`;
  const el=$('#soctl');
  if(ph==='hand') el.innerHTML=`<p class="sit">📱 ${soWho(SO.s)} tire pour ${esc(T[SO.s].name)} (${esc(SO.sh.name)}).</p><p class="how">${soWho(SO.ks)}, tourne-toi pour ne pas voir !</p>${big('Je tire ▶','go')}`;
  if(ph==='pick') el.innerHTML=`<p class="sit">🎯 ${esc(SO.sh.name)} tire. Où vises-tu ?</p>${zones}`;
  if(ph==='power'){const w=clamp(18+(SO.sh.att-55)*.4,12,30);SO.pw={w,x:rint(10,90-Math.round(w)),cur:0,dir:1,last:performance.now()};
    el.innerHTML=`<p class="how">Appuie quand le curseur est dans le <b class="g">vert</b> pour une frappe puissante !</p><div class="tbar"><div class="tzone" style="left:${SO.pw.x}%;width:${w}%"></div><div class="tcur" id="socur"></div></div>${big('TIRER !','shoot')}`;requestAnimationFrame(soTick)}
  if(ph==='pass') el.innerHTML=`<p class="sit">📱 Passe le téléphone à ${soWho(SO.ks)}.</p><p class="how">${soWho(SO.ks)} garde le but de ${esc(T[SO.ks].name)}.</p>${big('Je suis le gardien ▶','go2')}`;
  if(ph==='dive') el.innerHTML=`<p class="sit">🧤 ${SO.cfg.mode==='duo'||T[SO.ks].human?esc(T[SO.ks].gk.name)+', plonge :':'Plonge !'} ${T[SO.s].human?'':esc(SO.sh.name)+' s’élance…'}</p>${zones}`;
  if(ph==='res') el.innerHTML='';
  if(ph==='end'){const w=SO.sc[0]>SO.sc[1]?0:1;el.innerHTML=`<p class="res ok">🏆 ${esc(T[w].name)} gagne ${SO.sc[0]}-${SO.sc[1]} !</p>${big('Continuer','end')}`;
    SND.fanfare(true);if(SO.cfg.mode==='duo'||w===0)celebrate(SO.cfg.mode==='duo'?`${soWho(w).toUpperCase()} !`:'QUALIFIÉS !',T[w].name)}
}
function soTick(t){const p=SO&&SO.pw;if(!p||SO.phase!=='power')return;const dt=Math.min(.05,(t-p.last)/1000);p.last=t;p.cur+=p.dir*110*dt;if(p.cur>100||p.cur<0){p.dir*=-1;p.cur=clamp(p.cur,0,100)}const c=$('#socur');if(c)c.style.left=p.cur+'%';requestAnimationFrame(soTick)}
function soInput(v){
  if(!SO) return; const T=SO.cfg.teams;
  if(v==='end'){const w=SO.sc[0]>SO.sc[1]?0:1,cfg=SO.cfg,a=SO.sc[0],b=SO.sc[1];SO=null;cfg.onEnd(w,a,b);return}
  if(v==='go'&&SO.phase==='hand'){soSet('pick');return}
  if(v==='go2'&&SO.phase==='pass'){soSet('dive');return}
  if(v[0]==='z'&&SO.phase==='pick'){SO.pz=+v[1];document.querySelectorAll('.soz')[SO.pz].classList.add('pick');soSet('power');return}
  if(v==='shoot'&&SO.phase==='power'){const p=SO.pw,ok=p.cur>=p.x&&p.cur<=p.x+p.w,q=ok?.55+.45*(1-Math.abs(p.cur-(p.x+p.w/2))/(p.w/2)):.1+R()*.2;
    SO.shot={z:SO.pz,q};document.querySelectorAll('.soz').forEach(z=>z.classList.remove('pick'));
    if(SO.cfg.mode==='duo') soSet('pass');
    else {const gk=T[SO.ks].gk;soResolve(R()<clamp((gk.def-50)/220,0,.15)?SO.pz:rint(0,2))}
    return}
  if(v[0]==='z'&&SO.phase==='dive'){soResolve(+v[1])}
}
function soResolve(kz){
  const {z,q}=SO.shot; let out;
  if(q<.3) out=R()<.6?'miss':'save'; else if(kz===z) out=(q>.9&&R()<.3)?'goal':'save'; else out=R()<.94?'goal':'miss';
  soSet('res');
  const X=[22,50,78], b=$('#sob'), kp=$('#sok');
  kp.classList.add('d'+kz); b.style.left=(out==='miss'?(z===0?4:z===2?96:50):X[z])+'%'; b.style.top=(out==='miss'&&z===1?'2%':'24%');
  const r=$('#sor'); r.textContent=out==='goal'?'BUT !':out==='save'?'ARRÊT !':'À CÔTÉ !'; setTimeout(()=>r.classList.add('on'),350);
  if(navigator.vibrate) navigator.vibrate(out==='goal'?40:[50,30,50]); SND.hit(); setTimeout(()=>out==='goal'?(SND.net(),SND.roar(.8)):out==='save'?SND.ooh():SND.clang(),350);
  const s=SO.s; SO.marks[s].push(out==='goal'?1:0); if(out==='goal')SO.sc[s]++; SO.taken[s]++;
  setTimeout(()=>{soTop();
    const [a,bb]=SO.sc,[t0,t1]=SO.taken;
    let end=false;
    if(t0<=5&&t1<=5){ if(a>bb+(5-t1)||bb>a+(5-t0)) end=true; else if(t0===5&&t1===5&&a!==bb) end=true }
    else if(t0===t1&&a!==bb) end=true;
    if(end) soSet('end'); else {SO.k++;soNext()}
  },1500);
}
document.addEventListener('pointerdown',e=>{
  if(!SO) return;
  const b=e.target.closest('[data-so]'); if(b){e.preventDefault();soInput(b.dataset.so);return}
  if(SO.phase==='power'&&e.target.closest('#sof')){e.preventDefault();soInput('shoot')}
});

