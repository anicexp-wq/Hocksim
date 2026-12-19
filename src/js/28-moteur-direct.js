/* ======================= MOTEUR DE MATCH EN DIRECT : 16 joueurs et la balle bougent pour de vrai ======================= */
/* repère interne en mètres : X 0..55 (notre but à gauche), Y 0..45.7 ; les cases du jeu (0..100) = X/0.55, Y/0.457 */
const EW=55,EH=45.7,EGY=EH/2,EMIN_S=3;
const eU=v=>v/.55, eV=v=>v/.457;
const engOK=()=>S&&S.engine!=='classic';
function engLive(M){return !!(M&&M.eng&&!M.fast)}
function eSl(s){return s==='u'?slots():oSlots()}
function eGoalY(s,y){if(!isU8())return EGY;return y<EGY?EH*.25:EH*.75}
/* statistiques d'un joueur du moteur */
function eStat(M,s,i){const E=M.eng,c=E.statC||(E.statC={});const k=s+i;if(c[k]&&c[k].m===M.min)return c[k];const role=eSl(s)[i][0];let st;
  if(s==='u'){const p=byId(S.lineup[i]);if(!p)return {att:40,def:40,vit:40,tech:40,m:M.min};const f=eff(p.pos,role)*efact(p),fm=FORMS[S.form].mod,sm=STYLES[S.style].mod,pm=PRESS[S.press].mod,pen=M.pen.u>0?.9:1,bo=M.boost>0?1.06:1;
    st={att:p.att*f*fm[0]*sm[0]*pm[0]*pen*bo,def:p.def*f*fm[1]*sm[1]*pm[1]*pen*bo,vit:p.vit*f*pen,tech:p.tech*f*pen*bo,id:p.id,role,m:M.min,E:p.energy}}
  else{const O=E.O||M.opp,n=((i*37)%7)-3,pen=M.pen.o>0?.9:1;const b={G:[O.def*.6,O.gk,O.mid*.9,O.mid*.8],D:[O.att*.8,O.def,O.mid*.95,O.mid*.9],M:[O.att*.9,O.def*.9,O.mid,O.mid],A:[O.att,O.def*.8,O.mid*1.02,O.mid]}[role];
    const AK=adaptK(M);st={att:(b[0]+n)*pen*1.06*AK,def:(b[1]+n)*pen*1.04*AK,vit:(b[2]+n)*pen*(.5+.5*AK),tech:(b[3]+n)*pen*1.04*AK,role,m:M.min,E:100-M.min*.5}}
  return c[k]=st}
function eName(M,s,i){if(s==='u'){const p=byId(S.lineup[i]);return p?first(p):'?'}if(M.cap&&i===M.capIdx)return M.cap.name;return i===0&&!isU8()?'le gardien':`le n°${M.oppNums[i-1]||i+1}`}
function eUnits(x,y){return [clamp(eU(x),0,100),clamp(eV(y),0,100)]}
function eDist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function eSeg(p,a,b){const vx=b.x-a.x,vy=b.y-a.y,L=vx*vx+vy*vy||1,t=clamp(((p.x-a.x)*vx+(p.y-a.y)*vy)/L,0,1);return {d:Math.hypot(a.x+vx*t-p.x,a.y+vy*t-p.y),t}}
/* ---------- création et reprise ---------- */
function engInit(M){M.eng={u:[],o:[],ball:{x:EW/2,y:EGY,own:null,fl:null},t:0,dec:0,heroCD:6,chk:0,poss:'u',touch:0};M.engOn=false;M.eng.O=styleMods(M,{att:M.opp.att,def:M.opp.def,mid:M.opp.mid,gk:isU8()?M.opp.def*.95:M.opp.gk});engKickoff(M,'u');M.kick=M.home===false?'o':'u'}
function engKickoff(M,s){const E=M.eng;['u','o'].forEach(t=>{E[t]=eSl(t).map(([r,x,y],i)=>{let X=clamp(x*.55,1,EW/2-2);if(r==='G')X=2.2;const ex=t==='u'?X:EW-X;return {x:ex,y:y*.457,vx:0,vy:0,sin:(E[t]&&E[t][i]&&E[t][i].sin)||0}})});
  const mi=Math.max(1,eSl(s).findIndex(z=>z[0]==='M'));const p=E[s][mi>0?mi:1];p.x=EW/2+(s==='u'?-.8:.8);p.y=EGY;E.ball={x:EW/2,y:EGY,own:{s,i:mi>0?mi:1},fl:null};E.poss=s;E.dec=.8;E.atk=0}
