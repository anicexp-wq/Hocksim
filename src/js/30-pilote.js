/* ======================= MODE PILOTE : l'enfant joue vraiment son joueur ⭐ en direct ======================= */
/* touche le terrain : se déplacer · un coéquipier : passer · le but (reste appuyé) : tirer · le porteur adverse : tacler */
const PIL_IDLE=5000, PIL_HOLD=2600;
const pilOn=M=>!!(M&&M.eng&&M.engOn&&!M.fast&&!M.done&&S.pilot!==false&&S.engine!=='classic');
function pilHi(M){if(!heroOn())return -1;const i=S.lineup.indexOf(S.hero);if(i<0||slots()[i][0]==='G')return -1;if(M&&M.eng&&M.eng.u[i]&&M.eng.u[i].sin>0)return -1;return i}
function pilS(M){if(!M.pil)M.pil={last:-1e9,gotT:0,tgt:null,chase:null,press:null,charge:null,acts:0,ok:0,combo:0,comboT:0,feintT:0,pend:null,passFly:false,hint:'',passT:0};return M.pil}
const pilNow=()=>performance.now();
function pilIdle(M){return pilNow()-pilS(M).last>PIL_IDLE}
/* ralenti : le temps se dilate quand l'enfant a une décision à prendre */
function pilSlow(M){const r=pilSlow0(M);return typeof FS!=='undefined'&&FS.on&&pilOn(M)?r*(S.fsSpd??.7):r}
function pilSlow0(M){if(!pilOn(M))return 1;const P=pilS(M),E=M.eng,B=E.ball,hi=pilHi(M),now=pilNow();if(P.charge)return .35;if(hi<0)return 1;
  if(P.duelT&&now<P.duelT)return .5;
  const o=B.own;if(o&&o.s==='u'&&o.i===hi)return now-P.gotT<450?.6:1;
  if(B.fl&&B.fl.to&&B.fl.to.s==='u'&&B.fl.to.i===hi&&!B.fl.push)return .8;
  return 1}
/* le porteur ⭐ attend la décision de l'enfant (sinon il joue tout seul après un moment) */
function pilHold(M,own){if(!pilOn(M)||own.s!=='u'||own.i!==pilHi(M))return false;const P=pilS(M);if(P.charge)return true;return pilNow()-Math.max(P.gotT,P.last)<(pilIdle(M)?1100:PIL_HOLD)}
function pilSpd(M,i){if(!pilOn(M))return 1;const P=pilS(M),p=M.eng.u[i];if(!p)return 1;let k=1;{const fl=M.eng.ball.fl;if(fl&&fl.thr&&fl.to&&fl.to.s==='u'&&fl.to.i===i)k*=1.18}const hi=pilHi(M),o=M.eng.ball.own;if(i===hi&&!pilIdle(M))k*=1.12;if(i===hi&&o&&o.s==='u'&&o.i===hi)k*=1.14;if(i===hi&&P.sprintT&&pilNow()<P.sprintT)k*=1.3;if(i===hi&&P.sprintHold){const H0=heroP();if(!H0||(H0.energy??100)>15)k*=1.28}if(i===hi&&P.joyMag!=null)k*=.55+.45*P.joyMag;if(p.dodge>0)k*=1.35;if(P.chase!=null&&i===pilHi(M))k*=P.dashT&&pilNow()<P.dashT?1.7:1.2;if(P.press&&P.press.i===i)k*=1.15;return k}
/* cible de déplacement imposée par l'enfant */
function pilMove(M,i,p,me,t){if(!pilOn(M))return null;const P=pilS(M),E=M.eng,hi=pilHi(M);
  if(p.stun>0)return {x:p.x,y:p.y};
  if(P.press&&P.press.i===i){const o=E.ball.own;if(o&&o.s==='o'&&o.i===P.press.j&&pilNow()<P.press.until){const c=E.o[o.i];if(eDist(p,c)<1.9&&!P.pend)P.pend={i,j:o.i};return {x:c.x,y:c.y}}P.press=null}
  if(i!==hi||pilIdle(M))return null;
  if(P.chase!=null){const o=E.ball.own;if(o&&o.s==='o'&&o.i===P.chase){const c=E.o[o.i];if(eDist(p,c)<pilTkRange()-.5&&!P.pend)P.pend={i,j:o.i,hero:true};return {x:c.x+(c.vx||0)*.15,y:c.y+(c.vy||0)*.15}}P.chase=null}
  if(P.tgt){const d=Math.hypot(P.tgt.x-p.x,P.tgt.y-p.y);if(me&&d<1){P.tgt=null;return null}return {x:P.tgt.x,y:P.tgt.y}}
  return null}
/* un coéquipier porteur passe en priorité à ⭐ qui vient d'appeler */
function pilDecide(M){if(!pilOn(M))return false;const P=pilS(M),E=M.eng,o=E.ball.own,hi=pilHi(M);if(!o||o.s!=='u'||hi<0||o.i===hi)return false;
  if(pilNow()-(P.callT||-1e9)<2500){const H=E.u[hi],free=Math.min(...E.o.map(q=>eDist(q,H)));if(free>2.2&&eDist(H,E.u[o.i])>3&&R()<.75){P.callT=0;engPass(M,hi);return true}}return false}
/* ---------- coordonnées écran → terrain ---------- */
function pilUnproj(sx,sy){const I=L3.inv;if(!I)return null;const v0=(sx-I.W/2)/I.f,v1=-(sy-I.H*.5)/I.f,ey=v1*I.c2-I.s2,cz=v1*I.s2+I.c2,ex=v0*I.c1+cz*I.s1,ez=-v0*I.s1+cz*I.c1;if(ey>-1e-4)return null;const k=-I.C[1]/ey;return {x:I.C[0]+ex*k,y:I.C[2]+ez*k}}
function pil2D(cx,cy){const cam=$('#cam');if(!cam)return null;const pr=[[0,0],[100,0],[0,100]].map(([a,b])=>{const d=document.createElement('i');d.style.cssText=`position:absolute;left:${a}%;top:${b}%;width:0;height:0`;cam.appendChild(d);const r=d.getBoundingClientRect();d.remove();return [r.left,r.top]});
  const O=pr[0],A=[(pr[1][0]-O[0])/100,(pr[1][1]-O[1])/100],Bv=[(pr[2][0]-O[0])/100,(pr[2][1]-O[1])/100],det=A[0]*Bv[1]-A[1]*Bv[0];if(Math.abs(det)<1e-6)return null;
  const sx=cx-O[0],sy=cy-O[1],u=(sx*Bv[1]-sy*Bv[0])/det,v=(A[0]*sy-A[1]*sx)/det;return {x:clamp((u-3.33)/.9333,0,100)*.55,y:clamp((v-4)/.92,0,100)*.457}}
