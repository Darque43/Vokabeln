/* Prüft die Karten (daten/baum.js) und das Rechnen darauf (baumwerk.js). Starten im Ordner poe2:  node --test quellen/test_baum.js */
'use strict';
const { test } = require('node:test'), assert = require('node:assert');
require('../daten/baum.js'); require('../daten/passive.js'); require('../baumwerk.js');
const D = globalThis.POE2D, B = D.baum, V = globalThis.POE2V, p = V.karte('p');
const lage = (n) => V.lageVon(n), zug = (n, k) => V.zugang(k || p, lage(n));

/** Hängt alles Genommene am Start, und zwar über erlaubte Knoten? */
function heil(k, z, g) { assert.equal(V.verbunden(k, z, g).size, g.size, 'nicht alles hängt am Start'); for (const n of g) assert.ok(!z.zu[n], 'gesperrter Knoten ' + k.id[n]); }

test('Karten: vollständig, jede Verbindung führt zu einem Knoten, alles ist erreichbar', () => {
  assert.ok(p.N > 4000 && p.kanten.length / 3 > 4500, 'Passivbaum zu klein');
  assert.equal(p.start.length, 6);
  for (const name of Object.keys(B.karten)) {
    const k = V.karte(name), z = name === 'p' ? null : V.zugang(k, null);
    assert.equal(k.nr.size, k.N, 'doppelte Kennung in ' + name);
    for (let i = 0; i < k.kanten.length; i += 3) assert.ok(k.kanten[i] >= 0 && k.kanten[i] < k.N && k.kanten[i + 1] >= 0 && k.kanten[i + 1] < k.N && k.kanten[i] !== k.kanten[i + 1], name);
    for (let n = 0; n < k.N; n++) assert.ok(B.texte[k.text[n]], `Text fehlt: ${name} ${k.id[n]}`);
    if (z) { const { weit } = V.suche(k, z, new Set(), -1); for (let n = 0; n < k.N; n++) assert.ok(weit[n] < 1e9, `nicht erreichbar: ${name} ${k.id[n]}`); }
  }
  for (const [id, name, start, asz] of B.klassen) { assert.ok(p.nr.has(start), name); assert.ok(asz.length >= 2, id); for (const a of asz) assert.ok(B.karten[a[2]], 'Karte fehlt: ' + a[1]); }
});

test('Klassen: jede findet von ihrem Start aus fast den ganzen Baum, andere Starts und fremde Knoten bleiben gesperrt', () => {
  for (const [, name, start] of B.klassen) {
    const z = zug(name), { weit } = V.suche(p, z, new Set(), -1);
    assert.deepEqual(z.start, [p.nr.get(start)]);
    let n = 0; for (let i = 0; i < p.N; i++) if (weit[i] < 1e9) n++;
    assert.ok(n > 0.93 * p.N, `${name}: nur ${n}`);
  }
  assert.ok(zug('Oracle').zu.reduce((a, b) => a + b, 0) < zug('Shaman').zu.reduce((a, b) => a + b, 0), 'Oracle hat zusätzliche Knoten');
  assert.equal(V.lageVon('Gibt es nicht'), null);
});

test('Große Passive aus dem Nachschlagewerk stehen auf der Karte', () => {
  const da = new Set(), fehlt = [];
  for (const name of Object.keys(B.karten)) { const k = V.karte(name); for (let n = 0; n < k.N; n++) da.add(B.texte[k.text[n]][0]); }
  for (const h of Object.values(B.anders)) for (const t of Object.values(h)) da.add(B.texte[t][0]);
  for (const x of D.passive.liste) if (x[2] !== 'a' && !da.has(x[0])) fehlt.push(x[0]);
  assert.ok(fehlt.length < 0.1 * D.passive.liste.length, `${fehlt.length} fehlen: ${fehlt.slice(0, 20).join(', ')}`);
});

test('Wege: kürzester Weg hängt zusammen, Nehmen und Zurückgeben passen zusammen', () => {
  const z = zug('Deadeye'), ziel = V.nachName(p, 'Eagle Eye', lage('Deadeye'))[0], w = V.weg(p, z, new Set(), ziel);
  assert.equal(w[w.length - 1], ziel);
  let g = new Set(w); heil(p, z, g);
  assert.equal(V.punkte(p, g), w.length);
  // breit gesucht gibt es keinen kürzeren
  const tiefe = new Map([[z.start[0], 0]]), l = [z.start[0]];
  for (let i = 0; i < l.length; i++) for (let e = p.ab[l[i]]; e < p.ab[l[i] + 1]; e++) { const m = p.nach[e]; if (!tiefe.has(m) && !z.zu[m]) { tiefe.set(m, tiefe.get(l[i]) + 1); l.push(m); } }
  assert.equal(w.length, tiefe.get(ziel));
  const weiter = V.weg(p, z, g, V.nachName(p, 'Heavy Ammunition', lage('Deadeye'))[0]); for (const n of weiter) g.add(n);
  heil(p, z, g);
  const rest = V.ohne(p, z, g, w[0]); assert.ok(rest.size < g.size && !rest.has(w[0])); heil(p, z, rest);
  assert.equal(V.weg(p, z, new Set(), p.nr.get(B.klassen.find((k) => k[1] === 'Warrior')[2])), null, 'ein fremder Start ist kein Ziel');
});

