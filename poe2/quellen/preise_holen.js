/* Holt frische Preise und schreibt daten/preise.js.
     node poe2/quellen/preise_holen.js             holen, prüfen, schreiben, Änderungen melden
     node poe2/quellen/preise_holen.js --zeigen    nur melden, nichts schreiben
     node poe2/quellen/preise_holen.js --zwingen   auch schreiben, wenn eine Prüfung Alarm schlägt
   Quellen: zwei offene Dateien auf GitHub, die stündlich aus poe.ninja und dem Währungstausch des Spiels entstehen. Benutzt
   werden nur die Zahlen. Fällt eine aus, reicht die andere; fallen beide aus, bleibt die alte Datei stehen (Rückgabe 1). */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

const ORT = path.join(__dirname, '..'), ZIEL = path.join(ORT, 'daten', 'preise.js'), HAND = require('./preise_hand.js');
const QUELLE_A = 'https://raw.githubusercontent.com/reyfrankie4-maker/poe2-prices/prices/prices.json'; // alles nach englischem Namen, in Göttlichen Sphären
const QUELLE_B = 'https://raw.githubusercontent.com/Dboire9/poe2_htc/prices/prices.json'; // Crafting-Währungen, Omen, Katalysatoren, in Erhabenen Sphären
const ZEIGEN = process.argv.includes('--zeigen'), ZWINGEN = process.argv.includes('--zwingen');

/** Kürzel der Quelle B → Name im Spiel */
const B_NAMEN = {
  transmute: 'Orb of Transmutation', transmute_greater: 'Greater Orb of Transmutation', transmute_perfect: 'Perfect Orb of Transmutation',
  augment: 'Orb of Augmentation', augment_greater: 'Greater Orb of Augmentation', augment_perfect: 'Perfect Orb of Augmentation',
  regal: 'Regal Orb', regal_greater: 'Greater Regal Orb', regal_perfect: 'Perfect Regal Orb', alchemy: 'Orb of Alchemy',
  chaos: 'Chaos Orb', chaos_greater: 'Greater Chaos Orb', chaos_perfect: 'Perfect Chaos Orb', exalt_greater: 'Greater Exalted Orb', exalt_perfect: 'Perfect Exalted Orb',
  annul: 'Orb of Annulment', vaal: 'Vaal Orb', divine: 'Divine Orb', fracture: 'Fracturing Orb',
  catalyst_life: 'Flesh Catalyst', catalyst_mana: 'Neural Catalyst', catalyst_defences: 'Carapace Catalyst', catalyst_physical: "Uul-Netol's Catalyst", catalyst_fire: "Xoph's Catalyst",
  catalyst_cold: "Tul's Catalyst", catalyst_lightning: "Esh's Catalyst", catalyst_chaos: "Chayula's Catalyst", catalyst_attack: 'Reaver Catalyst', catalyst_caster: 'Sibilant Catalyst',
  catalyst_speed: 'Skittering Catalyst', catalyst_attribute: 'Adaptive Catalyst', catalyst_minion: 'Necrotic Catalyst',
  'bones.jawbone': 'Preserved Jawbone', 'bones.rib': 'Preserved Rib', 'bones.collarbone': 'Preserved Collarbone', 'bones.jawbone_ancient': 'Ancient Jawbone', 'bones.rib_ancient': 'Ancient Rib', 'bones.collarbone_ancient': 'Ancient Collarbone',
  'forgemarks.iron': 'Crimson Iron', 'forgemarks.iron_greater': 'Sanguine Iron', 'forgemarks.iron_perfect': 'Sovereign Iron', 'forgemarks.hide': 'Scarlet Hide', 'forgemarks.hide_greater': 'Incurable Hide', 'forgemarks.hide_perfect': 'Undying Hide',
  'forgemarks.gold': 'Vermilion Gold', 'forgemarks.gold_greater': 'Auric Gold', 'forgemarks.gold_perfect': 'Eternal Gold',
};

