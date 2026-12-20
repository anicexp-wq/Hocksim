/* ======================= CARRIÈRE DU JOUEUR ⭐ : rangs, réputation, scènes BD, rival, choix, match d'essai ======================= */
const CAR_RANKS=[
  {ic:'🌱',n:'Espoir du club',r:0},{ic:'🔁',n:'Remplaçant qui monte',r:60},{ic:'👕',n:'Titulaire',r:160},{ic:'🔑',n:'Joueur clé',r:320},
  {ic:'©️',n:'Capitaine',r:520,alt:'Leader de jeu'},{ic:'🗺️',n:'Sélection provinciale',r:800},{ic:'🦁',n:'Espoir national',r:1150},{ic:'🏆',n:'Légende du club',r:1600}];
function carOn(){return !!(S&&S.heroMode&&heroP())}
function car(){if(!S.car||typeof S.car!=='object'){S.car={v:1,rep:0,rank:0,q:[],done:{},ch:{},seasons:{},rival:null,h2h:{w:0,d:0,l:0},start:S.season,log:[]};carObjSet()}const C=S.car;if(!Array.isArray(C.q))C.q=[];if(!C.done||typeof C.done!=='object')C.done={};if(!C.ch)C.ch={};if(!C.seasons)C.seasons={};if(!C.h2h)C.h2h={w:0,d:0,l:0};if(!Array.isArray(C.log))C.log=[];if(typeof C.rep!=='number')C.rep=0;if(typeof C.rank!=='number')C.rank=carRankOf(C.rep);if(!C.obj)carObjSet();return C}
function carRankOf(rep){let k=0;CAR_RANKS.forEach((r,i)=>{if(rep>=r.r)k=i});return k}
function carRankName(k){const R=CAR_RANKS[k],C=S.car;return k===4&&C&&C.ch.captain===false?R.alt:R.n}
function carSeason(){const C=car();return C.seasons[S.season]=C.seasons[S.season]||{g:0,a:0,motm:0,notes:[],m:0,w:0,rep:0}}
/* ---------- rival récurrent : le capitaine du club rival ---------- */
function carRival(){const C=car();if(C.rival&&S.teams[C.rival.club])return C.rival;let id=(S.story&&S.story.rival!=null)?S.story.rival:null;if(id==null||!S.teams[id])id=pickRival();if(id==null)return null;const cp=capOf(id);C.rival={club:id,name:cp.name};return C.rival}
function carRivalFig(){const R=carRival();if(!R)return null;const t=team(R.club),cp=capOf(R.club);return {color:t.color,num:cp.num,seed:cp.seed,look:cp.look}}
/* ---------- objectifs de la saison ---------- */
function carObjSet(){const C=S.car,k=C.rank,cat=catOf(),g=Math.round((cat==='U8'?4:6)+k*1.6),a=Math.round(3+k*1.1),n=Math.min(8.5,6.5+k*.25);C.obj={s:S.season,list:[{k:'g',t:`Marquer ${g} buts`,n:g},{k:'a',t:`Faire ${a} passes décisives`,n:a},{k:'note',t:`Note moyenne d’au moins ${n.toFixed(1)}`,n:+n.toFixed(1)}],paid:false}}
function carObjVal(o){const s=carSeason();if(o.k==='g')return s.g;if(o.k==='a')return s.a;if(o.k==='note')return s.notes.length?s.notes.reduce((x,y)=>x+y,0)/s.notes.length:0;return 0}
/* ---------- après chaque match ---------- */
function carAfterMatch(M,cnt,motm,heroRes){if(!carOn()||M.fast&&!heroRes)return;const C=car(),H=heroP(),s=carSeason();if(!heroRes||!M.played||!M.played[S.hero])return;
  const h=heroRes.h,note=heroRes.note,win=M.us>M.them,R0=carRival(),vsRival=R0&&M.opp&&M.opp.id===R0.club;
  s.m++;s.g+=h.g||0;s.a+=h.a||0;s.notes.push(note);if(motm&&motm.id===S.hero)s.motm++;if(win)s.w++;
  let rep=4+Math.max(0,(note-5)*4)+(h.g||0)*6+(h.a||0)*4+(motm&&motm.id===S.hero?10:0)+(win?4:0);
  if(M.pch)rep+=M.pch.filter(c=>c.done).length*5;if(M.special&&M.special!=='cartrial')rep*=1.4;
  if(vsRival){const rn=clamp(6+(M.opp.att+M.opp.def-S.teams[0].att-S.teams[0].def)/25+(M.them-M.us)*.4+(R()-.5)*2,4,9.5),res=note>rn+.2?'w':note<rn-.2?'l':'d';C.h2h[res]++;
    C.lastDuel={me:note,him:+rn.toFixed(1),res,s:S.season};if(res==='w'){rep+=C.ch.rival==='terrain'?20:10}
    setTimeout(()=>toast(`⚔️ Duel des stars : ${first(H)} ${note} – ${rn.toFixed(1)} ${R0.name} ${res==='w'?': tu gagnes le duel !':res==='l'?': il a gagné cette fois…':': égalité !'}`),2600);
    if(!C.done.rival1)carQ('rival1');else if(C.h2h.w+C.h2h.d+C.h2h.l>=3&&!C.done.rival2)carQ('rival2')}
  if(C.ch.captain&&win)S.players.forEach(p=>{if(p.id!==S.hero)p.moral=clamp(moralOf(p)+1,10,100)});
  rep=Math.round(rep);C.rep+=rep;s.rep+=rep;C.lastRep=rep;
  const nk=carRankOf(C.rep);while(C.rank<nk){C.rank++;carQ('rank'+C.rank);S.coins=(S.coins||0)+40*C.rank;C.log.push({s:S.season,t:`${CAR_RANKS[C.rank].ic} ${CAR_RANKS[C.rank].n}`})}
  if(!C.done.debut)carQ('debut');
  if(S.round===3&&!C.done.rival0&&R0)carQ('rival0');
  if(!M.fast)setTimeout(()=>toast(`📖 Carrière : +${rep} réputation (${carRankName(C.rank)})`),3800);save()}
