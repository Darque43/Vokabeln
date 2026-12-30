/* Bringt die App auf den neuesten Stand: Spieldaten, Bilder, Preise. Prüft danach alles.
     node poe2/quellen/aktualisieren.js <Arbeitsordner>           holt nur, was sich geändert hat
     node poe2/quellen/aktualisieren.js <Arbeitsordner> --alles   baut die Spieldaten auf jeden Fall neu
     … --nur-preise       lässt die Spieldaten, wie sie sind
     … --seite <Ordner>   übernimmt vorher den Stand der privaten Seite (deren daten/*.js liegen in <Ordner>/daten)
   Die Builds pflegt danach builds_pflegen.js, hier wird nur geprüft, ob sie noch zu den Spieldaten passen.
   Der Arbeitsordner darf nicht im Projekt liegen, dort landen die heruntergeladenen Quellen (etwa 600 MB).
   Rückgabe 0: alles gut, kann hochgeladen werden. 1: Prüfungen schlagen fehl, nichts hochladen. 2: Spieldaten ließen sich nicht
   bauen, die Preise sind trotzdem frisch und geprüft. Was danach zu tun ist, steht in AKTUALISIEREN.md. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn, spawnSync } = require('child_process');
const ORT = path.join(__dirname, '..'), DATEN = path.join(ORT, 'daten'), STAND = path.join(__dirname, 'quellen_stand.json');
const F = require('./fortschreiben.js');
const TABELLEN = ['craft', 'waehrung', 'unikate', 'gemmen', 'glossar', 'passive', 'rezepte', 'handel'];
const DAZU = ['kampagne', 'baum']; // wird mitgebaut, aber nicht verglichen; fehlt darin ein Name, bleibt die alte Datei

/** Nur die Dateien, die daten_bauen.py und bilder_bauen.py lesen. */
const QUELLEN = {
  repoe: { projekt: 'repoe-fork/poe2', muster: ['/version.txt', '/data/*.json', '/data/stat_translations/*.json', '/data/passive_skill_trees/Default.json', '/data/passive_skill_trees/Atlas.json', '/data/passive_skill_trees/BrequelTree.json', '/data/German/*.json', '/data/German/stat_translations/*.json', '/data/German/passive_skill_trees/Default.json', '/data/Art/2DItems/', '/data/Art/2DArt/SkillIcons/', '/data/Art/2DArt/BuffIcons/'] },
  affixsmith: { projekt: 'ThirstyFishX/affixsmith', muster: ['/data/craft-data.json'] },
  pob: { projekt: 'PathOfBuildingCommunity/PathOfBuilding-PoE2', muster: ['/src/Data/*.lua', '/src/Data/Uniques/', '/src/TreeData/*/tree.json'] },
  exilemcp: { projekt: 'grayslawson/exile-mcp', muster: ['/data/live-catalog-*.json'] },
};

/* ---- Abzug: die Daten eines Ordners in vergleichbarer Form (eigener Prozess, weil sich die Dateien global anmelden) */
if (process.argv[2] === '--abzug') {
  globalThis.POE2D = {};
  for (const t of TABELLEN) Object.assign(globalThis.POE2D, F.kopie(F.lies(path.resolve(process.argv[3], t + '.js'))));
  require('../regeln.js');
  const D = globalThis.POE2D, C = D.craft, R = globalThis.POE2R, aus = {}, je = (l, ohne) => Object.fromEntries(l.map((x) => [x[0], JSON.stringify(x.filter((_, i) => i && !(ohne || []).includes(i)))]));
  aus.basen = Object.fromEntries(C.basen.map((x) => [x[0], JSON.stringify([x[1], x[2], x[3], x[6], x[7], x[8]])]));
  aus.mods = {}; aus.chancen = {};
  for (const m of C.mods) aus.mods[m[0]] = JSON.stringify([m[R.ART], m[R.LVL], m[R.TEN], m[R.TDE]]);
  const pool = {}; for (const b of C.basen) (pool[b[4]] = pool[b[4]] || []).push(b[0]);
  for (const p of Object.keys(pool)) for (const f of R.familien(+p)) for (const s of f.stufen) aus.chancen[`${pool[p][0]}: ${C.mods[s.i][0]} ${s.q}`] = JSON.stringify([s.w, s.l, s.gar || 0]);
  aus.waehrung = je(D.waehrung.liste, [7]); aus.runen = je(D.waehrung.runen, [6]); aus.unikate = je(D.unikate, [5]); aus.gemmen = je(D.gemmen, [12]);
  aus.passive = je(D.passive.liste); aus.glossar = je(D.glossar); aus.werkbank = je(D.rezepte.werkbank);
  process.stdout.write(JSON.stringify({ tabellen: aus }));
  process.exitCode = 0;
  return;
}

