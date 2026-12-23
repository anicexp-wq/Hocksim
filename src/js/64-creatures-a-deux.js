/* ======================= CROSSES & CRÉATURES À DEUX : duel entre frères et sœurs, ou aventure ensemble (chacun ses créatures) ======================= */
const CCO=['#2FA8FF','#FF4F9E'];
/* faire quelque chose dans la partie d'un autre enfant de la maison (rien si elle n'existe pas) */
function ccAs(k,fn){if(k===SLOT)return fn();const d=loadSlot(k);if(!d||!d.teams||!d.players)return null;const S0=S,K0=SLOT,N0=NOSV;try{NOSV=N0||K0==='test';S=d;SLOT=k;const r=fn();save();return r}catch(e){console.warn(e);return null}finally{S=S0;SLOT=K0;NOSV=N0}}
const ccKidN=k=>{if(k==='test')return 'Test';const d=slotData(k),h=d&&d.players&&d.hero?d.players.find(p=>p.id===d.hero):null;return h?first(h):{u12:'Ereor',u10:'Anako',u8:'Oriem'}[k]||SLOTS[k].cat};
const ccOth=()=>slotKs().filter(k=>k!==SLOT);
/* l'équipe de cet enfant : ses titulaires, leurs évolutions et leurs objets */
const ccKidT=(k,rc,lv)=>ccAs(k,()=>ccMine(rc,lv))||ccTeam(rc,lv);
const ccPLv=p=>p.evo?Math.max(p.evo.t*2,(p.sk||[]).length+p.evo.t):(p.sk||[]).length,ccLvAvg=t=>t.players.reduce((a,p)=>a+ccPLv(p),0)/t.players.length;
/* équipes égales : on complète la moins avancée, sans rien enlever à personne */
function ccLift(t,avg,pc){t.players.forEach(p=>{p.sk=(p.sk||[]).slice();const pool=shuffle(p.role==='gk'?['mu','sc']:['gl','la','ca','ta','fu','po','oe','co','sc']);let n=9;while(ccPLv(p)<avg-.4&&n--){if(!p.evo&&avg>=2)p.evo={k:Math.random()<.5?'a':'b',t:avg>=4?2:1};else{const k=pool.pop();if(!k)break;if(!p.sk.includes(k))p.sk.push(k)}}});
  let m=Math.round(pc-ccPieces(t));for(const p of shuffle(t.players.filter(p=>p.role!=='gk')))for(const z of CCSL){if(m<1)return t;p.eq=p.eq||{};if(!p.eq[z]){const w=CCSL.map(y=>p.eq[y]).find(Boolean);p.eq[z]=w||(Math.random()<.5?t.race:pick(ccRaces()));m--}}return t}
/* ---------- duel ---------- */
function ccDuoSel(P){P.ka=P.ka||SLOT;P.kb=P.kb&&P.kb!==P.ka?P.kb:slotKs().find(k=>k!==P.ka);if(P.eq==null)P.eq=1;return w=>`<div class="ccseg cckid" style="--c:${CCO[w==='a'?0:1]}">${slotKs().map(k=>`<button data-cc="kid" data-w="${w}" data-v="${k}" aria-pressed="${P['k'+w]===k}">${esc(ccKidN(k))}<small>${slotLb(k)}</small></button>`).join('')}</div>`}
function ccDuoInfo(k,rc){const r=ccAs(k,()=>{const t=ccMine(rc,'n8');return {l:ccLvAvg(t),p:ccPieces(t)}});return r&&(r.l||r.p)?`<p class="cchint">🧬 Son équipe : ${r.l>=.1?`niveau moyen ${(1+r.l).toFixed(1)}`:'débutante'}${r.p?` · 🎒 ${r.p} objet${r.p>1?'s':''}`:''}</p>`:'<p class="cchint">🧬 Équipe débutante : elle grandit à chaque match.</p>'}
function ccDuoTeams(P){const A=ccKidT(P.ka,P.a,P.lv),B=ccKidT(P.kb,P.b,P.lv);A.name=ccKidN(P.ka);B.name=ccKidN(P.kb);if(P.eq){const a=ccLvAvg(A),b=ccLvAvg(B),x=ccPieces(A),y=ccPieces(B);ccLift(A,b,y);ccLift(B,a,x)}return [A,B]}
/* ---------- ensemble : la moitié des créatures à chacun ---------- */
function ccCoOn(){const o=ccS().co;return o&&SLOTS[o.k]&&o.k!==SLOT?o:null}
function ccCoMix(A,lv){const o=ccCoOn();if(!o)return A;const B=ccKidT(o.k,o.rc,'n8'),R=A.players.filter(p=>p.role!=='gk'),n=Math.ceil(R.length/2),star=R.findIndex(p=>p.star);if(star>=n){const s=R.splice(star,1)[0];R.unshift(s)}
  const out=[A.players.find(p=>p.role==='gk')];R.forEach((p,i)=>{if(i<n)out.push({...p,own:0});else{const q=B.players.find(z=>z.role===p.role)||ccAs(o.k,()=>{const w=ccWho(o.rc,p.role),q=ccSqP(o.rc,p.role);return {...w,role:p.role,sk:q.sk.slice(),evo:ccEv(q),eq:q.eq?{...q.eq}:null,k:p.role}})||ccOne(o.rc,p.role);out.push({...q,rc:o.rc,own:1,leg:0})}});
  out[0].own=0;A.players=out;A.line=out.slice(1).map(p=>p.role);A.rc2=o.rc;A.co=o;A.name=`${ccKidN(SLOT)} et ${ccKidN(o.k)}`;return A}
