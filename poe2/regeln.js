/* PoE2 Schmiede – Crafting-Regeln (Stand 1.0.1).
   Läuft im Browser, im Web Worker und in Node. Braucht daten/craft.js.
   Quellen und offene Punkte: siehe quellen/REGELN.md */
(function (W) {
  'use strict';

  const D = () => W.POE2D.craft;
  // Felder eines Mods
  const ID = 0, ART = 1, LVL = 2, GRP = 3, TAGS = 4, FAM = 5, NEN = 6, NDE = 7, TEN = 8, TDE = 9;

  const WAFFEN = new Set(['Claw', 'Dagger', 'Wand', 'One Hand Sword', 'One Hand Axe', 'One Hand Mace', 'Sceptre', 'Spear', 'Flail', 'Bow', 'Staff', 'Two Hand Sword', 'Two Hand Axe', 'Two Hand Mace', 'Warstaff', 'Crossbow', 'TrapTool', 'Talisman']);
  const ZAUBERWAFFEN = new Set(['Wand', 'Staff', 'Sceptre']);
  const RUESTUNG = new Set(['Body Armour', 'Helmet', 'Gloves', 'Boots', 'TowerShield', 'Targe', 'Buckler', 'CrestShield', 'Focus']);
  const SCHMUCK = new Set(['Amulet', 'Ring', 'Belt']);
  const ZWEIHAND = new Set(['Bow', 'Crossbow', 'Staff', 'Warstaff', 'Two Hand Sword', 'Two Hand Axe', 'Two Hand Mace', 'Talisman']);
  const NUR_MAGISCH = new Set(['LifeFlask', 'ManaFlask', 'UtilityFlask', 'Coin']);

  /* Anteil der Auswahl am Seelenbrunnen, der nur durch Entweihung möglich ist. Schätzung, steht nicht im Spiel. */
  const ENTWEIHT_ANTEIL = 0.18;

  const LORDS = { 'Omen of the Sovereign': 'Ulaman', 'Omen of the Liege': 'Amanamu', 'Omen of the Blackblooded': 'Kurgal' };

  /* ---------------------------------------------------------------- Währungen und was sie tun */
  const WIRKUNG = {
    'Orb of Transmutation': { art: 'trans', min: 0 }, 'Greater Orb of Transmutation': { art: 'trans', min: 44 }, 'Perfect Orb of Transmutation': { art: 'trans', min: 70 },
    'Orb of Augmentation': { art: 'aug', min: 0 }, 'Greater Orb of Augmentation': { art: 'aug', min: 44 }, 'Perfect Orb of Augmentation': { art: 'aug', min: 70 },
    'Regal Orb': { art: 'regal', min: 0 }, 'Greater Regal Orb': { art: 'regal', min: 35 }, 'Perfect Regal Orb': { art: 'regal', min: 50 },
    'Orb of Alchemy': { art: 'alch', min: 0 },
    'Exalted Orb': { art: 'exalt', min: 0 }, 'Greater Exalted Orb': { art: 'exalt', min: 35 }, 'Perfect Exalted Orb': { art: 'exalt', min: 50 },
    'Chaos Orb': { art: 'chaos', min: 0 }, 'Greater Chaos Orb': { art: 'chaos', min: 35 }, 'Perfect Chaos Orb': { art: 'chaos', min: 50 },
    'Orb of Annulment': { art: 'annul' }, 'Divine Orb': { art: 'divine' }, 'Fracturing Orb': { art: 'bruch' }, 'Vaal Orb': { art: 'vaal' },
    'Blazing Flux': { art: 'fluss', auf: 'FireResistance', von: ['ColdResistance', 'LightningResistance'] },
    'Chilling Flux': { art: 'fluss', auf: 'ColdResistance', von: ['FireResistance', 'LightningResistance'] },
    'Crackling Flux': { art: 'fluss', auf: 'LightningResistance', von: ['FireResistance', 'ColdResistance'] },
    'Void Flux': { art: 'fluss', auf: 'ChaosResistance', von: ['FireResistance', 'ColdResistance', 'LightningResistance'] },
  };
  const spur = (n, min, fuer, max) => { WIRKUNG[n] = { art: 'spur', min, fuer, max }; };
  const istWaffe = (k) => WAFFEN.has(k), istRuestung = (k) => RUESTUNG.has(k), istSchmuck = (k) => SCHMUCK.has(k);
  const wq = (k) => istWaffe(k) || k === 'Quiver', rg = (k) => istRuestung(k) || k === 'Belt', ar = (k) => k === 'Amulet' || k === 'Ring';
  spur('Crimson Iron', 0, wq, 64); spur('Sanguine Iron', 35, wq); spur('Sovereign Iron', 50, wq);
  spur('Scarlet Hide', 0, rg, 64); spur('Incurable Hide', 35, rg); spur('Undying Hide', 50, rg);
  spur('Vermilion Gold', 0, ar, 64); spur('Auric Gold', 35, ar); spur('Eternal Gold', 50, ar);
  spur('Raw Bloodstone', 0, (k) => k === 'Jewel');
  const viole = (n, fuer) => { WIRKUNG[n] = { art: 'viole', fuer }; };
  viole('Bloodvial of Komaki', istWaffe); viole('Bloodvial of Eldra', istRuestung); viole('Bloodvial of Rithva', ar); viole('Bloodvial of Sevira', (k) => k === 'Amulet' || k === 'Belt');
  const GEBEIN = { Jawbone: wq, Rib: istRuestung, Collarbone: istSchmuck, Cranium: (k) => k === 'Jewel' };
  for (const g in GEBEIN) {
    if (g !== 'Cranium') { WIRKUNG['Gnawed ' + g] = { art: 'gebein', min: 0, max: 64, fuer: GEBEIN[g] }; WIRKUNG['Ancient ' + g] = { art: 'gebein', min: 40, fuer: GEBEIN[g] }; }
    WIRKUNG['Preserved ' + g] = { art: 'gebein', min: 0, fuer: GEBEIN[g] };
  }
  WIRKUNG['Altered Collarbone'] = { art: 'gebein', min: 0, fuer: istSchmuck, anders: true };

  const gebeinArt = (k) => (k === 'Jewel' ? 'Cranium' : istSchmuck(k) ? 'Collarbone' : istRuestung(k) ? 'Rib' : 'Jawbone');

  /* Omen und bei welcher Währung sie wirken */
  const OMEN = {
    'Omen of Sinistral Exaltation': { bei: 'exalt', seite: 'p' }, 'Omen of Dextral Exaltation': { bei: 'exalt', seite: 's' }, 'Omen of Greater Exaltation': { bei: 'exalt', zwei: true },
    'Omen of Whittling': { bei: 'chaos', schnitzen: true }, 'Omen of Sinistral Erasure': { bei: 'chaos', seite: 'p' }, 'Omen of Dextral Erasure': { bei: 'chaos', seite: 's' },
    'Omen of Sinistral Annulment': { bei: 'annul', seite: 'p' }, 'Omen of Dextral Annulment': { bei: 'annul', seite: 's' }, 'Omen of Light': { bei: 'annul', licht: true },
    'Omen of Sinistral Crystallisation': { bei: 'garantie', seite: 'p' }, 'Omen of Dextral Crystallisation': { bei: 'garantie', seite: 's' },
    'Omen of Sinistral Necromancy': { bei: 'gebein', seite: 'p' }, 'Omen of Dextral Necromancy': { bei: 'gebein', seite: 's' }, 'Omen of Abyssal Echoes': { bei: 'gebein', echo: true },
    'Omen of the Sovereign': { bei: 'gebein', lord: 'Ulaman' }, 'Omen of the Liege': { bei: 'gebein', lord: 'Amanamu' }, 'Omen of the Blackblooded': { bei: 'gebein', lord: 'Kurgal' },
    'Omen of the Blessed': { bei: 'divine', implizit: true }, 'Omen of Sanctification': { bei: 'divine', heilig: true },
  };

  const istEssenz = (n) => /Essence/.test(n), istLegierung = (n) => /Alloy$/.test(n), istEmotion = (n) => /Liquid/.test(n);
  /* Einfache Essenzen (gering, normal, größer) machen aus Magisch Selten; alle anderen ersetzen einen Mod auf einem seltenen Gegenstand. */
  const VERDERBTE_ESSENZ = new Set(['Essence of Delirium', 'Essence of Horror', 'Essence of Hysteria', 'Essence of Insanity', 'Essence of the Abyss', 'Essence of the Breach', 'Bloodbound Essence', 'Essence of the Sanguar']);
  const istAufwerter = (n) => istEssenz(n) && !/^Perfect/.test(n) && !VERDERBTE_ESSENZ.has(n);
  const istBruechigGarantie = (n) => n === 'Essence of the Breach' || /Potent Liquid Contempt$/.test(n);

  function wirkung(n) {
    if (WIRKUNG[n]) return WIRKUNG[n];
    if (D().gwt.includes(n)) return (WIRKUNG[n] = { art: 'garantie', auf: istAufwerter(n), nr: D().gwt.indexOf(n) });
    return null;
  }

  /* ---------------------------------------------------------------- Zufall */
  function zufall(saat) {
    let s = saat >>> 0;
    return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------------------------------------------------------------- Töpfe: welche Mods kommen mit welchem Gewicht */
  const topfSpeicher = new Map();
  /** Alle normalen Mods eines Pools bis zum Itemlevel, je Seite. min = Mindest-Modlevel der Währung.
      Spielregel: Mods darunter fallen weg, aber die höchste Stufe jeder Mod-Art bleibt immer möglich. */
  function topf(pool, ilvl, min, themen) {
    const schl = pool + '|' + ilvl + '|' + (min || 0) + '|' + (themen || '');
    let t = topfSpeicher.get(schl);
    if (t) return t;
    const c = D(), p = c.pools[pool], roh = [];
    for (let n = 0; n < p.n.length; n += 2) if (c.mods[p.n[n]][LVL] <= ilvl) roh.push([p.n[n], Math.abs(p.n[n + 1]), p.n[n + 1] < 0]);
    if (themen) {
      const bekannt = p.n.filter((_, i) => i % 2).map(Math.abs).sort((a, b) => a - b), mitte = bekannt[bekannt.length >> 1] || 1000;
      for (const th of themen.split(',')) for (const i of (p.u && p.u[th]) || []) if (c.mods[i][LVL] <= ilvl) roh.push([i, mitte, true]);
    }
    let liste = roh;
    if (min) {
      const hoch = new Map();
      for (const [i] of roh) { const m = c.mods[i]; hoch.set(m[FAM], Math.max(hoch.get(m[FAM]) || 0, m[LVL])); }
      liste = roh.filter(([i]) => { const m = c.mods[i]; return m[LVL] >= min || m[LVL] === hoch.get(m[FAM]); });
    }
    const seite = (a) => {
      const l = liste.filter(([i]) => c.mods[i][ART] === a), cum = new Float64Array(l.length);
      let s = 0;
      l.forEach((x, n) => { s += x[1]; cum[n] = s; });
      return { i: Int32Array.from(l, (x) => x[0]), w: Float64Array.from(l, (x) => x[1]), cum, sum: s, gesch: l.map((x) => x[2]) };
    };
    t = { p: seite('p'), s: seite('s') };
    topfSpeicher.set(schl, t);
    return t;
  }

  /* ---------------------------------------------------------------- Gegenstand */
  const platzSpeicher = new Map();
  function basisPlatz(b) {
    let v = platzSpeicher.get(b);
    if (!v) {
      v = { p: 0, s: 0 };
      const t = D().basen[b][8].ie || '';
      for (const m of t.matchAll(/([+-]\d+) (Prefix|Suffix) Modifiers? allowed/g)) v[m[2] === 'Prefix' ? 'p' : 's'] += +m[1];
      platzSpeicher.set(b, v);
    }
    return v;
  }

  function neu(b, ilvl, themen) {
    const x = D().basen[b];
    return { b, pool: x[4], k: x[2], ilvl, r: 0, mods: [], verderbt: false, heilig: false, enchant: [], fassungPlus: 0, themen: themen || '', extraHerstellung: 0 };
  }

  function kopie(it) {
    const n = Object.assign({}, it);
    n.mods = it.mods.map((m) => Object.assign({}, m));
    n.enchant = it.enchant.slice();
    return n;
  }

  /** Höchstzahl an Präfixen/Suffixen für eine Seltenheit. */
  function hoechst(it, r) {
    const rar = r === undefined ? it.r : r;
    if (!rar) return { p: 0, s: 0 };
    const g = rar === 1 ? 1 : it.k === 'Jewel' ? 2 : 3, b = basisPlatz(it.b);
    let p = g + b.p, s = g + b.s;
    if (it.k === 'Jewel') for (const m of it.mods) {
      const id = m.i >= 0 && D().mods[m.i][ID];
      if (id === 'CraftedJewelAdditionalSuffixAllowed') s++; else if (id === 'CraftedJewelAdditionalPrefixAllowed') p++;
    }
    return { p: Math.max(0, p), s: Math.max(0, s) };
  }

  function frei(it, r) {
    const h = hoechst(it, r);
    for (const m of it.mods) h[m.a]--;
    if (h.p < 0) h.p = 0;
    if (h.s < 0) h.s = 0;
    return h;
  }

  function gruppeBelegt(it, g, ausser) {
    if (!g.length) return false;
    const mods = D().mods;
    for (const m of it.mods) {
      if (m === ausser || m.i < 0) continue;
      const mg = mods[m.i][GRP];
      for (let x = 0; x < mg.length; x++) if (g.includes(mg[x])) return true;
    }
    return false;
  }

  function suche(cum, x) {
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] > x) hi = m; else lo = m + 1; }
    return lo;
  }

  /** Zieht einen zufälligen Mod für den Gegenstand; seite = 'p', 's' oder null. -1, wenn nichts passt. */
  function ziehe(it, min, seite, rnd, ausserdem) {
    const t = topf(it.pool, it.ilvl, min, it.themen), f = frei(it), mods = D().mods;
    const sp = seite !== 's' && f.p > 0 ? t.p.sum : 0, ss = seite !== 'p' && f.s > 0 ? t.s.sum : 0;
    if (!(sp + ss)) return -1;
    for (let n = 0; n < 60; n++) {
      const x = rnd() * (sp + ss), q = x < sp ? t.p : t.s, i = q.i[suche(q.cum, x < sp ? x : x - sp)];
      if (!gruppeBelegt(it, mods[i][GRP]) && !(ausserdem && ausserdem(i))) return i;
    }
    // selten: fast alles belegt – dann sauber aufzählen
    const l = chancenNormal(it, min, seite).filter((e) => !(ausserdem && ausserdem(e.i)));
    if (!l.length) return -1;
    let x = rnd() * l.reduce((s, e) => s + e.p, 0);
    for (const e of l) if ((x -= e.p) < 0) return e.i;
    return l[l.length - 1].i;
  }

  /** Genaue Chancen für „ein zufälliger Mod kommt dazu“. */
  function chancenNormal(it, min, seite, ohne) {
    const t = topf(it.pool, it.ilvl, min, it.themen), mods = D().mods, aus = [];
    const f = frei(it);
    if (ohne) f[ohne.a]++;
    let summe = 0;
    for (const a of ['p', 's']) {
      if ((seite && seite !== a) || f[a] <= 0) continue;
      const q = t[a];
      for (let n = 0; n < q.i.length; n++) if (!gruppeBelegt(it, mods[q.i[n]][GRP], ohne)) { aus.push({ i: q.i[n], p: q.w[n], gesch: q.gesch[n] }); summe += q.w[n]; }
    }
    for (const e of aus) e.p /= summe;
    return aus;
  }

  const entfernbar = (it, seite) => it.mods.filter((m) => !m.f && (!seite || m.a === seite));
  const lvlVon = (m) => (m.i < 0 ? 0 : D().mods[m.i][LVL]);

  function nimmWeg(it, m) { it.mods.splice(it.mods.indexOf(m), 1); return m; }
  function legeDazu(it, i, extra) {
    const m = Object.assign({ i, a: D().mods[i][ART] }, extra);
    it.mods.push(m);
    return m;
  }
  const irgendeins = (l, rnd) => l[Math.floor(rnd() * l.length)];

  /** Der Mod mit der niedrigsten Stufe (für das Omen des Schnitzens). */
  function niedrigste(it) {
    const l = entfernbar(it);
    let n = Infinity;
    for (const m of l) n = Math.min(n, lvlVon(m));
    return l.filter((m) => lvlVon(m) === n);
  }

  /** Welche Mods eine Essenz/Legierung/Emotion auf diesem Pool garantiert. */
  const garSpeicher = new Map();
  function garantierte(pool, name) {
    const k = pool + '|' + name;
    let l = garSpeicher.get(k);
    if (!l) {
      l = [];
      const c = D(), g = c.pools[pool].g, nr = c.gwt.indexOf(name);
      for (let n = 0; n < g.length; n += 2) if (g[n] === nr) l.push(g[n + 1]);
      garSpeicher.set(k, l);
    }
    return l;
  }

  function omenDaten(o) {
    const z = { seite: null };
    for (const n of o || []) Object.assign(z, OMEN[n]);
    return z;
  }

  const gemacht = (it) => it.mods.reduce((n, m) => n + (m.c ? 1 : 0), 0);
  const istMal = (m) => m.i >= 0 && /^EssenceAbyss/.test(D().mods[m.i][ID]);

  /* ---------------------------------------------------------------- Widerstände und Flussmittel */
  const resSpeicher = new Map();
  /** Stufen eines Widerstands in einem Pool, T1 zuerst (nur normale Mods). gruppe z. B. 'FireResistance'. */
  function widerstandStufen(pool, gruppe) {
    const k = pool + '|' + gruppe;
    let l = resSpeicher.get(k);
    if (!l) {
      const c = D(), g = c.gruppen.indexOf(gruppe), p = c.pools[pool].n;
      l = [];
      for (let n = 0; n < p.length; n += 2) if (c.mods[p[n]][GRP].includes(g)) l.push(p[n]);
      l.sort((x, y) => c.mods[y][LVL] - c.mods[x][LVL]);
      resSpeicher.set(k, l);
    }
    return l;
  }
  /** Stufe (0 = beste) eines Widerstand-Mods; Mods außerhalb der normalen Stufen nach ihrem Level eingeordnet. */
  function widerstandStufe(pool, i, gruppe) {
    const l = widerstandStufen(pool, gruppe), n = l.indexOf(i);
    if (n >= 0) return n;
    const x = l.findIndex((y) => D().mods[y][LVL] <= D().mods[i][LVL]);
    return x < 0 ? l.length - 1 : x;
  }
  /** Flussmittel: derselbe Mod als anderer Widerstand – gleiche Stufe von oben gezählt. -1, wenn es ihn hier nicht gibt. */
  function umwandeln(pool, ilvl, i, auf) {
    const c = D(), ziel = widerstandStufen(pool, auf);
    if (!ziel.length) return -1;
    const von = RES.find((r) => c.mods[i][GRP].includes(c.gruppen.indexOf(r)));
    let n = Math.min(ziel.length - 1, widerstandStufe(pool, i, von));
    while (n < ziel.length - 1 && c.mods[ziel[n]][LVL] > ilvl) n++;
    return ziel[n];
  }
  const RES = ['FireResistance', 'ColdResistance', 'LightningResistance', 'ChaosResistance'];

  /* ---------------------------------------------------------------- Darf man das? */
  /** null, wenn die Währung benutzt werden kann, sonst der Grund auf Deutsch. */
  function geht(it, name, omen) {
    const w = wirkung(name), z = omenDaten(omen), k = it.k;
    if (!w) return 'unbekannte Währung';
    if (it.verderbt) return 'Der Gegenstand ist verderbt und kann nicht mehr verändert werden.';
    if (it.heilig) return 'Der Gegenstand ist geheiligt und kann nicht mehr verändert werden.';
    for (const n of omen || []) if (!OMEN[n] || OMEN[n].bei !== w.art || (w.art === 'garantie' && w.auf)) return 'Dieses Omen wirkt hier nicht.';
    if (w.fuer && !w.fuer(k)) return 'Passt nicht auf diese Gegenstandsart.';
    if (w.min && it.ilvl < w.min) return `Braucht Itemlevel ${w.min} oder höher.`;
    if (w.max && it.ilvl > w.max) return `Geht nur bis Itemlevel ${w.max}.`;
    if (it.mods.some((m) => m.offen) && w.art !== 'annul') return 'Erst den entweihten Mod am Seelenbrunnen enthüllen.';
    const f = frei(it);
    switch (w.art) {
      case 'trans': return it.r === 0 ? null : 'Nur für normale (weiße) Gegenstände.';
      case 'aug': return it.r !== 1 ? 'Nur für magische (blaue) Gegenstände.' : f.p + f.s ? null : 'Kein Platz mehr frei.';
      case 'regal': return NUR_MAGISCH.has(k) ? 'Dieser Gegenstand kann nicht selten werden.' : it.r === 1 ? null : 'Nur für magische (blaue) Gegenstände.';
      case 'alch': return NUR_MAGISCH.has(k) ? 'Dieser Gegenstand kann nicht selten werden.' : it.r <= 1 ? null : 'Nur für normale oder magische Gegenstände.';
      case 'exalt':
        if (it.r !== 2) return 'Nur für seltene (gelbe) Gegenstände.';
        return (z.seite ? f[z.seite] : f.p + f.s) ? null : z.seite ? `Kein ${z.seite === 'p' ? 'Präfix' : 'Suffix'}-Platz frei.` : 'Alle Plätze sind belegt.';
      case 'chaos':
        if (it.r !== 2) return 'Nur für seltene (gelbe) Gegenstände.';
        return entfernbar(it, z.seite).length ? null : 'Kein Mod, der entfernt werden kann.';
      case 'annul':
        if (it.r === 0) return 'Der Gegenstand hat keine Mods.';
        if (z.licht) return it.mods.some((m) => m.d && !m.f) ? null : 'Kein entweihter Mod drauf.';
        return entfernbar(it, z.seite).length ? null : 'Kein Mod, der entfernt werden kann.';
      case 'divine':
        if (z.heilig && it.r !== 2) return 'Nur für seltene (gelbe) Gegenstände.';
        return it.mods.length ? null : 'Der Gegenstand hat keine Mods.';
      case 'bruch': {
        if (it.r !== 2) return 'Nur für seltene (gelbe) Gegenstände.';
        if (it.mods.some((m) => m.f)) return 'Es ist schon ein Mod brüchig.';
        const n = it.mods.filter((m) => !m.d).length;
        return n >= 4 ? null : `Braucht mindestens 4 Mods, die brüchig werden können (jetzt ${n}).`;
      }
      case 'vaal': return null;
      case 'fluss': {
        const c = D(), g = (n) => c.gruppen.indexOf(n);
        if (it.r === 0) return 'Nur für magische oder seltene Gegenstände.';
        if (gruppeBelegt(it, [g(w.auf)])) return 'Diesen Widerstand hat der Gegenstand schon.';
        if (!widerstandStufen(it.pool, w.auf).length) return 'Diesen Widerstand gibt es hier nicht.';
        return it.mods.some((m) => !m.f && m.i >= 0 && w.von.some((v) => c.mods[m.i][GRP].includes(g(v)))) ? null : 'Kein passender Widerstand drauf.';
      }
      case 'garantie': {
        const l = garantierte(it.pool, name);
        if (!l.length) return 'Wirkt auf diese Gegenstandsart nicht.';
        const mods = D().mods;
        if (w.auf) {
          if (NUR_MAGISCH.has(k)) return 'Dieser Gegenstand kann nicht selten werden.';
          if (it.r !== 1) return it.r === 0 ? 'Erst magisch machen (Umwandlungssphäre).' : 'Nur für magische (blaue) Gegenstände.';
          return l.some((i) => !gruppeBelegt(it, mods[i][GRP])) ? null : 'Ein Mod aus derselben Gruppe ist schon drauf.';
        }
        if (it.r !== 2) return 'Nur für seltene (gelbe) Gegenstände.';
        if (gemacht(it) >= 1 + it.extraHerstellung) return 'Es ist schon ein hergestellter Mod drauf (Essenz/Legierung) – nur einer ist erlaubt.';
        return l.some((i) => wegFuer(it, i, z.seite).length) ? null : 'Kein Mod, der dafür Platz machen kann.';
      }
      case 'gebein': {
        if (it.r !== 2) return 'Nur für seltene (gelbe) Gegenstände.';
        if (it.mods.some((m) => m.d)) return 'Der Gegenstand ist schon entweiht.';
        if (it.mods.some(istMal)) return null;
        if (z.lord && !(wq(k) || istSchmuck(k))) return 'Lord-Omen wirken nur auf Waffen, Köcher und Schmuck.';
        if (z.seite && !f[z.seite] && !entfernbar(it, z.seite).length) return 'Auf dieser Seite kann kein Platz gemacht werden.';
        return f.p + f.s || entfernbar(it).length ? null : 'Kein Platz für einen entweihten Mod.';
      }
      case 'spur':
        if (it.mods.some((m) => m.f)) return 'Es ist schon ein brüchiger Mod drauf.';
        return it.mods.length ? null : 'Kein Mod, der ersetzt werden kann.';
      case 'viole':
        if (it.mods.some((m) => m.f)) return 'Es ist schon ein brüchiger Mod drauf.';
        if (!(D().pools[it.pool].b || []).some((i) => D().mods[i][LVL] <= it.ilvl)) return 'Dafür gibt es hier keine Blutmale (Itemlevel 65 nötig).';
        return it.mods.some((m) => m.a === 's') ? null : 'Kein Suffix, der ersetzt werden kann.';
    }
    return 'nicht unterstützt';
  }

  /** Welche Mods entfernt werden könnten, damit der garantierte Mod i Platz hat. */
  function wegFuer(it, i, seite) {
    const m = D().mods[i], a = m[ART];
    let l = entfernbar(it, seite);
    if (!frei(it)[a]) l = l.filter((x) => x.a === a);
    // Gleiche Gruppe: nur möglich, wenn genau dieser Mod weicht (im Spiel nicht bestätigt, daher ausgeschlossen)
    return gruppeBelegt(it, m[GRP]) ? [] : l;
  }

  /* ---------------------------------------------------------------- Ausführen */
  /** Wendet eine Währung an (verändert den Gegenstand). Ergebnis: { weg: [Mods], neu: [Mods], text } */
  function mache(it, name, omen, rnd, wahl) {
    const grund = geht(it, name, omen);
    if (grund) return { fehler: grund };
    const w = wirkung(name), z = omenDaten(omen), c = D(), aus = { weg: [], neu: [] };
    const dazu = (min, seite) => {
      const i = ziehe(it, min, seite, rnd);
      if (i >= 0) aus.neu.push(legeDazu(it, i));
    };
    switch (w.art) {
      case 'trans': it.r = 1; dazu(w.min, null); break;
      case 'aug': dazu(w.min, null); break;
      case 'regal': it.r = 2; dazu(w.min, null); break;
      case 'alch':
        aus.weg = it.mods.filter((m) => !m.f); it.mods = it.mods.filter((m) => m.f); it.r = 2;
        for (let n = it.mods.length; n < 4; n++) dazu(w.min, null);
        break;
      case 'exalt': dazu(w.min, z.seite); if (z.zwei) dazu(w.min, z.seite); break;
      case 'chaos': {
        const l = z.schnitzen ? niedrigste(it) : entfernbar(it, z.seite);
        aus.weg.push(nimmWeg(it, irgendeins(l, rnd)));
        dazu(w.min, null);
        break;
      }
      case 'annul':
        aus.weg.push(nimmWeg(it, irgendeins(z.licht ? it.mods.filter((m) => m.d && !m.f) : entfernbar(it, z.seite), rnd)));
        break;
      case 'divine':
        if (z.heilig) { it.heilig = true; it.faktor = 0.78 + rnd() * 0.44; aus.text = `Alle Werte × ${Math.round(it.faktor * 100)} % – der Gegenstand ist jetzt geheiligt.`; } else if (z.implizit) aus.text = 'Die Werte der impliziten Mods sind neu gewürfelt.';
        else for (const m of it.mods) if (!m.f) delete m.v;
        break;
      case 'bruch': { const m = irgendeins(it.mods.filter((x) => !x.d), rnd); m.f = true; aus.fest = m; break; }
      case 'fluss': {
        const g = (n) => c.gruppen.indexOf(n), l = it.mods.filter((m) => !m.f && m.i >= 0 && w.von.some((v) => c.mods[m.i][GRP].includes(g(v)))), m = irgendeins(l, rnd), i = umwandeln(it.pool, it.ilvl, m.i, w.auf);
        if (i < 0) return { fehler: 'Diesen Widerstand gibt es hier nicht.' };
        // Der Mod bleibt an seinem Platz: hergestellt oder entweiht bleibt er auch danach (Annahme)
        aus.weg.push({ i: m.i, a: m.a }); m.i = i; m.u = true; delete m.v; aus.neu.push(m);
        break;
      }
      case 'garantie': {
        const l = garantierte(it.pool, name), fl = { c: true };
        if (istBruechigGarantie(name)) fl.f = true;
        if (w.auf) {
          const i = irgendeins(l.filter((x) => !gruppeBelegt(it, c.mods[x][GRP])), rnd);
          it.r = 2; aus.neu.push(legeDazu(it, i, fl));
        } else {
          const kand = l.filter((x) => wegFuer(it, x, z.seite).length), i = irgendeins(kand, rnd);
          aus.weg.push(nimmWeg(it, irgendeins(wegFuer(it, i, z.seite), rnd)));
          aus.neu.push(legeDazu(it, i, fl));
        }
        break;
      }
      case 'gebein': {
        const mal = it.mods.find(istMal);
        let f = frei(it), a = z.seite;
        if (mal) { aus.weg.push(nimmWeg(it, mal)); f = frei(it); if (!a) a = f.p && f.s ? (rnd() < 0.5 ? 'p' : 's') : f.p ? 'p' : 's'; }
        if (!a) {
          if (z.lord) { const s = ['p', 's'].filter((x) => (f[x] || entfernbar(it, x).length) && nurEntweiht(it, x, w.min, z.lord).length); a = s.length ? irgendeins(s, rnd) : null; }
          if (!a) {
            if (f.p + f.s) a = f.p && f.s ? (rnd() < 0.5 ? 'p' : 's') : f.p ? 'p' : 's';
            else a = irgendeins(entfernbar(it), rnd).a;
          }
        }
        if (!f[a]) aus.weg.push(nimmWeg(it, irgendeins(entfernbar(it, a), rnd)));
        const m = { i: -1, a, d: true, offen: { min: mal ? Math.max(w.min, 40) : w.min, lord: z.lord || null, anders: !!w.anders, echo: !!z.echo } };
        it.mods.push(m); aus.neu.push(m);
        break;
      }
      case 'spur': {
        const l = (wahl && wahl.length ? wahl : [irgendeins(it.mods, rnd)]).filter((m) => it.mods.includes(m)), seiten = l.map((m) => m.a);
        for (const m of l) aus.weg.push(nimmWeg(it, m));
        for (const a of seiten) { const i = ziehe(it, w.min, a, rnd); if (i >= 0) aus.neu.push(legeDazu(it, i, { f: true })); }
        break;
      }
      case 'viole': {
        const m = wahl && wahl.length ? wahl[0] : irgendeins(it.mods.filter((x) => x.a === 's'), rnd);
        aus.weg.push(nimmWeg(it, m));
        const l = blutmale(it, name).filter((i) => !gruppeBelegt(it, c.mods[i][GRP]));
        if (l.length) aus.neu.push(legeDazu(it, irgendeins(l, rnd), { f: true, blut: true }));
        break;
      }
      case 'vaal': vaal(it, rnd, aus); break;
    }
    return aus;
  }

  const VIOLE_TAG = { 'Bloodvial of Komaki': 'karui', 'Bloodvial of Eldra': 'ezomyte', 'Bloodvial of Rithva': 'maraketh', 'Bloodvial of Sevira': 'vampire' };
  function blutmale(it, name) {
    const c = D(), l = (c.pools[it.pool].b || []).filter((i) => c.mods[i][LVL] <= it.ilvl);
    const t = VIOLE_TAG[name], eigene = t ? l.filter((i) => c.mods[i][TAGS].some((x) => c.tags[x].includes(t))) : l;
    return eigene.length ? eigene : l;
  }

  function vaal(it, rnd, aus) {
    it.verderbt = true;
    const c = D(), cor = c.pools[it.pool].c || [];
    if (NUR_MAGISCH.has(it.k)) { const q = Math.floor(rnd() * 21) - 10; aus.text = `Verderbt: Qualität ${q >= 0 ? '+' : ''}${q} % (höchstens 23 %).`; return; }
    const wege = ['nichts', 'mods', 'enchant'];
    if (!SCHMUCK.has(it.k) && it.k !== 'Jewel' && it.k !== 'Quiver' && it.k !== 'Sceptre') wege.push('fassung');
    const weg = irgendeins(wege, rnd);
    if (weg === 'mods' && it.mods.length) {
      const n = 1 + Math.floor(rnd() * 3);
      for (let x = 0; x < n; x++) {
        const l = entfernbar(it); if (!l.length) break;
        const m = irgendeins(l, rnd); aus.weg.push(nimmWeg(it, m));
        const i = ziehe(it, 0, null, rnd); if (i >= 0) aus.neu.push(legeDazu(it, i));
      }
      aus.text = `Verderbt: ${aus.weg.length} Mod${aus.weg.length === 1 ? '' : 's'} ausgetauscht.`;
    } else if (weg === 'enchant' && cor.length) { const i = irgendeins(cor, rnd); it.enchant.push(i); aus.text = 'Verderbt: Verderbnis-Verzauberung erhalten.'; aus.enchant = i; } else if (weg === 'fassung') { it.fassungPlus = 1; aus.text = 'Verderbt: eine zusätzliche Fassung!'; } else aus.text = 'Verderbt: sonst ist nichts passiert.';
  }

  /* ---------------------------------------------------------------- Seelenbrunnen */
  const lordVon = (i) => { const n = D().mods[i][NEN]; return n.includes('Ulaman') ? 'Ulaman' : n.includes('Amanamu') ? 'Amanamu' : n.includes('Kurgal') ? 'Kurgal' : null; };
  function nurEntweiht(it, a, min, lord, anders) {
    const c = D(), p = c.pools[it.pool];
    return (anders ? (p.r || []).concat(p.d || []) : p.d || []).filter((i) => { const m = c.mods[i]; return m[ART] === a && m[LVL] <= it.ilvl && (!min || m[LVL] >= min || anders) && (!lord || lordVon(i) === lord) && !gruppeBelegt(it, m[GRP]); });
  }

  /** Drei Vorschläge für einen verdeckten entweihten Mod. */
  function optionen(it, m, rnd) {
    const c = D(), o = m.offen, ohneSelbst = it.mods.filter((x) => x !== m), hilf = Object.assign({}, it, { mods: ohneSelbst });
    const eigen = nurEntweiht(hilf, m.a, o.min, null, o.anders), aus = [];
    const schon = (i) => aus.some((x) => x === i || c.mods[x][GRP].some((g) => c.mods[i][GRP].includes(g)));
    if (o.lord) { const l = nurEntweiht(hilf, m.a, o.min, o.lord); if (l.length) aus.push(irgendeins(l, rnd)); }
    for (let n = 0; aus.length < 3 && n < 30; n++) {
      const e = eigen.filter((i) => !schon(i));
      let i = -1;
      if (e.length && rnd() < ENTWEIHT_ANTEIL) i = irgendeins(e, rnd); else i = ziehe(hilf, o.min, m.a, rnd, schon);
      if (i >= 0 && !schon(i)) aus.push(i);
    }
    return aus;
  }
  function enthuelle(it, m, i) { m.i = i; delete m.offen; return m; }

  /* ---------------------------------------------------------------- Texte */
  const SPANNE = /\((-?\d+(?:\.\d+)?)[-–](-?\d+(?:\.\d+)?)\)/g;
  function werte(m, rnd) {
    if (m.v) return m.v;
    m.v = [];
    for (const x of D().mods[m.i][TEN].matchAll(SPANNE)) {
      const a = +x[1], b = +x[2], nk = Math.max((x[1].split('.')[1] || '').length, (x[2].split('.')[1] || '').length), f = 10 ** nk;
      const lo = Math.min(a, b), hi = Math.max(a, b);
      m.v.push([x[0], (Math.round(lo * f) + Math.floor((rnd || Math.random)() * (Math.round((hi - lo) * f) + 1))) / f]);
    }
    return m.v;
  }
  /** Modtext mit gewürfelten Werten (sprache 'de' oder 'en'). */
  function textMitWert(m, sprache, rnd) {
    const v = werte(m, rnd).slice();
    return D().mods[m.i][sprache === 'en' ? TEN : TDE].replace(SPANNE, (g) => { const n = v.findIndex((x) => x[0] === g); if (n < 0) return g; const w = v[n][1]; v.splice(n, 1); return String(w); });
  }

  /* ---------------------------------------------------------------- Mod-Arten (Familien) mit Stufen und Quellen */
  const famSpeicher = new Map();
  const MAL = /^EssenceAbyss/;
  /** Alle Mod-Arten eines Pools: { fam, art, kat, de, en, stufen:[{i,l,w,gesch,t,gar:[Währung]}], quelle, lord, themen } – T1 ist die höchste Stufe. */
  function familien(pool) {
    if (famSpeicher.has(pool)) return famSpeicher.get(pool);
    const c = D(), p = c.pools[pool], nach = new Map();
    const eintrag = (i, quelle) => {
      const m = c.mods[i], schl = m[FAM] + '|' + m[ART];
      let f = nach.get(schl);
      if (!f) nach.set(schl, f = { fam: m[FAM], art: m[ART], kat: c.fam[m[FAM]][1], stufen: new Map(), quelle, themen: [] });
      let s = f.stufen.get(i);
      if (!s) f.stufen.set(i, s = { i, l: m[LVL], w: 0, gesch: false, gar: [], q: quelle });
      return [f, s];
    };
    for (let n = 0; n < p.n.length; n += 2) { const [, s] = eintrag(p.n[n], 'normal'); s.w = Math.abs(p.n[n + 1]); s.gesch = p.n[n + 1] < 0; }
    for (let n = 0; n < p.g.length; n += 2) {
      const name = c.gwt[p.g[n]], i = p.g[n + 1];
      if (MAL.test(c.mods[i][ID])) continue;
      const [, s] = eintrag(i, istLegierung(name) ? 'legierung' : istEmotion(name) ? 'emotion' : 'essenz');
      s.gar.push(name);
    }
    for (const i of p.d || []) { const [f] = eintrag(i, 'entweiht'); f.lord = lordVon(i); }
    for (const i of p.r || []) eintrag(i, 'riss');
    for (const i of p.b || []) eintrag(i, 'blut');
    for (const th in p.u || {}) for (const i of p.u[th]) { const [f] = eintrag(i, 'rune'); if (!f.themen.includes(th)) f.themen.push(th); }
    for (const i of p.j || []) eintrag(i, 'baum');
    const RANG = ['normal', 'essenz', 'legierung', 'emotion', 'entweiht', 'blut', 'rune', 'riss', 'baum'];
    const aus = [];
    for (const f of nach.values()) {
      f.stufen = [...f.stufen.values()].sort((a, b) => b.l - a.l || c.mods[b.i][TEN].localeCompare(c.mods[a.i][TEN], 'en', { numeric: true }));
      f.quelle = f.stufen.map((s) => s.q).sort((a, b) => RANG.indexOf(a) - RANG.indexOf(b))[0];
      const zaehlt = f.stufen.filter((s) => s.q === f.quelle);
      f.stufen.forEach((s) => { s.t = zaehlt.indexOf(s) + 1; });
      const oben = c.mods[f.stufen[0].i];
      f.de = kurz(oben[TDE]); f.en = kurz(oben[TEN]); f.gewicht = f.stufen.reduce((s, x) => s + x.w, 0); f.gruppen = [...new Set(f.stufen.flatMap((s) => c.mods[s.i][GRP]))];
      f.schl = f.fam + f.art;
      aus.push(f);
    }
    aus.sort((a, b) => RANG.indexOf(a.quelle) - RANG.indexOf(b.quelle) || b.gewicht - a.gewicht || a.de.localeCompare(b.de));
    famSpeicher.set(pool, aus);
    return aus;
  }
  /** Mod-Art mit normaler Quelle, deren Kennung mit id anfängt (z. B. 'IncreasedLife' + Stufennummer) – für Vorlagen. */
  function vorlagenFamilie(pool, art, id) {
    const m = new RegExp('^(Local)?' + id + '(TwoHand|OnTwohandWeapon|TwoHandWeapon|Weapon|WeaponPrefix|TwoHandWeaponPrefix|FociPrefix|Quiver)?\\d*_*$'), c = D();
    const l = familien(pool).filter((f) => f.art === art && f.quelle === 'normal' && f.stufen.some((s) => s.q === 'normal' && m.test(c.mods[s.i][ID])));
    return l.find((f) => f.stufen.some((s) => s.q === 'normal' && new RegExp('^' + id + '\\d*_*$').test(c.mods[s.i][ID]))) || l[0] || null;
  }
  /** Zahlen und Spannen durch # ersetzen. */
  function kurz(t) { return t.replace(SPANNE, '#').replace(/(^|[^\w#])\d+(?:\.\d+)?(?=[ %]|$)/g, '$1#').replace(/\n/g, ' / '); }

  const maxFassungen = (k) => (SCHMUCK.has(k) || k === 'Jewel' || k === 'Quiver' || k === 'Sceptre' || NUR_MAGISCH.has(k) ? 0 : k === 'Body Armour' || ZWEIHAND.has(k) ? 2 : 1);

  W.POE2R = {
    ID, ART, LVL, GRP, TAGS, FAM, NEN, NDE, TEN, TDE, WAFFEN, ZAUBERWAFFEN, RUESTUNG, SCHMUCK, ZWEIHAND, NUR_MAGISCH, ENTWEIHT_ANTEIL, LORDS, WIRKUNG, OMEN, SPANNE,
    wirkung, zufall, topf, neu, kopie, hoechst, frei, gruppeBelegt, ziehe, chancenNormal, entfernbar, niedrigste, garantierte, geht, mache, optionen, enthuelle, nurEntweiht, blutmale,
    werte, textMitWert, familien, vorlagenFamilie, kurz, lordVon, maxFassungen, gebeinArt, istEssenz, istLegierung, istEmotion, istAufwerter, istWaffe, istRuestung, istSchmuck, lvlVon, basisPlatz, omenDaten, wegFuer, RES, widerstandStufen, widerstandStufe, umwandeln,
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
