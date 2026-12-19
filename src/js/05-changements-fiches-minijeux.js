/* ---------- changements automatiques ---------- */
const AUTOSUB={off:['Non','Je fais tout moi-même'],fatigue:['Fatigue','On remplace les joueurs fatigués'],egal:['Temps de jeu égal','Tout le monde joue autant']};
function autoSubSeg(){return `<div class="seg">${Object.entries(AUTOSUB).map(([k,[n,d]])=>`<button data-act="autosub" data-v="${k}" aria-pressed="${S.autoSub===k}">${n}<small>${d}</small></button>`).join('')}</div>`}
const subTime=M=>S.autoSub!=='off'&&M.min>0&&M.min<MATCH_MIN&&M.min%5===0&&M.subDone!==M.min;
function doAutoSubs(M){
  const val=(p,role)=>rating(p,role)*eff(p.pos,role)*efact(p), back=80;
  const bench=()=>S.squad.filter(id=>!S.lineup.includes(id)).map(byId).filter(p=>p.pos!=='G'&&!(p.id===S.hero&&p.energy<back));
  const done=[];
  const swap=(i,b,why)=>{const p=byId(S.lineup[i]);S.lineup[i]=b.id;if(isU8()&&!M.fast)hi5(p,b);done.push(p.id,b.id);say(M.min,`🔄 Changement : ${first(b)} remplace ${first(p)} ${why}.`,'info');if(p.id===S.hero&&S.heroMode)say(M.min,`⭐ ${first(p)} souffle sur le banc pour récupérer.`,'info');if(b.id===S.hero&&S.heroMode)say(M.min,`⭐ ${first(b)} a récupéré : ${isU8()?'elle':'il'} revient sur le terrain !`,'info');if(b.sulk){b.sulk=0;b.moral=clamp(moralOf(b)+5,10,100)}};
  {const H=S.heroMode&&S.hero?byId(S.hero):null;if(H&&S.squad.includes(H.id)&&!S.lineup.includes(H.id)&&H.energy>=back){let bi=-1,be=101;S.lineup.forEach((id,i)=>{if(i===0&&!isU8())return;const q=byId(id);if(eff(H.pos,slots()[i][0])<(isU8()?0:.85))return;if(q.energy<be){be=q.energy;bi=i}});if(bi>=0&&be<85)swap(bi,H,`(⭐ ${first(H)} est en forme)`)}}
  const idx=[...Array(slots().length).keys()].slice(isU8()?0:1);
  if(S.autoSub==='fatigue'){
    idx.sort((a,b)=>byId(S.lineup[a]).energy-byId(S.lineup[b]).energy);
    for(const i of idx){
      if(done.length>=6) break;
      const role=slots()[i][0], p=byId(S.lineup[i]); if(p.energy>=78||done.includes(p.id)) continue;
      const b=bench().filter(x=>x.energy>=p.energy+15&&eff(x.pos,role)>=(isU8()?0:.85)&&!done.includes(x.id)).sort((x,y)=>val(y,role)-val(x,role))[0];
      if(b&&val(b,role)>val(p,role)) swap(i,b,`(${Math.round(p.energy)} % d’énergie)`);
    }
  } else {
    const pm=id=>M.played[id]||0;
    idx.sort((a,b)=>pm(S.lineup[b])-pm(S.lineup[a])||byId(S.lineup[a]).energy-byId(S.lineup[b]).energy);
    for(const i of idx){
      if(done.length>=4) break;
      const role=slots()[i][0], p=byId(S.lineup[i]); if(done.includes(p.id)) continue;
      const b=bench().filter(x=>eff(x.pos,role)>=(isU8()?0:.85)&&!done.includes(x.id)&&pm(p.id)-pm(x.id)>=(isU8()?5:8)).sort((x,y)=>pm(x.id)-pm(y.id)||val(y,role)-val(x,role))[0];
      if(b) swap(i,b,`pour partager le temps de jeu`);
    }
  }
  if(done.length) ensurePC();
  return done.length/2;
}

