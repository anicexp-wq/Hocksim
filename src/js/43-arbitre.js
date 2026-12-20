/* ======================= ARBITRAGE : mode Arbitre (diplômes U8/U10/U12, Sifflet d'Or), arbitres visibles en match, jauge fair-play ======================= */

/* ---------- le personnage arbitre (dessiné à la main, bras articulés pour les gestes officiels) ---------- */
/* angles en degrés depuis « bras le long du corps » ; positif = vers la droite de l'écran */
function umpPose(g,d,t){d=d||1;const sw=Math.sin(t/160);
  switch(g){
    case 'run':return {l:[-30*sw,-30*sw+20],r:[30*sw,30*sw+20]};
    case 'whistle':return {l:[-10,-6],r:[150,-150+300],wh:1};
    case 'fh':return d>0?{l:[-8,-8],r:[90,90]}:{l:[-90,-90],r:[8,8]};
    case 'pc':case 'goal':return d>0?{l:[80,95],r:[98,92]}:{l:[-98,-92],r:[-80,-95]};
    case 'ps':return d>0?{l:[178,178],r:[55,55]}:{l:[-55,-55],r:[-178,-178]};
    case 'adv':return d>0?{l:[-8,-8],r:[135,135]}:{l:[-135,-135],r:[8,8]};
    case 'play':{const k=Math.sin(t/220)*18;return {l:[-35+k,-55+k],r:[35-k,55-k]}}
    case 'card':return {l:[-8,-8],r:[172,180]};
    default:return {l:[-10+3*sw,-6],r:[10-3*sw,6]}}}
function umpFig(c,x,y,h,g,d,t,o){o=o||{};const u=h/10,P=umpPose(g,d,t),shirt=o.shirt||'#FF3E9A',skin=o.skin||'#F2C29B';
  c.save();c.lineCap='round';c.lineJoin='round';
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,y,2.2*u,.6*u,0,0,7);c.fill();
  const run=g==='run',ph=Math.sin(t/120)*(run?1:0);
  /* jambes */
  [[-.55,ph],[.55,-ph]].forEach(([ox,k])=>{c.strokeStyle=skin;c.lineWidth=.75*u;c.beginPath();c.moveTo(x+ox*u,y-4.6*u);c.lineTo(x+ox*u+k*1.2*u,y-2.4*u);c.stroke();
    c.strokeStyle='#15171d';c.lineWidth=.8*u;c.beginPath();c.moveTo(x+ox*u+k*1.2*u,y-2.4*u);c.lineTo(x+ox*u+k*1.6*u,y-.35*u);c.stroke();
    c.fillStyle='#fff';c.beginPath();c.ellipse(x+ox*u+k*1.6*u+.25*u,y-.25*u,.6*u,.3*u,0,0,7);c.fill()});
  /* short + maillot */
  c.fillStyle='#15171d';c.beginPath();c.roundRect(x-1.3*u,y-5.5*u,2.6*u,1.3*u,.3*u);c.fill();
  c.fillStyle=shirt;c.strokeStyle='#15171d';c.lineWidth=Math.max(1,.18*u);c.beginPath();c.roundRect(x-1.35*u,y-8.2*u,2.7*u,3.1*u,.6*u);c.fill();c.stroke();
  c.fillStyle='#15171d';c.fillRect(x-1.35*u,y-6.2*u,2.7*u,.25*u);
  /* bras */
  const arm=(sx,a)=>{const r=Math.PI/180,x0=x+sx*1.25*u,y0=y-7.8*u,x1=x0+Math.sin(a[0]*r)*1.75*u,y1=y0+Math.cos(a[0]*r)*1.75*u,x2=x1+Math.sin(a[1]*r)*1.65*u,y2=y1+Math.cos(a[1]*r)*1.65*u;
    c.strokeStyle=shirt;c.lineWidth=.85*u;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+(x1-x0)*.55,y0+(y1-y0)*.55);c.stroke();
    c.strokeStyle=skin;c.lineWidth=.62*u;c.beginPath();c.moveTo(x0+(x1-x0)*.5,y0+(y1-y0)*.5);c.lineTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    c.fillStyle=skin;c.beginPath();c.arc(x2,y2,.42*u,0,7);c.fill();return [x2,y2]};
  arm(-1,P.l);const hr=arm(1,P.r);
  if(g==='card'){c.fillStyle=o.card==='jaune'?'#FFD400':o.card==='rouge'?'#E0182D':'#22C27A';c.strokeStyle='#000';c.lineWidth=Math.max(1,.12*u);c.beginPath();c.roundRect(hr[0]-.55*u,hr[1]-1.9*u,1.1*u,1.5*u,.15*u);c.fill();c.stroke()}
  /* tête */
  const hx=x,hy=y-9.2*u;c.fillStyle=skin;c.strokeStyle='#15171d';c.lineWidth=Math.max(1,.15*u);c.beginPath();c.arc(hx,hy,1.05*u,0,7);c.fill();c.stroke();
  c.fillStyle=o.hair||'#3b2a1a';c.beginPath();c.arc(hx,hy-.15*u,1.08*u,Math.PI*1.05,Math.PI*1.95);c.fill();
  c.fillStyle='#15171d';c.beginPath();c.arc(hx-.38*u,hy+.05*u,.13*u,0,7);c.arc(hx+.38*u,hy+.05*u,.13*u,0,7);c.fill();
  /* sifflet */
  if(P.wh){c.fillStyle='#C9D2DC';c.beginPath();c.roundRect(hx+.2*u,hy+.45*u,.9*u,.42*u,.2*u);c.fill();c.strokeStyle='#fff';c.lineWidth=Math.max(1,.15*u);
    for(let i=0;i<3;i++){const a=-.6+i*.6;c.beginPath();c.moveTo(hx+1.4*u+Math.cos(a)*.4*u,hy+.6*u+Math.sin(a)*.4*u);c.lineTo(hx+1.4*u+Math.cos(a)*1.1*u,hy+.6*u+Math.sin(a)*1.1*u);c.stroke()}}
  else{c.strokeStyle='#15171d';c.lineWidth=Math.max(1,.12*u);c.beginPath();c.arc(hx,hy+.3*u,.35*u,.2,Math.PI-.2);c.stroke();
    c.strokeStyle='#9AA3AE';c.beginPath();c.moveTo(hx-.5*u,hy+1*u);c.lineTo(hx,y-7.2*u);c.lineTo(hx+.5*u,hy+1*u);c.stroke();c.fillStyle='#C9D2DC';c.beginPath();c.arc(hx,y-7.1*u,.25*u,0,7);c.fill()}
  c.restore()}
function umpBubble(c,x,y,txt,s){s=s||1;c.save();c.font=`900 ${Math.round(12*s)}px "Baloo 2",sans-serif`;const w=c.measureText(txt).width+14*s,h=20*s;
  c.fillStyle='#fff';c.strokeStyle='#15171d';c.lineWidth=2;c.beginPath();c.roundRect(x-w/2,y-h-8*s,w,h,8*s);c.fill();c.stroke();
  c.beginPath();c.moveTo(x-5*s,y-8*s);c.lineTo(x,y-1);c.lineTo(x+5*s,y-8*s);c.fill();
  c.fillStyle='#15171d';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y-h/2-8*s);c.restore()}
const GEST={fh:'Coup franc : un bras tendu dans le sens où attaque l’équipe qui a le coup franc',pc:'Corner court : les deux bras tendus vers le but',goal:'But : les deux bras tendus vers le centre du terrain',
  ps:'Penalty stroke : un bras vers le point de penalty, l’autre bras en l’air',adv:'Avantage : un bras levé devant, dans le sens de l’attaque',play:'On laisse jouer : les bras qui balaient vers l’avant',card:'Carton : on le montre bien haut'};

/* ---------- arbitres visibles pendant les matchs ---------- */
const UMP={a:null,b:null,sc:null,cd:null,fl:null};
const umpOn=()=>S&&!S.umpOff;
function umpReset(){UMP.a={X:RPL*.7,Z:-1.3,g:'',d:1,until:0,txt:''};UMP.b={X:RPL*.3,Z:RPW+1.3,g:'',d:1,until:0,txt:''};UMP.sc=null;UMP.cd=null}
function umpWho(X){return X>=RPL/2?UMP.a:UMP.b}
function umpSig(X,g,dirX,txt,ms,card){if(!umpOn())return;if(!UMP.a)umpReset();const U=umpWho(X);U.g=g;U.dX=dirX;U.txt=txt;U.card=card;U.dur=ms||2200;U.seen=0;U.until=performance.now()+U.dur}
function umpDraw(c,t,M){if(!umpOn()||!M||M.fast)return;const I=L3.inv;if(!I||L3.bX==null)return;if(!UMP.a||UMP.m!==M){umpReset();UMP.m=M}
  const P=(X,Y,Z)=>{const ex=X-I.C[0],ey=Y-I.C[1],ez=Z-I.C[2],cx=ex*I.c1-ez*I.s1,cz=ex*I.s1+ez*I.c1,v1=ey*I.c2+cz*I.s2,v2=cz*I.c2-ey*I.s2;if(v2<.6)return null;return [I.W/2+cx*I.f/v2,I.H*.5-v1*I.f/v2,v2]};
  /* but marqué : geste vers le centre */
  const sc=M.us+'-'+M.them;if(UMP.sc==null)UMP.sc=sc;if(sc!==UMP.sc){const ours=M.us>+UMP.sc.split('-')[0];UMP.sc=sc;umpSig(ours?RPL*.9:RPL*.1,'goal',ours?-1:1,'But !',2600)}
  const dt=Math.min(.05,(t-(UMP.t||t))/1000);UMP.t=t;const now=performance.now(),bx=L3.bX,K=(pilOn(M)||FS.on)?Math.max(1,(L3.figK||1.55)*.85):1;
  [[UMP.a,RPL*.46,RPL*.93],[UMP.b,RPL*.07,RPL*.54]].forEach(([U,lo,hi])=>{const tx=clamp(bx,lo,hi),dx=tx-U.X,sp=Math.min(Math.abs(dx),6.5*dt);U.X+=Math.sign(dx)*sp;U.mv=sp>.03&&now>U.until;
    const q=P(U.X,0,U.Z),top=P(U.X,1.8,U.Z);if(!q||!top)return;const h=(q[1]-top[1])*K;if(!(h>8)||q[0]<-60||q[0]>I.W+60)return;
    let g=U.mv?'run':'',d=1;if(now<U.until){g=U.g;const a=P(U.X+(U.dX||1),0,U.Z);d=a&&a[0]<q[0]?-1:1}
    if(now<U.until&&h>=22&&q[0]>20&&q[0]<I.W-20&&q[1]>50&&q[1]<I.H-10)U.seen=now;
    umpFig(c,q[0],q[1],h,g,d,t,{card:U.card});if(now<U.until&&U.txt)umpBubble(c,q[0],q[1]-h*1.02,U.txt,h>60?1.15:.95)});
  /* arbitre hors de l'écran : il apparaît en médaillon pour que l'enfant voie toujours le geste */
  const A=[UMP.a,UMP.b].filter(U=>now<U.until&&U.g).sort((x,y)=>y.until-x.until)[0];if(!A||A.seen>A.until-(A.dur||2200)+50)return;
  const e=1-Math.max(0,(A.until-now))/(A.dur||2200),k=Math.min(1,e*6,(1-e)*8),h=Math.min(118,I.H*.3),x=14+h*.62-(1-k)*h*1.2,y=I.H*.6;
  const a=P(L3.bX,0,L3.bZw||RGZ),b2=P(L3.bX+(A.dX||1),0,L3.bZw||RGZ),d=a&&b2&&b2[0]<a[0]?-1:1;
  c.save();c.globalAlpha=Math.max(0,k);c.fillStyle='rgba(15,36,64,.55)';c.beginPath();c.roundRect(x-h*.6,y-h*1.15,h*1.2,h*1.2,12);c.fill();umpFig(c,x,y,h,A.g,d,t,{card:A.card});if(A.txt)umpBubble(c,x+h*.25,y-h*1.08,A.txt,1);c.restore()}
