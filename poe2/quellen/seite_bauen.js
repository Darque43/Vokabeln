/* Baut die Fassung für die private Seite auf claude.ai: gleiche App, aber ohne Manifest und Offline-Dienst (dort nicht erlaubt)
   und mit einer Beschreibung für die Suche.
     node poe2/quellen/seite_bauen.js <Ordner> --seite <geholt> --fassung <online> [--nur-preise]
   <Ordner>   wohin die fertigen Dateien kommen
   <geholt>   Ordner mit der stand.json, die gerade auf der Seite liegt: Prüfsummen aller Dateien dort
   <online>   Fassung, die gerade online ist
   Zeigt die Angaben für publish_files: nur, was sich geändert hat, dazu die neue stand.json. Ohne stand.json werden alle Dateien
   genannt und ersetzen den alten Stand ganz (mode replace). --nur-preise lässt alles außer Preisen, Verlauf und Neuigkeiten, wie es ist. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { dateien } = require('./version_setzen.js');
const ORT = path.join(__dirname, '..'), SLUG = '53ac4cb5-3a90-4192-96dc-8708398cb6a7';
const NICHT = new Set(['manifest.webmanifest', 'symbol-512.png']), DAZU = ['LIZENZEN.md', 'schrift/OFL.txt'];
const BESCHREIBUNG = 'Crafting-Helfer und Nachschlagewerk für Path of Exile 2 auf Deutsch. Man wählt Gegenstand, Basis, Itemlevel und Wunsch-Mods, die App berechnet den günstigsten Weg und sagt Schritt für Schritt, welche Währung als Nächstes kommt. Gegenstand prüfen: Text oder Foto aus dem Spiel einlesen und damit weitercraften. Dazu eine Suche über Mods, Basen, Währungen, Omen, Runen, Unikate, Gemmen und Passive mit Preisen sowie ein Simulator. Dunkles Schmiede-Design. Auch: Crafting Planner, Item Check, Craft of Exile.';

function seite() {
  let s = fs.readFileSync(path.join(ORT, 'index.html'), 'utf8');
  const ers = (a, b) => { if (s.split(a).length !== 2) throw new Error('nicht genau einmal in index.html: ' + a.slice(0, 60)); s = s.replace(a, () => b); };
  if (BESCHREIBUNG.length >= 600 || /["<>&]/.test(BESCHREIBUNG)) throw new Error('Beschreibung zu lang oder mit Sonderzeichen');
  ers('<title>PoE2 Schmiede</title>', `<title>PoE2 Schmiede</title>\n<meta name="claude:search" content="${BESCHREIBUNG}">`);
  ers(', viewport-fit=cover', '');
  for (const z of s.match(/<meta name="apple-mobile[^>]*>\n/g)) ers(z, '');
  ers('<link rel="manifest" href="manifest.webmanifest">\n', '');
  s = s.replace(/  \/\/ Offline-Speicher[^\n]*\n[^\n]*serviceWorker[^\n]*\n/, '');
  if (/serviceWorker|manifest/.test(s)) throw new Error('Rest vom Offline-Dienst in index.html');
  return s;
}

const ziel = process.argv[2], wert = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] || '' : null; }, GEHOLT = wert('--seite'), ONLINE = wert('--fassung');
if (!ziel || ziel.startsWith('-') || GEHOLT === '' || !ONLINE) { console.error('Aufruf: node seite_bauen.js <Ordner> --seite <geholt> --fassung <online> [--nur-preise]'); process.exit(1); }
const summe = (x) => crypto.createHash('sha256').update(x).digest('hex'), summen = {};
const leg = (d, inhalt) => { const f = path.resolve(ziel, d); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, inhalt); return { as: d, path: f }; };
const alle = dateien.filter((x) => !NICHT.has(x)).concat(DAZU).sort().map((d) => { const inhalt = d === 'index.html' ? Buffer.from(seite()) : fs.readFileSync(path.join(ORT, d)); summen[d] = summe(inhalt); return leg(d, inhalt); });
const da = GEHOLT && path.join(GEHOLT, 'stand.json'), dort = da && fs.existsSync(da) ? JSON.parse(fs.readFileSync(da, 'utf8')).dateien : null;
const nurPreise = process.argv.includes('--nur-preise'), PREISE = /^daten\/(preise|verlauf|neues)\.js$/;
const files = alle.filter((x) => (!nurPreise || PREISE.test(x.as)) && (!dort || dort[x.as] !== summen[x.as])), remove = dort && !nurPreise ? Object.keys(dort).filter((d) => !(d in summen)) : [];
// Die neue stand.json beschreibt, was nach dem Hochladen auf der Seite liegt
const danach = nurPreise ? dort && Object.assign({}, dort, Object.fromEntries(files.map((x) => [x.as, summen[x.as]]))) : summen;
if (danach && (files.length || remove.length)) files.push(leg('stand.json', JSON.stringify({ dateien: danach }, null, 1) + '\n'));
console.log(JSON.stringify(Object.assign({ slug: SLUG, base_version: ONLINE, files, remove }, dort || nurPreise ? {} : { mode: 'replace' }), null, 1));
if (!files.length && !remove.length) console.error('Die Seite ist schon aktuell.');
