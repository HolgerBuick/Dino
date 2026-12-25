// Quiz mit allen Fragearten und Überraschungs-Ei
/* ---------- Quiz ---------- */
let quiz=null;
// Überraschungs-Ei: dreimal antippen, dann schlüpft das Tier (der Sticker ist schon gespeichert)
function showEgg(d,say){
  const o=document.createElement('div');o.className='eggsheet';o.setAttribute('role','dialog');o.setAttribute('aria-label','Überraschung');
  o.innerHTML=`<div class="eggbox">${spBtn(say)}<button class="egg" aria-label="Überraschung öffnen">${world==='poke'?POKEBALL:'🥚'}</button><span class="eggdots" aria-hidden="true">○○○</span></div>`;
  document.body.appendChild(o);imgFor(d.id);pushOverlay();
  let n=0;
  o.addEventListener('click',e=>{
    if(e.target.closest('[data-eggok]')){o.remove();popOverlay();return}
    const b=e.target.closest('.egg');if(!b)return;
    if(++n<3){b.classList.add('c'+n);o.querySelector('.eggdots').textContent='●'.repeat(n)+'○'.repeat(3-n);tick(400+n*250);return}
    o.firstChild.innerHTML=`${picHTML(d)}<b>⭐ ${esc(d.name)}</b><button class="btn arrow" data-eggok aria-label="Weiter">✔️</button>`;hydrate(o);confetti();playCry(d);
    setTimeout(()=>{if(o.isConnected)speak(`Es ist ${d.name}! Ein neuer Sticker für dein Album!`)},1600);
  });
}
// Antwort-Optionen: {v:Wert, l:Text, i:Symbol, s:gesprochener Text} oder {v, d:Dino} als Bild-Antwort
const O_FOOD=[{v:'Pflanzen',l:'Pflanzen',i:'🌿'},{v:'Fleisch',l:'Fleisch oder Fisch',i:'🍖'}];
const O_ERA=[{v:'Trias',l:'Trias',i:'🌵',s:'Trias, die Zeit der ersten Dinos'},{v:'Jura',l:'Jura',i:'🌲',s:'Jura, die Zeit der Riesen mit langem Hals'},{v:'Kreide',l:'Kreide',i:'🌸',s:'Kreide, die Zeit vom T. rex'}];
const O_YN=[{v:'Ja',l:'Ja',i:'👍'},{v:'Nein',l:'Nein',i:'👎'}];
// Dinos, die noch nicht im Album sind, kommen öfter dran (3 von 4 Fragen, solange welche fehlen)
function pickD(list){const miss=list.filter(d=>!album.includes(d.id));return miss.length&&Math.random()<.75?pick(miss):pick(list)}
const foodQ=d=>({t:'food',q:`Was hat ${d.name} gefressen?`,pics:[d],opts:O_FOOD,ans:d.food==='Pflanzen'?'Pflanzen':'Fleisch',sub:d.id,info:`${d.name} war ein ${FOODTXT[d.food]}.`});
const okImg=d=>urls[d.id]||navigator.onLine;
const typeOpt=t=>({v:t,l:t,i:TYPE_INFO[t][0],s:'Typ '+t});
// Schatten aus dem gespeicherten Bild: alles, was nicht Hintergrundfarbe ist, wird dunkel
const shadows={};
async function shadowOf(d){
  if(shadows[d.id])return shadows[d.id];
  const u=await imgFor(d.id);if(!u)return null;
  const im=await new Promise(res=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u});if(!im)return null;
  try{const W=im.naturalWidth,H=im.naturalHeight,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(im,0,0);
    const D=g.getImageData(0,0,W,H),p=D.data,c=d.c.match(/\w\w/g).map(h=>parseInt(h,16));
    for(let i=0;i<p.length;i+=4){const bg=p[i+3]<60||Math.abs(p[i]-c[0])+Math.abs(p[i+1]-c[1])+Math.abs(p[i+2]-c[2])<60;
      if(bg){p[i]=c[0];p[i+1]=c[1];p[i+2]=c[2]}else{p[i]=38;p[i+1]=40;p[i+2]=62}p[i+3]=255}
    g.putImageData(D,0,0);return shadows[d.id]=cv.toDataURL('image/png');
  }catch(e){return null}
}
// Lupe: nur ein Ausschnitt ist zu sehen, nach der Antwort zoomt das Bild heraus
function zoomQ(L,ico){
  if(L.length<3)return null;
  const d=pickD(L),opts=shuffle([d,...shuffle(L.filter(x=>x!==d)).slice(0,2)]);
  return{t:'zoom',q:'Wer ist unter der Lupe?',say:`Wer ist unter der Lupe? Ist es ${opts.map(o=>o.name).join(', oder ')}?`,
    pics:[d],at:[35+Math.random()*30,35+Math.random()*30],opts:opts.map(o=>({v:o.id,l:o.name,i:ico(o),s:o.name})),ans:d.id,sub:d.id,info:`Das ist ${d.name}!`};
}
// Ruf-Rätsel (nur Pokémon, braucht Netz und ogg): hören und das richtige Bild antippen
const canCry=()=>navigator.onLine&&!!new Audio().canPlayType('audio/ogg; codecs=vorbis');
function cryQ(L){
  if(!canCry()||L.length<3)return null;
  const d=pickD(L),opts=shuffle([d,...shuffle(L.filter(x=>x!==d)).slice(0,2)]);
  return{t:'cry',q:'Wer ruft da?',say:'Wer ruft da? Hör genau hin und tippe auf das richtige Bild.',pics:[],opts:opts.map(o=>({v:o.id,d:o})),ans:d.id,sub:d.id,info:`Das war ${d.name}!`};
}
// Ausgraben: Das Bild liegt unter Sand und wird mit dem Finger freigewischt
function digQ(L,ico){
  if(L.length<3)return null;
  const d=pickD(L),opts=shuffle([d,...shuffle(L.filter(x=>x!==d)).slice(0,2)]);
  return{t:'dig',q:'Wer versteckt sich im Sand?',say:`Wer versteckt sich im Sand? Wische den Sand mit dem Finger weg! Ist es ${opts.map(o=>o.name).join(', oder ')}?`,
    pics:[d],opts:opts.map(o=>({v:o.id,l:o.name,i:ico(o),s:o.name})),ans:d.id,sub:d.id,info:`Das ist ${d.name}!`};
}
function setupSand(cv){
  const g=cv.getContext('2d'),W=cv.width,H=cv.height;
  g.fillStyle='#d9b36a';g.fillRect(0,0,W,H);
  for(let i=0;i<2600;i++){g.fillStyle=pick(['#c99e55','#e8c886','#b98d47','#f0d79c']);g.beginPath();g.arc(Math.random()*W,Math.random()*H,1+Math.random()*4,0,7);g.fill()}
  g.font='64px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('👆',W/2,H/2);
  let last=null,n=0;
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  const rub=e=>{const [x,y]=pos(e);g.globalCompositeOperation='destination-out';g.lineWidth=Math.min(W,H)*.14;g.lineCap='round';
    g.beginPath();g.moveTo(...(last||[x,y]));g.lineTo(x+.1,y);g.stroke();last=[x,y];if(n++%8===0)tick(180+Math.random()*80)};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}last=null;rub(e)});
  cv.addEventListener('pointermove',e=>{if(last)rub(e)});
  ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>last=null));
}
// Sortieren: drei Tiere vom kleinsten zum größten antippen
function sortQ(L,key,unit){
  for(let k=0;k<30;k++){
    const a=shuffle(L).slice(0,3).sort((x,y)=>x[key]-y[key]);
    if(a.length<3||a[1][key]<a[0][key]*1.35||a[2][key]<a[1][key]*1.35)continue;
    const sub=pickD(a).id;
    return{t:'sort',q:'Vom Kleinsten zum Größten!',say:'Tippe zuerst auf den Kleinsten, dann auf den Mittleren und dann auf den Größten!',pics:[],
      opts:shuffle(a).map(o=>({v:o.id,d:o})),ans:a.map(o=>o.id).join(),sub,
      info:`Am kleinsten ist ${a[0].name}, dann kommt ${a[1].name}, am größten ist ${a[2].name}.`};
  }
  return null;
}
function makeQPoke(){
  const L=ITEMS;
  for(let tries=0;tries<40;tries++){
    const t=pick(['pic','pic','type','type','size','weight','shadow','shadow','sort','dig','dig','zoom','cry','cry']);
    if(t==='zoom'){const q=zoomQ(L.filter(okImg),o=>TYPE_INFO[o.types[0]][0]);if(q)return q;continue}
    if(t==='cry'){const q=cryQ(L.filter(okImg));if(q)return q;continue}
    if(t==='dig'){const q=digQ(L.filter(okImg),o=>TYPE_INFO[o.types[0]][0]);if(q)return q;continue}
    if(t==='sort'){const q=sortQ(L.filter(okImg),'h');if(q)return q;continue}
    if(t==='shadow'){
      const d=pickD(L.filter(okImg));if(!d)continue;
      const opts=shuffle([d,...shuffle(L.filter(x=>x!==d)).slice(0,2)]);
      return{t,q:'Wer ist das? Schau dir den Schatten an!',pics:[d],opts:opts.map(o=>({v:o.id,l:o.name,i:TYPE_INFO[o.types[0]][0],s:o.name})),ans:d.id,sub:d.id,info:`Das ist ${d.name}!`};
    }
    if(t==='pic'){
      const have=L.filter(okImg);if(have.length<3)continue;
      const d=pickD(have);const opts=[d,...shuffle(have.filter(x=>x!==d)).slice(0,2)];
      return{t,q:`Wo ist ${d.name}? Tippe auf das richtige Bild.`,pics:[],opts:opts.map(o=>({v:o.id,d:o})),ans:d.id,sub:d.id,info:`Das ist ${d.name}! ${d.facts[0]}`};
    }
    if(t==='type'){
      const d=pickD(L);const right=pick(d.types);
      const others=shuffle(Object.keys(TYPE_INFO).filter(x=>!d.types.includes(x))).slice(0,2);
      return{t,q:`Welchen Typ hat ${d.name}?`,pics:[d],opts:shuffle([right,...others]).map(typeOpt),ans:right,sub:d.id,info:d.typTxt};
    }
    const a=pickD(L),b=pick(L.filter(x=>x!==a));if(!okImg(a)||!okImg(b))continue;
    const k=t==='size'?'h':'w';if(Math.max(a[k],b[k])<Math.min(a[k],b[k])*1.4)continue;
    const w=a[k]>b[k]?a:b,l=w===a?b:a;
    return{t,q:t==='size'?`Wer ist größer: ${a.name} oder ${b.name}? Tippe auf das richtige Bild.`:`Wer ist schwerer: ${a.name} oder ${b.name}? Tippe auf das richtige Bild.`,
      pics:[],opts:[{v:a.id,d:a},{v:b.id,d:b}],ans:w.id,sub:w.id,
      info:t==='size'?`${w.name} ist ${fmt(w.h)} Meter groß, ${l.name} nur ${fmt(l.h)} Meter.`:`${w.name} wiegt ${fmt(w.w)} Kilogramm, ${l.name} nur ${fmt(l.w)} Kilogramm.`};
  }
  const d=pickD(L);const right=pick(d.types);
  return{t:'type',q:`Welchen Typ hat ${d.name}?`,pics:[d],opts:shuffle([right,...shuffle(Object.keys(TYPE_INFO).filter(x=>!d.types.includes(x))).slice(0,2)]).map(typeOpt),ans:right,sub:d.id,info:d.typTxt};
}
function makeQ(){
  if(world==='poke')return makeQPoke();
  const types=['food','era','dino','size','pic','pic','sort','dig','dig','zoom','zoom'];
  for(let tries=0;tries<20;tries++){
    const t=pick(types);
    if(t==='pic'){
      const have=DINOS.filter(d=>urls[d.id]);if(have.length<3)continue;
      const d=pickD(have);const opts=[d,...shuffle(have.filter(x=>x!==d)).slice(0,2)];
      return{t,q:`Wo ist ${d.name}? Tippe auf das richtige Bild.`,pics:[],opts:opts.map(o=>({v:o.id,d:o})),ans:d.id,sub:d.id,info:`Das ist ${d.name}! ${d.facts[0]}`};
    }
    if(t==='sort'){const q=sortQ(DINOS.filter(d=>urls[d.id]),'len');if(q)return q;continue}
    if(t==='food')return foodQ(pickD(DINOS));
    if(t==='zoom'){const q=zoomQ(DINOS.filter(d=>urls[d.id]),o=>FOODICO[o.food]);if(q)return q;continue}
    if(t==='dig'){const q=digQ(DINOS.filter(d=>urls[d.id]),o=>FOODICO[o.food]);if(q)return q;continue}
    if(t==='era'){const d=pickD(DINOS.filter(x=>x.dino));
      return{t,q:`In welcher Zeit lebte ${d.name}?`,pics:[d],opts:O_ERA,ans:d.era,sub:d.id,info:`${d.name} lebte in der ${d.era}zeit, vor etwa ${d.from} Millionen Jahren.`}}
    if(t==='dino'){const d=Math.random()<.45?pickD(DINOS.filter(x=>!x.dino)):pickD(DINOS.filter(x=>x.dino));
      return{t,q:`War ${d.name} ein echter Dinosaurier?`,pics:[d],opts:O_YN,ans:d.dino?'Ja':'Nein',sub:d.id,info:d.dino?`Ja! ${d.name} war ein Dinosaurier.`:d.facts[0]}}
    if(t==='size'){const ds=DINOS.filter(x=>x.dino&&urls[x.id]);if(ds.length<2)continue;const a=pickD(ds),b=pick(ds.filter(x=>x!==a));if(Math.max(a.len,b.len)<Math.min(a.len,b.len)*1.4)continue;
      const w=a.len>b.len?a:b;
      return{t,q:`Wer war länger: ${a.name} oder ${b.name}? Tippe auf das richtige Bild.`,pics:[],opts:[{v:a.id,d:a},{v:b.id,d:b}],ans:w.id,sub:w.id,info:`${w.name} war ${w.lenTxt}, der andere nur ${(w===a?b:a).lenTxt}.`}}
  }
  return foodQ(pickD(DINOS));
}
function startQuiz(){
  const qs=[];const seen=new Set();
  for(let tries=0;qs.length<8&&tries<200;tries++){const q=makeQ();if(seen.has(q.q)&&tries<150)continue;seen.add(q.q);qs.push(q)}
  quiz={qs,i:0,score:0,streak:0,done:false,newSt:[],startN:album.length};renderQ();
}
const qSpeech=q=>q.say?q.say:q.opts[0].d?q.q:q.q+' '+q.opts.map(o=>o.s||o.l).join(', oder ')+'?';
function renderQ(){
  const box=$('#quizBox');
  if(quiz.i>=quiz.qs.length){
    const s=quiz.score,n=quiz.qs.length;
    const head=s>=7?'Super gemacht!':s>=4?'Gut gemacht!':'Weiter üben!';
    const nt=newTrophies(quiz.startN,album.length);
    const said=`${head} Du hast ${s} von ${n} Fragen richtig. `+(nt?'Und du hast einen neuen Pokal gewonnen! Schau ins Album! ':'')+(quiz.newSt.length?`Du hast ${quiz.newSt.length===1?'einen neuen Sticker':quiz.newSt.length+' neue Sticker'} bekommen: ${quiz.newSt.map(id=>byId[id].name).join(', ')}.`:'Diesmal keine neuen Sticker. Probier es nochmal!');
    box.innerHTML=`<div class="endico">${s>=7?'🏆':s>=4?'😊':'💪'}</div>
      <div class="withsp" style="justify-content:center">${spBtn(said)}<div class="qtext">${head}</div></div>
      <div class="endstars" aria-hidden="true">${Array.from({length:n},(_,k)=>`<i class="${k<s?'':'no'}" style="animation-delay:${k*.18}s">⭐</i>`).join('')}</div><div class="big">${s} / ${n}</div>
      ${nt?'<div class="endico" style="font-size:56px">🏆 Neuer Pokal!</div>':''}
      ${quiz.newSt.length?`<div class="newst">${quiz.newSt.map(id=>picHTML(byId[id])).join('')}</div>`:''}
      <div class="qfoot" style="justify-content:center"><button class="btn" id="again"><span class="ico">🔄</span>Nochmal</button><button class="btn soft" id="toAlbum"><span class="ico">⭐</span>Album</button></div>`;
    hydrate(box);
    $('#again').addEventListener('click',startQuiz);$('#toAlbum').addEventListener('click',()=>show('album'));
    speak(said,box.querySelector('.sp'));
    if(s>=5)confetti();
    if(updateReady)setTimeout(applyUpdate,9000);
    return;
  }
  const q=quiz.qs[quiz.i];quiz.order=[];
  const picQ=!!q.opts[0].d;
  const pics=q.t==='shadow'?`<div class="pic qpic" id="shadowPic" style="--c:${q.pics[0].c}"><img alt="Schatten"></div>`:q.t==='dig'?`<div class="digwrap">${picHTML(q.pics[0],'qpic').replace(/alt="[^"]*"/,'alt="Verstecktes Bild"')}<canvas class="sand" width="640" height="400" aria-label="Sand"></canvas></div>`:q.t==='cry'?'<button class="bigcry" data-qcry aria-label="Ruf nochmal hören">📣</button>':q.t==='zoom'?`<div class="digwrap"><span class="zoomico">🔍</span>${picHTML(q.pics[0],'qpic zoom').replace(/alt="[^"]*"/,'alt="Ausschnitt"')}</div>`:q.pics.length?picHTML(q.pics[0],'qpic'):'';
  const opts=picQ?shuffle(q.opts).map(o=>`<button data-o="${esc(o.v)}" aria-label="${esc(o.d.name)}">${picHTML(o.d)}<span>${esc(o.d.name)}</span></button>`).join('')
    :q.opts.map(o=>`<div class="opt">${spBtn(o.s||o.l,'sm')}<button data-o="${esc(o.v)}"><span class="oi">${o.i}</span>${esc(o.l)}</button></div>`).join('');
  box.innerHTML=`<div class="qhead"><div class="qleft"><span class="dots" aria-label="Frage ${quiz.i+1} von ${quiz.qs.length}">${quiz.qs.map((_,k)=>`<i class="${k<quiz.i?'done':k===quiz.i?'cur':''}"></i>`).join('')}</span><span><span class="stars">${'★'.repeat(quiz.score)}${'☆'.repeat(quiz.qs.length-quiz.score)}</span> <span class="streak">${'🔥'.repeat(Math.min(quiz.streak,3))}</span></span></div><span class="fbi" id="qmark"></span><button class="btn arrow" id="next" style="visibility:hidden" aria-label="Weiter">➡️</button></div>
    <div class="withsp">${spBtn(qSpeech(q),'lg')}<div class="qtext">${esc(q.q)}</div></div>${pics}
    ${q.t==='sort'?'<div class="sorthint" aria-hidden="true"><i style="font-size:16px">1</i>➡️<i style="font-size:24px">2</i>➡️<i style="font-size:34px">3</i></div>':''}<div class="opts ${picQ?'pics':''}" ${picQ?`style="grid-template-columns:repeat(${q.opts.length},minmax(0,1fr))"`:''}>${opts}</div>
    <div class="fb" id="fb"></div>`;
  hydrate(box);
  if(q.t==='dig')setupSand(box.querySelector('.sand'));
  if(q.t==='zoom')box.querySelector('.qpic img').style.transformOrigin=q.at[0]+'% '+q.at[1]+'%';
  if(q.t==='cry'){const b=box.querySelector('[data-qcry]');b.addEventListener('click',()=>quizCry(q));
    // erst die Frage vorlesen, dann den Ruf spielen
    setTimeout(()=>{if(b.isConnected&&!quiz.answered&&$('#v-quiz').classList.contains('on'))quizCry(q)},3800)}
  if(q.t==='shadow')shadowOf(q.pics[0]).then(u=>{const im=box.querySelector('#shadowPic img');if(!im||quiz.answered)return;
    if(u){im.src=u;im.classList.add('on')}else imgFor(q.pics[0].id).then(v=>{if(v&&!quiz.answered&&im.isConnected){im.src=v;im.classList.add('on')}})});
  speak(qSpeech(q),box.querySelector('.sp.lg'));
  box.querySelector('.opts').addEventListener('click',e=>{
    const b=e.target.closest('[data-o]');if(!b||quiz.answered)return;
    let ok;
    if(q.t==='sort'){
      if(b.querySelector('.ord'))return;
      quiz.order.push(b.dataset.o);b.insertAdjacentHTML('afterbegin',`<i class="ord">${quiz.order.length}</i>`);tick(520+quiz.order.length*180);
      if(quiz.order.length<3)return;
      quiz.answered=true;ok=quiz.order.join()===q.ans;const right=q.ans.split(',');
      box.querySelectorAll('.opts [data-o]').forEach(x=>{const n=right.indexOf(x.dataset.o)+1,o=x.querySelector('.ord');
        o.textContent=n;o.classList.add('ok');x.classList.add(quiz.order[n-1]===x.dataset.o?'right':'wrong')});
    }else{
    quiz.answered=true;
    ok=b.dataset.o===q.ans;
    box.querySelectorAll('.opts [data-o]').forEach(x=>{if(x.dataset.o===q.ans)x.classList.add('right')});
    if(!ok)b.classList.add('wrong');
    }
    let isNew=false;
    if(ok){quiz.score++;if(addSticker(q.sub)){quiz.newSt.push(q.sub);isNew=true}}
    // Glückssträhne: nach je 3 richtigen in Folge gibt es ein Überraschungs-Ei mit einem fehlenden Tier
    quiz.streak=ok?quiz.streak+1:0;
    let egg=null;
    if(ok&&quiz.streak%3===0){const miss=ITEMS.filter(d=>!album.includes(d.id));if(miss.length){egg=pick(miss);addSticker(egg.id);quiz.newSt.push(egg.id)}}
    tone(ok);
    box.querySelector('.qhead .streak').textContent='🔥'.repeat(quiz.streak?(quiz.streak-1)%3+1:0);
    if(q.t==='dig')box.querySelector('.sand').classList.add('gone');
    if(q.t==='zoom')box.querySelector('.qpic').classList.add('open');
    box.querySelector('.qhead .stars').textContent='★'.repeat(quiz.score)+'☆'.repeat(quiz.qs.length-quiz.score);
    const fbTxt=(ok?'Richtig! ':'Leider falsch. ')+q.info+(isNew?' Juhu, ein neuer Sticker für dein Album!':'')+(egg?` Drei richtig hintereinander! Ein Überraschungs-${world==='poke'?'Ball':'Ei'}! Tippe dreimal darauf!`:'');
    $('#fb').innerHTML=`<div class="withsp">${spBtn(fbTxt,'sm')}<div><span class="fbi">${ok?'✅':'❌'}</span><b style="color:${ok?'var(--plant)':'var(--meat)'}">${ok?'Richtig!':'Leider falsch.'}</b> ${esc(q.info)}</div></div>${isNew?`<div class="newstk">${picHTML(byId[q.sub])}⭐ Neu im Album!</div>`:''}`;
    if(isNew)hydrate($('#fb'));
    speak(fbTxt,$('#fb .sp'));
    if(egg)showEgg(egg,fbTxt);
    $('#qmark').textContent=ok?'✅':'❌';
    if(q.t==='shadow'){const sp=$('#shadowPic');imgFor(q.ans).then(u=>{if(!u||!sp.isConnected)return;sp.style.filter='';const im=sp.querySelector('img');im.src=u;im.classList.add('on');sp.classList.add('reveal')})}
    $('#next').style.visibility='visible';$('#next').classList.add('go');
    // Weiter-Knopf oben sichtbar machen
    const top=box.getBoundingClientRect().top;if(top<$('nav').offsetHeight)scrollTo(0,top+scrollY-$('nav').offsetHeight-8);
  });
  $('#next').addEventListener('click',()=>{quiz.i++;quiz.answered=false;renderQ()});
}
