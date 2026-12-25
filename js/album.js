// Sticker-Album, Pokale und gespeicherter Fortschritt
/* ---------- Album ---------- */
const KEYS={dino:['dino-album','dino-gold'],poke:['poke-album','poke-gold']};
let album=[],gold=[],lastAlbumSeen=1e9;
function loadProgress(){
  lastAlbumSeen=1e9;
  const load=k=>[...new Set(readLS(k).filter(id=>Object.hasOwn(byId,id)))]; // nur bekannte Tiere, ohne Doppelte
  album=load(KEYS[world][0]);gold=load(KEYS[world][1]);
}
function addGold(id){if(!gold.includes(id)){gold.push(id);try{localStorage.setItem(KEYS[world][1],JSON.stringify(gold))}catch(e){}backupProgress();return true}return false}
function addSticker(id){if(!album.includes(id)){album.push(id);try{localStorage.setItem(KEYS[world][0],JSON.stringify(album))}catch(e){}backupProgress();return true}return false}
/* Fortschritt schützen: zweite Kopie in der Bild-Datenbank, dazu eine Sicherungsdatei für Eltern.
   Zusammenführen nimmt nie etwas weg, es kommen nur Sticker dazu. */
const readLS=k=>{try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
function progSnapshot(){const o={app:'dino-entdecker',v:1,at:new Date().toISOString()};for(const w in KEYS)o[w]={album:readLS(KEYS[w][0]),gold:readLS(KEYS[w][1]),duel:duelWins(w)};return o}
function backupProgress(){dbPut('__progress',progSnapshot()).catch(()=>{})}
function mergeProgress(o){
  let added=0;if(!o||typeof o!=='object')return -1;
  for(const w in KEYS){const src=o[w];if(!src)continue;
    [0,1].forEach(i=>{const k=KEYS[w][i],cur=readLS(k),inc=Array.isArray(src[i?'gold':'album'])?src[i?'gold':'album']:[];
      const m=[...cur];inc.forEach(id=>{if(typeof id==='string'&&byId[id]&&!m.includes(id)){m.push(id);if(!i)added++}});
      if(m.length!==cur.length)try{localStorage.setItem(k,JSON.stringify(m))}catch(e){}});
    if(Number.isFinite(src.duel)&&src.duel>duelWins(w))setDuelWins(w,src.duel);
  }
  loadProgress();return added;
}
function refreshProgressViews(){
  if($('#v-album').classList.contains('on'))renderAlbum();
  markLex();updTiles();duel=null;if($('#v-duel').classList.contains('on'))renderDuel();mem=null;if($('#v-memory').classList.contains('on'))renderMemory();
}
// Pokale für gesammelte Sticker
function trophySteps(){const t=ITEMS.length;return(t>60?[5,10,25,50,100]:[5,10,20]).filter(x=>x<t).concat([t])}
const TROPHY_ICO=['🥉','🥈','🥇','🏆','💎','👑'];
function renderTrophies(fresh){
  const st=trophySteps(),n=album.length;
  $('#trophies').innerHTML=st.map((x,i)=>{const ico=i===st.length-1?'👑':TROPHY_ICO[i];const got=n>=x;
    const say=got?`Pokal für ${x} Sticker. Geschafft!`:`Pokal für ${x} Sticker. Dir fehlen noch ${x-n===1?'einer':x-n}.`;
    return`<button class="trophy ${got?'':'locked'} ${got&&fresh&&fresh<x?'fresh':''}" data-say="${say}" aria-label="${say}"><span class="ti">${ico}</span>${x}</button>`}).join('');
}
const newTrophies=(from,to)=>trophySteps().filter(x=>from<x&&to>=x).length;
function renderAlbum(){
  const n=album.length;
  const at=n===ITEMS.length?T.albumAll(n):T.albumMore(n,ITEMS.length);
  $('#albumTxt').innerHTML=`<span class="cnt">⭐ ${n} / ${ITEMS.length}</span>`;
  $('#albumSp').innerHTML=spBtn('Sticker-Album. '+at);
  $('#albumBar').style.width=n/ITEMS.length*100+'%';
  renderTrophies(lastAlbumSeen<n?lastAlbumSeen:0);lastAlbumSeen=n;
  // Gesammelte zuerst (goldene ganz vorne), dann die noch fehlenden
  const rank=d=>gold.includes(d.id)?0:album.includes(d.id)?1:2;
  $('#albumGrid').innerHTML=ITEMS.slice().sort((a,b)=>rank(a)-rank(b)).map(d=>{const has=album.includes(d.id);
    const g=gold.includes(d.id);
    return `<div class="stk ${has?'':'locked'} ${g?'gold':''}" ${has?`data-d="${d.id}" role="button" tabindex="0"`:''}>${g?'<span class="badge" aria-label="Gold">🏅</span>':''}${has?`<button class="pzbtn" data-pz="${d.id}" aria-label="${esc(d.name)} puzzeln">🧩</button>`:''}${picHTML(d)}<span>${has?esc(d.name):'❓'}</span></div>`}).join('');
  hydrate($('#albumGrid'));
  // Noch nichts gepuzzelt: das erste Puzzle-Teil zeigt, wo es weitergeht
  if(!gold.length){const z=$('#albumGrid .pzbtn');if(z)z.classList.add('hint')}
}