/* fin de saison : bilan, objectifs, offre d'un grand club */
function carSeasonEnd(){if(!carOn())return;const C=car();if(C.obj&&C.obj.s===S.season&&!C.obj.paid){const ok=C.obj.list.filter(o=>carObjVal(o)>=o.n).length;C.obj.paid=true;C.obj.ok=ok;C.rep+=ok*40;carSeason().rep+=ok*40;const nk=carRankOf(C.rep);while(C.rank<nk){C.rank++;carQ('rank'+C.rank)}}
  carQ('bilan'+S.season);if(C.rank>=3&&!C.done['offer'+S.season]&&!C.trialDone)carQ('offer'+S.season);save()}
function carNewSeason(){if(!S.car)return;carObjSet();const R0=S.car.rival;if(R0&&(!S.teams[R0.club]||team(R0.club).div!==S.div)){S.car.rival=null;S.car.h2h={w:0,d:0,l:0};S.car.lastDuel=null;['rival0','rival1','rival2'].forEach(k=>delete S.car.done[k])}carRival()}
function carQ(id){const C=car();if(C.done[id]||C.q.includes(id))return;C.q.push(id)}
/* ---------- scènes en BD ---------- */
function carCast(k){const H=heroP(),R0=carRival();
  if(k==='me')return {svg:capPortrait({...figOf(H),gk:false}),n:first(H),r:'toi'};
  if(k==='rival'&&R0&&carRivalFig())return {svg:capPortrait(carRivalFig()),n:R0.name,r:`capitaine de ${team(R0.club).name}`};
  return {coach:['🧢','Coach Max','ton entraîneur'],fam:['🏡','Ta famille','à la maison'],jour:['📰','Julie','journaliste de la Gazette'],pres:['🎩',S.pres?S.pres.name:'Le président','président du club'],scout:['🕵️','Sam','recruteur'],sel:['🦁','Coach Inès','sélectionneuse'],mate:['🙋','Léo','ton coéquipier']}[k]}
