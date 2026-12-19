/* ======================= dynamisme : traces de balle, gros mots, choix chronométré, jouer sur le terrain, défis éclair, U8 visuel ======================= */
/* ---------- 5. la balle laisse une trace (passes, tirs, courses) ---------- */
function traceAdd(M,a,b,kind){if(!M||M.fast||!a||!b)return;const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<9)return;
  const col=kind==='shot'?'#FFD21F':kind==='run'?'#7CF5B0':'#ffffff';
  L3.traces=(L3.traces||[]).filter(t=>performance.now()-t.t<1400);L3.traces.push({a:toW(px(a[0]),py(a[1])),b:toW(px(b[0]),py(b[1])),t:performance.now(),col,kind});
  const cam=$('#cam');if(!cam)return;let sv=cam.querySelector('svg.trace');if(!sv){sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','trace');sv.setAttribute('viewBox','0 0 100 100');sv.setAttribute('preserveAspectRatio','none');cam.appendChild(sv)}
  const L=document.createElementNS('http://www.w3.org/2000/svg','line');[['x1',px(a[0])],['y1',py(a[1])],['x2',px(b[0])],['y2',py(b[1])]].forEach(([k,v])=>L.setAttribute(k,v));
  L.setAttribute('stroke',col);L.setAttribute('class','tr '+kind);L.setAttribute('vector-effect','non-scaling-stroke');sv.appendChild(L);setTimeout(()=>L.remove(),1300)}
function traceKind(f){const t=f.t||'';if(f.goal||/tire|frappe|arme son tir|[Tt]ir |stroke|dévie/.test(t))return 'shot';if(/dribble|efface|accélère|file |fonce|s’échappe|entre (près|dans)/.test(t))return 'run';return 'pass'}
function draw3DTraces(c,line,t){const L=(L3.traces||[]).filter(x=>t-x.t<1300);L3.traces=L;L.forEach(x=>{const k=(t-x.t)/1300,p=Math.min(1,(t-x.t)/260);c.globalAlpha=Math.max(0,1-k)*.9;
  if(x.kind==='run')c.setLineDash([5,6]);line([[x.a[0],.05,x.a[1]],[x.a[0]+(x.b[0]-x.a[0])*p,.05,x.a[1]+(x.b[1]-x.a[1])*p]],x.kind==='shot'?5:3,x.col);c.setLineDash([]);c.globalAlpha=1})}
/* ---------- 6. gros mots sur le terrain ---------- */
let CO_T=0;
function callout(txt,kind,force){const M=ui.match;if(!M||M.fast)return;const now=performance.now();if(!force&&now-CO_T<650)return;CO_T=now;
  const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return;const hr=host.getBoundingClientRect();let x=hr.width/2,y=hr.height*.35;
  if(L3.on&&L3.bS){x=L3.bS[0];y=L3.bS[1]-30}else{const b=$('#ball');if(b){const r=b.getBoundingClientRect();x=r.left-hr.left+r.width/2;y=r.top-hr.top-26}}
  x=clamp(x,70,hr.width-70);y=clamp(y,34,hr.height-30);
  const el=document.createElement('div');el.className='callout '+(kind||'');el.textContent=txt;el.style.top=y+'px';host.appendChild(el);{const w=el.offsetWidth/2+6;el.style.left=clamp(x,w,Math.max(w,hr.width-w))+'px'}setTimeout(()=>el.remove(),1100);
  if(isU8()&&readOn()&&SND.say)SND.say(txt.replace(/[!…]/g,'').toLowerCase())}
function frameCallout(M,f){if(M.fast||!f.t)return;const t=f.t;
  if(f.goal)return;
  if(/poteau/.test(t))return callout('POTEAU !','shot');
  if(/[Aa]rrêt|arrête|repouss|bloque le tir|bloque|sauve|plongeon/.test(t))return callout(isU8()?'BLOQUÉ !':'ARRÊT !','save');
  if(/à côté|au-dessus|trop long/.test(t))return callout('À CÔTÉ !','miss');
  if(/tire|frappe|arme son tir|tente sa chance/.test(t))return callout('TIR !','shot');
  if(/[Ii]ntercept|coupe la|lit le jeu/.test(t))return callout('INTERCEPTÉ !',f.who?'good':'bad');
  if(/[Tt]acle|récupère|vole la balle|prend la balle/.test(t))return callout(f.who?'RÉCUPÉRÉ !':'DUEL !',f.who?'good':'bad');
  if(/^Faute|faute/.test(t)&&f.c==='foul')return callout('FAUTE !','foul');
  if(/entre dans notre (cercle|camp)|fonce vers/.test(t))return callout('DANGER !','bad');
  if(/efface|dribble/.test(t))return callout('DRIBBLE !','good');
  if(/une-deux|Une-deux/.test(t))return callout('UNE-DEUX !','good');
  if(/[Pp]asse|renvers|centre|trouve|décale/.test(t)&&f.who&&(f.who===S.hero||R()<.35))return callout('PASSE !','pass')}