function engResume(M){const E=M.eng;if(!E)return;M.engHold=false;M.engOn=true;
  if(M.kick){engKickoff(M,M.kick);M.kick=null;engPaint(M,0,true);return}
  const map=engMap();['u','o'].forEach(s=>E[s].forEach((p,i)=>{const m=map[s+i];if(m){const [x,y]=tokPos(m);p.x=clamp(x,0,100)*.55;p.y=clamp(y,0,100)*.457;p.vx=p.vy=0}}));
  if(E[ 'u'].length!==slots().length)E.u=slots().map(([r,x,y])=>({x:x*.55,y:y*.457,vx:0,vy:0}));
  const B=M.ball||[50,50];E.ball={x:B[0]*.55,y:B[1]*.457,own:null,fl:null};
  if(M.who&&S.lineup.indexOf(M.who)>=0)E.ball.own={s:'u',i:S.lineup.indexOf(M.who)};else if(M.oi!=null&&M.oi>=0&&E.o[M.oi])E.ball.own={s:'o',i:M.oi};
  else{const x=E.ball.x;let s=x>EW*.8?'o':x<EW*.2?'u':null;if(s){E.ball.own={s,i:0}}else{let best=null,bd=1e9;['u','o'].forEach(t=>E[t].forEach((p,i)=>{const d=eDist(p,E.ball);if(d<bd){bd=d;best={s:t,i}}}));E.ball.own=best}}
  const o=E.ball.own;if(o){const p=E[o.s][o.i];E.ball.x=p.x;E.ball.y=p.y;E.poss=o.s}E.dec=.6}
function engMap(){if(MV._mapEls!==MV.els){MV._mapEls=MV.els;MV._map={};MV.els.forEach(m=>{const d=m.el.dataset;MV._map[d.u!=null?'u'+d.u:'o'+d.o]=m})}return MV._map}
/* ---------- placement tactique ---------- */
function eAnchor(M,s,i,has){const E=M.eng,[role,sx,sy]=eSl(s)[i],B=E.ball,bxo=(s==='u'?B.x:EW-B.x)/.55,by=B.y/.457;let nx,ny;
  if(role==='G'){nx=clamp(sx+(bxo<25?2:0),3,9);ny=clamp(50+(by-50)*.35,38,62)}
  else{const lim={D:has?[14,58]:[12,42],M:has?[26,78]:[14,62],A:has?[42,93]:[30,80]}[role];let sh=0;
    if(s==='u'){sh+=S.style==='off'?4:S.style==='def'?-5:0;const ok=ordK(M);if(ok==='def')sh-=8;if(ok==='press'&&!has)sh+=7;if(S.press==='haut'&&!has)sh+=5}
    else{const k=M.ostyle;if(k==='mur'&&!has)sh-=9;if(k==='contre'&&!has)sh-=6;if(k==='pressing'&&!has)sh+=7;if(k==='longues'&&has&&role==='A')sh+=6}
    nx=clamp(sx+(bxo-45)*(has?.5:.38)+(has?7:-4)+sh,lim[0],lim[1]);ny=clamp(sy+(by-sy)*(has?.1:.32),6,94)}
  const X=nx*.55,Y=ny*.457;return {x:s==='u'?X:EW-X,y:Y}}
function eSpeed(M,s,i,carry){const st=eStat(M,s,i),en=s==='u'?(st.E??100):st.E;return 6.3*(.72+.28*clamp(st.vit/60,.6,1.4))*(.8+.2*clamp(en,0,100)/100)*(carry?.84:1)*(isU8()?.9:1)*(tfOn(M,s)?1.07:1)}
function eMove(p,tx,ty,sp,dt){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);let vx=0,vy=0;if(d>.15){const v=Math.min(sp,d*3);vx=dx/d*v;vy=dy/d*v}
  const k=Math.min(1,dt*8);p.vx+=(vx-p.vx)*k;p.vy+=(vy-p.vy)*k;p.x=clamp(p.x+p.vx*dt,.3,EW-.3);p.y=clamp(p.y+p.vy*dt,.3,EH-.3)}
