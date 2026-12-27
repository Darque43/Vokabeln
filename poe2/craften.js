/* PoE2 Schmiede – Craften: Gegenstandsart, Basis und Wunsch-Mods wählen, Weg berechnen, Ergebnis zeigen.
   Das schrittweise Begleiten steht in begleiter.js. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, H = W.POE2H, T = W.POE2T, F = W.POE2F, { C, R, $, $$, esc, br, ic, nm, pz, geld } = A;

  /* ---------------------------------------------------------------- Vorhaben: Basis + Wunsch-Mods
     w = [{ f: Mod-Art, i: Mod der schlechtesten erlaubten Stufe }]
     start = { name, it: Gegenstand der Regel-Engine }, wenn es von einem vorhandenen Gegenstand aus losgeht */
  const packeStart = (s) => (s ? { name: s.name, it: G.sichern(s.it) } : null);
  const entpackeStart = (o, b) => { const it = o && G.laden(o.it, b); return it ? { name: o.name, it } : null; };
  const packe = (p) => ({ b: C.basen[p.b][0], ilvl: p.ilvl, w: p.w.map((x) => ({ id: C.mods[x.i][R.ID], art: x.f.art })), basisPreis: p.basisPreis, sperre: [...p.sperre], start: packeStart(p.start) });
  function entpacke(o) {
    if (!o || !A.bNr.has(o.b)) return null;
    const p = neuesVorhaben(A.bNr.get(o.b));
    p.ilvl = o.ilvl || 82; p.sperre = new Set(o.sperre || []);
    if (o.basisPreis !== undefined) p.basisPreis = o.basisPreis;
    for (const x of o.w || []) for (const f of R.familien(C.basen[p.b][4])) { const s = f.art === x.art && f.stufen.find((y) => C.mods[y.i][R.ID] === x.id); if (s) { p.w.push({ f, i: s.i }); break; } }
    p.start = entpackeStart(o.start, p.b);
    return p;
  }
  const neuesVorhaben = (b) => ({ b, ilvl: 82, w: [], basisPreis: A.D.preise.basis, sperre: new Set(), start: null, plan: null, schl: '' });
  const pool = (p) => C.basen[p.b][4];
  const hoechst = (p, r) => R.hoechst(R.neu(p.b, p.ilvl), r || (R.NUR_MAGISCH.has(C.basen[p.b][2]) ? 1 : 2));
  const themen = (p) => { const x = p.w.find((y) => y.f.quelle === 'rune'); return x ? x.f.themen[0] : ''; };
  const zielVon = (x) => ({ fam: x.f.fam, art: x.f.art, min: C.mods[x.i][R.LVL], kurz: G.kurzname(x.f) });
  const auftrag = (p, w) => ({ b: p.b, ilvl: p.ilvl, basisPreis: p.basisPreis, klick: A.einst.klick, sperre: [...p.sperre], preise: A.preise.eigene(), themen: themen(p), ziele: (w || p.w).map(zielVon) });
  const schluessel = (p) => JSON.stringify(auftrag(p));

  const DATEN = C.version + ' ' + C.stand; // ein Plan gilt nur für die Spieldaten, mit denen er gerechnet wurde
  let P = null;
  let imRechner = ''; // für welches Vorhaben der Rechner gerade den Plan bereithält
  const merke = () => A.speicher.schreib('bau', P ? packe(P) : null);
  function hole() {
    P = entpacke(A.speicher.lies('bau', null)); imRechner = '';
    const g = P && A.speicher.lies('plan', null);
    if (g && g.schl === schluessel(P) && g.daten === DATEN) { P.plan = g.plan; P.schl = g.schl; P.preisStand = g.stand; }
  }
  hole();
  A.beiFremd(['bau', 'plan', 'einst', 'preise'], () => { if (laeuft) { A.rechne.halt(); lauf++; laeuft = false; } hole(); });

  const stufeVon = (x) => x.f.stufen.find((s) => s.i === x.i);
  const stufenText = (x) => { const s = stufeVon(x), besser = x.f.stufen.some((y) => y.l > s.l || (y.l === s.l && y.i !== s.i)); return s.t > 0 && x.f.stufen.filter((y) => y.q === s.q).length > 1 ? `T${s.t}${besser ? ' oder besser' : ''}` : besser ? 'oder besser' : ''; };
  const wunschName = (x) => `${G.kurzname(x.f)}${stufenText(x) ? ' (' + stufenText(x) + ')' : ''}`;

  /** Plan im Rechner bereitstellen (nach Neuladen oder Abbruch kennt er ihn nicht mehr). */
  async function sichere(melde) {
    const p = P, s = schluessel(p);
    if (imRechner === s && p.plan) return p.plan;
    const plan = await A.rechne('plane', auftrag(p), melde);
    imRechner = s; p.plan = plan; p.schl = s; p.preisStand = A.D.preise.stand;
    if (p === P) A.speicher.schreib('plan', { schl: s, plan, stand: p.preisStand, daten: DATEN });
    return plan;
  }

  $('#v-craften').addEventListener('input', (e) => { if (e.target.id === 'f-budget') budget(); });

  /* ---------------------------------------------------------------- Startseite: Wunsch in Worten */
  let wunsch = '', wunschUhr = 0;
  const wName = (x) => (A.einst.sprache === 'en' ? G.kurzname({ en: x.en[0], de: '' }, 'en') : T.KURZ[x.en[0]] || x.text);
  /** So steht das Wort im Feld („Lauftempo“ statt „lauftempo“). */
  const wieGetippt = (w) => wunsch.split(/[\s,;.:!?()„“"]+/).find((x) => F.bereite(x).trim() === w) || w;
  const liesWunsch = () => F.lies(wunsch, A.einst.ruestung);
  /** Ab welchem Wert zählt der Mod? „Leben ab 80 (T3)“ sagt mehr als „T3 oder besser“. */
  function abWert(x) {
    const s = stufeVon(x), n = G.kurzname(x.f), m = C.mods[x.i][R.TEN].match(/^[+]?(?:\((\d+(?:\.\d+)?)[-–][\d.]+\)|(\d+(?:\.\d+)?))(%?)(?! to \(?\d)/), t = s.t > 0 && x.f.stufen.filter((y) => y.q === s.q).length > 1 ? ` (T${s.t})` : '';
    if (!m) return wunschName(x);
    const w = A.nf(+(m[1] || m[2]));
    return (n[0] === '+' ? `+${w} ${n.slice(1)}` : `${n.replace(/ in %$/, '')} ab ${w}${m[3] ? ' %' : ''}`) + t;
  }
  function wunschHtml(fertig) {
    const x = liesWunsch();
    if (!x) return '<p class="unter">Schreib oder diktiere, was du willst. Oder wähle unten die Gegenstandsart. Dann steht hier der günstigste Weg, Schritt für Schritt.</p>';
    const offen = x.offen.filter((y, n) => fertig || n < x.offen.length - 1 || /[\s,.]$/.test(wunsch)).map((y) => `„${esc(wieGetippt(y))}“`), l = [];
    if (x.ungespielt) return `<p class="unter">${esc(A.klasse(x.k))} sind in Version 1.0 noch nicht im Spiel.</p>`;
    if (!x.k && !x.verstanden) return fertig ? `<p class="unter">Das verstehe ich nicht. Schreib es zum Beispiel so: Stiefel mit Lauftempo, Leben und zwei Widerständen.</p><button type="button" class="knopf" data-tu="wsuche">${ic.lupe}Im Nachschlagen suchen</button>` : '';
    if (!x.k) return `<p class="unter">${x.vorschlaege.length ? 'Auf welchem Gegenstand?' : 'Alles zusammen passt auf keinen Gegenstand.'}</p><div class="chips">${x.vorschlaege.map((k) => `<button type="button" data-tu="wart" data-k="${esc(k)}">${G.einzahl(k)}</button>`).join('')}</div>`;
    if (offen.length) l.push(`Nicht verstanden: ${offen.slice(0, 4).join(', ')}.`);
    for (const y of x.fehlt) l.push(`${esc(wName(y))} gibt es hier nicht${y.wo.length && y.wo.length < 9 ? `, nur auf: ${y.wo.map((k) => G.einzahl(k)).join(', ')}` : ''}.`);
    for (const y of x.zuviel) l.push(y.grund === 'voll' ? `Kein Platz mehr für: ${esc(y.en ? wName(y) : wieGetippt(y.text))}.` : `${esc(wieGetippt(y.text))} braucht ein höheres Itemlevel.`);
    for (const y of x.knapp) l.push(`${esc(G.kurzname(y.f))}: Mehr als ${A.nf(y.hoechstens)} geht hier nicht.`);
    return `${x.arten.length ? `<div class="chips" role="group" aria-label="Rüstungsart">${x.arten.map((y) => `<button type="button" data-tu="war" data-a="${y}" aria-pressed="${y === x.ar}">${G.AR[y]}</button>`).join('')}</div>` : ''}
      <button type="button" class="zeile kartezeile" data-tu="wauf">${A.basisBild(x.b, 52)}<span class="zt"><b>${esc(G.basisName(x.b))}</b><small>${x.w.length ? x.w.map((y) => esc(abWert(y))).join(', ') : 'noch keine Wunsch-Mods'}${x.ilvl === 82 ? '' : ` · Itemlevel ${x.ilvl}`}</small></span><i class="pf">${ic.rechts}</i></button>
      ${l.map((y) => `<p class="hinweis">${y}</p>`).join('')}<button class="haupt">${x.w.length ? 'Günstigsten Weg berechnen' : 'Mods wählen'}</button>`;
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
      <h1>Was willst du craften?</h1>
      <form id="wunsch"><label class="suchfeld gross">${ic.stift}<textarea rows="1" enterkeyhint="go" maxlength="240" placeholder="Ring mit Leben und Feuerwiderstand" aria-label="Dein Wunsch in Worten" autocomplete="off">${esc(wunsch)}</textarea></label><div id="wunsch-da" aria-live="polite">${wunschHtml(true)}</div></form>
      <button class="zeile kartezeile" data-tu="gpruefen"><span class="bbild">${ic.liste}</span><span class="zt"><b>Gegenstand prüfen</b><small>Text aus dem Spiel einfügen: Wie gut ist er, und was geht noch?</small></span><i class="pf">${ic.rechts}</i></button>
      ${P ? `<button class="zeile kartezeile" data-tu="weiter">${A.basisBild(P.b, 52)}<span class="zt"><small>${lauf ? 'Begleitung läuft' : 'Zuletzt bearbeitet'}</small><b>${esc(G.basisName(P.b))}</b><small>${P.w.length ? P.w.map((x) => esc(G.kurzname(x.f))).join(', ') : 'noch keine Wunsch-Mods'}</small></span><i class="pf">${ic.rechts}</i></button>` : ''}
      ${G.artKacheln()}
      ${l.length ? `<h2>Gemerkt</h2><div class="liste">${l.map((x, n) => { const p = entpacke(x); return p ? `<div class="posten"><button class="zeile" data-tu="projekt" data-n="${n}">${A.basisBild(p.b, 44)}<span class="zt"><b>${esc(G.basisName(p.b))}</b><small>${p.w.map((y) => esc(wunschName(y))).join(', ')}</small>${x.kosten ? `<small>im Schnitt ${geld(x.kosten)}</small>` : ''}</span></button><button class="rund" data-tu="vergiss" data-n="${n}" aria-label="Löschen">${ic.weg}</button></div>` : ''; }).join('')}</div>` : ''}
      <p class="klein">Äxte, Klauen und Flegel stehen schon in den Spieldaten, sind in Version 1.0 aber noch nicht im Spiel. Deshalb fehlen sie hier.</p>
    </div>`;
    wunschHoehe();
  });
  A.tippt($('#v-craften'), {
    weiter() { A.gehe(A.speicher.lies('begleiter', null) ? 'begleiter' : 'bauen'); },
    wauf() { wunschLos(false); }, war(z) { A.setze('ruestung', z.dataset.a); zeigeWunsch(true); }, wsuche() { W.POE2N.suche(wunsch.trim()); },
    wart(z) { const i = $('#wunsch textarea'); wunsch = i.value = `${G.einzahl(z.dataset.k).replace(/&shy;/g, '')} mit ${wunsch.trim()}`; wunschHoehe(); zeigeWunsch(true); },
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
      A.sheet({ titel: 'Was steht auf deinem Gegenstand?', bei(e, f) {
        e.innerHTML = `<div class="liste"><button class="zeile" data-tu="text"><span class="bbild">${ic.liste}</span><span class="zt"><b>Text aus dem Spiel einfügen</b><small>Am genauesten: Die App erkennt alle Mods selbst</small></span><i class="pf">${ic.rechts}</i></button><button class="zeile" data-tu="hand"><span class="bbild">${ic.stift}</span><span class="zt"><b>Von Hand angeben</b><small>Kurz ankreuzen, was schon drauf ist</small></span><i class="pf">${ic.rechts}</i></button></div>`;
        A.tippt(e, { text() { f.zu(); A.vergissLage('pruefen'); A.gehe('pruefen'); }, hand() { f.zu(); W.POE2B.starte(true); } });
      } });
    },
    startWeg() { P.start = null; merke(); zeichne(); }, vonHier() { W.POE2B.starte(false, hierDa().stand); }, neueBasis() { W.POE2B.starte(false); },
    ueben() { W.POE2U.starte(P.b, P.ilvl, themen(P), P.start && P.start.it); },
    merken(z) { merkeProjekt(); z.innerHTML = ic.sternvoll + 'Gemerkt'; z.disabled = true; A.meldung('Gemerkt. Du findest es auf der Startseite unter „Gemerkt“.'); },
    ohne(z) { P.sperre.add(z.dataset.n); merke(); rechneWeg(); },
    doch(z) { P.sperre.delete(z.dataset.n); merke(); rechneWeg(); },
    klick(z) { A.setze('klick', +z.dataset.v); rechneWeg(); },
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
        P = Object.assign(neuesVorhaben(b), { ilvl: alt.ilvl, basisPreis: alt.basisPreis, sperre: alt.sperre, start: null });
        for (const x of w) { const f = R.familien(pool(P)).find((y) => y.art === x.f.art && y.en === x.f.en), s = f && (f.stufen.find((y) => y.i === x.i) || f.stufen.find((y) => y.t === stufeVon(x).t) || f.stufen[0]); if (s) P.w.push({ f, i: s.i }); else verloren.push(G.kurzname(x.f)); }
        if (verloren.length) A.meldung(`Auf dieser Basis gibt es nicht: ${verloren.join(', ')}`);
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
    if (zuHoch.length) A.meldung(`Stufe angepasst: ${zuHoch.map((x) => G.kurzname(x.f)).join(', ')} braucht ein höheres Itemlevel.`);
    geaendert();
  }
  function geaendert() { merke(); A.speicher.schreib('begleiter', null); zeichne(); }

  const nurGemacht = (x) => ['essenz', 'legierung', 'emotion'].includes(stufeVon(x).q), nurEntweiht = (x) => ['entweiht', 'riss'].includes(stufeVon(x).q);
  /** Warum geht dieser Mod nicht zu den anderen Wünschen dazu? */
  function gesperrt(f, ausser) {
    const andere = P.w.filter((_, n) => n !== ausser);
    if (andere.some((x) => x.f.schl === f.schl)) return 'schon gewählt';
    const g = andere.find((x) => x.f.gruppen.some((y) => f.gruppen.includes(y)));
    if (g) return `geht nicht zusammen mit „${G.kurzname(g.f)}“`;
    if (['essenz', 'legierung', 'emotion'].includes(f.quelle)) { const x = andere.find(nurGemacht); if (x) return `nur ein hergestellter Mod möglich – das ist schon „${G.kurzname(x.f)}“`; }
    if (['entweiht', 'riss'].includes(f.quelle)) { const x = andere.find(nurEntweiht); if (x) return `nur ein entweihter Mod möglich – das ist schon „${G.kurzname(x.f)}“`; }
    if (f.quelle === 'blut' && andere.some((x) => x.f.quelle === 'blut')) return 'nur ein Blutmal möglich';
    if (f.quelle === 'rune') { const x = andere.find((y) => y.f.quelle === 'rune' && !y.f.themen.some((t) => f.themen.includes(t))); if (x) return 'braucht eine andere Themen-Rune'; }
    return '';
  }

  function modWahl(art, nr) {
    const jetzt = nr === undefined ? null : P.w[nr];
    A.sheet({ titel: art === 'p' ? 'Präfix wählen' : 'Suffix wählen', bei(el, f) {
      G.modListe(el, {
        pool: pool(P), ilvl: P.ilvl, art, themen: themen(P), offen: jetzt ? jetzt.f.schl : '', gewaehlt: jetzt ? jetzt.i : -1,
        vortext: '<p class="unter">Tippe einen Mod an und wähle die schlechteste Stufe, die dir noch reicht. Bessere zählen automatisch mit.</p>',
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
    return `<div class="wunsch"><button class="wtext" data-tu="aendern" data-n="${n}"><b class="t">${G.stufe(s)}</b><span class="zt"><span>${br(A.modText(x.i))}</span><small>${[stufenText(x), q ? pz(q) + ' je Wurf' : G.QUELLE[s.q], s.gar.length ? s.gar.map((y) => esc(nm(y))).join(', ') : ''].filter(Boolean).join(' · ')}</small></span></button><button class="rund" data-tu="weg" data-n="${n}" aria-label="${esc(G.kurzname(x.f))} entfernen">${ic.zu}</button></div>`;
  }
  function seiteHtml(art) {
    const m = hoechst(P)[art], l = P.w.map((x, n) => [x, n]).filter(([x]) => x.f.art === art);
    return `<section class="seite"><h2>${art === 'p' ? 'Präfixe' : 'Suffixe'}<small>${l.length} von ${m}</small></h2>${l.map(([x, n]) => wunschZeile(x, n)).join('')}${l.length < m ? `<button class="dazu" data-tu="dazu" data-a="${art}">${ic.plus}${art === 'p' ? 'Präfix' : 'Suffix'} wählen</button>` : ''}</section>`;
  }
  /** Von einem vorhandenen Gegenstand aus: Was ist schon drauf, und was davon zählt? */
  function startHtml() {
    const s = P.start;
    if (!s) return '';
    const zaehlt = (m) => { const x = P.w.find((y) => y.f.stufen.some((z) => z.i === m.i)); return !x ? '' : x.f.stufen.find((z) => z.i === m.i).l >= C.mods[x.i][R.LVL] ? 'gut' : 'knapp'; };
    return `<section class="seite"><h2>Dein Gegenstand<small>${s.it.r === 1 ? 'Blau' : 'Gelb'}, ${s.it.mods.length} ${s.it.mods.length === 1 ? 'Mod' : 'Mods'}</small></h2>${s.it.mods.map((m) => { const g = zaehlt(m); return `<p class="mod ${g}">${g === 'gut' ? ic.ja : ''}<span>${br(R.textMitWert(m, A.einst.sprache))}</span>${g === 'knapp' ? '<small>zu niedrige Stufe</small>' : ''}</p>`; }).join('')}<p class="hinweis">Der Weg fängt bei diesem Gegenstand an. <button class="link" data-tu="startWeg">Doch mit neuer Basis</button></p></section><h2>Das soll am Ende drauf sein</h2>`;
  }
  function editorHtml() {
    const x = C.basen[P.b], i = G.implizit(P.b), v = passendeVorlagen(P.b), th = themen(P);
    return `<button class="zurueck" data-tu="zurueck">${ic.links}Andere Gegenstandsart</button>
      <article class="item ${R.NUR_MAGISCH.has(x[2]) ? 'r1' : 'r2'}">
        <header class="ikopf"><span class="ibild">${A.basisBild(P.b, 84)}</span><div><h1>${esc(G.basisName(P.b))}</h1><p>${esc(A.danach(x[0], x[1]))}</p><button class="knopf" data-tu="basis">Andere Basis</button></div></header>
        <p class="iwerte">${G.basisWerte(P.b).map((t) => `<span>${esc(t)}</span>`).join('')}</p>${i ? `<p class="iimp">${br(i)}</p>` : ''}
        <div class="iform">
          <div class="feld"><label for="f-ilvl">Itemlevel</label><span class="stepper"><button data-tu="ilvl" data-d="-1" aria-label="Itemlevel verringern">${ic.minus}</button><input id="f-ilvl" type="text" inputmode="numeric" value="${P.ilvl}"><button data-tu="ilvl" data-d="1" aria-label="Itemlevel erhöhen">${ic.plus}</button></span></div>
          <div class="feld"><label for="f-preis">Weiße Basis kostet</label><span class="mitex"><input id="f-preis" type="text" inputmode="decimal" value="${A.nf(P.basisPreis, 2)}"><i>ex</i></span></div>
        </div>
        ${H.link(H.basis(P.b, P.ilvl), 'Weiße Basis im Handel suchen', 'link raus')}
        ${startHtml()}
        ${seiteHtml('p')}${seiteHtml('s')}
        ${th ? `<p class="hinweis">Vor dem Craften ${G.chip(G.THEMA[th])} in eine Fassung setzen.</p>` : ''}
      </article>
      ${v.length ? `<details class="vorlagen"${P.w.length ? '' : ' open'}><summary>Beliebte Kombinationen${ic.runter}</summary><div class="liste">${v.map((y) => `<button class="zeile" data-tu="vorlage" data-n="${y.n}"><span class="zt"><b>${esc(y.v.t)}</b><small>${y.w.map((z) => esc(wunschName(z))).join(', ')}</small></span><i class="pf">${ic.plus}</i></button>`).join('')}</div></details>` : ''}`;
  }

  function zeichne() {
    const el = $('#v-craften');
    if (!P) { A.gehe('craften'); return; }
    const frisch = P.plan && P.schl === schluessel(P);
    el.innerHTML = `<div class="werk"><div class="editor">${editorHtml()}<div class="leiste"${frisch || !P.w.length ? ' hidden' : ''}><button class="haupt" data-tu="rechne">${P.plan ? 'Weg neu berechnen' : 'Günstigsten Weg berechnen'}</button></div></div><div id="ergebnis" aria-live="polite">${frisch ? ergebnisHtml() : P.w.length ? '' : `<p class="leerh">${P.plan ? '' : 'Wähle mindestens einen Wunsch-Mod oder eine beliebte Kombination.'}</p>`}</div></div>`;
    $('#f-ilvl', el).addEventListener('change', (e) => setzeIlvl(parseInt(e.target.value, 10)));
    if (frisch) vonHier();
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
    laeuft = true;
    A.speicher.schreib('begleiter', null);
    $('.leiste', $('#v-craften')).hidden = true;
    const ziel = $('#ergebnis');
    ziel.innerHTML = `<div class="rechnet"><p><b>Ich rechne alle Wege durch …</b></p><progress max="100" value="2" aria-label="Fortschritt"></progress><button class="knopf" data-tu="halt">Abbrechen</button></div>`;
    A.rolle(ziel);
    try {
      await sichere((f) => { const b = $('progress', ziel); if (meins === lauf && b) b.value = 2 + 98 * f; });
      if (meins !== lauf || P !== p) return;
      if (A.jetzt() === 'bauen') { zeichne(); A.rolle($('#ergebnis')); }
    } catch (e) {
      if (meins !== lauf) return;
      ziel.innerHTML = `<p class="fehler">${ic.achtung}Das hat nicht geklappt: ${esc(e.message.split('\n')[0])}</p><button class="knopf" data-tu="rechne">Noch einmal versuchen</button>`;
    } finally { if (meins === lauf) laeuft = false; }
  }
  let laeuft = false;

  /* ---------------------------------------------------------------- Ergebnis */
  const punkte = (k, n) => `<span class="punkte" aria-hidden="true">${Array.from({ length: n }, (_, x) => `<i${x < k ? ' class="an"' : ''}></i>`).join('')}</span>`;
  const etappenTitel = (g, n) => (g.schl === 'N' ? 'Weiße Basis' : `${g.art === 'M' ? 'Blau' : 'Gelb'}, ${g.k ? `${g.k} von ${n} Wunsch-Mods` : 'noch kein Wunsch-Mod'}`);
  /** Was ein Schritt bringt; `da` = so viele Wunsch-Mods sind schon drauf. */
  function folge(r, da) {
    if (!r.a) return '';
    const l = [];
    if (r.fertig > 0.995) l.push('Damit ist er fertig.');
    else if (r.fertig > 0.004) l.push(`${pz(r.fertig)} Chance, dass er damit fertig ist`);
    if (r.hoch - r.fertig > 0.004) l.push(r.hoch > 0.995 ? 'Bringt sicher einen Wunsch-Mod' : `${pz(r.hoch)} Chance auf ${da ? 'einen weiteren' : P.w.length > 1 ? 'einen' : 'den'} Wunsch-Mod`);
    if (r.runter > 0.004) l.push(`${pz(r.runter)} Risiko, einen zu verlieren`);
    if (!l.length && r.a.typ !== 'LICHT') l.push('Schafft Platz, bringt selbst noch keinen Wunsch-Mod');
    return l.length ? `<p class="folge">${l.join(' · ')}</p>` : '';
  }
  const planFuerText = () => ({ ziele: P.plan.ziele.map((z, n) => Object.assign({}, z, { text: G.kurzname(P.w[n].f) })) });

  function etappeHtml(g, plan, pt) {
    return `<li class="etappe"><h3>${etappenTitel(g, plan.ziele.length)}${g.schl === 'N' ? '' : punkte(g.k, plan.ziele.length)}</h3>${g.regeln.map((r) => `<div class="regel">${r.wenn.length ? `<p class="wenn">Wenn ${r.wenn.map(esc).join(' <i>und</i> ')}:</p>` : g.regeln.length > 1 ? '<p class="wenn">Sonst:</p>' : ''}${G.aktionHtml(r.a, pt)}${folge(r, g.k)}</div>`).join('')}</li>`;
  }
  /** Der häufigste Weg als Bilderkette. */
  function kette(plan) {
    const l = [];
    for (const g of plan.etappen) {
      if (g.besuche < 0.35) continue;
      const r = g.regeln.filter((x) => x.a).sort((x, y) => y.mal - x.mal)[0];
      if (r && !(l.length && l[l.length - 1].w === r.a.w)) l.push(r.a);
    }
    return l.length > 1 ? `<div class="kette" role="img" aria-label="Hauptweg: ${esc(l.map((a) => nm(a.w)).join(', dann '))}">${l.map((a) => `<span>${A.wBild(a.w, 40)}</span>`).join(`<i>${ic.rechts}</i>`)}<i>${ic.rechts}</i><span class="ziel">${ic.ja}</span></div>` : '';
  }
  function streifen(pr) {
    const ende = pr.q90 * 1.08, x = (v) => Math.min(100, 100 * v / ende).toFixed(1);
    return `<div class="streifen" role="img" aria-label="Die Hälfte der Versuche kostet höchstens ${geld(pr.median)}, neun von zehn höchstens ${geld(pr.q90)}."><div class="bahn"><i class="kern" style="left:${x(pr.q25)}%;width:${(x(pr.q75) - x(pr.q25)).toFixed(1)}%"></i><i class="strich" style="left:${x(pr.median)}%"></i><i class="strich" style="left:${x(pr.q90)}%"></i></div>
      <div class="marken"><span style="left:${Math.min(62, Math.max(12, x(pr.median)))}%"><b>${geld(pr.median)}</b>Hälfte der Versuche</span><span class="r"><b>${geld(pr.q90)}</b>9 von 10</span></div></div>`;
  }

  /* Budget: Bei wie vielen von 100 Versuchen reicht das Geld? verteilung = Kosten bei 0, 1, 2 … 100 % der Versuche. */
  const reicht = (v, ex) => { let n = 0; while (n < 100 && v[n + 1] <= ex) n++; return ex < v[0] ? 0 : ex >= v[100] ? 100 : n + (v[n + 1] > v[n] ? (ex - v[n]) / (v[n + 1] - v[n]) : 0); };
  function budgetText(pr, b) {
    if (!(b.n > 0)) return 'Trag etwas ein, dann siehst du, wie oft es reicht.';
    const x = reicht(pr.verteilung, b.n * (b.div ? A.preise.divine() : 1)), n = Math.round(x);
    return n < 1 ? '<b>Reicht so gut wie nie.</b>' : n > 98 ? '<b>Reicht fast immer.</b>' : `<b>Reicht bei etwa ${n} von 100 Versuchen.</b>`;
  }
  function budgetHtml(pr) {
    if (!pr.verteilung) return '';
    const b = A.speicher.lies('budget', { n: 0, div: pr.mittel >= A.preise.divine() });
    return `<div class="budget"><div class="feld"><label for="f-budget">Dein Budget</label><span class="mitex"><input id="f-budget" type="text" inputmode="decimal" placeholder="z. B. ${A.nf(A.rund(pr.median / (b.div ? A.preise.divine() : 1)))}" value="${b.n > 0 ? A.nf(b.n, 2) : ''}"><button data-tu="budgetEinheit" aria-label="Einheit wechseln: ${b.div ? 'Göttliche' : 'Erhabene'} Sphären">${b.div ? 'div' : 'ex'}</button></span></div><p id="budget-text" aria-live="polite">${budgetText(pr, b)}</p></div>`;
  }
  function budget(div) {
    const pr = probeJetzt(), el = $('.budget', $('#v-craften')), alt = A.speicher.lies('budget', { n: 0, div: pr.mittel >= A.preise.divine() }), n = A.zahl($('input', el).value);
    A.speicher.schreib('budget', { n: n > 0 ? n : 0, div: div === undefined ? alt.div : div });
    if (div !== undefined) el.outerHTML = budgetHtml(pr); else $('p', el).innerHTML = budgetText(pr, { n, div: alt.div });
  }

  /** Fertig kaufen? Links zur Handelsseite mit genau diesen Wünschen. */
  function kaufHtml(pr) {
    const alle = H.fertig(P.b, P.w), ohne = H.ohne(P.w);
    if (!alle) return '';
    return `<section class="kasten"><h2>Oder fertig kaufen?</h2><p>Gibt es ihn im Handel für weniger als ${geld(pr.mittel)}, kauf ihn lieber. Die Suche ist schon ausgefüllt.</p>
        <div class="knoepfe">${H.ART[C.basen[P.b][2]] ? H.link(alle, `Alle ${esc(A.klasse(C.basen[P.b][2]))}`) + H.link(H.fertig(P.b, P.w, true), 'Nur diese Basis') : H.link(alle, 'Im Handel suchen')}</div>
        <p class="klein">Öffnet pathofexile.com. Kommen dort keine Treffer, melde dich erst an oder nimm einen Filter heraus.${ohne.length ? ` Diesen Mod kennt die Suche nicht: ${ohne.map((x) => esc(G.kurzname(x.f))).join(', ')}.` : ''}</p></section>`;
  }

  /* Von einem vorhandenen Gegenstand aus: erst nach dem Plan rechnen, dann mit einer neuen Basis vergleichen */
  let hier = null; // { schl, r } – letzte Antwort des Rechners
  const hierSchl = () => (P && P.start ? schluessel(P) + JSON.stringify(packeStart(P.start)) : ''), hierDa = () => (hier && hier.schl === hierSchl() ? hier.r : null);
  const probeJetzt = () => { const r = hierDa(); return r && r.probe ? r.probe : P.plan.probe; };
  function vonHierHtml() {
    const r = hierDa(), neu = P.plan.probe.mittel, k = '<h2>Von deinem Gegenstand aus</h2>';
    if (!r) return `${k}<div class="rechnet"><progress aria-label="Ich rechne"></progress></div>`;
    if (r.fertig) return `${k}<p><b>Alle Wunsch-Mods sind schon drauf.</b> Wähle weitere Wünsche oder schau unter „Zum Schluss“, was sich noch lohnt.</p>`;
    if (!r.probe) return `${k}<p><b>Fang lieber mit einer neuen Basis an.</b> So kommst du im Schnitt mit ${geld(neu)} ans Ziel.${r.trotzdem ? ` Bei diesem Gegenstand zu bleiben ${r.trotzdem.wert < neu * 1.05 ? 'ist etwa gleich teuer' : `kostet etwa ${geld(r.trotzdem.wert)}`}, weil fast jeder Schritt auch die guten Mods treffen kann.` : ''}</p><div class="knoepfe"><button class="haupt" data-tu="neueBasis">Mit neuer Basis begleiten</button>${r.trotzdem ? '<button class="knopf" data-tu="vonHier">Trotzdem von hier aus</button>' : ''}</div>`;
    return `${k}<p class="gross">${geld(r.probe.mittel)}</p><p>kostet es im Schnitt noch. Mit einer neuen Basis wären es ${geld(neu)}.${r.probe.basen >= 0.05 ? ` Klappt es damit nicht, brauchst du doch neue Basen, im Schnitt ${A.nf(r.probe.basen, r.probe.basen < 2 ? 1 : 0)}.` : ''}</p>${streifen(r.probe)}${budgetHtml(r.probe)}
      <h3>Als Erstes</h3>${G.aktionHtml(r.akt, planFuerText())}${folge(Object.assign({ a: r.akt }, r.chance), r.treffer)}
      <div class="knoepfe"><button class="haupt" data-tu="vonHier">Von hier aus begleiten</button><button class="knopf" data-tu="ueben">${ic.wuerfel}Erst üben</button></div>`;
  }
  async function vonHier() {
    const p = P, schl = hierSchl();
    if (!schl || hierDa() || !P.plan || !P.plan.moeglich) return;
    try { await sichere(); const r = await A.rechne('vonDort', { it: p.start.it }); if (P !== p || hierSchl() !== schl) return; hier = { schl, r }; const z = $('#von-hier'); if (z) z.innerHTML = vonHierHtml(); } catch (e) { const z = $('#von-hier'); if (z && P === p) z.innerHTML = `<p class="fehler">${ic.achtung}Der Rechner antwortet nicht.</p>`; }
  }

  function ergebnisHtml() {
    const plan = P.plan, max = hoechst(P);
    if (!plan.moeglich) return `<div class="kasten"><h2>Dafür gibt es keinen Weg</h2><p>Mit den erlaubten Währungen lassen sich diese Mods nicht zusammen bekommen. Meistens liegt es daran, dass zwei Wünsche nur als hergestellter oder nur als entweihter Mod kommen – davon ist jeweils nur einer möglich.</p>${gesperrteHtml()}<p>Nimm einen Mod heraus oder wähle eine niedrigere Stufe.</p></div>`;
    const pr = plan.probe, pt = planFuerText(), haupt = plan.etappen.filter((g) => g.besuche >= 0.04), selten = plan.etappen.filter((g) => g.besuche < 0.04), th = themen(P), klicks = Math.max(1, pr.schritte - Math.max(0, pr.basen - 1));
    return `${P.start ? `<section class="kasten preis" id="von-hier" aria-live="polite">${vonHierHtml()}</section>` : ''}
      <section class="kasten preis"><h2>${P.start ? 'Zum Vergleich: mit neuer Basis' : 'So viel kostet es im Schnitt'}</h2><p class="gross">${geld(pr.mittel)}</p>${streifen(pr)}
        ${P.preisStand === A.D.preise.stand ? '' : `<p class="hinweis">Seitdem gibt es neue Preise. <button class="link" data-tu="rechne">Mit den Preisen vom ${A.preise.stand} rechnen</button></p>`}
        <p class="fakten"><span><b>${A.nf(A.rund(pr.basen), 0)}</b> ${A.rund(pr.basen) === 1 ? 'Basis' : 'Basen'}</span><span><b>${A.nf(A.rund(klicks), 0)}</b> Währungen benutzen</span></p>${klicks > 150 ? `<p class="klein">Das sind viele Handgriffe. <button class="link" data-tu="hinpassen">${A.einst.klick < A.KLICK[2][0] ? 'Stufen lockern oder schnelleren Weg rechnen' : 'Mods oder Stufen lockern'}</button></p>` : ''}
        ${P.start ? '' : budgetHtml(pr)}
        <p class="klein">Chancen und Preise sind Schätzwerte. <button class="link" data-tu="artikel" data-id="rechnung">So rechnet die App</button></p>
        <div class="knoepfe">${P.start ? '<button class="knopf" data-tu="neueBasis">Mit neuer Basis begleiten</button>' : `<button class="haupt" data-tu="begleiten">Schritt für Schritt begleiten</button><button class="knopf" data-tu="ueben">${ic.wuerfel}Erst üben</button>`}<button class="knopf" data-tu="merken">${ic.stern}Merken</button></div>
        ${P.start ? '' : '<button class="link" data-tu="vorhanden">Ich habe schon einen angefangenen Gegenstand</button>'}</section>
      ${kaufHtml(pr)}
      <section class="kasten"><h2>So gehst du vor</h2>${kette(plan)}
        <p class="klein">Schau nach jedem Schritt, was jetzt auf deinem Gegenstand steht, und nimm die passende Stelle. In jeder Karte gilt die erste Zeile, die zutrifft.</p>
        <ol class="etappen">${th ? `<li class="etappe"><h3>Vorbereitung</h3><div class="regel">${G.aktionHtml({ typ: '', w: G.THEMA[th], o: [] }, pt)}<p class="folge">In eine Fassung setzen. Nur solange die Rune drin ist, kann der Wunsch-Mod erscheinen.</p></div></li>` : ''}${haupt.map((g) => etappeHtml(g, plan, pt)).join('')}</ol>
        ${selten.length ? `<details><summary>Seltene Zwischenstände${ic.runter}</summary><ol class="etappen">${selten.map((g) => etappeHtml(g, plan, pt)).join('')}</ol></details>` : ''}
        <p class="klein">Das ist die Kurzfassung. Für jeden einzelnen Zwischenstand sagt dir „Schritt für Schritt begleiten“ genau, was jetzt dran ist.</p></section>
      <section class="kasten"><h2>Einkaufsliste</h2>${einkauf(plan)}</section>
      <section class="kasten" id="anpassen"><h2>Weg anpassen</h2><fieldset class="wahlfeld"><legend>Der Plan soll</legend><div class="seg">${A.KLICK.map(([v, t]) => `<button data-tu="klick" data-v="${v}" aria-pressed="${A.einst.klick === v}">${t}</button>`).join('')}</div></fieldset><p>Wo kannst du sparen? Die App rechnet durch, was eine niedrigere Stufe oder ein Mod weniger bringt, und ob ein anderes Itemlevel günstiger ist.</p><div class="knoepfe"><button class="knopf" data-tu="sparen">Mods lockern</button><button class="knopf" data-tu="ilvlSuche">Bestes Itemlevel suchen</button></div><div id="sparen"></div></section>
      <section class="kasten"><h2>Zum Schluss</h2><ul class="wliste">${abschluss(P, max).map((t) => `<li>${t}</li>`).join('')}</ul></section>`;
  }

  const gesperrteHtml = () => (P.sperre.size ? `<p class="gesperrt">Nicht benutzt: ${[...P.sperre].map((n) => `<button class="wchip" data-tu="doch" data-n="${esc(n)}">${A.wBild(n, 26)}<span>${esc(nm(n))}</span>${ic.zu}</button>`).join(' ')}</p>` : '');
  function einkauf(plan) {
    const v = plan.probe.verbrauch, l = Object.keys(v).map((n) => ({ n, m: v[n], p: A.preise.von(n) })).sort((a, b) => b.m * b.p.ex - a.m * a.p.ex), stueck = (m) => (m < 0.95 ? `in ${A.nf(100 * m, m < 0.1 ? 1 : 0)} % der Fälle eine` : `etwa ${A.nf(A.rund(m))} Stück`);
    const gesch = l.some((x) => x.p.art === 'geschaetzt');
    return `<div class="liste"><div class="posten">${A.basisBild(P.b, 40)}<span class="zt"><b>${esc(G.basisName(P.b))}, weiß</b><small>Itemlevel ${P.ilvl} · etwa ${A.nf(A.rund(plan.probe.basen))} Stück zu ${geld(P.basisPreis)}</small></span><span class="betrag">${geld(plan.probe.basen * P.basisPreis)}</span></div>
      ${l.map((x) => `<div class="posten"><button class="zeile" data-tu="waehrung" data-n="${esc(x.n)}">${A.wBild(x.n, 40)}<span class="zt"><b>${esc(nm(x.n))}</b><small>${stueck(x.m)}${x.m < 0.95 ? '' : ` zu ${geld(x.p.ex)}`}${x.p.art === 'geschaetzt' ? ' (Preis geschätzt)' : ''}</small></span><span class="betrag">${geld(x.m * x.p.ex)}</span></button><button class="rund" data-tu="ohne" data-n="${esc(x.n)}" aria-label="Weg ohne ${esc(nm(x.n))} berechnen">${ic.zu}</button></div>`).join('')}</div>
      <p class="klein">Das Kreuz rechnet den Weg ohne diese Währung neu.${gesch ? ' Für manche Währungen ist nur ein grober Preis bekannt.' : ''} <button class="link" data-tu="preise">Preise anpassen</button></p>${gesperrteHtml()}`;
  }

  /** Was nach den Wunsch-Mods noch sinnvoll ist. */
  function abschluss(p, max) {
    const k = C.basen[p.b][2], c = G.chip, l = [], frei = max.p + max.s - p.w.length;
    if (!R.NUR_MAGISCH.has(k) && frei > 0) l.push(`Noch Plätze frei? ${c('Exalted Orb')} füllt sie auf. Was kommt, ist Zufall, aber deine Wunsch-Mods bleiben.`);
    if (R.ZAUBERWAFFEN.has(k)) l.push(`Qualität auf 20 % mit ${c("Arcanist's Etcher")}.`);
    else if (R.istWaffe(k)) l.push(`Qualität auf 20 % mit ${c("Blacksmith's Whetstone")}.`);
    else if (R.istRuestung(k)) l.push(`Qualität auf 20 % mit ${c("Armourer's Scrap")}.`);
    else if (k === 'LifeFlask' || k === 'ManaFlask') l.push(`Qualität auf 20 % mit ${c("Glassblower's Bauble")}.`);
    else if (k === 'Ring' || k === 'Amulet') l.push('Qualität mit dem Katalysator, der zu deinen wichtigsten Mods passt, zum Beispiel ' + c('Flesh Catalyst') + ' für Leben.');
    if (R.maxFassungen(k)) l.push(`${c("Artificer's Orb")} gibt eine Fassung (hier höchstens ${R.maxFassungen(k)}). Eine Rune darin gleicht fehlende Widerstände oder Schaden billig aus.`);
    if (k === 'Amulet') l.push('Salbung: Drei flüssige Emotionen geben dem Amulett eine passive Fertigkeit deiner Wahl.');
    l.push(`${c('Divine Orb')} würfelt nur die Zahlen neu. Lohnt sich, wenn ein wichtiger Wert ganz unten liegt.`);
    if (!R.NUR_MAGISCH.has(k)) l.push(`${c('Vaal Orb')} ist ein Glücksspiel und geht nur einmal. Danach lässt sich nichts mehr ändern.`);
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
      if (tiefer) { const w = ersetzt({ f: x.f, i: tiefer.i }); faelle.push({ ziele: w.map(zielVon) }); info.push({ w, text: `„${G.kurzname(x.f)}“ schon ab T${tiefer.t}` }); }
      if (p.w.length > 1) { const w = p.w.filter((_, m) => m !== n); faelle.push({ ziele: w.map(zielVon) }); info.push({ w, text: `Ohne „${G.kurzname(x.f)}“` }); }
    });
    else {
      const min = Math.max(1, ...p.w.map((x) => C.mods[x.i][R.LVL]));
      const l = [...new Set([min, 45, 55, 60, 65, 70, 75, 78, 80, 82, 84])].filter((n) => n >= min && n !== p.ilvl).sort((a, b) => a - b).slice(0, 8);
      for (const n of l) { faelle.push({ ilvl: n }); info.push({ ilvl: n, text: `Basis mit Itemlevel ${n}` }); }
    }
    if (!faelle.length) { el.innerHTML = '<p class="leerh">Hier gibt es nichts zu lockern.</p>'; return; }
    el.innerHTML = '<div class="rechnet"><progress max="100" value="2" aria-label="Fortschritt"></progress></div>';
    try {
      await sichere();
      const r = await A.rechne('kosten', Object.assign(auftrag(p), { faelle }), (f) => { const b = $('progress', el); if (b) b.value = 2 + 98 * f; });
      if (meins !== lauf || P !== p || !el.isConnected) return;
      vorschlaege = info.map((x, n) => Object.assign(x, { k: r[n] })).filter((x) => x.k).sort((a, b) => a.k.mittel - b.k.mittel);
      const lohnt = vorschlaege.filter((x) => x.k.mittel < basis * 0.97);
      vorschlaege = lohnt;
      el.innerHTML = lohnt.length ? `<div class="liste">${lohnt.map((x, n) => `<div class="posten"><span class="zt"><b>${esc(x.text)}</b><small>${geld(x.k.mittel)}, also ${geld(basis - x.k.mittel)} weniger</small></span><button class="knopf" data-tu="uebernimm" data-n="${n}">Übernehmen</button></div>`).join('')}</div>` : `<p class="leerh">${art === 'mods' ? 'Lockern bringt hier fast nichts.' : `Itemlevel ${p.ilvl} ist schon die günstigste Wahl.`}</p>`;
    } catch (e) { if (el.isConnected) el.innerHTML = `<p class="fehler">${ic.achtung}Abgebrochen.</p>`; }
  }

  W.POE2C = {
    P: () => P, sichere, themen, pool, hoechst, stufeVon, stufenText, wunschName, abschluss, folge, punkte, packe, entpacke, planFuerText, schluessel,
    /** Einen vorhandenen Gegenstand als Ausgangspunkt für die schon gewählten Wünsche nehmen. */
    nimmStart(b, ilvl, start) {
      const w = P.w;
      P = Object.assign(neuesVorhaben(b), { ilvl, basisPreis: P.basisPreis, sperre: P.sperre, start, plan: P.plan, schl: P.schl, preisStand: P.preisStand, w });
      const zuHoch = w.filter((x) => C.mods[x.i][R.LVL] > ilvl);
      if (zuHoch.length) { for (const x of zuHoch) { const s = x.f.stufen.find((y) => y.l <= ilvl); if (s) x.i = s.i; } P.w = w.filter((x) => C.mods[x.i][R.LVL] <= ilvl); A.meldung(`Stufe angepasst: Dein Gegenstand hat nur Itemlevel ${ilvl}.`); }
      merke(); A.speicher.schreib('begleiter', null); gleich = true; A.vergissLage('bauen'); A.gehe('bauen');
    },
    /** Von außen (Nachschlagen, Simulator, Gegenstand prüfen) mit einer Basis und Wünschen loslegen. */
    starte(b, w, ilvl, start) { P = neuesVorhaben(b); if (ilvl) P.ilvl = ilvl; P.start = start || null; P.w = (w || []).filter((x) => C.mods[x.i][R.LVL] <= P.ilvl); merke(); A.speicher.schreib('begleiter', null); A.vergissLage('bauen'); A.gehe('bauen'); },
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
