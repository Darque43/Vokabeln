/* Prüft die Suchtexte fürs Spiel (suchtext.js): Zahlenmuster, jeder Mod auf jeder Gegenstandsart, „k von n“, Länge.
   Starten im Ordner poe2:  node --test quellen/test_suchtext.js */
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const { R, C } = require('./hilfe.js');
require('../suchtext.js');
const J = globalThis.POE2J;

/** Je Gegenstandsart ein Mod-Vorrat */
const VORRAT = new Map(C.basen.filter((b) => !b[7] && !b[6]).map((b) => [b[4], b[2]]));
const eigene = (pool) => R.familien(pool).filter((f) => f.art === 'p' || f.art === 's');

test('Zahlenmuster: ab n passt genau zu allen ganzen Zahlen ab n', () => {
  for (let n = 1; n <= 1500; n++) {
    const re = new RegExp(J.ab(n, 99999) + '% x$');
    for (const w of [1, 7, 9, 10, 11, 35, 99, 100, 101, 280, 999, 1000, n - 1, n, n + 1, n + 9, n + 10, Math.floor(n * 1.4), n * 2, n * 10, Math.floor(n / 2)]) if (w > 0) assert.equal(re.test(`+${w}% x`), w >= n, `ab ${n}: ${J.ab(n, 99999)} bei ${w}`);
  }
  assert.equal(J.ab(100, 300), '\\d..'); assert.equal(J.ab(80, 90), '[89].'); assert.equal(J.ab(85, 150), '(8[5-9]|9.|\\d..)');
});

test('Jeder Mod: passt auf jeden Wert seiner und jeder besseren Stufe und auf keine andere Zeile dieser Gegenstandsart', () => {
  let zahl = 0, noetig = 0, mitWert = 0, undicht = 0;
  for (const [pool, art] of VORRAT) {
    const alle = eigene(pool), zeilen = alle.flatMap((f) => f.stufen.flatMap((s) => J.beispiel(s.i, 0.5).split('\n').map((t) => [f, t, t.replace(/\d+(?:\.\d+)?/g, '#').toLowerCase()])));
    for (const f of alle) for (const s of f.stufen) {
      const m = J.einMod(pool, f, s.i, true, false), selbst = new Set(f.stufen.flatMap((x) => J.beispiel(x.i, 0.5).toLowerCase().replace(/\d+(?:\.\d+)?/g, '#').split('\n')));
      zahl++; if (f.stufen.some((g) => g.l < s.l && !/\d\.\d/.test(C.mods[g.i][R.TEN]))) noetig++;
      for (const g of f.stufen) if (g.l >= s.l) for (const wo of [0, 0.5, 1]) assert.ok(J.trifft(m.t, J.beispiel(g.i, wo)), `${art}: ${m.t} findet „${J.beispiel(g.i, wo)}“ nicht`);
      if (m.wert) { mitWert++; if (f.stufen.some((g) => g.l < s.l && J.trifft(m.t, J.beispiel(g.i, 0)))) undicht++; }
      if (!m.doppelt && s === f.stufen[0]) { const re = J.einMod(pool, f, f.stufen[f.stufen.length - 1].i, false, false).t; for (const [g, t, roh] of zeilen) if (g.schl !== f.schl && !selbst.has(roh)) assert.ok(!J.trifft(re, t), `${art}: ${re} (${f.en}) findet auch „${t}“`); }
    }
  }
  assert.ok(zahl > 5000 && mitWert > noetig * 0.97, `${mitWert} von ${noetig} mit Wert`); assert.ok(undicht < mitWert * 0.05, `${undicht} von ${mitWert} lassen schwächere Stufen durch`);
});

test('Kürzen: gemeinsame Anfänge und Enden stehen einmal da, gefunden wird dasselbe', () => {
  assert.equal(J.oder(['(3[1-9]|[4-9].)% to fire r', '(3[1-9]|[4-9].)% to cold r']), '(3[1-9]|[4-9].)% to (fire|cold) r');
  assert.equal(J.oder(['abcdef', 'abcdef gh']), 'abcdef'); assert.equal(J.oder(['a|b', 'b']), 'a|b');
  const rnd = R.zufall(7), wahl = (l) => l[Math.floor(rnd() * l.length)];
  for (let n = 0; n < 400; n++) {
    const pool = wahl([...VORRAT.keys()]), alle = eigene(pool), l = Array.from({ length: 2 + Math.floor(rnd() * 3) }, () => wahl(alle)), m = l.map((f) => J.einMod(pool, f, wahl(f.stufen).i, true, rnd() < 0.5).t), a = new RegExp(m.join('|'), 'i'), b = new RegExp(J.oder(m), 'i');
    assert.ok(b.source.length <= a.source.length);
    for (let x = 0; x < 60; x++) { const t = J.beispiel(wahl((x % 2 ? wahl(l) : wahl(alle)).stufen).i, rnd()); for (const z of t.split('\n')) assert.equal(b.test(z), a.test(z), `${a.source} gegen ${b.source} bei „${z}“`); }
  }
});