function pilToEng(cx,cy){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return null;let p;if(L3.on){const r=host.getBoundingClientRect();p=pilUnproj(cx-r.left,cy-r.top)}else p=pil2D(cx,cy);
  if(!p)return null;return {x:clamp(p.x,.5,EW-.5),y:clamp(p.y,.5,EH-.5)}}
function pilNear(cx,cy){const T=pitchTargets()||[];let best=null,bd=1e9;T.forEach(t=>{const d=Math.hypot(t.x-cx,t.y-cy)*(t.key==='goal'?.6:1);if(d<bd){bd=d;best=t}});return best&&bd<44?best.key:null}
/* ---------- retours visuels ---------- */
function pilGood(M,txt,kind){cheer(.35);const P=pilS(M);P.ok++;M.h.ok++;{const was=specReady(M);M.hs=(M.hs||0)+1;if(!was&&specReady(M)&&heroSpec()){setTimeout(()=>{callout(`${heroSpec().ic} COUP SPÉCIAL PRÊT !`,'ok',true);SND.ding()},700)}specHudRefresh(M)}P.combo=pilNow()-P.comboT<9000?P.combo+1:1;P.comboT=pilNow();chestAdd(1);momAdd(M,P.combo>=3?6:3);
  callout(P.combo>=3?`${txt} ×${P.combo}`:txt,kind||'ok',true);if(P.combo>=2)pilEv(M,'combo',P.combo);if(navigator.vibrate)navigator.vibrate(30);pilHud(M)}
function pilBad(M,txt){const P=pilS(M);M.h.ko++;P.combo=0;if(!specReady(M))M.hs=Math.max(0,(M.hs||0)-1);specHudRefresh(M);callout(txt,'bad',true);if(navigator.vibrate)navigator.vibrate([50,30,50]);pilHud(M)}
function pilHud(M){const el=$('#pilc');if(!el)return;const P=pilS(M);el.innerHTML=`🎮 <b>${P.ok}</b>${P.combo>=2?` <i>×${P.combo}</i>`:''}`;el.classList.toggle('hot',P.combo>=3)}
/* ---------- actions de l'enfant ---------- */
function pilZone(M,p){return isU8()?p.x>EW*.5:inCircle2D(eU(p.x),eV(p.y),1)}
function pilPass(M,ri,byHero,lab){const P=pilS(M);if(M.eng.u[ri]&&M.eng.u[ri].sin>0){callout('IL EST EXCLU !','bad',true);return}if(byHero)P.ot={ri,t:pilNow()};P.acts++;if(byHero){P.passFly=true;P.passT=pilNow()}engPass(M,ri);SND.toc(.8);callout(lab||(byHero?'PASSE !':`PASSE À ${eName(M,'u',ri).toUpperCase()} !`),'pass',true)}
function pilShoot(M,q){const E=M.eng,o=E.ball.own,P=pilS(M);if(!o||o.s!=='u')return;const c=E.u[o.i],hero=o.i===pilHi(M);
  if(!pilZone(M,c)){P.tgt=hero?{x:EW-(isU8()?18:7),y:eGoalY('u',c.y)}:null;callout(isU8()?'AVANCE ENCORE !':'ENTRE DANS LE CERCLE !','bad',true);if(!hero)E.dec=Math.max(E.dec,.6);return}
  P.acts++;M.pilQ=hero?(.55+.6*q)*(1+.03*skL('but')):1.05;if(hero)comHero(M,q>.95?'perfect':'shot');if(hero&&q>.95){pilEv(M,'perfect');callout('SUPER FRAPPE !','ok',true);if(typeof onoPush==='function')onoPush('SHOOT !',c.x,c.y,true)}else callout('TIR !','pass',true);
  if(hero)P.shotT=pilNow();engShot(M)}
/* ---------- DRIBBLE : glisser le doigt ----------
   ⬅️➡️ glisser sur le côté = feinte pour passer le défenseur (il bloque un côté : mur rouge → va de l'autre côté)
   ⬆️ glisser vers l'avant = « pousse et file » (la balle part devant, ⭐ sprinte)
   ⬇️ glisser vers l'arrière = protéger la balle
   garder le doigt et le déplacer = conduire la balle où on veut */
