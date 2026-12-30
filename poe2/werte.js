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
  /** Die Werte, die im kopierten Text stehen: { schaden: wie waffe(), krit, block, wille: nur bei Zeptern, vert: wie ruestung() } */
  function ausText(text) {
    const aus = { schaden: null, krit: 0, block: 0, wille: 0, vert: null }, ph = [0, 0], el = [0, 0], ch = [0, 0];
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
      else if ((m = z.match(/^(?:Block chance|Blockchance):\s*([\d.,]+)/i))) aus.block = krumm(m[1]);
      else if ((m = z.match(/^(?:Spirit|Wille):\s*(\d+)/i))) aus.wille = +m[1];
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

  /* ---------------------------------------------------------------- Mehrere Gegenstände: zusammenzählen und vergleichen */
  // Die Zeilen kommen aus leser.js, zeilen(). Ein Gegenstand ist hier { z: Zeilen, schaden, krit, block, wille, vert }, siehe ding().
  const ELEM = { Fire: 'feuer', Cold: 'kalt', Lightning: 'blitz', Chaos: 'chaos', Feuer: 'feuer', Kälte: 'kalt', Blitz: 'blitz' }, ATTR = { Strength: 'st', Dexterity: 'ge', Intelligence: 'in', Stärke: 'st', Geschick: 'ge', Intelligenz: 'in' };
  /** Was zusammengezählt wird: [Schlüssel, Name, in Prozent] */
  const STATS = [['leben', 'Life'], ['lebenp', 'Increased Life', 1], ['mana', 'Mana'], ['manap', 'Increased Mana', 1], ['wille', 'Spirit'], ['tempo', 'Movement Speed', 1], ['feuer', 'Fire Resistance', 1], ['kalt', 'Cold Resistance', 1], ['blitz', 'Lightning Resistance', 1], ['chaos', 'Chaos Resistance', 1], ['mfeuer', 'Maximum Fire Resistance', 1], ['mkalt', 'Maximum Cold Resistance', 1], ['mblitz', 'Maximum Lightning Resistance', 1], ['mchaos', 'Maximum Chaos Resistance', 1], ['st', 'Strength'], ['ge', 'Dexterity'], ['in', 'Intelligence'], ['mf', 'Rarity of Items found', 1]];
  const DREI = ['feuer', 'kalt', 'blitz'], ELEMENTE = '(Fire|Cold|Lightning|Chaos|Feuer|Kälte|Blitz)', ATTRIBUTE = '(Strength|Dexterity|Intelligence|Stärke|Geschick|Intelligenz)', Z = '([+-]?[\\d.,]+)', MEHR = '(increased|reduced|erhöht(?:e[srn]?)?|verringert(?:e[srn]?)?)';
  /** Bekannte Zeilen, deutsch und englisch: [Muster, was die Zahl bedeutet]. Zeilen mit Bedingung („per Socket filled“) passen nicht und zählen nicht mit. */
  const KENNE = [
    [`${Z}% (?:to all Elemental Resistances|zu allen Elementarwiderständen)`, () => DREI],
    [`${Z}% (?:to|zu) ${ELEMENTE}(?:-? (?:and|und) ${ELEMENTE})?(?: Resistances?|-?widerst[aä]nd(?:en)?)`, (m) => [m[2], m[3]].filter(Boolean).map((x) => ELEM[x])],
    [`${Z}% (?:to all Maximum Elemental Resistances|zu allen maximalen Elementarwiderständen)`, () => DREI.map((k) => 'm' + k)],
    [`${Z}% (?:to all Maximum Resistances|zu allen maximalen Widerständen)`, () => [...DREI, 'chaos'].map((k) => 'm' + k)],
    [`${Z}% (?:to Maximum|zu maximalem) ${ELEMENTE}(?: Resistance|widerstand)`, (m) => ['m' + ELEM[gross(m[2])]]],
    [`${Z} (?:to maximum Life|zu maximalem Leben)`, () => ['leben']], [`${Z} (?:to maximum Mana|zu maximalem Mana)`, () => ['mana']], [`${Z} (?:to Spirit|zu Wille)`, () => ['wille']],
    [`${Z} (?:to all Attributes|zu allen Attributen)`, () => ['st', 'ge', 'in']], [`${Z} (?:to|zu) ${ATTRIBUTE}(?: (?:and|und) ${ATTRIBUTE})?`, (m) => [m[2], m[3]].filter(Boolean).map((x) => ATTR[gross(x)])],
    [`${Z}% ${MEHR} (?:Movement Speed|Bewegungsgeschwindigkeit)`, () => ['tempo'], 2], [`${Z}% ${MEHR} (?:Rarity of Items found|Seltenheit gefundener Gegenstände)`, () => ['mf'], 2],
    [`${Z}% ${MEHR} (?:maximum Life|maximales Leben)`, () => ['lebenp'], 2], [`${Z}% ${MEHR} (?:maximum Mana|maximales Mana)`, () => ['manap'], 2],
  ].map(([r, k, w]) => [new RegExp(`^${r}$`, 'i'), k, w]);
  const gross = (t) => t[0].toUpperCase() + t.slice(1).toLowerCase();
  /** Bekannte Werte einer Zeile: [[Schlüssel, Zahl], …], leer bei allem anderen. */
  function bekannt(t) {
    for (const [r, k, w] of KENNE) { const m = t.match(r); if (m) { const n = (/%/.test(t) ? krumm(m[1]) : ganz(m[1])) * (w && /^(?:reduced|verringert)/i.test(m[w]) ? -1 : 1); return k(m).map((x) => [x, n]); } }
    return [];
  }
  const FEST = [['ru', /^\+([\d.]+) to Armour$/], ['aw', /^\+([\d.]+) to Evasion Rating$/], ['es', /^\+([\d.]+) to maximum Energy Shield$/], ['wa', /^\+([\d.]+) to maximum Runic Ward$/]];
  const EIGENE = [/^Adds [\d.]+ to [\d.]+ (?:Physical|Fire|Cold|Lightning|Chaos) Damage$|^[\d.]+% (?:increased|reduced) (?:Physical Damage|Attack Speed)$/, /^[\d.]+% (?:increased|reduced) (?:(?:Armour|Evasion(?: Rating)?|Energy Shield|Runic Ward|, | and )+)$/, /^\+?[\d.]+% (?:to|increased) Critical Hit Chance$/i, /^\+?[\d.]+% (?:to|increased) Block chance$/i, /\bSpirit$/];
  /** Steckt die Zeile schon in den Werten, die das Spiel oben im Text anzeigt? */
  const schonDrin = (x, t) => !!((x.schaden && EIGENE[0].test(t)) || (x.vert && (EIGENE[1].test(t) || FEST.some(([, r]) => r.test(t)))) || (x.krit && EIGENE[2].test(t)) || (x.block && EIGENE[3].test(t)) || (x.wille && EIGENE[4].test(t)));
  /** Ein Gegenstand zum Rechnen: Zeilen und die Werte aus dem Text des Spiels. */
  const ding = (text, z) => Object.assign({ z }, ausText(text));

  /** Summe über alles, was man trägt → { feuer: 61, leben: 230, ru: 1200, … }, nur was vorkommt. */
  function gesamt(l) {
    const s = {}, plus = (k, n) => { s[k] = (s[k] || 0) + n; };
    for (const x of l) {
      if (x.vert) for (const [k] of VERT) if (x.vert[k]) plus(k, x.vert[k]);
      if (x.wille) plus('wille', x.wille);
      for (const t of x.z) if (!schonDrin(x, t)) { for (const [k, n] of bekannt(t)) plus(k, n); for (const [k, r] of FEST) { const m = t.match(r); if (m) plus(k, +m[1]); } }
    }
    return s;
  }
  /** Widerstände des Charakters: s = gesamt(), dazu = { feuer, … } aus anderen Quellen, Abzüge negativ.
      → [{ k, name, w: Wert ohne Grenze, max, fehlt: bis zur Grenze }] */
  const widerstaende = (s, dazu) => [...DREI, 'chaos'].map((k) => { const w = Math.floor((s[k] || 0) + ((dazu || {})[k] || 0)), max = Math.min(90, 75 + Math.floor(s['m' + k] || 0)); return { k, name: STATS.find((x) => x[0] === k)[1].split(' ')[0], w, max, fehlt: Math.max(0, max - w) }; });

  /** Ist mehr von dieser Zeile besser (1) oder schlechter (-1)? */
  function richtung(t) {
    if (/^-/.test(t)) return /\btaken\b|\bRequirements?$/i.test(t) ? -1 : 1;
    if (/^(?:Enemies|Enemy)\b.* -\d/.test(t)) return -1;
    if (/\b(?:reduced|less|slower)\b/i.test(t)) return /\b(?:on|against) you\b|\btaken\b|\bRequirements?\b|\bPenalty\b|\bCharges used\b|\bCosts? of\b/i.test(t) ? 1 : -1;
    return /^(?:Lose|You take)\b|increased (?:\w+ Requirements?|(?:Mana |Life )?Cost of|(?:physical )?Damage taken)|\bbypasses\b|\bcost an additional\b/i.test(t) ? -1 : 1;
  }
  const ZAHLEN = /[+-]?\d+(?:\.\d+)?/g, zahlenIn = (t) => (t.match(ZAHLEN) || []).map(Number);
  /** Dieselbe Zeile zweimal: Zahlen zusammenzählen. */
  const addiere = (t, u) => { const v = zahlenIn(u); let n = 0; return t.replace(ZAHLEN, (x) => { const s = Math.round((+x + v[n++]) * 100) / 100; return (/^\+/.test(x) && s >= 0 ? '+' : '') + s; }); };
  /** Was ändert sich, wenn man statt a jetzt b trägt? → [{ k, name, pz, a, b, d }] für bekannte Werte und [{ name: '', a: Zeile oder '', b: Zeile oder '', d }] für alle
      anderen Zeilen. d > 0 heißt besser, d < 0 schlechter; was gleich bleibt, fehlt. Wichtiges zuerst. */
  function vergleich(a, b) {
    const m = new Map(), leg = (seite, k, name, n, pz, ort) => { const x = m.get(k) || { k, name, pz: !!pz, a: 0, b: 0, ort }; x[seite] += n; m.set(k, x); }, andere = new Map();
    for (const [seite, x] of [['a', a], ['b', b]]) {
      if (x.schaden) leg(seite, 'dps', 'Damage per second', x.schaden.ges, 0, 0);
      if (x.krit) leg(seite, 'krit', 'Critical hit chance', x.krit, 1, 1);
      if (x.vert) VERT.forEach(([k, t], n) => { if (x.vert[k]) leg(seite, k, t, x.vert[k], 0, 2 + n / 10); });
      if (x.block) leg(seite, 'block', 'Block chance', x.block, 1, 3);
      if (x.wille) leg(seite, 'wille', 'Spirit', x.wille, 0, 4);
      for (const t of x.z) {
        if (schonDrin(x, t)) continue;
        const l = bekannt(t), fest = FEST.map(([k, r]) => [k, t.match(r)]).find((y) => y[1]);
        if (l.length) { for (const [k, n] of l) { const ort = STATS.findIndex((y) => y[0] === k); leg(seite, k, STATS[ort][1], n, STATS[ort][2], 5 + ort); } continue; }
        if (fest) { const ort = VERT.findIndex((y) => y[0] === fest[0]); leg(seite, fest[0], VERT[ort][1], +fest[1][1], 0, 2 + ort / 10); continue; }
        const en = t.replace(ZAHLEN, '#'), y = andere.get(en) || { k: '', name: '', a: '', b: '' };
        y[seite] = y[seite] ? addiere(y[seite], t) : t; andere.set(en, y);
      }
    }
    const mitte = (t) => { const v = zahlenIn(t); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0; };
    return [...m.values()].map((x) => { x.d = Math.round((x.b - x.a) * 100) / 100; return x; }).sort((x, y) => x.ort - y.ort)
      .concat([...andere.values()].map((x) => { x.d = Math.round((mitte(x.b) - mitte(x.a)) * 100) / 100 * richtung(x.b || x.a); return x; })).filter((x) => x.d);
  }

  W.POE2O = { VERT, STATS, waffe, ruestung, summen, ausText, mitGuete, hoch, mindestens, bekannt, ding, gesamt, widerstaende, richtung, vergleich };
})(typeof globalThis !== 'undefined' ? globalThis : self);
