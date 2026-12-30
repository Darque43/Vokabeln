#!/usr/bin/env python3
"""Baut die Datendateien der App (poe2/daten/*.js) aus den freien Quellen.

Aufruf:  python3 -I daten_bauen.py REPOE AFFIXSMITH POB EXILEMCP ZIEL ICONLISTE
  REPOE       Ordner repoe-fork/poe2 (Spieldaten; die App zeigt Englisch, deutsche Namen und Mod-Texte dienen nur der Suche und dem Einlesen)
  AFFIXSMITH  Ordner thirstyfishx/affixsmith (Mod-Gewichte aus PoE2DB, CC BY-NC-SA 3.0)
  POB         Ordner PathOfBuildingCommunity/PathOfBuilding-PoE2 (Unikate, Kennungen der Handelsseite)
  EXILEMCP    Ordner grayslawson/exile-mcp (Liste der handelbaren Gegenstaende)
  ZIEL        poe2/daten
  ICONLISTE   JSON-Datei, die bilder_bauen.py danach liest
"""
import glob
import json
import os
import re
import sys
from collections import Counter, OrderedDict, defaultdict
from statistics import median

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import baum as baeume  # noqa: E402
import kampagne as kamp  # noqa: E402
from handel import Handelsliste  # noqa: E402
from spieltexte import Uebersetzung, ZeilenUebersetzer, einzeilig, lade, rein, schablone, zahl  # noqa: E402

REPOE, AFFIX, POB, MCP, ZIEL, ICONLISTE = sys.argv[1:7]
EN, DE = os.path.join(REPOE, 'data'), os.path.join(REPOE, 'data', 'German')

en_kw, de_kw = lade(f'{EN}/keywords.json'), lade(f'{DE}/keywords.json')
# [Attack] ohne Anzeige steht im Spiel fuer das Wort selbst, nicht fuer den Glossar-Titel ("Attacks").
en = lambda t: rein(t)
de = lambda t: rein(t)

en_items, de_items = lade(f'{EN}/base_items.json'), lade(f'{DE}/base_items.json')
en_mods, de_mods = lade(f'{EN}/mods.json'), lade(f'{DE}/mods.json')
de_klassen, en_klassen = lade(f'{DE}/item_classes.json'), lade(f'{EN}/item_classes.json')
cd = lade(f'{AFFIX}/data/craft-data.json')
# Der Katalog heisst nach der Spielversion, die neueste zaehlt
katalog = lade(max(glob.glob(f'{glob.escape(MCP)}/data/live-catalog-*.json'), key=lambda p: [int(x) for x in re.findall(r'\d+', os.path.basename(p))]))['categories']

nach_name = defaultdict(list)
for pfad, it in en_items.items():
    nach_name[it['name']].append(pfad)


def item_pfad(name, klasse=None, bild=None):
    """Den besten Eintrag fuer einen Namen waehlen: veroeffentlicht, richtige Klasse, gleiches Bild."""
    kand = nach_name.get(name) or []
    if klasse:
        kand = [p for p in kand if en_items[p]['item_class'] == klasse] or kand

    def wert(p):
        it = en_items[p]
        art = (it['visual_identity'].get('dds_file') or '')
        return (it['release_state'] == 'released', bool(bild) and bild in art, -len(p))
    return max(kand, key=wert) if kand else None


# ---------------------------------------------------------------- Bilder
BILDPFAD = {}  # Pfade in den Spieldaten schwanken in Gross-/Kleinschreibung
for ordner, _, dateien in os.walk(os.path.join(EN, 'Art')):
    for d in dateien:
        if d.endswith('.webp'):
            r = os.path.relpath(os.path.join(ordner, d), EN)
            BILDPFAD.setdefault(r.lower(), r)
# Was dem Export fehlt, liegt mit demselben Pfad in quellen/bilder_dazu (in der Liste mit + davor)
DAZU = os.path.join(HIER, 'bilder_dazu')
for ordner, _, dateien in os.walk(DAZU):
    for d in dateien:
        if d.endswith('.webp'):
            r = os.path.relpath(os.path.join(ordner, d), DAZU)
            BILDPFAD.setdefault(r.lower(), '+' + r)
OHNE_BILD = set()


class Bilder:
    def __init__(self, name):
        self.name, self.liste, self.idx = name, [], {}

    def __call__(self, dds):
        if not dds:
            return -1
        p = BILDPFAD.get(dds.replace('.dds', '.webp').lower())
        if not p:
            OHNE_BILD.add(f'{self.name}\t{dds}')
            return -1
        if p not in self.idx:
            self.idx[p] = len(self.liste)
            self.liste.append(p)
        return self.idx[p]


B = {n: Bilder(n) for n in ('basen', 'waehrung', 'unikate', 'gemmen', 'kampagne')}


def bild_von(pfad, sammlung):
    return B[sammlung](en_items[pfad]['visual_identity'].get('dds_file')) if pfad else -1


# ---------------------------------------------------------------- Mods
KAT = [
    # (Schluessel, Tags/Woerter) - der erste Treffer zaehlt
    ('gemme', lambda t, x: 'gem' in t or 'level of all' in x or 'level of all' in x),
    ('leben', lambda t, x: 'life' in t and 'defences' not in t or 'maximum life' in x and 'armour' not in x),
    ('widerstand', lambda t, x: 'resistance' in t or 'resistance' in x),
    ('verteidigung', lambda t, x: bool({'defences', 'armour', 'evasion', 'energy_shield', 'runic_ward', 'ward', 'block'} & t) or 'block' in x or 'ward' in x),
    ('mana', lambda t, x: 'mana' in t),
    ('attribut', lambda t, x: 'attribute' in t),
    ('kreatur', lambda t, x: 'minion' in t or 'minion' in x or 'allies' in x),
    ('tempo', lambda t, x: 'speed' in t or 'speed' in x),
    ('krit', lambda t, x: 'critical' in t or 'critical' in x),
    ('phys', lambda t, x: 'physical' in t),
    ('feuer', lambda t, x: 'fire' in t),
    ('kaelte', lambda t, x: 'cold' in t),
    ('blitz', lambda t, x: 'lightning' in t),
    ('chaos', lambda t, x: 'chaos' in t),
    ('schaden', lambda t, x: 'damage' in t or 'damage' in x or 'accuracy' in x),
]