const ccCoBar=()=>{const o=ccCoOn();return o?`<div class="ccco"><img src="${ccFigURL(o.rc,'but',CCR[o.rc].col,1)}" alt=""><p><b>👫 À deux avec ${esc(ccKidN(o.k))}</b><br>Il ou elle joue les ${CCR[o.rc].n}, tu joues les tiens.</p><button class="ccb" data-cc="cooff">Seul</button></div>`:`<button class="ccb big" data-cc="co">👫 Jouer à deux, ensemble <small>Chacun la moitié des créatures</small></button>`};
function openCo(){const C=ccS(),P=openCo.p=openCo.p||{k:(C.co&&C.co.k!==SLOT&&C.co.k)||ccOth()[0],rc:C.co&&C.co.rc||'tro'};if(P.k===SLOT)P.k=ccOth()[0];
  ccPage(`${ccTop('👫 Jouer ensemble','duoh')}<p class="cclead">Une seule équipe, deux entraîneurs contre l’ordinateur !</p><div class="ccinfo"><p><b style="color:${CCO[0]}">● ${esc(ccKidN(SLOT))}</b> dirige les créatures au cercle bleu.</p><p><b style="color:${CCO[1]}">● L’autre joueur</b> dirige celles au cercle rose : ses créatures à lui, avec leurs évolutions et leurs objets.</p><p>Les deux peuples ont chacun leur pouvoir, et tout le monde gagne de l’expérience.</p></div>
   <h3>Qui joue avec toi ?</h3><div class="ccseg cckid" style="--c:${CCO[1]}">${ccOth().map(k=>`<button data-cc="cok" data-v="${k}" aria-pressed="${P.k===k}">${esc(ccKidN(k))}<small>${slotLb(k)}</small></button>`).join('')}</div>
   <h3>Son peuple</h3><div class="ccraces">${ccRaces().map((k,i)=>`<button data-cc="cor" data-v="${k}" aria-pressed="${P.rc===k}"><img src="${ccFigURL(k,'but',CCR[k].col,i)}" alt=""><span>${CCR[k].n}</span></button>`).join('')}</div>${ccDuoInfo(P.k,P.rc)}
   <button class="ccb big gold" data-cc="coav">🗺️ L’Aventure à deux</button><button class="ccb big" data-cc="coq">⚔️ Un match contre l’ordinateur</button>`)}
function openDuoHub(){const H=vsJ('hmj-ccduel',{}),L=Object.keys(H).filter(k=>H[k].n).slice(0,3);ccPage(`${ccTop('👫 À deux','home')}<div class="cchero"><img src="${ccFigURL('hum','but',CCO[0],1)}" alt=""><img src="${ccFigURL('tro','but',CCO[1],2)}" alt=""></div>
   <button class="ccb big gold" data-cc="co">🤝 Ensemble <small>L’Aventure ou un match, dans la même équipe contre l’ordinateur</small></button><button class="ccb big" data-cc="duo">⚔️ Duel <small>L’un contre l’autre, chacun avec ses créatures, ses évolutions et ses objets</small></button>
   ${L.length?`<h3>Les duels de la maison</h3><div class="ccinfo">${L.map(k=>{const [a,b]=k.split('|');return `<p>${esc(ccKidN(a))} <b>${H[k].a}</b> – <b>${H[k].b}</b> ${esc(ccKidN(b))}</p>`}).join('')}</div>`:''}`)}
