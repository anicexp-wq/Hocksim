/* ---------- statistiques de progression ---------- */
function progPush(label){S.prog=S.prog||[];S.prog.push({s:S.season,l:label,d:S.players.map(p=>[p.id,p.att,p.def,p.vit,p.tech])});if(S.prog.length>150)S.prog.shift()}
function statsHTML(){
  const P=S.prog||[], sel=ui.statP&&byId(ui.statP)?ui.statP:(S.hero||S.players[0].id), p=byId(sel);
  const opts=S.players.map(x=>`<option value="${x.id}"${x.id===sel?' selected':''}>${x.id===S.hero?'⭐ ':''}${esc(x.name)}</option>`).join('');
  const pts=P.map(e=>{const r=e.d.find(x=>x[0]===sel);return r?{s:e.s,v:r.slice(1)}:null}).filter(Boolean);
  const cur=[p.att,p.def,p.vit,p.tech], first0=pts[0]?pts[0].v:cur;
  const W=640,H=260,L=34,Rr=10,Tt=12,B=26, n=Math.max(pts.length,2), vals=pts.flatMap(x=>x.v).concat(cur), mn=Math.max(0,Math.min(...vals)-4), mx=Math.min(100,Math.max(...vals)+4);
  const X=i=>L+(W-L-Rr)*i/(n-1), Y=v=>Tt+(H-Tt-B)*(1-(v-mn)/Math.max(1,mx-mn));
  const cols=['#E53935','#1E88E5','#1E9E68','#8E24AA'], names=['Attaque','Défense','Vitesse','Technique'];
  let seps='';pts.forEach((q,i)=>{if(i&&q.s!==pts[i-1].s)seps+=`<line x1="${X(i-.5)}" y1="${Tt}" x2="${X(i-.5)}" y2="${H-B}" stroke="var(--muted)" stroke-dasharray="4 4"/><text x="${X(i-.5)+4}" y="${Tt+12}" font-size="11" fill="var(--muted)">Saison ${q.s}</text>`});
  const grid=[0,.25,.5,.75,1].map(k=>{const v=Math.round(mn+(mx-mn)*k);return `<line x1="${L}" y1="${Y(v)}" x2="${W-Rr}" y2="${Y(v)}" stroke="var(--edge)"/><text x="${L-4}" y="${Y(v)+4}" font-size="11" text-anchor="end" fill="var(--muted)">${v}</text>`}).join('');
  const lines=pts.length>1?[0,1,2,3].map(k=>`<polyline fill="none" stroke="${cols[k]}" stroke-width="3" stroke-linejoin="round" points="${pts.map((q,i)=>`${X(i)},${Y(q.v[k])}`).join(' ')}"/>`).join(''):'';
  const chart=pts.length>1?`<svg viewBox="0 0 ${W} ${H}" class="pchart" role="img" aria-label="Progression de ${esc(p.name)}">${grid}${seps}${lines}<text x="${L}" y="${H-6}" font-size="11" fill="var(--muted)">Matchs joués →</text></svg>`:'<p class="hint">Joue quelques matchs pour voir la courbe de progression.</p>';
  const season=[...S.players].map(x=>[x,statSum(x)-statSum(x,x.base)]).sort((a,b)=>b[1]-a[1]).slice(0,5), mxd=Math.max(1,...season.map(z=>z[1]));
  const N=S.natStats;
  return `<div class="row" style="justify-content:space-between;margin-bottom:8px"><label class="hint" style="margin:0">Joueur <select id="statsel" class="ssel">${opts}</select></label></div>
   <div class="legend">${names.map((nm,k)=>`<span><i style="background:${cols[k]}"></i>${nm} <b>${cur[k]}</b>${cur[k]-first0[k]>0?` <small>+${cur[k]-first0[k]}</small>`:''}</span>`).join('')}</div>
   ${chart}
   <div class="kpis" style="margin-top:12px"><div><b>${ovr(p)}</b><span>note actuelle</span></div><div><b>${(p.career?p.career.apps:0)+p.apps}</b><span>matchs (carrière)</span></div><div><b>${(p.career?p.career.goals:0)+p.goals}</b><span>buts (carrière)</span></div><div><b>${p.id===S.hero?'Niv. '+lvlOf(p):tierOf(p)[1]}</b><span>${p.id===S.hero?'joueur ⭐':'carte'}</span></div></div>
   <p style="margin:14px 0 6px"><b>Plus gros progrès de la saison</b></p>
   ${season.map(([x,d])=>`<div class="pbar"><span>${esc(x.name)}</span><i><b style="width:${Math.max(4,d/mxd*100)}%"></b></i><em>+${d}</em></div>`).join('')}
   ${N&&N.apps?`<p style="margin:14px 0 4px"><b>🇧🇪 Sélection nationale</b></p><p class="hint" style="margin:0">${N.apps} match(s) · ${N.goals} but(s) · ${N.medals.map(m=>`${m.m} (S${m.s})`).join(' ')||'pas encore de médaille'}</p>`:''}`;
}