/* ---------- un pas de simulation ---------- */
function engStep(M,rdt){const E=M.eng;if(!E||!M.engOn||M.q.length||!M.running)return;
  const sc=1/SPEEDS[ui.spd][1],dt=Math.min(.05,rdt)*sc*pilSlow(M);tfTick(M);if(M.pcx){if(pilOn(M))pcxStep(M,dt);else{pcxEnd(M)}return}if(!S.gp99&&pilOn(M)&&!navigator.webdriver){S.gp99=1;save();gpNews(M);return}if(pilOn(M))pilTick(M,Math.min(.05,rdt));if(!M.engOn)return;
  E.t+=dt;if(E.t>=EMIN_S){E.t=0;if(engMinute(M))return}
  const B=E.ball,own=B.own,att=own?own.s:(B.fl&&B.fl.from?B.fl.from.s:E.poss),def=att==='u'?'o':'u';E.heroCD-=dt;
  /* déplacements */
  ['u','o'].forEach(s=>{const has=s===att,team=E[s],sl=eSl(s);
    let pressers=[];if(!has){const n=(s==='u'?(S.press==='haut'||ordK(M)==='press'):M.ostyle==='pressing')?2:1;pressers=team.map((p,i)=>[i,eDist(p,B)]).filter(([i])=>(sl[i][0]!=='G'||isU8())&&!(team[i].sin>0)).sort((a,b)=>a[1]-b[1]).slice(0,n).map(z=>z[0])}
    team.forEach((p,i)=>{if(p.sin>0){p.sin-=dt;const k=team.filter((q,j)=>q.sin>0&&j<i).length;p.x=EW/2+(s==='u'?-2.5-k*1.2:2.5+k*1.2);p.y=.4;p.vx=p.vy=0;if(p.sin<=0){p.sin=0;sinBack(M,s,i)}return}const role=sl[i][0],me=own&&own.s===s&&own.i===i;let t=eAnchor(M,s,i,has);
      if(me){const gx=s==='u'?EW:0,gy=eGoalY(s,p.y);let dx=gx-p.x,dy=gy-p.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
        E[def].forEach(q=>{const dd=eDist(p,q);if(dd<7&&dd>.01){const w=(7-dd)/7;dx+=(p.x-q.x)/dd*w*.9;dy+=(p.y-q.y)/dd*w*1.4}});
        t={x:p.x+dx*4,y:p.y+dy*4}}
      else if(B.fl&&B.fl.to&&B.fl.to.s===s&&B.fl.to.i===i){t={x:B.fl.x1,y:B.fl.y1}}
      else if(!has&&pressers.includes(i)){const gx=s==='u'?0:EW;t={x:B.x+(gx-B.x)*.04,y:B.y}}
      else if(!has&&role!=='G'){let best=null,bd=1e9;E[att].forEach((q,j)=>{if(eSl(att)[j][0]==='G'||q.sin>0)return;const d=Math.hypot(q.x-t.x,q.y-t.y);if(d<bd){bd=d;best=q}});
        if(best&&bd<14){const gx=s==='u'?0:EW;const mx=best.x+(gx-best.x)*.12,my=best.y+(EGY-best.y)*.08;t={x:t.x*.45+mx*.55,y:t.y*.45+my*.55}}}
      else if(has&&role!=='G'){let nd=1e9,nq=null;E[def].forEach(q=>{const d=eDist(p,q);if(d<nd){nd=d;nq=q}});if(nq&&nd<6){t={x:t.x+(p.x-nq.x)/(nd||1)*3,y:t.y+(p.y-nq.y)/(nd||1)*3}}
        if(role==='A'&&((s==='u'?B.x:EW-B.x)>EW*.5)){const gx=s==='u'?EW-9:9;t={x:t.x*.5+gx*.5,y:t.y}}}
      if(!own&&!B.fl&&!me){const n=E[s].map((q,j)=>[j,q.sin>0?1e9:eDist(q,B)]).sort((a,b)=>a[1]-b[1])[0];if(n&&n[0]===i&&!(p.stun>0))t={x:B.x,y:B.y}}
      if(s==='u'){const pt=pilMove(M,i,p,me,t);if(pt)t=pt}
      eMove(p,t.x,clamp(t.y,.5,EH-.5),eSpeed(M,s,i,me)*(s==='u'?pilSpd(M,i):1),dt)})});
  /* balle */
  if(own){const p=E[own.s][own.i],d=own.s==='u'?1:-1;B.x=p.x+d*.7;B.y=p.y+.3;E.poss=own.s;
    if(B.x<.2||B.x>EW-.2||p.y<.6||p.y>EH-.6)engOut(M);
    else{engDuels(M,dt);if(E.ball.own===own){E.dec-=dt;if(E.dec<=0&&!pilHold(M,own))engDecide(M)}}
    E.chk-=dt;if(E.ball.own&&E.ball.own.s==='o'&&E.chk<=0&&M.engOn){E.chk=1;const hi=S.lineup.indexOf(S.hero),oi=E.ball.own.i;if(heroOn()&&!(pilOn(M)&&!pilIdle(M))&&!M.fast&&E.heroCD<=0&&hi>=0&&eSl('u')[hi][0]!=='G'&&oi>0){const H=E.u[hi],c=E.o[oi];if(eDist(H,c)<8&&c.x<H.x+4&&R()<.45)engHero(M,'def',{n:oi})}}}
  else if(B.fl){const f=B.fl;f.t+=dt;const k=Math.min(1,f.t/f.T);B.x=f.x0+(f.x1-f.x0)*k;B.y=f.y0+(f.y1-f.y0)*k;if(k>=1)engArrive(M)}
  else{let best=null,bd=1e9;['u','o'].forEach(s=>E[s].forEach((p,i)=>{if(p.sin>0)return;const d=eDist(p,B);if(d<bd){bd=d;best={s,i}}}));if(best&&bd<1.4){B.own=best;engGain(M,best,'loose')}}
  engPaint(M,rdt)}
function engPaint(M,rdt,snap){const E=M.eng,map=engMap();['u','o'].forEach(s=>E[s].forEach((p,i)=>{const m=map[s+i];if(!m)return;m.tx=px(eU(p.x));m.ty=py(eV(p.y));if(snap){m.x=m.tx;m.y=m.ty}}));
  const B=E.ball;M.ball=eUnits(B.x,B.y);if(MV.ball){MV.ball.tx=px(M.ball[0]);MV.ball.ty=py(M.ball[1]);if(snap){MV.ball.x=MV.ball.tx;MV.ball.y=MV.ball.ty}}
  const o=B.own;M.free=!o;if(o){if(o.s==='u'){M.who=S.lineup[o.i];M.oi=null}else{M.who=null;M.oi=o.i}}else{M.who=null;M.oi=null}M.poss=E.poss}
