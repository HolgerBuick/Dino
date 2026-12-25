// Karten-Duell
/* ---------- Duell: Karten-Vergleich gegen immer stärkere Gegner ---------- */
let duel=null;
const DUEL_ROUNDS=5;
// Symbol, Name im Werfall, Name im Wenfall
const RIVALS=[['🐣','Das Küken','das Küken'],['🦊','Der Fuchs','den Fuchs'],['🐯','Der Tiger','den Tiger'],['🐲','Der Drache','den Drachen'],['👑','Der König','den König']];
const DUEL_KEY={dino:'dino-duel',poke:'poke-duel'};
function duelWins(w){try{return Math.max(0,parseInt(localStorage.getItem(DUEL_KEY[w]),10)||0)}catch(e){return 0}}
function setDuelWins(w,n){try{localStorage.setItem(DUEL_KEY[w],String(n))}catch(e){}}
// Gewicht der Dinos steht als Text da („6 bis 10 Tonnen“): größte Zahl in Kilogramm
const kg=d=>Math.max(...(d.wt.match(/\d+(,\d+)?/g)||['0']).map(x=>parseFloat(x.replace(',','.'))))*(/Tonne/.test(d.wt)?1000:1);
const duelAtts=()=>world==='poke'
  ?[{k:'len',i:'📏',l:'Größe',v:d=>d.h,t:d=>fmt(d.h)+' m',win:'größer'},{k:'wt',i:'⚖️',l:'Gewicht',v:d=>d.w,t:d=>fmt(d.w)+' kg',win:'schwerer'}]
  :[{k:'len',i:'📏',l:'Länge',v:d=>d.len,t:d=>fmt(d.len)+' m',win:'länger'},{k:'wt',i:'⚖️',l:'Gewicht',v:kg,t:d=>kg(d)>=1000?fmt(kg(d)/1000)+' t':fmt(kg(d))+' kg',win:'schwerer'},{k:'age',i:'🕰️',l:'Alter',v:d=>d.from,t:d=>d.from+' Mio. J.',win:'älter'}];
