/* ======================= INTERVIEW D'APRÈS-MATCH + SPONSORS DU CLUB ======================= */
/* ---------- interview ---------- */
const IV_ANS={
  humble:{ic:'🙏',lab:'Humble',fx:{mor:1,fp:2},chip:'😀 Moral + · 🤝 Fair-play +'},
  confiant:{ic:'😎',lab:'Confiant',fx:{pop:3,heat:4},chip:'📣 Supporters + · 🔥 Rivalité +'},
  chambreur:{ic:'😜',lab:'Chambreur',fx:{pop:2,heat:10,fp:-2},chip:'📣 Supporters + · 🔥🔥 Rivalité ++ · 🤝 Fair-play −'},
  equipe:{ic:'🤜',lab:'Esprit d’équipe',fx:{mor:2},chip:'😀😀 Moral de l’équipe ++'},
  fairplay:{ic:'🤝',lab:'Fair-play',fx:{fp:3,pop:1},chip:'🤝 Fair-play + · 📣 Supporters +'}};
function ivQuestions(P){const opp=P.opp,me=S.teams[0].name,Q=[];
  if(P.res==='w')Q.push({q:`Belle victoire ${P.us}-${P.them} contre ${opp} ! Comment tu l’expliques ?`,a:[['humble','On a eu un peu de chance, ils ont bien joué aussi.'],['equipe','C’est grâce à toute l’équipe, chacun a tout donné !'],['confiant','On était plus forts, c’est normal.'],['chambreur',`${opp} ? On les a fait courir partout !`]]});
  else if(P.res==='l')Q.push({q:`Défaite ${P.us}-${P.them} contre ${opp}. Ta réaction ?`,a:[['fairplay',`Bravo à ${opp}, ils méritent leur victoire.`],['equipe','On va se relever ensemble, je crois en mon équipe.'],['confiant','Ce n’est qu’un accident, on gagnera le prochain !'],['chambreur','L’arbitre était de leur côté…']]});
  else Q.push({q:`Match nul ${P.us}-${P.them} contre ${opp}. Content ?`,a:[['humble','Un point, c’est mieux que rien !'],['equipe','On a bien défendu tous ensemble.'],['confiant','On aurait dû gagner, c’était à notre portée.'],['fairplay','C’était un beau match, les deux équipes ont bien joué.']]});
  if(P.heroGoals>0)Q.push({q:`${P.hero}, tu as marqué ${P.heroGoals>1?P.heroGoals+' buts':'un but'} ! Raconte-nous !`,a:[['equipe','La passe était parfaite, je n’avais plus qu’à pousser !'],['humble','J’ai eu de la chance, la balle est bien rentrée.'],['confiant','Je savais que j’allais marquer aujourd’hui.'],['chambreur','Le gardien ne l’a même pas vue passer !']]});
  else if(P.cap)Q.push({q:`Tu affrontais ${P.cap}, le capitaine de ${opp}. Un message pour lui ?`,a:[['fairplay','Respect, c’est un super joueur.'],['confiant','La prochaine fois, je serai encore meilleur.'],['chambreur','Il peut réviser ses dribbles, ha ha !'],['humble','J’apprends beaucoup en jouant contre lui.']]});
  else Q.push({q:'Le prochain match, vous le préparez comment ?',a:[['equipe','Entraînement tous ensemble et bonne humeur !'],['humble','Match après match, sans se prendre la tête.'],['confiant','On va tout gagner !'],['fairplay','En jouant propre et en respectant l’adversaire.']]});
  return Q}
function ivAfter(M){try{if((M.fast&&!M.eng)||S.ivOff||M.special==='school')return;const H=S.heroMode&&heroP(),hid=H&&H.id,cp=M.cap&&M.cap.name;
  ui.ivPend={opp:M.opp.name,oppId:M.opp.id,us:M.us,them:M.them,res:M.us>M.them?'w':M.us<M.them?'l':'d',hero:H?first(H):'Coach',heroGoals:hid!=null?(M.scorers||[]).filter(x=>x===hid).length:0,cap:cp,k:0,fx:{}}}catch(e){}}
