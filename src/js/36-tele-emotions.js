/* ======================= réalisation télé ======================= */
function tvShot(M,fl){if(!G3.tv||!M||M.fast)return;const n=performance.now();L3.tvShot={t:n,T:fl.T,res:fl.res,s:fl.from&&fl.from.s,x:fl.x1,y:fl.y1};}
function tvSlowK(){const s=L3.tvShot;if(!s||!G3.tv)return 1;const e=(performance.now()-s.t)/1000;if(e<0||e>s.T/.42+.35)return 1;return .42}
function tvZoomK(){const s=L3.tvShot;if(!s||!G3.tv)return 1;const e=(performance.now()-s.t)/1000,D=s.T/.42+.9;if(e>D)return 1;const k=e<.25?e/.25:e>D-.5?(D-e)/.5:1;return 1-.2*Math.max(0,Math.min(1,k))}
function tvLower(c,W,H,t){const L=L3.tvL;if(!L)return;const e=t-L.t;if(e>3600){L3.tvL=null;return}const k=e<300?e/300:e>3200?(3600-e)/400:1,y=H-(FS.on?110:62),x=12-(1-k)*260;
  c.save();c.globalAlpha=Math.max(0,k);const w=Math.min(W-24,330);c.fillStyle='rgba(8,16,34,.86)';c.fillRect(x,y,w,44);c.fillStyle=L.col||'#FFC928';c.fillRect(x,y,8,44);
  c.fillStyle='#fff';c.font='900 18px "Baloo 2",sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(L.a,x+18,y+15,w-30);c.font='700 13px "Baloo 2",sans-serif';c.fillStyle='#cfe3ff';c.fillText(L.b,x+18,y+33,w-30);c.restore()}
function tvGoalCheck(M,t){if(!M)return;const k=M.us+'-'+M.them;if(L3.tvSc==null){L3.tvSc=k;L3.tvUs=M.us;L3.tvThem=M.them;return}if(k===L3.tvSc)return;
  const us=M.us>L3.tvUs,them=M.them>L3.tvThem;L3.tvSc=k;L3.tvUs=M.us;L3.tvThem=M.them;if(!us&&!them)return;
  const me=S.teams[0],sid=us?(M.scorers||[])[M.scorers.length-1]:null,sp=sid?byId(sid):null,mn=Math.max(1,Math.round(M.shownMin||M.min||0));
  if(G3.tv)L3.tvL={t,a:`⚽ BUT ! ${us?(sp?first(sp)+(sid===S.hero&&S.heroMode?' ⭐':''):me.name):M.opp.name}`,b:`${me.name} ${M.us} - ${M.them} ${M.opp.name} · ${mn}’`,col:us?me.color:M.opp.color};
  g3GoalFX(us?'u':'o',t);emoGoal(us?'u':'o');if(us&&sid===S.hero&&uqFx('fete')==='feux'){try{g3Fireworks();setTimeout(g3Fireworks,1200);confettiBurst()}catch(e){}}}
function g3GoalFX(s,t){if(!G3.r||!G3.goals)return;const X=s==='u'?RPL:0,bz=L3.bZw??RGZ;let best=null,bd=1e9;G3.goals.forEach(G=>{if(G.X!==X)return;const d=Math.abs(G.zc-bz);if(d<bd){bd=d;best=G}});
  if(best){best.rip=t;g3Burst(X+(s==='u'?.4:-.4),.6,best.zc,46,'#ffffff',4.5,.7,6);g3Burst(X,1.2,best.zc,30,s==='u'?S.teams[0].color:'#ff7043',5,.9,5)}
  if(s==='u'&&G3.tv!==false)g3Fireworks()}
function tvIntroGo(M){if(!G3.tv||!L3.on||!M||M.fast||!M.running||navigator.webdriver&&!window.__tvTest)return true;M.running=false;M.intro=performance.now();L3.introT=M.intro;
  const go=()=>{if(ui.match!==M||!M.intro)return;M.intro=0;if(M.done||M.running||M.min>0)return;M.running=true;ui.timer=setTimeout(loop,250)};M._introGo=go;setTimeout(go,3400);
  if(!G3.skipL){G3.skipL=1;document.addEventListener('pointerdown',()=>{const m=ui.match;if(m&&m.intro&&m._introGo&&performance.now()-m.intro>400)m._introGo()},true)}return false}
function tvIntro(c,W,H,t,M){if(!M||!M.intro)return false;const me=S.teams[0],o=M.opp;const e=t-M.intro,k=Math.min(1,e/500);
  c.save();c.globalAlpha=k;const y=H*.16,w=Math.min(W-30,460),x=(W-w)/2;c.fillStyle='rgba(8,16,34,.86)';c.fillRect(x,y,w,58);c.fillStyle=me.color;c.fillRect(x,y,w/2,6);c.fillStyle=o.color;c.fillRect(x+w/2,y,w/2,6);
  c.fillStyle='#fff';c.font='900 20px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(`${me.name}  🆚  ${o.name}`,W/2,y+27,w-20);
  c.font='700 12px "Baloo 2",sans-serif';c.fillStyle='#FFC928';c.fillText(M.special?'MATCH SPÉCIAL · EN DIRECT':`JOURNÉE ${S.round||1} · EN DIRECT`,W/2,y+47);
  c.font='700 11px "Baloo 2",sans-serif';c.fillStyle='rgba(255,255,255,.7)';c.fillText('Touche l’écran pour passer',W/2,H-14);c.restore();return true}
function tvIntroCam(t,por){const e=(t-(L3.introT||t))/1000,a=-.9+e*.22,R2=por?36:33;return {C:[RPL/2+Math.sin(a)*R2,por?19:15,RPW/2-Math.cos(a)*R2],T:[RPL/2,0,RPW/2],v:por?46:52}}
/* ======================= émotions au-dessus des têtes ======================= */
function emoSet(key,em,ms=2200){L3.emo=L3.emo||{};L3.emo[key]={em,t:performance.now(),d:ms}}
function emoDraw(c,P,items,t,M){const E=L3.emo||{};items.forEach(it=>{let em=null,a=1;const x=E[it.key];if(x){const e=t-x.t;if(e<x.d){em=x.em;a=Math.min(1,(x.d-e)/400)}else delete E[it.key]}
    if(!em&&M&&it.key[0]==='u'){const p=byId(S.lineup[+it.key.slice(1)]);if(p&&p.energy<28&&Math.sin(t/700+it.idx)>.6){em='💦';a=.8}}
    if(!em)return;const q=P(it.X,2.15*(it.k||1),it.Z);if(!q)return;const sz=Math.max(14,Math.min(30,.55*L3.inv.f/q[2]));
    c.save();c.globalAlpha=a;c.font=`${sz}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.arc(q[0],q[1]-sz*.1,sz*.66,0,7);c.fill();c.fillText(em,q[0],q[1]-sz*.08+Math.sin(t/200)*1.5);c.restore()})}
function emoGoal(s){const ks=s==='u'?['u','o']:['o','u'],n=oSlots().length,a=shuffle([...Array(n).keys()]).slice(0,3),b=shuffle([...Array(n).keys()]).slice(0,2);a.forEach(i=>emoSet(ks[0]+i,pick(['😄','🤩','😁','🙌']),2600));b.forEach(i=>emoSet(ks[1]+i,pick(['😤','😩','😠','😮']),2600));if(s==='u'&&S.heroMode){const hi=S.lineup.indexOf(S.hero);if(hi>=0)emoSet('u'+hi,'🤩',3000)}}

function tvBug(M){const a=S.teams[0],b=M.opp,sh=x=>esc(String(x.short&&x.short.length>=2?x.short:x.name).slice(0,3).toUpperCase());return `<i style="background:${a.color}"></i>${sh(a)}<b>${M.us}-${M.them}</b>${sh(b)}<i style="background:${b.color}"></i>`}