def kategorie(m):
    t, x = set(m['tags']), m['x'].lower()
    for k, f in KAT:
        if f(t, x):
            return k
    return 'sonst'


tags, gruppen, fam = {}, {}, {}
fam_liste = []


def nummer(d, k):
    if k not in d:
        d[k] = len(d)
    return d[k]


def de_text(mid, ersatz):
    g = de_mods.get(mid)
    return de(g['text']) if g and g.get('text') else ersatz


mods_aus = []
for m in cd['mods']:
    dt = de_text(m['id'], None)
    et = '\n'.join(z.strip() for z in m['x'].split('\n')).strip()
    if 'Utility Flask' in et:  # Platzhalter im Spiel: steht fuer eines von mehreren Hilfsflaeschchen
        et, dt = 'Legacy of a Utility Flask (one of several)', 'Vermächtnis eines Hilfsfläschchens (eines von mehreren)'
    stat_ids = tuple(s[0] for s in m['s'])
    fk = (m['t'], tuple(sorted(m['g'])), stat_ids)
    if fk not in fam:
        fam[fk] = len(fam)
        fam_liste.append({'art': m['t'] or '', 'kat': kategorie(m), 'l': -1})
    f = fam_liste[fam[fk]]
    if m['l'] >= f['l']:
        f.update(l=m['l'], en=schablone(et)[0], de=schablone(dt or et)[0], kat=kategorie(m))
    g = de_mods.get(m['id'])
    mods_aus.append([m['id'], m['t'] or '', m['l'], [nummer(gruppen, x) for x in m['g']], [nummer(tags, x) for x in m['tags']],
                     fam[fk], m['n'], de(g['name']) if g else m['n'], et, dt or et])


def glatt(s):
    # "+#–#" und "(#-#)" sind durch die Zahlensuche schon "#"; doppelte Leerzeichen weg
    return re.sub(r' +', ' ', s)


# ---------------------------------------------------------------- Kennungen fuer die Handelsseite
handel = {'fam': Handelsliste(f'{POB}/src/Data/TradeSiteStats.lua').familien(
    [m[8] for m in mods_aus], [m[5] for m in mods_aus], len(fam_liste), [[s[0] for s in m['s']] for m in cd['mods']],
    {i: e for d in ('sanctum_relic_stat_descriptions.json', 'tablet_stat_descriptions.json', 'stat_descriptions.json') for e in lade(f'{EN}/stat_translations/{d}') for i in e['ids']})}
print('Handel: Mod-Familien ohne Kennung', sum(not x for x in handel['fam']), 'von', len(fam_liste), [f['en'].replace('\n', ' / ') for f, x in zip(fam_liste, handel['fam']) if not x][:200])

# ---------------------------------------------------------------- Pools
waehrung_idx = {}


def gewichte(pool):
    """Fehlende Gewichte schaetzen (negativ = geschaetzt): naechste Stufe derselben Familie, sonst Median, sonst 1000."""
    roh = pool['normal']
    bekannt = defaultdict(list)
    for i, w in roh:
        if w > 0:
            m = cd['mods'][i]
            bekannt[(m['t'], tuple(sorted(m['g'])), tuple(s[0] for s in m['s']))].append((m['l'], w))
    alle = [w for _, w in roh if w > 0]
    mitte = int(median(alle)) if alle else 1000
    aus = []
    for i, w in roh:
        if w <= 0:
            m = cd['mods'][i]
            nah = bekannt.get((m['t'], tuple(sorted(m['g'])), tuple(s[0] for s in m['s'])))
            w = -(min(nah, key=lambda t: abs(t[0] - m['l']))[1] if nah else mitte)
        aus += [i, w]
    return aus


pools_aus = []
for p in cd['pools']:
    gar = []
    for n, i in p['guaranteed']:
        gar += [nummer(waehrung_idx, n), i]
    q = {'n': gewichte(p), 'g': gar, 'wq': p['wq']}
    for quelle, ziel in (('desecrated', 'd'), ('breach', 'r'), ('genesis', 'j'), ('corrupted', 'c'), ('corruptedUp', 'cu'), ('bloodmark', 'b')):
        if p.get(quelle):
            q[ziel] = p[quelle]
    if p.get('unlock'):
        q['u'] = p['unlock']
    pools_aus.append(q)

# ---------------------------------------------------------------- Basen
ART = [('str_dex_int_armour', 'SGI'), ('str_dex_armour', 'SG'), ('str_int_armour', 'SI'), ('dex_int_armour', 'GI'), ('str_armour', 'S'), ('dex_armour', 'G'), ('int_armour', 'I')]
schmiede = {r['r']: r for r in cd['forge'] if not r['u']}
gem_namen = {}
for pfad, it in en_items.items():
    if 'Gem' in it['item_class']:
        gem_namen[pfad] = (it['name'], de(de_items[pfad]['name']) if pfad in de_items else it['name'])


def spanne(v):
    if v is None:
        return None
    return v['max'] if isinstance(v, dict) else v


def nur_unikat(name, klasse):
    """Gibt es die Basis nur als Unikat (oder als Aszendenz-Ersatz)? Das steht in den Kennungen der Spieldaten:
    FourAmuletUnique2, FourBelt9VerisiumUnique1 (runenveredelte Unikate), FourRingBase, FourGlovesDexIntAscendancy."""
    enden = [p.rsplit('/', 1)[-1] for p in nach_name[name] if en_items[p]['item_class'] == klasse and en_items[p]['release_state'] == 'released']
    return bool(enden) and all('Unique' in e or 'Ascendancy' in e or e.endswith('Base') for e in enden)


