/* Prüft die Builds: Angaben (daten/builds.js), Rangliste und Bäume (buildwerk.js) und das Pflegen (builds_pflegen.js).
   Starten im Ordner poe2:  node --test quellen/test_builds.js */
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path');
const P = require('./builds_pflegen.js'), F = require('./fortschreiben.js'), KO = require('./kosten_rechnen.js');
const Q = globalThis.POE2Q, V = globalThis.POE2V, B = P.lies();

/** Eine kleine Rangliste zum Rechnen: zwei Builds der Aszendenz Titan, einer von Deadeye. */
const klein = () => ({ stand: '2026-12-20', quellen: { eins: { n: 'Eins', u: 'https://a.example', d: '2026-12-20' }, zwei: { n: 'Zwei', u: 'https://b.example', d: '2026-12-20' }, ganz: { n: 'Ganz', u: 'https://c.example', d: '2026-12-20', asz: 1 }, auch: { n: 'Auch', u: 'https://d.example', d: '2026-12-20', asz: 1 } }, anteile: [], asz: { Titan: { ganz: ['S'], auch: ['A'] } }, weg: [], liste: [
  { id: 'a', name: 'A', asz: 'Titan', stimmen: { eins: ['S'], zwei: ['S'] }, notizen: [] }, { id: 'b', name: 'B', asz: 'Titan', stimmen: { eins: ['B'] }, notizen: [] }, { id: 'c', name: 'C', asz: 'Deadeye', stimmen: { eins: ['A'], zwei: ['A'] }, notizen: [] }] });

test('Angaben: alle Namen gibt es, jeder Wunsch ist verständlich, jeder Baum passt', (t) => {
  const f = P.pruefe(B);
  // Benennt ein Patch etwas um, zeigt die App den Rest trotzdem. Das soll neue Preise nicht aufhalten, aktualisieren.js meldet es
  if (f.length && process.env.BUILDS_WARNEN) { t.skip('Builds nachziehen: ' + f.join(' | ')); return; }
  assert.deepEqual(f, []);
  assert.ok(B.liste.length >= 12, 'zu wenige Builds'); assert.equal(P.text(B), fs.readFileSync(P.DATEI, 'utf8'), 'builds.js wurde von Hand geändert: node quellen/builds_pflegen.js');
});

test('Rangliste: nach Stufe und Punkten sortiert, die Stufe steht bei jedem Build und passt zu den Punkten', () => {
  const l = Q.rang(B); assert.equal(l.length, B.liste.length);
  for (let i = 1; i < l.length; i++) { const u = Q.WERT[l[i - 1].stufe] - Q.WERT[l[i].stufe]; assert.ok(u > 0 || (u === 0 && l[i - 1].p >= l[i].p), l[i].b.id); }
  for (const x of l) { assert.equal(x.stufe, x.b.stufe[0]); assert.ok([Q.stufe(x.p - 0.051), Q.stufe(x.p + 0.051)].includes(x.stufe), `${x.b.id}: ${x.stufe} bei ${x.p}`); }
  assert.ok(l.some((x) => x.stufe === 'S') && l.some((x) => x.stufe === 'B'));
});

test('Punkte: jede Note für den Build zählt, alle Noten für die Aszendenz zusammen sind eine Stimme, Beliebtheit hilft ein wenig', () => {
  const K = klein(), [a, b, c] = K.liste, nahe = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, `${x} statt ${y}`);
  nahe(Q.punkte(K, a), (3.5 + 5 + 5 + 4.5) / 4); nahe(Q.punkte(K, b), (3.5 + 3 + 4.5) / 3); nahe(Q.punkte(K, c), (3.5 + 8) / 3);
  K.anteile = [{ d: '2026-12-20', q: 'eins', asz: { Titan: 9 } }]; nahe(Q.punkte(K, a), 18 / 4 + 0.12 * 3);
  b.spielt = [5, '2026-12-20']; nahe(Q.punkte(K, a), 18 / 4 + 0.12 * 2); nahe(Q.punkte(K, b), 11 / 3 + 0.12 * Math.sqrt(5));
});

