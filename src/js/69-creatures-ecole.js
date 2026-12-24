
/* ======================= CROSSES & CRÉATURES (école) : apprendre en jouant, une main montre où toucher ======================= */
/* outils des leçons : a, b = numéros des joueurs de la leçon ; la main suit ce que l'enfant a déjà touché */
const ccEs=(id,f)=>CX.sel===id?f():{p:id},ccEm=(id,x,y)=>ccEs(id,()=>{const k=y*CX.G.W+x;return CX.pv===k?{s:'[data-cc="mv"]'}:{k}}),ccEt=(id,to,a)=>ccEs(id,()=>CX.tg===to?{s:`[data-a="${a}"]`}:{p:to}),ccEh=(G,id)=>G.ball.o===id,ccEa=(G,a,b)=>ccCh(G.P[a].x,G.P[a].y,G.P[b].x,G.P[b].y)===1;
/* n : titre, m : icône, me / foe : [poste, x, y, peuple], b : qui a la balle, bl : balle libre, ru : règles, tl : tours, fk : dés préparés, bot : ce que fait l'adversaire, st : étapes {t texte, go cible, ok fini ?}, fin : à retenir */
const CCEC=[
 {n:'Courir',m:'🏃',me:[['but',3,9]],foe:[],bl:[4,6],st:[
  {t:'Touche ton joueur.',go:()=>({p:2}),ok:()=>CX.sel===2},
  {t:'Les cases blanches : il peut y aller. Touche la balle pour la ramasser !',go:()=>ccEm(2,4,6),ok:G=>ccEh(G,2)},
  {t:'Il lui reste des cases : cours encore vers leur but !',go:G=>ccEm(2,G.P[2].x,Math.max(3,G.P[2].y-1)),ok:G=>G.P[2].y<6}],fin:'Un joueur peut courir en plusieurs fois, tant qu’il lui reste des cases.'},
 {n:'Passer',m:'🏑',me:[['pass',2,9],['but',5,6]],foe:[[2,6]],b:2,st:[
  {t:'Ton joueur a la balle. Un copain est mieux placé : touche-le !',go:()=>ccEs(2,()=>({p:3})),ok:G=>CX.tg===3||ccEh(G,3)},
  {t:'Le chiffre, c’est ta chance de réussir. Fais la passe !',go:()=>ccEt(2,3,'pass'),ok:G=>ccEh(G,3)},
  {t:'Le passeur a fini son tour ✓, mais son copain peut encore jouer. Fais-le courir !',go:()=>ccEm(3,6,4),ok:G=>G.P[3].y<6}],fin:'Chaque joueur peut courir, PUIS faire une action : passer, tirer, tacler ou bousculer.'},
 {n:'Contourner',m:'↪️',me:[['but',4,9]],foe:[[4,6]],b:2,st:[
  {t:'Un adversaire gêne les 8 cases autour de lui. Touche-le pour voir !',go:()=>({p:3}),ok:()=>CX.tg==='i3'||CX.tg===3},
  {t:'Ne passe pas à côté de lui : fais le tour. Les cases blanches sont sans danger !',go:()=>ccEm(2,2,5),ok:G=>G.P[2].y<=5}],fin:'Case blanche = aucun danger. Contourner, c’est souvent mieux que dribbler.'},
 {n:'Le dé et la relance',m:'🎲',me:[['pass',4,8]],foe:[[4,7]],b:2,rr:1,fk:{drib:[1,5]},st:[
  {t:'Te voilà coincé ! Pour partir d’ici avec la balle, il faut un dribble. Touche la case.',go:()=>ccEm(2,6,7),ok:G=>CX.pv!=null||ccEl('roll')},
  {t:'Regarde ta chance avant de décider… Allez, on tente !',go:()=>CX.pv!=null?{s:'[data-cc="mv"]'}:ccEm(2,6,7),ok:()=>ccEl('roll')},
  {t:'Raté ! Mais tu as une relance 🎟️ : le dé roule encore une fois.',go:()=>CX.ask?{s:'[data-ans="1"]'}:null,ok:()=>CX.ec.E.some(e=>e.e==='roll'&&e.ok)}],fin:'Tu n’as qu’une relance par mi-temps. Garde-la pour un grand moment ! Si le dé rate avec la balle, ton tour est fini.'},
 {n:'Tacler',m:'🧲',me:[['def',2,9],['cost',6,9]],foe:[[4,7]],b:4,st:[
  {t:'Ils ont la balle ! Colle un premier joueur au porteur.',go:()=>ccEm(2,3,8),ok:G=>ccEa(G,2,4)||ccEa(G,3,4)},
  {t:'Colles-en un deuxième : à deux, le tacle est plus facile.',go:G=>ccEa(G,2,4)?ccEm(3,5,8):ccEm(2,3,8),ok:G=>ccEa(G,2,4)&&ccEa(G,3,4)},
  {t:'Maintenant, touche le porteur et tacle !',go:()=>ccEt(CX.sel===2?2:3,4,'tack'),ok:G=>ccEh(G,2)||ccEh(G,3)}],fin:'Toujours à deux ou trois autour du porteur. Attention : un 1 au dé, c’est une faute !'},
 {n:'Tirer au but',m:'🥅',me:[['but',4,5]],foe:[[1,3]],b:2,ru:'d',st:[
  {t:'On ne tire que depuis le cercle turquoise. Entre dedans !',go:()=>ccEm(2,5,2),ok:G=>ccInD(G,0,G.P[2].x,G.P[2].y)},
  {t:'Tu es dans le cercle : tire !',go:()=>CX.tg==='goal'?{s:'[data-cc="shoot"]'}:{s:'[data-cc="goal"]'},ok:()=>CX.ask||ccEl('duel')},
  {t:'Vise un côté. Le gardien essaie de deviner lequel !',go:()=>CX.ask?{s:'[data-ans="L"]'}:null,ok:G=>G.score[0]>0}],fin:'Change souvent de côté : le gardien se souvient de tes tirs !'},
 {n:'Construire une attaque',m:'🏗️',me:[['pass',4,10],['but',6,8]],foe:[[2,7],[5,3]],b:2,tl:[2,1],bot:[{a:'move',id:5,x:5,y:4}],st:[
  {t:'On ne marque pas en un seul tour depuis chez soi. D’abord, un copain court derrière la ligne jaune.',go:()=>ccEm(3,7,5),ok:G=>G.P[3].y<6},
  {t:'Passe-lui la balle !',go:()=>ccEt(2,3,'pass'),ok:G=>ccEh(G,3)&&ccHalf(G,0,G.ball.y)},
  {t:'La balle est chez eux, mais le but est encore fermé 🔒. Finis ton tour.',go:()=>({s:'[data-cc="end"]'}),end:1,ok:G=>G.side===1||G.tl[0]<2},
  {t:'À eux de jouer… Ils se rapprochent !',go:()=>null,ok:G=>G.side===0&&G.tl[0]===1&&!CX.busy},
  {t:'Le but est ouvert 🎯 ! Cours dans le cercle.',go:()=>ccEm(3,6,2),ok:G=>ccInD(G,0,G.P[3].x,G.P[3].y)},
  {t:'Et maintenant… TIRE !',go:()=>CX.tg==='goal'?{s:'[data-cc="shoot"]'}:{s:'[data-cc="goal"]'},ok:G=>G.score[0]>0}],fin:'Tour 1 : la balle passe le milieu. Tour 2 : on tire. Et si tu voles la balle chez eux, tu peux tirer tout de suite !'},
 {n:'Défendre',m:'🛡️',me:[['def',1,9],['cost',7,9]],foe:[[4,6]],b:4,tl:[1,1],fk:{drib:[1]},bot:[{a:'move',id:4,x:4,y:9}],st:[
  {t:'Sans même tacler, tu peux les gêner. Colle un joueur devant le porteur.',go:()=>ccEm(2,3,7),ok:G=>ccEa(G,2,4)||ccEa(G,3,4)},
  {t:'Un deuxième de l’autre côté : voilà un mur !',go:G=>ccEa(G,2,4)?ccEm(3,5,7):ccEm(2,3,7),ok:G=>ccEa(G,2,4)&&ccEa(G,3,4)},
  {t:'Finis ton tour. S’il veut passer, il devra dribbler…',go:()=>({s:'[data-cc="end"]'}),end:1,ok:()=>CX.ec.E.some(e=>e.e==='roll'&&e.s===1&&!e.ok)}],fin:'Mets toujours tes joueurs entre la balle et ton but. Chaque joueur collé oblige l’adversaire à lancer le dé.'},
 {n:'Bousculer',m:'💥',me:[['cost',4,7,'tro']],foe:[[4,6,'lut'],[4,4,'lut']],b:-1,bl:[1,2],ru:'b',fk:{bump:[3,6,5]},st:[
  {t:'Ton troll est très fort. Touche le petit lutin qui bloque !',go:()=>ccEs(2,()=>({p:3})),ok:()=>CX.tg===3||ccEl('bump')},
  {t:'Bouscule-le ! Plus on est fort, plus on lance de dés.',go:()=>ccEt(2,3,'bump'),ok:()=>CX.ask||ccEl('bump')},
  {t:'Choisis un seul dé. La fusée 🚀, c’est le meilleur !',go:()=>CX.ask?{s:'[data-ans="1"]'}:null,ok:()=>ccEl('bump')}],fin:'Choisis toujours un adversaire plus faible que toi. Et pas au vrai hockey, hein : c’est interdit !'},
 {n:'Élan, cartes et pouvoir',m:'✨',me:[['rap',3,10],['but',6,7]],foe:[[2,5],[6,4]],b:2,ru:'bdpce',mo:2,hand:['el','ban'],pow:1,st:[
  {t:'Les passes et les tacles remplissent ton Élan ⚡. Touche ⚡ pour le dépenser !',go:()=>({s:'[data-cc="mel"]'}),ok:()=>CX.menu==='el'||ccEl('elan')},
  {t:'Offre 2 cases de plus à ton joueur.',go:()=>CX.sel!==2?{p:2}:CX.menu==='el'?{s:'[data-cc="elan"][data-v="1"]'}:{s:'[data-cc="mel"]'},ok:()=>ccEl('elan')},
  {t:'Quelle énergie ! Cours.',go:()=>ccEm(2,4,7),ok:G=>G.P[2].y<9},
  {t:'Voici tes cartes 🃏 : une seule par tour. Ouvre ta main !',go:()=>({s:'[data-cc="mcd"]'}),ok:()=>CX.menu==='cd'||ccEl('coach')},
  {t:'Joue une carte.',go:()=>CX.menu==='cd'?{s:'[data-cc="coach"]:not([aria-disabled="true"])'}:{s:'[data-cc="mcd"]'},ok:()=>ccEl('coach')},
  {t:'Et ton pouvoir magique, une fois par mi-temps ! Touche le bouton violet.',go:()=>({s:'[data-cc="pow"]'}),ok:()=>CX.menu==='pw'||ccEl('power')},
  {t:'LANCE-LE !',go:()=>CX.menu==='pw'?{s:'[data-cc="pow2"]'}:{s:'[data-cc="pow"]'},ok:()=>ccEl('power')}],fin:'Quand le bouton violet brille, c’est le bon moment. Chaque peuple a un pouvoir différent.'},
 {n:'Marquer',m:'👥',me:[['def',3,8]],foe:[[4,7],[2,3]],b:4,ru:'m',ord:1,tl:[1,1],bot:[{a:'move',id:3,x:6,y:10}],st:[
  {t:'Leur attaquant attend une passe tout près de ton but. Marque-le avec ton défenseur !',go:()=>ccEs(2,()=>({s:'[data-cc="markb"]'})),ok:G=>G.P[2].mk!=null},
  {t:'Un lien blanc les relie. Finis ton tour et regarde…',go:()=>({s:'[data-cc="end"]'}),end:1,ok:()=>ccEl('follow')}],fin:'Un joueur marqué est suivi partout, et les passes vers lui sont plus difficiles. Tu as 2 ordres de défense par tour.'},
 {n:'Guetter',m:'👀',me:[['def',4,6]],foe:[[2,3],[6,9]],b:3,ru:'m',ord:1,tl:[1,1],bot:[{a:'pass',id:3,to:4}],st:[
  {t:'Ton défenseur est sur le chemin de la passe. Fais-le guetter !',go:()=>ccEs(2,()=>({s:'[data-cc="gt"]'})),ok:G=>!!G.P[2].gt||ccEl('cut')},
  {t:'Le cercle montre jusqu’où il peut bondir. Finis ton tour.',go:()=>({s:'[data-cc="end"]'}),end:1,ok:()=>CX.ask||ccEl('cut')},
  {t:'Ils font une passe ! Bondis dessus !',go:()=>CX.ask?{s:'[data-ans="1"]'}:null,ok:()=>ccEl('cut')}],fin:'Avec des guetteurs, tu joues aussi pendant le tour adverse ! Le Défenseur, le Filou et le Libéro bondissent plus loin.'},
 {n:'Le une-deux',m:'🔁',me:[['pass',4,8],['but',6,7]],foe:[[4,7],[1,3]],b:2,ru:'u',st:[
  {t:'Un adversaire te barre la route. Touche ton copain.',go:()=>ccEs(2,()=>({p:3})),ok:()=>CX.tg===3||!!CX.thr||ccEl('ud')},
  {t:'Choisis le une-deux !',go:()=>({s:'[data-cc="udgo"]'}),ok:()=>!!CX.thr||ccEl('ud')},
  {t:'Où veux-tu recevoir la balle ? Dans son dos, bien sûr !',go:G=>{const k=5*G.W+4;return CX.thr?CX.thr.c===k?{s:'[data-cc="thr2"]'}:{k}:null},ok:()=>ccEl('ud')}],fin:'Après un une-deux, ton joueur peut encore agir, et 2 passes d’un coup, ça donne +1 au tir. Une seule fois par tour.'},
 {n:'Souffle et tactique',m:'📋',me:[['rap',3,9],['pass',6,8]],foe:[[4,3]],b:3,ru:'ts',sf:[8,80],bench:1,st:[
  {t:'Regarde sa petite barre rouge : il est à bout de souffle. Touche-le.',go:()=>({p:2}),ok:()=>CX.sel===2||ccEl('sub')},
  {t:'Remplace-le par un copain tout frais !',go:()=>ccEs(2,()=>CX.menu==='sub'?{s:'[data-cc="subin"]'}:{s:'[data-cc="msub"]'}),ok:()=>ccEl('sub')},
  {t:'Tu peux aussi changer de tactique, une fois par tour. Ouvre le menu.',go:()=>({s:'[data-cc="mtac"]'}),ok:()=>CX.menu==='tac'||ccEl('tac')},
  {t:'Essaie le pressing 🔥 !',go:()=>CX.menu==='tac'?{s:'[data-cc="tacgo"][data-v="1"]'}:{s:'[data-cc="mtac"]'},ok:()=>ccEl('tac')}],fin:'Un joueur qui court peu reprend son souffle. Pressing pour revenir au score, bloc bas pour garder ton avance !'}];
