/* Preisverlauf fortschreiben: ein Wert je Tag und Währung. Benutzt von preise_holen.js. */
'use strict';
/** alt = bisheriger Verlauf oder null, liste = { Name: Preis in ex }. Gibt den neuen Verlauf zurück, null wenn der Tag schon vorbei ist.
    Ein zweiter Lauf am selben Tag ersetzt die Werte, eine neue Liga fängt von vorn an. */
module.exports = function fortschreiben(alt, liga, tag, liste, laenge = 120) {
  const v = alt && alt.liga === liga ? { liga, tage: [...alt.tage], preise: Object.fromEntries(Object.entries(alt.preise).map(([n, l]) => [n, [...l]])) } : { liga, tage: [], preise: {} };
  const letzter = v.tage[v.tage.length - 1];
  if (letzter && tag < letzter) return null;
  if (tag !== letzter) { v.tage.push(tag); for (const l of Object.values(v.preise)) l.push(null); }
  for (const [n, w] of Object.entries(liste)) { if (n === 'Exalted Orb') continue; const l = v.preise[n] || (v.preise[n] = v.tage.map(() => null)); l[l.length - 1] = w; }
  const zuviel = v.tage.length - laenge;
  if (zuviel > 0) { v.tage.splice(0, zuviel); for (const n of Object.keys(v.preise)) { v.preise[n].splice(0, zuviel); if (v.preise[n].every((w) => w === null)) delete v.preise[n]; } }
  return v;
};
