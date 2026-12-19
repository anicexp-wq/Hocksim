/* ======================= matchs : gestes techniques, drag-flick, « Ici ! », duel 1c1, contre-attaque, rebond, bloquer la ligne, styles des clubs ======================= */
/* ---------- 1. gestes techniques du vrai hockey ---------- */
const GESTES={revers:{n:'Tir du revers',ic:'🔄',lv:2,s:'att',t:'shot',d:'Frappe avec le dos de la crosse : le gardien est surpris !',how:'Glisse vite de DROITE à GAUCHE'},
 slap:{n:'Frappe « slap »',ic:'💥',lv:3,s:'att',t:'shot',d:'Frappe puissante en balayant le sol.',how:'Reste appuyé pour charger, lâche dans le VERT'},
 aerienne:{n:'Aérienne',ic:'🌈',lv:4,s:'tech',t:'pass',d:'Lève la balle par-dessus toute la défense.',how:'Glisse vers le HAUT, long et bien droit'},
 '3d':{n:'Le 3D',ic:'🦘',lv:5,s:'tech',t:'drib',d:'Fais sauter la balle au-dessus de la crosse du défenseur.',how:'Suis les flèches, même vers le HAUT'},
 tomahawk:{n:'Tomahawk',ic:'🪓',lv:6,s:'tech',t:'shot',d:'Frappe du revers avec la crosse à l’envers, très rapide.',how:'Touche quand la crosse est tout en BAS'}};
function gestesOwned(){const H=heroP();if(!H)return [];const L=lvlOf(H);return Object.keys(GESTES).filter(k=>L>=GESTES[k].lv)}
function gestesFor(hm){if(!heroOn())return [];const own=gestesOwned(),ok=k=>{const g=GESTES[k];if(g.t==='shot')return hm.type==='att'&&hm.inside;return hm.type==='att'||hm.type==='mid'};
  return shuffle(own.filter(ok)).sort((a,b)=>(gmStars(b)>=3)-(gmStars(a)>=3)).slice(0,2)}
function heroChoices(type){const hm=ui.hm,base=HERO_CH[type]||[];if(!hm)return base;if(!hm.gx)hm.gx=gestesFor(hm);return base.concat(hm.gx.map(k=>[k,GESTES[k].ic+' '+GESTES[k].n,GESTES[k].s]))}
function gestePanel(hm,k,body){const g=GESTES[k];hm.phase='gest';hm.ch=k;hm.label=g.n;
  $('#sheet .sheetin').innerHTML=`<p class="sit">${g.ic} <b>${g.n}</b> · ${g.how} !</p>${body}<p class="pctl" id="gtxt">&nbsp;</p>`;sheetReserve()}
