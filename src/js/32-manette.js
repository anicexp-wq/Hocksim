/* ======================= MODE MANETTE PLEIN ÉCRAN : pouce gauche = courir, pouce droit = actions ======================= */
const FS={on:false,joy:null,J:null,jT:0,keys:{},raf:0,swipe:null,mainDown:false,lastLab:''};
const fsAvail=()=>!!(ui.match&&S.pilot!==false&&S.engine!=='classic'&&!ui.match.fast);
const fsCoarse=()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}};
const fsLand=()=>innerWidth>innerHeight;
function fsEnter(real){if(!fsAvail())return;if(!FS.on){FS.on=true;document.body.classList.add('fsm');fsBuild();L3.camX=null;L3.pcF=null;cancelAnimationFrame(FS.raf);FS.raf=requestAnimationFrame(fsTick);if(!S.fsTuto&&!navigator.webdriver)fsTuto()}
  if(real){try{const de=document.documentElement,rq=de.requestFullscreen||de.webkitRequestFullscreen;if(rq&&!document.fullscreenElement){const p=rq.call(de,{navigationUI:'hide'});if(p&&p.then)p.then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}}catch(e){}}}
function fsExit(manual){if(manual)FS.off=true;if(!FS.on)return;FS.on=false;document.body.classList.remove('fsm');const u=$('#fsui');if(u)u.remove();cancelAnimationFrame(FS.raf);fsJoyEnd();
  const M=ui.match;if(M&&M.pil){M.pil.sprintHold=false;M.pil.joyMag=null;M.pil.aimKey=null}try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})}catch(e){}L3.camX=null}
function fsBuild(){let u=$('#fsui');if(u)u.remove();u=document.createElement('div');u.id='fsui';
  u.innerHTML=`<div class="fstop"><button class="fsb" data-fs="exit" aria-label="Quitter le mode manette">☰</button><button class="fsb" data-fs="full" aria-label="Plein écran">⛶</button><button class="fsb" data-fs="zoom" id="fszoom" aria-label="Zoom">🔭</button><button class="fsb" data-fs="spd" id="fsspd" aria-label="Vitesse du jeu">🐢</button>${SR?`<button class="fsb vcb" data-fs="vc" aria-label="Commandes vocales">${S.voiceCtl?'🎙️':'🔇'}</button>`:''}<span class="fssc" id="fssc">0 - 0</span><span class="fsclk" id="fsclk">0’</span><span class="fsmom" id="fsmom" title="Élan"><i></i></span><span class="fssp" id="fssp"></span></div>
   <div class="fsjoy" id="fsjoy"><div class="fsjb" id="fsjb"><i id="fsjk"></i></div><small>👈 Pouce gauche : cours</small></div>
   <div class="fsact" id="fsact"><small class="fsswh" id="fsswh">⚔️ Appuie sur DRIBBLE et glisse : vers le but = pousse et file · côté = feinte · arrière = protège</small>
     <button class="fsbt spec" data-a="spec" hidden></button>
     <button class="fsbt b4" data-a="drib">⚔️<br>DRIBBLE<small>glisse-moi</small></button>
     <button class="fsbt b2" data-a="pass">PASSE</button>
     <button class="fsbt b3" data-a="sprint">💨<br>SPRINT</button>
     <button class="fsbt b1" data-a="main">TIR</button></div>`;
  document.body.appendChild(u);
  u.querySelector('.fstop').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-fs]');if(!b)return;e.preventDefault();const k=b.dataset.fs;if(k==='vc'){vcToggle();return}if(k==='exit')fsExit(true);else if(k==='zoom'){S.fsZoom=((S.fsZoom??1)+1)%3;save();L3.cam2=null;fsTopLab();callout(['🔍 CAMÉRA PROCHE','🎯 CAMÉRA AUTO','🔭 CAMÉRA LARGE'][S.fsZoom],'pass',true)}
    else if(k==='spd'){const L=[.55,.7,.85,1],i=L.indexOf(S.fsSpd??.7);S.fsSpd=L[(i+1)%L.length];save();fsTopLab();callout({.55:'🐌 TRÈS LENT',.7:'🐢 LENT',.85:'🙂 NORMAL',1:'🐇 RAPIDE'}[S.fsSpd],'pass',true)}else fsEnter(true)});fsTopLab();
  const jz=u.querySelector('#fsjoy');jz.addEventListener('pointerdown',fsJoyStart);
  const az=u.querySelector('#fsact');az.addEventListener('pointerdown',fsActDown);
  u.addEventListener('contextmenu',e=>e.preventDefault())}
