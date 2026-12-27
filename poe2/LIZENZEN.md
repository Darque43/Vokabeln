# Quellen und Lizenzen der PoE2 Schmiede

**Inoffizielles Fan-Projekt.** Nicht mit Grinding Gear Games verbunden, nicht von ihnen geprüft oder unterstützt.
Path of Exile und Path of Exile 2 sind Marken von Grinding Gear Games.

Die App ist kostenlos, ohne Werbung und **nicht kommerziell**. Das muss auch so bleiben: Ein Teil der Daten darf nur so
benutzt werden (siehe erste Zeile der Tabelle).

| Teil | Herkunft | Lizenz |
| --- | --- | --- |
| Mod-Gewichte, garantierte Mods von Essenzen/Legierungen/Emotionen, Runenformen: `daten/craft.js`, `daten/passive.js`, `daten/rezepte.js` | [PoE2DB](https://poe2db.tw/us/), als Datei zusammengestellt von [AffixSmith](https://github.com/ThirstyFishX/affixsmith) | [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/deed.de) |
| Spieltexte (Deutsch und Englisch), Mods, Basen, Gemmen, Passive: alle Dateien in `daten/` außer `preise.js` | © Grinding Gear Games, aus den Spieldateien ausgelesen von [RePoE-fork](https://github.com/repoe-fork/poe2) | Rechte bei Grinding Gear Games |
| Gegenstands- und Gemmenbilder: `bilder/*.webp`, `quellen/bilder_dazu/` | © Grinding Gear Games, ebenfalls über RePoE-fork; 68 Bilder, die dort fehlen, über [Poe2Crafting](https://github.com/MarioKoestl/Poe2Crafting) | Rechte bei Grinding Gear Games |
| Zeilen der Unikate, empfohlene Gemmen, Such-Kennungen der Handelsseite: `daten/unikate.js`, `daten/gemmen.js`, `daten/handel.js` | [Path of Building (PoE2)](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2) | MIT, Text unten |
| Preise: `daten/preise.js`, `daten/verlauf.js` | [poe.ninja](https://poe.ninja/poe2/economy) und der Währungstausch des Spiels, abgerufen über die öffentlichen Preislisten von [poe2-prices](https://github.com/reyfrankie4-maker/poe2-prices) und [poe2_htc](https://github.com/Dboire9/poe2_htc); einzelne ältere Preise von Hand (`quellen/preise_hand.js`) | nur die Preisangaben selbst, kein Programmcode |
| Schriften Marcellus (© 2012 Brian J. Bonislawsky DBA Astigmatic) und Alegreya Sans (© 2013 The Alegreya Sans Project Authors): `schrift/*.woff2` | [Marcellus](https://fonts.google.com/specimen/Marcellus), [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) | SIL Open Font License 1.1, Text in `schrift/OFL.txt` |
| Programm (`*.html`, `*.js`, `*.css` in diesem Ordner), Wegweiser-Texte, App-Symbol | eigens für diese App geschrieben und gezeichnet | wie der Rest des Projekts |

**Änderungen an den PoE2DB-Daten:** nur benötigte Felder behalten, über die Mod-Kennungen mit deutschen Spieltexten
verknüpft, in eine kürzere Form gebracht. Fehlende Gewichte sind als Schätzung gekennzeichnet (negative Zahl).
Die drei oben genannten Dateien stehen deshalb ebenfalls unter CC BY-NC-SA 3.0: Nennung der Quelle, keine kommerzielle
Nutzung, geänderte Fassungen nur unter derselben Lizenz.

**Kampagne** (`daten/kampagne.js`, `quellen/kampagne.py`): selbst geschrieben. Namen und Bilder aus den Spieldaten (© Grinding Gear
Games), Orte und Werte abgeglichen mit PoE2DB, PoExile, ConquestCapped, PoE2Box, Outputlag, games.gg und PoE2 Atlas (Dezember 2026).

Nur zum Vergleichen und Nachprüfen benutzt, kein Programmcode übernommen: Craft of Exile, POE2_HTC, poe2brain, Craftbench.

## MIT-Lizenztexte

**AffixSmith** – Copyright (c) 2026 ThirstyFishX and the Affixsmith contributors
**Path of Building Community** – Copyright (c) 2016 David Gowor

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
> documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
> rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
> persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
> Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
> WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
> COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
> OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