function pilCarry(M){const o=M.eng.ball.own,hi=pilHi(M);return hi>=0&&o&&o.s==='u'&&o.i===hi}
function pilSwipe(M,v){const P=pilS(M),E=M.eng,hi=pilHi(M);if(!pilCarry(M))return false;const H=E.u[hi],now=pilNow();P.last=now;if(now-(P.swT||0)<650)return true;P.swT=now;
  const L=Math.hypot(v.x,v.y)||1,ux=v.x/L,uy=v.y/L;
  if(ux>.62){pilPush(M,uy);return true}
  if(ux<-.7){H.dodge=Math.max(H.dodge||0,.8);P.tgt={x:Math.max(1,H.x-1.5),y:H.y};callout('PROTÈGE LA BALLE !','pass',true);return true}
  const sd=uy>0?1:-1;habNote(M,sd);let bj=-1,bd=1e9;E.o.forEach((q,j)=>{if(j===0&&!isU8()||q.sin>0)return;const d=eDist(q,H);if(d<bd){bd=d;bj=j}});
  P.tgt={x:Math.min(EW-1,H.x+4.5),y:clamp(H.y+sd*3.4,1,EH-1)};H.vy+=sd*6;H.dodge=Math.max(H.dodge||0,.35);
  if(bj<0||bd>4){callout(pick(['CROCHET !','ESQUIVE !']),'pass',true);return true}
  const q=E.o[bj],A=eStat(M,'u',hi),D=eStat(M,'o',bj),good=q.side?q.side!==sd:R()<.5,gm=typeof gmMult==='function'?gmMult('duel'):1;P.acts++;
  const pp=good?clamp((.86+(A.tech-D.def)/120+.03*skL('drib'))*gm,.72,.98):clamp(.2+(A.tech-D.def)/150,.08,.35);
  if(R()<pp){H.dodge=1.1;q.stun=.9;q.tk=-.8;q.side=0;q.duelOn=false;P.duelT=0;P.sprintT=now+900;SND.ok();pilGood(M,good?pick(['FEINTE !','EFFACÉ !','QUEL DRIBBLE !']):'ÇA PASSE QUAND MÊME !');if(good){pilEv(M,'feint');comHero(M,'feint')}else comHero(M,'lost');missionEv('dribble');if(typeof onoPush==='function'&&good)onoPush('ZIP !',H.x,H.y)}
  else{E.ball.own={s:'o',i:bj};E.poss='o';H.stun=.6;P.duelT=0;SND.ko();pilBad(M,good?'BIEN TENTÉ… PERDU':q.learned?'IL CONNAISSAIT TA FEINTE !':'IL BLOQUAIT CE CÔTÉ !');engGain(M,{s:'o',i:bj},'tackle')}
  return true}
function pilPush(M,uy){const P=pilS(M),E=M.eng,B=E.ball,hi=pilHi(M),H=E.u[hi],x1=clamp(H.x+6.5,.5,EW-.8),y1=clamp(H.y+uy*3,.6,EH-.6);
  let icp=null;E.o.forEach((q,j)=>{if(icp||(j===0&&!isU8()&&x1<EW-5))return;const g=eSeg(q,H,{x:x1,y:y1});if(g.d<1.5&&g.t>.15&&!(q.stun>0)&&R()<.55*(1-.1*skL('drib')))icp={j,t:g.t}});
  B.own=null;B.fl={x0:B.x,y0:B.y,x1:icp?H.x+(x1-H.x)*icp.t:x1,y1:icp?H.y+(y1-H.y)*icp.t:y1,t:0,T:.7*(icp?icp.t:1),kind:'pass',push:true,from:{s:'u',i:hi},to:icp?null:{s:'u',i:hi},icp:icp?{s:'o',i:icp.j}:null};
  P.tgt={x:x1,y:y1};P.sprintT=pilNow()+1400;P.acts++;P.pushFly=true;P.duelT=0;traceAdd(M,eUnits(H.x,H.y),eUnits(x1,y1),'run');SND.toc(.6);callout('POUSSE ET FILE !','pass',true)}
/* les défenseurs qui approchent choisissent un côté à bloquer (mur rouge) */
function pilDuelTick(M){const P=pilS(M),E=M.eng,hi=pilHi(M),mine=pilCarry(M);
  E.o.forEach((q,j)=>{if(!mine||(j===0&&!isU8())||q.sin>0){q.side=0;q.duelOn=false;return}const d=eDist(q,E.u[hi]);
    if(d>6.5){q.side=0;q.duelOn=false;return}
    if(!q.side&&d<5.5){const H=E.u[hi],hb=habBias(M);if(hb&&R()<.4+.35*hb.p){q.side=hb.side;q.learned=true}else{q.learned=false;q.side=R()<.6?(H.y<EGY?1:-1):(R()<.5?1:-1)}}
    if(q.side&&!q.duelOn&&d<3.6&&!(q.stun>0)&&q.x>E.u[hi].x-1){q.duelOn=true;P.duelT=pilNow()+700;SND.ding&&SND.ding();callout('⚔️ DUEL !','bad',true);comHero(M,'duel')}})}

/* ---------- récupération de balle : plongée vers le porteur, tacle automatique au contact ---------- */
function pilTkRange(){return 2.6+.15*skL('mur')}
function pilLunge(M,j){const P=pilS(M),E=M.eng,hi=pilHi(M);if(hi<0)return;const H=E.u[hi],q=E.o[j],d=eDist(q,H);P.last=pilNow();P.tgt=null;P.joyT=0;
  if(d<=pilTkRange()){pilTackle(M,hi,j,true);return}
  P.chase=j;const lr=5.8+.2*skL('mur');if(d<=lr){P.dashT=pilNow()+500;callout('PLONGE !','pass',true)}else{P.sprintT=pilNow()+1400;callout('FONCE SUR LUI !','pass',true)}}
function pilTackle(M,i,j,hero){const E=M.eng,o=E.ball.own;if(!o||o.s!=='o'||o.i!==j)return;if(E.fh&&GPN()<E.fh.until&&E.fh.s==='o'){if(hero)callout('5 MÈTRES ! ATTENDS','bad',true);return}const P=pilS(M),p=E.u[i],A=eStat(M,'o',j),D=eStat(M,'u',i);
  const dash=hero&&P.dashT&&pilNow()<P.dashT+250,young=isU8()||catOf()==='U10';
  const pp=clamp(.64+(D.def-A.tech)/90+(hero?.06+.03*skL('mur'):-.04)+(dash?.08:0)+(young?.06:0),.4,.93);P.chase=null;P.dashT=0;if(P.press&&P.press.i===i)P.press=null;P.acts++;
  if(R()<pp){E.ball.own={s:'u',i};E.poss='u';E.dec=.4;SND.ok();if(hero){M.h.rec++;pilGood(M,pick(['TACLE !','BIEN JOUÉ !','BALLE VOLÉE !']));pilEv(M,'tackle');comHero(M,'tackle');missionEv('tackle');pilS(M).gotT=pilNow()}else pilGood(M,'PRESSING RÉUSSI !');engGain(M,{s:'u',i},'pilot')}
  else if(R()<(E.u[i].x>E.o[j].x+.5?.4:.1)){engFoul(M,'o',j,'u',i);if(hero)pilBad(M,'FAUTE !')}
  else{p.stun=.45;E.o[j].dodge=.3;SND.ko();if(hero)pilBad(M,'RATÉ…');else callout('RATÉ…','bad',true)}}
