/* ---------- Match ---------- */
function startMatch(){
  if(typeof scrOver==='function'&&scrOver()){scrCheck();return}
  syncNB();const nm=nextMatch(); if(!nm) return;
  {const fin=nm.special==='boss'||(nm.special==='euro'&&S.euro.stage===1)||(nm.special==='world'&&S.world.stage===1)||(nm.cup&&!nm.special&&S.cup&&S.cup.stage===2);if(fin&&heroOn()&&!ui._dream&&!(navigator.webdriver&&!/story/.test(location.search))){ui._dream=true;openDream(()=>startMatch());return}}
  MATCH_MIN=nm.special==='school'?12:isU8()?30:50;HALF=nm.special==='school'?6:isU8()?15:25;
  healthySquad();
  if(!ui._rivPre&&!(navigator.webdriver&&!/story/.test(location.search))){const cp=capOf(nm.opp),R0=riv(nm.opp);S.rivSeen=S.rivSeen||{};const key=S.season+'-'+S.round;if(cp&&S.rivSeen[key]!==nm.opp&&(R0.m===0||R0.heat>=20)){S.rivSeen[key]=nm.opp;ui._rivPre=true;rivalScene('pre',nm.opp,null,()=>{startMatch();ui._rivPre=false});return}}
  const f=nm.f||null, home=nm.home, opp=kitFix(team(nm.opp),S.teams[0].color);
  if(S.heroMode&&S.hero&&!S.lineup.includes(S.hero)){
    const H=heroP(); if(!S.squad.includes(H.id)){const out=S.squad.filter(id=>!S.lineup.includes(id)&&byId(id).pos!=='G').pop();S.squad=S.squad.filter(x=>x!==out);if(S.squad.length<SQUAD_MAX)S.squad.push(H.id)}
    let bi=-1,bv=1e9;slots().forEach(([r],i)=>{if(r==='G'&&H.pos!=='G')return;const p=byId(S.lineup[i]);const v=eff(H.pos,r)<1?1e8:ovr(p);if(v<bv){bv=v;bi=i}});
    if(bi>=0) S.lineup[bi]=H.id; ensurePC();
  }
  const objK=S.heroMode&&S.hero?(heroP().pos==='G'?pick(['sv','ok']):heroP().pos==='D'?pick(['rec','ok']):pick(['g','a','ok'])):null;
  const derby=!nm.cup&&S.story&&S.story.season===S.season&&S.story.done.rival&&nm.opp===S.story.rival&&!S.storyOff;
  ui.match={cap:capOf(opp.id),oc:0,capUses:0,hs:0,derby,special:nm.special||null,cup:!!nm.cup,cupStage:nm.special==='euro'?(S.euro.stage?2:1):nm.special==='world'?(S.world.stage?2:1):nm.special==='school'?(S.schoolT.stage?2:1):nm.special==='boss'?2:nm.cup?S.cup.stage:null,h:{g:0,a:0,rec:0,ok:0,ko:0,sv:0},obj:objK,f,home,opp,min:0,us:0,them:0,dus:0,dthem:0,feed:[],q:[],pen:{u:0,o:0},boost:0,to:false,ball:[50,50],who:null,oi:null,
    st:{u:{sh:0,pc:0,f:0,c:0},o:{sh:0,pc:0,f:0,c:0}},scorers:[],played:{},running:true,done:false,oppNums:shuffle([...Array(20)].map((_,i)=>i+2)).slice(0,oSlots().length-1)};
  {const M0=ui.match;M0.ostyle=teamStyleK(nm.opp);const ci=isU8()?2:6,ck=ci-1;M0.capIdx=ci;const cn=M0.cap.num,j=M0.oppNums.indexOf(cn);if(j>=0&&j!==ck)M0.oppNums[j]=M0.oppNums[ck];M0.oppNums[ck]=cn}
  if(nm.special==='daily')dailyApply(ui.match);
  ui.pick=null; ui.tab='match'; snapReset(); render();
  ui.match.ostyle=teamStyleK(opp.id);if(engOK())engInit(ui.match);say(0,`Coup d’envoi ! ${S.teams[0].name} contre ${opp.name}. Bon match à tous !`,'info');{const s=OSTY[ui.match.ostyle];say(0,`📋 ${opp.name} joue en « ${s.n} » : ${s.d} Conseil : ${s.tip}.`,'info')}
  if(STYL()&&heroOn()&&(ui.match.derby||(ui.match.cup&&ui.match.cupStage===2))){const M0=ui.match;M0.vsT=M0.special==='boss'?'DÉFI DU DRAGON !':M0.special==='euro'?'FINALE EUROPÉENNE !':null;M0.running=false;clearTimeout(ui.timer);setTimeout(()=>cutInVS(figOf(heroP()),capFig(M0,M0.cap),M0.vsT||(M0.derby?'DERBY !':'FINALE DE COUPE !'),()=>{if(ui.match===M0){M0.running=true;ui.timer=setTimeout(loop,600)}}),400)}
  SND.whistle(1);SND.say(`Coup d'envoi ! ${S.teams[0].name} contre ${opp.name}.`,true);SND.crowd(true,ui.match.derby?.9:.4);setTimeout(()=>chantNow(true),2200);
  ui.match.dreamB=!!ui.dreamBonus;ui.dreamBonus=false;ui._dream=false;
  setTimeout(()=>tip('match'),1200);
  {const cp=ui.match.cap;say(0,`⚔️ ${cp.name}, capitaine de ${opp.name} (${RSPEC[cp.spec].ic} ${RSPEC[cp.spec].n}) lance : ${capLine(cp)}`,'info')}
  if(ui.match.derby)say(0,`🔥 C’est le DERBY contre ${opp.name} ! Ambiance de feu dans les tribunes !`,'info');
  if(tvIntroGo(ui.match))ui.timer=setTimeout(loop,BASE_MS);
  setTimeout(()=>{if(ui.match&&!ui.match.done)coachMaybe('match')},2600);
}
function say(min,txt,cls=''){const M=ui.match;M.feed.unshift({min,txt,cls});const el=$('#feed');if(el) el.insertAdjacentHTML('afterbegin',feedItem(M.feed[0]));const tk=$('#ticker');if(tk) tk.innerHTML=M.feed.slice(0,3).map(feedItem).join('')}
const feedItem=e=>`<li class="${e.cls}"><span class="m">${e.min}’</span>${esc(e.txt)}</li>`;
const onField=()=>S.lineup.slice(isU8()?0:1).map(byId);
function pickScorer(){
  const cand=slots().map(([role],i)=>[byId(S.lineup[i]),role]).filter(([,r])=>r!=='G');
  const w=cand.map(([p,r])=>p.att*({A:3,M:1.2,D:.35}[r]));let x=R()*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<cand.length;i++){x-=w[i];if(x<=0)return cand[i][0]}return cand[0][0];
}
/* spécialistes présents sur le terrain (sinon on prend le meilleur disponible) */
function pcAtt(){
  const on=onField(), used=new Set(), get=(id,fn)=>{let p=on.find(x=>x.id===id&&!used.has(x.id));if(!p)p=on.filter(x=>!used.has(x.id)).sort((a,b)=>fn(b)-fn(a))[0];used.add(p.id);return p};
  const shoot=get(S.pc.shoot,p=>p.att), stop=get(S.pc.stop,p=>p.tech), push=get(S.pc.push,p=>p.vit+p.tech);
  return {shoot,stop,push,q:shoot.att*.5+stop.tech*.3+(push.vit+push.tech)/2*.2};
}
function pcDef(){
  const on=onField(); let d=S.pc.def.map(id=>on.find(x=>x.id===id)).filter(Boolean);
  on.filter(x=>!d.includes(x)).sort((a,b)=>b.def-a.def).forEach(x=>{if(d.length<nPCDef())d.push(x)});
  const gk=byId(S.lineup[0]);
  return {d,gk,q:d.reduce((s,p)=>s+p.def*.6+p.vit*.4,0)/d.length*.6+gk.def*.4};
}
/* Une minute de jeu = une suite d'images (frames) jouées lentement pour être faciles à suivre */
/* ---------- fautes ---------- */
const FOULS=[x=>`la balle touche le pied de ${x}`,x=>`obstruction de ${x}`,x=>`${x} tape dans la crosse de son adversaire`,x=>`${x} soulève la balle dangereusement`,x=>`${x} bouscule son adversaire`];
function userFouler(){
  const on=slots().map(([r],i)=>[byId(S.lineup[i]),r]).filter(([,r])=>r!=='G');
  const w=on.map(([p,r])=>({D:3,M:1.6,A:.6}[r])*(1.7-p.energy/100));let x=R()*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<on.length;i++){x-=w[i];if(x<=0)return on[i][0]}return on[0][0];
}
function uPos(id,bx){const i=S.lineup.indexOf(id);if(i<0)return [bx,50];const [r,x,y]=slots()[i];return r==='G'?[x,y]:[clamp(x+(bx-50)*.2,6,94),y]}
function oPos(i,bx){const [r,x,y]=oSlots()[i];return r==='G'?[100-x,y]:[clamp(100-x+(bx-50)*.2,6,94),y]}
/* Une minute de jeu = une suite d'images jouées lentement pour être faciles à suivre */
function simMinute(M){
  M.min++;
  const U=userPower(), o=M.opp, O=styleMods(M,{att:o.att,def:o.def,mid:o.mid,gk:isU8()?o.def*.95:o.gk}), st=M.st, me=S.teams[0].name;
  const bo=M.boost>0?1.08:1; if(M.boost>0)M.boost--;
  const up=(M.pen.u>0?.85:1)*bo, op=M.pen.o>0?.85:1; if(M.pen.u>0)M.pen.u--; if(M.pen.o>0)M.pen.o--;
  const OM=ordMods(M), ctrl=clamp(U.mid*up/(U.mid*up+O.mid*op)+(M.home?.02:-.02)+OM.ctrl,.2,.85);
  const tail=()=>{
  S.squad.filter(id=>!S.lineup.includes(id)).forEach(id=>{const b=byId(id);b.energy=Math.min(100,b.energy+(ui.match&&!ui.match.fast?2.2:.9))});
  const dr=PRESS[S.press].drain*.6*OM.drain;
  slots().forEach(([role],i)=>{const p=byId(S.lineup[i]);p.energy=Math.max(0,p.energy-dr*(role==='G'?.3:role==='D'?.85:1.1));M.played[p.id]=(M.played[p.id]||0)+1});
  if(M.min===HALF) fr([50,50],`Mi-temps : ${M.us} - ${M.them}. 5 minutes de pause.`,'info',1,{half:true});
  if(M.min>=MATCH_MIN){M.done=true;fr([50,50],`Coup de sifflet final : ${M.us} - ${M.them} !`,'info',1,{end:true})}
  return F};
  const F=[], fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:M.min},x));
  const cardCheck=(side,name)=>{if(isU8())return;const c=R();
    if(c<.07){M.pen[side]=2;st[side].c++;fr(null,`Carton vert pour ${name} : 2 minutes hors du terrain.`,'card',1.2)}
    else if(c<.085){M.pen[side]=5;st[side].c++;fr(null,`Carton jaune pour ${name} : 5 minutes hors du terrain !`,'card',1.3)}};
  const eU=.15*2*ctrl*Math.pow(U.att*up/(O.def*op),2)*OM.eU, eO=.15*2*(1-ctrl)*Math.pow(O.att*op/(U.def*up),2)*OM.eO;
  const r=R(), y=rint(25,75), gk=byId(S.lineup[0]);
  if(heroMoment(M,ctrl,fr)){}
  else if(r<eU){
    /* ---- attaque de mon équipe ---- */
    const a=pick(onField()), p=pickScorer();
    fr(uPos(a.id,60),`${first(a)} lance l’attaque.`,'',.9,{who:a.id});
    if(p!==a) fr([72,y],pick([`Belle passe vers ${first(p)} !`,`${first(p)} accélère le long de la ligne.`,`${first(p)} dribble un adversaire…`,`Une-deux entre ${first(a)} et ${first(p)} !`,`Renversement de jeu vers ${first(p)} !`,`${first(a)} décale ${first(p)} sur l’aile.`]),'',.9,{who:p.id});
    if(!M.fast&&R()<.1){const ly=rint(30,70);fr([68,ly],`${first(p)} tente sa chance de loin !`,'',.9,{who:p.id});st.u.sh++;
      if(R()<.4){M.us++;M.scorers.push(p.id);fr([97,50],`${first(p)} frappe de loin… la balle finit au fond !`,'goal',2,{who:p.id,goal:'u'})}
      else fr([95,ly<50?20:80],`${first(p)} frappe de loin… à côté.`,'',1.2,{who:p.id});
      return tail()}
    fr(circlePt(1,y),`${first(p)} entre dans le cercle…`,'',.9,{who:p.id});
    const k=isU8()?.42+R()*.58:R();
    if(k<.42){
      const num=pick(M.oppNums); st.o.f++;
      if(R()<.1){
        fr(null,`Faute du n°${num} qui empêche un but tout fait : penalty stroke pour ${me} !`,'foul',1.3,{oi:M.oppNums.indexOf(num)+1});
        cardCheck('o',`le n°${num} de ${o.name}`);
        if(!M.fast){fr([86,50],`Penalty stroke : ${first(p)} se place face au gardien…`,'',1.2,{who:p.id,stroke:'u'})}
        else{st.u.sh++; const goal=R()<.75; if(goal){M.us++;M.scorers.push(p.id)}
        fr([86,50],`${first(p)} se place face au gardien…`,'',1.2,{who:p.id});
        fr(goal?[97,50]:[90,44],goal?`BUT ! ${first(p)} ne tremble pas.`:`Le gardien arrête le stroke de ${first(p)} !`,goal?'goal':'',goal?2.6:1.3,{who:p.id,goal:goal?'u':null,valid:true})}
      } else {
        if(pcLive(M)){st.u.pc++;
          fr(null,`Faute dans le cercle : ${pick([`la balle touche le pied du n°${num}`,`obstruction du n°${num}`,`le n°${num} tape dans la crosse de ${first(p)}`,`le n°${num} bouscule ${first(p)}`])} ! Corner court pour ${me}.`,'foul',1.3);
          cardCheck('o',`le n°${num} de ${o.name}`);
          fr([97,10],`Corner court : à toi de le jouer !`,'pc',.8,{pcEvent:'att'});
        } else {
        const pc=pcAtt(); st.u.pc++; st.u.sh++;
        const conv=.3*clamp(Math.pow(pc.q/O.gk,1.2),.6,1.6), goal=R()<conv, sc=R()<.75?pc.shoot:pick(onField());
        if(goal){M.us++;M.scorers.push(sc.id)}
        fr(null,`Faute dans le cercle : ${pick([`la balle touche le pied du n°${num}`,`obstruction du n°${num}`,`le n°${num} tape dans la crosse de ${first(p)}`,`le n°${num} bouscule ${first(p)}`])} ! Corner court pour ${me}.`,'foul',1.3);
        cardCheck('o',`le n°${num} de ${o.name}`);
        fr([97,10],`${first(pc.push)} se prépare à pousser depuis la ligne de fond. ${o.name} place ${nPCDef()} défenseurs et son gardien.`,'',1.4,{who:pc.push.id});
        fr([84,46],`${first(pc.stop)} arrête la balle au bord du cercle.`,'',1,{who:pc.stop.id});
        fr(goal?[97,52]:[91,40],goal?`BUT ! ${first(sc)} marque sur corner court !`:pick([`${first(pc.shoot)} frappe… repoussé par le gardien !`,`La frappe de ${first(pc.shoot)} passe au-dessus.`,`Un défenseur sort très vite et bloque le tir de ${first(pc.shoot)}.`]),goal?'goal':'',goal?2.6:1.3,{who:sc.id,goal:goal?'u':null});}
      }
    } else if(k<.8){
      st.u.sh++; const conv=.3*clamp(Math.pow(U.att/O.gk,1.2),.5,1.8)*OM.conv*(isU8()?1.7:1), goal=R()<conv;
      if(goal){M.us++;M.scorers.push(p.id)}
      fr([86,clamp(y,35,65)],`${first(p)} arme son tir…`,'',.9,{who:p.id});
      fr(goal?[97,50]:[92,rint(38,62)],goal?pick([`BUT ! ${first(p)} trompe le gardien !`,`BUT ! Quelle frappe de ${first(p)} !`,`BUT ! ${first(p)} pousse la balle au fond du but !`]):pick([`Arrêt du gardien !`,`Juste à côté du poteau !`]),goal?'goal':'',goal?2.6:1.3,{who:p.id,goal:goal?'u':null});
    } else fr(oPos(1,80),`La défense de ${o.name} récupère la balle et dégage.`,'',1,{oi:1});
  } else if(r<eU+eO){
    /* ---- attaque adverse ---- */
    const n=rint(1,NB-1), num=M.oppNums[n-1];
    fr(oPos(n,40),pick([`${o.name} récupère la balle et attaque.`,`${o.name} combine en une-deux et attaque.`,`${o.name} renverse le jeu et attaque.`]),'',.9,{oi:n});
    if(!M.fast&&R()<.08){const ly=rint(30,70);fr([32,ly],`Le n°${num} tente sa chance de loin !`,'',.9,{oi:n});st.o.sh++;
      if(R()<.4){M.them++;fr([3,50],`Le n°${num} frappe de loin… la balle finit au fond !`,'bad',2,{oi:n,goal:'o'})}
      else fr([5,ly<50?20:80],`Le n°${num} frappe de loin… à côté.`,'',1.2,{oi:n});
      return tail()}
    fr(circlePt(-1,y),`Le n°${num} entre dans notre cercle…`,'',.9,{oi:n});
    const k=isU8()?.42+R()*.58:R();
    if(k<.4){
      const f=userFouler(); st.u.f++;
      if(R()<.1){
        fr(null,`Faute de ${first(f)} qui empêche un but : penalty stroke pour ${o.name}.`,'foul',1.3,{who:f.id});
        cardCheck('u',first(f));
        if(!M.fast){const n2=rint(5,7);fr([14,50],`Le n°${M.oppNums[n2-1]} se place face à notre gardien…`,'',1.2,{oi:n2,stroke:'o'})}
        else{st.o.sh++; const goal=R()<.75; if(goal) M.them++;
        fr(goal?[2,50]:[8,46],goal?`Le stroke est transformé.`:`${first(gk)} arrête le stroke !`,goal?'bad':'',goal?2:1.4,{who:goal?null:gk.id,goal:goal?'o':null,valid:true})}
      } else {
        if(pcLive(M)){st.o.pc++;
          fr(null,`Faute : ${pick(FOULS)(first(f))} dans notre cercle. Corner court pour ${o.name}.`,'foul',1.3,{who:f.id});
          cardCheck('u',first(f));
          fr([3,50],`Corner court contre nous : à toi de défendre !`,'pc',.8,{pcEvent:'def',n});
        } else {
        const pd=pcDef(); st.o.pc++; st.o.sh++;
        const conv=.3*clamp(Math.pow(O.att/pd.q,1.2),.6,1.6), goal=R()<conv;
        if(goal) M.them++;
        fr(null,`Faute : ${pick(FOULS)(first(f))} dans notre cercle. Corner court pour ${o.name}.`,'foul',1.3,{who:f.id});
        cardCheck('u',first(f));
        fr([3,50],`${pd.d.map(first).join(', ')} et ${first(gk)} se placent dans le but.`,'',1.4,{who:gk.id});
        fr([16,46],`La balle est poussée, le n°${num} l’arrête…`,'',1,{oi:n});
        fr(goal?[2,50]:[8,45],goal?`Le n°${num} marque sur corner court.`:`${first(pd.d[0])} sort à fond et bloque le tir !`,goal?'bad':'',goal?2:1.3,{who:goal?null:pd.d[0].id,oi:goal?n:null,goal:goal?'o':null});}
      }
    } else if(k<.8){
      st.o.sh++; const conv=.3*clamp(Math.pow(O.att/U.gk,1.2),.5,1.8)*(isU8()?1.6:1), goal=R()<conv;
      if(goal) M.them++;
      fr(goal?[2,50]:[8,rint(40,60)],goal?`But de ${o.name}, par le n°${num}. On ne lâche rien !`:`Superbe arrêt de ${first(gk)} !`,goal?'bad':'',goal?2:1.3,{who:goal?null:gk.id,oi:goal?n:null,goal:goal?'o':null});
    } else {const d=pick(onField());fr(uPos(d.id,20),`${first(d)} récupère la balle, danger écarté !`,'',1,{who:d.id})}
  } else {
    /* ---- jeu au milieu : passes, fautes, coups francs ---- */
    const mine=R()<ctrl, bx=M.ball[0];
    const foulP=.13*(mine?1:(S.press==='haut'?1.3:1));
    if(R()<foulP){
      if(mine){const num=pick(M.oppNums),a=pick(onField());st.o.f++;
        fr(uPos(a.id,bx),`Faute du n°${num} sur ${first(a)} (${pick(['obstruction','coup de crosse','balle au pied'])}) : coup franc pour ${me}, adversaires à 5 mètres.`,'foul',1.2,{who:a.id});
        cardCheck('o',`le n°${num} de ${o.name}`);
      } else {const f=userFouler(),n=rint(1,NB-1);st.u.f++;
        fr(oPos(n,bx),`Faute : ${pick(FOULS)(first(f))}. Coup franc pour ${o.name}.`,'foul',1.2,{oi:n});
        cardCheck('u',first(f));
      }
    } else if(R()<.04){
      fr(mine?[50,4]:[50,96],mine?`Balle sortie derrière le but : long corner pour ${me} sur la ligne du milieu.`:`Long corner pour ${o.name} sur la ligne du milieu.`,'',1.1);
    } else if(mine){
      const a=pick(onField()), b=pick(onField().filter(x=>x!==a)), nb=clamp(bx+rint(-8,14),25,75);
      fr(uPos(a.id,nb),null,'',.55,{who:a.id});
      fr(uPos(b.id,nb),R()<.3?pick([`Passe de ${first(a)} vers ${first(b)}.`,`${first(b)} contrôle et regarde devant.`,`${first(a)} trouve ${first(b)} sur le côté.`]):null,'',.55,{who:b.id});
    } else {
      const i=rint(1,NB-1), j=rint(1,NB-1), nb=clamp(bx+rint(-14,8),25,75);
      fr(oPos(i,nb),null,'',.55,{oi:i});
      fr(oPos(j,nb),R()<.25?`${o.name} fait tourner la balle, on reste bien placés.`:null,'',.55,{oi:j});
    }
  }
  return tail();
}
function tokAct(el,t){if(!el)return;const shot=/tire|frappe|arme|BUT|Tir|dévie|stroke|pousse/.test(t||''),tk=!shot&&/intercept|récupère|[Tt]acle|bloque|vole la balle|sort à fond/.test(t||''),c=shot?'swing':tk?'tackle':'push';el.classList.remove('swing','push','tackle');void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),shot?520:tk?450:360)}
function applyFrame(M,f){
  if(isU8()&&f.b&&!f.u8m&&(f.b[0]>=88||f.b[0]<=12)){f.u8m=1;const lo=f.b[1]===50?M.ball[1]<50:f.b[1]<50,gy=lo?25:75;f.b=[f.b[0],gy+(f.b[1]-50)*.15]}
  if(f.goal==='u'||f.goal==='o'){const g=f.goal;refuseOutside(M,f,g==='u'?1:-1,()=>{if(g==='u'){M.us--;const i=M.scorers.lastIndexOf(f.who);if(i>=0)M.scorers.splice(i,1);if(f.who===S.hero&&M.h)M.h.g=Math.max(0,M.h.g-1)}else M.them--})}
  if(!M.fast&&!isU8()&&f.t&&/[Aa]rrêt|arrête|plongeon|repouss|détourne/.test(f.t)){const gkU=f.who===S.lineup[0];L3.dive={key:gkU?'u0':'o0',t:performance.now(),dir:R()<.5?-1:1};if(f.b){const [X,Z]=toW(px(f.b[0]),py(f.b[1]));onoPush('PAF !',X,Z,true)}}
  if(M.eng&&(f.goal==='u'||f.goal==='o'))M.kick=f.goal==='u'?'o':'u';
  if(!M.fast&&f.t&&/poteau/.test(f.t)&&f.b){const [X,Z]=toW(px(f.b[0]),py(f.b[1]));onoPush('CLANG !',X,Z,true)}
  if(!M.fast&&f.goal==='u'&&f.b){onoPush('GOAAAL !',RPL-1,RGZ,true)}
  if(f.b) M.free=!!(f.goal||/BUT|[Aa]rrêt|arrête|poteau|à côté|au-dessus|dégage|repouss|bloque|[Ff]rappe|stroke|[Cc]orner court|Long corner|sortie|intercept/.test(f.t||''));
  if(f.b&&!M.fast){const i=f.who?S.lineup.indexOf(f.who):-1;evPush({b:[...f.b],who:i>=0?'u'+i:(f.oi?'o'+f.oi:null),goal:f.goal||null,txt:f.t||''})}
  if(!M.fast&&f.b){const i=f.who?S.lineup.indexOf(f.who):-1;if(i>=0)tokAct(document.querySelector(`#toks [data-u="${i}"]`),f.t);else if(f.oi)tokAct(document.querySelector(`#toks [data-o="${f.oi}"]`),f.t)}
  if(!M.fast&&f.b&&M.ball)traceAdd(M,M.ball,f.b,traceKind(f));
  if(f.b){M.ball=f.b;M.who=f.who||null;M.oi=f.oi||null} else if(f.who||f.oi){M.who=f.who||null;M.oi=f.oi||null}
  if(f.who)M.poss='u'; else if(f.oi)M.poss='o';
  if(f.goal==='u'&&f.t&&/corner court/.test(f.t))M.pcg=1;
  if(f.goal==='u'&&!M.fast){const sc=f.who?byId(f.who):null,cry=sc&&sc.id===S.hero&&sc.look&&sc.look.cele||'BUT !',nm=sc?first(sc):S.teams[0].name;
    if(f.t&&/corner court/.test(f.t)||M.noReplay){M.noReplay=false;celebrate(cry,nm);if(sc)tokCele(document.querySelector(`#toks [data-u="${S.lineup.indexOf(sc.id)}"]`),celebOf(sc))} else M.pendingReplay={cry,nm,title:f.t||'',key:sc?'u'+S.lineup.indexOf(sc.id):null}}
  if(f.goal==='o'&&!M.fast) flashBad();
  if(!M.fast&&f.goal==='u'&&STYL()){const sc=f.who?byId(f.who):null;
    if(!M.ciWin&&M.min>=MATCH_MIN-4&&M.dus===M.dthem&&sc&&ciOK(M)){M.ciWin=true;M.pendingCut={o:figOf(sc),txt:'BUT DE LA VICTOIRE !',line:`${first(sc)} : C’est pour l’équipe !`}}
    else if(sc&&sc.id===S.hero&&M.h.g===3&&!M.ciHat&&ciOK(M)){M.ciHat=true;M.pendingCut={o:figOf(sc),txt:'TRIPLÉ !!',line:`${first(sc)} : Et de trois !`}}}
  if(!M.fast){if(f.goal==='u'){cheer(2.5);setTimeout(()=>chantNow(true),1600);const sc=f.who?byId(f.who):null;SND.goal();if(sc&&sc.look&&sc.look.voice)setTimeout(()=>SND.playVoice(sc.look.voice),250);else SND.say(sc?`But de ${first(sc)} !`:'But !',true)}else if(f.goal==='o'){SND.oppGoal();SND.say(`But pour ${M.opp.name}.`,true)}else sndFrame(f)}
  if(f.t&&/[Cc]orner court pour/.test(f.t)){M.prevB=null;momAdd(M,f.t.includes(S.teams[0].name)?10:-10)}
  if(f.goal==='u'&&f.t&&/corner court/i.test(f.t))missionEv('pcGoal');
  if(f.goal==='u')momAdd(M,30);else if(f.goal==='o')momAdd(M,-30);else if(f.t&&/tire|frappe|arme son tir/.test(f.t))momAdd(M,f.oi?-5:5);
  if(f.b&&f.goal==null&&!/[Cc]orner court/.test(f.t||''))M.prevB=f.b;
  if(f.goal==='u')M.dus++; if(f.goal==='o')M.dthem++;
  if(M.dthem>M.dus)M.wasBehind=true; if(f.goal==='u'&&M.min>=MATCH_MIN-5&&M.dus===M.dthem+1)M.lateWin=true;
  if(f.t) say(f.min,isU8()?u8txt(f.t):f.t,f.c);
  if(f.t||f.goal)funnyFrame(M,f);
  if(!M.fast&&S.confetti&&f.goal==='u'&&!S.funny)confettiBurst();
  frameCallout(M,f);flashEv(M,f);
  M.shownMin=f.min; updateMatchView();
}
function loop(){
  const M=ui.match; if(!M||!M.running) return;
  if(M.eng&&M.q.length)M.engOn=false;
  if(!M.q.length){
    if(M.done) return;
    if(engLive(M)){engResume(M);return}
    if(subTime(M)){M.subDone=M.min;if(doAutoSubs(M)){syncMatchTokens();ui.timer=setTimeout(loop,BASE_MS*1.6*SPEEDS[ui.spd][1]);return}}
    const cu=M.capUses||0;
    if(!M.fast&&M.cap&&M.min!==HALF-1&&((M.min>=14&&cu===0)||(M.min>=36&&cu<2&&R()<.25))){const ci=M.capIdx||6,y=rint(30,70);M.min++;M.q=[
      {b:[48,y],t:`© ${M.cap.name}, le capitaine de ${M.opp.name}, récupère la balle et fonce !`,c:'',d:1,min:M.min,oi:ci},
      {b:circlePt(-1,y),t:`Le capitaine ${M.cap.name} entre dans notre cercle…`,c:'',d:.8,min:M.min,oi:ci,capGo:true}]}
    else{aiCoach(M);benchTick(M);flashTick(M);M.mom=(M.mom||0)*.9;const dq=decisiveCheck(M);M.q=dq||simMinute(M)}
  }
  const f=M.q.shift(); applyFrame(M,f);
  if(f.end){M.running=false;finalize(M);return}
  if(f.half){ostyleHalf(M);M.running=false;ui.timer=setTimeout(()=>openBreak('half'),900);return}
  if(f.t&&/entre dans notre cercle|[Cc]orner court pour (?!Grez)/.test(f.t)&&!(f.t.includes(S.teams[0].name)&&/[Cc]orner court pour/.test(f.t)))M.oc=(M.oc||0)+1;
  if(!M.fast&&M.cap&&f.t&&/entre dans notre cercle/.test(f.t)&&!M.done&&(f.capGo||(M.oc>=3&&(M.capUses||0)<(M.special==='boss'?3:2)))){M.oc=0;M.capUses++;M.running=false;M.q.forEach(x=>{if(x.goal==='o')M.them--;if(x.goal==='u'){M.us--;const i=M.scorers.lastIndexOf(x.who);if(i>=0)M.scorers.splice(i,1)}});M.q=[];setTimeout(()=>rivalSpecial(M),500);return}
  const free=!M.fast&&M.running&&!ui.hm&&!STK&&!document.querySelector('.micro,.cutin,.actfx,#sheet,.chain,.replay,.taunt,.odd');
  if(free&&M.cap&&!M.tauntDone&&M.min>=8&&M.min<=35&&R()<.06){M.tauntDone=true;taunt(M)}
  else if(free&&!M.oddDone&&M.min>=5&&M.min<MATCH_MIN-5&&R()<.012){M.oddDone=true;oddEvent(M);return}
  else if(free&&M.min-(M.microMin??-9)>=5&&M.min>2&&R()<.07){M.microMin=M.min;microEvent(M)}
  if(f.stroke&&!M.fast){M.running=false;setTimeout(()=>openStroke(M,f.stroke,f.who,f.oi),600);return}
  if(M.pendingCut){const pc=M.pendingCut;M.pendingCut=null;M.pendingReplay=null;M.running=false;M.ci=(M.ci||0)+1;setTimeout(()=>cutIn(pc.o,true,pc.line,()=>{celebrate(pc.txt.replace(/ !+$/,' !'),'');if(ui.match===M&&!M.done){M.running=true;ui.timer=setTimeout(loop,900)}},{only:[0,2,3],onoD:pc.txt}),700);return}
  if(M.pendingReplay){const r=M.pendingReplay;M.pendingReplay=null;M.running=false;M.rec=true;
    setTimeout(()=>{M.rec=false;playReplay({dir:1,roster:rosterMain(),title:r.title,scorerKey:r.key,gkKey:isU8()?null:'o0'},()=>{celebrate(r.cry,r.nm);if(r.key){const R=rosterMain()[r.key];tokCele(document.querySelector(`#toks [data-u="${r.key.slice(1)}"]`),R&&R.celeb)}snapReset();if(ui.match===M&&!M.done){M.running=true;ui.timer=setTimeout(loop,900)}})},950);return}
  if(f.heroMoment){M.running=false;openHero(f);return}
  if(f.pcEvent){M.running=false;openPC(f);return}
  if(reboundCheck(M,f))return;
  ui.timer=setTimeout(loop,BASE_MS*f.d*SPEEDS[ui.spd][1]*(L3.on?1.3:1));
}
function finishFast(){
  const M=ui.match; clearTimeout(ui.timer); M.running=false; M.fast=true; M.engOn=false; closeModal(); closeSheet();
  if(PCG){pcAutoScore(M,PCG.side);PCG=null}
  M.q.filter(x=>x.pcEvent).forEach(x=>pcAutoScore(M,x.pcEvent));
  M.q=M.q.filter(x=>!x.heroMoment&&!x.pcEvent);
  while(!M.done){if(subTime(M)){M.subDone=M.min;doAutoSubs(M)} const F=simMinute(M);if(F.some(x=>x.goal==='u'&&/corner court/.test(x.t||'')))M.pcg=1}
  M.fast=true; M.q=[]; M.dus=M.us; M.dthem=M.them; M.shownMin=MATCH_MIN; M.ball=[50,50]; M.who=M.oi=null;
  say(MATCH_MIN,`Coup de sifflet final : ${M.us} - ${M.them} !`,'info');
  updateMatchView(); finalize(M);
}
function finalize(M){
  if(M.cup&&M.us===M.them&&M.so==null&&!M.finalized&&M.special!=='coop'&&M.special!=='tour'&&M.special!=='dream'&&M.special!=='daily'&&M.special!=='cartrial'){
    if(M.fast){M.so=R()<.5?0:1;M.soScore=M.so===0?'4-3':'3-4'}
    else{setTimeout(()=>openShootout({mode:'cpu',title:M.special?`${M.special==='euro'?'Coupe d’Europe':M.special==='world'?'Mondial des clubs':M.special==='school'?'Tournoi des écoles':M.special==='dream'?'Match des étoiles':'Défi du Boss'} · tirs au but`:`Coupe · ${CUPN[M.cupStage]} · tirs au but`,teams:[soTeamSave(S),soTeamAI(M.opp)],
      onEnd:(w,a,b)=>{M.so=w;M.soScore=`${a}-${b}`;if(w===0)unlock('so_win');closeModal();M.fast=true;finalize(M)}}),1400);return}
  }
  if(M.finalized) return; M.finalized=true;
  const f=M.f; if(!M.cup){ if(M.home){f.hs=M.us;f.as=M.them}else{f.hs=M.them;f.as=M.us}
  for(const g of S.fixtures[S.round]) if(g!==f&&g.hs===null){const H=team(g.h),A=team(g.a);g.hs=quickGoals(H.att*1.03,A.def,A.gk);g.as=quickGoals(A.att,H.def,H.gk)} }
  const cnt={}; M.scorers.forEach(id=>{cnt[id]=(cnt[id]||0)+1;byId(id).goals++});
  Object.entries(M.played).forEach(([id,m])=>byId(id).mins+=m);
  S.squad.forEach(id=>{const p=byId(id);p.apps++;p.hist.push({r:M.cup?'C':S.round+1,opp:M.opp.name,min:M.played[id]||0,g:cnt[id]||0,res:M.us>M.them?'V':M.us<M.them?'D':'N'})});
  let motm=null,best=-1; Object.entries(M.played).forEach(([id,m])=>{if(m<12)return;const p=byId(id),s=(cnt[id]||0)*3+ovr(p)/25+R()*2;if(s>best){best=s;motm=p}});
  const res=M.us>M.them?'Victoire':M.us<M.them?'Défaite':'Match nul';
  const scorers=Object.entries(cnt).map(([id,n])=>byId(id).name+(n>1?` ×${n}`:'')).join(', ');
  if(motm)motm.motm++;
  let heroRes=null;
  if(S.heroMode&&S.hero&&M.played[S.hero]){const H=heroP(),h=M.h;h.g=cnt[S.hero]||0;const note=heroNote(h),objOk=M.obj&&h[M.obj]>=OBJ[M.obj][1];
    const gain=15+h.g*20+h.a*15+h.rec*6+(h.sv||0)*6+h.ok*5+(objOk?40:0), before=lvlOf(H);H.xp=(H.xp||0)+gain;H.ast=(H.ast||0)+h.a;
    const up=lvlOf(H)-before;H.pts=(H.pts||0)+up;{const L2=lvlOf(H);Object.values(GESTES).forEach(g=>{if(g.lv>before&&g.lv<=L2&&!M.fast)setTimeout(()=>toast(`🏑 Nouveau geste débloqué : ${g.ic} ${g.n} !`),3200)})}heroRes={note,obj:objOk,gain,up,h:{...h}}}
  const cupWin=M.cup&&(M.us>M.them||(M.us===M.them&&M.so===0));
  S.last={txt:`${M.special?`${{euro:'Coupe d’Europe',world:'Mondial des clubs',school:'Tournoi des écoles',boss:'Défi du Boss',dream:'Match des étoiles',coop:'Match des frères',daily:'Défi du jour',nat:'Sélection nationale',cartrial:'Match d’essai',tour:'Tournée mondiale'}[M.special]||'Match spécial'} : ${cupWin?'victoire':'défaite'} ·`:M.cup?`Coupe (${CUPN[M.cupStage].toLowerCase()}) : ${cupWin?'qualifiés':'éliminés'} ·`:res} ${M.us} - ${M.them}${M.soScore?` (t.a.b. ${M.soScore})`:''} contre ${M.opp.name}`,scorers,motm:motm?motm.name:null,hero:heroRes};
  S.players.forEach(p=>p.energy=Math.min(100,p.energy+24));
  if(S.heroMode&&heroRes){S.heroNotes=(S.heroNotes||[]);S.heroNotes.push(heroRes.note)}
  {const won=M.us>M.them||(M.cup&&M.us===M.them&&M.so===0);if(won)missionEv('win');if(M.them===0)missionEv('clean');if(M.us>=3)missionEv('goals3');if(S.heroMode&&S.hero&&(cnt[S.hero]||0)>0)missionEv('heroGoal');if(Object.values(M.played).filter(x=>x>0).length>=11)missionEv('allplay')}
  injAfterMatch(M);benchAfter(M);
  if(!M.cup&&S.mystery&&S.mystery.season===S.season&&!S.mystery.solved&&S.round%2===0)mysteryClue();
  {const wonC=M.us>M.them||(M.cup&&M.us===M.them&&M.so===0),cc=coinsAfter(M,wonC);if(!M.fast)setTimeout(()=>toast(`🪙 +${cc} pièces`),2200);if(S.heroMode&&S.hero&&(cnt[S.hero]||0)>0)chestAdd(5*(cnt[S.hero]||0));if(wonC&&R()<.35){const pd=partDrop();if(pd&&!M.fast)setTimeout(()=>toast(`🛠️ Nouvelle pièce pour l’atelier : ${pd} !`),3400)}}
  {const won=M.us>M.them||(M.cup&&M.us===M.them&&M.so===0);if(won||(M.us===M.them&&R()<.5)){S.packs=(S.packs||0)+(M.special&&won?2:1);if(!M.fast)setTimeout(()=>toast(`🎁 ${M.special&&won?'2 pochettes':'Une pochette'} de cartes gagnée${M.special&&won?'s':''} !`),1600)}
   if(!M.fast&&R()<.18)setTimeout(()=>toast(pick(HINTS)),3200)}
  if(S.heroMode&&S.hero&&(M.played[S.hero]||0)>=20)S.players.forEach(p=>{if(p.id===S.hero)return;if((M.played[p.id]||0)>=20)affAdd(p.id,2);else if(!S.squad.includes(p.id))affAdd(p.id,-1)});
  if(M.cap){const R0=riv(M.opp.id);R0._st0=rivStage(R0);const res=M.us>M.them?'w':M.us<M.them?'l':'d';R0.lastRes=res;if(res!=='d')R0.hold=res==='w'?'u':'o';if(res==='w'&&!(S.rivCards||{})[M.opp.id]){S.rivCards={...(S.rivCards||{}),[M.opp.id]:true};setTimeout(()=>toast(`🃏 Carte du capitaine ${M.cap.name} gagnée !`),1200)}if(!M.fast)S.rivPost={id:M.opp.id,res};R0.m++;if(M.us>M.them)R0.w++;else if(M.us<M.them)R0.l++;else R0.d++;R0.heat=Math.min(100,R0.heat+8);if(!M.fast)toast(`⚔️ ${M.cap.name} : « ${M.us>M.them?'La prochaine fois, ce sera différent !':M.us<M.them?'Je te l’avais dit !':'On se reverra…'} »`)}
  matchBadges(M,cnt); checkCards(false); presAfterMatch(M); moralAfterMatch(M,cnt,motm); storyAfterMatch(M,cnt); try{carAfterMatch(M,cnt,motm,heroRes)}catch(e){console.warn(e)} try{uqAfterMatch(M,heroRes,motm)}catch(e){console.warn(e)} try{fpAfterMatch(M)}catch(e){console.warn(e)}
  {const d=M.us-M.them;if(d>0&&(!S.bigWin||d>S.bigWin.us-S.bigWin.them))S.bigWin={us:M.us,them:M.them,opp:M.opp.name,s:S.season};S.bestStreak=Math.max(S.bestStreak||0,S.unbeaten||0)} try{progPush(M.cup?'C':'J'+(S.round+1))}catch(e){}
  if(M.special) specialAdvance(M,cupWin); else if(M.cup) cupAdvance(cupWin); else { S.round++; S.trained=false; S.trainMsg=null; checkSeasonEnd(); }
  if(!M.cup) natCheckInvite();
  try{S.gazettes=S.gazettes||[];S.gazettes.push(buildGazette(M,cnt,motm,heroRes,cupWin));if(S.gazettes.length>20)S.gazettes.shift()}catch(e){}
  try{chatAfterMatch(M,cnt,motm)}catch(e){}
  save();
  setTimeout(()=>showEnd(M,scorers,motm),M.fast?0:1200);
}
function renderMatch(){
  const M=ui.match, me=S.teams[0], o=M.opp;
  $('#app').innerHTML=`<div class="mview"><div class="mmain">
   <div class="board"><div class="tm">${crestHTML(me)}<span class="tn">${esc(me.name)}</span></div><div class="sc" id="score">0 - 0</div><div class="tm"><span class="tn">${esc(o.name)}</span>${crestHTML(o)}</div><div class="clk" id="clock">0’</div>${ui.match?'<button class="sndb" data-act="shout" aria-label="Crier">📣</button>':''}${S.combi&&S.combi.length&&ui.match?'<button class="sndb" data-act="combi" aria-label="Combinaison">📋</button>':''}<button class="sndb" data-act="cam3" ${L3.on?'':'hidden'} aria-label="Changer de caméra">${CAMS[L3.mode][0]}</button>${S.pilot!==false&&S.engine!=='classic'?'<button class="sndb" data-act="fsm" aria-label="Mode manette plein écran">🎮</button>':''}${SR&&S.pilot!==false?`<button class="sndb vcb" data-act="vctog" aria-label="Commandes vocales">${S.voiceCtl?'🎙️':'🔇'}</button>`:''}<button class="sndb" data-act="v3" aria-label="Vue 3D ou 2D">${L3.on?'2D':'3D'}</button>${sndBtnHTML()}</div>
   <div class="mstats" id="stats"></div>${momHTML()}<div class="flashc" id="flashc"></div>
   ${heroOn()?`<div class="herohud"><span>⭐ ${esc(first(heroP()))}</span>${S.pilot!==false&&S.engine!=='classic'?'<span id="pilc">🎮 <b>0</b></span>':''}${specHud(M)}${capHud(M)}${ostyleHTML(M)}${callHTML()}</div>`:`<div class="herohud">${capHud(M)}${ostyleHTML(M)}</div>`}
   <div class="cwrap"><div class="pitch rot" id="mpitch"><div class="cam" id="cam">${pitchSVG()}<div id="toks"></div><div class="ball" id="ball" style="left:50%;top:50%"></div></div></div></div>
   <ol class="feed ticker" id="ticker">${M.feed.slice(0,3).map(feedItem).join('')}</ol>
   <div class="orders" id="orders">${ordersHTML()}</div>
   <div class="mctl">
     <button class="btn blue" data-act="pause">Changer</button>
     <button class="btn" data-act="timeout" id="toBtn">Temps mort</button>
     <button class="btn" data-act="speedcycle" id="speedBtn">${SPEEDS[ui.spd][0]}</button>
     <button class="btn" data-act="fast">⏩ Résultat</button>
   </div></div>
   <div class="panel mside"><h2>Le match en direct</h2><ol class="feed" id="feed">${M.feed.map(feedItem).join('')}</ol></div></div>`;
  buildTokens(); updateMatchView(); l3Set(L3.on);
  FS.off=false;setTimeout(fsAuto,400);
}
const MV={els:[],ball:null,raf:0,last:0};
/* placement logique : le bloc suit la balle, l'équipe qui a la balle s'étale et monte,
   l'autre se resserre et recule, le plus proche presse le porteur */
