/* ---------- Équipe ---------- */
function tokenHTML(i){
  const [role,x,y]=slots()[i], p=byId(S.lineup[i]);
  const ring=p.energy<45?'var(--hot)':p.energy<70?'var(--ball)':'#fff';
  const sel=ui.pick&&ui.pick.t==='slot'&&ui.pick.i===i;
  return `<button class="tok${role==='G'?' gk':''}${sel?' sel':''}${p.id===S.hero&&S.heroMode?' star':''}" data-act="slot" data-i="${i}" style="left:${px(role==='G'?6:x)}%;top:${py(y)}%;--ring:${ring}" aria-label="${esc(POS[role])} : ${esc(p.name)}">
    ${figTok({...figOf(p),gk:role==='G'})}<span class="lbl"><span class="nm">${esc(first(p))}${eff(p.pos,role)<.8?' ⚠':''}</span><span class="enb ${p.energy>=70?'hi':p.energy>=45?'mid':'lo'}">⚡${Math.round(p.energy)}%</span></span></button>`;
}
function pcHTML(){if(isU8())return '<p class="hint" style="margin-top:14px">🧒 En U8 : 3 contre 3 sans gardien, 2 petits buts à défendre et 2 à attaquer pour chaque équipe, pas de corner court. Tout le monde tourne !</p>';
  const opts=sel=>S.squad.map(byId).filter(p=>p.pos!=='G').map(p=>`<option value="${p.id}"${p.id===sel?' selected':''}>${esc(p.name)}</option>`).join('');
  const s=(k,label,val)=>`<label>${label}<select data-pc="${k}">${opts(val)}</select></label>`;
  return `<p style="margin:16px 0 6px"><b>Corners courts pendant le match</b></p>
   <div class="seg"><button data-act="pclive" data-v="1" aria-pressed="${S.pcLive!==false}">À jouer moi-même<small>Poussée, stop et tir en direct</small></button><button data-act="pclive" data-v="0" aria-pressed="${S.pcLive===false}">Automatiques<small>Le jeu décide</small></button></div>
   <p style="margin:16px 0 4px"><b>Corners courts en attaque</b></p>
   <div class="pcgrid">${s('push','Pousseur',S.pc.push)}${s('stop','Stoppeur',S.pc.stop)}${s('shoot','Tireur',S.pc.shoot)}</div>
   <p style="margin:12px 0 4px"><b>Corners courts en défense</b> <span class="hint">(${nPCDef()} défenseurs + le gardien)</span></p>
   <div class="pcgrid">${S.pc.def.slice(0,nPCDef()).map((id,i)=>s('def'+i,['1er sortant','2e sortant','Poteau','Ligne'][i],id)).join('')}</div>`;
}
function lineupEditor(inMatch){
  const onIds=new Set(S.lineup), sq=new Set(S.squad);
  const list=[...S.players].filter(p=>!inMatch||sq.has(p.id)).sort((a,b)=>(sq.has(b.id)-sq.has(a.id))||'GDMA'.indexOf(a.pos)-'GDMA'.indexOf(b.pos)||ovr(b)-ovr(a));
  const en=e=>e>=70?'en-hi':e>=45?'en-mid':'en-lo';
  return `${ui.msg?`<div class="msg">${esc(ui.msg)}</div>`:''}<div class="grid">
   <div>
    <div class="pitch">${pitchSVG()}${slots().map((_,i)=>tokenHTML(i)).join('')}</div>
    <p class="hint">Touche un joueur sur le terrain, puis un joueur de la liste pour les échanger. Le cercle devient jaune ou rouge quand le joueur est fatigué.</p>
    <p style="margin:14px 0 6px"><b>Formation</b></p>
    <div class="seg">${Object.entries(FORMS).filter(([k])=>(k==='u8')===isU8()).map(([k,f])=>`<button data-act="form" data-v="${k}" aria-pressed="${S.form===k}">${f.name}<small>${f.desc}</small></button>`).join('')}</div>
    <p style="margin:14px 0 6px"><b>Style de jeu</b></p>
    <div class="seg">${Object.entries(STYLES).map(([k,s])=>`<button data-act="style" data-v="${k}" aria-pressed="${S.style===k}">${s.name}<small>${s.d}</small></button>`).join('')}</div>
    <p style="margin:14px 0 6px"><b>Quand l’adversaire a la balle</b></p>
    <div class="seg">${Object.entries(PRESS).map(([k,s])=>`<button data-act="press" data-v="${k}" aria-pressed="${S.press===k}">${s.name}<small>${s.d}</small></button>`).join('')}</div>
    <p style="margin:14px 0 6px"><b>Changements automatiques pendant le match</b></p>
    ${autoSubSeg()}
    ${pcHTML()}
   </div>
   <div>
    <div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="font-size:22px">${inMatch?'Changements':`Feuille de match : ${S.squad.length}/${SQUAD_MAX}`}</h2>
      <div class="row">${inMatch?'':'<button class="btn" data-act="autosquad">Sélection auto</button>'}<button class="btn blue" data-act="auto">Compo auto</button></div></div>
    ${inMatch?'':'<p class="hint">Coche les joueurs qui viennent au match. « Sélection auto » donne la priorité à ceux qui ont le moins joué.</p>'}
    <div class="plist">${list.map(p=>{
      const sel=ui.pick&&ui.pick.t==='pl'&&ui.pick.id===p.id, inSq=sq.has(p.id);
      return `<div class="plw">${inMatch?'':`<button class="sq" data-act="sq" data-id="${p.id}" aria-pressed="${inSq}" aria-label="${inSq?'Retirer de':'Ajouter à'} la feuille de match">${inSq?'✓':''}</button>`}
       <button class="pl${onIds.has(p.id)?' on':''}${sel?' sel':''}${inSq?'':' out'}" data-act="pl" data-id="${p.id}">
        <span class="pos ${p.pos}" title="${POS[p.pos]}">${p.pos}</span>
        <span><span class="n">${p.num} · ${esc(p.name)} <small>${onIds.has(p.id)?'· sur le terrain':inSq?'· sur le banc':''}</small></span>
          <span class="bars">${['att','def','vit','tech'].map(k=>`<span class="bar">${STATN[k]}<i><b style="width:${p[k]}%"></b></i></span>`).join('')}</span></span>
        <span class="ovr">${ovr(p)}<small class="${en(p.energy)}">⚡${Math.round(p.energy)}% ${moralEm(moralOf(p))}${p.inj?' 🩹':''}${p.loan?' 🔄':''}</small></span></button>${inMatch?'':`<button class="sq" data-act="info" data-id="${p.id}" aria-label="Fiche de ${esc(p.name)}">i</button>`}</div>`}).join('')}</div>
   </div></div>`;
}
function renderTeam(){
  setTimeout(()=>{if(ui.tab==='equipe')coachMaybe('team')},700);
  const w=lineupWarnings();
  $('#app').innerHTML=`${w.length?`<div class="warnbox" style="margin:0 0 16px">${w.map(esc).join('<br>')}</div>`:''}<div id="editor">${lineupEditor(false)}</div>`;
}
function place(i,id){
  if(!S.squad.includes(id)){
    if(S.squad.length>=SQUAD_MAX){ui.msg=`La feuille de match est complète (${SQUAD_MAX} joueurs). Retire d’abord un joueur de la feuille.`;return}
    S.squad.push(id);
  }
  const j=S.lineup.indexOf(id);
  if(j>=0){[S.lineup[i],S.lineup[j]]=[S.lineup[j],S.lineup[i]]} else S.lineup[i]=id;
  ensurePC();
}
function refreshEditor(){
  if(ui.match){ const ed=$('#editor'); if(ed) ed.innerHTML=subsEditor(); syncMatchTokens(); }
  else render();
  ui.msg=null;
}

