/* ======================= TOURNOI DES NATIONS DES ENFANTS : choisis ton pays, cérémonie, poules, demi, finale au grand stade ======================= */
const WN=[['be','Belgique','🇧🇪','#D7141A',7],['nl','Pays-Bas','🇳🇱','#FF6F00',8],['de','Allemagne','🇩🇪','#222222',6],['ar','Argentine','🇦🇷','#5DADE2',6],['au','Australie','🇦🇺','#F4B400',7],['in','Inde','🇮🇳','#1E5AA8',6],
  ['gb','Angleterre','🏴','#C2185B',5],['es','Espagne','🇪🇸','#B71C1C',5],['fr','France','🇫🇷','#283593',4],['nz','Nouvelle-Zélande','🇳🇿','#37474F',4],['za','Afrique du Sud','🇿🇦','#00875A',3],['jp','Japon','🇯🇵','#E91E63',3]];
const wnC=c=>WN.find(x=>x[0]===c);
function wnS(){const W=S.wn;return W&&W.season===S.season?W:null}
function wnCreate(code){const me=wnC(code),pool=shuffle(WN.filter(x=>x[0]!==code).slice()).slice(0,7),ids=pool.map(x=>specialTeam('wn_'+x[0],x[1],x[3],x[4]-2,{flag:x[2]}));
  ids.forEach((id,i)=>{const t=S.teams[id];t.name=pool[i][1];t.color=pool[i][3];t.flag=pool[i][2];lvlTeam(t,(pool[i][4]-5)*1.5)});
  const A=[0,...ids.slice(0,3)],B=ids.slice(3,7);S.wn={season:S.season,code,A,B,res:{},stage:'grp',k:0,next:ids[0],sched:ids.slice(0,3),semi:null,fin:null,out:false,won:false,cer:false};save();return S.wn}
const wnName=id=>id===0?`${wnC(S.wn.code)[2]} ${wnC(S.wn.code)[1]}`:`${S.teams[id].flag||''} ${S.teams[id].name}`;
function wnPlayed(W,a,b){return W.res[a+'-'+b]||W.res[b+'-'+a]}
function wnSim(W,a,b){if(wnPlayed(W,a,b))return;const ta=S.teams[a],tb=S.teams[b],pa=(ta.att+ta.mid)/((ta.att+ta.mid)+(tb.att+tb.mid));let ga=Math.round(R()*3*pa*1.6),gb=Math.round(R()*3*(1-pa)*1.6);if(ga===gb){if(R()<pa)ga++;else gb++}W.res[a+'-'+b]={a:ga,b:gb}}
function wnTable(W,G){const T={};G.forEach(id=>T[id]={id,p:0,pts:0,gf:0,ga:0});Object.entries(W.res).forEach(([k,r])=>{const [a,b]=k.split('-').map(Number);if(!T[a]||!T[b]||r.ko)return;T[a].p++;T[b].p++;T[a].gf+=r.a;T[a].ga+=r.b;T[b].gf+=r.b;T[b].ga+=r.a;
  const aw=r.w!=null?r.w===a:r.a>r.b,so=r.a===r.b;if(aw){T[a].pts+=so?2:3;T[b].pts+=so?1:0}else{T[b].pts+=so?2:3;T[a].pts+=so?1:0}});return Object.values(T).sort((x,y)=>y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf)}
function wnSimRound(W,k){const B=W.B,bp=[[[B[0],B[1]],[B[2],B[3]]],[[B[0],B[2]],[B[1],B[3]]],[[B[0],B[3]],[B[1],B[2]]]][k]||[];
  const others=W.A.slice(1).filter(id=>id!==W.sched[k]);if(others.length===2)wnSim(W,others[0],others[1]);bp.forEach(([a,b])=>wnSim(W,a,b))}
