/* ======================= v94 : VRAIE 3D (WebGL) · animations · réalisation télé · effets spéciaux ======================= */
const G3={pref:(()=>{try{return localStorage.getItem('hmj-gl')!=='0'}catch(e){return true}})(),tv:(()=>{try{return localStorage.getItem('hmj-tv')!=='0'}catch(e){return true}})(),
  fail:false,r:null,q:2,figs:{},cache:{},ema:.016,slowT:0,busy:false,fx:[],tLast:0};
function g3Set(on){G3.pref=on;try{localStorage.setItem('hmj-gl',on?'1':'0')}catch(e){}if(on){G3.q=2;G3.fail=false}else g3Hide()}
function tvSet(on){G3.tv=on;try{localStorage.setItem('hmj-tv',on?'1':'0')}catch(e){}}
function g3Hide(){if(G3.r&&G3.r.domElement)G3.r.domElement.style.display='none'}
function g3Load(){if(window.THREE)return true;const el=document.getElementById('three-src');if(!el)return false;try{const s=document.createElement('script');s.textContent=el.textContent;document.head.appendChild(s)}catch(e){}return !!window.THREE}
function g3Wanted(){return G3.pref&&!G3.fail&&G3.q>0}
/* ---------- petits outils ---------- */
const G3V=(x,y,z)=>new THREE.Vector3(x,y,z);
function g3MX(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){return new THREE.Matrix4().compose(G3V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),G3V(sx,sy,sz))}
class G3B{constructor(){this.p=[];this.n=[];this.c=[];this.s=[];this.ix=[];this.v=0}
  add(geo,m,col,bone=0){const g=geo.clone();g.applyMatrix4(m);const P=g.attributes.position,N=g.attributes.normal,cc=new THREE.Color(col);
    for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));this.c.push(cc.r,cc.g,cc.b);this.s.push(bone)}
    if(g.index){const I=g.index.array;for(let i=0;i<I.length;i++)this.ix.push(I[i]+this.v)}else for(let i=0;i<P.count;i++)this.ix.push(i+this.v);this.v+=P.count;g.dispose();return this}
  geo(skin){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    if(skin){const n=this.s.length,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=this.s[i];sw[i*4]=1}g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4))}
    g.setIndex(this.ix);g.computeBoundingSphere();return g}}
const G3G={};
function g3Prim(){if(G3G.ok)return G3G;const T=THREE;Object.assign(G3G,{ok:1,
  cyl:(rt,rb,h,s=8)=>{const k='c'+rt+'|'+rb+'|'+h+'|'+s;return G3G[k]||(G3G[k]=new T.CylinderGeometry(rt,rb,h,s,1))},
  sph:(r,w=10,h=8)=>{const k='s'+r+'|'+w+'|'+h;return G3G[k]||(G3G[k]=new T.SphereGeometry(r,w,h))},
  hs:(r,th=.55,ps=0,pl=Math.PI*2)=>{const k='h'+r+'|'+th+'|'+ps+'|'+pl;return G3G[k]||(G3G[k]=new T.SphereGeometry(r,14,8,ps,pl,0,Math.PI*th))},
  box:(x,y,z)=>{const k='b'+x+'|'+y+'|'+z;return G3G[k]||(G3G[k]=new T.BoxGeometry(x,y,z))},
  cone:(r,h,s=6)=>{const k='k'+r+'|'+h+'|'+s;return G3G[k]||(G3G[k]=new T.ConeGeometry(r,h,s))},
  tor:(r,t,a=Math.PI*2)=>{const k='t'+r+'|'+t+'|'+a;return G3G[k]||(G3G[k]=new T.TorusGeometry(r,t,5,12,a))}});return G3G}
function g3Tex(w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t}
function g3Lum(hex){const c=new THREE.Color(hex);return .3*c.r+.59*c.g+.11*c.b}
/* ---------- moteur ---------- */
function g3Init(){
  if(G3.r)return !G3.fail;if(!g3Load()){G3.fail=true;return false}
  const T=THREE;let r;
  try{r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});if(!r.getContext())throw 0}catch(e){G3.fail=true;return false}
  r.domElement.className='g3c';r.outputColorSpace=T.SRGBColorSpace;r.setClearColor(0x0d1b2c);
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();G3.fail=true;g3Hide();try{toast('⚙️ La vue 3D réelle s’est coupée : retour à la vue dessinée')}catch(_){}});
  G3.r=r;G3.scene=new T.Scene();G3.cam=new T.PerspectiveCamera(40,1,.25,700);
  const d=new Uint8Array([95,175,255]),gm=new T.DataTexture(d,3,1,T.RedFormat);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;G3.grad=gm;
  G3.toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:gm});
  G3.outM=new T.MeshBasicMaterial({color:0x14141c,side:T.BackSide});
  G3.outM.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\n transformed+=normalize(objectNormal)*0.022;')};
  G3.outHero=new T.MeshBasicMaterial({color:0xFFC928,side:T.BackSide});G3.outHero.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\n transformed+=normalize(objectNormal)*0.045;')};
  g3World();return true}
function g3Turf(){return ui.match&&ui.match.indoor?'#B98A55':turfCol()}
/* ---------- décor : terrain, buts, tribunes, club-house, projecteurs, arbres ---------- */
function g3PitchTex(turf,u8){const S2=36;return g3Tex(Math.round(RPL*S2),Math.round(RPW*S2),(c,w,h)=>{
  const tc=new THREE.Color(turf),lt='#'+tc.clone().offsetHSL(0,0,.045).getHexString(),dk='#'+tc.clone().offsetHSL(0,0,-.045).getHexString();
  for(let k=0;k<10;k++){c.fillStyle=k%2?dk:lt;c.fillRect(w*k/10,0,w/10+1,h)}
  c.globalAlpha=.06;for(let i=0;i<2500;i++){c.fillStyle=i%2?'#fff':'#000';c.fillRect(Math.random()*w,Math.random()*h,2,2)}c.globalAlpha=1;
  c.strokeStyle='#fff';c.lineWidth=.075*S2*1.4;c.strokeRect(2,2,w-4,h-4);
  c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();
  if(!u8){[.25,.75].forEach(f=>{c.beginPath();c.moveTo(w*f,0);c.lineTo(w*f,h);c.stroke()});
    [0,1].forEach(e=>{const X=e?w:0,d=e?-1:1;c.beginPath();c.arc(X,h/2,12*S2,-Math.PI/2,Math.PI/2,e===1);c.stroke();
      c.setLineDash([.9*S2,.9*S2]);c.beginPath();c.arc(X,h/2,15*S2,-Math.PI/2,Math.PI/2,e===1);c.stroke();c.setLineDash([]);
      c.fillStyle='#fff';c.beginPath();c.arc(X+d*5.5*S2,h/2,.15*S2,0,7);c.fill()})}
  else{c.setLineDash([.8*S2,.8*S2]);[.18,.82].forEach(f=>{c.beginPath();c.moveTo(w*f,0);c.lineTo(w*f,h);c.stroke()});c.setLineDash([])}
  c.fillStyle='#fff';c.beginPath();c.arc(w/2,h/2,.2*S2,0,7);c.fill()})}
