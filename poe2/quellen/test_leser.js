/* Prüft den Leser: erzeugt zufällige Gegenstände jeder Art, schreibt sie wie das Spiel als Text (deutsch und englisch, mit und ohne
   Angaben zu den Mods) und liest sie wieder ein.   Starten:  node --test poe2/quellen/test_leser.js */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { R, C } = require('./hilfe.js');
require('../leser.js');
const L = globalThis.POE2L;
const KLASSEN = [...new Set(C.basen.filter((x) => !x[7]).map((x) => x[2]))];
const SELTEN = { de: ['Normal', 'Magisch', 'Selten'], en: ['Normal', 'Magic', 'Rare'] };

/** Zufälliger Gegenstand: gewöhnliche Mods, manchmal einer aus Essenz oder Entweihung. */
function wuerfle(k, rnd) {
  const l = C.basen.map((_, i) => i).filter((i) => C.basen[i][2] === k && !C.basen[i][7]), b = l[Math.floor(rnd() * l.length)], ilvl = 60 + Math.floor(rnd() * 25), it = R.neu(b, ilvl);
  it.r = R.NUR_MAGISCH.has(k) || rnd() < 0.15 ? 1 : 2;
  const dazu = (i, x) => { if (i >= 0) { it.mods.push(Object.assign({ i, a: C.mods[i][R.ART] }, x)); return true; } return false; };
  const f = R.familien(it.pool);
  if (it.r === 2 && rnd() < 0.35) { const g = f.filter((x) => (x.art === 'p' || x.art === 's') && x.quelle === (rnd() < 0.5 ? 'essenz' : 'entweiht')); if (g.length) { const x = g[Math.floor(rnd() * g.length)], s = x.stufen[Math.floor(rnd() * x.stufen.length)]; if (s.l <= ilvl) dazu(s.i, x.quelle === 'entweiht' ? { d: true } : { c: true }); } }
  const h = R.hoechst(it), n = 1 + Math.floor(rnd() * (h.p + h.s));
  while (it.mods.length < n && dazu(R.ziehe(it, 0, null, rnd))) ;
  if (it.r === 2 && it.mods.length > 3 && rnd() < 0.2) { const m = it.mods.find((x) => !x.d && !x.c); if (m) m.f = true; }
  return it;
}
/** So kopiert das Spiel den Gegenstand. genau = mit Strg+Alt+C */
function schreibe(it, s, genau, rnd) {
  const b = C.basen[it.b], de = s === 'de', name = b[de ? 1 : 0], zeichen = (m) => (m.d ? ' (desecrated)' : '') + (m.f ? ' (fractured)' : '') + (m.c && !genau ? ' (crafted)' : '');
  const aus = [`${de ? 'Gegenstandsklasse' : 'Item Class'}: ${C.klassen[it.k][de ? 0 : 1]}`, `${de ? 'Seltenheit' : 'Rarity'}: ${SELTEN[s][it.r]}`];
  if (it.r === 2) aus.push(de ? 'Hass-Pelz' : 'Hate Pelt', name); else if (it.r === 1) aus.push(de ? `Gesunde ${name} des Fuchses` : `Healthy ${name} of the Fox`); else aus.push(de ? `${name} (hochwertig)` : `Superior ${name}`);
  aus.push('--------', de ? 'Rüstung: 1250 (augmented)' : 'Armour: 1250 (augmented)', '--------', de ? 'Erfordert: Stufe 65, 121 Str' : 'Requires: Level 65, 121 Str', '--------', `${de ? 'Gegenstandsstufe' : 'Item Level'}: ${it.ilvl}`);
  const imp = String(b[8][de ? 'id' : 'ie'] || '');
  if (imp) aus.push('--------', ...(genau ? [de ? '{ Impliziter Modifikator }' : '{ Implicit Modifier }'] : []), ...imp.split('\n').map((z) => z.replace(R.SPANNE, (_, a) => a) + (genau ? '' : ' (implicit)')));
  aus.push('--------', de ? '10% erhöhte Rüstung (rune)' : '10% increased Armour (rune)');
  if (it.mods.length) aus.push('--------');
  if (genau) for (const m of it.mods) {
    const x = C.mods[m.i], t = R.familien(it.pool).flatMap((f) => f.stufen).find((q) => q.i === m.i).t, v = R.werte(m, rnd), text = R.textMitWert(m, rnd, s === 'de').split('\n'), vor = x[de ? R.TDE : R.TEN].split('\n');
    aus.push(de ? `{ ${m.a === 'p' ? 'Präfix' : 'Suffix'}-Modifikator "${x[R.NDE]}" (Level: ${t}) — Leben }` : `{ ${m.a === 'p' ? 'Prefix' : 'Suffix'} Modifier "${x[R.NEN]}" (Tier: ${t}) — Life }`);
    vor.forEach((z, n) => { let k = 0; const werte = text[n].match(/\d+(?:\.\d+)?/g) || [], alle = [...z.matchAll(/\((-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)\)|\d+(?:\.\d+)?/g)]; aus.push(z.replace(/\((-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)\)|\d+(?:\.\d+)?/g, (g) => { const w = werte[k++]; return g.startsWith('(') ? w + g : w; }) + zeichen(m)); assert.ok(alle.length === werte.length || v); });
  } else {
    // Gleiche Zeilen zählt das Spiel zusammen
    const zeilen = new Map();
    for (const m of it.mods) for (const z of R.textMitWert(m, rnd, s === 'de').split('\n')) { const t = L.vorlage(z), e = zeilen.get(t.t); if (e) { e.v = e.v.map((x, n) => x + t.v[n][0]); e.m.push(m); } else zeilen.set(t.t, { z, v: t.v.map((x) => x[0]), m: [m] }); }
    const l = [...zeilen.values()].map((e) => { let n = 0; return e.z.replace(/[+-]?\d+(?:\.\d+)?/g, (g) => (g.startsWith('+') ? '+' : '') + Math.round(e.v[n++] * 100) / 100) + (e.m.length === 1 ? zeichen(e.m[0]) : ''); });
    for (let n = l.length - 1; n > 0; n--) { const j = Math.floor(rnd() * (n + 1)); [l[n], l[j]] = [l[j], l[n]]; }
    aus.push(...l);
  }
  if (it.verderbt) aus.push('--------', de ? 'Verderbt' : 'Corrupted');
  return aus.join('\n');
}
const gleich = (it, g) => { const a = it.mods.map((m) => m.i).sort((x, y) => x - y), b = g.mods.map((m) => m.i).sort((x, y) => x - y); return a.length === b.length && a.every((x, n) => x === b[n]); };
/** Gleicher Text, gleiche Seite: Für den Spieler ist es derselbe Mod (z. B. Essenz und gewöhnliche Stufe mit denselben Werten). */
const gleichwertig = (it, g) => { const s = (i) => C.mods[i][R.ART] + C.mods[i][R.TEN], a = it.mods.map((m) => s(m.i)).sort(), b = g.mods.map((m) => s(m.i)).sort(); return a.length === b.length && a.every((x, n) => x === b[n]); };

