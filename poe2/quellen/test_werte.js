/* Prüft Schaden pro Sekunde, Verteidigung und Summen (werte.js).   Starten im Ordner poe2:  node --test quellen/test_werte.js */
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const { R, C, basis } = require('./hilfe.js');
require('../leser.js'); require('../werte.js');
const O = globalThis.POE2O, L = globalThis.POE2L, D = globalThis.POE2D, nahe = (x, y) => assert.ok(Math.abs(x - y) < 0.051, `${x} statt ${y}`);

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

/* ---------------------------------------------------------------- Mehrere Gegenstände */
const ohneRahmen = (t) => t.split('\n').map((z) => z.trim()).join('\n'), nimm = (t) => O.ding(t, L.zeilen(t));
const STIEFEL = ohneRahmen(`Item Class: Boots
  Rarity: Rare
  Victory Pace
  Steeltoe Boots
  --------
  Quality: +20% (augmented)
  Evasion Rating: 312 (augmented)
  Energy Shield: 1,040
  --------
  Requires: Level 65, 100 Dex
  --------
  Sockets: S
  --------
  Item Level: 80
  --------
  +18% to Fire Resistance (rune)
  --------
  { Prefix Modifier "Cheetah's" (Tier: 1) — Speed }
  35% increased Movement Speed
  { Prefix Modifier "Fleet" (Tier: 2) — Evasion }
  +40(30-45) to Evasion Rating
  { Suffix Modifier "of the Drake" (Tier: 3) — Fire }
  +34(31-35)% to Fire Resistance (desecrated)
  (Resistance reduces damage taken)
  { Suffix Modifier "of the Student" (Tier: 1) — Attribute }
  +12 to all Attributes
  --------
  Note: ~b/o 5 exalted`);

test('Alle Zeilen eines Textes: ohne Kopf, Spannen, Zusätze und Beschreibungen', () => {
  assert.deepEqual(L.zeilen(STIEFEL), ['+18% to Fire Resistance', '35% increased Movement Speed', '+40 to Evasion Rating', '+34% to Fire Resistance', '+12 to all Attributes']);
  assert.deepEqual(L.zeilen('Gegenstandsklasse: Ringe\nSeltenheit: Selten\nGurt 7\n--------\nErfordert: Stufe 40\n--------\n+7(5-10)% zu Chaoswiderstand (implizit)\n--------\n+95 zu maximalem Leben\n12,5% erhöhte Zaubergeschwindigkeit (angefertigt)\n--------\nVor 300 Jahren ging er verloren.'), ['Gurt 7', '+7% zu Chaoswiderstand', '+95 zu maximalem Leben', '12.5% erhöhte Zaubergeschwindigkeit']);
  assert.deepEqual(L.fassungen(STIEFEL), { n: 1, voll: true }); assert.deepEqual(L.fassungen('Fassungen: S S\n+5 zu Stärke'), { n: 2, voll: false }); assert.deepEqual(L.fassungen(''), { n: 0, voll: false });
});

test('Bekannte Werte: jede Mod-Zeile sagt auf Deutsch und Englisch dasselbe', () => {
  let ja = 0;
  for (const m of C.mods) { const de = m[R.TDE].split('\n'); m[R.TEN].split('\n').forEach((t, n) => { if (/ in Radius /.test(t)) return; const wert = (x) => JSON.stringify(O.bekannt(String(x).replace(R.SPANNE, (_, a) => a))); if (wert(t) !== '[]') ja++; assert.equal(wert(de[n]), wert(t), `${t} | ${de[n]}`); }); }
  assert.ok(ja > 300, ja);
  const w = (t) => Object.fromEntries(O.bekannt(t));
  assert.deepEqual(w('+12% to all Elemental Resistances'), { feuer: 12, kalt: 12, blitz: 12 }); assert.deepEqual(w('-10% to all Maximum Elemental Resistances'), { mfeuer: -10, mkalt: -10, mblitz: -10 }); assert.deepEqual(w('+1% to all maximum Resistances'), { mfeuer: 1, mkalt: 1, mblitz: 1, mchaos: 1 });
  assert.deepEqual(w('15% reduced Movement Speed'), { tempo: -15 }); assert.deepEqual(w('+14 to Strength and Dexterity'), { st: 14, ge: 14 }); assert.deepEqual(w('30% verringerte Bewegungsgeschwindigkeit'), { tempo: -30 });
  for (const t of ['+5% to Chaos Resistance per Socket filled', 'Minions have +20% to all Elemental Resistances', '10% increased Movement Speed when on Full Life', 'Damage Penetrates 10% Fire Resistance', '+3 to Spirit per Level']) assert.deepEqual(O.bekannt(t), [], t);
});

