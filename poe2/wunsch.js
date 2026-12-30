/* PoE2 Forge – Wunsch lesen: macht aus „Ring mit 100 Leben und Feuerwiderstand“ Gegenstandsart, Basis, Itemlevel und Wunsch-Mods.
   Deutsch, Englisch und die üblichen Kurzformen, auch diktiert oder mit kleinen Tippfehlern. Ohne Oberfläche, damit es sich einzeln prüfen lässt. */
(function (W) {
  'use strict';
  const C = W.POE2D.craft, R = W.POE2R, T = W.POE2T;

  /* ---------------------------------------------------------------- Text vorbereiten */
  const flach = (t) => String(t || '').toLowerCase().replace(/ß/g, 'ss').replace(/st(?:ä|ae|a\u0308)rke/g, 'strength').normalize('NFD').replace(/[\u0300-\u036f'’‘`´]/g, '');
  const EL = 'feuer|fire|kalte|cold|blitz|lightning|chaos', KOPF = 'widerst\\w*|resi\\w*|res\\b|schaden|damage|dmg', UND = ',|und|and|&|\\+|/|oder|sowie';
  const KETTE = new RegExp(`\\b(${EL})(\\s*(?:${UND}|\\s)\\s*)(?=(?:${EL}) ?(${KOPF}))`, 'g');
  const WERTE = { zwei: 2, two: 2, beide: 2, beiden: 2, drei: 3, three: 3, vier: 4, four: 4, funf: 5, five: 5, sechs: 6, six: 6, hundert: 100 };
  function bereite(roh) {
    let t = String(roh || '').replace(/\bES\b/g, ' energieschild ').replace(/\bAS\b/g, ' angriffstempo ').replace(/\bCS\b/g, ' zaubertempo ');
    t = flach(t).replace(/(kaelte|ruestung|guertel|koerper|koecher|flaesch|fuenf|hoech|moegl|laeuf|geschicklich)/g, (x) => x.replace('ae', 'a').replace('ue', 'u').replace('oe', 'o'))
      .replace(/wiederst/g, 'widerst').replace(/([a-z])-(?=[\sa-z])/g, '$1 ').replace(/(\d),(?=\d)/g, '$1.').replace(/\bplus\b/g, '+').replace(/[„“”"!?]/g, ' ')
      .replace(/\b(zwei|two|beiden?|drei|three|vier|four|funf|five|sechs|six|hundert)\b/g, (x) => WERTE[x])
      .replace(/energie ?schilde?s?|energy ?shields?/g, 'energieschild').replace(/\beis(?= ?(?:widerst|resi|res\b|schaden))/g, 'kalte').replace(/\blight(?= ?(?:resi|res\b|dmg|damage))/g, 'lightning').replace(/\s+/g, ' ');
    t = t.replace(/\b((?:feuer|kalte|blitz|chaos)?resi|res|mf|lebens?|life|mana|krit|crit|energieschild|spirit|geist|tempo|speed)(ring|amulett|gurtel|helm|stiefel|handschuhe|bogen|stab|schwert|schild)\b/g, '$1 $2'); // „Resiring“
    for (let n = 0; n < 4; n++) t = t.replace(KETTE, '$1$3$2'); // „Feuer- und Kältewiderstand“
    return ' ' + t.trim() + ' ';
  }

  /* ---------------------------------------------------------------- Gegenstandsarten */
  const SCHILDE = ['TowerShield', 'Targe', 'CrestShield', 'Buckler'];
  const ARTEN = [
    [/\b(?:korper ?rust\w*|brust ?(?:panzer|platte|rust\w*)?|robe|chest(?: ?(?:piece|armou?r))?|body ?armou?rs?|body)\b/, ['Body Armour']],
    [/\b(?:helme?n?s?|helmets?|helms|hut|kapuze)\b/, ['Helmet']], [/\b(?:handschuhe?n?|gloves?|gauntlets?)\b/, ['Gloves']], [/\b(?:stiefeln?|boots?|schuhe?n?)\b/, ['Boots']],
    [/\b(?:ringe?n?s?|rings)\b/, ['Ring']], [/\b(?:amulette?n?s?|amulets?|amu|halskette|kette)\b/, ['Amulet']], [/\b(?:gurteln?|belts?)\b/, ['Belt']],
    [/\b(?:turmschilde?|tower ?shields?)\b/, ['TowerShield']], [/\b(?:tartschen?|targes?)\b/, ['Targe']], [/\b(?:wappenschilde?|crest ?shields?)\b/, ['CrestShield']], [/\b(?:faustschilde?|bucklers?)\b/, ['Buckler']], [/\b(?:schilde?s?|shields?)\b/, SCHILDE],
    [/\b(?:fokus|focus|foci|fokusse)\b/, ['Focus']], [/\b(?:kochern?|quivers?)\b/, ['Quiver']],
    [/\b(?:zweihand ?schwert\w*|zweihander|two ?hand(?:ed)? ?swords?|gross ?schwert|great ?swords?)\b/, ['Two Hand Sword']], [/\b(?:(?:einhand ?)?schwerte?r?s?|(?:one ?hand(?:ed)? ?)?swords?)\b/, ['One Hand Sword']],
    [/\b(?:zweihand ?(?:streit)?(?:kolben|hammer|keule)|two ?hand(?:ed)? ?maces?|vorschlag ?hammer|mauls?)\b/, ['Two Hand Mace']], [/\b(?:(?:einhand ?)?(?:streit ?)?(?:kolben|hammer|keule)|(?:one ?hand(?:ed)? ?)?maces?)\b/, ['One Hand Mace']],
    [/\b(?:zweihand ?axt|two ?hand(?:ed)? ?axes?)\b/, ['Two Hand Axe']], [/\b(?:(?:einhand ?)?axt|axte|(?:one ?hand(?:ed)? ?)?axes?)\b/, ['One Hand Axe']], [/\b(?:klauen?|claws?)\b/, ['Claw']], [/\b(?:flegel|flails?)\b/, ['Flail']],
    [/\b(?:speere?n?|spears?)\b/, ['Spear']], [/\b(?:dolche?n?|daggers?)\b/, ['Dagger']], [/\b(?:zauber ?stabe?n?|wands?)\b/, ['Wand']], [/\b(?:zeptern?|scept(?:re|er)s?)\b/, ['Sceptre']],
    [/\b(?:kampf ?stabe?n?|quarter ?stave?s?|quarter ?staff|war ?staff)\b/, ['Warstaff']], [/\b(?:stabe?n?|staffs?|staves)\b/, ['Staff']], [/\b(?:armbrust\w*|cross ?bows?|xbows?)\b/, ['Crossbow']], [/\b(?:(?:lang|kurz)?bogen|bows?)\b/, ['Bow']],
    [/\b(?:talismane?|talismans)\b/, ['Talisman']], [/\b(?:fallen?(?: ?werkzeug)?|traps?(?: ?tools?)?)\b/, ['TrapTool']], [/\b(?:juwele?n?|jewels?)\b/, ['Jewel']],
    [/\b(?:lebens? ?(?:flasch\w*|trank)|life ?flasks?|heil ?trank)\b/, ['LifeFlask']], [/\bmana ?(?:flasch\w*|flasks?|trank)\b/, ['ManaFlask']], [/\b(?:phiolen?|charms?)\b/, ['UtilityFlask']], [/\b(?:wegsteine?n?|way ?stones?|karten?|maps?)\b/, ['Map']], [/\b(?:tafeln?|tablets?)\b/, ['TowerAugmentation']], [/\b(?:relikte?|relics?)\b/, ['Relic']],
  ];
  /* Für welche Klasse? Daraus folgt die Rüstungsart. */
  const HELDEN = [[/\b(?:krieger\w*|warrior|titan|barbar\w*|marauder)\b/, 'S'], [/\b(?:waldlaufer\w*|ranger|jager\w*|huntress|deadeye)\b/, 'G'], [/\b(?:hexen?|hexer|witch|zauberin|zauberer|magier\w*|sorceress|sorc|caster)\b/, 'I'], [/\b(?:soldner\w*|mercenary|merc|duellant\w*|duelist)\b/, 'SG'], [/\b(?:druiden?|druidin|druid|templer\w*|templar)\b/, 'SI'], [/\b(?:monch\w*|monk|schatten|shadow|assassin\w*|assassine)\b/, 'GI']];

  /* ---------------------------------------------------------------- Mods: Muster → Mod-Arten (Wortlaut im Spiel, # statt Zahl), beliebteste zuerst */
  const NAME = { feuer: 'Fire', fire: 'Fire', kalte: 'Cold', cold: 'Cold', blitz: 'Lightning', lightning: 'Lightning', chaos: 'Chaos', phys: 'Physical' };
  const RES = '(?:widerst\\w*|resi\\w*|res\\b)', ELE = `(${EL})`, MAX = '(?:max\\w*\\.? ?(?:zu ?)?)', ANGRIFF = '(?: (?:to|with|for|on|fur|zu|mit|bei) (?:attacks?|angriffen?))?', r = (s) => new RegExp('\\b(?:' + s + ')', 'g');
  const res = (e) => `+#% to ${NAME[e]} Resistance`, dreiRes = ['Fire', 'Cold', 'Lightning', 'Chaos'].map((x) => `+#% to ${x} Resistance`);
  const VERT = ['Armour', 'Evasion Rating', 'Energy Shield', 'Armour and Evasion', 'Armour and Energy Shield', 'Evasion and Energy Shield', 'Armour, Evasion and Energy Shield'].map((x) => `#% increased ${x}`);
  const MODS = [
    [r(MAX + ELE + ' ?' + RES), (m) => [`+#% to Maximum ${NAME[m[1]]} Resistance`]],
    [r(MAX + '(?:alle?n? ?|all ?)?(?:ele\\w* ?)?' + RES), () => ['+#% to all Maximum Elemental Resistances']],
    [r(ELE + ' ?' + RES), (m) => [res(m[1])]],
    [r('(?:alle?n?|all) ?(?:[23] )?(?:ele\\w* ?)?' + RES), () => ({ alle: true })],
    [r('(?:([234])|(doppel\\w*|dual|double|dbl)|(?:tri(?:ple)?|dreifach\\w*)) ?(?:x )?(?:verschiedene )?(?:ele\\w* ?)?' + RES), (m) => ({ res: m[1] ? +m[1] : m[2] ? 2 : 3 })],
    [r('(?:ele\\w* ?)?' + RES), (m) => ({ res: /(widerstand|resistenz|resistance|resist)$/.test(m[0]) ? 1 : 2 })],
    [r('(?:kreaturen|minions?|diener\\w*|begleiter) ?(?:leben|life|hp)|(?:leben|life) (?:fur|der) (?:kreaturen|minions)'), ['Minions have #% increased maximum Life']],
    [r('lebens? ?reg\\w*|life ?reg\\w*|leben (?:pro|je) sekunde|life per second'), ['# Life Regeneration per second']], [r('mana ?reg\\w*|mana (?:pro|je) sekunde'), ['#% increased Mana Regeneration Rate']],
    [r('mana ?(?:raub|leech|absaug\\w*|entzug)'), ['Leeches #% of Physical Damage as Mana', 'Leech #% of Physical Attack Damage as Mana']], [r('(?:lebens? ?|life ?)?(?:raub|leech|absaug\\w*|entzug)'), ['Leeches #% of Physical Damage as Life', 'Leech #% of Physical Attack Damage as Life']],
    [r('leben (?:je|pro|bei|per) ?(?:kill\\w*|totung|getotet\\w*(?: \\w+)?|gegner)|life (?:on|per) (?:enemy )?kill\\w*'), ['Gain # Life per enemy killed']], [r('mana (?:je|pro|bei|per) ?(?:kill\\w*|totung|getotet\\w*(?: \\w+)?|gegner)|mana (?:on|per) (?:enemy )?kill\\w*'), ['Gain # Mana per enemy killed']],
    [r('leben (?:je|pro|bei) ?(?:treffer\\w*|hit)|life (?:gain )?(?:on|per) hit'), ['Grants # Life per Enemy Hit', 'Gain # Life per Enemy Hit with Attacks']],
    [r('(?:energieschild)[ -]?(?:auflad\\w*|wiederauf\\w*|recharge\\w*)(?: rate)?'), ['#% increased Energy Shield Recharge Rate']],
    [r('(?:rustung\\w*|armou?r) ?(?:und|&|\\+|/|and) ?(?:ausweich\\w*|evasion)'), ['#% increased Armour and Evasion', '+# to Armour / +# to Evasion Rating']], [r('(?:rustung\\w*|armou?r) ?(?:und|&|\\+|/|and) ?energieschild'), ['#% increased Armour and Energy Shield', '+# to Armour / +# to maximum Energy Shield']],
    [r('(?:(?:ausweich\\w*|evasion) ?(?:und|&|\\+|/|and) ?energieschild|energieschild ?(?:und|&|\\+|/|and) ?(?:ausweich\\w*|evasion))'), ['#% increased Evasion and Energy Shield', '+# to Evasion Rating / +# to maximum Energy Shield']],
    [r('(?:rustung\\w*|armou?r) ?(?:also |auch |is |wird )?(?:appl\\w*|gilt|wirkt|zahlt|counts?|works?)? ?(?:also |auch )?(?:to|for|against|on|fur|gegen|bei|auf) (chaos|ele\\w*) ?(?:schaden\\w*|damage|dmg)'), (m) => [`+#% of Armour also applies to ${m[1] === 'chaos' ? 'Chaos' : 'Elemental'} Damage`]],
    [r('alle? verteidigung\\w*|all defen[cs]es?'), VERT.slice().reverse()], [r('verteidigung\\w*|defen[cs]es?'), VERT],
    [r('(?:lebenspunkte?n?|lebens?|life|hp|lp)\\b'), ['+# to maximum Life', '#% increased maximum Life']],
    [r('wille\\w*|geist|spirit'), ['+# to Spirit', '#% increased Spirit']],
    [r('energieschild'), ['+# to maximum Energy Shield', '#% increased Energy Shield', '#% increased maximum Energy Shield', '+# to Armour / +# to maximum Energy Shield', '+# to Evasion Rating / +# to maximum Energy Shield', '#% increased Evasion and Energy Shield', '#% increased Armour and Energy Shield', '#% increased Armour, Evasion and Energy Shield']],
    [r('ausweich\\w*|evasion(?: rating)?|eva\\b'), ['+# to Evasion Rating', '#% increased Evasion Rating', '+# to Armour / +# to Evasion Rating', '+# to Evasion Rating / +# to maximum Energy Shield', '#% increased Evasion and Energy Shield', '#% increased Armour and Evasion', '#% increased Armour, Evasion and Energy Shield']],
    [r('betaubungs ?(?:aufbau|anhauf\\w*)|stun ?build ?up'), ['Causes #% increased Stun Buildup']], [r('betaubungs? ?(?:schwelle)?|stun ?(?:threshold)?\\b'), ['+# to Stun Threshold', 'Causes #% increased Stun Buildup']],
    [r('dornen\\w*|thorns?'), ['# to # Physical Thorns damage']], [r('block\\w*(?: ?chance)?'), ['#% increased Block chance']],
    [r('(?:weniger |verringerte |reduced )?(?:attribute? ?)?(?:anforderung\\w*|requirements?)'), ['#% reduced Attribute Requirements']],
    [r('(?:alle?n? |all ?)?attribut\\w*|all(?:e)? ?stats?|stats\\b'), ['+# to all Attributes']], [r('strength|str\\b'), ['+# to Strength']], [r('geschick\\w*|dexterity|dex\\b|ges\\b'), ['+# to Dexterity']], [r('intelligenz|intelligence|int\\b'), ['+# to Intelligence']],
    [r('seltenheit\\w*|rarity|mf\\b|magic ?find|item ?find|beute\\b|loot\\b|drop\\w*(?: ?chance)?'), ['#% increased Rarity of Items found']],
    [r('schnell(?:er|e)? (?:zu )?(?:lauf|renn)\\w*|(?:lauf|bewegungs?|renn) ?(?:tempo|geschw\\w*|speed)|movement(?: ?speed)?|move ?speed|move\\b|ms\\b'), ['#% increased Movement Speed']],
    [r('projektil ?(?:tempo|geschw\\w*)|projectile ?speed'), ['#% increased Projectile Speed']],
    [r('(?:angriffs?|schlag|attack) ?(?:tempo|geschw\\w*|speed)|aspd\\b|aps\\b'), ['#% increased Attack Speed']], [r('(?:zauber|wirk|cast|casting) ?(?:tempo|geschw\\w*|speed)'), ['#% increased Cast Speed']],
    [r('(?:treff)?genauigkeit|accuracy|acc\\b'), ['+# to Accuracy Rating']],
    [r('krit\\w*\\.? ?zauber ?(?:schaden|dmg)|spell ?crit\\w* ?(?:damage|dmg|multi\\w*|bonus)'), ['#% increased Critical Spell Damage Bonus']],
    [r('(?:bonus fur krit\\w*(?: ?treffer\\w*)?|krit\\w*\\.? ?(?:treffer\\w* ?)?(?:schaden\\w*|multi\\w*|bonus|damage|dmg)|crit\\w*\\.? ?(?:hit ?)?(?:damage|dmg|multi\\w*|bonus)(?: bonus)?)'), ['+#% to Critical Damage Bonus', '#% increased Critical Damage Bonus', '#% increased Critical Damage Bonus for Attack Damage', '#% increased Critical Spell Damage Bonus']],
    [r('zauber ?krit\\w*(?: ?chance)?|spell ?crit\\w*(?: ?hit)?(?: ?chance)?|krit\\w*(?: ?treffer\\w*)? (?:mit|fur|bei) zauber\\w*'), ['#% increased Critical Hit Chance for Spells']],
    [r('krit\\w*(?: ?treffer\\w*)?(?: ?chance)?|crit\\w*(?: ?(?:hit|strike))?(?: ?chance)?'), ['#% increased Critical Hit Chance', '#% increased Critical Hit Chance for Attacks', '#% increased Critical Hit Chance for Spells']],
    // +Stufen: „+3 Zauberstufen“, „+3 zu allen Nahkampf-Fertigkeiten“, „+2 fire spell skills“
    [new RegExp(`(?:\\+ ?(\\d) ?|\\b)(?:(?:zur?|to) )?(stufen? |level |lvl )?(?:(?:von |of |fur |for )?(aller?n?|all|der) )?(?:(${EL}|phys\\w*) ?)?(zauber(?!er)|spell|nahkampf|melee|projektil|projectile|kreaturen|minion|diener|fallen|trap)\\w*(?: ?(?:zauber\\w*|fertigkeit\\w*|skills?|gem\\w*|stufen?|levels?|lvls?|spells?))*`, 'g'), (m) => {
      const typ = { zauber: 'Spell', spell: 'Spell', nahkampf: 'Melee', melee: 'Melee', projektil: 'Projectile', projectile: 'Projectile', kreaturen: 'Minion', minion: 'Minion', diener: 'Minion', fallen: 'Trap', trap: 'Trap' }[m[5]], e = m[4] && (NAME[m[4]] || 'Physical');
      if (/schaden|damage|dmg/.test(m[0]) || !(m[1] || m[2] || m[3] || /stufe|level|lvl|skill|gem|fertig/.test(m[0]))) return null;
      return { en: [`+# to Level of all ${e && typ === 'Spell' ? e + ' ' : ''}${typ} Skills`], n: m[1] ? +m[1] : 0 };
    }],
    [r('(?:zusatzliche[rsnm]? |extra |additional |mehr |\\+ ?\\d? ?)(?:projektile?|pfeile?|arrows?|projectiles?)'), ['Bow Attacks have +#% Surpassing chance to fire an additional Projectile', '#% chance for Spell Skills to fire # additional Projectiles', 'Grenade Skills Fire # additional Projectiles', '#% increased Projectile Speed']],
    [r(`(?:extra|zusatzliche[rnm]?) ?${ELE} ?(?:schaden|damage|dmg)|${ELE} ?(?:schaden|damage|dmg) als extra`), (m) => [`Gain #% of Damage as Extra ${NAME[m[1] || m[2]]} Damage`]],
    [r(ELE + ' ?(?:schaden\\w*|damage|dmg)' + ANGRIFF), (m) => { const e = NAME[m[1]]; return [`Adds # to # ${e} Damage`, `Adds # to # ${e} damage to Attacks`, `Gain #% of Damage as Extra ${e} Damage`, `#% increased ${e} Damage`, `Allies in your Presence deal # to # added Attack ${e} Damage`]; }],
    [r('(?:zauber|spell) ?(?:schaden\\w*|damage|dmg)'), ['#% more Spell Damage', '#% increased Spell Damage']],
    [r('ele\\w* ?(?:schaden\\w*|damage|dmg)(?: (?:mit|with) (?:angriffen|attacks))?'), ['#% increased Elemental Damage with Attacks', '#% increased Elemental Damage']],
    [r('(?:flache[rn]? |flat |added )phys\\w*\\.?(?: ?(?:schaden\\w*|damage|dmg))?' + ANGRIFF), ['Adds # to # Physical Damage', 'Adds # to # Physical Damage to Attacks']],
    [r('phys\\w*\\.?(?: ?(?:schaden\\w*|damage|dmg|dps))?' + ANGRIFF), ['#% increased Physical Damage', 'Adds # to # Physical Damage to Attacks', 'Adds # to # Physical Damage']],
    [r('bogen ?schaden|schaden mit bogen|bow ?(?:damage|dmg)|damage with bows?'), ['#% increased Damage with Bow Skills', '#% increased Physical Damage']],
    [r('schaden\\w*|damage|dmg|dps\\b'), ['#% increased Physical Damage', '#% more Spell Damage', '#% increased Damage with Bow Skills', 'Allies in your Presence deal #% increased Damage', 'Adds # to # Physical Damage to Attacks', '#% increased Spell Damage']],
    [r('(?:dauer )?(?:einfr\\w*|freeze)(?: ?dauer| duration)?'), ['#% reduced Freeze Duration on you', '#% increased Freeze Buildup']],
    [r('mana\\b'), ['+# to maximum Mana', '#% increased maximum Mana']],
    [r('rustung\\w*|armou?r\\b'), ['+# to Armour', '#% increased Armour', '+# to Armour / +# to Evasion Rating', '+# to Armour / +# to maximum Energy Shield', '#% increased Armour and Evasion', '#% increased Armour and Energy Shield', '#% increased Armour, Evasion and Energy Shield']],
    [r('tempo|geschwindigkeit|speed'), ['#% increased Movement Speed', '#% increased Attack Speed', '#% increased Cast Speed']],
  ];
  const STOPP = new Set(('mit und oder aber sowie auch noch dazu ein eine einen einem einer eines der die das den dem des ich will mochte willst wunsche brauche hatte hab habe gern gerne bitte fur auf an am in im zu zum zur vom von viel viele vielen viele hohe hohes hoher hohen hohem hoch gut gute guter gutes guten beste besten bester bestes moglichst mindestens mindest mind min wenigstens maximal maximalem maximales maximale max ab circa ca etwa ungefahr so mehr erhohte erhohter erhohtes prozent craften craft crafte craftet bauen machen macht mach kommt komme bekomme bekommen kriege kriegen suche spiele konnte kann kannst wurde ware dass denen deren dieser diese dieses diesen damit womit dafur gegen pro je bei als fugt fugen hinzu verkurzte verkurzter verringerte verringerter verlangerte verlangerter dauer euch eure ihr werden wird wenn dann eben halt also ok okay hallo hey nur neu neue neuen neuer neues jetzt zusammen beides zwei es gibt da mal tier mir mich mein meine meinen meiner gegenstand item selten seltener seltenes seltenen seltene gelb gelber gelbes gelbe weiss weisse blau poe poe2 soll sollte haben hat sein ist wie was etwas paar bisschen einfach drauf darauf drin perfekt perfekte perfekter perfektes top stufe stufen level oder besser alle allen welche egal irgendein irgendeine ' +
    'with and or a an the of to for on my me i want need please good high best max maximum min at least more increased reduced added adds duration you your as rare item yellow plus some any lots').split(' '));
  const ENDUNG = /(?:en|er|es|em|e|n|s)$/;

  /* Wegsteine und Tafeln: Gemeint ist die Belohnung. Muster, Wortlaut im Wegstein-Mod (dort steckt sie in vielen Mods), Mod-Arten der Tafeln */
  const BEUTE = [
    [r('pack ?size|gruppen ?gross?e\\w*|(?:monster ?)?(?:dichte|density)\\b|more monsters|mehr monster'), 'more Pack size', ['#% increased Pack Size in Map']],
    [r('(?:(?:magic|magische?) ?(?:and|&|\\+|/|und) ?)?(?:rare|seltene?) monsters?\\w*|rares\\b'), 'more Magic and Rare Monsters', ['Map has #% increased number of Rare Monsters', 'Map has #% increased Monster Rarity']],
    [r('(?:magic|magische?) monster\\w*'), 'more Magic and Rare Monsters', ['Map has #% increased Magic Monsters', 'Map has #% increased Monster Rarity']],
    [r('(?:monster ?)?(?:effectiveness|effektivitat|wirksamkeit)'), 'more Effectiveness', ['Monsters have #% increased Effectiveness']],
    [r('(?:way ?stones?|wegsteine?n?|maps?|karten?)(?: ?(?:drops?|chance|sustain|quantity|menge))?|sustain\\b'), 'more Waystones found', ['#% increased Quantity of Waystones found in Map']],
    [r('(?:item ?)?(?:rarity|seltenheit)|mf\\b|magic ?find|loot\\b|beute\\b|drops?\\b'), 'more Rarity of Items', ['#% increased Rarity of Items found in Map']],
  ];
  const beutel = new Map();
  /** Wegstein-Mods mit dieser Belohnung, die meiste zuerst. Weniger maximaler Widerstand kommt zuletzt, das bringt einen am ehesten um. */
  function beute(pool, was) {
    const schl = pool + was;
    if (!beutel.has(schl)) { const wert = (f) => { const m = C.mods[f.stufen[0].i][R.TEN].match(new RegExp('(\\d+)% ' + was)); return !m ? 0 : /maximum Player Resistances/.test(f.en) ? 0.1 : +m[1]; }; beutel.set(schl, R.familien(pool).filter((f) => f.quelle === 'normal' && wert(f)).sort((a, b) => wert(b) - wert(a)).map((f) => f.en)); }
    return beutel.get(schl);
  }

  /* ---------------------------------------------------------------- Vorgabe: welche Stufe ist gemeint, wenn keine dasteht? */
  const normale = (f, ilvl) => { const l = f.stufen.filter((s) => s.q === f.quelle && s.l <= ilvl); return l.length ? l : f.stufen.filter((s) => s.l <= ilvl); };
  const vorgaben = new Map();
  function vorgabe(k, pool, f) {
    const schl = k + pool;
    if (!vorgaben.has(schl)) { const m = new Map(); for (const v of T.VORLAGEN) if (v.k.includes(k)) for (const [art, id, t] of v.m) { const x = R.vorlagenFamilie(pool, art, id); if (x && !m.has(x)) m.set(x, t); } vorgaben.set(schl, m); }
    const n = f.stufen.filter((s) => s.q === f.quelle).length;
    return vorgaben.get(schl).get(f) || (n >= 7 ? 3 : n >= 2 ? 2 : 1);
  }
  /** Höchster Wert, den eine Stufe haben kann (erste Zahl im Text). */
  function hoch(i) { const t = C.mods[i][R.TEN], m = t.match(/\((-?[\d.]+)[-–](-?[\d.]+)\)|(\d+(?:\.\d+)?)/); return m ? Math.max(Math.abs(m[3] !== undefined ? +m[3] : +m[1]), m[3] !== undefined ? 0 : Math.abs(+m[2])) : 0; }
  /** Schlechteste Stufe, die reicht: aus einer Zahl, aus „T2“, aus „hoch/beste“ oder nach Vorgabe. */
  function stufeFuer(k, pool, f, x, ilvl) {
    const l = normale(f, ilvl);
    if (!l.length) return null;
    if (x.t) { // „T5“ heißt so wie auf dem Gegenstand, auch wenn das Itemlevel die Stufen darüber noch gar nicht erlaubt
      const g = f.stufen.find((y) => y.q === f.quelle && y.t === x.t);
      return { s: l.find((y) => y.t >= x.t) || l[l.length - 1], ab: g && g.l > ilvl ? g.l : 0 };
    }
    if (x.n && !/^(Adds|Allies.* deal) # to #|^# to #/.test(f.en)) { const s = l.slice().reverse().find((y) => hoch(y.i) >= x.n); return s ? { s } : { s: l[0], hoechstens: hoch(l[0].i) }; }
    const weg = f.stufen.filter((s) => s.q === f.quelle).length - f.stufen.filter((s) => s.q === f.quelle && s.l <= ilvl).length; // zu hohes Itemlevel nötig
    let t = vorgabe(k, pool, f);
    if (x.gut) t = x.gut === 1 ? 1 : Math.min(t, 2);
    return { s: l[Math.max(0, Math.min(l.length, t - weg) - 1)] };
  }

  /* ---------------------------------------------------------------- Basen */
  let namen = null;
  const basisNamen = () => namen || (namen = C.basen.flatMap((x, b) => (x[7] ? [] : [x[0], x[1]].map((n) => [' ' + flach(n).replace(/[^a-z0-9]+/g, ' ').trim() + ' ', b]))).sort((a, b) => b[0].length - a[0].length));
  const NICHT_IM_SPIEL = new Set(['One Hand Axe', 'Two Hand Axe', 'Claw', 'Flail']);
  const poolsVon = new Map();
  /** Mod-Töpfe einer Art: [{ pool, l: Basen }] */
  function toepfe(k) {
    if (!poolsVon.has(k)) { const m = new Map(); C.basen.forEach((x, i) => { if (x[2] === k && !x[7] && !x[6]) { if (!m.has(x[4])) m.set(x[4], []); m.get(x[4]).push(i); } }); poolsVon.set(k, [...m].map(([pool, l]) => ({ pool, l, ar: C.basen[l[0]][8].ar || '' })).sort((a, b) => b.l.length - a.l.length)); }
    return poolsVon.get(k);
  }
  const NEUTRAL = { Ring: 'Prismatic Ring', Amulet: 'Stellar Amulet', Belt: 'Heavy Belt' };
  /** Passende Basis: bei Schmuck eine, deren Grundeigenschaft zu den Wünschen passt, sonst die mit dem höchsten Level. */
  function basisAus(k, l, w, level) {
    const geht = l.filter((b) => C.basen[b][3] <= (level || 100)), liste = geht.length ? geht : l;
    if (!R.SCHMUCK.has(k)) return liste.slice().sort((a, b) => C.basen[b][3] - C.basen[a][3])[0];
    const wert = (b) => { const t = R.kurz(C.basen[b][8].ie || ''); return (/Modifiers? allowed|Skill Slot|Maximum Quality/.test(t) ? -5 : 0) + w.reduce((s, x) => s + (x.f.en === t ? 3 : /Fire and Cold Resistances/.test(t) && /to (Fire|Cold) Resistance/.test(x.f.en) ? 2 : /Elemental Resistances/.test(t) && /(Fire|Cold|Lightning) Resistance/.test(x.f.en) ? 1 : 0), 0) + (C.basen[b][0] === NEUTRAL[k] ? 0.5 : 0); };
    return liste.slice().sort((a, b) => wert(b) - wert(a) || C.basen[b][3] - C.basen[a][3])[0];
  }

  /* ---------------------------------------------------------------- Mod-Arten eines Topfs nach Wortlaut */
  const nachText = new Map();
  function finde(pool, en) {
    if (!nachText.has(pool)) { const m = new Map(); for (const f of R.familien(pool)) { if (f.quelle === 'baum' || f.quelle === 'rune' || (f.art !== 'p' && f.art !== 's')) continue; const k = f.en.toLowerCase(); if (!m.has(k)) m.set(k, []); m.get(k).push(f); } nachText.set(pool, m); }
    return nachText.get(pool).get(en.toLowerCase()) || [];
  }
  /** Übrige Wörter: Mod-Art, in deren Text sie alle vorkommen. Die mit dem kürzesten Text passt am genauesten. */
  const heuhaufen = new Map();
  function ausWorten(poolListe, w) {
    let best = null;
    for (const pool of poolListe) for (const f of R.familien(pool)) {
      if (f.quelle === 'baum' || f.quelle === 'rune' || (f.art !== 'p' && f.art !== 's')) continue;
      if (!heuhaufen.has(f.en)) heuhaufen.set(f.en, ['', T.KURZ[f.en], T.KURZDE[f.en], f.de, f.en, ''].filter((x) => x !== undefined).map((x) => flach(x).replace(/[^a-z0-9]+/g, ' ').trim()).join(' | '));
      const t = heuhaufen.get(f.en);
      if (!w.every((x) => t.includes(' ' + x) || (x.length > 5 && t.includes(x)))) continue;
      const wert = f.en.length - (t.includes('| ' + w.join(' ')) ? 80 : 0) + (f.quelle === 'normal' ? 0 : 60) + (w.every((x) => t.includes(' ' + x)) ? 0 : 20);
      if (!best || wert < best[0]) best = [wert, f.en];
    }
    return best && best[1];
  }
  /* Bekannte Wörter für kleine Tippfehler */
  const WORTSCHATZ = 'feuerwiderstand kaltewiderstand blitzwiderstand chaoswiderstand widerstand widerstande resistenz resistenzen leben mana seltenheit energieschild ausweichwert ausweichen rustung lauftempo laufgeschwindigkeit bewegungsgeschwindigkeit angriffstempo angriffsgeschwindigkeit zaubertempo zaubergeschwindigkeit zauberschaden feuerschaden kalteschaden blitzschaden kritisch kritischer kritische trefferchance attribute intelligenz geschick treffgenauigkeit zauberstufen nahkampfstufen projektilstufen kreaturenstufen physischer schaden regeneration korperrustung ring helm handschuhe stiefel amulett gurtel turmschild tartsche wappenschild faustschild fokus kocher schwert streitkolben speer dolch zauberstab zepter kampfstab bogen armbrust talisman juwel phiole wegstein relikt resistance resistances amulet gloves boots helmet spirit rarity movement'.split(' ');
  function nah(a, b) { // höchstens ein Buchstabe falsch, zu viel, zu wenig oder vertauscht; bei langen Wörtern zwei
    const darf = Math.min(a.length, b.length) >= 9 ? 2 : 1, n = b.length;
    if (Math.abs(a.length - n) > darf) return false;
    let vor = null, alt = Array.from({ length: n + 1 }, (_, x) => x);
    for (let x = 1; x <= a.length; x++) {
      const neu = [x];
      for (let y = 1; y <= n; y++) { neu[y] = Math.min(alt[y] + 1, neu[y - 1] + 1, alt[y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1)); if (x > 1 && y > 1 && a[x - 1] === b[y - 2] && a[x - 2] === b[y - 1]) neu[y] = Math.min(neu[y], vor[y - 2] + 1); }
      vor = alt; alt = neu;
    }
    return alt[n] <= darf;
  }

  const WEG = '\u0001';
  /* ---------------------------------------------------------------- Der Satz */
  function zerlege(t) {
    const aus = { arten: null, b: -1, ilvl: 0, level: 0, ar: '', wuensche: [], offen: [] };
    const nimm = (muster, tu) => { t = t.replace(muster, (...m) => { const pos = m[m.length - 2]; return tu(m, pos) === false ? m[0] : m[0].replace(/[^\s]/g, WEG).replace(/ /g, WEG); }); };
    nimm(/\b(?:item ?level|ilvl|ilevel|i ?lvl|gegenstands ?stufe) ?:? ?(\d{1,3})\b/, (m) => { aus.ilvl = Math.min(100, +m[1]); });
    nimm(/\b(?:(?:way ?stones?|wegsteine?n?|maps?|karten?) ?\(? ?(?:tier|t|level|lvl|stufe) ?(\d{1,2})\b\)?|(?:tier|t|stufe) ?(\d{1,2}) ?(?:way ?stones?|wegsteine?n?|maps?|karten?)\b)/, (m) => { const b = C.basen.findIndex((x) => x[0] === `Waystone (Tier ${+(m[1] || m[2])})`); if (b < 0) return false; aus.b = b; aus.arten = ['Map']; return true; });
    nimm(/(?:\b(?:fur|ab|auf|for|bis|mit|char\w*) )?\b(level|lvl|lv|stufe|charlevel) ?(\d{1,2})\b(?! ?(?:zauber|spell|fertig|skill))/, (m) => { if (m[1] === 'stufe' && +m[2] < 14) return false; aus.level = +m[2]; });
    for (const [x, ar] of HELDEN) nimm(new RegExp('(?:\\b(?:fur|for) (?:(?:den|die|das|meinen?|einen?|my|a) )?)?' + x.source), () => { aus.ar = ar; });
    // Basis beim Namen genannt?
    const glatt = t.replace(/[^a-z0-9]/g, ' ');
    if (aus.b < 0) for (const [n, b] of basisNamen()) { const p = glatt.indexOf(n); if (p >= 0) { aus.b = b; aus.arten = [C.basen[b][2]]; t = t.slice(0, p + 1) + WEG.repeat(n.length - 2) + t.slice(p + n.length - 1); break; } }
    if (aus.b >= 0 && aus.arten[0] !== 'Map') for (const [x, k] of ARTEN) if (k.includes(aus.arten[0])) nimm(x, () => {}); // „Juwel Rubin“
    // Gegenstandsart: die erste, die im Satz steht
    if (!aus.arten) {
      let erste = null;
      for (const [x, k] of ARTEN) { const m = t.match(x); if (m && (!erste || m.index < erste.m.index || (m.index === erste.m.index && m[0].length > erste.m[0].length))) erste = { m, k }; }
      if (erste) { const zwei = /\b(?:zweihand\w*|2 ?h(?:and\w*)?|two ?hand\w*)\b/; aus.arten = erste.k; t = t.slice(0, erste.m.index) + WEG.repeat(erste.m[0].length) + t.slice(erste.m.index + erste.m[0].length); if (zwei.test(t)) { nimm(zwei, () => {}); aus.arten = aus.arten.map((k) => (C.klassen[k.replace('One Hand', 'Two Hand')] ? k.replace('One Hand', 'Two Hand') : k)); } }
      else nimm(/\b(?:rustung|armou?r)\b(?= (?:mit|with|fur|,|$))/, () => { aus.arten = ['Body Armour']; });
    }
    if (aus.arten && /^(?:Map|TowerAugmentation)$/.test(aus.arten[0])) for (const [x, was, en] of BEUTE) nimm(x, (m, pos) => { aus.wuensche.push(Object.assign({ pos, bis: pos + m[0].length, text: m[0].trim(), ohneZahl: true }, aus.arten[0] === 'Map' ? { beute: was } : { en })); });
    for (const [x, was] of MODS) nimm(x, (m, pos) => {
      const w = typeof was === 'function' ? was(m) : was;
      if (!w) return false;
      aus.wuensche.push(Object.assign({ pos, bis: pos + m[0].length, text: m[0].trim() }, Array.isArray(w) ? { en: w } : w));
      return true;
    });
    return Object.assign(aus, { t });
  }
  /** Übrige Wörter am Stück, Trenner und bereits Verstandenes dazwischen teilen. */
  const reste = (t) => { const aus = []; for (const m of t.matchAll(/[a-z][a-z0-9 ]*/g)) { const l = [...m[0].matchAll(/[a-z0-9]+/g)].map((x) => ({ w: x[0], pos: m.index + x.index })).filter((x) => !STOPP.has(x.w) && !/^t?\d+$/.test(x.w) && x.w.length > 1); if (l.length) aus.push(l); } return aus; };

  /** Zahlen und Angaben wie „T2“, „viel“ den Mods daneben zuordnen. */
  const VOR = /^(?:\+|%|prozent|\s|zu|to|mehr|max\w*\.?|erhoht\w*|increased|oder|or|more|besser|better|von|of|an)*$/, NACH = /^(?:\s|:|=|>|\(|von|mit|mind\w*\.?|min\.?|ab|uber|at|least|of|bei)*$/;
  function angaben(z) {
    const l = z.wuensche.slice().sort((a, b) => a.pos - b.pos), funde = [];
    for (const m of z.t.matchAll(/\b(t ?|tier ?|stufe ?)?(\d{1,4}(?:\.\d+)?)\b( ?(?:%|prozent))?/g)) funde.push({ pos: m.index, bis: m.index + m[0].length, t: !!m[1], n: +m[2], pz: !!m[3] });
    for (const m of z.t.matchAll(/\b(viel\w*|hoh\w*|hoch|high|lots of|beste\w*|best|perfekt\w*|top)\b/g)) funde.push({ pos: m.index, bis: m.index + m[0].length, gut: /^(best|perfekt|top)/.test(m[1]) ? 1 : 2 });
    funde.sort((a, b) => a.pos - b.pos);
    let davor = null;
    for (const f of funde) {
      const nach = l.find((x) => x.pos >= f.bis), vor = l.slice().reverse().find((x) => x.bis <= f.pos);
      const zuNach = nach && VOR.test(z.t.slice(f.bis, nach.pos)), zuVor = vor && !f.gut && NACH.test(z.t.slice(vor.bis, f.pos));
      if (zuNach && zuVor && davor === null) davor = false; // „Leben 100 Mana 50“: Die erste Angabe steht hinter ihrem Mod
      const x = zuNach && !(zuVor && davor === false) ? nach : zuVor ? vor : null;
      if (!x) continue;
      if (davor === null) davor = x === nach;
      if (f.gut) x.gut = x.gut || f.gut; else if (x.ohneZahl) continue; else if (f.t) x.t = Math.max(1, f.n); else if (!x.n) { x.n = f.n; x.pz = f.pz; }
    }
    for (const x of l) if (/^ ?(?:in )?(?:%|prozent)/.test(z.t.slice(x.bis, x.bis + 12)) || /(?:erhoht\w*|increased|prozentual\w*) (?:max\w* )?$/.test(z.t.slice(0, x.pos))) x.pz = true;
  }

  /** Passen zwei Mods zusammen auf einen Gegenstand? */
  const GEMACHT = ['essenz', 'legierung', 'emotion'], ENTWEIHT = ['entweiht', 'riss'];
  const beisst = (a, b) => a.schl === b.schl || a.gruppen.some((x) => b.gruppen.includes(x)) || (GEMACHT.includes(a.quelle) && GEMACHT.includes(b.quelle)) || (ENTWEIHT.includes(a.quelle) && ENTWEIHT.includes(b.quelle)) || (a.quelle === 'blut' && b.quelle === 'blut');

  /** Alle Wünsche auf einen Mod-Topf übertragen. */
  function setzeUm(z, k, topf, ilvl) {
    const platz = R.hoechst(R.neu(topf.l[0], ilvl), R.NUR_MAGISCH.has(k) ? 1 : 2), w = [], fehlt = [], zuviel = [], knapp = [];
    const frei = { p: platz.p, s: platz.s };
    let rang = 0;
    const setze = (en, x, still) => {
      const keys = x.pz ? en.slice().sort((a, b) => /^\+?#%/.test(b) - /^\+?#%/.test(a)) : en;
      let grund = 'fehlt';
      for (let n = 0; n < keys.length; n++) {
        const l = finde(topf.pool, keys[n]).filter((f) => normale(f, ilvl).length || f.stufen.length).sort((a, b) => (a.quelle === 'normal' ? 0 : 1) - (b.quelle === 'normal' ? 0 : 1) || frei[b.art] - frei[a.art] || b.gewicht - a.gewicht);
        const vor = l.length > 1 && l.find((f) => vorgaben.get(k + topf.pool) && vorgaben.get(k + topf.pool).has(f) && frei[f.art] > 0);
        for (const f of vor ? [vor].concat(l.filter((y) => y !== vor)) : l) {
          if (w.some((y) => beisst(y.f, f))) { if (grund === 'fehlt') grund = 'doppelt'; continue; }
          if (!frei[f.art]) { grund = 'voll'; continue; }
          const s = stufeFuer(k, topf.pool, f, x, ilvl);
          if (!s) { grund = 'level'; continue; }
          frei[f.art]--; rang += n; w.push({ f, i: s.s.i });
          if (s.hoechstens) knapp.push({ f, hoechstens: s.hoechstens, n: x.n });
          else if (s.ab) knapp.push({ f, ab: s.ab, t: x.t });
          return true;
        }
      }
      if (!still) { if (grund === 'fehlt') fehlt.push({ text: x.text, en }); else if (grund !== 'doppelt') zuviel.push({ text: x.text, grund }); }
      return false;
    };
    vorgabe(k, topf.pool, { stufen: [], quelle: '' }); // Vorgaben dieses Topfs bereitlegen
    // Erst die genauen Wünsche, dann „zwei Widerstände“ mit dem, was noch frei ist
    for (const x of z.wuensche) if (x.en || x.beute) setze(x.en || beute(topf.pool, x.beute), x);
    for (const x of z.wuensche) {
      if (x.alle && setze(['+#% to all Elemental Resistances'], x, true)) continue;
      if (!x.alle && !x.res) continue;
      let n = x.alle ? 3 : x.res;
      for (const en of n > 3 ? dreiRes : dreiRes.slice(0, 3)) if (n > 0 && setze([en], x, true)) n--;
      if (n > 0 && !w.some((y) => /Resistance/.test(y.f.en))) (finde(topf.pool, dreiRes[0]).length ? zuviel : fehlt).push({ text: x.text, en: dreiRes, grund: 'voll' });
      else if (n > 0) zuviel.push({ text: x.text, grund: 'voll' });
    }
    return { k, topf, w, fehlt, zuviel, knapp, wert: w.length * 100 - fehlt.length * 40 - rang * 3 };
  }

  const kraftArten = ['Body Armour', 'Helmet', 'Gloves', 'Boots', 'Ring', 'Amulet', 'Belt', 'TowerShield', 'Targe', 'CrestShield', 'Buckler', 'Focus', 'Quiver', 'One Hand Sword', 'One Hand Mace', 'Spear', 'Dagger', 'Wand', 'Sceptre', 'Two Hand Sword', 'Two Hand Mace', 'Warstaff', 'Staff', 'Bow', 'Crossbow', 'Talisman', 'TrapTool'];

  /** Der ganze Weg: Text → { k, b, ilvl, w: [{ f, i }], fehlt, zuviel, knapp, offen, vorschlaege }
      art = bevorzugte Rüstungsart (S, G, I, SG …), wenn der Text keine nennt und mehrere gleich gut passen */
  function lies(roh, art, nochmal) {
    const text = bereite(roh);
    if (text.trim().length < 3) return null;
    let z = zerlege(text);
    const ungespielt = z.arten && z.arten.every((k) => NICHT_IM_SPIEL.has(k));
    if (ungespielt) return { k: z.arten[0], ungespielt, w: [], fehlt: [], zuviel: [], knapp: [], offen: [] };
    // Übrige Wörter: erst gegen die Texte der Mods, dann als Tippfehler
    const alleToepfe = (z.arten || kraftArten).flatMap((k) => toepfe(k).map((x) => x.pool)), offen = [];
    for (const l of reste(z.t)) {
      const stamm = l.map((x) => (x.w.length > 5 ? x.w.replace(ENDUNG, '') : x.w));
      let von = 0;
      while (von < l.length) {
        let bis = l.length, en = null;
        for (; bis > von; bis--) { const w = stamm.slice(von, bis); if (w.some((x) => x.length > 3) && (en = ausWorten(z.b >= 0 ? [C.basen[z.b][4]] : alleToepfe, w))) break; }
        if (en) { const a = l[von], e = l[bis - 1]; z.wuensche.push({ pos: a.pos, bis: e.pos + e.w.length, text: l.slice(von, bis).map((x) => x.w).join(' '), en: [en] }); von = bis; } else { offen.push(l[von]); von++; }
      }
    }
    if (offen.length && !nochmal) {
      let neu = text, anders = false;
      for (const x of offen) {
        const zus = !z.arten && x.w.match(/^(\w{2,})(ring|amulett|gurtel|helm|stiefel|handschuhe|bogen|schwert|speer|stab)$/); // „Resiring“
        const wort = zus ? zus[1] + ' ' + zus[2] : x.w.length >= 4 && WORTSCHATZ.find((y) => y !== x.w && nah(x.w, y));
        if (wort) { neu = neu.replace(x.w, wort); anders = true; }
      }
      if (anders) return lies(neu, art, true);
    }
    if (z.arten && !z.arten.some((k) => kraftArten.includes(k))) for (const x of z.wuensche) if (x.en && !x.en.some((e) => alleToepfe.some((p) => finde(p, e).length))) { const en = ausWorten(alleToepfe, x.text.split(' ').filter((y) => !STOPP.has(y)).map((y) => (y.length > 5 ? y.replace(ENDUNG, '') : y))); if (en) x.en = [en]; }
    angaben(z);
    z.wuensche.sort((a, b) => a.pos - b.pos);
    const aus = { k: null, b: -1, ilvl: z.ilvl || (z.level ? Math.min(82, z.level) : 82), w: [], fehlt: [], zuviel: [], knapp: [], offen: offen.map((x) => x.w), vorschlaege: [], level: z.level };
    const versuche = (k, topf) => setzeUm(z, k, topf, aus.ilvl);
    if (!z.arten) {
      if (z.wuensche.length) for (const k of kraftArten) { const l = toepfe(k).map((x) => versuche(k, x)).filter((x) => !x.fehlt.length && !x.zuviel.length && x.w.length); if (l.length) aus.vorschlaege.push([k, Math.max(...l.map((x) => x.wert))]); }
      aus.vorschlaege = aus.vorschlaege.sort((a, b) => b[1] - a[1]).map((x) => x[0]);
      aus.verstanden = z.wuensche.length > 0;
      return aus;
    }
    const faelle = z.b >= 0 ? [versuche(z.arten[0], { pool: C.basen[z.b][4], l: [z.b], ar: '' })] : z.arten.flatMap((k) => toepfe(k).map((x) => versuche(k, x)));
    // „Ausweichen, Energieschild und Leben“ meint eine Basis mit genau diesen beiden Werten
    const verlangt = [['S', 'Armour'], ['G', 'Evasion'], ['I', 'Energy Shield']].filter(([, n]) => z.wuensche.some((x) => x.en && new RegExp(`^(?:\\+#|#%).*(?:to|increased|and|maximum) ${n}(?: Rating)?(?: and |$)`).test(x.en[0]))).map((x) => x[0]).join('');
    const bonus = (x) => (verlangt.length > 1 && x.topf.ar === verlangt ? 25 : 0) + (!z.ar && art && x.topf.ar === art ? 1 : 0) + (z.ar && x.topf.ar === z.ar ? 30 : 0) + (z.ar && x.topf.ar && [...z.ar].some((y) => x.topf.ar.includes(y)) ? 5 : 0) - (/Time-Lost/.test(C.basen[x.topf.l[0]][0]) ? 20 : 0) + (x.topf.l.some((b) => C.basen[b][0] === 'Waystone (Tier 15)') ? 20 : 0); // Wegsteine ohne Stufe: 15, die beste, die man bauen kann
    const best = faelle.sort((a, b) => b.wert + bonus(b) - a.wert - bonus(a))[0];
    Object.assign(aus, { k: best.k, w: best.w, fehlt: best.fehlt, zuviel: best.zuviel, knapp: best.knapp });
    aus.b = z.b >= 0 ? z.b : basisAus(best.k, best.topf.l, best.w, z.level);
    const gleich = z.b < 0 && best.topf.ar && !z.ar ? faelle.filter((x) => x.wert === best.wert && x.k === best.k && x.topf.ar) : [];
    aus.ar = best.topf.ar; aus.arten = ['S', 'G', 'I', 'SG', 'SI', 'GI'].filter((y) => gleich.some((x) => x.topf.ar === y)); if (aus.arten.length < 2) aus.arten = []; // gleich gut ginge auch eine andere Rüstungsart
    for (const x of aus.fehlt) x.wo = kraftArten.filter((k) => toepfe(k).some((y) => x.en.some((e) => finde(y.pool, e).length)));
    return aus;
  }
  /** Alle Mod-Arten, die das Verzeichnis oben beim Namen nennt (für die Prüfung gegen neue Spieldaten). */
  const genannte = () => [...new Set(MODS.flatMap(([, w]) => (Array.isArray(w) ? w : [])))];

  W.POE2F = { lies, bereite, genannte, toepfe };
})(typeof globalThis !== 'undefined' ? globalThis : self);
