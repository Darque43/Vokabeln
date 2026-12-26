/* Preise, die keine der automatischen Quellen nennt. Von Hand gepflegt, in Erhabenen Sphären.
   preise_holen.js nimmt sie nur, wenn es heute keinen frischen Preis gibt. */
module.exports = {
  stand: '26.12.2026',
  liste: {
    'Preserved Vertebrae': 10,
    'Bloodvial of Komaki': 200, 'Bloodvial of Eldra': 140, 'Bloodvial of Rithva': 20, 'Bloodvial of Sevira': 110,
    'Blazing Flux': 5, 'Chilling Flux': 5, 'Crackling Flux': 5, 'Void Flux': 23,
  },
  /* Grobe Werte je Art, wenn gar kein Preis bekannt ist. Die erste passende Zeile gilt. */
  schaetzung: [
    [/^Lesser Essence/, 5], [/^Greater Essence/, 3], [/^Perfect Essence/, 12], [/Essence of (Delirium|Horror|Insanity|the Abyss)/, 200], [/Essence/, 8],
    [/Alloy$/, 6], [/^Omen/, 50], [/^Perfect Liquid|^Ancient .*Liquid/, 30], [/Liquid/, 5], [/^Refined .*Catalyst/, 40], [/Catalyst/, 20], [/Rib|Jawbone|Collarbone|Cranium|Vertebrae/, 10], [/Flux/, 5], [/Rune|Talisman|Soul Core|Idol/, 5],
  ],
  /* Weiße Basis, solange der Nutzer nichts anderes einträgt */
  basis: 2,
};
