/* ======================= MA VRAIE CARTE DE JOUEUR (photo) + ÉCHAUFFEMENT POUR DE VRAI + HYMNE DU CLUB ======================= */
const _turfColI=turfCol;turfCol=function(){return ui.match&&ui.match.indoor?'#B98A55':_turfColI()};
/* ---------- son (petit synthé partagé : bips de l'échauffement, hymne) ---------- */
const AUD={ctx:null};
function audCtx(){if(SND.level&&SND.level()===0)return null;try{if(!AUD.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;AUD.ctx=new AC()}if(AUD.ctx.state==='suspended')AUD.ctx.resume();return AUD.ctx}catch(e){return null}}
function audNote(f,t,dur,inst,vol){const c=AUD.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain();vol=(vol||.22)*(SND.level&&SND.level()===1?.5:1);
  o.type={trompette:'sawtooth',orgue:'square',flute:'triangle',xylo:'sine'}[inst]||'sine';o.frequency.setValueAtTime(f,t);let out=g;
  if(inst==='trompette'){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1700;o.connect(lp);lp.connect(g)}else o.connect(g);
  const dec=inst==='xylo'?Math.min(dur,.35):dur;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*(inst==='orgue'?.45:1),t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dec);
  out.connect(c.destination);o.start(t);o.stop(t+dec+.05)}
function beep(f,d){const c=audCtx();if(c)audNote(f||880,c.currentTime,d||.15,'xylo',.3)}

