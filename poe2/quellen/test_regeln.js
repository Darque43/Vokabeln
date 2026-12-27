/* Tests für ../regeln.js – ausführen im Ordner poe2 mit: node --test quellen/test_regeln.js */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../daten/craft.js');
require('../daten/waehrung.js');
require('../regeln.js');
const R = globalThis.POE2R, C = globalThis.POE2D.craft;
const basis = (n) => C.basen.findIndex((x) => x[0] === n);
const M = (m) => C.mods[m.i];
const rnd = R.zufall(42);
const mach = (it, w, o) => { const e = R.mache(it, w, o, rnd); assert.equal(e.fehler, undefined, `${w}: ${e.fehler}`); return e; };
const selten = (n, ilvl) => { const it = R.neu(basis(n), ilvl || 82); mach(it, 'Orb of Alchemy'); return it; };

/** Was nach jeder Aktion gelten muss. */
function pruefe(it, was) {
  const h = R.hoechst(it), n = { p: 0, s: 0 }, gr = new Set();
  for (const m of it.mods) {
    n[m.a]++;
    if (m.i < 0) continue;
    assert.equal(M(m)[1], m.a, `${was}: Seite falsch`);
    for (const g of M(m)[3]) { assert.ok(!gr.has(g), `${was}: Gruppe ${C.gruppen[g]} doppelt`); gr.add(g); }
    if (!m.c && !m.u) assert.ok(M(m)[2] <= it.ilvl, `${was}: Modlevel über Itemlevel`);
  }
  assert.ok(n.p <= h.p && n.s <= h.s, `${was}: zu viele Mods ${n.p}/${n.s} von ${h.p}/${h.s}`);
  // Garantierte brüchige Mods (Essenz des Risses) dürfen zu einem schon brüchigen dazukommen
  for (const f of ['f', 'c', 'd']) assert.ok(it.mods.filter((m) => m[f] && !(f === 'f' && m.c)).length <= 1, `${was}: mehr als ein Mod mit Kennzeichen ${f}`);
}

test('Transmutation, Mehrung und König', () => {
  for (let x = 0; x < 200; x++) {
    const it = R.neu(basis('Vile Robe'), 82);
    assert.ok(R.geht(it, 'Orb of Augmentation')); assert.ok(R.geht(it, 'Exalted Orb'));
    mach(it, 'Orb of Transmutation'); assert.equal(it.r, 1); assert.equal(it.mods.length, 1);
    mach(it, 'Orb of Augmentation'); assert.equal(it.mods.length, 2); assert.notEqual(it.mods[0].a, it.mods[1].a);
    assert.match(R.geht(it, 'Orb of Augmentation'), /No free slot/);
    const vor = it.mods.map((m) => m.i);
    mach(it, 'Regal Orb'); assert.equal(it.r, 2); assert.equal(it.mods.length, 3); assert.deepEqual(it.mods.slice(0, 2).map((m) => m.i), vor);
    pruefe(it, 'König');
  }
});

test('Alchemie gibt vier Mods, Erhabenheit füllt bis sechs', () => {
  for (let x = 0; x < 200; x++) {
    const it = selten('Vile Robe');
    assert.equal(it.mods.length, 4);
    mach(it, 'Exalted Orb'); mach(it, 'Greater Exalted Orb'); assert.equal(it.mods.length, 6);
    assert.match(R.geht(it, 'Exalted Orb'), /slots are taken/);
    pruefe(it, 'voll');
  }
});