function pilAct(M,cx,cy,e){if(M.pcx)return pcxTap(M,cx,cy);const P=pilS(M),E=M.eng,B=E.ball,o=B.own,hi=pilHi(M),near=pilNear(cx,cy),pt=pilToEng(cx,cy);P.last=pilNow();P.drag=false;
  const mate=near&&near[0]==='u'?+near.slice(1):null, opp=near&&near[0]==='o'?+near.slice(1):null;
  const goalTap=near==='goal'||(pt&&pt.x>EW-4.5&&Math.abs(pt.y-eGoalY('u',pt.y))<7);
  if(!o&&B.fl&&B.fl.to&&B.fl.to.s==='u'&&hi>=0&&mate===hi&&otWindow(M)&&B.fl.to.i===otWindow(M).ri){P.otReq=true;callout('⚡ UNE-DEUX !','pass',true);return true}
  if(o&&o.s==='u'){
    if(o.i===hi){
      if(goalTap){const aim=pt?gpAimFrom(M,pt.y):null;if(!pilZone(M,E.u[hi])){pilShoot(M,0);return true}if(P.reb&&pilNow()-P.reb<2600){M.pilAim=aim;pilShoot(M,.95);return true}P.charge={t0:pilNow(),aim};pilGauge(true);return true}
      if(mate!=null&&mate!==hi&&(mate!==0||isU8())){pilPass(M,mate,true);return true}
      if(pt){P.tgt=pt;P.chase=null;P.drag=true;return true}return false}
    if(hi>=0&&mate===hi){if(otWindow(M)&&otWindow(M).ri===o.i){pilOneTwo(M);return true}pilS(M).callT=0;pilPass(M,hi,false,'ICI !');SND.say&&SND.say('Ici !',true);return true}
    if(mate!=null&&mate!==o.i&&(mate!==0||isU8())){pilPass(M,mate,false);return true}
    if(goalTap){pilShoot(M,0);return true}
    if(hi>=0&&pt){P.tgt=pt;P.chase=null;P.callT=pilNow();P.drag=true;return true}return false}
  if(o&&o.s==='o'){
    if(opp===o.i||(pt&&eDist(pt,E.o[o.i])<3)){
      if(hi>=0){pilLunge(M,o.i);return true}
      let bi=-1,bd=1e9;E.u.forEach((q,i)=>{if(i===0&&!isU8())return;const d=eDist(q,E.o[o.i]);if(d<bd){bd=d;bi=i}});if(bi>=0){P.press={i:bi,j:o.i,until:pilNow()+3500};callout('PRESSING !','pass',true);return true}return false}
    if(hi>=0&&pt){P.tgt=pt;P.chase=null;P.drag=true;return true}return false}
  if(hi>=0&&pt){P.tgt=pt;P.chase=null;P.drag=true;return true}return false}
/* tir chargé : jauge qui monte et descend, zone verte = frappe parfaite */
function pilGaugeVal(P){const k=((pilNow()-P.charge.t0)/850)%2;return k<1?k:2-k}
function pilGauge(on){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return;let g=host.querySelector('.pilg');if(!on){if(g)g.remove();return}
  if(!g){g=document.createElement('div');g.className='pilg';g.innerHTML=`<b>⚡ Lâche dans le vert !</b><div class="pgb"><span class="pgz" style="left:${74-2.5*skL('but')}%;width:${20+5*skL('but')}%"></span><i></i></div>`;host.appendChild(g)}}
function pilRelease(M){const P=pilS(M);if(!P.charge)return;M.pilAim=P.charge.aim??null;const v=pilGaugeVal(P),zw=.025*skL('but'),q=v>=.74-zw&&v<=.94+zw?1:v*.75;P.charge=null;pilGauge(false);pilShoot(M,q)}
/* ---------- à chaque image ---------- */
function pilTick(M,rdt){const P=pilS(M),E=M.eng,hi=pilHi(M);
  if(!S.pilIntro&&!navigator.webdriver){S.pilIntro=1;save();pilIntro(M);return}
  habIntro(M);
  if(!M.pch){pchInit(M);if(M.pch)toast(`🎯 Tes défis : ${M.pch.map(c=>PCH[c.k][0]+' '+pchTxt(c)).join(' · ')}`)}
  E.u.forEach(p=>{if(p.stun>0)p.stun-=rdt;if(p.dodge>0)p.dodge-=rdt});E.o.forEach(p=>{if(p.stun>0)p.stun-=rdt;if(p.dodge>0)p.dodge-=rdt});
  if(P.pend){const z=P.pend;P.pend=null;pilTackle(M,z.i,z.j,!!z.hero)}
  if(P.charge){const o=E.ball.own;if(!o||o.s!=='u'||o.i!==hi){P.charge=null;pilGauge(false)}else{if(pilNow()-P.charge.t0>2600)pilRelease(M);else{const i=document.querySelector('.pilg .pgb i');if(i)i.style.left=(pilGaugeVal(P)*100)+'%'}}}
  pilDuelTick(M);pilMarks(M);pilHintTick(M);P.hudT=(P.hudT||0)+rdt;if(P.hudT>.25){P.hudT=0;callRefresh(M);pilHud(M)}}
