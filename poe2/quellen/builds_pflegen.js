/* Hält daten/builds.js aktuell: Noten eintragen, Anteile fortschreiben, Builds aufnehmen oder herausnehmen. Jede Änderung wird
   geprüft, bevor sie in die Datei kommt.
     node poe2/quellen/builds_pflegen.js                                    Rangliste, Anteile und welche Quellen heute dran sind
     … note <quelle> <build oder "Aszendenz"> <S|A|B|C|D|weg>               Note einer Rangliste; Aszendenz-Listen beim Namen der Aszendenz
     … gesehen <quelle> [<quelle> …]                                       Ranglisten angesehen, nichts Neues: nur das Datum
     … quelle <kennung> "<Name>" <https-Adresse> [asz]                      neue Rangliste; asz = benotet ganze Aszendenzen
     … anteile <quelle> <Tag> "Master at Arms=23, Titan=5, …"               wie viel Prozent aller Charaktere, je Aszendenz
     … gespielt <build> <Prozent|weg> [Tag]                                 wie viel Prozent aller Charaktere genau diesen Build spielen
     … notiz <build> <+|-|=> "<englischer Satz>" [Tag]                      was ein Patch an dem Build geändert hat
     … patch <Nummer>                                                      Spielversion, auf die sich alles bezieht
     … zeig <build>                                                        alle Angaben als JSON, auch als Vorlage für einen neuen
     … neu <datei.json>                                                    neuer Build (gleiche Felder wie die anderen) oder ein ganzer Ersatz;
                                                                           rechnet auch gleich aus, was seine Ausrüstung kostet
     … raus <build> "<englischer Grund>"                                   Build herausnehmen, er steht noch zwei Wochen unter „Left the list“
     … pruefe                                                              nur prüfen, Rückgabe 1 bei Fehlern
   Nach jeder Änderung rechnet es die Stufen neu und schreibt in daten/neues.js, wer heute auf- oder abgestiegen ist (ein Eintrag je Tag). */
'use strict';
const fs = require('fs'), path = require('path');
const DATEN = path.join(__dirname, '..', 'daten'), DATEI = path.join(DATEN, 'builds.js'), NEUES = path.join(DATEN, 'neues.js');
const F = require('./fortschreiben.js');
globalThis.POE2D = globalThis.POE2D || {};
for (const f of ['craft', 'waehrung', 'unikate', 'gemmen', 'baum']) if (!globalThis.POE2D[f]) require(`../daten/${f}.js`);
for (const f of ['regeln', 'texte', 'wunsch', 'baumwerk', 'buildwerk']) require(`../${f}.js`);
const D = globalThis.POE2D, V = globalThis.POE2V, Q = globalThis.POE2Q, L = globalThis.POE2F;

/** Alle Felder eines Builds in der Reihenfolge der Datei. */
const LEER = JSON.stringify({ id: '', name: '', asz: '', bild: '', kurz: '', so: '', gut: [], schlecht: [], art: [], stimmen: {}, gemmen: [], asz_folge: [], passive: [], profil: [], teile: [], unikate: [], notizen: [], links: [] });
const TITEL = 'Build rankings', ARTEN = ['starter', 'cheap', 'maps', 'bosses', 'tanky', 'easy'], TAG = /^\d{4}-\d{2}-\d{2}$/, STUFE = /^[SABCD]$/;
const heute = () => new Date().toISOString().slice(0, 10);

