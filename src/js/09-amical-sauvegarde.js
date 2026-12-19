/* ---------- match amical à 2 ---------- */
function loadSlot(k){try{const r=localStorage.getItem(SLOTS[k].key);return r?JSON.parse(r):null}catch(e){return null}}
function amicalOpts(){
  const o=[];
  for(const k of Object.keys(SLOTS)){const st=k===SLOT?S:loadSlot(k);if(st&&st.teams&&st.players)o.push({id:'s:'+k,label:`${SLOTS[k].cat} · ${st.teams[0].name} (ma partie)`,team:()=>soTeamSave(st)})}
  CLUBS.forEach(c=>o.push({id:'c:'+c[0],label:c[0],team:()=>soTeamAI({name:c[0],color:c[1],att:DIVSTR[c[2]],gk:DIVSTR[c[2]]},true)}));
  return o;
}
function openAmical(){
  const o=amicalOpts(), sel=(id,def)=>`<select id="${id}">${o.map((x,i)=>`<option value="${i}"${i===def?' selected':''}>${esc(x.label)}</option>`).join('')}</select>`;
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Amical à 2" style="text-align:left">
   <h2 style="font-size:24px">🤝 Amical à 2 : tirs au but</h2>
   <p class="hint">Deux joueurs sur le même téléphone. Chacun tire 5 fois et garde le but de son équipe. On se passe le téléphone à chaque tir !</p>
   <div class="sets" style="grid-template-columns:1fr"><label>Joueur 1${sel('am1',0)}</label><label>Joueur 2${sel('am2',1)}</label></div>
   <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-act="closeinfo">Annuler</button><button class="btn go" data-act="amgo">C’est parti !</button></div></div>`;
}
function startAmical(){
  const o=amicalOpts(), a=o[+$('#am1').value], b=o[+$('#am2').value];
  openShootout({mode:'duo',title:'Amical à 2',teams:[a.team(),b.team()],onEnd:()=>{closeModal();if(S){unlock('duel');save()}render()}});
}

/* ---------- personnalisation du joueur incarné ---------- */
const STICKS=['#2d2d2d','#E53935','#1E88E5','#FDD835','#8E24AA','#FF6D00','#FFFFFF','#1E9E68','#E35AA8'], CELES=['BUT !','GOAL !','YES !','TROP FORT !','BOUM !','ALLEZ !','INCROYABLE !','OUAIS !'];
function lookOf(H){if(!H.look){const D=lookDef({seed:H.id+H.name,nm:first(H).toUpperCase()});H.look={celeb:celebOf(H),hair:D.hair,hc:D.hc,skin:D.skin,eye:D.eye,eyeS:D.eyeS,face:D.face,head:D.head,brow:D.brow,freck:D.freck,blush:D.blush,mark:D.mark,stick:D.stick,cele:'BUT !'}}return H.look}
function openLook(){
  const H=heroP(); if(!H) return; const L=lookOf(H), tab=ui.lookTab||'corps', base={...figOf(H),gk:false};
  const DEF={...lookDef({seed:H.id+H.name,nm:first(H).toUpperCase()}),cele:'BUT !'};
  const cur=k=>L[k]??DEF[k]??null, NUM=['hair','hc','skin','eye','head','eyeS'];
  const head=over=>STYL()?capPortrait({...base,look:{...L,...over}}).replace(/viewBox="16 ([\d.-]+) 68 76"/,(m0,y)=>`viewBox="24 ${(+y-4).toFixed(1)} 52 60"`):figSVG({...base,look:{...L,...over}}).replace('viewBox="0 0 40 52"','viewBox="8 -1 24 24"');
  const eyes=over=>{const lk={...L,...over};if(STYLE==='cartoon'){const ey=189-(189-63)*shHS(lookParts({...base,look:lk}));return figToon({...base,view:'front',pose:{e:'det'},look:lk}).replace('viewBox="-33 -24 166 216"',`viewBox="30 ${(ey-11).toFixed(1)} 40 20"`)}if(!STYL())return figSVG({...base,look:lk}).replace('viewBox="0 0 40 52"','viewBox="12 6 16 9"');const ey=187-(187-30.6)*shHS(lookParts({...base,look:lk}));return figShonen({...base,view:'front',pose:{e:'det'},look:lk}).replace('viewBox="-33 -24 166 216"',`viewBox="33 ${(ey-8).toFixed(1)} 34 15"`)};
  const body=over=>figSVG({...base,look:{...L,...over}});
  const tiles=(k,vals,render,cls='')=>`<div class="lkgrid ${cls}">${vals.map((v,i)=>{const val=NUM.includes(k)?i:v;return `<button class="lkt${cur(k)===val?' on':''}" data-act="look" data-k="${k}" data-v="${val}">${render(v,i)}</button>`}).join('')}</div>`;
  const sw=(k,list)=>`<div class="lkgrid sws">${list.map((c,i)=>{const val=NUM.includes(k)?i:c;return `<button class="lkt sw${cur(k)===val?' on':''}" data-act="look" data-k="${k}" data-v="${val}" aria-label="Couleur ${i+1}"><span style="background:${c}"></span></button>`}).join('')}</div>`;
  const lab=(t,svg)=>`<span class="lkimg">${svg}</span><small>${t}</small>`;
  const HN=['Pointes','Mèche','Bouclés','Longs','Hérissés','Queue','Macarons','Crête','Rasé','Afro','Banane','Dreads','Bol','Chignon','Mi-longs','Tresses','Carré','Couettes','Mèche rebelle','Queue haute','Ébouriffés','Raie au milieu','Undercut'];
  const T={
   corps:()=>`<h4>Taille</h4>${tiles('ht',['s','m','l'],k=>lab({s:'Petit',m:'Moyen',l:'Grand'}[k],body({ht:k})),'big3')}
     <h4>Corpulence</h4>${tiles('bd',['thin','n','big'],k=>lab({thin:'Mince',n:'Normal',big:'Costaud'}[k],body({bd:k})),'big3')}
     <h4>Peau</h4>${sw('skin',SKINX)}`,
   visage:()=>`<h4>Forme du visage</h4>${tiles('head',[0,1,2,3],(v,i)=>lab(['Ovale','Rond','Carré','Fin'][i],head({head:i})),'heads')}
     <h4>Expression</h4>${tiles('face',FACES.map(f=>f[0]),k=>lab(FACES.find(f=>f[0]===k)[1],head({face:k})),'heads')}
     <h4>Taches de rousseur</h4>${tiles('freck',[false,true],k=>lab(k?'Oui':'Non',head({freck:k})),'heads')}
     <h4>Joues roses</h4>${tiles('blush',[false,true],k=>lab(k?'Oui':'Non',head({blush:k})),'heads')}
     <h4>Pansement</h4>${tiles('mark',['','pans','nose'],k=>lab({'':'Aucun',pans:'Joue',nose:'Nez'}[k],head({mark:k})),'heads')}`,
   yeux:()=>`<h4>Forme des yeux</h4>${tiles('eyeS',[0,1,2,3,4,5],(v,i)=>lab(['Grands','Perçants','Ronds','Rieurs','Doux','Cils'][i],eyes({eyeS:i})),'eyes')}
     <h4>Couleur des yeux</h4>${sw('eye',EYES)}
     <h4>Sourcils</h4>${tiles('brow',['thick','thin'],k=>lab(k==='thick'?'Épais':'Fins',eyes({brow:k})),'eyes')}`,
   cheveux:()=>`<h4>Coiffure</h4>${tiles('hair',HN,(v,i)=>lab(v,head({hair:i})),'heads')}<h4>Couleur des cheveux</h4>${sw('hc',HAIRX)}`,
   tenue:()=>`<h4>Accessoire</h4>${tiles('acc',ACCS.map(a=>a[0]),k=>lab(ACCS.find(a=>a[0]===k)[1],head({acc:k})),'heads')}
     <h4>Couleur de l’accessoire</h4>${sw('accC',ACCC)}<h4>Chaussures</h4>${sw('shoe',SHOES)}<h4>Crosse</h4>${sw('stick',STICKS)}`,
   fete:()=>`<h4>Célébration de but</h4>${tiles('celeb',CELEBS.map(c=>c[0]),k=>`<b class="lktxt">${esc(celebName(k))}</b>`,'txt')}
     <h4>Cri de but</h4>${tiles('cele',CELES,c=>`<b class="lktxt">${esc(c)}</b>`,'txt')}
     <h4>🎤 Mon cri enregistré</h4><div class="row"><button class="btn blue" data-act="vrec">● Enregistrer (3 s)</button>${L.voice?'<button class="btn" data-act="vplay">▶ Écouter</button><button class="btn" data-act="vdel">🗑 Effacer</button>':''}</div>`,
   coup:()=>`<h4>⚡ Coup spécial <span class="hint">(après ${SPEC_NEED} actions réussies d’affilée)</span></h4><div class="lkgrid txt">${Object.entries(SPECIALS).filter(([k])=>H.pos==='G'?['titan','acier','aimant'].includes(k):k!=='titan').map(([k,v])=>`<button class="lkt${heroSpec().k===k?' on':''}" data-act="hspec" data-v="${k}"><b class="lktxt">${v.ic} ${esc(v.n)}</b><small>${esc(v.d)}</small></button>`).join('')}</div>
     ${creatorHTML()}${specLadderHTML()}${specTier()>=18?`<h4>⚡ Deuxième coup spécial</h4><div class="lkgrid txt">${Object.entries(SPECIALS).filter(([k])=>k!=='titan'&&k!==heroSpec().k).map(([k,v])=>`<button class="lkt${heroSpec(true).k===k?' on':''}" data-act="hspec2" data-v="${k}"><b class="lktxt">${v.ic} ${esc(v.n)}</b></button>`).join('')}</div>`:''}
     <label class="hint" style="display:block;margin-top:10px">Nom de ton coup : <input id="specname" maxlength="22" value="${esc((S.heroSpec&&S.heroSpec.name)||'')}" placeholder="${esc(heroSpec().n)}" class="ssel"></label>`};
  const TABS=[['corps','🧍','Corps'],['visage','🙂','Visage'],['yeux','👀','Yeux'],['cheveux','💇','Cheveux'],['tenue','🧢','Tenue'],['fete','🎉','Fête'],['coup','⚡','Coup']];
  const m=$('#modal'); m.hidden=false; const keepScroll=m.querySelector('.lkpanel')?m.querySelector('.lkpanel').scrollTop:0, sameTab=m.dataset.ltab===tab;
  m.innerHTML=`<div class="box mid fit lookbox" role="dialog" aria-modal="true" aria-label="Personnaliser">
   <div class="lkhead"><div class="lkprev">${figSVG({...base,look:L})}</div>${STYL()?`<div class="lkprevface">${capPortrait({...base,look:L})}</div>`:''}<div class="lkprevside">${figSVG({...base,look:L,view:'side',pose:STYL()?{ph:2,a:1,m:'c',d:0}:{l:18}})}</div>
     <div class="lkside"><b>${esc(first(H))}</b><div class="seg sm"><button data-act="gstyle" data-v="classic" aria-pressed="${STYLE==='classic'}">🖍️ Classique</button><button data-act="gstyle" data-v="manga" aria-pressed="${STYLE==='manga'}">⚡ Manga</button><button data-act="gstyle" data-v="cartoon" aria-pressed="${STYLE==='cartoon'}">🎨 Cartoon</button></div><button class="btn sm" data-act="lookrand">🎲 Au hasard</button><button class="btn go sm" data-act="closeinfo">OK</button></div></div>
   <div class="lktabs" role="tablist">${TABS.map(([k,ic,n])=>`<button role="tab" aria-selected="${tab===k}" data-act="looktab" data-v="${k}"><span>${ic}</span>${n}</button>`).join('')}</div>
   <div class="lkpanel">${T[tab]()}</div></div>`;
  m.dataset.ltab=tab; if(sameTab){const pn=m.querySelector('.lkpanel');if(pn)pn.scrollTop=keepScroll}
}
function lookRandom(){const H=heroP();if(!H)return;const L=lookOf(H),r=n=>Math.floor(R()*n);Object.assign(L,{ht:pick(['s','m','l']),bd:pick(['thin','n','big']),skin:r(SKINX.length),head:r(4),face:pick(FACES.map(f=>f[0])),freck:R()<.25,blush:R()<.35,mark:R()<.2?pick(['pans','nose']):'',eyeS:r(6),eye:r(EYES.length),brow:pick(['thick','thin']),hair:r(23),hc:r(HAIRX.length),acc:pick(['none','none','band','glasses','wrist']),accC:pick(ACCC),shoe:pick(SHOES),stick:pick(STICKS)});save();render();openLook()}

/* ---------- sauvegarde ---------- */
const b64e=s=>btoa(unescape(encodeURIComponent(s))), b64d=s=>decodeURIComponent(escape(atob(s.replace(/\s/g,''))));
function backupData(){if(S)save();const o={app:'hockey-manager-junior',v:1,date:new Date().toISOString(),slot:SLOT,slots:{}};for(const k of Object.keys(SLOTS)){try{o.slots[k]=localStorage.getItem(SLOTS[k].key)}catch(e){o.slots[k]=null}}return JSON.stringify(o)}
function bkMsg(t){const e=$('#bkmsg');if(e){e.hidden=false;e.textContent=t}}
function openBackup(){
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Sauvegarde" style="text-align:left">
   <h2 style="font-size:24px">💾 Sauvegarde</h2>
   <p class="hint">Garde une copie de tes parties U12 et U10 pour ne rien perdre, ou pour les mettre sur un autre téléphone.</p>
   <div class="row"><button class="btn blue" data-act="bk-dl">⬇️ Télécharger un fichier</button><button class="btn" data-act="bk-copy">📋 Copier le code</button></div>
   <p style="margin:16px 0 6px"><b>Récupérer une sauvegarde</b></p>
   <label class="btn" style="display:inline-block">📂 Ouvrir un fichier<input type="file" id="bkfile" accept=".json,application/json,text/plain" hidden></label>
   <textarea id="bkcode" rows="3" placeholder="…ou colle un code de sauvegarde ici"></textarea>
   <button class="btn" data-act="bk-paste">Charger ce code</button>
   <p id="bkmsg" class="msg" hidden style="margin-top:10px"></p>
   <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn go" data-act="closeinfo">Fermer</button></div></div>`;
}
function restoreBackup(txt){
  let o; try{const t=txt.trim();o=JSON.parse(t.startsWith('{')?t:b64d(t))}catch(e){return bkMsg('Code ou fichier illisible.')}
  if(!o||o.app!=='hockey-manager-junior'||!o.slots) return bkMsg('Ce n’est pas une sauvegarde Hockey Manager Junior.');
  if(!confirm('Remplacer les parties de cet appareil par cette sauvegarde ?')) return;
  for(const k of Object.keys(SLOTS)){try{if(o.slots[k])localStorage.setItem(SLOTS[k].key,o.slots[k]);else localStorage.removeItem(SLOTS[k].key)}catch(e){}}
  SLOT=SLOTS[o.slot]?o.slot:'u12'; try{localStorage.setItem('hmj-slot',SLOT)}catch(e){}
  S=load(); migrate(); ui.tab='club'; closeModal(); render(); toast('💾 Sauvegarde chargée !');
}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='bkfile'&&e.target.files[0]){const r=new FileReader();r.onload=()=>restoreBackup(String(r.result));r.readAsText(e.target.files[0])}});

