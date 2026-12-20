/* ---------- ralenti « 3D » : perspective caméra TV ---------- */
const SNAP={buf:[],last:0,ev:[]};
function snapReset(){SNAP.buf=[];SNAP.last=0;SNAP.ev=[]}
function evPush(e){e.t=performance.now();SNAP.ev.push(e);if(SNAP.ev.length>16)SNAP.ev.shift()}
function snapPush(t,els,ball){
  if(!ball||t-SNAP.last<80) return; SNAP.last=t;
  SNAP.buf.push({t,b:[ball.x,ball.y],p:els.map(m=>{const d=m.el.dataset;return [d.u!=null?'u'+d.u:d.o!=null?'o'+d.o:'d'+d.d,m.x,m.y]})});
  if(SNAP.buf.length>80) SNAP.buf.shift();
}
function rosterMain(){const M=ui.match,r={};
  slots().forEach(([role],i)=>{const p=byId(S.lineup[i]);r['u'+i]={o:{...figOf(p),gk:role==='G'},star:S.heroMode&&p.id===S.hero,name:first(p)+(S.heroMode&&p.id===S.hero?uqTitle():''),celeb:celebOf(p)}});
  oSlots().forEach((sl,i)=>{r['o'+i]=M.cap&&i===M.capIdx?{o:{color:M.opp.color,num:M.cap.num,gk:false,seed:M.cap.seed,look:M.cap.look,flip:true},cap:true,name:M.cap.name}:{o:{color:M.opp.color,num:i===0?1:M.oppNums[i-1],gk:i===0&&!isU8(),seed:'o'+i+M.opp.name,flip:true}}});return r}