test('Stufen: wechseln erst deutlich über der Grenze und merken sich, wann und woher', () => {
  const K = klein(), c = K.liste[2]; Q.stufen(K, '2026-12-20'); assert.deepEqual(c.stufe, ['B']); // 3,83 Punkte, A beginnt bei 3,9
  c.spielt = [0.6, '2026-12-20']; assert.equal(Q.stufe(Q.punkte(K, c)), 'A'); Q.stufen(K, '2026-12-21'); assert.deepEqual(c.stufe, ['B'], 'knapp drüber reicht nicht');
  c.spielt = [4, '2026-12-21']; Q.stufen(K, '2026-12-21'); assert.deepEqual(c.stufe, ['A', '2026-12-21', 'B']);
  c.spielt = [0.3, '2026-12-22']; assert.equal(Q.stufe(Q.punkte(K, c)), 'B'); Q.stufen(K, '2026-12-22'); assert.equal(c.stufe[0], 'A', 'knapp darunter auch nicht');
  delete c.spielt; c.stimmen.eins = ['B']; Q.stufen(K, '2026-12-23'); assert.deepEqual(c.stufe, ['B', '2026-12-23', 'A']);
  K.stand = '2026-12-23'; const x = Q.rang(K).find((y) => y.b === c); assert.equal(x.trend, 'runter'); assert.equal(x.davor, 'A');
  K.stand = '2027-01-20'; assert.equal(Q.rang(K).find((y) => y.b === c).trend, '', 'nach zwei Wochen ist es keine Neuigkeit mehr');
  assert.deepEqual(Q.weiter(['A', '2026-12-23', 'B'], 'B', '2026-12-23'), ['B'], 'am selben Tag zurück heißt: nichts geändert'); assert.deepEqual(Q.weiter(['A'], 'A', '2026-12-23'), ['A']); assert.deepEqual(Q.weiter(['A', '2026-12-23', 'B'], 'S', '2026-12-23'), ['S', '2026-12-23', 'B']);
});

test('Gründe: geänderte Noten, Notizen und große Sprünge beim Anteil, aber nur innerhalb derselben Quelle', () => {
  const K = klein(), a = K.liste[0]; a.stimmen.eins = ['A', '2026-12-18', 'S']; a.notizen = [['2026-12-19', '+', 'More damage'], ['2026-11-01', '-', 'Old']];
  K.anteile = [{ d: '2026-12-10', q: 'eins', asz: { Titan: 9 } }, { d: '2026-12-20', q: 'eins', asz: { Titan: 5 } }];
  assert.deepEqual(Q.gruende(K, a).map((x) => [x.art, x.gut]), [['anteil', false], ['notiz', true], ['note', false]]);
  K.anteile[0].q = 'zwei'; assert.equal(Q.anteil(K, 'Titan').davor, null); assert.deepEqual(Q.gruende(K, a).map((x) => x.art), ['notiz', 'note']);
});

test('Bäume: alles hängt am Start, die Reihenfolge nimmt jeden Punkt genau einmal, Schlüsselpassive sind dabei', () => {
  const k = V.karte('p');
  for (const b of B.liste) {
    const e = Q.baum(b), z = V.zugang(k, e.lage), s = V.karte(V.aszendenz(e.lage.asz).karte), zs = V.zugang(s, e.lage);
    for (const [karte, zug, menge, folge, ziele, nr] of [[k, z, e.p, e.folge, e.zp, 'Passivbaum'], [s, zs, e.s, e.folgeAsz, e.zs, 'Aszendenz']]) {
      const weg = folge.flatMap((x) => x.weg), w = `${b.id}, ${nr}`;
      assert.equal(V.verbunden(karte, zug, menge).size, menge.size, w); assert.equal(new Set(weg).size, weg.length, w + ': doppelt'); assert.equal(weg.length, menge.size, w + ': es fehlt etwas');
      const da = new Set(zug.start); for (const n of weg) { let neben = false; for (let i = karte.ab[n]; i < karte.ab[n + 1]; i++) if (da.has(karte.nach[i])) neben = true; assert.ok(neben, `${w}: ${karte.id[n]} hängt in der Luft`); da.add(n); }
      for (const n of ziele) assert.ok(menge.has(n), `${w}: Ziel fehlt`);
    }
    assert.ok(e.punkte >= 90, `${b.id}: nur ${e.punkte} Punkte`); assert.ok(e.dazu.length < e.zp.length * 3, `${b.id}: fast alles von der App ergänzt`);
    const o = Q.schau(b, 's'); assert.equal(o.reihe.length, e.p.size); assert.equal(o.blatt, 's'); assert.equal(o.zurueck, 'build');
  }
});

