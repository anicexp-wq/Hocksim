/* ======================= GRAND MÉNAGE : espaces rangés, nouveautés qui s'ouvrent au fil de la saison, tutoriel ======================= */
const progP=()=>S?(S.season-1)*14+S.round:0;
const HUBS={match:['⚽','Matchs & compétitions','Classement, coupe, amicaux, tournées'],train:['🎯','Entraînement','Séance de la semaine, gestes, leçons'],joueur:['⭐','Mon joueur','Look, talents, cartes, coffre'],club:['🏟️','Mon club','Magasin, rivaux, trophées, Gazette'],famille:['👨‍👩‍👧','Famille & vraie vie','Vrai match, groupe, famille, réglages']};
const FEAT=[
 {k:'classement',h:'match',ic:'🏆',n:'Classement & calendrier',d:'Ta division, tes matchs et le temps de jeu.',at:0,act:'hubtab',v:'classement'},
 {k:'coupe',h:'match',at:0,html:()=>S.cup?cupHTML():''},
 {k:'bannersM',h:'match',at:0,html:()=>[natBanner(),S.seasonDone?'':bossBannerHTML(),euroBannerHTML(),worldBannerHTML(),schoolBannerHTML()].join('')},
 {k:'daily',h:'match',ic:'📅',n:'Défi du jour',d:'Un scénario différent chaque jour.',at:1,act:'daily',badge:()=>{const d=(dailyRec().days||{})[dayKey()]||{};return d[SLOT]&&d[SLOT].ok?'✔ réussi':'nouveau'}},
 {k:'amical',h:'match',ic:'👬',n:'Match à 2',d:'En direct, à deux sur le même téléphone : l’un contre l’autre ou ensemble.',at:5,act:'amical'},
 {k:'coop',h:'match',ic:'👬',n:'Match des frères',d:'Joue avec le joueur ⭐ de l’autre partie.',at:5,act:'coop',show:()=>otherHero()&&S.heroMode&&!S.seasonDone},
 {k:'mini',h:'match',ic:'🧸',n:'Mini-hockey',d:'Un jeu tout simple pour les plus petits.',at:5,act:'mini'},
 {k:'tour',h:'match',ic:'🗺️',n:'Tournée mondiale',d:'Un pays toutes les 2 journées, des autocollants à gagner.',at:7,act:'tour'},
 {k:'dreamteam',h:'match',ic:'🌟',n:'Dream Team',d:'Tes plus belles cartes dans un match des étoiles.',at:8,act:'dreamteam'},
 {k:'semaine',h:'train',ic:'📅',n:'Entraînement de la semaine',d:'Un mini-jeu qui fait progresser l’équipe.',at:0,act:'hubtab',v:'train',badge:()=>S.trained?'':'à faire'},
 {k:'missions',h:'train',at:1,html:()=>missionsHTML()},
 {k:'lessons',h:'train',ic:'📺',n:'Leçons des pros',d:'Les gestes de base expliqués pas à pas.',at:0,act:'lessons'},
 {k:'atelier',h:'train',ic:'🏑',n:'Atelier des gestes',d:'Revers, slap, aérienne, tomahawk… au calme.',at:4,act:'atelier',show:()=>S.heroMode&&heroP()},
 {k:'tactic',h:'train',ic:'📋',n:'Tableau tactique',d:'Dessine ta combinaison à jouer en match.',at:4,act:'tactic'},
 {k:'reel',h:'train',at:3,html:()=>realHTML()},
 {k:'herocard',h:'joueur',at:0,html:()=>S.heroMode?heroCard():''},
 {k:'uniq',h:'joueur',ic:'🎖️',n:'Objets uniques',d:'Des objets à gagner par des exploits pour personnaliser ton joueur.',at:0,act:'uqopen',show:()=>S.heroMode&&!!heroP(),badge:()=>{const U=S.uniq;return U&&U.own?Object.keys(U.own).length+'/'+UQ.length:''}},
 {k:'carriere',h:'joueur',ic:'📖',n:'Ma carrière',d:'Ton rang, tes objectifs, ton rival et ton histoire.',at:0,act:'carriere',show:()=>carOn(),badge:()=>S.car&&Array.isArray(S.car.q)&&S.car.q.length?'nouveau':''},
 {k:'skills',h:'joueur',ic:'🌳',n:'Compétences',d:'Dribbleur, buteur, mur ou meneur ?',at:0,act:'skills',show:()=>S.heroMode&&heroP(),badge:()=>skAvail()?skAvail()+' pt à placer':''},
 {k:'look',h:'joueur',ic:'🎨',n:'Look et coup spécial',d:'Coiffure, crosse, célébration, cri de but…',at:0,act:'lookopen',show:()=>S.heroMode&&heroP()},
 {k:'talents',h:'joueur',ic:'🌳',n:'Talents',d:'Buteur, meneur ou roc : choisis ton style.',at:4,act:'talents',show:()=>S.heroMode&&heroP(),badge:()=>talPts()?talPts()+' point'+(talPts()>1?'s':''):''},
 {k:'cartes',h:'joueur',ic:'🃏',n:'Album de cartes',d:'Les cartes de tes joueurs, du bois à l’invincible.',at:1,act:'gopview',v:'album'},
 {k:'coll',h:'joueur',ic:'🎁',n:'Collection et pochettes',d:'Capitaines, blasons, légendes secrètes.',at:1,act:'gopview',v:'coll',badge:()=>S.packs>0?S.packs+' 🎁':''},
 {k:'stats',h:'joueur',ic:'📈',n:'Progression',d:'Les courbes de progrès de chaque joueur.',at:2,act:'gopview',v:'stats'},
 {k:'chest',h:'joueur',at:3,html:()=>chestHTML()},
 {k:'pres',h:'club',at:0,html:()=>presHTML()},
 {k:'gazette',h:'club',ic:'📰',n:'La Gazette',d:'Le journal du club après chaque match.',at:2,act:'gazgo',show:()=>(S.gazettes||[]).length},
 {k:'rivals',h:'club',ic:'⚔️',n:'Les rivaux',d:'Les capitaines adverses et leurs coups spéciaux.',at:2,act:'rivals'},
 {k:'trophies',h:'club',ic:'🏛️',n:'Salle des trophées',d:'Titres, records et badges.',at:2,act:'trophies'},
 {k:'vest',h:'club',ic:'🏠',n:'Mon vestiaire',d:'Posters, mascotte, trophées, déco…',at:1,act:'vest'},
 {k:'shop',h:'club',ic:'🛒',n:'Magasin du club',d:'Dépense tes pièces 🪙.',at:3,act:'shop',badge:()=>(S.coins||0)+' 🪙'},
 {k:'funny',h:'club',ic:'🎙️',n:'Commentateur',d:'Sérieux ou rigolo ?',at:3,act:'funny',badge:()=>S.funny?'rigolo':'sérieux'},
 {k:'mystery',h:'club',at:2,html:()=>mysteryHTML()},
 {k:'workshop',h:'club',ic:'🛠️',n:'Atelier de crosses',d:'Fabrique ta crosse pièce par pièce.',at:6,act:'workshop'},
 {k:'chant',h:'club',ic:'📣',n:'Chant des supporters',d:'Enregistre le chant que la tribune reprendra.',at:6,act:'chant'},
 {k:'secrets',h:'club',ic:'🔑',n:'Codes secrets',d:'Des indices se cachent dans le jeu…',at:6,act:'secrets'},
 {k:'badges',h:'club',at:2,html:()=>badgesHTML()},
 {k:'realm',h:'famille',ic:'🏟️',n:'Vrai match du week-end',d:'Un parent entre le vrai score : Gazette et récompenses.',at:0,act:'realm'},
 {k:'chat',h:'famille',ic:'💬',n:'Groupe de l’équipe',d:'Les messages des coéquipiers après les matchs.',at:0,act:'chat',badge:()=>S.chatU?S.chatU+' msg':''},
 {k:'family',h:'famille',ic:'👨‍👩‍👧‍👦',n:'Classement de la famille',d:'Qui est le champion de la maison ce mois-ci ?',at:0,act:'family'},
 {k:'saga',h:'famille',ic:'📖',n:'Mes aventures',d:'Les histoires à choix déjà vécues.',at:8,act:'sagahist',show:()=>(S.saga&&S.saga.hist||[]).length},
 {k:'rules',h:'famille',at:0,html:()=>`<details class="panel hubrules"><summary><b>📜 Les règles ${catOf()}</b></summary>${RULES()}</details>`},
 {k:'backup',h:'famille',ic:'💾',n:'Sauvegarde',d:'Garde une copie de tes parties.',at:0,act:'backup'},
 {k:'settings',h:'famille',ic:'⚙️',n:'Réglages',d:'Son, difficulté, moteur de match, temps d’écran…',at:0,act:'settings'},
 {k:'reset',h:'famille',ic:'🗑️',n:'Recommencer une partie',d:'Efface cette partie '+'(attention !)',at:0,act:'reset'}];