test('Omen lenken Seite und Anzahl', () => {
  let zwei = 0;
  for (let x = 0; x < 300; x++) {
    const it = selten('Sapphire Ring'), f = R.frei(it);
    if (f.p) { const e = mach(it, 'Exalted Orb', ['Omen of Sinistral Exaltation']); assert.equal(e.neu[0].a, 'p'); }
    const g = R.frei(it);
    if (g.s >= 2) { const e = mach(it, 'Exalted Orb', ['Omen of Dextral Exaltation', 'Omen of Greater Exaltation']); assert.deepEqual(e.neu.map((m) => m.a), ['s', 's']); zwei++; }
    if (it.mods.some((m) => m.a === 'p')) assert.equal(mach(it, 'Orb of Annulment', ['Omen of Sinistral Annulment']).weg[0].a, 'p');
    if (it.mods.some((m) => m.a === 's')) assert.equal(mach(it, 'Chaos Orb', ['Omen of Dextral Erasure']).weg[0].a, 's');
    pruefe(it, 'Omen');
  }
  assert.ok(zwei > 20);
  assert.match(R.geht(selten('Sapphire Ring'), 'Chaos Orb', ['Omen of Light']), /omen/);
});

test('Schnitzen entfernt den Mod mit dem niedrigsten Level', () => {
  for (let x = 0; x < 300; x++) {
    const it = selten('Gemini Bow'), n = Math.min(...it.mods.map(R.lvlVon));
    assert.equal(R.lvlVon(mach(it, 'Chaos Orb', ['Omen of Whittling']).weg[0]), n);
  }
});

test('Mindest-Modlevel: darunter nur die höchste Stufe einer Mod-Art', () => {
  for (const [w, min] of [['Greater Exalted Orb', 35], ['Perfect Exalted Orb', 50], ['Greater Chaos Orb', 35], ['Perfect Chaos Orb', 50]]) {
    for (const n of ['Vile Robe', 'Gemini Bow', 'Sapphire Ring', 'Attuned Wand']) {
      const pool = C.basen[basis(n)][4], alle = R.topf(pool, 82, 0), hoch = new Map();
      for (const q of [alle.p, alle.s]) for (const i of q.i) hoch.set(C.mods[i][5], Math.max(hoch.get(C.mods[i][5]) || 0, C.mods[i][2]));
      for (let x = 0; x < 60; x++) {
        const it = selten(n), e = mach(it, w);
        for (const m of e.neu) assert.ok(M(m)[2] >= min || M(m)[2] === hoch.get(M(m)[5]), `${w} gab ${M(m)[8]} (Level ${M(m)[2]})`);
      }
    }
  }
  assert.match(R.geht(R.neu(basis('Vile Robe'), 40), 'Greater Orb of Transmutation'), /item level 44/);
});

test('Gezogene Mods haben die berechneten Chancen', () => {
  const it = selten('Sapphire Ring'), l = R.chancenNormal(it, 0, null), n = 40000, zahl = new Map();
  assert.ok(Math.abs(l.reduce((s, x) => s + x.p, 0) - 1) < 1e-9);
  for (let x = 0; x < n; x++) { const i = R.ziehe(it, 0, null, rnd); zahl.set(i, (zahl.get(i) || 0) + 1); }
  let chi = 0;
  for (const { i, p } of l) chi += ((zahl.get(i) || 0) - n * p) ** 2 / (n * p);
  assert.ok(chi < l.length + 5 * Math.sqrt(2 * l.length), `Chi² ${chi.toFixed(0)} bei ${l.length} Mods`);
});

test('Essenzen: magisch wird selten, perfekte ersetzen, nur ein hergestellter Mod', () => {
  let gesperrt = 0;
  for (let x = 0; x < 300; x++) {
    const it = R.neu(basis('Vile Robe'), 82);
    assert.match(R.geht(it, 'Greater Essence of the Body'), /magic first/);
    mach(it, 'Orb of Transmutation');
    const grund = R.geht(it, 'Greater Essence of the Body');
    if (grund) { gesperrt++; assert.match(grund, /same group/); continue; }
    const e = mach(it, 'Greater Essence of the Body');
    assert.equal(it.r, 2); assert.equal(it.mods.length, 2); assert.ok(e.neu[0].c); assert.match(M(e.neu[0])[8], /Life/);
    pruefe(it, 'Essenz');
  }
  assert.ok(gesperrt > 0);
  for (let x = 0; x < 300; x++) {
    const it = selten('Vile Robe'), n = it.mods.length;
    if (R.geht(it, 'Perfect Essence of the Body')) continue;
    mach(it, 'Perfect Essence of the Body');
    assert.equal(it.mods.length, n);
    assert.match(R.geht(it, 'Perfect Essence of the Body'), /crafted mod/);
    pruefe(it, 'perfekte Essenz');
  }
});