/* ---------- nouveaux mini-jeux : passes, réflexes du gardien, slalom, jonglage ---------- */
const MG2=['pass','gk','slalom','jongle'];
function mgFinish(G,score,txt){G.score=score;G.round=5;G.phase='end';G.endTxt=txt;
  $('#mgb').innerHTML='<button class="btn go" data-mg="done">Valider la séance</button>';$('#mgs').textContent=txt}
function newRound2(G){
  const r=G.round;
  if(G.k==='pass') Object.assign(G,{tx:rint(90,470),tdir:R()<.5?1:-1,tsp:170+r*45,px:rint(140,420),ball:null});
  if(G.k==='gk') Object.assign(G,{delay:.6+R()*1,shotZ:null,T:.8-r*.07,dive:null,early:false});
  if(G.k==='slalom'&&r===0) Object.assign(G,{lane:0,gates:Array.from({length:8},(_,i)=>({y:-80-i*170,open:rint(0,1),done:false})),v:190,combo:0,pen:0,clock:0,miss:0});
  if(G.k==='jongle'&&r===0) Object.assign(G,{by:40,vy:0,bx:280,vx:0,cnt:0,g:800});
}
function input2(G,v){
  if(G.k==='pass'&&v==='act'&&!G.ball){G.ball={p:0,x:G.px};SND.toc(.8)}
  if(G.k==='gk'&&v[0]==='z'&&G.dive==null){const z=+v[1];
    if(G.shotZ==null){G.dive=z;endRound(false,'Trop tôt ! Attends le tir.');return}
    G.dive=z;const ok=z===G.shotZ&&G.t<G.T;endRound(ok,ok?'Arrêt !':'But…')}
  if(G.k==='slalom'&&(v==='left'||v==='right')){G.lane=v==='left'?0:1;SND.bip()}
  if(G.k==='jongle'&&v==='act'){
    if(G.by>=205&&G.by<=262&&G.vy>0){G.vy=-(430+R()*110)-G.cnt*6;G.vx=(R()-.5)*120;G.cnt++;SND.toc(.7);$('#mgs').textContent=`Jongles : ${G.cnt}`}
    else mgFinish(G,jScore(G.cnt),`Raté ! ${G.cnt} jongle${G.cnt>1?'s':''}`)}
}
const jScore=n=>n>=20?5:n>=14?4:n>=9?3:n>=5?2:n>=2?1:0;
const sScore=t=>t<6.5?5:t<7.5?4:t<9?3:t<11?2:t<13?1:0;
function loop2(G,dt){
  if(G.k==='pass'){G.tx+=G.tdir*G.tsp*dt;if(G.tx>480||G.tx<80){G.tdir*=-1;G.tx=clamp(G.tx,80,480)}
    if(G.ball){G.ball.p+=dt/.45;if(G.ball.p>=1){const ok=Math.abs(G.px-G.tx)<32;endRound(ok,ok?'Passe parfaite !':'Passe ratée…')}}}
  if(G.k==='gk'){if(G.shotZ==null&&G.t>=G.delay){G.shotZ=rint(0,2);G.t=0;SND.hit()}
    if(G.shotZ!=null&&G.dive==null&&G.t>G.T){G.dive=-1;endRound(false,'Trop tard…')}}
  if(G.k==='slalom'){G.clock+=dt;const v=Math.min(380,G.v+G.combo*28);
    G.gates.forEach(g=>{g.y+=v*dt;if(!g.done&&g.y>=250){g.done=true;if(g.open===G.lane){G.combo++;SND.toc(.5)}else{G.combo=0;G.pen+=1.2;G.miss++;G.flash={ok:false,txt:'Aïe ! +1,2 s'};G.fl=.6;SND.ko()}}});
    if(G.fl>0){G.fl-=dt;if(G.fl<=0)G.flash=null}
    $('#mgs').textContent=`Temps : ${(G.clock+G.pen).toFixed(1)} s`;
    if(G.gates.every(g=>g.y>330)){const tt=G.clock+G.pen;S.records=S.records||{};const rec=S.records.slalom==null||tt<S.records.slalom;if(rec)S.records.slalom=+tt.toFixed(1);mgFinish(G,sScore(tt),`${tt.toFixed(1)} s${rec?' · nouveau record !':''}`)}}
  if(G.k==='jongle'){G.vy+=(G.g+G.cnt*18)*dt;G.by+=G.vy*dt;G.bx=clamp(G.bx+G.vx*dt,120,440);
    if(G.by>300){S.records=S.records||{};const rec=G.cnt>(S.records.jongle||0);if(rec)S.records.jongle=G.cnt;if(G.cnt>=20)unlock('jongle');mgFinish(G,jScore(G.cnt),`${G.cnt} jongle${G.cnt>1?'s':''}${rec?' · record !':''}`)}}
}
function draw2(G){
  const c=G.ctx,C=G.col;c.clearRect(0,0,560,320);c.fillStyle=C.turf;c.fillRect(0,0,560,320);c.fillStyle=C.turf2;for(let i=0;i<4;i++)c.fillRect(i*140,0,70,320);
  c.textAlign='center';const H=heroP(), me={color:C.club,num:H?H.num:8,gk:false,seed:H?H.id+H.name:'t',look:H&&H.look};
  const ball=(x,y,r=8)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#FFE14D';c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke()};
  if(G.k==='pass'){drawFig(c,{color:C.club,num:10,gk:false,seed:'mate'},G.tx,95,42);c.strokeStyle='rgba(255,255,255,.5)';c.setLineDash([6,8]);c.beginPath();c.moveTo(80,100);c.lineTo(480,100);c.stroke();c.setLineDash([]);
    drawFig(c,{...me,pose:G.ball&&G.ball.p<.3?{s:-50}:{}},G.px,300,48);if(G.ball)ball(G.px+10,285-(285-95)*G.ball.p);else ball(G.px+14,292)}
  if(G.k==='gk'){c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(150,250,260,70);c.fillStyle='rgba(255,255,255,.15)';c.fillRect(150,250,260,70);
    drawFig(c,{color:'#56687C',num:9,gk:false,seed:'shooter'},280,70,40);
    const X=[190,280,370], kx=G.dive!=null&&G.dive>=0?X[G.dive]:280;drawFig(c,{...me,gk:true,pose:G.dive!=null&&G.dive>=0?{l:20}:{}},kx,318,60);
    if(G.shotZ!=null){const p=Math.min(1,G.t/G.T);ball(280+(X[G.shotZ]-280)*p,80+(275-80)*p)}else if(G.phase==='play'){c.fillStyle='#fff';c.font='700 18px "Baloo 2",sans-serif';c.fillText('Attention…',280,160)}}
  if(G.k==='slalom'){G.gates.forEach(g=>{if(g.y<-40||g.y>340)return;const xs=[200,360];[0,1].forEach(s=>{if(s===g.open){c.fillStyle='rgba(34,194,122,.55)';c.fillRect(xs[s]-60,g.y-5,120,10);c.fillStyle='#22C27A';c.fillRect(xs[s]-64,g.y-22,8,30);c.fillRect(xs[s]+56,g.y-22,8,30);c.fillStyle='#fff';c.font='700 14px "Baloo 2",sans-serif';c.fillText('PORTE',xs[s],g.y-10)}else{for(let k=-50;k<=50;k+=25){c.fillStyle='#FF8A3D';c.beginPath();c.moveTo(xs[s]+k,g.y-14);c.lineTo(xs[s]+k-9,g.y+10);c.lineTo(xs[s]+k+9,g.y+10);c.fill()}}})});
    drawFig(c,{...me,pose:{l:[-20,0,20,0][Math.floor(G.clock*9)%4]}},[200,360][G.lane],285,44);ball([200,360][G.lane]+14,280)}
  if(G.k==='jongle'){c.fillStyle='rgba(255,255,255,.15)';c.fillRect(0,205,560,57);c.fillStyle='rgba(255,255,255,.7)';c.font='700 13px "Baloo 2",sans-serif';c.textAlign='right';c.fillText('zone de frappe',550,236);c.textAlign='center';
    drawFig(c,{...me,pose:{s:G.vy<-200?-35:10}},G.bx-14,318,62);ball(G.bx+8,G.by,9);
    c.fillStyle='#FFC928';c.font='800 44px "Baloo 2",sans-serif';c.fillText(G.cnt,280,60)}
  if(G.flash&&G.k!=='slalom'||G.flash&&G.k==='slalom'&&G.fl>0){c.fillStyle='rgba(8,24,48,.72)';c.fillRect(0,125,560,70);c.fillStyle=G.flash.ok?'#FFC928':'#fff';c.font='800 32px "Baloo 2",sans-serif';c.fillText(G.flash.txt,280,172)}
  if(G.phase==='end'){c.fillStyle='rgba(8,24,48,.8)';c.fillRect(0,0,560,320);c.fillStyle='#FFC928';c.font='800 50px "Baloo 2",sans-serif';c.fillText(`${G.score} / 5`,280,140);
    c.fillStyle='#fff';c.font='700 24px "Baloo 2",sans-serif';c.fillText(G.endTxt||(G.score>=4?'Super séance !':G.score>=2?'Pas mal, continue !':'On réessaiera !'),280,190)}
}

