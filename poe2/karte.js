/* PoE2 Forge – Karte: Passivbaum, Aszendenz, Atlas und Genesis-Baum zum Zoomen, Suchen und Planen.
   Wege, Punkte und Summen rechnet baumwerk.js, hier geht es ums Zeichnen, Tippen und Merken.

   Stand „baum“ im Speicher: { k: Klasse, a: Aszendenz, blatt: p | s | a | g, p: { Klasse: [Kennungen] }, s: { Aszendenz: [Kennungen] },
   t: Atlas, g: Genesis }. Gespeichert werden die Kennungen des Spiels, nicht die Nummern: Die ändern sich mit neuen Daten.
   schau = ein fremder Baum zum Ansehen (Build), der den eigenen nicht anfasst. Hat er eine reihe (Kennungen in der Reihenfolge des
   Nehmens), lässt er sich mit dem Regler für jede Stufe des Charakters zeigen. */
(function (W) {
  'use strict';
  const A = W.APP, V = W.POE2V, G = W.POE2G, D = W.POE2D, DOK = W.document, { $, esc, br, ic, nf, worte } = A;
  const LEER = { k: '', a: '', blatt: 'p', p: {}, s: {}, t: [], g: [] };
  let Z = null, schau = null;
  const lies = () => { Z = Object.assign({}, LEER, A.speicher.lies('baum', {})); };
  lies(); A.beiFremd(['baum'], lies);
  const merke = () => A.speicher.schreib('baum', Z);
  const BLATT = { p: 'Passives', s: 'Ascendancy', a: 'Atlas', g: 'Genesis' };
  const HELFER = ['Life', 'Energy Shield', 'Armour', 'Evasion', 'Mana', 'Spell Damage', 'Attack Speed', 'Critical', 'Projectile', 'Area of Effect', 'Minion', 'Fire', 'Cold', 'Lightning', 'Chaos', 'Physical', 'Bleeding', 'Poison', 'Curse', 'Jewel Socket'];
  const HELFER_ATLAS = ['Rarity', 'Pack Size', 'Magic Monsters', 'Rare Monsters', 'Waystone', 'Tablet', 'Essence', 'Boss', 'Gold', 'Experience'];

  /* ---------------------------------------------------------------- Was gerade auf der Karte liegt */
  const q = () => schau || Z, lage = () => ({ klasse: q().k, asz: q().a });
  let K = null, zug = null, genommen = new Set(), blatt = 'p';
  let gewaehlt = -1, vorschau = [], verlust = null, treffer = [], trefferSet = new Set(), trefferNr = -1, ziele = new Set();
  /** Alles, was man auf dieser Stufe schon hat. */
  const bisStufe = (o) => { const p = V.punkteBei(o.stufe), l = []; let n = 0; for (const h of o.reihe) { const x = K.nr.get(h); if (x === undefined) continue; n += V.punkte(K, [x]); if (n > p) break; l.push(h); } return l; };
  const mitRegler = () => !!(schau && schau.reihe && blatt === 'p');
  const listeVon = (o) => (o.reihe && blatt === 'p' ? bisStufe(o) : blatt === 'p' ? o.p[o.k] : blatt === 's' ? o.s[o.a] : blatt === 'a' ? o.t : o.g) || [];
  function schreibe() {
    const l = [...genommen].map((n) => K.id[n]);
    if (blatt === 'p') Z.p = Object.assign({}, Z.p, { [Z.k]: l }); else if (blatt === 's') Z.s = Object.assign({}, Z.s, { [Z.a]: l }); else if (blatt === 'a') Z.t = l; else Z.g = l;
    merke();
  }
  /** Karte zum gewählten Blatt holen. false = dafür fehlt noch die Aszendenz. */
  function bereite() {
    blatt = schau ? schau.blatt : Z.blatt;
    const s = q().a && V.aszendenz(q().a);
    K = blatt === 's' ? (s ? V.karte(s.karte) : null) : V.karte(blatt);
    gewaehlt = -1; vorschau = []; verlust = null; treffer = []; trefferSet = new Set(); trefferNr = -1; ziele = new Set();
    if (!K) return false;
    zug = V.zugang(K, lage());
    genommen = V.verbunden(K, zug, new Set(listeVon(q()).map((h) => K.nr.get(h)).filter((n) => n !== undefined && !zug.zu[n])));
    if (schau) for (const h of (blatt === 'p' ? schau.zp : blatt === 's' ? schau.zs : []) || []) { const n = K.nr.get(h); if (n !== undefined) ziele.add(n); }
    faerbe();
    return true;
  }

  /* ---------------------------------------------------------------- Zeichnen */
  const FARBE = { grund: '#140e10', strich: '#4d3b41', klein: '#8f7a80', attribut: '#5f4d53', gut: '#dfcfba', gutinnen: '#46363b', schluessel: '#f0a06a', schluesselinnen: '#5a3626', fassung: '#a3b1ff', start: '#f4eadc', mein: '#8adfe2', meinrand: '#dcfafb', treffer: '#f3dd6d', weg: '#ff9d90', tinte: '#f4eadc', matt: '#c6b5aa' };
  const GROSS = [26, 42, 60, 38, 80, 25], MIND = [0.75, 1.5, 2.8, 1.7, 4, 0.55]; // Halbmesser je Art: in Karteneinheiten, mindestens in Bildpunkten
  const sicht = { x: 0, y: 0, s: 0.03 };
  let bild = null, c = null, breite = 0, hoehe = 0, dichte = 1, raf = 0, weit = 0.01, nah = 0.75, rahmen = [0, 0, 0, 0];
  let bogen = null, kantenArt = null, sichtbar = null; // je Kante: Mittelpunkt und Winkel; Zustand; je Knoten: überhaupt zeigen?
  const bald = () => { if (!raf) raf = W.requestAnimationFrame(male); };

  /** Kreisbögen einmal ausrechnen: [mx, my, Halbmesser, Winkel 1, Winkel 2, gegen den Uhrzeigersinn] */
  function boegen(k) {
    if (k.boegen) return k.boegen;
    const E = k.kanten.length / 3, aus = new Float32Array(6 * E);
    for (let e = 0; e < E; e++) {
      const a = k.kanten[3 * e], b = k.kanten[3 * e + 1], v = k.kanten[3 * e + 2], r = Math.abs(v);
      if (!r) continue;
      const dx = k.x[b] - k.x[a], dy = k.y[b] - k.y[a], lang = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, r * r - lang * lang / 4)) * Math.sign(v), mx = (k.x[a] + k.x[b]) / 2 + h * dy / lang, my = (k.y[a] + k.y[b]) / 2 - h * dx / lang;
      const w1 = Math.atan2(k.y[a] - my, k.x[a] - mx), w2 = Math.atan2(k.y[b] - my, k.x[b] - mx);
      let d = w2 - w1; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      aus.set([mx, my, r, w1, w2, d < 0 ? 1 : 0], 6 * e);
    }
    return k.boegen = aus;
  }
  /** Zustand der Kanten nach jeder Änderung: 0 normal, 1 Vorschau, 2 mein, 3 fällt weg, 4 nicht zeigen */
  function faerbe() {
    const E = K.kanten.length / 3, start = new Set(zug.start), mein = (n) => genommen.has(n) || start.has(n), vor = new Set(vorschau);
    bogen = boegen(K); kantenArt = new Uint8Array(E); sichtbar = new Uint8Array(K.N);
    for (let n = 0; n < K.N; n++) sichtbar[n] = zug.zu[n] && K.art[n] !== V.START ? 0 : 1;
    for (let e = 0; e < E; e++) {
      const a = K.kanten[3 * e], b = K.kanten[3 * e + 1];
      kantenArt[e] = !sichtbar[a] || !sichtbar[b] ? 4 : verlust && mein(a) && mein(b) && (verlust.has(a) || verlust.has(b)) ? 3 : mein(a) && mein(b) ? 2 : (vor.has(a) || mein(a)) && (vor.has(b) || mein(b)) && (vor.has(a) || vor.has(b)) ? 1 : 0;
    }
    bald();
  }
  const breiteVon = new Map();
  const textbreite = (t) => { let b = breiteVon.get(t); if (b === undefined) breiteVon.set(t, b = c.measureText(t).width); return b; };
  function form(art, x, y, r) {
    if (art === V.SCHLUESSEL) { c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); } else if (r < 1.3) c.rect(x - r, y - r, 2 * r, 2 * r); else { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
  }
  const groesse = (n) => Math.max(MIND[K.art[n]], GROSS[K.art[n]] * sicht.s);

  function male() {
    raf = 0;
    if (!bild || !bild.isConnected || !K) return;
    const s = sicht.s, ox = breite / 2 - sicht.x * s, oy = hoehe / 2 - sicht.y * s, X = K.x, Y = K.y, E = K.kanten.length / 3, rand = 100 * s + 4;
    c.setTransform(dichte, 0, 0, dichte, 0, 0);
    c.fillStyle = FARBE.grund; c.fillRect(0, 0, breite, hoehe);
    c.lineCap = 'round';
    const sucht = treffer.length > 0;
    // Kanten, nach Zustand gebündelt
    const kante = (e) => {
      const a = K.kanten[3 * e], b = K.kanten[3 * e + 1], x1 = X[a] * s + ox, y1 = Y[a] * s + oy, x2 = X[b] * s + ox, y2 = Y[b] * s + oy, r = bogen[6 * e + 2] * s, w = r > 6 ? Math.min(r, Math.hypot(x2 - x1, y2 - y1) / 2) : 0;
      if (Math.max(x1, x2) + w < 0 || Math.min(x1, x2) - w > breite || Math.max(y1, y2) + w < 0 || Math.min(y1, y2) - w > hoehe) return;
      c.moveTo(x1, y1);
      if (r > 6) c.arc(bogen[6 * e] * s + ox, bogen[6 * e + 1] * s + oy, r, bogen[6 * e + 3], bogen[6 * e + 4], bogen[6 * e + 5] === 1); else c.lineTo(x2, y2);
    };
    const dick = Math.max(0.6, Math.min(5, 9 * s));
    for (const [art, farbe, w, strichel] of [[0, FARBE.strich, dick, 0], [1, FARBE.mein, Math.max(1.6, dick * 1.5), 1], [3, FARBE.weg, Math.max(1.6, dick * 1.8), 1], [2, FARBE.mein, Math.max(1.8, dick * 1.9), 0]]) {
      c.beginPath();
      for (let e = 0; e < E; e++) if (kantenArt[e] === art) kante(e);
      c.strokeStyle = farbe; c.lineWidth = w; c.globalAlpha = art === 0 && sucht ? 0.55 : 1; c.setLineDash(strichel ? [Math.max(3, 3 * w), Math.max(4, 2.6 * w)] : []); c.stroke();
    }
    c.setLineDash([]); c.globalAlpha = 1;
    // Knoten, nach Art und Zustand gebündelt
    const haufen = Array.from({ length: 24 }, () => []), vor = new Set(vorschau), start = new Set(zug.start);
    for (let n = 0; n < K.N; n++) {
      if (!sichtbar[n]) continue;
      const x = X[n] * s + ox, y = Y[n] * s + oy;
      if (x < -rand || y < -rand || x > breite + rand || y > hoehe + rand) continue;
      haufen[K.art[n] + 6 * (genommen.has(n) || start.has(n) ? (verlust && verlust.has(n) ? 3 : 2) : vor.has(n) ? 1 : 0)].push(n);
    }
    for (let h = 0; h < 24; h++) {
      const l = haufen[h], art = h % 6, zu = Math.floor(h / 6);
      if (!l.length) continue;
      const r0 = Math.max(MIND[art], GROSS[art] * s), r = zu ? Math.max(r0, art === V.KLEIN || art === V.ATTRIBUT ? 2 : 2.6) : r0, gross = r >= 5;
      c.globalAlpha = sucht && !zu ? 0.5 : 1;
      c.beginPath();
      for (const n of l) form(art, X[n] * s + ox, Y[n] * s + oy, r);
      const f = zu === 2 ? FARBE.mein : zu === 3 ? FARBE.weg : art === V.BEKANNT ? FARBE.gut : art === V.SCHLUESSEL ? FARBE.schluessel : art === V.FASSUNG ? FARBE.fassung : art === V.START ? FARBE.start : art === V.ATTRIBUT ? FARBE.attribut : FARBE.klein;
      const hohl = gross && (zu < 2) && art !== V.KLEIN && art !== V.ATTRIBUT;
      c.fillStyle = hohl ? (art === V.SCHLUESSEL ? FARBE.schluesselinnen : art === V.BEKANNT ? FARBE.gutinnen : FARBE.grund) : f; c.fill();
      if (hohl || (gross && zu)) { c.lineWidth = Math.max(1.5, r * 0.2); c.strokeStyle = zu === 1 ? FARBE.mein : zu === 2 ? FARBE.meinrand : f; c.stroke(); } else if (zu === 1) { c.lineWidth = 1.5; c.strokeStyle = FARBE.mein; c.stroke(); }
    }
    c.globalAlpha = 1;
    // Treffer der Suche, Ziele eines Builds, gewählter Knoten
    const ring = (l, farbe, mehr, w) => { c.beginPath(); for (const n of l) { const x = X[n] * s + ox, y = Y[n] * s + oy; if (x < -rand || y < -rand || x > breite + rand || y > hoehe + rand) continue; const r = groesse(n) + mehr; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
    if (sucht) { ring(treffer, FARBE.treffer, s < 0.05 ? 1.2 : 3, s < 0.05 ? 1.8 : 2.5); }
    if (gewaehlt >= 0) ring([gewaehlt], FARBE.tinte, 5, 2.5);
    beschrifte(s, ox, oy, start);
  }
  /** Namen: wichtige zuerst, und nur, wo Platz ist. */
  function beschrifte(s, ox, oy, start) {
    const ganz = blatt === 's' || (blatt !== 'p' && s > 0.075), l = [], da = lage();
    const ja = (n, v) => l.push([v, n]);
    if (gewaehlt >= 0) ja(gewaehlt, 0);
    for (let n = 0; n < K.N; n++) {
      const a = K.art[n];
      if (n === gewaehlt || a === V.KLEIN || a === V.ATTRIBUT || !sichtbar[n]) continue;
      if (a === V.START) { if (blatt !== 'p' || s < 0.13) ja(n, 1); continue; }
      if (a === V.FASSUNG) continue;
      const mein = genommen.has(n), vor = trefferSet.has(n);
      if (ziele.has(n) ? s > 0.035 : mein ? s > 0.06 : false) ja(n, 2); else if (vor && (s > 0.07 || treffer.length < 15)) ja(n, 3); else if (a === V.SCHLUESSEL ? s > 0.045 : ganz || s > 0.17) ja(n, a === V.SCHLUESSEL ? 4 : 5);
    }
    l.sort((a, b) => a[0] - b[0]);
    const belegt = [], px = s > 0.3 ? 15 : 13.5;
    // Knoten, die ein Name möglichst nicht verdecken soll: auf den kleinen Karten alle großen, auf dem Passivbaum erst aus der Nähe
    const punkte = [];
    if (blatt === 's' || s > 0.1) for (let n = 0; n < K.N; n++) if (sichtbar[n] && (blatt === 's' || (K.art[n] !== V.KLEIN && K.art[n] !== V.ATTRIBUT))) { const x = K.x[n] * s + ox, y = K.y[n] * s + oy, r = groesse(n) - 1; if (x > -r && y > -r && x < breite + r && y < hoehe + r) punkte.push([x - r, y - r, x + r, y + r]); }
    const stoert = (f, l) => l.some((z) => f[0] < z[2] && f[2] > z[0] && f[1] < z[3] && f[3] > z[1]);
    c.font = `500 ${px}px "Alegreya Sans", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineJoin = 'round';
    if (male.px !== px) { breiteVon.clear(); male.px = px; }
    for (const [v, n] of l) {
      const x = K.x[n] * s + ox, y = K.y[n] * s + oy;
      if (x < -60 || y < -20 || x > breite + 60 || y > hoehe + 10) continue;
      const t = K.art[n] !== V.START ? V.text(K, n, da)[0] : blatt === 'p' ? startName(n) : blatt === 's' ? heldName() : V.text(K, n, da)[0]; // die Startknoten der Aszendenzen tragen zum Teil alte Arbeitsnamen
      if (!t) continue;
      const b = textbreite(t), r = groesse(n) + (n === gewaehlt ? 8 : 4);
      // Plätze zum Ausprobieren: darunter, darüber, links, rechts. Die sechs Starts liegen dicht um die Mitte, ihre Namen stehen außen
      const seiten = K.art[n] === V.START ? (blatt === 'p' ? [[Math.sign(Math.round(K.x[n] / 100)), Math.sign(K.y[n])]] : [[0, 1], [-1, 1], [1, 1], [0, -1]]) : blatt === 's' ? [[0, 1], [0, -1], [1, 0], [-1, 0]] : [[0, 1], [0, -1]];
      let k = null, tx = 0, ty = 0, zweite = null;
      for (const [sx, sy] of seiten) {
        const hx = x + sx * (r + 3 + b / 2), hy = sx ? y - px / 2 - 1 : sy < 0 ? y - r - px - 2 : y + r, f = [hx - b / 2 - 3, hy - 1, hx + b / 2 + 3, hy + px + 2];
        if (v && stoert(f, belegt)) continue;
        if (v && stoert(f, punkte)) { zweite = zweite || [f, hx, hy]; continue; }
        k = f; tx = hx; ty = hy; break;
      }
      if (!k && zweite) [k, tx, ty] = zweite; // verdeckt einen Knoten: besser als gar kein Name
      if (!k) continue;
      belegt.push(k);
      c.strokeStyle = FARBE.grund; c.lineWidth = 4; c.globalAlpha = 0.9; c.strokeText(t, tx, ty); c.globalAlpha = 1;
      c.fillStyle = v === 0 ? FARBE.tinte : start.has(n) || genommen.has(n) ? FARBE.mein : trefferSet.has(n) ? FARBE.treffer : K.art[n] === V.SCHLUESSEL ? FARBE.schluessel : K.art[n] === V.START ? FARBE.tinte : FARBE.matt; c.fillText(t, tx, ty);
    }
  }
  const startName = (n) => { const l = D.baum.klassen.filter((k) => k[2] === K.id[n]).map((k) => k[1]); return l.join(' / '); };

  /* ---------------------------------------------------------------- Bewegen */
  let flug = null, schwung = null;
  const halte = () => { flug = schwung = null; };
  const grenze = (w, a, b) => Math.min(b, Math.max(a, w));
  function klemme() { sicht.s = grenze(sicht.s, weit, nah); sicht.x = grenze(sicht.x, rahmen[0], rahmen[2]); sicht.y = grenze(sicht.y, rahmen[1], rahmen[3]); }
  function zoom(f, px, py) {
    const alt = sicht.s, s = grenze(alt * f, weit, nah), dx = (px === undefined ? 0 : px - breite / 2), dy = (py === undefined ? 0 : py - hoehe / 2);
    sicht.x += dx / alt - dx / s; sicht.y += dy / alt - dy / s; sicht.s = s; klemme(); bald();
  }
  const ruhig = () => W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Hinfliegen; der Maßstab ändert sich gleichmäßig. */
  function fliege(x, y, s, ms) {
    s = grenze(s, weit, nah); schwung = null;
    if (ruhig() || !ms) { Object.assign(sicht, { x, y, s }); klemme(); bald(); return; }
    const von = Object.assign({}, sicht), t0 = W.performance.now(), ich = flug = {};
    const schritt = (t) => {
      if (flug !== ich) return;
      const u = Math.min(1, (t - t0) / ms), w = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), sj = von.s * Math.pow(s / von.s, w), anteil = Math.abs(s - von.s) < 1e-6 ? w : (1 / von.s - 1 / sj) / (1 / von.s - 1 / s);
      Object.assign(sicht, { s: sj, x: von.x + (x - von.x) * anteil, y: von.y + (y - von.y) * anteil }); klemme(); male();
      if (u < 1) W.requestAnimationFrame(schritt); else flug = null;
    };
    W.requestAnimationFrame(schritt);
  }
  /** Ausschnitt um diese Knoten; unten bleibt Platz, wenn das Infofeld offen ist. */
  function passe(l, ms, hoechstens) {
    if (!l.length) return;
    let a = 1e9, b = 1e9, x = -1e9, y = -1e9;
    for (const n of l) { a = Math.min(a, K.x[n]); x = Math.max(x, K.x[n]); b = Math.min(b, K.y[n]); y = Math.max(y, K.y[n]); }
    const unten = infoHoehe(), oben = Math.max(56, ($('.baumoben') || {}).offsetHeight + 16 || 0), h = Math.max(120, hoehe - unten - oben), s = grenze(Math.min((breite - (blatt === 's' ? 150 : 70)) / Math.max(300, x - a), (h - 50) / Math.max(300, y - b)), weit, Math.min(nah, hoechstens || 0.3));
    fliege((a + x) / 2, (b + y) / 2 + (unten - oben) / 2 / s, s, ms);
  }
  const alleKnoten = () => { const l = []; for (let n = 0; n < K.N; n++) if (sichtbar[n]) l.push(n); return l; };
  const infoHoehe = () => { const i = $('#ba-info'); return i && !i.hidden && W.innerWidth < 900 ? i.offsetHeight : 0; };

  function miss() {
    if (!K) return; // ohne Klasse gibt es keine Aszendenz-Karte
    const r = bild.getBoundingClientRect();
    if (!r.width || !r.height) return;
    breite = r.width; hoehe = r.height; dichte = Math.min(3, W.devicePixelRatio || 1);
    bild.width = Math.round(breite * dichte); bild.height = Math.round(hoehe * dichte);
    grenzen(); klemme(); male();
  }
  function grenzen() {
    let a = 1e9, b = 1e9, x = -1e9, y = -1e9;
    for (let n = 0; n < K.N; n++) { a = Math.min(a, K.x[n]); x = Math.max(x, K.x[n]); b = Math.min(b, K.y[n]); y = Math.max(y, K.y[n]); }
    rahmen = [a, b, x, y]; weit = (blatt === 's' ? 0.55 : 0.8) * Math.min(breite / (x - a), hoehe / (y - b)); nah = blatt === 's' ? Math.max(0.5, 3.5 * weit) : 0.75;
  }

  /* ---------------------------------------------------------------- Finger, Maus, Tasten */
  const finger = new Map();
  let griff = null;
  const ort = (e) => { const r = bild.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function runter(e) {
    if (e.button > 0) return;
    halte(); try { bild.setPointerCapture(e.pointerId); } catch (x) { /* Zeiger schon wieder weg */ }
    const p = ort(e); finger.set(e.pointerId, p);
    griff = finger.size === 1 ? { x: p[0], y: p[1], t: e.timeStamp, bewegt: 0, vx: 0, vy: 0, tt: e.timeStamp } : Object.assign(griff || {}, { bewegt: 99 });
  }
  function ziehe(e) {
    if (!finger.has(e.pointerId)) return;
    const p = ort(e), alt = finger.get(e.pointerId);
    if (finger.size === 1) {
      const dx = p[0] - alt[0], dy = p[1] - alt[1], dt = Math.max(1, e.timeStamp - griff.tt);
      griff.bewegt = Math.max(griff.bewegt, Math.hypot(p[0] - griff.x, p[1] - griff.y));
      if (griff.bewegt < 7) return; // erst ab hier ist es Ziehen und kein Tippen; finger bleibt am Anfang stehen
      griff.vx = 0.6 * dx / dt + 0.4 * griff.vx; griff.vy = 0.6 * dy / dt + 0.4 * griff.vy; griff.tt = e.timeStamp;
      sicht.x -= dx / sicht.s; sicht.y -= dy / sicht.s; klemme(); bald();
    } else {
      const andere = [...finger].find(([i]) => i !== e.pointerId)[1], vorher = Math.hypot(alt[0] - andere[0], alt[1] - andere[1]), jetzt = Math.hypot(p[0] - andere[0], p[1] - andere[1]);
      sicht.x -= (p[0] - alt[0]) / 2 / sicht.s; sicht.y -= (p[1] - alt[1]) / 2 / sicht.s;
      if (vorher > 10) zoom(jetzt / vorher, (p[0] + andere[0]) / 2, (p[1] + andere[1]) / 2);
    }
    finger.set(e.pointerId, p);
  }
  function hoch(e) {
    if (!finger.delete(e.pointerId)) return;
    if (finger.size || !griff) return;
    const g = griff; griff = null;
    if (e.type === 'pointercancel') return;
    if (g.bewegt < 7) { if (e.timeStamp - g.t < 600) tipp(g.x, g.y); return; }
    if (Math.hypot(g.vx, g.vy) > 0.25 && e.timeStamp - g.tt < 60 && !ruhig()) gleite(g.vx, g.vy);
  }
  function gleite(vx, vy) {
    let t0 = W.performance.now(); const ich = schwung = {};
    const schritt = (t) => { if (schwung !== ich) return; const dt = Math.min(40, t - t0), f = Math.pow(0.9965, dt * 1.4); t0 = t; sicht.x -= vx * dt / sicht.s; sicht.y -= vy * dt / sicht.s; vx *= f; vy *= f; klemme(); male(); if (Math.hypot(vx, vy) > 0.03) W.requestAnimationFrame(schritt); else schwung = null; };
    W.requestAnimationFrame(schritt);
  }
  /** Nächster Knoten am Finger. Von weit weg sind einzelne Knoten nicht zu treffen: Dann zoomt das Tippen hinein. */
  function tipp(px, py) {
    const s = sicht.s, ox = breite / 2 - sicht.x * s, oy = hoehe / 2 - sicht.y * s, fern = s < 0.055 && blatt === 'p';
    let b = -1, weg = 1e9;
    for (let n = 0; n < K.N; n++) {
      if (!sichtbar[n]) continue;
      const a = K.art[n], w = Math.hypot(K.x[n] * s + ox - px, K.y[n] * s + oy - py) - (a === V.KLEIN || a === V.ATTRIBUT ? 0 : 3);
      if (fern && a !== V.SCHLUESSEL && a !== V.START && !trefferSet.has(n) && !ziele.has(n)) continue;
      if (w < weg) { weg = w; b = n; }
    }
    if (b >= 0 && weg < Math.max(fern ? 12 : 22, groesse(b))) { if (K.art[b] === V.START && blatt === 'p') { if (!schau) held(); } else waehle(b); return; }
    if (fern) { fliege(sicht.x + (px - breite / 2) / s, sicht.y + (py - hoehe / 2) / s, 0.13, 420); return; }
    waehle(-1);
  }
  function taste(e) {
    if (!K) return;
    const w = 60 / sicht.s, z = { ArrowLeft: [-w, 0], ArrowRight: [w, 0], ArrowUp: [0, -w], ArrowDown: [0, w] }[e.key];
    if (z) { sicht.x += z[0]; sicht.y += z[1]; klemme(); bald(); } else if (e.key === '+' || e.key === '=') zoom(1.4); else if (e.key === '-') zoom(1 / 1.4); else if (e.key === 'Enter' || e.key === ' ') tipp(breite / 2, hoehe / 2); else if (e.key === 'Escape' && gewaehlt >= 0) waehle(-1); else return;
    e.preventDefault();
  }

  /* ---------------------------------------------------------------- Wählen, nehmen, zurückgeben */
  const ARTNAME = ['Small passive', 'Notable', 'Keystone', 'Jewel socket', '', 'Attribute passive'];
  const mz = (n, wort) => `${n} ${wort}${n === 1 ? '' : 's'}`;
  function waehle(n, hin) {
    gewaehlt = n; vorschau = []; verlust = null;
    if (n >= 0 && !schau && darf()) {
      if (genommen.has(n)) { const rest = V.ohne(K, zug, genommen, n); verlust = new Set([...genommen].filter((x) => !rest.has(x))); } else vorschau = V.weg(K, zug, genommen, n) || [];
    }
    faerbe(); infoZeigen();
    if (n >= 0 && hin) fliege(K.x[n], K.y[n] + infoHoehe() / 2 / Math.max(sicht.s, hin), Math.max(sicht.s, hin), 480); else if (n >= 0) insBild(n);
  }
  /** Der gewählte Knoten soll nicht unter dem Infofeld verschwinden. */
  function insBild(n) {
    const y = (K.y[n] - sicht.y) * sicht.s + hoehe / 2, u = hoehe - infoHoehe() - 60;
    if (y > u) fliege(sicht.x, sicht.y + (y - u) / sicht.s, sicht.s, 220);
  }
  /** Auf Passiv- und Aszendenzkarte braucht es erst eine Klasse. */
  const darf = () => blatt === 'a' || blatt === 'g' || (blatt === 'p' ? !!Z.k : !!Z.a);
  function infoZeigen() {
    const i = $('#ba-info'), n = gewaehlt;
    if (!i) return;
    if (n < 0) { i.hidden = true; i.innerHTML = ''; return; }
    const [name, zeilen] = V.text(K, n, lage()), z = D.baum.dazu[K.id[n]], nur = V.nurMit(K, n), mein = genommen.has(n), p = V.punkte(K, mein ? verlust || [] : vorschau), wichtig = K.art[n] === V.BEKANNT && blatt === 'p' && D.passive && D.passive.liste.find((x) => x[0] === name && x[5].length);
    const knopf = schau ? '' : !darf() ? '<button class="haupt" data-tu="held">Pick your class to plan</button>' : mein ? `<button class="knopf" data-tu="weg">Give back${p > 1 ? ` ${p} points` : ''}</button>` : vorschau.length ? `<button class="haupt" data-tu="nimm">${p ? `Take it, ${mz(p, 'point')}` : 'Take it, no points'}</button>` : '';
    i.innerHTML = `<div class="ikopf2"><div><h2>${esc(name || ARTNAME[K.art[n]])}</h2><p class="klein">${[ARTNAME[K.art[n]], nur && `only ${V.aszendenz(nur).name}`, mitRegler() && schau.reihe.includes(K.id[n]) ? `at about level ${Math.min(100, V.abStufe(schau.reihe.indexOf(K.id[n]) + 1))}` : mein && 'taken'].filter(Boolean).join(' · ')}</p></div><button class="rund" data-tu="infozu" aria-label="Close">${ic.zu}</button></div>
      ${zeilen ? `<div class="iuni">${zeilen.split('\n').map((t) => `<p>${esc(t)}</p>`).join('')}</div>` : ''}
      ${z && z[0] === 'w' ? `<p><b>Choose one:</b></p><ul class="wahlen">${z[1].map((o) => `<li><b>${esc(o[0])}</b>${o[1] ? `<span>${br(o[1])}</span>` : ''}</li>`).join('')}</ul>` : z ? `<ul class="wahlen">${z[1].map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${wichtig ? `<p class="rezept klein">Amulet anointing: ${wichtig[5].map((x) => G.chip(x)).join(' ')}</p>` : ''}${knopf}`;
    i.hidden = false; i.scrollTop = 0;
  }
  function nimm() { if (!vorschau.length) return; for (const n of vorschau) genommen.add(n); schreibe(); vorschau = []; const n = gewaehlt; waehle(n); pille(); }
  function gibZurueck() { if (gewaehlt < 0) return; genommen = V.ohne(K, zug, genommen, gewaehlt); schreibe(); waehle(gewaehlt); pille(); }

  /* ---------------------------------------------------------------- Kopfzeile, Punkte, Suche */
  const heldName = () => { const o = q(), a = o.a && V.aszendenz(o.a), k = o.k && V.klasse(o.k); return a ? a.name : k ? k[1] : ''; };
  const hoechst = () => (blatt === 'p' ? V.PUNKTE.stufen + V.PUNKTE.aufgaben : blatt === 's' ? V.PUNKTE.asz : 0);
  function pille() {
    const z = $('#ba-pille');
    if (!z) return;
    if (!K) { z.innerHTML = ''; return; }
    const p = V.punkte(K, genommen), m = hoechst();
    z.innerHTML = schau ? `<div class="baumschau"><span class="zt"><b>${esc(schau.titel)}</b><small>${schau.gast ? 'just looking' : m ? `${p} of ${m} points` : mz(p, 'point')}</small></span>${schau.gast ? '' : '<button class="knopf" data-tu="uebernimm">Use it</button>'}<button class="rund" data-tu="schauzu" aria-label="${schau.zurueck ? 'Back to the build' : 'Back to your own tree'}">${ic.zu}</button></div>${mitRegler() ? `<div class="baumstufe"><label for="ba-regler">Level <b>${schau.stufe}</b></label><input type="range" id="ba-regler" min="2" max="100" value="${schau.stufe}"><small>${naechstes()}</small></div>` : ''}`
      : !darf() ? '<button class="baumpille" data-tu="held">Pick your class to plan</button>' : `<button class="baumpille${m && p > m ? ' rot' : ''}" data-tu="summe">${m ? `${p} of ${m} points` : mz(p, 'point')}${ic.rechts}</button>`;
  }
  /** Welches wichtige Passiv kommt auf der eingestellten Stufe als Nächstes dran? */
  function naechstes() {
    const h = schau.ziele.find((x) => !genommen.has(K.nr.get(x))), n = h === undefined ? -1 : K.nr.get(h);
    return n < 0 ? 'Complete. Slide down to see how it grows' : `Next: ${esc(V.text(K, n, lage())[0] || ARTNAME[K.art[n]])}`;
  }
  function stelleStufe(s) {
    schau.stufe = s;
    genommen = V.verbunden(K, zug, new Set(bisStufe(schau).map((h) => K.nr.get(h))));
    faerbe(); if (gewaehlt >= 0) infoZeigen();
    const z = $('#ba-pille'); $('label b', z).textContent = s; $('.baumstufe small', z).innerHTML = naechstes(); $('.baumschau small', z).textContent = `${V.punkte(K, genommen)} of ${hoechst()} points`;
  }
  function trefferZeigen() {
    const z = $('#ba-treffer');
    if (!z) return;
    const t = suche.trim();
    if (!t || !K) { z.innerHTML = ''; return; }
    const w = wichtige().length;
    z.innerHTML = treffer.length ? `<div class="baumsuche"><button class="rund" data-tu="vorher" aria-label="Previous">${ic.links}</button><button class="anzahl" data-tu="liste" aria-label="Show them as a list">${trefferNr >= 0 ? `${trefferNr + 1} of ${w}` : `${w < treffer.length ? `${mz(w, 'notable')}, ${treffer.length - w} small` : `${treffer.length} found`}`}</button><button class="rund" data-tu="naechster" aria-label="Next">${ic.rechts}</button></div>` : '<div class="baumsuche"><span>Nothing found here</span></div>';
  }
  let suche = '', sucheUhr = 0;
  /** Durchgeblättert werden nur die wichtigen Treffer, wenn es welche gibt; die mit dem kürzesten Weg zuerst. */
  let reihe = [], weitBis = null;
  const wichtige = () => reihe;
  function ordne() {
    const l = treffer.filter((n) => K.art[n] === V.BEKANNT || K.art[n] === V.SCHLUESSEL);
    weitBis = zug.start.length ? V.suche(K, zug, genommen, -1).weit : null;
    reihe = (l.length ? l : treffer.slice()).sort((a, b) => (weitBis ? weitBis[a] - weitBis[b] : Math.hypot(K.x[a], K.y[a]) - Math.hypot(K.x[b], K.y[b])));
  }
  let deutsch = null; // Namen im deutschen Spiel, soweit bekannt
  const dazuName = (n) => { if (!deutsch && D.passive) deutsch = new Map(D.passive.liste.map((x) => [x[0], x[1]])); return (deutsch && deutsch.get(n)) || ''; };
  function sucheJetzt(hin) {
    if (!K) return;
    treffer = suche.trim().length > 1 ? V.finde(K, worte(suche), lage(), dazuName).filter((n) => sichtbar[n]) : []; trefferSet = new Set(treffer); trefferNr = -1; ordne();
    trefferZeigen(); bald();
    if (hin && treffer.length) { // liegt keiner im Bild, alle zeigen
      const s = sicht.s, drin = treffer.some((n) => Math.abs(K.x[n] - sicht.x) * s < breite / 2 - 10 && Math.abs(K.y[n] - sicht.y) * s < hoehe / 2 - 30);
      if (!drin) passe(treffer, 420, 0.2);
    }
  }
  function blaettere(d) {
    const l = wichtige();
    if (!l.length) return;
    trefferNr = (trefferNr < 0 ? (d > 0 ? 0 : l.length - 1) : trefferNr + d + l.length) % l.length;
    waehle(l[trefferNr], blatt === 's' ? 0.12 : 0.16); trefferZeigen();
  }

  /** Alle wichtigen Treffer zum Lesen; dabei steht, wie viele Punkte es bis dorthin sind. */
  function trefferListe() {
    ordne();
    const da = lage(), kosten = (n) => (genommen.has(n) ? 'taken' : schau || !weitBis || weitBis[n] >= 1e9 ? '' : mz(Math.ceil(weitBis[n] / 100), 'point'));
    const f = A.sheet({ titel: `“${esc(suche.trim())}”`, bei(e) {
      e.innerHTML = `${weitBis && !schau ? '<p>The ones you reach with the fewest points come first.</p>' : ''}<div class="liste">${reihe.slice(0, 150).map((n) => { const t = V.text(K, n, da), p = kosten(n); return `<button class="zeile" data-tu="hin" data-n="${n}"><span class="zt"><b${K.art[n] === V.SCHLUESSEL ? ' class="fu"' : ''}>${esc(t[0] || ARTNAME[K.art[n]])}</b><small>${esc(t[1].replace(/\n/g, ' / '))}</small></span>${p ? `<span class="betrag knapp">${p}</span>` : ''}</button>`; }).join('')}</div>`;
      A.tippt(e, { hin(z) { const n = +z.dataset.n; f.zu(); trefferNr = reihe.indexOf(n); waehle(n, 0.16); trefferZeigen(); } });
    } });
  }

  /* ---------------------------------------------------------------- Fenster: Klasse wählen, Überblick */
  function held() {
    const f = A.sheet({ titel: 'Your class', bei(e) {
      e.innerHTML = `<p>Your tree starts where your class starts. You can plan one tree per class.</p><div class="helden">${D.baum.klassen.slice().sort((a, b) => a[1].localeCompare(b[1])).map((k) => `<div><h3>${esc(k[1])}</h3><div class="chips um">${k[3].map((a) => `<button data-tu="wer" data-k="${esc(k[0])}" data-a="${esc(a[0])}" aria-pressed="${a[0] === Z.a}">${esc(a[1])}</button>`).join('')}<button data-tu="wer" data-k="${esc(k[0])}" data-a="" aria-pressed="${k[0] === Z.k && !Z.a}">Not sure yet</button></div></div>`).join('')}</div>`;
      A.tippt(e, { wer(z) { const neu = z.dataset.k !== Z.k; Z.k = z.dataset.k; Z.a = z.dataset.a; merke(); f.zu(); zeichne(neu || blatt === 's'); } });
    } });
  }
  function ueberblick() {
    const p = V.punkte(K, genommen), da = lage(), namen = [...genommen].filter((n) => K.art[n] === V.SCHLUESSEL || K.art[n] === V.BEKANNT).sort((a, b) => (K.art[b] === V.SCHLUESSEL) - (K.art[a] === V.SCHLUESSEL)), l = V.summe(K, genommen, da), attribute = [...genommen].filter((n) => K.art[n] === V.ATTRIBUT).length;
    const f = A.sheet({ titel: schau ? esc(schau.titel) : blatt === 'p' ? `Your ${esc(heldName())} tree` : blatt === 's' ? esc(heldName()) : `Your ${BLATT[blatt]} tree`, bei(e) {
      e.innerHTML = `${genommen.size ? `<p><b>${mz(p, 'point')}</b>${blatt === 'p' && p ? `. You have that many at about level ${Math.min(100, V.abStufe(p))}.` : ''}${blatt === 'p' && p > hoechst() ? ` That is more than the ${hoechst()} points a character can get.` : ''}</p>
        ${namen.length ? `<h3>Keystones and notables</h3><div class="liste">${namen.map((n) => { const t = V.text(K, n, da); return `<button class="zeile" data-tu="hin" data-n="${n}"><span class="zt"><b${K.art[n] === V.SCHLUESSEL ? ' class="fu"' : ''}>${esc(t[0])}</b><small>${esc(t[1].replace(/\n/g, ' / '))}</small></span></button>`; }).join('')}</div>` : ''}
        ${l.length ? `<h3>Everything added up</h3><ul class="summen">${l.slice(0, 80).map((x) => `<li>${esc(x.text)}${!x.zahl && x.mal > 1 ? ` <small>× ${x.mal}</small>` : ''}</li>`).join('')}</ul>${attribute ? `<p class="klein">${mz(attribute, 'attribute passive')}: you choose Strength, Dexterity or Intelligence for each.</p>` : ''}` : ''}
        ${schau ? '' : '<button class="knopf" data-tu="leeren">Clear this tree</button>'}` : '<p>Nothing taken yet. Tap a passive on the map, then <b>Take it</b>. The app finds the shortest way and takes everything in between.</p>'}`;
      A.tippt(e, { hin(z) { const n = +z.dataset.n; f.zu(); waehle(n, 0.16); }, leeren(z) { if (!z.dataset.sicher) { z.dataset.sicher = 1; z.textContent = 'Really clear it?'; return; } genommen = new Set(); schreibe(); f.zu(); waehle(-1); pille(); } });
    } });
  }

  /* ---------------------------------------------------------------- Ansicht */
  let beobachter = null, wunsch = null;
  const VORSCHLAEGE = () => (blatt === 'a' || blatt === 'g' ? HELFER_ATLAS : HELFER);
  function zeichne(neuerPlatz) {
    const e = $('#v-builds');
    const da = bereite();
    e.innerHTML = `<div class="baumseite"><div class="baumkopf"><div class="seg" role="group" aria-label="Which tree">${Object.entries(BLATT).filter(([k]) => !schau || schau.gast || k === 'p' || k === 's').map(([k, t]) => `<button data-tu="blatt" data-v="${k}" aria-pressed="${k === blatt}">${t}</button>`).join('')}</div>
        <div class="baumzeile">${schau ? '' : `<button class="knopf" data-tu="held">${esc(heldName() || 'Class')}${ic.runter}</button>`}<label class="suchfeld">${ic.lupe}<input id="ba-suche" type="search" placeholder="Search, e.g. life" aria-label="Search this tree" autocomplete="off" enterkeyhint="search" value="${esc(suche)}"></label></div></div>
      <div class="baumfeld"><canvas id="ba-bild" tabindex="0" role="img" aria-label="${BLATT[blatt]} tree. Use the search field to find passives by name or effect."></canvas>
        <div class="chips um baumhelfer" id="ba-helfer" hidden></div>
        <div class="baumoben"><div id="ba-pille"></div><div id="ba-treffer" aria-live="polite"></div></div>
        <div class="baumknoepfe"${da ? '' : ' hidden'}><button data-tu="rein" aria-label="Zoom in">${ic.plus}</button><button data-tu="raus" aria-label="Zoom out">${ic.minus}</button><button data-tu="alles" aria-label="Show the whole tree">${ic.ganz}</button></div>
        <div id="ba-info" class="bauminfo" hidden></div>${da ? '' : '<div class="baumleer"><p>Pick your class and ascendancy to see its passives.</p><button class="haupt" data-tu="held">Pick your class</button></div>'}</div></div>`;
    bild = $('#ba-bild'); c = bild.getContext('2d');
    bild.addEventListener('pointerdown', runter); bild.addEventListener('pointermove', ziehe); for (const t of ['pointerup', 'pointercancel']) bild.addEventListener(t, hoch);
    bild.addEventListener('wheel', (x) => { x.preventDefault(); halte(); const p = ort(x); zoom(Math.exp(-(x.deltaMode ? 30 : 1) * x.deltaY / 420), p[0], p[1]); }, { passive: false });
    bild.addEventListener('keydown', taste); finger.clear(); griff = null;
    pille();
    if (beobachter) beobachter.disconnect();
    if (!da) return;
    if ('ResizeObserver' in W) { beobachter = new W.ResizeObserver(() => { if (bild.isConnected) miss(); }); beobachter.observe(bild); }
    miss();
    if (suche) sucheJetzt();
    if (neuerPlatz || !zeichne.schon || zeichne.karte !== K.name) startPlatz();
    zeichne.schon = true; zeichne.karte = K.name;
    if (DOK.fonts && DOK.fonts.ready) DOK.fonts.ready.then(() => { breiteVon.clear(); bald(); });
  }
  /** Ein Passiver, den der eigene Charakter nicht haben kann (fremde Aszendenz, nur für Oracle): zu Besuch auf dessen Karte. */
  function gastFuer(w) {
    let l = w.von ? V.lageVon(w.von) : null;
    if (!l && w.blatt === 'p' && !V.nachName(V.karte('p'), w.name, { klasse: Z.k, asz: Z.a }).length) {
      const k = V.karte('p'); for (const h in D.baum.nur) { const n = k.nr.get(+h); if (n !== undefined && D.baum.texte[k.text[n]][0] === w.name) { const a = V.aszendenz(D.baum.nur[h]); l = { klasse: a.klasse, asz: a.id }; break; } }
    }
    if (l && l.asz && l.asz !== Z.a) schau = { titel: V.aszendenz(l.asz).name, k: l.klasse, a: l.asz, blatt: w.blatt, p: {}, s: {}, t: [], g: [], gast: true };
  }
  /** Guter erster Ausschnitt: der eigene Baum, sonst die Gegend um den Start, sonst alles. */
  function startPlatz() {
    if (blatt !== 'p') { passe(alleKnoten(), 0, 0.4); return; }
    if (genommen.size > 3) { passe([...genommen, ...zug.start], 0, 0.14); return; }
    if (zug.start.length) { const n = zug.start[0]; fliege(K.x[n] * 1.9, K.y[n] * 1.9, 0.062, 0); return; }
    passe(alleKnoten(), 0);
  }
  A.ansicht('baum', 'builds', async (e) => {
    if (!D.baum) {
      e.innerHTML = '<div class="spalte"><div class="rechnet"><p><b>Unrolling the map …</b></p><progress aria-label="Loading"></progress></div></div>';
      try { await A.daten('baum'); } catch (x) { if (A.jetzt() === 'baum') e.innerHTML = `<div class="spalte"><p class="fehler">${ic.achtung}The map could not be loaded.</p><button class="knopf" data-tu="nochmal">Try again</button></div>`; return; }
      if (A.jetzt() !== 'baum') return;
    }
    const w = wunsch; wunsch = null;
    if (w && w.schau) schau = w.schau;
    if (w && w.name && !w.schau) gastFuer(w);
    if (w && w.blatt) { if (schau) schau.blatt = w.blatt; else { Z.blatt = w.blatt; merke(); } }
    if (w) suche = '';
    zeichne(!!w);
    if (w && w.name && K) { const l = V.nachName(K, w.name, lage()); if (l.length) waehle(l[0], blatt === 's' ? 0.12 : 0.17); }
    A.daten('passive').then(() => { if (gewaehlt >= 0) infoZeigen(); }, () => {}); // Salbungen und deutsche Namen
  });
  const V0 = $('#v-builds');
  A.tippt(V0, {
    nochmal: () => A.zeige(),
    blatt(z) { if (schau) schau.blatt = z.dataset.v; else { Z.blatt = z.dataset.v; merke(); } suche = ''; zeichne(true); },
    held, summe: ueberblick, nimm, weg: gibZurueck, infozu: () => waehle(-1),
    rein: () => { halte(); fliege(sicht.x, sicht.y, sicht.s * 1.7, 220); }, raus: () => { halte(); fliege(sicht.x, sicht.y, sicht.s / 1.7, 220); }, alles: () => passe(alleKnoten(), 420),
    naechster: () => blaettere(1), vorher: () => blaettere(-1), liste: trefferListe,
    helfer(z) { suche = z.dataset.v; const i = $('#ba-suche'); i.value = suche; i.blur(); $('#ba-helfer').hidden = true; sucheJetzt(true); },
    schauzu() { const n = schau && schau.zurueck; schau = null; if (n) A.gehe(n); else zeichne(true); },
    uebernimm(z) {
      const o = schau, da = (Z.p[o.k] || []).length, gleich = da === o.p[o.k].length && o.p[o.k].every((h) => Z.p[o.k].includes(h));
      if (da && !gleich && !z.dataset.sicher) { z.dataset.sicher = 1; z.textContent = 'Replace yours?'; A.meldung(`You already have a ${V.klasse(o.k)[1]} tree. Tap again to replace it.`); return; } Z.k = o.k; Z.a = o.a; Z.p = Object.assign({}, Z.p, { [o.k]: (o.p[o.k] || []).slice() }); if (o.a) Z.s = Object.assign({}, Z.s, { [o.a]: (o.s[o.a] || []).slice() });
      Z.blatt = o.blatt; merke(); schau = null; zeichne(false); A.meldung('This is your tree now. Change it as you like.');
    },
    waehrung: (z) => W.POE2N.zeigeWaehrung(z.dataset.n),
  });
  V0.addEventListener('input', (e) => { if (e.target.id === 'ba-regler' && mitRegler()) { stelleStufe(+e.target.value); return; } if (e.target.id !== 'ba-suche') return; suche = e.target.value; helferZeigen(); clearTimeout(sucheUhr); sucheUhr = setTimeout(() => sucheJetzt(true), 220); });
  V0.addEventListener('keydown', (e) => { if (e.target.id === 'ba-suche' && e.key === 'Enter') { e.preventDefault(); clearTimeout(sucheUhr); if (!treffer.length) sucheJetzt(true); else blaettere(1); e.target.blur(); } });
  function helferZeigen() { const h = $('#ba-helfer'), i = $('#ba-suche'); if (!h || !i) return; const zeig = DOK.activeElement === i && !i.value.trim(); if (zeig) h.innerHTML = VORSCHLAEGE().map((t) => `<button data-tu="helfer" data-v="${esc(t)}">${esc(t)}</button>`).join(''); h.hidden = !zeig; }
  V0.addEventListener('focusin', (e) => { if (e.target.id === 'ba-suche') helferZeigen(); });
  V0.addEventListener('focusout', (e) => { if (e.target.id === 'ba-suche') setTimeout(helferZeigen, 180); });

  /** Von außen: { name, blatt, von } springt zu einem Passiven (von = Name seiner Aszendenz), { schau } zeigt einen fremden Baum. */
  W.POE2I = {
    zu(w) { wunsch = w; if (!w.schau) schau = null; if (A.jetzt() === 'baum') A.zeige(); else A.gehe('baum'); },
    stand: () => ({ Z, K, genommen, sicht, treffer, gewaehlt, schau }),
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
