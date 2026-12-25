// Memory, allein oder zu zweit
/* ---------- Memory ---------- */
let mem=null;
const MEM_MAX=12; // höchstens 12 Paare = 4 x 6 Karten
const memKey=()=>album.filter(id=>gold.includes(id)).sort().join();
function renderMemory(){
  const box=$('#memBox');const have=album.filter(id=>byId[id]&&gold.includes(id)); // nur gepuzzelte Dinos
  if(have.length<2){
    const t=T.memNone;
    box.innerHTML=`<div class="gamemsg"><div class="endico">🃏</div><div class="withsp" style="justify-content:center">${spBtn(t)}<b>${T.memNoneB}</b></div>
      <div class="qfoot" style="justify-content:center"><button class="btn" id="memQuiz"><span class="ico">⭐</span>Album</button></div></div>`;
    $('#memQuiz').addEventListener('click',()=>show('album',true));
    mem=null;memHead();return;
  }
  // Alle freigeschalteten (gepuzzelten) Dinos spielen mit, höchstens 12 Paare
  const ids=shuffle(have).slice(0,MEM_MAX);const pairs=ids.length;
  mem={cards:shuffle([...ids,...ids]),open:[],found:0,lock:false,won:false,key:memKey(),turn:0,pts:[0,0]};
  const cols=pairs<=2?2:pairs===3?3:4,rows=Math.ceil(pairs*2/cols);
  box.innerHTML=`<div class="memgrid" style="--cols:${cols};--rows:${rows}">${mem.cards.map((id,i)=>`<button class="mcard" data-mc="${i}" aria-label="Karte ${i+1}"><div class="in"><div class="bk">${T.back}</div><div class="fr">${picHTML(byId[id])}</div></div></button>`).join('')}</div><div id="memMsg"></div>`;
  hydrate(box);memHead();
}
// Kopfzeile: allein steht die Überschrift da, zu zweit die Punkte beider Spieler
const PLAYERS=[['🦊','Der Fuchs'],['🐼','Der Panda']];
let memDuo=false;
function memHead(){
  const pts=mem?mem.pts:[0,0],turn=mem?mem.turn:0;
  $('#memHead').innerHTML=spBtn(T.memSay)+`<div class="memtop">${memDuo?PLAYERS.map(([i,n],k)=>`<span class="pl ${k===turn?'turn':''}" aria-label="${n}: ${pts[k]}">${i} ${pts[k]}</span>`).join(''):`<h2>${T.memH}</h2>`}<button id="memMode" aria-pressed="${memDuo}" aria-label="Zu zweit spielen">👥</button></div>`;
}
$('#memHead').addEventListener('click',e=>{
  if(!e.target.closest('#memMode'))return;
  memDuo=!memDuo;renderMemory();
  speak(memDuo?'Zu zweit! Der Fuchs fängt an. Wer ein Paar findet, darf nochmal.':'Allein spielen.');
});
$('#memBox').addEventListener('click',e=>{
  if(e.target.closest('#memAgain')){renderMemory();speak('Neues Spiel!');return}
  const c=e.target.closest('[data-mc]');if(!c||!mem||mem.lock||c.classList.contains('up'))return;
  c.classList.add('up');mem.open.push(c);tick(700);
  if(mem.open.length<2)return;
  const [a,b]=mem.open;const ia=mem.cards[+a.dataset.mc],ib=mem.cards[+b.dataset.mc];
  if(ia===ib){
    mem.open=[];mem.found++;mem.pts[mem.turn]++;memHead();a.classList.add('found');b.classList.add('found');tone(true);
    if(mem.found===mem.cards.length/2){
      mem.won=true;
      const [p0,p1]=mem.pts,win=p0===p1?-1:p0>p1?0:1;
      const t=!memDuo?'Super! Du hast alle Paare gefunden!':win<0?`Unentschieden! Beide haben ${p0} Paare.`:`${PLAYERS[win][1]} gewinnt mit ${mem.pts[win]} Paaren!`;
      const head=!memDuo?'Alle Paare gefunden!':win<0?'🤝 Unentschieden!':`${PLAYERS[win][0]} gewinnt!`;
      $('#memMsg').innerHTML=`<div class="gamemsg"><div class="endico">🏆</div><div class="withsp" style="justify-content:center">${spBtn(t)}<b>${head}</b></div><div class="qfoot" style="justify-content:center"><button class="btn" id="memAgain"><span class="ico">🔄</span>Nochmal</button></div></div>`;
      speak(t,$('#memMsg .sp'));confetti();
    }else speak(byId[ia].name);
  }else{
    const m=mem;m.lock=true;
    setTimeout(()=>{a.classList.remove('up');b.classList.remove('up');m.open=[];m.lock=false;
      if(memDuo&&mem===m){m.turn=1-m.turn;memHead();if($('#v-memory').classList.contains('on'))speak(PLAYERS[m.turn][1]+' ist dran!')}},1100);
  }
});