/* ---------- 9. choix chronométré ---------- */
const CTD_OPT={off:['Sans chrono',0],c3:['3 secondes',3],c5:['5 secondes',5]};
function ctdSec(){const k=S.ctd||(isU8()?'c5':'c3');return CTD_OPT[k]?CTD_OPT[k][1]:3}
function ctdStart(){const hm=ui.hm,T=ctdSec();if(!hm||!T||!HERO_CH[hm.type])return;const box=$('#sheet .sheetin');if(!box)return;
  const bar=document.createElement('div');bar.className='qbar ctd';bar.innerHTML='<i></i>';box.appendChild(bar);const t0=performance.now(),me=hm;
  const tk=t=>{if(ui.hm!==me||me.phase!=='choose'){bar.remove();return}const k=(t-t0)/1000/T,i=bar.firstChild;i.style.width=Math.max(0,100-k*100)+'%';bar.classList.toggle('hot',k>.66);if(k>=1){autoChoose(me);return}requestAnimationFrame(tk)};requestAnimationFrame(tk)}
function autoChoose(hm){const H=heroP();if(!H||ui.hm!==hm||hm.phase!=='choose')return;const opts=HERO_CH[hm.type];if(!opts)return;
  const pref={att:['tir','passe','dribble'],mid:['passe','dribble','course'],def:['tacle','couper','suivre'],call:['soutien','prof','cercle']}[hm.type]||opts.map(o=>o[0]);
  const o=opts.filter(x=>pref.includes(x[0])).sort((a,b)=>H[b[2]]-H[a[2]])[0]||opts[0];
  const p=clamp((.62+(H[o[2]]-50)*.005)*heroF()*.8,.2,.75);
  hm.ch=o[0];hm.label=o[1];hm.phase='time';hm.forced={ok:R()<p,q:.45,p};hm.auto=true;passMarks(null);
  const box=$('#sheet .sheetin');if(box)box.innerHTML=`<p class="sit">⌛ Trop tard ! ${esc(first(H))} décide ${isU8()?'toute seule':'tout seul'} : <b>${esc(o[1])}</b></p>`;
  callout('TROP TARD !','bad',true);setTimeout(()=>{if(ui.hm===hm)heroStop()},700)}
/* ---------- 10. jouer directement sur le terrain ---------- */
function tapHint(hm){if(!hm||!['att','mid','def','call'].includes(hm.type))return '';
  return `<p class="taphint">👆 ${hm.type==='def'?'Ou touche l’attaquant sur le terrain pour TACLER, ou un espace vide pour couper la passe.':hm.type==='call'?'Ou touche le terrain : près du but = appel dans le cercle, un coéquipier = soutien, ailleurs = profondeur.':`Ou touche le terrain : un coéquipier pour PASSER${hm.type==='att'?', le but pour TIRER':''}, un espace devant toi pour ${hm.type==='att'?'DRIBBLER':'ACCÉLÉRER'}.`}</p>`}
function pitchTargets(){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return null;const hr=host.getBoundingClientRect(),out=[];
  if(L3.on&&L3.hit){L3.hit.forEach(h=>out.push({key:h.key,x:h.x+hr.left,y:h.y+hr.top}));(L3.goalS||[]).forEach(g=>out.push({key:'goal',x:g[0]+hr.left,y:g[1]+hr.top}))}
  else{document.querySelectorAll('#toks .tok').forEach(e=>{const r=e.getBoundingClientRect(),k=e.dataset.u!=null?'u'+e.dataset.u:'o'+e.dataset.o;out.push({key:k,x:r.left+r.width/2,y:r.top+r.height/2})});
    const cam=$('#cam');if(cam){(isU8()?[25,75]:[50]).forEach(gy=>{const d=document.createElement('i');d.style.cssText=`position:absolute;left:${px(99)}%;top:${py(gy)}%;width:1px;height:1px`;cam.appendChild(d);const r=d.getBoundingClientRect();out.push({key:'goal',x:r.left,y:r.top});d.remove()})}}
  return out}
function pitchTap(cx,cy){const hm=ui.hm,M=ui.match;if(!hm||!M||hm.phase!=='choose'||!HERO_CH[hm.type])return false;const T=pitchTargets();if(!T)return false;
  const hi='u'+S.lineup.indexOf(S.hero);let best=null,bd=1e9;T.forEach(t=>{const d=Math.hypot(t.x-cx,t.y-cy);if(d<bd&&t.key!==hi){bd=d;best=t}});
  const has=k=>HERO_CH[hm.type].some(c=>c[0]===k),go=(k)=>{if(!has(k))return false;const c=HERO_CH[hm.type].find(x=>x[0]===k);SND.toc(.8);heroChoose(k,c[2]);return true};
  const near=best&&bd<(best.key==='goal'?80:46)?best.key:null;
  if(hm.type==='def'){return near&&near[0]==='o'?go('tacle'):go('couper')}
  if(hm.type==='call'){return near==='goal'?go('cercle'):near&&near[0]==='u'?go('soutien'):go('prof')}
  if(near&&near[0]==='u'){const c=passCands(M,true).find(x=>x.key===near);if(c){hm.target=c;passMarks([c]);callout('PASSE !','pass',true);return go('passe')}}
  if(near==='goal'&&hm.type==='att')return go('tir');
  return hm.type==='att'?go('dribble'):go('course')}
