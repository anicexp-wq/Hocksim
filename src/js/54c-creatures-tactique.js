
/* ======================= CROSSES & CRÉATURES (tactique) : écarts entre les postes, marquage, interceptions, une-deux, tactiques, souffle, missions secrètes ======================= */
/* ce que chaque poste sait faire : sh tir, pa passe, tk tacle, dr dribble, ct interception */
const CCBN={but:{sh:2,tk:-1},pass:{pa:1,tk:-1},rap:{tk:-1,sh:-1},drb:{dr:1,tk:-1},def:{tk:1,ct:1,sh:-1,pa:-1},cost:{sh:-1,pa:-1},cog:{sh:-1,pa:-1},filo:{sh:-1,ct:1},lan:{sh:-1},soi:{sh:-1},lib:{pa:1,ct:1,sh:-1}};
const ccBn=(p,k)=>p.leg||p.gk?0:(CCBN[p.role]||{})[k]||0;
const ccBG=(G,p,k)=>G.kind?0:ccBn(p,k);/* pas dans les défis du coach : ils ont leurs propres solutions */
/* notes de 1 à 5 pour la fiche : [icône, nom, note] */
function ccNotes(p){const k=n=>Math.max(1,Math.min(5,Math.round(n))),h=q=>p.sk.includes(q)?1:0;return [['🚀','Tir',k(7-p.ti+ccBn(p,'sh')+h('ca')-.5)],['🎯','Passe',k(6-p.te+ccBn(p,'pa')*1.3+h('la'))],['🤹','Dribble',k(5.5-p.te+ccBn(p,'dr')+h('gl'))],['👟','Vitesse',k(p.mv-2)],['🧲','Tacle',k(2.4+ccBn(p,'tk')+h('ta')+(p.fo-3)*.6)]]}
/* compteurs du match, pour les missions */
const ccCt=(G,s,k)=>{const C=G.cn=G.cn||[{},{}];C[s][k]=(C[s][k]||0)+1};
/* ---------- tactiques ---------- */
const CCTAC=[['⚖️','Équilibrée','Rien de spécial, rien de risqué.'],['🔥','Pressing','+1 à tes tacles dans leur moitié. Mais tes joueurs s’essoufflent plus vite.'],['🏹','Contre-attaque','Quand tu voles la balle, toute l’équipe gagne 2 cases. Mais un seul ordre de défense.'],['🧱','Bloc bas','3 ordres de défense et +1 pour intercepter. Mais tes joueurs courent 1 case de moins.']];
const ccTac=(G,s)=>G.tac&&!G.kind?G.tac[s]:0;
const ccTacOk=G=>!G.kind&&!!G.tac&&ccRu(G,'t')&&!G.tcd;
function* ccTacDo(G,k){if(!ccTacOk(G)||!CCTAC[k]||G.tac[G.side]===k)return;G.tac[G.side]=k;G.tcd=1;yield{e:'tac',s:G.side,k}}
/* balle volée en contre-attaque : tout le monde repart */
function* ccCounter(G,s,by){if(ccTac(G,s)!==2)return;if(G.side===s){let n=0;G.P.forEach(q=>{if(q.s===s&&!q.gk&&q.st===0&&!q.did){q.left+=2;n++}});if(n)yield{e:'say',t:'🏹 Contre-attaque ! Toute l’équipe gagne 2 cases.'}}else G.fx[s].cnt=2}
/* ---------- souffle ---------- */
const ccSf=p=>p.sf==null?100:p.sf,ccOut=p=>p.sf==null?0:p.sf<15?2:p.sf<40?1:0;
function ccPuff(G,p,n){if(G.kind||p.gk||p.leg||p.sf==null)return;p.sf=Math.max(0,p.sf-n*(ccTac(G,p.s)===1?1.4:1))}
function ccRest(G){G.P.forEach(p=>{if(p.sf!=null)p.sf=Math.min(100,p.sf+40)})}
/* ---------- création et début de tour ---------- */
function ccNew2(G){G.tac=[0,0];G.cn=[{},{}];G.ob=[null,null];G.obd=[0,0];G.sbn=[0,0];if(G.kind)return;if(ccRu(G,'s'))G.P.forEach(p=>{if(!p.gk&&!p.leg)p.sf=p.en==null?100:Math.round(60+p.en*.4)});if(ccRu(G,'o'))[0,1].forEach(s=>{const L=Object.keys(CCOB).filter(k=>{const n=CCOB[k][4];return !n||(n==='sub'?G.bench[s].length>1&&ccRu(G,'s'):ccRu(G,n))});G.ob[s]=ccPick(G,L)})}
function ccStart2(G,s){G.tcd=0;G.od=0;G.udn=0;G.sbt=0;const T=ccTac(G,s),me=G.P.filter(p=>p.s===s),me2=me.filter(p=>p.role==='soi'&&p.st===0);for(const p of me){p.mk=null;p.gt=0;if(p.gk)continue;if(p.sf!=null)p.sf=Math.min(100,p.sf+12+(me2.some(q=>q!==p&&ccCh(q.x,q.y,p.x,p.y)<=3)?6:0));if(p.st===2)continue;p.left=Math.max(1,p.left-ccOut(p)-(p.mis?2:0)-(T===3?1:0)+(G.fx[s].cnt||0));p.mis=0}G.fx[s].cnt=0}
/* ---------- ordres de défense : marquer, guetter ---------- */
const ccOrdMx=(G,s)=>ccTac(G,s)===3?3:ccTac(G,s)===2?1:2;
const ccOrdOk=(G,p)=>!G.kind&&ccRu(G,'m')&&!p.gk&&!p.did&&p.st===0&&G.ball.o!==p.id&&(G.od||0)<ccOrdMx(G,p.s);
const ccMkL=p=>p.role==='def'?5:p.role==='filo'||p.role==='rap'?4:3;
const ccMkd=(G,r)=>G.P.some(q=>q.mk===r.id&&q.s!==r.s&&q.st===0&&ccCh(q.x,q.y,r.x,r.y)<=1);
function* ccOrder(G,p,A){if(!ccOrdOk(G,p))return;if(A.a==='mark'){const q=G.P[A.to];if(!q||q.s===p.s||ccCh(q.x,q.y,p.x,p.y)!==1)return;p.mk=q.id}else p.gt=1;p.did=true;p.left=0;p.spr=0;G.od=(G.od||0)+1;yield{e:'order',id:p.id,k:A.a,to:A.to}}
/* le marqueur suit celui qu'il marque, entre lui et le but */
function* ccFollow(G,p){for(const m of G.P){if(m.mk!==p.id||m.s===p.s)continue;if(m.st!==0){m.mk=null;continue}if(ccCh(m.x,m.y,p.x,p.y)<=1)continue;let b=null;for(const [a,c] of CCN){const x=p.x+a,y=p.y+c;if(!ccIn(G,x,y)||ccAt(G,x,y)||ccMole(G,x,y)||G.map[y*G.W+x]==='lava')continue;const d=ccCh(m.x,m.y,x,y);if(d>ccMkL(m))continue;const v=ccGd(G,p.s,x,y)+d*.2;if(!b||v<b.v)b={v,x,y,d}}if(b){m.x=b.x;m.y=b.y;ccPuff(G,m,3*b.d);yield{e:'follow',id:m.id,x:b.x,y:b.y,to:p.id}}else{m.mk=null;yield{e:'lostm',id:m.id,to:p.id}}}}
/* ---------- interception ---------- */
const ccCutR=q=>ccBn(q,'ct')>0?2.8:2;
function ccSegD(a,b,q){const dx=b.x-a.x,dy=b.y-a.y,k=Math.max(.06,Math.min(1,((q.x-a.x)*dx+(q.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(a.x+dx*k-q.x,a.y+dy*k-q.y)}
function ccCutter(G,p,r){let b=null;const L=Math.hypot(p.x-r.x,p.y-r.y);for(const q of G.P){if(q.s===p.s||!q.gt||q.st!==0||q.gk)continue;const d=ccSegD(p,r,q);if(d>ccCutR(q)+.05)continue;const need=ccNeed(4,ccBn(q,'ct')+(d<=.8?1:0)+(L>6.3?1:0)+(ccTac(G,q.s)===3?1:0));if(!b||need<b.need||need===b.need&&d<b.d)b={q,need,d}}return b}
function* ccCutTry(G,p,r,lob){if(G.kind||lob||p.sk.includes('oe')||ccTile(G,p.x,p.y)==='mush'||G.fx[p.s].free&&0)return false;const c=ccCutter(G,p,r);if(!c)return false;const q=c.q,go=yield{e:'ask',q:'cut',s:q.s,id:q.id,by:p.id,to:r.id,need:c.need};if(!go)return false;q.gt=0;const v=yield*ccRoll(G,q,c.need,'cut');
  if(!v.ok){q.mis=1;yield{e:'say',t:`💨 ${q.name} plonge à côté : il sera en retard au prochain tour.`};return false}
  yield{e:'pass',id:p.id,to:q.id,ok:0,cut:1};ccGive(G,q);yield{e:'get',id:q.id};G.st[q.id].t++;ccCt(G,q.s,'ct');ccMo(G,q.s);yield{e:'cut',id:q.id,s:q.s};yield*ccCounter(G,q.s,q);G.over=true;yield{e:'turnover',s:p.s,why:'Passe interceptée'};return true}
/* le guetteur bondit aussi sur le porteur qui entre dans sa zone (2 cases autour de lui) */
const ccJumpN=(G,q)=>ccNeed(4,ccBn(q,'ct')+(q.sk.includes('ta')&&q.role!=='def'?1:0)+(ccTac(G,q.s)===3?1:0));
const ccGts=(G,p)=>{if(G.kind)return null;const L=G.P.filter(q=>q.s!==p.s&&q.gt&&q.st===0);return L.length?L:null};
function* ccJump(G,p,ox,oy){const L=ccGts(G,p);if(!L)return false;for(const q of L){if(ccCh(q.x,q.y,p.x,p.y)>2||ccCh(q.x,q.y,ox,oy)<=2)continue;const need=ccJumpN(G,q);const go=yield{e:'ask',q:'cut',s:q.s,id:q.id,by:p.id,need,run:1};if(!go)continue;q.gt=0;const v=yield*ccRoll(G,q,need,'cut');if(!v.ok){q.mis=1;yield{e:'say',t:`💨 ${q.name} bondit dans le vide : il sera en retard au prochain tour.`};continue}
    ccGive(G,q);yield{e:'get',id:q.id};G.st[q.id].t++;ccCt(G,q.s,'ct');ccMo(G,q.s);yield{e:'cut',id:q.id,s:q.s,run:1};yield*ccCounter(G,q.s,q);G.over=true;yield{e:'turnover',s:p.s,why:'Balle volée'};return true}return false}
/* ---------- le une-deux ---------- */
const ccUdOk=(G,p)=>!G.kind&&ccRu(G,'u')&&!G.udn&&G.ball.o===p.id&&!p.gk&&!p.did&&p.st===0;
function ccUdCells(G,p,r){const o=new Map();if(!ccUdOk(G,p)||r===p||r.s!==p.s||r.gk||r.st!==0)return o;const A=ccPassInfo(G,p,r);if(!A||A.d>6.4||ccPN(G,p)>1)return o;G._ud=1;const R0=Math.min(p.role==='rap'?5:3,p.left+2),sx=p.x,sy=p.y;for(let y=sy-R0;y<=sy+R0;y++)for(let x=sx-R0;x<=sx+R0;x++){if(!ccIn(G,x,y)||ccCh(x,y,sx,sy)<2||ccAt(G,x,y)||ccMole(G,x,y))continue;p.x=x;p.y=y;const B=ccPassInfo(G,r,p);p.x=sx;p.y=sy;if(!B||B.d>6.4)continue;o.set(y*G.W+x,{need:B.need,p:A.p*B.p,hit:null})}G._ud=0;return o}
function* ccUd(G,p,r,cell){if(!ccUdCells(G,p,r).has(cell))return;const x=cell%G.W,y=(cell-x)/G.W,run=ccCh(x,y,p.x,p.y),left=p.left,rd=r.did;G.udn=1;yield{e:'say',t:`🔁 Une-deux ! ${p.name} et ${r.name}…`};if(!(yield*ccPass(G,p,r)))return;p.x=x;p.y=y;p.moved=true;ccPuff(G,p,4*run);yield{e:'dash',id:p.id,x,y};r.did=false;G._ud=1;const I2=ccPassInfo(G,r,p);if(!I2){G._ud=0;return}const ok=yield*ccPass(G,r,p);G._ud=0;r.did=true;r.left=0;r.spr=0;if(!ok)return;p.did=false;p.run=(p.run||0)+run;p.left=Math.max(0,Math.min(2,left-run));ccCt(G,p.s,'ud');yield{e:'ud',id:p.id,to:r.id};yield*ccFollow(G,p)}
/* ---------- changement en plein match ---------- */
const CCNS=4,ccOffN=(G,s)=>(G.off||[]).filter(o=>o.p.s===s).length;
const ccSubOk=(G,p)=>!G.kind&&ccRu(G,'s')&&!G.sbt&&p.s===G.side&&!p.gk&&!p.leg&&p.own!==1&&!p.inn&&!p.did&&!p.moved&&p.st===0&&G.ball.o!==p.id;
function* ccSubDo(G,p,A){if(!ccSubOk(G,p))return;const s=p.s,mv0=p.name;let n;if(A.k){const d=(G.bench[s]||[]).find(q=>q.role===A.k);if(!d||ccOffN(G,s)>=CCNS)return;n=ccSubst(G,p,d);if(!n)return;n.sf=n.en==null?100:Math.round(60+n.en*.4)}
  else{/* l'ordinateur : un joueur frais du même poste */if(G.sbn[s]>=CCNS)return;G.sbn[s]++;const N=typeof CCN2==='undefined'?[]:CCN2[p.rc]||[],u=G.P.map(q=>q.name);p.name=N.find(q=>!u.includes(q))||p.name;p.num=20+G.sbn[s];p.look=(p.look+2)%6;p.sf=100;n=p}
  n.did=false;n.moved=false;n.st=0;n.mk=null;n.gt=0;n.spr=0;n.left=Math.max(2,Math.ceil(n.mv/2));G.sbt=1;ccCt(G,s,'sub');yield{e:'sub',id:n.id,s,out:mv0}}
/* ---------- missions secrètes : icône, texte, compteur, but, règle nécessaire ---------- */
const CCOB={tk:['🧲','Réussis 3 tacles','tk',3],pa:['🏑','Réussis 5 passes','pa',5],d1:['🐍','Réussis 3 dribbles','d1',3],lp:['🏹','Réussis une passe de plus de 5 cases','lp',1],go:['🚀','Marque après une passe du même tour','go',1],sv:['🧤','Ton gardien arrête 2 tirs','sv',2],cs:['🔐','N’encaisse aucun but','cs',1],g2:['🎩','Marque 2 buts','g',2],nb:['🎭','Marque avec un joueur qui n’est pas Buteur','nb',1],ud:['🔁','Réussis un une-deux','ud',1,'u'],ct:['✋','Vole la balle en guettant','ct',1,'m'],bm:['💥','Fais tomber 3 adversaires','bm',3,'b'],sub:['🔄','Fais entrer 2 remplaçants','sub',2,'sub'],pick:['🍯','Récupère 2 balles libres','pick',2]};
const ccMsN=(G,s)=>{const O=CCOB[G.ob&&G.ob[s]];return O?O[2]==='cs'?(G.done&&!G.score[1-s]?1:0):Math.min(O[3],(G.cn[s]||{})[O[2]]||0):0},ccMsOk=(G,s)=>{const O=CCOB[G.ob&&G.ob[s]];return !!O&&ccMsN(G,s)>=O[3]};
function* ccObCheck(G){if(G.kind||!G.ob)return;for(const s of [0,1])if(!G.obd[s]&&ccMsOk(G,s)){G.obd[s]=1;yield{e:'ob',s}}}
/* ---------- l'ordinateur ---------- */
/* tactique et changements, avant de jouer */
function ccAI2(G,s,lv,h,me){if(lv<1)return null;if(ccTacOk(G)){const late=G.half===2&&G.tl[s]<=Math.ceil(G.T/2),d=G.score[s]-G.score[1-s];if(!G.tp)G.tp=[0,1].map(k=>{const L=G.P.filter(p=>p.s===k&&!p.gk),a=f=>L.reduce((t,p)=>t+p[f],0)/L.length;return a('mv')>=6.8?2:a('fo')>=3.9?1:0});const k=late&&d>0?3:late&&d<0?1:G.tp[s];if(k!==G.tac[s])return{a:'tac',k}}
  if(ccRu(G,'s')&&!G.sbt&&!(G.bench[s]||[]).length&&G.sbn&&G.sbn[s]<CCNS){const p=me.find(p=>p.sf!=null&&p.sf<30&&ccSubOk(G,p));if(p)return{a:'sub',id:p.id}}return null}
/* ses ordres de défense, à la fin de son tour */
function ccAIo(G,s,lv,h,me){if(lv<1||!h||h.s===s||G.kind||!ccRu(G,'m'))return null;if(lv===1&&ccRnd(G)<.4)return null;const gd=1-s,foes=G.P.filter(q=>q.s!==s&&!q.gk&&q!==h&&q.st===0),mx=CCLV[G.lv].max+.3;let b=null;for(const p of me){if(!ccOrdOk(G,p))continue;
    for(const f of G.P)if(f.s!==s&&!f.gk&&f.st===0&&ccCh(f.x,f.y,p.x,p.y)===1&&!ccMkd(G,f)){const v=(f===h?.5:.3)+.4*Math.exp(-ccGd(G,gd,f.x,f.y)/5)+(ccMkL(p)-3)*.05;if(!b||v>b.v)b={v,A:{a:'mark',id:p.id,to:f.id}}}
    let g=0;for(const f of foes){if(Math.hypot(f.x-h.x,f.y-h.y)>mx||ccSegD(h,f,p)>ccCutR(p))continue;g+=.5*Math.exp(-ccGd(G,gd,f.x,f.y)/6)+(ccGd(G,gd,f.x,f.y)<ccGd(G,gd,h.x,h.y)?.08:0)}g*=1+ccBn(p,'ct')*.3;if(g>.15&&(!b||g>b.v))b={v:g,A:{a:'gt',id:p.id}}}
  return b&&b.A}
