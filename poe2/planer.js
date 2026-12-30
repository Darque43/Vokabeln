/* PoE2 Forge – Planer: findet den günstigsten Weg zu den gewünschten Mods.

   Idee: Der Gegenstand wird auf das reduziert, was zählt – welche Wunsch-Mods drauf sind (fehlt / da / zu niedrige
   Stufe blockiert), wie viele fremde Präfixe und Suffixe stören und ob schon ein hergestellter, entweihter oder
   brüchiger Mod drauf ist. Für jeden dieser Zustände wird berechnet, welche Währung im Schnitt am billigsten ans Ziel
   führt (Markow-Entscheidungsprozess). Danach spielt der echte Simulator (regeln.js) den Plan tausendfach durch;
   die angezeigten Kosten kommen aus dieser Probe, nicht aus der vereinfachten Rechnung.

   Widerstände sind besonders: Ein Flussmittel macht aus einem guten fremden Elementarwiderstand den gewünschten.
   Deshalb merkt sich der Zustand (Feld r), ob so ein „brauchbarer“ Widerstand unter den fremden Suffixen ist.

   Brüchige Mods bleiben für immer. Der Zustand (Feld f) kennt höchstens einen davon: einen der seltensten Wunsch-Mods,
   irgendeinen anderen Wunsch-Mod oder einen fremden Mod, der nur dann hinnehmbar ist, wenn auf seiner Seite noch Platz
   für alle Wünsche bleibt. Sind durch Schmiedespuren mehrere brüchig, zählt der ungünstigste.

   Läuft im Browser, im Web Worker und in Node. Braucht daten/craft.js und regeln.js. */