function gesteFinish(hm,q,stat,label){const H=heroP(),p=clamp(gPmax(H[stat])*(.25+.75*q)*gmMult(hm.ch),.04,.95);const t=$('#gtxt');if(t)t.textContent=`${Math.round(p*100)} % de chances`;callout(label.toUpperCase()+' !','shot',true);setTimeout(()=>gestDone(hm,R()<p,q,p,label),420)}
function gesteStart(hm,k){const g=GESTES[k];
  if(k==='3d'){start3D(hm);return}
  if(k==='revers'||k==='aerienne'){const up=k==='aerienne';gestePanel(hm,k,`<div class="gzone" id="gz"><span class="gico">${up?'⬆️':'⬅️'}</span><span class="gstick">🏑</span></div>`);
    const el=$('#gz');let st=null,done=false;el.addEventListener('pointerdown',e=>{e.preventDefault();st={x:e.clientX,y:e.clientY,t:performance.now()}});
    el.addEventListener('pointerup',e=>{if(!st||done)return;const dx=e.clientX-st.x,dy=e.clientY-st.y,dt=performance.now()-st.t,r=el.getBoundingClientRect();let q;
      if(up){const len=-dy/(r.height*.7),str=Math.abs(dx)/Math.max(1,-dy);q=dy>=0?0:clamp(Math.min(len,1.15)*(1-Math.max(0,len-1)*2)*(1-clamp(str,0,1)),0,1)}
      else{const len=-dx/(r.width*.6),str=Math.abs(dy)/Math.max(1,-dx),sp=clamp(1-(dt-180)/500,0,1);q=dx>=0?0:clamp(Math.min(len,1)*(1-clamp(str,0,1))*(.5+.5*sp),0,1)}
      done=true;el.classList.add('fire');gesteFinish(hm,q,g.s,g.n)});return}
  if(k==='slap'){gestePanel(hm,k,`<div class="tbar"><div class="tzone" style="left:72%;width:20%"></div><div class="tcur" id="slc" style="left:0"></div></div><button class="btn go bigbtn" id="slb">💥 Appuie et charge…</button>`);
    const b=$('#slb');let t0=null,done=false,v=0;const tk=t=>{if(done||t0==null)return;v=(t-t0)/1100;const c=$('#slc');if(c)c.style.left=Math.min(100,v*100)+'%';if(v>1.25){done=true;gesteFinish(hm,0,g.s,g.n);return}requestAnimationFrame(tk)};
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(done)return;t0=performance.now();requestAnimationFrame(tk)});
    const rel=e=>{if(done||t0==null)return;done=true;const q=v>=.72&&v<=.92?1-Math.abs(v-.82)/.12:clamp(1-Math.abs(v-.82)*2.5,0,.5);gesteFinish(hm,q,g.s,g.n)};b.addEventListener('pointerup',rel);b.addEventListener('pointerleave',rel);return}
  if(k==='tomahawk'){gestePanel(hm,k,`<div class="gzone" id="gz"><span class="grot" id="grot">🏑</span><span class="gmark">▼ bas</span></div>`);
    const el=$('#gz');let a=0,last=performance.now(),done=false;const tk=t=>{if(done||!$('#grot'))return;a=(a+(t-last)*.42*DIFF())%360;last=t;$('#grot').style.transform=`rotate(${a}deg)`;requestAnimationFrame(tk)};requestAnimationFrame(tk);
    el.addEventListener('pointerdown',e=>{e.preventDefault();if(done)return;done=true;const err=Math.abs(((a-180)+540)%360-180);gesteFinish(hm,clamp(1-err/60,0,1),g.s,g.n)});return}
}
function start3D(hm){const H=heroP(),n=3,T0=clamp(1.5-(H.tech-50)*.006,.9,1.8)*DIFF()*gmMult('3d');hm.label='Le 3D';
  Object.assign(hm,{phase:'qte',ch:'3d',seq:Array.from({length:n},(_,i)=>i===1?'U':R()<.5?'L':'R'),qi:0,qT:T0,qt:0,qsum:0,last:performance.now()});
  const ar=d=>d==='L'?'⬅️':d==='R'?'➡️':'⬆️';
  $('#sheet .sheetin').innerHTML=`<p class="sit">🦘 <b>Le 3D</b> : glisse le doigt dans le sens de la flèche (⬆️ = fais sauter la balle !).</p><div class="qte"><span id="qarr">${ar(hm.seq[0])}</span><b id="qstep">1/${n}</b></div><div class="qbar"><i id="qbar"></i></div>
   <div class="qbtns"><button class="btn" data-hero="qL">◀</button><button class="btn" data-hero="qU">⬆️ Saute</button><button class="btn" data-hero="qR">▶</button></div>`;sheetReserve();SND.ding();requestAnimationFrame(qteTick)}
