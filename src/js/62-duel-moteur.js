/* ======================= MATCH À 2 EN DIRECT (moteur) : deux enfants jouent en même temps, sans affichage ici ======================= */
/* terrain en mètres : x 0..55 (le camp 0 attaque vers x=55), y 0..45,7. G.ctl = les deux joueurs humains. */
const VW=55,VH=45.7,VG=VH/2,VGW=1.83,VCR=14.63;
const VSF={6:[['G',4,50],['D',25,30],['D',25,70],['M',46,50],['A',70,26],['A',70,74]],8:[['G',4,50],['D',22,24],['D',20,50],['D',22,76],['M',45,33],['M',45,67],['A',70,28],['A',70,72]]};
const VBO={eclair:['⚡','Turbo : toute l’équipe court plus vite'],glace:['🧊','Les adversaires patinent au ralenti'],aimant:['🧲','La balle colle : impossible à voler'],banane:['🍌','L’adversaire glisse sur une banane'],canon:['💣','Le prochain tir est un boulet de canon'],cadeau:['🎁','La jauge du coup spécial se remplit']};
const vCl=(v,a,b)=>v<a?a:v>b?b:v,vD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function vRng(s){let a=s>>>0||1;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* o : {T:[{name,color,P:[{name,num,att,def,vit,tech,hero}]}×2], n:6|8, half:secondes, bonus, help:[0..2,0..2], coop, lv} */
function vsNew(o){const F=VSF[o.n||6],G={n:o.n||6,F,T:o.T.map((t,s)=>({...t,P:t.P.map((p,i)=>({...p,s,i,r:F[i][0],x:0,y:0,vx:0,vy:0,fx:s?-1:1,fy:0,stun:0,dodge:0,dash:0,tk:0,cd:0,cs:0,E:100,think:0}))})),half:o.half||120,bonus:o.bonus!==false,coop:!!o.coop,lv:o.lv==null?1:o.lv,help:o.help||[0,0],score:[0,0],H:1,t:0,ph:'ko',pt:0,ev:[],sp:[0,0],fx:[{},{}],items:[],it:9,r:vRng(o.seed||7),st:[0,1].map(()=>({sh:0,on:0,tk:0,ps:0,ok:0,dr:0,pc:0,sv:0,poss:0})),scorers:[],ball:null,kick:o.coop?1:0,gold:false,done:false};
  G.hero=G.T.map(t=>Math.max(1,t.P.findIndex(p=>p.hero)));
  G.ctl=o.coop?[0,1].map(k=>({k,s:0,lock:o.locks?o.locks[k]:k+3})):[0,1].map(k=>({k,s:k,lock:null}));
  G.ctl.forEach(c=>Object.assign(c,{i:c.lock==null?G.n-1:c.lock,jx:0,jy:0,ch:null,idle:o.auto?1e9:0,sw:0,ici:0}));vsKick0(G,G.kick);return G}
const vEm=(G,e)=>{G.ev.push(e)},vOwn=G=>{const o=G.ball.own;return o?G.T[o.s].P[o.i]:null},vIn=(s,x,y)=>{const gx=s?0:VW,dy=Math.max(0,Math.abs(y-VG)-VGW);return Math.hypot(x-gx,dy)<VCR},vFw=(s,x)=>s?VW-x:x;
const vCtl=(G,p)=>G.ctl.find(c=>c.s===p.s&&c.i===p.i),vAct=c=>c&&c.idle<4,vHelp=(G,s)=>G.coop?s===0?Math.max(...G.help)*.6:G.lv*.9:G.help[s];
function vsKick0(G,s){G.T.forEach((t,k)=>t.P.forEach((p,i)=>{const [r,fx,fy]=G.F[i];let x=r==='G'?2.4:Math.min(fx*.55,VW/2-2.2);p.x=k?VW-x:x;p.y=fy*.457;p.vx=p.vy=0;p.fx=k?-1:1;p.fy=0;p.stun=p.dodge=p.dash=p.tk=0}));
  const i=G.F.findIndex(z=>z[0]==='M'),p=G.T[s].P[i];p.x=VW/2+(s?.9:-.9);p.y=VG;G.ball={x:VW/2,y:VG,z:0,vx:0,vy:0,vz:0,own:{s,i},to:null,last:{s,i},t:9,kind:'',valid:false};G.ph='ko';G.pt=1.3;G.free=null;vEm(G,{e:'ko',s})}
/* vitesse de pointe */
function vSpd(G,p){const c=vCtl(G,p),own=G.ball.own,me=own&&own.s===p.s&&own.i===p.i;let v=6.5*(.8+.2*vCl(p.vit/60,.6,1.5));if(me)v*=.9;if(vAct(c))v*=1.07;else if(G.coop&&p.s===1)v*=.99+.03*G.lv;v*=1+.045*vHelp(G,p.s);if(G.fx[p.s].eclair>0)v*=1.25;if(G.fx[p.s].glace>0)v*=.62;if(p.dash>0)v*=me?1.65:1.4;if(p.tk>0)v*=1.8;if(c&&c.ch!=null)v*=.7;v*=.86+.14*p.E/100;return v}
function vMove(G,p,tx,ty,dt,k=1){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);let vx=0,vy=0;if(d>.12&&p.stun<=0){const v=Math.min(vSpd(G,p)*k,d*5);vx=dx/d*v;vy=dy/d*v}const q=Math.min(1,dt*(p.tk>0||p.dash>0?16:9));p.vx+=(vx-p.vx)*q;p.vy+=(vy-p.vy)*q;p.x=vCl(p.x+p.vx*dt,.2,VW-.2);p.y=vCl(p.y+p.vy*dt,.2,VH-.2);const s=Math.hypot(p.vx,p.vy);if(s>.8){p.fx=p.vx/s;p.fy=p.vy/s}}
/* ---------- passes ---------- */
function vPassPick(G,p,dx,dy){const o=G.T[1-p.s].P,m=Math.hypot(dx,dy);let best=null,bs=-1e9;G.T[p.s].P.forEach(r=>{if(r===p||r.stun>.3)return;const d=vD(p,r);if(d<2.5)return;const ux=(r.x-p.x)/d,uy=(r.y-p.y)/d,open=Math.min(...o.map(q=>vD(q,r)));let risk=0;o.forEach(q=>{const t=((q.x-p.x)*ux+(q.y-p.y)*uy);if(t>1&&t<d){const e=Math.abs((q.x-p.x)*uy-(q.y-p.y)*ux);if(e<1.6)risk=Math.max(risk,1-e/1.6)}});
    let sc=Math.min(open,7)*.12-risk*(m>.3?.5:2.2)-(d>24?(d-24)*.08:0)-(r.r==='G'?1.4:0);sc+=m>.3?(ux*dx+uy*dy)/m*3.2:(vFw(p.s,r.x)-vFw(p.s,p.x))*.05;if(G.coop&&p.s===0&&vCtl(G,r))sc+=.5+(vCtl(G,r).ici>0?3:0);if(sc>bs){bs=sc;best=r}});return best?{r:best,sc:bs}:null}
