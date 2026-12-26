/* Trägt in sw.js eine Prüfsumme über alle Dateien der App ein, damit Handys neue Fassungen bemerken.
   Aufruf nach jeder Änderung: node poe2/quellen/version_setzen.js   (mit --pruefen nur vergleichen) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const ORT = path.join(__dirname, '..'), SW = path.join(ORT, 'sw.js');
const text = fs.readFileSync(SW, 'utf8');
const liste = (name) => [...text.match(new RegExp(`const ${name} = \\[(.*?)\\];`, 's'))[1].matchAll(/'([^']+)'/g)].map((x) => x[1]).filter((x) => x !== './');
const dateien = [...liste('KERN'), ...liste('REST')];

const h = crypto.createHash('sha256');
for (const d of dateien.slice().sort()) h.update(d + '\0').update(fs.readFileSync(path.join(ORT, d)));
h.update(text.replace(/const VERSION = '[^']*';/, ''));
const version = 'poe2-' + h.digest('hex').slice(0, 10), jetzt = text.match(/const VERSION = '([^']*)';/)[1];

if (require.main === module) {
  if (process.argv.includes('--pruefen')) { console.log(jetzt === version ? 'aktuell' : `veraltet: ${jetzt} statt ${version}`); process.exitCode = jetzt === version ? 0 : 1; }
  else { fs.writeFileSync(SW, text.replace(/const VERSION = '[^']*';/, `const VERSION = '${version}';`)); console.log(version); }
}
module.exports = { dateien, version, jetzt };
