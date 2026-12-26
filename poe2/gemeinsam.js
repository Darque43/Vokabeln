/* PoE2 Schmiede – Bausteine, die mehrere Ansichten brauchen: Gegenstand wählen, Mod-Liste mit Stufen, Aktionen in Worten. */
(function (W) {
  'use strict';
  const A = W.APP, { C, D, R, $, $$, esc, br, ic, nm, pz, geld } = A;

  const GRUPPEN = [
    ['Rüstung', ['Body Armour', 'Helmet', 'Gloves', 'Boots']],
    ['Schmuck', ['Ring', 'Amulet', 'Belt']],
    ['Nebenhand', ['TowerShield', 'Targe', 'CrestShield', 'Buckler', 'Focus', 'Quiver']],
    ['Einhandwaffen', ['One Hand Sword', 'One Hand Mace', 'Spear', 'Dagger', 'Wand', 'Sceptre', 'One Hand Axe', 'Claw', 'Flail']],
    ['Zweihandwaffen', ['Two Hand Sword', 'Two Hand Mace', 'Warstaff', 'Staff', 'Bow', 'Crossbow', 'Talisman', 'TrapTool', 'Two Hand Axe']],
    ['Juwelen, Fläschchen, Karten', ['Jewel', 'LifeFlask', 'ManaFlask', 'UtilityFlask', 'Map', 'TowerAugmentation', 'Relic']],
  ];
  /* Kurze Einzahl für die Kacheln */
  const EINZAHL = { 'Body Armour': 'Körperrüstung', Helmet: 'Helm', Gloves: 'Handschuhe', Boots: 'Stiefel', Ring: 'Ring', Amulet: 'Amulett', Belt: 'Gürtel', TowerShield: 'Turmschild', Targe: 'Tartsche', CrestShield: 'Wappenschild', Buckler: 'Faustschild', Focus: 'Fokus', Quiver: 'Köcher', 'One Hand Sword': 'Schwert', 'One Hand Mace': 'Streitkolben', Spear: 'Speer', Dagger: 'Dolch', Wand: 'Zauberstab', Sceptre: 'Zepter', 'One Hand Axe': 'Axt', Claw: 'Klaue', Flail: 'Flegel', 'Two Hand Sword': 'Schwert', 'Two Hand Mace': 'Streitkolben', Warstaff: 'Kampfstab', Staff: 'Stab', Bow: 'Bogen', Crossbow: 'Armbrust', Talisman: 'Talisman', TrapTool: 'Falle', 'Two Hand Axe': 'Axt', Jewel: 'Juwel', LifeFlask: 'Lebens&shy;fläschchen', ManaFlask: 'Mana&shy;fläschchen', UtilityFlask: 'Phiole', Map: 'Wegstein', TowerAugmentation: 'Tafel', Relic: 'Relikt', Coin: 'Münze' };
  const einzahl = (k) => (A.einst.sprache === 'en' ? C.klassen[k][1].replace(/^(One|Two) Hand /, '') : EINZAHL[k] || C.klassen[k][0]);

  const AR = { S: 'Rüstung', G: 'Ausweichwert', I: 'Energieschild', SG: 'Rüstung und Ausweichwert', SI: 'Rüstung und Energieschild', GI: 'Ausweichwert und Energieschild', SGI: 'Alle drei Werte' };

  /** Kacheln aller Gegenstandsarten. */
  function artKacheln(alle) {
    return GRUPPEN.map(([t, l]) => `<h3 class="gruppe">${t}</h3><div class="kacheln">${l.filter((k) => alle || !A.NICHT_IM_SPIEL.has(k)).map((k) => `<button class="kachel" data-tu="art" data-k="${esc(k)}">${A.artBild[k] ? A.bild('basen', A.artBild[k][1], 52) : A.bild('basen', -1, 52, k === 'TrapTool' ? ic.falle : ic.kiste)}<span>${einzahl(k)}</span></button>`).join('')}</div>`).join('');
  }

  /** Grundwerte einer Basis als kurze Zeile. */
  function basisWerte(b) {
    const e = C.basen[b][8], l = [];
    if (e.ru) l.push('Rüstung ' + e.ru); if (e.aw) l.push('Ausweichwert ' + e.aw); if (e.es) l.push('Energieschild ' + e.es); if (e.wa) l.push('Runenschutz ' + e.wa); if (e.bl) l.push('Block ' + e.bl + ' %');
    if (e.ph) l.push(`Schaden ${e.ph[0]}–${e.ph[1]}`); if (e.kr) l.push(`Kritisch ${A.nf(e.kr)} %`); if (e.at) l.push(`${A.nf(e.at, 2)} Angriffe/s`);
    if (e.le) l.push(`${e.le} Leben`); if (e.ma) l.push(`${e.ma} Mana`); if (e.la) l.push(`${e.la[0]} von ${e.la[1]} Füllungen`); if (e.da) l.push(`${A.nf(e.da)} s`);
    return l;
  }
  const bedarf = (b) => { const a = C.basen[b][8].an || [0, 0, 0]; return [['Str', a[0]], ['Ges', a[1]], ['Int', a[2]]].filter((x) => x[1]).map((x) => `${x[1]} ${x[0]}`); };
  const implizit = (b) => { const e = C.basen[b][8]; return A.zuerst(e.ie || '', e.id || ''); };
  const basisName = (b) => { const x = C.basen[b]; return A.zuerst(x[0], x[1]); };

  /** Alle wählbaren Basen einer Art, beste zuerst. */
  function basenVon(k, ar, sorte) {
    return C.basen.map((x, i) => i).filter((i) => { const x = C.basen[i]; return x[2] === k && x[7] === 0 && x[6] === (sorte || 0) && (!ar || x[8].ar === ar); }).sort((x, y) => C.basen[y][3] - C.basen[x][3] || C.basen[x][1].localeCompare(C.basen[y][1]));
  }

  /** Fenster: Basis aussuchen. fertig(b) bekommt die Nummer. */
  function basisWahl(k, fertig, jetzt) {
    A.sheet({ titel: 'Welche Basis?', bei(el, f) {
      const arten = [...new Set(basenVon(k).map((i) => C.basen[i][8].ar).filter(Boolean))], hatRunen = basenVon(k, null, 1).length > 0;
      const st = { ar: jetzt !== undefined && C.basen[jetzt][2] === k ? C.basen[jetzt][8].ar || '' : arten.length > 1 ? '' : arten[0] || '', sorte: 0, alt: false, suche: '' };
      const zeichne = () => {
        let l = basenVon(k, st.ar, st.sorte);
        const n = A.worte(st.suche);
        if (n.length) l = basenVon(k, '', st.sorte).filter((i) => { const t = A.norm(C.basen[i][0] + ' ' + C.basen[i][1] + ' ' + (C.basen[i][8].id || '')); return n.every((x) => t.includes(x)); });
        // Niedrige Basen nur auf Wunsch – aber bei Schmuck ist das Level egal
        const grenze = R.SCHMUCK.has(k) || k === 'Jewel' || k === 'Quiver' || R.NUR_MAGISCH.has(k) || k === 'Wand' || k === 'Staff' || k === 'Sceptre' || k === 'Relic' ? 0 : 60, viele = l.filter((i) => C.basen[i][3] >= grenze);
        const kurz = !st.alt && !n.length && viele.length >= 3 && viele.length < l.length;
        const zeige = kurz ? viele : l;
        $('.bl', el).innerHTML = `${arten.length > 1 && !n.length ? `<div class="chips">${[''].concat(arten).map((a) => `<button data-tu="ar" data-a="${a}" aria-pressed="${st.ar === a}">${a ? AR[a] : 'Alle'}</button>`).join('')}</div>` : ''}
          ${hatRunen ? `<div class="chips">${['Normal', 'Runengeschmiedet'].map((t, s) => `<button data-tu="sorte" data-s="${s}" aria-pressed="${st.sorte === s}">${t}</button>`).join('')}</div>` : ''}
          <div class="liste">${zeige.map(basisZeile).join('') || '<p class="leerh">Nichts gefunden.</p>'}</div>
          ${kurz ? `<button class="nachladen" data-tu="alt">Auch ${l.length - viele.length} Basen unter Level ${grenze} zeigen</button>` : ''}`;
      };
      el.innerHTML = `<label class="suchfeld">${ic.lupe}<input id="basis-suche" type="search" placeholder="Name oder Eigenschaft" autocomplete="off"></label><div class="bl"></div>`;
      $('#basis-suche', el).addEventListener('input', (e) => { st.suche = e.target.value.trim(); zeichne(); });
      A.tippt(el, { ar(z) { st.ar = z.dataset.a; zeichne(); }, sorte(z) { st.sorte = +z.dataset.s; zeichne(); }, alt() { st.alt = true; zeichne(); }, basis(z) { f.zu(); fertig(+z.dataset.b); } });
      zeichne();
    } });
  }
  function basisZeile(b) {
    const x = C.basen[b], w = basisWerte(b), i = implizit(b), fe = x[8].fe ? A.zuerst(x[8].fe.join(', '), x[8].fd.join(', ')) : '';
    return `<button class="zeile" data-tu="basis" data-b="${b}">${A.basisBild(b, 52)}<span class="zt"><b>${esc(basisName(b))}</b><small>${[`Level ${x[3]}`].concat(w.slice(0, 4)).join(' · ')}</small>${fe ? `<small class="imp">Fertigkeit: ${esc(fe)}</small>` : ''}${i ? `<small class="imp">${br(i)}</small>` : ''}</span></button>`;
  }

  /* ---------------------------------------------------------------- Mod-Liste mit Stufen */
  const QUELLE = { normal: '', essenz: 'nur Essenz', legierung: 'nur Legierung', emotion: 'nur Emotion', entweiht: 'nur entweiht', blut: 'nur Blutviole', rune: 'nur mit Rune', riss: 'nur Riss', baum: 'nur Genesis-Baum' };
  const QTITEL = { essenz: 'Nur durch eine Essenz', legierung: 'Nur durch eine Legierung', emotion: 'Nur durch eine flüssige Emotion', entweiht: 'Nur durch Entweihen am Seelenbrunnen', blut: 'Blutmale (nur mit einer Blutviole)', rune: 'Nur, solange eine Themen-Rune eingesetzt ist', riss: 'Riss-Mods (verändertes Schlüsselbein)', baum: 'Nur auf Gegenständen vom Genesis-Baum' };
  const KAT = { leben: 'Leben', widerstand: 'Widerstand', verteidigung: 'Verteidigung', schaden: 'Schaden', phys: 'Physisch', feuer: 'Feuer', kaelte: 'Kälte', blitz: 'Blitz', chaos: 'Chaos', tempo: 'Tempo', krit: 'Kritisch', gemme: 'Fertigkeitsstufen', kreatur: 'Kreaturen', mana: 'Mana', attribut: 'Attribute', sonst: 'Sonstiges' };
  const THEMA = { destruction: "Thrud's Might", berserking: "Vorana's Carnage", soul: "Medved's Tending", chronomancy: "Uhtred's Sidereus", decay: "Katla's Gloom", marksman: "Kolr's Hunt" };

  /** Kurzer Name einer Mod-Art für Sätze und Knöpfe, z. B. „Leben“ statt „+# zu maximalem Leben“. */
  const kurzSpeicher = new Map();
  function kurzname(f, sprache) {
    const en = (sprache || A.einst.sprache) === 'en', schl = (en ? 'e' : 'd') + f.en;
    if (kurzSpeicher.has(schl)) return kurzSpeicher.get(schl);
    let t;
    if (en) t = f.en.split(' / ').map((x) => x.replace(/^Adds # to # /, 'Added ').replace(/^[-+#% ]+/, '').replace(/^(to|increased|more) /, '').replace(/#%? ?/g, '')).join(' + ');
    else if (W.POE2T.KURZ[f.en]) t = W.POE2T.KURZ[f.en];
    else {
      const teile = f.en.split(' / '), de = f.de.split(' / ');
      const kurz = de.map((x, n) => (teile.length === de.length && W.POE2T.KURZ[teile[n]]) || x.replace(/^Fügt Angriffen # bis # (.*) hinzu$/, '$1 für Angriffe').replace(/^Fügt # bis # (.*) hinzu$/, '$1').replace(/^[-+#% ]+/, '').replace(/^(zu|zur|zum) /, '')
        .replace(/^(erhöhte[rsn]?|vergrößerte[rsn]?|beschleunigte[rsn]?|verlängerte[rsn]?) /, '').replace(/# bis # /g, '').replace(/\+#%? zu (allen |maximalem )?/g, 'mehr ').replace(/\+?#%? ?/g, '').replace(/  +/g, ' ').trim());
      t = kurz.length > 1 && kurz.some((x) => x.length > 34) ? kurz[0] + ' …' : kurz.join(' + ');
      t = t.replace(/^maximalem (Leben|Mana)/, 'maximales $1').replace(/^maximalem /, 'maximaler ').replace(/^maximaler (Anzahl|Blockchance|Qualität|Dunkelheit)/, 'maximale $1').replace(/^maximalen /, 'maximale ');
      t = t.charAt(0).toUpperCase() + t.slice(1);
    }
    if (t.length > 60) t = t.slice(0, 58).replace(/[ ,+]+\S*$/, '') + ' …';
    kurzSpeicher.set(schl, t);
    return t;
  }

  /** Bezeichnung einer Stufe: T1 = beste. */
  const stufe = (s) => (s.t > 0 ? 'T' + s.t : s.gar.length ? 'fest' : '–');

  /** Chance je Wurf für eine Mod-Art ab Level min: Anteil unter allen Mods derselben Seite. */
  function anteil(pool, ilvl, f, min, themen) {
    const t = R.topf(pool, ilvl, 0, themen)[f.art === 'p' ? 'p' : 's'], ok = new Set(f.stufen.filter((s) => s.l >= min).map((s) => s.i));
    let w = 0;
    t.i.forEach((i, x) => { if (ok.has(i)) w += t.w[x]; });
    return t.sum ? w / t.sum : 0;
  }

  /** Baut die durchsuchbare Mod-Liste in el auf.
      o = { pool, ilvl, art: 'p'|'s'|'', gewaehlt: [{fam,art}], gesperrt(f) → Grund oder '', wahl(f, s) oder null } */
  function modListe(el, o) {
    const st = { suche: '', kat: '', offen: o.offen || '', art: o.art || '' };
    const fams = () => R.familien(o.pool).filter((f) => f.art === 'p' || f.art === 's').filter((f) => !st.art || f.art === st.art);
    const zeichne = () => {
      const n = A.worte(st.suche);
      const passt = (f) => (!st.kat || f.kat === st.kat) && n.every((x) => A.norm(f.de + ' ' + f.en + ' ' + (f.lord || '')).includes(x));
      const alle = fams(), l = alle.filter(passt), kats = [...new Set(alle.map((f) => f.kat))].sort((a, b) => Object.keys(KAT).indexOf(a) - Object.keys(KAT).indexOf(b));
      const teile = new Map();
      for (const f of l) { const k = f.quelle === 'normal' ? (st.art ? 'normal' : f.art) : f.quelle; if (!teile.has(k)) teile.set(k, []); teile.get(k).push(f); }
      $('.ml', el).innerHTML = `<div class="chips">${[''].concat(kats).map((k) => `<button data-tu="kat" data-k="${k}" aria-pressed="${st.kat === k}">${k ? KAT[k] : 'Alle'}</button>`).join('')}</div>` + ([...teile].map(([k, x]) => `${QTITEL[k] ? `<h3 class="gruppe">${QTITEL[k]}</h3>` : k === 'normal' ? '' : `<h3 class="gruppe">${k === 'p' ? 'Präfixe' : 'Suffixe'}</h3>`}<div class="liste">${x.map(zeile).join('')}</div>`).join('') || '<p class="leerh">Kein Mod gefunden.</p>');
    };
    const zeile = (f) => {
      const grund = o.gesperrt ? o.gesperrt(f) : '', offen = st.offen === f.schl, moeglich = f.stufen.filter((s) => s.l <= o.ilvl), g = f.quelle === 'normal' ? anteil(o.pool, o.ilvl, f, 0, o.themen) : 0;
      const w = f.quelle === 'baum' ? 'lässt sich nicht craften' : !moeglich.length ? `erst ab Itemlevel ${f.stufen[f.stufen.length - 1].l}` : grund;
      return `<div class="modart${offen ? ' offen' : ''}${w ? ' aus' : ''}"><button class="zeile" data-tu="auf" data-f="${f.schl}" aria-expanded="${offen}"><span class="zt"><b>${esc(A.famText(f))}</b><small>${[st.art ? '' : f.art === 'p' ? 'Präfix' : 'Suffix', w ? esc(w) : '', QUELLE[f.quelle] && !w ? QUELLE[f.quelle] : '', f.quelle === 'normal' && !w ? pz(g) + ' je Wurf' : '', f.lord ? 'von ' + f.lord : ''].filter(Boolean).join(' · ')}</small></span><i class="pf">${ic.runter}</i></button>${offen ? stufen(f, w) : ''}</div>`;
    };
    const stufen = (f, w) => {
      const extra = f.quelle === 'rune' ? `<p class="hinweis">Vorher einsetzen: ${f.themen.map((t) => chip(THEMA[t])).join(' oder ')}</p>` : '';
      return `<div class="stufen">${extra}${f.stufen.map((s) => {
        const zu = s.l > o.ilvl, q = s.q === 'normal' ? anteil(o.pool, o.ilvl, f, s.l, o.themen) : 0;
        const woher = [s.q !== 'normal' && !s.gar.length ? QUELLE[s.q] : '', s.gar.length ? s.gar.map((x) => esc(nm(x))).join(', ') : ''].filter(Boolean).join(' · ');
        const inh = `<b class="t">${stufe(s)}</b><span class="zt"><span>${br(A.modText(s.i))}</span><small>${[`Modlevel ${s.l}`, q && !zu ? `${stufe(s)} oder besser: ${pz(q)}${s.gesch ? ' (geschätzt)' : ''}` : '', woher].filter(Boolean).join(' · ')}</small></span>`;
        return o.wahl && !w ? `<button class="stufe${s.i === o.gewaehlt ? ' gewaehlt' : ''}" data-tu="wahl" data-f="${f.schl}" data-i="${s.i}"${zu ? ' disabled' : ''}>${inh}</button>` : `<div class="stufe${zu ? ' aus' : ''}">${inh}</div>`;
      }).join('')}${o.crafte && !w ? `<button class="knopf" data-tu="crafte" data-f="${f.schl}">Diesen Mod craften</button>` : ''}</div>`;
    };
    el.innerHTML = `${o.vortext || ''}<label class="suchfeld">${ic.lupe}<input id="mod-suche" type="search" placeholder="Mod suchen, z. B. Leben" autocomplete="off"></label>${o.art ? '' : `<div class="seg" role="group" aria-label="Seite">${[['', 'Beide'], ['p', 'Präfixe'], ['s', 'Suffixe']].map(([a, t]) => `<button data-tu="seite" data-a="${a}" aria-pressed="${a === ''}">${t}</button>`).join('')}</div>`}<div class="ml"></div>`;
    $('#mod-suche', el).addEventListener('input', (e) => { st.suche = e.target.value.trim(); zeichne(); });
    A.tippt(el, {
      kat(z) { st.kat = z.dataset.k; zeichne(); },
      seite(z) { st.art = z.dataset.a; $$('.seg button', el).forEach((b) => b.setAttribute('aria-pressed', b === z)); zeichne(); },
      auf(z) { st.offen = st.offen === z.dataset.f ? '' : z.dataset.f; const y = z.getBoundingClientRect().top; zeichne(); const neu = $(`[data-tu=auf][data-f="${z.dataset.f}"]`, el); if (neu) { neu.focus({ preventScroll: true }); (el.closest('dialog') ? el.closest('.finhalt') || el : W).scrollBy(0, neu.getBoundingClientRect().top - y); } },
      wahl(z) { const f = R.familien(o.pool).find((x) => x.schl === z.dataset.f); o.wahl(f, f.stufen.find((s) => s.i === +z.dataset.i)); },
      waehrung(z) { W.POE2N.zeigeWaehrung(z.dataset.n); },
      crafte(z) { const f = R.familien(o.pool).find((x) => x.schl === z.dataset.f), l = f.stufen.filter((s) => s.l <= Math.max(82, o.ilvl)); o.crafte(f, l[Math.min(2, l.length - 1)] || f.stufen[0]); },
    });
    zeichne();
    if (o.offen) { const z = $(`[data-tu=auf][data-f="${o.offen}"]`, el); if (z) z.scrollIntoView({ block: 'center' }); }
    return { neu: zeichne };
  }

  /* ---------------------------------------------------------------- Währung als kleines Schild mit Bild */
  const chip = (n, ohneName) => `<button class="wchip" data-tu="waehrung" data-n="${esc(n)}">${A.wBild(n, 26)}${ohneName ? '' : `<span>${esc(nm(n))}</span>`}</button>`;
  /** {Name} in eigenen Texten durch Schilder ersetzen. */
  const mitChips = (html) => html.replace(/\{([^{}]+)\}/g, (_, n) => chip(n.replace(/&#39;/g, "'")));

  /* ---------------------------------------------------------------- Aktionen in Worten */
  const SEITE = ['Mod', 'Präfix', 'Suffix'];
  /** plan = Antwort des Rechners (ziele …) */
  function tat(a, plan) {
    const z = (n) => `„${plan.ziele[n].text || plan.ziele[n].kurz}“`;
    const gar = (w) => { const l = [...new Set((a.wege || []).map((x) => (x.z >= 0 ? z(x.z) : 'einen anderen Mod')))]; return l.join(' oder '); };
    switch (a.typ) {
      case 'TRANS': return 'Aus Weiß wird Blau, mit einem zufälligen Mod.';
      case 'AUG': return 'Gibt den zweiten Mod auf der freien Seite.';
      case 'REGAL': return 'Aus Blau wird Gelb, ein zufälliger Mod kommt dazu.';
      case 'ALCH': return 'Aus Weiß oder Blau wird Gelb mit vier neuen Mods.';
      case 'AUF': return `Aus Blau wird Gelb, sicher dazu kommt ${gar()}.`;
      case 'EXALT': return a.zwei ? `Zwei zufällige ${a.seite ? (a.seite === 1 ? 'Präfixe' : 'Suffixe') : 'Mods'} kommen dazu.` : `Ein zufällige${a.seite === 0 ? 'r Mod' : a.seite === 1 ? 's Präfix' : 's Suffix'} kommt dazu.`;
      case 'CHAOS': return `Ein zufällige${a.seite === 0 ? 'r Mod' : a.seite === 1 ? 's Präfix' : 's Suffix'} verschwindet, ein neuer Mod kommt.`;
      case 'SCHNITZ': return 'Der Mod mit dem niedrigsten Modlevel verschwindet, ein neuer kommt.';
      case 'ANNUL': return `Ein zufällige${a.seite === 0 ? 'r Mod' : a.seite === 1 ? 's Präfix' : 's Suffix'} verschwindet.`;
      case 'LICHT': return 'Entfernt genau den entweihten Mod.';
      case 'BRUCH': return 'Ein zufälliger Mod wird für immer fest. Trifft es einen störenden: neue Basis.';
      case 'GARANT': return `Ein zufällige${!a.seite ? 'r Mod' : a.seite === 1 ? 's Präfix' : 's Suffix'} verschwindet, sicher dazu kommt ${gar()}.`;
      case 'KNOCHEN': return `Gibt einen verdeckten Mod${a.seite ? ` als ${SEITE[a.seite]}` : ''}. Am Seelenbrunnen einen von drei Vorschlägen nehmen${a.echo ? ', notfalls einmal neu würfeln' : ''}.`;
      case 'VIOLE': return `Ein störendes Suffix ersetzen. Mit Glück kommt ${z(a.ziel)}.`;
      case 'FLUSS': return `Ein anderer Elementarwiderstand wird zu ${z(a.ziel)}, gleiche Stufe.`;
    }
    return '';
  }
  /** Bild(er), Name und Omen einer Aktion. klein = ohne Beschreibung. */
  function aktionHtml(a, plan, klein) {
    if (!a) return `<div class="tat"><span class="tbild">${ic.neu}</span><div class="ttext"><b>Neue Basis nehmen</b>${klein ? '' : '<span>Diesen Gegenstand weglegen oder verkaufen und von vorn anfangen.</span>'}</div></div>`;
    return `<div class="tat"><button class="tbild" data-tu="waehrung" data-n="${esc(a.w)}" aria-label="${esc(nm(a.w))} nachschlagen">${A.wBild(a.w, 44)}</button><div class="ttext">${a.o.length ? `<span class="omen">Zuerst aktivieren: ${a.o.map((o) => chip(o)).join(' ')}</span>` : ''}<b>${esc(nm(a.w))}</b>${A.neben(a.w) ? `<small>${esc(A.neben(a.w))}</small>` : ''}${klein ? '' : `<span>${esc(tat(a, plan))}</span>`}</div></div>`;
  }

  /* Gegenstände speichern: mit der Kennung der Mods statt ihrer Nummer, denn die Nummern ändern sich mit neuen Spieldaten. */
  let modNr = null;
  const sichern = (it) => Object.assign({}, it, { mods: it.mods.map((m) => Object.assign({}, m, { i: m.i < 0 ? m.i : C.mods[m.i][R.ID] })) });
  /** Zurück zur Regel-Engine; null, wenn es einen der Mods nicht mehr gibt. */
  function laden(o, b) {
    if (!o || !o.mods) return null;
    if (!modNr) modNr = new Map(C.mods.map((m, i) => [m[R.ID], i]));
    const mods = o.mods.map((m) => Object.assign({}, m, { i: typeof m.i === 'number' ? m.i : modNr.has(m.i) ? modNr.get(m.i) : C.mods.length }));
    return mods.some((m) => m.i >= C.mods.length) ? null : Object.assign(R.neu(b, 1), o, { b, pool: C.basen[b][4], k: C.basen[b][2], mods });
  }

  W.POE2G = { sichern, laden, GRUPPEN, kurzname, einzahl, AR, artKacheln, basisWerte, bedarf, implizit, basisName, basenVon, basisWahl, basisZeile, QUELLE, KAT, THEMA, stufe, anteil, modListe, chip, mitChips, tat, aktionHtml };
})(typeof globalThis !== 'undefined' ? globalThis : self);
