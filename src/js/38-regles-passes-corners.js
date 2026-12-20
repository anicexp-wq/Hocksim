/* ======================= v99 : passes & tirs visés · vraies règles (fautes, cartons, auto-passe, corners joués) · élan ======================= */
const GPN=()=>performance.now();
/* ---------- joueurs exclus (cartons) ---------- */
function sinBack(M,s,i){if(M.fast)return;const nm=eName(M,s,i);callout(s==='u'?`↩️ ${nm.toUpperCase()} REVIENT !`:`↩️ LE ${nm.toUpperCase()} REVIENT`,'pass',true);engMinor(M,{t:`${nm} revient sur le terrain après sa pénalité.`,who:s==='u'?S.lineup[i]:null,oi:s==='o'?i:null})}
function gpFoulType(M,a,ai,d,dj){const E=M.eng,c=E[a][ai],q=E[d][dj],behind=a==='u'?q.x<c.x-.4:q.x>c.x+.4;if(behind&&R()<.7)return 'tacle par derrière';return pick(['pied','crosse','obstruction'])}
const GPFT={'tacle par derrière':'on ne tacle jamais par derrière : mets-toi DEVANT le porteur','pied':'au hockey, toucher la balle avec le pied est interdit','crosse':'frapper la crosse de l’adversaire, c’est une faute','obstruction':'se mettre entre l’adversaire et la balle pour le bloquer, c’est de l’obstruction'};
/* carton : vert = 2 min, jaune = 5 min, le joueur sort vraiment du terrain */
function gpCard(M,d,dj,why){if(isU8())return null;const E=M.eng,q=E[d][dj];q.fouls=(q.fouls||0)+1;let card=null;
  if(why==='tacle par derrière'&&q.fouls>=2)card='jaune';else if(q.fouls>=3)card='jaune';else if(q.fouls>=2||R()<.1)card='vert';if(!card)return null;
  const n=card==='jaune'?5:2;q.sin=n*EMIN_S;q.fouls=card==='jaune'?0:q.fouls;M.st[d].c++;const nm=eName(M,d,dj);
  if(!M.fast){emoSet(d+dj,card==='jaune'?'🟨':'🟩',n*EMIN_S*1000);callout(card==='jaune'?`🟨 CARTON JAUNE : ${n} MIN`:`🟩 CARTON VERT : ${n} MIN`,d==='u'?'bad':'ok',true);
    say(M.shownMin||M.min,`${card==='jaune'?'🟨 Carton jaune':'🟩 Carton vert'} pour ${nm} : ${n} minutes hors du terrain. ${d==='u'?S.teams[0].name:M.opp.name} joue à un de moins !`,'card')}
  momE(M,d,-10);return card}
/* ---------- élan (temps fort) ---------- */
function momE(M,s,v){if(!M||M.fast)return;momAdd(M,s==='u'?v:-v)}
function tfOn(M,s){return !!(M&&M.tf&&M.min<M.tf.until&&(!s||M.tf.side===s))}
function tfTick(M){if(M.tf&&M.tf.untilT&&GPN()>M.tf.untilT){const s=M.tf.side;M.tf=null;if(M.eng)M.eng.statC={};if(!M.fast)callout(s==='u'?'TEMPS FORT TERMINÉ':'ILS SE CALMENT…','pass',true)}
  if(tfOn(M,'u'))L3.cheer=Math.max(L3.cheer||0,.45)}