function teamTargets(M){
  const [bx,by]=M.ball, pos={}, pu=M.poss==='u', po=M.poss==='o';
  slots().forEach(([role,x,y],i)=>{
    if(role==='G'){pos['u'+i]=[clamp(x+(bx<25?2:0),3,9),clamp(50+(by-50)*.3,38,62)];return}
    const lim={D:pu?[14,56]:[14,42],M:pu?[26,76]:[14,60],A:pu?[42,93]:[30,78]}[role];
    pos['u'+i]=[clamp(x+(bx-45)*(pu?.5:.38)+(pu?7:-4),lim[0],lim[1]),clamp(y+(by-y)*(pu?.1:.32),6,94)];
  });
  oSlots().forEach(([role,x,y],i)=>{
    const ox=100-x;
    if(role==='G'){pos['o'+i]=[clamp(ox-(bx>75?2:0),91,97),clamp(50+(by-50)*.3,38,62)];return}
    const lim={D:po?[44,86]:[58,86],M:po?[24,74]:[40,86],A:po?[7,58]:[22,70]}[role];
    pos['o'+i]=[clamp(ox+(bx-55)*(po?.5:.38)-(po?7:-4),lim[0],lim[1]),clamp(y+(by-y)*(po?.1:.32),6,94)];
  });
  if(M.who){const i=S.lineup.indexOf(M.who);if(i>=0)pos['u'+i]=[bx-1.8,by]}
  if(M.oi!=null&&M.oi>=0)pos['o'+M.oi]=[bx+1.8,by];
  let press=null;
  const near=pref=>{let best=null,bd=1e9;Object.entries(pos).forEach(([k,[x,y]])=>{if(!k.startsWith(pref)||(k===pref+'0'&&!isU8()))return;const d=Math.hypot(x-bx,y-by);if(d<bd){bd=d;best=k}});return best};
  if(M.who||pu){press=near('o');if(press){const [x,y]=pos[press];pos[press]=[x+(bx+4-x)*.75,y+(by-y)*.75]}}
  else if(M.oi!=null||po){press=near('u');if(press){const [x,y]=pos[press];pos[press]=[x+(bx-4-x)*.75,y+(by-y)*.75]}}
  return {pos,press};
}
function buildTokens(){
  L3.roster=null;
  const M=ui.match; if(!$('#toks')) return;
  const opp=oSlots().map(([r,x,y],i)=>{const isC=M.cap&&i===M.capIdx;return `<div class="tok opp${i===0&&!isU8()?' ogk':''}${isC?' cap':''}" data-o="${i}" style="left:${px(100-x)}%;top:${py(y)}%;--d:${(i*.07).toFixed(2)}s">${figTok(isC?{color:M.opp.color,num:M.cap.num,gk:false,seed:M.cap.seed,look:M.cap.look,flip:true}:{color:M.opp.color,num:i===0?1:M.oppNums[i-1],gk:i===0&&!isU8(),seed:'o'+i+M.opp.name,flip:true})}${isC?`<span class="nm capnm">© ${esc(M.cap.name)}</span>`:''}</div>`}).join('');
  const us=slots().map(([role,x,y],i)=>{const p=byId(S.lineup[i]);return `<div class="tok${role==='G'?' gk':''}${p.id===S.hero&&S.heroMode?' star':''}" data-u="${i}" style="left:${px(x)}%;top:${py(y)}%;--d:${(i*.09).toFixed(2)}s">${figTok({...figOf(p),gk:role==='G'})}<span class="nm">${p.id===S.hero&&S.heroMode?'⭐ ':''}${esc(first(p))}</span></div>`}).join('');
  $('#toks').innerHTML=opp+us;
  MV.els=[...document.querySelectorAll('#toks .tok')].map(el=>{const x=parseFloat(el.style.left),y=parseFloat(el.style.top);return {el,x,y,tx:x,ty:y,ph:R()*6.3,g:el.classList.contains('gk')||el.classList.contains('ogk')}});
  const b=$('#ball'); if(!MV.ball||MV.ball.el!==b){MV.ball={el:b,x:50,y:50,tx:50,ty:50}}
  if(!MV.raf){MV.last=performance.now();MV.raf=requestAnimationFrame(animate)}
}
function animate(t){
  const dt=Math.min(.05,Math.max(0,(t-MV.last)/1000));MV.last=t;
  if(!ui.match||!MV.ball||!document.body.contains(MV.ball.el)){MV.raf=0;return}
  const sp=1/(SPEEDS[ui.spd][1]*(L3.on?1.3:1)), kP=1-Math.exp(-dt*2.2*sp), kB=1-Math.exp(-dt*(L3.on?2.6:4)*sp), amp=ui.match.running?1:.35;
  if(typeof vcTick==='function')vcTick();
  const ENG=!!(ui.match.eng&&ui.match.engOn&&ui.match.running&&!ui.match.fast);if(ENG)engStep(ui.match,dt*tvSlowK());
  MV.els.forEach(m=>{if(ENG){const ox=m.x,oy=m.y;m.x=m.tx;m.y=m.ty;m.vx=(m.x-ox)/Math.max(dt,.004);m.vy=(m.y-oy)/Math.max(dt,.004);m.spd=Math.hypot(m.vx,m.vy);const mv=m.spd>1.2;if(mv!==m.mv){m.mv=mv;m.el.classList.toggle('mv',mv)}if(!L3.on){m.el.style.left=m.x+'%';m.el.style.top=m.y+'%';}return}const far=Math.hypot(m.tx-m.x,m.ty-m.y),K=(m.fast?(far>8?40:18):9)*sp*sp,Cd=2*Math.sqrt(K);m.vx=(m.vx||0)+((m.tx-m.x)*K-(m.vx||0)*Cd)*dt;m.vy=(m.vy||0)+((m.ty-m.y)*K-(m.vy||0)*Cd)*dt;{const v=Math.hypot(m.vx,m.vy),mx=(m.fast?(far>8?40:22):12)*sp;if(v>mx){m.vx*=mx/v;m.vy*=mx/v}}m.x+=m.vx*dt;m.y+=m.vy*dt;m.spd=Math.hypot(m.vx,m.vy);
    const mv=m.spd>1.6&&amp>.5; if(mv!==m.mv){m.mv=mv;m.el.classList.toggle('mv',mv)}
    const w=(m.g?.2:.5)*amp;
    if(!L3.on){m.el.style.left=(m.x+Math.sin(t/900+m.ph)*.5*w)+'%';m.el.style.top=(m.y+Math.cos(t/1150+m.ph*1.3)*.7*w)+'%'}});
  const hEl=MV.els.find(m=>m.el.classList.contains('star')), camOn=ui.cam&&hEl&&heroOn(), z=camOn?1.75:1;
  let cx=0,cy=0; if(camOn){cx=clamp(50-hEl.x*z,(1-z)*100,0);cy=clamp(50-hEl.y*z,(1-z)*100,0)}
  MV.cz=(MV.cz||1)+(z-(MV.cz||1))*kP;MV.cx=(MV.cx||0)+(cx-(MV.cx||0))*kP;MV.cy=(MV.cy||0)+(cy-(MV.cy||0))*kP;
  const cam=$('#cam'); if(cam) cam.style.transform=`translate(${MV.cx}%,${MV.cy}%) scale(${MV.cz})`;
  if(ui.match&&(ui.match.running||ui.match.rec)) snapPush(t,MV.els,MV.ball);
  const b=MV.ball, M0=ui.match; let bt=[b.tx,b.ty], ck=null;
  if(!M0.free){let ce=null;if(M0.who){const i=S.lineup.indexOf(M0.who);ce=MV.els.find(m=>m.el.dataset.u==i)}else if(M0.oi)ce=MV.els.find(m=>m.el.dataset.o==M0.oi);
    if(ce&&Math.hypot(ce.x-b.tx,ce.y-b.ty)<7){const d=ce.el.dataset.u!=null?1:-1,v=Math.hypot(ce.vx||0,ce.vy||0),ux=v>1.6?ce.vx/v:d,uy=v>1.6?ce.vy/v:0;bt=[ce.x+ux*1.9,ce.y+uy*1.9+.6+(ce.mv?Math.sin(t/170)*.5:0)];ck=ce}}
  if(ck&&M0.running&&!M0.fast&&!ENG){ck.tx=clamp(ck.tx+(ck.el.dataset.u!=null?1:-1)*dt*.9*sp,5,95)}
  const kk=ck&&b.carrier===ck?1-Math.exp(-dt*(L3.on?10:16)):kB; b.carrier=ck; if(ENG){b.x=b.tx;b.y=b.ty}else{b.x+=(bt[0]-b.x)*kk;b.y+=(bt[1]-b.y)*kk}if(!L3.on){b.el.style.left=b.x+'%';b.el.style.top=b.y+'%'};
  if(L3.on){const mp=$('#mpitch');if(mp&&mp.parentElement){if(!L3.roster){L3.roster=rosterMain();Object.values(L3.roster).forEach(r=>shPrewarm(r.o))}live3D(mp.parentElement,t,MV.els,b,L3.roster,M0)}}
  MV.raf=requestAnimationFrame(animate);
}
function syncMatchTokens(){buildTokens();updateMatchView()}
function updateMatchView(){
  const M=ui.match; if(!$('#score')) return;
  $('#score').textContent=`${M.dus} - ${M.dthem}`;
  const m=M.shownMin||0, u=M.st.u, o=M.st.o;
  $('#clock').textContent=m>=MATCH_MIN?'Fin':`${m}’ · ${m<HALF?'1re':'2e'} MT`;
  $('#stats').innerHTML=`<span>Tirs <b>${u.sh} - ${o.sh}</b></span><span>PC <b>${u.pc} - ${o.pc}</b></span><span>Fautes <b>${u.f} - ${o.f}</b></span><span>Cartons <b>${u.c} - ${o.c}</b></span>${M.pen.u>0?'<span class="pen">On joue à 7 !</span>':''}${M.pen.o>0?`<span class="pen">${esc(M.opp.name)} joue à 7 !</span>`:''}`;
  const to=$('#toBtn'); if(to){to.disabled=M.to||m>=MATCH_MIN-5;to.textContent=M.to?'Temps mort utilisé':'Temps mort'}
  const [bx,by]=M.ball, shift=(bx-50)*.2;
  if(MV.ball&&!(M.eng&&M.engOn)){MV.ball.tx=px(bx);MV.ball.ty=py(by)}
  const T=teamTargets(M);
  MV.els.forEach(mv=>{const el=mv.el,isU=el.dataset.u!==undefined,i=+(isU?el.dataset.u:el.dataset.o),k=(isU?'u':'o')+i;
    let c=false;
    if(isU){const p=byId(S.lineup[i]);c=M.who===p.id;el.style.setProperty('--ring',p.energy<45?'var(--hot)':p.energy<70?'var(--ball)':'#fff')}
    else c=M.oi===i;
    if(!(M.eng&&(M.engOn||M.engHold))){const [nx,ny]=T.pos[k]; mv.tx=px(nx);mv.ty=py(ny);mv.fast=c||T.press===k}el.classList.toggle('sel',c)});
  const mp=$('#mpitch'); if(mp) mp.classList.toggle('run',!!M.running);
  ordersRefresh(false); specHudRefresh(M); momRefresh(M); benchRefresh(M); flashRefresh(M); callRefresh(M); {const k=M.ostyle+(M.ostyle&&OSTY[M.ostyle].cnt(M));if(M._osk!==k){M._osk=k;ostyleRefresh(M)}}
  if(M.running&&(bx>80)&&R()<.015) chantNow(false);
  SND.crowd(!M.done,M.running?(bx>75||bx<25?1:.35):.15);
  const ls=$('#liveStyle'); if(ls) ls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.style));
}
function openBreak(kind){
  const M=ui.match; clearTimeout(ui.timer); M.running=false; ui.pick=null;
  const title=kind==='half'?`Mi-temps · ${M.dus} - ${M.dthem}`:kind==='to'?'Temps mort':`Pause · ${M.shownMin||0}’`;
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box fit" role="dialog" aria-modal="true" aria-label="Changements"><div class="row" style="justify-content:space-between;flex:none"><h2 style="font-size:22px">${esc(title)}</h2><button class="btn go" data-act="resume">Reprendre ▶</button></div>
   ${kind==='to'?'<p class="hint" style="margin:4px 0;flex:none">Tes joueurs sont remotivés pendant quelques minutes !</p>':''}<div id="editor">${subsEditor()}</div></div>`;
}
function subsEditor(){
  const bench=S.squad.filter(id=>!S.lineup.includes(id)).map(byId);
  const en=e=>e>=70?'en-hi':e>=45?'en-mid':'en-lo';
  const opt=(o,cur,lab)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k===cur?' selected':''}>${esc(lab?lab(v):v.name)}</option>`).join('');
  return `${ui.msg?`<div class="msg">${esc(ui.msg)}</div>`:''}
   <div class="cwrap"><div class="pitch rot">${pitchSVG()}${slots().map((_,i)=>tokenHTML(i)).join('')}</div></div>
   <p class="hint" style="margin:4px 0;flex:none">Touche un joueur sur le terrain, puis un remplaçant.</p>
   <div class="bench">${bench.map(p=>{const sel=ui.pick&&ui.pick.t==='pl'&&ui.pick.id===p.id;return `<button class="bchip${sel?' sel':''}" data-act="pl" data-id="${p.id}"><span class="pos ${p.pos}">${p.pos}</span><span><b>${esc(first(p))}</b><small class="${en(p.energy)}">⚡${Math.round(p.energy)}% ${moralEm(moralOf(p))}</small></span></button>`}).join('')||'<span class="hint">Personne sur le banc</span>'}</div>
   <div class="sets">
    <label>Formation<select data-set="form">${opt(FORMS,S.form,v=>v.name+' '+v.desc)}</select></label>
    <label>Style<select data-set="style">${opt(STYLES,S.style)}</select></label>
    <label>Pressing<select data-set="press">${opt(PRESS,S.press)}</select></label>
    <label>Changements auto<select data-set="autoSub">${opt(AUTOSUB,S.autoSub,v=>v[0])}</select></label>
   </div>`;
}
function closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML=''}
function showEnd(M,scorers,motm){
  const m=$('#modal'); m.hidden=false; SND.crowd(false);
  {const cw=M.cup?(M.us>M.them||(M.us===M.them&&M.so===0)):null,me=S.teams[0].name;
   SND.say(M.cup?(cw?`${me} se qualifie !`:`${me} est éliminé.`):M.us>M.them?`C'est terminé ! Victoire de ${me}, ${M.us} à ${M.them} !`:M.us<M.them?`C'est terminé. Défaite ${M.us} à ${M.them}.`:`Match nul, ${M.us} partout.`,true);
   if(M.us>M.them||cw)SND.fanfare(M.cup&&M.cupStage===2)}
  if(M.cup&&M.cupStage===2&&S.cup&&S.cup.won) setTimeout(()=>celebrate('COUPE !',S.teams[0].name),300);
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Résultat">
   ${M.special==='nat'?natEndHTML(M):M.special==='daily'?`<p class="hint" style="margin:0">📅 Défi du jour · ${esc(M.daily?dailyText(M.daily):'')}</p>`:M.cup?`<p class="hint" style="margin:0">🏆 Coupe · ${CUPN[M.cupStage]}${M.soScore?` · tirs au but ${M.soScore}`:''}</p>`:''}
   <h2 style="font-size:32px">${M.special==='nat'&&M.natInfo?(M.natInfo.win?(M.natInfo.st==='final'?'🥇 Champions !':'🎉 Victoire de la Belgique !'):'Défaite… on apprend !'):M.special==='daily'?(M.dailyOk?'✅ Défi réussi !':'❌ Défi raté… retente ta chance !'):M.cup?((M.us>M.them||(M.us===M.them&&M.so===0))?(M.cupStage===2?'🏆 Coupe gagnée !':'🎉 Qualifiés !'):'Éliminés… on apprend !'):M.us>M.them?'🎉 Victoire !':M.us<M.them?'Défaite, on apprend !':'Match nul !'}</h2>
   <div class="bigscore">${M.us} - ${M.them}</div><p style="margin:0">contre ${esc(M.opp.name)}</p>
   ${scorers?`<p class="hint">Buts : ${esc(scorers)}</p>`:''}
   <table class="tbl" style="margin:12px 0"><tbody>${[['Tirs','sh'],['Corners courts','pc'],['Fautes','f'],['Cartons','c']].map(([l,k])=>`<tr><td style="text-align:left">${M.st.u[k]}</td><td style="text-align:center">${l}</td><td>${M.st.o[k]}</td></tr>`).join('')}</tbody></table>
   ${S.last.hero?`<div class="herohud" style="display:block;text-align:left"><b>⭐ ${esc(first(heroP()))} : note ${S.last.hero.note}/10</b><br>${S.last.hero.h.g} but(s) · ${S.last.hero.h.a} passe(s) décisive(s) · ${S.last.hero.h.rec} récupération(s)${S.last.hero.h.sv?` · ${S.last.hero.h.sv} arrêt(s)`:''} · ${S.last.hero.h.ok}/${S.last.hero.h.ok+S.last.hero.h.ko} actions réussies<br>Objectif « ${OBJ[M.obj][0]} » : ${S.last.hero.obj?'réussi ✔':'raté'} · +${S.last.hero.gain} XP${S.last.hero.up?` · 🎉 Niveau ${lvlOf(heroP())} !`:''}</div>`:''}
   ${M.natInfo?(M.natInfo.nextSt==='done'?`<p style="font-size:22px;font-weight:800;margin:6px 0">${esc(M.natInfo.medal)}</p>`:`<p><b>Prochain match : ${M.natInfo.nextSt==='final'?'la finale':'le match pour la 3e place'} contre ${M.natInfo.next.f} ${esc(M.natInfo.next.n)}</b> (bandeau 🇧🇪 sur la page du club)</p>`):''}${pchEndHTML(M)}${skAvail()?`<p class="hint" style="margin:4px 0 0">🌳 <b>${skAvail()} point${skAvail()>1?'s':''} de compétence</b> à placer (Mon joueur → Compétences) !</p>`:''}${M.adaptMsg?`<p class="hint">${M.adaptMsg}</p>`:''}${motm?`<p><b>⭐ Joueur du match : ${esc(motm.name)}</b></p>`:''}
   <p class="hint">Serrez-vous la main, et n’oublie pas l’entraînement de la semaine !</p>
   <button class="btn blue" data-act="gazgo" style="margin-bottom:10px">📰 Lire la Gazette</button>
   <div class="row" style="justify-content:center"><button class="btn go" data-act="endmatch" data-v="train">Aller à l’entraînement</button><button class="btn" data-act="endmatch" data-v="club">Retour au club</button></div></div>`;
}