function carScene(id){const C=car(),H=heroP(),me=S.teams[0].name,R0=carRival(),rv=R0?R0.name:'',rc=R0?team(R0.club).name:'',hn=first(H),s=carSeason(),rk=C.rank;
  if(id==='debut')return {t:'Chapitre 1 · Le début de l’aventure',p:[['fam',`${hn}, aujourd’hui commence ta carrière de hockeyeur à ${me} ! On est fiers de toi.`],['coach','Ici, tout le monde commence en bas. Joue bien, aide l’équipe, et tu monteras.'],['me','Un jour, je serai la légende de ce club !'],['coach',`Alors au travail ! Tes objectifs de la saison sont dans « 📖 Ma carrière ».`]]};
  if(id==='rival0'&&R0)return {t:'Un rival se présente',p:[['jour',`Tout le monde parle de ${rv}, la star de ${rc}…`],['rival',`C’est toi, ${hn} ? On verra bien qui est le meilleur quand on se croisera.`],['me','…']],c:[['💪 Lui répondre sur le terrain','terrain'],['🤝 Lui serrer la main','main']]};
  if(id==='rival1'&&R0){const d=C.lastDuel||{};return {t:'Premier duel',p:[['rival',d.res==='w'?`Pas mal… mais ce n’était qu’un match.`:d.res==='l'?`Tu vois ? Je t’avais prévenu !`:'Match serré… on remettra ça.'],['coach',`Dans chaque match contre ${rc}, je compare ta note à celle de ${rv}. C’est votre « duel des stars ».`],['me',d.res==='l'?'La prochaine fois, je le battrai !':'Je ne vais rien lâcher !']]}}
  if(id==='rival2'&&R0){const h=C.h2h,lead=h.w>h.l,friend=C.ch.rival==='main';return {t:friend?'Du rival à l’ami':'Le grand rival',p:friend?[['rival',`${hn}… on se bat à chaque match, mais j’aime bien jouer contre toi. Tu me fais progresser.`],['me','Moi aussi ! On pourrait s’entraîner ensemble cet été ?'],['rival','Marché conclu ! Mais sur le terrain, je ne te ferai pas de cadeau 😉']]:[['jour',`Duels des stars : ${hn} ${h.w} – ${h.l} ${rv} (${h.d} égalité${h.d>1?'s':''}).`],['rival',lead?'Tu mènes… pour l’instant !':'Tu n’y arriveras jamais !'],['coach','Garde la tête froide : le meilleur joueur, c’est celui qui fait gagner l’équipe.']]}}
  if(id.startsWith('rank')){const k=+id.slice(4),R=CAR_RANKS[k];
    if(k===1)return {t:`${R.ic} ${R.n}`,p:[['coach',`${hn}, je te regarde depuis quelques matchs… Tu progresses vite !`],['mate','Bien joué ! Avec toi, on joue mieux.'],['me','Merci coach ! Je veux encore plus de temps de jeu.']]};
    if(k===2)return {t:`${R.ic} ${R.n}`,p:[['coach',`Voici ton maillot de titulaire, ${hn}. Tu commences tous les matchs maintenant.`],['fam','On l’accroche dans ta chambre ?'],['me','Titulaire à ' + me + ' ! Je n’y crois pas !']]};
    if(k===3)return {t:`${R.ic} ${R.n}`,p:[['jour',`${hn}, tu es devenu un joueur clé de ${me}. Une question pour la Gazette : c’est quoi ton secret ?`],['me','Euh…']],c:[['👥 « C’est grâce à toute l’équipe ! »','equipe'],['⭐ « Je m’entraîne plus que tout le monde ! »','moi']]};
    if(k===4)return {t:'Le brassard de capitaine',p:[['coach',`${hn}, l’équipe a besoin d’un capitaine. Je pense à toi. Mais c’est une grosse responsabilité : encourager, montrer l’exemple, même quand on perd.`],['mate','Vas-y, on te suit !'],['me','Capitaine…']],c:[['©️ J’accepte le brassard !','capOui'],['🎯 Pas encore, je veux d’abord progresser','capNon']]};
    if(k===5)return {t:`${R.ic} ${R.n}`,p:[['sel',`Bonjour ${hn} ! Je suis sélectionneuse de la province. Tes matchs ont été remarqués : tu es sélectionné pour le stage provincial !`],['fam','La province ! Tu te rends compte ?'],['me','Je vais représenter mon club !']]};
    if(k===6)return {t:`${R.ic} ${R.n}`,p:[['sel',`${hn}, tu fais partie des meilleurs jeunes du pays. Garde ce niveau : la sélection nationale te regarde.`],['jour','« Un futur Lion ? » titre la Gazette ce matin !'],['me','Un jour, je jouerai pour la Belgique !']]};
    if(k===7)return {t:`${R.ic} ${R.n}`,p:[['pres',`Mesdames et messieurs, ${hn} entre dans l’histoire de ${me} ! Son nom sera gravé au club-house.`],['fam','On a toujours cru en toi.'],['me','Merci à tous… et ce n’est pas fini !']]}}
  if(id.startsWith('bilan')){const ss=C.seasons[+id.slice(5)]||s,avg=ss.notes.length?(ss.notes.reduce((x,y)=>x+y,0)/ss.notes.length).toFixed(1):'—',ok=C.obj&&C.obj.ok;
    return {t:`Bilan de la saison ${id.slice(5)}`,p:[['jour',`${hn} cette saison : ${ss.g} but${ss.g>1?'s':''}, ${ss.a} passe${ss.a>1?'s':''} décisive${ss.a>1?'s':''}, note moyenne ${avg}, ${ss.motm} fois joueur du match.`],['coach',ok==null?'Belle saison !':ok===3?'Tous tes objectifs sont atteints. Exceptionnel !':ok?`${ok} objectif${ok>1?'s':''} sur 3 atteint${ok>1?'s':''} : continue comme ça !`:'Les objectifs n’étaient pas atteints, mais tu as appris. La saison prochaine sera la tienne.'],['me',`Mon rang : ${CAR_RANKS[C.rank].ic} ${carRankName(C.rank)}. Vivement la suite !`]]}}
  if(id.startsWith('offer')){const bc=carBigClub();if(bc==null)return null;const t=team(bc);return {t:'Un grand club frappe à la porte',p:[['scout',`Bonjour ${hn}, je travaille pour ${t.name}. On aimerait te voir jouer avec nous lors d’un match d’essai.`],['fam','C’est toi qui décides. On sera derrière toi.'],['mate',`Tu ne vas pas quitter ${me}, quand même ?`]],c:[['❤️ Je reste fidèle à mon club','reste'],['🔍 Je fais le match d’essai','essai']]}}
  if(id==='trialPost'){const T=C.trial||{};return {t:T.good?'Ils te veulent !':'Une belle expérience',p:T.good?[['scout',`Note de ${T.note} : impressionnant ! Le club voudrait que tu viennes la saison prochaine.`],['me',`Merci… mais mon cœur est à ${me}. Je reviens, et j’ai appris plein de choses !`],['coach','Content de te revoir. Et tu reviens plus fort !']]:[['scout',`Note de ${T.note}. Tu as du talent, reviens quand tu auras encore progressé.`],['me','J’ai vu comment jouent les grands clubs. Je vais travailler encore plus !'],['coach','C’est en jouant contre plus fort qu’on progresse. Bienvenue à la maison !']]}}
  return null}
