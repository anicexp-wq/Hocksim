/* ---------- 1. choisir sa passe sur le terrain ---------- */
const tokPos=m=>[(m.x-3.33)/.9333,(m.y-4)/.92];
function passCands(M,all){
  const H=heroP(),hi=S.lineup.indexOf(H.id),hmv=MV.els.find(m=>m.el.dataset.u==hi),[hx]=hmv?tokPos(hmv):[60,50];
  const opp=MV.els.filter(m=>m.el.dataset.o!=null&&(isU8()||m.el.dataset.o!=='0')).map(m=>[...tokPos(m),+m.el.dataset.o]);
  return MV.els.filter(m=>m.el.dataset.u!=null&&+m.el.dataset.u!==hi&&(isU8()||+m.el.dataset.u!==0)).map(m=>{const [x,y]=tokPos(m),id=S.lineup[+m.el.dataset.u];let nd=99,ni=null;
    opp.forEach(o=>{const d=Math.hypot((o[0]-x)*.55,(o[1]-y)*.457);if(d<nd){nd=d;ni=o[2]}});const risk=clamp(1-(nd-1.5)/7,0,1),inC=inCircle2D(x,y);
    return {id,x,y,risk,inC,marker:ni,key:'u'+m.el.dataset.u,score:(x-hx)*.04+(inC?1.2:0)-risk*1.2}}).sort((a,b)=>b.score-a.score).slice(0,all?99:3);
}
const riskTxt=r=>r<.35?['🟢','sûr','#22C27A']:r<.65?['🟡','risqué','#FFC928']:['🔴','très risqué','#F0456F'];
function passMarks(c){L3.passT=c;document.querySelectorAll('#toks .tok.ptgt').forEach(e=>e.classList.remove('ptgt'));(c||[]).forEach((t,i)=>{const e=document.querySelector(`#toks [data-u="${t.key.slice(1)}"]`);if(e){e.classList.add('ptgt');e.style.setProperty('--pt',riskTxt(t.risk)[2]);e.dataset.pn=i+1}})}
function passPick(hm,stat){
  const M=ui.match,c=passCands(M);if(!c.length)return false;hm.phase='pick';hm.cands=c;hm.pstat=stat;passMarks(c);
  $('#sheet .sheetin').innerHTML=`<p class="sit">À qui passes-tu ? Les coéquipiers sont numérotés sur le terrain.</p><div class="choices">${c.map((t,i)=>{const p=byId(t.id),[ic,tx]=riskTxt(t.risk);return `<button class="btn" data-hero="pt${i}">${i+1}. ${esc(first(p))}<small>${t.inC?'dans le cercle':'en soutien'} · ${ic} ${tx}</small></button>`}).join('')}</div>`;
  sheetReserve();return true;
}
function passFrames(M,hm,ok,q){
  const H=heroP(),h=first(H),T=hm.target,b=byId(T.id),st=M.st,F=[],fr=(bb,t,c,d,x={})=>F.push(Object.assign({b:bb,t,c,d,min:M.min},x));
  if(!ok||R()<T.risk*.35){M.h.ko++;const oi=T.marker||rint(1,7);fr([T.x,T.y],`La passe de ${h} vers ${first(b)} est interceptée par le n°${M.oppNums[oi-1]||oi} !`,'',1.3,{oi});return F}
  M.h.ok++;affAdd(b.id,3);fr([T.x,T.y],`Superbe passe de ${h} vers ${first(b)} !`,'',1,{who:b.id});
  if(T.inC){st.u.sh++;const goal=R()<.38+.35*q*(1-T.risk*.5);if(goal){M.us++;M.scorers.push(b.id);M.h.a++;affAdd(b.id,4);fr([97,50],`BUT de ${first(b)} ! Passe décisive de ${h} !`,'goal',2.6,{who:b.id,goal:'u'})}else fr([92,44],`${first(b)} tire… arrêt du gardien !`,'',1.3,{who:null})}
  else{const cp=circlePt(1,T.y);fr(cp,`${first(b)} file dans le cercle…`,'',.9,{who:b.id});
    if(R()<.55){st.u.sh++;if(R()<.4){M.us++;M.scorers.push(b.id);M.h.a++;fr([97,50],`BUT de ${first(b)} ! Bien servi par ${h} !`,'goal',2.6,{who:b.id,goal:'u'})}else fr([92,44],`${first(b)} frappe, le gardien repousse.`,'',1.3,{who:null})}
    else fr(cp,`${first(b)} se fait reprendre la balle.`,'',1.1,{oi:rint(1,7)})}
  return F;
}
/* ---------- 2. dribbler en glissant le doigt ---------- */
function dribbleQTE(hm){
  const H=heroP(),n=S.div===2?2:3,T0=clamp(1.5-(H.tech-50)*.006,.9,1.8)*DIFF();
  Object.assign(hm,{phase:'qte',ch:'dribble',seq:Array.from({length:n},()=>R()<.5?'L':'R'),qi:0,qT:T0,qt:0,qsum:0,last:performance.now()});
  $('#sheet .sheetin').innerHTML=`<p class="sit">Feinte ! <b>Glisse le doigt</b> dans le sens de la flèche (ou touche la flèche).</p>
   <div class="qte"><span id="qarr">${hm.seq[0]==='L'?'⬅️':'➡️'}</span><b id="qstep">1/${n}</b></div><div class="qbar"><i id="qbar"></i></div>
   <div class="qbtns"><button class="btn" data-hero="qL">◀ Gauche</button><button class="btn" data-hero="qR">Droite ▶</button></div>`;
  sheetReserve();SND.ding();requestAnimationFrame(qteTick);
}
function qteTick(t){const hm=ui.hm;if(!hm||hm.phase!=='qte')return;hm.qt+=Math.min(.05,(t-hm.last)/1000);hm.last=t;const left=1-hm.qt/hm.qT,b=$('#qbar');if(b)b.style.width=Math.max(0,left*100)+'%';if(left<=0){qteEnd(false);return}requestAnimationFrame(qteTick)}
function qteInput(d){const hm=ui.hm;if(!hm||hm.phase!=='qte')return;if(d!==hm.seq[hm.qi]){SND.ko();qteEnd(false);return}
  hm.qsum+=1-hm.qt/hm.qT;SND.toc(.8);hm.qi++;hm.qt=0;const a=$('#qarr');if(a){a.classList.remove('pop');void a.offsetWidth;a.classList.add('pop')}
  if(hm.qi>=hm.seq.length){qteEnd(true);return}if(a)a.textContent=hm.seq[hm.qi]==='L'?'⬅️':'➡️';$('#qstep').textContent=`${hm.qi+1}/${hm.seq.length}`}
function qteEnd(ok){const hm=ui.hm;const Q=ok?clamp(hm.qsum/hm.seq.length,0,1):0;hm.phase='time';hm.forced={ok,q:Q};hm.label=hm.ch==='3d'?'Le 3D':'Dribble';if(ok){hm.zx=0;hm.zw=100;hm.cur=50-50*(1-Q)}else{hm.zx=60;hm.zw=10;hm.cur=0}heroStop()}
/* ---------- 3. gestes de glisse (dribble, plongeons) ---------- */
let SW0=null;
document.addEventListener('pointerdown',e=>{SW0=null;const hm=ui.hm;const inSheet=e.target.closest('#sheet'),inPC=e.target.closest('#pcc,.pccanvas,canvas');
  if((hm&&inSheet&&(hm.phase==='qte'||(hm.type==='save'&&!hm.done)))||(typeof PCG!=='undefined'&&PCG&&PCG.phase==='dive'&&inPC))SW0={x:e.clientX,y:e.clientY,t:performance.now()}},true);
