/* Richtpreise in Erhabenen Sphären (Exalted Orbs), Liga "Conquerors of Wraeclast".
   Gerundete eigene Zusammenstellung aus öffentlichen Preisseiten, Stand 26.12.2026. Preise ändern sich täglich –
   in der App unter „Mehr → Preise“ anpassbar. Alles ohne eigenen Eintrag bekommt einen Schätzwert der Kategorie. */
(globalThis.POE2D = globalThis.POE2D || {}).preise = {
  stand: '26.12.2026',
  divine: 340,
  liste: {
    'Orb of Transmutation': 0.3, 'Greater Orb of Transmutation': 0.5, 'Perfect Orb of Transmutation': 18,
    'Orb of Augmentation': 0.25, 'Greater Orb of Augmentation': 0.5, 'Perfect Orb of Augmentation': 70,
    'Regal Orb': 1, 'Greater Regal Orb': 2, 'Perfect Regal Orb': 19, 'Orb of Alchemy': 1,
    'Exalted Orb': 1, 'Greater Exalted Orb': 5, 'Perfect Exalted Orb': 670,
    'Chaos Orb': 13, 'Greater Chaos Orb': 40, 'Perfect Chaos Orb': 700,
    'Orb of Annulment': 125, 'Divine Orb': 340, 'Fracturing Orb': 900, 'Vaal Orb': 4.5, 'Orb of Chance': 8,
    "Hinekora's Lock": 150000, 'Mirror of Kalandra': 900000,
    "Artificer's Orb": 3, "Blacksmith's Whetstone": 2, "Armourer's Scrap": 2, "Arcanist's Etcher": 2,
    'Omen of Sinistral Exaltation': 12, 'Omen of Dextral Exaltation': 9, 'Omen of Greater Exaltation': 4.5, 'Omen of Catalysing Exaltation': 23,
    'Omen of Whittling': 1270, 'Omen of Sinistral Erasure': 1660, 'Omen of Dextral Erasure': 1500,
    'Omen of Sinistral Annulment': 1700, 'Omen of Dextral Annulment': 1550, 'Omen of Light': 4800,
    'Omen of Sinistral Crystallisation': 55, 'Omen of Dextral Crystallisation': 65,
    'Omen of Sinistral Necromancy': 150, 'Omen of Dextral Necromancy': 55, 'Omen of Abyssal Echoes': 820,
    'Omen of the Sovereign': 0.4, 'Omen of the Liege': 0.8, 'Omen of the Blackblooded': 8,
    'Preserved Rib': 6, 'Preserved Jawbone': 5, 'Preserved Collarbone': 70, 'Preserved Cranium': 20,
    'Ancient Rib': 640, 'Ancient Jawbone': 640, 'Ancient Collarbone': 700, 'Gnawed Rib': 1, 'Gnawed Jawbone': 1, 'Gnawed Collarbone': 1, 'Altered Collarbone': 100,
    'Expansive Alloy': 8, 'Prismatic Alloy': 3, 'Protective Alloy': 6, 'Swift Alloy': 5, 'Mystic Alloy': 7, 'Cyclonic Alloy': 7.5,
    'Sovereign Alloy': 42, 'Transcendent Alloy': 45, 'Celestial Alloy': 170, "The Runefather's Alloy": 60, "The Runebinder's Alloy": 60,
    'Crimson Iron': 1.3, 'Scarlet Hide': 1.5, 'Vermilion Gold': 7.5, 'Sanguine Iron': 230, 'Incurable Hide': 75, 'Auric Gold': 500,
    'Sovereign Iron': 1500, 'Undying Hide': 1350, 'Eternal Gold': 1600,
    'Bloodvial of Komaki': 200, 'Bloodvial of Eldra': 140, 'Bloodvial of Rithva': 20, 'Bloodvial of Sevira': 110,
    'Essence of Hysteria': 250, 'Essence of the Breach': 20, 'Greater Essence of the Body': 1, 'Greater Essence of Haste': 3, 'Greater Essence of Insulation': 3.5,
    'Greater Essence of Thawing': 3, 'Greater Essence of Grounding': 2.5, 'Greater Essence of Abrasion': 4, 'Greater Essence of Battle': 2, 'Greater Essence of Seeking': 1.5,
    'Perfect Essence of the Body': 3, 'Perfect Essence of Haste': 15, 'Perfect Essence of Battle': 12, 'Perfect Essence of Abrasion': 5, 'Perfect Essence of Seeking': 7.5,
    'Blazing Flux': 5, 'Chilling Flux': 5, 'Crackling Flux': 5, 'Void Flux': 23,
    "Astrid's Creativity": 540,
  },
  /* Schätzwerte je Kategorie, wenn kein eigener Preis bekannt ist */
  schaetzung: [
    [/^Lesser Essence/, 5], [/^Greater Essence/, 3], [/^Perfect Essence/, 12], [/Essence of (Delirium|Horror|Insanity|the Abyss)/, 200], [/Essence/, 8],
    [/Alloy$/, 6], [/^Omen/, 50], [/^Perfect Liquid|^Ancient .*Liquid/, 30], [/Liquid/, 5], [/Catalyst/, 20], [/Rib|Jawbone|Collarbone|Cranium|Vertebrae/, 10], [/Flux/, 5], [/Rune|Talisman|Soul Core|Idol/, 5],
  ],
  basis: 2,
};