/* ---------- les objectifs du président ---------- */
const PRES_NAMES=['M. Dubois','Mme Lambert','M. Peeters','Mme Janssens','M. Delvaux'];
function presNew(){
  const d=S.div, r=d===0?pick([['podium','Finir sur le podium de LFH1'],['safe','Éviter la descente']]):pick([['up','Monter de division (top 2)'],['half','Finir dans la première moitié du classement']]);
  const s2=pick([['cup','Atteindre les demi-finales de la coupe'],['goals','Marquer au moins 25 buts en championnat'],['defense','Encaisser moins de 20 buts en championnat']]);
  const s3=pick([['allplay','Faire jouer tous les joueurs de l’effectif'],['fair','Recevoir moins de 4 cartons'],['grow','Faire progresser 3 joueurs d’au moins +6']]);
  S.pres={season:S.season,name:(S.pres&&S.pres.name)||pick(PRES_NAMES),conf:S.pres?S.pres.conf:60,goals:[r,s2,s3].map(([id,txt])=>({id,txt})),cards:0};
}
function presEval(g){
  const tb=table(),row=tb.find(x=>x.id===0),rank=tb.findIndex(x=>x.id===0)+1,c=S.cup;
  switch(g.id){
    case 'podium':return {ok:rank<=3,p:rank<=3?1:.35,t:`${rank===1?'1er':rank+'e'} actuellement`};
    case 'safe':return {ok:rank<=6,p:rank<=6?1:.3,t:`${rank===1?'1er':rank+'e'} actuellement`};
    case 'up':return {ok:rank<=2,p:rank<=2?1:clamp((8-rank)/6,0,1),t:`${rank===1?'1er':rank+'e'} actuellement`};
    case 'half':return {ok:rank<=4,p:rank<=4?1:.4,t:`${rank===1?'1er':rank+'e'} actuellement`};
    case 'cup':{const semi=!!c&&(c.won||c.played[0]&&(c.alive||c.outAt>=1));return {ok:semi,p:semi?1:c&&c.alive?.5:0,t:!c?'—':c.won?'Coupe gagnée !':c.alive?(c.played[0]?'En demi-finale':'Quart à jouer'):`Éliminé en ${CUPN[c.outAt].toLowerCase()}`}}
    case 'goals':return {ok:row.bp>=25,p:Math.min(1,row.bp/25),t:`${row.bp} / 25 buts`};
    case 'defense':return {ok:row.bc<20,p:row.bc<20?1-row.bc/20:0,t:`${row.bc} encaissés (max 19)`};
    case 'allplay':{const n=S.players.filter(p=>p.mins>0).length;return {ok:n===S.players.length,p:n/S.players.length,t:`${n} / ${S.players.length} joueurs`}}
    case 'fair':return {ok:S.pres.cards<4,p:S.pres.cards<4?1:0,t:`${S.pres.cards} carton(s)`};
    case 'grow':{const n=S.players.filter(p=>statSum(p)-statSum(p,p.base)>=6).length;return {ok:n>=3,p:Math.min(1,n/3),t:`${n} / 3 joueurs`}}
  }
  return {ok:false,p:0,t:''};
}
function presMood(){const v=S.pres.conf;return v>=70?['😃','ravi']:v>=45?['🙂','content']:v>=25?['😐','inquiet']:['😟','très inquiet']}
function presHTML(){
  if(!S.pres) return ''; const P=S.pres,[em,md]=presMood(),ev=P.goals.map(presEval),ok=ev.filter(e=>e.ok).length;
  const said=S.round===0?`Bienvenue pour cette saison ! Voici mes 3 objectifs.`:P.conf>=70?`Superbe travail, coach ! Continuez comme ça.`:P.conf>=45?`C’est bien parti, mais restons concentrés.`:`Il faut se reprendre, coach ! Je compte sur vous.`;
  return `<div class="panel pres" style="margin-top:22px"><div class="row" style="gap:12px;flex-wrap:nowrap"><span class="presav">${em}</span><div style="flex:1"><h2 style="margin:0;font-size:20px">🎩 Le président, ${esc(P.name)}</h2><span class="hint">Il est ${md}. Confiance :</span><div class="xp"><i><b style="width:${P.conf}%;background:${P.conf>=45?'var(--good)':'var(--hot)'}"></b></i><small>${Math.round(P.conf)}%</small></div></div></div>
   <p class="bubble">« ${esc(said)} »</p>
   ${P.goals.map((g,i)=>`<div class="pgoal${ev[i].ok?' ok':''}"><span>${ev[i].ok?'✅':'🎯'}</span><div><b>${esc(g.txt)}</b><div class="xp"><i><b style="width:${Math.round(ev[i].p*100)}%"></b></i><small>${esc(ev[i].t)}</small></div></div></div>`).join('')}
   <p class="hint" style="margin:6px 0 0">${ok}/3 objectifs remplis pour l’instant · chaque objectif réussi en fin de saison rapporte de l’expérience au joueur ⭐.</p></div>`;
}
function presAfterMatch(M){if(!S.pres)return;const P=S.pres,win=M.us>M.them||(M.cup&&M.us===M.them&&M.so===0),lose=M.us<M.them||(M.cup&&M.us===M.them&&M.so===1);
  P.cards+=M.st.u.c||0;P.conf=clamp(P.conf+(win?5:lose?-4:1)+(M.cup&&win?3:0),0,100)}