function pilMarks(M){if(!L3.on){const n=performance.now();if(n-(M._pmT||0)<90)return;M._pmT=n}const P=pilS(M),E=M.eng,hi=pilHi(M),o=E.ball.own,mine=o&&o.s==='u'&&o.i===hi;
  {const oo=E.ball.own;if(hi>=0&&oo&&oo.s==='o'){const dd=eDist(E.o[oo.i],E.u[hi]);P.tk={key:'o'+oo.i,c:dd<=pilTkRange()?'#22C27A':dd<=5.8+.2*skL('mur')?'#FFC928':null}}else P.tk=null}
  L3.pil={tk:P.tk,aim:P.aimKey||null,tgt:P.tgt&&!pilIdle(M)&&!P.joyT?P.tgt:null,hk:hi>=0?'u'+hi:null,mates:null,idle:hi>=0&&pilIdle(M),ball:mine,duels:mine?E.o.map((q,j)=>({q,j})).filter(z=>z.q.side&&eDist(z.q,E.u[hi])<6.5).map(z=>({key:'o'+z.j,x:z.q.x,y:z.q.y,side:z.q.side,on:!!z.q.duelOn})):[]};
  if(mine){const H=E.u[hi];L3.pil.mates=E.u.map((p,i)=>({p,i})).filter(z=>z.i!==hi&&(z.i!==0||isU8())&&!(z.p.sin>0)).map(z=>{const open=Math.min(...E.o.map(q=>eDist(q,z.p)));let risk=0;E.o.forEach(q=>{const g=eSeg(q,H,z.p);if(g.d<2.4)risk=Math.max(risk,1-g.d/2.4)});return {key:'u'+z.i,risk:clamp(Math.max(risk,1-(open-1.5)/7),0,1),x:z.p.x}}).sort((a,b)=>(b.x-a.x)*.04-(b.risk-a.risk)).slice(0,4)}
  if(!L3.on){const cam=$('#cam');if(cam){let m=cam.querySelector('.piltgt');if(L3.pil.tgt){if(!m){m=document.createElement('div');m.className='piltgt';cam.appendChild(m)}m.style.left=px(eU(L3.pil.tgt.x))+'%';m.style.top=py(eV(L3.pil.tgt.y))+'%'}else if(m)m.remove()}
    cam.querySelectorAll('.pilwall,.pilopen').forEach(e=>e.remove());const easy=isU8()||catOf()==='U10';
    L3.pil.duels.forEach(d=>{const w=document.createElement('div');w.className='pilwall'+(d.on?' on':'');w.style.left=px(eU(d.x))+'%';w.style.top=py(eV(clamp(d.y+d.side*2.2,0,EH)))+'%';cam.appendChild(w);
      if(easy||d.on){const g=document.createElement('div');g.className='pilopen';g.style.left=px(eU(d.x))+'%';g.style.top=py(eV(clamp(d.y-d.side*2.4,0,EH)))+'%';cam.appendChild(g)}});
    const ks=new Set((L3.pil.mates||[]).map(m=>m.key));document.querySelectorAll('#toks .tok').forEach(el=>{const k=el.dataset.u!=null?'u'+el.dataset.u:null;const on=k&&ks.has(k);el.classList.toggle('pilp',!!on);if(on){const m=L3.pil.mates.find(z=>z.key===k);el.style.setProperty('--pt',riskTxt(m.risk)[2])}
      el.classList.toggle('pilme',!!(k&&k===L3.pil.hk));el.classList.toggle('pilaim',!!(k&&k===L3.pil.aim));{const ko=el.dataset.o!=null?'o'+el.dataset.o:null,tk=L3.pil.tk;const on=!!(tk&&tk.c&&ko===tk.key);el.classList.toggle('piltk',on);if(on)el.style.setProperty('--tk',tk.c)}el.classList.toggle('pilidle',!!(k&&k===L3.pil.hk&&L3.pil.idle))})}}
