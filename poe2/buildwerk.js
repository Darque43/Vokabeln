/* PoE2 Forge – Buildwerk: Rangliste der Builds, was sich daran geändert hat, und der Passivbaum zu jedem Build.
   Ohne Oberfläche, damit es sich testen lässt; gezeigt wird alles in builds.js. Die Angaben stehen in daten/builds.js.

   Die Rangliste ist keine eigene Meinung: Sie entsteht aus den Noten bekannter Ranglisten (S = 5 … D = 1). Jede Note für genau diesen
   Build ist eine Stimme, alle Noten für seine ganze Aszendenz zusammen sind auch eine. Dazu kommt ein kleiner Zuschlag dafür, wie viele
   ihn spielen. */
(function (W) {
  'use strict';
  const V = W.POE2V, WERT = { S: 5, A: 4, B: 3, C: 2, D: 1 }, GRENZE = [['S', 4.55], ['A', 3.9], ['B', 3.1], ['C', 0]], TAGE = 14, PUFFER = 0.05;
  const tag = (d) => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5), stufe = (p) => GRENZE.find((x) => p >= x[1])[0];

  /* ---------------------------------------------------------------- Rangliste */
  /** Wie viel Prozent spielen diese Aszendenz? { jetzt, d, davor, dDavor }; davor = der älteste Wert derselben Quelle aus den zwei Wochen
      davor, sonst null. Verschiedene Quellen zählen verschieden, der Unterschied zwischen ihnen sagt nichts. */
  function anteil(B, asz) {
    const l = B.anteile.filter((x) => asz in x.asz).sort((a, b) => (a.d < b.d ? -1 : 1)), n = l[l.length - 1];
    if (!n) return null;
    const v = l.find((x) => x !== n && x.q === n.q && tag(n.d) - tag(x.d) <= TAGE);
    return { jetzt: n.asz[asz], d: n.d, q: n.q, davor: v ? v.asz[asz] : null, dDavor: v ? v.d : '' };
  }
  const frisch = (B, d) => tag(B.stand) - tag(d) <= TAGE;
  /** Alle Noten eines Builds: { q: Quelle, s: Stufe, d: geändert am, davor, asz: gilt für die ganze Aszendenz } */
  const noten = (B, b) => [...Object.entries(b.stimmen).map(([q, v]) => ({ q, s: v[0], d: v[1] || '', davor: v[2] || '', asz: false })), ...Object.entries(B.asz[b.asz] || {}).map(([q, v]) => ({ q, s: v[0], d: v[1] || '', davor: v[2] || '', asz: true }))];
  /** Wie viel Prozent aller Charaktere spielen den Build? Weiß man es nicht, ist es das, was von seiner Aszendenz übrig bleibt. */
  function beliebt(B, b, frueher) {
    if (b.spielt) return b.spielt[0];
    const a = anteil(B, b.asz), rest = B.liste.reduce((s, x) => s + (x.asz === b.asz && x.spielt ? x.spielt[0] : 0), 0);
    return a ? Math.max(0, (frueher && a.davor !== null ? a.davor : a.jetzt) - rest) : 0;
  }
  /** Punkte eines Builds. frueher = so, wie es vor den Änderungen der letzten zwei Wochen aussah. */
  function punkte(B, b, frueher) {
    const l = noten(B, b), w = (n) => WERT[frueher && n.davor && frisch(B, n.d) ? n.davor : n.s], mittel = (x) => x.reduce((s, n) => s + w(n), 0) / x.length;
    const eigene = l.filter((n) => !n.asz), asz = l.filter((n) => n.asz);
    let s = 3.5, g = 1; // eine neutrale Stimme vorweg, damit nicht eine einzelne Liste allein entscheidet
    if (eigene.length) { s += mittel(eigene) * eigene.length; g += eigene.length; }
    if (asz.length) { s += mittel(asz); g++; }
    return s / g + 0.12 * Math.sqrt(beliebt(B, b, frueher));
  }
  /** Die Stufe steht bei jedem Build in den Daten: [jetzt, geändert am, davor]. Sie wechselt erst, wenn die Punkte deutlich über oder unter
      der Grenze liegen. Sonst würde ein Build am Rand wegen Kleinigkeiten ständig hin und her springen. */
  function stufen(B, heute) {
    for (const b of B.liste) {
      const p = punkte(B, b), alt = b.stufe, hoch = stufe(p - PUFFER), runter = stufe(p + PUFFER);
      if (!alt) { b.stufe = [stufe(p)]; continue; }
      const neu = WERT[hoch] > WERT[alt[0]] ? hoch : WERT[runter] < WERT[alt[0]] ? runter : alt[0];
      if (neu !== alt[0]) b.stufe = weiter(alt, neu, heute);
    }
    return B;
  }
  /** Eine Angabe [jetzt, geändert am, davor] fortschreiben. Wer am selben Tag zurückwechselt, hat sich nicht geändert. */
  const weiter = (alt, neu, heute) => (!alt ? [neu] : alt[0] === neu ? alt : alt[1] === heute && alt[2] ? (alt[2] === neu ? [neu] : [neu, heute, alt[2]]) : [neu, heute, alt[0]]);
  /** Die ganze Liste, beste zuerst: { b, p, stufe, davor, trend: neu | hoch | runter | '' } */
  function rang(B) {
    return B.liste.map((b) => {
      const p = punkte(B, b), q = punkte(B, b, true), f = b.stufe || [stufe(p)], s = f[0], v = f[2] && frisch(B, f[1]) ? f[2] : s, sprung = WERT[s] - WERT[v];
      return { b, p, stufe: s, davor: v, trend: b.neu && frisch(B, b.neu) ? 'neu' : sprung > 0 || (!sprung && p - q >= 0.1) ? 'hoch' : sprung < 0 || p - q <= -0.1 ? 'runter' : '' };
    }).sort((x, y) => WERT[y.stufe] - WERT[x.stufe] || y.p - x.p);
  }
  /** Warum hat sich etwas bewegt? Noten, die sich geändert haben, größere Sprünge beim Anteil, Notizen. Neueste zuerst, am selben Tag die Noten. */
  function gruende(B, b) {
    const l = noten(B, b).filter((n) => n.davor && frisch(B, n.d)).map((n) => ({ d: n.d, art: 'note', q: n.q, von: n.davor, auf: n.s, asz: n.asz, gut: WERT[n.s] > WERT[n.davor] }));
    const a = anteil(B, b.asz);
    if (a && a.davor !== null && Math.abs(a.jetzt - a.davor) >= Math.max(1, 0.2 * a.davor)) l.push({ d: a.d, art: 'anteil', von: a.davor, auf: a.jetzt, seit: a.dDavor, gut: a.jetzt > a.davor });
    for (const [d, z, x] of b.notizen || []) if (frisch(B, d)) l.push({ d, art: 'notiz', x, gut: z === '+', schlecht: z === '-' });
    const vorn = { note: 0, notiz: 1, anteil: 2 };
    return l.sort((x, y) => (x.d < y.d ? 1 : x.d > y.d ? -1 : vorn[x.art] - vorn[y.art]));
  }

  /* ---------------------------------------------------------------- Ausrüstung
     Jedes Teil ist ein Wunschsatz, gelesen von wunsch.js. Es gibt ihn in drei Ausbaustufen: 0 Basic, 1 Strong, 2 Top. */
  const SCHUTZART = [['armour', 'S'], ['evasion', 'G'], ['es', 'I']];
  /** Welche Rüstungsart passt zum Build? S, G, I oder zwei davon. */
  const ruestung = (b) => SCHUTZART.filter((x) => b.profil.includes(x[0])).slice(0, 2).map((x) => x[1]).join('');
  /** Kennung eines Teils in daten/kosten.js. Ändert sich der Wunsch, passt sie nicht mehr, und die Kosten werden neu gerechnet. */
  const teilSchl = (b, n) => `${b.teile[n][1]}|${ruestung(b)}`;
  /** Von manchen Teilen trägt man zwei. */
  const teilMal = (name) => (/^(?:Rings$|Both )/.test(name) ? 2 : 1);
  /** Bei Basic werden nur die zwei wichtigsten Mods gecraftet, die beiden ersten im Wunschsatz. Mit dem dritten kostet ein Teil schnell das Zehnfache. */
  const kern = (w, stufe) => (stufe ? w : w.slice(0, 2));
  /** Die Wünsche eines Teils in einer Ausbaustufe, w = [{ f: Mod-Art, i: schlechteste erlaubte Stufe }] wie von wunsch.js gelesen (das ist Strong).
      Basic verlangt deutlich weniger, Top eine Stufe mehr. Hat ein Mod nur wenige Stufen (+Skill-Level), kostet jede davon das Vielfache
      der nächsten. Dort bleibt es auch bei Top, wie es ist. */
  function ausbau(w, stufe, ilvl) {
    if (stufe === 1) return w;
    return w.map((x) => {
      const l = x.f.stufen.filter((s) => s.q === x.f.quelle), n = l.length, i = l.findIndex((s) => s.i === x.i), d = stufe ? (n > 4 ? -1 : 0) : n > 6 ? 3 : n > 2 ? 2 : 1;
      if (i < 0) return x;
      const s = l[Math.max(0, Math.min(n - 1, i + d))];
      return s.l <= (ilvl || 82) ? { f: x.f, i: s.i } : x;
    });
  }
  /** Was kostet ein Teil im Schnitt, wenn man es craftet? K = daten/kosten.js, null = noch nicht gerechnet oder nicht zu schaffen */
  function teilKosten(K, b, n, stufe) { const k = K && K.teile[teilSchl(b, n)]; return k ? k[stufe] : null; }
  /** Was kostet die ganze Ausrüstung? da(name) = so viele von dem Teil hat man schon. null, wenn ein Teil nicht gerechnet ist. */
  function kosten(K, b, stufe, da) {
    let summe = 0;
    for (let n = 0; n < b.teile.length; n++) {
      const name = b.teile[n][0], mal = teilMal(name) - (da ? da(name) : 0), k = mal > 0 ? teilKosten(K, b, n, stufe) : 0;
      if (k === null) return null;
      summe += k * Math.max(0, mal);
    }
    return summe;
  }

  /* ---------------------------------------------------------------- Was ist eine Zeile auf dem Passivbaum diesem Build wert?
     Jeder Build hat ein Profil aus Stichwörtern (attack, bow, poison, evasion …). Verlangt eine Zeile etwas, das der Build nicht hat, ist sie
     ihm nichts wert. Sonst zählt ihre Zahl, gewichtet nach Art: 1 Punkt entspricht ungefähr 10 % mehr Schaden. */
  const BRAUCHT = [
    [/\bcrossbow|\bbolts?\b|\breload/, 'crossbow'], [/\bbows?\b|\barrows?\b|\bquiver/, 'bow'], [/\bswords?\b/, 'sword'], [/\baxes?\b/, 'axe'], [/\bmaces?\b/, 'mace'], [/\bflails?\b/, 'flail'], [/\bspears?\b/, 'spear'], [/\bdaggers?\b/, 'dagger'], [/\bclaws?\b/, 'claw'],
    [/\bquarterstaff|\bquarterstaves/, 'quarterstaff'], [/\bstaff\b|\bstaves\b/, 'staff'], [/\bwands?\b/, 'wand'], [/\bsceptres?\b/, 'sceptre'], [/\btalismans?\b/, 'talisman'], [/\bshields?\b/, 'shield'], [/\bfocus\b/, 'focus'], [/\bbucklers?\b/, 'buckler'], [/two.handed/, 'twohand'], [/one.handed/, 'onehand'], [/dual wield/, 'dual'], [/unarmed/, 'unarmed'],
    [/\bfire\b|ignit|flammab|burning/, 'fire'], [/\bcold\b|fr(?:ee|o)z|freez|chill/, 'cold'], [/\blightning\b|shock|electrocut/, 'lightning'], [/\bchaos\b/, 'chaos'], [/\bphysical\b/, 'physical'], [/\belemental\b|exposure/, 'elemental'], [/poison/, 'poison'], [/bleed|blood loss/, 'bleed'], [/impale/, 'impale'], [/decay/, 'decay'], [/wither/, 'chaos'],
    [/\bspells?\b|\bcast\b/, 'spell'], [/\battacks?\b/, 'attack'], [/\bmelee\b/, 'melee'], [/projectile|\bpierce\b|\bchain\b|\bfork\b/, 'projectile'], [/minion|\bskelet|\bzombie|\bundead/, 'minion'], [/companion|\bbeasts?\b/, 'companion'], [/totem/, 'totem'], [/ballista/, 'ballista'], [/grenade/, 'grenade'], [/warcr|\bcry\b/, 'warcry'], [/\bslams?\b|aftershock|fissure/, 'slam'], [/\bstrikes?\b/, 'strike'], [/channel/, 'channel'], [/herald of plague/, 'poison'], [/herald of blood/, 'bleed'], [/herald of ice/, 'cold'], [/herald of ash/, 'fire'], [/herald of thunder/, 'lightning'], [/\bheralds?\b/, 'herald'], [/\bcurse|\bhex/, 'curse'], [/\bmark(?:s|ed)?\b/, 'mark'], [/\bbanners?\b/, 'banner'], [/offering/, 'offering'],
    [/shapeshift/, 'shapeshift'], [/\bplants?\b|overgrown/, 'plant'], [/trigger|meta skill|invocation|\benergy\b/, 'trigger'], [/remnant/, 'remnant'], [/command/, 'command'], [/\btraps?\b/, 'trap'], [/hazard/, 'hazard'], [/ambush|stealth|darkness|shadowcloak/, 'ambush'], [/\bshades?\b/, 'shade'], [/infusion/, 'infusion'], [/archon/, 'archon'], [/detonat/, 'detonator'],
    [/\brage\b/, 'rage'], [/frenzy/, 'frenzy'], [/power charge/, 'power'], [/endurance/, 'endurance'], [/\bcombo\b/, 'combo'], [/parr(?:y|ied)/, 'parry'], [/\bblock/, 'block'], [/thorns/, 'thorns'], [/leech/, 'leech'], [/\bdaze/, 'daze'], [/\bpin(?:ned)?\b/, 'pin'], [/stun buildup|heavy stun|\bimmobilis/, 'stun'], [/blind/, 'blind'], [/glory|valour/, 'glory'], [/jagged ground/, 'slam'], [/ready stance|buried blade/, 'stance'], [/critical/, 'crit'], [/break|broken armour/, 'armourbreak'], [/ancestral/, 'slam'], [/empower/, 'warcry'], [/life cost|costs? converted to life|blood magic/, 'bloodmagic'], [/puppet master|\ballies\b/, 'minion'], [/apocalypse|surging|stampede|sprint|knockback|surrounded|killstreak|corpse|\bjade\b|concoction|\bnova\b|\becho|support gems|\bbone\b|while (?:ignited|shocked|chilled|bleeding|poisoned|cursed|hindered)/, 'besonders'], [/presence area/, 'minion'],
  ];
  /** Zeilen, die schützen statt Schaden zu machen: Muster, gebrauchtes Stichwort (leer = nützt jedem), Wert je Prozentpunkt oder Zahl. */
  const SCHUTZ = [
    [/increased armour, evasion and energy shield|increased defences/, '', 0.06], [/increased armour and evasion/, 'armour|evasion', 0.06], [/increased armour and energy shield/, 'armour|es', 0.06], [/increased evasion and energy shield/, 'evasion|es', 0.07],
    [/start of energy shield recharge|energy shield recharge rate/, 'es', 0.045], [/energy shield to your (?:stun|ailment|freeze)/, 'es', 0.08], [/increased (?:maximum )?energy shield/, 'es', 0.07], [/to maximum energy shield/, 'es', 0.03], [/deflection rating/, 'evasion', 0.12], [/increased evasion/, 'evasion', 0.06], [/armour also applies/, 'armour', 0.07], [/increased armour/, 'armour', 0.06], [/increased block chance/, 'block', 0.1],
    [/increased maximum life/, '', 0.6], [/to maximum life/, '', 0.03], [/regenerate .*life|life regeneration/, '', 0.05], [/taken recouped as life/, '', 0.12], [/maximum .*resistance/, '', 1.5], [/to all elemental resistances/, '', 0.3], [/to (?:fire|cold|lightning|chaos) resistance/, '', 0.12], [/stun threshold/, '', 0.02], [/ailment threshold|freeze threshold/, '', 0.03], [/reduced (?:magnitude|effect|duration) of .*on you|on you expire|slowing potency/, '', 0.04], [/reduced critical damage bonus/, '', 0.05],
    [/damage is taken from mana before life/, 'mana', 0.15], [/movement speed penalty/, '', 0.1], [/movement speed/, '', 0.5], [/mana regeneration|to maximum mana|increased maximum mana|mana recovery|mana leeched|mana on kill|mana cost efficiency|cost efficiency/, '', 0.045], [/life leeched|damage as life/, 'leech', 0.05], [/recover .* life/, '', 0.4], [/life (?:recovery from flasks|flask)|flask charges|charm charges|flask effect/, '', 0.025], [/spirit|reservation efficiency/, '', 0.2], [/to (?:strength|dexterity|intelligence)|to all attributes/, '', 0.03],
  ];
  /** Was dem Build hilft, mehr Schaden zu machen: Muster und Wert je Prozentpunkt. Die erste passende Zeile gilt. */
  const ANGRIFF = [[/(?:attack|cast|skill) speed|attack and cast speed/, 0.33], [/penetrates?/, 0.25], [/critical (?:damage|spell damage) bonus/, 0.08], [/critical/, 0.07], [/cooldown recovery/, 0.12], [/area of effect/, 0.07], [/magnitude|effect of|damage .*faster|chance to (?:inflict|poison|shock|ignite|bleed)/, 0.08], [/additional/, 0.06], [/damage as extra/, 0.35], [/more damage/, 0.15], [/damage/, 0.1], [/buildup/, 0.05], [/duration/, 0.03], [/speed/, 0.06]];
  /* Zeilen über andere: Sie nützen nur, wer die auch hat, und zählen dann für sich. */
  const ANDERE = [[/minions?\b|\bundead\b|\bskelet/, 'minion'], [/companion/, 'companion'], [/\btotems?\b/, 'totem'], [/\bofferings?\b/, 'offering'], [/\bshades?\b/, 'shade'], [/\ballies\b/, 'minion']], SCHADENSART = new Set([...'fire cold lightning chaos physical elemental'.split(' ')]);
  const HAKEN = /^-\d|\bslower\b|reflected (?:back )?to you|\b(?:less|cannot|can't|lose|instead of|no longer|sacrifice|reserve[sd]?|take \d|taken by you|also hits? you|increased (?:damage taken|mana cost|life cost|cost)|reduced (?!movement speed penalty|slowing|magnitude|effect|critical damage bonus|flask|charm|duration of|attribute|ignite|shock|chill|curse|presence|bleeding|poison))/;
  /** Gilt eine Zeile nur manchmal, ist sie weniger wert. */
  const nurManchmal = (z) => (/low life|no life flask/.test(z) ? 0.25 : /\b(?:if|while|when|recently|during|against|for each|per)\b/.test(z) ? 0.6 : 1);
  const merk = new Map();
  /** Wert eines Knotentextes (alle Zeilen) für ein Profil. Unter 0 = hat einen Haken und kommt nicht von selbst in den Baum. */
  function wert(zeilen, profil) {
    const schl = profil.key + '|' + zeilen, da = merk.get(schl);
    if (da !== undefined) return da;
    let w = 0;
    const selbst = profil.has('attack') || profil.has('spell'); // sonst machen Kreaturen oder Begleiter den Schaden, der eigene ist egal
    // Energieschild ist weder Schild noch Energie. Bei Zeilen, die schützen, ist die Schadensart egal
    const fehlt = (z, schutz) => { const t = z.replace(/energy shield/g, 'eschild'); return BRAUCHT.some(([m, n]) => !(schutz && SCHADENSART.has(n)) && m.test(t) && !profil.has(n)); };
    for (const roh of zeilen.split('\n')) {
      const z = roh.toLowerCase();
      if (!z) continue;
      if (HAKEN.test(z)) { w = -1; break; }
      const teil = nurManchmal(z), zahl = Math.max(0, ...(z.match(/\d+(?:\.\d+)?/g) || [0]).map(Number)), s = !/\bbreak/.test(z) && SCHUTZ.find((x) => x[0].test(z)), wer = ANDERE.find((x) => x[0].test(z));
      if (wer && s) { if (profil.has(wer[1])) w += Math.min(3, zahl * 0.05); continue; }
      if (s) { if ((!s[1] || s[1].split('|').some((t) => profil.has(t))) && !fehlt(z.replace(s[0], ''), true)) w += teil * Math.min(4, zahl * s[2]); continue; }
      if (fehlt(z) || (!wer && !selbst)) continue;
      const a = ANGRIFF.find((x) => x[0].test(z));
      w += teil * (a ? Math.min(4, zahl * a[1]) : 0.4);
    }
    merk.set(schl, w);
    return w;
  }
  const ELEMENTE = ['fire', 'cold', 'lightning'], NAHKAMPF = ['sword', 'axe', 'mace', 'flail', 'dagger', 'claw', 'quarterstaff', 'talisman'];
  function profilVon(b) {
    const p = new Set(b.profil);
    if (ELEMENTE.some((e) => p.has(e))) p.add('elemental');
    if (p.has('spell') === false && NAHKAMPF.some((e) => p.has(e))) p.add('attack');
    p.key = b.id + ':' + b.profil.join();
    return p;
  }

  /* ---------------------------------------------------------------- Der Passivbaum zum Build */
  const HOECHST = 118, ZIEL = 112, FASSUNGSWERT = 3.2;
  const fertig = new Map();
  /** Schlüsselknoten der Anleitungen auf dem kürzesten Weg verbinden, die übrigen Punkte mit dem füllen, was zum Build passt.
      { lage, p, s: genommene Knoten, zp, zs: Schlüsselknoten, folge: [{ ziel, weg }] in der Reihenfolge des Nehmens, dazu: [Knoten, die die App ergänzt hat], fehlt: [Namen], raus: [Knoten, die nicht mehr passen] } */
  function baum(b) {
    const schl = JSON.stringify([b.id, b.asz, b.passive, b.asz_folge, b.profil]);
    if (fertig.has(schl)) return fertig.get(schl);
    const lage = V.lageVon(b.asz), k = V.karte('p'), z = V.zugang(k, lage), prof = profilVon(b), fehlt = [], raus = [];
    const finde = (karte, namen) => { const l = []; for (const n of namen) { const t = V.nachName(karte, n, lage)[0]; if (t === undefined) fehlt.push(n); else if (!l.includes(t)) l.push(t); } return l; };
    const w = new Float32Array(k.N);
    for (let n = 0; n < k.N; n++) if (!z.zu[n] && k.art[n] !== V.START) w[n] = k.art[n] === V.ATTRIBUT ? 0.15 : k.art[n] === V.FASSUNG ? FASSUNGSWERT : k.art[n] === V.SCHLUESSEL ? 0 : wert(V.text(k, n, lage)[1], prof);
    const gut = (n) => w[n] > 0.5, zp = finde(k, b.passive);
    let g = V.verbinde(k, z, zp, gut), p = V.punkte(k, g);
    while (p > HOECHST && zp.length > 3) { // zu viele Ziele: die letzten der Liste sind am wenigsten wichtig
      const weg = Math.max(1, Math.floor((p - HOECHST) / 5));
      raus.push(...zp.splice(-weg)); g = V.verbinde(k, z, zp, gut); p = V.punkte(k, g);
    }
    const dazu = [];
    const fuelle = () => {
      while (p < ZIEL) {
        const { weit, von } = V.suche(k, z, g, -1, gut);
        let best = -1, guete = 0.45;
        for (let n = 0; n < k.N; n++) {
          if (g.has(n) || w[n] <= 0 || weit[n] > 800 || (k.art[n] !== V.BEKANNT && k.art[n] !== V.FASSUNG)) continue;
          const kosten = Math.ceil(weit[n] / 100);
          if (p + kosten > ZIEL + 2) continue;
          let s = 0;
          for (let m = n; m >= 0 && weit[m] > 0; m = von[m]) s += Math.max(0, w[m]);
          if (s / kosten > guete) { guete = s / kosten; best = n; }
        }
        if (best < 0) return;
        for (let m = best; m >= 0 && weit[m] > 0; m = von[m]) g.add(m);
        p = V.punkte(k, g); dazu.push(best);
      }
    };
    let folge;
    for (let runde = 0; ; runde++) {
      if (runde < 4) fuelle();
      folge = V.folge(k, z, g, [...zp, ...dazu], 50); // was in den Anleitungen vorn steht, kommt eher dran
      const gebraucht = new Set(folge.flatMap((x) => x.weg));
      if (gebraucht.size === g.size) break;
      g = gebraucht; p = V.punkte(k, g); // ein später dazugekommener Weg kann einen älteren überflüssig machen: diese Punkte sind wieder frei
    }
    const a = V.aszendenz(lage.asz), ka = V.karte(a.karte), zs = finde(ka, b.asz_folge), za = V.zugang(ka, lage), s = V.verbinde(ka, za, zs);
    const e = { lage, p: g, s, zp, zs, folge, folgeAsz: reihe(ka, za, s, zs), dazu, fehlt, raus, punkte: p, punkteAsz: V.punkte(ka, s) };
    fertig.set(schl, e);
    return e;
  }
  /** Die Aszendenz in der Reihenfolge der Anleitungen: je Ziel, was dafür noch zu nehmen ist. */
  function reihe(k, z, genommen, ziele) {
    const g = new Set(), eng = { start: z.start, zu: new Uint8Array(k.N).fill(1) }, aus = [];
    for (const n of genommen) eng.zu[n] = 0;
    for (const n of ziele) { const l = V.weg(k, eng, g, n); if (!l) continue; for (const m of l) g.add(m); aus.push({ ziel: n, weg: l }); }
    return aus;
  }
  /** Der Baum in der Form, die POE2I.zu({ schau }) auf der Karte zeigt: mit Regler für die Stufe, X führt zurück zum Build. */
  function schau(b, blatt) {
    const e = baum(b), p = V.karte('p'), s = V.karte(V.aszendenz(e.lage.asz).karte), k = (karte, l) => [...l].map((n) => karte.id[n]);
    return { titel: b.name, k: e.lage.klasse, a: e.lage.asz, blatt: blatt || 'p', p: { [e.lage.klasse]: k(p, e.p) }, s: { [e.lage.asz]: k(s, e.s) }, t: [], g: [], zp: k(p, e.zp), zs: k(s, e.zs),
      reihe: k(p, e.folge.flatMap((x) => x.weg)), ziele: k(p, e.folge.map((x) => x.ziel)), stufe: 100, zurueck: 'build' };
  }

  W.POE2Q = { ruestung, teilSchl, teilMal, ausbau, kern, teilKosten, kosten, WERT, TAGE, anteil, beliebt, noten, punkte, stufe, stufen, weiter, rang, gruende, frisch, wert, profilVon, baum, schau };
})(typeof globalThis !== 'undefined' ? globalThis : self);
