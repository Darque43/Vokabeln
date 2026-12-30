/* PoE2 Forge – Grundgerüst der Oberfläche: Speicher, Preise, Bilder, Fenster, Navigation, Rechner-Anbindung.
   Jede Ansicht (craften.js, nachschlagen.js, ueben.js, mehr.js) meldet sich mit APP.ansicht(...) an. */
(function (W) {
  'use strict';
  const D = W.POE2D, C = D.craft, R = W.POE2R, DOK = W.document;
  const $ = (s, w) => (w || DOK).querySelector(s), $$ = (s, w) => [...(w || DOK).querySelectorAll(s)];
  const esc = (t) => String(t === undefined || t === null ? '' : t).replace(/[&<>"']/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[z]);
  const br = (t) => esc(t).replace(/\n/g, '<br>');
  /** Zum Suchen: klein, ohne Umlautpunkte, Bindestriche und Apostrophe („Chaosimpfung“ findet „Chaos-Impfung“). */
  const norm = (t) => String(t || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/([a-z])-(?=[a-z])/g, '$1').replace(/(\d),(?=\d)/g, '$1.');
  const worte = (t) => norm(t).split(/\s+/).filter(Boolean);

  /* ---------------------------------------------------------------- Speicher im Browser. Auf der privaten Seite gleicht ihn ablage.js mit Claude ab */
  const notfalls = new Map(); // gesperrt oder voll? Dann hält der Stand wenigstens, bis die Seite zu ist
  const speicher = {
    gemeldet: null, // ablage.js erfährt hier von jeder eigenen Änderung; still = kam von dort
    lies(k, sonst) { try { const t = notfalls.has(k) ? notfalls.get(k) : localStorage.getItem('poe2.' + k); return t === null ? sonst : JSON.parse(t); } catch (e) { return sonst; } },
    weg(k, still) { notfalls.delete(k); try { localStorage.removeItem('poe2.' + k); } catch (e) { /* gesperrt */ } if (!still && speicher.gemeldet) speicher.gemeldet(k); },
    schreib(k, w, still) { const t = JSON.stringify(w); try { localStorage.setItem('poe2.' + k, t); notfalls.delete(k); } catch (e) { notfalls.set(k, t); } if (!still && speicher.gemeldet) speicher.gemeldet(k); },
    namen() { const l = new Set(notfalls.keys()); try { for (const k of Object.keys(localStorage)) if (k.startsWith('poe2.')) l.add(k.slice(5)); } catch (e) { /* gesperrt */ } return [...l]; },
  };
  /** Kommt ein neuer Stand von einem anderen Gerät, liest jeder Teil der App seinen neu ein. */
  const hoerer = [], beiFremd = (namen, f) => hoerer.push([namen, f]), fremd = (l) => { for (const [n, f] of hoerer) if (n.some((k) => l.includes(k))) f(l); };
  const VORGABE = { klick: 0.5, ruestung: '' }, einst = Object.assign({}, VORGABE, speicher.lies('einst', {}));
  beiFremd(['einst'], () => Object.assign(einst, VORGABE, speicher.lies('einst', {})));
  /** Was dem Plan ein Handgriff „wert“ ist, in ex. Mehr = lieber teurer als viele Klicks. */
  const KLICK = [[0, 'low cost'], [0.5, 'balanced'], [2, 'few clicks']];
  const setze = (k, w) => { einst[k] = w; speicher.schreib('einst', einst); };

  /* ---------------------------------------------------------------- Zahlen und Preise */
  const nf = (n, k) => n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: k === undefined ? 1 : k });
  /** Eingabe in eine Zahl umwandeln: „2.5“, „1,200“, und weil deutsche Tastaturen ein Komma anbieten, auch „2,5“. */
  const zahl = (t) => { const n = parseFloat(String(t).replace(/\s/g, '').replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
  const rund = (n) => (n >= 1000 ? Math.round(n / 10) * 10 : n >= 100 ? Math.round(n) : n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);
  const pz = (x) => (x >= 0.9995 ? '100' : x >= 0.1 ? nf(100 * x, 0) : x >= 0.01 ? nf(100 * x, 1) : x > 0 ? nf(100 * x, 2) : '0') + '%';
  /** „26 Dec 2026“ aus einem Zeitstempel */
  const datum = (s) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const uhrzeit = (s) => `, ${new Date(s).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
  let eigene = speicher.lies('preise', {});
  beiFremd(['preise'], () => { eigene = speicher.lies('preise', {}); });
  const preise = {
    stand: datum(D.preise.stand), standGenau: datum(D.preise.stand) + uhrzeit(D.preise.stand), liga: D.preise.liga, tage: () => (Date.now() - Date.parse(D.preise.stand)) / 864e5,
    /** Woher der Preis kommt, als kurzer Text. */
    woher: (q) => ({ eigen: 'your own price', liste: 'market price', alt: 'older market price', geschaetzt: 'rough estimate' })[q.art],
    /** Preis fürs Nachschlagen oder null, wenn keiner bekannt ist. */
    bekannt: (n) => { const q = W.POE2W.preis(n, eigene); return q.art === 'geschaetzt' ? null : q.ex; },
    /** Unikat: [[Basis, ex, Angebote], …], übliche Fassung zuerst. */
    unikat: (n) => (D.preise.unikate && D.preise.unikate[n]) || [],
    von: (n) => W.POE2W.preis(n, eigene),
    ex: (n) => W.POE2W.preis(n, eigene).ex,
    eigene: () => eigene,
    setze(n, w) { if (w === null || !(w >= 0)) delete eigene[n]; else eigene[n] = w; speicher.schreib('preise', eigene); },
    leere() { eigene = {}; speicher.schreib('preise', eigene); },
    /** Kurs der Göttlichen Sphäre in ex. */
    divine: () => eigene['Divine Orb'] || D.preise.divine,
  };
  { const alt = speicher.lies('divine', 0); if (alt > 0) { if (alt !== 340 && !eigene['Divine Orb']) preise.setze('Divine Orb', alt); speicher.weg('divine'); } } // früher extra gespeichert, 340 war der Richtwert
  /** Betrag in ex, ab einer Göttlichen Sphäre in div. */
  const geld = (ex) => (ex >= preise.divine() ? nf(ex / preise.divine(), ex / preise.divine() >= 10 ? 0 : 1) + '\u00a0div' : ex > 0 && ex < 0.05 ? 'under\u00a00.1\u00a0ex' : nf(rund(ex)) + '\u00a0ex');

  /* ---------------------------------------------------------------- Namen und Bilder */
  const wNr = new Map(D.waehrung.liste.map((x, i) => [x[0], i])), rNr = new Map(D.waehrung.runen.map((x, i) => [x[0], i])), bNr = new Map(C.basen.map((x, i) => [x[0], i]));
  const eintrag = (en) => (wNr.has(en) ? D.waehrung.liste[wNr.get(en)] : rNr.has(en) ? D.waehrung.runen[rNr.get(en)] : null);
  /* Die App spricht Englisch wie das Spiel des Nutzers. Die deutschen Namen in den Daten bleiben: Suche, Wunschfeld und eingefügte Gegenstände verstehen beides. */
  const nm = (en) => en; // Schlüssel ist überall der englische Name
  const modText = (i) => C.mods[i][R.TEN];
  const famText = (f) => f.en;

  const SPALTEN = 24, reihen = {};
  const zaehle = (blatt, l) => { reihen[blatt] = Math.ceil((l.reduce((m, x) => Math.max(m, x), 0) + 1) / SPALTEN); };
  zaehle('basen', C.basen.map((x) => x[5]));
  zaehle('waehrung', D.waehrung.liste.map((x) => x[7]).concat(D.waehrung.runen.map((x) => x[6])));
  function bild(blatt, nr, px, ersatz) {
    if (nr === undefined || nr === null || nr < 0) return `<span class="bild leer" style="--s:${px}px" aria-hidden="true">${ersatz || ic.kiste}</span>`;
    const x = nr % SPALTEN, y = Math.floor(nr / SPALTEN), r = reihen[blatt];
    return `<span class="bild b-${blatt}" aria-hidden="true" style="--s:${px}px;background-size:${SPALTEN * 100}% ${r * 100}%;background-position:${(100 * x / (SPALTEN - 1)).toFixed(3)}% ${r > 1 ? (100 * y / (r - 1)).toFixed(3) : 0}%"></span>`;
  }
  const wBild = (en, px) => { const x = eintrag(en); return bild('waehrung', x ? (wNr.has(en) ? x[7] : x[6]) : -1, px); };
  // Basen ohne eigenes Bild zeigen das ihrer Art
  const artBild = {};
  C.basen.forEach((x) => { if (x[5] >= 0 && !x[6] && !x[7] && (!artBild[x[2]] || x[3] >= artBild[x[2]][0])) artBild[x[2]] = [x[3], x[5]]; });
  const basisBild = (b, px) => { const x = C.basen[b]; return x[5] >= 0 ? bild('basen', x[5], px) : artBild[x[2]] ? bild('basen', artBild[x[2]][1], px).replace('class="bild', 'class="bild blass') : bild('basen', -1, px, x[2] === 'TrapTool' ? ic.falle : ic.kiste); };

  const KLASSE = { TowerAugmentation: 'Tablets', Coin: 'Coins' }; // im Spiel steht hier die Einzahl
  const klasse = (k) => KLASSE[k] || C.klassen[k][1];

  /* ---------------------------------------------------------------- Zeichen (selbst gezeichnet) */
  const s = (d, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra || ''}>${d}</svg>`;
  const ic = {
    amboss: s('<path d="M7 9h13c-.4 3-2.6 4.6-5.5 4.9V16l2.5 3H8l2.3-3v-2.2C7.2 13.5 4.5 12 3.5 9H7"/><path d="M12 2.5v3M8.5 3.5l1 2.2M15.5 3.5l-1 2.2"/>'),
    karte: s('<path d="m3.5 6 5.5-2 6 2 5.5-2v14L15 20l-6-2-5.5 2z"/><path d="M9 4v14M15 6v14"/>'),
    lupe: s('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'),
    buch: s('<path d="M4 5.5C6.5 4 9.5 4 12 5.5v14c-2.5-1.5-5.5-1.5-8 0zM20 5.5c-2.5-1.5-5.5-1.5-8 0v14c2.5-1.5 5.5-1.5 8 0z"/>'),
    wuerfel: s('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
    mehr: s('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
    plus: s('<path d="M12 5v14M5 12h14"/>'), minus: s('<path d="M5 12h14"/>'), zu: s('<path d="m6 6 12 12M18 6 6 18"/>'), ja: s('<path d="m5 12.5 4.5 4.5L19 7"/>'),
    rechts: s('<path d="m9 5 7 7-7 7"/>'), links: s('<path d="m15 5-7 7 7 7"/>'), runter: s('<path d="m5 9 7 7 7-7"/>'),
    zurueck: s('<path d="M9 7 4 12l5 5"/><path d="M4 12h10a5 5 0 0 1 0 10h-2" transform="translate(0 -3)"/>'), neu: s('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 3v4.5H15"/>'),
    stift: s('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'), stern: s('<path d="M7 4h10v16l-5-4-5 4z"/>'), sternvoll: s('<path d="M7 4h10v16l-5-4-5 4z" fill="currentColor"/>'),
    achtung: s('<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.1"/>'), info: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>'), schloss: s('<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    kopie: s('<rect x="8.5" y="8.5" width="11" height="12" rx="1.5"/><path d="M15.5 8.5v-5h-11v12h4"/>'), leuchte: s('<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M18.4 5.6l-1.9 1.9M7.5 16.5l-1.9 1.9"/>'),
    ruestung: s('<path d="M8.5 4 4 6.3l1.6 5H7V20h10v-8.7h1.4l1.6-5L15.5 4c-.6 1.7-1.8 2.6-3.5 2.6S9.1 5.7 8.5 4z"/><path d="M12 10.5V16M9.5 13h5"/>'),
    ganz: s('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), baum: s('<circle cx="12" cy="12" r="2.4"/><circle cx="5" cy="5.5" r="1.8"/><circle cx="19" cy="5.5" r="1.8"/><circle cx="5" cy="18.5" r="1.8"/><circle cx="19" cy="18.5" r="1.8"/><path d="m6.4 6.8 3.7 3.6M17.6 6.8l-3.7 3.6M6.4 17.2l3.7-3.6M17.6 17.2l-3.7-3.6"/>'),
    genesis: s('<path d="M12 21c4 0 6.5-2.9 6.5-7C18.5 9 15.4 3.5 12 3.5S5.5 9 5.5 14c0 4.1 2.5 7 6.5 7z"/><path d="M12 17.5v-6M12 13.5l3-2.4M12 15.3l-2.8-2.1"/>'),
    pokal: s('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H3.8c0 3 1.2 4.7 3.6 5M17 5.5h3.2c0 3-1.2 4.7-3.6 5M12 14v5M8.5 20h7"/>'),
    los: s('<path d="M8 5v14l11-7z"/>'), bild: s('<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="m4 17 5-4.5 3.5 3 3.5-4 4.5 4.5"/>'), liste: s('<path d="M5 4h14v16H5z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>'), extern: s('<path d="M13 5h6v6M19 5l-8.5 8.5M10 6H5v13h13v-5"/>'), weg: s('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>'), frage: s('<path d="M4 4.5h16V16h-7.5L8 20v-4H4z"/><path d="M10 8.7c.1-1 .9-1.6 2-1.6 1.2 0 2 .7 2 1.7 0 1.3-2 1.4-2 2.6M12 13.3v.1"/>'), kiste: s('<path d="M4 9h16v10H4zM4 9l2-4h12l2 4M10 12h4"/>'), falle: s('<path d="M4 18h16M5 18l1.5-5L9 16l3-6 3 6 2.5-3L19 18"/>'), raus: s('<path d="M14 4h6v6M20 4l-9 9M17 14v5H5V7h5"/>'),
  };

  /* ---------------------------------------------------------------- Fenster von unten */
  const fenster = [];
  function sheet({ titel, klasse: kl, bei, zu }) {
    const d = DOK.createElement('dialog');
    d.className = 'fenster' + (kl ? ' ' + kl : '');
    d.innerHTML = `<div class="fkopf"><h2>${titel || ''}</h2><button class="rund" data-tu="zu" aria-label="Close">${ic.zu}</button></div><div class="finhalt"></div>`;
    DOK.body.append(d);
    const f = { el: d, inhalt: $('.finhalt', d), titel: (t) => { $('h2', d).innerHTML = t; }, zu() { if (d.isConnected) schliesse(f); } };
    fenster.push(f);
    f._zu = zu;
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.fkopf [data-tu=zu]')) f.zu(); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); f.zu(); });
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    DOK.documentElement.classList.add('fest');
    if (bei) bei(f.inhalt, f);
    // Eigener Eintrag im Verlauf: So schließt „Zurück“ am Handy zuerst das Fenster
    nachZurueck(() => { if (!fenster.includes(f)) return; try { history.pushState({ fenster: fenster.length }, ''); f._hist = true; } catch (e) { /* im eingebetteten Rahmen nicht erlaubt */ } });
    return f;
  }
  function schliesse(f, vonHistorie) {
    const x = fenster.indexOf(f);
    if (x < 0) return;
    fenster.splice(x, 1);
    const m = $('#meldung', f.el);
    if (m) DOK.body.append(m);
    if (f.el.close) f.el.close();
    f.el.remove();
    if (!fenster.length) DOK.documentElement.classList.remove('fest');
    if (f._hist && !vonHistorie) { still++; try { history.back(); clearTimeout(notfall); notfall = setTimeout(() => { still = 0; weiterNachZurueck(); }, 400); } catch (e) { still--; } }
    if (f._zu) f._zu();
  }
  /* history.back() wirkt erst verzögert. Was danach den Verlauf ändert (neue Seite, neues Fenster), wartet so lange. */
  let still = 0, notfall = 0;
  const wartet = [];
  const nachZurueck = (tu) => { if (still) wartet.push(tu); else tu(); };
  const weiterNachZurueck = () => { while (!still && wartet.length) wartet.shift()(); };
  W.addEventListener('popstate', () => { if (still) { still--; if (!still) { clearTimeout(notfall); weiterNachZurueck(); } return; } if (fenster.length) schliesse(fenster[fenster.length - 1], true); });

  /** Sanft zu einer Stelle rollen; wer weniger Bewegung eingestellt hat, springt sofort. */
  const rolle = (z) => z.scrollIntoView({ block: 'start', behavior: W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  let mTimer = 0;
  function meldung(text) {
    const m = $('#meldung');
    (fenster.length ? fenster[fenster.length - 1].el : DOK.body).append(m); // über einem offenen Fenster zeigen
    m.textContent = text; m.classList.add('da');
    clearTimeout(mTimer);
    mTimer = setTimeout(() => m.classList.remove('da'), 2600);
  }

  /** Klicks auf Elemente mit data-tu="name" an die passende Funktion geben. */
  /* Wer nach dem Tippen in ein Feld gleich einen Knopf antippt, löst zuerst die Änderung des Feldes aus. Zeichnet sie die Seite neu, wäre der Knopf
     unter dem Finger weg und der Tipp verloren. Deshalb wartet die Änderung, bis der Klick sein Ziel hat, und gilt dann noch vor ihm. */
  let gedrueckt = false, geaendert = null, spaetestens = 0;
  const holNach = () => { const f = geaendert; clearTimeout(spaetestens); gedrueckt = false; geaendert = null; if (f && f.isConnected) f.dispatchEvent(new Event('change', { bubbles: true })); };
  W.addEventListener('mousedown', () => { gedrueckt = true; }, true);
  W.addEventListener('mouseup', () => setTimeout(holNach, 0), true);
  W.addEventListener('click', holNach, true);
  W.addEventListener('change', (e) => {
    if (!gedrueckt || !/^(number|text|search|textarea)$/.test(e.target.type)) return;
    e.stopImmediatePropagation(); geaendert = e.target; clearTimeout(spaetestens); spaetestens = setTimeout(holNach, 700);
  }, true);
  function tippt(wurzel, karte) {
    wurzel.addEventListener('click', (e) => {
      const z = e.target.closest('[data-tu]'), weg = e.composedPath(); // der Weg gilt auch, wenn holNach() die Stelle schon neu gezeichnet hat
      if (!z || weg.indexOf(z) < 0 || weg.indexOf(z) > weg.indexOf(wurzel) || z.disabled) return;
      const f = karte[z.dataset.tu];
      if (f) f(z, e);
    });
  }

  /* ---------------------------------------------------------------- Lange Listen stückweise zeigen */
  function liste(el, daten, zeile, je) {
    const n = je || 50;
    let bis = 0;
    el.innerHTML = '';
    const mehr = () => {
      const teil = daten.slice(bis, bis + n);
      bis += teil.length;
      const t = DOK.createElement('template');
      t.innerHTML = teil.map(zeile).join('');
      const alt = $('.nachladen', el);
      if (alt) alt.remove();
      el.append(t.content);
      if (bis < daten.length) {
        const k = DOK.createElement('button');
        k.className = 'nachladen'; k.type = 'button'; k.textContent = `Show ${Math.min(n, daten.length - bis)} more of ${nf(daten.length - bis, 0)}`;
        k.addEventListener('click', mehr);
        el.append(k);
        if ('IntersectionObserver' in W) { const b = new IntersectionObserver((x) => { if (x[0].isIntersecting) { b.disconnect(); mehr(); } }, { rootMargin: '600px' }); b.observe(k); }
      }
    };
    mehr();
  }

  /* ---------------------------------------------------------------- Dateien bei Bedarf laden */
  const geladen = {};
  const lade = (datei) => geladen[datei] || (geladen[datei] = new Promise((ok, fehl) => {
    const e = DOK.createElement('script');
    e.src = datei; e.onload = () => ok(); e.onerror = () => { delete geladen[datei]; e.remove(); fehl(new Error('Could not load: ' + datei)); };
    DOK.head.append(e);
  }));
  const daten = async (...n) => {
    await Promise.all(n.map((x) => (D[x] ? null : lade(`daten/${x}.js`))));
    if (D.unikate && !reihen.unikate) zaehle('unikate', D.unikate.map((x) => x[5]));
    if (D.gemmen && !reihen.gemmen) zaehle('gemmen', D.gemmen.map((x) => x[12]));
    if (D.kampagne && !reihen.kampagne) zaehle('kampagne', D.kampagne.liste.flatMap((x) => [x.b, ...(x.wahl || []).map((y) => y.b)]));
  };

  /* ---------------------------------------------------------------- Rechner: Web Worker, notfalls direkt auf der Seite */
  let direkt = false;
  function macheRechner() {
    let arbeiter = null, laufNr = 0;
    const offen = new Map();
    function starteArbeiter() {
      return new Promise((ok) => {
        if (direkt || typeof Worker === 'undefined') { direkt = true; ok(); return; }
        let w;
        const nein = () => { if (arbeiter) return; direkt = true; try { w && w.terminate(); } catch (e) { /* egal */ } ok(); };
        try { w = new Worker('rechner.js'); } catch (e) { nein(); return; }
        const uhr = setTimeout(nein, 15000);
        w.onerror = (e) => { if (!arbeiter) { clearTimeout(uhr); nein(); } else for (const [n, x] of offen) { offen.delete(n); x.fehl(new Error(e.message || 'Calculator error')); } };
        w.onmessage = (n) => {
          const d = n.data;
          if (d.bereit) { clearTimeout(uhr); arbeiter = w; ok(); return; }
          const x = offen.get(d.nr);
          if (!x) return;
          if ('stand' in d) { x.melde && x.melde(d.stand); return; }
          offen.delete(d.nr);
          if (d.fehler) x.fehl(new Error(d.fehler)); else x.ok(d.antwort);
        };
      });
    }
    let start = null;
    /** Auftrag an den Rechner. melde(0..1) bekommt den Fortschritt. */
    async function rechne(befehl, d, melde) {
      if (!arbeiter && !direkt) await (start || (start = starteArbeiter()));
      if (direkt) {
        await lade('planer.js'); await lade('anleitung.js');
        if (melde) melde(0.05);
        await new Promise((r) => setTimeout(r, 40));
        return W.POE2W.bearbeite(befehl, JSON.parse(JSON.stringify(d || {})));
      }
      return new Promise((ok, fehl) => { const nr = ++laufNr; offen.set(nr, { ok, fehl, melde }); arbeiter.postMessage({ nr, befehl, daten: d }); });
    }
    /** Laufende Rechnung abbrechen (der Rechner vergisst dabei seinen Plan). */
    rechne.halt = () => { if (arbeiter) { arbeiter.terminate(); arbeiter = null; start = null; } for (const [n, x] of offen) { offen.delete(n); x.fehl(new Error('cancelled')); } };
    /** Läuft er wirklich nebenher? Ohne Web Worker würde eine lange Rechnung die Seite blockieren. */
    rechne.nebenher = async () => { if (!arbeiter && !direkt) await (start || (start = starteArbeiter())); return !direkt; };
    return rechne;
  }
  /** rechne kennt den aktuellen Plan. neben rechnet Vergleiche im Hintergrund und darf jederzeit abgebrochen werden. */
  const rechne = macheRechner(), neben = macheRechner();

  /* ---------------------------------------------------------------- Navigation über #namen */
  const ansichten = new Map();
  const ansicht = (name, tab, zeige) => ansichten.set(name, { tab, zeige });
  const lage = {};
  let jetzt = null;
  function zeige() {
    // Ein Feld, in dem noch jemand tippt, erst abschließen: Beim Entfernen würde es seine Änderung melden, während die Seite gerade neu entsteht
    const feld = DOK.activeElement;
    if (feld && feld.closest && feld.closest('main > section')) feld.blur();
    const name = decodeURIComponent(location.hash.slice(1)) || 'craften', a = ansichten.get(name) || ansichten.get('craften'), n = ansichten.has(name) ? name : 'craften';
    while (fenster.length) schliesse(fenster[fenster.length - 1], true);
    const gleich = jetzt === n;
    if (jetzt && !gleich) lage[jetzt] = letzteLage;
    jetzt = n;
    for (const v of $$('main > section')) v.hidden = v.id !== 'v-' + a.tab;
    for (const l of $$('[data-tab]')) { if (l.dataset.tab === a.tab) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); }
    a.zeige($('#v-' + a.tab), n);
    if (!gleich) W.scrollTo(0, lage[n] || 0);
  }
  // Beim Seitenwechsel springt der Browser manchmal schon, bevor zeige() läuft – deshalb die Lage laufend merken
  let letzteLage = 0;
  W.addEventListener('scroll', () => { if (!fenster.length) letzteLage = W.scrollY; }, { passive: true });
  try { history.scrollRestoration = 'manual'; } catch (e) { /* egal */ }
  const gehe = (name) => nachZurueck(() => { if (location.hash.slice(1) === name) zeige(); else location.hash = name; });
  /** Beim nächsten Besuch wieder oben anfangen. */
  const vergissLage = (n) => { delete lage[n]; };

  /* Waagerechte Chip-Reihen: Nach jedem Neuzeichnen soll der gewählte Chip zu sehen sein */
  const mittig = (w) => { for (const c of $$('.chips', w)) { const a = $('[aria-pressed=true]:not(.frag)', c); if (a && c.scrollWidth > c.clientWidth) c.scrollLeft = a.offsetLeft - c.offsetLeft - (c.clientWidth - a.offsetWidth) / 2; } };
  new MutationObserver((l) => new Set(l.filter((m) => m.addedNodes.length && m.target.isConnected).map((m) => m.target)).forEach(mittig)).observe(DOK.body, { childList: true, subtree: true });

  W.APP = {
    D, C, R, $, $$, esc, br, norm, worte, speicher, beiFremd, fremd, einst, KLICK, setze, nf, zahl, rund, pz, preise, datum, geld, eintrag, wNr, rNr, bNr, nm, modText, famText, bild, wBild, basisBild, artBild, klasse, ic,
    sheet, meldung, rolle, tippt, liste, lade, daten, rechne, neben, ansicht, zeige, gehe, vergissLage, jetzt: () => jetzt,
    NICHT_IM_SPIEL: new Set(['One Hand Axe', 'Two Hand Axe', 'Claw', 'Flail']),
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
