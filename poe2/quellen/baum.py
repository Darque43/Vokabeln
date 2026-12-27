"""Die Karten der App: Passivbaum, Aszendenzen, Atlasbaum und Genesis-Baum.

Lage, Verbindungen und Texte kommen aus RePoE-fork, alles auf Englisch. Was einzelne Klassen an derselben Stelle anders haben,
welche Knoten nur eine Aszendenz freischaltet, was man an manchen Knoten auswaehlt und einige Texte (Knoten, die eine Fertigkeit
geben) stehen nur im Baum von Path of Building; fehlt er, fehlen nur diese Zusaetze.

Ergebnis (daten/baum.js):
  texte     [[Name, Zeilen], ...]
  klassen   [[Kennung, Name, Startknoten, [[Aszendenz, Name, Karte, Fassung], ...]], ...]
  karten    {p: Passivbaum, a: Atlas, g: Genesis, Witch1: Aszendenz ...} mit
              n   [Kennung, x, y, Art, Text, ...]     fuenf Zahlen je Knoten, Art siehe ART
              k   [von, nach, Bogen, ...]             Nummern der Knoten; Bogen 0 = gerade, sonst Halbmesser, Vorzeichen = Seite des Mittelpunkts
              w   Startknoten (Nummern der Knoten)
  anders    {Kennung: {Klasse: Text}}                 andere Fassung desselben Knotens
  nur       {Kennung: Aszendenz}                      nur mit dieser Aszendenz zu haben
  dazu      {Kennung: [Art, [...]]}                   Art 's' = Sorten, 'm' = angefertigte Mods (siehe GENESIS),
                                                      'w' = eine Auswahl [[Name, Zeilen], ...]
"""
import glob
import json
import math
import os
import re

from spieltexte import einzeilig

