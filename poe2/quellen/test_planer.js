/* Tests für ../planer.js und ../anleitung.js – ausführen mit: node --test poe2/quellen/test_*.js */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { R, C, preis, basis, ziel, plane, LEBEN, ES, ESP, FEUER, KAELTE, BLITZ } = require('./hilfe.js');

test('Nur Transmutation und neue Basis: Kosten stimmen mit der Formel überein', () => {
  const nur = 'Orb of Transmutation';
  const p = plane('Vile Robe', 82, [[LEBEN, 'p', 3]], { preise: (n) => (n === nur ? 0.3 : n === 'Regal Orb' ? 1 : 1e12) });
  // Magisch reicht nicht – das Ziel muss selten sein: Königliche Sphäre macht den Treffer fertig
  const t = R.topf(C.basen[basis('Vile Robe')][4], 82, 0), ok = p.ziele[0].ok;
  const summe = t.p.sum + t.s.sum, w = t.p.i.reduce((s, i, x) => s + (ok.has(i) ? t.p.w[x] : 0), 0), q = w / summe;
  // Erst nur mit Treffer aufwerten oder jede blaue Basis aufwerten – der Planer nimmt den billigeren Weg
  const nurTreffer = (2 + 0.3 + q * 1) / q;
  assert.ok(p.G <= nurTreffer * 1.0001, `${p.G} > ${nurTreffer}`);
  assert.ok(p.G > nurTreffer * 0.5);
  const probe = p.probe(4000, 3, 5000);
  assert.ok(Math.abs(probe.mittel - p.G) < 4 * probe.fehlerbalken + 0.03 * p.G, `Probe ${probe.mittel}, Rechnung ${p.G}`);
  assert.equal(probe.verteilung.length, 101); probe.verteilung.forEach((x, n) => assert.ok(!n || x >= probe.verteilung[n - 1]));
  assert.ok(Math.abs(probe.verteilung[50] / probe.median - 1) < 0.02 && Math.abs(probe.verteilung[90] / probe.q90 - 1) < 0.02);
});

test('Übergänge jeder Aktion ergeben zusammen 100 % und führen in bekannte Zustände', () => {
  for (const [name, ziele] of [['Vile Robe', [[LEBEN, 'p', 3], [FEUER, 's', 3], [KAELTE, 's', 2]]], ['Sapphire Ring', [[LEBEN, 'p', 3], [BLITZ, 's', 4]]]]) {
    const p = plane(name, 82, ziele), bekannt = new Set(p.zaehleZustaende()), mag = new Set(p.zaehleMagisch());
    let n = 0;
    for (const s of bekannt) {
      const alle = [];
      p.bewerte(s, p.zerlege(s), alle);
      for (const [x, q] of alle) {
        if (q >= 1e12 || !p.akt[x]) continue;
        const l = p.uebergaenge('S', s, p.akt[x]);
        if (!l.length) continue;
        const sum = l.reduce((y, z) => y + z[0], 0);
        assert.ok(Math.abs(sum - 1) < 1e-6, `${p.akt[x].typ} ${JSON.stringify(p.zerlege(s))}: ${sum}`);
        for (const [q2, z] of l) if (q2 > 1e-9 && z >= 0) assert.ok(z % p.N3 === p.fertigSt || bekannt.has(z), `${p.akt[x].typ}: unbekannter Zustand ${JSON.stringify(p.zerlege(z))} aus ${JSON.stringify(p.zerlege(s))}`);
        n++;
      }
    }
    for (const s of mag) for (const a of p.akt1) { const l = p.uebergaenge('M', s, a); if (l.length) assert.ok(Math.abs(l.reduce((y, z) => y + z[0], 0) - 1) < 1e-6, a.typ); }
    assert.ok(n > 1000);
  }
});