const arbeit = process.argv[2] && path.resolve(process.argv[2]), ALLES = process.argv.includes('--alles'), NURPREISE = process.argv.includes('--nur-preise'), mitSeite = process.argv.indexOf('--seite'), SEITE = mitSeite > 0 ? path.resolve(process.argv[mitSeite + 1] || '') : '';
if (!arbeit || arbeit.startsWith(ORT + path.sep) || arbeit === ORT) { console.error('Aufruf: node poe2/quellen/aktualisieren.js <Arbeitsordner außerhalb des Projekts> [--alles | --nur-preise] [--seite <Ordner>]'); process.exit(1); }
fs.mkdirSync(arbeit, { recursive: true });
const t0 = Date.now(), sage = (t) => console.log(t);

function lauf(befehl, args, o) {
  const r = spawnSync(befehl, args, Object.assign({ encoding: 'utf8', maxBuffer: 3e8, timeout: 240000 }, o));
  if (r.status !== 0) throw new Error(`${path.basename(befehl)} ${args.slice(0, 3).join(' ')}: ${String(r.stderr || r.error || r.stdout).trim().split('\n').slice(-6).join('\n').slice(0, 1500)}`);
  return r.stdout;
}
const parallel = (befehl, args, o) => new Promise((ok, nein) => { const p = spawn(befehl, args, Object.assign({ stdio: ['ignore', 'pipe', 'pipe'] }, o)); let a = '', f = ''; p.stdout.on('data', (x) => { a += x; }); p.stderr.on('data', (x) => { f += x; }); p.on('error', nein); p.on('close', (c) => (c === 0 ? ok(a) : nein(new Error(`${befehl} ${args.slice(0, 2).join(' ')}: ${f.trim().slice(-600)}`)))); });
const summe = (t) => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);

/** Nur die nötigen Dateien der neuesten Fassung holen. */
async function hole(k) {
  const ziel = path.join(arbeit, k);
  fs.rmSync(ziel, { recursive: true, force: true });
  await parallel('git', ['clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', `https://github.com/${QUELLEN[k].projekt}`, ziel]);
  await parallel('git', ['-C', ziel, 'sparse-checkout', 'set', '--no-cone', ...QUELLEN[k].muster]);
  await parallel('git', ['-C', ziel, 'checkout', '-q']);
  return (await parallel('git', ['-C', ziel, 'rev-parse', 'HEAD'])).trim();
}

