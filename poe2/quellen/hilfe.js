/* Gemeinsame Helfer für die Tests */
'use strict';
require('../daten/craft.js');
require('../daten/preise.js');
require('../regeln.js');
require('../planer.js');
require('../anleitung.js');
const R = globalThis.POE2R, C = globalThis.POE2D.craft, PR = globalThis.POE2D.preise;
const preis = (n) => { if (n in PR.liste) return PR.liste[n]; for (const [r, w] of PR.schaetzung) if (r.test(n)) return w; return 5; };
const basis = (n) => { const b = C.basen.findIndex((x) => x[0] === n); if (b < 0) throw new Error('Basis fehlt: ' + n); return b; };
/** Wunsch-Mod: [Muster, 'p'|'s', schlechteste erlaubte Stufe] */
function ziel(pool, muster, art, stufe) {
  const f = R.familien(pool).find((x) => x.art === art && muster.test(x.de));
  if (!f) throw new Error('Mod fehlt: ' + muster);
  const l = f.stufen.filter((x) => x.q === f.quelle);
  return { fam: f.fam, art, min: l[Math.min(l.length, stufe) - 1].l };
}
function plane(name, ilvl, ziele, mehr) {
  const b = basis(name), pool = C.basen[b][4];
  return new globalThis.POE2P.Planer(Object.assign({ b, ilvl, ziele: ziele.map((z) => ziel(pool, ...z)), preise: preis, basisPreis: 2 }, mehr)).loese(null, 20000);
}
const LEBEN = /^\+# zu maximalem Leben$/, ES = /^\+# zu maximalem Energieschild$/, ESP = /^#% erhöhter Energieschild$/, FEUER = /^\+#% zu Feuerwiderstand$/, KAELTE = /^\+#% zu Kältewiderstand$/, BLITZ = /^\+#% zu Blitzwiderstand$/;
module.exports = { R, C, preis, basis, ziel, plane, LEBEN, ES, ESP, FEUER, KAELTE, BLITZ };
