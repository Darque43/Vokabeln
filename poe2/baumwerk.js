/* PoE2 Forge – Baumwerk: Wege, Punkte und Summen auf den Karten aus daten/baum.js (Passivbaum, Aszendenzen, Atlas, Genesis).
   Ohne Oberfläche, damit es sich testen lässt; gezeichnet wird in karte.js.

   Karte = { name, N, id, x, y, art, frei, text, ab, nach, kanten, start, nr }: je Knoten eine Nummer 0 … N-1,
           Nachbarn von n stehen in nach[ab[n]] … nach[ab[n + 1] - 1].
   Lage  = { klasse, asz } – was der Charakter ist. Daraus wird mit zugang() { start, zu }: wo es losgeht und was gesperrt ist.
   Genommene Knoten sind immer ein Set von Nummern ohne die Startknoten. */
(function (W) {
  'use strict';
  const KLEIN = 0, BEKANNT = 1, SCHLUESSEL = 2, FASSUNG = 3, START = 4, ATTRIBUT = 5, FREI = 8;
  /** Höchstens so viele Punkte gibt es: 99 durch Stufen, 24 durch Aufgaben, 1 durch Olroths Segen; dazu 8 für die Aszendenz. */
  const PUNKTE = { stufen: 99, aufgaben: 24, segen: 1, asz: 8 };
  const B = () => W.POE2D.baum;
  const karten = {};

  function karte(name) {
    if (karten[name]) return karten[name];
    const q = B().karten[name];
    if (!q) return null;
    const N = q.n.length / 5, k = { name, N, id: new Int32Array(N), x: new Float32Array(N), y: new Float32Array(N), art: new Uint8Array(N), frei: new Uint8Array(N), text: new Int32Array(N), ab: new Int32Array(N + 1), nach: new Int32Array(q.k.length / 3 * 2), kanten: q.k, start: q.w, nr: new Map() };
    for (let i = 0; i < N; i++) {
      const z = 5 * i;
      k.id[i] = q.n[z]; k.x[i] = q.n[z + 1]; k.y[i] = q.n[z + 2]; k.art[i] = q.n[z + 3] & 7; k.frei[i] = q.n[z + 3] & FREI ? 1 : 0; k.text[i] = q.n[z + 4];
      k.nr.set(q.n[z], i);
    }
    for (let e = 0; e < q.k.length; e += 3) { k.ab[q.k[e] + 1]++; k.ab[q.k[e + 1] + 1]++; }
    for (let i = 0; i < N; i++) k.ab[i + 1] += k.ab[i];
    const voll = k.ab.slice(0, N);
    for (let e = 0; e < q.k.length; e += 3) { k.nach[voll[q.k[e]]++] = q.k[e + 1]; k.nach[voll[q.k[e + 1]]++] = q.k[e]; }
    return karten[name] = k;
  }

  /* ---------------------------------------------------------------- Klassen */
  const klasse = (id) => B().klassen.find((x) => x[0] === id) || null;
  const aszendenz = (id) => { for (const k of B().klassen) for (const a of k[3]) if (a[0] === id) return { id, name: a[1], karte: a[2], fassung: a[3], klasse: k[0] }; return null; };
  /** Eine Klasse oder Aszendenz nach ihrem Namen: { klasse, asz } oder null. */
  function lageVon(name) {
    for (const k of B().klassen) { if (k[1] === name) return { klasse: k[0], asz: '' }; for (const a of k[3]) if (a[1] === name) return { klasse: k[0], asz: a[0] }; }
    return null;
  }

  /** [Name, Zeilen] eines Knotens. Manche Knoten sind bei einer Klasse oder Aszendenz anders. */
  function text(k, n, lage) {
    const a = B().anders[k.id[n]];
    if (a && lage) { const s = lage.asz && aszendenz(lage.asz), t = [lage.klasse, s && s.fassung, s && s.name].find((x) => x && x in a); if (t) return B().texte[a[t]]; }
    return B().texte[k.text[n]];
  }
  /** Nur mit dieser Aszendenz zu haben, sonst leer. */
  const nurMit = (k, n) => (k.name === 'p' && B().nur[k.id[n]]) || '';

  function zugang(k, lage) {
    const zu = new Uint8Array(k.N);
    let start = k.start.slice();
    if (k.name === 'p') {
      const kl = lage && klasse(lage.klasse), eigen = kl ? k.nr.get(kl[2]) : -1;
      start = eigen >= 0 ? [eigen] : [];
      for (const s of k.start) if (s !== eigen) zu[s] = 1;
      for (const h in B().nur) if (B().nur[h] !== (lage && lage.asz)) { const n = k.nr.get(+h); if (n !== undefined) zu[n] = 1; }
    }
    return { start, zu };
  }

  /* ---------------------------------------------------------------- Wege
     Ein Punkt kostet 100. Bei gleich langen Wegen gewinnt der mit den nützlicheren Knoten: „gut“ zählt am meisten,
     reine Attributsknoten am wenigsten. Knoten, die keinen Punkt kosten, zählen 1. */
  const last = (k, n, gut) => (k.frei[n] ? 1 : k.art[n] === ATTRIBUT ? 100 : gut && gut(n) ? 97 : 99);
  /** Entfernung aller Knoten zu den schon genommenen; mit ziel nur bis dorthin. */
  function suche(k, z, genommen, ziel, gut) {
    const weit = new Int32Array(k.N).fill(1e9), von = new Int32Array(k.N).fill(-1), eimer = [[]];
    for (const s of z.start) { weit[s] = 0; eimer[0].push(s); }
    for (const s of genommen) if (weit[s] !== 0) { weit[s] = 0; eimer[0].push(s); }
    for (let w = 0; w < eimer.length; w++) {
      const l = eimer[w];
      if (!l) continue;
      for (let i = 0; i < l.length; i++) {
        const n = l[i];
        if (weit[n] !== w) continue;
        if (n === ziel) return { weit, von };
        for (let e = k.ab[n]; e < k.ab[n + 1]; e++) {
          const m = k.nach[e];
          if (z.zu[m]) continue;
          const neu = w + last(k, m, gut);
          if (neu < weit[m]) { weit[m] = neu; von[m] = n; (eimer[neu] || (eimer[neu] = [])).push(m); }
        }
      }
    }
    return { weit, von };
  }
  const rueck = (von, ziel, weit) => { const l = []; for (let n = ziel; n >= 0 && weit[n] > 0; n = von[n]) l.push(n); return l.reverse(); };
  /** Was man für den Knoten ziel noch nehmen muss, in der richtigen Reihenfolge; null = nicht zu erreichen. */
  function weg(k, z, genommen, ziel, gut) {
    if (z.zu[ziel] || !z.start.length) return null;
    const { weit, von } = suche(k, z, genommen, ziel, gut);
    return weit[ziel] >= 1e9 ? null : rueck(von, ziel, weit);
  }
  /** Was von den genommenen Knoten noch am Start hängt. */
  function verbunden(k, z, genommen) {
    const da = new Set(), l = z.start.slice();
    for (let i = 0; i < l.length; i++) for (let e = k.ab[l[i]]; e < k.ab[l[i] + 1]; e++) { const m = k.nach[e]; if (genommen.has(m) && !da.has(m)) { da.add(m); l.push(m); } }
    return da;
  }
  /** Knoten zurückgeben, samt allem, was nur an ihm hing. */
  function ohne(k, z, genommen, n) { const g = new Set(genommen); g.delete(n); return verbunden(k, z, g); }
  const punkte = (k, genommen) => { let p = 0; for (const n of genommen) if (!k.frei[n] && k.art[n] !== START) p++; return p; };

  /* ---------------------------------------------------------------- Ein Baum, der alle Ziele verbindet
     Den allerkleinsten zu finden ist schwer (Steinerbaum). Hier: immer das nächste Ziel anschließen, danach jedes Ziel und jedes
     Wegstück einmal herausnehmen und günstiger wieder anschließen, bis nichts mehr besser wird. */
  function stutze(k, z, g, fest) {
    const grad = new Map(), start = new Set(z.start);
    const zaehle = (n) => { let d = 0; for (let e = k.ab[n]; e < k.ab[n + 1]; e++) if (g.has(k.nach[e]) || start.has(k.nach[e])) d++; return d; };
    const l = [];
    for (const n of g) { const d = zaehle(n); grad.set(n, d); if (d < 2 && !fest.has(n)) l.push(n); }
    for (let i = 0; i < l.length; i++) {
      const n = l[i];
      if (!g.delete(n)) continue;
      for (let e = k.ab[n]; e < k.ab[n + 1]; e++) { const m = k.nach[e]; if (g.has(m)) { const d = grad.get(m) - 1; grad.set(m, d); if (d < 2 && !fest.has(m)) l.push(m); } }
    }
    return g;
  }
  function verbinde(k, z, ziele, gut) {
    const offen = [...new Set(ziele)].filter((n) => !z.zu[n] && !z.start.includes(n)), kosten = (g) => { let s = 0; for (const n of g) s += last(k, n, gut); return s; };
    const an = (g, l) => { // alle Ziele aus l anschließen, das nächste zuerst
      const rest = new Set(l.filter((n) => !g.has(n)));
      while (rest.size) {
        const { weit, von } = suche(k, z, g, -1, gut);
        let b = -1;
        for (const n of rest) if (weit[n] < 1e9 && (b < 0 || weit[n] < weit[b])) b = n;
        if (b < 0) break;
        for (const n of rueck(von, b, weit)) g.add(n);
        for (const n of [...rest]) if (g.has(n)) rest.delete(n);
      }
      return g;
    };
    const fest = new Set(offen);
    let best = stutze(k, z, an(new Set(), offen), fest), preis = kosten(best);
    const nimm = (g) => { if (g.size && offen.every((n) => g.has(n) || !best.has(n))) { const p = kosten(g); if (p < preis) { best = g; preis = p; return true; } } return false; };
    for (let runde = 0, besser = true; besser && runde < 6; runde++) {
      besser = false;
      for (const raus of offen) { // ein Ziel samt seinem Weg herausnehmen
        const ohneIhn = new Set(fest); ohneIhn.delete(raus);
        const g = new Set(best); g.delete(raus);
        if (nimm(stutze(k, z, an(stutze(k, z, verbunden(k, z, g), ohneIhn), offen), fest))) besser = true;
      }
      for (const raus of [...best]) { // ein Wegstück herausnehmen: Was abfällt, sucht sich einen neuen Anschluss
        if (fest.has(raus) || !best.has(raus)) continue;
        const g = new Set(best); g.delete(raus);
        const dran = verbunden(k, z, g), lose = offen.filter((n) => !dran.has(n));
        if (lose.length && lose.length <= 4 && nimm(stutze(k, z, an(stutze(k, z, dran, fest), offen), fest))) besser = true;
      }
    }
    return best;
  }
  /** Genommene Knoten so ordnen, wie man sie am besten nimmt: erst der Weg zum nächsten Ziel, dann zum übernächsten.
      zug = so viel zählt jeder Platz weiter hinten in der Liste der Ziele wie Umweg (100 = ein Punkt); 0 = nur die Nähe zählt. */
  function folge(k, z, genommen, ziele, zug) {
    const g = new Set(), aus = [], rest = new Set(ziele.filter((n) => genommen.has(n))), eng = { start: z.start, zu: new Uint8Array(k.N).fill(1) }, platz = new Map(ziele.map((n, i) => [n, (zug || 0) * i]));
    for (const n of genommen) eng.zu[n] = 0;
    while (rest.size) {
      const { weit, von } = suche(k, eng, g, -1);
      let b = -1;
      for (const n of rest) if (weit[n] < 1e9 && (b < 0 || weit[n] + platz.get(n) < weit[b] + platz.get(b))) b = n;
      if (b < 0) break;
      const l = rueck(von, b, weit);
      for (const n of l) { g.add(n); rest.delete(n); }
      aus.push({ ziel: b, weg: l });
    }
    return aus;
  }

  /* ---------------------------------------------------------------- Was bringt das alles zusammen? */
  const ZAHL = /\d+(?:\.\d+)?/g;
  /** Gleiche Zeilen zusammenzählen: „12% increased Spell Damage“ zweimal gibt 24%. Zeilen mit mehreren Zahlen werden nur gezählt. */
  function summe(k, genommen, lage) {
    const nach = new Map();
    for (const n of genommen) {
      for (const z of text(k, n, lage)[1].split('\n')) {
        if (!z) continue;
        const zahlen = z.match(ZAHL) || [], m = zahlen.length === 1 ? z.replace(ZAHL, '#') : z;
        let e = nach.get(m);
        if (!e) nach.set(m, e = { muster: m, wert: 0, mal: 0, zahl: zahlen.length === 1 });
        e.mal++; if (e.zahl) e.wert += +zahlen[0];
      }
    }
    return [...nach.values()].map((e) => ({ text: e.zahl ? e.muster.replace('#', String(Math.round(e.wert * 100) / 100)) : e.muster, mal: e.mal, zahl: e.zahl })).sort((a, b) => b.mal - a.mal || a.text.localeCompare(b.text));
  }

  /* ---------------------------------------------------------------- Suchen */
  const klein = (t) => t.toLowerCase().replace(/['’]/g, '');
  /** Alle Knoten, in deren Name oder in deren Text in einer Zeile jedes Wort vorkommt. Wichtige zuerst, Treffer im Namen vor Treffern
      im Text. Nur wenn es so keinen gibt, zählen auch Knoten, bei denen die Wörter über mehrere Zeilen verstreut sind. */
  function finde(k, worte, lage, dazu) {
    const w = worte.map(klein).filter(Boolean), z = zugang(k, lage), rang = [3, 1, 0, 4, 5, 6], aus = [], verstreut = [];
    if (!w.length) return aus;
    const treffer = new Map(); // je Text nur einmal prüfen
    for (let n = 0; n < k.N; n++) {
      if (k.art[n] === START || (z.zu[n] && nurMit(k, n) && lage && lage.asz)) continue;
      const t = text(k, n, lage);
      let r = treffer.get(t);
      if (r === undefined) {
        const zeilen = [klein(t[0]), dazu ? klein(dazu(t[0])) : '', ...klein(t[1]).split('\n')], i = zeilen.findIndex((y) => w.every((x) => y.includes(x)));
        r = i >= 0 ? (i < 2 ? 1 : 2) : w.every((x) => zeilen.some((y) => y.includes(x))) ? 3 : 0; treffer.set(t, r);
      }
      if (r) (r === 3 ? verstreut : aus).push([rang[k.art[n]] * 4 + r, n]);
    }
    return (aus.length ? aus : verstreut).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[1]);
  }
  /** Knoten nach genauem Namen, wichtige Arten zuerst. Bei mehreren gewinnt der nächste zum Start der Klasse.
      Heißt ein Knoten bei dieser Klasse anders, findet ihn auch der Name, den er bei den übrigen trägt: Anleitungen nennen oft den. */
  function nachName(k, name, lage) {
    const l = [], ziel = klein(name), z = zugang(k, lage);
    for (let n = 0; n < k.N; n++) if (k.art[n] !== START && !z.zu[n] && klein(text(k, n, lage)[0]) === ziel) l.push(n);
    if (!l.length) for (const h in B().anders) { const n = k.nr.get(+h); if (n !== undefined && !z.zu[n] && [k.text[n], ...Object.values(B().anders[h])].some((t) => klein(B().texte[t][0]) === ziel)) l.push(n); }
    if (l.length < 2) return l;
    const s = z.start[0], weit = (n) => (s === undefined ? 0 : Math.hypot(k.x[n] - k.x[s], k.y[n] - k.y[s])), wichtig = (n) => (k.art[n] === SCHLUESSEL ? 0 : k.art[n] === BEKANNT ? 1 : 2);
    return l.sort((a, b) => wichtig(a) - wichtig(b) || weit(a) - weit(b));
  }

  /** Ungefähr ab dieser Stufe hat man so viele Punkte; die 24 Punkte aus Aufgaben verteilen sich über die Kampagne bis Stufe 60. */
  const abStufe = (p) => (p >= 83 ? p - 23 : Math.max(1, Math.round(1 + p / (1 + 24 / 59))));
  /** Umgekehrt: so viele Punkte hat man ungefähr auf dieser Stufe. */
  const punkteBei = (s) => (s >= 60 ? s + 23 : Math.max(0, Math.round((s - 1) * (1 + 24 / 59))));

  W.POE2V = { KLEIN, BEKANNT, SCHLUESSEL, FASSUNG, START, ATTRIBUT, PUNKTE, karte, klasse, aszendenz, lageVon, text, nurMit, zugang, suche, weg, verbunden, ohne, punkte, verbinde, folge, summe, finde, nachName, abStufe, punkteBei };
})(typeof globalThis !== 'undefined' ? globalThis : self);