function g3NetTex(){return G3.netT||(G3.netT=(()=>{const t=g3Tex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=3;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16,h);c.stroke();c.beginPath();c.moveTo(0,i*16);c.lineTo(w,i*16);c.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})())}
function g3Goal(X,zc,u8){const T=THREE,P=g3Prim(),d=X?1:-1,gw=u8?1:RGW/2,gh=u8?1:RGH,dp=u8?.8:1.2,b=new G3B(),wt='#ffffff',wd='#3b2a1c';
  const z1=zc-gw,z2=zc+gw;
  b.add(P.box(.07,gh,.07),g3MX(X,gh/2,-z1),wt).add(P.box(.07,gh,.07),g3MX(X,gh/2,-z2),wt).add(P.box(.07,.07,gw*2+.07),g3MX(X,gh,-zc),wt);
  b.add(P.box(.04,.46*(u8?.6:1),gw*2),g3MX(X+d*dp,.23*(u8?.6:1),-zc),wd);
  [z1,z2].forEach(z=>{b.add(P.box(dp,.46*(u8?.6:1),.04),g3MX(X+d*dp/2,.23*(u8?.6:1),-z),wd);b.add(P.box(.04,gh*.8,.04),g3MX(X+d*dp,gh*.4,-z),wt);b.add(P.box(dp,.04,.04),g3MX(X+d*dp/2,gh*.9,-z),wt)});
  const frame=new T.Mesh(b.geo(false),G3.toon);
  const nm=new T.MeshBasicMaterial({map:g3NetTex(),transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.75});
  const back=new T.PlaneGeometry(gw*2,gh*.8,10,6);back.rotateY(Math.PI/2);back.translate(X+d*dp,gh*.4,-zc);
  const bt=back.attributes.uv;for(let i=0;i<bt.count;i++)bt.setXY(i,bt.getX(i)*gw*2/.3,bt.getY(i)*gh*.8/.3);
  const net=new T.Mesh(back,nm.clone());net.material.map=g3NetTex();
  const top=new T.PlaneGeometry(dp,gw*2,2,4);top.rotateX(-Math.PI/2);top.rotateY(0);top.translate(X+d*dp/2,gh*.95,-zc);const tu=top.attributes.uv;for(let i=0;i<tu.count;i++)tu.setXY(i,tu.getX(i)*dp/.3,tu.getY(i)*gw*2/.3);
  const sides=[z1,z2].map(z=>{const g=new T.PlaneGeometry(dp,gh*.85,2,3);g.translate(X+d*dp/2,gh*.42,-z);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*dp/.3,u.getY(i)*gh/.3);return new T.Mesh(g,nm)});
  const grp=new T.Group();grp.add(frame,net,new T.Mesh(top,nm),...sides);
  const base=Float32Array.from(back.attributes.position.array);
  return {grp,net,base,X,zc,d,gw,gh,dp,rip:-1}}
function g3NetRip(G,t){const P=G.net.geometry.attributes.position;if(G.rip<0){if(G.dirty){P.array.set(G.base);P.needsUpdate=true;G.dirty=false}return}
  const e=(t-G.rip)/900;if(e>1){G.rip=-1;return}const amp=Math.sin(Math.min(1,e*2.2)*Math.PI)*(1-e)*.55+.25*Math.sin(e*18)*(1-e)*.3;
  for(let i=0;i<P.count;i++){const y=G.base[i*3+1],z=G.base[i*3+2],u=1-Math.min(1,Math.hypot((-z-G.hz)/G.gw,(y-G.hy)/(G.gh*.6)));P.setX(i,G.base[i*3]+G.d*amp*Math.max(0,u))}P.needsUpdate=true;G.dirty=true}
function g3Big(){const M=ui.match;return !!(M&&M.wnBig)}
function g3Rows(){return g3Big()?12:6+Math.max(1,typeof clubLvl==='function'?clubLvl('tribune'):1)}
function g3Empty(){if(g3Big())return 0;const l=typeof clubLvl==='function'?clubLvl('tribune'):1;return clamp(Math.round(10-(45+15*l)/10),0,6)}
function g3Stand(){const T=THREE,P=g3Prim(),b=new G3B(),club=S.teams[0].color,grey='#5b6676',grey2='#475262',NR=g3Rows(),CL=k=>typeof clubLvl==='function'?clubLvl(k):1;
  for(let k=0;k<NR;k++){const z=RPW+6+k*1.25,y=.35+k*.85;b.add(P.box(RPL+16,y*2,1.25),g3MX(RPL/2,y,-(z)),k%2?grey:grey2);b.add(P.box(RPL+15,.12,.4),g3MX(RPL/2,y*2+.06,-(z-.35)),k%2?club:shade(club,.75))}
  b.add(P.box(RPL+18,.3,10),g3MX(RPL/2,13.6,-(RPW+10.2),-.06,0,0),'#e9edf2');for(let i=0;i<=6;i++)b.add(P.box(.3,13.6,.3),g3MX(-1+i*(RPL+2)/6,6.8,-(RPW+14.7)),'#9aa3ae');b.add(P.box(RPL+18,13.6,.2),g3MX(RPL/2,6.8,-(RPW+14.9)),'#3b4554');
  for(let k=0;k<4;k++){const x=RPL+6+k*1.25,y=.35+k*.85;b.add(P.box(1.25,y*2,RPW+6),g3MX(x,y,-RPW/2),k%2?grey:grey2)}
  /* club-house derrière le but gauche */
  b.add(P.box(5,4,16),g3MX(-11,2,-RPW/2),'#d9c9a8');b.add(P.box(5.6,.4,17),g3MX(-11,4.2,-RPW/2),'#8a3b2a');
  for(let i=0;i<5;i++)b.add(P.box(.1,1.2,1.6),g3MX(-8.45,2.2,-(RPW/2-6+i*3)),'#9fd3ff');
  b.add(P.box(.12,2,1.4),g3MX(-8.45,1,-(RPW/2)),'#6b4a2e');
  if(CL('clubhouse')>=2){b.add(P.box(4.4,3,12),g3MX(-11,5.9,-RPW/2),'#e6d8bb');b.add(P.box(5,.35,13),g3MX(-11,7.5,-RPW/2),'#8a3b2a');for(let i=0;i<4;i++)b.add(P.box(.1,1,1.6),g3MX(-8.75,5.9,-(RPW/2-4.5+i*3)),'#9fd3ff')}
  if(CL('clubhouse')>=3){b.add(P.cyl(.08,.08,5,5),g3MX(-11,10.2,-RPW/2),'#cccccc');b.add(P.box(.05,1.3,2.2),g3MX(-11,12,-(RPW/2+1.1)),club)}
  if(CL('buvette')>=1){b.add(P.box(3,2.2,2.4),g3MX(RPL+5,1.1,-(RPW+3.5)),'#F2A541');b.add(P.box(3.6,.3,3),g3MX(RPL+5,2.35,-(RPW+3.5)),'#E0182D')}
  if(CL('boutique')>=1){b.add(P.box(3,2.2,2.4),g3MX(-5,1.1,-(RPW+3.5)),club);b.add(P.box(3.6,.3,3),g3MX(-5,2.35,-(RPW+3.5)),'#2B3A4F')}
  if(ui.match&&ui.match.indoor){[-.12,RPW+.12].forEach(z=>b.add(P.box(RPL,.4,.14),g3MX(RPL/2,.2,-z),'#B5793F'));b.add(P.box(RPL+30,16,.5),g3MX(RPL/2,8,-(RPW+22)),'#5a6a80');b.add(P.box(.5,16,RPW+50),g3MX(-22,8,-RPW/2),'#56657a');b.add(P.box(.5,16,RPW+50),g3MX(RPL+22,8,-RPW/2),'#56657a')}
  /* bancs de touche */
  [RPL/2-9,RPL/2+9].forEach(x=>{b.add(P.box(5,.08,1.2),g3MX(x,2.1,-(RPW+2.6)),'#cfd8e3');b.add(P.box(5,2.1,.08),g3MX(x,1.05,-(RPW+3.2)),'#cfd8e3');b.add(P.box(4.6,.45,.45),g3MX(x,.45,-(RPW+2.85)),'#3c4656')});
  /* projecteurs */
  [[-9,-9],[RPL+9,-9],[-9,RPW+17],[RPL+9,RPW+17]].concat(CL('lights')>=3||g3Big()?[[RPL/2,-11],[RPL/2,RPW+19]]:[]).forEach(([x,z])=>{b.add(P.cyl(.22,.32,22,6),g3MX(x,11,-z),'#8f99a6');b.add(P.box(3,1.6,.4),g3MX(x,22.4,-z,0,Math.atan2(RPL/2-x,(z-RPW/2))+Math.PI,0),'#dfe6ee')});
  const m=new T.Mesh(b.geo(false),G3.toon);
  /* panneaux pub + nom du club */
  const nm=S.teams[0].name.toUpperCase(),H=heroP&&heroP();
  const adT=g3Tex(2048,64,(c,w,h)=>{const items=[['ALLEZ '+nm+' !',club,'#fff'],['HOCKEY JUNIOR','#111','#FFC928'],[H&&S.heroMode?'⭐ '+first(H).toUpperCase()+' ⭐':'FAIR-PLAY','#fff',club],['GO GO GO !','#1E9E68','#fff']];if(typeof spName==='function'&&spName())items.splice(1,0,['💼 '+spName(),'#FFD23F','#111'],[spName(),'#111','#FFD23F']);
    const n=8;for(let i=0;i<n;i++){const it=items[i%items.length];c.fillStyle=it[1];c.fillRect(i*w/n,0,w/n,h);c.fillStyle=it[2];c.font='900 34px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(it[0],i*w/n+w/n/2,h/2+2,w/n-16)}});
  const adM=new T.MeshBasicMaterial({map:adT});const ads=new T.Group();
  const a1=new T.Mesh(new T.PlaneGeometry(RPL+10,.75),adM);a1.position.set(RPL/2,.38,-(RPW+4.6));a1.rotation.y=0;ads.add(a1);
    [[-3.5,1],[RPL+3.5,-1]].forEach(([x,s])=>{const a=new T.Mesh(new T.PlaneGeometry(RPW+4,.75),adM);a.position.set(x,.38,-RPW/2);a.rotation.y=s*Math.PI/2;ads.add(a)});
  const sg=g3Tex(512,96,(c,w,h)=>{c.fillStyle=club;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='900 52px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(nm,w/2,h/2+3,w-20)});
  const sign=new T.Mesh(new T.PlaneGeometry(10,1.9),new T.MeshBasicMaterial({map:sg}));sign.position.set(-8.4,3.3,-RPW/2);sign.rotation.y=Math.PI/2;
  const grp=new T.Group();grp.add(m,ads,sign);return grp}
function g3Trees(){const T=THREE,P=g3Prim(),b=new G3B();b.add(P.cyl(.25,.3,2,5),g3MX(0,1,0),'#6b4a2e').add(P.cone(2.2,5,7),g3MX(0,4.2,0),'#2f6b3a').add(P.cone(1.7,3.6,7),g3MX(0,6.3,0),'#3d8248');
  const im=new T.InstancedMesh(b.geo(false),G3.toon,64),m=new T.Matrix4();let n=0;
  for(let i=0;i<64;i++){const a=i/64*Math.PI*2+Math.sin(i*7.3)*.05,rx=48+Math.sin(i*3.1)*6,rz=42+Math.cos(i*2.3)*6,x=RPL/2+Math.cos(a)*rx,z=RPW/2+Math.sin(a)*rz,s=.8+((i*37)%10)/14;
    m.compose(G3V(x,0,-z),new T.Quaternion().setFromEuler(new T.Euler(0,i,0)),G3V(s,s*(.9+((i*13)%7)/12),s));im.setMatrixAt(n++,m)}im.count=n;return im}
function g3Sky(night){const T=THREE,g=new T.SphereGeometry(400,24,12),P=g.attributes.position,cols=[];const top=new T.Color(night?'#030817':'#3d86d6'),hor=new T.Color(night?'#1a2a52':'#cfe9ff'),bot=new T.Color(night?'#0b1224':'#6e8f6e');
  for(let i=0;i<P.count;i++){const y=P.getY(i)/400,c=y>0?hor.clone().lerp(top,Math.pow(y,.6)):hor.clone().lerp(bot,Math.min(1,-y*6));cols.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));m.position.set(RPL/2,0,-RPW/2);m.renderOrder=-10;
  if(night){const pts=[];for(let i=0;i<300;i++){const a=Math.random()*Math.PI*2,e=.15+Math.random()*1.2;pts.push(Math.cos(a)*Math.cos(e)*380,Math.sin(e)*380,Math.sin(a)*Math.cos(e)*380)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(pts,3));m.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false})))}
  return m}
