// Tests automatiques du jeu (Playwright). Usage : node tests/smoke.mjs [fichier.html]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'path';
const FILE='file://'+path.resolve(process.argv[2]||'dist/hockey-manager.html');
const browser=await chromium.launch();let fails=0;
const ok=(c,m)=>{console.log((c?'✔ ':'✘ ')+m);if(!c)fails++};
async function page(w,h){const pg=await browser.newPage({viewport:{width:w,height:h}});pg.errs=[];pg.on('pageerror',e=>pg.errs.push(String(e.stack||e).slice(0,300)));
  await pg.goto(FILE);await pg.click('#startBtn');await pg.waitForTimeout(400);
  await pg.evaluate(()=>{closeModal();G3.pref=false;S.storyOff=true;S.tipsOff=true;S.gp99=1;ui._rivPre=true;ui._dream=true});return pg}
/* attend vraiment qu'une condition devienne vraie (les machines de GitHub sont plus lentes) */
const until=async(f,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await new Promise(r=>setTimeout(r,150))}return false};
/* 1. un match démarre et tourne sans erreur */
{const pg=await page(390,844);await pg.evaluate(()=>{S.pilot=true;startMatch();closeModal()});await pg.waitForTimeout(4000);
  const r=await pg.evaluate(()=>[!!ui.match,ui.match.running,ui.match.min]);ok(r[0]&&r[1],'match en direct démarre (minute '+r[2]+')');ok(pg.errs.length===0,'aucune erreur pendant le match '+(pg.errs[0]||''));
  /* caméra : balle visible et pas de tremblements */
  await pg.evaluate(()=>{window._rec=[];(function f(){const I=L3.inv,M=ui.match;if(I&&M&&M.eng&&pilOn(M)&&!M.pcx){const B=M.eng.ball,ex=B.x-I.C[0],ey=-I.C[1],ez=B.y-I.C[2],cx=ex*I.c1-ez*I.s1,cz=ex*I.s1+ez*I.c1,y=ey*I.c2+cz*I.s2,z=cz*I.c2-ey*I.s2,sx=I.W/2+cx*I.f/z,sy=I.H/2-y*I.f/z;window._rec.push([performance.now(),I.C[0],I.C[2],z>.4&&sx>0&&sx<I.W&&sy>0&&sy<I.H?1:0])}requestAnimationFrame(f)})()});
  await pg.waitForTimeout(12000);
  const st=await pg.evaluate(()=>{const R=window._rec;if(R.length<20)return null;let vis=0,rev=0;const T=(R[R.length-1][0]-R[0][0])/1000;let prev=[0,0];for(let i=1;i<R.length;i++){vis+=R[i][3];for(const k of [1,2]){const v=(R[i][k]-R[i-1][k])/Math.max(.001,(R[i][0]-R[i-1][0])/1000);if(Math.abs(v)>.6){const s=Math.sign(v);if(prev[k-1]&&s!==prev[k-1])rev++;prev[k-1]=s}}}return {vis:vis/(R.length-1),revMin:rev/T*60}});
  if(st){ok(st.vis>.85,`caméra : balle visible ${(st.vis*100).toFixed(0)} % du temps`);ok(st.revMin<150,`caméra stable : ${st.revMin.toFixed(0)} changements de sens / min`)}
  await pg.close()}
/* 2. réglages : chaque bouton s'allume quand on le choisit */
{const pg=await page(390,844);await pg.evaluate(()=>openSettings());const acts=await pg.evaluate(()=>[...document.querySelectorAll('#modal [data-act][data-v]')].map(b=>[b.dataset.act,b.dataset.v]));let bad=[];
  for(const [a,v] of acts){if(a==='setgyro')continue;const sel=`#modal [data-act="${a}"][data-v="${v}"]`;await pg.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}),sel);await pg.click(sel);await pg.waitForTimeout(80);
    const p=await pg.evaluate(s=>{const e=document.querySelector(s);return e&&e.getAttribute('aria-pressed')},sel);if(p!=='true')bad.push(a+'='+v)}
  ok(bad.length===0,`réglages : ${acts.length} boutons ${bad.length?'— KO : '+bad.join(', '):'OK'}`);ok(pg.errs.length===0,'réglages sans erreur');await pg.close()}
