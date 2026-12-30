/* Prüft die fertig gebauten Daten: Preise, Unikate, Währungen. Wichtig nach jedem Holen neuer Preise oder Spieldaten.
   Starten:  node --test poe2/quellen/test_daten.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { R, C } = require('./hilfe.js'), F = require('./fortschreiben.js'), ORT = path.join(__dirname, '..');
for (const d of ['waehrung', 'unikate', 'gemmen', 'glossar', 'passive', 'rezepte', 'handel', 'kampagne', 'neues', 'verlauf']) require(`../daten/${d}.js`);
require('../rechner.js');
const D = globalThis.POE2D, P = D.preise, preis = globalThis.POE2W.preis;
const waehrung = new Set(D.waehrung.liste.map((x) => x[0]).concat(D.waehrung.runen.map((x) => x[0]))), gemmen = new Set(D.gemmen.map((x) => x[0])), unikate = new Set(D.unikate.map((x) => x[0]));

test('Preise: Form, Datum und bekannte Namen', () => {
  assert.ok(Date.parse(P.stand) > Date.parse('2026-12-01') && Date.parse(P.stand) < Date.now() + 864e5, 'Stand: ' + P.stand);
  assert.ok(P.liga && P.divine > 1 && P.divine < 1e5, `Liga ${P.liga}, Göttliche Sphäre ${P.divine}`);
  assert.equal(P.liste['Divine Orb'], P.divine); assert.equal(P.liste['Exalted Orb'], 1);
  for (const l of [P.liste, P.alt.liste]) for (const [n, ex] of Object.entries(l)) { assert.ok(waehrung.has(n) || gemmen.has(n), 'unbekannt: ' + n); assert.ok(ex > 0 && Number.isFinite(ex), n); }
  for (const n of Object.keys(P.alt.liste)) assert.ok(!(n in P.liste), 'doppelt: ' + n);
  assert.ok(Object.keys(P.liste).length > 300, 'zu wenige Preise');
  for (const [n, l] of Object.entries(P.unikate)) {
    assert.ok(unikate.has(n), 'unbekanntes Unikat: ' + n);
    l.forEach(([b, ex, m], x) => { assert.ok(b && ex > 0 && m > 0, n); assert.ok(!x || l[x - 1][2] >= m, n + ': häufigste Fassung zuerst'); });
  }
  assert.ok(P.basis > 0); for (const [r, ex] of P.schaetzung) assert.ok(r instanceof RegExp && ex > 0);
});
test('Preise der wichtigsten Währungen sind bekannt und stimmen in der Größenordnung', () => {
  for (const n of ['Orb of Transmutation', 'Orb of Augmentation', 'Regal Orb', 'Orb of Alchemy', 'Chaos Orb', 'Vaal Orb', 'Orb of Annulment', 'Greater Exalted Orb', 'Perfect Exalted Orb', 'Fracturing Orb', 'Greater Essence of the Body', 'Flesh Catalyst', 'Omen of Whittling', 'Preserved Rib']) assert.equal(preis(n).art, 'liste', n);
  for (const [klein, gross] of [['Orb of Transmutation', 'Chaos Orb'], ['Exalted Orb', 'Divine Orb'], ['Orb of Augmentation', 'Orb of Annulment'], ['Greater Exalted Orb', 'Perfect Exalted Orb']]) assert.ok(preis(klein).ex < preis(gross).ex, `${klein} teurer als ${gross}`);
  assert.equal(preis('Chaos Orb', { 'Chaos Orb': 7 }).ex, 7);
  assert.equal(preis('Preserved Vertebrae').art, 'Preserved Vertebrae' in P.liste ? 'liste' : 'alt');
  assert.equal(preis('Gibt es nicht').art, 'geschaetzt');
});
test('Preisverlauf: neuer Tag, zweiter Lauf am selben Tag, Lücken, neue Liga', () => {
  const { verlaufWeiter: weiter } = F;
  const a = weiter(null, 'Eins', '2026-12-26', { Chaos: 14, 'Exalted Orb': 1 });
  assert.deepEqual(a, { liga: 'Eins', tage: ['2026-12-26'], preise: { Chaos: [14] } });
  assert.deepEqual(weiter(a, 'Eins', '2026-12-26', { Chaos: 15 }).preise, { Chaos: [15] });
  const b = weiter(a, 'Eins', '2026-12-28', { Rune: 3 });
  assert.deepEqual(b, { liga: 'Eins', tage: ['2026-12-26', '2026-12-28'], preise: { Chaos: [14, null], Rune: [null, 3] } });
  assert.deepEqual(a.tage, ['2026-12-26'], 'der alte Verlauf bleibt unverändert');
  assert.equal(weiter(b, 'Eins', '2026-12-27', { Chaos: 9 }), null, 'ältere Preise überschreiben nichts');
  assert.deepEqual(weiter(b, 'Zwei', '2026-12-20', { Chaos: 2 }), { liga: 'Zwei', tage: ['2026-12-20'], preise: { Chaos: [2] } });
  assert.deepEqual(weiter(b, 'Eins', '2026-12-29', { Rune: 4 }, 2), { liga: 'Eins', tage: ['2026-12-28', '2026-12-29'], preise: { Rune: [3, 4] } }, 'was zu alt ist, fällt weg');
});

test('Ausreißer: ein Sprung für einen Tag zählt nicht, ab dem zweiten Tag gilt der neue Preis', () => {
  const g = globalThis.POE2W.glatt;
  assert.deepEqual(g([1, 1.1, 25]), [1, 1.1, 1.1]); assert.deepEqual(g([1, 1.1, 25, 24]), [1, 1.1, 1.1, 24], 'zwei Tage: das ist der neue Preis');
  assert.deepEqual(g([100, 90, 5, 95]), [100, 90, 90, 95], 'auch nach unten'); assert.deepEqual(g([10, 14, 19, 26]), [10, 14, 19, 26], 'wer gleichmäßig steigt, bleibt'); assert.deepEqual(g([1, 30]), [1, 30], 'zu wenige Tage');
  assert.deepEqual(g([1, null, 1.2, null, 40, null]), [1, null, 1.2, null, 1.2, null], 'Lücken'); assert.deepEqual(g([]), []);
});

test('Stand der privaten Seite: Verlauf und Neuigkeiten werden zusammengeführt', () => {
  const a = { liga: 'Eins', tage: ['2026-12-26', '2026-12-28'], preise: { Chaos: [14, 16], Rune: [null, 3] } }, b = { liga: 'Eins', tage: ['2026-12-26', '2026-12-27'], preise: { Chaos: [13, 15], Alt: [1, null] } };
  assert.deepEqual(F.verlaufVereint(a, b), { liga: 'Eins', tage: ['2026-12-26', '2026-12-27', '2026-12-28'], preise: { Chaos: [14, 15, 16], Rune: [null, null, 3], Alt: [1, null, null] } });
  assert.deepEqual(F.verlaufVereint(a, b, 2), { liga: 'Eins', tage: ['2026-12-27', '2026-12-28'], preise: { Chaos: [15, 16], Rune: [null, 3] } });
  assert.equal(F.verlaufVereint(a, Object.assign({}, b, { liga: 'Zwei' })), a, 'neue Liga: es zählt der jüngere Tag');
  assert.deepEqual(F.verlaufVereint(a, a), a);
  const n = (d, t, x) => ({ d, t, x });
  assert.deepEqual(F.neuesVereint([n('2026-12-28', 'B', 'hier'), n('2026-12-26', 'A', '')], [n('2026-12-28', 'B', 'dort'), n('2026-12-27', 'C', ''), n('2026-12-26', 'A', '')]).map((x) => x.t + x.x), ['Bhier', 'C', 'A']);
  // Dateien überstehen Schreiben und Lesen unverändert
  const ordner = fs.mkdtempSync(path.join(require('os').tmpdir(), 'poe2-')), f = path.join(ordner, 'x.js');
  try {
    F.schreibeVerlauf(f, D.verlauf); assert.deepEqual(F.kopie(F.lies(f).verlauf), D.verlauf); assert.equal(fs.readFileSync(f, 'utf8'), fs.readFileSync(path.join(ORT, 'daten/verlauf.js'), 'utf8'));
    fs.copyFileSync(path.join(ORT, 'daten/neues.js'), f); F.schreibeNeues(f, D.neues); assert.deepEqual(F.kopie(F.lies(f).neues), D.neues); assert.equal(fs.readFileSync(f, 'utf8'), fs.readFileSync(path.join(ORT, 'daten/neues.js'), 'utf8'));
  } finally { fs.rmSync(ordner, { recursive: true }); }
});

test('Private Seite: nur Geändertes wird hochgeladen, stand.json führt Buch', () => {
  const { spawnSync } = require('child_process'), ordner = fs.mkdtempSync(path.join(require('os').tmpdir(), 'poe2-')), geholt = path.join(ordner, 'geholt'), raus = path.join(ordner, 'raus');
  const bau = (...mehr) => { const l = spawnSync(process.execPath, [path.join(ORT, 'quellen/seite_bauen.js'), raus, '--seite', geholt, '--fassung', 'f1', ...mehr], { encoding: 'utf8' }); assert.equal(l.status, 0, l.stderr); const x = JSON.parse(l.stdout); x.namen = x.files.map((y) => y.as); return x; };
  try {
    fs.mkdirSync(geholt);
    const erst = bau(); // noch keine stand.json: alles
    assert.equal(erst.mode, 'replace'); assert.equal(erst.base_version, 'f1'); assert.ok(erst.namen.length > 35 && erst.namen.includes('index.html') && erst.namen.includes('bilder/basen.webp') && !erst.namen.includes('sw.js'));
    for (const f of erst.files) assert.ok(fs.statSync(f.path).size > 0, f.as);
    const stand = JSON.parse(fs.readFileSync(path.join(raus, 'stand.json'), 'utf8')), setze = (x) => fs.writeFileSync(path.join(geholt, 'stand.json'), JSON.stringify({ dateien: x }));
    assert.deepEqual(Object.keys(stand.dateien), erst.namen.filter((n) => n !== 'stand.json'));
    setze(stand.dateien); const gleich = bau(); assert.deepEqual([gleich.namen, gleich.remove, gleich.mode], [[], [], undefined]);
    setze(Object.assign({}, stand.dateien, { 'kern.js': 'alt', 'daten/preise.js': 'alt', 'weg.js': 'x' }));
    const teil = bau(); assert.deepEqual([teil.namen, teil.remove], [['daten/preise.js', 'kern.js', 'stand.json'], ['weg.js']]);
    const preise = bau('--nur-preise'); assert.deepEqual([preise.namen, preise.remove], [['daten/preise.js', 'stand.json'], []]);
    const danach = JSON.parse(fs.readFileSync(path.join(raus, 'stand.json'), 'utf8')).dateien; assert.equal(danach['kern.js'], 'alt'); assert.equal(danach['daten/preise.js'], stand.dateien['daten/preise.js']);
  } finally { fs.rmSync(ordner, { recursive: true }); }
});

test('Preisverlauf und Neuigkeiten passen zu den Preisen und zur App', () => {
  const v = D.verlauf, name = new Set(Object.keys(D.preise.liste));
  assert.equal(v.liga, D.preise.liga); assert.deepEqual([...v.tage].sort(), v.tage); assert.equal(new Set(v.tage).size, v.tage.length);
  assert.equal(v.tage[v.tage.length - 1], D.preise.stand.slice(0, 10));
  assert.ok(Object.keys(v.preise).filter((n) => name.has(n)).length > 400);
  for (const [n, l] of Object.entries(v.preise)) assert.ok(l.length === v.tage.length && l.every((w) => w === null || w > 0), n);
  const seiten = new Set([...['craften', 'mehr', 'neues', 'nachschlagen'], ...fs.readdirSync(ORT).filter((d) => d.endsWith('.js')).flatMap((d) => [...fs.readFileSync(path.join(ORT, d), 'utf8').matchAll(/ansicht\('([a-z]+)'/g)].map((x) => x[1]))]);
  D.neues.forEach((x, i) => {
    assert.match(x.d, /^20\d\d-\d\d-\d\d$/); assert.ok(['app', 'spiel'].includes(x.art) && x.t && x.x, x.t); assert.ok(!i || x.d <= D.neues[i - 1].d, 'neueste zuerst: ' + x.t);
    if (x.h) assert.ok(seiten.has(x.h.split('/')[0]), 'Seite gibt es nicht: ' + x.h);
  });
});

test('Kampagne: Namen eingesetzt, Bilder da, Summen wie im Spiel', () => {
  const K = D.kampagne, l = K.liste, akte = K.akte.map((x) => x[0]), summe = {}, bilder = new Set();
  assert.equal(new Set(l.map((x) => x.id)).size, l.length); assert.equal(l.length, 40);
  l.forEach((x, i) => {
    assert.ok(akte.includes(x.a) && (!i || x.a >= l[i - 1].a), x.id + ': Akt'); assert.ok(x.t || Object.keys(x.r).length, x.id + ': kein Titel'); assert.ok(x.tu.length && x.wer && (x.o || x.a === 7), x.id);
    for (const t of [x.wer, ...x.tu, x.tipp || '', x.fest || '', ...(x.wahl || []).map((y) => y.t)]) assert.ok(!/[{}<>|]/.test(t.replace(/\{[^{}|<>]+\}/g, '')), `${x.id}: ${t}`);
    for (const b of [x.b, ...(x.wahl || []).map((y) => y.b).filter((y) => y >= 0)]) { assert.ok(Number.isInteger(b) && b >= 0, x.id); bilder.add(b); }
    if (x.wahl) assert.ok(x.wahl.length > 1 && x.fest, x.id + ': Wahl ohne Hinweis');
    if (x.rezept) assert.equal((D.rezepte.runenformen.find((y) => y[0] === x.rezept) || [0, 0, 0, []])[3].length, 10, x.id);
    for (const [k, n] of Object.entries(x.r)) summe[k] = (summe[k] || 0) + n;
  });
  assert.equal(bilder.size, Math.max(...bilder) + 1);
  assert.deepEqual(summe, { kalt: 10, punkte: 25, wille: 110, leben: 20, asz: 8, phiole: 1, blitz: 20, feuer: 10, manap: 10, lebenp: 10, ele: 5 });
});

test('Unikate: Klasse, Basis und Werte sind sauber', () => {
  const basen = new Set(C.basen.map((x) => x[0])), leer = [];
  for (const x of D.unikate) {
    assert.ok(x[2] && x[3], x[0] + ' ohne Klasse oder Basis');
    if (!x[6].length) leer.push(x[0]);
    for (const [e] of x[6]) {
      assert.ok(e && !/^(Version|Variant|League|Source|Base Type|Selected|Implicits|LevelReq)\b|[{}]|<|\[/.test(e), `${x[0]}: ${e}`);
      assert.ok(!basen.has(e), `${x[0]}: Basis „${e}“ steht bei den Mods`);
    }
  }
  assert.ok(D.unikate.length >= 525 && leer.length <= 25, `${D.unikate.length} Unikate, ohne Werte: ${leer.join(', ')}`);
  assert.equal(new Set(D.unikate.map((x) => x[0] + '|' + x[3] + '|' + x[6].map((y) => y[0]))).size, D.unikate.length, 'doppelte Unikate');
});
test('Handelsseite: fast jeder craftbare Mod ist dort suchbar', () => {
  const gesehen = new Set(), ohne = new Set(); let n = 0;
  assert.equal(D.handel.fam.length, new Set(C.mods.map((m) => m[R.FAM])).size);
  for (const b of C.basen) {
    if (b[7] || gesehen.has(b[2] + b[4])) continue;
    gesehen.add(b[2] + b[4]);
    for (const f of R.familien(b[4])) { n++; if (!D.handel.fam[C.mods[f.stufen[0].i][R.FAM]]) ohne.add(f.en); }
  }
  assert.ok(n > 4000 && ohne.size <= 15, `${n} geprüft, ohne Kennung: ${[...ohne].join(' | ')}`);
  for (const l of D.handel.fam) for (const e of l || []) if (e) { assert.match(e[0], /^\d{0,2}$/); assert.ok(e.length % 2 && e.length > 2 && e.slice(1).every(Number.isInteger)); }
});
test('Handelsseite: Adressen enthalten Liga, Basis und Mindestwerte', () => {
  globalThis.APP = { C, R, D, preise: { liga: P.liga }, esc: (t) => t, ic: {} };
  require('../handel.js');
  const H = globalThis.POE2H, b = C.basen.findIndex((x) => x[0] === 'Vile Robe'), lies = (u) => { const x = new URL(u); assert.match(x.pathname, new RegExp('^/trade2/search/poe2/' + encodeURIComponent(P.liga) + '$')); return [x.host, JSON.parse(x.searchParams.get('q')).query]; };
  const mod = (r) => ({ i: C.mods.findIndex((m) => r.test(m[R.TEN])) }), leben = mod(/^\+\(180-199\) to maximum Life$/), feuer = mod(/^\+\(31-35\)% to Fire Resistance$/), schaden = mod(/^Adds \d+ to \d+ Physical Damage to Attacks$|^Adds \(\d+-\d+\) to \(\d+-\d+\) Physical Damage$/);
  let [h, q] = lies(H.fertig(b, [leben, feuer]));
  assert.equal(h, 'www.pathofexile.com'); assert.equal(q.filters.type_filters.filters.category.option, 'armour.chest'); assert.equal(q.stats.length, 2);
  assert.deepEqual(q.stats.map((x) => x.filters[0].value.min), [180, 31]); assert.ok(q.stats[0].filters.every((x) => /^(explicit|desecrated|fractured|crafted)\.stat_\d+$/.test(x.id)));
  [h, q] = lies(H.fertig(b, [leben], true)); assert.equal(q.type, 'Vile Robe'); assert.ok(!q.filters.type_filters.filters.category);
  // „Fügt 5 bis 10 Schaden hinzu“ sucht die Handelsseite über den Mittelwert
  const z = C.mods[schaden.i][R.TEN].match(/\d+(?=-|\)? )|\d+/g).map(Number); [h, q] = lies(H.fertig(b, [schaden])); assert.ok(q.stats[0].filters[0].value.min >= z[0], C.mods[schaden.i][R.TEN]);
  [h, q] = lies(H.basis(b, 82)); assert.equal(q.type, 'Vile Robe'); assert.equal(q.filters.type_filters.filters.ilvl.min, 82);
  [h, q] = lies(H.unikat(D.unikate.find((x) => x[0] === 'Headhunter'))); assert.equal(q.name, 'Headhunter'); assert.equal(q.type, 'Heavy Belt');
  for (const x of C.basen) if (!x[7]) assert.ok(H.ART[x[2]] || !R.familien(x[4]).length || /Axe|Flail|Claw|FishingRod|Trap|Coin/.test(x[2]), 'Handelsseite kennt die Art nicht: ' + x[2]); // Coin: nur eine Basis, Suche über den Namen
});
test('Jede Währung, die der Planer benutzt, gibt es im Nachschlagewerk', () => {
  for (const n of Object.keys(R.WIRKUNG)) assert.ok(waehrung.has(n), n);
});