/* ---------- 3. drag-flick (corner court U12) ---------- */
const dragOK=()=>!['U8','U10'].includes(catOf());
/* ---------- 4. « Ici ! » : demander la balle ---------- */
function callHTML(){return heroOn()&&heroP().pos!=='G'?`<button class="callbtn" id="callb" data-act="callball">🙋 Ici !</button>`:''}
function callRefresh(M){const b=$('#callb');if(!b)return;const H=heroP(),on=H&&S.lineup.includes(H.id)&&heroRole()!=='G',cd=M.callMin!=null&&M.min-M.callMin<2;b.disabled=!on||cd||!M.running||!!ui.hm||M.done||M.fast;b.textContent=!on?'🙋 (sur le banc)':cd?'🙋 …':'🙋 Ici !'}
function callBall(){const M=ui.match;if(!M||!M.running||ui.hm||M.done)return;const H=heroP();if(!H||!S.lineup.includes(H.id))return;
  M.calls=(M.calls||[]).filter(m=>M.min-m<10);const k=M.calls.length;M.calls.push(M.min);M.callMin=M.min;
  const mates=onField().filter(x=>x.id!==H.id&&x.pos!=='G'),c=pick(mates.length?mates:onField().filter(x=>x.id!==H.id));if(!c)return;const role=heroRole(),y=rint(28,72),n=rint(1,NB-1),num=M.oppNums[n-1]||n+1;
  const p=clamp(.82-.2*k,.3,.82),ok=R()<p,F=[{b:uPos(c.id,55),t:`🙋 ${first(H)} lève la main : « ICI ! » ${first(c)} cherche la passe…`,c:'hero',d:.8,min:M.min,who:c.id}];
  if(ok){const att=role==='A'||(role==='M'&&R()<.5);F.push({b:att?circlePt(1,y):[58,y],t:`${first(c)} trouve ${first(H)} !`,c:'hero',d:.8,min:M.min,who:H.id,heroMoment:att?'att':'mid',n});affAdd(c.id,2)}
  else F.push({b:oPos(n,55),t:k?`Trop prévisible ! Le n°${num} avait deviné et intercepte la passe vers ${first(H)}.`:`Le n°${num} coupe la passe vers ${first(H)} !`,c:'',d:1.2,min:M.min,oi:n});
  SND.say('Ici !',true);clearTimeout(ui.timer);M.q=F.concat(M.q);M.running=true;loop();callRefresh(M)}
