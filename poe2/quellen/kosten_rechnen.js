/* Rechnet aus, was die Ausrüstung der Builds im Schnitt kostet, wenn man sie craftet, und schreibt daten/kosten.js.
     node poe2/quellen/kosten_rechnen.js            alles neu mit den Preisen aus daten/preise.js, etwa eine Minute
     node poe2/quellen/kosten_rechnen.js --fehlt    nur, was noch fehlt (macht builds_pflegen.js nach „neu“ von selbst)
   Jedes Teil wird in allen drei Ausbaustufen (buildwerk.js, ausbau) geplant und im Simulator durchgespielt, genau wie in der App.
   Geht etwas schief, bleibt die Datei, wie sie ist, und die Rückgabe ist 1. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const DATEN = path.join(__dirname, '..', 'daten'), DATEI = path.join(DATEN, 'kosten.js'), STUFEN = [0, 1, 2];
globalThis.POE2D = globalThis.POE2D || {};
const PF = require('./builds_pflegen.js'), F = require('./fortschreiben.js');
for (const f of ['daten/preise', 'planer', 'anleitung', 'rechner']) require(`../${f}.js`);
const D = globalThis.POE2D, R = globalThis.POE2R, Q = globalThis.POE2Q, C = D.craft;

const lies = () => (fs.existsSync(DATEI) ? F.kopie(F.lies(DATEI).kosten) : { stand: '', teile: {} });
/** Alle verschiedenen Teile: Kennung → { b: Basis, w, ilvl } */
function teile(B) {
  const m = new Map();
  for (const b of B.liste) b.teile.forEach(([, satz], n) => { const k = Q.teilSchl(b, n), x = m.has(k) ? null : globalThis.POE2F.lies(satz, Q.ruestung(b)); if (x && x.k && x.w.length) m.set(k, x); });
  return m;
}
/** Durchgespielt und gerechnet zu einem Wert gemittelt. Durchspielen trifft es genauer, schwankt bei teuren Teilen aber von Lauf zu Lauf;
    die Rechnung schwankt nicht, liegt aber bis zu 13 % daneben (gemessen an 111 Plänen, im Schnitt 7 %). Jeder zählt so viel, wie er taugt. */
function wert(r) {
  const a = 1 / Math.max(r.fehlerbalken, 1e-3 * r.mittel) ** 2, b = 1 / (0.07 * r.gerechnet) ** 2;
  return (r.mittel * a + r.gerechnet * b) / (a + b);
}
/** Kosten eines Teils in allen Stufen, null = nicht zu schaffen. */
function rechne(x) {
  return STUFEN.map((stufe) => {
    const w = Q.kern(Q.ausbau(x.w, stufe, x.ilvl), stufe), rune = w.find((y) => y.f.quelle === 'rune');
    const [r] = globalThis.POE2W.bearbeite('kosten', { b: x.b, ilvl: x.ilvl || 82, basisPreis: D.preise.basis, klick: 0.5, themen: rune ? rune.f.themen[0] : '', probeMs: 350, faelle: [{}], ziele: w.map((y) => ({ fam: y.f.fam, art: y.f.art, min: C.mods[y.i][R.LVL], kurz: '' })) });
    if (r && r.abbruch) console.error(`${C.basen[x.b][0]}, Stufe ${stufe}: ${r.abbruch} Versuche ohne Ende`);
    return r && !r.abbruch ? +wert(r).toPrecision(3) : null;
  });
}
/** Dieselbe Basis mit denselben Wünschen braucht man nur einmal zu rechnen, auch wenn die Sätze anders lauten: [[Kennungen, Teil]] */
function gruppen(l) {
  const m = new Map();
  for (const [k, x] of l) { const s = JSON.stringify([x.b, x.ilvl, x.w.map((y) => y.i)]); if (m.has(s)) m.get(s)[0].push(k); else m.set(s, [[k], x]); }
  return [...m.values()];
}
const text = (k) => `/* Was die Ausrüstung der Builds im Schnitt kostet, wenn man sie craftet, in Erhabenen Sphären: je Wunschsatz und Rüstungsart
   [Basic, Strong, Top], null = nicht zu schaffen. stand = Stand der Preise. Gerechnet von quellen/kosten_rechnen.js. */
(globalThis.POE2D = globalThis.POE2D || {}).kosten = {
"stand":${JSON.stringify(k.stand)},
"teile":{
${Object.keys(k.teile).sort().map((n) => `${JSON.stringify(n)}:${JSON.stringify(k.teile[n])}`).join(',\n')}}
};
`;

async function los(nurFehlt) {
  const t0 = Date.now(), alt = lies(), alle = [...teile(PF.lies()).keys()], fehlt = alle.filter((k) => !nurFehlt || !alt.teile[k]), n = Math.min(4, os.availableParallelism(), Math.ceil(fehlt.length / 2) || 1), neu = {};
  for (const k of alle) if (nurFehlt && alt.teile[k]) neu[k] = alt.teile[k];
  if (fehlt.length) await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, nein) => {
    const p = spawn(process.execPath, [__filename, '--teil', String(i), String(n), ...(nurFehlt ? ['--fehlt'] : [])], { stdio: ['ignore', 'pipe', 'inherit'] });
    let t = '';
    p.stdout.on('data', (x) => { t += x; }); p.on('error', nein);
    p.on('close', (c) => { if (c) nein(new Error('Ein Rechner ist ausgefallen.')); else { Object.assign(neu, JSON.parse(t)); ok(); } });
  })));
  if (alle.some((k) => !neu[k])) throw new Error('Es fehlen Teile.');
  const k = { stand: nurFehlt && alt.stand ? alt.stand : D.preise.stand, teile: neu }, s = text(k);
  if (!fs.existsSync(DATEI) || fs.readFileSync(DATEI, 'utf8') !== s) fs.writeFileSync(DATEI, s);
  return `Kosten der Ausrüstung: ${fehlt.length} von ${alle.length} Teilen gerechnet, ${Math.round((Date.now() - t0) / 1000)} s.`;
}

module.exports = { DATEI, lies, teile, rechne, text, los };
if (require.main === module) {
  const i = process.argv.indexOf('--teil'), nurFehlt = process.argv.includes('--fehlt');
  if (i > 0) {
    const nr = +process.argv[i + 1], von = +process.argv[i + 2], alt = lies(), aus = {};
    gruppen([...teile(PF.lies())].filter(([k]) => !nurFehlt || !alt.teile[k])).forEach(([l, x], y) => { if (y % von !== nr) return; const w = rechne(x); for (const k of l) aus[k] = w; });
    process.stdout.write(JSON.stringify(aus));
  } else los(nurFehlt).then((t) => console.log(t), (e) => { console.error('Kosten nicht erneuert: ' + e.message); process.exitCode = 1; });
}
