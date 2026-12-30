/* PoE2 Forge – Anleitung: macht aus dem berechneten Plan kurze Regeln, die man im Spiel abarbeiten kann.

   Grundlage ist das Protokoll der Probe (planer.probe): Welcher Zustand kam wie oft vor und was war dort am besten?
   Je Etappe (Seltenheit + Zahl der Wunsch-Mods) wird daraus eine Regelliste „If … → …, otherwise …“ gelernt.
   Braucht planer.js. */
(function (W) {
  'use strict';
  const { DA, BLOCKIERT, FREMD_P, FREMD_S } = W.POE2P;

  /** Alle prüfbaren Merkmale eines Zustands: Name -> 0/1. */
  function merkmale(p, z, sb) {
    const e = p.zerlege(z.art === 'N' ? 0 : z.s), sel = z.art === 'S', max = sel ? p.max : p.max1, m = {};
    if (!sel) e.c = e.d = e.f = e.lp = e.ls = 0;
    const jp = e.jp - e.lp, js = e.js - e.ls; // brüchige fremde Mods belegen einen Platz, lassen sich aber nicht mehr entfernen
    let np = e.jp, ns = e.js, blk = 0;
    const fehlt = [0, 0];
    for (let i = 0; i < p.n; i++) {
      const x = e.ziff[i], a = p.ziele[i].a;
      if (x) { if (a) ns++; else np++; } else fehlt[a]++;
      if (x === BLOCKIERT) blk++;
      m['da' + i] = x === DA ? 1 : 0;
    }
    const fp = max.p - np, fs = max.s - ns, fremd = jp + js + blk;
    m.engP = fehlt[0] > fp ? 1 : 0; m.engS = fehlt[1] > fs ? 1 : 0; m.eng = m.engP || m.engS ? 1 : 0;
    m.voll = fp + fs === 0 ? 1 : 0;
    m.fp1 = fp >= 1 ? 1 : 0; m.fp2 = fp >= 2 ? 1 : 0; m.fs1 = fs >= 1 ? 1 : 0; m.fs2 = fs >= 2 ? 1 : 0;
    m.fr1 = fremd >= 1 ? 1 : 0; m.fr2 = fremd >= 2 ? 1 : 0; m.fr3 = fremd >= 3 ? 1 : 0; m.fr4 = fremd >= 4 ? 1 : 0;
    m.jp1 = jp >= 1 ? 1 : 0; m.jp2 = jp >= 2 ? 1 : 0; m.js1 = js >= 1 ? 1 : 0; m.js2 = js >= 2 ? 1 : 0;
    m.blk = blk ? 1 : 0;
    m.ent = e.d || z.zu.includes('d') ? 1 : 0; m.entF = e.d === FREMD_P || e.d === FREMD_S ? 1 : 0;
    m.her = e.c || z.zu.includes('c') ? 1 : 0; m.bru = e.f || z.zu.includes('f') ? 1 : 0; m.sb = sb ? 1 : 0; m.sbP = sb === 1 ? 1 : 0; m.sbS = sb === 2 ? 1 : 0; m.res = e.r ? 1 : 0;
    return m;
  }

  /** Nebensatz zu einem Merkmal, passend nach „If …“ (w = trifft zu / trifft nicht zu). */
  function satz(p, k, w, magisch) {
    if (k.startsWith('da')) { const n = p.ziele[+k.slice(2)].kurz; return w ? `“${n}” is already on it` : `“${n}” is still missing`; }
    const T = {
      engP: ['there is room for the missing prefixes', 'there is not enough room for the missing prefixes'],
      engS: ['there is room for the missing suffixes', 'there is not enough room for the missing suffixes'],
      eng: ['there is still room for all missing mods', 'there is not enough room for the missing mods'],
      voll: ['a slot is still free', magisch ? 'both slots are taken' : 'all slots are taken'],
      fp1: ['no prefix slot is free', 'a prefix slot is free'], fp2: ['at most one prefix slot is free', 'at least two prefix slots are free'],
      fs1: ['no suffix slot is free', 'a suffix slot is free'], fs2: ['at most one suffix slot is free', 'at least two suffix slots are free'],
      fr1: ['there is no unwanted mod', 'there is an unwanted mod'], fr2: ['there is at most one unwanted mod', 'there are at least two unwanted mods'],
      fr3: ['there are at most two unwanted mods', 'there are at least three unwanted mods'], fr4: ['there are at most three unwanted mods', 'there are at least four unwanted mods'],
      jp1: ['there is no unwanted prefix', 'there is an unwanted prefix'], jp2: ['there is at most one unwanted prefix', 'there are at least two unwanted prefixes'],
      js1: ['there is no unwanted suffix', 'there is an unwanted suffix'], js2: ['there is at most one unwanted suffix', 'there are at least two unwanted suffixes'],
      blk: ['no target mod is stuck in a tier that is too low', 'a target mod is on it in a tier that is too low'],
      ent: ['the item is not desecrated yet', 'the item is already desecrated'], entF: ['there is no unwanted desecrated mod', 'the desecrated mod is an unwanted one'],
      her: ['there is no crafted mod yet', 'there is already a crafted mod'], bru: ['no mod is fractured yet', 'a mod is already fractured'],
      res: ['there is no other elemental resistance in a good tier', 'there is another elemental resistance in a good tier'],
      sb: ['the mod with the lowest mod level is a target mod', 'the mod with the lowest mod level is an unwanted one'],
      sbP: ['the mod with the lowest mod level is not an unwanted prefix', 'the mod with the lowest mod level is an unwanted prefix'],
      sbS: ['the mod with the lowest mod level is not an unwanted suffix', 'the mod with the lowest mod level is an unwanted suffix'],
    };
    return T[k][w ? 1 : 0];
  }
  // Einfach zu prüfende Merkmale werden bevorzugt (kleiner Abzug für die anderen)
  const ABZUG = { fr3: 0.004, fr4: 0.006, jp2: 0.003, js2: 0.003, fr2: 0.002, sb: 0.004, sbP: 0.005, sbS: 0.005, eng: 0, engP: 0.001, engS: 0.001 };

  /** Lernt eine Regelliste aus Beispielen [{ m: merkmale, a: Aktion, n: Gewicht }]. */
  function regeln(beispiele, hoechstens) {
    const alle = beispiele.reduce((s, b) => s + b.n, 0), aus = [];
    if (!alle) return { liste: [], treue: 1 };
    const namen = Object.keys(beispiele[0].m).filter((k) => { const v = beispiele[0].m[k]; return beispiele.some((b) => b.m[k] !== v); });
    let rest = beispiele, richtig = 0;
    const haupt = (l) => { const z = new Map(); for (const b of l) z.set(b.a, (z.get(b.a) || 0) + b.n); let a = null, n = -1; for (const [x, y] of z) if (y > n) { a = x; n = y; } return [a, n]; };
    const literale = namen.flatMap((k) => [[k, 1], [k, 0]]);
    while (rest.length) {
      const [sonst, n0] = haupt(rest), summe = rest.reduce((s, b) => s + b.n, 0);
      let best = null;
      if (aus.length < hoechstens && summe - n0 > 0.012 * alle) {
        const pruefe = (bed) => {
          const z = new Map();
          let s = 0;
          for (const b of rest) { let ok = true; for (const [k, w] of bed) if (b.m[k] !== w) { ok = false; break; } if (ok) { z.set(b.a, (z.get(b.a) || 0) + b.n); s += b.n; } }
          if (!s || s === summe) return;
          const schadet = z.get(sonst) || 0;
          for (const [a, n] of z) {
            if (a === sonst) continue;
            const gewinn = (n - schadet - 0.75 * (s - n - schadet)) / alle - bed.reduce((x, [k]) => x + (ABZUG[k] || 0), 0) - (bed.length - 1) * 0.012;
            if (gewinn > 0.01 && (!best || gewinn > best.gewinn + 1e-9)) best = { gewinn, bed, a, n, s };
          }
        };
        for (const l of literale) pruefe([l]);
        for (let x = 0; x < literale.length; x++) for (let y = x + 1; y < literale.length; y++) if (literale[x][0] !== literale[y][0]) pruefe([literale[x], literale[y]]);
      }
      if (!best) { aus.push({ bed: [], a: sonst, n: summe, rein: n0 / summe }); richtig += n0; break; }
      aus.push({ bed: best.bed, a: best.a, n: best.s, rein: best.n / best.s });
      richtig += best.n;
      rest = rest.filter((b) => !best.bed.every(([k, w]) => b.m[k] === w));
    }
    return { liste: aus, treue: richtig / alle };
  }

  /** Baut die Etappen: [{ art, k, titel, besuche, kosten, regeln: [{ wenn: [Text], a: Aktion|null, anteil, rein, hoch, runter, neu }], treue }] */
  function etappen(p, probe) {
    const nach = new Map(), spuren = new Map();
    // Wie viele Mods man zum Umschmieden markiert, hängt vom Gegenstand ab. Für die Regel zählt nur: alle, die stören.
    const klasse = (a) => {
      if (a && a.basis) return a.basis; // Schnitzen ist eine Aktion, egal für welche Seite es gerade gilt
      if (!a || a.typ !== 'SPUR') return a;
      if (!spuren.has(a.w)) spuren.set(a.w, { typ: 'SPUR', w: a.w, o: [], preis: p.preis(a.w), mp: 0, ms: 0 });
      return spuren.get(a.w);
    };
    for (const e of probe.log.values()) {
      const k = p.treffer(e.z), schl = e.z.art === 'N' ? 'N' : e.z.art === 'KAPUTT' ? null : e.z.art + k;
      if (!schl) continue;
      let g = nach.get(schl);
      if (!g) nach.set(schl, g = { schl, art: e.z.art, k, n: 0, kosten: 0, beispiele: [] });
      g.n += e.n; g.kosten += e.n * (e.a ? e.a.preis : 0);
      g.beispiele.push({ m: merkmale(p, e.z, e.sb), a: klasse(e.a), n: e.n, e });
    }
    const aus = [...nach.values()].sort((a, b) => 'NMS'.indexOf(a.art) - 'NMS'.indexOf(b.art) || a.k - b.k);
    for (const g of aus) {
      const r = regeln(g.beispiele, 6);
      g.treue = r.treue;
      let rest = g.beispiele;
      g.regeln = r.liste.map((x) => {
        const hier = rest.filter((b) => x.bed.every(([k, w]) => b.m[k] === w));
        rest = rest.filter((b) => !hier.includes(b));
        // Was passiert bei dieser Aktion? (mehr / gleich viele / weniger Wunsch-Mods / unbrauchbar, also neue Basis)
        let n = 0, hoch = 0, runter = 0, neu = 0, fertig = 0;
        for (const b of hier) if (b.a === x.a) for (const [y, c] of b.e.nach) { const k = y === 'F' ? p.n : +y.slice(1) || 0; n += c; if (y[0] === 'K') neu += c; else if (k > g.k) hoch += c; else if (k < g.k) runter += c; if (y === 'F') fertig += c; }
        return { wenn: x.bed.map(([k, w]) => satz(p, k, w, g.art === 'M')), bed: x.bed, a: x.a, anteil: x.n / g.n, rein: x.rein, hoch: n ? hoch / n : 0, runter: n ? runter / n : 0, neu: n ? neu / n : 0, fertig: n ? fertig / n : 0, mal: x.n / probe.n };
      });
      g.besuche = g.n / probe.n; g.kosten /= probe.n;
      delete g.beispiele; delete g.n;
    }
    return aus;
  }

  W.POE2A = { etappen, regeln, merkmale, satz };
})(typeof globalThis !== 'undefined' ? globalThis : self);
