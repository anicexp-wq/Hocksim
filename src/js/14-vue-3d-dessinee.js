/* ---------- match en 3D (vue TV en direct) ---------- */
const L3={on:(()=>{try{return localStorage.getItem('hmj-3d')!=='0'}catch(e){return true}})(),mode:(()=>{try{return localStorage.getItem('hmj-cam')||'auto'}catch(e){return 'auto'}})(),camX:null,tgt:null,roster:null,bl:0,hd:null,last:0,ema:.016,lite:false,shake:0,trail:[],flash:0,dive:null};
const CAMS={auto:['🔄','Caméra auto'],tv:['📺','Caméra TV'],hero:['⭐','Caméra joueur']};
function l3Set(on){L3.on=on;try{localStorage.setItem('hmj-3d',on?'1':'0')}catch(e){}document.querySelectorAll('.cwrap').forEach(w=>{if(w.querySelector('#mpitch,#dpitch'))w.classList.toggle('v3',on)});document.querySelectorAll('[data-act="v3"]').forEach(b=>b.textContent=on?'2D':'3D');document.querySelectorAll('[data-act="cam3"]').forEach(b=>b.hidden=!on);L3.camX=null;L3.tgt=null}
function turfCol(){const n=performance.now();if(!L3.turfT||n-L3.turfT>2000){L3.turf=getComputedStyle(document.documentElement).getPropertyValue('--turf').trim()||'#1D5FAA';L3.turfT=n}return L3.turf}
function live3D(host,t,els,ball,roster,st){
  let cv=host.querySelector('canvas.m3d'); if(!cv){cv=document.createElement('canvas');cv.className='m3d';host.appendChild(cv)}
  if(!L3.hr||L3.hrHost!==host||t-L3.hrT>500){L3.hr=host.getBoundingClientRect();L3.hrHost=host;L3.hrT=t}const r=L3.hr,dpr=Math.min(L3.lite?1.5:2,devicePixelRatio||1),W=Math.max(60,Math.round(r.width)),H=Math.max(60,Math.round(r.height));
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px'}
  const c=cv.getContext('2d'), dt=Math.min(.05,Math.max(.001,(t-(L3.last||t))/1000)); L3.last=t;
  L3.ema=L3.ema*.97+dt*.03; L3.slowT=L3.ema>.046?(L3.slowT||0)+dt:0; if(L3.slowT>4&&!L3.lite&&!navigator.webdriver){L3.lite=true;toast('⚙️ Effets allégés pour garder le jeu fluide')}
  const [bX,bZ]=toW(ball.x,ball.y);L3.bX=bX;const keyOf=m=>m.el.dataset.u!=null?'u'+m.el.dataset.u:m.el.dataset.o!=null?'o'+m.el.dataset.o:'d'+m.el.dataset.d;
  const side=typeof D!=='undefined'&&D&&!D.solo, sm=side?1:.8, por=W<H*.9, near=bX>40||bX<12;
  L3.camX=L3.camX==null?bX:L3.camX+(bX-L3.camX)*.05*sm; const T0=[bX,0,clamp(bZ,side?9:6,side?37:40)]; L3.tgt=L3.tgt?L3.tgt.map((v,i)=>v+(T0[i]-v)*.07*sm):T0;
  const tvC=side?(por?[clamp(L3.camX,5,50),19,-11]:[clamp(L3.camX,5,50),12,-16]):[clamp(L3.tgt[0]-12.5,-9,46),por?9.5:8,clamp(L3.tgt[2]-12,-12,22)];
  const tvV=side?(por?(near?19:23):(near?27:33)):(por?(near?12:14):(near?15:17.5));
  /* caméra joueur ⭐ */
  let hk=null,hasBall=false;
  if(!side){if(typeof D!=='undefined'&&D&&D.solo){const A=D.T[0];if(A.hero){const i=A.lineup.indexOf(A.hero);if(i>=0){hk='d0-'+i;hasBall=!!(D.who&&D.who.s===0&&D.who.id===A.hero)}}}
    else if(ui.match&&S.heroMode&&S.hero){const i=S.lineup.indexOf(S.hero);if(i>=0){hk='u'+i;hasBall=ui.match.who===S.hero}}}
  const hm=hk?els.find(m=>keyOf(m)===hk):null; let hC=null,hT=null,inv=false;
  if(hm){const [hx,hz]=toW(hm.x,hm.y),isGK=/(^u0$|-0$)/.test(hk);let dx=(hasBall?RPL:bX)-hx,dz=(hasBall?RGZ:bZ)-hz,dl=Math.hypot(dx,dz);if(dl<2){dx=1;dz=0;dl=1}dx/=dl;dz/=dl;
    L3.hd=L3.hd?[L3.hd[0]+(dx-L3.hd[0])*.05,L3.hd[1]+(dz-L3.hd[1])*.05]:[dx,dz];const n=Math.hypot(L3.hd[0],L3.hd[1])||1,ux=L3.hd[0]/n,uz=L3.hd[1]/n;
    hC=[hx-ux*6.2-uz*1.3,isGK?3.3:2.8,hz-uz*6.2+ux*1.3];hT=[hx+ux*7,.4,hz+uz*7];
    inv=hasBall||Math.hypot(hx-bX,hz-bZ)<8||!!ui.hm||!!(typeof D!=='undefined'&&D&&D.hm)}
  const pcam=!side&&ui.match&&typeof pilOn==='function'&&(pilOn(ui.match)||(typeof FS!=='undefined'&&FS.on&&ui.match.eng&&!ui.match.done));
  const want=hm&&!pcam&&(L3.mode==='hero'||(L3.mode==='auto'&&inv))?1:0; L3.bl+=(want-L3.bl)*Math.min(1,dt*(want?2.2:1.1)); const bl=hm?L3.bl:0;
  const lp=(a,b)=>a.map((v,i)=>v+(b[i]-v)*bl);let C=hC?lp(tvC,hC):tvC, TT=hC?lp(L3.tgt,hT):L3.tgt, vis=hC?tvV+((por?9:11.5)-tvV)*bl:tvV;
  if(pcam){const pc=pilCam(ui.match,por,dt);if(pc){C=pc.C;TT=pc.T;vis=pc.v}}else L3.pcF=null;
  const M0=ui.match&&!side&&st===ui.match?ui.match:null,GL=!!(M0&&g3Wanted()&&!G3.busy&&g3Init());
  if(M0&&M0.intro&&!FS.on){const ic=tvIntroCam(t,por);C=ic.C;TT=ic.T;vis=ic.v}
  vis*=pcam?1:tvZoomK();if(M0)tvGoalCheck(M0,t);
  const ddx=TT[0]-C[0],ddz=TT[2]-C[2],hd=Math.hypot(ddx,ddz),th=Math.atan2(ddx,ddz),ph=Math.atan2(C[1]-TT[1],hd),dist=Math.hypot(hd,C[1]-TT[1]),f=W*dist/vis;
  const s1=Math.sin(th),c1=Math.cos(th),s2=Math.sin(ph),c2=Math.cos(ph);
  const CAM=(X,Y,Z)=>{const ex=X-C[0],ey=Y-C[1],ez=Z-C[2],cx=ex*c1-ez*s1,cz=ex*s1+ez*c1;return [cx,ey*c2+cz*s2,cz*c2-ey*s2]}, NZ=.45, PR=v=>[W/2+v[0]*f/v[2],H*.5-v[1]*f/v[2]];
  const P=(X,Y,Z)=>{const v=CAM(X,Y,Z);if(v[2]<.4)return null;return [...PR(v),v[2]]};if(!side)L3.inv={C:C.slice(),s1,c1,s2,c2,f,W,H};
  const clipP=vs=>{const o=[];for(let k=0;k<vs.length;k++){const a=vs[k],b=vs[(k+1)%vs.length],ai=a[2]>=NZ,bi=b[2]>=NZ;if(ai)o.push(a);if(ai!==bi){const u=(NZ-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,NZ])}}return o};
  const poly=(pts,fill)=>{const q=clipP(pts.map(p=>CAM(...p)));if(q.length<3)return;c.beginPath();q.forEach((v,k)=>{const r=PR(v);k?c.lineTo(r[0],r[1]):c.moveTo(r[0],r[1])});c.closePath();c.fillStyle=fill;c.fill()};
  const line=(pts,w,col)=>{c.beginPath();for(let k=0;k<pts.length-1;k++){let a=CAM(...pts[k]),b=CAM(...pts[k+1]);if(a[2]<NZ&&b[2]<NZ)continue;if(a[2]<NZ){const u=(NZ-a[2])/(b[2]-a[2]);a=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,NZ]}if(b[2]<NZ){const u=(NZ-b[2])/(a[2]-b[2]);b=[b[0]+(a[0]-b[0])*u,b[1]+(a[1]-b[1])*u,NZ]}const ra=PR(a),rb=PR(b);c.moveTo(ra[0],ra[1]);c.lineTo(rb[0],rb[1])}c.lineWidth=w;c.strokeStyle=col;c.stroke()};
  L3.shake*=.86; const shx=(R()-.5)*L3.shake, shy=(R()-.5)*L3.shake; c.setTransform(dpr,0,0,dpr,shx*dpr,shy*dpr);
  if(GL){g3Canvas(host,cv);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(dpr,0,0,dpr,shx*dpr,shy*dpr);if(ui.match)drawCrowd(c,P,t,f,dt,true)}else{g3Hide();
  const sky=c.createLinearGradient(0,0,0,H*.55);sky.addColorStop(0,'#1a3a66');sky.addColorStop(1,'#0d1b2c');c.fillStyle=sky;c.fillRect(-10,-10,W+20,H+20);
  const blur=bl>.5&&!L3.lite; if(blur)c.filter='blur(2px)';
  poly([[-8,0,RPW+6],[RPL+8,0,RPW+6],[RPL+8,6,RPW+14],[-8,6,RPW+14]],'#22324a');
  if(!side) poly([[RPL+7,0,-6],[RPL+7,0,RPW+6],[RPL+14,6,RPW+6],[RPL+14,6,-6]],'#1d2c42');
  if(!L3.lite&&ui.match)drawCrowd(c,P,t,f,dt);else if(!L3.lite) for(let i=0;i<70;i++){const u=(i*37%70)/70,v=(i*53%13)/13,q=P(-6+u*(RPL+12),.6+v*4.8,RPW+7+v*6.5);if(q){c.fillStyle=`hsl(${i*47%360},45%,${58+(i%3)*8}%)`;c.beginPath();c.arc(q[0],q[1]+Math.sin(t/300+i)*.8,Math.max(1.2,.28*f/q[2]),0,7);c.fill()}}
  if(blur)c.filter='none';
  const turf=turfCol();
  poly([[-10,0,-6],[RPL+10,0,-6],[RPL+10,0,RPW+6],[-10,0,RPW+6]],(ui.match&&ui.match.indoor?'#3d4a5c':'#16457c'));
  for(let k=0;k<10;k++){const x0=RPL*k/10,x1=RPL*(k+1)/10;poly([[x0,0,0],[x1,0,0],[x1,0,RPW],[x0,0,RPW]],k%2?turf:(ui.match&&ui.match.indoor?'#A97B48':'#18528F'))}
  line([[0,0,0],[RPL,0,0],[RPL,0,RPW],[0,0,RPW],[0,0,0]],2.5,'#fff');
  c.setLineDash([7,7]);line([[RPL/2,0,0],[RPL/2,0,RPW]],2,'rgba(255,255,255,.8)');c.setLineDash([]);
  [0,RPL].forEach(X=>{const d=X?-1:1,pts=[];if(!isU8()){for(let a=0;a<=24;a++){const an=-Math.PI/2+Math.PI*a/24;pts.push([X+d*Math.cos(an)*12,0,RGZ+Math.sin(an)*12])}line(pts,2.5,'#fff')}
    (isU8()?[RPW*.25,RPW*.75]:[RGZ]).forEach(zc=>{const gw=isU8()?1:RGW/2,gh=isU8()?1:RGH,z1=zc-gw,z2=zc+gw,bx=X-d*(isU8()?.8:1.2);c.globalAlpha=.5;for(let k=0;k<=6;k++){const z=z1+(z2-z1)*k/6;line([[X,gh,z],[bx,gh*.8,z],[bx,0,z]],1,'#fff')}c.globalAlpha=1;line([[X,0,z1],[X,gh,z1],[X,gh,z2],[X,0,z2]],3.5,'#fff')})});}
  draw3DTraces(c,line,t);
  /* joueurs et balle */
  const items=els.map((m,idx)=>{const key=keyOf(m),[X,Z]=toW(m.x,m.y),q=P(X,0,Z);
    const vx=X-(m._px??X),vz=Z-(m._pz??Z);m._px=X;m._pz=Z;m._vx=(m._vx||0)*.85+vx*.15;m._vz=(m._vz||0)*.85+vz*.15;
    return q?{m,idx,key,X,Z,q}:null}).filter(Boolean).sort((a,b)=>b.q[2]-a.q[2]);
  const bh=st&&st.free?.28:.07, bF=P(bX,bh,bZ), bS=P(bX,0,bZ); let bDone=false;L3.bZw=bZ;const gF=GL?[]:null,figK=pcam?Math.max(1,(L3.figK||1.55)*.85):1,hSp=M0&&S.heroMode&&specReady(M0)&&heroOn();
  if(M0){const rd=specReady(M0);if(L3.wasRd&&!rd&&!(M0.hs>0)){L3.specT=t;const sp=heroSpec();L3.specCol=sp&&sp.col||'#FFC928'}L3.wasRd=rd}
  L3.bS=bF;L3.goalS=(isU8()?[RPW*.25,RPW*.75]:[RGZ]).map(z=>P(RPL,.5,z)).filter(Boolean);L3.hit=items.map(it=>({key:it.key,x:it.q[0],y:it.q[1]-14}));
  if(bF){L3.trail.push([bF[0],bF[1]]);if(L3.trail.length>9)L3.trail.shift()}
  const drawBall=()=>{if(bDone||!bF)return;bDone=true;const rr=Math.max(2.2,.11*f/bF[2]);if(GL){if(L3.flash&&t-L3.flash<170){const k=(t-L3.flash)/170,R2=rr*(3+k*6);c.save();c.globalAlpha=1-k;c.strokeStyle='#fff';c.lineWidth=2;for(let a=0;a<8;a++){const an=a*Math.PI/4;c.beginPath();c.moveTo(bF[0]+Math.cos(an)*R2*.4,bF[1]+Math.sin(an)*R2*.4);c.lineTo(bF[0]+Math.cos(an)*R2,bF[1]+Math.sin(an)*R2);c.stroke()}c.restore()}return}
    const tr=L3.trail,n=tr.length;if(!L3.lite&&n>2&&Math.hypot(tr[n-1][0]-tr[n-3][0],tr[n-1][1]-tr[n-3][1])>10){for(let k=1;k<n;k++){c.strokeStyle=`rgba(255,235,120,${k/n*.55})`;c.lineWidth=rr*1.6*k/n;c.lineCap='round';c.beginPath();c.moveTo(tr[k-1][0],tr[k-1][1]);c.lineTo(tr[k][0],tr[k][1]);c.stroke()}}
    if(bS){const g=c.createRadialGradient(bS[0],bS[1],0,bS[0],bS[1],rr*1.6);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.ellipse(bS[0],bS[1],rr*1.6,rr*.6,0,0,7);c.fill()}
    const bg=c.createRadialGradient(bF[0]-rr*.35,bF[1]-rr*.35,rr*.1,bF[0],bF[1],rr);bg.addColorStop(0,'#FFF8C8');bg.addColorStop(1,'#F5C800');c.fillStyle=bg;c.beginPath();c.arc(bF[0],bF[1],rr,0,7);c.fill();c.lineWidth=1;c.strokeStyle='#fff';c.stroke();
    if(L3.flash&&t-L3.flash<170){const k=(t-L3.flash)/170,R2=rr*(3+k*6);c.save();c.globalAlpha=1-k;c.strokeStyle='#fff';c.lineWidth=2;for(let a=0;a<8;a++){const an=a*Math.PI/4;c.beginPath();c.moveTo(bF[0]+Math.cos(an)*R2*.4,bF[1]+Math.sin(an)*R2*.4);c.lineTo(bF[0]+Math.cos(an)*R2,bF[1]+Math.sin(an)*R2);c.stroke()}c.restore()}};
  const dv=L3.dive&&t-L3.dive.t<950?L3.dive:null;
  items.forEach(it=>{
    if(bF&&!bDone&&bF[2]>it.q[2]) drawBall();
    const R=roster[it.key]; if(!R) return; const top=P(it.X,1.55,it.Z); if(!top) return;
    const hp=(it.q[1]-top[1])*(STYL()?1.2:1)*(pcam?(L3.figK||1.55):1), w=hp/1.3; if(!(hp>3)) return;
    const cl=it.m.el.classList, ring=(it.m.el.style.getPropertyValue('--ring')||(cl.contains('cap')?'#ff3b5c':'')).trim(), mine=it.key[0]==='u'||it.key.startsWith('d0'), isGK=/(^[uo]0$|-0$)/.test(it.key)&&!isU8();
    if(cl.contains('tackle')){if(!it.m._tk){it.m._tk=1;emoSet(it.key,'💪',1400)}}else it.m._tk=0;
    if(GL){const sw0=cl.contains('swing');if(sw0){if(!it.m._fl){it.m._fl=t;L3.flash=t;onoPush(pick(['BAM !','PAF !','SHOOT !']),it.X,it.Z,true);L3.shake=Math.max(L3.shake,it.key===hk?7:3.5)}}else it.m._fl=0;
      if(cl.contains('push')){it.m.aT=it.m.aT||t}else it.m.aT=0;const celG=[...cl].find(x=>x.startsWith('cel-'));if(celG){it.m.cT=it.m.cT||t}else it.m.cT=0;
      const vms=1/Math.max(dt,.008),rg=R.cap?'#ff3b5c':(R.star||cl.contains('sel'))?'#FFC928':(ring&&ring!=='#fff'&&mine)?(ring.includes('hot')?'#F0456F':ring.includes('ball')?'#FFC928':'#ffffff'):null,pu=it.key[0]==='u'?byId(S.lineup[+it.key.slice(1)]):null;
      gF.push({star:!!R.star,key:it.key,o:R.o,X:it.X,Z:it.Z,vx:(it.m._vx||0)*vms,vz:(it.m._vz||0)*vms,mine,gk:isGK,k:figK,act:{swing:sw0?t-it.m._fl:-1,push:cl.contains('push')?t-it.m.aT:-1,tackle:cl.contains('tackle'),sel:cl.contains('sel')},cel:celG?celG.slice(4):null,celE:celG?t-it.m.cT:0,dive:dv&&dv.key===it.key?{dir:dv.dir,k:Math.min(1,(t-dv.t)/260)}:null,ring:rg,aura:R.star&&(hSp||!!uqFx('aura')),auraSoft:R.star&&!hSp&&!!uqFx('aura'),auraCol:hSp&&heroSpec()?heroSpec().col:(R.star?uqFx('aura'):null),tired:!!(pu&&pu.energy<28),near:Math.hypot(it.X-bX,it.Z-bZ)<2});
      it.k=figK;if(R.cap&&hp>12){c.font='800 12px "Baloo 2",sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000';const lb='© '+R.name;c.strokeText(lb,it.q[0],it.q[1]-hp-4);c.fillStyle='#ff6b82';c.fillText(lb,it.q[0],it.q[1]-hp-4)}
      else if((R.star||cl.contains('sel'))&&hp>16&&R.name){c.font='700 11px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle=R.star?'#FFC928':'#fff';c.fillText((R.star?'⭐ ':'')+R.name,it.q[0],it.q[1]-hp-4)}
      return}
    c.fillStyle='rgba(0,0,0,.26)';c.beginPath();c.ellipse(it.q[0],it.q[1],w*.5,w*.16,0,0,7);c.fill();
    if(R.cap){c.beginPath();c.ellipse(it.q[0],it.q[1],w*.66,w*.22,0,0,7);c.lineWidth=3;c.strokeStyle='#ff3b5c';c.stroke()}
    if(R.star||cl.contains('sel')){c.beginPath();c.ellipse(it.q[0],it.q[1],w*.6,w*.2,0,0,7);c.lineWidth=2.5;c.strokeStyle='#FFC928';c.stroke()}
    else if(ring&&ring!=='#fff'&&mine){c.beginPath();c.ellipse(it.q[0],it.q[1],w*.55,w*.18,0,0,7);c.lineWidth=2;c.strokeStyle=ring.includes('hot')?'#F0456F':ring.includes('ball')?'#FFC928':'#fff';c.stroke()}
    const celC=[...cl].find(x=>x.startsWith('cel-'));
    if(celC){it.m.cT=it.m.cT||t;drawCele(c,spr(R.o),it.q[0],it.q[1],w,hp,t-it.m.cT,celC.slice(4),R.o.flip?-1:1,R.o.color);return} else it.m.cT=0;
    /* orientation : direction de course, sinon vers le but adverse (le porteur regarde le but) */
    const sp2=Math.hypot(it.m._vx,it.m._vz); let fx,fz;
    if(sp2>.004&&!isGK){fx=it.m._vx;fz=it.m._vz}else{fx=mine?1:-1;fz=0}
    if(cl.contains('sel')){fx=mine?1:-1;fz=(RGZ-it.Z)*.02}
    let [view,flip]=viewFor(fx,fz,th);{const Fx=Math.sin(th),Fz=Math.cos(th),n=Math.hypot(fx,fz)||1,d=(fx*Fx+fz*Fz)/n,pv=it.m._vw;if(pv==='back'&&d>.3)view='back';else if(pv==='front'&&d<-.3)view='front';else if(pv==='side'&&Math.abs(d)<.65)view='side';if(view==='side'&&pv==='side'&&Math.abs(fx*Math.cos(th)-fz*Math.sin(th))<.15*n)flip=it.m._vf;it.m._vw=view;it.m._vf=flip}
    if(cl.contains('swing')){if(!it.m._fl){it.m._fl=t;L3.flash=t;onoPush(pick(['BAM !','PAF !','SHOOT !']),it.X,it.Z,true);if(!L3.lite)L3.shake=Math.max(L3.shake,it.key===hk?7:3.5);if(it.key===hk&&!L3.lite)L3.shake=8}}else it.m._fl=0;
    let sA=0; if(cl.contains('swing')){sA=t-it.m._fl<200?-65:35} else if(cl.contains('push')){it.m.aT=it.m.aT||t;sA=t-it.m.aT<150?-30:20} else if(cl.contains('tackle')){sA=45} else {it.m.aT=0;if(cl.contains('sel'))sA=[-14,12][Math.floor(t/150)%2]}
    const vms=Math.hypot(it.m._vx||0,it.m._vz||0)/Math.max(dt,.008);it.m._ph=((it.m._ph||it.idx*.13)+vms*dt*.62)%1;const lA=vms>.5?[0,14,24,14,0,-14,-24,-14][Math.floor(it.m._ph*8)%8]:0;
    const mPose=STYL()?{ph:vms>.5?Math.floor(it.m._ph*SHR.PH)%SHR.PH:0,a:vms>.5?1:0,m:sA<-40?'w':sA>25?'k':'c',d:cl.contains('sel')?(Math.floor(t/170)%2?1:-1):0}:null;
    const im0=spr({...R.o,view,flip,pose:mPose||{l:lA,s:sA}}), ok0=im0.complete&&im0.naturalWidth; if(ok0)it.m._li=im0; const im=ok0?im0:(it.m._li||spr({...R.o,view,flip,pose:{}}));
    if(dv&&dv.key===it.key){const k=Math.min(1,(t-dv.t)/260),sd=dv.dir;c.save();c.translate(it.q[0]+sd*w*.9*k,it.q[1]-hp*.2*k);c.rotate(sd*1.25*k);if(im.complete&&im.naturalWidth)c.drawImage(im._c||im,-w/2,-hp,w,hp);c.restore();return}
    const bob=lA?Math.abs(Math.sin(it.m._ph*Math.PI*2))*hp*.025:0, tilt=cl.contains('tackle')?(mine?.32:-.32):cl.contains('swing')&&t-it.m._fl>200?(mine?.1:-.1):0;
    if(im.complete&&im.naturalWidth){if(tilt){c.save();c.translate(it.q[0],it.q[1]);c.rotate(tilt);c.drawImage(im._c||im,-w/2,-hp,w,hp);c.restore()}else c.drawImage(im._c||im,it.q[0]-w/2,it.q[1]-hp-bob,w,hp)}
    if(R.cap&&hp>12){c.font='800 12px "Baloo 2",sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000';const lb='© '+R.name;c.strokeText(lb,it.q[0],it.q[1]-hp-4);c.fillStyle='#ff6b82';c.fillText(lb,it.q[0],it.q[1]-hp-4)}
    else if((R.star||cl.contains('sel'))&&hp>16&&R.name){c.font='700 11px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle=R.star?'#FFC928':'#fff';c.fillText((R.star?'⭐ ':'')+R.name,it.q[0],it.q[1]-hp-4)}
  });
  drawBall();
  if(GL){if(dv&&L3.dvEmo!==dv.t){L3.dvEmo=dv.t;emoSet(dv.key,'😎',1800);const gi=items.find(x=>x.key===dv.key);if(gi)g3Burst(gi.X,1,gi.Z,18,'#ffffff',3,.5,4)}
    const spOn=L3.specT&&t-L3.specT<4500;if(spOn&&Math.random()<.6)g3Burst(bX,.2,bZ,2,L3.specCol,1.2,.6,-1);
    G3.figs&&g3Draw({W,H,dpr,cam:{C,th,ph,f},shx,shy,figs:gF,ball:[bX,st&&st.free?.15:0,bZ],t,dt,trailCol:spOn?L3.specCol:(uqHeroBall(ui.match)?uqTrailCol(t):null)});g3Perf(dt)}
  if(L3.passT&&L3.passT.length){const hq=items.find(i=>i.key===hk);L3.passT.forEach((pt,i)=>{const it=items.find(x=>x.key===pt.key);if(!it)return;const col=riskTxt(pt.risk)[2],w=Math.max(12,(it.q[1]-(P(it.X,1.55,it.Z)||it.q)[1])/1.3);
    if(hq){c.setLineDash([8,6]);c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(hq.q[0],hq.q[1]);c.lineTo(it.q[0],it.q[1]);c.stroke();c.setLineDash([])}
    c.beginPath();c.ellipse(it.q[0],it.q[1],w*.8,w*.28,0,0,7);c.lineWidth=4;c.strokeStyle=col;c.stroke();c.font='900 18px "Baloo 2",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#000';c.strokeText(String(i+1),it.q[0],it.q[1]+22);c.fillStyle=col;c.fillText(String(i+1),it.q[0],it.q[1]+22)})}
  if(!side&&ui.match&&L3.pil&&pilOn(ui.match)){pil3D(c,P,t,items);gpDraw3D(c,P,t);camHeroEdge(c,P,W,H,t,ui.match)}if(!side&&ui.match)tfDraw(c,W,H,t,ui.match);
  if(ui.match)drawCheerFX(c,W,H,dt,t);
  if(STYL()){drawOno(c,P,t);const recent=L3.flash&&t-L3.flash<450;if(recent||(bl>.6&&hasBall&&hm&&hm.mv))speedLines(c,W,H,t,recent?1:.55)}
  c.setTransform(dpr,0,0,dpr,0,0);
  if(M0)emoDraw(c,P,items,t,M0);
  if(!GL&&S.owned&&S.owned.banner){const q=P(RPL/2,3.2,RPW+8);if(q){c.save();c.font=`900 ${Math.max(10,1.6*f/q[2])}px "Arial Black",sans-serif`;c.textAlign='center';c.fillStyle='#fff';c.strokeStyle=S.teams[0].color;c.lineWidth=4;c.strokeText('ALLEZ '+S.teams[0].name.toUpperCase()+' !',q[0],q[1]);c.fillText('ALLEZ '+S.teams[0].name.toUpperCase()+' !',q[0],q[1]);c.restore()}}
  {const ev=eventNow();if(S.snow||ev==='noel'){c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<70;i++){const x=(i*97+t*.02*(1+i%3))%W,y=(i*53+t*.05*(1+i%4))%H;c.beginPath();c.arc(x,y,1.5+(i%3),0,7);c.fill()}}
   if(ev==='hal'&&!L3.lite){c.font='20px sans-serif';for(let i=0;i<8;i++)c.fillText('🎃',(i*131+20)%W,24+(i%2)*14)}
   if(ev==='carn'&&!L3.lite)for(let i=0;i<30;i++){c.fillStyle=`hsl(${i*47%360},90%,60%)`;c.fillRect((i*71+t*.04)%W,(i*37+t*.08)%H,4,7)}}
  if(M0){tvLower(c,W,H,t);tvIntro(c,W,H,t,M0);if(tvSlowK()<1){c.fillStyle='rgba(255,201,40,.95)';c.font='800 13px "Baloo 2",sans-serif';c.textAlign='right';c.fillText('🎬 RALENTI',W-10,FS.on?54:20)}}
  /* balle hors champ : flèche */
  const onScr=bF&&bF[0]>8&&bF[0]<W-8&&bF[1]>8&&bF[1]<H-8;
  if(!onScr){const v=CAM(bX,0,bZ),ang=v[2]>.4?Math.atan2(PR(v)[1]-H/2,PR(v)[0]-W/2):(v[0]>0?.35:Math.PI-.35),ax=W/2+Math.cos(ang)*(W/2-22),ay=H/2+Math.sin(ang)*(H/2-22);
    c.save();c.translate(clamp(ax,20,W-20),clamp(ay,20,H-20));c.rotate(ang);c.fillStyle='rgba(255,201,40,.95)';c.beginPath();c.moveTo(14,0);c.lineTo(-8,-9);c.lineTo(-8,9);c.closePath();c.fill();c.restore()}
  /* radar */
  if(!L3.lite&&(bl>.25||L3.mode==='hero')){const rw=Math.min(110,W*.3),rh=rw*RPW/RPL,rx=8,ry=8,sx=rw/RPL,sz=rh/RPW;
    c.fillStyle='rgba(10,30,60,.72)';c.fillRect(rx-3,ry-3,rw+6,rh+6);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;c.strokeRect(rx,ry,rw,rh);c.beginPath();c.moveTo(rx+rw/2,ry);c.lineTo(rx+rw/2,ry+rh);c.stroke();
    els.forEach(m=>{const k=keyOf(m),Rr=roster[k];if(!Rr)return;const [X,Z]=toW(m.x,m.y);c.fillStyle=Rr.o.color;c.beginPath();c.arc(rx+X*sx,ry+Z*sz,k===hk?4:2.6,0,7);c.fill();if(k===hk){c.strokeStyle='#FFC928';c.lineWidth=1.5;c.stroke()}});
    c.fillStyle='#FFE14D';c.beginPath();c.arc(rx+bX*sx,ry+bZ*sz,2.4,0,7);c.fill()}
  /* ralenti pendant une action ⭐ */
  if(STYL()&&(ui.hm||(typeof D!=='undefined'&&D&&D.hm))&&hm){const Rr=roster[hk];if(Rr)mangaPanel(c,W,H,t,Rr.o,`${Rr.name} : ${(ui.hm||D.hm).type==='def'?'Tu ne passeras pas !':(ui.hm||D.hm).type==='save'?'Je vais l’arrêter !':'C’est mon moment !'}`)}
  if(ui.hm||(typeof D!=='undefined'&&D&&D.hm)){const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(0,10,30,0)');g.addColorStop(1,'rgba(0,10,30,.55)');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,201,40,.9)';c.font='800 13px "Baloo 2",sans-serif';c.textAlign='right';c.fillText('⏱ RALENTI',W-10,20)}
}