function fsTopLab(){const z=$('#fszoom'),v=$('#fsspd');if(z)z.textContent=['🔍','🎯','🔭'][S.fsZoom??1];if(v)v.textContent={.55:'🐌',.7:'🐢',.85:'🙂',1:'🐇'}[S.fsSpd??.7]||'🐢'}
function fsTuto(){const u=$('#fsui');if(!u)return;const M=ui.match;if(M)M.running=false;const t=document.createElement('div');t.className='fstuto';
  t.innerHTML=`<div><b>🎮 Mode manette !</b><p>👈 <b>Pouce gauche</b> : pose-le n’importe où à gauche et glisse pour faire courir ⭐.</p><p>👉 <b>Pouce droit</b> : <b>PASSE</b>, <b>TIR</b> (reste appuyé, lâche dans le vert), <b>SPRINT</b> (reste appuyé), <b>TACLE</b> en défense.</p><p>⚔️ <b>DRIBBLE</b> : appuie dessus et <b>glisse</b> ton pouce : vers le but = pousse et file, sur le côté = feinte (du côté sans mur rouge !), en arrière = protège la balle.</p><button class="btn go bigbtn">C’est parti ! ▶</button></div>`;
  u.appendChild(t);t.querySelector('button').addEventListener('pointerdown',e=>{e.preventDefault();S.fsTuto=1;save();t.remove();if(M&&!M.done){M.running=true;loop()}})}
/* ---------- pouce gauche : joystick flottant ---------- */
function fsJoyStart(e){if(FS.joy)return;e.preventDefault();const z=$('#fsjoy');try{z.setPointerCapture(e.pointerId)}catch(_){}FS.joy={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};
  const b=$('#fsjb');if(b){b.style.left=e.clientX+'px';b.style.top=e.clientY+'px';b.classList.add('on')}
  z.onpointermove=ev=>{if(!FS.joy||ev.pointerId!==FS.joy.id)return;FS.joy.x=ev.clientX;FS.joy.y=ev.clientY;const dx=ev.clientX-FS.joy.x0,dy=ev.clientY-FS.joy.y0,L=Math.hypot(dx,dy),R0=56;if(L>R0*1.6){FS.joy.x0=ev.clientX-dx/L*R0*1.6;FS.joy.y0=ev.clientY-dy/L*R0*1.6;if(b){b.style.left=FS.joy.x0+'px';b.style.top=FS.joy.y0+'px'}}
    const k=$('#fsjk');if(k){const kx=clamp(ev.clientX-FS.joy.x0,-R0,R0),ky=clamp(ev.clientY-FS.joy.y0,-R0,R0),kl=Math.hypot(kx,ky),f=kl>R0?R0/kl:1;k.style.transform=`translate(${kx*f}px,${ky*f}px)`}};
  z.onpointerup=z.onpointercancel=ev=>{if(FS.joy&&ev.pointerId===FS.joy.id)fsJoyEnd()}}
function fsJoyEnd(){FS.joy=null;const b=$('#fsjb'),k=$('#fsjk');if(b)b.classList.remove('on');if(k)k.style.transform='';const M=ui.match;if(M&&M.pil){M.pil.joyMag=null;if(M.pil.joyT)M.pil.tgt=null;M.pil.joyT=0}}
/* écran → terrain : petite matrice recalculée régulièrement (marche en 2D comme en 3D) */
function fsJac(){const now=performance.now();if(FS.J&&now-FS.jT<250)return FS.J;const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return null;const r=host.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.62;
  const a=pilToEng(cx,cy),bx=pilToEng(cx+40,cy),by=pilToEng(cx,cy-40);if(!a||!bx||!by)return FS.J;FS.J={xx:(bx.x-a.x)/40,xy:(bx.y-a.y)/40,yx:(by.x-a.x)/40,yy:(by.y-a.y)/40};FS.jT=now;return FS.J}
