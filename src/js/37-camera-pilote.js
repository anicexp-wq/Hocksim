/* ======================= v97 : caméra « réalisateur » du mode pilote ======================= */
/* Idée : la caméra garde TOUJOURS la balle et ton joueur ⭐ à l'écran, en dehors des zones des boutons,
   montre l'espace utile selon la phase de jeu (en attaque : le but et les copains devant ; en défense : ton but),
   bouge le moins possible (zone morte), ne zoome que quand c'est utile, et se calme pendant que ton doigt vise. */
function camSD(cur,vel,tgt,w,dt){const x=w*dt,ex=1/(1+x+.48*x*x+.235*x*x*x),ch=cur-tgt,tmp=(vel+w*ch)*dt;return [tgt+(ch+tmp)*ex,(vel-w*tmp)*ex]}
function camGeo(fx,fz,vis,por,fs,sd){if(sd){const a=1.35,b=.98+vis/220;return {C:[fx,b*vis,fz-a*vis],T:[fx,0,fz+vis*.04],v:vis}}const a=por?.6:.62,b=(por?.52:fs?.3:.34)+vis/(por?150:190),ah=por?.18:.12;return {C:[fx-a*vis+ah*vis,b*vis,fz],T:[fx+ah*vis,0,fz],v:vis}}
function camProj(g,W,H){const C=g.C,T=g.T,ddx=T[0]-C[0],ddz=T[2]-C[2],hd=Math.hypot(ddx,ddz),th=Math.atan2(ddx,ddz),ph=Math.atan2(C[1]-T[1],hd),dist=Math.hypot(hd,C[1]-T[1]),f=W*dist/g.v,s1=Math.sin(th),c1=Math.cos(th),s2=Math.sin(ph),c2=Math.cos(ph);
  return (X,Z)=>{const ex=X-C[0],ey=-C[1],ez=Z-C[2],cx=ex*c1-ez*s1,cz=ex*s1+ez*c1,y=ey*c2+cz*s2,z=cz*c2-ey*s2;if(z<.5)return null;return [W/2+cx*f/z,H*.5-y*f/z]}}
function camSafe(W,H,por,fs){return por?{l:.09,r:.91,t:.13,b:.8}:fs?{l:.07,r:.93,t:.17,b:.88,cl:[.23,.5],cr:[.62,.44]}:{l:.07,r:.93,t:.12,b:.84}}
function camIn(q,W,H,sf){if(!q)return false;const x=q[0]/W,y=q[1]/H;if(x<sf.l||x>sf.r||y<sf.t||y>sf.b)return false;if(sf.cl&&x<sf.cl[0]&&y>sf.cl[1])return false;if(sf.cr&&x>sf.cr[0]&&y>sf.cr[1])return false;return true}
/* plus petit zoom (largeur vue) qui fait tenir tous les points dans le cadre utile */
function camFit(pts,fx,fz,lo,hi,W,H,por,fs,sd){const sf=camSafe(W,H,por,fs);const ok=v=>{const P=camProj(camGeo(fx,fz,v,por,fs,sd),W,H);return pts.every(p=>camIn(P(p[0],p[1]),W,H,sf))};
  if(ok(lo))return lo;if(!ok(hi))return null;let a=lo,b=hi;for(let i=0;i<9;i++){const m=(a+b)/2;if(ok(m))b=m;else a=m}return b}
