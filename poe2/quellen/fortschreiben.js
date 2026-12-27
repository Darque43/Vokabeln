/* Preisverlauf und Neuigkeiten fortschreiben und mit dem Stand der privaten Seite zusammenführen.
   Benutzt von preise_holen.js und aktualisieren.js. */
'use strict';
const fs = require('fs'), vm = require('vm');
const TAGE = 120, EINTRAEGE = 60;

/** Liest eine Datei aus daten/, ohne sie ins Programm zu laden: { preise } oder { verlauf } … */
function lies(datei) { const s = vm.createContext({}); vm.runInContext(fs.readFileSync(datei, 'utf8'), s, { timeout: 10000 }); return s.POE2D; }
const kopie = (x) => JSON.parse(JSON.stringify(x));

/** Ein Wert je Tag und Währung. alt = bisheriger Verlauf oder null, liste = { Name: Preis in ex }. Gibt den neuen Verlauf zurück,
    null wenn der Tag schon vorbei ist. Ein zweiter Lauf am selben Tag ersetzt die Werte, eine neue Liga fängt von vorn an. */
function verlaufWeiter(alt, liga, tag, liste, laenge = TAGE) {
  const v = alt && alt.liga === liga ? kopie(alt) : { liga, tage: [], preise: {} }, letzter = v.tage[v.tage.length - 1];
  if (letzter && tag < letzter) return null;
  if (tag !== letzter) { v.tage.push(tag); for (const l of Object.values(v.preise)) l.push(null); }
  for (const [n, w] of Object.entries(liste)) { if (n === 'Exalted Orb') continue; const l = v.preise[n] || (v.preise[n] = v.tage.map(() => null)); l[l.length - 1] = w; }
  const zuviel = v.tage.length - laenge;
  if (zuviel > 0) { v.tage.splice(0, zuviel); for (const n of Object.keys(v.preise)) { v.preise[n].splice(0, zuviel); if (v.preise[n].every((w) => w === null)) delete v.preise[n]; } }
  return v;
}
/** Zwei Verläufe zu einem: Was der erste nicht weiß, sagt der zweite. Verschiedene Ligen: der mit dem jüngeren Tag. */
function verlaufVereint(a, b, laenge = TAGE) {
  if (!a || !b) return a || b;
  const ende = (v) => v.tage[v.tage.length - 1] || '';
  if (a.liga !== b.liga) return ende(a) >= ende(b) ? a : b;
  const tage = [...new Set([...a.tage, ...b.tage])].sort().slice(-laenge), wo = [a, b].map((v) => new Map(v.tage.map((t, i) => [t, i]))), preise = {};
  const wert = (v, k, n, t) => { const l = v.preise[n], i = wo[k].get(t); return l && i !== undefined && l[i] ? l[i] : null; };
  for (const n of new Set([...Object.keys(a.preise), ...Object.keys(b.preise)])) { const l = tage.map((t) => wert(a, 0, n, t) || wert(b, 1, n, t)); if (l.some((w) => w)) preise[n] = l; }
  return { liga: a.liga, tage, preise };
}
const schl = (n) => (n.includes("'") ? JSON.stringify(n) : `'${n}'`);
function schreibeVerlauf(datei, v) {
  fs.writeFileSync(datei, `/* Preisverlauf: je Tag ein Preis in Erhabenen Sphären, null = an dem Tag keiner bekannt. Gebaut von quellen/preise_holen.js. */
(globalThis.POE2D = globalThis.POE2D || {}).verlauf = {
liga:${JSON.stringify(v.liga)},tage:${JSON.stringify(v.tage)},
preise:{
${Object.keys(v.preise).sort().map((n) => `${schl(n)}:${JSON.stringify(v.preise[n])}`).join(',\n')}}};
`);
}

/** Einträge aus beiden Listen, neueste zuerst. Gleicher Tag und Titel: der aus der ersten gilt. */
function neuesVereint(a, b) {
  const da = new Set(a.map((x) => x.d + x.t));
  return [...a, ...b.filter((x) => !da.has(x.d + x.t))].map((x, i) => [x, i]).sort((p, q) => (p[0].d < q[0].d ? 1 : p[0].d > q[0].d ? -1 : p[1] - q[1])).map((x) => x[0]).slice(0, EINTRAEGE);
}
function schreibeNeues(datei, l) { fs.writeFileSync(datei, fs.readFileSync(datei, 'utf8').split('neues = [')[0] + 'neues = [\n' + l.slice(0, EINTRAEGE).map((x) => JSON.stringify(x)).join(',\n') + '\n];\n'); }

module.exports = { lies, kopie, verlaufWeiter, verlaufVereint, schreibeVerlauf, neuesVereint, schreibeNeues };
