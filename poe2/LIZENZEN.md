# Sources and licences of PoE2 Forge

**Unofficial fan project.** Not affiliated with Grinding Gear Games, not reviewed or endorsed by them.
Path of Exile and Path of Exile 2 are trademarks of Grinding Gear Games.

The app is free, has no ads and is **not commercial**. It has to stay that way: part of the data may only be used like that
(see the first row of the table).

| Part | Origin | Licence |
| --- | --- | --- |
| Mod weights, guaranteed mods of essences, alloys and emotions, rune shapes: `daten/craft.js`, `daten/passive.js`, `daten/rezepte.js` | [PoE2DB](https://poe2db.tw/us/), compiled into one file by [AffixSmith](https://github.com/ThirstyFishX/affixsmith) | [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/) |
| Game texts, mods, bases, gems, passives, trees: all files in `daten/` except `preise.js` | © Grinding Gear Games, read from the game files by [RePoE-fork](https://github.com/repoe-fork/poe2) | All rights with Grinding Gear Games |
| Item and gem images: `bilder/*.webp`, `quellen/bilder_dazu/` | © Grinding Gear Games, also via RePoE-fork; 68 images that are missing there via [Poe2Crafting](https://github.com/MarioKoestl/Poe2Crafting) | All rights with Grinding Gear Games |
| Lines of the uniques, recommended supports, search ids of the trade site, details of the trees: `daten/unikate.js`, `daten/gemmen.js`, `daten/handel.js`, `daten/baum.js` | [Path of Building (PoE2)](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2) | MIT, text below |
| Prices: `daten/preise.js`, `daten/verlauf.js` | [poe.ninja](https://poe.ninja/poe2/economy) and the in-game currency exchange, fetched from the public price lists of [poe2-prices](https://github.com/reyfrankie4-maker/poe2-prices) and [poe2_htc](https://github.com/Dboire9/poe2_htc); a few older prices by hand (`quellen/preise_hand.js`) | only the prices themselves, no program code |
| Fonts Marcellus (© 2012 Brian J. Bonislawsky DBA Astigmatic) and Alegreya Sans (© 2013 The Alegreya Sans Project Authors): `schrift/*.woff2` | [Marcellus](https://fonts.google.com/specimen/Marcellus), [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) | SIL Open Font License 1.1, text in `schrift/OFL.txt` |
| Program (`*.html`, `*.js`, `*.css` in this folder), guide texts, app icon | written and drawn for this app | same as the rest of the project |

**Changes to the PoE2DB data:** only the fields needed were kept, linked to the game texts by mod id and brought into a shorter
form. Missing weights are marked as estimates (negative number). The three files named above are therefore under CC BY-NC-SA 3.0
as well: name the source, no commercial use, changed versions only under the same licence.

**Campaign** (`daten/kampagne.js`, `quellen/kampagne.py`): written for this app. Names and images from the game data (© Grinding Gear
Games), places and values checked against PoE2DB, PoExile, ConquestCapped, PoE2Box, Outputlag, games.gg and PoE2 Atlas (December 2026).

**Builds** (`daten/builds.js`): written for this app, in its own words. The grades are the tiers that public tier lists give (Maxroll,
RaidDex, RankedBoost, PaceStat, Game8, Blazing Boost, MetaRoad, Mobalytics, ARPG Meta, Overgear, PoE2 Guide, CFNBoost, MGN); each one
is named with a link in the app, and every build links to its full guides. No texts or images were taken from them.

Only used for comparing and checking, no program code taken: Craft of Exile, POE2_HTC, poe2brain, Craftbench.

## MIT licence texts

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