function g3Dot(){return G3.dotT||(G3.dotT=g3Tex(64,64,(c,w,h)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}))}
function g3Crowd(){const T=THREE,P=g3Prim(),b1=new G3B(),b2=new G3B();b1.add(P.cyl(.2,.24,.62,6),g3MX(0,.31,0),'#ffffff');b1.add(P.cyl(.05,.05,.4,4),g3MX(.27,.55,0,0,0,-.5),'#ffffff').add(P.cyl(.05,.05,.4,4),g3MX(-.27,.55,0,0,0,.5),'#ffffff');b2.add(P.sph(.16,8,6),g3MX(0,.8,0),'#ffffff');
  const seats=[];const NR=g3Rows(),EM=g3Empty();for(let k=0;k<NR;k++)for(let i=0;i<70;i++){if(((i*7+k*13)%10)<EM)continue;seats.push([-7+i*(RPL+14)/70,.7+k*1.7,RPW+6.2+k*1.25])}
  for(let k=0;k<4;k++)for(let i=0;i<34;i++){if(((i*5+k*11)%10)<5)continue;seats.push([RPL+6.2+k*1.25,.7+k*1.7,-2+i*(RPW+4)/34,1])}
  const n=seats.length,bm=new T.InstancedMesh(b1.geo(false),G3.toon,n),hm=new T.InstancedMesh(b2.geo(false),G3.toon,n);
  const club=new T.Color(S.teams[0].color),oc=new T.Color(ui.match&&ui.match.opp?ui.match.opp.color:'#888'),c=new T.Color();
  seats.forEach((s,i)=>{if(i%5===0)c.copy(oc);else if(i%2)c.copy(club);else c.setHSL((i*47%360)/360,.5,.55);bm.setColorAt(i,c);c.set(SKINX[i%SKINX.length]);hm.setColorAt(i,c)});
  bm.instanceMatrix.setUsage(T.DynamicDrawUsage);hm.instanceMatrix.setUsage(T.DynamicDrawUsage);const g=new T.Group();g.add(bm,hm);return {g,bm,hm,seats}}
function g3CrowdTick(t,dt){const C=G3.crowd;if(!C)return;if(G3.q<2&&(G3.fr++)%2)return;const m=G3.m4||(G3.m4=new THREE.Matrix4()),q=G3.q4||(G3.q4=new THREE.Quaternion()),v=G3.v4||(G3.v4=new THREE.Vector3()),one=G3V(1,1,1);
  const ch=L3.cheer||0,olaX=((t/2600)%1.6)-.3,olaOn=ch>.3||((t/1000)%25)<6,yaw=new THREE.Euler();
  C.seats.forEach((s,i)=>{const u=s[3]?.9:(s[0]+7)/(RPL+14);let lift=Math.abs(Math.sin(t/300+i))*.05;if(olaOn){const dd=Math.abs(u-olaX);if(dd<.08)lift+=(1-dd/.08)*(.55+ch*.3)}if(ch>.2)lift+=Math.abs(Math.sin(t/120+i*1.7))*ch*.35;
    yaw.set(0,s[3]?-Math.PI/2:Math.PI,0);q.setFromEuler(yaw);v.set(s[0],s[1]+lift,-s[2]);m.compose(v,q,one);C.bm.setMatrixAt(i,m);C.hm.setMatrixAt(i,m)});
  C.bm.instanceMatrix.needsUpdate=true;C.hm.instanceMatrix.needsUpdate=true}
