/* PoE2 Schmiede – eigene Texte: beliebte Mod-Kombinationen, Tipps zu Währungen und die Grundlagen-Artikel.
   In Artikeln und Tipps steht {Englischer Name} für eine Währung: Die App macht daraus Bild, Namen und Verweis. */
(function (W) {
  'use strict';

  /* ---------------------------------------------------------------- Beliebte Kombinationen
     k = Gegenstandsarten, ar = Attribut-Art der Rüstung, m = [Seite, Anfang der Mod-Kennung, schlechteste Stufe] */
  const L = ['p', 'IncreasedLife', 3], FE = ['s', 'FireResist', 3], KA = ['s', 'ColdResist', 3], BL = ['s', 'LightningResist', 3], CH = ['s', 'ChaosResist', 3];
  const RUE = ['p', 'LocalIncreasedPhysicalDamageReductionRatingPercent', 3], AUS = ['p', 'LocalIncreasedEvasionRatingPercent', 3], ESP = ['p', 'LocalIncreasedEnergyShieldPercent', 3], ES = ['p', 'LocalIncreasedEnergyShield', 3];
  const RSTG = ['Body Armour', 'Helmet', 'Gloves', 'Boots'];
  const EIN = ['One Hand Sword', 'One Hand Mace', 'Spear', 'Dagger'], ZWEI = ['Two Hand Sword', 'Two Hand Mace', 'Warstaff', 'Bow', 'Crossbow', 'Talisman', 'TrapTool'];
  const PHYS = ['p', 'LocalIncreasedPhysicalDamagePercent', 3], APS = ['s', 'LocalIncreasedAttackSpeed', 3];
  const VORLAGEN = [
    { k: ['Boots'], t: 'Tempo, Leben, Widerstand', m: [['p', 'MovementVelocity', 2], L, FE] },
    { k: ['Boots'], t: 'Tempo und zwei Widerstände', m: [['p', 'MovementVelocity', 2], FE, KA] },
    { k: RSTG, t: 'Leben und zwei Widerstände', m: [L, FE, KA] },
    { k: ['Body Armour', 'Helmet'], ar: /^S$/, t: 'Leben, Rüstung, Widerstand', m: [L, RUE, FE] },
    { k: ['Body Armour', 'Helmet'], ar: /^G$/, t: 'Leben, Ausweichwert, Widerstand', m: [L, AUS, FE] },
    { k: RSTG.concat('Focus'), ar: /^I$/, t: 'Viel Energieschild', m: [ES, ESP] },
    { k: RSTG, ar: /^I$/, t: 'Leben, Energieschild, Widerstand', m: [L, ES, FE] },
    { k: ['Body Armour'], t: 'Wille und Leben', m: [['p', 'IncreasedSpirit', 3], L] },
    { k: ['Helmet'], t: 'Kreaturen: +Stufen und Leben', m: [['s', 'GlobalMinionSpellSkillGemLevel', 2], L] },
    { k: ['Helmet', 'Gloves', 'Boots', 'Ring', 'Amulet'], t: 'Seltenheit und Leben', m: [['s', 'ItemFoundRarityIncrease', 2], L] },
    { k: ['Gloves'], t: 'Angriff: Tempo, Schaden, Leben', m: [['s', 'IncreasedAttackSpeed', 2], ['p', 'AddedPhysicalDamage', 3], L] },
    { k: ['Gloves'], t: '+Nahkampfstufen und Tempo', m: [['s', 'GlobalMeleeSkillGemLevel', 2], ['s', 'IncreasedAttackSpeed', 2]] },
    { k: ['Ring'], t: 'Leben und zwei Widerstände', m: [L, FE, KA] },
    { k: ['Ring'], t: 'Zauber: Tempo, Mana, Widerstand', m: [['s', 'CastSpeedJewellery', 3], ['p', 'IncreasedMana', 3], FE] },
    { k: ['Ring'], t: 'Angriff: Schaden, Leben, Widerstand', m: [['p', 'AddedPhysicalDamage', 3], L, FE] },
    { k: ['Ring'], t: 'Alle Widerstände und Chaos', m: [['s', 'AllResistances', 2], CH] },
    { k: ['Amulet'], t: '+3 Zauberstufen und Leben', m: [['s', 'GlobalSpellGemsLevel', 1], L] },
    { k: ['Amulet'], t: '+3 Nahkampfstufen und Leben', m: [['s', 'GlobalMeleeSkillGemLevel', 1], L] },
    { k: ['Amulet'], t: '+3 Projektilstufen und Leben', m: [['s', 'GlobalProjectileSkillGemLevel', 1], L] },
    { k: ['Amulet'], t: '+3 Kreaturenstufen und Wille', m: [['s', 'GlobalMinionSpellSkillGemLevel', 1], ['p', 'IncreasedSpirit', 3]] },
    { k: ['Amulet'], t: 'Wille, Leben, alle Attribute', m: [['p', 'IncreasedSpirit', 3], L, ['s', 'AllAttributes', 3]] },
    { k: ['Belt'], t: 'Leben und zwei Widerstände', m: [L, FE, KA] },
    { k: ['Belt'], t: 'Leben, Stärke, Chaoswiderstand', m: [L, ['s', 'Strength', 3], CH] },
    { k: ['TowerShield', 'Targe', 'CrestShield', 'Buckler'], t: 'Leben und zwei Widerstände', m: [L, FE, KA] },
    { k: ['TowerShield', 'Targe', 'CrestShield', 'Buckler'], t: 'Block, Leben, maximaler Widerstand', m: [['p', 'LocalBlockChance', 2], L, ['s', 'MaximumElementalResistance', 2]] },
    { k: EIN.concat(ZWEI), t: 'Physischer Schaden und Tempo', m: [PHYS, ['p', 'LocalAddedPhysicalDamage', 3], APS] },
    { k: EIN.concat(ZWEI), t: 'Elementar: Blitz, Schaden, Tempo', m: [['p', 'LocalAddedLightningDamage', 3], ['p', 'WeaponElementalDamage', 3], APS] },
    { k: EIN.concat(ZWEI), t: 'Physisch mit kritischen Treffern', m: [PHYS, ['s', 'LocalIncreasedCriticalStrikeChance', 3], ['s', 'LocalCriticalMultiplier', 3]] },
    { k: ['Two Hand Mace', 'Two Hand Sword', 'Warstaff', 'One Hand Mace', 'One Hand Sword'], t: '+Nahkampfstufen und Schaden', m: [['s', 'GlobalMeleeSkillGemLevel', 2], PHYS] },
    { k: ['Bow', 'Crossbow'], t: '+Projektilstufen und Schaden', m: [['s', 'GlobalProjectileSkillGemLevel', 2], PHYS] },
    { k: ['Wand'], t: 'Zauberschaden und Tempo', m: [['p', 'MoreSpellDamageOnWeapon', 3], ['s', 'IncreasedCastSpeed', 3]] },
    { k: ['Wand'], t: 'Zauberschaden, Tempo, kritisch', m: [['p', 'MoreSpellDamageOnWeapon', 3], ['s', 'IncreasedCastSpeed', 3], ['s', 'SpellCriticalStrikeChance', 3]] },
    { k: ['Staff'], t: '+Zauberstufen und Schaden', m: [['p', 'GlobalSpellGemsLevel', 2], ['p', 'MoreSpellDamageOnTwoHandWeapon', 3]] },
    { k: ['Staff'], t: 'Zauberschaden und Tempo', m: [['p', 'MoreSpellDamageOnTwoHandWeapon', 3], ['s', 'IncreasedCastSpeed', 3]] },
    { k: ['Sceptre'], t: 'Wille und Schaden für Verbündete', m: [['p', 'LocalIncreasedSpiritPercent', 3], ['p', 'NearbyAlliesAllDamage', 3]] },
    { k: ['Sceptre'], t: 'Wille und Kreaturenleben', m: [['p', 'LocalIncreasedSpiritPercent', 3], ['s', 'MinionLife', 3]] },
    { k: ['Focus'], t: 'Zaubertempo und Schaden', m: [['p', 'MoreSpellDamageOnFocus', 3], ['s', 'IncreasedCastSpeed', 3]] },
    { k: ['Quiver'], t: 'Schaden, Tempo, Projektil', m: [['p', 'DamageWithBows', 3], ['s', 'IncreasedAttackSpeed', 2], ['s', 'AdditionalArrowChance', 2]] },
    { k: ['Quiver'], t: 'Kritisch: Chance und Bonus', m: [['s', 'AttackCriticalStrikeChance', 3], ['s', 'AttackCriticalStrikeMultiplier', 3]] },
    { k: ['LifeFlask', 'ManaFlask'], t: 'Sofort wirken und Füllungen', m: [['p', 'FlaskPartialInstantRecovery', 1], ['s', 'FlaskFillChargesPerMinute', 1]] },
    { k: ['UtilityFlask'], t: 'Wache und Füllungen', m: [['p', 'CharmGuardWhileActive', 2], ['s', 'FlaskFillChargesPerMinute', 1]] },
    { k: ['Jewel'], b: /^Ruby$/, t: 'Physischer und kritischer Schaden', m: [['p', 'JewelPhysicalDamage', 1], ['s', 'JewelCriticalDamage', 1]] },
    { k: ['Jewel'], b: /^Sapphire$/, t: 'Zauberschaden und Zaubertempo', m: [['p', 'JewelSpellDamage', 1], ['s', 'JewelCastSpeed', 1]] },
    { k: ['Jewel'], b: /^Emerald$/, t: 'Projektilschaden und Angriffstempo', m: [['p', 'JewelProjectileDamage', 1], ['s', 'JewelAttackSpeed', 1]] },
  ];

  /* ---------------------------------------------------------------- Kurze Namen für häufige Mods
     Schlüssel: englischer Text mit # statt Zahlen. Alles andere kürzt kurzname() nach Regeln. */
  const KURZ = {
    '+# to maximum Life': 'Leben', '+# to maximum Mana': 'Mana', '+# to Spirit': 'Wille', '+# to maximum Energy Shield': 'Energieschild', '+# to Armour': 'Rüstung', '+# to Evasion Rating': 'Ausweichwert',
    '#% increased maximum Life': 'Leben in %', '#% increased maximum Mana': 'Mana in %', '#% increased Spirit': 'Wille in %', '#% increased maximum Energy Shield': 'Energieschild in %', '#% increased Energy Shield': 'Energieschild in %', '#% increased Armour': 'Rüstung in %', '#% increased Evasion Rating': 'Ausweichwert in %',
    '#% increased Armour and Evasion': 'Rüstung und Ausweichen in %', '#% increased Armour and Energy Shield': 'Rüstung und Energieschild in %', '#% increased Evasion and Energy Shield': 'Ausweichen und Energieschild in %', '#% increased Armour, Evasion and Energy Shield': 'Alle Verteidigungen in %',
    '+#% to Fire Resistance': 'Feuerwiderstand', '+#% to Cold Resistance': 'Kältewiderstand', '+#% to Lightning Resistance': 'Blitzwiderstand', '+#% to Chaos Resistance': 'Chaoswiderstand', '+#% to all Elemental Resistances': 'Alle Elementarwiderstände',
    '+#% to Maximum Fire Resistance': 'Maximaler Feuerwiderstand', '+#% to Maximum Cold Resistance': 'Maximaler Kältewiderstand', '+#% to Maximum Lightning Resistance': 'Maximaler Blitzwiderstand', '+#% to Maximum Chaos Resistance': 'Maximaler Chaoswiderstand', '+#% to all Maximum Elemental Resistances': 'Alle maximalen Elementarwiderstände',
    '+# to Strength': 'Stärke', '+# to Dexterity': 'Geschick', '+# to Intelligence': 'Intelligenz', '+# to all Attributes': 'Alle Attribute', '#% reduced Attribute Requirements': 'Weniger Anforderungen',
    '#% increased Movement Speed': 'Lauftempo', '#% increased Attack Speed': 'Angriffstempo', '#% increased Cast Speed': 'Zaubertempo', '#% increased Rarity of Items found': 'Seltenheit', '+# to Accuracy Rating': 'Treffgenauigkeit',
    '#% increased Critical Hit Chance': 'Kritische Trefferchance', '+#% to Critical Hit Chance': 'Kritische Trefferchance', '+#% to Critical Damage Bonus': 'Kritischer Schaden', '#% increased Critical Damage Bonus': 'Kritischer Schaden', '#% increased Critical Hit Chance for Spells': 'Kritische Zaubertreffer', '#% increased Critical Spell Damage Bonus': 'Kritischer Zauberschaden', '#% increased Critical Hit Chance for Attacks': 'Kritische Angriffstreffer', '#% increased Critical Damage Bonus for Attack Damage': 'Kritischer Angriffsschaden',
    '#% increased Physical Damage': 'Physischer Schaden in %', '#% increased Physical Damage / +# to Accuracy Rating': 'Physischer Schaden mit Treffgenauigkeit', '#% more Spell Damage': 'Zauberschaden', '#% increased Spell Damage': 'Zauberschaden', '#% more Spell Damage / +# to maximum Mana': 'Zauberschaden mit Mana', '#% increased Elemental Damage with Attacks': 'Elementarschaden mit Angriffen', '#% increased Damage with Bow Skills': 'Bogenschaden', '#% increased Projectile Speed': 'Projektiltempo',
    'Adds # to # Physical Damage': 'Physischer Schaden', 'Adds # to # Fire Damage': 'Feuerschaden', 'Adds # to # Cold Damage': 'Kälteschaden', 'Adds # to # Lightning Damage': 'Blitzschaden', 'Adds # to # Physical Damage to Attacks': 'Physischer Schaden für Angriffe', 'Adds # to # Fire damage to Attacks': 'Feuerschaden für Angriffe', 'Adds # to # Cold damage to Attacks': 'Kälteschaden für Angriffe', 'Adds # to # Lightning damage to Attacks': 'Blitzschaden für Angriffe',
    'Gain #% of Damage as Extra Fire Damage': 'Extra Feuerschaden', 'Gain #% of Damage as Extra Cold Damage': 'Extra Kälteschaden', 'Gain #% of Damage as Extra Lightning Damage': 'Extra Blitzschaden',
    '+# to Level of all Spell Skills': '+Zauberstufen', '+# to Level of all Melee Skills': '+Nahkampfstufen', '+# to Level of all Projectile Skills': '+Projektilstufen', '+# to Level of all Minion Skills': '+Kreaturenstufen', '+# to Level of all Trap Skills': '+Fallenstufen', '+# to Level of all Fire Spell Skills': '+Feuerzauberstufen', '+# to Level of all Cold Spell Skills': '+Kältezauberstufen', '+# to Level of all Lightning Spell Skills': '+Blitzzauberstufen', '+# to Level of all Chaos Spell Skills': '+Chaoszauberstufen', '+# to Level of all Physical Spell Skills': '+Stufen physischer Zauber',
    '# Life Regeneration per second': 'Lebensregeneration', '#% increased Mana Regeneration Rate': 'Manaregeneration', 'Gain # Life per enemy killed': 'Leben je Kill', 'Gain # Mana per enemy killed': 'Mana je Kill', 'Leeches #% of Physical Damage as Life': 'Lebensraub', 'Leeches #% of Physical Damage as Mana': 'Manaraub', 'Leech #% of Physical Attack Damage as Life': 'Lebensraub', 'Leech #% of Physical Attack Damage as Mana': 'Manaraub', 'Grants # Life per Enemy Hit': 'Leben je Treffer', 'Gain # Life per Enemy Hit with Attacks': 'Leben je Treffer',
    '+# to Stun Threshold': 'Betäubungsschwelle', '#% increased Light Radius / +# to Accuracy Rating': 'Lichtradius mit Treffgenauigkeit', '#% increased Light Radius / #% increased Mana Regeneration Rate': 'Lichtradius mit Manaregeneration', '#% increased Block chance': 'Blockchance', '# to # Physical Thorns damage': 'Dornenschaden', '+#% of Armour also applies to Elemental Damage': 'Rüstung gegen Elementarschaden', 'Gain Deflection Rating equal to #% of Evasion Rating': 'Abwendungswert', '#% increased Energy Shield Recharge Rate': 'Energieschild-Aufladung',
    'Bow Attacks have +#% Surpassing chance to fire an additional Projectile': 'Zusätzliches Projektil', '#% chance for Spell Skills to fire # additional Projectiles': 'Zusätzliche Zauberprojektile', 'Allies in your Presence deal #% increased Damage': 'Schaden der Verbündeten', 'Minions have #% increased maximum Life': 'Kreaturenleben',
    '#% increased Charm Charges gained': 'Phiolenfüllungen', '#% increased Flask Charges gained': 'Fläschchenfüllungen',
  };

  /* ---------------------------------------------------------------- Tipps zu einzelnen Währungen („Wofür?“) */
  const TIPP = {
    'Orb of Transmutation': 'Der erste Schritt fast jeder Herstellung: Aus einer weißen Basis wird eine blaue mit einem Mod.',
    'Greater Orb of Transmutation': 'Nur Mods ab Modlevel 44 (oder die beste mögliche Stufe einer Mod-Art). Kostet kaum mehr als die einfache und lohnt sich deshalb fast immer.',
    'Perfect Orb of Transmutation': 'Nur Mods ab Modlevel 70. Lohnt sich, wenn gleich der erste Mod eine Spitzenstufe sein soll.',
    'Orb of Augmentation': 'Gibt einem blauen Gegenstand den zweiten Mod. Ist ein Präfix drauf, kommt ein Suffix – und umgekehrt.',
    'Greater Orb of Augmentation': 'Wie die einfache, aber nur Mods ab Modlevel 44.',
    'Perfect Orb of Augmentation': 'Nur Mods ab Modlevel 70. Teuer – erst nehmen, wenn der erste Mod schon sitzt.',
    'Regal Orb': 'Blau wird gelb, ein Mod kommt dazu, die vorhandenen bleiben. So fängt man mit zwei guten Mods an.',
    'Greater Regal Orb': 'Der neue Mod hat mindestens Modlevel 35.', 'Perfect Regal Orb': 'Der neue Mod hat mindestens Modlevel 50.',
    'Orb of Alchemy': 'Vier zufällige Mods auf einmal. Gut für Karten, Tafeln und billige Versuche. Vorhandene Mods gehen verloren.',
    'Exalted Orb': 'Füllt einen freien Platz mit einem zufälligen Mod. Ist nur noch auf einer Seite Platz, weißt du schon, ob Präfix oder Suffix kommt.',
    'Greater Exalted Orb': 'Der neue Mod hat mindestens Modlevel 35. Meist das beste Verhältnis aus Preis und Wirkung.',
    'Perfect Exalted Orb': 'Der neue Mod hat mindestens Modlevel 50. Nur für fast fertige, wertvolle Gegenstände.',
    'Chaos Orb': 'Tauscht einen zufälligen Mod gegen einen neuen. Trifft auch gute Mods – ohne Omen ist das ein Glücksspiel.',
    'Greater Chaos Orb': 'Wie die einfache, der neue Mod hat mindestens Modlevel 35.', 'Perfect Chaos Orb': 'Wie die einfache, der neue Mod hat mindestens Modlevel 50.',
    'Orb of Annulment': 'Entfernt einen zufälligen Mod. Sinnvoll, wenn mehr schlechte als gute Mods drauf sind – oder mit Seiten-Omen, wenn auf einer Seite nur Schlechtes steht.',
    'Divine Orb': 'Würfelt nur die Zahlen neu, die Stufen bleiben. Ganz zum Schluss benutzen. Außerdem die Währung für teure Handelsgeschäfte.',
    'Fracturing Orb': 'Macht einen zufälligen Mod für immer fest. Braucht mindestens vier Mods, entweihte zählen nicht. Bei vier Mods ist die Chance auf den richtigen 25 %.',
    'Orb of Chance': 'Macht aus einer weißen Basis vielleicht ein Unikat dieser Basis – oder zerstört sie. Nur auf Basen, deren Unikat wertvoll ist.',
    'Vaal Orb': 'Letzter Schritt! Danach lässt sich der Gegenstand mit normalen Währungen nicht mehr verändern. Vier etwa gleich wahrscheinliche Ausgänge: nichts, Mods getauscht, Verzauberung, zusätzliche Fassung.',
    "Hinekora's Lock": 'Zeigt dir das Ergebnis der nächsten Währung, bevor du sie benutzt. Nur für Gegenstände, bei denen ein Fehlschlag sehr teuer wäre.',
    'Mirror of Kalandra': 'Kopiert einen Gegenstand genau. Die Kopie kann nie mehr verändert werden.',
    'Omen of Whittling': 'Die nächste Chaossphäre tauscht den Mod mit dem niedrigsten Modlevel. Prüfe vorher, dass das ein schlechter Mod ist – das Modlevel steht hier unter „Mods“.',
    'Omen of Sinistral Exaltation': 'Links = Präfix. Lohnt sich, wenn auf beiden Seiten Platz ist und du ein Präfix brauchst.', 'Omen of Dextral Exaltation': 'Rechts = Suffix. Lohnt sich, wenn auf beiden Seiten Platz ist und du ein Suffix brauchst.',
    'Omen of Greater Exaltation': 'Zwei Mods mit einer Sphäre. Spart die zweite Sphäre – vor allem bei teuren perfekten.',
    'Omen of Sinistral Erasure': 'Die nächste Chaossphäre entfernt ein Präfix.', 'Omen of Dextral Erasure': 'Die nächste Chaossphäre entfernt ein Suffix.',
    'Omen of Sinistral Annulment': 'Die nächste Annullierung entfernt ein Präfix.', 'Omen of Dextral Annulment': 'Die nächste Annullierung entfernt ein Suffix.',
    'Omen of Light': 'Die nächste Annullierung entfernt genau den entweihten Mod. Danach kannst du noch einmal entweihen.',
    'Omen of Abyssal Echoes': 'Gefällt dir am Seelenbrunnen keiner der drei Vorschläge, darfst du einmal neu würfeln.',
    'Omen of Sinistral Necromancy': 'Der entweihte Mod wird ein Präfix.', 'Omen of Dextral Necromancy': 'Der entweihte Mod wird ein Suffix.',
    'Omen of the Sovereign': 'Garantiert unter den Vorschlägen einen Mod von Ulaman (nur Waffen, Köcher, Schmuck).', 'Omen of the Liege': 'Garantiert unter den Vorschlägen einen Mod von Amanamu (nur Waffen, Köcher, Schmuck).', 'Omen of the Blackblooded': 'Garantiert unter den Vorschlägen einen Mod von Kurgal (nur Waffen, Köcher, Schmuck).',
    'Omen of Sinistral Crystallisation': 'Bei perfekten Essenzen und Legierungen: Es weicht ein Präfix.', 'Omen of Dextral Crystallisation': 'Bei perfekten Essenzen und Legierungen: Es weicht ein Suffix.',
    'Omen of Catalysing Exaltation': 'Verbraucht die Katalysator-Qualität eines Schmuckstücks und macht passende Mods wahrscheinlicher. Wie stark, verrät das Spiel nicht – die App rechnet es deshalb nicht mit.',
    'Omen of Putrefaction': 'Ersetzt alle Mods durch bis zu sechs verdeckte und verdirbt den Gegenstand. Reines Glücksspiel für Basen ohne gute Mods.',
    'Omen of Sanctification': 'Die nächste Göttliche Sphäre verändert alle Werte zufällig (etwa 78 bis 122 %) und sperrt den Gegenstand danach.', 'Omen of the Blessed': 'Die nächste Göttliche Sphäre würfelt nur die impliziten Werte der Basis neu.',
    'Omen of the Ancients': 'Die nächste Sphäre der Möglichkeiten ergibt sicher ein zufälliges Unikat derselben Gegenstandsklasse.', 'Omen of Chance': 'Schützt den Gegenstand bei der nächsten Sphäre der Möglichkeiten vor der Zerstörung.',
    'Blazing Flux': 'Macht aus einem Kälte- oder Blitzwiderstand einen Feuerwiderstand gleicher Stufe. Damit zählt jeder gute Elementarwiderstand als halber Treffer.', 'Chilling Flux': 'Macht aus einem Feuer- oder Blitzwiderstand einen Kältewiderstand gleicher Stufe.',
    'Crackling Flux': 'Macht aus einem Feuer- oder Kältewiderstand einen Blitzwiderstand gleicher Stufe.', 'Void Flux': 'Macht aus einem Elementarwiderstand einen Chaoswiderstand gleicher Stufe. Der billigste Weg zu hohem Chaoswiderstand.',
    'Perfect Flux': 'Hebt die Fertigkeiten, die ein Gegenstand verleiht, auf Stufe 20.',
    'Essence of the Abyss': 'Hinterlässt eine Markierung, die der nächste Knochen ersetzt – so bestimmst du den Platz für den entweihten Mod.', 'Essence of the Breach': 'Bis zu 20 % mehr maximale Qualität. Der Mod kommt sofort brüchig und zählt als hergestellt.',
    "Astrid's Creativity": 'Erlaubt einen zweiten hergestellten Mod, solange sie eingesetzt ist.',
    "Architect's Orb": 'Für schon verderbte Gegenstände: ein zweiter Versuch, der sie auch zerstören kann.',
    "Artificer's Orb": 'Fügt eine Fassung hinzu: Körperrüstungen und Zweihandwaffen haben bis zu zwei, andere Waffen und Rüstungen eine.',
    "Blacksmith's Whetstone": 'Qualität für Kampfwaffen, bis 20 %.', "Armourer's Scrap": 'Qualität für Rüstungen, bis 20 %.', "Arcanist's Etcher": 'Qualität für Zauberstäbe, Stäbe und Zepter, bis 20 %.', "Glassblower's Bauble": 'Qualität für Fläschchen und Phiolen.', "Gemcutter's Prism": 'Qualität für Fertigkeitengemmen.',
    'Altered Collarbone': 'Wie ein normales Schlüsselbein, dazu mit Chance auf Riss-Mods, die es sonst nur durch Risse gibt.',
    Verisium: 'Am Verisium-Amboss wird aus vielen Basen eine runengeschmiedete. Sie bekommt Runenschutz, ab etwa Level 55 dafür weniger Rüstung, Ausweichwert oder Energieschild. Spieler berichten, dass brüchige Mods dabei ihren Schutz verlieren können – schmiede deshalb vor dem Craften.',
  };
  const TIPP_ART = [
    [/^(Lesser|Greater) Essence|^Essence of (?!the (Abyss|Breach)|Delirium|Horror|Hysteria|Insanity|the Sanguar)/, 'Macht aus einem magischen Gegenstand einen seltenen und setzt den Mod garantiert dazu. Die vorhandenen Mods bleiben – also erst einen guten ersten Mod suchen, dann die Essenz.'],
    [/^Perfect Essence|^Essence of (Delirium|Horror|Hysteria|Insanity)/, 'Ersetzt auf einem seltenen Gegenstand einen zufälligen Mod durch diesen. Nur ein hergestellter Mod je Gegenstand.'],
    [/Alloy$/, 'Ersetzt auf einem seltenen Gegenstand einen zufälligen Mod durch den garantierten. Zählt als hergestellter Mod – davon ist nur einer erlaubt.'],
    [/^Gnawed (Rib|Jawbone|Collarbone)/, 'Billiges Entweihen, aber nur bis Itemlevel 64.'], [/^Preserved (Rib|Jawbone|Collarbone|Cranium)/, 'Gibt einem seltenen Gegenstand einen verdeckten Mod. Am Seelenbrunnen wählst du einen von drei Vorschlägen – das ist wie drei Versuche mit einer Sphäre. Einmal je Gegenstand.'],
    [/^Ancient (Rib|Jawbone|Collarbone)/, 'Wie die erhaltenen Knochen, aber alle Vorschläge haben mindestens Modlevel 40.'],
    [/^(Crimson|Sanguine|Sovereign) Iron|^(Scarlet|Incurable|Undying) Hide|^(Vermilion|Auric|Eternal) Gold|^Raw Bloodstone/, 'Markiert Mods deiner Wahl. An der Umschmiedewerkbank werden sie durch neue, brüchige Mods auf derselben Seite ersetzt. Geht nur einmal je Gegenstand und nicht, wenn schon ein brüchiger Mod drauf ist.'],
    [/^Bloodvial/, 'Ersetzt ein Suffix deiner Wahl durch ein Blutmal: einen starken, brüchigen Sonder-Mod. Eins je Gegenstand, ab Itemlevel 65.'],
    [/^Sanguar (Resin|Thread|Oil)/, 'Wertet einen Mod deiner Wahl an der Umschmiedewerkbank eine Stufe auf. Nur bis Itemlevel 35 – gut für die Kampagne.'],
    [/Catalyst/, 'Qualität für Ringe, Amulette und Juwelen: verstärkt nur Mods der passenden Art.'],
    [/Liquid/, 'Drei davon salben ein Amulett mit einer passiven Fertigkeit (Rezepte unter „Passive“). Auf seltene Juwelen gesetzt, geben sie einen garantierten Mod.'],
    [/^Thaumaturgic Flux/, 'Hebt die Fertigkeiten, die ein Gegenstand verleiht, auf diese Stufe.'],
    [/Orb of Sacrifice$/, 'Für verderbte Gegenstände: verbessert die Verderbnis-Verzauberung und entfernt dafür einen zufälligen Mod.'],
  ];
  const tipp = (n) => TIPP[n] || (TIPP_ART.find(([r]) => r.test(n)) || [, ''])[1];

  /* ---------------------------------------------------------------- Grundlagen */
  const ARTIKEL = [
    { id: 'einstieg', t: 'So funktioniert Craften', k: 'Die Grundidee in zwei Minuten', x: `
<p>Jeder Gegenstand hat eine <b>Basis</b> (zum Beispiel eine Robe) und bis zu sechs zufällige Eigenschaften, die <b>Mods</b>. Craften heißt: Mods hinzufügen, austauschen oder entfernen, bis die richtigen drauf sind.</p>
<ul><li><b>Weiß (normal):</b> keine Mods</li><li><b>Blau (magisch):</b> höchstens ein Präfix und ein Suffix</li><li><b>Gelb (selten):</b> höchstens drei Präfixe und drei Suffixe, Juwelen zwei und zwei</li></ul>
<p>Präfixe sind meist Leben, Verteidigung und Schaden. Suffixe sind meist Widerstände, Attribute, Tempo und kritische Treffer. Die Seite ist wichtig: Ein viertes Präfix passt nie, auch wenn bei den Suffixen noch Platz ist.</p>
<h3>Der übliche Weg</h3>
<ol><li>Weiße Basis mit passendem Itemlevel besorgen.</li><li>{Greater Orb of Transmutation}: blau mit einem Mod. Ist es ein schlechter, {Greater Orb of Augmentation} für den zweiten.</li><li>Kein guter Mod dabei? Weglegen, neue Basis. Basen sind billig, Sphären nicht.</li><li>Guter Mod drauf: {Regal Orb} oder eine Essenz macht den Gegenstand gelb.</li><li>Mit {Exalted Orb} auffüllen, mit Knochen entweihen, Fehler ausbessern.</li></ol>
<p>Welche Reihenfolge für deine Wunsch-Mods am billigsten ist, rechnet dir der Reiter <b>Craften</b> aus.</p>` },
    { id: 'itemlevel', t: 'Itemlevel und Stufen', k: 'Warum T1 nicht überall möglich ist', x: `
<p>Jede Mod-Art hat mehrere Stufen. <b>T1 ist die beste</b>. Jede Stufe hat ein Modlevel, und der Gegenstand braucht mindestens dieses <b>Itemlevel</b>, damit sie erscheinen kann. Für die höchsten Widerstände und das höchste Leben brauchst du zum Beispiel Itemlevel 80 bis 82.</p>
<p>Das Itemlevel hängt vom Gebiet ab, in dem der Gegenstand gefallen ist. Es ändert sich nie. Du siehst es, wenn du im Spiel Alt gedrückt hältst.</p>
<h3>Manchmal ist weniger mehr</h3>
<p>Ein niedrigeres Itemlevel schließt Mods aus, die du nicht willst. Reicht dein Wunsch-Mod schon ab Itemlevel 75, konkurriert er dort mit weniger Stufen als auf 82. Im Plan hilft dir der Knopf <b>Wo kann ich sparen?</b>, das auszuprobieren.</p>
<h3>Größere und perfekte Sphären</h3>
<p>Sie schließen niedrige Stufen aus: {Greater Exalted Orb} gibt nur Mods ab Modlevel 35, {Perfect Exalted Orb} ab 50. Hat eine Mod-Art keine so hohe Stufe, bleibt ihre beste trotzdem möglich.</p>` },
    { id: 'waehrungen', t: 'Die Grundwährungen', k: 'Was welche Sphäre tut', x: `
<ul class="wliste"><li>{Orb of Transmutation} weiß → blau, ein Mod</li><li>{Orb of Augmentation} blau: zweiter Mod</li><li>{Regal Orb} blau → gelb, ein Mod dazu</li><li>{Orb of Alchemy} weiß oder blau → gelb mit vier neuen Mods</li><li>{Exalted Orb} gelb: ein Mod dazu</li><li>{Chaos Orb} gelb: einer weg, einer dazu</li><li>{Orb of Annulment} einer weg</li><li>{Divine Orb} Zahlen neu würfeln</li><li>{Fracturing Orb} ein zufälliger Mod wird fest</li><li>{Vaal Orb} verderben, danach ist Schluss</li></ul>
<p>Transmutation und Mehrung gibt es auch <b>größer</b> (ab Modlevel 44) und <b>perfekt</b> (ab 70). Bei Hoheitlicher, Erhabener und Chaossphäre sind es 35 und 50.</p>` },
    { id: 'omen', t: 'Omen: den Zufall lenken', k: 'Links Präfix, rechts Suffix', x: `
<p>Ein Omen aktivierst du mit Rechtsklick im Inventar. Es wirkt auf die <b>nächste passende</b> Währung und ist danach weg. Mehrere Omen für dieselbe Währung wirken zusammen.</p>
<p>Merkhilfe: <b>linksseitig = Präfix</b>, <b>rechtsseitig = Suffix</b>.</p>
<ul class="wliste"><li>{Omen of Sinistral Exaltation} {Omen of Dextral Exaltation} Erhabene Sphäre: welche Seite dazukommt</li><li>{Omen of Greater Exaltation} Erhabene Sphäre: zwei Mods statt einem</li><li>{Omen of Whittling} Chaossphäre: trifft den Mod mit dem niedrigsten Modlevel</li><li>{Omen of Sinistral Erasure} {Omen of Dextral Erasure} Chaossphäre: welche Seite entfernt wird</li><li>{Omen of Sinistral Annulment} {Omen of Dextral Annulment} Annullierung: welche Seite entfernt wird</li><li>{Omen of Light} Annullierung: nur der entweihte Mod</li></ul>
<p>Ein Seiten-Omen lohnt sich nur, wenn sonst beide Seiten möglich wären. Ist nur noch ein Suffix frei, kommt sowieso ein Suffix.</p>
<p>Einige alte Omen gibt es nicht mehr zu finden, zum Beispiel das homogenisierende. Die App schlägt sie nie vor.</p>` },
    { id: 'essenzen', t: 'Essenzen und Legierungen', k: 'Einen Mod garantiert bekommen', x: `
<p><b>Geringere, normale und größere Essenzen</b> benutzt man auf einem <b>magischen</b> Gegenstand. Er wird selten und bekommt den Mod der Essenz sicher dazu, die alten Mods bleiben. Hast du also schon einen guten Mod auf Blau, macht dir die Essenz den zweiten.</p>
<p><b>Perfekte Essenzen und Legierungen</b> benutzt man auf einem <b>seltenen</b> Gegenstand. Sie werfen einen zufälligen Mod hinaus und setzen ihren hinein. {Omen of Sinistral Crystallisation} und {Omen of Dextral Crystallisation} bestimmen, auf welcher Seite entfernt wird.</p>
<p><b>Flüssige Emotionen</b> wirken genauso, aber nur auf Juwelen.</p>
<h3>Nur einer ist erlaubt</h3>
<p>Alle diese Mods gelten als <b>hergestellt</b>. Je Gegenstand geht nur einer, mit der Rune {Astrid's Creativity} zwei. Überlege also, für welchen Wunsch-Mod du ihn verwendest: am besten für den seltensten.</p>` },
    { id: 'entweihen', t: 'Entweihen am Seelenbrunnen', k: 'Einer aus drei Vorschlägen', x: `
<p>Abgrund-Knochen geben einem <b>seltenen</b> Gegenstand einen verdeckten Mod. Am Seelenbrunnen enthüllst du ihn und <b>wählst einen von drei Vorschlägen</b>. Das ist fast so gut wie drei Erhabene Sphären auf einmal. Manche Mods gibt es nur so.</p>
<ul><li>Rüstungen: Rippe – Waffen und Köcher: Kieferknochen – Schmuck: Schlüsselbein – Juwelen: Hirnschale</li><li>Angenagt: nur bis Itemlevel 64. Uralt: mindestens Modlevel 40.</li><li>Nur <b>ein</b> entweihter Mod je Gegenstand.</li><li>Ist kein Platz frei, fliegt vorher ein zufälliger Mod hinaus.</li></ul>
<h3>Mit Omen</h3>
<ul class="wliste"><li>{Omen of Sinistral Necromancy} {Omen of Dextral Necromancy} Seite bestimmen</li><li>{Omen of Abyssal Echoes} einmal neu würfeln</li><li>{Omen of the Sovereign} {Omen of the Liege} {Omen of the Blackblooded} ein Mod von Ulaman, Amanamu oder Kurgal sicher dabei</li></ul>
<p>Falsch gewählt? {Orb of Annulment} mit {Omen of Light} entfernt genau diesen Mod, danach kannst du erneut entweihen.</p>
<p>Wichtig: Nimm nie einen Wunsch-Mod in <b>zu niedriger Stufe</b>. Er blockiert den Platz für die gute Stufe.</p>` },
    { id: 'bruechig', t: 'Brüchig: einen Mod festnageln', k: 'Wann sich das lohnt', x: `
<p>Ein <b>brüchiger</b> Mod kann nie mehr entfernt oder verändert werden. Danach kannst du mit Chaossphären und Annullierungen arbeiten, ohne ihn zu verlieren.</p>
<p>{Fracturing Orb} trifft einen <b>zufälligen</b> Mod und braucht mindestens vier, die brüchig werden können. Entweihte zählen nicht. Bei genau vier Mods ist die Chance 25 %. Trifft sie den falschen, ist der Gegenstand für dein Ziel meist verloren.</p>
<p>Es lohnt sich vor allem, wenn ein Mod sehr selten ist und du danach noch viele Versuche für den Rest brauchst.</p>` },
    { id: 'fluss', t: 'Flussmittel: Widerstände umwandeln', k: 'Der wichtigste Spartrick', x: `
<p>Seit Version 1.0 lassen sich Widerstände umwandeln. Die <b>Stufe bleibt gleich</b>, nur die Art ändert sich.</p>
<ul class="wliste"><li>{Blazing Flux} Kälte oder Blitz → Feuer</li><li>{Chilling Flux} Feuer oder Blitz → Kälte</li><li>{Crackling Flux} Feuer oder Kälte → Blitz</li><li>{Void Flux} Feuer, Kälte oder Blitz → Chaos</li></ul>
<p>Brauchst du hohen Feuerwiderstand, ist also auch hoher Kälte- oder Blitzwiderstand ein Treffer. Das verdreifacht deine Chance.</p>
<h3>Vorsicht bei mehreren Widerständen</h3>
<p>Das Flussmittel nimmt <b>einen zufälligen</b> passenden Widerstand. Sind schon zwei drauf, kann es den falschen treffen. Hat der Gegenstand den Ziel-Widerstand schon, geht es gar nicht.</p>` },
    { id: 'schmiedespuren', t: 'Schmiedespuren und Blutviolen', k: 'Mods an der Umschmiedewerkbank ersetzen', x: `
<p>Mit <b>Schmiedespuren</b> markierst du Mods, die weg sollen. An der Umschmiedewerkbank werden sie durch neue zufällige Mods auf derselben Seite ersetzt. Die neuen sind <b>brüchig</b>, bleiben also für immer. Die Werkbank bekommst du in Akt 1 über eine Aufgabe von Varric.</p>
<ul><li>Waffen und Köcher: {Crimson Iron} (bis Itemlevel 64), {Sanguine Iron} (Mods ab 35), {Sovereign Iron} (ab 50)</li><li>Rüstungen und Gürtel: {Scarlet Hide}, {Incurable Hide}, {Undying Hide}</li><li>Amulette und Ringe: {Vermilion Gold}, {Auric Gold}, {Eternal Gold}</li><li>Juwelen: {Raw Bloodstone}</li></ul>
<p>Das geht nur <b>einmal je Gegenstand</b> und nicht, wenn schon ein brüchiger Mod drauf ist. Es ist also der allerletzte Versuch: gut für Gegenstände mit ein oder zwei schlechten Mods. Der Planer rechnet Schmiedespuren nicht mit ein, im Übungs-Simulator kannst du sie ausprobieren.</p>
<p><b>Blutviolen</b> ersetzen ein Suffix deiner Wahl durch ein Blutmal, einen besonders starken Mod. Ab Itemlevel 65, eins je Gegenstand.</p>` },
    { id: 'veredeln', t: 'Qualität, Fassungen, Runen', k: 'Was am Ende noch dazugehört', x: `
<ul><li><b>Qualität</b> bis 20 %: {Blacksmith's Whetstone} für Waffen, {Armourer's Scrap} für Rüstungen, {Arcanist's Etcher} für Zauberwaffen, Katalysatoren für Schmuck.</li><li><b>Fassungen</b>: {Artificer's Orb}. Körperrüstungen und Zweihandwaffen bis zwei, andere Waffen und Rüstungen eine. Schmuck hat keine.</li><li><b>Runen, Seelenkerne und Götzen</b> kommen in die Fassungen. Damit gleichst du fehlende Widerstände billig aus.</li><li><b>Themen-Runen</b> wie {Thrud's Might} erlauben zusätzliche Mods, solange sie eingesetzt sind. Setze sie <b>vor</b> dem Craften ein.</li><li><b>Salbung</b>: Drei flüssige Emotionen geben einem Amulett eine passive Fertigkeit.</li><li><b>Runenschmieden</b>: Am Verisium-Amboss bekommt eine Basis Runenschutz, ab etwa Level 55 im Tausch gegen etwas Rüstung, Ausweichwert oder Energieschild. Am besten vor dem Craften.</li></ul>
<p>{Divine Orb} würfelt ganz zum Schluss die Zahlen neu.</p>` },
    { id: 'verderben', t: 'Verderben mit der Vaalsphäre', k: 'Alles oder nichts', x: `
<p>{Vaal Orb} kommt immer <b>zuletzt</b>, danach wirken normale Währungen nicht mehr. Vier Ausgänge, etwa gleich wahrscheinlich:</p>
<ul><li>es passiert nichts weiter</li><li>ein bis drei Mods werden durch zufällige ersetzt</li><li>eine Verderbnis-Verzauberung kommt dazu</li><li>eine zusätzliche Fassung (nicht bei Schmuck)</li></ul>
<p>Rechne mit einem Viertel Verlust. Mach es nur, wenn du dir einen zweiten Gegenstand leisten kannst oder das Ergebnis egal ist.</p>` },
    { id: 'besonderes', t: 'Juwelen, Fläschchen, Phiolen', k: 'Was hier anders ist', x: `
<ul><li><b>Juwelen</b> haben höchstens zwei Präfixe und zwei Suffixe. Entweihen geht mit {Preserved Cranium}, garantierte Mods kommen von flüssigen Emotionen.</li><li><b>Fläschchen und Phiolen</b> werden höchstens magisch: ein Präfix, ein Suffix. Also {Orb of Transmutation}, {Orb of Augmentation}, notfalls {Orb of Annulment}.</li><li><b>Wegsteine</b> bekommen ihre Mods wie andere seltene Gegenstände. Mehr Mods bedeuten mehr Beute und mehr Gefahr.</li></ul>
<p>Für diese Gegenstände kennt die Community keine Mod-Gewichte. Die App nimmt an, dass alle Mods gleich wahrscheinlich sind, und schreibt „geschätzt“ dazu.</p>` },
    { id: 'tipps', t: 'Spartipps und typische Fehler', k: 'Damit du nicht unnötig zahlst', x: `
<ul><li><b>Erst den Handel ansehen.</b> Zwei oder drei gute Mods sind fertig gekauft oft billiger als selbst gemacht. Craften lohnt sich bei seltenen Kombinationen.</li><li><b>Früh aufgeben.</b> Eine blaue Basis ohne guten Mod kostet weniger als ihre Rettung.</li><li><b>Niedrige Stufen blockieren.</b> Ein Wunsch-Mod in schlechter Stufe verhindert, dass der gute kommt.</li><li><b>Den seltensten Mod zuerst.</b> Häufige Mods kommen später fast von selbst dazu.</li><li><b>Den hergestellten Mod aufheben</b> für das, was sonst am schwersten zu bekommen ist.</li><li><b>Omen nur, wenn sie etwas ändern.</b> Ist nur eine Seite frei, ist das Seiten-Omen verschenkt.</li><li><b>Vor {Vaal Orb} fertig werden:</b> Qualität, Fassungen, Werte.</li></ul>` },
    { id: 'rechnung', t: 'So rechnet diese App', k: 'Was sicher ist und was geschätzt', x: `
<p>Der Planer betrachtet jeden möglichen Zwischenstand deines Gegenstands und sucht für jeden die Währung, die im Schnitt am billigsten ans Ziel führt. Auch „weglegen und neu anfangen“ ist eine Möglichkeit. Danach spielt ein Simulator mit den echten Regeln den Plan tausendfach durch. <b>Daher kommen die angezeigten Kosten.</b></p>
<h3>Geschätzt</h3>
<ul><li><b>Mod-Chancen:</b> Das Spiel verrät sie nicht. Die App benutzt die Werte der Community-Seite PoE2DB. Bei Rüstungen und Schmuck sind sie recht genau, bei Schwertern, Stäben, Zauberstäben und Fallen können sie 10 bis 20 % danebenliegen.</li><li><b>Preise:</b> Richtwerte vom 26.12.2026. Trage unter <b>Mehr → Preise</b> ein, was die Währungen heute kosten, dann rechnet die App damit.</li><li><b>Seelenbrunnen:</b> Wie oft Mods kommen, die es nur dort gibt, ist geschätzt (18 % je Vorschlag).</li></ul>
<h3>Nicht eingerechnet</h3>
<p>Schmiedespuren, das katalysierende Omen, Hinekoras Locke und der Verkaufswert misslungener Gegenstände.</p>` },
  ];

  W.POE2T = { VORLAGEN, KURZ, TIPP, tipp, ARTIKEL };
})(typeof globalThis !== 'undefined' ? globalThis : self);