for (const d of ['waehrung', 'gemmen', 'unikate']) require(path.join(ORT, 'daten', d + '.js'));
require('../rechner.js');
const F = require('./fortschreiben.js'), VERLAUF = path.join(ORT, 'daten', 'verlauf.js');
const D = globalThis.POE2D;
const alt = (() => { try { require(ZIEL); return D.preise; } catch (e) { return null; } })();
const bekannt = new Set([...D.waehrung.liste.filter((x) => !x[8]).map((x) => x[0]), ...D.waehrung.runen.map((x) => x[0]), ...D.gemmen.map((x) => x[0])]);
const unikate = new Set(D.unikate.map((x) => x[0]));

/** Auf drei zählende Stellen runden: 0,268 · 14,4 · 3 710 */
const rund = (n) => Number(Number(n).toPrecision(3));
const gut = (n) => typeof n === 'number' && Number.isFinite(n) && n > 0;
const warnungen = [];

function hole(url) {
  try { return JSON.parse(execFileSync('curl', ['-fsSL', '--retry', '3', '--retry-delay', '3', '--max-time', '60', url], { encoding: 'utf8', maxBuffer: 5e7, stdio: ['ignore', 'pipe', 'pipe'] })); } catch (e) {
    warnungen.push(`Quelle nicht erreichbar: ${url.split('/').slice(3, 5).join('/')} (${String(e.stderr || e.message).trim().split('\n')[0].slice(0, 120)})`);
    return null;
  }
}
const alter = (iso) => (Date.now() - Date.parse(iso)) / 36e5;
/** Zu alt oder aus einer anderen Liga als die andere Quelle? Dann nicht benutzen. */
function brauchbar(name, iso, liga) {
  if (!(alter(iso) < 72)) { warnungen.push(`${name}: Stand ${iso} ist älter als drei Tage, nicht benutzt`); return false; }
  return typeof liga === 'string' && liga.length > 0;
}

function leseA() {
  const a = hole(QUELLE_A);
  if (!a || !a.rates || !gut(a.rates.exalted) || !a.x || !a.u || !brauchbar('Quelle A', a.at, a.league)) return null;
  const k = a.rates.exalted, liste = new Map(), uni = new Map();
  for (const [n, d] of Object.entries(a.x)) if (gut(d)) liste.set(n, d * k);
  liste.set('Divine Orb', k);
  for (const [n, l] of Object.entries(a.u)) if (Array.isArray(l)) uni.set(n, l.filter((x) => gut(x[1])).map(([b, d, m]) => [String(b), rund(d * k), Math.max(0, Math.round(m) || 0)]).sort((x, y) => y[2] - x[2]));
  return { stand: a.at, liga: a.league, divine: k, liste, uni };
}
function leseB() {
  const b = hole(QUELLE_B);
  if (!b || !b.prices || !brauchbar('Quelle B', b.updatedAt, b.league)) return null;
  const liste = new Map(), omen = new Map([...bekannt].filter((n) => /^Omen /.test(n)).map((n) => [n.replace(/ /g, '').toLowerCase(), n]));
  for (const [k, n] of Object.entries(B_NAMEN)) { const [t, u] = k.includes('.') ? k.split('.') : ['prices', k], w = b[t] && b[t][u]; if (gut(w)) liste.set(n, w); }
  for (const [k, w] of Object.entries(b.omens || {})) { const n = omen.get(k.toLowerCase()); if (n && gut(w)) liste.set(n, w); }
  return { stand: b.updatedAt, liga: b.league, divine: gut(b.prices.divine) ? b.prices.divine : 0, liste };
}

const a = leseA(), b0 = leseB();
if (!a && !b0) { console.error('Keine Preisquelle brauchbar, daten/preise.js bleibt, wie sie ist.\n' + warnungen.join('\n')); process.exit(1); }
const liga = (a || b0).liga, b = b0 && a && b0.liga !== a.liga ? (warnungen.push(`Quelle B nennt eine andere Liga (${b0.liga}), nicht benutzt`), null) : b0;
const neueLiga = !!alt && alt.liga && alt.liga !== liga;

