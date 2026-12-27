/* PoE2 Forge – Adressen für die offizielle Handelsseite (pathofexile.com/trade2).
   Die App fragt dort nichts ab. Sie baut nur eine Adresse mit fertig ausgefüllten Suchfeldern, die der Spieler selbst öffnet. */
(function (W) {
  'use strict';
  const A = W.APP, { C, R } = A;
  const ART = {
    'Body Armour': 'armour.chest', Helmet: 'armour.helmet', Gloves: 'armour.gloves', Boots: 'armour.boots', TowerShield: 'armour.towershield', Targe: 'armour.targe', CrestShield: 'armour.crestshield',
    Buckler: 'armour.buckler', Focus: 'armour.focus', Quiver: 'armour.quiver', Ring: 'accessory.ring', Amulet: 'accessory.amulet', Belt: 'accessory.belt',
    'One Hand Sword': 'weapon.onesword', 'One Hand Mace': 'weapon.onemace', Spear: 'weapon.spear', Dagger: 'weapon.dagger', Wand: 'weapon.wand', Sceptre: 'weapon.sceptre', 'Two Hand Sword': 'weapon.twosword',
    'Two Hand Mace': 'weapon.twomace', Warstaff: 'weapon.warstaff', Staff: 'weapon.staff', Bow: 'weapon.bow', Crossbow: 'weapon.crossbow', Talisman: 'weapon.talisman', TrapTool: 'weapon.trap',
    Jewel: 'jewel', LifeFlask: 'flask.life', ManaFlask: 'flask.mana', UtilityFlask: 'flask.charm', Map: 'map.waystone', TowerAugmentation: 'map.tablet', Relic: 'sanctum.relic',
  };
  const VORSATZ = [[1, 'explicit'], [2, 'desecrated'], [4, 'fractured'], [8, 'crafted'], [16, 'sanctum']];

  /** Kleinster Wert je Zahl einer Textzeile: „Fügt (1-2) bis (3-5) …“ → [1, 3] */
  const kleinste = (z) => [...z.matchAll(/\((\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)\)|(\d+(?:\.\d+)?)/g)].map((m) => Math.min(...[m[1], m[2], m[3]].filter((x) => x !== undefined).map(Number)));
  /** Suchgruppen für einen Mod. Derselbe Mod kann gewöhnlich, entweiht, brüchig oder hergestellt sein, einer davon reicht.
      werte = eigene Mindestwerte je Zahl des Texts statt der kleinsten Werte der Stufe */
  function gruppen(i, werte) {
    const l = A.D.handel.fam[C.mods[i][R.FAM]], z = C.mods[i][R.TEN].split('\n'), aus = [];
    let vorher = 0;
    if (!l) return aus;
    l.forEach((e, n) => {
      const ab = vorher;
      vorher += kleinste(z[n] || '').length;
      if (!e) return;
      const zahlen = werte ? werte.slice(ab) : kleinste(z.slice(n).join(' ')), w = [...e[0]].map((x) => zahlen[x]), min = w.length && w.every((x) => x !== undefined) ? Math.round(100 * w.reduce((s, x) => s + x, 0) / w.length) / 100 : null, filter = [];
      for (let x = 1; x < e.length; x += 2) for (const [bit, v] of VORSATZ) if (e[x + 1] & bit) filter.push(Object.assign({ id: `${v}.stat_${e[x]}`, disabled: false }, min === null ? {} : { value: { min } }));
      aus.push(filter.length === 1 ? { type: 'and', filters: filter } : { type: 'count', value: { min: 1 }, filters: filter });
    });
    return aus;
  }

  /** 85 % der echten Werte eines Mods, in der Reihenfolge der Zahlen im englischen Text. */
  function mindestens(m) {
    const rest = m.v.slice();
    return [...C.mods[m.i][R.TEN].matchAll(/\((-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)\)|(\d+(?:\.\d+)?)/g)].map((x) => {
      if (x[3] !== undefined) return +x[3];
      const n = rest.findIndex(([s]) => s === x[0]), w = Math.abs(n < 0 ? Math.min(Math.abs(x[1]), Math.abs(x[2])) : rest.splice(n, 1)[0][1]);
      return w >= 20 ? Math.floor(0.85 * w) : Math.floor(85 * w) / 100;
    });
  }

  function adresse(q) {
    const suche = Object.assign({ status: { option: 'securable' }, stats: [{ type: 'and', filters: [] }] }, q);
    return `https://www.pathofexile.com/trade2/search/poe2/${encodeURIComponent(A.preise.liga)}?q=${encodeURIComponent(JSON.stringify({ query: suche, sort: { price: 'asc' } }))}`;
  }
  const typ = (o) => ({ type_filters: { filters: o } });

  W.POE2H = {
    ART, gruppen,
    /** Fertiger Gegenstand mit allen Wunsch-Mods; genau = nur diese Basis. w = [{ i }] */
    fertig(b, w, genau) {
      const g = w.flatMap((x) => gruppen(x.i)), art = genau ? '' : ART[C.basen[b][2]], selten = { rarity: { option: 'nonunique' } };
      if (!g.length) return '';
      return adresse(art ? { stats: g, filters: typ(Object.assign({ category: { option: art } }, selten)) } : { stats: g, type: C.basen[b][0], filters: typ(selten) });
    },
    /** Ähnliche Gegenstände zum Preisvergleich: gleiche Art, dieselben Mods, mindestens 85 % der Werte. mods = vom Leser */
    aehnlich(b, mods) {
      const s = mods.flatMap((m) => gruppen(m.i, mindestens(m))), art = ART[C.basen[b][2]];
      if (!s.length) return '';
      return adresse(art ? { stats: s, filters: typ({ category: { option: art }, rarity: { option: 'nonunique' } }) } : { stats: s, type: C.basen[b][0], filters: typ({ rarity: { option: 'nonunique' } }) });
    },
    /** Halbfertig: magischer (r = 1) oder seltener Gegenstand dieser Basis mit den Wünschen w, höchstens max Erhabene Sphären teuer.
        frei: Auf dieser Seite ('p' oder 's') muss noch ein Platz offen sein. */
    halb(b, w, r, ilvl, max, frei) {
      if (w.some((x) => !gruppen(x.i).length)) return '';
      const s = w.flatMap((x) => gruppen(x.i));
      if (frei) s.push({ type: 'and', filters: [{ id: `pseudo.pseudo_number_of_empty_${frei === 'p' ? 'prefix' : 'suffix'}_mods`, disabled: false, value: { min: 1 } }] });
      return adresse({ stats: s, type: C.basen[b][0], filters: Object.assign(typ({ rarity: { option: r === 1 ? 'magic' : 'rare' }, ilvl: { min: ilvl } }), { misc_filters: { filters: { corrupted: { option: 'false' } } }, trade_filters: { filters: { price: { max } } } }) });
    },
    /** Welche Wünsche kennt die Handelsseite nicht? */
    ohne: (w) => w.filter((x) => !gruppen(x.i).length),
    /** Weiße Basis zum Craften. */
    basis: (b, ilvl) => adresse({ type: C.basen[b][0], filters: Object.assign(typ(Object.assign({ rarity: { option: 'normal' } }, ilvl > 1 ? { ilvl: { min: ilvl } } : {})), { misc_filters: { filters: { corrupted: { option: 'false' } } } }) }),
    /** Unikat: [nameEn, nameDe, klasse, basisEn, …] */
    unikat: (x) => adresse({ name: x[0], type: x[3], filters: typ({ rarity: { option: 'unique' } }) }),
    gemme: (x) => adresse({ type: x[0] }),
    /** Knopf oder Textlink zur Handelsseite, in einem neuen Tab. Eingebettet öffnet der Rahmen Links selbst außerhalb und erlaubt kein target. */
    link: (u, text, kl) => (u ? `<a class="${kl || 'knopf'}" href="${A.esc(u)}"${W.top === W ? ' target="_blank"' : ''} rel="noopener">${text}${A.ic.extern}</a>` : ''),
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