/* ---------- 5. duel 1 contre 1 ---------- */
const DUEL_OPT=[['L','⬅️','Feinte gauche'],['R','➡️','Feinte droite'],['C','↩️','Crochet']];
function duelHab(M){if(!M.dh){const k=pick(['L','R','C']);M.dh={fav:k,w:{L:.2,R:.2,C:.2,[k]:.6},seen:{L:0,R:0,C:0},n:0,told:false}}return M.dh}
function duelGest(hm){const M=ui.match,H=heroP(),dh=duelHab(M),num=M.oppNums[(hm.n||2)-1]||5;hm.phase='gest';hm.ch='dribble';hm.label='Duel 1 contre 1';
  $('#sheet .sheetin').innerHTML=`<p class="sit">⚔️ <b>Duel</b> face au n°${num} ! Choisis ta feinte : il va essayer de deviner…</p>
   <div class="duel1"><span class="dme">⭐</span><span class="dvs">VS</span><span class="dop" id="dop">🛡️</span></div>
   <div class="choices">${DUEL_OPT.map(([k,ic,l])=>`<button class="btn" data-duel="${k}">${ic} ${l}</button>`).join('')}</div>${dh.told?`<p class="taphint">👀 Souvenir : le n°${num} se jette souvent ${dh.fav==='L'?'à gauche':dh.fav==='R'?'à droite':'en avant (contre le crochet)'}.</p>`:''}<div class="qbar ctd"><i id="dub"></i></div>`;
  sheetReserve();const t0=performance.now(),T=Math.max(3,ctdSec()||4);let done=false;
  const go=k=>{if(done)return;done=true;const last=(M.dLast||[]).slice(-2);let w={...dh.w};if(last.length===2&&last[0]===last[1])w[last[0]]+=.6;
    let tot=w.L+w.R+w.C,x=R()*tot,guess='L';for(const z of ['L','R','C']){x-=w[z];if(x<=0){guess=z;break}}
    M.dLast=(M.dLast||[]).concat(k);dh.seen[guess]++;dh.n++;const win=guess!==k,pp=win?clamp((gPmax(H.tech)+.08)*gmMult('duel'),.5,.95):.18;
    const nm={L:'à gauche',R:'à droite',C:'en avant'}[guess];const op=$('#dop');if(op)op.classList.add('d'+guess);
    $('#sheet .choices').outerHTML=`<p class="res ${win?'ok':''}">${win?'Il se trompe !':'Il t’a lu !'} Le n°${num} s’est jeté ${nm}.</p>`;
    if(!dh.told&&dh.n>=2&&dh.seen[dh.fav]>=2){dh.told=true;setTimeout(()=>toast(`👀 Les défenseurs de ${M.opp.name} se jettent souvent ${dh.fav==='L'?'à gauche':dh.fav==='R'?'à droite':'en avant'} !`),900)}
    callout(win?'DUEL GAGNÉ !':'DUEL PERDU…',win?'good':'bad',true);setTimeout(()=>gestDone(hm,R()<pp,win?.8:.1,pp,'Duel 1 contre 1'),750)};
  document.querySelectorAll('[data-duel]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();go(b.dataset.duel)}));
  const tk=t=>{if(done||!$('#dub'))return;const k=(t-t0)/1000/T;$('#dub').style.width=Math.max(0,100-k*100)+'%';if(k>=1){go(pick(['L','R','C']));return}requestAnimationFrame(tk)};requestAnimationFrame(tk)}
/* ---------- 7. contre-attaque éclair ---------- */
function counterAttack(hm,F,done){const M=ui.match,H=heroP(),h=first(H),mate=pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G'))||H,num=M.oppNums[1]||5;
  const el=document.createElement('div');el.className='cntr';const step=isU8()?12:catOf()==='U10'?10:8.5,dsp=100/(3*DIFF());let me=0,op=0,lastSide=null,ph='race',t0=performance.now(),last=t0;
  el.innerHTML=`<b>⚡ CONTRE-ATTAQUE !</b><p id="cnp">Tapote ◀ ▶ en alternance pour sprinter !</p><div class="race"><div><span>⭐ ${esc(h)}</span><i><b id="crm"></b></i></div><div><span>🛡️ n°${num}</span><i><b id="cro"></b></i></div></div>
   <div class="row" id="crb" style="justify-content:center"><button class="btn go bigbtn" data-cr="L">◀</button><button class="btn go bigbtn" data-cr="R">▶</button></div>`;
  document.body.appendChild(el);SND.whistle(1);callout('CONTRE !','good',true);
  const X=[],fr=(b,t,c,d,x={})=>X.push(Object.assign({b,t,c,d,min:M.min},x));
  const finish=()=>{el.remove();done(F.concat(X))};
  const decide=()=>{ph='dec';const onHero=R()<.5,dt0=performance.now();
    $('#cnp').innerHTML=`2 contre 1 ! Le défenseur ${onHero?`fonce sur <b>toi</b>`:`se place devant <b>${esc(first(mate))}</b>`}. Que fais-tu ?`;
    el.querySelector('.race').outerHTML=`<div class="twov1"><span class="t1">⭐<small>${esc(h)}</small></span><span class="t2">🏃<small>${esc(first(mate))}</small></span><span class="td ${onHero?'onh':'onm'}">🛡️</span><span class="tg">🥅</span></div>`;
    $('#crb').innerHTML=`<button class="btn go" data-cd="pass">➡️ Passer à ${esc(first(mate))}</button><button class="btn go" data-cd="shoot">🎯 Tirer</button><div class="qbar" style="width:100%"><i id="cdb"></i></div>`;
    let fin=false;const res=c=>{if(fin)return;fin=true;const good=(c==='pass')===onHero,sc=c==='pass'?mate:H,g=R()<(good?.66:.25);M.st.u.sh++;
      fr([84,50],c==='pass'?`${h} donne à ${first(mate)}, seul${isU8()?'e':''} face au but !`:`${h} garde la balle et frappe !`,'hero',.8,{who:sc.id});
      if(g){M.us++;M.scorers.push(sc.id);if(sc.id===H.id)M.h.g++;else M.h.a++;M.noReplay=true;fr([97,50],`BUT ! Contre-attaque éclair conclue par ${first(sc)} !`,'goal',2.4,{who:sc.id,goal:'u',valid:true})}
      else fr([92,44],good?`Le gardien sort un arrêt incroyable !`:`Le défenseur avait bien lu : tir contré.`,'',1.2,{who:null});
      $('#cnp').textContent=good?'✅ Bon choix !':'❌ Mauvais choix…';$('#crb').innerHTML='';setTimeout(finish,700)};
    el.querySelectorAll('[data-cd]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();res(b.dataset.cd)}));
    const tk=t=>{if(fin)return;const k=(t-dt0)/1000/(isU8()?5:3);const b=$('#cdb');if(b)b.style.width=Math.max(0,100-k*100)+'%';if(k>=1){res('pass');return}requestAnimationFrame(tk)};requestAnimationFrame(tk)};
  el.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-cr]');if(!b||ph!=='race')return;e.preventDefault();const s=b.dataset.cr;if(s!==lastSide){me+=step;lastSide=s;SND.toc(.6)}});
  const tk=t=>{if(ph!=='race')return;const dt=Math.min(.05,(t-last)/1000);last=t;op+=dsp*dt;const a=$('#crm'),o=$('#cro');if(a)a.style.width=Math.min(100,me)+'%';if(o)o.style.width=Math.min(100,op)+'%';
    if(me>=100){SND.ok();decide();return}if(op>=100){ph='lost';$('#cnp').textContent='Rattrapé ! Le défenseur revient…';fr([60,50],`${h} est rattrapé par le n°${num}, la contre-attaque s’arrête.`,'',1.1,{oi:2});$('#crb').innerHTML='';SND.ko();setTimeout(finish,800);return}requestAnimationFrame(tk)};requestAnimationFrame(tk)}
/* ---------- 8. le rebond ---------- */
function reboundCheck(M,f){if(M.fast||!f.b||f.goal||ui.hm||document.querySelector('#sheet,.cntr,.rebond,.micro'))return false;const t=f.t||'';
  const att=f.b[0]>=85&&/Arrêt du gardien|gardien (repousse|arrête|sauve)|repousse|arrêt incroyable|arrête !|Tir bloqué/.test(t),def=f.b[0]<=15&&f.who===S.lineup[0]&&/arrêt|Arrêt|arrête|bloque/.test(t);
  if(!(att||def))return false;if(M.q[0]&&M.q[0].goal)return false;if((M.rbN||0)>=3||M.min-(M.rbMin??-9)<4||R()>.45)return false;
  M.rbN=(M.rbN||0)+1;M.rbMin=M.min;M.running=false;setTimeout(()=>openRebound(M,att),450);return true}
function openRebound(M,att){if(ui.match!==M||M.done)return;const z=rint(0,4),el=document.createElement('div');el.className='rebond';
  el.innerHTML=`<b>${att?'⚡ REBOND ! Touche vite là où la balle retombe !':'⚠️ REBOND DANGEREUX ! Dégage la balle !'}</b><div class="rbf">${[0,1,2,3,4].map(i=>`<button class="rbz" data-rb="${i}" style="--i:${i}"></button>`).join('')}<span class="rbg">🥅</span><span class="rbb" id="rbb">🟡</span></div><div class="qbar"><i id="rbbar"></i></div>`;
  document.body.appendChild(el);SND.hit();const ball=$('#rbb'),zs=el.querySelectorAll('.rbz'),tz=zs[z].getBoundingClientRect(),fr=el.querySelector('.rbf').getBoundingClientRect();
  requestAnimationFrame(()=>{ball.style.left=(tz.left-fr.left+tz.width/2)+'px';ball.style.top=(tz.top-fr.top+tz.height/2)+'px'});setTimeout(()=>zs[z].classList.add('land'),380);
  let fin=false;const T=(isU8()?1900:1350)*DIFF(),t0=performance.now();
  const end=i=>{if(fin)return;fin=true;const hit=i===z&&R()<.93,H=heroP(),X=[];zs.forEach(b=>b.disabled=true);
    if(att){if(hit){const sc=heroOn()&&S.lineup.includes(H.id)&&R()<.5?H:pickScorer(),g=R()<.55;M.st.u.sh++;X.push({b:[90,rint(40,60)],t:`${first(sc)} est le plus rapide sur le rebond…`,c:'hero',d:.8,min:M.min,who:sc.id});
        if(g){M.us++;M.scorers.push(sc.id);if(sc.id===S.hero)M.h.g++;X.push({b:[97,50],t:`BUT ! ${first(sc)} pousse le rebond au fond !`,c:'goal',d:2.4,min:M.min,who:sc.id,goal:'u',valid:true})}else X.push({b:[93,40],t:`Le gardien se relève et arrête encore !`,c:'',d:1.1,min:M.min})}
      else X.push({b:[80,50],t:i<0?`Trop lent… la défense dégage le rebond.`:`Pas au bon endroit : la défense dégage le rebond.`,c:'',d:1.1,min:M.min,oi:1})}
    else{if(hit){const d=pick(onField());X.push({b:[20,rint(30,70)],t:`${first(d)} dégage le rebond, ouf !`,c:'',d:1.1,min:M.min,who:d.id})}
      else{const n=rint(1,NB-1),g=R()<.45;M.st.o.sh++;X.push({b:[8,50],t:`Le n°${M.oppNums[n-1]||n} suit le rebond…`,c:'',d:.8,min:M.min,oi:n});if(g){M.them++;X.push({b:[2,50],t:`But de ${M.opp.name} sur le rebond.`,c:'bad',d:2,min:M.min,oi:n,goal:'o'})}else X.push({b:[6,40],t:`À côté ! On respire.`,c:'',d:1,min:M.min})}}
    el.querySelector('b').textContent=hit?(att?'✅ Bien suivi !':'✅ Dégagé !'):'❌ Raté…';hit?SND.ok():SND.ko();setTimeout(()=>{el.remove();if(ui.match!==M)return;M.q=X.concat(M.q);M.running=true;loop()},650)};
  el.addEventListener('pointerdown',e=>{let b=e.target.closest('[data-rb]');if(!b&&e.target.closest('.rbf')){let bd=1e9;zs.forEach(z0=>{const r=z0.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);if(d<bd){bd=d;b=z0}})}if(b){e.preventDefault();end(+b.dataset.rb)}});
  const tk=t=>{if(fin)return;const k=(t-t0)/T,b=$('#rbbar');if(b)b.style.width=Math.max(0,100-k*100)+'%';if(k>=1){end(-1);return}requestAnimationFrame(tk)};requestAnimationFrame(tk)}