function vKick(G,p,tx,ty,v,kind,x={}){const B=G.ball,d=Math.hypot(tx-B.x,ty-B.y)||1;B.own=null;B.vx=(tx-B.x)/d*v;B.vy=(ty-B.y)/d*v;B.z=.02;B.vz=x.vz||0;B.kind=kind;B.last={s:p.s,i:p.i};B.t=0;B.to=x.to||null;B.gk=null;B.tried={};B.pw=x.pw||0;B.valid=!!x.valid;p.push=G.t}
function vPass(G,p,r){const d=vD(p,r),v=Math.sqrt(81+5.6*d),T=d/(v*.86),x=vCl(r.x+r.vx*T*.8,.8,VW-.8),y=vCl(r.y+r.vy*T*.8,.8,VH-.8);vKick(G,p,x,y,v,'pass',{to:{s:r.s,i:r.i},valid:vIn(p.s,p.x,p.y)});G.st[p.s].ps++;vEm(G,{e:'pass',s:p.s,i:p.i,to:r.i})}
/* ---------- tirs ---------- */
function vShoot(G,p,q,aim){const o=G.T[1-p.s].P[0],gx=p.s?0:VW,F=G.fx[p.s],can=F.canon>0,h=vHelp(G,p.s);let a=aim;if(a==null)a=(o.y>VG?-1:1)*(.45+.4*G.r());const er=((1-q)*1.5+vCl((72-p.att)/90,0,.4))*(1-.2*h)*(G.r()-.5)*2,ty=VG+vCl(a,-1,1)*1.55+er,v=(17+8*q)*(can?1.35:1);if(can)F.canon=0;vKick(G,p,gx,ty,v,'shot',{pw:q+(can?.8:0),valid:true,vz:G.r()<.5?1.2+G.r()*1.6:0});p.swing=G.t;G.st[p.s].sh++;vEm(G,{e:'shot',s:p.s,i:p.i,q,can})}
/* ---------- actions d'un enfant (k = 0 ou 1) : a passe/tacle, b tir, c dribble/sprint, s coup spécial ---------- */
function vsPress(G,k,b){const c=G.ctl[k];c.idle=0;if(G.done)return;
  if(G.ph==='pc'){const P=G.pc,att=P.s===c.s,v={a:0,b:1,c:2}[b];if(v==null)return;if(att&&P.ca==null&&(!G.coop||P.by===k))P.ca=v;else if(!att&&P.cd==null&&(!G.coop||P.by===k))P.cd=v;vEm(G,{e:'pick',k});return}
  if(G.ph==='spec'){const Z=G.spec;if(Z.s!==c.s&&!Z.done&&!Z.tr[k]){Z.tr[k]=1;const w=.16+.05*G.help[k];if(Math.abs(Z.t-Z.hit)<w){Z.done='ctr';Z.by=k}vEm(G,{e:'ctry',k,ok:Z.done==='ctr'})}return}
  if(G.ph!=='play')return;const p=G.T[c.s].P[c.i],o=vOwn(G);if(p.stun>0)return;
  if(o===p){if(b==='a'){const z=vPassPick(G,p,c.jx,c.jy);if(z)vPass(G,p,z.r)}
    else if(b==='b'){if(p.r==='G'){const z=vPassPick(G,p,p.s?-1:1,c.jy);if(z)vPass(G,p,z.r)}else if(vIn(p.s,p.x,p.y))c.ch=0;else{const tx=vCl(p.x+(p.s?-1:1)*17,1.5,VW-1.5);vKick(G,p,tx,vCl(p.y+c.jy*12,2,VH-2),17,'long');G.st[p.s].ps++;vEm(G,{e:'long',s:p.s,i:p.i})}}
    else if(b==='c'){if(p.cd>0||p.r==='G')return;p.cd=1.7;p.dodge=.6;p.dash=.38;const m=Math.hypot(c.jx,c.jy);if(m>.3){p.vx=c.jx/m*9;p.vy=c.jy/m*9}vEm(G,{e:'dodge',s:p.s,i:p.i})}
    else if(b==='s')vSpecGo(G,p)}
  else if(o&&o.s===c.s){if(b==='a'||b==='s'){c.ici=1.6;vEm(G,{e:'ici',k,i:p.i,s:p.s})}else if(b==='c'&&p.cs<=0){p.cs=2.2;p.dash=.9}}
  else{if(b==='a')vTackle(G,p);else if(b==='b')vSwitch(G,c);else if(b==='c'&&p.cs<=0){p.cs=2.2;p.dash=.9;vEm(G,{e:'sprint',s:p.s,i:p.i})}}}
