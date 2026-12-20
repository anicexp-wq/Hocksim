/* ---------- dessins des joueurs ---------- */
const SKIN=['#F3CDAE','#E2B08A','#C98E62','#9A6644','#6E452C'], HAIR=['#2E2019','#5B3A22','#B9853F','#1A1614','#8A4A26','#D9B36A'];
const hsh=s=>{let h=7;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h};
function shade(hex,f){const n=parseInt(String(hex).replace('#','').padEnd(6,'0').slice(0,6),16),m=x=>Math.round(clamp(x*f,0,255));return `rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`}
function figFront({color,num,gk,seed,flip,look,pose}){
  const PO=pose||{}, lt=PO.l?` transform="rotate(${PO.l} 16.5 34)"`:'', rt=PO.l?` transform="rotate(${-PO.l} 23.5 34)"`:'', stt=PO.s?` transform="rotate(${PO.s} 30.5 27.5)"`:'';
  const h=hsh(seed), L=look||{}, skin=L.skin!=null?SKINX[L.skin]:SKIN[h%SKIN.length], hair=L.hc!=null?HAIRX[L.hc]:HAIR[(h>>3)%HAIR.length], style=L.hair!=null&&L.hair>7?[3,2,4,2,0,1,3,6][L.hair-8]:L.hair??(h>>6)%3;
  const jersey=gk?'#2B3A4F':color, sock=gk?'#E8EEF5':shade(color,.62), line=shade(jersey,.7);
  const hairP=[`<path d="M13 10 Q13 3 20 3 Q27 3 27 10 Q24 6 20 6.5 Q16 6 13 10Z" fill="${hair}"/>`,
    `<path d="M12.5 12 Q12 3 20 3 Q28 3 27.5 12 L26 9 Q20 5 14 9Z" fill="${hair}"/><path d="M26 8 Q30.5 13 27 19 L25.5 11Z" fill="${hair}"/>`,
    `<circle cx="15" cy="6.2" r="3.3" fill="${hair}"/><circle cx="20" cy="4.6" r="3.5" fill="${hair}"/><circle cx="25" cy="6.2" r="3.3" fill="${hair}"/>`,
    `<path d="M12.5 12 Q12 3 20 3 Q28 3 27.5 12 L26 9 Q20 5 14 9Z" fill="${hair}"/><path d="M13 9 Q8.5 17 11.5 23 L14.5 12Z" fill="${hair}"/><path d="M27 9 Q31.5 17 28.5 23 L25.5 12Z" fill="${hair}"/>`,
    `<path d="M13 10 L11 5.5 L15 6.5 L14 2 L17.5 4.5 L19 0.5 L21 4 L23.5 0.8 L24 4.8 L28 2.5 L26.5 6.5 L29.5 6 L27 10 Q24 6.5 20 6.8 Q16 6.5 13 10Z" fill="${hair}"/>`,
    `<path d="M13 10 Q13 3 20 3 Q27 3 27 10 Q24 6 20 6.5 Q16 6 13 10Z" fill="${hair}"/><path d="M25 5 Q31 5.5 30 13 Q29 18 27.5 21 Q28.5 14 26 9Z" fill="${hair}"/>`,
    `<path d="M13 10 Q13 3 20 3 Q27 3 27 10 Q24 6 20 6.5 Q16 6 13 10Z" fill="${hair}"/><circle cx="13" cy="5" r="3" fill="${hair}"/><circle cx="27" cy="5" r="3" fill="${hair}"/>`,
    `<path d="M17.5 7 L17.8 1.5 L19.2 3.2 L20 0 L20.9 3 L22.2 1.5 L22.5 7 Q20 6 17.5 7Z" fill="${hair}"/>`][style]||'';
  const acc=L.acc||'none', accC=L.accC||'#E53935', ecol=L.eye!=null?EYES[L.eye]:'#1d1d1d';
  const head=gk?`<circle cx="20" cy="10" r="7.8" fill="#EEF1F4" stroke="#1d1d1d" stroke-width="1"/><path d="M14.5 10.5 H25.5 M15 13.5 H25 M17 8.5 V16 M20 8.5 V16.5 M23 8.5 V16" stroke="#333" stroke-width="1"/>`
    :`<circle cx="20" cy="10.5" r="7" fill="${skin}"/>${hairP}<circle cx="17.6" cy="11.2" r=".95" fill="${ecol}"/><circle cx="22.4" cy="11.2" r=".95" fill="${ecol}"/><path d="M18 14 Q20 15.4 22 14" stroke="#7a3b2a" stroke-width=".8" fill="none"/>${acc==='glasses'?'<g fill="none" stroke="#111" stroke-width=".8"><rect x="15.4" y="9.6" width="4.2" height="3" rx="1"/><rect x="20.4" y="9.6" width="4.2" height="3" rx="1"/></g>':''}${acc==='band'||acc==='bandwrist'?`<path d="M13.2 7 Q20 5 26.8 7 L26.8 8.6 Q20 6.6 13.2 8.6Z" fill="${accC}"/>`:''}`;
  const legs=gk?`<g class="lg lgL"${lt}><rect x="11" y="33" width="8" height="14" rx="3" fill="#F4F6F8" stroke="#9AA8B6"/><rect x="10" y="45" width="10" height="4.5" rx="2" fill="#E0662B"/></g><g class="lg lgR"${rt}><rect x="21" y="33" width="8" height="14" rx="3" fill="#F4F6F8" stroke="#9AA8B6"/><rect x="20" y="45" width="10" height="4.5" rx="2" fill="#E0662B"/></g>`
    :`<g class="lg lgL"${lt}><rect x="14.5" y="34" width="4" height="12" fill="${skin}"/><rect x="14" y="39.5" width="5" height="7" fill="${sock}"/><rect x="13" y="46" width="6.5" height="3.2" rx="1.5" fill="${L.shoe||'#1b1b1b'}"/></g><g class="lg lgR"${rt}><rect x="21.5" y="34" width="4" height="12" fill="${skin}"/><rect x="21" y="39.5" width="5" height="7" fill="${sock}"/><rect x="20.5" y="46" width="6.5" height="3.2" rx="1.5" fill="${L.shoe||'#1b1b1b'}"/></g>`;
  const body=`<path d="M11 21 Q12 17.5 16 17 H24 Q28 17.5 29 21 L31 27 L27.5 28 L27 33.5 H13 L12.5 28 L9 27 Z" fill="${jersey}" stroke="${line}" stroke-width=".8"/>
    <rect x="13" y="32" width="14" height="5.5" rx="1.2" fill="#1b2a44"/>
    <circle cx="9.7" cy="28" r="2.1" fill="${gk?'#F4F6F8':skin}"/><circle cx="30.3" cy="28" r="2.1" fill="${gk?'#F4F6F8':skin}"/>${acc==='wrist'||acc==='bandwrist'?`<rect x="8" y="25.4" width="3.4" height="1.8" fill="${accC}"/><rect x="28.6" y="25.4" width="3.4" height="1.8" fill="${accC}"/>`:''}`;
  const stick=`<g class="stk"${stt}><path d="M30.5 27.5 L33.5 45 Q34 48.5 37.5 47.5" stroke="${gk?'#5B3A1A':(L.stick||'#2d2d2d')}" stroke-width="2.1" fill="none" stroke-linecap="round"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 52"><ellipse cx="20" cy="49" rx="12" ry="2.6" fill="rgba(0,0,0,.28)"/><g${flip?' transform="translate(40 0) scale(-1 1)"':''}>${legs}${body}${stick}${head}</g><text x="20" y="29.5" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${String(num).length>1?8:9}" fill="#fff">${num}</text></svg>`;
}
/* joueurs vus de dos et de profil (pour la 3D) */
function figSVG(o){if(STYLE==='manga')return figManga(o);if(STYLE==='cartoon')return figToon(o);const sv=!o.view||o.view==='front'?figFront(o):o.view==='back'?figBack(o):figSide(o),P=lookParts(o),hs={s:.92,m:1,l:1.06}[P.ht]||1,bw={thin:.86,n:1,big:1.16}[P.bd]||1;if(hs===1&&bw===1)return sv;const i=sv.indexOf('>')+1;return sv.slice(0,i)+`<g transform="translate(20 50) scale(${bw*hs} ${hs}) translate(-20 -50)">`+sv.slice(i).replace(/<\/svg>$/,'</g></svg>')}
function figParts(o){const h=hsh(o.seed),L=o.look||{},skin=L.skin!=null?SKINX[L.skin]:SKIN[h%SKIN.length],hair=L.hc!=null?HAIRX[L.hc]:HAIR[(h>>3)%HAIR.length],style=Math.min(3,L.hair??(h>>6)%3),jersey=o.gk?'#2B3A4F':o.color;
  return {L,skin,hair,style,jersey,sock:o.gk?'#E8EEF5':shade(o.color,.62),line:shade(jersey,.7),stickC:o.gk?'#5B3A1A':(L.stick||'#2d2d2d'),PO:o.pose||{}}}
function figBack(o){
  const {L,skin,hair,style,jersey,sock,line,stickC,PO}=figParts(o), gk=o.gk;
  const lt=PO.l?` transform="rotate(${PO.l} 16.5 34)"`:'', rt=PO.l?` transform="rotate(${-PO.l} 23.5 34)"`:'', st=PO.s?` transform="rotate(${-PO.s} 9.5 27.5)"`:'';
  const legs=gk?`<g${lt}><rect x="11" y="33" width="8" height="14" rx="3" fill="#F4F6F8" stroke="#9AA8B6"/><rect x="10" y="45" width="10" height="4.5" rx="2" fill="#E0662B"/></g><g${rt}><rect x="21" y="33" width="8" height="14" rx="3" fill="#F4F6F8" stroke="#9AA8B6"/><rect x="20" y="45" width="10" height="4.5" rx="2" fill="#E0662B"/></g>`
    :`<g${lt}><rect x="14.5" y="34" width="4" height="12" fill="${skin}"/><rect x="14" y="39.5" width="5" height="7" fill="${sock}"/><rect x="13" y="46" width="6.5" height="3.2" rx="1.5" fill="#1b1b1b"/></g><g${rt}><rect x="21.5" y="34" width="4" height="12" fill="${skin}"/><rect x="21" y="39.5" width="5" height="7" fill="${sock}"/><rect x="20.5" y="46" width="6.5" height="3.2" rx="1.5" fill="#1b1b1b"/></g>`;
  const body=`<path d="M11 21 Q12 17.5 16 17 H24 Q28 17.5 29 21 L31 27 L27.5 28 L27 33.5 H13 L12.5 28 L9 27 Z" fill="${jersey}" stroke="${line}" stroke-width=".8"/><rect x="13" y="32" width="14" height="5.5" rx="1.2" fill="#1b2a44"/><circle cx="9.7" cy="28" r="2.1" fill="${gk?'#F4F6F8':skin}"/><circle cx="30.3" cy="28" r="2.1" fill="${gk?'#F4F6F8':skin}"/>`;
  const stick=`<g${st}><path d="M9.5 27.5 L6.5 45 Q6 48.5 2.5 47.5" stroke="${stickC}" stroke-width="2.1" fill="none" stroke-linecap="round"/></g>`;
  const hp=[`<path d="M13 12 Q12.5 3 20 3 Q27.5 3 27 12 Q24 15 20 15 Q16 15 13 12Z" fill="${hair}"/>`,`<path d="M12.6 12.5 Q12 3 20 3 Q28 3 27.4 12.5 Q24 15.5 20 15.5 Q16 15.5 12.6 12.5Z" fill="${hair}"/>`,
    `<circle cx="15" cy="7" r="3.6" fill="${hair}"/><circle cx="20" cy="5" r="3.8" fill="${hair}"/><circle cx="25" cy="7" r="3.6" fill="${hair}"/><circle cx="16" cy="11.5" r="3.6" fill="${hair}"/><circle cx="24" cy="11.5" r="3.6" fill="${hair}"/><circle cx="20" cy="11" r="3.8" fill="${hair}"/>`,
    `<path d="M12.5 12 Q12 3 20 3 Q28 3 27.5 12 L28.5 23 Q20 25.5 11.5 23Z" fill="${hair}"/>`][style];
  const head=gk?`<circle cx="20" cy="10" r="7.8" fill="#EEF1F4" stroke="#1d1d1d" stroke-width="1"/><path d="M13 12 H27" stroke="#555" stroke-width="1.4"/>`
    :`<circle cx="12.9" cy="11.5" r="1.6" fill="${skin}"/><circle cx="27.1" cy="11.5" r="1.6" fill="${skin}"/><circle cx="20" cy="10.5" r="7" fill="${skin}"/>${hp}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 52"><ellipse cx="20" cy="49" rx="12" ry="2.6" fill="rgba(0,0,0,.28)"/>${legs}${body}${stick}${head}<text x="20" y="30.5" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="11" fill="#fff">${o.num}</text></svg>`;
}
function figSide(o){
  const {L,skin,hair,style,jersey,sock,line,stickC,PO}=figParts(o), gk=o.gk, l=PO.l||0;
  const bk=` transform="rotate(${-l} 20 34)"`, fr=` transform="rotate(${l} 20 34)"`, st=PO.s?` transform="rotate(${PO.s} 28.5 28)"`:'';
  const leg=(x,tr,dk)=>gk?`<g${tr}><rect x="${x-3}" y="33" width="8" height="14" rx="3" fill="${dk?'#dfe5ec':'#F4F6F8'}" stroke="#9AA8B6"/><rect x="${x-3}" y="45" width="11" height="4.5" rx="2" fill="#E0662B"/></g>`
    :`<g${tr}${dk?' opacity=".82"':''}><rect x="${x}" y="34" width="4" height="12" fill="${skin}"/><rect x="${x-.5}" y="39.5" width="5" height="7" fill="${sock}"/><rect x="${x-.5}" y="46" width="8" height="3.2" rx="1.5" fill="#1b1b1b"/></g>`;
  const legs=leg(18,bk,true)+leg(19,fr,false);
  const body=`<path d="M15.5 20.5 Q16 17.2 20.5 17 Q24.8 17.2 25.3 20.5 L25.6 33.5 H15 Z" fill="${jersey}" stroke="${line}" stroke-width=".8"/><rect x="15" y="32" width="11" height="5.5" rx="1.2" fill="#1b2a44"/>`;
  const arm=`<path d="M21 20.5 L28 27.5" stroke="${jersey}" stroke-width="3.4" stroke-linecap="round"/><circle cx="28.5" cy="28" r="2.1" fill="${gk?'#F4F6F8':skin}"/>`;
  const stick=`<g${st}><path d="M28.5 28 L32.5 45.5 Q33 48.5 36.8 47.8" stroke="${stickC}" stroke-width="2.1" fill="none" stroke-linecap="round"/></g>`;
  const hp=[`<path d="M14 12.5 Q13 3.5 21 3.5 Q27 3.5 28 8.5 Q24 6.5 20.5 8 Q17.5 9 17.5 13.5 Z" fill="${hair}"/>`,`<path d="M13.8 13 Q13 3.2 21 3.2 Q27.8 3.4 28.4 9 Q25 6 21 7.5 Q18 8.6 17.8 13.8Z" fill="${hair}"/>`,
    `<circle cx="15.5" cy="7.5" r="3.4" fill="${hair}"/><circle cx="20" cy="5" r="3.6" fill="${hair}"/><circle cx="24.5" cy="5.6" r="3" fill="${hair}"/><circle cx="15.5" cy="11.8" r="3.2" fill="${hair}"/>`,
    `<path d="M14 12 Q13 3.5 21 3.5 Q27 3.5 28 8.5 Q23 6.5 19 8.5 L18.5 22 Q14.5 22 13.5 17Z" fill="${hair}"/>`][style];
  const head=gk?`<circle cx="21" cy="10.5" r="7.8" fill="#EEF1F4" stroke="#1d1d1d" stroke-width="1"/><path d="M24 7.5 V16 M26.5 8.3 V15.3 M22 12 H28.7" stroke="#333" stroke-width="1"/>`
    :`<circle cx="21" cy="10.5" r="7" fill="${skin}"/>${hp}<circle cx="25" cy="10.8" r=".95" fill="#1d1d1d"/><path d="M27.6 10.8 Q29.2 12.3 27.6 13" stroke="${shade(skin.slice(0,7),.8)}" stroke-width="1" fill="none"/><path d="M24.4 14.4 Q25.9 15 27 14.3" stroke="#7a3b2a" stroke-width=".8" fill="none"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 52"><ellipse cx="21" cy="49" rx="11" ry="2.6" fill="rgba(0,0,0,.28)"/><g${o.flip?' transform="translate(41 0) scale(-1 1)"':''}>${legs}${body}${stick}${arm}${head}</g></svg>`;
}
/* choix de la vue selon la direction du joueur et la caméra */
function viewFor(fx,fz,th){const Fx=Math.sin(th),Fz=Math.cos(th),n=Math.hypot(fx,fz)||1,d=(fx*Fx+fz*Fz)/n;if(d>.5)return ['back',false];if(d<-.5)return ['front',false];return ['side',(fx*Math.cos(th)-fz*Math.sin(th))<0]}

