/* ---------- corners courts interactifs ---------- */
const pcLive=M=>S.pcLive!==false&&!M.fast&&catOf()!=='U8';
let PCG=null;
const P0=[470,62], SP=[262,318], DP=[322,96], GL=[226,334];
const star=p=>(S.heroMode&&p&&p.id===S.hero?'⭐ ':'')+first(p);
function openPC(f){
  const M=ui.match, side=f.pcEvent, me=S.teams[0].name;
  const pc=side==='att'?pcAtt():null, pd=side==='def'?pcDef():null, gk=byId(S.lineup[0]);
  let defl=null; if(pc){defl=onField().filter(x=>![pc.push.id,pc.stop.id,pc.shoot.id].includes(x.id)).sort((a,b)=>b.tech-a.tech)[0]||pc.stop}
  PCG={side,M,pc,pd,gk,defl,n:f.n||rint(1,NB-1),phase:side==='att'?'choose':'readyOut',t:0,T:0,last:performance.now(),msg:null,
    ball:[...P0],rush:[238,58],rushFrom:[238,58],gkx:280,aim:.5,aimDir:1,out:null};
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box mid pcbox fit" role="dialog" aria-modal="true" aria-label="Corner court">
    <div class="row" style="justify-content:space-between"><h2 style="font-size:20px">${side==='att'?`Corner court pour ${esc(me)} !`:`Corner court pour ${esc(M.opp.name)}…`}</h2><span class="minb">${M.shownMin||M.min||0}’</span></div>
    <div id="pcSteps"></div>
    <div class="cwrap c2"><canvas id="pcc" width="560" height="440"></canvas></div>
    <div id="pcCtl"></div></div>`;
  const port=innerHeight>innerWidth*1.1, cv=$('#pcc'); cv.width=port?400:560; cv.height=port?500:440; PCG.ox=port?-104:0;
  cv.style.width=`min(100cqw, calc(100cqh * ${cv.width/cv.height}))`;
  pcCtl(); requestAnimationFrame(pcLoop);
}
function pcSteps(){
  const G=PCG, att=G.side==='att';
  const steps=att?['Combinaison','Poussée et stop',G.variant==='defl'?'Déviation':G.variant==='drag'?'Drag-flick':'Tir']:['Sortie du défenseur','Plongeon du gardien'];
  const cur=att?{choose:0,readyStop:1,travel:1,aim:2,defl:2,drag:2,end:3}[G.phase]:{readyOut:0,wait:0,dive:1,end:2}[G.phase];
  $('#pcSteps').innerHTML=`<div class="steps">${steps.map((s,i)=>`<span class="${i<cur?'done':i===cur?'on':''}">${i<cur?'✓':i+1} ${s}</span>`).join('')}</div>`;
}
function pcCtl(){
  const G=PCG, el=$('#pcCtl'); if(!el) return; pcSteps();
  const big=(l,v='tap')=>`<button class="btn go bigbtn" data-pcg="${v}">${l}</button>`;
  const who=G.pc;
  el.innerHTML=({
    choose:()=>`<p class="sit">Choisis ta combinaison :</p><div class="pcch">
      <button class="btn" data-pcg="v:frappe"><span class="em">💥</span>Frappe<small>${esc(first(who.stop))} arrête la balle, ${esc(first(who.shoot))} tire au but.</small></button>
      <button class="btn" data-pcg="v:defl"><span class="em">🎯</span>Déviation<small>${esc(first(who.stop))} arrête, puis passe à ${esc(first(G.defl))} qui dévie au poteau.</small></button>${dragOK()?`<button class="btn" data-pcg="v:drag"><span class="em">🌪️</span>Drag-flick<small>${esc(first(who.shoot))} traîne la balle et la lève dans le coin du but.</small></button>`:''}</div>`,
    readyStop:()=>`<p class="sit">${esc(first(who.push))} va pousser la balle vers ${esc(first(who.stop))}.</p><p class="how">Appuie sur <b>STOP</b> quand la balle est dans le <b class="g">cercle vert</b>.</p>${big('Pousser la balle ▶','go')}`,
    travel:()=>`<p class="how">Attends que la balle entre dans le cercle… puis <b>STOP !</b></p>${big('STOP !')}`,
    drag:()=>`<p class="how">🌪️ <b>Drag-flick</b> : reste appuyé pour traîner la balle, puis LÂCHE au bon moment (environ 1 seconde) !</p><button class="btn go bigbtn" data-pcg="hold">Appuie… puis LÂCHE !</button>`,
    aim:()=>`<p class="how">Le gardien suit la flèche jaune ! Tire quand elle <b>change de sens</b> et que le gardien est en retard, avant que le défenseur n’arrive.</p>${big('TIRER !')}`,
    defl:()=>`<p class="how">La balle part vers ${esc(first(G.defl))}. Appuie quand elle est dans le <b class="g">cercle vert</b> !</p>${big('DÉVIER !')}`,
    readyOut:()=>`<p class="sit">${esc(first(G.pd.d[0]))} est ton 1er sortant, derrière la ligne de fond.</p><p class="how">Appuie sur <b>SORTIR</b> dès que la balle est poussée. Pas avant : sinon il doit repartir au milieu du terrain !</p>${big('Je suis prêt ▶','go')}`,
    wait:()=>`<p class="how">Regarde bien le pousseur…</p>${big('SORTIR !')}`,
    dive:()=>`<p class="how">Le tireur vise la <b class="r">cible rouge</b> : plonge de ce côté !</p><div class="zones"><button class="btn" data-pcg="z0">◀ Gauche</button><button class="btn" data-pcg="z1">Milieu</button><button class="btn" data-pcg="z2">Droite ▶</button></div>`,
    end:()=>`<p class="res ${G.out&&G.out.good?'ok':''}">${esc(G.out?G.out.big:'')}</p><p class="how" style="text-align:center">${esc(G.out?G.out.txt:'')}</p>`
  }[G.phase]||(()=>''))();
}
function pcSet(ph){PCG.phase=ph;PCG.t=0;pcCtl()}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function pcInput(v){
  const G=PCG; if(!G) return;
  if(v==='hold'&&G.phase==='drag'){if(!G.charging){G.charging=true;G.ct=0}return}
  if(v.startsWith('v:')&&G.phase==='choose'){G.variant=v.slice(2);pcSet('readyStop');return}
  if(v==='go'&&G.phase==='readyStop'){SND.toc(.8);const p=G.pc.push;G.T=clamp(1.75-((p.vit+p.tech)/2-50)*.012,1.35,1.95)*Math.sqrt(DIFF());G.win=clamp(38+(G.pc.stop.tech-50)*.6,30,50)*DIFF();G.msg=null;pcSet('travel');return}
  if(v==='go'&&G.phase==='readyOut'){G.delay=1+R()*1.6;G.pushed=false;pcSet('wait');return}
  if(G.phase==='travel'&&v==='tap'){
    const d=dist(G.ball,SP), before=G.t<G.T;
    if(d>G.win&&before) return pcFail('Trop tôt !',`${first(G.pc.stop)} a levé la crosse trop tôt : la balle est passée dessous.`,G.pc.stop);
    if(d>G.win) return pcFail('Trop tard !',`La balle a dépassé ${first(G.pc.stop)}.`,G.pc.stop);
    const q=1-d/G.win; pcHeroMark(G.pc.stop,true); G.ball=[...SP]; SND.toc(.9);
    G.msg=q>.6?'Stop parfait !':'Bon stop !';
    if(G.variant==='drag'){G.ct=0;G.charging=false;pcSet('drag')}
    else if(G.variant==='defl'){G.T=1.1;G.win=clamp(34+(G.defl.tech-50)*.5,26,44);pcSet('defl')}
    else{G.rushT=clamp(2.3+q*.8-(G.M.opp.def-55)*.02,1.8,3.3)*DIFF();G.rushFrom=[...G.rush];pcSet('aim')}
    return}
  if(G.phase==='defl'&&v==='tap'){
    const d=dist(G.ball,DP), before=G.t<G.T;
    if(d>G.win) return pcFail(before?'Trop tôt !':'Trop tard !',`${first(G.defl)} rate la déviation.`,G.defl);
    G.M.st.u.sh++; pcHeroMark(G.defl,true);
    return R()<.42?pcGoal(G.defl,`Déviation parfaite de ${first(G.defl)} au poteau !`):pcFail('Arrêté…',`${first(G.defl)} dévie… le gardien arrête du pied !`,null)}
  if(G.phase==='aim'&&v==='tap'){
    const sh=G.pc.shoot, tx=GL[0]+8+(GL[1]-GL[0]-16)*G.aim, reach=clamp(22+(G.M.opp.gk-55)*.4,18,30)/DIFF();
    G.M.st.u.sh++; G.shotX=tx; G.ball=[tx,40];
    const far=Math.abs(tx-G.gkx)>reach*(G.variant==='drag'?.8:1), goal=far&&R()<clamp(.32+(sh.att-55)*.008,.25,.46)*(nPCDef()===3?1.1:1)*(G.variant==='drag'?(1.25+.35*(G.dq||0))*gmMult('drag'):1);
    pcHeroMark(sh,goal);
    return goal?pcGoal(sh,G.variant==='drag'?`🌪️ Drag-flick de ${first(sh)} en pleine lucarne : il marque sur corner court !`:`${first(sh)} marque sur corner court !`):pcFail('Arrêté…',far?`La frappe de ${first(sh)} frôle le poteau !`:`${first(sh)} tire sur le gardien, arrêt !`,null)}
  if(G.phase==='wait'&&v==='tap'){
    const r=G.pd.d[0];
    if(G.tapped) return; G.tapped=true;
    if(!G.pushed){G.early=true;G.msg=`Trop tôt ! ${first(r)} doit repartir au milieu.`;pcHeroMark(r,false);return}
    G.q=clamp(1-(G.t-.15)/.5,0,1); G.msg=G.q>.7?`Super sortie de ${first(r)} !`:G.q>.3?`${first(r)} sort.`:`${first(r)} sort un peu tard…`; return}
  if(G.phase==='dive'&&v[0]==='z'&&!G.dived){
    const z=+v[1]; G.dived=true; G.diveZ=z; G.ball=[GL[0]+(GL[1]-GL[0])*(G.shotZ+.5)/3,40];
    const save=z===G.shotZ?R()<clamp(.82*G.gk.def/60,.7,.95):R()<.25;
    pcHeroMark(G.gk,save);
    return save?pcSave(`Arrêt de ${first(G.gk)} ! Quel plongeon !`):pcConcede(`Le n°${G.M.oppNums[G.n-1]} marque sur corner court.`)}
}
function pcHeroMark(p,ok){if(S.heroMode&&p&&p.id===S.hero){if(ok)PCG.M.h.ok++;else PCG.M.h.ko++}}
function pcEnd(out){const G=PCG;G.out=out;pcSet('end');if(out.big==='BUT !'){SND.goal();SND.say('But sur corner court !',true)}else if(out.big==='But encaissé')SND.oppGoal();else if(out.good){SND.ok();SND.roar(.6)}else SND.ooh();if(navigator.vibrate)navigator.vibrate(out.good?[40,30,80]:[80,40,80]);setTimeout(pcFinish,2200)}
function pcGoal(p,txt){const M=PCG.M;M.us++;M.scorers.push(p.id);PCG.frames=[{b:[97,50],t:`BUT ! ${txt}`,c:'goal',d:2.6,min:M.min,who:p.id,goal:'u',valid:true}];pcEnd({good:true,big:'BUT !',txt})}
function pcFail(big,txt,p){const M=PCG.M;if(p)pcHeroMark(p,false);PCG.frames=[{b:[91,40],t:txt,c:'',d:1.4,min:M.min,who:(p||PCG.pc.shoot).id}];pcEnd({good:false,big,txt})}
function pcSave(txt){const M=PCG.M;if(S.heroMode&&PCG.gk&&PCG.gk.id===S.hero)M.h.sv=(M.h.sv||0)+1;PCG.frames=[{b:[8,46],t:txt,c:'',d:1.4,min:M.min,who:PCG.gk.id}];pcEnd({good:true,big:'Arrêt !',txt})}
function pcBlock(txt,p){const M=PCG.M;if(S.heroMode&&p.id===S.hero){M.h.ok++;M.h.rec++}PCG.frames=[{b:[14,48],t:txt,c:'',d:1.4,min:M.min,who:p.id}];pcEnd({good:true,big:'Bloqué !',txt})}
function pcConcede(txt){const M=PCG.M;M.them++;PCG.frames=[{b:[2,50],t:txt,c:'bad',d:2,min:M.min,oi:PCG.n,goal:'o'}];pcEnd({good:false,big:'But encaissé',txt})}
function pcFinish(){const G=PCG;if(!G)return;PCG=null;closeModal();const M=G.M;if(ui.match!==M)return;M.q=(G.frames||[]).concat(M.q);M.running=true;loop()}
function pcAutoScore(M,side){
  if(side==='att'){const pc=pcAtt();M.st.u.sh++;if(R()<.3){M.us++;M.scorers.push(pc.shoot.id)}}
  else{M.st.o.sh++;if(R()<.3)M.them++}
}
const lerp=(a,b,p)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p];
function pcLoop(t){
  const G=PCG; if(!G||!$('#pcc')) return;
  const dt=Math.min(.05,(t-G.last)/1000);G.last=t;G.t+=dt;
  if(G.phase==='drag'&&G.charging){G.ct+=dt;if(G.ct>1.4)pcDragRelease()}
  if(G.phase==='aim'){const tx=GL[0]+8+(GL[1]-GL[0]-16)*G.aim;G.gkx+=(tx-G.gkx)*Math.min(1,dt*3.2)} else G.gkx=280+Math.sin(t/650)*22;
  if(G.phase==='travel'){const p=Math.min(G.t/G.T,1.35);G.ball=lerp(P0,SP,p);G.rush=lerp(G.rushFrom,[250,150],Math.min(G.t/2.2,1));
    if(p>=1.3)pcFail('Trop tard !',`La balle a dépassé ${first(G.pc.stop)}.`,G.pc.stop)}
  if(G.phase==='defl'){const p=Math.min(G.t/G.T,1.35);G.ball=lerp(SP,DP,p);if(p>=1.3)pcFail('Trop tard !',`${first(G.defl)} rate la déviation.`,G.defl)}
  if(G.phase==='aim'){G.aim+=G.aimDir*dt/.7;if(G.aim>1||G.aim<0){G.aimDir*=-1;G.aim=clamp(G.aim,0,1)}
    const p=Math.min(G.t/G.rushT,1);G.rush=lerp(G.rushFrom,[SP[0]+4,SP[1]-22],p);
    if(p>=1){G.M.st.u.sh++;pcHeroMark(G.pc.shoot,false);pcFail('Bloqué !',`Trop tard ! Le 1er défenseur bloque le tir de ${first(G.pc.shoot)}.`,null)}}
  if(G.side==='def'&&G.phase==='wait'){
    if(!G.pushed&&G.t>=G.delay){G.pushed=true;G.t=0;G.msg=G.early?G.msg:'POUSSÉE !'}
    if(G.pushed){const p=Math.min(G.t/1.1,1);G.ball=lerp(P0,SP,p);
      if(G.early) G.rush=lerp([238,58],[140,430],Math.min(G.t/1.5,1));
      else if(G.tapped) G.rush=lerp([238,58],[SP[0]+4,SP[1]-24],Math.min(G.t*(.55+.45*G.q)/1.1,1));
      if(G.t>=1.25){
        if(!G.tapped){G.q=0;G.tapped=true}
        if(R()<.1){PCG.frames=[{b:[20,50],t:`Le stop de ${G.M.opp.name} est raté, on dégage !`,c:'',d:1.3,min:G.M.min}];pcEnd({good:true,big:'Stop raté !',txt:`${G.M.opp.name} rate son stop, on dégage.`});return requestAnimationFrame(pcLoop)}
        G.M.st.o.sh++;const r=G.pd.d[0];
        if(!G.early&&R()<G.q*.6){pcBlock(`${first(r)} sort à fond et bloque le tir !`,r);return requestAnimationFrame(pcLoop)}
        G.shotZ=R()<.36?0:R()<.45?1:2;G.msg=null;pcSet('dive')}}}
  if(G.phase==='dive'&&G.t>1.2*DIFF()&&!G.dived){G.dived=true;G.ball=[GL[0]+(GL[1]-GL[0])*(G.shotZ+.5)/3,40];pcHeroMark(G.gk,false);
    R()<.8?pcConcede(`Trop tard pour plonger : le n°${G.M.oppNums[G.n-1]} marque.`):pcSave(`Le tir passe juste au-dessus !`)}
  pcDraw(G,t); requestAnimationFrame(pcLoop);
}
function pcDraw(G,t){
  const c=$('#pcc').getContext('2d'), cs=getComputedStyle(document.documentElement);
  const turf=cs.getPropertyValue('--turf').trim()||'#1D5FAA', turf2=cs.getPropertyValue('--turf2').trim()||'#18528F', club=S.teams[0].color, oc=G.M.opp.color;
  const CW=c.canvas.width, CH=c.canvas.height; c.setTransform(1,0,0,1,0,0);
  c.clearRect(0,0,CW,CH);c.fillStyle=turf;c.fillRect(0,0,CW,CH);c.setTransform(1,0,0,1,G.ox||0,0);c.fillStyle=turf2;for(let i=0;i<5;i++)c.fillRect(i*140,0,70,CH);
  // lignes, but, cercles
  c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(0,62);c.lineTo(560,62);c.stroke();
  c.beginPath();c.arc(280,62,256,0,Math.PI);c.stroke();
  c.setLineDash([10,10]);c.lineWidth=2;c.beginPath();c.arc(280,62,302,.3,Math.PI-.3);c.stroke();c.setLineDash([]);
  c.fillStyle='#fff';c.beginPath();c.arc(280,128,4,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.18)';c.fillRect(GL[0],14,GL[1]-GL[0],48);
  c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1;for(let x=GL[0];x<=GL[1];x+=9){c.beginPath();c.moveTo(x,14);c.lineTo(x,62);c.stroke()}for(let y=14;y<=62;y+=8){c.beginPath();c.moveTo(GL[0],y);c.lineTo(GL[1],y);c.stroke()}
  c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(GL[0],62);c.lineTo(GL[0],14);c.lineTo(GL[1],14);c.lineTo(GL[1],62);c.stroke();
  const att=G.side==='att', aC=att?club:oc, dC=att?oc:club, W=44;
  const P=(p,x,y,col,flip,lab)=>{const o=p?{...figOf(p,flip),color:col}:{color:col,num:lab||'',gk:false,seed:col+x,flip};drawFig(c,o,x,y,W,S.heroMode&&p&&p.id===S.hero?'#FFC928':null);if(p)drawLabel(c,(S.heroMode&&p.id===S.hero?'⭐ ':'')+first(p),x,y,S.heroMode&&p.id===S.hero)};
  // cibles visuelles
  const ring=(pt,r,on)=>{c.beginPath();c.arc(pt[0],pt[1],r,0,7);c.lineWidth=5;c.strokeStyle=on?'#22C27A':'rgba(255,255,255,.8)';c.stroke();if(on){c.fillStyle='rgba(34,194,122,.25)';c.fill()}};
  if(G.phase==='travel'||G.phase==='readyStop'){const on=G.phase==='travel'&&dist(G.ball,SP)<=G.win;ring(SP,G.win||38,on);if(on){c.fillStyle='#22C27A';c.font='800 26px "Baloo 2",sans-serif';c.textAlign='center';c.fillText('MAINTENANT !',SP[0],SP[1]-G.win-60)}}
  if(G.phase==='defl'){const on=dist(G.ball,DP)<=G.win;ring(DP,G.win,on)}
  // défenseurs et gardien
  const gkp=att?null:G.gk, gy=(att?G.phase!=='choose'&&G.phase!=='readyStop':G.pushed)?76:62;
  let gx=G.gkx; if(G.phase==='dive'&&G.dived) gx=GL[0]+(GL[1]-GL[0])*(G.diveZ+.5)/3; if(G.phase==='end'&&G.diveZ!=null) gx=GL[0]+(GL[1]-GL[0])*(G.diveZ+.5)/3;
  drawFig(c,gkp?{...figOf(gkp),gk:true}:{color:dC,num:1,gk:true,seed:'ogk'+oc},gx,gy,W+4,S.heroMode&&gkp&&gkp.id===S.hero?'#FFC928':null);
  if(gkp) drawLabel(c,(S.heroMode&&gkp.id===S.hero?'⭐ ':'')+first(gkp),gx,gy,S.heroMode&&gkp.id===S.hero);
  const defs=att?Array(nPCDef()).fill(null):G.pd.d.slice(0,nPCDef()), started=att?G.phase!=='choose'&&G.phase!=='readyStop':G.pushed;
  const homes=[[238,58],[260,58],[300,58],[322,58]], outs=[G.rush,[300,190],[GL[0]+6,70],[GL[1]-6,70]];
  defs.forEach((p,i)=>{const [x,y]=i===0?G.rush:started?outs[i]:homes[i];const num=att?[2,5,6,3][i]:null;
    if(!att&&i===0&&!G.pushed){c.beginPath();c.ellipse(x,y-2,26,8,0,0,7);c.lineWidth=4;c.strokeStyle='#FFC928';c.stroke()}
    if(p&&(i===0||started)) P(p,x,y,dC,false); else if(p) drawFig(c,{...figOf(p),color:dC},x,y,W); else drawFig(c,{color:dC,num,gk:false,seed:'od'+i+oc,flip:false},x,y,W)});
  // attaquants
  if(att){const {push,stop,shoot}=G.pc;
    P(push,P0[0]+6,P0[1]+8,aC,true);P(stop,SP[0]-20,SP[1]+18,aC,false);if(shoot!==stop)P(shoot,SP[0]+26,SP[1]+34,aC,false);
    P(G.defl,G.variant==='defl'&&G.phase!=='choose'?DP[0]+24:410,G.variant==='defl'&&G.phase!=='choose'?DP[1]+20:300,aC,true);
  } else {[[P0[0]+6,P0[1]+8,1],[SP[0]-20,SP[1]+18,0],[SP[0]+26,SP[1]+34,0],[410,300,1],[150,300,0]].forEach(([x,y,f],i)=>drawFig(c,{color:aC,num:[7,9,10,11,8][i],gk:false,seed:'oa'+i+oc,flip:!!f},x,y,W))}
  // flèche de visée
  if(G.phase==='aim'){const tx=GL[0]+8+(GL[1]-GL[0]-16)*G.aim;c.strokeStyle='#FFC928';c.lineWidth=4;c.setLineDash([12,8]);c.beginPath();c.moveTo(SP[0]+8,SP[1]-6);c.lineTo(tx,44);c.stroke();c.setLineDash([]);
    c.fillStyle='#FFC928';c.beginPath();c.moveTo(tx,30);c.lineTo(tx-11,48);c.lineTo(tx+11,48);c.fill();
    G.bar={left:1-Math.min(G.t/G.rushT,1),txt:'Le défenseur arrive !'}}
  if(G.phase==='dive'){const zx=GL[0]+(GL[1]-GL[0])*(G.shotZ+.5)/3,pul=6+Math.sin(t/90)*3;c.strokeStyle='#F0456F';c.lineWidth=4;c.beginPath();c.arc(zx,38,12+pul,0,7);c.stroke();c.beginPath();c.moveTo(zx-8,38);c.lineTo(zx+8,38);c.moveTo(zx,30);c.lineTo(zx,46);c.stroke();
    G.bar={left:Math.max(0,1-G.t/(1.2*DIFF())),txt:'Plonge !'}}
  // balle
  c.beginPath();c.arc(G.ball[0],G.ball[1],7,0,7);c.fillStyle='#FFE14D';c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();
  c.setTransform(1,0,0,1,0,0);
  if(G.phase==='drag')G.bar={left:G.charging?Math.min(1,G.ct/1.4):0,txt:G.charging?'Traîne la balle… LÂCHE !':'Appuie pour traîner la balle'};
  if((G.phase==='aim'||G.phase==='dive'||G.phase==='drag')&&G.bar){const L=G.bar.left;c.fillStyle='rgba(8,24,48,.6)';c.fillRect(20,CH-30,CW-40,24);c.fillStyle=L>.35&&G.phase==='aim'?'#FFC928':'#F0456F';c.fillRect(22,CH-28,(CW-44)*L,20);c.fillStyle='#fff';c.font='700 14px "Baloo 2",sans-serif';c.textAlign='center';c.fillText(G.bar.txt,CW/2,CH-13)}
  if(G.msg&&G.phase!=='end'){c.fillStyle='rgba(8,24,48,.75)';c.fillRect(0,CH-66,CW,32);c.fillStyle=G.msg==='POUSSÉE !'?'#FFC928':'#fff';c.font='800 20px "Baloo 2",sans-serif';c.textAlign='center';c.fillText(G.msg,CW/2,CH-43)}
  if(G.phase==='end'){c.fillStyle='rgba(8,24,48,.7)';c.fillRect(0,CH/2-50,CW,80);c.fillStyle=G.out.good?'#FFC928':'#fff';c.font='800 44px "Baloo 2",sans-serif';c.textAlign='center';c.fillText(G.out.big,CW/2,CH/2+5)}
}
document.addEventListener('pointerdown',e=>{
  if(!PCG) return;
  const b=e.target.closest('[data-pcg]'); if(b){e.preventDefault();pcInput(b.dataset.pcg);return}
  const cv=e.target.closest('#pcc'); if(!cv) return; e.preventDefault();
  const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)/r.width;
  if(PCG.phase==='dive') pcInput('z'+(x<1/3?0:x<2/3?1:2)); else if(['travel','aim','defl','wait'].includes(PCG.phase)) pcInput('tap');
});
document.addEventListener('keydown',e=>{if(!PCG)return;const k={' ':'tap',Enter:'tap',ArrowLeft:'z0',ArrowDown:'z1',ArrowUp:'z1',ArrowRight:'z2','1':'z0','2':'z1','3':'z2'}[e.key];if(k){e.preventDefault();pcInput(['readyStop','readyOut'].includes(PCG.phase)&&k==='tap'?'go':k)}});

/* ---------- divisions ---------- */
function divsHTML(){
  return `<div class="panel" style="margin-top:22px"><h2>La ligue</h2>${LEAGUE.map((L,d)=>`<p style="margin:8px 0 4px"><b>${L}</b>${d===S.div?' · ta division':''}</p><div class="dchips">${divIds(d).map(id=>{const t=team(id);return `<span class="dchip${id===0?' me':''}"><span class="chip" style="background:${t.color}"></span>${esc(t.name)}</span>`}).join('')}</div>`).join('')}</div>`;
}
/* ---------- fin de saison ---------- */
function statSum(p,b){b=b||p;return b.att+b.def+b.vit+b.tech}
function simDivSeason(d){
  const ids=divIds(d), pt={}, gd={}; ids.forEach(id=>{pt[id]=0;gd[id]=0});
  for(const h of ids) for(const a of ids){ if(h===a) continue; const H=team(h),A=team(a);
    const x=quickGoals(H.att*1.03,A.def,A.gk), y=quickGoals(A.att,H.def,H.gk); gd[h]+=x-y; gd[a]+=y-x;
    if(x>y)pt[h]+=3; else if(x<y)pt[a]+=3; else {pt[h]++;pt[a]++} }
  return ids.sort((a,b)=>pt[b]-pt[a]||gd[b]-gd[a]);
}
function checkSeasonEnd(){
  if(S.seasonDone||S.round<S.fixtures.length) return;
  S.seasonDone=true; S.celebrate=true; S.palmares=S.palmares||[]; try{carSeasonEnd()}catch(e){} try{fpSeasonEnd()}catch(e){}
  const tb=table(), rank=tb.findIndex(x=>x.id===0)+1, me=tb.find(x=>x.id===0), d=S.div, n=tb.length;
  if(rank===1&&S.heroMode){try{uqGive('tOr')}catch(e){}}
  if((d===0&&rank<=2)||(S.cup&&S.cup.won&&d<=1)){S.euroNext=S.season+1;setTimeout(()=>toast('🇪🇺 Qualifiés pour la Coupe d’Europe juniors la saison prochaine !'),2500)}
  if(rank<=3)bossCreate();
  if(S.mystery&&S.mystery.season===S.season&&!S.mystery.solved&&!S.mystery.lost){S.mystery.lost=true;const c=S.mystery.sus[S.mystery.cul];setTimeout(()=>toast(`🔍 Fin de saison : le voleur du trophée était ${c.n} ! Il le rend en s’excusant.`),4000)}
  const ranks={}; ranks[d]=tb.map(x=>x.id); [0,1,2].forEach(od=>{if(od!==d)ranks[od]=simDivSeason(od)});
  const moves=[]; [0,1,2].forEach(od=>{ if(od>0) ranks[od].slice(0,2).forEach(id=>moves.push([id,od-1])); if(od<2) ranks[od].slice(-2).forEach(id=>moves.push([id,od+1])) });
  S.moves=moves;
  const presR=presSeasonEnd();
  if(d>0&&rank<=2)unlock('up'); if(rank===1)unlock('champ'); if(d===0&&rank===1)unlock('grand'); if(S.players.every(p=>p.mins>0))unlock('all_play');
  const move=d>0&&rank<=2?'up':d<2&&rank>n-2?'down':'stay';
  const pl=[...S.players];
  const top=[...pl].sort((a,b)=>b.goals-a.goals||b.mins-a.mins)[0];
  const best=[...pl].sort((a,b)=>b.motm-a.motm||b.goals-a.goals||ovr(b)-ovr(a))[0];
  const iron=[...pl].sort((a,b)=>b.mins-a.mins)[0];
  const prog=[...pl].sort((a,b)=>(statSum(b)-statSum(b,b.base))-(statSum(a)-statSum(a,a.base)))[0];
  const hn=S.heroNotes||[], H=heroP();
  S.palmares.push({pres:presR,season:S.season,div:d,rank,move,cup:S.cup?(S.cup.won?'win':S.cup.outAt):null,grand:d===0&&rank===1,champ:team(tb[0].id).name,
    champs:[0,1,2].map(od=>team(ranks[od][0]).name),
    ups:d>0?ranks[d].slice(0,2).map(id=>team(id).name):[], downs:d<2?ranks[d].slice(-2).map(id=>team(id).name):[],
    arrive:moves.filter(([id,nd])=>nd===d).map(([id])=>team(id).name),
    pts:me.pts,g:me.g,n:me.n,p:me.p,bp:me.bp,bc:me.bc,
    top:top&&top.goals?{name:top.name,n:top.goals}:null, best:best?{name:best.name,n:best.motm}:null, iron:{name:iron.name,n:iron.mins},
    prog:{name:prog.name,n:statSum(prog)-statSum(prog,prog.base)},
    hero:H&&S.heroMode?{name:H.name,avg:hn.length?Math.round(hn.reduce((a,b)=>a+b,0)/hn.length*10)/10:null,lvl:lvlOf(H),goals:H.goals}:null});
}
function seasonEndHTML(r){
  if(!r) return '';
  const L=LEAGUE[r.div??2];
  const med=r.grand?'👑':r.rank===1?'🏆':r.move==='up'?'🚀':r.move==='down'?'💪':r.rank<=3?'🥉':'🏅';
  const title=r.grand?'Grand champion !':r.rank===1?`Champion ${L} !`:r.move==='up'?`Montée en ${LEAGUE[r.div-1]} !`:r.move==='down'?`Descente en ${LEAGUE[r.div+1]}`:`${r.rank}e de ${L} · on reste en ${L}`;
  const sub2=r.grand?'Le meilleur club de toute la ligue !':r.rank===1?`Et en plus, montée en ${LEAGUE[r.div-1]} !`:r.move==='down'?'Ce n’est que partie remise : on remonte la saison prochaine !':'';
  const aw=(ic,l,v)=>`<div class="award"><span class="aic">${ic}</span><span><small>${l}</small><b>${v}</b></span></div>`;
  return `<div class="hero seasonend">
    <div class="trophy ${r.rank===1?'gold':''}"><span>${med}</span></div>
    <h2 style="text-align:center;font-size:28px;margin:4px 0">${esc(title)}</h2>
    <p class="meta" style="margin:0 0 4px">Saison ${r.season} · ${L}${r.rank>1?` · champion : ${esc(r.champ)}`:''}</p>
    ${sub2?`<p class="meta" style="margin:0 0 12px;font-weight:700;color:var(--ball)">${esc(sub2)}</p>`:''}
    <div class="kpis se"><div><b>${r.pts}</b><span>points</span></div><div><b>${r.g}-${r.n}-${r.p}</b><span>V-N-D</span></div><div><b>${r.bp}</b><span>buts marqués</span></div><div><b>${r.bc}</b><span>buts encaissés</span></div></div>
    <div class="awards">
      ${r.top?aw('⚽','Meilleur buteur',`${esc(r.top.name)} · ${r.top.n} buts`):''}
      ${r.best&&r.best.n?aw('⭐','Joueur de la saison',`${esc(r.best.name)} · ${r.best.n}× joueur du match`):''}
      ${aw('💪','Plus de temps de jeu',`${esc(r.iron.name)} · ${r.iron.n} min`)}
      ${r.cup==='win'?aw('🏆','Coupe','Vainqueur de la coupe !'):r.cup!=null&&r.cup!==undefined?aw('🏆','Coupe',`Éliminé en ${CUPN[r.cup].toLowerCase()}`):''}
      ${r.pres?aw('🎩','Objectifs du président',`${r.pres.ok} / 3 réussis${r.pres.ok===3?' : il est ravi !':''}`):''}
      ${r.prog.n>0?aw('📈','Plus gros progrès',`${esc(r.prog.name)} · +${r.prog.n}`):''}
      ${r.hero?aw('🎮',`Saison de ${esc(first({name:r.hero.name}))}`,`${r.hero.avg!=null?'note moyenne '+r.hero.avg+'/10 · ':''}niveau ${r.hero.lvl}`):''}
    </div>
    ${r.champs?`<div class="award" style="margin-top:8px;display:block"><small>Les champions</small><b>👑 LFH1 : ${esc(r.champs[0])}</b><br><b>🏆 LFH2 : ${esc(r.champs[1])} · LFH3 : ${esc(r.champs[2])}</b></div>`:''}
    ${r.ups&&(r.ups.length||r.downs.length)?`<div class="award" style="margin-top:8px;display:block"><small>Mouvements en ${L}</small>${r.ups.length?`<b>⬆️ ${r.ups.map(esc).join(', ')}</b><br>`:''}${r.downs.length?`<b>⬇️ ${r.downs.map(esc).join(', ')}</b>`:''}</div>`:''}
    <p class="meta" style="margin:12px 0">Tes joueurs gardent leurs progrès pour la saison prochaine.</p>
    <div class="row" style="justify-content:center;margin-bottom:8px"><button class="btn sm" data-act="trophies">🏛️ Voir la salle des trophées</button></div>
    ${bossBannerHTML()}${duelBannerHTML()}<div class="row" style="justify-content:center"><button class="btn go" data-act="newseason">Commencer la saison ${S.season+1}</button></div></div>`;
}
function palmaresHTML(){
  const P=S.palmares||[]; if(!P.length) return '';
  return `<div class="panel" style="margin-top:22px"><h2>Palmarès</h2><table class="tbl"><tbody>${[...P].reverse().map(r=>`<tr><td style="text-align:left">S${r.season}</td><td>${LEAGUE[r.div??2]}</td><td>${r.grand?'👑':r.rank===1?'🏆':''} ${r.rank}${r.rank===1?'er':'e'} ${r.move==='up'?'⬆️':r.move==='down'?'⬇️':''}${r.cup==='win'?' 🏆C':''}</td><td>${r.pts} pts</td><td style="text-align:right">${r.top?'⚽ '+esc(first({name:r.top.name}))+' ('+r.top.n+')':''}</td></tr>`).join('')}</tbody></table>
    <p class="hint" style="margin-top:8px">👑 ${P.filter(r=>r.grand).length} titre(s) de grand champion · 🏆 ${P.filter(r=>r.rank===1).length} titre(s) de division · ${P.length} saison(s)</p></div>`;
}