function vsRelease(G,k,b){const c=G.ctl[k];if(b==='b'&&c.ch!=null)vFire(G,c)}
const vChV=ch=>{const k=(ch/.72)%2;return k<1?k:2-k};
function vFire(G,c){const p=G.T[c.s].P[c.i],ch=c.ch;c.ch=null;if(vOwn(G)!==p||G.ph!=='play')return;const v=vChV(ch),lo=.7-.05*G.help[c.k],q=v>=lo&&v<=.95?1:v*.72;vShoot(G,p,q,Math.abs(c.jy)>.25?vCl(c.jy*1.25,-1,1):null)}
function vSwitch(G,c){if(c.lock!=null)return;const L=G.T[c.s].P.filter(p=>p.r!=='G'&&p.i!==c.i&&p.stun<=0).sort((a,b)=>vD(a,G.ball)-vD(b,G.ball));if(L[0]){c.i=L[0].i;c.sw=1.6;vEm(G,{e:'sw',k:c.k,s:c.s,i:c.i})}}
/* ---------- tacles ---------- */
function vTackle(G,p){if(p.cd>0||p.tk>0||p.r==='G')return;const o=vOwn(G);p.cd=.95;p.tk=.36;p.done=false;if(o&&vD(o,p)<5){const d=vD(o,p)||1,T=Math.min(.35,d/12);p.tx=o.x+o.vx*T;p.ty=o.y+o.vy*T}else{p.tx=p.x+p.fx*3;p.ty=p.y+p.fy*3}vEm(G,{e:'lunge',s:p.s,i:p.i})}
function vTkRes(G,p,o){p.done=true;const me=vCtl(G,p);if(o.dodge>0){p.stun=.95;p.tk=0;G.st[o.s].dr++;vSp(G,o.s,13);vEm(G,{e:'ole',s:o.s,i:o.i,v:p.i});return}
  const back=(p.x-o.x)*o.fx+(p.y-o.y)*o.fy<-.35*vD(p,o),h=vHelp(G,p.s)-vHelp(G,o.s),mag=G.fx[o.s].aimant>0,pr=mag?0:vCl((back?.36:.7)+(p.def-o.tech)/150+.06*h+(vAct(me)?.05:-.12),.12,.92),R=G.r();
  if(R<pr){G.ball.own={s:p.s,i:p.i};G.ball.to=null;o.stun=.5;p.tk=0;p.dodge=.4;G.st[p.s].tk++;vSp(G,p.s,13);vEm(G,{e:'steal',s:p.s,i:p.i,v:o.i});return}
  if(!mag&&R<pr+(back?.27:.06)){vFoul(G,p,o);return}p.stun=.7;p.tk=0;vEm(G,{e:mag?'mag':'miss',s:p.s,i:p.i})}
function vFoul(G,p,o){p.stun=1.4;p.tk=0;const s=o.s;if(vIn(s,o.x,o.y)){G.st[s].pc++;vEm(G,{e:'foul',s:p.s,i:p.i,pc:1});vPcGo(G,s);return}vEm(G,{e:'foul',s:p.s,i:p.i});vFree(G,o,1)}
/* coup franc : les adversaires reculent à 5 m, personne ne tacle pendant un instant */
function vFree(G,o,t){G.ball.own={s:o.s,i:o.i};G.ball.to=null;G.free={s:o.s,t};o.stun=0;G.T[1-o.s].P.forEach(q=>{const d=vD(q,o);if(d<5&&q.r!=='G'){const k=d>.1?5/d:1;q.x=vCl(o.x+(d>.1?(q.x-o.x)*k:(o.s?-5:5)),.5,VW-.5);q.y=vCl(o.y+(q.y-o.y)*k,.5,VH-.5)}})}
const vSp=(G,s,n)=>{const a=G.sp[s];G.sp[s]=vCl(a+n*.5*(1+.15*vHelp(G,s)),0,100);if(a<100&&G.sp[s]>=100)vEm(G,{e:'spready',s})};
/* ---------- coup spécial et contre ---------- */
const vSpecOk=(G,s)=>{const o=vOwn(G);return G.ph==='play'&&G.sp[s]>=100&&!!o&&o.s===s&&o.r!=='G'&&vFw(s,o.x)>VW*.5};
function vSpecGo(G,p){if(!vSpecOk(G,p.s))return;G.sp[p.s]=0;G.ph='spec';G.spec={s:p.s,i:p.i,t:0,T:2.1,hit:1.25+G.r()*.35,tr:[0,0],done:null};vEm(G,{e:'spec',s:p.s,i:p.i})}
function vSpecStep(G,dt){const Z=G.spec;Z.t+=dt;const d=1-Z.s;if(!Z.ai&&(G.coop?d===1:!vAct(G.ctl[d]))){Z.ai=1;if(G.r()<(G.coop?.14+.1*G.lv:.3))Z.aiHit=1}if(Z.aiHit&&Z.t>=Z.hit&&!Z.done)Z.done='ctr';
  if(Z.t>=Z.T||Z.done&&Z.t>Z.hit+.45){const p=G.T[Z.s].P[Z.i],ok=Z.done!=='ctr'&&G.r()<.94,gx=Z.s?0:VW;G.ph='play';p.swing=G.t;G.st[Z.s].sh++;vKick(G,p,gx,ok?VG+(G.r()-.5)*2.6:VG,30,'shot',{pw:ok?9:-9,valid:true,vz:1});G.ball.spec=G.t;if(!ok)G.st[1-Z.s].sv++;vEm(G,{e:ok?'specgo':'ctr',s:Z.s,i:Z.i,by:Z.by});G.spec=null}}