function carChoice(id,v){const C=car(),H=heroP();C.done[id]=true;
  if(id==='rival0'){C.ch.rival=v;if(v==='main')S.players.forEach(p=>p.moral=clamp(moralOf(p)+4,10,100))}
  if(id==='rank3'){if(v==='equipe'){S.players.forEach(p=>p.moral=clamp(moralOf(p)+6,10,100));toast('👥 Toute l’équipe a lu la Gazette : moral en hausse !')}else{C.rep+=15;toast('⭐ +15 réputation… mais certains coéquipiers font la tête.');S.players.forEach(p=>{if(p.id!==S.hero&&R()<.4)p.moral=clamp(moralOf(p)-4,10,100)})}}
  if(id==='rank4'){C.ch.captain=v==='capOui';if(C.ch.captain){unlock('capitaine');toast('©️ Tu es capitaine ! Quand l’équipe gagne, tout le monde a plus de moral.')}else{H.pts=(H.pts||0)+1;toast('🎯 +1 point de talent pour progresser.')}}
  if(id.startsWith('offer')){if(v==='reste'){C.rep+=30;C.loyal=(C.loyal||0)+1;unlock('fidele');toast('❤️ +30 réputation : les supporters t’adorent !')}else{setTimeout(()=>carTrialStart(),300)}}
  save()}
