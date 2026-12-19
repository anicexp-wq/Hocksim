/* ---------- moral des joueurs ---------- */
const moralOf=p=>p.moral==null?70:p.moral;
const moralEm=m=>m>=75?'😄':m>=55?'🙂':m>=35?'😐':'😞';
const moralTxt=m=>m>=75?'Excellent':m>=55?'Bon':m>=35?'Moyen':'En berne';
function moralAfterMatch(M,cnt,motm){
  const win=M.us>M.them||(M.cup&&M.us===M.them&&M.so===0), lose=M.us<M.them||(M.cup&&M.us===M.them&&M.so===1), low=[];
  S.players.forEach(p=>{const m=M.played[p.id]||0, before=moralOf(p); let d=0;
    if(!S.squad.includes(p.id)) d-=3;
    else if(m<10) d-=5;
    else d+=m>=25?3:1;
    d+=Math.min(8,(cnt[p.id]||0)*4); if(motm&&motm.id===p.id) d+=6;
    if(m>0) d+=win?2:lose?-2:0;
    p.moral=clamp(65+(before-65)*.85+d,10,100); if(p.moral<35&&before>=35) low.push(first(p));
  });
  if(low.length) toast(`😞 ${low.join(', ')} ${low.length>1?'ont':'a'} le moral en berne : fais-${low.length>1?'les':'le'} jouer !`);
}
function moralTrain(all){S.players.forEach(p=>p.moral=clamp(moralOf(p)+all,10,100))}