/* ---------- corner court : chacun choisit un côté en secret ---------- */
function vPcGo(G,s){G.ph='pc';G.pcn=(G.pcn||0)+1;G.pc={s,by:G.coop?G.pcn%2:s,t:0,ca:null,cd:null,st:'pick'};const gx=s?0:VW,dr=s?1:-1,A=G.T[s].P,D=G.T[1-s].P,put=(p,x,y)=>{p.x=x;p.y=vCl(y,1,VH-1);p.vx=p.vy=p.stun=p.tk=p.dash=0;p.fx=s?-1:1;p.fy=0};
  const h=G.hero[s],f=A.filter(p=>p.r!=='G'&&p.i!==h);G.pc.sh=h;G.pc.in=f[f.length-1].i;G.pc.tr=f[f.length-2].i;put(A[h],gx+dr*14,VG+1.8);put(A[G.pc.tr],gx+dr*14.6,VG-.6);put(A[G.pc.in],gx+dr*.4,VG-11);f.slice(0,-2).forEach((p,j)=>put(p,gx+dr*(j?25:13),VG+(j%2?-1:1)*(7+j*2)));put(A[0],s?VW-3:3,VG);
  D.forEach((p,j)=>{if(p.r==='G')put(p,gx+dr*1.6,VG);else if(j<4)put(p,gx+dr*.3,VG+[0,-3,3,4.4][j]);else put(p,VW/2,VG+(j-4)*6-3);p.fx=dr});G.ball={x:gx+dr*.4,y:VG-11,z:0,vx:0,vy:0,vz:0,own:{s,i:G.pc.in},to:null,last:{s,i:0},t:9,kind:'',valid:false};G.free=null;G.ctl.forEach(c=>c.ch=null);vEm(G,{e:'pc',s})}
function vPcStep(G,dt){const P=G.pc,B=G.ball,gx=P.s?0:VW,dr=P.s?1:-1;P.t+=dt;const A=G.T[P.s].P,D=G.T[1-P.s].P;
  if(P.st==='pick'){const cA=G.coop?(P.s===0?G.ctl[P.by]:null):G.ctl[P.s],cD=G.coop?(P.s===1?G.ctl[P.by]:null):G.ctl[1-P.s];if(P.ca==null&&(!vAct(cA)&&P.t>1||P.t>6))P.ca=Math.floor(G.r()*3);if(P.cd==null&&(!vAct(cD)&&P.t>1||P.t>6))P.cd=Math.floor(G.r()*3);if(P.ca!=null&&P.cd!=null){P.st='run';P.t=0;P.h=0;vEm(G,{e:'pcrun',s:P.s})}return}
  if(P.h===0){P.h=1;A[P.in].push=G.t}const sh=A[P.sh],k=P.t/.75,sy=VG+[-1,0,1][P.ca]*1.35;
  D.forEach((q,j)=>{if(q.r==='G'){const ty=VG+(P.t>1.1?[-1,0,1][P.cd]*1.35:0);vMove(G,q,gx+dr*1.6,ty,dt,1.2)}else if(j<4&&P.t>.25)vMove(G,q,sh.x-dr*2.4,sh.y+(j-2)*1.6,dt,.62)});
  if(k<1){B.own=null;B.x=gx+dr*(.4+13*k);B.y=VG-11+10.6*k;return}if(P.t<1.15){B.x=gx+dr*13.4;B.y=VG+(-.4+1.6*Math.min(1,(P.t-.75)/.3));return}
  const same=P.ca===P.cd,R=G.r(),ok=same?R<.12:R<.68;P.res=ok?'goal':same?'save':R<.9?'save':'wide';sh.swing=G.t;G.st[P.s].sh++;G.ph='play';B.x=gx+dr*13.4;B.y=VG+1.2;vKick(G,sh,gx,P.res==='wide'?VG+3:sy,23,'shot',{pw:ok?9:P.res==='wide'?9:-9,valid:true,vz:P.ca===1?.4:1.6});if(D[0]&&P.res==='save')G.st[1-P.s].sv++;vEm(G,{e:'shot',s:P.s,i:P.sh,q:1,pc:1});G.pc=null}