test('Mehrere Ziele verbinden: alle dabei, zusammenhängend, nicht teurer als einzeln nacheinander', () => {
  let saat = 7; const wuerfel = () => (saat = (saat * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (const name of ['Titan', 'Stormweaver', 'Pathfinder', 'Oracle']) {
    const z = zug(name), { weit } = V.suche(p, z, new Set(), -1), l = [];
    for (let n = 0; n < p.N; n++) if (p.art[n] === V.BEKANNT && weit[n] < 2600) l.push(n);
    const ziele = Array.from({ length: 10 }, () => l[Math.floor(wuerfel() * l.length)]), g = V.verbinde(p, z, ziele);
    heil(p, z, g); for (const n of ziele) assert.ok(g.has(n));
    let e = new Set(); for (const n of ziele) for (const m of V.weg(p, z, e, n)) e.add(m);
    assert.ok(V.punkte(p, g) <= V.punkte(p, e), `${name}: ${V.punkte(p, g)} statt ${V.punkte(p, e)}`);
    const f = V.folge(p, z, g, ziele); assert.equal(f.reduce((s, x) => s + x.weg.length, 0), g.size); assert.equal(new Set(f.map((x) => x.ziel)).size <= new Set(ziele).size, true);
    e = new Set(); for (const x of f) { for (const n of x.weg) e.add(n); heil(p, z, e); }
  }
});

test('Aszendenz: acht Punkte reichen für zwei bis vier große Knoten, Startknoten zählt nicht', () => {
  for (const [, , , asz] of B.klassen) for (const a of asz) {
    const k = V.karte(a[2]), z = V.zugang(k, lage(a[1])), { weit } = V.suche(k, z, new Set(), -1), grosse = [];
    for (let n = 0; n < k.N; n++) if (k.art[n] === V.BEKANNT || k.art[n] === V.SCHLUESSEL) grosse.push(weit[n]);
    assert.ok(grosse.length >= 6, `${a[1]}: ${grosse.length}`); assert.ok(Math.min(...grosse) <= 200, a[1]);
  }
});

test('Suchen: Wörter müssen in einer Zeile stehen, Wichtiges und Namen kommen zuerst', () => {
  const l = V.finde(p, ['projectile', 'damage'], lage('Deadeye'));
  assert.ok(l.length > 40);
  for (const n of l) { const t = V.text(p, n, lage('Deadeye')); assert.ok([t[0], ...t[1].split('\n')].some((y) => /projectile/i.test(y) && /damage/i.test(y)), t.join(' | ')); }
  assert.equal(p.art[l[0]] === V.BEKANNT || p.art[l[0]] === V.SCHLUESSEL, true);
  assert.equal(V.text(p, V.finde(p, ['chaos', 'inoculation'], null)[0])[0], 'Chaos Inoculation');
  assert.equal(V.finde(p, ['gibtesnicht'], null).length, 0);
  const deutsch = new Map(D.passive.liste.map((x) => [x[0], x[1]])), [en, de] = D.passive.liste.find((x) => x[2] === 'k' && x[1] !== x[0] && V.nachName(p, x[0], null).length);
  assert.ok(V.finde(p, de.toLowerCase().split(/\s+/), null, (n) => deutsch.get(n) || '').some((n) => V.text(p, n)[0] === en), de);
  for (const n of V.finde(p, ['spell', 'damage'], lage('Shaman'))) assert.ok(!V.nurMit(p, n), 'Knoten von Oracle gehören nicht zu Shaman');
});

test('Summe: gleiche Zeilen werden zusammengezählt', () => {
  const l = V.finde(p, ['increased', 'spell', 'damage'], null).filter((n) => V.text(p, n)[1] === V.text(p, V.finde(p, ['increased', 'spell', 'damage'], null).find((m) => p.art[m] === V.KLEIN && V.text(p, m)[1].split('\n').length === 1))[1]);
  assert.ok(l.length >= 2);
  const zeile = V.text(p, l[0])[1], wert = +zeile.match(/\d+/)[0], s = V.summe(p, new Set(l), null);
  assert.equal(s.length, 1); assert.equal(s[0].text, zeile.replace(/\d+/, String(wert * l.length))); assert.equal(s[0].mal, l.length);
});