/* ---------- match amical à 2 : U12 contre U10, chacun son côté de l'écran ---------- */
let D=null; const DMV={els:[],ball:null,raf:0,last:0};
const DSL=FORMS['322'].slots, X=(s,x)=>s===0?x:100-x;
const dById=(T,id)=>T.players.find(p=>p.id===id);
const dSlotOf=(T,id)=>DSL[T.lineup.indexOf(id)];
function duoLineup(T){
  const free=new Set(T.players.map(p=>p.id)),res=Array(DSL.length).fill(null);
  const order=DSL.map((s,i)=>i).sort((a,b)=>'GDMA'.indexOf(DSL[a][0])-'GDMA'.indexOf(DSL[b][0]));
  if(T.hero){const H=dById(T,T.hero);if(H){let j=order.find(i=>DSL[i][0]===H.pos);if(j==null)j=order.find(i=>DSL[i][0]!=='G');res[j]=H.id;free.delete(H.id)}}
  for(const i of order){if(res[i]!=null)continue;const role=DSL[i][0];let best=null,bv=-1;for(const id of free){const p=dById(T,id),v=rating(p,role)*eff(p.pos,role);if(v>bv){bv=v;best=id}}res[i]=best;free.delete(best)}
  return res;
}
function duoTeam(slot,avoid){
  const st=slot===SLOT?S:loadSlot(slot), cat=SLOTS[slot].cat;
  let players,name,color,hero;
  let pc=null;
  if(st&&st.players){players=JSON.parse(JSON.stringify(st.players));name=st.teams[0].name;color=st.teams[0].color;hero=st.hero;pc=st.pc?JSON.parse(JSON.stringify(st.pc)):null}
  else{players=genPlayers('Grez HC',cat);name='Grez HC';color='#1E9E68';const h=players.find(p=>p.name===(cat==='U10'?'Anako':'Ereor'));hero=h?h.id:null}
  if(avoid&&color===avoid) color='#1565C0';
  players.forEach(p=>p.energy=100);
  const T={slot,cat,name,label:`${name} ${cat}`,color,players,hero,pc,sc:0,scorers:[],ok:0,ko:0,mins:{}};
  T.lineup=duoLineup(T);
  T.squad=T.lineup.concat(players.filter(p=>!T.lineup.includes(p.id)).sort((a,b)=>ovr(b)-ovr(a)).slice(0,12-DSL.length).map(p=>p.id));
  return T;
}
function duoPower(T){let att=0,aw=0,def=0,dw=0,mid=0,mn=0,gk=35;
  DSL.forEach(([role],i)=>{const p=dById(T,T.lineup[i]);if(!p)return;const r=rating(p,role)*eff(p.pos,role)*efact(p);if(role==='G'){gk=r;return}
    const wa={A:1,M:.5,D:.15}[role],wd={D:1,M:.5,A:.15}[role];att+=r*wa;aw+=wa;def+=r*wd;dw+=wd;if(role==='M'){mid+=r;mn++}});
  return {att:att/aw,def:def/dw,mid:mn?mid/mn:40,gk}}