const _tfDrawU=tfDraw;tfDraw=function(c,W,H,t,M){_tfDrawU(c,W,H,t,M);try{umpDraw(c,t,M)}catch(e){}};
const _engFoulU=engFoul;engFoul=function(M,a,ai,d,dj){const E=M.eng,c=E&&E[a]&&E[a][ai],X=c?c.x:RPL/2,pc0=M.st&&M.st[a]?M.st[a].pc:0;
  const r=_engFoulU(M,a,ai,d,dj);if(M.fast)return r;
  try{const hero=d==='u'&&pilOn(M)&&dj===pilHi(M),dirA=a==='u'?1:-1,inC=M.pcx||(M.st&&M.st[a]&&M.st[a].pc>pc0);
    if(M.q&&M.q.some(f=>f.stroke))umpSig(X,'ps',dirA,'Penalty stroke !',2800);else if(inC)umpSig(X,'pc',dirA,'Corner court !',2600);else umpSig(X,'fh',dirA,hero?'Attention ⭐ !':'Coup franc',2000);
    if(d==='u')fpAdd(hero?-5:-3,hero?'faute de ton ⭐':'faute')}catch(e){}return r};
const _gpCardU=gpCard;gpCard=function(M,d,dj,why){const r=_gpCardU(M,d,dj,why);if(r&&!M.fast){try{const q=M.eng[d][dj];umpSig(q.x,'card',1,r==='jaune'?'🟨 5 min':'🟩 2 min',2600,r);if(d==='u')fpAdd(r==='jaune'?-10:-5,'carton '+r)}catch(e){}}return r};

/* ---------- jauge fair-play ---------- */
const fpOn=()=>S&&!S.fpOff;
function fpS(){if(!S.fp||typeof S.fp!=='object')S.fp={v:80,s:S.season,hist:[]};const F=S.fp;if(F.s!==S.season){F.hist=Array.isArray(F.hist)?F.hist:[];F.v=80;F.s=S.season}F.hist=Array.isArray(F.hist)?F.hist:[];return F}
const fpV=()=>Math.round(fpS().v);
function fpAdd(n,why){if(!fpOn()||!S)return;const F=fpS();const v0=F.v;F.v=clamp(F.v+n,0,100);if(F.v===v0)return;const M=ui.match;
  if(M&&!M.fast){M.fpD=(M.fpD||0)+n;callout(`🤝 Fair-play ${n>0?'+':''}${n}`,n>0?'ok':'bad')}}
function fpAfterMatch(M){if(!fpOn()||M.fast)return;const st=M.st||{u:{}};let n=0;if(!(st.u.c>0))n+=3;if(!(st.u.f>0))n+=3;if(n)fpAdd(n);
  const d=M.fpD||0;if(d)toast(`🤝 Fair-play ${d>0?'+':''}${d} : ${fpV()} / 100`)}
function fpSeasonEnd(){if(!fpOn())return;const F=fpS(),v=Math.round(F.v);let rw=0;if(v>=90){rw=80;unlock('fairplay')}else if(v>=75)rw=30;
  F.hist.push({s:S.season,v});if(F.hist.length>8)F.hist.shift();if(rw){S.coins=(S.coins||0)+rw;toast(`🤝 ${v>=90?'Trophée du fair-play':'Prix du fair-play'} : +${rw} 🪙`)}}
function openFairPlay(){const F=fpS(),v=Math.round(F.v),col=v>=90?'#1E9E68':v>=75?'#7CC242':v>=50?'#E59A00':'#F0456F',m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Fair-play"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <h2>🤝 Fair-play de ${esc(S.teams[0].name)}</h2><div class="fpbar"><i style="width:${v}%;background:${col}"></i><b>${v} / 100</b></div>
   <p>${v>=90?'Équipe modèle ! Les arbitres vous adorent.':v>=75?'Belle sportivité, continuez comme ça.':v>=50?'Attention aux fautes : la jauge baisse.':'Trop de fautes ! Joue la balle, pas le joueur.'}</p>
   <h3>Comment ça marche ?</h3><div class="fpr"><span>Faute de ton équipe</span><b>−3</b><span>Faute de ton joueur ⭐</span><b>−5</b><span>🟩 Carton vert</span><b>−5</b><span>🟨 Carton jaune</span><b>−10</b><span>Match sans carton</span><b>+3</b><span>Match sans faute</span><b>+3</b></div>
   <h3>En fin de saison</h3><p>90 et plus : <b>Trophée du fair-play</b> (80 🪙 + badge). 75 et plus : <b>Prix du fair-play</b> (30 🪙). La jauge repart à 80 chaque saison.</p>
   ${F.hist.length?`<h3>Les saisons passées</h3><p>${F.hist.map(h=>`S${h.s} : <b>${h.v}</b>`).join(' · ')}</p>`:''}
   <p class="hint">Astuce : tacle quand la balle est devant toi, jamais par derrière. Dans le Mode Arbitre, tu apprends à voir les fautes !</p></div>`}

/* ---------- MODE ARBITRE ---------- */
const REF_LV={u8:{n:'U8',t:'Arbitre débutant',ic:'🟢',nb:6,win:2.2,pass:60,need:null},u10:{n:'U10',t:'Arbitre de club',ic:'🔵',nb:8,win:1.6,pass:70,need:'u8'},u12:{n:'U12',t:'Arbitre national',ic:'🟣',nb:10,win:1.2,pass:70,need:'u10'}};
const REF_POOL={u8:['clean','foot','stick','goal','out','clean','foot'],u10:['clean','foot','stick','back','circle','adv','goal','nogoal','out','dist5'],u12:['clean','foot','stick','back','back2','circle','goalfoul','adv','goal','nogoal','out','dangerous','fh5','fhok','dist5']};
const REF_DECS={u8:['fhA','fhB','goal','outA','outB'],u10:['fhA','fhB','pc','goal','nogoal','outA','outB'],u12:['fhA','fhB','pc','ps','goal','nogoal','outA','outB']};
const REF_CONF={fhA:['fhB','pc','outA'],fhB:['fhA','outB','pc'],pc:['fhA','ps','goal'],ps:['pc','fhA','goal'],goal:['nogoal','pc','fhA'],nogoal:['goal','fhB','pc'],outA:['outB','fhA','fhB'],outB:['outA','fhB','fhA']};
const REF_GEST={fhA:['fh',1],fhB:['fh',-1],pc:['pc',1],ps:['ps',1],goal:['goal',-1],nogoal:['fh',-1],outA:['fh',1],outB:['fh',-1],adv:['adv',1],clean:['play',1]};
const REF_FICHE={u8:[['play',1,'Si le défenseur prend la balle avec sa crosse sans toucher le joueur : c’est propre, on laisse jouer.'],['fh',1,'La balle touche un PIED, ou une crosse frappe la crosse ou les jambes d’un joueur : faute ! Coup franc pour l’équipe qui a subi la faute.'],['goal',-1,'La balle passe entièrement la ligne dans le but : BUT ! Les deux bras vers le centre.'],['fh',-1,'La balle sort sur le côté : remise en jeu pour l’équipe qui ne l’a PAS touchée en dernier.']],
 u10:[['pc',1,'Faute d’un défenseur DANS son cercle : corner court pour les attaquants. Les deux bras vers le but.'],['adv',1,'Faute, mais l’équipe qui l’a subie garde la balle et peut attaquer : on crie « Avantage ! » et on laisse jouer.'],['card',1,'Faute dangereuse (tacle par derrière) : carton vert, 2 minutes dehors. Le carton jaune, c’est 5 minutes.'],['fh',-1,'Un but ne compte que si le tir part de l’intérieur du cercle. Sinon : pas de but, coup franc pour les défenseurs.'],['fh',1,'Coup franc : les adversaires reculent à 5 mètres de la balle. S’il est plus près et qu’il joue la balle : faute !']],
 u12:[['ps',1,'Faute exprès pour empêcher un but tout fait : penalty stroke ! Un bras vers le point, l’autre en l’air.'],['card',1,'Déjà un carton vert et encore une faute dangereuse : carton jaune.'],['fh',-1,'Balle levée dangereuse vers un joueur : faute de celui qui l’a levée.'],['fh',1,'Coup franc d’attaque près du cercle : on recule la balle à 5 m du cercle, tout le monde à 5 m. L’attaquant n’entre dans le cercle qu’une fois que la balle a fait 5 m (ou a été touchée par un autre joueur).'],['pc',1,'Corner court : 4 défenseurs + le gardien derrière la ligne de fond, les autres derrière la ligne médiane, les attaquants hors du cercle. La balle doit SORTIR du cercle avant le tir, et le premier tir frappé ne monte pas plus haut que la planche (46 cm).']]};
let RF=null;
function refS(){if(!S.ref||typeof S.ref!=='object')S.ref={best:{},stars:{},dip:{},n:0};const F=S.ref;F.best=F.best||{};F.stars=F.stars||{};F.dip=F.dip||{};return F}
const refName=()=>{const H=S.heroMode&&heroP();return H?first(H):'toi'};
const refUnlocked=lv=>{const n=REF_LV[lv].need;return !n||!!refS().dip[n]};
function openRef(){RF=null;const F=refS(),m=$('#modal');m.hidden=false;
  const cards=Object.entries(REF_LV).map(([k,L])=>{const ok=refUnlocked(k),st=F.stars[k]||0,dp=F.dip[k];
    return `<div class="reflv${ok?'':' lock'}"><span class="reflvic">${ok?L.ic:'🔒'}</span><b>${L.n} · ${esc(L.t)}</b><small>${ok?('★'.repeat(st)+'☆'.repeat(3-st))+(F.best[k]!=null?` · record ${F.best[k]} %`:''):`Réussis d’abord le diplôme ${REF_LV[L.need].n}`}</small>
     <div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap">${ok?`<button class="btn sm go" data-act="refgo" data-v="${k}">🧑‍⚖️ Arbitrer</button>`:''}<button class="btn sm" data-act="reffiche" data-v="${k}">📘 Règles</button>${dp?`<button class="btn sm" data-act="refdip" data-v="${k}">🎓 Diplôme</button>`:''}</div></div>`}).join('');
  const sor=!!(S.uniq&&S.uniq.own&&S.uniq.own.sOr);
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Mode Arbitre"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <h2>🧑‍⚖️ Mode Arbitre</h2><p>Cette fois, c’est <b>${esc(refName())}</b> qui tient le sifflet ! Regarde l’action, <b>siffle</b> au bon moment, choisis la <b>décision</b>${''}, le <b>carton</b> et le <b>geste</b> de l’arbitre.</p>
   <div class="reflvs">${cards}</div>
   <div class="refsor${sor?' on':''}"><span>🏅</span><div><b>Sifflet d’Or</b><small>${sor?'Gagné ! Ton joueur ⭐ porte le surnom « au Sifflet d’Or ».':'Objet unique : obtiens le diplôme d’arbitre U12.'}</small></div></div>
   <p class="hint">Un diplôme par niveau : ${Object.values(REF_LV).map(L=>`${L.n} à ${L.pass} %`).join(', ')}. Chaque match arbitré rapporte des pièces 🪙.</p></div>`}
function refFiche(lv){const m=$('#modal');m.hidden=false;const lvs=Object.keys(REF_LV),upto=lvs.slice(0,lvs.indexOf(lv)+1);
  const rows=upto.map(k=>`<h3>${REF_LV[k].ic} ${REF_LV[k].n}</h3>`+REF_FICHE[k].map(([g,d,tx])=>`<div class="reffi"><canvas data-g="${g}" data-d="${d}" width="84" height="100"></canvas><p>${esc(tx)}</p></div>`).join('')).join('');
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Règles de l’arbitre"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>📘 La fiche de l’arbitre ${REF_LV[lv].n}</h2>${rows}
   <div class="row" style="justify-content:center;gap:8px;margin-top:8px"><button class="btn" data-act="refopen">⬅️ Retour</button>${refUnlocked(lv)?`<button class="btn go" data-act="refgo" data-v="${lv}">🧑‍⚖️ Arbitrer ${REF_LV[lv].n}</button>`:''}</div></div>`;refGestCanvases(m)}