test('Bewertung und Übergänge passen zusammen', () => {
  const p = plane('Vile Robe', 82, [[LEBEN, 'p', 3], [FEUER, 's', 3], [KAELTE, 's', 3]]);
  let n = 0;
  for (const s of p.zaehleZustaende()) {
    const alle = [];
    p.bewerte(s, p.zerlege(s), alle);
    for (const [x, q] of alle) {
      const a = p.akt[x];
      if (!a || q >= 1e8 || a.typ === 'CHAOS' || a.typ === 'SCHNITZ') continue; // Chaos rechnet die Schleife auf sich selbst heraus
      const w = a.k + p.uebergaenge('S', s, a).reduce((y, [f, z]) => y + f * (z === -1 ? p.G : p.V[z]), 0);
      assert.ok(Math.abs(w - q) < 1e-6 * Math.max(1, q), `${a.typ} ${a.w} ${a.o}: ${w} statt ${q} in ${JSON.stringify(p.zerlege(s))}`);
      n++;
    }
  }
  assert.ok(n > 5000);
});

for (const [name, ilvl, ziele, grenze] of [
  ['Vile Robe', 82, [[LEBEN, 'p', 3], [FEUER, 's', 3]], 0.1],
  ['Vile Robe', 82, [[LEBEN, 'p', 3], [FEUER, 's', 3], [KAELTE, 's', 3]], 0.12],
  ['Vile Robe', 75, [[LEBEN, 'p', 4], [ES, 'p', 4], [ESP, 'p', 4], [BLITZ, 's', 4]], 0.15],
  ['Sapphire Ring', 80, [[LEBEN, 'p', 4], [FEUER, 's', 4], [KAELTE, 's', 4], [BLITZ, 's', 4]], 0.15],
  ['Gemini Bow', 82, [[/^#% erhöhter physischer Schaden$/, 'p', 4], [/Angriffsgeschwindigkeit/, 's', 2]], 0.15],
]) {
  test(`Rechnung und Simulator stimmen überein: ${name}, ${ziele.length} Mods`, () => {
    const p = plane(name, ilvl, ziele), probe = p.probe(3000, 5, 6000);
    assert.deepEqual(probe.fehler, {}); assert.equal(probe.abbruch, 0);
    const ab = probe.mittel / p.G - 1;
    assert.ok(Math.abs(ab) < grenze + 3 * probe.fehlerbalken / probe.mittel, `Abstand ${(100 * ab).toFixed(1)} % (${probe.mittel.toFixed(1)} statt ${p.G.toFixed(1)})`);
  });
}

test('Fertige Gegenstände haben wirklich alle Wunsch-Mods', () => {
  const p = plane('Vile Robe', 82, [[LEBEN, 'p', 3], [FEUER, 's', 3], [KAELTE, 's', 3]]), rnd = R.zufall(9), st = { fehler: {}, schritte: 0, abbruch: 0, basen: 0 };
  for (let x = 0; x < 500; x++) {
    const [, it] = p.einLauf(rnd, st, 1e6);
    for (const z of p.ziele) assert.ok(it.mods.some((m) => z.ok.has(m.i)), z.kurz);
    assert.equal(it.r, 2); assert.ok(it.mods.length <= 6);
  }
});

test('Gesperrte und nicht mehr erhältliche Währungen kommen nie vor', () => {
  require('../daten/waehrung.js');
  const weg = globalThis.POE2D.waehrung.liste.filter((x) => x[8]).map((x) => x[0]), sperre = new Set(['Preserved Rib', 'Exalted Orb', 'Chilling Flux']);
  const p = plane('Vile Robe', 82, [[LEBEN, 'p', 3], [FEUER, 's', 3], [KAELTE, 's', 3]], { sperre }), probe = p.probe(500, 1, 4000);
  for (const n of [...sperre, ...weg]) { assert.equal(probe.verbrauch[n], undefined, n); assert.ok(!p.akt.concat(p.akt0, p.akt1).some((a) => a.w === n || a.o.includes(n)), n); }
});

test('Höhere Klickkosten sparen Klicks', () => {
  const z = [[LEBEN, 'p', 2], [ES, 'p', 2], [FEUER, 's', 2]];
  const a = plane('Vile Robe', 82, z).probe(800, 2, 5000), b = plane('Vile Robe', 82, z, { klick: 5 }).probe(800, 2, 5000);
  assert.ok(b.schritte < a.schritte, `${b.schritte} statt ${a.schritte}`);
  assert.ok(b.mittel > a.mittel * 0.95);
});

test('Der Aufschlag je Handgriff steht nie in den angezeigten Beträgen', () => {
  require('../rechner.js');
  const W = globalThis.POE2W, faelle = [['Drakeskin Boots', [[LEBEN, 'p', 3], [FEUER, 's', 3]]], ['Sapphire Ring', [[LEBEN, 'p', 4], [BLITZ, 's', 4], [KAELTE, 's', 4]]]];
  for (const [name, w] of faelle) for (const klick of [0, 0.5, 4]) {
    const b = basis(name), ziele = w.map((z) => ziel(C.basen[b][4], ...z));
    const plan = W.bearbeite('plane', { b, ilvl: 82, basisPreis: 2, klick, ziele }), wo = `${name}, Klick ${klick}`;
    const start = W.bearbeite('rat', { stand: { r: 0, mods: [] } });
    assert.ok(Math.abs(start.neu - plan.probe.mittel) < 1e-6 * plan.probe.mittel, wo + ': neue Basis kostet so viel wie der Plan');
    assert.ok(Math.abs(start.wert + 2 - start.neu) < 0.04 * start.neu + 0.1, `${wo}: ab weißer Basis ${start.wert}, insgesamt ${start.neu}`);
    // Reine Geldrechnung und Probe mit den echten Regeln liegen nah beieinander, egal wie hoch der Aufschlag ist
    const p = plane(name, 82, w, { klick }), pr = p.probe(3000, 7, 3000);
    assert.ok(Math.abs(p.GG / pr.mittel - 1) < 0.16, `${wo}: Rechnung ${p.GG}, Probe ${pr.mittel}`);
    if (klick) assert.ok(p.GG < p.G); else {
      // ohne Aufschlag muss die Geldrechnung in jedem erreichten Zustand die des Planers treffen
      const rnd = R.zufall(3);
      let it = R.neu(b, 82);
      for (let n = 0; n < 400; n++) {
        const { z, a } = p.entscheide(it);
        if (z.fertig || !a) { it = R.neu(b, 82); continue; }
        const r = p.rat(z), g = p.geldRat(z, r);
        assert.ok(Math.abs(g - r.wert) < 0.005 * r.wert + 0.01, `${wo}: ${g} statt ${r.wert}`);
        p.fuehreAus(it, a, rnd);
      }
    }
  }
});

test('Anleitung: Regeln decken alles ab und treffen den Plan fast immer', () => {
  const p = plane('Vile Robe', 82, [[LEBEN, 'p', 3], [ES, 'p', 3], [FEUER, 's', 3], [KAELTE, 's', 3]]), probe = p.probe(3000, 5, 6000), e = globalThis.POE2A.etappen(p, probe);
  assert.equal(e[0].art, 'N'); assert.ok(e.length >= 5);
  let n = 0, gut = 0;
  for (const g of e) {
    assert.equal(g.regeln[g.regeln.length - 1].wenn.length, 0, 'letzte Regel ist „Sonst“');
    assert.ok(Math.abs(g.regeln.reduce((s, r) => s + r.anteil, 0) - 1) < 1e-6);
    for (const r of g.regeln) for (const t of r.wenn) assert.ok(t && !/undefined/.test(t));
    n += g.besuche; gut += g.besuche * g.treue;
  }
  assert.ok(gut / n > 0.9, `Treue ${gut / n}`);
  assert.ok(Math.abs(e.reduce((s, g) => s + g.kosten, 0) + 2 * probe.basen - probe.mittel) < 0.01 * probe.mittel, 'Kosten je Etappe ergeben zusammen die Gesamtkosten');
});

test('Itemlevel zu niedrig: nicht möglich', () => {
  const p = plane('Vile Robe', 40, [[LEBEN, 'p', 3]]);
  assert.equal(p.moeglich, false);
  assert.ok(preis('Exalted Orb') === 1);
});

test('Von einem vorhandenen Gegenstand aus: Stand, Kosten und Rat passen zusammen', () => {
  require('../rechner.js');
  const W = globalThis.POE2W, rnd = R.zufall(77);
  let gerechnet = 0, neu = 0;
  for (const [name, ziele] of [['Drakeskin Boots', [[LEBEN, 'p', 3], [FEUER, 's', 3], [KAELTE, 's', 4]]], ['Sapphire Ring', [[LEBEN, 'p', 4], [BLITZ, 's', 4], [KAELTE, 's', 4]]]]) {
    const b = basis(name), pool = C.basen[b][4], plan = W.bearbeite('plane', { b, ilvl: 82, ziele: ziele.map((z) => Object.assign(ziel(pool, ...z), { kurz: 'x' })), basisPreis: 2, probeMs: 1200 });
    assert.ok(plan.moeglich);
    for (let x = 0; x < 14; x++) {
      const it = R.neu(b, 82), n = 1 + Math.floor(rnd() * 6);
      it.r = x % 5 ? 2 : 1;
      // meistens sind schon ein oder zwei Wünsche drauf, sonst lohnt sich fast immer eine neue Basis
      for (const z of ziele.slice().sort(() => rnd() - 0.5).slice(0, x % 3)) { const f = R.familien(pool).find((y) => y.art === z[1] && z[0].test(y.de)), i = f.stufen[0].i; if (!it.mods.some((m) => it.r === 1 && m.a === z[1])) it.mods.push({ i, a: z[1] }); }
      while (it.mods.length < Math.min(n, it.r * 2)) { const i = R.ziehe(it, 0, null, rnd); if (i < 0) break; it.mods.push({ i, a: C.mods[i][R.ART] }); }
      const vorher = JSON.stringify(it), r = W.bearbeite('vonDort', { it }), rat = W.bearbeite('rat', { stand: r.stand });
      assert.equal(JSON.stringify(it), vorher, 'der Gegenstand selbst bleibt unverändert');
      assert.equal(!!rat.fertig, r.fertig);
      if (r.fertig) continue;
      if (!r.akt) { assert.ok(rat.akt === null || rat.schnitz, 'Begleiter und Vergleich raten beide zur neuen Basis'); neu++; continue; }
      gerechnet++;
      assert.ok(r.probe.mittel > 0 && r.probe.mittel <= plan.probe.mittel * 1.15 + 3 * (r.probe.fehlerbalken + plan.probe.fehlerbalken), `${name}: von hier ${r.probe.mittel}, neu ${plan.probe.mittel}`);
      if (!rat.schnitz) { assert.equal(rat.akt.w, r.akt.w); assert.ok(Math.abs(rat.wert - r.probe.mittel) < 0.15 * r.probe.mittel + 4 * r.probe.fehlerbalken, `${name}: Rechnung ${rat.wert}, gespielt ${r.probe.mittel}`); }
    }
    const it = R.neu(b, 82); it.r = 2;
    for (const z of ziele) { const f = R.familien(pool).find((y) => y.art === z[1] && z[0].test(y.de)); it.mods.push({ i: f.stufen[0].i, a: z[1] }); }
    assert.equal(W.bearbeite('vonDort', { it }).fertig, true);
  }
  assert.ok(gerechnet >= 6 && neu >= 1, `${gerechnet} gerechnet, ${neu} neue Basis`);
});
