/* ======================= MODE GARDIEN : tu ne joues que le gardien, vu de derrière ton but ======================= */
const GKL={u8:{n:'Facile',T:1.25,lead:.85,R:.78,types:['push','hit','flick','push','hit'],miss:0},u10:{n:'Moyen',T:.98,lead:.45,R:.66,types:['push','hit','flick','pc','1v1','defl'],miss:.08},u12:{n:'Difficile',T:.8,lead:.2,R:.58,types:['hit','flick','pc','1v1','defl','hit'],miss:.1}};
let GK=null;
function gkS(){if(!S.gk||typeof S.gk!=='object')S.gk={best:{},n:0};S.gk.best=S.gk.best||{};return S.gk}
function gkKeeper(){const id=S.heroMode&&S.lineup[0]===S.hero?S.hero:S.lineup[0];return byId(id)||S.players[0]}
function openGK(){GK=null;const F=gkS(),m=$('#modal'),def=isU8()?'u8':SLOT==='u10'?'u10':'u12',K=gkKeeper();m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Mode Gardien"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>🧤 Mode Gardien</h2>
   <p>Tu es <b>${esc(first(K))}</b>, le gardien. On voit le match depuis ton but : <b>touche l’endroit où la balle va arriver</b> et ton gardien plonge ! Tu peux aussi glisser le doigt pour corriger.</p>
   <div class="reflvs">${Object.entries(GKL).map(([k,L])=>`<div class="reflv"><span class="reflvic">${{u8:'🟢',u10:'🔵',u12:'🟣'}[k]}</span><b>${L.n}${k===def?' (ton âge)':''}</b><small>${F.best[k]!=null?`record : ${F.best[k]}/12 arrêts`:'12 tirs à arrêter'}</small><button class="btn sm go" data-act="gkgo" data-v="${k}">🧤 Jouer</button></div>`).join('')}</div>
   <p class="hint">Les tirs : push à ras de terre, frappe, flick en hauteur, corner court, face-à-face et déviation devant le but. Un cercle montre où vise le tireur… de moins en moins longtemps selon le niveau !</p></div>`}
function gkStart(lv){const L=GKL[lv];const list=[];for(let i=0;i<12;i++)list.push(i<3?L.types[i%2]:pick(L.types));GK={lv,L,list,i:0,saves:0,res:[],ph:'play',last:performance.now(),msgT:0};const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box refbox" role="dialog" aria-modal="true" aria-label="Mode Gardien"><div class="refhd"><b>🧤 Gardien · ${L.n}</b><span id="gkn"></span><span id="gksc" class="refsc"></span><button class="mx" data-act="gkopen" aria-label="Fermer">✕</button></div>
   <div class="refcvw"><canvas id="gkcv"></canvas><div id="gkmsg" class="gkmsg"></div></div><div class="refp"><p class="hint" style="margin:4px 0" id="gkhint">👆 Touche l’endroit où la balle va arriver dans ton but pour plonger !</p></div></div>`;
  gkNew();const cv=$('#gkcv');const tap=e=>{if(!GK||!GK.cam)return;e.preventDefault();const r=cv.getBoundingClientRect(),p=gkUnproj(e.clientX-r.left,e.clientY-r.top);if(p){GK.kp.tz=clamp(p[1],RGZ-2.5,RGZ+2.5);GK.kp.ty=clamp(p[0],.1,2.35);GK.tapped=true}};
  cv.addEventListener('pointerdown',e=>{GK&&(GK.down=true);tap(e)});cv.addEventListener('pointermove',e=>{if(GK&&GK.down)tap(e)});cv.addEventListener('pointerup',()=>{if(GK)GK.down=false});
  const tok=GK.tok={};const lp=ts=>{if(!GK||GK.tok!==tok)return;const c=$('#gkcv');if(!c){GK=null;return}gkStep(ts);try{gkDraw(c,ts)}catch(er){console.warn(er)}requestAnimationFrame(lp)};requestAnimationFrame(lp)}