const featOn=f=>(progP()>=f.at||TEST&&S&&S.tAll)&&(!f.show||f.show());
function featsNew(){S.seenF=S.seenF||{};return FEAT.filter(f=>f.n&&progP()>=f.at&&(!f.show||f.show())&&!S.seenF[f.k])}
function hubsMigrate(){if(!S||S.uiv)return;S.uiv=1;S.seenF={};S.openF={};FEAT.forEach(f=>{if(progP()>=f.at){S.seenF[f.k]=1;S.openF[f.k]=1}});S.cm={club:1,match:1,team:1,train:1}}
function hubBadge(h){const L=FEAT.filter(f=>f.h===h&&featOn(f));const nw=L.filter(f=>f.n&&!(S.openF||{})[f.k]).length;
  const act=h==='famille'?(S.chatU||0):h==='joueur'?((S.packs||0)>0||(heroP()&&heroP().pts>0)||talPts()>0?1:0):h==='train'?(S.trained?0:1):0;
  return nw?`<em class="newp">NOUVEAU</em>`:act?`<i class="hdot">${h==='famille'?S.chatU:'!'}</i>`:''}
function hubGridHTML(){return `<div class="hubgrid">${Object.entries(HUBS).map(([k,[ic,n,d]])=>`<button class="hubt" data-act="hub" data-v="${k}"><span class="hic">${ic}</span><b>${n}</b><small>${d}</small>${hubBadge(k)}</button>`).join('')}</div>`}
function openHub(h){const [ic,n]=HUBS[h],P=progP(),m=$('#modal');S.openF=S.openF||{};S.seenF=S.seenF||{};
  const items=FEAT.filter(f=>f.h===h&&(!f.show||f.show()));
  const body=items.map(f=>{if(P<f.at&&!(TEST&&S.tAll)){const j=f.at-P;return f.n?`<div class="hubi lock"><span>🔒</span><div><b>${esc(f.n)}</b><small>S’ouvre dans ${j} journée${j>1?'s':''}</small></div></div>`:''}
    const nw=f.n&&!S.openF[f.k];S.openF[f.k]=1;S.seenF[f.k]=1;
    if(f.html){const hh=f.html();return hh?`<div class="hubblk">${hh}</div>`:''}
    const bd=f.badge?f.badge():'';return `<button class="hubi" data-act="${f.act}"${f.v?` data-v="${f.v}"`:''}><span>${f.ic}</span><div><b>${esc(f.n)}${nw?' <em class="newp">NOUVEAU</em>':''}</b><small>${esc(f.d)}</small></div>${bd?`<i class="hbd">${esc(String(bd))}</i>`:''}</button>`}).join('');
  save();m.hidden=false;m.innerHTML=`<div class="box mid fit hubbox" role="dialog" aria-modal="true" aria-label="${esc(n)}"><div class="row" style="justify-content:space-between;flex:none"><h2>${ic} ${esc(n)}</h2><button class="btn go" data-act="hubclose">Fermer</button></div><div class="hubl">${body}</div></div>`}