function dPick(T,w){const c=DSL.map(([r],i)=>[dById(T,T.lineup[i]),r]).filter(([,r])=>r!=='G'),ws=c.map(([p,r])=>w(p,r));let x=R()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<c.length;i++){x-=ws[i];if(x<=0)return c[i][0]}return c[0][0]}
const dScorer=T=>dPick(T,(p,r)=>p.att*({A:3,M:1.2,D:.35}[r])), dAny=T=>dPick(T,()=>1), dGK=T=>dById(T,T.lineup[0]);
function dPos(s,T,id,bx){const sl=dSlotOf(T,id);if(!sl)return [bx,50];return [X(s,clamp(sl[1]+((s===0?bx:100-bx)-50)*.2,6,94)),sl[2]]}
function dsay(min,txt,cls=''){D.feed.unshift({min,txt,cls});const tk=$('#dticker');if(tk)tk.innerHTML=D.feed.slice(0,3).map(feedItem).join('')}
function duoGoal(s,p,fr,txt){D.T[s].sc++;D.T[s].scorers.push(first(p));fr([X(s,97),50],txt,'goal',2.6,{who:{s,id:p.id},goal:s})}
function duoAttack(s,P,fr){
  const o=1-s,T=D.T[s],O=D.T[o],a=dAny(T),p=dScorer(T),y=rint(25,75),gk=dGK(O);
  fr(dPos(s,T,a.id,X(s,60)),`${first(a)} (${D.solo?T.name:T.cat}) lance l’attaque.`,'',.9,{who:{s,id:a.id}});
  fr(circlePt(s===0?1:-1,y),`${first(p)} entre dans le cercle…`,'',.9,{who:{s,id:p.id}});
  const k=R();
  if(k<.35){fr(null,`Faute dans le cercle : corner court pour ${T.label} !`,'foul',1.2,{pcDuo:s})}
  else if(k<.78){if(R()<.3*clamp(Math.pow(P[s].att/P[o].gk,1.2),.5,1.8)) duoGoal(s,p,fr,`BUT ! ${first(p)} marque pour ${T.label} !`); else fr([X(s,92),rint(38,62)],`Arrêt de ${first(gk)} !`,'',1.2,{who:{s:o,id:gk.id}})}
  else {const d=dAny(O);fr(dPos(o,O,d.id,X(s,75)),`${first(d)} (${O.cat}) récupère la balle.`,'',1,{who:{s:o,id:d.id}})}
}
function duoMinute(){
  D.min++; const T=D.T, P=[duoPower(T[0]),duoPower(T[1])], ctrl=clamp(P[0].mid/(P[0].mid+P[1].mid),.25,.75);
  const F=[],fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:D.min},x));
  let done=false;
  if(D.min!==HALF&&R()<.2){const s=D.nextHero;D.nextHero=D.solo?0:1-s;const Ts=T[s];
    if(Ts.hero&&Ts.lineup.includes(Ts.hero)){const H=dById(Ts,Ts.hero),role=dSlotOf(Ts,H.id)[0],has=R()<(s===0?ctrl:1-ctrl);
      const type=role==='G'?(has?null:'save'):has?(role==='A'?'att':'mid'):'def';
      if(type){fr(type==='save'?[X(s,14),50]:dPos(s,Ts,H.id,has?X(s,role==='A'?72:55):X(s,35)),{att:`${first(H)} arrive au bord du cercle…`,mid:`${first(H)} reçoit la balle au milieu.`,def:`Un attaquant fonce vers ${first(H)} !`,save:`Tir vers ${first(H)} !`}[type],'hero',.9,{who:has?{s,id:H.id}:null,hm:{s,type}});done=true}}}
  if(!done){
    const e0=.14*2*ctrl*Math.pow(P[0].att/P[1].def,2), e1=.14*2*(1-ctrl)*Math.pow(P[1].att/P[0].def,2), r=R();
    if(r<e0) duoAttack(0,P,fr); else if(r<e0+e1) duoAttack(1,P,fr);
    else{const s=R()<ctrl?0:1,Ts=T[s],a=dAny(Ts),b=dAny(Ts),bx=clamp(D.ball[0]+(s===0?1:-1)*rint(-6,12),25,75);
      fr(dPos(s,Ts,a.id,bx),null,'',.55,{who:{s,id:a.id}});fr(dPos(s,Ts,b.id,bx),R()<.25&&a!==b?`Passe de ${first(a)} vers ${first(b)} (${Ts.cat}).`:null,'',.55,{who:{s,id:b.id}})}
  }
  T.forEach(Ts=>Ts.players.forEach(p=>{if(Ts.lineup.includes(p.id)){const role=dSlotOf(Ts,p.id)[0];p.energy=Math.max(0,p.energy-.55*(role==='G'?.3:role==='D'?.85:1.1));Ts.mins[p.id]=(Ts.mins[p.id]||0)+1}else p.energy=Math.min(100,p.energy+.9)}));
  if(D.min===HALF) fr([50,50],`Mi-temps : ${T[0].sc} - ${T[1].sc}.`,'info',1.6);
  if(D.min>=MATCH_MIN){D.done=true;fr([50,50],`Coup de sifflet final : ${T[0].sc} - ${T[1].sc} !`,'info',1,{end:true})}
  return F;
}
/* changements automatiques obligatoires : tout le monde joue autant */
function duoSubs(){let n=0;
  D.T.forEach(T=>{const pm=id=>T.mins[id]||0, bench=()=>T.squad.filter(id=>!T.lineup.includes(id)).map(id=>dById(T,id)).filter(p=>p.pos!=='G');let k=0;
    [1,2,3,4,5,6,7].sort((a,b)=>pm(T.lineup[b])-pm(T.lineup[a])).forEach(i=>{if(k>=2)return;const role=DSL[i][0],p=dById(T,T.lineup[i]);if(p.id===T.hero)return;
      const b=bench().filter(x=>eff(x.pos,role)>=(isU8()?0:.85)&&pm(p.id)-pm(x.id)>=8).sort((x,y)=>pm(x.id)-pm(y.id))[0];
      if(b){T.lineup[i]=b.id;k++;n++;dsay(D.min,`🔄 ${D.solo?T.name:T.cat} : ${first(b)} remplace ${first(p)}.`,'info')}})});
  return n}
