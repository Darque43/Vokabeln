/* PoE2 Schmiede – Nachschlagen: Suche über alles, Listen je Bereich und Fenster mit Einzelheiten. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, H = W.POE2H, T = W.POE2T, D = W.POE2D, { C, R, $, $$, esc, br, ic, nm, pz, geld, norm, worte } = A;
  const el = () => $('#v-nachschlagen');

  const paar = (en, de) => `<b>${esc(A.zuerst(en, de))}</b>${en !== de && de ? `<small>${esc(A.danach(en, de))}</small>` : ''}`;
  const ohneMarke = (t) => t.replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1');

  /* ---------------------------------------------------------------- Mod-Verzeichnis: Welche Mods gibt es auf welcher Art? */
  let verz = null;
  function modVerzeichnis() {
    if (verz) return verz;
    const nach = new Map(), gesehen = new Set();
    C.basen.forEach((x) => {
      if (x[7] || gesehen.has(x[2] + x[4])) return;
      gesehen.add(x[2] + x[4]);
      for (const f of R.familien(x[4])) {
        const k = f.art + f.en;
        let e = nach.get(k);
        if (!e) nach.set(k, e = { en: f.en, de: f.de, art: f.art, kat: f.kat, quelle: f.quelle, wo: new Map() });
        if (!e.wo.has(x[2])) e.wo.set(x[2], []);
        const l = e.wo.get(x[2]);
        if (!l.some((y) => y.pool === x[4])) l.push({ pool: x[4], f });
        if (f.quelle === 'normal') e.quelle = 'normal';
      }
    });
    return verz = [...nach.values()].sort((a, b) => b.wo.size - a.wo.size); // Verbreitete zuerst
  }
  /** Basen-Varianten einer Klasse: je Mod-Topf eine, mit verständlichem Namen. */
  function varianten(k) {
    const nach = new Map();
    C.basen.forEach((x, i) => { if (x[2] === k && !x[7] && !x[6]) { if (!nach.has(x[4])) nach.set(x[4], []); nach.get(x[4]).push(i); } });
    return [...nach].map(([pool, l]) => { const ar = new Set(l.map((i) => C.basen[i][8].ar)); return { pool, l, name: l.length > 2 && ar.size === 1 && [...ar][0] ? G.AR[[...ar][0]] : l.length > 3 ? 'Übliche Basen' : l.map((i) => G.basisName(i)).slice(0, 2).join(', ') }; }).sort((a, b) => b.l.length - a.l.length);
  }
  const besteBasis = (l) => l.slice().sort((a, b) => C.basen[b][3] - C.basen[a][3])[0];

  /* ---------------------------------------------------------------- Fenster mit Einzelheiten */
  const verweise = {
    waehrung: (z) => zeigeWaehrung(z.dataset.n), basisinfo: (z) => zeigeBasis(+z.dataset.b), unikat: (z) => zeigeUnikat(+z.dataset.n), gemme: (z) => zeigeGemme(+z.dataset.n), passiv: (z) => zeigePassiv(+z.dataset.n), begriff: (z) => zeigeBegriff(z.dataset.n), artikel: (z) => zeigeArtikel(z.dataset.id), kampagne: (z) => W.POE2K.oeffne(z.dataset.id), modinfo: (z) => zeigeMod(z.dataset.n),
    crafte(z) { const b = +z.dataset.b; W.POE2C.starte(b, []); },
    crafteMod(z) { const l = varianten(z.dataset.k).find((v) => v.pool === +z.dataset.p), f = R.familien(+z.dataset.p).find((x) => x.schl === z.dataset.f), s = f.stufen.find((x) => x.i === +z.dataset.i); W.POE2C.starte(besteBasis(l.l), [{ f, i: s.i }]); },
  };
  const fenster = (titel, html, mehr) => A.sheet(Object.assign({ titel: esc(titel), bei(e, f) { e.innerHTML = html; A.tippt(e, verweise); if (mehr) mehr(e, f); } }));

  /** Garantierte Mods einer Währung, nach Gegenstandsart gebündelt. */
  let garVerz = null;
  function garantiert(n) {
    if (!garVerz) {
      garVerz = new Map();
      const gesehen = new Set();
      C.basen.forEach((x) => {
        if (x[7] || gesehen.has(x[2] + x[4])) return;
        gesehen.add(x[2] + x[4]);
        const g = C.pools[x[4]].g;
        for (let y = 0; y < g.length; y += 2) { const w = C.gwt[g[y]]; if (!garVerz.has(w)) garVerz.set(w, new Map()); const m = garVerz.get(w); if (!m.has(g[y + 1])) m.set(g[y + 1], new Set()); m.get(g[y + 1]).add(x[2]); }
      });
    }
    return garVerz.get(n);
  }
  const klassenText = (s) => { const l = [...s].filter((k) => !A.NICHT_IM_SPIEL.has(k)); return l.map((k) => esc(A.klasse(k))).join(', '); };
  function garantiertHtml(n) {
    const g = garantiert(n);
    if (!g) return '';
    return `<h3>Gibt garantiert</h3><div class="liste">${[...g].map(([i, s]) => [i, s, klassenText(s)]).filter((x) => x[2]).map(([i, , t]) => `<div class="posten"><span class="zt"><span>${br(A.modText(i))}</span><small>${C.mods[i][R.ART] === 'p' ? 'Präfix' : 'Suffix'} · Modlevel ${C.mods[i][R.LVL]}</small><small class="wo">${t}</small></span></div>`).join('')}</div>`;
  }
  function blutmalHtml(n) {
    if (!/^Bloodvial/.test(n) || !R.WIRKUNG[n]) return '';
    const l = new Map();
    C.basen.forEach((x) => { if (x[7] || x[6] || !R.WIRKUNG[n].fuer(x[2])) return; for (const i of R.blutmale(R.neu(C.basen.indexOf(x), 100), n)) { if (!l.has(i)) l.set(i, new Set()); l.get(i).add(x[2]); } });
    return l.size ? `<h3>Mögliche Blutmale</h3><div class="liste">${[...l].map(([i, s]) => `<div class="posten"><span class="zt"><span>${br(A.modText(i))}</span><small class="wo">${klassenText(s)}</small></span></div>`).join('')}</div>` : '';
  }

  const standVon = (q) => (q.art === 'alt' ? A.datum(D.preise.alt.stand) : A.preise.standGenau);
  /** Preisschild am Ende einer Zeile; leer, wenn kein Preis bekannt ist. */
  const schild = (ex) => (ex ? `<span class="betrag">${geld(ex)}</span>` : '');
  /** Übliche Fassung eines Unikats (eigene Basis, sonst die häufigste). */
  const unikatPreis = (x) => { const l = A.preise.unikat(x[0]); return l.find((y) => y[0] === x[3]) || l[0] || null; };
  function unikatPreisHtml(x) {
    const l = A.preise.unikat(x[0]);
    if (!l.length) return '';
    const u = unikatPreis(x), name = (b) => (A.bNr.has(b) ? G.basisName(A.bNr.get(b)) : b), menge = (y) => (y[2] >= 10000 ? 'über 10.000 Angebote' : y[2] === 1 ? 'nur ein Angebot' : `${A.nf(y[2], 0)} Angebote`);
    return `<h3>Preis</h3><p class="wert"><b>${geld(u[1])}</b> ${menge(u)}</p>${l.length > 1 ? `<div class="liste">${l.filter((y) => y !== u).map((y) => `<div class="posten"><span class="zt"><span>${esc(name(y[0]))}</span><small>${menge(y)}</small></span><span class="betrag knapp">${geld(y[1])}</span></div>`).join('')}</div>` : ''}<p class="klein">Günstigste Angebote auf dem Markt, ${A.datum(D.preise.unikatStand)}. Gute Werte kosten mehr.</p>`;
  }

  function zeigeWaehrung(n) {
    const x = A.eintrag(n);
    if (!x) return;
    const rune = A.rNr.has(n), tipp = T.tipp(n), p = A.preise.von(n), alt = !rune && x[8], beschr = rune ? '' : A.zuerst(x[4], x[3]), anw = rune || A.einst.sprache === 'en' ? '' : x[5].replace(/Rechtsklicke auf diesen Gegenstand und linksklicke dann (zum Anwenden )?auf (.+?)( zum Anwenden)?\./g, 'Anwendbar auf $2.');
    let geaendert = false;
    const f = A.sheet({ titel: esc(A.zuerst(x[0], x[1])), zu() { if (geaendert && ['bauen', 'preise'].includes(A.jetzt())) A.zeige(); }, bei(e) {
      e.innerHTML = `<div class="dkopf">${A.wBild(n, 72)}<div>${x[0] !== x[1] ? `<p>${esc(A.danach(x[0], x[1]))}</p>` : ''}<p class="klein">${rune ? esc(A.zuerst(x[3], x[2])) + (x[4] ? ` · ab Level ${x[4]}` : '') : esc(D.waehrung.kat[x[2]])}${!rune && x[6] > 1 ? ` · Stapel bis ${x[6]}` : ''}</p></div></div>
        ${alt ? `<p class="fehler">${ic.achtung}Lässt sich in der aktuellen Version nicht mehr finden.</p>` : ''}
        ${tipp ? `<p class="tipp">${esc(tipp)}</p>` : ''}
        ${beschr ? `<p>${br(beschr)}</p>` : ''}${anw ? `<p class="klein">${br(anw)}</p>` : ''}
        ${rune ? `<h3>Wirkung in einer Fassung</h3><div class="liste">${x[7].filter((y) => y[1]).map((y) => `<div class="posten"><span class="zt"><small>${esc(y[0])}</small><span>${br(A.zuerst(y[2], y[1]))}</span></span></div>`).join('') || '<p class="leerh">Keine Angabe in den Spieldaten.</p>'}</div>${x[5] ? `<p class="klein">${br(x[5])}</p>` : ''}` : ''}
        ${garantiertHtml(n)}${blutmalHtml(n)}<div id="tausch"></div>
        ${alt ? '' : `<h3>Preis</h3>${p.art === 'geschaetzt' ? '' : `<p class="wert"><b>${geld(p.ex)}</b> das Stück</p>`}<div class="iform"><div class="feld"><label for="w-preis">Dein Preis</label><span class="mitex"><input id="w-preis" type="text" inputmode="decimal" value="${A.nf(p.ex, 2)}"><i>ex</i></span></div></div><p class="klein" id="w-preis-info"></p><div id="w-verlauf"></div>`}`;
      A.tippt(e, verweise);
      const info = () => { const o = $('#w-preis-info', e); if (!o) return; const q = A.preise.von(n), r = W.POE2W.preis(n, {}); const w = $('.wert b', e); if (w) w.textContent = geld(q.ex); o.textContent = q.art === 'eigen' ? `Eigener Preis. Richtwert vom ${standVon(r)}: ${geld(r.ex)}. Feld leeren, um ihn wieder zu nehmen.` : q.art === 'geschaetzt' ? 'Grober Schätzwert. Trag den heutigen Preis ein, wenn du ihn kennst.' : `Richtwert vom ${standVon(q)}. Trag den heutigen Preis ein, wenn er abweicht.`; };
      info();
      const verlauf = $('#w-verlauf', e); if (verlauf) W.POE2M.inFenster(verlauf, n);
      const i = $('#w-preis', e);
      if (i) i.addEventListener('change', () => { const w = A.zahl(i.value); A.preise.setze(n, Number.isNaN(w) ? null : w); i.value = A.nf(A.preise.ex(n), 2); geaendert = true; info(); A.meldung('Preis gespeichert.'); });
      A.daten('rezepte').then(() => {
        const l = D.rezepte.werkbank.filter(([z, zu]) => z === n || zu.some(([y]) => y === n)), t = $('#tausch', e);
        if (t && l.length) t.innerHTML = `<h3>An der Werkbank des Schmiedemeisters</h3>${l.slice(0, 6).map(werkbankZeile).join('')}`;
      }).catch(() => {});
    } });
    return f;
  }
  const rName = (n) => A.eintrag(n) ? nm(n) : A.bNr.has(n) ? G.basisName(A.bNr.get(n)) : A.zuerst(n, (D.rezepte.namen && D.rezepte.namen[n]) || n);
  const rTeil = (n, m) => (A.eintrag(n) ? `<button class="wchip" data-tu="waehrung" data-n="${esc(n)}">${A.wBild(n, 26)}<span>${m > 1 ? m + '× ' : ''}${esc(nm(n))}</span></button>` : A.bNr.has(n) ? `<button class="wchip" data-tu="basisinfo" data-b="${A.bNr.get(n)}">${A.basisBild(A.bNr.get(n), 26)}<span>${m > 1 ? m + '× ' : ''}${esc(rName(n))}</span></button>` : `<span class="wchip">${m > 1 ? m + '× ' : ''}${esc(rName(n))}</span>`);
  const werkbankZeile = ([z, zu]) => `<p class="rezept">${zu.map(([n, m]) => rTeil(n, m)).join(' ')} ${ic.rechts} ${rTeil(z, 1)}</p>`;

  function zeigeBasis(b) {
    const x = C.basen[b], e = x[8], w = G.basisWerte(b), bed = G.bedarf(b), i = G.implizit(b), v = varianten(x[2]).find((y) => y.pool === x[4]);
    fenster(G.basisName(b), `<div class="dkopf">${A.basisBild(b, 84)}<div>${x[0] !== x[1] ? `<p>${esc(A.danach(x[0], x[1]))}</p>` : ''}<p class="klein">${esc(A.klasse(x[2]))}${e.ar ? ' · ' + G.AR[e.ar] : ''}</p></div></div>
      ${A.NICHT_IM_SPIEL.has(x[2]) ? `<p class="fehler">${ic.achtung}Diese Waffenart steht in den Spieldaten, ist in Version 1.0 aber noch nicht im Spiel.</p>` : x[7] ? `<p class="hinweis">${x[6] === 2 ? 'Entsteht nur, wenn du ein Unikat am Verisium-Amboss veredelst.' : 'Diese Basis gibt es nur als Unikat.'} Craften kannst du sie nicht.</p>` : ''}
      <dl class="werte">${w.map((t) => { const m = t.match(/^(.*?) ([\d–,.]+ ?%?)$/), z = m ? null : t.match(/^([\d–,.]+(?: von [\d–,.]+)?) (.+)$/); return `<div><dt>${esc(m ? m[1] : z ? { s: 'Dauer', 'Angriffe/s': 'Angriffe pro Sekunde' }[z[2]] || z[2] : '')}</dt><dd>${esc(m ? m[2] : z ? z[1] + (z[2] === 's' ? ' s' : '') : t)}</dd></div>`; }).join('')}${e.bt ? `<div><dt>Lauftempo</dt><dd>${A.nf(e.bt)} %</dd></div>` : ''}<div><dt>Benötigt Level</dt><dd>${x[3]}</dd></div>${bed.length ? `<div><dt>Attribute</dt><dd>${bed.join(', ')}</dd></div>` : ''}</dl>
      ${e.fe ? `<p class="iimp">Verleiht: ${esc(A.zuerst(e.fe.join(', '), e.fd.join(', ')))}</p>` : ''}${i ? `<p class="iimp">${br(i)}</p>` : ''}
      ${e.vs && !x[7] ? `<h3>Am Verisium-Amboss</h3><p class="rezept">${rTeil(e.vs[0], 1)} ${e.vs[1].map(([n, m]) => rTeil(n, m)).join(' ')} ${ic.rechts} diese Basis</p>` : ''}
      ${x[7] ? '' : `<div class="knoepfe">${A.NICHT_IM_SPIEL.has(x[2]) ? '' : `<button class="haupt" data-tu="crafte" data-b="${b}">Damit craften</button>`}<button class="knopf" data-tu="mods">Mögliche Mods</button>${A.NICHT_IM_SPIEL.has(x[2]) ? '' : H.link(H.basis(b), 'Weiß im Handel suchen')}</div>`}`,
    (h, f) => A.tippt(h, { mods() { f.zu(); modAnsicht.k = x[2]; modAnsicht.pool = v ? v.pool : x[4]; A.vergissLage('mods'); A.gehe('mods'); } }));
  }

  function zeigeMod(schl) {
    const e = modVerzeichnis().find((x) => x.art + x.en === schl);
    if (!e) return;
    const klassen = [...e.wo.keys()].filter((k) => !A.NICHT_IM_SPIEL.has(k)), st = { k: klassen.length === 1 ? klassen[0] : '', v: 0 };
    A.sheet({ titel: esc(A.famText(e)), bei(h) {
      const zeig = () => {
        const l = st.k ? e.wo.get(st.k) : [], x = l[Math.min(st.v, l.length - 1)], vs = st.k ? varianten(st.k) : [];
        h.innerHTML = `<p class="klein">${e.art === 'p' ? 'Präfix' : 'Suffix'}${G.QUELLE[e.quelle] ? ' · ' + G.QUELLE[e.quelle] : ''}</p><p>Auf welchem Gegenstand?</p><div class="chips um">${klassen.map((k) => `<button data-tu="k" data-k="${esc(k)}" aria-pressed="${st.k === k}">${esc(A.klasse(k))}</button>`).join('')}</div>
          ${x ? `${l.length > 1 ? `<div class="chips um">${l.map((y, n) => `<button data-tu="v" data-n="${n}" aria-pressed="${n === st.v}">${esc((vs.find((z) => z.pool === y.pool) || { name: 'Andere' }).name)}</button>`).join('')}</div>` : ''}
          <div class="stufen">${x.f.stufen.map((s) => `<div class="stufe"><b class="t">${G.stufe(s)}</b><span class="zt"><span>${br(A.modText(s.i))}</span><small>${[`Modlevel ${s.l}`, s.q === 'normal' ? pz(G.anteil(x.pool, 100, Object.assign({}, x.f, { stufen: [s] }), 0, '')) + ' je Wurf' : G.QUELLE[s.q], s.gar.map((y) => esc(nm(y))).join(', ')].filter(Boolean).join(' · ')}</small></span></div>`).join('')}</div>
          ${x.f.quelle === 'baum' || !vs.some((z) => z.pool === x.pool) ? '' : `<button class="haupt" data-tu="crafteMod" data-k="${esc(st.k)}" data-p="${x.pool}" data-f="${x.f.schl}" data-i="${(x.f.stufen.filter((s) => s.q === x.f.quelle)[2] || x.f.stufen[0]).i}">Diesen Mod craften</button>`}` : ''}`;
      };
      A.tippt(h, Object.assign({}, verweise, { k(z) { st.k = z.dataset.k; st.v = 0; zeig(); }, v(z) { st.v = +z.dataset.n; zeig(); } }));
      zeig();
    } });
  }

  /** Unikat-Bild; fehlt es, steht das der Basis da. */
  const uBild = (x, px) => (x[5] < 0 && A.bNr.has(x[3]) ? A.basisBild(A.bNr.get(x[3]), px) : A.bild('unikate', x[5], px));
  const quelleDe = (t) => t.replace(/^Drops from (.+) in (.+)$/, 'Fällt von $1 ($2)').replace(/^Drops from (.+)$/, 'Fällt von $1').replace(/^Drops in Act (\d)$/, 'Fällt in Akt $1').replace(/^No longer obtainable$/, 'Nicht mehr zu finden').replace(/ in The /, ' (The ');
  async function zeigeUnikat(n) {
    await A.daten('unikate', 'rezepte');
    const einmal = (l) => l.filter((y, i) => l.findIndex((z) => z[1] === y[1] && z[2] === y[2]) === i);
    const x = D.unikate[n], l = einmal(x[6]), zeile = (y) => br(A.zuerst(y[1], y[0] || y[1])), imp = l.filter((y) => y[2] & 1), norm1 = l.filter((y) => !(y[2] & 1) && !(y[2] & 2)), va = l.filter((y) => y[2] & 2 && !(y[2] & 1)), einz = D.rezepte.einzig.find((y) => y[1] === x[0]);
    fenster(A.zuerst(x[0], x[1]), `<article class="item r3"><header class="ikopf"><span class="ibild">${uBild(x, 84)}</span><div><h1>${esc(A.zuerst(x[0], x[1]))}</h1><p>${esc(A.zuerst(x[3], x[4]))}</p></div></header>
        ${imp.length ? `<div class="iimp">${imp.map((y) => `<p>${zeile(y)}</p>`).join('')}</div>` : ''}<div class="iuni">${norm1.map((y) => `<p>${zeile(y)}</p>`).join('')}</div>${va.length ? `<h3>Je nach Fassung des Unikats</h3><div class="iuni">${va.map((y) => `<p>${zeile(y)}</p>`).join('')}</div>` : ''}</article>
      <p class="klein">${[x[0] !== x[1] ? esc(A.danach(x[0], x[1])) : '', x[2] ? esc(A.klasse(x[2])) : '', x[7] ? `ab Level ${x[7]}` : '', x[8] ? esc(quelleDe(x[8])) : ''].filter(Boolean).join(' · ')}</p>
      ${l.length ? '' : `<p class="tipp">${UNBEKANNT[x[0]] || 'Die Werte dieses Unikats stehen noch nicht in den freien Spieldaten.'}</p>`}${unikatPreisHtml(x)}
      ${einz ? `<h3>Am Verisium-Amboss verbessern</h3><p class="rezept">${einz[3].map(([m, z]) => rTeil(m, z)).join(' ')} ${ic.rechts} ${rTeil(einz[0], 1)}</p>` : ''}
      <div class="knoepfe">${H.link(H.unikat(x), 'Im Handel suchen')}${A.bNr.has(x[3]) ? `<button class="knopf" data-tu="basisinfo" data-b="${A.bNr.get(x[3])}">Basis ansehen</button>` : ''}</div>`);
  }

  const UNBEKANNT = { 'Tabula Rasa': 'Hat keine Mods. Sein Wert sind die sechs Fassungen.' };

  const GART = { f: 'Fertigkeit', w: 'Wille', u: 'Unterstützung' }, GFARBE = { r: 'Stärke', g: 'Geschick', b: 'Intelligenz', w: 'ohne Attribut' };
  async function zeigeGemme(n) {
    await A.daten('gemmen');
    const x = D.gemmen[n];
    fenster(A.zuerst(x[0], x[1]), `<div class="dkopf">${A.bild('gemmen', x[13], 64)}<div>${x[0] !== x[1] ? `<p>${esc(A.danach(x[0], x[1]))}</p>` : ''}<p class="klein">${GART[x[2]]}${x[14] ? ', Abstammung' : ''} · ${GFARBE[x[3]]}</p>${x[4].length ? `<p class="klein">${x[4].map(esc).join(', ')}</p>` : ''}</div></div>
      <p>${br(A.zuerst(x[6], x[5]))}</p>
      <dl class="werte">${x[7] ? `<div><dt>Ungeschnittene Gemme ab Stufe</dt><dd>${x[7]}</dd></div>` : ''}${x[8] ? `<div><dt>${x[4].includes('Zauber') ? 'Zauberzeit' : 'Anwendungszeit'}</dt><dd>${A.nf(x[8], 2)} s</dd></div>` : ''}${x[9] ? `<div><dt>Kosten</dt><dd>${esc(x[9])}</dd></div>` : ''}${x[12].length ? `<div><dt>Gruppe</dt><dd>${x[12].map(esc).join(', ')}</dd></div>` : ''}</dl>
      ${gemmePreis(x) ? `<h3>Preis</h3><p class="wert"><b>${geld(gemmePreis(x))}</b></p><p class="klein">Richtwert vom ${A.preise.standGenau}.</p><div class="knoepfe">${H.link(H.gemme(x), 'Im Handel suchen')}</div>` : ''}
      ${x[10].length ? `<h3>Werte${x[11] > 1 ? ` auf Stufe ${x[11]}` : ''}</h3><div class="iuni blau">${x[10].map((t) => `<p>${br(t)}</p>`).join('')}</div>` : ''}
      ${x[15].length ? `<h3>Empfohlene Unterstützungen</h3><div class="wolke">${x[15].map((y) => { const g = D.gemmen[y]; return `<button class="wchip" data-tu="gemme" data-n="${y}">${A.bild('gemmen', g[13], 26)}<span>${esc(A.zuerst(g[0], g[1]))}</span></button>`; }).join('')}</div>` : ''}`);
  }
  const gemmePreis = (x) => (x[0] in D.preise.liste ? D.preise.liste[x[0]] : 0);
  const PART = { k: 'Schlüsselstein', n: 'Bedeutende Passive', a: 'Aszendenz' };
  async function zeigePassiv(n) {
    await A.daten('passive');
    const x = D.passive.liste[n];
    fenster(A.zuerst(x[0], x[1]), `<p class="klein">${x[0] !== x[1] ? esc(A.danach(x[0], x[1])) + ' · ' : ''}${PART[x[2]]}${x[5] ? ' · ' + esc(A.zuerst(D.passive.asz[x[5]][1], D.passive.asz[x[5]][0])) : ''}</p><div class="iuni blau">${A.zuerst(x[4], x[3]).split('\n').map((t) => `<p>${br(t)}</p>`).join('')}</div>
      ${x[6].length ? `<h3>Salbung für Amulette</h3><p>Diese drei flüssigen Emotionen geben einem Amulett diese Passive:</p><p class="rezept">${x[6].map((y) => rTeil(y, 1)).join(' ')}</p>` : ''}`);
  }
  let begriffe = null;
  const markiert = (t) => esc(t).replace(/\[([^\]|]+)\|([^\]]+)\]/g, (_, k, x) => (begriffe.has(k) ? `<button class="link" data-tu="begriff" data-n="${k}">${x}</button>` : x)).replace(/\[([^\]]+)\]/g, (_, k) => { const b = begriffe.get(k); return b ? `<button class="link" data-tu="begriff" data-n="${k}">${esc(D.glossar[b][1])}</button>` : k; }).replace(/\n/g, '<br>');
  async function zeigeBegriff(k) {
    await A.daten('glossar');
    if (!begriffe) begriffe = new Map(D.glossar.map((x, i) => [x[0], i]));
    const x = D.glossar[begriffe.get(k)];
    if (x) fenster(x[1], `${x[2] !== x[1] ? `<p class="klein">${esc(x[2])}</p>` : ''}<p>${markiert(x[3])}</p>`);
  }
  function zeigeArtikel(id) {
    const a = T.ARTIKEL.find((x) => x.id === id);
    if (a) fenster(a.t, `<div class="artikel">${G.mitChips(a.x)}</div>`);
  }

  /* ---------------------------------------------------------------- Zeilen */
  const Z = {
    basis: (i) => `<button class="zeile" data-tu="basisinfo" data-b="${i}">${A.basisBild(i, 48)}<span class="zt"><b>${esc(G.basisName(i))}</b><small>${[esc(A.klasse(C.basen[i][2])), C.basen[i][7] ? 'nur als Unikat' : '', `Level ${C.basen[i][3]}`].filter(Boolean).concat(G.basisWerte(i).slice(0, 3)).join(' · ')}</small></span></button>`,
    waehrung: (n) => { const x = A.eintrag(n); return `<button class="zeile" data-tu="waehrung" data-n="${esc(n)}">${A.wBild(n, 44)}<span class="zt"><b>${esc(A.zuerst(x[0], x[1]))}</b><small>${A.rNr.has(n) ? esc(((x[7].find((y) => y[1]) || ['', ''])).slice(0, 2).join(': ').replace(/\n/g, ' / ')) : x[8] ? 'nicht mehr zu finden' : esc(kurzBeschr(A.zuerst(x[4], x[3])))}</small></span>${schild(A.preise.bekannt(n))}</button>`; },
    unikat: (n) => { const x = D.unikate[n], y = x[6].find((z) => !(z[2] & 1)) || x[6][0]; return `<button class="zeile" data-tu="unikat" data-n="${n}">${uBild(x, 48)}<span class="zt"><b class="fu">${esc(A.zuerst(x[0], x[1]))}</b><small>${esc(A.zuerst(x[3], x[4]))}</small>${y ? `<small>${esc(A.komma(A.zuerst(y[1], y[0] || y[1])).replace(/\n/g, ' / '))}</small>` : ''}</span>${schild((unikatPreis(x) || [])[1])}</button>`; },
    gemme: (n) => { const x = D.gemmen[n]; return `<button class="zeile" data-tu="gemme" data-n="${n}">${A.bild('gemmen', x[13], 40)}<span class="zt"><b>${esc(A.zuerst(x[0], x[1]))}</b><small>${[GART[x[2]], x[4].slice(0, 4).map(esc).join(', ')].filter(Boolean).join(' · ')}</small></span>${schild(gemmePreis(x))}</button>`; },
    passiv: (n) => { const x = D.passive.liste[n]; return `<button class="zeile" data-tu="passiv" data-n="${n}"><span class="zt"><b>${esc(A.zuerst(x[0], x[1]))}</b><small>${x[2] === 'a' ? esc(A.zuerst(D.passive.asz[x[5]][1], D.passive.asz[x[5]][0])) + ': ' : x[2] === 'k' ? 'Schlüsselstein: ' : ''}${esc(A.komma(A.zuerst(x[4], x[3])).replace(/\n/g, ' / '))}</small></span></button>`; },
    begriff: (n) => { const x = D.glossar[n]; return `<button class="zeile" data-tu="begriff" data-n="${esc(x[0])}"><span class="zt"><b>${esc(x[1])}</b><small>${esc(kurzBeschr(ohneMarke(x[3])))}</small></span></button>`; },
    mod: (e) => `<button class="zeile" data-tu="modinfo" data-n="${esc(e.art + e.en)}"><span class="zt"><b>${esc(A.famText(e))}</b><small>${e.art === 'p' ? 'Präfix' : 'Suffix'} · ${klassenText(e.wo.keys()) || 'nur noch nicht verfügbare Waffen'}</small></span></button>`,
    artikel: (a) => `<button class="zeile" data-tu="artikel" data-id="${a.id}"><span class="zt"><b>${esc(a.t)}</b><small>${esc(a.k)}</small></span><i class="pf">${ic.rechts}</i></button>`,
  };
  const kurzBeschr = (t) => { const x = t.replace(/^Während dieser Gegenstand in deinem Inventar aktiv ist, ?/i, '').replace(/\n/g, ' '); return x.length > 130 ? x.slice(0, 127).replace(/ \S*$/, '') + ' …' : x; };

  /* ---------------------------------------------------------------- Bereiche */
  const kein = (x) => !/DNT/.test(x);
  const BEREICHE = {
    basen: { t: 'Basen', d: 'Rüstungen, Waffen, Schmuck', laden: [], bild: () => A.artBild.Helmet && A.bild('basen', A.artBild.Helmet[1], 40), daten: () => C.basen.map((x, i) => i).filter((i) => C.basen[i][7] < 2), text: (i) => { const x = C.basen[i]; return [x[0] + ' ' + x[1], (x[8].id || '') + ' ' + (x[8].ie || '') + ' ' + (x[8].fd || []).join(' ')]; }, zeile: Z.basis },
    mods: { t: 'Mods und Stufen', d: 'Was kann worauf kommen, wie oft, ab wann', laden: [], bild: () => A.wBild('Exalted Orb', 40), daten: modVerzeichnis, text: (e) => [e.de + ' ' + e.en, G.kurzname(e)], zeile: Z.mod },
    waehrung: { t: 'Währungen und Omen', d: 'Sphären, Essenzen, Knochen, Schmiedespuren', laden: [], bild: () => A.wBild('Divine Orb', 40), daten: () => D.waehrung.liste.map((x) => x[0]), text: (n) => { const x = A.eintrag(n); return [x[0] + ' ' + x[1], x[3] + ' ' + x[4]]; }, zeile: Z.waehrung },
    runen: { t: 'Runen, Seelenkerne, Götzen', d: 'Was sie in einer Fassung bewirken', laden: [], bild: () => A.wBild('Greater Iron Rune', 40), daten: () => D.waehrung.runen.map((x) => x[0]), text: (n) => { const x = A.eintrag(n); return [x[0] + ' ' + x[1], x[7].map((y) => y.join(' ')).join(' ')]; }, zeile: Z.waehrung },
    unikate: { t: 'Unikate', d: 'Alle einzigartigen Gegenstände', laden: ['unikate'], bild: () => A.bild('basen', A.artBild.Amulet[1], 40), daten: () => D.unikate.map((_, i) => i), text: (i) => { const x = D.unikate[i]; return [x[0] + ' ' + x[1], x[3] + ' ' + x[4] + ' ' + x[6].map((y) => y[0] + ' ' + y[1]).join(' ')]; }, zeile: Z.unikat },
    gemmen: { t: 'Gemmen', d: 'Fertigkeiten, Wille, Unterstützungen', laden: ['gemmen'], bild: () => A.wBild('Uncut Skill Gem (Level 20)', 40), daten: () => D.gemmen.map((_, i) => i), text: (i) => { const x = D.gemmen[i]; return [x[0] + ' ' + x[1], x[4].join(' ') + ' ' + x[5] + ' ' + x[6]]; }, zeile: Z.gemme },
    passive: { t: 'Passive und Salbungen', d: 'Schlüsselsteine, Aszendenzen, Rezepte für Amulette', laden: ['passive'], bild: () => A.wBild('Concentrated Liquid Isolation', 40), daten: () => D.passive.liste.map((_, i) => i).filter((i) => { const x = D.passive.liste[i]; return kein(x[0]) && (!x[5] || kein(D.passive.asz[x[5]][1])); }), text: (i) => { const x = D.passive.liste[i]; return [x[0] + ' ' + x[1], x[3] + ' ' + x[4] + (x[5] ? ' ' + D.passive.asz[x[5]].join(' ') : '') + ' ' + x[6].map((y) => y + ' ' + nm(y)).join(' ')]; }, zeile: Z.passiv },
    kampagne: { t: 'Kampagne', d: 'Dauerhafte Belohnungen zum Abhaken', laden: ['kampagne'], bild: () => ic.karte, daten: () => D.kampagne.liste.map((x) => x.id), text: (id) => W.POE2K.text(id), zeile: (id) => W.POE2K.zeile(id) },
    glossar: { t: 'Begriffe', d: 'Was bedeutet dieses Wort im Spiel?', laden: ['glossar'], bild: () => ic.buch, daten: () => D.glossar.map((_, i) => i).filter((i) => kein(D.glossar[i][1] + D.glossar[i][2])), text: (i) => { const x = D.glossar[i]; return [x[1] + ' ' + x[2], ohneMarke(x[3])]; }, zeile: Z.begriff },
    rezepte: { t: 'Rezepte', d: 'Werkbank, Runenformen, Verisium-Amboss', laden: ['rezepte'], bild: () => A.wBild('Verisium', 40) },
    wissen: { t: 'Grundlagen', d: 'Craften einfach erklärt', laden: [], bild: () => ic.info, daten: () => T.ARTIKEL, text: (a) => [a.t + ' ' + a.k, a.x.replace(/<[^>]+>|[{}]/g, ' ')], zeile: Z.artikel },
  };
  /** Suchverzeichnis eines Bereichs: [Eintrag, Name, alles] – einmal gebaut, dann behalten. */
  const suchVerz = {};
  const verzeichnis = (b) => suchVerz[b] || (suchVerz[b] = BEREICHE[b].daten().map((x) => { const [n, t] = BEREICHE[b].text(x); return [x, norm(n), norm(n + ' ' + t)]; }));
  /** Treffer eines Bereichs, Namen zuerst. */
  function finde(b, w, filter) {
    const aus = [];
    for (const [x, n, t] of verzeichnis(b)) {
      if (filter && !filter(x)) continue;
      if (!w.length) { aus.push([x, 0]); continue; }
      if (!w.every((y) => t.includes(y))) continue;
      const alle = w.join(' ');
      aus.push([x, n.startsWith(alle) || n.includes(' ' + alle) ? 0 : w.every((y) => n.includes(y)) ? 1 : 2]);
    }
    return aus.sort((a, c) => a[1] - c[1]).map((x) => x[0]);
  }

  /* ---------------------------------------------------------------- Übersicht mit Suche über alles */
  let suchtext = '', suchNr = 0;
  A.ansicht('nachschlagen', 'nachschlagen', (e) => {
    e.innerHTML = `<div class="spalte"><h1>Nachschlagen</h1><label class="suchfeld gross">${ic.lupe}<input id="alles-suche" type="search" placeholder="Mod, Währung, Unikat, Gemme …" aria-label="Alles durchsuchen" autocomplete="off" value="${esc(suchtext)}"></label><div id="treffer"></div></div>`;
    const i = $('#alles-suche', e);
    let uhr = 0;
    i.addEventListener('input', () => { suchtext = i.value; clearTimeout(uhr); uhr = setTimeout(sucheAlles, 180); });
    sucheAlles();
  });
  async function sucheAlles() {
    const w = worte(suchtext), z = $('#treffer'), meins = ++suchNr;
    if (!z) return;
    if (suchtext.trim().length < 2) { z.innerHTML = `<div class="liste bereiche">${Object.entries(BEREICHE).map(([k, b]) => `<a class="zeile" href="#${k}"><span class="bbild">${b.bild()}</span><span class="zt"><b>${b.t}</b><small>${b.d}</small></span><i class="pf">${ic.rechts}</i></a>`).join('')}</div>`; return; }
    if (!D.gemmen || !D.unikate || !D.glossar || !D.passive || !D.kampagne) { z.innerHTML = '<div class="rechnet"><progress aria-label="Lade"></progress></div>'; try { await A.daten('unikate', 'gemmen', 'glossar', 'passive', 'kampagne'); } catch (e) { /* dann eben ohne */ } }
    if (meins !== suchNr || !z.isConnected) return;
    let html = '';
    for (const k of ['waehrung', 'mods', 'basen', 'unikate', 'gemmen', 'runen', 'passive', 'kampagne', 'glossar', 'wissen']) {
      if (BEREICHE[k].laden.some((x) => !D[x])) continue;
      const l = finde(k, w);
      if (l.length) html += `<h2 class="mitlink">${BEREICHE[k].t}${l.length > 5 ? `<button class="link" data-tu="alle" data-k="${k}">Alle ${A.nf(l.length, 0)}</button>` : ''}</h2><div class="liste">${l.slice(0, 5).map(BEREICHE[k].zeile).join('')}</div>`;
    }
    z.innerHTML = html || '<p class="leerh">Nichts gefunden. Versuch ein kürzeres Wort oder den englischen Namen.</p>';
  }

  /* ---------------------------------------------------------------- Bereichslisten mit Filtern */
  const st = {}; // je Bereich: { suche, f1, f2 }
  const zust = (k) => st[k] || (st[k] = { suche: '', f1: '', f2: '' });
  const rang = new Map(G.GRUPPEN.flatMap(([, l]) => l).map((k, n) => [k, n])), artRang = (i) => (rang.has(C.basen[i][2]) ? rang.get(C.basen[i][2]) : 99);
  const FILTER = {
    basen: { wahl: () => [['', 'Alle Arten']].concat(G.GRUPPEN.flatMap(([, l]) => l).map((k) => [k, A.klasse(k)])), chips: [['', 'Normal'], ['1', 'Runengeschmiedet'], ['u', 'Nur als Unikat']], ok: (i, s) => (!s.f1 || C.basen[i][2] === s.f1) && (s.suche && !s.f2 ? true : s.f2 === 'u' ? C.basen[i][7] === 1 : !C.basen[i][7] && String(C.basen[i][6]) === (s.f2 || '0')), ordne: (a, b) => artRang(a) - artRang(b) || C.basen[b][3] - C.basen[a][3] },
    waehrung: { wert: (n) => A.preise.bekannt(n) || 0, chips: () => [['', 'Alle']].concat(Object.entries(D.waehrung.kat)), ok: (n, s) => !s.f2 || A.eintrag(n)[2] === s.f2 },
    runen: { wert: (n) => A.preise.bekannt(n) || 0, chips: () => [['', 'Alle']].concat([...new Set(D.waehrung.runen.map((x) => x[2]))].map((t) => [t, { Rune: 'Runen', Seelenkern: 'Seelenkerne', Götze: 'Götzen' }[t] || t])), ok: (n, s) => !s.f2 || A.eintrag(n)[2] === s.f2 },
    unikate: { wert: (i) => (unikatPreis(D.unikate[i]) || [0, 0])[1], wahl: () => [['', 'Alle Arten']].concat([...new Set(D.unikate.map((x) => x[2]).filter(Boolean))].map((k) => [k, A.klasse(k)]).sort((a, b) => a[1].localeCompare(b[1]))), ok: (i, s) => !s.f1 || D.unikate[i][2] === s.f1, ordne: (a, b) => A.zuerst(D.unikate[a][0], D.unikate[a][1]).localeCompare(A.zuerst(D.unikate[b][0], D.unikate[b][1])) },
    gemmen: { wert: (i) => gemmePreis(D.gemmen[i]), chips: [['', 'Alle'], ['f', 'Fertigkeiten'], ['w', 'Wille'], ['u', 'Unterstützung'], ['l', 'Abstammung']], wahl: () => [['', 'Alle Attribute'], ['r', 'Stärke'], ['g', 'Geschick'], ['b', 'Intelligenz']], ok: (i, s) => (!s.f1 || D.gemmen[i][3] === s.f1) && (!s.f2 || (s.f2 === 'l' ? D.gemmen[i][14] : D.gemmen[i][2] === s.f2)), ordne: (a, b) => A.zuerst(D.gemmen[a][0], D.gemmen[a][1]).localeCompare(A.zuerst(D.gemmen[b][0], D.gemmen[b][1])) },
    passive: { chips: [['', 'Alle'], ['k', 'Schlüsselsteine'], ['s', 'Mit Salbung'], ['a', 'Aszendenz']], wahl: (s) => (s.f2 === 'a' ? [['', 'Alle Aszendenzen']].concat(Object.entries(D.passive.asz).filter(([, v]) => kein(v[1])).map(([k, v]) => [k, A.zuerst(v[1], v[0])]).sort((a, b) => a[1].localeCompare(b[1]))) : null), ok: (i, s) => { const x = D.passive.liste[i]; return (!s.f2 || (s.f2 === 's' ? x[6].length > 0 : x[2] === s.f2)) && (s.f2 !== 'a' || !s.f1 || x[5] === s.f1); }, ordne: (a, b) => A.zuerst(D.passive.liste[a][0], D.passive.liste[a][1]).localeCompare(A.zuerst(D.passive.liste[b][0], D.passive.liste[b][1])) },
    glossar: { ok: () => true, ordne: (a, b) => D.glossar[a][1].localeCompare(D.glossar[b][1]) },
    wissen: { ok: () => true },
  };
  const kopf = (t) => `<a class="zurueck" href="#nachschlagen">${ic.links}Nachschlagen</a><h1>${t}</h1>`;

  async function bereich(k, e) {
    const b = BEREICHE[k], f = FILTER[k], s = zust(k);
    if (b.laden.some((x) => !D[x])) {
      e.innerHTML = `<div class="spalte">${kopf(b.t)}<div class="rechnet"><progress aria-label="Lade"></progress></div></div>`;
      try { await A.daten(...b.laden); } catch (x) { if (A.jetzt() === k) e.innerHTML = `<div class="spalte">${kopf(b.t)}<p class="fehler">${ic.achtung}Die Daten ließen sich nicht laden. Bist du offline?</p></div>`; return; }
      if (A.jetzt() !== k) return;
    }
    const chips = typeof f.chips === 'function' ? f.chips() : f.chips;
    e.innerHTML = `<div class="spalte">${kopf(b.t)}<label class="suchfeld">${ic.lupe}<input id="b-suche" type="search" placeholder="Suchen, deutsch oder englisch" autocomplete="off" value="${esc(s.suche)}"></label><div id="b-filter"></div><div class="mitpunkt"><p class="klein" id="b-zahl"></p>${f.wert ? '<button class="link" data-tu="bteuer"></button>' : ''}</div><div class="liste" id="b-liste"></div></div>`;
    const zeig = () => {
      const wahl = f.wahl && f.wahl(s);
      $('#b-filter', e).innerHTML = `${wahl ? `<select id="b-wahl" aria-label="Auswahl">${wahl.map(([v, t]) => `<option value="${esc(v)}"${s.f1 === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>` : ''}${chips ? `<div class="chips">${chips.map(([v, t]) => `<button data-tu="bchip" data-v="${esc(v)}" aria-pressed="${s.f2 === v}">${esc(t)}</button>`).join('')}</div>` : ''}`;
      const w = worte(s.suche);
      let l = finde(k, w, (x) => f.ok(x, s));
      if (!w.length && f.ordne) l = l.slice().sort(f.ordne);
      if (f.wert) { const t = $('[data-tu=bteuer]', e), wert = new Map(l.map((x) => [x, f.wert(x)])); t.hidden = ![...wert.values()].some(Boolean); t.textContent = s.teuer ? 'Normale Reihenfolge' : 'Teuerste zuerst'; if (s.teuer) l = l.slice().sort((a, c) => wert.get(c) - wert.get(a)); }
      $('#b-zahl', e).textContent = l.length ? `${A.nf(l.length, 0)} ${l.length === 1 ? 'Eintrag' : 'Einträge'}` : '';
      if (l.length) A.liste($('#b-liste', e), l, b.zeile, 40); else $('#b-liste', e).innerHTML = '<p class="leerh">Nichts gefunden.</p>';
    };
    bereich.zeig = zeig; bereich.k = k;
    let uhr = 0;
    $('#b-suche', e).addEventListener('input', (x) => { s.suche = x.target.value; clearTimeout(uhr); uhr = setTimeout(zeig, 150); });
    $('#b-filter', e).addEventListener('change', (x) => { if (x.target.id === 'b-wahl') { s.f1 = x.target.value; zeig(); } });
    zeig();
  }
  for (const k of ['basen', 'waehrung', 'runen', 'unikate', 'gemmen', 'passive', 'glossar', 'wissen']) A.ansicht(k, 'nachschlagen', (e) => { bereich(k, e); });

  /* Mods: erst Gegenstandsart, dann Liste mit Stufen */
  const modAnsicht = { k: '', pool: -1, ilvl: 100 };
  A.ansicht('mods', 'nachschlagen', (e) => {
    const p = W.POE2C.P();
    if (!modAnsicht.k) { modAnsicht.k = p ? C.basen[p.b][2] : 'Body Armour'; modAnsicht.pool = p ? C.basen[p.b][4] : -1; }
    const zeig = () => {
      const v = varianten(modAnsicht.k);
      if (!v.some((x) => x.pool === modAnsicht.pool)) modAnsicht.pool = v[0].pool;
      e.innerHTML = `<div class="spalte">${kopf('Mods und Stufen')}<div class="artzeile"><div class="feld"><label for="m-art">Gegenstand</label><select id="m-art">${G.GRUPPEN.map(([t, l]) => `<optgroup label="${t}">${l.map((k) => `<option value="${esc(k)}"${k === modAnsicht.k ? ' selected' : ''}>${esc(A.klasse(k))}</option>`).join('')}</optgroup>`).join('')}</select></div><div class="feld"><label for="m-ilvl">Itemlevel</label><span class="stepper"><button data-tu="milvl" data-d="-1" aria-label="Itemlevel verringern">${ic.minus}</button><input id="m-ilvl" type="text" inputmode="numeric" value="${modAnsicht.ilvl}"><button data-tu="milvl" data-d="1" aria-label="Itemlevel erhöhen">${ic.plus}</button></span></div></div>
        ${v.length > 1 ? `<div class="chips">${v.map((x) => `<button data-tu="mvar" data-p="${x.pool}" aria-pressed="${x.pool === modAnsicht.pool}">${esc(x.name)}</button>`).join('')}</div>` : ''}<div id="m-liste"></div><p class="klein">Die Prozentzahl sagt, wie oft ein Mod kommt, wenn auf seiner Seite einer dazukommt. Es sind Schätzwerte der Community.</p></div>`;
      $('#m-art', e).addEventListener('change', (x) => { modAnsicht.k = x.target.value; modAnsicht.pool = -1; zeig(); });
      $('#m-ilvl', e).addEventListener('change', (x) => { modAnsicht.ilvl = Math.max(1, Math.min(100, parseInt(x.target.value, 10) || 100)); zeig(); });
      const vj = v.find((x) => x.pool === modAnsicht.pool);
      G.modListe($('#m-liste', e), { pool: modAnsicht.pool, ilvl: modAnsicht.ilvl, crafte: A.NICHT_IM_SPIEL.has(modAnsicht.k) ? null : (f, s) => W.POE2C.starte(besteBasis(vj.l), [{ f, i: s.i }], Math.max(82, s.l)) });
    };
    modAnsicht.zeig = zeig;
    zeig();
  });

  /* Rezepte: Werkbank des Schmiedemeisters (Forgemaster's Bench, vor 1.0 Reforging Bench), Runenformen, Verisium-Amboss */
  const rez = { art: 'werkbank', suche: '' };
  A.ansicht('rezepte', 'nachschlagen', async (e) => {
    e.innerHTML = `<div class="spalte">${kopf('Rezepte')}<div class="rechnet"><progress aria-label="Lade"></progress></div></div>`;
    try { await A.daten('rezepte', 'unikate'); } catch (x) { return; }
    if (A.jetzt() !== 'rezepte') return;
    const X = D.rezepte, ARTEN = { werkbank: ['Werkbank', 'An der Werkbank des Schmiedemeisters (Forgemaster’s Bench, ab Akt 3) machst du aus mehreren Gegenständen einen neuen, oft 3 zu 1.'], runenformen: ['Runenformen', 'Belohnungen der Expedition: Lege die Runen in dieser Reihenfolge.'], einzig: ['Unikate verbessern', 'Am Verisium-Amboss bekommt ein Unikat eine bessere Basis.'] };
    const zeile = { werkbank: werkbankZeile, runenformen: (y) => `<div class="rezept">${y[1] > 1 ? y[1] + '× ' : ''}${rTeil(y[0], 1)}<small>${y[2] ? `Gebietslevel ${y[2][0]}${y[2][1] ? ' bis ' + y[2][1] : ' und höher'}` : ''}${y[4] ? ' · aus einer Aufgabe' : ''}</small><p>${y[3].map((r) => esc(A.zuerst(r, X.runen[r]))).join(', ')}</p></div>`, einzig: (y) => `<div class="rezept"><b class="fu">${esc(uName(y[1]))}</b><small>${esc(rName(y[2]))} ${ic.rechts} ${esc(rName(y[0]))}</small><p>${y[3].map(([n, m]) => rTeil(n, m)).join(' ')}</p></div>` };
    const uNr = new Map(D.unikate.map((x, i) => [x[0], i])), uName = (n) => (uNr.has(n) ? A.zuerst(n, D.unikate[uNr.get(n)][1]) : n);
    const text = { werkbank: (y) => rName(y[0]) + ' ' + y[0] + ' ' + y[1].map(([n]) => n + ' ' + rName(n)).join(' '), runenformen: (y) => y[0] + ' ' + rName(y[0]) + ' ' + y[3].map((r) => r + ' ' + X.runen[r]).join(' '), einzig: (y) => y.slice(0, 3).join(' ') + ' ' + uName(y[1]) + ' ' + rName(y[0]) };
    const zeig = () => {
      e.innerHTML = `<div class="spalte">${kopf('Rezepte')}<div class="chips">${Object.entries(ARTEN).map(([k, x]) => `<button data-tu="rez" data-k="${k}" aria-pressed="${k === rez.art}">${x[0]}</button>`).join('')}</div><p class="unter">${ARTEN[rez.art][1]}</p><label class="suchfeld">${ic.lupe}<input id="r-suche" type="search" placeholder="Suchen" autocomplete="off" value="${esc(rez.suche)}"></label><div class="liste" id="r-liste"></div></div>`;
      const fuelle = () => { const w = worte(rez.suche), l = X[rez.art].filter((y) => { const t = norm(text[rez.art](y)); return w.every((z) => t.includes(z)); }); if (l.length) A.liste($('#r-liste', e), l, zeile[rez.art], 40); else $('#r-liste', e).innerHTML = '<p class="leerh">Nichts gefunden.</p>'; };
      $('#r-suche', e).addEventListener('input', (x) => { rez.suche = x.target.value; fuelle(); });
      fuelle();
    };
    rez.zeig = zeig;
    zeig();
  });

  A.tippt(el(), Object.assign({}, verweise, {
    alle(z) { const k = z.dataset.k; if (k === 'mods' || k === 'kampagne') { alleIm(k); return; } Object.assign(zust(k), { suche: suchtext, f1: '', f2: '' }); A.vergissLage(k); A.gehe(k); },
    bteuer() { const s = zust(bereich.k); s.teuer = !s.teuer; bereich.zeig(); },
    bchip(z) { const s = zust(bereich.k); s.f2 = z.dataset.v; if (bereich.k === 'passive') s.f1 = ''; bereich.zeig(); },
    mvar(z) { modAnsicht.pool = +z.dataset.p; modAnsicht.zeig(); }, milvl(z) { modAnsicht.ilvl = Math.max(1, Math.min(100, modAnsicht.ilvl + +z.dataset.d)); modAnsicht.zeig(); },
    rez(z) { rez.art = z.dataset.k; rez.zeig(); },
  }));
  function alleIm(k) { const l = finde(k, worte(suchtext)); A.sheet({ titel: `${BEREICHE[k].t}: ${esc(suchtext)}`, bei(e) { e.innerHTML = '<div class="liste"></div>'; A.tippt(e, verweise); A.liste($('.liste', e), l, BEREICHE[k].zeile, 40); } }); }

  /** Von außen: Übersicht mit einem Suchwort öffnen. */
  const suche = (t) => { suchtext = t; A.vergissLage('nachschlagen'); A.gehe('nachschlagen'); };

  const zeigeRezepte = (art) => { rez.art = art; rez.suche = ''; A.vergissLage('rezepte'); A.gehe('rezepte'); };

  W.POE2N = { zeile: (k, x) => Z[k](x), suche, zeigeRezepte, zeigeWaehrung, zeigeArtikel, zeigeBasis, zeigeBegriff, zeigeMod, zeigeUnikat, zeigeGemme, zeigePassiv, varianten, BEREICHE, finde, verzeichnis };
})(typeof globalThis !== 'undefined' ? globalThis : self);
