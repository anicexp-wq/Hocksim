/* ======================= TABLEAU DU COACH MAGIQUE : on dessine les courses et les passes, l'équipe les joue en vrai ======================= */
function tcS(){if(!S.tc||typeof S.tc!=='object'){S.tc={plays:[],cur:0,goals:0,tries:0};if(Array.isArray(S.combi)&&S.combi.length)S.tc.plays.push({ic:'📋',runs:{},pass:S.combi.slice()})}const T=S.tc;T.plays=T.plays||[];if(T.cur>=T.plays.length)T.cur=0;return T}
const TC_IC=['🔵','🟢','🟣'];
const tcStart=(i)=>{const s=slots()[i];return [clamp(s[1]+22,42,88),s[2]]};/* position de départ (en % : x vers le but adverse, y en largeur) */
const tcScr=(x,y)=>[y,100-(x-40)/60*100];/* terrain vu avec le but en haut */
const tcFromScr=(sx,sy)=>[clamp(40+(100-sy)/100*60,40,99),clamp(sx,2,98)];
const tcInC=(x,y)=>Math.hypot((100-x)*.55,(50-y)*.457)<=12.3;
let TCE=null;
function openTactic(){const T=tcS();if(!T.plays.length)T.plays.push({ic:TC_IC[0],runs:{},pass:[]});TCE={i:T.cur,mode:'run',drag:null};tcRender()}
function tcRender(){const T=tcS(),pl=T.plays[TCE.i],sl=slots(),m=$('#modal');m.hidden=false;
  const pos=i=>pl.runs[i]||tcStart(i),field=sl.map((s,i)=>[s,i]).filter(([s,i])=>s[0]!=='G'&&byId(S.lineup[i]));
  const arrows=Object.entries(pl.runs).map(([i,d])=>{const a=tcScr(...tcStart(+i)),b=tcScr(...d);return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="tcrun" marker-end="url(#tcar)"/>`}).join('');
  const passes=pl.pass.slice(1).map((i,k)=>{const a=tcScr(...pos(pl.pass[k])),b=tcScr(...pos(i));return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="tcpass" marker-end="url(#tcap)"/>`}).join('');
  const last=pl.pass[pl.pass.length-1],lp=last!=null?pos(last):null,shot=lp&&pl.pass.length>=2?(()=>{const a=tcScr(...lp);return `<line x1="${a[0]}" y1="${a[1]}" x2="50" y2="1.5" class="tcshot" marker-end="url(#tcap)"/>`})():'';
  const dots=field.map(([s,i])=>{const p=byId(S.lineup[i]),q=tcScr(...pos(i)),o=tcScr(...tcStart(i)),k=pl.pass.indexOf(i);
    return `${pl.runs[i]?`<circle cx="${o[0]}" cy="${o[1]}" r="2.2" class="tcghost"/>`:''}<g class="tctok${k>=0?' on':''}" data-ti="${i}" transform="translate(${q[0]} ${q[1]})"><circle r="4.6" fill="${S.teams[0].color}"/><text y="1.6" text-anchor="middle">${k>=0?k+1:p.num}</text><text y="8.6" class="tcnm" text-anchor="middle">${esc(first(p))}</text></g>`}).join('');
  const warn=pl.pass.length>=2&&lp&&!tcInC(...lp)?'<p class="tcwarn">⚠️ Le tireur finit HORS du cercle : son but ne compterait pas ! Fais-le courir dans le cercle.</p>':'';
  m.innerHTML=`<div class="box mid fit tcbox" role="dialog" aria-modal="true" aria-label="Tableau du coach"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <h2>📋 Tableau du coach</h2><div class="seg sm">${T.plays.map((p,k)=>`<button data-act="tcplay" data-v="${k}" aria-pressed="${k===TCE.i}">${p.ic||TC_IC[k]} Combi ${k+1}${k===T.cur?' ✓':''}</button>`).join('')}${T.plays.length<3?'<button data-act="tcnew" aria-pressed="false">➕</button>':''}</div>
   <div class="seg" style="margin:6px 0"><button data-act="tcmode" data-v="run" aria-pressed="${TCE.mode==='run'}">🏃 Dessiner les courses</button><button data-act="tcmode" data-v="pass" aria-pressed="${TCE.mode==='pass'}">⚽ Ordre des passes</button></div>
   <p class="hint" style="margin:0 0 4px">${TCE.mode==='run'?'Glisse un joueur avec le doigt jusqu’à l’endroit où il doit courir.':'Touche les joueurs dans l’ordre des passes (2 à 4). Le dernier tire au but.'}</p>
   <div class="tcwrap"><svg id="tcsvg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><marker id="tcar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#fff"/></marker><marker id="tcap" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#FFD23F"/></marker></defs>
     <rect width="100" height="100" fill="#1D5FAA"/><path d="M0 99.6 H100 M0 .4 H100 M.4 0 V100 M99.6 0 V100" stroke="#fff" stroke-width=".6"/><path d="M0 ${100-(75-40)/60*100} H100" stroke="#fff" stroke-width=".4" stroke-dasharray="2 2"/>
     <path d="${(()=>{let d='';for(let a=0;a<=24;a++){const an=-Math.PI/2+Math.PI*a/24,x=100-Math.cos(an)*12.3/.55,y=50+Math.sin(an)*12.3/.457,q=tcScr(x,y);d+=(a?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}return d})()}" fill="rgba(255,255,255,.07)" stroke="#fff" stroke-width=".6"/>
     <rect x="${50-RGW/2/.457}" y="0" width="${RGW/.457}" height="1.6" fill="#fff"/>${arrows}${passes}${shot}${dots}<line id="tcprev" class="tcrun" x1="0" y1="0" x2="0" y2="0" visibility="hidden"/></svg></div>${warn}
   <div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn sm" data-act="tcclear">🧽 Effacer</button><span class="hint" style="margin:0">${T.tries?`Jouée ${T.tries} fois · ${T.goals} but${T.goals>1?'s':''}`:'Utilisable 1 fois par mi-temps (bouton 📋 en match)'}</span><button class="btn go" data-act="tcsave">✅ Utiliser cette combi</button></div></div>`;
  tcBind()}