/* ---------- la balle ---------- */
function vGoal(G,s){const B=G.ball,p=G.T[B.last.s].P[B.last.i];G.score[s]++;const own=B.last.s!==s;G.scorers.push({s,i:p.i,own,n:p.name,t:G.t,H:G.H});vSp(G,1-s,22);G.ph='goal';G.pt=3.4;G.kick=1-s;B.vx*=.12;B.vy*=.12;G.gs={s,i:p.i,own};vEm(G,{e:'goal',s,i:p.i,own,spec:B.spec&&G.t-B.spec<3})}
function vTake(G,p,how){const B=G.ball,l=B.last;B.own={s:p.s,i:p.i};B.vx=B.vy=B.vz=0;B.z=0;const from=l&&l.s===p.s&&l.i!==p.i;if(B.kind==='pass'&&from){G.st[p.s].ok++;vSp(G,p.s,5);vEm(G,{e:'rec',s:p.s,i:p.i,from:l.i})}else if(l&&l.s!==p.s&&how!=='save')vEm(G,{e:'icp',s:p.s,i:p.i,k:B.kind});if(l&&l.s!==p.s&&B.kind==='pass')vSp(G,p.s,9);B.to=null;B.kind='';p.think=.25}
function vOut(G){const B=G.ball,l=B.last,x=B.x,y=B.y;B.spec=0;
  if(y<0||y>VH){const s=1-l.s,p=vNear(G,s,x,vCl(y,1,VH-1));p.x=vCl(x,1,VW-1);p.y=y<0?.8:VH-.8;p.vx=p.vy=0;vEm(G,{e:'out',s});vFree(G,p,.8);return}
  const d=x<0?0:1,gx=d?VW:0,dr=d?-1:1;/* d = camp qui défend ce but */if(l.s!==d){const g=G.T[d].P[0];g.x=gx+dr*3;g.y=VG;vEm(G,{e:'out6',s:d});vFree(G,g,.6)}
  else{const s=1-d,p=vNear(G,s,gx+dr*14,y);p.x=gx+dr*15.5;p.y=vCl(y,4,VH-4);vEm(G,{e:'long2',s});vFree(G,p,.9)}}
const vNear=(G,s,x,y)=>G.T[s].P.filter(p=>p.r!=='G').sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
function vBall(G,dt){const B=G.ball,o=vOwn(G);B.t+=dt;if(o){const a=Math.min(1,dt*18),tx=o.x+o.fx*.72+o.fy*.15,ty=o.y+o.fy*.72-o.fx*.15;B.x+=(tx-B.x)*a;B.y+=(ty-B.y)*a;B.z=0;return}
  const v=Math.hypot(B.vx,B.vy),dec=B.kind==='shot'?1.2:2.8;if(v>0){const n=Math.max(0,v-dec*dt);B.vx*=n/v;B.vy*=n/v}B.vz-=9.8*dt;B.z+=B.vz*dt;if(B.z<=0){B.z=0;B.vz=B.vz<-1?-B.vz*.35:0}
  const px=B.x,py=B.y;B.x+=B.vx*dt;B.y+=B.vy*dt;
  if(B.kind==='shot'&&Math.abs(B.vx)>3)vKeeper(G,px,py);if(B.own)return;
  if(B.x<0||B.x>VW){const s=B.x>VW?0:1,k=(s?px:VW-px)/Math.abs(B.vx*dt||1),y=py+B.vy*dt*k;if(Math.abs(y-VG)<VGW&&B.z<2.14){if(B.valid||B.last.s!==s&&B.kind!=='pass'){B.y=y;vGoal(G,s);return}vEm(G,{e:'nogoal',s})}else if(B.kind==='shot'&&Math.abs(Math.abs(y-VG)-VGW)<.22)vEm(G,{e:'post',s:B.last.s});B.y=y;vOut(G);return}if(B.y<0||B.y>VH){vOut(G);return}
  /* qui la prend ? */
  let best=null,bd=1e9;for(const t of G.T)for(const p of t.P){if(p.stun>0||B.z>.7)continue;if(B.last&&B.last.s===p.s&&B.last.i===p.i&&B.t<.4)continue;const mate=B.to&&B.to.s===p.s&&B.to.i===p.i,d=Math.hypot(p.x-B.x,p.y-B.y);let R=mate?1.35:p.tk>0?1.2:.85;if(p.r==='G'&&B.kind==='shot')continue;if(d<R&&d<bd){const id=p.s*20+p.i,sp=Math.hypot(B.vx,B.vy);if(!mate&&sp>9&&(p.s!==B.last.s||B.kind==='shot')){if(B.pw>5||B.tried[id])continue;B.tried[id]=1;const pr=(B.kind==='shot'?.34:.42)*(vAct(vCtl(G,p))?1.15:.9)*(G.coop&&p.s===0?.8-.2*G.lv:1)*(G.fx[B.last.s].aimant>0?.5:1);if(G.r()>pr)continue;if(B.kind==='shot'){B.vx*=-.25+G.r()*.2;B.vy=(G.r()-.5)*12;B.kind='loose';B.to=null;B.last={s:p.s,i:p.i};B.t=0;B.valid=false;vEm(G,{e:'block',s:p.s,i:p.i});return}}bd=d;best=p}}
  if(best)vTake(G,best)}
/* gardien face à un tir : réflexe, course, plongeon */
function vKeeper(G,px,py){const B=G.ball,s=B.last.s,g=G.T[1-s].P[0];if(!g||(s?B.vx>0:B.vx<0))return;const dir=s?-1:1;if((B.x-g.x)*dir<0||(g.x-px)*dir>Math.abs(B.x-px)+.05)return;const off=Math.abs(B.y-g.y),h=vHelp(G,1-s);
  if(B.pw>5)return;if(B.pw<-5){g.y+=(B.y-g.y)*.8;vSave(G,g,true);return}const reach=1.16+.12*h+vCl((g.def-55)/120,-.15,.25)-Math.max(0,B.pw-1)*.5;if(off<reach&&G.r()<.95-(B.pw>1?.35:0))vSave(G,g,G.r()<.45)}