function camCenter(pts,por){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])});return [(x0+x1)/2,(z0+z1)/2]}
const CAMZ={por:[[14,20],[16,26],[22,34]],land:[[18,30],[22,42],[32,58]],side:[[17,26],[20,32],[28,46]]};
function pilCam(M,por,dt){const E=M.eng;if(!E)return null;const r=L3.hr;if(!r)return null;const W=Math.max(60,r.width),H=Math.max(60,r.height),fs=typeof FS!=='undefined'&&FS.on,zl=S.fsZoom??1,sd=!por&&(S.lsView||'side')==='side',[lo,hi]=CAMZ[por?'por':sd?'side':'land'][zl];
  const hi_=pilHi(M),B=E.ball,Hh=hi_>=0?E.u[hi_]:null,own=B.own,us=own&&own.s==='u',them=own&&own.s==='o',heroHas=us&&own.i===hi_;
  const must=[[B.x,B.y]],opt=[],now=performance.now();
  if(B.fl&&B.fl.x1!=null)must.push([B.fl.x1,B.fl.y1]);
  if(heroHas){opt.push(['goal',Math.min(RPL-.5,Hh.x+11),Hh.y*.65+RGZ*.35,0]);
    E.u.forEach((p,i)=>{if(i===hi_||i===0||p.sin>0)return;const dx=p.x-Hh.x,d=Math.hypot(dx,p.y-Hh.y);if(dx>-4&&d<19)opt.push(['u'+i,p.x,p.y,d])});
    let no=null,nd=9,nj=-1;E.o.forEach((p,j)=>{const d=Math.hypot(p.x-Hh.x,p.y-Hh.y);if(d<nd){nd=d;no=p;nj=j}});if(no)opt.unshift(['o'+nj,no.x,no.y,-1])}
  else if(us)opt.push(['space',Math.min(RPL-.5,B.x+9),B.y,0]);
  else if(them){if(B.x<22)opt.push(['ourgoal',1,RGZ,0]);else opt.push(['back',Math.max(1,B.x-7),B.y,0])}
  if(M.pcx){const pc=M.pcx,A=E[pc.A],gx=pc.side==='att'?EW:0;must.length=0;must.push([gx,EGY-3.5],[gx,EGY+3.5],[A[pc.inj].x,A[pc.inj].y],[A[pc.hit].x,A[pc.hit].y]);opt.length=0}
  /* mémoire de cadrage : un point de contexte gardé reste au moins 1,5 s (évite que la caméra hésite) */
  const S2=L3.cam2&&L3.cam2.por===por&&L3.cam2.zl===zl&&L3.cam2.fs===fs&&L3.cam2.sd===sd?L3.cam2:(L3.cam2={por,zl,fs,sd,init:1,keep:{},vx:0,vz:0,vz2:0,inT:0});
  opt.sort((a,b)=>{const ka=S2.keep[a[0]]>now?-50:0,kb=S2.keep[b[0]]>now?-50:0;return (a[3]+ka)-(b[3]+kb)});
  let set=must.slice(),c=camCenter(set),v=camFit(set,c[0],c[1],lo,hi,W,H,por,fs,sd);
  if(v==null){set=[[B.x,B.y]];c=camCenter(set);v=hi}
  if(Hh&&!M.pcx){const s2=set.concat([[Hh.x,Hh.y]]),c2=camCenter(s2),v2=camFit(s2,c2[0],c2[1],lo,hi,W,H,por,fs,sd);if(v2!=null){set=s2;c=c2;v=v2}else{const k=.3;c=[c[0]+(Hh.x-c[0])*k,c[1]+(Hh.y-c[1])*k];v=hi}}
  for(const p of opt.slice(0,4)){const s2=set.concat([[p[1],p[2]]]),c2=camCenter(s2),v2=camFit(s2,c2[0],c2[1],lo,hi,W,H,por,fs,sd),kept=S2.keep[p[0]]>now;if(v2!=null&&v2<=Math.max(v*(kept?1.4:1.2),lo*1.15)){set=s2;c=c2;v=v2;S2.keep[p[0]]=Math.max(S2.keep[p[0]]||0,now+1500)}}
  let fx=c[0]+(us?(sd?3:1.5):them?(sd?-2:-1):0),fz=c[1];fx=clamp(fx,4,RPL-4);fz=clamp(fz,5,RPW-5);
  if(S2.init){S2.init=0;S2.fx=fx;S2.fz=fz;S2.ax=fx;S2.az=fz;S2.av=v;S2.x=fx;S2.z=fz;S2.vv=v}
  /* 1) filtre doux sur la cible (supprime les sauts quand le contexte change) */
  const kf=1-Math.exp(-dt/.4);S2.fx+=(fx-S2.fx)*kf;S2.fz+=(fz-S2.fz)*kf;
  /* 2) zone morte : on ne bouge que si l'action s'éloigne vraiment */
  const dzx=S2.av*(sd?.08:.1),dzz=S2.av*(sd?.12:.09);if(S2.fx>S2.ax+dzx)S2.ax=S2.fx-dzx;else if(S2.fx<S2.ax-dzx)S2.ax=S2.fx+dzx;if(S2.fz>S2.az+dzz)S2.az=S2.fz-dzz;else if(S2.fz<S2.az-dzz)S2.az=S2.fz+dzz;
  /* 3) zoom : on recule tout de suite, on se rapproche seulement après un vrai calme */
  if(v>S2.av*1.06){S2.av=v;S2.inT=0}else if(v<S2.av*.82){S2.inT+=dt;if(S2.inT>1.4){S2.av=Math.max(v,S2.av*.9);S2.inT=0}}else S2.inT=0;
  if(Math.hypot(S2.ax-S2.x,S2.az-S2.z)>28){S2.x=S2.ax;S2.z=S2.az;S2.fx=S2.ax;S2.fz=S2.az;S2.vx=S2.vz=0}
  /* 4) si la balle sort du cadre : la caméra rattrape plus vite (sans à-coups) */
  const P0=camProj(camGeo(S2.x,S2.z,S2.vv,por,fs,sd),W,H),bq=P0(B.x,B.y),out=!camIn(bq,W,H,{l:.06,r:.94,t:.12,b:.92});
  if(out){S2.ax=S2.ax*.6+B.x*.4;S2.az=S2.az*.6+B.y*.4;if(!S2.outT||now-S2.outT>350)S2.av=Math.min(hi*1.05,S2.av*1.08);S2.outT=now}
  const touch=L3.tDown&&now-L3.tDown<2500,catchUp=S2.outT&&now-S2.outT<600,w=catchUp?7:touch?1.6:(B.fl?3.4:2.6);
  [S2.x,S2.vx]=camSD(S2.x,S2.vx,S2.ax,w,dt);[S2.z,S2.vz]=camSD(S2.z,S2.vz,S2.az,w,dt);[S2.vv,S2.vz2]=camSD(S2.vv,S2.vz2,S2.av,touch?.8:1.3,dt);
  L3.figK=por?clamp(1.25+S2.vv/30,1.5,2.3):clamp(1.15+S2.vv/52,1.45,2.15);L3.pcF=[S2.x,S2.z];
  return camGeo(S2.x,S2.z,S2.vv,por,fs,sd)}
