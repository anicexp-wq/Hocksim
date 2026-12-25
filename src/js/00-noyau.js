
/* ---------- outils ---------- */
const $=s=>document.querySelector(s);
const R=Math.random, rint=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[Math.floor(R()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* deux parties séparées : U12 et U10 */
/* la 4e équipe (« Test ») : elle voit les parties des enfants mais n'écrit jamais dedans, et ses scores de famille sont rangés à part */
const RLS={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v),removeItem:k=>window.localStorage.removeItem(k)};
const LSH=['hmj-family','hmj-famcup','hmj-daily','hmj-duel','hmj-ccduel','hmj-vsr','hmj-ccd','hmj-vs'],lsK=k=>typeof SLOT!=='undefined'&&SLOT==='test'&&LSH.includes(k)?'test~'+k:k;let NOSV=false;
/* dernière sauvegarde vue par CETTE fenêtre : si le jeu est ouvert deux fois (onglet + appli), une vieille fenêtre ne doit jamais écraser la plus récente */
const SEEN={};
const LS={getItem:k=>RLS.getItem(k==='hmj-slot'?k:lsK(k)),setItem:(k,v)=>{if(NOSV||k!=='hmj-slot'&&SLOT==='test'&&k!==SLOTS.test.key&&Object.values(SLOTS).some(s=>s.key===k))return;RLS.setItem(k==='hmj-slot'?k:lsK(k),v);SEEN[k]=v},removeItem:k=>RLS.removeItem(lsK(k))};
const SLOTS={u12:{cat:'U12',key:'hockey-manager-junior-u12-v1'},u10:{cat:'U10',key:'hockey-manager-junior-u10-v1'},u8:{cat:'U8',key:'hockey-manager-junior-u8-v1'},test:{cat:'U12',lb:'Test',key:'hockey-manager-junior-test-v1'}};
/* les équipes visibles d'ici : les enfants ne voient pas l'équipe Test dans leurs classements et leurs duels */
const slotKs=()=>Object.keys(SLOTS).filter(k=>k!=='test'||SLOT==='test'),slotLb=k=>SLOTS[k].lb||SLOTS[k].cat;
try{['u12','u10','u8'].forEach(k=>window.localStorage.removeItem('test~hockey-manager-junior-'+k+'-v1'))}catch(e){}
const APP_V='v130';
let SLOT=(()=>{try{return RLS.getItem('hmj-slot')||'u12'}catch(e){return 'u12'}})();
const keyOf=()=>SLOTS[SLOT].key;
const isOld=()=>{try{const k=keyOf(),c=LS.getItem(k);return SEEN[k]!==undefined&&c!=null&&c!==SEEN[k]}catch(e){return false}};
function save(){if(document.hidden&&isOld())return;try{LS.setItem(keyOf(),JSON.stringify(S))}catch(e){}}
function load(){try{const r=LS.getItem(keyOf());if(r)SEEN[keyOf()]=r;return r?JSON.parse(r):null}catch(e){return null}}
const U10=['Anako','Namo','Louis','Liam','Arthur','Jules','Ulysse','Aaron','Thimoty','Augustin','Louka'];
const catOf=()=>S&&S.cat?S.cat:SLOTS[SLOT].cat;
const nPCDef=()=>catOf()==='U10'?3:4;

/* ---------- règles U12 (8 contre 8) ---------- */
let MATCH_MIN=50, HALF=25; const SQUAD_MAX=12, BASE_MS=1100; let NB=8;
function syncNB(){NB=S&&FORMS[S.form]?FORMS[S.form].slots.length:8}
const oSlots=()=>FORMS[catOf()==='U8'?'u8':'322'].slots;
const GREZ=['Ereor','Augustin','Arthur','Maurice','Charly','Basile','Léon','Noé','Baptiste','Gauthier','Antoine','Eric','Louis','Arthus','Célian','Hugo'];
const POS={G:'Gardien',D:'Défenseur',M:'Milieu',A:'Attaquant'};
const COLORS=['#E0662B','#1E9E68','#D63A5E','#6B4FA0','#0F8FA8','#C98A00'];
const LEAGUE=['LFH1','LFH2','LFH3'];
/* clubs inspirés des clubs belges francophones : [nom, couleur, division de départ] */
const CLUBS=[
 ['Racing','#6B4FA0',0],['Léopold','#0F8FA8',0],['Waterloo Ducks','#D9A400',0],['Orée','#2E7D32',0],['Wellington','#B71C1C',0],['Daring','#37474F',0],['White Star','#7E8FA0',0],['Uccle Sport','#C2185B',0],
 ['Lara','#D63A5E',1],['Jaguar','#C98A00',1],['Luxembourg','#2F7DC1',1],['Namur','#B83227',1],['Ottignies','#00897B',1],['Pingouin','#455A64',1],['Braine','#8E24AA',1],['Louvain-la-Neuve','#1565C0',1],
 ['Grez HC','#1E9E68',2],['Ciney','#56687C',2],['Wavre','#EF6C00',2],['Mons','#AD1457',2],['Tournai','#6D4C41',2],['Liège','#C62828',2],['Rixensart','#0277BD',2],['Ombrage','#558B2F',2]];
const DIVSTR=[67,58,50];
/* difficulté liée à la division : LFH3 facile, LFH2 moyen, LFH1 difficile */
const DIFF=()=>(S&&S.cat==='U8'?1.18:1)*(S&&S.div!=null&&!(typeof D!=='undefined'&&D)?[.8,1,1.25][S.div]:1)*((typeof DIFFMODES!=='undefined'&&S&&DIFFMODES[S.diffMode||'normal'])?DIFFMODES[S.diffMode||'normal'][1]:1), DIFFN=()=>['Difficile','Moyen','Facile'][S&&S.div!=null?S.div:2];
const divIds=d=>S.teams.filter(t=>t.div===d).map(t=>t.id).sort((a,b)=>a-b);
function mkTeam(id,name,color,div){const s=DIVSTR[div]+rint(-5,5);return {id,name,color,div,att:s+rint(-3,3),def:s+rint(-3,3),mid:s+rint(-3,3),gk:s+rint(-2,4)}}
function divFixtures(){const ids=divIds(S.div);return makeFixtures(ids.length).map(r=>r.map(f=>({h:ids[f.h],a:ids[f.a],hs:null,as:null})))}
const NAMES=['Léa','Tom','Noah','Emma','Louis','Chloé','Arthur','Zoé','Jules','Nina','Hugo','Lina','Victor','Alice','Sacha','Mila','Gaspard','Inès','Maxime','Rose','Elio','Jade'];
const FORMS={
 '322':{name:'3-2-2',desc:'Équilibrée',mod:[1,1],slots:[['G',4,50],['D',24,20],['D',24,50],['D',24,80],['M',45,32],['M',45,68],['A',72,30],['A',72,70]]},
 '331':{name:'3-3-1',desc:'Le mur',mod:[.9,1.12],slots:[['G',4,50],['D',24,18],['D',23,50],['D',24,82],['M',42,20],['M',40,50],['M',42,80],['A',70,50]]},
 'u8':{name:'3 contre 3',desc:'Sans gardien, 2 buts par équipe',mod:[1,1],slots:[['D',24,50],['M',46,28],['A',68,70]]},
 '223':{name:'2-2-3',desc:'Tous devant',mod:[1.12,.9],slots:[['G',4,50],['D',24,32],['D',24,68],['M',43,30],['M',43,70],['A',70,14],['A',74,50],['A',70,86]]}
};
const STYLES={def:{name:'Prudent',d:'On protège le but',mod:[.9,1.1]},eq:{name:'Équilibré',d:'Un peu de tout',mod:[1,1]},off:{name:'À l’attaque',d:'On fonce vers le but',mod:[1.1,.9]}};
const PRESS={bas:{name:'On attend',d:'Moins fatigant',mod:[.97,1.04],drain:.75},haut:{name:'Pressing haut',d:'On vole la balle, mais ça fatigue',mod:[1.07,.98],drain:1.5}};
const TRAIN={
 att:{em:'🎯',name:'Tirs au but',d:'Tout le monde gagne en attaque.',stat:'att'},
 def:{em:'🛡️',name:'Défense',d:'On apprend à bien se placer.',stat:'def'},
 vit:{em:'⚡',name:'Vitesse',d:'Courses et départs rapides.',stat:'vit'},
 tech:{em:'🏑',name:'Technique',d:'Dribbles, passes et contrôle.',stat:'tech'},
 pass:{em:'🎯',name:'Passes de précision',d:'Passe dans la course du coéquipier.',stat:'att'},
 gk:{em:'🧤',name:'Réflexes du gardien',d:'Plonge du bon côté, vite !',stat:'def'},
 slalom:{em:'🏁',name:'Slalom chrono',d:'Évite les plots le plus vite possible.',stat:'vit'},
 jongle:{em:'🤹',name:'Jonglage',d:'Garde la balle en l’air sur la crosse.',stat:'tech'},
 rest:{em:'😴',name:'Repos',d:'Les joueurs récupèrent leur énergie.',stat:null}
};
const STATN={att:'Attaque',def:'Défense',vit:'Vitesse',tech:'Technique'};
const SPEEDS={lent:['Lent',1.6],normal:['Normal',1],rapide:['Rapide',.45]};

function rating(p,role){
  if(role==='G') return p.def;
  if(role==='A') return p.att*.5+p.tech*.25+p.vit*.25;
  if(role==='M') return p.tech*.4+p.vit*.3+p.att*.15+p.def*.15;
  return p.def*.6+p.vit*.2+p.tech*.2;
}
const ovr=p=>Math.round(rating(p,p.pos));
function eff(pos,role){
  if(pos===role) return 1;
  if(role==='G') return .35; if(pos==='G') return .5;
  const o={D:0,M:1,A:2}; return Math.abs(o[pos]-o[role])===1?.85:.7;
}
const efact=p=>(.7+.3*p.energy/100)*(.92+.16*(p.moral==null?70:p.moral)/100);
const byId=id=>S.players.find(p=>p.id===id);
const slots=()=>FORMS[S.form].slots;
const team=id=>S.teams[id];
const first=p=>p.name.split(' ')[0];

/* ---------- création ---------- */
function genPlayers(club,cat){
  if(cat==='U8'){const P=[['Oriem','A',7],['Josephine','D',4],['Anna','M',8],['Maelys','M',10]];return P.map(([name,pos,num],i)=>{const b=rint(46,52)+(i===0?2:0),bias={D:{def:10,vit:2},M:{tech:8,vit:4},A:{att:10,vit:5}}[pos],st=k=>clamp(b+rint(-5,5)+(bias[k]||0),30,85);return {id:'p'+i,name,num,pos,att:st('att'),def:st('def'),vit:st('vit'),tech:st('tech'),energy:100,goals:0,mins:0,apps:0,motm:0,hist:[],age:rint(6,7)}}).map(p=>(p.base={att:p.att,def:p.def,vit:p.vit,tech:p.tech},p))}
  const u8=cat==='U8',u10=cat==='U10'||u8, posList=u8?['G','D','D','D','M','M','M','A','A','A']:u10?['G','D','D','D','M','M','M','M','A','A','A']:['G','G','D','D','D','D','D','M','M','M','M','M','A','A','A','A'];
  const real=club==='Grez HC';
  let names=shuffle(real&&!u8?(u10?U10:GREZ):NAMES);if(u8&&HERO8){names=names.filter(n=>n!==HERO8);names.splice(7,0,HERO8)}
  if(real&&u10&&names[0]==='Anako'){names.push(names.shift())} nums=shuffle([...Array(22)].map((_,i)=>i+2).filter(n=>n!==21));
  const L='ABCDEFGHJKLMNPRSTVW';
  return posList.map((pos,i)=>{
    const b=u8?rint(36,48):u10?rint(42,56):rint(46,60), bias={G:{def:12},D:{def:10,vit:2},M:{tech:8,vit:4},A:{att:10,vit:5}}[pos];
    const st=k=>clamp(b+rint(-6,6)+(bias[k]||0),30,85);
    return {id:'p'+i,name:real||u8?names[i]:names[i]+' '+pick(L.split(''))+'.',num:pos==='G'?(i===0?1:21):nums[i],pos,
      att:st('att'),def:st('def'),vit:st('vit'),tech:st('tech'),energy:100,goals:0,mins:0,apps:0,motm:0,hist:[]};
  }).map(p=>(p.base={att:p.att,def:p.def,vit:p.vit,tech:p.tech},p));
}
function makeFixtures(n){
  let arr=[...Array(n).keys()]; const rounds=[];
  for(let r=0;r<n-1;r++){
    const m=[];
    for(let i=0;i<n/2;i++){let h=arr[i],a=arr[n-1-i]; if((r+i)%2) [h,a]=[a,h]; m.push({h,a,hs:null,as:null});}
    rounds.push(m); arr=[arr[0],arr[n-1],...arr.slice(1,n-1)];
  }
  return rounds.concat(rounds.map(m=>m.map(x=>({h:x.a,a:x.h,hs:null,as:null}))));
}
let HERO8=null;
function newGame(name,color){
  const cat=SLOTS[SLOT].cat;
  S={v:1,u8v:3,cat,season:1,round:0,form:cat==='U8'?'u8':'322',style:'eq',press:'bas',trained:false,trainMsg:null,last:null,
     players:genPlayers(name,cat),teams:[]};
  const uc=CLUBS.find(c=>c[0]===name), udiv=uc?uc[2]:2;
  S.teams=[{id:0,name,color,user:true,div:udiv}].concat(CLUBS.filter(c=>c[0]!==name).map((c,i)=>mkTeam(i+1,c[0],c[1],c[2])));
  S.div=udiv; S.fixtures=divFixtures(); S.cup=newCup(); S.badges={}; presNew();
  syncNB();S.autoSub=cat==='U8'?'egal':'fatigue'; const ere=S.players.find(p=>p.name===(cat==='U8'?'Oriem':cat==='U10'?'Anako':'Ereor')); S.hero=ere?ere.id:null; S.heroMode=!!ere; S.squad=autoSquad(); S.lineup=autoLineup(S.squad); S.pc=autoPC();
  S.uiv=1;S.seenF={};S.openF={};S.cm={};FEAT.forEach(f=>{if(f.at===0){S.seenF[f.k]=1;S.openF[f.k]=1}});
  save();
}
/* feuille de match : 12 joueurs max, priorité à ceux qui ont le moins joué */
function autoSquad(){
  const rot=(a,b)=>(a.mins-moralOf(a)*.3)-(b.mins-moralOf(b)*.3)||ovr(b)-ovr(a);
  if(catOf()==='U8'){const ok=S.players.filter(p=>!(p.inj>0));return (ok.length>=3?ok:S.players).slice().sort(rot).slice(0,SQUAD_MAX).map(p=>p.id)}
  const ok=S.players.filter(p=>!(p.inj>0)),gks=(ok.some(p=>p.pos==='G')?ok:S.players).filter(p=>p.pos==='G').sort(rot), field=ok.filter(p=>p.pos!=='G').sort(rot);
  return [gks[0].id,...field.slice(0,SQUAD_MAX-1).map(p=>p.id)];
}
function autoLineup(ids){
  const free=new Set(ids);
  const order=slots().map((s,i)=>i).sort((a,b)=>'GDMA'.indexOf(slots()[a][0])-'GDMA'.indexOf(slots()[b][0]));
  const res=Array(slots().length).fill(null);
  for(const i of order){
    const role=slots()[i][0]; let best=null,bv=-1;
    for(const id of free){const p=byId(id), v=rating(p,role)*eff(p.pos,role)*efact(p); if(v>bv){bv=v;best=id}}
    res[i]=best; free.delete(best);
  }
  return res;
}
function autoPC(){
  const f=S.squad.map(byId).filter(p=>p.pos!=='G'), used=new Set();
  const best=fn=>{const p=f.filter(x=>!used.has(x.id)).sort((a,b)=>fn(b)-fn(a))[0];used.add(p.id);return p.id};
  const shoot=best(p=>p.att*.7+p.tech*.3), stop=best(p=>p.tech), push=best(p=>p.vit*.5+p.tech*.5);
  const def=[...f].sort((a,b)=>(b.def*.6+b.vit*.4)-(a.def*.6+a.vit*.4)).slice(0,nPCDef()).map(p=>p.id);
  return {push,stop,shoot,def};
}
function ensurePC(){
  const ok=id=>S.squad.includes(id), a=autoPC();
  ['push','stop','shoot'].forEach(k=>{if(!ok(S.pc[k]))S.pc[k]=a[k]});
  S.pc.def=S.pc.def.map((id,i)=>ok(id)?id:a.def.find(x=>!S.pc.def.includes(x))||a.def[i]);
}

/* ---------- forces ---------- */
function userPower(){
  let att=0,aw=0,def=0,dw=0,mid=0,mn=0,gk=35;
  slots().forEach(([role],i)=>{
    const p=byId(S.lineup[i]); if(!p) return;
    const r=rating(p,role)*eff(p.pos,role)*efact(p);
    if(role==='G'){gk=r;return}
    const wa={A:1,M:.5,D:.15}[role], wd={D:1,M:.5,A:.15}[role];
    att+=r*wa;aw+=wa;def+=r*wd;dw+=wd; if(role==='M'){mid+=r;mn++}
  });
  if(catOf()==='U8')gk=def/dw*.95;
  const f=FORMS[S.form].mod,s=STYLES[S.style].mod,pr=PRESS[S.press].mod;
  return {att:att/aw*f[0]*s[0]*pr[0], def:def/dw*f[1]*s[1]*pr[1], mid:(mn?mid/mn:40)*(S.press==='haut'?1.04:1), gk};
}
function lineupWarnings(){
  const w=[];
  const tired=S.lineup.map(byId).filter(p=>p&&p.energy<45);
  const sad=S.players.filter(p=>moralOf(p)<35);
  if(sad.length) w.push(`😞 Moral en berne : ${sad.map(first).join(', ')}. ${sad.length>1?'Donne-leur':'Donne-lui'} du temps de jeu !`);
  if(tired.length) w.push(`${tired.length===1?first(tired[0])+' est fatigué':tired.length+' joueurs de ta compo sont fatigués'} : pense à les laisser souffler.`);
  const wrong=slots().filter(([role],i)=>{const p=byId(S.lineup[i]);return p&&eff(p.pos,role)<.8}).length;
  if(wrong) w.push(`${wrong} joueur${wrong>1?'s jouent':' joue'} à un poste qui n’est pas le sien.`);
  return w;
}

/* ---------- classement ---------- */
function table(){
  const t=divIds(S.div).map(id=>({id,j:0,g:0,n:0,p:0,bp:0,bc:0,pts:0})), by={}; t.forEach(x=>by[x.id]=x);
  for(const r of S.fixtures) for(const f of r){ if(f.hs===null) continue;
    const H=by[f.h],A=by[f.a]; if(!H||!A) continue; H.j++;A.j++;H.bp+=f.hs;H.bc+=f.as;A.bp+=f.as;A.bc+=f.hs;
    if(f.hs>f.as){H.g++;A.p++;H.pts+=3} else if(f.hs<f.as){A.g++;H.p++;A.pts+=3} else {H.n++;A.n++;H.pts++;A.pts++} }
  return t.sort((a,b)=>b.pts-a.pts||(b.bp-b.bc)-(a.bp-a.bc)||b.bp-a.bp);
}
function quickGoals(att,def,gk){let g=0;for(let m=0;m<MATCH_MIN;m++) if(R()<.105*Math.pow(att/def,2)&&R()<.3*clamp(att/gk,.6,1.6)) g++;return g}
const nextFix=()=>S.round<S.fixtures.length?S.fixtures[S.round].find(f=>f.h===0||f.a===0):null;
const strStars=t=>{const s=clamp(Math.round(((t.att+t.def+t.mid)/3-45)/4),1,5);return '★'.repeat(s)+'☆'.repeat(5-s)};

/* ---------- interface générale ---------- */
let S=load();
function migrate(){if(!S)return;
  /* réparation : un match spécial interrompu (match des frères, Dream Team) pouvait laisser un invité comme joueur ⭐ */
  setTimeout(()=>{if(!S||ui.match)return;let fix=false;
    if(S.coopG){try{coopEnd({})}catch(e){S.hero=S.coopG.orig;S.coopG=null}fix=true}
    if(S.dreamBak){try{dreamTeamEnd(false)}catch(e){S.dreamBak=null}fix=true}
    if(S.natBak){try{natRestore()}catch(e){S.natBak=null}fix=true}
    if(S.carBak){try{carRestore()}catch(e){S.carBak=null}fix=true}
    S.players=S.players.filter(p=>!(p.guest&&String(p.id).startsWith('guest_')));
    if(S.hero&&!S.players.some(p=>p.id===S.hero)){const nm=S.cat==='U8'?'Oriem':S.cat==='U10'?'Anako':'Ereor',h=S.players.find(p=>p.name===nm)||S.players.find(p=>p.pos!=='G');S.hero=h?h.id:null;fix=true}
    if(fix){S.squad=(S.squad||[]).filter(id=>S.players.some(p=>p.id===id));healthySquad();save();if(ui.tab==='club')render()}},0);
  if((S.cat||SLOTS[SLOT].cat)==='U8'&&S.u8v!==3)setTimeout(()=>{if(!S||S.cat!=='U8'||S.u8v===3)return;S.players=genPlayers(S.teams[0].name,'U8');S.form='u8';syncNB();S.autoSub='egal';const o=S.players.find(p=>p.name==='Oriem');S.hero=o.id;S.heroMode=true;S.aff={};S.cardTier={};S.squad=autoSquad();S.lineup=autoLineup(S.squad);S.pc=autoPC();S.u8v=3;save();render()},0);
  setTimeout(()=>{if(S&&!S.pres){presNew();save()}},0);
  setTimeout(()=>{if(S&&!S.cardTier){checkCards(true);save()}},0);
  setTimeout(()=>{if(S&&S.cup===undefined){S.cup=S.round<=CUPAT[0]?newCup():null;save()}},0);
  if(S.div===undefined){S.div=2;S.teams.forEach(t=>t.div=2);const have=new Set(S.teams.map(t=>t.name));
    const rest=CLUBS.filter(c=>!have.has(c[0]));rest.forEach((c,i)=>S.teams.push(mkTeam(S.teams.length,c[0],c[1],i<8?0:1)));
    S.teams.filter(t=>t.div<2).forEach(t=>{const s=DIVSTR[t.div]+rint(-5,5);t.att=s+rint(-3,3);t.def=s+rint(-3,3);t.mid=s+rint(-3,3);t.gk=s+rint(-2,4)})}S.cat=S.cat||SLOTS[SLOT].cat;if(S.pc&&S.pc.def)S.pc.def=S.pc.def.slice(0,nPCDef());S.autoSub=S.autoSub||'fatigue';if(S.hero===undefined){const e=S.players.find(p=>p.name==='Ereor');S.hero=e?e.id:null;S.heroMode=!!e}S.players.forEach(p=>{p.hist=p.hist||[];p.motm=p.motm||0;p.base=p.base||{att:p.att,def:p.def,vit:p.vit,tech:p.tech};p.xp=p.xp||0;p.pts=p.pts||0;p.ast=p.ast||0})}
migrate();
/* de retour dans une fenêtre dépassée : on reprend la partie là où l'autre fenêtre l'a laissée */
function syncS(){if(!S||NOSV||!isOld())return false;if(ui.match||typeof VS!=='undefined'&&VS){NOSV=true;location.reload();return true}S=load();migrate();try{if(CX||document.querySelector('#ccr')){if(CX)CX.dead=true;CX=null;openCC()}else{closeModal();render()}}catch(e){console.warn(e)}toast('🔄 Ta partie a avancé dans une autre fenêtre : la voici à jour.');return true}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncS()});addEventListener('pageshow',e=>{if(e.persisted)syncS()});addEventListener('focus',()=>syncS());
addEventListener('storage',e=>{if(e.key===keyOf()&&!document.hidden&&!ui.match&&!CX&&!(typeof VS!=='undefined'&&VS))syncS()});
function switchSlot(sl){if(sl===SLOT||ui.match)return;if(S)save();SLOT=sl;try{LS.setItem('hmj-slot',sl)}catch(e){}S=load();migrate();ui.tab='club';ui.pick=null;ui.msg=null;try{openVs.o=null;ccChoose.p=null;openCo.p=null}catch(e){}render();window.scrollTo(0,0)}
const slotSw=()=>`<div class="slotsw">${Object.entries(SLOTS).map(([k,v])=>`<button data-act="slot-sw" data-v="${k}" aria-pressed="${SLOT===k}">${slotLb(k)}</button>`).join('')}</div>`;
const ui={tab:'club',pick:null,match:null,spd:'normal',timer:null,msg:null,cam:false,hm:null};
function crestHTML(t,big){const ini=t.name.replace(/^Les? /,'').slice(0,2).toUpperCase();return `<div class="crest${big?' big':''}" style="background:${t.color}">${esc(ini)}</div>`}