function tfDraw(c,W,H,t,M){if(!tfOn(M)||!M.tf.untilT)return;const us=M.tf.side==='u',left=Math.max(0,Math.ceil((M.tf.untilT-GPN())/1000)),col=us?'255,140,0':'240,69,111';
  c.save();const g=c.createLinearGradient(0,0,0,26);g.addColorStop(0,`rgba(${col},.55)`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,W,26);const g2=c.createLinearGradient(0,H,0,H-26);g2.addColorStop(0,`rgba(${col},.45)`);g2.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g2;c.fillRect(0,H-26,W,26);
  c.font='900 14px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=3;const tx=us?`🔥 TEMPS FORT · ${left} s`:`⚠️ ILS POUSSENT · ${left} s`,y=FS.on?62:40;c.strokeText(tx,W/2,y);c.fillText(tx,W/2,y);c.restore()}
/* ---------- passe en profondeur ---------- */
function pilThrough(M,ri,pt,lab){const E=M.eng,B=E.ball,o=B.own,P=pilS(M);if(!o||o.s!=='u')return false;const c=E.u[o.i],r=E.u[ri];if(!r||r.sin>0||ri===o.i)return false;
  const x1=clamp(pt.x,.6,EW-.6),y1=clamp(pt.y,.6,EH-.6),dist=Math.hypot(x1-c.x,y1-c.y),T=Math.max(.4,dist/(isU8()?16:20)),st=eStat(M,'u',o.i),tf=tfOn(M,'u')?.75:1;
  let icp=null;E.o.forEach((q,j)=>{if(icp||q.sin>0)return;const g=eSeg(q,c,{x:x1,y:y1});if(g.d<1.9&&g.t>.12){const D=eStat(M,'o',j),pr=.5*(1-g.d/1.9)*clamp(D.def/(D.def+st.tech)*2,.6,1.4)*(1-.08*skL('men'))*tf;if(R()<pr)icp={j,t:g.t}}});
  B.own=null;B.fl={x0:B.x,y0:B.y,x1:icp?c.x+(x1-c.x)*icp.t:x1,y1:icp?c.y+(y1-c.y)*icp.t:y1,t:0,T:icp?T*icp.t:T,kind:'pass',thr:true,from:{s:'u',i:o.i},to:icp?null:{s:'u',i:ri},icp:icp?{s:'o',i:icp.j}:null};
  P.acts++;if(o.i===pilHi(M)){P.passFly=true;P.passT=GPN();P.ot={ri,t:GPN()}}traceAdd(M,eUnits(c.x,c.y),eUnits(B.fl.x1,B.fl.y1),'pass');SND.toc(.8);callout(lab||'PASSE EN PROFONDEUR !','pass',true);
  if(o.i===pilHi(M)&&!M.otTip){M.otTip=1;setTimeout(()=>{if(ui.match===M)callout(FS.on?'⚡ ICI ! = UNE-DEUX':'⚡ TOUCHE-TOI = UNE-DEUX','pass',true)},650)}return true}
/* point de course devant un coéquipier (vers le but) */
function gpLead(M,ri,k=8){const r=M.eng.u[ri],dx=1,dy=(EGY-r.y)/28,L=Math.hypot(dx,dy);return {x:clamp(r.x+dx/L*k,1,EW-1.2),y:clamp(r.y+dy/L*k,1,EH-1)}}
/* ---------- une-deux : le copain remet tout de suite dans la course de ⭐ ---------- */
function pilOneTwo(M){const E=M.eng,o=E.ball.own,hi=pilHi(M),P=pilS(M);if(hi<0||!o||o.s!=='u'||o.i===hi)return false;const H=E.u[hi],pt={x:clamp(H.x+6.5,1,EW-1.2),y:clamp(H.y+(EGY-H.y)*.18,1,EH-1)};
  E.o.forEach(q=>{if(eDist(q,H)<4.5&&!(q.sin>0)){q.stun=Math.max(q.stun||0,.55)}});P.ot=null;P.otReq=false;P.sprintT=GPN()+1600;P.tgt=pt;P.oneTwoT=GPN();
  const ok=pilThrough(M,hi,pt,'⚡ UNE-DEUX !');if(ok){E.ball.fl.ot=true;P.passFly=false}return ok}
function otWindow(M){const P=pilS(M);return P.ot&&GPN()-P.ot.t<4200?P.ot:null}
/* ---------- tir visé ---------- */
function gpGoal(M,y){const gc=eGoalY('u',y),hw=isU8()?1:RGW/2;return {gc,hw}}
function gpAimFrom(M,y){const {gc,hw}=gpGoal(M,y);return clamp((y-gc)/(hw*.95),-1,1)}
/* ---------- rebond vivant après un arrêt ---------- */
function gpRebound(M,f){const E=M.eng,B=E.ball,{gc}=gpGoal(M,B.y),sd=R()<.5?-1:1,x1=EW-2.6-R()*2.6,y1=clamp(gc+sd*(1.2+R()*3),1,EH-1);
  B.own=null;B.fl={x0:EW-.8,y0:B.y,x1,y1,t:0,T:.45,kind:'pass',from:{s:'o',i:0},to:null,icp:null,reb:true};E.o[0].stun=.5;M.rebT=GPN();
  engMinor(M,{b:eUnits(B.x,B.y),t:pick(['Le gardien repousse… REBOND !','Arrêt, mais la balle est encore là !']),who:null,oi:0});callout('REBOND ! VITE !','pass',true);try{SND.ding&&SND.ding()}catch(e){}}
/* ======================= PENALTY CORNER joué dans le vrai match ======================= */
const PCX_PLAYS=[{k:'frappe',ic:'💥',n:'Frappe directe',d:'Arrêt au sommet du cercle, tu frappes tout de suite.'},{k:'decal',ic:'↔️',n:'Décalage',d:'Le stoppeur te décale sur le côté : plus de temps, le gardien doit bouger.'},
  {k:'devi',ic:'🎯',n:'Déviation',d:'Frappe à ras de terre vers le 2e poteau, un copain dévie.'},{k:'flick',ic:'🌀',n:'Flick',d:'Tu lèves la balle dans un coin : dur à arrêter, mais il faut aller vite.'}];
function pcxCan(M){return pilOn(M)&&!isU8()&&!M.pcx&&pilHi(M)>=0}
function pcxPick(E,s,ex){const sl=eSl(s);let b=-1,bs=1e9;E[s].forEach((p,i)=>{if(ex.includes(i)||(i===0&&!isU8())||p.sin>0)return;const r=sl[i][0],sc=r==='D'?0:r==='M'?1:2;if(sc<bs){bs=sc;b=i}});return b}
function pcxStart(M,side){const E=M.eng,hi=pilHi(M);const X=side==='att'?(x=>EW-x):(x=>x),A=side==='att'?'u':'o',D=side==='att'?'o':'u',sd=R()<.5?1:-1;
  const hit=side==='att'?(hi>0&&E.u[hi]&&!(E.u[hi].sin>0)?hi:pcxPick(E,'u',[])):pcxPick(E,'o',[]),inj=pcxPick(E,A,[hit]),stp=pcxPick(E,A,[hit,inj]),dev=pcxPick(E,A,[hit,inj,stp]);
  const pc={side,ph:side==='att'?'choose':'set',t:0,sd,hit,inj,stp,dev,A,D,play:null,rush:[],st:GPN()};M.pcx=pc;E.ball.fl=null;
  E[A].forEach((p,i)=>{p.vx=p.vy=0;if(p.sin>0)return;if(i===0&&!isU8()){p.x=X(EW/2+4);p.y=EGY;return}const k=i%4;p.x=X(12.9);p.y=EGY+(k-1.5)*3.4});
  E[D].forEach((p,i)=>{p.vx=p.vy=0;if(p.sin>0)return;p.x=X(EW/2+1.5);p.y=6+i*(EH-12)/Math.max(1,E[D].length-1)});
  const gk=E[D][0];gk.x=X(.7);gk.y=EGY;
  let rs=E[D].map((p,i)=>i).filter(i=>i>0&&!(E[D][i].sin>0));if(side==='def'&&hi>0&&rs.includes(hi))rs=[hi,...rs.filter(i=>i!==hi)];rs=rs.slice(0,4);pc.rush=rs;rs.forEach((i,k)=>{const p=E[D][i];p.x=X(.25);p.y=EGY+[2.4*sd,-1.6*sd,4.2*sd,-4.2*sd][k]});
  const ij=E[A][inj];ij.x=X(.3);ij.y=EGY+sd*10.2;const st=E[A][stp];st.x=X(13.3);st.y=EGY+.5*sd;const ht=E[A][hit];ht.x=X(12.4);ht.y=EGY-.9*sd;if(dev>=0){const dv=E[A][dev];dv.x=X(12.9);dv.y=EGY-6.5*sd}
  E.ball={x:ij.x,y:ij.y,own:null,fl:null};pc.first=rs[0];E.dec=9;M.st[A].pc=(M.st[A].pc||0)+1;
  SND.whistle?SND.whistle():SND.ding();pcxUI(M);momE(M,A,6)}
function pcxUI(M){const pc=M.pcx;let el=$('#pcxui');if(!pc){if(el)el.remove();return}if(!el){el=document.createElement('div');el.id='pcxui';document.body.appendChild(el)}
  const H=heroP(),hn=H?esc(first(H)):'⭐';
  if(pc.ph==='choose'){el.className='pcx choose';el.innerHTML=`<div class="pcxc"><b>🏑 CORNER COURT POUR NOUS !</b><small>Choisis la combinaison — c’est ${hn} qui frappe :</small><div class="pcxg">${PCX_PLAYS.map(p=>`<button data-pk="${p.k}"><i>${p.ic}</i><b>${p.n}</b><small>${p.d}</small></button>`).join('')}</div></div>`;
    el.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pcxGo(M,b.dataset.pk)}))}
  else if(pc.ph==='set'||pc.ph==='rushwait'){el.className='pcx def';const gkHero=S.lineup[0]===S.hero;el.innerHTML=`<div class="pcxc"><b>🛡️ CORNER CONTRE NOUS !</b><small>${pc.ph==='set'?'Attends que l’adversaire pousse la balle… puis appuie sur FONCE ! (Partir avant = faute : retour au milieu !)':'FONCE !'}</small><button class="pcxgo" data-go="1">🏃 FONCE !</button></div>`;
    el.querySelector('[data-go]').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pcxRush(M)})}
  else if(pc.ph==='aim'){el.className='pcx aim';el.innerHTML=`<div class="pcxc"><b>${pc.play==='devi'?'🎯 Vise le 2e poteau, lâche dans le vert !':'🥅 Appuie sur le coin à viser… et lâche dans le vert !'}</b><div class="pcxgoal"><span class="gk" style="left:50%">🧤</span><i class="aim"></i><b class="p l"></b><b class="p r"></b></div><div class="pgb"><span class="pgz" style="left:${74-2.5*skL('but')}%;width:${20+5*skL('but')}%"></span><i></i></div><small class="pcxt">Vite, les défenseurs arrivent !</small></div>`;
    const g=el.querySelector('.pcxgoal');const setA=x=>{const r=g.getBoundingClientRect();pc.aim=clamp(((x-r.left)/r.width)*2-1,-1,1);el.querySelector('.aim').style.left=((pc.aim+1)*50)+'%';el.querySelector('.aim').style.display='block'};
    g.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{g.setPointerCapture(e.pointerId)}catch(_){}setA(e.clientX);pc.charge=GPN()});
    g.addEventListener('pointermove',e=>{if(pc.charge)setA(e.clientX)});const up=e=>{if(!pc.charge)return;e.preventDefault();pcxFire(M)};g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up)}
  else if(pc.ph==='gk'){el.className='pcx def mini';el.innerHTML=`<div class="pcxc"><b>🧤 TOUCHE LE CÔTÉ DU BUT OÙ TU PLONGES !</b><small>${pc.dive!=null?'✔ Plongée choisie':'Vite, il va tirer…'}</small></div>`}
  else{el.className='pcx mini';el.innerHTML=`<div class="pcxc"><small>${pc.msg||''}</small></div>`}}
