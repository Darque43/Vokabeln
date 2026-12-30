/* PoE2 Forge – Leser: macht aus dem kopierten Text eines Gegenstands (Strg+C im Spiel, deutsch oder englisch) wieder Mods.
   Mit Strg+Alt+C nennt das Spiel zu jedem Mod Seite und Namen, dann ist alles eindeutig. Ohne diese Angaben stehen nur die Werte da,
   gleiche Werte zweier Mods sogar zusammengezählt. Dann sucht der Leser die wahrscheinlichste Kombination von Mods, die genau das ergibt. */
(function (W) {
  'use strict';
  const D = () => W.POE2D.craft, R = W.POE2R;

  /* ---------------------------------------------------------------- Zeilen vergleichbar machen */
  const ZAHL = /([+-]?)\(([+-]?\d+(?:\.\d+)?)[-–]([+-]?\d+(?:\.\d+)?)\)|([+-]?\d+(?:\.\d+)?)/g;
  const glatt = (t) => t.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9#%]+/g, ' ').replace(/ ?% ?/g, '% ').replace(/ +/g, ' ').trim();
  /** Zeile → Vorlage ohne Zahlen und je Zahl ihr Bereich: „+(31-35)% zu …“ → { t: '# % zu …', v: [[31, 35]] } */
  function vorlage(z) {
    const v = [], t = z.replace(ZAHL, (_, vz, a, b, fest) => {
      if (fest !== undefined) v.push([+fest, +fest]);
      else { const m = vz === '-' ? -1 : 1, x = m * a, y = m * b; v.push([Math.min(x, y), Math.max(x, y)]); }
      return ' # ';
    });
    return { t: glatt(t), v };
  }
  /** Zeile aus dem Spiel: „173(170-179)%“ → „173%“, Komma als Dezimalzeichen erlauben. */
  const spielzeile = (z) => z.replace(/(\d)\([+-]?[\d.,]+[-–][+-]?[\d.,]+\)/g, '$1').replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/[−–](?=\d)/g, '-');

  /* ---------------------------------------------------------------- Welche Mods gibt es auf dieser Art, und wie sehen ihre Zeilen aus? */
  const verzSpeicher = new Map();
  const SELTEN = 0.004; // so viel „Gewicht“ bekommen Mods, die nur über Essenz, Entweihen usw. kommen
  function verzeichnis(pool, en) {
    const schl = pool + (en ? 'e' : 'd');
    if (verzSpeicher.has(schl)) return verzSpeicher.get(schl);
    const mods = [], nach = new Map(), summe = { p: 0, s: 0 };
    for (const f of R.familien(pool)) if (f.art === 'p' || f.art === 's') summe[f.art] += f.gewicht;
    for (const f of R.familien(pool)) {
      if (f.art !== 'p' && f.art !== 's') continue;
      for (const s of f.stufen) {
        const m = D().mods[s.i], zeilen = m[en ? R.TEN : R.TDE].split('\n').map(vorlage), e = { i: s.i, a: f.art, f, s, l: m[R.LVL], gr: m[R.GRP], tags: m[R.TAGS], name: glatt(m[en ? R.NEN : R.NDE] || ''), zeilen, gew: Math.max(SELTEN * (s.gar.length || s.q !== 'normal' ? 1 : 0.1), summe[f.art] ? s.w / summe[f.art] : 0) };
        mods.push(e);
        zeilen.forEach((z, n) => { if (!nach.has(z.t)) nach.set(z.t, []); nach.get(z.t).push([e, n]); });
      }
    }
    const v = { mods, nach };
    verzSpeicher.set(schl, v);
    return v;
  }
  /** Tippfehler: ein Buchstabe daneben, bei langen Wörtern zwei. */
  function fastGleich(a, b) {
    const darf = Math.min(a.length, b.length) >= 9 ? 2 : Math.min(a.length, b.length) >= 4 ? 1 : 0;
    if (!darf || Math.abs(a.length - b.length) > darf) return false;
    let alt = Array.from({ length: b.length + 1 }, (_, n) => n);
    for (let x = 1; x <= a.length; x++) {
      const neu = [x];
      for (let y = 1; y <= b.length; y++) neu[y] = Math.min(alt[y] + 1, neu[y - 1] + 1, alt[y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1));
      if (Math.min(...neu) > darf) return false;
      alt = neu;
    }
    return alt[b.length] <= darf;
  }
  /** Ähnlichste bekannte Vorlage, falls der Wortlaut nicht ganz stimmt (Foto, Tippfehler, Einzahl/Mehrzahl). */
  function aehnlich(t, nach) {
    const w = t.split(' '), menge = new Set(w);
    let best = null, gut = 0, zweit = 0;
    for (const k of nach.keys()) {
      const x = k.split(' ');
      if (Math.abs(x.length - w.length) > 3) continue;
      let n = 0;
      for (const y of x) if (menge.has(y)) n++; else if (w.some((z) => fastGleich(y, z))) n += 0.9;
      const q = 2 * n / (x.length + w.length);
      if (q > gut) { zweit = gut; gut = q; best = k; } else if (q > zweit) zweit = q;
    }
    return gut >= 0.8 && (gut - zweit > 0.02 || gut === 1) ? best : null;
  }

  /* ---------------------------------------------------------------- Aus Zeilen Mods machen (ohne Angaben zu Seite und Namen) */
  /** zeilen: [{ t, v: [Zahl …], c, d, f }]. Liefert { mods: [{ e, w: [Zeilennummern] }], offen: [Zeilennummern], sicher } */
  function loese(zeilen, verz, platz, o) {
    const nL = zeilen.length, deck = zeilen.map(() => []), gewaehlt = [];
    let best = null, zweit = -Infinity, schritte = 0;
    const rest = { p: platz.p, s: platz.s };
    const spanne = (e, n) => (o.faktor ? o.faktor(e, e.zeilen[n].v) : e.zeilen[n].v);
    const summe = (l, x, k) => l.reduce((s, [e, n]) => { const v = spanne(e, n)[x]; return s + (v ? v[k] : 0); }, 0);
    const passtBis = (z, l, k) => z.v.every((v, x) => (k ? summe(l, x, 1) * o.oben + 1e-6 >= v : summe(l, x, 0) * o.unten - 1e-6 <= v));
    const kandidaten = zeilen.map((z) => (verz.nach.get(z.t) || []).filter(([e]) => (!o.ilvl || e.l <= o.ilvl || e.s.q !== 'normal') && (!z.c || e.s.gar.length || e.s.q !== 'baum')));
    /** Teilt die Zeilen eines Mods auf Zeilen des Gegenstands auf; null, wenn eine fehlt oder der Wert zu klein ist. */
    function lege(e) {
      const wo = [];
      for (let n = 0; n < e.zeilen.length; n++) {
        const t = e.zeilen[n].t, k = zeilen.findIndex((z, x) => z.t === t && !wo.includes(x) && (!o.einzeln || !deck[x].length) && passtBis(z, deck[x].concat([[e, n]]), 0));
        if (k < 0) return null;
        wo.push(k);
      }
      return wo;
    }
    const guete = (l) => l.reduce((s, { e, w }) => {
      const z = w.map((x) => zeilen[x]), c = z.some((x) => x.c), d = z.some((x) => x.d);
      return s + Math.log(c ? (e.s.gar.length ? 0.05 : 0.0005) : d ? (e.s.q === 'entweiht' || e.s.q === 'riss' ? 0.05 : Math.max(e.gew, 0.001)) : e.gew) - e.zeilen.reduce((q, y) => q + y.v.reduce((r, [a, b]) => r + Math.log(1 + Math.abs(b - a)), 0), 0);
    }, 0);
    function weiter(verzicht) {
      if (++schritte > 40000) return;
      let k = -1, wenig = 1e9;
      for (let x = 0; x < nL; x++) {
        if (verzicht.has(x) || (deck[x].length && passtBis(zeilen[x], deck[x], 1))) continue;
        const n = kandidaten[x].length;
        if (n < wenig) { wenig = n; k = x; }
      }
      if (k < 0) {
        const g = guete(gewaehlt) - 14 * verzicht.size;
        if (!best || g > best.g) { if (best) zweit = Math.max(zweit, best.g); best = { g, mods: gewaehlt.map((x) => ({ e: x.e, w: x.w.slice() })), offen: [...verzicht] }; } else zweit = Math.max(zweit, g);
        return;
      }
      if (rest.p + rest.s > 0) for (const [e] of kandidaten[k]) {
        if (!rest[e.a] || gewaehlt.some((x) => x.e.gr.some((y) => e.gr.includes(y)) || x.e.f === e.f)) continue;
        const w = lege(e);
        if (!w || !w.includes(k)) continue;
        w.forEach((x, n) => deck[x].push([e, n])); rest[e.a]--; gewaehlt.push({ e, w });
        weiter(verzicht);
        gewaehlt.pop(); rest[e.a]++; w.forEach((x) => deck[x].pop());
      }
      if (!deck[k].length && verzicht.size < 3) { verzicht.add(k); weiter(verzicht); verzicht.delete(k); }
    }
    weiter(new Set());
    return best && { mods: best.mods, offen: best.offen, sicher: best.g - zweit > 2.3 };
  }

  /* ---------------------------------------------------------------- Kopfzeilen und Eigenschaften */
  const SELTENHEIT = [['normal', 0], ['magisch', 1], ['magic', 1], ['selten', 2], ['rare', 2], ['einzigartig', 3], ['unique', 3], ['wahrung', 4], ['currency', 4], ['gemme', 5], ['gem', 5]];
  const EIGEN = /^(Item Class|Gegenstandsklasse|Rarity|Seltenheit|Item Level|Gegenstandsstufe|Quality|Qualität|Sockets|Fassungen|Requires|Erfordert|Requirements|Anforderungen|Armour|Rüstung|Evasion(?: Rating)?|Ausweichwert|Energy Shield|Energieschild|Runic Ward|Runenschutz|Block chance|Blockchance|Spirit|Wille|Physical Damage|Physischer Schaden|Elemental Damage|Elementarschaden|(?:Fire|Cold|Lightning|Chaos) Damage|(?:Feuer|Kälte|Blitz|Chaos)schaden|Critical Hit Chance|Kritische Trefferchance|Attacks per Second|Angriffe pro Sekunde|Reload Time|Nachladezeit|Charm Slots|Phiolen-Plätze|Weapon Range|Waffenreichweite|Note|Hinweis|Stack Size|Stapelgröße|Limited to|Beschränkt auf|Radius|Grants Skill|Gewährt Fertigkeit|Waystone Tier|Wegsteinlevel|Revives Available|Wiederbelebungen verfügbar|Monster Pack Size|Monstergruppengröße|Monster Level|Monsterstufe|Magic Monsters|Magische Monster|Rare Monsters|Seltene Monster|Item Rarity|Gegenstandsseltenheit|Monster Rarity|Monsterseltenheit|Monster Effectiveness|Monster-Schlagkraft|Waystone Drop Chance|Chance auf fallen gelassene Wegsteine|Level|Stufe|Str|Dex|Int|Stärke|Geschick|Intelligenz)\b[^:]{0,40}:/i;
  /** Was hinter einem Mod stehen kann. */
  const ZUSATZ = /\s*(?:\((implicit|enchant|rune|crafted|desecrated|fractured|augmented|unscalable value|mutated|implizit|verstärkung|entweiht|brüchig|angefertigt|hergestellt)\)|— (?:Unscalable Value|Nicht skalierbarer Wert))$/i;
  const FUELLSEL = /^(Recovers |Stellt |Consumes |Verbraucht |Currently has |Hat derzeit |Lasts |Dauer |Right[- ]click|Rechtsklick|Mit Rechtsklick|Place into|In .{0,40}(fassen|einsetzen|platzieren)|Can be used|Kann in|Drink|Trinken|Shift|\d+ uses? remaining)/i;
  const ZEICHEN = [[/^(corrupted|verderbt|twice corrupted|doppelt verderbt)$/i, 'verderbt'], [/^(mirrored|gespiegelt)$/i, 'gespiegelt'], [/^(sanctified|geheiligt)$/i, 'geheiligt'], [/^(unidentified|nicht identifiziert)\b/i, 'unident'], [/^(unmodifiable|nicht modifizierbar)$/i, 'fest'], [/^(fractured item|brüchiger gegenstand)$/i, 'bruechig']];
  const GUETE = [[/life|leben/i, 'life'], [/mana/i, 'mana'], [/fire|feuer/i, 'fire'], [/cold|kälte/i, 'cold'], [/lightning|blitz/i, 'lightning'], [/chaos/i, 'chaos'], [/physical|physisch/i, 'physical'], [/attack|angriff/i, 'attack'], [/caster|zauber/i, 'caster'], [/speed|geschwindigkeit|tempo/i, 'speed'], [/attribut/i, 'attribute'], [/defen[cs]e|verteidigung/i, 'defences'], [/resist|widerst/i, 'resistance'], [/critical|kritisch/i, 'critical'], [/minion|kreatur/i, 'minion'], [/elemental|elementar/i, 'elemental']];

  const reinName = (t) => glatt(t.replace(/\(hochwertig\)|^superior /i, ''));
  let basenVerz = null;
  /** Basis aus dem Namen: erst genau, dann der längste Basisname, der darin steckt („Gesunde Unheilvolle Robe des Fuchses“).
      Liefert [Basis, Nummer der Zeile] oder [-1, -1]. */
  function findeBasis(namen, klasse, ilvl) {
    if (!basenVerz) basenVerz = D().basen.map((x, b) => ({ b, k: x[2], l: x[3], n: [glatt(x[0]), glatt(x[1])] }));
    const passt = basenVerz.filter((x) => !klasse || x.k === klasse);
    for (let nr = namen.length - 1; nr >= 0; nr--) {
      const n = reinName(namen[nr]);
      let l = passt.filter((x) => x.n.includes(n));
      if (!l.length) {
        let laenge = 0;
        for (const x of passt) for (const y of x.n) if (y.length > 3 && y.length >= laenge && (' ' + n + ' ').includes(' ' + y + ' ')) { if (y.length > laenge) l = []; laenge = y.length; l.push(x); }
      }
      // Gleicher deutscher Name für zwei Basen: die mit dem höchsten Level, das der Gegenstand schon haben kann
      if (l.length) return [l.sort((x, y) => (D().basen[x.b][7] - D().basen[y.b][7]) || ((ilvl && x.l > ilvl) - (ilvl && y.l > ilvl)) || y.l - x.l)[0].b, nr];
    }
    return [-1, -1];
  }
  const klasseAus = (t) => { const n = glatt(t); return Object.keys(D().klassen).find((k) => D().klassen[k].some((x) => glatt(x) === n) || glatt(k) === n) || (/^(schilde?|shields?)$/.test(n) ? '' : ''); };

  /* ---------------------------------------------------------------- Lesen */
  /** o = { b, ilvl, r }: Angaben, die der Spieler von Hand ergänzt hat. */
  function lies(text, o) {
    const hand = o || {}, aus = { art: 'leer', b: -1, k: '', r: -1, ilvl: 0, guete: 0, name: '', verderbt: false, gespiegelt: false, geheiligt: false, unident: false, fest: false, mods: [], verdeckt: [], rest: [], implizit: [], extra: [], sicher: true, genau: false, en: false };
    const teile = String(text || '').replace(/\r/g, '').replace(/\u00a0/g, ' ').split(/\n\s*[-–—_=]{4,}\s*(?=\n|$)/).map((t) => t.split('\n').map((z) => z.trim()).filter(Boolean)).filter((t) => t.length);
    if (!teile.length) return aus;
    aus.art = 'gegenstand';
    let gueteTag = '';
    const alle = teile.flat(), feld = (r) => { for (const z of alle) { const m = z.match(r); if (m) return m[1].trim(); } return ''; };
    aus.en = alle.some((z) => /^(Item Class|Rarity|Item Level|Requires|Sockets|Quality)\b/.test(z)) || (!alle.some((z) => /^(Gegenstandsklasse|Seltenheit|Gegenstandsstufe|Erfordert|Fassungen|Qualität)\b/.test(z)) && / (to|increased|reduced|with|of) /.test(alle.join(' ')) && !/ (zu|zur|erhöht|erhöhte|erhöhter|erhöhtes|mit) /.test(alle.join(' ')));
    aus.k = klasseAus(feld(/^(?:Item Class|Gegenstandsklasse):\s*(.+)$/i));
    const s = glatt(feld(/^(?:Rarity|Seltenheit):\s*(.+)$/i)), se = SELTENHEIT.find((x) => x[0] === s);
    if (se) aus.r = se[1];
    aus.ilvl = hand.ilvl || +(feld(/^(?:Item Level|Gegenstandsstufe|Itemlevel):\s*(\d+)/i) || 0);
    const g = alle.map((z) => z.match(/^(?:Quality|Qualität)\s*(\([^)]*\))?\s*:\s*\+?(\d+)\s*%/i)).find(Boolean);
    if (g) { aus.guete = +g[2]; if (g[1]) gueteTag = (GUETE.find((x) => x[0].test(g[1])) || [])[1] || ''; }
    for (const z of alle) for (const [r, n] of ZEICHEN) if (r.test(z)) aus[n] = true;

    // Kopf: alles vor der ersten Trennlinie, ohne Klasse und Seltenheit
    const kopf = teile[0].filter((z) => !EIGEN.test(z) && !/^\{/.test(z));
    aus.name = kopf[0] || '';
    if (aus.r === 4 || aus.r === 5) { aus.art = aus.r === 4 ? 'waehrung' : 'gemme'; return aus; }
    let [b, nr] = findeBasis(kopf.slice(0, 3), aus.k, aus.ilvl);
    if (b < 0 && aus.k) [b, nr] = findeBasis(kopf.slice(0, 3), '', aus.ilvl);
    aus.b = hand.b >= 0 ? hand.b : b;
    const namen = nr >= 0 ? nr + 1 : Math.min(kopf.length, aus.r === 0 || aus.r === 1 ? 1 : 2); // so viele Zeilen gehören zum Namen, danach kann ohne Trennlinie schon ein Mod kommen
    aus.basisName = namen > 1 ? kopf[namen - 1] : '';
    if (aus.r === 3) { aus.art = 'unikat'; return aus; }
    if (aus.b < 0) { aus.art = teile.length > 1 || kopf.length > 2 || aus.k ? 'ohneBasis' : 'unbekannt'; if (!aus.k) return aus; }
    const basis = aus.b >= 0 ? D().basen[aus.b] : null;
    if (!basis) return aus;
    aus.k = basis[2];

    // Mod-Zeilen einsammeln
    const verz = verzeichnis(basis[4], aus.en), imp = String(basis[8][aus.en ? 'ie' : 'id'] || '').split('\n').filter(Boolean).map((z) => vorlage(z).t), bloecke = [], lose = [];
    let block = null;
    teile.forEach((teil, t) => {
      const zeilen = t ? teil : teil.slice(teil.indexOf(kopf[namen - 1]) + 1), hier = [];
      block = null;
      for (const roh of zeilen) {
        const k = roh.match(/^\{\s*(.+?)\s*\}?$/);
        if (/^\{/.test(roh) && k) {
          const t = k[1].split(' — ')[0], nm = t.match(/"([^"]*)"/) || t.match(/[„“”]([^„“”]*)[“”"]/), st = t.match(/\((?:Tier|Level|Stufe):\s*(\d+)\)/i);
          block = { a: /pr[eä]fix/i.test(t) ? 'p' : /suffix/i.test(t) ? 's' : '', name: nm ? nm[1] : '', stufe: st ? +st[1] : 0, c: /crafted|angefertigt/i.test(t), d: /desecrated|entweiht/i.test(t), f: /fractured|brüchig/i.test(t), mehr: +((k[1].match(/(\d+)% (?:increased|erhöht)/i) || [])[1] || 0), zeilen: [] };
          bloecke.push(block);
          continue;
        }
        if (/^\(.*\)$/.test(roh) || ZEICHEN.some((x) => x[0].test(roh))) continue;
        const vd = roh.match(/^(?:Desecrated|Entweihtes)\s+(Prefix|Suffix|Präfix)$/i);
        if (vd) { aus.verdeckt.push(/suffix/i.test(vd[1]) ? 's' : 'p'); continue; }
        const x = { roh, c: false, d: false, f: false, was: '' };
        let z = roh, m;
        while ((m = z.match(ZUSATZ))) {
          const w = (m[1] || '').toLowerCase();
          if (/crafted|angefertigt|hergestellt/.test(w)) x.c = true; else if (/desecrated|entweiht/.test(w)) x.d = true; else if (/fractured|brüchig/.test(w)) x.f = true; else if (/implicit|implizit/.test(w)) x.was = 'implizit'; else if (/enchant|rune|verstärkung/.test(w)) x.was = 'extra';
          z = z.slice(0, m.index);
        }
        const y = vorlage(spielzeile(z));
        Object.assign(x, { text: z, t: y.t, v: y.v.map((q) => q[0]) });
        if (!verz.nach.has(x.t) && (EIGEN.test(roh) || FUELLSEL.test(roh))) continue;
        if (block && !block.a && !x.was) x.was = 'implizit';
        if (!x.was && !block && imp.includes(x.t) && !aus.implizit.some((q) => vorlage(spielzeile(q)).t === x.t)) x.was = 'implizit';
        if (x.was) { aus[x.was].push(z); continue; }
        if (block) block.zeilen.push(x); else hier.push(x);
      }
      if (hier.length) lose.push(hier);
    });
    const zuVorlage = (x) => { if (!verz.nach.has(x.t)) { const a = aehnlich(x.t, verz.nach); if (a) { x.t = a; x.ungenau = true; } } return verz.nach.has(x.t); };
    const nimm = (e, zeilen, x) => {
      // Werte nur für die Zahlen mit Spanne merken, in der Reihenfolge des englischen Texts (so erwartet sie die Regel-Engine)
      const v = [], werte = [];
      e.zeilen.forEach((z, n) => z.v.forEach(([a, b], q) => { const w = zeilen[n] && zeilen[n][q] !== undefined ? zeilen[n][q] : (a + b) / 2; werte.push([w, a, b]); if (a !== b) v.push(w); }));
      const spannen = [...D().mods[e.i][R.TEN].matchAll(/\((-?\d+(?:\.\d+)?)[-–](-?\d+(?:\.\d+)?)\)/g)].map((y) => [y[0], +y[1], +y[2]]), frei = werte.filter(([, a, b]) => a !== b), vv = spannen.map(([sp, lo, hi]) => { const n = frei.findIndex(([, a, b]) => Math.abs(a) === Math.min(Math.abs(lo), Math.abs(hi)) || Math.abs(b) === Math.min(Math.abs(lo), Math.abs(hi))), q = frei.splice(n < 0 ? 0 : n, 1)[0]; return [sp, q ? Math.abs(q[0]) * (lo < 0 ? -1 : 1) : lo]; });
      aus.mods.push(Object.assign({ i: e.i, a: e.a, f: false, d: false, c: false, v: vv, werte }, x));
    };
    const platzR = aus.r === 1 || R.NUR_MAGISCH.has(aus.k) ? 1 : 2, platz = R.hoechst(R.neu(aus.b, aus.ilvl || 100), platzR);
    if (aus.k === 'Jewel') { platz.p++; platz.s++; }

    // Fall 1: mit Angaben zu jedem Mod
    const genannt = bloecke.filter((x) => x.a);
    if (genannt.length) {
      aus.genau = true;
      for (const y of genannt) {
        if (y.zeilen.some((x) => /^(?:desecrated|entweihtes) (?:prefix|suffix|prafix)/.test(x.t))) { aus.verdeckt.push(y.a); continue; }
        y.zeilen.forEach(zuVorlage);
        const n = glatt(y.name), mal = 1 + y.mehr / 100, t = y.zeilen.map((x) => x.t);
        // Der Wortlaut mancher Mods hat sich mit den Patches geändert. Dann zählen Name und Zahlen.
        const zahlen = y.zeilen.flatMap((x) => x.v), gleicheZahlen = (e) => { const l = e.zeilen.flatMap((z) => z.v); return l.length === zahlen.length && l.length > 0 && l.every(([a, b], k) => zahlen[k] >= a - 1e-6 && zahlen[k] <= b * mal + 1e-6); };
        const passt = (e) => e.zeilen.every((z) => { const x = y.zeilen.find((q) => q.t === z.t); return x && x.v.every((v, k) => z.v[k] && v >= z.v[k][0] - 1e-6 && v <= z.v[k][1] * mal + 1 * (mal > 1)); });
        const punkte = (e) => {
          if (e.a !== y.a || !t.length) return -1;
          const da = e.zeilen.filter((z) => t.includes(z.t)).length;
          return da ? 10 * da / Math.max(t.length, e.zeilen.length) + (n && e.name === n ? 6 : 0) + (passt(e) ? 4 : 0) + (e.s.q === 'normal' ? 0.5 : 0) + (y.d && e.s.q === 'entweiht' ? 0.6 : 0) + (y.c && e.s.gar.length ? 0.6 : 0) + (y.stufe && e.s.t === y.stufe ? 0.4 : 0) : n && e.name === n && gleicheZahlen(e) ? 5 : -1;
        };
        let e = null, best = 4;
        for (const x of verz.mods) { const p = punkte(x); if (p > best) { best = p; e = x; } }
        if (!e) { for (const x of y.zeilen) aus.rest.push(x.text); continue; }
        const erkannt = e.zeilen.some((z) => t.includes(z.t));
        nimm(e, e.zeilen.map((z, k) => { const x = erkannt ? y.zeilen.find((q) => q.t === z.t) : y.zeilen[k]; return x ? x.v.map((w) => w / (mal > 1 ? mal : 1)) : null; }), { c: y.c || y.zeilen.some((x) => x.c), d: y.d || y.zeilen.some((x) => x.d), f: y.f || y.zeilen.some((x) => x.f), ausser: erkannt && !passt(e), roh: y.zeilen.map((x) => x.text).join('\n') });
      }
    }
    // Fall 2: nur Werte. Abschnitte ohne eine einzige bekannte Zeile sind Beschreibungen.
    const zeilen = [];
    for (const l of lose) { const ja = l.filter(zuVorlage); if (ja.length) { zeilen.push(...ja); aus.rest.push(...l.filter((x) => !ja.includes(x)).map((x) => x.text)); } else if (!genannt.length && l.some((x) => x.v.length && !/[.!?“”"]$/.test(x.text))) aus.rest.push(...l.map((x) => x.text)); }
    if (zeilen.length && !genannt.length) {
      if (aus.r < 0) aus.r = 2;
      const einzeln = new Set(zeilen.map((x) => x.t)).size < zeilen.length, nr = gueteTag ? D().tags.indexOf(gueteTag) : -1, q = 1 + aus.guete / 100;
      const faktor = nr >= 0 ? (e, v) => (e.tags.includes(nr) ? v.map(([a, b]) => [Math.floor(a * q), Math.floor(b * q)]) : v) : null;
      const fall = (unten, oben, extra) => loese(zeilen, verz, platz, Object.assign({ ilvl: aus.ilvl, unten, oben, faktor, einzeln }, extra));
      let l = fall(1, 1);
      if ((!l || l.offen.length) && (aus.verderbt || aus.geheiligt || (aus.guete && nr < 0 && R.SCHMUCK.has(aus.k)))) { const l2 = fall(aus.verderbt || aus.geheiligt ? 0.78 : 1, aus.verderbt || aus.geheiligt ? 1.22 : 1 + aus.guete / 100); if (l2 && (!l || l2.offen.length < l.offen.length)) { l = l2; aus.gestreckt = true; } }
      if ((!l || l.offen.length) && aus.ilvl) { const l2 = fall(1, 1, { ilvl: 0 }); if (l2 && (!l || l2.offen.length < l.offen.length)) l = l2; }
      if (l) {
        aus.sicher = l.sicher && !l.offen.length;
        const deck = zeilen.map((_, x) => l.mods.filter((m) => m.w.includes(x)));
        for (const m of l.mods) {
          const w = m.w.map((x, n) => zeilen[x].v.map((v, k) => { // zusammengezählte Werte gerecht aufteilen
            const andere = deck[x].filter((y) => y !== m), sp = (y) => y.e.zeilen[y.w.indexOf(x)].v[k] || [0, 0];
            if (!andere.length) return v;
            const lo = [m, ...andere].reduce((s2, y) => s2 + sp(y)[0], 0), hi = [m, ...andere].reduce((s2, y) => s2 + sp(y)[1], 0), an = hi > lo ? Math.max(0, Math.min(1, (v - lo) / (hi - lo))) : 0, [a, b] = m.e.zeilen[n].v[k] || [0, 0];
            return Math.round(a + an * (b - a));
          }));
          nimm(m.e, w, { c: m.w.some((x) => zeilen[x].c), d: m.w.some((x) => zeilen[x].d), f: m.w.some((x) => zeilen[x].f), geteilt: m.w.some((x) => deck[x].length > 1) });
        }
        for (const x of l.offen) aus.rest.push(zeilen[x].text);
      } else { aus.sicher = false; aus.rest.push(...zeilen.map((x) => x.text)); }
    }
    if (aus.r < 0) aus.r = aus.mods.length ? 2 : 0;
    if (hand.r >= 0) aus.r = hand.r;
    aus.mods.sort((x, y) => (x.a === y.a ? 0 : x.a === 'p' ? -1 : 1));
    return aus;
  }

  /** Alle Mod-Zeilen eines Textes, so wie sie dastehen, auch die von Unikaten, Runen und festen Mods: ohne Kopf, Spannen und Zusätze wie „(rune)“.
      Zeilen ohne Zahl fallen weg, sie wären von Beschreibungen nicht zu unterscheiden. */
  const zeilen = (text) => String(text || '').replace(/\r/g, '').replace(/\u00a0/g, ' ').split('\n').map((z) => z.trim())
    .filter((z) => /\d/.test(z) && !/^[{(]/.test(z) && !EIGEN.test(z) && !FUELLSEL.test(z) && !ZEICHEN.some((x) => x[0].test(z)) && !/[.!?“”"]$/.test(z))
    .map((z) => { let v = spielzeile(z), alt; do { alt = v; v = v.replace(ZUSATZ, ''); } while (v !== alt); return v.trim(); }).filter(Boolean);
  /** Fassungen: so viele stehen im Text, und ob schon eine Rune darin steckt. */
  const fassungen = (text) => { const m = String(text || '').match(/^\s*(?:Sockets|Fassungen):\s*(.*)$/mi); return { n: m ? (m[1].match(/[A-Z]/gi) || []).length : 0, voll: /\((?:rune|verstärkung)\)/i.test(text) }; };

  /** Gelesenes als Gegenstand der Regel-Engine. */
  function alsGegenstand(g, themen) {
    const it = R.neu(g.b, g.ilvl || 82, themen);
    it.r = Math.min(2, Math.max(0, g.r));
    it.verderbt = g.verderbt || g.gespiegelt || g.fest; it.heilig = g.geheiligt;
    it.mods = g.mods.map((m) => { const x = { i: m.i, a: m.a, v: m.v }; for (const k of ['c', 'd', 'f']) if (m[k]) x[k] = true; return x; });
    for (const a of g.verdeckt) it.mods.push({ i: -1, a, d: true, offen: true });
    return it;
  }

  W.POE2L = { lies, zeilen, fassungen, alsGegenstand, vorlage, glatt };
})(typeof globalThis !== 'undefined' ? globalThis : self);
