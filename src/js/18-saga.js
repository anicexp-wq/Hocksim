/* ======================= SAGA : affinités, cartes & coups, rivalités, blessures, recrues ======================= */
/* ---------- 1. affinités et combinaisons à deux ---------- */
const DUO_N=['Éclair Jumeau','Double Comète','Tornade Croisée','Duo Tonnerre','Flèche Jumelle','Miroir Fantôme','Pont d’Étoiles','Vague Double','Boomerang Duo','Ciseaux Solaires','Soleil Double','Dragon Jumeau'];
function aff(id){S.aff=S.aff||{};return S.aff[id]??20}
function duoName(id){if(S.coopG&&(id===S.coopG.id||id===S.coopG.orig))return 'Frères de crosse';return DUO_N[Math.abs(hsh(id+'duo'))%DUO_N.length]}
function affAdd(id,v){if(!id||!S.hero||id===S.hero||!byId(id))return;if(v>0&&talHas('M2'))v*=1.5;S.aff=S.aff||{};const b=aff(id);S.aff[id]=clamp(b+v,0,100);
  if(b<100&&S.aff[id]>=100){setTimeout(()=>tip('duo'),1500);toast(`💞 Affinité 100 % avec ${first(byId(id))} : combinaison « ${duoName(id)} » débloquée !`);unlock('duo');SND.ding()}}
function duoMate(M){if(!heroOn()||!M||M.duoUsed)return null;const on=onField().filter(p=>p.id!==S.hero&&p.pos!=='G'&&aff(p.id)>=100);return on.sort((a,b)=>aff(b.id)-aff(a.id))[0]||null}
function affHTML(p){if(!S.heroMode||!S.hero||p.id===S.hero)return '';const a=Math.round(aff(p.id));return `<div class="sbig"><span>💞 Affinité avec ⭐ ${esc(first(heroP()))}</span><i><b style="width:${a}%;background:#ff7ad9"></b></i><span class="v">${a}%</span></div>${a>=100?`<p class="hint">Combinaison débloquée : <b>« ${esc(duoName(p.id))} »</b> (1 fois par match, quand ils sont tous les deux sur le terrain).</p>`:''}`}
function heroAffHTML(){const H=heroP();if(!H)return '';const l=S.players.filter(p=>p.id!==H.id).map(p=>[p,aff(p.id)]).sort((a,b)=>b[1]-a[1]).slice(0,6);
  return `<p style="margin:12px 0 4px"><b>💞 Meilleures affinités</b></p>${l.map(([p,a])=>`<div class="sbig"><span>${esc(first(p))}${a>=100?' 💞':''}</span><i><b style="width:${a}%;background:#ff7ad9"></b></i><span class="v">${Math.round(a)}%</span></div>`).join('')}<p class="hint">L’affinité monte avec les passes, les une-deux et les matchs joués ensemble. À 100 %, une combinaison à deux se débloque.</p>`}
function duoFrames(M,mate){const H=heroP(),h=first(H),mn=first(mate),F=[],fr=(b,t,c,d,x={})=>F.push(Object.assign({b,t,c,d,min:M.min},x)),dn=duoName(mate.id);
  M.st.u.sh++;M.us++;const sc=R()<.5?mate:H;M.scorers.push(sc.id);if(sc===H)M.h.g++;else M.h.a++;M.h.ok++;M.noReplay=true;affAdd(mate.id,2);
  fr([80,46],`💞 « ${dn} » ! ${h} et ${mn} combinent à toute vitesse !`,'hero',1.2,{who:mate.id});fr([97,50],`BUT de ${first(sc)} sur la combinaison « ${dn} » !`,'goal',2.6,{who:sc.id,goal:'u',valid:true});return F}
