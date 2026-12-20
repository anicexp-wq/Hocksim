/* ---------- Club ---------- */
const RULES=()=>`<ul class="rules">
  <li>8 contre 8 (7 joueurs + 1 gardien) sur un demi-terrain</li>
  <li>2 mi-temps de 25 minutes, 5 minutes de pause</li>
  <li>12 joueurs maximum sur la feuille de match</li>
  <li>Changements illimités, à tout moment sauf pendant un corner court</li>
  <li>1 temps mort par coach, pas dans les 5 dernières minutes</li>
  <li>Corner court défendu par ${nPCDef()} défenseurs + le gardien</li>
  <li>Long corner sur la ligne du milieu</li></ul>`;
function renderClub(){
  hubsMigrate();missionsEnsure();if(S.cm&&S.cm.club)tip('mission');
  applyOwned();transferCheck();sagaCheck();if(S.round>=2&&!S.seasonDone&&(!S.mystery||S.mystery.season!==S.season)){mysteryNew();save();setTimeout(()=>toast('🔍 Catastrophe ! Le trophée du club a disparu de la vitrine… Mène l’enquête !'),1200)}if(S.newRivalNote&&S.newRivalNote.season===S.season&&!S.newRivalNote.shown){S.newRivalNote.shown=true;const c=capOf(S.newRivalNote.id);setTimeout(()=>toast(`😤 Nouveau rival : ${c.name}, capitaine de ${team(S.newRivalNote.id).name}, ${c.story} !`),1500)}
  ui.clubExtra=mysteryHTML()+missionsHTML()+chestHTML()+realHTML()+schoolBannerHTML()+worldBannerHTML()+eventBannerHTML()+(S.packs>0?`<button class="btn go packcta" data-act="packopen">🎁 ${S.packs} pochette${S.packs>1?'s':''} de cartes à ouvrir !</button>`:'')+euroBannerHTML()+(S.seasonDone?'':bossBannerHTML());
  storyCheck(); rivPostCheck(); recruitCheck(); carCheck(); uqCheck();
  setTimeout(()=>{if(S&&S.celebrate&&ui.tab==='club'){S.celebrate=false;save();const r=S.palmares[S.palmares.length-1];if(r&&r.move!=='down'){SND.fanfare(true);SND.say(r.grand?'Grand champion ! Bravo !':r.rank===1?'Champion ! Bravo !':r.move==='up'?'Montée ! Bravo !':'Bravo pour cette saison !',true)}if(r&&r.move!=='down')celebrate(r.grand?'GRAND CHAMPION !':r.rank===1?'CHAMPION !':r.move==='up'?'MONTÉE !':'BRAVO !',`${LEAGUE[r.div??2]} · ${r.rank}${r.rank===1?'er':'e'}`)}},400);
  const f=nextMatch(), tb=table(), me=S.teams[0];
  let hero;
  if(!f){
    checkSeasonEnd();
    hero=seasonEndHTML(S.palmares[S.palmares.length-1]);
  } else {
    const home=f.home, opp=team(f.opp), L=home?me:opp, Rt=home?opp:me;
    const w=lineupWarnings();
    hero=`<div class="hero">
      <div class="meta">${(()=>{const cp=capOf(opp.id);return `⚔️ Capitaine ${esc(cp.name)} · ${RSPEC[cp.spec].ic} ${esc(RSPEC[cp.spec].n)}<br>`})()}${f.cup?`🏆 Coupe · ${CUPN[S.cup.stage]} (${LEAGUE[opp.div]})`:`${LEAGUE[S.div]} (${DIFFN().toLowerCase()}) · Journée ${S.round+1} sur 14 · ${home?'À domicile':'À l’extérieur'}`}</div>
      <div class="vs"><div class="side">${crestHTML(L,1)}<b>${esc(L.name)}</b></div><div class="v">contre</div><div class="side">${crestHTML(Rt,1)}<b>${esc(Rt.name)}</b></div></div>
      <div class="meta" style="margin-bottom:18px">Force de ${esc(opp.name)} : <span class="stars">${strStars(opp)}</span> · ${S.squad.length} joueurs sur la feuille</div>${ostyleClub(opp.id)}
      <div class="row" style="justify-content:center"><button class="btn go" data-act="play">Jouer le match</button><button class="btn" data-act="tab" data-v="equipe">Préparer l’équipe</button></div>
      ${w.length?`<div class="warnbox" style="color:var(--ink)">${w.map(esc).join('<br>')}</div>`:''}</div>`;
  }
  const last=S.last?`<div class="panel" style="margin-top:22px"><h2>Dernier match</h2>
    <p style="font-size:22px;margin:0"><b>${esc(S.last.txt)}</b></p>
    ${S.last.scorers?`<p class="hint">Buts : ${esc(S.last.scorers)}</p>`:''}
    ${S.last.motm?`<p class="hint">⭐ Joueur du match : ${esc(S.last.motm)}</p>`:''}${(S.gazettes||[]).length?'<button class="btn blue sm" data-act="gazgo">📰 Lire la Gazette</button>':''}</div>`:'';
  const sf=f=>{try{return f()||''}catch(e){console.warn(e);return ''}};$('#app').innerHTML=`<div class="grid"><div>${sf(natBanner)}${sf(clubTodo)}${sf(heroMini)}${sf(carMiniHTML)}${hero}${last}</div>
    <div>${sf(hubGridHTML)}<div class="panel"><h2>Classement ${LEAGUE[S.div]}</h2>${tableHTML(tb,true)}
    <p class="hint" style="margin-top:12px">${S.trained?'Entraînement de la semaine : fait ✔':'Pas encore d’entraînement cette semaine.'}</p></div></div></div>`;
  setTimeout(()=>{if(ui.tab!=='club'||ui.match)return;coachMaybe('club');if(!document.querySelector('.cmk'))unlockPopup()},S.cm&&S.cm.club?1100:350);
}
function tableHTML(tb,short){
  return `<table class="tbl"><thead><tr><th>#</th><th>Équipe</th><th>J</th>${short?'':'<th>G</th><th>N</th><th>P</th><th>Buts</th>'}<th>+/-</th><th>Pts</th></tr></thead><tbody>
  ${tb.map((r,i)=>{const t=team(r.id);return `<tr class="${r.id===0?'me':''} ${S.div>0&&i<2?'zup':''} ${S.div<2&&i>=tb.length-2?'zdn':''}"><td>${i+1}</td><td><span class="chip" style="background:${t.color}"></span>${esc(t.name)}</td><td>${r.j}</td>${short?'':`<td>${r.g}</td><td>${r.n}</td><td>${r.p}</td><td>${r.bp}-${r.bc}</td>`}<td>${r.bp-r.bc>0?'+':''}${r.bp-r.bc}</td><td><b>${r.pts}</b></td></tr>`}).join('')}</tbody></table>`;
}