ART = {'klein': 0, 'bekannt': 1, 'schluessel': 2, 'fassung': 3, 'start': 4, 'attribut': 5}
FREI = 8  # kostet keinen Punkt, wird zu ART dazugezaehlt
BLAETTER = {'p': 'Default', 'a': 'Atlas', 'g': 'BrequelTree'}
STATS = {
    'p': ['passive_skill_stat_descriptions.json', 'stat_descriptions.json', 'skill_stat_descriptions.json', 'passive_skill_aura_stat_descriptions.json'],
    'a': ['atlas_stat_descriptions.json', 'map_stat_descriptions.json', 'endgame_map_stat_descriptions.json', 'stat_descriptions.json'],
    'g': ['stat_descriptions.json', 'atlas_stat_descriptions.json'],
}
# Die Teilbaeume des Atlas haben keinen Namen, nur eine Kennung. Der Name steht im Glossar unter Contains...
ATLAS_TEIL = {'Incursion': 'ContainsIncursion', 'Ritual': 'ContainsRitual', 'Abyss': 'ContainsAbyss', 'Breach': 'ContainsBreach', 'Delirium': 'ContainsDelirium', 'Expedition': 'ContainsExpedition'}
# Manche Knoten im Genesis-Baum nennen nur eine Ueberschrift ("Birthed Items cannot be:"). Was dazugehoert,
# fehlt in den Textvorlagen und ist hier von Hand ergaenzt, nach den Fan-Seiten in README.md (Dezember 2026). Gegenprobe mit den
# Spieldaten: alle 12 Katalysatoren, alle 10 einfachen Amulette und fast alle angefertigten Mods kommen dabei genau einmal vor.
ELEMENTE, ATTRIBUTE, VORRAT, SEITEN = ('Fire', 'Cold', 'Lightning'), ('Strength', 'Dexterity', 'Intelligence'), ('Life', 'Mana'), ('Prefix', 'Suffix')
GENESIS = {
    'Rejection of One': ["Xoph's Catalyst", "Tul's Catalyst", "Esh's Catalyst", "Uul-Netol's Catalyst", "Chayula's Catalyst"],
    'Ignorant to Power': ['Skittering Catalyst', 'Reaver Catalyst', 'Sibilant Catalyst'],
    'Forgo the Flesh': ['Flesh Catalyst', 'Neural Catalyst', 'Adaptive Catalyst', 'Carapace Catalyst'],
    'Selectively Bred': ['Chaos Orb', 'Vaal Orb'],
    'Burn the Harvest': ['Crimson Amulet', 'Azure Amulet', 'Lunar Amulet', 'Bloodstone Amulet'],
    'Potential Ignored': ['Amber Amulet', 'Jade Amulet', 'Lapis Amulet', 'Stellar Amulet'],
    'The Greatest Cost': ['Solar Amulet', 'Gold Amulet'],
    'Engorged': ['Mnemonic Ring', 'Vitalic Ring'], 'Beaten to a Pulp': ['Kinetic Ring', 'Oneiric Ring'], 'Prime Appendages': ['Biostatic Ring', 'Grasping Ring'],
    'Elude the Storm': ELEMENTE, 'Unfeeling': ELEMENTE, 'Selective Sustenance': VORRAT, 'Husk': VORRAT, 'Sever Inexperience': ATTRIBUTE,
    'Severed Veins': ('Flasks', 'Charms'), 'Whimpering Echos': SEITEN, 'Hollow Wailing': SEITEN,
    'Inherited Talents': ATTRIBUTE, 'Form or Focus': VORRAT, 'Imbue the Body': [x + ' Resistance' for x in ELEMENTE],
    'Evolved Hide': ('Armour', 'Evasion', 'Energy Shield'),
}
GENESIS_MODS = {  # angefertigte Mods, die ein Knoten mit 5 % Chance gibt; Kennung ohne GenesisTree... und Crafted
    'Jewel of the Lords': ['AmuletColdDamageAsPortionOfDamage', 'AmuletAnaemiaOnHit', 'FireSpellBaseCriticalChance', 'AdditionalMaximumSeals'],
    'Augmented Effigies': ['RingOfferingEffect'], 'Under Their Skin': ['RingMinionArmourBreak', 'RingMinionAilmentMagnitude'], 'Disciplined Pets': ['RingCommandSkillSpeed', 'RingMinionCooldownRecovery'],
    'Master of One': ['RingSpellDamageAsExtraFire', 'RingSpellDamageAsExtraCold', 'RingSpellDamageAsExtraLightning'], 'Morbid Magic': ['RingSpellDamageAsExtraChaos', 'RingSpellImpaleEffect'],
    'Unrestrained': ['RingMaximumElementalInfusion', 'RingExposureEffect'], 'Beyond the Body': ['RingDamageTakenFromManaBeforeLife', 'RingMaximumInvocationEnergy'],
    'Legion from Beyond: Multitudes': ['RingTemporaryMinionLimit'],
    "Shepherd's Touch": ['BeltMinionReservationEfficiency', 'BeltMinionMeleeSplash', 'BeltMinionDuration'], 'Beyond Death': ['BeltArchonUndeathOnOfferingUse', 'BeltDamageRemovedFromSpectres'],
    'Strength of the Crypt': ['BeltMinionDamagePerDifferentCommandSkillUsedLast15Seconds', 'BeltMinionsGiganticRevivedRecently', 'BeltMinionAdditionalProjectileChance'],
    'Arcane Possession': ['BeltArchonEffect', 'BeltArchonDuration'], 'Abberant Power': ['BeltSealGainFrequency', 'BeltSpellElementalAilmentMagnitude'],
    'Extract the Elements': ['BeltFireDamageIfFireInfusionCollectedLast8Seconds', 'BeltColdDamageIfColdInfusionCollectedLast8Seconds', 'BeltLightningDamageIfLightningInfusionCollectedLast8Seconds', 'BeltChanceToNotConsumeInfusionIfLostArchonPast6Seconds'],
}


def lade(pfad):
    with open(pfad, encoding='utf-8') as f:
        return json.load(f)


def saetze(zeilen):
    """Das Spiel bricht lange Saetze um. Hier bleibt nur ein Umbruch, wo ein neuer Satz oder ein Listenpunkt beginnt."""
    aus = []
    for e in zeilen:
        rest = [x.strip()[:1] for x in e.split('\n')[1:]]
        aus.append(e if '\u2022' in rest or sum(x.isdigit() for x in rest) > 1 else einzeilig(e, e))
    return aus


def pob_saetze(zeilen):
    """Path of Building trennt umgebrochene Saetze in mehrere Zeilen. Beginnt eine mit einem Kleinbuchstaben, gehoert sie zur vorigen."""
    aus = []
    for z in zeilen:
        for x in z.split('\n'):
            if aus and x[:1].islower():
                aus[-1] += ' ' + x
            else:
                aus.append(x)
    return aus