/* ---- Datei lesen und schreiben. Je Feld eine Zeile, damit Änderungen gut zu lesen sind */
const lies = (datei) => F.kopie(F.lies(datei || DATEI).builds);
const KOPF = `/* Die besten Builds mit Noten aus bekannten Ranglisten. Gepflegt mit quellen/builds_pflegen.js, gerechnet wird in buildwerk.js.
   stand: Tag der letzten Pflege, zeit: genauer Zeitpunkt, der jüngere gewinnt beim Zusammenführen mit der privaten Seite
   quellen: { n: Name, u: Adresse, d: zuletzt angesehen, asz: benotet ganze Aszendenzen } · anteile: Prozent aller Charaktere je Tag
   asz: Noten für ganze Aszendenzen · liste: die Builds · weg: herausgenommene. Eine Note ist [jetzt, geändert am, davor].
   klassen: { Klasse: [Aszendenzen] }, beim Schreiben aus daten/baum.js übernommen. */
`;
const klassen = () => Object.fromEntries(D.baum.klassen.map((k) => [k[1], k[3].map((a) => a[1])]).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
function text(B) {
  const j = JSON.stringify, je = (o) => Object.entries(o).map(([k, w]) => `${j(k)}:${j(w)}`).join(',\n');
  return `${KOPF}(globalThis.POE2D = globalThis.POE2D || {}).builds = {
"stand":${j(B.stand)},"zeit":${j(B.zeit)},"patch":${j(B.patch)},"liga":${j(B.liga)},
"klassen":${j(klassen())},
"quellen":{
${je(B.quellen)}},
"anteile":[
${B.anteile.map((x) => j(x)).join(',\n')}],
"asz":{
${je(B.asz)}},
"liste":[
${B.liste.map((b) => `{${Object.entries(b).map(([k, w]) => `${j(k)}:${j(w)}`).join(',\n ')}}`).join(',\n\n')}],
"weg":[
${B.weg.map((x) => j(x)).join(',\n')}]
};
`;
}

/* ---- Prüfen: Stimmen alle Namen, sind die Wünsche verständlich, passt der Baum? */
const ascii = (t) => typeof t === 'string' && !/[<>]/.test(t);
/** Was stimmt am Wunsch für ein Teil nicht? Leer, wenn alles verstanden wird. Einmal je Satz, das Verstehen dauert. */
const wuensche = new Map();
function wunschFehler(wunsch) {
  if (!wuensche.has(wunsch)) {
    const x = L.lies(wunsch), en = (y) => (y.f ? y.f.en : JSON.stringify(y).slice(0, 80));
    wuensche.set(wunsch, !x || !x.k ? 'Art des Gegenstands nicht verstanden' : [x.offen.length && 'nicht verstanden: ' + x.offen.join(', '), x.fehlt.length && 'gibt es dort nicht: ' + x.fehlt.map(en).join(', '), x.zuviel.length && 'zu viel: ' + x.zuviel.map((y) => en(y) + ' ' + y.grund).join(', '), !x.w.length && 'kein Mod'].filter(Boolean).join('; '));
  }
  return wuensche.get(wunsch);
}
/** Alle Fehler als Sätze, leer = alles gut. baeume = nur bei diesen Builds den Baum rechnen, ohne Angabe bei allen. */
function pruefe(B, baeume) {
  const f = [], sag = (w, t) => f.push(`${w}: ${t}`), asz = new Set(D.baum.klassen.flatMap((k) => k[3].map((a) => a[1])));
  const gemme = new Map(D.gemmen.map((g) => [g[0], g[2]])), mitBild = new Set([...D.gemmen.filter((g) => g[12] >= 0), ...D.craft.basen.filter((x) => x[5] >= 0)].map((x) => x[0])), unikat = new Set(D.unikate.map((u) => u[0]));
  if (!TAG.test(B.stand)) sag('stand', 'kein Tag'); if (!(Date.parse(B.zeit) > 0)) sag('zeit', 'kein Zeitpunkt'); if (!/^\d+\.\d+/.test(B.patch)) sag('patch', 'keine Version');
  for (const [k, q] of Object.entries(B.quellen)) { if (!/^[a-z0-9]+$/.test(k)) sag(k, 'Kennung nur aus a-z und 0-9'); if (!ascii(q.n) || !q.n || !/^https:\/\/[^\s"<>]+$/.test(q.u) || !TAG.test(q.d)) sag('Quelle ' + k, 'Name, https-Adresse oder Tag fehlt'); }
  const note = (w, q, v, istAsz) => { const s = B.quellen[q]; if (!s) sag(w, `Quelle ${q} gibt es nicht`); else if (!!s.asz !== istAsz) sag(w, `${q} benotet ${s.asz ? 'Aszendenzen, nicht Builds' : 'Builds, nicht Aszendenzen'}`); if (!Array.isArray(v) || !STUFE.test(v[0]) || (v.length > 1 && (!TAG.test(v[1]) || (v.length > 2 && (!STUFE.test(v[2]) || v[2] === v[0]))))) sag(w, `Note von ${q} ist keine: ${JSON.stringify(v)}`); };
  for (const [a, l] of Object.entries(B.asz)) { if (!asz.has(a)) sag('asz', `keine Aszendenz: ${a}`); for (const q in l) note(a, q, l[q], true); }
  for (const x of B.anteile) { if (!TAG.test(x.d) || !B.quellen[x.q]) sag('anteile', `Tag oder Quelle fehlt: ${x.d} ${x.q}`); let s = 0; for (const [a, p] of Object.entries(x.asz)) { if (!asz.has(a)) sag('anteile', `keine Aszendenz: ${a}`); if (!(p >= 0 && p < 100)) sag('anteile', `${a}: ${p}`); s += p; } if (s > 103) sag('anteile', `${x.d}: zusammen ${s} %`); }
  const da = new Set();
  for (const b of B.liste) {
    const w = b.id;
    if (!/^[a-z0-9-]{3,60}$/.test(w)) sag(w, 'Kennung nur aus a-z, 0-9 und Bindestrich'); if (da.has(w)) sag(w, 'gibt es zweimal'); da.add(w);
    if (!asz.has(b.asz)) { sag(w, `keine Aszendenz: ${b.asz}`); continue; }
    if (!mitBild.has(b.bild)) sag(w, `Bild: weder Gemme noch Basis mit Bild: ${b.bild}`);
    for (const k of ['name', 'kurz', 'so']) if (!ascii(b[k]) || !b[k]) sag(w, `${k} fehlt oder enthält < >`);
    if (b.kurz && b.kurz.length > 95) sag(w, `kurz ist zu lang (${b.kurz.length})`); if (b.so && b.so.length > 420) sag(w, `so ist zu lang (${b.so.length})`);
    for (const k of ['gut', 'schlecht']) if (!Array.isArray(b[k]) || !b[k].length || !b[k].every((t) => ascii(t) && t.length <= 110)) sag(w, `${k}: fehlt oder zu lang`);
    if (!Array.isArray(b.art) || b.art.some((x) => !ARTEN.includes(x))) sag(w, `art: nur ${ARTEN.join(', ')}`);
    for (const q in b.stimmen) note(w, q, b.stimmen[q], false);
    if (!b.stufe || !STUFE.test(b.stufe[0]) || (b.stufe.length > 1 && !(TAG.test(b.stufe[1]) && STUFE.test(b.stufe[2])))) sag(w, `stufe: ${JSON.stringify(b.stufe)}`);
    if (b.spielt && !(b.spielt[0] > 0 && TAG.test(b.spielt[1]))) sag(w, 'spielt: [Prozent, Tag]'); if (b.neu && !TAG.test(b.neu)) sag(w, 'neu: kein Tag');
    if (!b.gemmen.length) sag(w, 'keine Gemmen');
    for (const [g, l] of b.gemmen) { if (!gemme.has(g) || gemme.get(g) === 'u') sag(w, `keine Fertigkeit: ${g}`); for (const s of l) if (gemme.get(s) !== 'u') sag(w, `keine Unterstützungsgemme: ${s}`); }
    for (const [u, t] of b.unikate) { if (!unikat.has(u)) sag(w, `kein Unikat: ${u}`); if (!ascii(t) || !t) sag(w, `${u}: wozu?`); }
    for (const [d, z, t] of b.notizen) if (!TAG.test(d) || !/^[+\-=]$/.test(z) || !ascii(t) || t.length > 160) sag(w, `Notiz: ${d} ${z} ${t}`);
    for (const [n, u] of b.links) if (!ascii(n) || !/^https:\/\/[^\s"<>]+$/.test(u)) sag(w, `Link: ${n}`); if (!b.links.length) sag(w, 'kein Link zu einer Anleitung');
    for (const [name, wunsch] of b.teile) { const t = wunschFehler(wunsch); if (t) sag(w, `${name}: ${wunsch} → ${t}`); }
    if (baeume && !baeume.includes(b.id)) continue;
    const e = Q.baum(b);
    if (e.fehlt.length) sag(w, `gibt es auf dem Baum nicht: ${e.fehlt.join(', ')}`);
    if (e.punkte > V.PUNKTE.stufen + V.PUNKTE.aufgaben) sag(w, `${e.punkte} Passivpunkte sind zu viele`); if (e.punkteAsz > V.PUNKTE.asz) sag(w, `${e.punkteAsz} Aszendenzpunkte sind zu viele`);
    if (e.zp.length < 5) sag(w, 'weniger als fünf Schlüsselpassive');
  }
  for (const x of B.weg) if (!TAG.test(x.d) || !ascii(x.name) || !ascii(x.x)) sag('weg', JSON.stringify(x));
  return f;
}

/* ---- Wer ist an diesem Tag auf- oder abgestiegen, neu oder weg? In Worten, für „What’s new“ */
function satz(B, tag) {
  const l = Q.rang(B), je = (titel, t) => (t.length ? `${titel}: ${t.join(', ')}.` : ''), neu = l.filter((x) => x.b.neu === tag), wechsel = l.filter((x) => x.b.neu !== tag && x.b.stufe[1] === tag && x.b.stufe[2]);
  const [hoch, runter] = [1, -1].map((r) => wechsel.filter((x) => r * (Q.WERT[x.b.stufe[0]] - Q.WERT[x.b.stufe[2]]) > 0).map((x) => `${x.b.name} from ${x.b.stufe[2]} to ${x.b.stufe[0]}`));
  return [je('New', neu.map((x) => `${x.b.name} (${x.stufe})`)), je('Better', hoch), je('Worse', runter), je('No longer listed', B.weg.filter((x) => x.d === tag).map((x) => x.name))].filter(Boolean).join(' ');
}
/** Der Eintrag eines Tages entsteht jedes Mal neu aus den Daten. Ist nichts mehr zu sagen, verschwindet er wieder. */
function trageEin(B, tag, datei) {
  const s = satz(B, tag), l = F.kopie(F.lies(datei).neues), schon = l.find((x) => x.d === tag && x.t === TITEL);
  if (s ? !schon || schon.x !== s : schon) F.schreibeNeues(datei, F.neuesVereint(s ? [{ d: tag, art: 'spiel', t: TITEL, x: s, h: 'builds' }] : [], l.filter((x) => x !== schon)));
  return s;
}

/** Jeden Tag die vier Quellen, die am längsten nicht angesehen wurden, so kommt jede etwa alle drei bis vier Tage dran. */
const faellig = (B, tag) => Object.entries(B.quellen).filter(([, q]) => q.d < tag).sort((x, y) => (x[1].d < y[1].d ? -1 : x[1].d > y[1].d ? 1 : 0)).slice(0, 4).map((x) => x[0]);
function zeige(B, tag) {
  const aus = [`Stand ${B.stand}, Patch ${B.patch}, ${B.liste.length} Builds\n`], sag = (t) => aus.push(t);
  for (const x of Q.rang(B)) sag(`${x.stufe} ${x.p.toFixed(2)} ${({ hoch: '↑', runter: '↓', neu: '*' })[x.trend] || ' '} ${x.b.id.padEnd(32)} ${Q.noten(B, x.b).map((n) => `${n.q}${n.asz ? '°' : ''}:${n.davor ? n.davor + '→' : ''}${n.s}`).join(' ')}`);
  sag('° = Note für die ganze Aszendenz, alle zusammen sind eine Stimme.');
  const a = D.baum.klassen.flatMap((k) => k[3].map((x) => x[1])).map((n) => [n, Q.anteil(B, n)]).filter((x) => x[1]).sort((x, y) => y[1].jetzt - x[1].jetzt);
  sag('\nAnteile: ' + a.map(([n, x]) => `${n} ${x.jetzt}${x.davor !== null ? ` (${x.davor})` : ''}`).join(', '));
  const l = Object.entries(B.quellen).sort((x, y) => (x[1].d < y[1].d ? -1 : 1)), dran = faellig(B, tag);
  sag('\nQuellen, zuletzt angesehen (» = heute dran):');
  for (const [k, q] of l) sag(`${dran.includes(k) ? '»' : ' '} ${q.d} ${k.padEnd(12)} ${q.n}${q.asz ? ' (Aszendenzen)' : ''} ${q.u}`);
  return aus.join('\n');
}

/** Führt einen Befehl aus und gibt die Antwort zurück. Geht etwas nicht, bleibt die Datei, wie sie ist, und es gibt einen Fehler.
    wo = { datei, neues, tag } für Tests */
function tu(args, wo) {
  const { datei = DATEI, neues = NEUES, tag: T = heute() } = wo || {}, [befehl, ...r] = args, B = lies(datei), nein = (t) => { throw new Error(t); };
  const build = (n) => B.liste.find((x) => x.id === n) || nein(`Build ${n} gibt es nicht. Da sind: ${B.liste.map((x) => x.id).join(', ')}`), quelle = (n) => B.quellen[n] || nein(`Quelle ${n} gibt es nicht. Da sind: ${Object.keys(B.quellen).join(', ')}`);
  if (!befehl) return zeige(B, T);
  if (befehl === 'pruefe') { const f = pruefe(B); return f.length ? nein(f.join('\n')) : `Alles gut: ${B.liste.length} Builds.`; }
  if (befehl === 'zeig') return JSON.stringify(build(r[0]), null, 1);
  let baeume = []; // bei welchen Builds der Baum neu zu prüfen ist
  const BEFEHLE = {
    note([q, an, s]) {
      const l = quelle(q).asz ? (B.asz[an] || (B.asz[an] = {})) : build(an).stimmen;
      if (s === 'weg') delete l[q]; else if (STUFE.test(s || '')) l[q] = Q.weiter(l[q], s, T); else nein('Stufe S, A, B, C, D oder weg');
      quelle(q).d = T;
    },
    gesehen(l) { if (!l.length) nein('Welche Quelle?'); for (const q of l) quelle(q).d = T; },
    quelle([k, n, u, a]) { B.quellen[k] = Object.assign({ n, u, d: T }, a === 'asz' ? { asz: 1 } : {}); },
    anteile([q, d, t]) {
      const asz = Object.fromEntries((t || '').split(',').map((x) => x.split('=')).map(([n, p]) => [n.trim(), Number(String(p).replace('%', ''))]));
      quelle(q).d = T;
      B.anteile = B.anteile.filter((x) => !(x.d === d && x.q === q)).concat([{ d, q, asz }]).sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : 0)).slice(-20);
    },
    gespielt([n, p, d]) { const b = build(n); if (p === 'weg') delete b.spielt; else b.spielt = [Number(p), d || T]; },
    notiz([n, z, t, d]) { const b = build(n); b.notizen = [[d || T, z, t], ...b.notizen].sort((x, y) => (x[0] < y[0] ? 1 : x[0] > y[0] ? -1 : 0)).slice(0, 6); },
    patch([n]) { B.patch = n; },
    neu([d]) {
      const b = Object.assign(JSON.parse(LEER), JSON.parse(fs.readFileSync(d, 'utf8'))), i = B.liste.findIndex((x) => x.id === b.id), alt = B.liste[i];
      delete b.stufe; delete b.neu; baeume = [b.id];
      if (alt) { b.stufe = alt.stufe; if (alt.neu) b.neu = alt.neu; B.liste[i] = b; } else { b.neu = T; B.liste.push(b); B.weg = B.weg.filter((x) => x.id !== b.id); }
    },
    raus([n, x]) { const b = build(n); if (!x) nein('Ein Grund fehlt'); B.liste = B.liste.filter((y) => y !== b); B.weg = [{ id: b.id, name: b.name, asz: b.asz, d: T, x }, ...B.weg].slice(0, 12); },
  };
  (BEFEHLE[befehl] || (() => nein(`Unbekannt: ${befehl}. Es gibt: ${Object.keys(BEFEHLE).join(', ')}, zeig, pruefe`)))(r);
  B.stand = T; B.zeit = new Date().toISOString();
  /* Erst die Angaben, dann die Stufen daraus: Mit falschen Angaben lässt sich nicht rechnen */
  const f = pruefe(B, baeume).filter((x) => !/: stufe: undefined$/.test(x));
  if (f.length) nein('Nichts geändert:\n' + f.join('\n'));
  Q.stufen(B, T);
  fs.writeFileSync(datei, text(B));
  const s = trageEin(B, T, neues);
  return `Eingetragen.${s ? ' Heute: ' + s : ''}`;
}

module.exports = { DATEI, NEUES, lies, text, pruefe, faellig, satz, tu };
if (require.main === module) {
  try {
    console.log(tu(process.argv.slice(2)));
    if (['neu', 'raus'].includes(process.argv[2])) process.exitCode = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'kosten_rechnen.js'), '--fehlt'], { stdio: 'inherit' }).status;
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