const ccEl=k=>CX.ec.E.some(e=>e.e===k),ccEcN=()=>Object.keys(ccS().ec||{}).length;
/* construit le plateau d'une leçon : vraies règles, dés préparés */
function ccEcG(i){const D=CCEC[i],A=ccTeam('hum','u10'),B=ccTeam('yet','u10');A.name='Ton équipe';ccClash(A,B);const G=ccNew('dz',A,B,{ru:D.ru||'',arena:'hum',seed:7+i}),P=[G.P.find(p=>p.s===0&&p.gk),G.P.find(p=>p.s===1&&p.gk)];let n=0;const mk=(s,role,x,y,r)=>{const rc=r||G.tm[s].race,p=ccMk(rc,role,CCN2[rc][1+n%6],[8,11,9,4,5,7][n%6],[]);n++;Object.assign(p,{s,gk:false,look:n,x,y,st:0,left:s?0:p.mv,spr:0,did:!!s,moved:false,sc:0,k:null});P.push(p)};
  D.me.forEach(m=>mk(0,...m));D.foe.forEach(f=>mk(1,'cost',...f));Object.assign(P[0],{x:4,y:G.L-1,st:0,left:0,did:true});Object.assign(P[1],{x:4,y:0,st:0,left:0,did:true});G.P=P;G.st={};P.forEach((p,k)=>{p.id=k;G.st[k]={g:0,p:0,t:0,a:0}});
  G.map={};G.cards=[];G.half=2;G.T=(D.tl||[1])[0];G.tl=(D.tl||[1,0]).slice();G.side=0;G.rr=[D.rr||0,0];G.pow=[D.pow||0,0];G.mo=[D.mo||0,0];G.hand=[(D.hand||[]).slice(),[]];G.pile=[[],[]];G.fk=JSON.parse(JSON.stringify(D.fk||{}));if(D.bl)G.ball={x:D.bl[0],y:D.bl[1],o:-1};else{const p=P[D.b];G.ball={x:p.x,y:p.y,o:p.id}}if(D.sf)D.sf.forEach((v,i)=>{const p=P[2+i];p.sf=v;p.left-=ccOut(p)});if(D.bench)G.bench=[ccMine('hum','n8',1).bench.slice(0,3),[]];G.sh=ccHalf(G,0,G.ball.y)?1:0;G.lo=G.sh?0:1;return G}
