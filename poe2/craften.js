/* PoE2 Forge – Craften: Gegenstandsart, Basis und Wunsch-Mods wählen, Weg berechnen, Ergebnis zeigen.
   Das schrittweise Begleiten steht in begleiter.js. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, H = W.POE2H, T = W.POE2T, F = W.POE2F, { C, R, $, $$, esc, br, ic, nm, pz, geld } = A;

  /* ---------------------------------------------------------------- Vorhaben: Basis + Wunsch-Mods
     w = [{ f: Mod-Art, i: Mod der schlechtesten erlaubten Stufe }]
     start = { name, it: Gegenstand der Regel-Engine }, wenn es von einem vorhandenen Gegenstand aus losgeht */
  const packeStart = (s) => (s ? { name: s.name, it: G.sichern(s.it) } : null);
  const entpackeStart = (o, b) => { const it = o && G.laden(o.it, b); return it ? { name: o.name, it } : null; };
  /** fuer = für dieses Teil eines Builds, { build, teil, stufe } */
  const packe = (p) => ({ b: C.basen[p.b][0], ilvl: p.ilvl, w: p.w.map((x) => ({ id: C.mods[x.i][R.ID], art: x.f.art })), basisPreis: p.basisPreis, sperre: [...p.sperre], start: packeStart(p.start), fuer: p.fuer || undefined });
  function entpacke(o) {
    if (!o || !A.bNr.has(o.b)) return null;
    const p = neuesVorhaben(A.bNr.get(o.b));
    p.ilvl = o.ilvl || 82; p.sperre = new Set(o.sperre || []);
    if (o.basisPreis !== undefined) p.basisPreis = o.basisPreis;
    for (const x of o.w || []) for (const f of R.familien(C.basen[p.b][4])) { const s = f.art === x.art && f.stufen.find((y) => C.mods[y.i][R.ID] === x.id); if (s) { p.w.push({ f, i: s.i }); break; } }
    p.start = entpackeStart(o.start, p.b); p.fuer = o.fuer || null;
    return p;
  }
  const neuesVorhaben = (b) => ({ b, ilvl: 82, w: [], basisPreis: A.D.preise.basis, sperre: new Set(), start: null, plan: null, schl: '', fuer: null });
  const pool = (p) => C.basen[p.b][4];
  const hoechst = (p, r) => R.hoechst(R.neu(p.b, p.ilvl), r || (R.NUR_MAGISCH.has(C.basen[p.b][2]) ? 1 : 2));
  const themen = (p) => { const x = p.w.find((y) => y.f.quelle === 'rune'); return x ? x.f.themen[0] : ''; };
  const zielVon = (x) => ({ fam: x.f.fam, art: x.f.art, min: C.mods[x.i][R.LVL], kurz: G.kurzname(x.f) });
  const auftrag = (p, w) => ({ b: p.b, ilvl: p.ilvl, basisPreis: p.basisPreis, klick: A.einst.klick, sperre: [...p.sperre], preise: A.preise.eigene(), themen: themen(p), ziele: (w || p.w).map(zielVon) });
  /** Kennung eines Vorhabens mit allem, was den Plan beeinflusst, ohne die angezeigten Namen. */
  const schluessel = (p) => JSON.stringify(Object.assign(auftrag(p), { ziele: p.w.map((x) => ({ fam: x.f.fam, art: x.f.art, min: C.mods[x.i][R.LVL] })) }));
  /** Bis Dezember 2026 standen in der Kennung auch die deutschen Mod-Namen. Ohne sie passt ein laufender Begleiter weiter. */
  const ohneNamen = (s) => { try { const o = JSON.parse(s); return JSON.stringify(Object.assign(o, { ziele: o.ziele.map((x) => ({ fam: x.fam, art: x.art, min: x.min })) })); } catch (e) { return s; } };

  const DATEN = C.version + ' ' + C.stand + ' en3'; // ein Plan gilt nur für die Spieldaten, die Sprache und den Rechenweg, mit denen er entstanden ist
  let P = null;
  let hier = null; // { schl, r } – letzte Antwort des Rechners für „von diesem Gegenstand aus“
  let imRechner = ''; // für welches Vorhaben der Rechner gerade den Plan bereithält
  const merke = () => A.speicher.schreib('bau', P ? packe(P) : null);
  function hole() {
    P = entpacke(A.speicher.lies('bau', null)); imRechner = '';
    const g = P && A.speicher.lies('plan', null); hier = null;
    if (g && g.schl === schluessel(P) && g.daten === DATEN) { P.plan = g.plan; P.schl = g.schl; P.preisStand = g.stand; hier = g.hier || null; }
  }
  hole();
  A.beiFremd(['bau', 'plan', 'einst', 'preise'], () => { if (laeuft) { A.rechne.halt(); lauf++; laeuft = false; } hole(); });

  const stufeVon = (x) => x.f.stufen.find((s) => s.i === x.i);
  const stufenText = (x) => { const s = stufeVon(x), besser = x.f.stufen.some((y) => y.l > s.l || (y.l === s.l && y.i !== s.i)); return s.t > 0 && x.f.stufen.filter((y) => y.q === s.q).length > 1 ? `T${s.t}${besser ? ' or better' : ''}` : besser ? 'or better' : ''; };
  const wunschName = (x) => `${G.kurzname(x.f)}${stufenText(x) ? ' (' + stufenText(x) + ')' : ''}`;

  /** Plan im Rechner bereitstellen (nach Neuladen oder Abbruch kennt er ihn nicht mehr). */
  async function sichere(melde) {
    const p = P, s = schluessel(p);
    if (imRechner === s && p.plan) return p.plan;
    const plan = await A.rechne('plane', auftrag(p), melde);
    imRechner = s;
    if (p.plan && p.schl === s && p.preisStand === A.D.preise.stand) return p.plan; // nur der Rechner hatte ihn vergessen: Die Zahlen auf der Seite bleiben, wie sie sind
    p.plan = plan; p.schl = s; p.preisStand = A.D.preise.stand;
    if (p === P) { hier = null; merkePlan(); }
    return plan;
  }
  const merkePlan = () => A.speicher.schreib('plan', { schl: P.schl, plan: P.plan, stand: P.preisStand, daten: DATEN, hier });

  $('#v-craften').addEventListener('input', (e) => { if (e.target.id === 'f-budget') budget(); });

  /* ---------------------------------------------------------------- Startseite: Wunsch in Worten */
  let wunsch = '', wunschUhr = 0;
  const wName = (x) => G.kurzname({ en: x.en[0] });
  /** So steht das Wort im Feld („Speed“ statt „speed“). */
  const wieGetippt = (w) => wunsch.split(/[\s,;.:!?()„“"]+/).find((x) => F.bereite(x).trim() === w) || w;
  const liesWunsch = () => F.lies(wunsch, A.einst.ruestung);
  /** Ab welchem Wert zählt der Mod? „Life 80+ (T3)“ sagt mehr als „T3 or better“. ohneStufe: nur „Life 80+“ */
  function abWert(x, ohneStufe) {
    const s = stufeVon(x), n = G.kurzname(x.f), m = C.mods[x.i][R.TEN].match(/^[+]?(?:\((\d+(?:\.\d+)?)[-–][\d.]+\)|(\d+(?:\.\d+)?))(%?)(?! to \(?\d)/), t = !ohneStufe && s.t > 0 && x.f.stufen.filter((y) => y.q === s.q).length > 1 ? ` (T${s.t})` : '';
    if (!m) return ohneStufe ? n : wunschName(x);
    const w = A.nf(+(m[1] || m[2]));
    return (n[0] === '+' ? `+${w} ${n.slice(1)}` : `${n.replace(/^% /, '')} ${w}${m[3]}+`) + t;
  }
  function wunschHtml(fertig) {
    const x = liesWunsch();
    if (!x) return '<p class="unter">Type or dictate what you want, or pick the item type below. Then you get the cheapest way to craft it, step by step.</p>';
    const offen = x.offen.filter((y, n) => fertig || n < x.offen.length - 1 || /[\s,.]$/.test(wunsch)).map((y) => `“${esc(wieGetippt(y))}”`), l = [];
    if (x.ungespielt) return `<p class="unter">${esc(A.klasse(x.k))} are not in the game yet in version 1.0.</p>`;
    if (!x.k && !x.verstanden) return fertig ? `<p class="unter">I do not understand that. Write it like this, for example: Boots with movement speed, life and two resistances.</p><div class="knoepfe"><button type="button" class="knopf" data-tu="wsuche">${ic.lupe}Search in Look up</button><button type="button" class="knopf nurclaude" data-tu="wfrag">${ic.frage}Ask Claude</button></div>` : '';
    if (!x.k) return `<p class="unter">${x.vorschlaege.length ? 'On which item?' : 'These mods do not fit on one item together.'}</p><div class="chips">${x.vorschlaege.map((k) => `<button type="button" data-tu="wart" data-k="${esc(k)}">${G.einzahl(k)}</button>`).join('')}</div>`;
    if (offen.length) l.push(`Not understood: ${offen.slice(0, 4).join(', ')}.`);
    for (const y of x.fehlt) l.push(`${esc(wName(y))} does not exist here${y.wo.length && y.wo.length < 9 ? `, only on: ${y.wo.map((k) => G.einzahl(k)).join(', ')}` : ''}.`);
    for (const y of x.zuviel) l.push(y.grund === 'voll' ? `No room left for: ${esc(y.en ? wName(y) : wieGetippt(y.text))}.` : `${esc(wieGetippt(y.text))} needs a higher item level.`);
    for (const y of x.knapp) l.push(y.ab ? `${esc(G.kurzname(y.f))} T${y.t} needs item level ${y.ab} or higher.` : `${esc(G.kurzname(y.f))}: more than ${A.nf(y.hoechstens)} is not possible here.`);
    return `${x.arten.length ? `<div class="chips" role="group" aria-label="Armour type">${x.arten.map((y) => `<button type="button" data-tu="war" data-a="${y}" aria-pressed="${y === x.ar}">${G.AR[y]}</button>`).join('')}</div>` : ''}
      <button type="button" class="zeile kartezeile" data-tu="wauf">${A.basisBild(x.b, 52)}<span class="zt"><b>${esc(G.basisName(x.b))}</b><small>${x.w.length ? x.w.map((y) => esc(abWert(y))).join(', ') : 'no target mods yet'}${x.ilvl === 82 ? '' : ` · Item level ${x.ilvl}`}</small></span><i class="pf">${ic.rechts}</i></button>
      ${l.map((y) => `<p class="hinweis">${y}</p>`).join('')}<button class="haupt">${x.w.length ? 'Find the cheapest way' : 'Choose mods'}</button>`;
  }
  const wunschHoehe = () => { const i = $('#wunsch textarea'); if (i) { i.style.height = 'auto'; i.style.height = i.scrollHeight + 'px'; } }; // Feld wächst mit
  const zeigeWunsch = (fertig) => { const z = $('#wunsch-da'); if (z) z.innerHTML = wunschHtml(fertig); };
  $('#v-craften').addEventListener('input', (e) => {
    if (!e.target.closest('#wunsch')) return;
    wunsch = e.target.value; clearTimeout(wunschUhr); wunschHoehe();
    wunschUhr = setTimeout(() => { zeigeWunsch(false); wunschUhr = setTimeout(zeigeWunsch, 900, true); }, 160);
  });
  $('#v-craften').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.target.closest('#wunsch textarea')) { e.preventDefault(); wunschLos(true); } });
  function wunschLos(rechne) {
    const x = liesWunsch();
    clearTimeout(wunschUhr); zeigeWunsch(true);
    if (!x || !x.k || x.ungespielt) return;
    if (document.activeElement) document.activeElement.blur();
    gleich = rechne && x.w.length > 0;
    W.POE2C.starte(x.b, x.w, x.ilvl);
  }
  $('#v-craften').addEventListener('submit', (e) => { e.preventDefault(); wunschLos(true); });

  /* ---------------------------------------------------------------- Startseite: Gegenstandsart */
  A.ansicht('craften', 'craften', (el) => {
    const l = A.speicher.lies('projekte', []), lauf = A.speicher.lies('begleiter', null);
    el.innerHTML = `<div class="spalte">${W.POE2M.hinweis()}
      <h1>What do you want to craft?</h1>
      <form id="wunsch"><label class="suchfeld gross">${ic.stift}<textarea rows="1" enterkeyhint="go" maxlength="240" placeholder="Ring with life and fire resistance" aria-label="Your wish in words" autocomplete="off">${esc(wunsch)}</textarea></label><div id="wunsch-da" aria-live="polite">${wunschHtml(true)}</div></form>
      <div class="liste bereiche"><button class="zeile" data-tu="gpruefen"><span class="bbild">${ic.liste}</span><span class="zt"><b>Check an item</b><small>Paste its text from the game: how good is it, and what can you still do?</small></span><i class="pf">${ic.rechts}</i></button>
      <a class="zeile" href="#ausruestung"><span class="bbild">${ic.ruestung}</span><span class="zt"><b>My gear</b><small id="a-start">${W.POE2AR.startText()}</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#truhe"><span class="bbild">${ic.leuchte}</span><span class="zt"><b>Stash search</b><small>Texts to copy that light up the good items in your stash</small></span><i class="pf">${ic.rechts}</i></a></div>
      ${W.POE2X.startHtml()}
      ${P ? `<button class="zeile kartezeile" data-tu="weiter">${A.basisBild(P.b, 52)}<span class="zt"><small>${lauf ? 'Guide running' : 'Last edited'}</small><b>${esc(G.basisName(P.b))}</b><small>${P.w.length ? P.w.map((x) => esc(G.kurzname(x.f))).join(', ') : 'no target mods yet'}</small></span><i class="pf">${ic.rechts}</i></button>` : ''}
      ${G.artKacheln()}
      ${l.length ? `<h2>Saved</h2><div class="liste">${l.map((x, n) => { const p = entpacke(x); return p ? `<div class="posten"><button class="zeile" data-tu="projekt" data-n="${n}">${A.basisBild(p.b, 44)}<span class="zt"><b>${esc(G.basisName(p.b))}</b><small>${p.w.map((y) => esc(wunschName(y))).join(', ')}</small>${x.kosten ? `<small>on average ${geld(x.kosten)}</small>` : ''}</span></button><button class="rund" data-tu="vergiss" data-n="${n}" aria-label="Delete">${ic.weg}</button></div>` : ''; }).join('')}</div>` : ''}
      <p class="klein">Axes, claws and flails are in the game data but not in the game yet in version 1.0. That is why they are missing here.</p>
    </div>`;
    wunschHoehe(); W.POE2X.startDazu(); W.POE2AR.startDazu();
  });
  A.tippt($('#v-craften'), {
    weiter() { A.gehe(A.speicher.lies('begleiter', null) ? 'begleiter' : 'bauen'); },
    wauf() { wunschLos(false); }, war(z) { A.setze('ruestung', z.dataset.a); zeigeWunsch(true); }, wsuche() { W.POE2N.suche(wunsch.trim()); }, wfrag() { W.POE2Z.frage(wunsch); },
    wart(z) { const i = $('#wunsch textarea'); wunsch = i.value = `${G.einzahl(z.dataset.k)} with ${wunsch.trim()}`; wunschHoehe(); zeigeWunsch(true); },
    art(z) { waehleBasis(z.dataset.k); },
    projekt(z) { P = entpacke(A.speicher.lies('projekte', [])[+z.dataset.n]); merke(); A.speicher.schreib('begleiter', null); A.vergissLage('bauen'); A.gehe('bauen'); },
    vergiss(z) { const l = A.speicher.lies('projekte', []); l.splice(+z.dataset.n, 1); A.speicher.schreib('projekte', l); A.zeige(); },
    // Editor
    zurueck() { A.gehe('craften'); },
    basis() { waehleBasis(C.basen[P.b][2]); },
    ilvl(z) { setzeIlvl(P.ilvl + +z.dataset.d); },
    dazu(z) { modWahl(z.dataset.a); },
    aendern(z) { modWahl(P.w[+z.dataset.n].f.art, +z.dataset.n); },
    weg(z) { P.w.splice(+z.dataset.n, 1); geaendert(); },
    vorlage(z) { nimmVorlage(+z.dataset.n); },
    rechne() { rechneWeg(); },
    halt() { lauf++; A.rechne.halt(); imRechner = ''; P.plan = null; zeichne(); },
    // Ergebnis
    begleiten() { W.POE2B.starte(); },
    vorhanden() {
      A.sheet({ titel: 'What is on your item?', bei(e, f) {
        e.innerHTML = `<div class="liste"><button class="zeile" data-tu="text"><span class="bbild">${ic.liste}</span><span class="zt"><b>Paste its text from the game</b><small>Most accurate: the app finds all mods by itself</small></span><i class="pf">${ic.rechts}</i></button><button class="zeile" data-tu="hand"><span class="bbild">${ic.stift}</span><span class="zt"><b>Enter it by hand</b><small>Quickly tick what is already on it</small></span><i class="pf">${ic.rechts}</i></button></div>`;
        A.tippt(e, { text() { f.zu(); A.vergissLage('pruefen'); A.gehe('pruefen'); }, hand() { f.zu(); W.POE2B.starte(true); } });
      } });
    },
    startWeg() { P.start = null; merke(); zeichne(); }, vonHier() { W.POE2B.starte(false, hierDa().stand); }, neueBasis() { W.POE2B.starte(false); },
    ueben() { W.POE2U.starte(P.b, P.ilvl, themen(P), P.start && P.start.it); },
    merken(z) { merkeProjekt(); z.innerHTML = ic.sternvoll + 'Saved'; z.disabled = true; A.meldung('Saved. You find it on the start page under “Saved”.'); },
    ohne(z) { P.sperre.add(z.dataset.n); merke(); rechneWeg(); },
    doch(z) { P.sperre.delete(z.dataset.n); merke(); rechneWeg(); },
    klick(z) { if (A.einst.klick === +z.dataset.v) return; A.setze('klick', +z.dataset.v); rechneWeg(); },
    stufen(z) { P.w = leiter(P)[+z.dataset.n].w; merke(); zeichne(); rechneWeg(); }, vergleiche() { vergleiche(true); },
    vorrat(z) { sicher = z.dataset.v === '1'; $('#einkauf').innerHTML = `<h2>Shopping list</h2>${einkauf(P.plan)}`; },
    hinpassen() { A.rolle($('#anpassen')); }, budgetEinheit(z) { budget(z.textContent !== 'div'); },
    sparen() { sparen('mods'); }, ilvlSuche() { sparen('ilvl'); },
    uebernimm(z) { const v = vorschlaege[+z.dataset.n]; if (v.w) P.w = v.w; if (v.ilvl) P.ilvl = v.ilvl; merke(); zeichne(); rechneWeg(); },
    waehrung(z) { W.POE2N.zeigeWaehrung(z.dataset.n); },
    artikel(z) { W.POE2N.zeigeArtikel(z.dataset.id); },
    preise() { A.gehe('preise'); },
  });

  function waehleBasis(k) {
    const l = G.basenVon(k);
    const nimm = (b) => {
      const alt = P;
      A.speicher.schreib('begleiter', null);
      if (alt && C.basen[alt.b][2] === k && A.jetzt() === 'bauen') { // Basis gewechselt: Wünsche mitnehmen, soweit es sie dort gibt
        const w = alt.w, verloren = [];
        P = Object.assign(neuesVorhaben(b), { ilvl: alt.ilvl, basisPreis: alt.basisPreis, sperre: alt.sperre, start: null, fuer: alt.fuer });
        for (const x of w) { const f = R.familien(pool(P)).find((y) => y.art === x.f.art && y.en === x.f.en), s = f && (f.stufen.find((y) => y.i === x.i) || f.stufen.find((y) => y.t === stufeVon(x).t) || f.stufen[0]); if (s) P.w.push({ f, i: s.i }); else verloren.push(G.kurzname(x.f)); }
        if (verloren.length) A.meldung(`This base does not have: ${verloren.join(', ')}`);
      } else P = neuesVorhaben(b);
      merke();
      A.vergissLage('bauen');
      A.gehe('bauen');
    };
    if (l.length === 1) nimm(l[0]); else G.basisWahl(k, nimm, P && C.basen[P.b][2] === k ? P.b : undefined);
  }

  /* ---------------------------------------------------------------- Editor */
  function setzeIlvl(n) {
    P.ilvl = Math.max(1, Math.min(100, Math.round(n) || 1));
    if (P.start) P.start.it.ilvl = P.ilvl;
    const zuHoch = P.w.filter((x) => C.mods[x.i][R.LVL] > P.ilvl);
    for (const x of zuHoch) { const s = x.f.stufen.find((y) => y.l <= P.ilvl); if (s) x.i = s.i; }
    P.w = P.w.filter((x) => C.mods[x.i][R.LVL] <= P.ilvl);
    if (zuHoch.length) A.meldung(`Tier adjusted: ${zuHoch.map((x) => G.kurzname(x.f)).join(', ')} needs a higher item level.`);
    geaendert();
  }
  function geaendert() { merke(); A.speicher.schreib('begleiter', null); zeichne(); }

  const nurGemacht = (x) => ['essenz', 'legierung', 'emotion'].includes(stufeVon(x).q), nurEntweiht = (x) => ['entweiht', 'riss'].includes(stufeVon(x).q);
  /** Warum geht dieser Mod nicht zu den anderen Wünschen dazu? */
  function gesperrt(f, ausser) {
    const andere = P.w.filter((_, n) => n !== ausser);
    if (andere.some((x) => x.f.schl === f.schl)) return 'already chosen';
    const g = andere.find((x) => x.f.gruppen.some((y) => f.gruppen.includes(y)));
    if (g) return `cannot be combined with “${G.kurzname(g.f)}”`;
    if (['essenz', 'legierung', 'emotion'].includes(f.quelle)) { const x = andere.find(nurGemacht); if (x) return `only one crafted mod is possible, and that is already “${G.kurzname(x.f)}”`; }
    if (['entweiht', 'riss'].includes(f.quelle)) { const x = andere.find(nurEntweiht); if (x) return `only one desecrated mod is possible, and that is already “${G.kurzname(x.f)}”`; }
    if (f.quelle === 'blut' && andere.some((x) => x.f.quelle === 'blut')) return 'only one Bloodmark is possible';
    if (f.quelle === 'rune') { const x = andere.find((y) => y.f.quelle === 'rune' && !y.f.themen.some((t) => f.themen.includes(t))); if (x) return 'needs a different themed rune'; }
    return '';
  }

  function modWahl(art, nr) {
    const jetzt = nr === undefined ? null : P.w[nr];
    A.sheet({ titel: art === 'p' ? 'Choose a prefix' : 'Choose a suffix', bei(el, f) {
      G.modListe(el, {
        pool: pool(P), ilvl: P.ilvl, art, themen: themen(P), offen: jetzt ? jetzt.f.schl : '', gewaehlt: jetzt ? jetzt.i : -1,
        vortext: '<p class="unter">Tap a mod and pick the worst tier you would still accept. Better ones count automatically.</p>',
        gesperrt: (x) => gesperrt(x, nr),
        wahl(x, s) { const w = { f: x, i: s.i }; if (jetzt) P.w[nr] = w; else P.w.push(w); f.zu(); geaendert(); },
      });
    } });
  }

  const passendeVorlagen = (b) => T.VORLAGEN.map((v, n) => [v, n]).filter(([v]) => { const x = C.basen[b]; return v.k.includes(x[2]) && (!v.ar || v.ar.test(x[8].ar || '')) && (!v.b || v.b.test(x[0])); })
    .map(([v, n]) => ({ n, v, w: v.m.map(([art, id, t]) => { const f = R.vorlagenFamilie(C.basen[b][4], art, id); if (!f) return null; const l = f.stufen.filter((s) => s.q === 'normal' && s.l <= P.ilvl); return l.length ? { f, i: l[Math.min(l.length - 1, Math.max(0, t - f.stufen.filter((s) => s.q === 'normal' && s.l > P.ilvl).length - 1))].i } : null; }) })).filter((x) => x.w.every(Boolean));
  function nimmVorlage(n) { const v = passendeVorlagen(P.b).find((x) => x.n === n); if (v) { P.w = v.w; geaendert(); $('.leiste', $('#v-craften')).scrollIntoView({ block: 'end', behavior: 'smooth' }); } }

  function wunschZeile(x, n) {
    const s = stufeVon(x), q = s.q === 'normal' ? G.anteil(pool(P), P.ilvl, x.f, s.l, themen(P)) : 0;
    return `<div class="wunsch"><button class="wtext" data-tu="aendern" data-n="${n}"><b class="t">${G.stufe(s)}</b><span class="zt"><span>${br(A.modText(x.i))}</span><small>${[stufenText(x), q ? pz(q) + ' per roll' : G.QUELLE[s.q], s.gar.length ? s.gar.map((y) => esc(nm(y))).join(', ') : ''].filter(Boolean).join(' · ')}</small></span></button><button class="rund" data-tu="weg" data-n="${n}" aria-label="Remove ${esc(G.kurzname(x.f))}">${ic.zu}</button></div>`;
  }
  function seiteHtml(art) {
    const m = hoechst(P)[art], l = P.w.map((x, n) => [x, n]).filter(([x]) => x.f.art === art);
    return `<section class="seite"><h2>${art === 'p' ? 'Prefixes' : 'Suffixes'}<small>${l.length} of ${m}</small></h2>${l.map(([x, n]) => wunschZeile(x, n)).join('')}${l.length < m ? `<button class="dazu" data-tu="dazu" data-a="${art}">${ic.plus}Add ${art === 'p' ? 'prefix' : 'suffix'}</button>` : ''}</section>`;
  }
  /** Von einem vorhandenen Gegenstand aus: Was ist schon drauf, und was davon zählt? */
  function startHtml() {
    const s = P.start;
    if (!s) return '';
    const zaehlt = (m) => { const x = P.w.find((y) => y.f.stufen.some((z) => z.i === m.i)); return !x ? '' : x.f.stufen.find((z) => z.i === m.i).l >= C.mods[x.i][R.LVL] ? 'gut' : 'knapp'; };
    return `<section class="seite"><h2>Your item<small>${s.it.r === 1 ? 'Magic' : 'Rare'}, ${s.it.mods.length} ${s.it.mods.length === 1 ? 'mod' : 'mods'}</small></h2>${s.it.mods.map((m) => { const g = zaehlt(m); return `<p class="mod ${g}">${g === 'gut' ? ic.ja : ''}<span>${br(R.textMitWert(m))}</span>${g === 'knapp' ? '<small>tier too low</small>' : ''}</p>`; }).join('')}<p class="hinweis">The plan starts from this item. <button class="link" data-tu="startWeg">Start with a new base instead</button></p></section><h2>What should be on it in the end</h2>`;
  }
  function editorHtml() {
    const x = C.basen[P.b], i = G.implizit(P.b), v = passendeVorlagen(P.b), th = themen(P);
    return `<button class="zurueck" data-tu="zurueck">${ic.links}Other item type</button>
      <article class="item ${R.NUR_MAGISCH.has(x[2]) ? 'r1' : 'r2'}">
        <header class="ikopf"><span class="ibild">${A.basisBild(P.b, 84)}</span><div><h1>${esc(G.basisName(P.b))}</h1><p>${G.einzahl(x[2])}</p><button class="knopf" data-tu="basis">Other base</button></div></header>
        <p class="iwerte">${G.basisWerte(P.b).map((t) => `<span>${esc(t)}</span>`).join('')}</p>${i ? `<p class="iimp">${br(i)}</p>` : ''}
        <div class="iform">
          <div class="feld"><label for="f-ilvl">Item level</label><span class="stepper"><button data-tu="ilvl" data-d="-1" aria-label="Lower item level">${ic.minus}</button><input id="f-ilvl" type="text" inputmode="numeric" value="${P.ilvl}"><button data-tu="ilvl" data-d="1" aria-label="Raise item level">${ic.plus}</button></span></div>
          <div class="feld"><label for="f-preis">White base costs</label><span class="mitex"><input id="f-preis" type="text" inputmode="decimal" value="${A.nf(P.basisPreis, 2)}"><i>ex</i></span></div>
        </div>
        ${H.link(H.basis(P.b, P.ilvl), 'Find a white base on the trade site', 'link raus')}
        ${startHtml()}
        ${seiteHtml('p')}${seiteHtml('s')}
        ${th ? `<p class="hinweis">Before crafting, put ${G.chip(G.THEMA[th])} into a socket.</p>` : ''}
      </article>
      ${v.length ? `<details class="vorlagen"${P.w.length ? '' : ' open'}><summary>Popular combinations${ic.runter}</summary><div class="liste">${v.map((y) => `<button class="zeile" data-tu="vorlage" data-n="${y.n}"><span class="zt"><b>${esc(y.v.t)}</b><small>${y.w.map((z) => esc(wunschName(z))).join(', ')}</small></span><i class="pf">${ic.plus}</i></button>`).join('')}</div></details>` : ''}`;
  }

  function zeichne() {
    const el = $('#v-craften');
    if (!P) { A.gehe('craften'); return; }
    const frisch = P.plan && P.schl === schluessel(P);
    el.innerHTML = `<div class="werk"><div class="editor">${editorHtml()}<div class="leiste"${frisch || !P.w.length ? ' hidden' : ''}><button class="haupt" data-tu="rechne">${P.plan ? 'Recalculate' : 'Find the cheapest way'}</button></div></div><div id="ergebnis" aria-live="polite">${frisch ? ergebnisHtml() : P.w.length ? '' : `<p class="leerh">${P.plan ? '' : 'Choose at least one target mod or a popular combination.'}</p>`}</div></div>`;
    $('#f-ilvl', el).addEventListener('change', (e) => setzeIlvl(parseInt(e.target.value, 10)));
    if (frisch) { vonHier(); vergleiche(); }
    $('#f-preis', el).addEventListener('change', (e) => { const n = A.zahl(e.target.value); if (n >= 0) P.basisPreis = n; geaendert(); });
  }
  let gleich = false; // nach dem Öffnen sofort rechnen
  A.ansicht('bauen', 'craften', () => {
    zeichne();
    if (!gleich || !P || !P.w.length) { gleich = false; return; }
    gleich = false;
    // Erst danach: Beim Öffnen springt die Seite nach oben, der Fortschritt soll aber zu sehen sein
    const fertig = P.plan && P.schl === schluessel(P);
    setTimeout(() => { if (A.jetzt() !== 'bauen') return; if (fertig) A.rolle($('#ergebnis')); else rechneWeg(); });
  });

  /* ---------------------------------------------------------------- Berechnen */
  let lauf = 0;
  async function rechneWeg() {
    if (!P.w.length) return;
    if (laeuft) { A.rechne.halt(); imRechner = ''; }
    const p = P, meins = ++lauf;
    laeuft = true; haltVergleiche();
    A.speicher.schreib('begleiter', null);
    $('.leiste', $('#v-craften')).hidden = true;
    const ziel = $('#ergebnis');
    ziel.innerHTML = `<div class="rechnet"><p><b>Working through every possible way …</b></p><progress max="100" value="2" aria-label="Progress"></progress><button class="knopf" data-tu="halt">Cancel</button></div>`;
    A.rolle(ziel);
    try {
      await sichere((f) => { const b = $('progress', ziel); if (meins === lauf && b) b.value = 2 + 98 * f; });
      if (meins !== lauf || P !== p) return;
      if (A.jetzt() === 'bauen') { zeichne(); A.rolle($('#ergebnis')); }
    } catch (e) {
      if (meins !== lauf) return;
      ziel.innerHTML = `<p class="fehler">${ic.achtung}That did not work: ${esc(e.message.split('\n')[0])}</p><button class="knopf" data-tu="rechne">Try again</button>`;
    } finally { if (meins === lauf) laeuft = false; }
  }
  let laeuft = false;

  /* ---------------------------------------------------------------- Ergebnis */
  const punkte = (k, n) => `<span class="punkte" aria-hidden="true">${Array.from({ length: n }, (_, x) => `<i${x < k ? ' class="an"' : ''}></i>`).join('')}</span>`;
  const etappenTitel = (g, n) => (g.schl === 'N' ? 'White base' : `${g.art === 'M' ? 'Magic' : 'Rare'}, ${g.k ? `${g.k} of ${n} target mods` : 'no target mod yet'}`);
  /** Was ein Schritt bringt; `da` = so viele Wunsch-Mods sind schon drauf. */
  function folge(r, da) {
    if (!r.a) return '';
    const l = [];
    if (r.fertig > 0.995) l.push('Then it is done.');
    else if (r.fertig > 0.004) l.push(`${pz(r.fertig)} chance that this finishes it`);
    if (r.hoch - r.fertig > 0.004) l.push(r.hoch > 0.995 ? 'Guaranteed to add a target mod' : `${pz(r.hoch)} chance for ${da ? 'another' : P.w.length > 1 ? 'a' : 'the'} target mod`);
    if (r.runter > 0.004) l.push(`${pz(r.runter)} risk of losing one`);
    if (r.neu > 0.004) l.push(`${pz(r.neu)} risk that you need a new base`);
    if (!l.length && r.a.typ !== 'LICHT') l.push('Makes room, but does not add a target mod itself');
    return l.length ? `<p class="folge">${l.join(' · ')}</p>` : '';
  }
  /** Ein gerechneter Plan als Text ohne Oberfläche, für „Ask Claude“ (fragen.js). */
  function planInWorten(p, plan) {
    const pr = plan.probe, pt = { ziele: plan.ziele.map((z, n) => Object.assign({}, z, { text: G.kurzname(p.w[n].f) })) }, th = themen(p), v = pr.verbrauch;
    const tat = (a) => (a ? `${a.o.length ? `activate ${a.o.join(' and ')}, then ` : ''}use ${a.w}${a.mal > 1 ? ` (${a.mal} times)` : ''}. ${G.tat(a, pt)}` : 'Put this item aside and take a new base.');
    const dazu = (r) => { const l = !r.a ? [] : [[r.hoch, 'chance for a target mod'], [r.runter, 'risk of losing one'], [r.neu, 'risk of needing a new base']].filter((x) => x[0] > 0.004).map((x) => `${pz(x[0])} ${x[1]}`); return l.length ? ` (${l.join(', ')})` : ''; };
    return [`Base: ${G.basisName(p.b)} (${A.klasse(C.basen[p.b][2])}), white, item level ${p.ilvl}`, `Target mods: ${p.w.map((x) => abWert(x)).join(', ')}`,
      `Cost: ${geld(pr.mittel)} on average, half of all tries cost at most ${geld(pr.median)}, 9 out of 10 at most ${geld(pr.q90)}. About ${A.nf(A.rund(pr.basen), 0)} bases and ${A.nf(A.rund(handgriffe(pr)), 0)} currency uses.`,
      'Steps. After each one, look at what is on the item now and use the card that fits:', ...(th ? [`Preparation: put ${G.THEMA[th]} into a socket first.`] : []),
      ...plan.etappen.filter((g) => g.besuche >= 0.08).slice(0, 8).map((g) => `- ${etappenTitel(g, plan.ziele.length)}: ${g.regeln.slice(0, 4).map((r) => `${r.wenn.length ? `If ${r.wenn.join(' and ')}: ` : ''}${tat(r.a)}${dazu(r)}`).join(' Otherwise: ')}`),
      `Biggest costs: ${Object.keys(v).sort((a, b) => v[b] * A.preise.ex(b) - v[a] * A.preise.ex(a)).slice(0, 7).map((n) => `${A.nf(A.rund(v[n]))}x ${n} (${geld(v[n] * A.preise.ex(n))})`).join(', ')}`].join('\n');
  }
  const planFuerText = () => ({ ziele: P.plan.ziele.map((z, n) => Object.assign({}, z, { text: G.kurzname(P.w[n].f) })) });

  /** Eine Etappe zum Aufklappen. Jede Währung wird je Etappe nur beim ersten Mal erklärt, danach reicht ihr Name. */
  function etappeHtml(g, plan, pt, offen) {
    const erklaert = new Set(), einmal = (a) => { const t = a ? G.tat(a, pt) : ''; return erklaert.has(t) ? 'name' : (erklaert.add(t), false); };
    return `<li><details class="etappe"${offen ? ' open' : ''}><summary><h3>${etappenTitel(g, plan.ziele.length)}</h3>${g.schl === 'N' ? '' : punkte(g.k, plan.ziele.length)}${ic.runter}</summary>${g.regeln.map((r) => `<div class="regel">${r.wenn.length ? `<p class="wenn">If ${r.wenn.map(esc).join(' <i>and</i> ')}:</p>` : g.regeln.length > 1 ? '<p class="wenn">Otherwise:</p>' : ''}${G.aktionHtml(r.a, pt, einmal(r.a))}${folge(r, g.k)}</div>`).join('')}</details></li>`;
  }
  /** Der häufigste Weg als Bilderkette. */
  function kette(plan) {
    const l = [];
    for (const g of plan.etappen) {
      if (g.besuche < 0.35) continue;
      const r = g.regeln.filter((x) => x.a).sort((x, y) => y.mal - x.mal)[0];
      if (r && !(l.length && l[l.length - 1].w === r.a.w)) l.push(r.a);
    }
    return l.length > 1 ? `<div class="kette" role="img" aria-label="Main path: ${esc(l.map((a) => nm(a.w)).join(', then '))}">${l.map((a) => `<span>${A.wBild(a.w, 40)}</span>`).join(`<i>${ic.rechts}</i>`)}<i>${ic.rechts}</i><span class="ziel">${ic.ja}</span></div>` : '';
  }
  function streifen(pr) {
    const ende = pr.q90 * 1.08, x = (v) => Math.min(100, 100 * v / ende).toFixed(1);
    return `<div class="streifen" role="img" aria-label="Half of all tries cost at most ${geld(pr.median)}, nine out of ten at most ${geld(pr.q90)}."><div class="bahn"><i class="kern" style="left:${x(pr.q25)}%;width:${(x(pr.q75) - x(pr.q25)).toFixed(1)}%"></i><i class="strich" style="left:${x(pr.median)}%"></i><i class="strich" style="left:${x(pr.q90)}%"></i></div>
      <div class="marken"><span style="left:${Math.min(62, Math.max(12, x(pr.median)))}%"><b>${geld(pr.median)}</b>half of all tries</span><span class="r"><b>${geld(pr.q90)}</b>9 out of 10</span></div></div>`;
  }

  /* Budget: Bei wie vielen von 100 Versuchen reicht das Geld? verteilung = Kosten bei 0, 1, 2 … 100 % der Versuche. */
  const reicht = (v, ex) => { let n = 0; while (n < 100 && v[n + 1] <= ex) n++; return ex < v[0] ? 0 : ex >= v[100] ? 100 : n + (v[n + 1] > v[n] ? (ex - v[n]) / (v[n + 1] - v[n]) : 0); };
  function budgetText(pr, b) {
    if (!(b.n > 0)) return 'Enter an amount to see how often it is enough.';
    const x = reicht(pr.verteilung, b.n * (b.div ? A.preise.divine() : 1)), n = Math.round(x);
    return n < 1 ? '<b>Almost never enough.</b>' : n > 98 ? '<b>Almost always enough.</b>' : `<b>Enough in about ${n} out of 100 tries.</b>`;
  }
  function budgetHtml(pr) {
    if (!pr.verteilung) return '';
    const b = A.speicher.lies('budget', { n: 0, div: pr.mittel >= A.preise.divine() });
    return `<div class="budget"><div class="feld"><label for="f-budget">Your budget</label><span class="mitex"><input id="f-budget" type="text" inputmode="decimal" placeholder="e.g. ${A.nf(A.rund(pr.median / (b.div ? A.preise.divine() : 1)))}" value="${b.n > 0 ? A.nf(b.n, 2) : ''}"><button data-tu="budgetEinheit" aria-label="Switch currency: ${b.div ? 'Divine' : 'Exalted'} Orbs">${b.div ? 'div' : 'ex'}</button></span></div><p id="budget-text" aria-live="polite">${budgetText(pr, b)}</p></div>`;
  }
  function budget(div) {
    const pr = probeJetzt(), el = $('.budget', $('#v-craften')), alt = A.speicher.lies('budget', { n: 0, div: pr.mittel >= A.preise.divine() }), n = A.zahl($('input', el).value);
    A.speicher.schreib('budget', { n: n > 0 ? n : 0, div: div === undefined ? alt.div : div });
    if (div !== undefined) el.outerHTML = budgetHtml(pr); else $('p', el).innerHTML = budgetText(pr, { n, div: alt.div });
  }

  /** Halbfertig kaufen: Mit welchen Gegenständen spart man am meisten, und wie viel dürfen sie höchstens kosten? */
  function vorsprungHtml(plan) {
    const mind = Math.max(2 * P.basisPreis, 0.05 * plan.probe.mittel, 2), l = (plan.vorsprung || []).filter((x) => x.wert >= mind), hoechstens = (f, n) => l.filter(f).slice(0, n), ilvl = Math.max(1, ...P.w.map((x) => C.mods[x.i][R.LVL]));
    const wahl = [...hoechstens((x) => x.r === 1 && x.da.length > 1, 2), ...hoechstens((x) => x.r === 1 && x.da.length === 1, 2), ...hoechstens((x) => x.r === 2, 1)].sort((a, b) => b.wert - a.wert), und = (n) => esc(G.kurzname(P.w[n].f));
    const zeilen = wahl.map((x) => {
      const fehlt = P.w.findIndex((_, n) => !x.da.includes(n)), u = H.halb(P.b, x.da.map((n) => P.w[n]), x.r, ilvl, Math.ceil(x.wert), x.r === 2 ? P.w[fehlt].f.art : '');
      return u && `<div class="posten"><span class="zt"><b>${x.r === 1 ? `Magic with ${x.da.map(und).join(' and ')}` : `Rare with everything except ${und(fehlt)}`}</b><small>worth up to ${geld(x.wert)}${x.r === 2 ? `, with a free ${P.w[fehlt].f.art === 'p' ? 'prefix' : 'suffix'} slot` : ''}</small></span>${H.link(u, 'Search', 'knopf')}</div>`;
    }).filter(Boolean);
    return zeilen.length ? `<h3>Buy a head start</h3><p>Start from one of these instead of a white base. Up to the amount shown, buying it is cheaper than making it yourself. The search already includes the tiers you need.</p><div class="liste">${zeilen.join('')}</div><p class="klein">Bought one? <button class="link" data-tu="vorhanden">Enter it and continue from there</button></p>` : '';
  }
  /** Fertig oder halbfertig kaufen? Links zur Handelsseite mit genau diesen Wünschen. */
  function kaufHtml(plan) {
    const alle = H.fertig(P.b, P.w), ohne = H.ohne(P.w), halb = P.start ? '' : vorsprungHtml(plan);
    if (!alle && !halb) return '';
    return `<section class="kasten" id="kaufen"><h2>Can you save by buying?</h2>${alle ? `<p>If you find it finished on the trade site for less than ${geld(plan.probe.mittel)}, buy it. The search is already filled in.</p>
        <div class="knoepfe">${H.ART[C.basen[P.b][2]] ? H.link(alle, `All ${esc(A.klasse(C.basen[P.b][2]))}`) + H.link(H.fertig(P.b, P.w, true), 'Only this base') : H.link(alle, 'Search the trade site')}</div>` : ''}${halb}
        <p class="klein">Opens pathofexile.com. If it finds nothing there, log in first or remove a filter.${ohne.length ? ` The search does not know this mod: ${ohne.map((x) => esc(G.kurzname(x.f))).join(', ')}.` : ''}</p></section>`;
  }

  /* Vergleiche: Dieselbe Rechnung mit anderen Vorgaben, im Hintergrund und nur einmal je Fall */
  const faelle = new Map(); // Kennung → { mittel, q90, fehlerbalken, schritte, basen } oder null, wenn es nicht geht
  const mitAufschlag = (p, klick) => Object.assign(auftrag(p), { klick }), mitZielen = (p, w) => auftrag(p, w);
  const fallSchl = (d) => A.D.preise.stand + JSON.stringify(Object.assign({}, d, { ziele: d.ziele.map((x) => [x.fam, x.art, x.min]) }));
  const fall = (d) => faelle.get(fallSchl(d));
  const handgriffe = (pr) => Math.max(1, pr.schritte - Math.max(0, pr.basen - 1));
  /** Dieselben Mods, alle auf T1, T2 …: [{ t, w }], nur was sich unterscheidet und auf diesem Itemlevel geht. */
  function leiter(p) {
    const aus = [], da = new Set();
    for (let t = 1; t <= 8 && aus.length < 4; t++) {
      const w = p.w.map((x) => { const s = stufeVon(x), l = x.f.stufen.filter((y) => y.q === s.q && y.l <= p.ilvl); return { f: x.f, i: (l.find((y) => y.t >= t) || l[l.length - 1] || s).i }; }), k = w.map((x) => x.i).join();
      if (!da.has(k)) { da.add(k); aus.push({ t, w }); }
    }
    return aus;
  }
  const gleicheW = (a, b) => a.every((x, n) => x.i === b[n].i);
  function wegeHtml(p) {
    return A.KLICK.map(([v, t]) => {
      const an = A.einst.klick === v, k = an ? p.plan.probe : fall(mitAufschlag(p, v));
      return `<button data-tu="klick" data-v="${v}" aria-pressed="${an}">${t}<small>${k ? `${geld(k.mittel)}<br>${A.nf(A.rund(handgriffe(k)), 0)} uses` : '…'}</small></button>`;
    }).join('');
  }
  function leiterHtml(p) {
    const l = leiter(p), jetzt = l.find((x) => gleicheW(x.w, p.w)), hoch = Math.max(...p.w.map((x) => stufeVon(x).t));
    if (l.length < 2) return '';
    const zeile = (name, zusatz, k, an, n) => `<div class="posten${an ? ' an' : ''}"><span class="zt"><b>${name}</b><small>${k ? `${geld(k.mittel)} on average${zusatz}` : k === null ? 'not possible' : '…'}</small></span>${an ? `<span class="gewaehlt">${ic.ja}chosen</span>` : `<button class="knopf" data-tu="stufen" data-n="${n}"${k ? '' : ' disabled'}>Apply</button>`}</div>`;
    const unter = (k) => { const d = k ? k.mittel - p.plan.probe.mittel : 0; return Math.abs(d) < 0.03 * p.plan.probe.mittel ? '' : `, ${geld(Math.abs(d))} ${d > 0 ? 'more' : 'less'}`; };
    return `<h3>How good should it be?</h3><div class="liste">${jetzt ? '' : zeile('As chosen now', '', p.plan.probe, true)}${l.map((x, n) => { const an = x === jetzt, k = an ? p.plan.probe : fall(mitZielen(p, x.w)); return zeile(x.t === 1 ? 'Every mod T1' : `Every mod T${x.t} or better`, an ? '' : unter(k), k, an, n); }).join('')}</div>${hoch > 0 && l[0].w.some((x) => stufeVon(x).t > 1) ? `<p class="klein">At item level ${p.ilvl} not every mod reaches T1. Then the best possible tier counts.</p>` : ''}`;
  }
  const zeigeVergleiche = () => { const w = $('#wege'), l = $('#leiter'); if (w) w.innerHTML = wegeHtml(P); if (l) l.innerHTML = leiterHtml(P); };
  const vergleichsFaelle = (p) => [...A.KLICK.filter(([v]) => v !== A.einst.klick).map(([v]) => mitAufschlag(p, v)), ...leiter(p).filter((x) => !gleicheW(x.w, p.w)).map((x) => mitZielen(p, x.w))].filter((d) => fall(d) === undefined);
  let vergleicht = '';
  /** Füllt die Vergleiche nach und nach. Große Pläne rechnen lange, dann nur auf Wunsch. */
  async function vergleiche(sofort) {
    const p = P, schl = schluessel(p), knopf = $('#vergleichen');
    if (!p.plan || !p.plan.moeglich || p.schl !== schl || vergleicht === schl) return;
    if (!vergleichsFaelle(p).length) { if (knopf) knopf.remove(); return; }
    if (!sofort && (p.plan.dauer > 1500 || !await A.neben.nebenher())) return;
    if (P !== p || schluessel(p) !== schl) return;
    if (knopf) knopf.remove();
    A.neben.halt(); vergleicht = schl;
    try {
      for (const d of vergleichsFaelle(p)) {
        const [k] = await A.neben('kosten', Object.assign({}, d, { faelle: [{}] }));
        faelle.set(fallSchl(d), k);
        if (vergleicht !== schl || A.jetzt() !== 'bauen') return;
        if (P === p && p.schl === schluessel(p)) zeigeVergleiche();
      }
    } catch (e) { /* abgebrochen */ } finally { if (vergleicht === schl) { vergleicht = ''; A.neben.halt(); } }
  }
  function haltVergleiche() { if (vergleicht) { vergleicht = ''; A.neben.halt(); } }

  /* Von einem vorhandenen Gegenstand aus: erst nach dem Plan rechnen, dann mit einer neuen Basis vergleichen */
  const hierSchl = () => (P && P.start ? schluessel(P) + JSON.stringify(packeStart(P.start)) : ''), hierDa = () => (hier && hier.schl === hierSchl() ? hier.r : null);
  const probeJetzt = () => { const r = hierDa(); return r && r.probe ? r.probe : P.plan.probe; };
  function vonHierHtml() {
    const r = hierDa(), neu = P.plan.probe.mittel, k = '<h2>From your item</h2>';
    if (!r) return `${k}<div class="rechnet"><progress aria-label="Calculating"></progress></div>`;
    if (r.fertig) return `${k}<p><b>All target mods are already on it.</b> Choose more target mods, or look at “Finishing touches” to see what is still worth doing.</p>`;
    if (!r.probe) return `${k}<p><b>Better start with a new base.</b> That gets you there for ${geld(neu)} on average.${r.trotzdem ? ` Staying with this item ${r.trotzdem.wert < neu * 1.05 ? 'costs about the same' : `costs about ${geld(r.trotzdem.wert)}`}, because almost every step can also hit the good mods.` : ''}</p><div class="knoepfe"><button class="haupt" data-tu="neueBasis">Guide me with a new base</button>${r.trotzdem ? '<button class="knopf" data-tu="vonHier">Continue from here anyway</button>' : ''}</div>`;
    return `${k}<p class="gross">${geld(r.probe.mittel)}</p><p>is what it still costs on average. With a new base it would be ${geld(neu)}.${r.probe.basen >= 0.05 ? ` If it fails you need new bases after all, on average ${A.nf(r.probe.basen, r.probe.basen < 2 ? 1 : 0)}.` : ''}</p>${streifen(r.probe)}${budgetHtml(r.probe)}
      <h3>First step</h3>${G.aktionHtml(r.akt, planFuerText())}${folge(Object.assign({ a: r.akt }, r.chance), r.treffer)}
      <div class="knoepfe"><button class="haupt" data-tu="vonHier">Guide me from here</button><button class="knopf" data-tu="ueben">${ic.wuerfel}Practice first</button></div>`;
  }
  async function vonHier() {
    const p = P, schl = hierSchl();
    if (!schl || hierDa() || !P.plan || !P.plan.moeglich) return;
    try { await sichere(); const r = await A.rechne('vonDort', { it: p.start.it }); if (P !== p || hierSchl() !== schl) return; hier = { schl, r }; merkePlan(); const z = $('#von-hier'); if (z) z.innerHTML = vonHierHtml(); } catch (e) { const z = $('#von-hier'); if (z && P === p) z.innerHTML = `<p class="fehler">${ic.achtung}The calculation is not responding.</p>`; }
  }

  /** Was der fertige Gegenstand mindestens kann, wenn die Wünsche Schaden oder Verteidigung betreffen. */
  function ergibt(p) {
    const w = W.POE2O.mindestens(p.b, p.w.map((x) => x.i)), will = (r) => p.w.some((x) => r.test(x.f.en)), n = (x) => `<b>${A.nf(x, 0)}</b>`;
    if (!w || !will(w.schaden ? /^Adds .* Damage$|increased Physical Damage|increased Attack Speed/ : /(?:Armour|Evasion|Energy Shield|Runic Ward)(?: Rating)?(?: \/|$)/)) return '';
    return `<p>With 20% quality the finished item has at least ${w.schaden ? `${n(w.schaden.ges)} damage per second` : W.POE2O.VERT.filter(([k]) => w.vert[k]).map(([k, t]) => `${n(w.vert[k])} ${t}`).join(' and ')}.</p>`;
  }
  function ergebnisHtml() {
    const plan = P.plan, max = hoechst(P);
    if (!plan.moeglich) return `<div class="kasten"><h2>There is no way to make this</h2><p>These mods cannot be combined with the allowed currencies. Usually the reason is that two of them only exist as crafted mods or only as desecrated mods, and an item can only have one of each.</p>${gesperrteHtml()}<p>Remove a mod or choose a lower tier.</p></div>`;
    const pr = plan.probe, pt = planFuerText(), haupt = plan.etappen.filter((g) => g.besuche >= 0.04), selten = plan.etappen.filter((g) => g.besuche < 0.04), th = themen(P), klicks = handgriffe(pr);
    return `${P.start ? `<section class="kasten preis" id="von-hier" aria-live="polite">${vonHierHtml()}</section>` : ''}
      <section class="kasten preis"><h2>${P.start ? 'For comparison: with a new base' : 'Average cost'}</h2><p class="gross">${geld(pr.mittel)}</p>${streifen(pr)}
        ${P.preisStand === A.D.preise.stand ? '' : `<p class="hinweis">There are new prices. <button class="link" data-tu="rechne">Recalculate with the prices of ${A.preise.stand}</button></p>`}
        <p class="fakten"><span><b>${A.nf(A.rund(pr.basen), 0)}</b> ${A.rund(pr.basen) === 1 ? 'base' : 'bases'}</span><span><b>${A.nf(A.rund(klicks), 0)}</b> currency uses</span></p>${klicks > 150 ? `<p class="klein">That is a lot of clicking. <button class="link" data-tu="hinpassen">${A.einst.klick < A.KLICK[2][0] ? 'Loosen tiers or calculate a faster way' : 'Loosen mods or tiers'}</button></p>` : ''}
        ${ergibt(P)}${P.start ? '' : budgetHtml(pr)}
        <p class="klein">Chances and prices are estimates. <button class="link" data-tu="artikel" data-id="rechnung">How the app calculates</button></p>
        <div class="knoepfe">${P.start ? '<button class="knopf" data-tu="neueBasis">Guide me with a new base</button>' : `<button class="haupt" data-tu="begleiten">Guide me step by step</button><button class="knopf" data-tu="ueben">${ic.wuerfel}Practice first</button>`}<button class="knopf" data-tu="merken">${ic.stern}Save</button></div>
        ${P.start ? '' : '<button class="link" data-tu="vorhanden">I already have a half-finished item</button>'}</section>
      ${kaufHtml(plan)}
      <section class="kasten"><h2>How to do it</h2>${kette(plan)}
        <p class="klein">After each step, look at what is on your item now and open the matching card. In each card, the first line that applies counts.</p>
        <ol class="etappen">${th ? `<li class="etappe"><h3>Preparation</h3><div class="regel">${G.aktionHtml({ typ: '', w: G.THEMA[th], o: [] }, pt)}<p class="folge">Put it into a socket. The target mod can only appear while the rune is in there.</p></div></li>` : ''}${haupt.map((g, n) => etappeHtml(g, plan, pt, n < 2)).join('')}</ol>
        ${selten.length ? `<details><summary>Rare in-between states${ic.runter}</summary><ol class="etappen">${selten.map((g) => etappeHtml(g, plan, pt)).join('')}</ol></details>` : ''}
        <p class="klein">This is the short version. “Guide me step by step” tells you exactly what to do next in every single situation.</p>
        ${W.POE2Y.planHtml(P)}</section>
      <section class="kasten" id="einkauf"><h2>Shopping list</h2>${einkauf(plan)}</section>
      <section class="kasten" id="anpassen"><h2>Adjust the plan</h2><fieldset class="wahlfeld"><legend>What matters most</legend><div class="seg wege" id="wege">${wegeHtml(P)}</div></fieldset><div id="leiter">${leiterHtml(P)}</div>${vergleichsFaelle(P).length ? '<button class="knopf" id="vergleichen" data-tu="vergleiche">Work out the missing costs</button>' : ''}<h3>Where can you save?</h3><p>The app works out how much you save with a lower tier or one mod less, and whether another item level is cheaper.</p><div class="knoepfe"><button class="knopf" data-tu="sparen">Loosen mods</button><button class="knopf" data-tu="ilvlSuche">Find the best item level</button></div><div id="sparen"></div></section>
      <section class="kasten"><h2>Finishing touches</h2><ul class="wliste">${abschluss(P, max).map((t) => `<li>${t}</li>`).join('')}</ul></section>`;
  }

  const gesperrteHtml = () => (P.sperre.size ? `<p class="gesperrt">Not used: ${[...P.sperre].map((n) => `<button class="wchip" data-tu="doch" data-n="${esc(n)}">${A.wBild(n, 26)}<span>${esc(nm(n))}</span>${ic.zu}</button>`).join(' ')}</p>` : '');
  let sicher = false; // Einkaufsliste: Menge für 9 von 10 Versuchen statt Durchschnitt
  function einkauf(plan) {
    const vr = sicher && plan.vorrat, v = vr ? vr.menge : plan.probe.verbrauch, basen = vr ? vr.basen : plan.probe.basen, l = Object.keys(v).map((n) => ({ n, m: v[n], p: A.preise.von(n) })).sort((a, b) => b.m * b.p.ex - a.m * a.p.ex), stueck = (m) => (vr ? A.nf(m) : m < 0.95 ? `one in ${A.nf(100 * m, m < 0.1 ? 1 : 0)}% of tries` : `about ${A.nf(A.rund(m))}`);
    const gesch = l.some((x) => x.p.art === 'geschaetzt');
    return `${plan.vorrat ? `<div class="seg" role="group" aria-label="Amounts"><button data-tu="vorrat" data-v="0" aria-pressed="${!vr}">On average</button><button data-tu="vorrat" data-v="1" aria-pressed="${!!vr}">Enough for 9 of 10 tries</button></div>` : ''}${vr ? `<p>With all of this you will probably not have to buy anything again: <b>${geld(vr.kosten)}</b> in total. Most tries use much less, and you can sell what is left over.</p>` : ''}
      <div class="liste"><div class="posten">${A.basisBild(P.b, 40)}<span class="zt"><b>${esc(G.basisName(P.b))}, white</b><small>Item level ${P.ilvl} · ${vr ? A.nf(basen) : `about ${A.nf(A.rund(basen))}`} at ${geld(P.basisPreis)}</small></span><span class="betrag">${geld(basen * P.basisPreis)}</span></div>
      ${l.map((x) => `<div class="posten"><button class="zeile" data-tu="waehrung" data-n="${esc(x.n)}">${A.wBild(x.n, 40)}<span class="zt"><b>${esc(nm(x.n))}</b><small>${stueck(x.m)}${x.m < 0.95 ? '' : ` at ${geld(x.p.ex)}`}${x.p.art === 'geschaetzt' ? ' (estimated price)' : ''}</small></span><span class="betrag">${geld(x.m * x.p.ex)}</span></button><button class="rund" data-tu="ohne" data-n="${esc(x.n)}" aria-label="Calculate without ${esc(nm(x.n))}">${ic.zu}</button></div>`).join('')}</div>
      <p class="klein">The cross recalculates the plan without this currency.${gesch ? ' For some currencies only a rough price is known.' : ''} <button class="link" data-tu="preise">Adjust prices</button></p>${gesperrteHtml()}`;
  }

  /** Was nach den Wunsch-Mods noch sinnvoll ist. */
  function abschluss(p, max) {
    const k = C.basen[p.b][2], c = G.chip, l = [], frei = max.p + max.s - p.w.length;
    if (!R.NUR_MAGISCH.has(k) && frei > 0) l.push(`Still free slots? ${c('Exalted Orb')} fills them. What you get is random, but your target mods stay.`);
    if (R.ZAUBERWAFFEN.has(k)) l.push(`Quality to 20% with ${c("Arcanist's Etcher")}.`);
    else if (R.istWaffe(k)) l.push(`Quality to 20% with ${c("Blacksmith's Whetstone")}.`);
    else if (R.istRuestung(k)) l.push(`Quality to 20% with ${c("Armourer's Scrap")}.`);
    else if (k === 'LifeFlask' || k === 'ManaFlask') l.push(`Quality to 20% with ${c("Glassblower's Bauble")}.`);
    else if (k === 'Ring' || k === 'Amulet') l.push('Quality with the catalyst that fits your most important mods, for example ' + c('Flesh Catalyst') + ' for life.');
    if (R.maxFassungen(k)) l.push(`${c("Artificer's Orb")} adds a socket (here at most ${R.maxFassungen(k)}). A rune in it is a cheap way to make up for missing resistances or damage.`);
    if (k === 'Amulet') l.push('Anointing: three liquid emotions give the amulet a notable passive of your choice.');
    l.push(`${c('Divine Orb')} only rerolls the numbers. Worth it if an important value is at the very bottom.`);
    if (!R.NUR_MAGISCH.has(k)) l.push(`${c('Vaal Orb')} is a gamble and works only once. After that, nothing can be changed any more.`);
    return l;
  }

  function merkeProjekt() {
    const l = A.speicher.lies('projekte', []), o = Object.assign(packe(P), { kosten: P.plan && P.plan.moeglich ? P.plan.probe.mittel : 0 }), gleich = (x) => x.b === o.b && JSON.stringify(x.w) === JSON.stringify(o.w) && x.ilvl === o.ilvl;
    A.speicher.schreib('projekte', [o].concat(l.filter((x) => !gleich(x))).slice(0, 40));
  }

  /* ---------------------------------------------------------------- Sparen: Varianten durchrechnen */
  let vorschlaege = [];
  async function sparen(art) {
    const p = P, el = $('#sparen'), faelle = [], info = [], basis = p.plan.probe.mittel, meins = lauf;
    if (art === 'mods') p.w.forEach((x, n) => {
      const s = stufeVon(x), tiefer = x.f.stufen.filter((y) => y.q === s.q && y.l < s.l)[0], ersetzt = (y) => p.w.map((z, m) => (m === n ? y : z));
      if (tiefer) { const w = ersetzt({ f: x.f, i: tiefer.i }); faelle.push({ ziele: w.map(zielVon) }); info.push({ w, text: `“${G.kurzname(x.f)}” from T${tiefer.t} on` }); }
      if (p.w.length > 1) { const w = p.w.filter((_, m) => m !== n); faelle.push({ ziele: w.map(zielVon) }); info.push({ w, text: `Without “${G.kurzname(x.f)}”` }); }
    });
    else {
      const min = Math.max(1, ...p.w.map((x) => C.mods[x.i][R.LVL]));
      const l = [...new Set([min, 45, 55, 60, 65, 70, 75, 78, 80, 82, 84])].filter((n) => n >= min && n !== p.ilvl).sort((a, b) => a - b).slice(0, 8);
      for (const n of l) { faelle.push({ ilvl: n }); info.push({ ilvl: n, text: `Base with item level ${n}` }); }
    }
    if (!faelle.length) { el.innerHTML = '<p class="leerh">There is nothing to loosen here.</p>'; return; }
    el.innerHTML = '<div class="rechnet"><progress max="100" value="2" aria-label="Progress"></progress></div>';
    try {
      await sichere();
      const r = await A.rechne('kosten', Object.assign(auftrag(p), { faelle }), (f) => { const b = $('progress', el); if (b) b.value = 2 + 98 * f; });
      if (meins !== lauf || P !== p || !el.isConnected) return;
      vorschlaege = info.map((x, n) => Object.assign(x, { k: r[n] })).filter((x) => x.k).sort((a, b) => a.k.mittel - b.k.mittel);
      const lohnt = vorschlaege.filter((x) => x.k.mittel < basis * 0.97);
      vorschlaege = lohnt;
      el.innerHTML = lohnt.length ? `<div class="liste">${lohnt.map((x, n) => `<div class="posten"><span class="zt"><b>${esc(x.text)}</b><small>${geld(x.k.mittel)}, that is ${geld(basis - x.k.mittel)} less</small></span><button class="knopf" data-tu="uebernimm" data-n="${n}">Apply</button></div>`).join('')}</div>` : `<p class="leerh">${art === 'mods' ? 'Loosening saves almost nothing here.' : `Item level ${p.ilvl} is already the cheapest choice.`}</p>`;
    } catch (e) { if (el.isConnected) el.innerHTML = `<p class="fehler">${ic.achtung}Cancelled.</p>`; }
  }

  W.POE2C = {
    P: () => P, sichere, auftrag, planInWorten, vorhaben: (b, ilvl, w) => Object.assign(neuesVorhaben(b), { ilvl, w }),
    /** Ein gepacktes Vorhaben öffnen und gleich rechnen. false, wenn es nicht mehr zu den Spieldaten passt. */
    oeffne(o) { const p = entpacke(o); if (!p) return false; gleich = true; W.POE2C.starte(p.b, p.w, p.ilvl); return true; },
    themen, pool, hoechst, stufeVon, stufenText, wunschName, abWert, abschluss, folge, punkte, packe, entpacke, planFuerText, schluessel, ohneNamen,
    /** Einen vorhandenen Gegenstand als Ausgangspunkt für die schon gewählten Wünsche nehmen. */
    nimmStart(b, ilvl, start) {
      const w = P.w;
      P = Object.assign(neuesVorhaben(b), { ilvl, basisPreis: P.basisPreis, sperre: P.sperre, start, plan: P.plan, schl: P.schl, preisStand: P.preisStand, w, fuer: P.fuer });
      const zuHoch = w.filter((x) => C.mods[x.i][R.LVL] > ilvl);
      if (zuHoch.length) { for (const x of zuHoch) { const s = x.f.stufen.find((y) => y.l <= ilvl); if (s) x.i = s.i; } P.w = w.filter((x) => C.mods[x.i][R.LVL] <= ilvl); A.meldung(`Tier adjusted: your item only has item level ${ilvl}.`); }
      merke(); A.speicher.schreib('begleiter', null); gleich = true; A.vergissLage('bauen'); A.gehe('bauen');
    },
    /** Von außen (Nachschlagen, Simulator, Gegenstand prüfen, Builds) mit einer Basis und Wünschen loslegen. Mit fuer (siehe packe) wird gleich gerechnet. */
    starte(b, w, ilvl, start, fuer) { P = neuesVorhaben(b); if (ilvl) P.ilvl = ilvl; P.start = start || null; P.fuer = fuer || null; if (fuer) gleich = true; P.w = (w || []).filter((x) => C.mods[x.i][R.LVL] <= P.ilvl); merke(); A.speicher.schreib('begleiter', null); A.vergissLage('bauen'); A.gehe('bauen'); },
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