function wnEnd(M,win){ui.wnGo=false;ui.wnFinal=false;wnRestoreKit();const W=wnS();if(!W)return;const opp=W.next,r={a:M.us,b:M.them,w:win?0:opp};
  if(W.stage==='grp'){W.res['0-'+opp]=r;wnSimRound(W,W.k);W.k++;if(W.k<3){W.next=W.sched[W.k];toast(win?`🌍 Victoire contre ${wnName(opp)} !`:`🌍 Défaite contre ${wnName(opp)}…`)}
    else{const ta=wnTable(W,W.A),tb=wnTable(W,W.B),q=ta.slice(0,2).map(x=>x.id);if(!q.includes(0)){W.stage='done';W.out='grp';W.next=null;toast('🌍 Éliminé en poule… Bravo pour ce beau tournoi !');S.coins=(S.coins||0)+15}
      else{W.stage='semi';W.semi=ta[0].id===0?tb[1].id:tb[0].id;W.next=W.semi;W.other=[ta[0].id===0?ta[1].id:ta[0].id,ta[0].id===0?tb[0].id:tb[1].id];toast(`🌍 Qualifiés pour la demi-finale contre ${wnName(W.semi)} !`);S.coins=(S.coins||0)+30}}}
  else if(W.stage==='semi'){W.res['0-'+opp]={...r,ko:1};const [x,y]=W.other,tx=S.teams[x],ty=S.teams[y],ox=R()<(tx.att+tx.mid)/((tx.att+tx.mid)+(ty.att+ty.mid))?x:y;W.res[x+'-'+y]={a:ox===x?2:1,b:ox===x?1:2,ko:1};W.otherWin=ox;
    if(win){W.stage='final';W.fin=ox;W.next=ox;toast(`🌍 EN FINALE ! Ce sera contre ${wnName(ox)} au Grand Stade !`);S.coins=(S.coins||0)+30}else{W.stage='done';W.out='semi';W.next=null;toast('🌍 Éliminé en demi-finale… Quelle aventure !');S.coins=(S.coins||0)+30}}
  else if(W.stage==='final'){W.res['0-'+opp]={...r,ko:1};W.stage='done';W.next=null;W.won=!!win;W.out=win?null:'final';const C=wnC(W.code);S.wnHist=S.wnHist||[];S.wnHist.push({season:S.season,won:!!win,flag:C[2],name:C[1]});
    if(win){S.coins=(S.coins||0)+150;unlock('nations');try{albCard('🌍','Champions du Tournoi des Nations',`${C[2]} ${C[1]} · saison ${S.season}`,'card')}catch(e){}setTimeout(()=>wnCeremony('win'),900)}else{S.coins=(S.coins||0)+60;toast('🥈 Finalistes du Tournoi des Nations ! +60 🪙')}}
  save()}
/* maillot du pays pendant le match */
function wnWearKit(){const W=wnS();if(!W)return;const C=wnC(W.code),t=S.teams[0];if(!S.wnBak)S.wnBak={name:t.name,color:t.color};t.name=C[1];t.color=C[3]}
function wnRestoreKit(){if(S.wnBak){const t=S.teams[0];t.name=S.wnBak.name;t.color=S.wnBak.color;S.wnBak=null}}
function wnPlay(){const W=wnS();if(!W||W.next==null)return;ui.wnGo=true;ui.wnFinal=W.stage==='final';wnWearKit();save();closeModal();ui.tab='club';
  if(ui.wnFinal&&!navigator.webdriver)return wnCeremony('final',()=>startMatch());startMatch()}
