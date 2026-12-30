/* PoE2 Forge – Nachschlagen: Suche über alles, Listen je Bereich und Fenster mit Einzelheiten. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, H = W.POE2H, T = W.POE2T, D = W.POE2D, { C, R, $, $$, esc, br, ic, nm, pz, geld, norm, worte } = A;
  const el = () => $('#v-nachschlagen');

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
    return [...nach].map(([pool, l]) => { const ar = new Set(l.map((i) => C.basen[i][8].ar)); return { pool, l, name: l.length > 2 && ar.size === 1 && [...ar][0] ? G.AR[[...ar][0]] : l.length > 3 ? 'Common bases' : l.map((i) => G.basisName(i)).slice(0, 2).join(', ') }; }).sort((a, b) => b.l.length - a.l.length);
  }
  const besteBasis = (l) => l.slice().sort((a, b) => C.basen[b][3] - C.basen[a][3])[0];

  /* ---------------------------------------------------------------- Fenster mit Einzelheiten */
  const verweise = {
    waehrung: (z) => zeigeWaehrung(z.dataset.n), basisinfo: (z) => zeigeBasis(+z.dataset.b), unikat: (z) => zeigeUnikat(+z.dataset.n), gemme: (z) => zeigeGemme(+z.dataset.n), passiv: (z) => zeigePassiv(+z.dataset.n), aufkarte: (z) => aufKarte(+z.dataset.n), begriff: (z) => zeigeBegriff(z.dataset.n), artikel: (z) => zeigeArtikel(z.dataset.id), kampagne: (z) => W.POE2K.oeffne(z.dataset.id), bauf: (z) => W.POE2X.oeffne(z.dataset.id), modinfo: (z) => zeigeMod(z.dataset.n),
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
    return `<h3>Guaranteed mods</h3><div class="liste">${[...g].map(([i, s]) => [i, s, klassenText(s)]).filter((x) => x[2]).map(([i, , t]) => `<div class="posten"><span class="zt"><span>${br(A.modText(i))}</span><small>${C.mods[i][R.ART] === 'p' ? 'Prefix' : 'Suffix'} · Mod level ${C.mods[i][R.LVL]}</small><small class="wo">${t}</small></span></div>`).join('')}</div>`;
  }
  function blutmalHtml(n) {
    if (!/^Bloodvial/.test(n) || !R.WIRKUNG[n]) return '';
    const l = new Map();
    C.basen.forEach((x) => { if (x[7] || x[6] || !R.WIRKUNG[n].fuer(x[2])) return; for (const i of R.blutmale(R.neu(C.basen.indexOf(x), 100), n)) { if (!l.has(i)) l.set(i, new Set()); l.get(i).add(x[2]); } });
    return l.size ? `<h3>Possible Bloodmarks</h3><div class="liste">${[...l].map(([i, s]) => `<div class="posten"><span class="zt"><span>${br(A.modText(i))}</span><small class="wo">${klassenText(s)}</small></span></div>`).join('')}</div>` : '';
  }

  const standVon = (q) => (q.art === 'alt' ? A.datum(D.preise.alt.stand) : A.preise.standGenau);
  /** Preisschild am Ende einer Zeile; leer, wenn kein Preis bekannt ist. */
  const schild = (ex) => (ex ? `<span class="betrag">${geld(ex)}</span>` : '');
  /** Übliche Fassung eines Unikats (eigene Basis, sonst die häufigste). */
  const unikatPreis = (x) => { const l = A.preise.unikat(x[0]); return l.find((y) => y[0] === x[3]) || l[0] || null; };
  function unikatPreisHtml(x) {
    const l = A.preise.unikat(x[0]);
    if (!l.length) return '';
    const u = unikatPreis(x), name = (b) => (A.bNr.has(b) ? G.basisName(A.bNr.get(b)) : b), menge = (y) => (y[2] >= 10000 ? 'over 10,000 listings' : y[2] === 1 ? 'only one listing' : `${A.nf(y[2], 0)} listings`);
    return `<h3>Price</h3><p class="wert"><b>${geld(u[1])}</b> ${menge(u)}</p>${l.length > 1 ? `<div class="liste">${l.filter((y) => y !== u).map((y) => `<div class="posten"><span class="zt"><span>${esc(name(y[0]))}</span><small>${menge(y)}</small></span><span class="betrag knapp">${geld(y[1])}</span></div>`).join('')}</div>` : ''}<p class="klein">Cheapest listings on the market, ${A.datum(D.preise.unikatStand)}. Good rolls cost more.</p>`;
  }

  function zeigeWaehrung(n) {
    const x = A.eintrag(n);
    if (!x) return;
    const rune = A.rNr.has(n), tipp = T.tipp(n), p = A.preise.von(n), alt = !rune && x[8];
    let geaendert = false;
    const f = A.sheet({ titel: esc(n), zu() { if (geaendert && ['bauen', 'preise'].includes(A.jetzt())) A.zeige(); }, bei(e) {
      e.innerHTML = `<div class="dkopf">${A.wBild(n, 72)}<div><p class="klein">${rune ? esc(x[2]) + (x[4] ? ` · from level ${x[4]}` : '') : esc(D.waehrung.kat[x[2]])}${!rune && x[6] > 1 ? ` · stack size ${x[6]}` : ''}</p></div></div>
        ${alt ? `<p class="fehler">${ic.achtung}Can no longer be found in the current version.</p>` : ''}
        ${tipp ? `<p class="tipp">${esc(tipp)}</p>` : ''}
        ${!rune && x[4] ? `<p>${br(x[4])}</p>` : ''}${!rune && x[5] ? `<p class="klein">${br(x[5])}</p>` : ''}
        ${rune ? `<h3>Effect in a socket</h3><div class="liste">${x[7].filter((y) => y[1]).map((y) => `<div class="posten"><span class="zt"><small>${esc(y[0])}</small><span>${br(y[1])}</span></span></div>`).join('') || '<p class="leerh">The game data does not say.</p>'}</div>${x[5] ? `<p class="klein">Limited to: ${br(x[5])}</p>` : ''}` : ''}
        ${garantiertHtml(n)}${blutmalHtml(n)}<div id="tausch"></div>
        ${alt ? '' : `<h3>Price</h3>${p.art === 'geschaetzt' ? '' : `<p class="wert"><b>${geld(p.ex)}</b> each</p>`}<div class="iform"><div class="feld"><label for="w-preis">Your price</label><span class="mitex"><input id="w-preis" type="text" inputmode="decimal" value="${A.nf(p.ex, 2)}"><i>ex</i></span></div></div><p class="klein" id="w-preis-info"></p><div id="w-verlauf"></div>`}`;
      A.tippt(e, verweise);
      const info = () => { const o = $('#w-preis-info', e); if (!o) return; const q = A.preise.von(n), r = W.POE2W.preis(n, {}); const w = $('.wert b', e); if (w) w.textContent = geld(q.ex); o.textContent = q.art === 'eigen' ? `Your own price. Market price from ${standVon(r)}: ${geld(r.ex)}. Clear the field to use it again.` : q.art === 'geschaetzt' ? 'Rough estimate. Enter today’s price if you know it.' : `Market price from ${standVon(q)}. Enter today’s price if it is different.`; };
      info();
      const verlauf = $('#w-verlauf', e); if (verlauf) W.POE2M.inFenster(verlauf, n);
      const i = $('#w-preis', e);
      if (i) i.addEventListener('change', () => { const w = A.zahl(i.value); A.preise.setze(n, Number.isNaN(w) ? null : w); i.value = A.nf(A.preise.ex(n), 2); geaendert = true; info(); A.meldung('Price saved.'); });
      A.daten('rezepte').then(() => {
        const l = D.rezepte.werkbank.filter(([z, zu]) => z === n || zu.some(([y]) => y === n)), t = $('#tausch', e);
        if (t && l.length) t.innerHTML = `<h3>At the Forgemaster’s Bench</h3>${l.slice(0, 6).map((y) => werkbankZeile(y)).join('')}`;
      }).catch(() => {});
    } });
    return f;
  }
  const rTeil = (n, m) => (A.eintrag(n) ? `<button class="wchip" data-tu="waehrung" data-n="${esc(n)}">${A.wBild(n, 26)}<span>${m > 1 ? m + '× ' : ''}${esc(nm(n))}</span></button>` : A.bNr.has(n) ? `<button class="wchip" data-tu="basisinfo" data-b="${A.bNr.get(n)}">${A.basisBild(A.bNr.get(n), 26)}<span>${m > 1 ? m + '× ' : ''}${esc(n)}</span></button>` : `<span class="wchip">${m > 1 ? m + '× ' : ''}${esc(n)}</span>`);
  /** Rezept der Werkbank nach heutigen Preisen: { teile, wert, plus, alt } oder null, wenn ein Preis fehlt. */
  function lohn([z, zu]) {
    const p = [[z, 1], ...zu].map(([n, m]) => [A.preise.von(n), m]);
    if (p.some(([q]) => q.art === 'geschaetzt')) return null;
    const wert = p[0][0].ex, teile = p.slice(1).reduce((s, [q, m]) => s + q.ex * m, 0);
    return { teile, wert, plus: wert - teile, alt: p.some(([q]) => q.art === 'alt') };
  }
  /** [an wie vielen der letzten Tage es sich gelohnt hätte, Tage mit Preisen], höchstens fünf. */
  function dauer([z, zu]) {
    const v = D.verlauf, aus = [0, 0];
    if (!v || v.liga !== D.preise.liga) return aus;
    const n = v.tage.length, am = (x, i) => (x === 'Exalted Orb' ? 1 : (v.preise[x] || [])[i] || 0);
    for (let i = Math.max(0, n - 5); i < n; i++) {
      const wert = am(z, i), l = zu.map(([x, m]) => m * am(x, i));
      if (!wert || l.some((y) => !y)) continue;
      aus[1]++; if (wert >= 1.05 * l.reduce((s, y) => s + y, 0)) aus[0]++;
    }
    return aus;
  }
  /** Was sich gerade lohnt, das Beste zuerst: [[Rezept, Lohn, Dauer], …]. Unter 1 ex oder 10 % bleibt an der Börse nichts übrig, und
      was selten gehandelt wird, springt von Tag zu Tag: Es muss sich an den meisten der letzten Tage gelohnt haben. Erst nach A.daten('rezepte', 'verlauf'). */
  const lohnend = () => D.rezepte.werkbank.map((y) => [y, lohn(y)]).filter(([, x]) => x && !x.alt && x.plus >= 1 && x.wert >= 1.1 * x.teile).map(([y, x]) => [y, x, dauer(y)])
    .filter(([, , t]) => t[1] < 3 || t[0] >= 0.6 * t[1]).sort((x, y) => y[1].plus - x[1].plus);
  /** t = [gelohnt, Tage] nur in der Liste oben. */
  const werkbankZeile = (y, t) => { const x = lohn(y); return `<div class="rezept${t ? ' gewinn' : ''}">${y[1].map(([n, m]) => rTeil(n, m)).join(' ')} ${ic.rechts} ${rTeil(y[0], 1)}${t ? `<b>+${geld(x.plus)}</b>` : ''}${x ? `<small>Parts ${geld(x.teile)}, result ${geld(x.wert)}${t && t[1] > 1 ? `. Paid off on ${t[0] === t[1] ? `all of the last ${t[1]}` : `${t[0]} of the last ${t[1]}`} days` : ''}</small>` : ''}</div>`; };

  function zeigeBasis(b) {
    const x = C.basen[b], e = x[8], w = G.basisWerte(b), bed = G.bedarf(b), i = G.implizit(b), v = varianten(x[2]).find((y) => y.pool === x[4]);
    fenster(G.basisName(b), `<div class="dkopf">${A.basisBild(b, 84)}<div><p class="klein">${esc(A.klasse(x[2]))}${e.ar ? ' · ' + G.AR[e.ar] : ''}</p></div></div>
      ${A.NICHT_IM_SPIEL.has(x[2]) ? `<p class="fehler">${ic.achtung}This weapon type is in the game data but not in the game yet in version 1.0.</p>` : x[7] ? `<p class="hinweis">${x[6] === 2 ? 'You only get it by upgrading a unique at the Verisium Anvil.' : 'This base only exists as a unique.'} It cannot be crafted.</p>` : ''}
      <dl class="werte">${w.map((t) => { const m = t.match(/^(.*?) ([\d–,.]+ ?%?)$/), z = m ? null : t.match(/^([\d–,.]+(?: of [\d–,.]+)?) (.+)$/); return `<div><dt>${esc(m ? m[1] : z ? { s: 'Duration', 'attacks/s': 'Attacks per second', charges: 'Charges used' }[z[2]] || z[2] : '')}</dt><dd>${esc(m ? m[2] : z ? z[1] + (z[2] === 's' ? ' s' : '') : t)}</dd></div>`; }).join('')}${e.bt ? `<div><dt>Movement Speed</dt><dd>${A.nf(e.bt)}%</dd></div>` : ''}<div><dt>Required level</dt><dd>${x[3]}</dd></div>${bed.length ? `<div><dt>Attributes</dt><dd>${bed.join(', ')}</dd></div>` : ''}</dl>
      ${e.fe ? `<p class="iimp">Grants: ${esc(e.fe.join(', '))}</p>` : ''}${i ? `<p class="iimp">${br(i)}</p>` : ''}
      ${e.vs && !x[7] ? `<h3>At the Verisium Anvil</h3><p class="rezept">${rTeil(e.vs[0], 1)} ${e.vs[1].map(([n, m]) => rTeil(n, m)).join(' ')} ${ic.rechts} this base</p>` : ''}
      ${x[7] ? '' : `<div class="knoepfe">${A.NICHT_IM_SPIEL.has(x[2]) ? '' : `<button class="haupt" data-tu="crafte" data-b="${b}">Craft with it</button>`}<button class="knopf" data-tu="mods">Possible mods</button>${A.NICHT_IM_SPIEL.has(x[2]) ? '' : H.link(H.basis(b), 'Find a white one on the trade site')}</div>`}`,
    (h, f) => A.tippt(h, { mods() { f.zu(); modAnsicht.k = x[2]; modAnsicht.pool = v ? v.pool : x[4]; A.vergissLage('mods'); A.gehe('mods'); } }));
  }

  function zeigeMod(schl) {
    const e = modVerzeichnis().find((x) => x.art + x.en === schl);
    if (!e) return;
    const klassen = [...e.wo.keys()].filter((k) => !A.NICHT_IM_SPIEL.has(k)), st = { k: klassen.length === 1 ? klassen[0] : '', v: 0 };
    A.sheet({ titel: esc(A.famText(e)), bei(h) {
      const zeig = () => {
        const l = st.k ? e.wo.get(st.k) : [], x = l[Math.min(st.v, l.length - 1)], vs = st.k ? varianten(st.k) : [];
        h.innerHTML = `<p class="klein">${e.art === 'p' ? 'Prefix' : 'Suffix'}${G.QUELLE[e.quelle] ? ' · ' + G.QUELLE[e.quelle] : ''}</p><p>On which item?</p><div class="chips um">${klassen.map((k) => `<button data-tu="k" data-k="${esc(k)}" aria-pressed="${st.k === k}">${esc(A.klasse(k))}</button>`).join('')}</div>
          ${x ? `${l.length > 1 ? `<div class="chips um">${l.map((y, n) => `<button data-tu="v" data-n="${n}" aria-pressed="${n === st.v}">${esc((vs.find((z) => z.pool === y.pool) || { name: 'Other' }).name)}</button>`).join('')}</div>` : ''}
          <div class="stufen">${x.f.stufen.map((s) => `<div class="stufe"><b class="t">${G.stufe(s)}</b><span class="zt"><span>${br(A.modText(s.i))}</span><small>${[`Mod level ${s.l}`, s.q === 'normal' ? pz(G.anteil(x.pool, 100, Object.assign({}, x.f, { stufen: [s] }), 0, '')) + ' per roll' : G.QUELLE[s.q], s.gar.map((y) => esc(nm(y))).join(', ')].filter(Boolean).join(' · ')}</small></span></div>`).join('')}</div>
          ${x.f.quelle === 'baum' || !vs.some((z) => z.pool === x.pool) ? '' : `<button class="haupt" data-tu="crafteMod" data-k="${esc(st.k)}" data-p="${x.pool}" data-f="${x.f.schl}" data-i="${(x.f.stufen.filter((s) => s.q === x.f.quelle)[2] || x.f.stufen[0]).i}">Craft this mod</button>`}` : ''}`;
      };
      A.tippt(h, Object.assign({}, verweise, { k(z) { st.k = z.dataset.k; st.v = 0; zeig(); }, v(z) { st.v = +z.dataset.n; zeig(); } }));
      zeig();
    } });
  }

  /** Unikat-Bild; fehlt es, steht das der Basis da. */
  const uBild = (x, px) => (x[5] < 0 && A.bNr.has(x[3]) ? A.basisBild(A.bNr.get(x[3]), px) : A.bild('unikate', x[5], px));
  async function zeigeUnikat(n) {
    await A.daten('unikate', 'rezepte'); await W.POE2X.laden();
    const x = D.unikate[n], l = x[6].filter((y, i) => x[6].findIndex((z) => z[0] === y[0] && z[1] === y[1]) === i), zeilen = (m) => m.map((y) => `<p>${br(y[0])}</p>`).join(''), imp = l.filter((y) => y[1] & 1), fest = l.filter((y) => !(y[1] & 3)), va = l.filter((y) => (y[1] & 3) === 2), einz = D.rezepte.einzig.find((y) => y[1] === x[0]);
    fenster(x[0], `<article class="item r3"><header class="ikopf"><span class="ibild">${uBild(x, 84)}</span><div><h1>${esc(x[0])}</h1><p>${esc(x[3])}</p></div></header>
        ${imp.length ? `<div class="iimp">${zeilen(imp)}</div>` : ''}<div class="iuni">${zeilen(fest)}</div>${va.length ? `<h3>Differs from item to item</h3><div class="iuni">${zeilen(va)}</div>` : ''}</article>
      <p class="klein">${[x[2] ? esc(A.klasse(x[2])) : '', x[7] ? `from level ${x[7]}` : '', x[8] ? esc(x[8]) : ''].filter(Boolean).join(' · ')}</p>
      ${l.length ? '' : `<p class="tipp">${UNBEKANNT[x[0]] || 'The values of this unique are not in the free game data yet.'}</p>`}${unikatPreisHtml(x)}
      ${einz ? `<h3>Upgrade at the Verisium Anvil</h3><p class="rezept">${einz[3].map(([m, z]) => rTeil(m, z)).join(' ')} ${ic.rechts} ${rTeil(einz[0], 1)}</p>` : ''}${W.POE2X.mitHtml('unikat', x[0])}
      <div class="knoepfe">${H.link(H.unikat(x), 'Find on the trade site')}${A.bNr.has(x[3]) ? `<button class="knopf" data-tu="basisinfo" data-b="${A.bNr.get(x[3])}">View base</button>` : ''}</div>`);
  }

  const UNBEKANNT = { 'Tabula Rasa': 'Has no mods. Its value is its six sockets.' };

  const GART = { f: 'Skill', w: 'Spirit', u: 'Support' }, GFARBE = { r: 'Strength', g: 'Dexterity', b: 'Intelligence', w: 'no attribute' };
  async function zeigeGemme(n) {
    await A.daten('gemmen'); await W.POE2X.laden();
    const x = D.gemmen[n];
    fenster(x[0], `<div class="dkopf">${A.bild('gemmen', x[12], 64)}<div><p class="klein">${GART[x[2]]}${x[13] ? ', Lineage' : ''} · ${GFARBE[x[3]]}</p>${x[4].length ? `<p class="klein">${x[4].map(esc).join(', ')}</p>` : ''}</div></div>
      <p>${br(x[5])}</p>
      <dl class="werte">${x[6] ? `<div><dt>Uncut gem from level</dt><dd>${x[6]}</dd></div>` : ''}${x[7] ? `<div><dt>${x[4].includes('Spell') ? 'Cast time' : 'Use time'}</dt><dd>${A.nf(x[7], 2)} s</dd></div>` : ''}${x[8] ? `<div><dt>Cost</dt><dd>${esc(x[8])}</dd></div>` : ''}${x[11].length ? `<div><dt>Group</dt><dd>${x[11].map(esc).join(', ')}</dd></div>` : ''}</dl>
      ${gemmePreis(x) ? `<h3>Price</h3><p class="wert"><b>${geld(gemmePreis(x))}</b></p><p class="klein">Market price from ${A.preise.standGenau}.</p><div class="knoepfe">${H.link(H.gemme(x), 'Find on the trade site')}</div>` : ''}
      ${x[9].length ? `<h3>Stats${x[10] > 1 ? ` at level ${x[10]}` : ''}</h3><div class="iuni blau">${x[9].map((t) => `<p>${br(t)}</p>`).join('')}</div>` : ''}
      ${x[14].length ? `<h3>Recommended supports</h3><div class="wolke">${x[14].map((y) => { const g = D.gemmen[y]; return `<button class="wchip" data-tu="gemme" data-n="${y}">${A.bild('gemmen', g[12], 26)}<span>${esc(g[0])}</span></button>`; }).join('')}</div>` : ''}${W.POE2X.mitHtml('gemme', x[0])}`);
  }
  const gemmePreis = (x) => (x[0] in D.preise.liste ? D.preise.liste[x[0]] : 0);
  const PART = { k: 'Keystone', n: 'Notable', a: 'Ascendancy' };
  async function zeigePassiv(n) {
    await A.daten('passive');
    const x = D.passive.liste[n];
    fenster(x[0], `<p class="klein">${PART[x[2]]}${x[4] ? ' · ' + esc(D.passive.asz[x[4]][0]) : ''}</p><div class="iuni blau">${x[3].split('\n').map((t) => `<p>${br(t)}</p>`).join('')}</div>
      ${x[5].length ? `<h3>Amulet anointing</h3><p>These three liquid emotions give an amulet this passive:</p><p class="rezept">${x[5].map((y) => rTeil(y, 1)).join(' ')}</p>` : ''}
      <button class="knopf" data-tu="aufkarte" data-n="${n}">${ic.karte}Show on the map</button>`);
  }
  async function aufKarte(n) { try { await A.daten('baum'); } catch (e) { /* die Karte sagt es selbst */ } const x = D.passive.liste[n]; W.POE2I.zu({ name: x[0], blatt: x[2] === 'a' ? 's' : 'p', von: x[4] ? D.passive.asz[x[4]][0] : '' }); }
  let begriffe = null;
  const markiert = (t) => esc(t).replace(/\[([^\]|]+)\|([^\]]+)\]/g, (_, k, x) => (begriffe.has(k) ? `<button class="link" data-tu="begriff" data-n="${k}">${x}</button>` : x)).replace(/\[([^\]]+)\]/g, (_, k) => (begriffe.has(k) ? `<button class="link" data-tu="begriff" data-n="${k}">${k}</button>` : k)).replace(/\n/g, '<br>');
  async function zeigeBegriff(k) {
    await A.daten('glossar');
    if (!begriffe) begriffe = new Map(D.glossar.map((x, i) => [x[0], i]));
    const x = D.glossar[begriffe.get(k)];
    if (x) fenster(x[1], `<p>${markiert(x[3])}</p>`);
  }
  function zeigeArtikel(id) {
    const a = T.ARTIKEL.find((x) => x.id === id);
    if (a) fenster(a.t, `<div class="artikel">${G.mitChips(a.x)}</div>`);
  }

  /* ---------------------------------------------------------------- Zeilen */
  const Z = {
    basis: (i) => `<button class="zeile" data-tu="basisinfo" data-b="${i}">${A.basisBild(i, 48)}<span class="zt"><b>${esc(G.basisName(i))}</b><small>${[esc(A.klasse(C.basen[i][2])), C.basen[i][7] ? 'unique only' : '', `Level ${C.basen[i][3]}`].filter(Boolean).concat(G.basisWerte(i).slice(0, 3)).join(' · ')}</small></span></button>`,
    waehrung: (n) => { const x = A.eintrag(n); return `<button class="zeile" data-tu="waehrung" data-n="${esc(n)}">${A.wBild(n, 44)}<span class="zt"><b>${esc(n)}</b><small>${A.rNr.has(n) ? esc((x[7].find((y) => y[1]) || ['', '']).join(': ').replace(/\n/g, ' / ')) : x[8] ? 'can no longer be found' : esc(kurzBeschr(x[4]))}</small></span>${schild(A.preise.bekannt(n))}</button>`; },
    unikat: (n) => { const x = D.unikate[n], y = x[6].find((z) => !(z[1] & 1)) || x[6][0]; return `<button class="zeile" data-tu="unikat" data-n="${n}">${uBild(x, 48)}<span class="zt"><b class="fu">${esc(x[0])}</b><small>${esc(x[3])}</small>${y ? `<small>${esc(y[0].replace(/\n/g, ' / '))}</small>` : ''}</span>${schild((unikatPreis(x) || [])[1])}</button>`; },
    gemme: (n) => { const x = D.gemmen[n]; return `<button class="zeile" data-tu="gemme" data-n="${n}">${A.bild('gemmen', x[12], 40)}<span class="zt"><b>${esc(x[0])}</b><small>${[GART[x[2]], x[4].slice(0, 4).map(esc).join(', ')].filter(Boolean).join(' · ')}</small></span>${schild(gemmePreis(x))}</button>`; },
    passiv: (n) => { const x = D.passive.liste[n]; return `<button class="zeile" data-tu="passiv" data-n="${n}"><span class="zt"><b>${esc(x[0])}</b><small>${x[2] === 'a' ? esc(D.passive.asz[x[4]][0]) + ': ' : x[2] === 'k' ? 'Keystone: ' : ''}${esc(x[3].replace(/\n/g, ' / '))}</small></span></button>`; },
    begriff: (n) => { const x = D.glossar[n]; return `<button class="zeile" data-tu="begriff" data-n="${esc(x[0])}"><span class="zt"><b>${esc(x[1])}</b><small>${esc(kurzBeschr(ohneMarke(x[3])))}</small></span></button>`; },
    mod: (e) => `<button class="zeile" data-tu="modinfo" data-n="${esc(e.art + e.en)}"><span class="zt"><b>${esc(A.famText(e))}</b><small>${e.art === 'p' ? 'Prefix' : 'Suffix'} · ${klassenText(e.wo.keys()) || 'only weapons that are not in the game yet'}</small></span></button>`,
    artikel: (a) => `<button class="zeile" data-tu="artikel" data-id="${a.id}"><span class="zt"><b>${esc(a.t)}</b><small>${esc(a.k)}</small></span><i class="pf">${ic.rechts}</i></button>`,
  };
  const kurzBeschr = (t) => { let x = t.replace(/^While this item is active in your inventory,? ?/i, '').replace(/\n/g, ' '); x = x.charAt(0).toUpperCase() + x.slice(1); return x.length > 130 ? x.slice(0, 127).replace(/ \S*$/, '') + ' …' : x; };

  /* ---------------------------------------------------------------- Bereiche */
  const kein = (x) => !/DNT/.test(x);
  /* In der Suche zählen auch die deutschen Namen, falls jemand sie eintippt. */
  const BEREICHE = {
    basen: { t: 'Bases', d: 'Armour, weapons, jewellery', laden: [], bild: () => A.artBild.Helmet && A.bild('basen', A.artBild.Helmet[1], 40), daten: () => C.basen.map((x, i) => i).filter((i) => C.basen[i][7] < 2), text: (i) => { const x = C.basen[i]; return [x[0] + ' ' + x[1], (x[8].ie || '') + ' ' + (x[8].fe || []).join(' ')]; }, zeile: Z.basis },
    mods: { t: 'Mods and tiers', d: 'What can roll where, how often and from which level', laden: [], bild: () => A.wBild('Exalted Orb', 40), daten: modVerzeichnis, text: (e) => [e.en + ' ' + e.de, G.kurzname(e)], zeile: Z.mod },
    waehrung: { t: 'Currency and omens', d: 'Orbs, essences, bones, Forgemarks', laden: [], bild: () => A.wBild('Divine Orb', 40), daten: () => D.waehrung.liste.map((x) => x[0]), text: (n) => { const x = A.eintrag(n); return [x[0] + ' ' + x[1] + ' ' + x[3], x[4]]; }, zeile: Z.waehrung },
    runen: { t: 'Runes, soul cores, idols', d: 'What they do in a socket', laden: [], bild: () => A.wBild('Greater Iron Rune', 40), daten: () => D.waehrung.runen.map((x) => x[0]), text: (n) => { const x = A.eintrag(n); return [x[0] + ' ' + x[1], x[7].map((y) => y.join(' ')).join(' ')]; }, zeile: Z.waehrung },
    unikate: { t: 'Uniques', d: 'All unique items', laden: ['unikate'], bild: () => A.bild('basen', A.artBild.Amulet[1], 40), daten: () => D.unikate.map((_, i) => i), text: (i) => { const x = D.unikate[i]; return [x[0] + ' ' + x[1], x[3] + ' ' + x[4] + ' ' + x[6].map((y) => y[0]).join(' ')]; }, zeile: Z.unikat },
    gemmen: { t: 'Gems', d: 'Skills, Spirit, supports', laden: ['gemmen'], bild: () => A.wBild('Uncut Skill Gem (Level 20)', 40), daten: () => D.gemmen.map((_, i) => i), text: (i) => { const x = D.gemmen[i]; return [x[0] + ' ' + x[1], x[4].join(' ') + ' ' + x[5]]; }, zeile: Z.gemme },
    passive: { t: 'Passives and anointing', d: 'Keystones, ascendancies, amulet recipes', laden: ['passive'], bild: () => A.wBild('Concentrated Liquid Isolation', 40), daten: () => D.passive.liste.map((_, i) => i).filter((i) => { const x = D.passive.liste[i]; return kein(x[0]) && (!x[4] || kein(D.passive.asz[x[4]][0])); }), text: (i) => { const x = D.passive.liste[i]; return [x[0] + ' ' + x[1], x[3] + (x[4] ? ' ' + D.passive.asz[x[4]].join(' ') : '') + ' ' + x[5].join(' ')]; }, zeile: Z.passiv },
    builds: { t: 'Builds', d: 'The best ones right now, with tree, skills and gear', laden: ['builds'], bild: () => ic.pokal, daten: () => W.POE2X.rang(), text: (x) => W.POE2X.suchtext(x), zeile: (x) => W.POE2X.zeile(x, true) },
    kampagne: { t: 'Campaign', d: 'Permanent rewards to tick off', laden: ['kampagne'], bild: () => ic.karte, daten: () => D.kampagne.liste.map((x) => x.id), text: (id) => W.POE2K.text(id), zeile: (id) => W.POE2K.zeile(id) },
    glossar: { t: 'Glossary', d: 'What does this word mean in the game?', laden: ['glossar'], bild: () => ic.buch, daten: () => D.glossar.map((_, i) => i).filter((i) => kein(D.glossar[i][1])), text: (i) => { const x = D.glossar[i]; return [x[1] + ' ' + x[2], ohneMarke(x[3])]; }, zeile: Z.begriff },
    rezepte: { t: 'Recipes', d: 'Bench, rune shapes, what pays off today', laden: ['rezepte'], bild: () => A.wBild('Verisium', 40) },
    wissen: { t: 'Basics', d: 'Crafting made simple', laden: [], bild: () => ic.info, daten: () => T.ARTIKEL, text: (a) => [a.t + ' ' + a.k, a.x.replace(/<[^>]+>|[{}]/g, ' ')], zeile: Z.artikel },
  };
  /* Ein Eintrag als Text ohne Oberfläche, für „Ask Claude“ (fragen.js): erste Zeile Name, Art und Preis, dann was man wissen muss */
  const zeilen1 = (t) => String(t || '').replace(/\n/g, ' / '), wo = (s) => [...s].filter((k) => !A.NICHT_IM_SPIEL.has(k)).map((k) => A.klasse(k)).join(', ') || 'only weapons that are not in the game yet';
  const preisWort = (n) => { const p = A.preise.bekannt(n); return p === null ? 'price unknown' : `price ${geld(p)}`; };
  const INWORTEN = {
    waehrung(n) {
      const x = A.eintrag(n), g = garantiert(n), rez = D.rezepte ? D.rezepte.werkbank.filter(([z, zu]) => z === n || zu.some(([y]) => y === n)).slice(0, 4) : [];
      return [`${n} (${D.waehrung.kat[x[2]]}${x[8] ? ', can no longer be found in this version' : ''}), ${preisWort(n)}`, zeilen1(x[4]), zeilen1(x[5]), T.tipp(n) ? `Tip: ${T.tipp(n)}` : '',
        g ? `Guaranteed mods: ${[...g].slice(0, 14).map(([i, s]) => `${zeilen1(A.modText(i))} (${C.mods[i][R.ART] === 'p' ? 'prefix' : 'suffix'}, mod level ${C.mods[i][R.LVL]}) on ${wo(s)}`).join('; ')}` : '',
        rez.length ? `Forgemaster’s Bench: ${rez.map(([z, zu]) => `${zu.map(([y, m]) => `${m}x ${y}`).join(' + ')} gives ${z}`).join('; ')}` : ''];
    },
    runen(n) { const x = A.eintrag(n); return [`${n} (${x[2]}), ${preisWort(n)}`, `In a socket: ${x[7].filter((y) => y[1]).map((y) => `${y[0]}: ${zeilen1(y[1])}`).join('; ')}`, x[5] ? `Limited to: ${zeilen1(x[5])}` : '']; },
    unikate(i) { const x = D.unikate[i], u = unikatPreis(x); return [`${x[0]} (unique ${x[3]}${x[7] ? `, from level ${x[7]}` : ''}), ${u ? `cheapest listing ${geld(u[1])}, ${A.nf(u[2], 0)} listings` : 'price unknown'}`, x[6].map((y) => zeilen1(y[0])).join('; '), x[8] ? `Source: ${x[8]}` : '']; },
    gemmen(i) {
      const x = D.gemmen[i];
      return [`${x[0]} (${{ f: 'skill gem', w: 'Spirit gem', u: 'support gem' }[x[2]]}${x[13] ? ', Lineage' : ''}, ${GFARBE[x[3]]}; ${x[4].join(', ')})${gemmePreis(x) ? `, price ${geld(gemmePreis(x))}` : ''}`, zeilen1(x[5]), [x[6] ? `Uncut gem from level ${x[6]}` : '', x[8] ? `cost ${x[8]}` : ''].filter(Boolean).join(', '),
        x[9].length ? `Stats${x[10] > 1 ? ` at level ${x[10]}` : ''}: ${x[9].map(zeilen1).join('; ')}` : '', x[14].length ? `Recommended supports: ${x[14].map((y) => D.gemmen[y][0]).join(', ')}` : ''];
    },
    passive(i) { const x = D.passive.liste[i]; return [`${x[0]} (${x[2] === 'k' ? 'keystone' : x[2] === 'n' ? 'notable passive' : `${D.passive.asz[x[4]][0]} ascendancy passive`})`, zeilen1(x[3]), x[5].length ? `Amulet anointing: ${x[5].join(' + ')}` : '']; },
    basen(i) { const x = C.basen[i]; return [`${G.basisName(i)} (base, ${A.klasse(x[2])}${x[8].ar ? `, ${G.AR[x[8].ar]}` : ''}, required level ${x[3]}${x[7] ? ', exists only as a unique' : ''}${A.NICHT_IM_SPIEL.has(x[2]) ? ', not in the game yet' : ''})`, G.basisWerte(i).join(', '), G.implizit(i) ? `Implicit: ${zeilen1(G.implizit(i))}` : '', x[8].fe ? `Grants: ${x[8].fe.join(', ')}` : '']; },
    mods(e) {
      const k = [...e.wo.keys()].filter((y) => !A.NICHT_IM_SPIEL.has(y))[0] || [...e.wo.keys()][0], f = e.wo.get(k)[0].f;
      return [`Mod “${zeilen1(A.famText(e))}” (${e.art === 'p' ? 'prefix' : 'suffix'}${G.QUELLE[e.quelle] ? ', ' + G.QUELLE[e.quelle] : ''}), can be on: ${wo(e.wo.keys())}`, `Tiers on ${A.klasse(k)}: ${f.stufen.slice(0, 9).map((s) => `${G.stufe(s)} ${zeilen1(A.modText(s.i))} (mod level ${s.l}${s.gar.length ? ', guaranteed by ' + s.gar.join(' or ') : ''})`).join('; ')}`];
    },
    glossar(i) { const x = D.glossar[i]; return [`“${x[1]}” (game term)`, zeilen1(ohneMarke(x[3]))]; },
    wissen(a) { return [`Guide “${a.t}”`, a.x.replace(/\}\s+(?=\{)/g, ', ').replace(/<\/(?:p|li|h3)>/g, ' ').replace(/<[^>]+>|[{}]/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ')]; },
    kampagne(id) { const [n, t] = W.POE2K.text(id); return [`Campaign reward: ${n}`, t.replace(/ campaign permanent rewards$/, '')]; },
    builds(x) { return [`Build “${x.b.name}” (${x.b.asz}), tier ${x.stufe}`, x.b.kurz]; },
  };
  const inWorten = (b, x) => INWORTEN[b](x).filter(Boolean);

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
    e.innerHTML = `<div class="spalte"><h1>Look up</h1><label class="suchfeld gross">${ic.lupe}<input id="alles-suche" type="search" placeholder="Mod, currency, unique, gem …" aria-label="Search everything" autocomplete="off" value="${esc(suchtext)}"></label><div id="treffer"></div></div>`;
    const i = $('#alles-suche', e);
    let uhr = 0;
    i.addEventListener('input', () => { suchtext = i.value; clearTimeout(uhr); uhr = setTimeout(sucheAlles, 180); });
    sucheAlles();
  });
  async function sucheAlles() {
    const w = worte(suchtext), z = $('#treffer'), meins = ++suchNr;
    if (!z) return;
    if (suchtext.trim().length < 2) { z.innerHTML = `<div class="liste bereiche">${Object.entries(BEREICHE).map(([k, b]) => `<a class="zeile" href="#${k}"><span class="bbild">${b.bild()}</span><span class="zt"><b>${b.t}</b><small>${b.d}</small></span><i class="pf">${ic.rechts}</i></a>${k === 'passive' ? `<a class="zeile" href="#baum"><span class="bbild">${ic.baum}</span><span class="zt"><b>Tree maps</b><small>Passive tree, ascendancies, atlas and Genesis tree</small></span><i class="pf">${ic.rechts}</i></a>` : ''}`).join('')}</div>`; return; }
    if (!D.gemmen || !D.unikate || !D.glossar || !D.passive || !D.kampagne || !D.builds) { z.innerHTML = '<div class="rechnet"><progress aria-label="Loading"></progress></div>'; try { await A.daten('unikate', 'gemmen', 'glossar', 'passive', 'kampagne', 'builds'); } catch (e) { /* dann eben ohne */ } }
    if (meins !== suchNr || !z.isConnected) return;
    let html = '';
    for (const k of ['waehrung', 'mods', 'basen', 'unikate', 'gemmen', 'builds', 'runen', 'passive', 'kampagne', 'glossar', 'wissen']) {
      if (BEREICHE[k].laden.some((x) => !D[x])) continue;
      const l = finde(k, w);
      if (l.length) html += `<h2 class="mitlink">${BEREICHE[k].t}${l.length > 5 ? `<button class="link" data-tu="alle" data-k="${k}">All ${A.nf(l.length, 0)}</button>` : ''}</h2><div class="liste">${l.slice(0, 5).map(BEREICHE[k].zeile).join('')}</div>`;
    }
    z.innerHTML = html || `<p class="leerh">Nothing found. Try a shorter word.</p><button class="knopf nurclaude" data-tu="nfrag">${ic.frage}Ask Claude</button>`;
  }

  /* ---------------------------------------------------------------- Bereichslisten mit Filtern */
  const st = {}; // je Bereich: { suche, f1, f2 }
  const zust = (k) => st[k] || (st[k] = { suche: '', f1: '', f2: '' });
  const rang = new Map(G.GRUPPEN.flatMap(([, l]) => l).map((k, n) => [k, n])), artRang = (i) => (rang.has(C.basen[i][2]) ? rang.get(C.basen[i][2]) : 99);
  const nachName = (l) => (a, b) => l()[a][0].localeCompare(l()[b][0], 'en');
  const FILTER = {
    basen: { wahl: () => [['', 'All types']].concat(G.GRUPPEN.flatMap(([, l]) => l).map((k) => [k, A.klasse(k)])), chips: [['', 'Normal'], ['1', 'Runeforged'], ['u', 'Unique only']], ok: (i, s) => (!s.f1 || C.basen[i][2] === s.f1) && (s.suche && !s.f2 ? true : s.f2 === 'u' ? C.basen[i][7] === 1 : !C.basen[i][7] && String(C.basen[i][6]) === (s.f2 || '0')), ordne: (a, b) => artRang(a) - artRang(b) || C.basen[b][3] - C.basen[a][3] },
    waehrung: { wert: (n) => A.preise.bekannt(n) || 0, chips: () => [['', 'All']].concat(Object.entries(D.waehrung.kat)), ok: (n, s) => !s.f2 || A.eintrag(n)[2] === s.f2 },
    runen: { wert: (n) => A.preise.bekannt(n) || 0, chips: () => [['', 'All']].concat([...new Set(D.waehrung.runen.map((x) => x[2]))].map((t) => [t, { Rune: 'Runes', 'Soul Core': 'Soul Cores', Idol: 'Idols', 'Abyssal Eye': 'Abyssal Eyes' }[t] || t])), ok: (n, s) => !s.f2 || A.eintrag(n)[2] === s.f2 },
    unikate: { wert: (i) => (unikatPreis(D.unikate[i]) || [0, 0])[1], wahl: () => [['', 'All types']].concat([...new Set(D.unikate.map((x) => x[2]).filter(Boolean))].map((k) => [k, A.klasse(k)]).sort((a, b) => a[1].localeCompare(b[1], 'en'))), ok: (i, s) => !s.f1 || D.unikate[i][2] === s.f1, ordne: nachName(() => D.unikate) },
    gemmen: { wert: (i) => gemmePreis(D.gemmen[i]), chips: [['', 'All'], ['f', 'Skills'], ['w', 'Spirit'], ['u', 'Supports'], ['l', 'Lineage']], wahl: () => [['', 'All attributes'], ['r', 'Strength'], ['g', 'Dexterity'], ['b', 'Intelligence']], ok: (i, s) => (!s.f1 || D.gemmen[i][3] === s.f1) && (!s.f2 || (s.f2 === 'l' ? D.gemmen[i][13] : D.gemmen[i][2] === s.f2)), ordne: nachName(() => D.gemmen) },
    passive: { chips: [['', 'All'], ['k', 'Keystones'], ['s', 'Can be anointed'], ['a', 'Ascendancy']], wahl: (s) => (s.f2 === 'a' ? [['', 'All ascendancies']].concat(Object.entries(D.passive.asz).filter(([, v]) => kein(v[0])).map(([k, v]) => [k, v[0]]).sort((a, b) => a[1].localeCompare(b[1], 'en'))) : null), ok: (i, s) => { const x = D.passive.liste[i]; return (!s.f2 || (s.f2 === 's' ? x[5].length > 0 : x[2] === s.f2)) && (s.f2 !== 'a' || !s.f1 || x[4] === s.f1); }, ordne: nachName(() => D.passive.liste) },
    glossar: { ok: () => true, ordne: (a, b) => D.glossar[a][1].localeCompare(D.glossar[b][1], 'en') },
    wissen: { ok: () => true },
  };
  const kopf = (t) => `<a class="zurueck" href="#nachschlagen">${ic.links}Look up</a><h1>${t}</h1>`;

  async function bereich(k, e) {
    const b = BEREICHE[k], f = FILTER[k], s = zust(k);
    if (b.laden.some((x) => !D[x])) {
      e.innerHTML = `<div class="spalte">${kopf(b.t)}<div class="rechnet"><progress aria-label="Loading"></progress></div></div>`;
      try { await A.daten(...b.laden); } catch (x) { if (A.jetzt() === k) e.innerHTML = `<div class="spalte">${kopf(b.t)}<p class="fehler">${ic.achtung}The data could not be loaded. Are you offline?</p></div>`; return; }
      if (A.jetzt() !== k) return;
    }
    const chips = typeof f.chips === 'function' ? f.chips() : f.chips;
    e.innerHTML = `<div class="spalte">${kopf(b.t)}<label class="suchfeld">${ic.lupe}<input id="b-suche" type="search" placeholder="Search" autocomplete="off" value="${esc(s.suche)}"></label><div id="b-filter"></div><div class="mitpunkt"><p class="klein" id="b-zahl"></p>${f.wert ? '<button class="link" data-tu="bteuer"></button>' : ''}</div><div class="liste" id="b-liste"></div></div>`;
    const zeig = () => {
      const wahl = f.wahl && f.wahl(s);
      $('#b-filter', e).innerHTML = `${wahl ? `<select id="b-wahl" aria-label="Selection">${wahl.map(([v, t]) => `<option value="${esc(v)}"${s.f1 === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>` : ''}${chips ? `<div class="chips">${chips.map(([v, t]) => `<button data-tu="bchip" data-v="${esc(v)}" aria-pressed="${s.f2 === v}">${esc(t)}</button>`).join('')}</div>` : ''}`;
      const w = worte(s.suche);
      let l = finde(k, w, (x) => f.ok(x, s));
      if (!w.length && f.ordne) l = l.slice().sort(f.ordne);
      if (f.wert) { const t = $('[data-tu=bteuer]', e), wert = new Map(l.map((x) => [x, f.wert(x)])); t.hidden = ![...wert.values()].some(Boolean); t.textContent = s.teuer ? 'Normal order' : 'Most expensive first'; if (s.teuer) l = l.slice().sort((a, c) => wert.get(c) - wert.get(a)); }
      $('#b-zahl', e).textContent = l.length ? `${A.nf(l.length, 0)} ${l.length === 1 ? 'entry' : 'entries'}` : '';
      if (l.length) A.liste($('#b-liste', e), l, b.zeile, 40); else $('#b-liste', e).innerHTML = '<p class="leerh">Nothing found.</p>';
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
      e.innerHTML = `<div class="spalte">${kopf('Mods and tiers')}<div class="artzeile"><div class="feld"><label for="m-art">Item</label><select id="m-art">${G.GRUPPEN.map(([t, l]) => `<optgroup label="${t}">${l.map((k) => `<option value="${esc(k)}"${k === modAnsicht.k ? ' selected' : ''}>${esc(A.klasse(k))}</option>`).join('')}</optgroup>`).join('')}</select></div><div class="feld"><label for="m-ilvl">Item level</label><span class="stepper"><button data-tu="milvl" data-d="-1" aria-label="Lower item level">${ic.minus}</button><input id="m-ilvl" type="text" inputmode="numeric" value="${modAnsicht.ilvl}"><button data-tu="milvl" data-d="1" aria-label="Raise item level">${ic.plus}</button></span></div></div>
        ${v.length > 1 ? `<div class="chips">${v.map((x) => `<button data-tu="mvar" data-p="${x.pool}" aria-pressed="${x.pool === modAnsicht.pool}">${esc(x.name)}</button>`).join('')}</div>` : ''}<div id="m-liste"></div><p class="klein">The percentage says how often a mod comes when one is added on its side. These are community estimates.</p></div>`;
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
    e.innerHTML = `<div class="spalte">${kopf('Recipes')}<div class="rechnet"><progress aria-label="Loading"></progress></div></div>`;
    try { await A.daten('rezepte', 'unikate', 'verlauf'); } catch (x) { if (A.jetzt() === 'rezepte') e.innerHTML = `<div class="spalte">${kopf('Recipes')}<p class="fehler">${ic.achtung}The data could not be loaded. Are you offline?</p></div>`; return; }
    if (A.jetzt() !== 'rezepte') return;
    const X = D.rezepte, ARTEN = { werkbank: ['Bench', 'At the Forgemaster’s Bench (from act 3 on) you turn several items into a new one, often 3 to 1.'], runenformen: ['Rune shapes', 'Expedition rewards: put in the runes in this order.'], einzig: ['Upgrade uniques', 'At the Verisium Anvil a unique gets a better base.'] };
    const zeile = { werkbank: (y) => werkbankZeile(y), runenformen: (y) => `<div class="rezept">${y[1] > 1 ? y[1] + '× ' : ''}${rTeil(y[0], 1)}<small>${y[2] ? `Area level ${y[2][0]}${y[2][1] ? ' to ' + y[2][1] : ' and higher'}` : ''}${y[4] ? ' · from a quest' : ''}</small><p>${y[3].map(esc).join(', ')}</p></div>`, einzig: (y) => `<div class="rezept"><b class="fu">${esc(y[1])}</b><small>${esc(y[2])} ${ic.rechts} ${esc(y[0])}</small><p>${y[3].map(([n, m]) => rTeil(n, m)).join(' ')}</p></div>` };
    const de = (n) => (A.eintrag(n) || C.basen[A.bNr.get(n)] || D.unikate.find((x) => x[0] === n) || ['', ''])[1];
    const text = { werkbank: (y) => [y[0], ...y[1].map(([n]) => n)], runenformen: (y) => [y[0], ...y[3]], einzig: (y) => y.slice(0, 3) }, wort = new Map(), alles = (y) => { if (!wort.has(y)) wort.set(y, norm(text[rez.art](y).map((n) => n + ' ' + de(n)).join(' '))); return wort.get(y); };
    const zeig = () => {
      e.innerHTML = `<div class="spalte">${kopf('Recipes')}<div class="chips">${Object.entries(ARTEN).map(([k, x]) => `<button data-tu="rez" data-k="${k}" aria-pressed="${k === rez.art}">${x[0]}</button>`).join('')}</div><p class="unter">${ARTEN[rez.art][1]}</p><label class="suchfeld">${ic.lupe}<input id="r-suche" type="search" placeholder="Search" autocomplete="off" value="${esc(rez.suche)}"></label><div id="r-lohnt"></div><div class="liste" id="r-liste"></div></div>`;
      const gut = rez.art === 'werkbank' ? lohnend().slice(0, 8) : [];
      const oben = () => { $('#r-lohnt', e).innerHTML = !gut.length || rez.suche ? '' : `<h2>Worth it today</h2><p class="klein">Here the result sells for more than its parts cost, at the prices of ${A.preise.stand}. Prices of rare things jump, so check both in the game before you buy parts.</p><div class="liste">${gut.map(([y, , t]) => werkbankZeile(y, t)).join('')}</div><h2>All recipes</h2>`; };
      const fuelle = () => { oben(); const w = worte(rez.suche), l = X[rez.art].filter((y) => { const t = alles(y); return w.every((z) => t.includes(z)); }); if (l.length) A.liste($('#r-liste', e), l, zeile[rez.art], 40); else $('#r-liste', e).innerHTML = '<p class="leerh">Nothing found.</p>'; };
      $('#r-suche', e).addEventListener('input', (x) => { rez.suche = x.target.value; fuelle(); });
      fuelle();
    };
    rez.zeig = zeig;
    zeig();
  });

  A.tippt(el(), Object.assign({}, verweise, {
    alle(z) { const k = z.dataset.k; if (k === 'mods' || k === 'kampagne' || k === 'builds') { alleIm(k); return; } Object.assign(zust(k), { suche: suchtext, f1: '', f2: '' }); A.vergissLage(k); A.gehe(k); },
    nfrag() { W.POE2Z.frage(suchtext); },
    bteuer() { const s = zust(bereich.k); s.teuer = !s.teuer; bereich.zeig(); },
    bchip(z) { const s = zust(bereich.k); s.f2 = z.dataset.v; if (bereich.k === 'passive') s.f1 = ''; bereich.zeig(); },
    mvar(z) { modAnsicht.pool = +z.dataset.p; modAnsicht.zeig(); }, milvl(z) { modAnsicht.ilvl = Math.max(1, Math.min(100, modAnsicht.ilvl + +z.dataset.d)); modAnsicht.zeig(); },
    rez(z) { rez.art = z.dataset.k; rez.zeig(); },
  }));
  function alleIm(k) { const l = finde(k, worte(suchtext)); A.sheet({ titel: `${BEREICHE[k].t}: ${esc(suchtext)}`, bei(e) { e.innerHTML = '<div class="liste"></div>'; A.tippt(e, verweise); A.liste($('.liste', e), l, BEREICHE[k].zeile, 40); } }); }

  /** Von außen: Übersicht mit einem Suchwort öffnen. */
  const suche = (t) => { suchtext = t; A.vergissLage('nachschlagen'); A.gehe('nachschlagen'); };

  const zeigeRezepte = (art) => { rez.art = art; rez.suche = ''; A.vergissLage('rezepte'); A.gehe('rezepte'); };

  W.POE2N = { zeile: (k, x) => Z[k](x), suche, zeigeRezepte, lohnend, zeigeWaehrung, zeigeArtikel, zeigeBasis, zeigeBegriff, zeigeMod, zeigeUnikat, zeigeGemme, zeigePassiv, varianten, BEREICHE, finde, verzeichnis, inWorten, verweise };
})(typeof globalThis !== 'undefined' ? globalThis : self);