function pcxGo(M,k){const pc=M.pcx;if(!pc||pc.ph!=='choose')return;pc.play=k;const E=M.eng,A='u',sd=pc.sd;
  if(k==='decal'){const h=E.u[pc.hit];h.x=EW-10.4;h.y=EGY-5.2*sd}
  pc.ph='wait';pc.t=0;pc.msg=`${PCX_PLAYS.find(p=>p.k===k).ic} ${PCX_PLAYS.find(p=>p.k===k).n} : attention à la sortie de balle…`;pcxUI(M);callout(PCX_PLAYS.find(p=>p.k===k).n.toUpperCase()+' !','pass',true)}
function pcxInject(M){const pc=M.pcx,E=M.eng,B=E.ball,st=E[pc.A][pc.stp];pc.ph='inject';pc.t=0;pc.injT=GPN();B.fl={x0:B.x,y0:B.y,x1:st.x+(pc.side==='att'?.6:-.6),y1:st.y,t:0,T:.85,kind:'pc'};SND.toc(.9);
  if(pc.side==='def'&&S.lineup[0]===S.hero){pc.rushed='ok';pc.rk=1.05;pc.ph='gk';pcxUI(M)}
  if(pc.side==='att'){pc.msg='Sortie de balle…';pcxUI(M)}}