basen_aus = []
zustand = Counter()
for name, b in cd['bases'].items():
    pfad = item_pfad(name, b['k'], b['a'])
    it, g = en_items[pfad], de_items.get(pfad)
    zustand[it['release_state']] += 1
    if it['release_state'] in ('unreleased',) or name.startswith('[DNT'):  # Platzhalter der Entwickler
        continue
    if name.startswith('Golden ') and it['drop_level'] <= 1 and 'Demigod' in pfad:
        continue
    if name == 'Energy Blade':
        continue
    p, r = it['properties'], it.get('requirements') or {}
    eig = OrderedDict()
    for k, z in (('armour', 'ru'), ('evasion', 'aw'), ('energy_shield', 'es'), ('ward', 'wa'), ('block', 'bl')):
        w = spanne(p.get(k))
        if w:
            eig[z] = w
    if p.get('physical_damage_max'):
        eig['ph'] = [p['physical_damage_min'], p['physical_damage_max']]
    if p.get('critical_strike_chance'):
        eig['kr'] = p['critical_strike_chance'] / 100
    if p.get('attack_time'):
        eig['at'] = round(1000 / p['attack_time'], 2)
    if p.get('life_per_use'):
        eig['le'] = p['life_per_use']
    if p.get('mana_per_use'):
        eig['ma'] = p['mana_per_use']
    if p.get('charges_max'):
        eig['la'] = [p['charges_per_use'], p['charges_max']]
    if p.get('duration'):
        eig['da'] = p['duration'] / 10
    if p.get('movement_speed'):
        eig['bt'] = p['movement_speed'] / 100
    if r:
        eig['an'] = [r.get('strength') or 0, r.get('dexterity') or 0, r.get('intelligence') or 0]
    imp_en, imp_de = [], []
    for i in it['implicits']:
        if i in en_mods and en_mods[i].get('text'):
            imp_en.append(en(en_mods[i]['text']))
            imp_de.append(de(de_mods[i]['text']) if i in de_mods and de_mods[i].get('text') else en(en_mods[i]['text']))
    if imp_de:
        eig['id'], eig['ie'] = '\n'.join(x for x in imp_de if x), '\n'.join(x for x in imp_en if x)
        if not eig['id']:
            del eig['id'], eig['ie']
    f = [gem_namen[s] for s in (it.get('skills_granted') or []) if s in gem_namen]
    if f:
        eig['fe'], eig['fd'] = [x[0] for x in f], [x[1] for x in f]
    var = 1 if name.startswith('Runeforged ') else 2 if name.startswith('Runemastered ') else 0
    if name in schmiede:
        eig['vs'] = [schmiede[name]['b'], schmiede[name]['c']]
    for t, k in ART:
        if t in it['tags']:
            eig['ar'] = k
            break
    stand = {'released': 0, 'unique_only': 1, 'legacy': 2}.get(it['release_state'], 0) or (1 if var == 2 or nur_unikat(name, it['item_class']) else 0)  # Runenveredelt gibt es nur bei Unikaten
    basen_aus.append([name, de(g['name']) if g else name, b['k'], r.get('level') or it['drop_level'] or b['l'], b['p'],
                      bild_von(pfad, 'basen'), var, stand, eig])
print('Basen', len(basen_aus), dict(zustand))

klassen = {}
for k in sorted({b[2] for b in basen_aus}):
    d, e = de_klassen.get(k) or {}, en_klassen.get(k) or {}
    klassen[k] = [de(d.get('name') or k), en(e.get('name') or k)]
klassen.setdefault('Coin', ["Prosperos Münzen", "Prospero's Coins"])

craft = {
    'version': cd['gameVersion'], 'stand': cd['builtAt'][:10],
    'tags': list(tags), 'gruppen': list(gruppen),
    'fam': [[f['art'], f['kat'], glatt(f['de']), glatt(f['en'])] for f in fam_liste],
    'mods': mods_aus, 'pools': pools_aus, 'gwt': list(waehrung_idx), 'klassen': klassen, 'basen': basen_aus,
}

# ---------------------------------------------------------------- Waehrung
W_KAT = OrderedDict([
    ('grund', 'Basic currency'), ('omen', 'Omens'), ('essenz', 'Essences'), ('legierung', 'Alloys'), ('gebein', 'Abyssal bones'),
    ('spur', 'Forgemarks & Bloodvials'), ('emotion', 'Liquid Emotions'), ('qualitaet', 'Quality & Catalysts'),
    ('fassung', 'Sockets'), ('verderbnis', 'Corruption (Vaal)'), ('fluss', 'Flux'), ('verisium', 'Verisium & runeforging'),
    ('gemme', 'Uncut gems'), ('schluessel', 'Keys & fragments'), ('expedition', 'Expedition'), ('sonst', 'Other'),
])
# Kurzwoerter der Spieler, unter denen man diese Waehrung auch findet
SPITZNAME = {
    'Orb of Transmutation': 'transmute trans', 'Orb of Augmentation': 'aug', 'Orb of Alchemy': 'alch', 'Exalted Orb': 'ex exalt slam', 'Divine Orb': 'div', 'Chaos Orb': 'c',
    'Orb of Annulment': 'annul', 'Orb of Chance': 'chance', 'Vaal Orb': 'corrupt', 'Fracturing Orb': 'fracture', "Gemcutter's Prism": 'gcp', "Blacksmith's Whetstone": 'whetstone quality',
    "Armourer's Scrap": 'scrap quality', "Arcanist's Etcher": 'etcher quality', "Glassblower's Bauble": 'bauble quality', "Hinekora's Lock": 'lock foresee', 'Mirror of Kalandra': 'mirror copy',
    'Scroll of Wisdom': 'identify wisdom', 'Omen of Light': 'desecrated annul', "Artificer's Orb": 'socket',
}
GRUND = ['Orb of Transmutation', 'Greater Orb of Transmutation', 'Perfect Orb of Transmutation', 'Orb of Augmentation', 'Greater Orb of Augmentation',
         'Perfect Orb of Augmentation', 'Regal Orb', 'Greater Regal Orb', 'Perfect Regal Orb', 'Orb of Alchemy', 'Exalted Orb', 'Greater Exalted Orb',
         'Perfect Exalted Orb', 'Chaos Orb', 'Greater Chaos Orb', 'Perfect Chaos Orb', 'Orb of Annulment', 'Divine Orb', 'Fracturing Orb', 'Orb of Chance',
         "Hinekora's Lock", 'Mirror of Kalandra', 'Scroll of Wisdom', 'Transmutation Shard', 'Regal Shard', 'Chance Shard']