/* ---------- ma vraie carte de joueur ---------- */
const RC={img:null,zoom:1.2,ox:0,oy:0,name:''};
function openRealCard(){const H=S.heroMode&&heroP(),m=$('#modal');m.hidden=false;RC.name=RC.name||(H?first(H):'');
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Ma vraie carte"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>📸 Ma vraie carte de joueur</h2>
   <p>Prends une photo de toi (ou choisis-en une) : le jeu en fait une <b>carte officielle</b> avec les stats de ${H?'ton joueur ⭐ '+esc(first(H)):'ton meilleur joueur'}.</p>
   <p class="hint">🔒 La photo reste sur ce téléphone : elle n’est envoyée nulle part. Demande à un parent avant de la partager.</p>
   <label class="btn go rcpick">📷 Prendre / choisir une photo<input type="file" accept="image/*" id="rcin" hidden></label>
   <div id="rcedit" ${RC.img?'':'hidden'}><canvas id="rccv" width="600" height="860"></canvas>
    <label class="rcrow">🔍 Zoom <input type="range" id="rczoom" min="1" max="3" step=".05" value="${RC.zoom}"></label><p class="hint" style="margin:0">Glisse la photo avec le doigt pour la centrer.</p>
    <label class="rcrow">Nom sur la carte <input id="rcname" maxlength="14" value="${esc(RC.name)}"></label>
    <div class="row" style="justify-content:center;gap:8px;margin-top:6px"><button class="btn go" data-act="rcsave">💾 Garder ma carte</button></div></div></div>`;
  $('#rcin').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{RC.img=im;RC.ox=RC.oy=0;RC.zoom=1.2;$('#rcedit').hidden=false;rcDraw()};im.src=URL.createObjectURL(f)});
  if(RC.img)rcDraw();const cv=$('#rccv');let drag=null;
  cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,RC.ox,RC.oy];try{cv.setPointerCapture(e.pointerId)}catch(er){}});cv.addEventListener('pointermove',e=>{if(!drag)return;const k=600/cv.getBoundingClientRect().width;RC.ox=drag[2]+(e.clientX-drag[0])*k;RC.oy=drag[3]+(e.clientY-drag[1])*k;rcDraw()});cv.addEventListener('pointerup',()=>drag=null);
  $('#rczoom').addEventListener('input',e=>{RC.zoom=+e.target.value;rcDraw()});$('#rcname').addEventListener('input',e=>{RC.name=e.target.value;rcDraw()})}
function rcDraw(){const cv=$('#rccv');if(!cv||!RC.img)return;const c=cv.getContext('2d'),H=(S.heroMode&&heroP())||[...S.players].sort((a,b)=>b.att+b.def-a.att-a.def)[0],col=S.teams[0].color;
  const ovr=Math.round((H.att+H.def+H.vit+H.tech)/4),gold=ovr>=70,fr=gold?['#FFE08A','#C99A2E','#7a5a12']:['#E6EEF7','#9FB3C8','#4a5d73'];
  const g=c.createLinearGradient(0,0,600,860);g.addColorStop(0,fr[0]);g.addColorStop(.5,fr[1]);g.addColorStop(1,fr[2]);c.fillStyle=g;c.beginPath();c.roundRect(0,0,600,860,40);c.fill();
  c.fillStyle=col;c.beginPath();c.roundRect(24,24,552,812,30);c.fill();
  c.save();c.beginPath();c.roundRect(44,120,512,470,24);c.clip();c.fillStyle='#222';c.fillRect(44,120,512,470);const im=RC.img,k=Math.max(512/im.width,470/im.height)*RC.zoom,w=im.width*k,h=im.height*k;c.drawImage(im,44+(512-w)/2+RC.ox,120+(470-h)/2+RC.oy,w,h);
  const sh=c.createLinearGradient(0,470,0,590);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=sh;c.fillRect(44,470,512,120);c.restore();
  c.strokeStyle=fr[0];c.lineWidth=6;c.beginPath();c.roundRect(44,120,512,470,24);c.stroke();
  c.fillStyle='#fff';c.textAlign='left';c.font='900 76px "Baloo 2",Arial,sans-serif';c.fillText(ovr,52,100);c.font='800 28px Arial,sans-serif';c.fillText((H.pos||'').toUpperCase(),160,94);
  c.textAlign='right';c.font='900 30px "Baloo 2",Arial,sans-serif';c.fillText(S.teams[0].name.toUpperCase(),552,94,330);
  c.textAlign='center';c.font='900 62px "Baloo 2",Arial,sans-serif';c.fillStyle='#fff';c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=6;const nm=(RC.name||first(H)).toUpperCase();c.strokeText(nm,300,575,480);c.fillText(nm,300,575,480);
  [['ATT',H.att],['DÉF',H.def],['VIT',H.vit],['TEC',H.tech]].forEach(([l,v],i)=>{const x=105+i*130;c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(x-55,620,110,120,18);c.fill();c.fillStyle='#fff';c.font='900 52px "Baloo 2",Arial,sans-serif';c.fillText(Math.round(v),x,690);c.font='800 24px Arial,sans-serif';c.fillText(l,x,725)});
  c.font='700 24px Arial,sans-serif';c.fillStyle='rgba(255,255,255,.9)';c.fillText(`🏑 n°${H.num} · ${SLOTS[SLOT].cat} · saison ${S.season||1}`,300,790);c.font='700 18px Arial,sans-serif';c.fillText('HOCKEY MANAGER JUNIOR',300,820)}
async function rcSave(){const cv=$('#rccv');if(!cv||!RC.img){toast('Choisis d’abord une photo 📷');return}const b=await albBlob(cv,.88);if(!b)return;await albAdd({kind:'photo',cap:`📸 Ma vraie carte : ${(RC.name||'').trim()||'mon joueur'}`,img:b});
  unlock('vraiecarte');save();toast('📸 Carte enregistrée dans ton album photo !');const u=URL.createObjectURL(b);const m=$('#modal');
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Ma carte"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>📸 Ta carte officielle !</h2><img class="albbig" src="${u}" alt="Ma vraie carte de joueur">
   <div class="row" style="justify-content:center;gap:8px;margin-top:8px"><button class="btn" data-act="albopen">📸 Voir l’album</button><button class="btn" data-act="rcopen">✏️ En refaire une</button></div><p class="hint" style="text-align:center">Appui long sur l’image pour l’enregistrer.</p></div>`}

