/* ---------- sélection nationale : Tournoi des 4 nations ---------- */
const NATS=[
 {n:'Pays-Bas',f:'🇳🇱',c:'#FF6F00',s:76,names:['Daan','Sem','Levi','Finn','Milan','Jesse','Bram','Thijs','Luuk','Sven','Ruben','Jens']},
 {n:'Allemagne',f:'🇩🇪',c:'#2b2b2b',s:74,names:['Paul','Felix','Jonas','Lukas','Elias','Ben','Emil','Anton','Moritz','Jakob','Karl','Theo']},
 {n:'Angleterre',f:'🏴',c:'#1d3c8f',s:72,names:['Oliver','George','Harry','Jack','Charlie','Freddie','Alfie','Oscar','Archie','Henry','Toby','Ollie']},
 {n:'Espagne',f:'🇪🇸',c:'#E0A800',s:70,names:['Mateo','Martín','Pablo','Álvaro','Adrián','Manuel','Mario','Diego','Iker','Marco','Javier','Bruno']}];
const NAT_POS=['G','D','D','D','D','M','M','M','M','A','A','A'];
const natTh=()=>catOf()==='U10'?62:66;
function natGen(prefix,names,base,cat){
  const nm=shuffle(names),nums=shuffle([...Array(22)].map((_,i)=>i+2)).filter(n=>n!==1);
  return NAT_POS.map((pos,i)=>{const b=base+rint(-4,4)-(cat==='U10'?6:0),bias={G:{def:12},D:{def:9,vit:2},M:{tech:8,vit:4},A:{att:10,vit:5}}[pos],st=k=>clamp(b+rint(-5,5)+(bias[k]||0)-8,35,92);
    return {id:prefix+i,name:nm[i%nm.length],num:pos==='G'?1:nums[i],pos,att:st('att'),def:st('def'),vit:st('vit'),tech:st('tech'),energy:100,goals:0,mins:0,apps:0}});
}
function natSquad(){
  const H=heroP(), own=S.players.filter(p=>p.id!==H.id&&!p.trial).sort((a,b)=>ovr(b)-ovr(a)).slice(0,3), picks=[H,...own].map(p=>({...JSON.parse(JSON.stringify(p)),energy:100}));
  const need=[...NAT_POS]; picks.forEach(p=>{const i=need.indexOf(p.pos);if(i>=0)need.splice(i,1);else need.splice(need.findIndex(x=>x!=='G'),1)});
  const base=clamp(ovr(H)+2,55,85), gen=natGen('nb',NAMES,base+8,catOf());
  const others=need.map((pos,i)=>{const g=gen.find(x=>x.pos===pos&&!x.used)||gen[i];g.used=true;const club=pick(CLUBS.filter(c=>c[0]!==S.teams[0].name))[0];return {...g,id:'nb'+i,pos,club,name:g.name}});
  return picks.concat(others);
}
function natTeamObj(players,hero,name,flag,color){const T={slot:null,cat:catOf(),name,label:`${flag} ${name}`,color,players,hero,pc:null,sc:0,scorers:[],ok:0,ko:0,mins:{}};T.lineup=duoLineup(T);T.squad=T.lineup.concat(players.filter(p=>!T.lineup.includes(p.id)).map(p=>p.id)).slice(0,12);return T}
function natCheckInvite(){if(catOf()==='U8')return;
  if(!S.heroMode||!heroP()||(S.nat&&S.nat.season===S.season)) return;
  const H=heroP(); if(S.round<5||(ovr(H)<natTh()&&lvlOf(H)<5)) return;
  const idx=shuffle([0,1,2,3]);
  S.nat={season:S.season,status:'semi',semi:idx[0],others:[idx[1],idx[2],idx[3]],squad:natSquad().map(p=>p.id.startsWith('nb')?p:{id:p.id}),log:[],medal:null};
  toast(`🇧🇪 ${first(H)} est convoqué en sélection nationale !`); SND.fanfare(true); SND.say(`${first(H)} est convoqué en sélection nationale !`,true);
}
function natPlayers(){const H=heroP();return S.nat.squad.map(x=>x.id.startsWith('nb')?{...x,energy:100}:{...JSON.parse(JSON.stringify(byId(x.id)||H)),energy:100})}
function natBanner(){const N=S.nat;if(!N||N.season!==S.season||N.status==='done'&&N.seen)return '';
  return `<div class="natban"><div><b>🇧🇪 Sélection nationale</b><span>${N.status==='done'?`Tournoi terminé : ${N.medal}`:`Tournoi des 4 nations · ${N.status==='semi'?'demi-finale':N.status==='final'?'finale':'match pour la 3e place'}`}</span></div><button class="btn go sm" data-act="natopen">${N.status==='done'?'Voir':'Y aller !'}</button></div>`}