EXTRA = {
    'legierung': ['Runic Alloy', 'Adaptive Alloy', 'Protective Alloy', 'Expansive Alloy', 'Swift Alloy', 'Cyclonic Alloy', 'Prismatic Alloy', 'Mystic Alloy',
                  'Sovereign Alloy', 'Celestial Alloy', 'Transcendent Alloy', "The Runebinder's Alloy", "The Runefather's Alloy"],
    'spur': ['Crimson Iron', 'Sanguine Iron', 'Sovereign Iron', 'Scarlet Hide', 'Incurable Hide', 'Undying Hide', 'Vermilion Gold', 'Auric Gold', 'Eternal Gold',
             'Raw Bloodstone', 'Sanguar Resin', 'Sanguar Thread', 'Sanguar Oil', 'Bloodvial of Komaki', 'Bloodvial of Eldra', 'Bloodvial of Rithva',
             'Bloodvial of Sevira', 'Bloodstone of Sevira', 'Mark of Silas'],
    'essenz': ['Essence of the Sanguar', 'Bloodbound Essence'],
    'gebein': ['Preserved Vertebrae'],
    'verderbnis': ['Vaal Orb', "Yaomac's Orb of Sacrifice", "Kopec's Orb of Sacrifice", "Kamasa's Orb of Sacrifice", "Yugul's Orb of Sacrifice"],
    'qualitaet': ["Blacksmith's Whetstone", "Armourer's Scrap", "Arcanist's Etcher", "Glassblower's Bauble", "Gemcutter's Prism", "Vaal Armourer's Infuser",
                  "Vaal Blacksmith's Infuser", "Vaal Arcanist's Infuser", 'Vaal Catalysing Infuser'],
    'fassung': ["Artificer's Orb", "Artificer's Shard", "Lesser Jeweller's Orb", "Greater Jeweller's Orb", "Perfect Jeweller's Orb"],
    'verisium': ['Verisium', 'Exceptional Verisium', 'Liquid Verisium', 'Starlit Ore', 'Warding Starlit Ore', 'Venerable Starlit Ore', 'Revered Starlit Ore',
                 'Veridical Starlit Ore'],
    'fluss': [f'Thaumaturgic Flux (Level {n})' for n in range(5, 21)],
    'expedition': ['Exotic Coinage', 'Broken Circle Artifact', 'Black Scythe Artifact', 'Order Artifact', 'Sun Artifact', "Medved's Crest of the Circle",
                   "Vorana's Crest of the Scythe", "Uhtred's Crest of the Chalice", "Olroth's Crest of the Sun", "Aldur's Saga"],
    'schluessel': ['Djinn Barya', 'Inscribed Ultimatum', 'Shattered Triskelion', 'The Triskelion Reforged', "Raven's Reflection", 'Sacred Bloom',
                   'Primary Calamity Fragment', 'Secondary Calamity Fragment', 'Tertiary Calamity Fragment'],
    'sonst': ['Lavish Wombgift', 'Ornate Wombgift', 'Banded Wombgift', 'Signet Wombgift', 'Revelatory Wombgift'],
}
# Laut Patchnotizen/Handelskatalog in der aktuellen Liga nicht mehr zu bekommen (Altbestaende gehen noch).
ALT = ['Omen of Sinistral Alchemy', 'Omen of Dextral Alchemy', 'Omen of Sinistral Coronation', 'Omen of Dextral Coronation', 'Omen of Corruption',
       'Omen of Greater Annulment', 'Omen of Answered Prayers', 'Omen of Homogenising Exaltation', 'Omen of Homogenising Coronation',
       'Omen of Chaotic Rarity', 'Omen of Chaotic Quantity', 'Omen of Chaotic Monsters', 'Omen of Chaotic Effectiveness']


def nutzung(t):
    """'Right click this item then left click a rare item to apply it.' -> 'Use it on a rare item.'"""
    t = re.sub(r'Right click this item then left click (?:on )?(.+?) to apply it\.', r'Use it on \1.', en(t))
    return re.sub(r'\s*Shift click to unstack\.?', '', t)


def w_kat(n, quelle):
    for k, l in EXTRA.items():
        if n in l:
            return k
    if n in GRUND:
        return 'grund'
    if n.startswith('Omen of'):
        return 'omen'
    if 'Essence' in n:
        return 'essenz'
    if 'Catalyst' in n:
        return 'qualitaet'
    if 'Liquid' in n:
        return 'emotion'
    if n.startswith('Uncut'):
        return 'gemme'
    if 'Flux' in n:
        return 'fluss'
    if quelle == 'abyss' and re.search('Rib|Jawbone|Collarbone|Cranium|Vertebrae', n):
        return 'gebein'
    if quelle in ('incursion',):
        return 'verderbnis'
    if quelle in ('expedition',):
        return 'expedition'
    if quelle in ('fragments', 'vaultkeys'):
        return 'schluessel'
    return 'sonst'


liste, gesehen = [], set()
augment_namen = {a['n'] for a in cd['augments']}
nur_namen = OrderedDict()
for n in GRUND:
    nur_namen[n] = 'currency'
for quelle in ('ritual', 'essences', 'abyss', 'delirium', 'breach', 'currency', 'incursion', 'expedition', 'uncutgems', 'fragments', 'vaultkeys'):
    for n in katalog[quelle]:
        nur_namen.setdefault(n, quelle)
for k, l in EXTRA.items():
    for n in l:
        nur_namen.setdefault(n, k)
for n in ALT:
    nur_namen.setdefault(n, 'ritual')
fehlt = []
for n, quelle in nur_namen.items():
    if n in augment_namen:
        continue
    pfad = item_pfad(n)
    if not pfad:
        fehlt.append(n)
        continue
    it, g = en_items[pfad], de_items.get(pfad) or en_items[pfad]
    pe = it['properties']
    liste.append([n, de(g['name']), w_kat(n, quelle), next((w for k, w in SPITZNAME.items() if n == k or n in ('Greater ' + k, 'Perfect ' + k)), ''), en(pe.get('description')), nutzung(pe.get('directions')),
                  pe.get('stack_size') or 0, bild_von(pfad, 'waehrung'), 1 if n in ALT else 0])
print('Währung', len(liste), 'fehlt', fehlt, Counter(x[2] for x in liste))

# ---------------------------------------------------------------- Runen, Seelenkerne, Idole
en_aug = lade(f'{EN}/augments.json')
runen = []
for pfad, a in en_aug.items():
    it = en_items.get(pfad)
    if not it or it['release_state'] == 'unreleased':
        continue
    n = it['name']
    if n not in augment_namen:
        continue
    wirk = []
    for kat, v in a['categories'].items():
        ziel = v.get('target') or kat  # mal Text, mal Liste
        wirk.append([' / '.join(en(x) for x in ([ziel] if isinstance(ziel, str) else ziel)), '\n'.join(en(x) for x in v.get('stat_text') or [])])
    runen.append([n, de(de_items[pfad]['name']), en(a.get('type_name') or ''), '', a.get('required_level') or 0,
                  en(str(a.get('limit') or '')), bild_von(pfad, 'waehrung'), wirk])
