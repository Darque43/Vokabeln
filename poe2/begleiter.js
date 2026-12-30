/* PoE2 Forge – Begleiter: sagt nach jedem Handgriff im Spiel, was als Nächstes dran ist.
   Der Gegenstand wird vereinfacht geführt: je Mod nur Seite, welcher Wunsch-Mod er ist und ob die Stufe reicht.
   stand = { r: 0 weiß | 1 blau | 2 gelb, mods: [{ a: 0 Präfix | 1 Suffix, z: Wunsch-Nr. oder -1, ok, res, c hergestellt, d entweiht, f brüchig }] }
   Nach dem Umschmieden können mehrere Mods brüchig sein. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, K = W.POE2C, { C, R, $, esc, ic, nm, pz, geld } = A;
  const kopie = (x) => JSON.parse(JSON.stringify(x)), leer = () => ({ r: 0, mods: [] });

  let B = null; // { schl, stand, kosten, basen, schritte, verlauf: [früherer Stand], text: [Zeile] }
  let lauf = 0; // erhöht sich, sobald eine offene Frage nicht mehr gilt
  let antwort = null; // wartet auf den Tipp auf einen Antwortknopf
  let gefragt = 0; // Fragen in der laufenden Aktion – ohne eine einzige wird am Ende „Used it?“ gefragt
  const el = () => $('#v-craften');
  const merke = () => A.speicher.schreib('begleiter', B);
  A.beiFremd(['begleiter', 'bau', 'plan'], () => { B = null; antwort = null; lauf++; });

  /* ---------------------------------------------------------------- Mods in Worten */
  const wunsch = (z) => K.P().w[z], kurz = (z) => G.kurzname(wunsch(z).f);
  /** „T3 or better“ – für fremde Elementarwiderstände zählt die strengste Stufe der gewünschten. */
  const resStufe = () => { const t = K.P().w.filter((_, n) => K.P().plan.ziele[n].res).map((x) => K.stufeVon(x).t); return t.length ? `T${Math.min(...t)} or better` : 'good tier'; };
  function modName(m) {
    if (m.z >= 0) return m.ok ? kurz(m.z) : `${kurz(m.z)}, tier too low`;
    if (m.res) return 'Other elemental resistance';
    return m.a ? 'Other suffix' : 'Other prefix';
  }
  const modZusatz = (m) => [m.z >= 0 && m.ok ? K.stufenText(wunsch(m.z)) : m.res ? resStufe() + ', can be converted' : '', m.c ? 'crafted' : '', m.d ? 'desecrated' : '', m.f ? 'fractured' : ''].filter(Boolean).join(' · ');
  const hoechst = (r) => { const p = K.P(); return R.hoechst(R.neu(p.b, p.ilvl), r); };
  const frei = (s) => { const h = hoechst(s.r); return [h.p - s.mods.filter((m) => !m.a).length, h.s - s.mods.filter((m) => m.a).length]; };

  /* ---------------------------------------------------------------- Ansicht */
  function karte() {
    const p = K.P(), s = B.stand, h = hoechst(s.r || (R.NUR_MAGISCH.has(C.basen[p.b][2]) ? 1 : 2)), farbe = ['White', 'Blue (magic)', 'Yellow (rare)'][s.r];
    const seite = (a) => { const l = s.mods.filter((m) => m.a === a), n = Math.max(0, (a ? h.s : h.p) - l.length); return `<div class="seite"><h2>${a ? 'Suffixes' : 'Prefixes'}</h2>${l.map((m) => `<p class="mod ${m.z >= 0 && m.ok ? 'gut' : m.z >= 0 ? 'knapp' : ''}">${m.z >= 0 && m.ok ? ic.ja : ''}<span>${esc(modName(m))}</span>${modZusatz(m) ? `<small>${esc(modZusatz(m))}</small>` : ''}</p>`).join('')}${s.r && n ? `<p class="mod frei">${n === 1 ? 'One slot' : n + ' slots'} free</p>` : ''}</div>`; };
    const fehlt = p.w.map((_, n) => n).filter((n) => !s.mods.some((m) => m.z === n && m.ok));
    return `<article class="item r${s.r}"><header class="ikopf"><span class="ibild">${A.basisBild(p.b, 56)}</span><div><p>This is what your item looks like now</p><h2>${esc(G.basisName(p.b))}</h2><p>${farbe} · Item level ${p.ilvl}</p></div></header>
      ${s.r ? `<div class="zweiseiten">${seite(0)}${seite(1)}</div>` : ''}
      ${fehlt.length ? `<p class="fehlt">Still missing: ${fehlt.map((n) => `<b>${esc(K.wunschName(wunsch(n)))}</b>`).join(', ')}</p>` : ''}
      <button class="link" data-tu="stand">Something different in the game? Change the state</button></article>`;
  }
  function zeichne(inhalt) {
    el().innerHTML = `<div class="spalte begleiter"><button class="zurueck" data-tu="zumPlan">${ic.links}To the plan</button>
      <div class="zaehler"><span><b>${geld(B.kosten)}</b> so far</span><span>Base <b>${B.basen}</b></span><button class="knopf" data-tu="rueckgaengig"${B.verlauf.length ? '' : ' disabled'}>${ic.zurueck}Undo</button></div>
      <section class="kasten schritt" id="schritt" aria-live="polite">${inhalt}</section>${karte()}
      ${B.text.length ? `<details class="verlauf"><summary>Steps so far${ic.runter}</summary><ol>${B.text.slice(-40).map((t) => `<li>${esc(t)}</li>`).join('')}</ol></details>` : ''}</div>`;
  }

  /** Stellt eine Frage und wartet auf die Antwort. knoepfe = [{ html, wert, klasse }] */
  function frage(titel, knoepfe, extra) {
    const f = $('#frage');
    gefragt++;
    f.innerHTML = `<h3>${titel}</h3>${extra || ''}<div class="antworten">${knoepfe.map((k, n) => `<button class="antwort${k.klasse ? ' ' + k.klasse : ''}" data-tu="antwort" data-n="${n}">${k.html}</button>`).join('')}</div>`;
    const meins = lauf;
    return new Promise((ok) => { antwort = (n) => { if (meins === lauf) ok(knoepfe[n].wert); }; });
  }

  /* ---------------------------------------------------------------- Rat holen und zeigen */
  async function weiter() {
    const meins = ++lauf;
    antwort = null;
    zeichne('<div class="rechnet"><progress aria-label="Calculating"></progress></div>');
    let rat;
    try { await K.sichere(); rat = await A.rechne('rat', { stand: B.stand }); } catch (e) { if (meins === lauf && A.jetzt() === 'begleiter') $('#schritt').innerHTML = `<p class="fehler">${ic.achtung}The calculation is not responding.</p><button class="knopf" data-tu="nochmal">Try again</button>`; return; }
    if (meins !== lauf || A.jetzt() !== 'begleiter') return;
    if (rat.fertig) { fertig(); return; }
    if (rat.schnitz) {
      zeichne(`<h2>Check this first</h2><p>Which mod on your item has the <b>lowest mod level</b>? That decides whether ${G.chip('Omen of Whittling')} hits the right one.</p><div id="frage"></div><p><button class="link" data-tu="modlevel">Look up mod levels</button></p>`);
      const wo = ['', 'prefix', 'suffix'][rat.schnitz.nur];
      const ja = await frage('The lowest mod level is on …', [{ html: `<b>an unwanted ${wo || 'mod'}</b>`, wert: true }, { html: `<b>${wo ? 'another mod' : 'a target mod'}</b><small>or I am not sure</small>`, wert: false }]);
      if (meins !== lauf) return;
      zeige(ja ? rat.schnitz : rat.akt, ja ? rat.chanceSchnitz : rat.chance, rat, meins);
      return;
    }
    zeige(rat.akt, rat.chance, rat, meins);
  }

  /** Eine Aktion samt Frage zeigen. */
  function zeige(akt, chance, rat, meins) {
    const pt = K.planFuerText(), rest = rat.neu - rat.wert, m = lauf = meins;
    const wert = !akt ? `<p class="klein">It is not worth going on with this one. With a new base it costs on average about ${geld(rat.neu)}.</p>` : `<p class="klein">From here it still costs on average about ${geld(rat.wert)}.${B.stand.r && rest > rat.neu * 0.03 ? ` With a new base it would be ${geld(rat.neu)}.` : ''}</p>`;
    const da = K.P().w.filter((_, n) => B.stand.mods.some((x) => x.z === n && x.ok)).length;
    zeichne(`<h2 class="mitpunkt">Next step<small>${da} of ${K.P().w.length} target mods ${K.punkte(da, K.P().w.length)}</small></h2>${G.aktionHtml(akt, pt)}${akt && akt.typ === 'SPUR' ? markierText(B.stand, akt) : ''}${akt && chance ? K.folge(Object.assign({ a: akt }, chance), da) : ''}${wert}<div id="frage"></div>
      ${akt ? W.POE2Y.schrittHtml(K.P().b, K.P().w.filter((_, n) => !B.stand.mods.some((x) => x.z === n && x.ok))) : ''}
      ${rat.alternativen.length ? `<details class="andere"><summary>Used something else, or do not have it right now?${ic.runter}</summary>${rat.alternativen.map((x, n) => `<div class="posten"><button class="zeile" data-tu="anders" data-n="${n}">${A.wBild(x.akt.w, 40)}<span class="zt"><b>${esc(nm(x.akt.w))}</b>${x.akt.o.length ? `<small>with ${x.akt.o.map((o) => esc(nm(o))).join(', ')}</small>` : ''}<small>on average ${geld(x.wert)} to the goal</small></span></button></div>`).join('')}</details>` : ''}`);
    alternativen = rat;
    fuehre(akt, m).catch((e) => { if (m === lauf && $('#frage')) $('#frage').innerHTML = `<p class="fehler">${ic.achtung}${esc(e.message)}</p>`; });
  }
  let alternativen = null;

  /* ---------------------------------------------------------------- Fragen je Aktion */
  const anteil = (p) => `<small class="pzt">${pz(p)}</small>`;
  function dazuKnopf(x) {
    if (x.z >= 0 && x.ok) return `<b>${esc(kurz(x.z))}</b><small>${esc(K.stufenText(wunsch(x.z)))}</small>`;
    if (x.z >= 0) return `${esc(kurz(x.z))}<small>worse tier</small>`;
    if (x.res) return `Other elemental resistance<small>${esc(resStufe())}</small>`;
    return x.a ? 'Other suffix' : 'Other prefix';
  }
  /** Fragt, welcher Mod dazukam, und legt ihn auf den Stand. */
  async function dazu(s, akt, magisch, titel, meins) {
    const l = await A.rechne('dazu', { stand: s, t: akt.t, seite: akt.seite, magisch });
    if (meins !== lauf) return false;
    const rang = (x) => (x.z >= 0 && x.ok ? 0 : x.res ? 1 : x.z < 0 ? 2 : 3);
    l.sort((a, b) => rang(a) - rang(b) || a.a - b.a);
    if (!l.length) return true;
    const x = await frage(titel, l.map((y) => ({ html: dazuKnopf(y) + anteil(y.p), wert: y, klasse: y.z >= 0 && y.ok ? 'gut' : '' })));
    s.mods.push({ a: x.a, z: x.z, ok: !!x.ok, res: !!x.res });
    return true;
  }
  /** Fragt, welcher Mod verschwunden ist. seite: 0 beide, 1 Präfix, 2 Suffix. */
  async function weg(s, seite, titel, filter) {
    const l = [];
    s.mods.forEach((m, n) => { if (m.f || (seite && m.a !== seite - 1) || (filter && !filter(m))) return; const gleich = l.find((x) => JSON.stringify(x.m) === JSON.stringify(m)); if (gleich) gleich.n++; else l.push({ m, i: n, n: 1 }); });
    if (!l.length) return null;
    const x = l.length === 1 ? l[0] : await frage(titel, l.map((y) => ({ html: `${esc(modName(y.m))}${modZusatz(y.m) ? `<small>${esc(modZusatz(y.m))}</small>` : ''}`, wert: y, klasse: y.m.z >= 0 && y.m.ok ? 'gut' : '' })));
    return s.mods.splice(x.i, 1)[0];
  }
  const garMod = (w, fest) => ({ a: w.a, z: w.z >= 0 ? w.z : w.sperrt >= 0 ? w.sperrt : -1, ok: w.z >= 0, c: true, f: !!fest });
  const welcher = async (akt) => (akt.wege.length === 1 ? akt.wege[0] : frage('Which mod was added?', akt.wege.map((w) => ({ html: w.z >= 0 ? `<b>${esc(kurz(w.z))}</b>` : w.a ? 'Another suffix' : 'Another prefix', wert: w, klasse: w.z >= 0 ? 'gut' : '' }))));
  /** Welche Mods soll man zum Umschmieden markieren? Dieselbe Reihenfolge wie im Planer (spurFolge). */
  function markiere(s, akt) {
    const rang = (m) => (m.z >= 0 ? 0 : m.d ? 1 : m.c ? 2 : m.res ? 4 : 3);
    return [0, 1].flatMap((a) => s.mods.filter((m) => m.a === a && !m.f && !(m.z >= 0 && m.ok)).sort((x, y) => rang(x) - rang(y)).slice(0, a ? akt.ms : akt.mp));
  }
  /** Dasselbe als Satz – und was man auf derselben Seite lieber stehen lässt. */
  function markierText(s, akt) {
    const l = markiere(s, akt), rest = s.mods.filter((m) => !l.includes(m) && !m.f && !(m.z >= 0 && m.ok) && l.some((x) => x.a === m.a)), namen = (y) => [...new Set(y.map(modName))].map((n) => { const x = y.filter((m) => modName(m) === n).length; return `<b>${esc(n)}</b>${x > 1 ? ` × ${x}` : ''}`; }).join(' and ');
    return `<p>Mark ${namen(l)}.${rest.length ? ` Leave ${namen(rest)} as it is.` : ''}</p>`;
  }
  const benutzt = (akt, was) => frage(was || 'Used it?', [{ html: `<b>${akt ? 'Yes, next' : 'New base is ready'}</b>`, wert: true, klasse: 'voll' }]);

  /** Führt durch eine Aktion: fragt das Ergebnis ab und rechnet den neuen Stand aus. */
  async function fuehre(akt, meins) {
    const s = kopie(B.stand);
    gefragt = 0;
    const gilt = () => meins === lauf;
    let zeile = '';
    if (!akt) {
      await benutzt(null, 'Ready?');
      if (!gilt()) return;
      uebernimm(leer(), K.P().basisPreis, 'New base', true);
      return;
    }
    switch (akt.typ) {
      case 'TRANS': s.r = 1; if (!await dazu(s, akt, true, 'Which mod did you get?', meins)) return; break;
      case 'AUG': if (!await dazu(s, akt, true, 'Which mod was added?', meins)) return; break;
      case 'REGAL': s.r = 2; if (!await dazu(s, akt, false, 'Which mod was added?', meins)) return; break;
      case 'ALCH': s.r = 2; s.mods = []; for (let n = 1; n <= 4; n++) if (!await dazu(s, akt, false, `Mod ${n} of 4?`, meins)) return; break;
      case 'EXALT': if (!await dazu(s, akt, false, akt.zwei ? 'Which mod was added first?' : 'Which mod was added?', meins)) return; if (akt.zwei && gilt() && (!akt.seite ? frei(s)[0] + frei(s)[1] : frei(s)[akt.seite - 1]) > 0 && !await dazu(s, akt, false, 'And the second one?', meins)) return; break;
      case 'CHAOS': case 'SCHNITZ': {
        const w = await weg(s, akt.seite, 'Which mod is gone?', akt.typ === 'SCHNITZ' ? (m) => !(m.z >= 0 && m.ok) : null);
        if (!gilt()) return;
        if (w) zeile = `${modName(w)} removed, `;
        if (!await dazu(s, Object.assign({}, akt, { seite: 0 }), false, 'And which one was added?', meins)) return;
        break;
      }
      case 'ANNUL': { const w = await weg(s, akt.seite, 'Which mod is gone?'); if (!gilt()) return; zeile = w ? modName(w) + ' removed' : ''; break; }
      case 'LICHT': s.mods = s.mods.filter((m) => !m.d); zeile = 'desecrated mod removed'; break;
      case 'AUF': { const w = await welcher(akt); s.r = 2; s.mods.push(garMod(w, false)); break; }
      case 'GARANT': {
        const w = await welcher(akt);
        if (!gilt()) return;
        const voll = frei(s)[w.a] <= 0, x = await weg(s, akt.seite || (voll ? w.a + 1 : 0), 'Which mod is gone in return?');
        if (!gilt()) return;
        s.mods.push(garMod(w, akt.fest)); zeile = x ? modName(x) + ' removed, ' : '';
        break;
      }
      case 'BRUCH': {
        const l = s.mods.filter((m) => !m.d && !m.f), w = await frage('Which mod is fractured now?', l.map((m) => ({ html: `${esc(modName(m))}`, wert: m, klasse: m.z >= 0 && m.ok ? 'gut' : '' })));
        w.f = true; zeile = `${modName(w)} is fractured`; break;
      }
      case 'FLUSS': {
        const kann = (m) => m.a === 1 && (m.res || m.z < 0 || akt.von.includes(m.z)), quellen = s.mods.filter((m) => !m.f && (m.res || akt.von.includes(m.z)));
        const w = await weg(s, 2, 'Which resistance was converted?', s.mods.some((m) => !m.f && m.z < 0 && !m.res && m.a) ? kann : (m) => quellen.includes(m));
        if (!gilt()) return;
        const ok = w && w.res ? true : await frage(`Is the tier of “${esc(kurz(akt.ziel))}” good enough?`, [{ html: `<b>Yes, ${esc(K.stufenText(wunsch(akt.ziel)))}</b>`, wert: true, klasse: 'gut' }, { html: 'No, worse', wert: false }]);
        s.mods.push({ a: 1, z: akt.ziel, ok, c: w && w.c, d: w && w.d }); break;
      }
      case 'VIOLE': {
        const l = s.mods.filter((m) => m.a === 1), x = l.find((m) => m.z < 0 && !m.c && !m.d) || l.find((m) => !(m.z >= 0 && m.ok)) || l[0];
        const ok = await frage(`Mark “${esc(modName(x))}” and use the Reforging Bench. What did you get?`, [{ html: `<b>${esc(kurz(akt.ziel))}</b>`, wert: true, klasse: 'gut' }, { html: 'Another Bloodmark', wert: false }]);
        s.mods.splice(s.mods.indexOf(x), 1); s.mods.push({ a: 1, z: ok ? akt.ziel : -1, ok, f: true }); break;
      }
      case 'KNOCHEN': if (!await entweihe(s, akt, meins)) return; break;
      case 'SPUR': {
        const l = markiere(s, akt);
        s.mods = s.mods.filter((m) => !l.includes(m));
        for (const a of [0, 1]) {
          const n = l.filter((m) => m.a === a).length;
          for (let x = 0; x < n; x++) {
            const vorher = s.mods.length;
            if (!await dazu(s, { t: akt.t, seite: a + 1 }, false, x ? `And the ${['', 'second', 'third'][x]} one?` : `Which new ${a ? 'suffix' : 'prefix'} did you get?`, meins)) return;
            if (s.mods.length > vorher) s.mods[s.mods.length - 1].f = true;
          }
        }
        break;
      }
    }
    if (gilt() && !gefragt) await benutzt(akt);
    if (!gilt()) return;
    const neu = s.mods.slice(-(akt.zwei ? 2 : akt.typ === 'ALCH' ? 4 : akt.mal || 1)).map(modName).join(', ');
    uebernimm(s, akt.preis, `${nm(akt.w)}: ${zeile}${/removed$|fractured$/.test(zeile) ? '' : neu}`);
  }

  /** Knochen: erst Platz, dann der Seelenbrunnen. */
  async function entweihe(s, akt, meins) {
    let f = frei(s), seite = akt.seite ? akt.seite - 1 : f[0] > 0 && f[1] > 0 ? -1 : f[0] > 0 ? 0 : f[1] > 0 ? 1 : -1;
    if (akt.seite ? f[seite] <= 0 : f[0] + f[1] <= 0) {
      const w = await weg(s, akt.seite, 'There was no free slot. Which mod is gone?');
      if (meins !== lauf) return false;
      if (seite < 0 && w) seite = w.a;
    }
    const l = await A.rechne('brunnen', { stand: s, nr: akt.nr });
    if (meins !== lauf) return false;
    const seiten = seite < 0 ? [0, 1] : [seite], knoepfe = [];
    let html = `<p>Go to the Well of Souls and reveal the mod. Take the option that is <b>highest on this list</b>${akt.echo ? '. If none of them shows up, reroll once' : ''}.</p>`;
    for (const a of seiten) for (const x of l[a]) knoepfe.push({ html: `${x.res ? 'Other elemental resistance' : `<b>${esc(kurz(x.z))}</b>`}<small>${x.res ? esc(resStufe()) : esc(K.stufenText(wunsch(x.z)))}${seiten.length > 1 ? (a ? ', suffix' : ', prefix') : ''}</small>${anteil(akt.echo ? 1 - (1 - x.p) ** 2 : x.p)}`, wert: { a, z: x.z, ok: x.z >= 0, res: x.res, d: true }, klasse: x.res ? '' : 'gut' });
    for (const a of seiten) knoepfe.push({ html: `None of these: another ${a ? 'suffix' : 'prefix'}`, wert: { a, z: -1, d: true } });
    html += '<p class="klein">Never take a target mod in a worse tier: it blocks the slot for the good one.</p>';
    s.mods.push(await frage('What did you take?', knoepfe, html));
    return meins === lauf;
  }

  function uebernimm(s, preis, text, neueBasis) {
    B.verlauf.push({ stand: B.stand, kosten: B.kosten, basen: B.basen, schritte: B.schritte });
    if (B.verlauf.length > 60) B.verlauf.shift();
    B.stand = s; B.kosten += preis; B.schritte++;
    if (neueBasis) B.basen++;
    B.text.push(text);
    if (B.text.length > 200) B.text.shift();
    merke();
    weiter();
  }

  function fertig() {
    const p = K.P(), mittel = p.plan.probe.mittel, mir = W.POE2X.fehltMir(p.fuer); // für meinen Build gecraftet?
    zeichne(`<h2>Done!</h2><p>All target mods are on it. You spent ${geld(B.kosten)}; on average it takes ${geld(mittel)}.</p><h3>Finishing touches</h3><ul class="wliste">${K.abschluss(p, hoechst()).map((t) => `<li>${t}</li>`).join('')}</ul><div class="knoepfe">${mir ? '<button class="haupt" data-tu="haken">Tick it off for my build</button>' : ''}<button class="${mir ? 'knopf' : 'haupt'}" data-tu="vonvorn">Make another one</button><button class="knopf" data-tu="zumPlan">To the plan</button></div>`);
  }

  /* ---------------------------------------------------------------- Stand von Hand einstellen */
  function standAendern(neu) {
    const p = K.P(), s = kopie(B.stand), nurM = R.NUR_MAGISCH.has(C.basen[p.b][2]);
    if (neu && !s.r) s.r = nurM ? 1 : 2;
    const z = p.w.map((_, n) => { const m = s.mods.find((x) => x.z === n); return m ? (m.ok ? 1 : 2) : 0; });
    const st = { r: s.r, z, jp: s.mods.filter((m) => m.z < 0 && !m.a).length, js: s.mods.filter((m) => m.z < 0 && m.a && !m.res).length, res: s.mods.some((m) => m.res), c: -9, d: -9, f: -9 };
    const nameVon = (m) => (m.z >= 0 ? m.z : m.a ? -2 : -1); // -1 anderes Präfix, -2 anderes Suffix
    for (const k of ['c', 'd', 'f']) { const m = s.mods.find((x) => x[k]); if (m) st[k] = nameVon(m); }
    const hatRes = p.plan.NR === 2;
    A.sheet({ titel: neu ? 'What is on your item?' : 'Change the state', bei(e, f) {
      const zeig = () => {
        const max = hoechst(st.r || 1), np = p.w.filter((x, n) => st.z[n] && x.f.art === 'p').length + st.jp, ns = p.w.filter((x, n) => st.z[n] && x.f.art === 's').length + st.js + (st.res ? 1 : 0), zuviel = st.r && (np > max.p || ns > max.s);
        const wahl = p.w.map((x, n) => [n, G.kurzname(x.f)]).filter(([n]) => st.z[n]).concat(st.jp ? [[-1, 'Other prefix']] : [], st.js ? [[-2, 'Other suffix']] : []);
        const kenn = (k, t) => `<label class="feld"><span>${t}</span><select data-k="${k}"><option value="-9">none</option>${wahl.map(([v, n]) => `<option value="${v}"${st[k] === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
        e.innerHTML = `<div class="seg" role="group" aria-label="Rarity">${(nurM ? ['White', 'Blue'] : ['White', 'Blue', 'Yellow']).map((t, r) => `<button data-tu="r" data-r="${r}" aria-pressed="${st.r === r}">${t}</button>`).join('')}</div>
          ${st.r ? `<h3>Target mods</h3>${p.w.map((x, n) => `<div class="standzeile"><span>${esc(K.wunschName(x))}<small>${x.f.art === 'p' ? 'Prefix' : 'Suffix'}</small></span><div class="seg" role="group" aria-label="${esc(G.kurzname(x.f))}">${['missing', 'on it', 'too low'].map((t, v) => `<button data-tu="z" data-n="${n}" data-v="${v}" aria-pressed="${st.z[n] === v}">${t}</button>`).join('')}</div></div>`).join('')}
          <h3>Other mods</h3>${[['jp', 'Other prefixes'], ['js', 'Other suffixes']].map(([k, t]) => `<div class="standzeile quer"><span>${t}</span><span class="stepper"><button data-tu="j" data-k="${k}" data-d="-1" aria-label="${t}: one less">${ic.minus}</button><b>${st[k]}</b><button data-tu="j" data-k="${k}" data-d="1" aria-label="${t}: one more">${ic.plus}</button></span></div>`).join('')}
          ${hatRes ? `<label class="haken"><input type="checkbox" data-k="res"${st.res ? ' checked' : ''}><span>Plus another elemental resistance, ${esc(resStufe())}</span></label>` : ''}
          ${st.r === 2 ? `<h3>Special mods</h3>${kenn('c', 'Crafted (essence, alloy)')}${kenn('d', 'Desecrated')}${kenn('f', 'Fractured')}` : ''}` : ''}
          ${zuviel ? `<p class="fehler">${ic.achtung}That many mods do not fit: at most ${max.p} ${max.p === 1 ? 'prefix' : 'prefixes'} and ${max.s} ${max.s === 1 ? 'suffix' : 'suffixes'}.</p>` : ''}
          <button class="haupt" data-tu="ok"${zuviel ? ' disabled' : ''}>Apply</button>`;
      };
      A.tippt(e, {
        r(b) { st.r = +b.dataset.r; zeig(); }, z(b) { st.z[+b.dataset.n] = +b.dataset.v; zeig(); }, j(b) { const k = b.dataset.k; st[k] = Math.max(0, Math.min(4, st[k] + +b.dataset.d)); zeig(); },
        ok() {
          const mods = [];
          if (st.r) {
            p.w.forEach((x, n) => { if (st.z[n]) mods.push({ a: x.f.art === 'p' ? 0 : 1, z: n, ok: st.z[n] === 1 }); });
            for (let n = 0; n < st.jp; n++) mods.push({ a: 0, z: -1 });
            for (let n = 0; n < st.js; n++) mods.push({ a: 1, z: -1 });
            if (st.res) mods.push({ a: 1, z: -1, res: true });
            if (st.r === 2) for (const k of ['c', 'd', 'f']) if (st[k] !== -9) { const m = mods.find((x) => nameVon(x) === st[k] && !x.res && !(k !== 'f' && (x.c || x.d))); if (m) m[k] = true; }
            // Das Feld nennt nur einen brüchigen Mod. Nach dem Umschmieden können es mehr sein: die anderen bleiben es.
            if (st.r === 2 && st.f !== -9) for (const y of s.mods.filter((x) => x.f).slice(1)) { const m = mods.find((x) => !x.f && nameVon(x) === nameVon(y)); if (m) m.f = true; }
          }
          f.zu();
          B.verlauf.push({ stand: B.stand, kosten: B.kosten, basen: B.basen, schritte: B.schritte });
          B.stand = { r: st.r, mods }; B.text.push('State changed by hand'); merke(); weiter();
        },
      });
      e.addEventListener('change', (x) => { const k = x.target.dataset.k; if (!k) return; if (k === 'res') st.res = x.target.checked; else st[k] = +x.target.value; zeig(); });
      zeig();
    } });
  }

  /* ---------------------------------------------------------------- Anbindung */
  A.ansicht('begleiter', 'craften', () => {
    const p = K.P();
    if (!p || !p.w.length) { A.gehe('craften'); return; }
    if (!B) B = A.speicher.lies('begleiter', null);
    if (B && B.schl !== K.schluessel(p) && K.ohneNamen(B.schl) === K.schluessel(p)) { B.schl = K.schluessel(p); B.text = []; }
    if (!B || B.schl !== K.schluessel(p)) { A.gehe('bauen'); return; }
    weiter();
  });
  A.tippt($('#v-craften'), {
    antwort(z) { const f = antwort; if (f) { antwort = null; $('#frage').innerHTML = ''; f(+z.dataset.n); } },
    anders(z) { const r = alternativen, a = r.alternativen[+z.dataset.n]; lauf++; zeige(a.akt, null, Object.assign({}, r, { wert: a.wert, alternativen: r.alternativen.filter((x) => x !== a) }), lauf); $('#schritt').scrollIntoView({ block: 'nearest' }); },
    nochmal() { weiter(); },
    zumPlan() { A.gehe('bauen'); },
    rueckgaengig() { const v = B.verlauf.pop(); if (!v) return; Object.assign(B, v); B.text.pop(); merke(); weiter(); },
    stand() { standAendern(false); },
    vonvorn() { starte(false); },
    haken() { const p = K.P(); W.POE2X.hakeAb(p.fuer); if (W.POE2X.fehltMir(p.fuer)) { fertig(); return; } B = null; A.speicher.schreib('begleiter', null); A.gehe('craften'); },
    modlevel() { const p = K.P(); A.sheet({ titel: 'Look up mod levels', bei(e) { G.modListe(e, { pool: K.pool(p), ilvl: p.ilvl, themen: K.themen(p), vortext: '<p class="unter">Search for the mods on your item and compare the mod level of their tiers.</p>' }); } }); },
  });
  /** vorhanden: gleich nach dem Stand fragen. stand: Der Gegenstand ist schon eingelesen. */
  function starte(vorhanden, stand) {
    const p = K.P();
    B = { schl: K.schluessel(p), stand: stand ? kopie(stand) : leer(), kosten: vorhanden || stand ? 0 : p.basisPreis, basen: 1, schritte: 0, verlauf: [], text: [] };
    merke();
    A.vergissLage('begleiter');
    if (A.jetzt() === 'begleiter') weiter(); else A.gehe('begleiter');
    if (vorhanden) setTimeout(() => standAendern(true), 60);
  }
  W.POE2B = { starte };
})(typeof globalThis !== 'undefined' ? globalThis : self);