/* ---------- style graphique : classique ou manga (shōnen) ---------- */
let STYLE=(()=>{try{return localStorage.getItem('hmj-style')||'classic'}catch(e){return 'classic'}})();
const HAIRX=HAIR.concat(['#E8E4D8','#C62828','#1E5BD8','#E35AA8','#2E9E5B','#6B3FA0','#F2D27A','#C4521E','#9AA3AE','#24366E']), SKINX=SKIN.concat(['#FFE0C8','#4A2C1C','#B57A4E']);
const EYES=['#5B3A1E','#2F6FD6','#2E9E5B','#8A6A2E','#C9871A','#7B4DC4'];
const ACCS=[['none','Aucun'],['band','Bandeau'],['glasses','Lunettes'],['wrist','Poignets'],['bandwrist','Bandeau + poignets']];
const ACCC=['#E53935','#1E88E5','#FDD835','#FFFFFF','#111111','#8E24AA','#FF6D00','#1E9E68'];
const SHOES=['#1b1b1b','#FFFFFF','#E53935','#1E88E5','#FDD835','#FF6D00','#8E24AA','#1E9E68'];
const FACES=[['det','Déterminé'],['smile','Souriant'],['cool','Cool'],['grin','Malicieux'],['calm','Calme']];
/* ---- diversité : apparence par défaut tirée d'un hasard « stable » (même joueur = même tête) ---- */
const LK_FEM=new Set(['oriem','josephine','joséphine','anna','maelys','maëlys','léa','lea','emma','chloé','chloe','zoé','zoe','nina','lina','alice','mila','inès','ines','rose','jade']);
const LK_MASC=new Set([...U10,...GREZ,'Tom','Noah','Louis','Arthur','Jules','Hugo','Victor','Sacha','Gaspard','Maxime','Elio'].map(n=>n.toLowerCase()));
function lkRng(seed){let x=hsh('lk'+seed)^0x9E3779B9;return ()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;x=Math.imul(x^(x>>>16),0x45d9f3b)>>>0;return (x>>>0)/4294967296}}
const LK_DEF={};
function lookDef(o){const key=String(o.seed)+'|'+(o.nm||'');if(LK_DEF[key])return LK_DEF[key];
  const r=lkRng(o.seed),pk=a=>a[Math.floor(r()*a.length)];
  const nm=String(o.nm||String(o.seed).replace(/^(p\d+|o\d+|cap|rec|dream_)/,'')).toLowerCase().replace(/[^a-zàâäéèêëïîôöùûüç]/g,'');
  let u8=false;try{u8=isU8()}catch(e){}
  const fem=LK_FEM.has(nm)||(!LK_MASC.has(nm)&&u8&&!/^cap/.test(String(o.seed)));
  const HF=[3,5,6,13,14,15,16,17,18,19,21,2,9,1,10,5,17,21,14,16], HM=[0,1,2,4,7,8,9,10,11,12,18,20,1,4,20,10,0,12,22,22];
  const nat=[0,1,2,3,4,5,6,16,17,18], fancy=[7,8,9,10,11,12,19];
  const d={skin:Math.floor(r()*SKINX.length),hair:pk(fem?HF:HM),hc:r()<.78?pk(nat):pk(fancy),eye:Math.floor(r()*EYES.length),
    eyeS:pk(fem?[0,0,2,5,5,4,3,1]:[0,0,1,1,2,4,3,1]),face:pk(['det','det','smile','cool','grin','calm']),head:Math.floor(r()*4),
    brow:r()<.6?'thick':'thin',freck:r()<.16,blush:r()<(fem?.55:.2),mark:r()<.14?pk(['pans','nose']):'',
    acc:r()<.24?pk(['band','glasses','wrist','bandwrist','band']):'none',accC:pk(ACCC),shoe:pk(SHOES),
    stick:pk(['#2d2d2d','#2d2d2d','#E53935','#1E88E5','#FDD835','#8E24AA','#FF6D00','#FFFFFF','#1E9E68','#E35AA8']),
    ht:pk(['s','m','m','l']),bd:pk(['thin','n','n','big'])};
  return LK_DEF[key]=d}