ohne = augment_namen - {r[0] for r in runen}
print('Runen & Co', len(runen), 'ohne Eintrag', len(ohne), list(ohne)[:5], Counter(r[2] for r in runen).most_common(12))

# ---------------------------------------------------------------- Unikate (Texte aus Path of Building)
# Die deutschen Spielvorlagen dienen nur noch dazu, auf mehrere Zeilen verteilte Mods zu erkennen: Passt eine Vorlage erst verbunden, gehoeren sie zusammen.
VORLAGEN = ['stat_descriptions.json', 'skill_stat_descriptions.json', 'gem_stat_descriptions.json', 'passive_skill_stat_descriptions.json',
            'atlas_stat_descriptions.json', 'map_stat_descriptions.json', 'sanctum_relic_stat_descriptions.json']
zu_deutsch = ZeilenUebersetzer(f'{EN}/stat_translations', f'{DE}/stat_translations', None, None, VORLAGEN, en_mods, de_mods)
en_uni, de_uni = lade(f'{EN}/uniques.json'), lade(f'{DE}/uniques.json')
uni_bild, uni_de = {}, {}
for k, u in en_uni.items():
    dds = u['visual_identity'].get('dds_file')
    if u['name'] not in uni_bild or not u.get('is_alternate_art'):
        uni_bild[u['name']] = dds
    if k in de_uni:
        uni_de[u['name']] = de(de_uni[k]['name'])

begriff_de = {v['term']: de(de_kw[k]['term']) for k, v in en_kw.items() if k in de_kw and v.get('term') and de_kw[k].get('term')}
en_name_zu_de = {}
for pfad, it in en_items.items():
    if pfad in de_items and it['release_state'] != 'unreleased':
        en_name_zu_de.setdefault(it['name'], de(de_items[pfad]['name']))


def uebersetze(z):
    t = zu_deutsch(z)
    if t:
        return t
    m = re.fullmatch(r'Grants Skill: Level (\S+) (.+)', z)
    if m:
        return f'Gewährt Fertigkeit: Stufe {m.group(1)} {en_name_zu_de.get(m.group(2), m.group(2))}'
    m = re.fullmatch(r'Grants Skill: (.+)', z)
    if m:
        return f'Gewährt Fertigkeit: {en_name_zu_de.get(m.group(1), m.group(1))}'
    m = re.fullmatch(r'Has (\d+) Augment Sockets?', z)
    if m:
        return f'Hat {m.group(1)} Fassungen'
    if z.startswith('Legacy of '):
        return begriff_de.get(z)
    return None


unikate = []
zeilen_gesamt = 0
uni_dir = f'{POB}/src/Data/Uniques'
for datei in sorted(os.listdir(uni_dir)):
    if not datei.endswith('.lua') or datei in ('fishing.lua', 'tincture.lua', 'incursionlimb.lua', 'soulcore.lua'):
        continue
    text = open(f'{uni_dir}/{datei}', encoding='utf-8').read()
    for block in re.findall(r'\[\[\s*\n(.*?)\]\]', text, re.S):
        z = [x.strip() for x in block.strip().split('\n') if x.strip()]
        versionen = [x[9:].strip() for x in z if x.startswith('Version:')]
        varianten = [x[9:].strip() for x in z if x.startswith('Variant:')]
        aktuell = versionen.index('Current') + 1 if 'Current' in versionen else len(versionen)
        # Hat ein Unikat im Lauf der Versionen die Basis gewechselt, stehen mehrere da: {version:1}Alte Basis
        fassung = str(len(varianten)) if varianten and all('Pre ' in v or v == 'Current' for v in varianten) else ''
        name, basis, rest = z[0], '', []
        for x in z[1:]:
            nackt = re.sub(r'^(\{[^}]*\})+', '', x)
            if item_pfad(nackt) and en_items[item_pfad(nackt)]['item_class'] in en_klassen and nackt not in ('Iron Grip', 'Iron Will'):
                nur = re.match(r'\{(version|variant):([\d,]+)\}', x)
                if not basis or nur and (str(aktuell) if nur.group(1) == 'version' else fassung) in nur.group(2).split(','):
                    basis = nackt
            else:
                rest.append(x)
        liga = next((x[8:] for x in rest if x.startswith('League:')), '')
        quelle = next((x[8:] for x in rest if x.startswith('Source:')), '')
        impl = next((int(x.split(':')[1]) for x in rest if x.startswith('Implicits:')), 0)
        zeilen = []
        # „Implicits: 3“ zählt die folgenden drei Zeilen der Datei, auch wenn sie zu alten Versionen gehören
        kopf = next((n for n, x in enumerate(rest) if x.startswith('Implicits:')), len(rest))
        for nr, x in enumerate(rest):
            if re.match(r'(Version|Selected Version|Allow Duplicate Variants|Base Type Id|Variant|League|Source|Implicits|Requires|LevelReq|Selected Variant|Has Alt Variant.*|Selected Alt Variant.*|Item Level|Quality|Sockets|Radius|Limited to|Rune|Crafted|Prefix|Suffix|Sanctified|Corrupted|Energy Shield|Armour|Evasion|Ward|Spirit|Charm Slots|Shaper Item|Unreleased)\b.*:', x) and not x.startswith('{'):
                continue
            wahl = re.match(r'\{version:([\d,]+)\}', x)
            if wahl and versionen and str(aktuell) not in wahl.group(1).split(','):
                continue
            v = re.search(r'\{variant:([\d,]+)\}', x)
            sauber = re.sub(r'\{[a-zA-Z_ ]+(?::[^{}]*)?\}', '', x)
            sauber = re.sub(r'\^x?[0-9A-Fa-f]{1,6}', '', sauber).strip()
            if not sauber or re.match(r'(Requires (Level|Class)|Historic$|Corrupted$|Mirrored$|Sanctified$)', sauber):
                continue
            zeilen.append((sauber, v.group(1) if v else '', kopf < nr <= kopf + impl))
        if varianten and all('Pre ' in v or v == 'Current' for v in varianten):
            letzte = str(len(varianten))
            zeilen = [(a, '', i) for a, v, i in zeilen if not v or letzte in v.split(',')]
            varianten = []
        ausgabe = []
        # Manche Mods stehen ueber zwei oder drei Zeilen verteilt: erst einzeln versuchen, dann verbunden
        nr = 0
        while nr < len(zeilen):
            a, v, i = zeilen[nr]
            d = uebersetze(a)
            nr += 1
            for k in (1, 2):
                if d or nr - 1 + k >= len(zeilen) or any(x[1:] != (v, i) for x in zeilen[nr:nr + k]):
                    break
                teile = [a] + [x[0] for x in zeilen[nr:nr + k]]
                d = uebersetze(' '.join(teile))
                if d:
                    a = einzeilig('\n'.join(teile), '\n'.join(teile))
                    nr += k
            zeilen_gesamt += 1
            ausgabe.append([a, (1 if i else 0) + (2 if v else 0)])
        pfad = item_pfad(basis)
        klasse = en_items[pfad]['item_class'] if pfad else ''
        dds = uni_bild.get(name)
        unikate.append([name, uni_de.get(name, name), klasse, basis, en_name_zu_de.get(basis, basis), B['unikate'](dds), ausgabe,
                        (en_items[pfad].get('requirements') or {}).get('level') or en_items[pfad]['drop_level'] if pfad else 0,
                        re.sub(r'\w+\{([^}]*)\}', r'\1', quelle)])