for (const genau of [true, false]) test(genau ? 'Mit Angaben zu den Mods ist alles eindeutig' : 'Ohne Angaben findet der Leser fast immer dieselben Mods', () => {
  const rnd = R.zufall(genau ? 5 : 9);
  let n = 0, gut = 0, unsicher = 0; const daneben = [];
  for (const k of KLASSEN) for (let x = 0; x < 24; x++) {
    const it = wuerfle(k, rnd), s = x % 2 ? 'de' : 'en', text = schreibe(it, s, genau, rnd), g = L.lies(text);
    n++;
    assert.equal(g.art, 'gegenstand', text); assert.ok(g.b === it.b || (C.basen[g.b][1] === C.basen[it.b][1] && C.basen[g.b][4] === it.pool), `Basis: ${text}`); assert.equal(g.ilvl, it.ilvl); assert.equal(g.r, it.r); assert.equal(g.en, s === 'en');
    if (genau && gleich(it, g)) for (const m of g.mods) { const soll = it.mods.find((y) => y.i === m.i); assert.equal(R.textMitWert(m, null, true), R.textMitWert(soll, null, true), 'Werte bleiben erhalten\n' + text); assert.ok(!m.d === !soll.d && !m.f === !soll.f, text); }
    if (gleich(it, g) || gleichwertig(it, g)) gut++; else { if (!g.sicher) unsicher++; daneben.push(`${k}: soll ${it.mods.map((m) => C.mods[m.i][R.ID])} ist ${g.mods.map((m) => C.mods[m.i][R.ID])} rest ${g.rest.join(' | ')}`); }
  }
  console.log(`# ${gut} von ${n} richtig, ${unsicher} der übrigen als unsicher gemeldet`);
  if (process.env.ZEIG) console.log(daneben.slice(0, +process.env.ZEIG).join('\n'));
  assert.ok(gut / n > (genau ? 0.995 : 0.9), daneben.slice(0, 8).join('\n'));
});

