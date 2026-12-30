# PoE2 Forge

Web-App für **Path of Exile 2** (Datenstand Version 1.0.1). Du wählst den Gegenstand, den du haben willst, und die App sagt dir
Schritt für Schritt, wie du ihn am günstigsten herstellst. Dazu gibt es ein Nachschlagewerk für fast alles rund ums Craften.
Die App spricht Englisch, mit denselben Namen wie das Spiel. Suche, Wunschfeld und eingefügte Gegenstände verstehen auch Deutsch.
Läuft im Browser, auch ohne Internet, ohne Anmeldung. Gespeichert wird nur auf dem eigenen Gerät. Auf der privaten Seite bei Claude
liegt der eigene Stand zusätzlich dort, nur für einen selbst lesbar, und ist auf Handy und PC gleich.

Inoffizielles Fan-Projekt, nicht mit Grinding Gear Games verbunden. Woher die Daten kommen, steht in [LIZENZEN.md](LIZENZEN.md).

## Was die App kann

- **Craften:** Gegenstandsart und Basis wählen, Itemlevel einstellen, Wunsch-Mods mit Stufe antippen (oder eine der fertigen
  Vorlagen nehmen, oder den Wunsch als Satz eintippen). Die App berechnet den günstigsten Weg: Kosten im Schnitt und im Pechfall, wie oft das eigene Budget reicht,
  Zahl der Basen, Anleitung für jeden Zwischenstand, Einkaufsliste. Einzelne Währungen lassen sich ausschließen, „Adjust the plan“ zeigt, was billiger geht.
  Fertige Suchen für die offizielle Handelsseite zeigen, ob Kaufen billiger wäre.
- **Begleiten:** Die App nennt immer genau den nächsten Schritt. Du tippst an, was im Spiel herausgekommen ist, und bekommst den
  nächsten. Geht etwas schief, steht dort auch, ob sich Weitermachen lohnt. Ein angefangener Gegenstand lässt sich eintragen.
- **Gegenstand prüfen:** Den im Spiel kopierten Text einfügen (Strg + Alt + C, deutsch oder englisch). Die App zeigt zu jedem Mod
  Stufe und Wurf, was noch frei ist, Schaden pro Sekunde und Summe der Widerstände, sagt, welche Builds so etwas suchen, sucht
  ähnliche im Handel und rechnet auf Wunsch von genau diesem Gegenstand aus weiter.
  Auf der privaten Seite bei Claude geht auch ein Foto.
- **My gear:** Getragene Items als Text oder Foto merken. Die App zählt Widerstände, Leben und mehr zusammen, sagt, wie sich die
  Widerstände billig füllen lassen (Runen, freie Suffixe) und welches Teil der eigene Build als Erstes ersetzen sollte. Die
  Item-Prüfung vergleicht jeden neuen Fund mit dem, was man trägt.
- **Stash search:** Fertige Suchtexte zum Kopieren. Ins Suchfeld der Truhe oder eines Händlers eingefügt, leuchtet im Spiel auf, was
  passt: die Ausrüstung für den eigenen Build, gute Funde, ungefährliche Karten oder beim Craften das Item, sobald der richtige Mod
  drauf ist. Eigene Suchtexte lassen sich zusammenstellen und merken.
- **Nachschlagen:** Mods mit allen Stufen und Chancen, Basen, Währungen, Essenzen, Omen, Knochen, Runen, Unikate, Gemmen, Passive
  mit Salbungen, Spielbegriffe, Rezepte und Grundlagen. Mit Preisen für Währungen, Runen, Unikate und besondere Gemmen.
  Die Rezepte zeigen, was sich heute an der Werkbank mit Gewinn zusammenlegen lässt und an wie vielen der letzten Tage es sich lohnte.
  Eine Suche über alles, deutsch und englisch.
- **Karte:** Passivbaum, alle Aszendenzen, Atlasbaum und Genesis-Baum zum Zoomen. Suchen nach Name oder Wirkung, den kürzesten Weg
  zu einem Passiven nehmen und wieder zurückgeben, Punkte und Summe aller Werte ansehen. Je Klasse bleibt ein eigener Baum gespeichert.
- **Builds:** Rangliste der besten Builds aus den Noten bekannter Ranglisten, was sich geändert hat, was am meisten gespielt wird. Zu
  jedem Build Gemmen, Passivbaum mit Regler für das eigene Level, Unikate mit Preis und Ausrüstung, die man direkt craften kann, mit
  Kosten in drei Ausbaustufen (Basic, Strong, Top). Beim eigenen Build lässt sich abhaken, was schon da ist. Er steht auf der
  Startseite mit dem billigsten Teil, das noch fehlt, und meldet sich dort, wenn er schlechter wird.
