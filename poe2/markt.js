/* PoE2 Forge – Was ist neu: Preisverlauf, was teurer und billiger wurde, Änderungen an App und Spieldaten.
   Der Verlauf (daten/verlauf.js) bekommt bei jedem Update einen Tag dazu, neues.js die Änderungen. */
(function (W) {
  'use strict';
  const A = W.APP, D = W.POE2D, { $, esc, ic, nm } = A;
  const VORHER = A.speicher.namen().length > 0; // schon einmal benutzt?

  /* ---------------------------------------------------------------- Verlauf */
  const tag = (t, lang) => new Date(t + 'T12:00:00Z').toLocaleDateString('en-GB', lang ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' });
  const ex = (w) => (w > 0 && w < 0.05 ? 'under 0.1' : A.nf(A.rund(w))) + '\u00a0ex';
  const prozent = (f) => { const p = Math.round(100 * (f - 1)); return (p > 0 ? '+' : p < 0 ? '−' : '±') + A.nf(Math.abs(p), 0) + '%'; };
  /** Preis je Tag ohne Ausreißer, so wie die App damit rechnet. */
  function tage(n) { const v = D.verlauf, l = v && v.liga === D.preise.liga && v.preise[n]; return !l ? [] : n === 'Divine Orb' ? l : W.POE2W.glatt(l); }
  /** [[Tag, ex], …] ohne Lücken. Erst nach A.daten('verlauf'). */
  const reihe = (n) => tage(n).map((w, i) => [D.verlauf.tage[i], w]).filter((x) => x[1] > 0);
  /** Mit welchen Tagen lässt sich vergleichen? Der Tag davor und eine Woche davor, sofern es sie gibt. */
  function vergleichstage() {
    const t = D.verlauf && D.verlauf.liga === D.preise.liga ? D.verlauf.tage : [], z = t.length - 1, aus = [];
    if (z < 1) return aus;
    aus.push(z - 1);
    const woche = new Date(Date.parse(t[z]) - 7 * 864e5).toISOString().slice(0, 10);
    for (let i = z - 2; i >= 0; i--) if (t[i] <= woche) { aus.push(i); break; }
    return aus;
  }
  /** Preis am Tag i und heute, oder null. */
  function wandel(n, i) { const l = tage(n), v = l[i], j = l[l.length - 1]; return v > 0 && j > 0 ? { von: v, auf: j, f: j / v } : null; }

  /** Zwei bis vier runde Werte für die waagerechten Linien. */
  function schritte(a, b) {
    const p = 10 ** Math.floor(Math.log10((b - a) / 5));
    for (const s of [1, 2, 2.5, 5, 10, 20, 25, 50].map((x) => x * p)) {
      const l = [];
      for (let x = Math.ceil(a / s - 1e-9) * s; x <= b + 1e-9; x += s) l.push(+x.toPrecision(6));
      if (l.length <= 4) return l;
    }
    return [];
  }
  /** Linie eines Preises. Antippen oder Überfahren zeigt den Wert eines Tages. */
  function kurve(el, punkte, name) {
    const B = Math.max(260, el.clientWidth || 320), H = 168, o = 12, u = 26, r = 52, l = 6, w = punkte.map((x) => x[1]);
    let a = Math.min(...w), b = Math.max(...w);
    const luft = Math.max((b - a) * 0.12, b * 0.04); a = Math.max(0, a - luft); b += luft;
    const t0 = Date.parse(punkte[0][0]), t1 = Date.parse(punkte[punkte.length - 1][0]), X = (t) => l + (t1 > t0 ? (Date.parse(t) - t0) / (t1 - t0) : 1) * (B - l - r - 6), Y = (v) => o + (1 - (v - a) / (b - a)) * (H - o - u);
    const xy = punkte.map(([t, v]) => [X(t), Y(v)]), letzter = xy[xy.length - 1], hoch = punkte[w.indexOf(Math.max(...w))], tief = punkte[w.indexOf(Math.min(...w))];
    const text = `Price history of ${name}: ${tag(punkte[0][0])} ${ex(w[0])}, latest ${ex(w[w.length - 1])}. Highest price ${ex(hoch[1])} on ${tag(hoch[0])}, lowest ${ex(tief[1])} on ${tag(tief[0])}`;
    el.innerHTML = `<div class="kurve"><svg viewBox="0 0 ${B} ${H}" width="${B}" height="${H}" role="img" aria-label="${esc(text)}">
      ${schritte(a, b).map((v) => `<line class="gitter" x1="${l}" x2="${B - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text x="${B - r + 8}" y="${(Y(v) + 5).toFixed(1)}">${esc(A.nf(v, v < 10 ? 1 : 0))}</text>`).join('')}
      <text x="${l}" y="${H - 5}">${tag(punkte[0][0])}</text><text x="${B - r}" y="${H - 5}" text-anchor="end">${tag(punkte[punkte.length - 1][0])}</text>
      <path class="linie" d="M${xy.map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L')}"/>
      <line class="faden" y1="${o}" y2="${H - u}" hidden/><circle class="punkt" r="4.5" cx="${letzter[0].toFixed(1)}" cy="${letzter[1].toFixed(1)}"/></svg><output class="zettel" hidden></output></div>`;
    const svg = $('svg', el), faden = $('.faden', el), punkt = $('.punkt', el), zettel = $('.zettel', el);
    const zeig = (i) => {
      const [x, y] = xy[i];
      faden.removeAttribute('hidden'); faden.setAttribute('x1', x); faden.setAttribute('x2', x); punkt.setAttribute('cx', x); punkt.setAttribute('cy', y);
      zettel.hidden = false; zettel.innerHTML = `<b>${ex(punkte[i][1])}</b> ${tag(punkte[i][0])}`;
      zettel.style.left = Math.min(Math.max(x - zettel.offsetWidth / 2, 0), B - zettel.offsetWidth) + 'px'; zettel.style.top = (y > 62 ? y - 46 : y + 14) + 'px';
    };
    const weg = () => { faden.setAttribute('hidden', ''); zettel.hidden = true; punkt.setAttribute('cx', letzter[0]); punkt.setAttribute('cy', letzter[1]); };
    const bei = (e) => { const k = svg.getBoundingClientRect(), x = (e.clientX - k.left) * B / k.width; let n = 0; xy.forEach((q, i) => { if (Math.abs(q[0] - x) < Math.abs(xy[n][0] - x)) n = i; }); zeig(n); };
    svg.addEventListener('pointermove', bei); svg.addEventListener('pointerdown', bei); svg.addEventListener('pointerleave', weg); svg.addEventListener('pointercancel', weg);
  }
  /** Für das Fenster einer Währung: Verlauf ab drei Tagen, sonst nichts. */
  async function inFenster(el, n) {
    try { await A.daten('verlauf'); } catch (e) { return; }
    const p = reihe(n);
    if (p.length < 3 || !el.isConnected) return;
    const v = vergleichstage().map((i) => [D.verlauf.tage[i], wandel(n, i)]).filter((x) => x[1]);
    el.innerHTML = `<h3>Price history</h3>${v.length ? `<p class="klein">${v.map(([t, x], i) => `${i ? 'since' : 'Since'} ${tag(t)} ${prozent(x.f)}`).join(', ')}</p>` : ''}<div class="kurvenfeld"></div>`;
    kurve($('.kurvenfeld', el), p, nm(n));
  }

  /* ---------------------------------------------------------------- Seite „Was ist neu“ */
  const pfeil = (auf) => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${auf ? 'M6 2l5 8H1z' : 'M6 10 1 2h10z'}" fill="currentColor"/></svg>`;
  let seit = 0;
  const WICHTIG = new Set(['grund', 'omen', 'essenz', 'legierung', 'gebein', 'spur', 'emotion', 'qualitaet', 'fassung', 'verderbnis']);
  function bewegung() {
    const t = vergleichstage();
    if (!t.length) return '<p>As soon as there is a second day of prices, you can see here what went up and what went down.</p>';
    if (seit >= t.length) seit = 0;
    const namen = D.waehrung.liste.filter((x) => WICHTIG.has(x[2]) && !x[8]).concat(D.waehrung.runen).map((x) => x[0]).filter((n) => n !== 'Divine Orb');
    const l = namen.map((n) => [n, wandel(n, t[seit])]).filter(([, x]) => x && Math.max(x.von, x.auf) >= 3 && Math.abs(x.f - 1) >= 0.05).sort((x, y) => y[1].f - x[1].f);
    const zeile = ([n, x]) => `<button class="zeile" data-tu="waehrung" data-n="${esc(n)}">${A.wBild(n, 40)}<span class="zt"><b>${esc(nm(n))}</b><small>${ex(x.von)} → ${ex(x.auf)}</small></span><span class="wandel">${pfeil(x.f > 1)}${prozent(x.f)}</span></button>`;
    const auf = l.filter((x) => x[1].f > 1).slice(0, 6), ab = l.filter((x) => x[1].f < 1).reverse().slice(0, 6);
    return `${t.length > 1 ? `<div class="chips">${t.map((i, k) => `<button data-tu="seit" data-v="${k}" aria-pressed="${k === seit}">Since ${tag(D.verlauf.tage[i])}</button>`).join('')}</div>` : `<p class="klein">Compared with ${tag(D.verlauf.tage[t[0]])}</p>`}
      ${auf.length ? `<h3>More expensive</h3><div class="liste">${auf.map(zeile).join('')}</div>` : ''}${ab.length ? `<h3>Cheaper</h3><div class="liste">${ab.map(zeile).join('')}</div>` : ''}${l.length ? '' : '<p>Hardly anything has changed.</p>'}`;
  }
  const marke = (x) => x.d + ' ' + x.t;
  const gesehen = () => A.speicher.schreib('gesehen', marke(D.neues[0]));
  A.ansicht('neues', 'mehr', (e) => {
    const tage = [...new Set(D.neues.map((x) => x.d))];
    gesehen();
    e.innerHTML = `<div class="spalte"><a class="zurueck" href="#mehr">${ic.links}More</a><h1>What's new</h1>
      <p class="unter">Prices from ${A.preise.standGenau}. Game version ${D.craft.version.split('.').slice(0, 3).join('.')}.</p>
      <section class="kasten"><h2>Prices</h2><div id="n-kurs"></div><div id="n-markt"><progress aria-label="Loading prices"></progress></div><p><a href="#rezepte">What pays off at the Forgemaster’s Bench today</a></p></section>
      <section class="kasten"><h2>Changes</h2>${tage.map((t) => `<h3>${tag(t, true)}</h3><ul class="neuliste">${D.neues.filter((x) => x.d === t).map((x) => `<li>${x.h ? `<a href="#${esc(x.h)}">${esc(x.t)}</a>` : `<b>${esc(x.t)}</b>`}<span>${esc(x.x)}</span></li>`).join('')}</ul>`).join('')}</section></div>`;
    A.daten('verlauf').then(() => {
      const z = $('#n-markt', e); if (!z) return;
      z.innerHTML = bewegung();
      const p = reihe('Divine Orb'), k = $('#n-kurs', e);
      if (p.length > 2) { k.innerHTML = `<h3>${esc(nm('Divine Orb'))} in Exalted Orbs</h3><div class="kurvenfeld"></div>`; kurve($('.kurvenfeld', k), p, nm('Divine Orb')); }
    }).catch(() => { const z = $('#n-markt', e); if (z) z.innerHTML = '<p class="leerh">The price history cannot be loaded right now.</p>'; });
  });
  A.tippt($('#v-mehr'), { seit(z) { seit = +z.dataset.v; $('#n-markt').innerHTML = bewegung(); } });

  /** Kurzer Hinweis auf der Startseite, bis man die Neuigkeiten gesehen oder weggetippt hat. */
  function hinweis() {
    const z = A.speicher.lies('gesehen', null), n = D.neues.findIndex((x) => marke(x) === z), l = n < 0 ? D.neues.slice(0, 1) : D.neues.slice(0, n);
    if (z === null && !VORHER) { gesehen(); return ''; } // wer die App zum ersten Mal öffnet, für den ist alles neu
    return l.length ? `<div class="neuband"><button class="zt" data-tu="neues"><b>New: ${esc(l[0].t)}</b><small>${l.length > 1 ? `and ${l.length - 1} more ${l.length === 2 ? 'change' : 'changes'}` : 'View'}</small></button><button class="rund" data-tu="neuweg" aria-label="Dismiss">${ic.zu}</button></div>` : '';
  }
  A.tippt($('#v-craften'), { neues() { A.vergissLage('neues'); A.gehe('neues'); }, neuweg(z) { gesehen(); z.closest('.neuband').remove(); } });

  W.POE2M = { hinweis, gesehen, inFenster, kurve, reihe };
})(typeof globalThis !== 'undefined' ? globalThis : self);
