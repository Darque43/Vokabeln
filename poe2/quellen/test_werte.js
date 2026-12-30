/* Prüft Schaden pro Sekunde, Verteidigung und Summen (werte.js).   Starten im Ordner poe2:  node --test quellen/test_werte.js */
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const { R, C, basis } = require('./hilfe.js');
require('../werte.js');
const O = globalThis.POE2O, nahe = (x, y) => assert.ok(Math.abs(x - y) < 0.051, `${x} statt ${y}`);

test('Waffe: Grundschaden, Zuschläge, Tempo und Qualität', () => {
  const b = basis('Greatsword'), [von, bis] = C.basen[b][8].ph, at = C.basen[b][8].at;
  nahe(O.waffe(b, [], 0).ges, at * (von + bis) / 2);
  const w = O.waffe(b, ['100% increased Physical Damage', 'Adds 20 to 40 Physical Damage', '20% increased Attack Speed', 'Adds 10 to 30 Fire Damage', 'Adds 5 to 7 Chaos Damage', '+55 to maximum Life'], 20), s = Math.round(at * 120) / 100;
  nahe(w.ph, s * (Math.round((von + 20) * 2.4) + Math.round((bis + 40) * 2.4)) / 2); nahe(w.el, s * 20); nahe(w.ch, s * 6); nahe(w.ges, w.ph + w.el + w.ch);
  // Schaden, der nicht auf der Waffe selbst sitzt, zählt nicht
  nahe(O.waffe(b, ['Adds 5 to 9 Physical Damage to Attacks', '30% increased Elemental Damage with Attacks'], 0).ges, O.waffe(b, [], 0).ges);
  assert.equal(O.waffe(basis('Amethyst Ring'), [], 0), null);
});

test('Rüstung: gemischte Mods zählen für beides, Schmuck hat keine', () => {
  const b = basis('Wayfarer Jacket'), g = C.basen[b][8];
  assert.deepEqual(O.ruestung(b, ['50% increased Evasion and Energy Shield', '+30 to Evasion Rating', '20% increased Evasion Rating'], 20), { aw: Math.round((g.aw + 30) * 1.7 * 1.2), es: Math.round(g.es * 1.5 * 1.2) });
  assert.equal(O.ruestung(basis('Amethyst Ring'), [], 0), null);
});

test('Jede Mod-Zeile mit eigenem Schaden oder eigener Verteidigung wird verstanden', () => {
  for (const b of C.basen.map((_, i) => i).filter((i) => !C.basen[i][7] && !C.basen[i][6])) {
    const g = C.basen[b][8], leer = JSON.stringify(g.ph ? O.waffe(b, [], 20) : O.ruestung(b, [], 20));
    if (leer === 'null') continue;
    for (const f of R.familien(C.basen[b][4])) if ((f.art === 'p' || f.art === 's') && (g.ph ? /^(?:Adds # to # \w+ Damage|#% increased (?:Physical Damage|Attack Speed))(?: \/|$)/ : /^(?:\+# to Armour|\+# to Evasion Rating|#% increased (?:Armour|Evasion Rating|Energy Shield|Armour and Evasion|Armour and Energy Shield|Evasion and Energy Shield|Armour, Evasion and Energy Shield))(?: \/|$)/).test(f.en) && !(/^#%/.test(f.en) && !g.ph && !O.VERT.some(([k, n]) => g[k] && f.en.includes(n)))) assert.notEqual(JSON.stringify(O.mindestens(b, [f.stufen[0].i])[g.ph ? 'schaden' : 'vert']), leer, `${C.basen[b][0]}: ${f.en}`);
  }
});

test('Aus dem Text des Spiels, englisch und deutsch, mit Tausenderpunkten', () => {
  const e = O.ausText('Item Class: Bows\nQuality: +12% (augmented)\nPhysical Damage: 100-200 (augmented)\nElemental Damage: 10-20 (fire), 5-45 (lightning)\nChaos Damage: 4-6\nCritical Hit Chance: 5.50%\nAttacks per Second: 1.20\nRequires: Level 60');
  nahe(e.schaden.ph, 180); nahe(e.schaden.el, 48); nahe(e.schaden.ch, 6); nahe(e.schaden.ges, 234); assert.equal(e.krit, 5.5); assert.equal(e.vert, null);
  const d = O.ausText('Physischer Schaden: 1.100–1.200\nBlitzschaden: 1-99\nAngriffe pro Sekunde: 1,45\nKritische Trefferchance: 7,5%'); nahe(d.schaden.ph, 1667.5); nahe(d.schaden.el, 72.5); assert.equal(d.krit, 7.5);
  assert.deepEqual(O.ausText('Armour: 1,234 (augmented)\nEvasion Rating: 300\nEnergy Shield: 88').vert, { ru: 1234, aw: 300, es: 88 }); assert.deepEqual(O.ausText('Rüstung: 512\nRunenschutz: 40').vert, { ru: 512, wa: 40 }); assert.equal(O.ausText('Item Class: Rings\n+5 to maximum Life').schaden, null);
  nahe(O.mitGuete({ ph: 112, el: 30, ch: 0, ges: 142 }, 12).ges, 150); nahe(O.mitGuete({ ph: 100, el: 0, ch: 0, ges: 100 }, 0).ges, 120);
});

test('Summe der Widerstände: alle zählt dreifach, zwei Elemente doppelt, Chaos extra', () => {
  assert.deepEqual(O.summen(['+35% to Fire Resistance', '+12% to all Elemental Resistances', '+20% to Fire and Chaos Resistances', '+14% to Fire and Cold Resistances', '+95 to maximum Life', '+1% to all maximum Resistances', 'Minions have +20% to all Elemental Resistances']), { res: 119, chaos: 20, leben: 95, zr: 4 });
  assert.deepEqual(O.summen(['+35% zu Feuerwiderstand', '-12% zu allen Elementarwiderständen', '+20% zu Kälte- und Chaoswiderständen', '+14% zu Feuer- und Kältewiderstand', '+100 zu maximalem Leben']), { res: 47, chaos: 20, leben: 100, zr: 4 });
});