function g3World(){const T=THREE,sc=G3.scene,u8=isU8(),M=ui.match,hr=new Date().getHours();
  while(sc.children.length)sc.remove(sc.children[0]);G3.figs={};
  const night=!!(M&&M.indoor)||!!(M&&(M.special==='euro'||M.special==='world'||M.special==='nat'||M.special==='boss'||M.wnBig))||hr>=18||hr<7||!!(S.club&&S.club.night&&typeof clubLvl==='function'&&clubLvl('lights')>=2);G3.night=night;G3.wKey=g3WKey();
  sc.fog=new T.Fog(night?0x0b1430:0xbcd8f0,140,420);
  sc.add(new T.HemisphereLight(night?0x8ea6d8:0xdff1ff,night?0x1c2a1c:0x4d6b3a,night?.9:1.15));
  const sun=new T.DirectionalLight(0xffffff,night?1.3:1.7);sun.position.set(RPL/2-18,30,14);sun.target.position.set(RPL/2,0,-RPW/2);sc.add(sun,sun.target);
  sc.add(g3Sky(night));
  const tc=new T.Color(g3Turf());const gr=new T.Mesh(new T.PlaneGeometry(260,260),new T.MeshLambertMaterial({color:night?0x1d3b24:0x4c7a3f}));gr.rotation.x=-Math.PI/2;gr.position.set(RPL/2,-.03,-RPW/2);sc.add(gr);
  const ro=new T.Mesh(new T.PlaneGeometry(RPL+16,RPW+12),new T.MeshLambertMaterial({color:tc.clone().offsetHSL(0,-.05,-.12)}));ro.rotation.x=-Math.PI/2;ro.position.set(RPL/2,-.015,-RPW/2);sc.add(ro);
  const pt=g3PitchTex(g3Turf(),u8);pt.anisotropy=Math.min(8,G3.r.capabilities.getMaxAnisotropy());const pm=new T.Mesh(new T.PlaneGeometry(RPL,RPW),new T.MeshLambertMaterial({map:pt}));pm.rotation.x=-Math.PI/2;pm.position.set(RPL/2,0,-RPW/2);sc.add(pm);
  G3.goals=[];(u8?[RPW*.25,RPW*.75]:[RGZ]).forEach(zc=>[0,RPL].forEach(X=>{const G=g3Goal(X,zc,u8);G.hz=zc;G.hy=G.gh*.4;G3.goals.push(G);sc.add(G.grp)}));
  sc.add(g3Stand());sc.add(g3Trees());
  G3.crowd=g3Crowd();sc.add(G3.crowd.g);G3.fr=0;
  if(night){const lg=new T.SpriteMaterial({map:g3Dot(),color:0xfff6d8,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
    [[-9,-9],[RPL+9,-9],[-9,RPW+17],[RPL+9,RPW+17]].forEach(([x,z])=>{const s=new T.Sprite(lg);s.position.set(x,22.6,-z);s.scale.set(9,9,1);sc.add(s)})}
  /* balle, traînée, ombres, particules */
  const P=g3Prim();G3.ball=new T.Mesh(P.sph(.11,14,10),new T.MeshToonMaterial({color:0xFFE14D,gradientMap:G3.grad,emissive:0x332800}));sc.add(G3.ball);
  const tg=new T.BufferGeometry();G3.trN=14;tg.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(G3.trN*2*3),3));tg.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(G3.trN*2*3),3));
  const ti=[];for(let i=0;i<G3.trN-1;i++){const a=i*2;ti.push(a,a+1,a+2,a+1,a+3,a+2)}tg.setIndex(ti);
  G3.trail=new T.Mesh(tg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));G3.trail.frustumCulled=false;sc.add(G3.trail);G3.trP=[];
  const sh=new T.PlaneGeometry(1,1);sh.rotateX(-Math.PI/2);G3.shad=new T.InstancedMesh(sh,new T.MeshBasicMaterial({map:g3Dot(),color:0x000000,transparent:true,opacity:.42,depthWrite:false}),48);G3.shad.frustumCulled=false;G3.shad.renderOrder=1;sc.add(G3.shad);
  G3.pts=g3PartsInit();sc.add(G3.pts.obj);
  G3.ringG=new T.RingGeometry(.4,.52,28);G3.ringG.rotateX(-Math.PI/2);G3.ringM={};
  G3.auraG=new T.CylinderGeometry(.55,.62,2.4,20,1,true);G3.auraG.translate(0,1.2,0);
  G3.auraT=g3Tex(4,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,.9)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  G3.bench=null}
function g3WKey(){return [typeof spName==='function'&&spName(),!!(ui.match&&ui.match.indoor),JSON.stringify(S.club||{}),g3Big(),isU8(),g3Turf(),S.teams[0].name,S.teams[0].color,ui.match&&ui.match.opp&&ui.match.opp.color,ui.match&&ui.match.special,S.heroMode&&S.hero].join('|')}
/* ---------- particules (étincelles, feux d'artifice, aura) ---------- */
function g3PartsInit(){const T=THREE,N=700,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(N*3),3));g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(N*3),3));
  const obj=new T.Points(g,new T.PointsMaterial({size:.32,map:g3Dot(),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,sizeAttenuation:true}));obj.frustumCulled=false;return {obj,N,list:[]}}
function g3Burst(x,y,z,n,col,sp,life,grav=4){const L=G3.pts&&G3.pts.list;if(!L)return;const c=new THREE.Color(col);for(let i=0;i<n&&L.length<G3.pts.N;i++){const a=Math.random()*Math.PI*2,e=Math.random()*Math.PI-.3,v=sp*(.4+Math.random()*.6);
  L.push({x,y,z,vx:Math.cos(a)*Math.cos(e)*v,vy:Math.sin(e)*v+sp*.3,vz:Math.sin(a)*Math.cos(e)*v,l:life*(.6+Math.random()*.4),L:life,c:c.clone().offsetHSL((Math.random()-.5)*.08,0,0),g:grav})}}
function g3Fireworks(){const cols=[S.teams[0].color,'#FFD21F','#ffffff','#ff5aa5','#6FD3FF'];for(let k=0;k<5;k++)setTimeout(()=>{if(!G3.pts)return;const x=8+Math.random()*(RPL-16),z=RPW+18+Math.random()*10;g3Burst(x,16+Math.random()*7,z,70,cols[k%cols.length],9,1.6,5);try{SND.whoosh&&k%2===0&&SND.whoosh()}catch(e){}},k*380)}
function g3PartsTick(dt){const Pp=G3.pts;if(!Pp)return;const L=Pp.list,pos=Pp.obj.geometry.attributes.position,col=Pp.obj.geometry.attributes.color;let n=0;
  for(let i=L.length-1;i>=0;i--){const p=L[i];p.l-=dt;if(p.l<=0){L.splice(i,1);continue}p.vy-=p.g*dt;p.vx*=.985;p.vz*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.03){p.y=.03;p.vy*=-.3}}
  for(const p of L){const k=Math.min(1,p.l/p.L*1.6);pos.setXYZ(n,p.x,p.y,-p.z);col.setXYZ(n,p.c.r*k,p.c.g*k,p.c.b*k);n++}
  for(let i=n;i<Pp.N&&i<n+8;i++)pos.setXYZ(i,0,-50,0);Pp.obj.geometry.setDrawRange(0,n);pos.needsUpdate=true;col.needsUpdate=true}