function vSave(G,g,hold){const B=G.ball;G.st[g.s].sv++;G.st[1-g.s].on++;vSp(G,g.s,8);g.dive={t:G.t,dir:Math.sign(B.y-g.y)||1};B.spec=0;vEm(G,{e:'save',s:g.s,i:g.i,hold});if(hold){B.kind='';vTake(G,g,'save');G.free={s:g.s,t:.7}}else{const d=g.s?-1:1;B.vx=d*(3+G.r()*5);B.vy=(G.r()<.5?-1:1)*(4+G.r()*5);B.kind='loose';B.pw=0;B.t=0;B.last={s:g.s,i:g.i};B.valid=false}}
/* ---------- cerveau des joueurs non dirigés ---------- */
function vAnchor(G,p,has){const [r,fx,fy]=G.F[p.i],B=G.ball,bx=vFw(p.s,B.x)/.55,by=B.y/.457;let x,y;if(r==='G'){const d=Math.hypot(vFw(p.s,B.x),B.y-VG),k=vCl(d*.12,1.3,3.6);x=k;y=VG+(B.y-VG)*vCl(k/Math.max(d,1),0,.7);y=vCl(y,VG-1.5,VG+1.5);return {x:p.s?VW-x:x,y}}
  const L={D:has?[18,58]:[11,42],M:has?[28,80]:[16,62],A:has?[44,92]:[32,78]}[r];x=vCl(fx+(bx-46)*(has?.55:.42)+(has?6:-5),L[0],L[1])*.55;y=vCl(fy+(by-fy)*(has?.12:.36),6,94)*.457;return {x:p.s?VW-x:x,y}}
function vBrain(G,p,dt,press){const B=G.ball,o=vOwn(G),opp=G.T[1-p.s].P,has=o?o.s===p.s:B.last&&B.last.s===p.s&&B.to,A=vAnchor(G,p,has);p.think-=dt;
  if(p.r==='G'){if(o===p){if(p.think<=0){p.think=.4;if(!vAct(vCtl(G,p))||p.hold>1.8){p.hold=0;const z=vPassPick(G,p,p.s?-.2:.2,0);if(z)return vPass(G,p,z.r)}else p.hold=(p.hold||0)+.4}return vMove(G,p,p.x,p.y,dt)}
    if(B.kind==='shot'&&!o&&B.last.s!==p.s&&Math.abs(B.vx)>3){if(B.gk==null)B.gk=G.t+.13+G.r()*.1-.03*vHelp(G,p.s);if(G.t<B.gk)return vMove(G,p,p.x,p.y,dt);const T=Math.abs((p.x-B.x)/(B.vx||1)),y=vCl(B.y+B.vy*T,VG-2.2,VG+2.2);return vMove(G,p,p.x,y,dt,.85)}
    if(o&&o.s!==p.s&&vD(o,p)<1.5&&p.think<=0&&!(G.fx[o.s].aimant>0)){p.think=.35;if(o.dodge<=0&&G.r()<.42){vEm(G,{e:'steal',s:p.s,i:p.i,v:o.i,gk:1});B.own={s:p.s,i:p.i};B.kind='';o.stun=.5;G.free={s:p.s,t:.7}}return}
    if(!o&&B.kind!=='shot'&&vD(p,B)<4.5&&Math.hypot(B.vx,B.vy)<7)return vMove(G,p,B.x,B.y,dt);return vMove(G,p,A.x,A.y,dt,.8)}
  if(o===p){/* porteur sans pilote */const fwd=p.s?-1:1,d=Math.min(...opp.map(q=>vD(q,p))),lv=G.coop&&p.s===1?G.lv:1,free=G.free&&G.free.s===p.s;
    if(p.think<=0){p.think=(.34-.07*lv)*(1+G.r()*.7);if(vIn(p.s,p.x,p.y)){const cl=Math.abs(p.x-(p.s?0:VW));if(vSpecOk(G,p.s)&&(!G.coop||p.s===1))return vSpecGo(G,p);if(G.r()<(cl<9?.8:.42)+(d<2?.2:0)-(G.coop&&p.s===0?.25:0))return vShoot(G,p,vCl((G.coop&&p.s===1?.66+.11*lv:.68)+G.r()*.35,0,1),null)}
      if(vSpecOk(G,p.s)&&(!G.coop||p.s===1)&&G.r()<.25)return vSpecGo(G,p);const z=vPassPick(G,p,0,0);if(z&&(d<2.4&&z.sc>-.4||z.sc>1.15||G.coop&&p.s===0&&z.sc>.35&&vCtl(G,z.r)||free&&G.r()<.5))return vPass(G,p,z.r);if(d<1.9&&p.cd<=0&&G.r()<.25+.17*lv){p.cd=2.6;p.dodge=.5;p.dash=.35;vEm(G,{e:'dodge',s:p.s,i:p.i})}}
    let dx=(p.s?0:VW)-p.x,dy=(VG-p.y)*(Math.abs(dx)<22?1:.35),m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;opp.forEach(q=>{const e=vD(p,q);if(e<6&&e>.01&&(q.x-p.x)*fwd>-1){const w=(6-e)/6;dx+=(p.x-q.x)/e*w;dy+=(p.y-q.y)/e*w*1.7}});return vMove(G,p,p.x+dx*4,p.y+dy*4,dt,.95)}
  if(!o&&B.to&&B.to.s===p.s&&B.to.i===p.i)return vMeet(G,p,dt);
  if(!o&&press.includes(p)){const T=vCl(vD(p,B)/8,0,.8);return vMove(G,p,B.x+B.vx*T,B.y+B.vy*T,dt)}
  if(o&&o.s!==p.s){if(press.includes(p)){const gx=p.s?VW:0,d=vD(p,o),hold=G.free&&G.free.s===o.s,want=hold?5.2:1.05,ux=(gx-o.x),uy=(VG-o.y),m=Math.hypot(ux,uy)||1;if(d<2.5&&!hold&&p.cd<=0&&p.think<=0){p.think=.3;const lv=G.coop&&p.s===1?G.lv:1;if(G.r()<(G.coop&&p.s===1?.26+.14*lv:.25))return vTackle(G,p)}return vMove(G,p,o.x+ux/m*want+o.vx*.15,o.y+uy/m*want+o.vy*.15,dt,.96)}
    let b=null,bd=13;opp.forEach(q=>{if(q.r==='G'||q===o)return;const d=Math.hypot(q.x-A.x,q.y-A.y);if(d<bd){bd=d;b=q}});if(b){const gx=p.s?VW:0;return vMove(G,p,A.x*.4+(b.x+(gx-b.x)*.12)*.6,A.y*.4+(b.y+(VG-b.y)*.1)*.6,dt,.92)}return vMove(G,p,A.x,A.y,dt,.92)}
  if(has){let q=null,qd=5;opp.forEach(z=>{const d=vD(z,p);if(d<qd){qd=d;q=z}});let x=A.x,y=A.y;if(q){x+=(p.x-q.x)/(qd||1)*2.6;y+=(p.y-q.y)/(qd||1)*3.4}if(p.r==='A'&&vFw(p.s,B.x)>VW*.5){const k=VW-8.5;x=x*.45+(p.s?VW-k:k)*.55}return vMove(G,p,x,vCl(y,1.5,VH-1.5),dt,.94)}
  return vMove(G,p,A.x,A.y,dt,.9)}