/* ---------- 2. coup spécial lié au niveau de carte du joueur ⭐ ---------- */
function specTier(){const H=heroP();return H?tierIdx(tierOf(H)[0]):0}
const SPEC_STEPS=[[5,'🥇 Or','Zone verte 30 % plus large'],[10,'💎 Diamant','Effets spéciaux renforcés'],[16,'🌈 Légende','Version ULTIME du coup'],[18,'⚡ Dieu','Deuxième coup spécial débloqué'],[19,'♾️ Invincible','Le coup ne peut plus être contré']];
function specLadderHTML(){const t=specTier();return `<h4>Évolution du coup avec la carte de ${esc(first(heroP()))} (${TIERS[t][3]} ${TIERS[t][1]})</h4><div class="ladder">${SPEC_STEPS.map(([i,n,d])=>`<div class="${t>=i?'on':''}">${t>=i?'✅':'🔒'} <b>${n}</b> · ${d}</div>`).join('')}</div>`}
/* cartes des capitaines rivaux */
function rivCardsHTML(){const ids=Object.keys(S.caps||{}).map(Number).filter(id=>id!==0).sort((a,b)=>a-b);if(!ids.length)return '';const got=S.rivCards||{};
  return `<h3 style="margin:16px 0 6px">😤 Cartes des capitaines rivaux <small class="hint">(battre leur équipe pour gagner leur carte)</small></h3><div class="album">${ids.map(id=>{const c=capOf(id),t=team(id),sp=RSPEC[c.spec];
    return got[id]?`<div class="ccard ${TIERS[rivTier(id)][0]}"><div class="cf"><div class="ctop"><b>${c.num}</b><span class="ctier">${TIERS[rivTier(id)][3]} ${TIERS[rivTier(id)][1]}</span></div><div class="cav">${capPortrait({color:t.color,num:c.num,seed:c.seed,look:c.look})}</div><b class="cname">${esc(c.name)}</b><small>${esc(t.name)}</small><small>${sp.ic} ${esc(sp.n)}</small></div></div>`
      :`<div class="ccard locked"><div class="cf"><div class="cav" style="font-size:44px;display:grid;place-items:center">❓</div><b class="cname">${esc(t.name)}</b><small>À gagner</small></div></div>`}).join('')}</div>`}
/* ---------- 3. rivalités plus intenses ---------- */
function rivLvl(id){const R0=riv(id);return 1+Math.max(0,S.season-1)+(R0.m>=4?1:0)}
function rivStage(R0){return R0.m===0?0:(R0.w&&R0.l)||R0.m>=4||R0.blk>=2?3:R0.m>=2?2:1}
function rivalLines(kind,id,res){const c=capOf(id),R0=riv(id),h=first(heroP()||{name:'Coach'}),sp=RSPEC[c.spec].n,st=rivStage(R0),last=R0.lastRes;
  if(kind==='pre'){if(st===0)return [['rival',`Alors c’est toi, ${h} ? On verra si tu tiens face à « ${sp} » !`],['hero','On va bien voir !']];
    if(st>=3)return [['rival',`Que le meilleur gagne, ${h}. Mais ce sera moi.`],['hero','Je te respecte… mais je vais gagner !']];
    return last==='w'?[['rival','Tu as eu de la chance la dernière fois. Pas aujourd’hui !'],['hero',`Le trophée de rivalité reste chez nous !`]]:last==='l'?[['rival','La dernière fois, tu n’as rien pu faire…'],['hero','Aujourd’hui, c’est la revanche !']]:[['rival','Cette fois, on va se départager !'],['hero','Prépare-toi !']]}
  const before=R0._st0??0,adv=st>before;
  const L=res==='w'?[['rival',`Grr… Tu as gagné. Le trophée de rivalité est à toi… pour l’instant !`]]:res==='l'?[['rival','Le trophée de rivalité reste chez moi !'],['hero','La prochaine fois…']]:[['rival','Égalité… rien n’est réglé entre nous.']];
  if(adv&&st===3)L.push(['rival',`Tu es vraiment fort, ${h}. Respect. On se reverra… peut-être dans la même équipe.`]);
  return L}
