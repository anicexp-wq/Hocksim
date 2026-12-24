
/* ======================= CROSSES & CRÉATURES (tactique, écran) : boutons, dessins et messages du marquage, du une-deux, des tactiques, du souffle et des missions ======================= */
/* petites barres de la fiche : on voit tout de suite pour quoi un joueur est fait */
const ccNoteB=p=>{if(p.gk)return'';const N=ccNotes(p),m=Math.max(...N.map(n=>n[2]));return `<span class="ccnt">${N.map(([i,n,v])=>`<i class="${v===m?'tp':''}" title="${n} ${v}/5">${i}<b>${[1,2,3,4,5].map(k=>`<u class="${k<=v?'on':''}"></u>`).join('')}</b></i>`).join('')}</span>`};
const ccSfBar=p=>p.sf==null?'':`<s class="ccsf"><em style="width:${Math.max(6,Math.round(ccSf(p)))}%;background:${p.sf>=40?'#3FD07A':p.sf>=15?'#FFB02E':'#FF5C7A'}"></em></s>`;
/* sous la fiche : guetter, marquer, faire sortir */
function ccOrdB(G,p,B){const L=[],s=G.side;if(ccOrdOk(G,p)&&!CX.ec||CX.ec&&CX.ec.ord&&ccOrdOk(G,p)){const f=G.P.filter(q=>q.s!==s&&!q.gk&&q.st===0&&ccCh(q.x,q.y,p.x,p.y)===1).sort((a,b)=>(G.ball.o===b.id)-(G.ball.o===a.id)||ccGd(G,1-s,a.x,a.y)-ccGd(G,1-s,b.x,b.y))[0],n=ccOrdMx(G,s)-(G.od||0);
    L.push(B('gt','👀 Guetter'));if(f)L.push(B('markb',`👥 Marquer ${esc(f.name)}`,'',`data-v="${f.id}"`));return `<div class="ccrow ccordr"><span title="ordres de défense restants">🛡️${n}</span>${L.join('')}${ccSubB(G,p,B)}</div>`}
  const b=ccSubB(G,p,B);return b?`<div class="ccrow ccordr">${b}</div>`:''}
const ccSubCan2=(G,p)=>CX.mode!=='duo'&&p.s===0&&ccSubOk(G,p)&&(G.bench&&G.bench[0]||[]).length>0&&ccOffN(G,0)<CCNS;
const ccSubB=(G,p,B)=>ccSubCan2(G,p)&&(ccOut(p)||p.sf<60||p.hurt)?B('msub',ccOut(p)?'🥵 Changer':'🔄 Changer',ccOut(p)?'gold':''):'';
function ccSubMenu(G,p,B){if(!p||!ccSubCan2(G,p))return `<p class="ccq">Pas de changement possible ici.</p><div class="ccrow">${B('sel','↩️')}</div>`;const rc=G.tm[0].race;return `<p class="ccq">🔄 Qui remplace ${esc(p.name)} ?<small>Il entre tout de suite, avec la moitié de ses cases. Encore ${CCNS-ccOffN(G,0)} changement${CCNS-ccOffN(G,0)>1?'s':''} dans le match.</small></p><div class="ccmons ccsubm">${G.bench[0].map(b=>ccRotC(rc,b.role,'',`data-cc="subin" data-v="${b.role}"`,b.en,0)).join('')}</div><div class="ccrow">${B('sel','↩️ Non')}</div>`}
const ccTacMenu=(G,B)=>`<div class="cctacm">${CCTAC.map((t,k)=>`<button class="ccb${G.tac[G.side]===k?' gold':''}" data-cc="tacgo" data-v="${k}" ${G.tcd&&G.tac[G.side]!==k?'aria-disabled="true"':''}><b>${t[0]} ${t[1]}</b><small>${t[2]}</small></button>`).join('')}</div><div class="ccrow">${B('sel',G.tcd?'↩️ Une seule fois par tour':'↩️')}</div>`;
const ccUdPan=(G,B,pc)=>{const t=CX.thr,q=G.P[t.to],c=t.c!=null?t.cells.get(t.c):null;return `<p class="ccq">🔁 Où veux-tu recevoir la balle ?<small>${c?`${pc(c.p)} de chances que les 2 passes réussissent. Si ça rate, la balle est perdue.`:`Passe à ${esc(q.name)}, cours dans le dos des adversaires, et il te la rend. Touche une case violette !`}</small></p><div class="ccrow">${B('sel','Non')}${c?B('thr2','🔁 On y va !','gold'):''}</div>`};
/* la question pendant le tour adverse */
function ccCutQ(G,q,p,B){const by=G.P[q.by],n=Math.round(ccPr(q.need)*100);CX.cutq=q;return `<p class="ccq">${CX.mode==='duo'?`📱 ${esc(G.tm[q.s].name)} : `:''}${ccOwnT(p)}👀 ${q.run?`${esc(by.name)} passe tout près de ${esc(p.name)} !`:`${esc(by.name)} tente une passe devant ${esc(p.name)} !`}<small>Il bondit ? <b>${n} %</b> de chances (${q.need} ou plus). S’il rate, il perd 2 cases à son prochain tour.</small></p><div class="ccrow">${B(0,'Il attend')}${B(1,'🐆 IL BONDIT !','gold')}</div>`}
/* messages */
async function ccEvtT(e,G,p,me,bot){const nm=i=>esc(G.P[i].name);if(e.e!=='ask'&&e.e!=='roll')CX.cutq=null;switch(e.e){
    case 'order':ccHud();ccSnd('bip');ccLog(e.k==='mark'?`👥 ${esc(p.name)} marque ${nm(e.to)} : il va le suivre !`:`👀 ${esc(p.name)} guette la balle.`);await ccWait(bot?420:260);return true;
    case 'follow':ccLog(`👥 ${esc(p.name)} ne lâche pas ${nm(e.to)} !`);ccSnd('toc',.3);await ccWait(320);return true;
    case 'lostm':ccLog(`💨 ${nm(e.to)} a semé ${esc(p.name)} !`);ccSnd('whoosh');await ccWait(480);return true;
    case 'cut':ccHud();ccSnd(ccHum(e.s)?'fanfare':'ooh');ccBan(`✋ ${e.run?'BALLE VOLÉE':'INTERCEPTION'} !<small>${esc(p.name)}</small>`,'event');await ccWait(1100);return true;
    case 'dash':ccSnd('whoosh');ccLog(`💨 ${esc(p.name)} file dans le dos !`);await ccWait(380);return true;
    case 'ud':ccSnd('ding');ccBan(`🔁 UNE-DEUX !<small>${esc(p.name)} et ${nm(e.to)}</small>`,'event');await ccWait(900);return true;
    case 'tac':ccHud();ccSnd('whistle');ccBan(`${CCTAC[e.k][0]} ${CCTAC[e.k][1]}<small>${esc(G.tm[e.s].name)} · ${CCTAC[e.k][2]}</small>`,'event');await ccWait(bot?1300:1000);return true;
    case 'sub':ccHud();ccSnd('whistle');if(typeof C3!=='undefined'&&C3.act)c3Sync(G);ccBan(`🔄 Changement<small>${esc(p.name)} remplace ${esc(e.out)}</small>`,'event');await ccWait(950);return true;
    case 'ob':ccHud();if(ccHum(e.s)&&CX.mode!=='duo'){ccSnd('fanfare');ccBan(`🤫 MISSION RÉUSSIE !<small>${CCOB[G.ob[e.s]][0]} ${CCOB[G.ob[e.s]][1]}</small>`,'event');await ccWait(1500)}return true}return false}