const _startMatchW=startMatch;startMatch=function(){const r=_startMatchW.apply(this,arguments);try{if(ui.match&&ui.match.special==='wn'){ui.match.wnBig=!!ui.wnFinal;if(ui.wnFinal)setTimeout(()=>{try{cheer(2.5)}catch(e){}},1500)}else if(S.wnBak&&!ui.wnGo)wnRestoreKit()}catch(e){}return r};
/* si l'appli a été fermée pendant un match du tournoi, on remet le maillot du club */
const _renderW=render;render=function(){try{if(S&&S.wnBak&&!ui.match)wnRestoreKit()}catch(e){}try{if(S&&!ui._fcp){ui._fcp=1;fcPending()}}catch(e){}return _renderW.apply(this,arguments)};
/* ---------- cérémonies (ouverture, finale, remise de la coupe) ---------- */
function wnCeremony(kind,then){const W=wnS();if(!W)return then&&then();const m=$('#modal');m.hidden=false;const C=wnC(W.code),flags=[0,...W.A.slice(1),...W.B].map(id=>id===0?C[2]:S.teams[id].flag||'🏳️');
  const T={open:['🎆 Cérémonie d’ouverture','Le Tournoi des Nations des Enfants commence ! 8 pays, une seule coupe.'],final:['🏟️ Finale au Grand Stade',`${wnName(0)} contre ${wnName(W.next)}. 50 000 spectateurs, les projecteurs, le monde entier regarde !`],win:['🏆 Champions des Nations !',`${C[2]} ${C[1]} remporte le Tournoi des Nations ! Les joueurs soulèvent la coupe.`]}[kind];
  m.innerHTML=`<div class="box mid fit wncer" role="dialog" aria-modal="true" aria-label="Cérémonie"><canvas id="wncv"></canvas><div class="wnct"><h2>${T[0]}</h2><p>${esc(T[1])}</p><button class="btn go" data-act="wncont">${kind==='final'?'⚽ Entrer sur le terrain':'C’est parti !'}</button></div></div>`;
  ui.wnThen=then||null;try{SND.fanfare(true)}catch(e){}setTimeout(()=>{try{SND.roar&&SND.roar(1)}catch(e){}},700);if(kind==='win')try{confettiBurst()}catch(e){}
  const cv=$('#wncv'),c=cv.getContext('2d'),parts=[],t0=performance.now();let last=t0;
  const loop=now=>{if(!cv.isConnected)return;const r=cv.getBoundingClientRect(),W2=cv.width=Math.round(r.width),H2=cv.height=Math.round(r.height),dt=Math.min(.05,(now-last)/1000),t=(now-t0)/1000;last=now;
    const g=c.createLinearGradient(0,0,0,H2);g.addColorStop(0,'#071030');g.addColorStop(1,'#1b2f6b');c.fillStyle=g;c.fillRect(0,0,W2,H2);
    for(let i=0;i<40;i++){c.fillStyle=`rgba(255,255,255,${.3+.3*Math.sin(t*2+i)})`;c.fillRect((i*97)%W2,(i*53)%(H2*.5),2,2)}
    if(R()<dt*4){const x=W2*(.15+R()*.7),y=H2*(.1+R()*.3),col=`hsl(${R()*360|0},90%,65%)`;for(let i=0;i<36;i++){const a=i/36*Math.PI*2,s=60+R()*80;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1.4,col})}try{if(R()<.5)SND.toc(.4)}catch(e){}}
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dt;p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}c.globalAlpha=Math.min(1,p.l);c.fillStyle=p.col;c.fillRect(p.x,p.y,3,3)}c.globalAlpha=1;
    c.fillStyle='#2a3f2a';c.fillRect(0,H2*.78,W2,H2*.22);
    if(kind==='win'){c.font=`${Math.min(110,H2*.28)}px sans-serif`;c.textAlign='center';c.textBaseline='bottom';c.fillText('🏆',W2/2,H2*.74+Math.sin(t*3)*6);c.font=`${Math.min(46,H2*.12)}px sans-serif`;c.fillText(C[2],W2/2-70,H2*.8);c.fillText(C[2],W2/2+70,H2*.8)}
    else{const n=flags.length,sp=W2/(n+1),off=(t*40)%sp;c.textAlign='center';c.textBaseline='bottom';flags.forEach((f,i)=>{const x=((i+1)*sp+off*(kind==='open'?1:0)+t*25)%(W2+sp)-sp/2,y=H2*.8-Math.abs(Math.sin(t*4+i))*8;c.font=`${Math.min(44,sp*.8)}px sans-serif`;c.fillText(f,x,y);c.strokeStyle='#ddd';c.lineWidth=2;c.beginPath();c.moveTo(x-sp*.25,y);c.lineTo(x-sp*.25,y+18);c.stroke()})}
    requestAnimationFrame(loop)};requestAnimationFrame(loop)}
