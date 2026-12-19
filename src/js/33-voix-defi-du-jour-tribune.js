/* ======================= v87 : commandes vocales en match · défi du jour · tribune vivante · rival qui apprend ======================= */
/* ---------- 3. commandes vocales pendant le match ---------- */
const VC={rec:null,on:false,want:false,fired:{},last:0,lastK:'',chkT:0};
const VCMDS=[['pass',/\b(PASSE|PASSES|PASSER|PASS)\b/],['shoot',/\b(TIRE|TIRES|TIR|SHOOT|FRAPPE|FRAPPES)\b/],['ici',/\b(ICI|MOI|A MOI)\b/],['tackle',/\b(TACLE|TACKLE|PRENDS|PRENDS LA)\b/],
  ['sprint',/\b(SPRINT|COURS|VITE|FONCE)\b/],['push',/\b(POUSSE|FILE)\b/],['left',/\b(GAUCHE)\b/],['right',/\b(DROITE)\b/],['spec',/\b(SPECIAL|GESTE|SUPER)\b/]];
function vcNorm(t){return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z ]/g,' ')}
function vcWanted(){const M=ui.match;return !!(S&&S.voiceCtl&&SR&&M&&!M.done&&!M.fast&&pilOn(M)&&!ui.hm)}
function vcStart(){if(VC.on||!SR)return;try{const r=new SR();r.lang='fr-FR';r.continuous=true;r.interimResults=true;r.maxAlternatives=2;VC.rec=r;VC.fired={};
  r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){const res=e.results[i];let txt='';for(const alt of res)txt+=' '+alt.transcript;txt=vcNorm(txt);
      for(const [k,re] of VCMDS){const key=i+':'+k;if(VC.fired[key])continue;if(re.test(txt)){VC.fired[key]=1;vcDo(k);break}}}};
  r.onend=()=>{VC.on=false;VC.rec=null;vcBadge()};r.onerror=ev=>{VC.on=false;if(ev&&(ev.error==='not-allowed'||ev.error==='service-not-allowed')){S.voiceCtl=false;save();toast('🎤 Micro refusé : commandes vocales coupées')}};
  r.start();VC.on=true;vcBadge()}catch(e){VC.on=false}}
function vcToggle(){S.voiceCtl=!S.voiceCtl;save();if(!S.voiceCtl)vcStop();VC.chkT=0;vcBadge();toast(S.voiceCtl?'🎙️ Commandes vocales : crie « PASSE ! », « TIRE ! », « ICI ! », « TACLE ! », « SPRINT ! », « GAUCHE / DROITE » (feintes)…':'🔇 Commandes vocales coupées')}
function vcStop(){try{if(VC.rec)VC.rec.abort()}catch(e){}VC.on=false;VC.rec=null;vcBadge()}
function vcTick(){const n=performance.now();if(n-VC.chkT<800)return;VC.chkT=n;const w=vcWanted();if(w&&!VC.on)vcStart();else if(!w&&VC.on)vcStop()}
function vcBadge(){document.querySelectorAll('.vcb').forEach(b=>{b.classList.toggle('live',VC.on);b.textContent=S&&S.voiceCtl?(VC.on?'🎤':'🎙️'):'🔇'})}
function vcDo(k){const M=ui.match;if(!M||!pilOn(M))return;const n=performance.now();if(k===VC.lastK&&n-VC.last<700)return;VC.last=n;VC.lastK=k;const P=pilS(M),E=M.eng,o=E.ball.own,hi=pilHi(M);P.last=n;
  callout('🎤 '+{pass:'PASSE !',shoot:'TIR !',ici:'ICI !',tackle:'TACLE !',sprint:'SPRINT !',push:'POUSSE !',left:'GAUCHE !',right:'DROITE !',spec:'SPÉCIAL !'}[k],'pass',true);
  if(k==='pass'){fsAct(M,'pass');return}
  if(k==='shoot'){if(pilCarry(M)){pilShoot(M,.6)}else if(o&&o.s==='u')pilShoot(M,0);return}
  if(k==='ici'){callBall();return}
  if(k==='tackle'){if(o&&o.s==='o'&&hi>=0)pilLunge(M,o.i);return}
  if(k==='sprint'){P.sprintT=n+1500;return}
  if(k==='push'){if(pilCarry(M))pilSwipe(M,{x:1,y:0});return}
  if(k==='left'||k==='right'){if(pilCarry(M))pilSwipe(M,{x:0,y:k==='left'?1:-1});return}
  if(k==='spec'){fsAct(M,'spec');return}}