/* ---------- joueurs : squelette articulé, tête, cheveux, crosse ---------- */
const G3BN=['root','pelvis','chest','head','uaR','faR','uaL','faL','thR','shR','thL','shL','stick'];
const G3BP=[[0,0,0],[0,.70,0],[0,.80,0],[0,1.19,0],[-.19,1.11,0],[-.19,.89,0],[.19,1.11,0],[.19,.89,0],[-.09,.70,0],[-.09,.39,0],[.09,.70,0],[.09,.39,0],[-.04,.99,.24]];
const G3PAR=[-1,0,1,2,2,4,2,6,1,8,1,10,2];
function g3Hair(b,st,hc,skin,P){const H=3,hy=1.37,R=.172,M=(x,y,z,rx,ry,rz,sx,sy,sz)=>g3MX(x,y,z,rx,ry,rz,sx,sy,sz),cap=(th=.42,s=1.05)=>{b.add(P.hs(R,th),M(0,hy,-.005,-.22,0,0,s,s,s),hc,H);b.add(P.hs(R,.64,Math.PI,Math.PI),M(0,hy,-.005,0,0,0,s,s,s),hc,H)};
  const lr=(n,f)=>{for(let i=0;i<n;i++)f(i,n)};
  switch(st){
    case 0:cap();lr(8,(i,n)=>{const a=i/n*Math.PI*2;b.add(P.cone(.05,.16,5),M(Math.cos(a)*.1,hy+.14,Math.sin(a)*.1-.02,Math.sin(a)*.6,0,-Math.cos(a)*.6),hc,H)});b.add(P.cone(.05,.18,5),M(0,hy+.19,0),hc,H);break;
    case 1:cap();b.add(P.box(.26,.07,.12),M(.03,hy+.11,.11,.5,0,-.25),hc,H);break;
    case 2:cap(.5);lr(16,(i,n)=>{const a=i/n*Math.PI*2,r=i%2?.12:.08;b.add(P.sph(.065,6,5),M(Math.cos(a)*r,hy+.12+(i%3)*.02,Math.sin(a)*r-.02),hc,H)});break;
    case 3:cap();b.add(P.box(.33,.36,.07),M(0,hy-.1,-.13),hc,H);b.add(P.box(.06,.3,.12),M(-.155,hy-.07,-.02),hc,H);b.add(P.box(.06,.3,.12),M(.155,hy-.07,-.02),hc,H);break;
    case 4:cap();lr(10,(i,n)=>{const a=i/n*Math.PI*2;b.add(P.cone(.05,.26,5),M(Math.cos(a)*.08,hy+.2,Math.sin(a)*.08-.03,Math.sin(a)*.35,0,-Math.cos(a)*.35),hc,H)});break;
    case 5:cap();b.add(P.sph(.04),M(0,hy+.04,-.17),hc,H);b.add(P.cone(.07,.34,7),M(0,hy-.14,-.2,Math.PI-.25,0,0),hc,H);break;
    case 6:cap();b.add(P.sph(.08,8,6),M(-.14,hy+.12,-.02),hc,H);b.add(P.sph(.08,8,6),M(.14,hy+.12,-.02),hc,H);break;
    case 7:b.add(P.hs(R,.4),M(0,hy,-.005,-.22,0,0,1.01,1.01,1.01),shade(hc,.8),H);b.add(P.hs(R,.6,Math.PI,Math.PI),M(0,hy,0,0,0,0,1.01,1.01,1.01),shade(hc,.8),H);lr(5,i=>b.add(P.cone(.045,.17,4),M(0,hy+.17-Math.abs(i-2)*.025,.08-i*.06,-.4+i*.2,0,0),hc,H));break;
    case 8:b.add(P.hs(R,.4),M(0,hy,-.005,-.22,0,0,1.01,1.01,1.01),hc,H);b.add(P.hs(R,.6,Math.PI,Math.PI),M(0,hy,0,0,0,0,1.01,1.01,1.01),hc,H);break;
    case 9:b.add(P.sph(.25,10,8),M(0,hy+.07,-.04),hc,H);break;
    case 10:cap();b.add(P.sph(.1,8,6),M(0,hy+.15,.09,0,0,0,1,.7,1.5),hc,H);break;
    case 11:cap();lr(11,(i,n)=>{const a=Math.PI*.15+i/(n-1)*Math.PI*.7;b.add(P.cyl(.025,.025,.3,4),M(Math.cos(a)*.16,hy-.13,-Math.sin(a)*.16),hc,H)});break;
    case 12:b.add(P.hs(R,.43),M(0,hy+.005,0,-.05,0,0,1.07,1.05,1.07),hc,H);b.add(P.hs(R,.6,Math.PI,Math.PI),M(0,hy,0,0,0,0,1.07,1.05,1.07),hc,H);break;
    case 13:cap();b.add(P.sph(.09,8,6),M(0,hy+.17,-.09),hc,H);break;
    case 14:cap();b.add(P.box(.33,.22,.07),M(0,hy-.04,-.13),hc,H);b.add(P.box(.06,.2,.1),M(-.155,hy-.03,-.02),hc,H);b.add(P.box(.06,.2,.1),M(.155,hy-.03,-.02),hc,H);break;
    case 15:cap();[-1,1].forEach(s=>lr(5,i=>b.add(P.sph(.045,6,5),M(s*.1,hy-.08-i*.065,-.14),hc,H)));break;
    case 16:cap(.44,1.07);b.add(P.box(.07,.22,.26),M(-.16,hy-.06,-.02),hc,H);b.add(P.box(.07,.22,.26),M(.16,hy-.06,-.02),hc,H);b.add(P.box(.3,.22,.07),M(0,hy-.06,-.14),hc,H);break;
    case 17:cap();[-1,1].forEach(s=>{b.add(P.sph(.035),M(s*.17,hy+.04,-.05),hc,H);b.add(P.cone(.06,.26,6),M(s*.26,hy-.05,-.05,0,0,s*(Math.PI/2+.6)),hc,H)});break;
    case 18:cap();lr(3,i=>b.add(P.cone(.045,.16,4),M(-.06+i*.06,hy+.15,.11,.9,0,(i-1)*.3),hc,H));break;
    case 19:cap();b.add(P.sph(.04),M(0,hy+.15,-.12),hc,H);b.add(P.cone(.07,.36,7),M(0,hy+.02,-.25,Math.PI-.7,0,0),hc,H);break;
    case 20:cap();lr(10,(i,n)=>{const a=i*2.4;b.add(P.sph(.06,6,5),M(Math.cos(a)*.11,hy+.12+Math.sin(i*1.7)*.03,Math.sin(a)*.11-.02),hc,H)});break;
    case 21:cap();b.add(P.box(.07,.26,.1),M(-.155,hy-.04,.06),hc,H);b.add(P.box(.07,.26,.1),M(.155,hy-.04,.06),hc,H);b.add(P.box(.3,.2,.07),M(0,hy-.04,-.13),hc,H);break;
    default:b.add(P.hs(R,.36),M(0,hy+.02,-.01,-.15,0,0,1.06,1.15,1.06),hc,H);b.add(P.hs(R,.6,Math.PI,Math.PI),M(0,hy,0,0,0,0,1.01,1,1.01),shade(hc,.7),H)}}