function presSeasonEnd(){if(!S.pres)return null;const ev=S.pres.goals.map(presEval),ok=ev.filter(e=>e.ok).length,H=heroP();
  S.pres.conf=clamp(S.pres.conf+ok*8-(3-ok)*5,0,100);if(H&&S.heroMode){H.xp=(H.xp||0)+ok*25}if(ok===3)unlock('pres');return {ok,list:S.pres.goals.map((g,i)=>({t:g.txt,ok:ev[i].ok}))}}

/* ---------- mon cri de but (enregistré au micro) ---------- */
let recBusy=false;
async function recVoice(){
  const H=heroP(); if(!H||recBusy) return;
  try{
    const st=await navigator.mediaDevices.getUserMedia({audio:true});
    const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
    const mr=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:32000}:undefined), ch=[]; recBusy=true;
    mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
    mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());recBusy=false;const blob=new Blob(ch,{type:mr.mimeType||mt||'audio/webm'});
      if(blob.size>120000){toast('🎤 Enregistrement trop long, recommence');return}
      const fr=new FileReader();fr.onload=()=>{lookOf(H).voice=fr.result;unlock('voice');save();openLook();SND.playVoice(fr.result)};fr.readAsDataURL(blob)};
    mr.start(); let n=3; const b=$('[data-act="vrec"]'); const tick=()=>{if(b)b.textContent=n>0?`🔴 Crie ! ${n}…`:'✔';n--;if(n>=-1&&mr.state==='recording')setTimeout(tick,1000)}; tick();
    setTimeout(()=>{if(mr.state==='recording')mr.stop()},3000);
  }catch(e){recBusy=false;toast('🎤 Micro indisponible : autorise le micro dans les réglages du navigateur')}
}

/* ---------- maillots trop proches : l'adversaire joue en tenue de réserve ---------- */
function hexRGB(h){const n=parseInt(String(h).replace('#','').slice(0,6),16);return [n>>16,n>>8&255,n&255]}
function colDist(a,b){const x=hexRGB(a),y=hexRGB(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])}
function kitFix(t,mine){if(colDist(t.color,mine)>110)return t;const alt=['#C62828','#1565C0','#6A1B9A','#EF6C00','#37474F','#AD1457'].sort((a,b)=>colDist(b,mine)-colDist(a,mine))[0];return {...t,color:alt}}