/* ---------- duels : tacles et fautes ---------- */
function engDuels(M,dt){const E=M.eng,B=E.ball,own=B.own,a=own.s,d=a==='u'?'o':'u',c=E[a][own.i];if(c.dodge>0)return;if(E.fh&&GPN()<E.fh.until&&E.fh.s===a)return;const phi=pilOn(M)&&!pilIdle(M)?pilHi(M):-1;
  E[d].forEach((q,j)=>{if(eSl(d)[j][0]==='G'&&!isU8()||q.sin>0)return;const dd=eDist(q,c);if(dd>1.7||q.stun>0)return;q.tk=(q.tk||0)+dt;if(q.tk<.3)return;q.tk=0;if(d==='u'&&j===phi&&R()<.3)return;
    const A=eStat(M,a,own.i),D=eStat(M,d,j),bonus=(d==='u'&&ordK(M)==='press')||(d==='o'&&M.ostyle==='pressing')?1.12:1,p=clamp((.36+(D.def-A.tech)/110)*bonus*(tfOn(M,d)?1.15:tfOn(M,a)?.88:1),.14,.62);
    if(E.ball.own!==own)return;
    if(R()<(!isU8()&&inCircle2D(eU(c.x),eV(c.y),a==='u'?1:-1)?.15:.075)){engFoul(M,a,own.i,d,j);return}
    if(R()<p){E.ball.own={s:d,i:j};E.poss=d;E.dec=.5+R()*.4;const nm=eName(M,d,j);
      engMinor(M,{t:R()<.5?(d==='u'?`${nm} récupère la balle !`:`${nm} prend la balle à ${eName(M,a,own.i)}.`):null,who:d==='u'?S.lineup[j]:null,oi:d==='o'?j:null});momE(M,d,4);engGain(M,{s:d,i:j},'tackle')}})}
function engFoul(M,a,ai,d,dj){const E=M.eng,c=E[a][ai],inC=a==='u'?inCircle2D(eU(c.x),eV(c.y),1):inCircle2D(eU(c.x),eV(c.y),-1),st=M.st,me=S.teams[0].name;
  st[d].f++;const fn=eName(M,d,dj);
  if(inC&&!isU8()){st[a].pc++;if(R()<.08){engPush(M,[{b:eUnits(c.x,c.y),t:`Faute de ${fn} qui empêche un but : penalty stroke pour ${a==='u'?me:M.opp.name} !`,c:'foul',d:1.3,who:a==='u'?S.lineup[ai]:null,oi:a==='o'?ai:null,stroke:a}]);return}
    if(pcxCan(M)){st[a].pc--;engMinor(M,{t:`Faute de ${fn} dans le cercle : corner court pour ${a==='u'?me:M.opp.name} !`,c:'foul'});pcxStart(M,a==='u'?'att':'def');return}
    if(pcLive(M)){engPush(M,[{b:eUnits(c.x,c.y),t:`Faute de ${fn} dans le cercle ! Corner court pour ${a==='u'?me:M.opp.name}.`,c:'foul',d:1.2},a==='u'?{b:[97,10],t:'Corner court : à toi de le jouer !',c:'pc',d:.8,pcEvent:'att'}:{b:[3,50],t:'Corner court contre nous : à toi de défendre !',c:'pc',d:.8,pcEvent:'def',n:ai}]);return}
    const g=R()<.3,F=[{b:eUnits(c.x,c.y),t:`Faute de ${fn} dans le cercle : corner court pour ${a==='u'?me:M.opp.name}…`,c:'foul',d:1.2}];
    if(a==='u'){st.u.sh++;const pc=pcAtt(),sc=pc.shoot;if(g){M.us++;M.scorers.push(sc.id)}F.push({b:g?[97,52]:[91,40],t:g?`BUT ! ${first(sc)} marque sur corner court !`:`La frappe de ${first(sc)} est repoussée.`,c:g?'goal':'',d:g?2.6:1.3,who:sc.id,goal:g?'u':null})}
    else{st.o.sh++;if(g)M.them++;F.push({b:g?[3,50]:[10,44],t:g?`${M.opp.name} marque sur corner court.`:`Le corner court adverse est repoussé !`,c:g?'bad':'',d:g?2:1.3,oi:g?ai:null,who:g?null:S.lineup[0],goal:g?'o':null})}
    engPush(M,F);return}
  const why=gpFoulType(M,a,ai,d,dj);engMinor(M,{t:`Faute de ${fn} (${why}) : coup franc pour ${a==='u'?me:M.opp.name}.`,c:'foul',who:a==='u'?S.lineup[ai]:null,oi:a==='o'?ai:null});gpCard(M,d,dj,why);momE(M,a,2);gpFreeHit(M,a,ai,d,dj,why);
  E[d].forEach(q=>{const dd=eDist(q,c);if(dd<4.5&&dd>.01){q.x+=(q.x-c.x)/dd*(4.5-dd);q.y+=(q.y-c.y)/dd*(4.5-dd)}});E.dec=.4}
