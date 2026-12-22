/* ======================= CROSSES & CRÉATURES (1/2) : moteur du hockey de plateau, au tour par tour =======================
   Aucune dépendance à l'affichage : tout passe par des générateurs qui émettent des événements, et posent des questions
   (relancer ? quel dé ?). L'écran répond avec le doigt de l'enfant, le simulateur répond tout seul (tests d'équilibre). */
/* mv = cases, te = technique (réussit à te ou plus), ti = tir, fo = force, sv = arrêt du gardien */
const CCR={
 hum:{n:'Humains',ic:'🧒',mv:6,te:3,ti:4,fo:3,sv:4,col:'#2F7FE0',tr:'Esprit d’équipe : une relance de plus par mi-temps.',pw:['Allez, encore !','📣','Le porteur de la balle peut rejouer et gagne 3 cases.']},
 lad:{n:'Ladies',ic:'👱‍♀️',mv:6,te:3,ti:4,fo:2,sv:4,col:'#C2337E',tr:'Jeu en triangle : la première passe de chaque tour donne 2 Élan ⚡.',pw:['Une-deux','🔁','Ce tour : une joueuse qui fait une passe peut encore courir de 2 cases.']},
 tro:{n:'Trolls des Marais',ic:'🧌',mv:5,te:4,ti:4,fo:5,sv:3,col:'#5E8C31',tr:'Enracinés : la bousculade les pousse, mais ne les fait presque jamais tomber.',pw:['Tremblement','🌋','Tous les adversaires collés à un troll tombent sur les fesses.']},
 lut:{n:'Lutins',ic:'🧚',mv:7,te:3,ti:5,fo:2,sv:5,col:'#E0559B',tr:'Insaisissables : +1 pour dribbler.',pw:['Poudre de fée','✨','Ce tour : +1 case pour tous, et personne ne les gêne.']},
 rob:{n:'Robots',ic:'🤖',mv:5,te:4,ti:4,fo:4,sv:3,col:'#7C8CA3',tr:'Passes calculées : +1 en passe, gardien blindé, mais −1 en dribble.',pw:['Calcul parfait','🎯','La prochaine passe de ce tour est réussie à coup sûr.']},
 dra:{n:'Dragonnets',ic:'🐲',mv:6,te:4,ti:3,fo:4,sv:4,col:'#E4572E',tr:'Souffle chaud : très bons tireurs.',pw:['Tir de feu','🔥','Le prochain tir de ce tour gagne +2.']},
 fan:{n:'Fantômes',ic:'👻',mv:6,te:3,ti:5,fo:2,sv:4,col:'#8E7CC3',tr:'Passe-muraille : ils traversent les autres joueurs.',pw:['Brume','🌫️','Au prochain tour, l’adversaire ne peut faire que des passes courtes.']},
 pou:{n:'Poulpes Pirates',ic:'🐙',mv:5,te:3,ti:4,fo:3,sv:4,col:'#0FA3A3',tr:'Huit bras : +1 pour tacler.',pw:['Tentacules','🏴‍☠️','Ce tour : +2 à tous les tacles.']},
 yet:{n:'Yétis',ic:'❄️',mv:6,te:4,ti:4,fo:5,sv:4,col:'#55B7E8',tr:'Glisseurs : leurs sprints ne ratent jamais.',pw:['Verglas','🧊','Au prochain tour, l’adversaire perd 2 cases de déplacement.']}};
 /* débloquées à la fin de l'Aventure */
CCR.tau={n:'Taupes Masquées',ic:'🕶️',mv:6,te:4,ti:4,fo:4,sv:3,col:'#5B4A6E',tr:'Flair : +2 pour récupérer une balle libre.',pw:['Grand trou','🕳️','Au prochain tour, l’adversaire dribble à −1 et ne peut pas sprinter.']};
const CCHR=1;
const CCROLE={gk:['Gardien','🧤'],pass:['Passeur','🎯'],rap:['Rapide','⚡'],but:['Buteur','🚀'],def:['Défenseur','🛡️'],cost:['Costaud','💪']};
/* le petit plus de chaque poste */
const CCPLUS={gk:'Plonge dans les duels',pass:'Peut faire une passe lobée, par-dessus les adversaires',rap:'Crochet : relance gratuite d’un dribble raté, une fois par tour',but:'Une-touche : +1 s’il tire juste après avoir reçu une passe',def:'Anticipation : coupe les passes de plus loin, +1 pour tacler',cost:'Masse : quitter sa zone demande un dribble à −1'};
/* légendes : une par peuple, elles remplacent le Costaud */
const CCLEG={hum:['Capitaine Foudre',['ca','gl']],lad:['La Comète',['gl','la']],tro:['Mémé Gadoue',['ta','eq']],lut:['Roi Pistache',['gl','oe']],rob:['Méga-Zinzin 3000',['la','oe']],dra:['Baron Braise',['ca','eq']],fan:['Dame Courant-d’Air',['gl','de']],pou:['Barbe-Ventouse',['ta','co']],yet:['Papi Avalanche',['fo','eq']],tau:['Don Taupino',['ta','co']]};
/* cartes du coach : 2 en main au début, une de plus à la mi-temps, une seule jouée par tour */
const CCJ={rr:['🎟️','Billet doré','+2 relances'],bot:['🥾','Bottes de sept lieues','Le joueur choisi gagne 4 cases'],sub:['🧃','Potion de grand-mère','Tous tes joueurs par terre ou punis se relèvent'],el:['🔋','Pile magique','+3 Élan'],ban:['🍌','Peau de banane','Un adversaire au hasard tombe sur les fesses'],
 glue:['🍯','Crosse collante','Au prochain tour, il est très dur de tacler ton équipe (−2)'],mag:['🧲','Aimant','La balle libre vole vers ton joueur le plus proche'],swap:['🌀','Tourniquet','Le joueur choisi échange sa place avec le porteur'],fog:['🙈','Bandeau','Ce tour : le gardien adverse arrête à −1'],whis:['📢','Faux sifflet','Ce tour : personne ne gêne tes joueurs'],jok:['🃏','Joker','Ton prochain dé sera un 6 !'],wall:['⛄','Mur de neige','Au prochain tour : les tirs adverses à −1']};
/* arènes : chaque royaume a ses cases spéciales (toujours symétriques) */
const CCAR={hum:['Le Terrain du club','🏟️','Terrain classique, sans piège.'],lad:['Le Grand Stade','🌟','Terrain classique, public immense.'],tro:['Le Marais Glouglou','🐸','Vase : y entrer coûte une case de plus.','mud',[[1,-1],[5,-2],[3,-4],[7,-4]]],lut:['La Forêt aux Champignons','🍄','Champignon : une passe lancée de là vole par-dessus tout le monde.','mush',[[2,-3],[7,-1],[4,-5]]],
 rob:['L’Usine à Boulons','⚙️','Tapis roulant : à la fin de chaque tour, il emporte joueurs et balle d’une case.','belt',[[1,-2],[1,-1],[1,0],[1,1],[1,2]]],dra:['Le Volcan Grognon','🌋','Lave : ne finis pas ton tour dessus, ça brûle les fesses !','lava',[[3,-2],[6,-3],[1,-4],[5,-1]]],fan:['Le Manoir Hanté','🪦','Tombes : entre dans l’une, ressors par l’autre !','tomb',[[1,-3]]],
 pou:['Le Pont du Pirate','⚓','Trous dans le pont : pousse un adversaire dedans, il prend un bain (un tour dehors) !','hole',[[2,-2],[6,-4]]],yet:['La Banquise','🧊','Glace : glisser dessus ne coûte aucune case.','ice',[[3,-1],[4,-1],[4,-2],[5,-2],[1,-3],[2,-3]]],tau:['Les Galeries Secrètes','💎','Galeries : entre dans l’une, ressors par l’autre !','tomb',[[1,-2],[6,-1]]]};
const CCSK={gl:['Anguille','🐍','+1 pour dribbler'],la:['Passe laser','🔦','+1 pour passer'],ca:['Canon','💣','+1 pour tirer'],co:['Doigts de colle','🍯','+1 pour contrôler une balle libre'],
 fo:['Gros bras','🦾','+1 en Force'],fu:['Fusée','👟','+1 case de déplacement'],po:['Pot de colle','🕸️','Ceux qui le quittent dribblent à −1'],oe:['Œil d’aigle','🦅','Ses passes ne craignent pas les adversaires sur le chemin'],
 ta:['Voleur de balle','🧲','+1 pour tacler'],eq:['Équilibriste','🤸','Ne tombe pas quand les deux joueurs se cognent'],sc:['Patte de lapin','🐇','Une relance gratuite par mi-temps, pour lui seul'],de:['Renard du cercle','🦊','Près du but, il donne +1 aux tirs de ses copains'],mu:['Muraille','🧱','+1 pour arrêter les tirs (gardien)']};