document.addEventListener('pointerup',e=>{if(!SW0)return;const dx=e.clientX-SW0.x,dy=e.clientY-SW0.y;SW0=null;if(Math.max(Math.abs(dx),Math.abs(dy))<34)return;const hm=ui.hm;
  if(hm&&hm.phase==='qte'&&Math.abs(dx)>Math.abs(dy)){qteInput(dx<0?'L':'R');return}
  if(hm&&hm.phase==='qte'&&dy<0){qteInput('U');return}
  const z=Math.abs(dx)>Math.abs(dy)?(dx<0?0:2):(dy<0?1:-1);if(z<0)return;
  if(hm&&hm.type==='save'&&!hm.done){saveAnswer(z);return}
  if(typeof PCG!=='undefined'&&PCG&&PCG.phase==='dive')pcInput('z'+z)},true);
/* ---------- 4. penalty stroke interactif ---------- */
let STK=null;
function openStroke(M,side,pid,oi){
  const me=side==='u',H=heroP(),sh=me?(heroOn()&&H.pos!=='G'&&S.lineup.includes(H.id)?H:byId(pid)):null,gk=byId(S.lineup[0]),cap=!me&&M.cap&&oi===M.capIdx;
  STK={M,me,sh,gk,phase:me?'pick':'dive',t:0,last:performance.now(),z:null,oi,num:me?0:(cap?M.cap.num:M.oppNums[(oi||1)-1])};
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box mid fit sobox" role="dialog" aria-modal="true" aria-label="Penalty stroke">
   <h2 style="font-size:21px;flex:none">🎯 Penalty stroke ${me?`pour ${esc(S.teams[0].name)}`:`pour ${esc(M.opp.name)}`}</h2>
   <div class="sofield" id="stf"><div class="sogoal">${[0,1,2].map(z=>`<button class="soz" data-stk="z${z}" aria-label="${['Gauche','Milieu','Droite'][z]}"></button>`).join('')}</div>
     <div class="sokeep" id="stk"></div><div class="soshoot" id="sts"></div><div class="soball" id="stb"></div><div class="sores" id="str"></div></div>
   <div id="stctl"></div></div>`;
  $('#stk').innerHTML=figSVG(me?{color:M.opp.color,num:1,gk:true,seed:'o0'+M.opp.name}:{...figOf(gk),gk:true});
  $('#sts').innerHTML=figSVG(me?{...figOf(sh)}:cap?capFig(M,M.cap):{color:M.opp.color,num:STK.num,gk:false,seed:'o'+oi+M.opp.name});
  strokeSet(STK.phase);SND.whistle(1,true);
}
function strokeSet(ph){const K=STK;K.phase=ph;K.t=0;const el=$('#stctl'),zones=`<div class="zones"><button class="btn" data-stk="z0">◀ Gauche</button><button class="btn" data-stk="z1">Milieu</button><button class="btn" data-stk="z2">Droite ▶</button></div>`;
  if(ph==='pick')el.innerHTML=`<p class="sit">🎯 ${esc(first(K.sh))} tire. Où vises-tu ? (touche ou glisse)</p>${zones}`;
  if(ph==='power'){const w=clamp(16+(K.sh.att-55)*.4,10,28)*DIFF();K.pw={w,x:rint(10,90-Math.round(w)),cur:0,dir:1};el.innerHTML=`<p class="how">Frappe quand le curseur est dans le <b class="g">vert</b> !</p><div class="tbar"><div class="tzone" style="left:${K.pw.x}%;width:${w}%"></div><div class="tcur" id="stcur"></div></div><button class="btn go bigbtn" data-stk="shoot">TIRER !</button>`;requestAnimationFrame(strokeTick)}
  if(ph==='dive'){el.innerHTML=`<p class="sit">🧤 Le n°${K.num} va tirer : devine son côté ! (touche ou glisse)</p>${zones}<div class="qbar"><i id="stbar"></i></div>`;K.T=2.4*DIFF();requestAnimationFrame(strokeTick)}
  if(ph==='res')el.innerHTML='';}
function strokeTick(t){const K=STK;if(!K)return;const dt=Math.min(.05,(t-K.last)/1000);K.last=t;
  if(K.phase==='power'){const p=K.pw;p.cur+=p.dir*120*dt;if(p.cur>100||p.cur<0){p.dir*=-1;p.cur=clamp(p.cur,0,100)}const c=$('#stcur');if(c)c.style.left=p.cur+'%';requestAnimationFrame(strokeTick)}
  else if(K.phase==='dive'){K.t+=dt;const b=$('#stbar');if(b)b.style.width=Math.max(0,100-K.t/K.T*100)+'%';if(K.t>=K.T){strokeResolve(-1);return}requestAnimationFrame(strokeTick)}}
function strokeInput(v){const K=STK;if(!K)return;
  if(K.phase==='pick'&&v[0]==='z'){K.z=+v[1];document.querySelectorAll('#stf .soz')[K.z].classList.add('pick');strokeSet('power');return}
  if(K.phase==='power'&&v==='shoot'){const p=K.pw,ok=p.cur>=p.x&&p.cur<=p.x+p.w;K.q=ok?.6+.4*(1-Math.abs(p.cur-(p.x+p.w/2))/(p.w/2)):.15;strokeResolve(R()<clamp((55-50)/200,0,.12)?K.z:rint(0,2));return}
  if(K.phase==='dive'&&v[0]==='z'){strokeResolve(+v[1])}}
function strokeResolve(kz){
  const K=STK,M=K.M;strokeSet('res');let goal;
  if(K.me){goal=K.q<.3?R()<.25:kz===K.z?(K.q>.9&&R()<.3):R()<.95}
  else{const z=rint(0,2);K.z=z;goal=kz<0?R()<.9:kz===z?R()<.2:R()<.92}
  const X=[22,50,78],b=$('#stb'),kp=$('#stk');if(kz>=0)kp.classList.add('d'+kz);b.style.left=X[K.z]+'%';b.style.top='24%';
  const r=$('#str');r.textContent=goal?'BUT !':'ARRÊT !';setTimeout(()=>r.classList.add('on'),350);SND.hit();setTimeout(()=>goal?(SND.net(),SND.roar(1)):SND.ooh(),350);
  const F=[],fr=(bb,t,c,d,x={})=>F.push(Object.assign({b:bb,t,c,d,min:M.min},x));
  if(K.me){M.st.u.sh++;if(goal){M.us++;M.scorers.push(K.sh.id);if(K.sh.id===S.hero)M.h.g++;fr([97,50],`BUT ! ${first(K.sh)} transforme le penalty stroke !`,'goal',2.6,{who:K.sh.id,goal:'u',valid:true})}else fr([90,44],`Le gardien arrête le stroke de ${first(K.sh)} !`,'',1.4,{who:null})}
  else{M.st.o.sh++;if(goal){M.them++;fr([2,50],`Le stroke est transformé.`,'bad',2,{oi:K.oi,goal:'o',valid:true})}else{if(K.gk.id===S.hero)M.h.sv++;fr([8,46],`${first(K.gk)} arrête le stroke ! Quelle parade !`,'',1.6,{who:K.gk.id})}}
  setTimeout(()=>{STK=null;closeModal();M.q=F.concat(M.q);M.running=true;loop()},1700);
}
document.addEventListener('pointerdown',e=>{if(!STK)return;const b=e.target.closest('[data-stk]');if(b){e.preventDefault();strokeInput(b.dataset.stk);return}if(STK.phase==='power'&&e.target.closest('#stf')){e.preventDefault();strokeInput('shoot')}});
let SK0=null;
document.addEventListener('pointerdown',e=>{SK0=STK&&(STK.phase==='pick'||STK.phase==='dive')?{x:e.clientX,y:e.clientY}:null},true);
document.addEventListener('pointerup',e=>{if(!SK0||!STK)return;const dx=e.clientX-SK0.x,dy=e.clientY-SK0.y;SK0=null;if(Math.max(Math.abs(dx),Math.abs(dy))<34)return;const z=Math.abs(dx)>Math.abs(dy)?(dx<0?0:2):(dy<0?1:-1);if(z>=0)strokeInput('z'+z)},true);

/* ---------- 🎮 séquences jouables au joystick (moments ⭐ de champ) ---------- */
let JG=null;
const JW=45.7, JL=27.5, JGX=22.85, JCR=12.3;
function joyOn(){return false}
function openJoy(f){
  const M=ui.match,H=heroP(),def=f.heroMoment==='def',dv=[.92,1,1.1][S.div]||1;
  const el=document.createElement('div');el.className='joy';el.innerHTML=`<canvas id="jcv"></canvas>
   <div class="jhud"><b id="jmsg">${def?'🛡️ Empêche-le de marquer : approche-toi et TACLE !':'⚽ Entre dans le cercle et marque !'}</b><div class="jtime"><i id="jtime"></i></div></div>
   <div class="jstick" id="jstick"><div class="jknob" id="jknob"></div></div>
   <div class="jbtns">${def?`<button class="jb big" data-j="tacle">TACLE</button>`:`<button class="jb big" data-j="tir">TIR</button><button class="jb" data-j="passe">PASSE</button>`}<button class="jb" data-j="sprint">SPRINT</button>${!def&&specReady(M)&&heroSpec()&&heroSpec().t!=='def'&&heroSpec().t!=='save'?`<button class="jb spec" data-j="spec">${heroSpec().ic}</button>`:''}</div>
   <button class="jskip" data-j="skip">Boutons classiques</button>`;
  document.body.appendChild(el);
  const ent=(x,y,team,role,o,sp)=>({x,y,vx:0,vy:0,team,role,o,sp,fx:0,fy:1,stun:0});
  const me=ent(def?JGX+rint(-6,6):JGX+rint(-10,10),def?18:6,'u','hero',{...figOf(H),gk:false},6.4);
  const mates=onField().filter(p=>p.id!==H.id&&p.pos!=='G').slice(0,2).map((p,i)=>ent(i?36:10,def?20:9+i*3,'u','mate',{...figOf(p),gk:false,pid:p.id},5.4));
  const oc=M.opp.color, on=k=>M.oppNums[k-1]||k+1, capOn=M.cap&&M.capIdx;
  const oppO=k=>capOn&&k===M.capIdx?capFig(M,M.cap):{color:oc,num:on(k),gk:false,seed:'o'+k+M.opp.name};
  let defs,gk,att=null;
  if(!def){defs=[ent(me.x,13,'o','press',oppO(1),5*dv),ent(JGX-7,19,'o','mark',oppO(2),4.8*dv),ent(JGX+3,22,'o','zone',oppO(3),4.6*dv)];gk=ent(JGX,26.8,'o','gk',{color:oc,num:1,gk:true,seed:'o0'+M.opp.name},4)}
  else{att=ent(JGX+rint(-8,8),4,'o','carrier',oppO(M.capIdx&&R()<.4?M.capIdx:5),5.1*dv);defs=[att,ent(JGX+(att.x<JGX?10:-10),3,'o','support',oppO(6),5*dv)];gk=ent(JGX,26.8,'u','gk',{...figOf(byId(S.lineup[0])),gk:true},4)}
  const all=[me,...mates,...defs,gk];
  const ball={x:me.x,y:me.y+.8,vx:0,vy:0,owner:def?att:me,shot:null,trail:[]};
  JG={M,f,H,def,el,me,mates,defs,gk,att,all,ball,t:0,T:def?12:15,joy:{x:0,y:0},sprint:false,charge:-1,over:false,last:performance.now(),dv,msg:'',tackleCd:0};
  joyInput(el);requestAnimationFrame(joyLoop);SND.whistle(1,true);
}
function joyInput(el){
  const st=el.querySelector('#jstick'),kn=el.querySelector('#jknob');let jp=null,c0=null;
  el.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-j]');if(b){e.preventDefault();joyBtn(b.dataset.j,true,e.pointerId);b.classList.add('on');return}
    if(e.clientX<innerWidth*.55&&!jp){jp=e.pointerId;c0=[e.clientX,e.clientY];st.style.left=(e.clientX-60)+'px';st.style.top=(e.clientY-60)+'px';st.classList.add('act')}});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==jp)return;let dx=e.clientX-c0[0],dy=e.clientY-c0[1];const d=Math.hypot(dx,dy),m=50;if(d>m){dx*=m/d;dy*=m/d}kn.style.transform=`translate(${dx}px,${dy}px)`;JG.joy={x:dx/m,y:-dy/m}});
  const up=e=>{const b=e.target.closest&&e.target.closest('[data-j]');if(e.pointerId===jp){jp=null;JG.joy={x:0,y:0};kn.style.transform='';st.classList.remove('act')}
    el.querySelectorAll('.jb.on').forEach(x=>{if(!b||x===b){x.classList.remove('on');joyBtn(x.dataset.j,false)}})};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}
function joyBtn(k,down){const G=JG;if(!G||G.over)return;
  if(k==='sprint')G.sprint=down;
  if(k==='skip'&&down){joyEnd('skip');return}
  if(k==='tir'){if(down){if(G.ball.owner===G.me)G.charge=0}else if(G.charge>=0){joyShoot(G.me,G.charge);G.charge=-1}}
  if(k==='passe'&&down){if(G.ball.owner===G.me)joyPass(G.me);else if(G.ball.owner&&G.ball.owner.role==='mate'){G.ball.owner.callT=0}}
  if(k==='tacle'&&down)joyTackle();
  if(k==='spec'&&down){const sp=heroSpec();if(G.ball.owner===G.me&&(sp.k==='tornade'||sp.k==='meteore')&&!inC(G.me)){G.msg='Entre dans le cercle pour ton coup spécial !';return}joyEnd('spec')}
}
const inC=e=>Math.hypot(e.x-JGX,(JL-e.y)*1)<=JCR;
function joyPass(from,to){const G=JG,cands=G.all.filter(e=>e.team===from.team&&e!==from&&e.role!=='gk');if(!cands.length)return;
  const jd=Math.hypot(G.joy.x,G.joy.y)>.3?[G.joy.x,G.joy.y]:null;
  to=to||cands.map(e=>{const dx=e.x-from.x,dy=e.y-from.y,d=Math.hypot(dx,dy)||1;const al=jd?(dx*jd[0]+dy*jd[1])/d:dy/d;return [e,al-d*.01]}).sort((a,b)=>b[1]-a[1])[0][0];
  const tx=to.x+to.vx*.45,ty=to.y+to.vy*.45,dx=tx-from.x,dy=ty-from.y,d=Math.hypot(dx,dy)||1,v=Math.min(18,9+d*.5);
  Object.assign(G.ball,{owner:null,vx:dx/d*v,vy:dy/d*v,from,passTo:to,shot:null});from.noGrab=.35;SND.toc(.7)}
function joyShoot(sh,ch){const G=JG,c=clamp(ch,0,1),p=byId(sh===G.me?G.H.id:sh.o.pid)||G.H,acc=(p.att||60);
  const aimX=JGX+clamp(G.joy.x,-1,1)*1.6+(R()-.5)*(3.2-acc*.025)*(1.2-c*.5),aimY=JL+1;const dx=aimX-sh.x,dy=aimY-sh.y,d=Math.hypot(dx,dy)||1,v=14+c*16;
  Object.assign(G.ball,{owner:null,vx:dx/d*v,vy:dy/d*v,shot:{by:sh,inside:inC(sh),v},from:sh,passTo:null});sh.noGrab=.5;SND.hit();if(G.def)return;
  G.msg=inC(sh)?'Frappe !':'Tir de loin… (hors du cercle !)'}
function joyTackle(){const G=JG,b=G.ball,me=G.me;if(G.tackleCd>0||me.stun>0)return;G.tackleCd=.6;
  const own=b.owner,tgt=own&&own.team==='o'?own:null,dist=tgt?Math.hypot(tgt.x-me.x,tgt.y-me.y):Math.hypot(b.x-me.x,b.y-me.y);
  me.vx+=me.fx*6;me.vy+=me.fy*6;SND.toc(1);
  if(dist<1.8){const p=chance(G.H.def,tgt?.55:.75);if(R()<p){b.owner=me;b.shot=null;G.msg='Tacle réussi !';joyEnd('rec');return}else{me.stun=.7;G.msg='Tacle raté…'}}else{me.stun=.35;G.msg='Trop loin !'}}
const chance=(st,base)=>clamp(base+(st-60)*.008,.2,.9);
function joyLoop(t){const G=JG;if(!G||G.over)return;const dt=Math.min(.05,(t-G.last)/1000);G.last=t;G.t+=dt;G.tackleCd=Math.max(0,G.tackleCd-dt);
  const b=G.ball,me=G.me;if(G.charge>=0)G.charge=Math.min(1,G.charge+dt*1.4);
  /* joueur ⭐ */
  if(me.stun>0)me.stun-=dt;else{const j=G.joy,m=Math.hypot(j.x,j.y),spd=me.sp*(G.sprint?1.3:1)*(b.owner===me?.92:1);const tx=m>.12?j.x/Math.max(1,m)*spd*Math.min(1,m*1.3):0,ty=m>.12?j.y/Math.max(1,m)*spd*Math.min(1,m*1.3):0;
    me.vx+=(tx-me.vx)*Math.min(1,dt*8);me.vy+=(ty-me.vy)*Math.min(1,dt*8);if(m>.12){me.fx=j.x/m;me.fy=j.y/m}}
  /* IA */
  const own=b.owner,goalY=JL;
  G.all.forEach(e=>{if(e===me)return;if(e.noGrab>0)e.noGrab-=dt;let tx=e.x,ty=e.y;
    if(e.role==='gk'){tx=clamp(b.x,JGX-2.4,JGX+2.4);ty=26.6;if(b.shot&&!G.def&&e.team==='o'||b.shot&&G.def&&e.team==='u'){const tl=(JL-b.y)/Math.max(1,b.vy);if(tl>0&&tl<1.2)tx=clamp(b.x+b.vx*tl,JGX-3.2,JGX+3.2)}}
    else if(!G.def){
      if(e.team==='u'){if(own===e){e.hold=(e.hold||0)+dt;tx=JGX+(e.x<JGX?-4:4);ty=Math.min(e.y+3,22);const open=!G.defs.some(d=>Math.hypot(d.x-me.x,d.y-me.y)<3);
          if(e.callT!=null||(e.hold>.9&&open)){e.callT=null;e.hold=0;joyPass(e,me)}else if(inC(e)&&e.hold>1.1){e.hold=0;joyShoot(e,.6)}}
        else{const k=G.mates.indexOf(e);tx=k?JGX+9:JGX-9;ty=clamp(me.y+(k?4:2),8,21)}}
      else{if(e.role==='press'){tx=(own||b).x;ty=(own||b).y+.6}else if(e.role==='mark'){const mm=G.mates[0];tx=mm.x+(JGX-mm.x)*.15;ty=mm.y+1.2}else{tx=(b.x+JGX)/2;ty=Math.min(25,(b.y+JL)/2+3)}}}
    else{
      if(e.team==='o'){if(own===e){const zig=Math.sin(G.t*2.4+e.x)*6;tx=JGX+zig;ty=e.y+6;e.hold=(e.hold||0)+dt;if(inC(e)&&e.hold>.6&&Math.hypot(JGX-e.x,JL-e.y)<10){joyShoot(e,.5+R()*.4);e.hold=0}
          if(G.t>1.5&&e.role==='carrier'&&R()<dt*.25&&G.defs[1])joyPass(e,G.defs[1])}
        else{tx=own&&own.team==='o'?own.x+(own.x<JGX?8:-8):b.x;ty=own?Math.min(own.y+2,22):b.y}}
      else{const tgt=own&&own.team==='o'?own:b;tx=tgt.x+(JGX-tgt.x)*.3;ty=Math.min(tgt.y+3,24)}}
    const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy),sp=e.sp*(e.role==='gk'?1.4:1);const vx=d>.2?dx/d*Math.min(sp,d*3):0,vy=d>.2?dy/d*Math.min(sp,d*3):0;
    e.vx+=(vx-e.vx)*Math.min(1,dt*6);e.vy+=(vy-e.vy)*Math.min(1,dt*6);if(d>.3){e.fx=dx/d;e.fy=dy/d}});
  G.all.forEach(e=>{e.x=clamp(e.x+e.vx*dt,.5,JW-.5);e.y=clamp(e.y+e.vy*dt,.5,JL-.3)});
  /* tacles adverses sur le porteur de Grez */
  if(own&&own.team==='u'&&own.role!=='gk'){const dd=G.all.find(e=>e.team==='o'&&e.role!=='gk'&&Math.hypot(e.x-own.x,e.y-own.y)<1.05);if(dd){dd.tk=(dd.tk||0)+dt;if(dd.tk>.3){dd.tk=0;const tech=own===me?G.H.tech:60;if(R()<clamp(.3+(60-tech)*.01+(G.sprint&&own===me?-.08:0),.12,.55)*G.dv){b.owner=dd;b.shot=null;G.msg='Balle perdue…';SND.ko();if(!G.def){joyEnd('lost');return}}}}}
  if(G.def&&own&&own.team==='u'&&own.role!=='gk'&&own!==me){joyEnd('rec');return}
  /* balle */
  if(b.owner){const o=b.owner;b.x=o.x+o.fx*.75;b.y=o.y+o.fy*.75;b.vx=o.vx;b.vy=o.vy}
  else{b.x+=b.vx*dt;b.y+=b.vy*dt;const fr=b.shot?.6:1.6;b.vx*=Math.max(0,1-fr*dt);b.vy*=Math.max(0,1-fr*dt);
    if(b.y>=JL-.2&&Math.abs(b.x-JGX)<=1.83&&b.shot){joyGoalCheck();return}
    if(b.y>=JL-.2||b.x<.3||b.x>JW-.3||b.y<.3){joyEnd(G.def?'rec':'out');return}
    const sp=Math.hypot(b.vx,b.vy);
    for(const e of G.all){if(e.noGrab>0)continue;const d=Math.hypot(e.x-b.x,e.y-b.y);if(d<(e.role==='gk'?1.5:.95)&&(sp<16||e.role==='gk'||R()<.25)){
      if(b.shot&&e.role==='gk'){const save=R()<clamp(.55-(b.shot.v-18)*.02+(e.team==='u'?.05:0),.25,.8);if(save){b.owner=e;b.shot=null;SND.ooh();joyEnd(G.def?'saveU':'saved');return}else continue}
      b.owner=e;b.shot=null;b.passTo=null;if(e.team==='o'&&!G.def){G.msg='Interception…';joyEnd('lost');return}if(e.team==='u'&&G.def&&e!==me&&e.role!=='gk'){joyEnd('rec');return}if(e===me&&G.def){joyEnd('rec');return}break}}
    if(sp<.4&&!b.owner&&!b.shot){b.vx=b.vy=0}}
  b.trail.push([b.x,b.y]);if(b.trail.length>10)b.trail.shift();
  if(G.t>=G.T){joyEnd(G.def?'rec':'time');return}
  joyDraw();requestAnimationFrame(joyLoop)}
function joyGoalCheck(){const G=JG,s=G.ball.shot;if(!s){joyEnd('out');return}
  const gk=G.gk,save=Math.abs(gk.x-G.ball.x)<1.1&&R()<clamp(.6-(s.v-18)*.025,.2,.7);if(save){joyEnd(G.def?'saveU':'saved');return}
  if(G.def){joyEnd('goalO');return}joyEnd(s.inside?(s.by===G.me?'goal':'goalMate'):'annul')}
function joyDraw(){const G=JG,cv=document.getElementById('jcv');if(!cv)return;const dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(cv.width!==W*dpr){cv.width=W*dpr;cv.height=H*dpr}
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);const vw=W<H?24:40,s=Math.min(W/vw,(H-230)/(JL+1));G.cx=G.cx==null?G.me.x:G.cx+(G.me.x-G.cx)*.08;const cx=clamp(G.cx,vw/2-1,JW-vw/2+1),ox=W/2-cx*s,oy=96,X=x=>ox+x*s,Y=y=>oy+(JL-y)*s;
  c.fillStyle='#0d2c55';c.fillRect(0,0,W,H);for(let k=0;k<8;k++){c.fillStyle=k%2?'#1D5FAA':'#18528F';c.fillRect(ox,Y(JL-k*JL/8),JW*s,JL/8*s)}
  c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(ox,Y(JL),JW*s,JL*s);c.beginPath();c.arc(X(JGX),Y(JL),JCR*s,0,Math.PI);c.stroke();
  c.setLineDash([6,6]);c.beginPath();c.arc(X(JGX),Y(JL),(JCR+4.6)*s,0,Math.PI);c.stroke();c.setLineDash([]);
  c.fillStyle='#fff';c.fillRect(X(JGX-1.83),Y(JL)-10,3.66*s,10);c.strokeStyle='#000';c.strokeRect(X(JGX-1.83),Y(JL)-10,3.66*s,10);
  const b=G.ball;c.fillStyle='rgba(255,230,120,.5)';b.trail.forEach((p,i)=>{c.globalAlpha=i/b.trail.length*.6;c.beginPath();c.arc(X(p[0]),Y(p[1]),3+i*.4,0,7);c.fill()});c.globalAlpha=1;
  [...G.all].sort((a,b2)=>b2.y-a.y).forEach(e=>{const hh=Math.max(40,3.3*s),ww=hh/1.3,x=X(e.x),y=Y(e.y);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y,ww*.4,ww*.14,0,0,7);c.fill();
    if(e===G.me){c.strokeStyle=inC(e)?'#22C27A':'#FFC928';c.lineWidth=3;c.beginPath();c.ellipse(x,y,ww*.55,ww*.2,0,0,7);c.stroke()}
    else if(G.M.cap&&e.o.nm===G.M.cap.name.toUpperCase()){c.strokeStyle='#ff3b5c';c.lineWidth=2.5;c.beginPath();c.ellipse(x,y,ww*.5,ww*.18,0,0,7);c.stroke()}
    const mv=Math.hypot(e.vx,e.vy)>.6,ph=Math.floor(G.t*9+e.x)%SHR.PH,[vw,fl]=viewFor(e.fx,e.fy,0);
    const im=spr({...e.o,view:vw,flip:fl,pose:STYL()?{ph:mv?ph:0,a:mv?1:0,m:'c',d:0}:{l:mv?[-20,0,20,0][Math.floor(G.t*9)%4]:0}});
    if(e.stun>0)c.globalAlpha=.55;if(im.complete&&im.naturalWidth)c.drawImage(im._c||im,x-ww/2,y-hh,ww,hh);c.globalAlpha=1;
    if(e===G.me){c.font='800 12px sans-serif';c.textAlign='center';c.fillStyle='#FFC928';c.fillText('⭐ '+first(G.H),x,y-hh-4)}});
  c.fillStyle='#FFD21F';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.arc(X(b.x),Y(b.y),5,0,7);c.fill();c.stroke();
  if(G.charge>=0){const x=X(G.me.x),y=Y(G.me.y)+10;c.fillStyle='#000';c.fillRect(x-22,y,44,7);c.fillStyle=G.charge>.85?'#F0456F':'#FFC928';c.fillRect(x-22,y,44*G.charge,7)}
  const tb=document.getElementById('jtime');if(tb)tb.style.width=Math.max(0,100-G.t/G.T*100)+'%';
  const mb=document.getElementById('jmsg');if(mb&&G.msg){mb.textContent=G.msg;G.msg=''}else if(mb&&!G.def&&G.ball.owner===G.me)mb.textContent=inC(G.me)?'✅ Dans le cercle : TIRE !':'⚽ Entre dans le cercle et marque !'}
function joyEnd(res){const G=JG;if(!G||G.over)return;G.over=true;const M=G.M,H=G.H,h=first(H),st=M.st,F=[],fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:M.min},x));
  const close=()=>{G.el.remove();JG=null};
  if(res==='skip'){close();openHeroClassic(G.f);return}
  if(res==='spec'){close();ui.hm={type:G.def?'def':'att',n:G.f.n,phase:'time',ch:'spec',inside:true,zx:0,zw:100,cur:50,label:heroSpec().name};heroStop();return}
  let ok=false,lab=G.def?'Défense':'Attaque';
  switch(res){
    case 'goal':ok=true;st.u.sh++;M.us++;M.scorers.push(H.id);M.h.g++;M.noReplay=true;fr([97,50],`BUT ! ${h} marque au bout d’une action de folie !`,'goal',2.6,{who:H.id,goal:'u',valid:true});lab='But';break;
    case 'goalMate':{ok=true;const mp=byId(G.ball.shot.by.o.pid)||pick(onField());st.u.sh++;M.us++;M.scorers.push(mp.id);M.h.a++;M.noReplay=true;fr([97,50],`BUT de ${first(mp)} ! Superbe combinaison avec ${h} !`,'goal',2.6,{who:mp.id,goal:'u',valid:true});lab='Passe décisive';break}
    case 'annul':st.u.sh++;fr([60,40],`${h} tire de loin…`,'',.6,{who:H.id});fr([97,50],`La balle finit au fond !`,'goal',1.4,{who:H.id,goal:'u'});M.us++;M.scorers.push(H.id);M.h.g++;lab='Tir de loin';break;
    case 'saved':st.u.sh++;fr([92,44],`Le gardien arrête la frappe de ${h} !`,'',1.4,{who:null});lab='Tir';break;
    case 'lost':M.h.ko++;fr([70,50],`${h} perd la balle, ${M.opp.name} récupère.`,'',1.2,{oi:2});lab='Balle perdue';break;
    case 'out':fr([90,20],`La balle sort, remise en jeu pour ${M.opp.name}.`,'',1.1,{oi:1});lab='Sortie';break;
    case 'time':fr([75,50],`L’action de ${h} s’éteint, ${M.opp.name} récupère.`,'',1.1,{oi:2});lab='Temps écoulé';break;
    case 'rec':ok=true;M.h.rec++;fr([30,50],`${h} et la défense récupèrent la balle !`,'',1.2,{who:H.id});lab='Récupération';break;
    case 'saveU':ok=true;st.o.sh++;fr([8,46],`Arrêt de notre gardien !`,'',1.4,{who:S.lineup[0]});lab='Défense';break;
    case 'goalO':st.o.sh++;M.them++;M.h.ko++;fr([2,50],`${M.opp.name} marque malgré ${h}…`,'bad',2,{oi:5,goal:'o',valid:true});lab='Défense';break;
  }
  if(ok)M.h.ok++;M.hs=ok?(M.hs||0)+1:0;close();SND.whistle(1);
  actionFX(ok||res==='annul'&&false,lab,null,()=>{M.q=F.concat(M.q);M.running=true;loop()});
}

/* ---------- gestes propres à chaque action (avec réussite en pourcentage) ---------- */
function gestDone(hm,ok,q,p,label){hm.forced={ok,q:clamp(q,0,1),p};hm.label=label||hm.label;hm.phase='time';heroStop()}
const gPmax=st=>clamp((.8+(st-50)*.004)*heroF()*talMult(ui.hm&&ui.hm.ch)*bowMult(ui.hm&&ui.hm.ch),.3,.95);
/* TIR : glisser vers le coin du but */
function gestShot(hm){tip('shot');
  const H=heroP();hm.phase='gest';hm.ch='tir';hm.label=hm.inside?'Tir':'Tir de loin';
  $('#sheet .sheetin').innerHTML=`<p class="sit">🎯 Glisse du ballon vers le but ! Vise loin du gardien. Glissé long = frappe forte (mais pas trop !)</p>
   <div class="gshot" id="gs"><div class="ggoal"><span class="gnet"></span><span class="ggk" id="ggk">🧤</span></div><span class="gaim" id="gaim"></span><span class="gball" id="gball">⚽</span></div><p class="pctl" id="gtxt">&nbsp;</p>`;
  const M0=ui.match,hab=(M0.habit=M0.habit||{s:[],p:[]}),nR=talHas('B2')?3:2,ls=hab.s.slice(-nR),read=ls.length===nR&&ls.every(x=>x===ls[0])&&ls[0]!=='C'?ls[0]:null;
  sheetReserve();const el=$('#gs');let gx=read==='L'?.33:read==='R'?.67:.5,dir=1,t0=performance.now(),start=null,done=false;if(read){$('#gtxt').textContent='🧤 Attention : le gardien commence à lire tes tirs…'}
  const tick=t=>{if(done||!$('#ggk'))return;gx+=dir*(t-t0)/1000*.28*DIFF();t0=t;if(read){gx+=dir*.0;}if(gx>.72||gx<.28){dir*=-1;gx=clamp(gx,.28,.72)}$('#ggk').style.left=(gx*100)+'%';requestAnimationFrame(tick)};requestAnimationFrame(tick);
  el.addEventListener('pointerdown',e=>{e.preventDefault();const r=el.getBoundingClientRect();start={x:e.clientX,y:e.clientY,r}});
  const fin=(ax,len)=>{
    const side=ax<.42?'L':ax>.58?'R':'C';hab.s.push(side);const readHit=read&&side===read;
    const wide=ax<.17||ax>.83,aimF=(wide?.15:clamp(Math.abs(ax-gx)/.32,.2,1))*(readHit?.55:1),powF=len<.2?.3:len<.4?.7:len<=.95?1:len<=1.15?.75:.4,p=clamp(gPmax(H.att)*aimF*powF,.04,.95);
    const b=$('#gball');b.style.transition='all .35s ease-out';b.style.left=(ax*100)+'%';b.style.top=len>1.15?'-12%':'14%';$('#gtxt').textContent=`${Math.round(p*100)} % de chances`+(readHit?' 🧤 Le gardien a lu ton tir !':'')+(wide?' (à côté du cadre !)':len<.2?' (trop mou)':len>1.15?' (trop fort, au-dessus ?)':'');
    setTimeout(()=>gestDone(hm,R()<p,aimF*powF,p),450)};
  const gy=gyroOk();let gax=.5,gpow=0,gdir=1;if(gy){$('#gtxt').textContent='📱 Incline le téléphone pour viser, puis touche pour tirer quand la puissance est bonne !';const gk2=t=>{if(done||!$('#gaim'))return;gax=clamp(.5+(GYRO.g||0)/50,0,1);gpow+=gdir*.02;if(gpow>1.25||gpow<0){gdir*=-1;gpow=clamp(gpow,0,1.25)}const a=$('#gaim');a.style.left=(gax*100)+'%';a.style.top=(80-gpow*55)+'%';a.textContent='🎯';requestAnimationFrame(gk2)};requestAnimationFrame(gk2)}
  el.addEventListener('pointerdown',e=>{if(!gy||done)return;e.preventDefault();done=true;const b=$('#gball');b.style.transition='all .35s ease-out';b.style.left=(gax*100)+'%';b.style.top=gpow>1.15?'-12%':'14%';fin(gax,gpow)},true);
  el.addEventListener('pointerup',e=>{if(gy||!start||done)return;done=true;const r=start.r,dx=e.clientX-start.x,dy=e.clientY-start.y;
    const ax=clamp((r.width/2+dx)/r.width,0,1),len=clamp(-dy/(r.height*.8),0,1.4);
    const b=$('#gball');b.style.transition='all .35s ease-out';b.style.left=(ax*100)+'%';b.style.top=len>1.15?'-12%':'14%';fin(ax,len)});
}
/* PASSE : tracer la passe vers un coéquipier du mini-terrain */
function gestPass(hm){tip('pass');
  const M=ui.match,c=passCands(M);if(!c.length)return false;hm.phase='gest';hm.ch='passe';hm.cands=c;passMarks(c);
  const H=heroP(),hi=S.lineup.indexOf(H.id),hmv=MV.els.find(m=>m.el.dataset.u==hi),[hx,hy]=hmv?tokPos(hmv):[60,50];
  const opp=MV.els.filter(m=>m.el.dataset.o!=null&&m.el.dataset.o!=='0').map(tokPos);
  const map=(x,y)=>[50+(y-hy)*-1.6,82-(x-hx)*1.6];
  const dots=c.map((t,i)=>{const [X,Y]=map(t.x,t.y);t.sx=X;t.sy=Y;return `<span class="gm mate" style="left:${clamp(X,5,95)}%;top:${clamp(Y,5,95)}%;--rc:${riskTxt(t.risk)[2]}">${i+1}<small>${esc(first(byId(t.id)))}</small></span>`}).join('');
  const odots=opp.map(([x,y])=>{const [X,Y]=map(x,y);return X>0&&X<100&&Y>0&&Y<100?`<span class="gm opp" style="left:${X}%;top:${Y}%"></span>`:''}).join('');
  $('#sheet .sheetin').innerHTML=`<p class="sit">🎯 Trace la passe du doigt, depuis ⭐ vers le coéquipier choisi (vert = sûr, rouge = risqué).</p>
   <div class="gpass" id="gp"><svg class="gline" id="gline"><line id="gl" x1="0" y1="0" x2="0" y2="0"/></svg>${odots}${dots}<span class="gm me" style="left:50%;top:82%">⭐</span></div><p class="pctl" id="gtxt">&nbsp;</p>`;
  sheetReserve();const el=$('#gp');let st=null,done=false;
  el.addEventListener('pointerdown',e=>{e.preventDefault();st={x:e.clientX,y:e.clientY,r:el.getBoundingClientRect()}});
  el.addEventListener('pointermove',e=>{if(!st)return;const r=st.r,l=$('#gl');l.setAttribute('x1',r.width*.5);l.setAttribute('y1',r.height*.82);l.setAttribute('x2',r.width*.5+(e.clientX-st.x));l.setAttribute('y2',r.height*.82+(e.clientY-st.y))});
  el.addEventListener('pointerup',e=>{if(!st||done)return;const r=st.r,dx=e.clientX-st.x,dy=e.clientY-st.y,len=Math.hypot(dx,dy);if(len<25){st=null;return}done=true;
    const ang=Math.atan2(dy,dx);let best=null,be=9;c.forEach(t=>{const tx=(t.sx-50)/100*r.width,ty=(t.sy-82)/100*r.height,a=Math.atan2(ty,tx);let d=Math.abs(a-ang);if(d>Math.PI)d=2*Math.PI-d;if(d<be){be=d;best=t}});
    const hab=(M.habit=M.habit||{s:[],p:[]}),lp=hab.p.slice(-2),readP=lp.length===2&&lp[0]===best.id&&lp[1]===best.id;hab.p.push(best.id);
    const errDeg=be*180/Math.PI,lenF=clamp(len/(r.height*.35),.5,1),angF=clamp(1-errDeg/45,0,1);hm.target={...best,risk:clamp(best.risk+(readP?.3:0),0,1)};best.risk=hm.target.risk;
    const p=clamp(gPmax(H.tech)*(1-best.risk*.55)*angF*lenF,.04,.95);$('#gtxt').textContent=`Vers ${first(byId(best.id))} : ${Math.round(p*100)} % de chances`+(readP?' 👀 La défense a lu ta passe (3e fois au même) !':'')+(errDeg>30?' (passe mal orientée)':'');
    setTimeout(()=>gestDone(hm,R()<p,angF*lenF,p,'Passe'),450)});
  return true;
}
/* TACLE : toucher quand le cercle est pile sur l'attaquant */
function gestTackle(hm){tip('tackle');
  const H=heroP();hm.phase='gest';hm.ch='tacle';hm.label='Tacle';
  $('#sheet .sheetin').innerHTML=`<p class="sit">🛡️ Touche l’écran quand le cercle blanc est pile sur l’attaquant !</p>
   <div class="gtack" id="gt"><span class="gtgt">🏃</span><span class="gring" id="gr"></span></div><p class="pctl" id="gtxt">&nbsp;</p>`;
  sheetReserve();const el=$('#gt'),T=1.05/DIFF(),t0=performance.now();let done=false,rr=1;
  const tick=t=>{if(done||!$('#gr'))return;const k=((t-t0)/1000)/T;if(k>2.2){done=true;$('#gtxt').textContent='Trop tard !';setTimeout(()=>gestDone(hm,false,0,0),350);return}
    rr=Math.abs(1-(k%1.1))*1.6;$('#gr').style.transform=`translate(-50%,-50%) scale(${Math.max(.05,rr)})`;requestAnimationFrame(tick)};requestAnimationFrame(tick);
  el.addEventListener('pointerdown',e=>{e.preventDefault();if(done)return;done=true;const err=Math.abs(rr-.42),q=clamp(1-err/.5,0,1),p=clamp(gPmax(H.def)*Math.pow(q,1.1),.04,.95);
    $('#gtxt').textContent=`${Math.round(p*100)} % de chances`;setTimeout(()=>gestDone(hm,R()<p,q,p),350)});
}
/* ACCÉLÉRER : tapoter vite */
function gestMash(hm){
  const H=heroP();hm.phase='gest';hm.ch='course';hm.label='Accélérer';const need=Math.round(clamp(13-(H.vit-60)*.08,9,15)*Math.sqrt(DIFF()));
  $('#sheet .sheetin').innerHTML=`<p class="sit">⚡ Tapote le bouton le plus vite possible pendant 2 secondes !</p><button class="btn go bigbtn" id="gm">TAPE ! <b id="gmc">0</b>/${need}</button><div class="qbar"><i id="gmb"></i></div><p class="pctl" id="gtxt">&nbsp;</p>`;
  sheetReserve();let n=0,t0=null,done=false;const btn=$('#gm');
  btn.addEventListener('pointerdown',e=>{e.preventDefault();if(done)return;if(!t0){t0=performance.now();const tk=t=>{if(done||!$('#gmb'))return;const k=(t-t0)/2000;$('#gmb').style.width=Math.max(0,100-k*100)+'%';if(k>=1){done=true;const f=clamp(n/need,0,1),p=clamp(gPmax(H.vit)*Math.pow(f,1.3),.04,.95);$('#gtxt').textContent=`${n} tapes : ${Math.round(p*100)} % de chances`;setTimeout(()=>gestDone(hm,R()<p,f,p),350);return}requestAnimationFrame(tk)};requestAnimationFrame(tk)}
    n++;$('#gmc').textContent=n;SND.toc(.5)});
}
/* LIRE LE JEU : deviner la passe adverse pour la couper */
function gestRead(hm){tip('read');
  const H=heroP(),M=ui.match;hm.phase='gest';hm.ch='couper';hm.label='Lecture du jeu';
  const recv=[[18,30],[50,22],[82,32]].map(([x,y],i)=>({x:x+rint(-6,6),y:y+rint(-5,5),open:R(),num:M.oppNums[(i+3)%7]||i+5}));
  const tot=recv.reduce((a,r)=>a+.4+r.open,0);let k=R()*tot,want=0;for(let i=0;i<3;i++){k-=.4+recv[i].open;if(k<=0){want=i;break}}
  const honest=R()<.7,look=honest?want:pick([0,1,2].filter(i=>i!==want)),A={x:50,y:72};
  const ang=Math.atan2(recv[look].y-A.y,recv[look].x-A.x),eye={x:A.x+Math.cos(ang)*9,y:A.y+Math.sin(ang)*9};
  $('#sheet .sheetin').innerHTML=`<p class="sit">👀 Le n°${M.oppNums[1]||9} va passer ! Observe son regard et les joueurs démarqués, puis <b>touche la ligne de passe</b> à couper.</p>
   <div class="gread" id="grd"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${recv.map((r,i)=>`<line class="lane" data-l="${i}" x1="${A.x}" y1="${A.y}" x2="${r.x}" y2="${r.y}"/>`).join('')}</svg>
    ${recv.map((r,i)=>`<span class="gm ropp" style="left:${r.x}%;top:${r.y}%">${r.num}<small>${r.open>.6?'démarqué':r.open>.3?'à moitié libre':'marqué'}</small></span>`).join('')}
    <span class="gm carrier" style="left:${A.x}%;top:${A.y}%">⚽</span><span class="geye" style="left:${eye.x}%;top:${eye.y}%">👀</span><span class="gm me" style="left:50%;top:92%">⭐</span></div>
   <div class="qbar"><i id="grb"></i></div><p class="pctl" id="gtxt">&nbsp;</p>`;
  sheetReserve();const el=$('#grd'),T=3.4*DIFF()/1.25,t0=performance.now();let done=false;
  const end=(i,tl)=>{if(done)return;done=true;const right=i===want,q=right?clamp(.6+tl*.4,0,1):0,p=i<0?.03:right?clamp(gPmax(H.def)*(.8+tl*.2),.1,.95):.12;
    el.querySelectorAll('.lane').forEach(l=>{const j=+l.dataset.l;l.classList.add(j===want?'want':j===i?'miss':'off')});
    $('#gtxt').textContent=i<0?'Trop tard : il a passé !':right?`Bien lu ! ${Math.round(p*100)} % de chances de couper`:`Mauvaise ligne… ${Math.round(p*100)} % de chances`;setTimeout(()=>gestDone(hm,R()<p,q,p),700)};
  const tk=t=>{if(done||!$('#grb'))return;const k=(t-t0)/1000/T;$('#grb').style.width=Math.max(0,100-k*100)+'%';if(k>=1){end(-1,0);return}requestAnimationFrame(tk)};requestAnimationFrame(tk);
  el.addEventListener('pointerdown',e=>{e.preventDefault();if(done)return;const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*100,py=(e.clientY-r.top)/r.height*100;
    let best=-1,bd=99;recv.forEach((rc,i)=>{const vx=rc.x-A.x,vy=rc.y-A.y,L=vx*vx+vy*vy,t=clamp(((px-A.x)*vx+(py-A.y)*vy)/L,0,1),d=Math.hypot(A.x+vx*t-px,A.y+vy*t-py);if(d<bd){bd=d;best=i}});
    if(bd<14)end(best,1-(performance.now()-t0)/1000/T)});
}

/* ---------- enchaînements (qui ne réussissent pas toujours) ---------- */
function maybeChain(hm,ok,F,done){
  const M=ui.match,H=heroP(),h=first(H),n=hm.n||2,num=M.oppNums[n-1]||n;let kind=null;
  if(ok&&['tacle','couper','bloquer'].includes(hm.ch)&&!M.fast&&R()<.7){counterAttack(hm,F.filter(x=>!x.heroMoment),done);return}
  if(ok&&(hm.ch==='tacle'||hm.ch==='couper'))kind=['⚡','Relance vite !',clamp(.55+(H.tech-60)*.006,.3,.8)];
  else if(ok&&hm.ch==='passe'&&hm.target&&!hm.target.inC)kind=['🔁','Demande la remise !',clamp(.5+(H.tech-60)*.006,.3,.75)];
  else if(ok&&hm.ch==='course')kind=['🎯','Centre-tir !',clamp(.5+(H.att-60)*.006,.3,.75)];
  if(!kind||M.fast){done(F);return}
  const el=document.createElement('div');el.className='chain';el.innerHTML=`<p>Enchaînement possible !</p><button class="btn go bigbtn" id="chb">${kind[0]} ${kind[1]}<small>${Math.round(kind[2]*100)} % de chances</small></button><div class="qbar"><i id="chbar"></i></div>`;
  document.body.appendChild(el);SND.ding();let fin=false;const t0=performance.now(),T=1500;
  const tk=t=>{if(fin)return;const k=(t-t0)/T;const b=$('#chbar');if(b)b.style.width=Math.max(0,100-k*100)+'%';if(k>=1){fin=true;el.remove();done(F);return}requestAnimationFrame(tk)};requestAnimationFrame(tk);
  el.querySelector('#chb').addEventListener('pointerdown',e=>{e.preventDefault();if(fin)return;fin=true;el.remove();const okc=R()<kind[2],X=[],fr=(b,t,c,d,x={})=>X.push(Object.assign({b,t,c,d,min:M.min},x));let base=F;
    if(hm.ch==='tacle'||hm.ch==='couper'){if(okc){fr([45,50],`${h} relance aussitôt : contre-attaque éclair !`,'hero',1,{who:H.id});fr([62,50],`${h} file vers l’avant !`,'hero',.8,{who:H.id,heroMoment:'mid',n})}else fr([40,50],`La relance de ${h} est interceptée par le n°${num}.`,'',1.2,{oi:n})}
    else if(hm.ch==='passe'){const b=byId(hm.target.id),cp=circlePt(1,rint(38,62));base=F.slice(0,1);if(okc){fr(cp,`${h} demande la remise… ${first(b)} la lui rend dans le cercle !`,'hero',1,{who:H.id});fr(cp,`${h} est dans le cercle, face au but !`,'hero',.8,{who:H.id,heroMoment:'att',n})}else fr([74,50],`${first(b)} ne voit pas l’appel de ${h}, la défense récupère.`,'',1.2,{oi:n})}
    else{if(okc){const cp=circlePt(1,rint(38,62));fr(cp,`${h} centre fort devant le but…`,'',.9,{who:H.id});M.st.u.sh++;const g=R()<.45,sc=pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G'));if(g){M.us++;M.scorers.push(sc.id);M.h.a++;fr([97,50],`BUT de ${first(sc)} sur le centre de ${h} !`,'goal',2.6,{who:sc.id,goal:'u',valid:true})}else fr([92,44],`${first(sc)} reprend… le gardien sauve !`,'',1.3,{who:null})}else fr([88,20],`Le centre de ${h} est trop long.`,'',1.1,{oi:1})}
    actionFX(okc,'Enchaînement : '+kind[1].replace(' !',''),kind[2],()=>done(base.concat(X)));
  });
}