function fsDir(sx,sy){const J=fsJac();if(!J)return null;const ex=J.xx*sx+J.yx*(-sy),ey=J.xy*sx+J.yy*(-sy),L=Math.hypot(ex,ey);if(L<1e-6)return null;return {x:ex/L,y:ey/L}}
function fsVec(){if(FS.joy){const dx=FS.joy.x-FS.joy.x0,dy=FS.joy.y-FS.joy.y0,L=Math.hypot(dx,dy);if(L<8)return null;return {sx:dx/L,sy:dy/L,m:Math.min(1,L/56)}}
  const K=FS.keys,sx=(K.ArrowRight||K.d?1:0)-(K.ArrowLeft||K.q||K.a?1:0),sy=(K.ArrowDown||K.s?1:0)-(K.ArrowUp||K.z||K.w?1:0);if(!sx&&!sy)return null;const L=Math.hypot(sx,sy);return {sx:sx/L,sy:sy/L,m:1}}
/* ---------- pouce droit : boutons + glisses ---------- */
function fsCtx(M){const E=M.eng,o=E.ball.own,hi=pilHi(M);if(hi<0)return o&&o.s==='u'?'bench_att':o&&o.s==='o'?'bench_def':'bench';if(o&&o.s==='u')return o.i===hi?'carry':'mate';if(o&&o.s==='o')return 'def';return 'loose'}
function fsActDown(e){const M=ui.match;if(!M)return;const b=e.target.closest('[data-a]');e.preventDefault();if(!pilOn(M)){return}const P=pilS(M);P.last=pilNow();
  if(!b){FS.swipe={id:e.pointerId,x:e.clientX,y:e.clientY,t:pilNow()};const z=$('#fsact');try{z.setPointerCapture(e.pointerId)}catch(_){}z.onpointerup=z.onpointercancel=ev=>{const s0=FS.swipe;if(!s0||ev.pointerId!==s0.id)return;FS.swipe=null;const dx=ev.clientX-s0.x,dy=ev.clientY-s0.y,L=Math.hypot(dx,dy);if(L<30||pilNow()-s0.t>600)return;const d=fsDir(dx/L,dy/L);if(d&&pilCarry(M))pilSwipe(M,d)};return}
  if(b.dataset.a==='drib'){fsDribStart(M,b,e);return}
  const a=b.dataset.a;b.classList.add('down');const up=()=>{b.classList.remove('down');b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);b.removeEventListener('pointerleave',up);fsActUp(a)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);
  fsAct(M,a)}
function fsAct(M,a){if(!pilOn(M))return;const P=pilS(M),E=M.eng,o=E.ball.own,hi=pilHi(M),c=fsCtx(M);P.last=pilNow();
  if(a==='sprint'){P.sprintHold=true;return}
  if(a==='spec'){const ss=pilSpecSit(M);if(ss&&ss.type){E.heroCD=0;_engHeroP(M,ss.type,ss.n!=null?{n:ss.n}:{})}return}
  if(a==='pass'){
    if(c==='carry'){FS.passHold={t:pilNow(),aim:fsAim(M)};return}
    if(c==='mate'||c==='bench_att'){const t=fsAim(M,o.i);if(t!=null)pilPass(M,t,false);return}
    if(c==='def'&&hi>=0){const q=E.o[o.i];let best=null,bd=1e9;E.o.forEach((r,j)=>{if(j===o.i||(j===0&&!isU8()))return;const d=eDist(r,q);if(d<bd){bd=d;best=r}});if(best){P.tgt={x:(q.x+best.x)/2,y:(q.y+best.y)/2};P.chase=null;P.joyT=0;callout('COUPE LA PASSE !','pass',true)}return}
    return}
  if(a==='main'){FS.mainDown=true;
    if(c==='carry'){const H=E.u[hi];if(pilZone(M,H)){if(P.reb&&pilNow()-P.reb<2600){M.pilAim=null;pilShoot(M,.95);return}P.charge={t0:pilNow(),aim:null};pilGauge(true)}else pilShoot(M,0);return}
    if(c==='mate'){if(otWindow(M)&&otWindow(M).ri===o.i){pilOneTwo(M);return}pilPass(M,hi,false,'ICI !');SND.say&&SND.say('Ici !',true);return}
    if(c==='bench_att'){pilShoot(M,0);return}
    if(c==='def'){pilLunge(M,o.i);return}
    if(c==='bench_def'){let bi=-1,bd=1e9;E.u.forEach((q,i)=>{if(i===0&&!isU8())return;const d=eDist(q,E.o[o.i]);if(d<bd){bd=d;bi=i}});if(bi>=0){P.press={i:bi,j:o.i,until:pilNow()+3500};callout('PRESSING !','pass',true)}return}
    if(c==='loose'){const fl=E.ball.fl,ot=otWindow(M);if(fl&&fl.to&&fl.to.s==='u'&&ot&&fl.to.i===ot.ri){P.otReq=true;callout('⚡ UNE-DEUX !','pass',true);return}P.tgt={x:E.ball.x,y:E.ball.y};P.sprintT=pilNow()+600;P.joyT=0;return}}}