/* ---- Vergleich alt/neu in Worten */
const TITEL = { unikate: ['Unikat', 'Unikate'], waehrung: ['Währung', 'Währungen'], runen: ['Rune', 'Runen'], gemmen: ['Gemme', 'Gemmen'], basen: ['Basis', 'Basen'], mods: ['Mod', 'Mods'], passive: ['Passive', 'Passive'], chancen: ['Mod-Chance', 'Mod-Chancen'], werkbank: ['Rezept', 'Rezepte'], glossar: ['Spielbegriff', 'Spielbegriffe'] };
function vergleiche(alt, neu) {
  const l = [];
  for (const t of Object.keys(TITEL)) {
    const a = alt.tabellen[t], b = neu.tabellen[t], dazu = Object.keys(b).filter((n) => !(n in a)), weg = Object.keys(a).filter((n) => !(n in b)), anders = Object.keys(b).filter((n) => n in a && a[n] !== b[n]);
    if (dazu.length || weg.length || anders.length) l.push({ t, dazu, weg, anders, von: Object.keys(a).length, auf: Object.keys(b).length });
  }
  return l;
}
/** Ein englischer Satz für die Seite „What's new“. Nur, was Spielern etwas sagt. */
const WORT = { unikate: ['unique', 'uniques'], waehrung: ['currency item', 'currency items'], runen: ['rune', 'runes'], gemmen: ['gem', 'gems'], basen: ['base', 'bases'], mods: ['mod', 'mods'], passive: ['passive', 'passives'] };
function satz(l) {
  const teil = [];
  for (const x of l) {
    if (!WORT[x.t]) continue;
    const z = (n, was) => `${n} ${was} ${WORT[x.t][n === 1 ? 0 : 1]}`, namen = x.t !== 'mods' && x.t !== 'passive' && x.dazu.length <= 4 ? ` (${x.dazu.join(', ')})` : '';
    if (x.dazu.length) teil.push(z(x.dazu.length, 'new') + namen);
    if (x.anders.length) teil.push(z(x.anders.length, 'changed'));
    if (x.weg.length) teil.push(z(x.weg.length, 'removed'));
  }
  if (!teil.length && l.some((x) => x.t === 'chancen')) teil.push('Mod chances adjusted');
  return teil.length ? teil.join(', ') + '.' : '';
}

/* ---- Was ist neu */
const NEUES = path.join(DATEN, 'neues.js');
function trageEin(eintrag) {
  const l = F.kopie(F.lies(NEUES).neues);
  if (l.some((x) => x.t === eintrag.t && x.x === eintrag.x)) return; // steht schon da
  F.schreibeNeues(NEUES, [eintrag, ...l.filter((x) => !(x.d === eintrag.d && x.t === eintrag.t))]);
}

/* ---- Stand der privaten Seite: Dort sind Preisverlauf, Neuigkeiten und Builds immer vollständig, auch wenn ein Lauf nicht pushen durfte */
let VORHER = DATEN; // womit neue Spieldaten verglichen werden
function vonDerSeite(ordner) {
  const da = (n) => path.join(ordner, n + '.js'), hier = (n) => path.join(DATEN, n + '.js'), teil = [];
  if (!fs.existsSync(da('preise')) || !fs.existsSync(da('verlauf')) || !fs.existsSync(da('neues'))) { console.error(`In ${ordner} fehlen preise.js, verlauf.js oder neues.js.`); process.exit(1); }
  const p = F.lies(da('preise')).preise.stand;
  if (p > F.lies(hier('preise')).preise.stand) { fs.copyFileSync(da('preise'), hier('preise')); teil.push('Preise vom ' + p); }
  const v0 = F.lies(hier('verlauf')).verlauf, v = F.verlaufVereint(v0, F.lies(da('verlauf')).verlauf), n0 = F.kopie(F.lies(hier('neues')).neues), n = F.neuesVereint(n0, F.kopie(F.lies(da('neues')).neues));
  if (JSON.stringify(v) !== JSON.stringify(v0)) { F.schreibeVerlauf(hier('verlauf'), v); teil.push(`Verlauf mit ${v.tage.length} Tagen`); }
  if (n.length > n0.length) { F.schreibeNeues(hier('neues'), n); teil.push(`${n.length - n0.length} Neuigkeiten`); }
  // Builds gibt es auf der Seite erst seit dem 27.12.2026. Der jüngere Stand gilt ganz
  if (fs.existsSync(da('builds'))) { const zeit = (d) => F.lies(d).builds.zeit || ''; if (zeit(da('builds')) > zeit(hier('builds'))) { fs.copyFileSync(da('builds'), hier('builds')); teil.push('Builds vom ' + F.lies(hier('builds')).builds.stand); } }
  if (TABELLEN.every((t) => fs.existsSync(da(t)))) VORHER = ordner;
  sage(teil.length ? `Von der privaten Seite übernommen: ${teil.join(', ')}` : 'Die private Seite hat nichts, was hier fehlt.');
}