function duoTargets(){
  const [bx,by]=D.ball,pos={};let press=null;
  [0,1].forEach(s=>{const has=D.poss===s,ob=s===0?bx:100-bx;
    DSL.forEach(([role,x,y],i)=>{let nx,ny;
      if(role==='G'){nx=clamp(x+(ob<25?2:0),3,9);ny=clamp(50+(by-50)*.3,38,62)}
      else{const lim={D:has?[14,56]:[14,42],M:has?[26,76]:[14,60],A:has?[42,93]:[30,78]}[role];nx=clamp(x+(ob-45)*(has?.5:.38)+(has?7:-4),lim[0],lim[1]);ny=clamp(y+(by-y)*(has?.1:.32),6,94)}
      pos[s+'-'+i]=[X(s,nx),ny]})});
  if(D.who){const i=D.T[D.who.s].lineup.indexOf(D.who.id);if(i>=0)pos[D.who.s+'-'+i]=[bx+(D.who.s===0?-1.8:1.8),by]}
  if(D.poss!=null){const o=1-D.poss;let bd=1e9;for(let i=1;i<DSL.length;i++){const k=o+'-'+i,[x,y]=pos[k],d=Math.hypot(x-bx,y-by);if(d<bd){bd=d;press=k}}
    if(press){const [x,y]=pos[press];pos[press]=[x+(bx-x)*.75,y+(by-y)*.75]}}
  return {pos,press};
}
function duoTokens(){
  L3.roster=null;
  const el=$('#dtoks'); if(!el) return; const old={};DMV.els.forEach(m=>old[m.el.dataset.d]=[m.x,m.y]);let h='';
  D.T.forEach((T,s)=>DSL.forEach(([role,x,y],i)=>{const p=dById(T,T.lineup[i]);
    h+=`<div class="tok${p.id===T.hero?' star':''}${role==='G'?' gk':''}" data-d="${s}-${i}" style="left:${px(X(s,x))}%;top:${py(y)}%;--d:${((s*8+i)*.07).toFixed(2)}s">${figTok({color:T.color,num:p.num,gk:role==='G',seed:p.id+p.name,flip:s===1,look:p.look})}<span class="nm">${p.id===T.hero?'⭐ ':''}${esc(first(p))}</span></div>`}));
  el.innerHTML=h;
  DMV.els=[...el.querySelectorAll('.tok')].map(e=>{const k=e.dataset.d,o=old[k],x=o?o[0]:parseFloat(e.style.left),y=o?o[1]:parseFloat(e.style.top);return {el:e,x,y,tx:x,ty:y,ph:R()*6.3,g:e.classList.contains('gk')}});
  const b=$('#dball'); if(!DMV.ball||DMV.ball.el!==b) DMV.ball={el:b,x:50,y:50,tx:50,ty:50};
  if(!DMV.raf){DMV.last=performance.now();DMV.raf=requestAnimationFrame(duoAnim)}
}
function duoAnim(t){
  const dt=Math.min(.05,Math.max(0,(t-DMV.last)/1000));DMV.last=t;
  if(!D||!DMV.ball||!document.body.contains(DMV.ball.el)){DMV.raf=0;return}
  const sp=1/(SPEEDS[ui.spd][1]*(L3.on&&D.solo?1.3:1)), kB=1-Math.exp(-dt*(L3.on&&D.solo?2.6:4)*sp), amp=D.running?1:.35;
  DMV.els.forEach(m=>{const far=Math.hypot(m.tx-m.x,m.ty-m.y),K=(m.fast?(far>8?40:18):9)*sp*sp,Cd=2*Math.sqrt(K);m.vx=(m.vx||0)+((m.tx-m.x)*K-(m.vx||0)*Cd)*dt;m.vy=(m.vy||0)+((m.ty-m.y)*K-(m.vy||0)*Cd)*dt;{const v=Math.hypot(m.vx,m.vy),mx=(m.fast?(far>8?40:22):12)*sp;if(v>mx){m.vx*=mx/v;m.vy*=mx/v}}m.x+=m.vx*dt;m.y+=m.vy*dt;m.spd=Math.hypot(m.vx,m.vy);
    const mv=m.spd>1.6&&amp>.5; if(mv!==m.mv){m.mv=mv;m.el.classList.toggle('mv',mv)}
    const w=(m.g?.2:.5)*amp;m.el.style.left=(m.x+Math.sin(t/900+m.ph)*.5*w)+'%';m.el.style.top=(m.y+Math.cos(t/1150+m.ph*1.3)*.7*w)+'%'});
  if(D.running||D.rec) snapPush(t,DMV.els,DMV.ball);
  const b=DMV.ball; let bt=[b.tx,b.ty], ck=null;
  if(!D.free&&D.who){const i=D.T[D.who.s].lineup.indexOf(D.who.id);ck=DMV.els.find(m=>m.el.dataset.d===D.who.s+'-'+i);if(ck&&Math.hypot(ck.x-b.tx,ck.y-b.ty)>=7)ck=null;if(ck){const d=D.who.s===0?1:-1;bt=[ck.x+d*1.5,ck.y+1.2]}}
  const kk=ck&&b.carrier===ck?1-Math.exp(-dt*16):kB; b.carrier=ck; b.x+=(bt[0]-b.x)*kk;b.y+=(bt[1]-b.y)*kk;b.el.style.left=b.x+'%';b.el.style.top=b.y+'%';
  if(L3.on){const dp=$('#dpitch');if(dp&&dp.parentElement)live3D(dp.parentElement,t,DMV.els,b,L3.roster||(L3.roster=rosterDuo()),D)}
  DMV.raf=requestAnimationFrame(duoAnim);
}
function duoView(){
  if(!$('#dscore')) return; $('#dscore').textContent=`${D.dsc[0]} - ${D.dsc[1]}`; const m=D.shownMin||0;
  $('#dclock').textContent=m>=MATCH_MIN?'Fin':`${m}’ · ${m<HALF?'1re':'2e'} MT`;
  const T=duoTargets();
  DMV.els.forEach(mv=>{const k=mv.el.dataset.d,[s,i]=k.split('-').map(Number),p=dById(D.T[s],D.T[s].lineup[i]),[nx,ny]=T.pos[k];
    mv.tx=px(nx);mv.ty=py(ny);const c=!!(D.who&&D.who.s===s&&D.who.id===p.id);mv.fast=c||T.press===k;mv.el.classList.toggle('sel',c);
    mv.el.style.setProperty('--ring',p.energy<45?'var(--hot)':p.energy<70?'var(--ball)':'#fff')});
  if(DMV.ball){DMV.ball.tx=px(D.ball[0]);DMV.ball.ty=py(D.ball[1])}
  const dp=$('#dpitch'); if(dp) dp.classList.toggle('run',!!D.running);
  SND.crowd(!D.done,D.running?(D.ball[0]>75||D.ball[0]<25?1:.35):.15);
}
function duoApply(f){
  if(f.goal!=null&&D){const g=f.goal;refuseOutside(D,f,g===0?1:-1,()=>{D.T[g].sc--;D.T[g].scorers.pop()})}
  if(f.b&&f.goal==null&&D)D.prevB=f.b;
  if(f.t&&/[Aa]rrêt|arrête|plongeon|repouss|détourne/.test(f.t)&&f.who){const T=D.T[f.who.s];if(T.lineup[0]===f.who.id)L3.dive={key:'d'+f.who.s+'-0',t:performance.now(),dir:R()<.5?-1:1}}
  if(f.b) D.free=!!(f.goal!=null||/BUT|[Aa]rrêt|arrête|poteau|à côté|au-dessus|dégage|repouss|bloque|[Ff]rappe|stroke|[Cc]orner court|Long corner|sortie|intercept/.test(f.t||''));
  if(f.b){const w=f.who;evPush({b:[...f.b],who:w?'d'+w.s+'-'+D.T[w.s].lineup.indexOf(w.id):null,goal:f.goal!=null?f.goal:null,txt:f.t||''})}
  if(f.b&&f.who){const i=D.T[f.who.s].lineup.indexOf(f.who.id);if(i>=0)tokAct(document.querySelector(`#dtoks [data-d="${f.who.s}-${i}"]`),f.t)}
  if(f.b){D.ball=f.b;D.who=f.who||null} else if(f.who) D.who=f.who;
  if(f.who) D.poss=f.who.s;
  if(f.goal!=null){D.dsc[f.goal]++;const T=D.T[f.goal],p=f.who&&dById(T,f.who.id),cry=p&&p.id===T.hero&&p.look&&p.look.cele||'BUT !',nm=`${p?first(p):''} · ${T.cat}`;
    if(f.t&&/corner court/.test(f.t)) celebrate(cry,nm); else D.pendingReplay={dir:f.goal===0?1:-1,cry,nm,title:f.t||'',key:p?'d'+f.goal+'-'+T.lineup.indexOf(p.id):null}}
  if(f.goal!=null){const T=D.T[f.goal],p=f.who&&dById(T,f.who.id);SND.goal();if(p&&p.look&&p.look.voice)setTimeout(()=>SND.playVoice(p.look.voice),250);else SND.say(`But ${p?'de '+first(p)+' ':''}pour les ${D.solo?T.name:T.cat} !`,true)} else sndFrame(f);
  if(f.t) dsay(f.min,f.t,f.c);
  D.shownMin=f.min; duoView();
}
function duoLoop(){
  if(!D||!D.running) return;
  if(!D.q.length){
    if(D.done) return;
    if(D.min>0&&D.min%5===0&&D.subDone!==D.min){D.subDone=D.min;if(duoSubs()){duoTokens();duoView();D.timer=setTimeout(duoLoop,BASE_MS*1.4*SPEEDS[ui.spd][1]);return}}
    D.q=duoMinute();
  }
  const f=D.q.shift(); duoApply(f);
  if(D.pendingReplay){const r=D.pendingReplay,DD=D;D.pendingReplay=null;D.running=false;D.rec=true;duoView();
    setTimeout(()=>{if(D)D.rec=false;playReplay({dir:r.dir,roster:rosterDuo(),title:r.title,scorerKey:r.key,gkKey:'d'+(r.dir>0?1:0)+'-0'},()=>{celebrate(r.cry,r.nm);if(r.key){const R=rosterDuo()[r.key];tokCele(document.querySelector(`#dtoks [data-d="${r.key.slice(1)}"]`),R&&R.celeb)}snapReset();if(D===DD&&!D.done&&!D.hm&&!PD){D.running=true;D.timer=setTimeout(duoLoop,900)}})},950);return}
  if(f.end){D.running=false;setTimeout(duoEnd,1500);return}
  if(f.hm){D.running=false;duoView();setTimeout(()=>duoAction(f.hm),350);return}
  if(f.pcDuo!=null){D.running=false;duoView();setTimeout(()=>openDuoPC(f.pcDuo),500);return}
  D.timer=setTimeout(duoLoop,BASE_MS*f.d*SPEEDS[ui.spd][1]*(L3.on&&D.solo?1.3:1));
}
function openDuoIntro(){
  const a=duoTeam('u12'), b=duoTeam('u10',a.color), ha=a.hero&&dById(a,a.hero), hb=b.hero&&dById(b,b.hero);
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Amical à 2" style="text-align:left">
   <h2 style="font-size:24px">🤝 Amical à 2</h2>
   <p style="margin:6px 0"><b>${esc(a.label)}</b> contre <b>${esc(b.label)}</b></p>
   <div class="duoin"><div style="border-color:${b.color}">📱 <b>Joueur 2 · en haut</b><br>${esc(b.label)}${hb?` · tu joues ⭐ ${esc(first(hb))}`:''}</div>
   <div style="border-color:${a.color}">📱 <b>Joueur 1 · en bas</b><br>${esc(a.label)}${ha?` · tu joues ⭐ ${esc(first(ha))}`:''}</div></div>
   <p class="hint">Posez le téléphone à plat entre vous. Chacun défend le but de son côté. Quand ton joueur ⭐ a une action, elle s’affiche de ton côté de l’écran. Les changements sont automatiques : tout le monde joue autant !</p>
   <div class="row" style="justify-content:flex-end"><button class="btn" data-act="closeinfo">Annuler</button><button class="btn go" data-act="dstart">C’est parti !</button></div></div>`;
}
function startDuo(){
  const a=duoTeam('u12'), b=duoTeam('u10',a.color);
  D={T:[a,b],min:0,q:[],feed:[],ball:[50,50],poss:0,who:null,dsc:[0,0],running:true,done:false,shownMin:0,nextHero:0};
  closeModal(); ui.tab='duo'; snapReset(); render();
  dsay(0,`Coup d’envoi ! ${a.label} contre ${b.label}. Bon match !`,'info');
  SND.whistle(1);SND.say(`Coup d'envoi ! Les ${a.cat} contre les ${b.cat}.`,true);SND.crowd(true,.4);
  D.timer=setTimeout(duoLoop,BASE_MS);
}
function renderDuo(){
  const [a,b]=D.T, ha=a.hero&&dById(a,a.hero), hb=b.hero&&dById(b,b.hero);
  $('#app').innerHTML=`<div class="mview dview"><div class="mmain">
   <div class="board"><div class="tm">${crestHTML(a)}<span class="tn">${esc(a.cat)}</span></div><div class="sc" id="dscore">0 - 0</div><div class="tm"><span class="tn">${esc(b.cat)}</span>${crestHTML(b)}</div><div class="clk" id="dclock">0’</div>${D.solo?`${ui.match?'<button class="sndb" data-act="shout" aria-label="Crier">📣</button>':''}${S.combi&&S.combi.length&&ui.match?'<button class="sndb" data-act="combi" aria-label="Combinaison">📋</button>':''}<button class="sndb" data-act="cam3" ${L3.on?'':'hidden'} aria-label="Changer de caméra">${CAMS[L3.mode][0]}</button>`:''}<button class="sndb" data-act="v3" aria-label="Vue 3D ou 2D">${L3.on?'2D':'3D'}</button>${sndBtnHTML()}</div>
   ${D.solo?`<div class="herohud duohud"><span style="color:${a.color}">${esc(a.label)}${ha?' · ⭐ '+esc(first(ha)):''}</span><span style="color:${b.color}">${esc(b.label)}</span></div>`:''}${D.solo?'':`<div class="herohud duohud"><span style="color:${a.color}">▼ J1 ${esc(a.cat)}${ha?' · ⭐ '+esc(first(ha)):''}</span><span style="color:${b.color}">▲ J2 ${esc(b.cat)}${hb?' · ⭐ '+esc(first(hb)):''}</span></div>`}
   <div class="cwrap"><div class="pitch rot" id="dpitch">${pitchSVG()}<div id="dtoks"></div><div class="ball" id="dball" style="left:50%;top:50%"></div></div></div>
   <ol class="feed ticker" id="dticker">${D.feed.slice(0,3).map(feedItem).join('')}</ol>
   <div class="mctl" style="grid-template-columns:repeat(3,1fr)"><button class="btn blue" data-act="dpause" id="dpause">⏸ Pause</button><button class="btn" data-act="dspeed" id="dspeed">${SPEEDS[ui.spd][0]}</button><button class="btn" data-act="dquit">✖ Quitter</button></div>
  </div></div>`;
  DMV.els=[]; duoTokens(); duoView(); l3Set(L3.on);
}
/* actions du joueur ⭐ de chaque côté */
function duoReserve(s){const el=$('#dsheet .sheetin');document.body.classList.add('sheeton');const h=el?el.offsetHeight:0;document.body.style.setProperty('--sheetH',h+'px');const v=$('.dview');if(v)v.style.marginTop=s===1?h+'px':'0'}
function duoCloseSheet(){const e=$('#dsheet');if(e)e.remove();document.body.classList.remove('sheeton');document.body.style.setProperty('--sheetH','0px');const v=$('.dview');if(v)v.style.marginTop='0';if(D)D.hm=null}
function duoAction(hm){
  if(!D) return; const s=hm.s,T=D.T[s],H=dById(T,T.hero);
  D.hm={s,type:hm.type,phase:'choose',inside:hm.type!=='att'||inCircle2D(D.ball[0],D.ball[1],s===0?1:-1)};
  const sit={att:'Tu es au bord du cercle. Que fais-tu ?',mid:'Tu as la balle au milieu. Que fais-tu ?',def:'Un attaquant fonce vers toi. Que fais-tu ?',save:'Tir adverse ! Que fais-tu ?'}[hm.type];
  const sit2=hm.type==='att'&&!D.hm.inside?'Tu es devant le cercle (dehors !) : un tir d’ici ne compte que s’il est dévié. Que fais-tu ?':sit;
  const el=document.createElement('div');el.className='sheet'+(s===1?' flipup':'');el.id='dsheet';
  el.innerHTML=`<div class="sheetin" style="border-color:${T.color}"><div class="row" style="justify-content:space-between"><b class="who">⭐ ${esc(first(H))} · Joueur ${s+1} (${esc(T.cat)})</b><span class="hint" style="margin:0">⚡ ${Math.round(H.energy)}%</span></div>
    <p class="sit">${sit2}</p><div class="choices">${HERO_CH[hm.type].map(([k,l,st])=>`<button class="btn" data-dh="${k}" data-s="${st}">${l}<small>${STATN[st]} ${H[st]}</small></button>`).join('')}</div></div>`;
  document.body.appendChild(el); SND.ding(); duoReserve(s);
}
function duoChoose(ch,stat){
  const hm=D&&D.hm; if(!hm||hm.phase!=='choose') return; const T=D.T[hm.s],H=dById(T,T.hero);
  const risky={tir:.9,dribble:.95,passe:1.05,course:1,tacle:.9,couper:1,suivre:1.05,plonge:1,sortir:.9}[ch]||1;
  const zw=clamp((18+(H[stat]-50)*.55)*risky*(.75+.25*H.energy/100),9,34);
  Object.assign(hm,{phase:'time',ch,zw,zx:rint(8,92-Math.round(zw)),cur:0,dir:1,sp:95+rint(0,20),last:performance.now()});
  $('#dsheet .sheetin').innerHTML=`<p class="sit">Appuie quand le curseur est dans la zone verte !</p><div class="tbar"><div class="tzone" style="left:${hm.zx}%;width:${zw}%"></div><div class="tcur" id="dcur"></div></div><button class="btn go bigbtn" data-dh="stop">${esc(HERO_CH[hm.type].find(c=>c[0]===ch)[1])} !</button>`;
  duoReserve(hm.s); requestAnimationFrame(duoTick);
}
function duoTick(t){const hm=D&&D.hm;if(!hm||hm.phase!=='time')return;const dt=Math.min(.05,(t-hm.last)/1000);hm.last=t;hm.cur+=hm.dir*hm.sp*dt;if(hm.cur>100||hm.cur<0){hm.dir*=-1;hm.cur=clamp(hm.cur,0,100)}const c=$('#dcur');if(c)c.style.left=hm.cur+'%';requestAnimationFrame(duoTick)}
function duoStop(){
  const hm=D&&D.hm; if(!hm||hm.phase!=='time') return; hm.phase='done';
  const ok=hm.cur>=hm.zx&&hm.cur<=hm.zx+hm.zw, q=ok?1-Math.abs(hm.cur-(hm.zx+hm.zw/2))/(hm.zw/2):0;
  if(navigator.vibrate) navigator.vibrate(ok?40:[60,40,60]); ok?SND.ok():SND.ko();
  $('#dsheet .sheetin').innerHTML=`<p class="res ${ok?'ok':''}">${ok?(q>.7?'Parfait !':'Réussi !'):'Raté…'}</p>`;
  const F=duoResolve(hm,ok,q);
  const go=()=>{duoCloseSheet();if(!D)return;D.q=F.concat(D.q);D.running=true;duoLoop()};
  if(STYL()&&ok&&hm.ch==='tir'&&D.solo&&hm.inside){const T=D.T[hm.s],H=dById(T,T.hero),gl=F.some(f=>f.goal!=null);setTimeout(()=>{duoCloseSheet();cutIn({color:T.color,num:H.num,gk:false,seed:H.id+H.name,look:H.look,nm:first(H).toUpperCase()},gl,'C’est maintenant !',go)},500)}
  else setTimeout(go,900);
}
function duoResolve(hm,ok,q){
  const s=hm.s,o=1-s,T=D.T[s],O=D.T[o],H=dById(T,T.hero),h=first(H),gk=dGK(O),F=[],fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:D.min},x));
  if(ok)T.ok++;else T.ko++;
  switch(hm.ch){
    case 'tir': if(!hm.inside){if(ok&&R()<.35){const b=dScorer(T);duoGoal(s,b,fr,`${h} frappe de loin, ${first(b)} dévie dans le cercle : BUT !`);F[F.length-1].valid=true}else fr([X(s,99),46],ok?`Belle frappe de ${h}… mais hors du cercle : but refusé !`:`${h} tire de loin… à côté.`,ok?'foul':'',1.6);break}
      if(ok&&R()<.42+.4*q) duoGoal(s,H,fr,`BUT ! ${h} marque pour ${T.label} !`); else fr([X(s,92),42],ok?`${h} frappe fort… arrêt de ${first(gk)} !`:`${h} tire à côté.`,'',1.3,{who:{s:o,id:gk.id}}); break;
    case 'dribble': case 'course':
      if(!ok){const d=dAny(O);fr(dPos(o,O,d.id,X(s,60)),`${h} perd la balle, ${first(d)} récupère.`,'',1.2,{who:{s:o,id:d.id}});break}
      fr([X(s,80),rint(35,65)],hm.ch==='dribble'?`${h} efface son adversaire !`:`${h} accélère !`,'',1,{who:{s,id:H.id}});
      if(R()<.35){fr(null,`Faute sur ${h} dans le cercle : corner court !`,'foul',1.2,{pcDuo:s})}
      else fr([X(s,84),50],`${h} est face au but !`,'hero',.8,{who:{s,id:H.id},hm:{s,type:'att'}});
      break;
    case 'passe':
      if(!ok){const d=dAny(O);fr(dPos(o,O,d.id,X(s,55)),`La passe de ${h} est interceptée.`,'',1.2,{who:{s:o,id:d.id}});break}
      {let b=dScorer(T);if(b.id===H.id)b=dAny(T);fr([X(s,84),rint(35,65)],`Superbe passe de ${h} vers ${first(b)} !`,'',1.1,{who:{s,id:b.id}});
       if(R()<.4+.3*q) duoGoal(s,b,fr,`BUT de ${first(b)} ! Passe décisive de ${h} !`); else fr([X(s,92),44],`${first(b)} tire, arrêt de ${first(gk)}.`,'',1.3,{who:{s:o,id:gk.id}})}
      break;
    case 'tacle': case 'couper': case 'suivre':
      if(ok){fr(dPos(s,T,H.id,X(s,40)),`${h} récupère la balle !`,'',1.3,{who:{s,id:H.id}});if(R()<.3)fr(dPos(s,T,H.id,X(s,55)),`${h} relance l’attaque !`,'hero',.8,{who:{s,id:H.id},hm:{s,type:'mid'}})}
      else{const a=dScorer(O),g2=dGK(T);fr([X(o,84),rint(35,65)],`${first(a)} passe ${h} et entre dans le cercle…`,'',1,{who:{s:o,id:a.id}});
        if(R()<.35) duoGoal(o,a,fr,`BUT de ${first(a)} pour ${O.label}.`); else fr([X(s,8),45],`Arrêt de ${first(g2)} !`,'',1.2,{who:{s,id:g2.id}})}
      break;
    default:
      if(ok) fr([X(s,7),rint(40,60)],`Arrêt de ${h} !`,'',1.4,{who:{s,id:H.id}}); else {const a=dScorer(O);duoGoal(o,a,fr,`But de ${first(a)} pour ${O.label}.`)}
  }
  return F;
}
function duoEnd(){
  if(!D) return;
  if(D.nat){natEnd();return} SND.crowd(false); const [A,B]=D.T,a=A.sc,b=B.sc,w=a>b?0:b>a?1:-1, ha=A.hero&&dById(A,A.hero), hb=B.hero&&dById(B,B.hero);
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Résultat">
   <h2 style="font-size:28px">${w<0?'🤝 Match nul !':`🏆 Joueur ${w+1} gagne !`}</h2>
   <div class="bigscore">${a} - ${b}</div><p style="margin:0">${esc(A.label)} contre ${esc(B.label)}</p>
   <p class="hint">Buts ${esc(A.cat)} : ${esc(A.scorers.join(', ')||'—')}<br>Buts ${esc(B.cat)} : ${esc(B.scorers.join(', ')||'—')}</p>
   <p class="hint">${ha?`⭐ ${esc(first(ha))} : ${A.ok} action(s) réussie(s)`:''}${ha&&hb?' · ':''}${hb?`⭐ ${esc(first(hb))} : ${B.ok} action(s) réussie(s)`:''}</p>
   <div class="row" style="justify-content:center"><button class="btn go" data-act="dstart">Rejouer</button><button class="btn" data-act="dexit">Retour au club</button></div></div>`;
  if(w>=0) celebrate(`JOUEUR ${w+1} !`,D.T[w].label);
  SND.say(w<0?`Match nul, ${a} partout !`:`Victoire du joueur ${w+1} ! ${a} à ${b}.`,true); if(w>=0)SND.fanfare();
  if(S){unlock('duel');save()}
}
function duoExit(){SND.crowd(false);if(D)clearTimeout(D.timer);{const e=$('#dpc');if(e)e.remove();PD=null}duoCloseSheet();D=null;closeModal();ui.tab='club';render();window.scrollTo(0,0)}
document.addEventListener('pointerdown',e=>{
  if(!D||!D.hm) return;
  const b=e.target.closest('[data-dh]'); if(b){e.preventDefault();b.dataset.dh==='stop'?duoStop():duoChoose(b.dataset.dh,b.dataset.s);return}
  if(D.hm.phase==='time'&&e.target.closest('#dsheet')){e.preventDefault();duoStop()}
});

/* ---------- corners courts interactifs de l'amical : chacun joue de son côté ---------- */
let PD=null;
const DP0=[362,62], DSP=[182,300], DGL=[146,254], DDF=[322,96];
function dOn(T){return T.lineup.slice(1).map(id=>dById(T,id))}
function dSpecs(T){
  const on=dOn(T), used=new Set(), pc=T.pc||{};
  const get=(id,fn)=>{let p=on.find(x=>x.id===id&&!used.has(x.id));if(!p)p=on.filter(x=>!used.has(x.id)).sort((a,b)=>fn(b)-fn(a))[0];used.add(p.id);return p};
  return {shoot:get(pc.shoot,p=>p.att),stop:get(pc.stop,p=>p.tech),push:get(pc.push,p=>p.vit+p.tech)};
}
function dDefs(T){
  const on=dOn(T), n=4, pc=T.pc||{};
  const d=(pc.def||[]).map(id=>on.find(x=>x.id===id)).filter(Boolean).slice(0,n);
  on.filter(x=>!d.includes(x)).sort((a,b)=>b.def-a.def).forEach(x=>{if(d.length<n)d.push(x)});
  return d;
}
function openDuoPC(s){
  const o=1-s, A=D.T[s], O=D.T[o], sp=dSpecs(A), defs=dDefs(O), gk=dGK(O);
  const solo=!!D.solo;
  PD={solo,noRot:solo,s,o,A,O,sp,defs,gk,phase:'ready',ready:[false,false],t:0,last:performance.now(),ball:[...DP0],rush:[156,58],rushFrom:[156,58],gkx:200,aim:.5,aimDir:1,dz:null,msg:['',''],out:null};
  const el=document.createElement('div');el.className='dpc';el.id='dpc';
  el.innerHTML=`<div class="dpp flipup" id="dpp1" ${solo?'hidden':''}></div><div class="dpcc"><canvas id="dpcv" width="400" height="440" style="${o===0&&!solo?'transform:rotate(180deg)':''}"></canvas></div><div class="dpp" id="dpp0"></div>`;
  document.body.appendChild(el); if(solo)PD.ready[1]=true; pdPanels(); requestAnimationFrame(pdLoop);
}
function pdPanel(k){
  const P=PD, att=k===P.s, T=att?P.A:P.O, ph=P.phase, big=(l,a,dis)=>`<button class="btn go bigbtn" data-pd="${k}:${a}"${dis?' disabled':''}>${l}</button>`;
  let h=`<div class="dph" style="border-color:${T.color}"><b>${att?'🎯 Attaque':'🛡️ Défense'} · Joueur ${k+1} (${esc(T.cat)})</b>`;
  if(ph==='ready') h+= att?`<p>Corner court pour toi ! Pousseur ${esc(first(P.sp.push))}, stoppeur ${esc(first(P.sp.stop))}, tireur ${esc(first(P.sp.shoot))}.</p>${big(P.ready[k]?'✔ Prêt !':'Prêt ✋','ready',P.ready[k])}`
    :`<p>Corner court contre toi ! ${P.defs.length} défenseurs + ${esc(first(P.gk))} au but. 1er sortant : ${esc(first(P.defs[0]))}.</p>${big(P.ready[k]?'✔ Prêt !':'Prêt ✋','ready',P.ready[k])}`;
  else if(ph==='wait'||ph==='travel'){
    if(att) h+= ph==='wait'?`<p>Pousse la balle quand tu veux !</p>${big('POUSSER !','push')}`:`<p>Arrête la balle quand elle est dans le <b class="g">cercle vert</b> !</p>${big('STOP !','stop')}`;
    else h+= `<p>${P.msg[k]||'Sors dès que la balle part… pas avant !'}</p>${big(P.tapped?'✔ Parti !':'SORTIR !','out',P.tapped)}`;
  }
  else if(ph==='aim'){
    if(att) h+=`<p>Tire quand la flèche est loin du centre du but, avant le défenseur !</p>${big('TIRER !','shoot')}`;
    else h+=`<p>🧤 Plonge ! Choisis ton côté :</p><div class="zones">${['◀ Gauche','Milieu','Droite ▶'].map((l,z)=>`<button class="btn${P.dz===(P.noRot?z:2-z)?' on':''}" data-pd="${k}:z${z}">${l}</button>`).join('')}</div>`;
  }
  else if(ph==='end') h+=`<p class="res ${P.out&&(P.out.good===att)?'ok':''}">${esc(P.out?P.out.big:'')}</p><p>${esc(P.out?P.out.txt:'')}</p>`;
  return h+'</div>';
}
function pdPanels(){[0,1].forEach(k=>{const e=$('#dpp'+k);if(e)e.innerHTML=pdPanel(k)})}
function pdSet(ph){PD.phase=ph;PD.t=0;pdPanels()}
function pdInput(k,a){
  const P=PD; if(!P) return; const att=k===P.s;
  if(a==='ready'&&P.phase==='ready'){P.ready[k]=true;if(P.ready[0]&&P.ready[1]){P.pushed=false;pdSet('wait')}else pdPanels();return}
  if(!att&&a==='out'&&(P.phase==='wait'||P.phase==='travel')&&!P.tapped){
    P.tapped=true;
    if(!P.pushed){P.early=true;P.msg[k]=`Trop tôt ! ${first(P.defs[0])} doit repartir au milieu.`;if(navigator.vibrate)navigator.vibrate([60,40,60])}
    else{P.q=clamp(1-(P.tp-.15)/.55,0,1);P.msg[k]=P.q>.7?`Super sortie de ${first(P.defs[0])} !`:`${first(P.defs[0])} sort.`}
    pdPanels();return}
  if(att&&a==='push'&&P.phase==='wait'){pdPush();return}
  if(att&&a==='stop'&&P.phase==='travel'){
    const d=Math.hypot(P.ball[0]-DSP[0],P.ball[1]-DSP[1]);
    if(d>P.win) return pdEnd(false,P.t<P.T?'Trop tôt !':'Trop tard !',`Le stop de ${first(P.sp.stop)} est raté.`);
    P.stopQ=1-d/P.win;P.ball=[...DSP];SND.toc(.9);
    P.rushT=P.early?99:clamp(2.7+P.stopQ*.5-(P.tapped?P.q:0)*1.3,1.1,3.3);P.rushFrom=[...P.rush];pdSet('aim');return}
  if(att&&a==='shoot'&&P.phase==='aim'){pdShoot();return}
  if(!att&&a[0]==='z'&&P.phase==='aim'){P.dz=P.noRot?+a[1]:2-(+a[1]);pdPanels();return}
}
function pdPush(){SND.toc(.8);const P=PD,p=P.sp.push;P.pushed=true;P.tp=0;P.T=clamp(1.55-((p.vit+p.tech)/2-50)*.012,1.15,1.8);P.win=clamp(34+(P.sp.stop.tech-50)*.5,26,46);pdSet('travel')}
function pdShoot(){
  SND.hit();
  const P=PD, sh=P.sp.shoot, tx=DGL[0]+8+(DGL[1]-DGL[0]-16)*P.aim, z=P.aim<1/3?0:P.aim<2/3?1:2;
  P.ball=[tx,40]; P.gkx=DGL[0]+(DGL[1]-DGL[0])*((P.dz??1)+.5)/3;
  const saved=P.dz===z?R()<.8:(P.dz==null&&z===1?R()<.55:false);
  const goal=!saved&&R()<clamp(.5+(sh.att-55)*.01,.35,.72)*1;
  if(goal) pdEnd(true,'BUT !',`${first(sh)} marque sur corner court pour ${P.A.label} !`,sh);
  else pdEnd(false,saved?'Arrêt !':'À côté !',saved?`${first(P.gk)} plonge du bon côté et arrête !`:`La frappe de ${first(sh)} frôle le poteau.`);
}
function pdEnd(goal,big,txt,scorer){
  const P=PD; P.out={good:goal,big,txt}; pdSet('end');
  if(navigator.vibrate) navigator.vibrate(goal?[40,30,80]:[80,40,80]); goal?SND.goal():SND.ooh(); if(goal)SND.say('But sur corner court !',true);
  const F=[],fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:D.min},x));
  if(goal) duoGoal(P.s,scorer,fr,`BUT ! ${txt}`); else fr([X(P.s,90),45],txt,'',1.3,{who:{s:P.o,id:P.gk.id}});
  setTimeout(()=>{const e=$('#dpc');if(e)e.remove();PD=null;if(!D)return;D.q=F.concat(D.q);D.running=true;duoLoop()},2300);
}
const lerp2=(a,b,p)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p];
function pdLoop(t){
  const P=PD; if(!P||!$('#dpcv')) return;
  const dt=Math.min(.05,(t-P.last)/1000);P.last=t;P.t+=dt;
  if(P.solo){ /* l'ordinateur joue le côté 2 */
    if(P.s===1){
      if(P.phase==='wait'&&P.t>(P.cpuPush||(P.cpuPush=.8+R()*1.8))) pdPush();
      else if(P.phase==='travel'&&!P.cpuStop&&Math.hypot(P.ball[0]-DSP[0],P.ball[1]-DSP[1])<P.win*.5){P.cpuStop=true;if(R()<.85)pdInput(1,'stop')}
      else if(P.phase==='aim'&&P.t>(P.cpuShot||(P.cpuShot=.5+R()*1.4))) pdInput(1,'shoot');
    } else {
      if((P.phase==='wait'||P.phase==='travel')&&!P.tapped){if(P.phase==='wait'&&R()<.002)pdInput(1,'out');else if(P.pushed&&P.tp>(P.cpuOut||(P.cpuOut=.2+R()*.45)))pdInput(1,'out')}
      if(P.phase==='aim'&&P.dz==null&&P.t>.3){P.dz=rint(0,2)}
    }
  }
  if(P.phase==='wait'&&P.t>6) pdPush();
  if(P.pushed&&P.phase!=='end'){P.tp+=dt;
    if(P.early) P.rush=lerp2([156,58],[40,430],Math.min(P.tp/1.4,1));
    else if(P.tapped) P.rush=lerp2([156,58],[DSP[0]-6,DSP[1]-26],Math.min(P.tp*(.45+.4*(P.q||0))/1.6,.55));}
  if(P.phase==='travel'){const p=Math.min(P.t/P.T,1.35);P.ball=lerp2(DP0,DSP,p);if(p>=1.3)pdEnd(false,'Trop tard !',`La balle a dépassé ${first(P.sp.stop)}.`)}
  if(P.phase==='aim'){P.aim+=P.aimDir*dt/.7;if(P.aim>1||P.aim<0){P.aimDir*=-1;P.aim=clamp(P.aim,0,1)}
    if(!P.early){const p=Math.min(P.t/P.rushT,1);P.rush=lerp2(P.rushFrom,[DSP[0]-4,DSP[1]-24],p);if(p>=1)pdEnd(false,'Bloqué !',`${first(P.defs[0])} arrive à temps et bloque le tir !`)}}
  pdDraw(t); requestAnimationFrame(pdLoop);
}
function pdDraw(t){
  const P=PD, c=$('#dpcv').getContext('2d'), cs=getComputedStyle(document.documentElement);
  const turf=cs.getPropertyValue('--turf').trim()||'#1D5FAA', turf2=cs.getPropertyValue('--turf2').trim()||'#18528F';
  c.clearRect(0,0,400,440);c.fillStyle=turf;c.fillRect(0,0,400,440);c.fillStyle=turf2;for(let i=0;i<4;i++)c.fillRect(i*110,0,55,440);
  c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(0,62);c.lineTo(400,62);c.stroke();
  c.beginPath();c.arc(200,62,238,0,Math.PI);c.stroke();
  c.setLineDash([10,10]);c.lineWidth=2;c.beginPath();c.arc(200,62,282,.2,Math.PI-.2);c.stroke();c.setLineDash([]);
  c.fillStyle='rgba(255,255,255,.18)';c.fillRect(DGL[0],14,DGL[1]-DGL[0],48);
  c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1;for(let x=DGL[0];x<=DGL[1];x+=9){c.beginPath();c.moveTo(x,14);c.lineTo(x,62);c.stroke()}for(let y=14;y<=62;y+=8){c.beginPath();c.moveTo(DGL[0],y);c.lineTo(DGL[1],y);c.stroke()}
  c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(DGL[0],62);c.lineTo(DGL[0],14);c.lineTo(DGL[1],14);c.lineTo(DGL[1],62);c.stroke();
  const W=40, fig=(T,p,x,y,flip,gk,lab)=>{drawFig(c,{color:T.color,num:p.num,gk:!!gk,seed:p.id+p.name,flip:!!flip,look:p.look},x,y,W+(gk?4:0),p.id===T.hero?'#FFC928':null);if(lab)drawLabel(c,(p.id===T.hero?'⭐ ':'')+first(p),x,y,p.id===T.hero)};
  if(P.phase==='travel'){const on=Math.hypot(P.ball[0]-DSP[0],P.ball[1]-DSP[1])<=P.win;c.beginPath();c.arc(DSP[0],DSP[1],P.win,0,7);c.lineWidth=5;c.strokeStyle=on?'#22C27A':'rgba(255,255,255,.8)';c.stroke();if(on){c.fillStyle='rgba(34,194,122,.25)';c.fill()}}
  // défenseurs
  const started=P.pushed, posts=[[210,150],[DGL[0]+8,72],[DGL[1]-8,72]];
  P.defs.forEach((p,i)=>{const home=[[156,58],[176,58],[224,58],[244,58]][i];const [x,y]=i===0?P.rush:started?posts[i-1]:home;fig(P.O,p,x,y,false,false,i===0);
    if(i===0&&!P.pushed){c.beginPath();c.ellipse(x,y-2,24,8,0,0,7);c.lineWidth=4;c.strokeStyle='#FFC928';c.stroke()}});
  fig(P.O,P.gk,P.gkx,P.pushed?78:62,false,true,true);
  // attaquants
  const {push,stop,shoot}=P.sp;
  fig(P.A,push,DP0[0]+4,DP0[1]+8,true,false,true); fig(P.A,stop,DSP[0]-20,DSP[1]+18,false,false,true);
  if(shoot!==stop) fig(P.A,shoot,DSP[0]+26,DSP[1]+34,false,false,true);
  if(P.phase==='aim'){const tx=DGL[0]+8+(DGL[1]-DGL[0]-16)*P.aim;c.strokeStyle='#FFC928';c.lineWidth=4;c.setLineDash([12,8]);c.beginPath();c.moveTo(DSP[0]+8,DSP[1]-6);c.lineTo(tx,44);c.stroke();c.setLineDash([]);
    c.fillStyle='#FFC928';c.beginPath();c.moveTo(tx,30);c.lineTo(tx-11,48);c.lineTo(tx+11,48);c.fill();
    if(!P.early){const left=1-Math.min(P.t/P.rushT,1);c.fillStyle='rgba(8,24,48,.6)';c.fillRect(20,410,360,22);c.fillStyle=left>.35?'#FFC928':'#F0456F';c.fillRect(22,412,356*left,18)}}
  c.beginPath();c.arc(P.ball[0],P.ball[1],7,0,7);c.fillStyle='#FFE14D';c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();
  if(P.pushed&&P.tp<.45&&P.phase==='travel'){c.fillStyle='#FFC928';c.font='800 28px "Baloo 2",sans-serif';c.textAlign='center';c.fillText('POUSSÉE !',200,210)}
  if(P.phase==='end'){c.fillStyle='rgba(8,24,48,.7)';c.fillRect(0,180,400,80);c.fillStyle=P.out.good?'#FFC928':'#fff';c.font='800 42px "Baloo 2",sans-serif';c.textAlign='center';c.fillText(P.out.big,200,235)}
}
document.addEventListener('pointerdown',e=>{
  if(!PD) return; const b=e.target.closest('[data-pd]'); if(!b||b.disabled) return; e.preventDefault();
  const [k,a]=b.dataset.pd.split(':'); pdInput(+k,a);
});