function fsActUp(a){const M=ui.match;if(!M||!M.pil)return;if(a==='pass'&&FS.passHold){const h=FS.passHold;FS.passHold=null;if(!pilOn(M)||!pilCarry(M))return;const t=h.aim!=null?h.aim:fsAim(M);if(t==null)return;if(pilNow()-h.t>380)pilThrough(M,t,gpLead(M,t));else pilPass(M,t,true);return}if(a==='sprint')M.pil.sprintHold=false;if(a==='main'){FS.mainDown=false;if(M.pil.charge)pilRelease(M)}}

/* ---------- bouton DRIBBLE à glisser : un menu en étoile apparaît sous le pouce ---------- */
function fsFwd(){const J=fsJac();if(!J)return {x:0,y:-1};const a=J.xx,b=J.yx,c=J.xy,d=J.yy,det=a*d-b*c;if(Math.abs(det)<1e-9)return {x:0,y:-1};const u=d/det,v=-c/det,L=Math.hypot(u,v)||1;return {x:u/L,y:-v/L}}
function fsDribStart(M,b,e){if(!pilCarry(M)){callout(isU8()?'IL FAUT LA BALLE !':'PAS DE BALLE !','bad',true);return}
  const r=b.getBoundingClientRect(),cx=e.clientX,cy=e.clientY,rcx=clamp(r.left+r.width/2,112,innerWidth-112),rcy=clamp(r.top+r.height/2,112,innerHeight-112),F=fsFwd(),side={x:-F.y,y:F.x};b.classList.add('down');try{b.setPointerCapture(e.pointerId)}catch(_){}
  /* le duel en cours : de quel côté (à l'écran) est le mur ? */
  const ring=document.createElement('div');ring.className='fsdring';ring.style.left=rcx+'px';ring.style.top=rcy+'px';const R0=78;
  const opts=[['push',F,'💨 POUSSE<br>ET FILE'],['fl',{x:-side.x,y:-side.y},'⬅ FEINTE'],['fr',side,'FEINTE ➡'],['prot',{x:-F.x,y:-F.y},'🛡️ PROTÈGE']];
  ring.innerHTML=opts.map(([k,d,l])=>`<span class="fsdo" data-k="${k}" style="left:${(d.x*R0).toFixed(0)}px;top:${(d.y*R0).toFixed(0)}px">${l}</span>`).join('')+'<i class="fsdk"></i>';
  {const E=M.eng,dq=E.o.find(q=>q.duelOn&&q.side)||E.o.find(q=>q.side&&eDist(q,E.u[pilHi(M)])<5);if(dq&&(isU8()||catOf()==='U10'||dq.duelOn)){['fl','fr'].forEach(k=>{const o=opts.find(z=>z[0]===k),d=fsDir(o[1].x,o[1].y);if(d&&Math.sign(d.y)===dq.side){const el=ring.querySelector(`[data-k="${k}"]`);if(el){el.classList.add('wall');el.innerHTML='🧱 MUR'}}})}}
  document.body.appendChild(ring);const P=pilS(M);P.last=pilNow();P.dribHold=true;
  let cur=null;const knob=ring.querySelector('.fsdk');
  const pick=(x,y)=>{const dx=x-cx,dy=y-cy,L=Math.hypot(dx,dy);knob.style.transform=`translate(${clamp(dx,-R0,R0)}px,${clamp(dy,-R0,R0)}px)`;if(L<24){cur=null}else{let bs=-2;opts.forEach(o=>{const s0=(dx*o[1].x+dy*o[1].y)/L;if(s0>bs){bs=s0;cur=o}})}
    ring.querySelectorAll('.fsdo').forEach(el=>el.classList.toggle('on',!!cur&&el.dataset.k===cur[0]));return {dx,dy,L}};
  const mv=ev=>{if(ev.pointerId!==e.pointerId)return;pick(ev.clientX,ev.clientY)};
  const end=ev=>{if(ev.pointerId!==e.pointerId)return;b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',end);b.classList.remove('down');ring.remove();P.dribHold=false;
    if(!cur){callout('GLISSE LE BOUTON !','pass',true);return}if(!pilOn(M)||!pilCarry(M))return;const d=fsDir(cur[1].x,cur[1].y);if(d)pilSwipe(M,d)};
  b.addEventListener('pointermove',mv);b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)}