/* ---------- décisions du porteur ---------- */
function engDecide(M){const E=M.eng,B=E.ball,o=B.own,s=o.s,d=s==='u'?'o':'u',c=E[s][o.i],role=eSl(s)[o.i][0],st=eStat(M,s,o.i),fx=s==='u'?c.x:EW-c.x,gy=eGoalY(s,c.y);
  E.dec=.25+R()*.35;const press=Math.min(...E[d].map(q=>eDist(q,c))),ok=s==='u'?ordK(M):null,sty=s==='o'?M.ostyle:null;
  const inC=isU8()?fx>EW*.66:inCircle2D(eU(c.x),eV(c.y),s==='u'?1:-1);
  if(pilDecide(M))return;
  if(s==='u'&&heroOn()&&!(pilOn(M)&&!pilIdle(M))&&!M.fast&&E.heroCD<=0&&S.lineup[o.i]!==S.hero&&R()<.18){const hi=S.lineup.indexOf(S.hero);if(hi>=0&&eSl('u')[hi][0]!=='G'){const H=E.u[hi],free=Math.min(...E.o.map(q=>eDist(q,H)));if(H.x>c.x+2&&free>4.5){engHero(M,'call',{carrier:o.i});return}}}
  if(inC){let pS=.6+(ok==='shoot'?.25:0)+(press<2?.15:0)-(sty==='courtes'?.1:0);if(fx>EW-6)pS+=.25;if(R()<pS){engShot(M);return}}
  else if(fx>EW*.62&&R()<(ok==='shoot'?.07:.02)){engShot(M,true);return}
  /* passes possibles */
  const mates=E[s].map((p,i)=>({p,i})).filter(z=>z.i!==o.i&&!(z.p.sin>0)&&(eSl(s)[z.i][0]!=='G'||press<2.5&&fx<EW*.3));let best=null,bs=-9;
  mates.forEach(z=>{const r=z.p,rx=s==='u'?r.x:EW-r.x,dist=eDist(c,r);if(dist<3)return;let risk=0;E[d].forEach(q=>{const g=eSeg(q,c,r);if(g.d<2.4)risk=Math.max(risk,(1-g.d/2.4)*(g.t>.15?1:.4))});
    const open=Math.min(...E[d].map(q=>eDist(q,r)));let sc=(rx-fx)*.05+Math.min(open,8)*.1-risk*1.6-(dist>22?.6:0);
    if(sty==='longues'||(s==='o'&&sty==='contre'&&E.atk<2))sc+=dist*.03;if(sty==='courtes'||ok==='keep')sc+=(dist<14?.3:-.3)-risk*.6;
    if(isU8()||catOf()==='U10')sc-=dist>18?.4:0;if(sc>bs){bs=sc;best=z}});
  const wantPass=best&&(bs>.2||press<2.2&&bs>-.4||(role==='G'));
  if(sty==='dribble'&&press>2&&R()<.6&&!inC)return;
  if(wantPass)engPass(M,best.i);}
function engPass(M,ri){const E=M.eng,B=E.ball,o=B.own,s=o.s,d=s==='u'?'o':'u',c=E[s][o.i],r=E[s][ri],st=eStat(M,s,o.i);
  const lead=.45,x1=clamp(r.x+r.vx*lead,.5,EW-.5),y1=clamp(r.y+r.vy*lead,.5,EH-.5),dist=Math.hypot(x1-c.x,y1-c.y),T=Math.max(.18,dist/(isU8()?20:26));
  let icp=null;E[d].forEach((q,j)=>{if(icp||q.sin>0)return;const g=eSeg(q,c,{x:x1,y:y1});if(g.d<2.2&&g.t>.12){const D=eStat(M,d,j),pr=.55*(1-g.d/2.2)*(tfOn(M,s)?.75:1)*clamp(D.def/(D.def+st.tech)*2,.6,1.4)*(s==='u'&&ordK(M)==='keep'?.75:1)*(s==='u'&&typeof pilOn==='function'&&pilOn(M)&&o.i===pilHi(M)?1-.1*skL('men'):1)*(d==='u'&&typeof pilOn==='function'&&pilOn(M)&&j===pilHi(M)&&!pilIdle(M)?1.6+.08*skL('mur'):1);if(R()<pr)icp={j,t:g.t}}});
  const err=clamp((70-st.tech)/60,0,.5)*R(),miss=R()<err*.35;
  B.own=null;B.fl={x0:B.x,y0:B.y,x1:icp?c.x+(x1-c.x)*icp.t:x1+(miss?(R()-.5)*8:0),y1:icp?c.y+(y1-c.y)*icp.t:y1+(miss?(R()-.5)*8:0),t:0,T:icp?T*icp.t:T,kind:'pass',from:{s,i:o.i},to:icp?null:{s,i:ri},icp:icp?{s:d,i:icp.j}:null};
  traceAdd(M,eUnits(c.x,c.y),eUnits(B.fl.x1,B.fl.y1),'pass');SND.toc(.5);
  const fx=s==='u'?c.x:EW-c.x;if(fx<EW*.5&&(s==='u'?r.x:EW-r.x)>=EW*.5){E.atk=(E.atk||0)+1;if(R()<.35)engMinor(M,{t:s==='u'?`${eName(M,s,o.i)} lance l’attaque.`:`${M.opp.name} attaque.`,who:s==='u'?S.lineup[o.i]:null,oi:s==='o'?o.i:null})}
  else if(s==='u'&&R()<.1)engMinor(M,{t:`Passe de ${eName(M,s,o.i)} vers ${eName(M,s,ri)}.`,who:S.lineup[o.i]})}
