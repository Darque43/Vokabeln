/* PoE2 Forge – Suchtexte fürs Spiel. Truhe und Händler haben im Spiel ein Suchfeld, das Muster versteht: Was passt, leuchtet auf.
   Aus Wunsch-Mods wird hier so ein Text, höchstens 250 Zeichen lang, länger nimmt das Spiel ihn nicht an.
     "a|b"  a oder b muss dastehen     "a" "b"  beides muss dastehen     "!a|b"  nichts davon darf dastehen
   Groß und klein ist egal, \d ist eine Ziffer, der Punkt ein beliebiges Zeichen. Durchsucht wird der Text, den das Spiel zeigt.
   Je Mod sucht das Modul das kürzeste Stück, das auf dieser Gegenstandsart sonst nirgends steht, und davor ein Zahlenmuster für die
   schlechteste Stufe, die noch zählt. Reine Logik ohne Oberfläche, geprüft in quellen/test_suchtext.js. */
(function (W) {
  'use strict';
  const R = W.POE2R, C = () => W.POE2D.craft;
  const GRENZE = 250;
  const ZAHL = /\((-?\d+(?:\.\d+)?)[-–](-?\d+(?:\.\d+)?)\)|\d+(?:\.\d+)?/g;

  /** Eine Textzeile: { t: klein geschrieben, Zahlen als #, z: je Zahl [kleinster, größter Wert] } */
  function zeile(roh) {
    const z = [];
    return { t: roh.replace(ZAHL, (g, a, b) => { const w = a === undefined ? [+g, +g] : [Math.abs(a), Math.abs(b)]; z.push([Math.min(...w), Math.max(...w)]); return '#'; }).toLowerCase(), z };
  }
  const speicher = new Map();
  const zeilen = (i) => { let l = speicher.get(i); if (!l) speicher.set(i, l = C().mods[i][R.TEN].split('\n').map(zeile)); return l; };

  /* Was außer Mods noch auf Gegenständen steht */
  const IMMER = ['item level: #', 'requires: level #, # str, # dex, # int', 'quality: +#%', 'sockets: s s s', 'armour: #', 'evasion rating: #', 'energy shield: #', 'runic ward: #', 'block chance: #%', 'spirit: #',
    'physical damage: #-#', 'elemental damage: #-#', 'fire damage: #-#', 'cold damage: #-#', 'lightning damage: #-#', 'chaos damage: #-#', 'critical hit chance: #%', 'attacks per second: #', 'reload time: #', 'radius: medium', 'limited to: #',
    'corrupted', 'mirrored', 'sanctified', 'unidentified', 'grants skill: level #'];
  const jePool = new Map(), familien = (pool) => (Array.isArray(pool) ? pool.flatMap((x) => R.familien(x)) : R.familien(pool));
  /** Alle Zeilen, die auf Gegenständen mit diesem Mod-Vorrat stehen können: { l: [Zeile], je: Zeile → Kennungen der Mod-Arten } */
  function alleZeilen(pool) {
    const schl = String(pool), da = jePool.get(schl);
    if (da) return da;
    const je = new Map(IMMER.map((t) => [t, new Set()])), dazu = (t, wer) => { if (!je.has(t)) je.set(t, new Set()); if (wer) je.get(t).add(wer); }, p = [].concat(pool);
    for (const f of familien(pool)) for (const s of f.stufen) for (const z of zeilen(s.i)) dazu(z.t, f.schl);
    for (const b of C().basen) if (p.includes(b[4]) && b[8] && b[8].ie) for (const z of String(b[8].ie).split('\n')) dazu(zeile(z).t);
    const neu = { l: [...je.keys()], je };
    jePool.set(schl, neu);
    return neu;
  }

  /* ---------------------------------------------------------------- Zahlen */
  const ziffern = (a, b) => (a === b ? String(a) : a === 0 && b === 9 ? '\\d' : b === a + 1 ? `[${a}${b}]` : `[${a}-${b}]`);
  /** Muster für ganze Zahlen ab n. Größere mit mehr Stellen passen von selbst dazu, soweit es sie gibt: Links vom Muster darf noch etwas stehen. */
  function ab(n, hoechstens) {
    const s = String(n), d = s.length, kern = s.replace(/0+$/, ''), l = [];
    for (let p = kern.length - 1; p >= 0; p--) {
      const z = +kern[p], letzte = p === kern.length - 1, von = letzte ? z : z + 1, rest = '.'.repeat(d - 1 - p);
      if (von > 9) continue;
      l.push((p === 0 && von === 1 && rest ? '\\d' : kern.slice(0, p) + ziffern(von, 9)) + rest);
    }
    // 8. und 9. zu [89]. zusammenziehen
    for (let x = l.length - 1; x > 0; x--) { const a = /^(.*?)(\d)(\.*)$/.exec(l[x - 1]), b = /^(.*?)(\d|\[(\d)-?\d\])(\.*)$/.exec(l[x]); if (a && b && a[1] === b[1] && a[3] === b[4] && +(b[3] || b[2]) === +a[2] + 1) l.splice(x - 1, 2, a[1] + ziffern(+a[2], 9) + a[3]); }
    if (hoechstens >= 10 ** d && !/^\\d\.*$/.test(l[l.length - 1])) l.push('\\d' + '.'.repeat(d));
    return l.length > 1 ? `(${l.join('|')})` : l[0];
  }

  /* ---------------------------------------------------------------- Ein Mod */
  const flucht = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /** Stück einer Zeile in ein Muster verwandeln; die Zahl Nr. nr bekommt einen Mindestwert. */
  function muster(t, vorher, nr, zahl, krumm) {
    let n = vorher - 1;
    return t.split(/(#)/).map((x) => (x === '#' ? (++n === nr ? zahl : krumm[n] ? '.+' : '\\d+') : flucht(x))).join('');
  }
  /** Die Stücke einer Zeile, kürzeste zuerst. nr = Zahl, die enthalten sein muss (-1: lieber ganz ohne Zahlen). Grob: auch mitten im Wort. */
  function stuecke(z, nr, grob) {
    const t = z.t, l = [], grenze = (x) => x === 0 || x === t.length || t[x] === ' ' || t[x - 1] === ' ', stelle = nr < 0 ? -1 : [...t.matchAll(/#/g)][nr].index;
    for (let a = 0; a < t.length; a++) {
      if (t[a] === ' ' || (stelle >= 0 && a > stelle)) continue;
      if (!grob && !grenze(a) && a !== stelle) continue;
      for (let e = Math.max(a + 3, stelle + 2); e <= t.length; e++) {
        if (t[e - 1] === ' ' || (!grob && !grenze(e))) continue;
        const s = t.slice(a, e);
        if (nr < 0 && s.length < 5 && s.includes('#')) continue;
        l.push({ s, a, zahlen: (s.match(/#/g) || []).length });
      }
    }
    return l.sort((x, y) => (nr < 0 ? x.zahlen - y.zahlen : 0) || x.s.length - y.s.length || x.a - y.a);
  }
  /** Muster für einen Mod ab der Stufe i. mitWert: true = genau ab dem kleinsten Wert der Stufe, 'rund' = auf Zehner abgerundet (kürzer), false = ohne Wert. Antwort { t, wert: prüft auch den Wert, ab: ab welchem (0, wenn die Zeile mehrere Zahlen hat), doppelt: dieselbe Zeile haben auch andere Mods }. */
  function einMod(pool, f, i, mitWert, grob, nurDie) {
    const { l: alle, je } = alleZeilen(pool), s = f.stufen.find((x) => x.i === i), gut = f.stufen.filter((x) => x.l >= s.l), schwach = f.stufen.filter((x) => x.l < s.l);
    let best = null;
    zeilen(i).forEach((z, nr) => {
      const gleich = (l) => l.map((x) => zeilen(x.i)[nr]).filter((y) => y && y.t === z.t), oben = gleich(gut), unten = gleich(schwach), krumm = z.z.map((_, k) => gleich(f.stufen).some((y) => !y.z[k].every(Number.isInteger)));
      // Welche Zahl trennt die erlaubten Stufen am besten von den schlechteren? Kommazahlen kann das Muster nicht vergleichen
      let zahl = -1, ab0 = 0;
      if (mitWert && unten.length) for (const x of z.z.map((_, k) => ({ k, w: Math.min(...oben.map((y) => y.z[k][0])), v: Math.max(...unten.map((y) => y.z[k][1])), u: Math.min(...unten.map((y) => y.z[k][0])) })).filter((x) => !krumm[x.k] && x.w > x.u).sort((p, q) => (q.w - q.v) / q.w - (p.w - p.v) / p.w).slice(0, 1)) { zahl = x.k; ab0 = mitWert === 'rund' && x.w > 10 ? Math.floor(x.w / 10) * 10 : x.w; }
      const andere = alle.filter((x) => x !== z.t), st = stuecke(z, zahl, grob).find((x) => !andere.some((y) => y.includes(x.s))), x = st || { s: z.t, a: 0 };
      const t = muster(x.s, (z.t.slice(0, x.a).match(/#/g) || []).length, zahl, zahl >= 0 ? ab(ab0, 1.5 * Math.max(...oben.map((y) => y.z[zahl][1]))) : '', krumm);
      const m = { t, wert: zahl >= 0, ab: zahl >= 0 && z.z.length === 1 ? ab0 : 0, doppelt: !st || [...(je.get(z.t) || [])].some((x) => x !== f.schl) };
      if (!best || (best.doppelt && !m.doppelt) || (best.doppelt === m.doppelt && ((m.wert && !best.wert) || (m.wert === best.wert && m.t.length < best.t.length)))) best = m;
    });
    // Manche Stufen sind anders formuliert („an additional Arrow“, „2 additional Arrows“): dann mehrere Muster
    if (!nurDie) for (const x of gut) if (x.i !== i && !trifft(best.t, beispiel(x.i, 0))) { const y = einMod(pool, { schl: f.schl, stufen: f.stufen.filter((q) => q.l >= x.l) }, x.i, false, grob, true).t; if (!best.t.split('|').includes(y)) best = Object.assign({}, best, { t: best.t + '|' + y }); }
    return best;
  }
  /** So steht der Mod im Spiel: mit dem kleinsten (0), mittleren (0.5) oder größten (1) Wert seiner Stufe. */
  const beispiel = (i, wo) => C().mods[i][R.TEN].replace(/\((-?\d+(?:\.\d+)?)[-–](-?\d+(?:\.\d+)?)\)/g, (_, a, b) => { const l = Math.min(Math.abs(a), Math.abs(b)), h = Math.max(Math.abs(a), Math.abs(b)), w = l + (h - l) * wo; return String(Number.isInteger(l) && Number.isInteger(h) ? Math.round(w) : Math.round(w * 100) / 100); });

  /* ---------------------------------------------------------------- Suchen wie das Spiel (für Tests und die Vorschau) */
  const trifft = (m, text) => text.split('\n').some((z) => new RegExp(m, 'i').test(z));
  /** Würde ein Gegenstand mit diesem Text aufleuchten? */
  const leuchtet = (such, text) => [...such.matchAll(/"(!?)([^"]*)"/g)].every(([, nicht, m]) => trifft(m, text) !== !!nicht);

  /* ---------------------------------------------------------------- Der ganze Suchtext */
  /** Alle Teilmengen mit k Elementen. */
  const auswahl = (l, k) => (k === 0 ? [[]] : l.length < k ? [] : [...auswahl(l.slice(1), k - 1).map((x) => [l[0], ...x]), ...auswahl(l.slice(1), k)]);
  /** Ein Muster an den obersten „|“ trennen. */
  function trenne(m) {
    const l = ['']; let tief = 0;
    for (let i = 0; i < m.length; i++) {
      const c = m[i];
      if (c === '|' && !tief) { l.push(''); continue; }
      if (c === '(' || c === '[') tief++; else if (c === ')' || c === ']') tief--;
      l[l.length - 1] += c === '\\' ? c + m[++i] : c;
    }
    return l;
  }
  /** Gehen vor dieser Stelle alle Klammern auf, und trennt sie nichts, was zusammengehört? */
  function schnitt(t, x) {
    let tief = 0, i = 0;
    for (; i < x; i++) { const c = t[i]; if (c === '\\') i++; else if (c === '(' || c === '[') tief++; else if (c === ')' || c === ']') tief--; }
    return i === x && !tief && !/[+*?{]/.test(t[x] || '');
  }
  /** „Eins davon“: Was mehrere Muster vorn und hinten gemeinsam haben, steht nur einmal da: 3.% to (fire|cold) resistance */
  function oder(muster) {
    let l = [...new Set(muster.flatMap(trenne))];
    for (;;) {
      let best = null;
      for (const a of l) for (const b of l) {
        if (a >= b) continue;
        let x = 0; while (x < a.length && a[x] === b[x]) x++;
        while (x && !(schnitt(a, x) && schnitt(b, x))) x--;
        const p = a.slice(0, x), g = l.filter((y) => y.startsWith(p) && schnitt(y, x)), spart = (g.length - 1) * x - 2;
        if (x && spart > 0 && (!best || spart > best.spart)) best = { p, g, spart };
      }
      if (!best) return l.join('|');
      const rest = best.g.map((y) => y.slice(best.p.length)), kurz = Math.min(...rest.map((y) => y.length));
      let h = 0; while (h < kurz && rest.every((y) => y[y.length - 1 - h] === rest[0][rest[0].length - 1 - h])) h++;
      while (h && !(h < kurz && rest.every((y) => schnitt(y, y.length - h)))) h--;
      l = l.filter((y) => !best.g.includes(y)).concat(kurz ? `${best.p}(${rest.map((y) => y.slice(0, y.length - h)).join('|')})${rest[0].slice(rest[0].length - h)}` : best.p);
    }
  }
  /** „Mindestens k von n“: Aus jeder Gruppe von n-k+1 muss einer dabei sein. */
  const mindestens = (l, k) => auswahl(l, l.length - k + 1).map((x) => `"${oder(x)}"`).join(' ');
  /** ziele = [{ pool: Mod-Vorrat oder Liste davon, f: Mod-Art, i: schlechteste erlaubte Stufe }], mind = so viele davon müssen drauf sein (Vorgabe: alle), meiden = [{ pool, f, i }] ohne Wert.
      Antwort { t: Suchtext, wert: Werte werden geprüft, ohne: [Ziele, deren Wert das Spiel hier nicht prüfen kann], je: [Mindestwert je Ziel, 0 = keiner], zuLang } */
  function text(ziele, mind, meiden) {
    const k = Math.min(ziele.length, Math.max(1, mind || ziele.length)), nicht = meiden || [];
    let kurz = null;
    for (const [werte, grob] of [[true, false], [true, true], ['rund', false], ['rund', true], [false, false], [false, true]]) {
      const l = ziele.map((x) => einMod(x.pool, x.f, x.i, werte, grob)), n = nicht.map((x) => einMod(x.pool, x.f, x.i, false, grob).t);
      const t = [ziele.length ? mindestens(l.map((x) => x.t), k) : '', n.length ? `"!${oder(n)}"` : ''].filter(Boolean).join(' ');
      const braucht = (x) => x.f.stufen.some((s) => s.l < x.f.stufen.find((y) => y.i === x.i).l && s.q === x.f.stufen.find((y) => y.i === x.i).q);
      const r = { t, wert: !!werte, ohne: ziele.filter((x, y) => !l[y].wert && braucht(x)), doppelt: ziele.filter((x, y) => l[y].doppelt), je: l.map((x) => x.ab), zuLang: t.length > GRENZE };
      if (!r.zuLang) return r;
      if (!kurz || t.length < kurz.t.length) kurz = r;
    }
    return kurz;
  }

  /** Mehrere Suchtexte zugleich: Der Gegenstand muss zu jedem passen. */
  const und = (...l) => l.map((x) => (typeof x === 'string' ? x : x.t)).filter(Boolean).join(' ');

  W.POE2J = { GRENZE, ab, oder, einMod, text, und, familien, leuchtet, trifft, beispiel };
})(typeof globalThis !== 'undefined' ? globalThis : self);