/* coéquipier visé par la passe : dans la direction du pouce gauche, sinon le meilleur choix */
function fsAim(M,from){const E=M.eng,hi=pilHi(M),src=from!=null?from:hi;if(src<0)return null;const C=E.u[src],v=fsVec(),d=v?fsDir(v.sx,v.sy):null;let best=null,bs=-1e9;
  E.u.forEach((p,i)=>{if(i===src||(i===0&&!isU8()))return;const dx=p.x-C.x,dy=p.y-C.y,L=Math.hypot(dx,dy);if(L<3)return;const open=Math.min(...E.o.map(q=>eDist(q,p)));let risk=0;E.o.forEach(q=>{const g=eSeg(q,C,p);if(g.d<2.4)risk=Math.max(risk,1-g.d/2.4)});
    let sc=d?((dx*d.x+dy*d.y)/L)*3:dx*.06;sc+=Math.min(open,8)*.08-risk*1.2-(L>24?.6:0);if(sc>bs){bs=sc;best=i}});return best}
/* ---------- boucle d'affichage ---------- */
function fsTick(){if(!FS.on)return;FS.raf=requestAnimationFrame(fsTick);const M=ui.match;if(!M||M.done||!document.body.contains($('#mpitch'))){fsExit();return}
  const sc=$('#fssc');if(sc){const t=tvBug(M);if(sc._t!==t){sc._t=t;sc.innerHTML=t}}const ck=$('#fsclk');if(ck){const t=`${M.shownMin??M.min}’`;if(ck.textContent!==t)ck.textContent=t}
  {const sp=heroSpec&&heroSpec(),e=$('#fssp');if(e&&sp&&heroOn()){const r=specReady(M),t=`${sp.ic} ${r?'PRÊT':`${Math.min(M.hs||0,specNeed(M))}/${specNeed(M)}`}`;if(e.textContent!==t)e.textContent=t;e.classList.toggle('ready',r)}}
  {const mm=$('#fsmom i');if(mm){const v=M.mom||0,tf=tfOn(M);mm.style.left=v>=0?'50%':(50+v/2)+'%';mm.style.width=(tf?50:Math.abs(v)/2)+'%';if(tf)mm.style.left=M.tf.side==='u'?'50%':'0%';mm.style.background=(tf?M.tf.side==='u':v>=0)?'#FF8C00':'#F0456F';mm.parentElement.classList.toggle('hot',tf)}}
  if(!pilOn(M)||!M.eng)return;const P=pilS(M),E=M.eng,hi=pilHi(M);
  /* déplacement */
  const v=fsVec();if(P.charge&&v){const d=fsDir(v.sx,v.sy);if(d)P.charge.aim=clamp(d.y*1.25,-1,1)}else if(v&&hi>=0){const d=fsDir(v.sx,v.sy);if(d){const H=E.u[hi];P.tgt={x:clamp(H.x+d.x*5,.5,EW-.5),y:clamp(H.y+d.y*5,.5,EH-.5)};P.joyT=1;P.joyMag=v.m;P.chase=null;P.last=pilNow()}}
  else if(P.joyT&&!FS.joy){P.joyT=0;P.tgt=null;P.joyMag=null}
  /* sprint : coûte de l'énergie */
  if(P.sprintHold&&hi>=0){const H0=heroP();if(H0)H0.energy=Math.max(10,(H0.energy??100)-.02)}
  /* visée de passe */
  const c=fsCtx(M);P.aimKey=c==='carry'?(t=>t!=null?'u'+t:null)(fsAim(M)):(c==='mate'||c==='bench_att')?(t=>t!=null?'u'+t:null)(fsAim(M,E.ball.own.i)):null;
  /* étiquettes des boutons */
  const ss=hi>=0?pilSpecSit(M):null,spB=document.querySelector('#fsact [data-a="spec"]');if(spB){const show=!!(ss&&ss.type);spB.hidden=!show;if(show){const sp=heroSpec(),t=`${sp.ic} ${sp.name}`;if(spB.textContent!==t)spB.textContent=t}}
  const L={carry:['🥅 TIR','PASSE ➜'],mate:['🙋 ICI !','ORDRE : PASSE'],def:['🛡️ TACLE','✋ COUPER'],loose:['🏃 À LA BALLE','—'],bench_att:['🥅 ORDRE : TIR','ORDRE : PASSE'],bench_def:['🔥 PRESSING','—'],bench:['—','—']}[c];
  const key=c+(P.charge?'c':'')+(FS.passHold&&pilNow()-FS.passHold.t>380?'h':'');if(key!==FS.lastLab){FS.lastLab=key;const mb=document.querySelector('#fsact [data-a="main"]'),pb=document.querySelector('#fsact [data-a="pass"]'),sw=$('#fsswh');
    if(mb){mb.textContent=L[0];mb.className='fsbt b1 '+c}if(pb){pb.textContent=key.endsWith('h')?'🚀 PROFONDEUR !':L[1];pb.disabled=L[1]==='—'}if(sw)sw.style.visibility=c==='carry'?'visible':'hidden';
    const sb=document.querySelector('#fsact [data-a="sprint"]');if(sb)sb.disabled=hi<0;const db=document.querySelector('#fsact [data-a="drib"]');if(db){db.disabled=c!=='carry';db.classList.toggle('duel',false)}}
  {const db=document.querySelector('#fsact [data-a="drib"]');if(db){const du=!!(P.duelT&&pilNow()<P.duelT);if(db.classList.contains('duel')!==du)db.classList.toggle('duel',du)}}}