const CCEV=[['🌞','Grand soleil','Rien à signaler. La taupe a mis ses lunettes de soleil.',''],['🌧️','Pluie magique','La balle glisse : −1 aux passes jusqu’au prochain but.','rain'],['📣','Public en folie','Les deux équipes gagnent une relance !','rr'],
 ['🕳️','Taupinières','Des cousins de l’arbitre ont creusé : 2 cases sont bloquées.','mole'],['💨','Vent dans le dos','L’équipe qui engage a +1 case par joueur à son premier tour.','wind'],['🍌','Peaux de banane','Les sprints ratent deux fois plus souvent jusqu’au prochain but.','ban'],
 ['🧃','Goûter surprise','Chaque équipe récupère son pouvoir !','pow'],['🦉','Chouette distraite','Elle passe devant les gardiens : −1 aux arrêts jusqu’au prochain but.','owl']];
/* défis communs, visibles par les deux camps : le premier qui réussit gagne une relance (idée des cartes à saisir) */
const CCCARD={p3:['🔗','3 passes réussies dans le même tour'],tk:['🧲','Voler la balle avec un tacle'],sv:['🧤','Ton gardien arrête un tir'],def:['🛡️','But d’un défenseur ou d’un costaud'],lp:['🏹','Réussir une passe de plus de 5 cases'],dr:['🐍','Réussir 2 dribbles dans le même tour'],d2:['🎪','Finir ton tour avec 2 joueurs dans le cercle adverse'],pick:['🍯','Récupérer une balle libre'],bm:['💥','Faire tomber un adversaire'],go:['🚀','Marquer après une passe du même tour']};
const CCLV={u8:{W:7,L:11,n:3,T:4,rr:3,bump:0,spr:0,D:2.7,max:6},u10:{W:9,L:13,n:4,T:5,rr:2,bump:1,spr:1,D:3.3,max:8},u12:{W:9,L:15,n:5,T:5,rr:2,bump:1,spr:2,D:3.6,max:9}};
const CCORD={3:['pass','but','cost'],4:['pass','rap','but','cost'],5:['pass','rap','but','def','cost']};
/* règles activées : d duel de tir, p pouvoirs, e Élan, c cartes du coach, x défis communs et surprises d'engagement. Absent = tout */
const CCRU={d:['🥅','Le duel de tir','Tu vises à gauche, au milieu ou à droite. Le gardien choisit où plonger. Trompe-le !'],p:['✨','Le pouvoir','Une fois par mi-temps, ton peuple a un pouvoir magique. Touche le bouton violet au bon moment.'],c:['🃏','Les cartes du coach','Tu as 2 cartes. Joue-les quand tu veux, une seule par tour.'],e:['⚡','L’Élan','Tes passes et tes tacles remplissent ton Élan ⚡. Dépense-le pour courir plus loin, mieux tirer ou rejouer.'],x:['🎯','Les défis communs','3 petits défis en haut du terrain : le premier qui en réussit un gagne une relance. Et une surprise à chaque engagement !']};
const CCRUALL='dpcex',ccRu=(G,k)=>G.ru==null||G.ru.includes(k);
const ccRnd=G=>{G.rs=(G.rs+0x6D2B79F5)|0;let t=Math.imul(G.rs^G.rs>>>15,1|G.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ccD6=G=>1+Math.floor(ccRnd(G)*6);
const ccPick=(G,a)=>a[Math.floor(ccRnd(G)*a.length)];
function ccMk(rc,role,name,num,sk){const r=CCR[rc],p={rc,role,name,num,mv:r.mv,te:r.te,ti:r.ti,fo:r.fo,sv:r.sv,sk:(sk||[]).slice()};
  if(role==='pass')p.te--;if(role==='rap'){p.mv++;p.fo--}if(role==='but')p.ti--;if(role==='cost'){p.fo++;p.mv--}if(role==='def'&&!p.sk.includes('ta'))p.sk.push('ta');
  p.sk.forEach(k=>{if(k==='fo')p.fo++;if(k==='fu')p.mv++});if(role==='gk')p.mv=2;p.te=Math.max(2,p.te);p.ti=Math.max(2,p.ti);p.fo=Math.max(1,p.fo);return p}
/* tA / tB : {race,name,color,players:[{role,name,num,sk}],rr} */
function ccNew(lv,tA,tB,o){o=o||{};const C=CCLV[lv],G={ar:o.arena||'hum',map:{},hand:[[],[]],pile:[[],[]],cp:false,aimH:[[],[]],lv,ru:o.ru==null?null:o.ru,W:C.W,L:C.L,T:C.T,half:1,mo:[0,0],cards:[],deck:[],tc:{p:0,d:0},clm:false,tl:[C.T,C.T],side:0,score:[0,0],pow:[1,1],fx:[{},{}],ev:'',mole:[],P:[],ball:{x:0,y:0,o:-1},rs:(o.seed||1)|0,tm:[],st:{},forms:[0,0],blitz:false,over:false,done:false,so:!!o.so,kind:!!o.kind,first:o.first||0};
  [tA,tB].forEach((t,s)=>{G.tm.push({race:t.race,name:t.name,color:t.color,rr:Math.max(0,C.rr+(t.race==='hum'?CCHR:0)+(t.rr||0))});
    ['gk',...CCORD[C.n]].forEach((role,i)=>{const d=(t.players||[]).find(q=>q.role===role)||{},lr=typeof d.leg==='string'&&role==='cost'?d.leg:t.race,p=ccMk(lr,role,d.name||CCROLE[role][0],d.num||i+1,d.sk);if(d.leg&&role==='cost'){const Lg=CCLEG[lr];p.leg=1;p.name=Lg[0];p.mv++;p.te=Math.max(2,p.te-1);p.ti=Math.max(2,p.ti-1);p.sk=[...new Set(p.sk.concat(Lg[1]))];if(Lg[1].includes('fo'))p.fo++}p.id=G.P.length;p.s=s;p.gk=role==='gk';p.k=d.k!=null?d.k:null;p.look=d.look||0;p.star=!!d.star;Object.assign(p,{x:-9,y:-9,st:0,left:0,spr:0,did:true,sc:p.sk.includes('sc')?1:0});G.P.push(p);G.st[p.id]={g:0,p:0,t:0,a:0}})});
  G.rr=G.tm.map(t=>t.rr);const dk=Object.keys(CCCARD).filter(k=>k!=='bm'||C.bump).map(k=>[ccRnd(G),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);G.cards=ccRu(G,'x')?dk.slice(0,3):[];G.deck=dk.slice(3);if(!ccRu(G,'p'))G.pow=[0,0];if(!G.kind){ccMap(G);if(ccRu(G,'c'))[tA,tB].forEach((t,s)=>{const d=(t.cards||Object.keys(CCJ)).map(k=>[ccRnd(G),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);G.hand[s]=d.slice(0,2);G.pile[s]=d.slice(2)})}return G}
function ccMap(G){const A=CCAR[G.ar];if(!A||!A[3])return;const m=(G.L-1)/2;A[4].forEach(([x,dy])=>{const X=Math.round(x*(G.W-1)/8),y=m+dy;if(y<1||y>G.L-2)return;const a=y*G.W+X,b=(G.L-1-y)*G.W+(G.W-1-X);G.map[a]=A[3]==='belt'?'belt-':A[3];G.map[b]=A[3]==='belt'?'belt+':A[3]})}
const ccTile=(G,x,y)=>G.map[y*G.W+x];
function* ccCard(G,s,k){if(G.kind||G.clm||!G.cards.includes(k))return;G.clm=true;(G.nc=G.nc||[0,0])[s]++;const i=G.cards.indexOf(k);G.deck.push(k);G.cards[i]=G.deck.shift();G.rr[s]++;yield{e:'card',s,k}}
/* l'Élan : il monte avec les passes et les tacles réussis ; plein (3), il donne +1 au prochain tir */
function ccMo(G,s,passe){if(ccRu(G,'e'))G.mo[s]=Math.min(5,G.mo[s]+(G.tm[s].race==='lad'&&passe&&G.tc.p===1?2:1))}
/* ---------- géométrie ---------- */
const ccCx=G=>(G.W-1)/2, ccGy=(G,s)=>s===0?0:G.L-1;/* le camp s attaque vers ccGy(s) */
const ccIn=(G,x,y)=>x>=0&&y>=0&&x<G.W&&y<G.L;
const ccCh=(ax,ay,bx,by)=>Math.max(Math.abs(ax-bx),Math.abs(ay-by));
const ccGd=(G,s,x,y)=>Math.hypot(x-ccCx(G),Math.abs(y-ccGy(G,s))+.5);
const ccInD=(G,s,x,y)=>ccGd(G,s,x,y)<=CCLV[G.lv].D+.25;
const ccAt=(G,x,y)=>G.P.find(p=>p.x===x&&p.y===y);
const ccMole=(G,x,y)=>G.mole.some(m=>m[0]===x&&m[1]===y)||G.map[y*G.W+x]==='hole';
const ccHold=G=>G.ball.o<0?null:G.P[G.ball.o];
const CCN=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
/* adversaires du camp s debout autour d'une case (la « gêne ») */
const ccTz=(G,s,x,y,noGk)=>{if(G.fx[s].free)return 0;let n=0;for(const q of G.P)if(q.s!==s&&q.st===0&&!(noGk&&q.gk)&&ccCh(q.x,q.y,x,y)===1)n++;return n};
const ccNeed=(b,m)=>Math.min(6,Math.max(2,b-m)), ccPr=n=>(7-n)/6;
/* ---------- chances ---------- */
function ccDrib(G,p,x,y,tx,ty){let m=(p.sk.includes('gl')?1:0)+(p.rc==='lut'?1:0)-(p.rc==='rob'?1:0)-(G.fx[p.s].dig?1:0)-Math.max(0,ccTz(G,p.s,tx,ty)-1);if(G.P.some(q=>q.s!==p.s&&q.st===0&&(q.role==='cost'||q.sk.includes('po'))&&ccCh(q.x,q.y,x,y)===1))m--;return ccNeed(p.te,m)}
const ccCatch=(G,p)=>ccNeed(p.te,1+(p.rc==='tau'?2:0)+(p.sk.includes('co')?1:0));
function ccLine(G,s,a,b){const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1;return G.P.filter(q=>{if(q.s===s||q.st!==0)return false;const k=((q.x-a.x)*dx+(q.y-a.y)*dy)/l2;if(k<=.08||k>=.95)return false;return Math.hypot(a.x+dx*k-q.x,a.y+dy*k-q.y)<(q.role==='def'?1.08:.75)})}
function ccPassInfo(G,p,r,lob){const mush=ccTile(G,p.x,p.y)==='mush';const d=Math.hypot(p.x-r.x,p.y-r.y),mx=G.fx[p.s].short?3.3:CCLV[G.lv].max;if(d>mx+.3)return null;const cut=lob||mush||p.sk.includes('oe')?[]:ccLine(G,p.s,p,r);
  if(G.fx[p.s].auto)return {need:1,p:1,cut:[],d};let m=(d<=3.3?1:d<=6.3?0:-1)+(p.sk.includes('la')?1:0)+(p.rc==='rob'?1:0)-Math.min(2,cut.length)-(ccTz(G,p.s,p.x,p.y)>0?1:0)-(G.ev==='rain'?1:0)-(lob?1:0)+(mush?1:0)+(G.fx[p.s].bon?1:0);const need=ccNeed(p.te,m);return {need,p:ccPr(need),cut,d}}
function ccShotInfo(G,p,x,y){if(x==null){x=p.x;y=p.y}if(!ccInD(G,p.s,x,y))return null;const dx=ccGd(G,p.s,x,y),gk=G.P.find(q=>q.s!==p.s&&q.gk);
  let m=(dx<=2.3?1:0)+(p.sk.includes('ca')?1:0)+(G.fx[p.s].shot||0)+(G.fx[p.s].bon?1:0)+(p.role==='but'&&p.ot?1:0)-(G.fx[p.s].weak?1:0)-(ccTz(G,p.s,x,y,true)>0?1:0);if(G.P.some(q=>q.s===p.s&&q!==p&&q.st===0&&q.sk.includes('de')&&ccGd(G,p.s,q.x,q.y)<=2.6))m++;
  const need=ccNeed(p.ti,m),sv=gk&&gk.st===0?ccSave(G,gk):7,ps=sv>6?0:ccPr(ccNeed(sv,2))/3+ccPr(ccNeed(sv,0))*2/3,pg=1/6+(ccPr(need)-1/6)*(1-ps);return {need,sv,p:G.kind?(need<=3?1:0):pg}}
const ccSave=(G,gk)=>ccNeed(gk.sv,(gk.sk.includes('mu')?1:0)-(G.ev==='owl'?1:0)-(G.fx[1-gk.s].blind?1:0)-(ccCh(gk.x,gk.y,Math.round(ccCx(G)),ccGy(G,1-gk.s))>1?1:0));
function ccTackInfo(G,p,c){const sup=G.P.filter(q=>q.s===p.s&&q!==p&&q.st===0&&ccCh(q.x,q.y,c.x,c.y)===1).length;const m=Math.min(2,sup)+(p.fo>c.fo?1:p.fo<c.fo?-1:0)+(p.sk.includes('ta')?1:0)+(p.rc==='pou'?1:0)+(G.fx[p.s].tack||0)-(c.te<=2?1:0);const need=ccNeed(5,m);return {need,p:ccPr(need),sup}}
function ccBumpInfo(G,p,c){const sp=(a,b)=>G.P.filter(q=>q.s===a.s&&q!==a&&q.st===0&&ccCh(q.x,q.y,b.x,b.y)===1&&ccTz(G,q.s,q.x,q.y)<=1).length;const A=p.fo+sp(p,c),B=c.fo+sp(c,p);return A>=2*B?{n:3,me:true}:A>B?{n:2,me:true}:A===B?{n:1,me:true}:B>=2*A?{n:3,me:false}:{n:2,me:false}}
/* cases atteignables avec la meilleure chance : couche par couche de déplacement */
const ccStep=(G,p,c,z,tx,ty)=>{const t=G.map[ty*G.W+tx];return (t==='ice'?0:t==='mud'&&p.rc!=='tro'?2:1)+(!c&&z>0&&G.lv!=='u8'?1:0)};
const ccTwin=(G,x,y)=>G.map[y*G.W+x]==='tomb'?[G.W-1-x,G.L-1-y]:null;
function ccReach(G,p,carry,from){const out=new Map();if(p.st===2||p.did&&from==null)return out;const c=carry==null?G.ball.o===p.id:carry,left=p.left,mx=left+p.spr,up=p.st===1?3:0,W=G.W,sx=from?from.x:p.x,sy=from?from.y:p.y;if(up>mx)return out;
  const occ=new Uint8Array(W*G.L);for(const q of G.P)if(q!==p)occ[q.y*W+q.x]=1;for(const m of G.mole)occ[m[1]*W+m[0]]=2;for(const k in G.map)if(G.map[k]==='hole')occ[k]=2;const lay=[];for(let k=0;k<=mx+1;k++)lay.push(new Map());lay[up].set(sy*W+sx,{p:1,pv:null});
  const tzc={},tz=(x,y)=>{const k=y*W+x;return tzc[k]==null?(tzc[k]=ccTz(G,p.s,x,y)):tzc[k]},sprP=p.rc==='yet'?1:G.ev==='ban'?4/6:5/6;
  for(let k=up;k<=mx;k++)for(const [cell,n] of lay[k]){if(n.end)continue;const x=cell%W,y=(cell-x)/W,z=tz(x,y);
    for(const [dx,dy] of CCN){const tx=x+dx,ty=y+dy;if(!ccIn(G,tx,ty))continue;const t=ty*W+tx;if(occ[t]===2||occ[t]===1&&p.rc!=='fan')continue;if(p.gk&&!ccInD(G,1-p.s,tx,ty))continue;
      const cost=k+ccStep(G,p,c,z,tx,ty);if(cost>mx)continue;let q=n.p;const s0=Math.max(0,k-left),s1=Math.max(0,cost-left);for(let i=s0;i<s1;i++)q*=sprP;if(c&&z>0)q*=ccPr(ccDrib(G,p,x,y,tx,ty));
      const lb=G.ball.o<0&&!c&&G.ball.x===tx&&G.ball.y===ty;if(lb)q*=ccPr(ccCatch(G,p));const e=lay[cost].get(t);if(!e||q>e.p+1e-9)lay[cost].set(t,{p:q,pv:[k,cell],end:lb})}
    const tw=p.gk?null:ccTwin(G,x,y);if(tw&&(n.pv||k===up)){const t=tw[1]*W+tw[0];if(!occ[t]){const e=lay[k].get(t);if(!e)lay[k].set(t,{p:n.p,pv:[k,cell]})}}}
  for(let k=up;k<=mx;k++)for(const [cell,n] of lay[k]){if(occ[cell]||(cell===sy*W+sx))continue;const o=out.get(cell);if(!o||n.p>o.p+1e-6)out.set(cell,{p:n.p,cost:k,k,cell})}
  out.path=cell=>{const r=out.get(cell);if(!r)return null;const pa=[];let k=r.k,cc=cell;while(true){const n=lay[k].get(cc);if(!n.pv)break;pa.unshift([cc%W,(cc-cc%W)/W]);[k,cc]=n.pv}return pa};return out}
/* ---------- briques du jeu (générateurs) ---------- */
function* ccRoll(G,p,need,kind){if(G.kind){const ok=need<=3;yield{e:'roll',id:p.id,s:p.s,need,v:ok?Math.max(need,4):2,ok,kind};return{ok,v:ok?4:2}}
  if(need<=1)return{ok:true,v:5};let v=ccD6(G);if(G.fx[p.s].six&&kind!=='save'){G.fx[p.s].six=0;v=6}let ok=v>=need;yield{e:'roll',id:p.id,s:p.s,need,v,ok,kind};
  if(!ok&&kind!=='save'){if(kind==='drib'&&p.role==='rap'&&p.hk){p.hk=0;yield{e:'say',t:`⚡ Crochet de ${p.name} ! Il se reprend.`};v=ccD6(G);ok=v>=need;yield{e:'roll',id:p.id,s:p.s,need,v,ok,kind,re:1}}
    if(ok){}else if(p.sc>0){p.sc=0;yield{e:'say',t:`🐇 Patte de lapin ! ${p.name} relance gratuitement.`};v=ccD6(G);ok=v>=need;yield{e:'roll',id:p.id,s:p.s,need,v,ok,kind,re:1}}
    else if(G.rr[p.s]>0){const a=yield{e:'ask',q:'rr',s:p.s,id:p.id,need,v,kind};if(a){G.rr[p.s]--;v=ccD6(G);ok=v>=need;yield{e:'roll',id:p.id,s:p.s,need,v,ok,kind,re:1}}}}return{ok,v}}
function ccGive(G,p){G.ball={x:p.x,y:p.y,o:p.id}}
function* ccScatter(G,x,y,n){G.ball={x,y,o:-1};for(let i=0;i<8;i++){const opts=CCN.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>ccIn(G,a,b)&&!ccMole(G,a,b));[x,y]=ccPick(G,opts);G.ball={x,y,o:-1};yield{e:'ball',x,y,roll:1};if(--n>0)continue;
    const q=ccAt(G,x,y);if(!q)return;if(q.st!==0)continue;const need=ccNeed(q.te,0),v=ccD6(G);if(v>=need){ccGive(G,q);yield{e:'get',id:q.id};return}}
  const q=ccAt(G,x,y);if(q&&q.st===0){ccGive(G,q);yield{e:'get',id:q.id}}}
function* ccLost(G,s,why){const h=ccHold(G);if(h&&h.s===s){yield{e:'say',t:'😅 Ouf ! La balle reste dans l’équipe.'};return}G.over=true;yield{e:'turnover',s,why}}
function* ccFall(G,p,drop){if(p.st===0)p.st=1;yield{e:'fall',id:p.id};if(drop&&G.ball.o===p.id)yield*ccScatter(G,p.x,p.y,1)}
function* ccMove(G,p,path){if(p.st===1){p.left-=3;if(p.left<0){p.spr+=p.left;p.left=0}p.st=0;yield{e:'up',id:p.id}}
  for(const [tx,ty] of path){const c=G.ball.o===p.id;if(ccCh(p.x,p.y,tx,ty)>1||ccTwin(G,p.x,p.y)&&ccTwin(G,p.x,p.y)[0]===tx&&ccTwin(G,p.x,p.y)[1]===ty){p.x=tx;p.y=ty;if(c){G.ball.x=tx;G.ball.y=ty}yield{e:'warp',id:p.id,x:tx,y:ty};continue}const z=ccTz(G,p.s,p.x,p.y);let cost=ccStep(G,p,c,z,tx,ty);
    if(c&&z>0){const need=ccDrib(G,p,p.x,p.y,tx,ty),r=yield*ccRoll(G,p,need,'drib');if(!r.ok){p.left=0;p.spr=0;yield{e:'say',t:`😵 ${p.name} perd la balle en dribblant !`};yield*ccScatter(G,p.x,p.y,1);yield*ccLost(G,p.s,'Dribble raté');return}G.st[p.id].a++;if(++G.tc.d===2)yield*ccCard(G,p.s,'dr')}
    let fell=false;while(cost-->0){if(p.left>0)p.left--;else{p.spr--;if(p.rc!=='yet'&&!fell){const r=yield*ccRoll(G,p,G.ev==='ban'?3:2,'sprint');if(!r.ok)fell=true}}}
    p.x=tx;p.y=ty;if(c){G.ball.x=tx;G.ball.y=ty}yield{e:'step',id:p.id,x:tx,y:ty};
    if(fell){yield{e:'say',t:`🤕 ${p.name} court trop vite et glisse sur les fesses !`};p.left=0;p.spr=0;yield*ccFall(G,p,true);if(c)yield*ccLost(G,p.s,'Chute en sprintant');return}
    if(G.ball.o<0&&G.ball.x===tx&&G.ball.y===ty&&!ccG0(G,tx,ty,p)){const r=yield*ccRoll(G,p,ccCatch(G,p),'pick');if(r.ok){ccGive(G,p);yield{e:'get',id:p.id};yield*ccCard(G,p.s,'pick')}else{p.left=0;p.spr=0;yield*ccScatter(G,tx,ty,1);yield*ccLost(G,p.s,'Contrôle raté')}return}}}
const ccG0=(G,x,y,p)=>G.P.some(q=>q!==p&&q.x===x&&q.y===y);
function* ccPass(G,p,r,lob){const I=ccPassInfo(G,p,r,lob);p.did=true;p.left=0;p.spr=0;if(G.fx[p.s].ud&&!p.gk){p.did=false;p.left=2}const auto=G.fx[p.s].auto;G.fx[p.s].auto=0;G.fx[p.s].bon=0;const x=yield*ccRoll(G,p,I.need,'pass');
  if(x.ok){yield{e:'pass',id:p.id,to:r.id,ok:1,lob};ccGive(G,r);r.ot=true;yield{e:'get',id:r.id};G.st[p.id].p++;G.lastP=p.id;G.tc.p++;ccMo(G,p.s,true);if(G.tc.p===3)yield*ccCard(G,p.s,'p3');if(I.d>5.05)yield*ccCard(G,p.s,'lp');return}
  if(x.v===1&&I.cut.length){const q=I.cut[0];yield{e:'pass',id:p.id,to:q.id,ok:0};ccGive(G,q);yield{e:'get',id:q.id};yield{e:'say',t:`✋ Interception de ${q.name} !`};G.st[q.id].t++;G.over=true;yield{e:'turnover',s:p.s,why:'Passe interceptée'};return}
  yield{e:'pass',id:p.id,to:r.id,ok:0};yield*ccScatter(G,r.x,r.y,1);yield*ccLost(G,p.s,'Passe ratée')}
function* ccGoal(G,p){G._gs=p.s;G.score[p.s]++;G.st[p.id].g++;if(G.lastP!=null&&G.P[G.lastP].s===p.s&&G.lastP!==p.id)G.st[G.lastP].a+=2;if(ccRu(G,'e'))G.mo[1-p.s]=Math.min(5,G.mo[1-p.s]+1);yield{e:'goal',id:p.id,s:p.s};if(p.role==='def'||p.role==='cost')yield*ccCard(G,p.s,'def');if(G.tc.p>0)yield*ccCard(G,p.s,'go');G.goal=true;G.over=true}
function* ccShotRes(G,p,need,svm,pc){const gk=G.P.find(q=>q.s!==p.s&&q.gk);if(G.kind){const ok=need<=3;yield{e:'roll',id:p.id,s:p.s,need,v:ok?5:2,ok,kind:'shot'};yield{e:'shot',id:p.id,r:ok?'goal':'save'};if(ok)yield*ccGoal(G,p);else{ccGive(G,gk);G.over=true;yield{e:'turnover',s:p.s,why:'Tir arrêté'}}return}
  /* le duel : le tireur vise en secret, le gardien choisit où plonger */
  const DU=ccRu(G,'d'),aim=(DU?yield{e:'ask',q:'aim',s:p.s,id:p.id,need,pc}:ccAuto(G,{q:'aim',s:p.s,need},1))||'C';let dv=null;G.aimH[p.s].push(aim);if(aim==='C')need=Math.max(2,need-1);
  if(gk.st===0){const tell=ccRnd(G)<.55?aim:'LCR'[Math.floor(ccRnd(G)*3)];dv=(DU?yield{e:'ask',q:'dive',s:gk.s,id:gk.id,by:p.id,tell}:ccAuto(G,{q:'dive',s:gk.s},1))||{d:'C'};if(dv.el&&G.mo[gk.s]>0)G.mo[gk.s]--;else dv.el=false}
  yield{e:'duel',id:p.id,gk:gk.id,aim,dive:dv&&dv.d,el:dv&&dv.el};
  const x=yield*ccRoll(G,p,need,'shot');G.fx[p.s].shot=0;G.fx[p.s].bon=0;if(!x.ok){yield{e:'shot',id:p.id,r:'miss'};if(gk.st===0||pc){gk.st=0;ccGive(G,gk);yield{e:'get',id:gk.id}}else yield*ccScatter(G,gk.x,gk.y,1);yield*ccLost(G,p.s,'Tir à côté');return}
  if(x.v===6){yield{e:'shot',id:p.id,r:'goal',top:1};yield*ccGoal(G,p);return}
  if(gk.st!==0){yield{e:'shot',id:p.id,r:'goal'};yield*ccGoal(G,p);return}
  const sn=ccNeed(ccSave(G,gk),(dv.d===aim?2:0)+(dv.el?1:0)-(svm||0)),v=yield*ccRoll(G,gk,sn,'save');if(!v.ok){yield{e:'shot',id:p.id,r:'goal'};yield*ccGoal(G,p);return}
  G.st[gk.id].t++;yield{e:'shot',id:p.id,r:'save'};yield*ccCard(G,gk.s,'sv');if(v.v===6||pc){ccGive(G,gk);yield{e:'get',id:gk.id};yield*ccLost(G,p.s,'Arrêt du gardien');return}
  const ft=G.P.find(q=>q.s!==p.s&&!q.gk&&q.st===0&&ccInD(G,p.s,q.x,q.y));if(ft&&!G.pcd&&ccD6(G)<=3){G.pcd=1;yield{e:'say',t:`🦶 Le rebond touche le pied de ${ft.name} !`};yield{e:'foul',id:ft.id,pc:true,foot:1};yield*ccPC(G,p.s);return}
  yield{e:'say',t:'💥 REBOND ! La balle traîne devant le but !'};yield*ccScatter(G,gk.x,gk.y,2);const h=ccHold(G);if(h&&h.s!==p.s)yield*ccLost(G,p.s,'Dégagement')}
function* ccPC(G,s){const c=G.P.filter(q=>q.s===s&&!q.gk&&q.st!==2).sort((a,b)=>a.ti-(a.sk.includes('ca')?1:0)-b.ti+(b.sk.includes('ca')?1:0))[0]||G.P.find(q=>q.s===s&&!q.gk);yield{e:'pc',s,id:c.id};const a=yield{e:'ask',q:'pc',s,id:c.id};c.st=0;const f=a==='flick';yield*ccShotRes(G,c,ccNeed(c.ti,(f?0:1)+(c.sk.includes('ca')?1:0)),f?1:0,true)}
function* ccTackle(G,p,c){const I=ccTackInfo(G,p,c);p.did=true;p.left=0;p.spr=0;const r=yield*ccRoll(G,p,I.need,'tack');
  if(r.ok){ccGive(G,p);G.st[p.id].t++;yield{e:'get',id:p.id};ccMo(G,p.s);yield{e:'say',t:`🧲 ${p.name} vole la balle !`};yield*ccCard(G,p.s,'tk');p.did=false;p.left=2;return}
  if(r.v===1&&!G.kind){p.st=2;const inD=ccInD(G,c.s,c.x,c.y);yield{e:'foul',id:p.id,pc:inD};if(inD)yield*ccPC(G,c.s);if(!G.over){G.over=true;yield{e:'turnover',s:p.s,why:'Faute'}}else if(!G.goal)G.over=true;return}
  yield{e:'say',t:`🙃 ${p.name} tacle dans le vide.`}}
const CCBF=[null,['🙈','Raté : il tombe'],['😵','Les deux tombent'],['👉','Poussé'],['👉','Poussé'],['💫','Poussé, et tombe s’il n’est pas équilibriste'],['💥','Poussé et par terre']];
const ccFaceV=(G,p,c,v)=>v===6?5:v===5?(c.sk.includes('eq')||c.rc==='tro'?2:4):v===2?(p.sk.includes('eq')?(c.sk.includes('eq')?1.5:4.5):0):v===1?-1:2;
function* ccBump(G,p,c){const I=ccBumpInfo(G,p,c);if(p.moved)G.blitz=true;p.did=true;p.left=0;p.spr=0;let d=[];for(let i=0;i<I.n;i++)d.push(ccD6(G));let k=0;
  if(I.n>1){if(I.me){k=yield{e:'ask',q:'bump',s:p.s,id:p.id,to:c.id,d,best:d.map((v,i)=>[ccFaceV(G,p,c,v),i]).sort((a,b)=>b[0]-a[0])[0][1]};k=k||0}else k=d.map((v,i)=>[ccFaceV(G,p,c,v),i]).sort((a,b)=>a[0]-b[0])[0][1]}
  let v=d[k];yield{e:'bump',id:p.id,to:c.id,d,k};
  if((v===1||v===2&&!p.sk.includes('eq'))&&G.rr[p.s]>0){const a=yield{e:'ask',q:'rr',s:p.s,id:p.id,need:3,v,kind:'bump'};if(a){G.rr[p.s]--;v=ccD6(G);yield{e:'bump',id:p.id,to:c.id,d:[v],k:0}}}
  if(v===1){yield*ccFall(G,p,true);G.over=true;yield{e:'turnover',s:p.s,why:'Bousculade ratée'};return}
  if(v===2){if(!c.sk.includes('eq'))yield*ccFall(G,c,true);if(!p.sk.includes('eq')){yield*ccFall(G,p,true);G.over=true;yield{e:'turnover',s:p.s,why:'La taupe a tout vu : les deux par terre'}}return}
  const dx=Math.sign(c.x-p.x),dy=Math.sign(c.y-p.y),i=CCN.findIndex(n=>n[0]===dx&&n[1]===dy),o=[i,(i+1)%8,(i+7)%8].map(j=>[c.x+CCN[j][0],c.y+CCN[j][1]]).filter(([a,b])=>ccIn(G,a,b)&&!ccAt(G,a,b)&&!ccMole(G,a,b));
  if(G.map[(c.y+dy)*G.W+c.x+dx]==='hole'&&ccIn(G,c.x+dx,c.y+dy)&&v>2){yield{e:'splash',id:c.id,x:c.x+dx,y:c.y+dy};const had=G.ball.o===c.id;c.st=2;if(had)yield*ccScatter(G,c.x,c.y,1);yield*ccCard(G,p.s,'bm');return}
  if(o.length){const [a,b]=o[0],had=G.ball.o===c.id;c.x=a;c.y=b;if(had){G.ball.x=a;G.ball.y=b}yield{e:'push',id:c.id,x:a,y:b}}
  let fall=v===6||v===5&&!c.sk.includes('eq');if(fall&&c.rc==='tro'&&v!==6)fall=false;if(fall){yield*ccFall(G,c,true);yield*ccCard(G,p.s,'bm')}}
function* ccPower(G,s){const rc=G.tm[s].race,F=G.fx[s],O=G.fx[1-s];G.pow[s]=0;yield{e:'power',s,rc};
  if(rc==='hum'){const h=ccHold(G);if(h&&h.s===s){h.did=false;h.left+=3}}else if(rc==='lad')F.ud=1;else if(rc==='tro'){for(const q of G.P.filter(q=>q.s!==s&&!q.gk&&q.st===0&&G.P.some(t=>t.s===s&&t.st===0&&ccCh(t.x,t.y,q.x,q.y)===1)))yield*ccFall(G,q,true)}
  else if(rc==='lut'){F.free=1;G.P.forEach(q=>{if(q.s===s&&!q.did&&!q.gk)q.left+=1})}else if(rc==='rob')F.auto=1;else if(rc==='dra')F.shot=2;else if(rc==='fan')O.short=1;else if(rc==='pou')F.tack=2;else if(rc==='yet')O.slow=2;else if(rc==='tau')O.dig=1}
/* l'Élan se dépense : 1 = +2 cases, 2 = +1 à la prochaine passe ou au prochain tir, 3 = un joueur rejoue */
function ccElanOk(G,k,p){const s=G.side;if(G.kind||G.mo[s]<k)return false;return k===1?!!p&&p.s===s&&!p.did&&p.st!==2&&!p.gk:k===2?!G.fx[s].bon:!!p&&p.s===s&&p.did&&p.st===0&&!p.gk&&!p.re}
function* ccElan(G,k,p){if(!ccElanOk(G,k,p))return;G.mo[G.side]-=k;if(k===1)p.left+=2;else if(k===2)G.fx[G.side].bon=1;else{p.did=false;p.left=Math.max(p.left,2);p.re=1}yield{e:'elan',s:G.side,k,id:p?p.id:null}}
function ccCoachOk(G,k,p){const s=G.side,h=ccHold(G);if(G.kind||G.cp||!G.hand[s].includes(k))return false;if(k==='bot')return !!p&&p.s===s&&!p.did&&p.st!==2&&!p.gk;if(k==='swap')return !!p&&p.s===s&&!p.gk&&h&&h.s===s&&!h.gk&&p!==h&&p.st===0;if(k==='mag')return !h&&G.P.some(q=>q.s===s&&q.st===0&&!q.gk);if(k==='sub')return G.P.some(q=>q.s===s&&q.st!==0);return true}
function* ccCoach(G,k,p){if(!ccCoachOk(G,k,p))return;const s=G.side,F=G.fx[s],O=G.fx[1-s];G.cp=true;G.hand[s].splice(G.hand[s].indexOf(k),1);yield{e:'coach',s,k,id:p?p.id:null};
  if(k==='rr')G.rr[s]+=2;else if(k==='bot')p.left+=4;else if(k==='sub')G.P.forEach(q=>{if(q.s===s&&q.st!==0){const w=q.st===2;q.st=0;if(w){q.did=false;q.left=q.mv}}});else if(k==='el')G.mo[s]=Math.min(5,G.mo[s]+3);else if(k==='ban'){const a=G.P.filter(q=>q.s!==s&&!q.gk&&q.st===0);if(a.length)yield*ccFall(G,ccPick(G,a),true)}
  else if(k==='glue')O.tack=(O.tack||0)-2;else if(k==='mag'){const q=G.P.filter(q=>q.s===s&&q.st===0&&!q.gk).sort((a,b)=>ccCh(a.x,a.y,G.ball.x,G.ball.y)-ccCh(b.x,b.y,G.ball.x,G.ball.y))[0];ccGive(G,q);yield{e:'get',id:q.id}}
  else if(k==='swap'){const h=ccHold(G),x=h.x,y=h.y;h.x=p.x;h.y=p.y;p.x=x;p.y=y;ccGive(G,h);yield{e:'warp',id:h.id,x:h.x,y:h.y};yield{e:'warp',id:p.id,x,y}}else if(k==='fog')F.blind=1;else if(k==='whis')F.free=1;else if(k==='jok')F.six=1;else if(k==='wall')O.weak=1}
/* ---------- mise en place, tours, mi-temps ---------- */
const CCFORM=[['Équilibrée','⚖️',[[0,0],[-3,2],[3,2],[-1,4],[1,4]]],['Tout en attaque','⚔️',[[0,0],[-3,1],[3,1],[-1,2],[2,4]]],['Le mur','🏰',[[0,0],[-2,3],[2,3],[-1,5],[1,5]]]];
function* ccKick(G,s){G.goal=false;G.over=false;G.mole=[];G.ev='';G.lastP=null;G.ballS=s;for(const k of [s,1-s]){const a=yield{e:'ask',q:'form',s:k,kick:k===s};G.forms[k]=a==null?0:a}ccPlace(G,s);yield{e:'place',s};
  if(!G.kind&&ccRu(G,'x')){const E=CCEV[Math.floor(ccRnd(G)*CCEV.length)];if(E[3]==='rr')G.rr=G.rr.map(x=>x+1);else if(E[3]==='pow')G.pow=[1,1];else if(E[3]==='mole'){for(let i=0;i<2;i++){for(let t=0;t<30;t++){const x=Math.floor(ccRnd(G)*G.W),y=2+Math.floor(ccRnd(G)*(G.L-4));if(!ccAt(G,x,y)&&!ccMole(G,x,y)){G.mole.push([x,y]);break}}}}else if(E[3]==='wind')G.fx[s].wind=1;else G.ev=E[3];yield{e:'event',ev:E}}
  G.side=s;yield*ccStart(G)}
function ccPlace(G,s){const mid=(G.L-1)/2,cx=ccCx(G);G.P.forEach(p=>{p.st=0;p.did=true;p.x=-9;p.y=-9});for(const k of [0,1]){const f=CCFORM[G.forms[k]][2],own=k===0?G.L-1:0,dir=k===0?-1:1;let i=0;G.P.filter(p=>p.s===k).forEach(p=>{if(p.gk){p.x=cx;p.y=own;return}let [dx,dd]=f[i++];if(k!==s)dd=Math.max(2,dd+1);else if(i>1)dd=Math.max(1,dd);let dep=Math.max(1,mid-dd-(k===s?1:0)),x=Math.max(0,Math.min(G.W-1,cx+Math.max(-cx,Math.min(cx,dx))));for(let t=0;t<20&&(ccAt(G,x,own+dir*dep)||ccMole(G,x,own+dir*dep)||G.map[(own+dir*dep)*G.W+x]==='lava');t++)x=(x+1)%G.W;p.x=x;p.y=own+dir*dep})}
  ccGive(G,G.P.find(p=>p.s===s&&!p.gk))}
function* ccStart(G){const s=G.side,F=G.fx[s];G.over=false;G.tc={p:0,d:0};G.clm=false;G.cp=false;G.pcd=0;G.lastP=null;G.P.forEach(p=>{p.ot=false;p.hk=1;p.re=0});G.blitz=false;G.P.forEach(p=>{p.moved=false;if(p.s!==s){p.did=true;p.left=0;return}const ok=p.st!==2;p.did=!ok;p.left=ok?Math.max(1,p.mv-(F.slow&&!p.gk?F.slow:0)+(F.wind&&!p.gk?1:0)):0;p.spr=ok&&!p.gk&&!F.dig?CCLV[G.lv].spr:0});F.wind=0;yield{e:'turn',s,n:G.T-G.tl[s]+1}}
function* ccEnd(G){const s=G.side;if(G.P.filter(p=>p.s===s&&!p.gk&&p.st===0&&ccInD(G,s,p.x,p.y)).length>=2)yield*ccCard(G,s,'d2');G.P.forEach(p=>{if(p.s===s&&p.st===2)p.st=0;if(p.s===s){p.did=true;p.left=0;p.spr=0}});G.fx[s]={};
  if(!G.goal)for(const k in G.map){const t=G.map[k],x=k%G.W,y=(k-x)/G.W;if(t==='lava'){const q=ccAt(G,x,y);if(q&&q.s===s&&q.st===0&&q.rc!=='dra'){yield{e:'burn',id:q.id};yield*ccFall(G,q,true)}}}
  if(!G.goal){const mv=[];for(const k in G.map)if(G.map[k][0]==='b')mv.push([+k%G.W,Math.floor(k/G.W),G.map[k]==='belt-'?-1:1]);mv.sort((a,b)=>a[2]*(a[1]-b[1])*-1);for(const [x,y,d] of mv){const q=ccAt(G,x,y),ty=y+d;if(q){if(ccAt(G,x,ty)||ccMole(G,x,ty)||q.belt)continue;q.y=ty;q.belt=1;if(G.ball.o===q.id)G.ball.y=ty;yield{e:'push',id:q.id,x,y:ty,belt:1}}else if(G.ball.o<0&&G.ball.x===x&&G.ball.y===y&&!G._bm&&!ccAt(G,x,ty)&&!ccMole(G,x,ty)){G._bm=1;G.ball.y=ty;yield{e:'ball',x,y:ty}}}G.P.forEach(q=>q.belt=0);G._bm=0}
  G.tl[s]--;if(G.goal&&(G.tl[0]>0||G.tl[1]>0)){/* engagement pour l'équipe qui a encaissé */const c=1-G.goalS;if(G.tl[c]>0){yield*ccKick(G,c);return}G.goal=false}
  if(G.tl[1-s]>0){G.side=1-s;yield*ccStart(G);return}if(G.tl[s]>0){G.side=s;yield*ccStart(G);return}
  if(G.half===1){G.half=2;G.tl=[G.T,G.T];G.rr=G.tm.map(t=>t.rr);G.pow=ccRu(G,'p')?[1,1]:[0,0];G.fx=[{},{}];G.P.forEach(p=>p.sc=p.sk.includes('sc')?1:0);G.hand.forEach((h,s)=>{if(G.pile[s].length)h.push(G.pile[s].shift())});yield{e:'half'};yield*ccKick(G,1-G.first);return}
  if(G.score[0]===G.score[1]&&G.so)yield*ccSO(G);G.done=true;yield{e:'end'}}
function* ccSO(G){yield{e:'so'};const pen=[0,0],sh=[0,1].map(s=>G.P.filter(p=>p.s===s&&!p.gk).sort((a,b)=>a.ti-b.ti));for(let i=0;i<20;i++){for(const s of [0,1]){const p=sh[s][i%sh[s].length],gk=G.P.find(q=>q.s!==s&&q.gk);gk.st=0;const aim=(yield{e:'ask',q:'aim',s,id:p.id,need:Math.max(2,p.ti-1),so:1})||'C',dv=(yield{e:'ask',q:'dive',s:1-s,id:gk.id,by:p.id,tell:ccRnd(G)<.55?aim:'LCR'[Math.floor(ccRnd(G)*3)],so:1})||{d:'C'};yield{e:'duel',id:p.id,gk:gk.id,aim,dive:dv.d,so:1};const a=ccD6(G),b=ccD6(G),ok=a>=Math.max(2,p.ti-1-(aim==='C'?1:0))&&(a===6||b<ccNeed(gk.sv,dv.d===aim?2:0));if(ok)pen[s]++;yield{e:'sotry',s,id:p.id,ok,pen:pen.slice(),v:a,w:b}}if(i>=2&&pen[0]!==pen[1])break}G.pen=pen}
function* ccBegin(G){yield*ccKick(G,G.first)}
/* une action {a:'move'|'pass'|'shoot'|'tack'|'bump'|'power'|'end',id,to,cell} */
function* ccAct(G,A){const p=A.id!=null?G.P[A.id]:null;if(G.done)return;
  if(A.a==='move'){const r=ccReach(G,p),pa=r.path&&r.has(A.cell)?r.path(A.cell):null;if(!pa)return;p.moved=true;yield*ccMove(G,p,pa)}
  else if(A.a==='pass'||A.a==='lob')yield*ccPass(G,p,G.P[A.to],A.a==='lob');else if(A.a==='elan')yield*ccElan(G,A.k,p);else if(A.a==='coach')yield*ccCoach(G,A.k,p);else if(A.a==='shoot'){p.did=true;p.left=0;p.spr=0;yield*ccShotRes(G,p,ccShotInfo(G,p).need,0)}
  else if(A.a==='tack')yield*ccTackle(G,p,G.P[A.to]);else if(A.a==='bump')yield*ccBump(G,p,G.P[A.to]);else if(A.a==='power')yield*ccPower(G,G.side);else if(A.a==='end')G.over=true;
  if(G.goal)G.goalS=G.P.length&&G._gs!=null?G._gs:G.side;if(G.kind)return;if(G.over)yield*ccEnd(G)}

/* actions permises pour un joueur, hors déplacement */
function ccOpts(G,p){const o=[];if(p.s!==G.side||p.did||p.st!==0)return o;const c=G.ball.o===p.id;if(c){const S0=ccShotInfo(G,p);if(S0&&!p.gk)o.push({a:'shoot',id:p.id,p:S0.p,need:S0.need,sv:S0.sv});G.P.forEach(r=>{if(r.s===p.s&&r!==p&&r.st===0){const I=ccPassInfo(G,p,r);if(I)o.push({a:'pass',id:p.id,to:r.id,p:I.p,need:I.need,cut:I.cut.length});if(I&&I.cut.length&&p.role==='pass'&&G.lv!=='u8'){const J=ccPassInfo(G,p,r,true);o.push({a:'lob',id:p.id,to:r.id,p:J.p,need:J.need,cut:0})}}})}
  else G.P.forEach(q=>{if(q.s===p.s||q.st!==0||ccCh(q.x,q.y,p.x,p.y)!==1)return;if(G.ball.o===q.id&&!q.gk){const I=ccTackInfo(G,p,q);o.push({a:'tack',id:p.id,to:q.id,p:I.p,need:I.need,sup:I.sup})}if(CCLV[G.lv].bump&&!q.gk&&!p.gk&&(!p.moved||!G.blitz)){const I=ccBumpInfo(G,p,q);o.push({a:'bump',id:p.id,to:q.id,n:I.n,me:I.me})}});return o}
/* ---------- l'ordinateur : il choisit une action à la fois ---------- */
function ccVal(G,s,x,y){const d=ccGd(G,s,x,y);return .4*Math.exp(-Math.max(0,d-2.6)/4.2)}
function ccHoldV(G,s,x,y){let th=0;for(const q of G.P)if(q.s!==s&&q.st===0&&!q.gk&&ccCh(q.x,q.y,x,y)-1<=q.mv)th++;return ccVal(G,s,x,y)*.62*Math.pow(.87,th)}
const ccMix=(G,l)=>l==null||l===Math.floor(l)?l:Math.floor(l)+(ccRnd(G)<l-Math.floor(l)?1:0);
function ccAI(G,lvl){lvl=ccMix(G,lvl);const s=G.side,me=G.P.filter(p=>p.s===s),h=ccHold(G),lvN=lvl==null?2:lvl,last=G.tl[s]===1,noise=()=>lvN===0?(ccRnd(G)-.5)*.5:lvN===1?(ccRnd(G)-.5)*.16:0,LOSS=last?.02:.11;
  const fresh=me.filter(p=>!p.did&&p.st!==2&&p.left>0&&!p.moved);
  if(G.pow[s]&&lvN>0){const rc=G.tm[s].race,mine=h&&h.s===s;let go=false;if(rc==='lad')go=mine&&!h.did&&!h.gk&&me.some(r=>r!==h&&!r.did&&r.st===0&&ccCh(r.x,r.y,h.x,h.y)<=4)&&ccGd(G,s,h.x,h.y)<8;else if(rc==='hum')go=mine&&h.did&&ccGd(G,s,h.x,h.y)<6;else if(rc==='tro')go=G.P.filter(q=>q.s!==s&&!q.gk&&q.st===0&&me.some(t=>t.st===0&&ccCh(t.x,t.y,q.x,q.y)===1)).length>=(h&&h.s!==s?1:2);
    else if(rc==='lut')go=mine&&!h.did&&ccTz(G,s,h.x,h.y)>0||mine&&!h.did&&ccGd(G,s,h.x,h.y)<9&&ccGd(G,s,h.x,h.y)>4;else if(rc==='rob')go=mine&&!h.did&&!h.gk&&me.some(r=>r!==h&&!r.did&&ccInD(G,s,r.x,r.y));else if(rc==='dra')go=mine&&!h.did&&ccInD(G,s,h.x,h.y);else if(rc==='pou')go=h&&h.s!==s&&!h.gk&&me.some(t=>!t.did&&t.st===0&&ccCh(t.x,t.y,h.x,h.y)===1);else if(rc==='fan'||rc==='yet')go=G.tl[1-s]>0&&(!mine||me.every(t=>t.did||t.moved));if(go)return{a:'power'}}
  /* cartes et Élan */
  if(lvN>0&&!G.cp&&G.hand[s].length&&ccRnd(G)<(lvN===2?.9:.5)){const H=G.hand[s],mine=h&&h.s===s,ok=(k,p)=>ccCoachOk(G,k,p),D=mine&&!h.did&&!h.gk&&ccInD(G,s,h.x,h.y),lateT=G.tl[s]<=Math.ceil(G.T/2);
    for(const k of H){let go=false,q=null;if(k==='rr')go=G.rr[s]===0;else if(k==='el')go=G.mo[s]<=1&&lateT;else if(k==='sub')go=me.filter(p=>p.st!==0).length>=2;else if(k==='ban')go=h&&!mine||lateT;else if(k==='glue'||k==='wall')go=lateT&&me.every(p=>p.did||p.moved)&&(k==='glue'?mine:!mine);else if(k==='mag')go=!h;else if(k==='fog'||k==='jok')go=D;else if(k==='whis')go=mine&&!h.did&&ccTz(G,s,h.x,h.y)>1;
      else if(k==='bot'&&mine&&!h.did&&!h.gk&&!D){q=h;const dd=ccGd(G,s,h.x,h.y)-CCLV[G.lv].D;go=dd>h.left&&dd<=h.left+4}else if(k==='swap'&&mine&&!h.did&&!h.gk&&!D){q=me.find(p=>!p.gk&&p!==h&&p.st===0&&ccInD(G,s,p.x,p.y)&&ccTz(G,s,p.x,p.y)===0);go=!!q}if(go&&ok(k,q))return{a:'coach',k,id:q?q.id:undefined}}}
  if(lvN>0&&h&&h.s===s&&!h.gk){if(!h.did&&ccInD(G,s,h.x,h.y)&&G.mo[s]>=2&&!G.fx[s].bon&&ccShotInfo(G,h).need>2)return{a:'elan',k:2};if(h.did&&G.mo[s]>=3&&ccInD(G,s,h.x,h.y)&&ccElanOk(G,3,h))return{a:'elan',k:3,id:h.id};const dd=ccGd(G,s,h.x,h.y)-CCLV[G.lv].D;if(!h.did&&G.mo[s]>=(lvN===2?1:3)&&dd>h.left&&dd<=h.left+2)return{a:'elan',k:1,id:h.id}}
  /* facile : il oublie souvent de faire jouer tout le monde */
  if(lvN<2&&fresh.length)for(const p of fresh)if(ccRnd(G)<(lvN===0?.45:.12)&&p!==h){p.moved=true;p.did=lvN===0&&ccRnd(G)<.6||p.did}
  /* bousculades avantageuses d'abord */
  if(CCLV[G.lv].bump&&lvN>0)for(const p of me)if(!p.did&&p.st===0&&!p.moved&&!(h===p)){const o=ccOpts(G,p).filter(o=>o.a==='bump'&&o.me&&o.n>=2);const w=o.sort((a,b)=>(G.ball.o===b.to?9:0)+b.n-(G.ball.o===a.to?9:0)-a.n)[0];if(w&&(G.ball.o===w.to||ccRnd(G)<.75))return w}
  if(h&&h.s===s){/* --- on a la balle : les copains se placent d'abord, sans risque --- */
    for(const p of fresh)if(p!==h&&!p.gk){const R0=ccReach(G,p),w=p.role==='but'||p.role==='rap'?1:p.role==='pass'?.8:.35,adv=ccGd(G,s,h.x,h.y);let best=null;const ev=(x,y)=>{const z=ccTz(G,s,x,y),D=ccInD(G,s,x,y)?.22:0,d=ccGd(G,s,x,y),hd=Math.hypot(x-h.x,y-h.y);let v=w*(D+ccVal(G,s,x,y))-(ccTile(G,x,y)==='lava'&&p.rc!=='dra'?.4:0)-.07*z-.05*Math.abs(hd-3.2)/3-(hd>6.3?.12:0);for(const q of me)if(q!==p&&q!==h&&ccCh(q.x,q.y,x,y)<=1)v-=.06;if(w<.5)v-=.02*Math.abs(d-adv-2);if(D&&!z&&ccLine(G,s,h,{x,y}).length===0)v+=.07;return v};const v0=ev(p.x,p.y);
      for(const [c,r] of R0)if(r.p>.99){const x=c%G.W,y=(c-x)/G.W,v=ev(x,y)+noise();if(!best||v>best.v)best={v,c}}p.moved=true;if(best&&best.v>v0+.03)return{a:'move',id:p.id,cell:best.c}}
    const opts=[],carry=(p,rm)=>{let b=ccHoldV(G,s,p.x,p.y);if(!p.did&&!p.gk){const I=ccShotInfo(G,p);if(I)b=Math.max(b,I.p+.05);const R0=rm||ccReach(G,p,true);for(const [c,r] of R0){const x=c%G.W,y=(c-x)/G.W,J=ccShotInfo(G,p,x,y),v=r.p*(J?J.p+.05:ccHoldV(G,s,x,y))-(1-r.p)*LOSS;if(v>b)b=v}}return b+(p.role==='but'?.03:0)};
    const stay=ccHoldV(G,s,h.x,h.y);if(!h.did){const I=ccShotInfo(G,h);if(I&&!h.gk)opts.push([I.p+.05-(1-I.p)*LOSS*.35,{a:'shoot',id:h.id}]);if(!h.gk||1){const R0=ccReach(G,h);for(const [c,r] of R0){const x=c%G.W,y=(c-x)/G.W,J=h.gk?null:ccShotInfo(G,h,x,y);opts.push([r.p*(J?J.p+.045:ccHoldV(G,s,x,y))-(1-r.p)*LOSS-.002*r.cost,{a:'move',id:h.id,cell:c}])}}
      for(const r of me)if(r!==h&&r.st===0){let I2=ccPassInfo(G,h,r),lob=false;if(!I2)continue;if(I2.cut.length&&h.role==='pass'&&G.lv!=='u8'){const J=ccPassInfo(G,h,r,true);if(J.p>I2.p){I2=J;lob=true}}opts.push([I2.p*carry(r)-(1-I2.p)*LOSS*1.1,{a:lob?'lob':'pass',id:h.id,to:r.id}])}}
    let b=null;for(const o of opts){o[0]+=noise();if(!b||o[0]>b[0])b=o}if(b&&(b[0]>stay+.012||h.gk&&b[1].a!=='move'&&b[0]>-.05))return b[1];return{a:'end'}}
  if(!h){/* --- balle libre --- */let b=null;for(const p of me)if(!p.did&&p.st!==2){const r=ccReach(G,p).get(G.ball.y*G.W+G.ball.x);if(r){const v=r.p+(p.gk?-.1:0)+noise();if(!b||v>b.v)b={v,p,c:G.ball.y*G.W+G.ball.x}}}if(b)return{a:'move',id:b.p.id,cell:b.c};
    for(const p of fresh)if(!p.gk){p.moved=true;const R0=ccReach(G,p);let w=null;for(const [c,r] of R0)if(r.p>.99){const x=c%G.W,y=(c-x)/G.W,v=-ccCh(x,y,G.ball.x,G.ball.y);if(!w||v>w.v)w={v,c}}if(w&&w.v>-ccCh(p.x,p.y,G.ball.x,G.ball.y))return{a:'move',id:p.id,cell:w.c}}return{a:'end'}}
  /* --- l'adversaire a la balle : on entoure, puis on tacle --- */
  const gd=1-s,danger=ccGd(G,gd,h.x,h.y);if(!h.gk){const adj=me.filter(p=>p.st===0&&!p.gk&&ccCh(p.x,p.y,h.x,h.y)===1),want=lvN===0?1:danger<6?3:2;
    if(adj.length<want){let b=null;for(const p of fresh)if(!p.gk){const R0=ccReach(G,p);for(const [c,r] of R0){const x=c%G.W,y=(c-x)/G.W;if(ccCh(x,y,h.x,h.y)!==1)continue;const gs=ccGd(G,gd,x,y)<ccGd(G,gd,h.x,h.y)?.25:0,v=r.p+gs-.02*r.cost+(p.sk.includes('ta')?.1:0)+noise();if(r.p>.8&&(!b||v>b.v))b={v,p,c}}}if(b)return{a:'move',id:b.p.id,cell:b.c}}
    const T=adj.concat(me.filter(p=>p.gk&&p.st===0&&ccCh(p.x,p.y,h.x,h.y)===1)).filter(p=>!p.did).map(p=>[ccTackInfo(G,p,h).p+noise(),p]).sort((a,b)=>b[0]-a[0])[0];if(T&&(T[0]>.3||danger<5))return{a:'tack',id:T[1].id,to:h.id}}
  for(const p of fresh)if(!p.gk){p.moved=true;const foes=G.P.filter(q=>q.s!==s&&!q.gk&&q!==h).sort((a,b)=>ccGd(G,gd,a.x,a.y)-ccGd(G,gd,b.x,b.y)),R0=ccReach(G,p);let b=null;const ev=(x,y)=>{let v=0;for(const f of foes.slice(0,2)){const m=me.some(q=>q!==p&&ccCh(q.x,q.y,f.x,f.y)<=1);if(ccCh(x,y,f.x,f.y)===1&&!m)v+=.2;if(!h.gk&&Math.abs(ccGd(G,gd,x,y)-ccGd(G,gd,f.x,f.y))<2)v+=.02}const d=ccGd(G,gd,x,y);v+=d<danger?.12:-.1;v-=.02*Math.abs(d-Math.min(5,danger*.6));v-=.012*Math.abs(x-h.x);return v},v0=ev(p.x,p.y);
    for(const [c,r] of R0)if(r.p>.99){const x=c%G.W,y=(c-x)/G.W,v=ev(x,y)+noise()*.5;if(!b||v>b.v)b={v,c}}if(b&&b.v>v0+.03)return{a:'move',id:p.id,cell:b.c}}
  return{a:'end'}}
/* réponses automatiques (ordinateur et simulations) */
function ccAuto(G,q,lvl){lvl=ccMix(G,lvl);if(q.q==='rr'){if(lvl===0||lvl===1&&ccRnd(G)<.4)return false;if(q.kind==='pick'||q.kind==='pass'||q.kind==='shot'||q.kind==='drib'||q.kind==='sprint'&&G.ball.o===q.id)return true;return q.kind==='bump'||q.kind==='tack'&&ccGd(G,1-q.s,G.ball.x,G.ball.y)<5}if(q.q==='aim'){if(q.need>=5||lvl===0&&ccRnd(G)<.6)return 'C';const r=ccRnd(G);return r<.4?'L':r<.8?'R':'C'}
  if(q.q==='dive'){const H=G.aimH[1-q.s].slice(0,-1),c={L:0,C:0,R:0};H.forEach(a=>c[a]++);const f=Object.keys(c).sort((a,b)=>c[b]-c[a])[0],r=ccRnd(G);return {d:lvl===0?'C':lvl===2&&H.length>1&&r<.45?f:'LCR'[Math.floor(ccRnd(G)*3)],el:lvl>0&&G.mo[q.s]>0&&(lvl===2||r<.5)}}
  if(q.q==='bump')return q.best;if(q.q==='pc')return G.P[q.id].ti<=3?'flick':'frappe';if(q.q==='form')return lvl===0?0:G.score[q.s]<G.score[1-q.s]?1:G.score[q.s]>G.score[1-q.s]&&G.half===2?2:0;return 0}
function ccDrive(G,gen,lvls,log){let r=gen.next();while(!r.done){const e=r.value;if(log)log(e);r=gen.next(e.e==='ask'?ccAuto(G,e,lvls[e.s]):undefined)}}
/* le coach place les joueurs qui n'ont pas bougé : uniquement des déplacements sûrs, jamais le porteur */
function ccPlaceNext(G){const s=G.side,h=ccHold(G);for(let i=0;i<9;i++){const c=JSON.parse(JSON.stringify(G)),A=ccAI(c,2);if(A.a!=='move'||h&&A.id===h.id||A.id==null)return null;const p=G.P[A.id],r=ccReach(G,p).get(A.cell);if(r&&r.p>.99)return A;p.moved=true}return null}
function ccSim(lv,a,b,seed,lvls,log,arena,ru){const G=ccNew(lv,a,b,{seed,first:seed&1,arena,ru});lvls=lvls||[2,2];ccDrive(G,ccBegin(G),lvls,log);let n=0;while(!G.done&&n++<3000)ccDrive(G,ccAct(G,ccAI(G,lvls[G.side])),lvls,log);G.n=n;return G}