def pob_mods(datei):
    """Mod-Zeilen aus einer Path-of-Building-Datei: Kennung -> [Zeile, ...]"""
    aus = OrderedDict()
    for k, inhalt in re.findall(r'^\t\["([^"]+)"\] = \{ affix = "[^"]*", (.*?), statOrder = ', open(f'{POB}/src/Data/{datei}', encoding='utf-8').read(), re.M):
        aus[k] = [x.replace('\\"', '"') for x in re.findall(r'"((?:[^"\\]|\\.)*)"', inhalt)]
    return aus


def unikat_dazu(name, basis, zeilen, quelle=''):
    """zeilen = [(englische Zeile, Art)], Art: 0 fest, 1 implizit, 2 eine von vielen moeglichen"""
    pfad = item_pfad(basis)
    ausgabe = []
    for a, art in zeilen:
        ausgabe.append([a, art])
    unikate.append([name, uni_de.get(name, name), en_items[pfad]['item_class'] if pfad else '', basis, en_name_zu_de.get(basis, basis), B['unikate'](uni_bild.get(name)), ausgabe,
                    (en_items[pfad].get('requirements') or {}).get('level') or en_items[pfad]['drop_level'] if pfad else 0, quelle])


# Unikate mit sehr vielen moeglichen Mods erzeugt Path of Building per Programm (Uniques/Special/Generated.lua) - hier nachgebaut
einzeln, verborgen = pob_mods('ModItemExclusive.lua'), pob_mods('ModVeiled.lua')
unikat_dazu('Against the Darkness', 'Time-Lost Diamond', [(('Small' if re.search(r'nodeType = 1', x) else 'Notable') + ' Passive Skills in Radius also grant ' + einzeln[k][0], 2) for k, x in
            re.findall(r'^\t\["(UniqueJewelRadius[^"]+)"\] = (\{.*)$', open(f'{POB}/src/Data/ModItemExclusive.lua', encoding='utf-8').read(), re.M) if 'nodeType' in x and k not in ('UniqueJewelRadiusLife', 'UniqueJewelRadiusMana')], 'Drops from Zarokh, the Temporal')
unikat_dazu('Grip of Kulemak', 'Abyssal Signet', [(einzeln['AbyssalWastingOnHit'][0], 1), (einzeln['TokenOfPassageReducedPresenceUnique_1'][0], 0), (einzeln['TokenOfPassageReducedLightUnique_1'][0], 0)]
            + [('\n'.join(z), 2) for k, z in einzeln.items() if k.startswith('PassageUnique') and k not in ('PassageUniqueAmanamuReducedMovementPenalty', 'PassageUniqueKurgalAbyssalWastingVolatility')])
unikat_dazu('Heart of the Well', 'Diamond', [('\n'.join(z), 2) for k, z in verborgen.items() if k.startswith('UniqueHeart')])
unikat_dazu('Loreweave', 'Ornate Ringmail', [(einzeln[k][0], 0) for k in ('UniqueAddedPhysicalDamage1BigRange', 'UniqueIncreasedAccuracy1BigRange', 'UniqueIncreasedMana2BigRange', 'UniqueItemFoundRarityIncrease6BigRange',
            'UniqueAdditionalGemQuality1BigRange', 'UniqueIncreasedCastSpeed2BigRange', 'UniqueMaximumResistancesOverride1BigRange') if k in einzeln]
            + [('\n'.join(z), 2) for k, z in einzeln.items() if k.startswith('UniqueLoreweave') and not k.endswith('BigRange')])
unikat_dazu('Flesh Crucible', 'Diamond', [(z[0], 2) for k, z in einzeln.items() if k.startswith('UniqueVivisectionPrice')], "Drops from Atziri's Vault in Vaal Temple")
unikate[-1][6].append(['Plus one random Keystone', 0])
unikat_dazu('From Nothing', 'Diamond', [], 'Drops from The King in the Mists in Crux of Nothingness')
unikate[-1][6].append(['Passives in Radius of a random Keystone can be Allocated without being connected to your tree', 0])
unikat_dazu('Prism of Belief', 'Diamond', [], 'Drops from Arbiter of Ash in The Burning Monolith')
unikate[-1][6].append(['+(1-3) to Level of all Skills of one random kind', 0])
unikat_dazu('Megalomaniac', 'Diamond', [], 'Drops from Kosis, The Revelation')
unikate[-1][6].append(['Allocates two or three random Notable Passives', 0])
# Was es sonst noch gibt (Tafeln, Relikte, ganz Neues), aber ohne freie Angaben zu den Werten
haben, uebrig = {u[0] for u in unikate}, sorted((n, b) for b, l in cd['uniques'].items() for n in l)
for n, b in uebrig:
    if n not in haben:
        unikat_dazu(n, b, [])
print('Unikate ohne bekannte Werte:', [u[0] for u in unikate if not u[6]])
schon = set()
unikate = [u for u in unikate if not (u[0] + u[3] in schon or schon.add(u[0] + u[3]))]
print('Unikate', len(unikate), 'Zeilen', zeilen_gesamt, 'ohne Bild', sum(1 for u in unikate if u[5] < 0),
      'ohne dt. Namen', sum(1 for u in unikate if u[0] not in uni_de))

