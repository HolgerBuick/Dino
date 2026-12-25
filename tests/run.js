// Spielt die App automatisch durch. Aufruf: node tests/run.js  (braucht Playwright mit Chromium)
// Externe Bilder werden durch Ersatzbilder ersetzt; es geht nichts ins Netz.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), cp = require('child_process');

const root = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
let offline = false; // simuliert „Server nicht erreichbar“
const server = http.createServer((req, res) => {
  if (offline) return req.socket.destroy();
  let file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (file.endsWith(path.sep)) file += 'index.html';
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  });
});
const fakeImg = n => `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><ellipse cx="320" cy="300" rx="180" ry="110" fill="hsl(${n % 360},60%,40%)"/></svg>`;

let failed = 0;
const check = (ok, what) => { if (!ok) failed++; console.log(ok ? 'ok  ' : 'FEHLER', what); };

(async () => {
  for (const f of [...fs.readdirSync(path.join(root, 'js')).map(n => 'js/' + n), 'sw.js'])
    cp.execFileSync(process.execPath, ['--check', path.join(root, f)]);
  check(true, 'Syntax aller Skripte');

  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const errors = [];
  async function open(opts = {}) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 720 }, hasTouch: true, serviceWorkers: 'block', ...opts });
    let n = 0;
    await ctx.route(u => u.hostname !== 'localhost', route => {
      const u = route.request().url(), headers = { 'access-control-allow-origin': '*' };
      if (u.includes('api.php')) return route.fulfill({ headers, json: { query: { pages: [{ title: 'x', pageimage: 'x.jpg', thumbnail: { source: `https://upload.wikimedia.org/${n += 47}.svg` } }] } } });
      if (/\.(svg|png|jpg)$/.test(u)) return route.fulfill({ headers, body: fakeImg(n += 47), contentType: 'image/svg+xml' });
      return route.abort();
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url);
    return page;
  }

  const p = await open();
  const click = s => p.$eval(s, e => e.click());
  const has = async s => !!(await p.$(s));
  const wait = ms => p.waitForTimeout(ms);
  await wait(6000); // Bilder werden im Hintergrund geladen

  // ---------- Quiz in beiden Welten, immer richtig beantwortet ----------
  const seen = new Set();
  let eggs = 0, skipped = false;
  for (const world of ['dino', 'poke']) {
    await click('nav [data-v=start]'); await click(`#worlds [data-w=${world}]`); await wait(600);
    for (let round = 0; round < 5; round++) {
      await click('nav [data-v=quiz]');
      for (let i = 0; i < 8; i++) {
        const q = await p.evaluate(() => ({ t: quiz.qs[quiz.i].t, ans: quiz.qs[quiz.i].ans, i: quiz.i }));
        seen.add(world + ':' + q.t);
        if (!seen.has('tab')) { seen.add('tab'); await click('nav [data-v=quiz]'); skipped = (await p.evaluate(() => quiz.i)) !== q.i; }
        for (const v of q.ans.split(',')) await click(`.opts [data-o="${v}"]`);
        if (await has('.egg')) {
          if (!eggs++) { await p.goBack(); await wait(200); check(!(await has('.eggsheet')) && await has('#v-quiz.on'), 'Zurück-Taste schließt nur das Ei'); }
          else { for (let k = 0; k < 3; k++) await click('.egg'); await click('[data-eggok]'); await wait(50); }
        }
        await click('#next');
      }
    }
    check(await has('.endstars'), `${world}: Quiz bis zum Ende`);

    await click('nav [data-v=duel]');
    for (let r = 0; r < 5; r++) { await click('[data-att=wt]'); await click('[data-dnext]'); }
    check(await has('[data-dagain]'), `${world}: Duell bis zum Ende`);
  }
  check(!skipped, 'Quiz-Menüknopf überspringt keine offene Frage');
  check(eggs > 0, 'Überraschungs-Ei kam vor');
  const need = ['dino:food', 'dino:era', 'dino:dino', 'dino:size', 'dino:pic', 'dino:sort', 'dino:dig', 'dino:zoom', 'poke:pic', 'poke:type', 'poke:shadow', 'poke:sort', 'poke:dig', 'poke:zoom'];
  const missing = need.filter(t => !seen.has(t));
  check(!missing.length, 'alle Fragearten gespielt ' + missing.join(' '));

  // ---------- Puzzle, Memory zu zweit ----------
  await click('nav [data-v=start]'); await click('#worlds [data-w=dino]');
  await p.evaluate(() => dbPut('__progress', null)); // sonst holt der Start die Sticker aus den Quizrunden zurück
  await p.evaluate(() => { localStorage.setItem('dino-album', '["trex","stego","trice","gibtsnicht","trex"]'); localStorage.setItem('dino-gold', '["stego","trice"]'); });
  await p.reload(); await wait(1500);
  check(await p.evaluate(() => album.join() === 'trex,stego,trice'), 'Gespeicherter Fortschritt wird bereinigt');
  await click('nav [data-v=album]'); await click('[data-pz="trex"]'); await p.waitForSelector('.pzp');
  for (let i = 0; i < 9; i++) await p.evaluate(i => { const from = pz.perm.indexOf(i); if (from !== i) pzSwap(from, i); }, i);
  check(await p.evaluate(() => gold.includes('trex')), 'Puzzle gelöst gibt goldenen Rahmen');

  await click('nav [data-v=memory]'); await click('#memMode');
  const ids = await p.$$eval('.mcard img', m => m.map(c => c.dataset.img));
  const turn = () => p.$$eval('.pl', e => e.findIndex(x => x.classList.contains('turn')));
  const other = ids.findIndex(x => x !== ids[0]);
  await click('[data-mc="0"]'); await click(`[data-mc="${other}"]`); await wait(1300);
  check(await turn() === 1, 'Memory zu zweit: nach Fehlversuch ist der Panda dran');
  for (const id of new Set(ids)) for (const i of ids.map((x, i) => x === id ? i : -1).filter(i => i >= 0)) await click(`[data-mc="${i}"]`);
  check((await p.$eval('#memMsg', e => e.innerText)).includes('🐼'), 'Memory zu zweit: Sieger wird genannt');

  // ---------- Lexikon, Steckbrief, Zurück-Taste, Texte ----------
  await click('nav [data-v=lex]');
  check((await p.$$eval('.erahead h3', e => e.map(x => x.textContent))).join() === 'Trias,Jura,Kreide' && await p.$$eval('#lexGrid .card', e => e.length) === 42, 'Zeitreise zeigt alle 42 Tiere');
  await click('#lexGrid [data-d="ptera"]');
  check(await p.$$eval('#panel .sp', e => e.some(x => x.dataset.say.includes('Seine Flügel waren zusammen bis 6 m breit'))), 'Flugsaurier-Text ist richtiges Deutsch');
  await wait(800);
  check(await p.evaluate(() => DINOS.every(d => d.art && d.art.u && d.art.by && d.art.lic)), 'jedes Tier hat eine Zeichnung mit Quellenangabe');
  check(await p.$eval('#credit', e => e.textContent.startsWith('Zeichnung: ')) && await has('#bone:not([hidden]) img[src]'), 'Steckbrief zeigt Zeichnung mit Urheber und darunter das Skelett');
  await p.goBack(); await wait(200);
  check(!(await has('#sheet.on')) && await has('#v-lex.on'), 'Zurück-Taste schließt den Steckbrief');
  check(await p.evaluate(() => forSpeech('80 cm, 12 m, 5 t, 3 kg, 68 Mio. J.') === '80 Zentimeter, 12 Meter, 5 Tonnen, 3 Kilogramm, 68 Millionen Jahre'), 'Einheiten werden ausgesprochen');
  check(await p.evaluate(() => document.fonts.check('700 20px Fredoka')), 'Schrift kommt aus der App');

  // ---------- Offline: App aus dem Service Worker ----------
  const swCtx = await browser.newContext();
  await swCtx.route(u => u.hostname !== 'localhost', r => r.abort());
  const s = await swCtx.newPage();
  s.on('pageerror', e => errors.push(e.message));
  await s.goto(url);
  await s.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; });
  offline = true; server.closeAllConnections();
  await s.reload(); await s.waitForTimeout(800);
  check(await s.evaluate(() => typeof applyWorld === 'function' && document.querySelectorAll('#lexGrid .card').length > 0
    && getComputedStyle(document.querySelector('nav')).position === 'sticky'), 'App startet ohne Server (alle Dateien im Speicher)');

  check(!errors.length, 'keine Programmfehler ' + errors.join(' | '));
  await browser.close(); server.close();
  console.log(failed ? `\n${failed} FEHLER` : '\nAlles in Ordnung');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
