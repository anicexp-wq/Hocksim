/* ---------- mode joueur : on incarne un joueur (Ereor) ---------- */
const HERO_CH={
 att:[['tir','Tirer','att'],['dribble','Dribbler','tech'],['passe','Passer','tech'],['unedeux','Une-deux','tech']],
 mid:[['passe','Passe en profondeur','tech'],['dribble','Dribbler','tech'],['course','Accélérer','vit'],['unedeux','Une-deux','tech'],['renvers','Renversement','tech']],
 def:[['tacle','Tacler','def'],['couper','Couper la passe','def'],['bloquer','Bloquer la ligne','def'],['suivre','Rester devant lui','vit']],
 save:[['plonge','Plonger','def'],['sortir','Sortir au-devant','vit']],
 sortie:[['sortir','Sortir dans ses pieds','vit'],['ligne','Rester sur ta ligne','def']],
 relance:[['courte','Relance courte','tech'],['longue','Relance longue','att'],['calme','Temporiser','def']],
 call:[['cercle','Appel dans le cercle','att'],['prof','Appel en profondeur','vit'],['soutien','Appel en soutien','tech']]
};
const OBJ={g:['Marque un but',1],a:['Fais une passe décisive',1],ok:['Réussis 3 actions',3],rec:['Récupère 2 balles',2],sv:['Fais 3 arrêts',3]};
const heroP=()=>S.hero?byId(S.hero):null;
const heroOn=()=>S.heroMode&&S.hero&&S.lineup.includes(S.hero);
const heroRole=()=>slots()[S.lineup.indexOf(S.hero)][0];
const xpFor=L=>50*L*(L-1);
const lvlOf=p=>{let L=1;while((p.xp||0)>=xpFor(L+1))L++;return L};
function heroMoment(M,ctrl,fr){
  if(M.special==='coop'&&S.coopG&&!M.fast){const prev=S.hero;M.coopT=(M.coopT||0)+1;S.hero=M.coopT%2?S.coopG.orig:S.coopG.id;M.coopPass=prev!==S.hero}
  const pr=M.tf&&M.tf.side==='o'&&M.min<M.tf.until;
  if(!heroOn()||M.fast||M.min===HALF||R()>(pr?.62:isU8()?.42:.27)) return false;
  const H=heroP(), role=heroRole(), atk=pr?false:R()<ctrl;
  let type=role==='G'?(atk?(R()<.6?'relance':null):(R()<.6?'save':'sortie')):atk?(role==='A'?'att':'mid'):'def';
  if(atk&&role!=='G'&&R()<.4){const c=pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G'));if(c){const y=rint(28,72);fr([role==='A'?62:50,y],`${first(c)} a la balle… ${first(H)} peut faire un appel de balle !`,'hero',.9,{who:c.id,heroMoment:'call',n:rint(1,NB-1),carrier:c.id});return true}}
  if(!type) return false;
  const n=rint(1,NB-1), hp=uPos(H.id,atk?(role==='A'?75:58):35), num=M.oppNums[n-1];
  const txt={att:`${first(H)} arrive au bord du cercle, un défenseur devant lui…`,mid:`${first(H)} reçoit la balle au milieu du terrain.`,
    def:`Le n°${num} fonce vers ${first(H)} avec la balle !`,save:`Le n°${num} entre dans le cercle et va tirer !`,sortie:`Le n°${num} s’échappe, seul face à ${first(H)} !`,relance:`${first(H)} a la balle dans son cercle : à lui de relancer !`}[type];
  fr(type==='relance'?[9,50]:type==='sortie'?[24,rint(35,65)]:type==='save'?[16,50]:type==='def'?[hp[0]+5,hp[1]]:hp,txt,'hero',.9,{who:atk||type==='relance'?H.id:null,oi:atk||type==='relance'?null:n,heroMoment:type,n});
  return true;
}
/* règle : un but ne compte que si le tir part du cercle */
function inCircle2D(x,y,dir=1){if(isU8())return true;const X=(dir>0?x:100-x)*RPL/100,Z=y*RPW/100;return Math.hypot(RPL-X,RGZ-Z)<=12.3}
/* un point bien à l'intérieur du cercle (dir 1 : but de droite, -1 : but de gauche) */
function circlePt(dir,y){if(isU8()){const gy=y<50?25:75,x=rint(76,86);return [dir>0?x:100-x,clamp(gy+rint(-9,9),8,92)]}const r=6.5+R()*4,dz=clamp((y-50)*RPW/100,-r*.8,r*.8),X=RPL-Math.sqrt(r*r-dz*dz),x=X/RPL*100,yy=(RGZ+dz)/RPW*100;return [dir>0?x:100-x,yy]}
/* garde-fou : un but marqué depuis l'extérieur du cercle est refusé */
function refuseOutside(st,f,dir,undo){if(!f.goal&&f.goal!==0||f.valid||/corner court|stroke/i.test(f.t||''))return false;const pb=st.prevB;if(!pb||inCircle2D(pb[0],pb[1],dir))return false;
  undo();f.goal=null;f.c='foul';f.t='❌ BUT ANNULÉ (tir en dehors du cercle) : au hockey, il faut tirer depuis le cercle.';f.annul=true;SND.whistle(2);if(typeof onoPush==='function'){const X=dir>0?RPL-1:1;onoPush('ANNULÉ !',X,RGZ,true)}return true}
/* feuille d'action en bas de l'écran */
function openHero(f){
  if(ui.match&&ui.match.coopPass){ui.match.coopPass=false;const el=document.createElement('div');el.className='coopturn';el.innerHTML=`<div><b>🔄 Passe le téléphone !</b><p>À toi de jouer, <b>${esc(first(heroP()))}</b> !</p><button class="btn go bigbtn">C’est moi ! ▶</button></div>`;document.body.appendChild(el);el.querySelector('button').addEventListener('click',()=>{el.remove();openHero(f)});return}
  if(joyOn()&&['att','mid','def'].includes(f.heroMoment)&&!f.noJoy){ui.hm=null;openJoy(f);return}
  return openHeroClassic(f);
}
function openHeroClassic(f){
  setTimeout(heroVoice,600);
  setTimeout(()=>tip(specReady(ui.match)?'spec':'hero'),400);
  if(f.heroMoment==='save'){const sp=heroSpec();if(specReady(ui.match)&&sp&&sp.t==='save'){ui.hm={type:'save',n:f.n,phase:'choose',f};const el=document.createElement('div');el.className='sheet';el.id='sheet';el.innerHTML=`<div class="sheetin"><b class="who">🧤 ${esc(first(heroP()))}</b><p class="sit">Tir adverse ! Ton coup spécial est prêt.</p><div class="choices"><button class="btn spec" data-hero="specsave" data-s="def">${sp.ic} ${esc(sp.name)}<small>Coup spécial</small></button><button class="btn" data-hero="normalsave" data-s="def">Plonger normalement<small>Défense ${heroP().def}</small></button></div></div>`;document.body.appendChild(el);SND.ding();sheetReserve();return}return openSave(f)}
  const H=heroP(); ui.hm={type:f.heroMoment,n:f.n,carrier:f.carrier,phase:'choose',inside:f.heroMoment!=='att'||!f.b||inCircle2D(f.b[0],f.b[1])};
  const sit={att:'Tu es au bord du cercle. Que fais-tu ?',mid:'Tu as la balle au milieu. Que fais-tu ?',def:'Un attaquant fonce vers toi. Que fais-tu ?',save:'Tir adverse ! Que fais-tu ?',sortie:'Un attaquant arrive seul face à toi ! Que fais-tu ?',relance:'Tu as la balle. Comment relances-tu ?',call:'Ton coéquipier a la balle. Où fais-tu ton appel ?'}[f.heroMoment];
  const el=document.createElement('div');el.className='sheet';el.id='sheet';
  el.innerHTML=`<div class="sheetin"><div class="row" style="justify-content:space-between"><b class="who">⭐ ${esc(first(H))}</b><span class="hint" style="margin:0">⚡ ${Math.round(H.energy)}%</span></div>
    <p class="sit">${esc(f.heroMoment==='att'&&!ui.hm.inside?'Tu es juste devant le cercle (dehors !). Un tir d’ici ne compte que s’il est dévié dans le cercle. Entre dans le cercle en dribblant ?':sit)}</p><div class="choices">${(()=>{const sp=heroSpec();const sp2=specTier()>=18?heroSpec(true):null,use2=!(sp&&specFits(sp.k,f.heroMoment,ui.hm.inside))&&sp2&&specFits(sp2.k,f.heroMoment,ui.hm.inside);if(use2&&specReady(ui.match)){ui.hm.useAlt=true;return `<button class="btn spec" data-hero="spec" data-s="${sp2.t==='def'?'def':'att'}">${sp2.ic} ${esc(sp2.name)}<small>2e coup spécial</small></button>`}
    return specReady(ui.match)&&sp&&specFits(sp.k,f.heroMoment,ui.hm.inside)?`<button class="btn spec" data-hero="spec" data-s="${sp.t==='def'?'def':sp.k==='tornade'||sp.k==='meteore'?'att':'tech'}">${sp.ic} ${esc(sp.name)}<small>Coup spécial</small></button>`:specReady(ui.match)&&sp&&(sp.k==='tornade'||sp.k==='meteore')&&f.heroMoment!=='def'?`<p class="hint" style="grid-column:1/-1;margin:0">${sp.ic} Entre dans le cercle pour déclencher « ${esc(sp.name)} » !</p>`:''})()}${(()=>{const dm=(f.heroMoment==='att'||f.heroMoment==='mid')?duoMate(ui.match):null;if(!dm)return '';ui.hm.duo=dm.id;return `<button class="btn duo" data-hero="duo" data-s="tech">💞 ${esc(duoName(dm.id))}<small>avec ${esc(first(dm))}</small></button>`})()}${heroChoices(f.heroMoment).map(([k,l,s])=>`<button class="btn${GESTES[k]?' tech':''}" data-hero="${k}" data-s="${s}">${k==='tir'&&!ui.hm.inside?'Tirer de loin':l}<small>${STATN[s]} ${H[s]}</small></button>`).join('')}</div></div>`;
  {const th=tapHint(ui.hm);if(th)el.querySelector('.sheetin').insertAdjacentHTML('beforeend',th)}
  document.body.appendChild(el); SND.ding(); sheetReserve(); ctdStart(); if(['att','mid'].includes(ui.hm.type))passMarks(passCands(ui.match));
  const pt=$('#mpitch'); if(pt&&window.innerWidth<900) window.scrollTo({top:pt.getBoundingClientRect().top+window.scrollY-8});
}
function openSave(f){
  const H=heroP(), M=ui.match, num=M.oppNums[(f.n||1)-1];
  ui.hm={type:'save',n:f.n,phase:'wait',t:0,last:performance.now(),delay:.6+R()*.9,win:clamp(.75+(H.def-50)*.012,.6,1.1)*DIFF(),shot:R()<.36?0:R()<.45?1:2,shown:false};
  const el=document.createElement('div');el.className='sheet';el.id='sheet';
  el.innerHTML=`<div class="sheetin"><div class="row" style="justify-content:space-between"><b class="who">🧤 ${esc(first(H))}</b><span class="hint" style="margin:0">⚡ ${Math.round(H.energy)}%</span></div>
    <p class="sit">Tir du n°${num} ! Plonge vers la <b style="color:var(--hot)">cible rouge</b> (touche ou <b>glisse</b>).</p>
    <div class="gkgoal">${['◀ Gauche','Milieu','Droite ▶'].map((l,i)=>`<button class="btn gz" data-hero="z${i}">${l}</button>`).join('')}</div>
    <div class="gkbar"><i id="gkt"></i></div></div>`;
  document.body.appendChild(el); sheetReserve(); SND.ding(); requestAnimationFrame(saveTick);
}
function saveTick(t){
  const hm=ui.hm; if(!hm||hm.type!=='save'||hm.phase!=='wait') return;
  const dt=Math.min(.05,(t-hm.last)/1000);hm.last=t;hm.t+=dt;
  if(!hm.shown&&hm.t>=hm.delay){hm.shown=true;hm.t0=hm.t;const b=document.querySelectorAll('.gz')[hm.shot];if(b)b.classList.add('target')}
  const bar=$('#gkt'); if(bar) bar.style.width=(hm.shown?Math.max(0,1-(hm.t-hm.t0)/hm.win)*100:100)+'%';
  if(hm.shown&&hm.t-hm.t0>hm.win){saveAnswer(-1);return}
  requestAnimationFrame(saveTick);
}
function saveAnswer(z){
  const hm=ui.hm, M=ui.match; if(!hm||hm.type!=='save'||hm.phase!=='wait') return;
  hm.phase='done';
  const H=heroP(), h=first(H), n=hm.n||1, num=M.oppNums[n-1];
  const save=z<0?R()<.2:hm.shown?(z===hm.shot&&R()<.9):(z===hm.shot?R()<.8:R()<.1);
  if(navigator.vibrate) navigator.vibrate(save?40:[60,40,60]); save?SND.ok():SND.ko(); M.hs=save?(M.hs||0)+1:0;
  document.querySelectorAll('.gz').forEach((b,i)=>{b.disabled=true;if(i===hm.shot)b.classList.add('target')});
  const F=[], fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:M.min},x));
  M.st.o.sh++;
  if(save){M.h.sv++;M.h.ok++;fr([6,[30,50,70][hm.shot]],pick([`Arrêt de ${h} ! Quel plongeon !`,`${h} détourne la balle du bout de la crosse !`,`${h} bloque le tir du n°${num} !`]),'',1.4,{who:H.id});
    if(R()<.35) fr([9,50],`${h} peut relancer !`,'hero',.8,{who:H.id,heroMoment:'relance',n})}
  else{M.h.ko++;M.them++;fr([2,[30,50,70][hm.shot]],z<0?`${h} n’a pas eu le temps de plonger : but du n°${num}.`:`${h} plonge du mauvais côté : but du n°${num}.`,'bad',2,{oi:n,goal:'o'})}
  $('#sheet .sit').outerHTML=`<p class="res ${save?'ok':''}">${save?'Arrêt !':z<0?'Trop tard…':'Raté…'}</p>`;
  const go=()=>{closeSheet();M.q=F.concat(M.q);M.running=true;loop()};
  if(!(save&&ciOK(M)&&hm.shown)){setTimeout(()=>{closeSheet();actionFX(save,'Arrêt',null,go)},450);}
  else if(save&&ciOK(M)&&hm.shown){M.ci=(M.ci||0)+1;setTimeout(()=>{closeSheet();cutIn({...figOf(H),gk:true},false,pick(['Pas cette fois !','Rien ne rentre !','Je suis le mur !']),go,{only:[0,1,2],pose:'dive',ono:'ARRÊT !'})},450)}

}
function heroChoose(ch,stat){
  const H=heroP(), hm=ui.hm; if(!hm) return;
  if(ch==='qL'||ch==='qR'||ch==='qU'){qteInput(ch[1]);return}
  if(/^pt\d$/.test(ch)&&hm.phase==='pick'){hm.target=hm.cands[+ch[2]];passMarks(null);hm.phase='choose';return heroChoose('passe',hm.pstat)}
  if(hm.phase!=='choose') return;
  if(!hm.target)passMarks(null);
  if(GESTES[ch]){gesteStart(hm,ch);return}
  if(ch==='bloquer'){gestBlock(hm);return}
  if(ch==='passe'&&!hm.target&&(hm.type==='att'||hm.type==='mid')&&gestPass(hm))return;
  if(ch==='tir'&&hm.type==='att'){gestShot(hm);return}
  if(ch==='tacle'){gestTackle(hm);return}
  if(ch==='couper'){gestRead(hm);return}
  if(ch==='course'){gestMash(hm);return}
  if((ch==='dribble')&&(hm.type==='att'||hm.type==='mid')){duelGest(hm);return}
  if(ch==='normalsave'){const f=hm.f;closeSheet();openSave(f);return}
  if(ch==='specsave'){const M=ui.match,sp=heroSpec();hm.phase='done';M.hs=0;const {F}=specFrames(M,hm,sp);closeSheet();cutIn(figOf(H),false,`${first(H)} : Rien ne passera !`,()=>{M.q=F.concat(M.q);M.running=true;loop()},{ono:sp.name.toUpperCase()+' !',noEnd:true,aura:sp.col,fx:fxRec(sp)});return}
  const risky={tir:.9,dribble:.95,passe:1.05,course:1,tacle:.9,couper:1,suivre:1.05,plonge:1,sortir:.9,ligne:1,courte:1.1,longue:.85,calme:1.15,spec:1.9*(specTier()>=5?1.3:1)*(talHas('B3')?1.15:1),duo:1.9,counter:.36*(talHas('R3')?1.25:1)*(ui.match&&ui.match.opp?1-.04*rivTalents(ui.match.opp.id).B:1),cercle:.85,prof:1,soutien:1.2,unedeux:.95,renvers:.9}[ch]*(ch==='passe'&&hm.target?1.25-hm.target.risk*.8:1);
  const zw=clamp((18+(H[stat]-50)*.55)*risky*(.75+.25*H.energy/100)*DIFF(),8,40);
  Object.assign(hm,{phase:'time',ch,zw,zx:rint(8,92-Math.round(zw)),cur:0,dir:1,sp:(95+rint(0,20))/DIFF(),last:performance.now()});
  if(ch==='counter')hm.sp*=1.45;
  const label=ch==='duo'?duoName(hm.duo):ch==='spec'?heroSpec(hm.useAlt).name:ch==='counter'?'Contrer':HERO_CH[hm.type].find(c=>c[0]===ch)[1];
  hm.label=label;hm.pct=!['spec','counter','duo'].includes(ch);
  if(hm.pct){hm.T=hm.zx+zw/2;hm.R=zw*2.4;hm.pmax=clamp((.82+(H[stat]-50)*.004)*heroF()*talMult(ch)*bowMult(ch),.35,.97);const T=hm.T,R2=hm.R/2;
    $('#sheet .sheetin').innerHTML=`<p class="sit">Arrête le curseur le plus près possible de la cible 🎯 : plus tu es près, plus tu as de chances de réussir !</p>
    <div class="tbar pct" style="background:linear-gradient(90deg,#F0456F 0%,#F0456F ${Math.max(0,T-hm.R)}%,#FFC928 ${Math.max(0,T-R2)}%,#22C27A ${T}%,#FFC928 ${Math.min(100,T+R2)}%,#F0456F ${Math.min(100,T+hm.R)}%,#F0456F 100%)"><div class="ttgt" style="left:${T}%"></div><div class="tcur" id="tcur"></div></div>
    <p class="pctl">Chance de réussite : <b id="pctl">–</b></p>
    <button class="btn go bigbtn" data-hero="stop">${esc(label)} !</button>`}
  else $('#sheet .sheetin').innerHTML=`<p class="sit">${ch==='spec'||ch==='duo'?'Dans la zone verte, c’est réussi à 100 % (mais le capitaine rival peut contrer) !':'Appuie quand le curseur est dans la zone verte !'}</p>
    <div class="tbar"><div class="tzone" style="left:${hm.zx}%;width:${zw}%"></div><div class="tcur" id="tcur"></div></div>
    <button class="btn go bigbtn" data-hero="stop">${esc(label)} !</button>`;
  sheetReserve();
  requestAnimationFrame(heroTick);
}
function heroTick(t){
  const hm=ui.hm; if(!hm||hm.phase!=='time') return;
  const dt=Math.min(.05,(t-hm.last)/1000);hm.last=t;hm.cur+=hm.dir*hm.sp*dt;
  if(hm.cur>100||hm.cur<0){hm.dir*=-1;hm.cur=clamp(hm.cur,0,100)}
  const c=$('#tcur'); if(c) c.style.left=hm.cur+'%';
  if(hm.pct){const e=$('#pctl'),p=heroPct(hm,hm.cur);if(e){e.textContent=Math.round(p*100)+' %';e.style.color=p>.7?'#1E9E68':p>.4?'#B8860B':'#c2183f'}}
  requestAnimationFrame(heroTick);
}
function heroPct(hm,x){const d=Math.abs(x-hm.T);return clamp(hm.pmax*(1-Math.pow(Math.min(1,d/hm.R),1.25)),.05,hm.pmax)}
function heroStop(){
  const hm=ui.hm, M=ui.match; if(!hm||hm.phase!=='time') return;
  hm.phase='done';
  let ok,q,pp=null;
  if(hm.forced){ok=hm.forced.ok;q=hm.forced.q;pp=hm.forced.p??null}
  else if(hm.pct){pp=heroPct(hm,hm.cur);ok=R()<pp;q=clamp(1-Math.abs(hm.cur-hm.T)/(hm.R*.6),0,1)}
  else{ok=hm.cur>=hm.zx&&hm.cur<=hm.zx+hm.zw;q=ok?1-Math.abs(hm.cur-(hm.zx+hm.zw/2))/(hm.zw/2):0}
  if(navigator.vibrate) navigator.vibrate(ok?40:[60,40,60]); ok?SND.ok():SND.ko();
  if(ok&&({unedeux:'unedeux',couper:'read',bloquer:'read',passe:'pass',aerienne:'pass',tacle:'tackle',dribble:'dribble','3d':'dribble'})[hm.ch])missionEv({unedeux:'unedeux',couper:'read',bloquer:'read',passe:'pass',aerienne:'pass',tacle:'tackle',dribble:'dribble','3d':'dribble'}[hm.ch]);
  {const H0=heroP();if(H0)H0.energy=Math.max(0,(H0.energy??100)-(hm.ch==='course'?7:hm.ch==='spec'||hm.ch==='duo'?6:4)*(talHas('R2')?.6:1));if(ok)chestAdd(3);adaptAfter(M,ok);momAdd(M,ok?8:-6)}
  if($('#sheet .sheetin'))$('#sheet .sheetin').innerHTML=`<p class="res ${ok?'ok':''}">${pp!=null?`${Math.round(pp*100)} % → `:''}${ok?(q>.7?'Parfait !':'Réussi !'):'Raté…'}</p>`;
  const lab=hm.label||'Action', fin=fn=>setTimeout(()=>{closeSheet();if(!ui.match||M.fast)return fn();actionFX(ok,lab,pp,fn)},380);
  if(hm.ch==='passe'&&hm.target){M.hs=ok?(M.hs||0)+1:0;const F=passFrames(M,hm,ok,q);fin(()=>maybeChain(hm,ok,F,FF=>{M.q=FF.concat(M.q);M.running=true;loop()}));return}
  if(hm.ch==='duo'){M.duoUsed=true;const mate=byId(hm.duo),cap=M.cap;M.hs=0;
    if(ok&&mate){if(cap&&specTier()<19&&R()<.15+Math.min(.1,(rivLvl(M.opp.id)-1)*.04)){const F=[{b:[78,50],t:`💞 « ${duoName(mate.id)} »… mais 😤 © ${cap.name} surgit et CONTRE !`,c:'foul',d:1.8,min:M.min,oi:M.capIdx||6}];setTimeout(()=>{closeSheet();cutIn(capFig(M,cap),false,`${cap.name} : Votre duo ne passera pas !`,()=>{M.q=F.concat(M.q);M.running=true;loop()},{only:[0,2],ono:'CONTRÉ !',rival:true})},450);return}
      const F=duoFrames(M,mate);setTimeout(()=>{closeSheet();cutIn(figOf(heroP()),true,`${first(heroP())} & ${first(mate)} : ${duoName(mate.id)} !`,()=>{M.q=F.concat(M.q);M.running=true;loop()},{ono:duoName(mate.id).toUpperCase()+' !',aura:'#ff7ad9',duo:figOf(mate),fx:{path:'zigzag',trail:'rainbow',actor:'💞',bg:'#2a0f2e',col:'#ff7ad9',boost:true}})},450);return}
    hm.ch='passe';}
  if(hm.ch==='counter'){const blk=ok&&(q>=.55||R()<.3);M.hs=blk?(M.hs||0)+1:0;const F=counterFrames(M,blk,ok);fin(()=>{M.q=F.concat(M.q);M.running=true;loop()});return}
  if(hm.ch==='spec'){const sp=heroSpec(hm.useAlt);M.hs=0;S.seen=S.seen||{};S.seen['h'+sp.k]=1;
    const cap=M.cap,R0=cap?riv(M.opp.id):null;
    if(ok&&cap&&specTier()<19&&sp.t!=='def'&&sp.t!=='save'&&R()<.25+.02*rivTalents(M.opp.id).R+Math.min(.15,(R0.heat||0)/600)+Math.min(.1,(rivLvl(M.opp.id)-1)*.03)+clamp((rivTier(M.opp.id)-specTier())*.008,-.08,.08)){
      R0.capBlk=(R0.capBlk||0)+1;R0.heat=Math.min(100,R0.heat+6);M.h.ok++;const H=heroP(),ci=M.capIdx||6,re=RSPEC[cap.spec];
      const F=[{b:[78,50],t:`${sp.ic} ${first(H)} déclenche « ${sp.name} »…`,c:'hero',d:1,min:M.min,who:H.id},{b:[74,46],t:`😤 © ${cap.name} surgit et CONTRE « ${sp.name} » ! Quel duel de capitaines !`,c:'foul',d:1.8,min:M.min,oi:ci},{b:[55,50],t:`${M.opp.name} récupère la balle.`,c:'',d:1,min:M.min,oi:ci}];
      setTimeout(()=>{closeSheet();cutIn(figOf(H),false,`${first(H)} : ${sp.name} !`,()=>cutIn(capFig(M,cap),false,`${cap.name} : Pas si vite !`,()=>{M.q=F.concat(M.q);M.running=true;loop()},{only:[0,2],ono:'CONTRÉ ! '+re.ic,rival:true}),{ono:sp.name.toUpperCase()+' !',aura:sp.col,noEnd:true,fx:fxRec(sp),noImpact:true})},500);return}
    if(ok){const {F,goal}=specFrames(M,hm,sp);if(goal)M.noReplay=true;setTimeout(()=>{closeSheet();cutIn(figOf(heroP()),goal,`${first(heroP())} : ${sp.name} !`,()=>{M.q=F.concat(M.q);M.running=true;loop()},{ono:sp.name.toUpperCase()+' !',aura:sp.col,noEnd:!goal,fx:fxRec(sp)})},500);return}
    hm.ch=sp.t==='def'?'tacle':sp.k==='eclair'?'passe':'tir'}
  else M.hs=ok?(M.hs||0)+1:0;
  const F=resolveHero(M,hm,ok,q);
  const go=()=>{closeSheet();M.q=F.concat(M.q);M.running=true;loop()};
  if(ciOK(M)&&ok&&['tir','revers','slap','tomahawk'].includes(hm.ch)&&hm.inside){M.ci=(M.ci||0)+1;const H=heroP(),gl=F.some(f=>f.goal==='u');if(gl)M.noReplay=true;setTimeout(()=>{closeSheet();cutIn(figOf(H),gl,pick(['C’est maintenant !','Celle-là, elle va au fond !','Je ne raterai pas !']),go)},500)}
  else fin(()=>maybeChain(hm,ok,F,FF=>{closeSheet();M.q=FF.concat(M.q);M.running=true;loop()}));
}
function closeSheet(){passMarks(null);ui.hm=null;const s=$('#sheet');if(s)s.remove();document.body.style.setProperty('--sheetH','0px');document.body.classList.remove('sheeton')}
function u8sheet(){if(!isU8())return;const r=$('#sheet');if(!r)return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=u8txt(n.nodeValue).replace(/🧤/g,'🛡️');if(t!==n.nodeValue)n.nodeValue=t}}
function sheetReserve(){u8sheet();document.body.classList.add('sheeton');const el=$('#sheet .sheetin');if(el)document.body.style.setProperty('--sheetH',el.offsetHeight+'px')}
function resolveHero(M,hm,ok,q){
  const H=heroP(), h=first(H), o=M.opp, me=S.teams[0].name, st=M.st, n=hm.n||2, num=M.oppNums[n-1], gk=byId(S.lineup[0]);
  const F=[], fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:M.min},x));
  if(ok)M.h.ok++;else M.h.ko++;
  const oppShot=(conv,pre)=>{st.o.sh++;const goal=R()<conv;if(goal)M.them++;
    if(pre)fr([18,48],pre,'',1,{oi:n});
    fr(goal?[2,50]:[8,45],goal?`But de ${o.name} par le n°${num}.`:`Arrêt de ${first(gk)} !`,goal?'bad':'',goal?2:1.3,{oi:goal?n:null,who:goal?null:gk.id,goal:goal?'o':null})};
  switch(hm.ch){
    case 'unedeux':{const c=pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G')),cn=first(c);
      if(!ok){fr(oPos(n,hm.type==='att'?70:55),`${h} tente l’une-deux avec ${cn}… le n°${num} coupe la remise !`,'',1.2,{oi:n});break}
      affAdd(c.id,5);markFree(M);fr(hm.type==='att'?[74,rint(35,65)]:[58,rint(35,65)],`${h} donne à ${cn}…`,'',.7,{who:c.id});
      if(hm.type==='att'){const cp=circlePt(1,rint(38,62));fr(cp,`…une-deux parfait ! ${cn} remet dans la course de ${h}, qui entre dans le cercle !`,'hero',1,{who:H.id});fr(cp,`${h} est seul dans le cercle !`,'hero',.8,{who:H.id,heroMoment:'att',n})}
      else{const y=rint(30,70);fr([74,y],`…une-deux parfait ! ${cn} remet à ${h} qui file vers le cercle !`,'hero',1,{who:H.id});fr([76,y],`${h} arrive au bord du cercle !`,'hero',.8,{who:H.id,heroMoment:'att',n})}
      break}
    case 'renvers':{const c=pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G')),cn=first(c),y=R()<.5?18:82;
      if(!ok){fr([62,y],`Le renversement de ${h} est trop long, sortie en ligne de touche.`,'',1.2,{oi:n});break}
      affAdd(c.id,3);fr([66,y],`Superbe renversement de jeu de ${h} vers ${cn}, seul sur l’aile !`,'',1.1,{who:c.id});const cp=circlePt(1,y<50?34:66);fr(cp,`${cn} entre dans le cercle…`,'',.9,{who:c.id});st.u.sh++;
      if(R()<.45){M.us++;M.scorers.push(c.id);M.h.a++;fr([97,50],`BUT de ${cn} ! Sur un renversement de ${h} !`,'goal',2.6,{who:c.id,goal:'u'})}else fr([92,44],`${cn} frappe, le gardien repousse.`,'',1.3,{who:null});
      break}
    case 'cercle': case 'prof': case 'soutien':{const c=byId(hm.carrier)||pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G')),cn=first(c);
      if(!ok){fr(oPos(n,55),pick([`${cn} cherche ${h}… mais le n°${num} coupe la passe !`,`L’appel de ${h} arrive trop tard, le n°${num} récupère.`]),'',1.2,{oi:n});break}
      affAdd(c.id,3);markFree(M);if(hm.ch==='cercle'){const cp=circlePt(1,rint(35,65));fr(cp,`${h} file dans le cercle et appelle : ${cn} le trouve !`,'hero',1,{who:H.id});fr(cp,`${h} est dans le cercle, face au but !`,'hero',.8,{who:H.id,heroMoment:'att',n})}
      else if(hm.ch==='prof'){const y=rint(25,75);fr([76,y],`${h} part dans le dos de la défense, ${cn} lance la balle !`,'hero',1,{who:H.id});fr([77,y],`${h} arrive au bord du cercle !`,'hero',.8,{who:H.id,heroMoment:'att',n})}
      else{fr([55,rint(35,65)],`${h} se rend disponible, ${cn} lui donne la balle.`,'hero',.9,{who:H.id});fr([56,50],`${h} a la balle au milieu.`,'hero',.8,{who:H.id,heroMoment:'mid',n})}
      break}
    case 'tir':{st.u.sh++;
      if(!hm.inside){if(ok&&R()<.35){const b=pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G'));M.us++;M.scorers.push(b.id);M.h.a++;fr([93,rint(42,58)],`${h} frappe de loin… ${first(b)} dévie dans le cercle : BUT ! (le but compte car il est dévié dans le cercle)`,'goal',2.8,{who:b.id,goal:'u',valid:true})}
        else if(ok){M.us++;M.scorers.push(H.id);M.h.g++;fr([97,50],`${h} frappe de loin… la balle finit au fond !`,'goal',2,{who:H.id,goal:'u'})}
        else fr([94,30],`${h} tire de loin… à côté.`,'',1.3,{who:H.id});break}
      const goal=ok&&R()<.5+.4*q;
      if(goal){M.us++;M.scorers.push(H.id);M.h.g++;fr([97,50],`BUT ! ${h} marque ! Quelle frappe !`,'goal',2.8,{who:H.id,goal:'u'})}
      else fr([92,42],ok?`${h} frappe fort… le gardien sort un arrêt incroyable !`:`${h} tire… à côté du but.`,'',1.4,{who:H.id});break}
    case 'dribble': case 'course':
      if(!ok){fr(oPos(1,65),`${h} perd la balle, ${o.name} récupère.`,'',1.2,{oi:1});break}
      fr([80,rint(35,65)],hm.ch==='dribble'?`${h} efface son défenseur !`:`${h} accélère et laisse tout le monde sur place !`,'',1,{who:H.id});
      if(R()<.4&&!isU8()){
        if(pcLive(M)){st.o.f++;st.u.pc++;fr(null,`Le n°${num} fait tomber ${h} dans le cercle : faute ! Corner court pour ${me}.`,'foul',1.4);fr([97,10],`Corner court : à toi de le jouer !`,'pc',.8,{pcEvent:'att'})} else {
        st.o.f++;st.u.pc++;st.u.sh++;const pc=pcAtt(),sc=pc.shoot,goal=R()<.35;
        if(goal){M.us++;M.scorers.push(sc.id);if(sc.id===H.id)M.h.g++}
        fr(null,`Le n°${num} fait tomber ${h} dans le cercle : faute ! Corner court pour ${me}.`,'foul',1.4);
        fr([97,10],`${first(pc.push)} pousse depuis la ligne de fond…`,'',1.1,{who:pc.push.id});
        fr([84,46],`${first(pc.stop)} arrête la balle.`,'',1,{who:pc.stop.id});
        fr(goal?[97,52]:[91,40],goal?`BUT de ${first(sc)} sur corner court !`:`La frappe de ${first(sc)} est repoussée.`,goal?'goal':'',goal?2.6:1.3,{who:sc.id,goal:goal?'u':null});}
      } else fr([84,50],`${h} est dans le cercle, face au but !`,'hero',.8,{who:H.id,heroMoment:'att',n});
      break;
    case 'passe':
      if(!ok){fr(oPos(n,55),`La passe de ${h} est interceptée par le n°${num}.`,'',1.2,{oi:n});break}
      {const b=pick(onField().filter(x=>x.id!==H.id));st.u.sh++;
      fr([84,rint(35,65)],`Superbe passe de ${h} vers ${first(b)} !`,'',1.1,{who:b.id});
      if(R()<.4+.3*q){M.us++;M.scorers.push(b.id);M.h.a++;fr([97,50],`BUT de ${first(b)} ! Passe décisive de ${h} !`,'goal',2.8,{who:b.id,goal:'u'})}
      else fr([92,44],`${first(b)} tire, le gardien arrête.`,'',1.3,{who:b.id})}
      break;
    case 'revers': case 'slap': case 'tomahawk':{st.u.sh++;const bonus={revers:.08,slap:.04,tomahawk:.1}[hm.ch],g=GESTES[hm.ch],goal=ok&&R()<.52+bonus+.38*q;
      if(goal){M.us++;M.scorers.push(H.id);M.h.g++;fr([97,50],`BUT ! ${g.ic} ${g.n} de ${h} !`,'goal',2.8,{who:H.id,goal:'u'})}
      else fr([92,42],ok?`${g.ic} ${g.n} de ${h}… le gardien s’envole et repousse !`:`${h} rate son geste : ${g.n.toLowerCase()} à côté…`,'',1.4,{who:H.id});break}
    case 'aerienne':{const c=pick(onField().filter(x=>x.id!==H.id&&x.pos!=='G'))||H,cn=first(c);
      if(!ok){fr(oPos(n,60),`L’aérienne de ${h} est trop longue, ${o.name} récupère.`,'',1.2,{oi:n});break}
      affAdd(c.id,3);const cp=circlePt(1,rint(35,65));fr([70,30],`🌈 ${h} lève une aérienne par-dessus toute la défense !`,'hero',1.1,{who:H.id});fr(cp,`${cn} contrôle la balle dans le cercle…`,'',.9,{who:c.id});st.u.sh++;
      if(R()<.45+.3*q){M.us++;M.scorers.push(c.id);M.h.a++;fr([97,50],`BUT de ${cn} ! Sur une aérienne magique de ${h} !`,'goal',2.6,{who:c.id,goal:'u'})}else fr([92,44],`${cn} frappe, le gardien arrête.`,'',1.3,{who:null});break}
    case '3d':{if(!ok){fr(oPos(1,65),`Le 3D de ${h} ne passe pas, ${o.name} récupère.`,'',1.2,{oi:1});break}
      const cp=circlePt(1,rint(38,62));fr([78,rint(35,65)],`🦘 ${h} fait sauter la balle par-dessus la crosse du défenseur !`,'hero',1,{who:H.id});fr(cp,`${h} est dans le cercle, face au but !`,'hero',.8,{who:H.id,heroMoment:'att',n});break}
    case 'tacle': case 'couper': case 'suivre': case 'bloquer':
      if(ok){M.h.rec++;fr(uPos(H.id,40),{bloquer:`${h} se place pile sur la ligne et coupe la passe !`,tacle:`Tacle parfait de ${h}, balle récupérée !`,couper:`${h} lit le jeu et intercepte la passe !`,suivre:`${h} reste devant l’attaquant et lui prend la balle !`}[hm.ch],'',1.3,{who:H.id});
        if(R()<.3) fr(uPos(H.id,55),`${h} relance l’attaque !`,'hero',.8,{who:H.id,heroMoment:'mid',n})}
      else if(hm.ch==='tacle'&&R()<.5){
        st.u.f++;
        if(heroRole()==='D'&&!isU8()){st.o.pc++;fr(null,`Tacle raté : faute de ${h} dans le cercle, corner court pour ${o.name}.`,'foul',1.4,{who:H.id});if(pcLive(M))fr([3,50],`Corner court contre nous : à toi de défendre !`,'pc',.8,{pcEvent:'def',n});else oppShot(.3,`La balle est poussée, le n°${num} frappe…`)}
        else fr(null,`Tacle raté : faute de ${h}, coup franc pour ${o.name}.`,'foul',1.3,{who:H.id});
      } else oppShot(.35,`Le n°${num} passe ${h} et entre dans le cercle…`);
      break;
    case 'sortir': case 'ligne':
      if(hm.type==='sortie'){
        if(ok){M.h.sv++;M.h.rec++;fr([12,rint(40,60)],hm.ch==='sortir'?`${h} sort dans les pieds du n°${num} et prend la balle !`:`${h} reste sur sa ligne et arrête le tir du n°${num} !`,'',1.4,{who:H.id});if(hm.ch==='ligne')st.o.sh++;
          if(R()<.4) fr([9,50],`${h} peut relancer !`,'hero',.8,{who:H.id,heroMoment:'relance',n})}
        else{st.o.sh++;const goal=R()<.65;if(goal)M.them++;
          fr(goal?[2,50]:[6,30],goal?(hm.ch==='sortir'?`Le n°${num} dribble ${h} et marque.`:`Le n°${num} ajuste ${h} et marque.`):`Le n°${num} tire… à côté, ouf !`,goal?'bad':'',goal?2:1.3,{oi:goal?n:null,who:goal?null:H.id,goal:goal?'o':null})}
        break}
    case 'courte': case 'longue': case 'calme':
      if(hm.type==='relance'){
        const defs=onField().filter(p=>{const i=S.lineup.indexOf(p.id);return slots()[i][0]==='D'}), fw=onField().filter(p=>{const i=S.lineup.indexOf(p.id);return slots()[i][0]!=='D'});
        if(ok){
          if(hm.ch==='longue'){const b=pick(fw.length?fw:onField());fr([62,rint(25,75)],`Longue relance de ${h} vers ${first(b)} !`,'',1.2,{who:b.id});
            if(R()<.45){st.u.sh++;fr([84,rint(38,62)],`${first(b)} file vers le but adverse…`,'',1,{who:b.id});
              if(R()<.33){M.us++;M.scorers.push(b.id);M.h.a++;fr([97,50],`BUT de ${first(b)} ! Contre-attaque lancée par ${h} !`,'goal',2.8,{who:b.id,goal:'u'})}
              else fr([92,44],`${first(b)} tire, le gardien arrête.`,'',1.3,{who:b.id})}}
          else{const d=pick(defs.length?defs:onField());fr(uPos(d.id,30),hm.ch==='courte'?`Relance courte et propre de ${h} vers ${first(d)}.`:`${h} garde son calme et relance tranquillement vers ${first(d)}.`,'',1.2,{who:d.id})}
        } else {
          fr([22,rint(35,65)],hm.ch==='calme'?`${h} hésite… le n°${num} lui vole la balle !`:`La relance de ${h} est interceptée par le n°${num} !`,'',1.2,{oi:n});
          if(R()<.7) fr([18,50],`Le n°${num} va tirer !`,'hero',.8,{oi:n,heroMoment:'save',n});
          else{st.o.sh++;fr([8,58],`Le tir du n°${num} passe à côté.`,'',1.2,{oi:n})}
        }
        break}
    case 'plonge':
      st.o.sh++;
      if(ok){M.h.rec++;fr([7,rint(40,60)],hm.ch==='plonge'?`Plongeon spectaculaire de ${h} !`:`${h} sort au bon moment et bloque la balle !`,'',1.4,{who:H.id})}
      else {M.them++;fr([2,50],`Le n°${num} marque. ${h} n’y pouvait pas grand-chose.`,'bad',2,{oi:n,goal:'o'})}
      break;
  }
  return F;
}
function heroNote(h){return clamp(Math.round((6+h.g*1.5+h.a+h.rec*.4+(h.sv||0)*.5+h.ok*.2-h.ko*.3)*2)/2,3,10)}
function heroCard(){
  const H=heroP(); if(!H) return '';
  const L=lvlOf(H), cur=(H.xp||0)-xpFor(L), need=xpFor(L+1)-xpFor(L), xp=Math.round(cur/need*100);
  return `<div class="panel herocard"><div class="hc">
    <span class="num">${H.num}</span>
    <div class="hcm"><b class="hn">⭐ ${esc(H.name)}</b><span class="hint">${POS[H.pos]} · Niveau ${L}${S.heroMode?'':' · mode joueur désactivé'}</span>
      <div class="xp"><i><b style="width:${xp}%"></b></i><small>${cur}/${need} XP</small></div></div>
    <div style="display:flex;flex-direction:column;gap:6px"><button class="btn sm" data-act="info" data-id="${H.id}">Fiche</button><button class="btn sm" data-act="lookopen">🎨 Look</button><button class="btn sm" data-act="talents">🌳 Talents${talPts()?` (${talPts()})`:''}</button></div></div>
    ${H.pts?`<p style="margin:10px 0 6px"><b>🎁 ${H.pts} point${H.pts>1?'s':''} à donner !</b> Choisis ce que ${esc(first(H))} améliore (+2) :</p>
      <div class="seg">${['att','def','vit','tech'].map(k=>`<button data-act="spend" data-v="${k}">${STATN[k]}<small>${H[k]} → ${Math.min(99,H[k]+2)}</small></button>`).join('')}</div>`:''}
    ${S.last&&S.last.hero?`<p class="hint" style="margin-top:10px">Dernier match : note ${S.last.hero.note}/10${S.last.hero.obj?' · objectif réussi ✔':''}</p>`:''}</div>`;
}

