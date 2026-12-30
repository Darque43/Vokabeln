/* PoE2 Forge – Stash search: fertige Suchtexte zum Kopieren. Im Spiel in das Suchfeld der Truhe oder eines Händlers eingefügt, leuchtet
   auf, was passt. Die Texte baut suchtext.js. Hier stehen das Kopieren (überall über data-kopiere), die Bausteine für Plan, Begleiter
   und Builds und die eigene Seite #truhe mit fertigen, selbst gebauten und gemerkten Texten. */
(function (W) {
  'use strict';
  const A = W.APP, G = W.POE2G, J = W.POE2J, F = W.POE2F, D = W.POE2D, { C, R, $, $$, esc, ic } = A, DOK = W.document;

  /* ---------------------------------------------------------------- Kopieren */
  /** Auf die alte Art: Sie geht sofort, noch während des Antippens, und deshalb auch in eingebetteten Seiten und auf iPhones. */
  function sofort(t) {
    const f = DOK.createElement('textarea'), vorher = DOK.activeElement;
    f.value = t; f.readOnly = true; f.className = 'versteckt'; ($$('dialog[open]').pop() || DOK.body).append(f); f.focus({ preventScroll: true }); f.select(); f.setSelectionRange(0, t.length);
    let ok = false;
    try { ok = DOK.execCommand('copy'); } catch (e) { /* dann eben neu */ }
    f.remove(); if (vorher && vorher.focus) vorher.focus({ preventScroll: true });
    return ok;
  }
  async function kopiere(t) { if (sofort(t)) return true; try { await W.navigator.clipboard.writeText(t); return true; } catch (e) { return false; } }
  DOK.addEventListener('click', async (e) => {
    const z = e.target.closest && e.target.closest('[data-kopiere]');
    if (!z) return;
    const t = z.dataset.kopiere;
    if (await kopiere(t)) { A.meldung('Copied. In the game, paste it into the search box of your stash.'); return; }
    A.sheet({ titel: 'Copy it by hand', bei(el) { el.innerHTML = `<p class="unter">Copying is blocked here. Mark the text and copy it yourself.</p><textarea rows="5" readonly aria-label="Search text">${esc(t)}</textarea>`; const f = $('textarea', el); f.focus(); f.select(); } });
  });

  /* ---------------------------------------------------------------- Bausteine */
  const knopf = (t, name) => `<button class="knopf" data-kopiere="${esc(t)}" aria-label="Copy the search text: ${esc(name)}">${ic.kopie}Copy</button>`;
  const wort = (f, ab) => `${esc(G.kurzname(f))}${ab ? ` ${ab}+` : ''}`;
  /** Ein Suchtext zum Sehen und Kopieren. r = Antwort von suchtext.js, z = die Ziele dazu (stehen dann in Worten darüber) */
  const block = (r, name, z) => `${z ? `<p class="klein">${z.map((x, n) => wort(x.f, r.je[n])).join(', ')}</p>` : ''}<div class="suchtext"><code>${esc(r.t)}</code>${knopf(r.t, name)}</div>${r.zuLang ? `<p class="hinweis">The game only takes ${J.GRENZE} characters, and this has ${r.t.length}. Leave out a mod.</p>` : !r.wert ? '<p class="klein">There was no room for the numbers, so weak rolls light up too.</p>' : ''}`;
  const zeile = (name, was, t) => `<div class="posten"><span class="zt"><b>${esc(name)}</b><small>${esc(was)}</small></span>${knopf(t, name)}</div>`;
  const zieleVon = (b, w) => w.map((x) => ({ pool: C.basen[b][4], f: x.f, i: x.i }));
  const WIE = 'Put the item into your stash, press Ctrl + F there and paste the text. Then you do not have to read every roll: the item lights up when it fits.';

  /** Für den Plan: Wann leuchtet das Item? p = { b, w } */
  function planHtml(p) {
    const z = zieleVon(p.b, p.w), eins = z.length > 1;
    return `<details class="andere leuchte"><summary>Let the item light up when it worked${ic.runter}</summary><p>${WIE}</p>${eins ? `<h3>One of the target mods is on it</h3>${block(J.text(z, 1), 'one target mod')}<h3>All target mods are on it</h3>` : ''}${block(J.text(z), 'all target mods', z)}</details>`;
  }
  /** Für den Begleiter: Es fehlen noch diese Wünsche, w = [{ f, i }]. Aufgeklappt bleibt es, bis man es zuklappt. */
  let offen = false;
  function schrittHtml(b, w) {
    if (!w.length) return '';
    return `<details class="andere leuchte" data-leuchte${offen ? ' open' : ''}><summary>Let the item light up when it worked${ic.runter}</summary><p>${WIE}</p>${block(J.text(zieleVon(b, w), 1), w.length > 1 ? 'one of the missing mods' : 'the missing mod', zieleVon(b, w))}</details>`;
  }
  DOK.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('details[data-leuchte]') && e.target.isConnected) offen = e.target.open; }, true);

  /** Zum Aufklappen: Suchtexte für ein Ausrüstungsteil x (siehe builds.js, teil). Wird davon nur ein Teil der Wünsche gecraftet, leuchten
      die zwei wichtigsten oder zwei beliebige davon, sonst die meisten oder alle. */
  function leuchtHtml(x) {
    const z = zieleVon(x.b, x.w), n = z.length, k = zieleVon(x.b, x.kern), wenig = k.length < n;
    return `<details class="andere leuchte"><summary>Is it in your stash already?${ic.runter}</summary><p>Copy a text, open your stash or a vendor in the game, press Ctrl + F and paste it. What fits lights up.</p>${wenig ? `<h3>The two that matter most</h3>${block(J.text(k), 'the two most important mods', k)}<h3>Any two of ${z.map((y) => esc(G.kurzname(y.f))).join(', ')}</h3>${block(J.text(z, 2), 'any two of the mods')}`
      : `${n > 2 ? `<h3>At least ${n - 1} of the ${n} mods</h3>${block(J.text(z, n - 1), 'most of the mods')}` : ''}${n > 1 ? `<h3>All ${n} mods</h3>` : ''}${block(J.text(z), 'all mods', z)}`}</details>`;
  }

  /** Ausrüstung eines Builds: [[Name, was gesucht wird, Text]], bei meinem Build nur, was noch fehlt. mind = so viele der gewünschten Mods (0 = alle) */
  function fuerBuild(b, mind) {
    return W.POE2X.teileVon(b, true).filter((x) => x.w.length).map((x) => { const n = x.w.length, k = !mind || mind >= n ? n : mind, r = J.text(zieleVon(x.b, x.w), k); return [x.name, `${n === 1 ? '' : k === n ? 'all of: ' : k === 1 ? 'one of: ' : `at least ${k} of: `}${x.w.map((y) => G.kurzname(y.f)).join(', ')}`, r.t]; });
  }
  let buildMind = 2;
  /** Fenster: die Ausrüstung eines Builds in der Truhe finden. */
  function zeigeBuild(b) {
    A.sheet({ titel: 'Is it in your stash already?', bei(el) {
      const zeig = () => { el.innerHTML = `<p class="unter">Copy a text, open your stash or a vendor in the game, press Ctrl + F and paste it. What fits lights up.</p><fieldset class="wahlfeld"><legend>How many of the wanted mods?</legend><div class="seg">${[[1, 'one'], [2, 'two'], [3, 'three'], [0, 'all']].map(([v, t]) => `<button data-tu="mind" data-v="${v}" aria-pressed="${v === buildMind}">${t}</button>`).join('')}</div></fieldset><div class="liste">${fuerBuild(b, buildMind).map((x) => zeile(...x)).join('')}</div>`; };
      A.tippt(el, { mind(z) { buildMind = +z.dataset.v; zeig(); } });
      zeig();
    } });
  }

  /* ---------------------------------------------------------------- Fertige Texte */
  const pools = new Map();
  /** Alle Mod-Vorräte einer Gegenstandsart (Rüstungen haben je Verteidigung einen eigenen). */
  const poolsVon = (k) => { if (!pools.has(k)) pools.set(k, [...new Set(G.basenVon(k).map((b) => C.basen[b][4]))]); return pools.get(k); };
  const arten = new Map();
  /** Die Mod-Arten einer Gegenstandsart, jede einmal: Text → Mod-Art */
  function modsVon(k) {
    if (!arten.has(k)) { const m = new Map(); for (const f of J.familien(poolsVon(k))) if ((f.art === 'p' || f.art === 's') && f.quelle !== 'baum' && !m.has(f.en)) m.set(f.en, f); arten.set(k, m); }
    return arten.get(k);
  }
  /** Schlechteste erlaubte Stufe: ab T3 heißt 3, 0 = egal */
  const stufeAb = (f, t) => { const l = f.stufen.filter((s) => s.q === f.quelle); return (t ? l[Math.min(t, l.length) - 1] : f.stufen[f.stufen.length - 1]).i; };
  const ziel = (k, en, t) => { const f = modsVon(k).get(en); return f ? { pool: poolsVon(k), f, i: stufeAb(f, t || 0) } : null; };
  const LEBEN = '+# to maximum Life', RES = ['Fire', 'Cold', 'Lightning', 'Chaos'].map((x) => `+#% to ${x} Resistance`);
  const FERTIG = () => {
    const z = (k, l, t) => l.map((en) => ziel(k, en, t)).filter(Boolean), weg = modsVon('Map'), schlimm = [...weg.values()].filter((f) => /^(?:-#% maximum Player|Monster Damage Penetrates|Monsters have #% increased Critical|Players have #% less Recovery Rate of Life)/.test(f.en));
    return [
      ['Fast boots', 'Movement speed and at least one resistance', J.und(J.text(z('Boots', ['#% increased Movement Speed'])), J.text(z('Boots', RES), 1))],
      ['Gear that keeps you alive', 'Life and at least two resistances', J.und(J.text(z('Ring', [LEBEN])), J.text(z('Ring', RES), 2))],
      ['Skill levels', 'Anything with + levels for your skills', '"to level of all"'],
      ['Item rarity', 'You find more, and it sells well', J.text(z('Ring', ['#% increased Rarity of Items found'])).t],
      ['Exceptional bases', 'Dropped with more than 20% quality', `"quality: \\+${J.ab(21, 40)}%"`],
      ['Safe waystones', 'No penetration, extra crits, less recovery or lower maximum resistances', J.text([], 0, schlimm.map((f) => ({ pool: poolsVon('Map'), f, i: stufeAb(f, 0) }))).t],
    ].filter((x) => x[2]);
  };

  /* ---------------------------------------------------------------- Selbst bauen: { k: Art, w: [Text der Mod-Art], mind, ab: Stufe, ohne, eigene: [{ n, t }] } */
  const LEER = { k: '', w: [], mind: 0, ab: 3, ohne: false, eigene: [] };
  let S = Object.assign({}, LEER, A.speicher.lies('truhe', {}));
  const merke = () => A.speicher.schreib('truhe', S);
  A.beiFremd(['truhe'], () => { S = Object.assign({}, LEER, A.speicher.lies('truhe', {})); });
  const KARTEN = new Set(['Map', 'TowerAugmentation', 'Relic']); // hier zählen ganze Sätze, nicht kurze Namen
  const name = (k, f) => (KARTEN.has(k) ? f.en.split(' / ')[0].replace(/[+-]?#%? (?=\S)/, '').replace(/#/g, 'x') : G.kurzname(f)).replace(/^./, (x) => x.toUpperCase());
  function ergebnis() {
    const l = S.w.map((en) => ziel(S.k, en, S.ohne ? 0 : S.ab)).filter(Boolean);
    return !l.length ? null : Object.assign(S.ohne ? J.text([], 0, l) : J.text(l, S.mind || l.length), { ziele: l });
  }
  const seg = (titel, tu, werte, jetzt) => `<fieldset class="wahlfeld"><legend>${titel}</legend><div class="seg">${werte.map(([v, t]) => `<button data-tu="${tu}" data-v="${v}" aria-pressed="${String(v) === String(jetzt)}">${t}</button>`).join('')}</div></fieldset>`;
  function bauHtml() {
    const m = S.k ? modsVon(S.k) : new Map(), l = S.w.filter((en) => m.has(en)), r = ergebnis(), mind = !S.mind || S.mind >= l.length ? 0 : S.mind;
    return `<div class="feld"><label for="t-art">Item type</label><select id="t-art"><option value="">Choose one</option>${G.GRUPPEN.map(([t, x]) => `<optgroup label="${esc(t)}">${x.filter((k) => !A.NICHT_IM_SPIEL.has(k)).map((k) => `<option value="${esc(k)}"${k === S.k ? ' selected' : ''}>${esc(A.klasse(k))}</option>`).join('')}</optgroup>`).join('')}</select></div>
      ${!S.k ? '' : `${l.length ? `<div class="wolke">${l.map((en) => `<button class="wchip" data-tu="tweg" data-n="${esc(en)}" aria-label="Remove ${esc(name(S.k, m.get(en)))}"><span>${esc(name(S.k, m.get(en)))}</span>${ic.zu}</button>`).join('')}</div>` : ''}<button class="dazu" data-tu="tdazu">${ic.plus}${l.length ? 'Add or remove mods' : 'Choose mods'}</button>`}
      ${!l.length ? '' : `${seg('What should light up?', 'tohne', [[0, 'With these'], [1, 'Without these']], S.ohne ? 1 : 0)}
        ${S.ohne ? '' : `${l.length > 1 ? seg('How many must be on it?', 'tmind', [...Array.from({ length: Math.min(3, l.length - 1) }, (_, x) => [x + 1, ['one', 'two', 'three'][x]]), [0, 'all']], mind) : ''}${seg('How good?', 'tab', [[0, 'any tier'], [5, 'T5+'], [3, 'T3+'], [1, 'T1']], S.ab)}`}
        ${block(r, 'your own', S.ohne ? null : r.ziele)}<button class="knopf" data-tu="tmerk">${ic.stern}Save it</button>`}`;
  }
  function modWahl() {
    const m = modsVon(S.k), alle = [...m.values()], karte = KARTEN.has(S.k);
    A.sheet({ titel: 'Which mods?', zu: () => zeichne(), bei(el, f) {
      el.innerHTML = `<label class="suchfeld">${ic.lupe}<input id="t-suche" type="search" placeholder="Search mods" autocomplete="off"></label><div class="liste" id="t-mods"></div><button class="haupt" data-tu="fertig">Done</button>`;
      const zeig = (t) => { const w = A.worte(t), l = alle.filter((x) => w.every((y) => A.norm(x.en + ' ' + x.de + ' ' + name(S.k, x)).includes(y))); if (!l.length) $('#t-mods', el).innerHTML = '<p class="leerh">No mod found.</p>'; else A.liste($('#t-mods', el), l, (x) => `<label class="haken zeile"><input type="checkbox" value="${esc(x.en)}"${S.w.includes(x.en) ? ' checked' : ''}><span class="zt"><b>${esc(name(S.k, x))}</b>${karte ? '' : `<small>${esc(x.en.replace(/ \/ /g, ', '))}</small>`}</span></label>`, 60); };
      $('#t-suche', el).addEventListener('input', (e) => zeig(e.target.value));
      el.addEventListener('change', (e) => { if (e.target.type !== 'checkbox') return; S.w = S.w.filter((x) => x !== e.target.value).concat(e.target.checked ? e.target.value : []); merke(); });
      A.tippt(el, { fertig() { f.zu(); } });
      zeig('');
    } });
  }

  /* ---------------------------------------------------------------- Seite */
  const V = $('#v-mehr'), zeichne = () => { const z = $('#t-bau', V); if (z) z.innerHTML = bauHtml(); };
  const eigeneHtml = () => (S.eigene.length ? `<h2>Saved</h2><div class="liste">${S.eigene.map((x, n) => `<div class="posten"><span class="zt"><b>${esc(x.n)}</b><small>${esc(x.w)}</small></span>${knopf(x.t, x.n)}<button class="rund" data-tu="tloesch" data-n="${n}" aria-label="Delete ${esc(x.n)}">${ic.weg}</button></div>`).join('')}</div>` : '');
  A.ansicht('truhe', 'mehr', async (e) => {
    const mein = W.POE2X.meinBuild();
    e.innerHTML = `<div class="spalte"><a class="zurueck" href="#mehr">${ic.links}More</a><h1>Stash search</h1>
      <p class="unter">Copy a text and paste it into the search box of your stash or a vendor in the game (Ctrl + F). Everything that fits lights up.</p>
      <div id="t-mein"></div>
      <h2>Ready to copy</h2><div class="liste">${FERTIG().map((x) => zeile(...x)).join('')}</div>
      <h2>Make your own</h2><section class="kasten" id="t-bau">${bauHtml()}</section><div class="spalte" id="t-eigene">${eigeneHtml()}</div>
      <details class="mehrda"><summary><b>How it works</b>${ic.runter}</summary><div class="artikel"><p>The search box in the game understands patterns, which players call “regex”. The app writes them for you, from the exact wording of the current game version.</p>
        <ul><li><code>"life|mana"</code> finds items with one or the other.</li><li><code>"life" "mana"</code> finds items that have both.</li><li><code>"!life"</code> finds items without it.</li><li>The game takes at most ${J.GRENZE} characters.</li></ul>
        <p>It reads only what the item shows. If two mods give the same thing, the game adds them up, so take a closer look before you decide. It only works if your game is in English.</p>
        <p>Using the app on your phone? Open it on your PC as well, your build and your saved texts are there too.</p></div></details></div>`;
    if (mein) { try { await W.POE2X.holen('gemmen'); } catch (x) { return; } const z = $('#t-mein', e), b = W.POE2X.meinBuild(); if (z && b && A.jetzt() === 'truhe') { const l = fuerBuild(b, 2); z.innerHTML = `<h2>For my build</h2>${l.length ? `<p class="klein">${esc(b.name)}, ${W.POE2X.stufenName()} gear, at least two of the wanted mods. <button class="link" data-tu="tmehr">Change that</button></p><div class="liste">${l.map((x) => zeile(...x)).join('')}</div>` : `<p>You have all ${W.POE2X.stufenName()} gear for ${esc(b.name)}.</p>`}`; } }
  });
  V.addEventListener('change', (e) => { if (e.target.id === 't-art') { S = Object.assign({}, S, { k: e.target.value, w: [], ohne: e.target.value === 'Map', mind: 0 }); merke(); zeichne(); } });
  A.tippt(V, {
    tdazu: modWahl, tmehr() { zeigeBuild(W.POE2X.meinBuild()); },
    tweg(z) { S.w = S.w.filter((x) => x !== z.dataset.n); merke(); zeichne(); },
    tohne(z) { S.ohne = z.dataset.v === '1'; merke(); zeichne(); }, tmind(z) { S.mind = +z.dataset.v; merke(); zeichne(); }, tab(z) { S.ab = +z.dataset.v; merke(); zeichne(); },
    tmerk() {
      const r = ergebnis(), m = modsVon(S.k), l = S.w.map((en) => name(S.k, m.get(en))), n = l.length, k = S.mind && S.mind < n ? S.mind : n, neu = { n: A.klasse(S.k), w: `${S.ohne ? 'without: ' : n === 1 || k === n ? '' : `at least ${k} of: `}${l.join(', ')}`, t: r.t };
      S.eigene = [neu].concat(S.eigene.filter((x) => x.t !== neu.t)).slice(0, 30); merke(); $('#t-eigene', V).innerHTML = eigeneHtml(); A.meldung('Saved.');
    },
    tloesch(z) { S.eigene.splice(+z.dataset.n, 1); merke(); $('#t-eigene', V).innerHTML = eigeneHtml(); },
  });

  W.POE2Y = { planHtml, schrittHtml, leuchtHtml, zeigeBuild, FERTIG, kopiere };
})(typeof globalThis !== 'undefined' ? globalThis : self);
