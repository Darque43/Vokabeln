/* PoE2 Forge – Ablage: sichert auf der privaten Seite den eigenen Stand zusätzlich bei Claude.
   Der Browser-Speicher einer eingebetteten Seite kann auf iPhones nach dem Schließen weg sein, und Handy und PC hätten sonst
   verschiedene Stände. Ohne Claude (eigene Adresse, offline) bleibt alles nur im Browser.

   Je Gruppe gibt es ein Dokument { v: Kennung der Fassung, t: Zeit der letzten Änderung, d: { Schlüssel: Wert } }, das nur der
   angemeldete Mensch lesen kann. „abgleich“ im Browser merkt sich je Gruppe die zuletzt abgeglichene Fassung (v), einen Abdruck
   ihres Inhalts (h) und die Zeit der letzten eigenen Änderung (t). Daran ist zu sehen, ob sich hier, dort oder beides geändert hat. */
(function (W) {
  'use strict';
  const A = W.APP, S = A.speicher, DOK = W.document;
  const GRUPPEN = { schmiede: ['bau', 'plan', 'begleiter', 'budget'], gemerkt: ['projekte'], kampagne: ['kampagne'], einstellungen: ['einst', 'preise', 'gesehen'], ueben: ['ueben', 'gegenstand'], baum: ['baum'], builds: ['meinbuild', 'ausbau'], truhe: ['truhe'], ausruestung: ['ausruestung'] };
  const NAMEN = Object.keys(GRUPPEN), gruppeVon = Object.fromEntries(NAMEN.flatMap((g) => GRUPPEN[g].map((k) => [k, g]))), ALLE = Object.keys(gruppeVon);
  /** Welche Ansicht zeigt was? Nur sie wird neu gezeichnet, wenn von woanders etwas kommt. Sprache und Preise stecken überall drin. */
  const UEBERALL = ['einst', 'preise'], ZEIGT = { craften: ['projekte', 'bau', 'begleiter', 'gesehen', 'meinbuild', 'ausbau', 'ausruestung'], bauen: ['bau', 'plan', 'begleiter', 'budget'], begleiter: ['bau', 'plan', 'begleiter'], pruefen: ['gegenstand', 'bau', 'ausruestung'], ausruestung: ['ausruestung', 'kampagne', 'meinbuild', 'ausbau'], ueben: ['ueben', 'bau', 'plan'], kampagne: ['kampagne'], baum: ['baum'], builds: ['meinbuild'], build: ['meinbuild', 'ausbau'], truhe: ['truhe', 'meinbuild', 'ausbau'] };
  const HOECHSTENS = 200000; // Zeichen je Dokument; erlaubt sind 256 KiB

  /* ---------------------------------------------------------------- Inhalt vergleichen und zusammenführen */
  const da = (w) => w !== undefined && w !== null, leer = (d) => !Object.keys(d).length;
  const inhalt = (g) => Object.fromEntries(GRUPPEN[g].map((k) => [k, S.lies(k, null)]).filter(([, w]) => da(w)));
  const bekannt = (g, d) => Object.fromEntries(GRUPPEN[g].map((k) => [k, d && d[k]]).filter(([, w]) => da(w)));
  /** Gleicher Inhalt gibt gleichen Text, egal in welcher Reihenfolge die Felder stehen. */
  const stabil = (x) => (Array.isArray(x) ? `[${x.map(stabil).join()}]` : x && typeof x === 'object' ? `{${Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + stabil(x[k])).join()}}` : JSON.stringify(x) || 'null');
  function abdruck(d) {
    const t = stabil(d);
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < t.length; i++) { const z = t.charCodeAt(i); a = Math.imul(a ^ z, 2654435761); b = Math.imul(b ^ z, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) + '.' + t.length.toString(36);
  }
  const wer = (x) => stabil([x.b, x.ilvl, x.w]); // gleiches Vorhaben?
  /** Auf beiden Seiten geändert: Listen und Haken vereinen, sonst gilt das Neuere (vorn). */
  const VEREINE = {
    einst: (vorn, hinten) => Object.assign({}, hinten, vorn),
    preise: (vorn, hinten) => Object.assign({}, hinten, vorn),
    projekte(vorn, hinten) { const schon = new Set(vorn.map(wer)); return vorn.concat(hinten.filter((x) => !schon.has(wer(x)))).slice(0, 40); },
    ausbau(vorn, hinten) { const f = Object.assign({}, hinten.fertig, vorn.fertig); for (const b of Object.keys(f)) f[b] = Object.assign({}, (hinten.fertig || {})[b], (vorn.fertig || {})[b]); return Object.assign({}, vorn, { fertig: f }); }, // je Build und Teil
    ausruestung: (vorn, hinten) => Object.assign({}, vorn, { s: Object.assign({}, hinten.s, vorn.s) }), // je Platz; abgelegt steht dort null
    baum(vorn, hinten) { return Object.assign({}, vorn, { p: Object.assign({}, hinten.p, vorn.p), s: Object.assign({}, hinten.s, vorn.s), t: vorn.t.length ? vorn.t : hinten.t, g: vorn.g.length ? vorn.g : hinten.g }); }, // je Klasse und Aszendenz ein eigener Baum
    kampagne(vorn, hinten) {
      const c = vorn.c.map((x) => { const y = hinten.c.find((z) => z.n === x.n); return y ? { n: x.n, f: Object.assign({}, y.f, x.f), w: Object.assign({}, y.w, x.w) } : x; });
      return { a: vorn.a, c: c.concat(hinten.c.filter((x) => !vorn.c.some((y) => y.n === x.n))) };
    },
  };
  function vereint(g, hier, dort, hierNeuer) {
    const vorn = hierNeuer ? hier : dort, hinten = hierNeuer ? dort : hier;
    if (g === 'schmiede') return leer(vorn) ? hinten : vorn; // Vorhaben, Plan und Begleitung gehören zusammen
    const aus = Object.assign({}, hinten, vorn);
    for (const k of GRUPPEN[g]) if (k in hier && k in dort && VEREINE[k]) try { aus[k] = VEREINE[k](vorn[k], hinten[k]); } catch (e) { /* unerwartete Form: das Neuere gilt */ }
    if (dort.gesehen) aus.gesehen = dort.gesehen; // auf einem neuen Gerät steht hier schon „alles gesehen“
    return aus;
  }
  const schritte = (d) => (d.begleiter && d.begleiter.schritte) || 0;
  /** Ein verdrängtes Vorhaben geht nicht verloren, sondern kommt zu den gemerkten. */
  function rette(bau, statt) {
    if (!bau || !Array.isArray(bau.w) || !bau.w.length || (statt && wer(statt) === wer(bau))) return false;
    const l = S.lies('projekte', []);
    if (l.some((x) => wer(x) === wer(bau))) return false;
    S.schreib('projekte', [bau].concat(l).slice(0, 40), true);
    return true;
  }

  /* ---------------------------------------------------------------- Abgleich */
  let sammlung = null; // data/users/<ich>, sobald Claude geantwortet hat
  let dort = null, sicher = false; // zuletzt gemeldete Dokumente, und ob sie vom Server stammen
  let laeuft = false, ruhe = 0, uhr = 0, pause = 0, fehler = 0;
  let lage = 'aus', zuletzt = 0; // aus | sucht | an | fern
  const ersetzt = {}; // je Gruppe: Fassungen, die von hier aus überschrieben wurden. Kommen sie verspätet noch einmal an, zählen sie nicht
  const kennung = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const stand = (g) => S.lies('abgleich', {})[g] || {};
  const merke = (g, neu) => { const b = S.lies('abgleich', {}); b[g] = Object.assign({}, b[g], neu); S.schreib('abgleich', b, true); };
  const fremd = (g, b) => { const d = dort && dort[g]; return !!d && b.v !== d.v && !(ersetzt[g] && ersetzt[g].has(d.v)); };
  /** Gerade etwas offen, getippt oder gerechnet? Dann nichts unter den Fingern austauschen. */
  const beschaeftigt = () => { const a = DOK.activeElement; return !!DOK.querySelector('dialog[open], main > section:not([hidden]) .rechnet progress') || !!(a && a.matches('textarea, select, input:not([type=checkbox]):not([type=radio])')); };
  const plane = (ms) => { clearTimeout(uhr); uhr = setTimeout(gleicheAb, ms); };

  function gleicheAb() {
    clearTimeout(uhr); uhr = 0;
    if (!dort || laeuft) return; // wird gerade gesichert, geht es danach von selbst weiter
    if (ruhe > Date.now()) { plane(ruhe - Date.now()); return; } // höchstens alle zwei Sekunden, bis dahin ist auch die Rückmeldung da
    const neu = [];
    let spaeter = false;
    for (const g of NAMEN) {
      const b = stand(g), hier = inhalt(g), geaendert = b.v ? abdruck(hier) !== b.h : !leer(hier);
      if (!fremd(g, b) || (!sicher && (b.v || geaendert))) continue; // Zwischenspeicher zählt nur, wenn hier noch gar nichts ist
      if (beschaeftigt()) { spaeter = true; continue; }
      const d = bekannt(g, dort[g].d), hierNeuer = ((b.t || 0) - dort[g].t || schritte(hier) - schritte(d) || 1) > 0, soll = geaendert ? vereint(g, hier, d, hierNeuer) : d;
      if (geaendert && g === 'schmiede' && rette(soll === hier ? d.bau : hier.bau, soll.bau)) neu.push('projekte');
      for (const k of GRUPPEN[g]) if (stabil(soll[k]) !== stabil(hier[k])) { if (da(soll[k])) S.schreib(k, soll[k], true); else S.weg(k, true); neu.push(k); }
      merke(g, { v: dort[g].v, h: abdruck(d) });
    }
    if (neu.length) uebernommen(neu);
    if (spaeter) plane(900);
    sichere();
  }
  /** Die Teile der App lesen ihren Stand neu ein, die offene Ansicht zeigt ihn. */
  function uebernommen(l) {
    A.fremd(l);
    const n = A.jetzt();
    if (n && l.some((k) => UEBERALL.includes(k) || (ZEIGT[n] || []).includes(k))) A.zeige();
  }

  /** Eigene Änderungen hochladen, eine nach der anderen. */
  async function sichere() {
    if (laeuft || !sicher || !sammlung) return;
    if (pause > Date.now()) { if (!uhr) plane(pause - Date.now()); return; }
    laeuft = true;
    let nochmal = 0;
    try {
      for (const g of NAMEN) {
        const b = stand(g), d = inhalt(g), h = abdruck(d);
        if (fremd(g, b) || (b.v && dort[g] ? h === b.h : leer(d)) || JSON.stringify(d).length > HOECHSTENS) continue;
        nochmal = 2100;
        await setze(g, d, h);
      }
      if (nochmal) { fehler = 0; stelle('an'); }
    } catch (e) {
      // Hier darf nichts gesichert werden? Dann hilft auch kein neuer Versuch
      if (e && ['invalid_argument', 'transform_error', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(e.code)) { sammlung = null; stelle('aus'); }
      else { nochmal = Math.min(600, 30 * 2 ** fehler++) * 1000; pause = Date.now() + nochmal; stelle('fern'); }
    } finally { laeuft = false; }
    if (nochmal && sammlung) plane(nochmal);
  }
  async function setze(g, d, h) {
    const b = stand(g), x = { v: kennung(), t: b.t || 0, d }, ziel = sammlung.doc(g);
    try { await ziel.set(x); } catch (e) { if (!e || e.code !== 'unavailable') throw e; await new Promise((r) => setTimeout(r, 500 + 900 * Math.random())); await ziel.set(x); }
    if (b.v) (ersetzt[g] = ersetzt[g] || new Set()).add(b.v);
    if (!dort[g] || dort[g].v === b.v) dort[g] = x;
    merke(g, { v: x.v, h }); ruhe = Date.now() + 2000; zuletzt = Date.now();
  }

  /** Alles löschen, auch bei Claude: leere Dokumente, damit andere Geräte es mitbekommen. */
  async function leere() {
    if (sammlung) {
      for (let n = 0; laeuft && n < 50; n++) await new Promise((r) => setTimeout(r, 100));
      if (!sicher || laeuft) throw new Error('not reachable right now');
      laeuft = true;
      try { for (const g of NAMEN) if (dort[g] && !leer(dort[g].d)) { merke(g, { v: dort[g].v, t: Date.now() }); await setze(g, {}, abdruck({})); } } finally { laeuft = false; }
    }
    const alles = S.namen().filter((k) => k !== 'abgleich');
    for (const k of alles) S.weg(k, true);
    A.fremd([...new Set(ALLE.concat(alles))]);
    if (sammlung) plane(100);
  }

  /* ---------------------------------------------------------------- Anfang */
  let bereit = () => {}; // zeigt die App, falls sie noch auf den gesicherten Stand wartet
  async function verbinde() {
    lage = 'sucht';
    const [db, nutzer] = await Promise.all([W.claude.use('db'), W.claude.use('user')]), ich = db && nutzer && await nutzer.id();
    if (!ich) { stelle('aus'); bereit(); return; }
    sammlung = db.collection('data/users/' + ich);
    const frist = setTimeout(() => stelle('fern'), 10000);
    sammlung.onSnapshot((s) => {
      dort = {};
      for (const x of s.docs) { const y = x.data(); if (NAMEN.includes(x.id) && y && y.v) dort[x.id] = { v: y.v, t: y.t || 0, d: y.d || {} }; }
      sicher = !s.metadata.fromCache;
      if (sicher) { clearTimeout(frist); if (!fehler) stelle('an'); }
      gleicheAb();
      if (sicher) bereit();
    }, () => { clearTimeout(frist); sammlung = null; stelle('fern'); bereit(); });
  }
  /** zeige() öffnet die App. Sie wartet kurz auf den gesicherten Stand, damit nichts umspringt und niemand auf einem alten Stand weitermacht. */
  function start(zeige) {
    if (!W.claude || !W.claude.use) { zeige(); return; }
    let schon = false;
    bereit = () => { if (!schon) { schon = true; zeige(); } };
    setTimeout(bereit, S.namen().some((k) => gruppeVon[k]) ? 1500 : 2500);
    S.gemeldet = (k) => { const g = gruppeVon[k]; if (g) { merke(g, { t: Date.now() }); plane(700); } };
    verbinde().catch(() => { stelle('fern'); bereit(); });
  }
  DOK.addEventListener('visibilitychange', () => { if (DOK.hidden) sichere(); }); // gleich weg? Dann nicht erst abwarten
  // Zweites Fenster im selben Browser
  let anderswo = [];
  const ziehNach = () => { if (beschaeftigt()) { setTimeout(ziehNach, 900); return; } const l = anderswo; anderswo = []; uebernommen(l); };
  W.addEventListener('storage', (e) => { const k = e.key && e.key.startsWith('poe2.') ? e.key.slice(5) : ''; if (gruppeVon[k]) { if (!anderswo.length) setTimeout(ziehNach, 300); anderswo.push(k); } });

  /* ---------------------------------------------------------------- Auskunft für „Mehr“ */
  function text() {
    if (lage === 'an') return `Saved items, ticks, your own prices and running guides are saved with Claude. Only you can see them, and they are there on every device where you open this page.${zuletzt ? ` Last saved at ${new Date(zuletzt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}.` : ''}`;
    if (lage === 'fern') return 'Your data cannot be saved with Claude right now. Until that works again, it only stays in this browser.';
    if (lage === 'sucht') return 'Syncing your data with Claude …';
    return 'Saved items, ticks, your own prices and settings only stay in this browser.';
  }
  function stelle(l) { lage = l; const e = DOK.getElementById('ablage'); if (e) e.textContent = text(); }

  W.POE2S = { start, leere, text, gesichert: () => lage === 'an' };
})(typeof globalThis !== 'undefined' ? globalThis : self);
