/* Prüft die fertig gebauten Daten: Preise, Unikate, Währungen. Wichtig nach jedem Holen neuer Preise oder Spieldaten.
   Starten:  node --test poe2/quellen/test_daten.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { R, C } = require('./hilfe.js');
for (const d of ['waehrung', 'unikate', 'gemmen', 'glossar', 'passive', 'rezepte', 'handel']) require(`../daten/${d}.js`);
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
test('Unikate: Klasse, Basis und Werte sind sauber', () => {
  const basen = new Set(C.basen.map((x) => x[0])), leer = [];
  for (const x of D.unikate) {
    assert.ok(x[2] && x[3], x[0] + ' ohne Klasse oder Basis');
    if (!x[6].length) leer.push(x[0]);
    for (const [d, e] of x[6]) {
      assert.ok(e && !/^(Version|Variant|League|Source|Base Type|Selected|Implicits|LevelReq)\b|[{}]|<|\[/.test(e), `${x[0]}: ${e}`);
      assert.ok(!basen.has(e), `${x[0]}: Basis „${e}“ steht bei den Mods`);
      assert.ok(!/[{}<[]/.test(d), `${x[0]}: ${d}`);
    }
  }
  assert.ok(D.unikate.length >= 525 && leer.length <= 25, `${D.unikate.length} Unikate, ohne Werte: ${leer.join(', ')}`);
  assert.equal(new Set(D.unikate.map((x) => x[0] + '|' + x[3] + '|' + x[6].map((y) => y[1]))).size, D.unikate.length, 'doppelte Unikate');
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
  globalThis.APP = { C, R, D, preise: { liga: P.liga }, einst: { sprache: 'de' }, esc: (t) => t, ic: {} };
  require('../handel.js');
  const H = globalThis.POE2H, b = C.basen.findIndex((x) => x[0] === 'Vile Robe'), lies = (u) => { const x = new URL(u); assert.match(x.pathname, new RegExp('^/trade2/search/poe2/' + encodeURIComponent(P.liga) + '$')); return [x.host, JSON.parse(x.searchParams.get('q')).query]; };
  const mod = (r) => ({ i: C.mods.findIndex((m) => r.test(m[R.TEN])) }), leben = mod(/^\+\(180-199\) to maximum Life$/), feuer = mod(/^\+\(31-35\)% to Fire Resistance$/), schaden = mod(/^Adds \d+ to \d+ Physical Damage to Attacks$|^Adds \(\d+-\d+\) to \(\d+-\d+\) Physical Damage$/);
  let [h, q] = lies(H.fertig(b, [leben, feuer]));
  assert.equal(h, 'de.pathofexile.com'); assert.equal(q.filters.type_filters.filters.category.option, 'armour.chest'); assert.equal(q.stats.length, 2);
  assert.deepEqual(q.stats.map((x) => x.filters[0].value.min), [180, 31]); assert.ok(q.stats[0].filters.every((x) => /^(explicit|desecrated|fractured|crafted)\.stat_\d+$/.test(x.id)));
  [h, q] = lies(H.fertig(b, [leben], true)); assert.equal(q.type, C.basen[b][1]); assert.ok(!q.filters.type_filters.filters.category);
  // „Fügt 5 bis 10 Schaden hinzu“ sucht die Handelsseite über den Mittelwert
  const z = C.mods[schaden.i][R.TEN].match(/\d+(?=-|\)? )|\d+/g).map(Number); [h, q] = lies(H.fertig(b, [schaden])); assert.ok(q.stats[0].filters[0].value.min >= z[0], C.mods[schaden.i][R.TEN]);
  APP.einst.sprache = 'en'; [h, q] = lies(H.basis(b, 82)); assert.equal(h, 'www.pathofexile.com'); assert.equal(q.type, 'Vile Robe'); assert.equal(q.filters.type_filters.filters.ilvl.min, 82);
  APP.einst.sprache = 'de'; [h, q] = lies(H.unikat(D.unikate.find((x) => x[0] === 'Headhunter'))); assert.equal(q.name, 'Kopfjäger'); assert.equal(q.type, 'Robuster Gürtel');
  for (const x of C.basen) if (!x[7]) assert.ok(H.ART[x[2]] || !R.familien(x[4]).length || /Axe|Flail|Claw|FishingRod|Trap|Coin/.test(x[2]), 'Handelsseite kennt die Art nicht: ' + x[2]); // Coin: nur eine Basis, Suche über den Namen
});
test('Jede Währung, die der Planer benutzt, gibt es im Nachschlagewerk', () => {
  for (const n of Object.keys(R.WIRKUNG)) assert.ok(waehrung.has(n), n);
});