/* ---------- 9. bloquer la ligne de passe ---------- */
function gestBlock(hm){tip('read');const H=heroP(),M=ui.match;hm.phase='gest';hm.ch='bloquer';hm.label='Bloquer la ligne';
  const A={x:50,y:16},rc=[{x:18,y:58,ph:R()*6},{x:50,y:72,ph:R()*6},{x:82,y:58,ph:R()*6}],nums=[0,1,2].map(i=>M.oppNums[(i+2)%Math.max(1,M.oppNums.length)]||i+6),me={x:50,y:45};
  $('#sheet .sheetin').innerHTML=`<p class="sit">🛡️ <b>Bloque la ligne de passe</b> : fais glisser ⭐ pour te placer entre le porteur et ses coéquipiers. Il passera là où c’est le plus libre !</p>
   <div class="gblock" id="gbk"><svg viewBox="0 0 100 100" preserveAspectRatio="none" id="gbs"></svg><span class="gm carrier" style="left:${A.x}%;top:${A.y}%">⚽</span>${rc.map((r,i)=>`<span class="gm ropp" id="rc${i}">${nums[i]}</span>`).join('')}<span class="gm me" id="gme">⭐</span></div><div class="qbar ctd"><i id="gbb"></i></div><p class="pctl" id="gtxt">&nbsp;</p>`;
  sheetReserve();const el=$('#gbk'),T=(isU8()?4:3)*1000,t0=performance.now();let drag=false,done=false;
  const mv=e=>{const r=el.getBoundingClientRect();me.x=clamp((e.clientX-r.left)/r.width*100,4,96);me.y=clamp((e.clientY-r.top)/r.height*100,24,92)};
  el.addEventListener('pointerdown',e=>{e.preventDefault();drag=true;mv(e)});el.addEventListener('pointermove',e=>{if(drag)mv(e)});['pointerup','pointerleave'].forEach(k=>el.addEventListener(k,()=>drag=false));
  const segD=(p,a,b)=>{const vx=b.x-a.x,vy=b.y-a.y,L=vx*vx+vy*vy,t=clamp(((p.x-a.x)*vx+(p.y-a.y)*vy)/L,0,1);return Math.hypot(a.x+vx*t-p.x,a.y+vy*t-p.y)};
  const tk=t=>{if(done||!$('#gbk'))return;const k=(t-t0)/T,s=t/1000;rc.forEach((r,i)=>{r.cx=clamp(r.x+Math.sin(s*1.3+r.ph)*9,6,94);r.cy=clamp(r.y+Math.cos(s*1.1+r.ph)*5,40,90);const e=$('#rc'+i);if(e){e.style.left=r.cx+'%';e.style.top=r.cy+'%'}});
    const g=$('#gme');if(g){g.style.left=me.x+'%';g.style.top=me.y+'%'}
    $('#gbs').innerHTML=rc.map((r,i)=>{const d=segD(me,A,{x:r.cx,y:r.cy});return `<line x1="${A.x}" y1="${A.y}" x2="${r.cx}" y2="${r.cy}" class="lane ${d<9?'shut':d<16?'half':''}"/>`}).join('');
    const b=$('#gbb');if(b)b.style.width=Math.max(0,100-k*100)+'%';
    if(k>=1){done=true;const ds=rc.map(r=>segD(me,A,{x:r.cx,y:r.cy})+R()*4+(r.cy>65?3:0)),i=ds.indexOf(Math.max(...ds)),d=segD(me,A,{x:rc[i].cx,y:rc[i].cy}),q=clamp(1-(d-5)/14,0,1),p=clamp(gPmax(H.def)*(d<9?1:d<16?.55:.12),.05,.95);
      $('#gbs').insertAdjacentHTML('beforeend',`<line x1="${A.x}" y1="${A.y}" x2="${rc[i].cx}" y2="${rc[i].cy}" class="lane want"/>`);$('#gtxt').textContent=`Il passe au n°${nums[i]} : ${d<9?'tu es pile sur la ligne !':d<16?'tu es un peu loin…':'la ligne était libre…'} ${Math.round(p*100)} %`;
      setTimeout(()=>gestDone(hm,R()<p,q,p,'Bloquer la ligne'),750);return}requestAnimationFrame(tk)};requestAnimationFrame(tk)}
