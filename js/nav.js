// Menü und Wechsel der Ansichten
/* ---------- Tabs ---------- */
function show(v,say){
  // Tab-Namen vorlesen; beim Quiz-Start liest renderQ gleich die erste Frage vor
  if(say&&v!=='puzzle'&&!(v==='quiz'&&!quiz))speak(document.querySelector(`nav [data-v="${v}"]`).dataset.name);
  document.querySelectorAll('.eggsheet').forEach(o=>o.remove());
  const tab=v==='puzzle'?'album':v; // Puzzle gehört zum Album
  document.querySelectorAll('nav [data-v]').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===tab));
  document.querySelectorAll('section.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
  $('#v-start').hidden=v!=='start'; // Startseite ist ein eigener Menüpunkt
  scrollTo(0,0);
  if(v==='album')renderAlbum();
  if(v==='lex')markLex();
  if(v==='start')updTiles();
  if(v==='quiz'&&!quiz)startQuiz();
  if(v==='memory'&&(!mem||mem.won||mem.key!==memKey()))renderMemory();
  if(v==='duel'&&(!duel||duel.over))renderDuel();
}
function navGo(v){
  // Nochmal auf Quiz drücken = nächste Frage (bzw. neues Quiz am Ende)
  if(v==='quiz'&&quiz&&$('#v-quiz').classList.contains('on')){
    if(quiz.i>=quiz.qs.length-1&&quiz.answered||quiz.i>=quiz.qs.length)startQuiz();
    else if(quiz.answered){quiz.i++;quiz.answered=false;renderQ()}
    else{const q=quiz.qs[quiz.i];q.t==='cry'?quizCry(q):speak(qSpeech(q),$('#quizBox .sp.lg'))} // offene Frage nochmal
    scrollTo(0,0);return;
  }
  show(v,true);
}
// Schon beim Berühren umschalten (pointerdown), nicht erst beim Loslassen
let navDown=0;
document.querySelectorAll('nav [data-v]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{if(e.button>0)return;navDown=Date.now();navGo(b.dataset.v)});
  b.addEventListener('click',()=>{if(Date.now()-navDown<1000)return;navGo(b.dataset.v)}); // Tastatur
});

document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.go,true)));
function updTiles(){$('#tileAlbum').textContent=`${album.length} / ${ITEMS.length}`;$('#tileLexIco').innerHTML=T.ico;
  // Was ist als Nächstes dran? Noch keine Sticker → Quiz, noch nichts gepuzzelt → Album, sonst Memory
  const next=!album.length?'quiz':gold.length<2?'album':null;
  const dw=duelWins(world);$('#tileDuel').textContent=dw?`🏆 ${dw}`:'';
  document.querySelectorAll('.tile[data-go]').forEach(t=>t.classList.toggle('hint',t.dataset.go===next));
}
