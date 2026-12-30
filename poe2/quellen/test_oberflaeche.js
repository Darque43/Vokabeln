/* Spielt die Oberfläche in einem echten Browser durch (Handygröße 360 x 740). Ohne Playwright wird der Test übersprungen.
   Starten im Ordner poe2:  node --test quellen/test_oberflaeche.js
   Mit ARTEN=alle läuft jede Gegenstandsart einmal durch Planer, Begleiter und Simulator. */
'use strict';
const { test, describe, it } = require('node:test'), assert = require('node:assert'), http = require('http'), fs = require('fs'), path = require('path');
const { dateien, version, jetzt } = require('./version_setzen.js');
const ORT = path.join(__dirname, '..');
let chromium = null;
try { ({ chromium } = require('playwright')); } catch (e) { /* nicht vorhanden */ }

test('Offline-Liste: jede Datei ist da, die Prüfsumme stimmt', () => {
  for (const d of dateien) assert.ok(fs.existsSync(path.join(ORT, d)), 'fehlt: ' + d);
  for (const [, d] of fs.readFileSync(path.join(ORT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) assert.ok(dateien.includes(d), 'nicht offline verfügbar: ' + d);
  assert.equal(jetzt, version, 'sw.js ist veraltet: node quellen/version_setzen.js');
});

const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
function server() {
  const s = http.createServer((q, a) => {
    const f = path.join(ORT, q.url.split('?')[0] === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(ORT) || !fs.existsSync(f)) { a.writeHead(404); a.end(); return; }
    a.writeHead(200, { 'content-type': ART[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(a);
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok({ s, u: `http://127.0.0.1:${s.address().port}/` })));
}
/** Öffnet die App, führt tun(p, u) aus und verlangt, dass dabei kein Fehler auftritt. */
async function mitSeite(tun) {
  const { s, u } = await server(), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true })).newPage(), fehler = [];
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => fehler.push(e.stack)); p.on('requestfailed', (r) => fehler.push('nicht geladen: ' + r.url())); p.on('response', (r) => { if (r.status() >= 400) fehler.push(r.status() + ' ' + r.url()); });
  try { await p.goto(u); await p.waitForSelector('.kachel'); await tun(p, u); assert.deepEqual(fehler, []); } finally { await b.close(); s.close(); }
}
const breite = async (p, wo) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 360, 'seitlich zu breit: ' + wo);
/** Die App ist durchgehend englisch: kein deutsches Wort in Texten, Beschriftungen und Platzhaltern. */
const nurEnglisch = async (p, wo) => {
  const t = await p.evaluate(() => [document.body.innerText, ...[...document.querySelectorAll('[aria-label], [placeholder], [title]')].flatMap((e) => ['aria-label', 'placeholder', 'title'].map((a) => e.getAttribute(a) || ''))].join('\n').replace(/MIT licence/g, ''));
  const m = t.match(/.{0,40}(?:[äöüß„]|\b(?:und|oder|nicht|mit|für|der|das|dem|von|vom|zum|zur|dein\w*|ist|sind|auf|aus|ein|eine[rnms]?|kein\w*|wird|werden|noch|Gegenst\w+|W[äa]hrung|Stufe|Uhr)\b).{0,40}/i);
  assert.ok(!m, `Deutsch in ${wo}: ${m && m[0]}`);
};
const wuerfel = (saat) => () => { saat = (saat * 1103515245 + 12345) & 0x7fffffff; return saat / 0x7fffffff; };

