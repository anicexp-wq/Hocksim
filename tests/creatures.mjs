// Crosses & Créatures : règles sans écran. Usage : node tests/creatures.mjs
// 1) chaque défi du coach a une solution, 2) les matchs vont au bout, 3) aucun peuple n'écrase les autres, 4) les niveaux de l'ordinateur sont vraiment différents
import fs from 'fs';
const R=f=>fs.readFileSync(new URL('../src/js/'+f,import.meta.url),'utf8');
const M=new Function('window','document','const S={},navigator={},FEAT=[],BADGES=[];'+R('54-creatures-moteur.js')+R('55-creatures-ecran.js')+R('59-creatures-equipe.js')+';return {CCDZ,ccBoost,ccTeam,CCEVO,CCLINE,ccMk,CCR,ccDzG,ccOpts,ccReach,ccAct,ccSim}')({}, {});
let fails=0;const ok=(c,m)=>{console.log((c?'✔ ':'✘ ')+m);if(!c)fails++};
const cp=o=>({a:o.a,id:o.id,...(o.cell!=null?{cell:o.cell}:{}),...(o.to!=null?{to:o.to}:{})});
M.CCDZ.forEach((d,i)=>{let sol=null,t=0;for(;t<40000&&!sol;t++){const G=M.ccDzG(i),acts=[];for(let n=0;n<10&&!G.over;n++){const A=[];G.P.forEach(p=>{if(p.s!==0||p.did||p.gk)return;const c=[...M.ccReach(G,p)].filter(([k,x])=>x.p>=.66);if(c.length)A.push({a:'move',id:p.id,cell:c[Math.random()*c.length|0][0]});M.ccOpts(G,p).forEach(o=>{if(o.need<=3)A.push(o,o,o)})});if(G.pow[0])A.push({a:'power'});if(!A.length)break;const x=A.find(o=>o.a==='shoot')||A[Math.random()*A.length|0];acts.push(cp(x));for(const e of M.ccAct(G,x));}if(G.goal)sol=acts}
  ok(!!sol,`défi ${i+1} « ${d.n} » : solution trouvée`+(sol?` en ${sol.length} actions (essai ${t})`:''))});
const ks=Object.keys(M.CCR),w={},n={};let stuck=0,buts=0,tot=0;ks.forEach(k=>w[k]=n[k]=0);
for(const a of ks)for(const b of ks)if(a!==b)for(let i=0;i<3;i++){const G=M.ccSim('u10',{race:a,name:a},{race:b,name:b},i*7919+ks.indexOf(a)*131+ks.indexOf(b)*17+3);if(!G.done)stuck++;const [x,y]=G.score;tot++;buts+=x+y;n[a]++;n[b]++;w[a]+=x>y?1:x===y?.5:0;w[b]+=y>x?1:x===y?.5:0}
ok(stuck===0,`${tot} matchs simulés jusqu’au bout, ${(buts/tot).toFixed(1)} buts par match`);
const wr=ks.map(k=>[k,w[k]/n[k]]);ok(wr.every(([k,v])=>v>.28&&v<.75),'peuples équilibrés : '+wr.map(([k,v])=>k+' '+Math.round(v*100)+'%').join(', '));
{const w8={},n8={};let t=0,b=0,st=0;ks.forEach(k=>w8[k]=n8[k]=0);for(const a of ks)for(const c of ks)if(a!==c){const i=ks.indexOf(a)*10+ks.indexOf(c),G=M.ccSim('n8',{race:a,name:a},{race:c,name:c},i*977+5);t++;if(!G.done)st++;b+=G.score[0]+G.score[1]}ok(st===0&&b/t>2,`8 contre 8 : ${t} matchs jusqu’au bout, ${(b/t).toFixed(1)} buts par match`);
  let bad=[];for(const r in M.CCEVO)for(const k of ['a','b']){const z=e=>{const p=M.ccMk('hum',r,'x',1,[],e);return p.mv+p.fo-p.te-p.ti-p.sv+p.sk.length+(p.thr||0)+(p.heal2||0)};if(!(z({k,t:1})>z(null)&&z({k,t:2})>z({k,t:1})))bad.push(r+k)}ok(!bad.length,'chaque évolution rend plus fort '+bad)}
let v=0;for(let i=0;i<40;i++){const f=i&1,G=M.ccSim('u10',{race:'hum',name:'a'},{race:'hum',name:'b'},i*77+5,f?[0,2]:[2,0]);if(G.score[f]>G.score[1-f])v++}ok(v>=26,`l’ordinateur « Fort » bat « Facile » ${v}/40`);
process.exit(fails?1:0);