/* Nennen beide einen Preis, gilt A. Liegen sie weit auseinander, zählt der Wert, der näher am letzten Preis liegt. */
const liste = {}, strittig = [];
const nah = (x, y) => Math.abs(Math.log(x / y));
for (const n of [...bekannt].sort()) {
  const x = a && a.liste.get(n), y = b && b.liste.get(n), v = !neueLiga && alt && alt.liste[n];
  let w = x || y;
  if (x && y && nah(x, y) > Math.log(2.5)) { w = gut(v) ? (nah(x, v) <= nah(y, v) ? x : y) : Math.sqrt(x * y); strittig.push(`${n}: ${rund(x)} oder ${rund(y)}`); }
  if (gut(w)) liste[n] = rund(w);
}
const divine = Math.round(liste['Divine Orb'] || (alt && alt.divine) || 300);
liste['Divine Orb'] = divine; liste['Exalted Orb'] = 1;

/* Ausreißer: In den Verlauf kommt der Wert der Quelle, gerechnet wird ohne Sprünge für einen einzigen Tag (glatt in rechner.js) */
const verlauf = F.verlaufWeiter(fs.existsSync(VERLAUF) ? F.lies(VERLAUF).verlauf : null, liga, (a || b).stand.slice(0, 10), liste), roh = Object.assign({}, liste), beruhigt = [];
if (verlauf) for (const n of Object.keys(liste)) {
  if (n === 'Divine Orb' || n === 'Exalted Orb') continue;
  const w = globalThis.POE2W.glatt(verlauf.preise[n]).pop();
  if (w !== liste[n]) { beruhigt.push(`${n}: ${liste[n]} → ${w}`); liste[n] = w; }
}

/* Was heute niemand nennt: letzter bekannter Preis dieser Liga, sonst die Handliste */
const altListe = {}, vorrat = Object.assign({}, HAND.liste, neueLiga || !alt ? {} : Object.assign({}, alt.alt && alt.alt.liste, alt.liste));
for (const n of Object.keys(vorrat).sort()) if (bekannt.has(n) && !(n in liste) && gut(vorrat[n])) altListe[n] = vorrat[n];

const uni = {};
if (a) for (const [n, l] of [...a.uni].sort((x, y) => (x[0] < y[0] ? -1 : 1))) if (unikate.has(n) && l.length) uni[n] = l;
const stand = (a || b).stand, unikatStand = a ? a.stand : alt && alt.unikatStand;
const fehlendeUnikate = a ? [...a.uni.keys()].filter((n) => !unikate.has(n)) : [];
if (!a && alt && alt.unikate && !neueLiga) Object.assign(uni, alt.unikate);

/* ---- Prüfungen: lieber die alte Datei behalten als Unsinn hineinschreiben */
const alarm = [];
if (Object.keys(liste).length < 60) alarm.push(`nur ${Object.keys(liste).length} Preise bekommen`);
if (!(divine >= 5 && divine <= 20000)) alarm.push(`Divine Orb kostet angeblich ${divine} ex`);
const wichtig = ['Orb of Transmutation', 'Orb of Augmentation', 'Regal Orb', 'Orb of Alchemy', 'Chaos Orb', 'Greater Exalted Orb', 'Perfect Exalted Orb', 'Orb of Annulment', 'Fracturing Orb', 'Vaal Orb'];
for (const n of wichtig) if (!roh[n]) alarm.push(`kein Preis für ${n}`);
if (alt && !neueLiga) {
  const spruenge = wichtig.concat('Divine Orb').filter((n) => roh[n] && alt.liste[n] && nah(roh[n], alt.liste[n]) > Math.log(6));
  if (spruenge.length > 3) alarm.push(`viele Preise auf einmal stark verändert (${spruenge.join(', ')})`);
}