function gkNew(){const k=GK.list[GK.i],L=GK.L,side=R()<.5?-1:1,z0=RGZ+side*(3+R()*5);let S0,S1,tS=1.3+R()*.8,T=L.T,ty,tz=RGZ+(R()*2-1)*1.55,defl=null;
  if(k==='push'){S0=[RPL-18,z0];S1=[RPL-10.5,RGZ+side*(1.5+R()*3)];ty=.12+R()*.25;T*=1.2}
  else if(k==='hit'){S0=[RPL-19,z0];S1=[RPL-11,RGZ+side*(2+R()*4)];ty=.12+R()*.5}
  else if(k==='flick'){S0=[RPL-16,z0];S1=[RPL-8,RGZ+side*(1+R()*3)];ty=1.15+R()*.85;T*=1.1}
  else if(k==='pc'){S0=[RPL-12.6,RGZ+side*.6];S1=[RPL-12,RGZ+side*.4];tS=1.6+R()*.5;ty=.5+R()*1.5;T*=.95}
  else if(k==='1v1'){S0=[RPL-20,z0];S1=[RPL-4.5,RGZ+side*(R()*1.5)];tS=2.2+R()*.4;ty=.12+R()*.4;T*=.85;tz=RGZ-side*(.9+R()*.7)}
  else{S0=[RPL-17,z0];S1=[RPL-10,RGZ+side*3];ty=.15+R()*.3;defl={at:.55,tz:RGZ-side*(.6+R()*1.1),ty:.2+R()*1.2,X:RPL-3.6,Z:RGZ+side*.4}}
  const miss=R()<L.miss;if(miss)tz=RGZ+(R()<.5?-1:1)*(RGW/2+.35+R()*.5);
  GK.shot={k,S0,S1,tS,T,tz,ty,defl,miss,out:null};GK.t=-.6;GK.kp={z:RGZ,y:.85,tz:RGZ,ty:.85};GK.tapped=false;GK.ph='play';gkHud();
  gkMsg({push:'🏑 Push !',hit:'💥 Frappe !',flick:'🚀 Flick !',pc:'🎯 Corner court !','1v1':'🏃 Face-à-face !',defl:'↪️ Attention à la déviation !'}[k])}
function gkHud(){const n=$('#gkn'),s=$('#gksc');if(n)n.textContent=`Tir ${GK.i+1}/12`;if(s)s.textContent=`🧤 ${GK.saves}`}
function gkMsg(t){const e=$('#gkmsg');if(!e)return;e.textContent=t;e.style.opacity=1;GK.msgT=performance.now()}
function gkBallAt(s,t){const u=(t-s.tS)/s.T;const sp=[s.S1[0]+.7,.05,s.S1[1]];if(u<0)return null;
  if(s.defl&&u>=s.defl.at){const d=s.defl,mid=[d.X,.2,d.Z],k=clamp((u-d.at)/(1-d.at),0,1.25);return [mid[0]+(RPL+.3-mid[0])*k,Math.max(.05,mid[1]+(d.ty-mid[1])*k),mid[2]+(d.tz-mid[2])*k]}
  const tgt=s.defl?[s.defl.X,.2,s.defl.Z]:[RPL+.3,s.ty,s.tz],k=s.defl?clamp(u/s.defl.at,0,1):clamp(u,0,1.25);
  return [sp[0]+(tgt[0]-sp[0])*k,Math.max(.05,sp[1]+(tgt[1]-sp[1])*k+(s.ty>1&&!s.defl?Math.sin(Math.min(1,k)*Math.PI)*.35:0)),sp[2]+(tgt[2]-sp[2])*k]}
function gkStep(ts){const dt=Math.min(.05,(ts-GK.last)/1000);GK.last=ts;const e=$('#gkmsg');if(e&&performance.now()-GK.msgT>1200)e.style.opacity=0;
  GK.t+=dt;const s=GK.shot,kp=GK.kp;
  /* le gardien plonge vers l'endroit touché */
  const vz=7.2,vy=6;kp.z+=clamp(kp.tz-kp.z,-vz*dt,vz*dt);kp.y+=clamp(kp.ty-kp.y,-vy*dt,vy*dt);
  if(GK.ph==='play'){const tArr=s.tS+s.T*(s.defl?1:(RPL-.7-s.S1[0]-.7)/(RPL+.3-s.S1[0]-.7));
    if(GK.t>=tArr){const b=gkBallAt(s,tArr),d=Math.hypot(b[2]-kp.z,b[1]-kp.y);let out;
      if(s.miss&&d>GK.L.R)out='miss';else out=d<GK.L.R?'save':'goal';s.out=out;if(out==='save')GK.saves++;GK.res.push(out);GK.ph='fb';GK.fbT=GK.t;gkHud();
      gkMsg(out==='save'?pick(['🧤 ARRÊT !','🧱 QUEL MUR !','✋ PARADE !']):out==='goal'?'😩 But…':'👀 À côté !');try{out==='save'?(SND.hit(),SND.roar(.6)):out==='goal'?(SND.net(),SND.ooh()):SND.clang()}catch(er){}if(navigator.vibrate)navigator.vibrate(out==='save'?40:[30,30,30])}}
  else if(GK.ph==='fb'&&GK.t-GK.fbT>1.4){GK.i++;if(GK.i>=12)return gkEnd();gkNew()}}