/* ton joueur ⭐ hors de l'écran : pastille au bord */
function camHeroEdge(c,P,W,H,t,M){if(!M||!M.eng||!pilOn(M))return;const hi=pilHi(M);if(hi<0)return;const h=M.eng.u[hi],q=P(h.x,1,h.y);
  const out=!q||q[0]<6||q[0]>W-6||q[1]<40||q[1]>H-6;if(!out)return;const cx=W/2,cy=H/2;let ang;if(q)ang=Math.atan2(q[1]-cy,q[0]-cx);else ang=h.x<(L3.pcF?L3.pcF[0]:0)?Math.PI/2:-Math.PI/2;
  const R=Math.min(W,H)/2-26,x=clamp(cx+Math.cos(ang)*W,26,W-26),y=clamp(cy+Math.sin(ang)*H,52,H-34);
  c.save();c.globalAlpha=.8+.2*Math.sin(t/150);c.fillStyle='#FFC928';c.strokeStyle='#5a3d00';c.lineWidth=2;c.beginPath();c.arc(x,y,16,0,7);c.fill();c.stroke();
  c.beginPath();c.moveTo(x+Math.cos(ang)*26,y+Math.sin(ang)*26);c.lineTo(x+Math.cos(ang+.5)*16,y+Math.sin(ang+.5)*16);c.lineTo(x+Math.cos(ang-.5)*16,y+Math.sin(ang-.5)*16);c.closePath();c.fill();c.stroke();
  c.font='15px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText('⭐',x,y+1);c.restore()}
if(!window.__camTouch){window.__camTouch=1;window.addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('canvas.m3d'))L3.tDown=performance.now()},true);window.addEventListener('pointerup',()=>{L3.tDown=0},true);window.addEventListener('pointercancel',()=>{L3.tDown=0},true)}
