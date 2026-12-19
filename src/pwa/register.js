/* ---------- PWA : hors ligne + installation ---------- */
if('serviceWorker' in navigator){const hadCtl=!!navigator.serviceWorker.controller;window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').then(r=>{try{r.update()}catch(e){}}).catch(()=>{}));navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtl&&!window.__swr&&!ui.match){window.__swr=1;location.reload()}})}
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;$('#installBtn').hidden=false});
$('#installBtn').addEventListener('click',async()=>{if(!installEvt)return;installEvt.prompt();await installEvt.userChoice;installEvt=null;$('#installBtn').hidden=true});
window.addEventListener('appinstalled',()=>{$('#installBtn').hidden=true});