test('Mindestens k von n: leuchtet genau dann, wenn so viele Wünsche in guter Stufe drauf sind', () => {
  const rnd = R.zufall(11), wahl = (l) => l[Math.floor(rnd() * l.length)];
  let an = 0, aus = 0;
  for (let n = 0; n < 1500; n++) {
    const pool = wahl([...VORRAT.keys()]), alle = eigene(pool).filter((f) => f.quelle === 'normal' && f.stufen.length > 1), ziele = [];
    while (ziele.length < 2 + (n % 3)) { const f = wahl(alle); if (!f) break; const s = f.stufen[Math.min(f.stufen.length - 1, Math.floor(rnd() * 4))], m = J.einMod(pool, f, s.i, true, false); if (!m.doppelt && m.wert && !ziele.some((x) => x.f === f)) ziele.push({ pool, f, i: s.i, l: s.l }); else if (rnd() < 0.02) break; }
    if (ziele.length < 2) continue;
    const k = 1 + Math.floor(rnd() * ziele.length), r = J.text(ziele, k);
    if (r.zuLang || !r.wert || /"!/.test(r.t)) continue;
    const einzeln = ziele.map((z) => J.einMod(pool, z.f, z.i, true, false)), gerundet = einzeln.some((m, x) => m.ab !== r.je[x]);
    const treffer = ziele.map(() => rnd() < 0.6), text = ziele.map((z, x) => { const l = z.f.stufen.filter((s) => (treffer[x] ? s.l >= z.l : s.l < z.l && !J.trifft(einzeln[x].t, J.beispiel(s.i, 0)))); return l.length ? J.beispiel(wahl(l).i, treffer[x] ? rnd() : 0) : ''; }).filter(Boolean).join('\n');
    if (treffer.filter(Boolean).length >= k) { assert.ok(J.leuchtet(r.t, text), `${r.t}\nfindet nicht\n${text}`); an++; } else if (!gerundet) { assert.ok(!J.leuchtet(r.t, text), `${r.t} (${k} von ${ziele.length})\nfindet auch\n${text}`); aus++; }
  }
  assert.ok(an > 300 && aus > 150, `${an} an, ${aus} aus`);
});

test('Resistenzen am Ring: leuchtet ab der gewünschten Stufe, darunter nicht; höchstens 250 Zeichen', () => {
  const pool = C.basen[C.basen.findIndex((b) => b[0] === 'Amethyst Ring')][4], f = (m) => R.familien(pool).find((x) => m.test(x.en)), z = [/^\+# to maximum Life$/, /^\+#% to Fire Resistance$/, /^\+#% to Cold Resistance$/, /^\+#% to Lightning Resistance$/].map((m) => ({ pool, f: f(m), i: f(m).stufen[2].i }));
  const zwei = J.text(z, 2);
  assert.ok(zwei.wert && !zwei.zuLang && zwei.t.length <= J.GRENZE, zwei.t);
  const [leben, feuer, kaelte] = z.map((x) => J.beispiel(x.i, 0)), schwach = (x) => J.beispiel(x.f.stufen[3].i, 1);
  assert.ok(J.leuchtet(zwei.t, [leben, feuer].join('\n'))); assert.ok(J.leuchtet(zwei.t, [feuer, kaelte].join('\n')));
  assert.ok(!J.leuchtet(zwei.t, leben)); assert.ok(!J.leuchtet(zwei.t, [leben, schwach(z[1]), schwach(z[2])].join('\n')));
  const alle = J.text(z); assert.ok(!J.leuchtet(alle.t, [leben, feuer, kaelte].join('\n'))); assert.ok(J.leuchtet(alle.t, z.map((x) => J.beispiel(x.i, 1)).join('\n')));
  const ohne = J.text([], 0, z.slice(1)); assert.ok(J.leuchtet(ohne.t, leben)); assert.ok(!J.leuchtet(ohne.t, [leben, schwach(z[1])].join('\n')));
});

test('Ausrüstung jedes Builds: der Suchtext passt ins Suchfeld und prüft fast immer auch die Werte', () => {
  require('./builds_pflegen.js'); // lädt Builds und Wunschfeld
  let mitWert = 0, zahl = 0;
  for (const b of require('./builds_pflegen.js').lies().liste) for (const [, satz] of b.teile) {
    const x = globalThis.POE2F.lies(satz, ''); if (!x || !x.k) continue;
    const z = x.w.map((y) => ({ pool: C.basen[x.b][4], f: y.f, i: y.i }));
    for (const k of [1, 2, z.length]) { const r = J.text(z, k); zahl++; if (r.wert) mitWert++; assert.ok(!r.zuLang, `${b.name}: ${satz} (${k})`); }
  }
  assert.ok(zahl > 200 && mitWert > zahl * 0.95, `${mitWert} von ${zahl}`);
});