/* ---------- 13. chaque club a son style ---------- */
const OSTY={courtes:{n:'Passes courtes',ic:'🔁',d:'Ils gardent la balle avec plein de petites passes.',tip:'Pressing haut (ou consigne « Pressez ! »)',cnt:M=>S.press==='haut'||ordK(M)==='press'},
 longues:{n:'Longues balles',ic:'🚀',d:'Ils envoient de grands ballons vers l’avant.',tip:'Style « Prudent » (ou consigne « Tous en défense »)',cnt:M=>S.style==='def'||ordK(M)==='def'},
 pressing:{n:'Pressing',ic:'🔥',d:'Ils courent partout pour te prendre la balle.',tip:'Consigne « Gardez la balle » ou style « À l’attaque »',cnt:M=>ordK(M)==='keep'||S.style==='off'},
 contre:{n:'Contre-attaque',ic:'⚡',d:'Ils attendent ton erreur pour partir très vite.',tip:'Style « Prudent » (ou consigne « Gardez la balle »)',cnt:M=>S.style==='def'||ordK(M)==='keep'},
 mur:{n:'Le mur',ic:'🧱',d:'Ils défendent tous devant leur but.',tip:'Style « À l’attaque » (ou consigne « Tirez ! »)',cnt:M=>S.style==='off'||ordK(M)==='shoot'},
 dribble:{n:'Dribbleurs',ic:'🌀',d:'Leurs joueurs aiment dribbler tout seuls.',tip:catOf()==='U8'?'Pressing haut (ou consigne « Tous en défense »)':'Formation 3-3-1, pressing haut ou consigne « Tous en défense »',cnt:M=>S.form==='331'||S.press==='haut'||ordK(M)==='def'}};
