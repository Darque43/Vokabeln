/* Baut die Fassung für die private Seite auf claude.ai: gleiche App, aber ohne Manifest und Offline-Dienst (dort nicht erlaubt)
   und mit einer Beschreibung für die Suche.
   1. node poe2/quellen/seite_bauen.js <Ordner> --fassung <Fassung>   baut und zeigt, was hochzuladen ist. <Fassung> = was gerade online ist
      … --nur-preise                                                  nur Preise, Verlauf und Neuigkeiten
   2. nach dem Hochladen: … seite_bauen.js <Ordner> --fertig <neue Fassung>
   Ist online genau die Fassung aus seite_stand.json, reichen die geänderten Dateien. Sonst (ein Lauf ohne Schreibrecht hat sie
   erneuert) werden alle Dateien genannt und ersetzen den alten Stand ganz (mode replace). */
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

const ziel = process.argv[2], wert = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] || '' : null; }, FERTIG = wert('--fertig'), ONLINE = wert('--fassung');
if (!ziel || ziel.startsWith('-') || FERTIG === '' || ONLINE === '') { console.error('Aufruf: node seite_bauen.js <Ordner> --fassung <was online ist> [--nur-preise]   oder   … --fertig <neue Fassung>'); process.exit(1); }
const stand = JSON.parse(fs.readFileSync(STAND, 'utf8')), summen = {}, neu = [], alle = [];
for (const d of dateien.filter((x) => !NICHT.has(x)).concat(DAZU).sort()) {
  const inhalt = d === 'index.html' ? Buffer.from(seite()) : fs.readFileSync(path.join(ORT, d)), f = path.resolve(ziel, d);
  summen[d] = crypto.createHash('sha256').update(inhalt).digest('hex');
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, inhalt);
  alle.push({ as: d, path: f }); if (stand.dateien[d] !== summen[d]) neu.push({ as: d, path: f });
}
const weg = Object.keys(stand.dateien).filter((d) => !(d in summen));
if (FERTIG) {
  fs.writeFileSync(STAND, JSON.stringify({ slug: stand.slug, fassung: FERTIG, dateien: summen }, null, 1) + '\n'); console.log('Stand gemerkt:', FERTIG, Object.keys(summen).length, 'Dateien');
} else {
  const base_version = ONLINE || stand.fassung, bekannt = base_version === stand.fassung, aus = { slug: stand.slug, base_version };
  if (process.argv.includes('--nur-preise')) aus.files = alle.filter((x) => /^daten\/(preise|verlauf|neues)\.js$/.test(x.as));
  else if (bekannt) Object.assign(aus, { files: neu, remove: weg });
  else Object.assign(aus, { mode: 'replace', files: alle });
  console.log(JSON.stringify(aus, null, 1));
}