describe('Im Browser', { skip: chromium ? false : 'Playwright fehlt', concurrency: 4 }, () => {

it('Alle Ansichten öffnen sich und passen auf ein schmales Handy', () => mitSeite(async (p) => {
  for (const h of ['craften', 'nachschlagen', 'basen', 'mods', 'waehrung', 'runen', 'unikate', 'gemmen', 'passive', 'glossar', 'rezepte', 'wissen', 'kampagne', 'baum', 'builds', 'ueben', 'mehr', 'preise', 'quellen', 'pruefen', 'neues', 'truhe', 'ausruestung', 'fragen']) {
    await p.evaluate((x) => { location.hash = x; }, h);
    await p.waitForFunction((x) => { const v = document.querySelector('main > section:not([hidden])'); return APP.jetzt() === x && v.innerText.length > (x === 'baum' ? 40 : 80) && !v.querySelector('progress:not([value])'); }, h);
    await breite(p, h); await nurEnglisch(p, h);
  }
}));

it('Bilderbögen: Zeilenzahl passt zur Datei', () => mitSeite(async (p) => {
  for (const [h, blatt] of [['basen', 'basen'], ['waehrung', 'waehrung'], ['unikate', 'unikate'], ['gemmen', 'gemmen'], ['kampagne', 'kampagne']]) {
    await p.evaluate((x) => { location.hash = x; }, h); await p.waitForSelector(`main > section:not([hidden]) .b-${blatt}`);
    const [soll, ist] = await p.evaluate(async (b) => { const i = new Image(); i.src = `bilder/${b}.webp`; await i.decode(); return [i.naturalHeight / (i.naturalWidth / 24), parseFloat(document.querySelector('main > section:not([hidden]) .b-' + b).style.backgroundSize.split(' ')[1]) / 100]; }, blatt);
    assert.equal(ist, soll, blatt);
  }
}));

it('Was ist neu: Hinweis auf der Startseite, Verlauf und Vergleich', () => mitSeite(async (p) => {
  assert.equal(await p.locator('.neuband').count(), 0, 'beim allerersten Öffnen ist nichts neu');
  const alt = async () => { await p.evaluate(() => { localStorage.setItem('poe2.gesehen', JSON.stringify('2020-01-01 Alt')); location.hash = 'craften'; }); await p.reload(); await p.waitForSelector('.neuband'); await breite(p, 'Hinweis'); };
  await alt(); await p.click('[data-tu=neuweg]'); assert.equal(await p.locator('.neuband').count(), 0);
  await p.reload(); await p.waitForSelector('.kachel'); assert.equal(await p.locator('.neuband').count(), 0, 'weggetippt bleibt weg');
  await alt(); await p.click('[data-tu=neues]'); await p.waitForFunction(() => APP.jetzt() === 'neues');
  // vierzehn erfundene Preistage
  await p.evaluate(async () => {
    await APP.daten('verlauf'); const v = POE2D.verlauf, ende = v.tage[v.tage.length - 1], n = 14, preise = {};
    for (const [k, l] of Object.entries(v.preise)) { const w = l[l.length - 1]; if (w) preise[k] = Array.from({ length: n }, (_, i) => (i === n - 1 ? w : i === n - 2 ? w * (k === 'Chaos Orb' ? 0.5 : 1) : i === 6 ? w * 2 : w * 1.1)); }
    POE2D.verlauf = { liga: v.liga, tage: Array.from({ length: n }, (_, i) => new Date(Date.parse(ende) - (n - 1 - i) * 864e5).toISOString().slice(0, 10)), preise };
    location.hash = 'mehr';
  });
  await p.waitForFunction(() => APP.jetzt() === 'mehr'); await p.evaluate(() => { location.hash = 'neues'; }); await p.waitForSelector('#n-kurs svg');
  assert.match(await p.innerText('#n-markt'), /More expensive\s+Chaos Orb[^%]*\+100/); assert.equal(await p.locator('#n-markt .zeile').count(), 1);
  await p.click('[data-tu=seit] >> nth=1'); assert.match(await p.innerText('#n-markt'), /Cheaper[\s\S]*−50/); await breite(p, 'Vergleich');
  await p.locator('#n-markt [data-tu=waehrung]').first().click(); await p.waitForSelector('dialog[open] #w-verlauf svg'); await breite(p, 'Fenster mit Verlauf');
  await p.locator('dialog[open] #w-verlauf svg').scrollIntoViewIfNeeded(); await p.locator('dialog[open] #w-verlauf svg').hover({ position: { x: 40, y: 60 } });
  await p.waitForSelector('dialog[open] .zettel:not([hidden])');
}));

it('Rezepte: was sich heute lohnt, mit Preisen und Tagen', () => mitSeite(async (p) => {
  await p.evaluate(async () => {
    await APP.daten('rezepte', 'verlauf'); const P = POE2D.preise, v = { liga: P.liga, tage: ['2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30'], preise: {} };
    const setze = (n, l) => { P.liste[n] = l[4]; v.preise[n] = l; }; POE2D.rezepte.werkbank.forEach(([z, zu]) => [z, ...zu.map((y) => y[0])].forEach((n) => { if (n in P.liste) setze(n, [10, 10, 10, 10, 10]); }));
    setze('Essence of Opulence', [50, 50, 20, 50, 50]); setze('Essence of the Body', [10, 10, 10, 10, 50]); POE2D.verlauf = v; location.hash = 'rezepte';
  });
  await p.waitForSelector('#r-lohnt .rezept'); assert.equal(await p.locator('#r-lohnt .rezept').count(), 1, 'was sich nur heute lohnt, fehlt');
  assert.match((await p.innerText('#r-lohnt .rezept')).replace(/\s+/g, ' '), /3× Lesser Essence of Opulence Essence of Opulence \+20 ex Parts 30 ex, result 50 ex\. Paid off on 4 of the last 5 days/); await breite(p, 'Rezepte');
  await p.fill('#r-suche', 'essence of the body'); await p.waitForFunction(() => !document.querySelector('#r-lohnt .rezept')); assert.match((await p.innerText('#r-liste .rezept >> nth=0')).replace(/\s+/g, ' '), /Parts 30 ex, result 50 ex/);
}));

it('Wunsch in Worten: erkennen, nachfragen, sofort rechnen', () => mitSeite(async (p, u) => {
  const feld = '#wunsch textarea', da = '#wunsch-da', tippe = async (t, warte) => { await p.fill(feld, t); await p.waitForFunction(warte, undefined, { timeout: 6000 }); await breite(p, t); };
  for (const t of ['Ring with 100 life and fire resistance', 'Ring mit 100 Leben und Feuerwiderstand']) { // Deutsch geht auch
    await p.fill(feld, ''); await tippe(t, () => /Life 100\+/.test(document.querySelector('#wunsch-da').innerText));
    assert.match(await p.innerText(da), /Ruby Ring[^]*Life 100\+[^]*Fire Resistance \d+%\+/);
  }
  // ohne Gegenstand: Die App fragt nach und setzt ihn davor
  await tippe('life and movement speed', () => document.querySelector('#wunsch-da [data-tu=wart]')); await p.click(da + ' [data-tu=wart]'); assert.equal(await p.inputValue(feld), 'Boots with life and movement speed');
  // Rüstungsart wählen, die Wahl gilt auch nach dem Neuladen
  assert.equal(await p.locator(da + ' [data-tu=war]').count(), 6); await p.click(da + ' [data-tu=war][data-a=I]'); assert.match(await p.innerText(da), /Sandals/);
  await p.reload(); await p.waitForSelector(feld); await tippe('Helmet with life and Nonsense', () => /Not understood: “Nonsense”/.test(document.querySelector('#wunsch-da').innerText));
  assert.equal(await p.getAttribute(da + ' [data-tu=war][data-a=I]', 'aria-pressed'), 'true');
  // langer Satz: Das Feld wächst mit; Unverstandenes führt ins Nachschlagen
  const h = await p.evaluate(() => document.querySelector('#wunsch textarea').offsetHeight); await tippe('Ring with life, mana, item rarity, fire resistance and also a bit of movement speed please', () => /Movement Speed does not exist here, only on: Boots/.test(document.querySelector('#wunsch-da').innerText)); assert.ok(await p.evaluate(() => document.querySelector('#wunsch textarea').offsetHeight) > h);
  await tippe('Headhunter', () => document.querySelector('#wunsch-da [data-tu=wsuche]')); await p.click('[data-tu=wsuche]'); await p.waitForFunction(() => APP.jetzt() === 'nachschlagen' && document.querySelector('#alles-suche').value === 'Headhunter');
  // Karte antippen öffnet nur den Editor, Enter rechnet sofort – und der Fortschritt ist zu sehen
  await p.goto(u + '#craften'); await p.waitForSelector(feld); await p.fill(feld, 'Ring with life'); await p.click(da + ' [data-tu=wauf]'); await p.waitForFunction(() => APP.jetzt() === 'bauen'); assert.equal(await p.locator('.wunsch').count(), 1); await p.waitForTimeout(150); assert.equal(await p.locator('#ergebnis progress').count(), 0);
  await p.evaluate(() => { location.hash = 'craften'; }); await p.waitForSelector(feld); await p.fill(feld, 'Boots with movement speed, life and three resists');
  await p.evaluate(() => { window.gesehen = 0; new MutationObserver(() => { const x = document.querySelector('#ergebnis progress'); if (x) requestAnimationFrame(function f() { if (!x.isConnected) return; const r = x.getBoundingClientRect(); if (r.top > 0 && r.bottom < innerHeight) window.gesehen++; requestAnimationFrame(f); }); }).observe(document.body, { childList: true, subtree: true }); });
  await p.press(feld, 'Enter'); await p.waitForSelector('#ergebnis .gross', { timeout: 60000 }); assert.ok(await p.evaluate(() => window.gesehen) > 3, 'der Fortschritt war im Bild');
  assert.equal(await p.locator('.wunsch').count(), 5); await p.waitForFunction(() => { const r = document.querySelector('#ergebnis').getBoundingClientRect(); return r.top > 0 && r.top < 200; });
}));

it('Kampagne: abhaken, Wahl, Summen, Filter, mehrere Charaktere', () => mitSeite(async (p, u) => {
  const auf = async () => { await p.waitForSelector('#k-liste .zeile'); }, zahl = (k) => p.innerText('#k-' + k), zu = async () => { await p.click('dialog[open] .fkopf [data-tu=zu]'); await p.waitForFunction(() => !document.querySelector('dialog[open]')); };
  await p.goto(u + '#kampagne'); await auf(); assert.equal(await p.locator('#k-liste .zeile').count(), 40); assert.equal(await zahl('zahl'), '0 of 40');
  await p.click('.kampagne input[data-id=beira]'); assert.deepEqual([await zahl('zahl'), await zahl('kalt'), await p.innerText('[data-akt="1"]')], ['1 of 40', '+10%', '1 of 7']);
  await p.click('[data-id=tasalio].zeile'); await p.click('dialog [data-tu=kwahl] >> nth=0'); assert.ok(await p.isChecked('#k-erledigt')); await breite(p, 'Wahl'); await zu();
  assert.deepEqual([await zahl('zahl'), await zahl('kalt')], ['2 of 40', '+15%']);
  await p.click('[data-id=vorana].zeile'); await p.waitForSelector('dialog .krunen li >> nth=9'); await p.click('dialog .haken'); await breite(p, 'Runen'); await zu(); assert.deepEqual([await zahl('kalt'), await zahl('feuer')], ['+20%', '+5%']);
  await p.click('[data-tu=kfilter][data-f=wille]'); assert.equal(await p.locator('#k-liste .zeile').count(), 4); await p.click('[data-tu=kfilter][data-f=offen]'); assert.equal(await p.locator('#k-liste .zeile').count(), 37);
  await p.click('.kampagne input[data-id=koenig]'); assert.equal(await p.locator('#k-liste .zeile').count(), 37, 'nichts springt beim Abhaken'); assert.match(await zahl('wille'), /^30/);
  await p.selectOption('#k-wer', 'neu'); await p.fill('#k-name', 'Hexe <2>'); await p.keyboard.press('Enter'); await p.waitForFunction(() => !document.querySelector('dialog[open]')); assert.equal(await zahl('zahl'), '0 of 40');
  await p.reload(); await auf(); assert.equal(await p.locator('#k-wer option:checked').innerText(), 'Hexe <2>'); await p.selectOption('#k-wer', '0'); assert.equal(await zahl('zahl'), '4 of 40', 'bleibt gespeichert');
  await p.selectOption('#k-wer', '1'); await p.click('[data-tu=kstift]'); await p.click('[data-tu=kfrag][data-was=weg]'); await breite(p, 'Löschen'); await p.click('[data-tu=kja]'); await p.waitForFunction(() => document.querySelectorAll('#k-wer option').length === 2); assert.equal(await zahl('zahl'), '4 of 40');
  await p.click('[data-tu=kstift]'); await p.click('[data-tu=kfrag][data-was=leer]'); await p.click('[data-tu=kja]'); await p.waitForFunction(() => document.querySelector('#k-zahl').textContent === '0 of 40');
  await p.click('[data-id=meisterbank].zeile'); await p.click('dialog [data-tu=kmehr]'); await p.waitForFunction(() => APP.jetzt() === 'rezepte' && document.querySelector('#r-liste .rezept')); assert.match(await p.innerText('.unter'), /Forgemaster/);
  await p.goto(u + '#nachschlagen'); await p.fill('#alles-suche', 'crowbell'); await p.waitForSelector('#treffer [data-tu=kampagne]'); await p.click('#treffer [data-tu=kampagne]'); await p.waitForSelector('dialog[open] .kschritte');
  await p.click('dialog [data-tu=kbegriff]'); await p.waitForFunction(() => /Weapon Set Passive Skill Points/.test([...document.querySelectorAll('dialog[open]')].pop().innerText));
}));

it('Baumkarte: Klasse wählen, suchen, Weg nehmen und zurückgeben, zu Besuch auf fremden Karten', () => mitSeite(async (p, u) => {
  const zu = () => p.waitForFunction(() => !document.querySelector('dialog[open]')), pille = () => p.innerText('#ba-pille');
  const stand = () => p.evaluate(() => { const s = POE2I.stand(), l = s.schau || s.Z; return { karte: s.K && s.K.name, n: s.genommen.size, name: s.gewaehlt < 0 ? '' : POE2V.text(s.K, s.gewaehlt, { klasse: l.k, asz: l.a })[0], k: s.Z.k, a: s.Z.a }; });
  /** Tippt auf den gewählten Knoten, dort wo er gezeichnet ist. */
  const ort = (nr) => p.evaluate((n) => { const s = POE2I.stand(), r = document.querySelector('#ba-bild').getBoundingClientRect(), i = n < 0 ? s.gewaehlt : n; return [r.left + r.width / 2 + (s.K.x[i] - s.sicht.x) * s.sicht.s, r.top + r.height / 2 + (s.K.y[i] - s.sicht.y) * s.sicht.s]; }, nr);
  await p.goto(u + '#baum'); await p.waitForFunction(() => window.POE2I && POE2I.stand().K && document.querySelector('#ba-bild')); assert.match(await pille(), /Pick your class/);
  await p.click('#ba-pille button'); await p.waitForSelector('dialog[open] .helden'); await breite(p, 'Klassen'); await nurEnglisch(p, 'Klassen'); assert.ok(await p.locator('dialog [data-tu=wer]').count() > 35);
  await p.click('dialog [data-tu=wer]:text-is("Deadeye")'); await zu(); assert.match(await pille(), /^0 of 123 points/);
  // suchen, durchblättern, nehmen
  await p.click('#ba-suche'); await p.waitForSelector('#ba-helfer:not([hidden]) button'); await breite(p, 'Vorschläge'); await p.fill('#ba-suche', 'eagle eye'); await p.waitForSelector('#ba-treffer [data-tu=naechster]'); await p.click('#ba-treffer [data-tu=naechster]');
  await p.waitForSelector('#ba-info:not([hidden]) [data-tu=nimm]'); assert.equal((await stand()).name, 'Eagle Eye'); const punkte = +(await p.innerText('#ba-info [data-tu=nimm]')).match(/\d+/)[0]; assert.ok(punkte > 3 && punkte < 40);
  await p.click('#ba-info [data-tu=nimm]'); await p.waitForSelector('#ba-info [data-tu=weg]'); assert.match(await pille(), new RegExp(`^${punkte} of 123`)); await breite(p, 'genommen');
  await p.reload(); await p.waitForFunction((n) => window.POE2I && POE2I.stand().genommen.size === n, punkte); assert.match(await pille(), new RegExp(`^${punkte} of 123`), 'bleibt gespeichert');
  await p.click('#ba-pille button'); await p.waitForSelector('dialog[open] .summen'); assert.match(await p.innerText('dialog[open]'), /Eagle Eye[^]*Everything added up[^]*Accuracy/); await breite(p, 'Überblick'); await nurEnglisch(p, 'Überblick');
  // Zeile im Überblick führt hin; ein Tipp daneben schließt, ein Tipp auf den Knoten öffnet wieder
  await p.click('dialog [data-tu=hin]:has(b:text-is("Eagle Eye"))'); await zu(); await p.waitForSelector('#ba-info [data-tu=weg]'); await p.waitForTimeout(650); const [x, y] = await ort(-1), nr = await p.evaluate(() => POE2I.stand().gewaehlt);
  await p.click('#ba-info [data-tu=infozu]'); assert.equal((await stand()).name, ''); await p.touchscreen.tap(...await ort(nr)); assert.equal((await stand()).name, 'Eagle Eye', `getippt bei ${x}, ${y}`);
  await p.click('#ba-info [data-tu=weg]'); assert.equal((await stand()).n, punkte - 1);
  // die anderen Karten
  for (const [b, karte] of [['s', 'Ranger1'], ['a', 'a'], ['g', 'g'], ['p', 'p']]) { await p.click(`[data-tu=blatt][data-v=${b}]`); await p.waitForFunction((k) => POE2I.stand().K.name === k, karte); await breite(p, b); await nurEnglisch(p, b); for (const w of ['rein', 'raus', 'alles']) await p.click(`[data-tu=${w}]`); }
  // aus dem Nachschlagen: ein Passiver einer fremden Aszendenz öffnet deren Karte nur zu Besuch
  const von = async (name) => { await p.goto(u + '#nachschlagen'); await p.fill('#alles-suche', name); await p.click(`#treffer [data-tu=passiv]:has(b:text-is("${name}"))`); await p.click('dialog[open] [data-tu=aufkarte]'); await p.waitForFunction((n) => { const s = window.POE2I.stand(); return APP.jetzt() === 'baum' && s.gewaehlt >= 0 && POE2D.baum.texte[s.K.text[s.gewaehlt]][0] === n; }, name); await breite(p, name); };
  await von('Altered Flesh'); assert.match(await pille(), /Infernalist\s+just looking/); assert.equal(await p.locator('#ba-info [data-tu=nimm]').count(), 0); assert.equal((await stand()).a, 'Ranger1'); await p.click('#ba-pille [data-tu=schauzu]'); assert.equal((await stand()).karte, 'p');
  await von('Chaos Inoculation'); assert.match(await pille(), new RegExp(`^${punkte - 1} of 123`)); await p.waitForSelector('#ba-info [data-tu=nimm]');
}));

it('Builds: Rangliste filtern, Seite eines Builds, Baum mit Regler, Ausrüstung craften, mein Build meldet sich', () => mitSeite(async (p, u) => {
  const ansicht = (n) => p.waitForFunction((x) => APP.jetzt() === x, n), inhalt = () => p.innerText('#b-inhalt'), n = (s) => p.locator(s).count(), alles = async (wo) => { await breite(p, wo); await nurEnglisch(p, wo); };
  await p.goto(u + '#builds'); await p.waitForSelector('#b-inhalt .tierkopf'); const anzahl = await p.evaluate(() => POE2D.builds.liste.length); assert.equal(await n('#b-inhalt .zeile'), anzahl);
  // Filter: Klasse und Ziel, zusammen auch leer
  await p.selectOption('#b-klasse', 'Monk'); const moenche = await n('#b-inhalt .zeile'); assert.ok(moenche > 0 && moenche < anzahl); assert.equal(moenche, await p.evaluate(() => POE2D.builds.liste.filter((b) => POE2D.builds.klassen.Monk.includes(b.asz)).length));
  await p.click('[data-tu=bziel][data-v=starter]'); assert.ok(await n('#b-inhalt .zeile') <= moenche); await alles('gefiltert'); await p.click('[data-tu=bziel][data-v=starter]'); await p.selectOption('#b-klasse', ''); assert.equal(await n('#b-inhalt .zeile'), anzahl);
  await p.click('[data-tu=bsicht][data-v=neu]'); assert.match(await inhalt(), /last two weeks/); await alles('Änderungen'); if (await n('[data-tu=balle]')) await p.click('[data-tu=balle]'); await p.click('[data-tu=bsicht][data-v=viel]'); assert.match(await inhalt(), /%/); await alles('meistgespielt');
  await p.click('.mehrda summary'); assert.match(await p.innerText('.mehrda'), /Maxroll/); await alles('Erklärung'); await p.click('[data-tu=bsicht][data-v=rang]');
  // Ein Build mit einer teuren Lineage-Gemme: Ihr Preis steht dabei, und die Seite sagt, was alles zusammen kostet
  const teuer = await p.evaluate(async () => { await APP.daten('gemmen'); const b = POE2D.builds.liste.find((x) => x.gemmen.some(([, l]) => l.some((s) => APP.preise.bekannt(s) > 0.2 * APP.preise.divine()))); return b ? b.id : ''; });
  if (teuer) {
    await p.evaluate((id) => { POE2X.oeffne(id); }, teuer); await ansicht('build'); await p.waitForSelector('#b-baum [data-tu=bbaum]'); assert.match((await p.locator('.bgemme .wchip small').allInnerTexts()).join(), /\d\s(?:ex|div)/);
    const kurs = await p.evaluate(() => APP.preise.divine()), summe = async () => { const m = (await p.innerText('#b-teile p.klein >> nth=0')).match(/Crafting all of it costs about ([\d.,]+)\s(ex|div)[\s\S]*Lineage supports on this page it comes to about ([\d.,]+)\s(ex|div)/), ex = (z, e) => +z.replace(/,/g, '') * (e === 'div' ? kurs : 1); assert.ok(m, 'keine Summe'); return [ex(m[1], m[2]), ex(m[3], m[4])]; };
    const [wenig, alles0] = await summe(); assert.ok(alles0 > wenig); await p.click('#b-teile [data-tu=bausbau][data-v="2"]'); const [viel, alles2] = await summe(); assert.ok(viel > wenig && alles2 > alles0); await p.click('#b-teile [data-tu=bausbau][data-v="0"]'); await alles(teuer); await p.goBack(); await ansicht('builds');
  }
  // Seite des ersten Builds
  await p.click('#b-inhalt .zeile >> nth=0'); await ansicht('build'); await p.waitForSelector('#b-baum [data-tu=bbaum]'); const name = await p.innerText('#v-builds h1'); await alles(name); const vorne = await n('#b-baum [data-tu=bpassiv]'); await p.click('[data-tu=bmehr]'); assert.ok(await n('#b-baum [data-tu=bpassiv]') > vorne);
  await p.click('#v-builds [data-tu=bgemme] >> nth=0'); await p.waitForSelector('dialog[open] [data-tu=bauf]'); assert.ok((await p.innerText('dialog[open]')).includes(name)); await alles('Gemme mit Builds'); await p.goBack(); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  // auf der Karte: Regler zurück heißt weniger Knoten, „Use it“ übernimmt trotzdem den ganzen Baum
  const stand = () => p.evaluate(() => { const s = POE2I.stand(); return { n: s.genommen.size, meins: (s.Z.p[s.Z.k] || []).length, schau: !!s.schau }; }), regler = (v) => p.evaluate((x) => { const r = document.querySelector('#ba-regler'); r.value = x; r.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  await p.click('[data-tu=bbaum][data-v=p]'); await ansicht('baum'); await p.waitForSelector('#ba-regler'); const ganz = (await stand()).n; assert.ok(ganz > 90); await alles('Baum des Builds');
  await regler(20); const wenig = (await stand()).n; assert.ok(wenig > 5 && wenig < 40, 'mit Level 20: ' + wenig); assert.match(await p.innerText('.baumstufe'), /Next: /); await regler(2); assert.ok((await stand()).n <= wenig); await alles('Regler');
  await p.click('[data-tu=blatt][data-v=s]'); await p.waitForFunction(() => /^Duelist|\d$/.test(POE2I.stand().K.name) && POE2I.stand().K.name !== 'p'); await alles('Aszendenz des Builds'); await p.click('[data-tu=schauzu]'); await ansicht('build'); assert.equal((await stand()).schau, false);
  await p.waitForSelector('#b-baum [data-tu=bpassiv]'); const passiv = await p.innerText('#b-baum [data-tu=bpassiv] b >> nth=0'); await p.click('#b-baum [data-tu=bpassiv] >> nth=0'); await ansicht('baum'); await p.waitForSelector('#ba-info:not([hidden])'); assert.ok((await p.innerText('#ba-info')).includes(passiv));
  await regler(30); await p.click('[data-tu=uebernimm]'); assert.deepEqual(await stand(), { n: ganz, meins: ganz, schau: false });
  // ein eigener Baum wird nicht einfach überschrieben
  await p.evaluate(() => { const s = POE2I.stand(), k = s.Z.k, b = POE2D.builds.liste.filter((x) => POE2V.lageVon(x.asz).klasse === k); return POE2X.oeffne(b[1].id); }); await ansicht('build'); await p.waitForSelector('#b-baum [data-tu=bbaum]'); await p.click('[data-tu=bbaum][data-v=p]'); await p.waitForSelector('[data-tu=uebernimm]');
  await p.click('[data-tu=uebernimm]'); assert.match(await p.innerText('[data-tu=uebernimm]'), /Replace yours\?/); assert.equal((await stand()).schau, true); await p.click('[data-tu=uebernimm]'); assert.equal((await stand()).schau, false);
  // mein Build: Startseite kennt seine Ausrüstung und führt zum Craften
  await p.goto(u + '#craften'); await p.waitForSelector('#c-build [data-tu=mbliste]'); await p.click('#c-build [data-tu=mbliste]'); await ansicht('builds'); await p.waitForSelector('#b-inhalt .zeile'); const letzter = await p.locator('#b-inhalt .zeile').last().locator('b').first().innerText(); await p.locator('#b-inhalt .zeile').last().click(); await ansicht('build'); await p.click('[data-tu=bmein]'); assert.match(await p.innerText('.stern'), /My build/);
  await p.click('[data-tu=bteil] >> nth=0'); await ansicht('bauen'); assert.ok(await p.evaluate(() => POE2C.P().w.length) > 0); await p.goto(u + '#craften'); await p.reload(); await p.waitForSelector('#c-build [data-tu=mbteil]'); assert.ok((await p.innerText('#c-build')).includes(letzter)); await alles('Startseite mit Build');
  // Ausrüstung: abhaken im Fenster, nach dem Craften und zurück, mit der nächsten Ausbaustufe fehlt wieder alles
  const teile = await p.evaluate(() => POE2X.meinBuild().teile.map((x) => [x[0], POE2Q.teilMal(x[0])])), offen = () => p.locator('#c-build [data-tu=mbteil]').count(), haken = async (name) => { const [, mal] = teile.find((x) => x[0] === name); for (let i = 0; i < mal; i++) await p.click('dialog[open] [data-tu=hab]'); };
  assert.equal(await offen(), teile.length); assert.match(await p.innerText('#c-build'), new RegExp(`Basic gear: ${teile.length} pieces to get, about`)); const erstes = (await p.locator('#c-build [data-tu=mbteil] >> nth=0').evaluate((x) => x.firstChild.textContent)).trim();
  await p.click('#c-build [data-tu=mbteil] >> nth=0'); await p.waitForSelector('dialog[open] .ausbau small'); assert.equal(await n('dialog[open] .summen li'), 2); await alles('Teil des Builds'); await p.click('dialog[open] .leuchte summary'); assert.ok(await n('dialog[open] [data-kopiere]') >= 2); await alles('Teil mit Suchtext');
  await haken(erstes); await p.waitForFunction(() => !document.querySelector('dialog[open]')); assert.equal(await offen(), teile.length - 1); assert.match(await p.innerText('#c-build'), new RegExp(`Basic gear: 1 of ${teile.length} done, about`));
  await p.click('#c-build [data-tu=mbauf]'); await ansicht('build'); await p.waitForSelector('#b-teile .weit'); assert.equal(await n('#b-teile .trend.hoch'), 1); await p.click('#b-teile [data-tu=bausbau][data-v="1"]'); assert.equal(await n('#b-teile .trend.hoch'), 0); assert.match(await p.innerText('#b-teile'), /Strong gear: \d pieces to get/); await alles('Strong'); await p.click('#b-teile [data-tu=bausbau][data-v="0"]');
  const zweites = teile.map((x) => x[0]).findIndex((x) => x !== erstes); await p.click(`#b-teile [data-tu=bteil] >> nth=0`); await ansicht('bauen'); await p.waitForSelector('#einkauf', { timeout: 40000 }); await p.reload(); await p.waitForSelector('#einkauf'); assert.deepEqual(await p.evaluate(() => POE2C.P().fuer), { build: await p.evaluate(() => APP.speicher.lies('build')), teil: teile[zweites][0], stufe: 0 });
  const mal = teile[zweites][1]; for (let i = 0; i < mal; i++) { await p.evaluate(() => { const P = POE2C.P(); POE2B.starte(false, { r: 2, mods: P.w.map((x, z) => ({ z, a: x.f.art === 's' ? 1 : 0, ok: true })) }); }); await p.waitForSelector('#v-craften [data-tu=haken]', { timeout: 40000 }); if (!i) await alles('fertig für meinen Build'); await p.click('#v-craften [data-tu=haken]'); }
  await ansicht('craften'); await p.waitForSelector('#c-build [data-tu=mbteil]'); assert.match(await p.innerText('#c-build'), new RegExp(`Basic gear: 2 of ${teile.length} done, about`)); assert.equal(await p.evaluate(() => APP.speicher.lies('begleiter', null)), null);
  for (let i = await offen(); i > 0; i--) { const name = (await p.locator('#c-build [data-tu=mbteil] >> nth=0').evaluate((x) => x.firstChild.textContent)).trim(); await p.click('#c-build [data-tu=mbteil] >> nth=0'); await haken(name); await p.waitForFunction(() => !document.querySelector('dialog[open]')); }
  await p.waitForSelector('#c-build [data-tu=bausbau]'); assert.match(await p.innerText('#c-build'), /Basic gear is complete[\s\S]*Go for Strong gear, about/); await alles('Basic fertig'); await p.click('#c-build [data-tu=mbauf]'); await ansicht('build'); assert.match(await p.innerText('#b-teile'), /Your Basic gear is complete/); await alles('Basic fertig, Seite');
  await p.click('#b-teile [data-tu=bteilauf] >> nth=0'); await p.click('dialog[open] [data-tu=nicht]'); assert.match(await p.innerText('#b-teile'), new RegExp(`Basic gear: ${teile.length - 1} of ${teile.length} done`));
  // schlechter geworden, dann aus der Liste gefallen
  await p.goto(u + '#craften'); await p.waitForSelector('#c-build [data-tu=mbteil]'); await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('poe2.meinbuild')); localStorage.setItem('poe2.meinbuild', JSON.stringify(Object.assign(m, { s: 'S' }))); }); await p.reload(); await p.waitForSelector('#c-build .warn'); assert.match(await p.innerText('#c-build'), /Got worse, it was S/); await alles('schlechter');
  await p.click('#c-build [data-tu=mbauf]'); await ansicht('build'); await p.waitForSelector('.kasten.warn .zeile'); assert.match(await p.innerText('.kasten.warn'), /better right now/); await alles('schlechter, Seite'); await p.evaluate(() => { location.hash = 'craften'; }); await ansicht('craften'); assert.equal(await n('#c-build .warn'), 0, 'einmal angesehen reicht');
  await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('poe2.meinbuild')); localStorage.setItem('poe2.meinbuild', JSON.stringify(Object.assign(m, { id: 'weg', n: 'Old Build' }))); }); await p.reload(); await p.waitForSelector('#c-build .warn'); assert.match(await p.innerText('#c-build'), /Old Build\s+Left the list/); await p.click('#c-build button'); await ansicht('builds'); await p.click('[data-tu=bmeinweg]'); assert.equal((await p.innerText('#b-mein')).trim(), '');
}));