/* à qui est cette créature ? */
const ccOwn=p=>CX&&CX.co&&p&&p.s===0&&p.own!=null?{n:CX.co.n[p.own],c:CCO[p.own]}:null;
const ccOwnT=p=>{const o=ccOwn(p);return o?`<span class="ccown" style="--c:${o.c}">● ${esc(o.n)}</span> `:''};
/* ---------- après le match : chacun reçoit ce qu'il a gagné, dans sa partie ---------- */
function ccDuoDay(){const d=new Date().toDateString(),R=vsJ('hmj-ccd',{});if(R.d!==d){R.d=d;R.n=0}R.n++;vsPut('hmj-ccd',R);return R.n}
const ccKidBox=(k,c,h)=>`<div class="cckbox" style="--c:${c}"><h3>${esc(ccKidN(k))}</h3>${h}</div>`;
function ccXPk(k,G,best,rc,flt,s){const r0=openSq.rc,h=ccAs(k,()=>ccXP(G,best,rc,flt,s));if(k!==SLOT)openSq.rc=r0;return h==null?'':k===SLOT?h:h.replace(/data-cc="squp"|data-cc="sqp"/g,'disabled')}
function ccDuoFin(G,best,w,l){const P=CX.duo;if(!P)return'';const key=[P.ka,P.kb].sort().join('|'),H=vsJ('hmj-ccduel',{}),h=H[key]=H[key]||{a:0,b:0,n:0};h.n++;if(w||l)h[(key.split('|')[0]===P.ka)===w?'a':'b']++;vsPut('hmj-ccduel',H);const n=ccDuoDay();
  return `<p class="cclead">🏆 ${esc(ccKidN(key.split('|')[0]))} ${h.a} – ${h.b} ${esc(ccKidN(key.split('|')[1]))}</p>`+[[P.ka,0,w],[P.kb,1,l]].map(([k,s,v])=>{const lo=n<=4?ccAs(k,()=>ccLoot('quick',v,G,G.tm[1-s].race)):'';return ccKidBox(k,CCO[s],(lo?k===SLOT?lo:ccLootT(lo):'')+ccXPk(k,G,best,G.tm[s].race,p=>!0,s))}).join('')}
const ccLootT=h=>h.includes('data-cc="chest"')?'<p>🎁 <b>Un coffre gagné !</b> Il s’ouvre dans sa partie.</p>':'<p>🗝️ Une demi-clé gagnée.</p>';
function ccCoFin(G,best,w,mode,ch){const o=CX.co;if(!o)return'';let h=ccAs(o.k,()=>{let t='';S.coins=(S.coins||0)+(w?15:6);if(mode==='av'&&w){const A=ccS().av;if(!A.race)A.race=o.rc;if(ch<=ccAvN()){const neu=A.st[ch]==null;ccAvAfter(ch,G,w);if(neu)t+=`<p>🗺️ Son Aventure avance aussi : morceau ${ccAvN()}/9 !</p>`}}return t+ccLootT(ccLoot('quick',w,G,G.tm[1].race))});return ccKidBox(o.k,CCO[1],(h||'')+ccXPk(o.k,G,best,o.rc,p=>p.own===1,0))}
function ccDuoClick(a,v,b){const keep=f=>{const y=$('#ccr').scrollTop;f();$('#ccr').scrollTop=y};
  if(a==='duoh'){openDuoHub();return true}if(a==='co'){openCo();return true}if(a==='cooff'){ccS().co=null;save();toast('Tu joues seul.');keep(()=>$('#ccr .ccmap')?openAv():ccChoose('quick'));return true}
  if(a==='cok'){openCo.p.k=v;keep(openCo);return true}if(a==='cor'){openCo.p.rc=v;keep(openCo);return true}if(a==='coav'||a==='coq'){ccS().co={...openCo.p};save();a==='coav'?openAv():ccChoose('quick');return true}
  if(a==='kid'){const P=ccChoose.p,w=b.dataset.w,z=w==='a'?'b':'a';if(P['k'+z]===v)P['k'+z]=P['k'+w];P['k'+w]=v;keep(()=>ccChoose('duo'));return true}if(a==='eqd'){ccChoose.p.eq=+v;keep(()=>ccChoose('duo'));return true}return false}