test('Ausrüstung: drei Ausbaustufen, jedes Teil ist gerechnet, und besser kostet mehr', (t) => {
  const K = KO.lies(), C = globalThis.POE2D.craft, lvl = (y) => C.mods[y.i][globalThis.POE2R.LVL], fehlt = [];
  for (const [k, x] of KO.teile(B)) {
    const [basic, strong, top] = [0, 1, 2].map((s) => Q.ausbau(x.w, s, x.ilvl)), p = K.teile[k];
    assert.deepEqual(strong, x.w); assert.equal(Q.kern(basic, 0).length, Math.min(2, x.w.length)); assert.equal(Q.kern(top, 2).length, x.w.length);
    x.w.forEach((y, n) => { assert.equal(basic[n].f, y.f); assert.equal(top[n].f, y.f); assert.ok(lvl(basic[n]) <= lvl(y) && lvl(y) <= lvl(top[n]) && lvl(top[n]) <= x.ilvl, `${k}: ${y.f.en}`); });
    if (!p) { fehlt.push(k); continue; }
    assert.equal(p.length, 3); assert.ok(p.every((v) => v > 0), `${k}: ${p}`); assert.ok(p[0] <= 1.3 * p[1] && p[1] <= 1.3 * p[2], `${k}: ${p}`);
  }
  if (fehlt.length && process.env.BUILDS_WARNEN) { t.skip('Kosten fehlen: ' + fehlt.join(' | ')); return; }
  assert.deepEqual(fehlt, [], 'node quellen/kosten_rechnen.js --fehlt'); assert.match(K.stand, /^\d{4}-\d{2}-\d{2}T/); assert.equal(KO.text(K), fs.readFileSync(KO.DATEI, 'utf8'));
  // Zwei Ringe zählen doppelt, was schon da ist, zählt nicht mehr
  const b = B.liste.find((x) => x.teile.some((y) => y[0] === 'Rings')), n = b.teile.findIndex((y) => y[0] === 'Rings'), alles = Q.kosten(K, b, 0), ring = Q.teilKosten(K, b, n, 0), gleich = (x, y) => assert.ok(Math.abs(x - y) < 1e-6, `${x} statt ${y}`);
  assert.deepEqual(['Rings', 'Both daggers', 'Weapon', 'Body armour'].map(Q.teilMal), [2, 2, 1, 1]); gleich(alles, b.teile.reduce((s, y, i) => s + Q.teilKosten(K, b, i, 0) * Q.teilMal(y[0]), 0));
  gleich(Q.kosten(K, b, 0, (x) => (x === 'Rings' ? 1 : 0)), alles - ring); gleich(Q.kosten(K, b, 0, (x) => (x === 'Rings' ? 2 : 0)), alles - 2 * ring); assert.equal(Q.kosten(K, b, 0, () => 2), 0); assert.equal(Q.kosten(undefined, b, 0), null);
});