# ---------------------------------------------------------------- Gemmen
en_gem, de_gem = lade(f'{EN}/skill_gems.json'), lade(f'{DE}/skill_gems.json')
en_sk = lade(f'{EN}/skills.json')
en_gt = {k: en(v) for k, v in lade(f'{EN}/gem_tags.json').items() if v}
gemmen, gem_nr = [], {}
# Die Spieldaten enthalten viele Platzhalter; echt ist, was auch Path of Building als Gemme fuehrt.
pob_gem = open(f'{POB}/src/Data/Gems.lua', encoding='utf-8').read()
echt = set(re.findall(r'grantedEffectId = "([^"]+)"', pob_gem))
gem_da = set()
for pfad, g in en_gem.items():
    n = g['base_item']['display_name']
    if g['base_item']['release_state'] != 'released' or not n or 'DNT' in n or n.startswith('[') or not (set(g['grants_skills']) & echt):
        continue
    if (n, g['gem_type']) in gem_da:
        continue
    gem_da.add((n, g['gem_type']))
    d = de_gem.get(pfad) or g
    sk = next((s for s in g['grants_skills'] if s in en_sk), None)
    es = en_sk.get(sk) or {}
    besch = en(g.get('support_text') or (es.get('active_skill') or {}).get('description') or '')
    werte, stufe = [], 0
    for ss in es.get('stat_sets') or []:
        pl = ss.get('per_level') or {}
        k = '20' if '20' in pl else (max(pl, key=int) if pl else None)
        if k:
            stufe = max(stufe, int(k))
        for t in list(((ss.get('static') or {}).get('stat_text') or {}).values()) + (list((pl[k].get('stat_text') or {}).values()) if k else []):
            for z in en(t).split('\n'):
                if z and z not in werte:
                    werte.append(z)
    kosten = ''
    pl = es.get('per_level') or {}
    if '20' in pl and pl['20'].get('costs'):
        kosten = ', '.join(f'{v} {k}' for k, v in pl['20']['costs'].items())
    gem_nr[pfad] = len(gemmen)
    art = {'active': 'f', 'spirit': 'w', 'support': 'u'}[g['gem_type']]
    gemmen.append([n, de(d['base_item']['display_name']), art, g['color'] or '', [en_gt[t] for t in g['tags'] if t in en_gt and t not in ('grants_active_skill', 'support')],
                   besch, g.get('crafting_level') or 0, round((es.get('cast_time') or 0) / 1000, 2), kosten, werte[:14], stufe,
                   [en(x) for x in g.get('crafting_types') or []], B['gemmen'](g.get('icon_dds_file')), 1 if g.get('is_lineage') else 0, pfad])
for g in gemmen:
    pfad = g.pop()
    emp = [gem_nr[p] for p in (en_gem[pfad].get('recommended_supports') or []) if p in gem_nr]
    g.append(emp[:12])
print('Gemmen', len(gemmen), Counter(g[2] for g in gemmen), 'ohne Bild', sum(1 for g in gemmen if g[12] < 0))

# ---------------------------------------------------------------- Glossar
def ohne_auszeichnung(t):
    """Farben, Schriften und Bildzeichen des Spiels entfernen: „<<Bild>><rgb(1,2,3)>{Text}“ wird zu „Text“."""
    t = re.sub(r',? marked with \(?<<[^<>]*>>\)?', '', t)
    t = re.sub(r'<<[^<>]*>>', '', t)
    while True:
        n = re.sub(r"<(?:rgb\([^)]*\)|font:'[^']*'|[a-z]+)>\{([^{}]*)\}", r'\1', t)
        if n == t:
            return t
        t = n


def begriff(name, t):
    """Name und Text eines Begriffs. Bei den Runen der Expedition steht der Name, den das Spiel zeigt, in der ersten Zeile."""
    rune, t = '<<ExpedRune' in t, ohne_auszeichnung(t)
    if rune and '\n' in t:
        name, t = t.split('\n', 1)
    return name, t


glossar = []
for k, v in en_kw.items():
    if not v.get('term') or not v.get('definition') or 'DNT' in v['definition'] or 'DNT' in v['term']:
        continue
    n, d = begriff(v['term'], v['definition'].replace('\r', '').strip())
    glossar.append([k, en(n), de((de_kw.get(k) or v).get('term') or v['term']), re.sub(r'\n{3,}', '\n\n', d)])
print('Glossar', len(glossar))

# ---------------------------------------------------------------- Passive
baum_en = lade(f'{EN}/passive_skill_trees/Default.json')['passives']
baum_de = lade(f'{DE}/passive_skill_trees/Default.json')['passives']
aszen_de, aszen_en = lade(f'{DE}/ascendancies.json'), lade(f'{EN}/ascendancies.json')
STAT = ['passive_skill_stat_descriptions.json', 'stat_descriptions.json', 'skill_stat_descriptions.json', 'passive_skill_aura_stat_descriptions.json']
ue_en = Uebersetzung(f'{EN}/stat_translations', 'English', None, STAT)
rezepte = {n['n']: n['e'] for n in cd['notables']}
passive, ohne_text = [], 0
for h, k in baum_en.items():
    if not (k['is_notable'] or k['is_keystone']) or not k['name'] or 'DNT' in k['name']:
        continue
    g = baum_de.get(h) or k
    ze = ue_en.zeilen(k['stats'])
    if not ze:
        ohne_text += 1
        if not k['is_keystone']:
            continue
    asz = k.get('ascendancy') or ''
    passive.append([k['name'], de(g['name']), 'k' if k['is_keystone'] else 'a' if asz else 'n', '\n'.join(ze), asz,
                    rezepte.get(k['name'], []) if not asz else []])
eindeutig = {}
for p in passive:
    eindeutig.setdefault((p[0], p[4], p[3]), p)
passive = list(eindeutig.values())
print('Passive', len(passive), Counter(p[2] for p in passive), 'ohne Text', ohne_text, 'mit Rezept', sum(1 for p in passive if p[5]), 'von', len(rezepte))
asz_namen = {}
for k, a in aszen_en.items():
    n = a.get('name') or ''
    asz_namen[k] = [en(n), de((aszen_de.get(k) or a).get('name') or n)]
print(list(asz_namen.items())[:6])