/* ---------- page du tournoi ---------- */
function openNations(){const m=$('#modal');m.hidden=false;const W=wnS();
  if(!W){m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Tournoi des Nations"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>🌍 Tournoi des Nations des Enfants</h2>
     <p>Un tournoi par saison : <b>8 pays</b>, 2 poules de 4, puis demi-finale et <b>finale au Grand Stade</b>. Ton équipe porte le maillot de ton pays. Choisis ton pays :</p>
     <div class="wnpick">${WN.map(x=>`<button class="btn" data-act="wnpick" data-v="${x[0]}"><span class="wnf">${x[2]}</span><small>${x[1]}</small></button>`).join('')}</div>
     ${(S.wnHist||[]).length?`<p class="hint">Tes tournois : ${(S.wnHist||[]).map(h=>`${h.won?'🏆':'🥈'} ${h.flag} S${h.season}`).join(' · ')}</p>`:''}</div>`;return}
  const C=wnC(W.code),ta=wnTable(W,W.A),tb=wnTable(W,W.B),row=r=>`<tr class="${r.id===0?'me':''}"><td>${esc(wnName(r.id))}</td><td>${r.p}</td><td>${r.gf}-${r.ga}</td><td><b>${r.pts}</b></td></tr>`,tab=(n,t)=>`<table class="fctab"><tr><th>Poule ${n}</th><th>J</th><th>Buts</th><th>Pts</th></tr>${t.map(row).join('')}</table>`;
  const my=Object.entries(W.res).filter(([k])=>k.startsWith('0-')).map(([k,r])=>{const o=+k.split('-')[1];return `<div class="fcm"><span>${r.ko?(o===W.fin?'Finale':'Demi'):'Poule'} : ${esc(wnName(o))}</span><b class="${r.w===0?'ok':'ko'}">${r.a}-${r.b}${r.a===r.b?' (t.a.b.)':''} ${r.w===0?'✅':'❌'}</b></div>`}).join('');
  const stageTxt={grp:`Match de poule ${W.k+1}/3`,semi:'Demi-finale',final:'🏟️ FINALE au Grand Stade',done:W.won?'🏆 Vous êtes champions !':W.out==='final'?'🥈 Finalistes !':W.out==='semi'?'Éliminés en demi-finale':'Éliminés en poule'}[W.stage];
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Tournoi des Nations"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <h2>🌍 Tournoi des Nations · ${C[2]} ${esc(C[1])}</h2><p class="wnstage">${stageTxt}</p>
   ${W.next!=null?`<button class="btn go wnplay" data-act="wnplay">▶️ Jouer : ${esc(wnName(0))} – ${esc(wnName(W.next))}</button>`:''}
   <div class="wntabs">${tab('A',ta)}${tab('B',tb)}</div>${my?`<h3>Tes matchs</h3><div class="fcmatches">${my}</div>`:''}
   ${W.stage==='done'?`<p class="hint">Prochain tournoi la saison prochaine. Récompenses : vainqueur 150 🪙 + badge, finaliste 60 🪙, demi 30 🪙.</p>`:'<p class="hint">Ton équipe joue avec le maillot de ton pays. Les 2 premiers de chaque poule vont en demi-finale.</p>'}</div>`}
function wnPick(code){wnCreate(code);if(navigator.webdriver)return openNations();wnCeremony('open',()=>openNations())}
FEAT.push({k:'nations',h:'match',ic:'🌍',n:'Tournoi des Nations',d:'Choisis ton pays : cérémonie, poules, demi et finale au Grand Stade.',at:0,act:'wnopen',badge:()=>{const W=wnS();return !W?'nouveau':W.stage==='done'?(W.won?'🏆':'fini'):W.stage==='final'?'FINALE':W.stage==='semi'?'demi':'poule '+(W.k+1)+'/3'}});
BADGES.push(['nations','🌍','Champion des Nations','Gagner le Tournoi des Nations des Enfants']);
