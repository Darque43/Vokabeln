/* PoE2 Schmiede – Kampagne: dauerhafte Belohnungen zum Abhaken, je Charakter gespeichert.
   Die Einträge stehen in daten/kampagne.js und werden aus quellen/kampagne.py gebaut. */
(function (W) {
  'use strict';
  const A = W.APP, D = W.POE2D, { $, $$, esc, ic } = A;

  /* ---------------------------------------------------------------- Texte: {Englisch|Deutsch} und <Name> */
  const text = (t) => esc(t).replace(/\{([^|}]*)\|([^}]*)\}/g, (_, e, d) => `<b>${A.zuerst(e, d)}</b>`).replace(/&lt;(.+?)&gt;/g, '<b>$1</b>');
  const blank = (t) => t.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, e, d) => A.zuerst(e, d)).replace(/[<>]/g, '');
  const beides = (t) => t.replace(/[{}<>|]/g, ' ');

  /* ---------------------------------------------------------------- Belohnungen */
  const LISTE = () => D.kampagne.liste, eintrag = (id) => LISTE().find((x) => x.id === id);
  const GIBT = {
    punkte: (n) => `+${n} Waffenset-${n === 1 ? 'Punkt' : 'Punkte'}`, wille: (n) => `+${n} Wille`, asz: (n) => `+${n} Aszendenzpunkte`, leben: (n) => `+${n} maximales Leben`,
    lebenp: (n) => `${n} % erhöhtes maximales Leben`, manap: (n) => `${n} % erhöhtes maximales Mana`, feuer: (n) => `+${n} % Feuerwiderstand`, kalt: (n) => `+${n} % Kältewiderstand`, blitz: (n) => `+${n} % Blitzwiderstand`,
    ele: (n) => `+${n} % auf alle Elementarwiderstände`, phiole: (n) => `+${n} Phiolen-Platz`, st: (n) => `+${n} Stärke`, ge: (n) => `+${n} Geschick`, in: (n) => `+${n} Intelligenz`,
  };
  const titel = (x) => x.t || Object.entries(x.r).map(([k, n]) => GIBT[k](n)).join(', ');
  const BEGRIFF = { punkte: ['WeaponSetPassiveSkillPoints', 'Was sind Waffenset-Punkte?'], wille: ['Spirit', 'Was ist Wille?'], phiole: ['Charm', 'Was sind Phiolen?'] };
  /** Summen über der Liste; Antippen zeigt nur die Quellen davon. */
  const SUMMEN = [['punkte', 'Waffenset'], ['wille', 'Wille'], ['asz', 'Aszendenz'], ['feuer', 'Feuer', 1], ['kalt', 'Kälte', 1], ['blitz', 'Blitz', 1]];
  const wert = (r, k) => (r[k] || 0) + (['feuer', 'kalt', 'blitz'].includes(k) ? r.ele || 0 : 0);
  const hoechstens = (x, k) => wert(x.r, k) + Math.max(0, ...(x.wahl || []).map((y) => wert(y.r, k)));

  /* ---------------------------------------------------------------- Charaktere und ihre Haken */
  const neuer = (n) => ({ n, f: {}, w: {} });
  function lies() {
    const z = A.speicher.lies('kampagne', null), l = z && Array.isArray(z.c) ? z.c.filter((x) => x && x.n).map((x) => ({ n: String(x.n), f: Object.assign({}, x.f), w: Object.assign({}, x.w) })) : [];
    return { a: l[z && z.a] ? z.a : 0, c: l.length ? l : [neuer('Mein Charakter')] };
  }
  let z = lies(), filter = '';
  A.beiFremd(['kampagne'], () => { z = lies(); });
  const wer = () => z.c[z.a], sichere = () => A.speicher.schreib('kampagne', z);
  const summe = (k) => LISTE().filter((x) => wer().f[x.id]).reduce((s, x) => { const w = x.wahl && x.wahl[wer().w[x.id]]; return s + wert(x.r, k) + (w ? wert(w.r, k) : 0); }, 0);
  function hake(id, an) { if (an) wer().f[id] = 1; else delete wer().f[id]; sichere(); frisch(); }

  /* ---------------------------------------------------------------- Seite */
  const zeile = (id) => { const x = eintrag(id); return `<button class="zeile" data-tu="kampagne" data-id="${id}">${A.bild('kampagne', x.b, 48)}<span class="zt"><b>${esc(titel(x))}</b><small>${[x.o ? esc(A.zuerst(x.o[0], x.o[1])) : '', esc(blank(x.wer))].filter(Boolean).join(' · ')}</small></span></button>`; };
  const passt = (x) => !filter || (filter === 'offen' ? !wer().f[x.id] : hoechstens(x, filter) > 0);
  let seite = null;
  A.ansicht('kampagne', 'nachschlagen', async (e) => {
    const kopf = `<a class="zurueck" href="#nachschlagen">${ic.links}Nachschlagen</a><h1>Kampagne</h1>`;
    if (!D.kampagne) {
      e.innerHTML = `<div class="spalte">${kopf}<div class="rechnet"><progress aria-label="Lade"></progress></div></div>`;
      try { await A.daten('kampagne'); } catch (x) { if (A.jetzt() === 'kampagne') e.innerHTML = `<div class="spalte">${kopf}<p class="fehler">${ic.achtung}Die Daten ließen sich nicht laden. Bist du offline?</p></div>`; return; }
      if (A.jetzt() !== 'kampagne') return;
    }
    z = lies(); seite = e;
    e.innerHTML = `<div class="spalte">${kopf}<p class="unter">Diese Belohnungen behält dein Charakter für immer. Hake ab, was du schon hast.</p>
      <div class="artzeile"><select id="k-wer" aria-label="Charakter">${z.c.map((x, n) => `<option value="${n}"${n === z.a ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}<option value="neu">Neuer Charakter …</option></select><button class="rund" data-tu="kstift" aria-label="Charakter bearbeiten">${ic.stift}</button></div>
      <div class="kstand"><progress id="k-balken" max="${LISTE().length}" value="0" aria-label="Fortschritt"></progress><b id="k-zahl"></b></div>
      <div class="ksummen">${SUMMEN.map(([k, t]) => `<button data-tu="kfilter" data-f="${k}"><b id="k-${k}"></b><span>${t}</span></button>`).join('')}</div>
      <div class="chips"><button data-tu="kfilter" data-f="">Alle</button><button data-tu="kfilter" data-f="offen">Noch offen</button></div><div id="k-liste"></div>
      <p class="klein">Ab Akt 2 verlierst du mit jedem Akt weitere 10 % Feuer-, Kälte- und Blitzwiderstand, im Endspiel sind es 60 %. Chaoswiderstand sinkt nicht.</p></div>`;
    $('#k-wer', e).addEventListener('change', (x) => { if (x.target.value === 'neu') { x.target.value = z.a; bearbeite(true); } else { z.a = +x.target.value; sichere(); male(); } });
    male();
  });
  /** Liste nach Akten. Beim Abhaken bleibt sie stehen, damit nichts unter dem Finger wegspringt. */
  function male() {
    for (const b of $$('[data-tu=kfilter]', seite)) b.setAttribute('aria-pressed', b.dataset.f === filter);
    $('#k-liste', seite).innerHTML = D.kampagne.akte.map(([a, t]) => {
      const l = LISTE().filter((x) => x.a === a && passt(x));
      return l.length ? `<h2 class="mitlink">${t}<small data-akt="${a}"></small></h2><div class="liste">${l.map((x) => `<div class="posten kampagne">${zeile(x.id)}<label><input type="checkbox" data-id="${x.id}" aria-label="Erledigt: ${esc(titel(x))}, ${esc(blank(x.wer))}"></label></div>`).join('')}</div>` : '';
    }).join('') || '<p class="leerh">Alles erledigt.</p>';
    frisch();
  }
  /** Zahlen und Haken auf der offenen Seite auf den neuesten Stand bringen. */
  function frisch() {
    if (A.jetzt() !== 'kampagne' || !seite || !$('#k-liste', seite)) return;
    const f = wer().f, l = LISTE(), da = l.filter((x) => f[x.id]).length;
    $('#k-balken', seite).value = da; $('#k-zahl', seite).textContent = `${da} von ${l.length}`;
    for (const [k, , pz] of SUMMEN) $('#k-' + k, seite).innerHTML = pz ? `+${summe(k)} %` : `${summe(k)}<small> von ${l.reduce((s, x) => s + hoechstens(x, k), 0)}</small>`;
    for (const h of $$('[data-akt]', seite)) { const m = l.filter((x) => x.a === +h.dataset.akt && (filter === 'offen' || passt(x))); h.textContent = `${m.filter((x) => f[x.id]).length} von ${m.length}`; }
    for (const i of $$('.kampagne input', seite)) { i.checked = !!f[i.dataset.id]; i.closest('.posten').classList.toggle('erledigt', i.checked); }
  }

  /* ---------------------------------------------------------------- Fenster: so bekommst du es */
  async function oeffne(id) {
    const x = eintrag(id);
    if (x.rezept) try { await A.daten('rezepte'); } catch (e) { A.meldung('Das ließ sich nicht laden.'); return; }
    const akt = D.kampagne.akte.find((y) => y[0] === x.a)[1], runen = x.rezept && D.rezepte.runenformen.find((y) => y[0] === x.rezept), begriff = Object.keys(x.r).map((k) => BEGRIFF[k]).find(Boolean);
    A.sheet({ titel: esc(titel(x)), bei(e, f) {
      const zeig = () => {
        const w = wer().w[id];
        e.innerHTML = `<div class="dkopf">${A.bild('kampagne', x.b, 84)}<div><p><b>${esc(x.o ? A.zuerst(x.o[0], x.o[1]) : blank(x.wer))}</b></p><p class="klein">${[x.o && x.o[0] !== x.o[1] ? esc(A.danach(x.o[0], x.o[1])) : '', akt].filter(Boolean).join(' · ')}</p></div></div>
          <ol class="kschritte">${x.tu.map((t, n) => `<li>${text(t)}${runen && n === 1 ? `<ol class="krunen">${runen[3].map((r) => `<li>${esc(A.zuerst(r, D.rezepte.runen[r]))}</li>`).join('')}</ol>` : ''}</li>`).join('')}</ol>
          ${x.wahl ? `<h3>Was hast du gewählt?</h3><div class="kwahl">${x.wahl.map((y, n) => `<button class="stufe${w === n ? ' gewaehlt' : ''}" data-tu="kwahl" data-n="${n}" aria-pressed="${w === n}">${y.b >= 0 ? A.bild('kampagne', y.b, 40) : ''}<span>${text(y.t)}</span></button>`).join('')}</div><p class="klein">${text(x.fest)}</p>` : ''}
          ${x.tipp ? `<p class="tipp">${text(x.tipp)}</p>` : ''}
          <label class="haken"><input type="checkbox" id="k-erledigt"${wer().f[id] ? ' checked' : ''}><span>Erledigt${z.c.length > 1 ? `, ${esc(wer().n)}` : ''}</span></label>
          ${x.mehr || begriff ? `<div class="knoepfe">${x.mehr ? `<button class="knopf" data-tu="kmehr">${esc(x.mehr[1])}</button>` : ''}${begriff ? `<button class="knopf" data-tu="kbegriff">${begriff[1]}</button>` : ''}</div>` : ''}`;
      };
      zeig();
      e.addEventListener('change', (y) => { if (y.target.id === 'k-erledigt') hake(id, y.target.checked); });
      A.tippt(e, {
        kwahl(b) { const n = +b.dataset.n; if (wer().w[id] === n) delete wer().w[id]; else { wer().w[id] = n; wer().f[id] = 1; } sichere(); zeig(); frisch(); },
        kmehr() { const [s, a] = x.mehr[0].split('/'); if (a) W.POE2N.zeigeArtikel(a); else { f.zu(); W.POE2N.zeigeRezepte('werkbank'); } },
        async kbegriff() { try { await A.daten('glossar'); W.POE2N.zeigeBegriff(begriff[0]); } catch (y) { A.meldung('Das ließ sich nicht laden.'); } },
      });
    } });
  }

  /* ---------------------------------------------------------------- Charakter anlegen, umbenennen, löschen */
  function bearbeite(ganzNeu) {
    A.sheet({ titel: ganzNeu ? 'Neuer Charakter' : 'Charakter bearbeiten', bei(e, f) {
      e.innerHTML = `<form class="spalte"><div class="feld"><label for="k-name">Name</label><span class="suchfeld"><input id="k-name" type="text" maxlength="30" autocomplete="off" required value="${ganzNeu ? '' : esc(wer().n)}"></span></div><button class="haupt">${ganzNeu ? 'Anlegen' : 'Speichern'}</button></form>${ganzNeu ? '' : '<div id="k-weg"></div>'}`;
      const weg = (frage) => { const w = $('#k-weg', e); if (w) w.innerHTML = frage ? `<p><b>${frage === 'leer' ? 'Alle Haken entfernen?' : `${esc(wer().n)} löschen?`}</b></p><div class="knoepfe"><button class="knopf gefahr" data-tu="kja" data-was="${frage}">${frage === 'leer' ? 'Ja, entfernen' : 'Ja, löschen'}</button><button class="knopf" data-tu="knein">Behalten</button></div>` : `<div class="knoepfe"><button class="knopf" data-tu="kfrag" data-was="leer">Alle Haken entfernen</button>${z.c.length > 1 ? `<button class="knopf" data-tu="kfrag" data-was="weg">${ic.weg}Löschen</button>` : ''}</div>`; };
      weg();
      const fertig = () => { sichere(); f.zu(); if (A.jetzt() === 'kampagne') A.zeige(); };
      $('form', e).addEventListener('submit', (y) => {
        y.preventDefault();
        const n = $('#k-name', e).value.trim();
        if (!n) return;
        if (ganzNeu) { z.c.push(neuer(n)); z.a = z.c.length - 1; filter = ''; } else wer().n = n;
        fertig();
      });
      A.tippt(e, {
        kfrag(b) { weg(b.dataset.was); }, knein() { weg(); },
        kja(b) { if (b.dataset.was === 'leer') Object.assign(wer(), neuer(wer().n)); else { z.c.splice(z.a, 1); z.a = 0; } fertig(); },
      });
      if (ganzNeu) $('#k-name', e).focus();
    } });
  }

  const bereich = $('#v-nachschlagen');
  A.tippt(bereich, {
    kfilter(b) { filter = b.dataset.f === filter ? '' : b.dataset.f; male(); },
    kstift() { bearbeite(false); },
  });
  bereich.addEventListener('change', (e) => { if (e.target.matches('.kampagne input')) hake(e.target.dataset.id, e.target.checked); });

  W.POE2K = { oeffne, zeile, text: (id) => { const x = eintrag(id); return [titel(x), [...(x.o || []), beides(x.wer), ...x.tu.map(beides), ...(x.wahl || []).map((y) => beides(y.t)), beides(x.tipp || ''), 'kampagne dauerhaft'].join(' ')]; } };
})(typeof globalThis !== 'undefined' ? globalThis : self);