/* sur le terrain : un lien entre le marqueur et sa cible, un œil et sa zone pour le guetteur, la passe à couper */
function ccOrdDraw(c,Q,ts,z){const G=CX.G;if(G.kind||C3.cine||C3.orb)return;const at=(p,h)=>{const f=C3.act&&C3.figs[p.id];return f?Q.at(f.x+(G.W-1)/2,f.z+(G.L-1)/2,h):Q.at(p.x,p.y,h)};c.save();c.lineCap='round';
  G.P.forEach(p=>{if(p.st!==0)return;const col=G.tm[p.s].color;if(p.mk!=null&&G.P[p.mk]){const a=at(p,.35),b=at(G.P[p.mk],.35);for(const [w,k] of [[7,'rgba(10,10,24,.7)'],[3.5,'#fff']]){c.lineWidth=w;c.strokeStyle=k;c.setLineDash([5,7]);c.lineDashOffset=-ts/45;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}
    if(p.gt){const R=2.35,x=p.x,y=p.y;c.setLineDash([]);c.beginPath();for(let i=0;i<=28;i++){const t=i/28*Math.PI*2,sx=Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),.55),sy=Math.sign(Math.sin(t))*Math.pow(Math.abs(Math.sin(t)),.55),q=Q.at(x+sx*R,y+sy*R,.05);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}c.closePath();c.globalAlpha=.16+.06*Math.sin(ts/300);c.fillStyle=col;c.fill();c.globalAlpha=.9;c.lineWidth=2.5;c.strokeStyle=col;c.stroke();c.globalAlpha=1;const e=at(p,(p.leg?2.3:1.95));c.font=`${z*1.35}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('👀',e[0]+z*1.1,Math.max(z,e[1]))}});
  const q=CX.cutq;if(CX.ask&&q&&!q.run&&G.P[q.to]){const a=at(G.P[q.by],.3),b=at(G.P[q.to],.3);c.setLineDash([3,11]);c.lineDashOffset=-ts/18;for(const [w,k] of [[10,'rgba(20,10,30,.7)'],[6,'#FF5C7A']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}}
  if(CX.ask&&q){const m=at(G.P[q.id],.1);c.setLineDash([]);c.lineWidth=5;c.strokeStyle='#FFE21F';c.beginPath();c.ellipse(m[0],m[1],Q.cs*(.55+.08*Math.sin(ts/150)),Q.cs*(.4+.06*Math.sin(ts/150)),0,0,7);c.stroke()}
  c.restore()}
/* ---------- mission secrète ---------- */
const ccObSide=G=>CX.mode==='duo'?G.side:0;
const ccObBtn=G=>G.ob&&G.ob[0]&&!CX.ec?`<span class="ccmis${CX.mode!=='duo'&&G.obd[0]?' ok':''}" data-cc="mis">${CX.mode!=='duo'&&G.obd[0]?'✅':'🤫'}</span>`:'';
function ccObShow(s){const G=CX.G,O=CCOB[G.ob[s]];if(!O||$('#ccles'))return;const n=ccMsN(G,s),duo=CX.mode==='duo',k=(ccS().obn||0)%3,d=document.createElement('div');d.id='ccles';const card=`<div class="ccobc"><i>${O[0]}</i><b>${O[1]}</b>${O[3]>1?`<small>${n} / ${O[3]}</small>`:G.obd[s]?'<small>✅ Réussie !</small>':''}</div>`;
  d.innerHTML=`<div role="dialog" aria-label="Mission secrète"><h2>🤫 Mission secrète</h2>${duo?`<p class="cchint">📱 Seulement pour ${esc(G.tm[s].name)} : l’autre ferme les yeux !</p><div class="ccobh">${card}</div><button class="ccb big" data-s="see">👁️ Voir ma mission</button>`:card+`<p class="cchint">Réussis-la pendant le match : +15 🪙. Et toutes les 3 missions, un coffre 🎁 ! ${'🟡'.repeat(k)+'⚪'.repeat(3-k)}</p>`}<button class="ccb big gold">👍 C’est noté !</button></div>`;
  if(duo)d.querySelector('.ccobh').style.visibility='hidden';d.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&b.dataset.s==='see'){d.querySelector('.ccobh').style.visibility='visible';b.remove();return}if(b||e.target===d){d.remove();ccSnd('click')}});$('#ccr').appendChild(d)}
/* montrée au premier tour de l'enfant, s'il n'y a pas déjà une leçon ouverte */
function ccObOnce(){const G=CX.G;if(!CX.spd||!G.ob||!G.ob[0]||$('#ccles'))return;const s=ccObSide(G);G.obs=G.obs||[0,0];if(G.obs[s])return;G.obs[s]=1;ccObShow(s)}
function ccObFin(G,mode){if(!G.ob)return'';const C=ccS();if(mode==='duo'){const T=[0,1].filter(s=>CCOB[G.ob[s]]).map(s=>`<p>${ccMsOk(G,s)?'✅':'❌'} <b>${esc(G.tm[s].name)}</b> : ${CCOB[G.ob[s]][0]} ${CCOB[G.ob[s]][1]}</p>`).join('');return T?`<div class="ccinfo"><p><b>🤫 Les missions secrètes</b></p>${T}</div>`:''}
  const O=CCOB[G.ob[0]];if(!O)return'';if(!ccMsOk(G,0))return `<div class="ccinfo"><p>🤫 Mission ratée : ${O[0]} ${O[1]}. La prochaine sera la bonne !</p></div>`;C.obn=(C.obn||0)+1;S.coins=(S.coins||0)+15;const g=C.obn%3===0;if(g)ccChest(G.tm[1].race,2,{W:CCCH.quick});return `<div class="ccinfo ccobw"><p><b>🤫 Mission réussie !</b> ${O[0]} ${O[1]}<br>+15 🪙 ${g?'et un coffre 🎁 en plus !':`· encore ${3-C.obn%3} pour un coffre 🎁`}</p></div>`}
/* ---------- boutons ---------- */
function ccTacClick(a,v,free){const G=CX.G;if(a==='mis'){if(!CX.ask&&G.ob)ccObShow(ccObSide(G));return true}if(!['mtac','tacgo','gt','markb','msub','subin','udgo'].includes(a))return false;if(!free||!ccHum(G.side))return true;
  if(a==='mtac'||a==='msub'){const m=a==='mtac'?'tac':'sub';CX.menu=CX.menu===m?null:m;CX.tg=null;CX.pv=null;CX.thr=null;ccPan()}
  else if(a==='tacgo'){CX.menu=null;if(+v===G.tac[G.side])ccPan();else ccDo({a:'tac',k:+v})}
  else if(a==='gt')ccDo({a:'gt',id:CX.sel});else if(a==='markb')ccDo({a:'mark',id:CX.sel,to:+v});
  else if(a==='subin'){const id=CX.sel;CX.menu=null;ccDo({a:'sub',id,k:v})}
  else if(a==='udgo'){const r=G.P[CX.tg];CX.thr={a:'ud',id:CX.sel,to:r.id,cells:ccUdCells(G,G.P[CX.sel],r),c:null};CX.tg=null;CX.pv=null;ccPan()}return true}