/* accueil de l'école */
const ccEcBtn=()=>{const n=ccEcN(),C=ccS(),all=n>=CCEC.length;return `<button class="ccb big${n||C.n?all?'':' ecb':' gold'}" data-cc="ec">🎓 École des Créatures <small>${all?'Diplômé ! Revois une leçon quand tu veux':n?`${n}/${CCEC.length} leçons réussies`:'Commence ici : une main te montre comment jouer'}</small></button>`};
function ccEcList(){const E=ccS().ec||{},nx=CCEC.findIndex((_,i)=>!E[i]);ccPage(`${ccTop('🎓 École des Créatures','home')}<p class="cclead">${CCEC.length} petites leçons où tu joues pour de vrai. Suis la main 👆 !</p>${nx>=0?`<button class="ccb big gold" data-cc="ecgo" data-v="${nx}">▶️ ${nx?'Continuer':'Commencer'} : ${CCEC[nx].n}</button>`:'<p class="cclead">🎉 Tu as ton diplôme de coach !</p>'}<div class="ccdz">${CCEC.map((d,i)=>`<button class="ccb" data-cc="ecgo" data-v="${i}"><span>${E[i]?'✅':d.m}</span>${i+1}. ${d.n}</button>`).join('')}</div>`)}
function ccEcGo(i){i=+i;ccOpen(ccEcG(i),{mode:'ec',ais:[null,0]});CX.ec={i,k:0,E:[],b:0,ord:CCEC[i].ord};CX.busy=false;$('#ccr').classList.add('ec');CX.tk=null;ccReady();ccSelect(null);if(CX.spd)ccBan(`${CCEC[i].m} Leçon ${i+1}<small>${CCEC[i].n}</small>`,'event');ccEcSay()}
/* la consigne, à la place du bandeau de tour */
function ccEcStrip(){const e=$('#ccstrip'),E=CX.ec,D=CCEC[E.i],s=D.st[Math.min(E.k,D.st.length-1)];CX.fini=false;e.className='ccstrip ecs';e.innerHTML=`<b>${Math.min(E.k+1,D.st.length)}/${D.st.length}</b><span>${E.k>=D.st.length?'🎉 Bravo !':s.t}</span><button class="ccb ico" data-cc="ecsay" aria-label="Lire">🔊</button>`;$('#ccr').classList.toggle('ecend',!!s.end)}
/* une fois le haut-parleur touché, chaque consigne est lue */
function ccEcSay(){const E=CX&&CX.ec;if(!E||!ccEcGo.v||E.k>=CCEC[E.i].st.length)return;try{const u=new SpeechSynthesisUtterance(CCEC[E.i].st[E.k].t.replace(/[^\p{L}\p{N}\s.,!?%’':-]/gu,' '));u.lang='fr-FR';u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function ccEcStep(){const E=CX.ec,L=CCEC[E.i].st;let mv=false;while(E.k<L.length&&L[E.k].ok(CX.G)){E.k++;mv=true}if(mv){ccSnd('ding');ccEcStrip();ccEcSay()}return E.k>=L.length}
/* à chaque image : l'étape est-elle finie ? où poser la main ? */
function ccEcTick(ts){const E=CX.ec,Q=CX.geo,L=CCEC[E.i].st;if(E.end)return;if(ccEcStep()&&!CX.busy&&!CX.ask&&!E.win){E.win=1;const me=CX;setTimeout(()=>{if(CX===me&&!me.dead&&!me.busy)ccEcAfter()},me.spd?900:0)}
  let h=$('#cchand');if(!h){h=document.createElement('div');h.id='cchand';h.textContent='👆';$('#ccr').appendChild(h)}const T=E.k<L.length&&(!CX.busy||CX.ask)&&!$('#ccpause')?L[E.k].go(CX.G):null;let x=null,y;
  if(T&&T.s){const b=document.querySelector('#ccr '+T.s);if(b){const r=b.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height*.62;const V=innerHeight;if(r.top>V-20||r.bottom<20)b.scrollIntoView({block:'nearest'})}}
  else if(T&&Q&&(!Q.d3||C3.still)){const r=$('#cccv').getBoundingClientRect(),p=T.p!=null?CX.G.P[T.p]:{x:T.k%CX.G.W,y:Math.floor(T.k/CX.G.W)},q=Q.at(p.x,p.y,Q.d3?(T.p!=null?.55:.05):0);x=r.left+q[0];y=r.top+q[1]}
  h.hidden=x==null;E.xy=x==null?null:[x,y];if(x!=null)h.style.transform=`translate(${Math.round(x-22)}px,${Math.round(Math.min(innerHeight-46,y+4+Math.abs(Math.sin(ts/260))*10))}px)`}
/* l'adversaire de la leçon suit son petit scénario */
function ccEcBot(G){const E=CX.ec,A=(CCEC[E.i].bot||[])[E.b++];return A?A.a==='pass'?{a:'pass',id:A.id,to:A.to}:{a:A.a,id:A.id,cell:A.y*G.W+A.x}:{a:'end'}}
function ccEcAfter(){const E=CX.ec,G=CX.G;if(ccEcStep())return ccEcWin();if(!G.done&&!(G.tl[0]+G.tl[1]===0))return ccReady();E.end=1;const h=$('#cchand');if(h)h.hidden=true;CX.busy=true;$('#ccpan').innerHTML='<p class="ccq">Presque ! On recommence ?<small>Suis la main 👆, elle te montre où toucher.</small></p><div class="ccrow"><button class="ccb gold" data-cc="ecre">🔄 Encore une fois</button><button class="ccb" data-cc="ec">Les leçons</button></div>'}
function ccEcWin(){const i=CX.ec.i,C=ccS(),D=CCEC[i],E=C.ec=C.ec||{},neu=!E[i];E[i]=1;const all=ccEcN()>=CCEC.length,dip=neu&&all;if(neu)S.coins=(S.coins||0)+(dip?35:5);if(all)unlock('creaS');save();ccSnd('fanfare',dip);const last=i>=CCEC.length-1;
  ccPage(`${ccTop(dip?'🎓 Diplôme de coach !':'✅ Leçon réussie !','ec')}<div class="ccecw"><i>${dip?'🎓':D.m}</i><h3>${D.n}</h3><p><b>À retenir :</b> ${D.fin}</p>${neu?`<p>+${dip?35:5} 🪙</p>`:''}</div>${last?`<button class="ccb big gold" data-cc="quick">⚔️ Jouer un vrai match</button>`:`<button class="ccb big gold" data-cc="ecgo" data-v="${i+1}">Leçon suivante : ${CCEC[i+1].n} ➡️</button>`}<button class="ccb big" data-cc="ecgo" data-v="${i}">🔄 Refaire cette leçon</button><button class="ccb big" data-cc="ec">🎓 Toutes les leçons</button>`)}
/* tout premier match : on propose l'école, une seule fois */
function ccEcAsk(a,v){const C=ccS();if(navigator.webdriver||C.n||ccEcN()||C.eca)return false;C.eca=1;save();ccPage(`${ccTop('🎓 D’abord, une petite leçon ?','home')}<p class="cclead">En quelques minutes, une main te montre comment courir, passer, tacler et marquer.</p><button class="ccb big gold" data-cc="ecgo" data-v="0">🎓 Oui, montre-moi !</button><button class="ccb big" data-cc="${a}" ${v!=null?`data-v="${v}"`:''}>⚔️ Non, je joue tout de suite</button>`);return true}
function ccEcClick(a,v){if(a==='ec'){ccEcList();return true}if(a==='ecgo'){ccEcGo(v);return true}if(a==='ecre'){ccEcGo(CX.ec.i);return true}if(a==='ecsay'){ccEcGo.v=ccEcGo.v?0:1;if(ccEcGo.v)ccEcSay();else try{speechSynthesis.cancel()}catch(e){}return true}return false}