function engArrive(M){const E=M.eng,B=E.ball,f=B.fl;B.fl=null;
  if(f.kind==='shot'){engShotEnd(M,f);return}
  if(f.icp){momE(M,f.icp.s,5);B.own=f.icp;const q=E[f.icp.s][f.icp.i];q.x=B.x;q.y=B.y;engMinor(M,{t:`${eName(M,f.icp.s,f.icp.i)} intercepte la passe !`,who:f.icp.s==='u'?S.lineup[f.icp.i]:null,oi:f.icp.s==='o'?f.icp.i:null});engGain(M,f.icp,'intercept');return}
  if(f.to){const r=E[f.to.s][f.to.i];if(eDist(r,B)<(f.thr?3.4:2.6)){B.own=f.to;momE(M,f.to.s,f.thr?4:2);engGain(M,f.to,'pass');return}}
  let best=null,bd=1e9;['u','o'].forEach(s=>E[s].forEach((p,i)=>{if(p.sin>0)return;const d=eDist(p,B);if(d<bd){bd=d;best={s,i}}}));if(best&&bd<2){B.own=best;engGain(M,best,'loose')}}
function engGain(M,g,how){const E=M.eng;E.dec=Math.min(E.dec,.28+R()*.22);if(g.s!==E.poss)E.atk=0;E.poss=g.s;
  if(!heroOn()||M.fast||E.heroCD>0||M.min===HALF)return;const hi=S.lineup.indexOf(S.hero);if(hi<0)return;const role=eSl('u')[hi][0];if(role==='G')return;
  if(g.s==='u'&&g.i===hi){const H=E.u[hi],inC=isU8()?H.x>EW*.66:inCircle2D(eU(H.x),eV(H.y),1);if(inC&&R()<.85){engHero(M,'att');return}if(H.x>EW*.4&&R()<.5){engHero(M,'mid');return}}
  if(g.s==='o'){const H=E.u[hi],c=E.o[g.i];if(eDist(H,c)<9&&c.x<H.x+5&&g.i!==0&&R()<.5)engHero(M,'def',{n:g.i})}}
/* ---------- tirs ---------- */
function engShot(M,far){const E=M.eng,B=E.ball,o=B.own,s=o.s,d=s==='u'?'o':'u',c=E[s][o.i],st=eStat(M,s,o.i),gx=s==='u'?EW:0,ga=s==='u'&&M.pilAim!=null?M.pilAim:null,gy=ga!=null?eGoalY(s,c.y)+ga*(isU8()?1:RGW/2)*.9:eGoalY(s,c.y)+(R()-.5)*2.6;M.pilAim=null;
  if(s==='o'&&heroOn()&&!M.fast&&S.lineup[0]===S.hero&&!isU8()&&E.heroCD<=0){engHero(M,'save',{n:o.i});return}
  const gkS=eStat(M,d,0),gk=isU8()?gkS.def*.95:gkS.def,dist=Math.hypot(gx-c.x,gy-c.y),press=Math.min(...E[d].filter((q,j)=>j||isU8()).map(q=>eDist(q,c)));
  let conv=.4*Math.pow(clamp(st.att/Math.max(20,gk),.4,2.2),1.2)*clamp(1.4-dist/16,.55,1.3)*(press<1.8?.65:1)*(isU8()?1.55:1)*(s==='u'?(ordK(M)==='shoot'?.85:1):1);
  if(M.tf&&M.min<M.tf.until)conv*=M.tf.side===s?1.15:.9;const pq=s==='u'?M.pilQ||0:0;M.pilQ=0;if(pq)conv*=pq;if(ga!=null&&!isU8()){const hw=RGW/2,off=Math.abs(gy-E[d][0].y);conv*=clamp(.75+off/hw*.5,.75,1.35)}conv=clamp(conv,.04,pq>1.1?.66:.62);
  let blk=null;E[d].forEach((q,j)=>{if(blk||(j===0&&!isU8())||q.sin>0)return;const g=eSeg(q,c,{x:gx,y:gy});if(g.d<1.1&&g.t<.45&&R()<.4)blk={j,t:g.t}});
  const edgeW=ga!=null&&Math.abs(ga)>.78&&R()<(Math.abs(ga)-.78)*2.5*(1.1-(pq?Math.min(1,pq):.8)),goal=!blk&&!edgeW&&R()<conv,saved=!goal&&!blk&&!edgeW&&R()<.6;M.st[s].sh++;momE(M,s,3);
  const k=goal?'goal':blk?'block':saved?'save':'wide',ex=k==='goal'?gx+(s==='u'?.6:-.6):k==='save'?E[d][0].x:k==='block'?c.x+(gx-c.x)*blk.t:gx+(s==='u'?.8:-.8),ey=k==='goal'?gy:k==='save'?E[d][0].y:k==='block'?c.y+(gy-c.y)*blk.t:(R()<.5?gy-4.5:gy+4.5);
  B.own=null;B.fl={x0:B.x,y0:B.y,x1:clamp(ex,-.5,EW+.5),y1:clamp(ey,.5,EH-.5),t:0,T:Math.max(.14,dist/(blk?48:38)),kind:'shot',res:k,from:{s,i:o.i},blk};
  if(ga!=null&&k==='wide'){B.fl.y1=clamp(gy+Math.sign(ga||1)*1.1,.5,EH-.5);B.fl.post=Math.abs(ga)>.85}
  tvShot(M,B.fl);traceAdd(M,eUnits(c.x,c.y),eUnits(B.fl.x1,B.fl.y1),'shot');
  engMinor(M,{b:eUnits(c.x,c.y),t:far?`${eName(M,s,o.i)} tente sa chance de loin !`:pick(s==='u'?[`${eName(M,s,o.i)} arme son tir…`,`${eName(M,s,o.i)} frappe !`,`${eName(M,s,o.i)} tire au but !`]:[`${eName(M,s,o.i)} frappe vers notre but !`,`Tir de ${eName(M,s,o.i)} !`]),who:s==='u'?S.lineup[o.i]:null,oi:s==='o'?o.i:null})}
