/* Prüft die fertig gebauten Daten: Preise, Unikate, Währungen. Wichtig nach jedem Holen neuer Preise oder Spieldaten.
   Starten:  node --test poe2/quellen/test_daten.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { R, C } = require('./hilfe.js');
for (const d of ['waehrung', 'unikate', 'gemmen', 'glossar', 'passive', 'rezepte']) require(`../daten/${d}.js`);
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
test('Jede Währung, die der Planer benutzt, gibt es im Nachschlagewerk', () => {
  for (const n of Object.keys(R.WIRKUNG)) assert.ok(waehrung.has(n), n);
});
