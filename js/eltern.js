// Für Eltern: Teilen, Installieren, Sicherung
/* ---------- Teilen & Installieren ---------- */
const APP_URL='https://holgerbuick.github.io/Dino/';
function openDlg(html){$('#dlgBody').innerHTML=html;$('#dlg').classList.add('on');document.body.style.overflow='hidden';pushOverlay();$('#dlgClose').focus()}
function closeDlg(){const was=$('#dlg').classList.contains('on');$('#dlg').classList.remove('on');if(!$('#sheet').classList.contains('on'))document.body.style.overflow='';if(was)popOverlay()}
$('#dlgClose').addEventListener('click',closeDlg);
$('#dlg').addEventListener('click',e=>{if(e.target.id==='dlg')closeDlg()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDlg()});

$('#shareBtn').addEventListener('click',()=>{
  const qr=$('#qrTpl').innerHTML.replace('<svg ','<svg class="qr" role="img" aria-label="QR-Code zur Dino-App" ');
  openDlg(`<h2>Dino-Entdecker teilen</h2>
    <p>Scanne den QR-Code mit der Handy-Kamera, um die App auf einem anderen Gerät zu öffnen.</p>
    ${qr}
    <div class="link">${APP_URL}</div>
    <div class="row" style="justify-content:center">
      ${navigator.share?'<button class="btn" id="nativeShare">Teilen per WhatsApp, Mail …</button>':''}
      <button class="btn soft" id="copyLink">Link kopieren</button>
    </div><p id="shareMsg" style="text-align:center;font-weight:800;min-height:1.5em"></p>`);
  const ns=$('#nativeShare');
  if(ns)ns.addEventListener('click',async()=>{try{await navigator.share({title:'Dino-Entdecker',text:'Lerne Dinosaurier mit Spaß kennen!',url:APP_URL})}catch(e){}});
  $('#copyLink').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(APP_URL);$('#shareMsg').textContent='Link kopiert!'}
    catch(e){$('#shareMsg').textContent='Bitte den Link oben markieren und kopieren.'}
  });
});

let installEvt=null;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(isStandalone())$('#installBtn').style.display='none';
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
window.addEventListener('appinstalled',()=>{installEvt=null;$('#installBtn').style.display='none'});
$('#installBtn').addEventListener('click',async()=>{
  if(installEvt){installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;return}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  openDlg(`<h2>Als App installieren</h2>
    ${ios?`<p>So kommt der Dino-Entdecker auf dein iPhone oder iPad:</p><ol class="steps">
      <li>Öffne diese Seite in <b>Safari</b>.</li>
      <li>Tippe unten auf das <b>Teilen-Symbol</b> (Quadrat mit Pfeil nach oben).</li>
      <li>Wähle <b>„Zum Home-Bildschirm“</b> und tippe auf <b>Hinzufügen</b>.</li></ol>`
    :`<p>So kommt der Dino-Entdecker auf dein Handy:</p><ol class="steps">
      <li>Öffne diese Seite in <b>Chrome</b> (oder Samsung Internet).</li>
      <li>Tippe oben rechts auf das <b>Menü ⋮</b>.</li>
      <li>Wähle <b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b>.</li></ol>`}
    <p>Danach startet die App mit eigenem Symbol und funktioniert auch offline, sobald die Bilder gespeichert sind.</p>`);
});

/* ---------- Sicherung für Eltern ---------- */
function backupFile(){
  const d=new Date().toISOString().slice(0,10);
  return new File([JSON.stringify(progSnapshot(),null,1)],`dino-entdecker-sicherung-${d}.json`,{type:'application/json'});
}
$('#backupBtn').addEventListener('click',()=>{
  const n=w=>readLS(KEYS[w][0]).length,g=w=>readLS(KEYS[w][1]).length;
  openDlg(`<h2>🔒 Sicherung</h2>
    <p>Für Eltern: Hier lässt sich der Fortschritt als Datei sichern, zum Beispiel bevor der Browser-Speicher gelöscht wird oder für ein anderes Gerät.</p>
    <p>🦕 Dinos: <b>${n('dino')}</b> Sticker, davon <b>${g('dino')}</b> gold${POKE.length?`<br>${POKEBALL} Pokémon: <b>${n('poke')}</b> Sticker, davon <b>${g('poke')}</b> gold`:''}</p>
    <div class="bkrow"><button class="btn" id="bkSave"><span class="ico">💾</span>Sicherung speichern</button>
    <button class="btn soft" id="bkLoad"><span class="ico">📂</span>Sicherung laden</button></div>
    <input type="file" id="bkFile" accept=".json,application/json" hidden>
    <p id="bkMsg" style="text-align:center;font-weight:800;min-height:1.5em"></p>
    <p style="font-size:14px;opacity:.8">Beim Laden kommen nur Sticker dazu, es wird nichts gelöscht.</p>`);
  $('#bkSave').addEventListener('click',async()=>{
    const f=backupFile();
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Dino-Entdecker Sicherung'});$('#bkMsg').textContent='Gesichert ✔';return}}catch(e){if(e&&e.name==='AbortError')return}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);$('#bkMsg').textContent='Gesichert ✔ (Datei im Download-Ordner)';
  });
  $('#bkLoad').addEventListener('click',()=>$('#bkFile').click());
  $('#bkFile').addEventListener('change',async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    let o=null;try{o=JSON.parse(await f.text())}catch(x){}
    const added=o&&o.app==='dino-entdecker'?mergeProgress(o):-1;
    if(added<0){$('#bkMsg').textContent='Das ist keine Sicherung vom Dino-Entdecker.';return}
    backupProgress();refreshProgressViews();
    $('#bkMsg').textContent=added?`${added} Sticker wiederhergestellt ✔`:'Alles war schon da ✔';
  });
});
function showNet(){$('#netTxt').hidden=navigator.onLine}
window.addEventListener('online',showNet);window.addEventListener('online',()=>hydrate(document.body));window.addEventListener('offline',showNet);showNet();