test('Brüchige Mods bleiben für immer', () => {
  for (let x = 0; x < 200; x++) {
    const it = R.neu(basis('Vile Robe'), 82);
    mach(it, 'Orb of Transmutation'); mach(it, 'Regal Orb');
    assert.match(R.geht(it, 'Fracturing Orb'), /4 mods/);
    while (it.mods.length < 5) mach(it, 'Exalted Orb');
    const fest = mach(it, 'Fracturing Orb').fest.i;
    for (let y = 0; y < 25; y++) { mach(it, 'Chaos Orb'); if (it.mods.length > 1) mach(it, 'Orb of Annulment'); mach(it, 'Exalted Orb'); assert.ok(it.mods.some((m) => m.f && m.i === fest)); pruefe(it, 'brüchig'); }
    assert.match(R.geht(it, 'Fracturing Orb'), /already fractured/);
  }
});

test('Entweihung: drei verschiedene Vorschläge auf der richtigen Seite', () => {
  let eigene = 0, alle = 0;
  for (let x = 0; x < 400; x++) {
    const it = selten('Sapphire Ring');
    mach(it, 'Preserved Collarbone', ['Omen of Dextral Necromancy']);
    const m = it.mods.find((y) => y.offen);
    assert.equal(m.a, 's');
    assert.match(R.geht(it, 'Chaos Orb'), /Well of Souls/);
    const o = R.optionen(it, m, rnd);
    assert.equal(o.length, 3); assert.equal(new Set(o).size, 3);
    const nur = new Set(C.pools[it.pool].d || []);
    for (const i of o) { assert.equal(C.mods[i][1], 's'); alle++; if (nur.has(i)) eigene++; }
    R.enthuelle(it, m, o[0]); pruefe(it, 'entweiht');
    assert.match(R.geht(it, 'Preserved Collarbone'), /already desecrated/);
    mach(it, 'Orb of Annulment', ['Omen of Light']); assert.ok(!it.mods.some((y) => y.d));
  }
  assert.ok(Math.abs(eigene / alle - R.ENTWEIHT_ANTEIL) < 0.04, `Anteil ${eigene / alle}`);
  assert.match(R.geht(selten('Sapphire Ring'), 'Preserved Rib'), /type of item/);
  assert.match(R.geht(selten('Sapphire Ring'), 'Gnawed Collarbone'), /64/);
  assert.match(R.geht(selten('Vile Robe'), 'Preserved Rib', ['Omen of the Liege']), /Lord omens/);
});

test('Flussmittel wandeln einen Widerstand in dieselbe Stufe um, nie doppelt', () => {
  const g = (n) => C.gruppen.indexOf(n);
  let n = 0;
  for (let x = 0; x < 3000; x++) {
    const it = selten('Vile Robe'), res = it.mods.filter((m) => R.RES.some((r) => M(m)[3].includes(g(r))));
    if (it.mods.some((m) => M(m)[3].includes(g('FireResistance')))) { assert.match(R.geht(it, 'Blazing Flux'), /already has/); continue; }
    if (!res.some((m) => M(m)[3].includes(g('ColdResistance')) || M(m)[3].includes(g('LightningResistance')))) { assert.match(R.geht(it, 'Blazing Flux'), /no matching/); continue; }
    const zahl = it.mods.length, e = mach(it, 'Blazing Flux'), stufe = (i) => { const r = R.RES.find((y) => C.mods[i][3].includes(g(y))); return R.widerstandStufe(it.pool, i, r); };
    assert.equal(it.mods.length, zahl); assert.ok(M(e.neu[0])[3].includes(g('FireResistance')));
    assert.equal(stufe(e.neu[0].i), stufe(e.weg[0].i)); pruefe(it, 'Flussmittel'); n++;
  }
  assert.ok(n > 300);
});

