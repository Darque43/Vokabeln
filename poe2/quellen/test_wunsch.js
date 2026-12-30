/* Prüft das Wunschfeld: typische Sätze (deutsch, englisch, Kurzformen, Tippfehler), dann jeden Mod beim Namen und zuletzt Unsinn.
   Starten:  node --test poe2/quellen/test_wunsch.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { R, C } = require('./hilfe.js');
require('../texte.js');
require('../wunsch.js');
const F = globalThis.POE2F, T = globalThis.POE2T;

const L = '+# to maximum Life', M = '+# to maximum Mana', FE = '+#% to Fire Resistance', KA = '+#% to Cold Resistance', BL = '+#% to Lightning Resistance', CH = '+#% to Chaos Resistance', ALLE = '+#% to all Elemental Resistances', TEMPO = '#% increased Movement Speed', AS = '#% increased Attack Speed', CS = '#% increased Cast Speed', PHYS = '#% increased Physical Damage', ES = '+# to maximum Energy Shield', MF = '#% increased Rarity of Items found';
const stufe = (x) => x.f.stufen.filter((s) => s.q === x.f.quelle).findIndex((s) => s.i === x.i) + 1;
const zahlen = (i) => (C.mods[i][R.TEN].match(/[\d.]+/g) || []).map(Number);

test('Typische Sätze', () => {
  const SAETZE = [
    ['Ring mit Leben und Feuerwiderstand', 'Ring', [L, FE]], ['Ring Leben Feuerresi Kälteresi', 'Ring', [L, FE, KA]], ['life ring with fire and cold res', 'Ring', [L, FE, KA]], ['Ring mit Feuer-, Kälte- und Blitzwiderstand', 'Ring', [FE, KA, BL]],
    ['Stiefel mit Lauftempo, Leben und zwei Widerständen', 'Boots', [TEMPO, L, FE, KA]], ['Stiefel MS Leben Resis', 'Boots', [TEMPO, L, FE, KA]], ['Ich brauche Stiefel für meine Hexe, mit denen ich schneller laufen kann', 'Boots', [TEMPO]], ['Ring mit alle Resis und Leben', 'Ring', [ALLE, L]], ['Stiefel mit allen Widerständen', 'Boots', [FE, KA, BL]],
    ['Amulett +3 Zauberstufen und Leben', 'Amulet', ['+# to Level of all Spell Skills', L]], ['Amulett plus drei zu allen Nahkampf-Fertigkeiten', 'Amulet', ['+# to Level of all Melee Skills']], ['amulet with +3 to level of all spell skills', 'Amulet', ['+# to Level of all Spell Skills']], ['Stab +5 Feuerzauberstufen', 'Staff', ['+# to Level of all Fire Spell Skills']],
    ['gloves with attack speed, life and armour also applies to elemental damage', 'Gloves', [AS, L, '+#% of Armour also applies to Elemental Damage']], ['Handschuhe mit Angriffstempo, Leben und Rüstung gilt auch für Elementarschaden', 'Gloves', [AS, L, '+#% of Armour also applies to Elemental Damage']],
    ['ring with physical damage to attacks, life and fire resistance', 'Ring', ['Adds # to # Physical Damage to Attacks', L, FE]], ['ring with increased lightning damage, mana and cast speed', 'Ring', ['#% increased Lightning Damage', M, CS]],
    ['Bogen mit physischem Schaden und Angriffstempo', 'Bow', [PHYS, AS]], ['Zweihand-Streitkolben phys und AS', 'Two Hand Mace', [PHYS, AS]], ['two handed sword with crit multi', 'Two Hand Sword', ['+#% to Critical Damage Bonus']], ['Speer mit Blitzschaden', 'Spear', ['Adds # to # Lightning Damage']],
    ['Zauberstab mit Zauberschaden und Zaubertempo', 'Wand', ['#% more Spell Damage', CS]], ['Körperrüstung mit ES und Leben', 'Body Armour', [ES, L]], ['Rüstung mit Leben', 'Body Armour', [L]], ['Helm mit Rüstung und Leben', 'Helmet', ['+# to Armour', L]], ['Handschuhe mit Tempo', 'Gloves', [AS]], ['Köcher mit zusätzlichem Pfeil', 'Quiver', ['Bow Attacks have +#% Surpassing chance to fire an additional Projectile']],
    ['Ring mit Magic Find, Mana und Chaosresi', 'Ring', [MF, M, CH]], ['Rign mit Lebn und Feuerwiederstand', 'Ring', [L, FE]], ['Resiring', 'Ring', [FE, KA]], ['Gürtel mit Staerke', 'Belt', ['+# to Strength']], ['Wappenschild max Feuerresi', 'CrestShield', ['+#% to Maximum Fire Resistance']],
  ];
  const falsch = [];
  for (const [s, k, en] of SAETZE) { const x = F.lies(s), ist = x && x.k ? [x.k, ...x.w.map((y) => y.f.en).sort()] : [x && x.k], soll = [k, ...en.slice().sort()]; if (JSON.stringify(ist) !== JSON.stringify(soll) || x.offen.length) falsch.push(`${s} → ${ist.join(', ')}${x ? ' · offen: ' + x.offen : ''}`); }
  // Ändert ein Patch einzelne Mods, soll das die Aktualisierung nicht aufhalten – das meiste muss aber stimmen
  assert.ok(falsch.length <= SAETZE.length * 0.1, falsch.join('\n'));
  if (falsch.length) console.log('nicht wie erwartet:\n' + falsch.join('\n'));
});

test('Zahlen, Stufen und Level zählen mit', () => {
  const w = (s, n = 0) => F.lies(s).w[n];
  for (const s of ['Ring mit 100 Leben', 'Ring Leben 100', 'Ring mit mindestens 100+ Leben', 'Ring mit Leben ab 100']) { const x = w(s), l = x.f.stufen.filter((y) => y.q === 'normal'), n = stufe(x); assert.ok(Math.max(...zahlen(x.i)) >= 100, s); assert.ok(Math.max(...zahlen(l[n].i)) < 100, s + ': eine Stufe tiefer reicht schon nicht mehr'); }
  const a = F.lies('Gürtel Leben 100 Mana 50'), b = F.lies('Gürtel 100 Leben 50 Mana'); assert.deepEqual(a.w.map((x) => x.i), b.w.map((x) => x.i), 'Zahl davor oder dahinter');
  assert.deepEqual(F.lies('Ring T1 Leben T2 Feuerresi').w.map(stufe), [1, 2]); assert.deepEqual(F.lies('Ring Leben Stufe 1, Feuerresi T2').w.map(stufe), [1, 2]);
  assert.equal(stufe(w('Ring mit bestem Leben')), 1); assert.ok(stufe(w('Ring mit viel Leben')) <= stufe(w('Ring mit Leben')));
  // Eine genannte Stufe ist die, die auf dem Gegenstand steht – auch bei niedrigem Itemlevel, wo es T1 noch nicht gibt
  const fuenf = F.lies('Vile Robe item level 64 with life t5, fire resistance t4 and cold resistance t4'); assert.equal(fuenf.ilvl, 64); assert.deepEqual(fuenf.w.map(stufe), [5, 4, 4]); assert.equal(fuenf.knapp.length, 0);
  const eins = F.lies('Vile Robe item level 64 with life t1'); assert.ok(stufe(eins.w[0]) > 1); assert.equal(eins.knapp[0].t, 1); assert.ok(eins.knapp[0].ab > 64);
  const zuviel = F.lies('Ring mit 900 Leben'); assert.equal(stufe(zuviel.w[0]), 1); assert.equal(zuviel.knapp.length, 1); assert.ok(zuviel.knapp[0].hoechstens < 900);
  const tief = F.lies('Stiefel für Level 30 mit Leben'); assert.equal(tief.ilvl, 30); assert.ok(C.basen[tief.b][3] <= 30); assert.ok(C.mods[tief.w[0].i][R.LVL] <= 30);
  assert.equal(F.lies('Itemlevel 75 Ring mit Leben').ilvl, 75); assert.equal(F.lies('Ring mit Leben').ilvl, 82);
});

test('Basis: beim Namen genannt, passend zur Grundeigenschaft, zur Klasse oder zur Rüstungsart', () => {
  const name = (s, art) => C.basen[F.lies(s, art).b][0], ar = (s, art) => C.basen[F.lies(s, art).b][8].ar;
  assert.equal(name('Goldring mit Leben'), 'Gold Ring'); assert.equal(name('gold ring life'), 'Gold Ring'); assert.equal(name('Ring mit Feuerwiderstand'), 'Ruby Ring'); assert.equal(name('Ring mit Seltenheit'), 'Gold Ring'); assert.equal(name('Ring mit Feuer- und Kälteresi'), 'Two-Stone Ring');
  assert.equal(ar('Helm für Hexe mit Leben'), 'I'); assert.equal(ar('Helm für einen Mönch mit Leben'), 'GI'); assert.equal(ar('Helm mit Energieschild und Leben'), 'I');
  assert.equal(ar('body armour with evasion, energy shield and life'), 'GI'); assert.equal(ar('body armour with armour, evasion and life'), 'SG'); assert.equal(ar('Helm mit Leben', 'G'), 'G'); assert.equal(ar('Helm für Krieger mit Leben', 'G'), 'S', 'was im Text steht, geht vor'); assert.ok(F.lies('Helm mit Leben').arten.length > 3); for (const s of ['Helm für Krieger mit Leben', 'Körperrüstung mit Leben, Energieschild und Resis', 'Ring mit Leben']) assert.equal(F.lies(s).arten.length, 0, s + ': nichts zu wählen');
  for (const s of ['Ring mit Leben', 'Amulett mit Mana', 'Ring']) assert.doesNotMatch(C.basen[F.lies(s).b][8].ie || '', /Modifiers? allowed/, s + ': keine Sonderbasis vorschlagen');
});

test('Wegsteine und Tafeln: gemeint ist die Belohnung, und die Stufe zählt', () => {
  const name = (s) => C.basen[F.lies(s).b][0], text = (s) => F.lies(s).w.map((y) => C.mods[y.i][R.TEN]);
  for (const [s, n] of [['waystone with pack size', 15], ['t12 waystone with rarity', 12], ['waystone tier 14 with rare monsters', 14], ['Waystone (Tier 11) with pack size', 11], ['Wegstein Stufe 13 mit Seltenheit', 13], ['tier 16 map', 16]]) assert.equal(name(s), `Waystone (Tier ${n})`, s);
  for (const [s, was] of [['waystone with pack size', /more Pack size/], ['waystone with rare monsters', /more Magic and Rare Monsters/], ['waystone with item rarity', /more Rarity of Items/], ['waystone with more waystones', /more Waystones found/], ['maps with monster effectiveness', /more Effectiveness/]]) { const l = text(s); assert.equal(l.length, 1, s); assert.match(l[0], was, s); assert.doesNotMatch(l[0], /maximum Player Resistances/, s); }
  // Es ist der Mod mit dem meisten davon
  const [m] = text('waystone with pack size'), alle = R.familien(C.basen[F.lies('waystone').b][4]).filter((f) => f.quelle === 'normal' && !/maximum Player/.test(f.en)).map((f) => +(C.mods[f.stufen[0].i][R.TEN].match(/(\d+)% more Pack size/) || [0, 0])[1]); assert.equal(+m.match(/(\d+)% more Pack size/)[1], Math.max(...alle));
  assert.equal(text('waystone with pack size, rare monsters, rarity and more waystones').length, 4, 'vier Wünsche, vier verschiedene Mods');
  assert.deepEqual(F.lies('waystone with pack size 10%').knapp, []);
  const t = F.lies('overseer tablet with waystones, rarity and rare monsters'); assert.equal(C.basen[t.b][0], 'Overseer Tablet'); assert.equal(t.w.length, 3); assert.equal(t.offen.length + t.fehlt.length, 0);
});

test('Was nicht geht, wird gesagt', () => {
  const x = F.lies('Ring mit Lauftempo'); assert.equal(x.w.length, 0); assert.deepEqual(x.fehlt[0].wo, ['Boots']);
  const y = F.lies('Ring mit Feuer-, Kälte-, Blitz- und Chaoswiderstand'); assert.equal(y.w.length, 3); assert.equal(y.zuviel[0].grund, 'voll');
  const z = F.lies('Leben und Lauftempo'); assert.equal(z.k, null); assert.deepEqual(z.vorschlaege, ['Boots']);
  assert.ok(F.lies('Axt mit Schaden').ungespielt); assert.equal(F.lies('Kopfjäger').verstanden, false); assert.deepEqual(F.lies('Ring mit Leben und Quatschkram').offen, ['quatschkram']);
  assert.equal(F.lies(''), null); assert.equal(F.lies('  a '), null);
  assert.equal(F.lies('Ring, es soll Leben haben').w.length, 1, '„es“ ist kein Energieschild');
});

test('Jeder Mod ist unter seinem kurzen Namen zu finden', () => {
  let n = 0, gut = 0; const weg = new Set();
  for (const k of new Set(C.basen.filter((x) => !x[7]).map((x) => x[2]))) { const da = new Set(); for (const { pool } of F.toepfe(k)) for (const f of R.familien(pool)) {
    if (f.quelle !== 'normal' || (f.art !== 'p' && f.art !== 's') || !T.KURZ[f.en] || da.has(f.en) || !/^[A-Z]/.test(k) || k === 'Coin' || /Axe|Claw|Flail/.test(k)) continue;
    da.add(f.en); n++; const x = F.lies(`${C.klassen[k][0]} mit ${T.KURZ[f.en]}`); if (x && x.w.some((y) => y.f.en === f.en)) gut++; else weg.add(T.KURZ[f.en]);
  } }
  assert.ok(n > 300 && gut / n > 0.9, `${gut} von ${n}, es fehlen: ${[...weg].join(', ')}`);
  const alle = new Set(C.basen.flatMap((x) => (x[7] ? [] : [x[4]])).filter((x, i, l) => l.indexOf(x) === i).flatMap((p) => R.familien(p).map((f) => f.en.toLowerCase()))), g = F.genannte(), fort = g.filter((x) => !alle.has(x.toLowerCase()));
  assert.ok(fort.length <= g.length * 0.1, 'diese Mods gibt es so nicht mehr: ' + fort.join(' | '));
});

test('Unsinn bringt nichts durcheinander, und schnell ist es auch', () => {
  let saat = 7; const rnd = () => (saat = (saat * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const w = 'ring Helm mit und , + 3 100 % T1 T99 leben feuer- Resi Stufe Level 82 ES „ “ ( [ \\ * ? . / & zwei alle + - Axt Schild max Zauber stufen level fertigkeit Übung 🙂 ß — ilvl phys krit extra schaden'.split(' '), t0 = Date.now();
  for (let n = 0; n < 1500; n++) {
    const s = Array.from({ length: 1 + Math.floor(rnd() * 12) }, () => w[Math.floor(rnd() * w.length)]).join(rnd() < 0.2 ? '' : ' '), x = F.lies(s);
    if (!x) continue;
    for (const y of x.w) { assert.ok(y.f.stufen.some((q) => q.i === y.i), s); assert.ok(C.mods[y.i][R.LVL] <= x.ilvl, s); }
    if (x.k && !x.ungespielt) { assert.equal(C.basen[x.b][2], x.k, s); const h = R.hoechst(R.neu(x.b, x.ilvl), R.NUR_MAGISCH.has(x.k) ? 1 : 2); for (const a of ['p', 's']) assert.ok(x.w.filter((y) => y.f.art === a).length <= h[a], s); }
  }
  assert.ok(Date.now() - t0 < 20000, 'zu langsam');
});
