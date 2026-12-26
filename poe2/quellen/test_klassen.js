/* Rauchtest über alle Gegenstandsarten: Für typische Wünsche muss es einen Plan geben, der im Simulator ohne Regelfehler durchläuft.
   Aufteilbar: TEIL=0/4 node --test poe2/quellen/test_klassen.js */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { R, C, preis } = require('./hilfe.js');
const [teil, von] = (process.env.TEIL || '0/1').split('/').map(Number);

const klassen = Object.keys(C.klassen).filter((k) => !['Map', 'Relic', 'TowerAugmentation', 'Coin'].includes(k));
klassen.forEach((k, nr) => {
  if (nr % von !== teil) return;
  test(`${C.klassen[k][0]}: Pläne gehen auf`, () => {
    const basen = C.basen.map((x, i) => [x, i]).filter(([x]) => x[2] === k && x[7] === 0 && x[6] === 0), pools = new Map();
    for (const [x, i] of basen) { const v = pools.get(x[4]); if (!v || C.basen[v][3] < x[3]) pools.set(x[4], i); }
    assert.ok(pools.size, 'keine Basis');
    for (const [pool, b] of [...pools].slice(0, 3)) {
      const f = R.familien(pool), nur = (q, art) => f.filter((x) => x.art === art && x.quelle === q);
      const ziel = (x, stufe) => { const l = x.stufen.filter((s) => s.q === x.quelle && s.l <= 82); return l.length ? { fam: x.fam, art: x.art, min: l[Math.min(l.length, stufe) - 1].l, gr: x.gruppen } : null; };
      const waehle = (...l) => { const aus = []; for (const z of l) if (z && !aus.some((y) => y.gr.some((g) => z.gr.includes(g)))) aus.push(z); return aus; };
      const np = nur('normal', 'p'), ns = nur('normal', 's'), auftraege = [];
      if (R.NUR_MAGISCH.has(k)) auftraege.push(waehle(np[0] && ziel(np[0], 2), ns[0] && ziel(ns[0], 2)));
      else {
        auftraege.push(waehle(np[0] && ziel(np[0], 3), ns[0] && ziel(ns[0], 3)));
        auftraege.push(waehle(np[1] && ziel(np[1], 2), ns[1] && ziel(ns[1], 2), ns[2] && ziel(ns[2], 3)));
        for (const q of ['essenz', 'legierung', 'entweiht', 'emotion']) for (const art of ['p', 's']) if (nur(q, art).length) auftraege.push(waehle(ziel(nur(q, art)[0], 1), ns[0] && ziel(ns[0], 4)));
        if (nur('blut', 's').length) auftraege.push(waehle(ziel(nur('blut', 's')[0], 1), np[0] && ziel(np[0], 4)));
      }
      for (const ziele of auftraege) {
        if (!ziele.length) continue;
        const was = `${C.basen[b][0]}: ${ziele.map((z) => R.kurz(C.fam[z.fam][2]) + ' ab ' + z.min).join(' + ')}`;
        const p = new globalThis.POE2P.Planer({ b, ilvl: 82, ziele, preise: preis, basisPreis: 2 }).loese(null, 5000);
        assert.ok(p.moeglich, `${was}: kein Weg gefunden`);
        const probe = p.probe(60, 4, 400);
        assert.deepEqual(probe.fehler, {}, was); assert.equal(probe.abbruch, 0, was);
        const e = globalThis.POE2A.etappen(p, probe);
        assert.ok(e.length && e.every((g) => g.regeln.length), was);
      }
    }
  });
});