function gkCam(W,H){const C=[RPL+6.2,5.2,RGZ],T=[RPL-7,0,RGZ],dx=T[0]-C[0],dz=T[2]-C[2],hd=Math.hypot(dx,dz),th=Math.atan2(dx,dz),ph=Math.atan2(C[1]-T[1],hd),dist=Math.hypot(hd,C[1]-T[1]),vis=W<H?9.5:15,f=W*dist/vis;
  return {C,s1:Math.sin(th),c1:Math.cos(th),s2:Math.sin(ph),c2:Math.cos(ph),f,W,H,k:W<H?.4:.42}}
function gkP(K,X,Y,Z){const ex=X-K.C[0],ey=Y-K.C[1],ez=Z-K.C[2],cx=ex*K.c1-ez*K.s1,cz=ex*K.s1+ez*K.c1,v1=ey*K.c2+cz*K.s2,v2=cz*K.c2-ey*K.s2;if(v2<.3)return null;return [K.W/2+cx*K.f/v2,K.H*K.k-v1*K.f/v2,v2]}
function gkUnproj(sx,sy){const K=GK.cam;const a=(sx-K.W/2)/K.f,b=(K.H*K.k-sy)/K.f,v2=1,cx=a,v1=b,ey=v1*K.c2-v2*K.s2,cz=v1*K.s2+v2*K.c2,ex=cx*K.c1+cz*K.s1,ez=-cx*K.s1+cz*K.c1;if(Math.abs(ex)<1e-4)return null;
  const t=(RPL-.7-K.C[0])/ex;if(t<0)return null;return [K.C[1]+ey*t,K.C[2]+ez*t]}
