/* ======================= astuces progressives, réglages, temps d'écran, créateur de coup, missions ======================= */
/* ---------- 14. astuces (une seule fois chacune) ---------- */
const TIPS={
 match:['⚽ Ton premier match !','La barre sous le score montre l’élan du match : remplis-la pour un TEMPS FORT. Les boutons 🔥🎯🧊🛡️ sont tes consignes de coach.'],
 hero:['⭐ À toi de jouer !','Choisis une action. Chaque geste donne un pourcentage de réussite : plus tu es précis, plus tu as de chances… mais rien n’est jamais sûr à 100 %.'],
 shot:['🎯 Le tir','Glisse du ballon vers le but, loin du gardien. Attention : si tu tires toujours du même côté, il finit par lire ton tir !'],
 pass:['🤝 La passe','Trace la passe du doigt vers un coéquipier. Vert = libre, rouge = marqué. Varie tes passes, sinon la défense les lit.'],
 tackle:['🛡️ Le tacle','Touche l’écran quand le cercle blanc est pile sur l’attaquant.'],
 read:['👀 Lire le jeu','Observe le regard du porteur et les joueurs démarqués, puis coupe la bonne ligne. Le regard ment parfois !'],
 spec:['⚡ Coup spécial prêt !','Après 3 actions réussies d’affilée, ton coup spécial se débloque : dans la zone verte, il réussit à 100 % (mais le capitaine rival peut contrer).'],
 rival:['😤 Le capitaine rival attaque !','Il déclenche son coup spécial. Appuie sur « Contrer ! » au bon moment : c’est très difficile !'],
 pc:['🏑 Corner court','Suis les étapes : poussée, arrêt, puis tir. En défense, sors au bon moment !'],
 micro:['⚡ Micro-réaction','Quand une bulle jaune apparaît, touche-la vite ! Réussir fait monter l’élan du match.'],
 pack:['🎁 Pochette de cartes','Déchire la pochette, puis retourne chaque carte. Collectionne-les toutes dans Joueurs → Collection !'],
 duo:['💞 Combinaison à deux','À 100 % d’affinité avec un coéquipier, une combinaison spéciale se débloque : une fois par match !'],
 inj:['🩹 Un joueur est blessé','Il ne peut pas jouer quelques matchs. Va à l’infirmerie (onglet Joueurs) pour le soigner.'],
 mission:['🎯 Les missions','Chaque journée propose 3 missions. Chaque mission réussie rapporte une pochette de cartes !']};
function tip(k){if(!S||S.tipsOff||document.querySelector('.cmk'))return;S.tips=S.tips||{};if(S.tips[k]||!TIPS[k])return;if(navigator.webdriver&&!/story/.test(location.search))return;S.tips[k]=1;save();
  const t=TIPS[k],el=document.createElement('div');el.className='tipcard';el.innerHTML=`<b>${t[0]}</b><p>${t[1]}</p><button class="btn go sm">Compris !</button>`;document.body.appendChild(el);
  el.querySelector('button').addEventListener('click',()=>el.remove());setTimeout(()=>el.remove(),12000)}
