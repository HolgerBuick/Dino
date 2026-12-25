// Zeichnungen der lebenden Tiere (Liste in art.js): weißen Rand entfernen und vor eine Landschaft stellen
const SZENE_PX=768;
// Zusammenhängende Flächen: alle Punkte ab start, für die test() gilt
function region(start,W,H,seen,test){
  const list=[start];seen[start]=1;
  for(let k=0;k<list.length;k++){const i=list[k];
    for(const j of [i%W?i-1:-1,i%W<W-1?i+1:-1,i>=W?i-W:-1,i<W*(H-1)?i+W:-1])
      if(j>=0&&!seen[j]&&test(j)){seen[j]=1;list.push(j)}}
  return list;
}
// Weißen Hintergrund durchsichtig machen; weiße Stellen im Tier bleiben
function cutWhite(cv){
  const g=cv.getContext('2d'),W=cv.width,H=cv.height,D=g.getImageData(0,0,W,H),p=D.data;
  const clear=i=>p[i*4+3]<20,white=(i,min=238)=>clear(i)||(p[i*4]>min&&p[i*4+1]>min&&p[i*4+2]>min);
  if(![0,W-1,W*(H-1),W*H-1].every(i=>white(i)))return; // Bild mit eigenem Hintergrund
  const cut=l=>l.forEach(i=>p[i*4+3]=0);
  // 1. was vom Rand her weiß ist
  const seen=new Uint8Array(W*H),edge=i=>{if(!seen[i]&&white(i))cut(region(i,W,H,seen,j=>white(j)))};
  for(let x=0;x<W;x++){edge(x);edge(W*(H-1)+x)}
  for(let y=0;y<H;y++){edge(W*y);edge(W*y+W-1)}
  // 2. größere reinweiße Löcher, z. B. zwischen den Beinen
  const pure=i=>!clear(i)&&white(i,251);
  for(let i=0;i<W*H;i++)if(!seen[i]&&pure(i)){const l=region(i,W,H,seen,pure);if(l.length>W*H*.0015)cut(l)}
  // 3. kleine lose Teile (Maßstab, Beschriftung) entfernen
  const done=new Uint8Array(W*H),solid=i=>!clear(i),parts=[];
  for(let i=0;i<W*H;i++)if(!done[i]&&solid(i))parts.push(region(i,W,H,done,solid));
  const big=parts.reduce((m,l)=>Math.max(m,l.length),0);
  parts.forEach(l=>{if(l.length<big*.04)cut(l)});
  g.putImageData(D,0,0);
}
// Feste „Zufallszahlen“ je Tier: dasselbe Tier steht immer in derselben Landschaft
const seeded=id=>{let h=7;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;return()=>(h=(h*48271)%2147483647)/2147483647};
// Jede Ecke sieht anders aus, damit sich im Puzzle keine Teile gleichen
function drawScene(g,S,kind,rnd){
  const fill=(c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill()};
  const circle=(x,y,r,c)=>fill(c,()=>g.arc(x*S,y*S,r*S,0,7));
  const sky=g.createLinearGradient(0,0,0,S);
  const cloud=(x,y,k)=>[[0,0,.06],[.06,-.025,.07],[.13,0,.05]].forEach(([a,b,r])=>circle(x+a*k,y+b*k,r*k,'rgba(255,255,255,.9)'));
  if(kind==='meer'){
    sky.addColorStop(0,'#9fe3f2');sky.addColorStop(1,'#1d5f8a');g.fillStyle=sky;g.fillRect(0,0,S,S);
    fill('rgba(255,255,255,.18)',()=>{g.moveTo(S*.15,0);g.lineTo(S*.32,0);g.lineTo(S*.2,S*.6)});
    for(let i=0;i<14;i++)circle(.55+rnd()*.42,.05+rnd()*.28,.008+rnd()*.016,'rgba(255,255,255,.55)');
    fill('#d9c08a',()=>{g.moveTo(0,S);g.lineTo(0,S*.86);g.quadraticCurveTo(S*.3,S*.78,S*.6,S*.9);g.quadraticCurveTo(S*.85,S*.96,S,S*.84);g.lineTo(S,S)});
    g.strokeStyle='#2f8f55';g.lineWidth=S*.022;g.lineCap='round';
    for(const x of [.08,.14,.2]){g.beginPath();g.moveTo(x*S,S*.9);g.quadraticCurveTo((x+.06)*S,S*.8,x*S,S*(.68+rnd()*.06));g.stroke()}
    circle(.82,.9,.045,'#c2566b');circle(.9,.93,.03,'#e8843a');
    return;
  }
  sky.addColorStop(0,'#8fd0f5');sky.addColorStop(1,'#eaf8ff');g.fillStyle=sky;g.fillRect(0,0,S,S);
  circle(.13,.13,.075,'#ffd94a');cloud(.68,.17,1);cloud(.36,.09,.6);
  if(kind==='luft'){
    cloud(.08,.6,1.3);cloud(.6,.78,1.6);cloud(.3,.9,1);
    fill('#7aa86a',()=>{g.moveTo(0,S);g.lineTo(S*.18,S*.9);g.lineTo(S*.34,S)});
    return;
  }
  const hill=(c,pts)=>fill(c,()=>{g.moveTo(0,S);pts.forEach(([x,y])=>g.lineTo(x*S,y*S));g.lineTo(S,S)});
  const vx=.42+rnd()*.14; // Vulkan
  fill('#9a7f8f',()=>{g.moveTo((vx-.2)*S,S*.66);g.lineTo((vx-.045)*S,S*.33);g.lineTo((vx+.045)*S,S*.33);g.lineTo((vx+.2)*S,S*.66)});
  circle(vx,.31,.028,'#ff8a3a');circle(vx+.03,.26,.035,'rgba(120,120,130,.6)');
  hill('#8cc474',[[0,.6],[.2,.54],[.4,.66],[.72,.58],[1,.64]]);
  hill('#c9a86a',[[0,.74],[.3,.7],[.65,.77],[1,.72]]);
  hill('#a98a52',[[0,.9],[.5,.86],[1,.92]]);
  // links ein Farn, rechts eine Palme, in der Mitte Steine
  for(const a of [-1.9,-1.4,-.9,-.4]){g.strokeStyle='#2f7a3a';g.lineWidth=S*.018;g.lineCap='round';g.beginPath();g.moveTo(S*.07,S*.93);
    g.quadraticCurveTo(S*(.07+Math.cos(a)*.09),S*(.93+Math.sin(a)*.13),S*(.07+Math.cos(a)*.17),S*(.95+Math.sin(a)*.12));g.stroke()}
  g.strokeStyle='#7a5a32';g.lineWidth=S*.025;g.beginPath();g.moveTo(S*.93,S*.88);g.quadraticCurveTo(S*.96,S*.66,S*.9,S*.5);g.stroke();
  for(const [x,y] of [[-.1,-.02],[-.08,.05],[.08,.04],[.03,-.07],[-.02,-.08]]){g.strokeStyle='#3f9a3a';g.lineWidth=S*.02;g.beginPath();g.moveTo(S*.9,S*.5);g.quadraticCurveTo(S*(.9+x*.5),S*(.5+y-.05),S*(.9+x),S*(.5+y+.03));g.stroke()}
  circle(.4+rnd()*.2,.93,.035,'#8b8478');circle(.62+rnd()*.1,.95,.022,'#a39a8c');
}
const sceneKind=d=>d.scene||'land';
// Aus der Zeichnung wird ein quadratisches Bild; das Tier bleibt in der Mitte, damit breite Rahmen nichts abschneiden
async function sceneBlob(d,src){
  const u=URL.createObjectURL(src);
  const im=await new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u});
  URL.revokeObjectURL(u);if(!im)throw 0;
  const a=document.createElement('canvas');a.width=im.naturalWidth;a.height=im.naturalHeight;
  a.getContext('2d').drawImage(im,0,0);cutWhite(a);
  const S=SZENE_PX,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');
  const fit=(mw,mh,cy)=>{const k=Math.min(S*mw/a.width,S*mh/a.height),w=a.width*k,h=a.height*k;g.drawImage(a,(S-w)/2,S*cy-h/2,w,h)};
  if(a.getContext('2d').getImageData(0,0,1,1).data[3]>200){
    // Zeichnung mit eigenem Hintergrund: stark verkleinert und wieder vergrößert ergibt einen weichen Rahmen
    const t=document.createElement('canvas');t.width=t.height=20;const k=Math.max(20/a.width,20/a.height);
    t.getContext('2d').drawImage(a,(20-a.width*k)/2,(20-a.height*k)/2,a.width*k,a.height*k);
    g.imageSmoothingQuality='high';g.drawImage(t,0,0,S,S);
    fit(1,.76,.5);
  }else{
    drawScene(g,S,sceneKind(d),seeded(d.id));
    fit(.96,.62,.54);
  }
  return new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(),'image/jpeg',.88));
}