function openInterview(){const P=ui.ivPend;if(!P)return;const Q=ivQuestions(P),q=Q[P.k];if(!q){ui.ivPend=null;return ivDone(P)}const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Interview"><button class="mx" data-act="ivskip" aria-label="Fermer">✕</button>
   <div class="ivhead"><span class="ivmic">🎤</span><div><b>Interview d’après-match</b><small>La Gazette du hockey · question ${P.k+1}/${Q.length}</small></div></div>
   <div class="ivq">❝ ${esc(q.q)} ❞</div><div class="ivans">${q.a.map(([k,t])=>`<button class="btn ivb" data-act="ivans" data-v="${k}"><span>${IV_ANS[k].ic}</span><span>${esc(t)}</span></button>`).join('')}</div>
   <p class="hint" style="text-align:center">Ta réponse change le moral, les supporters et la rivalité !</p></div>`}
function ivAnswer(k){const P=ui.ivPend;if(!P)return;const A=IV_ANS[k];Object.entries(A.fx).forEach(([x,v])=>P.fx[x]=(P.fx[x]||0)+v);P.k++;toast(`${A.ic} ${A.lab} : ${A.chip}`);openInterview()}
function ivDone(P){const f=P.fx;if(f.mor)try{moralTrain(f.mor*2)}catch(e){}if(f.fp)try{fpAdd(f.fp)}catch(e){}if(f.pop)S.pop=clamp((S.pop||50)+f.pop,0,100);if(f.heat&&P.oppId!=null)try{const R0=riv(P.oppId);R0.heat=clamp((R0.heat||0)+f.heat,0,100)}catch(e){}
  S.ivN=(S.ivN||0)+1;if(S.ivN>=10)unlock('star_media');save();closeModal();toast(`🎤 Interview terminée ! Supporters : ${S.pop||50}/100`)}
function ivAfterEnd(){if(!ui.ivPend)return;setTimeout(()=>{if(ui.ivPend&&!ui.match&&$('#modal').hidden)openInterview();else ui.ivPend=null},450)}

/* ---------- sponsors ---------- */
const SPN=[['frites','🍟','Friterie Dorée','#F2A541'],['patis','🥐','Pâtisserie du Chou','#C77DFF'],['velo','🚲','Vélos Éclair','#2EC4B6'],['glace','🍦','Glaces Banquise','#4CC9F0'],['lait','🥛','Laiterie Meuh','#90BE6D'],['stick','🏑','Super Stick','#E63946'],['jouet','🧸','Jouets Nounours','#F4A261'],['bus','🚌','Bus Rapido','#FFB703']];
const SPO=[['goals','Marquer {n} buts en {m} matchs',(m)=>[Math.round(m*1.6),m]],['wins','Gagner {n} matchs sur {m}',(m)=>[Math.ceil(m*.6),m]],['nocard','Aucun carton pendant {m} matchs',(m)=>[0,m]],['clean','Garder sa cage inviolée {n} fois en {m} matchs',(m)=>[1,m]],['hero','Ton joueur ⭐ marque {n} buts en {m} matchs',(m)=>[Math.max(2,Math.round(m*.8)),m]]];
function spS(){if(!S.spons||typeof S.spons!=='object')S.spons={cur:null,offers:null,done:0,hist:[]};return S.spons}
function spOffers(){const P=spS();if(P.offers&&P.offers.r===S.round&&P.offers.s===S.season)return P.offers.l;const lvl=P.done;
  const l=shuffle(SPN.slice()).slice(0,3).map((s,i)=>{const o=SPO[(hsh(s[0]+S.round+S.season+i)>>>0)%SPO.length];if(o[0]==='hero'&&!S.heroMode)o.splice(0,0);const m=3+((hsh(s[0]+i)>>>0)%3),[n]=o[2](m);
    return {sp:s[0],ob:o[0]==='hero'&&!S.heroMode?'goals':o[0],n:o[0]==='hero'&&!S.heroMode?SPO[0][2](m)[0]:n,m,rw:60+m*15+lvl*10,pm:3+Math.min(5,lvl)}});P.offers={r:S.round,s:S.season,l};return l}
const spInfo=k=>SPN.find(x=>x[0]===k);
const spObTxt=c=>SPO.find(o=>o[0]===c.ob)[1].replace('{n}',c.n).replace('{m}',c.m);
function spSign(i){const P=spS(),o=spOffers()[+i];if(!o||P.cur)return;P.cur={...o,left:o.m,prog:0,ok:true};P.offers=null;save();toast(`💼 Contrat signé avec ${spInfo(o.sp)[2]} !`);openSponsors()}
function spAfter(M){const P=spS(),c=P.cur;if(!c)return;const st=M.st||{u:{}};c.left--;S.coins=(S.coins||0)+c.pm;
  if(c.ob==='goals')c.prog+=M.us;else if(c.ob==='wins')c.prog+=M.us>M.them?1:0;else if(c.ob==='nocard'){if(st.u.c>0)c.ok=false}else if(c.ob==='clean')c.prog+=M.them===0?1:0;
  else if(c.ob==='hero'){const H=S.heroMode&&S.hero;c.prog+=(M.scorers||[]).filter(x=>x===H).length}
  const done=c.ob==='nocard'?c.left<=0&&c.ok:c.prog>=c.n,fail=c.ob==='nocard'?!c.ok:(c.left<=0&&!done);const I=spInfo(c.sp);
  if(done){S.coins+=c.rw;P.done++;P.hist.unshift({sp:c.sp,ok:true,s:S.season});P.cur=null;if(!M.fast)setTimeout(()=>toast(`💼 Contrat ${I[2]} rempli ! +${c.rw} 🪙`),2600);if(P.done>=3)unlock('sponsor');try{albCard(I[1],`Contrat ${I[2]} rempli`,spObTxt(c),'card')}catch(e){}}
  else if(fail){P.hist.unshift({sp:c.sp,ok:false,s:S.season});P.cur=null;if(!M.fast)setTimeout(()=>toast(`💼 ${I[2]} : objectif raté… choisis un nouveau sponsor !`),2600)}
  if(P.hist.length>10)P.hist.length=10}
function openSponsors(){const P=spS(),m=$('#modal');m.hidden=false;const c=P.cur;
  const card=(o,i)=>{const I=spInfo(o.sp);return `<div class="spc" style="--c:${I[3]}"><div class="splogo">${I[1]}</div><b>${esc(I[2])}</b><p>🎯 ${esc(spObTxt(o))}</p><p><b>+${o.rw} 🪙</b> à la fin · +${o.pm} 🪙 par match</p><button class="btn go sm" data-act="spsign" data-v="${i}">✍️ Signer</button></div>`};
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Sponsors"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button><h2>💼 Les sponsors du club</h2>
   ${c?(()=>{const I=spInfo(c.sp),pr=c.ob==='nocard'?`${c.m-c.left}/${c.m} matchs sans carton`:`${c.prog}/${c.n}`;return `<div class="spc cur" style="--c:${I[3]}"><div class="splogo">${I[1]}</div><b>${esc(I[2])}</b> <small>sponsor actuel</small><p>🎯 ${esc(spObTxt(c))}</p>
     <div class="fpbar"><i style="width:${Math.round((c.ob==='nocard'?(c.m-c.left)/c.m:c.prog/c.n)*100)}%;background:${I[3]}"></i><b>${pr} · encore ${c.left} match${c.left>1?'s':''}</b></div><p>Récompense : <b>+${c.rw} 🪙</b> · +${c.pm} 🪙 à chaque match</p><p class="hint">Son logo est affiché sur les panneaux du stade 3D.</p></div>`})()
     :`<p>Choisis un sponsor : il te donne des pièces à chaque match, et une grosse prime si tu remplis son objectif. Les offres changent à chaque journée.</p><div class="spgrid">${spOffers().map(card).join('')}</div>`}
   <p class="hint">Contrats remplis : <b>${P.done}</b>${P.hist.length?' · '+P.hist.slice(0,6).map(h=>`${spInfo(h.sp)[1]}${h.ok?'✅':'❌'}`).join(' '):''}</p></div>`}
const spName=()=>{try{const c=S.spons&&S.spons.cur;return c?spInfo(c.sp)[2].toUpperCase():null}catch(e){return null}};
const _coinsAfterS=coinsAfter;coinsAfter=function(M,won){const r=_coinsAfterS(M,won);try{spAfter(M)}catch(e){}try{ivAfter(M)}catch(e){}return r};
FEAT.push({k:'sponsors',h:'club',ic:'💼',n:'Sponsors',d:'Signe des contrats avec objectifs : pièces et logo dans le stade.',at:0,act:'spopen',badge:()=>{const c=spS().cur;return c?spInfo(c.sp)[1]+' '+c.left+'m':'à signer'}});
BADGES.push(['star_media','🎤','Star des médias','Répondre à 10 interviews'],['sponsor','💼','Ami des sponsors','Remplir 3 contrats de sponsor']);