function render(){
  if(typeof scrCheck==='function')setTimeout(scrCheck,0);
  if(typeof VC!=='undefined'&&VC.on&&!ui.match)vcStop();
  syncNB();
  document.body.classList.toggle('manga',STYLE==='manga');document.body.classList.toggle('cartoon',STYLE==='cartoon');document.body.classList.toggle('u8',!!S&&S.cat==='U8');
  document.documentElement.style.setProperty('--club',S?S.teams[0].color:'#E0662B');
  document.body.classList.toggle('inmatch',!!(S&&(ui.tab==='match'||ui.tab==='duo')));
  if(!S){$('#top').hidden=true;renderSetup();return}
  $('#top').hidden=false;
  $('#crest').outerHTML=crestHTML(S.teams[0]).replace('class="crest"','class="crest" id="crest"');{const cr=$('#crest');if(cr)cr.onclick=eggTap}
  $('#clubName').textContent=S.teams[0].name;
  $('#slotBox').innerHTML=sndBtnHTML()+slotSw();
  $('#clubSub').textContent=(S.round>=S.fixtures.length?`${catOf()} · ${LEAGUE[S.div]} · saison ${S.season} finie`:`${catOf()} · ${LEAGUE[S.div]} · J${S.round+1}/14`);
  const tabs=[['club','Club','🏠','Club'],['equipe','Équipe','📋','Équipe'],['joueurs','Joueurs','⭐','Joueurs'],['train','Entraînement','🎯','Entraîn.'],['classement','Classement','🏆','Classement']];
  $('#nav').innerHTML=(ui.match&&!ui.match.done)||ui.tab==='duo'?'':tabs.map(([k,l,ic,sh])=>`<button data-act="tab" data-v="${k}" aria-current="${ui.tab===k}"><span class="ic">${ic}</span><span class="lf">${l}</span><span class="ls">${sh}</span></button>`).join('');
  try{({club:renderClub,equipe:renderTeam,train:renderTrain,classement:renderTable,joueurs:renderPlayers,match:renderMatch,duo:renderDuo})[ui.tab]()}catch(e){pageOops(e)}
}
/* filet de sécurité : si une page plante, on l'explique et on propose de réparer au lieu d'un écran vide */
function pageOops(e){const msg=String(e&&e.message||e).slice(0,160),st=String(e&&e.stack||'').split('\n').slice(0,3).join(' | ').slice(0,300);try{LS.setItem('hmj-err',JSON.stringify({v:typeof APP_V!=='undefined'?APP_V:'?',tab:ui.tab,msg,st,t:Date.now()}))}catch(_){}console.error(e);
  $('#app').innerHTML=`<div class="panel" style="text-align:center"><h2>😕 Oups, cette page a un souci</h2><p class="hint">Ta partie n’est pas perdue. Appuie sur « Réparer » : le jeu remet en ordre ce qui coince.</p>
   <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn go" id="oopsFix">🔧 Réparer</button><button class="btn" id="oopsTab">⚽ Aller aux matchs</button></div>
   <p class="hint" style="margin-top:14px;font-size:11px;word-break:break-word">Message pour les parents (${typeof APP_V!=='undefined'?APP_V:''}, page ${esc(ui.tab)}) : ${esc(msg)}</p></div>`;
  const fx=$('#oopsFix');if(fx)fx.onclick=()=>{pageRepair();ui.tab='club';render()};const tb=$('#oopsTab');if(tb)tb.onclick=()=>{ui.tab='classement';render()}}
