/* Prüft das Sichern bei Claude (ablage.js) mit einer nachgebauten Ablage und mehreren Geräten. Jedes Gerät ist ein eigenes
   Browser-Profil. Ohne Playwright wird der Test übersprungen.
   Starten im Ordner poe2:  node --test quellen/test_ablage.js */
'use strict';
const { describe, it } = require('node:test'), assert = require('node:assert'), http = require('http'), fs = require('fs'), path = require('path');
const ORT = path.join(__dirname, '..');
let chromium = null;
try { ({ chromium } = require('playwright')); } catch (e) { /* nicht vorhanden */ }
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };

/** claude.use('db') und claude.use('user') im Browser; gespeichert wird im Test (docs). */
function nachbau() {
  const schnappschuss = (docs, alt) => ({ docs: Object.entries(docs).map(([id, d]) => ({ id, exists: true, data: () => Object.freeze(d), metadata: {} })), metadata: { fromCache: !!alt, hasPendingWrites: false } });
  const db = { collection: (pfad) => ({
    doc: (id) => ({ set: async (d) => { const code = await window.ablageSetze(pfad, id, JSON.parse(JSON.stringify(d))); if (code) throw Object.assign(new Error(code), { code }); } }),
    onSnapshot(naechster, ende) { window.meldung = (docs, alt) => naechster(schnappschuss(docs, alt)); window.schluss = (code) => ende({ code }); window.ablageHole().then((x) => { if (x) window.meldung(x.docs, x.alt); }); return () => {}; },
  }) };
  window.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? { id: async () => 'u_test' } : null) };
}
async function mitGeraeten(tun) {
  const s = http.createServer((q, a) => { const f = path.join(ORT, q.url.split('?')[0] === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ORT) || !fs.existsSync(f)) { a.writeHead(404); a.end(); return; } a.writeHead(200, { 'content-type': ART[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(a); });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  const u = `http://127.0.0.1:${s.address().port}/`, b = await chromium.launch(), fehler = [], alle = new Set();
  const X = { u, docs: {}, pfade: new Set(), n: 0, code: null,
    melde: async () => { for (const g of alle) if (g.netz) await g.evaluate((d) => window.meldung && window.meldung(d), X.docs).catch(() => {}); },
    /** vorher(p) läuft vor dem ersten Öffnen, zum Beispiel für einen alten Stand im Browser. */
    async geraet(vorher, adresse) {
      const k = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }), p = await k.newPage();
      p.netz = true; alle.add(p); p.setDefaultTimeout(12000); p.on('pageerror', (e) => fehler.push(e.stack));
      await k.exposeFunction('ablageHole', () => (p.netz ? { docs: X.docs } : null));
      await k.exposeFunction('ablageSetze', async (pfad, id, d) => { if (!p.netz) return 'unavailable'; if (X.code) return X.code; X.pfade.add(pfad); X.docs[id] = d; X.n++; setTimeout(X.melde, 30); return null; });
      if (vorher) { await p.goto(u); await p.waitForSelector('.kachel'); await vorher(p); }
      await k.addInitScript(nachbau); await p.goto(u + (adresse || '')); if (adresse) await p.reload();
      await p.waitForFunction(() => APP.jetzt());
      return p;
    },
    /** Warten, bis die Ablage so aussieht. */
    async bis(f, was) { for (let n = 0; n < 160; n++) { if (f(X.docs)) return; await new Promise((r) => setTimeout(r, 50)); } assert.fail('kam nicht an: ' + was + ' ' + JSON.stringify(X.docs).slice(0, 600)); },
  };
  try { await tun(X); assert.deepEqual(fehler, []); } finally { await b.close(); s.close(); }
}
const auf = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForFunction((x) => APP.jetzt() === x && !document.querySelector('main > section:not([hidden]) progress:not([value])'), h); };
const baue = async (p, art, merken) => { await auf(p, 'craften'); await p.click(`#v-craften [data-k="${art}"]`); await p.waitForFunction(() => document.querySelector('dialog[open]') || location.hash === '#bauen'); if (await p.locator('dialog[open] [data-tu=basis]').count()) await p.click('dialog [data-tu=basis] >> nth=0'); await p.click('[data-tu=vorlage] >> nth=0'); await p.waitForSelector('.wunsch'); if (merken) { await p.click('[data-tu=rechne]'); await p.click('[data-tu=merken]', { timeout: 40000 }); } };
const liest = (p, k) => p.evaluate((x) => APP.speicher.lies(x, null), k);

