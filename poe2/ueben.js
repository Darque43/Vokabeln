/* PoE2 Schmiede – Üben: Simulator mit den echten Regeln. Nichts hier kostet etwas im Spiel.
   Am Handy liegt die Währungsleiste fest unten, der Gegenstand darüber; am Rechner stehen beide nebeneinander. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, K = W.POE2C, T = W.POE2T, D = W.POE2D, { C, R, $, $$, esc, br, ic, nm, pz, geld } = A;
  const el = () => $('#v-ueben');
  const rnd = R.zufall((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);

  let U = null; // { b: Name, it: Gegenstand der Regel-Engine, kosten, basen, neu: [Plätze], meld }
  const hole = () => { U = A.speicher.lies('ueben', null); if (U) { U.it = A.bNr.has(U.b) ? G.laden(U.it, A.bNr.get(U.b)) : null; if (!U.it) U = null; } };
  hole();
  A.beiFremd(['ueben'], () => { hole(); zurueck.length = 0; brunnen = spur = rat = null; ratNr++; });
  const omen = new Set(), zurueck = [];
  let kat = 'grund', erklaeren = false; // erklaeren: Antippen schlägt nach, statt zu benutzen
  let spur = null; // { n, art, wahl:Set } – es wird gerade ausgesucht, welche Mods ersetzt werden
  let brunnen = null; // { l: [3 Mods], echo } – Auswahl am Seelenbrunnen
  let rat = null, laeuft = false;
  const merke = () => A.speicher.schreib('ueben', U && Object.assign({}, U, { it: G.sichern(U.it) }));

  /* ---------------------------------------------------------------- Welche Währungen passen auf diese Art? */
  const KATS = { plan: 'Dein Plan', grund: 'Sphären', essenz: 'Essenzen', legierung: 'Legierungen', gebein: 'Knochen', fluss: 'Flussmittel', spur: 'Schmiedespuren', emotion: 'Emotionen', omen: 'Omen' };
  const KATVON = { gebein: 'gebein', fluss: 'fluss', spur: 'spur', viole: 'spur' }, NICHT_MAGISCH = ['regal', 'alch', 'exalt', 'chaos', 'bruch', 'fluss'];
  let palSpeicher = { schl: '', p: null };
  function palette(it) {
    const schl = it.b + '|' + it.ilvl;
    if (palSpeicher.schl === schl) return palSpeicher.p;
    const aus = {}, k = it.k, nurM = R.NUR_MAGISCH.has(k), dazu = (g, n) => { (aus[g] = aus[g] || []).push(n); };
    for (const n of Object.keys(R.WIRKUNG)) {
      const w = R.WIRKUNG[n];
      if (w.art === 'garantie' || (w.fuer && !w.fuer(k)) || (w.max && it.ilvl > w.max) || (w.min && it.ilvl < w.min)) continue;
      if ((nurM && NICHT_MAGISCH.includes(w.art)) || (w.art === 'fluss' && !R.widerstandStufen(it.pool, w.auf).length)) continue;
      dazu(KATVON[w.art] || 'grund', n);
    }
    if (!nurM) for (const n of C.gwt) if (R.garantierte(it.pool, n).length) dazu(R.istLegierung(n) ? 'legierung' : R.istEmotion(n) ? 'emotion' : 'essenz', n);
    const arten = new Set(Object.values(aus).flat().map(artVon));
    for (const o of Object.keys(R.OMEN)) if (arten.has(R.OMEN[o].bei)) dazu('omen', o);
    palSpeicher = { schl, p: aus };
    return aus;
  }
  const artVon = (n) => R.wirkung(n).art;
  const passendeOmen = (n) => { const w = R.wirkung(n); return w.art === 'garantie' && w.auf ? [] : [...omen].filter((o) => R.OMEN[o].bei === w.art); };

  /* ---------------------------------------------------------------- Gegenstand */
  let stufenVerz = null;
  function stufeVonMod(it, i) {
    if (!stufenVerz || stufenVerz.pool !== it.pool) { stufenVerz = { pool: it.pool, m: new Map() }; for (const f of R.familien(it.pool)) for (const s of f.stufen) stufenVerz.m.set(s.i, s); }
    return stufenVerz.m.get(i);
  }
  function modZeile(m, n) {
    const it = U.it, neu = U.neu && U.neu.includes(n) ? ' neu' : '';
    if (m.i < 0) return `<p class="mod verdeckt${neu}"><span>${m.offen ? 'Verdeckter entweihter Mod' : 'Markierung'}</span></p>`;
    const s = stufeVonMod(it, m.i), gut = rat && rat.treffer && rat.treffer[n];
    const inh = `<span>${br(R.textMitWert(m, A.einst.sprache, rnd))}</span><small>${[m.c ? 'hergestellt' : '', m.d ? 'entweiht' : '', m.f ? 'brüchig' : '', s ? G.stufe(s) : '', `Modlevel ${C.mods[m.i][R.LVL]}`].filter(Boolean).join(' · ')}</small>`;
    const kl = `mod${m.f ? ' bruechig' : m.d ? ' entweiht' : ''}${neu}${gut === 1 ? ' gut' : gut === 2 ? ' knapp' : ''}`;
    return spur && !m.f && (spur.art !== 'viole' || m.a === 's') ? `<label class="${kl} wahl"><input type="${spur.art === 'viole' ? 'radio' : 'checkbox'}" name="spur" value="${n}"${spur.wahl.has(n) ? ' checked' : ''}>${inh}</label>` : `<p class="${kl}">${gut === 1 ? ic.ja : ''}${inh}</p>`;
  }
  function karte() {
    const it = U.it, h = R.hoechst(it), i = G.implizit(it.b);
    const seite = (a, t) => { const l = it.mods.map((m, n) => [m, n]).filter(([m]) => m.a === a); return `<div class="seite"><h2>${t}<small>${l.length} von ${h[a]}</small></h2>${l.map(([m, n]) => modZeile(m, n)).join('')}</div>`; };
    return `<article class="item r${it.r}"><header class="ikopf"><span class="ibild">${A.basisBild(it.b, 64)}</span><div><h1>${esc(G.basisName(it.b))}</h1><p>${['Weiß', 'Blau (magisch)', 'Gelb (selten)'][it.r]} · Itemlevel ${it.ilvl}${it.verderbt ? ' · <b class="rot">verderbt</b>' : ''}${it.heilig ? ' · geheiligt' : ''}</p></div></header>${i ? `<p class="iimp">${br(i)}</p>` : ''}${it.enchant.map((x) => `<p class="iimp">${br(A.modText(x))}</p>`).join('')}
      ${it.r ? `<div class="zweiseiten">${seite('p', 'Präfixe')}${seite('s', 'Suffixe')}</div>` : '<p class="klein">Noch keine Mods. Fang mit einer Umwandlungssphäre an.</p>'}</article>`;
  }

  /* ---------------------------------------------------------------- Währungsleiste */
  const planPasst = () => { const p = K.P(); return !!(p && p.w.length && p.plan && p.plan.moeglich && p.schl === K.schluessel(p) && p.b === U.it.b && p.ilvl === U.it.ilvl && K.themen(p) === (U.it.themen || '')); };
  const orb = (n, aus) => `<button class="orb${aus ? ' aus' : ''}" data-tu="nimm" data-n="${esc(n)}">${A.wBild(n, 44)}<span>${esc(nm(n))}</span></button>`;
  function leiste(pal) {
    if (brunnen) return `<h2>Seelenbrunnen: Nimm einen</h2><div class="antworten">${brunnen.l.map((i, n) => { const s = stufeVonMod(U.it, i); return `<button class="antwort" data-tu="brunnen" data-n="${n}"><span>${br(A.modText(i))}</span><small class="pzt">${s ? G.stufe(s) + ' · ' : ''}Modlevel ${C.mods[i][R.LVL]}${R.lordVon(i) ? ' · von ' + R.lordVon(i) : ''}</small></button>`; }).join('')}</div>${brunnen.echo ? `<button class="knopf" data-tu="echo">${ic.neu}Einmal neu würfeln</button>` : ''}`;
    if (spur) return `<h2>${spur.art === 'viole' ? 'Welches Suffix soll weg?' : 'Welche Mods sollen weg?'}</h2><p class="klein">Tippe sie oben auf dem Gegenstand an. ${spur.art === 'viole' ? 'An die Stelle kommt ein Blutmal.' : 'Dafür kommen neue, brüchige Mods auf derselben Seite.'}</p><div class="knoepfe"><button class="haupt" data-tu="umschmieden"${spur.wahl.size ? '' : ' disabled'}>Umschmieden</button><button class="knopf" data-tu="spurweg">Abbrechen</button></div>`;
    const arten = Object.keys(KATS).filter((k) => (k === 'plan' ? planPasst() : pal[k]));
    if (!arten.includes(kat)) kat = arten[0];
    const chips = `<div class="chips"><button class="frag" data-tu="modus" aria-pressed="${erklaeren}" aria-label="Antippen erklärt, statt zu benutzen">${ic.info}</button>${arten.map((k) => `<button data-tu="kat" data-k="${k}" aria-pressed="${k === kat}">${KATS[k]}${k === 'omen' && omen.size ? ` (${omen.size} aktiv)` : ''}</button>`).join('')}</div>`;
    let inh;
    if (kat === 'plan') inh = '<div id="rat"><div class="rechnet"><progress aria-label="Ich rechne"></progress></div></div>';
    else if (kat === 'omen') inh = `<div class="orbs" data-kat="omen">${pal.omen.map((o) => `<button class="orb breit" data-tu="omen" data-n="${esc(o)}" aria-pressed="${omen.has(o)}">${A.wBild(o, 40)}<span>${esc(nm(o))}</span></button>`).join('')}</div>`;
    else {
      // Was gerade geht, steht vorn. Alles andere ist blass; Antippen sagt, warum es nicht geht.
      const ja = [], nein = [];
      for (const n of pal[kat]) if (R.geht(U.it, n, passendeOmen(n))) nein.push(orb(n, true)); else ja.push(orb(n, false));
      inh = `<div class="orbs" data-kat="${kat}">${pal[kat].length > 8 && kat !== 'grund' ? `<button class="orb" data-tu="liste"><span class="lupe">${ic.lupe}</span><span>Liste mit Wirkung</span></button>` : ''}${ja.join('')}${nein.join('')}</div>`;
    }
    return `${U.meld ? `<p class="meld">${U.meld}</p>` : ''}${erklaeren ? '<p class="klein">Tippe etwas an, um es nachzuschlagen.</p>' : ''}${chips}${inh}`;
  }

  function zeichne() {
    const e = el(), alt = $('.orbs', e), x = alt && alt.dataset.kat === kat ? alt.scrollLeft : 0, it = U.it;
    e.innerHTML = `<div class="spalte ueben"><button class="zurueck" data-tu="andere">${ic.links}Anderer Gegenstand</button><div class="zaehler"><span><b>${geld(U.kosten)}</b> verbraucht</span><span><b>${U.basen}</b>. Basis</span><button class="knopf" data-tu="undo"${zurueck.length ? '' : ' disabled'}>${ic.zurueck}Rückgängig</button></div>
      <div class="werk"><div class="editor">${karte()}<div class="knoepfe"><button class="knopf" data-tu="neu">${ic.neu}Neue Basis</button><button class="knopf" data-tu="chancen"${it.verderbt || it.heilig ? ' disabled' : ''}>Was kann kommen?</button></div></div>
      <section class="leiste-unten" aria-label="Währungen">${leiste(palette(it))}</section></div></div>`;
    if ($('.orbs', e)) $('.orbs', e).scrollLeft = x;
    if (kat === 'plan' && !brunnen && !spur) zeigeRat();
  }

  /** Alle Währungen der Gruppe mit dem, was sie hier bewirken. */
  function listeFenster() {
    const l = palette(U.it)[kat];
    A.sheet({ titel: KATS[kat], bei(e, f) {
      let suche = '';
      const wirkt = (n) => { const g = R.garantierte(U.it.pool, n); return g.length ? [...new Set(g.map((i) => br(A.modText(i))))].join('<br>') : esc(T.tipp(n) || ''); };
      const zeig = () => { const w = A.worte(suche), t = l.filter((n) => { const x = A.norm(nm(n) + ' ' + n + ' ' + wirkt(n)); return w.every((y) => x.includes(y)); }); $('.liste', e).innerHTML = t.map((n) => { const g = R.geht(U.it, n, passendeOmen(n)); return `<button class="zeile" data-tu="nimm" data-n="${esc(n)}">${A.wBild(n, 44)}<span class="zt"><b>${esc(nm(n))}</b><small class="imp">${wirkt(n)}</small>${g ? `<small>${esc(g)}</small>` : ''}</span></button>`; }).join('') || '<p class="leerh">Nichts gefunden.</p>'; };
      e.innerHTML = `<label class="suchfeld">${ic.lupe}<input type="search" placeholder="Name oder Wirkung" autocomplete="off"></label><div class="liste"></div>`;
      $('input', e).addEventListener('input', (x) => { suche = x.target.value; zeig(); });
      A.tippt(e, { nimm(z) { if (nimm(z.dataset.n)) f.zu(); } });
      zeig();
    } });
  }

  /* ---------------------------------------------------------------- Rat aus dem Plan */
  let ratNr = 0;
  async function zeigeRat() {
    const meins = ++ratNr, z = $('#rat');
    if (!z) return;
    try {
      await K.sichere();
      const r = await A.rechne('ratEcht', { it: U.it });
      if (meins !== ratNr || !z.isConnected) return;
      rat = r;
      const alt = $('.item', el());
      if (alt) alt.outerHTML = karte(); // Treffer farbig zeigen
      z.innerHTML = r.fertig ? '<p><b>Alle Wunsch-Mods sind drauf.</b></p><div class="knoepfe"><button class="knopf" data-tu="spiel" data-z="-1">Noch einmal von vorn spielen</button></div>'
        : `${G.aktionHtml(r.akt, K.planFuerText(), true)}${r.akt ? K.folge(Object.assign({ a: r.akt }, r.chance), r.treffer.includes(1)) : ''}<div class="knoepfe zwei"><button class="haupt" data-tu="spiel" data-z="1">Machen</button><button class="knopf" data-tu="spiel" data-z="20000">Bis zum Ziel</button></div>`;
    } catch (e) { if (z.isConnected) z.innerHTML = '<p class="klein">Der Rechner antwortet gerade nicht.</p>'; }
  }
  async function spiele(n) {
    if (laeuft) return;
    laeuft = true;
    try {
      await K.sichere();
      zurueck.push(schnapp());
      if (n < 0) { frisch(); n = 20000; }
      const u = U, r = await A.rechne('spiele', { it: U.it, saat: Math.floor(rnd() * 1e9), schritte: n });
      if (u !== U) return; // inzwischen kam ein anderer Stand
      U.it = r.it; U.kosten += r.kosten; U.basen += r.basen; rat = null;
      const l = r.zuege[r.zuege.length - 1], basis = l && l.neu === true;
      U.neu = l && !basis ? l.neu.map((m) => U.it.mods.findIndex((x) => x.i === m.i)) : [];
      U.meld = n === 1 && l ? (basis ? 'Weggelegt und eine neue Basis genommen.' : berichte(l.w, l.weg, l.neu)) : r.fertig ? `<b>Geschafft:</b> insgesamt ${geld(U.kosten)} und ${U.basen} ${U.basen === 1 ? 'Basis' : 'Basen'}. Im Schnitt sind es ${geld(K.P().plan.probe.mittel)}.` : '';
      merke(); zeichne();
    } catch (e) { A.meldung('Das hat nicht geklappt.'); } finally { laeuft = false; }
  }

  /* ---------------------------------------------------------------- Benutzen */
  const schnapp = () => JSON.stringify({ it: U.it, kosten: U.kosten, basen: U.basen });
  const name = (m) => (m.i >= 0 ? `„${esc(A.modText(m.i).replace(/\n/g, ' / '))}“` : 'ein verdeckter Mod');
  const berichte = (w, weg, neu, text) => `<b>${esc(nm(w))}:</b> ${[weg.length ? `weg ${weg.map(name).join(', ')}` : '', neu.length ? `neu ${neu.map(name).join(', ')}` : '', text ? esc(text) : ''].filter(Boolean).join('; ') || 'benutzt'}`;
  /** Zug auf eine Währung: erklären, begründen, warum es nicht geht, oder benutzen. true = benutzt */
  function nimm(n) {
    if (erklaeren) { W.POE2N.zeigeWaehrung(n); return false; }
    const g = R.geht(U.it, n, passendeOmen(n));
    if (g) { A.meldung(g); return false; }
    const a = artVon(n);
    if (a === 'spur' || a === 'viole') { spur = { n, art: a, wahl: new Set() }; zeichne(); return true; }
    benutze(n);
    return true;
  }
  function benutze(n, wahl) {
    const it = U.it, o = passendeOmen(n), vor = schnapp(), e = R.mache(it, n, o, rnd, wahl);
    if (e.fehler) { A.meldung(e.fehler); zeichne(); return; }
    zurueck.push(vor); if (zurueck.length > 80) zurueck.shift();
    U.kosten += A.preise.ex(n) + o.reduce((s, x) => s + A.preise.ex(x), 0);
    for (const x of o) omen.delete(x);
    U.neu = e.neu.map((m) => it.mods.indexOf(m)); if (e.fest) U.neu.push(it.mods.indexOf(e.fest));
    U.meld = e.fest ? `<b>${esc(nm(n))}:</b> ${name(e.fest)} ist jetzt brüchig.` : berichte(n, e.weg, e.neu, e.text);
    rat = null;
    pruefeBrunnen(); merke(); zeichne();
  }
  function frisch() {
    U.it = R.neu(U.it.b, U.it.ilvl, U.it.themen); U.basen++; U.neu = []; U.meld = ''; rat = null; brunnen = spur = null;
    const p = K.P(); U.kosten += p && p.b === U.it.b ? p.basisPreis : D.preise.basis;
  }
  /** it = vorhandener Gegenstand, sonst eine weiße Basis */
  function starte(b, ilvl, themen, it) {
    const p = K.P();
    U = { b: C.basen[b][0], it: it ? Object.assign(R.kopie(it), { themen: themen || '' }) : R.neu(b, ilvl || 82, themen || ''), kosten: it ? 0 : p && p.b === b ? p.basisPreis : D.preise.basis, basen: 1, neu: [], meld: '' };
    omen.clear(); zurueck.length = 0; brunnen = spur = rat = null; erklaeren = false; kat = planPasst() ? 'plan' : 'grund';
    merke(); A.vergissLage('ueben'); A.gehe('ueben');
  }
  /** Liegt ein verdeckter Mod auf dem Gegenstand? Dann stehen drei Vorschläge zur Wahl. */
  function pruefeBrunnen() { const m = U.it.mods.find((x) => x.offen); brunnen = m ? { l: R.optionen(U.it, m, rnd), echo: m.offen.echo } : null; }

  /** Alles, was als nächster Mod kommen kann, nach Chance. */
  function chancen() {
    const it = R.kopie(U.it), h = R.hoechst(it, 1), magisch = it.r === 0 || (it.r === 1 && it.mods.length < h.p + h.s);
    if (it.r === 0) it.r = 1; else if (it.r === 1 && !magisch) it.r = 2;
    const mins = magisch ? [0, 44, 70] : [0, 35, 50];
    A.sheet({ titel: 'Was kann kommen?', bei(e) {
      let x = 0, art = '';
      const zeig = () => {
        const l = R.chancenNormal(it, mins[x]), nach = new Map();
        for (const y of l) { const m = C.mods[y.i]; if (art && m[R.ART] !== art) continue; const k = m[R.FAM] + m[R.ART]; if (!nach.has(k)) nach.set(k, { p: 0, art: m[R.ART], l: [] }); const f = nach.get(k); f.p += y.p; f.l.push(y); }
        const f = [...nach.values()].sort((a, b) => b.p - a.p);
        e.innerHTML = `<div class="seg" role="group" aria-label="Sphäre">${['Einfache', 'Größere', 'Perfekte'].map((t, n) => `<button data-tu="min" data-n="${n}" aria-pressed="${n === x}">${t}</button>`).join('')}</div><div class="chips">${[['', 'Alle'], ['p', 'Präfixe'], ['s', 'Suffixe']].map(([v, t]) => `<button data-tu="art" data-v="${v}" aria-pressed="${v === art}">${t}</button>`).join('')}</div>
          ${f.length ? `<div class="liste">${f.map((y) => { const b = y.l.sort((c, d) => C.mods[d.i][R.LVL] - C.mods[c.i][R.LVL]); return `<div class="posten chance"><span class="zt"><span>${br(A.modText(b[0].i))}</span><small>${y.art === 'p' ? 'Präfix' : 'Suffix'}${b.length > 1 ? `, beste von ${b.length} Stufen: ${pz(b[0].p)}` : ''}</small><i class="balken" style="--p:${(100 * y.p / f[0].p).toFixed(1)}%"></i></span><span class="betrag">${pz(y.p)}</span></div>`; }).join('')}</div>` : '<p class="leerh">Alle Plätze sind belegt. Erst wenn ein Mod verschwindet, kann ein neuer kommen.</p>'}<p class="klein">Schätzwerte der Community. Das Spiel verrät die echten Chancen nicht.</p>`;
      };
      A.tippt(e, { min(z) { x = +z.dataset.n; zeig(); }, art(z) { art = z.dataset.v; zeig(); } });
      zeig();
    } });
  }

  function auswahl() {
    el().innerHTML = `<div class="spalte"><h1>Üben ohne Risiko</h1><p class="unter">Benutze hier jede Währung, so oft du willst. Der Simulator hält sich an die Regeln des Spiels.</p>${G.artKacheln()}</div>`;
  }
  A.ansicht('ueben', 'ueben', () => { if (U) { if (!brunnen) pruefeBrunnen(); zeichne(); } else auswahl(); });
  A.tippt(el(), {
    art(z) { const k = z.dataset.k, l = G.basenVon(k), los = (b) => starte(b, 82, ''); if (l.length === 1) los(l[0]); else G.basisWahl(k, los); },
    andere() { U = null; merke(); brunnen = spur = rat = null; auswahl(); W.scrollTo(0, 0); },
    neu() { zurueck.push(schnapp()); frisch(); merke(); zeichne(); },
    undo() { const v = zurueck.pop(); if (!v) return; Object.assign(U, JSON.parse(v)); U.neu = []; U.meld = ''; rat = null; spur = null; pruefeBrunnen(); merke(); zeichne(); },
    kat(z) { kat = z.dataset.k; zeichne(); },
    omen(z) { const o = z.dataset.n; if (erklaeren) { W.POE2N.zeigeWaehrung(o); return; } if (omen.has(o)) omen.delete(o); else omen.add(o); zeichne(); },
    modus() { erklaeren = !erklaeren; zeichne(); },
    nimm(z) { nimm(z.dataset.n); },
    liste() { listeFenster(); },
    umschmieden() { const s = spur, wahl = [...s.wahl].map((n) => U.it.mods[n]); spur = null; benutze(s.n, wahl); },
    spurweg() { spur = null; zeichne(); },
    brunnen(z) { const m = U.it.mods.find((x) => x.offen), i = brunnen.l[+z.dataset.n]; R.enthuelle(U.it, m, i); brunnen = null; U.neu = [U.it.mods.indexOf(m)]; U.meld = `<b>Seelenbrunnen:</b> neu ${name(m)}`; merke(); zeichne(); },
    echo() { const m = U.it.mods.find((x) => x.offen); m.offen.echo = false; pruefeBrunnen(); merke(); zeichne(); },
    chancen() { chancen(); },
    spiel(z) { spiele(+z.dataset.z); },
    waehrung(z) { W.POE2N.zeigeWaehrung(z.dataset.n); },
  });
  el().addEventListener('change', (e) => { if (e.target.name !== 'spur' || !spur) return; const n = +e.target.value; if (spur.art === 'viole') spur.wahl = new Set([n]); else if (e.target.checked) spur.wahl.add(n); else spur.wahl.delete(n); $('[data-tu=umschmieden]', el()).disabled = !spur.wahl.size; });

  W.POE2U = { starte };
})(typeof globalThis !== 'undefined' ? globalThis : self);