const ordK=M=>M&&M.order&&M.min<M.order.until?M.order.k:null;
function teamStyleK(id){const t=team(id);if(!t)return 'courtes';const ks=Object.keys(OSTY);S.ostyle=S.ostyle||{};return S.ostyle[id]&&OSTY[S.ostyle[id]]?S.ostyle[id]:ks[Math.abs(hsh(t.name+'style'))%ks.length]}
function styleMods(M,O){const k=M.ostyle;if(!k)return O;const c=OSTY[k].cnt(M),h1=M.min<HALF;
  if(c){O.att*=.93;O.mid*=.94}else{if(k==='courtes')O.mid*=1.08;else if(k==='longues'){O.att*=1.07;O.mid*=.97}else if(k==='pressing')O.mid*=h1?1.09:.96;else if(k==='contre'){O.mid*=.95;O.att*=1.12}else if(k==='mur'){O.def*=1.12;O.att*=.94}else if(k==='dribble'){O.att*=1.07;O.def*=.97}}
  if(!M.fast&&M.stC!==c&&M.min>1){M.stC=c;say(M.shownMin||M.min,c?`✅ Ta tactique gêne leur jeu « ${OSTY[k].n} » !`:`⚠️ Leur jeu « ${OSTY[k].n} » te pose problème… Conseil : ${OSTY[k].tip}.`,c?'info':'foul');if(c)momAdd(M,6)}else if(M.stC==null)M.stC=c;
  return O}