describe('Sichern bei Claude', { skip: chromium ? false : 'Playwright fehlt', concurrency: 2 }, () => {

it('Ein neues Gerät hat gleich alles, offene Seiten ziehen nach', () => mitGeraeten(async (X) => {
  const a = await X.geraet();
  assert.equal(await a.locator('.neuband').count(), 0, 'beim allerersten Öffnen ist nichts neu');
  await baue(a, 'Ring'); await auf(a, 'kampagne'); await a.check('.kampagne input >> nth=0'); await a.check('.kampagne input >> nth=2');
  await a.evaluate(() => { APP.preise.setze('Chaos Orb', 7.5); APP.setze('sprache', 'en'); });
  await X.bis((d) => d.schmiede && d.schmiede.d.bau.w.length && d.kampagne && Object.keys(d.kampagne.d.kampagne.c[0].f).length === 2 && d.einstellungen && (d.einstellungen.d.preise || {})['Chaos Orb'] === 7.5 && (d.einstellungen.d.einst || {}).sprache === 'en', 'Stand vom ersten Gerät');
  assert.deepEqual([...X.pfade], ['data/users/u_test']);
  await auf(a, 'mehr'); assert.match(await a.innerText('#ablage'), /saved with Claude.*Last saved at \d\d:\d\d\./);

  // Neues Gerät: alles da, schon beim ersten Bild, und es schreibt selbst nichts
  const vorher = X.n, b = await X.geraet();
  assert.equal(await b.locator('.neuband').count(), 0); assert.match(await b.innerText('#v-craften'), /Last edited/);
  assert.equal(await b.evaluate(() => APP.preise.ex('Chaos Orb')), 7.5); assert.equal(await b.evaluate(() => APP.einst.sprache), 'en');
  await auf(b, 'kampagne'); assert.equal(await b.locator('.kampagne input:checked').count(), 2);
  await b.waitForTimeout(1500); assert.equal(X.n, vorher, 'nur öffnen schreibt nichts');

  // Beide offen: Haken und Rücknahme kommen drüben an, hin und her
  await auf(a, 'kampagne'); await b.check('.kampagne input >> nth=1'); await a.waitForFunction(() => document.querySelectorAll('.kampagne input:checked').length === 3);
  await a.uncheck('.kampagne input >> nth=0'); await b.waitForFunction(() => document.querySelectorAll('.kampagne input:checked').length === 2);
  assert.deepEqual(await liest(a, 'kampagne'), await liest(b, 'kampagne'));

  // Ein offenes Fenster und ein Eingabefeld bleiben in Ruhe
  await b.click('.kampagne .zeile >> nth=0'); await b.waitForSelector('dialog[open]'); await a.check('.kampagne input >> nth=4');
  await X.bis((d) => Object.keys(d.kampagne.d.kampagne.c[0].f).length === 3, 'dritter Haken'); await b.waitForTimeout(1200);
  assert.equal(await b.locator('dialog[open]').count(), 1); assert.equal(Object.keys((await liest(b, 'kampagne')).c[0].f).length, 2);
  await b.goBack(); await b.waitForFunction(() => document.querySelectorAll('.kampagne input:checked').length === 3);
}));

it('Laufende Begleitung geht auf dem anderen Gerät genau dort weiter', () => mitGeraeten(async (X) => {
  const a = await X.geraet(); await baue(a, 'Boots');
  await a.click('[data-tu=rechne]'); await a.waitForSelector('p.gross', { timeout: 40000 }); const preis = await a.textContent('p.gross');
  await a.click('[data-tu=begleiten]'); await a.click('#schritt .antwort >> nth=0'); await a.waitForSelector('[data-tu=rueckgaengig]:not([disabled])'); await a.waitForSelector('#schritt .antwort');
  const stand = await a.innerText('.begleiter .item'), n = (await liest(a, 'begleiter')).schritte;
  await X.bis((d) => d.schmiede && d.schmiede.d.begleiter && d.schmiede.d.begleiter.schritte === n && d.schmiede.d.plan, 'Begleitung');
  const b = await X.geraet(null, '#begleiter'); await b.waitForSelector('#schritt .antwort', { timeout: 30000 }); assert.equal(await b.innerText('.begleiter .item'), stand);
  await b.click('[data-tu=zumPlan]'); await b.waitForSelector('p.gross'); assert.equal(await b.textContent('p.gross'), preis, 'der Plan ist mitgekommen');
}));

it('Offline auf beiden Geräten geändert: nichts geht verloren', () => mitGeraeten(async (X) => {
  const ausbau = (p, stufe, fertig) => p.evaluate((x) => APP.speicher.schreib('ausbau', x), { stufe, fertig }); // Ausrüstung meines Builds
  const trage = (p, platz, t) => p.evaluate(([k, x]) => { const z = APP.speicher.lies('ausruestung', { s: {}, wo: 7 }); z.s[k] = { t: x }; APP.speicher.schreib('ausruestung', z); }, [platz, t]); // My gear
  const a = await X.geraet(); await baue(a, 'Ring', true); await ausbau(a, 0, { eins: { Boots: [0, 1] } }); await trage(a, 'helm', 'alt'); await auf(a, 'kampagne'); await a.check('.kampagne input >> nth=0');
  await X.bis((d) => d.gemerkt && d.kampagne && d.builds && d.ausruestung && d.schmiede && d.schmiede.d.bau.w.length, 'Ausgangsstand');
  const b = await X.geraet(); await b.waitForTimeout(300); a.netz = b.netz = false;
  await auf(b, 'kampagne'); await b.check('.kampagne input >> nth=1'); await ausbau(b, 0, { eins: { Boots: [0, 1], Weapon: [0, 1] } }); await trage(b, 'fuss', 'von b'); await baue(b, 'Gloves');
  await auf(a, 'kampagne'); await a.check('.kampagne input >> nth=2'); await ausbau(a, 1, { eins: { Boots: [1, 1] }, zwei: { Rings: [0, 2] } }); await trage(a, 'helm', 'von a'); await baue(a, 'Belt', true); await auf(a, 'mehr');
  await a.waitForFunction(() => /cannot be saved with Claude right now/.test(document.querySelector('#ablage').textContent)); assert.equal(X.docs.gemerkt.d.projekte.length, 1);
  // Beide wieder da: erst b, dann a (a hat zuletzt etwas geändert)
  for (const p of [b, a]) { p.netz = true; await p.reload(); await p.waitForFunction(() => APP.jetzt()); await p.waitForTimeout(2600); }
  const art = (l) => [...new Set(l.map((x) => x.b))].length;
  await X.bis((d) => Object.keys(d.kampagne.d.kampagne.c[0].f).length === 3 && art(d.gemerkt.d.projekte) === 3, 'vereinter Stand');
  await a.waitForTimeout(2500); for (const k of ['bau', 'kampagne', 'projekte', 'ausbau', 'ausruestung']) assert.deepEqual(await liest(a, k), await liest(b, k), k);
  assert.deepEqual((await liest(a, 'ausruestung')).s, { helm: { t: 'von a' }, fuss: { t: 'von b' } });
  assert.deepEqual(await liest(a, 'ausbau'), { stufe: 1, fertig: { eins: { Boots: [1, 1], Weapon: [0, 1] }, zwei: { Rings: [0, 2] } } });
  assert.equal(await a.evaluate(() => APP.C.basen[APP.bNr.get(APP.speicher.lies('bau').b)][2]), 'Belt', 'das zuletzt Bearbeitete gilt');
}));

it('Alter Stand im Browser wird übernommen, Fehler stören nicht', () => mitGeraeten(async (X) => {
  // Handy mit einem Stand aus der Zeit vor dem Sichern
  const a = await X.geraet(async (p) => { await baue(p, 'Ring', true); });
  await X.bis((d) => d.gemerkt && d.gemerkt.d.projekte.length === 1 && d.schmiede.d.bau.w.length, 'alter Stand');
  // Kaputte Einträge von woanders bringen die App nicht aus dem Tritt
  X.docs.kampagne = { v: 'x1', t: 5, d: { kampagne: 'Unsinn', fremd: 1 } }; X.docs.ueben = { v: 'x2', t: 5, d: { ueben: { b: 'Gibt es nicht', it: 3 } } }; X.docs.irgendwas = { a: 1 }; X.docs.gemerkt = { v: 'x3' }; await X.melde();
  await a.waitForFunction(() => APP.speicher.lies('projekte', null) === null); await auf(a, 'kampagne'); await a.check('.kampagne input >> nth=0'); await auf(a, 'ueben'); assert.equal(await liest(a, 'fremd'), null);
  await X.bis((d) => d.kampagne.d.kampagne.c && Object.keys(d.kampagne.d.kampagne.c[0].f).length === 1, 'Haken nach kaputtem Eintrag');
  // Nicht erlaubt: weiter nur im Browser, ohne weitere Versuche
  X.code = 'invalid_argument'; await auf(a, 'kampagne'); await a.check('.kampagne input >> nth=1'); await auf(a, 'mehr'); await a.waitForFunction(() => /only stays? in this browser/.test(document.querySelector('#ablage').textContent));
  assert.equal(Object.keys((await liest(a, 'kampagne')).c[0].f).length, 2);
  // Ohne Netz öffnet sich die App trotzdem bald und zeigt den eigenen Stand
  X.code = null; a.netz = false; await a.goto(X.u + '#kampagne'); const t0 = Date.now(); await a.reload(); await a.waitForFunction(() => APP.jetzt() && document.querySelectorAll('.kampagne input:checked').length === 2); assert.ok(Date.now() - t0 < 5000);
}));

it('Alles löschen gilt überall', () => mitGeraeten(async (X) => {
  const a = await X.geraet(); await baue(a, 'Ring', true); await auf(a, 'kampagne'); await a.check('.kampagne input >> nth=0'); await a.evaluate(() => APP.preise.setze('Chaos Orb', 7.5));
  await X.bis((d) => d.gemerkt && d.kampagne && d.einstellungen && d.einstellungen.d.preise, 'Ausgangsstand');
  const b = await X.geraet(); assert.match(await b.innerText('#v-craften'), /Saved/);
  a.netz = false; await auf(a, 'mehr'); await a.click('[data-tu=frag]'); assert.match(await a.innerText('#loeschen'), /on all devices/); await a.click('[data-tu=loesche]'); await a.waitForFunction(() => /does not work right now/.test(document.querySelector('#meldung').textContent)); assert.equal((await liest(a, 'projekte')).length, 1, 'ohne Netz bleibt alles, sonst käme es wieder');
  a.netz = true; await a.click('[data-tu=frag]'); await a.click('[data-tu=loesche]'); await a.waitForFunction(() => APP.jetzt() === 'craften');
  await X.bis((d) => ['gemerkt', 'kampagne', 'schmiede'].every((g) => !Object.keys(d[g].d).length), 'leere Ablage'); await b.waitForFunction(() => !/Saved|Last edited/.test(document.querySelector('#v-craften').innerText));
  for (const p of [a, b]) { assert.equal(await p.evaluate(() => APP.preise.eigene()['Chaos Orb']), undefined); await auf(p, 'kampagne'); assert.equal(await p.locator('.kampagne input:checked').count(), 0); assert.equal(await liest(p, 'bau'), null); }
}));
});
