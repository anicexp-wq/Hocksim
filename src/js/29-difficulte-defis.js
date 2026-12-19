/* ======================= v78 : difficulté auto · défis perso · consignes parlées · paysage ======================= */
/* ---------- 6. difficulté qui s'adapte au niveau réel de l'enfant ---------- */
function adaptK(M){if(!S||S.adaptOn===false)return 1;let k=(S.adapt&&S.adapt.k)||1;if(M&&M.us!=null){const gd=M.us-M.them;if(gd>=3)k*=1.05;else if(gd<=-3)k*=.95}return k}
function adaptAfterMatch(M){if(!S||S.adaptOn===false||!M.pil||!M.pil.acts||M.fast)return;S.adapt=S.adapt||{k:1,hist:[]};const h=M.h||{ok:0,ko:0},n=h.ok+h.ko;if(n<4)return;
  const r=h.ok/n,gd=M.us-M.them,old=S.adapt.k,d=clamp((r-.58)*.16+clamp(gd,-3,3)*.02,-.05,.05);S.adapt.k=clamp(old+d,.82,1.15);
  S.adapt.hist=(S.adapt.hist||[]).concat([{r:Math.round(r*100),gd,k:+S.adapt.k.toFixed(3)}]).slice(-10);
  M.adaptMsg=Math.abs(S.adapt.k-old)<.008?null:S.adapt.k>old?'🎚️ Tu progresses : les prochains adversaires seront un peu plus coriaces !':'🎚️ Les prochains adversaires seront un peu plus faciles, pour que tu progresses à ton rythme.'}
function adaptLabel(){const k=(S.adapt&&S.adapt.k)||1;return k<.9?'Facile':k<.97?'Doux':k<=1.03?'Normal':k<1.09?'Costaud':'Expert'}
/* ---------- 7. défis personnels pendant le match ---------- */
const PCH={feint:['⚔️','Réussis {n} feintes',3],perfect:['🎯','{n} tirs parfaits (dans le vert)',2],tackle:['🛡️','Gagne {n} tacles',3],pass:['🤝','Réussis {n} belles passes',4],
  push:['💨','{n} « pousse et file » réussis',2],icp:['✋','Fais {n} interceptions',2],goal:['🥅','Marque {n} but',1],combo:['🔥','Fais un combo ×{n}',4]};
function pchInit(M){if(M.pch||M.fast)return;const hi=pilHi(M);if(hi<0)return;const role=slots()[hi][0];
  let pool=role==='D'?['tackle','icp','pass','feint','push','combo']:role==='A'?['goal','perfect','feint','push','combo','pass']:['pass','feint','push','tackle','perfect','combo'];
  pool=shuffle(pool.slice());const u8=isU8();M.pch=pool.slice(0,2).map(k=>({k,n:Math.max(1,Math.round(PCH[k][2]*(u8?.7:1))),p:0,done:false}));pchDraw(M)}
function pilEv(M,k,v){if(!M||!M.pch)return;M.pch.forEach(c=>{if(c.done||c.k!==k)return;c.p=k==='combo'?Math.max(c.p,v||0):c.p+1;if(c.p>=c.n){c.p=c.n;c.done=true;pchWin(M,c)}});pchDraw(M)}
function pchWin(M,c){S.coins=(S.coins||0)+30;chestAdd(8);setTimeout(()=>{callout(`${PCH[c.k][0]} DÉFI RÉUSSI ! +30 🪙`,'ok',true);SND.fanfare?SND.fanfare():SND.ding()},500);
  if(M.pch.every(x=>x.done)&&!M.pchAll){M.pchAll=true;S.coins+=20;setTimeout(()=>toast('🏅 Les 2 défis réussis ! +20 🪙 en bonus'),1800)}}
function pchTxt(c){return PCH[c.k][1].replace('{n}',c.n)}
function pchDraw(M){const host=$('#mpitch')&&$('#mpitch').parentElement;if(!host||!M.pch)return;let el=host.querySelector('.pilch');if(!el){el=document.createElement('div');el.className='pilch';host.appendChild(el)}
  const h=M.pch.map(c=>`<span class="${c.done?'ok':''}" title="${esc(pchTxt(c))}">${PCH[c.k][0]} ${c.done?'✔':`${c.p}/${c.n}`}</span>`).join('');if(el.innerHTML!==h)el.innerHTML=h}
function pchIntroHTML(M){return M.pch?`<p class="hint" style="margin:6px 0 0">🎯 Tes défis du match : ${M.pch.map(c=>`<b>${PCH[c.k][0]} ${esc(pchTxt(c))}</b>`).join(' · ')} (+30 🪙 chacun)</p>`:''}
function pchEndHTML(M){return M.pch?`<p style="margin:6px 0 0"><b>🎯 Défis :</b> ${M.pch.map(c=>`${PCH[c.k][0]} ${esc(pchTxt(c))} ${c.done?'✔ +30 🪙':`(${c.p}/${c.n})`}`).join(' · ')}</p>`:''}
/* ---------- 8. consignes lues à voix haute + pictogrammes animés ---------- */
const PIL_SAY={carry:'Tu as la balle ! Glisse vers l’avant pour accélérer, ou touche un copain pour passer.',duel:'Duel ! Va du côté sans mur rouge !',mate:'Touche ton joueur pour demander la balle !',opp:'Touche l’adversaire qui a la balle pour la lui prendre !',loose:'Cours vers la balle !',shoot:'Reste appuyé sur le but, et lâche dans le vert !'};
function pilVoice(M,k){if(!readOn()||!SND.say||M.fast)return;const P=pilS(M),now=pilNow();if(k===P.vk&&now-(P.vT||0)<9000)return;if(now-(P.vT||0)<3500&&k!=='duel')return;P.vk=k;P.vT=now;SND.say(PIL_SAY[k],true)}
function pilPicto(k){return {carry:L3.cam2&&L3.cam2.sd?'<i class="pp rt">👉</i>':'<i class="pp up">👆</i>',duel:'<i class="pp side">👆</i>',mate:'<i class="pp tap">👆</i>',opp:'<i class="pp tap">👆</i>',loose:'<i class="pp tap">👆</i>',shoot:'<i class="pp hold">👆</i>'}[k]||''}
