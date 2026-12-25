// Updates und Service Worker
/* ---------- Updates ---------- */
let updateReady=false,lastCheck=0;
const quizRunning=()=>quiz&&quiz.i<quiz.qs.length&&$('#v-quiz').classList.contains('on')
  ||duel&&!duel.over&&$('#v-duel').classList.contains('on')
  ||mem&&!mem.won&&(mem.found>0||mem.open.length>0)&&$('#v-memory').classList.contains('on')
  ||pz&&!pz.won&&$('#v-puzzle').classList.contains('on');
function applyUpdate(){
  // Nicht mitten im Quiz neu laden: dann erst am Ende des Quiz
  if(quizRunning()&&!document.hidden){updateReady=true;return}
  location.reload();
}
async function checkUpdate(){
  if(!navigator.onLine||Date.now()-lastCheck<60000)return;lastCheck=Date.now();
  try{
    const t=await (await fetch('index.html?v='+Date.now(),{cache:'no-store'})).text();
    const m=t.match(/APP_VERSION='([^']+)'/);
    if(m&&m[1]!==APP_VERSION){
      try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(reg)await reg.update()}catch(e){}
      applyUpdate();
    }
  }catch(e){}
}
if(location.protocol.startsWith('http')){
  setTimeout(checkUpdate,3000);
  setInterval(checkUpdate,15*60*1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
  window.addEventListener('online',checkUpdate);
}
if('serviceWorker' in navigator&&location.protocol==='https:'){
  window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}));
}