test('Pflegen: jeder Befehl auf einer Kopie, Falsches ändert nichts, Auf- und Absteiger stehen einmal am Tag in den Neuigkeiten', () => {
  const ort = fs.mkdtempSync(path.join(os.tmpdir(), 'poe2-builds-')), datei = path.join(ort, 'builds.js'), neues = path.join(ort, 'neues.js');
  try {
    fs.copyFileSync(P.DATEI, datei); fs.copyFileSync(P.NEUES, neues);
    const tag1 = '2099-01-01', tag2 = '2099-01-02', tu = (tag, ...a) => P.tu(a, { datei, neues, tag }), jetzt = () => P.lies(datei), eintrag = (d) => F.kopie(F.lies(neues).neues).filter((x) => x.d === d && x.t === 'Build rankings').map((x) => x.x);
    const unten = Q.rang(B).filter((x) => x.stufe === 'B').pop().b, asz = Object.keys(B.asz)[0], eigene = Object.keys(B.quellen).filter((q) => !B.quellen[q].asz), ganze = Object.keys(B.quellen).filter((q) => B.quellen[q].asz);
    const vorher = fs.readFileSync(datei, 'utf8'), geht = (m, ...a) => { assert.throws(() => tu(tag1, ...a), m); assert.equal(fs.readFileSync(datei, 'utf8'), vorher, a.join(' ')); };
    geht(/Unbekannt/, 'tanz'); geht(/gibt es nicht/, 'note', 'nirgends', unten.id, 'S'); geht(/gibt es nicht/, 'note', eigene[0], 'kein-build', 'S'); geht(/Stufe S/, 'note', eigene[0], unten.id, 'Z'); geht(/keine Aszendenz/, 'note', ganze[0], 'Koch', 'S');
    geht(/https-Adresse/, 'quelle', 'neu', 'Neu', 'http://a.example'); geht(/keine Aszendenz/, 'anteile', eigene[0], tag1, 'Koch=3'); geht(/anteile/, 'anteile', eigene[0], tag1, 'Titan=viel'); geht(/spielt/, 'gespielt', unten.id, 'viel'); geht(/Notiz/, 'notiz', unten.id, '+', '<b>'); geht(/Grund/, 'raus', unten.id); geht(/patch/, 'patch', 'neueste');
    // Noten: Der schwächste Build bekommt lauter S, steigt auf und steht mit Tag und Vorgänger in den Daten
    tu(tag1, 'quelle', 'neueliste', 'New list', 'https://a.example/tier'); let s = '';
    for (const q of [...eigene, 'neueliste']) s = tu(tag1, 'note', q, unten.id, 'S');
    let b = jetzt().liste.find((x) => x.id === unten.id); assert.equal(b.stimmen.neueliste[0], 'S'); assert.deepEqual(b.stufe.slice(1), [tag1, 'B']); assert.match(s, new RegExp(`Better: .*${unten.name} from B to ${b.stufe[0]}`)); assert.equal(jetzt().stand, tag1); assert.ok(jetzt().zeit > B.zeit);
    assert.equal(eintrag(tag1).length, 1); assert.match(eintrag(tag1)[0], new RegExp(`${unten.name} from B to`));
    // am selben Tag wieder zurück: Der Eintrag verschwindet
    for (const q of [...eigene, 'neueliste']) if (unten.stimmen[q]) tu(tag1, 'note', q, unten.id, unten.stimmen[q][0]); else tu(tag1, 'note', q, unten.id, 'weg');
    b = jetzt().liste.find((x) => x.id === unten.id); assert.deepEqual(b.stufe, ['B']); assert.deepEqual(eintrag(tag1), []);
    tu(tag1, 'note', ganze[0], asz, 'D'); assert.equal(jetzt().asz[asz][ganze[0]][0], 'D');
    // Anteile, Notizen, Quellen, Patch
    tu(tag1, 'anteile', eigene[0], tag1, 'Titan=12, Deadeye=7.5%'); assert.deepEqual(jetzt().anteile.pop().asz, { Titan: 12, Deadeye: 7.5 }); tu(tag1, 'anteile', eigene[0], tag1, 'Titan=11'); assert.deepEqual(jetzt().anteile.filter((x) => x.d === tag1).map((x) => x.asz), [{ Titan: 11 }]);
    tu(tag1, 'gespielt', unten.id, '2.5'); assert.deepEqual(jetzt().liste.find((x) => x.id === unten.id).spielt, [2.5, tag1]); tu(tag1, 'gespielt', unten.id, 'weg'); assert.equal(jetzt().liste.find((x) => x.id === unten.id).spielt, undefined);
    tu(tag1, 'notiz', unten.id, '-', 'Less damage'); assert.deepEqual(jetzt().liste.find((x) => x.id === unten.id).notizen[0], [tag1, '-', 'Less damage']); tu(tag2, 'patch', '9.9.9'); assert.equal(jetzt().patch, '9.9.9');
    tu(tag2, 'gesehen', eigene[0], ganze[0]); assert.equal(jetzt().quellen[ganze[0]].d, tag2); const dran = P.faellig(jetzt(), tag2); assert.equal(dran.length, 4); assert.ok(!dran.includes(eigene[0])); assert.match(tu(tag2), /heute dran/);
    // Build ersetzen, aufnehmen, herausnehmen
    const v = JSON.parse(tu(tag2, 'zeig', unten.id)), seit = jetzt().liste.find((x) => x.id === unten.id).neu; v.kurz = 'Changed text'; const j = path.join(ort, 'b.json'), schreib = (x) => fs.writeFileSync(j, JSON.stringify(x));
    schreib(v); tu(tag2, 'neu', j); b = jetzt().liste.find((x) => x.id === unten.id); assert.equal(b.kurz, 'Changed text'); assert.equal(b.neu, seit); assert.equal(jetzt().liste.length, B.liste.length);
    schreib(Object.assign({}, v, { id: 'ganz-neu', name: 'Brand New', gemmen: [['Gibt es nicht', []]] })); assert.throws(() => tu(tag2, 'neu', j), /keine Fertigkeit/); schreib(Object.assign({}, v, { id: 'ganz-neu', name: 'Brand New', passive: ['Gibt es nicht'] })); assert.throws(() => tu(tag2, 'neu', j), /auf dem Baum nicht/); assert.equal(jetzt().liste.length, B.liste.length);
    schreib(Object.assign({}, v, { id: 'ganz-neu', name: 'Brand New' })); s = tu(tag2, 'neu', j); assert.match(s, /New: Brand New \([SABC]\)/); b = jetzt().liste.find((x) => x.id === 'ganz-neu'); assert.equal(b.neu, tag2); assert.equal(b.stufe.length, 1); assert.equal(Q.rang(jetzt()).find((x) => x.b.id === 'ganz-neu').trend, 'neu');
    s = tu(tag2, 'raus', 'ganz-neu', 'Removed by a patch.'); assert.match(s, /No longer listed: Brand New/); assert.equal(jetzt().liste.length, B.liste.length); assert.equal(jetzt().weg[0].x, 'Removed by a patch.');
    assert.deepEqual(P.pruefe(jetzt()), []); assert.equal(eintrag(tag2).length, 1); assert.match(tu(tag2, 'pruefe'), /Alles gut/);
    const l = F.lies(neues).neues; for (let i = 1; i < l.length; i++) assert.ok(l[i - 1].d >= l[i].d, 'Neuigkeiten durcheinander');
  } finally { fs.rmSync(ort, { recursive: true, force: true }); }
});