test('Vaal-Sphäre sperrt den Gegenstand', () => {
  const zahl = {};
  for (let x = 0; x < 2000; x++) {
    const it = selten('Vile Robe'), e = mach(it, 'Vaal Orb');
    assert.ok(it.verderbt); assert.match(R.geht(it, 'Exalted Orb'), /corrupted/);
    const k = it.fassungPlus ? 'fassung' : it.enchant.length ? 'enchant' : e.weg.length ? 'mods' : 'nichts';
    zahl[k] = (zahl[k] || 0) + 1; pruefe(it, 'Vaal');
  }
  for (const k of ['fassung', 'enchant', 'mods', 'nichts']) assert.ok(Math.abs(zahl[k] / 2000 - 0.25) < 0.05, `${k}: ${zahl[k]}`);
});

test('Fläschchen und Phiolen werden nicht selten', () => {
  for (const k of ['LifeFlask', 'ManaFlask', 'UtilityFlask']) {
    const b = C.basen.findIndex((x) => x[2] === k && x[7] === 0), it = R.neu(b, 82);
    assert.match(R.geht(it, 'Orb of Alchemy'), /cannot become rare/);
    mach(it, 'Orb of Transmutation');
    assert.match(R.geht(it, 'Regal Orb'), /cannot become rare/);
  }
});

test('Wählbar sind nur Basen, die es als normalen Gegenstand gibt', () => {
  const frei = new Set(C.basen.filter((x) => x[7] === 0).map((x) => x[0]));
  for (const n of ['Primordial Blade', 'Ring', 'Garment', 'Veridical Chain', 'Fists of Stone', 'Runic Fork', 'Golden Hoop']) assert.ok(!frei.has(n), n + ' gibt es nur als Unikat');
  for (const n of frei) assert.ok(!n.startsWith('Runemastered '), n + ' entsteht nur aus einem Unikat');
  for (const n of ['Sapphire Ring', 'Biostatic Ring', 'Shrine Sceptre', 'Vaal Greaves', 'Runeforged Fur Plate', 'Diamond']) assert.ok(frei.has(n), n + ' fehlt');
});

test('Zufällige Folgen auf zufälligen Basen verletzen keine Regel', () => {
  const namen = [...new Set(Object.keys(R.WIRKUNG).concat(C.gwt))], omen = Object.keys(R.OMEN);
  const basen = C.basen.map((x, i) => [x, i]).filter(([x]) => x[7] === 0 && !['Map', 'Relic', 'TowerAugmentation', 'Coin'].includes(x[2])).map(([, i]) => i);
  let getan = 0;
  const ende = Date.now() + 8000; // Das Mal des Abgründigen Fürsten zählt nicht als bleibend: Ein Gebein verbraucht es auch, wenn es brüchig ist
  for (let x = 0; x < 6000 && Date.now() < ende; x++) {
    const it = R.neu(basen[Math.floor(rnd() * basen.length)], 1 + Math.floor(rnd() * 86));
    for (let y = 0; y < 40; y++) {
      const w = namen[Math.floor(rnd() * namen.length)], o = rnd() < 0.3 ? [omen[Math.floor(rnd() * omen.length)]] : [];
      const vor = it.mods.filter((m) => m.f && !/^EssenceAbyss/.test(M(m)[0])).map((m) => m.i), grund = R.geht(it, w, o), e = R.mache(it, w, o, rnd);
      if (grund) { assert.equal(e.fehler, grund); continue; }
      if (e.fehler) continue;
      getan++;
      for (const m of it.mods.filter((z) => z.offen)) { const l = R.optionen(it, m, rnd); if (l.length) R.enthuelle(it, m, l[0]); else it.mods.splice(it.mods.indexOf(m), 1); }
      for (const i of vor) assert.ok(it.mods.some((m) => m.f && m.i === i), `${w} hat einen brüchigen Mod verändert`);
      pruefe(it, `${C.basen[it.b][0]} (${it.ilvl}) ${w} ${o}`);
    }
  }
  assert.ok(getan > 5000, `nur ${getan} Aktionen`);
});
