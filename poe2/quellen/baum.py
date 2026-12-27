"""Die Karten der App: Passivbaum, Aszendenzen, Atlasbaum und Genesis-Baum.

Lage, Verbindungen und Texte kommen aus RePoE-fork. Was einzelne Klassen an derselben Stelle anders haben und welche Knoten nur
eine Aszendenz freischaltet, steht nur im Baum von Path of Building; fehlt er, fehlen nur diese Zusaetze.

Ergebnis (daten/baum.js):
  texte     [[Name deutsch, Name englisch, Zeilen deutsch, Zeilen englisch], ...]
  klassen   [[Kennung, Name deutsch, Name englisch, Startknoten, [[Aszendenz, deutsch, englisch, Karte, Fassung], ...]], ...]
  karten    {p: Passivbaum, a: Atlas, g: Genesis, Witch1: Aszendenz ...} mit
              n   [[Kennung, x, y, Art, Text], ...]   Art siehe ART
              k   [von, nach, Bogen, ...]             Bogen 0 = gerade, sonst Halbmesser, Vorzeichen = Seite des Mittelpunkts
              w   Startknoten (Nummern in n)
  anders    {Kennung: {Klasse: Text}}                 andere Fassung desselben Knotens
  nur       {Kennung: Aszendenz}                      nur mit dieser Aszendenz zu haben
  dazu      {Kennung: [Art, [deutsch, ...], [englisch, ...]]}   siehe GENESIS; Art 's' = Sorten, 'm' = angefertigte Mods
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
# Manche Knoten im Genesis-Baum nennen nur eine Ueberschrift ("Hervorgebrachte Gegenstaende koennen nicht sein:"). Was dazugehoert,
# fehlt in den Textvorlagen und ist hier von Hand ergaenzt, nach den Fan-Seiten in README.md (Dezember 2026). Gegenprobe mit den
# Spieldaten: alle 12 Katalysatoren, alle 10 einfachen Amulette und fast alle angefertigten Mods kommen dabei genau einmal vor.
ELEMENTE, ATTRIBUTE, VORRAT = [('Feuer', 'Fire'), ('Kälte', 'Cold'), ('Blitz', 'Lightning')], [('Stärke', 'Strength'), ('Geschick', 'Dexterity'), ('Intelligenz', 'Intelligence')], [('Leben', 'Life'), ('Mana', 'Mana')]
SEITEN = [('Präfix', 'Prefix'), ('Suffix', 'Suffix')]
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
    'Severed Veins': [('Fläschchen', 'Flasks'), ('Phiolen', 'Charms')], 'Whimpering Echos': SEITEN, 'Hollow Wailing': SEITEN,
    'Inherited Talents': ATTRIBUTE, 'Form or Focus': VORRAT, 'Imbue the Body': [(d + 'widerstand', e + ' Resistance') for d, e in ELEMENTE],
    'Evolved Hide': [('Rüstung', 'Armour'), ('Ausweichwert', 'Evasion'), ('Energieschild', 'Energy Shield')],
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


def saetze(zd, ze):
    """Das Spiel bricht lange Saetze um. Hier bleibt nur ein Umbruch, wo ein neuer Satz oder ein Listenpunkt beginnt."""
    if len(zd) != len(ze):
        return zd, ze
    aus_d, aus_e = [], []
    for d, e in zip(zd, ze):
        rest = [x.strip()[:1] for x in e.split('\n')[1:]]
        aufzaehlung = '\u2022' in rest or sum(x.isdigit() for x in rest) > 1
        aus_d.append(d if aufzaehlung else einzeilig(d, e))
        aus_e.append(e if aufzaehlung else einzeilig(e, e))
    return aus_d, aus_e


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


def baue(en_dir, de_dir, pob, uebersetzung, zeile_de, rein):
    """uebersetzung(ordner, sprache, dateien) liefert Zeilen zu Werten, zeile_de(Zeile) uebersetzt eine englische Zeile."""
    woerter_en, woerter_de = lade(f'{en_dir}/keywords.json'), lade(f'{de_dir}/keywords.json')
    dinge_en, dinge_de = lade(f'{en_dir}/base_items.json'), lade(f'{de_dir}/base_items.json')
    mods_en, mods_de = lade(f'{en_dir}/mods.json'), lade(f'{de_dir}/mods.json')
    ding_de = {x['name']: rein(dinge_de[k]['name']) for k, x in dinge_en.items() if k in dinge_de and x['release_state'] != 'unreleased'}
    dazu = {}

    def sorten(name):
        """Was in den Spieltexten fehlt, siehe GENESIS. None, wenn etwas davon nicht mehr in den Spieldaten steht."""
        if name in GENESIS:
            l = [x if isinstance(x, tuple) else (ding_de.get(x), x) for x in GENESIS[name]]
            return ['s', [d for d, _ in l], [e for _, e in l]] if all(d for d, _ in l) else None
        l = [f'GenesisTree{x}Crafted' for x in GENESIS_MODS[name]]
        return ['m', [rein(mods_de[x]['text']) for x in l], [rein(mods_en[x]['text']) for x in l]] if all(x in mods_en and x in mods_de for x in l) else None

    def startname(k, h, nachbar):
        """Startknoten haben keinen Namen: im Atlas zaehlt der Teilbaum, im Genesis-Baum die Fruchthoehle daneben."""
        teil = (k.get('atlas_subtree') or {}).get('id')
        if teil:
            w = ATLAS_TEIL.get(teil)
            return (woerter_de[w]['term'], woerter_en[w]['term']) if w in woerter_en and w in woerter_de else (teil, teil)
        if nachbar:
            return nachbar
        return ('Atlas', 'Atlas') if k.get('is_atlas_root') else ('', '')
    texte, nummer, ohne, fehlt = [], {}, [], set()

    def text(nd, ne, zd, ze):
        t = (rein(nd), rein(ne), '\n'.join(zd), '\n'.join(ze))
        if t not in nummer:
            nummer[t] = len(texte)
            texte.append(list(t))
        return nummer[t]

    pb = pob_baum(pob)
    pknoten = (pb or {}).get('nodes', {})
    karten, name_de, kennung_text = {}, {}, {}
    asz_en, asz_de = lade(f'{en_dir}/ascendancies.json'), lade(f'{de_dir}/ascendancies.json')
    wach = {k for k, a in asz_en.items() if a.get('name') and 'DNT' not in a['name'] and not a.get('disabled')}
    for buchstabe, datei in BLAETTER.items():
        b_en, b_de = lade(f'{en_dir}/passive_skill_trees/{datei}.json'), lade(f'{de_dir}/passive_skill_trees/{datei}.json')['passives']
        p_en, radien, je_bahn = b_en['passives'], b_en['orbit_radii'], b_en['skills_per_orbit']
        ue_de, ue_en = uebersetzung(de_dir, 'German', STATS[buchstabe]), uebersetzung(en_dir, 'English', STATS[buchstabe])
        ort, kanten = {}, {}
        for gr in b_en['groups']:
            for p in gr['passives']:
                r, w = radien[p['radius']], 2 * math.pi * p['position_clockwise'] / je_bahn[p['radius']]
                ort[p['hash']] = (gr['x'] + r * math.sin(w), gr['y'] - r * math.cos(w), id(gr), p['radius'], (r, gr['x'], gr['y']))
        for gr in b_en['groups']:
            for p in gr['passives']:
                for ziel, spline in zip(p['connections'], p['splines']):
                    paar = (min(p['hash'], ziel), max(p['hash'], ziel))
                    if ziel in ort and paar not in kanten:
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
            k, g = p_en[str(h)], b_de.get(str(h)) or p_en[str(h)]
            if h in wurzeln and not k['name']:
                nah = [z if a == h else a for a, z, _ in kanten.values() if h in (a, z)] if buchstabe == 'g' else []
                nah = [str(x) for x in nah if p_en[str(x)]['name']]
                nd, ne = startname(k, h, (b_de[nah[0]]['name'], p_en[nah[0]]['name']) if nah else None)
                k, g = dict(k, name=ne), dict(g, name=nd)
            if buchstabe == 'g' and k['name'] in {**GENESIS, **GENESIS_MODS}:
                s = sorten(k['name'])
                if s:
                    dazu[str(h)] = s
                else:
                    fehlt.add('Genesis: ' + k['name'])
            zd, ze = saetze(ue_de.zeilen(k['stats']), ue_en.zeilen(k['stats']))
            if k['stats'] and not ze:
                ohne.append(f"{buchstabe} {h} {k['name']}: {' '.join(k['stats'])}")
            art = ('start' if h in wurzeln or k['is_ascendancy_starting_node'] else 'schluessel' if k['is_keystone'] else 'fassung' if k['is_jewel_socket']
                   else 'bekannt' if k['is_notable'] else 'attribut' if 'display_passive_attribute_text' in k['stats'] else 'klein')
            m = karten.setdefault(karte, {'n': [], 'k': [], 'w': [], 'nr': {}})
            nr = m['nr'][h] = len(m['n'])
            name_de.setdefault(k['name'], g['name'])
            kennung_text[h] = text(g['name'], k['name'], zd, ze)
            m['n'].append([h, round(ort[h][0]), round(ort[h][1]), ART[art] + (FREI if k['is_free'] else 0), kennung_text[h]])
            if art == 'start':
                m['w'].append(nr)
        for a, z, spline in kanten.values():
            if wo[a] and wo[a] == wo[z]:
                m, gleich = karten[wo[a]], ort[a][2:4] == ort[z][2:4] and ort[a][3]
                m['k'] += [m['nr'][a], m['nr'][z], bogen(ort[a], ort[z], spline, ort[a][4] if gleich else None, radien)]

    # ---- Klassen, ihre Aszendenzen und was bei ihnen anders ist
    held_en, held_de = lade(f'{en_dir}/characters.json'), lade(f'{de_dir}/characters.json')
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
                zeilen, zd = o.get('stats', k['stats']), []
                for z in zeilen:
                    d = zeile_de(z)
                    if not d:
                        fehlt.add(z)
                    zd += (d or z).split('\n')
                nd = name_de.get(o.get('name', k['name']))
                if not nd:
                    fehlt.add('Name: ' + o['name'])
                neu = text(nd or o['name'], o.get('name', k['name']), zd, [y for z in zeilen for y in z.split('\n')])
                if neu != kennung_text[h]:
                    anders.setdefault(str(h), {})[wer] = neu
        for a in ([k['unlockConstraint']] if 'unlockConstraint' in k else []):
            nur[str(h)] = a.get('ascendancy', '')
    asz_name = {a['name']: k for k, a in asz_en.items() if k in wach}
    nur = {h: asz_name[a] for h, a in nur.items() if a in asz_name}
    for e, d in zip(held_en, held_de):
        meine = []
        for k in sorted(wach):
            grund = asz_en[k].get('overrides_ascendancy') or k
            grund = grund if isinstance(grund, str) and grund in karten else re.sub(r'(\d)[a-z]$', r'\1', k)
            if re.sub(r'\d.*$', '', k) == e['name'] and grund in karten:
                meine.append([k, rein(asz_de[k]['name']), rein(asz_en[k]['name']), grund, asz_en[k]['name'] if grund != k else ''])
        if meine and e['name'] in bei:
            klassen.append([e['name'], rein(d['name']), rein(e['name']), bei[e['name']], meine])
    for m in karten.values():
        del m['nr']
    benutzt = {x for _, _, _, _, l in klassen for a in l for x in (a[0], a[3])} | set(BLAETTER)
    karten = {k: m for k, m in karten.items() if k in benutzt}
    return {'texte': texte, 'klassen': klassen, 'karten': karten, 'anders': anders, 'nur': nur, 'dazu': dazu}, ohne, sorted(fehlt)