function refGestCanvases(root){root.querySelectorAll('canvas[data-g]').forEach(cv=>{const c=cv.getContext('2d'),W=cv.width,H=cv.height;c.clearRect(0,0,W,H);
  c.fillStyle='#2f7a3a';c.fillRect(0,H*.82,W,H*.18);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(W-6,H*.84);c.lineTo(W-6,H*.6);c.lineTo(W-1,H*.6);c.stroke();
  c.font='9px sans-serif';c.fillStyle='#fff';c.textAlign='right';c.fillText('but',W-9,H*.66);
  umpFig(c,W*.45,H*.93,H*.78,cv.dataset.g,+cv.dataset.d||1,1000,{card:'vert'})})}
function refCol(h){h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16)||0;return [n>>16&255,n>>8&255,n&255]}
function refTeams(){const pool=S.teams.slice(1);const A=pick(pool),ca=refCol(A.color),far=t=>{const c=refCol(t.color);return Math.hypot(c[0]-ca[0],c[1]-ca[1],c[2]-ca[2])};let B=pick(pool.filter(t=>t!==A&&far(t)>150))||pick(pool.filter(t=>t!==A&&far(t)>90));if(!B)B=pool.find(t=>t!==A)||S.teams[0];return [{name:A.name,color:A.color},{name:B.name,color:B.color}]}
function refStart(lv){if(!refUnlocked(lv))return;const L=REF_LV[lv],[A,B]=refTeams(),pool=REF_POOL[lv].slice();let list=shuffle(pool).slice(0,L.nb);
  while(list.length<L.nb)list.push(pick(pool));if(!list.includes('clean'))list[0]='clean';if(!list.includes('goal'))list[1]='goal';list=shuffle(list);
  RF={lv,L,A,B,list,i:0,pts:0,res:[],cam:{x:34,z:22},t:0,ph:'watch',last:0,msgT:0};const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box refbox" role="dialog" aria-modal="true" aria-label="Arbitrage"><div class="refhd"><b>🧑‍⚖️ Arbitre ${L.n}</b><span id="refn"></span><span id="refsc" class="refsc"></span><button class="mx" data-act="refopen" aria-label="Fermer">✕</button></div>
   <div class="refteams"><span><i style="background:${A.color}"></i>${esc(A.name)} ➡️ attaque</span><span><i style="background:${B.color}"></i>${esc(B.name)} défend</span></div>
   <div class="refcvw"><canvas id="refcv"></canvas><div id="refmsg"></div></div><div id="refp" class="refp"></div></div>`;
  refNewInc();RF.last=performance.now();const tok=RF.tok={};const lp=ts=>{if(!RF||RF.tok!==tok)return;if(refStep(ts)!==false)requestAnimationFrame(lp)};requestAnimationFrame(lp)}
function refHud(){const n=$('#refn'),s=$('#refsc');if(n)n.textContent=`Action ${RF.i+1}/${RF.L.nb}`;if(s)s.textContent=`${Math.round(RF.pts*10)/10} pts`}
function refMsg(t){const e=$('#refmsg');if(!e)return;e.textContent=t;e.style.opacity=1;RF.msgT=performance.now()}
function refNewInc(){const k=RF.list[RF.i];RF.inc=refMake(k,RF.lv);RF.t=-0.9;RF.ph='watch';RF.wh=null;RF.cur={w:0,d:0,c:0,g:0,lines:[],dec:null};RF.ug=null;RF.react=null;refHud();refMsg(RF.inc.spot?`🏑 Coup franc pour ${RF.A.name} !`:`👀 Action ${RF.i+1} : observe bien !`);refPanelWatch()}
function refPanelWatch(){const p=$('#refp');if(!p)return;p.innerHTML=`<div class="refbtns"><button class="btn refwh" data-act="refwh">📣 SIFFLER</button>${RF.lv!=='u8'?'<button class="btn refadv" data-act="refadv">👐 AVANTAGE</button>':''}</div>
  <p class="hint" style="margin:6px 0 0">Siffle dès que tu vois une faute, un but ou une sortie.${RF.lv!=='u8'?' Faute mais l’équipe garde la balle et attaque ? « Avantage » !':''} Si c’est propre : ne touche à rien, laisse jouer. Au moment du duel, le jeu passe au ralenti : regarde bien les deux joueurs entourés 👀.</p>`}
/* ---------- fabrication d'une action ---------- */
function refMake(k,lv){const p=2.6+R()*1.2,I={k,tI:p,acts:{},ball:[],cue:null,whistle:true,dec:null,card:null,warn:null,v:null},zc=12+R()*22;
  const ac=(id,team,num,kf,o)=>{I.acts[id]={id,team,num,kf,...(o||{})}};
  const sup=(xm,z)=>{ac('A2','A',7,[[0,xm-6,clamp(z+9,3,43)],[8,xm+5,clamp(z+8,3,43)]]);ac('A3','A',10,[[0,xm-11,clamp(z-8,3,43)],[8,xm-1,clamp(z-9,3,43)]]);
    ac('B2','B',4,[[0,Math.min(52,xm+7),clamp(z-7,3,43)],[8,Math.min(52,xm+4),clamp(z-5,3,43)]]);ac('B3','B',5,[[0,Math.min(52,xm+9),clamp(z+10,3,43)],[8,Math.min(52,xm+6),clamp(z+7,3,43)]]);
    ac('GK','B',1,[[0,54,RGZ],[8,54,RGZ+(z-RGZ)*.08]],{gk:true})};
  const loose=(t0,to,t1)=>I.ball.push({t0,t1:t1||t0+.8,to:[to[0],0,to[1]]});
  const xm=34+R()*5,zm=zc;
  const meet=(back)=>{ac('A1','A',9,[[0,xm-9,zm],[p,xm,zm],[p+2.5,xm+1.2,zm+.3]]);
    ac('B1','B',3,back?[[0,xm-13,zm-3],[p,xm-.7,zm-.2],[p+2.5,xm-.2,zm+1.2]]:[[0,xm+6,zm+4],[p,xm+.8,zm+.4],[p+2.5,xm+.4,zm+1.4]])};
  switch(k){
    case 'clean':meet();I.acts.A1.kf[2]=[p+2.5,xm+2,zm-1.5];I.acts.B1.kf[2]=[p+2.5,xm-6,zm+3];I.ball.push({t0:0,t1:p,att:'A1'},{t0:p,t1:9,att:'B1'});I.cue={t:p,id:'B1',ic:'🏑',h:.2};I.whistle=false;
      I.expl='Beau tacle ! La crosse du défenseur a pris la balle sans toucher le joueur : on laisse jouer.';break;
    case 'foot':{const who=R()<.6?'B':'A';I.v=who;meet();I.ball.push({t0:0,t1:p,att:'A1'});
      if(who==='B'){loose(p,[xm-1.5,zm+4.5],p+.7);loose(p+.7,[xm-2.3,zm+5.3],p+2);I.cue={t:p,id:'B1',ic:'🦶',h:.15};I.dec='fhA';I.expl=`La balle a touché le pied du défenseur : faute ! Coup franc pour ${RF.A.name}, l’équipe qui attaquait.`}
      else{I.acts.B1.kf=[[0,xm+9,zm+5],[p,xm+3.5,zm+2],[p+2.5,xm+2.5,zm+2]];loose(p,[xm+3,zm-3],p+.8);I.cue={t:p,id:'A1',ic:'🦶',h:.15};I.dec='fhB';I.expl=`Oups, la balle a touché le pied de l’attaquant : faute de ${RF.A.name} ! Coup franc pour ${RF.B.name}.`}
      I.acts.A1.kf[2]=[p+2.5,xm+.6,zm+.4];break}
    case 'stick':meet();I.ball.push({t0:0,t1:p});loose(p,[xm+2.5,zm-1.5],p+1.2);I.ball[0].att='A1';I.cue={t:p,id:'A1',ic:'💥',h:.5};I.acts.A1.fall={t:p,a:.55};I.dec='fhA';
      I.expl=`Le défenseur a frappé la crosse et les jambes de l’attaquant au lieu de jouer la balle : coup franc pour ${RF.A.name}.`;break;
    case 'back':case 'back2':meet(true);I.acts.A1.kf=[[0,xm-9,zm],[p,xm,zm],[p+.4,xm+.6,zm]];I.ball.push({t0:0,t1:p,att:'A1'});loose(p,[xm+3,zm+1],p+1);I.cue={t:p,id:'A1',ic:'💥',h:.5};I.acts.A1.fall={t:p,a:1.3};I.dec='fhA';
      if(k==='back'){I.card=['vert'];I.expl=`Tacle par derrière : c’est dangereux ! Coup franc pour ${RF.A.name} et carton vert (2 minutes dehors).`}
      else{I.warn='B1';I.card=['jaune'];I.expl='Il avait DÉJÀ un carton vert et refait une faute dangereuse : cette fois, c’est le carton jaune (5 minutes dehors).'}break;
    case 'circle':{const z=RGZ+(R()-.5)*8,x=47;ac('A1','A',9,[[0,x-9,z+2],[p,x,z],[p+2.5,x+.6,z+.4]]);ac('B1','B',3,[[0,x+4,z-4],[p,x+.8,z-.4],[p+2.5,x+.6,z-1]]);I.ball.push({t0:0,t1:p,att:'A1'});
      const ft=R()<.5;if(ft){loose(p,[x-1,z-4],p+.7);I.cue={t:p,id:'B1',ic:'🦶',h:.15}}else{loose(p,[x+2,z+1.5],p+1);I.cue={t:p,id:'A1',ic:'💥',h:.5};I.acts.A1.fall={t:p,a:.6}}
      I.dec='pc';I.expl=`Faute du défenseur DANS son cercle${ft?' (la balle sur le pied)':''} : corner court pour ${RF.A.name} !`;sup(x-6,z);return refFin(I)}
    case 'goalfoul':{const z=RGZ+(R()<.5?-1.5:1.5);ac('A1','A',9,[[0,39,z+3],[p,49.5,z],[p+.4,50.1,z]],{fall:{t:p,a:1.3}});ac('B1','B',3,[[0,35.5,z+5],[p,48.8,z+.3],[p+2,49.3,z+1]]);
      I.ball.push({t0:0,t1:p,att:'A1'});loose(p,[51.6,z-.5],p+1.2);I.cue={t:p,id:'A1',ic:'💥',h:.5};I.dec='ps';I.card=['vert','jaune'];
      I.expl='L’attaquant était seul devant le but et allait marquer : le défenseur l’a fait tomber exprès. Penalty stroke ! (tir seul face au gardien). Une faute exprès mérite aussi un carton.';sup(36,z);
      I.acts.A2.kf=[[0,30,8],[8,38,9]];I.acts.A3.kf=[[0,28,38],[8,36,36]];I.acts.B2.kf=[[0,40,10],[8,44,12]];I.acts.B3.kf=[[0,41,36],[8,45,33]];return refFin(I)}
    case 'adv':meet();I.acts.A1.kf=[[0,xm-9,zm],[p,xm,zm],[p+3.2,xm+10.5,zm+(RGZ-zm)*.5]];I.acts.B1.kf[2]=[p+2.5,xm-.5,zm+.8];I.acts.B1.fall={t:p+.1,a:-.5};I.ball.push({t0:0,t1:9,att:'A1'});I.cue={t:p,id:'B1',ic:'💥',h:.5};I.whistle='adv';
      I.expl=`Il y a eu faute… mais ${RF.A.name} a gardé la balle et file vers le but ! En sifflant, on les aurait punis. On crie « Avantage ! » et on laisse jouer.`;break;
    case 'goal':case 'nogoal':{const zs=RGZ+(R()-.5)*8,xs=k==='goal'?45.5:39.5,tS=p-(k==='goal'?.5:.75),gz=RGZ+(R()-.5)*2.6;ac('A1','A',9,[[0,xs-9,zm*.5+zs*.5],[tS,xs,zs],[p+2,xs+1,zs]],{shoot:tS});ac('B1','B',3,[[0,xs+3,zs-6],[p,xs+2,zs-3],[p+2,xs+2.5,zs-2]]);
      I.ball.push({t0:0,t1:tS,att:'A1'},{t0:tS,t1:p,to:[55.15,.35,gz]},{t0:p,t1:p+.3,to:[56,0,gz]});I.acts.GKdive={t:p-.1};I.net={t:p,z:gz};
      if(k==='goal'){I.dec='goal';I.expl='Le tir part de l’intérieur du cercle et la balle passe la ligne : BUT ! L’arbitre montre le centre avec les deux bras.'}
      else{I.dec='nogoal';I.expl=`Regarde où était l’attaquant : le tir est parti EN DEHORS du cercle. Au hockey, ce but ne compte pas ! Coup franc pour ${RF.B.name}.`}
      sup(xs-4,zs);I.acts.GK.kf=[[0,54,RGZ],[p-.2,54,RGZ],[p+.3,54,RGZ+(gz>RGZ?-1.2:1.2)]];return refFin(I)}
    case 'out':{const who=R()<.6?'B':'A',x=xm;I.v=who;ac('A1','A',9,[[0,x-9,5.5],[p-.5,x-1,4.6],[p+2,x+.5,3.6]]);
      ac('B1','B',3,who==='B'?[[0,x+5,9],[p-.5,x-.2,5.4],[p+2,x+.3,4.6]]:[[0,x+8,11],[p,x+5,8],[p+2,x+4,7]]);I.ball.push({t0:0,t1:p-.5,att:'A1'},{t0:p-.5,t1:p+.15,to:[x+1.5,0,-1.2]},{t0:p+.15,t1:p+1,to:[x+2,0,-2]});
      if(who==='B'){I.cue={t:p-.5,id:'B1',ic:'🏑',h:.2};I.dec='outA';I.expl=`La balle sort sur le côté, touchée en dernier par la crosse de ${RF.B.name} : remise en jeu pour ${RF.A.name}.`}
      else{I.dec='outB';I.expl=`L’attaquant a poussé la balle trop loin, elle sort sur le côté : remise en jeu pour ${RF.B.name}.`}
      I.tI=p;sup(x,12);return refFin(I)}
    case 'fh5':case 'fhok':case 'dist5':{const an=(R()-.5)*1.1,ux=-Math.cos(an),uz=Math.sin(an),rS=k==='fh5'?RCIR+1.4:k==='fhok'?RCIR+R5+.3:RCIR+R5+3,sx=55+ux*rS,sz=RGZ+uz*rS,t0=2.3;I.spot=[sx,sz];I.t0=t0;
      if(k==='dist5'){const bx=sx-ux*1.7+uz*.6,bz=sz-uz*1.7-ux*.6;I.tI=t0+.4;ac('A1','A',9,[[0,sx,sz],[t0,sx,sz],[t0+2,sx-ux*.5,sz-uz*.5]]);ac('B1','B',3,[[0,bx,bz],[I.tI,bx,bz],[I.tI+2.5,bx-5,bz+2]]);
        I.ball.push({t0:0,t1:t0,att:'A1'},{t0,t1:I.tI,to:[bx-.4,.05,bz]},{t0:I.tI,t1:9,att:'B1'});I.dec='fhA';I.card=['none','vert'];
        I.expl=`Le défenseur était à MOINS de 5 mètres du coup franc et il a pris la balle : faute ! Coup franc pour ${RF.A.name}. Sur un coup franc, les adversaires reculent à 5 mètres.`}
      else{const ex=55+ux*8.5,ez=RGZ+uz*8.5,sp=4.2;I.tI=t0+(rS-RCIR)/sp;ac('A1','A',9,[[0,sx,sz],[t0,sx,sz],[t0+(rS-8.5)/sp,ex,ez],[t0+(rS-8.5)/sp+2,ex+.5,ez]]);
        ac('B1','B',3,[[0,sx-ux*(R5+1.2)+uz*2.5,sz-uz*(R5+1.2)-ux*2.5],[t0+.3,sx-ux*(R5+1.2)+uz*2.5,sz-uz*(R5+1.2)-ux*2.5],[I.tI+2,ex-ux*1.2+uz*1.5,ez-uz*1.2-ux*1.5]]);I.ball.push({t0:0,t1:9,att:'A1'});
        if(k==='fh5'){I.dec='fhB';I.expl=`Le coup franc a été tiré TROP PRÈS du cercle et l’attaquant est entré tout de suite : la balle n’avait pas fait ses 5 mètres. Faute de ${RF.A.name} : coup franc pour ${RF.B.name}. Le bon endroit, c’est 5 mètres en dehors du cercle.`}
        else{I.whistle=false;I.expl='Le coup franc était bien placé, 5 mètres en dehors du cercle, et la balle a fait ses 5 mètres avant d’entrer : tout est juste, on laisse jouer !'}}
      sup(sx-2,sz);return refFin(I)}
    case 'dangerous':{ac('A1','A',9,[[0,xm-8,zm],[p-.45,xm-1,zm],[p+2,xm-.5,zm]],{shoot:p-.45});ac('B1','B',3,[[0,xm+5,zm+.3],[8,xm+3.8,zm+.3]],{fall:{t:p,a:-.45}});
      I.ball.push({t0:0,t1:p-.45,att:'A1'},{t0:p-.45,t1:p,to:[xm+3.6,1.3,zm+.3]},{t0:p,t1:p+.7,to:[xm+2.2,0,zm+1.8]});I.cue={t:p,id:'B1',ic:'⚠️',h:1.4};I.dec='fhB';
      I.expl=`L’attaquant a levé la balle fort, droit sur un joueur : c’est dangereux ! Faute de ${RF.A.name}, coup franc pour ${RF.B.name}.`;break}}
  sup(xm,zm);return refFin(I)}
function refFin(I){if(I.whistle===true&&!I.dec)I.dec='fhA';const k=I.k,cu=I.cue,A1=I.acts.A1;
  if(k==='clean')I.fx={k:'clean',t:I.tI};else if(cu&&cu.ic==='🦶')I.fx={k:'foot',who:cu.id,t:cu.t};else if(k==='back'||k==='back2'||k==='goalfoul')I.fx={k:'back',t:I.tI};
  else if(k==='stick'||k==='adv'||k==='circle')I.fx={k:'stick',t:I.tI};else if(k==='goal'||k==='nogoal')I.fx={k:'shot',t:A1.shoot,end:I.tI};
  else if(k==='out')I.fx={k:'out',t:I.tI-.5,end:I.tI};else if(k==='dangerous')I.fx={k:'danger',t:A1.shoot,end:I.tI};else if(I.spot)I.fx={k:'fh',t:I.tI,spot:I.spot};else I.fx={k:'none',t:I.tI};return I}
/* ---------- positions au temps t ---------- */
function refPos(a,t){const K=a.kf;if(t<=K[0][0])return [K[0][1],K[0][2]];for(let i=1;i<K.length;i++){if(t<=K[i][0]){const k=(t-K[i-1][0])/Math.max(.001,K[i][0]-K[i-1][0]);return [K[i-1][1]+(K[i][1]-K[i-1][1])*k,K[i-1][2]+(K[i][2]-K[i-1][2])*k]}}const L=K[K.length-1];return [L[1],L[2]]}
function refBall(I,t){let pos=null;for(const s of I.ball){if(t<s.t0)break;const st=pos||refBallAt(I,s,s.t0);if(s.att){const a=I.acts[s.att],q=refPos(a,Math.min(t,s.t1)),q2=refPos(a,Math.min(t,s.t1)+.1);let dx=q2[0]-q[0],dz=q2[1]-q[1];const n=Math.hypot(dx,dz);if(n<.01){dx=a.team==='A'?1:-1;dz=0}else{dx/=n;dz/=n}pos=[q[0]+dx*.7,.05,q[1]+dz*.7+.25]}
    else if(s.to){const k=clamp((t-s.t0)/Math.max(.001,s.t1-s.t0),0,1),e=1-Math.pow(1-k,1.6),arc=s.to[1]>.5?0:(s.t1-s.t0>.5?.15:0);pos=[st[0]+(s.to[0]-st[0])*e,Math.max(.05,st[1]+(s.to[1]-st[1])*k+Math.sin(k*Math.PI)*arc),st[2]+(s.to[2]-st[2])*e]}
    else pos=st;if(t<=s.t1)return pos}return pos}
function refBallAt(I,s,t){const i=I.ball.indexOf(s);if(i<=0)return [30,.05,22];const pr=I.ball[i-1];const sv=I.ball.slice(0,i);return refBall({...I,ball:sv},Math.min(t,pr.t1))||[30,.05,22]}
/* ---------- boucle ---------- */
function refStep(ts){const cv=$('#refcv');if(!cv){RF=null;return false}const dt=Math.min(.05,(ts-RF.last)/1000);RF.last=ts;
  if(RF.rp){RF.rp.t+=dt*.3;if(RF.rp.t>RF.rp.end)RF.rp=null}else if(RF.ph==='watch'||RF.ph==='fb'){const I=RF.inc,ft=I.fx?I.fx.t:I.tI,sl=RF.ph==='watch'&&RF.t>ft-.7&&RF.t<I.tI+.45?.33:1;RF.t+=dt*sl}if(RF.ph==='watch')refCheckTime();
  const e=$('#refmsg');if(e&&performance.now()-RF.msgT>1500)e.style.opacity=0;
  try{refDraw(cv,ts,dt)}catch(er){console.warn(er)}}
function refCheckTime(){const I=RF.inc,W=RF.L.win;if(RF.t<=I.tI+W)return;const c=RF.cur;
  if(I.whistle===false){c.w=10;c.lines.push(['ok','Tu as laissé jouer : bravo, il n’y avait pas faute !'])}
  else if(I.whistle==='adv'){c.w=7;c.lines.push(['mid','Tu as laissé jouer, c’est bien… mais il fallait crier « Avantage ! » (bouton 👐) pour que les joueurs le sachent.'])}
  else{c.lines.push(['ko','Tu n’as pas sifflé ! Il fallait arrêter le jeu.']);RF.cur.dec=I.dec}
  refFeedback()}
function refWhistle(kind){if(!RF||RF.ph!=='watch')return;const I=RF.inc,t=RF.t,W=RF.L.win,c=RF.cur,u8=RF.lv==='u8';
  if(kind==='wh'){SND.whistle(1);refMsg('📣 PRIIIIT !');RF.ug=['whistle',1]}else{refMsg('👐 AVANTAGE !');SND.ding()}
  if(t<I.tI-.15){c.lines.push(['ko',`Trop tôt ! Il ne s’était encore rien passé. Attends de VOIR la faute.`]);if(I.dec)c.dec=I.dec;return refFeedback()}
  if(kind==='adv'){if(I.whistle==='adv'){c.w=10;c.lines.push(['ok','Avantage ! Bien vu : l’équipe qui a subi la faute continue son attaque.'])}
    else if(I.whistle===false)c.lines.push(['ko','Il n’y avait pas de faute, donc pas d’avantage à donner : il fallait juste laisser jouer.']);
    else{c.lines.push(['ko','Ici il fallait siffler : l’équipe qui a subi la faute avait perdu la balle.']);c.dec=I.dec}return refFeedback()}
  if(I.whistle===false){c.lines.push(['ko','Il n’y avait pas faute : la crosse a joué la balle proprement. On laisse jouer !']);return refFeedback()}
  if(I.whistle==='adv'){c.w=2;c.lines.push(['mid','Il y avait bien faute… mais l’équipe gardait la balle : il valait mieux laisser l’avantage.']);return refFeedback()}
  const quick=t-I.tI<W*.6;c.w=u8?(quick?5:4):(quick?4:3);c.lines.push(['ok',quick?'Bien sifflé, et vite !':'Bien sifflé !']);RF.ph='q-dec';refAskDec()}
const refDecLbl=v=>({fhA:`Coup franc pour ${RF.A.name}`,fhB:`Coup franc pour ${RF.B.name}`,pc:`Corner court pour ${RF.A.name}`,ps:`Penalty stroke pour ${RF.A.name}`,goal:`But pour ${RF.A.name} !`,nogoal:`Pas de but : coup franc pour ${RF.B.name}`,outA:`Remise en jeu pour ${RF.A.name}`,outB:`Remise en jeu pour ${RF.B.name}`,adv:'Avantage',clean:'On laisse jouer'})[v]||v;
function refAskDec(){const I=RF.inc,ok=REF_DECS[RF.lv],n=RF.lv==='u8'?3:4;let o=[I.dec];for(const x of REF_CONF[I.dec].concat(shuffle(ok.slice())))if(o.length<n&&ok.includes(x)&&!o.includes(x))o.push(x);o=shuffle(o);
  $('#refp').innerHTML=`<button class="btn sm refrp" data-act="refreplay">🔁 Revoir au ralenti</button><p class="refq">📣 Tu as sifflé. Quelle décision ?</p><div class="refch">${o.map(v=>`<button class="btn" data-act="refdec" data-v="${v}">${esc(refDecLbl(v))}</button>`).join('')}</div>`}
const refFoulDec=d=>['fhA','fhB','pc','ps'].includes(d);
function refBudget(){const u8=RF.lv==='u8',f=refFoulDec(RF.inc.dec);return u8?{d:5,c:0,g:0}:f?{d:3,c:1.5,g:1.5}:{d:4,c:0,g:2}}
function refDec(v){if(!RF||RF.ph!=='q-dec')return;const I=RF.inc,c=RF.cur,B=refBudget();c.dec=I.dec;
  if(v===I.dec){c.d=B.d;c.lines.push(['ok',`Bonne décision : ${refDecLbl(v)}.`])}else c.lines.push(['ko',`Ce n’était pas « ${refDecLbl(v)} » mais « ${refDecLbl(I.dec)} ».`]);
  if(RF.lv==='u8')return refFeedback();if(B.c){RF.ph='q-card';return refAskCard()}RF.ph='q-gest';refAskGest()}
function refAskCard(){const L=RF.lv==='u12'?['none','vert','jaune','rouge']:['none','vert','jaune'],lb={none:'Pas de carton',vert:'🟩 Vert (2 min)',jaune:'🟨 Jaune (5 min)',rouge:'🟥 Rouge'};
  $('#refp').innerHTML=`<button class="btn sm refrp" data-act="refreplay">🔁 Revoir au ralenti</button><p class="refq">${RF.inc.warn?'⚠️ Ce défenseur a déjà un carton vert… ':''}Faut-il un carton ?</p><div class="refch">${L.map(v=>`<button class="btn" data-act="refcard" data-v="${v}">${lb[v]}</button>`).join('')}</div>`}
function refCard(v){if(!RF||RF.ph!=='q-card')return;const I=RF.inc,c=RF.cur,B=refBudget(),acc=I.card||['none'];
  if(acc.includes(v)){c.c=B.c;c.lines.push(['ok',v==='none'?'Pas de carton : juste, la faute n’était pas dangereuse.':`Carton ${v} : bien vu !`])}
  else c.lines.push(['ko',acc[0]==='none'?`Pas besoin de carton ici${v==='rouge'?' : le rouge, c’est pour les fautes très graves.':' : la faute n’était pas dangereuse.'}`:`Il fallait un carton ${acc[acc.length-1]}.`]);
  RF.cardShown=acc[acc.length-1]!=='none'?acc[acc.length-1]:null;RF.ph='q-gest';refAskGest()}
function refAskGest(){const I=RF.inc,ok=REF_GEST[I.dec],all=[['fh',1],['fh',-1],['pc',1],['goal',-1],['ps',1],['adv',1]].filter(g=>!(g[0]===ok[0]&&g[1]===ok[1]));
  const near={fh:[['fh',-ok[1]],['adv',ok[1]]],pc:[['goal',-1],['fh',1]],goal:[['pc',1],['fh',-1]],ps:[['pc',1],['adv',1]]}[ok[0]]||shuffle(all).slice(0,2);
  RF.gopts=shuffle([ok,...near.slice(0,2)]);
  $('#refp').innerHTML=`<button class="btn sm refrp" data-act="refreplay">🔁 Revoir au ralenti</button><p class="refq">🙋 Montre le bon geste pour « ${esc(refDecLbl(I.dec))} » :</p><div class="refg">${RF.gopts.map((g,i)=>`<button class="refgb" data-act="refgest" data-v="${i}" aria-label="geste ${i+1}"><canvas data-g="${g[0]}" data-d="${g[1]}" width="84" height="100"></canvas></button>`).join('')}</div><p class="hint" style="margin:4px 0 0">Le but que ${esc(RF.A.name)} attaque est à droite.</p>`;
  refGestCanvases($('#refp'))}
function refGest(i){if(!RF||RF.ph!=='q-gest')return;const I=RF.inc,c=RF.cur,B=refBudget(),ok=REF_GEST[I.dec],g=RF.gopts[+i];
  if(g&&g[0]===ok[0]&&g[1]===ok[1]){c.g=B.g;c.lines.push(['ok','Bon geste !'])}else c.lines.push(['ko','Pas ce geste-là : regarde l’arbitre sur le terrain.']);refFeedback()}
function refFeedback(){const I=RF.inc,c=RF.cur,tot=Math.round((c.w+c.d+c.c+c.g)*10)/10;RF.ph='fb';RF.pts+=tot;RF.res.push({k:I.k,pts:tot});
  const show=c.dec||I.dec||(I.whistle==='adv'?'adv':'clean');RF.ug=REF_GEST[show]||['play',1];if(RF.cardShown&&refFoulDec(show)){RF.ugCard=RF.cardShown}else RF.ugCard=null;RF.cardShown=null;
  RF.react={t:RF.t,ok:tot>=7};{const ft=I.fx?I.fx.t:I.tI;RF.rp={t:Math.max(0,ft-1.2),end:Math.max(ft,I.tI)+1.4}}refHud();if(tot>=7)SND.ok();else SND.ko();
  const last=RF.i+1>=RF.L.nb,gx=GEST[RF.ug[0]]||'';
  $('#refp').innerHTML=`<button class="btn sm refrp" data-act="refreplay">🔁 Revoir au ralenti</button><div class="reffb"><div class="refpts ${tot>=7?'ok':tot>=4?'mid':'ko'}">${tot>=7?'✅':tot>=4?'🟠':'❌'} +${tot} pts</div>${c.lines.map(([k,t])=>`<p class="l">${k==='ok'?'✅':k==='mid'?'🟠':'❌'} ${esc(t)}</p>`).join('')}
   <p class="ex">📘 ${esc(I.expl||'')}</p>${gx&&show!=='clean'?`<p class="hint" style="margin:0 0 6px">🙋 Le geste : ${esc(gx)}.</p>`:''}<button class="btn go" data-act="refnext" style="width:100%">${last?'🏁 Voir mon résultat':'Action suivante ➡️'}</button></div>`}
function refNext(){if(!RF||RF.ph!=='fb')return;RF.i++;if(RF.i>=RF.L.nb)return refEnd();refNewInc()}
function refEnd(){const F=refS(),lv=RF.lv,L=RF.L,pct=Math.round(RF.pts/(L.nb*10)*100),st=pct>=90?3:pct>=75?2:pct>=50?1:0,coins=5+st*10;
  F.n=(F.n||0)+1;if(F.best[lv]==null||pct>F.best[lv])F.best[lv]=pct;F.stars[lv]=Math.max(F.stars[lv]||0,st);S.coins=(S.coins||0)+coins;
  let dipNew=false;if(pct>=L.pass&&!F.dip[lv]){F.dip[lv]={s:S.season||1,pct,d:new Date().toLocaleDateString('fr-BE')};dipNew=true;unlock('arbitre');try{albCard('🎓',`Diplôme d’arbitre ${L.n}`,`${pct} % de bonnes décisions`,'card')}catch(e){}if(lv==='u12'){unlock('siffletor');uqGive('sOr');const U=uqS();U.q=U.q.filter(x=>x!=='sOr')}}
  save();const res=RF.res,A=RF.A,B=RF.B;RF=null;const m=$('#modal');
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Résultat arbitrage"><button class="mx" data-act="refopen" aria-label="Fermer">✕</button>
   <h2>🏁 Fin du match ${esc(A.name)} – ${esc(B.name)}</h2><div class="refend"><div class="refbig">${pct} %</div><div class="refstars">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div>
   <p>${pct>=90?'Arbitre parfait ! Les deux équipes te félicitent.':pct>=L.pass?'Très bon arbitrage !':pct>=50?'Pas mal ! Relis la fiche 📘 et retente ta chance.':'Arbitrer, c’est difficile ! Relis la fiche 📘 et réessaie.'}</p><p>+${coins} 🪙</p></div>
   <div class="refres">${res.map((r,i)=>`<span class="${r.pts>=7?'ok':r.pts>=4?'mid':'ko'}">${i+1}</span>`).join('')}</div>
   ${dipNew?`<p class="refdipnew">🎓 Tu as gagné le <b>diplôme d’arbitre ${L.n}</b> !${lv==='u12'?' Et l’objet unique <b>🏅 Sifflet d’Or</b> !':''}</p>`:pct<L.pass&&!F.dip[lv]?`<p class="hint">Il faut ${L.pass} % pour le diplôme ${L.n}.</p>`:''}
   <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">${dipNew?`<button class="btn go" data-act="refdip" data-v="${lv}">🎓 Voir mon diplôme</button>`:''}<button class="btn" data-act="refgo" data-v="${lv}">🔁 Rejouer</button><button class="btn" data-act="refopen">🧑‍⚖️ Menu arbitre</button></div></div>`;
  if(dipNew){try{confettiBurst()}catch(e){}SND.fanfare()}}