function setStyle(st){STYLE=st;try{localStorage.setItem('hmj-style',st)}catch(e){}document.body.classList.toggle('manga',st==='manga');document.body.classList.toggle('cartoon',st==='cartoon')}
function lookParts(o){
  const L=o.look||{},D=lookDef(o),skin=SKINX[L.skin??D.skin]||SKIN[0],hair=HAIRX[L.hc??D.hc]||HAIR[0];
  const style=L.hair??D.hair, jersey=o.gk?'#2B3A4F':o.color;
  return {L,skin,hair,style,jersey,sock:o.gk?'#E8EEF5':shade(o.color,.62),stickC:o.gk?'#5B3A1A':(L.stick||D.stick),PO:o.pose||{},eye:EYES[L.eye??D.eye]||EYES[0],face:L.face||D.face,acc:L.acc||D.acc,accC:L.accC||D.accC,shoe:L.shoe||D.shoe,gripC:L.grip||'#d8d8d8',bow:L.bow||'m',
    ht:L.ht||D.ht,bd:L.bd||D.bd,head:L.head??D.head,eyeS:L.eyeS??D.eyeS,brow:L.brow||D.brow,freck:L.freck??D.freck,blush:L.blush??D.blush,mark:L.mark??D.mark};
}
const OL='#15171d';
/* cheveux manga (vue de face) : [arrière, devant] */
function mHair(st,c,view){
  const s=`fill="${c}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"`, hl=`<path d="M16.5 4.6 Q19 3.6 21.5 4.4" stroke="#fff" stroke-opacity=".45" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  const back={3:`<path d="M12.6 9 Q12.2 2.4 20 2.2 Q27.8 2.4 27.4 9 L28.6 19.5 L25.2 17.4 L25.8 11 L14.2 11 L14.8 17.4 L11.4 19.5 Z" ${s}/>`,5:`<path d="M24.5 5.5 Q31.5 5 31 13.5 Q30 18.5 27.4 22 Q28.6 14.5 25.6 9.4Z" ${s}/>`,6:`<circle cx="13" cy="4.4" r="3.1" ${s}/><circle cx="27" cy="4.4" r="3.1" ${s}/>`}[st]||'';
  const fr=[`<path d="M13.6 9.4 Q12.8 4 16 2.6 L17.2 4.2 L18.6 1.6 L20 3.6 L21.8 1.4 L23 3.8 L24.8 2.2 Q27.2 4.6 26.4 9.4 L25.2 6.6 L23.6 8 L22.4 5.8 L20.6 7.6 L19 5.8 L17.4 7.8 L15.6 6.4 Z" ${s}/>`,
    `<path d="M13.2 10.4 Q12.4 3 20 2.2 Q27.8 2.4 26.9 9.8 L25.6 7.2 L23 9.2 L21.8 6.4 L18.6 9.6 L17.6 6.4 L14.8 9.8 Z" ${s}/>`,
    `<g ${s}><circle cx="15" cy="6" r="3"/><circle cx="18.6" cy="4" r="3.2"/><circle cx="22.4" cy="4" r="3.2"/><circle cx="25.6" cy="6.2" r="3"/><circle cx="14.4" cy="9" r="2.4"/><circle cx="25.8" cy="9.2" r="2.4"/></g>`,
    `<path d="M13.4 10.2 Q12.8 3 20 2.6 Q27.2 3 26.6 10.2 L25 7 L22.6 8.6 L20.6 6.2 L18.4 8.8 L16.4 6.6 L14.8 9.4 Z" ${s}/>`,
    `<path d="M13.4 10.4 L10.4 5.4 L14.6 6.2 L13.2 1.2 L17.2 4 L18.4 -1.2 L20.6 3.2 L23.2 -1 L23.8 4 L27.6 1.2 L26.2 6.2 L29.8 5.2 L26.8 10.4 L25.2 7 L23 8.6 L21.6 6.2 L19.6 8.4 L17.8 6.2 L15.6 8.6 Z" ${s}/>`,
    `<path d="M13.6 10 Q13 3.2 20 2.8 Q26.6 3 26.4 9.6 L24.8 6.6 L22.8 8.4 L20.4 6.2 L18 8.6 L16.2 6.6 L14.8 9.4 Z" ${s}/>`,
    `<path d="M13.6 9.8 Q13 3.4 20 3 Q27 3.4 26.4 9.8 L25 7 L22.6 8.4 L20 6.6 L17.4 8.4 L15 7 Z" ${s}/>`,
    `<path d="M17.4 7 L17.6 1.2 L19 3 L19.8 -1 L20.8 2.8 L22.2 1 L22.6 7 Q20 5.8 17.4 7Z" ${s}/><path d="M14 8.6 Q14 5.6 16.2 4.8 M26 8.6 Q26 5.6 23.8 4.8" stroke="${shade(c,.8)}" stroke-width=".8" fill="none"/>`][st]||'';
  return [back, fr+(st!==2&&st!==7?hl:'')];
}
function mangaFront(o,P){
  const {skin,hair,style,jersey,sock,stickC,PO,eye,face,acc,accC,shoe}=P, gk=o.gk, sw='stroke="'+OL+'" stroke-width="1" stroke-linejoin="round"';
  const lt=PO.l?` transform="rotate(${PO.l} 16.6 32)"`:'', rt=PO.l?` transform="rotate(${-PO.l} 23.4 32)"`:'', st=PO.s?` transform="rotate(${PO.s} 29.5 26.8)"`:'';
  const leg=(x,tr)=>gk?`<g${tr}><rect x="${x-3.6}" y="31.5" width="8.2" height="14.5" rx="3" fill="#F4F6F8" ${sw}/><path d="M${x-3.6} 37 H${x+4.6} M${x-3.6} 41 H${x+4.6}" stroke="#9AA8B6" stroke-width=".7"/><rect x="${x-4.4}" y="45.2" width="10" height="4.4" rx="2" fill="#E0662B" ${sw}/></g>`
    :`<g${tr}><rect x="${x-1.8}" y="33" width="3.8" height="9" fill="${skin}" ${sw}/><rect x="${x-2.2}" y="39" width="4.6" height="6.8" fill="${sock}" ${sw}/><path d="M${x-2.8} 49.4 L${x-2.8} 46.2 Q${x} 45 ${x+3.8} 46.6 L${x+4.2} 49.4 Z" fill="${shoe}" ${sw}/><path d="M${x-1.6} 46.6 L${x+2.6} 47.2" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/></g>`;
  const legs=leg(16.6,lt)+leg(23.4,rt);
  const torso=`<path d="M12 20 Q12.6 16.4 17 15.8 H23 Q27.4 16.4 28 20 L30.2 26.2 L27 27.4 L26.6 32.4 H13.4 L13 27.4 L9.8 26.2 Z" fill="${jersey}" ${sw}/><path d="M23.2 16 Q27.2 16.5 28 20 L30.2 26.2 L27 27.4 L26.6 32.4 H22.4 Z" fill="#000" fill-opacity=".18"/><path d="M17.4 16 L20 18.8 L22.6 16" stroke="#fff" stroke-width="1.1" fill="none"/><path d="M10.4 24.6 L12.9 23.8 M29.6 24.6 L27.1 23.8" stroke="#fff" stroke-width="1" />`;
  const shorts=`<path d="M13.2 31.2 H26.8 L27.2 36 H21 L20 34.4 L19 36 H12.8 Z" fill="#1b2a44" ${sw}/>`;
  const wr=acc==='wrist'||acc==='bandwrist'?`<rect x="8.6" y="25.4" width="3.2" height="1.8" fill="${accC}" ${sw}/><rect x="28.2" y="25.4" width="3.2" height="1.8" fill="${accC}" ${sw}/>`:'';
  const hands=`<circle cx="10.3" cy="27.6" r="2" fill="${gk?'#F4F6F8':skin}" ${sw}/><circle cx="29.7" cy="27.6" r="2" fill="${gk?'#F4F6F8':skin}" ${sw}/>${wr}`;
  const stick=`<g${st}><path d="M29.6 27 L33 45 Q33.5 48.6 37.4 47.6" stroke="${OL}" stroke-width="3.1" fill="none" stroke-linecap="round"/><path d="M29.6 27 L33 45 Q33.5 48.6 37.4 47.6" stroke="${stickC}" stroke-width="1.9" fill="none" stroke-linecap="round"/></g>`;
  const neck=`<rect x="18.4" y="13.6" width="3.2" height="3.4" fill="${skin}" ${sw}/>`;
  const [hb,hf]=mHair(style,hair);
  let head;
  if(gk){head=`<path d="M12.6 9.6 Q12.6 2.2 20 2.2 Q27.4 2.2 27.4 9.6 L27 13.8 Q24 17 20 17 Q16 17 13 13.8 Z" fill="#EEF1F4" ${sw}/><path d="M14.4 9.4 H25.6 M14.8 12.4 H25.2 M17.2 7.4 V15.6 M20 7.2 V16.4 M22.8 7.4 V15.6" stroke="#2a2a2a" stroke-width="1"/><path d="M14 6 Q20 3.4 26 6" stroke="#fff" stroke-opacity=".7" stroke-width="1" fill="none"/>`}
  else{
    const shout=PO.e==='shout';
    const brows=face==='smile'?`<path d="M15.4 7.6 Q17.2 6.8 18.9 7.6 M21.1 7.6 Q22.8 6.8 24.6 7.6" ${sw} fill="none"/>`:face==='cool'?`<path d="M15.4 7.9 L18.9 7.8 M21.1 7.8 L24.6 7.9" ${sw} fill="none"/>`:`<path d="M15.2 7.2 L18.9 8.3 M24.8 7.2 L21.1 8.3" stroke="${OL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    const eyeF=(cx,fl)=>{const d=fl?-1:1, lid=face==='cool'?.9:0;return `<path d="M${cx-1.9*d} 10 Q${cx} 8.3 ${cx+1.9*d} 9.6 Q${cx} 11.9 ${cx-1.9*d} 10Z" fill="#fff" ${sw}/><circle cx="${cx+.15*d}" cy="${10.1+lid*.3}" r="1.15" fill="${eye}"/><circle cx="${cx+.15*d}" cy="${10.1+lid*.3}" r=".55" fill="#111"/><circle cx="${cx+.55*d}" cy="${9.6+lid*.3}" r=".38" fill="#fff"/><path d="M${cx-2.1*d} ${9.8+lid} Q${cx} ${8+lid} ${cx+2.1*d} ${9.4+lid}" stroke="${OL}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`};
    const mouth=shout?`<path d="M18.4 13 Q20 16.2 21.6 13 Z" fill="#7a1f1f" ${sw}/><path d="M18.9 13.3 H21.1" stroke="#fff" stroke-width=".7"/>`:face==='smile'?`<path d="M18.2 13.2 Q20 14.8 21.8 13.2" ${sw} fill="none"/>`:face==='cool'?`<path d="M18.8 13.6 Q20.6 14.1 21.8 13.1" ${sw} fill="none"/>`:`<path d="M18.8 13.7 H21.2" ${sw}/>`;
    const glasses=acc==='glasses'?`<g fill="#bfe3ff" fill-opacity=".35" stroke="${OL}" stroke-width="1"><rect x="14.8" y="8.6" width="5" height="3.2" rx="1.2"/><rect x="20.2" y="8.6" width="5" height="3.2" rx="1.2"/></g><path d="M19.8 9.6 H20.2" stroke="${OL}"/>`:'';
    const band=acc==='band'||acc==='bandwrist'?`<path d="M13.4 6.4 Q20 4.4 26.6 6.4 L26.6 8 Q20 6 13.4 8 Z" fill="${accC}" ${sw}/>`:'';
    head=`${hb}<circle cx="13.6" cy="10.4" r="1.4" fill="${skin}" ${sw}/><circle cx="26.4" cy="10.4" r="1.4" fill="${skin}" ${sw}/><path d="M14 8.2 Q14 2.8 20 2.8 Q26 2.8 26 8.2 L25.7 11.4 Q24.8 14.8 20 15.9 Q15.2 14.8 14.3 11.4 Z" fill="${skin}" ${sw}/>${eyeF(17.3,false)}${eyeF(22.7,true)}<path d="M20.2 11.3 L20.8 12.4 L20.1 12.6" stroke="${shade(skin,.7)}" stroke-width=".6" fill="none"/>${mouth}${glasses}${hf}${band}${brows}`;
  }
  const num=`<text x="20" y="28.4" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-style="italic" font-size="${String(o.num).length>1?7.4:8.4}" fill="#fff" stroke="${OL}" stroke-width=".8" paint-order="stroke">${o.num}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 52"><ellipse cx="20" cy="49.4" rx="12" ry="2.4" fill="rgba(0,0,0,.3)"/><g${o.flip?' transform="translate(40 0) scale(-1 1)"':''}>${legs}${shorts}${torso}${hands}${stick}${neck}${head}</g>${num}</svg>`;
}
function mangaBack(o,P){
  const {skin,hair,style,jersey,sock,stickC,PO,acc,accC,shoe}=P, gk=o.gk, sw='stroke="'+OL+'" stroke-width="1" stroke-linejoin="round"';
  const lt=PO.l?` transform="rotate(${PO.l} 16.6 32)"`:'', rt=PO.l?` transform="rotate(${-PO.l} 23.4 32)"`:'', st=PO.s?` transform="rotate(${-PO.s} 10.4 26.8)"`:'';
  const leg=(x,tr)=>gk?`<g${tr}><rect x="${x-3.6}" y="31.5" width="8.2" height="14.5" rx="3" fill="#F4F6F8" ${sw}/><rect x="${x-4.4}" y="45.2" width="10" height="4.4" rx="2" fill="#E0662B" ${sw}/></g>`
    :`<g${tr}><rect x="${x-1.8}" y="33" width="3.8" height="9" fill="${skin}" ${sw}/><rect x="${x-2.2}" y="39" width="4.6" height="6.8" fill="${sock}" ${sw}/><path d="M${x-3.4} 49.4 L${x-3.4} 46.4 Q${x} 45.4 ${x+2.6} 46.4 L${x+2.6} 49.4 Z" fill="${shoe}" ${sw}/></g>`;
  const torso=`<path d="M12 20 Q12.6 16.4 17 15.8 H23 Q27.4 16.4 28 20 L30.2 26.2 L27 27.4 L26.6 32.4 H13.4 L13 27.4 L9.8 26.2 Z" fill="${jersey}" ${sw}/><path d="M12 20 Q12.6 16.4 17 15.8 L16.8 32.4 H13.4 L13 27.4 L9.8 26.2 Z" fill="#000" fill-opacity=".16"/>`;
  const shorts=`<path d="M13.2 31.2 H26.8 L27.2 36 H12.8 Z" fill="#1b2a44" ${sw}/>`;
  const wr=acc==='wrist'||acc==='bandwrist'?`<rect x="8.6" y="25.4" width="3.2" height="1.8" fill="${accC}" ${sw}/><rect x="28.2" y="25.4" width="3.2" height="1.8" fill="${accC}" ${sw}/>`:'';
  const hands=`<circle cx="10.3" cy="27.6" r="2" fill="${gk?'#F4F6F8':skin}" ${sw}/><circle cx="29.7" cy="27.6" r="2" fill="${gk?'#F4F6F8':skin}" ${sw}/>${wr}`;
  const stick=`<g${st}><path d="M10.4 27 L7 45 Q6.5 48.6 2.6 47.6" stroke="${OL}" stroke-width="3.1" fill="none" stroke-linecap="round"/><path d="M10.4 27 L7 45 Q6.5 48.6 2.6 47.6" stroke="${stickC}" stroke-width="1.9" fill="none" stroke-linecap="round"/></g>`;
  const [hb,hf]=mHair(style,hair);
  const head=gk?`<path d="M12.6 9.6 Q12.6 2.2 20 2.2 Q27.4 2.2 27.4 9.6 L27 13.8 Q24 16 20 16 Q16 16 13 13.8 Z" fill="#EEF1F4" ${sw}/><path d="M13.2 11.6 H26.8" stroke="#555" stroke-width="1.3"/>`
    :`<rect x="18.4" y="13" width="3.2" height="3.6" fill="${skin}" ${sw}/><circle cx="13.6" cy="10.4" r="1.4" fill="${skin}" ${sw}/><circle cx="26.4" cy="10.4" r="1.4" fill="${skin}" ${sw}/><path d="M14 8.2 Q14 2.8 20 2.8 Q26 2.8 26 8.2 L25.6 12.4 Q20 15.4 14.4 12.4 Z" fill="${skin}" ${sw}/>${hb}<path d="M13.6 10.8 Q13 3 20 2.6 Q27 3 26.4 10.8 Q24.6 13.4 23 12 L22 13.6 L20 12 L18 13.6 L17 12 Q15.4 13.4 13.6 10.8Z" fill="${hair}" ${sw}/>${hf}${acc==='band'||acc==='bandwrist'?`<path d="M13.4 6.4 Q20 4.4 26.6 6.4 L26.6 8 Q20 6 13.4 8 Z" fill="${accC}" ${sw}/>`:''}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 52"><ellipse cx="20" cy="49.4" rx="12" ry="2.4" fill="rgba(0,0,0,.3)"/>${leg(16.6,lt)}${leg(23.4,rt)}${shorts}${torso}${hands}${stick}${head}<text x="20" y="29.6" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-style="italic" font-size="10.5" fill="#fff" stroke="${OL}" stroke-width="1" paint-order="stroke">${o.num}</text></svg>`;
}
function mangaSide(o,P){
  const {skin,hair,style,jersey,sock,stickC,PO,eye,face,acc,accC,shoe}=P, gk=o.gk, l=PO.l||0, sw='stroke="'+OL+'" stroke-width="1" stroke-linejoin="round"';
  const st=PO.s?` transform="rotate(${PO.s} 28.4 27.6)"`:'';
  const leg=(x,ang,dk)=>gk?`<g transform="rotate(${ang} 20 32)"${dk?' opacity=".85"':''}><rect x="${x-3}" y="31.5" width="8" height="14.5" rx="3" fill="#F4F6F8" ${sw}/><rect x="${x-3}" y="45.2" width="11" height="4.4" rx="2" fill="#E0662B" ${sw}/></g>`
    :`<g transform="rotate(${ang} 20 32)"${dk?' opacity=".85"':''}><rect x="${x}" y="33" width="3.8" height="9" fill="${skin}" ${sw}/><rect x="${x-.4}" y="39" width="4.6" height="6.8" fill="${sock}" ${sw}/><path d="M${x-.8} 49.4 L${x-.8} 46.2 Q${x+3} 45.4 ${x+7.6} 47.4 L${x+7.6} 49.4 Z" fill="${shoe}" ${sw}/></g>`;
  const torso=`<path d="M15.4 20.4 Q16 16.6 20.6 16.2 Q25 16.6 25.6 20.6 L26 32.4 H15 Z" fill="${jersey}" ${sw}/><path d="M15.4 20.4 Q16 16.6 18.6 16.3 L18.2 32.4 H15 Z" fill="#000" fill-opacity=".18"/><path d="M15 31.2 H26.4 L26.8 36 H14.6 Z" fill="#1b2a44" ${sw}/>`;
  const arm=`<path d="M21 20 L28 27.4" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M21 20 L28 27.4" stroke="${jersey}" stroke-width="3" stroke-linecap="round"/><circle cx="28.4" cy="27.8" r="2" fill="${gk?'#F4F6F8':skin}" ${sw}/>${acc==='wrist'||acc==='bandwrist'?`<rect x="25.6" y="25.4" width="3.2" height="1.8" transform="rotate(45 27.2 26.3)" fill="${accC}" ${sw}/>`:''}`;
  const stick=`<g${st}><path d="M28.4 27.6 L32.4 45.4 Q32.9 48.6 36.8 47.8" stroke="${OL}" stroke-width="3.1" fill="none" stroke-linecap="round"/><path d="M28.4 27.6 L32.4 45.4 Q32.9 48.6 36.8 47.8" stroke="${stickC}" stroke-width="1.9" fill="none" stroke-linecap="round"/></g>`;
  const [hb,hf]=mHair(style,hair);
  const head=gk?`<path d="M14 9.6 Q14 2.4 21 2.4 Q28 2.4 28 9.6 L27.4 14 Q24 16.8 21 16.8 Q17 16.4 15 13.6 Z" fill="#EEF1F4" ${sw}/><path d="M24 7.2 V16 M26.6 8 V15 M22 11.6 H28.6" stroke="#2a2a2a" stroke-width="1"/>`
    :`<rect x="19" y="13.4" width="3.2" height="3.4" fill="${skin}" ${sw}/><path d="M14.6 8.6 Q14.6 2.8 21 2.8 Q27 2.8 27.4 8.4 L28.6 11.6 L27.4 12 Q27.2 15.2 23.4 15.9 Q18.6 16 16.4 13.2 Z" fill="${skin}" ${sw}/><circle cx="18.6" cy="10.6" r="1.4" fill="${skin}" ${sw}/>
      <path d="M23.6 10.2 Q25 8.8 26.4 9.8 Q25.2 11.6 23.6 10.2Z" fill="#fff" ${sw}/><circle cx="25.2" cy="10.1" r=".85" fill="${eye}"/><circle cx="25.4" cy="9.9" r=".3" fill="#fff"/>
      <path d="${face==='det'?'M23.2 8.2 L26.8 8.6':'M23.2 8.4 Q25 7.6 26.8 8.4'}" stroke="${OL}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <path d="${PO.e==='shout'?'M24.6 13.2 Q26.4 15.4 27.4 13 Z':face==='smile'?'M24.6 13.4 Q26 14.4 27.2 13.2':'M24.8 13.8 H27'}" ${sw} fill="${PO.e==='shout'?'#7a1f1f':'none'}"/>
      ${acc==='glasses'?`<rect x="23.2" y="8.6" width="4.6" height="3.2" rx="1.2" fill="#bfe3ff" fill-opacity=".35" stroke="${OL}"/>`:''}
      <g transform="translate(1.4 0) scale(.96 1)">${hb}<path d="M14.4 11.6 Q13.4 3 20.6 2.6 Q26 2.8 27 6.4 Q22 5.6 19.4 8.4 Q18 10 18.4 13 Q15.6 13.4 14.4 11.6Z" fill="${hair}" ${sw}/>${hf}</g>
      ${acc==='band'||acc==='bandwrist'?`<path d="M14.6 6.6 Q21 4.6 27.4 6.6 L27.4 8.2 Q21 6.2 14.6 8.2 Z" fill="${accC}" ${sw}/>`:''}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 52"><ellipse cx="21" cy="49.4" rx="11" ry="2.4" fill="rgba(0,0,0,.3)"/><g${o.flip?' transform="translate(41 0) scale(-1 1)"':''}>${leg(18,-l,true)}${leg(19,l,false)}${torso}${stick}${arm}${head}</g></svg>`;
}
function figManga(o){return figShonen(o)}
const figSty=o=>STYLE==='cartoon'?figToon(o):figShonen(o);
/* ======================= STYLE CARTOON : personnages ronds, grosse tête, gros contours ======================= */
/* même repère que le style manga (viewBox -33 -24 166 216, pieds à y=187) pour réutiliser toutes les animations */
const STYL=()=>STYLE==='manga'||STYLE==='cartoon';
const HEADM={manga:{cx:50,cy:31,r:20},cartoon:{cx:50,cy:62,r:33}};
const TN={OL:'#1d1d24',K:1.78,HC:[50,64]};
function tnLimb(a,b,w,col,ol=3){return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${TN.OL}" stroke-width="${w+ol*2}" stroke-linecap="round"/><line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`}
const tnL=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
/* ---------- visage de face (repère local de la tête, rayon ≈ 17) ---------- */
function tnEye(s,P,face,shout){const es=P.eyeS||0,cx=s*6.3,cy=-.6,col=P.eye;
  if(es===3&&!shout)return `<path d="M${cx-4} ${cy+1.2} Q${cx} ${cy-4.2} ${cx+4} ${cy+1.2}" stroke="${TN.OL}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
  const rx=es===2?5.1:4.4,ry=es===1?3.4:es===2?6.1:5.5,lid=es===1||face==='cool'?`<path d="M${cx-rx-.4} ${cy-ry*.25} Q${cx} ${cy-ry-1.2} ${cx+rx+.4} ${cy-ry*.25} L${cx+rx+.4} ${cy-ry-1.6} L${cx-rx-.4} ${cy-ry-1.6}Z" fill="${P.skin}"/><path d="M${cx-rx-.4} ${cy-ry*.25} Q${cx} ${cy-ry-1.2} ${cx+rx+.4} ${cy-ry*.25}" stroke="${TN.OL}" stroke-width="1.5" fill="none"/>`:es===4?`<path d="M${cx-rx-.4} ${cy-ry*.55} Q${cx} ${cy-ry-.4} ${cx+rx+.4} ${cy-ry*.15} L${cx+rx+.4} ${cy-ry-1.6} L${cx-rx-.4} ${cy-ry-1.6}Z" fill="${P.skin}"/><path d="M${cx-rx-.4} ${cy-ry*.55} Q${cx} ${cy-ry-.4} ${cx+rx+.4} ${cy-ry*.15}" stroke="${TN.OL}" stroke-width="1.5" fill="none"/>`:'';
  const lash=es===5?`<path d="M${cx+s*rx*.6} ${cy-ry*.8} l${s*2.2} -1.8 M${cx+s*rx*.9} ${cy-ry*.35} l${s*2.4} -.6" stroke="${TN.OL}" stroke-width="1.2" stroke-linecap="round"/>`:'';
  const px=cx+.5,py=cy+(shout?0:.6),ir=Math.min(rx,ry)*.72;
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${TN.OL}" stroke-width="1.3"/><circle cx="${px}" cy="${py}" r="${ir}" fill="${col}"/><circle cx="${px}" cy="${py}" r="${ir*.58}" fill="#121218"/><circle cx="${px+ir*.38}" cy="${py-ir*.45}" r="${ir*.36}" fill="#fff"/><circle cx="${px-ir*.35}" cy="${py+ir*.4}" r="${ir*.16}" fill="#fff"/>${lid}${lash}`}
function tnFace(P,e){const shout=e==='shout',face=P.face,sk=P.skin,dk=shade(sk,.82);
  const FACE=['M0 -16.5 A16.5 16.5 0 1 1 -.01 -16.5Z','M-17.5 0 A17.5 15.6 0 1 1 -17.5 .01Z','M-15.5 -6 Q-15.5 -16 0 -16 Q15.5 -16 15.5 -6 L15.5 6 Q15.5 15.5 0 15.8 Q-15.5 15.5 -15.5 6Z','M-14.6 0 A14.6 17.4 0 1 1 -14.6 .01Z'][P.head||0];
  const ears=`<circle cx="-16.2" cy="1.5" r="3.6" fill="${sk}" stroke="${TN.OL}" stroke-width="1.6"/><circle cx="16.2" cy="1.5" r="3.6" fill="${sk}" stroke="${TN.OL}" stroke-width="1.6"/>`;
  const bw=P.brow==='thin'?1.5:2.6,brow=face==='smile'||face==='calm'?s=>`M${s*2.6} -8.4 Q${s*6.5} -11.2 ${s*10} -8.4`:face==='grin'?s=>s<0?'M-10 -9.6 Q-6.5 -11.6 -2.6 -9.6':'M2.6 -8.4 Q6.5 -9.4 10 -9':face==='cool'?s=>`M${s*2.6} -9 L${s*10} -9`:s=>`M${s*2.4} -8 L${s*10} -10.2`;
  const brows=[-1,1].map(s=>`<path d="${brow(s)}" stroke="${TN.OL}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`).join('');
  const mouth=shout?`<ellipse cx="0" cy="9" rx="4.2" ry="4.6" fill="#7a1f2b" stroke="${TN.OL}" stroke-width="1.3"/><ellipse cx="0" cy="11.2" rx="2.6" ry="1.6" fill="#ff7a8a"/>`
    :face==='smile'?`<path d="M-4.8 7 Q0 13.6 4.8 7 Z" fill="#7a1f2b" stroke="${TN.OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M-2.4 10.6 Q0 9.4 2.4 10.6 Q0 12 -2.4 10.6Z" fill="#ff7a8a"/>`
    :face==='grin'?`<path d="M-5.6 6.8 Q0 12.6 5.6 6.8 Z" fill="#fff" stroke="${TN.OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M-5 7.4 H5" stroke="${TN.OL}" stroke-width=".6"/>`
    :face==='cool'?`<path d="M-3 9 Q1 10 4.2 7.4" stroke="${TN.OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    :face==='calm'?`<ellipse cx="0" cy="8.6" rx="1.6" ry="1.3" fill="#7a1f2b" stroke="${TN.OL}" stroke-width="1"/>`
    :`<path d="M-3.4 8 Q0 10.4 3.4 8" stroke="${TN.OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const blush=P.blush||face==='smile'?`<ellipse cx="-10" cy="5" rx="3" ry="1.8" fill="#ff8a9a" opacity=".7"/><ellipse cx="10" cy="5" rx="3" ry="1.8" fill="#ff8a9a" opacity=".7"/>`:'';
  const freck=P.freck?`<g fill="${shade(sk,.62)}">${[[-9,3],[-11,4.6],[-8,5.6],[9,3],[11,4.6],[8,5.6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".75"/>`).join('')}</g>`:'';
  const mark=P.mark==='pans'?`<g transform="translate(9.5 6.2) rotate(-22)"><rect x="-4" y="-1.8" width="8" height="3.6" rx="1.6" fill="#f6d2a8" stroke="${TN.OL}" stroke-width="1"/><path d="M-1 -1.8 V1.8 M1 -1.8 V1.8" stroke="#c49a70" stroke-width=".6"/></g>`
    :P.mark==='nose'?`<rect x="-5" y="1.6" width="10" height="3" rx="1.3" fill="#f6d2a8" stroke="${TN.OL}" stroke-width="1"/>`:'';
  const glasses=P.acc==='glasses'?`<g fill="#bfe3ff" fill-opacity=".35" stroke="${TN.OL}" stroke-width="1.6"><circle cx="-6.3" cy="-.6" r="6"/><circle cx="6.3" cy="-.6" r="6"/></g><path d="M-.6 -1.2 H.6" stroke="${TN.OL}" stroke-width="1.6"/>`:'';
  return `${ears}<path d="${FACE}" fill="${sk}" stroke="${TN.OL}" stroke-width="1.8"/><path d="M8 -12 Q15 -6 14 4 Q12 12 4 15 Q11 6 8 -12Z" fill="${dk}" opacity=".45"/>
   ${blush}${tnEye(-1,P,face,shout)}${tnEye(1,P,face,shout)}${brows}${freck}<ellipse cx=".3" cy="3.4" rx="1.7" ry="1.2" fill="${dk}"/>${mouth}${mark}${glasses}`}
function tnBand(P){return P.acc==='band'||P.acc==='bandwrist'?`<path d="M-16.4 -9.2 Q0 -15.2 16.4 -9.2 L16.4 -5.4 Q0 -11.4 -16.4 -5.4Z" fill="${P.accC}" stroke="${TN.OL}" stroke-width="1.4"/>`:''}
function tnHelmet(){return `<circle r="17.5" fill="#EEF1F4" stroke="${TN.OL}" stroke-width="2"/><path d="M-11 -2 H11 M-11 4 H11 M-10 10 H10 M-5 -6 V15 M0 -7 V16 M5 -6 V15" stroke="#333" stroke-width="1.6" stroke-linecap="round"/><path d="M-10 -12 Q0 -17 10 -12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}
/* tête complète selon la vue */
function tnHead(o,P,view,e,tilt,hc){const K=TN.K,tr=`translate(${hc[0].toFixed(1)} ${hc[1].toFixed(1)}) rotate(${tilt||0}) scale(${K})`;
  if(o.gk)return `<g transform="${tr}">${tnHelmet()}</g>`;
  const HS='scale(1.32 1.22) translate(0 -3.4)';
  if(view==='back'){const [hb]=shHair(P.style,P.hair);return `<g transform="${tr}"><g transform="${HS}">${hb}</g><circle cx="-16.2" cy="1.5" r="3.6" fill="${P.skin}" stroke="${TN.OL}" stroke-width="1.6"/><circle cx="16.2" cy="1.5" r="3.6" fill="${P.skin}" stroke="${TN.OL}" stroke-width="1.6"/><circle r="16.5" fill="${P.skin}" stroke="${TN.OL}" stroke-width="1.8"/><g transform="${HS}">${shBackHair(P)}</g>${tnBand(P)}</g>`}
  if(view==='side'){const [hb]=shHair(P.style,P.hair),sk=P.skin;
    const face=`<path d="M-15 -4 Q-15 -16.5 1 -16.5 Q14 -16 15.6 -4 L18.6 1.5 L15.6 3 Q15.6 13 6 16 Q-6 17.5 -13 10Z" fill="${sk}" stroke="${TN.OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
    const eye=`<ellipse cx="8.6" cy="-1" rx="3.4" ry="${P.eyeS===1?3:4.8}" fill="#fff" stroke="${TN.OL}" stroke-width="1.2"/><circle cx="9.8" cy="-.6" r="2.3" fill="${P.eye}"/><circle cx="9.9" cy="-.5" r="1.3" fill="#121218"/><circle cx="10.6" cy="-1.6" r=".8" fill="#fff"/>`;
    const brow=`<path d="M5 -8.6 L12.4 ${P.face==='smile'?-9.6:-7.4}" stroke="${TN.OL}" stroke-width="${P.brow==='thin'?1.5:2.5}" stroke-linecap="round"/>`;
    const mouth=e==='shout'?`<ellipse cx="11" cy="9" rx="3" ry="3.6" fill="#7a1f2b" stroke="${TN.OL}" stroke-width="1.2"/>`:`<path d="M8.4 8.6 Q11.4 ${P.face==='smile'||P.face==='grin'?11.4:9.8} 13.6 8" stroke="${TN.OL}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    const glasses=P.acc==='glasses'?`<circle cx="9" cy="-1" r="5.4" fill="#bfe3ff" fill-opacity=".35" stroke="${TN.OL}" stroke-width="1.5"/>`:'';
    return `<g transform="${tr}"><g transform="${HS}">${hb}</g>${face}<circle cx="-3" cy="2" r="3.6" fill="${sk}" stroke="${TN.OL}" stroke-width="1.6"/>${P.blush?`<ellipse cx="6" cy="6" rx="3" ry="1.8" fill="#ff8a9a" opacity=".7"/>`:''}${eye}${brow}${mouth}${glasses}<g transform="scale(1.3 1.18) translate(-1 -1)">${shSideHair(P)}</g>${tnBand(P).replace(/-16.4/g,'-15').replace(/16.4/g,'16')}</g>`}
  const [hb,hf]=shHair(P.style,P.hair);
  return `<g transform="${tr}"><g transform="${HS}">${hb}</g>${tnFace(P,e)}<g transform="${HS}">${hf}</g>${tnBand(P)}</g>`}
