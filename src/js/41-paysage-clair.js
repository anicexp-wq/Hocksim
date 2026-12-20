/* ======================= PAYSAGE PLUS CLAIR : ton ⭐ toujours repérable, boutons utiles seulement, réglages rangés ======================= */
/* ---------- flèche « TOI » au-dessus du joueur ⭐ + rappel au coup d'envoi ---------- */
function heroMark(c,P,t){const M=ui.match;if(!M||!M.eng)return;const hi=pilHi(M);if(hi<0)return;const h=M.eng.u[hi],K=(L3.figK||1.5)*.85,q=P(h.x,1.95*K+.25,h.y);if(!q)return;
  const big=FS.on||L3.hr&&L3.hr.width>L3.hr.height,s=big?1.25:1,y=q[1]-6*s+Math.sin(t/170)*4*s,x=q[0];
  const ac=uqFx('aura');if(ac&&!(G3.r&&G3.r.domElement.style.display!=='none'&&g3Wanted())){const g=P(h.x,0,h.y);if(g){c.save();const gr=c.createRadialGradient(g[0],g[1],2,g[0],g[1],34*s);gr.addColorStop(0,ac+'aa');gr.addColorStop(1,ac+'00');c.fillStyle=gr;c.beginPath();c.ellipse(g[0],g[1],34*s,13*s,0,0,7);c.fill();c.restore()}}
  c.save();c.fillStyle='#FFC928';c.strokeStyle='#3a2a00';c.lineWidth=2.5;c.beginPath();c.moveTo(x-11*s,y-14*s);c.lineTo(x+11*s,y-14*s);c.lineTo(x,y);c.closePath();c.fill();c.stroke();
  c.font=`900 ${Math.round(12*s)}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='bottom';c.lineWidth=3.5;c.strokeStyle='#000';c.strokeText('TOI',x,y-15*s);c.fillStyle='#FFC928';c.fillText('TOI',x,y-15*s);
  /* rappel « C'EST TOI ! » : début de match, après un but, après un changement */
  const key=M.us+'-'+M.them+'-'+hi;if(L3.hmKey!==key){L3.hmKey=key;L3.hmT=t}const e=t-(L3.hmT||0);
  if(e<2600){const k=e<300?e/300:e>2200?(2600-e)/400:1,r=(30+Math.sin(t/90)*5)*s;c.globalAlpha=Math.max(0,k);c.strokeStyle='#FFC928';c.lineWidth=5;c.beginPath();c.arc(x,q[1]+40*s,r+(1-k)*60,0,7);c.stroke();
    c.font=`900 ${Math.round(18*s)}px "Baloo 2",sans-serif`;c.lineWidth=5;c.strokeStyle='#000';c.strokeText('⭐ C’EST TOI !',x,y-32*s);c.fillStyle='#fff';c.fillText('⭐ C’EST TOI !',x,y-32*s)}
  c.restore()}
const _pil3D0=pil3D;
pil3D=function(c,P,t,items){_pil3D0(c,P,t,items);try{heroMark(c,P,t)}catch(e){}};
/* ---------- barre du haut : seulement menu, score, chrono ; le reste dans ⚙️ ---------- */
const _fsBuild0=fsBuild;
fsBuild=function(){_fsBuild0();const top=$('#fsui .fstop');if(!top)return;const extra=[...top.querySelectorAll('[data-fs="full"],[data-fs="zoom"],[data-fs="spd"],[data-fs="vc"]')];if(!extra.length)return;
  const gear=document.createElement('button');gear.className='fsb fsgear';gear.setAttribute('aria-label','Réglages du match');gear.textContent='⚙️';const pop=document.createElement('div');pop.className='fspop';pop.hidden=true;
  extra.forEach(b=>{const lab={full:'Plein écran',zoom:'Caméra',spd:'Vitesse',vc:'Voix'}[b.dataset.fs];const w=document.createElement('label');w.className='fspi';w.appendChild(b);w.insertAdjacentHTML('beforeend',`<span>${lab}</span>`);pop.appendChild(w)});
  top.insertBefore(gear,top.querySelector('.fssc'));top.appendChild(pop);
  gear.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pop.hidden=!pop.hidden});
  pop.addEventListener('pointerdown',e=>{if(e.target.closest('[data-fs]'))setTimeout(()=>{pop.hidden=true},900)})};
/* ---------- boutons : on n'affiche que ceux qui servent, et on fait clignoter le bon ---------- */
const FSV={carry:['main','pass','drib','sprint'],def:['main','pass','sprint'],loose:['main','sprint'],mate:['main','pass','sprint'],bench_att:['main','pass'],bench_def:['main'],bench:[]};
const _fsTick0=fsTick;
fsTick=function(){_fsTick0();if(!FS.on)return;const M=ui.match;if(!M||!M.eng)return;const c=fsCtx(M),show=FSV[c]||[],P=pilS(M),E=M.eng,hi=pilHi(M);
  let hint=null;if(c==='carry'&&hi>=0){hint=pilZone(M,E.u[hi])?'main':'pass'}else if(c==='def'&&hi>=0&&E.ball.own){const o=E.o[E.ball.own.i];hint=o&&eDist(o,E.u[hi])<4.5?'main':null}else if(c==='loose')hint='main';else if(c==='mate')hint=null;
  const k=c+'|'+hint;if(FS.vis===k)return;FS.vis=k;
  document.querySelectorAll('#fsact .fsbt[data-a]').forEach(b=>{const a=b.dataset.a;if(a==='spec')return;const on=show.includes(a);b.classList.toggle('fshide',!on);b.classList.toggle('fshint',on&&a===hint)});
  const sw=$('#fsswh');if(sw)sw.style.visibility=c==='carry'?'visible':'hidden';
  let note=$('#fsbench');if(c==='bench'||c==='bench_att'||c==='bench_def'){if(!note){note=document.createElement('div');note.id='fsbench';note.className='fsbench';$('#fsui').appendChild(note)}note.textContent='🪑 Ton ⭐ se repose sur le banc : il revient bientôt !'}else if(note)note.remove()};
