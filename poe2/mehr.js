/* PoE2 Forge – Mehr: Preise, Einstellungen, Quellen. */
(function (W) {
  'use strict';
  const A = W.APP, D = W.POE2D, { $, esc, ic, nm, geld, norm, worte } = A;
  const el = () => $('#v-mehr');

  A.ansicht('mehr', 'mehr', (e) => {
    const n = Object.keys(A.preise.eigene()).length, seg = (name, titel, werte, jetzt) => `<fieldset class="wahlfeld"><legend>${titel}</legend><div class="seg">${werte.map(([v, t]) => `<button data-tu="setz" data-k="${name}" data-v="${v}" aria-pressed="${String(jetzt) === String(v)}">${t}</button>`).join('')}</div></fieldset>`;
    e.innerHTML = `<div class="spalte"><h1>More</h1>
      <div class="liste bereiche"><a class="zeile" href="#neues"><span class="bbild">${ic.neu}</span><span class="zt"><b>What's new</b><small>Price history and changes, prices from ${A.preise.standGenau}</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#preise"><span class="bbild">${A.wBild('Exalted Orb', 40)}</span><span class="zt"><b>Adjust prices</b><small>${n ? `${n} own ${n === 1 ? 'price' : 'prices'}` : `Market prices from ${A.preise.stand}`}, 1 div = ${A.nf(A.preise.divine(), 0)} ex</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#ausruestung"><span class="bbild">${ic.ruestung}</span><span class="zt"><b>My gear</b><small>What you wear, what is missing and what to replace first</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#truhe"><span class="bbild">${ic.leuchte}</span><span class="zt"><b>Stash search</b><small>Texts to copy that light up the good items in your stash</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#wissen"><span class="bbild">${ic.info}</span><span class="zt"><b>Basics</b><small>Crafting made simple</small></span><i class="pf">${ic.rechts}</i></a>
      <a class="zeile" href="#quellen"><span class="bbild">${ic.buch}</span><span class="zt"><b>Sources and licences</b><small>Where the data comes from</small></span><i class="pf">${ic.rechts}</i></a></div>
      <h2>Settings</h2>
      ${seg('klick', 'What matters most in a plan', A.KLICK, A.einst.klick)}<p class="klein">“Few clicks” prefers a more expensive currency if that saves a lot of clicking.</p>
      <h2>Your data</h2><p id="ablage">${esc(W.POE2S.text())}</p><div id="loeschen"><button class="knopf" data-tu="frag">${ic.weg}Delete everything</button></div>
      <p class="klein">Game data: version ${D.craft.version.split('.').slice(0, 3).join('.')}, ${A.datum(D.craft.stand)}. Unofficial fan project, not affiliated with Grinding Gear Games.</p></div>`;
  });

  let suche = '', nurEigene = false;
  A.ansicht('preise', 'mehr', (e) => {
    e.innerHTML = `<div class="spalte"><a class="zurueck" href="#mehr">${ic.links}More</a><h1>Prices</h1><p class="unter">All prices are in Exalted Orbs (ex). The more exact they are, the better the plan.</p>
      <div class="iform"><div class="feld"><label for="p-div">1 Divine Orb costs</label><span class="mitex"><input id="p-div" type="text" inputmode="decimal" value="${A.nf(A.preise.divine(), 1)}"><i>ex</i></span></div></div>
      <label class="suchfeld">${ic.lupe}<input id="p-suche" type="search" placeholder="Search currency" autocomplete="off" value="${esc(suche)}"></label>
      <div class="chips"><button data-tu="eigene" data-v="" aria-pressed="${!nurEigene}">All</button><button data-tu="eigene" data-v="1" aria-pressed="${nurEigene}">Only my own</button></div><div class="liste" id="p-liste"></div>
      ${Object.keys(A.preise.eigene()).length ? `<button class="knopf" data-tu="leere">${ic.neu}Reset all to market prices</button>` : ''}<p class="klein">Prices from poe.ninja, league “${esc(A.preise.liga)}”, ${A.preise.standGenau}. “Rough estimate” means: no price is known for this currency, only a typical value for its kind.</p></div>`;
    const WICHTIG = ['grund', 'omen', 'essenz', 'legierung', 'gebein', 'fluss', 'spur', 'emotion', 'qualitaet', 'fassung', 'verderbnis', 'verisium'];
    const alle = D.waehrung.liste.filter((x) => WICHTIG.includes(x[2]) && !x[8]).sort((a, b) => WICHTIG.indexOf(a[2]) - WICHTIG.indexOf(b[2]));
    const zeig = () => {
      const w = worte(suche), l = alle.filter((x) => (!nurEigene || x[0] in A.preise.eigene()) && w.every((y) => norm(x[0] + ' ' + x[1]).includes(y)));
      const zeile = (x) => { const p = A.preise.von(x[0]); return `<div class="posten"><button class="zeile" data-tu="waehrung" data-n="${esc(x[0])}">${A.wBild(x[0], 36)}<span class="zt"><b>${esc(nm(x[0]))}</b><small>${A.preise.woher(p)}</small></span></button><span class="mitex"><input type="text" inputmode="decimal" data-preis="${esc(x[0])}" aria-label="Price ${esc(nm(x[0]))}" value="${A.nf(p.ex, 2)}"><i>ex</i></span></div>`; };
      if (l.length) A.liste($('#p-liste', e), l, zeile, 40); else $('#p-liste', e).innerHTML = `<p class="leerh">${nurEigene ? 'No prices of your own yet.' : 'Nothing found.'}</p>`;
    };
    $('#p-suche', e).addEventListener('input', (x) => { suche = x.target.value; zeig(); });
    $('#p-div', e).addEventListener('change', (x) => { const n = A.zahl(x.target.value); if (n > 0) { A.preise.setze('Divine Orb', n); A.meldung('Rate saved.'); } else x.target.value = A.nf(A.preise.divine(), 1); });
    $('#p-liste', e).addEventListener('change', (x) => { const n = x.target.dataset.preis; if (!n) return; const w = A.zahl(x.target.value); A.preise.setze(n, Number.isNaN(w) ? null : w); if (n === 'Divine Orb') $('#p-div', e).value = A.nf(A.preise.divine(), 1); x.target.value = A.nf(A.preise.ex(n), 2); const s = $('small', x.target.closest('.posten')); s.textContent = A.preise.woher(A.preise.von(n)); A.meldung('Price saved.'); });
    zeig();
  });

  A.ansicht('quellen', 'mehr', (e) => {
    const L = (u, t) => `<a href="${u}" rel="noopener">${t}</a>`;
    e.innerHTML = `<div class="spalte"><a class="zurueck" href="#mehr">${ic.links}More</a><h1>Sources and licences</h1>
      <p>This app is an <b>unofficial fan project</b> and is not affiliated with Grinding Gear Games. Path of Exile 2 and all game texts and images belong to Grinding Gear Games.</p>
      <h2>Data</h2><ul class="wliste">
        <li><b>Game data and texts</b>, version ${D.craft.version}: ${L('https://github.com/repoe-fork/poe2', 'repoe-fork/poe2')}</li>
        <li><b>Mod chances and guaranteed mods</b>: estimates from ${L('https://poe2db.tw', 'PoE2DB')}, prepared by ${L('https://github.com/thirstyfishx/affixsmith', 'affixsmith')}. Licence ${L('https://creativecommons.org/licenses/by-nc-sa/3.0/', 'CC BY-NC-SA 3.0')}: not for commercial use.</li>
        <li><b>Uniques, search ids for trading</b>: ${L('https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2', 'Path of Building Community')}, MIT licence</li>
        <li><b>Prices</b>, as of ${A.preise.standGenau}: ${L('https://poe.ninja/poe2/economy', 'poe.ninja')} and the in-game currency exchange</li>
        <li><b>Builds</b>: grades from public tier lists, all named with links under <a href="#builds">Builds</a>. The texts were written for this app.</li>
        <li><b>Fonts</b>: Marcellus and Alegreya Sans, SIL Open Font License</li></ul>
      <h2>Calculated by the app itself</h2><p>The planner, simulator and guide were written for this app and run entirely on your device.</p><p><a href="#wissen">“Basics” explains how the app calculates.</a></p></div>`;
  });

  A.tippt(el(), {
    setz(z) { const v = z.dataset.v; A.setze(z.dataset.k, z.dataset.k === 'klick' ? +v : v); A.zeige(); },
    eigene(z) { nurEigene = !!z.dataset.v; A.zeige(); },
    leere() { A.preise.leere(); A.zeige(); A.meldung('All prices reset.'); },
    frag() { $('#loeschen').innerHTML = `<p><b>Really delete everything?</b> Saved items, ticks and your own prices will be gone${W.POE2S.gesichert() ? ', on all devices' : ''}.</p><div class="knoepfe"><button class="knopf gefahr" data-tu="loesche">Yes, delete</button><button class="knopf" data-tu="behalte">Keep</button></div>`; },
    behalte() { A.zeige(); },
    async loesche() {
      $('#loeschen').innerHTML = '<progress aria-label="Deleting"></progress>';
      try { await W.POE2S.leere(); } catch (e) { if (A.jetzt() === 'mehr') A.zeige(); A.meldung('That does not work right now. Try again in a moment.'); return; }
      W.POE2M.gesehen(); A.gehe('craften'); A.meldung('Everything deleted.');
    },
    waehrung(z) { W.POE2N.zeigeWaehrung(z.dataset.n); },
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