/* ---------- Entraînement ---------- */
function renderTrain(){
  setTimeout(()=>{if(ui.tab==='train')coachMaybe('train')},700);
  if(S.trained){
    $('#app').innerHTML=`<div class="panel" style="max-width:720px"><h2>Entraînement de la semaine : terminé</h2>${atelierCTA()}
      <p>${S.trainMsg||''}</p><p class="hint">Prochain entraînement après le match.</p>
      <button class="btn go" data-act="tab" data-v="club">Retour au club</button></div>`;
    return;
  }
  $('#app').innerHTML=`<div class="panel"><h2>Choisis l’entraînement de la semaine</h2>${atelierCTA()}
    <p class="hint">Un seul entraînement par semaine, sous forme de mini-jeu : plus tu réussis, plus tes joueurs progressent. Difficulté : ${DIFFN().toLowerCase()} (${LEAGUE[S.div]}). Attention, s’entraîner fatigue : le repos, c’est important aussi !</p>
    <div class="train">${['att','pass','def','gk','vit','slalom','tech','jongle','rest'].map(k=>{const t=TRAIN[k],rc=S.records||{},rec=k==='jongle'&&rc.jongle?`Record : ${rc.jongle} jongles`:k==='slalom'&&rc.slalom?`Record : ${rc.slalom} s`:'';return `<button data-act="train" data-v="${k}"><span class="em">${t.em}</span><b>${t.name}</b><span>${t.d}</span><small class="ttag">${t.stat?STATN[t.stat]:'Énergie'}${rec?' · '+rec:''}</small></button>`}).join('')}</div></div>`;
}
function doTrain(k,score){
  const t=TRAIN[k];
  if(!t.stat){S.players.forEach(p=>p.energy=Math.min(100,p.energy+30));moralTrain(5);S.trainMsg='😴 Tout le monde s’est bien reposé : +30 % d’énergie.';}
  else{
    const gains=S.players.map(p=>{const g=score>=4?rint(1,3):score>=2?rint(0,2):rint(0,1);p[t.stat]=Math.min(95,p[t.stat]+g);p.energy=Math.max(0,p.energy-5);return [p,g]}).sort((a,b)=>b[1]-a[1]);
    const top=gains.filter(x=>x[1]>=2&&!(S.heroMode&&x[0].id===S.hero)).slice(0,3).map(([p,g])=>`${p.name} (+${g})`);
    let heroTxt='';
    if(S.heroMode&&heroP()){const H=heroP(),g0=gains.find(x=>x[0]===H)[1],extra=score>=4?1:(R()<.35?1:0);H[t.stat]=Math.min(99,H[t.stat]+extra);
      const xp=10+score*5,before=lvlOf(H);H.xp=(H.xp||0)+xp;const up=lvlOf(H)-before;H.pts=(H.pts||0)+up;
      heroTxt=` ⭐ ${first(H)} s’entraîne en plus : ${g0+extra>0?`${STATN[t.stat]} +${g0+extra} et `:''}+${xp} XP${up?` · 🎉 niveau ${lvlOf(H)} !`:''}.`}
    S.trainMsg=`${t.em} Séance « ${t.name} » : ${score}/5 au mini-jeu${score>=4?', bravo !':score>=2?'.':', on fera mieux la prochaine fois.'} ${top.length?'Grosses progressions : '+top.join(', ')+'.':'Petits progrès pour toute l’équipe.'}${heroTxt}`;
  }
  if(score>=4){SND.fanfare();moralTrain(2)} if(score===5)unlock('perfect'); if(S.heroMode&&heroP()&&lvlOf(heroP())>=5)unlock('hero_lvl5');
  S.trained=true;missionEv('train');save();render();
}

