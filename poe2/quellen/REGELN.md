# Crafting-Regeln, nach denen die App rechnet (Stand Spielversion 1.0.1)

Umgesetzt in `../regeln.js`. Hier steht, was belegt ist, was geschätzt ist und was die App bewusst vereinfacht.

## Sicher (aus den Spieldateien oder den Währungstexten)

- Zwei Mods mit derselben Gruppe können nicht zusammen auf einem Gegenstand sein. Das gilt auch über die Seiten hinweg:
  Ein Suffix kann eine Essenz oder Legierung blockieren, die ein Präfix derselben Gruppe geben würde.
- Ein Mod kann nur kommen, wenn sein Modlevel höchstens so hoch wie das Itemlevel ist und auf seiner Seite ein Platz frei ist.
- Plätze: magisch 1 Präfix + 1 Suffix, selten 3 + 3, seltene Juwelen 2 + 2. Einzelne Basen ändern das (steht im impliziten Mod).
- Fläschchen, Phiolen und Münzen werden höchstens magisch.
- Mindest-Modlevel: Umwandlungs- und Aufwertungssphäre größer 44, perfekt 70; Hoheitliche, Erhabene und Chaossphäre größer
  35, perfekt 50. Es bleiben alle Mods ab diesem Level **und** die höchste mögliche Stufe jeder Mod-Art.
- Sphäre der Alchemie: vier zufällige Mods. Chaossphäre: ein zufälliger Mod geht, ein zufälliger kommt. Sphäre der
  Annullierung: ein zufälliger geht.
- Omen lenken die Seite (linksseitig = Präfix, rechtsseitig = Suffix), die Anzahl (große Erhabenheit: zwei Mods) oder das
  Ziel (Schnitzen: der Mod mit dem niedrigsten Modlevel).
- Essenzen gering/normal/größer: magisch → selten plus ein garantierter Mod, vorhandene Mods bleiben. Perfekte und verderbte
  Essenzen sowie Legierungen: seltener Gegenstand, ein zufälliger Mod wird durch den garantierten ersetzt.
- Nur **ein** hergestellter Mod (Essenz, Legierung, Emotion) je Gegenstand.
- Entweihung mit einem Knochen: seltener Gegenstand, verdeckter Mod, Auswahl aus drei Vorschlägen am Seelenbrunnen, höchstens
  ein entweihter Mod. Angenagte Knochen bis Itemlevel 64, uralte mit Mindest-Modlevel 40. Omen, die einen bestimmten Lord
  rufen, wirken nur bei Waffen, Köchern und Schmuck.
- Brüchige Sphäre: mindestens vier Mods, die brüchig werden können (entweihte zählen nicht), einer davon wird zufällig fest.
  Brüchige Mods ändern sich nie mehr.
- Flussmittel (loderndes, unterkühlendes, knisterndes): **ein** zufälliger passender Elementarwiderstand auf einem seltenen
  Gegenstand wird zum Widerstand des Flussmittels, in derselben Stufe (von oben gezählt). Doppelte Widerstände entstehen
  dabei nie. Das leere Flussmittel macht daraus Chaoswiderstand.
- Themen-Runen (zum Beispiel Thruds Macht) erlauben zusätzliche Mods, solange sie in einer Fassung stecken. Deshalb ist das
  Einsetzen der erste Schritt, wenn ein solcher Mod gewünscht ist.

## Von der Community bestätigt

- Schmiedespuren ersetzen an der Umschmiedewerkbank ausgesuchte Mods durch neue brüchige auf **derselben** Seite; das geht nur
  einmal je Gegenstand und nicht, wenn schon ein brüchiger Mod drauf ist. Jede Spur markiert **einen** Mod. Die einfachen gehen
  bis Itemlevel 64, große ziehen Mods ab Level 35, perfekte ab 50. Wer den entweihten Mod markiert, kann danach neu entweihen.
  Blutviolen ersetzen ein Suffix durch ein Blutmal.
- Seit 1.0 gibt es zwei Werkbänke, die leicht verwechselt werden. Die **Umschmiedewerkbank** (Reforging Bench, Akt 1, Varric) ist
  nur für Schmiedespuren und Blutviolen da. Die Rezepte „3 zu 1“ laufen an der **Forgemaster’s Bench** (Akt 3, Oswald), die vor
  1.0 Reforging Bench hieß.
- Vaalsphäre: vier etwa gleich wahrscheinliche Ausgänge (nichts, 1–3 Mods getauscht, Verderbnis-Verzauberung, Fassung).

## Geschätzt

- **Mod-Gewichte** gibt das Spiel nicht an. Die App benutzt die Werte von PoE2DB. Ein Vergleich mit Craft of Exile ergab: bei
  Rüstungen gleich, bei den meisten Waffen und Schmuck höchstens etwa 4 % Abstand, bei Schwertern, Äxten, Klauen, Flegeln,
  Zauberstäben, Stäben, Fallen und manchen Schilden 8–17 %.