/* ---------- fiches joueurs ---------- */
function renderPlayers(){
  const list=[...S.players].sort((a,b)=>'GDMA'.indexOf(a.pos)-'GDMA'.indexOf(b.pos)||a.num-b.num);
  if(ui.pview==='stats'){$('#app').innerHTML=`<div class="panel"><div class="row" style="justify-content:space-between"><h2>📈 Progression</h2><div class="seg"><button data-act="pview" data-v="list">Liste</button><button data-act="pview" data-v="album">🃏 Album</button><button data-act="pview" data-v="coll"${ui.pview==='coll'?' aria-pressed="true"':''}>🎁 Collection</button><button data-act="pview" data-v="stats" aria-pressed="true">📈 Stats</button></div></div>${statsHTML()}</div>`;return}
  if(ui.pview==='coll'){$('#app').innerHTML=`<div class="panel"><div class="row" style="justify-content:space-between"><h2>🎁 Collection</h2><div class="seg"><button data-act="pview" data-v="list">Liste</button><button data-act="pview" data-v="album">Album</button><button data-act="pview" data-v="coll" aria-pressed="true">🎁 Collection</button></div></div>${collectionHTML()}</div>`;return}
  if(ui.pview==='album'){$('#app').innerHTML=`${heroCard()}<div class="panel"><div class="row" style="justify-content:space-between"><h2>🃏 Album de cartes</h2><div class="seg"><button data-act="pview" data-v="list">Liste</button><button data-act="pview" data-v="album" aria-pressed="true">Album</button><button data-act="pview" data-v="coll"${ui.pview==='coll'?' aria-pressed="true"':''}>🎁 Collection</button><button data-act="pview" data-v="stats">📈 Stats</button></div></div>${albumHTML()}</div>`;return}
  $('#app').innerHTML=`${heroCard()}${infirmaryHTML()}<div class="panel"><div class="row" style="justify-content:space-between"><h2>Mes joueurs</h2><div class="seg"><button data-act="pview" data-v="list" aria-pressed="true">Liste</button><button data-act="pview" data-v="album">🃏 Album</button><button data-act="pview" data-v="coll"${ui.pview==='coll'?' aria-pressed="true"':''}>🎁 Collection</button><button data-act="pview" data-v="stats">📈 Stats</button></div><button class="btn ${S.heroMode?'blue':''}" data-act="heromode">Mode joueur : ${S.heroMode?'activé':'désactivé'}</button></div><p class="hint">Touche un joueur pour voir sa fiche. En mode joueur, tu incarnes ton joueur ⭐ pendant les matchs : c’est toi qui décides de ses actions.</p>
   <div class="cards">${list.map(p=>`<button class="pcard" data-act="info" data-id="${p.id}">
     <span class="hd"><span class="num">${p.num}</span><span><b>${esc(p.name)}</b><small>${POS[p.pos]} · note ${ovr(p)}</small></span></span>
     <span class="bars">${['att','def','vit','tech'].map(k=>`<span class="bar">${STATN[k]} ${p[k]}<i><b style="width:${p[k]}%"></b></i></span>`).join('')}</span>
     <span class="ft"><span>${p.apps} matchs · ${p.mins} min</span><span>${p.goals?'⚽ '+p.goals:''}${p.motm?' ⭐ '+p.motm:''}</span></span></button>`).join('')}</div></div>`;
}
function openPlayer(id){
  const p=byId(id), best=['D','M','A'].map(r=>[r,Math.round(rating(p,r)*eff(p.pos,r))]).concat(p.pos==='G'?[['G',p.def]]:[]);
  const top=[...best].sort((a,b)=>b[1]-a[1])[0][0];
  const en=p.energy>=70?'en-hi':p.energy>=45?'en-mid':'en-lo';
  const hist=[...p.hist].reverse().slice(0,6);
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box mid" role="dialog" aria-modal="true" aria-label="Fiche de ${esc(p.name)}">
   <div class="row" style="justify-content:space-between;align-items:flex-start">
    <div class="row"><span class="num big">${p.num}</span><div><h2 style="font-size:30px">${esc(p.name)}</h2><span class="hint">${POS[p.pos]}${p.age?` · ${p.age} ans`:''} · ${S.squad.includes(p.id)?'sur la feuille de match':'pas sélectionné'}</span></div></div>
    <div class="ovr" style="font-size:40px">${ovr(p)}<small>note</small></div></div>
   <div class="kpis"><div><b>${p.apps}</b><span>matchs</span></div><div><b>${p.mins}</b><span>minutes</span></div><div><b>${p.goals}</b><span>buts</span></div><div><b>${p.motm}</b><span>joueur du match</span></div></div>
   ${['att','def','vit','tech'].map(k=>{const d=p[k]-p.base[k];return `<div class="sbig"><span>${STATN[k]}</span><i><b style="width:${p[k]}%"></b></i><span class="v">${p[k]}${d>0?`<small>+${d}</small>`:''}</span></div>`}).join('')}
   <div class="sbig"><span>Moral ${moralEm(moralOf(p))}</span><i><b style="width:${moralOf(p)}%;background:${moralOf(p)>=55?'var(--good)':moralOf(p)>=35?'var(--warn)':'var(--hot)'}"></b></i><span class="v">${Math.round(moralOf(p))}</span></div>
   <div class="sbig"><span>Énergie</span><i><b style="width:${p.energy}%;background:${p.energy>=70?'var(--good)':p.energy>=45?'var(--warn)':'var(--hot)'}"></b></i><span class="v ${en}">${Math.round(p.energy)}%</span></div>
   ${p.inj?`<p class="injline">🩹 Blessé (${esc(p.injT)}) : absent encore ${p.inj} match${p.inj>1?'s':''}.</p>`:''}${p.loan?`<p class="hint">🔄 Prêté par ${esc(p.from)} pour la saison · « ${esc(p.trait||'')} »</p>`:''}${p.id===S.hero?heroAffHTML():affHTML(p)}
   <p class="hint" style="margin-top:12px">Les petits chiffres verts montrent les progrès depuis le début de la saison grâce aux entraînements.</p>
   ${p.career&&p.career.apps?`<p class="hint">Carrière (saisons précédentes) : ${p.career.apps} matchs · ${p.career.goals} buts · ${p.career.motm}× joueur du match</p>`:''}
   <p style="margin:14px 0 6px"><b>Note selon le poste</b></p>
   <div class="kpis">${best.map(([r,v])=>`<div style="${r===top?'outline:3px solid var(--ball)':''}"><b>${v}</b><span>${POS[r]}</span></div>`).join('')}</div>
   <p style="margin:14px 0 6px"><b>Derniers matchs</b></p>
   ${hist.length?`<table class="tbl"><tbody>${hist.map(h=>`<tr><td style="text-align:left">J${h.r}</td><td>${esc(h.opp)}</td><td><b style="color:${h.res==='V'?'var(--good)':h.res==='D'?'var(--hot)':'var(--muted)'}">${h.res==='V'?'Victoire':h.res==='D'?'Défaite':'Nul'}</b></td><td>${h.min} min</td><td>${h.g?'⚽ '+h.g:''}</td></tr>`).join('')}</tbody></table>`:'<p class="hint">Pas encore de match joué.</p>'}
   ${p.id===S.hero?`<p class="hint" style="margin-top:12px">⭐ Niveau ${lvlOf(p)} · ${p.xp||0} XP · ${p.ast||0} passes décisives</p>`:''}
   <div class="row" style="justify-content:flex-end;margin-top:16px">${p.id===S.hero&&S.heroMode?'':`<button class="btn" data-act="sethero" data-id="${p.id}">⭐ Jouer avec ce joueur</button>`}<button class="btn go" data-act="closeinfo">Fermer</button></div></div>`;
}

/* ---------- mini-jeux d'entraînement ---------- */
const MINI={
 att:{help:'Le gardien bouge ! La flèche jaune se promène devant le but : appuie sur « Tirer » (ou Espace) quand elle est loin du gardien.',btn:'<button class="btn go" data-mg="act">Tirer</button>'},
 def:{help:'Un attaquant fonce vers toi. Place ton défenseur dans le bon couloir avec ◀ ▶ (ou les flèches du clavier) avant qu’il n’arrive. Attention aux feintes !',btn:'<button class="btn" data-mg="left">◀</button><button class="btn" data-mg="right">▶</button>'},
 vit:{help:'Attends le feu vert, puis appuie sur « Partez ! » (ou Espace) le plus vite possible. Si tu pars avant, c’est un faux départ !',btn:'<button class="btn go" data-mg="act">Partez !</button>'},
 pass:{help:'Ton coéquipier court en haut. Appuie sur « Passer » pour que la balle arrive pile sur lui : anticipe sa course !',btn:'<button class="btn go" data-mg="act">Passer</button>'},
 gk:{help:'Tu es le gardien ! Dès que le tireur frappe, plonge du côté de la balle avec ◀ ● ▶. Pas avant le tir !',btn:'<button class="btn" data-mg="z0">◀</button><button class="btn" data-mg="z1">●</button><button class="btn" data-mg="z2">▶</button>'},
 slalom:{help:'Change de couloir avec ◀ ▶ pour passer dans la porte verte. Plus tu enchaînes, plus tu vas vite. Chaque plot touché coûte 1,2 s !',btn:'<button class="btn" data-mg="left">◀</button><button class="btn" data-mg="right">▶</button>'},
 jongle:{help:'Tape la balle quand elle tombe dans la zone de frappe. Taper trop tôt ou la laisser tomber arrête le jonglage !',btn:'<button class="btn go" data-mg="act">Taper</button>'},
 tech:{help:'Passe les 5 plots en dribble : appuie sur « Dribbler » (ou Espace) quand le curseur est dans la zone verte.',btn:'<button class="btn go" data-mg="act">Dribbler</button>'}
};
let GAME=null;
function openTraining(k){
  if(!TRAIN[k].stat){doTrain(k,5);return}
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="${esc(TRAIN[k].name)}">
   <h2 style="font-size:24px;flex:none">${TRAIN[k].em} ${esc(TRAIN[k].name)}</h2><p class="hint" style="flex:none;margin:4px 0 8px">${MINI[k].help}</p>
   <div class="cwrap c3"><canvas id="mg" width="560" height="320" style="border-radius:16px;display:block;touch-action:manipulation"></canvas></div>
   <div class="row" style="justify-content:space-between;margin-top:12px"><b id="mgs">Réussis : 0 / 5</b><div class="row" id="mgb">${MINI[k].btn}</div></div></div>`;
  const cs=getComputedStyle(document.documentElement);
  GAME={k,round:0,score:0,phase:'play',t:0,wait:0,flash:null,col:{turf:cs.getPropertyValue('--turf').trim()||'#1D5FAA',turf2:cs.getPropertyValue('--turf2').trim()||'#18528F',ball:'#FFC928',club:cs.getPropertyValue('--club').trim()||'#E0662B'},ctx:$('#mg').getContext('2d'),last:performance.now()};
  newRound(); requestAnimationFrame(gameLoop);
}
function mgScale(G){const d=DIFF();if(G.aimSp)G.aimSp/=d;if(G.gkSp)G.gkSp/=d;if(G.asp)G.asp/=d;if(G.csp)G.csp/=d;if(G.k==='tech'){G.zw=Math.min(160,G.zw*d);G.zx=Math.min(G.zx,500-G.zw)}if(G.tsp)G.tsp/=d;if(G.k==='gk')G.T*=d;if(G.k==='jongle'&&G.round===0&&!G.scaled){G.g/=d;G.scaled=true}if(G.k==='slalom'&&G.round===0&&!G.scaled){G.v/=d;G.scaled=true}}
function newRound(){
  const G=GAME, r=G.round;
  if(MG2.includes(G.k)){newRound2(G);mgScale(G);G.phase='play';G.t=0;return}
  if(G.k==='att') Object.assign(G,{aim:80,aimDir:1,aimSp:260+r*45,gkSp:1.6+r*.3,shot:null});
  if(G.k==='def') Object.assign(G,{lane:G.lane??1,al:rint(0,2),ay:20,asp:140+r*28,feint:r>=1&&R()<.55,feinted:false});
  if(G.k==='vit') Object.assign(G,{light:'red',delay:1.2+R()*2,rt:null});
  if(G.k==='tech') Object.assign(G,{cur:60,cdir:1,csp:280+r*70,zw:95-r*13,zx:rint(90,470-95+r*13)});
  mgScale(G);
  G.phase='play';G.t=0;
}
function endRound(ok,txt){
  const G=GAME; if(navigator.vibrate)navigator.vibrate(ok?40:[60,40,60]); ok?SND.ok():SND.ko(); if(ok)G.score++; G.round++; G.flash={ok,txt}; G.phase='wait'; G.wait=1.1;
  $('#mgs').textContent=`Réussis : ${G.score} / ${G.round}`;
}
function gameInput(v){
  const G=GAME; if(!G) return;
  if(v==='done'){const {k,score}=G;GAME=null;closeModal();doTrain(k,score);return}
  if(G.phase!=='play') return;
  if(MG2.includes(G.k)){input2(G,v);return}
  if(G.k==='att'&&v==='act'&&!G.shot) G.shot={x:G.aim,p:0};
  if(G.k==='def'&&(v==='left'||v==='right')) G.lane=clamp(G.lane+(v==='left'?-1:1),0,2);
  if(G.k==='vit'&&v==='act'){
    if(G.light==='red') endRound(false,'Faux départ !');
    else {const ms=Math.round(G.t*1000),lim=Math.round(500*DIFF());endRound(ms<=lim,ms<=lim?`Super départ : ${ms} ms !`:`Trop lent : ${ms} ms`)}
  }
  if(G.k==='tech'&&v==='act'){const ok=G.cur>=G.zx&&G.cur<=G.zx+G.zw;endRound(ok,ok?'Plot passé !':'Balle perdue…')}
}
function gameLoop(t){
  const G=GAME; if(!G||!$('#mg')){GAME=null;return}
  const dt=Math.min(.05,(t-G.last)/1000);G.last=t;G.t+=dt;
  if(G.phase==='wait'){G.wait-=dt;if(G.wait<=0){G.flash=null;if(G.round>=5){G.phase='end';
    $('#mgb').innerHTML='<button class="btn go" data-mg="done">Valider la séance</button>';$('#mgs').textContent=`Réussis : ${G.score} / 5`}else newRound()}}
  if(G.phase==='play'&&MG2.includes(G.k)) loop2(G,dt);
  if(G.phase==='play'){
    if(G.k==='att'){
      if(!G.shot){G.aim+=G.aimDir*G.aimSp*dt;if(G.aim>460||G.aim<100){G.aimDir*=-1;G.aim=clamp(G.aim,100,460)}}
      else{G.shot.p+=dt/.35;if(G.shot.p>=1){const gx=280+Math.sin(G.t*G.gkSp)*120,ok=Math.abs(G.shot.x-gx)>48;endRound(ok,ok?'BUT !':'Arrêt du gardien !')}}
    }
    if(G.k==='def'){G.ay+=G.asp*dt;if(G.feint&&!G.feinted&&G.ay>135){G.feinted=true;G.al=(G.al+rint(1,2))%3}
      if(G.ay>=250){const ok=G.al===G.lane;endRound(ok,ok?'Balle récupérée !':'Il est passé…')}}
    if(G.k==='vit'&&G.light==='red'&&G.t>=G.delay){G.light='green';G.t=0}
    if(G.k==='vit'&&G.light==='green'&&G.t>1.2) endRound(false,'Trop lent !');
    if(G.k==='tech'){G.cur+=G.cdir*G.csp*dt;if(G.cur>500||G.cur<60){G.cdir*=-1;G.cur=clamp(G.cur,60,500)}}
  }
  MG2.includes(G.k)?draw2(G):drawGame(G); requestAnimationFrame(gameLoop);
}
function drawGame(G){
  const c=G.ctx, C=G.col; c.clearRect(0,0,560,320);
  c.fillStyle=C.turf;c.fillRect(0,0,560,320);c.fillStyle=C.turf2;for(let i=0;i<4;i++)c.fillRect(i*140,0,70,320);
  c.strokeStyle='#fff';c.lineWidth=3;c.fillStyle='#fff';c.textAlign='center';
  const dot=(x,y,r,col,txt)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();if(txt){c.fillStyle='#fff';c.font='700 15px "Baloo 2",sans-serif';c.fillText(txt,x,y+5)}};
  if(G.k==='att'){
    c.beginPath();c.arc(280,40,190,0,Math.PI);c.stroke();
    c.strokeRect(120,14,320,40);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(120,14,320,40);
    const gx=280+Math.sin(G.t*G.gkSp)*120;drawFig(c,{color:'#56687C',num:1,gk:true,seed:'tgk',flip:false},gx,80,64);
    const ax=G.shot?G.shot.x:G.aim;c.fillStyle=C.ball;c.beginPath();c.moveTo(ax,62);c.lineTo(ax-10,80);c.lineTo(ax+10,80);c.fill();
    drawFig(c,{color:C.club,num:heroP()?heroP().num:9,gk:false,seed:heroP()?heroP().id+heroP().name:'t',flip:false},262,300,44);
    const p=G.shot?G.shot.p:0, bx=280+(ax-280)*p, by=262-(262-40)*p; dot(bx,by,8,C.ball);
  }
  if(G.k==='def'){
    [140,280,420].forEach(x=>{c.setLineDash([8,10]);c.beginPath();c.moveTo(x-70,0);c.lineTo(x-70,320);c.stroke();c.setLineDash([])});
    c.beginPath();c.moveTo(490,0);c.lineTo(490,320);c.stroke();
    const lx=[140,280,420];
    if(G.phase!=='end'){drawFig(c,{color:'#56687C',num:9,gk:false,seed:'tatt',flip:true},lx[G.al],G.ay+20,40);dot(lx[G.al]-14,G.ay+16,6,C.ball)}
    drawFig(c,{color:C.club,num:heroP()?heroP().num:4,gk:false,seed:heroP()?heroP().id+heroP().name:'td',flip:false},lx[G.lane],292,44);
  }
  if(G.k==='vit'){
    c.fillStyle='#10233D';c.fillRect(230,40,100,190);
    dot(280,90,32,G.phase==='play'&&G.light==='red'?'#F0456F':'#3a1520');
    dot(280,180,32,G.phase==='play'&&G.light==='green'?'#1E9E68':'#12301f');
    c.fillStyle='#fff';c.font='700 22px "Baloo 2",sans-serif';
    if(G.phase==='play')c.fillText(G.light==='red'?'Prêts…':'PARTEZ !',280,280);
  }
  if(G.k==='tech'){
    for(let i=0;i<5;i++){const x=80+i*100,passed=i<G.round;c.fillStyle=passed?'rgba(255,255,255,.35)':'#FF8A3D';c.beginPath();c.moveTo(x,60);c.lineTo(x-12,95);c.lineTo(x+12,95);c.fill()}
    drawFig(c,{color:C.club,num:heroP()?heroP().num:8,gk:false,seed:heroP()?heroP().id+heroP().name:'tt',flip:false},30+Math.min(G.round,5)*100,140,40);
    c.fillStyle='rgba(255,255,255,.25)';c.fillRect(60,220,440,34);c.fillStyle='#1E9E68';c.fillRect(G.zx,220,G.zw,34);
    c.strokeRect(60,220,440,34);c.fillStyle=C.ball;c.fillRect(G.cur-4,210,8,54);
  }
  if(G.flash){c.fillStyle='rgba(8,24,48,.72)';c.fillRect(0,125,560,70);c.fillStyle=G.flash.ok?C.ball:'#fff';c.font='800 34px "Baloo 2",sans-serif';c.fillText(G.flash.txt,280,172)}
  if(G.phase==='end'){c.fillStyle='rgba(8,24,48,.8)';c.fillRect(0,0,560,320);c.fillStyle=C.ball;c.font='800 54px "Baloo 2",sans-serif';c.fillText(`${G.score} / 5`,280,150);
    c.fillStyle='#fff';c.font='700 24px "Baloo 2",sans-serif';c.fillText(G.score>=4?'Super séance !':G.score>=2?'Pas mal, continue !':'Séance difficile, on réessaiera !',280,200)}
}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-mg]');if(b){e.preventDefault();gameInput(b.dataset.mg)}});
document.addEventListener('pointerdown',e=>{
  const hb=e.target.closest('[data-hero]');
  if(hb){e.preventDefault();const hv=hb.dataset.hero;if(/^z\d$/.test(hv))saveAnswer(+hv[1]);else if(hv==='stop')heroStop();else heroChoose(hv,hb.dataset.s);return}
  if(ui.hm&&ui.hm.phase==='time'&&e.target.closest('#sheet')){e.preventDefault();heroStop();return}
  const cv=e.target.closest('#mg');
  if(cv&&GAME){e.preventDefault();if(GAME.phase==='end'){gameInput('done');return}
    const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*560/r.width;
    if(GAME.k==='def'){GAME.lane=clamp(Math.round((x-140)/140),0,2)} else if(GAME.k==='gk') gameInput('z'+(x<187?0:x<373?1:2)); else if(GAME.k==='slalom') gameInput(x<280?'left':'right'); else gameInput('act')}
});
document.addEventListener('keydown',e=>{if(ui.hm&&ui.hm.type==='save'){const z={ArrowLeft:0,ArrowDown:1,ArrowUp:1,ArrowRight:2,'1':0,'2':1,'3':2}[e.key];if(z!=null){e.preventDefault();saveAnswer(z)}return}if(ui.hm&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(ui.hm.phase==='time')heroStop();return}});
document.addEventListener('keydown',e=>{if(!GAME)return;const k=(GAME.k==='gk'?{ArrowLeft:'z0',ArrowDown:'z1',ArrowUp:'z1',ArrowRight:'z2',Enter:'act',' ':'act'}:{' ':'act',Enter:'act',ArrowLeft:'left',ArrowRight:'right'})[e.key];if(k){e.preventDefault();gameInput(GAME.phase==='end'&&k==='act'?'done':k)}});