/* 3. paysage + manette + corner court joué */
{const pg=await page(844,390);await pg.evaluate(()=>{S.pilot=true;startMatch();closeModal();fsEnter(false)});await pg.waitForTimeout(1500);
  await pg.evaluate(()=>{const M=ui.match;M.q=[];M.engOn=true;M.running=true;pcxStart(M,'att')});await pg.waitForTimeout(500);
  ok(await pg.evaluate(()=>document.querySelectorAll('#pcxui [data-pk]').length===4),'corner : 4 combinaisons proposées');
  let ph=null;for(let tr=0;tr<4&&ph!=='aim';tr++){if(tr)await pg.evaluate(()=>{const M=ui.match;M.q=[];M.pcx=null;M.engOn=true;M.running=true;pcxStart(M,'att')});await pg.waitForTimeout(300);await pg.click('#pcxui [data-pk="frappe"]');for(let k=0;k<60&&ph!=='aim';k++){await pg.waitForTimeout(100);ph=await pg.evaluate(()=>ui.match.pcx&&ui.match.pcx.ph)}}
  ok(ph==='aim','corner : phase de visée atteinte');const box=await pg.locator('#pcxui .pcxgoal').boundingBox();if(box){await pg.mouse.move(box.x+box.width*.8,box.y+box.height/2);await pg.mouse.down();await pg.waitForTimeout(500);await pg.mouse.up()}
  await pg.waitForTimeout(200);ok(await pg.evaluate(()=>!ui.match.pcx&&!!ui.match.eng.ball.fl&&ui.match.eng.ball.fl.kind==='shot'),'corner : le tir part');ok(pg.errs.length===0,'paysage sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 4. un match simulé jusqu'au bout */
{const pg=await page(390,844);await pg.evaluate(()=>{startMatch();closeModal()});await pg.waitForTimeout(1500);await pg.evaluate(()=>{closeModal();finishFast()});await pg.waitForTimeout(1500);
  ok(await pg.evaluate(()=>!!(ui.match&&ui.match.done)),'match simulé terminé');ok(pg.errs.length===0,'simulation sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 5. carrière : réputation, scènes, match d'essai */
{const pg=await page(390,844);for(let k=0;k<3;k++){await pg.evaluate(()=>{closeModal();startMatch();closeModal()});await pg.waitForTimeout(600);await pg.evaluate(()=>{closeModal();finishFast()});await pg.waitForTimeout(600);await pg.evaluate(()=>{closeModal();document.querySelectorAll('.replay').forEach(x=>x.remove());ui.match=null;ui.tab='club';render();closeModal()})}
  const c=await pg.evaluate(()=>S.car&&[S.car.rep,S.car.seasons[S.season].m,S.car.q.length]);ok(c&&c[0]>0&&c[1]===3,'carrière : réputation gagnée sur 3 matchs ('+(c&&c[0])+')');
  await pg.evaluate(()=>openCareer());ok(await pg.evaluate(()=>!!document.querySelector('.car .carladder')),'carrière : page « Ma carrière »');
  await pg.evaluate(()=>{closeModal();openCarScene('rank4')});await pg.waitForTimeout(300);await pg.click('[data-act=carch][data-v="rank4|capOui"]');ok(await pg.evaluate(()=>S.car.ch.captain===true),'carrière : choix du brassard');
  await pg.evaluate(()=>{S.car.rank=3;openCarScene('offer'+S.season)});await pg.waitForTimeout(300);await pg.click('[data-act=carch][data-v$="|essai"]');await pg.waitForTimeout(1200);
  ok(await pg.evaluate(()=>ui.match&&ui.match.special==='cartrial'),'carrière : match d’essai lancé');await pg.evaluate(()=>{closeModal();finishFast()});await pg.waitForTimeout(1200);
  ok(await pg.evaluate(()=>!S.carBak&&!S.players.some(p=>String(p.id).startsWith('carg_'))&&S.teams[0].name!==team(S.car.trialClub).name),'carrière : équipe restaurée après l’essai');ok(pg.errs.length===0,'carrière sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 6. cartes : échange 3 doubles → 1 carte plus rare (mythique depuis les légendaires) */
{const pg=await page(390,844);await pg.evaluate(()=>{S.coll={c1:4,L1:4};cardTrade('l')});const r=await pg.evaluate(()=>[S.coll.L1,Object.keys(S.coll).some(k=>/^M/.test(k)),!!document.querySelector('#tc')]);
  ok(r[0]===1&&r[1]&&r[2],'cartes : 3 légendaires doubles → 1 mythique');await pg.evaluate(()=>{closeModal();cardTrade('c')});ok(await pg.evaluate(()=>S.coll.c1===1),'cartes : 3 communes doubles → 1 rare');ok(pg.errs.length===0,'cartes sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 7. objets uniques : gagnés par exploit, équipés, visibles */
{const pg=await page(390,844);const r=await pg.evaluate(()=>{/* un gardien garde sa crosse de gardien : on prend un joueur de champ */if(figOf(heroP()).gk)S.hero=S.players.find(p=>p.t===heroP().t&&!figOf(p).gk).id;uqAfterMatch({us:3,them:0,h:{ok:9,rec:6,g:3},played:{[S.hero]:1}},{h:{g:3},note:9},{id:S.hero});const H=heroP(),L=lookParts(figOf(H));return [Object.keys(S.uniq.own).sort().join(','),L.stickC,L.shoe]});
  ok(r[0]==='crCom,pEcl,wMur','objets uniques : 3 objets gagnés après un match exceptionnel');ok(r[1]==='#3DB8FF'&&r[2]==='#C6FF00','objets uniques : crosse et chaussures visibles sur le joueur');
  await pg.evaluate(()=>openUniq());ok(await pg.evaluate(()=>document.querySelectorAll('.uqc').length===UQ.length&&UQ.length===17),'objets uniques : page avec les 17 objets');ok(pg.errs.length===0,'objets uniques sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 8. les fenêtres se ferment avec la croix */
{const pg=await page(390,844);for(const f of ['openCareer','openUniq']){await pg.evaluate(f=>window[f](),f);await pg.click('#modal .mx');ok(await pg.evaluate(()=>$('#modal').hidden),'la croix ferme '+f)}
  /* aucun bouton sans action */
  const orphan=await pg.evaluate(()=>{const src=[...document.scripts].map(s=>s.textContent).join('');return [...new Set([...src.matchAll(/data-act="([a-zA-Z0-9_]+)"/g)].map(m=>m[1]))].filter(a=>!src.includes("'"+a+"'"))});ok(orphan.length===0,'chaque bouton a une action '+orphan.join(','));await pg.close()}
/* 9. mode Arbitre : un match U8 arbitré parfaitement donne le diplôme ; arbitres + fair-play en match */
{const pg=await page(390,844);await pg.evaluate(()=>refStart('u8'));const T0=Date.now();
  while(Date.now()-T0<170000){const st=await pg.evaluate(()=>RF&&{ph:RF.ph,t:RF.t,tI:RF.inc.tI,wh:RF.inc.whistle,dec:RF.inc.dec});if(!st)break;
    if(st.ph==='watch'){if(st.wh===false||st.t<st.tI+.1){await pg.waitForTimeout(150);continue}await pg.click('[data-act="refwh"]')}
    else if(st.ph==='q-dec')await pg.click(`[data-act="refdec"][data-v="${st.dec}"]`);else if(st.ph==='fb')await pg.click('[data-act="refnext"]');await pg.waitForTimeout(60)}
  const r=await pg.evaluate(()=>[document.querySelector('.refbig')&&document.querySelector('.refbig').textContent,!!S.ref.dip.u8,refUnlocked('u10')]);
  ok(r[0]==='100 %'&&r[1]&&r[2],'arbitre U8 : 100 %, diplôme, U10 débloqué ('+r[0]+')');
  await pg.evaluate(()=>{S.ref.dip.u10={s:1,pct:80,d:'x'};refStart('u12');RF.inc=refMake('back2','u12');RF.t=RF.inc.tI+.1});await pg.click('[data-act="refwh"]');await pg.click('[data-act="refdec"][data-v="fhA"]');await pg.click('[data-act="refcard"][data-v="jaune"]');
  const gi=await pg.evaluate(()=>{const ok=REF_GEST[RF.inc.dec];return RF.gopts.findIndex(g=>g[0]===ok[0]&&g[1]===ok[1])});await pg.click(`[data-act="refgest"][data-v="${gi}"]`);
  ok(await pg.evaluate(()=>RF.res[0].pts===10),'arbitre U12 : sifflet, décision, carton jaune, geste = 10 pts');
  await pg.evaluate(()=>{closeModal();RF=null;S.pilot=true;startMatch();closeModal()});await pg.waitForTimeout(2500);
  const f=await pg.evaluate(()=>{const v0=fpV();engFoul(ui.match,'o',1,'u',2);return [v0,fpV(),!!UMP.a&&UMP.a.until+UMP.b.until>performance.now()]});
  ok(f[1]<f[0]&&f[2],`fair-play baisse après une faute (${f[0]}→${f[1]}) et l’arbitre fait son geste`);ok(pg.errs.length===0,'arbitrage sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 10. règles : coup franc reculé à 5 m du cercle, adversaires à 5 m, corner court bien placé */
{const pg=await page(390,844);await pg.evaluate(()=>{S.pilot=true;startMatch();closeModal()});await pg.waitForTimeout(2000);
  const r=await pg.evaluate(()=>{const M=ui.match,E=M.eng,c=E.u[3],q=E.o[2];M.q=[];c.x=EW-13.6;c.y=EGY+1;q.x=EW-13;q.y=EGY+1.5;E.ball.own={s:'u',i:3};
    try{engFoul(M,'u',3,'o',2)}catch(e){return 'ERR '+e}const d=Math.hypot(c.x-EW,c.y-EGY);const near=E.o.filter(p=>!(p.sin>0)&&Math.hypot(p.x-c.x,p.y-c.y)<4.1).length;
    M.q=[];M.pcx=null;pcxStart(M,'att');const A=M.pcx,st=E.u[A.stp],ij=E.u[A.inj],att=E.u.filter((p,i)=>i>0&&i!==A.inj&&!(p.sin>0)).every(p=>Math.hypot(p.x-EW,p.y-EGY)>12.3);
    return {d,near,stop:Math.hypot(st.x+.6-EW,st.y-EGY),inj:Math.abs(ij.y-EGY),att}});
  ok(r.d>=16.4&&r.near===0,`coup franc près du cercle reculé à 5 m (${r.d&&r.d.toFixed(1)}) et adversaires à 5 m (${r.near} trop près)`);
  ok(r.stop>12.3&&r.inj>=10&&r.att,`corner court : balle arrêtée hors du cercle (${r.stop&&r.stop.toFixed(1)}), relance à 10 m du poteau, attaquants hors du cercle`);
  ok(pg.errs.length===0,'règles sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 11. nouveautés v110 : complexe, mascotte, tableau du coach joué en vrai, album, coupe de la famille, tournoi des nations */
{const pg=await page(390,844);const ev=(f,a)=>pg.evaluate(f,a);await ev(()=>{S.coins=3000;openComplex()});await pg.click('[data-act="cbup"]');
  ok(await ev(()=>clubLvl('tribune')===2&&S.coins===3000-120),'complexe : tribune agrandie et payée');
  await ev(()=>openMascot());await pg.click('[data-act="mascadopt"][data-v="panda"]');await pg.click('[data-act="mascfeed"]');ok(await ev(()=>S.masc.sp==='panda'&&S.masc.xp===3),'mascotte adoptée et nourrie');
  await ev(()=>{const f=slots().map((s,i)=>[s,i]).filter(([s])=>s[0]!=='G').map(x=>x[1]);const T=tcS();T.plays=[{ic:'🔵',runs:{[f[3]]:[70,35],[f[f.length-1]]:[92,50]},pass:[f[1],f[3],f[f.length-1]]}];T.cur=0;openTactic()});await pg.click('[data-act="tcsave"]');
  await ev(()=>{S.pilot=true;startMatch();closeModal()});await pg.waitForTimeout(2200);
  let k=0;for(let tr=0;tr<12&&k<2;tr++){await ev(()=>{const M=ui.match,E=M.eng,pl=tcS().plays[0];M.q=[];E.combo=null;E.ball.own={s:'u',i:pl.pass[0]};E.ball.fl=null;M.combiUsed={};useCombi()});for(let i=0;i<20;i++){await pg.waitForTimeout(300);k=Math.max(k,await ev(()=>{const C=ui.match.eng.combo;return C?C.k:(ui.match.eng.cwatch?9:-1)}))}}
  ok(k>=2,'tableau du coach : la combinaison enchaîne les passes en vrai ('+k+')');
  await ev(()=>{const M=ui.match;M.us++;M.scorers=M.scorers||[];M.scorers.push(S.lineup[5])});ok(await until(()=>ev(()=>albAll().then(a=>a.some(x=>x.kind==='goal')))),'album : la photo du but est enregistrée');
  await ev(()=>{closeModal();finishFast()});await pg.waitForTimeout(1200);await ev(()=>{closeModal();const c=JSON.parse(JSON.stringify(S));c.teams[0].name='Les Loups';localStorage.setItem(SLOTS.u10.key,JSON.stringify(c));openFamCup()});
  await pg.click('[data-act="fcplay"]');await pg.waitForTimeout(900);ok(await ev(()=>ui.match&&ui.match.special==='fam'&&ui.match.opp.name==='Les Loups'),'coupe de la famille : match contre l’autre partie');
  await ev(()=>{closeModal();finishFast()});await pg.waitForTimeout(1200);ok(await ev(()=>Object.keys(fcLoad().res).length===1),'coupe de la famille : résultat enregistré');
  await ev(()=>{closeModal();openNations()});await pg.click('[data-act="wnpick"][data-v="nl"]');await ev(()=>wnPlay());await pg.waitForTimeout(900);
  ok(await ev(()=>ui.match&&ui.match.special==='wn'&&S.teams[0].name==='Pays-Bas'),'nations : on joue avec le maillot du pays');await ev(()=>{closeModal();finishFast()});await pg.waitForTimeout(1200);
  ok(await ev(()=>!S.wnBak&&S.teams[0].name!=='Pays-Bas'&&S.wn.k===1),'nations : maillot du club remis, poule avancée');
  ok(pg.errs.length===0,'nouveautés sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 12. nouveautés v111 : sponsors, interview, gardien, salle, quiz, vraie carte, échauffement, hymne */
{const pg=await page(390,844);const ev=(f,a)=>pg.evaluate(f,a);await ev(()=>{S.coins=500;openSponsors()});await pg.click('[data-act="spsign"][data-v="0"]');ok(await ev(()=>!!S.spons.cur),'sponsor : contrat signé');
  await ev(()=>{S.pilot=true;startMatch();closeModal()});await pg.waitForTimeout(1500);await ev(()=>{closeModal();finishFast()});await pg.waitForTimeout(1200);
  ok(await ev(()=>S.spons.cur?S.spons.cur.left<S.spons.cur.m:S.spons.hist.length>0),'sponsor : le contrat avance après un match');
  ok(await ev(()=>!!ui.ivPend),'interview préparée après un match joué en direct');await ev(()=>{closeModal();ui.match=null;ivAfterEnd()});await pg.waitForTimeout(700);await pg.click('[data-act="ivans"]');await pg.click('[data-act="ivans"]');ok(await ev(()=>S.ivN===1&&!ui.ivPend),'interview : 2 réponses enregistrées');
  await ev(()=>gkStart('u8'));await pg.waitForTimeout(500);const bx=await pg.locator('#gkcv').boundingBox();await pg.mouse.click(bx.x+bx.width*.5,bx.y+bx.height*.55);ok(await ev(()=>GK&&GK.tapped),'gardien : le toucher fait plonger');
  await ev(()=>{GK.i=11;GK.t=99});await pg.waitForTimeout(2200);ok(await ev(()=>!!document.querySelector('.refbig')&&S.gk.n===1),'gardien : fin de série');
  await ev(()=>{closeModal();inCreate();inPlay()});await pg.waitForTimeout(900);ok(await ev(()=>ui.match&&ui.match.indoor),'salle : match en salle lancé');
  ok(await ev(()=>{const M=ui.match,E=M.eng;if(!E)return true;const c=E.u[4];c.y=.3;E.ball.own={s:'u',i:4};engOut(M);return E.ball.own&&E.ball.own.s==='u'&&c.y>1}),'salle : la balle rebondit sur la balustrade');
  await ev(()=>{closeModal();finishFast()});await pg.waitForTimeout(1200);await ev(()=>{closeModal();ui.ivPend=null;qzStart(12)});for(let i=0;i<8;i++){await pg.click('[data-act="qzans"]');await pg.click('[data-act="qznext"]')}ok(await ev(()=>S.quiz.n===1),'quiz : 8 questions jouées');
  await ev(()=>openRealCard());await pg.setInputFiles('#rcin',{name:'me.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP4z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==','base64')});await pg.waitForFunction(()=>RC.img,null,{timeout:15000});await pg.click('[data-act="rcsave"]');await until(()=>ev(()=>albAll().then(a=>a.some(x=>x.kind==='photo'))));await pg.waitForTimeout(500);
  ok(await ev(()=>albAll().then(a=>a.some(x=>x.kind==='photo'))),'vraie carte : enregistrée dans l’album');
  await ev(()=>{closeModal();wuStart()});for(let i=0;i<60&&!(await ev(()=>S.warm&&S.warm.d===today()));i++){await ev(()=>{if(WUS)WUS.t=0});await pg.waitForTimeout(120)}ok(await ev(()=>S.warm&&S.warm.d===today()&&!S.warm.used),'échauffement : terminé, bonus en attente');
  await ev(()=>{closeModal();startMatch();closeModal()});await pg.waitForTimeout(600);ok(await ev(()=>ui.match&&ui.match.warmB&&S.warm.used),'échauffement : bonus appliqué au match');await ev(()=>{closeModal();finishFast()});await pg.waitForTimeout(1000);
  await ev(()=>{closeModal();ui.ivPend=null;openAnthem()});await pg.locator('.anc[data-x="5"][data-y="2"]').click();await pg.click('[data-act="ansave"]');ok(await ev(()=>S.anthem&&S.anthem.g.length>0),'hymne : enregistré');
  ok(pg.errs.length===0,'nouveautés v111 sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 13. v112 : Crosses & Créatures joué au doigt */
{const pg=await page(390,844);const ev=(f,a)=>pg.evaluate(f,a);const idle=async()=>{for(let i=0;i<200;i++){const q=await ev(()=>{const b=document.querySelector('#ccpan [data-ans]');if(b){b.click();return 1}return CX&&!CX.busy&&CX.G.kind!==undefined&&(CX.ais[CX.G.side]==null)?2:CX?0:3});if(q>=2)return;await pg.waitForTimeout(40)}};
  const tap=async(x,y)=>{const p=await ev(([x,y])=>{const r=document.querySelector('#cccv').getBoundingClientRect(),q=CX.geo.at(x,y);return [r.left+q[0],r.top+q[1]]},[x,y]);await pg.mouse.click(p[0],p[1]);await pg.waitForTimeout(60)};
  await ev(()=>openCC());await pg.click('[data-cc="dz"]');await pg.click('[data-cc="dzgo"][data-v="0"]');await pg.waitForTimeout(200);await tap(4,3);if(await ev(()=>CX.sel==null))await tap(4,3);await pg.click('[data-cc="goal"]');await pg.click('[data-cc="shoot"]');await pg.waitForTimeout(400);ok(await ev(()=>S.cc.dz[0]===1),'créatures : 1er défi réussi au doigt');
  await pg.click('[data-cc="home"],[data-cc="dz"]');await ev(()=>{openCC()});await pg.click('[data-cc="quick"]');await pg.click('[data-cc="race"][data-w="a"][data-v="lad"]');await pg.click('[data-cc="race"][data-w="b"][data-v="tro"]');ok(await ev(()=>ccChoose.p.lv==='n8'),'créatures : le format normal est le 8 contre 8');await pg.click('[data-cc="ru"][data-v="c"]');await pg.click('[data-cc="go"]');await idle();
  ok(await ev(()=>CX.G.tm[0].race==='lad'&&CX.G.P.filter(p=>p.s===0).length===8&&CX.G.W===11&&document.querySelectorAll('.ccchip').length===8),'créatures : match des Ladies lancé');
  const mv=await ev(()=>{const G=CX.G;for(const p of G.P)if(p.s===0&&!p.gk&&!p.did&&p.id!==G.ball.o){for(const [k,n] of ccReach(G,p))if(n.p>.99&&!ccAt(G,k%G.W,Math.floor(k/G.W)+1))return {id:p.id,from:[p.x,p.y],to:[k%G.W,Math.floor(k/G.W)]}}});
  await ev(id=>ccSelect(id),mv.id);await tap(...mv.to);await pg.waitForTimeout(200);ok(await ev(m=>CX.G.P[m.id].x===m.to[0]&&CX.G.P[m.id].y===m.to[1],mv),'créatures : déplacement en touchant une case');
  await pg.click('[data-cc="undo"]');ok(await ev(m=>CX.G.P[m.id].x===m.from[0]&&CX.G.P[m.id].y===m.from[1],mv),'créatures : annuler remet le joueur');
  await pg.click('[data-cc="hint"]');await pg.click('[data-cc="see"]');await ev(id=>ccSelect(id),mv.id);await tap(...mv.to);await pg.waitForTimeout(150);
  await pg.click('[data-cc="pause"]');await pg.click('#ccpause [data-cc="home"]');ok(await ev(()=>!!S.cc.m),'créatures : match gardé en quittant');await pg.click('[data-cc="resume"]');await pg.waitForTimeout(200);ok(await ev(m=>CX.G.P[m.id].x===m.to[0],mv),'créatures : match repris au même endroit');
  await pg.click('[data-cc="pause"]');await pg.click('#ccpause [data-cc="back"]');ok(await ev(()=>CX.used===true&&!document.querySelector('#ccpause')),'créatures : retour dans le temps');
  for(let i=0;i<60;i++){await idle();const d=await ev(()=>!CX||CX.G.done);if(d)break;await ev(()=>{if(CX&&!CX.busy){const A=ccAI(CX.G,2);ccSelect(A.id!=null?A.id:null);ccDo(A)}});i-=.8}
  ok(await ev(()=>S.cc.n===1&&!!document.querySelector('.ccres')&&!S.cc.m),'créatures : match entier jusqu’au résultat');ok(await ev(()=>Object.values(S.cc.sq.lad).filter(q=>q.xp>=2).length===8&&document.querySelectorAll('.ccxps button').length===8),'créatures : les 8 joueurs gagnent de l’expérience');
  /* joueurs à terre, pouvoir, lancer de copain */
  await ev(()=>{const A=ccTeam('tro','n8'),B=ccTeam('hum','n8');ccPlay({mode:'quick',lv:'n8',arena:'hum',ais:[null,1],A,B})});await idle();
  ok(await ev(()=>{const G=CX.G;G.P.forEach(p=>{if(p.s===0)p.st=1});G.side=0;for(const e of ccStart(G));const L=G.P.filter(p=>p.s===0);return L.every(p=>p.st===0)&&L[0].left===2&&L.slice(1).some(p=>p.dz&&!p.did)}),'créatures : tout le monde se relève seul, même le gardien');
  await ev(()=>{const G=CX.G,q=G.P.filter(p=>p.s===1&&!p.gk);q.forEach((p,i)=>{p.x=i;p.y=1});G.pow[0]=1;ccSelect(null)});await ev(()=>document.querySelector('[data-cc="pow"]').click());ok(await ev(()=>document.querySelector('[data-cc="pow2"]').getAttribute('aria-disabled')==='true'&&/collé/.test(document.querySelector('.ccpw').textContent)),'créatures : pouvoir bloqué, avec la raison');
  await ev(()=>{const G=CX.G,t=G.P.find(p=>p.s===0&&!p.gk),q=G.P.find(p=>p.s===1&&!p.gk);q.x=t.x>5?t.x-1:t.x+1;q.y=t.y;CX.menu=null;ccSelect(null);window.__f=q.id});await ev(()=>document.querySelector('[data-cc="pow"]').click());await ev(()=>document.querySelector('[data-cc="pow2"]').click());await idle();ok(await ev(()=>CX.G.pow[0]===0&&CX.G.P[__f].st===1),'créatures : le Gros Prout fait tomber l’adversaire');
  await ev(()=>{const G=CX.G,l=G.P.find(p=>p.s===0&&p.role==='lan'),c=G.P.find(p=>p.s===0&&p.role==='but');G.P.forEach(p=>{if(!p.gk&&p!==l&&p!==c){p.y=p.s?1:15;p.x=p.id%8}});l.x=9;l.y=9;c.x=10;c.y=9;l.did=c.did=false;l.st=c.st=0;G.fx[0]={six:1};ccGive(G,c);ccSelect(l.id);CX.tg=c.id;ccPan()});await ev(()=>document.querySelector('[data-cc="thr"]').click());await tap(9,6);await ev(()=>document.querySelector('[data-cc="thr2"]').click());await idle();ok(await ev(()=>{const c=CX.G.P.find(p=>p.s===0&&p.role==='but');return c.x===9&&c.y===6&&CX.G.ball.o===c.id&&c.st===0}),'créatures : lancer de copain avec la balle');
  /* évolution */
  await ev(()=>{ccQuit();openCC();Object.assign(ccSqP('tro','cog'),{xp:20,l:1});openSq('tro')});await ev(()=>document.querySelector('[data-cc="squp"][data-v="cog"]').click());await pg.click('[data-cc="sqev"][data-v="a"]');await ev(()=>document.querySelector('.ccevs [data-cc="sqp"]').click());ok(await ev(()=>{const q=S.cc.sq.tro.cog,m=ccMine('tro','n8').players.find(p=>p.role==='cog');return q.ev==='a'&&q.l===2&&m.evo.t===1&&ccMk('tro','cog','x',1,[],m.evo).fo===ccMk('tro','cog','x',1,[]).fo+1}),'créatures : une créature évolue et devient plus forte');
  await pg.click('.cctop [data-cc="sq"]');await pg.click('[data-cc="sqp"][data-v="soi"]');await pg.click('[data-cc="sqin"]');await pg.click('[data-cc="sqout"][data-v="lib"]');ok(await ev(()=>ccLineup('tro').includes('soi')&&!ccLineup('tro').includes('lib')),'créatures : remplaçant devenu titulaire');
  await ev(()=>{const A=ccTeam('hum','u10'),B=ccTeam('tro','u10');ccPlay({mode:'quick',lv:'u10',arena:'pou',ais:[null,1],A,B})});await idle();
  await ev(()=>{const G=CX.G,p=G.P.find(q=>q.s===0&&q.role==='but');G.hand[0]=['rr','el'];G.mo[0]=1;p.x=4;p.y=3;p.did=false;G.ball={x:4,y:3,o:p.id};G.P.forEach(q=>{if(q.s===1&&!q.gk){q.y=9+q.id%3;q.x=q.id%9}});ccSelect(p.id)});await pg.click('[data-cc="mcd"]');await pg.click('[data-cc="coach"][data-v="rr"]');await idle();ok(await ev(()=>CX.G.rr[0]>=4&&CX.G.hand[0].length===1),'créatures : carte du coach jouée');
  await pg.click('[data-cc="mel"]');await pg.click('[data-cc="elan"][data-v="1"]');await idle();ok(await ev(()=>CX.G.mo[0]===0),'créatures : Élan dépensé');
  await ev(()=>{const p=CX.G.P.find(q=>q.s===0&&q.role==='but');ccSelect(p.id)});await pg.click('[data-cc="goal"]');await pg.click('[data-cc="shoot"]');await pg.waitForSelector('.ccaim [data-ans="L"]');await pg.click('.ccaim [data-ans="L"]');await idle();ok(await ev(()=>CX.G.aimH[0][0]==='L'),'créatures : duel de tir, côté choisi');
  await ev(()=>{ccS().m=null;openAv()});await pg.click('[data-cc="avrace"][data-v="lad"]');await pg.click('[data-cc="avgo"][data-v="0"]');await pg.click('[data-cc="avplay"]');await idle();ok(await ev(()=>CX.G.ar==='lut'&&CX.mode==='av'),'créatures : aventure, premier royaume lancé');
  ok(await ev(()=>CX.G.ru==='d'&&CX.G.pow[0]===0&&CX.G.hand[0].length===0&&!document.querySelector('[data-cc="mcd"]')),'créatures : 1er royaume, règles simples (duel seulement)');
  if(await ev(()=>CX.G.side!==0)){await ev(()=>{CX.G.side=0;for(const e of ccStart(CX.G));ccReady()})}await ev(()=>ccSelect(null));await pg.click('[data-cc="end"]');await pg.click('[data-cc="place"]');await idle();ok(await ev(()=>CX.G.tl[0]<CX.G.T||CX.G.half>1),'créatures : le coach place les joueurs et finit le tour');
  await ev(()=>{CX.G.score=[0,2];CX.G.done=true;ccFin();ccAvPlay(0)});await idle();ok(await ev(()=>S.cc.av.f[0]===1&&CX.G.tm[0].rr===4),'créatures : coup de pouce après une défaite');
  await ev(()=>{const G=CX.G;G.score=[3,0];G.st[1].p=6;G.done=true;ccFin()});ok(await ev(()=>{const A=S.cc.av;return A.st[0]===3&&A.leg.includes('lut')&&A.cards.includes('mag')}),'créatures : aventure, 3 étoiles, carte et légende gagnées');
  await ev(()=>{const A=S.cc.av;for(let i=0;i<8;i++)A.st[i]=1;A.gl='lut';openAv()});await pg.click('[data-cc="avgo"][data-v="8"]');await pg.click('[data-cc="avplay"]');await idle();ok(await ev(()=>CX.G.P.some(p=>p.s===0&&p.leg&&p.rc==='lut')&&CX.G.tm[1].race==='tau'),'créatures : légende invitée contre les Taupes');await ev(()=>{CX.G.score=[1,0];CX.G.done=true;ccFin()});ok(await ev(()=>S.cc.av.tau&&ccRaces().includes('tau')),'créatures : Aventure finie, Taupes débloquées');
  await ev(()=>{S.cc.n=1;ccChoose.p=null;openLg()});await pg.click('[data-cc="race"][data-w="a"][data-v="hum"]');await pg.click('[data-cc="go"]');ok(await ev(()=>ccMine('hum',S.cc.lg.lv).players.some(p=>p.star)||!S.heroMode),'créatures : le joueur ⭐ est dans la ligue');ok(await ev(()=>{const h=S.hero,r=['G','X'].every(k=>{const p=S.players.find(q=>q.t===heroP().t&&(k==='G')===(q.pos==='G'));if(!p)return true;S.hero=p.id;return ccMine('hum','u12').players.some(q=>q.star)});S.hero=h;return r}),'créatures : le joueur ⭐ joue aussi quand il est gardien');
  for(let g=0;g<10;g++){if(await ev(()=>S.cc.lg.done))break;await ev(()=>{ccLgPlay();CX.ais=[2,2]});for(let i=0;i<900;i++){await pg.waitForTimeout(30);if(await ev(()=>!CX))break;await ev(()=>{const b=document.querySelector('#ccpan [data-ans]');if(b)b.click()})}}
  ok(await ev(()=>S.cc.lg.done&&S.cc.hist.length===1&&S.cc.lg.tab.every(t=>t.p===7)),'créatures : saison de ligue complète');
  await ev(()=>{Object.assign(ccSqP('hum','pass'),{xp:8,l:0,sk:[],ev:null,ch:null});openLg()});await ev(()=>document.querySelector('[data-cc="squp"][data-v="pass"]').click());await pg.click('[data-cc="sqsk"]');ok(await ev(()=>S.cc.sq.hum.pass.sk.length===1&&S.cc.sq.hum.pass.l===1),'créatures : un joueur gagne un talent en ligue');
  await ev(()=>ccQuit());ok(await ev(()=>!document.querySelector('#ccr')&&!CX),'créatures : quitter revient au jeu');ok(pg.errs.length===0,'créatures sans erreur '+(pg.errs[0]||''));await pg.close()}
/* 14. la 3D des créatures : 10 arènes, tous les personnages, aucun message d'erreur */
{const b3=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b3.newPage({viewport:{width:300,height:500}});const er=[];pg.on('pageerror',e=>er.push(String(e.stack||e).slice(0,300)));pg.on('console',m=>{if(m.type()==='warning'&&/TypeError|ReferenceError/.test(m.text()))er.push(m.text().slice(0,300))});await pg.goto(FILE);await pg.click('#startBtn');await pg.waitForTimeout(300);
  const n=await pg.evaluate(async()=>{closeModal();G3.pref=true;let n=0;for(const ar of Object.keys(CCR)){const A=ccMine('hum','n8'),B=ccBoost(ccTeam(ar,'n8'),4);[A,B].forEach(t=>ccLegSet(t,true));const G=ccNew('n8',A,B,{seed:5,arena:ar});ccPlace(G,0);G.side=0;for(const e of ccStart(G));ccOpen(G,{mode:'quick',ais:[null,1],lv:'n8'});CX.spd=1;c3Start(G,document.querySelector('#ccw'));CX.busy=false;await new Promise(r=>setTimeout(r,350));['pass','fall','ups','thrown','fly','elan','goal'].forEach(k=>c3Ev({e:k,id:3,by:2,to:4,s:0,x:4,y:5,ids:[3,4],heal:[4],k:1}));c3Hit({id:3,to:12,d:[6],k:0});c3Ev({e:'power',rc:ar,s:1,on:[3,4]});G.fx[0]={short:1,slow:2,dig:1};G.fx[1]={shot:2,auto:1,ud:1,free:1,tack:2};await new Promise(r=>setTimeout(r,1500));c3Dice([1,6],'b');await new Promise(r=>setTimeout(r,250));if(C3.act&&C3.r.info.render.triangles>20000)n++;if(!c3Por(ar,{role:'gk',col:'#ff0000',look:1,num:1}))n-=99}ccQuit();return n});
  const z=await pg.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),go=()=>{const G=ccNew('u8',ccMine('hum','u8'),ccTeam('tro','u8'),{seed:5,arena:'hum'});ccPlace(G,0);G.side=0;for(const e of ccStart(G));ccOpen(G,{mode:'quick',ais:[null,1],lv:'u8'});CX.spd=1;c3Start(G,document.querySelector('#ccw'));CX.busy=false};
    /* matchs normaux en 2D, 3D normale en panne : le plateau reste en 3D */
    G3.pref=false;G3.fail=true;G3.q=0;L3.on=false;go();await W(300);const a=C3.act;C3.r.getContext().getExtension('WEBGL_lose_context').loseContext();for(let i=0;i<60&&!(C3.act&&C3.lost);i++)await W(100);const b=C3.act&&C3.lost===1&&!!document.querySelector('#ccw canvas.c3c');await W(300);
    c3Set(false);const c=!C3.act&&!document.querySelector('#ccw canvas.c3c');await W(200);ccQuit();openCC();const d=!!document.querySelector('[data-cc="v3on"]');document.querySelector('[data-cc="v3on"]').click();const e=C3.pref&&!document.querySelector('[data-cc="v3on"]');go();await W(300);const f=C3.act;ccQuit();return [a,b,c,d,e,f]});
  ok(z.every(x=>x),'créatures 3D : indépendante des matchs, relancée après une coupure, bouton 2D/3D '+z);
  ok(n===10,`créatures 3D : ${n}/10 arènes affichées`);ok(er.length===0,'créatures 3D sans erreur '+(er[0]||''));await b3.close()}
await browser.close();
console.log(fails?`\n${fails} test(s) en échec`:'\nTous les tests passent ✔');process.exit(fails?1:0);