/* ---------- 4. défi du jour ---------- */
const DAILY=[
  {id:'egal',ic:'⚖️',t:'Tu es mené 0-1 et il reste {r} minutes : égalise !',left:8,us:0,them:1,goal:'draw'},
  {id:'win1',ic:'🎯',t:'1-1, plus que {r} minutes : marque le but de la victoire !',left:6,us:1,them:1,goal:'win'},
  {id:'hold',ic:'🧱',t:'Tu mènes 1-0 : tiens le score pendant {r} minutes sans encaisser !',left:8,us:1,them:0,goal:'clean'},
  {id:'remont',ic:'🔥',t:'Mené 0-2 à {r} minutes de la fin : renverse le match !',left:12,us:0,them:2,goal:'win'},
  {id:'star',ic:'⭐',t:'0-0 : {r} minutes pour que ton joueur ⭐ marque un but !',left:10,us:0,them:0,goal:'hero'},
  {id:'show',ic:'🎉',t:'Tu mènes 2-0 : marque encore 2 buts en {r} minutes !',left:10,us:2,them:0,goal:'plus2'},
  {id:'clean2',ic:'🛡️',t:'2-1 pour toi, l’adversaire pousse : ne prends aucun but pendant {r} minutes !',left:9,us:2,them:1,goal:'clean'}];
function dayKey(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekKey(d=new Date()){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate());const dow=(t.getDay()+6)%7;t.setDate(t.getDate()-dow);return dayKey(t)}
function dailyToday(){const k=dayKey(),h=Math.abs(hsh('jour'+k));const sc=DAILY[h%DAILY.length];return {...sc,left:isU8()?Math.max(5,Math.round(sc.left*.65)):sc.left,key:k}}
function dailyRec(){try{return JSON.parse(localStorage.getItem('hmj-daily')||'{}')}catch(e){return {}}}
function dailySaveRec(r){try{localStorage.setItem('hmj-daily',JSON.stringify(r))}catch(e){}}
function dailyOpp(){const ids=divIds(S.div).filter(id=>id!==0&&!team(id).special);return ids.length?ids[Math.abs(hsh('opp'+dayKey()))%ids.length]:1}
function dailyText(sc){return sc.t.replace('{r}',sc.left)}
function openDaily(){const sc=dailyToday(),R0=dailyRec(),d=(R0.days||{})[sc.key]||{},me=d[SLOT],wk=(R0.weeks||{})[weekKey()]||{},opp=team(dailyOpp()),m=$('#modal');m.hidden=false;
  const fam=Object.entries(SLOTS).map(([k,v])=>{const r=d[k],w=wk[k]||0;return `<tr><td><b>${v.cat}</b></td><td>${r?(r.ok?'✅ réussi':`❌ ${r.tries} essai${r.tries>1?'s':''}`):'—'}</td><td>${'🏅'.repeat(Math.min(5,w))}${w>=5?' Champion !':` ${w}/5`}</td></tr>`}).join('');
  m.innerHTML=`<div class="box mid fit" role="dialog" aria-modal="true" aria-label="Défi du jour"><div class="row" style="justify-content:space-between;flex:none"><h2>📅 Défi du jour</h2><button class="btn sm" data-act="closeinfo">Fermer</button></div>
   <div class="dailyc"><span class="dic">${sc.ic}</span><p><b>${esc(dailyText(sc))}</b></p><small>Adversaire : ${esc(opp?opp.name:'?')} · Un nouveau défi chaque jour.</small></div>
   ${me&&me.ok?'<p class="hint">✅ Déjà réussi aujourd’hui ! Tu peux rejouer pour le plaisir (la récompense ne compte qu’une fois).</p>':'<p class="hint">Récompense : <b>+40 🪙</b> · 5 défis réussis dans la semaine = 🏅 poster « Champion de la semaine » pour le vestiaire.</p>'}
   <h4 style="margin:10px 0 4px">👨‍👩‍👧 Les records de la famille</h4><table class="tbl dailyt"><tbody><tr><th>Partie</th><th>Aujourd’hui</th><th>Cette semaine</th></tr>${fam}</tbody></table>
   <p class="hint">Série en cours : ${R0.streak&&R0.streak[SLOT]?R0.streak[SLOT].n:0} jour(s) d’affilée pour ${SLOTS[SLOT].cat}.</p>
   <button class="btn go bigbtn" data-act="dailygo">${sc.ic} Relever le défi !</button></div>`}
