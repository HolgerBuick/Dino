// Puzzle
/* ---------- Puzzle ---------- */
// Nur Dinos aus dem Album; immer 9 Teile (3x3); geschafft = goldener Rahmen im Album
let pz=null;
const PZ_N=3;
const loadImg=u=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u});
const toPuzzleTop=()=>scrollTo(0,$('#v-puzzle').getBoundingClientRect().top+scrollY-$('nav').offsetHeight);
function goPuzzle(id){show('puzzle');toPuzzleTop();startPuzzle(id)}
async function startPuzzle(id){
  const box=$('#pzBox');const d=byId[id];if(!d||!album.includes(id))return show('album');
  box.innerHTML='<div class="gamemsg"><div class="endico">🧩</div></div>';
  pz={d,loading:true};
  const src=await imgFor(id);const img=src&&await loadImg(src);
  if(!pz||pz.d!==d||!$('#v-puzzle').classList.contains('on'))return;
  if(!img){
    const t=T.pzNoImg;
    box.innerHTML=`<div class="gamemsg"><div class="endico">📶</div><div class="withsp" style="justify-content:center">${spBtn(t)}<b>Kein Bild da</b></div><div class="qfoot" style="justify-content:center"><button class="btn" id="pzAlbum"><span class="ico">⭐</span>Album</button></div></div>`;
    pz=null;return;
  }
  const n=PZ_N*PZ_N;let perm;
  do{perm=shuffle([...Array(n).keys()])}while(perm.filter((v,i)=>v===i).length>2); // höchstens 2 Teile schon richtig
  const ar=Math.min(1.6,Math.max(.75,img.naturalWidth/img.naturalHeight));
  pz={d,src,rows:PZ_N,cols:PZ_N,perm,sel:null,won:false,ar};
  renderPuzzle();toPuzzleTop();
}
function renderPuzzle(){
  const {d,src,rows,cols,perm,ar}=pz;
  const piece=(k,pos)=>{const r=Math.floor(k/cols),c=k%cols;
    return `<div class="pzp" data-pos="${pos}" style="background-image:url('${src}');background-size:${cols*100}% ${rows*100}%;background-position:${c/(cols-1)*100}% ${r/(rows-1)*100}%"></div>`};
  $('#pzBox').innerHTML=`<div class="pzwrap" style="--ar:${ar}">
    <div class="pzboard pzsz${pz.won?' done':''}" id="pzBoard" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${perm.map((k,pos)=>piece(k,pos)).join('')}</div>
    <div class="pzprev pzsz" style="background-image:url('${src}')" aria-label="Vorlage"></div></div><div id="pzMsg"></div>`;
  if(pz.won)winMsg();
}
function winMsg(){
  const {d}=pz;
  $('#pzMsg').innerHTML=`<div class="gamemsg"><div class="endico">🏅</div><b>${esc(d.name)}${pz.newGold?' – goldener Rahmen!':''}</b>
    <div class="qfoot" style="justify-content:center"><button class="btn" id="pzAlbum"><span class="ico">⭐</span>Album</button></div></div>`;
}
function pzSwap(a,b){
  const p=pz.perm;[p[a],p[b]]=[p[b],p[a]];pz.sel=null;
  if(p.every((v,i)=>v===i)){
    pz.won=true;pz.newGold=addGold(pz.d.id);renderPuzzle();tone(true);confetti();
  }else{renderPuzzle();
    const okp=[a,b].filter(i=>p[i]===i);
    if(okp.length){tick(990);okp.forEach(i=>{const el=document.querySelector(`.pzp[data-pos="${i}"]`);if(el)el.classList.add('flash')})}
  }
}
$('#pzBox').addEventListener('click',e=>{
  if(e.target.closest('#pzAlbum')){show('album',true);return}
});
// Ziehen (Finger/Maus) oder zwei Teile nacheinander antippen = Plätze tauschen
let drag=null;
$('#pzBox').addEventListener('pointerdown',e=>{
  const el=e.target.closest('.pzp');if(!el||!pz||pz.won)return;
  e.preventDefault();drag={el,x:e.clientX,y:e.clientY,moved:false,id:e.pointerId};
  try{el.setPointerCapture(e.pointerId)}catch(x){}
});
$('#pzBox').addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)>8){drag.moved=true;drag.el.classList.add('drag')}
  if(drag.moved)drag.el.style.transform=`translate(${dx}px,${dy}px)`;
});
function endDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  const {el,moved}=drag;drag=null;
  const from=+el.dataset.pos;
  if(moved){
    el.style.visibility='hidden';
    const t=document.elementFromPoint(e.clientX,e.clientY);
    el.style.visibility='';el.style.transform='';el.classList.remove('drag');
    const tgt=t&&t.closest('.pzp');
    if(tgt&&tgt!==el)pzSwap(from,+tgt.dataset.pos);
    return;
  }
  if(pz.sel===null){pz.sel=from;el.classList.add('sel')}
  else if(pz.sel===from){pz.sel=null;el.classList.remove('sel')}
  else pzSwap(pz.sel,from);
}
$('#pzBox').addEventListener('pointerup',endDrag);
$('#pzBox').addEventListener('pointercancel',e=>{if(drag&&drag.el){drag.el.style.transform='';drag.el.classList.remove('drag')}drag=null});