function engShotEnd(M,f){const E=M.eng,B=E.ball,s=f.from.s,d=s==='u'?'o':'u',sh=eName(M,s,f.from.i),me=S.teams[0].name,shid=s==='u'?S.lineup[f.from.i]:null;
  if(f.res==='goal'){if(s==='u'){M.us++;M.scorers.push(shid)}else M.them++;
    engPush(M,[{b:s==='u'?[97,isU8()?eV(B.y):50]:[3,isU8()?eV(B.y):50],t:s==='u'?pick([`BUT ! ${sh} trompe le gardien !`,`BUT ! Quelle frappe de ${sh} !`,`BUT ! ${sh} pousse la balle au fond !`]):`But de ${M.opp.name}, par ${sh}. On ne lâche rien !`,c:s==='u'?'goal':'bad',d:s==='u'?2.6:2,who:shid,oi:s==='o'?f.from.i:null,goal:s}]);M.kick=d;return}
  if(f.res==='block'){const j=f.blk.j;B.own={s:d,i:j};engMinor(M,{t:`${eName(M,d,j)} bloque le tir de ${sh} !`,who:d==='u'?S.lineup[j]:null,oi:d==='o'?j:null});engGain(M,{s:d,i:j},'block');return}
  if(f.res==='save'){B.own={s:d,i:0};const fr={b:eUnits(B.x,B.y),t:d==='o'?pick(['Arrêt du gardien !',`Le gardien repousse la frappe de ${sh} !`]):`Superbe arrêt de ${eName(M,'u',0)} !`,c:'',d:1.2,who:d==='u'?S.lineup[0]:null,oi:d==='o'?0:null};
    if(isU8())fr.t=d==='o'?`La défense bloque le tir de ${sh} !`:`${eName(M,'u',0)} bloque le tir !`;engMinor(M,fr);if(reboundCheck(M,{...fr,b:d==='o'?[95,50]:[5,50],who:d==='u'?S.lineup[0]:null})){M.engOn=false;M.engHold=false;B.own=null}return}
  engMinor(M,{b:eUnits(B.x,B.y),t:pick([`Juste à côté du poteau !`,`La frappe de ${sh} passe à côté.`,`${sh} tire… au-dessus !`]),who:null,oi:null});const ki=E[d].map((p,i)=>[i,Math.abs(p.x-B.x)]).filter(([i])=>(i>0||isU8())&&!(E[d][i].sin>0)).sort((a,b)=>a[1]-b[1])[0][0];
  const q=E[d][ki];q.x=d==='u'?3:EW-3;q.y=clamp(B.y,6,EH-6);B.own={s:d,i:ki};E.dec=1}
function engOut(M){const E=M.eng,B=E.ball,o=B.own,d=o.s==='u'?'o':'u';let best=0,bd=1e9;E[d].forEach((p,i)=>{if((i===0&&!isU8())||p.sin>0)return;const dd=eDist(p,B);if(dd<bd){bd=dd;best=i}});
  const q=E[d][best];q.x=clamp(B.x,2,EW-2);q.y=clamp(B.y,1,EH-1);B.own={s:d,i:best};E.poss=d;E.dec=.9;if(R()<.4)engMinor(M,{t:d==='u'?`Sortie : remise en jeu pour ${S.teams[0].name}.`:`Sortie : remise en jeu pour ${M.opp.name}.`})}