function refDiploma(lv){const F=refS(),D=F.dip[lv],L=REF_LV[lv];if(!D)return openRef();const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Diplôme"><button class="mx" data-act="refopen" aria-label="Fermer">✕</button>
   <div class="dipc"><div class="dipt">🎓 DIPLÔME D’ARBITRE</div><div class="dipl">${L.ic} Niveau ${L.n} · ${esc(L.t)}</div><p>décerné à</p><div class="dipn">${esc(refName())}</div>
   <p>qui a arbitré un match avec <b>${D.pct} %</b> de bonnes décisions.</p><div class="dips">Saison ${D.s} · le ${esc(D.d||'')}</div><div class="dipseal">${lv==='u12'?'🏅':'🧑‍⚖️'}</div></div>
   ${lv==='u12'?'<p>🏅 Ton joueur ⭐ reçoit l’objet unique <b>Sifflet d’Or</b> : son surnom devient « au Sifflet d’Or ».</p>':''}
   <div class="row" style="justify-content:center;gap:8px;margin-top:8px"><button class="btn go" data-act="refopen">Super !</button></div></div>`}
/* ---------- dessin de la scène ---------- */
function refDraw(cv,ts,dt){const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=Math.max(100,Math.round(r.width)),H=Math.max(100,Math.round(r.height));
  if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr}const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
  const I=RF.inc,t=Math.max(0,RF.rp?RF.rp.t:RF.t),bp=refBall(I,t)||[30,.05,22],fx=I.fx||{k:'none',t:I.tI},duel=['clean','foot','stick','back','danger'].includes(fx.k);
  const zk=clamp((t-fx.t+1.7)/1.2,0,1),zs=zk*zk*(3-2*zk);let fxp=bp[0],fzp=bp[2];
  if(duel){const a=refPos(I.acts.A1,t),b=refPos(I.acts.B1,t);fxp=(a[0]+b[0])/2;fzp=(a[1]+b[1])/2}else if(fx.k==='shot'){const a=refPos(I.acts.A1,Math.min(t,fx.t));fxp=(a[0]+Math.max(bp[0],a[0]+4))/2;fzp=(a[1]+bp[2])/2}
  const cm=RF.cam,k=Math.min(1,dt*(zs>0?4:2.2)),tx=bp[0]+(fxp-bp[0])*zs+2*(1-zs),tz=bp[2]+(fzp-bp[2])*zs;cm.x+=(clamp(tx,16,50)-cm.x)*k;cm.z+=(clamp(tz,6,39)-cm.z)*k;
  const por=W<H*1.15,vis=(por?12.5:21)*(1-(duel?.45:fx.k==='out'?.3:fx.k==='shot'?(por?-.45:-.1):.1)*zs),C=[cm.x,12,cm.z-14],T=[cm.x,0,cm.z+1.5],ddx=T[0]-C[0],ddz=T[2]-C[2],hd=Math.hypot(ddx,ddz),th=Math.atan2(ddx,ddz),ph=Math.atan2(C[1]-T[1],hd),dist=Math.hypot(hd,C[1]-T[1]),f=W*dist/vis;
  const s1=Math.sin(th),c1=Math.cos(th),s2=Math.sin(ph),c2=Math.cos(ph);
  const P=(X,Y,Z)=>{const ex=X-C[0],ey=Y-C[1],ez=Z-C[2],cx=ex*c1-ez*s1,cz=ex*s1+ez*c1,v1=ey*c2+cz*s2,v2=cz*c2-ey*s2;if(v2<.4)return null;return [W/2+cx*f/v2,H*.42-v1*f/v2,v2]};
  const poly=(pts,col)=>{const q=pts.map(p=>P(...p));if(q.some(x=>!x))return;c.fillStyle=col;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()};
  const line=(pts,w,col)=>{const q=pts.map(p=>P(...p));c.strokeStyle=col;c.lineWidth=w;c.beginPath();let st=false;q.forEach(p=>{if(!p){st=false;return}if(st)c.lineTo(p[0],p[1]);else{c.moveTo(p[0],p[1]);st=true}});c.stroke()};
  c.fillStyle='#16457c';c.fillRect(0,0,W,H);
  
  {const zl=Math.max(0,C[2]+2);for(let i=0;i<10;i++){const x0=RPL*i/10,x1=RPL*(i+1)/10;poly([[x0,0,zl],[x1,0,zl],[x1,0,RPW],[x0,0,RPW]],i%2?'#1D5FAA':'#18528F')}}
  line([[0,0,0],[RPL,0,0],[RPL,0,RPW],[0,0,RPW],[0,0,0]],2.5,'#fff');c.setLineDash([7,7]);line([[RPL/2,0,0],[RPL/2,0,RPW]],2,'rgba(255,255,255,.8)');line([[RPL*.75,0,0],[RPL*.75,0,RPW]],1.5,'rgba(255,255,255,.6)');c.setLineDash([]);
  {const pts=[];for(let a=0;a<=28;a++){const an=-Math.PI/2+Math.PI*a/28;pts.push([RPL-Math.cos(an)*12,0,RGZ+Math.sin(an)*12])}line(pts,RF.lv==='u8'?2:3.2,'#fff');const sp=P(RPL-5,0,RGZ);if(sp){c.fillStyle='#fff';c.beginPath();c.arc(sp[0],sp[1],2,0,7);c.fill()}}
  /* but + filet */
  const z1=RGZ-RGW/2,z2=RGZ+RGW/2,nt=I.net&&t>=I.net.t&&t<I.net.t+.6?Math.sin((t-I.net.t)*30)*.12:0;
  c.globalAlpha=.55;for(let i=0;i<=6;i++){const z=z1+(z2-z1)*i/6;line([[RPL,RGH,z],[RPL+1.2+nt,RGH*.8,z],[RPL+1.2+nt,0,z]],1,'#fff')}c.globalAlpha=1;line([[RPL,0,z1],[RPL,RGH,z1],[RPL,RGH,z2],[RPL,0,z2]],3.5,'#fff');
  /* joueurs + balle triés par profondeur */
  const items=[];Object.values(I.acts).forEach(a=>{if(!a.kf)return;const q=refPos(a,t),q2=refPos(a,t+.08),vx=(q2[0]-q[0])/.08,vz=(q2[1]-q[1])/.08,g=P(q[0],0,q[1]);if(g)items.push({a,X:q[0],Z:q[1],vx,vz,g})});
  const bq=P(bp[0],bp[1],bp[2]),bs=P(bp[0],0,bp[2]);if(bq)items.push({ball:1,g:bq});items.sort((a,b)=>b.g[2]-a.g[2]);
  items.forEach(it=>{if(it.ball){const rr=Math.max(2.5,.13*f/bq[2]);if(bs){c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(bs[0],bs[1],rr*1.4,rr*.5,0,0,7);c.fill()}c.fillStyle='#FFC928';c.strokeStyle='#fff';c.lineWidth=1.2;c.beginPath();c.arc(bq[0],bq[1],rr,0,7);c.fill();c.stroke();return}
    const a=it.a,top=P(it.X,1.55,it.Z);if(!top)return;const hp=(it.g[1]-top[1])*(STYL()?1.2:1)*1.35,w=hp/1.3;if(!(hp>4))return;const T0=a.team==='A'?RF.A:RF.B;
    const sp=Math.hypot(it.vx,it.vz),mv=sp>.6,flip=mv?it.vx<0:a.team==='B',sh=a.shoot!=null&&t>=a.shoot&&t<a.shoot+.35,ph=(t*1.7*Math.max(1,sp/3)+(a.num||0)*.13)%1;
    const pose=STYL()?{ph:mv?Math.floor(ph*SHR.PH)%SHR.PH:0,a:mv?1:0,m:sh?'w':'c',d:0}:{l:mv?[0,14,24,14,0,-14,-24,-14][Math.floor(ph*8)%8]:0,s:sh?-65:0};
    const im=spr({color:a.gk?'#2B3A4F':T0.color,num:a.num,gk:!!a.gk,seed:a.id+T0.name,flip,view:'side',pose});
    c.fillStyle='rgba(0,0,0,.26)';c.beginPath();c.ellipse(it.g[0],it.g[1],w*.5,w*.16,0,0,7);c.fill();
    let ang=0;if(a.fall&&t>=a.fall.t)ang=a.fall.a*Math.min(1,(t-a.fall.t)/.25);if(a.id==='GK'&&I.acts.GKdive&&t>=I.acts.GKdive.t)ang=.9*Math.min(1,(t-I.acts.GKdive.t)/.3)*(I.net&&I.net.z>RGZ?-1:1);
    if(im&&im.complete&&im.naturalWidth){c.save();c.translate(it.g[0],it.g[1]);c.rotate(ang*(flip?-1:1));c.drawImage(im._c||im,-w/2,-hp,w,hp);c.restore()}
    if(I.warn===a.id){c.fillStyle='#22C27A';c.strokeStyle='#000';c.lineWidth=1.5;c.beginPath();c.roundRect(it.g[0]+w*.35,it.g[1]-hp-4,9,12,2);c.fill();c.stroke()}
    if(RF.react&&RF.ph==='fb'&&!RF.rp&&a.id===(RF.react.ok?'A1':'B1')&&t-RF.react.t<2.4)umpBubble(c,it.g[0],it.g[1]-hp-6,RF.react.ok?'👍 Merci arbitre !':'😠 Arbitre ?!',.9)});
  /* projecteur sur le duel + contact dessiné bien visible */
  try{refFx(c,P,I,t,fx,zs,duel,W,H)}catch(er){console.warn(er)}
  if(RF.rp){c.save();c.font='900 16px "Baloo 2",sans-serif';c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=4;c.textAlign='right';c.strokeText('🔁 RALENTI',W-10,24);c.fillText('🔁 RALENTI',W-10,24);c.restore()}
  /* ton arbitre, en grand dans le coin : il montre le geste */
  const uh=Math.min(H*(por?.3:.44),W*.4,140),ux=uh*.42+8,uy=H-6;c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(4,uy-uh*1.12,uh*.84+8,uh*1.12,14);c.fill();
  const g=RF.ug||(RF.ph==='watch'?['idle',1]:['whistle',1]);umpFig(c,ux,uy-2,uh,RF.ph==='fb'&&RF.ugCard&&t%2.4<1.1?'card':g[0],g[1],ts,{card:RF.ugCard});
  c.font=`900 ${Math.round(uh*.11)}px "Baloo 2",sans-serif`;c.textAlign='center';c.fillStyle='#FFC928';c.strokeStyle='#000';c.lineWidth=3;c.strokeText('⭐ TOI',ux,uy-uh*1.12+uh*.12);c.fillText('⭐ TOI',ux,uy-uh*1.12+uh*.12)}

/* ---------- branchements : hub, réglages, objets uniques, badges ---------- */
UQ.push(['sOr','titre','🏅','« au Sifflet d’Or »','Obtenir le diplôme d’arbitre U12 dans le Mode Arbitre.',{title:'au Sifflet d’Or'}]);
BADGES.push(['arbitre','🧑‍⚖️','Arbitre diplômé','Obtenir un diplôme dans le Mode Arbitre'],['siffletor','🏅','Sifflet d’Or','Obtenir le diplôme d’arbitre U12'],['fairplay','🤝','Trophée du fair-play','Finir une saison avec 90 de fair-play ou plus']);
FEAT.push({k:'arbitre',h:'match',ic:'🧑‍⚖️',n:'Mode Arbitre',d:'À toi le sifflet : siffle, décide, montre le geste. Gagne tes diplômes !',at:0,act:'refopen',badge:()=>{const n=Object.keys(refS().dip).length;return n?n+'/3 🎓':'nouveau'}},
  {k:'fairplay',h:'club',ic:'🤝',n:'Fair-play',d:'La sportivité de ton équipe cette saison.',at:0,act:'fpopen',show:()=>fpOn(),badge:()=>fpV()+' / 100'});
const _openSettingsU=openSettings;openSettings=function(){_openSettingsU();const L=document.querySelector('#modal .setl');if(!L)return;const seg=(act,vals,cur)=>`<div class="seg sm">${vals.map(([v,l])=>`<button data-act="${act}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;
  L.insertAdjacentHTML('beforeend',`<div><b>🧑‍⚖️ Arbitres sur le terrain</b><small>Deux arbitres suivent le jeu et montrent leurs gestes : coup franc, corner court, but, cartons…</small>${seg('setump',[['1','Oui'],['0','Non']],S.umpOff?'0':'1')}</div>
   <div><b>🤝 Jauge fair-play</b><small>Les fautes et les cartons de ton équipe font baisser la jauge ; une saison sportive rapporte un trophée.</small>${seg('setfp',[['1','Oui'],['0','Non']],S.fpOff?'0':'1')}</div>`)};

function refFx(c,P,I,t,fx,zs,duel,W,H){const e=t-fx.t,lv=RF.lv,A1=I.acts.A1,B1=I.acts.B1;
  const foot=(a,tt)=>{const q=refPos(a,tt);return P(q[0],.08,q[1])},at=(a,tt,y)=>{const q=refPos(a,tt);return P(q[0],y,q[1])},hgt=(a,tt)=>{const g=at(a,tt,0),h=at(a,tt,1.55);return g&&h?(g[1]-h[1])*1.35:20};
  const txt=(x,y,s,col,sz)=>{c.save();c.font=`900 ${sz||20}px "Baloo 2",sans-serif`;const mw=c.measureText(s).width/2+8;x=clamp(x,mw,Math.max(mw,W-mw));y=clamp(y,16,H-16);c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle='#000';c.strokeText(s,x,y);c.fillStyle=col||'#fff';c.fillText(s,x,y);c.restore()};
  const star=(x,y,r,col)=>{c.save();c.fillStyle=col||'#fff';c.strokeStyle='#FFC928';c.lineWidth=3;c.beginPath();for(let i=0;i<12;i++){const an=i*Math.PI/6,rr=i%2?r*.45:r;c[i?'lineTo':'moveTo'](x+Math.cos(an)*rr,y+Math.sin(an)*rr)}c.closePath();c.fill();c.stroke();c.restore()};
  /* projecteur */
  if(zs>.05){let fp=null;if(duel){const a=at(A1,t,.6),b=at(B1,t,.6);if(a&&b)fp=[(a[0]+b[0])/2,(a[1]+b[1])/2]}else{const b=P(...(refBall(I,t)||[30,0,22]));if(b)fp=b}
    if(fp){const r=Math.max(W,H)*.22,g=c.createRadialGradient(fp[0],fp[1],r*.55,fp[0],fp[1],r*2.4);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${.5*zs})`);c.fillStyle=g;c.fillRect(0,0,W,H)}}
  /* les deux joueurs à surveiller */
  if(duel&&e<1.8){[A1,B1].forEach(a=>{const g=foot(a,t),h=hgt(a,t);if(!g)return;c.save();c.setLineDash([6,5]);c.lineDashOffset=-t*30;c.strokeStyle='#ffffff';c.lineWidth=3;c.globalAlpha=.85;c.beginPath();c.ellipse(g[0],g[1],h*.42,h*.15,0,0,7);c.stroke();c.restore()});
    if(e<-.9&&RF.ph==='watch'&&!RF.rp){const g=at(B1,t,2.1);if(g)txt(g[0],g[1]-6,'👀','#fff',18)}}
  if((e<-.4&&fx.k!=='fh')||e>1.8)return;const al=e>1.4?(1.8-e)/.4:1,ann=RF.ph==='fb';
  /* pendant l'action : un éclair NEUTRE, identique pour tout contact (beau tacle ou faute) — c'est à l'enfant de voir OÙ ça touche.
     les explications (textes, couleurs, flèches) n'apparaissent qu'après sa décision, au ralenti de correction */
  const flash=(q)=>{if(!q||e<0||e>.5)return;const k=e/.5;c.save();c.globalAlpha=1-k;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(q[0],q[1],6+k*28,0,7);c.stroke();c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const an=i*Math.PI/5,rr=i%2?3.5:9;c[i?'lineTo':'moveTo'](q[0]+Math.cos(an)*rr,q[1]+Math.sin(an)*rr)}c.closePath();c.fill();c.restore()};
  c.save();c.globalAlpha=Math.max(0,al);
  if(fx.k==='stick'||fx.k==='back'||fx.k==='clean'){const tt=Math.min(t,fx.t),h0=at(B1,tt,.95),tg=fx.k==='clean'?P(...(refBall(I,fx.t)||[0,0,0])):at(A1,tt,.32),p=clamp((e+.4)/.4,0,1);
    if(ann&&fx.k==='back'){const a0=refPos(B1,fx.t-1.1),a1=refPos(B1,fx.t-.1),s0=P(a0[0],.1,a0[1]),s1=P(a1[0],.1,a1[1]);if(s0&&s1){c.save();c.setLineDash([8,6]);c.strokeStyle='#FF8A00';c.lineWidth=4;c.beginPath();c.moveTo(s0[0],s0[1]);c.lineTo(s1[0],s1[1]);c.stroke();c.setLineDash([]);const an=Math.atan2(s1[1]-s0[1],s1[0]-s0[0]);c.fillStyle='#FF8A00';c.beginPath();c.moveTo(s1[0]+Math.cos(an)*10,s1[1]+Math.sin(an)*10);c.lineTo(s1[0]+Math.cos(an+2.5)*10,s1[1]+Math.sin(an+2.5)*10);c.lineTo(s1[0]+Math.cos(an-2.5)*10,s1[1]+Math.sin(an-2.5)*10);c.fill();c.restore()}}
    if(h0&&tg){const ex=h0[0]+(tg[0]-h0[0])*p,ey=h0[1]+(tg[1]-h0[1])*p,lw=clamp(hgt(B1,tt)*.08,4,9);c.lineCap='round';c.strokeStyle='#000';c.lineWidth=lw+3;c.beginPath();c.moveTo(h0[0],h0[1]);c.lineTo(ex,ey);c.stroke();c.strokeStyle='#C68642';c.lineWidth=lw;c.beginPath();c.moveTo(h0[0],h0[1]);c.lineTo(ex,ey);c.stroke();
      flash(tg);if(ann&&e>=0){const r=clamp(hgt(A1,tt)*.2,9,18);if(fx.k==='clean'){c.strokeStyle='#22C27A';c.lineWidth=4;c.beginPath();c.arc(tg[0],tg[1],r*.8,0,7);c.stroke();txt(tg[0],tg[1]-r-10,'La crosse touche la BALLE','#7CFFB2',17)}
        else{c.globalAlpha=.85*Math.max(0,al);star(tg[0]+(tg[0]>h0[0]?r*.6:-r*.6),tg[1],r);c.globalAlpha=Math.max(0,al);txt(tg[0],tg[1]-hgt(A1,tt)-20,fx.k==='back'?'Par derrière, dans les jambes':'La crosse touche les JAMBES','#FFD23F',17)}}}}
  if(fx.k==='foot'){const a=I.acts[fx.who],g=foot(a,fx.t),h=hgt(a,fx.t);flash(g);if(ann&&g&&e>=-.1){const r=h*.22*(1+.25*Math.sin(t*18));c.strokeStyle='#FFD23F';c.lineWidth=4;c.beginPath();c.arc(g[0],g[1]-h*.04,r,0,7);c.stroke();
    txt(g[0],g[1]-h-14,`La balle touche le PIED ${a.team==='A'?'de l’attaquant':'du défenseur'}`,'#FFD23F',17)}}
  if(fx.k==='danger'){const s0=at(A1,fx.t,.3),s1=at(B1,fx.t,1.3);if(RF.inc&&t>=I.tI)flash(s1&&[s1[0],s1[1]]);if(ann&&s0&&s1){c.setLineDash([7,6]);c.strokeStyle='#F0456F';c.lineWidth=4;c.beginPath();c.moveTo(s0[0],s0[1]);c.quadraticCurveTo((s0[0]+s1[0])/2,Math.min(s0[1],s1[1])-20,s1[0],s1[1]);c.stroke();c.setLineDash([]);txt(s1[0],s1[1]-30,'Balle levée sur un joueur','#FF9DB4',17)}}
  if(fx.k==='shot'){c.globalAlpha=1;const s0=at(A1,fx.t,0),pts=[];for(let a=0;a<=28;a++){const an=-Math.PI/2+Math.PI*a/28,q=P(RPL-Math.cos(an)*12,0,RGZ+Math.sin(an)*12);if(q)pts.push(q)}
    c.strokeStyle='#fff';c.lineWidth=4;c.shadowColor='#fff';c.shadowBlur=8;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.shadowBlur=0;
    if(s0&&e>=0){c.fillStyle='#fff';c.beginPath();c.arc(s0[0],s0[1],6,0,7);c.fill();c.strokeStyle='#000';c.lineWidth=2;c.stroke();
      if(ann){const q=refPos(A1,fx.t),inC=Math.hypot(q[0]-RPL,q[1]-RGZ)<12;txt(s0[0],s0[1]+22,inC?'Tir parti DANS le cercle':'Tir parti HORS du cercle',inC?'#7CFFB2':'#FF9DB4',17)}}}
  if(fx.k==='fh'){c.globalAlpha=1;const sp=fx.spot,pts=[];for(let a=0;a<=36;a++){const an=a/36*Math.PI*2,q=P(sp[0]+Math.cos(an)*R5,0,sp[1]+Math.sin(an)*R5);if(q)pts.push(q)}
    c.save();c.setLineDash([7,6]);c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.stroke();c.restore();const q0=P(sp[0],0,sp[1]);if(q0){c.fillStyle='#fff';c.beginPath();c.arc(q0[0],q0[1],4,0,7);c.fill();txt(q0[0],q0[1]+18,'5 m','#fff',14)}
    if(I.k==='dist5'){const b=at(B1,fx.t,.4);flash(b)}
    if(ann&&q0)txt(q0[0],q0[1]-50,I.k==='dist5'?'Défenseur à moins de 5 m !':I.k==='fh5'?'Coup franc trop près du cercle !':'5 m respectés : c’est bon',I.k==='fhok'?'#7CFFB2':'#FFD23F',17)}
  if(fx.k==='out'){const last=I.v==='B'?B1:A1,g=at(last,fx.t,.15);flash(g);
    if(ann){const b=refBall(I,t),q=b&&P(...b);if(q){c.strokeStyle='#FFD23F';c.lineWidth=3;c.beginPath();c.arc(q[0],q[1],14,0,7);c.stroke()}if(g&&e<1.4)txt(g[0],g[1]-34,`Dernière touche : ${I.v==='B'?'le défenseur':'l’attaquant'}`,'#FFD23F',16)}}
  c.restore();
  if(!ann)return;
  /* réaction du joueur touché (seulement dans la correction) */
  if((fx.k==='stick'||fx.k==='back')&&e>.15&&e<1.7){const g=at(A1,t,1.55),h=hgt(A1,t);if(g)umpBubble(c,g[0],g[1]-h*.15,'Aïe !',.95)}
  if(fx.k==='danger'&&e>.1&&e<1.6){const g=at(B1,t,1.55);if(g)umpBubble(c,g[0],g[1]-8,'Ouh !',.95)}}
function refReplay(){if(!RF||RF.ph==='watch'||!RF.inc)return;const I=RF.inc,ft=I.fx?I.fx.t:I.tI;RF.rp={t:Math.max(0,ft-1.8),end:Math.max(ft,I.tI)+1.2};refMsg('🔁 Revoir au ralenti')}
