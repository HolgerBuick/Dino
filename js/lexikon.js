// Lexikon, Zeitreise und Steckbrief
/* ---------- Lexikon ---------- */
const typeTag=t=>`<span class="tag" style="background:${TYPE_INFO[t][1]}">${TYPE_INFO[t][0]} ${t}</span>`;
function renderLex(){
  const list=ITEMS;
  const card=d=>d.kind==='poke'
    ?`<button class="card" data-d="${d.id}"><span class="have"></span>${picHTML(d)}<div class="txt"><h3>${esc(d.name)}</h3>${d.types.map(typeTag).join('')}</div></button>`
    :`<button class="card" data-d="${d.id}"><span class="have"></span>${picHTML(d)}<div class="txt"><h3>${esc(d.name)}</h3><small>${esc(d.short)}</small>
    <span class="tag ${d.food}">${FOODICO[d.food]} ${FOODTXT[d.food]}</span><span class="tag era">${ERAICO[d.era]} ${d.era}</span>${d.dino?'':'<span class="tag no">🤔 kein Dino</span>'}</div></button>`;
  // Dinos: nach Zeitaltern sortiert (älteste zuerst), Pokémon nach Nummer
  $('#eraBar').innerHTML=world==='dino'?ERAS.map(([e,i])=>`<button class="erabtn ${e}" data-era="${e}" data-say="${e}"><span>${i}</span>${e}</button>`).join(''):'';
  $('#lexGrid').innerHTML=world==='dino'?ERAS.map(([e,i,say])=>`<div class="erahead ${e}" id="era-${e}">${spBtn(say)}<span class="ei">${i}</span><h3>${e}</h3></div>`
    +list.filter(d=>d.era===e).sort((a,b)=>b.from-a.from).map(card).join('')).join(''):list.map(card).join('');
  hydrate($('#lexGrid'));markLex();
}
const ERAS=[['Trias','🌵','Trias. Vor etwa 250 bis 200 Millionen Jahren. Damals erschienen die ersten Dinosaurier.'],
  ['Jura','🌲','Jura. Vor etwa 200 bis 145 Millionen Jahren. Jetzt gab es riesige Langhälse.'],
  ['Kreide','🌸','Kreide. Vor etwa 145 bis 66 Millionen Jahren. Das war die Zeit vom Tyrannosaurus rex.']];
$('#eraBar').addEventListener('click',e=>{const b=e.target.closest('[data-era]');if(!b)return;
  scrollTo({top:$('#era-'+b.dataset.era).getBoundingClientRect().top+scrollY-$('nav').offsetHeight-8,behavior:'smooth'})});
// Im Lexikon sieht man, was schon gesammelt (⭐) oder gepuzzelt (🏅) ist
function markLex(){document.querySelectorAll('#lexGrid .card').forEach(c=>{const id=c.dataset.d;c.firstChild.textContent=gold.includes(id)?'🏅':album.includes(id)?'⭐':''})}
document.addEventListener('click',e=>{
  const z=e.target.closest('[data-pz]');if(z){closeSheet();goPuzzle(z.dataset.pz);return}
  const c=e.target.closest('[data-d]');if(c)openDino(c.dataset.d)});