def bogen(a, b, spline, mitte, radien):
    """Halbmesser mit Vorzeichen. Mittelpunkt = Mitte der Strecke + Vorzeichen * h * (dy, -dx) / Laenge."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    lang = math.hypot(dx, dy)
    if spline and abs(spline) < len(radien):
        r = radien[abs(spline)]
        return int(math.copysign(r, spline)) if lang and lang < 2 * r else 0
    if spline == 0 and mitte:  # beide auf derselben Bahn derselben Gruppe
        r, mx, my = mitte
        if not lang or lang >= 2 * r:
            return 0
        h = math.sqrt(r * r - lang * lang / 4)
        px, py = (a[0] + b[0]) / 2 + h * dy / lang, (a[1] + b[1]) / 2 - h * dx / lang
        return r if math.hypot(px - mx, py - my) < 2 else -r
    return 0


def pob_baum(pob):
    """Der neueste Baum aus Path of Building oder None."""
    alle = glob.glob(f'{glob.escape(pob)}/src/TreeData/*/tree.json')
    alle = [p for p in alle if re.fullmatch(r'\d+_\d+', os.path.basename(os.path.dirname(p)))]
    if not alle:
        return None
    return lade(max(alle, key=lambda p: [int(x) for x in os.path.basename(os.path.dirname(p)).split('_')]))


def baue(ordner, pob, uebersetzung, rein):
    """uebersetzung(dateien) liefert englische Zeilen zu Werten, rein() entfernt die Auszeichnung des Spiels."""
    woerter, mods = lade(f'{ordner}/keywords.json'), lade(f'{ordner}/mods.json')
    dinge = {x['name'] for x in lade(f'{ordner}/base_items.json').values() if x['release_state'] != 'unreleased'}
    dazu = {}

    def sorten(name):
        """Was in den Spieltexten fehlt, siehe GENESIS. None, wenn etwas davon nicht mehr in den Spieldaten steht."""
        if name in GENESIS:
            l = GENESIS[name]
            return ['s', list(l)] if all(x in dinge or not re.search(r'(Catalyst|Orb|Amulet|Ring)$', x) for x in l) else None
        l = [f'GenesisTree{x}Crafted' for x in GENESIS_MODS[name]]
        return ['m', [rein(mods[x]['text']) for x in l]] if all(x in mods for x in l) else None

    def startname(k, h, nachbar):
        """Startknoten haben keinen Namen: im Atlas zaehlt der Teilbaum, im Genesis-Baum die Fruchthoehle daneben."""
        teil = (k.get('atlas_subtree') or {}).get('id')
        if teil:
            return woerter[ATLAS_TEIL[teil]]['term'] if ATLAS_TEIL.get(teil) in woerter else teil
        return nachbar or ('Atlas' if k.get('is_atlas_root') else '')
    texte, nummer, ohne, fehlt = [], {}, [], set()

    def text(name, zeilen):
        t = (rein(name), '\n'.join(rein(z) for z in zeilen))
        if t not in nummer:
            nummer[t] = len(texte)
            texte.append(list(t))
        return nummer[t]

    pb = pob_baum(pob)
    pknoten = (pb or {}).get('nodes', {})
    karten, kennung_text = {}, {}
    asz = lade(f'{ordner}/ascendancies.json')
    wach = {k for k, a in asz.items() if a.get('name') and 'DNT' not in a['name'] and not a.get('disabled')}
    for buchstabe, datei in BLAETTER.items():
        b_en = lade(f'{ordner}/passive_skill_trees/{datei}.json')
        p_en, radien, je_bahn = b_en['passives'], b_en['orbit_radii'], b_en['skills_per_orbit']
        worte = uebersetzung(STATS[buchstabe])
        ort, kanten = {}, {}
        for gr in b_en['groups']:
            for p in gr['passives']:
                r, w = radien[p['radius']], 2 * math.pi * p['position_clockwise'] / je_bahn[p['radius']]
                ort[p['hash']] = (gr['x'] + r * math.sin(w), gr['y'] - r * math.cos(w), id(gr), p['radius'], (r, gr['x'], gr['y']))
        for gr in b_en['groups']:
            for p in gr['passives']:
                for ziel, spline in zip(p['connections'], p['splines']):
                    paar = (min(p['hash'], ziel), max(p['hash'], ziel))
                    if ziel in ort and ziel != p['hash'] and paar not in kanten:  # ein Knoten der Spieldaten zeigt auf sich selbst
                        kanten[paar] = (p['hash'], ziel, spline)
        wurzeln, verbunden = set(b_en['roots']), {h for paar in kanten for h in paar}

        def blatt(h):
            """Auf welche Karte gehoert der Knoten? None = nirgends."""
            k = p_en.get(str(h))
            if not k or k['is_icon_only'] or 'DNT' in k['name'] or 'DNT' in k.get('id', ''):
                return None
            a = k.get('ascendancy')
            if a:
                return a if a in wach else None
            return buchstabe if h in wurzeln or h in verbunden else None

        wo = {h: blatt(h) for h in ort}
        for h in sorted(ort, key=lambda x: (ort[x][1], ort[x][0])):
            karte = wo[h]
            if not karte:
                continue
            k, pk = p_en[str(h)], pknoten.get(str(h), {}) if buchstabe == 'p' else {}
            if h in wurzeln and not k['name']:
                nah = [z if a == h else a for a, z, _ in kanten.values() if h in (a, z)] if buchstabe == 'g' else []
                nah = [p_en[str(x)]['name'] for x in nah if p_en[str(x)]['name']]
                k = dict(k, name=startname(k, h, nah[0] if nah else None))
            if buchstabe == 'g' and k['name'] in {**GENESIS, **GENESIS_MODS}:
                s = sorten(k['name'])
                if s:
                    dazu[str(h)] = s
                else:
                    fehlt.add('Genesis: ' + k['name'])
            zeilen = saetze(worte.zeilen(k['stats']))
            wahl = pk.get('options') if isinstance(pk.get('options'), list) and not pk.get('isAttribute') else None
            if pk.get('name') == k['name'] and (not zeilen or wahl) and pk.get('stats'):
                zeilen = pob_saetze(pk['stats'])
            if wahl:  # was bei jeder Auswahl gleich ist, steht schon beim Knoten
                dazu[str(h)] = ['w', [[rein(o['name']), '\n'.join(rein(z) for z in pob_saetze(o['stats']) if z not in zeilen)] for o in wahl]]
            if k['stats'] and not zeilen and str(h) not in dazu:
                ohne.append(f"{buchstabe} {h} {k['name']}: {' '.join(k['stats'])}")
            art = ('start' if h in wurzeln or k['is_ascendancy_starting_node'] else 'schluessel' if k['is_keystone'] else 'fassung' if k['is_jewel_socket']
                   else 'bekannt' if k['is_notable'] else 'attribut' if 'display_passive_attribute_text' in k['stats'] else 'klein')
            m = karten.setdefault(karte, {'n': [], 'k': [], 'w': [], 'nr': {}})
            nr = m['nr'][h] = len(m['nr'])
            kennung_text[h] = text(k['name'], zeilen)
            m['n'] += [h, round(ort[h][0]), round(ort[h][1]), ART[art] + (FREI if k['is_free'] else 0), kennung_text[h]]
            if art == 'start':
                m['w'].append(nr)
        for a, z, spline in kanten.values():
            if wo[a] and wo[a] == wo[z]:
                m, gleich = karten[wo[a]], ort[a][2:4] == ort[z][2:4] and ort[a][3]
                m['k'] += [m['nr'][a], m['nr'][z], bogen(ort[a], ort[z], spline, ort[a][4] if gleich else None, radien)]

    # ---- Klassen, ihre Aszendenzen und was bei ihnen anders ist
    bei = {rolle: int(h) for h, k in pknoten.items() for rolle in k.get('classesStart', [])}
    anders, nur, klassen, fassungen = {}, {}, [], {}
    for h, k in pknoten.items():
        h = int(h)
        if h not in kennung_text:
            continue
        if k.get('isSwitchable'):
            for wer, o in k['options'].items():
                if 'stats' not in o and 'name' not in o:
                    continue
                neu = text(o.get('name', k['name']), pob_saetze(o.get('stats', k['stats'])))
                if neu != kennung_text[h]:
                    anders.setdefault(str(h), {})[wer] = neu
        for a in ([k['unlockConstraint']] if 'unlockConstraint' in k else []):
            nur[str(h)] = a.get('ascendancy', '')
    asz_name = {a['name']: k for k, a in asz.items() if k in wach}
    nur = {h: asz_name[a] for h, a in nur.items() if a in asz_name}
    for e in lade(f'{ordner}/characters.json'):
        meine = []
        for k in sorted(wach):
            grund = asz[k].get('overrides_ascendancy') or k
            grund = grund if isinstance(grund, str) and grund in karten else re.sub(r'(\d)[a-z]$', r'\1', k)
            if re.sub(r'\d.*$', '', k) == e['name'] and grund in karten:
                meine.append([k, rein(asz[k]['name']), grund, asz[k]['name'] if grund != k else ''])
        if meine and e['name'] in bei:
            klassen.append([e['name'], rein(e['name']), bei[e['name']], meine])
    for m in karten.values():
        del m['nr']
    benutzt = {x for _, _, _, l in klassen for a in l for x in (a[0], a[2])} | set(BLAETTER)
    karten = {k: m for k, m in karten.items() if k in benutzt}
    return {'texte': texte, 'klassen': klassen, 'karten': karten, 'anders': anders, 'nur': nur, 'dazu': dazu}, ohne, sorted(fehlt)
