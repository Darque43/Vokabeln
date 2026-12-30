/* PoE2 Forge – Builds: Rangliste, was sich geändert hat, was gespielt wird, und zu jedem Build eine Seite mit Gemmen, Passivbaum und
   Ausrüstung zum Craften. Die Daten stehen in daten/builds.js, gerechnet wird in buildwerk.js.
   „Mein Build“ (Speicher meinbuild: { id, n: Name, s: Stufe beim letzten Ansehen }) steht auch auf der Startseite und meldet sich dort,
   wenn er schlechter geworden ist oder aus der Liste gefallen ist. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, H = W.POE2H, D = W.POE2D, V = W.POE2V, Q = W.POE2Q, { C, $, esc, ic, nf } = A;
  const STUFE = { S: 'The strongest right now', A: 'Very strong', B: 'Good, but others do more', C: 'Only if you love it' };
  const ZIEL = { starter: 'First character', cheap: 'Cheap', maps: 'Fast maps', bosses: 'Bosses', tanky: 'Hard to kill', easy: 'Easy to play' };
  const SICHT = { rang: 'Ranking', neu: 'What changed', viel: 'Most played' };
  const tag = (t, lang) => new Date(t + 'T12:00:00Z').toLocaleDateString('en-GB', lang ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' });
  const LAEDT = (t) => `<div class="rechnet"><p><b>${t}</b></p><progress aria-label="Loading"></progress></div>`;

  /* ---------------------------------------------------------------- Rangliste, je Datenstand einmal gerechnet */
  let R = null;
  const B = () => D.builds;
  const rang = () => { if (!R || R.von !== D.builds) R = { von: D.builds, l: Q.rang(D.builds) }; return R.l; };
  const finde = (id) => rang().find((x) => x.b.id === id), klasseVon = (asz) => Object.keys(B().klassen).find((k) => B().klassen[k].includes(asz)) || '';
  const quelle = (q) => B().quellen[q];

  /* ---------------------------------------------------------------- Mein Build */
  const mein = () => A.speicher.lies('meinbuild', null);
  /** Was ist mit dem eigenen Build passiert? { x, weg, runter, hoch }; x = sein Platz in der Rangliste, weg = Eintrag bei den herausgenommenen */
  function lage() {
    const m = mein();
    if (!m) return null;
    const x = finde(m.id), weg = x ? null : B().weg.find((y) => y.id === m.id) || { name: m.n, x: 'It is no longer in the tier lists.' }, d = x && m.s ? Q.WERT[x.stufe] - Q.WERT[m.s] : 0;
    return { m, x, weg, runter: d < 0, hoch: d > 0 };
  }
  /** Den heutigen Stand als gesehen merken. */
  function gesehen() { const l = lage(); if (l && l.x && l.m.s !== l.x.stufe) A.speicher.schreib('meinbuild', { id: l.m.id, n: l.x.b.name, s: l.x.stufe }); }

  /* ---------------------------------------------------------------- Bausteine */
  const gNr = (n) => { const m = gNr.m && gNr.von === D.gemmen ? gNr.m : (gNr.von = D.gemmen, gNr.m = new Map(D.gemmen.map((g, i) => [g[0], i]))); return m.get(n); };
  const gBild = (n, px) => { const i = D.gemmen ? gNr(n) : undefined; return i === undefined ? `<span class="bild" style="--s:${px}px">${ic.pokal}</span>` : A.bild('gemmen', D.gemmen[i][12], px); };
  /** Bild eines Builds: seine Gemme, oder eine Waffe, wenn es für die Gemme noch keins gibt. */
  const bBild = (b, px) => (D.gemmen && gNr(b.bild) !== undefined ? gBild(b.bild, px) : A.bNr.has(b.bild) ? A.basisBild(A.bNr.get(b.bild), px) : gBild('', px));
  /** „Eviscerate“ statt „Eviscerate Master at Arms“: ohne die Wörter der Aszendenz am Ende. */
  const kurz = (b) => { const w = b.name.split(' '), a = b.asz.split(' '); while (w.length > 1 && a.includes(w[w.length - 1])) w.pop(); return w.join(' '); };
  const schild = (s) => `<b class="tier t${s}" aria-label="Tier ${s}">${s}</b>`;
  const pfeil = (auf) => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${auf ? 'M6 2l5 8H1z' : 'M6 10 1 2h10z'}" fill="currentColor"/></svg>`;
  /** „Up from A“, „Falling“, „New“ … oder leer. */
  const trend = (x) => (x.trend === 'neu' ? '<span class="trend hoch">New</span>' : !x.trend ? '' : `<span class="trend ${x.trend}">${pfeil(x.trend === 'hoch')}${x.stufe !== x.davor ? `${x.trend === 'hoch' ? 'Up' : 'Down'} from ${x.davor}` : x.trend === 'hoch' ? 'Rising' : 'Falling'}</span>`);
  /** Hat der letzte Patch ihn stärker oder schwächer gemacht? */
  function patch(b) {
    const n = b.notizen.find((y) => y[1] !== '=' && /^Patch /.test(y[2]) && Q.frisch(B(), y[0]));
    return n ? `<span class="trend">${n[1] === '+' ? 'Buffed' : 'Nerfed'} in ${esc(n[2].match(/^Patch ([\w.]*\w)/)[1])}</span>` : '';
  }
  /** Eine Zeile der Rangliste; mitStufe = mit dem Schild der Stufe statt des Pfeils. */
  const zeile = (x, mitStufe) => { const m = mein(), t = [m && m.id === x.b.id ? '<span class="trend hoch">My build</span>' : '', trend(x), patch(x.b)].filter(Boolean).join(''); return `<button class="zeile" data-tu="bauf" data-id="${x.b.id}">${bBild(x.b, 52)}<span class="zt"><b>${esc(x.b.name)}</b><small>${esc(x.b.kurz)}</small>${t ? `<span class="trends">${t}</span>` : ''}</span>${mitStufe ? schild(x.stufe) : `<i class="pf">${ic.rechts}</i>`}</button>`; };
  const satz = (g) => (g.art === 'note' ? `${esc(quelle(g.q).n)} rates ${g.asz ? 'the ascendancy' : 'it'} ${g.auf} now, before that ${g.von}.` : g.art === 'anteil' ? `${nf(g.auf)}% of all characters play the ascendancy, on ${tag(g.seit)} it was ${nf(g.von)}%.` : esc(g.x));

  /* ---------------------------------------------------------------- Seite „Builds“ */
  let sicht = 'rang', ziel = '', klasse = '', alleNeu = false;
  const passt = (x) => (!ziel || x.b.art.includes(ziel)) && (!klasse || klasseVon(x.b.asz) === klasse);
  function rangHtml() {
    const l = rang().filter(passt), n = Object.keys(B().klassen);
    return `<div class="chips" role="group" aria-label="Filter"><select id="b-klasse" aria-label="Class"${klasse ? ' class="an"' : ''}><option value="">All classes</option>${n.map((k) => `<option${k === klasse ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>${Object.entries(ZIEL).map(([k, t]) => `<button data-tu="bziel" data-v="${k}" aria-pressed="${k === ziel}">${t}</button>`).join('')}</div>
      ${l.length ? ['S', 'A', 'B', 'C'].map((s) => { const t = l.filter((x) => x.stufe === s); return t.length ? `<h3 class="tierkopf">${schild(s)}<span>${STUFE[s]}</span></h3><div class="liste">${t.map((x) => zeile(x)).join('')}</div>` : ''; }).join('') : '<p class="leerh">No build in the list fits both. Try another class or goal.</p>'}`;
  }
  /** Alles, was sich in den letzten zwei Wochen getan hat, stärker und schwächer getrennt. */
  function neuHtml() {
    const urteil = (y) => (y.x.trend === 'hoch' ? 1 : y.x.trend === 'runter' ? -1 : y.g[0].gut ? 1 : y.g[0].schlecht || y.g[0].art === 'note' ? -1 : 0);
    const l = rang().map((x) => ({ x, g: Q.gruende(B(), x.b) })).filter((y) => y.x.trend || y.g.some((z) => z.art !== 'anteil'));
    const bewegt = (y) => (y.x.stufe !== y.x.davor ? 0 : y.x.trend ? 1 : 2), ordne = (t) => t.sort((a, b) => bewegt(a) - bewegt(b) || Q.WERT[b.x.stufe] - Q.WERT[a.x.stufe] || b.x.p - a.x.p);
    const teil = (titel, t) => (t.length ? `<h3>${titel}</h3><div class="liste">${(alleNeu ? t : t.slice(0, 5)).map(({ x, g }) => `<button class="zeile" data-tu="bauf" data-id="${x.b.id}">${bBild(x.b, 44)}<span class="zt"><b>${esc(x.b.name)}</b>${trend(x) ? `<span class="trends">${trend(x)}</span>` : ''}${g.slice(0, 3).map((y) => `<small>${satz(y)}</small>`).join('')}</span>${schild(x.stufe)}</button>`).join('')}</div>` : '');
    const neu = l.filter((y) => y.x.trend === 'neu'), rest = l.filter((y) => y.x.trend !== 'neu'), [plus, minus, sonst] = [1, -1, 0].map((u) => ordne(rest.filter((y) => urteil(y) === u))), weg = B().weg.filter((y) => Q.frisch(B(), y.d));
    if (!l.length && !weg.length) return '<p class="leerh">Nothing has changed in the last two weeks.</p>';
    return `<p class="klein">The last two weeks, up to ${tag(B().stand, 1)}.</p>${teil('New in the list', neu)}${teil('Got better', plus)}${teil('Got worse', minus)}${teil('Also changed', sonst)}
      ${weg.length ? `<h3>Left the list</h3><div class="liste">${weg.map((y) => `<div class="posten"><span class="zt"><b>${esc(y.name)}</b><small>${esc(y.x)}</small></span></div>`).join('')}</div>` : ''}
      ${!alleNeu && [neu, plus, minus, sonst].some((t) => t.length > 5) ? '<button class="knopf" data-tu="balle">Show all changes</button>' : ''}`;
  }
  /** Wie viel Prozent aller Charaktere welche Aszendenz spielen: ein Balken je Zeile, der Wert steht daneben. */
  function vielHtml() {
    const l = Object.values(B().klassen).flat().map((n) => ({ n, a: Q.anteil(B(), n) })).filter((x) => x.a && x.a.jetzt > 0).sort((x, y) => y.a.jetzt - x.a.jetzt), hoechst = l.length ? l[0].a.jetzt : 1;
    const q = [...new Set(l.map((x) => x.a.q))].map((k) => `${esc(quelle(k).n)}, ${tag(l.filter((x) => x.a.q === k).reduce((d, x) => (x.a.d > d ? x.a.d : d), ''))}`);
    return `<p class="klein">Out of 100 characters in this league, how many play each ascendancy? Tap one to see its builds.</p>
      <div class="liste viel">${l.map(({ n, a }) => { const b = rang().filter((x) => x.b.asz === n), d = a.davor === null ? 0 : a.jetzt - a.davor, art = b.length ? 'button' : 'div'; return `<${art} class="zeile"${b.length ? ` data-tu="basz" data-n="${esc(n)}"` : ''}><span class="zt"><b>${esc(n)}</b><small>${b.length ? b.map((x) => esc(kurz(x.b))).join(', ') : 'no build in the list'}${Math.abs(d) >= 1 ? ` · ${d > 0 ? 'up' : 'down'} from ${nf(a.davor)}% on ${tag(a.dDavor)}` : ''}</small><i class="balken" style="--p:${Math.max(1, 100 * a.jetzt / hoechst).toFixed(1)}%"></i></span><span class="betrag">${nf(a.jetzt)}%</span></${art}>`; }).join('')}</div>
      <p class="klein">Counted by ${q.join('; ')}. Popular does not always mean strong: many people simply follow the same guide.</p>`;
  }
  const sichtHtml = () => (sicht === 'neu' ? neuHtml() : sicht === 'viel' ? vielHtml() : rangHtml());
  function meinHtml() {
    const l = lage();
    if (!l) return '';
    if (!l.x) return `<div class="kasten warn"><p><b>${esc(l.weg.name)} left the list.</b> ${esc(l.weg.x)}</p><p>Open another build below and tap “Make it my build”.</p><button class="knopf" data-tu="bmeinweg">Forget my build</button></div>`;
    return `<button class="zeile kartezeile${l.runter ? ' warn' : ''}" data-tu="bauf" data-id="${l.x.b.id}">${bBild(l.x.b, 52)}<span class="zt"><small>My build</small><b>${esc(l.x.b.name)}</b><small>${l.runter ? `Got worse: was ${l.m.s}, now ${l.x.stufe}` : l.hoch ? `Got better: was ${l.m.s}, now ${l.x.stufe}` : STUFE[l.x.stufe]}</small></span>${schild(l.x.stufe)}</button>`;
  }
  const KARTEN = [['p', 'Passive tree', 'baum'], ['a', 'Atlas tree', 'karte'], ['g', 'Genesis tree', 'genesis']];
  A.ansicht('builds', 'builds', async (e) => {
    const da = D.builds && D.gemmen;
    if (!da) {
      e.innerHTML = `<div class="spalte"><h1>Builds</h1>${LAEDT('Reading the tier lists …')}</div>`;
      try { await A.daten('builds', 'gemmen'); } catch (x) { if (A.jetzt() === 'builds') e.innerHTML = `<div class="spalte"><h1>Builds</h1><p class="fehler">${ic.achtung}The builds could not be loaded.</p><button class="knopf" data-tu="bnochmal">Try again</button><a class="knopf" href="#baum">Open the trees</a></div>`; return; }
      if (A.jetzt() !== 'builds') return;
    }
    e.innerHTML = `<div class="spalte"><h1>Builds</h1>
      <p class="unter">Best builds for patch ${esc(B().patch)}, checked ${tag(B().stand)}</p>
      <div class="kacheln drei">${KARTEN.map(([k, t, i]) => `<button class="kachel" data-tu="bkarte" data-v="${k}"><i>${ic[i]}</i>${t}</button>`).join('')}</div>
      <div id="b-mein">${meinHtml()}</div>
      <div class="seg" role="group" aria-label="View">${Object.entries(SICHT).map(([k, t]) => `<button data-tu="bsicht" data-v="${k}" aria-pressed="${k === sicht}">${t}</button>`).join('')}</div>
      <div class="spalte" id="b-inhalt">${sichtHtml()}</div>
      <details class="mehrda"><summary><b>How this ranking works</b>${ic.runter}</summary><div class="artikel">
        <p>The app has no opinion of its own. It counts the grades of well-known tier lists like votes.</p>
        <ul><li>Every list that grades exactly this build is one vote.</li><li>Lists that only grade the ascendancy count as one vote together.</li><li>A build that many people play gets a small bonus.</li></ul>
        <p>A new or rare build can be better than its place here. The lists are checked again every day.</p>
        <h3>Tier lists used</h3><div class="liste">${Object.values(B().quellen).sort((x, y) => (x.d < y.d ? 1 : -1)).map((x) => `<div class="posten"><span class="zt"><b>${esc(x.n)}</b><small>${x.asz ? 'grades ascendancies' : 'grades builds'}, last checked ${tag(x.d)}</small></span>${H.link(x.u, 'Open', 'raus')}</div>`).join('')}</div></div></details></div>`;
  });
  const V0 = $('#v-builds'), inhalt = () => { const z = $('#b-inhalt', V0); if (z) z.innerHTML = sichtHtml(); };
  function oeffne(id) { A.speicher.schreib('build', id); A.vergissLage('build'); alles = false; A.gehe('build'); }
  A.tippt(V0, {
    bnochmal: () => A.zeige(),
    bkarte(z) { W.POE2I.zu({ blatt: z.dataset.v }); },
    bauf(z) { oeffne(z.dataset.id); },
    bsicht(z) { sicht = z.dataset.v; for (const k of A.$$('[data-tu=bsicht]', V0)) k.setAttribute('aria-pressed', k === z); inhalt(); },
    bziel(z) { ziel = ziel === z.dataset.v ? '' : z.dataset.v; inhalt(); },
    balle() { alleNeu = true; inhalt(); },
    basz(z) { const l = rang().filter((x) => x.b.asz === z.dataset.n); if (l.length === 1) oeffne(l[0].b.id); else A.sheet({ titel: esc(z.dataset.n), bei(e, f) { e.innerHTML = `<div class="liste">${l.map((x) => zeile(x, true)).join('')}</div>`; A.tippt(e, { bauf(y) { f.zu(); oeffne(y.dataset.id); } }); } }); },
    bmeinweg() { A.speicher.schreib('meinbuild', null); $('#b-mein', V0).innerHTML = ''; },
  });
  V0.addEventListener('change', (e) => { if (e.target.id === 'b-klasse') { klasse = e.target.value; inhalt(); } });

  /* ---------------------------------------------------------------- Seite eines Builds */
  let alles = false; // alle Schlüsselpassive zeigen
  const VERT = [['armour', 'S'], ['evasion', 'G'], ['es', 'I']], ruestung = (b) => VERT.filter((x) => b.profil.includes(x[0])).slice(0, 2).map((x) => x[1]).join('');
  /** Ein Ausrüstungsteil: der Wunschsatz, gelesen mit der Rüstungsart, die zum Build passt. */
  const teil = (b, n) => W.POE2F.lies(b.teile[n][1], ruestung(b));
  const teilText = (x) => x.w.map((y) => esc(G.kurzname(y.f))).join(', ');
  /** Alle Teile mit gelesenem Wunsch: [{ name, n: Nummer, b: Basis, w, ilvl }] */
  const teileVon = (b) => b.teile.map(([name], n) => Object.assign({ name, n }, teil(b, n))).filter((x) => x.k);
  const meinBuild = () => { const m = mein(); if (!m) return null; const x = D.builds ? finde(m.id) : null; return x ? x.b : D.builds ? null : { id: m.id, name: m.n }; };
  /** Welche Builds suchen so einen Gegenstand? b = Basis, l = [{ f, i }] seine Mods. Mein Build steht vorn, danach was am besten passt.
      Antwort: [{ x: Platz in der Rangliste, t: Ausrüstungsteil, da, schwach, fehlt: Wünsche nach Erfüllung, ich }] */
  function fuerItem(b, l) {
    const k = C.basen[b][2], m = mein(), stufe = (i) => C.mods[i][A.R.LVL], aus = [];
    for (const x of rang()) {
      let best = null;
      for (const t of teileVon(x.b)) {
        if (C.basen[t.b][2] !== k || !t.w.length) continue;
        const y = { x, t, da: [], schwach: [], fehlt: [], ich: !!m && m.id === x.b.id };
        for (const w of t.w) { const z = l.find((q) => q.f.art === w.f.art && q.f.en === w.f.en); (!z ? y.fehlt : stufe(z.i) >= stufe(w.i) ? y.da : y.schwach).push(w); }
        y.p = (y.da.length + y.schwach.length / 2) / t.w.length;
        if (!best || y.p > best.p) best = y;
      }
      if (best && (best.ich || best.da.length + best.schwach.length >= Math.min(2, best.t.w.length))) aus.push(best);
    }
    return aus.sort((p, q) => q.ich - p.ich || q.p - p.p || q.x.p - p.x.p);
  }
  function crafte(b, n) { const x = teil(b, n); if (x && x.k) W.POE2C.starte(x.b, x.w, x.ilvl); }
  const uNr = (n) => D.unikate.findIndex((x) => x[0] === n);

  function gemmenHtml(b) {
    const ART = { f: 'Skill', w: 'Spirit skill' };
    // Hat ein Patch eine Gemme umbenannt, steht sie hier ohne Verweis, bis die Builds nachgezogen sind
    const auf = (g, kl, innen) => (gNr(g) === undefined ? `<span class="${kl}">${innen}</span>` : `<button class="${kl}" data-tu="bgemme" data-n="${gNr(g)}">${innen}</button>`);
    return b.gemmen.map(([g, l]) => { const x = D.gemmen[gNr(g)] || []; return `<div class="bgemme">${auf(g, 'zeile', `${gBild(g, 48)}<span class="zt"><b>${esc(g)}</b><small>${[ART[x[2]], x[6] > 1 ? `from level ${x[6]}` : ''].filter(Boolean).join(', ')}</small></span><i class="pf">${ic.rechts}</i>`)}${l.length ? `<div class="wolke">${l.map((s) => auf(s, 'wchip', `${gBild(s, 26)}<span>${esc(s)}</span>`)).join('')}</div>` : ''}</div>`; }).join('');
  }
  function baumHtml(b) {
    const e = Q.baum(b), k = V.karte('p'), ka = V.karte(V.aszendenz(e.lage.asz).karte);
    let p = 0;
    const wichtig = e.folge.map((x) => { p += V.punkte(k, x.weg); return { n: x.ziel, s: Math.min(100, V.abStufe(p)) }; }).filter((x) => !e.dazu.includes(x.n));
    const eine = (karte, n, rechts, blatt) => { const t = V.text(karte, n, e.lage); return `<button class="zeile" data-tu="bpassiv" data-n="${esc(t[0])}" data-v="${blatt}"><span class="zt"><b${karte.art[n] === V.SCHLUESSEL ? ' class="fu"' : ''}>${esc(t[0])}</b><small>${esc(t[1].replace(/\n/g, ' / '))}</small></span><span class="betrag knapp">${rechts}</span></button>`; };
    const zeigen = alles ? wichtig : wichtig.slice(0, 6), frei = V.PUNKTE.asz - e.punkteAsz;
    return `<button class="haupt" data-tu="bbaum" data-v="p">Show it on the passive tree</button>
      <p class="klein">Take the key passives in this order. On the map you can slide to your level and see which points to take next.</p>
      <div class="liste">${zeigen.map((x) => eine(k, x.n, `Level ${x.s}`, 'p')).join('')}</div>
      ${zeigen.length < wichtig.length ? `<button class="knopf" data-tu="bmehr">Show all ${wichtig.length} key passives</button>` : ''}
      <div class="mitlink"><h3>${esc(b.asz)}</h3><button class="link" data-tu="bbaum" data-v="s">Show on the map</button></div>
      <div class="liste">${e.folgeAsz.map((x) => eine(ka, x.ziel, `${V.punkte(ka, x.weg)} points`, 's')).join('')}</div>
      ${frei > 0 ? `<p class="klein">${frei} ascendancy points are left. The guides do not agree on them, so take what you like.</p>` : ''}
      <p class="klein">The key passives come from the guides below. The app finds the shortest way between them and fills the last points with passives that fit.</p>`;
  }
  /** Der Baum braucht einen Augenblick: erst die Seite zeigen, dann rechnen. */
  async function baumDazu(b) {
    const da = () => A.jetzt() === 'build' && $('#b-baum', V0) && $('#b-baum', V0).dataset.id === b.id ? $('#b-baum', V0) : null;
    try { await A.daten('baum'); } catch (x) { if (da()) da().innerHTML = `<p class="fehler">${ic.achtung}The passive tree could not be loaded.</p>`; return; }
    await new Promise((f) => W.setTimeout(f, 40));
    let h = '';
    try { h = baumHtml(b); } catch (x) { h = `<p class="fehler">${ic.achtung}This tree does not fit the current game version. It will be fixed with one of the next updates.</p>`; }
    if (da()) da().innerHTML = h;
  }
  const sternHtml = (b) => { const m = mein(), an = m && m.id === b.id; return `<button class="knopf stern" data-tu="bmein" aria-pressed="${!!an}">${an ? ic.sternvoll : ic.stern}${an ? 'My build' : 'Make it my build'}</button>`; };
  A.ansicht('build', 'builds', async (e) => {
    if (!D.builds || !D.gemmen || !D.unikate) {
      e.innerHTML = `<div class="spalte"><a class="zurueck" href="#builds">${ic.links}Builds</a>${LAEDT('Loading the build …')}</div>`;
      try { await A.daten('builds', 'gemmen', 'unikate'); } catch (x) { if (A.jetzt() === 'build') e.innerHTML = `<div class="spalte"><a class="zurueck" href="#builds">${ic.links}Builds</a><p class="fehler">${ic.achtung}The build could not be loaded.</p><button class="knopf" data-tu="bnochmal">Try again</button></div>`; return; }
      if (A.jetzt() !== 'build') return;
    }
    const x = finde(A.speicher.lies('build', ''));
    if (!x) { A.gehe('builds'); return; }
    const b = x.b, l = lage(), ich = l && l.m.id === b.id, g = Q.gruende(B(), b), noten = Q.noten(B(), b), eigene = noten.filter((n) => !n.asz), asz = noten.filter((n) => n.asz), kl = klasseVon(b.asz), a = b.spielt || (Q.anteil(B(), b.asz) ? [Q.anteil(B(), b.asz).jetzt, Q.anteil(B(), b.asz).d, 1] : null);
    // Mein Build ist schlechter geworden: stärkere für dieselbe Klasse, sonst die besten überhaupt
    const besser = rang().filter((y) => y.p > x.p && y.b !== b), gleiche = besser.filter((y) => klasseVon(y.b.asz) === kl), andere = rang().filter((y) => y.b !== b && klasseVon(y.b.asz) === kl);
    const note = (n) => `<div><dt>${esc(quelle(n.q).n)}</dt><dd>${n.s}${n.davor && Q.frisch(B(), n.d) ? ` <small>was ${n.davor}</small>` : ''}</dd></div>`;
    e.innerHTML = `<div class="spalte"><a class="zurueck" href="#builds">${ic.links}Builds</a>
      <div class="dkopf">${bBild(b, 72)}<div><h1>${esc(b.name)}</h1><p class="klein">${esc(kl)}, ${esc(b.asz)}</p></div></div>
      <div class="bstufe">${schild(x.stufe)}<span class="zt"><b>${STUFE[x.stufe]}</b>${trend(x) || patch(b) ? `<span class="trends">${trend(x)}${patch(b)}</span>` : ''}</span></div>
      ${sternHtml(b)}
      ${ich && (l.runter || (x.trend === 'runter' && besser.length)) ? `<div class="kasten warn"><p><b>Your build got worse${l.runter ? `: it was ${l.m.s}, now it is ${x.stufe}` : ''}.</b> ${gleiche.length ? `These are better right now, and you can keep your ${esc(kl)}:` : 'These are better right now:'}</p><div class="liste">${(gleiche.length ? gleiche : besser).slice(0, 3).map((y) => zeile(y, true)).join('')}</div></div>` : ''}
      <p><b>${esc(b.kurz)}</b> ${esc(b.so)}</p>
      <ul class="fuerwider">${b.gut.map((t) => `<li class="gut">${ic.ja}<span>${esc(t)}</span></li>`).join('')}${b.schlecht.map((t) => `<li>${ic.minus}<span>${esc(t)}</span></li>`).join('')}</ul>
      <p class="klein">Good for: ${b.art.map((k) => ZIEL[k].toLowerCase()).join(', ')}.${a ? ` ${nf(a[0])}% of all characters play ${a[2] ? 'this ascendancy' : 'it'} (${tag(a[1])}).` : ''}</p>
      ${g.length ? `<h2>What changed</h2><ul class="aenderung">${g.map((y) => `<li><span class="trend ${y.gut ? 'hoch' : y.schlecht || y.art !== 'notiz' ? 'runter' : ''}">${y.gut ? pfeil(true) : y.schlecht || y.art !== 'notiz' ? pfeil(false) : ''}</span><span>${satz(y)} <small>${tag(y.d)}</small></span></li>`).join('')}</ul>` : ''}
      <h2>Skills and supports</h2>${gemmenHtml(b)}
      <h2>Gear to craft</h2><p class="unter">Tap Craft and the app finds the cheapest way to make it.</p>
      <div class="liste">${b.teile.map(([n], i) => { const y = teil(b, i); return !y || !y.k ? '' : `<div class="posten">${A.basisBild(y.b, 48)}<span class="zt"><b>${esc(n)}</b><small>${teilText(y)}</small></span><button class="knopf" data-tu="bteil" data-n="${i}" aria-label="Craft: ${esc(n)}">Craft</button></div>`; }).join('')}</div>
      <button class="knopf" data-tu="btruhe">${ic.leuchte}Is it in your stash already?</button>
      ${b.unikate.length ? `<h2>Uniques that help</h2><div class="liste">${b.unikate.filter((y) => uNr(y[0]) >= 0).map(([n, t]) => { const i = uNr(n), u = D.unikate[i], p = A.preise.unikat(n), q = p.find((y) => y[0] === u[3]) || p[0]; return `<button class="zeile" data-tu="bunikat" data-n="${i}">${u[5] < 0 && A.bNr.has(u[3]) ? A.basisBild(A.bNr.get(u[3]), 48) : A.bild('unikate', u[5], 48)}<span class="zt"><b class="fu">${esc(n)}</b><small>${esc(t[0].toUpperCase() + t.slice(1))}</small></span>${q ? `<span class="betrag knapp">${A.geld(q[1])}</span>` : ''}</button>`; }).join('')}</div>` : ''}
      <h2>Passive tree</h2><div class="spalte" id="b-baum" data-id="${b.id}">${LAEDT('Laying out the tree …')}</div>
      <h2>Full guides</h2><div class="knoepfe">${b.links.map(([n, u]) => H.link(u, esc(n))).join('')}</div>
      <h2>Who says so?</h2>
      ${eigene.length ? `<h3>Grades for this build</h3><dl class="werte">${eigene.map(note).join('')}</dl>` : ''}${eigene.length < 2 ? `<p class="hinweis">${eigene.length ? 'Only one list grades exactly this build' : 'No list grades exactly this build'}, so its place here is less certain.</p>` : ''}
      ${asz.length ? `<h3>Grades for the whole ascendancy</h3><dl class="werte">${asz.map(note).join('')}</dl>` : ''}
      ${andere.length ? `<h2>Other ${esc(kl)} builds</h2><div class="liste">${andere.map((y) => zeile(y, true)).join('')}</div>` : ''}</div>`;
    if (ich) gesehen();
    baumDazu(b);
  });
  const offen = () => finde(A.speicher.lies('build', '')).b;
  const aufBaum = (v, n) => { const b = offen(); W.POE2I.zu({ schau: Q.schau(b, v), blatt: v, name: n }); };
  A.tippt(V0, {
    bmein(z) {
      const b = offen(), an = z.getAttribute('aria-pressed') === 'true';
      A.speicher.schreib('meinbuild', an ? null : { id: b.id, n: b.name, s: finde(b.id).stufe });
      z.outerHTML = sternHtml(b);
      if (!an) A.meldung('Saved. The start page now has its gear and tells you when the build gets worse.');
    },
    bgemme(z) { W.POE2N.zeigeGemme(+z.dataset.n); }, bunikat(z) { W.POE2N.zeigeUnikat(+z.dataset.n); },
    bteil(z) { crafte(offen(), +z.dataset.n); }, btruhe() { W.POE2Y.zeigeBuild(offen()); },
    bbaum(z) { aufBaum(z.dataset.v); }, bpassiv(z) { aufBaum(z.dataset.v, z.dataset.n); },
    bmehr() { alles = true; $('#b-baum', V0).innerHTML = baumHtml(offen()); },
  });

  /* ---------------------------------------------------------------- Auf der Startseite */
  /** Mein Build mit seiner Ausrüstung zum Antippen, oder der Weg zu den Builds. Füllt sich, sobald die Daten da sind. */
  const startHtml = () => `<div id="c-build">${D.builds ? startInnen() : mein() ? '<div class="zeile kartezeile platz"></div>' : startInnen()}</div>`;
  function startInnen() {
    const l = mein() && D.builds ? lage() : null, kopf = (innen, kl) => `<button class="zeile kartezeile${kl || ''}" data-tu="${l && l.x ? 'mbauf' : 'mbliste'}">${innen}<i class="pf">${ic.rechts}</i></button>`;
    if (!l) return kopf(`<span class="bbild">${ic.pokal}</span><span class="zt"><b>Best builds right now</b><small>Ranking, passive trees, and the gear to craft for each build</small></span>`);
    if (!l.x) return kopf(`<span class="bbild">${ic.achtung}</span><span class="zt"><small>My build</small><b>${esc(l.weg.name)}</b><small>Left the list: ${esc(l.weg.x)}</small></span>`, ' warn');
    return `${kopf(`${bBild(l.x.b, 52)}<span class="zt"><small>My build, tier ${l.x.stufe}</small><b>${esc(l.x.b.name)}</b>${l.runter ? `<small>Got worse, it was ${l.m.s}. See what is better now</small>` : l.hoch ? `<small>Got better, it was ${l.m.s}</small>` : '<small>Tap a slot below to craft its gear</small>'}</span>`, l.runter ? ' warn' : '')}
      <div class="chips" role="group" aria-label="Craft gear for my build">${l.x.b.teile.map(([n], i) => `<button data-tu="mbteil" data-n="${i}">${esc(n)}</button>`).join('')}</div>`;
  }
  /** Nach dem Zeichnen der Startseite aufrufen. */
  async function startDazu() {
    if (!mein() || (D.builds && D.gemmen)) return;
    try { await A.daten('builds', 'gemmen'); } catch (e) { /* dann bleibt nur der Weg zu den Builds */ }
    const z = $('#c-build'); if (z && A.jetzt() === 'craften') z.innerHTML = startInnen();
  }
  A.tippt($('#v-craften'), { mbauf() { oeffne(mein().id); }, mbliste() { A.gehe('builds'); }, mbteil(z) { crafte(lage().x.b, +z.dataset.n); } });

  /* ---------------------------------------------------------------- Beim Nachschlagen */
  /** Die Builds dazuladen; geht das nicht, bleibt das Fenster eben ohne sie. */
  const laden = () => A.daten('builds').catch(() => {});
  /** Welche Builds benutzen diese Gemme oder dieses Unikat? Fertiger Abschnitt für das Fenster, leer, wenn es keiner tut. */
  function mitHtml(art, name) {
    const wozu = (b) => { if (art === 'unikat') { const u = b.unikate.find((y) => y[0] === name); return u ? u[1][0].toUpperCase() + u[1].slice(1) : ''; } const g = b.gemmen.find((y) => y[0] === name || y[1].includes(name)); return !g ? '' : g[0] === name ? b.kurz : `Supports ${g[0]}`; };
    const l = D.builds ? rang().map((x) => [x, wozu(x.b)]).filter((y) => y[1]) : [];
    return l.length ? `<h3>Builds that use it</h3><div class="liste">${l.map(([x, t]) => `<button class="zeile" data-tu="bauf" data-id="${x.b.id}"><span class="zt"><b>${esc(x.b.name)}</b><small>${esc(t)}</small></span>${schild(x.stufe)}</button>`).join('')}</div>` : '';
  }
  /** [Name, alles andere] für die Suche. */
  const suchtext = (x) => [`${x.b.name} ${x.b.asz} ${klasseVon(x.b.asz)} build`, [x.b.kurz, x.b.so, ...x.b.gemmen.flatMap((g) => [g[0], ...g[1]]), ...x.b.unikate.map((u) => u[0]), ...x.b.art.map((k) => ZIEL[k])].join(' ')];

  W.POE2X = { oeffne, startHtml, startDazu, laden, mitHtml, suchtext, zeile, rang, schild, teileVon, meinBuild, fuerItem };
})(typeof globalThis !== 'undefined' ? globalThis : self);