function rosterDuo(){const r={};D.T.forEach((T,s)=>DSL.forEach(([role],i)=>{const p=dById(T,T.lineup[i]);r['d'+s+'-'+i]={o:{color:T.color,num:p.num,gk:role==='G',seed:p.id+p.name,flip:s===1,look:p.look},star:p.id===T.hero,name:first(p),celeb:celebOf(p)}}));return r}
const RPL=55, RPW=45.7, RGZ=RPW/2, RGH=2.14, RGW=3.66;
const toW=(x,y)=>[clamp((x-3.33)/.9333,0,100)*RPL/100, clamp((y-4)/.92,0,100)*RPW/100];
function playReplay(o,done){
  const buf=SNAP.buf.slice(); if(buf.length<8||matchMedia('(prefers-reduced-motion: reduce)').matches){done();return}
  const EV=SNAP.ev.slice(); let gi=-1; for(let i=EV.length-1;i>=0;i--){if(EV[i].goal!=null){gi=i;break}}
  const G=gi>=0?EV[gi]:null; let si=gi, t0, tEnd;
  if(G){for(let j=gi-1;j>=0&&G.t-EV[j].t<5000;j--){si=j;if(/lance l|récupère la balle et|reçoit la balle|arrive au bord|a la balle|efface/.test(EV[j].txt))break}
    t0=Math.max(buf[0].t,EV[si].t-250); tEnd=Math.min(buf[buf.length-1].t,G.t+900)}
  else{tEnd=buf[buf.length-1].t;t0=Math.max(buf[0].t,tEnd-2600)}
  const spSide=clamp((tEnd-t0)/4600,.35,.8);
  const el=document.createElement('div');el.className='replay';
  el.innerHTML=`<div class="rpin"><div class="rphd"><b>🎬 RALENTI</b><span id="rpang"></span><button class="btn sm" id="rpskip">Passer ⏭</button></div><canvas id="rpc"></canvas><p class="rpsub">${esc(o.title||'')}</p></div>`;
  document.body.appendChild(el); SND.whoosh(); SND.say('Revoyons ça au ralenti !');
  const cv=el.querySelector('#rpc'), W=Math.min(innerWidth-16,720), H=Math.round(Math.min(innerHeight*.6,W*.78)), dpr=Math.min(2,devicePixelRatio||1);
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
  const c=cv.getContext('2d'); c.scale(dpr,dpr);
  const gx=o.dir>0?RPL:0;
  const phases=[{name:'📺 Caméra tribune',from:t0,to:tEnd,speed:+spSide.toFixed(2),cam:'side'},{name:'🥅 Derrière le but',from:Math.max(t0,G?G.t-900:tEnd-1300),to:tEnd,speed:.5,cam:'goal'}];
  const SR=o.scorerKey&&o.roster[o.scorerKey]; if(SR) phases.push({name:`🎉 ${SR.name} : ${celebName(SR.celeb)}`,from:tEnd,to:tEnd,speed:0,cam:'cele',dur:2100});
  let pi=0, pStart=null, finished=false, camX=null, ripple=null, lastB=null; const prevPos={};
  const finish=()=>{if(finished)return;finished=true;G3.busy=false;el.remove();done()};const GLr=g3Wanted()&&ui.match&&g3Init();if(GLr)G3.busy=true;let lastNow=0;const rpPrev={};
  el.querySelector('#rpskip').addEventListener('pointerdown',e=>{e.preventDefault();finish()});
  function sample(gt){
    let i=buf.findIndex(s=>s.t>=gt); if(i<=0) i=Math.max(1,i<0?buf.length-1:1);
    const a=buf[i-1],b=buf[i],k=clamp((gt-a.t)/Math.max(1,b.t-a.t),0,1),L=(u,v)=>u+(v-u)*k;
    const pm={};a.p.forEach(([key,x,y])=>pm[key]=[x,y]);const pl=b.p.map(([key,x,y])=>{const q=pm[key]||[x,y];return [key,L(q[0],x),L(q[1],y)]});
    return {b:[L(a.b[0],b.b[0]),L(a.b[1],b.b[1])],p:pl};
  }
  const dirOf=k=>k&&(k[0]==='u'||k.startsWith('d0'))?1:-1;
  const evW=e=>toW(px(e.b[0]),py(e.b[1]));
  function stickAt(key,gt,fb){if(!key)return fb;const q=sample(gt).p.find(x=>x[0]===key);if(!q)return fb;const [X,Z]=toW(q[1],q[2]);return [X+dirOf(key)*.55,Z+.25]}
  const gC=isU8()?((G?evW(G)[1]:RGZ)<RGZ?RPW*.25:RPW*.75):RGZ, gZ=gC+(R()*2-1)*(isU8()?.6:1.25);
  function ballAt(gt){
    if(!G){const s=sample(gt);return [...toW(...s.b),.06]}
    if(gt>=G.t){const p=clamp((gt-G.t)/420,0,1),a=stickAt(G.who,G.t,evW(G)),b=[gx+o.dir*.8,gZ];return [a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p,p<1?.1+Math.sin(p*Math.PI)*.5+p*.25:.3]}
    let i=-1;for(let k=si;k<=gi;k++){if(EV[k].t<=gt)i=k}
    if(i<0){const e=EV[si];return [...stickAt(e.who,gt,evW(e)),.06]}
    const e=EV[i],n=EV[i+1];
    if(!n) return [...stickAt(e.who,gt,evW(e)),.06];
    const u=(gt-e.t)/Math.max(1,n.t-e.t);
    if(n.who&&e.who&&n.who!==e.who){
      if(u<.25) return [...stickAt(e.who,gt,evW(e)),.06];
      if(u<.6){const q=(u-.25)/.35,a=stickAt(e.who,gt,evW(e)),b=stickAt(n.who,gt,evW(n));return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,.06+Math.sin(q*Math.PI)*.15]}
      return [...stickAt(n.who,gt,evW(n)),.06]}
    const k=n.who||e.who; return [...stickAt(k,gt,evW(n)),.06];
  }
  let tgt=null;
  function lookAt(C,T,vis){const dx=T[0]-C[0],dz=T[2]-C[2],hd=Math.hypot(dx,dz),dist=Math.hypot(hd,C[1]-T[1]);return {C,th:Math.atan2(dx,dz),ph:Math.atan2(C[1]-T[1],hd),f:W*dist/vis}}
  function camera(ph,bx,bz,prog,sp){
    if(ph.cam==='cele'&&sp) return lookAt([sp[0]+.001,3.2,-5],[sp[0],.8,sp[1]],5.8);
    const T=[bx,0,clamp(bz,8,38)]; tgt=tgt?tgt.map((v,i)=>v+(T[i]-v)*.1):T;
    if(ph.cam==='side'){camX=camX==null?bx:camX+(bx-camX)*.06;return lookAt([clamp(camX,6,49),13,-15],tgt,34-prog*14)}
    return lookAt([gx+(o.dir>0?7:-7),4.4,RGZ],[tgt[0],.3,tgt[2]],17)
  }
  function mk(cam){const s=Math.sin(cam.th),co=Math.cos(cam.th),sp=Math.sin(cam.ph),cp=Math.cos(cam.ph);
    return (X,Y,Z)=>{const dx=X-cam.C[0],dy=Y-cam.C[1],dz=Z-cam.C[2];const cx=dx*co-dz*s,cz=dx*s+dz*co;const y2=dy*cp+cz*sp,z2=cz*cp-dy*sp;if(z2<.4)return null;return [W/2+cx*cam.f/z2,H*.5-y2*cam.f/z2,z2]}}
  const poly=(P,pts,fill)=>{const q=pts.map(p=>P(...p));if(q.some(v=>!v))return;c.beginPath();q.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fillStyle=fill;c.fill()};
  const line=(P,pts,w,col)=>{c.beginPath();let on=false;pts.forEach(p=>{const v=P(...p);if(!v){on=false;return}on?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]);on=true});c.lineWidth=w;c.strokeStyle=col;c.stroke()};
  function drawGoal(P,X,dir,rip,zc=RGZ){
    const RGH=isU8()?1:2.14, d=-dir*(isU8()?.8:1.2), z1=zc-(isU8()?1:RGW/2), z2=zc+(isU8()?1:RGW/2), bulge=rip?Math.sin(Math.min(1,rip)*Math.PI)*.45:0, bx=X+d-(dir>0?-bulge:bulge)*(dir>0?1:-1);
    c.globalAlpha=.55;for(let k=0;k<=8;k++){const z=z1+(z2-z1)*k/8;line(P,[[X,RGH,z],[bx,RGH*.8,z],[bx,0,z]],1,'#fff')}
    for(let k=1;k<=4;k++){const y=RGH*k/5;line(P,[[bx,y,z1],[bx,y,z2]],1,'#fff')}c.globalAlpha=1;
    line(P,[[X,0,z1],[X,RGH,z1],[X,RGH,z2],[X,0,z2]],4,'#fff');line(P,[[X,0,z1],[X+d,0,z1],[X+d,0,z2],[X,0,z2]],2,'#ddd');
  }
  function frame(now){
    if(finished) return;
    const ph=phases[pi]; if(pStart===null) pStart=now; const gt=ph.from+(now-pStart)*ph.speed, cel=ph.cam==='cele', celE=now-pStart;
    if(cel?celE>ph.dur:gt>ph.to+320){pi++;pStart=null;camX=null;tgt=null;ripple=null;if(pi>=phases.length){finish();return}return requestAnimationFrame(frame)}
    $('#rpang').textContent=ph.name;
    const gtc=Math.min(gt,ph.to), snap=sample(gtc), BA=ballAt(gtc), bX=BA[0], bZ=BA[1], bH=BA[2], ballSp=lastB?Math.hypot(bX-lastB[0],bZ-lastB[1]):0; lastB=[bX,bZ]; const _u=0, prog=clamp((gt-ph.from)/Math.max(1,ph.to-ph.from),0,1);
    let scP=null; if(cel){const q=snap.p.find(x=>x[0]===o.scorerKey);if(q)scP=toW(q[1],q[2])}
    const cam=camera(ph,bX,bZ,prog,scP), P=mk(cam);
    const inGoal=(o.dir>0?bX>=RPL:bX<=0)&&Math.abs(bZ-gC)<(isU8()?1:RGW/2)+.4, h=bH;
    if(inGoal&&ripple==null){ripple=now;if(GLr){const gg=G3.goals.find(G=>G.X===gx&&Math.abs(G.zc-gC)<.5);if(gg){gg.rip=now;g3Burst(gx,.6,gC,40,'#ffffff',4.5,.7,6)}}} const rip=ripple!=null?(now-ripple)/600:0;
    let celeD=null;
    if(GLr){const dtr=lastNow?Math.min(.05,(now-lastNow)/1000*Math.max(.25,ph.speed||1)):.016;lastNow=now;const figs=[];
      snap.p.forEach(([key,x,y])=>{const R=o.roster[key];if(!R)return;const [X,Z]=toW(x,y),pv=rpPrev[key];rpPrev[key]=[X,Z];const k=1/Math.max(.008,dtr);let vx=pv?(X-pv[0])*k:0,vz=pv?(Z-pv[1])*k:0;if(Math.hypot(vx,vz)>12){vx=0;vz=0}
        const mine=key[0]==='u'||key.startsWith('d0'),isGK=/(^[uo]0$|-0$)/.test(key)&&!isU8();let swing=-1,dive=null,cl=null;
        if(G&&key===G.who&&gtc>G.t-300&&gtc<G.t+500)swing=(gtc-(G.t-300))*.7;
        if(G&&key===o.gkKey&&gtc>G.t+80&&!cel)dive={dir:(gZ>RGZ?1:-1)*(o.dir>0?1:-1),k:Math.min(1,(gtc-G.t-80)/260)};
        if(cel&&key===o.scorerKey)cl=R.celeb||'saut';
        figs.push({key,o:R.o,X,Z,vx,vz,mine,gk:isGK,act:{swing,push:-1},cel:cl,celE:cl?celE:0,dive,ring:R.star?'#FFC928':null,near:Math.hypot(X-bX,Z-bZ)<2})});
      g3Draw({W,H,dpr,cam,figs,ball:[bX,Math.max(0,bH-.06),bZ],t:now,dt:dtr});c.drawImage(G3.r.domElement,0,0,W,H);
      snap.p.forEach(([key,x,y])=>{const R=o.roster[key];if(!R||!R.star)return;const [X,Z]=toW(x,y),q=P(X,2.0,Z);if(q){c.font='700 12px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle='#FFC928';c.fillText('⭐ '+R.name,q[0],q[1])}})
    }else{
    c.fillStyle='#0d1b2c';c.fillRect(0,0,W,H);
    const sky=c.createLinearGradient(0,0,0,H*.5);sky.addColorStop(0,'#1a3a66');sky.addColorStop(1,'#0d1b2c');c.fillStyle=sky;c.fillRect(0,0,W,H);
    const turf=turfCol();
    poly(P,[[-14,0,-10],[RPL+14,0,-10],[RPL+14,0,RPW+10],[-14,0,RPW+10]],'#16457c');
    for(let k=0;k<10;k++){const x0=RPL*k/10,x1=RPL*(k+1)/10;poly(P,[[x0,0,0],[x1,0,0],[x1,0,RPW],[x0,0,RPW]],k%2?turf:'#18528F')}
    line(P,[[0,0,0],[RPL,0,0],[RPL,0,RPW],[0,0,RPW],[0,0,0]],3,'#fff');
    c.setLineDash([8,8]);line(P,[[RPL/2,0,0],[RPL/2,0,RPW]],2,'rgba(255,255,255,.8)');c.setLineDash([]);
    if(!isU8())[0,RPL].forEach(X=>{const dir=X?-1:1,pts=[];for(let a=0;a<=24;a++){const an=-Math.PI/2+Math.PI*a/24;pts.push([X+dir*Math.cos(an)*12,0,RGZ+Math.sin(an)*12])}line(P,pts,3,'#fff')});
    // balle : hauteur et filet
    (isU8()?[RPW*.25,RPW*.75]:[RGZ]).forEach(zc=>{drawGoal(P,RPL,-1,gx===RPL&&zc===gC?rip:0,zc);drawGoal(P,0,1,gx===0&&zc===gC?rip:0,zc)});
    // joueurs (du plus loin au plus proche)
    const items=snap.p.map(([key,x,y])=>{const [X,Z]=toW(x,y),f=P(X,0,Z);return f?{key,X,Z,f}:null}).filter(Boolean).sort((a,b)=>b.f[2]-a.f[2]);
    const ballF=P(bX,h,bZ), ballS=P(bX,0,bZ);
    let ballDrawn=false;
    const drawBall=()=>{if(!ballF||ballDrawn)return;ballDrawn=true;const r=Math.max(2.5,.11*cam.f/ballF[2]);if(ballS){c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(ballS[0],ballS[1],r*1.3,r*.5,0,0,7);c.fill()}
      c.fillStyle='#FFE14D';c.beginPath();c.arc(ballF[0],ballF[1],r,0,7);c.fill();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke()};
    items.forEach(it=>{
      if(ballF&&!ballDrawn&&ballF[2]>it.f[2]) drawBall();
      const R=o.roster[it.key]; if(!R) return; const top=P(it.X,1.55,it.Z); if(!top) return;
      const hpx=it.f[1]-top[1], w=hpx/1.3; if(!(hpx>3)) return;
      c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(it.f[0],it.f[1],w*.45,w*.14,0,0,7);c.fill();
      if(R.star){c.beginPath();c.ellipse(it.f[0],it.f[1],w*.6,w*.2,0,0,7);c.lineWidth=3;c.strokeStyle='#FFC928';c.stroke()}
      const pv=prevPos[it.key], spd=pv?Math.hypot(it.X-pv[0],it.Z-pv[1]):0; prevPos[it.key]=[it.X,it.Z];
      const near=Math.hypot(it.X-bX,it.Z-bZ)<1.6, legA=spd>.004?[0,14,24,14,0,-14,-24,-14][Math.floor(now/70+it.key.length)%8]:0;
      let stA=near?[-12,10][Math.floor(now/160)%2]:0; if(G&&it.key===G.who&&gtc>G.t-300&&gtc<G.t+220) stA=gtc<G.t?-65:35;
      if(G&&it.key===o.gkKey&&gtc>G.t+80&&!cel){const im=spr({...R.o,pose:{l:20}}),k=Math.min(1,(gtc-G.t-80)/260),dd=gZ>RGZ?-1:1,f2=P(it.X,0,it.Z+dd*1.1*k);
        if(f2&&im.complete&&im.naturalWidth){c.save();c.translate(f2[0],f2[1]-hpx*.25*k);c.rotate(dd*1.25*k*(o.dir>0?1:-1));c.drawImage(im._c||im,-w/2,-hpx*(1-.25*k),w,hpx);c.restore()}return}
      if(cel&&it.key===o.scorerKey){celeD=[spr(R.o),it.f[0],it.f[1],w,hpx,R.celeb,R.o.color];return}
      const mine=it.key[0]==='u'||it.key.startsWith('d0'); let fx=pv?it.X-pv[0]:0,fz=pv?it.Z-pv[1]:0; if(Math.hypot(fx,fz)<.004){fx=mine?1:-1;fz=0}
      const [vw,vf]=viewFor(fx,fz,cam.th);
      const im=spr({...R.o,view:vw,flip:vf,pose:STYL()?{ph:legA?[0,1,2,3,4,5,0,3][Math.floor(now/70+it.key.length)%8]:0,a:legA?1:0,m:stA<-40?'w':stA>25?'k':'c',d:0}:{l:cel?0:legA,s:cel?0:stA}}); if(im.complete&&im.naturalWidth) c.drawImage(im._c||im,it.f[0]-w/2,it.f[1]-hpx,w,hpx);
      if(R.star&&hpx>18){c.font='700 12px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle='#FFC928';c.fillText('⭐ '+R.name,it.f[0],it.f[1]-hpx-4)}
    });
    drawBall();}
    if(celeD){const [im,fx,fy,w,hp,ty,col]=celeD;drawCele(c,im,fx,fy,w,hp,celE,ty,o.dir,col)}
    if(rip>0){c.globalAlpha=Math.min(1,rip*2);c.font=`800 ${Math.round(W*.13)}px "Baloo 2",sans-serif`;c.textAlign='center';c.fillStyle='#FFC928';c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=6;c.strokeText('BUT !',W/2,H*.3);c.fillText('BUT !',W/2,H*.3);c.globalAlpha=1}
    c.fillStyle='rgba(255,255,255,.85)';c.font='700 12px "Baloo 2",sans-serif';c.textAlign='left';c.fillText(cel?'🎉 CÉLÉBRATION':'▶ RALENTI ×'+ph.speed,10,H-10);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------- sons : bruitages synthétisés, ambiance de foule et commentateur ---------- */
const SND=(()=>{
  let cfg={lv:2,voice:true}; try{Object.assign(cfg,JSON.parse(localStorage.getItem('hmj-snd')||'{}'))}catch(e){}
  let ctx=null, master=null, fx=null, crowdG=null, crowdOn=false, noiseBuf=null, frVoice=null;
  const saveCfg=()=>{try{localStorage.setItem('hmj-snd',JSON.stringify(cfg))}catch(e){}};
  function unlock(){
    try{
      if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination);
        fx=ctx.createGain();fx.gain.value=.8;fx.connect(master);crowdG=ctx.createGain();crowdG.gain.value=0;crowdG.connect(master);
        noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
        startCrowd()}
      if(ctx.state==='suspended')ctx.resume();
      if(window.speechSynthesis&&!frVoice){const pick=()=>{const v=speechSynthesis.getVoices();frVoice=v.find(x=>/^fr(-|_)?(BE|FR)?/i.test(x.lang)&&/google|amelie|thomas|audrey|marie/i.test(x.name))||v.find(x=>/^fr/i.test(x.lang))||null};pick();speechSynthesis.onvoiceschanged=pick}
    }catch(e){}
  }
  const on=()=>ctx&&cfg.lv>0, T=()=>ctx.currentTime;
  function env(g,t,a,peak,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
  function tone(f,t,dur,type='sine',vol=.3,f2){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);env(g,t,.01,vol,dur);o.connect(g);g.connect(fx);o.start(t);o.stop(t+dur+.05)}
  function noise(t,dur,vol,type='bandpass',f1=1000,f2,q=1){const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;s.loop=true;fl.type=type;fl.frequency.setValueAtTime(f1,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;env(g,t,Math.min(.05,dur/3),vol,dur);s.connect(fl);fl.connect(g);g.connect(fx);s.start(t,Math.random());s.stop(t+dur+.1)}
  function startCrowd(){
    const n=ctx.sampleRate*4, buf=ctx.createBuffer(1,n,ctx.sampleRate), d=buf.getChannelData(0); let last=0;
    for(let i=0;i<n;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.2}
    const fade=Math.floor(ctx.sampleRate*.25); for(let i=0;i<fade;i++){const k=i/fade;d[n-fade+i]=d[n-fade+i]*(1-k)+d[i]*k}
    const s=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),am=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();
    s.buffer=buf;s.loop=true;s.loopStart=0;s.loopEnd=(n-fade)/ctx.sampleRate;hp.type='highpass';hp.frequency.value=140;lp.type='lowpass';lp.frequency.value=1000;
    am.gain.value=.85;lfo.frequency.value=.18;lg.gain.value=.15;lfo.connect(lg);lg.connect(am.gain);
    s.connect(hp);hp.connect(lp);lp.connect(am);am.connect(crowdG);s.start();lfo.start()}
  const api={
    cfg,unlock,
    level(){return cfg.lv},
    setLevel(l){cfg.lv=l;saveCfg();if(l===0&&window.speechSynthesis)speechSynthesis.cancel();api.crowd(crowdOn)},
    setVoice(v){cfg.voice=v;saveCfg();if(!v&&window.speechSynthesis)speechSynthesis.cancel()},
    crowd(onoff,level=.5){crowdOn=onoff;if(!ctx)return;const v=onoff&&cfg.lv>=2?.05+.1*level:0;if(Math.abs((api._cv??-1)-v)<.005)return;api._cv=v;crowdG.gain.setTargetAtTime(v,T(),.5)},
    roar(amount=1){if(!ctx||cfg.lv<2)return;const t=T();crowdG.gain.cancelScheduledValues(t);crowdG.gain.setValueAtTime(crowdG.gain.value,t);crowdG.gain.setTargetAtTime(.42*amount,t,.1);crowdG.gain.setTargetAtTime(crowdOn?.09:0,t+1.6,.6);api._cv=-1},
    whistle(n=1,long=false){if(!on())return;let t=T();for(let i=0;i<n;i++){const d=long?.8:n>1?.28:.35;const o=ctx.createOscillator(),lfo=ctx.createOscillator(),lg=ctx.createGain(),g=ctx.createGain();o.type='sine';o.frequency.value=2750;lfo.frequency.value=38;lg.gain.value=170;lfo.connect(lg);lg.connect(o.frequency);env(g,t,.015,.22,d);o.connect(g);g.connect(fx);o.start(t);lfo.start(t);o.stop(t+d+.05);lfo.stop(t+d+.05);noise(t,d,.05,'highpass',3000);t+=d+.12}},
    toc(v=.5){if(!on())return;const t=T();noise(t,.05,.25*v,'bandpass',2200,null,3);tone(950,t,.06,'triangle',.12*v)},
    hit(){if(!on())return;const t=T();noise(t,.09,.45,'bandpass',1800,null,2);tone(160,t,.15,'sine',.4,70)},
    clang(){if(!on())return;const t=T();tone(1180,t,.7,'triangle',.25);tone(1870,t,.5,'sine',.15);tone(640,t,.4,'sine',.12)},
    ooh(){if(!on())return;const t=T();noise(t,1,.18,'bandpass',950,380,4);api.roar(.5)},
    net(){if(!on())return;noise(T(),.35,.25,'bandpass',600,250,1)},
    horn(){if(!on())return;const t=T();[233,277,349].forEach(f=>{tone(f,t,1.3,'sawtooth',.07);tone(f*1.01,t,1.3,'sawtooth',.05)})},
    goal(){if(!on())return;api.net();api.horn();api.roar(1.2);const t=T();noise(t+.05,1.8,.22,'bandpass',900,1600,.8)},
    oppGoal(){if(!on())return;api.ooh()},
    card(){if(!on())return;const t=T();tone(150,t,.35,'square',.08)},
    whoosh(){if(!on())return;noise(T(),.8,.3,'bandpass',300,3200,2)},
    pops(n=7){if(!on())return;const t=T();for(let i=0;i<n;i++){const s=t+.15+i*.2+Math.random()*.1;noise(s,.12,.35,'lowpass',1400,200,1);noise(s+.1,.35,.08,'highpass',5000)}},
    bip(){if(!on())return;tone(880,T(),.05,'sine',.12)},
    ding(){if(!on())return;const t=T();tone(1320,t,.25,'triangle',.18);tone(1760,t+.08,.3,'triangle',.14)},
    ok(){if(!on())return;const t=T();[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.07,.2,'triangle',.18))},
    ko(){if(!on())return;const t=T();tone(330,t,.18,'square',.08);tone(247,t+.18,.3,'square',.08)},
    fanfare(big=false){if(!on())return;const t=T(),N=big?[[392,.15],[523,.15],[659,.15],[784,.3],[659,.15],[784,.6]]:[[523,.12],[659,.12],[784,.35]];let s=t;N.forEach(([f,d])=>{tone(f,s,d+.05,'sawtooth',.07);tone(f*2,s,d+.05,'triangle',.08);s+=d});if(big)api.roar(1)},
    click(){if(!on())return;tone(1500,T(),.02,'sine',.05)},
    playVoice(url){if(cfg.lv===0||!url)return;try{const a=new Audio(url);a.volume=1;a.play().catch(()=>{})}catch(e){}},
    chant(force){
      if(!ctx||cfg.lv===0) return; const url=S&&S.chant;
      const claps=(t0,n)=>{for(let r=0;r<n;r++){[0,.28,.56,.7,.84].forEach(d=>{const t=t0+r*1.2+d;for(let k=0;k<6;k++)noise(t+Math.random()*.03,.06,.1,'bandpass',1200+Math.random()*900,null,1.5)})}};
      if(!url){claps(T()+.05,2);api.roar(.5);return}
      const go=buf=>{const t=T()+.05;[[0,0,.55],[.05,-35,.4],[.11,45,.38],[.17,-70,.3]].forEach(([dl,dt,g])=>{const s=ctx.createBufferSource(),gn=ctx.createGain(),lp=ctx.createBiquadFilter();s.buffer=buf;s.detune.value=dt;lp.type='lowpass';lp.frequency.value=3200;gn.gain.value=g;s.connect(lp);lp.connect(gn);gn.connect(fx);s.start(t+dl)});claps(t,Math.ceil(buf.duration/1.2));api.roar(.6)};
      if(api._cbuf&&api._curl===url){go(api._cbuf);return}
      fetch(url).then(r=>r.arrayBuffer()).then(ab=>ctx.decodeAudioData(ab)).then(b=>{api._cbuf=b;api._curl=url;go(b)}).catch(()=>claps(T()+.05,2));
    },
    say(txt,prio=false){
      if(!cfg.voice||cfg.lv===0||!window.speechSynthesis) return;
      try{if(prio)speechSynthesis.cancel();else if(speechSynthesis.speaking||speechSynthesis.pending)return;
        const V=(typeof VOICES!=='undefined'&&S&&VOICES[S.voice||'normal'])||null;const u=new SpeechSynthesisUtterance(V?V[3](txt):txt);u.lang='fr-FR';if(frVoice)u.voice=frVoice;u.rate=V?V[1]:1.08;u.pitch=V?V[2]:1.1;u.volume=1;speechSynthesis.speak(u)}catch(e){}
    }
  };
  document.addEventListener('pointerdown',unlock,{capture:true});
  document.addEventListener('keydown',unlock,{capture:true});
  return api;
})();
/* sons selon les événements du match */
function sndFrame(f,ourAtt){
  const t=f.t||'';
  if(f.goal!=null) return;
  if(f.half){SND.whistle(2);SND.say('Mi-temps !');return}
  if(f.end){SND.whistle(3);return}
  if(f.c==='card'){SND.whistle(1);SND.card();SND.say(/jaune/.test(t)?'Carton jaune !':'Carton vert !');return}
  if(f.c==='foul'){if(/stroke/.test(t)){SND.whistle(1,true);SND.say('Penalty stroke !',true)}else{SND.whistle(1);const m=t.match(/[Cc]orner court pour ([^!.]+)/);if(m){SND.say('Corner court pour '+m[1].trim()+' !');if(S&&m[1].trim()===S.teams[0].name)setTimeout(()=>chantNow(false),900)}}return}
  if(/Long corner/.test(t)){SND.whistle(1);return}
  if(/poteau/.test(t)){SND.clang();return}
  if(/[Aa]rrêt|arrête|repouss|bloque|dégage|au-dessus|à côté|Juste à côté/.test(t)){SND.hit();setTimeout(()=>SND.ooh(),150);if(/Superbe|spectaculaire|incroyable|plongeon/i.test(t))SND.say('Quel arrêt !');return}
  if(/tire|frappe|arme son tir|Tir /.test(t)){SND.hit();return}
  if(f.who&&f.b) SND.toc(.5);
}
function sndPanel(){
  const c=SND.cfg, lv=[['🔇','Muet'],['🔈','Effets'],['🔊','Effets + foule']];
  let p=$('#sndPop'); if(p){p.remove();return}
  p=document.createElement('div');p.id='sndPop';p.className='sndpop';
  p.innerHTML=`<b>Son</b><div class="seg">${lv.map(([i,l],k)=>`<button data-act="sndlv" data-v="${k}" aria-pressed="${c.lv===k}">${i} ${l}</button>`).join('')}</div>
   <div class="seg" style="margin-top:6px"><button data-act="sndvoice" aria-pressed="${c.voice}">🎙️ Commentateur ${c.voice?'activé':'coupé'}</button></div>
   <button class="btn sm" data-act="sndclose" style="margin-top:8px">Fermer</button>`;
  document.body.appendChild(p);
}
const sndIcon=()=>['🔇','🔈','🔊'][SND.cfg.lv];
const sndBtnHTML=()=>`<button class="sndb" data-act="snd" aria-label="Réglages du son">${sndIcon()}</button>`;
function sndRefresh(){document.querySelectorAll('.sndb').forEach(b=>b.textContent=sndIcon());const p=$('#sndPop');if(p){p.remove();sndPanel()}}

/* ---------- célébrations de but ---------- */
const CELEBS=[['saut','🙌 Saut'],['glisse','🛷 Glissade'],['avion','✈️ Avion'],['danse','💃 Danse'],['salto','🤸 Salto'],['coeur','❤️ Cœur'],['poing','✊ Poing levé'],['toupie','🌀 Toupie']];
const celebOf=p=>(p.look&&p.look.celeb)||CELEBS[hsh(p.id+p.name)%CELEBS.length][0];
const celebName=k=>(CELEBS.find(c=>c[0]===k)||CELEBS[0])[1];
function tokCele(el,type){if(!el)return;el.classList.add('cel-'+type);setTimeout(()=>el.classList.remove('cel-'+type),2400)}
/* dessin de la célébration dans le ralenti (canvas) */
function drawCele(c,im,fx,fy,w,h,e,type,dir,col){
  let dx=0,dy=0,r=0,sx=1,sy=1; const T=e/1000;
  if(type==='saut'){dy=-Math.abs(Math.sin(T*Math.PI*2.2))*h*.55}
  else if(type==='salto'){const f=(T%1);dy=-Math.sin(f*Math.PI)*h*.7;r=f*Math.PI*2*dir}
  else if(type==='danse'){dx=Math.sin(T*9)*w*.35;r=Math.sin(T*9)*.25;dy=-Math.abs(Math.sin(T*9))*h*.08}
  else if(type==='glisse'){const k=Math.min(1,T/1.1);dx=dir*k*w*2.2;sy=.8;r=-dir*.28;dy=h*.05}
  else if(type==='avion'){r=Math.sin(T*3.2)*.38;dx=Math.sin(T*1.6)*w*.9;dy=-Math.abs(Math.cos(T*3.2))*h*.05}
  else if(type==='coeur'){r=Math.sin(T*4)*.1}
  else if(type==='poing'){dy=-Math.abs(Math.sin(T*Math.PI*1.6))*h*.25}
  else if(type==='toupie'){sx=Math.cos(T*14)}
  c.save();c.translate(fx+dx,fy+dy);c.rotate(r);c.scale(sx,sy);
  if(type==='avion'){c.fillStyle=col;c.fillRect(-w*1.05,-h*.62,w*2.1,h*.07)}
  if(type==='poing'){c.strokeStyle=col;c.lineWidth=w*.14;c.lineCap='round';c.beginPath();c.moveTo(w*.15,-h*.58);c.lineTo(w*.32,-h*1.02);c.stroke();c.fillStyle='#F3CDAE';c.beginPath();c.arc(w*.33,-h*1.05,w*.11,0,7);c.fill()}
  if(im.complete&&im.naturalWidth)c.drawImage(im._c||im,-w/2,-h,w,h);c.restore();
  c.textAlign='center';
  if(type==='danse'){c.font=`${Math.round(h*.3)}px sans-serif`;c.fillText('♪',fx+dx+w*.8,fy-h*1.1+Math.sin(T*6)*8);c.fillText('♫',fx+dx-w*.8,fy-h*1.2+Math.cos(T*6)*8)}
  if(type==='coeur'){c.font=`${Math.round(h*.35)}px sans-serif`;for(let i=0;i<3;i++){const p=((T*.8+i/3)%1);c.globalAlpha=1-p;c.fillText('❤️',fx+Math.sin(i*2+T*3)*w*.5,fy-h*1.1-p*h*.9)}c.globalAlpha=1}
  if(type==='glisse'&&T<1.2){c.fillStyle='rgba(220,230,240,.6)';for(let i=0;i<5;i++){c.beginPath();c.arc(fx+dx-dir*w*(.6+i*.35),fy-3-Math.random()*6,3+Math.random()*4,0,7);c.fill()}}
  if(type==='saut'||type==='salto'){const cols=['#FFC928','#F0456F','#6FD3FF','#1E9E68'];for(let i=0;i<14;i++){const a=i*2.3+T*2,rr=w*(1+((T*1.5+i*.13)%1)*1.8);c.fillStyle=cols[i%4];c.fillRect(fx+Math.cos(a)*rr,fy-h*.7+Math.sin(a)*rr*.6+T*20,4,7)}}
}