function g3FigGeo(o){const P=g3Prim(),b=new G3B(),L=lookParts(o),gk=!!o.gk&&!isU8(),sk=L.skin,jer=L.jersey,shorts=gk?'#1f2a38':shade(o.color,.42),sock=L.sock,shoe=L.shoe,stc=L.stickC,M=g3MX;
  const bx=L.bd==='thin'?.9:L.bd==='big'?1.13:1;
  /* jambes */
  [[8,9,-.09],[10,11,.09]].forEach(([th,sh,x])=>{b.add(P.cyl(.062,.055,.31,7),M(x,.545,0),sk,th);b.add(P.cyl(.085*bx,.08*bx,.15,7),M(x,.64,0),shorts,th);
    if(gk){b.add(P.box(.17,.42,.15),M(x,.21,.03),'#f2f5f8',sh);b.add(P.box(.15,.1,.26),M(x,.05,.05),'#e7edf4',sh);b.add(P.box(.03,.4,.02),M(x,.21,.11),o.color,sh)}
    else{b.add(P.cyl(.055,.047,.3,7),M(x,.22,0),sock,sh);b.add(P.box(.1,.07,.22),M(x,.035,.04),shoe,sh);b.add(P.box(.104,.02,.05),M(x,.07,.12),'#ffffff',sh)}});
  b.add(P.box(.29*bx,.15,.19*bx),M(0,.69,0),shorts,1);
  /* tronc */
  b.add(P.cyl(.155*bx,.14*bx,.42,10),M(0,.96,0,0,0,0,1,1,.78),jer,2);b.add(P.sph(.155*bx,10,6),M(0,1.16,0,0,0,0,1,.45,.78),jer,2);
  b.add(P.box(.18,.03,.02),M(0,1.12,.105),shade(jer==='#fff'?'#888':jer,.6),2);
  if(gk)b.add(P.box(.36*bx,.34,.27),M(0,.98,0),'#e7edf4',2);
  b.add(P.cyl(.05,.055,.07,6),M(0,1.2,0),sk,3);
  /* tête */
  b.add(P.sph(.17,14,11),M(0,1.37,0),sk,3);
  [-1,1].forEach(s=>{b.add(P.sph(.04,6,5),M(s*.168,1.36,0),sk,3);
    b.add(P.sph(.032,8,6),M(s*.062,1.385,.152,0,0,0,1,1.3,.6),'#1b1b22',3);b.add(P.sph(.019,6,4),M(s*.062,1.38,.166,0,0,0,1,1.2,.5),L.eye,3);b.add(P.sph(.011,5,4),M(s*.062+.011,1.4,.174),'#ffffff',3);
    b.add(P.box(.06,.014,.02),M(s*.062,1.44,.16,0,0,s*(L.brow==='thick'?-.12:-.05)),shade(L.hair,.8),3);
    if(L.blush)b.add(P.sph(.025,6,4),M(s*.1,1.33,.135,0,0,0,1,.6,.3),'#f28b9a',3)});
  b.add(P.box(.055,.016,.02),M(0,1.295,.16),'#7a2c2c',3);b.add(P.sph(.018,6,4),M(0,1.345,.168),shade(sk,.88),3);
  if(gk){b.add(P.hs(.205,.36),M(0,1.39,-.01,-.15),o.color,3);b.add(P.hs(.205,.66,Math.PI,Math.PI),M(0,1.39,-.01),o.color,3);for(let i=0;i<4;i++)b.add(P.box(.3,.012,.012),M(0,1.29+i*.045,.2),'#d8dde3',3);[-.07,0,.07].forEach(x=>b.add(P.box(.012,.2,.012),M(x,1.35,.205),'#d8dde3',3))}
  else{g3Hair(b,L.style|0,L.hair,sk,P);
    if(L.acc==='band'||L.acc==='bandwrist')b.add(P.cyl(.178,.178,.035,14,1,true),M(0,1.43,0,-.15,0,0),L.accC,3);
    if(L.acc==='glasses'){[-1,1].forEach(s=>b.add(P.tor(.038,.008),M(s*.062,1.385,.17),'#222',3));b.add(P.box(.03,.008,.008),M(0,1.39,.17),'#222',3)}}
  /* bras */
  [[4,5,-.19],[6,7,.19]].forEach(([ua,fa,x])=>{b.add(P.sph(.058,7,6),M(x,1.11,0),jer,ua);b.add(P.cyl(.052,.045,.12,7),M(x,1.04,0),jer,ua);b.add(P.cyl(.042,.038,.12,6),M(x,.95,0),sk,ua);
    b.add(P.cyl(.04,.035,.2,6),M(x,.79,0),gk?'#f2f5f8':sk,fa);b.add(P.sph(gk?.07:.045,7,6),M(x,.665,0,0,0,0,1,1.1,1),gk?(x<0?'#f2f5f8':'#e74c3c'):'#2b2b2b',fa);
    if(L.acc==='wrist'||L.acc==='bandwrist')b.add(P.cyl(.045,.045,.04,6),M(x,.72,0),L.accC,fa)});
  /* crosse (attachée au repère « crosse ») */
  const sx=-.04,sy=.99,sz=.24,len=gk?.78:.92;
  b.add(P.cyl(.02,.02,.2,6),M(sx,sy-.1,sz),'#222222',12);b.add(P.cyl(.018,.018,len-.2,6),M(sx,sy-.2-(len-.2)/2,sz),stc,12);
  b.add(P.box(gk?.08:.05,.05,.16),M(sx+.0,sy-len-.0,sz+.05,0,0,0),stc,12);b.add(P.box(.05,.05,.08),M(sx+.035,sy-len,sz+.12,0,.9,0),stc,12);
  return b.geo(true)}
