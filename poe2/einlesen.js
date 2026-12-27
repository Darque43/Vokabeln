/* PoE2 Schmiede – Gegenstand prüfen: Text aus dem Spiel einfügen oder ein Foto zeigen. Die App sagt, wie gut jeder Mod ist, was noch geht
   und rechnet auf Wunsch von genau diesem Gegenstand aus weiter. Das Lesen selbst macht leser.js. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, H = W.POE2H, L = W.POE2L, { C, R, $, esc, br, ic } = A;
  const el = () => $('#v-craften');

  let S = A.speicher.lies('gegenstand', { text: '', hand: {} }); // hand = von Hand ergänzte Basis und Itemlevel
  let g = null; // zuletzt Gelesenes
  let claude = null, gefragt = false; // Claude liest Fotos, nur auf der privaten Seite möglich
  let foto = null; // { halt } solange ein Foto gelesen wird
  const merke = () => A.speicher.schreib('gegenstand', S);
  A.beiFremd(['gegenstand'], () => { S = A.speicher.lies('gegenstand', { text: '', hand: {} }); g = null; });

  /* ---------------------------------------------------------------- Einordnen */
  const familie = (i) => { for (const f of R.familien(C.basen[g.b][4])) { const s = f.stufen.find((x) => x.i === i); if (s) return { f, s }; } return null; };
  /** Stark ist ein Mod in der oberen Hälfte seiner Stufen, höchstens bis T3. */
  const stark = (x) => { const n = x.f.stufen.filter((y) => y.q === x.s.q).length; return x.s.q !== 'normal' || (x.s.t <= 3 && x.s.t <= Math.ceil(n / 2)); };
  /** Wie nah ist der Wert am Höchstwert seiner Stufe? 0…1 oder null, wenn die Stufe feste Werte hat. */
  function wurf(m) {
    const l = m.werte.filter(([, a, b]) => a !== b).map(([w, a, b]) => Math.max(0, Math.min(1, (Math.abs(w) - Math.min(Math.abs(a), Math.abs(b))) / Math.abs(b - a))));
    return l.length ? l.reduce((s, x) => s + x, 0) / l.length : null;
  }

  /** Passt der Wert nicht zum Mod, wie es ihn heute gibt (alter Fund, verderbt), steht lieber der eingelesene Text da. */
  const modText = (m) => (m.ausser && m.roh ? m.roh : R.textMitWert({ i: m.i, v: m.v }, A.einst.sprache));
  function modZeile(m, n) {
    const x = familie(m.i), q = m.ausser ? null : wurf(m), zusatz = [m.d ? 'entweiht' : '', m.f ? 'brüchig' : '', m.c ? 'hergestellt' : '', q === null ? '' : `Wurf ${A.nf(100 * q, 0)} %${m.geteilt ? ' (geschätzt)' : ''}`, m.ausser ? 'Wert passt nicht zur heutigen Stufe' : ''].filter(Boolean).join(' · ');
    return `<button class="wunsch geprueft${x && stark(x) ? ' stark' : ''}" data-tu="gmod" data-n="${n}"><span class="wtext"><b class="t">${x ? G.stufe(x.s) : ''}</b><span class="zt"><span>${br(modText(m))}</span>${zusatz ? `<small>${esc(zusatz)}</small>` : ''}${q === null ? '' : `<i class="balken" style="--p:${Math.max(2, 100 * q).toFixed(0)}%"></i>`}</span></span></button>`;
  }
  function karte() {
    const it = L.alsGegenstand(g), h = R.hoechst(it), imp = g.implizit.concat(g.extra);
    const seite = (a, t) => { const l = g.mods.map((m, n) => [m, n]).filter(([m]) => m.a === a), v = g.verdeckt.filter((x) => x === a).length, frei = Math.max(0, h[a] - l.length - v); return `<section class="seite"><h2>${t}<small>${l.length + v} von ${h[a]}</small></h2>${l.map(([m, n]) => modZeile(m, n)).join('')}${v ? '<p class="mod frei">Verdeckter entweihter Mod. Enthülle ihn am Seelenbrunnen.</p>' : ''}${frei ? `<p class="mod frei">${frei === 1 ? 'Ein Platz' : frei + ' Plätze'} frei</p>` : ''}</section>`; };
    return `<article class="item r${g.r}"><header class="ikopf"><span class="ibild">${A.basisBild(g.b, 64)}</span><div><h1>${esc(g.r === 2 && g.basisName ? g.name : G.basisName(g.b))}</h1><p>${g.r === 2 && g.basisName ? esc(G.basisName(g.b)) + ' · ' : ''}${['Weiß', 'Blau (magisch)', 'Gelb (selten)'][g.r]}${g.ilvl ? ` · Itemlevel ${g.ilvl}` : ''}${g.guete ? ` · Qualität ${g.guete} %` : ''}${g.verderbt ? ' · <b class="rot">verderbt</b>' : ''}${g.gespiegelt ? ' · <b class="rot">gespiegelt</b>' : ''}${g.geheiligt ? ' · geheiligt' : ''}</p></div></header>
      ${imp.length ? `<div class="iimp">${imp.map((z) => `<p>${br(z)}</p>`).join('')}</div>` : ''}${g.r ? seite('p', 'Präfixe') + seite('s', 'Suffixe') : ''}</article>`;
  }

  /** Was heißt das? Kurze Sätze, wichtigster zuerst. */
  function fazit() {
    const l = [], it = L.alsGegenstand(g), frei = R.frei(it), zu = g.verderbt || g.gespiegelt || g.fest || g.geheiligt, x = g.mods.map((m) => familie(m.i)).filter(Boolean), gut = x.filter(stark), platz = frei.p + frei.s;
    if (g.unident) return ['Noch nicht identifiziert. Erst danach stehen seine Mods fest.'];
    if (!g.r) return ['Weiß und ohne Mods, also eine saubere Grundlage zum Craften.'];
    if (x.length) l.push(gut.length === x.length ? (x.length === 1 ? '<b>Der Mod ist stark.</b>' : `<b>Alle ${x.length} Mods sind stark.</b>`) : gut.length ? `<b>${gut.length} von ${x.length} Mods ${gut.length === 1 ? 'ist' : 'sind'} stark:</b> ${gut.map((y) => esc(G.kurzname(y.f))).join(', ')}.` : '<b>Kein Mod ist in einer der besten Stufen.</b>');
    if (zu) l.push(g.geheiligt ? 'Er ist geheiligt und lässt sich nicht mehr verändern.' : g.verderbt ? 'Er ist verderbt und lässt sich nicht mehr verändern. Runen in freien Fassungen gehen noch.' : 'Er lässt sich nicht mehr verändern.');
    else {
      if (g.verdeckt.length) l.push('Ein entweihter Mod ist noch verdeckt. Enthülle ihn am Seelenbrunnen und kopiere den Gegenstand dann noch einmal.');
      if (platz) l.push(`Platz ist noch für ${[frei.p ? `${frei.p === 1 ? 'ein Präfix' : frei.p + ' Präfixe'}` : '', frei.s ? `${frei.s === 1 ? 'ein Suffix' : frei.s + ' Suffixe'}` : ''].filter(Boolean).join(' und ')}.`); else l.push('Alle Plätze sind belegt. Für einen neuen Mod muss erst ein anderer weg.');
      const q = g.mods.filter((m) => !m.ausser).map((m) => [m, wurf(m), familie(m.i)]).filter(([, w, y]) => w !== null && w < 0.3 && y && stark(y));
      if (q.length) l.push(`${q.length === 1 ? `Bei ${esc(G.kurzname(q[0][2].f))} liegt der Wert` : 'Bei einigen starken Mods liegen die Werte'} weit unten. ${G.chip('Divine Orb')} würfelt alle Zahlen neu.`);
    }
    return l;
  }
  function meldungen() {
    const l = [];
    if (!g.sicher && g.mods.length) l.push('Zu diesen Werten passen mehrere Kombinationen von Mods, gezeigt ist die wahrscheinlichste. Mit Strg + Alt + C kopiert ist es eindeutig.');
    if (g.gestreckt) l.push('Manche Werte liegen über ihrer Stufe. Das kommt von Qualität, Verderben oder Heiligen.');
    if (g.rest.length) l.push(`Kennt die App nicht, vielleicht gibt es das im Spiel nicht mehr: ${g.rest.map((z) => `„${esc(z)}“`).join(', ')}`);
    return l.map((t) => `<p class="hinweis">${t}</p>`).join('');
  }

  function ergebnis() {
    if (!S.text.trim()) return '';
    g = L.lies(S.text, S.hand);
    if (g.art === 'unikat') { zeigeUnikat(); return '<div id="g-unikat"></div>'; }
    if (g.art === 'waehrung' || g.art === 'gemme') { const n = nachName(g.name); return n ? `<div class="liste">${W.POE2N.zeile('waehrung', n)}</div>` : `<p class="leerh">„${esc(g.name)}“ ist kein Gegenstand mit Mods. <button class="link" data-tu="gsuche">Nachschlagen</button></p>`; }
    if (g.art === 'ohneBasis') return `<div class="kasten"><h2>Welche Basis ist es?</h2><p>${g.name ? `„${esc(g.name)}“ steht nicht in der Liste der Basen.` : 'Im Text steht kein Name.'} Wähle sie aus, dann geht es weiter.</p><button class="haupt" data-tu="gbasis">Basis wählen</button></div>`;
    if (g.art !== 'gegenstand' || g.b < 0) return `<p class="fehler">${ic.achtung}Das sieht nicht nach einem Gegenstand aus Path of Exile 2 aus. Kopiere ihn im Spiel mit Strg + Alt + C.</p>`;
    const zu = g.verderbt || g.gespiegelt || g.fest || g.geheiligt || g.unident || g.verdeckt.length || A.NICHT_IM_SPIEL.has(g.k), K = W.POE2C, P = K.P(), passt = !zu && P && P.w.length && C.basen[P.b][4] === C.basen[g.b][4], gut = g.mods.filter((m) => { const x = familie(m.i); return x && stark(x); });
    const heutig = (l) => l.filter((m) => !m.ausser), alle = H.aehnlich(g.b, heutig(g.mods)), nur = gut.length && gut.length < g.mods.length ? H.aehnlich(g.b, heutig(gut)) : '';
    return `${karte()}${meldungen()}
      <section class="kasten"><h2>${g.r ? 'So gut ist er' : 'Was du damit machen kannst'}</h2><ul class="wliste">${fazit().map((t) => `<li>${t}</li>`).join('')}</ul>
        ${g.ilvl ? '' : `<div class="feld"><label for="g-ilvl">Im Text fehlt das Itemlevel. Weißt du es?</label><span class="mitex"><input id="g-ilvl" type="text" inputmode="numeric" placeholder="82"></span></div>`}
        <div class="knoepfe">${zu ? '' : `<button class="haupt" data-tu="gweiter">${g.r ? 'Damit weitercraften' : 'Damit craften'}</button>`}${passt ? '<button class="knopf" data-tu="gplan">Für deinen Plan benutzen</button>' : ''}${g.r && !g.unident ? `<button class="knopf" data-tu="gueben">${ic.wuerfel}Im Simulator ausprobieren</button>` : ''}</div>
        ${g.mods.length ? '<p class="klein">T1 ist die beste Stufe. „Wurf“ sagt, wie nah der Wert am Höchstwert seiner Stufe liegt. Tippe einen Mod an, um alle Stufen zu sehen.</p>' : ''}</section>
      ${alle ? `<section class="kasten"><h2>Was ist er wert?</h2><p>Die Suche auf der Handelsseite ist schon ausgefüllt. Sie verlangt etwas niedrigere Werte, als deiner hat.</p><div class="knoepfe">${H.link(alle, nur ? 'Mit allen Mods' : 'Ähnliche im Handel suchen')}${H.link(nur, 'Nur mit den starken Mods')}</div><p class="klein">Öffnet pathofexile.com. Kommen dort keine Treffer, melde dich erst an oder nimm einen Filter heraus.</p></section>` : ''}`;
  }
  /** Unikate stehen in einer eigenen Datei, die erst geladen wird. */
  async function zeigeUnikat() {
    const name = L.glatt(g.name);
    try { await A.daten('unikate'); } catch (e) { return; }
    const z = $('#g-unikat'), n = A.D.unikate.findIndex((x) => L.glatt(x[0]) === name || L.glatt(x[1]) === name);
    if (z) z.innerHTML = n < 0 ? `<p class="leerh">Das Unikat „${esc(g.name)}“ kennt die App noch nicht.</p>` : `<p class="unter">Das ist ein Unikat. Seine Mods sind fest, nur die Zahlen schwanken.</p><div class="liste">${W.POE2N.zeile('unikat', n)}</div>`;
  }
  const nachName = (t) => { const n = L.glatt(t); for (const m of [A.wNr, A.rNr]) for (const en of m.keys()) { const x = A.eintrag(en); if (L.glatt(x[0]) === n || L.glatt(x[1]) === n) return en; } return ''; };

  /* ---------------------------------------------------------------- Ansicht */
  const HILFE = `<details class="ghilfe"><summary>So kommst du an den Text${ic.runter}</summary><ol class="wliste"><li><b>Am PC:</b> Im Spiel die Maus über den Gegenstand halten und <b>Strg + Alt + C</b> drücken. Dann hier in das Feld tippen und einfügen. Strg + C geht auch, ist aber ungenauer.</li><li><b>Spielst du auf der Konsole oder nutzt die App am Handy?</b> <span id="g-fotohilfe"></span></li><li>Deutsch und Englisch gehen beide.</li></ol></details>`;
  function fotoTeil() {
    const h = $('#g-fotohilfe'), z = $('#g-foto');
    if (h) h.textContent = claude ? 'Fotografiere den Gegenstand mit seinen Mods vom Bildschirm und wähle das Foto aus.' : 'Schick dir den Text selbst, zum Beispiel als Nachricht, und füge ihn hier ein.';
    if (!z) return;
    z.innerHTML = foto ? `<div class="rechnet"><p><b>Claude liest das Foto …</b></p><progress aria-label="Das Foto wird gelesen"></progress><button class="knopf" data-tu="gfotohalt">Abbrechen</button></div>`
      : claude ? `<div class="datei"><input id="g-datei" type="file" accept="image/*"><label class="knopf" for="g-datei">${ic.bild}Foto auswählen</label></div><p class="klein">Das Foto geht an Claude und zählt zu deiner Claude-Nutzung.</p>` : '';
  }
  function zeichne() {
    el().innerHTML = `<div class="spalte"><button class="zurueck" data-tu="gzurueck">${ic.links}Craften</button><h1>Gegenstand prüfen</h1>
      <p class="unter">Füge den Text eines Gegenstands ein. Die App sagt, wie gut er ist und wie es weitergeht.</p>
      <div class="feld"><label for="g-text">Text aus dem Spiel</label><textarea id="g-text" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Gegenstandsklasse: Ringe&#10;Seltenheit: Selten&#10;…">${esc(S.text)}</textarea></div>
      <div class="knoepfe"><button class="knopf" data-tu="gbeispiel">Beispiel zeigen</button><button class="knopf" data-tu="gleer">${ic.weg}Leeren</button></div><div id="g-foto"></div>
      ${HILFE}<div id="g-erg" aria-live="polite"></div></div>`;
    $('#g-text').addEventListener('input', (e) => { S = { text: e.target.value.slice(0, 20000), hand: {} }; merke(); clearTimeout(uhr); uhr = setTimeout(pruefe, 250); });
    fotoTeil();
    pruefe();
    if (!gefragt && W.claude && W.claude.use) { gefragt = true; W.claude.use('sample').then((s) => (s ? s.limits().then((x) => { if (x && x.images) { claude = s; fotoTeil(); } }) : null)).catch(() => {}); }
  }
  let uhr = 0;
  function pruefe(rollen) {
    const z = $('#g-erg');
    if (!z) return;
    z.innerHTML = ergebnis();
    const d = $('.ghilfe', el()); if (d) d.open = !S.text.trim();
    const i = $('#g-ilvl', z); if (i) i.addEventListener('change', () => { const n = parseInt(i.value, 10); if (n > 0 && n <= 100) { S.hand.ilvl = n; merke(); pruefe(); } });
    if (rollen && S.text.trim()) A.rolle(z);
  }
  const setzeText = (t) => { S = { text: t.slice(0, 20000), hand: {} }; merke(); if (A.jetzt() !== 'pruefen') { A.vergissLage('pruefen'); A.gehe('pruefen'); return; } $('#g-text').value = t; pruefe(true); };
  A.ansicht('pruefen', 'craften', zeichne);

  /* ---------------------------------------------------------------- Beispiel: ein echter Ring aus den Spieldaten */
  function beispiel() {
    const de = A.einst.sprache !== 'en', b = A.bNr.get('Amethyst Ring'), pool = C.basen[b][4], rnd = R.zufall(4711), l = [];
    for (const [art, muster, t] of [['p', /^\+# to maximum Life$/, 2], ['p', /^\+# to maximum Mana$/, 7], ['s', /^\+#% to Fire Resistance$/, 2], ['s', /^\+#% to Cold Resistance$/, 4], ['s', /^\+# to Dexterity$/, 6]]) { const f = R.familien(pool).find((x) => x.art === art && muster.test(x.en)); if (f) l.push([art, f.stufen[Math.min(t, f.stufen.length) - 1]]); }
    return [de ? 'Gegenstandsklasse: Ringe' : 'Item Class: Rings', de ? 'Seltenheit: Selten' : 'Rarity: Rare', de ? 'Greifenschlinge' : 'Gale Loop', C.basen[b][de ? 1 : 0], '--------', de ? 'Gegenstandsstufe: 82' : 'Item Level: 82', '--------', ...String(C.basen[b][8][de ? 'id' : 'ie']).split('\n').map((z) => z.replace(R.SPANNE, (_, x) => x) + ' (implicit)'), '--------',
      ...l.flatMap(([a, s]) => [`{ ${de ? (a === 'p' ? 'Präfix-Modifikator' : 'Suffix-Modifikator') : a === 'p' ? 'Prefix Modifier' : 'Suffix Modifier'} "${C.mods[s.i][de ? R.NDE : R.NEN]}" (${de ? 'Level' : 'Tier'}: ${s.t}) }`, R.textMitWert({ i: s.i }, de ? 'de' : 'en', rnd)])].join('\n');
  }

  /* ---------------------------------------------------------------- Foto: Claude schreibt den Text ab, der Leser prüft ihn dann wie jeden anderen */
  const AUFTRAG = `The picture shows one item from the game Path of Exile 2, usually a photo of a screen. Write down its text exactly in the format the game uses when an item is copied. Keep the language of the picture (German or English). Answer with that text only, no comments, no code fence.

Format (German example):
Gegenstandsklasse: Ringe
Seltenheit: Selten
<item name>
<base name>
--------
Qualität: +20% (augmented)
--------
Gegenstandsstufe: 82
--------
+10% zu Chaoswiderstand (implicit)
--------
+95 zu maximalem Leben
+32% zu Feuerwiderstand (fractured)
--------
Verderbt

Rules:
- English items use: Item Class, Rarity (Normal, Magic, Rare, Unique), Quality, Item Level, Corrupted.
- Rarity follows the colour of the name: white = Normal, blue = Magic, yellow = Rare, orange = Unique. A magic item has one line for name and base together.
- One modifier per line. If the picture wraps a long modifier, join it into one line. Copy every number exactly as shown.
- Mark lines with (implicit), (enchant), (rune), (desecrated), (fractured) or (crafted) when the picture shows that they are of that kind. Lines from socketed runes get (rune).
- If the picture shows prefix, suffix, modifier name or tier, put it before the line like this: { Präfix-Modifikator "Name" (Level: 3) } or { Prefix Modifier "Name" (Tier: 3) }.
- Leave out lines that are not in the picture, such as the item level. Never invent values.
- If there is no Path of Exile 2 item in the picture, answer only: KEIN GEGENSTAND`;
  /** Fotos vom Handy sind riesig: verkleinern spart Zeit und Nutzung. */
  async function kleiner(datei) {
    const u = URL.createObjectURL(datei);
    try {
      const b = await new Promise((ok, nein) => { const x = new Image(); x.onload = () => ok(x); x.onerror = () => nein(new Error('Das Bild lässt sich nicht öffnen.')); x.src = u; });
      const f = Math.min(1, 1800 / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(b.naturalWidth * f)); c.height = Math.max(1, Math.round(b.naturalHeight * f));
      c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      return await new Promise((ok, nein) => c.toBlob((x) => (x ? ok(x) : nein(new Error('Das Bild lässt sich nicht umwandeln.'))), 'image/jpeg', 0.88));
    } finally { URL.revokeObjectURL(u); }
  }
  const FEHLER = { not_granted: 'Ohne deine Erlaubnis kann Claude das Foto nicht lesen.', rate_limited: 'Deine Claude-Nutzung ist gerade ausgeschöpft. Versuch es später noch einmal.' };
  async function liesFoto(datei) {
    if (!datei || !claude || foto) return;
    const halt = new AbortController(), meins = { halt };
    foto = meins; fotoTeil();
    try {
      const bild = await kleiner(datei), r = await claude(AUFTRAG, { images: [bild], signal: halt.signal, modelTier: 'default' });
      if (foto !== meins) return;
      const t = String((r && r.text) || '').replace(/^```\w*\n?|```\s*$/g, '').trim();
      if (!t || /KEIN GEGENSTAND/.test(t)) A.meldung('Auf dem Foto ist kein Gegenstand zu erkennen.'); else setzeText(t);
    } catch (e) {
      if (foto === meins && !halt.signal.aborted) A.meldung(FEHLER[e && e.code] || (e && e.code ? 'Claude konnte das Foto nicht lesen. Versuch es noch einmal.' : (e && e.message) || 'Das hat nicht geklappt.'));
    } finally { if (foto === meins) { foto = null; fotoTeil(); } }
  }
  el().addEventListener('change', (e) => { if (e.target.id === 'g-datei') { const d = e.target.files[0]; e.target.value = ''; liesFoto(d); } });

  /* Am PC reicht Strg + V irgendwo in der App */
  document.addEventListener('paste', (e) => {
    if (!e.clipboardData || (e.target.closest && e.target.closest('input, textarea'))) return;
    const t = e.clipboardData.getData('text/plain');
    if (/^\s*(Item Class|Gegenstandsklasse|Rarity|Seltenheit):/m.test(t)) { e.preventDefault(); setzeText(t); return; }
    const b = [...e.clipboardData.files].find((x) => /^image\//.test(x.type));
    if (b && claude && A.jetzt() === 'pruefen') { e.preventDefault(); liesFoto(b); }
  });

  /* ---------------------------------------------------------------- Weitermachen */
  const wuensche = (l) => l.map((m) => { const x = familie(m.i); return x ? { f: x.f, i: m.i } : null; }).filter(Boolean);
  const ilvlFuer = (l) => Math.max(g.ilvl || 82, ...l.map((m) => C.mods[m.i][R.LVL]));
  const start = () => ({ name: g.r === 2 && g.basisName ? g.name : '', it: L.alsGegenstand(g) });
  function weiter() {
    const K = W.POE2C;
    if (!g.mods.length) { K.starte(g.b, [], g.ilvl || 82, g.r ? start() : null); return; }
    const vor = g.mods.map((m) => { const x = familie(m.i); return !!(x && stark(x)); });
    A.sheet({ titel: 'Welche Mods willst du behalten?', bei(e, f) {
      e.innerHTML = `<p class="unter">Danach wählst du, was noch dazukommen soll. Alle anderen dürfen ersetzt werden.</p><div class="liste">${g.mods.map((m, n) => { const x = familie(m.i); return `<label class="haken zeile"><input type="checkbox" value="${n}"${vor[n] ? ' checked' : ''}><span class="zt"><b>${br(modText(m))}</b><small>${m.a === 'p' ? 'Präfix' : 'Suffix'}${x ? ' · ' + G.stufe(x.s) : ''}</small></span></label>`; }).join('')}</div><button class="haupt" data-tu="ok">Weiter</button>`;
      A.tippt(e, { ok() { const l = [...e.querySelectorAll('input:checked')].map((x) => g.mods[+x.value]); f.zu(); K.starte(g.b, wuensche(l), ilvlFuer(l), start()); } });
    } });
  }

  A.tippt(el(), {
    gpruefen() { A.vergissLage('pruefen'); A.gehe('pruefen'); },
    gzurueck() { A.gehe('craften'); },
    gbeispiel() { setzeText(beispiel()); },
    gleer() { setzeText(''); $('#g-text').focus(); },
    gfotohalt() { if (foto) { foto.halt.abort(); foto = null; fotoTeil(); } },
    gbasis() {
      A.sheet({ titel: 'Welche Art?', bei(e, f) {
        e.innerHTML = G.artKacheln(true);
        const nimm = (b) => { S.hand.b = b; merke(); pruefe(true); };
        A.tippt(e, { art(z) { const k = z.dataset.k, l = G.basenVon(k); f.zu(); if (l.length === 1) nimm(l[0]); else G.basisWahl(k, nimm); } });
      } });
    },
    gmod(z) { const m = g.mods[+z.dataset.n], x = familie(m.i); if (x) A.sheet({ titel: esc(G.kurzname(x.f)), bei(e) { G.modListe(e, { pool: C.basen[g.b][4], ilvl: g.ilvl || 82, art: m.a, offen: x.f.schl, gewaehlt: m.i }); } }); },
    gsuche() { W.POE2N.suche(g.name); },
    gweiter() { weiter(); },
    gplan() { W.POE2C.nimmStart(g.b, ilvlFuer(g.mods), start()); },
    gueben() { W.POE2U.starte(g.b, g.ilvl || 82, '', L.alsGegenstand(g)); },
    unikat(z) { W.POE2N.zeigeUnikat(+z.dataset.n); },
  });
  W.POE2E = { setzeText };
})(typeof globalThis !== 'undefined' ? globalThis : self);