function tcPt(svg,e){const r=svg.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width*100,0,100),clamp((e.clientY-r.top)/r.height*100,0,100)]}
function tcBind(){const svg=$('#tcsvg');if(!svg)return;const T=tcS(),pl=T.plays[TCE.i];
  svg.addEventListener('pointerdown',e=>{const g=e.target.closest('.tctok');if(!g)return;e.preventDefault();const i=+g.dataset.ti;
    if(TCE.mode==='pass'){const k=pl.pass.indexOf(i);if(k>=0)pl.pass=pl.pass.slice(0,k);else if(pl.pass.length<4)pl.pass.push(i);save();tcRender();return}
    TCE.drag=i;try{svg.setPointerCapture(e.pointerId)}catch(er){}});
  svg.addEventListener('pointermove',e=>{if(TCE.drag==null)return;const pv=$('#tcprev'),a=tcScr(...tcStart(TCE.drag)),b=tcPt(svg,e);pv.setAttribute('x1',a[0]);pv.setAttribute('y1',a[1]);pv.setAttribute('x2',b[0]);pv.setAttribute('y2',b[1]);pv.setAttribute('visibility','visible')});
  svg.addEventListener('pointerup',e=>{if(TCE.drag==null)return;const i=TCE.drag;TCE.drag=null;const b=tcPt(svg,e),d=tcFromScr(...b),st=tcStart(i);
    if(Math.hypot(d[0]-st[0],d[1]-st[1])<4)delete pl.runs[i];else pl.runs[i]=[Math.round(d[0]*10)/10,Math.round(d[1]*10)/10];save();tcRender()})}
function tcAct(a,v){const T=tcS(),pl=T.plays[TCE.i];
  if(a==='play'){TCE.i=+v;return tcRender()}if(a==='new'){if(T.plays.length<3){T.plays.push({ic:TC_IC[T.plays.length],runs:{},pass:[]});TCE.i=T.plays.length-1}return tcRender()}
  if(a==='mode'){TCE.mode=v;return tcRender()}if(a==='clear'){pl.runs={};pl.pass=[];save();return tcRender()}
  if(a==='save'){if(pl.pass.length<2){toast('Choisis au moins 2 joueurs dans « Ordre des passes »');TCE.mode='pass';return tcRender()}T.cur=TCE.i;S.combi=pl.pass.slice();save();closeModal();toast(`📋 Combi ${TCE.i+1} prête ! Lance-la avec le bouton 📋 en match.`)}}
/* ---------- en match : la combinaison est jouée en vrai par le moteur ---------- */
const _useCombiT=useCombi;useCombi=function(){const M=ui.match;if(!M||M.done)return;const E=M.eng,T=tcS(),pl=T.plays[T.cur];
  if(!E||!M.engOn||!pl||!pl.pass||pl.pass.length<2)return _useCombiT();
  const half=M.min<HALF?1:2;if((M.combiUsed||{})[half]){toast('Combinaison déjà utilisée dans cette mi-temps');return}
  const own=E.ball.own;if(!own||own.s!=='u'){toast('📋 Il faut avoir la balle pour lancer la combinaison !');return}
  M.combiUsed={...(M.combiUsed||{}),[half]:1};let seq=pl.pass.slice();const ix=seq.indexOf(own.i);seq=ix>=0?seq.slice(ix):[own.i,...seq];if(seq.length<2)seq.push(pl.pass[pl.pass.length-1]);
  E.combo={pl,seq,k:0,t0:GPN(),until:GPN()+10000,holdT:GPN()+500};T.tries++;callout('📋 COMBINAISON DU COACH !','ok',true);try{say(M.min,`📋 La combinaison du coach est lancée !`,'hero')}catch(e){}};