/* ---- Bericht */
const bewegt = alt && !neueLiga ? Object.keys(liste).filter((n) => gut(alt.liste[n]) && liste[n] !== alt.liste[n] && (liste[n] >= 1 || alt.liste[n] >= 1)).map((n) => ({ n, v: alt.liste[n], j: liste[n], f: liste[n] / alt.liste[n] })).sort((x, y) => nah(y.f, 1) - nah(x.f, 1)) : [], wechsel = bewegt.filter((x) => x.f >= 1.5 || x.f <= 1 / 1.5);
const inWorten = (x) => `  ${x.n}: ${x.v} → ${x.j} ex, ${x.f >= 1 ? '+' : '−'}${Math.round(Math.abs(x.f - 1) * 100)} %`;
console.log(`Liga ${liga}${neueLiga ? ` – NEUE LIGA, vorher ${alt.liga}` : ''}, Stand ${stand}`);
console.log(`Divine Orb: ${alt ? alt.divine + ' → ' : ''}${divine} ex`);
console.log(`${Object.keys(liste).length} frische Preise, ${Object.keys(altListe).length} ältere, ${Object.keys(uni).length} Unikate mit Preis`);
if (wechsel.length) console.log(`Deutlich verändert (${wechsel.length}):\n` + wechsel.slice(0, 15).map(inWorten).join('\n'));
else if (bewegt.length) console.log(`Keine großen Sprünge, ${bewegt.length} Preise leicht bewegt. Am stärksten:\n` + bewegt.slice(0, 3).map(inWorten).join('\n'));
else console.log('Kein Preis hat sich bewegt.');
if (strittig.length) console.log(`Quellen uneins (${strittig.length}):\n  ` + strittig.slice(0, 10).join('\n  '));
if (beruhigt.length) console.log(`Sprünge für einen Tag, gerechnet wird mit der Mitte der letzten drei Tage (${beruhigt.length}):\n  ` + beruhigt.slice(0, 15).join('\n  '));
if (fehlendeUnikate.length) console.log(`Unikate mit Preis, die der App fehlen (neue Spieldaten nötig?): ${fehlendeUnikate.join(', ')}`);
if (warnungen.length) console.log('Hinweise:\n  ' + warnungen.join('\n  '));
if (alarm.length) { console.error('ALARM: ' + alarm.join('; ')); if (!ZWINGEN) { console.error('Nichts geschrieben. Wenn das stimmt (neue Liga?), mit --zwingen noch einmal.'); process.exit(1); } }
if (ZEIGEN) process.exit(0);
if (alt && !neueLiga && stand < alt.stand && !ZWINGEN) { console.log('Die Preislisten sind älter als die gespeicherten Preise, nichts geschrieben.'); process.exit(0); }

/* ---- Schreiben */
const schl = (n) => (n.includes("'") ? JSON.stringify(n) : `'${n}'`);
const zeilen = (o, je) => { const l = Object.entries(o).map(([n, w]) => `${schl(n)}:${JSON.stringify(w)}`), aus = []; for (let i = 0; i < l.length; i += je) aus.push(l.slice(i, i + je).join(',')); return aus.join(',\n'); };
fs.writeFileSync(ZIEL, `/* Preise in Erhabenen Sphären (Exalted Orbs). Gebaut von quellen/preise_holen.js, nicht von Hand ändern.
   Zahlen von poe.ninja und aus dem Währungstausch des Spiels. liste = frisch, alt = letzter bekannter Preis oder Handwert,
   unikate[Name] = [[Basis, Preis, Angebote], …], schaetzung = grobe Werte je Art, wenn nichts bekannt ist. */
(globalThis.POE2D = globalThis.POE2D || {}).preise = {
stand:'${stand}',liga:${JSON.stringify(liga)},divine:${divine},
liste:{
${zeilen(liste, 8)}},
alt:{stand:'${alt && !neueLiga && alt.stand && !/^\d\d\./.test(alt.stand) ? alt.stand : HAND.stand}',liste:{
${zeilen(altListe, 8)}}},
unikatStand:${JSON.stringify(unikatStand || stand)},
unikate:{
${zeilen(uni, 4)}},
schaetzung:[${HAND.schaetzung.map(([r, w]) => `[${r},${w}]`).join(',')}],
basis:${HAND.basis}};
`);
console.log(`geschrieben: daten/preise.js (${Math.round(fs.statSync(ZIEL).size / 1024)} KB)`);

/* ---- Verlauf */
if (verlauf) { F.schreibeVerlauf(VERLAUF, verlauf); console.log(`Verlauf: ${verlauf.tage.length} ${verlauf.tage.length === 1 ? 'Tag' : 'Tage'}, ${Object.keys(verlauf.preise).length} Preise`); }
