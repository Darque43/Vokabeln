/* Baut die Fassung für die private Seite auf claude.ai: gleiche App, aber ohne Manifest und Offline-Dienst (dort nicht erlaubt)
   und mit einer Beschreibung für die Suche. Merkt sich, was dort zuletzt lag, und nennt nur geänderte Dateien.
   1. node poe2/quellen/seite_bauen.js <Ordner>                     baut und zeigt die Dateiliste zum Hochladen
   2. nach dem Hochladen: … seite_bauen.js <Ordner> --fertig <Fassung>   trägt den neuen Stand in seite_stand.json ein */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { dateien } = require('./version_setzen.js');
const ORT = path.join(__dirname, '..'), STAND = path.join(__dirname, 'seite_stand.json');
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

const [ziel, was, fassung] = process.argv.slice(2);
if (!ziel) { console.error('Aufruf: node seite_bauen.js <Ordner> [--fertig <Fassung>]'); process.exit(1); }
const stand = JSON.parse(fs.readFileSync(STAND, 'utf8')), summen = {}, neu = [];
for (const d of dateien.filter((x) => !NICHT.has(x)).concat(DAZU).sort()) {
  const inhalt = d === 'index.html' ? Buffer.from(seite()) : fs.readFileSync(path.join(ORT, d)), f = path.resolve(ziel, d);
  summen[d] = crypto.createHash('sha256').update(inhalt).digest('hex');
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, inhalt);
  if (stand.dateien[d] !== summen[d]) neu.push({ as: d, path: f });
}
const weg = Object.keys(stand.dateien).filter((d) => !(d in summen));
if (was === '--fertig') {
  if (!fassung) throw new Error('Fassung fehlt');
  fs.writeFileSync(STAND, JSON.stringify({ slug: stand.slug, fassung, dateien: summen }, null, 1) + '\n'); console.log('Stand gemerkt:', fassung, Object.keys(summen).length, 'Dateien');
} else console.log(JSON.stringify({ slug: stand.slug, base_version: stand.fassung, files: neu, remove: weg }, null, 1));
