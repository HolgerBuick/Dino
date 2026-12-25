// Grundlagen: Daten und Texte beider Welten, Hilfsfunktionen, Bild-Speicher
const FOODTXT={Fleisch:'Fleischfresser',Pflanzen:'Pflanzenfresser',Fisch:'Fischfresser'};
const FOODICO={Fleisch:'🍖',Pflanzen:'🌿',Fisch:'🐟'};
const ERAICO={Trias:'🌵',Jura:'🌲',Kreide:'🌸'};
/* ---------- Pokémon (Daten aus pokemon.js, erzeugt mit tools/gen-pokemon.py) ---------- */
const POKEBALL='<svg class="pball" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#fff" stroke="#222" stroke-width="2"/><path d="M1.5 12a10.5 10.5 0 0 1 21 0z" fill="#e63b2e" stroke="#222" stroke-width="2"/><path d="M1.5 12h21" stroke="#222" stroke-width="2"/><circle cx="12" cy="12" r="3.6" fill="#fff" stroke="#222" stroke-width="2"/></svg>';
const TYPE_INFO={Normal:['⚪','#8a8a6a'],Feuer:['🔥','#e8711f'],Wasser:['💧','#4a80e8'],Pflanze:['🌿','#3f9a3a'],Elektro:['⚡','#c99a00'],Eis:['❄️','#3fb0c4'],Kampf:['🥊','#c22e28'],Gift:['☠️','#a33ea1'],Boden:['🌍','#a07a2a'],Flug:['🕊️','#7a7ad0'],Psycho:['🔮','#e8457a'],Käfer:['🐛','#76951a'],Gestein:['🪨','#8c7a1c'],Geist:['👻','#735797'],Drache:['🐉','#6f35fc'],Unlicht:['🌑','#705746'],Stahl:['⚙️','#5f8296'],Fee:['✨','#d06a9f']};
const POKE_COL={black:'#a4a9b3',blue:'#a8cdf7',brown:'#dcc096',gray:'#cfd3da',green:'#b3e0a9',pink:'#f9c9de',purple:'#d6c1f2',red:'#f6b0a6',white:'#eef1f5',yellow:'#fae899'};
const fmt=x=>String(x).replace('.',',');
const nameList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a[a.length-1];
const POKE=(typeof POKEMON!=='undefined'?POKEMON:[]).map(m=>{
  const short=/Pokémon$/.test(m.g)?m.g:m.g.replace('/','-')+'-Pokémon';
  const typTxt=m.t.length>1?`${m.name} hat die Typen ${m.t[0]} und ${m.t[1]}.`:`${m.name} ist vom Typ ${m.t[0]}.`;
  const evo=m.pre&&m.next.length?`${m.name} hat sich aus ${m.pre} entwickelt und wird später zu ${nameList(m.next)}.`
    :m.next.length?`${m.name} entwickelt sich weiter zu ${nameList(m.next)}.`
    :m.pre?`${m.name} hat sich aus ${m.pre} entwickelt.`:`${m.name} entwickelt sich nicht weiter.`;
  return{id:'p'+m.n,kind:'poke',num:m.n,name:m.name,short,types:m.t,typTxt,len:m.h,h:m.h,w:m.w,c:POKE_COL[m.col]||'#cfd3da',
    facts:[`${m.name} ist ein ${short}.`,evo,`${m.name} ist ${fmt(m.h)} Meter groß und wiegt ${fmt(m.w)} Kilogramm.`],
    img:`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${m.n}.png`};
});
const byId=Object.fromEntries([...DINOS,...POKE].map(d=>[d.id,d]));
const TEXTS={
 dino:{title:'Dino-Entdecker',ico:'🦕',back:'🦕',hero:'trex',lexH:'Dino-Lexikon',
  heroSay:'Hallo! Willkommen beim Dino-Entdecker. Reise 200 Millionen Jahre zurück! Lerne die Dinosaurier kennen, rate im Quiz, sammle Sticker und spiele Duell, Memory und Puzzle. Tippe immer auf den orangen Lautsprecher, dann lese ich dir alles vor.',
  heroP:'Reise 200 Millionen Jahre zurück! Lerne die Dinosaurier kennen, rate im Quiz, sammle Sticker und spiele Duell, Memory und Puzzle.',
  lic:'Zeichnungen und Fotos: Wikimedia Commons und Wikipedia, nur frei lizenzierte Bilder. Urheber und Lizenz stehen im Steckbrief.',
  lexSay:'Dino-Lexikon. Tippe auf einen Dino, dann erzähle ich dir etwas über ihn.',lexLead:'Tippe auf einen Dino, um seinen Steckbrief zu sehen.',
  quizH:'Dino-Quiz',quizSay:'Dino-Quiz. Ich stelle dir 8 Fragen. Für jede richtige Antwort bekommst du einen Sticker! Tippe auf den Lautsprecher, wenn du die Frage nochmal hören willst.',
  quizLead:'Beantworte 8 Fragen. Für jede richtige Antwort bekommst du einen Sticker!',
  memH:'Dino-Memory',memSay:'Memory. Hier spielen alle Dinos mit, die du schon gepuzzelt hast, also die mit dem goldenen Rahmen. Decke immer zwei Karten auf und finde die Paare!',
  memNone:'Im Memory spielen nur Dinos mit goldenem Rahmen mit. Die bekommst du, wenn du einen Dino aus deinem Album puzzelst. Du brauchst mindestens zwei. Tippe auf den Stern, dann geht es zum Album.',
  memNoneB:'Noch zu wenige goldene Dinos 🏅',
  duelH:'Dino-Duell',duelSay:'Dino-Duell. Du spielst mit den Dinos aus deinem Album. Wähle, was bei deinem Dino stark ist: Länge, Gewicht oder Alter. Dann wird die Karte vom Gegner aufgedeckt. Wer mehr hat, bekommt den Punkt. Gewinnst du das Duell, kommt ein stärkerer Gegner! Dinos mit goldenem Rahmen gewinnen auch bei Gleichstand.',
  duelNone:'Für das Duell brauchst du mindestens drei Dinos in deinem Album. Die bekommst du im Quiz. Tippe auf das Fragezeichen!',
  albumAll:n=>`Wow! Du hast alle ${n} Sticker gesammelt. Du bist ein echter Dino-Profi!`,
  albumMore:(n,t)=>`Du hast ${n} von ${t} Stickern. Spiele das Quiz, um mehr zu sammeln! Tippe auf einen Sticker, dann erzähle ich dir etwas über den Dino. Tippe auf das Puzzle-Teil, dann kannst du den Dino puzzeln. Gepuzzelte Dinos bekommen einen goldenen Rahmen und spielen im Memory mit.`,
  pzNoImg:'Für das Puzzle brauche ich das Bild von diesem Dino. Bitte verbinde das Gerät mit dem Internet und versuche es nochmal.'},
 poke:{title:'Pokémon-Entdecker',ico:POKEBALL,back:POKEBALL,hero:'p25',lexH:'Pokémon-Lexikon',
  heroSay:`Hallo! Willkommen bei den Pokémon! Lerne ${POKE.length} Pokémon kennen, rate im Quiz, sammle Sticker und spiele Duell, Memory und Puzzle. Tippe immer auf den roten Lautsprecher, dann lese ich dir alles vor.`,
  heroP:`Lerne ${POKE.length} Pokémon kennen, rate im Quiz, sammle Sticker und spiele Duell, Memory und Puzzle.`,
  lic:'Pokémon und alle Namen und Bilder gehören Nintendo, Game Freak und Creatures. Die Bilder stammen aus dem PokéAPI-Sprites-Projekt. Dies ist eine private Lern-App und nicht offiziell.',
  lexSay:'Pokémon-Lexikon. Tippe auf ein Pokémon, dann erzähle ich dir etwas darüber.',lexLead:'Tippe auf ein Pokémon, um seinen Steckbrief zu sehen.',
  quizH:'Pokémon-Quiz',quizSay:'Pokémon-Quiz. Ich stelle dir 8 Fragen. Für jede richtige Antwort bekommst du einen Sticker! Tippe auf den Lautsprecher, wenn du die Frage nochmal hören willst.',
  quizLead:'Beantworte 8 Fragen. Für jede richtige Antwort bekommst du einen Sticker!',
  memH:'Pokémon-Memory',memSay:'Memory. Hier spielen alle Pokémon mit, die du schon gepuzzelt hast, also die mit dem goldenen Rahmen. Decke immer zwei Karten auf und finde die Paare!',
  memNone:'Im Memory spielen nur Pokémon mit goldenem Rahmen mit. Die bekommst du, wenn du ein Pokémon aus deinem Album puzzelst. Du brauchst mindestens zwei. Tippe auf den Stern, dann geht es zum Album.',
  memNoneB:'Noch zu wenige goldene Pokémon 🏅',
  duelH:'Pokémon-Duell',duelSay:'Pokémon-Duell. Du spielst mit den Pokémon aus deinem Album. Wähle, was bei deinem Pokémon stark ist: Größe oder Gewicht. Dann wird die Karte vom Gegner aufgedeckt. Wer mehr hat, bekommt den Punkt. Gewinnst du das Duell, kommt ein stärkerer Gegner! Pokémon mit goldenem Rahmen gewinnen auch bei Gleichstand.',
  duelNone:'Für das Duell brauchst du mindestens drei Pokémon in deinem Album. Die bekommst du im Quiz. Tippe auf das Fragezeichen!',
  albumAll:n=>`Wow! Du hast alle ${n} Sticker gesammelt. Du bist ein echter Pokémon-Meister!`,
  albumMore:(n,t)=>`Du hast ${n} von ${t} Stickern. Spiele das Quiz, um mehr zu sammeln! Tippe auf einen Sticker, dann erzähle ich dir etwas über das Pokémon. Tippe auf das Puzzle-Teil, dann kannst du das Pokémon puzzeln. Gepuzzelte Pokémon bekommen einen goldenen Rahmen und spielen im Memory mit.`,
  pzNoImg:'Für das Puzzle brauche ich das Bild von diesem Pokémon. Bitte verbinde das Gerät mit dem Internet und versuche es nochmal.'}
};
let world='dino',ITEMS=DINOS,T=TEXTS.dino;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- Bild-Speicher (IndexedDB) ---------- */
let dbP=null;
function openDB(){
  if(!dbP)dbP=new Promise((res,rej)=>{
    try{const r=indexedDB.open('dino-entdecker',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('img');
      r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}catch(e){rej(e)}
  });
  return dbP;
}
function dbReq(mode,fn){
  return openDB().then(db=>new Promise((res,rej)=>{
    const st=db.transaction('img',mode).objectStore('img');const r=fn(st);
    r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
  }));
}
const dbGet=k=>dbReq('readonly',s=>s.get(k));
const dbPut=(k,v)=>dbReq('readwrite',s=>s.put(v,k));
const dbKeys=()=>dbReq('readonly',s=>s.getAllKeys());

const urls={},credits={},pending={};
async function lookup(title){
  for(const lang of ['en','de']){
    try{
      const u=`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageimages&piprop=thumbnail%7Cname&pithumbsize=640&titles=${encodeURIComponent(title)}`;
      const j=await (await fetch(u)).json();
      const p=j.query&&j.query.pages&&j.query.pages[0];
      if(p&&p.thumbnail&&p.thumbnail.source)return{src:p.thumbnail.source,file:p.pageimage||'',wiki:`https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title||title)}`};
    }catch(e){}
  }
  return null;
}
// Pokémon-Bild: laden, auf 384 px verkleinern und auf die Hintergrundfarbe setzen (spart Platz, Puzzle sieht besser aus)
async function pokeBlob(d,src){
  const u=URL.createObjectURL(src);
  const im=await new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u});
  if(!im){URL.revokeObjectURL(u);return src}
  const S=384,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');
  g.fillStyle=d.c;g.fillRect(0,0,S,S);
  const m=S*.04,k=Math.min((S-2*m)/im.naturalWidth,(S-2*m)/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
  g.drawImage(im,(S-w)/2,(S-h)/2,w,h);URL.revokeObjectURL(u);
  return await new Promise(res=>cv.toBlob(b=>res(b||src),'image/jpeg',.88));
}
// Bild aus dem Netz holen und im Gerät speichern; null, wenn das nicht geht
async function fetchImg(key,src,meta,work){
  const r=await fetch(src);if(!r.ok)throw 0;
  let blob=await r.blob();if(work)blob=await work(blob);
  const rec={blob,...meta,at:Date.now()};
  try{await dbPut(key,rec)}catch(e){}
  urls[key]=URL.createObjectURL(blob);credits[key]=rec;storeSoon();
  return urls[key];
}
// Das Foto aus der Wikipedia (bei Dinos meist das Skelett)
async function wikiImg(key,d){
  const info=await lookup(d.wiki);
  if(!info)return null;
  try{return await fetchImg(key,info.src,{file:info.file,wiki:info.wiki})}
  catch(e){credits[key]={file:info.file,wiki:info.wiki};return info.src}
}
function imgFor(id){
  if(urls[id])return Promise.resolve(urls[id]);
  if(pending[id])return pending[id];
  const d=byId[id],art=d.art&&d.art.f;
  pending[id]=(async()=>{
    let old=null;
    try{const rec=await dbGet(id);
      if(rec&&rec.blob){
        if(!art||rec.art===art){urls[id]=URL.createObjectURL(rec.blob);credits[id]=rec;return urls[id];}
        old=rec; // noch das frühere Bild: ersetzen, sobald es geht
      }
    }catch(e){}
    const useOld=()=>{if(!old)return null;urls[id]=URL.createObjectURL(old.blob);credits[id]=old;return urls[id]};
    if(!navigator.onLine)return useOld();
    if(d.img){
      try{return await fetchImg(id,d.img,{poke:1},b=>pokeBlob(d,b))}catch(e){credits[id]={poke:1};return d.img}
    }
    if(art){
      const wiki=`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(art.replace(/ /g,'_'))}`;
      try{return await fetchImg(id,d.art.u,{art,file:art,wiki},b=>sceneBlob(d,b))}catch(e){return useOld()||wikiImg(id,d)}
    }
    return wikiImg(id,d);
  })().finally(()=>{delete pending[id]});
  return pending[id];
}
// Skelett-Foto für den Steckbrief (nur Dinos mit Zeichnung)
async function boneFor(id){
  const key=id+'_skelett';
  if(urls[key])return urls[key];
  try{const rec=await dbGet(key);if(rec&&rec.blob){urls[key]=URL.createObjectURL(rec.blob);credits[key]=rec;return urls[key]}}catch(e){}
  return navigator.onLine?wikiImg(key,byId[id]):null;
}
// Bilder erst laden, wenn sie (fast) auf dem Bildschirm sind – wichtig bei vielen Pokémon
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);loadInto(e.target)}}),{rootMargin:'400px'}):null;
function loadInto(img){
  const id=img.dataset.img;imgFor(id).then(u=>{if(!u||img.dataset.img!==id)return;img.onload=()=>img.classList.add('on');img.src=u;if(img.complete&&img.naturalWidth)img.classList.add('on')});
}
function hydrate(root){
  root.querySelectorAll('img[data-img]').forEach(img=>{
    if(!io||urls[img.dataset.img])loadInto(img);else io.observe(img);
  });
}
const picHTML=(d,cls='')=>`<div class="pic ${cls}" style="--c:${d.c}"><img data-img="${d.id}" alt="${esc(d.name)}"></div>`;

let storeTimer=0;
const storeSoon=()=>{clearTimeout(storeTimer);storeTimer=setTimeout(updateStore,400)};
async function updateStore(){
  let n=0;try{const ks=new Set(await dbKeys());n=ITEMS.filter(d=>ks.has(d.id)).length}catch(e){}
  $('#storeTxt').innerHTML=`<b>${n} von ${ITEMS.length}</b> Bildern sind auf diesem Gerät gespeichert${n===ITEMS.length?' und funktionieren auch offline.':'.'}`;
  $('#loadAll').style.display=n===ITEMS.length?'none':'';
}
$('#loadAll').addEventListener('click',async e=>{
  const b=e.currentTarget;b.disabled=true;b.textContent='Lade …';
  const todo=ITEMS.slice();let k=0;
  await Promise.all(Array.from({length:4},async()=>{while(k<todo.length){const d=todo[k++];await imgFor(d.id)}}));
  b.disabled=false;b.innerHTML='<span class="ico">💾</span>Alle Bilder speichern';updateStore();
  document.querySelectorAll('img[data-img]:not(.on)').forEach(i=>hydrate(i.parentNode));
});
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