function openNat(){
  const N=S.nat, H=heroP(), m=$('#modal'); m.hidden=false;
  const opp=i=>NATS[i], next=N.status==='semi'?opp(N.semi):N.status!=='done'?opp(N.nextOpp):null;
  const players=natPlayers();
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Sélection nationale" style="text-align:left">
   <h2 style="font-size:24px">🇧🇪 Sélection nationale ${esc(catOf())}</h2>
   <p class="hint" style="margin:4px 0 8px">Tournoi des 4 nations · ${esc(first(H))} est sélectionné avec les meilleurs joueurs du pays.</p>
   ${N.log.map(r=>`<div class="natres">${esc(r)}</div>`).join('')}
   ${N.status==='done'?`<p style="font-size:22px;font-weight:800;text-align:center;margin:10px 0">${esc(N.medal)}</p>`:`<p style="margin:10px 0 4px"><b>Prochain match : ${N.status==='semi'?'demi-finale':N.status==='final'?'finale':'match pour la 3e place'}</b></p><p style="margin:0">🇧🇪 Belgique contre ${next.f} ${esc(next.n)}</p>`}
   <p style="margin:12px 0 4px"><b>La sélection</b></p><div class="dchips">${players.map(p=>`<span class="dchip${p.id===H.id?' me':''}">${p.id===H.id?'⭐ ':''}${esc(first(p))}${p.club?` <small>(${esc(p.club)})</small>`:''}</span>`).join('')}</div>
   <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-act="closeinfo">${N.status==='done'?'Fermer':'Plus tard'}</button>${N.status!=='done'?'<button class="btn go" data-act="natplay">Jouer le match !</button>':''}</div></div>`;
  if(N.status==='done'){N.seen=true;save()}
}

/* ---------- sélection nationale : jouée avec le vrai moteur de match (mode pilote, manette, dribbles, défis…) ---------- */
function startNat(){
  const N=S.nat,H=heroP(),oi=N.status==='semi'?N.semi:N.nextOpp,o=NATS[oi];if(!H)return;
  const team0=S.teams[0];S.natBak={lineup:S.lineup.slice(),squad:S.squad.slice(),name:team0.name,color:team0.color,en:Object.fromEntries(S.players.map(p=>[p.id,p.energy]))};
  const sq=natPlayers(),used=new Set(S.players.map(p=>p.num));let num=60;const ids=[];
  sq.forEach(p=>{if(byId(p.id)&&!String(p.id).startsWith('nb')){ids.push(p.id);byId(p.id).energy=100;return}
    while(used.has(num))num++;const g={...p,id:'natg_'+p.id,num:p.num&&!used.has(p.num)?p.num:num,energy:100,goals:0,mins:0,apps:0,motm:0,hist:[],guest:true,moral:95};g.base={att:g.att,def:g.def,vit:g.vit,tech:g.tech};used.add(g.num);S.players.push(g);ids.push(g.id)});
  team0.name='Belgique';team0.color='#D71920';
  S.squad=ids.slice(0,SQUAD_MAX);S.lineup=autoLineup(S.squad);ensurePC();
  const tid=specialTeam('nat_'+oi,o.n,o.c,0,{flag:o.f});const t=S.teams[tid],base=o.s-(catOf()==='U10'?12:6);t.att=base+2;t.def=base;t.mid=base+1;t.gk=base+3;
  ui.natGo=true;ui.natOpp=tid;ui.natIdx=oi;closeModal();ui.tab='club';unlock('nat');startMatch()}
function natRestore(){const b=S.natBak;if(!b)return;S.players=S.players.filter(p=>!String(p.id).startsWith('natg_'));S.teams[0].name=b.name;S.teams[0].color=b.color;S.lineup=b.lineup;S.squad=b.squad;
  S.players.forEach(p=>{if(b.en[p.id]!=null)p.energy=b.en[p.id]});S.natBak=null;ui.natGo=false;healthySquad()}
function natEndMain(M,win){const N=S.nat,o=NATS[ui.natIdx??(N.status==='semi'?N.semi:N.nextOpp)],H=heroP(),st=N.status,a=M.us,b=M.them,hg=(M.scorers||[]).filter(id=>id===S.hero).length;
  natRestore();
  N.log.push(`${st==='semi'?'Demi-finale':st==='final'?'Finale':'3e place'} : 🇧🇪 ${a}-${b} ${o.f} ${o.n}${M.soScore?` (t.a.b. ${M.soScore})`:''}${hg?` · ⭐ ${first(H)} ×${hg}`:''}`);
  S.natStats=S.natStats||{apps:0,goals:0,medals:[]};S.natStats.apps++;S.natStats.goals+=hg;
  if(st==='semi'){const [x,y,z]=N.others;const w2=R()<.5?y:z,l2=w2===y?z:y;N.status=win?'final':'third';N.nextOpp=win?w2:l2;N.log.push(`Autre demi-finale : ${NATS[w2].f} ${NATS[w2].n} bat ${NATS[l2].f} ${NATS[l2].n}`)}
  else{N.status='done';N.medal=st==='final'?(win?'🥇 Médaille d’or !':'🥈 Médaille d’argent'):(win?'🥉 Médaille de bronze':'4e place');S.natStats.medals.push({s:S.season,m:N.medal.slice(0,2)});if(st==='final'&&win)unlock('nat_gold')}
  M.natInfo={st,win,o,next:N.status==='done'?null:NATS[N.nextOpp],nextSt:N.status,medal:N.medal};
  if(win)setTimeout(()=>{try{celebrate(N.status==='done'&&st==='final'?'CHAMPIONS !':'VICTOIRE !','Belgique')}catch(e){}},400)}
function natEndHTML(M){const I=M.natInfo;if(!I)return '';return `<p class="hint" style="margin:0">🇧🇪 Sélection nationale · ${I.st==='semi'?'demi-finale':I.st==='final'?'finale':'match pour la 3e place'} contre ${I.o.f} ${esc(I.o.n)}</p>`}

function natEndOld(){
  const [A,B]=D.T, a=A.sc, b=B.sc, o=D.natOpp;
  if(a===b&&D.so==null){
    const soT=T=>{const f=T.players.filter(p=>T.lineup.includes(p.id)&&p.id!==T.lineup[0]).sort((x,y)=>y.att-x.att).slice(0,5),gk=dById(T,T.lineup[0]);return {name:T.label,color:T.color,human:T===A,shooters:f.map(p=>({name:first(p),num:p.num,att:p.att,seed:p.id+p.name,look:p.look})),gk:{name:first(gk),num:gk.num,def:gk.def,seed:gk.id+gk.name,look:gk.look}}};
    openShootout({mode:'cpu',title:`Tirs au but · Belgique – ${o.n}`,teams:[soT(A),soT(B)],onEnd:(w,x,y)=>{D.so=w;D.soScore=`${x}-${y}`;closeModal();natEnd()}});return}
  const win=a>b||(a===b&&D.so===0), N=S.nat, H=heroP(), st=N.status, hg=A.scorers.filter(n=>n===first(H)).length;
  N.log.push(`${st==='semi'?'Demi-finale':st==='final'?'Finale':'3e place'} : 🇧🇪 ${a}-${b} ${o.f} ${o.n}${D.soScore?` (t.a.b. ${D.soScore})`:''}${hg?` · ⭐ ${first(H)} ×${hg}`:''}`);
  const xp=(win?60:30)+hg*20+A.ok*5; H.xp=(H.xp||0)+xp; const up0=H.pts||0; {const before=lvlOf({xp:H.xp-xp});H.pts=up0+(lvlOf(H)-before)}
  S.natStats=S.natStats||{apps:0,goals:0,medals:[]}; S.natStats.apps++; S.natStats.goals+=hg;
  if(st==='semi'){const [x,y,z]=N.others;const w2=R()<.5?y:z, l2=w2===y?z:y;N.status=win?'final':'third';N.nextOpp=win?w2:l2;N.log.push(`Autre demi-finale : ${NATS[w2].f} ${NATS[w2].n} bat ${NATS[l2].f} ${NATS[l2].n}`)}
  else{N.status='done';N.medal=st==='final'?(win?'🥇 Médaille d’or !':'🥈 Médaille d’argent'):(win?'🥉 Médaille de bronze':'4e place');S.natStats.medals.push({s:S.season,m:N.medal.slice(0,2)});if(st==='final'&&win)unlock('nat_gold')}
  save(); SND.crowd(false);
  const m=$('#modal'); m.hidden=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true"><h2 style="font-size:28px">${win?'🎉 Victoire !':'Défaite…'}</h2>
   <div class="bigscore">${a} - ${b}</div><p style="margin:0">🇧🇪 Belgique contre ${o.f} ${esc(o.n)}${D.soScore?` · t.a.b. ${D.soScore}`:''}</p>
   <p class="hint">Buts belges : ${esc(A.scorers.join(', ')||'—')} · ⭐ ${esc(first(H))} +${xp} XP</p>
   ${N.status==='done'?`<p style="font-size:24px;font-weight:800">${esc(N.medal)}</p>`:`<p><b>Prochain match : ${N.status==='final'?'la finale':'le match pour la 3e place'} contre ${NATS[N.nextOpp].f} ${esc(NATS[N.nextOpp].n)}</b></p>`}
   <div class="row" style="justify-content:center"><button class="btn go" data-act="natback">Continuer</button></div></div>`;
  if(win){celebrate(N.status==='done'&&st==='final'?'CHAMPIONS !':'VICTOIRE !','Belgique');SND.fanfare(N.status==='done')}
  SND.say(win?(N.status==='done'&&st==='final'?'La Belgique est championne ! Incroyable !':'Victoire de la Belgique !'):'Défaite de la Belgique.',true);
}

