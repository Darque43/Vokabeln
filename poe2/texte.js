/* PoE2 Forge – eigene Texte: beliebte Mod-Kombinationen, Tipps zu Währungen und die Grundlagen-Artikel.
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
    { k: ['Boots'], t: 'Speed, life, resistance', m: [['p', 'MovementVelocity', 2], L, FE] },
    { k: ['Boots'], t: 'Speed and two resistances', m: [['p', 'MovementVelocity', 2], FE, KA] },
    { k: RSTG, t: 'Life and two resistances', m: [L, FE, KA] },
    { k: ['Body Armour', 'Helmet'], ar: /^S$/, t: 'Life, armour, resistance', m: [L, RUE, FE] },
    { k: ['Body Armour', 'Helmet'], ar: /^G$/, t: 'Life, evasion, resistance', m: [L, AUS, FE] },
    { k: RSTG.concat('Focus'), ar: /^I$/, t: 'Lots of energy shield', m: [ES, ESP] },
    { k: RSTG, ar: /^I$/, t: 'Life, energy shield, resistance', m: [L, ES, FE] },
    { k: ['Body Armour'], t: 'Spirit and life', m: [['p', 'IncreasedSpirit', 3], L] },
    { k: ['Helmet'], t: 'Minions: +levels and life', m: [['s', 'GlobalMinionSpellSkillGemLevel', 2], L] },
    { k: ['Helmet', 'Gloves', 'Boots', 'Ring', 'Amulet'], t: 'Item rarity and life', m: [['s', 'ItemFoundRarityIncrease', 2], L] },
    { k: ['Gloves'], t: 'Attack: speed, damage, life', m: [['s', 'IncreasedAttackSpeed', 2], ['p', 'AddedPhysicalDamage', 3], L] },
    { k: ['Gloves'], t: '+Melee levels and speed', m: [['s', 'GlobalMeleeSkillGemLevel', 2], ['s', 'IncreasedAttackSpeed', 2]] },
    { k: ['Ring'], t: 'Life and two resistances', m: [L, FE, KA] },
    { k: ['Ring'], t: 'Caster: speed, mana, resistance', m: [['s', 'CastSpeedJewellery', 3], ['p', 'IncreasedMana', 3], FE] },
    { k: ['Ring'], t: 'Attack: damage, life, resistance', m: [['p', 'AddedPhysicalDamage', 3], L, FE] },
    { k: ['Ring'], t: 'All resistances and chaos', m: [['s', 'AllResistances', 2], CH] },
    { k: ['Amulet'], t: '+3 spell levels and life', m: [['s', 'GlobalSpellGemsLevel', 1], L] },
    { k: ['Amulet'], t: '+3 melee levels and life', m: [['s', 'GlobalMeleeSkillGemLevel', 1], L] },
    { k: ['Amulet'], t: '+3 projectile levels and life', m: [['s', 'GlobalProjectileSkillGemLevel', 1], L] },
    { k: ['Amulet'], t: '+3 minion levels and spirit', m: [['s', 'GlobalMinionSpellSkillGemLevel', 1], ['p', 'IncreasedSpirit', 3]] },
    { k: ['Amulet'], t: 'Spirit, life, all attributes', m: [['p', 'IncreasedSpirit', 3], L, ['s', 'AllAttributes', 3]] },
    { k: ['Belt'], t: 'Life and two resistances', m: [L, FE, KA] },
    { k: ['Belt'], t: 'Life, strength, chaos resistance', m: [L, ['s', 'Strength', 3], CH] },
    { k: ['TowerShield', 'Targe', 'CrestShield', 'Buckler'], t: 'Life and two resistances', m: [L, FE, KA] },
    { k: ['TowerShield', 'Targe', 'CrestShield', 'Buckler'], t: 'Block, life, max resistance', m: [['p', 'LocalBlockChance', 2], L, ['s', 'MaximumElementalResistance', 2]] },
    { k: EIN.concat(ZWEI), t: 'Physical damage and speed', m: [PHYS, ['p', 'LocalAddedPhysicalDamage', 3], APS] },
    { k: EIN.concat(ZWEI), t: 'Elemental: lightning, damage, speed', m: [['p', 'LocalAddedLightningDamage', 3], ['p', 'WeaponElementalDamage', 3], APS] },
    { k: EIN.concat(ZWEI), t: 'Physical with crit', m: [PHYS, ['s', 'LocalIncreasedCriticalStrikeChance', 3], ['s', 'LocalCriticalMultiplier', 3]] },
    { k: ['Two Hand Mace', 'Two Hand Sword', 'Warstaff', 'One Hand Mace', 'One Hand Sword'], t: '+Melee levels and damage', m: [['s', 'GlobalMeleeSkillGemLevel', 2], PHYS] },
    { k: ['Bow', 'Crossbow'], t: '+Projectile levels and damage', m: [['s', 'GlobalProjectileSkillGemLevel', 2], PHYS] },
    { k: ['Wand'], t: 'Spell damage and speed', m: [['p', 'MoreSpellDamageOnWeapon', 3], ['s', 'IncreasedCastSpeed', 3]] },
    { k: ['Wand'], t: 'Spell damage, speed, crit', m: [['p', 'MoreSpellDamageOnWeapon', 3], ['s', 'IncreasedCastSpeed', 3], ['s', 'SpellCriticalStrikeChance', 3]] },
    { k: ['Staff'], t: '+Spell levels and damage', m: [['p', 'GlobalSpellGemsLevel', 2], ['p', 'MoreSpellDamageOnTwoHandWeapon', 3]] },
    { k: ['Staff'], t: 'Spell damage and speed', m: [['p', 'MoreSpellDamageOnTwoHandWeapon', 3], ['s', 'IncreasedCastSpeed', 3]] },
    { k: ['Sceptre'], t: 'Spirit and ally damage', m: [['p', 'LocalIncreasedSpiritPercent', 3], ['p', 'NearbyAlliesAllDamage', 3]] },
    { k: ['Sceptre'], t: 'Spirit and minion life', m: [['p', 'LocalIncreasedSpiritPercent', 3], ['s', 'MinionLife', 3]] },
    { k: ['Focus'], t: 'Cast speed and damage', m: [['p', 'MoreSpellDamageOnFocus', 3], ['s', 'IncreasedCastSpeed', 3]] },
    { k: ['Quiver'], t: 'Damage, speed, extra projectile', m: [['p', 'DamageWithBows', 3], ['s', 'IncreasedAttackSpeed', 2], ['s', 'AdditionalArrowChance', 2]] },
    { k: ['Quiver'], t: 'Crit: chance and damage', m: [['s', 'AttackCriticalStrikeChance', 3], ['s', 'AttackCriticalStrikeMultiplier', 3]] },
    { k: ['LifeFlask', 'ManaFlask'], t: 'Instant recovery and charges', m: [['p', 'FlaskPartialInstantRecovery', 1], ['s', 'FlaskFillChargesPerMinute', 1]] },
    { k: ['UtilityFlask'], t: 'Guard and charges', m: [['p', 'CharmGuardWhileActive', 2], ['s', 'FlaskFillChargesPerMinute', 1]] },
    { k: ['Jewel'], b: /^Ruby$/, t: 'Physical and crit damage', m: [['p', 'JewelPhysicalDamage', 1], ['s', 'JewelCriticalDamage', 1]] },
    { k: ['Jewel'], b: /^Sapphire$/, t: 'Spell damage and cast speed', m: [['p', 'JewelSpellDamage', 1], ['s', 'JewelCastSpeed', 1]] },
    { k: ['Jewel'], b: /^Emerald$/, t: 'Projectile damage and attack speed', m: [['p', 'JewelProjectileDamage', 1], ['s', 'JewelAttackSpeed', 1]] },
  ];

  /* ---------------------------------------------------------------- Kurze Namen für häufige Mods
     Schlüssel: englischer Text mit # statt Zahlen. Alles andere kürzt kurzname() nach Regeln. */
  const KURZ = {
    '+# to maximum Life': 'Life', '+# to maximum Mana': 'Mana', '+# to Spirit': 'Spirit', '+# to maximum Energy Shield': 'Energy Shield', '+# to Armour': 'Armour', '+# to Evasion Rating': 'Evasion',
    '#% increased maximum Life': '% Life', '#% increased maximum Mana': '% Mana', '#% increased Spirit': '% Spirit', '#% increased maximum Energy Shield': '% Energy Shield', '#% increased Energy Shield': '% Energy Shield', '#% increased Armour': '% Armour', '#% increased Evasion Rating': '% Evasion',
    '#% increased Armour and Evasion': '% Armour & Evasion', '#% increased Armour and Energy Shield': '% Armour & Energy Shield', '#% increased Evasion and Energy Shield': '% Evasion & Energy Shield', '#% increased Armour, Evasion and Energy Shield': '% all Defences',
    '+#% to all Elemental Resistances': 'All Elemental Resistances', '+#% to Maximum Fire Resistance': 'Max Fire Resistance', '+#% to Maximum Cold Resistance': 'Max Cold Resistance', '+#% to Maximum Lightning Resistance': 'Max Lightning Resistance', '+#% to Maximum Chaos Resistance': 'Max Chaos Resistance', '+#% to all Maximum Elemental Resistances': 'Max Elemental Resistances',
    '+# to all Attributes': 'All Attributes', '#% reduced Attribute Requirements': 'Reduced Requirements', '#% increased Rarity of Items found': 'Item Rarity', '+# to Accuracy Rating': 'Accuracy',
    '#% increased Critical Hit Chance': 'Crit Chance', '+#% to Critical Hit Chance': 'Crit Chance', '+#% to Critical Damage Bonus': 'Crit Damage', '#% increased Critical Damage Bonus': 'Crit Damage', '#% increased Critical Hit Chance for Spells': 'Spell Crit Chance', '#% increased Critical Spell Damage Bonus': 'Spell Crit Damage', '#% increased Critical Hit Chance for Attacks': 'Attack Crit Chance', '#% increased Critical Damage Bonus for Attack Damage': 'Attack Crit Damage',
    '#% increased Physical Damage': '% Physical Damage', '#% increased Physical Damage / +# to Accuracy Rating': '% Physical Damage + Accuracy', '#% more Spell Damage / +# to maximum Mana': 'Spell Damage + Mana', '#% increased Elemental Damage with Attacks': 'Elemental Attack Damage', '#% increased Damage with Bow Skills': 'Bow Damage',
    'Gain #% of Damage as Extra Fire Damage': 'Extra Fire Damage', 'Gain #% of Damage as Extra Cold Damage': 'Extra Cold Damage', 'Gain #% of Damage as Extra Lightning Damage': 'Extra Lightning Damage',
    '+# to Level of all Spell Skills': '+Spell Levels', '+# to Level of all Melee Skills': '+Melee Levels', '+# to Level of all Projectile Skills': '+Projectile Levels', '+# to Level of all Minion Skills': '+Minion Levels', '+# to Level of all Trap Skills': '+Trap Levels', '+# to Level of all Fire Spell Skills': '+Fire Spell Levels', '+# to Level of all Cold Spell Skills': '+Cold Spell Levels', '+# to Level of all Lightning Spell Skills': '+Lightning Spell Levels', '+# to Level of all Chaos Spell Skills': '+Chaos Spell Levels', '+# to Level of all Physical Spell Skills': '+Physical Spell Levels',
    '# Life Regeneration per second': 'Life Regeneration', '#% increased Mana Regeneration Rate': 'Mana Regeneration', 'Gain # Life per enemy killed': 'Life on Kill', 'Gain # Mana per enemy killed': 'Mana on Kill', 'Grants # Life per Enemy Hit': 'Life on Hit', 'Gain # Life per Enemy Hit with Attacks': 'Life on Hit',
    '#% increased Light Radius / +# to Accuracy Rating': 'Light Radius + Accuracy', '#% increased Light Radius / #% increased Mana Regeneration Rate': 'Light Radius + Mana Regeneration', '#% increased Block chance': 'Block Chance', '# to # Physical Thorns damage': 'Thorns Damage', '+#% of Armour also applies to Elemental Damage': 'Armour vs Elemental Damage', 'Gain Deflection Rating equal to #% of Evasion Rating': 'Deflection', '#% increased Energy Shield Recharge Rate': 'Energy Shield Recharge',
    'Bow Attacks have +#% Surpassing chance to fire an additional Projectile': 'Additional Projectile', '#% chance for Spell Skills to fire # additional Projectiles': 'Additional Spell Projectiles', 'Allies in your Presence deal #% increased Damage': 'Ally Damage', 'Minions have #% increased maximum Life': 'Minion Life',
    '#% of Damage taken Recouped as Life': 'Life Recoup', '#% of Damage taken Recouped as Mana': 'Mana Recoup', 'Hits against you have #% reduced Critical Damage Bonus': 'Less Crit Damage taken', '#% of Damage is taken from Mana before Life': 'Damage taken from Mana first', '#% increased Magnitude of Damaging Ailments you inflict with Critical Hits': 'Damaging Ailments from Crits', 'Projectiles have #% chance to Chain an additional time from terrain': 'Projectiles Chain from terrain', 'Projectiles have #% chance for an additional Projectile when Forking': 'Additional Projectile when Forking',
    '#% increased Charm Charges gained': 'Charm Charges', '#% increased Flask Charges gained': 'Flask Charges',
  };
  /* Deutsche Kurznamen: nirgends zu sehen, aber das Wunschfeld versteht sie weiter („Lauftempo“, „Alle Verteidigungen“). */
  const KURZDE = {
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
    'Orb of Transmutation': 'The first step of almost every craft: a white base becomes blue with one mod.',
    'Greater Orb of Transmutation': 'Only mods of mod level 44 or higher (or the best tier a mod type can have). Barely costs more than the basic one, so it is nearly always worth it.',
    'Perfect Orb of Transmutation': 'Only mods of mod level 70 or higher. Worth it when the very first mod has to be a top tier.',
    'Orb of Augmentation': 'Gives a blue item its second mod. If it has a prefix you get a suffix, and the other way round.',
    'Greater Orb of Augmentation': 'Like the basic one, but only mods of mod level 44 or higher.',
    'Perfect Orb of Augmentation': 'Only mods of mod level 70 or higher. Expensive, so only use it once the first mod is right.',
    'Regal Orb': 'Blue becomes yellow. One mod is added and the existing ones stay, so you can start with two good mods.',
    'Greater Regal Orb': 'The new mod has mod level 35 or higher.', 'Perfect Regal Orb': 'The new mod has mod level 50 or higher.',
    'Orb of Alchemy': 'Four random mods at once. Good for waystones, tablets and cheap tries. Existing mods are lost.',
    'Exalted Orb': 'Fills a free slot with a random mod. If only one side has room, you already know whether a prefix or a suffix is coming.',
    'Greater Exalted Orb': 'The new mod has mod level 35 or higher. Usually the best value for money.',
    'Perfect Exalted Orb': 'The new mod has mod level 50 or higher. Only for valuable items that are almost done.',
    'Chaos Orb': 'Swaps one random mod for a new one. It can hit good mods too, so without an omen it is a gamble.',
    'Greater Chaos Orb': 'Like the basic one, but the new mod has mod level 35 or higher.', 'Perfect Chaos Orb': 'Like the basic one, but the new mod has mod level 50 or higher.',
    'Orb of Annulment': 'Removes one random mod. Makes sense when there are more bad mods than good ones, or with a side omen when one side only has bad mods.',
    'Divine Orb': 'Only rerolls the numbers, the tiers stay. Use it at the very end. It is also the currency for expensive trades.',
    'Fracturing Orb': 'Locks one random mod for good. Needs at least four mods, desecrated ones do not count. With four mods the chance to hit the right one is 25%.',
    'Orb of Chance': 'May turn a white base into a unique of that base, or destroy it. Only use it on bases whose unique is valuable.',
    'Vaal Orb': 'The last step! Afterwards normal currency no longer works on the item. Four outcomes, about equally likely: nothing, mods swapped, an enchantment, an extra socket.',
    "Hinekora's Lock": 'Shows you the result of the next currency before you use it. Only for items where a miss would be very expensive.',
    'Mirror of Kalandra': 'Makes an exact copy of an item. The copy can never be changed again.',
    'Omen of Whittling': 'Your next Chaos Orb swaps the mod with the lowest mod level. Check first that this is a bad mod. You find mod levels here under “Mods”.',
    'Omen of Sinistral Exaltation': 'Sinistral = left = prefix. Worth it when both sides have room and you need a prefix.', 'Omen of Dextral Exaltation': 'Dextral = right = suffix. Worth it when both sides have room and you need a suffix.',
    'Omen of Greater Exaltation': 'Two mods with one orb. Saves the second orb, which matters most with expensive perfect ones.',
    'Omen of Sinistral Erasure': 'Your next Chaos Orb removes a prefix.', 'Omen of Dextral Erasure': 'Your next Chaos Orb removes a suffix.',
    'Omen of Sinistral Annulment': 'Your next Orb of Annulment removes a prefix.', 'Omen of Dextral Annulment': 'Your next Orb of Annulment removes a suffix.',
    'Omen of Light': 'Your next Orb of Annulment removes exactly the desecrated mod. After that you can desecrate again.',
    'Omen of Abyssal Echoes': 'If you like none of the three options at the Well of Souls, you may reroll them once.',
    'Omen of Sinistral Necromancy': 'The desecrated mod will be a prefix.', 'Omen of Dextral Necromancy': 'The desecrated mod will be a suffix.',
    'Omen of the Sovereign': 'Guarantees an Ulaman mod among the options (weapons, quivers and jewellery only).', 'Omen of the Liege': 'Guarantees an Amanamu mod among the options (weapons, quivers and jewellery only).', 'Omen of the Blackblooded': 'Guarantees a Kurgal mod among the options (weapons, quivers and jewellery only).',
    'Omen of Sinistral Crystallisation': 'For perfect essences and alloys: a prefix is removed.', 'Omen of Dextral Crystallisation': 'For perfect essences and alloys: a suffix is removed.',
    'Omen of Catalysing Exaltation': 'Uses up the catalyst quality of a piece of jewellery and makes matching mods more likely. The game does not say by how much, so the app leaves it out of its calculations.',
    'Omen of Putrefaction': 'Replaces all mods with up to six hidden ones and corrupts the item. A pure gamble for bases without good mods.',
    'Omen of Sanctification': 'Your next Divine Orb changes all values at random (about 78 to 122%) and locks the item afterwards.', 'Omen of the Blessed': 'Your next Divine Orb only rerolls the implicit values of the base.',
    'Omen of the Ancients': 'Your next Orb of Chance is guaranteed to give a random unique of the same item class.', 'Omen of Chance': 'Protects the item from being destroyed by your next Orb of Chance.',
    'Blazing Flux': 'Turns a cold or lightning resistance into a fire resistance of the same tier. So every good elemental resistance is half a hit.', 'Chilling Flux': 'Turns a fire or lightning resistance into a cold resistance of the same tier.',
    'Crackling Flux': 'Turns a fire or cold resistance into a lightning resistance of the same tier.', 'Void Flux': 'Turns an elemental resistance into a chaos resistance of the same tier. The cheapest way to high chaos resistance.',
    'Perfect Flux': 'Raises the skills an item grants to level 20.',
    'Essence of the Abyss': 'Leaves a mark that the next bone replaces. That way you decide which slot the desecrated mod takes.', 'Essence of the Breach': 'Up to 20% more maximum quality. The mod is fractured right away and counts as crafted.',
    "Astrid's Creativity": 'Allows a second crafted mod while it is socketed.',
    "Architect's Orb": 'For items that are already corrupted: a second try that can also destroy them.',
    "Artificer's Orb": 'Adds a socket. Body armours and two-handed weapons can have two, other weapons and armour one.',
    "Blacksmith's Whetstone": 'Quality for martial weapons, up to 20%.', "Armourer's Scrap": 'Quality for armour, up to 20%.', "Arcanist's Etcher": 'Quality for wands, staves and sceptres, up to 20%.', "Glassblower's Bauble": 'Quality for flasks and charms.', "Gemcutter's Prism": 'Quality for skill gems.',
    'Altered Collarbone': 'Like a normal collarbone, plus a chance for Breach mods that otherwise only come from Breaches.',
    Verisium: 'The Verisium Anvil turns many bases into a Runeforged one. It gains Runic Ward and, from about level 55, loses some armour, evasion or energy shield in return. Players report that fractured mods can lose their protection this way, so forge before you craft.',
  };
  const TIPP_ART = [
    [/^(Lesser|Greater) Essence|^Essence of (?!the (Abyss|Breach)|Delirium|Horror|Hysteria|Insanity|the Sanguar)/, 'Turns a magic item into a rare one and is guaranteed to add its mod. The existing mods stay, so find a good first mod before you use it.'],
    [/^Perfect Essence|^Essence of (Delirium|Horror|Hysteria|Insanity)/, 'Replaces one random mod on a rare item with this one. Only one crafted mod per item.'],
    [/Alloy$/, 'Replaces one random mod on a rare item with the guaranteed one. It counts as a crafted mod, and only one of those is allowed.'],
    [/^Gnawed (Rib|Jawbone|Collarbone)/, 'Cheap desecration, but only up to item level 64.'], [/^Preserved (Rib|Jawbone|Collarbone|Cranium)/, 'Gives a rare item a hidden mod. At the Well of Souls you pick one of three options, which is like three tries with one orb. Once per item.'],
    [/^Ancient (Rib|Jawbone|Collarbone)/, 'Like the preserved bones, but all options have mod level 40 or higher.'],
    [/^(Crimson|Sanguine|Sovereign) Iron|^(Scarlet|Incurable|Undying) Hide|^(Vermilion|Auric|Eternal) Gold|^Raw Bloodstone/, 'Marks mods of your choice. The Reforging Bench replaces them with new fractured mods on the same side. Works only once per item, and not if it already has a fractured mod.'],
    [/^Bloodvial/, 'Replaces a suffix of your choice with a Bloodmark: a strong, fractured special mod. One per item, from item level 65.'],
    [/^Sanguar (Resin|Thread|Oil)/, 'Upgrades a mod of your choice by one tier at the Reforging Bench. Only up to item level 35, so it is good for the campaign.'],
    [/Catalyst/, 'Quality for rings, amulets and jewels: only boosts mods of the matching type.'],
    [/Liquid/, 'Three of them anoint an amulet with a notable passive (recipes under “Passives”). Used on rare jewels, they add a guaranteed mod.'],
    [/^Thaumaturgic Flux/, 'Raises the skills an item grants to this level.'],
    [/Orb of Sacrifice$/, 'For corrupted items: upgrades the corruption enchantment and removes one random mod in return.'],
  ];
  const tipp = (n) => TIPP[n] || (TIPP_ART.find(([r]) => r.test(n)) || [, ''])[1];

  /* ---------------------------------------------------------------- Grundlagen */
  const ARTIKEL = [
    { id: 'einstieg', t: 'How crafting works', k: 'The basic idea in two minutes', x: `
<p>Every item has a <b>base</b> (a robe, for example) and up to six random properties, the <b>mods</b>. Crafting means adding, swapping and removing mods until the right ones are on it.</p>
<ul><li><b>White (normal):</b> no mods</li><li><b>Blue (magic):</b> at most one prefix and one suffix</li><li><b>Yellow (rare):</b> at most three prefixes and three suffixes, jewels two and two</li></ul>
<p>Prefixes are mostly life, defences and damage. Suffixes are mostly resistances, attributes, speed and crit. The side matters: a fourth prefix never fits, even if there is still room for suffixes.</p>
<h3>The usual way</h3>
<ol><li>Get a white base with the right item level.</li><li>{Greater Orb of Transmutation}: blue with one mod. If it is a bad one, use {Greater Orb of Augmentation} for the second.</li><li>No good mod? Put it aside and take a new base. Bases are cheap, orbs are not.</li><li>Got a good mod: a {Regal Orb} or an essence makes the item yellow.</li><li>Fill it up with {Exalted Orb}, desecrate it with a bone, fix what went wrong.</li></ol>
<p>The <b>Craft</b> tab works out which order is cheapest for the mods you want.</p>` },
    { id: 'itemlevel', t: 'Item level and tiers', k: 'Why T1 is not possible everywhere', x: `
<p>Every mod type has several tiers. <b>T1 is the best</b>. Each tier has a mod level, and the item needs at least that <b>item level</b> for the tier to appear. The highest resistances and the highest life, for example, need item level 80 to 82.</p>
<p>The item level depends on the area where the item dropped and never changes. You can see it in the game while holding Alt.</p>
<h3>Sometimes less is more</h3>
<p>A lower item level rules out mods you do not want. If your target mod already appears from item level 75, it competes with fewer tiers there than at 82. In your plan, open <b>Adjust the plan</b> to try this out.</p>
<h3>Greater and perfect orbs</h3>
<p>They rule out low tiers: {Greater Exalted Orb} only gives mods of mod level 35 or higher, {Perfect Exalted Orb} of 50 or higher. If a mod type has no tier that high, its best tier stays possible.</p>` },
    { id: 'waehrungen', t: 'Basic currency', k: 'What each orb does', x: `
<ul class="wliste"><li>{Orb of Transmutation} white → blue, one mod</li><li>{Orb of Augmentation} blue: second mod</li><li>{Regal Orb} blue → yellow, adds one mod</li><li>{Orb of Alchemy} white or blue → yellow with four new mods</li><li>{Exalted Orb} yellow: adds one mod</li><li>{Chaos Orb} yellow: removes one, adds one</li><li>{Orb of Annulment} removes one</li><li>{Divine Orb} rerolls the numbers</li><li>{Fracturing Orb} locks one random mod</li><li>{Vaal Orb} corrupts the item, then it is final</li></ul>
<p>Orbs of Transmutation and Augmentation also come as <b>greater</b> (mod level 44 and up) and <b>perfect</b> (70 and up). For Regal, Exalted and Chaos Orbs the limits are 35 and 50.</p>` },
    { id: 'omen', t: 'Omens: steer the luck', k: 'Sinistral is prefix, dextral is suffix', x: `
<p>You activate an omen by right-clicking it in your inventory. It works on the <b>next matching</b> currency and is used up. Several omens for the same currency work together.</p>
<p>Easy to remember: <b>sinistral = left = prefix</b>, <b>dextral = right = suffix</b>.</p>
<ul class="wliste"><li>{Omen of Sinistral Exaltation} {Omen of Dextral Exaltation} Exalted Orb: which side is added</li><li>{Omen of Greater Exaltation} Exalted Orb: two mods instead of one</li><li>{Omen of Whittling} Chaos Orb: hits the mod with the lowest mod level</li><li>{Omen of Sinistral Erasure} {Omen of Dextral Erasure} Chaos Orb: which side is removed</li><li>{Omen of Sinistral Annulment} {Omen of Dextral Annulment} Orb of Annulment: which side is removed</li><li>{Omen of Light} Orb of Annulment: only the desecrated mod</li></ul>
<p>A side omen is only worth it if both sides would be possible otherwise. If only a suffix slot is free, you get a suffix anyway.</p>
<p>Some old omens can no longer be found, such as the homogenising ones. The app never suggests them.</p>` },
    { id: 'essenzen', t: 'Essences and alloys', k: 'Get a mod guaranteed', x: `
<p><b>Lesser, normal and greater essences</b> are used on a <b>magic</b> item. It becomes rare and is guaranteed to get the mod of the essence, while the old mods stay. So if you already have one good mod on a blue item, the essence gives you the second.</p>
<p><b>Perfect essences and alloys</b> are used on a <b>rare</b> item. They throw out one random mod and put theirs in. {Omen of Sinistral Crystallisation} and {Omen of Dextral Crystallisation} decide which side loses a mod.</p>
<p><b>Liquid emotions</b> work the same way, but only on jewels.</p>
<h3>Only one is allowed</h3>
<p>All of these mods count as <b>crafted</b>. An item can only have one, or two with the rune {Astrid's Creativity}. So think about which target mod you use it for. The rarest one is best.</p>` },
    { id: 'entweihen', t: 'Desecrating at the Well of Souls', k: 'One out of three options', x: `
<p>Abyssal bones give a <b>rare</b> item a hidden mod. At the Well of Souls you reveal it and <b>pick one of three options</b>. That is almost as good as three Exalted Orbs at once. Some mods only exist this way.</p>
<ul><li>Armour: rib. Weapons and quivers: jawbone. Jewellery: collarbone. Jewels: cranium.</li><li>Gnawed: only up to item level 64. Ancient: mod level 40 or higher.</li><li>Only <b>one</b> desecrated mod per item.</li><li>If no slot is free, one random mod is thrown out first.</li></ul>
<h3>With omens</h3>
<ul class="wliste"><li>{Omen of Sinistral Necromancy} {Omen of Dextral Necromancy} choose the side</li><li>{Omen of Abyssal Echoes} reroll once</li><li>{Omen of the Sovereign} {Omen of the Liege} {Omen of the Blackblooded} guarantee a mod of Ulaman, Amanamu or Kurgal</li></ul>
<p>Picked the wrong one? {Orb of Annulment} with {Omen of Light} removes exactly this mod, then you can desecrate again.</p>
<p>Important: never take a target mod in a <b>tier that is too low</b>. It blocks the slot for the good tier.</p>` },
    { id: 'bruechig', t: 'Fracturing: nail down a mod', k: 'When it is worth it', x: `
<p>A <b>fractured</b> mod can never be removed or changed again. After that you can work with Chaos Orbs and Orbs of Annulment without losing it.</p>
<p>{Fracturing Orb} hits a <b>random</b> mod and needs at least four that can be fractured. Desecrated ones do not count. With exactly four mods the chance is 25%. If it hits the wrong one, the item is usually lost for your goal.</p>
<p>It pays off most when one mod is very rare and you still need many tries for the rest.</p>` },
    { id: 'fluss', t: 'Flux: convert resistances', k: 'The most important way to save', x: `
<p>Since version 1.0 you can convert resistances. The <b>tier stays the same</b>, only the type changes.</p>
<ul class="wliste"><li>{Blazing Flux} cold or lightning → fire</li><li>{Chilling Flux} fire or lightning → cold</li><li>{Crackling Flux} fire or cold → lightning</li><li>{Void Flux} fire, cold or lightning → chaos</li></ul>
<p>So if you need high fire resistance, high cold or lightning resistance is a hit as well. That triples your chance.</p>
<h3>Careful with several resistances</h3>
<p>A flux takes <b>one random</b> matching resistance. If the item already has two, it can hit the wrong one. If it already has the resistance you want, it does not work at all.</p>` },
    { id: 'schmiedespuren', t: 'Forgemarks and Bloodvials', k: 'Replace mods at the Reforging Bench', x: `
<p>With <b>Forgemarks</b> you mark the mods that should go. The Reforging Bench replaces them with new random mods on the same side. The new ones are <b>fractured</b>, so they stay forever. You get the bench in act 1 from a quest of Varric's.</p>
<ul><li>Weapons and quivers: {Crimson Iron} (up to item level 64), {Sanguine Iron} (mods from 35), {Sovereign Iron} (from 50)</li><li>Armour and belts: {Scarlet Hide}, {Incurable Hide}, {Undying Hide}</li><li>Amulets and rings: {Vermilion Gold}, {Auric Gold}, {Eternal Gold}</li><li>Jewels: {Raw Bloodstone}</li></ul>
<p>Each Forgemark marks <b>one mod</b>, so three unwanted mods cost three of them. It works only <b>once per item</b>, and not if it already has a fractured mod.</p>
<h3>When it is worth it</h3>
<ul class="wliste"><li>Up to item level 64 the basic ones cost next to nothing. There they often save an item that would otherwise be thrown away.</li><li>Above that you need the greater ones. They are expensive, so they only pay off for items that are almost finished.</li><li>Mark only the side where a target mod is missing. A new unwanted mod keeps its slot forever, so there has to be room left.</li><li>A desecrated mod can be marked too. After that you can desecrate the item again.</li></ul>
<p>The planner knows all of this and tells you when to mark which mod.</p>
<p><b>Bloodvials</b> replace a suffix of your choice with a Bloodmark, an especially strong mod. From item level 65, one per item.</p>` },
    { id: 'veredeln', t: 'Quality, sockets, runes', k: 'What is left to do at the end', x: `
<ul><li><b>Quality</b> up to 20%: {Blacksmith's Whetstone} for weapons, {Armourer's Scrap} for armour, {Arcanist's Etcher} for caster weapons, catalysts for jewellery.</li><li><b>Sockets</b>: {Artificer's Orb}. Body armours and two-handed weapons up to two, other weapons and armour one. Jewellery has none.</li><li><b>Runes, soul cores and idols</b> go into the sockets. They are a cheap way to make up for missing resistances.</li><li><b>Themed runes</b> such as {Thrud's Might} allow extra mods while they are socketed. Socket them <b>before</b> you craft.</li><li><b>Anointing</b>: three liquid emotions give an amulet a notable passive.</li><li><b>Runeforging</b>: at the Verisium Anvil a base gains Runic Ward and, from about level 55, loses some armour, evasion or energy shield. Best done before you craft.</li></ul>
<p>At the very end, {Divine Orb} rerolls the numbers.</p>` },
    { id: 'verderben', t: 'Corrupting with the Vaal Orb', k: 'All or nothing', x: `
<p>{Vaal Orb} always comes <b>last</b>, because normal currency no longer works afterwards. Four outcomes, about equally likely:</p>
<ul><li>nothing else happens</li><li>one to three mods are replaced with random ones</li><li>a corruption enchantment is added</li><li>an extra socket (not on jewellery)</li></ul>
<p>Expect to lose one item in four. Only do it if you can afford a second item or do not mind the result.</p>` },
    { id: 'besonderes', t: 'Jewels, flasks, charms', k: 'What is different here', x: `
<ul><li><b>Jewels</b> have at most two prefixes and two suffixes. You desecrate them with {Preserved Cranium}, and guaranteed mods come from liquid emotions.</li><li><b>Flasks and charms</b> can only be magic: one prefix, one suffix. So use {Orb of Transmutation}, {Orb of Augmentation} and, if need be, {Orb of Annulment}.</li><li><b>Waystones</b> get their mods like other rare items. More mods mean more loot and more danger.</li></ul>
<p>The community has no mod weights for these items. The app assumes that all mods are equally likely and marks the numbers as estimates.</p>` },
    { id: 'tipps', t: 'Money savers and common mistakes', k: 'So you do not pay more than you have to', x: `
<ul><li><b>Check the trade site first.</b> Two or three good mods are often cheaper to buy than to craft. Crafting pays off for rare combinations.</li><li><b>Give up early.</b> A blue base without a good mod costs less than saving it.</li><li><b>Low tiers block.</b> A target mod in a bad tier stops the good one from coming.</li><li><b>Rarest mod first.</b> Common mods come later almost by themselves.</li><li><b>Save the crafted mod</b> for whatever is hardest to get otherwise.</li><li><b>Use omens only if they change something.</b> If only one side is free, a side omen is wasted.</li><li><b>Finish everything before the {Vaal Orb}:</b> quality, sockets, values.</li></ul>` },
    { id: 'rechnung', t: 'How this app calculates', k: 'What is certain and what is an estimate', x: `
<p>The planner looks at every state your item can be in and finds the currency that reaches the goal at the lowest average cost. “Put it aside and start over” is one of the options. Then a simulator with the real rules plays the plan thousands of times. <b>That is where the costs come from.</b></p>
<h3>Estimates</h3>
<ul><li><b>Mod chances:</b> the game does not reveal them. The app uses the values of the community site PoE2DB. They are quite accurate for armour and jewellery. For swords, staves, wands and traps they can be off by 10 to 20%.</li><li><b>Prices:</b> market prices that are updated every day. When something that few people trade jumps for a single day, the app waits another day before it believes the new price. If you know a better price, enter it under <b>More → Prices</b> and the app uses it.</li><li><b>Well of Souls:</b> how often mods show up that only exist there is an estimate (18% per option).</li></ul>
<h3>Not included</h3>
<p>The Omen of Catalysing Exaltation, Hinekora's Lock and what you get for selling failed items.</p>` },
  ];

  W.POE2T = { VORLAGEN, KURZ, KURZDE, TIPP, tipp, ARTIKEL };
})(typeof globalThis !== 'undefined' ? globalThis : self);