/* ---------- salle des trophées ---------- */
function trophyItems(){
  const P=S.palmares||[], it=[];
  P.forEach(r=>{const L=LEAGUE[r.div??2];
    if(r.grand) it.push({ic:'👑',t:'Grand champion',s:`${L} · saison ${r.season}`,gold:1});
    else if(r.rank===1) it.push({ic:'🏆',t:`Champion ${L}`,s:`Saison ${r.season}`,gold:1});
    if(r.move==='up') it.push({ic:'⬆️',t:`Montée en ${LEAGUE[(r.div??2)-1]}`,s:`Saison ${r.season} · ${r.rank}${r.rank===1?'er':'e'}`});
    if(r.cup==='win') it.push({ic:'🏆',t:'Coupe',s:`Saison ${r.season}`,gold:1,cup:1});
  });
  if(S.cup&&S.cup.won&&!P.some(r=>r.season===S.season&&r.cup==='win')) it.push({ic:'🏆',t:'Coupe',s:`Saison ${S.season}`,gold:1,cup:1});
  for(let i=0;i<(S.euroWins||0);i++)it.push({ic:'🇪🇺',t:'Coupe d’Europe juniors',s:'Champions d’Europe',gold:1});for(let i=0;i<(S.worldWins||0);i++)it.push({ic:'🌍',t:'Mondial des clubs',s:'Champions du monde',gold:1});for(let i=0;i<(S.schoolWins||0);i++)it.push({ic:'🏫',t:'Tournoi des écoles',s:'Champions des écoles'});for(let i=0;i<(S.bossWins||0);i++)it.push({ic:'🐉',t:'Tueurs de dragons',s:'Défi du Boss gagné',gold:1});
  ((S.natStats&&S.natStats.medals)||[]).forEach(m=>{if(m.m!=='4e')it.push({ic:m.m,t:'Tournoi des 4 nations',s:`Sélection · saison ${m.s}`,gold:m.m==='🥇'})});
  return it;
}
function openTrophies(){
  const it=trophyItems(), P=S.palmares||[], R=S.records||{}, legends=S.players.filter(p=>tierIdx(tierOf(p)[0])>=tierIdx('or')).sort((a,b)=>cardPts(b)-cardPts(a));
  const topSc=P.filter(r=>r.top).sort((a,b)=>b.top.n-a.top.n)[0], bw=S.bigWin, H=heroP(), nb=Object.keys(S.badges||{}).length;
  const shelf=(title,items,empty)=>`<div class="shelf"><h3>${title}</h3><div class="shelfrow">${items.length?items.join(''):`<p class="hint" style="margin:6px 4px">${empty}</p>`}</div><div class="plank"></div></div>`;
  const cup=x=>`<div class="troph${x.gold?' gold':''}"><span class="ti">${x.ic}</span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div>`;
  const rec=(ic,t,v)=>`<div class="troph rec"><span class="ti">${ic}</span><b>${esc(t)}</b><small>${esc(v)}</small></div>`;
  const records=[
    topSc?rec('⚽','Meilleur buteur d’une saison',`${topSc.top.name} · ${topSc.top.n} buts (S${topSc.season})`):null,
    bw?rec('💥','Plus large victoire',`${bw.us}-${bw.them} contre ${bw.opp} (S${bw.s})`):null,
    S.bestStreak?rec('🔥','Plus longue série sans défaite',`${S.bestStreak} match${S.bestStreak>1?'s':''}`):null,
    R.jongle?rec('🤹','Record de jonglage',`${R.jongle} jongles`):null,
    R.slalom?rec('🏁','Record du slalom',`${R.slalom} s`):null,
    H&&S.heroMode?rec('⭐',`Niveau de ${first(H)}`,`Niveau ${lvlOf(H)}`):null].filter(Boolean);
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box fit tropbox" role="dialog" aria-modal="true" aria-label="Salle des trophées">
   <div class="row" style="justify-content:space-between;flex:none"><h2 style="font-size:24px">🏛️ Salle des trophées</h2><button class="btn go" data-act="closeinfo">Fermer</button></div>
   <p class="hint" style="flex:none;margin:4px 0 8px">${esc(S.teams[0].name)} ${catOf()} · ${it.length} trophée${it.length>1?'s':''} · ${nb} badge${nb>1?'s':''}</p>
   <div class="tropin">
    ${shelf('🏆 Titres et coupes',it.map(cup),'Pas encore de trophée : gagne un championnat, une coupe ou une médaille pour remplir cette étagère !')}
    ${shelf('📜 Records du club',records.map(x=>x),'Les records apparaîtront au fil des matchs et des entraînements.')}
    ${shelf('🃏 Cartes Or et plus',legends.map(p=>`<div class="troph card"><span class="ti">${tierOf(p)[3]}</span><b>${esc(p.name)}</b><small>Carte ${tierOf(p)[1]}</small></div>`),'Aucune carte Or pour l’instant : les buts et les matchs font monter les cartes.')}
    ${shelf('🏅 Badges',BADGES.filter(b=>(S.badges||{})[b[0]]).map(b=>`<div class="troph badge"><span class="ti">${b[1]}</span><b>${esc(b[2])}</b><small>Saison ${(S.badges[b[0]]||{}).s||'?'}</small></div>`),'Aucun badge pour l’instant.')}
   </div></div>`;
  SND.ding();
}

/* ---------- consignes en direct ---------- */
const ORDERS={press:{ic:'🔥',n:'Pressez !',d:'On récupère la balle plus vite, mais ça fatigue.'},shoot:{ic:'🎯',n:'Tirez !',d:'Plus de tirs, mais moins précis.'},keep:{ic:'🧊',n:'Gardez la balle',d:'Plus de possession, moins de risques.'},def:{ic:'🛡️',n:'Tous en défense',d:'On ferme tout derrière.'}};
const ORD_DUR=5, ORD_CD=10;
function ordMods(M){const o=M.order&&M.min<M.order.until?M.order.k:null;
  const r={k:o,ctrl:o==='press'?.07:o==='keep'?.08:0,eU:o==='shoot'?1.35:o==='keep'?.9:o==='def'?.6:o==='press'?1.08:1,eO:o==='keep'?.85:o==='def'?.62:o==='press'?.95:1,conv:o==='shoot'?.8:1,drain:o==='press'?1.5:o==='def'?.9:1};
  if(M.tf&&M.min<M.tf.until){if(M.tf.side==='u'){r.ctrl+=.08;r.eU*=1.3}else{r.ctrl-=.08;r.eO*=1.35}}
  if(M.oppPress&&o!=='keep'){r.ctrl-=.05;r.eO*=1.08}
  if(M.orgueil&&M.min<M.orgueil&&o!=='def')r.eO*=1.25;
  return r}
function giveOrder(k){const M=ui.match;if(!M||M.done)return;M.cool=M.cool||{};if((M.cool[k]||0)>M.min)return;
  M.order={k,until:M.min+ORD_DUR};M.cool[k]=M.min+ORD_CD;M.orderSaid=false;
  say(M.shownMin||M.min,`📣 Le coach crie : « ${ORDERS[k].n} »`,'info');SND.say(ORDERS[k].n,true);if(k==='press'||k==='shoot')SND.roar(.4);ordersRefresh(true)}
function ordersHTML(){const M=ui.match;if(!M)return '';const m=M.min;
  return Object.entries(ORDERS).map(([k,o])=>{const on=M.order&&M.order.k===k&&m<M.order.until,cd=!on&&(M.cool&&M.cool[k]||0)>m;
    return `<button class="ord${on?' on':''}" data-act="order" data-v="${k}" ${cd||M.done?'disabled':''} title="${esc(o.d)}"><span>${o.ic}</span><small>${on?`actif ${M.order.until-m}’`:cd?`⏳ ${M.cool[k]-m}’`:esc(o.n)}</small></button>`}).join('')}
function ordersRefresh(force){const el=$('#orders'),M=ui.match;if(!el||!M)return;const key=JSON.stringify([M.min,M.order,M.cool,M.done]);if(!force&&el.dataset.k===key)return;el.dataset.k=key;el.innerHTML=ordersHTML();
  if(M.order&&M.min>=M.order.until&&!M.orderSaid){M.orderSaid=true;say(M.shownMin||M.min,`La consigne « ${ORDERS[M.order.k].n} » est terminée.`,'info')}}

/* ---------- chants des supporters ---------- */
let chantRec=false;
async function recChant(){
  if(chantRec) return;
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true});
    const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
    const mr=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:32000}:undefined),ch=[];chantRec=true;
    mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
    mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());chantRec=false;const blob=new Blob(ch,{type:mr.mimeType||mt||'audio/webm'});if(blob.size>160000){toast('📣 Chant trop long, recommence');return}
      const fr=new FileReader();fr.onload=()=>{S.chant=fr.result;S.chantOn=true;unlock('chant');save();openChant();SND.chant(true)};fr.readAsDataURL(blob)};
    mr.start();let n=5;const b=$('[data-act="crec"]');const tick=()=>{if(b)b.textContent=n>0?`🔴 Chantez ! ${n}…`:'✔';n--;if(n>=-1&&mr.state==='recording')setTimeout(tick,1000)};tick();
    setTimeout(()=>{if(mr.state==='recording')mr.stop()},5000);
  }catch(e){chantRec=false;toast('🎤 Micro indisponible : autorise le micro dans les réglages du navigateur')}
}
function openChant(){
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Chant des supporters" style="text-align:left">
   <h2 style="font-size:24px">📣 Le chant des supporters</h2>
   <p class="hint">Enregistrez un chant de 5 secondes (« Allez Grez ! Allez Grez ! »). La tribune le reprendra en chœur au coup d’envoi, sur les corners courts, après les buts et quand l’équipe attaque.</p>
   <div class="row"><button class="btn blue" data-act="crec">● Enregistrer (5 s)</button>${S.chant?'<button class="btn" data-act="cplay">▶ Écouter</button><button class="btn" data-act="cdel">🗑 Effacer</button>':''}</div>
   <p style="margin:14px 0 6px"><b>Pendant les matchs</b></p>
   <div class="seg"><button data-act="con" data-v="1" aria-pressed="${S.chantOn!==false}">Chants activés</button><button data-act="con" data-v="0" aria-pressed="${S.chantOn===false}">Chants coupés</button></div>
   <p class="hint" style="margin-top:8px">${S.chant?'Votre chant enregistré sera repris par toute la tribune.':'Sans enregistrement, la tribune tape dans les mains.'}</p>
   <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn go" data-act="closeinfo">Fermer</button></div></div>`;
}
let lastChant=0;
function chantNow(force){if(S&&S.chantOn===false&&!force)return;const t=performance.now();if(!force&&t-lastChant<20000)return;lastChant=t;SND.chant(force)}