function carSceneHTML(id,d){const P=d.p.map(([k,txt],i)=>{let c=null;try{c=carCast(k)}catch(e){c=null}if(!c)return '';const face=c.svg?`<span class="bdface">${c.svg}</span>`:`<span class="bdface em">${c[0]}</span>`,nm=c.svg?c.n:c[1],rl=c.svg?c.r:c[2];
    return `<div class="bdp ${k==='me'?'me':''}" style="animation-delay:${i*.5}s">${face}<div class="bdb"><b>${esc(nm)}</b><small>${esc(rl)}</small><p>${esc(txt)}</p></div></div>`}).join('');
  return `<div class="box mid fit scene bd" role="dialog" aria-modal="true" aria-label="Carrière"><p class="bdt">📖 ${esc(d.t)}</p><div class="bdgrid">${P}</div>
   <div class="row bdc" style="justify-content:flex-end;margin-top:10px">${d.c?d.c.map(([l,v])=>`<button class="btn go" data-act="carch" data-v="${id}|${v}">${esc(l)}</button>`).join(''):`<button class="btn go" data-act="carch" data-v="${id}|ok">Continuer ▶</button>`}</div></div>`}
function openCarScene(id,replay){let d=null,html='';try{d=carScene(id);if(d)html=carSceneHTML(id,d)}catch(e){console.warn('scène',id,e);d=null}if(!d||!html){car().done[id]=true;return false}const m=$('#modal');m.innerHTML=html;m.hidden=false;if(replay)m.querySelectorAll('[data-act="carch"]').forEach(b=>{b.dataset.act='carreplay'});try{SND.ding()}catch(e){}return true}
function carCheck(){try{carCheck0()}catch(e){console.warn(e)}}
function carCheck0(){if(!carOn()||ui.tab!=='club'||ui.match)return;const C=car();if(!C.q.length)return;if(navigator.webdriver&&!window.__carTest)return;
  setTimeout(()=>{const m=$('#modal');if(!m.hidden||ui.match||ui.tab!=='club'||document.querySelector('.cmk'))return;while(C.q.length){const id=C.q.shift();if(C.done[id])continue;if(openCarScene(id))break}save()},1400)}
