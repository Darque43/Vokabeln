/* Prüft die eigenen Texte: Jede Vorlage passt auf die Basen, jede erwähnte Währung gibt es.
   Starten im Ordner poe2:  node --test quellen/test_texte.js */
'use strict';
const test = require('node:test'), assert = require('node:assert');
const { R, C } = require('./hilfe.js');
require('../daten/waehrung.js'); require('../texte.js');
const T = globalThis.POE2T, W = globalThis.POE2D.waehrung;
const namen = new Set(W.liste.map((x) => x[0]).concat(W.runen.map((x) => x[0]), C.gwt));

test('Vorlagen treffen auf jeder passenden Basisart echte Mods', () => {
  for (const v of T.VORLAGEN) {
    let n = 0;
    const gesehen = new Set();
    C.basen.forEach((x) => {
      if (!v.k.includes(x[2]) || x[6] || x[7] || (v.ar && !v.ar.test(x[8].ar || '')) || (v.b && !v.b.test(x[0])) || gesehen.has(x[2] + x[4])) return;
      gesehen.add(x[2] + x[4]);
      const fams = R.familien(x[4]);
      const l = v.m.map(([art, id, t]) => { const f = R.vorlagenFamilie(x[4], art, id); return f && f.stufen.filter((s) => s.q === 'normal').length >= Math.min(t, 1) ? f : null; });
      if (l.every(Boolean)) { n++; assert.ok(new Set(l.map((f) => f.schl)).size === l.length, v.t + ' auf ' + x[0] + ': doppelter Mod'); } else if (v.ar || v.b || v.k.length === 1) assert.fail(`${v.t} passt nicht auf ${x[0]}: ${v.m.filter((_, i) => !l[i]).map((m) => m[1])}`);
      assert.ok(fams.length);
    });
    assert.ok(n, 'Vorlage passt nirgends: ' + v.t);
  }
});
test('Tipps und Artikel nennen nur Währungen, die es gibt', () => {
  for (const n of Object.keys(T.TIPP)) assert.ok(namen.has(n), 'Tipp für unbekannte Währung: ' + n);
  for (const a of T.ARTIKEL) for (const m of a.x.matchAll(/\{([^{}]+)\}/g)) assert.ok(namen.has(m[1]), a.id + ': ' + m[1]);
});