/* ---------- moments ⭐ nés du jeu ---------- */
function engHero(M,type,x={}){if(M.special==='coop'&&S.coopG){const prev=S.hero;M.coopT=(M.coopT||0)+1;S.hero=M.coopT%2?S.coopG.orig:S.coopG.id;M.coopPass=prev!==S.hero}
  const E=M.eng,H=heroP(),hi=S.lineup.indexOf(S.hero),h=first(H),B=E.ball;if(!H||hi<0)return;E.heroCD=isU8()?9:13;
  const n=x.n!=null&&x.n>0?x.n:Math.max(1,E.o.map((q,j)=>[j,eDist(q,E.u[hi])]).filter(([j])=>j>0).sort((a,b)=>a[1]-b[1])[0]?.[0]||1),num=M.oppNums[n-1]||n+1;
  const hp=eUnits(E.u[hi].x,E.u[hi].y);let f;
  if(type==='att')f={b:hp,t:`${h} arrive dans le cercle, un défenseur devant ${isU8()?'elle':'lui'}…`,who:H.id};
  else if(type==='mid')f={b:hp,t:`${h} a la balle au milieu du terrain.`,who:H.id};
  else if(type==='def'){const c=E.o[n]||E.o[1];f={b:eUnits(c.x,c.y),t:`Le n°${num} fonce vers ${h} avec la balle !`,oi:n}}
  else if(type==='save'){const c=E.o[n];f={b:eUnits(c.x,c.y),t:`Le n°${num} entre dans le cercle et va tirer !`,oi:n}}
  else{const cp=S.lineup[x.carrier],c=byId(cp);f={b:eUnits(B.x,B.y),t:`${first(c)} a la balle… ${h} peut faire un appel de balle !`,who:cp,carrier:cp}}
  engPush(M,[{...f,c:'hero',d:.9,heroMoment:type,n}],true)}
/* ---------- passage par la file d'images (buts, corners, actions ⭐) ---------- */
const ucf=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
function engMinor(M,f){if(M.fast||!f)return;f.t=ucf(f.t);if(f.t)comMinor(M,f.t);const fr={b:f.b||M.ball||[50,50],t:f.t,c:f.c||'',d:.6,min:M.min,who:f.who||null,oi:f.oi??null};if(!fr.t&&!fr.who&&fr.oi==null)return;M.engMinorF=true;applyFrame(M,fr);M.engMinorF=false}
function engPush(M,F,scripted){F.forEach(f=>{f.min=f.min??M.min;f.t=ucf(f.t)});M.engOn=false;M.engHold=!scripted;M.q=F.concat(M.q);clearTimeout(ui.timer);ui.timer=setTimeout(loop,60)}
/* ---------- chaque minute de jeu ---------- */
function engMinute(M){const E=M.eng;M.min++;M.shownMin=M.min;
  S.squad.filter(id=>!S.lineup.includes(id)).forEach(id=>{const b=byId(id);if(b)b.energy=Math.min(100,b.energy+2.2)});
  const dr=PRESS[S.press].drain*.6*ordMods(M).drain;slots().forEach(([role],i)=>{const p=byId(S.lineup[i]);if(!p)return;p.energy=Math.max(0,p.energy-dr*(role==='G'?.3:role==='D'?.85:1.1));M.played[p.id]=(M.played[p.id]||0)+1});
  if(M.pen.u>0)M.pen.u--;if(M.pen.o>0)M.pen.o--;if(M.boost>0)M.boost--;E.statC={};E.O=styleMods(M,{att:M.opp.att,def:M.opp.def,mid:M.opp.mid,gk:isU8()?M.opp.def*.95:M.opp.gk});
  if(M.min===HALF){M.kick='o';engPush(M,[{b:[50,50],t:`Mi-temps : ${M.us} - ${M.them}. 5 minutes de pause.`,c:'info',d:1,half:true}]);return true}
  if(M.min>=MATCH_MIN){M.done=true;if(M.pil&&M.pil.acts)S.pilN=(S.pilN||0)+1;try{adaptAfterMatch(M);habDecay(M)}catch(e){}engPush(M,[{b:[50,50],t:`Coup de sifflet final : ${M.us} - ${M.them} !`,c:'info',d:1,end:true}]);return true}
  if(subTime(M)){M.subDone=M.min;if(doAutoSubs(M)){syncMatchTokens()}}
  aiCoach(M);benchTick(M);flashTick(M);M.mom=(M.mom||0)*.9;
  const cu=M.capUses||0;if(M.cap&&M.min!==HALF-1&&((M.min>=14&&cu===0)||(M.min>=36&&cu<2&&R()<.25))){const ci=M.capIdx||6,y=rint(30,70);engPush(M,[{b:[48,y],t:`© ${M.cap.name}, le capitaine de ${M.opp.name}, récupère la balle et fonce !`,c:'',d:1,oi:ci},{b:circlePt(-1,y),t:`Le capitaine ${M.cap.name} entre dans notre cercle…`,c:'',d:.8,oi:ci,capGo:true}],true);return true}
  const dq=decisiveCheck(M);if(dq){engPush(M,dq,true);return true}
  const free=M.running&&!ui.hm&&!STK&&!document.querySelector('.micro,.cutin,.actfx,#sheet,.chain,.replay,.taunt,.odd,.cntr,.rebond');
  if(free&&M.cap&&!M.tauntDone&&M.min>=8&&M.min<=35&&R()<.16){M.tauntDone=true;taunt(M)}
  else if(free&&!M.oddDone&&M.min>=5&&M.min<MATCH_MIN-5&&R()<.035){M.oddDone=true;M.engOn=false;oddEvent(M);return true}
  else if(free&&M.min-(M.microMin??-9)>=5&&M.min>2&&R()<.18){M.microMin=M.min;microEvent(M)}
  updateMatchView();try{comFiller(M)}catch(e){}return false}

/* caméra « derrière le joueur » en mode pilote : on voit la balle, ⭐ et les coéquipiers devant */
