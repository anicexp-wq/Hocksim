/* ======================= ALBUM PHOTO DE LA SAISON (photos des buts + souvenirs, poster) ======================= */
const ALB={db:null,pend:null,m:null,sc:0,urls:[],filt:'all',season:null};
function albDB(){if(ALB.db)return Promise.resolve(ALB.db);return new Promise((res,rej)=>{if(!window.indexedDB)return rej('no idb');const r=indexedDB.open('hmj-album',1);
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('ph')){const st=d.createObjectStore('ph',{keyPath:'id',autoIncrement:true});st.createIndex('slot','slot')}};r.onsuccess=()=>{ALB.db=r.result;res(ALB.db)};r.onerror=()=>rej(r.error)})}
function albAll(){return albDB().then(d=>new Promise(res=>{const out=[];try{const q=d.transaction('ph').objectStore('ph').index('slot').openCursor(IDBKeyRange.only((TEST?'test-':'')+SLOT));q.onsuccess=()=>{const c=q.result;if(c){out.push(c.value);c.continue()}else res(out)};q.onerror=()=>res(out)}catch(e){res(out)}})).catch(()=>[])}
function albTx(fn){return albDB().then(d=>new Promise(res=>{try{const tx=d.transaction('ph','readwrite');fn(tx.objectStore('ph'));tx.oncomplete=()=>res(true);tx.onerror=()=>res(false)}catch(e){res(false)}})).catch(()=>false)}
async function albAdd(o){o.slot=(TEST?'test-':'')+SLOT;o.season=S.season||1;o.ts=Date.now();const ok=await albTx(st=>st.add(o));
  const all=await albAll();if(all.length>90){const old=all.filter(x=>!x.fav).sort((a,b)=>a.ts-b.ts).slice(0,all.length-90);await albTx(st=>old.forEach(x=>st.delete(x.id)))}return ok}
function albBlob(cv,q){return new Promise(res=>{try{cv.toBlob(b=>res(b),'image/jpeg',q||.82)}catch(e){res(null)}})}
/* photo d'un but : on assemble l'image 3D + le calque 2D, dans la même image que celle qui vient d'être dessinée */
function albSnap(c2d){const W=c2d.canvas.width,H=c2d.canvas.height,k=Math.min(1,900/Math.max(W,H)),cv=document.createElement('canvas');cv.width=Math.round(W*k);cv.height=Math.round(H*k);const x=cv.getContext('2d');
  try{const gl=G3&&G3.r&&G3.r.domElement;if(gl&&gl.width&&gl.isConnected&&gl.style.display!=='none'&&gl.style.visibility!=='hidden')x.drawImage(gl,0,0,cv.width,cv.height)}catch(e){}x.drawImage(c2d.canvas,0,0,cv.width,cv.height);return cv}
function albGoalDraw(c,W,H,t,M){if(!M||M.fast||S.albumOff)return;if(ALB.m!==M){ALB.m=M;ALB.sc=M.us;ALB.pend=null}
  if(M.us>ALB.sc){const id=(M.scorers||[])[M.scorers.length-1],p=id!=null&&byId(id),hero=S.heroMode&&id===S.hero;
    ALB.pend={at:performance.now()+380,cap:`${p?'But de '+first(p):'But'} contre ${M.opp.name} · ${M.us}-${M.them}, ${Math.round(M.min||0)}e`,hero}}ALB.sc=M.us;
  if(ALB.pend&&performance.now()>=ALB.pend.at){const P0=ALB.pend;ALB.pend=null;const cv=albSnap(c);albBlob(cv).then(b=>{if(b)albAdd({kind:'goal',hero:!!P0.hero,cap:P0.cap,img:b})})}}
const _tfDrawA=tfDraw;tfDraw=function(c,W,H,t,M){_tfDrawA(c,W,H,t,M);try{albGoalDraw(c,W,H,t,M)}catch(e){}};
/* souvenirs dessinés : trophées, diplômes, objets uniques, fin de saison */
function albCard(ic,title,sub,kind){try{const cv=document.createElement('canvas');cv.width=720;cv.height=540;const c=cv.getContext('2d'),col=S.teams[0].color;
  const g=c.createLinearGradient(0,0,720,540);g.addColorStop(0,col);g.addColorStop(1,shade(col,.45));c.fillStyle=g;c.fillRect(0,0,720,540);
  c.globalAlpha=.12;c.fillStyle='#fff';for(let i=0;i<14;i++){c.beginPath();c.arc(Math.random()*720,Math.random()*540,20+Math.random()*60,0,7);c.fill()}c.globalAlpha=1;
  c.strokeStyle='#FFD23F';c.lineWidth=10;c.strokeRect(18,18,684,504);c.textAlign='center';c.textBaseline='middle';c.font='150px sans-serif';c.fillText(ic,360,190);
  c.fillStyle='#fff';c.font='900 44px "Baloo 2",Arial,sans-serif';c.fillText(title,360,330,640);c.font='700 28px "Baloo 2",Arial,sans-serif';c.fillText(sub,360,385,640);
  c.font='700 22px Arial,sans-serif';c.globalAlpha=.85;c.fillText(`${S.teams[0].name} · saison ${S.season||1}`,360,470,640);
  albBlob(cv,.88).then(b=>{if(b)albAdd({kind:kind||'card',cap:`${ic} ${title} — ${sub}`,img:b})})}catch(e){}}