- **Kampagne:** Alle dauerhaften Belohnungen (Waffenset-Punkte, Wille, Widerstände, Aszendenz, Werkbänke) zum Abhaken, für mehrere
  Charaktere, mit Gebiet, Boss und Schritten.
- **Üben:** Simulator mit allen Währungen und den echten Regeln, mit Rückgängig-Knopf. Kostet nichts.
- **Ask Claude:** Fragen in eigenen Worten, auch auf Deutsch. Claude schlägt in den Daten der App nach, lässt echte Pläne ausrechnen
  (mit einem Tipp zu öffnen) und kennt den eigenen Build und die Seite, von der aus gefragt wird. Nur auf der privaten Seite bei Claude.
- **Mehr:** Was ist neu, Preisverlauf und wer teurer oder billiger wurde, eigene Preise eintragen, billiger oder schneller Weg.

## Was man wissen muss

- Das Spiel verrät die Chancen der Mods nicht. Die App benutzt Schätzwerte der Community (PoE2DB). Preise sind Richtwerte und
  unter „More → Adjust prices“ änderbar. Alle Annahmen stehen in [quellen/REGELN.md](quellen/REGELN.md).
- Äxte, Klauen und Flegel fehlen beim Craften, weil es sie im Spiel noch nicht gibt.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `regeln.js` | alle Crafting-Regeln, auch für den Simulator |
| `planer.js`, `rechner.js` | sucht den besten Weg (läuft im Hintergrund) |
| `anleitung.js`, `texte.js` | macht daraus verständliche Schritte, Grundlagen-Artikel, Vorlagen |
| `kern.js`, `gemeinsam.js` | Speicher, Preise, Bilder, Fenster, Auswahllisten |
| `ablage.js` | gleicht den Speicher auf der privaten Seite mit Claude ab |
| `handel.js` | baut Adressen für die offizielle Handelsseite, fragt sie nie selbst ab |
| `leser.js` | macht aus dem kopierten Text eines Gegenstands wieder Mods |
| `werte.js` | berechnet Schaden pro Sekunde, Verteidigung, Summen und Widerstände und vergleicht zwei Gegenstände |
| `wunsch.js` | macht aus einem Satz wie „ring with life and fire resistance“ Basis und Wunsch-Mods, deutsch oder englisch |
| `craften.js`, `einlesen.js`, `begleiter.js`, `nachschlagen.js`, `kampagne.js`, `ueben.js`, `mehr.js`, `markt.js` | die Bereiche der App |
| `ausruestung.js` | „My gear“: getragene Items, Summen, was fehlt, Vergleich mit neuen Funden |
| `suchtext.js`, `truhe.js` | macht aus Wunsch-Mods Suchtexte fürs Spiel (höchstens 250 Zeichen); Seite „Stash search“ und Kopieren |
| `baumwerk.js`, `karte.js` | Wege und Punkte auf den Bäumen berechnen; Bäume zeichnen, suchen, planen |
| `buildwerk.js`, `builds.js` | Rangliste, Passivbaum und Ausbaustufen der Ausrüstung zu jedem Build berechnen; die Seiten dazu |
| `fragen.js` | „Ask Claude“: das Gespräch und die Werkzeuge, mit denen Claude in der App nachschlägt und rechnet |
| `daten/`, `bilder/` | fertig gebaute Daten, nicht von Hand ändern |
| `sw.js` | macht die App offline nutzbar |

## Nach einer Änderung

```bash
node poe2/quellen/version_setzen.js        # sonst bemerken Handys die neue Fassung nicht
node --test poe2/quellen/test_*.js         # Regeln, Texte, Planer, alle Gegenstandsarten, Oberfläche, Sichern bei Claude
```

Die Tests im Browser brauchen Playwright mit Chromium und werden sonst übersprungen. `ARTEN=alle` prüft darin jede Gegenstandsart.

## Auf den neuesten Stand bringen

```bash
node poe2/quellen/aktualisieren.js /tmp/poe2-quellen   # Spieldaten, Bilder, Preise, danach alle Tests
```

Eine geplante Aufgabe macht das regelmäßig, der genaue Ablauf steht in [quellen/AKTUALISIEREN.md](quellen/AKTUALISIEREN.md).
Die Builds pflegt `quellen/builds_pflegen.js`, ohne Angaben zeigt es die Rangliste und welche Quellen an der Reihe sind.
Nur Preise: `node poe2/quellen/preise_holen.js` (mit `--zeigen` nur ansehen). Preise, die in keiner Liste stehen, kommen aus
`quellen/preise_hand.js`. Das App-Symbol kommt aus `symbol.svg` (`quellen/symbol_bauen.js`).
