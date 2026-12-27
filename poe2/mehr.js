/* PoE2 Schmiede – Mehr: Preise, Einstellungen, Quellen. */
(function (W) {
  'use strict';
  const A = W.APP, D = W.POE2D, { $, esc, ic, nm, geld, norm, worte } = A;
  const el = () => $('#v-mehr');

  A.ansicht('mehr', 'mehr', (e) => {
    const n = Object.keys(A.preise.eigene()).length, seg = (name, titel, werte, jetzt) => `<fieldset class="wahlfeld"><legend>${titel}</legend><div class="seg">${werte.map(([v, t]) => `<button data-tu="setz" data-k="${name}" data-v="${v}" aria-pressed="${String(jetzt) === String(v)}">${t}</button>`).join('')}</div></fieldset>`;
    e.innerHTML = `<div class="spalte"><h1>Mehr</h1>
      <div class="liste bereiche"><a class="zeile" href="#neues"><span class="bbild">${ic.neu}</span><span class="zt"><b>Was ist neu</b><small>Preisverlauf und Änderungen, Preise vom ${A.preise.standGenau}</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#preise"><span class="bbild">${A.wBild('Exalted Orb', 40)}</span><span class="zt"><b>Preise anpassen</b><small>${n ? `${n} eigene ${n === 1 ? 'Preis' : 'Preise'}` : `Richtwerte vom ${A.preise.stand}`}, 1 div = ${A.nf(A.preise.divine(), 0)} ex</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#wissen"><span class="bbild">${ic.info}</span><span class="zt"><b>Grundlagen</b><small>Craften einfach erklärt</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#quellen"><span class="bbild">${ic.buch}</span><span class="zt"><b>Quellen und Lizenzen</b><small>Woher die Daten kommen</small></span><i class="pf">${ic.rechts}</i></a></div>
      <h2>Einstellungen</h2>
      ${seg('sprache', 'Namen von Gegenständen und Währungen', [['de', 'Deutsch'], ['en', 'Englisch']], A.einst.sprache)}<p class="klein">Der andere Name steht jeweils klein dabei. Gut für den Handel, dort suchen viele auf Englisch.</p>
      ${seg('klick', 'Der Plan soll', A.KLICK, A.einst.klick)}<p class="klein">„Schnell“ nimmt lieber eine teurere Währung, wenn das viele Handgriffe spart.</p>
      <h2>Dein Stand</h2><p id="ablage">${esc(W.POE2S.text())}</p><div id="loeschen"><button class="knopf" data-tu="frag">${ic.weg}Alles löschen</button></div>
      <p class="klein">Spielstand der Daten: Version ${D.craft.version.split('.').slice(0, 3).join('.')}, ${D.craft.stand.split('-').reverse().join('.')}. Inoffizielles Fan-Projekt, nicht mit Grinding Gear Games verbunden.</p></div>`;
  });

  let suche = '', nurEigene = false;
  A.ansicht('preise', 'mehr', (e) => {
    e.innerHTML = `<div class="spalte"><a class="zurueck" href="#mehr">${ic.links}Mehr</a><h1>Preise</h1><p class="unter">Alle Preise in Erhabenen Sphären (ex). Je genauer sie sind, desto besser wird der Plan.</p>
      <div class="iform"><div class="feld"><label for="p-div">1 Göttliche Sphäre kostet</label><span class="mitex"><input id="p-div" type="text" inputmode="decimal" value="${A.nf(A.preise.divine(), 1)}"><i>ex</i></span></div></div>
      <label class="suchfeld">${ic.lupe}<input id="p-suche" type="search" placeholder="Währung suchen" autocomplete="off" value="${esc(suche)}"></label>
      <div class="chips"><button data-tu="eigene" data-v="" aria-pressed="${!nurEigene}">Alle</button><button data-tu="eigene" data-v="1" aria-pressed="${nurEigene}">Nur eigene</button></div><div class="liste" id="p-liste"></div>
      ${Object.keys(A.preise.eigene()).length ? `<button class="knopf" data-tu="leere">${ic.neu}Alle auf Richtwerte zurücksetzen</button>` : ''}<p class="klein">Richtwerte von poe.ninja, Liga „${esc(A.preise.liga)}“, ${A.preise.standGenau}. „Grob geschätzt“ heißt: Für diese Währung ist kein Preis bekannt, nur ein üblicher Wert für ihre Art.</p></div>`;
    const WICHTIG = ['grund', 'omen', 'essenz', 'legierung', 'gebein', 'fluss', 'spur', 'emotion', 'qualitaet', 'fassung', 'verderbnis', 'verisium'];
    const alle = D.waehrung.liste.filter((x) => WICHTIG.includes(x[2]) && !x[8]).sort((a, b) => WICHTIG.indexOf(a[2]) - WICHTIG.indexOf(b[2]));
    const zeig = () => {
      const w = worte(suche), l = alle.filter((x) => (!nurEigene || x[0] in A.preise.eigene()) && w.every((y) => norm(x[0] + ' ' + x[1]).includes(y)));
      const zeile = (x) => { const p = A.preise.von(x[0]); return `<div class="posten"><button class="zeile" data-tu="waehrung" data-n="${esc(x[0])}">${A.wBild(x[0], 36)}<span class="zt"><b>${esc(nm(x[0]))}</b><small>${A.preise.woher(p)}</small></span></button><span class="mitex"><input type="text" inputmode="decimal" data-preis="${esc(x[0])}" aria-label="Preis ${esc(nm(x[0]))}" value="${A.nf(p.ex, 2)}"><i>ex</i></span></div>`; };
      if (l.length) A.liste($('#p-liste', e), l, zeile, 40); else $('#p-liste', e).innerHTML = `<p class="leerh">${nurEigene ? 'Noch keine eigenen Preise.' : 'Nichts gefunden.'}</p>`;
    };
    $('#p-suche', e).addEventListener('input', (x) => { suche = x.target.value; zeig(); });
    $('#p-div', e).addEventListener('change', (x) => { const n = A.zahl(x.target.value); if (n > 0) { A.preise.setze('Divine Orb', n); A.meldung('Kurs gespeichert.'); } else x.target.value = A.nf(A.preise.divine(), 1); });
    $('#p-liste', e).addEventListener('change', (x) => { const n = x.target.dataset.preis; if (!n) return; const w = A.zahl(x.target.value); A.preise.setze(n, Number.isNaN(w) ? null : w); if (n === 'Divine Orb') $('#p-div', e).value = A.nf(A.preise.divine(), 1); x.target.value = A.nf(A.preise.ex(n), 2); const s = $('small', x.target.closest('.posten')); s.textContent = A.preise.woher(A.preise.von(n)); A.meldung('Preis gespeichert.'); });
    zeig();
  });

  A.ansicht('quellen', 'mehr', (e) => {
    const L = (u, t) => `<a href="${u}" rel="noopener">${t}</a>`;
    e.innerHTML = `<div class="spalte"><a class="zurueck" href="#mehr">${ic.links}Mehr</a><h1>Quellen und Lizenzen</h1>
      <p>Diese App ist ein <b>inoffizielles Fan-Projekt</b> und steht in keiner Verbindung zu Grinding Gear Games. Path of Exile 2, alle Spieltexte und Bilder gehören Grinding Gear Games.</p>
      <h2>Daten</h2><ul class="wliste">
        <li><b>Spieldaten und deutsche Texte</b>, Version ${D.craft.version}: ${L('https://github.com/repoe-fork/poe2', 'repoe-fork/poe2')}</li>
        <li><b>Mod-Chancen und garantierte Mods</b>: Schätzwerte von ${L('https://poe2db.tw', 'PoE2DB')}, aufbereitet von ${L('https://github.com/thirstyfishx/affixsmith', 'affixsmith')}. Lizenz ${L('https://creativecommons.org/licenses/by-nc-sa/3.0/deed.de', 'CC BY-NC-SA 3.0')}: nicht für kommerzielle Zwecke.</li>
        <li><b>Unikate, Such-Kennungen für den Handel</b>: ${L('https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2', 'Path of Building Community')}, MIT-Lizenz</li>
        <li><b>Preise</b>, Stand ${A.preise.standGenau}: ${L('https://poe.ninja/poe2/economy', 'poe.ninja')} und der Währungstausch des Spiels</li>
        <li><b>Schriften</b>: Marcellus und Alegreya Sans, SIL Open Font License</li></ul>
      <h2>Selbst gerechnet</h2><p>Planer, Simulator und Begleitung sind für diese App geschrieben und rechnen ganz auf deinem Gerät.</p><p><a href="#wissen">Unter „Grundlagen“ steht, wie die App rechnet.</a></p></div>`;
  });

  A.tippt(el(), {
    setz(z) { const v = z.dataset.v; A.setze(z.dataset.k, z.dataset.k === 'klick' ? +v : v); A.zeige(); },
    eigene(z) { nurEigene = !!z.dataset.v; A.zeige(); },
    leere() { A.preise.leere(); A.zeige(); A.meldung('Alle Preise zurückgesetzt.'); },
    frag() { $('#loeschen').innerHTML = `<p><b>Wirklich alles löschen?</b> Gemerkte Gegenstände, Haken und eigene Preise sind dann weg${W.POE2S.gesichert() ? ', auf allen Geräten' : ''}.</p><div class="knoepfe"><button class="knopf gefahr" data-tu="loesche">Ja, löschen</button><button class="knopf" data-tu="behalte">Behalten</button></div>`; },
    behalte() { A.zeige(); },
    async loesche() {
      $('#loeschen').innerHTML = '<progress aria-label="Ich lösche"></progress>';
      try { await W.POE2S.leere(); } catch (e) { if (A.jetzt() === 'mehr') A.zeige(); A.meldung('Das geht gerade nicht. Versuch es gleich noch einmal.'); return; }
      W.POE2M.gesehen(); A.gehe('craften'); A.meldung('Alles gelöscht.');
    },
    waehrung(z) { W.POE2N.zeigeWaehrung(z.dataset.n); },
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