function rivalScene(kind,id,res,done){const c=capOf(id),t=team(id),H=heroP(),L=rivalLines(kind,id,res);
  const who=k=>k==='rival'?`<span class="sav portrait">${capPortrait({color:t.color,num:c.num,seed:c.seed,look:c.look})}</span>`:`<span class="sav portrait">${H?capPortrait({...figOf(H),gk:false}):'🧢'}</span>`;
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box small scene" role="dialog" aria-modal="true" aria-label="Rivalité"><p class="scene-t">⚔️ ${kind==='pre'?`Face-à-face avec ${esc(c.name)} (${esc(t.name)})`:`Après le match contre ${esc(t.name)}`}</p>
   ${L.map(([k,txt],i)=>`<div class="sline" style="animation-delay:${i*.45}s">${who(k)}<div class="sbub"><b>${k==='rival'?esc(c.name):esc(H?first(H):'Coach')}</b><small> · ${k==='rival'?`capitaine de ${esc(t.name)} · niv. ${rivLvl(id)}`:'capitaine de Grez'}</small><p>${esc(txt)}</p></div></div>`).join('')}
   ${tierCompare(id)}<p class="hint">🏆 Trophée de rivalité : ${riv(id).hold==='u'?'chez Grez':riv(id).hold==='o'?`chez ${esc(t.name)}`:'personne ne l’a encore gagné'}</p>
   <div class="row" style="justify-content:flex-end"><button class="btn go" id="rivok">${kind==='pre'?'Au match ! ▶':'Continuer'}</button></div></div>`;
  $('#rivok').addEventListener('click',()=>{closeModal();done&&done()});SND.ding()}
function rivPostCheck(){if(!S||!S.rivPost||ui.tab!=='club'||ui.match)return;if(navigator.webdriver&&!/story/.test(location.search))return;setTimeout(()=>{const m=$('#modal');if(document.querySelector('.cmk')||!m.hidden||!S.rivPost)return;const r=S.rivPost;S.rivPost=null;save();rivalScene('post',r.id,r.res)},900)}
/* ---------- 4. petites blessures ---------- */
const INJ=['cheville tordue','genou écorché','petite élongation','bleu au tibia','doigt coincé'];
const injOf=p=>p&&p.inj>0;
function injAfterMatch(M){if(catOf()==='U8')return;
  S.players.forEach(p=>{if(p.inj>0&&!p.injNew)p.inj--;if(p.inj<=0){p.inj=0;p.injT=null}p.injNew=false});
  const out=[];S.players.forEach(p=>{const m=M.played[p.id]||0;if(!m||p.id===S.hero||p.pos==='G'||p.loanTrial||p.guest)return;
    const risk=.01+(p.energy<30?.05:p.energy<45?.02:0)+(m>=40?.01:0);if(R()<risk){p.inj=rint(1,3);p.injT=pick(INJ);p.injNew=true;out.push(p)}});
  out.forEach(p=>toast(`🩹 ${first(p)} : ${p.injT}, absent ${p.inj} match${p.inj>1?'s':''}.`));if(out.length)setTimeout(()=>tip('inj'),2500);
}
function healthySquad(){if((S.natBak&&ui.natGo)||(S.carBak&&ui.carGo)){if(S.lineup.some(id=>!id||!byId(id)))S.lineup=autoLineup(S.squad);ensurePC();return}const h=S.players.filter(p=>!injOf(p));S.squad=S.squad.filter(id=>!injOf(byId(id)));
  if(S.squad.length<Math.min(SQUAD_MAX,h.length)){const add=h.filter(p=>!S.squad.includes(p.id)).sort((a,b)=>a.mins-b.mins);while(S.squad.length<Math.min(SQUAD_MAX,h.length)&&add.length)S.squad.push(add.shift().id)}
  if(!S.squad.some(id=>byId(id).pos==='G')){const g=h.find(p=>p.pos==='G');if(g)S.squad.unshift(g.id)}
  if(S.lineup.some(id=>!id||injOf(byId(id))||!S.squad.includes(id)))S.lineup=autoLineup(S.squad);ensurePC()}
function infirmaryHTML(){const l=S.players.filter(injOf);if(!l.length)return '';
  return `<div class="panel infirm"><h3>🩹 Infirmerie</h3>${l.map(p=>`<div class="row" style="justify-content:space-between;margin:4px 0"><span><b>${esc(p.name)}</b> · ${esc(p.injT||'bobo')} · encore ${p.inj} match${p.inj>1?'s':''}</span>${p.careR===S.round?'<small class="hint">soigné cette semaine</small>':`<button class="btn sm" data-act="soin" data-id="${p.id}">🩹 Soigner</button>`}</div>`).join('')}<p class="hint">Les joueurs blessés ne peuvent pas jouer. Un joueur très fatigué qui reste sur le terrain risque plus un bobo.</p></div>`}
function openSoin(id){const p=byId(id);if(!p||!injOf(p))return;const m=$('#modal');m.hidden=false;const need=10;let n=0,t0=null,done=false;
  m.innerHTML=`<div class="box small" role="dialog" aria-modal="true" aria-label="Soins"><h2>🩹 Soigner ${esc(first(p))}</h2><p class="hint">Masse la ${esc(p.injT)} : tapote vite ${need} fois en 3 secondes !</p><button class="btn go bigbtn" id="soinb">🤲 Masser ! <b id="soinc">0</b>/${need}</button><div class="qbar"><i id="soinbar"></i></div><p class="pctl" id="sointxt">&nbsp;</p></div>`;
  $('#soinb').addEventListener('pointerdown',e=>{e.preventDefault();if(done)return;if(!t0){t0=performance.now();const tk=t=>{if(done)return;const k=(t-t0)/3000;const b=$('#soinbar');if(b)b.style.width=Math.max(0,100-k*100)+'%';if(k>=1){done=true;const p0=clamp(n/need,0,1)*.85,ok=R()<p0;p.careR=S.round;if(ok)p.inj=Math.max(0,p.inj-1);if(!p.inj)p.injT=null;$('#sointxt').textContent=`${Math.round(p0*100)} % → ${ok?'Soins réussis : 1 match de moins !':'Pas d’amélioration cette fois.'}`;save();setTimeout(()=>{closeModal();render()},1300);return}requestAnimationFrame(tk)};requestAnimationFrame(tk)}
    n++;$('#soinc').textContent=n;SND.toc(.5)})}
/* ---------- 5. recrues fictives (prêts d'une saison) ---------- */
const REC_N=['Milo','Ilan','Yanis','Noa','Lior','Matéo','Joachim','Amaury','Evan','Sohan','Kenzo','Aurèle','Timéo','Wassim','Edgar'];
const REC_P=[['A','Rapide comme l’éclair',{vit:8,att:4}],['A','Frappe de mule',{att:9}],['M','Technique de génie',{tech:9}],['M','Infatigable',{vit:5,tech:4}],['D','Mur défensif',{def:9}],['D','Lecture du jeu',{def:6,tech:3}]];
function recruitCands(){const avg=Math.round(S.players.reduce((s,p)=>s+ovr(p),0)/S.players.length);const used=new Set(S.players.map(p=>p.name));
  return [0,1,2].map(i=>{const pr=REC_P[rint(0,REC_P.length-1)],nm=pick(REC_N.filter(n=>!used.has(n))),b=avg+rint(-3,4),st=k=>clamp(b+rint(-5,5)+(pr[2][k]||0)-3,35,92);used.add(nm);
    return {name:nm,pos:pr[0],trait:pr[1],att:st('att'),def:st('def'),vit:st('vit'),tech:st('tech'),from:team(rint(1,S.teams.length-1)).name}})}
function openRecruit(){const c=S.recruitCands||(S.recruitCands=recruitCands());const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Recrutement"><h2 style="flex:none">🔄 Recrutement de la saison ${S.season}</h2><p class="hint" style="flex:none">Trois jeunes d’autres clubs veulent être prêtés à ${esc(S.teams[0].name)} pour une saison. Tu peux en accueillir un (ou aucun). Ils repartent en fin de saison… sauf s’ils s’entendent très bien avec ton capitaine !</p>
   <div style="flex:1;overflow:auto">${c.map((r,i)=>`<div class="reccard"><span class="lkimg" style="width:70px;height:78px;flex:none">${capPortrait({color:S.teams[0].color,num:30+i,seed:'rec'+r.name,look:{}})}</span><div style="flex:1"><b>${esc(r.name)}</b> <small class="hint">${POS[r.pos]} · prêté par ${esc(r.from)}</small><p style="margin:2px 0"><i>« ${esc(r.trait)} »</i></p><small>ATT ${r.att} · DÉF ${r.def} · VIT ${r.vit} · TEC ${r.tech}</small></div><button class="btn go sm" data-act="recruit" data-v="${i}">Accueillir</button></div>`).join('')}</div>
   <div class="row" style="justify-content:flex-end;flex:none"><button class="btn" data-act="recruit" data-v="-1">Non merci</button></div></div>`}