// Stärke einer Karte: Anteil der Tiere, die sie schlägt (Mittel über alle Werte)
const strength=d=>duelAtts().reduce((s,a)=>s+ITEMS.filter(x=>a.v(x)<a.v(d)).length/ITEMS.length,0);
// Je höher die Stufe, desto öfter darf der Gegner neu ziehen und die bessere Karte nehmen
function rivalCard(mine,level){
  const pool=shuffle(ITEMS.filter(d=>d!==mine)).slice(0,1+Math.min(level,3));
  return pool.sort((a,b)=>strength(b)-strength(a))[0];
}
function renderDuel(){
  const box=$('#duelBox'),have=album.map(id=>byId[id]).filter(Boolean);
  if(have.length<3){
    box.innerHTML=`<div class="gamemsg"><div class="endico">⚔️</div><div class="withsp" style="justify-content:center">${spBtn(T.duelNone)}<b>${have.length} / 3 ⭐</b></div><div class="qfoot" style="justify-content:center"><button class="btn" id="duelQuiz"><span class="ico">❓</span>Quiz</button></div></div>`;
    duel=null;$('#duelQuiz').addEventListener('click',()=>show('quiz',true));return;
  }
  const level=Math.min(duelWins(world),RIVALS.length-1);
  let hand=shuffle(have).slice(0,DUEL_ROUNDS);
  while(hand.length<DUEL_ROUNDS)hand=hand.concat(shuffle(have)).slice(0,DUEL_ROUNDS);
  duel={hand,level,i:0,me:0,foe:0,over:false};duelRound();
}
const ladderHTML=()=>{const w=duelWins(world);return`<div class="ladder" aria-label="${w} Duelle gewonnen">${RIVALS.map((r,i)=>`<span class="${i<w?'ok':i===duel.level?'cur':''}">${r[0]}</span>`).join('')}</div>`};
const dscoreHTML=()=>`<div class="dscore"><span>🧒 ${duel.me}</span><span class="dots" aria-label="Runde ${duel.i+1} von ${DUEL_ROUNDS}">${Array.from({length:DUEL_ROUNDS},(_,k)=>`<i class="${k<duel.i?'done':k===duel.i?'cur':''}"></i>`).join('')}</span><span>${duel.foe} ${RIVALS[duel.level][0]}</span></div>`;
function duelRound(){
  const d=duel.hand[duel.i];duel.foeCard=rivalCard(d,duel.level);duel.picked=false;
  imgFor(duel.foeCard.id);
  $('#duelBox').innerHTML=`${dscoreHTML()}
    <div class="dcards"><div class="dcard ${gold.includes(d.id)?'gold':''}" id="dMe">${picHTML(d)}<span class="who">${gold.includes(d.id)?'🏅 ':''}${esc(d.name)}</span></div>
    <div class="dcard" id="dFoe"><div class="dback">${RIVALS[duel.level][0]}</div><span class="who">❓</span></div></div>
    <div class="dbtns" id="dBtns">${duelAtts().map(a=>`<div class="opt">${spBtn(a.l,'sm')}<button data-att="${a.k}"><span class="oi">${a.i}</span>${a.l}</button></div>`).join('')}</div>
    <div id="dMsg"></div>`;
  hydrate($('#duelBox'));
  speak(`${d.name}! Was ist stark?`);
}
function duelPick(k){
  if(!duel||duel.picked)return;duel.picked=true;
  const a=duelAtts().find(x=>x.k===k),d=duel.hand[duel.i],f=duel.foeCard,x=a.v(d),y=a.v(f),max=Math.max(x,y)||1;
  const res=x>y||(x===y&&gold.includes(d.id))?1:x<y?-1:0;
  if(res>0)duel.me++;if(res<0)duel.foe++;
  const val=(c,v)=>`<div class="dval">${a.i} ${a.t(c)}</div><div class="dbar"><i style="width:${v/max*100}%"></i></div>`;
  const foe=$('#dFoe'),me=$('#dMe');
  foe.innerHTML=`${picHTML(f)}<span class="who">${esc(f.name)}</span>${val(f,y)}`;me.insertAdjacentHTML('beforeend',val(d,x));
  hydrate(foe);
  if(res){(res>0?me:foe).classList.add('win');(res>0?foe:me).classList.add('lose')}
  const winner=res>0?d:f;
  const say=(x===y&&res>0?'Gleich stark, aber dein goldener Rahmen gewinnt!':res?`${winner.name} ist ${a.win}! ${res>0?'Punkt für dich!':'Punkt für den Gegner.'}`:'Gleich stark! Kein Punkt.')+` ${d.name}: ${a.t(d)}. ${f.name}: ${a.t(f)}.`;
  $('#dBtns').remove();
  $('#duelBox .dscore').outerHTML=dscoreHTML();
  if(res)tone(res>0);else tick(500);
  $('#dMsg').innerHTML=`<div class="dres">${res>0?'🎉':res<0?'😮':'🤝'}</div><div class="qfoot" style="justify-content:center">${spBtn(say)}<button class="btn arrow" data-dnext aria-label="Weiter">➡️</button></div>`;
  speak(say,$('#dMsg .sp'));
}
function duelEnd(){
  duel.over=true;
  const won=duel.me>duel.foe,draw=duel.me===duel.foe,[ico,wer,wen]=RIVALS[duel.level];
  let said;
  if(won){
    setDuelWins(world,duelWins(world)+1);backupProgress();updTiles();
    const nl=Math.min(duelWins(world),RIVALS.length-1);
    said=`Du hast gewonnen, ${duel.me} zu ${duel.foe}! ${nl>duel.level?`Jetzt kommt ein stärkerer Gegner. ${RIVALS[nl][1]} wartet schon!`:'Du bist der Duell-Meister!'}`;
    duel.level=nl;
  }else said=draw?`Unentschieden! Probier es gleich nochmal gegen ${wen}.`:`${wer} hat gewonnen, ${duel.foe} zu ${duel.me}. Du schaffst das beim nächsten Mal!`;
  $('#duelBox').innerHTML=`<div class="gamemsg"><div class="endico">${won?'🏆':draw?'🤝':ico}</div><div class="big">${duel.me} : ${duel.foe}</div>${ladderHTML()}
    <div class="qfoot" style="justify-content:center">${spBtn(said)}<button class="btn" data-dagain><span class="ico">🔄</span>Nochmal</button></div></div>`;
  speak(said,$('#duelBox .sp'));
  if(won)confetti();
  if(updateReady)setTimeout(applyUpdate,9000);
}
$('#duelBox').addEventListener('click',e=>{
  const a=e.target.closest('[data-att]');if(a)return duelPick(a.dataset.att);
  if(e.target.closest('[data-dnext]')){duel.i++;duel.i<DUEL_ROUNDS?duelRound():duelEnd();return}
  if(e.target.closest('[data-dagain]'))renderDuel();
});