function pcxRush(M){const pc=M.pcx;if(!pc||pc.side!=='def'||pc.rushed)return;const now=GPN();
  if(pc.ph==='set'){pc.rushed='early';pc.rk=0;const p=M.eng.u[pc.first];p.x=EW/2-1;callout('DÉPART ANTICIPÉ ! RETOUR AU MILIEU','bad',true);try{toast('🏑 Règle : en défense sur un corner, on ne sort qu’au moment où la balle est poussée. Sinon, le défenseur repart derrière la ligne médiane !')}catch(e){}pcxUI(M);return}
  const dl=now-pc.injT;pc.rushed=dl<350?'great':dl<800?'ok':'late';pc.rk=dl<350?1.3:dl<800?1.05:.85;callout(pc.rushed==='great'?'SUPER DÉPART !':pc.rushed==='ok'?'FONCE !':'UN PEU TARD…',pc.rushed==='late'?'bad':'ok',true);
  if(S.lineup[0]===S.hero){pc.ph='gk';pcxUI(M)}else{pc.msg='Bloque le tireur !';pc.ph='rushing';pcxUI(M)}}
function pcxStep(M,dt){const pc=M.pcx,E=M.eng,B=E.ball,X=pc.side==='att'?(x=>EW-x):(x=>x),now=GPN();pc.t+=dt;
  if(pc.ph==='aim')dt*=.5;
  /* balle */
  if(B.fl){const f=B.fl;f.t+=dt;const k=Math.min(1,f.t/f.T);B.x=f.x0+(f.x1-f.x0)*k;B.y=f.y0+(f.y1-f.y0)*k;
    if(k>=1){B.fl=null;if(f.kind==='pc')pcxStopped(M);else if(f.kind==='pcd')pcxAtHit(M)}}
  /* l'adversaire sort la balle tout seul */
  if(pc.ph==='wait'&&pc.t>1.1)pcxInject(M);
  if(pc.ph==='choose'&&pc.t>9)pcxGo(M,pick(['frappe','decal','devi','flick']));
  if(pc.side==='def'&&pc.ph==='set'&&pc.t>(pc.wait||(pc.wait=1.3+R()*1.5)))pcxInject(M);
  if(pc.side==='def'&&pc.ph==='inject'&&!pc.rushed&&now-pc.injT>950){pc.rushed='late';pc.rk=.8}
  /* défenseurs qui sortent */
  const goingRush=pc.side==='att'?pc.ph!=='choose'&&pc.ph!=='wait':pc.ph!=='set'||pc.rushed==='early';
  if(goingRush){const tgt=E[pc.A][pc.hit];pc.rush.forEach((i,k)=>{const p=E[pc.D][i];if(p.sin>0)return;let sp=7.2*(k===0?1:.85),tx=tgt.x,ty=tgt.y;
      if(pc.side==='def'&&k===0){if(pc.rushed==='early'){tx=EW/2;ty=p.y;sp=5}else if(!pc.rushed){return}else sp*=pc.rk||1}
      if(pc.side==='att'&&k===0&&(pc.ph==='inject'||pc.ph==='wait')&&now-(pc.injT||now)<120)return;
      if(k===1){tx=X(1.2);ty=EGY+(pc.sd||1)*1.6}else if(k>=2){tx=X(6.5);ty=EGY+(k===2?3.5:-3.5)}
      eMove(p,tx,ty,sp,dt)});const gk=E[pc.D][0];eMove(gk,X(.9),EGY+clamp((B.y-EGY)*.25,-1.2,1.2),4,dt)}
  /* le dévieur n'entre dans le cercle qu'une fois la balle relancée (règle) */
  if(pc.dev>=0&&pc.injT){const dv=E[pc.A][pc.dev];if(dv&&!(dv.sin>0))eMove(dv,X(3.8),EGY-2.4*pc.sd,6.5,dt)}
  if(pc.side==='def'&&pc.hitReady&&(pc.ph==='rushing'||pc.ph==='inject')&&now-pc.hitT>380)pcxShootO(M);
  if(pc.side==='def'&&pc.ph==='gk'&&pc.hitReady&&now-pc.hitT>1100)pcxShootO(M);
  /* temps de visée : le premier sortant arrive sur le tireur */
  if(pc.ph==='aim'){const h=E[pc.A][pc.hit],r=E[pc.D][pc.first],d=r?eDist(r,h):99;const el=document.querySelector('#pcxui .pgb i');if(el&&pc.charge){const k=((now-pc.charge)/850)%2;el.style.left=(k<1?k:2-k)*100+'%'}
    const tt=document.querySelector('#pcxui .pcxt');if(tt)tt.textContent=d<4?'⚠️ IL ARRIVE ! TIRE !':'Vite, les défenseurs arrivent !';
    if(d<1.5){pc.late=true;pcxFire(M,true)}else if(now-pc.aimT>4500)pcxFire(M,true)}
  engPaint(M,dt)}