/* ---------- terrain ---------- */
function pitchSVG(){
  const D=(x,dir)=>{const g=16,r=118,e=x+dir*r;return `M${x},${250-g-r} A${r} ${r} 0 0 ${dir>0?1:0} ${e},${250-g} L${e},${250+g} A${r} ${r} 0 0 ${dir>0?1:0} ${x},${250+g+r}`};
  return `<svg viewBox="0 0 600 500" aria-hidden="true"><rect width="600" height="500" fill="var(--turf)"/>
  ${[0,1,2,3].map(i=>`<rect x="${20+i*140}" y="20" width="70" height="460" fill="var(--turf2)" opacity=".45"/>`).join('')}
  <g fill="none" stroke="var(--line)" stroke-width="4"><rect x="20" y="20" width="560" height="460"/>
  <line x1="300" y1="20" x2="300" y2="480" stroke-width="3" stroke-dasharray="14 10"/>
  ${isU8()?'':`<path d="${D(20,1)}"/><path d="${D(580,-1)}"/>`}</g>
  ${isU8()?`<g fill="none" stroke="#fff" stroke-width="4">${[135,365].map(y=>`<rect x="8" y="${y-12}" width="12" height="24"/><rect x="580" y="${y-12}" width="12" height="24"/>`).join('')}</g>`:`<g fill="var(--line)"><circle cx="78" cy="250" r="5"/><circle cx="522" cy="250" r="5"/></g>
  <g fill="none" stroke="#fff" stroke-width="4"><rect x="6" y="234" width="14" height="32"/><rect x="580" y="234" width="14" height="32"/></g>`}</svg>`;
}
const px=x=>3.33+x*.9333, py=y=>4+y*.92;

