// Vorlesen, Töne, Konfetti und Tierrufe
/* ---------- Vorlesen & Töne ---------- */
const SPK_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19.5 5.5a9 9 0 0 1 0 13"/></svg>';
const spBtn=(t,cls='')=>`<button class="sp ${cls}" data-say="${esc(t)}" aria-label="Vorlesen" title="Vorlesen">${SPK_SVG}</button>`;
function fillSp(root){root.querySelectorAll('[data-spk]').forEach(el=>{el.outerHTML=spBtn(el.dataset.spk,el.className)})}
let talkBtn=null;
function stopTalk(){if(talkBtn){talkBtn.classList.remove('talk');talkBtn=null}}
let pendingSay=null;
// Abkürzungen und Zeichen ausschreiben, damit die Stimme sie richtig liest
const forSpeech=t=>String(t).replace(/♀/g,' weiblich').replace(/♂/g,' männlich')
  .replace(/(\d) cm\b/g,'$1 Zentimeter').replace(/(\d) m\b/g,'$1 Meter').replace(/(\d) kg\b/g,'$1 Kilogramm').replace(/(\d) t\b/g,'$1 Tonnen')
  .replace(/\bMio\. J\./g,'Millionen Jahre').replace(/\bMio\./g,'Millionen');
function speak(t,btn){
  const ua=navigator.userActivation;
  if(ua&&!ua.hasBeenActive){pendingSay=[t,btn];return}
  pendingSay=null;
  stopTalk();
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(forSpeech(t));u.lang='de-DE';u.rate=.9;
    const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('de'));if(v)u.voice=v;
    if(btn&&btn.classList.contains('sp')){talkBtn=btn;btn.classList.add('talk');u.onend=u.onerror=()=>{if(talkBtn===btn)stopTalk()}}
    speechSynthesis.speak(u)}catch(e){}
}
['pointerup','click','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(pendingSay&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)){const [t,b]=pendingSay;speak(t,b)}},true));
// Jeder Knopf mit data-say liest seinen Text vor (Lautsprecher, Filter, Tabs)
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(!b)return;
  if(b===talkBtn){try{speechSynthesis.cancel()}catch(x){}stopTalk();return}
  speak(b.dataset.say,b)});
let actx=null;
function tone(ok){
  try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    const notes=ok?[523,659,784]:[300,220];
    notes.forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='triangle';o.frequency.value=f;
      const t=actx.currentTime+i*.12;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);
      o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.3)});
  }catch(e){}
}
function tick(f=880){
  try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime;
    o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.13)}catch(e){}
}
function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cols=['#ff6b2c','#ffe7a3','#3f9a3a','#2b7fd9','#d9442b'];
  for(let i=0;i<60;i++){const c=document.createElement('i');c.className='confetti';
    c.style.left=Math.random()*100+'vw';c.style.background=pick(cols);c.style.animationDelay=Math.random()*.8+'s';
    document.body.appendChild(c);setTimeout(()=>c.remove(),3200)}
}

/* ---------- Rufe: Dinos brüllen (im Gerät erzeugt), Pokémon rufen ihren Ruf ---------- */
function roar(d){
  try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
    const t=actx.currentTime,big=Math.min(1,(d.len||1)/25),fly=/Flug/.test(d.lenTxt||'');
    const base=fly?520:Math.round(150-big*95),dur=fly?.7:1+big*.8;
    // Rauschen gibt das Fauchen, der tiefe Ton das Grollen
    const n=actx.createBuffer(1,Math.ceil(actx.sampleRate*dur),actx.sampleRate),ch=n.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
    const src=actx.createBufferSource();src.buffer=n;
    const bp=actx.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(base*3,t);bp.frequency.linearRampToValueAtTime(base*1.5,t+dur);
    const o=actx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(base*1.3,t);o.frequency.exponentialRampToValueAtTime(base*.75,t+dur);
    const lfo=actx.createOscillator(),lg=actx.createGain();lfo.frequency.value=fly?18:9;lg.gain.value=base*.12;lfo.connect(lg).connect(o.frequency);
    const lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=base*6;
    const g=actx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.12);g.gain.setValueAtTime(.5,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    src.connect(bp).connect(g);o.connect(lp).connect(g);g.connect(actx.destination);
    [src,o,lfo].forEach(x=>{x.start(t);x.stop(t+dur)});
  }catch(e){}
}
let cryAudio=null;
const cryUrl=d=>`https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${d.num}.ogg`;
// Im Quiz darf bei einem Fehler nicht der Name gesagt werden (das wäre die Lösung)
function quizCry(q){
  try{speechSynthesis.cancel()}catch(e){}stopTalk();
  const fail=()=>speak('Der Ruf lädt gerade nicht. Rate einfach!');
  try{if(cryAudio)cryAudio.pause();cryAudio=new Audio(cryUrl(byId[q.ans]));cryAudio.volume=.6;cryAudio.play().catch(fail)}catch(e){fail()}
}
function playCry(d,btn){
  try{speechSynthesis.cancel()}catch(e){}stopTalk();
  if(btn){btn.classList.remove('on');void btn.offsetWidth;btn.classList.add('on')}
  if(d.kind!=='poke')return roar(d);
  try{if(cryAudio)cryAudio.pause();cryAudio=new Audio(cryUrl(d));cryAudio.volume=.6;
    cryAudio.play().catch(()=>speak(d.name+'!'))}catch(e){speak(d.name+'!')}
}
const cryBtn=d=>`<button class="btn soft cry" data-cry="${d.id}" aria-label="${d.kind==='poke'?'Ruf':'Brüllen'}"><span class="ci">${d.kind==='poke'?'📣':'🦖'}</span>${d.kind==='poke'?'Ruf':'Brüllen'}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-cry]');if(b)playCry(byId[b.dataset.cry],b)});
