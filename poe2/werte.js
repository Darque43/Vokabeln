/* PoE2 Forge – Werte: Schaden pro Sekunde, Verteidigung und Summen eines Gegenstands. Entweder aus den Zeilen, die das Spiel anzeigt,
   oder berechnet aus Basis, Mods und Qualität. Qualität vervielfacht im Spiel den physischen Schaden und die Verteidigung.
   Reine Logik ohne Oberfläche, geprüft in quellen/test_werte.js. */
(function (W) {
  'use strict';
  const R = W.POE2R, C = () => W.POE2D.craft;
  const VERT = [['ru', 'Armour'], ['aw', 'Evasion'], ['es', 'Energy Shield'], ['wa', 'Runic Ward']];
  const mittel = (x) => (x[0] + x[1]) / 2;
  const dps = (ph, el, ch, at) => ({ ph: mittel(ph) * at, el: mittel(el) * at, ch: mittel(ch) * at, ges: (mittel(ph) + mittel(el) + mittel(ch)) * at, at });

  /** Waffe: z = fertige englische Mod-Zeilen, q = Qualität in Prozent. null, wenn die Basis keinen eigenen Schaden hat. */
  function waffe(b, z, q) {
    const g = C().basen[b][8];
    if (!g.ph) return null;
    let mehr = 0, tempo = 0;
    const ph = g.ph.slice(), el = [0, 0], ch = [0, 0], dazu = (x, m) => { x[0] += +m[1]; x[1] += +m[2]; };
    for (const t of z) {
      let m;
      if ((m = t.match(/^([\d.]+)% increased Physical Damage$/))) mehr += +m[1];
      else if ((m = t.match(/^([\d.]+)% increased Attack Speed$/))) tempo += +m[1];
      else if ((m = t.match(/^Adds ([\d.]+) to ([\d.]+) Physical Damage$/))) dazu(ph, m);
      else if ((m = t.match(/^Adds ([\d.]+) to ([\d.]+) (?:Fire|Cold|Lightning) Damage$/))) dazu(el, m);
      else if ((m = t.match(/^Adds ([\d.]+) to ([\d.]+) Chaos Damage$/))) dazu(ch, m);
    }
    const f = (1 + mehr / 100) * (1 + (q || 0) / 100);
    return dps(ph.map((x) => Math.round(x * f)), el, ch, Math.round(g.at * (100 + tempo)) / 100);
  }
  /** Rüstungsteil: { ru, aw, es, wa }, nur was die Basis oder ein fester Zuschlag gibt. null, wenn die Basis keine Verteidigung hat. */
  function ruestung(b, z, q) {
    const g = C().basen[b][8], fest = { ru: 0, aw: 0, es: 0, wa: 0 }, mehr = { ru: 0, aw: 0, es: 0, wa: 0 }, aus = {};
    for (const t of z) {
      let m;
      if ((m = t.match(/^\+([\d.]+) to (Armour|Evasion Rating|maximum Energy Shield|maximum Runic Ward)$/))) fest[/Arm/.test(m[2]) ? 'ru' : /Eva/.test(m[2]) ? 'aw' : /Ene/.test(m[2]) ? 'es' : 'wa'] += +m[1];
      else if ((m = t.match(/^([\d.]+)% increased ((?:Armour|Evasion(?: Rating)?|Energy Shield|Runic Ward|, | and )+)$/))) for (const [k, n] of VERT) if (m[2].includes(n)) mehr[k] += +m[1];
    }
    if (!VERT.some(([k]) => g[k])) return null;
    for (const [k] of VERT) if (g[k] || fest[k]) aus[k] = Math.round(((g[k] || 0) + fest[k]) * (1 + mehr[k] / 100) * (1 + (q || 0) / 100));
    return aus;
  }

  const ganz = (t) => +t.replace(/[.,](?=\d{3}\b)/g, ''), krumm = (t) => +t.replace(',', '.');
  /** Summen über alle Zeilen (deutsch oder englisch), wie sie die Handelsseite zusammenzählt: { res: Elementarwiderstände, chaos, leben, zr: so viele Widerstandszeilen } */
  function summen(z) {
    const s = { res: 0, chaos: 0, leben: 0, zr: 0 };
    for (const t of z) {
      let m;
      if ((m = t.match(/^([+-][\d.,]+)% (?:to all Elemental Resistances|zu allen Elementarwiderständen)$/))) { s.res += 3 * krumm(m[1]); s.zr++; } else if ((m = t.match(/^([+-][\d.,]+)% (?:to|zu) (Fire|Cold|Lightning|Chaos|Feuer|Kälte|Blitz)(?:-? (?:and|und) (Fire|Cold|Lightning|Chaos|Feuer|Kälte|Blitz))?(?: Resistances?|widerst[aä]nd(?:en)?)$/))) { s.zr++; for (const x of [m[2], m[3]]) if (x) s[x === 'Chaos' ? 'chaos' : 'res'] += krumm(m[1]); } else if ((m = t.match(/^\+([\d.,]+) (?:to maximum Life|zu maximalem Leben)$/))) s.leben += ganz(m[1]);
    }
    return s;
  }

  /* ---------------------------------------------------------------- Aus dem Text des Spiels, deutsch oder englisch */
  const PAAR = /([\d.,]+)\s*[-–]\s*([\d.,]+)/g, paar = (t) => [...t.matchAll(PAAR)].reduce((s, m) => [s[0] + ganz(m[1]), s[1] + ganz(m[2])], [0, 0]);
  const EINZELN = [['ru', /^(?:Armour|Rüstung):\s*([\d.,]+)/i], ['aw', /^(?:Evasion(?: Rating)?|Ausweichwert):\s*([\d.,]+)/i], ['es', /^(?:Energy Shield|Energieschild):\s*([\d.,]+)/i], ['wa', /^(?:Runic Ward|Runenschutz):\s*([\d.,]+)/i]];
  /** Die Werte, die im kopierten Text stehen: { schaden: wie waffe(), krit, vert: wie ruestung() } */
  function ausText(text) {
    const aus = { schaden: null, krit: 0, vert: null }, ph = [0, 0], el = [0, 0], ch = [0, 0];
    let at = 0, da = false;
    const dazu = (x, t) => { const p = paar(t); if (p[1]) { x[0] += p[0]; x[1] += p[1]; da = true; } };
    for (const roh of String(text || '').split('\n')) {
      const z = roh.trim();
      let m;
      if ((m = z.match(/^(?:Physical Damage|Physischer Schaden):(.*)$/i))) dazu(ph, m[1]);
      else if ((m = z.match(/^(?:Elemental Damage|Elementarschaden|(?:Fire|Cold|Lightning) Damage|(?:Feuer|Kälte|Blitz)schaden):(.*)$/i))) dazu(el, m[1]);
      else if ((m = z.match(/^(?:Chaos Damage|Chaosschaden):(.*)$/i))) dazu(ch, m[1]);
      else if ((m = z.match(/^(?:Attacks per Second|Angriffe pro Sekunde):\s*([\d.,]+)/i))) at = krumm(m[1]);
      else if ((m = z.match(/^(?:Critical Hit Chance|Kritische Trefferchance):\s*([\d.,]+)/i))) aus.krit = krumm(m[1]);
      else for (const [k, r] of EINZELN) if ((m = z.match(r))) (aus.vert = aus.vert || {})[k] = ganz(m[1]);
    }
    if (da && at) aus.schaden = dps(ph, el, ch, at);
    return aus;
  }
  /** Dieselben Werte mit 20 % Qualität statt q %. */
  const hoch = (q) => 1.2 / (1 + q / 100);
  const mitGuete = (s, q) => Object.assign({}, s, { ph: s.ph * hoch(q), ges: s.ph * hoch(q) + s.el + s.ch });

  /** Der Text eines Mods mit dem kleinsten (0) bis größten (1) Wert seiner Stufe. */
  const zeilen = (i, wo) => C().mods[i][R.TEN].replace(R.SPANNE, (_, a, b) => { const l = Math.min(Math.abs(a), Math.abs(b)), h = Math.max(Math.abs(a), Math.abs(b)); return String(Math.round((l + (h - l) * wo) * 100) / 100); }).split('\n');
  /** Was mindestens herauskommt, wenn diese Mods drauf sind, mit 20 % Qualität: { schaden } oder { vert } oder null. l = [Mod-Nummer] */
  function mindestens(b, l) {
    const z = l.flatMap((i) => zeilen(i, 0)), schaden = waffe(b, z, 20);
    if (schaden) return { schaden };
    const vert = ruestung(b, z, 20);
    return vert ? { vert } : null;
  }

  W.POE2O = { VERT, waffe, ruestung, summen, ausText, mitGuete, hoch, mindestens };
})(typeof globalThis !== 'undefined' ? globalThis : self);
