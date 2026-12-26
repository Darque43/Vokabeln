# Crafting-Regeln, nach denen die App rechnet (Stand Spielversion 1.0.1)

Umgesetzt in `../regeln.js`. Hier steht, was belegt ist, was geschätzt ist und was die App bewusst vereinfacht.

## Sicher (aus den Spieldateien oder den Währungstexten)

- Zwei Mods mit derselben Gruppe können nicht zusammen auf einem Gegenstand sein.
- Ein Mod kann nur kommen, wenn sein Modlevel höchstens so hoch wie das Itemlevel ist und auf seiner Seite ein Platz frei ist.
- Plätze: magisch 1 Präfix + 1 Suffix, selten 3 + 3, seltene Juwelen 2 + 2. Einzelne Basen ändern das (steht im impliziten Mod).
- Fläschchen, Talismane (Charms) und Münzen werden höchstens magisch.
- Mindest-Modlevel: Transmutation/Mehrung größer 44, perfekt 70; König/Erhabenheit/Chaos größer 35, perfekt 50. Es bleiben
  alle Mods ab diesem Level **und** die höchste mögliche Stufe jeder Mod-Art.
- Alchemie: vier zufällige Mods. Chaos: ein zufälliger Mod geht, ein zufälliger kommt. Annullierung: ein zufälliger geht.
- Omen lenken die Seite (Präfix/Suffix), die Anzahl (größere Erhabenheit: zwei Mods) oder das Ziel (Schnitzen: der Mod mit
  dem niedrigsten Modlevel).
- Essenzen gering/normal/größer: magisch → selten plus ein garantierter Mod, vorhandene Mods bleiben. Perfekte und verderbte
  Essenzen sowie Legierungen: seltener Gegenstand, ein zufälliger Mod wird durch den garantierten ersetzt.
- Nur **ein** hergestellter Mod (Essenz, Legierung, Emotion) je Gegenstand.
- Entweihung: seltener Gegenstand, verdeckter Mod, Auswahl aus drei Vorschlägen am Seelenbrunnen, höchstens ein entweihter Mod.
  Angenagte Gebeine bis Itemlevel 64, uralte mit Mindest-Modlevel 40. Lord-Omen nur bei Waffen, Köchern und Schmuck.
- Sphäre der Brüchigkeit: mindestens vier Mods, die brüchig werden können (entweihte zählen nicht), einer davon wird zufällig
  fest. Brüchige Mods ändern sich nie mehr.

## Von der Community bestätigt

- Schmiedespuren an der Schmiedebank ersetzen ausgesuchte Mods durch neue brüchige auf **derselben** Seite; geht nur einmal je
  Gegenstand und nicht, wenn schon ein brüchiger Mod drauf ist.
- Vaal-Sphäre: vier etwa gleich wahrscheinliche Ausgänge (nichts, 1–3 Mods getauscht, Verderbnis-Verzauberung, Fassung).

## Geschätzt

- **Mod-Gewichte** gibt das Spiel nicht an. Die App benutzt die Werte von PoE2DB. Ein Vergleich mit Craft of Exile ergab: bei
  Rüstungen gleich, bei den meisten Waffen und Schmuck höchstens etwa 4 % Abstand, bei Schwertern, Äxten, Klauen, Flegeln,
  Zauberstäben, Stäben, Fallen und manchen Schilden 8–17 %.
- Für Juwelen, Fläschchen, Talismane, Wegsteine, Tafeln und Relikte sind keine Gewichte bekannt: Dort gilt jede Stufe als gleich
  wahrscheinlich (in den Daten als negative Zahl, in der App mit „geschätzt“ markiert).
- Am Seelenbrunnen ist jeder Vorschlag mit **18 %** ein Mod, den es nur durch Entweihung gibt.
- Mods, die erst mit einer Themen-Rune möglich sind, bekommen das mittlere Gewicht des Gegenstands.
- Heiligung: Faktor gleichverteilt zwischen 78 % und 122 %.

## Nicht geklärt – die App rechnet vorsichtig

- Ob eine perfekte Essenz einen Mod derselben Gruppe ersetzen darf: Die App nimmt an, dass es nicht geht.
- Ob eine Essenz einen Mod über dem Itemlevel geben kann: Die App warnt nur.
- Wie stark Katalysatoren mit dem Omen der katalysierenden Erhabenheit wirken: wird nicht gerechnet.

## So rechnet der Planer (`../planer.js`)

1. Ein Gegenstand wird auf das Wesentliche verkleinert: jeder Wunsch-Mod *fehlt / ist da / zu niedrige Stufe*, Zahl der
   fremden Präfixe und Suffixe, hergestellter, entweihter und brüchiger Mod.
2. Für jeden Zustand wird die im Schnitt günstigste nächste Währung berechnet (Markow-Entscheidungsprozess mit „weg damit,
   neue Basis“ als Ausweg).
3. Danach spielt der Simulator aus `regeln.js` den fertigen Plan bis zu einige tausend Mal mit **allen** echten Mods durch.
   **Die angezeigten Kosten stammen aus dieser Probe.** Sie liegen 0–15 % neben der verkleinerten Rechnung aus Schritt 2.

Nicht mehr erhältliche Omen (seit 0.4/1.0) schlägt der Planer nie vor.