function pcxStopped(M){const pc=M.pcx,E=M.eng,B=E.ball,st=E[pc.A][pc.stp],sS=eStat(M,pc.A,pc.stp);
  if(R()<clamp(.12-(sS.tech-50)/400,.03,.14)){pcxEnd(M);B.own=null;B.x=st.x+(pc.side==='att'?-1.5:1.5);B.y=st.y+(R()-.5)*3;engMinor(M,{t:'Mauvais arrêt ! La balle est libre…'});callout('MAUVAIS ARRÊT !','bad',true);return}
  if(pc.side==='att'&&pc.play==='decal'){const h=E.u[pc.hit];B.fl={x0:B.x,y0:B.y,x1:h.x+.6,y1:h.y,t:0,T:.4,kind:'pcd'};pc.ph='decal';pc.msg='Décalage…';pcxUI(M);return}
  pcxAtHit(M)}
function pcxAtHit(M){const pc=M.pcx;pc.hitT=GPN();if(pc.side==='att'){pc.ph='aim';pc.aimT=GPN();pc.aim=0;pc.charge=null;const E=M.eng;E.ball.x=E.u[pc.hit].x+.6;E.ball.y=E.u[pc.hit].y;pcxUI(M);try{SND.ding&&SND.ding()}catch(e){}}else{pc.hitReady=true;if(pc.ph==='inject'||pc.ph==='rushing')pc.ph='rushing'}}
function pcxFire(M,forced){const pc=M.pcx;if(!pc||pc.ph!=='aim')return;const E=M.eng,B=E.ball,hi=pc.hit,h=E.u[hi],gk=E.o[0],st=eStat(M,'u',hi),gkS=eStat(M,'o',0),now=GPN();
  let q=.35;if(pc.charge){const k=((now-pc.charge)/850)%2,v=k<1?k:2-k,zw=.025*skL('but');q=v>=.74-zw&&v<=.94+zw?1:v*.75}if(forced&&!pc.charge)q=.3;
  const play=pc.play||'frappe',hw=RGW/2,aim=play==='devi'?-(pc.sd||1)*.8:pc.aim||0,gy=EGY+aim*hw*.9;
  const r=E.o[pc.first],rd=r?eDist(r,h):9,press=rd<2.2?.45:rd<4?.8:1;
  let conv=.3*Math.pow(clamp(st.att/Math.max(20,gkS.def),.5,2),1.1)*(.55+.6*q)*press;
  const off=Math.abs(gy-gk.y);conv*=clamp(.75+off/hw*.5,.75,1.35);
  if(play==='decal')conv*=1.12;if(play==='flick')conv*=q>.95?1.35:1.05;if(play==='devi'){const dS=pc.dev>=0?eStat(M,'u',pc.dev):st;conv=clamp(.22+.3*q+(dS.tech-50)/250,.1,.62)}
  if(tfOn(M,'u'))conv*=1.12;conv=clamp(conv,.06,.66);
  const blk=rd<1.6?R()<.65:rd<2.8&&R()<(play==='flick'?.3:.18);const edge=Math.abs(aim);const wide=!blk&&edge>.78&&R()<(edge-.78)*2.5*(1.1-q);
  const goal=!blk&&!wide&&R()<conv,saved=!goal&&!blk&&!wide;const res=goal?'goal':blk?'block':saved?'save':'wide';
  const ex=res==='goal'?EW+.6:res==='save'?gk.x:res==='block'?r.x:EW+.8,ey=res==='goal'?gy:res==='save'?gk.y:res==='block'?r.y:gy+Math.sign(aim||1)*1.1;
  if(res==='goal'&&hi===pilHi(M)&&play!=='devi')M.pcxGoalHero=true;
  pcxEnd(M);B.own=null;B.x=h.x+.6;B.y=h.y;B.fl={x0:B.x,y0:B.y,x1:clamp(ex,-.5,EW+.5),y1:clamp(ey,.5,EH-.5),t:0,T:play==='flick'?.55:.38,kind:'shot',res,from:{s:'u',i:hi},blk:res==='block'?{j:pc.first,t:.8}:null,pcx:play,aimY:gy};
  M.st.u.sh++;pilS(M).shotT=GPN();pilS(M).acts++;tvShot(M,B.fl);L3.dive={key:'o0',t:GPN(),dir:gy>gk.y?1:-1};
  callout(q>.95?'SUPER FRAPPE !':play==='flick'?'FLICK !':play==='devi'?'DÉVIATION !':'FRAPPE !','pass',true);if(q>.95)pilEv(M,'perfect');
  if(play==='devi'&&pc.dev>=0){B.fl.from={s:'u',i:pc.dev}}}