/* ---------- échauffement pour de vrai ---------- */
const WU=[['Sauts écartés','Saute en ouvrant les bras et les jambes, puis referme !','jack'],['Montées de genoux','Cours sur place en montant les genoux bien haut.','knee'],['Pas chassés avec la crosse','Déplace-toi de côté, crosse tenue devant toi, sans croiser les pieds.','shuffle'],
  ['Fentes avant','Un grand pas en avant, plie les genoux doucement, puis reviens. Change de jambe !','lunge'],['Moulinets de bras','Fais de grands cercles avec les bras, vers l’avant puis vers l’arrière.','arms'],['Étirements','Tends les bras vers le ciel, puis descends doucement vers tes pieds.','stretch']];
let WUS=null;
function wuS(){if(!S.warm||typeof S.warm!=='object')S.warm={d:null,used:true,n:0};return S.warm}
function openWarmup(){WUS=null;const W=wuS(),m=$('#modal'),done=W.d===today();m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Échauffement"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>🏃 Échauffement pour de vrai</h2>
   <p>Avant ton vrai match (ou ton entraînement), fais cette petite routine <b>pour de vrai</b>, debout, avec de la place autour de toi. ${WU.length} exercices de ${isU8()?20:30} secondes.</p>
   <p>🎁 Bonus : ton équipe est <b>échauffée</b> pour ton prochain match dans le jeu (<b>+5 %</b> pendant tout le match).</p>
   ${done?`<p class="tcwarn">✅ Déjà fait aujourd’hui${W.used?'':' : le bonus t’attend pour ton prochain match'} !</p>`:''}
   <ol class="wulist">${WU.map(w=>`<li><b>${w[0]}</b> — ${w[1]}</li>`).join('')}</ol>
   <button class="btn go" data-act="wugo" style="width:100%">▶️ C’est parti !</button><p class="hint">Fais-le avec un adulte à côté si tu es petit, et bois un peu d’eau après. Si quelque chose fait mal, on arrête.</p></div>`}
function wuStart(){const dur=isU8()?20:30;WUS={i:-1,t:3.5,dur,pause:false,last:performance.now()};const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Échauffement"><button class="mx" data-act="wuopen" aria-label="Fermer">✕</button><div class="refhd"><b id="wut">Prêt ?</b><span class="refsc" id="wun"></span></div>
   <canvas id="wucv" width="320" height="300"></canvas><p id="wuh" class="wuh"></p><div class="row" style="justify-content:center;gap:8px"><button class="btn" data-act="wupause" id="wup">⏸ Pause</button><button class="btn" data-act="wuskip">⏭ Suivant</button></div></div>`;
  const tok=WUS.tok={};const lp=ts=>{if(!WUS||WUS.tok!==tok)return;const cv=$('#wucv');if(!cv){WUS=null;return}wuStep(ts);if(!WUS)return;wuDraw(cv,ts);requestAnimationFrame(lp)};beep(660);requestAnimationFrame(lp)}