function vMeet(G,p,dt){const B=G.ball,v=Math.hypot(B.vx,B.vy)||1,ux=B.vx/v,uy=B.vy/v,t=vCl((p.x-B.x)*ux+(p.y-B.y)*uy,0,30)+.8;return vMove(G,p,B.x+ux*t,B.y+uy*t,dt,1.08)}
/* ---------- un pas de temps ---------- */
function vsStep(G,dt){if(G.done)return;G.t+=dt;G.ctl.forEach(c=>{c.idle+=dt;if(c.sw>0)c.sw-=dt;if(c.ici>0)c.ici-=dt});
  if(G.ph==='ko'){G.pt-=dt;if(G.pt<=0){G.ph='play';G.free={s:G.kick,t:.9};vEm(G,{e:'go'})}return}
  if(G.ph==='goal'){G.pt-=dt;const B=G.ball;B.x=vCl(B.x+B.vx*dt,-1.1,VW+1.1);B.y+=B.vy*dt;B.vx*=.94;B.vy*=.94;if(G.pt<=0){if(G.gold)return vEnd(G);vsKick0(G,G.kick)}return}
  if(G.ph==='half')return;if(G.ph==='pc')return vPcStep(G,dt);if(G.ph==='spec')return vSpecStep(G,dt);
  G.ht=(G.ht||0)+dt;const B=G.ball,o0=vOwn(G);if(o0)G.st[o0.s].poss+=dt;
  if(G.free){G.free.t-=dt;if(G.free.t<=0||!o0)G.free=null}[0,1].forEach(s=>{vSp(G,s,dt*.55);const F=G.fx[s];for(const k in F)if(F[k]>0)F[k]-=dt});
  for(const t of G.T)for(const p of t.P){for(const k of ['stun','dodge','dash','cd','cs'])if(p[k]>0)p[k]-=dt;if(p.tk>0){p.tk-=dt;if(p.tk<=0&&!p.done)p.stun=Math.max(p.stun,.35)}p.E=vCl(p.E-(p===vOwn(G)?.35:Math.hypot(p.vx,p.vy)>4?.12:-.3)*dt,45,100)}
  /* qui est dirigé ? */
  for(const c of G.ctl){if(c.lock!=null){c.i=c.lock}else{const o=vOwn(G);let w=null;if(o){if(o.s===c.s)w=o.i}else if(B.to&&B.to.s===c.s)w=B.to.i;if(w==null&&c.sw<=0){const L=G.T[c.s].P.filter(p=>p.r!=='G'&&p.stun<=.2).sort((a,b)=>vD(a,B)-vD(b,B)),cur=G.T[c.s].P[c.i];if(L[0]&&(cur.r==='G'||cur.stun>.2||vD(cur,B)>vD(L[0],B)+2.4))w=L[0].i}if(w!=null&&w!==c.i){c.i=w;c.sw=0;c.ch=null}}
    if(c.ch!=null){c.ch+=dt;if(vOwn(G)!==G.T[c.s].P[c.i])c.ch=null;else if(c.ch>2.6)vFire(G,c)}}
  /* déplacements */
  for(const t of G.T){const mine=vOwn(G)&&vOwn(G).s===t.P[0].s,L=t.P.filter(p=>p.r!=='G'&&p.stun<=0&&!vAct(vCtl(G,p))).sort((a,b)=>vD(a,B)-vD(b,B)),hum=G.ctl.some(c=>c.s===t.P[0].s&&vAct(c)&&vD(t.P[c.i],B)<5),press=mine?[]:L.slice(0,G.coop&&t.P[0].s===1&&G.lv>0?2:1).filter(p=>!hum||vD(p,B)<3.5||!vOwn(G));
    for(const p of t.P){const c=vCtl(G,p);if(G.ph!=='play')return;if(p.tk>0){vMove(G,p,p.x+(p.tx-p.x)*3,p.y+(p.ty-p.y)*3,dt);const o=vOwn(G);if(o&&o.s!==p.s&&!p.done&&vD(o,p)<1.3&&!(G.free&&G.free.s===o.s))vTkRes(G,p,o);continue}
      if(vAct(c)&&!(p.r==='G'&&vOwn(G)!==p)){const m=Math.hypot(c.jx,c.jy);if(!vOwn(G)&&B.to&&B.to.s===p.s&&B.to.i===p.i&&(m<.25||B.t<.35)){vMeet(G,p,dt);continue}if(m>.15){const k=Math.min(1,m);vMove(G,p,p.x+c.jx/m*4*k,p.y+c.jy/m*4*k,dt,.45+.55*k)}else if(!vOwn(G)&&vD(p,B)<3)vMove(G,p,B.x,B.y,dt);else vMove(G,p,p.x,p.y,dt);
        if(p.r==='G'){p.think-=dt;if(p.think<=0){p.think=.4;p.hold=(p.hold||0)+.4;if(p.hold>2.6){p.hold=0;const z=vPassPick(G,p,p.s?-.2:.2,0);if(z)vPass(G,p,z.r)}}p.x=p.s?Math.max(p.x,VW-9):Math.min(p.x,9)}continue}
      vBrain(G,p,dt,press)}}
  /* ne pas se marcher dessus */
  const all=G.T[0].P.concat(G.T[1].P);for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],d=vD(a,b);if(d<.7&&d>.001){const k=(.7-d)/2/d;const x=(b.x-a.x)*k,y=(b.y-a.y)*k;a.x-=x;a.y-=y;b.x+=x;b.y+=y}}
  if(G.free){const o=vOwn(G);if(o)G.T[1-o.s].P.forEach(q=>{const d=vD(q,o);if(d<4.6&&d>.05&&q.r!=='G'){const k=Math.min(.25,4.6-d);q.x=vCl(q.x+(q.x-o.x)/d*k,.3,VW-.3);q.y=vCl(q.y+(q.y-o.y)/d*k,.3,VH-.3)}})}
  if(G.ph!=='play')return;vBall(G,dt);if(G.ph!=='play')return;
  /* bonus */
  if(G.bonus){G.it-=dt;if(G.it<=0&&G.items.length<2){G.it=12+G.r()*5;const ks=Object.keys(VBO);G.items.push({k:ks[Math.floor(G.r()*ks.length)],x:13+G.r()*(VW-26),y:7+G.r()*(VH-14),t:G.t});vEm(G,{e:'item'})}
    G.items=G.items.filter(z=>{const p=all.find(p=>p.r!=='G'&&p.stun<=0&&vD(p,z)<1.25);if(!p)return G.t-z.t<16;vBonus(G,p,z.k);return false})}
  /* fin de période : on laisse finir le tir en cours */
  if(G.ht>=G.half&&!(B.kind==='shot'&&!B.own)){if(G.H===1){G.H=2;G.ht=0;G.ph='half';G.kick=G.coop?0:1;vEm(G,{e:'half'})}else if(G.score[0]===G.score[1]&&G.H===2){G.H=3;G.ht=0;G.gold=true;G.half=Math.min(G.half,60);vEm(G,{e:'gold'});vsKick0(G,G.r()<.5?0:1)}else vEnd(G)}}