it('Stash search: kopieren, selbst bauen, merken, vom Build und vom Bauplan aus', () => mitSeite(async (p, u) => {
  const ansicht = (n) => p.waitForFunction((x) => APP.jetzt() === x, n), n = (s) => p.locator(s).count(), alles = async (wo) => { await breite(p, wo); await nurEnglisch(p, wo); };
  // Ein echter Browser kopiert sofort; geht das nicht, springt die neue Art ein, und zuletzt hilft ein Fenster
  const horche = () => p.evaluate(() => { window.kopien = []; document.addEventListener('copy', () => window.kopien.push(String(document.activeElement.value))); }), letzte = () => p.evaluate(() => window.kopien[window.kopien.length - 1]);
  await p.goto(u + '#craften'); await p.click('a[href="#truhe"]'); await ansicht('truhe'); await horche(); assert.ok(await n('#v-mehr .liste [data-kopiere]') >= 6); await alles('Stash search');
  for (const t of await p.locator('[data-kopiere]').evaluateAll((l) => l.map((x) => x.dataset.kopiere))) { assert.match(t, /^"!?[^"]+"( "!?[^"]+")*$/); assert.ok(t.length <= 250); }
  await p.click('[data-kopiere] >> nth=0'); await p.waitForFunction(() => /Copied/.test(document.querySelector('#meldung').textContent)); assert.match(await letzte(), /movement speed/); assert.equal(await n('textarea.versteckt'), 0);
  // selbst bauen
  await p.selectOption('#t-art', 'Ring'); await p.click('[data-tu=tdazu]'); await p.waitForSelector('dialog[open] .haken'); await alles('Mods wählen');
  for (const t of ['maximum life', 'fire res', 'cold res', 'lightning res']) { await p.fill('#t-suche', t); await p.locator('dialog[open] .haken').filter({ hasText: /Life|Resistance/ }).first().click(); } await p.click('dialog[open] [data-tu=fertig]'); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  assert.equal(await n('#t-bau .wchip'), 4); const text = () => p.innerText('#t-bau code'), alle = await text(); assert.equal(alle.match(/"/g).length, 8); assert.match(alle, /\(3\[1-9\]\|\[4-9\]\.\)% to fire/); assert.match(await p.innerText('#t-bau'), /Life 80\+, Fire Resistance 31\+/);
  await p.click('[data-tu=tmind][data-v="2"]'); assert.notEqual(await text(), alle); assert.ok((await text()).length <= 250); await p.click('[data-tu=tab][data-v="0"]'); assert.ok(!/\d/.test(await text())); await p.click('[data-tu=tohne][data-v="1"]'); assert.match(await text(), /^"!/); await p.click('[data-tu=tohne][data-v="0"]'); await alles('eigener Suchtext');
  await p.click('#t-bau .wchip >> nth=3'); assert.equal(await n('#t-bau .wchip'), 3); await p.click('[data-tu=tmerk]'); assert.equal(await n('#t-eigene .posten'), 1); const meiner = await text(); await p.reload(); await p.waitForSelector('#t-eigene .posten'); assert.equal(await p.locator('#t-eigene [data-kopiere]').getAttribute('data-kopiere'), meiner);
  await p.click('.mehrda summary'); await alles('wie es geht'); await p.click('[data-tu=tloesch]'); assert.equal(await n('#t-eigene .posten'), 0);
  await p.evaluate(() => { document.execCommand = () => false; Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.neu = t; return window.streik ? Promise.reject(new Error('nein')) : Promise.resolve(); } } }); });
  await p.click('[data-kopiere] >> nth=1'); await p.waitForFunction(() => window.neu); assert.equal(await n('dialog[open]'), 0); await p.evaluate(() => { window.streik = 1; }); await p.click('[data-kopiere] >> nth=1'); await p.waitForSelector('dialog[open] textarea'); assert.equal(await p.inputValue('dialog[open] textarea'), await p.evaluate(() => window.neu)); await alles('von Hand kopieren'); await p.click('dialog[open] .fkopf button');
  // Karten: Suche ohne schlimme Mods
  await p.selectOption('#t-art', 'Map'); await p.click('[data-tu=tdazu]'); await p.click('dialog[open] .haken >> nth=0'); await p.click('dialog[open] .haken >> nth=5'); await p.click('dialog[open] [data-tu=fertig]'); await p.waitForSelector('#t-bau code'); assert.match(await text(), /^"![^"]+"$/); await alles('Karten');
  // vom Build aus: ein Fenster mit allen Teilen, danach stehen sie auch auf der Seite
  await p.goto(u + '#builds'); await p.waitForSelector('#b-inhalt .tierkopf'); await p.click('#b-inhalt .zeile >> nth=0'); await p.waitForSelector('[data-tu=btruhe]'); await p.click('[data-tu=btruhe]'); await p.waitForSelector('dialog[open] [data-kopiere]'); const zwei = await p.getAttribute('dialog[open] [data-kopiere] >> nth=0', 'data-kopiere'); await p.click('dialog[open] [data-tu=mind][data-v="0"]'); assert.notEqual(await p.getAttribute('dialog[open] [data-kopiere] >> nth=0', 'data-kopiere'), zwei); await alles('Build in der Truhe'); await p.click('dialog[open] .fkopf button');
  await p.click('[data-tu=bmein]'); await p.goto(u + '#truhe'); await p.waitForSelector('#t-mein [data-kopiere]'); assert.equal(await p.getAttribute('#t-mein [data-kopiere] >> nth=0', 'data-kopiere'), zwei); await alles('mein Build in der Truhe');
  // vom Bauplan und vom Begleiter aus
  await p.goto(u + '#craften'); await p.fill('#wunsch textarea', 'boots with movement speed and life'); await p.click('[data-tu=wauf]'); await ansicht('bauen'); await p.click('[data-tu=rechne]'); await p.waitForSelector('#einkauf', { timeout: 60000 }); await p.click('.leuchte summary'); assert.equal(await n('.leuchte [data-kopiere]'), 2); await alles('Suchtext im Bauplan');
  await p.click('[data-tu=begleiten]'); await p.waitForSelector('[data-leuchte]'); await p.click('[data-leuchte] summary'); assert.match(await p.innerText('[data-leuchte]'), /Movement Speed 30\+, Life \d+\+/); await p.locator('.antwort.gut').filter({ hasText: 'Movement Speed' }).click(); await p.waitForFunction(() => /1 of 2/.test(document.querySelector('#schritt').textContent)); await p.waitForSelector('[data-leuchte][open]'); assert.ok(!/ \d+\+, /.test(await p.innerText('[data-leuchte] p.klein')), 'nur noch der fehlende Mod'); await alles('Suchtext im Begleiter');
}));

