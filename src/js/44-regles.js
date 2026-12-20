/* ======================= RÈGLES REVUES : 5 mètres sur coup franc, coup franc d'attaque près du cercle, corner court ======================= */
/* repères (unités du moteur, 1 m ≈ 0,84 u en largeur) : rayon du cercle 12,3 u ; 5 m ≈ 4,2 u */
const R5=4.2,RCIR=12.3;
const rgGoalDist=(s,x,y)=>Math.hypot(x-(s==='u'?EW:0),y-EGY);
function rgPushOut(p,cx,cy,r){const d=Math.hypot(p.x-cx,p.y-cy);if(d>=r)return false;const ux=d>.01?(p.x-cx)/d:(cx>EW/2?-1:1),uy=d>.01?(p.y-cy)/d:0;p.x=clamp(cx+ux*r,.3,EW-.3);p.y=clamp(cy+uy*r,.5,EH-.5);return true}
function rgTip(k,txt){S.rgTips=S.rgTips||{};if(S.rgTips[k])return;S.rgTips[k]=1;setTimeout(()=>toast(txt),500)}
/* coup franc : le point est reculé à 5 m du cercle s'il est trop près, tout le monde à 5 m, et la balle doit faire 5 m avant d'entrer dans le cercle */
const _engFoulR=engFoul;engFoul=function(M,a,ai,d,dj){const pc0=M.st&&M.st[a]?M.st[a].pc:0;const r=_engFoulR(M,a,ai,d,dj);
  try{const E=M.eng;if(!E||M.pcx||(M.st&&M.st[a]&&M.st[a].pc>pc0)||!E.fh||E.fh.s!==a)return r;const c=E[a][ai],gx=a==='u'?EW:0;
    if(rgGoalDist(a,c.x,c.y)<RCIR+R5){const dx=c.x-gx,dy=c.y-EGY,n=Math.hypot(dx,dy)||1;c.x=clamp(gx+dx/n*(RCIR+R5+.1),.5,EW-.5);c.y=clamp(EGY+dy/n*(RCIR+R5+.1),.5,EH-.5);c.vx=c.vy=0;
      E.ball.x=c.x+(a==='u'?.7:-.7);E.ball.y=c.y+.3;if(!M.fast&&a==='u')rgTip('fhback','🏑 Règle : un coup franc d’attaque trop près du cercle se tire à 5 mètres du cercle, et tous les joueurs se mettent à 5 mètres.')}
    ['u','o'].forEach(s=>E[s].forEach((p,i)=>{if(s===a&&i===ai)return;if(p.sin>0)return;if(s!==a||rgGoalDist(a,c.x,c.y)<RCIR+R5+3)rgPushOut(p,c.x,c.y,R5+.2)}));
    if(rgGoalDist(a,c.x,c.y)<RCIR+R5+6)E.fh23={s:a,i:ai,x:c.x,y:c.y,t:GPN()};else E.fh23=null}catch(e){}
  return r};
const _engDuelsR=engDuels;engDuels=function(M,dt){const E=M.eng,B=E.ball,now=GPN();
  try{/* adversaires tenus à 5 m pendant le coup franc */
    if(E.fh&&now<E.fh.until){const o=E.fh.s==='u'?'o':'u';E[o].forEach(p=>{if(!(p.sin>0))rgPushOut(p,B.x,B.y,R5)})}
    /* coup franc d'attaque : pas dans le cercle avant 5 m (ou une touche d'un autre joueur) */
    const F=E.fh23;if(F){const own=B.own,moved=Math.hypot(B.x-F.x,B.y-F.y);
      if(!own||own.s!==F.s||own.i!==F.i||moved>=R5||now-F.t>9000)E.fh23=null;
      else{const c=E[F.s][F.i],gx=F.s==='u'?EW:0;if(rgPushOut(c,gx,EGY,RCIR+.4)){B.x=c.x+(F.s==='u'?.7:-.7);B.y=c.y+.3;const hero=F.s==='u'&&pilOn(M)&&F.i===pilHi(M);
        if(hero&&!M.fast){if(!F.warned){F.warned=1;callout('5 MÈTRES AVANT LE CERCLE !','bad',true)}rgTip('fh5','🏑 Règle : sur un coup franc d’attaque, la balle doit d’abord faire 5 mètres (ou être touchée par un autre joueur) avant d’entrer dans le cercle. Fais une passe ou décale-toi !')}
        else if(!hero)E.dec=Math.min(E.dec,.12)}}}}catch(e){}
  return _engDuelsR(M,dt)};
/* corner court : rappel des règles la première fois */
const _pcxStartR=pcxStart;pcxStart=function(M,side){const r=_pcxStartR(M,side);if(!M.fast)rgTip('pc','🏑 Corner court : 4 défenseurs + le gardien derrière la ligne de fond, les autres derrière la ligne médiane. Les attaquants attendent hors du cercle. La balle doit SORTIR du cercle avant qu’on puisse tirer, et le premier tir frappé ne doit pas monter plus haut que la planche (46 cm).');return r};
