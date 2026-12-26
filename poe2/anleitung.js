/* PoE2 Schmiede – Anleitung: macht aus dem berechneten Plan kurze Regeln, die man im Spiel abarbeiten kann.

   Grundlage ist das Protokoll der Probe (planer.probe): Welcher Zustand kam wie oft vor und was war dort am besten?
   Je Etappe (Seltenheit + Zahl der Wunsch-Mods) wird daraus eine Regelliste „Wenn … → …, sonst …“ gelernt.
   Braucht planer.js. */
(function (W) {
  'use strict';
  const { DA, BLOCKIERT, FREMD_P, FREMD_S } = W.POE2P;
  const zahl = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];

  /** Alle prüfbaren Merkmale eines Zustands: Name -> 0/1. */
  function merkmale(p, z, sb) {
    const e = p.zerlege(z.art === 'N' ? 0 : z.s), sel = z.art === 'S', max = sel ? p.max : p.max1, m = {};
    if (!sel) e.c = e.d = e.f = 0;
    let np = e.jp, ns = e.js, blk = 0;
    const fehlt = [0, 0];
    for (let i = 0; i < p.n; i++) {
      const x = e.ziff[i], a = p.ziele[i].a;
      if (x) { if (a) ns++; else np++; } else fehlt[a]++;
      if (x === BLOCKIERT) blk++;
      m['da' + i] = x === DA ? 1 : 0;
    }
    const fp = max.p - np, fs = max.s - ns, fremd = e.jp + e.js + blk;
    m.engP = fehlt[0] > fp ? 1 : 0; m.engS = fehlt[1] > fs ? 1 : 0; m.eng = m.engP || m.engS ? 1 : 0;
    m.voll = fp + fs === 0 ? 1 : 0;
    m.fp1 = fp >= 1 ? 1 : 0; m.fp2 = fp >= 2 ? 1 : 0; m.fs1 = fs >= 1 ? 1 : 0; m.fs2 = fs >= 2 ? 1 : 0;
    m.fr1 = fremd >= 1 ? 1 : 0; m.fr2 = fremd >= 2 ? 1 : 0; m.fr3 = fremd >= 3 ? 1 : 0; m.fr4 = fremd >= 4 ? 1 : 0;
    m.jp1 = e.jp >= 1 ? 1 : 0; m.jp2 = e.jp >= 2 ? 1 : 0; m.js1 = e.js >= 1 ? 1 : 0; m.js2 = e.js >= 2 ? 1 : 0;
    m.blk = blk ? 1 : 0;
    m.ent = e.d || z.zu.includes('d') ? 1 : 0; m.entF = e.d === FREMD_P || e.d === FREMD_S ? 1 : 0;
    m.her = e.c || z.zu.includes('c') ? 1 : 0; m.bru = e.f || z.zu.includes('f') ? 1 : 0; m.sb = sb ? 1 : 0; m.res = e.r ? 1 : 0;
    return m;
  }

  /** Nebensatz zu einem Merkmal, passend nach „Wenn …“ (w = trifft zu / trifft nicht zu). */
  function satz(p, k, w, magisch) {
    if (k.startsWith('da')) { const n = p.ziele[+k.slice(2)].kurz; return w ? `„${n}“ schon drauf ist` : `„${n}“ noch fehlt`; }
    const T = {
      engP: ['für die fehlenden Präfixe genug Platz ist', 'für die fehlenden Präfixe der Platz nicht reicht'],
      engS: ['für die fehlenden Suffixe genug Platz ist', 'für die fehlenden Suffixe der Platz nicht reicht'],
      eng: ['für alle fehlenden Mods noch Platz ist', 'für die fehlenden Mods der Platz nicht reicht'],
      voll: ['noch ein Platz frei ist', magisch ? 'beide Plätze belegt sind' : 'alle Plätze belegt sind'],
      fp1: ['kein Präfix-Platz frei ist', 'ein Präfix-Platz frei ist'], fp2: ['höchstens ein Präfix-Platz frei ist', 'mindestens zwei Präfix-Plätze frei sind'],
      fs1: ['kein Suffix-Platz frei ist', 'ein Suffix-Platz frei ist'], fs2: ['höchstens ein Suffix-Platz frei ist', 'mindestens zwei Suffix-Plätze frei sind'],
      fr1: ['kein störender Mod drauf ist', 'ein störender Mod drauf ist'], fr2: ['höchstens ein störender Mod drauf ist', 'mindestens zwei störende Mods drauf sind'],
      fr3: ['höchstens zwei störende Mods drauf sind', 'mindestens drei störende Mods drauf sind'], fr4: ['höchstens drei störende Mods drauf sind', 'mindestens vier störende Mods drauf sind'],
      jp1: ['kein störendes Präfix drauf ist', 'ein störendes Präfix drauf ist'], jp2: ['höchstens ein störendes Präfix drauf ist', 'mindestens zwei störende Präfixe drauf sind'],
      js1: ['kein störendes Suffix drauf ist', 'ein störendes Suffix drauf ist'], js2: ['höchstens ein störendes Suffix drauf ist', 'mindestens zwei störende Suffixe drauf sind'],
      blk: ['kein Wunsch-Mod eine zu niedrige Stufe hat', 'ein Wunsch-Mod in zu niedriger Stufe drauf ist'],
      ent: ['der Gegenstand noch nicht entweiht ist', 'der Gegenstand schon entweiht ist'], entF: ['kein störender entweihter Mod drauf ist', 'der entweihte Mod ein störender ist'],
      her: ['noch kein Essenz-Mod drauf ist', 'schon ein Essenz-Mod drauf ist'], bru: ['noch kein Mod brüchig ist', 'schon ein Mod brüchig ist'],
      res: ['kein anderer Elementarwiderstand in guter Stufe drauf ist', 'ein anderer Elementarwiderstand in guter Stufe drauf ist'],
      sb: ['der Mod mit dem niedrigsten Level ein Wunsch-Mod ist', 'der Mod mit dem niedrigsten Level ein störender ist'],
    };
    return T[k][w ? 1 : 0];
  }
  // Einfach zu prüfende Merkmale werden bevorzugt (kleiner Abzug für die anderen)
  const ABZUG = { fr3: 0.004, fr4: 0.006, jp2: 0.003, js2: 0.003, fr2: 0.002, sb: 0.004, eng: 0, engP: 0.001, engS: 0.001 };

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

  /** Baut die Etappen: [{ art, k, titel, besuche, kosten, regeln: [{ wenn: [Text], a: Aktion|null, anteil, rein, hoch, runter }], treue }] */
  function etappen(p, probe) {
    const nach = new Map();
    for (const e of probe.log.values()) {
      const k = p.treffer(e.z), schl = e.z.art === 'N' ? 'N' : e.z.art === 'KAPUTT' ? null : e.z.art + k;
      if (!schl) continue;
      let g = nach.get(schl);
      if (!g) nach.set(schl, g = { schl, art: e.z.art, k, n: 0, kosten: 0, beispiele: [] });
      g.n += e.n; g.kosten += e.n * (e.a ? e.a.preis : 0);
      g.beispiele.push({ m: merkmale(p, e.z, e.sb), a: e.a, n: e.n, e });
    }
    const aus = [...nach.values()].sort((a, b) => 'NMS'.indexOf(a.art) - 'NMS'.indexOf(b.art) || a.k - b.k);
    for (const g of aus) {
      const r = regeln(g.beispiele, 6);
      g.treue = r.treue;
      let rest = g.beispiele;
      g.regeln = r.liste.map((x) => {
        const hier = rest.filter((b) => x.bed.every(([k, w]) => b.m[k] === w));
        rest = rest.filter((b) => !hier.includes(b));
        // Was passiert bei dieser Aktion? (mehr / gleich viele / weniger Wunsch-Mods)
        let n = 0, hoch = 0, runter = 0, fertig = 0;
        for (const b of hier) if (b.a === x.a) for (const [y, c] of b.e.nach) { const k = y === 'F' ? p.n : +y.slice(1) || 0; n += c; if (k > g.k) hoch += c; else if (k < g.k) runter += c; if (y === 'F') fertig += c; }
        return { wenn: x.bed.map(([k, w]) => satz(p, k, w, g.art === 'M')), bed: x.bed, a: x.a, anteil: x.n / g.n, rein: x.rein, hoch: n ? hoch / n : 0, runter: n ? runter / n : 0, fertig: n ? fertig / n : 0, mal: x.n / probe.n };
      });
      g.besuche = g.n / probe.n; g.kosten /= probe.n;
      delete g.beispiele; delete g.n;
    }
    return aus;
  }

  W.POE2A = { etappen, regeln, merkmale, satz, zahl };
})(typeof globalThis !== 'undefined' ? globalThis : self);
