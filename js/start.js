// Start der App (muss als letztes geladen werden)
/* ---------- Start ---------- */
function applyWorld(w){
  world=POKE.length&&w==='poke'?'poke':'dino';ITEMS=world==='poke'?POKE:DINOS;T=TEXTS[world];
  try{localStorage.setItem('dino-world',world)}catch(e){}
  document.body.classList.toggle('w-poke',world==='poke');
  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=world==='poke'?'#1d3a8a':'#1f4d2b';
  loadProgress();quiz=null;mem=null;pz=null;duel=null;
  $('#title').textContent=T.title;
  $('#startHead').innerHTML=spBtn(T.heroSay)+`<p>${T.heroP}</p>`;
  $('#lic').textContent=T.lic;
  $('#lexIco').innerHTML=T.ico;
  document.querySelector('nav [data-v="lex"]').dataset.name=T.lexH;
  $('#lexHead').innerHTML=spBtn(T.lexSay)+`<h2>${T.lexH}</h2>`;
  $('#quizHead').innerHTML=spBtn(T.quizSay)+`<h2>${T.quizH}</h2>`;
  updTiles();
  memHead();
  $('#quizBox').innerHTML='';$('#duelBox').innerHTML='';
  $('#duelHead').innerHTML=spBtn(T.duelSay)+`<h2>${T.duelH}</h2>`;
  document.querySelector('nav [data-v="duel"]').dataset.name=T.duelH;
  const h=byId[T.hero],hi=$('#heroImg');
  hi.classList.remove('on');hi.removeAttribute('src');hi.dataset.img=h.id;hi.alt=h.name;$('#heroPic').style.setProperty('--c',h.c);
  document.querySelectorAll('#worlds [data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===world));
  hydrate($('header'));
  renderLex();updateStore();
}
if(POKE.length){
  $('#worlds').hidden=false;$('#pokeWi').innerHTML=POKEBALL;
  $('#worlds').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b&&b.dataset.w!==world)applyWorld(b.dataset.w)});
}
fillSp(document);
let startWorld='dino';try{startWorld=localStorage.getItem('dino-world')||'dino'}catch(e){}
applyWorld(startWorld);
// Alle Dino-Bilder im Hintergrund speichern (für Bilderfragen und offline); Pokémon nur die aus dem Album
setTimeout(async()=>{if(!navigator.onLine)return;
  let todo=[...DINOS,...readLS(KEYS.poke[0]).map(id=>byId[id]).filter(Boolean)].filter(d=>!urls[d.id]),k=0;
  await Promise.all([0,1].map(async()=>{while(k<todo.length&&navigator.onLine){await imgFor(todo[k++].id).catch(()=>{})}}));
},4000);
dbGet('__progress').then(o=>{if(o&&mergeProgress(o)>0)refreshProgressViews();backupProgress()}).catch(()=>{});
try{speechSynthesis.getVoices()}catch(e){}