function pcxShootO(M){const pc=M.pcx;if(!pc||pc.shot)return;const E=M.eng,B=E.ball,h=E.o[pc.hit],r=E.u[pc.first],gk=E.u[0],now=GPN();
  if(!pc.hitReady)return;pc.shot=true;
  const rd=r?eDist(r,h):9,aim=(R()*2-1)*.85,gy=EGY+aim*RGW/2*.9,st=eStat(M,'o',pc.hit),gkS=eStat(M,'u',0);
  let conv=.3*Math.pow(clamp(st.att/Math.max(20,gkS.def),.5,2),1.1);const blk=pc.rushed&&pc.rushed!=='early'&&rd<2.2&&R()<.6*(pc.rk||1);
  if(pc.dive!=null){const side=aim>.33?1:aim<-.33?-1:0;conv*=side===pc.dive?.3:1.25}
  if(tfOn(M,'o'))conv*=1.12;conv=clamp(conv,.05,.6);const goal=!blk&&R()<conv,res=goal?'goal':blk?'block':R()<.7?'save':'wide';
  pcxEnd(M);B.own=null;B.x=h.x-.6;B.y=h.y;B.fl={x0:B.x,y0:B.y,x1:res==='goal'?-.6:res==='save'?gk.x:res==='block'?r.x:-.8,y1:res==='save'?gk.y:res==='block'?r.y:gy,t:0,T:.4,kind:'shot',res,from:{s:'o',i:pc.hit},blk:res==='block'?{j:pc.first,t:.8}:null};M.st.o.sh++;tvShot(M,B.fl);
  if(res==='block'){const hi=pilHi(M);if(pc.first===hi){pilGood(M,'BLOQUÉ !');pilEv(M,'tackle')}else callout('BLOQUÉ !','ok',true)}
  else if(res==='save'&&pc.dive!=null)callout('ARRÊT !','ok',true)}