/* ---------- Calendrier / classement ---------- */
function renderTable(){
  const mine=S.fixtures.map((r,i)=>[i,r.find(f=>f.h===0||f.a===0)]);
  const scorers=[...S.players].filter(p=>p.goals>0).sort((a,b)=>b.goals-a.goals);
  const mins=[...S.players].sort((a,b)=>b.mins-a.mins);
  $('#app').innerHTML=`<div class="grid"><div><div class="panel"><h2>Classement ${LEAGUE[S.div]}</h2>${tableHTML(table(),false)}<p class="hint" style="margin-top:8px">${S.div>0?'⬆️ Les 2 premiers montent':''}${S.div>0&&S.div<2?' · ':''}${S.div<2?'⬇️ Les 2 derniers descendent':''}${S.div===0?' · 👑 Le 1er est grand champion':''}</p></div>${divsHTML()}</div>
   <div><div class="panel"><h2>Mes matchs</h2><table class="tbl"><tbody>${mine.map(([i,f])=>{
     const o=team(f.h===0?f.a:f.h), res=f.hs===null?'':(()=>{const u=f.h===0?f.hs:f.as,t=f.h===0?f.as:f.hs;return `<b style="color:${u>t?'var(--good)':u<t?'var(--hot)':'var(--muted)'}">${u} - ${t}</b>`})();
     return `<tr class="${i===S.round?'me':''}"><td style="text-align:left;width:40px">J${i+1}</td><td>${f.h===0?'🏠':'🚌'} ${esc(o.name)}</td><td>${res}</td></tr>`}).join('')}</tbody></table></div>
   <div class="panel" style="margin-top:22px"><h2>Temps de jeu</h2><p class="hint">Un bon coach fait jouer tout le monde !</p>
   <table class="tbl"><thead><tr><th>N°</th><th>Joueur</th><th>Matchs</th><th>Minutes</th><th>Buts</th></tr></thead><tbody>${mins.map(p=>`<tr><td style="text-align:left">${p.num}</td><td>${esc(p.name)}</td><td>${p.apps}</td><td>${p.mins}</td><td>${p.goals||''}</td></tr>`).join('')}</tbody></table>
   ${scorers.length?`<p class="hint" style="margin-top:10px">Meilleur buteur : ${esc(scorers[0].name)} (${scorers[0].goals})</p>`:''}</div>${palmaresHTML()}</div></div>`;
}