function pil3D(c,P,t,items){const L=L3.pil;if(!L)return;
  if(L.tgt){const q=P(L.tgt.x,0,L.tgt.y);if(q){const r=Math.max(8,.9*L3.inv.f/q[2]);c.save();c.strokeStyle='#FFC928';c.lineWidth=3;c.globalAlpha=.6+.4*Math.sin(t/120);c.beginPath();c.ellipse(q[0],q[1],r,r*.35,0,0,7);c.stroke();c.beginPath();c.ellipse(q[0],q[1],r*.45,r*.16,0,0,7);c.stroke();c.restore()}}
  const I=L3.inv,mg=22,easy=isU8()||catOf()==='U10';
  (L.duels||[]).forEach(d=>{const a=P(d.x,0,d.y+d.side*.5),b=P(d.x,0,d.y+d.side*1.8),a2=P(d.x,1.3,d.y+d.side*.5),b2=P(d.x,1.3,d.y+d.side*1.8);if(!a||!b||!a2||!b2)return;
    c.save();c.globalAlpha=d.on?.75+.25*Math.sin(t/70):.5;c.fillStyle='#F0456F';c.strokeStyle='#7a0018';c.lineWidth=2;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(b2[0],b2[1]);c.lineTo(a2[0],a2[1]);c.closePath();c.fill();c.stroke();
    if(easy||d.on){const o0=P(d.x,.05,d.y-d.side*.6),o1=P(d.x+1.2,.05,d.y-d.side*2.4);if(o0&&o1){const ang=Math.atan2(o1[1]-o0[1],o1[0]-o0[0]);c.globalAlpha=.9;c.strokeStyle='#22C27A';c.fillStyle='#22C27A';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(o0[0],o0[1]);c.lineTo(o1[0],o1[1]);c.stroke();c.beginPath();c.moveTo(o1[0]+Math.cos(ang)*8,o1[1]+Math.sin(ang)*8);c.lineTo(o1[0]+Math.cos(ang+2.4)*9,o1[1]+Math.sin(ang+2.4)*9);c.lineTo(o1[0]+Math.cos(ang-2.4)*9,o1[1]+Math.sin(ang-2.4)*9);c.closePath();c.fill()}}
    c.restore()});
  if(L.mates)L.mates.forEach(m=>{const it=items.find(x=>x.key===m.key);if(!it)return;const col=riskTxt(m.risk)[2];
    if(it.q[0]<4||it.q[0]>I.W-4||it.q[1]<30||it.q[1]>I.H-4){const cx=clamp(it.q[0],mg,I.W-mg),cy=clamp(it.q[1]-14,mg+30,I.H-((document.querySelector(".pilhint")||{}).offsetHeight||0)-mg-10),a=Math.atan2(it.q[1]-cy,it.q[0]-cx);
      c.save();c.fillStyle=col;c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.arc(cx,cy,15,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(cx+Math.cos(a)*24,cy+Math.sin(a)*24);c.lineTo(cx+Math.cos(a+.45)*15,cy+Math.sin(a+.45)*15);c.lineTo(cx+Math.cos(a-.45)*15,cy+Math.sin(a-.45)*15);c.closePath();c.fill();c.stroke();
      const R0=ui.match&&S.lineup[+m.key.slice(1)],p0=R0&&byId(R0);c.fillStyle='#000';c.font='900 13px "Baloo 2",sans-serif';c.textAlign='center';c.fillText(p0?String(p0.num):'?',cx,cy+5);c.restore();
      const h=(L3.hit||[]).find(z=>z.key===m.key);if(h){h.x=cx;h.y=cy}return}
    const top=P(it.X,1.55,it.Z);const w=top?Math.max(12,(it.q[1]-top[1])*1.55/1.3):14;c.save();c.strokeStyle=col;c.lineWidth=3.5;c.globalAlpha=.85;c.beginPath();c.ellipse(it.q[0],it.q[1],w*.75,w*.26,0,0,7);c.stroke();c.restore()});
  if(L.tk&&L.tk.c){const it=items.find(x=>x.key===L.tk.key);if(it){const top=P(it.X,1.55,it.Z),w=top?Math.max(14,(it.q[1]-top[1])*(L3.figK||1.55)/1.3):16;c.save();c.lineWidth=4;c.strokeStyle=L.tk.c;c.globalAlpha=.7+.3*Math.sin(t/90);c.beginPath();c.ellipse(it.q[0],it.q[1],w*.85,w*.3,0,0,7);c.stroke();if(L.tk.c==='#22C27A'){c.font='900 12px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=3;c.strokeText('TACLE !',it.q[0],it.q[1]+w*.3+13);c.fillText('TACLE !',it.q[0],it.q[1]+w*.3+13)}c.restore()}}
  if(L.aim){const it=items.find(x=>x.key===L.aim);if(it){const top=P(it.X,1.55,it.Z),w=top?Math.max(14,(it.q[1]-top[1])*1.55/1.3):16,cx=clamp(it.q[0],20,I.W-20),cy=clamp(it.q[1],40,I.H-20);c.save();c.lineWidth=5;c.strokeStyle='#fff';c.shadowColor='#5aa9ff';c.shadowBlur=10;c.beginPath();c.ellipse(cx,cy,w*.95,w*.34,0,0,7);c.stroke();c.font='900 13px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=3;c.strokeText('PASSE',cx,cy+w*.34+14);c.fillText('PASSE',cx,cy+w*.34+14);c.restore()}}
  if(L.idle&&L.hk){const it=items.find(x=>x.key===L.hk);if(it){const top=P(it.X,2.3,it.Z);if(top){c.save();c.font='900 20px "Baloo 2",sans-serif';c.textAlign='center';c.globalAlpha=.6+.4*Math.sin(t/180);c.fillText('👇',top[0],top[1]-6+Math.sin(t/150)*4);c.restore()}}}}
function pilIntro(M){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return;M.running=false;const H=heroP(),hn=H?esc(first(H)):'ton joueur';
  const el=document.createElement('div');el.className='pilintro';el.innerHTML=`<div><b>🕹️ Nouveau : c’est TOI qui joues !</b><p>Pendant le match, tu diriges ${hn} ⭐ avec ton doigt :</p>
   <ul><li>👆 <b>Touche le terrain</b> : ${hn} court là-bas (garde le doigt pour le guider)</li><li>⚔️ <b>Balle au pied, glisse le doigt</b> : sur le côté = feinte (va du côté SANS mur rouge !), vers l’avant = pousse et file</li><li>🤝 <b>Touche un coéquipier</b> : passe</li><li>🥅 <b>Reste appuyé sur le but</b> : tir chargé (lâche dans le vert !)</li><li>🛡️ <b>Touche l’adversaire qui a la balle</b> : tacle</li><li>🙋 <b>Touche ${hn}</b> quand un coéquipier a la balle : « Ici ! »</li></ul>
   <p class="hint">Quand un défenseur arrive, le temps ralentit un instant : à toi de choisir le bon côté.</p><button class="btn go bigbtn">C’est parti ! ▶</button></div>`;
  el.firstElementChild.insertAdjacentHTML('afterbegin','<button class="pix" aria-label="Fermer">✕</button>');document.body.appendChild(el);const go=()=>{if(!el.isConnected)return;el.remove();M.running=true;loop()};el.querySelectorAll('.bigbtn,.pix').forEach(b=>b.addEventListener('click',go))}
/* consigne contextuelle (au début, ou si l'enfant ne touche plus l'écran) */
function pilHintTick(M){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return;const P=pilS(M),E=M.eng,o=E.ball.own,hi=pilHi(M);
  const learn=(S.pilN||0)<3, idle=pilIdle(M), duel=P.duelT&&pilNow()<P.duelT;let txt='',k='';
  if(o&&o.s==='u'&&o.i===hi){if(duel){k='duel';txt='⚔️ Duel ! Glisse ton doigt du côté SANS mur rouge pour l’effacer !'}else if(pilZone(M,E.u[hi])){k='shoot';txt='🥅 Dans le cercle : appuie sur le COIN du but que tu vises, lâche dans le vert !'}else{k='carry';txt='⭐ a la balle ! Glisse = feinte / pousse et file · touche un copain = passe · glisse DEPUIS un copain = passe en profondeur'}}
  else if(o&&o.s==='u'){k='mate';txt=hi>=0?'Touche ⭐ = « Ici ! » (juste après ta passe = UNE-DEUX) · un coéquipier = passe · le terrain = te démarquer':'Touche un coéquipier = passe · le but = tir'}
  else if(o&&o.s==='o'){k='opp';txt=hi>=0?'Touche le porteur adverse : ⭐ plonge et tacle tout seul · cercle VERT = à portée':'Touche le porteur adverse = pressing'}
  else if(hi>=0){k='loose';txt='Touche le terrain pour courir vers la balle'}
  if(FS.on&&k){txt={carry:'👉 TIR (reste appuyé) · PASSE (reste appuyé = en profondeur) · ⚔️ DRIBBLE : appuie et glisse',duel:'⚔️ Duel ! Appuie sur DRIBBLE et glisse du côté SANS mur rouge !',shoot:'🥅 Reste appuyé sur TIR, vise un coin avec le pouce gauche, lâche dans le vert !',mate:'👉 ICI ! (juste après ta passe = UNE-DEUX) · ORDRE : PASSE',opp:'👉 TACLE : cercle VERT = tacle direct, JAUNE = plongée · ✋ COUPER pour te mettre sur la ligne de passe',loose:'👈 Cours vers la balle avec ton pouce gauche'}[k]||txt}
  const show=learn||idle||duel&&(isU8()||catOf()==='U10');if(!show){txt='';k=''}
  if(k&&(readOn()&&(learn||idle||k==='duel')))pilVoice(M,k);
  const key=k+'|'+txt;if(key===P.hint)return;P.hint=key;let h=host.querySelector('.pilhint');if(!txt){if(h)h.remove();return}if(!h){h=document.createElement('div');h.className='pilhint';host.appendChild(h)}h.innerHTML=pilPicto(k)+'<span>'+esc(txt)+'</span>'}
/* ---------- crochets dans le moteur ---------- */
const _engGain=engGain;
engGain=function(M,g,how){const on=pilOn(M);if(on){const P=pilS(M),hi=pilHi(M);
    if(P.pushFly&&how!=='pilot'){P.pushFly=false;if(g.s==='u'&&g.i===hi)(pilGood(M,'ÇA FILE !','pass'),pilEv(M,'push'),comHero(M,'push'));else if(g.s==='o')pilBad(M,'COUPÉE…')}
    if(P.passFly&&how!=='pilot'){P.passFly=false;if(g.s==='u'){P.lastPassT=pilNow();pilGood(M,'BELLE PASSE !','pass');pilEv(M,'pass');comHero(M,'pass');missionEv('pass')}else pilBad(M,'INTERCEPTÉE…')}
    if(g.s==='u'&&g.i===hi){P.gotT=pilNow();if(how==='intercept'){M.h.rec++;pilGood(M,'INTERCEPTION !');pilEv(M,'icp');comHero(M,'icp')}else if(how==='tackle'){M.h.rec++;pilGood(M,'BALLE RÉCUPÉRÉE !');pilEv(M,'tackle')}else if(how!=='pilot'&&pilIdle(M)){callout('À TOI !','pass',true);SND.ding()}}
    if(!pilIdle(M)||how==='pilot'){const E=M.eng;E.dec=Math.min(E.dec,.28+R()*.22);if(g.s!==E.poss)E.atk=0;E.poss=g.s;return}}
  return _engGain(M,g,how)};
const _engShotEnd=engShotEnd;
engShotEnd=function(M,f){if(pilOn(M)&&f.from.s==='u'){const P=pilS(M),hi=pilHi(M);if(f.res==='goal'&&f.from.i!==hi&&pilNow()-(P.lastPassT||-1e9)<7000){M.h.a++;P.lastPassT=0;callout('PASSE DÉCISIVE !','ok',true)}
    if(f.from.i===hi&&P.shotT&&pilNow()-P.shotT<4000){P.shotT=0;if(f.res==='goal'){pilGood(M,'BUT !');pilEv(M,'goal')}else{M.h.ko++;P.combo=0}}}
  return _engShotEnd(M,f)};
function pilSpecSit(M){if(!specReady(M))return null;const sp=heroSpec();if(!sp||sp.t==='save')return null;const E=M.eng,o=E.ball.own,hi=pilHi(M);if(hi<0||!o)return null;const H=E.u[hi];
  if(o.s==='u'&&o.i===hi){if(sp.t==='def')return {wait:'récupère la balle'};const inside=isU8()?H.x>EW*.55:pilZone(M,H);if(sp.k==='tornade'||sp.k==='meteore')return inside?{type:'att'}:{wait:'entre dans le cercle'};return {type:inside?'att':'mid'}}
  if(o.s==='o'){if(sp.t!=='def')return {wait:'récupère la balle'};const d=eDist(E.o[o.i],H);return d<8&&o.i>0?{type:'def',n:o.i}:{wait:'approche du porteur'}}
  return {wait:sp.t==='def'?'approche du porteur':'prends la balle'}}
/* « Ici ! » devient un vrai appel de balle, et « ✨ Geste » ouvre les gestes de star dans le cercle */
const _callBall=callBall;
callBall=function(){const M=ui.match;if(!pilOn(M))return _callBall();const E=M.eng,o=E.ball.own,hi=pilHi(M),P=pilS(M);if(hi<0)return;P.last=pilNow();
  {const ss=pilSpecSit(M);if(ss&&ss.type){E.heroCD=0;_engHeroP(M,ss.type,ss.n!=null?{n:ss.n}:{});return}}
  if(o&&o.s==='u'&&o.i===hi){if(pilZone(M,E.u[hi])&&!isU8()||isU8()&&E.u[hi].x>EW*.55){E.heroCD=0;_engHeroP(M,'att')}return}
  if(o&&o.s==='u'&&otWindow(M)&&otWindow(M).ri===o.i){pilOneTwo(M);return}
  if(o&&o.s==='u'){pilPass(M,hi,false,'ICI !');SND.say&&SND.say('Ici !',true)}else{P.callT=pilNow();callout('ICI !','pass',true)}};
const _callRefresh=callRefresh;
callRefresh=function(M){if(!pilOn(M)){pilFab(null);return _callRefresh(M)}pilFab(M);const b=$('#callb');if(!b)return;const E=M.eng,o=E.ball.own,hi=pilHi(M);
  const ss=hi>=0?pilSpecSit(M):null,sp=ss?heroSpec():null;
  if(ss){const t=ss.type?`${sp.ic} ${sp.name} !`:`${sp.ic} Prêt : ${ss.wait}`;if(b.textContent!==t)b.textContent=t;b.disabled=!ss.type||!M.running||!!ui.hm;b.classList.toggle('star',!!ss.type);b.classList.add('spec');return}b.classList.remove('spec');
  const star=o&&o.s==='u'&&o.i===hi&&(isU8()?E.u[hi].x>EW*.55:pilZone(M,E.u[hi]));const t=hi<0?'🙋 (sur le banc)':star?'✨ Geste !':'🙋 Ici !';if(b.textContent!==t)b.textContent=t;b.disabled=hi<0||!M.running||!!ui.hm||!!(o&&o.s==='u'&&o.i===hi&&!star);b.classList.toggle('star',!!star)};
const _engHeroP=engHero;
function pilFab(M){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return;let f=host.querySelector('.pilfab');
  let lab=null,on=false,cls='';if(M&&!ui.hm&&M.running){const hi=pilHi(M),ss=hi>=0?pilSpecSit(M):null,E=M.eng,o=E.ball.own;
    if(ss){const sp=heroSpec();lab=ss.type?`${sp.ic} ${sp.name} !`:`${sp.ic} Coup spécial : ${ss.wait}`;on=!!ss.type;cls='spec'}
    else if(hi>=0&&o&&o.s==='u'&&o.i===hi&&(isU8()?E.u[hi].x>EW*.55:pilZone(M,E.u[hi]))){lab='✨ Geste de star';on=true;cls='geste'}}
  if(!lab){if(f)f.remove();return}
  if(!f){f=document.createElement('button');f.className='pilfab';f.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!f.disabled)callBall()});host.appendChild(f)}
  if(f.textContent!==lab)f.textContent=lab;f.disabled=!on;f.className='pilfab '+cls+(on?' go':'');
  const h=host.querySelector('.pilhint');f.style.bottom=((h?h.offsetHeight+14:10))+'px'}
/* ---------- entrée tactile ---------- */
let PIL_SW=0;
/* empêche la sélection de texte, le glisser d'images et le menu « appui long » pendant le jeu */
['selectstart','dragstart'].forEach(ev=>document.addEventListener(ev,e=>{if(!e.target.closest||!e.target.closest('input,textarea,select,[contenteditable]'))e.preventDefault()}));
document.addEventListener('contextmenu',e=>{if(ui.match||(e.target.closest&&e.target.closest('.mview,.sheet,.rebond,.cntr,canvas')))e.preventDefault()});
document.addEventListener('pointerdown',()=>{const sel=window.getSelection&&window.getSelection();if(sel&&sel.rangeCount&&!sel.isCollapsed&&!(document.activeElement&&document.activeElement.matches&&document.activeElement.matches('input,textarea')))sel.removeAllRanges()},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#hspec.ready')&&ui.match&&pilOn(ui.match))callBall()});
document.addEventListener('pointerdown',e=>{const M=ui.match;if(!pilOn(M)||ui.hm||!M.running||M.q.length)return;const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host||!host.contains(e.target)||e.target.closest('button'))return;
  if(document.querySelector('#sheet,.cutin,.actfx,.chain,.replay,.taunt,.odd,.cntr,.rebond,.coopturn'))return;
  const P=pilS(M);P.ptr=null;
  if(pilCarry(M)){const near=pilNear(e.clientX,e.clientY),pt=pilToEng(e.clientX,e.clientY),goalTap=near==='goal'||(pt&&pt.x>EW-4.5&&Math.abs(pt.y-eGoalY('u',pt.y))<7);
    if(!goalTap){const nm=near&&near[0]==='u'?+near.slice(1):null;P.thr=null;P.ptr={x:e.clientX,y:e.clientY,t:pilNow(),steer:false,mate:nm!=null&&nm!==pilHi(M)&&(nm!==0||isU8())&&!(M.eng.u[nm]&&M.eng.u[nm].sin>0)?nm:null};P.last=pilNow();e.preventDefault();PIL_SW=pilNow();return}}
  if(pilAct(M,e.clientX,e.clientY,e)){e.preventDefault();PIL_SW=pilNow()}},true);
document.addEventListener('pointermove',e=>{const M=ui.match;if(!M||!M.pil||!(e.buttons&1)||!pilOn(M))return;const P=M.pil;
  if(P.charge&&!FS.on){const pt=pilToEng(e.clientX,e.clientY);if(pt&&pt.x>EW-8)P.charge.aim=gpAimFrom(M,pt.y);return}
  if(P.ptr&&P.ptr.mate!=null){const d=Math.hypot(e.clientX-P.ptr.x,e.clientY-P.ptr.y);if(d>30){const pt=pilToEng(e.clientX,e.clientY);if(pt){P.thr={ri:P.ptr.mate,pt};P.last=pilNow()}}return}
  if(P.ptr){const d=Math.hypot(e.clientX-P.ptr.x,e.clientY-P.ptr.y),el=pilNow()-P.ptr.t;if(!P.ptr.steer&&d>26&&el>320)P.ptr.steer=true;if(!P.ptr.steer)return}
  else if(!P.drag)return;
  const pt=pilToEng(e.clientX,e.clientY);if(pt){P.tgt=pt;P.last=pilNow()}},true);
document.addEventListener('pointerup',e=>{const M=ui.match;if(!M||!M.pil)return;const P=M.pil;P.drag=false;if(P.charge){pilRelease(M);return}
  const p=P.ptr;P.ptr=null;if(!p||!pilOn(M))return;const d=Math.hypot(e.clientX-p.x,e.clientY-p.y),el=pilNow()-p.t;
  if(p.mate!=null&&P.thr&&d>30){const t=P.thr;P.thr=null;if(pilCarry(M))pilThrough(M,t.ri,t.pt);return}P.thr=null;
  if(p.steer)return;
  if(d>26&&el<450){const a=pilToEng(p.x,p.y),b=pilToEng(e.clientX,e.clientY);if(a&&b&&pilSwipe(M,{x:b.x-a.x,y:b.y-a.y}))return}
  if(!pilCarry(M)){pilAct(M,p.x,p.y);return}
  const near=pilNear(p.x,p.y),hi=pilHi(M),mate=near&&near[0]==='u'?+near.slice(1):null;
  if(mate!=null&&mate!==hi&&(mate!==0||isU8())){pilPass(M,mate,true);return}
  const pt=pilToEng(p.x,p.y);if(pt){P.tgt=pt;P.chase=null}},true);
document.addEventListener('click',e=>{if(pilNow()-PIL_SW<450){const host=$('#mpitch')&&$('#mpitch').parentElement;if(host&&host.contains(e.target)&&!e.target.closest('button')){e.stopPropagation();e.preventDefault()}}},true);

