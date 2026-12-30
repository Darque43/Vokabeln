/* PoE2 Forge – Gegenstand prüfen: Text aus dem Spiel einfügen oder ein Foto zeigen. Die App sagt, wie gut jeder Mod ist, was noch geht
   und rechnet auf Wunsch von genau diesem Gegenstand aus weiter. Das Lesen selbst macht leser.js. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, H = W.POE2H, L = W.POE2L, O = W.POE2O, { C, R, $, esc, br, ic } = A;
  const el = () => $('#v-craften');

  let S = A.speicher.lies('gegenstand', { text: '', hand: {} }); // hand = von Hand ergänzte Basis und Itemlevel
  let g = null; // zuletzt Gelesenes
  let claude = null, gefragt = false; // Claude liest Fotos, nur auf der privaten Seite möglich
  let foto = null; // { halt } solange ein Foto gelesen wird
  const merke = () => A.speicher.schreib('gegenstand', S);
  A.beiFremd(['gegenstand'], () => { S = A.speicher.lies('gegenstand', { text: '', hand: {} }); g = null; });

  /* ---------------------------------------------------------------- Einordnen */
  /** Mod-Art und Stufe eines Mods auf der Basis b, sonst auf der des geprüften Gegenstands. */
  const familie = (i, b) => { for (const f of R.familien(C.basen[b === undefined ? g.b : b][4])) { const s = f.stufen.find((x) => x.i === i); if (s) return { f, s }; } return null; };
  /** Stark ist ein Mod in der oberen Hälfte seiner Stufen, höchstens bis T3. */
  const stark = (x) => { const n = x.f.stufen.filter((y) => y.q === x.s.q).length; return x.s.q !== 'normal' || (x.s.t <= 3 && x.s.t <= Math.ceil(n / 2)); };
  /** Wie nah ist der Wert am Höchstwert seiner Stufe? 0…1 oder null, wenn die Stufe feste Werte hat. */
  function wurf(m) {
    const l = m.werte.filter(([, a, b]) => a !== b).map(([w, a, b]) => Math.max(0, Math.min(1, (Math.abs(w) - Math.min(Math.abs(a), Math.abs(b))) / Math.abs(b - a))));
    return l.length ? l.reduce((s, x) => s + x, 0) / l.length : null;
  }

  /** Passt der Wert nicht zum Mod, wie es ihn heute gibt (alter Fund, verderbt), steht lieber der eingelesene Text da. */
  const modText = (m) => (m.ausser && m.roh ? m.roh : R.textMitWert({ i: m.i, v: m.v }));
  function modZeile(m, n) {
    const x = familie(m.i), q = m.ausser ? null : wurf(m), zusatz = [m.d ? 'desecrated' : '', m.f ? 'fractured' : '', m.c ? 'crafted' : '', q === null ? '' : `Roll ${A.nf(100 * q, 0)}%${m.geteilt ? ' (estimated)' : ''}`, m.ausser ? 'value does not match the current tier' : ''].filter(Boolean).join(' · ');
    return `<button class="wunsch geprueft${x && stark(x) ? ' stark' : ''}" data-tu="gmod" data-n="${n}"><span class="wtext"><b class="t">${x ? G.stufe(x.s) : ''}</b><span class="zt"><span>${br(modText(m))}</span>${zusatz ? `<small>${esc(zusatz)}</small>` : ''}${q === null ? '' : `<i class="balken" style="--p:${Math.max(2, 100 * q).toFixed(0)}%"></i>`}</span></span></button>`;
  }
  function karte() {
    const it = L.alsGegenstand(g), h = R.hoechst(it), imp = g.implizit.concat(g.extra);
    const seite = (a, t) => { const l = g.mods.map((m, n) => [m, n]).filter(([m]) => m.a === a), v = g.verdeckt.filter((x) => x === a).length, frei = Math.max(0, h[a] - l.length - v); return `<section class="seite"><h2>${t}<small>${l.length + v} of ${h[a]}</small></h2>${l.map(([m, n]) => modZeile(m, n)).join('')}${v ? '<p class="mod frei">Hidden desecrated mod. Reveal it at the Well of Souls.</p>' : ''}${frei ? `<p class="mod frei">${frei === 1 ? 'One slot' : frei + ' slots'} free</p>` : ''}</section>`; };
    return `<article class="item r${g.r}"><header class="ikopf"><span class="ibild">${A.basisBild(g.b, 64)}</span><div><h1>${esc(g.r === 2 && g.basisName ? g.name : G.basisName(g.b))}</h1><p>${g.r === 2 && g.basisName ? esc(G.basisName(g.b)) + ' · ' : ''}${['White', 'Blue (magic)', 'Yellow (rare)'][g.r]}${g.ilvl ? ` · Item level ${g.ilvl}` : ''}${g.guete ? ` · Quality ${g.guete}%` : ''}${g.verderbt ? ' · <b class="rot">corrupted</b>' : ''}${g.gespiegelt ? ' · <b class="rot">mirrored</b>' : ''}${g.geheiligt ? ' · sanctified' : ''}</p></div></header>
      ${imp.length ? `<div class="iimp">${imp.map((z) => `<p>${br(z)}</p>`).join('')}</div>` : ''}${g.r ? seite('p', 'Prefixes') + seite('s', 'Suffixes') : ''}</article>`;
  }

  /** Was heißt das? Kurze Sätze, wichtigster zuerst. */
  function fazit() {
    const l = [], it = L.alsGegenstand(g), frei = R.frei(it), zu = g.verderbt || g.gespiegelt || g.fest || g.geheiligt, x = g.mods.map((m) => familie(m.i)).filter(Boolean), gut = x.filter(stark), platz = frei.p + frei.s;
    if (g.unident) return ['Not identified yet. You only know its mods after that.'];
    if (!g.r) return ['White and without mods, so a clean base for crafting.'];
    if (x.length) l.push(gut.length === x.length ? (x.length === 1 ? '<b>The mod is strong.</b>' : `<b>All ${x.length} mods are strong.</b>`) : gut.length ? `<b>${gut.length} of ${x.length} mods ${gut.length === 1 ? 'is' : 'are'} strong:</b> ${gut.map((y) => esc(G.kurzname(y.f))).join(', ')}.` : '<b>No mod is in one of the best tiers.</b>');
    if (zu) l.push(g.geheiligt ? 'It is sanctified and cannot be changed any more.' : g.verderbt ? 'It is corrupted and cannot be changed any more. Runes in empty sockets still work.' : 'It cannot be changed any more.');
    else {
      if (g.verdeckt.length) l.push('A desecrated mod is still hidden. Reveal it at the Well of Souls, then copy the item again.');
      if (platz) l.push(`There is still room for ${[frei.p ? `${frei.p === 1 ? 'one prefix' : frei.p + ' prefixes'}` : '', frei.s ? `${frei.s === 1 ? 'one suffix' : frei.s + ' suffixes'}` : ''].filter(Boolean).join(' and ')}.`); else l.push('All slots are taken. Another mod has to go before a new one can come.');
      const q = g.mods.filter((m) => !m.ausser).map((m) => [m, wurf(m), familie(m.i)]).filter(([, w, y]) => w !== null && w < 0.3 && y && stark(y));
      if (q.length) l.push(`${q.length === 1 ? `For ${esc(G.kurzname(q[0][2].f))} the value is` : 'For some strong mods the values are'} very low. ${G.chip('Divine Orb')} rerolls all numbers.`);
    }
    return l;
  }
  /** Schaden, Verteidigung und Summen: was im Text steht und was mit 20 % Qualität daraus wird. */
  function zahlenHtml() {
    const w = O.ausText(S.text), q = g.guete, l = [], n = (x) => A.nf(x, 0), mehr = q < 20 && !g.verderbt && !g.gespiegelt && !g.geheiligt;
    if (w.schaden) {
      const s = w.schaden, art = [['physical', s.ph], ['elemental', s.el], ['chaos', s.ch]].filter((x) => x[1] >= 0.5);
      l.push(['Damage per second', n(s.ges), art.length > 1 ? art.map(([t, x]) => `${n(x)} ${t}`).join(', ') : art.length ? `all ${art[0][0]}` : '']);
      if (mehr && s.ph >= 0.5) l.push(['With 20% quality', n(O.mitGuete(s, q).ges), '']);
      if (w.krit) l.push(['Critical hit chance', `${A.nf(w.krit, 2)}%`, '']);
    } else if (w.vert && C.basen[g.b][8].ar) for (const [k, t] of O.VERT) if (w.vert[k]) l.push([t, n(w.vert[k]), mehr && k !== 'wa' ? `${n(w.vert[k] * O.hoch(q))} with 20% quality` : '']);
    const u = O.summen([...g.implizit, ...g.extra, ...g.mods.map(modText)]);
    if (u.zr > 1 && u.res) l.push(['Elemental resistances together', `${u.res > 0 ? '+' : ''}${n(u.res)}%`, '']);
    return l.length ? `<dl class="werte">${l.map(([t, x, z]) => `<div><dt>${t}</dt><dd>${x}${z ? ` <small>${z}</small>` : ''}</dd></div>`).join('')}</dl>` : '';
  }

  /* Für welche Builds ist das etwas? Die Builds werden erst geladen, wenn sie gebraucht werden. */
  const namen = (l) => l.map((x) => esc(G.kurzname(x.f))).join(', ');
  let passende = [], alleBuilds = false;
  function buildsHtml() {
    passende = W.POE2X.fuerItem(g.b, g.mods.map((m) => { const x = familie(m.i); return x ? { f: x.f, i: m.i } : null; }).filter(Boolean));
    const fest = festes(), offen = (y) => y.fehlt.length + y.schwach.length, geht = (y) => !fest && offen(y) && offen(y) < y.t.w.length + y.schwach.length;
    const wie = (y) => (!offen(y) ? `Has everything it wants: ${namen(y.da)}.` : [y.da.length ? `${y.da.length} of ${y.t.w.length} wanted mods: ${namen(y.da)}.` : `None of the ${y.t.w.length} wanted mods is good enough.`, y.schwach.length ? `Too weak: ${namen(y.schwach)}.` : '', y.fehlt.length ? `Missing: ${namen(y.fehlt)}.` : ''].filter(Boolean).join(' '));
    const zeig = alleBuilds ? passende : passende.slice(0, 3), hat = (y) => y.reicht && W.POE2X.fehltMir(W.POE2X.fuerTeil(y.x.b, y.t.name)); // passt und fehlt meinem Build noch
    if (!passende.length) return `<h2>Which builds want it?</h2><p>None of the builds in the ranking looks for this combination. Someone else may still want it, so check the price below.</p>`;
    return `<h2>Which builds want it?</h2><div class="liste">${zeig.map((y, n) => `<div class="posten"><button class="zeile" data-tu="gbuild" data-n="${n}">${W.POE2X.schild(y.x.stufe)}<span class="zt"><b>${esc(y.x.b.name)}</b>${y.ich ? '<small class="ich">My build</small>' : ''}<small>${wie(y)}</small></span></button>${!hat(y) && geht(y) ? `<button class="knopf" data-tu="gfertig" data-n="${n}" aria-label="Finish it for ${esc(y.x.b.name)}">Finish it</button>` : hat(y) ? `<button class="knopf" data-tu="ghab" data-n="${n}" aria-label="Tick it off for my build: ${esc(y.t.name)}">Tick it off</button>` : ''}</div>`).join('')}</div>
      ${passende.length > zeig.length ? `<button class="link" data-tu="galle">Show all ${passende.length}</button>` : ''}<p class="klein">Judged by ${W.POE2X.stufenName()} gear, you can change that on the page of a build.${zeig.some(geht) ? ' “Finish it” works out the cheapest way to add what is missing.' : ''}</p>`;
  }
  async function buildsDazu() {
    const da = () => $('#g-builds'), meins = g;
    if (!da()) return;
    try { await W.POE2X.holen('gemmen'); } catch (e) { if (da()) da().remove(); return; }
    if (da() && g === meins) da().innerHTML = buildsHtml();
  }

  /** Kann daran nichts mehr geändert werden? */
  const festes = () => g.verderbt || g.gespiegelt || g.fest || g.geheiligt || g.unident || g.verdeckt.length || A.NICHT_IM_SPIEL.has(g.k);
  function meldungen() {
    const l = [];
    if (!g.sicher && g.mods.length) l.push('Several combinations of mods match these values, and the most likely one is shown. If you copy the item with Ctrl + Alt + C, it is unambiguous.');
    if (g.gestreckt) l.push('Some values are above their tier. That comes from quality, corruption or sanctifying.');
    if (g.rest.length) l.push(`The app does not know this, maybe it is no longer in the game: ${g.rest.map((z) => `“${esc(z)}”`).join(', ')}`);
    return l.map((t) => `<p class="hinweis">${t}</p>`).join('');
  }

  function ergebnis() {
    if (!S.text.trim()) return '';
    g = L.lies(S.text, S.hand);
    const vergleich = () => W.POE2AR.vergleichHtml(S.text, S.hand);
    if (g.art === 'unikat') { zeigeUnikat(); return `<div id="g-unikat"></div>${vergleich()}`; }
    if (g.art === 'waehrung' || g.art === 'gemme') { const n = nachName(g.name); return n ? `<div class="liste">${W.POE2N.zeile('waehrung', n)}</div>` : `<p class="leerh">“${esc(g.name)}” is not an item with mods. <button class="link" data-tu="gsuche">Look it up</button></p>`; }
    if (g.art === 'ohneBasis') return `<div class="kasten"><h2>Which base is it?</h2><p>${g.name ? `“${esc(g.name)}” is not in the list of bases.` : 'There is no name in the text.'} Choose it and you can go on.</p><button class="haupt" data-tu="gbasis">Choose a base</button></div>`;
    if (g.art !== 'gegenstand' || g.b < 0) return `<p class="fehler">${ic.achtung}This does not look like an item from Path of Exile 2. Copy it in the game with Ctrl + Alt + C.</p>`;
    const zu = festes(), K = W.POE2C, P = K.P(), passt = !zu && P && P.w.length && C.basen[P.b][4] === C.basen[g.b][4], gut = g.mods.filter((m) => { const x = familie(m.i); return x && stark(x); });
    const heutig = (l) => l.filter((m) => !m.ausser), alle = H.aehnlich(g.b, heutig(g.mods)), nur = gut.length && gut.length < g.mods.length ? H.aehnlich(g.b, heutig(gut)) : '';
    return `${karte()}${meldungen()}
      <section class="kasten"><h2>${g.r ? 'How good it is' : 'What you can do with it'}</h2><ul class="wliste">${fazit().map((t) => `<li>${t}</li>`).join('')}</ul>${zahlenHtml()}
        ${g.ilvl ? '' : `<div class="feld"><label for="g-ilvl">The text has no item level. Do you know it?</label><span class="mitex"><input id="g-ilvl" type="text" inputmode="numeric" placeholder="82"></span></div>`}
        <div class="knoepfe">${zu ? '' : `<button class="haupt" data-tu="gweiter">${g.r ? 'Keep crafting it' : 'Craft with it'}</button>`}${passt ? '<button class="knopf" data-tu="gplan">Use it for your plan</button>' : ''}${g.r && !g.unident ? `<button class="knopf" data-tu="gueben">${ic.wuerfel}Try it in the simulator</button>` : ''}</div>
        ${g.mods.length ? '<p class="klein">T1 is the best tier. “Roll” says how close the value is to the highest value of its tier. Tap a mod to see all tiers.</p>' : ''}</section>
      ${vergleich()}
      ${g.mods.length && !A.NICHT_IM_SPIEL.has(g.k) ? '<section class="kasten" id="g-builds"><h2>Which builds want it?</h2><progress aria-label="Loading the builds"></progress></section>' : ''}
      ${alle ? `<section class="kasten"><h2>What is it worth?</h2><p>The search on the trade site is already filled in. It asks for slightly lower values than yours has.</p><div class="knoepfe">${H.link(alle, nur ? 'With all mods' : 'Find similar items on the trade site')}${H.link(nur, 'Only with the strong mods')}</div><p class="klein">Opens pathofexile.com. If it finds nothing there, log in first or remove a filter.</p></section>` : ''}`;
  }
  /** Unikate stehen in einer eigenen Datei, die erst geladen wird. */
  async function zeigeUnikat() {
    const name = L.glatt(g.name);
    try { await A.daten('unikate'); } catch (e) { return; }
    const z = $('#g-unikat'), n = A.D.unikate.findIndex((x) => L.glatt(x[0]) === name || L.glatt(x[1]) === name);
    if (z) z.innerHTML = n < 0 ? `<p class="leerh">The app does not know the unique “${esc(g.name)}” yet.</p>` : `<p class="unter">This is a unique. Its mods are fixed, only the numbers vary.</p><div class="liste">${W.POE2N.zeile('unikat', n)}</div>`;
  }
  const nachName = (t) => { const n = L.glatt(t); for (const m of [A.wNr, A.rNr]) for (const en of m.keys()) { const x = A.eintrag(en); if (L.glatt(x[0]) === n || L.glatt(x[1]) === n) return en; } return ''; };

  /* ---------------------------------------------------------------- Ansicht */
  const hilfe = (offen) => `<details class="ghilfe"${offen ? ' open' : ''}><summary>How to get the text${ic.runter}</summary><ol class="wliste"><li><b>On PC:</b> In the game, hold the mouse over the item and press <b>Ctrl + Alt + C</b>. Then tap into the field here and paste. Ctrl + C works too, but is less exact.</li><li><b>Playing on console, or using the app on your phone?</b> <span id="g-fotohilfe"></span></li><li>English and German item text both work.</li></ol></details>`;
  /** Knopf für Fotos und sein Fortschritt, hier und unter „My gear“. Dort dürfen es mehrere auf einmal sein. */
  function fotoTeil() {
    const h = $('#g-fotohilfe'), z = $('#g-foto'), mehrere = A.jetzt() === 'ausruestung';
    if (!gefragt && W.claude && W.claude.use) { gefragt = true; W.claude.use('sample').then((s) => (s ? s.limits().then((x) => { if (x && x.images) { claude = s; fotoTeil(); } }) : null)).catch(() => {}); }
    // Auf der privaten Seite ist der Speicher auf allen Geräten gleich (ablage.js)
    if (h) h.textContent = `${claude ? 'Take a photo of the item with its mods on the screen and choose it here. ' : ''}${W.claude ? `${claude ? 'Or open' : 'Open'} this page on your PC too: what you paste there shows up on your phone as well.` : 'Send the text to yourself, for example as a message, and paste it here.'}`;
    if (!z) return;
    z.innerHTML = foto ? `<div class="rechnet"><p><b>Claude is reading ${foto.von > 1 ? `photo ${foto.nr} of ${foto.von}` : 'the photo'} …</b></p><progress aria-label="Reading the photo"></progress><button class="knopf" data-tu="gfotohalt">Cancel</button></div>`
      : claude ? `<div class="datei"><input id="g-datei" type="file" accept="image/*"${mehrere ? ' multiple' : ''}><label class="knopf" for="g-datei">${ic.bild}Choose ${mehrere ? 'photos' : 'a photo'}</label></div><p class="klein">${mehrere ? 'One photo per item. They are' : 'The photo is'} sent to Claude and ${mehrere ? 'count' : 'counts'} towards your Claude usage.</p>` : '';
  }
  function zeichne() {
    el().innerHTML = `<div class="spalte"><button class="zurueck" data-tu="gzurueck">${ic.links}Craft</button><h1>Check an item</h1>
      <p class="unter">Paste the text of an item. The app tells you how good it is and what to do next.</p>
      <div class="feld"><label for="g-text">Text from the game</label><textarea id="g-text" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Item Class: Rings&#10;Rarity: Rare&#10;…">${esc(S.text)}</textarea></div>
      <div class="knoepfe"><button class="knopf" data-tu="gbeispiel">Show an example</button><button class="knopf" data-tu="gleer">${ic.weg}Clear</button></div><div id="g-foto"></div>
 ${hilfe(false)}<div id="g-erg" aria-live="polite"></div></div>`;
    $('#g-text').addEventListener('input', (e) => { S = { text: e.target.value.slice(0, 20000), hand: {} }; merke(); clearTimeout(uhr); uhr = setTimeout(pruefe, 250); });
    fotoTeil();
    pruefe();
  }
  let uhr = 0;
  function pruefe(rollen) {
    const z = $('#g-erg');
    if (!z) return;
    alleBuilds = false; z.innerHTML = ergebnis(); buildsDazu();
    const d = $('.ghilfe', el()); if (d) d.open = !S.text.trim();
    const i = $('#g-ilvl', z); if (i) i.addEventListener('change', () => { const n = parseInt(i.value, 10); if (n > 0 && n <= 100) { S.hand.ilvl = n; merke(); pruefe(); } });
    if (rollen && S.text.trim()) A.rolle(z);
  }
  const setzeText = (t, hand) => { S = { text: t.slice(0, 20000), hand: Object.assign({}, hand) }; merke(); if (A.jetzt() !== 'pruefen') { A.vergissLage('pruefen'); A.gehe('pruefen'); return; } $('#g-text').value = t; pruefe(true); };
  A.ansicht('pruefen', 'craften', zeichne);

  /* ---------------------------------------------------------------- Beispiel: ein echter Ring aus den Spieldaten */
  function beispiel() {
    const b = A.bNr.get('Amethyst Ring'), pool = C.basen[b][4], rnd = R.zufall(4711), l = [];
    for (const [art, muster, t] of [['p', /^\+# to maximum Life$/, 2], ['p', /^\+# to maximum Mana$/, 7], ['s', /^\+#% to Fire Resistance$/, 2], ['s', /^\+#% to Cold Resistance$/, 4], ['s', /^\+# to Dexterity$/, 6]]) { const f = R.familien(pool).find((x) => x.art === art && muster.test(x.en)); if (f) l.push([art, f.stufen[Math.min(t, f.stufen.length) - 1]]); }
    return ['Item Class: Rings', 'Rarity: Rare', 'Gale Loop', C.basen[b][0], '--------', 'Item Level: 82', '--------', ...String(C.basen[b][8].ie).split('\n').map((z) => z.replace(R.SPANNE, (_, x) => x) + ' (implicit)'), '--------',
      ...l.flatMap(([a, s]) => [`{ ${a === 'p' ? 'Prefix' : 'Suffix'} Modifier "${C.mods[s.i][R.NEN]}" (Tier: ${s.t}) }`, R.textMitWert({ i: s.i }, rnd)])].join('\n');
  }

  /* ---------------------------------------------------------------- Foto: Claude schreibt den Text ab, der Leser prüft ihn dann wie jeden anderen */
  const AUFTRAG = `The picture shows one item from the game Path of Exile 2, usually a photo of a screen. Write down its text exactly in the format the game uses when an item is copied. Keep the language of the picture (German or English). Answer with that text only, no comments, no code fence.

Format (English example):
Item Class: Rings
Rarity: Rare
<item name>
<base name>
--------
Quality: +20% (augmented)
--------
Item Level: 82
--------
+10% to Chaos Resistance (implicit)
--------
+95 to maximum Life
+32% to Fire Resistance (fractured)
--------
Corrupted

Rules:
- German items use: Gegenstandsklasse, Seltenheit (Normal, Magisch, Selten, Einzigartig), Qualität, Gegenstandsstufe, Verderbt.
- Rarity follows the colour of the name: white = Normal, blue = Magic, yellow = Rare, orange = Unique. A magic item has one line for name and base together.
- One modifier per line. If the picture wraps a long modifier, join it into one line. Copy every number exactly as shown.
- Mark lines with (implicit), (enchant), (rune), (desecrated), (fractured) or (crafted) when the picture shows that they are of that kind. Lines from socketed runes get (rune).
- If the picture shows prefix, suffix, modifier name or tier, put it before the line like this: { Prefix Modifier "Name" (Tier: 3) } or { Präfix-Modifikator "Name" (Level: 3) }.
- Leave out lines that are not in the picture, such as the item level. Never invent values.
- If there is no Path of Exile 2 item in the picture, answer only: NO ITEM`;
  /** Fotos vom Handy sind riesig: verkleinern spart Zeit und Nutzung. */
  async function kleiner(datei) {
    const u = URL.createObjectURL(datei);
    try {
      const b = await new Promise((ok, nein) => { const x = new Image(); x.onload = () => ok(x); x.onerror = () => nein(new Error('The image cannot be opened.')); x.src = u; });
      const f = Math.min(1, 1800 / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(b.naturalWidth * f)); c.height = Math.max(1, Math.round(b.naturalHeight * f));
      c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      return await new Promise((ok, nein) => c.toBlob((x) => (x ? ok(x) : nein(new Error('The image cannot be converted.'))), 'image/jpeg', 0.88));
    } finally { URL.revokeObjectURL(u); }
  }
  const FEHLER = { not_granted: 'Claude cannot read the photo without your permission.', rate_limited: 'Your Claude usage is used up for now. Try again later.' };
  /** Mehrere nacheinander, bis eines abgebrochen wird. */
  async function liesFotos(l) { for (let n = 0; n < l.length; n++) if (!await liesFoto(l[n], n + 1, l.length)) return; }
  /** Liefert false, wenn es nicht weitergehen soll. Unter „My gear“ gewählte Fotos landen dort, alle anderen in der Prüfung. */
  async function liesFoto(datei, nr, von) {
    if (!datei || !claude || foto) return false;
    const halt = new AbortController(), meins = { halt, nr, von }, tragen = A.jetzt() === 'ausruestung' || von > 1;
    foto = meins; fotoTeil();
    try {
      const bild = await kleiner(datei), r = await claude(AUFTRAG, { images: [bild], signal: halt.signal, modelTier: 'default' });
      if (foto !== meins) return false;
      const t = String((r && r.text) || '').replace(/^```\w*\n?|```\s*$/g, '').trim();
      if (!t || /^\W*NO ITEM\b/i.test(t)) A.meldung('No item can be recognised in the photo.'); else if (tragen) W.POE2AR.nimm(t); else setzeText(t);
      return true;
    } catch (e) {
      if (foto === meins && !halt.signal.aborted) A.meldung(FEHLER[e && e.code] || (e && e.code ? 'Claude could not read the photo. Try again.' : (e && e.message) || 'That did not work.'));
      return false;
    } finally { if (foto === meins) { foto = null; fotoTeil(); } }
  }
  el().addEventListener('change', (e) => { if (e.target.id === 'g-datei') { const l = [...e.target.files]; e.target.value = ''; liesFotos(l); } });

  /* Am PC reicht Strg + V irgendwo in der App */
  document.addEventListener('paste', (e) => {
    if (!e.clipboardData || (e.target.closest && e.target.closest('input, textarea'))) return;
    const t = e.clipboardData.getData('text/plain');
    if (/^\s*(Item Class|Gegenstandsklasse|Rarity|Seltenheit):/m.test(t)) { e.preventDefault(); if (A.jetzt() === 'ausruestung') W.POE2AR.nimm(t); else setzeText(t); return; }
    const b = [...e.clipboardData.files].find((x) => /^image\//.test(x.type));
    if (b && claude && ['pruefen', 'ausruestung'].includes(A.jetzt())) { e.preventDefault(); liesFotos([b]); }
  });

  /* ---------------------------------------------------------------- Weitermachen */
  const wuensche = (l) => l.map((m) => { const x = familie(m.i); return x ? { f: x.f, i: m.i } : null; }).filter(Boolean);
  const ilvlFuer = (l) => Math.max(g.ilvl || 82, ...l.map((m) => C.mods[m.i][R.LVL]));
  const start = () => ({ name: g.r === 2 && g.basisName ? g.name : '', it: L.alsGegenstand(g) });
  function weiter() {
    const K = W.POE2C;
    if (!g.mods.length) { K.starte(g.b, [], g.ilvl || 82, g.r ? start() : null); return; }
    const vor = g.mods.map((m) => { const x = familie(m.i); return !!(x && stark(x)); });
    A.sheet({ titel: 'Which mods do you want to keep?', bei(e, f) {
      e.innerHTML = `<p class="unter">Next you choose what should be added. All other mods may be replaced.</p><div class="liste">${g.mods.map((m, n) => { const x = familie(m.i); return `<label class="haken zeile"><input type="checkbox" value="${n}"${vor[n] ? ' checked' : ''}><span class="zt"><b>${br(modText(m))}</b><small>${m.a === 'p' ? 'Prefix' : 'Suffix'}${x ? ' · ' + G.stufe(x.s) : ''}</small></span></label>`; }).join('')}</div><button class="haupt" data-tu="ok">Continue</button>`;
      A.tippt(e, { ok() { const l = [...e.querySelectorAll('input:checked')].map((x) => g.mods[+x.value]); f.zu(); K.starte(g.b, wuensche(l), ilvlFuer(l), start()); } });
    } });
  }

  /** Weitercraften, bis der Gegenstand hat, was der Build sucht. Was es auf dieser Basis nicht gibt, fällt weg. */
  function fertigFuer(y) {
    const l = y.t.w.map((w) => { const f = R.familien(C.basen[g.b][4]).find((x) => x.art === w.f.art && x.en === w.f.en && x.quelle === w.f.quelle); if (!f) return null; const s = f.stufen.filter((x) => C.mods[x.i][R.LVL] >= C.mods[w.i][R.LVL]).pop() || f.stufen[0]; return { f, i: s.i }; }).filter(Boolean);
    W.POE2C.starte(g.b, l, ilvlFuer(l), start(), W.POE2X.fuerTeil(y.x.b, y.t.name));
    if (l.length < y.t.w.length) A.meldung('One of the mods does not exist on this base.');
  }

  A.tippt(el(), {
    gpruefen() { A.vergissLage('pruefen'); A.gehe('pruefen'); },
    gzurueck() { A.gehe('craften'); },
    gbeispiel() { setzeText(beispiel()); },
    gleer() { setzeText(''); $('#g-text').focus(); },
    gfotohalt() { if (foto) { foto.halt.abort(); foto = null; fotoTeil(); } },
    gbasis() {
      A.sheet({ titel: 'Which type?', bei(e, f) {
        e.innerHTML = G.artKacheln(true);
        const nimm = (b) => { S.hand.b = b; merke(); pruefe(true); };
        A.tippt(e, { art(z) { const k = z.dataset.k, l = G.basenVon(k); f.zu(); if (l.length === 1) nimm(l[0]); else G.basisWahl(k, nimm); } });
      } });
    },
    gmod(z) { const m = g.mods[+z.dataset.n], x = familie(m.i); if (x) A.sheet({ titel: esc(G.kurzname(x.f)), bei(e) { G.modListe(e, { pool: C.basen[g.b][4], ilvl: g.ilvl || 82, art: m.a, offen: x.f.schl, gewaehlt: m.i }); } }); },
    gbuild(z) { W.POE2X.oeffne(passende[+z.dataset.n].x.b.id); }, galle() { alleBuilds = true; $('#g-builds').innerHTML = buildsHtml(); },
    gfertig(z) { fertigFuer(passende[+z.dataset.n]); }, ghab(z) { const y = passende[+z.dataset.n]; W.POE2X.hakeAb(W.POE2X.fuerTeil(y.x.b, y.t.name)); $('#g-builds').innerHTML = buildsHtml(); },
    gsuche() { W.POE2N.suche(g.name); },
    gweiter() { weiter(); },
    gplan() { W.POE2C.nimmStart(g.b, ilvlFuer(g.mods), start()); },
    gueben() { W.POE2U.starte(g.b, g.ilvl || 82, '', L.alsGegenstand(g)); },
    unikat(z) { W.POE2N.zeigeUnikat(+z.dataset.n); },
  });
  /** Ein Gegenstand in Worten, für „Ask Claude“ (fragen.js); ohne Text der zuletzt geprüfte. Leer, wenn es keiner ist. */
  function inWorten(text) {
    const merk = [S, g], satz = (h) => { const e = document.createElement('div'); e.innerHTML = h.replace(/<\/dt>/g, ': ').replace(/<\/div>/g, '; '); return e.textContent.trim(); };
    if (text !== undefined) S = { text: String(text).slice(0, 20000), hand: {} };
    try {
      g = S.text.trim() ? L.lies(S.text, S.hand) : { art: '' };
      if (g.art === 'unikat') return `Unique item: ${g.name}`;
      if (g.art !== 'gegenstand' || g.b < 0) return '';
      const mods = g.mods.map((m) => { const x = familie(m.i), q = m.ausser ? null : wurf(m); return `- ${m.a === 'p' ? 'Prefix' : 'Suffix'}: ${modText(m).replace(/\n/g, ' / ')} (${[x ? `${G.stufe(x.s)} of ${x.f.stufen.filter((y) => y.q === x.s.q).length} tiers, ${stark(x) ? 'strong' : 'not strong'}` : '', q === null ? '' : `roll ${A.nf(100 * q, 0)}%`, m.d ? 'desecrated' : '', m.f ? 'fractured' : '', m.c ? 'crafted' : ''].filter(Boolean).join(', ')})`; });
      const l = W.POE2D.builds ? W.POE2X.fuerItem(g.b, wuensche(g.mods)).slice(0, 4) : [], namen1 = (y) => y.map((z) => G.kurzname(z.f)).join(', ');
      return [`${['White', 'Magic (blue)', 'Rare (yellow)'][g.r]} ${G.basisName(g.b)} (${A.klasse(g.k)}), item level ${g.ilvl || 'unknown'}${g.guete ? `, quality ${g.guete}%` : ''}${g.verderbt ? ', corrupted' : ''}${g.gespiegelt ? ', mirrored' : ''}`, g.implizit.length ? `Implicit: ${g.implizit.join('; ')}` : '', ...mods,
        satz(fazit().join(' ')), satz(zahlenHtml()), l.length ? `Builds that want it: ${l.map((y) => `${y.x.b.name}${y.ich ? ' (my build)' : ''}: has ${namen1(y.da) || 'nothing it wants'}${y.schwach.length ? `, too weak: ${namen1(y.schwach)}` : ''}${y.fehlt.length ? `, missing: ${namen1(y.fehlt)}` : ''}`).join('; ')}` : ''].filter(Boolean).join('\n');
    } finally { [S, g] = merk; }
  }
  W.POE2E = { setzeText, inWorten, familie, stark, hilfe, fotoTeil };
})(typeof globalThis !== 'undefined' ? globalThis : self);