function gkDraw(cv,ts){const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=Math.max(100,Math.round(r.width)),H=Math.max(100,Math.round(r.height));if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr}
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);const K=GK.cam=gkCam(W,H),P=(X,Y,Z)=>gkP(K,X,Y,Z),s=GK.shot,t=Math.max(0,GK.t),opp=S.teams.find(x=>x.id!==0&&x.div===S.div)||S.teams[1];
  const g=c.createLinearGradient(0,0,0,H*.5);g.addColorStop(0,'#0f2240');g.addColorStop(1,'#29406b');c.fillStyle=g;c.fillRect(0,0,W,H);
  const poly=(pts,col)=>{const q=pts.map(p=>P(...p));if(q.some(x=>!x))return;c.fillStyle=col;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()};
  const line=(pts,w,col,dash)=>{c.save();if(dash)c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=w;c.beginPath();let on=false;pts.forEach(p=>{const q=P(...p);if(!q){on=false;return}on?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);on=true});c.stroke();c.restore()};
  poly([[RPL,0,-6],[RPL+5.6,0,-6],[RPL+5.6,0,RPW+6],[RPL,0,RPW+6]],'#164a85');
  for(let i=0;i<14;i++){const x0=RPL-i*4,x1=x0-4;poly([[x0,0,-6],[x1,0,-6],[x1,0,RPW+6],[x0,0,RPW+6]],i%2?'#1D5FAA':'#18528F')}
  line([[RPL,0,0],[RPL,0,RPW]],2.5,'#fff');{const pts=[];for(let a=0;a<=30;a++){const an=-Math.PI/2+Math.PI*a/30;pts.push([RPL-Math.cos(an)*12,0,RGZ+Math.sin(an)*12])}line(pts,3,'#fff');const pts2=[];for(let a=0;a<=30;a++){const an=-Math.PI/2+Math.PI*a/30;pts2.push([RPL-Math.cos(an)*15,0,RGZ+Math.sin(an)*15])}line(pts2,2,'rgba(255,255,255,.7)',[8,8])}
  line([[RPL-13.7,0,0],[RPL-13.7,0,RPW]],2,'rgba(255,255,255,.7)',[10,8]);
  /* cible annoncée (cercle) */
  const lead=GK.L.lead,shownT=s.tS-lead;if(GK.ph==='play'&&t>=shownT&&!s.miss){const tg=s.defl&&(t-s.tS)/s.T>=s.defl.at-.05?[s.defl.ty,s.defl.tz]:s.defl?[.2,s.defl.Z]:[s.ty,s.tz];const q=P(RPL-.7,tg[0],tg[1]);if(q&&!(s.defl&&(t-s.tS)/s.T<s.defl.at-.05)){const a=Math.min(1,(t-shownT)/.2);c.save();c.globalAlpha=.75*a;c.strokeStyle='#FFD23F';c.lineWidth=3;c.setLineDash([6,5]);c.beginPath();c.arc(q[0],q[1],K.f/q[2]*.42,0,7);c.stroke();c.restore()}}
  /* joueurs (attaquant + défenseur + dévieur) */
  const items=[];const shooterPos=t<s.tS?(()=>{const k=clamp(t/s.tS,0,1);return [s.S0[0]+(s.S1[0]-s.S0[0])*k,s.S0[1]+(s.S1[1]-s.S0[1])*k]})():s.S1;
  items.push({X:shooterPos[0],Z:shooterPos[1],col:opp.color,num:9,mv:t<s.tS,sh:t>=s.tS-.15&&t<s.tS+.25,seed:'gks'+GK.i});
  if(s.defl)items.push({X:s.defl.X-.4,Z:s.defl.Z+.3,col:opp.color,num:11,mv:false,seed:'gkd'});
  if(s.k==='pc')items.push({X:RPL-12.8,Z:RGZ+(s.S1[1]>RGZ?-1.2:1.2),col:opp.color,num:7,mv:false,seed:'gkp'});
  items.push({X:RPL-5.5,Z:RGZ+(s.S1[1]>RGZ?2.6:-2.6),col:S.teams[0].color,num:4,mv:true,seed:'gkdef',back:true});
  const b=t>=s.tS?gkBallAt(s,Math.min(t,GK.ph==='fb'?GK.fbT+(s.out==='save'?0:.25):t)):[shooterPos[0]+.7,.05,shooterPos[1]];
  items.forEach(it=>{const gq=P(it.X,0,it.Z),tq=P(it.X,1.55,it.Z);if(!gq||!tq)return;const hp=(gq[1]-tq[1])*(STYL()?1.2:1)*1.2,w=hp/1.3;
    const ph=(t*1.6)%1,pose=STYL()?{ph:it.mv?Math.floor(ph*SHR.PH)%SHR.PH:0,a:it.mv?1:0,m:it.sh?'w':'c',d:0}:{l:it.mv?[0,14,24,14,0,-14,-24,-14][Math.floor(ph*8)%8]:0,s:it.sh?-65:0};
    const im=spr({color:it.col,num:it.num,gk:false,seed:it.seed,flip:false,view:it.back?'back':'front',pose});c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(gq[0],gq[1],w*.45,w*.13,0,0,7);c.fill();if(im&&im.complete&&im.naturalWidth)c.drawImage(im._c||im,gq[0]-w/2,gq[1]-hp,w,hp)});
  /* balle (si encore devant le gardien) */
  const drawBall=()=>{if(!b)return;const q=P(...b),sq=P(b[0],0,b[2]);if(!q)return;const rr=Math.max(3,.11*K.f/q[2]);if(sq){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(sq[0],sq[1],rr*1.3,rr*.45,0,0,7);c.fill()}c.fillStyle='#FFC928';c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(q[0],q[1],rr,0,7);c.fill();c.stroke()};
  const ballBehind=b&&b[0]<RPL-.7;if(ballBehind)drawBall();
  /* gardien (vu de dos) */
  const kp=GK.kp,Kp=gkKeeper(),bz=kp.z,lift=Math.max(0,kp.y-1.15),off=kp.z-RGZ,gq=P(RPL-.7,lift,bz),tq=P(RPL-.7,lift+1.7,bz);
  if(gq&&tq){const hp=(gq[1]-tq[1])*1.15,w=hp/1.2,tilt=clamp(off/2.4,-1,1)*(Math.abs(kp.tz-RGZ)>.5||kp.ty<.5?1.05:.3)+(kp.y<.45?Math.sign(off||1)*.35:0);
    const im=spr({color:'#2B3A4F',num:Kp.num,gk:true,seed:Kp.id+Kp.name,look:Kp.look,view:'back',pose:STYL()?{ph:0,a:0,m:'c',d:0}:{l:0,s:0}});
    c.save();c.translate(gq[0],gq[1]);c.rotate(tilt);if(im&&im.complete&&im.naturalWidth)c.drawImage(im._c||im,-w/2,-hp,w,hp);c.restore();
    const gl=P(RPL-.7,kp.y,kp.z);if(gl){c.save();c.globalAlpha=.85;c.fillStyle='#7CFFB2';c.strokeStyle='#0b5d3a';c.lineWidth=2;c.beginPath();c.arc(gl[0],gl[1],Math.max(6,K.f/gl[2]*.16),0,7);c.fill();c.stroke();c.font=`${Math.max(12,K.f/gl[2]*.28)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('🧤',gl[0],gl[1]);c.restore()}}
  if(!ballBehind)drawBall();
  /* le but au premier plan, avec son filet */
  const z1=RGZ-RGW/2,z2=RGZ+RGW/2;c.save();c.globalAlpha=.28;for(let i=0;i<=10;i++){const z=z1+(z2-z1)*i/10;line([[RPL+1.15,0,z],[RPL+1.15,RGH*.85,z]],1,'#fff')}for(let i=0;i<=5;i++){const y=RGH*.85*i/5;line([[RPL+1.15,y,z1],[RPL+1.15,y,z2]],1,'#fff')}c.restore();
  line([[RPL,0,z1],[RPL,RGH,z1],[RPL,RGH,z2],[RPL,0,z2]],Math.max(4,K.f/4.4*.07),'#fff');line([[RPL,RGH,z1],[RPL+1.15,RGH*.85,z1]],3,'#ddd');line([[RPL,RGH,z2],[RPL+1.15,RGH*.85,z2]],3,'#ddd');
  if(GK.ph==='fb'&&s.out==='goal'){c.save();c.globalAlpha=.25+.2*Math.sin(ts/60);c.fillStyle='#F0456F';c.fillRect(0,0,W,H);c.restore()}}
function gkEnd(){const F=gkS(),lv=GK.lv,sv=GK.saves,res=GK.res,st=sv>=11?3:sv>=8?2:sv>=5?1:0,coins=5+st*10;F.n++;if(F.best[lv]==null||sv>F.best[lv])F.best[lv]=sv;S.coins=(S.coins||0)+coins;if(lv==='u12'&&sv>=10)unlock('mur');save();GK=null;
  const m=$('#modal');m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Résultat gardien"><button class="mx" data-act="gkopen" aria-label="Fermer">✕</button><h2>🧤 Fin du match du gardien</h2>
   <div class="refend"><div class="refbig">${sv} / 12</div><div class="refstars">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div><p>${sv>=11?'Un vrai mur ! Personne ne passe.':sv>=8?'Superbes parades !':sv>=5?'Pas mal ! Regarde bien le cercle jaune.':'Les attaquants étaient en forme… réessaie !'}</p><p>+${coins} 🪙</p></div>
   <div class="refres">${res.map((r,i)=>`<span class="${r==='save'?'ok':r==='miss'?'mid':'ko'}">${i+1}</span>`).join('')}</div>
   <div class="row" style="justify-content:center;gap:8px"><button class="btn go" data-act="gkgo" data-v="${lv}">🔁 Rejouer</button><button class="btn" data-act="gkopen">🧤 Menu</button></div></div>`;if(st===3)try{confettiBurst()}catch(e){}}
FEAT.push({k:'gardien',h:'match',ic:'🧤',n:'Mode Gardien',d:'Tu ne joues que le gardien : plonge au bon endroit !',at:0,act:'gkopen',badge:()=>{const b=gkS().best;const v=Math.max(-1,...Object.values(b));return v>=0?'record '+v+'/12':'nouveau'}});
BADGES.push(['mur','🧱','Le Mur','Faire 10 arrêts sur 12 en Mode Gardien difficile']);