/* ---------- corps ---------- */
function tnShoe(a,P,o,dir){const c=o.gk?'#E0662B':P.shoe;return dir?`<path d="M${a[0]-7} ${a[1]-4} Q${a[0]-7} ${a[1]-9} ${a[0]} ${a[1]-9} Q${a[0]+dir*13} ${a[1]-8} ${a[0]+dir*14} ${a[1]+1} L${a[0]+dir*14} ${a[1]+4} L${a[0]-7*dir} ${a[1]+4}Z" fill="${c}" stroke="${TN.OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${a[0]-6*dir} ${a[1]+1.6} H${a[0]+dir*13}" stroke="#fff" stroke-width="2"/>`
  :`<ellipse cx="${a[0]}" cy="${a[1]}" rx="9.5" ry="6.4" fill="${c}" stroke="${TN.OL}" stroke-width="2.6"/><path d="M${a[0]-7} ${a[1]+2.4} Q${a[0]} ${a[1]+4.6} ${a[0]+7} ${a[1]+2.4}" stroke="#fff" stroke-width="2" fill="none"/>`}
function tnLeg(P,o,hip,ank,dir){if(o.gk)return `${tnLimb(hip,ank,15,'#F4F6F8')}<path d="M${ank[0]-7} ${tnL(hip,ank,.55)[1]} H${ank[0]+7}" stroke="#9AA8B6" stroke-width="2"/>${tnShoe([ank[0],ank[1]+3],P,o,dir)}`;
  const kn=tnL(hip,ank,.42);return `${tnLimb(hip,kn,11,P.skin)}${tnLimb(kn,ank,11,P.sock)}${tnLimb(tnL(kn,ank,.08),tnL(kn,ank,.2),11.2,'#fff',0)}${tnShoe([ank[0],ank[1]+3],P,o,dir)}`}
function tnArm(P,o,sh,ha){const el=tnL(sh,ha,.42);return `${tnLimb(sh,el,10,P.jersey)}${o.gk?'':tnLimb(tnL(sh,ha,.36),tnL(sh,ha,.44),10.4,'#fff',0)}${tnLimb(el,ha,8.4,o.gk?P.jersey:P.skin)}${!o.gk&&(P.acc==='wrist'||P.acc==='bandwrist')?tnLimb(tnL(el,ha,.62),tnL(el,ha,.82),9,P.accC,1.5):''}<circle cx="${ha[0].toFixed(1)}" cy="${ha[1].toFixed(1)}" r="${o.gk?7.4:5.6}" fill="${o.gk?'#F4F6F8':P.skin}" stroke="${TN.OL}" stroke-width="2.6"/>`}
function tnStick(o,P,top,bot,dir){const c=o.gk?'#5B3A1A':P.stickC,hk=[bot[0]+dir*10,bot[1]-4],d=`M${top[0].toFixed(1)} ${top[1].toFixed(1)} L${bot[0].toFixed(1)} ${bot[1].toFixed(1)} Q${(bot[0]+dir*7).toFixed(1)} ${(bot[1]+6).toFixed(1)} ${hk[0].toFixed(1)} ${hk[1].toFixed(1)}`;
  return `<path d="${d}" stroke="${TN.OL}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${top[0].toFixed(1)} ${top[1].toFixed(1)} L${tnL(top,bot,.2)[0].toFixed(1)} ${tnL(top,bot,.2)[1].toFixed(1)}" stroke="${P.gripC||'#d8d8d8'}" stroke-width="5" stroke-linecap="round"/>`}
function tnTorso(o,P,x0,x1,y0,y1,view){const j=P.jersey,dk=shade(j,.78),cx=(x0+x1)/2,w=x1-x0;
  const t=`<path d="M${x0+4} ${y0} Q${cx} ${y0-4} ${x1-4} ${y0} Q${x1+2} ${y0+2} ${x1+1} ${y0+12} L${x1-1} ${y1} Q${cx} ${y1+3} ${x0+1} ${y1} L${x0-1} ${y0+12} Q${x0-2} ${y0+2} ${x0+4} ${y0}Z" fill="${j}" stroke="${TN.OL}" stroke-width="3" stroke-linejoin="round"/>
   <path d="M${cx+w*.18} ${y0-1} Q${x1+2} ${y0+2} ${x1+1} ${y0+12} L${x1-1} ${y1} Q${cx+w*.3} ${y1+2} ${cx+w*.18} ${y1}Z" fill="${dk}" opacity=".55"/>
   ${view==='back'?'':`<path d="M${cx-6} ${y0-1.5} L${cx} ${y0+7} L${cx+6} ${y0-1.5}" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/>`}`;
  const sh=`<path d="M${x0+1} ${y1-4} H${x1-1} L${x1+2} ${y1+14} Q${cx+8} ${y1+16} ${cx+2} ${y1+11} L${cx} ${y1+8} L${cx-2} ${y1+11} Q${cx-8} ${y1+16} ${x0-2} ${y1+14}Z" fill="#1b2a44" stroke="${TN.OL}" stroke-width="3" stroke-linejoin="round"/>`;
  return {t,sh}}
function tnNum(o,cx,cy,view){if(view==='back')return `${o.nm?`<text x="${cx}" y="${cy-10}" text-anchor="middle" font-family="Baloo 2,Arial Black,sans-serif" font-weight="900" font-size="7" fill="#fff" stroke="${TN.OL}" stroke-width="1.6" paint-order="stroke">${o.nm}</text>`:''}<text x="${cx}" y="${cy+10}" text-anchor="middle" font-family="Baloo 2,Arial Black,sans-serif" font-weight="900" font-size="22" fill="#fff" stroke="${TN.OL}" stroke-width="2.6" paint-order="stroke">${o.num}</text>`;
  return `<text x="${cx+7}" y="${cy+5}" text-anchor="middle" font-family="Baloo 2,Arial Black,sans-serif" font-weight="900" font-size="12" fill="#fff" stroke="${TN.OL}" stroke-width="2" paint-order="stroke">${o.num}</text>`}