/* ---------- match d'essai dans un grand club ---------- */
function carBigClub(){const ids=S.teams.map((t,i)=>i).filter(i=>i!==0&&S.teams[i]&&S.teams[i].div===0&&!S.teams[i].special);if(!ids.length)return null;return ids.sort((a,b)=>(team(b).att+team(b).def)-(team(a).att+team(a).def))[0]}
function carTrialStart(){const C=car(),H=heroP(),bc=carBigClub();if(!H||bc==null)return;const big=team(bc),others=S.teams.map((t,i)=>i).filter(i=>i!==0&&i!==bc&&S.teams[i].div===0&&!S.teams[i].special);const oppId=others.length?others[0]:bc;
  const team0=S.teams[0];S.carBak={lineup:S.lineup.slice(),squad:S.squad.slice(),name:team0.name,color:team0.color,en:Object.fromEntries(S.players.map(p=>[p.id,p.energy]))};
  const base=clamp(Math.round((big.att+big.def)/2)+4,55,88),gen=natGen('ct',NAMES,base,catOf()),used=new Set(S.players.map(p=>p.num));let num=60;const ids=[S.hero];H.energy=100;
  const need=[...NAT_POS];{const i=need.indexOf(H.pos);if(i>=0)need.splice(i,1);else need.splice(need.findIndex(x=>x!=='G'),1)}
  need.forEach((pos,i)=>{const g0=gen.find(x=>x.pos===pos&&!x.used)||gen[i];g0.used=true;while(used.has(num))num++;used.add(num);const g={...g0,pos,id:'carg_'+i,num,energy:100,goals:0,mins:0,apps:0,motm:0,hist:[],guest:true,moral:95};g.base={att:g.att,def:g.def,vit:g.vit,tech:g.tech};S.players.push(g);ids.push(g.id)});
  team0.name=big.name;team0.color=big.color;S.squad=ids.slice(0,SQUAD_MAX);S.lineup=autoLineup(S.squad);ensurePC();
  const o=team(oppId),tid=specialTeam('cartrial',o.name,o.color,4);
  ui.carGo=true;ui.carOpp=tid;C.trialClub=bc;closeModal();ui.tab='club';toast(`🔍 Match d’essai avec ${big.name} : montre-leur ce que tu sais faire !`);startMatch()}
function carRestore(){const b=S.carBak;if(!b)return;S.players=S.players.filter(p=>!String(p.id).startsWith('carg_'));S.teams[0].name=b.name;S.teams[0].color=b.color;S.lineup=b.lineup;S.squad=b.squad;S.players.forEach(p=>{if(b.en[p.id]!=null)p.energy=b.en[p.id]});S.carBak=null;ui.carGo=false;healthySquad()}
function carTrialEnd(M,win){const C=car(),h=M.h||{},hg=(M.scorers||[]).filter(id=>id===S.hero).length;h.g=hg;const note=heroNote(h);carRestore();
  const good=note>=7||(note>=6.5&&win);C.trial={note,good,win,s:S.season};C.trialDone=true;C.done['offer'+S.season]=true;const rep=good?60:20;C.rep+=rep;carSeason().rep+=rep;if(good){const H=heroP();H.pts=(H.pts||0)+1;unlock('essai')}
  const nk=carRankOf(C.rep);while(C.rank<nk){C.rank++;carQ('rank'+C.rank)}carQ('trialPost');save()}