/* ---------- 15. réglages ---------- */
const DIFFMODES={facile:['🙂 Facile',1.2],normal:['😐 Normal',1],expert:['🔥 Expert',.82]};
function openSettings(){const seg=(act,vals,cur)=>`<div class="seg sm">${vals.map(([v,l])=>`<button data-act="${act}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;
  const m=$('#modal');const ob=!m.hidden&&m.querySelector('.box[aria-label="Réglages"]'),sy=ob?ob.scrollTop:0;if(!ob)PAR_T=0;m.hidden=false;
  requestAnimationFrame(()=>{const nb=m.querySelector('.box[aria-label="Réglages"]');if(nb&&sy)nb.scrollTop=sy});
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Réglages"><div class="row" style="justify-content:space-between;flex:none"><h2>⚙️ Réglages</h2><button class="btn go" data-act="closeinfo">OK</button></div>
   <div class="setl">
    <div><b>🎚️ Difficulté</b><small>Change la taille des cibles et les chances de réussite.</small>${seg('setdiff',Object.entries(DIFFMODES).map(([k,v])=>[k,v[0]]),S.diffMode||'normal')}</div>
    <div><b>📱 Viser en inclinant le téléphone</b><small>Pour les tirs : incline pour viser, touche pour tirer.</small>${seg('setgyro',[['0','Non'],['1','Oui']],S.gyro?'1':'0')}</div>
    <div><b>🎤 Commandes à la voix</b><small>${SR?'Pendant les actions ⭐, dis « TIRE », « PASSE », « DRIBBLE », « TACLE »… Le bouton 📣 du match te laisse crier « ALLEZ GREZ ! ».':'Ce navigateur ne reconnaît pas la voix, mais le bouton 📣 du match marche au volume du cri.'}</small>${seg('setvctl',[['0','Non'],['1','Oui']],S.voiceCtl?'1':'0')}</div>
    <div><b>🔊 Son</b>${seg('setsnd',[[0,'Muet'],[1,'Effets'],[2,'Effets + foule']],SND.level?SND.level():2)}</div>
    <div><b>🎙️ Commentaire en direct</b><small>Une voix commente les actions pendant le match (si la voix est activée). « Discret » : quelques phrases seulement.</small>${seg('setcom',[['0','Non'],['1','Discret'],['2','Normal'],['3','Bavard']],String(comLvl()))}</div>
    <div><b>🎙️ Commentateur</b>${seg('setfun',[['0','Sérieux'],['1','Rigolo']],S.funny?'1':'0')}<small>Voix :</small>${seg('setvoice',Object.entries(VOICES).map(([k,v])=>[k,v[0]]),S.voice||'normal')}</div>
    <div><b>🖌️ Style</b>${seg('gstyle',[['classic','🖍️ Classique'],['manga','⚡ Manga'],['cartoon','🎨 Cartoon']],STYLE)}</div>
    <div><b>🎥 Vue du match</b>${seg('setv3',[['gl','🎮 3D réelle'],['1','🖍️ 3D dessinée'],['0','2D']],L3.on?(G3.pref&&!G3.fail&&G3.q>0?'gl':'1'):'0')}<small>La 3D réelle demande un téléphone récent : si ça rame, le jeu repasse tout seul en 3D dessinée. Crosses & Créatures a son propre réglage (bouton ⏸ pendant la partie).${G3.fail?' (Indisponible sur cet appareil.)':''}</small></div>
    <div><b>📺 Réalisation télé</b><small>Ralenti et zoom sur les tirs, bandeaux de score, présentation des équipes, feux d’artifice.</small>${seg('settv',[['1','Oui'],['0','Non']],G3.tv?'1':'0')}</div>
    <div><b>📷 Caméra 3D</b><small>Quand le match se joue tout seul.</small>${seg('setcam',[['auto','🔄 Auto'],['tv','📺 TV'],['hero','⭐ Joueur']],L3.mode)}</div>
    <div><b>📱 Vue quand le téléphone est couché</b><small>De côté comme à la télé (ton équipe attaque vers la droite), ou derrière toi vers le but.</small>${seg('setlsv',[['side','📺 De côté'],['goal','🥅 Vers le but']],S.lsView||'side')}</div>
    <div><b>🎯 Caméra quand tu joues</b><small>La caméra garde toujours la balle et ton joueur ⭐ à l’écran, montre le but et les copains quand tu attaques, ton but quand tu défends, et bouge le moins possible pendant que tu vises. Choisis si tu la préfères plus près ou plus loin.</small>${seg('setpzoom',[['0','🔍 Proche'],['1','🎯 Auto'],['2','🔭 Large']],String(S.fsZoom??1))}</div>
    <div><b>⚙️ Mode léger</b><small>Moins d’effets, pour les téléphones plus anciens.</small>${seg('setlite',[['0','Non'],['1','Oui']],L3.lite?'1':'0')}</div>
    <div><b>📖 Mode histoire</b>${seg('setstory',[['1','Activé'],['0','Coupé']],S.storyOff?'0':'1')}</div>
    <div><b>📣 Chants des supporters</b>${seg('setchant',[['1','Activés'],['0','Coupés']],S.chantOn===false?'0':'1')}</div>
    <div><b>🔊 Lecture à voix haute</b><small>Un bouton 🔊 apparaît sur les fenêtres et les actions pour lire le texte (activé par défaut en U8).</small>${seg('setread',[['1','Oui'],['0','Non']],readOn()?'1':'0')}</div>
    <div><b>🎮 Moteur de match</b><small>« Direct » : les 16 joueurs et la balle bougent pour de vrai, les actions ⭐ naissent du jeu. « Classique » : l’ancien mode.</small>${seg('setengine',[['live','🎮 Direct'],['classic','📜 Classique']],S.engine||'live')}</div>
    <div><b>🎚️ Difficulté automatique</b><small>Les adversaires s’adaptent au niveau de ton enfant, match après match. Niveau actuel : <b>${adaptLabel()}</b>.</small>${seg('setadapt',[['on','🎚️ Auto'],['off','Fixe']],S.adaptOn===false?'off':'on')}</div>
    <div><b>🕹️ Pilotage du joueur ⭐</b><small>« Je joue » : en match, tu diriges ton joueur toi-même (courir, passer, tirer, tacler) et tu donnes des ordres au porteur de balle. « Je regarde » : le match se joue tout seul, avec seulement les moments ⭐.</small>${seg('setpilot',[['on','🕹️ Je joue'],['off','👀 Je regarde']],S.pilot===false?'off':'on')}</div>
    <div><b>⏱️ Choix chronométré</b><small>Pour les actions ⭐ : si tu ne choisis pas à temps, ton joueur décide seul (un peu moins bien).</small>${seg('setctd',Object.entries(CTD_OPT).map(([k,v])=>[k,v[0]]),S.ctd||(isU8()?'c5':'c3'))}</div>
    <div><b>💡 Astuces</b>${seg('settips',[['1','Affichées'],['0','Masquées']],S.tipsOff?'0':'1')}<button class="btn sm" data-act="tipsreset" style="margin-top:6px">Revoir toutes les astuces</button> <button class="btn sm" data-act="cmreset" style="margin-top:6px">🧢 Revoir le tutoriel</button></div>
    ${parBox(seg)}
    ${TEST?'':'<div><b>🧪 Mode test</b><small>Pour un parent : des parties à part pour tout essayer, sans toucher à celles des enfants.</small><button class="btn sm" data-act="testask">🧪 Ouvrir le mode test</button></div>'}
    <p class="hint" style="text-align:center;margin-top:10px">Version du jeu : <b>${APP_V}</b>${navigator.serviceWorker&&navigator.serviceWorker.controller?' · appli installée':''}</p>
   </div></div>`}
/* zone des parents : verrouillée par le code, rouverte 2 minutes, refermée avec la fenêtre */
let PAR_T=0;const parOpen=()=>Date.now()<PAR_T;
function parTry(){try{return JSON.parse(RLS.getItem('hmj-par')||'{}')}catch(e){return {}}}
/* vérifie une réponse de parent ; après 5 erreurs, il faut attendre (5 min, puis 10, 15…) */
function parOk(v,good){const T=parTry(),now=Date.now(),put=o=>{try{RLS.setItem('hmj-par',JSON.stringify(o))}catch(e){}},left=(T.t||0)-now;if(left>0&&left<36e5){toast(`🔒 Trop d’essais. Attends encore ${Math.ceil(left/6e4)} min.`);return false}
  if(String(v).trim()===String(good)){put({});return true}const n=(T.n||0)+1;put({n,t:n%5===0?now+Math.min(12,n/5)*3e5:0});toast(n%5===0?`🔒 Trop d’essais. Attends ${Math.min(12,n/5)*5} min.`:'❌ Code incorrect');return false}
function scrLimOf(k){try{return JSON.parse(LS.getItem('hmj-screen-cfg-'+k)||'{}').lim||0}catch(e){return 0}}
function parBox(seg){if(TEST)return '<div class="parent"><b>👨‍👩‍👧 Temps d’écran</b><small>Quitte le mode test pour régler le temps des enfants.</small></div>';const code=scrG().code,st=screenState(),kid=k=>{const d=slotData(k),h=d&&d.players&&d.hero?d.players.find(p=>p.id===d.hero):null;return h?`${esc(first(h))} (${SLOTS[k].cat})`:SLOTS[k].cat},tx=l=>l?l+' min par jour':'sans limite',inp=(id,ph)=>`<input id="${id}" class="ssel" maxlength="4" inputmode="numeric" type="password" autocomplete="off" placeholder="${ph}" style="width:150px">`;
  const now=`<ul class="parl">${Object.keys(SLOTS).map(k=>`<li>${kid(k)} : <b>${tx(scrLimOf(k))}</b>${k===SLOT?` · joué aujourd’hui ${Math.round(st.sec/60)} min`:''}</li>`).join('')}</ul>`;
  if(!code)return `<div class="parent"><b>👨‍👩‍👧 Temps d’écran</b>${now}<small>Pour un parent : crée d’abord un code secret de 4 chiffres. Sans lui, personne ne pourra plus changer le temps de jeu.</small><div class="row" style="margin-top:6px">${inp('pcode','4 chiffres')}<button class="btn sm go" data-act="setcode">🔒 Créer le code</button></div></div>`;
  if(!parOpen())return `<div class="parent"><b>🔒 Temps d’écran</b>${now}<small>Seul un parent peut le changer.</small><div class="row" style="margin-top:6px">${inp('popen','Code parent')}<button class="btn sm go" data-act="paropen">Ouvrir</button></div></div>`;
  return `<div class="parent"><b>🔓 Temps d’écran</b><small>Un réglage par enfant. Quand la limite est atteinte, seul le code permet de continuer.</small>${Object.keys(SLOTS).map(k=>`<p class="park">${kid(k)}${k===SLOT?` <small>joué aujourd’hui : ${Math.round(st.sec/60)} min</small>`:''}</p>${seg('setlim',[[0,'Sans limite'],[20,'20 min'],[30,'30 min'],[45,'45 min'],[60,'1 h']].map(([v,l])=>[k+':'+v,l]),k+':'+scrLimOf(k))}`).join('')}
   <div class="row" style="margin-top:10px">${inp('pcode','Nouveau code')}<button class="btn sm" data-act="setcode">Changer le code</button></div><button class="btn go sm" data-act="parclose" style="margin-top:8px">🔒 Refermer</button></div>`}
/* secours du parent qui a perdu le code : ouvrir le jeu avec #code-oublie au bout de l'adresse */
function parReset(){if(location.hash!=='#code-oublie')return;try{const g=scrG();delete g.code;RLS.setItem('hmj-screen-cfg',JSON.stringify(g));RLS.removeItem('hmj-par')}catch(e){}PAR_T=0;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}setTimeout(()=>toast('Code parent effacé. Crée le nouveau dans ⚙️ Réglages.'),600)}
addEventListener('hashchange',parReset);setTimeout(parReset,0);
/* temps d'écran (commun aux deux parties) */
function scrG(){try{return JSON.parse(RLS.getItem('hmj-screen-cfg')||'{}')}catch(e){return {}}}
function scrCfg(){let l={};try{l=JSON.parse(LS.getItem('hmj-screen-cfg-'+SLOT)||'{}')}catch(e){}return {...scrG(),lim:l.lim||0}}
function scrSet(o){try{if('code' in o)RLS.setItem('hmj-screen-cfg',JSON.stringify({...scrG(),code:o.code}));if('lim' in o)LS.setItem('hmj-screen-cfg-'+(o.slot||SLOT),JSON.stringify({lim:o.lim}))}catch(e){}}
function screenState(){const d=new Date().toDateString();let st={};try{st=JSON.parse(LS.getItem('hmj-screen-'+SLOT)||'{}')}catch(e){}if(st.d!==d)st={d,sec:0,ok:false};return st}
let SCR_T=performance.now();
function scrSave(st){try{LS.setItem('hmj-screen-'+SLOT,JSON.stringify(st))}catch(e){}}
function scrOver(){if(TEST)return false;const lim=scrCfg().lim;if(!lim||!S)return false;const st=screenState();return st.sec>=lim*60+(st.ext||0)&&!st.ok}
function scrTick(){const now=performance.now(),dt=(now-SCR_T)/1000;SCR_T=now;if(TEST||document.hidden||!S)return;const st=screenState();st.sec+=Math.min(dt,12);scrSave(st);scrCheck()}
/* vérifie tout de suite (au lancement, au retour dans l'appli, avant chaque match…) : fermer/relancer ne remet plus rien à zéro */
function scrCheck(){if(scrOver()&&!document.querySelector('.scrlock'))screenLock()}
setInterval(scrTick,5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){scrTick()}else{SCR_T=performance.now();setTimeout(scrCheck,50)}});
addEventListener('pagehide',()=>scrTick());addEventListener('pageshow',()=>{SCR_T=performance.now();setTimeout(scrCheck,50)});
setTimeout(scrCheck,300);
function screenLock(){const el=document.createElement('div');el.className='scrlock';const code=scrCfg().code,a=rint(12,19),b2=rint(6,9);
  el.innerHTML=`<div class="box small"><h2>⏰ C’est l’heure de la pause !</h2><p>Tu as bien joué aujourd’hui. Ton équipe se repose aussi : rendez-vous demain pour la suite !</p>
   ${code?'<p class="hint">Code parent pour continuer :</p>':`<p class="hint">Pour un parent : combien font ${a} × ${b2} ? (Définis un code parent dans Réglages pour plus de sécurité.)</p>`}
   <div class="row"><input id="ulock" class="ssel" type="${code?'password':'text'}" maxlength="4" inputmode="numeric" style="width:120px" autocomplete="off"></div>
   <div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><button class="btn" data-ext="15">+15 min</button><button class="btn" data-ext="30">+30 min</button><button class="btn go" data-ext="day">Toute la journée</button></div></div>`;document.body.appendChild(el);
  if(ui.match&&ui.match.running){ui.match.running=false;clearTimeout(ui.timer)}try{if(typeof FS!=='undefined'&&FS.on)fsExit(true)}catch(e){}
  el.querySelectorAll('[data-ext]').forEach(bt=>bt.addEventListener('click',()=>{const v=el.querySelector('#ulock').value.trim(),good=parOk(v,code||a*b2);
    if(!good){el.querySelector('#ulock').value='';if(!code){el.remove();screenLock()}return}
    const st=screenState(),ex=bt.dataset.ext;if(ex==='day')st.ok=true;else st.ext=Math.max(st.ext||0,st.sec-(scrCfg().lim*60))+ +ex*60;scrSave(st);el.remove();
    toast(ex==='day'?'✅ Jeu débloqué pour aujourd’hui':`✅ ${ex} minutes de plus`);if(ui.match&&!ui.match.done&&!ui.match.running&&!ui.hm){ui.match.running=true;loop()}}))}
/* ---------- 1. créateur de coup spécial ---------- */
const CPATH=[['straight','➡️ Droit'],['lob','🌈 Lob'],['spiral','🌀 Spirale'],['zigzag','⚡ Zigzag'],['curve','🪃 Courbe'],['snake','🐍 Serpent'],['wave','🌊 Vague'],['zig2','👻 Sauts']];
const CTRAIL=[['fire','🔥 Feu'],['ice','❄️ Glace'],['electric','⚡ Électrique'],['rainbow','🌈 Arc-en-ciel'],['star','✨ Étoiles'],['water','💧 Eau'],['ghost','👻 Fantôme'],['smoke','💨 Fumée'],['wind','🌬️ Vent'],['green','💚 Vert']];
const CACTOR=['','🐉','🦅','🐯','🦁','🐺','🦈','🦄','👻','🐍','🦖','🚀','⭐','🌪️','☄️','🔥'];
const CBALL=['','☄️','🔥','🚀','⭐','💎','🌟','⚡'];
const CCOL=['#ff5a7a','#5ad1ff','#ffd21f','#7dff7a','#c9b6ff','#ff8a00','#ffffff','#ff3bf0'];
function customSpec(){const c=(S.heroSpec||{}).custom;return c&&c.on?c:null}
function customFxRec(base){const c=customSpec();if(!c)return base;return {...base,path:c.path||base.path,trail:c.trail||base.trail,actor:c.actor||undefined,ball:c.ball||undefined,col:c.col||base.col,bg:'#120d1e',bolts:c.trail==='electric',ghosts:c.trail==='ghost',def:base.def}}
function creatorHTML(){const c=(S.heroSpec&&S.heroSpec.custom)||{},on=!!c.on,pk=(k,list,cur,lab)=>`<div class="lkgrid txt">${list.map(v=>{const [val,l]=Array.isArray(v)?v:[v,v||'Aucun'];return `<button class="lkt${String(cur??'')===String(val)?' on':''}" data-act="cset" data-k="${k}" data-v="${val}"><b class="lktxt">${l}</b></button>`}).join('')}</div>`;
  const defS=heroSpec()&&['def','save'].includes(heroSpec().t);
  return `<h4>🛠️ Crée l’effet de ton coup <span class="hint">(le nom se règle plus bas)</span></h4>${defS?'<p class="hint">Ton coup actuel est défensif (mur, aimant, main) : il garde son effet. Ton effet perso s’applique aux coups d’attaque — choisis-en un plus haut pour le voir !</p>':''}
   <div class="seg sm">${[['1','Mon effet perso'],['0','Effet d’origine']].map(([v,l])=>`<button data-act="cset" data-k="on" data-v="${v}" aria-pressed="${on===(v==='1')}">${l}</button>`).join('')}</div>
   ${on?`<p><b>Trajectoire</b></p>${pk('path',CPATH,c.path)}<p><b>Traînée</b></p>${pk('trail',CTRAIL,c.trail)}<p><b>Créature qui accompagne</b></p>${pk('actor',CACTOR,c.actor)}<p><b>Balle</b></p>${pk('ball',CBALL,c.ball)}
    <p><b>Couleur</b></p><div class="lkgrid sws">${CCOL.map(col=>`<button class="lkt sw${c.col===col?' on':''}" data-act="cset" data-k="col" data-v="${col}"><span style="background:${col}"></span></button>`).join('')}</div>`:''}
   <button class="btn go" data-act="ctest" style="margin-top:8px">▶ Tester mon coup</button>`}
/* ---------- 6. missions de la journée ---------- */
const MPOOL=[['win','Gagner le match',1,0],['clean','Ne pas encaisser de but',1,0],['goals3','Marquer 3 buts en équipe',3,0],['pcGoal','Marquer sur corner court',1,0],['allplay','Faire jouer au moins 11 joueurs',1,0],['micro','Réussir 2 micro-réactions',2,0],['train','Faire l’entraînement de la semaine',1,0],
 ['heroGoal','⭐ Marquer un but avec ton joueur',1,1],['pass','⭐ Réussir 3 passes',3,1],['unedeux','⭐ Réussir une une-deux',1,1],['read','⭐ Couper 2 passes (lecture du jeu)',2,1],['tackle','⭐ Réussir 2 tacles',2,1],['spec','⭐ Réussir ton coup spécial',1,1],['dribble','⭐ Réussir 2 dribbles',2,1]];
function missionsEnsure(){if(!S)return;const key=S.season+'-'+S.round;if(S.missions&&S.missions.key===key)return;const pool=MPOOL.filter(m=>(!m[3]||S.heroMode)&&!(isU8()&&['pcGoal','allplay'].includes(m[0])));
  const pick3=shuffle(pool.slice()).slice(0,3);S.missions={key,list:pick3.map(m=>({k:m[0],txt:m[1],goal:m[2],prog:0,done:false}))}}
function missionEv(k,n=1){if(!S||!S.missions)return;S.missions.list.forEach(m=>{if(m.k!==k||m.done)return;m.prog=Math.min(m.goal,m.prog+n);if(m.prog>=m.goal){m.done=true;S.packs=(S.packs||0)+1;S.coins=(S.coins||0)+20;chestAdd(10);toast(`✅ Mission réussie : ${m.txt} → +1 pochette !`);SND.ding()}})}
function missionsHTML(){missionsEnsure();const L=S.missions.list;return `<div class="panel missions"><h3>🎯 Missions de la journée</h3>${L.map(m=>`<div class="mis${m.done?' done':''}"><span>${m.done?'✅':'🎯'} ${esc(m.txt)}</span><div class="xp"><i><b style="width:${m.prog/m.goal*100}%"></b></i><small>${m.prog}/${m.goal}</small></div></div>`).join('')}<p class="hint">Chaque mission réussie = 1 pochette de cartes 🎁. Nouvelles missions à chaque journée.</p></div>`}