(async () => {
  const stand = JSON.parse(fs.readFileSync(STAND, 'utf8')), heute = new Date().toISOString().slice(0, 10);
  let baufehler = '', geaendert = false;
  if (SEITE) vonDerSeite(fs.existsSync(path.join(SEITE, 'daten')) ? path.join(SEITE, 'daten') : SEITE);

  /* 1. Gibt es Neues? */
  let frisch = {};
  if (!NURPREISE) try {
    frisch = Object.fromEntries(await Promise.all(Object.keys(QUELLEN).map(async (k) => [k, (await parallel('git', ['ls-remote', `https://github.com/${QUELLEN[k].projekt}`, 'HEAD'])).split('\t')[0]])));
  } catch (e) { baufehler = 'Quellen nicht erreichbar: ' + e.message; }
  const neuDa = Object.keys(frisch).filter((k) => frisch[k] !== (stand.quellen[k] || {}).commit);
  if (!baufehler && !NURPREISE) sage(neuDa.length ? `Neue Fassung bei: ${neuDa.map((k) => QUELLEN[k].projekt).join(', ')}` : 'Spieldaten: keine Änderung bei den Quellen.');

  /* 2. Spieldaten neu bauen. Erst daneben, dann vergleichen, dann übernehmen */
  if (!baufehler && !NURPREISE && (neuDa.length || ALLES)) {
    try {
      const commits = Object.fromEntries(await Promise.all(Object.keys(QUELLEN).map(async (k) => [k, await hole(k)]))), neu = path.join(arbeit, 'daten_neu'), bilder = path.join(arbeit, 'bilder.json');
      fs.rmSync(neu, { recursive: true, force: true }); fs.mkdirSync(neu, { recursive: true });
      const o = (k) => path.join(arbeit, k);
      const bericht = lauf('python3', ['-I', '-B', path.join(__dirname, 'daten_bauen.py'), o('repoe'), o('affixsmith'), o('pob'), o('exilemcp'), neu, bilder]);
      const abzug = (d) => JSON.parse(lauf(process.execPath, [__filename, '--abzug', d]));
      const a = abzug(VORHER), b = abzug(neu), l = vergleiche(a, b), fassung = fs.readFileSync(path.join(o('repoe'), 'version.txt'), 'utf8').trim(), kurz = fassung.split('.').slice(0, 3).join('.');
      const geschrumpft = Object.keys(TITEL).filter((t) => Object.keys(b.tabellen[t]).length < 0.9 * Object.keys(a.tabellen[t]).length);
      if (geschrumpft.length) throw new Error(`Verdächtig: mehr als ein Zehntel weg bei ${geschrumpft.map((t) => TITEL[t][1]).join(', ')}. Nichts übernommen, bitte ansehen (${neu}).`);
      sage(`Spieldaten gebaut: Version ${fassung} (vorher ${stand.quellen.repoe.fassung})`);
      if (kurz !== stand.quellen.repoe.fassung.split('.').slice(0, 3).join('.')) sage('*** NEUE SPIELVERSION: Patchnotizen lesen und REGELN.md, regeln.js und texte.js abgleichen. ***');
      for (const x of l) sage(`  ${TITEL[x.t][1]}: ${x.von} → ${x.auf}, ${x.dazu.length} neu, ${x.anders.length} geändert, ${x.weg.length} weg` + [['neu', x.dazu], ['geändert', x.anders], ['weg', x.weg]].filter(([, y]) => y.length).map(([w, y]) => `\n    ${w}: ${y.slice(0, 12).join(' | ')}${y.length > 12 ? ' …' : ''}`).join(''));
      if (!l.length) sage('  inhaltlich unverändert');
      for (const t of DAZU) if (!fs.existsSync(path.join(neu, t + '.js'))) sage(`  ${t}.js ließ sich nicht bauen und bleibt, wie sie war: ${(bericht.match(new RegExp(`^${t} fehlt.*$`, 'mi')) || [''])[0]}`);
      for (const t of [...TABELLEN, ...DAZU.filter((n) => fs.existsSync(path.join(neu, n + '.js')))]) { const d = t + '.js', x = fs.readFileSync(path.join(neu, d)); if (!x.equals(fs.readFileSync(path.join(DATEN, d)))) { fs.writeFileSync(path.join(DATEN, d), x); geaendert = true; } }
      /* Bilderbögen: die Nummern der Bilder stehen in den Daten, also immer zusammen erneuern */
      const listen = JSON.parse(fs.readFileSync(bilder, 'utf8')), summen = Object.fromEntries(Object.keys(listen).map((k) => [k, summe(JSON.stringify(listen[k]))])), faellig = Object.keys(listen).filter((k) => ALLES || summen[k] !== stand.bilder[k]);
      if (faellig.length) { lauf('python3', ['-I', '-B', path.join(__dirname, 'bilder_bauen.py'), o('repoe'), bilder, path.join(ORT, 'bilder'), ...faellig]); sage(`Bilder neu: ${faellig.join(', ')}`); geaendert = true; }
      Object.assign(stand.bilder, summen);
      for (const k of Object.keys(QUELLEN)) stand.quellen[k] = { projekt: QUELLEN[k].projekt, commit: commits[k] };
      stand.quellen.repoe.fassung = fassung;
      const s = satz(l);
      if (s) trageEin({ d: heute, art: 'spiel', t: `Game data ${kurz}`, x: s });
      fs.writeFileSync(path.join(arbeit, 'bau.txt'), bericht);
      fs.writeFileSync(STAND, JSON.stringify(stand, null, 1) + '\n');
    } catch (e) { baufehler = e.message; }
  }
  if (baufehler) sage(`FEHLER bei den Spieldaten, sie bleiben auf dem alten Stand:\n  ${baufehler}`);

  /* 3. Preise */
  const p = spawnSync(process.execPath, [path.join(__dirname, 'preise_holen.js')], { encoding: 'utf8' });
  sage((p.stdout + p.stderr).trim());

  /* 4. Passen die Builds noch zu den Spieldaten? Wenn nicht, zeigt die App den Rest, und neue Preise kommen trotzdem an */
  const bp = spawnSync(process.execPath, [path.join(__dirname, 'builds_pflegen.js'), 'pruefe'], { encoding: 'utf8' });
  sage(bp.status ? `*** BUILDS NACHZIEHEN: Diese Angaben passen nicht mehr zu den Spieldaten. ***\n${(bp.stdout + bp.stderr).trim()}` : `Builds: ${bp.stdout.trim()}`);
  /* Was ihre Ausrüstung mit den neuen Preisen kostet. Klappt das nicht, bleiben die alten Zahlen stehen, die Seite nennt ihren Tag */
  const kp = spawnSync(process.execPath, [path.join(__dirname, 'kosten_rechnen.js')], { encoding: 'utf8', timeout: 300000 });
  sage((kp.stdout + kp.stderr).trim() || 'Kosten der Ausrüstung nicht erneuert.');

  /* 5. Prüfen */
  lauf(process.execPath, [path.join(__dirname, 'version_setzen.js')]);
  const q = spawnSync(process.execPath, [path.join(__dirname, 'pruefen.js'), ...(geaendert ? [] : ['kurz'])], { encoding: 'utf8', maxBuffer: 5e7, env: Object.assign({}, process.env, { BUILDS_WARNEN: '1' }) });
  sage((q.stdout + q.stderr).trim());
  sage(`Fertig nach ${Math.round((Date.now() - t0) / 1000)} s. ${q.status ? 'PRÜFUNG FEHLGESCHLAGEN, nichts hochladen.' : 'Alle Prüfungen bestanden.'}${p.status ? ' Preise nicht erneuert.' : ''}`);
  process.exit(q.status ? 1 : baufehler ? 2 : 0);
})();