const kopf = (r, ...n) => [`Seltenheit: ${r}`, ...n, '--------'];
test('Besondere Gegenstände werden erkannt', () => {
  assert.equal(L.lies('').art, 'leer');
  for (const t of ['Hallo Welt', 'https://example.com', '+5']) assert.ok(!L.lies(t).mods.length && ['unbekannt', 'ohneBasis'].includes(L.lies(t).art), t);
  const u = L.lies(['Gegenstandsklasse: Gürtel', ...kopf('Einzigartig', 'Kopfjäger', 'Schwerer Gürtel'), 'Gegenstandsstufe: 82'].join('\n'));
  assert.equal(u.art, 'unikat'); assert.equal(u.name, 'Kopfjäger');
  assert.equal(L.lies(['Gegenstandsklasse: Stapelbare Währung', ...kopf('Währung', 'Göttliche Sphäre'), 'Stapelgröße: 3/10'].join('\n')).art, 'waehrung');
  assert.equal(L.lies(['Item Class: Skill Gems', 'Rarity: Gem', 'Spark', '--------', 'Level: 12'].join('\n')).art, 'gemme');
  const ohne = L.lies(['Gegenstandsklasse: Ringe', ...kopf('Selten', 'Gibt es nicht', 'Phantasiering'), '+50 zu maximalem Leben'].join('\n'));
  assert.equal(ohne.art, 'ohneBasis'); assert.equal(ohne.k, 'Ring');
  const b = C.basen.findIndex((x) => x[0] === 'Amethyst Ring');
  assert.equal(L.lies(['Gegenstandsklasse: Ringe', ...kopf('Selten', 'Gibt es nicht', 'Phantasiering'), '+50 zu maximalem Leben'].join('\n'), { b }).mods.length, 1, 'Basis von Hand ergänzt');
});

const RING = ['Gegenstandsklasse: Ringe', ...kopf('Selten', 'Greifenschlinge', 'Amethystring'), 'Gegenstandsstufe: 82', '--------'];
const finde = (g, r) => g.mods.find((m) => r.test(C.mods[m.i][R.TDE]));
test('Verderbt, gespiegelt, verdeckt, brüchig und Qualität', () => {
  const g = L.lies([...RING, '+10% zu Chaoswiderstand (implicit)', '--------', '+95 zu maximalem Leben (fractured)', '+32% zu Feuerwiderstand', '15% erhöhte Zaubergeschwindigkeit (desecrated)', '--------', 'Verderbt', '--------', 'Gespiegelt', '--------', 'Hinweis: ~price 5 divine'].join('\n'));
  assert.ok(g.verderbt && g.gespiegelt); assert.equal(g.implizit.length, 1); assert.equal(g.mods.length, 3); assert.deepEqual(g.rest, []);
  assert.ok(finde(g, /maximalem Leben/).f && finde(g, /Zaubergeschw/).d);
  for (const z of [['Entweihtes Präfix'], ['{ Entweihter Präfix-Modifikator }', 'Entweihtes Präfix'], ['{ Desecrated Prefix Modifier }', 'Desecrated Prefix']]) assert.deepEqual(L.lies([...RING, '+32% zu Feuerwiderstand', ...z].join('\n')).verdeckt, ['p'], z.join());
  const it = L.alsGegenstand(L.lies([...RING, 'Entweihtes Präfix'].join('\n'))); assert.equal(it.mods.length, 1); assert.equal(it.mods[0].i, -1);
  assert.ok(L.lies([...RING, 'Nicht identifiziert'].join('\n')).unident);
  // Katalysator: 20 % auf Leben-Mods. 150 liegt über der besten Stufe (120-134), passt aber mit Qualität
  const q = L.lies(['Gegenstandsklasse: Ringe', ...kopf('Selten', 'Greifenschlinge', 'Amethystring'), 'Qualität (Lebens-Modifikatoren): +20% (augmented)', '--------', 'Gegenstandsstufe: 82', '--------', '+150 zu maximalem Leben', '+32% zu Feuerwiderstand'].join('\n'));
  assert.equal(q.guete, 20); assert.equal(q.mods.length, 2); assert.deepEqual(q.rest, []);
});

test('Abgeschriebene Texte: Tippfehler, Beistriche, fehlende Angaben', () => {
  const g = L.lies(['Greifenschlinge', 'Amethystring', '+95 zu maximalen Leben', '+32 % zu Feuerwiderstand', '+28% zu Kaltewiderstand'].join('\n'));
  assert.equal(g.b, C.basen.findIndex((x) => x[0] === 'Amethyst Ring')); assert.equal(g.r, 2); assert.equal(g.mods.length, 3); assert.deepEqual(g.rest, []);
  const w = L.lies(['Rarity: Rare', 'Doom Bite', 'Withered Wand', '--------', 'Item Level: 82', '--------', '{ Prefix Modifier "Unheard" (Tier: 4) }', '71(65-74)% increased Nonsense', '{ Suffix Modifier "of the Apt" (Tier: 4) }', '20% reduced Attribute Requirements'].join('\n'));
  assert.equal(w.mods.length, 1); assert.deepEqual(w.rest, ['71(65-74)% increased Nonsense'], 'Unbekanntes wird gemeldet, nicht geraten');
});
