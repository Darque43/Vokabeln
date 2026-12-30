/* Alle Prüfungen auf einmal:  node poe2/quellen/pruefen.js        (alle Gegenstandsarten, gut eine Minute)
                              node poe2/quellen/pruefen.js kurz   (Oberfläche nur mit sechs Gegenstandsarten)
                              node poe2/quellen/pruefen.js builds (nur, was nach dem Pflegen der Builds nötig ist, wenige Sekunden)
   Erst Daten, Regeln, Planer und Klassen gleichzeitig, danach Oberfläche und Sichern im Browser. Rückgabe 1, wenn etwas nicht stimmt. */
'use strict';
const { spawn, execFileSync } = require('child_process'), path = require('path');
const kurz = process.argv.includes('kurz'), nurBuilds = process.argv.includes('builds');
const lauf = (dateien, env) => new Promise((fertig) => {
  const t0 = Date.now(), p = spawn(process.execPath, ['--test', '--test-reporter=spec', ...dateien.map((d) => path.join(__dirname, d))], { env: Object.assign({}, process.env, env) });
  let aus = '';
  p.stdout.on('data', (x) => { aus += x; }); p.stderr.on('data', (x) => { aus += x; });
  p.on('close', (code) => {
    const zahl = (n) => Number((aus.match(new RegExp(`${n} (\\d+)`)) || [0, 0])[1]);
    console.log(`${code ? 'FEHLER' : 'ok    '} ${dateien.join(', ')}${env && env.TEIL ? ' ' + env.TEIL : ''}: ${zahl('pass')} bestanden, ${zahl('fail')} fehlgeschlagen, ${zahl('skipped')} übersprungen, ${Math.round((Date.now() - t0) / 1000)} s`);
    if (code) console.log(aus.slice(aus.indexOf('failing tests') > 0 ? aus.indexOf('failing tests') : -6000).slice(0, 6000));
    fertig(code === 0);
  });
});
(async () => {
  if (nurBuilds) { execFileSync(process.execPath, [path.join(__dirname, 'version_setzen.js')]); process.exit((await Promise.all([lauf(['test_builds.js']), lauf(['test_daten.js'])])).every(Boolean) ? 0 : 1); }
  const a = await Promise.all([lauf(['test_daten.js', 'test_regeln.js', 'test_texte.js', 'test_leser.js', 'test_wunsch.js', 'test_baum.js', 'test_builds.js', 'test_suchtext.js', 'test_werte.js']), lauf(['test_planer.js']), lauf(['test_klassen.js'], { TEIL: '0/2' }), lauf(['test_klassen.js'], { TEIL: '1/2' })]);
  a.push(...await Promise.all([lauf(['test_oberflaeche.js'], { ARTEN: kurz ? '' : 'alle' }), lauf(['test_ablage.js'])]));
  process.exit(a.every(Boolean) ? 0 : 1);
})();