document.addEventListener('pointerdown',e=>{if(!ui.hm||ui.hm.phase!=='choose'||!ui.match)return;const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host||!host.contains(e.target))return;if(pitchTap(e.clientX,e.clientY))e.preventDefault()},true);
/* ---------- 11. défis éclair pendant le match ---------- */
function flashNew(M){const H=heroOn()?heroP():null,len=isU8()?5:8,u=Math.min(MATCH_MIN-1,M.min+len),pool=[
  {k:'goal',ic:'⚽',txt:`Marque avant la ${u}e minute`,need:1,rw:'pack'},
  {k:'clean',ic:'🧱',txt:`Ne prends pas de but jusqu’à la ${u}e`,need:1,rw:'coins'},
  {k:'shot',ic:'🎯',txt:`Tire 2 fois au but avant la ${u}e`,need:2,rw:'coins'},
  {k:'rec',ic:'🛡️',txt:`Récupère 2 balles avant la ${u}e`,need:2,rw:'coins'}];
  if(H)pool.push({k:'hero',ic:'⭐',txt:`Réussis 2 actions avec ${first(H)} avant la ${u}e`,need:2,rw:'pack'});
  const last=M.flash&&M.flash.k,c=pick(pool.filter(x=>x.k!==last));M.flash={...c,until:u,prog:0,sh0:M.st.u.sh,ok0:M.h.ok,state:'on'};M.flashN=(M.flashN||0)+1;flashRefresh(M);callout('DÉFI !','pass',true)}
function flashTick(M){if(M.fast)return;const F=M.flash;const max=isU8()?2:3;
  if(!F){if(M.min>=3&&M.min<MATCH_MIN-4&&(M.flashN||0)<max&&M.min-(M.flashEnd||-9)>=3)flashNew(M);return}
  if(F.state!=='on'){if(M.min-(F.endMin||0)>=1){M.flash=null;flashRefresh(M)}return}
  if(M.min>F.until){if(F.k==='clean')flashWin(M);else flashLose(M)}}
function flashEv(M,f){const F=M.flash;if(!F||F.state!=='on'||M.fast)return;
  if(F.k==='goal'&&f.goal==='u'){F.prog=1;flashWin(M)}
  else if(F.k==='clean'&&f.goal==='o')flashLose(M);
  else if(F.k==='shot'){F.prog=Math.min(F.need,M.st.u.sh-F.sh0);if(F.prog>=F.need)flashWin(M)}
  else if(F.k==='hero'){F.prog=Math.min(F.need,M.h.ok-F.ok0);if(F.prog>=F.need)flashWin(M)}
  else if(F.k==='rec'&&f.who&&f.t&&/récupère|[Ii]ntercept|[Tt]acle parfait|prend la balle|bloque/.test(f.t)){F.prog++;if(F.prog>=F.need)flashWin(M)}
  flashRefresh(M)}
function flashWin(M){const F=M.flash;F.state='win';F.endMin=M.min;M.flashEnd=M.min;let r;if(F.rw==='pack'){S.packs=(S.packs||0)+1;r='+1 pochette 🎁'}else{S.coins=(S.coins||0)+20;r='+20 🪙'}F.res=r;
  momAdd(M,10);SND.ok();callout('DÉFI RÉUSSI !','win',true);toast(`${F.ic} Défi éclair réussi : ${r}`);flashRefresh(M)}
function flashLose(M){const F=M.flash;F.state='lose';F.endMin=M.min;M.flashEnd=M.min;flashRefresh(M)}
function flashRefresh(M){const el=$('#flashc');if(!el)return;const F=M&&M.flash;if(!F||M.fast){el.innerHTML='';el.className='flashc';return}
  el.className='flashc '+F.state;el.innerHTML=F.state==='on'?`<b>${F.ic} DÉFI ÉCLAIR</b><span>${esc(F.txt)}</span><em>${F.k==='clean'?`⏱ ${Math.max(0,F.until-(M.shownMin||M.min))}’`:`${F.prog}/${F.need}`}</em>`:F.state==='win'?`<b>✅ DÉFI RÉUSSI</b><span>${esc(F.res||'')}</span>`:`<b>❌ Défi raté</b><span>${esc(F.txt)}</span>`}
/* ---------- 15. U8 : tape dans la main pour les changements ---------- */
function hi5(a,b){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host)return;const el=document.createElement('div');el.className='hi5';el.innerHTML=`<span>${esc(first(a))}</span><b>🙌</b><span>${esc(first(b))}</span>`;host.appendChild(el);setTimeout(()=>el.remove(),1800);
  if(readOn()&&SND.say)SND.say(`${first(b)} remplace ${first(a)}`)}