function vBonus(G,p,k){const F=G.fx[p.s],O=G.fx[1-p.s];if(k==='eclair')F.eclair=6;else if(k==='glace')O.glace=4;else if(k==='aimant')F.aimant=6;else if(k==='canon')F.canon=25;else if(k==='cadeau')vSp(G,p.s,45);else{const o=vOwn(G),v=o&&o.s!==p.s?o:vNear(G,1-p.s,G.ball.x,G.ball.y);v.stun=1.3;v.slip=G.t;if(o===v){G.ball.own=null;G.ball.vx=v.vx*.6;G.ball.vy=v.vy*.6;G.ball.kind='loose';G.ball.last={s:v.s,i:v.i};G.ball.t=0;G.ball.to=null}}vEm(G,{e:'bonus',s:p.s,i:p.i,k})}
function vEnd(G){G.done=true;G.ph='end';vEm(G,{e:'end'})}
function vsHalfGo(G){if(G.ph==='half')vsKick0(G,G.kick)}
/* simulation : deux ordinateurs */
function vsSim(o,on){const G=vsNew({...o,auto:true});let n=0;while(!G.done&&n++<60*60*20){vsStep(G,1/30);if(G.ph==='half')vsHalfGo(G);if(on)G.ev.forEach(e=>on(e,G));G.ev.length=0}G.steps=n;return G}