function pageRepair(){try{closeModal()}catch(e){}ui.match=null;
  try{if(S.carBak)carRestore()}catch(e){S.carBak=null}try{if(S.natBak)natRestore()}catch(e){S.natBak=null}try{if(S.dreamBak)dreamTeamEnd(false)}catch(e){S.dreamBak=null}
  try{if(S.car&&(!Array.isArray(S.car.q)||typeof S.car.done!=='object'))delete S.car}catch(e){delete S.car}
  try{S.players=S.players.filter(p=>p&&p.id&&!/^(natg_|carg_|dream_)/.test(String(p.id)));S.squad=(S.squad||[]).filter(id=>byId(id));if(S.squad.length<NB)S.squad=S.players.map(p=>p.id).slice(0,SQUAD_MAX);S.lineup=autoLineup(S.squad);ensurePC()}catch(e){}
  try{save()}catch(e){}toast('🔧 Réparé !')}

function renderSetup(){
  const g0=CLUBS.find(c=>c[0]==='Grez HC'); let club=g0[0], color=g0[1];
  $('#app').innerHTML=`<div class="setup panel">
    <div class="row" style="justify-content:space-between"><h1 style="font-size:36px">Hockey Manager Junior</h1><span>${sndBtnHTML()}${slotSw()}</span></div>
    <p class="hint">Nouvelle partie <b>${slotLb(SLOT)}</b>. Tu es le coach ! Choisis tes joueurs, ta tactique et monte de la LFH3 jusqu’en LFH1 pour devenir grand champion ${SLOTS[SLOT].cat} ! Plus tu montes, plus les actions sont difficiles : LFH3 facile, LFH2 moyen, LFH1 difficile.</p>
    <p style="margin:0 0 6px"><b>Quel club veux-tu coacher ?</b></p>
    <div id="clubs">${LEAGUE.map((L,d)=>`<p class="hint" style="margin:8px 0 4px"><b>${L}</b>${d===0?' · la plus forte':d===2?' · on commence ici !':''}</p><div class="seg">${CLUBS.filter(c=>c[2]===d).map(([n,c])=>`<button aria-pressed="${n===club}" data-n="${esc(n)}" data-c="${c}"><span class="chip" style="background:${c}"></span>${esc(n)}</button>`).join('')}</div>`).join('')}</div>
    <p style="margin:18px 0 0"><b>Couleur du maillot</b></p>
    <div class="sw" id="sw">${[color,...COLORS.filter(c=>c!==color)].slice(0,6).map((c,i)=>`<button aria-label="Couleur ${i+1}" aria-pressed="${i===0}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
    ${SLOT==='u8'?'<p style="margin:18px 0 6px"><b>👧 Ton équipe U8</b> <span class="hint">(3 contre 3, sans gardien, 2 petits buts par équipe)</span></p><p style="margin:0">⭐ <b>Oriem</b> (capitaine) · Josephine · Anna · Maelys</p>':''}
    <div class="row"><button class="btn go" id="startBtn">Commencer la saison</button><button class="btn" data-act="backup">📂 J’ai une sauvegarde</button></div></div>`;
  const pressOnly=(box,b)=>box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('#clubs').onclick=e=>{const b=e.target.closest('button');if(!b)return;club=b.dataset.n;color=b.dataset.c;pressOnly($('#clubs'),b);
    const sw=[...$('#sw').querySelectorAll('button')].find(x=>x.dataset.c===color);if(sw)pressOnly($('#sw'),sw);else{const f=$('#sw').firstElementChild;f.dataset.c=color;f.style.background=color;pressOnly($('#sw'),f)}};
  $('#sw').onclick=e=>{const b=e.target.closest('button');if(!b)return;color=b.dataset.c;pressOnly($('#sw'),b)};
  $('#startBtn').onclick=()=>{newGame(club,color);if(SLOT==='u8'){S.readAloud=true;save()}ui.tab='club';render()};
}