function dailyGo(){ui.dailyGo=true;ui.dailyOpp=dailyOpp();closeModal();ui.tab='club';startMatch()}
function dailyApply(M){const sc=dailyToday();M.daily=sc;MATCH_MIN=isU8()?30:50;HALF=isU8()?15:25;const st=MATCH_MIN-sc.left;M.min=st;M.shownMin=st;M.us=sc.us;M.them=sc.them;M.dStart={us:sc.us,them:sc.them};
  setTimeout(()=>{say(st,`📅 Défi du jour : ${dailyText(sc)}`,'info');toast(`${sc.ic} ${dailyText(sc)}`);updateMatchView()},600)}
function dailyEnd(M){ui.dailyGo=false;const sc=M.daily;if(!sc)return;const d0=M.dStart||{us:0,them:0};
  const ok={draw:M.us>=M.them,win:M.us>M.them,clean:M.them===d0.them,hero:(M.scorers||[]).includes(S.hero),plus2:M.us-d0.us>=2}[sc.goal];M.dailyOk=!!ok;
  const R0=dailyRec();R0.days=R0.days||{};const day=R0.days[sc.key]=R0.days[sc.key]||{};const me=day[SLOT]=day[SLOT]||{tries:0,ok:false};me.tries++;
  if(ok&&!me.ok){me.ok=true;S.coins=(S.coins||0)+40;chestAdd(10);R0.weeks=R0.weeks||{};const wk=R0.weeks[weekKey()]=R0.weeks[weekKey()]||{};wk[SLOT]=(wk[SLOT]||0)+1;
    R0.streak=R0.streak||{};const s0=R0.streak[SLOT]||{n:0,last:null},y=new Date();y.setDate(y.getDate()-1);s0.n=s0.last===dayKey(y)?s0.n+1:1;s0.last=sc.key;R0.streak[SLOT]=s0;
    if(wk[SLOT]===5){vestS();if(!S.vestOwn.poster.includes('champion'))S.vestOwn.poster.push('champion');setTimeout(()=>toast('🏅 5 défis cette semaine : poster « Champion de la semaine » débloqué dans le vestiaire !'),2600)}
    setTimeout(()=>toast('📅 Défi du jour réussi ! +40 🪙'),1200)}
  const keep=Object.keys(R0.days).sort().slice(-14);R0.days=Object.fromEntries(keep.map(k=>[k,R0.days[k]]));dailySaveRec(R0)}
/* ---------- 7. tribune et mascotte vivantes (vue 3D) ---------- */
function cheer(v){L3.cheer=Math.min(2.5,(L3.cheer||0)+v);if(v>=2){const club=S.teams[0].color;L3.conf=Array.from({length:60},(_,i)=>({x:Math.random(),y:-Math.random()*.3,vx:(Math.random()-.5)*.15,vy:.25+Math.random()*.35,r:Math.random()*6,c:i%3?club:['#FFD21F','#fff','#ff5aa5'][i%3]}))}}
function drawCheerFX(c,W,H,dt,t){const ch=L3.cheer||0;if(L3.conf&&L3.conf.length){L3.conf.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*6});L3.conf=L3.conf.filter(p=>p.y<1.1);L3.conf.forEach(p=>{c.save();c.translate(p.x*W,p.y*H);c.rotate(p.r);c.fillStyle=p.c;c.fillRect(-4,-2.5,8,5);c.restore()})}
  if(ch>.6){const club=S.teams[0].color,n=Math.min(7,Math.ceil(ch*3));for(let i=0;i<n;i++){const x=W*(i+.5)/n,up=Math.abs(Math.sin(t/160+i))*10*Math.min(1,ch),y=H-6-up;c.save();c.globalAlpha=Math.min(1,ch-.4);c.strokeStyle='#eee';c.lineWidth=2;c.beginPath();c.moveTo(x,y+20);c.lineTo(x,y-22);c.stroke();const wv=Math.sin(t/110+i)*5;c.fillStyle=club;c.strokeStyle='#1d1d24';c.beginPath();c.moveTo(x,y-22);c.quadraticCurveTo(x+14,y-22+wv,x+28,y-18);c.lineTo(x+28,y-4);c.quadraticCurveTo(x+14,y-6+wv,x,y-8);c.closePath();c.fill();c.lineWidth=1.5;c.stroke();c.restore()}}}