function g3NumMat(dark){const k=dark?'numD':'numL';if(G3[k])return G3[k];
  if(!G3.numT){G3.numT=g3Tex(1024,1024,(c,w,h)=>{c.font='900 74px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=8;c.strokeStyle='rgba(0,0,0,.55)';c.fillStyle='#fff';for(let n=0;n<100;n++){const x=(n%10)*102.4+51.2,y=Math.floor(n/10)*102.4+54;c.strokeText(String(n),x,y);c.fillText(String(n),x,y)}})}
  return G3[k]=new THREE.MeshBasicMaterial({map:G3.numT,transparent:true,color:dark?0x222222:0xffffff,depthWrite:false})}
function g3NumGeo(n){n=((n|0)%100+100)%100;const k='num'+n;if(G3G[k])return G3G[k];const g=new THREE.PlaneGeometry(.2,.2),u=g.attributes.uv,cx=(n%10)/10,cy=1-Math.floor(n/10)/10;
  for(let i=0;i<u.count;i++)u.setXY(i,cx+u.getX(i)*.1,cy-.1+u.getY(i)*.1);return G3G[k]=g}
function g3Sig(o){return JSON.stringify([o.color,o.num,!!o.gk&&!isU8(),o.seed,o.look||null,o.nm||'',o.uq||''])}
function g3MakeFig(o){const T=THREE,sig=g3Sig(o);if(G3.cache[sig]&&!G3.cache[sig].used)return G3.cache[sig];
  const geo=g3FigGeo(o),bones=G3BN.map(()=>new T.Bone());bones.forEach((bn,i)=>{const p=G3BP[i],pp=G3PAR[i]>=0?G3BP[G3PAR[i]]:[0,0,0];bn.position.set(p[0]-pp[0],p[1]-pp[1],p[2]-pp[2]);if(G3PAR[i]>=0)bones[G3PAR[i]].add(bn)});
  const mesh=new T.SkinnedMesh(geo,G3.toon);mesh.add(bones[0]);mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false;
  const out=new T.SkinnedMesh(geo,G3.outM);out.bind(mesh.skeleton,mesh.bindMatrix);out.frustumCulled=false;
  const hold=new T.Group();hold.add(mesh,out);
  const L=lookParts(o),dark=g3Lum(L.jersey)>.62,num=new T.Mesh(g3NumGeo(o.num),g3NumMat(dark));num.position.set(0,.18,-.122);num.rotation.y=Math.PI;bones[2].add(num);
  const nf=num.clone();nf.scale.set(.5,.5,.5);nf.position.set(-.07,.24,.123);nf.rotation.y=0;bones[2].add(nf);
  const ring=new T.Mesh(G3.ringG,new T.MeshBasicMaterial({color:0xFFC928,transparent:true,opacity:.95,depthWrite:false}));ring.position.y=.03;ring.visible=false;ring.renderOrder=2;hold.add(ring);
  const hs=L.ht==='s'?.95:L.ht==='l'?1.05:1;
  const F={sig,hold,mesh,out,b:bones,ring,hs,o,ph:Math.random()*6,yaw:null,ex:0,used:true,aura:null,emo:null};G3.cache[sig]=F;
  const ks=Object.keys(G3.cache);if(ks.length>60){ks.slice(0,20).forEach(k=>{const f=G3.cache[k];if(f.used)return;f.mesh.geometry.dispose();delete G3.cache[k]})}
  return F}
function g3FigFor(key,o){let F=G3.figs[key];const sig=g3Sig(o);if(F&&F.sig===sig)return F;if(F){G3.scene.remove(F.hold);F.used=false}F=g3MakeFig(o);F.used=true;F.yaw=null;G3.figs[key]=F;G3.scene.add(F.hold);return F}
/* ---------- animation procédurale ---------- */
const G3DN=()=>G3.DN||(G3.DN=G3V(0,-1,0));
function g3IK(up,fo,S,Tg,bend){const a=.22,b=.22,d=Tg.clone().sub(S);let L=d.length();L=Math.min(Math.max(L,.05),a+b-.004);d.normalize();
  const A=Math.acos(Math.min(1,Math.max(-1,(a*a+L*L-b*b)/(2*a*L)))),n=bend.clone().sub(d.clone().multiplyScalar(bend.dot(d)));if(n.lengthSq()<1e-6)n.set(0,0,-1);n.normalize();
  const ud=d.clone().multiplyScalar(Math.cos(A)).add(n.multiplyScalar(Math.sin(A)));up.quaternion.setFromUnitVectors(G3DN(),ud);
  const E=S.clone().add(ud.clone().multiplyScalar(a)),H=S.clone().add(d.multiplyScalar(L)),fd=H.sub(E).normalize().applyQuaternion(up.quaternion.clone().invert());fo.quaternion.setFromUnitVectors(G3DN(),fd)}
const G3SH=[[-.19,.31,0],[.19,.31,0]];
function g3Pose(F,s,t,dt){
  const B=F.b,sp=s.spd,gk=s.gk;B.forEach((bn,i)=>{bn.quaternion.identity();if(i<12){const p=G3BP[i],pp=G3PAR[i]>=0?G3BP[G3PAR[i]]:[0,0,0];bn.position.set(p[0]-pp[0],p[1]-pp[1],p[2]-pp[2])}});
  const run=Math.min(1,sp/2.4);F.ph=(F.ph+dt*(sp>.25?(5.2+sp*1.25):0))%(Math.PI*2);const sw=Math.sin(F.ph),cw=Math.cos(F.ph);
  let crouch=gk?.38:.16,lean=gk?.32:.3+run*.28,stick=G3V(-.38,-.72,.58),sp0=G3V(-.04,.19,.24),freeL=false,freeR=false,rootY=0,legL=null,armL=null;
  const e=s.act;let bodyYaw=0;
  if(sp>3.2&&!s.near&&!e.sel){stick.set(-.25,-.45,.86);freeL=true}
  /* actions */
  if(e.swing>=0){const k=e.swing;if(k<200){const u=k/200;stick.set(-.4+.1*u,-.3+1.1*u,.3-.95*u);bodyYaw=.45*u}else if(k<360){const u=(k-200)/160;stick.set(-.3+.9*u,.8-1.3*u,-.65+1.5*u);bodyYaw=.45-.9*u}else{stick.set(.55,-.1,.83);bodyYaw=-.45}lean+=.1}
  else if(e.push>=0){const k=e.push;if(k<150){const u=k/150;stick.set(-.45,-.75,.3-.45*u)}else{const u=Math.min(1,(k-150)/200);stick.set(-.45+.5*u,-.75+.25*u,-.15+1.05*u)}lean+=.12}
  else if(e.tackle){crouch=.48;lean=.75;stick.set(.85,-.42,.32);sp0.set(.05,.1,.28);legL=1}
  else if(e.sel){const w=Math.sin(t/55);stick.set(-.2+.38*w,-.8,.55);bodyYaw=w*.12;lean+=.08}
  stick.normalize();
  /* jambes */
  const tq=(bn,x,z=0,y=0)=>bn.quaternion.setFromEuler(new THREE.Euler(x,y,z));
  let thR=-sw*.8*run-crouch,thL=sw*.8*run-crouch,shR=Math.max(0,cw)*1.2*run+crouch*1.9,shL=Math.max(0,-cw)*1.2*run+crouch*1.9,spread=gk?.24:.04;
  if(legL){thR=-1.05;shR=.9;thL=.55;shL=.6;spread=.12}
  /* célébrations */
  const cel=s.cel,T2=s.celE/1000;let rootRX=0,rootRZ=0,rootRY=0,fwd=0,side=0,arms=null;
  if(cel){crouch=.05;lean=.05;thR=thL=-.05;shR=shL=.1;freeL=true;freeR=true;
    if(cel==='saut'){const j=Math.abs(Math.sin(T2*Math.PI*2.2));rootY=j*.65;arms='up';thR=thL=-.25*j;shR=shL=.6*j}
    else if(cel==='salto'){const f=T2%1;rootY=Math.sin(f*Math.PI)*.95;rootRX=-f*Math.PI*2;arms='up';thR=thL=-.9*Math.sin(f*Math.PI);shR=shL=1.4*Math.sin(f*Math.PI)}
    else if(cel==='danse'){rootRZ=Math.sin(T2*9)*.22;rootY=Math.abs(Math.sin(T2*9))*.08;arms='dance';thR=-.3*Math.max(0,Math.sin(T2*9));thL=-.3*Math.max(0,-Math.sin(T2*9))}
    else if(cel==='glisse'){const k=Math.min(1,T2/1.1);fwd=k*2.6;thR=thL=-.25;shR=shL=1.75;lean=-.35;arms='wide'}
    else if(cel==='avion'){arms='plane';rootRZ=Math.sin(T2*3.2)*.38;fwd=Math.sin(T2*1.6)*1.2;thR=-sw*.6;thL=sw*.6;F.ph+=dt*8}
    else if(cel==='coeur'){arms='heart';rootRZ=Math.sin(T2*4)*.06}
    else if(cel==='poing'){rootY=Math.abs(Math.sin(T2*Math.PI*1.6))*.25;arms='fist'}
    else if(cel==='toupie'){rootRY=T2*14;arms='wide'}
    else arms='up'}
  /* plongeon du gardien */
  if(s.dive){const k=s.dive.k;rootRZ=-s.dive.dir*1.3*k;side=s.dive.dir*1.15*k;rootY=Math.sin(k*Math.PI)*.35;arms='dive';crouch=.1}
  /* fatigue : mains sur les genoux */
  if(s.tired&&sp<.25&&!cel&&e.swing<0&&e.push<0&&!e.tackle){lean=1.05;crouch=.22;thR=thL=-.25;shR=shL=.45;arms='knees'}
  tq(B[8],thR,-spread);tq(B[10],thL,spread);tq(B[9],shR);tq(B[11],shL);
  const lg=(a,b)=>.31*Math.cos(a)+.39*Math.cos(a+b)+.02;B[1].position.y=Math.max(lg(thR,shR),lg(thL,shL))+rootY;
  tq(B[1],.04+(cel==='glisse'?-.2:0));tq(B[2],lean,0,bodyYaw);
  if(s.look!=null)tq(B[3],-.18+(lean>.6?-.4:0),0,Math.max(-.9,Math.min(.9,s.look)));
  B[0].quaternion.setFromEuler(new THREE.Euler(rootRX,rootRY,rootRZ,'YXZ'));B[0].position.set(side,0,fwd);
  /* crosse + bras */
  const st=B[12];
  if(arms==='up'||arms==='fist'||arms==='dance'){sp0.set(-.3,.62,.05);stick.set(-.1,1,-.05).normalize()}
  else if(arms==='plane'||arms==='wide'){sp0.set(-.62,.31,.05);stick.set(-1,.15,.2).normalize()}
  else if(arms==='heart'){sp0.set(-.24,.0,.12);stick.set(-.1,-1,.1).normalize()}
  else if(arms==='knees'){sp0.set(-.12,-.18,.3);stick.set(-.15,-1,.1).normalize()}
  else if(arms==='dive'){sp0.set(-.55,.35,.25);stick.set(-.7,.2,.6).normalize()}
  st.position.copy(sp0);st.quaternion.setFromUnitVectors(G3DN(),stick);
  const gripL=sp0.clone(),gripR=sp0.clone().add(stick.clone().multiplyScalar(.26));
  if(arms==='plane'){tq(B[6],0,1.5);tq(B[7],0,.1);tq(B[4],0,-1.5);tq(B[5],0,-.1)}
  else if(arms==='wide'){tq(B[6],-.3,1.25);tq(B[7],0,.3);g3IK(B[4],B[5],G3V(...G3SH[0]),gripR,G3V(0,-1,-.6))}
  else if(arms==='heart'){tq(B[6],-2.7,.5);tq(B[7],0,-1.3);tq(B[4],-2.7,-.5);tq(B[5],0,1.3)}
  else if(arms==='dance'){const w=Math.sin(T2*9);tq(B[6],-1.6-w*.9,.5);tq(B[7],-.6,0);g3IK(B[4],B[5],G3V(...G3SH[0]),gripR,G3V(-1,0,-.3))}
  else if(arms==='up'){tq(B[6],-2.9,.25);g3IK(B[4],B[5],G3V(...G3SH[0]),gripR,G3V(-1,0,-.3))}
  else if(arms==='fist'){tq(B[6],-.4,.2);tq(B[7],-1.2,0);tq(B[4],-3.05,-.15)}
  else if(arms==='dive'){tq(B[6],-2.4,.9);g3IK(B[4],B[5],G3V(...G3SH[0]),gripR,G3V(-1,.3,-.3))}
  else if(arms==='knees'){const kn=G3V(.1,-.62,.22);g3IK(B[6],B[7],G3V(...G3SH[1]),kn,G3V(1,0,-.5));g3IK(B[4],B[5],G3V(...G3SH[0]),G3V(-.1,-.62,.22),G3V(-1,0,-.5))}
  else{if(freeL){tq(B[6],sw*.9*run,.12);tq(B[7],-.5-.3*run,0)}else g3IK(B[6],B[7],G3V(...G3SH[1]),gripL,G3V(1,-.3,-.8));
    if(gk&&!freeL){tq(B[6],-1.0,.55);tq(B[7],-.6,0)}
    g3IK(B[4],B[5],G3V(...G3SH[0]),gripR,G3V(-1,-.3,-.6))}
}
/* ---------- rendu d'une image ---------- */
function g3Canvas(host,cv){const r=G3.r,el=r.domElement;if(el.parentElement!==host){host.insertBefore(el,cv)}el.style.display='';return el}
function g3Size(W,H,dpr){const r=G3.r,pr=Math.min(dpr,G3.q>1?1.5:1);if(G3.W!==W||G3.H!==H||G3.pr!==pr){r.setPixelRatio(pr);r.setSize(W,H,false);G3.W=W;G3.H=H;G3.pr=pr;r.domElement.style.width=W+'px';r.domElement.style.height=H+'px'}}
function g3SetCam(cam,W,H,shx,shy){const C=G3.cam,ch=Math.cos(cam.ph);C.fov=2*Math.atan(H/2/cam.f)*180/Math.PI;C.aspect=W/H;C.position.set(cam.C[0],cam.C[1],-cam.C[2]);
  C.lookAt(cam.C[0]+Math.sin(cam.th)*ch,cam.C[1]-Math.sin(cam.ph),-(cam.C[2]+Math.cos(cam.th)*ch));
  if(Math.abs(shx)+Math.abs(shy)>.4)C.setViewOffset(W,H,-shx,-shy,W,H);else if(C.view&&C.view.enabled)C.clearViewOffset();C.updateProjectionMatrix()}
function g3Ring(F,col){if(!col){F.ring.visible=false;return}F.ring.visible=true;F.ring.material.color.set(col);F.ring.scale.setScalar(1+.08*Math.sin(performance.now()/160))}
function g3Aura(F,col,on,t,soft){if(!on){if(F.aura)F.aura.visible=false;return}const T=THREE;if(!F.aura){F.aura=new T.Mesh(G3.auraG,new T.MeshBasicMaterial({map:G3.auraT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));F.hold.add(F.aura)}
  F.aura.visible=true;F.aura.material.color.set(col||'#FFC928');F.aura.material.opacity=soft?.4:1;const k=(soft?.72:.8)+.2*Math.sin(t/140);F.aura.scale.set(k,(soft?.7:1)+.1*Math.sin(t/230),k);F.aura.rotation.y=t/900;
  if(Math.random()<(soft?.12:.35)){const p=F.hold.position;g3Burst(p.x+(Math.random()-.5)*.8,.2,-p.z+(Math.random()-.5)*.8,1,col||'#FFC928',.6,1.1,-1.2)}}
/* f : [{key,o,X,Z,vx,vz,act,cel,celE,dive,ring,aura,tired,near,gk,look}] ; ball : [X,Y,Z] */
function g3Draw(v){const T=THREE,t=v.t,dt=Math.min(.05,v.dt||.016);
  if(G3.wKey!==g3WKey())g3World();
  g3Size(v.W,v.H,v.dpr);g3SetCam(v.cam,v.W,v.H,v.shx||0,v.shy||0);
  const seen={},sh=G3.shad,m4=new T.Matrix4(),q0=new T.Quaternion(),sv=G3V(1,1,1);let ns=0;
  v.figs.forEach(f=>{const F=g3FigFor(f.key,f.o);seen[f.key]=1;F.hold.visible=true;
    const sp=Math.hypot(f.vx,f.vz);let ty=F.yaw;
    if(f.face!=null)ty=f.face;else if(sp>.6)ty=Math.atan2(f.vx,-f.vz);else if(ty==null)ty=f.mine?Math.PI/2:-Math.PI/2;
    if(F.yaw==null)F.yaw=ty;let dy=((ty-F.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;F.yaw+=dy*Math.min(1,dt*(sp>2?9:6));
    const K=(f.k||1)*F.hs;F.hold.position.set(f.X,0,-f.Z);F.hold.rotation.set(0,F.yaw,0);F.hold.scale.setScalar(K);
    let look=null;if(v.ball){const bx=v.ball[0]-f.X,bz=-(v.ball[2])+f.Z,ba=Math.atan2(bx,bz);look=((ba-F.yaw+Math.PI*3)%(Math.PI*2))-Math.PI}
    g3Pose(F,{spd:sp,gk:f.gk,act:f.act||{swing:-1,push:-1},cel:f.cel,celE:f.celE||0,dive:f.dive,tired:f.tired,near:f.near,look},t,dt);
    {const om=f.star&&f.mine?G3.outHero:G3.outM;if(F.out.material!==om)F.out.material=om}g3Ring(F,f.ring);if(f.star&&f.mine)F.ring.scale.setScalar(1.55+.15*Math.sin(t/140));g3Aura(F,f.auraCol,f.aura,t,f.auraSoft);
    if(ns<48){const ss=K*(f.cel?.9:1.05);m4.compose(G3V(f.X,.012,-f.Z),q0,G3V(ss,1,ss*.8));sh.setMatrixAt(ns++,m4)}});
  Object.keys(G3.figs).forEach(k=>{if(!seen[k])G3.figs[k].hold.visible=false});
  /* balle */
  const bl=G3.ball;if(v.ball){bl.visible=true;bl.position.set(v.ball[0],v.ball[1]+.11,-v.ball[2]);bl.scale.setScalar(v.ballK||1);m4.compose(G3V(v.ball[0],.013,-v.ball[2]),q0,G3V(.4,1,.4));if(ns<48)sh.setMatrixAt(ns++,m4)}else bl.visible=false;
  sh.count=ns;sh.instanceMatrix.needsUpdate=true;
  g3TrailTick(v.ball,v.trailCol);
  G3.goals.forEach(G=>g3NetRip(G,t));
  g3CrowdTick(t,dt);g3PartsTick(dt);
  G3.r.render(G3.scene,G3.cam)}
function g3TrailTick(b,col){const P=G3.trP,N=G3.trN;if(b){P.push([b[0],b[1]+.11,-b[2]]);if(P.length>N)P.shift()}
  const g=G3.trail.geometry,pos=g.attributes.position,cl=g.attributes.color,cam=G3.cam.position,n=P.length;let fast=n>3&&Math.hypot(P[n-1][0]-P[n-4][0],P[n-1][2]-P[n-4][2])>.45;
  const c=new THREE.Color(col||'#ffe680');
  for(let i=0;i<N;i++){const p=P[Math.min(i,n-1)]||[0,-9,0],q=P[Math.min(i+1,n-1)]||p,k=n?i/(N-1):0,w=(col?.16:.09)*k;let dx=q[0]-p[0],dz=q[2]-p[2],L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
    pos.setXYZ(i*2,p[0]-dz*w,p[1],p[2]+dx*w);pos.setXYZ(i*2+1,p[0]+dz*w,p[1],p[2]-dx*w);const a=fast||col?k*k*(col?1:.8):0;cl.setXYZ(i*2,c.r*a,c.g*a,c.b*a);cl.setXYZ(i*2+1,c.r*a,c.g*a,c.b*a)}
  pos.needsUpdate=true;cl.needsUpdate=true}
/* ---------- garde-fou fluidité ---------- */
function g3Perf(dt){if(navigator.webdriver)return;G3.ema=G3.ema*.96+dt*.04;G3.slowT=G3.ema>.045?G3.slowT+dt:0;
  if(G3.slowT>3.5){G3.slowT=0;G3.ema=.03;G3.q--;if(G3.q===1){G3.W=0;toast('⚙️ 3D réelle : qualité allégée pour rester fluide');if(G3.crowd)G3.crowd.g.visible=false;Object.values(G3.cache).forEach(F=>F.out.visible=false)}
    else if(G3.q<=0){g3Hide();toast('⚙️ Ce téléphone est un peu juste pour la 3D réelle : retour à la vue dessinée')}}}