it('Suche findet auf Deutsch und Englisch, Fenster lassen sich öffnen', () => mitSeite(async (p, u) => {
  await p.goto(u + '#nachschlagen');
  for (const [wort, soll] of [['göttliche', 'Divine Orb'], ['divine orb', 'Divine Orb'], ['annul', 'Orb of Annulment'], ['headhunter', 'Headhunter'], ['kopfjäger', 'Headhunter'], ['spark', 'Spark'], ['movement sp', 'Movement Speed'], ['bewegungsgeschw', 'Movement Speed'], ['chaos inoc', 'Chaos Inoculation'], ['chaosimpfung', 'Chaos Inoculation'], ['thruds macht', 'Thrud’s Might'], ['thruds might', 'Thrud’s Might'], ['desecrat', 'Desecrat']]) {
    await p.fill('#alles-suche', wort);
    await p.waitForFunction((x) => document.querySelector('#treffer').innerText.replace(/'/g, '’').includes(x), soll, { timeout: 8000 }).catch(() => assert.fail(`„${wort}“ findet „${soll}“ nicht`));
  }
  await p.fill('#alles-suche', 'life'); await p.waitForFunction(() => document.querySelectorAll('#treffer .zeile').length > 15);
  const n = await p.locator('#treffer .zeile').count();
  for (let i = 0; i < n; i++) {
    await p.locator('#treffer .zeile').nth(i).click(); await p.waitForSelector('dialog[open] .finhalt > *');
    assert.ok((await p.innerText('dialog[open]')).length > 20); await breite(p, 'Fenster ' + i); await nurEnglisch(p, 'Fenster ' + i);
    await p.goBack(); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  }
}));

/** Planer und Begleiter mit zufälligen Antworten bis „Fertig!“. */
async function crafte(p, k, rnd) {
  await p.evaluate(() => { location.hash = 'craften'; }); await p.waitForSelector('#v-craften .kachel');
  await p.click(`#v-craften [data-k="${k}"]`);
  await p.waitForFunction(() => document.querySelector('dialog[open]') || location.hash === '#bauen');
  if (await p.$('dialog[open]')) { const b = await p.$$('dialog [data-tu=basis]'); await b[Math.floor(rnd() * Math.min(b.length, 5))].click(); }
  await p.waitForSelector('#v-craften .item [data-tu=dazu]');
  const v = await p.$$('#v-craften [data-tu=vorlage]');
  if (v.length) await v[Math.floor(rnd() * v.length)].click();
  else { await p.click('[data-tu=dazu] >> nth=0'); await p.waitForSelector('dialog[open] [data-tu=auf]'); await p.click('dialog [data-tu=auf] >> nth=0'); await p.click('dialog [data-tu=wahl] >> nth=0'); }
  await p.waitForSelector('.wunsch'); await p.click('[data-tu=rechne]');
  await p.waitForSelector('p.gross', { timeout: 60000 }); await breite(p, k + ' Ergebnis'); await nurEnglisch(p, k + ' Ergebnis');
  await p.click('[data-tu=begleiten]');
  for (let s = 0; s < 80; s++) {
    await p.waitForSelector('#schritt .antwort, #schritt [data-tu=vonvorn], #schritt .fehler', { timeout: 20000 });
    if (await p.$('#schritt [data-tu=vonvorn]')) return s;
    assert.ok(!await p.$('#schritt .fehler'), k + ': ' + await p.innerText('#schritt')); if (s < 12) await nurEnglisch(p, k + ' Schritt ' + s);
    // meistens eine gute Antwort, damit es ein Ende findet
    const gute = await p.evaluate(() => [...document.querySelectorAll('#schritt .antwort')].map((x, i) => (x.className.includes('gut') ? i : -1)).filter((i) => i >= 0)), n = await p.locator('#schritt .antwort').count();
    const i = gute.length && rnd() < 0.5 ? gute[Math.floor(rnd() * gute.length)] : Math.floor(rnd() * n);
    await p.evaluate((x) => document.querySelectorAll('#schritt .antwort')[x].click(), i);
    await p.waitForTimeout(10);
  }
  return -1;
}
/** Simulator: 80 zufällige Handgriffe. Solange der Gegenstand weder verderbt noch geheiligt ist, muss immer etwas benutzbar sein. */
const simuliere = (p, k, saat) => p.evaluate(async ([art, s]) => {
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }, eins = (l) => l[Math.floor(rnd() * l.length)], pause = (ms) => new Promise((r) => setTimeout(r, ms));
  POE2U.starte(eins(POE2G.basenVon(art).slice(0, 6)), 82, ''); await pause(40);
  const el = document.querySelector('#v-ueben'), alle = (q) => [...el.querySelectorAll(q)], tu = (q) => el.querySelector(q).click();
  let benutzt = 0;
  for (let i = 0; i < 80; i++) {
    if (i % 20 === 0) await pause(1);
    if (alle('[data-tu=brunnen]').length) { eins(alle('[data-tu=brunnen], [data-tu=echo]')).click(); continue; }
    if (el.querySelector('[data-tu=umschmieden]')) { const c = alle('input[name=spur]'); if (c.length) { eins(c).click(); tu('[data-tu=umschmieden]'); } else tu('[data-tu=spurweg]'); continue; }
    const f = rnd();
    if (f < 0.04) { tu('[data-tu=neu]'); continue; }
    if (f < 0.12) { tu('[data-tu=undo]'); continue; }
    // eine zufällige Kategorie, in der gerade etwas geht
    const kat = alle('[data-tu=kat]').map((x) => x.dataset.k).sort(() => rnd() - 0.5);
    let o = [];
    for (const n of kat) { tu(`[data-tu=kat][data-k="${n}"]`); o = alle('.orb:not(.aus):not([data-tu=liste])'); if (o.length) break; }
    if (o.length) { eins(o).click(); benutzt++; } else if (/corrupted|sanctified/i.test(el.querySelector('.item').innerText)) tu('[data-tu=neu]'); else throw new Error(art + ': nichts benutzbar bei\n' + el.querySelector('.item').innerText);
  }
  return benutzt;
}, [k, saat]);

const ALLE = ['Body Armour', 'Helmet', 'Gloves', 'Boots', 'Ring', 'Amulet', 'Belt', 'TowerShield', 'Targe', 'CrestShield', 'Buckler', 'Focus', 'Quiver', 'One Hand Sword', 'One Hand Mace', 'Spear', 'Dagger', 'Wand', 'Sceptre', 'Two Hand Sword', 'Two Hand Mace', 'Warstaff', 'Staff', 'Bow', 'Crossbow', 'Talisman', 'TrapTool', 'Jewel', 'LifeFlask', 'ManaFlask', 'UtilityFlask', 'Map', 'TowerAugmentation', 'Relic'];
const arten = process.env.ARTEN === 'alle' ? ALLE : ['Helmet', 'Ring', 'Wand', 'Jewel', 'LifeFlask', 'Quiver'], TEILE = 4;
for (let t = 0; t < TEILE; t++) {
  const meine = arten.filter((_, n) => n % TEILE === t);
  it('Planen, begleiten, üben: ' + meine.join(', '), () => mitSeite(async (p) => {
    for (const [n, k] of meine.entries()) { const rnd = wuerfel(17 * t + n + 3); await crafte(p, k, rnd); assert.ok(await simuliere(p, k, 7919 * (31 * t + n + 1)) > 30, k); await breite(p, k + ' Simulator'); }
  }));
}

it('Gegenstand einlesen, weitercraften, begleiten und üben', () => mitSeite(async (p, u) => {
  await p.click('[data-tu=gpruefen]'); await p.waitForFunction(() => APP.jetzt() === 'pruefen');
  await p.click('[data-tu=gbeispiel]'); await p.waitForSelector('#g-erg .item'); await breite(p, 'geprüft');
  assert.equal(await p.locator('#g-erg .geprueft').count(), 5); assert.match(await p.innerText('#g-erg'), /T2[\s\S]*maximum Life[\s\S]*Suffixes/);
  for (const l of await p.locator('#g-erg a[href*="pathofexile.com/trade2"]').all()) { const q = JSON.parse(new URL(await l.getAttribute('href')).searchParams.get('q')); assert.ok(q.query.stats.every((x) => x.filters.length && x.filters.every((y) => y.value.min > 0))); }
  // Für welche Builds ist das etwas? Mein Build steht vorn, „Finish it“ übernimmt den Gegenstand mit den Wünschen des Builds
  assert.match(await p.innerText('#g-erg .werte'), /Elemental resistances together\s+\+64%/); await p.waitForSelector('#g-builds .posten'); assert.equal(await p.locator('#g-builds .posten').count(), 3); assert.match(await p.innerText('#g-builds'), /\d of \d wanted mods: Life/); await nurEnglisch(p, 'geprüft mit Builds'); await breite(p, 'geprüft mit Builds');
  await p.click('[data-tu=galle]'); assert.ok(await p.locator('#g-builds .posten').count() > 3); const letzter = (await p.locator('#g-builds .posten b:not(.tier)').allInnerTexts()).pop(); await p.evaluate((x) => { const b = POE2D.builds.liste.find((y) => y.name === x); APP.speicher.schreib('meinbuild', { id: b.id, n: b.name, s: 'A' }); APP.zeige(); }, letzter);
  await p.waitForSelector('#g-builds .ich'); assert.ok((await p.innerText('#g-builds .posten >> nth=0')).includes(letzter)); await p.click('#g-builds [data-tu=gbuild] >> nth=0'); await p.waitForFunction(() => APP.jetzt() === 'build'); assert.equal(await p.innerText('#v-builds h1'), letzter); await p.goBack();
  await p.waitForSelector('#g-builds [data-tu=gfertig]'); await p.click('#g-builds [data-tu=gfertig] >> nth=0'); await p.waitForFunction(() => APP.jetzt() === 'bauen'); assert.ok(await p.locator('.wunsch').count() > 1); assert.ok(await p.locator('.editor .mod.gut').count() >= 1, 'was schon passt, zählt'); await p.goBack(); await p.waitForSelector('#g-erg .geprueft');
  await p.click('#g-erg .geprueft >> nth=0'); await p.waitForSelector('dialog[open] .stufe'); await p.goBack(); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  await p.click('[data-tu=gweiter]'); await p.click('dialog [data-tu=ok]'); await p.waitForFunction(() => APP.jetzt() === 'bauen');
  assert.equal(await p.locator('.editor .mod.gut').count(), 2, 'zwei Mods des Gegenstands zählen als Wunsch');
  // Ein dritter Wunsch, damit noch etwas zu tun ist
  await p.click('[data-tu=dazu][data-a=p]'); await p.fill('dialog .suchfeld input', 'evasion'); await p.waitForTimeout(300); await p.click('dialog .modart .zeile'); await p.click('dialog .stufe >> nth=3');
  await p.click('[data-tu=rechne]'); await p.waitForSelector('#von-hier .haupt', { timeout: 40000 }); await breite(p, 'von hier aus');
  const text = await p.innerText('#von-hier'); assert.match(text, /new base/);
  await p.reload(); await p.waitForSelector('#von-hier .haupt', { timeout: 2000 }); assert.equal(await p.innerText('#von-hier'), text, 'bleibt nach dem Neuladen und muss nicht neu rechnen');
  await p.click('#von-hier [data-tu=ueben]'); await p.waitForFunction(() => APP.jetzt() === 'ueben'); assert.equal(await p.locator('.ueben .zweiseiten .mod').count(), 5);
  await p.reload(); await p.waitForSelector('.ueben .zweiseiten .mod'); assert.equal(await p.locator('.ueben .zweiseiten .mod').count(), 5, 'Simulator behält den Gegenstand');
  await p.goto(u + '#bauen'); await p.waitForSelector('#von-hier [data-tu=vonHier]'); await p.click('#von-hier [data-tu=vonHier]'); await p.waitForSelector('#schritt .antwort, #schritt [data-tu=vonvorn]'); assert.equal(await p.locator('.begleiter .item .mod.gut').count(), 2);
  // Einfügen irgendwo in der App, danach die anderen Arten von Gegenständen
  const fuege = async (t) => { await p.evaluate((x) => { const d = new DataTransfer(); d.setData('text/plain', x); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, t); await p.waitForFunction((x) => APP.jetzt() === 'pruefen' && document.querySelector('#g-text').value === x, t); };
  // Was meinem Build für die gewählte Ausbaustufe reicht, lässt sich gleich abhaken
  const stiefel = await p.evaluate(async () => { await POE2X.laden(); const b = POE2D.builds.liste.find((x) => x.teile.some((y) => y[0] === 'Boots' && /movement speed, life/.test(y[1]))); APP.speicher.schreib('meinbuild', { id: b.id, n: b.name, s: b.stufe[0] }); return b.id; });
  await fuege('Item Class: Boots\nRarity: Rare\nTest Track\nTasalian Greaves\n--------\nItem Level: 82\n--------\n25% increased Movement Speed\n+88 to maximum Life'); await p.waitForSelector('#g-builds [data-tu=ghab]'); assert.match(await p.innerText('#g-builds .posten >> nth=0'), /My build[\s\S]*2 of 3 wanted mods/); await breite(p, 'abhaken');
  await p.click('#g-builds [data-tu=ghab]'); assert.equal(await p.locator('#g-builds [data-tu=ghab]').count(), 0); assert.deepEqual(await p.evaluate((id) => APP.speicher.lies('ausbau').fertig[id], stiefel), { Boots: [0, 1] }); await p.click('#g-builds [data-tu=gfertig] >> nth=0'); await p.waitForFunction(() => APP.jetzt() === 'bauen'); await p.goBack(); await p.waitForSelector('#g-builds');
  await fuege('Item Class: Belts\nRarity: Unique\nHeadhunter\nHeavy Belt\n--------\nItem Level: 80'); await p.waitForSelector('#g-unikat [data-tu=unikat]'); await p.click('#g-unikat [data-tu=unikat]'); await p.waitForSelector('dialog[open] .item'); await p.goBack(); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  await fuege('Gegenstandsklasse: Stapelbare Währung\nSeltenheit: Währung\nGöttliche Sphäre\n--------\nStapelgröße: 1/10'); await p.waitForSelector('#g-erg [data-tu=waehrung]');
  await fuege('Gegenstandsklasse: Ringe\nSeltenheit: Selten\nQuatsch\nPhantasiering\n--------\nGegenstandsstufe: 80\n--------\n+95 zu maximalem Leben\n--------\nVerderbt'); await p.click('[data-tu=gbasis]'); await p.click('dialog [data-k="Ring"]'); await p.click('dialog [data-tu=basis] >> nth=0');
  await p.waitForSelector('#g-erg .item'); assert.match(await p.innerText('#g-erg'), /corrupted and cannot be changed any more/); assert.equal(await p.locator('[data-tu=gweiter]').count(), 0);
  await fuege('Item Class: Two Hand Swords\nRarity: Rare\nDoom Edge\nGreatsword\n--------\nQuality: +12% (augmented)\nPhysical Damage: 300-600 (augmented)\nElemental Damage: 12-24 (fire), 3-61 (lightning)\nCritical Hit Chance: 7.50%\nAttacks per Second: 1.20 (augmented)\n--------\nItem Level: 82\n--------\n148% increased Physical Damage\n24% increased Attack Speed\n+4 to Level of all Melee Skills\n--------\nCorrupted');
  await p.waitForSelector('#g-builds .posten'); assert.match(await p.innerText('#g-erg .werte'), /Damage per second\s+600\s+540 physical, 60 elemental/); assert.ok(!/With 20% quality/.test(await p.innerText('#g-erg .werte')), 'verderbt: Qualität geht nicht mehr'); assert.match(await p.innerText('#g-builds'), /Has everything it wants/); assert.equal(await p.locator('[data-tu=gfertig]').count(), 0); await nurEnglisch(p, 'Waffe geprüft'); await breite(p, 'Waffe geprüft');
  await p.click('[data-tu=gleer]'); assert.equal(await p.innerText('#g-erg'), '');
}));

it('My gear: Items merken, Widerstände, was fehlt, was zuerst ersetzen, Vergleich mit neuen Funden', () => mitSeite(async (p, u) => {
  const stueck = (art, name, basis, ...l) => `Item Class: ${art}\nRarity: Rare\n${name}\n${basis}\n--------\n${/^(Sockets|Quality)/.test(l[0]) ? l.shift() + '\n--------\n' : ''}Item Level: 82\n--------\n${l.join('\n')}`;
  const prozent = async () => (await p.locator('.widerstand b').allInnerTexts()).join(' '), nimm = (t) => p.evaluate((x) => POE2AR.nimm(x), t);
  await p.click('.bereiche a[href="#ausruestung"]'); await p.waitForFunction(() => APP.jetzt() === 'ausruestung'); assert.equal(await p.locator('.widerstand').count(), 0); assert.equal(await p.locator('[data-tu=aleer]').count(), 10);
  await p.click('[data-tu=aleer][data-p=fuss]'); assert.equal(await p.innerText('label[for=a-text]'), 'Paste the text of your boots'); assert.equal(await p.evaluate(() => document.activeElement.id), 'a-text');
  // Ins Feld eingefügt: erkannt, gespeichert, Feld wieder leer. Rückgängig geht auch.
  await p.fill('#a-text', stueck('Boots', 'Test Track', 'Sandsworn Sandals', '30% increased Movement Speed', '+72 to maximum Life', '+29% to Cold Resistance')); await p.waitForSelector('.gemerkt'); assert.match(await p.innerText('.gemerkt'), /Your boots are saved/); assert.equal(await p.inputValue('#a-text'), '');
  assert.equal(await prozent(), '−60% −31% −60% 0%'); assert.match(await p.innerText('#a-inhalt'), /7 pieces are not saved yet/); await p.click('[data-tu=azurueck]'); assert.equal(await p.locator('[data-tu=aleer]').count(), 10);
  // Anderes als getragene Items wird freundlich abgelehnt
  await p.fill('#a-text', 'Rarity: Currency\nChaos Orb\n--------\nStack Size: 3/20'); await p.waitForSelector('#a-info .fehler'); await p.fill('#a-text', 'Item Class: Jewels\nRarity: Rare\nX\nRuby\n--------\nItem Level: 80'); await p.waitForFunction(() => /only weapons, armour and jewellery/.test(document.querySelector('#a-info').textContent));
  // Einfügen irgendwo auf der Seite speichert ebenfalls
  await p.evaluate((x) => { const d = new DataTransfer(); d.setData('text/plain', x); document.activeElement.blur(); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, stueck('Boots', 'Test Track', 'Sandsworn Sandals', '30% increased Movement Speed', '+72 to maximum Life', '+29% to Cold Resistance')); assert.equal(await p.evaluate(() => APP.jetzt()), 'ausruestung');
  for (const t of [stueck('Helmets', 'Test Veil', 'Ancestral Tiara', 'Sockets: S', '+88 to maximum Life', '+41% to Fire Resistance', '+24% to Cold Resistance'), stueck('Body Armours', 'Test Shell', 'Vile Robe', 'Sockets: S S', '+36% to Fire Resistance (rune)', '+140 to maximum Life', '+38% to Lightning Resistance', '+61 to Spirit'),
    stueck('Gloves', 'Test Grip', 'Vaal Gloves', 'Sockets: S', '+41 to maximum Life', '12% increased Attack Speed'), stueck('Amulets', 'Test Noose', 'Stellar Amulet', '+90 to maximum Life', '+20% to all Elemental Resistances'), stueck('Belts', 'Test Strap', 'Heavy Belt', '+110 to maximum Life', '+36% to Cold Resistance'),
    stueck('Rings', 'Erster', 'Topaz Ring', '+28% to Lightning Resistance (implicit)', '+33% to Lightning Resistance'), stueck('Rings', 'Zweiter', 'Amethyst Ring', '+10% to Chaos Resistance (implicit)', '+95 to maximum Life', '+35% to Fire Resistance')]) await nimm(t);
  // Feuer 41+36+20+35−60 = 72, Kälte 29+24+20+36−60 = 49, Blitz 38+20+28+33−60 = 59, Chaos 10
  assert.equal(await prozent(), '72% 49% 59% 10%'); let t = await p.innerText('#a-inhalt'); assert.match(t, /How to fill them up[\s\S]*Put runes into your helmet, gloves and boots/); assert.match(t, /After that all three are full/); assert.match(t, /Life\s+636/); assert.match(t, /Pick your build/); await breite(p, 'My gear'); await nurEnglisch(p, 'My gear');
  // Der Abzug wächst mit den Akten, Belohnungen der Kampagne zählen, eingetippte Zahlen gelten auch nach einem Tausch
  await p.selectOption('#a-wo', '1'); assert.equal(await prozent(), '75% 75% 75% 10%'); await p.selectOption('#a-wo', '7'); await p.click('#a-inhalt a[href="#kampagne"]'); await p.waitForSelector('.kampagne input'); await p.check('.kampagne input >> nth=0'); await p.goBack(); await p.waitForFunction(() => APP.jetzt() === 'ausruestung'); assert.equal(await prozent(), '72% 59% 59% 10%', 'Beira gibt 10% Kälte');
  await p.click('#a-spiel summary'); await p.fill('#a-feuer', '101'); await p.fill('#a-kalt', '60'); await p.fill('#a-blitz', '-5'); await p.click('#a-zahlen button'); assert.match(await prozent(), /^75% 60% −5% /); assert.match(await p.innerText('.widerstand'), /26% spare[\s\S]*15% missing[\s\S]*80% missing/);
  // Ein dritter Ring: gefragt wird, welchen er ersetzt
  await nimm(stueck('Rings', 'Dritter', 'Ruby Ring', '+24% to Fire Resistance (implicit)', '+70 to maximum Life', '+40% to Cold Resistance')); await p.waitForSelector('dialog[open] [data-tu=hier]'); assert.equal(await p.locator('dialog [data-tu=hier]').count(), 2); await p.click('dialog [data-p=ring1]'); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  assert.match(await prozent(), /^75% 75% −66% /); await p.click('[data-tu=azurueck]'); assert.match(await prozent(), /^75% 60% −5% /); await p.click('#a-spiel summary'); await p.click('[data-tu=aohne]'); assert.ok(!/Based on the numbers/.test(await p.innerText('#a-inhalt')));
  // Mit Build: das Schlechteste zuerst, von dort zum Craften. Ein Stab statt der Waffe des Builds fällt auf.
  await p.evaluate(async () => { await POE2X.laden(); const b = POE2D.builds.liste.find((x) => x.id === 'ice-strike-invoker') || POE2D.builds.liste.find((x) => x.teile.some((y) => y[0] === 'Rings')); APP.speicher.schreib('meinbuild', { id: b.id, n: b.name, s: 'A' }); APP.zeige(); });
  await p.waitForSelector('[data-tu=aersatz]'); assert.ok(await p.locator('.posten .zeile[data-tu=aersatz]').count() >= 2); await breite(p, 'ersetzen'); await nurEnglisch(p, 'ersetzen'); await p.click('.posten .knopf[data-tu=aersatz] >> nth=0'); await p.waitForSelector('dialog[open] [data-tu=los]'); await p.goBack(); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  // Ein Teil antippen: alle Zeilen, prüfen, ablegen
  await p.click('[data-tu=ateil][data-p=hand]'); await p.waitForSelector('dialog[open] [data-tu=pruef]'); assert.match(await p.innerText('dialog'), /12% increased Attack Speed/); await nurEnglisch(p, 'Teil'); await p.click('dialog [data-tu=pruef]'); await p.waitForFunction(() => APP.jetzt() === 'pruefen'); await p.waitForSelector('#a-vergleich'); assert.match(await p.innerText('#a-vergleich'), /You wear this/);
  // Neuer Fund in der Prüfung: Unterschiede, Folgen für die Widerstände, anziehen
  await p.evaluate((x) => POE2E.setzeText(x), stueck('Gloves', 'Neuer Fund', 'Vaal Gloves', 'Sockets: S', '+78 to maximum Life', '16% increased Attack Speed', '+30% to Lightning Resistance')); t = await p.innerText('#a-vergleich'); assert.match(t, /Better in every value that differs/); assert.match(t, /Life\s+37\s+better\s+41 → 78/); assert.match(t, /Lightning Resistance\s+30%\s+better/); assert.match(t, /Your resistances with it: lightning/); await breite(p, 'Vergleich'); await nurEnglisch(p, 'Vergleich');
  await p.click('[data-tu=atragen]'); assert.match(await p.innerText('#a-vergleich'), /You wear this/); await p.evaluate((x) => POE2E.setzeText(x), stueck('Rings', 'Vierter', 'Ruby Ring', '+24% to Fire Resistance (implicit)', '+30 to maximum Mana')); assert.equal(await p.locator('[data-tu=agegen]').count(), 2); await p.click('[data-tu=agegen][aria-pressed=false]'); assert.equal(await p.locator('[data-tu=agegen][aria-pressed=true]').count(), 1);
  await p.evaluate(() => POE2E.setzeText('Item Class: Boots\nRarity: Unique\nWanderlust\nWrapped Sandals\n--------\nItem Level: 20\n--------\n20% increased Movement Speed')); await p.waitForSelector('#g-unikat .zeile'); assert.match(await p.innerText('#a-vergleich'), /Worse in every value/);
  // Freies Suffix: „Add it“ übernimmt das Item in den Planer
  await nimm(stueck('Helmets', 'Schwach', 'Ancestral Tiara', 'Sockets: S', '+88 to maximum Life')); await p.goto(u + '#ausruestung'); await p.waitForSelector('[data-tu=asuffix]', { timeout: 4000 }); await p.click('[data-tu=asuffix] >> nth=0'); await p.waitForFunction(() => APP.jetzt() === 'bauen'); assert.ok(await p.locator('.wunsch').count() >= 1); await p.goBack(); await p.waitForFunction(() => APP.jetzt() === 'ausruestung');
  await p.reload(); await p.waitForSelector('.widerstand'); assert.equal(await p.locator('[data-tu=ateil]').count(), 8); await p.click('[data-tu=ateil][data-p=guertel]'); await p.click('dialog [data-tu=ab]'); assert.equal(await p.locator('[data-tu=ateil]').count(), 7); assert.equal(await p.evaluate(() => APP.speicher.lies('ausruestung').s.guertel), null);
  // Die Startseite sagt, was ansteht
  await p.goto(u + '#craften'); await p.waitForFunction(() => /^Missing: .*\d+% \w+ resistance$/.test((document.querySelector('#a-start') || {}).textContent)); await breite(p, 'Startseite'); await p.goto(u + '#ausruestung');
  // Kaputtes im Speicher stört nicht
  for (const x of ['Unsinn', { s: { helm: 7, brust: { t: 5 }, hand: { t: 'Quatsch' } }, wo: 'x', spiel: { wo: 'y' } }]) { await p.evaluate((y) => APP.speicher.schreib('ausruestung', y), x); await p.reload(); await p.waitForSelector('#a-text'); assert.ok(await p.locator('[data-tu=aleer]').count() >= 9); }
}));

it('Foto eines Gegenstands: Knopf erscheint nur mit Claude, Abbrechen und Fehler klappen', () => mitSeite(async (p, u) => {
  const bild = { name: 'foto.png', mimeType: 'image/png', buffer: fs.readFileSync(path.join(ORT, 'symbol-192.png')) };
  await p.goto(u + '#pruefen'); await p.waitForSelector('#g-text'); assert.equal(await p.locator('#g-datei').count(), 0);
  await p.addInitScript(() => {
    window.antwort = null; window.rufe = [];
    const s = Object.assign((t, o) => { window.rufe.push({ t, n: o.images.length, art: o.images[0].type }); return new Promise((ok, nein) => { window.antwort = { ok, nein }; o.signal.addEventListener('abort', () => nein({ code: 'aborted', message: '' })); }); }, { limits: async () => ({ images: true }) });
    window.claude = { use: async (n) => (n === 'sample' ? s : null) };
  });
  await p.reload(); await p.waitForSelector('#g-datei', { state: 'attached' }); await breite(p, 'Foto');
  await p.setInputFiles('#g-datei', bild); await p.waitForFunction(() => window.antwort && document.querySelector('#g-foto progress'));
  await p.evaluate(() => { window.antwort.ok({ text: '```\nGegenstandsklasse: Ringe\nSeltenheit: Selten\nGreifenschlinge\nAmethystring\n--------\n+95 zu maximalem Leben\n+32% zu Feuerwiderstand\n```' }); });
  await p.waitForSelector('#g-erg .item'); assert.equal(await p.locator('#g-erg .geprueft').count(), 2); assert.deepEqual((await p.evaluate(() => window.rufe)).map((r) => [r.n, r.art]), [[1, 'image/jpeg']]);
  // Abbrechen: der Knopf ist wieder da, nichts wird übernommen
  await p.evaluate(() => { window.antwort = null; }); await p.setInputFiles('#g-datei', bild); await p.waitForFunction(() => window.antwort); await p.click('[data-tu=gfotohalt]'); await p.waitForSelector('#g-datei', { state: 'attached' }); assert.equal(await p.locator('#g-erg .geprueft').count(), 2);
  for (const [tun, soll] of [['nein({ code: "rate_limited" })', /used up for now/], ['nein({ code: "not_granted" })', /permission/], ['ok({ text: "NO ITEM" })', /No item can be recognised/]]) {
    await p.evaluate(() => { window.antwort = null; }); await p.setInputFiles('#g-datei', bild); await p.waitForFunction(() => window.antwort); await p.evaluate('window.antwort.' + tun); await p.waitForFunction((x) => new RegExp(x).test(document.body.innerText), soll.source);
  }
  // My gear: mehrere Fotos auf einmal, eins nach dem anderen; Fragen dazu kommen nacheinander
  const ring = (n) => `Item Class: Rings\nRarity: Rare\n${n}\nRuby Ring\n--------\nItem Level: 80\n--------\n+${50 + n.length} to maximum Life`, bringe = async (l) => { await p.evaluate(() => { window.antwort = null; }); await p.setInputFiles('#g-datei', l.map(() => bild)); for (const n of l) { await p.waitForFunction(() => window.antwort); await p.evaluate((t) => { const a = window.antwort; window.antwort = null; a.ok({ text: t }); }, ring(n)); } await p.waitForSelector('#g-datei', { state: 'attached' }); };
  await p.goto(u + '#ausruestung'); await p.waitForSelector('#g-datei', { state: 'attached' }); await breite(p, 'Fotos'); await bringe(['Eins', 'Zwei']); assert.equal(await p.locator('[data-tu=ateil]').count(), 2);
  await bringe(['Drei', 'Vier']); await p.waitForSelector('dialog[open] [data-tu=hier]'); assert.equal(await p.locator('dialog').count(), 1); assert.match(await p.innerText('dialog'), /Drei[\s\S]*Eins[\s\S]*Zwei/); await p.click('dialog [data-p=ring1]'); await p.waitForFunction(() => /Vier[\s\S]*Drei[\s\S]*Zwei/.test(document.querySelector('dialog').innerText)); await p.click('dialog [data-p=ring2]'); await p.waitForFunction(() => !document.querySelector('dialog'));
  assert.deepEqual(await p.locator('[data-tu=ateil] b').allInnerTexts(), ['Drei', 'Vier']); await p.goto(u + '#pruefen'); await p.waitForSelector('#g-datei', { state: 'attached' });
  await p.setInputFiles('#g-datei', { name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('kein Bild') }); await p.waitForFunction(() => /cannot be opened/.test(document.body.innerText)); await p.waitForSelector('#g-datei', { state: 'attached' });
}));

it('Ask Claude: ohne Claude verborgen; schlägt nach, rechnet, verlinkt und kommt mit Fehlern zurecht', () => mitSeite(async (p, u) => {
  // Ohne Claude: kein Knopf, keine Verweise darauf, und die Seite sagt, woran es liegt
  await p.waitForTimeout(100); assert.equal(await p.locator('.kopf .fragen').isVisible(), false);
  await p.fill('#wunsch textarea', 'banana'); await p.press('#wunsch textarea', 'Enter'); await p.waitForSelector('#wunsch-da [data-tu=wfrag]', { state: 'attached' }); assert.equal(await p.locator('#wunsch-da [data-tu=wfrag]').isVisible(), false);
  await p.evaluate(() => { location.hash = 'fragen'; }); await p.waitForFunction(() => APP.jetzt() === 'fragen'); assert.match(await p.innerText('#v-fragen'), /private page/); assert.equal(await p.locator('#f-form').count(), 0);
  // Nachgestelltes Claude: Das Drehbuch sagt, welche Werkzeuge es ruft und was es antwortet
  await p.addInitScript(() => {
    window.rufe = []; window.ergebnisse = []; window.drehbuch = () => ['ok'];
    const s = Object.assign(async (input, o) => {
      window.rufe.push({ input, tools: (o.tools || []).map((t) => t.name), groesse: (o.tools || []).map((t) => [t.description.length, JSON.stringify(t.inputSchema).length]) });
      let text = '';
      for (const x of window.drehbuch(input[input.length - 1].content)) {
        await new Promise((r) => setTimeout(r, window.pause || 5));
        if (o.signal.aborted) throw { code: 'cancelled', message: '' };
        if (x.fehler) throw Object.assign({ message: '' }, x.fehler);
        if (typeof x === 'string') { text += (text ? '\n\n' : '') + x; o.onText({ text, delta: x }); continue; }
        window.ergebnisse.push(...await Promise.all(x.tu.map(async ([n, d]) => { try { return await o.tools.find((t) => t.name === n).execute(d, { signal: new AbortController().signal }); } catch (e) { return 'Error: ' + e.message; } })));
      }
      return { text, truncated: false };
    }, { limits: async () => (/ohnewerkzeug/.test(location.search) ? { maxPromptBytes: 262144 } : { maxPromptBytes: 262144, tools: { maxCount: 16 } }) });
    window.claude = { use: async (n) => (n === 'sample' ? s : null) };
  });
  const auf = async (x) => { await p.goto(u + x); await p.waitForSelector('html.mitclaude'); }, fertig = (n) => p.waitForFunction((x) => APP.speicher.lies('fragen', []).length === x && document.querySelector('#v-fragen .gespraech:last-of-type') && !document.querySelector('#f-lauf'), n, { timeout: 40000 });
  const buch = (...l) => p.evaluate((x) => { window.drehbuch = () => x; }, l), stelle = async (t) => { await p.fill('#f-text', t); await p.click('#f-form .haupt'); }, antwort = () => p.innerText('.gespraech >> nth=-1'), ruf = () => p.evaluate(() => window.rufe[window.rufe.length - 1]);
  await auf('?1#craften'); await p.waitForSelector('.kachel'); assert.equal(await p.locator('.kopf .fragen').isVisible(), true); await breite(p, 'Kopf mit Ask Claude');
  await p.click('.kopf .fragen'); await p.waitForSelector('#f-form'); assert.equal(await p.locator('[data-tu=fvor]').count(), 4); await breite(p, 'Ask Claude'); await nurEnglisch(p, 'Ask Claude');
  // Alle Werkzeuge auf einmal, dann eine Antwort mit Namen, Listen und etwas, das kein HTML werden darf
  await buch({ tu: [['look_up', { names: ['Omen of Whittling', 'chaos orbs', 'qqqzzz'] }], ['item_mods', { item: 'ring', search: 'fire resistance' }], ['item_mods', { item: 'banana' }], ['craft_plan', { wish: 'ring with life 80+ and fire resistance 30+' }], ['craft_plan', { wish: 'life and movement speed' }], ['build', { name: 'xyz' }], ['check_item', { text: 'Item Class: Rings\nRarity: Rare\nGale Loop\nSapphire Ring\n--------\nItem Level: 80\n--------\n+95 to maximum Life\n+32% to Fire Resistance' }], ['check_item', { text: 'hello' }]] },
    'Use an **Omen of Whittling** with a **Chaos Orb**.\n\n- first **Not A Real Name**\n- then <img src=x onerror=alert(1)>\n\n1. one\n2. two');
  await stelle('What is an Omen of Whittling good for?'); await fertig(1);
  const [nach, mods, banane, plan, ohne, build, stueck, kein] = await p.evaluate(() => window.ergebnisse);
  assert.match(nach, /\* Omen of Whittling \([^)]*\), price [\d.]+\s(ex|div)/); assert.match(nach, /\* Chaos Orb \(/); assert.match(nach, /“qqqzzz”: nothing found/); assert.match(mods, /- Suffix: T1 \+\(\d+-\d+\)% to Fire Resistance \(mod level \d+, [\d.]+% per roll/); assert.match(banane, /^Error: “banana” is not an item type[\s\S]*Rings/);
  assert.match(plan, /Base: Ruby Ring[\s\S]*Target mods: Life \d+\+ \(T\d\), Fire Resistance \d+%\+ \(T\d\)[\s\S]*Cost: [\d.]+\s(ex|div) on average[\s\S]*White base: use/); assert.match(ohne, /^Error: Name the item type[\s\S]*Boots/); assert.match(build, /^Error: There is no build[\s\S]*Deadeye/); assert.match(stueck, /\+95 to maximum Life \(T\d+ of \d+ tiers/); assert.match(kein, /^Error: This is not the text/);
  const r = await ruf(); assert.deepEqual(r.tools, ['look_up', 'item_mods', 'craft_plan', 'build', 'check_item']); for (const [a, b] of r.groesse) assert.ok(a <= 1024 && b <= 4096, 'Beschreibung zu lang');
  assert.deepEqual(r.input.map((x) => x.role), ['user', 'user']); assert.match(r.input[0].content, /All builds in the ranking[\s\S]*Deadeye/); assert.doesNotMatch(r.input[0].content, /undefined|NaN|\[object/); assert.ok(JSON.stringify(r.input).length < 60000, 'zu viel Text für eine Frage');
  const z = (s) => p.locator('.gespraech .artikel ' + s).count(); assert.equal(await z('img'), 0); assert.equal(await z('.link'), 2); assert.equal(await z('b'), 1); assert.equal(await z('ol li'), 2); assert.match(await antwort(), /then <img src=x/); await breite(p, 'Antwort'); await nurEnglisch(p, 'Antwort');
  // Namen öffnen ihr Fenster, der Plan öffnet sich fertig gerechnet, das Gespräch bleibt auch nach dem Neuladen
  await p.click('.gespraech .artikel .link >> nth=0'); await p.waitForSelector('dialog[open]'); assert.match(await p.innerText('dialog[open]'), /Omen of Whittling/); await p.goBack(); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  assert.equal(await p.locator('[data-tu=fplan]').count(), 1); await p.click('[data-tu=fplan]'); await p.waitForFunction(() => APP.jetzt() === 'bauen'); await p.waitForSelector('p.gross', { timeout: 40000 }); assert.match(await p.innerText('main > section:not([hidden])'), /Ruby Ring/);
  await auf('?2#fragen'); await p.waitForSelector('.gespraech .link'); assert.match(await antwort(), /What is an Omen of Whittling good for\?[\s\S]*Chaos Orb/);
  // Frage aus dem Plan heraus: Claude bekommt den Plan und das bisherige Gespräch
  await p.evaluate(() => { location.hash = 'bauen'; }); await p.waitForSelector('p.gross', { timeout: 40000 }); await p.click('.kopf .fragen'); await buch('It costs **a lot**.'); await p.click('[data-tu=fvor] >> nth=0'); await fertig(2);
  const zwei = await ruf(); assert.deepEqual(zwei.input.map((x) => x.role), ['user', 'user', 'assistant', 'user']); assert.match(zwei.input[0].content, /The plan I have open in the app:\nBase: Ruby Ring[\s\S]*White base: use/);
  // Anhalten, Fehler, noch einmal
  await p.evaluate(() => { window.pause = 400; }); await buch('never', 'shown'); await stelle('Third question'); await p.waitForSelector('#f-lauf progress'); await p.click('[data-tu=fhalt]'); await fertig(3); assert.match(await antwort(), /Stopped\./);
  await p.evaluate(() => { window.pause = 5; }); await buch({ fehler: { code: 'rate_limited', reason: 'usage_limit' } }); await p.click('[data-tu=fnochmal]'); await p.waitForFunction(() => /used up for now/.test(document.querySelector('#v-fragen').innerText)); assert.equal((await ruf()).input.length, 6, 'die angehaltene Frage zählt nicht als Vorgeschichte');
  await buch('Now it works.'); await p.click('[data-tu=fnochmal]'); await p.waitForFunction(() => /Now it works/.test(document.querySelector('#v-fragen').innerText)); assert.equal(await p.locator('.gespraech').count(), 3); assert.equal(await p.locator('[data-tu=fnochmal]').count(), 0);
  // Eine Antwort, während man woanders ist, meldet sich; ein kopierter Gegenstand wird gleich mitgeprüft
  await p.evaluate(() => { window.pause = 300; }); await buch('Good ring.'); await stelle('Is this good?\nItem Class: Rings\nRarity: Rare\nGale Loop\nSapphire Ring\n--------\nItem Level: 80\n--------\n+95 to maximum Life'); await p.waitForSelector('#f-lauf'); await p.evaluate(() => { location.hash = 'wissen'; }); await p.waitForFunction(() => /Claude has answered your question/.test(document.body.innerText)); assert.match((await ruf()).input.pop().content, /What the app found for this question:[\s\S]*\+95 to maximum Life \(T/);
  // Jeder Eintrag der App lässt sich für Claude in Worte fassen, ohne Lücken und ohne HTML
  assert.deepEqual(await p.evaluate(async () => { await POE2Z.daten(); const aus = []; for (const k of Object.keys(POE2N.BEREICHE)) if (k !== 'rezepte') for (const [x] of POE2N.verzeichnis(k)) { const t = POE2N.inWorten(k, x).join('\n'); if (!t || /undefined|NaN|\[object|<\/|<(?:b|i|p|br|button|li|span)[ >]/.test(t)) aus.push(k + ': ' + t.slice(0, 120)); } return aus; }), []);
  // Ohne Werkzeuge schlägt die App selbst nach
  await auf('?ohnewerkzeug#fragen'); await buch('Fine.'); await stelle('What does an Exalted Orb do?'); await fertig(5); const ow = await ruf(); assert.deepEqual(ow.tools, []); assert.match(ow.input[ow.input.length - 1].content, /What the app found[\s\S]*Exalted Orb \(/);
  // Neues Gespräch und „Alles löschen“ räumen auf
  await p.click('[data-tu=fneu]'); assert.equal(await p.locator('.gespraech').count(), 0); assert.equal(await p.evaluate(() => localStorage.getItem('poe2.fragen')), null);
  await buch('Bye.'); await stelle('One more'); await fertig(1); await p.evaluate(() => { location.hash = 'mehr'; }); await p.click('[data-tu=frag]'); await p.click('[data-tu=loesche]'); await p.waitForFunction(() => APP.jetzt() === 'craften'); assert.equal(await p.evaluate(() => localStorage.getItem('poe2.fragen')), null); await p.click('.kopf .fragen'); await p.waitForSelector('#f-form'); assert.equal(await p.locator('.gespraech').count(), 0);
  // Nicht verstanden: der Wunsch geht direkt an Claude; ohne Erlaubnis verschwindet alles wieder
  await p.evaluate(() => { location.hash = 'craften'; }); await buch({ fehler: { code: 'not_granted' } }); await p.fill('#wunsch textarea', 'banana'); await p.press('#wunsch textarea', 'Enter'); await p.click('#wunsch-da [data-tu=wfrag]'); await p.waitForFunction(() => /was not allowed/.test(document.querySelector('#v-fragen').innerText));
  assert.equal(await p.locator('.kopf .fragen').isVisible(), false); assert.equal(await p.locator('#f-form').count(), 0); assert.match(await antwort(), /banana/);
}));

it('Bauplan: halbfertig kaufen, Wege vergleichen, sicher einkaufen, umschmieden', () => mitSeite(async (p) => {
  await p.fill('#wunsch textarea', 'Vile Robe item level 64 with life t5, fire resistance t4 and cold resistance t4'); await p.click('#wunsch-da .haupt'); await p.waitForSelector('p.gross', { timeout: 40000 });
  // Halbfertig kaufen: Seltenheit, Basis und Höchstpreis stehen in der Suche, bei „alles außer einem“ auch der freie Platz
  const suchen = await p.evaluate(() => [...document.querySelectorAll('#kaufen .liste .posten')].map((x) => ({ t: x.innerText, q: JSON.parse(new URL(x.querySelector('a').href).searchParams.get('q')).query })));
  assert.ok(suchen.length >= 3, suchen.length + ' Vorschläge');
  for (const { t, q } of suchen) {
    const wert = +t.match(/worth up to ([\d.,]+)\sex/)[1].replace(',', ''), selten = /^Rare/.test(t), f = q.stats.flatMap((x) => x.filters);
    assert.equal(q.type, 'Vile Robe'); assert.equal(q.filters.type_filters.filters.rarity.option, selten ? 'rare' : 'magic'); assert.ok(q.filters.type_filters.filters.ilvl.min > 1);
    assert.ok(Math.abs(q.filters.trade_filters.filters.price.max - wert) <= 1 + 0.05 * wert, t); assert.equal(f.some((x) => /number_of_empty_(prefix|suffix)_mods/.test(x.id)), selten); assert.ok(f.length >= 1);
  }
  // Wege und Stufen: füllen sich von selbst, „Apply“ übernimmt und rechnet neu
  await p.waitForFunction(() => !/…/.test(document.querySelector('#anpassen').innerText), null, { timeout: 60000 }); await breite(p, 'Vergleich'); await nurEnglisch(p, 'Vergleich');
  const kosten = await p.evaluate(() => [...document.querySelectorAll('#wege small')].map((x) => parseFloat(x.innerText)));
  assert.equal(kosten.length, 3); assert.ok(kosten[0] <= kosten[2] * 1.05, 'günstig ist nicht teurer als wenige Klicks: ' + kosten); assert.equal(await p.locator('#leiter .gewaehlt').count(), 1);
  const vor = parseFloat(await p.innerText('p.gross')); await p.click('#leiter [data-tu=stufen] >> nth=-1'); await p.waitForFunction((v) => { const x = document.querySelector('p.gross'); return x && parseFloat(x.innerText) < v; }, vor, { timeout: 40000 });
  // Einkauf für 9 von 10 Versuchen: ganze Mengen und mehr als im Schnitt
  const summe = () => p.evaluate(() => [...document.querySelectorAll('#einkauf .betrag')].reduce((s, x) => s + (parseFloat(x.innerText) || 0), 0)), schnitt = await summe();
  await p.click('[data-tu=vorrat][data-v="1"]'); assert.ok(await summe() > schnitt); assert.match(await p.innerText('#einkauf'), /in total/); assert.ok(!/one in/.test(await p.innerText('#einkauf'))); await breite(p, 'Einkauf'); await nurEnglisch(p, 'Einkauf');
  // Begleitung beim Umschmieden: zwei Suffixe markieren, der Widerstand bleibt; beide neuen Mods sind danach fest
  await p.evaluate(() => { location.hash = 'craften'; }); await p.fill('#wunsch textarea', 'Vile Robe item level 64 with life t5, fire resistance t4 and cold resistance t4'); await p.click('#wunsch-da .haupt'); await p.waitForSelector('p.gross', { timeout: 40000 });
  await p.evaluate(() => POE2B.starte(false, { r: 2, mods: [{ a: 0, z: 0, ok: true }, { a: 1, z: -1, res: true }, { a: 1, z: -1 }, { a: 1, z: -1 }] })); await p.waitForSelector('#schritt .antwort');
  const schritt = await p.innerText('#schritt'); assert.match(schritt, /Scarlet Hide × 2/); assert.match(schritt, /Mark Other suffix × 2\. Leave Other elemental resistance as it is/); assert.match(schritt, /risk that you need a new base/); await breite(p, 'Umschmieden'); await nurEnglisch(p, 'Umschmieden');
  await p.click('#frage .antwort:has-text("Fire Resistance") >> nth=0'); await p.waitForFunction(() => /And the second one/.test(document.querySelector('#frage').innerText)); await p.click('#frage .antwort:has-text("Other suffix")');
  await p.waitForFunction(() => /Chilling Flux/.test(document.querySelector('#schritt').innerText)); assert.match(await p.innerText('#schritt'), /Then it is done/);
  assert.equal((await p.innerText('.begleiter .item')).match(/fractured/g).length, 2); assert.ok(Math.abs(await p.evaluate(() => APP.speicher.lies('begleiter').kosten - 2 * APP.preise.ex('Scarlet Hide'))) < 1e-9);
}));

it('Nach dem Tippen in ein Feld genügt ein Tipp, Seitenwechsel dabei stört nicht', () => mitSeite(async (p, u) => {
  const tippe = async (feld, wert) => { await p.waitForSelector(feld); await p.locator(feld).focus(); await p.keyboard.press('Control+A'); await p.keyboard.type(wert); };
  const drauf = async (sel) => { const e = p.locator(sel).first(); await e.evaluate((x) => x.scrollIntoView({ block: 'center' })); const q = await e.boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); };
  await p.click('#v-craften [data-k="Ring"]'); await p.click('dialog [data-tu=basis] >> nth=0'); await p.click('[data-tu=vorlage] >> nth=0'); await p.waitForSelector('.wunsch');
  // Die Änderung zeichnet die Seite neu, der angetippte Knopf wirkt trotzdem und kennt den neuen Wert
  const n = await p.locator('.wunsch').count(); await tippe('#f-ilvl', '79'); await drauf('.wunsch [data-tu=weg]'); await p.waitForFunction((x) => document.querySelectorAll('.wunsch').length === x - 1, n); assert.equal(await p.evaluate(() => APP.speicher.lies('bau').ilvl), 79);
  await tippe('#f-ilvl', '80'); await drauf('[data-tu=rechne]'); await p.waitForSelector('.rechnet, p.gross'); assert.equal(await p.evaluate(() => APP.speicher.lies('bau').ilvl), 80);
  // Mitten im Tippen die Seite wechseln, zurückgehen, neu laden: der Wert bleibt, nichts bricht ab
  await p.goto(u + '#craften'); await p.evaluate(() => APP.speicher.schreib('plan', null)); await p.goto(u + '#bauen'); await tippe('#f-ilvl', '78'); await p.evaluate(() => { location.hash = 'waehrung'; }); await p.waitForFunction(() => APP.jetzt() === 'waehrung' && document.querySelector('#v-nachschlagen').innerText.length > 200); assert.equal(await p.evaluate(() => APP.speicher.lies('bau').ilvl), 78);
  // Aszendenz-Karte ohne gewählte Klasse, nachdem eine andere Karte offen war
  await p.goto(u + '#baum'); await p.waitForSelector('#ba-bild'); await p.click('[data-tu=blatt][data-v=s]'); await p.waitForSelector('.baumleer'); await p.setViewportSize({ width: 360, height: 700 }); await p.waitForTimeout(200); await p.locator('#ba-bild').focus(); await p.keyboard.press('Enter'); assert.equal(await p.locator('.baumknoepfe:visible').count(), 0);
}));

it('Zurück-Taste, Neuladen und eigene Preise', () => mitSeite(async (p, u) => {
  await p.click('[data-k="Boots"]'); await p.waitForSelector('dialog[open]'); await p.goBack(); await p.waitForFunction(() => !document.querySelector('dialog[open]'));
  await p.click('[data-k="Boots"]'); await p.click('dialog [data-tu=basis] >> nth=0'); await p.waitForFunction(() => location.hash === '#bauen');
  await p.click('[data-tu=vorlage] >> nth=0'); await p.click('[data-tu=rechne]'); await p.waitForSelector('p.gross', { timeout: 40000 });
  const vor = await p.textContent('p.gross');
  for (const l of await p.locator('a[href*="pathofexile.com/trade2"]').all()) { const q = JSON.parse(new URL(await l.getAttribute('href')).searchParams.get('q')); assert.ok(q.query.type || q.query.stats[0].filters.length); assert.equal(await l.getAttribute('target'), '_blank'); }
  assert.equal(await p.locator('a[href*="pathofexile.com/trade2"]').count() - await p.locator('#kaufen .liste a').count(), 3, 'Handel: weiße Basis, alle Basen, nur diese Basis');
  await p.fill('#f-budget', '0,01'); assert.match(await p.textContent('#budget-text'), /Almost never/); await p.fill('#f-budget', '99999999'); assert.match(await p.textContent('#budget-text'), /Almost always/);
  await p.fill('#f-budget', (await p.evaluate(() => POE2C.P().plan.probe.median / (document.querySelector('[data-tu=budgetEinheit]').textContent === 'div' ? APP.preise.divine() : 1))).toFixed(2).replace('.', ',')); assert.match(await p.textContent('#budget-text'), /about (4[89]|5[0-2]) out of 100/);
  for (const e of await p.locator('.etappe').all()) { const t = await e.textContent(); if (/^(White base|(Magic|Rare), no target mod yet)/.test(t)) assert.ok(!/another target mod|more target mods/.test(t), 'Ohne Treffer gibt es keinen „weiteren“ Wunsch-Mod: ' + t); }
  await p.reload(); await p.waitForSelector('p.gross'); assert.equal(await p.textContent('p.gross'), vor, 'Plan bleibt nach dem Neuladen');
  await p.click('[data-tu=begleiten]'); await p.waitForSelector('#schritt .antwort'); await p.click('#schritt .antwort >> nth=0'); await p.waitForSelector('[data-tu=rueckgaengig]:not([disabled])'); await p.waitForSelector('#schritt .antwort');
  const stand = await p.innerText('.begleiter .item');
  await p.reload(); await p.waitForSelector('#schritt .antwort', { timeout: 20000 }); assert.equal(await p.innerText('.begleiter .item'), stand, 'Begleitung bleibt nach dem Neuladen');
  // Neue Preise seit dem Rechnen: Hinweis, Plan bleibt stehen, neu rechnen räumt ihn weg
  await p.evaluate(() => { const g = APP.speicher.lies('plan'); g.stand = '2026-12-01T00:00:00Z'; APP.speicher.schreib('plan', g); });
  await p.goto(u + '#bauen'); await p.reload(); await p.waitForSelector('p.gross'); await p.click('.preis .hinweis [data-tu=rechne]'); await p.waitForFunction(() => document.querySelector('p.gross') && !document.querySelector('.preis .hinweis'), null, { timeout: 40000 });
  await p.goto(u + '#preise'); await p.fill('#p-suche', 'chaos orb'); await p.waitForSelector('[data-preis="Chaos Orb"]'); await p.fill('[data-preis="Chaos Orb"]', '7,5'); await p.press('[data-preis="Chaos Orb"]', 'Tab');
  await p.reload(); assert.equal(await p.evaluate(() => APP.preise.ex('Chaos Orb')), 7.5);
}));
});
