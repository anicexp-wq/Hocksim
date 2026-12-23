/* ======================= vrai match du week-end + groupe de discussion de l'équipe ======================= */
/* ---------- 1. le vrai match du week-end ---------- */
const todayStr=()=>{const d=new Date();return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`};
function openRealMatch(){const R0=ui.rm=ui.rm||{opp:'',us:0,them:0,sc:{},motm:''};const list=S.realM||[],m=$('#modal');m.hidden=false;
  const tot={};list.forEach(x=>Object.entries(x.sc||{}).forEach(([id,n])=>tot[id]=(tot[id]||0)+n));const top=Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const pl=[...S.players].filter(p=>!p.guest&&!p.trial&&!p.loan).sort((a,b)=>(b.id===S.hero)-(a.id===S.hero)||a.num-b.num);
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Vrai match"><div class="row" style="justify-content:space-between;flex:none"><h2>🏟️ Le vrai match du week-end</h2><button class="btn" data-act="closeinfo">Fermer</button></div>
   <div style="flex:1;overflow:auto"><p class="hint">Après un vrai match de ${esc(S.teams[0].name)} ${catOf()}, un parent entre le score et les buteurs. Le jeu en fait une Gazette spéciale et donne des récompenses : 🪙 pour chaque match, une pochette en cas de victoire, et de l’XP pour ⭐ ${esc(heroP()?first(heroP()):'ton joueur')} s’il a marqué pour de vrai !</p>
   <div class="rmgrid"><label>Adversaire<input id="rmopp" class="ssel" list="rmclubs" maxlength="28" value="${esc(R0.opp)}" placeholder="Wavre, Ottignies…"></label><datalist id="rmclubs">${CLUBS.filter(c=>c[0]!==S.teams[0].name).map(c=>`<option value="${esc(c[0])}">`).join('')}</datalist>
    <div class="rmscore"><b>${esc(S.teams[0].name)}</b>${rmStep('us',R0.us)}<span>–</span>${rmStep('them',R0.them)}<b>Adversaire</b></div></div>
   <p style="margin:10px 0 4px"><b>⚽ Les buteurs</b> <span class="hint">(${Object.values(R0.sc).reduce((a,b)=>a+b,0)} / ${R0.us})</span></p>
   <div class="rmpl">${pl.map(p=>`<div class="rmp${R0.sc[p.id]?' on':''}"><span>${p.id===S.hero?'⭐ ':''}${esc(first(p))}</span>${rmStep('g:'+p.id,R0.sc[p.id]||0)}</div>`).join('')}</div>
   <label class="hint" style="display:block;margin-top:8px">👑 Joueur du match (facultatif) <select id="rmmotm" class="ssel"><option value="">—</option>${pl.map(p=>`<option value="${p.id}"${R0.motm===p.id?' selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
   <div class="row" style="margin-top:10px"><input id="rmcode" class="ssel" maxlength="4" inputmode="numeric" placeholder="Code parent" style="width:130px"><button class="btn go" data-act="rmsave">✔ Enregistrer le vrai match</button></div><p class="pctl" id="rmmsg">&nbsp;</p>
   ${list.length?`<h3 style="margin:12px 0 4px">📒 Les vrais matchs (${list.length})</h3>${[...list].reverse().slice(0,8).map(x=>`<div class="rmrow"><small>${esc(x.d)}</small><b>${x.us}-${x.them}</b><span>contre ${esc(x.opp)}</span><em>${x.us>x.them?'✅':x.us<x.them?'❌':'🤝'}</em></div>`).join('')}
    ${top.length?`<p style="margin:10px 0 4px"><b>🏅 Vrais buteurs</b></p><p class="hint" style="margin:0">${top.map(([id,n])=>{const p=byId(id);return p?`${p.id===S.hero?'⭐ ':''}${esc(first(p))} ${n}`:''}).filter(Boolean).join(' · ')}</p>`:''}`:''}</div></div>`;
  const o=$('#rmopp');o.addEventListener('input',()=>R0.opp=o.value);$('#rmmotm').addEventListener('change',e=>R0.motm=e.target.value)}
function rmStep(k,v){return `<span class="rmst"><button class="btn sm" data-act="rmstep" data-v="${k}|-1">−</button><b>${v}</b><button class="btn sm" data-act="rmstep" data-v="${k}|1">+</button></span>`}
function rmStepDo(v){const R0=ui.rm;if(!R0)return;const [k,d]=v.split('|'),n=+d;if(k==='us'||k==='them'){R0[k]=clamp(R0[k]+n,0,30)}else{const id=k.slice(2),sum=Object.values(R0.sc).reduce((a,b)=>a+b,0);if(n>0&&sum>=R0.us){R0.us++}R0.sc[id]=clamp((R0.sc[id]||0)+n,0,30);if(!R0.sc[id])delete R0.sc[id]}openRealMatch()}
function rmSave(){const R0=ui.rm,msg=$('#rmmsg'),c=scrG().code,v=($('#rmcode')||{}).value||'';
  if(!c){msg.textContent='Le parent doit d’abord créer un code dans ⚙️ Réglages.';return}if(!parOk(v,c)){msg.textContent='❌ Code refusé.';return}
  const opp=(R0.opp||'').trim();if(!opp){msg.textContent='Indique l’adversaire.';return}
  const sum=Object.values(R0.sc).reduce((a,b)=>a+b,0);if(sum>R0.us){msg.textContent='Il y a plus de buteurs que de buts !';return}
  const d=todayStr();S.realM=S.realM||[];if(S.realM.filter(x=>x.d===d).length>=2){msg.textContent='Déjà 2 vrais matchs enregistrés aujourd’hui.';return}
  const rec={d,opp,us:R0.us,them:R0.them,sc:{...R0.sc},motm:R0.motm||null,season:S.season};S.realM.push(rec);ui.rm=null;
  const win=rec.us>rec.them,H=heroP(),hg=H?(rec.sc[H.id]||0):0;let rw=[];
  S.coins=(S.coins||0)+20;rw.push('+20 🪙');if(win){S.packs=(S.packs||0)+1;rw.push('+1 pochette 🎁')}
  if(H&&S.heroMode&&hg){const before=lvlOf(H);H.xp=(H.xp||0)+30*hg;H.pts=(H.pts||0)+(lvlOf(H)-before);rw.push(`+${30*hg} XP pour ⭐ ${first(H)}`);chestAdd(5*hg)}
  if(rec.motm){const p=byId(rec.motm);if(p)p.moral=clamp(moralOf(p)+8,10,100)}
  Object.keys(rec.sc).forEach(id=>{const p=byId(id);if(p)p.moral=clamp(moralOf(p)+5,10,100)});
  unlock('vraimatch');
  try{S.gazettes=S.gazettes||[];S.gazettes.push(realGazette(rec));if(S.gazettes.length>20)S.gazettes.shift()}catch(e){}
  try{chatReal(rec)}catch(e){}
  save();closeModal();render();confettiBurst();toast(`🏟️ Vrai match enregistré : ${rw.join(' · ')}`);setTimeout(()=>openGazette(),600)}
function realGazette(r){const me=S.teams[0],T=me.name.toUpperCase(),H=heroP(),win=r.us>r.them,lose=r.us<r.them,oc=(CLUBS.find(c=>c[0].toLowerCase()===r.opp.toLowerCase())||[0,'#56687C'])[1];
  const sc=Object.entries(r.sc).map(([id,n])=>[byId(id),n]).filter(x=>x[0]).sort((a,b)=>b[1]-a[1]),top=sc[0],hat=sc.find(x=>x[1]>=3),hg=H&&r.sc[H.id];
  const head=hat?`TRIPLÉ POUR DE VRAI : ${first(hat[0]).toUpperCase()} !`:win&&hg?`${first(H).toUpperCase()} BRILLE SUR LE VRAI TERRAIN !`:win?pick([`VRAI MATCH : ${T} BAT ${r.opp.toUpperCase()} !`,`Victoire pour de vrai contre ${r.opp} !`,`${me.name} gagne sur le vrai terrain !`]):lose?pick([`Vrai match : ${r.opp} plus fort ce week-end`,`Tête haute après le vrai match contre ${r.opp}`]):`Match nul pour de vrai contre ${r.opp}`;
  const photoP=hg?H:top?top[0]:(r.motm&&byId(r.motm))||H||S.players[0];
  return {season:S.season,label:`Vrai match · ${r.d}`,cat:catOf(),team:{n:me.name,c:me.color},opp:{n:r.opp,c:oc},us:r.us,them:r.them,so:null,home:true,real:true,
    head,sub:`Score final ${r.us}-${r.them}. ${sc.length?`Buts : ${sc.map(([p,n])=>`${p.name}${n>1?` (${n})`:''}`).join(', ')}.`:'Pas de but de notre côté cette fois.'} Un match joué pour de vrai, avec les parents au bord du terrain !`,
    caption:r.sc[photoP.id]?`${first(photoP)} a marqué pour de vrai ce week-end !`:`${first(photoP)}, sur le vrai terrain.`,photo:{id:photoP.id,cel:r.sc[photoP.id]?celebOf(photoP):null,type:'player'},paper:'LA GAZETTE DE {T}',special:true,
    boxes:[{t:'🏟️ SUR LE VRAI TERRAIN',l:`Ce match contre ${r.opp} a été joué pour de vrai le ${r.d}. Bravo à toute l’équipe !`},{t:'LE MOT DU COACH',l:`« ${win?'Vous avez été géniaux, on garde cet esprit !':lose?'On a appris des choses, on travaille et on revient !':'Beau combat, on aurait pu l’avoir !'} »`}],
    note:r.motm&&byId(r.motm)?{n:byId(r.motm).name,v:null}:null,tb:sc.map(([p,n],i)=>({n:p.name,p:n,me:p.id===S.hero,i:i+1})),others:[],next:(()=>{const nx=nextMatch();return nx?`Dans le jeu : ${nx.home?'contre':'à'} ${team(nx.opp).name}`:'Fin de saison'})(),quote:''}}
/* ---------- 9. le groupe de discussion de l'équipe ---------- */
const CHAT_FUN=['Qui a pris ma gourde ?? 😤','Quelqu’un a vu mon protège-dents ? 🦷','Y’a encore des frites au club-house ? 🍟','Mon chien a regardé tout le match 🐶','Ma crosse a une nouvelle rayure 😱','On fait un foot après l’entraînement ? ⚽😅','J’ai oublié mes jambières dans la voiture de papa 🙈','Ma mamie criait plus fort que tout le monde 😂','Quelqu’un a un élastique pour les cheveux ?','Trop hâte au prochain entraînement !!'];
function chatMates(){return S.players.filter(p=>p.id!==S.hero&&!p.guest)}
function chatPush(who,txt,me){S.chat=S.chat||[];S.chat.push({w:who,t:txt,me:!!me,d:Date.now()});if(S.chat.length>60)S.chat.splice(0,S.chat.length-60);if(!me)S.chatU=(S.chatU||0)+1}
function chatAfterMatch(M,cnt,motm){if(M.special==='dream')return;const H=S.heroMode?heroP():null,win=M.us>M.them||(M.cup&&M.us===M.them&&M.so===0),lose=M.us<M.them||(M.cup&&M.us===M.them&&M.so===1),mates=shuffle(chatMates()),pk=()=>mates.length?mates.shift():pick(chatMates());
  const n0=S.chatU||0,sc=Object.entries(cnt).map(([id,n])=>[byId(id),n]).filter(x=>x[0]).sort((a,b)=>b[1]-a[1]);
  chatPush(pk().id,win?pick([`QUELLE VICTOIRE 🔥🔥🔥`,`On est trop forts !!! ${M.us}-${M.them} 😎`,`${M.opp.name} n’a rien vu venir 💥`,`Vous avez vu ce match ?! 🤩`]):lose?pick([`Pas grave, on se rattrape la prochaine fois 💪`,`${M.opp.name} était fort… mais on revient !`,`J’suis dégoûté 😩 mais on lâche rien`]):pick([`Match nul… on aurait pu gagner 😤`,`Un point c’est mieux que rien 🤷`]));
  if(sc.length){const [p,n]=sc[0];if(H&&p.id===H.id)chatPush(pk().id,pick([`${first(H)} encore ${n>1?n+' buts':'un but'} !! 🐐`,`${first(H)} t’es une machine ⚽🔥`,`Comment t’as fait ce but ${first(H)} ?? 😱`]));else chatPush(p.id,n>=2?`J’AI MARQUÉ ${n} BUTS 😭🔥`:pick([`MON BUT 😍😍`,`Vous avez vu mon but ?? ⚽`]))}
  if(motm)chatPush('coach',`👑 Joueur du match : ${first(motm)}. Bravo ! Et bravo à toute l’équipe.`);
  const sad=S.players.find(p=>p.id!==S.hero&&moralOf(p)<40&&(M.played[p.id]||0)<10);if(sad)chatPush(sad.id,`J’ai presque pas joué aujourd’hui 😞`);
  const inj=S.players.find(p=>p.injNew);if(inj)chatPush(inj.id,`Aïe, ma ${inj.injT} 🩹 je serai pas là au prochain match…`);
  if(M.cap&&lose)chatPush(pk().id,`Leur capitaine ${M.cap.name} était trop fort 😤 la prochaine fois on le bloque !`);
  if(R()<.6)chatPush(pk().id,pick(CHAT_FUN));
  const nx=nextMatch();if(nx)chatPush('coach',`📅 Prochain match : ${nx.home?'à la maison contre':'chez'} ${team(nx.opp).name}. Entraînement mercredi, soyez à l’heure !`);
  S.chatR=null;const k=(S.chatU||0)-n0;if(k&&!M.fast)setTimeout(()=>toast(`💬 ${k} nouveau${k>1?'x':''} message${k>1?'s':''} dans le groupe de l’équipe`),4200)}
function chatReal(r){const mates=shuffle(chatMates()),H=heroP();chatPush('coach',`🏟️ Vrai match contre ${r.opp} : ${r.us}-${r.them}. ${r.us>r.them?'BRAVO l’équipe !! 🥳':r.us<r.them?'On a tout donné, je suis fier de vous.':'Beau match, bravo !'}`);
  Object.keys(r.sc).slice(0,2).forEach(id=>{const p=byId(id);if(p&&p.id!==S.hero)chatPush(p.id,`J’ai marqué pour de vrai 😍⚽`);else if(p&&mates[0])chatPush(mates.shift().id,`${first(p)} quel but ce week-end !! 🔥`)});
  if(mates[0])chatPush(mates.shift().id,pick(['C’était trop bien ce vrai match !!','Vivement le prochain samedi !! 🏑','Mes parents ont filmé le match 📹']))}
const CHAT_REP=[['💪','Bravo l’équipe !'],['🔥','On lâche rien !'],['😂','Mdr'],['🏑','Qui vient à l’entraînement ?'],['⚽','On va gagner le prochain !']];
const CHAT_ANS={'Bravo l’équipe !':['Merci capitaine !! 🥰','Toi aussi t’as été top !'],'On lâche rien !':['JAMAIS 💪💪','Allez Grez !!! 💚'],'Mdr':['😂😂😂','ptdr'],'Qui vient à l’entraînement ?':['Moi !! 🙋','Je serai là 👍','Moi mais j’arrive un peu en retard'],'On va gagner le prochain !':['Ouiii on va les éclater 😤','Grave !! 🔥']};
function chatWho(w){if(w==='coach')return ['🧢','Max (coach adjoint)','#1E88E5'];const p=byId(w);if(!p)return ['🙂','Un coéquipier','#888'];return [`<span class="chav" style="background:${S.teams[0].color}">${esc(first(p).slice(0,1))}</span>`,first(p),S.teams[0].color]}
function openChat(){S.chatU=0;save();render();const L=S.chat||[],H=heroP(),m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="box mid fit chatbox" role="dialog" aria-modal="true" aria-label="Groupe de l’équipe"><div class="row" style="justify-content:space-between;flex:none"><h2>💬 ${esc(S.teams[0].name)} ${catOf()} 🏑</h2><button class="btn go" data-act="closeinfo">Fermer</button></div>
   <div class="chatl" id="chatl">${L.length?L.map(x=>{if(x.me)return `<div class="cmsg me"><p>${esc(x.t)}</p></div>`;const [av,nm]=chatWho(x.w);return `<div class="cmsg"><span class="cav">${av}</span><div><b>${esc(nm)}</b><p>${esc(x.t)}</p></div></div>`}).join(''):'<p class="hint">Le groupe est encore calme… Joue un match pour voir les messages de tes coéquipiers !</p>'}</div>
   <div class="chatr">${CHAT_REP.map(([ic,t])=>`<button class="btn sm" data-act="chatrep" data-v="${esc(t)}">${ic} ${esc(t)}</button>`).join('')}</div><p class="hint" style="flex:none;margin:4px 0 0">Tu écris en tant que ${H&&S.heroMode?'⭐ '+esc(first(H)):'coach'}.</p></div>`;
  const l=$('#chatl');if(l)l.scrollTop=l.scrollHeight}
function chatReply(t){chatPush(S.heroMode&&S.hero?S.hero:'coach',t,true);S.chatU=0;const ans=CHAT_ANS[t]||['👍'],mates=chatMates();
  if(!S.chatR){S.chatR=1;S.players.forEach(p=>p.moral=clamp(moralOf(p)+2,10,100));unlock('groupe');toast('💬 Ton message motive l’équipe : moral +2 !')}
  save();openChat();setTimeout(()=>{if(!$('.chatbox'))return;const p=pick(mates);if(!p)return;chatPush(p.id,pick(ans));S.chatU=0;save();openChat()},900)}