function clubTodo(){const pk=S.packs>0?`<button class="btn go packcta" data-act="packopen">🎁 ${S.packs} pochette${S.packs>1?'s':''} de cartes à ouvrir !</button>`:'';
  const b=[S.seasonDone?'':bossBannerHTML(),euroBannerHTML(),worldBannerHTML(),mysteryHTML(),schoolBannerHTML(),eventBannerHTML()].filter(Boolean).slice(0,2).join('');return pk+b}
function heroMini(){const H=S.heroMode&&heroP();if(!H)return '';const L=lvlOf(H),cur=(H.xp||0)-xpFor(L),need=xpFor(L+1)-xpFor(L),pts=(H.pts||0)+talPts();
  return `<button class="heromini" data-act="hub" data-v="joueur"><span class="num">${H.num}</span><span><b>⭐ ${esc(first(H))}</b> · niveau ${L}<i class="xpm"><b style="width:${Math.round(cur/need*100)}%"></b></i></span>${pts?`<em class="newp">${pts} point${pts>1?'s':''} à donner</em>`:''}</button>`}
function unlockPopup(){if(ui.match||!$('#modal').hidden||(navigator.webdriver&&!/story/.test(location.search)))return;const L=featsNew();if(!L.length)return;L.forEach(f=>S.seenF[f.k]=1);save();
  const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="box small" role="dialog" aria-modal="true"><h2>🎉 Nouveau dans ton club !</h2>${L.map(f=>`<div class="hubi"><span>${f.ic}</span><div><b>${esc(f.n)}</b><small>${esc(f.d)}</small></div></div>`).join('')}<p class="hint">Tu le trouves dans « ${HUBS[L[0].h][0]} ${HUBS[L[0].h][1]} ».</p><div class="row" style="justify-content:flex-end"><button class="btn" data-act="closeinfo">Plus tard</button><button class="btn go" data-act="hub" data-v="${L[0].h}">Voir !</button></div></div>`;SND.fanfare&&SND.fanfare()}
/* ---------- tutoriel : bulles du coach ---------- */
const CM={club:[['.hero [data-act="play"]','⚽ Voici ton prochain match. Quand tu es prêt, touche « Jouer le match » !'],['.heromini','⭐ Ton joueur : son niveau monte avec les matchs. Touche-le pour voir son look, ses talents et ses cartes.'],['.hubgrid','📦 Tout le reste du jeu est rangé ici, en 5 espaces. De nouvelles choses s’ouvriront au fil de la saison : guette l’étiquette NOUVEAU !'],['#nav','👇 En bas : ton équipe, tes joueurs, l’entraînement de la semaine et le classement.']],
 match:[['.cwrap','🎮 Le match se joue en direct : regarde la balle et les joueurs bouger. Quand ton joueur ⭐ a une belle occasion, le jeu s’arrête pour que TU choisisses !'],['.momw','📊 La barre d’élan : quand elle se remplit, c’est un TEMPS FORT pour ton équipe.'],['#orders','📣 Tes consignes de coach : Pressez, Tirez, Gardez la balle, Tous en défense.'],['#callb','🙋 « Ici ! » : ton joueur ⭐ demande la balle. Mais attention, si tu appelles trop souvent, la défense le devine !'],['.ostyle','💡 Le style de l’adversaire : touche-le pour savoir comment le contrer.']],
 team:[['.pitch','👆 Touche un joueur sur le terrain, puis un joueur de la liste pour les échanger. Le cercle jaune ou rouge = joueur fatigué.']],
 train:[['.atlcta','🏑 L’atelier des gestes : entraîne les gestes de ton joueur ⭐ au calme pour mieux les réussir en match.']]};
function coachMaybe(k){if(!S||(S.cm||{})[k]||(navigator.webdriver&&!/story/.test(location.search)))return;if(k!=='match'&&(!$('#modal').hidden||ui.match))return;
  const steps=CM[k].filter(([sel])=>{const e=$(sel);return e&&e.getBoundingClientRect().width>0});if(!steps.length)return;S.cm=S.cm||{};S.cm[k]=1;save();
  const M=k==='match'?ui.match:null;let wasRun=false;if(M){wasRun=M.running;M.running=false;clearTimeout(ui.timer)}
  let i=0;const el=document.createElement('div');el.className='cmk';document.body.appendChild(el);
  const end=()=>{el.remove();if(M&&ui.match===M&&!M.done&&wasRun){M.running=true;ui.timer=setTimeout(loop,300)}};
  const show=()=>{const [sel,txt]=steps[i],t=$(sel);if(!t){i++;if(i<steps.length)show();else end();return}t.scrollIntoView({block:'nearest'});const r=t.getBoundingClientRect(),pad=6,below=r.top<innerHeight*.5;
    el.innerHTML=`<div class="cmhole" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px"></div><div class="cmbub" style="${below?`top:${Math.min(innerHeight-170,r.bottom+14)}px`:`bottom:${Math.min(innerHeight-170,innerHeight-r.top+14)}px`}"><span class="cmav">🧢</span><p><b>Max, ton coach adjoint</b><br>${esc(txt)}</p><div class="row" style="justify-content:space-between"><button class="btn sm" id="cmskip">Passer</button><span class="hint">${i+1}/${steps.length}</span><button class="btn go sm" id="cmnext">${i<steps.length-1?'Suivant ▶':'C’est compris !'}</button></div></div>`;
    el.querySelector('#cmnext').onclick=()=>{i++;i<steps.length?show():end()};el.querySelector('#cmskip').onclick=end;if(readOn&&readOn()&&SND.say)SND.say(txt.replace(/[^\p{L}\p{N} ,.’'!?:-]/gu,''),true)};
  show()}

/* ---------- actions ---------- */
document.addEventListener('change',e=>{
  if(e.target&&e.target.id==='specname'){S.heroSpec=S.heroSpec||{};S.heroSpec.name=e.target.value.slice(0,22);save();toast(`⚡ Coup spécial : ${heroSpec().name}`);return}
  if(e.target&&e.target.id==='statsel'){ui.statP=e.target.value;render();return}
  const st=e.target.closest('select[data-set]');
  if(st){const k=st.dataset.set,v=st.value;S[k]=v;if(k==='form'){S.lineup=autoLineup(S.lineup);ensurePC()}
    if(ui.match&&k==='style')say(ui.match.shownMin||0,`Le coach change de tactique : « ${STYLES[v].name} ».`,'info');
    ui.pick=null;refreshEditor();return}
  const s=e.target.closest('select[data-pc]'); if(!s) return;
  const k=s.dataset.pc;
  if(k.startsWith('def')){const i=+k.slice(3),j=S.pc.def.indexOf(s.value);if(j>=0&&j!==i)S.pc.def[j]=S.pc.def[i];S.pc.def[i]=s.value}
  else{const other=['push','stop','shoot'].find(x=>x!==k&&S.pc[x]===s.value);if(other)S.pc[other]=S.pc[k];S.pc[k]=s.value}
  if(!ui.match)save(); refreshEditor();
});
document.addEventListener('click',e=>{
  if(e.target.closest('.btn,nav button'))SND.click();
  const b=e.target.closest('[data-act]'); if(!b) return;
  const a=b.dataset.act, v=b.dataset.v;
  if(a==='tab'){ui.tab=v;ui.pick=null;render();window.scrollTo(0,0)}
  else if(a==='play') startMatch();
  else if(a==='slot'){
    const i=+b.dataset.i;
    if(ui.pick&&ui.pick.t==='pl'){place(i,ui.pick.id);ui.pick=null}
    else if(ui.pick&&ui.pick.t==='slot'&&ui.pick.i!==i){[S.lineup[i],S.lineup[ui.pick.i]]=[S.lineup[ui.pick.i],S.lineup[i]];ui.pick=null}
    else ui.pick=ui.pick&&ui.pick.t==='slot'&&ui.pick.i===i?null:{t:'slot',i};
    if(!ui.match)save(); refreshEditor();
  }
  else if(a==='pl'){
    const id=b.dataset.id;
    if(ui.pick&&ui.pick.t==='slot'){place(ui.pick.i,id);ui.pick=null}
    else if(ui.pick&&ui.pick.t==='pl'&&ui.pick.id!==id){const i=S.lineup.indexOf(id),j=S.lineup.indexOf(ui.pick.id);
      if(i>=0&&j<0)place(i,ui.pick.id); else if(j>=0&&i<0)place(j,id); else if(i>=0&&j>=0)[S.lineup[i],S.lineup[j]]=[S.lineup[j],S.lineup[i]]; ui.pick=null}
    else ui.pick=ui.pick&&ui.pick.id===id?null:{t:'pl',id};
    if(!ui.match)save(); refreshEditor();
  }
  else if(a==='sq'){
    const id=b.dataset.id;
    if(!S.squad.includes(id)&&injOf(byId(id))){toast(`🩹 ${first(byId(id))} est blessé : il ne peut pas jouer.`);return}
    if(S.squad.includes(id)){
      if(S.lineup.includes(id)) ui.msg=`${first(byId(id))} est sur le terrain : remplace-le d’abord avant de le retirer de la feuille.`;
      else S.squad=S.squad.filter(x=>x!==id);
    } else if(S.squad.length>=SQUAD_MAX) ui.msg=`La feuille de match est complète (${SQUAD_MAX} joueurs maximum).`;
    else S.squad.push(id);
    ensurePC(); save(); refreshEditor();
  }
  else if(a==='autosquad'){S.squad=autoSquad();S.lineup=autoLineup(S.squad);S.pc=autoPC();ui.pick=null;save();refreshEditor()}
  else if(a==='form'){S.form=v;S.lineup=autoLineup(S.lineup);ui.pick=null;if(!ui.match)save();refreshEditor()}
  else if(a==='style'){S.style=v;if(ui.match){updateMatchView();if($('#editor'))refreshEditor();say(ui.match.shownMin||0,`Le coach change de tactique : « ${STYLES[v].name} ».`,'info')}else{save();refreshEditor()}}
  else if(a==='press'){S.press=v;if(!ui.match)save();refreshEditor()}
  else if(a==='auto'){S.lineup=autoLineup(S.squad);ui.pick=null;if(!ui.match)save();refreshEditor()}
  else if(a==='train') openTraining(v);
  else if(a==='info') openPlayer(b.dataset.id);
  else if(a==='closeinfo') closeModal();
  else if(a==='autosub'){S.autoSub=v;if(ui.match){const el=$('#autoSeg');if(el)el.innerHTML=autoSubSeg();if($('#editor'))refreshEditor();say(ui.match.shownMin||0,`Changements automatiques : ${AUTOSUB[v][0].toLowerCase()}.`,'info')}else{save();refreshEditor()}}
  else if(a==='pause'){if(ui.match&&!ui.match.done&&!ui.hm&&!PCG)openBreak('pause')}
  else if(a==='pclive'){S.pcLive=v==='1';save();refreshEditor()}
  else if(/^test/.test(a)&&testClick(a,v)){}
  else if(a==='slot-sw'){switchSlot(v)}
  else if(a==='pview'){ui.pview=v;render()}
  else if(a==='gstyle'){if(STYLE===v)return;const inLook=!!$('.lookbox');const inSet=!!$('#modal .box[aria-label="Réglages"]');setStyle(v);L3.roster=null;render();if(inLook)openLook();else if(inSet)openSettings();toast(v==='manga'?'⚡ Style manga activé':v==='cartoon'?'🎨 Style cartoon activé':'🖍️ Style classique activé')}
  else if(a==='order'){giveOrder(v)}
  else if(a==='chant'){openChant()}
  else if(a==='crec'){recChant()}
  else if(a==='cplay'){SND.chant(true)}
  else if(a==='cdel'){delete S.chant;save();openChant()}
  else if(a==='con'){S.chantOn=v==='1';save();openChant()}
  else if(a==='scene'){const [id,x]=v.split('|');sceneDone(id,x)}
  else if(a==='storyoff'){if(confirm('Couper le mode histoire pour cette partie ?')){S.storyOff=true;save();closeModal()}}
  else if(a==='trophies'){openTrophies()}
  else if(a==='talents'){openTalents()}
  else if(a==='family'){openFamily()}
  else if(a==='callball'){callBall()}
  else if(a==='hub'){openHub(v)}
  else if(a==='hubclose'){closeModal();render()}
  else if(a==='hubtab'){closeModal();ui.tab=v;render();window.scrollTo(0,0)}
  else if(a==='gopview'){closeModal();ui.tab='joueurs';ui.pview=v;render();window.scrollTo(0,0)}
  else if(a==='cmreset'){S.cm={};save();toast('🧢 Max te remontrera tout au prochain écran !');closeModal();render()}
  else if(a==='atelier'){openAtelier()}
  else if(a==='atlgo'){atlStart(v)}
  else if(a==='atlnext'){atlRound()}
  else if(a==='atlreal'){atlReal(v)}
  else if(a==='atlrealok'){atlRealOk(v)}
  else if(a==='ostip'){const M=ui.match;if(M&&M.ostyle){const s=OSTY[M.ostyle];toast(`${s.ic} ${s.n} : ${s.cnt(M)?'bien contré ✅':'conseil → '+s.tip}`)}}
  else if(a==='realm'){openRealMatch()}
  else if(a==='rmstep'){rmStepDo(v)}
  else if(a==='rmsave'){rmSave()}
  else if(a==='chat'){openChat()}
  else if(a==='chatrep'){chatReply(v)}
  else if(a==='dreamteam'){openDreamTeam()}
  else if(a==='dreamsel'){S.dreamSel=S.dreamSel||[];if(S.dreamSel.includes(v))S.dreamSel=S.dreamSel.filter(x=>x!==v);else if(S.dreamSel.length<4)S.dreamSel.push(v);else toast('4 stars maximum');save();openDreamTeam()}
  else if(a==='dreamgo'){dreamTeamStart()}
  else if(a==='sagach'){sagaChoose(+v)}
  else if(a==='sagahist'){const md=$('#modal');md.hidden=false;md.innerHTML=`<div class="box small"><h2>📖 Mes aventures</h2>${(S.saga.hist||[]).map(h=>`<p>📖 Aventure ${h.arc} : <b>${esc(sagaFill(h.t))}</b></p>`).join('')}<div class="row" style="justify-content:flex-end"><button class="btn go" data-act="closeinfo">Fermer</button></div></div>`}
  else if(a==='benchin'){benchIn(b.dataset.id)}
  else if(a==='setread'){S.readAloud=v==='1';save();openSettings()}
  else if(a==='mystery'){openMystery()}
  else if(a==='riddle'){openRiddle()}
  else if(a==='accuse'){accuse(+v)}
  else if(a==='setgyro'){if(v==='1'){gyroEnable().then(()=>openSettings())}else{S.gyro=false;save();openSettings()}}
  else if(a==='setvctl'){S.voiceCtl=v==='1';save();openSettings()}
  else if(a==='shout'){shoutBtn()}
  else if(a==='coop'){coopStart()}
  else if(a==='tour'){openTour()}
  else if(a==='tourgo'){ui.tourOpp=tourOpp();ui.tourGo=true;closeModal();ui.tab='club';startMatch()}
  else if(a==='workshop'){openWorkshop()}
  else if(a==='stk'){const c=stickCfg();c[b.dataset.k]=v;const H=heroP();if(H){const L=lookOf(H);L.stick=PARTS.shaft.find(x=>x[0]===c.shaft)[2];L.grip=PARTS.grip.find(x=>x[0]===c.grip)[2];L.bow=c.bow}save();openWorkshop()}
  else if(a==='buypart'){if((S.coins||0)<80){toast('Pas assez de pièces 🪙');return}const pd=partDrop();if(!pd){toast('Tu as déjà toutes les pièces !');return}S.coins-=80;save();toast('🛠️ Nouvelle pièce : '+pd);openWorkshop()}
  else if(a==='talbuy'){S.talents=S.talents||{};if(talPts()>0){S.talents[v]=1;save();SND.ding()}openTalents()}
  else if(a==='schoolgo'){if(!S.schoolT||S.schoolT.season!==S.season)schoolCreate();ui.schoolGo=true;closeModal();ui.tab='club';startMatch()}
  else if(a==='duelgo'){openDuel(+v)}
  else if(a==='mini'){openMini()}
  else if(a==='chestopen'){chestOpen()}
  else if(a==='shop'){openShop()}
  else if(a==='buy'){buy(v)}
  else if(a==='shoptog'){S[v]=!S[v];save();openShop()}
  else if(a==='lessons'){openLessons()}
  else if(a==='lesson'){showLesson(v)}
  else if(a==='tactic'){openTactic()}
  else if(a==='combi'){useCombi()}
  else if(a==='realok'){realOk()}
  else if(a==='setvoice'){S.voice=v;save();SND.say&&SND.say('Bonjour, je suis ton commentateur !',true);openSettings()}
  else if(a==='trfyes'){trfYes(+v)}
  else if(a==='trfno'){closeModal()}
  else if(a==='trfsell'){trfSell(v)}
  else if(a==='settings'){openSettings()}
  else if(a==='setdiff'){S.diffMode=v;save();openSettings()}
  else if(a==='setsnd'){SND.unlock&&SND.unlock();SND.setLevel(+v);typeof sndRefresh==='function'&&sndRefresh();openSettings()}
  else if(a==='setfun'){S.funny=v==='1';save();openSettings()}
  else if(a==='setv3'){if(v==='gl'){g3Set(true);l3Set(true)}else{g3Set(false);l3Set(v==='1')}openSettings()}
  else if(a==='settv'){tvSet(v==='1');openSettings()}
  else if(a==='setcam'){L3.mode=v;try{LS.setItem('hmj-cam',v)}catch(e){}openSettings()}
  else if(a==='setlite'){L3.lite=v==='1';openSettings()}
  else if(a==='setstory'){S.storyOff=v==='0';save();openSettings()}
  else if(a==='setchant'){S.chantOn=v==='1';save();openSettings()}
  else if(a==='setengine'){S.engine=v;save();openSettings()}
  else if(a==='setlsv'){S.lsView=v;save();L3.cam2=null;openSettings()}
  else if(a==='setpzoom'){S.fsZoom=+v;save();L3.cam2=null;openSettings()}
  else if(a==='setpilot'){S.pilot=v!=='off';save();openSettings()}
  else if(a==='setadapt'){S.adaptOn=v!=='off';save();openSettings()}
  else if(a==='setctd'){S.ctd=v;save();openSettings()}
  else if(a==='settips'){S.tipsOff=v==='0';save();openSettings()}
  else if(a==='tipsreset'){S.tips={};S.tipsOff=false;save();toast('💡 Les astuces réapparaîtront au fil du jeu');openSettings()}
  else if(a==='setlim'){if(scrG().code&&parOpen()){const [k,l]=v.split(':');if(SLOTS[k])scrSet({slot:k,lim:+l})}else toast('🔒 Il faut le code parent');openSettings()}
  else if(a==='paropen'){if(parOk(($('#popen')||{}).value||'',scrG().code))PAR_T=Date.now()+12e4;openSettings()}
  else if(a==='parclose'){PAR_T=0;openSettings()}
  else if(a==='setcode'){const c=($('#pcode')||{}).value||'';if(scrG().code&&!parOpen())toast('🔒 Il faut d’abord l’ancien code');else if(/^\d{4}$/.test(c)){scrSet({code:c});PAR_T=Date.now()+12e4;toast('🔒 Code parent enregistré')}else toast('Le code doit avoir 4 chiffres');openSettings()}
  else if(a==='cset'){S.heroSpec=S.heroSpec||{};const c=S.heroSpec.custom=S.heroSpec.custom||{};const k=b.dataset.k;c[k]=k==='on'?v==='1':v;if(k==='on'&&c.on&&!c.path){c.path='lob';c.trail='fire';c.col='#ff5a7a'}save();openLook()}
  else if(a==='ctest'){const sp=heroSpec();if(sp)cutIn({...figOf(heroP()),gk:false},false,'',()=>{},{only:[2],fx:fxRec(sp),ono:sp.name.toUpperCase()+' !'})}
  else if(a==='funny'){S.funny=!S.funny;save();render();toast(S.funny?'🎙️ Commentateur rigolo activé !':'🎙️ Commentateur sérieux')}
  else if(a==='secrets'){openSecrets()}
  else if(a==='secok'){trySecret()}
  else if(a==='sectog'){S[v]=!S[v];if(v==='evHal'&&S[v])S.evNoel=false;if(v==='evNoel'&&S[v])S.evHal=false;save();openSecrets()}
  else if(a==='packopen'){openPack()}
  else if(a==='packtrade'){packTrade()}
  else if(a==='cardtrade'){cardTrade(v)}
  else if(a==='carddone'){closeModal();render()}
  else if(a==='encyfx'){encyFX(v)}
  else if(a==='boss'){ui.bossGo=true;closeModal();ui.tab='club';startMatch()}
  else if(a==='soin'){openSoin(b.dataset.id)}
  else if(a==='recruit'){recruitPick(+v)}
  else if(a==='hspec2'){S.heroSpec=S.heroSpec||{};S.heroSpec.k2=v;save();openLook()}
  else if(a==='looktab'){ui.lookTab=v;openLook()}
  else if(a==='joytog'){S.joy=!joyOn();save();b.textContent=joyOn()?'🎮':'🔘';toast(joyOn()?'🎮 Actions au joystick':'🔘 Actions avec boutons')}
  else if(a==='lookrand'){lookRandom()}
  else if(a==='rivals'){openRivals()}
  else if(a==='hspec'){const H=heroP();if(H){S.heroSpec=S.heroSpec||{};S.heroSpec.k=v;save();openLook()}}
  else if(a==='v3'){l3Set(!L3.on)}
  else if(a==='fsm'){FS.off=false;fsEnter(true)}
  else if(a==='cam3'){const ks=Object.keys(CAMS);L3.mode=ks[(ks.indexOf(L3.mode)+1)%ks.length];try{LS.setItem('hmj-cam',L3.mode)}catch(e){}b.textContent=CAMS[L3.mode][0];toast(`${CAMS[L3.mode][0]} ${CAMS[L3.mode][1]}`)}
  else if(a==='vrec'){recVoice()}
  else if(a==='vplay'){const H=heroP();if(H&&H.look&&H.look.voice)SND.playVoice(H.look.voice)}
  else if(a==='vdel'){const H=heroP();if(H&&H.look){delete H.look.voice;save();openLook()}}
  else if(a==='gazgo'){if(ui.match&&ui.match.done){SND.crowd(false);closeModal();ui.match=null;ui.tab='club';render();window.scrollTo(0,0)}openGazette(v!=null&&v!==''?+v:null)}
  else if(a==='gazsave'){saveGazette()}
  else if(a==='natopen'){openNat()}
  else if(a==='natplay'){startNat()}
  else if(a==='natback'){if(D)clearTimeout(D.timer);duoCloseSheet();D=null;closeModal();ui.tab='club';render();if(S.nat&&S.nat.status!=='done')openNat()}
  else if(a==='card'){openCard(b.dataset.id)}
  else if(a==='snd'){SND.unlock();sndPanel()}
  else if(a==='sndlv'){SND.unlock();SND.setLevel(+v);sndRefresh();if(+v>0)SND.ding()}
  else if(a==='sndvoice'){SND.setVoice(!SND.cfg.voice);sndRefresh();SND.say('Commentateur activé !',true)}
  else if(a==='sndclose'){const p=$('#sndPop');if(p)p.remove()}
  else if(a==='look'){const H=heroP();if(H){const L=lookOf(H),k=b.dataset.k;L[k]=['hair','hc','skin','eye','head','eyeS'].includes(k)?+v:k==='freck'||k==='blush'?v==='true':v;unlock(k==='celeb'?'celeb':'style');save();render();openLook()}}
  else if(a==='lookopen'){openLook()}
  else if(a==='carriere'){openCareer()}
  else if(a==='uqopen'){openUniq()}
  else if(a==='refopen'){openRef()}
  else if(a==='refgo'){refStart(v)}
  else if(a==='reffiche'){refFiche(v)}
  else if(a==='refdip'){refDiploma(v)}
  else if(a==='refwh'){refWhistle('wh')}
  else if(a==='refadv'){refWhistle('adv')}
  else if(a==='refdec'){refDec(v)}
  else if(a==='refcard'){refCard(v)}
  else if(a==='refgest'){refGest(v)}
  else if(a==='refnext'){refNext()}
  else if(a==='complexe'){openComplex()}
  else if(a==='ivans'){ivAnswer(v)}
  else if(a==='ivskip'){ui.ivPend=null;closeModal()}
  else if(a==='spopen'){openSponsors()}
  else if(a==='spsign'){spSign(v)}
  else if(a==='ccopen'){openCC()}
  else if(a==='gkopen'){openGK()}
  else if(a==='gkgo'){gkStart(v)}
  else if(a==='inopen'){openIndoor()}
  else if(a==='ingo'){inCreate();openIndoor()}
  else if(a==='inplay'){inPlay()}
  else if(a==='qzopen'){openQuiz()}
  else if(a==='qzgo'){qzStart(v)}
  else if(a==='qzans'){qzAns(v)}
  else if(a==='qznext'){qzNext()}
  else if(a==='rcopen'){openRealCard()}
  else if(a==='rcsave'){rcSave()}
  else if(a==='wuopen'){openWarmup()}
  else if(a==='wugo'){wuStart()}
  else if(a==='wupause'){if(WUS){WUS.pause=!WUS.pause;const b=$('#wup');if(b)b.textContent=WUS.pause?'▶️ Reprendre':'⏸ Pause'}}
  else if(a==='wuskip'){if(WUS)WUS.t=0}
  else if(a==='anopen'){openAnthem()}
  else if(a==='anplay'){anAct('play')}
  else if(a==='anclear'){anAct('clear')}
  else if(a==='anpre'){anAct('pre',v)}
  else if(a==='aninst'){anAct('inst',v)}
  else if(a==='ansave'){anAct('save')}
  else if(a==='anclose'){anAct('close')}
  else if(a==='tcplay'){tcAct('play',v)}
  else if(a==='tcnew'){tcAct('new')}
  else if(a==='tcmode'){tcAct('mode',v)}
  else if(a==='tcclear'){tcAct('clear')}
  else if(a==='tcsave'){tcAct('save')}
  else if(a==='famcup'){openFamCup()}
  else if(a==='fcplay'){fcPlay(v)}
  else if(a==='wnopen'){openNations()}
  else if(a==='wnpick'){wnPick(v)}
  else if(a==='wnplay'){wnPlay()}
  else if(a==='wncont'){const f=ui.wnThen;ui.wnThen=null;closeModal();if(f)f();else openNations()}
  else if(a==='albopen'){openAlbum()}
  else if(a==='albsea'){openAlbum(+v)}
  else if(a==='albfilt'){ALB.filt=v;openAlbum()}
  else if(a==='albview'){albView(v)}
  else if(a==='albfav'){albFav(v)}
  else if(a==='albdel'){albDelete(v)}
  else if(a==='albshare'){albShare(v)}
  else if(a==='albposter'){albPoster()}
  else if(a==='albpshare'){if(ALB.poster)albShareBlob(ALB.poster,'poster-saison.jpg')}
  else if(a==='cbsel'){openComplex(v)}
  else if(a==='cbup'){clubUp(v)}
  else if(a==='cbnight'){clubS().night=v==='1';save();openComplex('lights')}
  else if(a==='mascopen'){openMascot()}
  else if(a==='mascadopt'){mascAct('adopt',v)}
  else if(a==='maschug'){mascAct('hug')}
  else if(a==='mascfeed'){mascAct('feed')}
  else if(a==='mascdance'){mascAct('dance')}
  else if(a==='mascname'){mascAct('name')}
  else if(a==='refreplay'){refReplay()}
  else if(a==='fpopen'){openFairPlay()}
  else if(a==='setump'){S.umpOff=v==='0';save();openSettings()}
  else if(a==='setfp'){S.fpOff=v==='0';save();openSettings()}
  else if(a==='uqeq'){const [sl,id]=v.split('|');const U=uqS();if(id)U.eq[sl]=id;else delete U.eq[sl];save();L3.roster=null;openUniq()}
  else if(a==='carscene'){openCarScene(v,true)}
  else if(a==='carreplay'){openCareer()}
  else if(a==='carch'){const [id,val]=v.split('|');carChoice(id,val);closeModal();render();if(ui.tab==='club')carCheck()}
  else if(a==='skills'){openSkills()}
  else if(a==='daily'){openDaily()}
  else if(a==='dailygo'){dailyGo()}
  else if(a==='vctog'){vcToggle();b.textContent=S.voiceCtl?'🎙️':'🔇'}
  else if(a==='skup'){if(skAvail()>0&&skL(v)<SKMAX){S.sk=S.sk||{};S.sk[v]=(S.sk[v]||0)+1;save();SND.ding();openSkills()}}
  else if(a==='skreset'){S.sk={};save();openSkills()}
  else if(a==='vest'){openVest()}
  else if(a==='vtab'){openVest(v)}
  else if(a==='vbuy'){vestBuy(b.dataset.c,v)}
  else if(a==='setcom'){S.comLvl=+v;S.comLive=+v>0;save();openSettings()}
  else if(/^(amical$|vs)/.test(a)&&vsClick(a,v)){}
  else if(a==='dstart'){if(D)clearTimeout(D.timer);duoCloseSheet();startDuo()}
  else if(a==='dexit'){duoExit()}
  else if(a==='dquit'){if(confirm('Arrêter le match amical ?'))duoExit()}
  else if(a==='dpause'){if(D&&!D.done&&!D.hm&&!PD){D.running=!D.running;b.textContent=D.running?'⏸ Pause':'▶ Reprendre';if(D.running)duoLoop();else{clearTimeout(D.timer);duoView()}}}
  else if(a==='dspeed'){const ks=Object.keys(SPEEDS);ui.spd=ks[(ks.indexOf(ui.spd)+1)%ks.length];b.textContent=SPEEDS[ui.spd][0]}
  else if(a==='amgo'){startAmical()}
  else if(a==='backup'){openBackup()}
  else if(a==='bk-dl'){const blob=new Blob([backupData()],{type:'application/json'}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=`hockey-junior-sauvegarde-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);bkMsg('Fichier téléchargé : garde-le précieusement !')}
  else if(a==='bk-copy'){const code=b64e(backupData());const ta=$('#bkcode');
    (navigator.clipboard?navigator.clipboard.writeText(code):Promise.reject()).then(()=>bkMsg('Code copié ! Colle-le dans un message ou une note pour le garder.')).catch(()=>{if(ta){ta.value=code;ta.select()}bkMsg('Copie automatique impossible : le code est dans la case ci-dessus, copie-le à la main.')})}
  else if(a==='bk-paste'){const ta=$('#bkcode');if(ta&&ta.value.trim())restoreBackup(ta.value);else bkMsg('Colle d’abord un code dans la case.')}
  else if(a==='speedcycle'){const ks=Object.keys(SPEEDS);ui.spd=ks[(ks.indexOf(ui.spd)+1)%ks.length];b.textContent=SPEEDS[ui.spd][0]}
  else if(a==='cam'){ui.cam=!ui.cam;b.textContent=ui.cam?'Voir tout le terrain':'Suivre '+first(heroP())}
  else if(a==='spend'){const H=heroP();if(H&&H.pts>0){H[v]=Math.min(99,H[v]+2);H.pts--;save();render()}}
  else if(a==='heromode'){S.heroMode=!S.heroMode;save();render()}
  else if(a==='sethero'){S.hero=b.dataset.id;S.heroMode=true;save();openPlayer(b.dataset.id);render()}
  else if(a==='timeout'){const M=ui.match;if(M&&!ui.hm&&!PCG&&!M.to&&(M.shownMin||0)<MATCH_MIN-5){M.to=true;M.boost=4;say(M.shownMin||0,'Temps mort demandé par le coach !','info');openBreak('to')}}
  else if(a==='resume'){closeModal();ui.pick=null;const M=ui.match;syncMatchTokens();if(M.shownMin===HALF&&!M.q.length)say(HALF,'C’est reparti pour la 2e mi-temps !','info');M.running=true;ui.timer=setTimeout(loop,700)}
  else if(a==='speed'){ui.spd=v;document.querySelectorAll('#speedSeg button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v))}
  else if(a==='fast'){if(ui.match&&!ui.match.done)finishFast()}
  else if(a==='endmatch'){SND.crowd(false);closeModal();ui.match=null;ui.tab=v;render();window.scrollTo(0,0);try{ivAfterEnd()}catch(e){}}
  else if(a==='newseason'){
    (S.moves||[]).forEach(([id,nd])=>{const t=team(id);const up=nd<t.div;t.div=nd;if(id!==0){const k=up?3:-3;t.att+=k;t.def+=k;t.mid+=k;t.gk+=k}});S.moves=null;S.div=team(0).div;
    S.season++;S.round=0;S.fixtures=divFixtures();S.last=null;S.trained=false;S.trainMsg=null;try{carNewSeason()}catch(e){}try{fpS()}catch(e){}
    S.players.forEach(p=>{const c=p.career||(p.career={goals:0,apps:0,mins:0,motm:0});c.goals+=p.goals;c.apps+=p.apps;c.mins+=p.mins;c.motm+=p.motm;
      p.goals=0;p.mins=0;p.apps=0;p.motm=0;p.hist=[];p.energy=100;p.base={att:p.att,def:p.def,vit:p.vit,tech:p.tech}});
    S.seasonDone=false;S.heroNotes=[];S.celebrate=false;S.unbeaten=0;
    S.teams.slice(1).forEach(t=>{const d=rint(-2,4);t.att+=d;t.def+=d;t.mid+=d;t.gk+=rint(-1,3)});
    S.cup=newCup(); presNew(); checkCards(true); S.players.forEach(p=>{p.inj=0;p.injT=null}); loansAtSeasonEnd();
    const grow=growthAtSeason(),up=catUpCheck();S.players.forEach(p=>p.base={att:p.att,def:p.def,vit:p.vit,tech:p.tech});
    if(S.euroNext===S.season)euroCreate();if(S.worldNext===S.season)worldCreate();newRival();ui.bossGo=false;ui.schoolGo=false;
    save();render();if(!(navigator.webdriver&&!/story/.test(location.search)))setTimeout(()=>growthScene(grow,up),700);
  }
  else if(a==='reset'){if(confirm(`Effacer la partie ${catOf()} et recommencer ?`)){try{LS.removeItem(keyOf())}catch(e){}S=null;ui.tab='club';render()}}
});
render();