/* ---------- page « Ma carrière » ---------- */
function openCareer(){if(!carOn())return;const C=car(),H=heroP(),k=C.rank,R=CAR_RANKS[k],N=CAR_RANKS[k+1],pct=N?Math.round((C.rep-R.r)/(N.r-R.r)*100):100,s=carSeason(),R0=carRival(),m=$('#modal');m.hidden=false;
  const ladder=CAR_RANKS.map((r,i)=>`<div class="carl ${i<=k?'on':''} ${i===k?'cur':''}"><i>${r.ic}</i><span>${esc(i===4&&C.ch.captain===false?r.alt:r.n)}</span><small>${r.r}</small></div>`).join('');
  const obj=(C.obj&&C.obj.s===S.season?C.obj.list:[]).map(o=>{const v=carObjVal(o),ok=v>=o.n;return `<div class="caro ${ok?'ok':''}"><span>${ok?'✅':'🎯'} ${esc(o.t)}</span><b>${o.k==='note'?(v?v.toFixed(1):'—'):v} / ${o.n}</b></div>`}).join('');
  const seasons=Object.entries(C.seasons).sort((a,b)=>b[0]-a[0]).map(([sn,x])=>`<tr><td>S${sn}</td><td>${x.m}</td><td>${x.g}</td><td>${x.a}</td><td>${x.notes.length?(x.notes.reduce((a,b)=>a+b,0)/x.notes.length).toFixed(1):'—'}</td><td>${x.motm}</td><td>+${x.rep}</td></tr>`).join('');
  const chapters=Object.keys(C.done).filter(id=>carScene(id)).map(id=>`<button class="btn sm" data-act="carscene" data-v="${id}">${esc(carScene(id).t)}</button>`).join(' ');
  m.innerHTML=`<div class="box mid fit car" role="dialog" aria-modal="true" aria-label="Ma carrière"><button class="mx" data-act="closeinfo" aria-label="Fermer">✕</button>
   <div class="carhead"><span class="carface">${capPortrait({...figOf(H),gk:false})}</span><div><h2 style="margin:0">📖 La carrière de ${esc(first(H)+uqTitle())}</h2><p class="carrank">${R.ic} ${esc(carRankName(k))}${C.ch.captain?' · ©️ capitaine':''}</p>
   <div class="carbar"><i style="width:${pct}%"></i></div><small>${N?`${C.rep} / ${N.r} de réputation → ${N.ic} ${esc(N.n)}`:`${C.rep} de réputation · sommet atteint !`}</small></div></div>
   <h3>🪜 L’échelle de la carrière</h3><div class="carladder">${ladder}</div>
   <h3>🎯 Objectifs de la saison ${S.season}</h3>${obj||'<p class="hint">Les objectifs arrivent au prochain match.</p>'}<p class="hint">Chaque objectif atteint en fin de saison : +40 de réputation.</p>
   ${R0?`<h3>⚔️ Ton rival</h3><div class="carriv"><span class="carface sm">${capPortrait(carRivalFig())}</span><div><b>${esc(R0.name)}</b> · capitaine de ${esc(team(R0.club).name)}<br>Duels des stars : <b>${C.h2h.w}</b> victoire${C.h2h.w>1?'s':''} · <b>${C.h2h.d}</b> nul${C.h2h.d>1?'s':''} · <b>${C.h2h.l}</b> défaite${C.h2h.l>1?'s':''}${C.lastDuel?`<br><small>Dernier duel : ${C.lastDuel.me} – ${C.lastDuel.him}</small>`:''}</div></div>`:''}
   <h3>📊 Saison par saison</h3><table class="cart"><tr><th></th><th>M</th><th>⚽</th><th>🅰️</th><th>Note</th><th>⭐</th><th>Rép.</th></tr>${seasons||'<tr><td colspan="7">Joue ton premier match !</td></tr>'}</table>
   ${chapters?`<h3>📚 Chapitres vécus</h3><div class="row" style="flex-wrap:wrap;gap:6px">${chapters}</div>`:''}
   <p class="hint">La réputation vient de tes matchs : note, buts, passes décisives, joueur du match, défis réussis, victoires… et des matchs contre ton rival.</p></div>`}
function carMiniHTML(){try{return carMiniHTML0()}catch(e){console.warn(e);return ''}}
function carMiniHTML0(){if(!carOn())return '';const C=car(),k=C.rank,R=CAR_RANKS[k],N=CAR_RANKS[k+1],pct=N?Math.round((C.rep-R.r)/(N.r-R.r)*100):100;
  return `<button class="carmini" data-act="carriere"><span>📖</span><div><b>Ma carrière : ${R.ic} ${esc(carRankName(k))}</b><div class="carbar"><i style="width:${pct}%"></i></div></div>${C.q.length?'<em>nouveau</em>':''}</button>`}