function drawCrowd(c,P,t,f,dt,onlyM){L3.cheer=Math.max(0,(L3.cheer||0)-dt*.5);const ch=L3.cheer||0,club=S.teams[0].color,oc=ui.match&&ui.match.opp?ui.match.opp.color:'#888';
  const olaX=((t/2600)%1.6)-.3,olaOn=ch>.3||((t/1000)%25)<6;
  for(let i=0;i<(onlyM?0:110);i++){const u=(i*37%110)/110,v=(i*53%13)/13;let lift=Math.sin(t/300+i)*.8;if(olaOn){const dd=Math.abs(u-olaX);if(dd<.08)lift-=(1-dd/.08)*(6+ch*4)}if(ch>.2)lift-=Math.abs(Math.sin(t/120+i*1.7))*ch*3;
    const q=P(-6+u*(RPL+12),.6+v*4.8,RPW+7+v*6.5);if(!q)continue;const r=Math.max(1.6,.4*f/q[2]);c.fillStyle=i%5===0?oc:i%2?club:`hsl(${i*47%360},45%,${58+(i%3)*8}%)`;c.beginPath();c.arc(q[0],q[1]+lift,r,0,7);c.fill();
    if(i%9===0){const fx=q[0],fy=q[1]+lift-r*2.2,w=r*3.2,wv=Math.sin(t/140+i)*r*.8;c.strokeStyle='#ddd';c.lineWidth=1;c.beginPath();c.moveTo(fx,fy+r*2);c.lineTo(fx,fy-r*1.2);c.stroke();c.fillStyle=club;c.beginPath();c.moveTo(fx,fy-r*1.2);c.quadraticCurveTo(fx+w/2,fy-r*1.2+wv,fx+w,fy-r*.6);c.lineTo(fx+w,fy+r*.6);c.quadraticCurveTo(fx+w/2,fy+wv,fx,fy);c.closePath();c.fill()}}
  /* mascotte du vestiaire au bord du terrain */
  const V=S.vest,ms=V&&V.mascot&&V.mascot!=='none'?(VEST.mascot.find(z=>z[0]===V.mascot)||[])[1]:null;
  if(ms){L3.mascX=L3.mascX==null?RPL/2:L3.mascX+(clamp((L3.bX??RPL/2)-5,3,RPL-3)-L3.mascX)*Math.min(1,dt*1.5);const mz=L3.inv&&L3.inv.C[2]<RPW/2?-1.8:RPW+1.6,q=P(L3.mascX,0,mz);if(q){const sz=Math.max(18,2.4*f/q[2]),j=Math.abs(Math.sin(t/(ch>.2?110:260)))*sz*(ch>.2?.5:.18);c.save();c.translate(q[0],q[1]-j);c.rotate(Math.sin(t/(ch>.2?90:400))*(ch>.2?.35:.12));c.font=`${sz}px sans-serif`;c.textAlign='center';c.fillText(ms,0,0);c.restore()}}}
/* ---------- 8. le rival apprend tes feintes ---------- */
function habSide(sd){return sd>0?'L':'R'}
function habNote(M,sd){const R0=riv(M.opp.id);R0.hab=R0.hab||{L:0,R:0};R0.hab[habSide(sd)]++;S.hab=S.hab||{L:0,R:0};S.hab[habSide(sd)]++}
function habBias(M){const R0=riv(M.opp.id),h=R0.hab||{L:0,R:0},n=h.L+h.R;if(n<4)return null;const pL=h.L/n;if(pL>=.62)return {side:1,p:pL};if(pL<=.38)return {side:-1,p:1-pL};return null}
function habDecay(M){const R0=riv(M.opp.id);if(R0.hab){R0.hab.L=Math.round(R0.hab.L*.7*10)/10;R0.hab.R=Math.round(R0.hab.R*.7*10)/10}}
function habIntro(M){if(M.habTold)return;M.habTold=true;const b=habBias(M);if(!b)return;const cn=M.cap?M.cap.name:M.opp.name;
  setTimeout(()=>{toast(`😤 ${cn} a étudié tes feintes : ils bloquent souvent ta ${b.side>0?'gauche':'droite'} ! Varie ton jeu.`);say(M.min,`😤 ${M.opp.name} a remarqué que ${first(heroP())} feinte souvent à ${b.side>0?'gauche':'droite'}.`,'foul')},2500)}

