// Construit le jeu à partir de src/ :
//   dist/hockey-manager.html  → version « artefact » (un seul fichier, sans PWA)
//   index.html (racine)       → version appli (PWA : installation + hors ligne), servie par GitHub Pages
// Usage : node build.mjs
import fs from 'fs';
const S='src/';
const tpl=fs.readFileSync(S+'index.template.html','utf8');
const css=fs.readdirSync(S+'css').filter(f=>f.endsWith('.css')).sort().map(f=>fs.readFileSync(S+'css/'+f,'utf8')).join('');
const js=fs.readdirSync(S+'js').filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(S+'js/'+f,'utf8')).join('');
const three=fs.readFileSync(S+'vendor/three.min.js','utf8');
if(three.includes('</script'))throw new Error('three.min.js contient </script');
const ver=(js.match(/const APP_V='(v\d+)'/)||[])[1];if(!ver)throw new Error('APP_V introuvable');
const fill=(pwa)=>tpl.replace('/*@CSS*/',()=>css).replace('/*@THREE*/',()=>three)
  .replace('/*@JS*/',()=>pwa?js.replace(/\n\/\* =+ v97 : caméra/,m=>'\n'+fs.readFileSync(S+'pwa/register.js','utf8')+m):js)
  .replace('<!--@PWA_HEAD-->',()=>pwa?fs.readFileSync(S+'pwa/head.html','utf8'):'')
  .replace('<!--@PWA_NAV-->',()=>pwa?fs.readFileSync(S+'pwa/nav.html','utf8'):'');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/hockey-manager.html',fill(false));
fs.writeFileSync('index.html',fill(true));
const sw=fs.readFileSync('sw.js','utf8').replace(/hmj-v\d+/,'hmj-'+ver);fs.writeFileSync('sw.js',sw);
console.log(`✔ ${ver} construit : index.html (${(fs.statSync('index.html').size/1e6).toFixed(2)} Mo) + dist/hockey-manager.html`);