/* clavier (ordinateur) : flèches/ZQSD = courir, Espace = passe, F (maintenu) = tir/tacle, Maj = sprint, A/E = feintes, R = pousse et file */
document.addEventListener('keydown',e=>{if(!FS.on||e.repeat)return;const k=e.key.length===1?e.key.toLowerCase():e.key;const M=ui.match;if(!M)return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','z','q','s','d','w'].includes(k)){FS.keys[k]=true;e.preventDefault();return}
  if(k===' '){e.preventDefault();fsAct(M,'pass')}else if(k==='f'){fsAct(M,'main')}else if(k==='Shift'){fsAct(M,'sprint')}
  else if((k==='a'||k==='e'||k==='r')&&pilOn(M)&&pilCarry(M)){const d=k==='r'?fsDir(0,-1):fsDir(k==='a'?-1:1,0);if(d)pilSwipe(M,d)}});
document.addEventListener('keyup',e=>{if(!FS.on)return;const k=e.key.length===1?e.key.toLowerCase():e.key;FS.keys[k]=false;if(k===' ')fsActUp('pass');if(k==='f')fsActUp('main');if(k==='Shift')fsActUp('sprint')});
/* entrée automatique quand on tient le téléphone couché */
function fsAuto(){if(!ui.match||!fsAvail()){if(FS.on)fsExit();return}if(FS.on&&!fsLand()&&fsCoarse()){fsExit();return}if(!FS.on&&!FS.off&&fsLand()&&fsCoarse()&&S.fsAuto!==false)fsEnter(false)}
addEventListener('resize',()=>setTimeout(fsAuto,120));addEventListener('orientationchange',()=>setTimeout(fsAuto,300));

