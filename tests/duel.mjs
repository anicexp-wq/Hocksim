// Moteur du match à 2 : des matchs entiers sans écran (node tests/duel.mjs)
import fs from 'fs';
const M=new Function(fs.readFileSync(new URL('../src/js/62-duel-moteur.js',import.meta.url),'utf8')+';return {vsSim,VSF}')();let bad=0;const ok=(c,t)=>{console.log((c?'✔ ':'✘ ')+t);if(!c)bad++};
const T=(n,k)=>({name:'T'+k,color:'#f00',P:M.VSF[n].map((f,i)=>({name:'p'+i,num:i+1,att:60,def:60,vit:60,tech:60,hero:i===n-1}))});
const run=(o,N)=>{const r={g:0,w:0,l:0,st:0,out:0};for(let i=0;i<N;i++){const G=M.vsSim({T:[T(o.n||6,0),T(o.n||6,1)],seed:i*97+3,half:90,...o});if(!G.done)r.st++;if(G.T.some(t=>t.P.some(p=>!(p.x>=0&&p.x<=55&&p.y>=0&&p.y<=45.7))))r.out++;r.g+=G.score[0]+G.score[1];r.w+=G.score[0]>G.score[1];r.l+=G.score[0]<G.score[1]}return r};
const a=run({},80);ok(!a.st&&!a.out,'80 matchs 6 contre 6 jusqu’au bout, personne ne sort du terrain');ok(a.g/80>1.5&&a.g/80<9,`${(a.g/80).toFixed(1)} buts par match`);ok(Math.abs(a.w-a.l)<28,`aucun côté avantagé (${a.w} contre ${a.l})`);
const b=run({n:8},30);ok(!b.st&&!b.out,'30 matchs 8 contre 8 jusqu’au bout');const c=run({help:[0,2]},60);ok(c.l>c.w,`le coup de pouce aide vraiment (${c.l} victoires contre ${c.w})`);const d=run({coop:true,lv:2},20);ok(!d.st,'20 matchs « ensemble » jusqu’au bout');
console.log(bad?bad+' échec(s)':'Moteur du match à 2 : tout passe');process.exit(bad?1:0);