function pcxEnd(M){M.pcx=null;pcxUI(M);const E=M.eng;E.dec=.6}
/* ======================= interface : réticule de tir, flèche de passe en profondeur ======================= */
function gpDraw3D(c,P,t){const L=L3.pil;if(!L)return;
  if(L.shot){const s=L.shot,X=EW,Y=isU8()?.5:.9,Z=s.gc+s.a*s.hw*.9,q=P(X,Y,Z),g=P(X,0,s.gc);if(q){c.save();const r=10+3*Math.sin(t/90);c.strokeStyle='#FFC928';c.lineWidth=3;c.beginPath();c.arc(q[0],q[1],r,0,7);c.stroke();c.beginPath();c.moveTo(q[0]-r-5,q[1]);c.lineTo(q[0]+r+5,q[1]);c.moveTo(q[0],q[1]-r-5);c.lineTo(q[0],q[1]+r+5);c.stroke();c.restore()}}
  if(L.thr){const a=P(L.thr.a.x,.05,L.thr.a.y),b=P(L.thr.b.x,.05,L.thr.b.y);if(a&&b){c.save();c.setLineDash([10,8]);c.lineDashOffset=-t/30;c.strokeStyle='#FFC928';c.lineWidth=4;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.setLineDash([]);const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);c.fillStyle='#FFC928';c.beginPath();c.moveTo(b[0]+Math.cos(ang)*10,b[1]+Math.sin(ang)*10);c.lineTo(b[0]+Math.cos(ang+2.5)*12,b[1]+Math.sin(ang+2.5)*12);c.lineTo(b[0]+Math.cos(ang-2.5)*12,b[1]+Math.sin(ang-2.5)*12);c.closePath();c.fill();
    c.font='900 12px "Baloo 2",sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000';c.strokeText('COURS ICI !',b[0],b[1]-14);c.fillStyle='#fff';c.fillText('COURS ICI !',b[0],b[1]-14);c.restore()}}
  const M=ui.match;if(M&&M.pcx){const pc=M.pcx,E=M.eng;if(pc.side==='att'&&pc.ph==='aim'){const r=E.o[pc.first],h=E.u[pc.hit];if(r&&h){const q=P(r.x,2.2,r.y);if(q){const d=eDist(r,h);c.save();c.font='900 13px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle=d<4?'#ff5a7a':'#FFC928';c.fillText(d<4?'⚠️ IL ARRIVE':'🏃',q[0],q[1]);c.restore()}}}}}

function pcxTap(M,cx,cy){const pc=M.pcx;if(!pc)return false;if(pc.ph==='gk'&&pc.dive==null){const pt=pilToEng(cx,cy);if(pt&&pt.x<12){const rel=(pt.y-EGY)/(RGW/2);pc.dive=rel>.35?1:rel<-.35?-1:0;M.eng.u[0].y=EGY+pc.dive*.6;L3.dive={key:'u0',t:GPN(),dir:pc.dive||1};callout(pc.dive?'PLONGÉE !':'AU CENTRE !','pass',true);pcxUI(M)}}return true}
/* ---------- crochets ---------- */
const _gpGain=engGain;
engGain=function(M,g,how){const r=_gpGain(M,g,how);if(!pilOn(M))return r;const P=pilS(M),hi=pilHi(M),now=GPN();
  if(g.s==='u'&&M.rebT&&now-M.rebT<2600&&g.i===hi){P.reb=now;callout('REPRISE ! TIRE VITE !','ok',true)}
  if(g.s==='u'&&g.i===hi&&P.oneTwoT&&now-P.oneTwoT<3200){P.oneTwoT=0;pilGood(M,'UNE-DEUX RÉUSSI !');momE(M,'u',8)}else if(g.s==='o'&&P.oneTwoT){P.oneTwoT=0}
  const ot=otWindow(M);if(P.otReq&&ot&&g.s==='u'&&g.i===ot.ri&&M.eng.ball.own&&M.eng.ball.own.i===ot.ri)setTimeout(()=>{if(ui.match===M&&pilOn(M))pilOneTwo(M)},120);
  return r};
const _gpShotEnd=engShotEnd;
engShotEnd=function(M,f){const E=M.eng,B=E.ball;
  if(f.res==='save'&&f.from.s==='u'&&pilOn(M)&&!isU8()&&R()<.5){const P=pilS(M);if(f.from.i===pilHi(M))P.shotT=0;momE(M,'o',3);gpRebound(M,f);return}
  if(f.res==='wide'&&f.post&&!M.fast){callout('POTEAU !','bad',true);try{SND.toc&&SND.toc(1)}catch(e){}if(typeof g3Burst==='function'&&G3.pts)g3Burst(f.from.s==='u'?EW:0,1,f.y1,24,'#ffffff',3.5,.5,5)}
  if(f.res==='save')momE(M,f.from.s==='u'?'o':'u',4);
  return _gpShotEnd(M,f)};
const _gpShoot=pilShoot;
pilShoot=function(M,q){const P=pilS(M);if(P.reb&&GPN()-P.reb<2600){P.reb=0;q=Math.max(q,.93);callout('REPRISE !','ok',true)}return _gpShoot(M,q)};
const _gpMarks=pilMarks;
pilMarks=function(M){_gpMarks(M);if(!L3.pil)return;const P=pilS(M),E=M.eng,hi=pilHi(M);
  if(P.charge&&P.charge.aim!=null&&hi>=0){const g=gpGoal(M,E.u[hi].y);L3.pil.shot={gc:g.gc,hw:g.hw,a:P.charge.aim}}else L3.pil.shot=null;
  if(P.thr){const r=E.u[P.thr.ri];L3.pil.thr=r?{a:{x:r.x,y:r.y},b:P.thr.pt}:null}
  else if(FS.on&&FS.passHold&&GPN()-FS.passHold.t>380&&FS.passHold.aim!=null&&pilCarry(M)){const r=E.u[FS.passHold.aim];L3.pil.thr=r?{a:{x:r.x,y:r.y},b:gpLead(M,FS.passHold.aim)}:null}
  else L3.pil.thr=null};
/* nouveautés (une fois) */
function gpNews(M){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return;M.running=false;const el=document.createElement('div');el.className='pilintro';
  el.innerHTML=`<div><b>🆕 Nouveau dans tes matchs !</b><ul>
   <li>🚀 <b>Passe en profondeur</b> : ${FS.on?'reste appuyé sur PASSE':'glisse ton doigt DEPUIS un copain vers l’endroit où il doit courir'}.</li>
   <li>⚡ <b>Une-deux</b> : juste après ta passe, ${FS.on?'appuie sur ICI !':'touche ton joueur ⭐'} : ton copain te la remet dans la course !</li>
   <li>🎯 <b>Tir visé</b> : ${FS.on?'en tirant, pousse le pouce gauche vers le coin choisi':'appuie sur le coin du but que tu vises'}. Loin du gardien = plus de chances !</li>
   <li>🔁 <b>Rebonds</b> : si le gardien repousse, fonce et retire tout de suite !</li>
   <li>🟩🟨 <b>Vraies règles</b> : pied, crosse, obstruction, tacle par derrière = faute. Trop de fautes = carton et ton joueur sort 2 ou 5 minutes !</li>
   <li>⚡ <b>Auto-passe</b> : sur un coup franc pour toi, tu peux repartir tout seul avec la balle.</li>
   <li>🏑 <b>Corners courts</b> : choisis ta combinaison et frappe toi-même ; en défense, sors au bon moment !</li>
   <li>🔥 <b>Temps fort</b> : enchaîne les bonnes actions pour remplir la jauge d’élan : ton équipe joue plus vite pendant 25 secondes !</li></ul><button class="btn go bigbtn">Super, on joue ! ▶</button></div>`;
  el.firstElementChild.insertAdjacentHTML('afterbegin','<button class="pix" aria-label="Fermer">✕</button>');document.body.appendChild(el);const go=()=>{if(!el.isConnected)return;el.remove();M.running=true;loop()};el.querySelectorAll('.bigbtn,.pix').forEach(b=>b.addEventListener('click',go))}
/* coup franc : 5 mètres + auto-passe */
function gpFreeHit(M,a,ai,d,dj,why){const E=M.eng;E.fh={s:a,i:ai,until:GPN()+1800};if(M.fast||!pilOn(M))return;const P=pilS(M),hi=pilHi(M);
  if(d==='u'&&dj===hi){M.fT=M.fT||{};if(!M.fT[why]){M.fT[why]=1;setTimeout(()=>toast(`🟥 Faute (${why}) : ${GPFT[why]}.`),300)}}
  if(a==='u'){E.ball.own={s:'u',i:ai};if(ai===hi){P.gotT=GPN();P.sprintT=GPN()+1200;callout('⚡ COUP FRANC : AUTO-PASSE !','ok',true);if(!S.fhTip){S.fhTip=1;setTimeout(()=>toast('🏑 Au hockey, sur un coup franc tu peux repartir tout seul avec la balle : c’est l’auto-passe ! Les adversaires doivent rester à 5 mètres.'),400)}}}}
