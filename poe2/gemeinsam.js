/* PoE2 Forge – Bausteine, die mehrere Ansichten brauchen: Gegenstand wählen, Mod-Liste mit Stufen, Aktionen in Worten. */
(function (W) {
  'use strict';
  const A = W.APP, { C, D, R, $, $$, esc, br, ic, nm, pz, geld } = A;

  const GRUPPEN = [
    ['Armour', ['Body Armour', 'Helmet', 'Gloves', 'Boots']],
    ['Jewellery', ['Ring', 'Amulet', 'Belt']],
    ['Off-hand', ['TowerShield', 'Targe', 'CrestShield', 'Buckler', 'Focus', 'Quiver']],
    ['One-handed weapons', ['One Hand Sword', 'One Hand Mace', 'Spear', 'Dagger', 'Wand', 'Sceptre', 'One Hand Axe', 'Claw', 'Flail']],
    ['Two-handed weapons', ['Two Hand Sword', 'Two Hand Mace', 'Warstaff', 'Staff', 'Bow', 'Crossbow', 'Talisman', 'TrapTool', 'Two Hand Axe']],
    ['Jewels, flasks, maps', ['Jewel', 'LifeFlask', 'ManaFlask', 'UtilityFlask', 'Map', 'TowerAugmentation', 'Relic']],
  ];
  /* Kurze Einzahl für die Kacheln */
  const EINZAHL = { 'Body Armour': 'Body Armour', Helmet: 'Helmet', Gloves: 'Gloves', Boots: 'Boots', Ring: 'Ring', Amulet: 'Amulet', Belt: 'Belt', TowerShield: 'Tower Shield', Targe: 'Targe', CrestShield: 'Crest Shield', Buckler: 'Buckler', Focus: 'Focus', Quiver: 'Quiver', 'One Hand Sword': 'Sword', 'One Hand Mace': 'Mace', Spear: 'Spear', Dagger: 'Dagger', Wand: 'Wand', Sceptre: 'Sceptre', 'One Hand Axe': 'Axe', Claw: 'Claw', Flail: 'Flail', 'Two Hand Sword': 'Sword', 'Two Hand Mace': 'Mace', Warstaff: 'Quarterstaff', Staff: 'Staff', Bow: 'Bow', Crossbow: 'Crossbow', Talisman: 'Talisman', TrapTool: 'Trap', 'Two Hand Axe': 'Axe', Jewel: 'Jewel', LifeFlask: 'Life Flask', ManaFlask: 'Mana Flask', UtilityFlask: 'Charm', Map: 'Waystone', TowerAugmentation: 'Tablet', Relic: 'Relic', Coin: 'Coin' };
  const einzahl = (k) => EINZAHL[k] || C.klassen[k][1];

  const AR = { S: 'Armour', G: 'Evasion', I: 'Energy Shield', SG: 'Armour & Evasion', SI: 'Armour & Energy Shield', GI: 'Evasion & Energy Shield', SGI: 'All three defences' };

  /** Kacheln aller Gegenstandsarten. */
  function artKacheln(alle) {
    return GRUPPEN.map(([t, l]) => `<h3 class="gruppe">${t}</h3><div class="kacheln">${l.filter((k) => alle || !A.NICHT_IM_SPIEL.has(k)).map((k) => `<button class="kachel" data-tu="art" data-k="${esc(k)}">${A.artBild[k] ? A.bild('basen', A.artBild[k][1], 52) : A.bild('basen', -1, 52, k === 'TrapTool' ? ic.falle : ic.kiste)}<span>${einzahl(k)}</span></button>`).join('')}</div>`).join('');
  }

  /** Grundwerte einer Basis als kurze Zeile. */
  function basisWerte(b) {
    const e = C.basen[b][8], l = [];
    if (e.ru) l.push('Armour ' + e.ru); if (e.aw) l.push('Evasion ' + e.aw); if (e.es) l.push('Energy Shield ' + e.es); if (e.wa) l.push('Runic Ward ' + e.wa); if (e.bl) l.push('Block ' + e.bl + '%');
    if (e.ph) l.push(`Damage ${e.ph[0]}–${e.ph[1]}`); if (e.kr) l.push(`Crit ${A.nf(e.kr)}%`); if (e.at) l.push(`${A.nf(e.at, 2)} attacks/s`); if (e.ph && e.at) l.push(`DPS ${A.nf(e.at * (e.ph[0] + e.ph[1]) / 2, 0)}`);
    if (e.le) l.push(`${e.le} Life`); if (e.ma) l.push(`${e.ma} Mana`); if (e.la) l.push(`${e.la[0]} of ${e.la[1]} charges`); if (e.da) l.push(`${A.nf(e.da)} s`);
    return l;
  }
  const bedarf = (b) => { const a = C.basen[b][8].an || [0, 0, 0]; return [['Str', a[0]], ['Dex', a[1]], ['Int', a[2]]].filter((x) => x[1]).map((x) => `${x[1]} ${x[0]}`); };
  const implizit = (b) => { const e = C.basen[b][8]; return e.ie || ''; };
  const basisName = (b) => C.basen[b][0];

  /** Alle wählbaren Basen einer Art, beste zuerst. */
  function basenVon(k, ar, sorte) {
    return C.basen.map((x, i) => i).filter((i) => { const x = C.basen[i]; return x[2] === k && x[7] === 0 && x[6] === (sorte || 0) && (!ar || x[8].ar === ar); }).sort((x, y) => C.basen[y][3] - C.basen[x][3] || C.basen[x][0].localeCompare(C.basen[y][0]));
  }

  /** Fenster: Basis aussuchen. fertig(b) bekommt die Nummer. */
  function basisWahl(k, fertig, jetzt) {
    A.sheet({ titel: 'Which base?', bei(el, f) {
      const arten = [...new Set(basenVon(k).map((i) => C.basen[i][8].ar).filter(Boolean))], hatRunen = basenVon(k, null, 1).length > 0;
      const st = { ar: jetzt !== undefined && C.basen[jetzt][2] === k ? C.basen[jetzt][8].ar || '' : arten.length > 1 ? '' : arten[0] || '', sorte: 0, alt: false, suche: '' };
      const zeichne = () => {
        let l = basenVon(k, st.ar, st.sorte);
        const n = A.worte(st.suche);
        if (n.length) l = basenVon(k, '', st.sorte).filter((i) => { const t = A.norm(C.basen[i][0] + ' ' + C.basen[i][1] + ' ' + (C.basen[i][8].id || '') + ' ' + (C.basen[i][8].ie || '')); return n.every((x) => t.includes(x)); });
        // Niedrige Basen nur auf Wunsch – aber bei Schmuck ist das Level egal
        const grenze = R.SCHMUCK.has(k) || k === 'Jewel' || k === 'Quiver' || R.NUR_MAGISCH.has(k) || k === 'Wand' || k === 'Staff' || k === 'Sceptre' || k === 'Relic' ? 0 : 60, viele = l.filter((i) => C.basen[i][3] >= grenze);
        const kurz = !st.alt && !n.length && viele.length >= 3 && viele.length < l.length;
        const zeige = kurz ? viele : l;
        $('.bl', el).innerHTML = `${arten.length > 1 && !n.length ? `<div class="chips">${[''].concat(arten).map((a) => `<button data-tu="ar" data-a="${a}" aria-pressed="${st.ar === a}">${a ? AR[a] : 'All'}</button>`).join('')}</div>` : ''}
          ${hatRunen ? `<div class="chips">${['Normal', 'Runeforged'].map((t, s) => `<button data-tu="sorte" data-s="${s}" aria-pressed="${st.sorte === s}">${t}</button>`).join('')}</div>` : ''}
          <div class="liste">${zeige.map(basisZeile).join('') || '<p class="leerh">Nothing found.</p>'}</div>
          ${kurz ? `<button class="nachladen" data-tu="alt">Also show ${l.length - viele.length} bases below level ${grenze}</button>` : ''}`;
      };
      el.innerHTML = `<label class="suchfeld">${ic.lupe}<input id="basis-suche" type="search" placeholder="Name or property" autocomplete="off"></label><div class="bl"></div>`;
      $('#basis-suche', el).addEventListener('input', (e) => { st.suche = e.target.value.trim(); zeichne(); });
      A.tippt(el, { ar(z) { st.ar = z.dataset.a; zeichne(); }, sorte(z) { st.sorte = +z.dataset.s; zeichne(); }, alt() { st.alt = true; zeichne(); }, basis(z) { f.zu(); fertig(+z.dataset.b); } });
      zeichne();
    } });
  }
  function basisZeile(b) {
    const x = C.basen[b], w = basisWerte(b), i = implizit(b), fe = x[8].fe ? x[8].fe.join(', ') : '';
    return `<button class="zeile" data-tu="basis" data-b="${b}">${A.basisBild(b, 52)}<span class="zt"><b>${esc(basisName(b))}</b><small>${[`Level ${x[3]}`].concat(w.slice(0, 4)).join(' · ')}</small>${fe ? `<small class="imp">Skill: ${esc(fe)}</small>` : ''}${i ? `<small class="imp">${br(i)}</small>` : ''}</span></button>`;
  }

  /* ---------------------------------------------------------------- Mod-Liste mit Stufen */
  const QUELLE = { normal: '', essenz: 'Essence only', legierung: 'Alloy only', emotion: 'Liquid Emotion only', entweiht: 'Desecrated only', blut: 'Bloodvial only', rune: 'Rune only', riss: 'Breach only', baum: 'Genesis Tree only' };
  const QTITEL = { essenz: 'Only from an Essence', legierung: 'Only from an Alloy', emotion: 'Only from a Liquid Emotion', entweiht: 'Only by desecrating at the Well of Souls', blut: 'Only from a Bloodvial', rune: 'Only while a themed Rune is socketed', riss: 'Breach mods (Altered Collarbone)', baum: 'Only on items from the Genesis Tree' };
  const KAT = { leben: 'Life', widerstand: 'Resistance', verteidigung: 'Defences', schaden: 'Damage', phys: 'Physical', feuer: 'Fire', kaelte: 'Cold', blitz: 'Lightning', chaos: 'Chaos', tempo: 'Speed', krit: 'Critical', gemme: 'Skill Levels', kreatur: 'Minions', mana: 'Mana', attribut: 'Attributes', sonst: 'Other' };
  const THEMA = { destruction: "Thrud's Might", berserking: "Vorana's Carnage", soul: "Medved's Tending", chronomancy: "Uhtred's Sidereus", decay: "Katla's Gloom", marksman: "Kolr's Hunt" };

  /** Kurzer Name einer Mod-Art für Sätze und Knöpfe, z. B. „Life“ statt „+# to maximum Life“. */
  const kurzSpeicher = new Map(), KURZREGELN = [
    [/^Damage Penetrates #% (.+?) Resistances?$/, '$1 Penetration'], [/^#% chance when you gain an? (.+?) Charge to gain an additional .+$/, 'Extra $1 Charge'], [/^Causes #% increased (.+)$/, '$1'],
    [/^(.+? Skills?) (?:have|deal|gain) (?:\+?#%? (?:increased )?)?(.+)$/, (_, a, b) => a.replace(/Skills$/, 'Skill') + ' ' + b], [/^\+?#% of (.+)$/, '$1'], [/^Break #% increased Armour$/, 'Armour Break'], [/^You can apply \+?# (.+?) on targets$/, '$1'], [/^\+?# metres to (.+)$/, '$1'], [/^(Herald|Banner|Grenade) (.+)$/, '$1 $2'],
    [/^Adds # to # (.+?) [Dd]amage(?: to Attacks)?$/, 'Added $1 Damage'], [/^(?:Leeches|Leech) #% of Physical(?: Attack)? Damage as (Life|Mana)$/, '$1 Leech'], [/^Gain #% of (.+?) as [Ee]xtra (.+)$/, 'Extra $2 from $1'],
    [/^\+?# to (?:the )?Level of all (.+?) Skills$/, '+$1 Skill Levels'], [/^\+?# to Level of (.+)$/, '+Level of $1'], [/^Minions (?:have|deal|gain) (?:\+?#%? (?:increased|to) )?(.+)$/, 'Minion $1'], [/^Allies in your Presence (?:have|deal|gain|Regenerate) (?:\+?#%? (?:increased|to|of) )?(.+)$/, 'Ally $1'],
    [/^(?:Companions|Your Companion) (?:have|deal|has) (?:\+?#%? (?:increased|to) )?(.+)$/, 'Companion $1'], [/^-?#%? (reduced|less) (.+)$/, '$1 $2'], [/^\+?#%? (?:increased|more|to) (.+)$/, '$1'], [/^\+?#%? (.+)$/, '$1'],
  ];
  function kurzname(f) {
    let t = kurzSpeicher.get(f.en);
    if (t) return t;
    const K = W.POE2T.KURZ;
    const teil = (x) => {
      if (K[x]) return K[x];
      const radius = /^(Notable|Small) Passive Skills in Radius also grant (.+)$/.exec(x);
      if (radius) return radius[1] + ' passives in radius: ' + teil(radius[2]);
      for (const [r, e] of KURZREGELN) if (r.test(x)) { x = x.replace(r, e); break; }
      return x.replace(/ equal to #% of /g, ' from ').replace(/(\w) \+?#% of /g, '$1 ').replace(/ for # seconds?(?= |$)/g, '').replace(/ # (?:seconds?|times)(?= |$)/g, '').replace(/ (per|by) #%? (?=\S)/g, ' $1 ').replace(/ (?:for|of|by|per|every|an additional|up to) #%?(?= |$)/g, (y) => (/additional/.test(y) ? ' additional' : '')).replace(/[+-]?#%? ?/g, '').replace(/ {2,}/g, ' ').replace('Skill Skill', 'Skill').trim();
    };
    const l = f.en.split(' / ').map(teil);
    t = K[f.en] || (l.length > 1 && l.some((x) => x.length > 34) ? l[0] + ' …' : l.join(' + '));
    t = t.charAt(0).toUpperCase() + t.slice(1);
    if (t.length > 60) t = t.slice(0, 58).replace(/[ ,+]+\S*$/, '') + ' …';
    kurzSpeicher.set(f.en, t);
    return t;
  }

  /** Bezeichnung einer Stufe: T1 = beste. */
  const stufe = (s) => (s.t > 0 ? 'T' + s.t : s.gar.length ? 'fixed' : '–');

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
      $('.ml', el).innerHTML = `<div class="chips">${[''].concat(kats).map((k) => `<button data-tu="kat" data-k="${k}" aria-pressed="${st.kat === k}">${k ? KAT[k] : 'All'}</button>`).join('')}</div>` + ([...teile].map(([k, x]) => `${QTITEL[k] ? `<h3 class="gruppe">${QTITEL[k]}</h3>` : k === 'normal' ? '' : `<h3 class="gruppe">${k === 'p' ? 'Prefixes' : 'Suffixes'}</h3>`}<div class="liste">${x.map(zeile).join('')}</div>`).join('') || '<p class="leerh">No mod found.</p>');
    };
    const zeile = (f) => {
      const grund = o.gesperrt ? o.gesperrt(f) : '', offen = st.offen === f.schl, moeglich = f.stufen.filter((s) => s.l <= o.ilvl), g = f.quelle === 'normal' ? anteil(o.pool, o.ilvl, f, 0, o.themen) : 0;
      const w = f.quelle === 'baum' ? 'cannot be crafted' : !moeglich.length ? `needs item level ${f.stufen[f.stufen.length - 1].l}` : grund;
      return `<div class="modart${offen ? ' offen' : ''}${w ? ' aus' : ''}"><button class="zeile" data-tu="auf" data-f="${f.schl}" aria-expanded="${offen}"><span class="zt"><b>${esc(A.famText(f))}</b><small>${[st.art ? '' : f.art === 'p' ? 'Prefix' : 'Suffix', w ? esc(w) : '', QUELLE[f.quelle] && !w ? QUELLE[f.quelle] : '', f.quelle === 'normal' && !w ? pz(g) + ' per roll' : '', f.lord ? 'from ' + f.lord : ''].filter(Boolean).join(' · ')}</small></span><i class="pf">${ic.runter}</i></button>${offen ? stufen(f, w) : ''}</div>`;
    };
    const stufen = (f, w) => {
      const extra = f.quelle === 'rune' ? `<p class="hinweis">Socket first: ${f.themen.map((t) => chip(THEMA[t])).join(' or ')}</p>` : '';
      return `<div class="stufen">${extra}${f.stufen.map((s) => {
        const zu = s.l > o.ilvl, q = s.q === 'normal' ? anteil(o.pool, o.ilvl, f, s.l, o.themen) : 0;
        const woher = [s.q !== 'normal' && !s.gar.length ? QUELLE[s.q] : '', s.gar.length ? s.gar.map((x) => esc(nm(x))).join(', ') : ''].filter(Boolean).join(' · ');
        const inh = `<b class="t">${stufe(s)}</b><span class="zt"><span>${br(A.modText(s.i))}</span><small>${[`Mod level ${s.l}`, q && !zu ? `${stufe(s)} or better: ${pz(q)}${s.gesch ? ' (estimate)' : ''}` : '', woher].filter(Boolean).join(' · ')}</small></span>`;
        return o.wahl && !w ? `<button class="stufe${s.i === o.gewaehlt ? ' gewaehlt' : ''}" data-tu="wahl" data-f="${f.schl}" data-i="${s.i}"${zu ? ' disabled' : ''}>${inh}</button>` : `<div class="stufe${zu ? ' aus' : ''}">${inh}</div>`;
      }).join('')}${o.crafte && !w ? `<button class="knopf" data-tu="crafte" data-f="${f.schl}">Craft this mod</button>` : ''}</div>`;
    };
    el.innerHTML = `${o.vortext || ''}<label class="suchfeld">${ic.lupe}<input id="mod-suche" type="search" placeholder="Search mods, e.g. life" autocomplete="off"></label>${o.art ? '' : `<div class="seg" role="group" aria-label="Side">${[['', 'Both'], ['p', 'Prefixes'], ['s', 'Suffixes']].map(([a, t]) => `<button data-tu="seite" data-a="${a}" aria-pressed="${a === ''}">${t}</button>`).join('')}</div>`}<div class="ml"></div>`;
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
  const SEITE = ['mod', 'prefix', 'suffix'];
  /** plan = Antwort des Rechners (ziele …) */
  function tat(a, plan) {
    const z = (n) => `“${plan.ziele[n].text || plan.ziele[n].kurz}”`;
    const gar = () => [...new Set((a.wege || []).map((x) => (x.z >= 0 ? z(x.z) : 'a different mod')))].join(' or ');
    switch (a.typ) {
      case 'TRANS': return 'Makes a normal item magic, with one random mod.';
      case 'AUG': return 'Adds a second random mod on the free side.';
      case 'REGAL': return 'Makes it rare and adds one random mod.';
      case 'ALCH': return 'Makes it rare, with four new random mods.';
      case 'AUF': return `Makes it rare and is guaranteed to add ${gar()}.`;
      case 'EXALT': return a.zwei ? `Adds two random ${['mods', 'prefixes', 'suffixes'][a.seite]}.` : `Adds one random ${SEITE[a.seite]}.`;
      case 'CHAOS': return `Removes one random ${SEITE[a.seite]}, then adds a new random mod.`;
      case 'SCHNITZ': return 'Removes the mod with the lowest mod level, then adds a new random mod.';
      case 'ANNUL': return `Removes one random ${SEITE[a.seite]}.`;
      case 'LICHT': return 'Removes exactly the desecrated mod.';
      case 'BRUCH': return 'Locks one random mod for good. If it hits an unwanted one, you usually need a new base.';
      case 'GARANT': return `Removes one random ${SEITE[a.seite || 0]} and is guaranteed to add ${gar()}.`;
      case 'KNOCHEN': return `Adds a hidden desecrated ${SEITE[a.seite || 0]}. At the Well of Souls, pick one of three options${a.echo ? '. If none fits, reroll them once' : ''}.`;
      case 'VIOLE': return `Mark an unwanted suffix, then use the Reforging Bench. With luck you get ${z(a.ziel)}. The new mod stays forever.`;
      case 'SPUR': { const l = [[a.mp, 'prefix', 'prefixes'], [a.ms, 'suffix', 'suffixes']].filter((x) => x[0]).map(([n, e, m]) => `${['', 'one', 'two', 'three'][n]} unwanted ${n > 1 ? m : e}`); return `Mark ${l.join(' and ') || 'every unwanted mod on the side where a target mod is missing'}, then use the Reforging Bench. New random mods on the same side take their place, and those stay forever.`; }
      case 'FLUSS': return `Turns a different elemental resistance into ${z(a.ziel)} of the same tier.`;
    }
    return '';
  }
  /** Bild(er), Name und Omen einer Aktion. klein = ohne Beschreibung (beim Umschmieden bleibt sie), 'name' = immer ohne. */
  function aktionHtml(a, plan, klein) {
    if (!a) return `<div class="tat"><span class="tbild">${ic.neu}</span><div class="ttext"><b>Take a new base</b>${klein ? '' : '<span>Put this item aside or sell it, then start over.</span>'}</div></div>`;
    return `<div class="tat"><button class="tbild" data-tu="waehrung" data-n="${esc(a.w)}" aria-label="Look up ${esc(nm(a.w))}">${A.wBild(a.w, 44)}</button><div class="ttext">${a.o.length ? `<span class="omen">Activate first: ${a.o.map((o) => chip(o)).join(' ')}</span>` : ''}<b>${esc(nm(a.w))}${a.mal > 1 ? ` × ${a.mal}` : ''}</b>${klein === 'name' || (klein && a.typ !== 'SPUR') ? '' : `<span>${esc(tat(a, plan))}</span>`}</div></div>`;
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
