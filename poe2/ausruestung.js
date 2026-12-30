/* PoE2 Forge – My gear: merkt sich, was man trägt, zählt es zusammen und sagt, was fehlt und was zuerst ersetzt werden sollte.
   Die Item-Prüfung (einlesen.js) vergleicht damit neue Funde. Den Text aus dem Spiel liest leser.js, gerechnet wird in werte.js.
   Speicher ausruestung: { s: { Platz: { t: Text, h: von Hand ergänzt, die Basis als Name } oder null }, wo: Akt (7 = Endgame), spiel: siehe dazu() } */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, L = W.POE2L, O = W.POE2O, X = W.POE2X, E = W.POE2E, D = W.POE2D, { C, R, $, esc, ic } = A;
  const el = () => $('#v-craften');

  /* ---------------------------------------------------------------- Plätze */
  const PLATZ = { waffe: 'Weapon', neben: 'Off hand', helm: 'Helmet', brust: 'Body Armour', hand: 'Gloves', fuss: 'Boots', hals: 'Amulet', ring1: 'Ring', ring2: 'Second ring', guertel: 'Belt' }, ALLE = Object.keys(PLATZ);
  const WO = { Helmet: 'helm', 'Body Armour': 'brust', Gloves: 'hand', Boots: 'fuss', Amulet: 'hals', Belt: 'guertel' }, NEBEN = new Set(['TowerShield', 'Targe', 'CrestShield', 'Buckler', 'Focus', 'Quiver']);
  const zweihand = (k) => R.ZWEIHAND.has(k), einhand = (k) => R.istWaffe(k) && !zweihand(k);
  /** Wo kann so ein Gegenstand getragen werden? k = Art; leer bei Juwelen, Fläschchen und allem, was nicht mitzählt */
  const plaetze = (k) => (k === 'Ring' ? ['ring1', 'ring2'] : WO[k] ? [WO[k]] : NEBEN.has(k) ? ['neben'] : einhand(k) ? ['waffe', 'neben'] : zweihand(k) ? ['waffe'] : []);
  const und = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] || '');
  const klein = (t) => t.toLowerCase(), ding = (g) => (g.b >= 0 ? klein(G.einzahl(g.k)) : klein(PLATZ[plaetze(g.k)[0]])), viele = (k) => k === 'Gloves' || k === 'Boots';

  /* ---------------------------------------------------------------- Was gespeichert ist */
  function lade() {
    const z = A.speicher.lies('ausruestung', null) || {}, s = {}, p = z.spiel, zahl = (n) => typeof n === 'number' && Math.abs(n) < 1e4;
    for (const k of ALLE) { const x = (z.s || {})[k]; if (x === null || (x && typeof x.t === 'string' && x.t)) s[k] = x; }
    return { s, wo: [1, 2, 3, 4, 5, 6, 7].includes(z.wo) ? z.wo : 7, spiel: p && zahl(p.wo) && Object.values(p).every(zahl) ? p : null };
  }
  let Z = lade(), vorher = null, frage = '';
  A.beiFremd(['ausruestung'], () => { Z = lade(); vorher = null; });
  const merke = () => A.speicher.schreib('ausruestung', Z);
  const gelesen = new Map();
  /** Ein Gegenstand, gelesen: { t, h, g: siehe leser.js, d: siehe werte.js, ding() }. x = { t: Text, h } */
  function stueck(x) {
    if (!x || !x.t) return null;
    const h = Object.assign({}, x.h), s = JSON.stringify([x.t, h]);
    if (typeof h.b === 'string') h.b = A.bNr.get(h.b);
    if (!gelesen.has(s)) gelesen.set(s, { t: x.t, h, g: L.lies(x.t, h), d: O.ding(x.t, L.zeilen(x.t)) });
    return gelesen.get(s);
  }
  const trage = (p) => stueck(Z.s[p]);
  /** [[Platz, Gegenstand], …] in der Reihenfolge der Plätze */
  const alles = () => ALLE.map((p) => [p, trage(p)]).filter((y) => y[1]);
  const name = (x) => (x.g.r === 3 || (x.g.r === 2 && x.g.basisName) || x.g.b < 0 ? x.g.name : G.basisName(x.g.b)) || 'Unknown item';
  const bild = (x, px) => (x.g.b >= 0 ? A.basisBild(x.g.b, px) : A.bild('basen', -1, px, ic.ruestung));
  const mods = (x) => (x.g.b < 0 ? [] : x.g.mods.map((m) => { const y = E.familie(m.i, x.g.b); return y ? { f: y.f, i: m.i, s: y.s } : null; }).filter(Boolean));

  /* ---------------------------------------------------------------- Zusammenzählen */
  /** Was nicht vom Gegenstand kommt: Belohnungen und Abzug der Kampagne. Hat jemand die Zahlen aus dem Spiel eingetippt, gilt der Unterschied
      dazu, damit zählen auch Passive und Juwelen. spiel = { wo: Akt beim Eintippen, feuer: Unterschied zur Ausrüstung von damals, … } */
  function dazu() {
    const aus = {};
    for (const k of ['feuer', 'kalt', 'blitz', 'chaos']) {
      const akt = k === 'chaos' ? 0 : 10;
      aus[k] = Z.spiel && k in Z.spiel ? Z.spiel[k] - akt * (Z.wo - Z.spiel.wo) : (k !== 'chaos' && D.kampagne ? W.POE2K.summe(k) : 0) - akt * (Z.wo - 1);
    }
    return aus;
  }
  /** { s: Summe der Ausrüstung, w: Widerstände }. statt = { Platz: Gegenstand } rechnet mit einem anderen Teil. */
  function bilanz(statt) {
    const s = O.gesamt(ALLE.map((p) => (statt && p in statt ? statt[p] : trage(p))).filter(Boolean).map((x) => x.d));
    return { s, w: O.widerstaende(s, dazu()) };
  }
  /** Eine Waffe für beide Hände, zu der nichts mehr passt (Bogen und Köcher gehen zusammen) */
  const beideHaende = () => { const x = trage('waffe'); return !!x && zweihand(x.g.k) && x.g.k !== 'Bow'; };
  const offen = () => ALLE.filter((p) => !Z.s[p] && !(p === 'neben' && beideHaende())), leere = () => ALLE.filter((p) => !Z.s[p] && p !== 'waffe' && p !== 'neben');
  /** Fast alles gespeichert? Vorher sagen die Summen nichts. */
  const genug = () => leere().length <= 2;

  /* ---------------------------------------------------------------- Widerstände füllen: Runen, freie Suffixe */
  const ELEMENT = { feuer: 'fire', kalt: 'cold', blitz: 'lightning' }, AB_LEVEL = [0, 15, 28, 38, 45, 52, 60, 100];
  let runen = null;
  /** Die beste Rune für einen Widerstand, die nicht unnötig teuer ist: [Name, Wert, Preis oder null, Widerstand] */
  function rune(k) {
    if (!runen) { runen = { feuer: [], kalt: [], blitz: [] }; for (const r of D.waehrung.runen) for (const [wo, t] of r[7]) if (wo === 'Armour') { const b = O.bekannt(t); if (b.length === 1 && runen[b[0][0]]) runen[b[0][0]].push([r[0], b[0][1], r[4]]); } }
    const l = runen[k].filter((r) => r[2] <= AB_LEVEL[Z.wo]).map(([n, w]) => [n, w, A.preise.bekannt(n) ? A.preise.ex(n) : null]).sort((x, y) => y[1] - x[1]), billig = Math.min(...l.map((r) => (r[2] === null ? 1e9 : r[2])));
    const r = l.find((x) => x[2] !== null && x[2] <= Math.max(5, 5 * billig)) || l[0];
    return r && [...r, k];
  }
  const fest = (g) => g.verderbt || g.gespiegelt || g.fest || g.geheiligt || g.unident || g.verdeckt.length > 0;
  /** Runen in leere Fassungen, immer für den Widerstand, dem am meisten fehlt: [{ p, neu: Fassung fehlt noch, k, r }]. Zieht den Gewinn von w ab. */
  function runenplan(w) {
    const frei = [], l = [];
    for (const [p, x] of alles()) if (R.istRuestung(x.g.k)) { const f = L.fassungen(x.t), neu = !f.n && x.g.ilvl > 0 && !fest(x.g); if ((f.n && !f.voll) || neu) for (let n = 0; n < (neu ? R.maxFassungen(x.g.k) : f.n); n++) frei.push({ p, neu }); }
    for (const y of frei.sort((a, b) => a.neu - b.neu)) {
      const z = w.slice(0, 3).sort((a, b) => b.fehlt - a.fehlt)[0], r = rune(z.k);
      if (!z.fehlt || !r) break;
      z.fehlt = Math.max(0, z.fehlt - r[1]); z.w += r[1]; l.push(Object.assign(y, { k: z.k, r }));
    }
    return l;
  }
  /** Gegenstände mit freiem Suffix, auf die ein Widerstand passt: [{ p, x, k, f: Familie, s: Stufe }]. Zieht den Gewinn von w ab. */
  function suffixplan(w) {
    const l = [];
    for (const [p, x] of alles()) {
      if (x.g.art !== 'gegenstand' || x.g.b < 0 || !x.g.r || fest(x.g) || R.frei(L.alsGegenstand(x.g)).s < 1) continue;
      const da = new Set(mods(x).map((m) => m.f.en));
      for (const z of w.slice(0, 3).filter((y) => y.fehlt).sort((a, b) => b.fehlt - a.fehlt)) {
        const f = R.familien(C.basen[x.g.b][4]).find((y) => y.art === 's' && y.en === `+#% to ${z.name} Resistance`);
        if (!f || da.has(f.en)) continue;
        const st = f.stufen.filter((y) => y.q === 'normal' && y.t >= 3 && y.l <= (x.g.ilvl || 82)), wert = (y, n) => O.bekannt(C.mods[y.i][R.TEN].replace(R.SPANNE, (_, a, b) => (n ? b : a)))[0][1], s = st.slice().reverse().find((y) => wert(y, 0) >= z.fehlt) || st[0];
        if (!s) continue;
        z.fehlt = Math.max(0, z.fehlt - wert(s, 0)); l.push({ p, x, k: z.k, f, s, von: wert(s, 0), bis: wert(s, 1) });
        break;
      }
    }
    return l;
  }

  /* ---------------------------------------------------------------- Mein Build */
  const build = () => { const b = D.builds && X.meinBuild(); return b && b.teile ? b : null; };
  /** Wie gut passt der Gegenstand zu meinem Build? { t: Ausrüstungsteil, da, schwach, fehlt, p: 0…1, reicht }, bei einem Unikat, das er sucht, { unikat: true, … }.
      null: kein Build, der Build sucht so etwas nicht, oder ein Unikat, das nicht auf seiner Liste steht. */
  function passt(x) {
    const b = build();
    if (!b || !x || x.g.b < 0) return null;
    const y = X.fuerItem(x.g.b, mods(x), true)[0];
    if (x.g.r === 3) return b.unikate.some((u) => L.glatt(u[0]) === L.glatt(x.g.name)) ? { b, unikat: true, p: 1, da: [], schwach: [], fehlt: [], t: y && y.t } : null;
    return y ? Object.assign({ b }, y) : null;
  }
  const kurz = (l) => l.map((y) => esc(G.kurzname(y.f))).join(', '), gutVon = (y) => `${y.da.length} of ${y.t.w.length} wanted mods`;
  /** Was zuerst ersetzen? [{ b, t, y: siehe passt() oder null, wenn noch keins da ist, statt: getragen wird dort etwas anderes, k: Kosten }],
      das Schlechteste zuerst. Unikate trägt man meist mit Absicht, sie zählen als erledigt. */
  function ersetzen() {
    const b = build();
    if (!b) return [];
    const l = [];
    for (const t of X.teileVon(b)) {
      if (!t.w.length) continue;
      const art = C.basen[t.b][2], dort = alles().filter(([p]) => plaetze(art).includes(p)), da = dort.filter(([, x]) => x.g.r === 3 || (x.g.k === art && (passt(x) || { t }).t.name === t.name)), mal = W.POE2Q.teilMal(t.name), k = W.POE2Q.teilKosten(D.kosten, b, t.n, X.stufe());
      for (const [, x] of da) { const y = passt(x); if (y && !y.unikat && !y.reicht) l.push({ b, t, y, k, p: y.p }); }
      if (da.length < mal) l.push({ b, t, y: null, statt: (dort.find(([, x]) => x.g.k !== art && x.g.r !== 3) || [])[1], k, p: 0 });
    }
    return l.sort((x, y) => x.p - y.p || (x.k === null) - (y.k === null) || x.k - y.k).filter((x, n, m) => m.findIndex((z) => z.t.n === x.t.n) === n);
  }

  /* ---------------------------------------------------------------- Seite */
  const zahl = (n) => String(n).replace('-', '−');
  const wahl = (l, jetzt) => l.map(([v, t]) => `<option value="${v}"${v === jetzt ? ' selected' : ''}>${t}</option>`).join('');
  const AKTE = [1, 2, 3, 4, 5, 6].map((n) => [n, `Act ${n}`]).concat([[7, 'Endgame']]);
  function widerstandHtml() {
    const { w } = bilanz(), l = leere(), viel = D.kampagne && !['feuer', 'kalt', 'blitz'].some((k) => W.POE2K.summe(k));
    return `<section class="kasten"><h2>Resistances</h2>
      <ul class="widerstand">${w.map((x) => `<li><span>${x.name}</span><span>${x.fehlt ? (x.k === 'chaos' ? '' : `<small>${x.fehlt}% missing</small> `) : x.w > x.max ? `<small>${x.w - x.max}% spare</small> ` : ''}<b>${zahl(Math.min(x.w, x.max))}%</b></span><i class="balken" style="--p:${Math.max(0, Math.min(100, 100 * x.w / x.max)).toFixed(0)}%"></i></li>`).join('')}</ul>
      <div class="standzeile quer"><label for="a-wo">Where are you in the game?</label><select id="a-wo">${wahl(AKTE, Z.wo)}</select></div>
      ${genug() ? '' : `<p class="hinweis">${l.length} pieces are not saved yet, so these numbers are too low.</p>`}
      ${Z.spiel ? '<p class="klein">Based on the numbers from your character sheet.</p>' : `<p class="klein">Your gear and your campaign rewards, minus what the game takes away${Z.wo > 1 ? ` (${10 * (Z.wo - 1)}% here)` : ' from act 2 on'}. Passives, jewels and charms are not in it.${viel ? ' <a href="#kampagne">Tick off your campaign rewards</a>, they add up to 25%.' : ''}</p>`}
      <details class="andere" id="a-spiel"${frage === 'spiel' ? ' open' : ''}><summary>The game shows other numbers?${ic.runter}</summary><form id="a-zahlen"><p>Type in what your character sheet shows. If there are two numbers, use the one in brackets. From then on your passives and jewels count too.</p>
        <div class="vierer">${w.map((x) => `<div class="feld"><label for="a-${x.k}">${x.name}</label><span class="mitex"><input id="a-${x.k}" name="${x.k}" type="number" step="1" min="-200" max="400" value="${Z.spiel && x.k in Z.spiel ? x.w : ''}" placeholder="${x.w}"><i>%</i></span></div>`).join('')}</div><div class="knoepfe"><button class="knopf">Use these numbers</button>${Z.spiel ? '<button type="button" class="knopf" data-tu="aohne">Back to the estimate</button>' : ''}</div></form></details></section>`;
  }
  /** Wie die Widerstände voll werden: erst Runen, dann freie Suffixe. */
  function fuellen() {
    const w = bilanz().w, vor = w.slice(0, 3).filter((x) => x.fehlt), r = runenplan(w), sx = suffixplan(w);
    return { vor, r, sx, rest: w.slice(0, 3).filter((x) => x.fehlt) };
  }
  let plan = null;
  function fuellHtml() {
    plan = fuellen();
    if (!plan.vor.length || !genug() || (!plan.r.length && !plan.sx.length)) return '';
    const je = new Map(), orb = plan.r.filter((x) => x.neu).length, wo = [...new Set(plan.r.map((x) => klein(PLATZ[x.p])))], neu = [...new Set(plan.r.filter((x) => x.neu).map((x) => klein(PLATZ[x.p])))];
    for (const x of plan.r) je.set(x.r[0], [(je.get(x.r[0]) || [0])[0] + 1, x.r]);
    const kosten = [...je.values()].reduce((s, [n, r]) => s + n * (r[2] || 0), 0) + orb * A.preise.ex("Artificer's Orb");
    return `<section class="kasten"><h2>How to fill them up</h2>${plan.r.length ? `<p><b>Put runes into your ${und(wo)}:</b> ${[...je].map(([n, [m, r]]) => `${m > 1 ? `${m}× ` : ''}${G.chip(n)} +${m * r[1]}% ${ELEMENT[r[3]]}`).join(' ')}</p><p class="klein">Costs about ${A.geld(kosten)}.${orb ? ` ${neu.length > 1 ? 'Some have' : `Your ${neu[0]} ${viele(neu[0] === 'gloves' ? 'Gloves' : neu[0] === 'boots' ? 'Boots' : '') ? 'have' : 'has'}`} no socket yet, an ${G.chip("Artificer's Orb")} adds one.` : ''}</p>` : ''}
      ${plan.sx.length ? `<div class="liste">${plan.sx.map((x, n) => `<div class="posten"><span class="zt"><b>${esc(PLATZ[x.p])}: add ${ELEMENT[x.k]} resistance</b><small>There is room for another suffix. ${x.von}–${x.bis}% is realistic.</small></span><button class="knopf" data-tu="asuffix" data-n="${n}" aria-label="Add ${ELEMENT[x.k]} resistance to your ${esc(klein(PLATZ[x.p]))}">Add it</button></div>`).join('')}</div>` : ''}
      <p class="klein">${plan.rest.length ? `After that you still miss ${und(plan.rest.map((x) => `${x.fehlt}% ${ELEMENT[x.k]}`))}. Look for it when you replace a piece.` : 'After that all three are full.'}</p></section>`;
  }
  let zuerst = [], versucht = false;
  function ersatzHtml() {
    if (!X.meinBuild()) return alles().length ? '<section class="kasten"><h2>What to replace first</h2><p>Pick your build. Then the app knows which mods you need and says which piece to replace first.</p><a class="knopf" href="#builds">Pick a build</a></section>' : '';
    if (!D.builds) return versucht ? '' : '<section class="kasten"><h2>What to replace first</h2><progress aria-label="Loading your build"></progress></section>';
    zuerst = ersetzen();
    const b = X.meinBuild();
    if (!b || !b.teile || !alles().length) return '';
    return `<section class="kasten"><h2>What to replace first</h2>${zuerst.length ? `<div class="liste">${zuerst.slice(0, 3).map((x, n) => `<div class="posten"><button class="zeile" data-tu="aersatz" data-n="${n}">${A.basisBild(x.t.b, 48)}<span class="zt"><b>${esc(x.t.name)}</b><small>${!x.y ? (x.statt ? `Your build uses this instead of your ${esc(ding(x.statt.g))}` : W.POE2Q.teilMal(x.t.name) > 1 && alles().some(([, q]) => q.g.k === C.basen[x.t.b][2]) ? 'The second one is not saved yet' : 'Not saved yet') : `Has ${gutVon(x.y)}. ${[x.y.schwach.length ? `Too weak: ${kurz(x.y.schwach)}.` : '', x.y.fehlt.length ? `Missing: ${kurz(x.y.fehlt)}.` : ''].filter(Boolean).join(' ')}`}</small></span></button><span class="teilneben">${x.k === null ? '' : `<small>${A.geld(x.k)}</small>`}<button class="knopf" data-tu="aersatz" data-n="${n}" aria-label="Craft: ${esc(x.t.name)}">Craft</button></span></div>`).join('')}</div>` : `<p>Everything you wear is good enough for ${X.stufenName()} gear.</p>`}
      <p class="klein">Judged by ${X.stufenName()} gear for ${esc(b.name)}. You can change that on the page of your build.</p></section>`;
  }
  /** Die wichtigsten Werte eines Gegenstands in einer Zeile. */
  function kurzwerte(x) {
    const s = O.gesamt([x.d]), l = [], w = ['feuer', 'kalt', 'blitz', 'chaos'].filter((k) => s[k] > 0);
    if (x.d.schaden) l.push(`${A.nf(x.d.schaden.ges, 0)} damage per second`);
    if (s.leben) l.push(`${s.leben} life`); if (s.tempo) l.push(`${s.tempo}% speed`); if (s.wille) l.push(`${s.wille} Spirit`);
    if (w.length) l.push(`${w.map((k) => `${s[k]}% ${ELEMENT[k] || 'chaos'}`).join(', ')}`);
    if (!x.d.schaden) for (const [k, t] of O.VERT) if (s[k] && l.length < 5) l.push(`${A.nf(s[k], 0)} ${t}`);
    return l.join(', ');
  }
  /** Wie gut ist das Teil? Mit Build nach dessen Wünschen, sonst nach den Stufen der Mods. */
  function wieGut(x) {
    const y = passt(x), l = mods(x), gut = l.filter(E.stark).length;
    return y && y.unikat ? 'Your build wants this unique' : y && y.t.w.length ? gutVon(y)[0].toUpperCase() + gutVon(y).slice(1) : x.g.r === 3 ? 'Unique' : l.length ? `${gut} of ${l.length} mods ${gut === 1 ? 'is' : 'are'} strong` : 'No mods';
  }
  function listeHtml() {
    const l = alles(), frei = offen(), zuviel = trage('neben') && beideHaende();
    return `${l.length ? `<h2>What you wear</h2><div class="liste">${l.map(([p, x]) => `<button class="zeile" data-tu="ateil" data-p="${p}">${bild(x, 48)}<span class="zt"><b>${esc(name(x))}</b><small>${[p === 'ring2' ? 'Ring' : PLATZ[p], kurzwerte(x)].filter(Boolean).map(esc).join(': ')}</small><small>${esc(wieGut(x))}</small></span><i class="pf">${ic.rechts}</i></button>`).join('')}</div>` : ''}
      ${zuviel ? `<p class="hinweis">Your weapon needs both hands. Do you still wear the ${esc(ding(trage('neben').g))}? <button class="link" data-tu="aweg" data-p="neben">Take it off</button></p>` : ''}
      ${frei.length ? `<h3>${l.length ? 'Not saved yet' : 'You can save'}</h3><div class="chips um">${frei.map((p) => `<button data-tu="aleer" data-p="${p}">${PLATZ[p]}</button>`).join('')}</div>` : ''}`;
  }
  function summeHtml() {
    const { s } = bilanz(), aus = [], w = trage('waffe'), n = (x) => A.nf(x, 0), ohne = new Set(['feuer', 'kalt', 'blitz', 'chaos', 'mfeuer', 'mkalt', 'mblitz', 'mchaos']);
    if (w && w.d.schaden) aus.push(['Damage per second of your weapon', n(w.d.schaden.ges)]);
    for (const [k, t] of O.VERT) if (s[k]) aus.push([t, n(s[k])]);
    for (const [k, t, pz] of O.STATS) if (s[k] && !ohne.has(k)) aus.push([t, `${pz && s[k] > 0 ? '+' : ''}${n(s[k])}${pz ? '%' : ''}`]);
    return aus.length ? `<section class="kasten"><h2>Together your gear gives</h2><dl class="werte">${aus.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('')}</dl></section>` : '';
  }
  const TEXT = 'Paste the text of an item you wear';
  function zeichne() {
    el().innerHTML = `<div class="spalte"><button class="zurueck" data-tu="gzurueck">${ic.links}Craft</button><h1>My gear</h1>
      <p class="unter">Save what you wear. The app adds it up, says what is missing and whether a new item is better.</p>
      <div class="feld"><label for="a-text">${TEXT}</label><textarea id="a-text" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Item Class: Boots&#10;Rarity: Rare&#10;…"></textarea></div>
      <div id="g-foto"></div><div id="a-info" aria-live="polite"></div>${E.hilfe(!alles().length)}<div id="a-inhalt" class="spalte"></div></div>`;
    $('#a-text').addEventListener('input', (e) => { clearTimeout(uhr); const t = e.target.value; if (!t.trim()) { info(''); return; } uhr = setTimeout(() => nimm(t), 300); });
    E.fotoTeil(); inhalt(); laden();
  }
  let uhr = 0;
  const hier = () => A.jetzt() === 'ausruestung' && !!$('#a-inhalt');
  function inhalt() {
    if (!hier()) return;
    const da = alles().length;
    $('#a-inhalt').innerHTML = da ? `${widerstandHtml()}${fuellHtml()}${ersatzHtml()}${listeHtml()}${summeHtml()}` : listeHtml();
  }
  const info = (h) => { const z = $('#a-info'); if (z) z.innerHTML = h; };
  /** Belohnungen der Kampagne und mein Build kommen aus eigenen Dateien. Geht es nicht, fehlt nur dieser Teil. */
  async function laden() {
    const fehlt = [D.kampagne ? null : A.daten('kampagne'), !X.meinBuild() || (D.builds && D.kosten) ? null : X.holen()].filter(Boolean);
    if (!fehlt.length) return false;
    versucht = false;
    await Promise.all(fehlt.map((p) => p.catch(() => {})));
    versucht = true; inhalt(); vergleiche();
    return true;
  }
  A.ansicht('ausruestung', 'craften', zeichne);

  /* ---------------------------------------------------------------- Speichern und ablegen */
  /** Text eines getragenen Gegenstands: Platz erkennen, speichern. Passen zwei Plätze, wird gefragt. */
  function nimm(text, hand) {
    const t = String(text || '').trim().slice(0, 6000), x = stueck({ t, h: hand || {} }), g = x && x.g, feld = () => { const f = $('#a-text'); if (f) f.value = ''; };
    if (!g || g.art === 'leer') return;
    const l = plaetze(g.k), nein = (h) => { if (hier()) info(`<p class="fehler">${ic.achtung}<span>${h}</span></p>`); else A.meldung(h.replace(/<[^>]*>/g, '')); };
    if (!l.length) {
      if (g.art === 'gegenstand' && g.b >= 0) nein(`${esc(A.klasse(g.k))} do not count here, only weapons, armour and jewellery.`);
      else if (g.art === 'ohneBasis') nein('The app does not know the base of this item. <button class="link" data-tu="apruefe">Choose it by hand</button>');
      else nein('This does not look like an item you can wear. Copy it in the game with Ctrl + Alt + C.');
      return;
    }
    feld();
    const schon = ALLE.find((p) => Z.s[p] && Z.s[p].t === t);
    if (schon) { info(''); A.meldung('This one is saved already.'); return; }
    const geht = wohin(g), frei = geht.find((p) => !Z.s[p]);
    if (geht.length === 1 || (frei && (g.k === 'Ring' || frei === 'waffe'))) setze(frei || geht[0], x); else if (fragen.push(x) === 1) frag();
  }
  /** Eine Einhandwaffe kann auch in die zweite Hand, aber nicht an die Stelle von Schild, Fokus oder Köcher. */
  function wohin(g) {
    const l = plaetze(g.k), w = trage('waffe'), n = trage('neben');
    return g.k === 'Ring' || (w && einhand(w.g.k) && (!n || einhand(n.g.k))) ? l : l.slice(0, 1);
  }
  const fragen = []; // mehrere Fotos auf einmal: eine Frage nach der anderen
  function frag() {
    const x = fragen[0], ring = x.g.k === 'Ring';
    A.sheet({ titel: ring ? 'Which ring does it replace?' : 'Where does it go?', bei(e, f) {
      e.innerHTML = `<p class="klein">${esc(name(x))}: ${esc(kurzwerte(x)) || 'no values'}</p><div class="liste">${wohin(x.g).map((p) => { const y = trage(p); return `<button class="zeile" data-tu="hier" data-p="${p}">${y ? bild(y, 48) : A.bild('basen', -1, 48, ic.ruestung)}<span class="zt"><b>${ring && y ? esc(name(y)) : PLATZ[p]}</b><small>${y ? `${ring ? '' : `Instead of ${esc(name(y))}: `}${esc(kurzwerte(y))}` : 'Nothing there yet'}</small></span></button>`; }).join('')}</div>`;
      A.tippt(e, { hier(z) { setze(z.dataset.p, x); f.zu(); } });
    }, zu() { fragen.shift(); if (fragen.length) frag(); } });
  }
  function setze(p, x) {
    const war = Z.s[p] || null, h = $('.ghilfe');
    if (h && !alles().length) h.open = false; // nach dem ersten Stück ist klar, wie es geht
    Z.s[p] = { t: x.t }; if (Object.keys(x.h).length) Z.s[p].h = Object.assign({}, x.h, x.h.b >= 0 ? { b: C.basen[x.h.b][0] } : null); // Nummern ändern sich mit den Spieldaten
    merke();
    const y = passt(x), fuer = y && y.t && y.reicht ? X.fuerTeil(y.b, y.t.name) : null, haken = !!fuer && X.fehltMir(fuer), was = ding(x.g);
    if (haken) X.hakeAb(fuer);
    vorher = { p, x: war, fuer: haken ? fuer : null };
    const satz = `Your ${was} ${viele(x.g.k) ? 'are' : 'is'} saved${haken ? ' and ticked off for your build' : ''}.`;
    if (hier()) { info(`<p class="gemerkt">${ic.ja}<span>${esc(satz)}</span><button class="link" data-tu="azurueck">Undo</button></p>`); inhalt(); } else A.meldung(satz);
    vergleiche();
  }
  function weg(p) { vorher = { p, x: Z.s[p] || null }; Z.s[p] = null; merke(); info('<p class="gemerkt"><span>Taken off.</span><button class="link" data-tu="azurueck">Undo</button></p>'); inhalt(); }

  function zeigeTeil(p) {
    const x = trage(p), y = passt(x), t = y && y.t;
    A.sheet({ titel: PLATZ[p === 'ring2' ? 'ring1' : p], bei(e, f) {
      e.innerHTML = `<div class="dkopf">${bild(x, 64)}<div><b>${esc(name(x))}</b><p class="klein">${[x.g.b >= 0 && name(x) !== G.basisName(x.g.b) ? esc(G.basisName(x.g.b)) : '', x.g.ilvl ? `Item level ${x.g.ilvl}` : '', esc(wieGut(x))].filter(Boolean).join(', ')}</p></div></div>
        <ul class="summen">${(x.d.z.length ? x.d.z : ['No mods']).map((z) => `<li>${esc(z)}</li>`).join('')}</ul>
        ${y && !y.unikat && (y.schwach.length || y.fehlt.length) ? `<p class="klein">${[y.schwach.length ? `Too weak for your build: ${kurz(y.schwach)}.` : '', y.fehlt.length ? `Missing for your build: ${kurz(y.fehlt)}.` : ''].filter(Boolean).join(' ')}</p>` : ''}
        <button class="haupt" data-tu="pruef">Check it</button><div class="knoepfe">${t && !y.unikat ? '<button class="knopf" data-tu="besser">Craft a better one</button>' : ''}<button class="knopf" data-tu="ab">${ic.weg}Take it off</button></div>`;
      A.tippt(e, { pruef() { f.zu(); E.setzeText(x.t, x.h); }, besser() { f.zu(); X.zeigeTeil(y.b, t.n, inhalt); }, ab() { f.zu(); weg(p); } });
    } });
  }

  /* ---------------------------------------------------------------- Vergleich in der Item-Prüfung */
  let neu = null, gegen = '', lang = false;
  /** Wird in einlesen.js unter das Ergebnis gesetzt: Vergleich mit dem, was man trägt. */
  function vergleichHtml(text, hand) {
    const t = String(text || '').trim().slice(0, 6000);
    if (!neu || neu.t !== t) { gegen = ''; lang = false; }
    neu = stueck({ t, h: hand || {} });
    if (neu && plaetze(neu.g.k).length) laden(); else neu = null;
    return `<div id="a-vergleich">${vergleichInnen()}</div>`;
  }
  function vergleiche() { const z = $('#a-vergleich'); if (z) z.innerHTML = vergleichInnen(); }
  const pfeil = (auf) => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${auf ? 'M6 2l5 8H1z' : 'M6 10 1 2h10z'}" fill="currentColor"/></svg>`;
  const mal = (x) => `${A.nf(Math.abs(x.d), x.k === 'krit' ? 2 : 0)}${x.pz ? '%' : ''}`, wert = (x, n) => `${A.nf(n, x.k === 'krit' ? 2 : 0)}${x.pz ? '%' : ''}`;
  function reihe(x) {
    const richt = `<span class="trend ${x.d > 0 ? 'hoch' : 'runter'}">${pfeil(x.d > 0)}`;
    if (x.name) return `<div><dt>${x.name}</dt><dd>${richt}${mal(x)}<span class="unsichtbar"> ${x.d > 0 ? 'better' : 'worse'}</span></span><small>${wert(x, x.a)} → ${wert(x, x.b)}</small></dd></div>`;
    return `<div><dt>${esc(x.b || x.a)}</dt><dd>${richt}${x.a && x.b ? `was ${(x.a.match(/[+-]?\d+(?:\.\d+)?%?/g) || []).map(esc).join('–')}` : x.b ? 'new' : 'gone'}</span></dd></div>`;
  }
  /** Punkte für meinen Build: jeder gewünschte Mod zählt, dazu ein wenig, wie hoch seine Stufe ist. */
  const punkte = (x, y) => (!y ? 0 : y.unikat ? 9 : mods(x).filter((m) => [...y.da, ...y.schwach].some((w) => w.f.art === m.f.art && w.f.en === m.f.en)).reduce((s, m) => s + C.mods[m.i][R.LVL] / 100, y.da.length + y.schwach.length / 2));
  const fehlend = (w) => w.slice(0, 3).reduce((s, x) => s + x.fehlt, 0);
  /** Der Gegenstand gegen einen getragenen: { l: Unterschiede, plus, minus, y: neu für meinen Build, z: getragen für meinen Build, mehr: Punkte dazu,
      vor, nach: Widerstände, leer ohne fast vollständige Ausrüstung, wert: danach wird bei zwei Ringen oder Waffen ausgesucht } */
  function urteil(p) {
    const alt = trage(p), l = O.vergleich(alt.d, neu.d), plus = l.filter((x) => x.d > 0).length, y = passt(neu), z = passt(alt), mehr = Math.round((punkte(neu, y) - punkte(alt, z)) * 100) / 100, vor = genug() ? bilanz().w : [], nach = vor.length ? bilanz({ [p]: neu }).w : [];
    return { p, alt, l, plus, minus: l.length - plus, y, z, mehr, vor, nach, wert: mehr * 100 + fehlend(vor) - fehlend(nach) + 2 * plus - l.length };
  }
  /** Besser oder schlechter? Erst nach den Wünschen meines Builds, dann nach den Zahlen. Ein Unikat, das nicht auf seiner Liste steht, beurteilt er nicht. */
  function urteilHtml({ alt, l, plus, minus, y, z, mehr }) {
    if (!l.length) return '<p>Both have exactly the same values.</p>';
    const zahl = `<p>${plus && minus ? `Better in ${plus} ${plus === 1 ? 'value' : 'values'}, worse in ${minus}.` : `${plus ? 'Better' : 'Worse'} in every value that differs.`}</p>`, satz = (n, t) => `<p><b>${n > 0 ? 'Better' : n < 0 ? 'Worse' : 'About the same'} for your build.</b> ${t}</p>${zahl}`;
    if (y && z && !y.unikat && !z.unikat) {
      const von = `${y.t.w.length} wanted mods`, n = Math.abs(mehr) < 0.05 ? (plus && !minus ? 1 : minus && !plus ? -1 : 0) : mehr;
      return satz(n, y.da.length !== z.da.length ? `The new one has ${y.da.length} of ${von}, yours has ${z.da.length}.` : `Both have ${y.da.length} of ${von}${Math.abs(mehr) < 0.05 ? '' : `, but ${mehr > 0 ? 'the new one' : 'yours'} has higher tiers`}.`);
    }
    if ((y && y.unikat) || (z && z.unikat)) return y && z && y.unikat && z.unikat ? zahl : satz(y && y.unikat ? 1 : -1, y && y.unikat ? 'It wants this unique.' : 'Yours is a unique it wants.');
    if (y && alt.g.r !== 3) return satz(1, `It uses this kind of weapon, not your ${esc(ding(alt.g))}.`);
    if (z && neu.g.r !== 3) return satz(-1, `It does not use ${/^[aeiou]/.test(ding(neu.g)) ? 'an' : 'a'} ${esc(ding(neu.g))} here.`);
    return zahl;
  }
  function vergleichInnen() {
    if (!neu) return '';
    const g = neu.g, was = ding(g), trag = `<button class="knopf" data-tu="atragen">I wear this now</button>`, l = plaetze(g.k).filter((p) => { const x = trage(p); return x && (p !== 'neben' || g.k === 'Ring' || NEBEN.has(g.k) || einhand(x.g.k)); });
    if (!alles().length) return '<p class="klein">Do you wear this? Then the app can compare new items with it. <button class="link" data-tu="atragen">I wear this</button></p>';
    if (alles().some(([, x]) => x.t === neu.t)) return `<section class="kasten"><h2>You wear this</h2><p>It is saved under <a href="#ausruestung">My gear</a>.</p></section>`;
    if (!l.length) return `<section class="kasten"><h2>Compared with what you wear</h2><p>You have not saved ${viele(g.k) ? `any ${esc(was)}` : `${/^[aeiou]/.test(was) ? 'an' : 'a'} ${esc(was)}`} yet.</p>${trag}</section>`;
    const u = l.map(urteil), e = u.find((x) => x.p === gegen) || u.slice().sort((x, y) => y.wert - x.wert)[0];
    const folgen = e.vor.slice(0, 3).map((x, n) => [x, e.nach[n]]).filter(([x, q]) => (x.fehlt || q.fehlt) && x.w !== q.w), q = neu.g.guete, rot = q < 20 && e.alt.g.guete > q && !fest(g), fa = L.fassungen(neu.t), fb = L.fassungen(e.alt.t), beide = zweihand(g.k) && g.k !== 'Bow' && trage('neben') && !zweihand(e.alt.g.k);
    const hinweise = [beide ? `It needs both hands, so your ${esc(ding(trage('neben').g))} would have to go.` : '', rot && (neu.d.schaden || neu.d.vert) ? `Yours has ${e.alt.g.guete}% quality, the new one ${q}%. With 20% it would have ${neu.d.schaden ? `${A.nf(O.mitGuete(neu.d.schaden, q).ges, 0)} damage per second` : O.VERT.filter(([k]) => neu.d.vert[k] && k !== 'wa').map(([k, t]) => `${A.nf(neu.d.vert[k] * O.hoch(q), 0)} ${t}`).join(' and ')}.` : '', fb.voll && !fa.voll && R.maxFassungen(g.k) ? 'The runes in yours count here. The new one has none yet.' : ''].filter(Boolean);
    const zeig = lang ? e.l : e.l.slice(0, 9);
    return `<section class="kasten"><h2>Compared with what you wear</h2>${u.length > 1 ? `<div class="seg" role="group" aria-label="Compare with">${u.map((x) => `<button data-tu="agegen" data-p="${x.p}" aria-pressed="${x === e}">${esc(name(x.alt))}</button>`).join('')}</div>` : `<p class="klein">Yours: ${esc(name(e.alt))}</p>`}
      ${urteilHtml(e)}${zeig.length ? `<dl class="werte unterschied">${zeig.map(reihe).join('')}</dl>` : ''}${e.l.length > zeig.length ? `<button class="link" data-tu="alang">Show all ${e.l.length}</button>` : ''}
      ${folgen.length ? `<p${fehlend(e.nach) > fehlend(e.vor) ? ' class="hinweis"' : ''}>Your resistances with it: ${folgen.map(([, x]) => `${ELEMENT[x.k]} <b>${zahl(Math.min(x.w, x.max))}%</b>${x.fehlt ? ` (${x.fehlt}% missing)` : ''}`).join(', ')}.</p>` : ''}
      ${hinweise.map((t) => `<p class="hinweis">${t}</p>`).join('')}${trag}</section>`;
  }

  /* ---------------------------------------------------------------- Tippen */
  A.tippt(el(), {
    ateil(z) { zeigeTeil(z.dataset.p); },
    aweg(z) { weg(z.dataset.p); },
    azurueck() { if (!vorher) return; if (vorher.x) Z.s[vorher.p] = vorher.x; else delete Z.s[vorher.p]; if (vorher.fuer) X.enthake(vorher.fuer); vorher = null; merke(); info(''); inhalt(); A.meldung('Undone.'); },
    aleer(z) { const f = $('#a-text'); f.previousElementSibling.textContent = `Paste the text of your ${klein(PLATZ[z.dataset.p])}`; f.focus(); A.rolle(f.previousElementSibling); },
    aersatz(z) { const x = zuerst[+z.dataset.n]; X.zeigeTeil(x.b, x.t.n, inhalt); },
    asuffix(z) { const x = plan.sx[+z.dataset.n], l = mods(x.x).filter(E.stark).map((m) => ({ f: m.f, i: m.i })).concat([{ f: x.f, i: x.s.i }]); W.POE2C.starte(x.x.g.b, l, Math.max(x.x.g.ilvl || 82, ...l.map((m) => C.mods[m.i][R.LVL])), { name: name(x.x), it: L.alsGegenstand(x.x.g) }); },
    aohne() { Z.spiel = null; frage = ''; merke(); inhalt(); },
    apruefe() { const t = $('#a-text').value; E.setzeText(t); },
    atragen() { nimm(neu.t, neu.h); },
    agegen(z) { gegen = z.dataset.p; vergleiche(); }, alang() { lang = true; vergleiche(); },
  });
  el().addEventListener('change', (e) => { if (e.target.id === 'a-wo') { Z.wo = +e.target.value; merke(); inhalt(); } });
  el().addEventListener('toggle', (e) => { if (e.target.id === 'a-spiel') frage = e.target.open ? 'spiel' : ''; }, true);
  el().addEventListener('submit', (e) => {
    if (e.target.id !== 'a-zahlen') return;
    e.preventDefault();
    const s = bilanz().s, x = { wo: Z.wo };
    for (const i of e.target.querySelectorAll('input')) { const n = parseInt(i.value, 10); if (n >= -200 && n <= 400) x[i.name] = n - (s[i.name] || 0); }
    if (Object.keys(x).length < 2) { A.meldung('Type in at least one number.'); return; }
    Z.spiel = x; frage = ''; if (document.activeElement) document.activeElement.blur(); merke(); inhalt(); A.meldung('Your numbers are used from now on.');
  });

  /* ---------------------------------------------------------------- Für die Startseite und „Ask Claude“ */
  /** Eine Zeile für die Startseite: was ansteht. Fehlende Widerstände gehen vor, dann das schwächste Teil für meinen Build. */
  function startText() {
    const n = alles().length, f = n && genug() && D.kampagne ? bilanz().w.slice(0, 3).filter((x) => x.fehlt) : [], e = n && D.builds ? ersetzen()[0] : null;
    return !n ? 'Save what you wear, see what is missing and compare new items' : f.length ? `Missing: ${und(f.map((x) => `${x.fehlt}% ${ELEMENT[x.k]}`))} resistance` : e ? `Improve next: ${klein(e.t.name)}${e.k === null ? '' : `, about ${A.geld(e.k)}`}` : `${n} of ${n + offen().length} pieces saved`;
  }
  /** Nach dem Zeichnen der Startseite: lädt nach, was die Zeile braucht. */
  function startDazu() { if (alles().length) laden().then(() => { const z = $('#a-start'); if (z) z.textContent = startText(); }); }
  /** Was ich trage, in Worten; leer, wenn nichts gespeichert ist. */
  function inWorten() {
    const l = alles();
    if (!l.length) return '';
    const { s, w } = bilanz(), e = ersetzen().slice(0, 4), wort = (y) => y.map((z) => G.kurzname(z.f)).join(', ');
    return [...l.map(([p, x]) => `- ${PLATZ[p]}: ${name(x)}${x.g.b >= 0 && name(x) !== G.basisName(x.g.b) ? `, ${G.basisName(x.g.b)}` : ''} (${wieGut(x)}): ${x.d.z.join('; ')}`),
      offen().length ? `Not saved: ${offen().map((p) => klein(PLATZ[p])).join(', ')}` : '',
      `Resistances ${Z.wo === 7 ? 'in the endgame' : `in act ${Z.wo}`}${Z.spiel ? '' : ', without passives and jewels'}: ${w.map((x) => `${klein(x.name)} ${x.w}% of ${x.max}%`).join(', ')}`,
      `Sum of the gear: ${[...O.VERT, ...O.STATS].filter(([k]) => s[k]).map(([k, t, pz]) => `${t} ${s[k]}${pz ? '%' : ''}`).join(', ')}`,
      e.length ? `Weakest pieces for my build, worst first: ${e.map((x) => `${x.t.name} (${x.y ? `has ${wort(x.y.da) || 'nothing it wants'}, missing or too weak: ${wort([...x.y.schwach, ...x.y.fehlt])}` : 'not there yet'}${x.k === null ? '' : `, crafting costs about ${A.geld(x.k)}`})`).join('; ')}` : ''].filter(Boolean).join('\n');
  }
  W.POE2AR = { nimm, vergleichHtml, startText, startDazu, inWorten };
})(typeof globalThis !== 'undefined' ? globalThis : self);