const _uqGiveA=uqGive;uqGive=function(id){const had=S.uniq&&S.uniq.own&&S.uniq.own[id];const r=_uqGiveA(id);try{if(!had){const u=UQ.find(x=>x[0]===id);if(u)albCard(u[2],u[3].replace(/[«»]/g,'').trim(),'Objet unique gagné','card')}}catch(e){}return r};
function albSeasonEnd(){try{const P=(S.palmares||[]).slice(-1)[0];if(!P)return;albCard(P.rank===1?'🏆':P.rank<=3?'🥉':'📅',P.rank===1?'Champions !':`${P.rank}e place`,`${LEAGUE[P.div??2]||''} · saison ${P.season}`,'card')}catch(e){}}
/* ---------- page album ---------- */
async function openAlbum(sea){const m=$('#modal');m.hidden=false;if(sea!==undefined)ALB.season=sea;ALB.urls.forEach(u=>URL.revokeObjectURL(u));ALB.urls=[];
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Album photo"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>📸 Album photo</h2><p class="hint">Chargement…</p></div>`;
  const all=(await albAll()).sort((a,b)=>b.ts-a.ts);const seasons=[...new Set(all.map(x=>x.season))].sort((a,b)=>b-a);if(ALB.season==null||!seasons.includes(ALB.season))ALB.season=seasons[0]||S.season||1;
  const list=all.filter(x=>x.season===ALB.season&&(ALB.filt==='all'||(ALB.filt==='fav'?x.fav:ALB.filt==='goal'?x.kind==='goal':x.kind!=='goal')));
  const th=list.map(x=>{const u=URL.createObjectURL(x.img);ALB.urls.push(u);return `<button class="albt${x.fav?' fav':''}" data-act="albview" data-v="${x.id}"><img src="${u}" alt="${esc(x.cap)}" loading="lazy"><span>${x.kind==='goal'?(x.hero?'⭐':'⚽'):'🏅'}</span></button>`}).join('');
  if(!$('#modal')||m.hidden)return;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Album photo"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>📸 Album photo</h2>
   <p class="hint" style="margin:0 0 6px">Le jeu prend une photo à chaque but de ton équipe (en match en direct), et garde un souvenir de tes trophées, diplômes et objets uniques.</p>
   ${seasons.length>1?`<div class="seg sm">${seasons.map(s=>`<button data-act="albsea" data-v="${s}" aria-pressed="${s===ALB.season}">Saison ${s}</button>`).join('')}</div>`:''}
   <div class="seg sm" style="margin:6px 0">${[['all','Tout'],['goal','⚽ Buts'],['card','🏅 Souvenirs'],['fav','⭐ Favoris']].map(([k,l])=>`<button data-act="albfilt" data-v="${k}" aria-pressed="${ALB.filt===k}">${l}</button>`).join('')}</div>
   ${list.length?`<div class="albgrid">${th}</div>`:`<p class="hint" style="text-align:center;padding:20px 0">📷 Pas encore de photo ici.<br>Marque un but en match en direct, elle arrivera toute seule !</p>`}
   <div class="row" style="justify-content:center;gap:8px;margin-top:8px"><button class="btn go" data-act="albposter">🖼️ Poster de la saison ${ALB.season}</button></div></div>`}
async function albView(id){id=+id;const all=await albAll(),x=all.find(z=>z.id===id);if(!x)return openAlbum();const u=URL.createObjectURL(x.img);ALB.urls.push(u);const m=$('#modal');
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Photo"><button class="mx" data-act="albopen" aria-label="Retour">✕</button><img class="albbig" src="${u}" alt="${esc(x.cap)}"><p style="text-align:center"><b>${esc(x.cap)}</b><br><small>Saison ${x.season} · ${new Date(x.ts).toLocaleDateString('fr-BE')}</small></p>
   <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn" data-act="albfav" data-v="${x.id}">${x.fav?'⭐ Favori':'☆ Mettre en favori'}</button><button class="btn" data-act="albshare" data-v="${x.id}">📤 Partager</button><button class="btn" data-act="albdel" data-v="${x.id}">🗑️ Supprimer</button><button class="btn" data-act="albopen">⬅️ Album</button></div>
   <p class="hint" style="text-align:center">Astuce : appuie longtemps sur l’image pour l’enregistrer.</p></div>`}