/* ---------- Steckbrief ---------- */
function openPoke(d){
  const max=Math.max(d.h,1.2);
  const bars=[['🧒 Kind','1,2 m',1.2,''],['⭐ '+d.name,fmt(d.h)+' m',d.h,'d']]
    .map(([n,t,v,c])=>`<div class="bar ${c}"><span>${esc(n)}</span><div style="display:flex;align-items:center;gap:8px"><i style="width:${v/max*100}%"></i><span>${t}</span></div></div>`).join('');
  const all=`${d.name}. ${d.facts.join(' ')} ${d.typTxt}`;
  const sizeTxt=`${d.name} ist ${fmt(d.h)} Meter groß. Ein Kind ist ungefähr 1 Meter 20 groß. ${d.name} wiegt ${fmt(d.w)} Kilogramm.`;
  $('#panel').innerHTML=`<button class="close" id="closeBtn" aria-label="Schließen">✖</button>${picHTML(d)}
  <div class="pbody">
    <div class="withsp">${spBtn(d.name+'. '+d.short)}<div><h2>${esc(d.name)}</h2><div class="say">Nr. ${d.num}</div></div></div>
    ${d.types.map(typeTag).join('')}
    <div class="readrow">${spBtn(all,'lg')}<b>Alles vorlesen</b></div>${cryBtn(d)}
    <div class="size"><div class="withsp">${spBtn(sizeTxt,'sm')}<h3>📏 Wie groß?</h3></div>${bars}<p style="margin:8px 0 0">⚖️ Gewicht: <b>${fmt(d.w)} kg</b></p></div>
    <h3 class="facts-h">💡 Schon gewusst?</h3>
    <ul class="facts">${[...d.facts.slice(0,2),d.typTxt].map(f=>`<li>${spBtn(f,'sm')}<span>${esc(f)}</span></li>`).join('')}</ul>
    <div class="credit">Bild: PokéAPI-Sprites (offizielles Artwork). Pokémon © Nintendo, Game Freak, Creatures.</div>
  </div>`;
  $('#sheet').classList.add('on');document.body.style.overflow='hidden';pushOverlay();
  hydrate($('#panel'));
  $('#closeBtn').addEventListener('click',closeSheet);
  speak(d.name+'. '+d.short,$('#panel .sp'));
  $('#closeBtn').focus();
}
// Quellenangabe; bei Zeichnungen mit Urheber, Lizenz und dem Hinweis auf die Bearbeitung
function creditHTML(c,art){
  const file=`<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.file)}" target="_blank" rel="noopener">${esc(c.file.replace(/_/g,' '))}</a>`;
  if(art)return`Zeichnung: ${esc(art.by)} · ${esc(art.lic)} · ${file} (Wikimedia Commons). Hintergrund ergänzt.`;
  return`Bildquelle: ${file} (Wikimedia Commons, Urheber &amp; Lizenz dort) · <a href="${esc(c.wiki)}" target="_blank" rel="noopener">Wikipedia-Artikel</a>`;
}
function openDino(id){
  const d=byId[id];if(d.kind==='poke')return openPoke(d);
  const max=Math.max(d.len,12);
  const bars=[['🧒 Kind','1,2 m',1.2,''],['🚌 Schulbus','12 m',12,''],['🦖 '+d.name.split(' ')[0],d.lenTxt.replace(/ (lang|Flügelspannweite)$/,''),d.len,'d']]
    .map(([n,t,v,c])=>`<div class="bar ${c}"><span>${esc(n)}</span><div style="display:flex;align-items:center;gap:8px"><i style="width:${v/max*100}%"></i><span>${t}</span></div></div>`).join('');
  // Flugsaurier werden nach der Spannweite gemessen
  const laenge=/Flügel/.test(d.lenTxt)?`Seine Flügel waren zusammen ${d.lenTxt.replace(' Flügelspannweite','')} breit`:`Er war ${d.lenTxt}`;
  const all=`${d.name}. ${d.short}. ${laenge} und wog ${d.wt}. Er war ein ${FOODTXT[d.food]} und lebte in der ${d.era}zeit. ${d.facts.join(' ')}`;
  const sizeTxt=`${d.name}: ${laenge}. Ein Kind ist ungefähr 1 Meter 20 groß, ein Schulbus ist 12 Meter lang. ${d.name} wog ${d.wt}.`;
  $('#panel').innerHTML=`<button class="close" id="closeBtn" aria-label="Schließen">✖</button>${picHTML(d)}
  <div class="pbody">
    <div class="withsp">${spBtn(d.name+'. '+d.short)}<div><h2>${esc(d.name)}</h2><div class="say">Sprich: ${esc(d.say)}</div></div></div>
    <span class="tag ${d.food}">${FOODICO[d.food]} ${FOODTXT[d.food]}</span><span class="tag era">${ERAICO[d.era]} ${d.era}: vor ${d.from}${d.to!==d.from?'–'+d.to:''} Mio. Jahren</span>${d.dino?'':'<span class="tag no">🤔 kein Dinosaurier</span>'}
    <div class="readrow">${spBtn(all,'lg')}<b>Alles vorlesen</b></div>${cryBtn(d)}
    <div class="size"><div class="withsp">${spBtn(sizeTxt,'sm')}<h3>📏 Wie groß war er?</h3></div>${bars}<p style="margin:8px 0 0">⚖️ Gewicht: <b>${esc(d.wt)}</b></p></div>
    <h3 class="facts-h">💡 Schon gewusst?</h3>
    <ul class="facts">${d.facts.map(f=>`<li>${spBtn(f,'sm')}<span>${esc(f)}</span></li>`).join('')}</ul>
    ${d.art?`<div class="bone" id="bone" data-id="${d.id}" hidden><div class="withsp">${spBtn('Das hat man von ihm gefunden: Knochen und Versteinerungen.','sm')}<h3>🦴 Das hat man gefunden</h3></div><img alt="Skelett oder Versteinerung von ${esc(d.name)}"><div class="credit"></div></div>`:''}
    <div class="credit" id="credit" data-id="${d.id}"></div>
  </div>`;
  $('#sheet').classList.add('on');document.body.style.overflow='hidden';pushOverlay();
  hydrate($('#panel'));
  imgFor(id).then(()=>{const c=credits[id],cr=$('#credit');if(c&&c.file&&cr&&cr.dataset.id===id)cr.innerHTML=creditHTML(c,c.art&&d.art)});
  if(d.art)boneFor(id).then(u=>{const b=$('#bone');if(!u||!b||b.dataset.id!==id)return;b.querySelector('img').src=u;b.hidden=false;
    const c=credits[id+'_skelett'];if(c&&c.file)b.querySelector('.credit').innerHTML=creditHTML(c)});
  $('#closeBtn').addEventListener('click',closeSheet);
  speak(d.name+'. '+d.short,$('#panel .sp'));
  $('#closeBtn').focus();
}
function closeSheet(){
  if(!$('#sheet').classList.contains('on'))return;
  $('#sheet').classList.remove('on');document.body.style.overflow='';try{speechSynthesis.cancel()}catch(e){}stopTalk();
  popOverlay();
}
// Die Zurück-Taste (bzw. Wischgeste) schließt das offene Fenster, statt die App zu verlassen
let popping=false;
const pushOverlay=()=>{if(!(history.state&&history.state.o))history.pushState({o:1},'')};
function popOverlay(){if(!popping&&history.state&&history.state.o){popping=true;history.back()}}
window.addEventListener('popstate',()=>{popping=false;closeSheet();closeDlg();document.querySelectorAll('.eggsheet').forEach(o=>o.remove())});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('.stk[data-d]')){e.preventDefault();openDino(e.target.dataset.d)}});