function tcEnd(M,ok,msg){const E=M.eng;E.combo=null;if(!M.fast&&msg)callout(msg,ok?'ok':'bad',true)}
const _pilMoveT=pilMove;pilMove=function(M,i,p,me,t){const C=M.eng&&M.eng.combo;if(C&&GPN()<C.until){const r=C.pl.runs[i];if(r&&!(p.stun>0))return {x:clamp(r[0]*.55,.5,EW-.6),y:clamp(r[1]*.457,.5,EH-.5)}}return _pilMoveT(M,i,p,me,t)};
const _engDuelsT=engDuels;engDuels=function(M,dt){const E=M.eng,C=E.combo,own=E.ball.own;
  if(C&&own){try{const now=GPN();if(own.s!=='u'){tcEnd(M,false,'📋 Combinaison coupée…');}else if(now>C.until){tcEnd(M,false,'📋 Trop lent, la combinaison s’arrête')}
    else{const k2=C.seq.indexOf(own.i);if(k2>C.k){C.k=k2;C.holdT=now+380}E.dec=Math.max(E.dec,.6);
      if(own.i===C.seq[C.k]&&now>=C.holdT){const c=E.u[own.i];
        if(C.k<C.seq.length-1){const ri=C.seq[C.k+1],r=E.u[ri],d=C.pl.runs[ri],near=!d||Math.hypot(r.x-d[0]*.55,r.y-d[1]*.457)<2.8;if(near||now-C.holdT>1300){C.k++;C.holdT=now+600;engPass(M,ri);return}}
        else{const inC=Math.hypot(EW-c.x,EGY-c.y)<=12.3;if(inC||now-C.holdT>2600){E.cwatch={us:M.us,until:now+3500};tcEnd(M,true,inC?'📋 ET LE TIR !':'📋 Tir de loin…');engShot(M,!inC);return}}}}}catch(e){E.combo=null}}
  return _engDuelsT(M,dt)};
function tcWatch(M){const E=M.eng,W=E&&E.cwatch;if(!W)return;if(M.us>W.us){E.cwatch=null;const T=tcS();T.goals++;S.coins=(S.coins||0)+10;callout('🎉 LA COMBINAISON A MARCHÉ ! +10 🪙','ok',true);if(T.goals>=5)unlock('tacticien')}else if(GPN()>W.until)E.cwatch=null}
const _tfDrawT=tfDraw;tfDraw=function(c,W,H,t,M){_tfDrawT(c,W,H,t,M);try{if(M&&!M.fast)tcWatch(M)}catch(e){}};
/* coup franc pour nous : on propose la combinaison */
const _gpFreeHitT=gpFreeHit;gpFreeHit=function(M,a,ai,d,dj,why){const r=_gpFreeHitT(M,a,ai,d,dj,why);try{if(a==='u'&&!M.fast&&M.eng&&M.engOn){const T=tcS(),pl=T.plays[T.cur],half=M.min<HALF?1:2;if(pl&&pl.pass.length>=2&&!(M.combiUsed||{})[half]&&!M.tcHint){M.tcHint=1;setTimeout(()=>callout('📋 Coup franc : lance ta combinaison !','pass',true),700)}}}catch(e){}return r};
/* bouton 📋 dans la manette (paysage) */
const _fsBuildT=fsBuild;fsBuild=function(){_fsBuildT();try{const top=$('#fsui .fstop');if(!top||top.querySelector('.fscombi'))return;const T=tcS();if(!T.plays.some(p=>p.pass&&p.pass.length>=2))return;
  const b=document.createElement('button');b.className='fsb fscombi';b.setAttribute('aria-label','Lancer la combinaison');b.textContent='📋';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();useCombi()});top.insertBefore(b,top.querySelector('.fssc'))}catch(e){}};
BADGES.push(['tacticien','📋','Tacticien','Marquer 5 buts avec les combinaisons du tableau du coach']);
{const ft=FEAT.find(f=>f.k==='tactic');if(ft){ft.n='Tableau du coach';ft.d='Dessine les courses et les passes : ton équipe les joue en vrai en match !'}}