function ostyleHTML(M){const k=M&&M.ostyle;if(!k)return '<span class="ostyle" id="ostyle"></span>';const s=OSTY[k],c=s.cnt(M);return `<button class="ostyle ${c?'ok':''}" id="ostyle" data-act="ostip" title="${esc(s.tip)}">${s.ic}<span class="osn"> ${esc(s.n)}</span> ${c?'✅':'💡'}</button>`}
function ostyleRefresh(M){const e=$('#ostyle');if(e)e.outerHTML=ostyleHTML(M)}
function ostyleClub(id){const s=OSTY[teamStyleK(id)];return `<div class="meta ostylec">📋 Leur style : <b>${s.ic} ${esc(s.n)}</b> — ${esc(s.d)}<br>💡 Pour les contrer : ${esc(s.tip)}</div>`}
function ostyleHalf(M){if(!M.ostyle||M.fast)return;if(M.us>M.them&&R()<.5){const ks=Object.keys(OSTY).filter(k=>k!==M.ostyle);M.ostyle=pick(ks);M.stC=null;say(HALF,`🧠 ${M.opp.name} change de plan à la mi-temps : ils passent en « ${OSTY[M.ostyle].n} » ! ${OSTY[M.ostyle].tip} pour les contrer.`,'foul')}}
function gestesLessonHTML(){const H=heroP(),L=H?lvlOf(H):1;return `<h3 style="flex:none;margin:10px 0 4px">🏑 Gestes techniques du joueur ⭐</h3><div class="lkgrid txt" style="flex:none">${Object.entries(GESTES).map(([k,g])=>`<div class="lkt${L>=g.lv?' on':''}"><b class="lktxt">${L>=g.lv?g.ic:'🔒'} ${g.n}</b><small>${L>=g.lv?esc(g.d):'niveau '+g.lv}</small></div>`).join('')}</div><p class="hint" style="flex:none">Les gestes débloqués apparaissent parfois dans les actions ⭐ (bouton violet).</p>`}
function pcDragRelease(){const G=PCG;if(!G||G.phase!=='drag'||!G.charging)return;G.charging=false;G.dq=clamp(1-Math.abs(G.ct-.85)/.45,0,1);
  if(G.dq<.15)return pcFail('Raté !',`${first(G.pc.shoot)} perd la balle en la traînant.`,G.pc.shoot);
  G.rushFrom=[...G.rush];G.rushT=clamp(1.7+G.dq*.5,1.4,2.4)*DIFF();G.msg=G.dq>.7?'Drag parfait !':'Drag correct';SND.toc(1);pcSet('aim')}
document.addEventListener('pointerup',()=>{if(typeof PCG!=='undefined'&&PCG&&PCG.phase==='drag'&&PCG.charging)pcDragRelease()});