async function albFav(id){id=+id;const all=await albAll(),x=all.find(z=>z.id===id);if(!x)return;x.fav=!x.fav;await albTx(st=>st.put(x));albView(id)}
async function albDelete(id){id=+id;await albTx(st=>st.delete(id));toast('🗑️ Photo supprimée');openAlbum()}
async function albShareBlob(b,name){try{const f=new File([b],name,{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Hockey Manager Junior'});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('📥 Image enregistrée (ou appui long sur l’image)')}catch(e){toast('Appuie longtemps sur l’image pour l’enregistrer')}}
async function albShare(id){id=+id;const all=await albAll(),x=all.find(z=>z.id===id);if(x)albShareBlob(x.img,`hockey-${x.season}-${x.id}.jpg`)}
function albLoadImg(b){return new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=URL.createObjectURL(b)})}
async function albPoster(){const sea=ALB.season||S.season||1,all=(await albAll()).filter(x=>x.season===sea),col=S.teams[0].color;
  const photos=all.filter(x=>x.kind==='goal').sort((a,b)=>(b.fav-a.fav)||(b.hero-a.hero)||(b.ts-a.ts)).slice(0,4),cards=all.filter(x=>x.kind!=='goal').sort((a,b)=>(b.fav-a.fav)||(b.ts-a.ts)).slice(0,4);
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const c=cv.getContext('2d');const g=c.createLinearGradient(0,0,0,1350);g.addColorStop(0,col);g.addColorStop(1,shade(col,.35));c.fillStyle=g;c.fillRect(0,0,1080,1350);
  c.textAlign='center';c.fillStyle='#fff';c.font='900 78px "Baloo 2",Arial,sans-serif';c.fillText(S.teams[0].name.toUpperCase(),540,120,1000);c.font='700 44px "Baloo 2",Arial,sans-serif';c.fillStyle='#FFD23F';c.fillText(`🏑 Saison ${sea} · ${SLOTS[SLOT].cat}`,540,185);
  const H=S.heroMode&&heroP();if(H){c.fillStyle='#fff';c.font='700 34px Arial,sans-serif';c.fillText(`⭐ ${first(H)}${typeof uqTitle==='function'?uqTitle():''}`,540,240,1000)}
  const box=[[60,290],[555,290],[60,640],[555,640]];const ims=await Promise.all(photos.map(p=>albLoadImg(p.img)));
  box.forEach(([x,y],i)=>{c.fillStyle='rgba(255,255,255,.15)';c.fillRect(x,y,465,320);const im=ims[i];if(im){const k=Math.max(465/im.width,320/im.height),w=im.width*k,h=im.height*k;c.save();c.beginPath();c.rect(x,y,465,320);c.clip();c.drawImage(im,x+(465-w)/2,y+(320-h)/2,w,h);c.restore();
    c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x,y+272,465,48);c.fillStyle='#fff';c.font='700 24px Arial,sans-serif';c.fillText(photos[i].cap,x+232,y+305,445)}else{c.fillStyle='rgba(255,255,255,.6)';c.font='70px sans-serif';c.fillText('📷',x+232,y+185)}
    c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(x,y,465,320)});
  c.fillStyle='#fff';c.font='900 40px "Baloo 2",Arial,sans-serif';c.fillText('🏅 Les souvenirs',540,1030);c.font='600 30px Arial,sans-serif';
  (cards.length?cards.map(x=>x.cap):['Encore plein de souvenirs à créer !']).forEach((t,i)=>c.fillText(t,540,1085+i*48,1000));
  c.font='600 24px Arial,sans-serif';c.globalAlpha=.8;c.fillText(`${all.filter(x=>x.kind==='goal').length} buts en photo · Hockey Manager Junior`,540,1310);c.globalAlpha=1;
  const b=await albBlob(cv,.9);if(!b)return;const u=URL.createObjectURL(b);ALB.urls.push(u);ALB.poster=b;const m=$('#modal');
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Poster"><button class="mx" data-act="albopen" aria-label="Retour">✕</button><h2>🖼️ Poster de la saison ${sea}</h2><img class="albbig" src="${u}" alt="Poster de la saison">
   <div class="row" style="justify-content:center;gap:8px;margin-top:8px"><button class="btn go" data-act="albpshare">📤 Partager / enregistrer</button><button class="btn" data-act="albopen">⬅️ Album</button></div><p class="hint" style="text-align:center">Imprime-le pour ta chambre ! (ou appui long sur l’image)</p></div>`}
FEAT.push({k:'album',h:'club',ic:'📸',n:'Album photo',d:'Les photos de tes buts et tes plus beaux souvenirs, et ton poster de saison.',at:0,act:'albopen'});
const _cseA=checkSeasonEnd;checkSeasonEnd=function(...a){const n=(S.palmares||[]).length;const r=_cseA.apply(this,a);try{if((S.palmares||[]).length>n)albSeasonEnd()}catch(e){}return r};