- Für Juwelen, Fläschchen, Phiolen, Wegsteine, Tafeln und Relikte sind keine Gewichte bekannt: Dort gilt jede Stufe als gleich
  wahrscheinlich (in den Daten als negative Zahl, in der App mit „geschätzt“ markiert).
- Am Seelenbrunnen ist jeder Vorschlag mit **18 %** ein Mod, den es nur durch Entweihung gibt.
- Mods, die erst mit einer Themen-Rune möglich sind, bekommen das mittlere Gewicht des Gegenstands.
- Heiligung: Faktor gleichverteilt zwischen 78 % und 122 %.

## Nicht geklärt – die App rechnet vorsichtig

- Ob eine perfekte Essenz einen Mod derselben Gruppe ersetzen darf: Die App nimmt an, dass es nicht geht.
- Ob eine Essenz einen Mod über dem Itemlevel geben kann: Die App warnt nur.
- Ob ein umgewandelter Widerstand „hergestellt“ oder „entweiht“ bleibt: Die App nimmt an, dass die Kennzeichnung bleibt.
- Ob die Essenz des Risses (gibt einen brüchigen Mod) auf einem Gegenstand geht, der schon einen brüchigen Mod hat: Der
  Simulator lässt es zu, der Planer schlägt es nie vor.
- Wie stark Katalysatoren mit dem Omen der katalysierenden Erhabenheit wirken: wird nicht gerechnet.
- Ob Mods am Verisium-Amboss erhalten bleiben: Die App rät, dort zuerst zu schmieden und danach zu craften.

## Bewusst weggelassen

- **Äxte, Klauen und Flegel** stehen in den Spieldaten, sind in Version 1.0 aber noch nicht im Spiel. Beim Craften fehlen sie,
  beim Nachschlagen sind sie gekennzeichnet (`APP.NICHT_IM_SPIEL` in `../kern.js`).
- **Basen, die es nur als Unikat gibt** (zum Beispiel „Uralte Klinge“, alle runenveredelten Basen), fehlen in der Auswahl. Man
  erkennt sie an ihrer Kennung in den Spieldaten; `nur_unikat` in `daten_bauen.py` markiert sie.
- **Nicht mehr erhältliche Omen** schlägt der Planer nie vor: homogenisierende Erhabenheit und Krönung, Verderbtheit, links- und
  rechtsseitige Krönung und Alchemie, große Annullierung, erhörte Gebete und die vier Chaos-Omen aus Version 0.4.
- Schmiedespuren ohne bekannten Preis (für Juwelen) verplant die App nicht, denn ein Schätzwert wäre hier zu gewagt.

## So rechnet der Planer (`../planer.js`)

1. Ein Gegenstand wird auf das Wesentliche verkleinert: jeder Wunsch-Mod *fehlt / ist da / zu niedrige Stufe*, Zahl der
   fremden Präfixe und Suffixe, hergestellter, entweihter und brüchiger Mod. Brüchig kann ein Wunsch-Mod sein, ein fremder Mod
   je Seite, der noch Platz lässt, oder beides zugleich (nach dem Umschmieden). Mit mehr fremden brüchigen Mods gilt der
   Gegenstand als verloren.
2. Für jeden Zustand wird die im Schnitt günstigste nächste Währung berechnet (Markow-Entscheidungsprozess mit „weg damit,
   neue Basis“ als Ausweg). Jeder Handgriff zählt zusätzlich ein wenig (Einstellung „Der Plan soll“).
   Gelöst wird das mit Politik-Iteration: Plan wählen, seine Kosten **exakt** ausrechnen, verbessern, bis nichts mehr besser
   wird. Exakt heißt: Zustände, die sich gegenseitig erreichen, werden als Gruppe gemeinsam gelöst (Gauß, große Gruppen mit
   Gauß-Seidel bis zur Ruhe). Eine ungefähre Rechnung reicht nicht – sie hat Pläne geliefert, die sich im Kreis drehen.
   Aus demselben Grund tauschen Flussmittel zwei Wunsch-Widerstände nur in eine Richtung: hin zu dem, der schwerer zu bekommen ist.
3. Danach spielt der Simulator aus `regeln.js` den fertigen Plan bis zu einige tausend Mal mit **allen** echten Mods durch.
   **Die angezeigten Kosten stammen aus dieser Probe.** Sie liegen 0–15 % neben der verkleinerten Rechnung aus Schritt 2.
4. „Halbfertig kaufen“ vergleicht diese Kosten mit den Restkosten ab dem halbfertigen Gegenstand. Vorsichtshalber gilt der
   schlechtere von zwei Fällen: alle übrigen Plätze frei, oder auf allen, die man nicht braucht, sitzt ein störender Mod.
5. „Reicht in 9 von 10 Fällen“ nimmt von jeder Währung dasselbe Quantil des Verbrauchs und erhöht es so lange, bis in 90 % der
   Probeläufe wirklich alles zusammen gereicht hat.