function recruitPick(i){S.recruitDone=S.season;const c=S.recruitCands;S.recruitCands=null;if(i<0||!c){save();closeModal();render();return}const r=c[i],used=new Set(S.players.map(p=>p.num));let num=30;while(used.has(num))num++;
  const p={id:'rec'+S.season+'_'+rint(100,999),name:r.name,num,pos:r.pos,att:r.att,def:r.def,vit:r.vit,tech:r.tech,energy:100,goals:0,mins:0,apps:0,motm:0,hist:[],loan:true,until:S.season,from:r.from,trait:r.trait,moral:80};
  p.base={att:p.att,def:p.def,vit:p.vit,tech:p.tech};S.players.push(p);if(S.squad.length<SQUAD_MAX)S.squad.push(p.id);save();closeModal();render();toast(`🔄 ${p.name} rejoint ${S.teams[0].name} pour la saison !`);SND.ding()}
function loansAtSeasonEnd(){const out=[],stay=[];S.players.filter(p=>p.loan&&p.until<S.season).forEach(p=>{if(aff(p.id)>=60&&!p.extended){p.extended=true;p.until=S.season;stay.push(p)}else out.push(p)});
  out.forEach(p=>{S.players=S.players.filter(x=>x.id!==p.id);S.squad=S.squad.filter(x=>x!==p.id);if(S.lineup.includes(p.id))S.lineup=S.lineup.map(x=>x===p.id?null:x)});
  if(out.length||stay.length){healthySquad();setTimeout(()=>{const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="box small scene"><p class="scene-t">🔄 Fin des prêts</p>${out.map(p=>`<div class="sline"><span class="sav">👋</span><div class="sbub"><b>${esc(p.name)}</b><p>Merci pour cette saison ! Je retourne à ${esc(p.from)}, je n’oublierai jamais ${esc(S.teams[0].name)}.</p></div></div>`).join('')}${stay.map(p=>`<div class="sline"><span class="sav">💞</span><div class="sbub"><b>${esc(p.name)}</b><p>Je m’entends trop bien avec ${esc(first(heroP()))} : je reste une saison de plus !</p></div></div>`).join('')}<div class="row" style="justify-content:flex-end"><button class="btn go" data-act="closeinfo">Continuer</button></div></div>`},600)}}
function recruitCheck(){if(!S||ui.tab!=='club'||ui.match||S.recruitDone===S.season||S.round>1||S.season<1)return;if(navigator.webdriver&&!/story/.test(location.search))return;setTimeout(()=>{const m=$('#modal');if(document.querySelector('.cmk')||!m.hidden||ui.match)return;openRecruit()},1300)}

/* ======================= croissance, Coupe d'Europe juniors, boss de fin de saison ======================= */
/* ---------- les joueurs grandissent ---------- */
const CATS=['U8','U10','U12','U14','U16','U19','Seniors'],CATAGE={U10:9,U12:11,U14:13,U16:15,U19:18};
function growthAtSeason(){
  const rep=[];S.players.forEach(p=>{if(p.age==null)p.age=catOf()==='U8'?rint(6,7):catOf()==='U10'?rint(8,9):rint(10,11);p.age++;
    const young=p.age<=11?2:p.age<=13?1:0,pts=rint(4,6)+young,ks=['att','def','vit','tech'],g={att:0,def:0,vit:0,tech:0};
    for(let i=0;i<pts;i++){const k=pick(ks);if(p[k]<92){p[k]++;g[k]++}}
    p.look=p.look||{};const L=p.look,cur=L.ht||null;let grew=false;
    if(p.id!==S.hero||!cur||true){const base=cur||'m';if(base==='s'&&R()<.45){L.ht='m';grew=true}else if(base==='m'&&R()<.22){L.ht='l';grew=true}}
    if(L.bd==='thin'&&R()<.25){L.bd='n'}
    rep.push({p,g:pts,grew})});
  return rep.sort((a,b)=>b.g-a.g);
}
function catUpCheck(){const avg=S.players.reduce((s,p)=>s+(p.age||10),0)/S.players.length,c=catOf(),i=CATS.indexOf(c);
  if(i>=0&&i<CATS.length-1&&CATAGE[CATS[i+1]]&&avg>=CATAGE[CATS[i+1]]-.5){S.cat=CATS[i+1];unlock('catup');return CATS[i+1]}return null}
function growthScene(rep,up){const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Croissance"><h2 style="flex:none">📏 Une saison de plus : ils ont grandi !</h2>
   ${up?`<p class="catup" style="flex:none">🎉 L’équipe passe en <b>${up}</b> ! Nouveaux adversaires plus costauds, mêmes copains.</p>`:''}
   <div style="flex:1;overflow:auto">${rep.slice(0,8).map(({p,g,grew})=>`<div class="reccard"><span class="lkimg" style="width:56px;height:62px;flex:none">${capPortrait({...figOf(p),gk:false})}</span><div style="flex:1"><b>${esc(p.name)}</b> <small class="hint">${p.age} ans</small><p style="margin:2px 0">+${g} points de stats${grew?' · 📏 a pris une taille !':''}</p></div></div>`).join('')}
   <p class="hint">Et tous les autres ont progressé aussi. Les plus jeunes grandissent plus vite !</p></div>
   <div class="row" style="justify-content:flex-end;flex:none"><button class="btn go" data-act="closeinfo">Super !</button></div></div>`;SND.fanfare&&SND.fanfare()}
/* ---------- équipes spéciales (Europe, boss) ---------- */
function specialTeam(key,name,color,boost,extra={}){S.spT=S.spT||{};if(S.spT[key]!=null&&S.teams[S.spT[key]])return S.spT[key];
  const top=S.teams.filter(t=>t.div===0),avg=k=>Math.round(top.reduce((s,t)=>s+t[k],0)/Math.max(1,top.length));
  const id=S.teams.length;S.teams.push({id,name,short:name.replace(/[^A-ZÉ]/g,'').slice(0,2)||name.slice(0,2).toUpperCase(),color,div:9,att:avg('att')+boost,def:avg('def')+boost,mid:avg('mid')+boost,gk:avg('gk')+boost,special:key,...extra});S.spT[key]=id;return id}
const EURO=[['euro_nl','Académie d’Utrecht','#FF6F00','🇳🇱'],['euro_de','Löwen Junioren','#C62828','🇩🇪'],['euro_en','London Academy','#1565C0','🏴'],['euro_es','Juvenil de Valence','#F9A825','🇪🇸'],['euro_fr','Académie de Lyon','#283593','🇫🇷']];
function euroCreate(){const pk=shuffle(EURO.slice()).slice(0,3),ids=pk.map((e,i)=>specialTeam(e[0],e[1],e[2],3+i,{flag:e[3]}));S.euro={season:S.season,stage:0,alive:true,played:{},opps:[ids[0],pick(ids.slice(1))],all:ids};
  ids.forEach(id=>{const c=capOf(id);c.lvl=S.season})}
const EUROAT=[5,10];
function bossCreate(){const mine=S.teams.filter(t=>t.div===S.div&&t.id!==0),mx=k=>Math.max(...mine.map(t=>t[k]));
  const id=specialTeam('boss','Académie des Dragons','#1a1a1a',0,{flag:'🐉'}),t=S.teams[id];['att','def','mid','gk'].forEach(k=>t[k]=mx(k)+7+S.div*-1);
  S.caps=S.caps||{};const di=RSPEC.findIndex(r=>r.ic==='🐉'),ti=RSPEC.findIndex(r=>r.ic==='🌩️');S.caps[id]={name:'Ryū',num:10,spec:di<0?5:di,spec2:ti<0?6:ti,seed:'bossRyu',look:{hair:4,hc:7,skin:1,eye:5,face:'cool'}};
  S.boss={season:S.season,id,done:false,win:null};}
function specialAdvance(M,win){MATCH_MIN=isU8()?30:50;HALF=isU8()?15:25;
  if(M.special==='daily'){dailyEnd(M);return}
  if(M.special==='nat'){natEndMain(M,win);return}
  if(M.special==='cartrial'){carTrialEnd(M,win);return}
  if(M.special==='dream'){dreamTeamEnd(win);return}
  if(M.special==='coop'){coopEnd(M);toast(win?'🤝 Victoire des frères !':'🤝 Beau match ensemble !');return}
  if(M.special==='tour'){const t=tourState(),x=TOUR[t.cur];ui.tourGo=false;t.last=S.round;if(win){t.stick[x[0]]=1;t.cur++;toast(`📒 Autocollant ${x[2]} ${x[1]} ajouté au carnet de voyage !`);if(t.cur>=TOUR.length)unlock('voyage')}else toast(`✈️ Pas d’autocollant cette fois… retente l’étape ${x[1]} dans 2 journées !`);return}
  const H=heroP();
  if(M.special==='school'){const s=S.schoolT;ui.schoolGo=false;if(win&&s.stage===0){s.stage=1;toast('🏫 En finale du tournoi des écoles !')}else if(win){s.alive=false;s.won=true;S.schoolWins=(S.schoolWins||0)+1;S.packs=(S.packs||0)+1;unlock('ecoles');setTimeout(()=>celebrate('CHAMPIONS DES ÉCOLES !',''),900)}else{s.alive=false;toast('🏫 Éliminés du tournoi des écoles… c’était pour rire !')}return}
  if(M.special==='world'){const w=S.world;w.played[w.stage]=true;if(win&&w.stage===0){w.stage=1;toast('🌍 En finale du Mondial des clubs !')}else if(win){w.alive=false;w.won=true;S.worldWins=(S.worldWins||0)+1;unlock('mondial');if(H)H.xp=(H.xp||0)+300;setTimeout(()=>celebrate('CHAMPIONS DU MONDE !',''),900)}else{w.alive=false;toast('🌍 Éliminés du Mondial… quelle aventure !')}return}
  if(M.special==='euro'){const e=S.euro;e.played[e.stage]=true;
    if(win&&e.stage===0){e.stage=1;toast('🇪🇺 Qualifiés pour la FINALE de la Coupe d’Europe juniors !')}
    else if(win){e.alive=false;e.won=true;S.worldNext=S.season+1;setTimeout(()=>toast('🌍 Qualifiés pour le Mondial des clubs juniors la saison prochaine !'),3000);S.euroWins=(S.euroWins||0)+1;unlock('euro');if(H)H.xp=(H.xp||0)+200;S.celebrate=true;setTimeout(()=>celebrate('CHAMPIONS D’EUROPE !',''),900)}
    else{e.alive=false;toast('Éliminés de la Coupe d’Europe… quelle aventure quand même !')}}
  if(M.special==='boss'){S.boss.done=true;S.boss.win=win;ui.bossGo=false;if(win){S.bossWins=(S.bossWins||0)+1;unlock('boss');if(H)H.xp=(H.xp||0)+150;setTimeout(()=>celebrate('DRAGON VAINCU !',''),900)}else toast('🐉 Les Dragons ont gagné… revanche l’an prochain !')}
}
function bossBannerHTML(){if(!S.boss||S.boss.season!==S.season||S.boss.done)return '';const t=team(S.boss.id),c=capOf(S.boss.id);
  return `<div class="bossban"><span class="bossp">${capPortrait({color:t.color,num:c.num,seed:c.seed,look:c.look})}</span><div><b>🐉 Défi final : l’Académie des Dragons !</b><p>Ton podium a attiré l’équipe la plus redoutée du pays. Leur capitaine ${esc(c.name)} maîtrise <b>deux</b> coups spéciaux : ${RSPEC[c.spec].ic} ${esc(RSPEC[c.spec].n)} et ${RSPEC[c.spec2].ic} ${esc(RSPEC[c.spec2].n)}.</p><button class="btn go" data-act="boss">⚔️ Relever le défi</button></div></div>`}
function euroBannerHTML(){const e=S.euro;if(!e||e.season!==S.season)return '';const st=e.won?'🏆 Champions d’Europe !':!e.alive?'Éliminés':`${e.stage?'Finale':'Demi-finale'} à la journée ${EUROAT[e.stage]+1} contre ${esc(team(e.opps[e.stage]).name)} ${team(e.opps[e.stage]).flag||''}`;
  return `<div class="euroban"><b>🇪🇺 Coupe d’Europe juniors</b><span>${st}</span></div>`}

