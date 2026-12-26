/* PoE2 Schmiede – Adressen für die offizielle Handelsseite (pathofexile.com/trade2).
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
  /** Suchgruppen für einen Mod. Derselbe Mod kann gewöhnlich, entweiht, brüchig oder hergestellt sein, einer davon reicht. */
  function gruppen(i) {
    const l = A.D.handel.fam[C.mods[i][R.FAM]], z = C.mods[i][R.TEN].split('\n'), aus = [];
    if (!l) return aus;
    l.forEach((e, n) => {
      if (!e) return;
      const zahlen = kleinste(z.slice(n).join(' ')), w = [...e[0]].map((x) => zahlen[x]), min = w.length && w.every((x) => x !== undefined) ? Math.round(100 * w.reduce((s, x) => s + x, 0) / w.length) / 100 : null, filter = [];
      for (let x = 1; x < e.length; x += 2) for (const [bit, v] of VORSATZ) if (e[x + 1] & bit) filter.push(Object.assign({ id: `${v}.stat_${e[x]}`, disabled: false }, min === null ? {} : { value: { min } }));
      aus.push(filter.length === 1 ? { type: 'and', filters: filter } : { type: 'count', value: { min: 1 }, filters: filter });
    });
    return aus;
  }

  /** Die deutsche Handelsseite kennt nur deutsche Namen, die englische nur englische. */
  function adresse(q, englisch) {
    const suche = Object.assign({ status: { option: 'securable' }, stats: [{ type: 'and', filters: [] }] }, q);
    return `https://${englisch ? 'www' : 'de'}.pathofexile.com/trade2/search/poe2/${encodeURIComponent(A.preise.liga)}?q=${encodeURIComponent(JSON.stringify({ query: suche, sort: { price: 'asc' } }))}`;
  }
  const englisch = () => A.einst.sprache === 'en';
  const typ = (o) => ({ type_filters: { filters: o } });

  W.POE2H = {
    ART, gruppen,
    /** Fertiger Gegenstand mit allen Wunsch-Mods; genau = nur diese Basis. w = [{ i }] */
    fertig(b, w, genau) {
      const g = w.flatMap((x) => gruppen(x.i)), art = genau ? '' : ART[C.basen[b][2]], selten = { rarity: { option: 'nonunique' } };
      if (!g.length) return '';
      return adresse(art ? { stats: g, filters: typ(Object.assign({ category: { option: art } }, selten)) } : { stats: g, type: C.basen[b][englisch() ? 0 : 1], filters: typ(selten) }, englisch());
    },
    /** Welche Wünsche kennt die Handelsseite nicht? */
    ohne: (w) => w.filter((x) => !gruppen(x.i).length),
    /** Weiße Basis zum Craften. */
    basis: (b, ilvl) => adresse({ type: C.basen[b][englisch() ? 0 : 1], filters: Object.assign(typ(Object.assign({ rarity: { option: 'normal' } }, ilvl > 1 ? { ilvl: { min: ilvl } } : {})), { misc_filters: { filters: { corrupted: { option: 'false' } } } }) }, englisch()),
    /** Unikat: [nameEn, nameDe, klasse, basisEn, basisDe]. Neue Unikate haben manchmal noch keinen deutschen Namen. */
    unikat(x) { const e = englisch() || x[0] === x[1]; return adresse({ name: x[e ? 0 : 1], type: x[e ? 3 : 4], filters: typ({ rarity: { option: 'unique' } }) }, e); },
    gemme(x) { const e = englisch() || x[0] === x[1]; return adresse({ type: x[e ? 0 : 1] }, e); },
    /** Knopf oder Textlink zur Handelsseite, in einem neuen Tab. Eingebettet öffnet der Rahmen Links selbst außerhalb und erlaubt kein target. */
    link: (u, text, kl) => (u ? `<a class="${kl || 'knopf'}" href="${A.esc(u)}"${W.top === W ? ' target="_blank"' : ''} rel="noopener">${text}${A.ic.extern}</a>` : ''),
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
