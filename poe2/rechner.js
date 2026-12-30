/* PoE2 Forge – Rechner: nimmt Aufträge der Oberfläche an und fragt den Planer.
   Läuft als Web Worker, damit die Seite beim Rechnen flüssig bleibt. Wo keine Worker erlaubt sind, lädt die Seite
   diese Datei selbst und ruft POE2W.bearbeite direkt auf. */
(function (W) {
  'use strict';
  const alsWorker = typeof W.importScripts === 'function' && typeof W.document === 'undefined';
  if (alsWorker) W.importScripts('daten/craft.js', 'daten/preise.js', 'regeln.js', 'planer.js', 'anleitung.js');

  /** Preis in Erhabenen Sphären: eigener Wert, sonst frische Liste, sonst älterer Preis, sonst Schätzwert der Kategorie. */
  function preis(name, eigene) {
    const P = W.POE2D.preise;
    if (eigene && name in eigene) return { ex: eigene[name], art: 'eigen' };
    if (name in P.liste) return { ex: P.liste[name], art: 'liste' };
    if (P.alt && name in P.alt.liste) return { ex: P.alt.liste[name], art: 'alt' };
    for (const [r, w] of P.schaetzung) if (r.test(name)) return { ex: w, art: 'geschaetzt' };
    return { ex: 5, art: 'geschaetzt' };
  }

  /** Was kaum gehandelt wird, springt an einzelnen Tagen auf das Zehnfache und zurück. Liegt ein Preis mehr als das 2,5-Fache neben der
      Mitte der letzten drei Tage, gilt diese Mitte, bis sich der neue Preis einen zweiten Tag hält. l = [Preis oder null, …] je Tag */
  const glatt = (l) => l.map((w, i) => {
    const d = w > 0 ? l.slice(0, i + 1).filter((x) => x > 0).slice(-3) : [];
    if (d.length < 3) return w;
    const m = d.sort((x, y) => x - y)[1];
    return w > 2.5 * m || m > 2.5 * w ? m : w;
  });

  let p = null; // zuletzt gelöster Planer – bleibt für Begleiter und Simulator im Speicher
  const alleAkt = () => p.akt0.concat(p.akt1, p.akt);
  let mittel = 0; // Kosten aus der Probe
  /** Der Planer rechnet leicht vereinfacht, die Probe genau. Je mehr noch vor einem liegt, desto stärker zählt deshalb die Probe. */
  const zeigeWert = (w) => (mittel && p.GG > 0 ? w * (1 + (mittel / p.GG - 1) * Math.min(1, w / p.GG)) : w);
  /** Aktion ohne interne Tabellen, damit sie sich verschicken lässt. nr = Platz in der Gesamtliste. */
  const pack = (a) => (a ? { nr: alleAkt().indexOf(a), typ: a.typ, w: a.w, o: a.o.slice(), preis: a.preis, seite: a.seite || 0, zwei: !!a.zwei, t: a.t || 0, echo: !!a.echo, lord: a.lord || null, ziel: a.ziel === undefined ? -1 : a.ziel, von: a.von ? a.von.map((v) => v.z) : null, wege: a.wege ? a.wege.map((w) => ({ z: w.z, a: w.a, sperrt: w.sperrt })) : null, fest: !!a.fest, nur: a.nur || 0, mp: a.mp || 0, ms: a.ms || 0, mal: a.mal || 1 } : null);

  function baue(d) {
    const sperre = new Set(d.sperre || []);
    // Eine Schmiedespur ohne bekannten Preis (für Juwelen) ist so gut wie nie zu haben – nicht mit einem Schätzwert verplanen
    const ex = (n) => { const x = preis(n, d.preise), w = W.POE2R.WIRKUNG[n]; return x.art === 'geschaetzt' && w && w.art === 'spur' ? W.POE2P.UNMOEGLICH : x.ex; };
    return new W.POE2P.Planer({ b: d.b, ilvl: d.ilvl, ziele: d.ziele, themen: d.themen || '', basisPreis: d.basisPreis, klick: d.klick || 0, sperre, preise: ex });
  }

  /** Halbfertige Gegenstände, deren Kauf Geld spart: { r: Seltenheit, da: Wunsch-Mods, die schon drauf sind, wert: so viel darf er höchstens kosten }.
      Vorsichtig gerechnet: niedrigste Stufe, die noch zählt, und auf allen Plätzen, die man nicht braucht, sitzt ein störender Mod. */
  function vorsprung() {
    const l = [], KENN = { essenz: 'c', legierung: 'c', emotion: 'c', entweiht: 'd', riss: 'd', blut: 'f' };
    const pruefe = (r, da) => {
      const max = r === 1 ? p.max1 : p.max, hat = [0, 1].map((a) => da.filter((n) => p.ziele[n].a === a).length), fehlt = [0, 1].map((a) => p.ziele.filter((x, n) => x.a === a && !da.includes(n)).length);
      const gut = da.map((n) => { const k = KENN[p.ziele[n].f.quelle], m = { a: p.ziele[n].a, z: n, ok: true }; if (k) m[k] = true; return m; });
      const fremd = [max.p, max.s].flatMap((m, a) => new Array(Math.max(0, m - hat[a] - (r === 2 && fehlt[a] ? 1 : 0))).fill({ a, z: -1 }));
      let wert = Infinity;
      for (const mods of [gut, gut.concat(fremd)]) {
        const z = p.zustandAus(r, mods);
        if (z.fertig || z.art === 'KAPUTT' || !((z.art === 'S' ? p.V : p.M)[z.s] < 1e8)) return;
        wert = Math.min(wert, mittel - zeigeWert(p.geldRat(z, p.rat(z))));
      }
      if (wert > 0) l.push({ r, da, wert });
    };
    const alle = p.ziele.map((_, n) => n), magisch = alle.filter((n) => p.topf[0].okW[n] > 0);
    for (const n of magisch) if (p.n > 1 || !p.nurMagisch) pruefe(1, [n]);
    for (const n of magisch) for (const m of magisch) if (!p.ziele[n].a && p.ziele[m].a && !(p.nurMagisch && p.n === 2)) pruefe(1, [n, m]);
    if (!p.nurMagisch && p.n > 2) for (const n of alle) pruefe(2, alle.filter((m) => m !== n));
    return l.sort((a, b) => b.wert - a.wert);
  }

  /** Was der Rat an einer Stelle bringt: Chance auf mehr Wunsch-Mods, Chance auf Verlust. */
  function aussicht(z, a) {
    if (!a || z.art === 'KAPUTT') return { hoch: 0, runter: 0, neu: 0, fertig: 0 };
    const vorher = p.treffer(z), art = z.art;
    let hoch = 0, runter = 0, neu = 0, fertig = 0;
    for (const [q, s, nach] of p.uebergaenge(art, art === 'N' ? 0 : z.s, a)) {
      const st = s >= 0 ? s % p.N3 : 0, n = nach === 'N' || nach === 'N0' ? 0 : p.treffer({ art: 'S', s });
      if (s < 0) neu += q; else if (n > vorher) hoch += q; else if (n < vorher) runter += q;
      if (s >= 0 && st === p.fertigSt && (nach === 'S' || p.nurMagisch)) fertig += q;
    }
    return { hoch, runter, neu, fertig };
  }

  /** Unterschied zweier Zustände als Beschreibung des neuen Mods. */
  function neuerMod(s, y) {
    const x = y - s;
    for (let z = 0; z < p.n; z++) { if (x === p.pot3[z]) return { z, ok: true, a: p.ziele[z].a }; if (x === 2 * p.pot3[z]) return { z, ok: false, a: p.ziele[z].a }; }
    if (x === p.sJP) return { z: -1, a: 0 };
    if (x === p.sJS) return { z: -1, a: 1 };
    return { z: -1, a: 1, res: true };
  }

  const BEFEHLE = {
    /** Plan berechnen und mit dem Simulator prüfen. */
    plane(d, melde) {
      p = baue(d); mittel = 0;
      p.loese((f) => melde(0.65 * f), d.zeit || 25000);
      if (!p.moeglich) return { moeglich: false };
      const pr = p.probe(d.n || 3000, 11, d.probeMs || 3500, (f) => melde(0.65 + 0.35 * f)), stufen = W.POE2A.etappen(p, pr);
      mittel = pr.mittel;
      const aus = { moeglich: true, G: p.GG, nurMagisch: p.nurMagisch, max: p.max, NR: p.NR, zustaende: p.zustaende, dauer: p.dauer };
      aus.ziele = p.ziele.map((z) => ({ a: z.a, kurz: z.kurz, quelle: z.f.quelle, res: z.res || null, gar: [...new Set(z.stufen.flatMap((s) => s.gar))] }));
      aus.probe = { n: pr.n, mittel: pr.mittel, fehlerbalken: pr.fehlerbalken, median: pr.median, q25: pr.q25, q75: pr.q75, q90: pr.q90, verteilung: pr.verteilung, basen: pr.basen, verbrauch: pr.verbrauch, schritte: pr.schritte, abbruch: pr.abbruch };
      aus.vorrat = pr.vorrat; aus.vorsprung = vorsprung();
      aus.etappen = stufen.map((g) => ({ schl: g.schl, art: g.art, k: g.k, besuche: g.besuche, kosten: g.kosten, treue: g.treue, regeln: g.regeln.map((r) => ({ wenn: r.wenn, a: pack(r.a), anteil: r.anteil, hoch: r.hoch, runter: r.runter, neu: r.neu, fertig: r.fertig, mal: r.mal })) }));
      return aus;
    },
    /** Nur die Kosten (für „Wo kann ich sparen?“ und die Suche nach dem besten Itemlevel). Der große Plan bleibt erhalten. */
    kosten(d, melde) {
      const merke = p, aus = [];
      d.faelle.forEach((f, x) => {
        const q = baue(Object.assign({}, d, f));
        q.loese((y) => melde((x + 0.8 * y) / d.faelle.length), 12000);
        if (!q.moeglich) { aus.push(null); return; }
        const pr = q.probe(1200, 5, d.probeMs || 900);
        aus.push({ mittel: pr.mittel, q90: pr.q90, fehlerbalken: pr.fehlerbalken, schritte: pr.schritte, basen: pr.basen, abbruch: pr.abbruch, gerechnet: q.GG });
        melde((x + 1) / d.faelle.length);
      });
      p = merke;
      return aus;
    },
    /** Wie plane, aber der Plan im Speicher bleibt, wie er ist (für „Ask Claude“). */
    nebenbei(d, melde) { const merke = [p, mittel]; try { return BEFEHLE.plane(d, melde); } finally { [p, mittel] = merke; } },
    /** Rat für den Begleiter: stand = { r, mods:[{a,z,ok,res,c,d,f}] } */
    rat({ stand }) {
      if (!p) return null;
      const z = p.zustandAus(stand.r, stand.mods);
      if (z.fertig) return { fertig: true };
      if (z.art === 'S' && !(z.s < p.groesse && p.V[z.s] < 1e8)) { const n = p.rat(z); if (!n.akt) return { fertig: false, art: z.art, akt: null, schnitz: null, wert: zeigeWert(p.GG), neu: zeigeWert(p.GG), alternativen: [] }; }
      const r = p.rat(z), aus = { fertig: false, art: z.art, akt: pack(r.akt), schnitz: pack(r.schnitz), wert: zeigeWert(p.geldRat(z, r)), neu: zeigeWert(p.GG), treffer: p.treffer(z), chance: aussicht(z, r.akt), chanceSchnitz: r.schnitz ? aussicht(z, r.schnitz) : null, alternativen: [] };
      const alle = [];
      let akte = p.akt;
      if (z.art === 'N') { p.bewerteStart(alle); akte = p.akt0; } else if (z.art === 'M') { p.bewerteMagisch(z.s, alle); akte = p.akt1; } else if (z.art === 'S') {
        const TYP = { BRUCH: 'f', VIOLE: 'f', SPUR: 'f', KNOCHEN: 'd', GARANT: 'c' };
        p.bewerte(z.s, p.zerlege(z.s), alle, z.zu ? Uint8Array.from(p.akt.map((_, i) => i).filter((i) => !z.zu.includes(TYP[p.akt[i].typ] || '-'))) : null);
      }
      const gesehen = new Set([r.akt ? r.akt.typ + r.akt.w : '', r.schnitz ? r.schnitz.typ + r.schnitz.w : '']);
      for (const [x, w] of alle.sort((a, b) => a[1] - b[1])) {
        const a = akte[x];
        if (w > 1e8 || aus.alternativen.length >= 3) break;
        if (gesehen.has(a.typ + a.w)) continue;
        gesehen.add(a.typ + a.w);
        aus.alternativen.push({ akt: pack(a), wert: zeigeWert(p.geldMit(z, a)) });
      }
      return aus;
    },
    /** Welche Mods könnten dazukommen? Für die Antwortknöpfe des Begleiters. */
    dazu({ stand, t, seite, magisch }) {
      const s = p.zustandAus(stand.r || 1, stand.mods.map((m) => Object.assign({}, m, { f: false }))).s; // was brüchig ist, spielt hier keine Rolle
      return p.addListe(s, p.topf[t || 0], seite || 0, !!magisch).map(([q, y]) => Object.assign({ p: q }, neuerMod(s, y))).sort((a, b) => b.p - a.p);
    },
    /** Entweihung: was soll man am Seelenbrunnen nehmen? Je Seite die Wünsche, bester zuerst. */
    brunnen({ stand, nr }) {
      const a = alleAkt()[nr], z = p.zustandAus(2, stand.mods), aus = [];
      for (const sd of [0, 1]) {
        const s = z.s, l = p.enthuellQuoten(s, sd, a), fremd = p.V[s + (sd ? p.sJS : p.sJP) + p.sD * (1 + sd)];
        aus.push(l.map((x) => ({ z: x.z, res: x.z < 0, p: 1 - (1 - Math.min(1, x.q)) ** 3, v: p.V[p.nachWahl(s, sd, x)] })).filter((x) => x.v < fremd).sort((x, y) => x.v - y.v).map(({ z: n, res, p: q }) => ({ z: n, res, p: q })));
      }
      return aus;
    },
    /** Ein vorhandener Gegenstand: Wo steht er im Plan, und was kostet es von dort? Der Stand passt für den Begleiter. */
    vonDort({ it }, melde) {
      if (!p) return null;
      const z = p.zustandVon(it), stand = { r: it.r, mods: it.mods.map((m) => { const x = m.i >= 0 && p.zuordnen(m.i), y = { a: m.a === 'p' ? 0 : 1, z: x ? x[0] : -1, ok: !!(x && x[1]), res: p.resGut.has(m.i) }; for (const k of ['c', 'd', 'f']) if (m[k]) y[k] = true; return y; }) };
      if (z.fertig) return { stand, fertig: true, treffer: p.n };
      const zuVoll = ['p', 's'].some((a) => it.mods.filter((m) => m.a === a).length > W.POE2R.hoechst(it)[a]), a = zuVoll || z.art === 'KAPUTT' ? null : p.entscheide(it).a;
      if (!a) return { stand, fertig: false, akt: null, treffer: p.treffer(z), trotzdem: zuVoll ? null : BEFEHLE.rat({ stand }).alternativen[0] || null }; // neue Basis ist günstiger; trotzdem = der beste Weg, dabei zu bleiben
      const pr = p.probe(1500, 23, 1500, melde, it);
      return { stand, fertig: false, akt: pack(a), treffer: p.treffer(z), chance: aussicht(z, a), probe: { n: pr.n, mittel: pr.mittel, fehlerbalken: pr.fehlerbalken, median: pr.median, q25: pr.q25, q75: pr.q75, q90: pr.q90, verteilung: pr.verteilung, basen: pr.basen } };
    },
    /** Rat für einen echten Gegenstand (Simulator). */
    ratEcht({ it }) {
      if (!p) return null;
      const { z, a } = p.entscheide(it);
      return { fertig: z.fertig, akt: pack(a), wert: zeigeWert(p.geldMit(z, a)), neu: zeigeWert(p.GG), chance: aussicht(z, a), treffer: it.mods.map((m) => { const x = m.i >= 0 && p.zuordnen(m.i); return x ? (x[1] ? 1 : 2) : 0; }) };
    },
    /** Spielt den Plan im Simulator weiter: bis zu „schritte“ Aktionen oder bis fertig. */
    spiele({ it, saat, schritte }) {
      const rnd = W.POE2R.zufall(saat), zuege = [];
      let kosten = 0, basen = 0;
      for (let n = 0; n < schritte; n++) {
        const { z, a } = p.entscheide(it);
        if (z.fertig) return { it, zuege, kosten, basen, fertig: true };
        if (!a) { it = W.POE2R.neu(p.a.b, p.ilvl, p.themen); kosten += p.a.basisPreis || 0; basen++; zuege.push({ neu: true }); continue; }
        const e = p.fuehreAus(it, a, rnd);
        if (e.fehler) return { it, zuege, kosten, basen, fertig: false, fehler: e.fehler };
        kosten += a.preis;
        zuege.push({ w: a.w, o: a.o.slice(), weg: e.weg.map((m) => ({ i: m.i, a: m.a })), neu: e.neu.map((m) => ({ i: m.i, a: m.a })), vorschlaege: e.vorschlaege || null });
        if (zuege.length > 60) zuege.shift();
      }
      return { it, zuege, kosten, basen, fertig: p.zustandVon(it).fertig };
    },
    bereit() { return { ok: true }; },
  };

  const bearbeite = (befehl, daten, melde) => BEFEHLE[befehl](daten || {}, melde || (() => {}));
  W.POE2W = { bearbeite, preis, glatt };

  if (alsWorker) {
    W.onmessage = (n) => {
      const { nr, befehl, daten } = n.data;
      let zuletzt = 0;
      const melde = (f) => { const t = Date.now(); if (t - zuletzt > 80) { zuletzt = t; W.postMessage({ nr, stand: f }); } };
      try { W.postMessage({ nr, antwort: bearbeite(befehl, daten, melde) }); } catch (e) { W.postMessage({ nr, fehler: String((e && e.stack) || e) }); }
    };
    W.postMessage({ bereit: true });
  }
})(typeof globalThis !== 'undefined' ? globalThis : self);