test('Was man trägt, zusammengezählt: Verteidigung aus dem Kopf nicht doppelt, Widerstände gegen die Grenze', () => {
  const s = O.gesamt([nimm(STIEFEL), nimm('Item Class: Rings\nRarity: Unique\nX\nY\n--------\n+80 to Evasion Rating\n+60 to maximum Life\n+11% to Fire and Chaos Resistances\n+2% to Maximum Fire Resistance'), nimm('Item Class: Sceptres\nSpirit: 124 (augmented)\n--------\n24% increased Spirit\n+10 to Strength')]);
  assert.deepEqual(s, { aw: 392, es: 1040, feuer: 63, tempo: 35, st: 22, ge: 12, in: 12, leben: 60, chaos: 11, mfeuer: 2, wille: 124 });
  const r = Object.fromEntries(O.widerstaende(s, { feuer: -50, kalt: -45, blitz: -60 }).map((x) => [x.k, [x.w, x.max, x.fehlt]]));
  assert.deepEqual(r, { feuer: [13, 77, 64], kalt: [-45, 75, 120], blitz: [-60, 75, 135], chaos: [11, 75, 64] });
  assert.deepEqual(O.widerstaende({ feuer: 200, mfeuer: 40 })[0], { k: 'feuer', name: 'Fire', w: 200, max: 90, fehlt: 0 });
});

test('Vergleich: was besser und was schlechter wird, auch bei Nachteilen', () => {
  const v = (a, b) => Object.fromEntries(O.vergleich(nimm(a), nimm(b)).map((x) => [x.name || (x.b || x.a), x.d]));
  const neu = STIEFEL.replace('35% increased Movement', '30% increased Movement').replace('312 (augmented)', '400').replace('+12 to all Attributes', '+30% to Cold Resistance\n12% increased Rarity of Items found\n5% reduced Attack Speed');
  assert.deepEqual(v(STIEFEL, neu), { Evasion: 88, 'Movement Speed': -5, 'Cold Resistance': 30, Strength: -12, Dexterity: -12, Intelligence: -12, 'Rarity of Items found': 12, '5% reduced Attack Speed': -5 });
  assert.deepEqual(v(STIEFEL, STIEFEL), {});
  // Eigene Mods einer Waffe stecken im Schaden pro Sekunde, zwei gleiche Zeilen zählen zusammen
  const w = (ph, extra) => `Item Class: Bows\nRarity: Rare\nA\nB\n--------\nPhysical Damage: ${ph}\nCritical Hit Chance: 5.00%\nAttacks per Second: 1.00\n--------\nAdds 5 to 9 Fire Damage\n20% increased Attack Speed\n${extra}`;
  assert.deepEqual(v(w('100-200', '+2 to Level of all Projectile Skills'), w('150-250', '+3 to Level of all Projectile Skills\n+1 to Level of all Projectile Skills\nAdds 1 to 3 Fire damage to Attacks')), { 'Damage per second': 50, '+4 to Level of all Projectile Skills': 2, 'Adds 1 to 3 Fire damage to Attacks': 2 });
  for (const t of ['20% reduced Attribute Requirements', '15% reduced Poison Duration on you', '-20 Physical Damage taken from Attack Hits', '10% less Damage taken if you have not been Hit Recently', 'Enemies you Curse have -8% to Chaos Resistance', '10% increased Mana Cost Efficiency', '30% reduced Flask Charges used', 'Hits against you have 20% reduced Critical Damage Bonus'])
    assert.ok(O.vergleich(nimm(''), nimm(t))[0].d > 0, 'gut: ' + t);
  for (const t of ['20% increased Attribute Requirements', '10% increased Mana Cost of Skills', '15% less maximum Mana', '10% increased Damage taken', 'Lose 1% of maximum Life per second', '-15 to Accuracy Rating', '25% reduced Light Radius', '30% of Damage taken bypasses Energy Shield', '50% slower start of Energy Shield Recharge'])
    assert.ok(O.vergleich(nimm(''), nimm(t))[0].d < 0, 'schlecht: ' + t);
});