/* ---------- assemblage ---------- */
function figToon(o){const P=lookParts(o),view=o.view||'front',PO=o.pose||{},run=PO.ph!=null,bw=shBW(P),hs=shHS(P);
  let t=0,a=0,m='c',d=0,l=0,sA=0,e=PO.e||'det';
  if(run){t=(PO.ph||0)/SHR.PH*Math.PI*2;a=PO.a||0;m=PO.m||'c';d=PO.d||0;if(m!=='c')e='shout'}else{l=(PO.l||0)/24;sA=PO.s||0;m=sA<-40?'w':sA>25?'k':'c';if(m!=='c'&&!PO.e)e='shout'}
  const bob=run?-a*Math.abs(Math.sin(t))*3.2:0,X=x=>50+(x-50)*bw;let inner;
  const y0=100+bob,y1=138+bob,hc=[50,64+bob];
  if(view==='side'){const sw=run?Math.sin(t)*a*30:l*22,lean=run?4+a*6:0,hip=[50,150+bob];
    const leg=deg=>{const r=deg*Math.PI/180;return [hip[0]+Math.sin(r)*30,Math.min(184,hip[1]+Math.cos(r)*30)]};
    const A1=leg(sw),A2=leg(-sw),sh=[52,106+bob],T0=[66,126+bob];let top=T0,bot=[86+d*2,184];
    if(m==='w'){top=[60,98+bob];bot=[30,52]}else if(m==='k'){top=[70,128+bob];bot=[104,178]}
    const {t:to,sh:sho}=tnTorso(o,P,X(37),X(63),y0,y1,'side');
    inner=`<g transform="rotate(${lean} 50 150)"><g opacity=".85">${tnArm(P,o,[46,106+bob],tnL(top,bot,.08))}${tnLeg(P,o,hip,A2,1)}</g>${sho}${to}${tnLeg(P,o,hip,A1,1)}${tnStick(o,P,top,bot,1)}${tnArm(P,o,sh,top)}${tnHead(o,P,'side',e,lean*.5,hc)}</g>`}
  else{const lift=run?Math.sin(t)*a:0,hipL=[X(42),150+bob],hipR=[X(58),150+bob],ankL=[X(40)+(run?0:-l*4),182-Math.max(0,lift)*12],ankR=[X(60)+(run?0:l*4),182-Math.max(0,-lift)*12];
    const shL=[X(31),106+bob],shR=[X(69),106+bob];let top=[X(62),122+bob],bot=[X(76)+d*6,184],hL=[X(46),130+bob];
    if(m==='w'){top=[X(66),98+bob];bot=[100,50];hL=[X(58),104+bob]}else if(m==='k'){top=[X(58),132+bob];bot=[X(30),182];hL=[X(52),134+bob]}
    const {t:to,sh:sho}=tnTorso(o,P,X(30),X(70),y0,y1,view);
    if(view==='back'){inner=`${tnStick(o,P,[X(40),124+bob],[X(26),184],-1)}${tnLeg(P,o,hipL,ankL,0)}${tnLeg(P,o,hipR,ankR,0)}${sho}${to}${tnNum(o,50,118+bob,'back')}${tnArm(P,o,shL,[X(40),126+bob])}${tnArm(P,o,shR,[X(58),128+bob])}${tnHead(o,P,'back',e,0,hc)}`}
    else{const behind=m==='w';inner=`${tnLeg(P,o,hipL,ankL,0)}${tnLeg(P,o,hipR,ankR,0)}${sho}${behind?tnStick(o,P,top,bot,1):''}${to}${tnNum(o,50,118+bob,'front')}${tnArm(P,o,shL,hL)}${tnArm(P,o,shR,top)}${behind?'':tnStick(o,P,tnL(top,bot,-.04),bot,1)}${tnHead(o,P,'front',e,run?a*2:0,hc)}`}}
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-33 -24 166 216"><ellipse cx="50" cy="189" rx="${30*bw}" ry="6" fill="rgba(0,0,0,.28)"/><g transform="translate(50 189) scale(${hs}) translate(-50 -189)"><g${o.flip?' transform="translate(100 0) scale(-1 1)"':''}>${inner}</g></g></svg>`}

/* onomatopées et lignes de vitesse (style manga) */
function onoPush(txt,X,Z,big){if(!STYL())return;L3.ono=L3.ono||[];L3.ono.push({txt,X,Z,t:performance.now(),big:!!big,rot:(R()-.5)*.5});if(L3.ono.length>4)L3.ono.shift()}
function speedLines(c,W,H,t,k){c.save();c.strokeStyle=`rgba(255,255,255,${.35*k})`;for(let i=0;i<46;i++){const a=(i/46)*Math.PI*2+((t/90)%1)*.02,r0=Math.min(W,H)*(.38+((i*37)%10)/40),r1=Math.max(W,H)*.8;c.lineWidth=1+((i*13)%3);c.beginPath();c.moveTo(W/2+Math.cos(a)*r0,H/2+Math.sin(a)*r0);c.lineTo(W/2+Math.cos(a)*r1,H/2+Math.sin(a)*r1);c.stroke()}c.restore()}
function drawOno(c,P,t){const L=L3.ono||[];L3.ono=L.filter(o=>t-o.t<900);L3.ono.forEach(o=>{const q=P(o.X,1.9,o.Z);if(!q)return;const e=(t-o.t)/900,sc=e<.15?e/.15*1.25:1.25-(e-.15)*.3,fs=(o.big?34:24)*sc;
  c.save();c.translate(q[0],q[1]-20*e);c.rotate(o.rot);c.globalAlpha=e>.75?(1-e)/.25:1;c.font=`900 italic ${fs}px "Arial Black","Baloo 2",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=fs*.22;c.strokeStyle='#111';c.strokeText(o.txt,0,0);c.fillStyle=STYLE==='cartoon'?['#FFD21F','#ff5aa5','#39d0ff','#7CFF6B'][o.txt.length%4]:o.big?'#FFC928':'#fff';c.fillText(o.txt,0,0);c.restore()})}
/* case de BD pendant une action ⭐ */
function mangaPanel(c,W,H,t,heroObj,txt){
  const ph=Math.min(H*.28,150),pw=W-20,x=10,y=10;c.save();c.fillStyle='#fff';c.fillRect(x-3,y-3,pw+6,ph+6);c.fillStyle='#ffe08a';c.fillRect(x,y,pw,ph);
  c.fillStyle='rgba(0,0,0,.12)';for(let yy=y+4;yy<y+ph;yy+=7)for(let xx=x+((yy/7)%2)*3.5;xx<x+pw;xx+=7){c.beginPath();c.arc(xx,yy,1.4,0,7);c.fill()}
  c.save();c.beginPath();c.rect(x,y,pw,ph);c.clip();c.strokeStyle='rgba(0,0,0,.25)';for(let i=0;i<24;i++){const a=i/24*Math.PI*2;c.beginPath();c.moveTo(x+pw*.3+Math.cos(a)*ph*.3,y+ph/2+Math.sin(a)*ph*.3);c.lineTo(x+pw*.3+Math.cos(a)*pw,y+ph/2+Math.sin(a)*pw);c.stroke()}c.restore();
  const im=spr({...heroObj,view:'front',flip:false,pose:{e:'det'}});if(im.complete&&im.naturalWidth){let off=L3.face&&L3.face.src===im.src?L3.face.cv:null;if(!off){off=document.createElement('canvas');off.width=200;off.height=260;off.getContext('2d').drawImage(im,0,0,200,260);L3.face={src:im.src,cv:off}}const dh=ph*1.05,dw=dh*60/68;c.save();c.beginPath();c.rect(x,y,pw,ph);c.clip();const cr=STYLE==='cartoon'?[52,52,96,108]:[70,32,60,68];c.drawImage(off,cr[0],cr[1],cr[2],cr[3],x+pw*.3-dw/2,y+ph*.02,dw,dh);c.restore()}
  c.lineWidth=3;c.strokeStyle='#111';c.strokeRect(x,y,pw,ph);
  const bx=x+pw*.56,by=y+ph*.2,bw=pw*.4,bh=ph*.5;c.fillStyle='#fff';c.strokeStyle='#111';c.lineWidth=2;c.beginPath();c.ellipse(bx+bw/2,by+bh/2,bw/2,bh/2,0,0,7);c.fill();c.stroke();
  c.fillStyle='#111';c.font=`900 ${Math.max(11,Math.min(17,bw/9))}px "Baloo 2",sans-serif`;c.textAlign='center';c.fillText(txt,bx+bw/2,by+bh/2+5,bw*.9);c.restore()}

/* ---------- style manga « shōnen » : joueurs élancés et cut-ins (inspiré des mangas de sport, personnages originaux) ---------- */
const SH={OL:'#000'};
const shL=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], shP=a=>a[0].toFixed(1)+' '+a[1].toFixed(1);
const SHB={w:1};
function shLimb(a,b,w,col){w*=SHB.w;return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#000" stroke-width="${w+2.6}" stroke-linecap="round"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`}
function shLimbS(a,b,w0,col){const w=w0*SHB.w,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L*w*.26,ny=dx/L*w*.26;return shLimb(a,b,w0,col)+`<line x1="${a[0]+nx}" y1="${a[1]+ny}" x2="${b[0]+nx}" y2="${b[1]+ny}" stroke="#000" stroke-opacity=".22" stroke-width="${w*.38}" stroke-linecap="round"/>`}
const SHP={
 stand:{Hc:[50,31],N:[50,52],tilt:0,SL:[34,60],SR:[66,60],EL:[29,82],ER:[71,80],HL:[55,97],HR:[61,95],IL:[42,110],IR:[58,110],KL:[42,146],KR:[58,146],AL:[42,180],AR:[58,180],st:[[59,96],[70,182],[80,183]]},
 runA:{Hc:[57,33],N:[56,53],tilt:8,SL:[42,60],SR:[72,63],EL:[39,82],ER:[78,84],HL:[64,98],HR:[70,99],IL:[45,111],IR:[57,112],KL:[64,140],KR:[42,148],AL:[60,174],AR:[28,168],st:[[67,98],[82,178],[91,176]]},
 runB:{Hc:[57,33],N:[56,53],tilt:8,SL:[42,60],SR:[72,63],EL:[39,82],ER:[78,84],HL:[64,98],HR:[70,99],IL:[45,111],IR:[57,112],KL:[40,140],KR:[64,146],AL:[36,174],AR:[74,170],st:[[67,98],[82,178],[91,176]]},
 windup:{Hc:[45,32],N:[47,53],tilt:-10,SL:[31,60],SR:[63,58],EL:[48,74],ER:[80,62],HL:[68,46],HR:[73,40],IL:[44,110],IR:[60,110],KL:[36,146],KR:[66,142],AL:[28,182],AR:[72,180],st:[[71,42],[98,2],[106,-6]]},
 strike:{Hc:[58,34],N:[56,55],tilt:12,SL:[42,62],SR:[72,64],EL:[52,84],ER:[78,86],HL:[68,102],HR:[74,106],IL:[44,112],IR:[58,112],KL:[62,142],KR:[40,148],AL:[68,178],AR:[28,180],st:[[71,104],[92,178],[99,171]]}
};
function shHair(st,c,view){
  const s=`fill="${c}" stroke="#000" stroke-width="1.4" stroke-linejoin="round"`, hl=`<path d="M-9 -15.5 Q0 -20 9 -15.5" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const spiky=`<path d="M-14 3 Q-16.5 -14 -6 -19.5 L-11 -28 L-2 -22.5 L0 -32 L5.5 -22.5 L14 -29 L10.5 -19 Q18 -14 15.5 3 L12.5 -6 L9.5 -1.5 L8.5 -10.5 L4.5 -5 L1.5 -12.5 L-2.5 -5 L-6 -11.5 L-9 -2.5 L-11.5 -8.5 Z" ${s}/><path d="M-14 3 L-16.5 11 L-11.5 4.5Z M15.5 3 L18 11 L12.5 4.5Z" ${s}/>`;
  const swept=`<path d="M-14 4 Q-17 -16 0 -19 Q16 -18 15 2 L12 -4 L8 -1 L7 -9 Q0 -6 -8 -1 L-6 -9 L-11 -3 Z" ${s}/><path d="M-6 -18 L-18 -22 L-12 -14Z" ${s}/>`;
  const curly=`<g ${s}>${[[-11,-10],[-6,-16],[0,-18],[6,-16],[11,-10],[-13,-3],[13,-3],[-7,-9],[0,-11],[7,-9]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>`;
  const longH=`<path d="M-14 2 Q-16 -16 0 -18.5 Q16 -16 14 2 L13 -5 L9 -2 L7 -10 L2 -5 L-1 -11 L-4 -4 L-8 -10 L-10 -2 L-12 -6Z" ${s}/>`;
  const longBack=`<path d="M-14 -2 Q-18 -18 0 -19 Q18 -18 14 -2 L17 22 L10 18 L12 4 L-12 4 L-10 18 L-17 22Z" ${s}/>`;
  const mohawk=`<path d="M-4 -14 L-5 -30 L-1 -22 L1 -33 L3 -22 L6 -29 L5 -14 Q0 -17 -4 -14Z" ${s}/><path d="M-12 -4 Q-12 -14 -4 -16 M12 -4 Q12 -14 4 -16" stroke="${c}" stroke-opacity=".5" stroke-width="2" fill="none"/>`;
  const tail=`<path d="M10 -12 Q24 -14 22 4 Q20 12 16 18 Q18 6 12 -2Z" ${s}/>`, buns=`<circle cx="-13" cy="-16" r="5" ${s}/><circle cx="13" cy="-16" r="5" ${s}/>`;
  const buzz=`<path d="M-12.4 -2 Q-12.8 -17.6 0 -18 Q12.8 -17.6 12.4 -2 Q8 -9.5 0 -10 Q-8 -9.5 -12.4 -2Z" ${s} fill-opacity=".85"/>`;
  const afro=`<g ${s}>${Array.from({length:14},(_,i)=>{const a=Math.PI*(1.05+i/13*.9);return `<circle cx="${(Math.cos(a)*15).toFixed(1)}" cy="${(-6+Math.sin(a)*15).toFixed(1)}" r="6.5"/>`}).join('')}<circle cx="0" cy="-13" r="10"/></g>`;
  const quiff=`<path d="M-13 1 Q-15 -14 -7 -18 Q-3 -27.5 8 -26.5 Q17.5 -25.5 17.5 -19 Q15 -21.5 11 -19.5 Q14 -14 13 1 L11 -7 Q0 -11.5 -11 -6.5Z" ${s}/><path d="M-3 -22 Q4 -25 12 -22.5" stroke="${shade(c,.55)}" stroke-width="1" fill="none"/>`;
  const dreads=`<path d="M-13 0 Q-14 -17 0 -18 Q14 -17 13 0 Q8 -8 0 -8.5 Q-8 -8 -13 0Z" ${s}/>`, dreadB=`<g stroke="#000" stroke-width="5.4" stroke-linecap="round">${[-13,-9,9,13].map(x=>`<line x1="${x}" y1="-6" x2="${x*1.1}" y2="18"/>`).join('')}</g><g stroke="${c}" stroke-width="3.4" stroke-linecap="round">${[-13,-9,9,13].map(x=>`<line x1="${x}" y1="-6" x2="${x*1.1}" y2="18"/>`).join('')}</g>`;
  const bowl=`<path d="M-14 4 Q-15.5 -19 0 -19 Q15.5 -19 14 4 L13 -5 L-13 -5Z" ${s}/>`;
  const bun=`<circle cx="0" cy="-22" r="6.5" ${s}/>`;
  const midBack=`<path d="M-14 -2 Q-18 -18 0 -19 Q18 -18 14 -2 L15.5 10 L10 8 L11 2 L-11 2 L-10 8 L-15.5 10Z" ${s}/>`;
  const braids=`<g ${s}>${[-1,1].map(d=>[0,1,2,3,4].map(k=>`<ellipse cx="${d*(14+k*.4)}" cy="${2+k*5}" rx="3.2" ry="3"/>`).join('')).join('')}</g>`;
  const dk=shade(c,.55), tie=`fill="#E53935" stroke="#000" stroke-width="1"`;
  const bobF=`<path d="M-14.5 7 Q-17 -18 0 -19.5 Q17 -18 14.5 7 L11.2 7 L11.6 -3 L9 -6.5 L6.5 -4 L4 -7.5 L1 -4.6 L-2 -7.6 L-5 -4.4 L-8 -7 L-11.4 -3 L-11.2 7Z" ${s}/>`, bobB=`<path d="M-15.5 9 Q-19 -18 0 -20 Q19 -18 15.5 9 Q12 11.5 8 10 L-8 10 Q-12 11.5 -15.5 9Z" ${s}/>`;
  const twinB=[-1,1].map(d=>`<path d="M${d*11} -14 Q${d*27} -15 ${d*25} 4 Q${d*24} 15 ${d*19} 25 Q${d*22} 12 ${d*16} -1Z" ${s}/><circle cx="${d*13.5}" cy="-13.5" r="2.6" ${tie}/>`).join('');
  const fringeL=`<path d="M-14 4 Q-17 -17 0 -19 Q16 -18 14 3 L12.5 -4 L9.5 -2 L8 -8 L3.5 -4.5 Q-2 1 -9.5 9.5 Q-7 2 -8.6 -3.5 L-11.6 -1Z" ${s}/>`;
  const ponyB=`<path d="M1 -18 Q19 -30 24 -12 Q26 2 18 14 Q19 0 12 -9Z" ${s}/><circle cx="6" cy="-18.5" r="2.8" ${tie}/>`;
  const messy=`<path d="M-14.5 5 L-18 -2 L-14.6 -4 L-18.5 -12 L-12.5 -12.5 L-13 -20 L-6 -17.5 L-3 -24 L1.5 -18.5 L7 -23.5 L8.5 -17 L15.5 -18.5 L13.8 -11.5 L19 -8 L14.6 -4.5 L17.5 2 L13.6 1.5 L11.5 -6 L9 -2 L7.2 -9 L4 -4.5 L1.5 -10 L-1.5 -4 L-4.5 -9.5 L-7 -3.5 L-9.5 -8.5 L-11.5 -1Z" ${s}/>`;
  const parted=`<path d="M0 -19 Q-16 -18.5 -14.5 2 L-13 -4 Q-11 -12 -1.5 -15.5 Z M0 -19 Q16 -18.5 14.5 2 L13 -4 Q11 -12 1.5 -15.5Z" ${s}/>`, partedB=`<path d="M-14 -2 Q-18 -19 0 -19.5 Q18 -19 14 -2 L17.5 26 Q9 29 0 27 Q-9 29 -17.5 26Z" ${s}/>`;
  const undercut=`<path d="M-12.4 1 Q-13 -13 -10 -14 L10 -14 Q13 -13 12.4 1 Q11 -7 9 -9 L-9 -9 Q-11 -7 -12.4 1Z" fill="${c}" fill-opacity=".45" stroke="#000" stroke-width=".8"/><path d="M-11 -10 Q-13.5 -21.5 1 -22 Q14 -21.5 16 -14.5 Q18.5 -10 14.5 -7.5 Q12.5 -12 8.5 -10 L5 -13 L1 -9.6 L-3 -12.6 L-7.5 -9.4Z" ${s}/>`;
  const map={0:[spiky,''],1:[swept,''],2:[curly,''],3:[longH,longBack],4:[spiky,''],5:[longH,tail],6:[swept,buns],7:[mohawk,''],8:[buzz,''],9:[afro,''],10:[quiff,''],11:[dreads,dreadB],12:[bowl,''],13:[swept,bun],14:[longH,midBack],15:[bowl,braids],16:[bobF,bobB],17:[swept,twinB],18:[fringeL,''],19:[longH,ponyB],20:[messy,''],21:[parted,partedB],22:[undercut,'']}[st]||[spiky,''];
  const flat=[2,7,8,9,11].includes(st);
  const strands=flat?'':`<path d="M-7 -16 Q-9 -12 -10 -8 M-1 -17.5 Q-2.5 -13 -3.5 -9 M5 -17 Q6.5 -13 7 -9 M10 -14 Q11.5 -11 12 -7" stroke="${dk}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75"/>`;
  const shine=flat?(st===9||st===2?`<path d="M-8 -16 Q-4 -19 1 -18.5" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/>`:''):`<path d="M-11 -10.5 Q-6 -17 3 -16.6 Q9 -16.2 11.6 -11.6 Q7 -14 2 -14 Q-6 -14 -11 -10.5Z" fill="#fff" fill-opacity=".38"/><path d="M-8.5 -13.2 Q-4 -15.4 0 -15.3" stroke="#fff" stroke-opacity=".8" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  return [map[1], map[0]+strands+shine];
}
function shEye(s,eye,face,P){const es=P?P.eyeS:0,bw=P&&P.brow==='thin'?1.3:2.4,dk=shade(eye,.45),tr=`translate(${s*7.4} -.4) scale(${s*.84} 1)`;
  const brow=face==='smile'||face==='calm'||es===4?'M-7.6 -6.8 Q-2 -9.4 3.8 -7':face==='grin'?'M-7.8 -7.6 Q-2 -7.4 3.8 -9':face==='cool'?'M-7.8 -7 L3.8 -6.6':'M-7.8 -8.6 L3.6 -5.8';
  const browS=`<path d="${brow}" stroke="#000" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  if(es===3)return `<g transform="${tr}"><path d="M-5.8 .8 Q-1.2 -4.2 3.6 .6" stroke="#000" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-4.6 2.4 Q-1 3.4 2.4 2.4" stroke="#000" stroke-width=".7" opacity=".5" fill="none"/>${browS}</g>`;
  const sy=es===1?.66:es===2?1.08:es===4?.9:1, rot=es===4?' rotate(9 -1 0)':es===1?' rotate(-6 -1 0)':'';
  const lid=face==='cool'?`<path d="M-6.8 -1.6 Q-2 -4.6 4.2 -2.4 L4.2 -4.8 Q-3 -6.4 -6.8 -1.6Z" fill="#000" opacity=".9"/>`:'';
  const lashes=es===5?`<path d="M3.4 -3.6 L6.4 -5.4 M3.8 -2.2 L6.8 -2.8 M2 -4.4 L4 -6.6" stroke="#000" stroke-width="1.1" stroke-linecap="round"/>`:'';
  const ir=es===2?3.3:2.9;
  return `<g transform="${tr}"><g transform="scale(1 ${sy})${rot}"><path d="M-6.2 .6 Q-4.4 -4.9 3.6 -3.9 Q4.8 -.8 3.6 1.9 Q-1 4.6 -6.2 .6Z" fill="#fff" stroke="#000" stroke-width=".6"/>
   <ellipse cx="-.9" cy="0" rx="${ir}" ry="${ir+.9}" fill="${eye}"/><path d="M${-.9-ir} -.4 A${ir} ${ir+.9} 0 0 1 ${-.9+ir} -.4 Z" fill="${dk}" opacity=".75"/><ellipse cx="-.9" cy="2" rx="${ir*.62}" ry="1.1" fill="#fff" opacity=".28"/>
   <ellipse cx="-.9" cy="-.2" rx="1.25" ry="1.9" fill="#111"/><circle cx=".5" cy="-1.9" r="1.25" fill="#fff"/><circle cx="-2.4" cy="1.5" r=".6" fill="#fff"/>
   ${lid}<path d="M-6.9 .2 Q-4.6 -5.6 3.8 -4.4 L5 -2.4" stroke="#000" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4.4 3 Q-.6 4.4 3 2.3" stroke="#000" stroke-width=".6" opacity=".55" fill="none"/>${lashes}</g>${browS}</g>`}
function shFace(P,e){
  const {skin,eye,face,acc,accC}=P, shout=e==='shout', sk2=shade(skin,.8);
  const mouth=shout?`<path d="M-3.8 9.6 Q0 16.5 3.8 9.6 Z" fill="#6d1515" stroke="#000" stroke-width="1"/><path d="M-3 10.2 H3" stroke="#fff" stroke-width="1"/><path d="M-1.8 13.4 Q0 12.2 1.8 13.4" fill="#e0707a"/>`
    :face==='smile'?`<path d="M-3.4 9.8 Q0 13.6 3.4 9.8" stroke="#000" stroke-width="1.15" fill="none" stroke-linecap="round"/>`
    :face==='grin'?`<path d="M-4 9.4 Q0 14.6 4 9.4 Z" fill="#fff" stroke="#000" stroke-width="1"/><path d="M-3.4 9.9 H3.4" stroke="#000" stroke-width=".4" opacity=".4"/><path d="M4 9.4 L5 8.6" stroke="#000" stroke-width="1" stroke-linecap="round"/>`
    :face==='cool'?`<path d="M-2 11 Q1.5 11.6 3.6 9.6" stroke="#000" stroke-width="1.15" fill="none" stroke-linecap="round"/>`
    :face==='calm'?`<path d="M-2 10.8 Q0 11.8 2 10.8" stroke="#000" stroke-width="1" fill="none" stroke-linecap="round"/>`
    :`<path d="M-2.8 11.2 L2.8 10.6" stroke="#000" stroke-width="1.2" stroke-linecap="round"/>`;
  const glasses=acc==='glasses'?`<g fill="#bfe3ff" fill-opacity=".3" stroke="#000" stroke-width="1"><rect x="-12" y="-4.6" width="9.6" height="6.6" rx="2.4"/><rect x="2.4" y="-4.6" width="9.6" height="6.6" rx="2.4"/></g><path d="M-2.4 -2 H2.4" stroke="#000"/><path d="M-10.6 -3.4 L-8.6 -1.4 M3.8 -3.4 L5.8 -1.4" stroke="#fff" stroke-width=".9" opacity=".8"/>`:'';
  const FACE=['M-12 -4 Q-12 -17 0 -17 Q12 -17 12 -4 L11.2 3 Q9 12.5 0 17.5 Q-9 12.5 -11.2 3 Z','M-12.4 -4 Q-12.4 -17 0 -17 Q12.4 -17 12.4 -4 L12.4 4 Q11.6 14.5 0 16 Q-11.6 14.5 -12.4 4Z','M-12.6 -4 Q-12.6 -17 0 -17 Q12.6 -17 12.6 -4 L12.6 8 Q12.2 13.4 6.4 15.6 L-6.4 15.6 Q-12.2 13.4 -12.6 8Z','M-10.6 -4 Q-10.6 -17.5 0 -17.5 Q10.6 -17.5 10.6 -4 L10 4 Q8 14.5 0 19 Q-8 14.5 -10 4Z'][P.head||0];
  const blush=P.blush||face==='smile'&&!shout?`<g opacity="${P.blush?.5:.3}"><ellipse cx="-7.6" cy="5.4" rx="2.8" ry="1.3" fill="#ff7b86"/><ellipse cx="7.6" cy="5.4" rx="2.8" ry="1.3" fill="#ff7b86"/></g>${P.blush?'<path d="M-8.8 4.6 L-9.6 6.2 M-7.4 4.6 L-8.2 6.2 M7.4 4.6 L6.6 6.2 M8.8 4.6 L8 6.2" stroke="#d84a5a" stroke-width=".6" opacity=".7"/>':''}`:'';
  const mark=P.mark==='pans'?`<g transform="translate(8 6.4) rotate(-20)"><rect x="-3.4" y="-1.5" width="6.8" height="3" rx="1.2" fill="#f2d3b0" stroke="#000" stroke-width=".7"/><path d="M-.8 -1.5 V1.5 M.8 -1.5 V1.5" stroke="#b08a66" stroke-width=".5"/></g>`
    :P.mark==='nose'?`<path d="M-4.6 4.2 L4.6 4.2 L4.2 6.4 L-4.2 6.4Z" fill="#f2d3b0" stroke="#000" stroke-width=".7"/><path d="M-1 4.2 V6.4 M1 4.2 V6.4" stroke="#b08a66" stroke-width=".5"/>`:'';
  const fringeShadow=[7,8,11,21].includes(P.style)?'':`<path d="M-11.6 -5 Q-6 -1.6 0 -2.6 Q6 -1.6 11.6 -5 L11.6 -12 L-11.6 -12Z" fill="${sk2}" opacity=".55"/>`;
  return `<path d="${FACE}" fill="${skin}" stroke="#000" stroke-width="1.4"/>
   ${fringeShadow}<path d="M6.5 -6 Q12 -3 11.2 3 Q9 12.5 0 17.5 Q6.5 9 6.5 -6Z" fill="#000" opacity=".12"/>
   <path d="M-12.4 -1 Q-15 1 -12.6 5.5 M12.4 -1 Q15 1 12.6 5.5" stroke="#000" stroke-width="1.1" fill="${skin}"/>
   ${blush}${shEye(-1,eye,face,P)}${shEye(1,eye,face,P)}${P.freck?'<g fill="#b5653d" opacity=".7"><circle cx="-7" cy="5" r=".6"/><circle cx="-5.4" cy="6" r=".6"/><circle cx="-8.2" cy="6.4" r=".6"/><circle cx="7" cy="5" r=".6"/><circle cx="5.4" cy="6" r=".6"/><circle cx="8.2" cy="6.4" r=".6"/></g>':''}<path d="M.6 3.4 L1.8 7.2 L.1 7.6" stroke="#000" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".8"/>${mouth}${mark}${glasses}`;
}
function shBody(o,P,p,view){
  const {skin,jersey,sock,shoe,acc,accC}=P, gk=o.gk, {SL,SR,EL,ER,HL,HR,IL,IR,KL,KR,AL,AR,N}=p;
  const shL1=shL(IL,KL,.36),shR1=shL(IR,KR,.36);
  const legs=[[IL,KL,AL],[IR,KR,AR]].map(([i,k,a])=>gk?`${shLimbS(shL(i,k,.2),k,13,'#F4F6F8')}${shLimbS(k,a,13,'#F4F6F8')}<line x1="${shL(k,a,.3)[0]-6}" y1="${shL(k,a,.3)[1]}" x2="${shL(k,a,.3)[0]+6}" y2="${shL(k,a,.3)[1]}" stroke="#9AA8B6" stroke-width="1.2"/><path d="M${a[0]-8} ${a[1]-2} H${a[0]+10} Q${a[0]+12} ${a[1]+6} ${a[0]+6} ${a[1]+6} H${a[0]-8}Z" fill="#E0662B" stroke="#000" stroke-width="1.3"/>`
    :`${shLimbS(shL(i,k,.25),k,10,skin)}${shLimbS(k,a,9,sock)}<line x1="${shL(k,a,.1)[0]}" y1="${shL(k,a,.1)[1]}" x2="${shL(k,a,.2)[0]}" y2="${shL(k,a,.2)[1]}" stroke="#fff" stroke-width="9"/>
     <path d="M${a[0]-6} ${a[1]+1} Q${a[0]-6} ${a[1]-3} ${a[0]} ${a[1]-3} Q${a[0]+8} ${a[1]-2} ${a[0]+9} ${a[1]+4} L${a[0]+9} ${a[1]+6} L${a[0]-6} ${a[1]+6}Z" fill="${shoe}" stroke="#000" stroke-width="1.2"/><path d="M${a[0]-3} ${a[1]} H${a[0]+5}" stroke="#fff" stroke-width="1" opacity=".6"/>`).join('');
  const shorts=`<path d="M${IL[0]-5} ${IL[1]-4} L${IR[0]+5} ${IR[1]-4} L${shR1[0]+6} ${shR1[1]} L${(shR1[0]+shL1[0])/2+1} ${(shR1[1]+shL1[1])/2-3} L${shL1[0]-6} ${shL1[1]} Z" fill="#1b2a44" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>`;
  const wL=[IL[0]-4,IL[1]-3],wR=[IR[0]+4,IR[1]-3],mid=[(SL[0]+SR[0])/2,(SL[1]+SR[1])/2-2];
  const torso=`<path d="M${shP(SL)} Q${shP(mid)} ${shP(SR)} Q${SR[0]+2} ${(SR[1]+wR[1])/2} ${shP(wR)} L${shP(wL)} Q${SL[0]-1} ${(SL[1]+wL[1])/2} ${shP(SL)}Z" fill="${jersey}" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M${shP(view==='back'?SL:shL(SL,SR,.62))} Q${view==='back'?SL[0]-1:SR[0]+2} ${view==='back'?(SL[1]+wL[1])/2:(SR[1]+wR[1])/2} ${shP(view==='back'?wL:wR)} L${shP(view==='back'?shL(wL,wR,.38):shL(wL,wR,.62))} Z" fill="#000" opacity=".16"/>
    ${view==='back'?'':`<path d="M${shP(shL(SL,SR,.36))} L${(SL[0]+SR[0])/2} ${mid[1]+9} L${shP(shL(SL,SR,.64))}" stroke="#fff" stroke-width="2.2" fill="none"/>`}
    ${gk?'':`<path d="M${shP(shL(SL,wL,.5))} Q${(SL[0]+SR[0])/2} ${shL(SL,wL,.5)[1]+4} ${shP(shL(SR,wR,.5))}" stroke="#000" stroke-opacity=".3" stroke-width="1" fill="none"/>`}`;
  const cx=(SL[0]+SR[0]+IL[0]+IR[0])/4, cy=(SL[1]+SR[1])/2+20, rot=Math.atan2(SR[1]-SL[1],SR[0]-SL[0])*180/Math.PI;
  const num=view==='back'?`${o.nm?`<text x="${cx}" y="${cy-9}" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="6.4" fill="#fff" transform="rotate(${rot} ${cx} ${cy})">${o.nm}</text>`:''}<text x="${cx}" y="${cy+12}" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-style="italic" font-size="24" fill="#fff" stroke="#000" stroke-width="1.6" paint-order="stroke" transform="rotate(${rot} ${cx} ${cy})">${o.num}</text>`
    :`<text x="${cx+4}" y="${cy+4}" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-style="italic" font-size="15" fill="#fff" stroke="#000" stroke-width="1.2" paint-order="stroke" transform="rotate(${rot} ${cx} ${cy})">${o.num}</text>`;
  const glove=gk?'#F4F6F8':skin;
  const arm=(s,e,h)=>`${shLimbS(s,shL(s,e,.55),9,jersey)}${gk?'':shLimb(shL(s,e,.5),shL(s,e,.58),9.2,'#fff')}${shLimbS(shL(s,e,.55),e,7.2,gk?jersey:skin)}${shLimbS(e,h,6.6,gk?jersey:skin)}${acc==='wrist'||acc==='bandwrist'?shLimb(shL(e,h,.72),shL(e,h,.86),7.4,accC):''}<circle cx="${h[0]}" cy="${h[1]}" r="${gk?5:4}" fill="${glove}" stroke="#000" stroke-width="1.3"/>`;
  return {legs,shorts,torso,num,armL:arm(SL,EL,HL),armR:arm(SR,ER,HR),neck:shLimb(N,shL(N,[N[0],N[1]-14],.9),8,skin)};
}
function shStick(o,P,s){const [g,e,h]=s,c=o.gk?'#5B3A1A':P.stickC;return `<path d="M${shP(g)} L${shP(e)} Q${(e[0]+h[0])/2+2} ${(e[1]+h[1])/2+6} ${shP(h)}" stroke="#000" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M${shP(g)} L${shP(e)} Q${(e[0]+h[0])/2+2} ${(e[1]+h[1])/2+6} ${shP(h)}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${shP(shL(g,e,.05))} L${shP(shL(g,e,.25))}" stroke="${P.gripC||'#d8d8d8'}" stroke-width="3.4" stroke-linecap="round"/>`}
function shHelmet(){return `<path d="M-13 -2 Q-13 -19 0 -19 Q13 -19 13 -2 L12 9 Q7 17 0 17.5 Q-7 17 -12 9Z" fill="#EEF1F4" stroke="#000" stroke-width="1.6"/><path d="M-9 -2 H9 M-9 4 H9 M-9 10 H9 M-5 -7 V15 M0 -8 V16 M5 -7 V15" stroke="#222" stroke-width="1.3"/><path d="M-8 -14 Q0 -18 8 -14" stroke="#fff" stroke-width="2" fill="none"/>`}
function shLerpPose(a,b,t){const r={};for(const k in a){const va=a[k],vb=b[k];r[k]=typeof va==='number'?va+(vb-va)*t:Array.isArray(va[0])?va.map((pt,i)=>shL(pt,vb[i],t)):shL(va,vb,t)}return r}
function shWide(p,bw){if(bw===1)return p;const r={...p};['SL','SR','EL','ER','IL','IR','KL','KR','AL','AR'].forEach(k=>{if(r[k])r[k]=[50+(r[k][0]-50)*bw,r[k][1]]});return r}
const shHS=P=>({s:.91,m:1,l:1.08}[P.ht]||1), shBW=P=>({thin:.84,n:1,big:1.2}[P.bd]||1);
function figShonen(o){
  if(o.pose&&o.pose.ph!=null) return shRunSVG(o);
  {const P0=lookParts(o);SHB.w=shBW(P0)}
  const P=lookParts(o), PO=o.pose||{}, view=o.view||'front';
  const pk=PO.s<-40?'windup':PO.s>25?'strike':PO.l?(PO.l>0?'runA':'runB'):'stand', p=shWide(view!=='front'?SHP.stand:(pk==='runA'||pk==='runB')?shLerpPose(SHP.stand,SHP[pk],Math.min(1,Math.abs(PO.l)/24)):SHP[pk],shBW(P)), e=PO.e||(pk==='windup'||pk==='strike'?'shout':'det');
  const b=shBody(o,P,p,view), [hb,hf]=shHair(P.style,P.hair), band=P.acc==='band'||P.acc==='bandwrist'?`<path d="M-13.4 -9.6 Q0 -14 13.4 -9.6 L13.4 -6.2 Q0 -10.6 -13.4 -6.2Z" fill="${P.accC}" stroke="#000" stroke-width="1.1"/>`:'';
  let inner;
  if(view==='back'){
    const head=o.gk?`<g transform="translate(50 31)">${shHelmet()}</g>`:`<g transform="translate(50 31)">${hb}<path d="M-12.4 -1 Q-15 1 -12.6 5.5 M12.4 -1 Q15 1 12.6 5.5" stroke="#000" stroke-width="1.1" fill="${P.skin}"/><path d="M-12 -4 Q-12 -17 0 -17 Q12 -17 12 -4 L11 6 Q6 13 0 14 Q-6 13 -11 6Z" fill="${P.skin}" stroke="#000" stroke-width="1.4"/>
      ${shBackHair(P)}${band}</g>`;
    inner=`${shStick(o,P,[[54,92],[64,182],[74,184]])}${b.legs}${b.shorts}${b.armL}${b.armR}${b.torso}${b.num}${b.neck}${head}`;
  } else if(view==='side'){
    const l=PO.l||0, k=l/24;
    const sp={Hc:[53,31],S:[50,60],E:[58,82],H:[64,96],S2:[46,61],E2:[50,84],H2:[60,98],I:[50,110],K1:[56+10*k,146],A1:[58+18*k,180],K2:[46-10*k,146],A2:[42-18*k,180]};
    const legs=[[sp.I,sp.K2,sp.A2,.85],[sp.I,sp.K1,sp.A1,1]].map(([i,kk,a,op])=>`<g opacity="${op}">${o.gk?`${shLimbS(shL(i,kk,.2),kk,13,'#F4F6F8')}${shLimbS(kk,a,13,'#F4F6F8')}`:`${shLimbS(shL(i,kk,.25),kk,10,P.skin)}${shLimbS(kk,a,9,P.sock)}<line x1="${shL(kk,a,.1)[0]}" y1="${shL(kk,a,.1)[1]}" x2="${shL(kk,a,.2)[0]}" y2="${shL(kk,a,.2)[1]}" stroke="#fff" stroke-width="9"/>`}<path d="M${a[0]-6} ${a[1]+1} Q${a[0]-5} ${a[1]-3} ${a[0]} ${a[1]-3} Q${a[0]+10} ${a[1]-2} ${a[0]+12} ${a[1]+4} L${a[0]+12} ${a[1]+6} L${a[0]-6} ${a[1]+6}Z" fill="${o.gk?'#E0662B':P.shoe}" stroke="#000" stroke-width="1.2"/></g>`).join('');
    const torso=`<path d="M41 60 Q50 55 59 60 L60 106 L40 106 Z" fill="${P.jersey}" stroke="#000" stroke-width="1.6"/><path d="M41 60 Q45 57.5 47 57.4 L46 106 L40 106Z" fill="#000" opacity=".16"/><path d="M39 103 H61 L62 120 H38Z" fill="#1b2a44" stroke="#000" stroke-width="1.4"/>`;
    const arm=(s,e,h,op)=>`<g opacity="${op}">${shLimbS(s,shL(s,e,.55),9,P.jersey)}${o.gk?'':shLimb(shL(s,e,.5),shL(s,e,.58),9.2,'#fff')}${shLimbS(shL(s,e,.55),e,7.2,o.gk?P.jersey:P.skin)}${shLimbS(e,h,6.6,o.gk?P.jersey:P.skin)}<circle cx="${h[0]}" cy="${h[1]}" r="4" fill="${o.gk?'#F4F6F8':P.skin}" stroke="#000" stroke-width="1.3"/></g>`;
    const head=o.gk?`<g transform="translate(53 31)">${shHelmet()}</g>`:`<g transform="translate(53 31)">${hb}<path d="M-10 -4 Q-10 -17 1 -17 Q11 -16 12 -6 L14.2 .5 L12 2 Q12.4 8 9.4 12 Q5 17.5 -1 16 Q-7 12 -9 4Z" fill="${P.skin}" stroke="#000" stroke-width="1.4"/>
      <path d="M-5 0 Q-7 2 -5 5 Q-3 6 -2.4 3" stroke="#000" stroke-width="1.1" fill="${P.skin}"/>
      <path d="M4 -1 Q7 -4.6 10 -2.6 Q8 1.8 4 -1Z" fill="#fff" stroke="#000" stroke-width=".6"/><ellipse cx="7.6" cy="-1.3" rx="1.4" ry="2.4" fill="${P.eye}"/><ellipse cx="8" cy="-1.2" rx=".7" ry="1.3" fill="#000"/><circle cx="8.5" cy="-2.4" r=".6" fill="#fff"/>
      <path d="M3.6 -1 Q7 -5.6 10.6 -3" stroke="#000" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M2.6 -6.4 L11 -5.2" stroke="#000" stroke-width="2.3" stroke-linecap="round"/>
      <path d="${e==='shout'?'M7 9.6 Q10 14 12 9.6Z':'M8 11 L11.6 10.6'}" stroke="#000" stroke-width="1.1" fill="${e==='shout'?'#6d1515':'none'}"/>
      ${P.acc==='glasses'?'<rect x="3" y="-4.6" width="9" height="6.4" rx="2.2" fill="#bfe3ff" fill-opacity=".3" stroke="#000"/>':''}
      <path d="M-12.5 5 Q-16 -12 -4.5 -18.5 L-3 -27 L3.5 -19.5 L10 -23 Q13.5 -17 11.5 -9.5 L6 -11.5 L2.5 -6.5 L-1.5 -9.5 L-3.5 -2 L-7.5 -5 L-9 3.5Z" fill="${P.hair}" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-11.5 -6 L-22 -11 L-13 -13Z M-11 1.5 L-21 3.5 L-12.4 -2Z M-9 -14 L-17 -21 L-7 -18Z" fill="${P.hair}" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M-6 -14.5 Q1 -18.5 8 -15" stroke="#fff" stroke-opacity=".7" stroke-width="1.9" fill="none" stroke-linecap="round"/>${band.replace(/-13.4/g,'-11').replace(/13.4/g,'12.6')}</g>`;
    const sA=PO.s?` transform="rotate(${PO.s} 62 97)"`:'';
    inner=`${arm(sp.S2,sp.E2,sp.H2,.85)}${legs}${torso}${shLimb([50,52],[51,40],8,P.skin)}<g${sA}>${shStick(o,P,[[62,97],[74,182],[84,182]])}</g>${arm(sp.S,sp.E,sp.H,1)}${head}`;
  } else {
    const head=o.gk?`<g transform="translate(${p.Hc[0]} ${p.Hc[1]}) rotate(${p.tilt})">${shHelmet()}</g>`:`<g transform="translate(${p.Hc[0]} ${p.Hc[1]}) rotate(${p.tilt})">${hb}${shFace(P,e)}${hf}${band}</g>`;
    const behind=pk==='windup', sAng=pk==='stand'&&PO.s?` transform="rotate(${PO.s} 59 96)"`:'';
    inner=`${b.legs}${b.shorts}${behind?shStick(o,P,p.st):''}${b.torso}${b.num}${b.neck}${b.armL}${b.armR}${behind?'':`<g${sAng}>${shStick(o,P,p.st)}</g>`}${head}`;
  }
  const hs=shHS(P);SHB.w=1;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-33 -24 166 216"><ellipse cx="50" cy="187" rx="${30*shBW(P)}" ry="5" fill="rgba(0,0,0,.28)"/><g transform="translate(50 187) scale(${hs}) translate(-50 -187)"><g${o.flip?' transform="translate(100 0) scale(-1 1)"':''}>${inner}</g></g></svg>`;
}
/* ---------- cut-in plein écran (frappe du joueur ⭐) ---------- */
function shSpeed(cx,cy,n,col,op){let s='';for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r0=18+((i*37)%25),w=.8+((i*13)%4)*.7;s+=`<path d="M${cx+Math.cos(a)*r0} ${cy+Math.sin(a)*r0} L${cx+Math.cos(a-.012*w)*160} ${cy+Math.sin(a-.012*w)*160} L${cx+Math.cos(a+.012*w)*160} ${cy+Math.sin(a+.012*w)*160}Z" fill="${col}" opacity="${op}"/>`}return `<svg class="ci-burst" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">${s}</svg>`}
function actionFX(ok,label,pp,done){
  const H=heroP(),el=document.createElement('div');el.className='actfx '+(ok?'win':'lose');
  const fig=figSVG({...figOf(H),gk:false,view:'front',pose:STYL()?(ok?{s:40,e:'shout'}:{e:'det'}):{}});
  el.innerHTML=`<div class="af-bg"></div><div class="af-fig">${fig}</div><div class="af-txt"><b>${ok?'RÉUSSI !':'RATÉ…'}</b><small>${esc(label)}${pp!=null?` · ${Math.round(pp*100)} % de chances`:''}</small></div>${ok?'<div class="af-stars">✦ ✦ ✦</div>':''}`;
  document.body.appendChild(el);ok?SND.ding():SND.ooh();
  let fin=false;const end=()=>{if(fin)return;fin=true;el.remove();done()};const tm=setTimeout(end,1150);
  el.addEventListener('pointerdown',e=>{e.preventDefault();clearTimeout(tm);end()});
}
function cutInVS(a,b,title,done){
  const face=(o,col)=>{const P=lookParts(o);return `<svg class="vs-eyes" viewBox="-17 -12 34 17" preserveAspectRatio="xMidYMid slice">${o.gk?shHelmet():shFace(P,'det')+shHair(P.style,P.hair)[1]}</svg>`};
  const el=document.createElement('div');el.className='cutin vs';
  el.innerHTML=`<div class="vs-half l" style="--c:${a.color}">${face(a)}<b class="vs-nm">${esc(a.nm||'')}</b></div><div class="vs-half r" style="--c:${b.color}">${face(b)}<b class="vs-nm">${esc(b.nm||'')}</b></div><div class="vs-mid">VS</div><div class="vs-title">${esc(title)}</div><button class="ci-skip">Passer ⏭</button>`;
  document.body.appendChild(el);SND.whoosh();SND.roar(.7);
  let fin=false;const finish=()=>{if(fin)return;fin=true;el.remove();done()};const tm=setTimeout(finish,2700);
  el.querySelector('.ci-skip').addEventListener('pointerdown',e=>{e.preventDefault();clearTimeout(tm);finish()});
}
const ciOK=M=>STYL()&&M&&!M.fast&&(M.ci||0)<3;
function cutIn(o,goal,line,done,opt={}){
  const el=document.createElement('div');el.className='cutin';
  const fig=pose=>figSty({...o,view:'front',flip:false,pose:pose==='windup'?{s:-60,e:'shout'}:pose==='dive'?{e:'shout'}:{s:40}}).replace('<svg ',`<svg class="ci-fig${pose==='dive'?' dive':''}" preserveAspectRatio="xMidYMax meet" `);
  const P=lookParts(o);
  let net='';for(let i=0;i<=20;i++)net+=`<line x1="${i*5}" y1="0" x2="${50+(i*5-50)*1.15}" y2="60" stroke="#000" stroke-width=".5"/>`;for(let j=0;j<=12;j++)net+=`<path d="M${-j*.6} ${j*5} Q50 ${j*5+8} ${100+j*.6} ${j*5}" stroke="#000" stroke-width=".5" fill="none"/>`;
  el.innerHTML=`<div class="ci-sc ci-a"><div class="ci-tone"></div><svg class="ci-eyes" viewBox="-17 -10 34 13" preserveAspectRatio="xMidYMid slice">${o.gk?shHelmet():shFace(P,'det')+shHair(P.style,P.hair)[1]}</svg><div class="ci-band t"></div><div class="ci-band b"></div><div class="ci-bub">${esc(line)}</div></div>
   <div class="ci-sc ci-b${opt.aura?' aura':''}${opt.duo?' two':''}" style="--aura:${opt.aura||'#fff'}">${shSpeed(50,45,90,opt.aura||'#fff',.85)}${fig(opt.pose==='dive'?'dive':'windup')}${opt.duo?figSty({...opt.duo,view:'front',flip:true,pose:{s:40,e:'shout'}}).replace('<svg ','<svg class="ci-fig duo2" preserveAspectRatio="xMidYMax meet" '):''}</div>
   <div class="ci-sc ci-c${opt.fx?' fx':''}">${opt.fx?'<canvas class="ci-fxc"></canvas>':''}${opt.fx?'':shSpeed(40,55,70,'#000',.5)+'<div class="ci-tone"></div>'+fig('strike')}${opt.fx?'':'<div class="ci-ring"></div><div class="ci-ring r2"></div><div class="ci-ball"></div>'}<div class="ci-ono${opt.ono&&opt.ono.length>9?' long':''}">${esc(opt.ono||'BAAAM !')}</div><div class="ci-flash"></div></div>
   <div class="ci-sc ci-d">${shSpeed(50,60,60,'#000',.35)}${goal?`<svg class="ci-net" viewBox="0 0 100 60" preserveAspectRatio="none"><g class="ci-bulge">${net}</g><rect x="0" y="0" width="100" height="3" fill="#fff" stroke="#000"/></svg><div class="ci-nball"></div><div class="ci-ono d${(opt.onoD||'').length>10?' long':''}">${esc(opt.onoD||'BUUUT !!')}</div>`:`<div class="ci-glove">🧤</div><div class="ci-ono d">ARRÊT !</div>`}</div>
   <button class="ci-skip">Passer ⏭</button>`;
  document.body.appendChild(el);
  const sc=[...el.querySelectorAll('.ci-sc')]; let i=0, fin=false;
  const show=k=>{sc.forEach((s,j)=>s.classList.toggle('on',j===k));if(k===2){SND.hit();L3.shake=0;if(opt.fx){const cv=el.querySelector('.ci-fxc');if(cv){fxRun(cv,opt.fx,{noImpact:opt.noImpact});SND.whoosh();SND.roar(1)}}}if(k===3&&goal)SND.net()};
  const finish=()=>{if(fin)return;fin=true;el.remove();done()};
  if(opt.rival)el.classList.add('rival');
  const order=opt.only||(opt.noEnd?[0,1,2]:[0,1,2,3]),dur=[1100,1200,opt.fx?2000:1400,1300];let acc=0;const tm=[];
  order.forEach(k=>{tm.push(setTimeout(()=>show(k),acc));acc+=dur[k]});tm.push(setTimeout(finish,acc));SND.whoosh();if(opt.aura)SND.roar(.8);
  el.querySelector('.ci-skip').addEventListener('pointerdown',e=>{e.preventDefault();tm.forEach(clearTimeout);finish()});
}

/* ---------- course « manga » articulée : squelette calculé (face, dos, profil) ---------- */
const SHR={PH:6};
function shRot(v,deg){const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [v[0]*c-v[1]*s,v[0]*s+v[1]*c]}
const shAdd=(a,b)=>[a[0]+b[0],a[1]+b[1]], shMul=(a,k)=>[a[0]*k,a[1]*k];
function shLeg(P,o,hip,knee,ank,fwd){const {skin,sock,shoe}=P;
  const boot=fwd?`<path d="M${ank[0]-5} ${ank[1]+1} Q${ank[0]-5} ${ank[1]-3} ${ank[0]} ${ank[1]-3} Q${ank[0]+11} ${ank[1]-2} ${ank[0]+13} ${ank[1]+4} L${ank[0]+13} ${ank[1]+6} L${ank[0]-5} ${ank[1]+6}Z"`
    :`<path d="M${ank[0]-6} ${ank[1]+1} Q${ank[0]-6} ${ank[1]-3} ${ank[0]} ${ank[1]-3} Q${ank[0]+7} ${ank[1]-3} ${ank[0]+7} ${ank[1]+2} L${ank[0]+7} ${ank[1]+6} L${ank[0]-6} ${ank[1]+6}Z"`;
  if(o.gk) return `${shLimbS(shL(hip,knee,.15),knee,13,'#F4F6F8')}${shLimbS(knee,ank,13,'#F4F6F8')}${boot} fill="#E0662B" stroke="#000" stroke-width="1.3"/>`;
  return `${shLimbS(shL(hip,knee,.3),knee,10,skin)}${shLimbS(knee,ank,9,sock)}<line x1="${shL(knee,ank,.1)[0]}" y1="${shL(knee,ank,.1)[1]}" x2="${shL(knee,ank,.2)[0]}" y2="${shL(knee,ank,.2)[1]}" stroke="#fff" stroke-width="9"/>${boot} fill="${shoe}" stroke="#000" stroke-width="1.2"/>`}
function shArm(P,o,s,e,h){const {skin,jersey,acc,accC}=P;return `${shLimbS(s,shL(s,e,.6),9,jersey)}${o.gk?'':shLimb(shL(s,e,.55),shL(s,e,.63),9.2,'#fff')}${shLimbS(shL(s,e,.6),e,7,o.gk?jersey:skin)}${shLimbS(e,h,6.4,o.gk?jersey:skin)}${acc==='wrist'||acc==='bandwrist'?shLimb(shL(e,h,.72),shL(e,h,.86),7.2,accC):''}<circle cx="${h[0]}" cy="${h[1]}" r="${o.gk?5:4}" fill="${o.gk?'#F4F6F8':skin}" stroke="#000" stroke-width="1.3"/>`}
function shStick2(P,o,T,B){const c=o.gk?'#5B3A1A':P.stickC,g=shAdd(T,shMul([T[0]-B[0],T[1]-B[1]],.08)),dir=B[0]>=T[0]?1:-1,bw2={d:[6,-3],m:[9,-5],f:[12,-8]}[P.bow]||[9,-5],hk=[B[0]+dir*bw2[0],B[1]+bw2[1]];
  return `<path d="M${shP(g)} L${shP(B)} Q${B[0]+dir*5} ${B[1]+4} ${shP(hk)}" stroke="#000" stroke-width="5.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${shP(g)} L${shP(B)} Q${B[0]+dir*5} ${B[1]+4} ${shP(hk)}" stroke="${c}" stroke-width="3.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${shP(g)} L${shP(shL(g,B,.18))}" stroke="${P.gripC||'#d8d8d8'}" stroke-width="3.6" stroke-linecap="round"/>`}
function shTorso(P,o,SL,SR,IL,IR,view){const {jersey}=P,wL=[IL[0]-4,IL[1]-3],wR=[IR[0]+4,IR[1]-3],mid=[(SL[0]+SR[0])/2,(SL[1]+SR[1])/2-2];
  return `<path d="M${shP(SL)} Q${shP(mid)} ${shP(SR)} Q${SR[0]+2} ${(SR[1]+wR[1])/2} ${shP(wR)} L${shP(wL)} Q${SL[0]-1} ${(SL[1]+wL[1])/2} ${shP(SL)}Z" fill="${jersey}" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/>
   <path d="M${shP(view==='back'?SL:shL(SL,SR,.62))} L${shP(view==='back'?shL(SL,SR,.38):SR)} L${shP(view==='back'?shL(wL,wR,.38):wR)} L${shP(view==='back'?wL:shL(wL,wR,.62))}Z" fill="#000" opacity=".15"/>
   ${view==='back'?'':`<path d="M${shP(shL(SL,SR,.36))} L${(SL[0]+SR[0])/2} ${mid[1]+9} L${shP(shL(SL,SR,.64))}" stroke="#fff" stroke-width="2.2" fill="none"/>`}
   <path d="M${IL[0]-5} ${IL[1]-4} L${IR[0]+5} ${IR[1]-4} L${IR[0]+7} ${IR[1]+12} L${(IL[0]+IR[0])/2} ${IR[1]+8} L${IL[0]-7} ${IL[1]+12}Z" fill="#1b2a44" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>`}
function shNum(o,SL,SR,IL,IR,view){const cx=(SL[0]+SR[0]+IL[0]+IR[0])/4,cy=(SL[1]+SR[1])/2+20;
  return view==='back'?`${o.nm?`<text x="${cx}" y="${cy-9}" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-size="6.4" fill="#fff">${o.nm}</text>`:''}<text x="${cx}" y="${cy+12}" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-style="italic" font-size="24" fill="#fff" stroke="#000" stroke-width="1.6" paint-order="stroke">${o.num}</text>`
    :`<text x="${cx+3}" y="${cy+4}" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-style="italic" font-size="15" fill="#fff" stroke="#000" stroke-width="1.2" paint-order="stroke">${o.num}</text>`}
function shHeadFront(P,o,Hc,tilt,e){const [hb,hf]=shHair(P.style,P.hair),band=P.acc==='band'||P.acc==='bandwrist'?`<path d="M-13.4 -9.6 Q0 -14 13.4 -9.6 L13.4 -6.2 Q0 -10.6 -13.4 -6.2Z" fill="${P.accC}" stroke="#000" stroke-width="1.1"/>`:'';
  return `<g transform="translate(${shP(Hc)}) rotate(${tilt})">${o.gk?shHelmet():hb+shFace(P,e)+hf+band}</g>`}
function shHeadBack(P,o,Hc,tilt){return `<g transform="translate(${shP(Hc)}) rotate(${tilt})">${o.gk?shHelmet():`${shHair(P.style,P.hair)[0]}<path d="M-12.4 -1 Q-15 1 -12.6 5.5 M12.4 -1 Q15 1 12.6 5.5" stroke="#000" stroke-width="1.1" fill="${P.skin}"/><path d="M-12 -4 Q-12 -17 0 -17 Q12 -17 12 -4 L11 6 Q6 13 0 14 Q-6 13 -11 6Z" fill="${P.skin}" stroke="#000" stroke-width="1.4"/>
  ${shBackHair(P)}`}</g>`}
function shBackHair(P){const c=P.hair,st=P.style,S=`fill="${c}" stroke="#000" stroke-width="1.4" stroke-linejoin="round"`,hl=`<path d="M-9 -15.5 Q0 -20 9 -15.5" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const cap=`<path d="M-13.2 6 Q-15 -17 0 -18.5 Q15 -17 13.2 6 Q7 11 0 11.5 Q-7 11 -13.2 6Z" ${S}/>`;
  const spiky=`<path d="M-14.5 4 Q-17 -14 -6 -19.5 L-11 -28 L-2 -22.5 L0 -32 L5.5 -22.5 L14 -29 L10.5 -19 Q18 -14 15.5 4 Q14 11 9 12.5 L6 9 L3.5 13.5 L0 10 L-3.5 13.5 L-6 9 L-9 12.5 Q-14 11 -14.5 4Z" ${S}/>`;
  switch(st){
    case 1: return `<path d="M-14 5 Q-16.5 -16 0 -19 Q16 -17 14.5 5 Q9 9.5 4 8 L1 11 L-3 8 Q-9 10 -14 5Z" ${S}/><path d="M-6 -18 L-18 -22 L-12 -14Z" ${S}/>`+hl;
    case 2: return `<g ${S}>${[[-10,-12],[-4,-16],[3,-16],[9,-12],[-12,-4],[12,-4],[-8,3],[0,-6],[8,3],[0,5]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.4"/>`).join('')}</g>`;
    case 3: return `<path d="M-14 -2 Q-18 -19 0 -19.5 Q18 -19 14 -2 L16.5 21 Q8 25 0 24 Q-8 25 -16.5 21Z" ${S}/>`+hl;
    case 5: return cap+`<path d="M-3 4 Q-5 14 -2 24 Q0 28 2 24 Q5 14 3 4Z" ${S}/><circle cx="0" cy="4" r="2.6" fill="#E53935" stroke="#000"/>`+hl;
    case 6: return cap+`<circle cx="-13" cy="-15" r="5.4" ${S}/><circle cx="13" cy="-15" r="5.4" ${S}/>`+hl;
    case 7: return `<path d="M-4 -15 L-5 -31 L-1 -23 L1 -34 L3 -23 L6 -30 L5 -15 L4 10 L-4 10Z" ${S}/>`;
    case 8: return `<path d="M-12.4 6 Q-13.6 -17.6 0 -18 Q13.6 -17.6 12.4 6 Q7 10 0 10.5 Q-7 10 -12.4 6Z" ${S} fill-opacity=".8"/>`;
    case 9: return `<g ${S}>${Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return `<circle cx="${(Math.cos(a)*14).toFixed(1)}" cy="${(-5+Math.sin(a)*14).toFixed(1)}" r="6.6"/>`}).join('')}<circle cx="0" cy="-5" r="12"/></g>`;
    case 10: return cap+`<path d="M-7 -17 Q-3 -27.5 8 -26.5 Q17.5 -25.5 17.5 -19 Q12 -21 8 -15Z" ${S}/>`+hl;
    case 11: return cap+`<g stroke="#000" stroke-width="5.4" stroke-linecap="round">${[-11,-6,0,6,11].map(x=>`<line x1="${x}" y1="0" x2="${x*1.1}" y2="20"/>`).join('')}</g><g stroke="${c}" stroke-width="3.4" stroke-linecap="round">${[-11,-6,0,6,11].map(x=>`<line x1="${x}" y1="0" x2="${x*1.1}" y2="20"/>`).join('')}</g>`;
    case 12: return `<path d="M-14.2 6 Q-16 -19 0 -19 Q16 -19 14.2 6 Q7 9 0 9 Q-7 9 -14.2 6Z" ${S}/>`+hl;
    case 13: return cap+`<circle cx="0" cy="-20" r="6.6" ${S}/>`+hl;
    case 14: return `<path d="M-14 -2 Q-18 -19 0 -19.5 Q18 -19 14 -2 L15.5 12 Q8 15 0 14.5 Q-8 15 -15.5 12Z" ${S}/>`+hl;
    case 16: return `<path d="M-15.5 9 Q-19 -18 0 -20 Q19 -18 15.5 9 Q8 13 0 12.5 Q-8 13 -15.5 9Z" ${S}/>`+hl;
    case 17: return cap+[-1,1].map(d=>`<path d="M${d*11} -14 Q${d*27} -15 ${d*25} 4 Q${d*24} 15 ${d*19} 25 Q${d*22} 12 ${d*16} -1Z" ${S}/><circle cx="${d*13.5}" cy="-13.5" r="2.6" fill="#E53935" stroke="#000"/>`).join('')+hl;
    case 19: return cap+`<path d="M-4 -16 Q-6 0 -3 22 Q0 27 3 22 Q6 0 4 -16Z" ${S}/><circle cx="0" cy="-16" r="2.8" fill="#E53935" stroke="#000"/>`+hl;
    case 20: return spiky.replace(/Q-14 11 -14.5 4Z/,'Q-16 9 -14.5 4Z')+hl;
    case 21: return `<path d="M-14 -2 Q-18 -19 0 -19.5 Q18 -19 14 -2 L17.5 26 Q9 29 0 27 Q-9 29 -17.5 26Z" ${S}/><path d="M0 -19.5 V-8" stroke="#000" stroke-opacity=".3"/>`+hl;
    case 22: return `<path d="M-12.4 6 Q-13.6 -17.6 0 -18 Q13.6 -17.6 12.4 6 Q7 10 0 10.5 Q-7 10 -12.4 6Z" ${S} fill-opacity=".7"/><path d="M-12 -9 Q-14 -20 1 -21 Q15 -21 14 -9Z" ${S}/>`;
    case 15: return cap+`<g ${S}>${[-1,1].map(d=>[0,1,2,3,4].map(k=>`<ellipse cx="${d*(7-k*.6)}" cy="${12+k*4.4}" rx="3" ry="2.8"/>`).join('')).join('')}</g>`+hl;
    default: return spiky+hl;
  }
}
function shSideHair(P){const c=P.hair,st=P.style,S=`fill="${c}" stroke="#000" stroke-width="1.4" stroke-linejoin="round"`;
  if(st===8)return `<path d="M-10.5 -2 Q-11 -17 1 -17.5 Q11 -16.5 11.5 -8 Q2 -11 -10.5 -2Z" ${S} fill-opacity=".85"/>`;
  if(st===2||st===9){const R0=st===9?7:5;return `<g ${S}>${[[-9,-4],[-6,-12],[1,-15],[7,-13],[-11,4],[-3,-7]].map(([x,y])=>`<circle cx="${x*(st===9?1.25:1)}" cy="${y*(st===9?1.2:1)}" r="${R0}"/>`).join('')}</g>`}
  if([1,3,5,6,12,13,14,15,16,17,18,19,21,22].includes(st))return `<path d="M-12.5 6 Q-15.5 -16 1 -18 Q12 -17 12.6 -6 L3 -8 Q-5 -7 -8.6 5Z" ${S}/>${st===13?`<circle cx="-3" cy="-22" r="6" ${S}/>`:''}${st===16?`<path d="M-13 4 Q-15 12 -6 13 L-4 2Z" ${S}/>`:''}${st===19?`<path d="M-6 -17 Q-22 -16 -22 2 Q-21 10 -17 16 Q-18 4 -10 -6Z" ${S}/>`:''}${st===17?`<path d="M-8 -14 Q-20 -10 -19 6 Q-18 14 -14 20 Q-15 8 -9 -3Z" ${S}/>`:''}`;
  if(st===10)return `<path d="M-12.5 5 Q-15 -14 -2 -17 Q4 -27 14 -25.5 Q20.5 -23.5 18.5 -18 Q14 -20.5 12.6 -10 L4 -9 Q-5 -7 -9 4Z" ${S}/>`;
  if(st===7)return `<path d="M-6 -15 L-8 -30 L-2 -22 L1 -33 L4 -22 L9 -28 L7 -14 Q0 -17 -6 -15Z" ${S}/>`;
  return `<path d="M-12.5 5 Q-16 -12 -4.5 -18.5 L-3 -27 L3.5 -19.5 L10 -23 Q13.5 -17 11.5 -9.5 L6 -11.5 L2.5 -6.5 L-1.5 -9.5 L-3.5 -2 L-7.5 -5 L-9 3.5Z" ${S}/><path d="M-11.5 -6 L-22 -11 L-13 -13Z M-11 1.5 L-21 3.5 L-12.4 -2Z M-9 -14 L-17 -21 L-7 -18Z" fill="${c}" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/>`}
function shHeadSide(P,o,Hc,tilt,e){const [hb]=shHair(P.style,P.hair);return `<g transform="translate(${shP(Hc)}) rotate(${tilt})">${o.gk?shHelmet():`${hb}<path d="M-10 -4 Q-10 -17 1 -17 Q11 -16 12 -6 L14.2 .5 L12 2 Q12.4 8 9.4 12 Q5 17.5 -1 16 Q-7 12 -9 4Z" fill="${P.skin}" stroke="#000" stroke-width="1.4"/>
  <path d="M-5 0 Q-7 2 -5 5 Q-3 6 -2.4 3" stroke="#000" stroke-width="1.1" fill="${P.skin}"/><path d="M4 -1 Q7 -4.6 10 -2.6 Q8 1.8 4 -1Z" fill="#fff" stroke="#000" stroke-width=".6"/><ellipse cx="7.6" cy="-1.3" rx="1.4" ry="2.4" fill="${P.eye}"/><ellipse cx="8" cy="-1.2" rx=".7" ry="1.3" fill="#000"/><circle cx="8.5" cy="-2.4" r=".6" fill="#fff"/>
  <path d="M3.6 -1 Q7 -5.6 10.6 -3" stroke="#000" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M2.6 -6.4 L11 -5.2" stroke="#000" stroke-width="2.3" stroke-linecap="round"/>
  <path d="${e==='shout'?'M7 9.6 Q10 14 12 9.6Z':'M8 11 L11.6 10.6'}" stroke="#000" stroke-width="1.1" fill="${e==='shout'?'#6d1515':'none'}"/>
  ${P.acc==='glasses'?'<rect x="3" y="-4.6" width="9" height="6.4" rx="2.2" fill="#bfe3ff" fill-opacity=".3" stroke="#000"/>':''}
  ${shSideHair(P)}
  <path d="M-6 -14.5 Q1 -18.5 8 -15" stroke="#fff" stroke-opacity=".7" stroke-width="1.9" fill="none" stroke-linecap="round"/>${P.acc==='band'||P.acc==='bandwrist'?`<path d="M-11 -9.6 Q0 -14 12.6 -9.6 L12.6 -6.2 Q0 -10.6 -11 -6.2Z" fill="${P.accC}" stroke="#000" stroke-width="1.1"/>`:''}`}</g>`}
/* vue de face / de dos en mouvement */
function shRunFB(o,P,view,ph,a,m,d){
  const t=ph*Math.PI*2,bob=3*a*Math.abs(Math.sin(t)),Px=50,Py=108+bob*-1+a*4;
  const bw=SHB.w,IL=[Px-8*bw,Py],IR=[Px+8*bw,Py], legF=(hip,pp)=>{const lift=Math.max(0,Math.sin(pp))*a,kn=[hip[0]+(hip[0]<Px?-1:1)*(2+3*lift),hip[1]+36-12*lift],an=[hip[0]+(hip[0]<Px?1:-1)*3*lift,Math.min(181,hip[1]+72-24*lift-(1-a)*0)];return [kn,an]};
  const [KL,AL]=legF(IL,t),[KR,AR]=legF(IR,t+Math.PI);
  const lean=view==='front'?a*5:-a*3, SL=[Px-16*bw,Py-50+lean],SR=[Px+16*bw,Py-50+lean],N=[Px,Py-56+lean],Hc=[Px,Py-77+lean*1.2];
  let T,B;
  if(m==='w'){T=[Px+16,Py-56];B=[Px+44,Py-104]}
  else if(m==='k'){T=[Px+6,Py-26];B=[Px+34,186]}
  else{T=[Px+2+Math.sin(t)*1.5*a,Py-30];B=view==='back'?[Px+12+d*5,180]:[Px+14+d*6,190]}
  const Bh=shL(T,B,.36),EL=[(SL[0]+T[0])/2-9,(SL[1]+T[1])/2+3],ER=[(SR[0]+Bh[0])/2+9,(SR[1]+Bh[1])/2];
  const legs=[[IL,KL,AL],[IR,KR,AR]].map(([i,k,an])=>shLeg(P,o,i,k,an,false)).join('');
  const torso=shTorso(P,o,SL,SR,IL,IR,view), neck=shLimb(N,[N[0],N[1]-12],8,P.skin), stick=shStick2(P,o,T,B);
  if(view==='back') return `${stick}${legs}${shArm(P,o,SL,[SL[0]+2,SL[1]+20],[Px-4,Py-24])}${shArm(P,o,SR,[SR[0]-2,SR[1]+20],[Px+4,Py-22])}${torso}${shNum(o,SL,SR,IL,IR,'back')}${neck}${shHeadBack(P,o,Hc,0)}`;
  return `${legs}${torso}${shNum(o,SL,SR,IL,IR,'front')}${neck}${shArm(P,o,SL,EL,T)}${shArm(P,o,SR,ER,Bh)}${stick}${shHeadFront(P,o,Hc,0,m==='k'||m==='w'?'shout':'det')}`;
}
/* vue de profil en mouvement (tournée vers la droite) */
function shRunSide(o,P,ph,a,m,d){
  const t=ph*Math.PI*2,bob=4*a*Math.abs(Math.sin(t)),Pv=[44,108-bob+a*5],lean=4+14*a+(m==='k'?10:0),up=shRot([0,-1],lean);
  const N=shAdd(Pv,shMul(up,50)),Hc=shAdd(shAdd(N,shMul(up,21)),[2,0]),S=shAdd(Pv,shMul(up,44)),S2=shAdd(S,[-4,1]);
  const leg=pp=>{const sw=Math.sin(pp),th=(30*a*sw+(a?4:0))*Math.PI/180,kf=(6+52*a*Math.max(0,Math.cos(pp)))*Math.PI/180,kn=shAdd(Pv,[34*Math.sin(th),34*Math.cos(th)]);let an=shAdd(kn,[36*Math.sin(th-kf),36*Math.cos(th-kf)]);if(an[1]>182)an=[an[0],182];return [kn,an]};
  const [K1,A1]=leg(t),[K2,A2]=leg(t+Math.PI);
  let T,B;
  if(m==='w'){T=shAdd(S,[-2,-4]);B=shAdd(T,[-30,-40])}
  else if(m==='k'){T=shAdd(S,[16,20]);B=[Pv[0]+58,184]}
  else{T=shAdd(S,[13+Math.sin(t)*1.2*a,12]);B=[Pv[0]+38+d*4+a*6,187]}
  const Bh=shL(T,B,.38),E1=[(S[0]+Bh[0])/2-3,(S[1]+Bh[1])/2+6],E2=[(S2[0]+T[0])/2-5,(S2[1]+T[1])/2+5];
  const tw=9*SHB.w,torso=`<path d="M${shP(shAdd(S,[-tw,-2]))} Q${shP(shAdd(S,[0,-5]))} ${shP(shAdd(S,[tw,0]))} L${Pv[0]+tw} ${Pv[1]-2} L${Pv[0]-tw} ${Pv[1]-2}Z" fill="${P.jersey}" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M${shP(shAdd(S,[-9,-2]))} L${shP(shAdd(S,[-2,-3]))} L${Pv[0]-2} ${Pv[1]-2} L${Pv[0]-9} ${Pv[1]-2}Z" fill="#000" opacity=".16"/>
    <path d="M${Pv[0]-10} ${Pv[1]-6} L${Pv[0]+10} ${Pv[1]-6} L${Pv[0]+12} ${Pv[1]+12} L${Pv[0]-11} ${Pv[1]+12}Z" fill="#1b2a44" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>`;
  return `<g opacity=".86">${shArm(P,o,S2,E2,T)}${shLeg(P,o,Pv,K2,A2,true)}</g>${torso}${shLimb(N,shAdd(N,shMul(up,12)),8,P.skin)}${shLeg(P,o,Pv,K1,A1,true)}${shStick2(P,o,T,B)}${shArm(P,o,S,E1,Bh)}${shHeadSide(P,o,Hc,lean*.6,m==='k'||m==='w'?'shout':'det')}`;
}
function shRunSVG(o){const P=lookParts(o);SHB.w=shBW(P);const po=o.pose,v=o.view||'front',ph=(po.ph||0)/SHR.PH,a=po.a||0,m=po.m||'c',d=po.d||0;
  const inner=v==='side'?shRunSide(o,P,ph,a,m,d):shRunFB(o,P,v,ph,a,m,d);
  const hs=shHS(P);SHB.w=1;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-33 -24 166 216"><ellipse cx="50" cy="187" rx="${30*shBW(P)}" ry="5" fill="rgba(0,0,0,.28)"/><g transform="translate(50 187) scale(${hs}) translate(-50 -187)"><g${o.flip?' transform="translate(100 0) scale(-1 1)"':''}>${inner}</g></g></svg>`}
/* préchauffage des images pour éviter les à-coups */
const SHQ=[];let shqOn=false;
function shPrewarm(o){if(!STYL())return;for(const v of ['side','front','back'])for(const f of v==='side'?[false,true]:[false]){SHQ.push({...o,view:v,flip:f,pose:{ph:0,a:0,m:'c',d:0}});for(let i=0;i<SHR.PH;i++)SHQ.push({...o,view:v,flip:f,pose:{ph:i,a:1,m:'c',d:0}})}
  if(!shqOn){shqOn=true;const step=()=>{for(let k=0;k<3&&SHQ.length;k++)spr(SHQ.shift());if(SHQ.length)(window.requestIdleCallback||setTimeout)(step);else shqOn=false};step()}}

const SPR={};
/* sprites : clé rapide (sans JSON), image SVG pré-rendue une fois dans un canvas (beaucoup moins cher à redimensionner à chaque image), cache limité */
let SPRN=0;const SPRMAX=900;
function sprKey(o){const p=o.pose||{},L=o.look;return STYLE+'|'+o.color+'|'+o.num+'|'+(o.gk?1:0)+'|'+o.seed+'|'+(o.flip?1:0)+'|'+(o.view||'f')+'|'+(o.nm||'')+'|'+p.ph+','+p.a+','+p.m+','+p.d+','+p.l+','+p.s+','+p.e+'|'+(L?lookSig(L):'')+'|'+(o.uq||'')}
function lookSig(L){let r='';for(const k in L)if(k!=='voice')r+=k+':'+L[k]+';';return r}
function spr(o){const k=sprKey(o);let im=SPR[k];if(!im){if(++SPRN>SPRMAX){for(const kk in SPR)delete SPR[kk];SPRN=1}im=new Image();im.onload=()=>{try{const cv=document.createElement('canvas');cv.width=180;cv.height=234;cv.getContext('2d').drawImage(im,0,0,180,234);im._c=cv}catch(e){}};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(figSVG(o));SPR[k]=im}return im}
function drawFig(c,o,x,y,w,ring){
  const h=w*1.3;
  if(ring){c.beginPath();c.ellipse(x,y-2,w*.55,w*.17,0,0,7);c.lineWidth=3;c.strokeStyle=ring;c.stroke()}
  const im=spr(o); if(im.complete&&im.naturalWidth) c.drawImage(im._c||im,x-w/2,y-h*.95,w,h);
  else{c.beginPath();c.arc(x,y-h/2,w/3,0,7);c.fillStyle=o.gk?'#2B3A4F':o.color;c.fill()}
}
function drawLabel(c,txt,x,y,gold){c.font='700 13px "Baloo 2",sans-serif';const w=c.measureText(txt).width+10;c.fillStyle=gold?'#FFC928':'rgba(8,30,60,.72)';c.fillRect(x-w/2,y+2,w,17);c.fillStyle=gold?'#2B2100':'#fff';c.textAlign='center';c.fillText(txt,x,y+15)}
const figOf=(p,flip)=>({color:S.goldKit?'#D4AF37':S.retroKit?'#8D6E63':S.teams[0].color,num:p.num,gk:p.pos==='G'&&S.lineup[0]===p.id,seed:p.id+p.name,flip:!!flip,look:p.look,nm:first(p).toUpperCase(),uq:S.heroMode&&p.id===S.hero?uniqSig():''});
const figTok=o=>`<span class="fig"><span class="ring"></span>${figSVG(o)}</span>`;