(function (W) {
  'use strict';
  const R = W.POE2R, D = () => W.POE2D.craft;
  const { ID, ART, LVL, GRP, FAM } = R;

  const FEHLT = 0, DA = 1, BLOCKIERT = 2;
  // c = hergestellter Mod, d = entweihter Mod: 0 keiner, 1/2 fremdes Präfix/Suffix, 3/4 Wunsch-Mod auf der Präfix-/Suffix-Seite
  const KEIN = 0, FREMD_P = 1, FREMD_S = 2, ZIEL_P = 3, ZIEL_S = 4;

  const LORD_OMEN = Object.fromEntries(Object.entries(R.LORDS).map(([o, l]) => [l, o]));
  const UNMOEGLICH = 1e15;
  const OHNE_SPUR = Object.assign([[1, 0, 0]], { rein: 1, ein: 0, alles: 1 });

  class Planer {
    /** auftrag: { b, ilvl, ziele: [{ fam, art, min }], preise: name => Zahl, basisPreis, sperre: Set, themen, bruch } */
    constructor(auftrag) {
      this.a = auftrag;
      const c = D(), basis = c.basen[auftrag.b];
      this.pool = basis[4]; this.k = basis[2]; this.ilvl = auftrag.ilvl; this.themen = auftrag.themen || '';
      this.muster = R.neu(auftrag.b, auftrag.ilvl, this.themen);
      this.nurMagisch = R.NUR_MAGISCH.has(this.k);
      this.max = R.hoechst(this.muster, 2);
      this.max1 = R.hoechst(this.muster, 1);
      this.preis = (n) => (auftrag.sperre && auftrag.sperre.has(n) ? UNMOEGLICH : auftrag.preise(n));
      this.baueZiele();
      this.baueFluss();
      this.baueToepfe();
      this.baueIndex();
      this.baueAktionen();
    }

    /* ------------------------------------------------ Wunsch-Mods */
    baueZiele() {
      const c = D(), fams = R.familien(this.pool);
      this.ziele = this.a.ziele.map((z) => {
        const f = fams.find((x) => x.fam === z.fam && x.art === z.art);
        const ok = new Set(f.stufen.filter((s) => s.l >= (z.min || 0) && (z.mod === undefined || s.i === z.mod)).map((s) => s.i));
        const gruppen = new Set([...ok].flatMap((i) => c.mods[i][GRP]));
        return { f, ok, gruppen, a: f.art === 'p' ? 0 : 1, kurz: z.kurz || f.en, stufen: f.stufen.filter((s) => ok.has(s.i)) };
      });
      this.n = this.ziele.length;
    }
    /** Welche Wunsch-Mods sind Widerstände, und welche fremden Widerstände lassen sich dafür umwandeln? */
    baueFluss() {
      const c = D(), FLUSS = { FireResistance: 'Blazing Flux', ColdResistance: 'Chilling Flux', LightningResistance: 'Crackling Flux', ChaosResistance: 'Void Flux' };
      const g = (r) => c.gruppen.indexOf(r), ELE = R.RES.slice(0, 3);
      this.fluss = []; this.resGut = new Set();
      const ziel = {}; // Widerstand -> Wunsch-Mod
      this.ziele.forEach((z, nr) => { const r = R.RES.find((x) => z.gruppen.has(g(x)) && z.gruppen.size === 1); if (r && z.f.quelle === 'normal') { ziel[r] = nr; z.res = r; } });
      const resZiele = this.ziele.filter((z) => z.res);
      if (this.nurMagisch || !resZiele.length || this.a.fluss === false) return;
      // Schwelle: schlechteste erlaubte Stufe, von oben gezählt
      for (const z of resZiele) z.schwelle = Math.max(...R.widerstandStufen(this.pool, z.res).map((i, n) => (z.ok.has(i) ? n : -1)));
      const streng = Math.min(...resZiele.map((z) => z.schwelle));
      for (const r of ELE) if (ziel[r] === undefined) R.widerstandStufen(this.pool, r).forEach((i, n) => { if (n <= streng) this.resGut.add(i); });
      // Anteil der Stufen eines Widerstands, die auch für das andere Ziel reichen
      const reicht = (von, nach, ok) => { const l = R.widerstandStufen(this.pool, von.res).map((i, n) => [i, n]).filter(([i]) => von.ok.has(i) === ok && c.mods[i][LVL] <= this.ilvl); return l.length ? l.filter(([, n]) => n <= nach.schwelle).length / l.length : 0; };
      for (const r in ziel) {
        const z = this.ziele[ziel[r]], von = [];
        for (const e of ELE) if (e !== r && ziel[e] !== undefined) von.push({ z: ziel[e], p: reicht(this.ziele[ziel[e]], z, true), q: reicht(this.ziele[ziel[e]], z, false) });
        this.fluss.push({ w: FLUSS[r], z: ziel[r], von });
      }
      if (!this.resGut.size && this.fluss.every((f) => !f.von.length)) this.fluss = [];
    }
    /** Welches Ziel betrifft der Mod i? [Ziel, getroffen] oder null */
    zuordnen(i) {
      const m = D().mods[i];
      for (let z = 0; z < this.n; z++) if (this.ziele[z].ok.has(i)) return [z, true];
      for (let z = 0; z < this.n; z++) for (const g of m[GRP]) if (this.ziele[z].gruppen.has(g)) return [z, false];
      return null;
    }

    /* ------------------------------------------------ Töpfe: Gewichte je Mindestlevel */
    baueToepfe() {
      const c = D(), n = this.n;
      this.mins = [0, 35, 50, 44, 70, 40];
      const maxJ = Math.max(this.max.p, this.max.s) + 1;
      this.topf = this.mins.map((min) => {
        if (min > this.ilvl) return null;
        const t = R.topf(this.pool, this.ilvl, min, this.themen), okW = new Float64Array(n), lowW = new Float64Array(n), fremd = [null, null];
        let res = 0;
        [t.p, t.s].forEach((q, a) => {
          const gr = new Map();
          let summe = 0;
          for (let x = 0; x < q.i.length; x++) {
            const z = this.zuordnen(q.i[x]);
            if (z && z[1]) okW[z[0]] += q.w[x]; else if (z && this.ziele[z[0]].a === a) lowW[z[0]] += q.w[x];
            else { if (a && this.resGut.has(q.i[x])) res += q.w[x]; summe += q.w[x]; const g = c.mods[q.i[x]][GRP][0]; gr.set(g, (gr.get(g) || 0) + q.w[x]); }
          }
          // Jeder fremde Mod nimmt seine ganze Gruppe aus dem Topf. Störende Mods stammen meist aus dem einfachen Topf (min 0).
          if (!this.grund) this.grund = [null, null];
          if (!this.grund[a]) this.grund[a] = new Map([...gr].map(([g, w]) => [g, w / (summe || 1)]));
          let h = 0;
          for (const [g, w] of gr) h += (w / (summe || 1)) * (this.grund[a].get(g) || 0);
          fremd[a] = Float64Array.from({ length: maxJ + 1 }, (_, j) => summe * (1 - h) ** j);
        });
        return { min, okW, lowW, fremd, res };
      });
      // Verteilung der Modlevel (für das Omen des Schnitzens)
      const vert = (liste) => { const v = new Float64Array(102); let s = 0; for (const [l, w] of liste) { v[l] += w; s += w; } if (s) for (let l = 0; l < 102; l++) v[l] /= s; return v; };
      const alleT = R.topf(this.pool, this.ilvl, 0, this.themen);
      this.zielLvl = this.ziele.map((z) => {
        const l = [];
        for (const q of [alleT.p, alleT.s]) q.i.forEach((i, x) => { if (z.ok.has(i)) l.push([c.mods[i][LVL], q.w[x]]); });
        if (!l.length) for (const i of z.ok) l.push([c.mods[i][LVL], 1]);
        return vert(l);
      });
      this.fremdLvl = [0, 1, 2].map((x) => {
        if (!this.topf[x]) return null;
        const t = R.topf(this.pool, this.ilvl, this.mins[x], this.themen), l = [];
        for (const q of [t.p, t.s]) q.i.forEach((i, y) => { const z = this.zuordnen(i); if (!z || !z[1]) l.push([c.mods[i][LVL], q.w[y]]); });
        return vert(l);
      });
      this.schnitz = new Map();
    }
    /** Wahrscheinlichkeit, dass der niedrigste Mod ein unerwünschter ist. maske = vorhandene, nicht brüchige Wunsch-Mods. */
    schnitzChance(maske, fremde, t) {
      const schl = maske * 64 + fremde * 4 + t;
      let q = this.schnitz.get(schl);
      if (q !== undefined) return q;
      if (!maske) q = 1;
      else {
        // P(kleinstes Fremd-Level < kleinstes Ziel-Level) – bei Gleichstand gilt es als nicht sicher
        const F = this.fremdLvl[t];
        q = 0;
        const ueber = (v, l) => { let s = 0; for (let x = l + 1; x < 102; x++) s += v[x]; return s; };
        for (let l = 0; l < 102; l++) {
          let zielUeber = 1;
          for (let z = 0; z < this.n; z++) if (maske >> z & 1) zielUeber *= ueber(this.zielLvl[z], l);
          const abL = ueber(F, l - 1), nachL = ueber(F, l);
          q += (abL ** fremde - nachL ** fremde) * zielUeber;
        }
      }
      this.schnitz.set(schl, q);
      return q;
    }

    /* ------------------------------------------------ Zustände als Zahl */
    baueIndex() {
      const n = this.n;
      this.pot3 = Array.from({ length: n + 1 }, (_, i) => 3 ** i);
      this.N3 = 3 ** n;
      this.PJ = this.max.p + 1; this.SJ = this.max.s + 1;
      // Welcher Wunsch-Mod brüchig ist, muss genau feststehen – sonst dreht sich der Plan mit Flussmitteln im Kreis.
      const selten = (z) => Math.max(...this.topf.filter(Boolean).map((t) => t.okW[z])) || 0;
      const reihe = this.ziele.map((_, z) => z).sort((a, b) => (this.istBlut(b) - this.istBlut(a)) || selten(a) - selten(b));
      this.bruchZiele = this.nurMagisch ? [] : this.a.bruch === false ? reihe.filter((z) => this.istBlut(z)) : reihe;
      // f = t + fFremd[Seite]. t: 0 kein Wunsch-Mod brüchig, sonst der Platz in bruchZiele + 1 (bei mehreren der seltenste).
      // fFremd: Dazu ist ein fremder Mod dieser Seite brüchig (Vielfaches von NT; 0 = dafür ist auf der Seite kein Platz übrig).
      const mitBruch = !this.nurMagisch && this.a.bruch !== false;
      this.NF = this.NT = this.bruchZiele.length + 1;
      this.fFremd = [this.max.p, this.max.s].map((m, a) => (mitBruch && this.ziele.filter((z) => z.a === a).length < m ? (this.NF += this.NT) - this.NT : 0));
      this.NR = this.resGut.size ? 2 : 1; // r: Ist ein brauchbarer fremder Widerstand unter den fremden Suffixen?
      this.sJP = this.N3; this.sJS = this.sJP * this.PJ; this.sR = this.sJS * this.SJ; this.sC = this.sR * this.NR; this.sD = this.sC * 5; this.sF = this.sD * 5;
      this.groesse = this.sF * this.NF;
      this.fertigSt = (this.N3 - 1) / 2; // alle Ziffern 1
    }
    istBlut(z) { return this.ziele[z].f.quelle === 'blut' ? 1 : 0; }
    idx(st, jp, js, c, d, f, r) { return st + this.sJP * jp + this.sJS * js + this.sR * (r || 0) + this.sC * c + this.sD * d + this.sF * f; }
    zerlege(s) {
      const st = s % this.N3, jp = Math.floor(s / this.sJP) % this.PJ, js = Math.floor(s / this.sJS) % this.SJ, r = Math.floor(s / this.sR) % this.NR, c = Math.floor(s / this.sC) % 5, d = Math.floor(s / this.sD) % 5, f = Math.floor(s / this.sF);
      const ziff = [];
      for (let z = 0, x = st; z < this.n; z++) { ziff.push(x % 3); x = Math.floor(x / 3); }
      const t = f % this.NT, l = f - t;
      return { st, jp, js, c, d, f, r, ziff, fz: t ? this.bruchZiele[t - 1] : -1, lp: l && l === this.fFremd[0] ? 1 : 0, ls: l && l === this.fFremd[1] ? 1 : 0 }; // fz: brüchiger Wunsch-Mod oder -1; lp, ls: brüchiger fremder Mod
    }

    /* ------------------------------------------------ Aktionen */
    baueAktionen() {
      const P = this.preis, A = this.akt = [], A1 = this.akt1 = [], A0 = this.akt0 = [];
      const da = (x) => x < UNMOEGLICH;
      const teuer = (namen) => namen.reduce((s, x) => s + P(x), 0);
      const klick = this.klick = this.a.klick || 0;
      this.basisKosten = (this.a.basisPreis || 0) + 2 * klick;
      const dazu = (liste, typ, w, o, extra) => { const preis = teuer([w].concat(o || [])); if (da(preis) && preis < UNMOEGLICH) liste.push(Object.assign({ typ, w, o: o || [], preis, k: preis + klick * (typ === 'KNOCHEN' ? 3 : 1) }, extra)); };
      const stufen = (namen, tops) => {
        // Teurere Orbs nur behalten, wenn sie für irgendein Ziel wirklich besser sind.
        const aus = [];
        namen.forEach((w, x) => {
          const t = tops[x];
          if (!this.topf[t] || !da(P(w))) return;
          const q = this.quoten(t);
          if (aus.every((v) => P(v.w) > P(w) || q.some((y, z) => y > v.q[z] * 1.01))) aus.push({ w, t, q });
        });
        return aus;
      };
      const zweiSeiten = [this.max.p, this.max.s].every((x) => x > 0) && !this.nurMagisch;

      // Weiß -> Magisch
      for (const { w, t } of stufen(['Orb of Transmutation', 'Greater Orb of Transmutation', 'Perfect Orb of Transmutation'], [0, 3, 4])) dazu(A0, 'TRANS', w, [], { t });
      for (const { w, t } of stufen(['Orb of Augmentation', 'Greater Orb of Augmentation', 'Perfect Orb of Augmentation'], [0, 3, 4])) dazu(A1, 'AUG', w, [], { t });
      dazu(A1, 'ANNUL', 'Orb of Annulment', []);
      if (!this.nurMagisch) {
        dazu(A0, 'ALCH', 'Orb of Alchemy', []);
        dazu(A1, 'ALCH', 'Orb of Alchemy', []);
        for (const { w, t } of stufen(['Regal Orb', 'Greater Regal Orb', 'Perfect Regal Orb'], [0, 1, 2])) dazu(A1, 'REGAL', w, [], { t });
        const ex = stufen(['Exalted Orb', 'Greater Exalted Orb', 'Perfect Exalted Orb'], [0, 1, 2]), ch = stufen(['Chaos Orb', 'Greater Chaos Orb', 'Perfect Chaos Orb'], [0, 1, 2]);
        const S = [[], ['Omen of Sinistral Exaltation'], ['Omen of Dextral Exaltation']];
        for (const { w, t } of ex) for (let seite = 0; seite < (zweiSeiten ? 3 : 1); seite++) {
          dazu(A, 'EXALT', w, S[seite], { t, seite, zwei: false });
          dazu(A, 'EXALT', w, S[seite].concat('Omen of Greater Exaltation'), { t, seite, zwei: true });
        }
        for (const { w, t } of ch) {
          dazu(A, 'CHAOS', w, [], { t, seite: 0, selbst: new Map() });
          if (zweiSeiten) { dazu(A, 'CHAOS', w, ['Omen of Sinistral Erasure'], { t, seite: 1, selbst: new Map() }); dazu(A, 'CHAOS', w, ['Omen of Dextral Erasure'], { t, seite: 2, selbst: new Map() }); }
          dazu(A, 'SCHNITZ', w, ['Omen of Whittling'], { t, seite: 0 });
        }
        dazu(A, 'ANNUL', 'Orb of Annulment', [], { seite: 0 });
        if (zweiSeiten) { dazu(A, 'ANNUL', 'Orb of Annulment', ['Omen of Sinistral Annulment'], { seite: 1 }); dazu(A, 'ANNUL', 'Orb of Annulment', ['Omen of Dextral Annulment'], { seite: 2 }); }
        dazu(A, 'LICHT', 'Orb of Annulment', ['Omen of Light']);
        if (this.a.bruch !== false) dazu(A, 'BRUCH', 'Fracturing Orb', []);
        this.baueGarantien(dazu);
        this.baueGebeine(dazu);
        this.baueViolen(dazu);
        this.baueSpuren(stufen);
        for (const f of this.fluss) dazu(A, 'FLUSS', f.w, [], { ziel: f.z, von: f.von });
        // Einen Wunsch-Mod gegen einen anderen zu tauschen lohnt nur, wenn danach der leichtere fehlt. Ohne feste Richtung drehte sich der Plan im Kreis.
        const muehe = this.ziele.map((z, x) => Math.min(...A.concat(A1).map((a) => (a.typ === 'EXALT' && !a.o.length ? a.k / (this.quoten(a.t)[x] || 1e-9) : a.wege && a.wege.some((w) => w.z === x) ? a.k * a.wege.length : Infinity))));
        for (const f of this.fluss) for (const v of f.von) v.leichter = muehe[v.z] < muehe[f.z];
        // Schnitzen gibt es dreimal: egal wo der niedrigste Mod sitzt, nur bei einem Präfix, nur bei einem Suffix (je[1], je[2]; je[3] = egal)
        if (zweiSeiten) A.forEach((a, x) => { if (a.typ === 'SCHNITZ' && !a.basis) { a.je = [0, A.length, A.length + 1, x]; for (const nur of [1, 2]) A.push(Object.assign({}, a, { nur, basis: a, je: null })); } });
      }
      this.alch = this.nurMagisch ? null : this.alchVerteilung();
    }
    /** Trefferquote je Ziel in einem leeren Topf (nur zum Vergleichen der Orb-Stufen). */
    quoten(t) {
      const T = this.topf[t], aus = [];
      for (let z = 0; z < this.n; z++) {
        const a = this.ziele[z].a;
        let s = T.fremd[a][0];
        for (let y = 0; y < this.n; y++) if (this.ziele[y].a === a) s += T.okW[y] + T.lowW[y];
        aus.push(s ? T.okW[z] / s : 0);
      }
      return aus;
    }
    baueGarantien(dazu) {
      const c = D(), namen = new Set(this.ziele.flatMap((z) => z.stufen.flatMap((s) => s.gar)));
      for (const w of namen) {
        const l = R.garantierte(this.pool, w), wege = l.map((i) => { const z = this.zuordnen(i); return { z: z && z[1] ? z[0] : -1, a: c.mods[i][ART] === 'p' ? 0 : 1, sperrt: z && !z[1] ? z[0] : -1 }; });
        const fest = w === 'Essence of the Breach' || /Potent Liquid Contempt$/.test(w);
        const hoch = Math.max(...l.map((i) => c.mods[i][LVL]));
        if (R.istAufwerter(w)) dazu(this.akt1, 'AUF', w, [], { wege, hoch });
        else for (let seite = 0; seite < 3; seite++) dazu(this.akt, 'GARANT', w, [[], ['Omen of Sinistral Crystallisation'], ['Omen of Dextral Crystallisation']][seite], { wege, seite, fest, hoch });
      }
    }
    baueGebeine(dazu) {
      const c = D(), art = R.gebeinArt(this.k), p = c.pools[this.pool], eigen = [[], []];
      if (this.a.entweihung === false) return;
      for (const i of p.d || []) { const m = c.mods[i]; if (m[LVL] <= this.ilvl) eigen[m[ART] === 'p' ? 0 : 1].push(i); }
      this.eigen = eigen.map((l) => ({ l, je: this.ziele.map((z) => l.filter((i) => z.ok.has(i)).length), sperrt: this.ziele.map((z) => l.filter((i) => !z.ok.has(i) && c.mods[i][GRP].some((g) => z.gruppen.has(g))).length) }));
      const lords = new Set(this.ziele.flatMap((z) => z.stufen.filter((s) => s.q === 'entweiht').map((s) => R.lordVon(s.i)).filter(Boolean)));
      const mitLord = art === 'Jawbone' || art === 'Collarbone';
      const knochen = [['Preserved ' + art, 0]];
      if (this.k !== 'Jewel') { if (this.ilvl <= 64) knochen.push(['Gnawed ' + art, 0]); if (this.topf[5]) knochen.push(['Ancient ' + art, 5]); }
      const riss = this.ziele.some((z) => z.f.quelle === 'riss');
      for (const [w, t] of knochen) for (let seite = 0; seite < 3; seite++) for (const lord of [null].concat(mitLord ? [...lords] : [])) for (const echo of [false, true]) {
        // Ein Knochen ohne Aussicht auf ein Ziel lohnt nie.
        const o = [].concat(seite ? [seite === 1 ? 'Omen of Sinistral Necromancy' : 'Omen of Dextral Necromancy'] : [], lord ? [LORD_OMEN[lord]] : [], echo ? ['Omen of Abyssal Echoes'] : []);
        const lordN = lord ? this.eigen.map((e) => e.l.filter((i) => R.lordVon(i) === lord).length) : null;
        const lordZ = lord ? this.eigen.map((e) => this.ziele.map((z) => e.l.filter((i) => z.ok.has(i) && R.lordVon(i) === lord).length)) : null;
        dazu(this.akt, 'KNOCHEN', w, o, { t, seite, echo, lord, lordN, lordZ });
      }
      if (riss && art === 'Collarbone') {
        const alle = [[], []];
        for (const i of (p.r || []).concat(p.d || [])) { const m = c.mods[i]; if (m[LVL] <= this.ilvl) alle[m[ART] === 'p' ? 0 : 1].push(i); }
        this.eigenRiss = alle.map((l) => ({ l, je: this.ziele.map((z) => l.filter((i) => z.ok.has(i)).length), sperrt: this.ziele.map(() => 0) }));
        for (let seite = 0; seite < 3; seite++) for (const echo of [false, true]) dazu(this.akt, 'KNOCHEN', 'Altered Collarbone', [].concat(seite ? [seite === 1 ? 'Omen of Sinistral Necromancy' : 'Omen of Dextral Necromancy'] : [], echo ? ['Omen of Abyssal Echoes'] : []), { t: 0, seite, echo, lord: null, riss: true });
      }
    }
    baueViolen(dazu) {
      this.ziele.forEach((z, nr) => {
        if (z.f.quelle !== 'blut') return;
        for (const w of ['Bloodvial of Komaki', 'Bloodvial of Eldra', 'Bloodvial of Rithva', 'Bloodvial of Sevira']) {
          if (!R.WIRKUNG[w].fuer(this.k)) continue;
          const l = R.blutmale(this.muster, w), treffer = l.filter((i) => z.ok.has(i)).length;
          if (treffer) dazu(this.akt, 'VIOLE', w, [], { ziel: nr, p: treffer / l.length });
        }
      });
    }
    /** Schmiedespuren: ein Gang zur Werkbank ersetzt mp Präfixe und ms Suffixe, die niemand will, durch neue brüchige. Je Mod wird eine Spur verbraucht. */
    baueSpuren(stufen) {
      this.spurMerk = new Map();
      if (this.a.bruch === false) return;
      const namen = [], tops = [], hat = [0, 1].map((a) => this.ziele.some((z) => z.a === a && z.stufen.some((s) => s.q === 'normal' || s.q === 'thema')));
      for (const w in R.WIRKUNG) { const x = R.WIRKUNG[w]; if (x.art === 'spur' && x.fuer(this.k) && !(x.max && this.ilvl > x.max)) { namen.push(w); tops.push(this.mins.indexOf(x.min)); } }
      for (const { w, t } of stufen(namen, tops)) for (let mp = 0; mp <= (hat[0] ? this.max.p : 0); mp++) for (let ms = 0; ms <= (hat[1] ? this.max.s : 0); ms++) if (mp + ms) {
        const preis = this.preis(w) * (mp + ms);
        this.akt.push({ typ: 'SPUR', w, o: [], preis, k: preis + this.klick * (1 + mp + ms), t, mp, ms, mal: mp + ms });
      }
    }
    /** Verteilung nach einer Sphäre der Alchemie: vier zufällige Mods. */
    alchVerteilung() {
      let v = new Map([[0, 1]]);
      const T = this.topf[0];
      for (let n = 0; n < 4; n++) {
        const neu = new Map();
        for (const [s, p] of v) {
          const x = this.addListe(s, T, 0);
          if (!x.length) neu.set(s, (neu.get(s) || 0) + p);
          for (const [q, z] of x) neu.set(z, (neu.get(z) || 0) + p * q);
        }
        v = neu;
      }
      return [...v].filter(([, p]) => p > 1e-7).sort((a, b) => b[1] - a[1]);
    }
    /** Mögliche Folgezustände, wenn ein Mod dazukommt: [[Chance, Zustand]] */
    addListe(s, T, seite, magisch) {
      const e = this.zerlege(s), m = magisch ? this.max1 : this.max, aus = [];
      let np = e.jp, ns = e.js, sum = 0;
      for (let z = 0; z < this.n; z++) if (e.ziff[z]) { if (this.ziele[z].a) ns++; else np++; }
      const offen = [seite !== 2 && np < m.p, seite !== 1 && ns < m.s];
      for (let z = 0; z < this.n; z++) if (!e.ziff[z] && offen[this.ziele[z].a]) {
        if (T.okW[z]) { aus.push([T.okW[z], s + this.pot3[z]]); sum += T.okW[z]; }
        if (T.lowW[z]) { aus.push([T.lowW[z], s + 2 * this.pot3[z]]); sum += T.lowW[z]; }
      }
      if (offen[0]) { const w = T.fremd[0][e.jp]; if (w) { aus.push([w, s + this.sJP]); sum += w; } }
      if (offen[1]) {
        const w = T.fremd[1][e.js], g = this.NR === 2 && !e.r ? Math.min(w, T.res) : 0;
        if (g) aus.push([g, s + this.sJS + this.sR]);
        if (w - g > 0) aus.push([w - g, s + this.sJS]);
        sum += w;
      }
      for (const x of aus) x[0] /= sum;
      return aus;
    }

    /* ------------------------------------------------ Lösen */
    /** Alle gültigen Zustände eines seltenen Gegenstands aufzählen. */
    zaehleZustaende() {
      const { n, max } = this, liste = [];
      const mitC = this.akt1.some((a) => a.typ === 'AUF') || this.akt.some((a) => a.typ === 'GARANT');
      const mehrC = this.akt1.concat(this.akt).some((a) => a.wege && a.wege.length > 1);
      const mitD = this.akt.some((a) => a.typ === 'KNOCHEN');
      const mitF = this.akt.some((a) => a.typ === 'BRUCH' || a.typ === 'VIOLE' || a.typ === 'SPUR' || a.fest);
      const mehrF = this.akt.some((a) => a.typ === 'SPUR' && a.mal > 1); // nur beim Umschmieden werden mehrere Mods auf einmal brüchig
      const machbar = this.machbar;
      for (let st = 0; st < this.N3; st++) {
        const ziff = [];
        for (let z = 0, x = st; z < n; z++) { ziff.push(x % 3); x = Math.floor(x / 3); }
        let p = 0, s = 0; const okA = [0, 0], cA = [0, 0];
        for (let z = 0; z < n; z++) if (ziff[z]) { if (this.ziele[z].a) s++; else p++; if (ziff[z] === DA) { okA[this.ziele[z].a]++; if (machbar[z]) cA[this.ziele[z].a]++; } }
        if (p > max.p || s > max.s || st === this.fertigSt) continue;
        for (let jp = 0; jp <= max.p - p; jp++) for (let js = 0; js <= max.s - s; js++) for (let r = 0; r < (js ? this.NR : 1); r++) for (let c = 0; c < 5; c++) {
          if (c && !mitC) continue;
          if ((c === FREMD_P && (!jp || !mehrC)) || (c === FREMD_S && (!js || !mehrC)) || (c === ZIEL_P && !cA[0]) || (c === ZIEL_S && !cA[1])) continue;
          for (let d = 0; d < 5; d++) {
            if (d && !mitD) continue;
            if ((d === FREMD_P && jp < (c === FREMD_P ? 2 : 1)) || (d === FREMD_S && js < (c === FREMD_S ? 2 : 1)) || (d === ZIEL_P && okA[0] < (c === ZIEL_P ? 2 : 1)) || (d === ZIEL_S && okA[1] < (c === ZIEL_S ? 2 : 1))) continue;
            for (let f = 0; f < this.NF; f++) {
              const t = f % this.NT, l = f - t;
              const fz = t ? this.bruchZiele[t - 1] : -1;
              if (f && (!mitF || (t && l && !mehrF) || (t && ziff[fz] !== DA))) continue;
              if ((l && l === this.fFremd[0] && jp < (d === FREMD_P ? 2 : 1)) || (l && l === this.fFremd[1] && js < (d === FREMD_S || r ? 2 : 1))) continue;
              const fa = fz < 0 ? -1 : this.ziele[fz].a;
              if ((d === ZIEL_P && fa === 0 && okA[0] < 2) || (d === ZIEL_S && fa === 1 && okA[1] < 2)) continue;
              liste.push(this.idx(st, jp, js, c, d, f, r));
            }
          }
        }
      }
      return liste;
    }

    /** Listet Entfernungen auf: schreibt nach this.wp (Chance), this.wz (Zustand), this.wa (Seite); gibt die Anzahl zurück. */
    weg(e, s, seite) {
      const { n, ziele, pot3, wp, wz } = this;
      let anz = 0, k = 0;
      const fz = e.fz;
      const okA0 = this._ok0, okA1 = this._ok1, cA0 = this._c0, cA1 = this._c1;
      for (let z = 0; z < n; z++) if (e.ziff[z] && z !== fz && (!seite || seite - 1 === ziele[z].a)) anz++;
      if (seite !== 2) anz += e.jp - e.lp;
      if (seite !== 1) anz += e.js - e.ls;
      if (!anz) return 0;
      const p = 1 / anz;
      for (let z = 0; z < n; z++) {
        const x = e.ziff[z];
        if (!x || z === fz || (seite && seite - 1 !== ziele[z].a)) continue;
        const zs = s - x * pot3[z];
        if (x === BLOCKIERT) { wp[k] = p; wz[k++] = zs; continue; }
        const a = ziele[z].a, nOk = (a ? okA1 : okA0) - (fz >= 0 && ziele[fz].a === a ? 1 : 0), nC = a ? cA1 : cA0;
        let rest = 1;
        if (e.d === ZIEL_P + a) { const q = 1 / nOk; wp[k] = p * q; wz[k++] = zs - this.sD * e.d; rest -= q; }
        if (e.c === ZIEL_P + a && this.machbar[z]) { const q = Math.min(rest, 1 / nC); if (q > 0) { wp[k] = p * q; wz[k++] = zs - this.sC * e.c; rest -= q; } }
        if (rest > 1e-9) { wp[k] = p * rest; wz[k++] = zs; }
      }
      for (let a = 0; a < 2; a++) {
        const j = a ? e.js - e.ls : e.jp - e.lp;
        if (!j || (seite && seite - 1 !== a)) continue;
        if (a && e.r) { k = this.wegMitRes(e, s, p, k); continue; }
        const zs = s - (a ? this.sJS : this.sJP), pj = p * j;
        let rest = 1;
        if (e.d === FREMD_P + a) { wp[k] = pj / j; wz[k++] = zs - this.sD * e.d; rest -= 1 / j; }
        if (e.c === FREMD_P + a && rest > 1e-9) { wp[k] = pj / j; wz[k++] = zs - this.sC * e.c; rest -= 1 / j; }
        if (rest > 1e-9) { wp[k] = pj * rest; wz[k++] = zs; }
      }
      return k;
    }

    /** Fremde Suffixe entfernen, wenn eines davon ein brauchbarer Widerstand ist (p = Chance je Mod). */
    wegMitRes(e, s, p, k) {
      const zs = s - this.sJS, j = e.js - e.ls, { wp, wz } = this;
      const m0 = e.d === FREMD_S ? this.sD * e.d : 0, m1 = e.c === FREMD_S ? this.sC * e.c : 0;
      // Kennzeichen auf die vorhandenen Mods verteilen; gibt es weniger Mods als Kennzeichen, fallen sie zusammen
      const teile = [];
      for (const m of [m0, m1, this.sR]) if (m) { if (teile.length < j) teile.push(m); else teile[0] += m; }
      for (const m of teile) { wp[k] = p; wz[k++] = zs - m; }
      if (j > teile.length) { wp[k] = p * (j - teile.length); wz[k++] = zs; }
      return k;
    }

    /** Erwarteter Restpreis, wenn auf Zustand s ein Mod dazukommt (aus Topf t, Seite 0=egal/1=Präfix/2=Suffix). */
    nachAdd(s, st, jp, js, np, ns, t, seite) {
      const T = this.topf[t], V = this.V, { n, pot3, ziele } = this;
      const op = seite !== 2 && np < this.max.p, os = seite !== 1 && ns < this.max.s;
      let sum = 0, acc = 0;
      for (let z = 0, x = st; z < n; z++) {
        const zi = x % 3; x = (x - zi) / 3;
        if (zi || !(ziele[z].a ? os : op)) continue;
        const w = T.okW[z], u = T.lowW[z];
        if (w) { acc += w * V[s + pot3[z]]; sum += w; }
        if (u) { acc += u * V[s + 2 * pot3[z]]; sum += u; }
      }
      if (op) { const w = T.fremd[0][jp]; acc += w * V[s + this.sJP]; sum += w; }
      if (os) {
        const w = T.fremd[1][js];
        if (this.NR === 2 && T.res && !(Math.floor(s / this.sR) % 2)) { const g = Math.min(w, T.res); acc += g * V[s + this.sJS + this.sR] + (w - g) * V[s + this.sJS]; } else acc += w * V[s + this.sJS];
        sum += w;
      }
      return sum ? acc / sum : UNMOEGLICH;
    }
    /** Dasselbe für einen beliebigen Zustand (zerlegt ihn erst). */
    addWert(s, t, seite) {
      const st = s % this.N3, jp = Math.floor(s / this.sJP) % this.PJ, js = Math.floor(s / this.sJS) % this.SJ, np = jp + this.belegtP[st], ns = js + this.belegtS[st];
      return this.nachAdd(s, st, jp, js, np, ns, t, seite);
    }
    /** Zwei Mods hintereinander (Omen der größeren Erhabenheit). */
    addZwei(s, e, t, seite) {
      const T = this.topf[t], { n, pot3, ziele } = this, np = e.np, ns = e.ns;
      const op = seite !== 2 && np < this.max.p, os = seite !== 1 && ns < this.max.s;
      let sum = 0, acc = 0;
      for (let z = 0; z < n; z++) {
        if (e.ziff[z] || !(ziele[z].a ? os : op)) continue;
        const w = T.okW[z], u = T.lowW[z];
        if (w) { acc += w * this.addOderFertig(s + pot3[z], t, seite); sum += w; }
        if (u) { acc += u * this.addWert(s + 2 * pot3[z], t, seite); sum += u; }
      }
      if (op) { const w = T.fremd[0][e.jp]; acc += w * this.addWert(s + this.sJP, t, seite); sum += w; }
      if (os) {
        const w = T.fremd[1][e.js], g = this.NR === 2 && !e.r ? Math.min(w, T.res) : 0;
        if (g) acc += g * this.addWert(s + this.sJS + this.sR, t, seite);
        if (w - g > 0) acc += (w - g) * this.addWert(s + this.sJS, t, seite);
        sum += w;
      }
      return sum ? acc / sum : UNMOEGLICH;
    }
    addOderFertig(s, t, seite) { return s % this.N3 === this.fertigSt ? 0 : this.addWert(s, t, seite); }

    /* Schnitzen und die Modlevel: Ob der niedrigste Mod ein unerwünschter ist, steht nicht im Zustand, dafür gibt es eine Wahrscheinlichkeit.
       Sie darf aber nur einmal gezogen werden. Ein Störenfried mit hohem Level bleibt einer, auch wenn man ringsum würfelt. Sonst glaubt der
       Plan, er müsse nur oft genug ein Suffix tauschen, bis das Omen das Präfix trifft, und dreht sich im Kreis.
       Deshalb zwei Werte je Zustand: V = gerade erst entstanden, F = Schnitzen geht hier erwiesenermaßen nicht („fest“). Fest bleibt es, solange
       auf einer Seite, auf der noch etwas fehlt, ein entfernbarer unerwünschter Mod sitzt (heikel). Überall sonst ist F = V. */
    istHeikel(e) {
      for (let sd = 0; sd < 2; sd++) {
        let stoert = sd ? e.js - e.ls : e.jp - e.lp, fehlt = false;
        for (let z = 0; z < this.n; z++) if (this.ziele[z].a === sd && e.ziff[z] !== DA) { fehlt = true; if (e.ziff[z] === BLOCKIERT) stoert++; }
        if (fehlt && stoert > 0) return true;
      }
      return false;
    }
    /** Bewertet alle Aktionen in einem seltenen Zustand. Liefert { wert, akt, schnitz } und nutzt this.V, this.F, this.G.
        alle: Array, das [Aktion, Wert] sammelt, oder ein Float64Array mit einem Platz je Aktion. kand: nur diese Aktionen prüfen. */
    bewerte(s, e, alle, kand) {
      const frisch = this.V, V = this.V = this.heikel[s] ? this.F : frisch, { wp, wz } = this;
      let best = this.G, akt = -1; // -1 = neu anfangen
      let okP = 0, okS = 0, cP = 0, cS = 0, np = e.jp, ns = e.js, maske = 0, blk = 0;
      const fz = e.fz;
      for (let z = 0; z < this.n; z++) {
        const x = e.ziff[z];
        if (!x) continue;
        const a = this.ziele[z].a;
        if (a) ns++; else np++;
        if (x === DA) { if (a) { okS++; if (this.machbar[z] && z !== fz) cS++; } else { okP++; if (this.machbar[z] && z !== fz) cP++; } if (z !== fz) maske |= 1 << z; } else blk++;
      }
      e.np = np; e.ns = ns; this._ok0 = okP; this._ok1 = okS; this._c0 = cP; this._c1 = cS;
      const fp = this.max.p - np, fs = this.max.s - ns, fremde = e.jp - e.lp + e.js - e.ls + blk;
      const feld = alle instanceof Float64Array ? alle : null, liste = feld ? null : alle || null, akte = this.akt;
      let sn = 0; // Schnitzen kommt erst zum Schluss dran, wenn feststeht, was die beste andere Aktion bringt
      const sk = this._sk, anzahl = kand ? kand.length : akte.length;
      for (let y0 = 0; y0 < anzahl; y0++) {
        const x = kand ? kand[y0] : y0, a = akte[x];
        if (a.basis) { if (feld) feld[x] = UNMOEGLICH; continue; }
        if (a.k >= best && a.typ !== 'SCHNITZ') { if (liste) liste.push([x, UNMOEGLICH]); else if (feld) feld[x] = UNMOEGLICH; continue; }
        let q = UNMOEGLICH;
        switch (a.typ) {
          case 'EXALT': {
            const platz = a.seite === 1 ? fp : a.seite === 2 ? fs : fp + fs;
            if (platz <= 0 || (a.seite && !(a.seite === 1 ? fs : fp))) break; // Seiten-Omen nur sinnvoll, wenn beide Seiten offen sind
            if (a.zwei) { if (platz < 2) break; q = a.k + this.addZwei(s, e, a.t, a.seite); } else q = a.k + this.nachAdd(s, e.st, e.jp, e.js, np, ns, a.t, a.seite);
            break;
          }
          case 'ANNUL': {
            if (!fremde) break;
            const k = this.weg(e, s, a.seite);
            if (!k) break;
            q = a.k;
            for (let y = 0; y < k; y++) q += wp[y] * V[wz[y]];
            break;
          }
          case 'LICHT': {
            if (e.d !== FREMD_P && e.d !== FREMD_S) break;
            q = a.k + V[this.ohneEntweihten(s, e)];
            break;
          }
          case 'CHAOS': {
            if (!fremde) break;
            const k = this.weg(e, s, a.seite);
            if (!k) break;
            q = a.k;
            for (let y = 0; y < k; y++) q += wp[y] * this.addWert(wz[y], a.t, 0);
            // Schleife auf sich selbst herausrechnen
            let al = a.selbst.get(s);
            if (al === undefined) { al = this.selbst(e, s, a, k); a.selbst.set(s, al); }
            if (al > 0 && al < 0.9999) q = (q - al * V[s]) / (1 - al);
            break;
          }
          case 'SCHNITZ': {
            if (!fremde) break;
            const p = this.schnitzChance(maske, fremde, a.t);
            if (p < 0.02) break;
            // Der niedrigste Mod ist einer der unerwünschten (gleichverteilt angenommen)
            const l = sk[sn] || (sk[sn] = { q: [0, 0], w: [0, 0] });
            l.x = x; l.p = p; l.q[0] = l.q[1] = l.w[0] = l.w[1] = 0;
            this.V = frisch;
            for (const [y, z, sd] of this.schnitzTeile(s, e, fremde)) { l.q[sd] += y; l.w[sd] += y * (a.k + this.addWert(z, a.t, 0)); }
            this.V = V;
            sn++;
            if (liste) liste.push([x, l.w[0] + l.w[1], p]); else if (feld) feld[x] = Math.min(l.q[0] ? l.w[0] / l.q[0] : UNMOEGLICH, l.q[1] ? l.w[1] / l.q[1] : UNMOEGLICH);
            continue;
          }
          case 'GARANT': {
            if (e.c) break;
            q = this.garantWert(s, e, a, fp, fs);
            break;
          }
          case 'KNOCHEN': {
            if (e.d) break;
            q = this.knochenWert(s, e, a, fp, fs);
            break;
          }
          case 'BRUCH': {
            if (e.f || !okP + !okS === 2) break;
            const nBr = np + ns - (e.d ? 1 : 0);
            if (nBr < 4) break;
            q = a.k;
            let gut = 0;
            for (let z = 0; z < this.n; z++) if (e.ziff[z] === DA) {
              const sd = this.ziele[z].a, nOk = sd ? okS : okP, w = (e.d === ZIEL_P + sd ? (nOk - 1) / nOk : 1) / nBr;
              if (!w) continue;
              q += w * V[s + this.sF * this.fVon(z)];
              gut += w;
            }
            for (const [w, z] of this.festFremd(s, e)) { q += w / nBr * V[z]; gut += w / nBr; }
            q += (1 - gut) * this.G;
            break;
          }
          case 'SPUR': {
            if (e.f || (a.mp && !blk && e.jp < a.mp) || (a.ms && !blk && e.js < a.ms)) break;
            const l = this.spurTeile(s, e, a, (best - a.k) / this.G);
            if (!l) break;
            q = a.k;
            for (const [p, z] of l) q += p * (z < 0 ? this.G : V[z]);
            break;
          }
          case 'FLUSS': {
            if (e.ziff[a.ziel]) break;
            const l = this.flussTeile(s, e, a);
            if (!l.length) break;
            q = a.k;
            for (const [p, z] of l) q += p * V[z];
            break;
          }
          case 'VIOLE': {
            if (e.f || e.ziff[a.ziel]) break;
            const l = this.violeTeile(s, e, a);
            if (!l) break;
            q = a.k;
            for (const [p, z] of l) q += p * (z < 0 ? this.G : V[z]);
            break;
          }
        }
        if (liste) liste.push([x, q]); else if (feld) feld[x] = q;
        if (q < best) { best = q; akt = x; }
      }
      this.V = frisch;
      /* Schnitzen lohnt nur auf den Seiten, auf denen es mehr bringt als alles andere: Sind die Präfixe voll und fehlt dort noch etwas,
         holt ein geschnitztes Suffix immer nur das nächste Suffix. */
      let wert = best, schnitz = -1, sQ = 0, sW = UNMOEGLICH;
      const da = [e.jp - e.lp, e.js - e.ls];
      if (sn && blk) for (let z = 0; z < this.n; z++) if (e.ziff[z] === BLOCKIERT) da[this.ziele[z].a]++;
      for (let y = 0; y < sn; y++) {
        const { x, p, q, w } = sk[y];
        let g = 0, su = 0, seiten = 0;
        for (let sd = 0; sd < 2; sd++) { if (q[sd] && w[sd] < q[sd] * best) { g += q[sd]; su += w[sd]; seiten |= 1 << sd; } else if (!da[sd]) seiten |= 1 << sd; }
        if (!g) continue;
        const gesamt = p * su + (1 - p * g) * best;
        if (gesamt < wert) { wert = gesamt; sQ = p * g; sW = su / g; schnitz = akte[x].je ? akte[x].je[seiten] : x; }
      }
      this._akt = akt; this._schnitz = schnitz; this._sQ = sQ; this._sW = sW; this._best = best;
      return wert;
    }

    /** Kennzahl f für einen brüchigen Wunsch-Mod z. */
    fVon(z) { return this.bruchZiele.indexOf(z) + 1; }
    /** Brüchige Sphäre trifft einen fremden Mod, mit dem man leben kann: [[Zahl der Mods, Zustand]] */
    festFremd(s, e) {
      const aus = [], [cp, cs] = this.fFremd;
      if (cp) { const j = e.jp - (e.d === FREMD_P ? 1 : 0); if (j > 0) aus.push([j, s + this.sF * cp]); }
      if (cs) {
        let j = e.js - (e.d === FREMD_S ? 1 : 0);
        if (e.r && j > 0) { aus.push([1, s - this.sR + this.sF * cs]); j--; } // der brauchbare Widerstand selbst: nicht mehr umwandelbar
        if (j > 0) aus.push([j, s + this.sF * cs]);
      }
      return aus;
    }
    /** Blutviole: ein fremdes Suffix (sonst ein Wunsch in zu niedriger Stufe) weicht einem Blutmal. [[Chance, Zustand oder -1]] */
    violeTeile(s, e, a) {
      let zs = -1;
      if (e.js) zs = s - this.sJS - (e.js === 1 ? (e.d === FREMD_S ? this.sD * e.d : 0) + (e.c === FREMD_S ? this.sC * e.c : 0) + (e.r ? this.sR : 0) : 0);
      else for (let z = 0; z < this.n; z++) if (this.ziele[z].a === 1 && e.ziff[z] === BLOCKIERT) { zs = s - 2 * this.pot3[z]; break; }
      if (zs < 0) return null;
      const l = [[a.p, zs + this.pot3[a.ziel] + this.sF * this.fVon(a.ziel)]];
      if (a.p < 1) l.push([1 - a.p, this.fFremd[1] ? zs + this.sJS + this.sF * this.fFremd[1] : -1]);
      return l;
    }

    /** Eine Seite umschmieden: m neue Mods nacheinander aus Topf t. fehlt = Maske der Wünsche, die kommen können, j = fremde Mods, die bleiben.
        [[Chance, Maske der Treffer, neue fremde Mods]]; der Rest auf 1 ist unbrauchbar (Wunsch-Mod in zu niedriger Stufe, für immer). */
    spurSeite(t, sd, fehlt, j, m) {
      const schl = (((t * 2 + sd) * 64 + fehlt) * 8 + j) * 4 + m;
      let l = this.spurMerk.get(schl);
      if (l) return l;
      const T = this.topf[t];
      let v = new Map([[0, 1]]); // Schlüssel: Treffer + 64 · fremde
      for (let x = 0; x < m; x++) {
        const neu = new Map(), leg = (k, p) => { if (p > 0) neu.set(k, (neu.get(k) || 0) + p); };
        for (const [k, p] of v) {
          const da = k % 64, nf = Math.floor(k / 64), offen = [];
          let sum = T.fremd[sd][j + nf];
          for (let z = 0; z < this.n; z++) if (this.ziele[z].a === sd && fehlt >> z & 1 && !(da >> z & 1)) { offen.push(z); sum += T.okW[z] + T.lowW[z]; }
          if (!sum) { leg(k, p); continue; } // nichts Passendes im Topf: der Platz bleibt leer
          for (const z of offen) leg(k + (1 << z), p * T.okW[z] / sum);
          leg(k + 64, p * T.fremd[sd][j + nf] / sum);
        }
        v = neu;
      }
      l = [...v].map(([k, p]) => [p, k % 64, Math.floor(k / 64)]);
      const summe = (f) => l.reduce((s, x) => s + (f(x) ? x[0] : 0), 0);
      l.rein = summe((x) => !x[2]); l.ein = summe((x) => x[2] === 1); l.alles = summe((x) => x[1] === fehlt); // ohne fremde, mit genau einem fremden, alle Wünsche getroffen
      this.spurMerk.set(schl, l);
      return l;
    }
    /** Fremde Mods einer Seite in der Reihenfolge, in der man sie zum Umschmieden markiert, als Abzug ihrer Kennzeichen vom Zustand:
        entweiht, hergestellt, gewöhnlich, brauchbarer Widerstand. Zu wenige Mods für alle Kennzeichen: sie fallen zusammen (wie in wegMitRes). */
    spurFolge(e, sd) {
      const j = sd ? e.js : e.jp, l = [];
      for (const x of [e.d === FREMD_P + sd ? this.sD * e.d : 0, e.c === FREMD_P + sd ? this.sC * e.c : 0]) if (x) { if (l.length < j) l.push(x); else l[0] += x; }
      const res = sd && e.r ? this.sR : 0;
      while (l.length < j - (res ? 1 : 0)) l.push(0);
      if (res) { if (l.length < j) l.push(res); else l[0] += res; }
      return l;
    }
    /** Schmiedespuren auf die störendsten Mods beider Seiten. [[Chance, Zustand oder -1 = unbrauchbar]]; null, wenn es nicht geht oder nichts bringen kann.
        zuOft: Geht mindestens dieser Anteil schief, lohnt es sich sicher nicht (dann ebenfalls null). */
    spurTeile(s, e, a, zuOft) {
      const T = this.topf[a.t], seiten = [];
      let z0 = s;
      for (let sd = 0; sd < 2; sd++) {
        const m = sd ? a.ms : a.mp;
        if (!m) { seiten.push(OHNE_SPUR); continue; }
        let rest = m, fehlt = 0, chance = 0;
        for (let z = 0; z < this.n; z++) if (this.ziele[z].a === sd) {
          if (e.ziff[z] === BLOCKIERT && rest) { z0 -= 2 * this.pot3[z]; rest--; } else if (e.ziff[z]) continue;
          fehlt |= 1 << z; chance += T.okW[z];
        }
        const j = sd ? e.js : e.jp;
        if (rest > j || !chance) return null;
        if (rest) { const l = this.spurFolge(e, sd); for (let x = 0; x < rest; x++) z0 -= l[x] + (sd ? this.sJS : this.sJP); }
        seiten.push(this.spurSeite(a.t, sd, fehlt, j - rest, m));
      }
      const [P, S] = seiten, aus = [];
      if (zuOft !== undefined && 1 - (P.rein * S.rein + (this.fFremd[0] ? P.ein * S.rein : 0) + (this.fFremd[1] ? P.rein * S.ein : 0) + P.alles * S.alles) >= zuOft) return null;
      let gut = 0;
      for (const [p, tp, np] of P) for (const [q, ts, ns] of S) {
        const treffer = tp | ts;
        let z = z0 + np * this.sJP + ns * this.sJS, f = 0;
        for (let x = 0; x < this.n; x++) if (treffer >> x & 1) z += this.pot3[x];
        if (z % this.N3 !== this.fertigSt) {
          if (np + ns > 1 || (np + ns && !this.fFremd[ns])) continue;
          for (let x = this.bruchZiele.length - 1; x >= 0; x--) if (treffer >> this.bruchZiele[x] & 1) f = x + 1;
          if (np + ns) f += this.fFremd[ns];
        }
        aus.push([p * q, z + this.sF * f]); gut += p * q;
      }
      if (gut < 1 - 1e-12) aus.push([1 - gut, -1]);
      return aus;
    }

    /** Zustand nach dem Entfernen des entweihten fremden Mods. */
    ohneEntweihten(s, e) { return s - this.sD * e.d - (e.d === FREMD_P ? this.sJP : this.sJS + (e.r && e.js - e.ls === 1 ? this.sR : 0)); }
    /** Omen des Schnitzens: welcher fremde Mod geht? [[Anteil, Zustand danach, Seite]] – ein brauchbarer Widerstand hat ein hohes Level und bleibt, solange
        anderes stört. nur: 1 = es ist ein Präfix, 2 = es ist ein Suffix. */
    schnitzTeile(s, e, fremde, nur) {
      const aus = [], schont = e.r && fremde > 1 ? 1 : 0, f = 1 / (fremde - schont);
      for (let z = 0; z < this.n; z++) if (e.ziff[z] === BLOCKIERT) aus.push([f, s - 2 * this.pot3[z], this.ziele[z].a]);
      for (let sd = 0; sd < 2; sd++) {
        const j = (sd ? e.js - e.ls : e.jp - e.lp) - (sd ? schont : 0), zs = s - (sd ? this.sJS + (e.r && !schont ? this.sR : 0) : this.sJP);
        if (j <= 0) continue;
        let rest = j;
        if (e.d === FREMD_P + sd) { aus.push([f, zs - this.sD * e.d - (e.r && !schont && e.c === FREMD_P + sd ? this.sC * e.c : 0), sd]); rest--; }
        if (e.c === FREMD_P + sd && rest > 0) { aus.push([f, zs - this.sC * e.c, sd]); rest--; }
        if (rest > 0) aus.push([f * rest, zs, sd]);
      }
      if (!nur) return aus;
      const l = aus.filter((x) => x[2] === nur - 1), g = l.reduce((y, x) => y + x[0], 0);
      return l.map((x) => [x[0] / g, x[1], x[2]]);
    }

    /** Wahrscheinlichkeit, dass eine Chaossphäre denselben Zustand ergibt. */
    selbst(e, s, a, k) {
      const T = this.topf[a.t];
      let al = 0;
      for (let y = 0; y < k; y++) {
        const zs = this.wz[y], diff = s - zs;
        if (diff <= 0) continue;
        // Nur Entfernungen, bei denen kein c/d verloren ging, können genau zurückkommen
        const st = zs % this.N3, jp = Math.floor(zs / this.sJP) % this.PJ, js = Math.floor(zs / this.sJS) % this.SJ;
        let w = 0;
        const g = this.NR === 2 && !(Math.floor(zs / this.sR) % 2) ? Math.min(T.fremd[1][js], T.res) : 0;
        if (diff === this.sJP) w = T.fremd[0][jp]; else if (diff === this.sJS) w = T.fremd[1][js] - g; else if (this.NR === 2 && diff === this.sJS + this.sR) w = g;
        else for (let z = 0; z < this.n; z++) { if (diff === this.pot3[z]) w = T.okW[z]; else if (diff === 2 * this.pot3[z]) w = T.lowW[z]; }
        if (!w) continue;
        const np = jp + this.belegtP[st], ns = js + this.belegtS[st];
        let sum = 0;
        for (let z = 0, x = st; z < this.n; z++) { const zi = x % 3; x = (x - zi) / 3; if (!zi && (this.ziele[z].a ? ns < this.max.s : np < this.max.p)) sum += T.okW[z] + T.lowW[z]; }
        if (np < this.max.p) sum += T.fremd[0][jp];
        if (ns < this.max.s) sum += T.fremd[1][js];
        al += this.wp[y] * w / sum;
      }
      return al;
    }

    /** Flussmittel: ein zufälliger passender Widerstand wird zum Wunsch-Mod a.ziel. [[Anteil, Zustand]]; leer, wenn es nichts bringt */
    flussTeile(s, e, a) {
      const l = [], { pot3 } = this, neu = pot3[a.ziel], fz = e.fz;
      let n = 0, sinn = e.r;
      for (const v of a.von) if (v.z !== fz && e.ziff[v.z]) {
        n++;
        if (e.ziff[v.z] !== DA || v.leichter) sinn = 1;
        const x = e.ziff[v.z], p = x === DA ? v.p : v.q, zs = s - x * pot3[v.z];
        if (p > 0) l.push([p, zs + neu]);
        if (p < 1) l.push([1 - p, zs + 2 * neu - (x === DA ? this.kennzeichenWeg(e, v.z, fz) : 0)]);
      }
      if (e.r) { n++; l.push([1, s - this.sJS - this.sR + neu + (e.js - e.ls === 1 ? (e.d === FREMD_S ? 2 * this.sD : 0) + (e.c === FREMD_S ? 2 * this.sC : 0) : 0)]); }
      if (!sinn) return [];
      for (const x of l) x[0] /= n;
      return l;
    }

    /** Wird ein Wunsch-Mod zu einer zu niedrigen Stufe, können „hergestellt“/„entweiht“ nicht mehr zu einem Wunsch-Mod gehören. */
    kennzeichenWeg(e, weg, fz) {
      let rest = 0, restC = 0, weniger = 0;
      for (let z = 0; z < this.n; z++) if (z !== weg && this.ziele[z].a === 1 && e.ziff[z] === DA) { if (z !== fz) rest++; if (this.machbar[z] && z !== fz) restC++; }
      if (e.d === ZIEL_S) { if (rest < 1) weniger += this.sD * ZIEL_S; else rest--; }
      if (e.c === ZIEL_S && (rest < 1 || restC < 1)) weniger += this.sC * ZIEL_S;
      return weniger;
    }

    /** Perfekte Essenz, Legierung oder Emotion: schreibt die möglichen Ergebnisse nach this.gp (Chance) und this.gz (Zustand).
        Gibt deren Zahl zurück; 0, wenn es nicht geht oder keinen Wunsch-Mod bringen kann. */
    garantTeile(s, e, a, fp, fs) {
      const { wp, wz, gp, gz, ziele } = this;
      let moegl = 0, gut = false, anz = 0;
      for (const w of a.wege) {
        const g = w.z >= 0 ? w.z : w.sperrt, voll = !(w.a ? fs : fp);
        if (g >= 0 && e.ziff[g]) continue; // Mod aus derselben Gruppe ist schon drauf
        if (voll && a.seite) { if (a.seite - 1 !== w.a) continue; if (a.wege.length === 1) return 0; } // Omen unmöglich oder überflüssig
        if (a.fest && e.f) continue;
        const k = this.weg(e, s, a.seite || (voll ? w.a + 1 : 0));
        if (!k) continue;
        moegl++;
        let plus;
        if (w.z >= 0) { plus = this.pot3[w.z] + this.sC * (ZIEL_P + w.a) + (a.fest ? this.sF * this.fVon(w.z) : 0); gut = true; } else if (g >= 0 && ziele[g].a === w.a) plus = 2 * this.pot3[g]; else plus = (w.a ? this.sJS : this.sJP) + this.sC * (FREMD_P + w.a);
        for (let y = 0; y < k; y++) { gp[anz] = wp[y]; gz[anz++] = wz[y] + plus; }
      }
      if (!gut) return 0;
      if (moegl > 1) for (let y = 0; y < anz; y++) gp[y] /= moegl;
      return anz;
    }
    garantWert(s, e, a, fp, fs) {
      const n = this.garantTeile(s, e, a, fp, fs), V = this.V;
      if (!n) return UNMOEGLICH;
      let q = a.k;
      for (let y = 0; y < n; y++) q += this.gp[y] * V[this.gz[y]];
      return q;
    }

    /** Entweihung: ein Vorschlag aus dreien am Seelenbrunnen. */
    knochenWert(s, e, a, fp, fs) {
      const { wp, wz } = this;
      let q = a.k;
      if (a.seite) {
        const sd = a.seite - 1;
        if (a.seite && (sd ? !fp : !fs) && (sd ? fs : fp)) return UNMOEGLICH; // Omen überflüssig: nur diese Seite ist offen
        if (sd ? fs : fp) return q + this.enthuellWert(s, sd, a);
        const k = this.weg(e, s, a.seite);
        if (!k) return UNMOEGLICH;
        const z0 = [], p0 = [];
        for (let y = 0; y < k; y++) { z0.push(wz[y]); p0.push(wp[y]); }
        for (let y = 0; y < k; y++) q += p0[y] * this.enthuellWert(z0[y], sd, a);
        return q;
      }
      if (a.lord) {
        // Das Lord-Omen wählt eine Seite, auf der es Mods dieses Lords gibt.
        const s0 = [0, 1].filter((x) => a.lordN[x] && (x ? fs : fp));
        if (!s0.length) return UNMOEGLICH;
        for (const sd of s0) q += this.enthuellWert(s, sd, a) / s0.length;
        return q;
      }
      if (fp && fs) return q + (this.enthuellWert(s, 0, a) + this.enthuellWert(s, 1, a)) / 2;
      if (fp || fs) return q + this.enthuellWert(s, fp ? 0 : 1, a);
      const k = this.weg(e, s, 0), z0 = [], p0 = [];
      if (!k) return UNMOEGLICH;
      for (let y = 0; y < k; y++) { z0.push(wz[y]); p0.push(wp[y]); }
      for (let y = 0; y < k; y++) {
        const st = z0[y] % this.N3, js = Math.floor(z0[y] / this.sJS) % this.SJ;
        q += p0[y] * this.enthuellWert(z0[y], js + this.belegtS[st] < this.max.s ? 1 : 0, a);
      }
      return q;
    }
    /** Chance je Ziel, dass mindestens einer von drei Vorschlägen passt – der beste wird genommen. */
    enthuellQuoten(s, sd, a) {
      // hängt nur von den Wunsch-Mods, der Zahl fremder Mods dieser Seite und dem Knochen ab
      if (!a.quoten) a.quoten = new Map();
      const schl = (s % this.N3 + this.N3 * (Math.floor(s / (sd ? this.sJS : this.sJP)) % (sd ? this.SJ : this.PJ))) * 2 + sd;
      let l = a.quoten.get(schl);
      if (!l) a.quoten.set(schl, l = this.rechneQuoten(s, sd, a));
      return l;
    }
    rechneQuoten(s, sd, a) {
      const T = this.topf[a.t], E = (a.riss ? this.eigenRiss : this.eigen)[sd], st = s % this.N3, j = Math.floor(s / (sd ? this.sJS : this.sJP)) % (sd ? this.SJ : this.PJ);
      let sum = T.fremd[sd][j], eN = E.l.length;
      const offen = [];
      for (let z = 0, x = st; z < this.n; z++) {
        const zi = x % 3; x = (x - zi) / 3;
        if (this.ziele[z].a !== sd) continue;
        if (zi) { eN -= E.je[z] + E.sperrt[z]; continue; }
        sum += T.okW[z] + T.lowW[z]; offen.push(z);
      }
      const A = eN > 0 ? R.ENTWEIHT_ANTEIL : 0;
      const l = offen.map((z) => ({ z, q: (sum ? (1 - A) * T.okW[z] / sum : 0) + (A ? A * E.je[z] / eN : 0), l: a.lord && a.lordN[sd] ? a.lordZ[sd][z] / a.lordN[sd] : -1 })).filter((x) => x.q > 0 || x.l > 0);
      if (sd && this.NR === 2 && !(Math.floor(s / this.sR) % 2) && T.res && sum) l.push({ z: -1, q: (1 - A) * Math.min(T.res, T.fremd[1][j]) / sum, l: -1 });
      return l;
    }
    /** Zustand, wenn am Seelenbrunnen der Vorschlag x genommen wird. */
    nachWahl(s, sd, x) { return x.z >= 0 ? s + this.pot3[x.z] + this.sD * (ZIEL_P + sd) : s + this.sJS + this.sR + this.sD * FREMD_S; }
    enthuellWert(s, sd, a) {
      const V = this.V, fremd = V[s + (sd ? this.sJS : this.sJP) + this.sD * (FREMD_P + sd)];
      const l = this.enthuellQuoten(s, sd, a);
      for (const x of l) x.v = V[this.nachWahl(s, sd, x)];
      l.sort((x, y) => x.v - y.v);
      let sq = 0, sl = 0, ohne = 1, wert = 0;
      for (const x of l) {
        if (x.v >= fremd) break;
        sq += x.q; if (x.l > 0) sl += x.l;
        let o = a.lord && a.lordN[sd] ? (1 - Math.min(1, sl)) * (1 - Math.min(1, sq)) ** 2 : (1 - Math.min(1, sq)) ** 3;
        if (a.echo) o *= o;
        wert += (ohne - o) * x.v;
        ohne = o;
      }
      return wert + ohne * fremd;
    }

    /* Magische Zustände: höchstens ein Mod je Seite, keine Sondermods */
    zaehleMagisch() {
      const l = [], { n, max1 } = this;
      for (let st = 0; st < this.N3; st++) for (let jp = 0; jp <= Math.min(max1.p, this.PJ - 1); jp++) for (let js = 0; js <= Math.min(max1.s, this.SJ - 1); js++) {
        if (jp + this.belegtP[st] > max1.p || js + this.belegtS[st] > max1.s) continue;
        if (jp + js + this.belegtP[st] + this.belegtS[st] === 0 && n) continue;
        for (let r = 0; r < (js ? this.NR : 1); r++) l.push(st + this.sJP * jp + this.sJS * js + this.sR * r);
      }
      return l;
    }
    fertigMagisch(st) { return this.nurMagisch && st === this.fertigSt; }
    addMagisch(s, t) {
      const T = this.topf[t], M = this.M, { n, pot3, ziele, max1 } = this, st = s % this.N3, jp = Math.floor(s / this.sJP) % this.PJ, js = Math.floor(s / this.sJS) % this.SJ;
      const op = jp + this.belegtP[st] < max1.p, os = js + this.belegtS[st] < max1.s;
      let sum = 0, acc = 0;
      for (let z = 0, x = st; z < n; z++) {
        const zi = x % 3; x = (x - zi) / 3;
        if (zi || !(ziele[z].a ? os : op)) continue;
        if (T.okW[z]) { acc += T.okW[z] * M[s + pot3[z]]; sum += T.okW[z]; }
        if (T.lowW[z]) { acc += T.lowW[z] * M[s + 2 * pot3[z]]; sum += T.lowW[z]; }
      }
      if (op) { const w = T.fremd[0][jp]; acc += w * M[s + this.sJP]; sum += w; }
      if (os) {
        const w = T.fremd[1][js], g = this.NR === 2 && !(Math.floor(s / this.sR) % 2) ? Math.min(w, T.res) : 0;
        acc += (w - g) * M[s + this.sJS] + (g ? g * M[s + this.sJS + this.sR] : 0); sum += w;
      }
      return sum ? acc / sum : UNMOEGLICH;
    }
    bewerteMagisch(s, alle) {
      const M = this.M, V = this.V, st = s % this.N3, jp = Math.floor(s / this.sJP) % this.PJ, js = Math.floor(s / this.sJS) % this.SJ;
      let best = this.G, akt = -1;
      const np = jp + this.belegtP[st], ns = js + this.belegtS[st], frei = this.max1.p - np + this.max1.s - ns;
      for (let x = 0; x < this.akt1.length; x++) {
        const a = this.akt1[x];
        let q = UNMOEGLICH;
        if (a.typ === 'AUG') { if (frei > 0) q = a.k + this.addMagisch(s, a.t); } else if (a.typ === 'REGAL') q = a.k + this.nachAdd(s, st, jp, js, np, ns, a.t, 0);
        else if (a.typ === 'ALCH') q = a.k + this.alchWert;
        else if (a.typ === 'AUF') {
          q = a.k;
          let gut = false, n = 0;
          for (const w of a.wege) if (!(w.z >= 0 ? this.ziffer(st, w.z) : w.sperrt >= 0 && this.ziffer(st, w.sperrt))) n++;
          if (n) for (const w of a.wege) {
            if (w.z >= 0 ? this.ziffer(st, w.z) : w.sperrt >= 0 && this.ziffer(st, w.sperrt)) continue;
            if (w.z >= 0) { q += V[s + this.pot3[w.z] + this.sC * (ZIEL_P + w.a)] / n; gut = true; } else if (w.sperrt >= 0 && this.ziele[w.sperrt].a === w.a) q += V[s + 2 * this.pot3[w.sperrt]] / n; else q += V[s + (w.a ? this.sJS : this.sJP) + this.sC * (FREMD_P + w.a)] / n;
          }
          if (!gut) q = UNMOEGLICH;
        } else if (a.typ === 'ANNUL') {
          const l = this.wegMagisch(s, st, jp, js);
          if (l.length && jp + js + this.nBlock(st) > 0) { q = a.k; for (const z of l) q += (z === 0 ? this.G0 : M[z]) / l.length; }
        }
        if (alle) alle.push([x, q]);
        if (q < best) { best = q; akt = x; }
      }
      this._akt = akt;
      return best;
    }
    wegMagisch(s, st, jp, js) {
      const l = [];
      for (let z = 0, x = st; z < this.n; z++) { const zi = x % 3; x = (x - zi) / 3; if (zi) l.push(s - zi * this.pot3[z]); }
      if (jp) l.push(s - this.sJP);
      if (js) l.push(s - this.sJS - (js === 1 ? this.sR * (Math.floor(s / this.sR) % this.NR) : 0));
      return l;
    }
    ziffer(st, z) { return Math.floor(st / this.pot3[z]) % 3; }
    nBlock(st) { let n = 0; for (let z = 0; z < this.n; z++) if (this.ziffer(st, z) === BLOCKIERT) n++; return n; }

    bewerteStart(alle) {
      let best = UNMOEGLICH, akt = -1;
      this.akt0.forEach((a, x) => {
        let q = a.k;
        if (a.typ === 'TRANS') q += this.addMagisch(0, a.t); else q += this.alchWert;
        if (alle) alle.push([x, q]);
        if (q < best) { best = q; akt = x; }
      });
      this._akt = akt;
      return best;
    }

    /* ------------------------------------------------ Übergänge einer Aktion (für die genaue Rechnung und die Anzeige) */
    /** Alle möglichen Ergebnisse von Aktion a im Zustand s als [[Chance, Zustand]]; Zustand -1 = neu anfangen. art: 'S' selten, 'M' magisch, 'N' Start. */
    uebergaenge(art, s, a) {
      if (art !== 'S' || !a || a.typ !== 'KNOCHEN' || !this.heikel[s]) return this.folgen(art, s, a);
      const V = this.V;
      this.V = this.F;
      const l = this.folgen(art, s, a);
      this.V = V;
      return l;
    }
    folgen(art, s, a) {
      const aus = [];
      if (art === 'N') return a.typ === 'TRANS' ? this.addListe(0, this.topf[a.t], 0, true).map(([p, z]) => [p, z, 'M']) : this.alch.map(([z, p]) => [p, z, 'S']);
      if (!a) return [[1, -1, 'N']];
      if (art === 'M') {
        const st = s % this.N3, jp = Math.floor(s / this.sJP) % this.PJ, js = Math.floor(s / this.sJS) % this.SJ;
        if (a.typ === 'AUG') return this.addListe(s, this.topf[a.t], 0, true).map(([p, z]) => [p, z, 'M']);
        if (a.typ === 'REGAL') return this.addListe(s, this.topf[a.t], 0).map(([p, z]) => [p, z, 'S']);
        if (a.typ === 'ALCH') return this.alch.map(([z, p]) => [p, z, 'S']);
        if (a.typ === 'ANNUL') { const l = this.wegMagisch(s, st, jp, js); return l.map((z) => [1 / l.length, z, z === 0 ? 'N0' : 'M']); }
        if (a.typ === 'AUF') {
          const l = a.wege.filter((w) => !(w.z >= 0 ? this.ziffer(st, w.z) : w.sperrt >= 0 && this.ziffer(st, w.sperrt)));
          return l.map((w) => [1 / l.length, w.z >= 0 ? s + this.pot3[w.z] + this.sC * (ZIEL_P + w.a) : w.sperrt >= 0 && this.ziele[w.sperrt].a === w.a ? s + 2 * this.pot3[w.sperrt] : s + (w.a ? this.sJS : this.sJP) + this.sC * (FREMD_P + w.a), 'S']);
        }
        return aus;
      }
      const e = this.zerlege(s), { wp, wz } = this;
      this.zaehle(e);
      const fp = this.max.p - e.np, fs = this.max.s - e.ns, blk = e.ziff.filter((x) => x === BLOCKIERT).length, fremde = e.jp - e.lp + e.js - e.ls + blk;
      const S = (p, z) => { if (p > 0) aus.push([p, z, 'S']); };
      const wegListe = (seite) => { const k = this.weg(e, s, seite), l = []; for (let y = 0; y < k; y++) l.push([wp[y], wz[y]]); return l; };
      const dazu = (z, t, seite, f) => { if (z % this.N3 === this.fertigSt) S(f, z); else for (const [p, y] of this.addListe(z, this.topf[t], seite)) S(f * p, y); };
      const reveal = (z, sd, f) => {
        const l = this.enthuellQuoten(z, sd, a), V = this.V, fr = z + (sd ? this.sJS : this.sJP) + this.sD * (FREMD_P + sd);
        for (const x of l) { x.s = this.nachWahl(z, sd, x); x.v = V[x.s]; }
        l.sort((x, y) => x.v - y.v);
        let sq = 0, sl = 0, ohne = 1;
        for (const x of l) {
          if (x.v >= V[fr]) break;
          sq += x.q; if (x.l > 0) sl += x.l;
          let o = a.lord && a.lordN[sd] ? (1 - Math.min(1, sl)) * (1 - Math.min(1, sq)) ** 2 : (1 - Math.min(1, sq)) ** 3;
          if (a.echo) o *= o;
          S(f * (ohne - o), x.s); ohne = o;
        }
        S(f * ohne, fr);
      };
      switch (a.typ) {
        case 'EXALT':
          if (!a.zwei) dazu(s, a.t, a.seite, 1); else for (const [p, y] of this.addListe(s, this.topf[a.t], a.seite)) dazu(y, a.t, a.seite, p);
          break;
        case 'ANNUL': for (const [p, z] of wegListe(a.seite)) S(p, z); break;
        case 'LICHT': S(1, this.ohneEntweihten(s, e)); break;
        case 'CHAOS': for (const [p, z] of wegListe(a.seite)) dazu(z, a.t, 0, p); break;
        case 'SCHNITZ': for (const [p, z] of this.schnitzTeile(s, e, fremde, a.nur)) dazu(z, a.t, 0, p); break;
        case 'GARANT': { const n = this.garantTeile(s, e, a, fp, fs); for (let y = 0; y < n; y++) S(this.gp[y], this.gz[y]); break; }
        case 'KNOCHEN':
          if (a.seite) { const sd = a.seite - 1; if (sd ? fs : fp) reveal(s, sd, 1); else for (const [p, z] of wegListe(a.seite)) reveal(z, sd, p); } else if (a.lord) { const s0 = [0, 1].filter((x) => a.lordN[x] && (x ? fs : fp)); for (const sd of s0) reveal(s, sd, 1 / s0.length); } else if (fp && fs) { reveal(s, 0, 0.5); reveal(s, 1, 0.5); } else if (fp || fs) reveal(s, fp ? 0 : 1, 1);
          else for (const [p, z] of wegListe(0)) reveal(z, Math.floor(z / this.sJS) % this.SJ + this.belegtS[z % this.N3] < this.max.s ? 1 : 0, p);
          break;
        case 'BRUCH': {
          const nBr = e.np + e.ns - (e.d ? 1 : 0);
          let gut = 0;
          for (let z = 0; z < this.n; z++) if (e.ziff[z] === DA) {
            const sd = this.ziele[z].a, nOk = sd ? this._ok1 : this._ok0, w = (e.d === ZIEL_P + sd ? (nOk - 1) / nOk : 1) / nBr;
            S(w, s + this.sF * this.fVon(z)); gut += w;
          }
          for (const [w, z] of this.festFremd(s, e)) { S(w / nBr, z); gut += w / nBr; }
          if (gut < 1 - 1e-12) aus.push([1 - gut, -1, 'N']);
          break;
        }
        case 'SPUR': case 'VIOLE':
          for (const [p, z] of (a.typ === 'SPUR' ? this.spurTeile(s, e, a) : this.violeTeile(s, e, a)) || []) if (z < 0) aus.push([p, -1, 'N']); else S(p, z);
          break;
        case 'FLUSS': for (const [p, z] of this.flussTeile(s, e, a)) S(p, z); break;
      }
      return aus;
    }
    /** Zählt belegte Plätze und Wunsch-Mods eines zerlegten Zustands (für weg()). */
    zaehle(e) {
      const fz = e.fz;
      let okP = 0, okS = 0, cP = 0, cS = 0, np = e.jp, ns = e.js;
      for (let z = 0; z < this.n; z++) {
        const x = e.ziff[z];
        if (!x) continue;
        const a = this.ziele[z].a;
        if (a) ns++; else np++;
        if (x === DA) { if (a) { okS++; if (this.machbar[z] && z !== fz) cS++; } else { okP++; if (this.machbar[z] && z !== fz) cP++; } }
      }
      e.np = np; e.ns = ns; this._ok0 = okP; this._ok1 = okS; this._c0 = cP; this._c1 = cS;
    }

    /** Löst die Aufgabe mit Politik-Iteration. fortschritt(0..1) optional. */
    loese(fortschritt, zeit) {
      const t0 = Date.now(), frist = zeit || 25000;
      this.belegtP = new Uint8Array(this.N3); this.belegtS = new Uint8Array(this.N3);
      for (let st = 0; st < this.N3; st++) for (let z = 0, x = st; z < this.n; z++) { if (x % 3) (this.ziele[z].a ? this.belegtS : this.belegtP)[st]++; x = Math.floor(x / 3); }
      this.machbar = this.ziele.map((z) => z.stufen.some((s) => s.gar.length));
      if (this.fluss.length && this.ziele.some((z, i) => z.res && this.machbar[i])) this.ziele.forEach((z, i) => { if (z.res) this.machbar[i] = true; }); // umgewandelte Essenz-Mods bleiben hergestellt
      this._sk = []; this.wp = new Float64Array(64); this.wz = new Int32Array(64); this.gp = new Float64Array(256); this.gz = new Int32Array(256);
      const liste = this.nurMagisch ? [] : this.zaehleZustaende(), magisch = this.zaehleMagisch().filter((s) => !this.fertigMagisch(s % this.N3));
      const G0 = 1e9, basis = this.basisKosten;
      this.V = new Float64Array(this.nurMagisch ? 1 : this.groesse + 1).fill(G0); this.F = this.V.slice();
      this.M = new Float64Array(this.sC + 1).fill(G0);
      if (this.nurMagisch) this.M[this.fertigSt] = 0; else for (let x = this.fertigSt; x < this.groesse; x += this.N3) this.V[x] = this.F[x] = 0;
      // Reihenfolge: fast fertige Zustände zuerst
      const e0 = liste.map((s) => this.zerlege(s)), rang = e0.map((x) => x.ziff.reduce((n, y) => n + (y === DA ? 100 : y ? 1 : 0), 0) + x.jp + x.js);
      const ordnung = liste.map((_, i) => i).sort((a, b) => rang[b] - rang[a]);
      const S = Int32Array.from(ordnung, (i) => liste[i]), E = ordnung.map((i) => e0[i]), N = S.length, NM = magisch.length;
      this.heikel = new Uint8Array(this.V.length);
      if (this.akt.some((a) => a.typ === 'SCHNITZ')) for (let x = 0; x < N; x++) this.heikel[S[x]] = this.istHeikel(E[x]) ? 1 : 0;
      const H = Array.from({ length: N }, (_, x) => x).filter((x) => this.heikel[S[x]]), NH = H.length; // die heiklen haben in der Auswertung eine zweite Zeile
      this.G = G0; this.G0 = G0; this.alchWert = G0;

      const kand = new Array(N).fill(null), wert = new Float64Array(this.akt.length), beste = new Int32Array(10);
      /* Bewertet einen Zustand; voll: alle Aktionen prüfen und die aussichtsreichen für die nächsten Runden merken.
         Die meisten Zustände sind hoffnungslos (neue Basis deutlich billiger): Sie werden erst in der nächsten vollen Runde wieder geprüft. */
      const pruefe = (x, voll) => {
        if (!voll) {
          if (kand[x].length) return this.bewerte(S[x], E[x], null, kand[x]);
          this._akt = this._schnitz = -1; this._sQ = 0; this._best = this.G;
          return this.G;
        }
        const w = this.bewerte(S[x], E[x], wert), G = this.G, akt = this.akt, lohnt = w < G, grenze = 1.6 * w + 5 * this.klick + 1, max = lohnt ? 9 : 4;
        // Lohnt sich gerade nichts, bleiben nur Aktionen im Rennen, die wenigstens manchmal in einen guten Zustand führen
        let anz = 0;
        for (let a = 0; a < wert.length; a++) {
          const q = wert[a];
          if (lohnt ? q > grenze : q >= G + 0.95 * akt[a].k) continue;
          let y = anz < max ? anz++ : max;
          for (; y > 0 && wert[beste[y - 1]] > q; y--) beste[y] = beste[y - 1];
          beste[y] = a;
        }
        kand[x] = Uint8Array.from(beste.subarray(0, anz));
        return w;
      };
      const gierig = (vor, voll) => { // eine Verbesserungsrunde über alle Zustände
        const V = this.V, F = this.F;
        for (let y = 0; y < N; y++) { const x = vor ? y : N - 1 - y, s = S[x], w = pruefe(x, voll), f = this.heikel[s] ? this._best : w; if (w < V[s]) V[s] = w; if (f < F[s]) F[s] = f; }
        if (this.alch) { let q = 0; for (const [s, p] of this.alch) q += p * V[s]; this.alchWert = q; }
        for (let w = 0; w < 3; w++) for (const s of magisch) { const q = this.bewerteMagisch(s); if (q < this.M[s]) this.M[s] = q; }
        this.G0 = this.bewerteStart();
        this.G = Math.min(this.G, basis + this.G0);
      };
      /* Politik auswerten: V = A + B·G mit G = Kosten eines Neuanfangs. Lineares System in dünn besetzter Form. */
      const nrS = new Int32Array(this.nurMagisch ? 1 : this.groesse).fill(-1), nrM = new Int32Array(this.sC + 1).fill(-1);
      for (let x = 0; x < N; x++) nrS[S[x]] = x;
      magisch.forEach((s, x) => { nrM[s] = N + x; });
      const START = N + NM, ALLE = START + 1 + NH, nrF = nrS.slice();
      H.forEach((x, y) => { nrF[S[x]] = START + 1 + y; });
      const kosten = new Float64Array(ALLE), geld = new Float64Array(ALLE), A = new Float64Array(ALLE), Bn = new Float64Array(ALLE), anf = new Int32Array(ALLE + 1), neust = new Float64Array(ALLE);
      const merk = new Int32Array(ALLE).fill(-2), merk2 = new Int32Array(ALLE).fill(-2);
      let zi = new Int32Array(ALLE * 24), pr = new Float64Array(ALLE * 24);
      const wo = new Int32Array(ALLE); // Platz eines Folgezustands in der laufenden Zeile
      let pos = 0, selbst = 0;
      const trage = (x, l, f, nrV) => {
        if (pos + l.length > zi.length) { const z2 = new Int32Array(zi.length * 2), p2 = new Float64Array(zi.length * 2); z2.set(zi); p2.set(pr); zi = z2; pr = p2; }
        for (const [p, z, art] of l) {
          if (art === 'S' ? z % this.N3 === this.fertigSt : art === 'M' && this.fertigMagisch(z)) continue;
          const y = z < 0 ? -1 : art === 'S' ? (nrV || nrS)[z] : art === 'M' ? nrM[z] : art === 'N0' ? START : -1;
          if (y < 0) neust[x] += f * p; else if (y === x) selbst += f * p; else if (wo[y] >= anf[x]) pr[wo[y]] += f * p; else { wo[y] = pos; zi[pos] = y; pr[pos++] = f * p; }
        }
      };
      const NEU = [[1, -1, 'N']], cache = new Map();
      const holt = (art, s, x, liste1, zeile) => {
        const a = x >= 0 ? liste1[x] : null;
        if (!a) return NEU;
        // Entweihungen hängen von V ab (welcher Vorschlag der beste ist) – nicht zwischenspeichern
        if (a.typ === 'KNOCHEN') return this.uebergaenge(art, s, a);
        const schl = zeile * 256 + x;
        let l = cache.get(schl);
        if (!l) { l = this.uebergaenge(art, s, a); if (cache.size < 60000) cache.set(schl, l); }
        return l;
      };
      /* Kreise im Plan: Zustände, die sich gegenseitig erreichen, bilden eine Gruppe (Tarjan). Die Gruppen kommen so heraus, dass
         alles, wohin eine Gruppe führen kann, vor ihr steht – so lässt sich eine nach der anderen ausrechnen. */
      const reihe = new Int32Array(ALLE), nummer = new Int32Array(ALLE), tief = new Int32Array(ALLE), stapel = new Int32Array(ALLE), weg = new Int32Array(ALLE), kante = new Int32Array(ALLE), gruppe = new Int32Array(ALLE);
      let grenzen = [0];
      const gruppiere = () => {
        let zahl = 0, oben = 0, fertig = 0;
        nummer.fill(0); gruppe.fill(-1); grenzen = [0];
        for (let w = 0; w < ALLE; w++) {
          if (nummer[w]) continue;
          let t = 0;
          weg[0] = w; kante[w] = anf[w]; nummer[w] = tief[w] = ++zahl; stapel[oben++] = w;
          while (t >= 0) {
            const x = weg[t];
            if (kante[x] < anf[x + 1]) {
              const y = zi[kante[x]++];
              if (!nummer[y]) { nummer[y] = tief[y] = ++zahl; stapel[oben++] = y; kante[y] = anf[y]; weg[++t] = y; } else if (gruppe[y] < 0 && nummer[y] < tief[x]) tief[x] = nummer[y];
              continue;
            }
            if (tief[x] === nummer[x]) { let y; const g = grenzen.length - 1; do { y = stapel[--oben]; gruppe[y] = g; reihe[fertig++] = y; } while (y !== x); grenzen.push(fertig); }
            if (--t >= 0 && tief[x] < tief[weg[t]]) tief[weg[t]] = tief[x];
          }
        }
      };
      /* Löst X = vek + P·X für mehrere Paare [vek, X]. Kleine Gruppen exakt (Gauß), große mit Gauß-Seidel bis zur Ruhe. */
      const platz = new Int32Array(ALLE);
      const gleichungen = (paare) => {
        for (let g = 0; g + 1 < grenzen.length; g++) {
          const von = grenzen[g], m = grenzen[g + 1] - von;
          if (m === 1) {
            const x = reihe[von];
            for (const [vek, X] of paare) { let a = vek[x]; for (let k = anf[x], bis = anf[x + 1]; k < bis; k++) a += pr[k] * X[zi[k]]; X[x] = a; }
            continue;
          }
          let raus = 0; // Kommt man aus der Gruppe überhaupt wieder heraus?
          for (let i = 0; i < m; i++) { const x = reihe[von + i]; platz[x] = i; let s = 0; for (let k = anf[x], bis = anf[x + 1]; k < bis; k++) if (gruppe[zi[k]] === g) s += pr[k]; raus += Math.max(0, 1 - s); }
          if (raus < 1e-9) { for (const [vek, X] of paare) for (let i = 0; i < m; i++) X[reihe[von + i]] = vek === neust ? 0 : G0; continue; }
          if (m <= 48) {
            const b = m + paare.length, M = new Float64Array(m * b);
            for (let i = 0; i < m; i++) {
              const x = reihe[von + i], z = i * b;
              M[z + i] = 1;
              for (let y = 0; y < paare.length; y++) M[z + m + y] = paare[y][0][x];
              for (let k = anf[x], bis = anf[x + 1]; k < bis; k++) { const j = zi[k]; if (gruppe[j] === g) M[z + platz[j]] -= pr[k]; else for (let y = 0; y < paare.length; y++) M[z + m + y] += pr[k] * paare[y][1][j]; }
            }
            // Diagonaldominant: ohne Zeilentausch stabil
            for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) { const f = M[j * b + i] / M[i * b + i]; if (f) for (let y = i; y < b; y++) M[j * b + y] -= f * M[i * b + y]; }
            for (let y = 0; y < paare.length; y++) for (let i = m - 1; i >= 0; i--) { let a = M[i * b + m + y]; for (let j = i + 1; j < m; j++) a -= M[i * b + j] * M[j * b + m + y]; M[i * b + m + y] = a / M[i * b + i]; paare[y][1][reihe[von + i]] = M[i * b + m + y]; }
            continue;
          }
          for (const [vek, X] of paare) for (let durch = 0; durch < 4000; durch++) {
            let diff = 0, max = 0;
            for (let i = 0; i < m; i++) {
              const x = reihe[von + (durch % 2 ? m - 1 - i : i)];
              let a = vek[x];
              for (let k = anf[x], bis = anf[x + 1]; k < bis; k++) a += pr[k] * X[zi[k]];
              const d = Math.abs(a - X[x]); if (d > diff) diff = d; if (a > max) max = a;
              X[x] = a;
            }
            this.durchgaenge = (this.durchgaenge || 0) + 1;
            if (diff <= 1e-8 * max) break;
          }
        }
      };
      const auswerten = (voll) => {
        let geaendert = 0;
        neust.fill(0); wo.fill(-1); pos = 0;
        for (let x = 0; x < ALLE; x++) {
          anf[x] = pos; selbst = 0;
          if (x < N) {
            pruefe(x, voll);
            const a = this._akt, b = this._schnitz, q = b >= 0 ? this._sQ : 0;
            if (a !== merk[x] || b !== merk2[x]) geaendert++;
            merk[x] = a; merk2[x] = b;
            const f = nrF[S[x]] !== x; // heikel: Ohne Schnitzen geht es in der zweiten Zeile weiter
            kosten[x] = (a >= 0 && !f ? this.akt[a].k : 0) * (1 - q) + (q ? this.akt[b].k * q : 0);
            geld[x] = (a >= 0 && !f ? this.akt[a].preis : 0) * (1 - q) + (q ? this.akt[b].preis * q : 0);
            if (f) trage(x, [[1, S[x], 'S']], 1 - q, nrF); else trage(x, holt('S', S[x], a, this.akt, x), 1 - q);
            if (q) trage(x, holt('S', S[x], b, this.akt, x), q);
          } else if (x > START) {
            const y = H[x - START - 1], a = merk[y];
            kosten[x] = a >= 0 ? this.akt[a].k : 0;
            geld[x] = a >= 0 ? this.akt[a].preis : 0;
            trage(x, holt('S', S[y], a, this.akt, y), 1, nrF);
          } else if (x < START) {
            const s = magisch[x - N];
            this.bewerteMagisch(s);
            const a = this._akt;
            if (a !== merk[x]) geaendert++;
            merk[x] = a;
            kosten[x] = a >= 0 ? this.akt1[a].k : 0;
            geld[x] = a >= 0 ? this.akt1[a].preis : 0;
            trage(x, holt('M', s, a, this.akt1, x), 1);
          } else {
            this.bewerteStart();
            const a = this._akt;
            if (a !== merk[x]) geaendert++;
            merk[x] = a;
            kosten[x] = this.akt0[a].k;
            geld[x] = this.akt0[a].preis;
            trage(x, holt('N', 0, a, this.akt0, x), 1);
          }
          if (selbst > 0) { const f = 1 / Math.max(1e-9, 1 - selbst); kosten[x] *= f; geld[x] *= f; neust[x] *= f; for (let y = anf[x]; y < pos; y++) pr[y] *= f; }
        }
        anf[ALLE] = pos;
        gruppiere(); gleichungen([[kosten, A], [neust, Bn]]);
        return [Bn[START] < 1 - 1e-12 ? Math.min(G0, (basis + A[START]) / (1 - Bn[START])) : G0, geaendert];
      };
      /* Übernimmt das Ergebnis einer Auswertung. neu: auch höhere Werte, sonst nur Verbesserungen. */
      const setze = (g, neu) => {
        this.G = g; this.G0 = g - basis;
        for (let x = 0; x < N; x++) { const w = Math.min(g, A[x] + Bn[x] * g); if (neu || w < this.V[S[x]]) this.V[S[x]] = w; const y = nrF[S[x]], f = y === x ? w : Math.min(g, A[y] + Bn[y] * g); if (neu || f < this.F[S[x]]) this.F[S[x]] = f; }
        magisch.forEach((s, x) => { const w = Math.min(g, A[N + x] + Bn[N + x] * g); if (neu || w < this.M[s]) this.M[s] = w; });
      };
      /* Startwert: so tun, als koste ein Neuanfang „anfang“, dafür den besten Plan suchen und dessen wahre Kosten ausrechnen.
         Liegt die Schätzung viel zu niedrig, lohnt sich nichts – dann mit der zehnfachen noch einmal. */
      for (let anfang = (this.n > 4 ? 5000 : 300) + basis; anfang < G0; anfang *= 10) {
        this.G = this.G0 = this.alchWert = anfang;
        for (const s of S) this.V[s] = this.F[s] = anfang;
        for (const s of magisch) this.M[s] = anfang;
        gierig(true, true);
        if (this.G0 + basis >= anfang) { this.G = G0; continue; }
        gierig(false, false);
        const [g] = auswerten(false);
        if (g < 1e8) { setze(g, true); break; }
        this.G = G0;
      }
      // Volle Runden (alle Aktionen in allen Zuständen) sind teuer: erst wenn die Kurzrunden nichts mehr bringen, und nur solange eine volle Runde sich noch lohnt
      let runde = 0, alt = Infinity, voll = false, vorVoll = Infinity;
      for (; runde < 60; runde++) {
        const [g, geaendert] = auswerten(voll);
        if (g < this.G) setze(g);
        if (fortschritt) fortschritt(Math.min(0.95, 0.15 + runde / 25));
        const ruhe = (!geaendert || Math.abs(alt - this.G) < (voll ? 2e-5 : 5e-4) * this.G) && runde > 1;
        if (ruhe && (voll || vorVoll - this.G < 3e-3 * this.G)) break;
        voll = ruhe;
        if (voll) vorVoll = this.G;
        alt = this.G;
        if (Date.now() - t0 > frist) break;
        if (this.alch) { let q = 0; for (const [s, p] of this.alch) q += p * this.V[s]; this.alchWert = q; }
        for (let w = 0; w < 2; w++) for (const s of magisch) { const q = this.bewerteMagisch(s); if (q < this.M[s]) this.M[s] = q; }
      }
      /* Der Aufschlag je Handgriff lenkt nur die Wahl. Für die Anzeige denselben Plan noch einmal allein mit echtem Geld bewerten. */
      this.GG = this.G; this.VG = this.V; this.FG = this.F; this.MG = this.M;
      if (this.klick && this.G < 1e8) {
        const X = Float64Array.from(A);
        gleichungen([[geld, X]]);
        const g = ((this.a.basisPreis || 0) + X[START]) / (1 - Bn[START]);
        this.GG = g; this.VG = new Float64Array(this.V.length).fill(G0); this.FG = this.VG.slice(); this.MG = new Float64Array(this.M.length).fill(G0);
        for (let x = 0; x < N; x++) { const y = nrF[S[x]]; this.VG[S[x]] = X[x] + Bn[x] * g; this.FG[S[x]] = X[y] + Bn[y] * g; }
        magisch.forEach((s, x) => { this.MG[s] = X[N + x] + Bn[N + x] * g; });
      }
      this.runden = runde; this.zustaende = START + 1; this.dauer = Date.now() - t0;
      this.moeglich = this.G < 1e8;
      return this;
    }

    /* ------------------------------------------------ Echter Gegenstand -> Zustand -> Rat */
    /** Übersetzt einen echten Gegenstand in den Planer-Zustand: { art: 'N'|'M'|'S'|'KAPUTT', s, fertig, zu }.
        zu = Aktionen, die der Zustand für möglich hält, der Gegenstand aber nicht (z. B. schon entweiht durch eine zu niedrige Stufe). */
    zustandVon(it) {
      return this.zustandAus(it.r, it.mods.map((m) => { const z = m.i >= 0 ? this.zuordnen(m.i) : null; return { a: m.a === 'p' ? 0 : 1, z: z ? z[0] : -1, ok: !!(z && z[1]), res: this.resGut.has(m.i), c: m.c, d: m.d, f: m.f }; }));
    }
    /** Dasselbe aus einer vereinfachten Liste [{ a: 0|1, z: Ziel oder -1, ok: Wunsch-Stufe?, res: guter fremder Widerstand?, c, d, f }] – so arbeitet der Begleiter. */
    zustandAus(r, mods) {
      if (r === 0) return { art: 'N', s: 0, fertig: false, zu: '' };
      const ziff = new Array(this.n).fill(FEHLT), fest = [0, 0]; // fest: brüchige fremde Mods je Seite
      let jp = 0, js = 0, c = 0, d = 0, f = 0, gut = 0, zu = '', kaputt = false;
      for (const m of mods) {
        const a = m.a, z = m.z;
        if (z >= 0 && m.ok && ziff[z] === FEHLT) {
          ziff[z] = DA;
          if (m.c) c = ZIEL_P + a;
          if (m.d) d = ZIEL_P + a;
          if (m.f) { const x = this.fVon(z); if (!x) zu += 'f'; else f = f ? Math.min(f, x) : x; }
        } else {
          if (z >= 0 && this.ziele[z].a === a && ziff[z] === FEHLT) { ziff[z] = BLOCKIERT; if (m.f) kaputt = true; if (m.c) zu += 'c'; if (m.d) zu += 'd'; } else {
            if (m.f) { fest[a]++; if (z >= 0) kaputt = true; } // eine fremde Fassung des Wunsch-Mods sperrt ihn für immer aus
            if (a) { js++; if (m.res && !m.f) gut = this.NR === 2 ? 1 : 0; } else jp++;
            if (m.c) c = FREMD_P + a;
            if (m.d) d = FREMD_P + a;
            if (z >= 0 && !m.ok) zu += 'c'; // sperrt den Wunsch-Mod von der anderen Seite aus: Essenz/Legierung ginge nicht
          }
        }
      }
      let st = 0;
      for (let z = 0; z < this.n; z++) st += ziff[z] * this.pot3[z];
      if (st !== this.fertigSt && fest[0] + fest[1]) { const l = this.fFremd[fest[1] ? 1 : 0]; f += l; if (!l || fest[0] + fest[1] > 1) kaputt = true; }
      if (kaputt) return { art: 'KAPUTT', s: -1, fertig: false, zu: '' };
      if (r === 1) return { art: 'M', s: st + this.sJP * jp + this.sJS * js + this.sR * gut, fertig: this.nurMagisch && st === this.fertigSt, zu };
      return { art: 'S', s: this.idx(st, jp, js, c, d, f, gut), fertig: st === this.fertigSt, zu };
    }
    wertVon(z) { return z.fertig ? 0 : z.art === 'S' ? Math.min(this.V[z.s], this.G) : z.art === 'M' ? Math.min(this.M[z.s], this.G) : z.art === 'N' ? this.G0 : this.G; }

    /** Was es ab hier in echtem Geld kostet, wenn man als Nächstes a benutzt und danach dem Plan folgt (a = null: neue Basis). */
    geldMit(z, a) {
      if (z.fertig) return 0;
      if (!a || z.art === 'KAPUTT') return this.GG;
      let w = a.preis;
      const VG = z.art === 'S' && a.typ !== 'SCHNITZ' && this.heikel[z.s] ? this.FG : this.VG;
      for (const [q, s, nach] of this.uebergaenge(z.art, z.art === 'N' ? 0 : z.s, a)) {
        const v = nach === 'N0' ? this.GG - (this.a.basisPreis || 0) : s < 0 || nach === 'N' ? this.GG : nach === 'M' ? (this.fertigMagisch(s) ? 0 : this.MG[s]) : s % this.N3 === this.fertigSt ? 0 : VG[s];
        w += q * (v < 1e8 ? v : this.GG);
      }
      return w;
    }
    /** Dasselbe für den Rat r = rat(z), der je nach niedrigstem Mod zwei Aktionen haben kann. */
    geldRat(z, r) { const q = r.schnitz ? r.schnitzQ : 0; return (1 - q) * this.geldMit(z, r.akt) + (q ? q * this.geldMit(z, r.schnitz) : 0); }

    /** Beste Aktion in einem Zustand: { akt, schnitz } – schnitz gilt nur, wenn der niedrigste Mod ein unerwünschter ist (und auf der Seite schnitz.nur sitzt). akt = null: neu anfangen. */
    rat(z) {
      if (!this.merker) this.merker = new Map();
      const schl = z.art + z.s + z.zu;
      let r = this.merker.get(schl);
      if (r) return r;
      if (z.art === 'KAPUTT') r = { akt: null, schnitz: null, wert: this.G };
      else if (z.art === 'N') { this.bewerteStart(); r = { akt: this.akt0[this._akt], schnitz: null, wert: this.G0 }; } else if (z.art === 'M') { const w = this.bewerteMagisch(z.s); r = { akt: this._akt >= 0 ? this.akt1[this._akt] : null, schnitz: null, wert: w }; } else {
        const TYP = { BRUCH: 'f', VIOLE: 'f', SPUR: 'f', KNOCHEN: 'd', GARANT: 'c' };
        const erlaubt = z.zu ? Uint8Array.from(this.akt.map((_, i) => i).filter((i) => !z.zu.includes(TYP[this.akt[i].typ] || '-'))) : null;
        const w = this.bewerte(z.s, this.zerlege(z.s), null, erlaubt);
        r = { akt: this._akt >= 0 ? this.akt[this._akt] : null, schnitz: this._schnitz >= 0 ? this.akt[this._schnitz] : null, wert: w, schnitzQ: this._sQ, ohneSchnitz: this._best };
      }
      this.merker.set(schl, r);
      return r;
    }
    /** Wo sitzt der Mod mit dem niedrigsten Level, wenn er sicher ein unerwünschter ist? 1 Präfix, 2 Suffix, 3 bei Gleichstand auf beiden Seiten.
        0: Es ist ein Wunsch-Mod, oder es könnte einer sein. */
    tiefster(it) {
      let t = 0;
      for (const m of R.niedrigste(it)) { const z = m.i >= 0 && this.zuordnen(m.i); if (z && z[1]) return 0; t |= m.a === 'p' ? 1 : 2; }
      return t;
    }
    /** Wählt am Seelenbrunnen den besten der Vorschläge: [Index, Wert, istTreffer] */
    besteOption(it, m, optionen) {
      let best = -1, wert = Infinity, treffer = false;
      optionen.forEach((i, x) => {
        const merke = m.i, offen = m.offen;
        m.i = i; delete m.offen;
        const z = this.zuordnen(i), w = this.wertVon(this.zustandVon(it)) + (z && !z[1] ? 1e7 : 0); // nie eine zu niedrige Stufe nehmen: sie blockiert den Wunsch-Mod
        m.i = merke; m.offen = offen;
        if (w < wert) { wert = w; best = x; treffer = !!(z && z[1]); }
      });
      return [best, wert, treffer];
    }

    /** Entscheidet für einen echten Gegenstand: { z, a, sb } – a = null heißt „weg damit, neue Basis“; sb = tiefster(it), wenn es darauf ankommt. */
    entscheide(it) {
      const z = this.zustandVon(it);
      if (z.fertig) return { z, a: null, sb: 0 };
      const r = this.rat(z);
      if (!r.schnitz) return { z, a: r.akt, sb: 0 };
      const sb = this.tiefster(it);
      return { z, a: sb && (!r.schnitz.nur || r.schnitz.nur === sb) ? r.schnitz : r.akt, sb };
    }
    /** Führt eine Aktion am echten Gegenstand aus, samt Auswahl am Seelenbrunnen. */
    fuehreAus(it, a, rnd) {
      const e = R.mache(it, a.w, a.o, rnd, a.typ === 'VIOLE' ? this.violenWahl(it) : a.typ === 'SPUR' ? this.spurWahl(it, a) : null);
      if (e.fehler) return e;
      const offen = it.mods.find((m) => m.offen);
      if (offen) {
        const echo = offen.offen.echo;
        let o = R.optionen(it, offen, rnd), [x, , gut] = this.besteOption(it, offen, o);
        e.vorschlaege = [o];
        if (!gut && echo) { o = R.optionen(it, offen, rnd); [x] = this.besteOption(it, offen, o); e.vorschlaege.push(o); }
        R.enthuelle(it, offen, o[Math.max(0, x)]);
        e.genommen = offen.i;
      }
      return e;
    }

    /** Spielt den Plan einmal mit dem echten Regelwerk durch. start = vorhandener Gegenstand statt einer frischen Basis. */
    einLauf(rnd, st, grenze, start) {
      const frisch = () => { it = R.neu(this.a.b, this.ilvl, this.themen); kosten += this.a.basisPreis || 0; st.basen++; if (st.je) st.je[st.je.length - 1]++; };
      let it = null, kosten = 0, schritte = 0;
      if (start) it = R.kopie(start); else frisch();
      for (; schritte < grenze; schritte++) {
        const { z, a, sb } = this.entscheide(it);
        if (z.fertig) break;
        let ein = null;
        if (st.log) {
          const k = z.art + z.s + z.zu + (sb ? '+' + sb : '');
          ein = st.log.get(k);
          if (!ein) st.log.set(k, ein = { z, a, sb, n: 0, nach: new Map() });
          ein.n++;
        }
        if (!a) { frisch(); continue; }
        const e = this.fuehreAus(it, a, rnd);
        if (e.fehler) { st.fehler[a.w + ': ' + e.fehler] = (st.fehler[a.w + ': ' + e.fehler] || 0) + 1; frisch(); continue; }
        kosten += a.preis; a.zahl = (a.zahl || 0) + 1;
        if (st.je) st.je[a.nr] += a.mal || 1;
        if (ein) { const y = this.zustandVon(it), g = y.fertig ? 'F' : y.art + this.treffer(y); ein.nach.set(g, (ein.nach.get(g) || 0) + 1); }
        if (st.spur) st.spur(z, a, it);
      }
      st.schritte += schritte;
      if (schritte >= grenze) st.abbruch++;
      return [kosten, it];
    }
    /** Zahl der Wunsch-Mods in einem Zustand. */
    treffer(z) { if (z.art !== 'S' && z.art !== 'M') return 0; let n = 0; for (let i = 0, x = z.s % this.N3; i < this.n; i++) { if (x % 3 === DA) n++; x = Math.floor(x / 3); } return n; }
    /** Welche Mods zum Umschmieden markiert werden, in derselben Reihenfolge wie in spurTeile. */
    spurWahl(it, a) {
      const rang = (m) => { const z = m.i >= 0 && this.zuordnen(m.i); return z ? (z[1] ? 9 : 0) : m.d ? 1 : m.c ? 2 : this.resGut.has(m.i) ? 4 : 3; };
      return ['p', 's'].flatMap((sd, x) => it.mods.filter((m) => m.a === sd && !m.f).map((m) => [rang(m), m]).filter(([q]) => q < 9).sort((y, z) => y[0] - z[0]).slice(0, x ? a.ms : a.mp).map(([, m]) => m));
    }
    violenWahl(it) {
      const l = it.mods.filter((m) => m.a === 's'), schlecht = l.filter((m) => { const z = this.zuordnen(m.i); return !(z && z[1]); });
      return [(schlecht.length ? schlecht : l)[0]];
    }
    /** Probe: spielt den Plan bis zu n-mal (höchstens ms Millisekunden) und liefert Mittelwert, Verteilung und Verbrauch.
        Mit start zählen in „basen“ nur die Basen, die danach noch dazukommen. */
    probe(n, saat, ms, fortschritt, start) {
      const alle = this.akt0.concat(this.akt1, this.akt);
      alle.forEach((a, nr) => { a.zahl = 0; a.nr = nr; });
      const rnd = R.zufall(saat || 1), st = { fehler: {}, schritte: 0, abbruch: 0, basen: 0, log: new Map() }, k = [], je = [], t0 = Date.now();
      for (let x = 0; x < n; x++) {
        je.push(st.je = new Int32Array(alle.length + 1)); // Verbrauch dieses Versuchs je Aktion, ganz hinten die Basen
        k.push(this.einLauf(rnd, st, 400000, start)[0]);
        if (x % 16 === 15 || st.schritte / (x + 1) > 2000) {
          const t = Date.now() - t0;
          if (ms && t > ms) break;
          if (fortschritt) fortschritt(Math.min(1, Math.max((x + 1) / n, ms ? t / ms : 0)));
        }
      }
      const m = k.reduce((s, x) => s + x, 0) / k.length, s2 = k.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, k.length - 1);
      const sort = k.slice().sort((a, b) => a - b), q = (p) => sort[Math.min(sort.length - 1, Math.floor(p * sort.length))], verbrauch = {}, verteilung = Array.from({ length: 101 }, (_, x) => +sort[Math.round(x / 100 * (sort.length - 1))].toPrecision(4));
      const dazu = (w, z) => { verbrauch[w] = (verbrauch[w] || 0) + z / k.length; };
      for (const a of alle) if (a.zahl) { dazu(a.w, a.zahl * (a.mal || 1)); for (const o of a.o) dazu(o, a.zahl); }
      return { n: k.length, mittel: m, fehlerbalken: Math.sqrt(s2 / k.length), median: q(0.5), q25: q(0.25), q75: q(0.75), q90: q(0.9), verteilung, basen: st.basen / k.length, verbrauch, fehler: st.fehler, schritte: st.schritte / k.length, abbruch: st.abbruch, log: st.log, vorrat: this.vorrat(alle, je, 0.9) };
    }
    /** Einkauf, der in „anteil“ aller Versuche reicht: von allem so viel, wie ein bestimmter Teil der Versuche höchstens braucht.
        Weil jede Währung einmal knapp werden kann, wird dieser Teil so lange erhöht, bis wirklich alles zusammen reicht. */
    vorrat(alle, je, anteil) {
      const spalten = new Map(), n = je.length, basen = Float64Array.from(je, (z) => z[z.length - 1]);
      for (const a of alle) if (a.zahl) for (const w of [a.w].concat(a.o)) {
        let s = spalten.get(w);
        if (!s) spalten.set(w, s = new Float64Array(n));
        for (let x = 0; x < n; x++) s[x] += w === a.w ? je[x][a.nr] : je[x][a.nr] / (a.mal || 1);
      }
      const l = [...spalten].concat([['', basen]]).map(([w, s]) => ({ w, s, sort: Float64Array.from(s).sort() }));
      for (const q of [anteil, 0.92, 0.94, 0.95, 0.96, 0.97, 0.975, 0.98, 0.985, 0.99, 0.995, 1]) {
        for (const x of l) x.m = x.sort[Math.min(n - 1, Math.ceil(q * n) - 1)];
        let gut = 0;
        for (let x = 0; x < n; x++) if (l.every((y) => y.s[x] <= y.m)) gut++;
        if (gut < anteil * n && q < 1) continue;
        const menge = Object.fromEntries(l.filter((x) => x.w && x.m).map((x) => [x.w, x.m])), b = l[l.length - 1].m;
        return { anteil: gut / n, menge, basen: b, kosten: b * (this.a.basisPreis || 0) + Object.keys(menge).reduce((s, w) => s + menge[w] * this.preis(w), 0) };
      }
      return null;
    }
  }

  W.POE2P = { Planer, FEHLT, DA, BLOCKIERT, KEIN, FREMD_P, FREMD_S, ZIEL_P, ZIEL_S, UNMOEGLICH };
})(typeof globalThis !== 'undefined' ? globalThis : self);