# ---------------------------------------------------------------- Rezepte
# Platzhalter ohne echten Namen („Spectre: {0}“, „Ring 傳奇“) weglassen
werkbank = [[r['r'], r['i']] for r in cd['bench'] if not re.search(r'[{\u2e80-\uffff]', r['r'] + ''.join(n for n, _ in r['i']))]
runenformen = [[r['n'], r['q'], r['l'], r['r'], 1 if r.get('quest') else 0] for r in cd['runeshapes']]
einzig = [[r['r'], r['u'], r['b'], r['c']] for r in cd['forge'] if r['u']]
print('Rezepte', len(werkbank), len(runenformen), len(einzig))

# ---------------------------------------------------------------- Dauerhafte Belohnungen der Kampagne (quellen/kampagne.py)
en_orte = lade(f'{EN}/world_areas.json')
aufgabe = {}
for pfad in sorted(en_items, key=len, reverse=True):  # bei gleicher Kennung gilt der kuerzeste Pfad
    aufgabe[pfad.rsplit('/', 1)[-1]] = pfad


def k_ort(g):
    return en(en_orte[g]['name'])


def k_text(t):
    t = re.sub(r'\{g:(\w+)\}', lambda m: '{%s}' % k_ort(m.group(1)), t)
    return re.sub(r'\{i:(\w+)\}', lambda m: '{%s}' % en(en_items[aufgabe[m.group(1)]]['name']), t)


def k_bild(b):
    if not b:
        return -1
    nr = B['kampagne'](f'Art/2DItems/{b}.dds') if '/' in b else bild_von(aufgabe.get(b) or item_pfad(b), 'kampagne')
    if nr < 0:
        raise KeyError(f'Bild {b}')
    return nr


def k_eintrag(x):
    y = {'id': x['id'], 'a': x['a'], 'o': k_ort(x['g']) if x['g'] else None, 'b': k_bild(x['b']), 'r': x['r'], 'wer': k_text(x['wer']), 'tu': [k_text(z) for z in x.get('tu', kamp.SEGEN)]}
    y.update({k: k_text(x[k]) for k in ('t', 'fest', 'tipp') if k in x})
    y.update({k: x[k] for k in ('art', 'rezept', 'mehr') if k in x})
    if 'wahl' in x:
        y['wahl'] = [{'t': k_text(t), 'b': k_bild(b), 'r': r} for t, b, r in x['wahl']]
    return {k: v for k, v in y.items() if v is not None}


try:
    kampagne = [k_eintrag(x) for x in kamp.BELOHNUNGEN]
    print('Kampagne', len(kampagne), 'Belohnungen')
except KeyError as e:  # Ort oder Gegenstand heisst jetzt anders: der Rest der Daten soll trotzdem frisch werden
    kampagne = None
    del B['kampagne']
    print('Kampagne fehlt in den Spieldaten:', e)


# ---------------------------------------------------------------- Karten: Passivbaum, Aszendenzen, Atlas, Genesis-Baum
try:
    karten, ohne, fehlt = baeume.baue(EN, POB, lambda dateien: Uebersetzung(f'{EN}/stat_translations', 'English', None, dateien), rein)
    print('Baum', {k: len(m['n']) // 5 for k, m in karten['karten'].items()}, len(karten['texte']), 'Texte,', len(karten['klassen']), 'Klassen,', len(karten['anders']), 'klassenabhaengig,', len(ohne), 'Knoten ohne Text')
    if fehlt:
        print('Baum ohne Zusatz:', len(fehlt), '|', ' | '.join(fehlt[:6]))
except (KeyError, IndexError, ValueError, OSError) as e:  # Aufbau hat sich geaendert: die alte Karte bleibt, der Rest wird frisch
    karten = None
    print('Baum fehlt:', repr(e))


def schreibe(datei, schluessel, daten, kopf):
    text = json.dumps(daten, ensure_ascii=False, separators=(',', ':'))
    text = text.replace('\u2028', ' ').replace('\u2029', ' ')
    with open(os.path.join(ZIEL, datei), 'w', encoding='utf-8') as f:
        f.write(f'/* {kopf} */\n(globalThis.POE2D=globalThis.POE2D||{{}}).{schluessel}={text};\n')
    print(f'{datei}: {os.path.getsize(os.path.join(ZIEL, datei)) / 1024:.0f} KB')


CC = ('Mod-Gewichte und garantierte Mods: PoE2DB (poe2db.tw), zusammengestellt von AffixSmith, CC BY-NC-SA 3.0 - siehe poe2/LIZENZEN.md. '
      'Spieltexte: (c) Grinding Gear Games, ueber RePoE-fork.')
GGG = 'Spieltexte: (c) Grinding Gear Games, ueber RePoE-fork. Inoffizielles Fan-Projekt - siehe poe2/LIZENZEN.md.'
os.makedirs(ZIEL, exist_ok=True)
schreibe('craft.js', 'craft', craft, CC)
schreibe('handel.js', 'handel', handel, GGG + ' Kennungen der Handelsseite: Path of Building (PoE2), MIT.')
schreibe('waehrung.js', 'waehrung', {'kat': W_KAT, 'liste': liste, 'runen': runen}, GGG)
schreibe('unikate.js', 'unikate', unikate, GGG + ' Unikat-Zeilen: Path of Building (PoE2), MIT.')
schreibe('gemmen.js', 'gemmen', gemmen, GGG)
schreibe('glossar.js', 'glossar', glossar, GGG)
schreibe('passive.js', 'passive', {'asz': asz_namen, 'liste': passive}, CC)
schreibe('rezepte.js', 'rezepte', {'werkbank': werkbank, 'runenformen': runenformen, 'einzig': einzig}, CC)
if karten:
    schreibe('baum.js', 'baum', karten, GGG + ' Klassenabhaengige Knoten: Path of Building (PoE2), MIT.')
if kampagne:
    schreibe('kampagne.js', 'kampagne', {'akte': kamp.AKTE, 'liste': kampagne}, GGG + ' Belohnungen von Hand gepflegt in quellen/kampagne.py.')
with open(ICONLISTE, 'w', encoding='utf-8') as f:
    json.dump({n: b.liste for n, b in B.items()}, f)
print({n: len(b.liste) for n, b in B.items()})
with open(ICONLISTE + '.ohne_bild.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(sorted(OHNE_BILD)) + '\n')