function wuStep(ts){const dt=Math.min(.05,(ts-WUS.last)/1000);WUS.last=ts;if(WUS.pause)return;const prev=Math.ceil(WUS.t);WUS.t-=dt;if(Math.ceil(WUS.t)!==prev&&WUS.t<3.2&&WUS.t>0)beep(520,.08);if(WUS.t<=0)wuNext()}
function wuNext(){WUS.i++;if(WUS.i>=WU.length)return wuEnd();WUS.t=WUS.dur;beep(880,.25);const w=WU[WUS.i];$('#wut').textContent=w[0];$('#wun').textContent=`${WUS.i+1}/${WU.length}`;$('#wuh').textContent=w[1]}
function wuEnd(){const W=wuS();const first=W.d!==today();W.d=today();W.used=false;if(first)W.n=(W.n||0)+1;if(W.n>=5)unlock('echauffe');save();WUS=null;beep(1046,.4);try{confettiBurst()}catch(e){}
  const m=$('#modal');m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Échauffement terminé"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>🔥 Tu es échauffé !</h2><p>Bravo ! Ton corps est prêt pour jouer. Dans le jeu, ton équipe aura <b>+5 %</b> à son prochain match.</p><p>Échauffements faits : <b>${W.n}</b> jour${W.n>1?'s':''}.</p><button class="btn go" data-act="closeinfo" style="width:100%">Super !</button></div>`}
function wuDraw(cv,ts){const c=cv.getContext('2d'),W=cv.width,H=cv.height,t=ts/1000;c.clearRect(0,0,W,H);c.fillStyle='#EAF4FF';c.fillRect(0,0,W,H);c.fillStyle='#cfe3c4';c.fillRect(0,H*.82,W,H*.18);
  if(WUS.i<0){c.fillStyle='#1D3557';c.font='900 120px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(Math.max(1,Math.ceil(WUS.t-.5)),W/2,H/2);return}
  const k=WU[WUS.i][2],s=Math.sin(t*Math.PI*(k==='stretch'?.5:k==='lunge'?.8:2.2)),col=S.teams[0].color;let x=W/2,y=H*.82,la=-160,ra=160,ll=-8,rl=8,lk=0,rk=0,bend=0,stick=false,dy=0;
  if(k==='jack'){const o=(s+1)/2;la=-20-140*o;ra=20+140*o;ll=-5-20*o;rl=5+20*o;dy=-Math.abs(s)*12}
  else if(k==='knee'){la=-30+40*s;ra=30+40*s;if(s>0){lk=1}else{rk=1}dy=-Math.abs(s)*5}
  else if(k==='shuffle'){x+=s*70;la=-60;ra=60;stick=true;ll=-12-8*Math.abs(s);rl=12+8*Math.abs(s)}
  else if(k==='lunge'){const o=(s+1)/2;ll=-25*o;rl=30*o;bend=o;la=-15;ra=15}
  else if(k==='arms'){la=t*360%360-180;ra=-la}
  else if(k==='stretch'){const o=(s+1)/2;la=-175+o*40;ra=175-o*40;bend=-o*1.4}
  const u=H*.07,hip=[x,y-4.2*u+dy+bend*u*1.2],sh=[x+(k==='stretch'?Math.max(0,-bend)*u*2:0),hip[1]-3.2*u+(k==='stretch'?Math.max(0,-bend)*u*2.2:0)],r=Math.PI/180;
  c.lineCap='round';c.lineJoin='round';c.strokeStyle='#1D3557';c.lineWidth=u*.55;
  const leg=(a,knee)=>{const kx=hip[0]+Math.sin(a*r)*2.1*u+(knee?u*1.6:0),ky=hip[1]+(knee?1.1*u:2.1*u),fx=hip[0]+Math.sin(a*r)*4.2*u+(knee?u*.6:0),fy=knee?hip[1]+3*u:y+dy*0;c.beginPath();c.moveTo(...hip);c.lineTo(kx,ky);c.lineTo(fx,Math.min(y,fy));c.stroke()};
  leg(ll,lk);leg(rl,rk);c.strokeStyle=col;c.lineWidth=u*1.3;c.beginPath();c.moveTo(...hip);c.lineTo(...sh);c.stroke();c.strokeStyle='#E8A87C';c.lineWidth=u*.45;
  const arm=a=>{const ex=sh[0]+Math.sin(a*r)*3*u,ey=sh[1]+Math.cos(a*r)*3*u;c.beginPath();c.moveTo(...sh);c.lineTo(ex,ey);c.stroke();return [ex,ey]};const L=arm(la),Rr=arm(ra);
  if(stick){c.strokeStyle='#6b4423';c.lineWidth=u*.35;c.beginPath();c.moveTo(L[0],L[1]);c.lineTo(Rr[0]+u*2.5,y-u*.3);c.lineTo(Rr[0]+u*3.4,y-u*.6);c.stroke()}
  c.fillStyle='#E8A87C';c.beginPath();c.arc(sh[0],sh[1]-1.3*u,1.1*u,0,7);c.fill();
  const p=1-WUS.t/WUS.dur;c.strokeStyle='#ddd';c.lineWidth=10;c.beginPath();c.arc(W-40,40,26,0,7);c.stroke();c.strokeStyle='#22C27A';c.beginPath();c.arc(W-40,40,26,-Math.PI/2,-Math.PI/2+p*Math.PI*2);c.stroke();
  c.fillStyle='#1D3557';c.font='900 20px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(Math.ceil(WUS.t),W-40,41)}
/* bonus en match */
const _startMatchWU=startMatch;startMatch=function(){const r=_startMatchWU.apply(this,arguments);try{const M=ui.match,W=S.warm;if(M&&!M.warmB&&W&&!W.used&&W.d&&(Date.now()-new Date(W.d).getTime())<2.5*864e5){M.warmB=true;W.used=true;save();if(!M.fast)setTimeout(()=>toast('🔥 Équipe échauffée : +5 % pendant ce match !'),1800)}
  if(M&&!M.fast&&!M._anth&&S.anthem&&S.anthem.g&&S.anthem.g.length&&S.anthemOn!==false&&!navigator.webdriver){M._anth=1;setTimeout(()=>{if(ui.match===M){anthPlay(S.anthem);toast(`🎵 L’hymne de ${S.teams[0].name} retentit !`)}},900)}}catch(e){}return r};
const _eStatWU=eStat;eStat=function(M,s,i){const st=_eStatWU(M,s,i);if(M.warmB&&s==='u'&&st&&!st._w){st._w=1;['att','def','vit','tech'].forEach(k=>{if(st[k])st[k]*=1.05})}return st};

/* ---------- hymne du club ---------- */
const AN_ROWS=[['Mi',659.3],['Ré',587.3],['Do',523.3],['La',440],['Sol',392],['Mi',329.6],['Ré',293.7],['Do',261.6]];
const AN_INST=[['trompette','🎺 Trompette'],['xylo','🎵 Xylophone'],['orgue','🎹 Orgue'],['flute','🪈 Flûte']];
const AN_PRE={fanfare:{g:[[0,7],[2,5],[4,4],[6,2],[7,2],[8,4],[10,2],[12,0],[14,0],[15,0]],inst:'trompette',bpm:120},marche:{g:[[0,7],[1,7],[2,4],[4,5],[5,4],[6,5],[8,2],[10,3],[11,4],[12,7],[14,7]],inst:'orgue',bpm:104},joyeux:{g:[[0,4],[1,3],[2,2],[4,2],[5,3],[6,4],[8,4],[9,5],[10,4],[11,3],[12,2],[14,0]],inst:'xylo',bpm:140}};
let ANE=null;
function openAnthem(){const A=S.anthem&&S.anthem.g?JSON.parse(JSON.stringify(S.anthem)):JSON.parse(JSON.stringify(AN_PRE.fanfare));ANE={A,play:null};anRender()}
function anRender(){const A=ANE.A,m=$('#modal'),on=new Set(A.g.map(([x,y])=>x+'-'+y));m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Hymne du club"><button class="mx" data-act="anclose" aria-label="Fermer">✕</button><h2>🎵 L’hymne de ${esc(S.teams[0].name)}</h2>
   <p class="hint" style="margin:0 0 6px">Touche les cases pour poser des notes (de gauche à droite = le temps, en haut = aigu). Ton hymne sera joué à l’entrée des joueurs !</p>
   <div class="angrid" id="angrid">${AN_ROWS.map((r,y)=>`<span class="anlab">${r[0]}</span>`+Array.from({length:16},(_,x)=>`<i class="anc${on.has(x+'-'+y)?' on':''}${x%4===0?' bar':''}" data-x="${x}" data-y="${y}"></i>`).join('')).join('')}</div>
   <div class="seg sm" style="margin:6px 0">${AN_INST.map(([k,l])=>`<button data-act="aninst" data-v="${k}" aria-pressed="${A.inst===k}">${l}</button>`).join('')}</div>
   <label class="rcrow">🥁 Tempo <input type="range" id="anbpm" min="70" max="170" step="5" value="${A.bpm}"><b id="anbv">${A.bpm}</b></label>
   <div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap"><button class="btn go" data-act="anplay">▶️ Écouter</button><button class="btn" data-act="anclear">🧽 Effacer</button>${Object.keys(AN_PRE).map(k=>`<button class="btn sm" data-act="anpre" data-v="${k}">✨ ${({fanfare:'Fanfare',marche:'Marche',joyeux:'Joyeux'})[k]}</button>`).join('')}</div>
   <div class="row" style="justify-content:space-between;align-items:center;margin-top:8px"><label class="rcrow" style="margin:0"><input type="checkbox" id="anon" ${S.anthemOn!==false?'checked':''}> Jouer à l’entrée des joueurs</label><button class="btn go" data-act="ansave">💾 Garder mon hymne</button></div></div>`;
  $('#angrid').addEventListener('pointerdown',e=>{const c=e.target.closest('.anc');if(!c)return;e.preventDefault();const x=+c.dataset.x,y=+c.dataset.y,i=A.g.findIndex(([a,b])=>a===x&&b===y);if(i>=0)A.g.splice(i,1);else{A.g.push([x,y]);const ctx=audCtx();if(ctx)audNote(AN_ROWS[y][1],ctx.currentTime,.3,A.inst)}c.classList.toggle('on')});
  $('#anbpm').addEventListener('input',e=>{A.bpm=+e.target.value;$('#anbv').textContent=A.bpm});$('#anon').addEventListener('change',e=>{S.anthemOn=e.target.checked;save()})}
function anthPlay(A,hl){const c=audCtx();if(!c||!A||!A.g)return 0;const st=60/(A.bpm||120)/2,t0=c.currentTime+.08;A.g.forEach(([x,y])=>audNote(AN_ROWS[y][1],t0+x*st,st*1.6,A.inst));
  if(hl){let x=0;clearInterval(ANE&&ANE.play);const iv=setInterval(()=>{document.querySelectorAll('.anc.now').forEach(e=>e.classList.remove('now'));if(x>=16||!$('#angrid')){clearInterval(iv);return}document.querySelectorAll(`.anc[data-x="${x}"]`).forEach(e=>e.classList.add('now'));x++},st*1000);if(ANE)ANE.play=iv}return st*16}
function anAct(a,v){if(!ANE)return;const A=ANE.A;if(a==='play')return anthPlay(A,true);if(a==='clear'){A.g=[];return anRender()}if(a==='pre'){ANE.A=JSON.parse(JSON.stringify(AN_PRE[v]));return anRender()}if(a==='inst'){A.inst=v;return anRender()}
  if(a==='save'){if(!A.g.length){toast('Pose au moins une note 🎵');return}S.anthem=JSON.parse(JSON.stringify(A));unlock('compositeur');save();toast('🎵 Hymne enregistré ! Il sera joué à l’entrée des joueurs.');closeModal()}
  if(a==='close'){clearInterval(ANE.play);ANE=null;closeModal()}}
FEAT.push({k:'vraiecarte',h:'joueur',ic:'📸',n:'Ma vraie carte',d:'Ta photo sur une carte officielle avec les stats de ton joueur.',at:0,act:'rcopen'},
  {k:'echauffement',h:'train',ic:'🏃',n:'Échauffement pour de vrai',d:'Une routine à faire debout avant ton vrai match : bonus dans le jeu !',at:0,act:'wuopen',badge:()=>{const W=wuS();return W.d===today()?'✅ fait':'+5 %'}},
  {k:'hymne',h:'club',ic:'🎵',n:'Hymne du club',d:'Compose l’hymne joué à l’entrée des joueurs.',at:0,act:'anopen',badge:()=>S.anthem?'🎵':'à composer'});
BADGES.push(['vraiecarte','📸','Vraie carte','Créer sa vraie carte de joueur avec sa photo'],['echauffe','🔥','Toujours échauffé','Faire l’échauffement pour de vrai 5 jours'],['compositeur','🎼','Compositeur','Composer l’hymne du club']);
