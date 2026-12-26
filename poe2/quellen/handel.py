"""Verknuepft Mods mit den Such-Kennungen der offiziellen Handelsseite.

Quelle ist TradeSiteStats.lua aus Path of Building (MIT), eine Kopie der Liste, die die Handelsseite selbst benutzt."""
import re
from collections import defaultdict

from spieltexte import schablone

ARTEN = {'explicit': 1, 'desecrated': 2, 'fractured': 4, 'crafted': 8, 'sanctum': 16}  # sanctum: Reliquien
EINTRAG = re.compile(r'\["id"\] = "(\w+)\.(stat_\d+)",\s*\["text"\] = "((?:[^"\\]|\\.)*)"')
ZAHL_ODER_RAUTE = re.compile(r'#|\d+(?:\.\d+)?')


def _normal(text):
    text = re.sub(r'\[([^\[\]|]*\|)?([^\[\]]*)\]', r'\2', text.replace('\\n', ' ').replace('\n', ' '))
    return re.sub(r'\s+', ' ', text.lower().replace('+', '').replace(' (local)', '').replace(' (global)', '')).strip()


class Handelsliste:
    def __init__(self, pfad):
        """texte: Vorlage ohne Zahlen -> {Kennung: [Arten, welche Zahlen gesucht werden koennen]}"""
        self.texte = defaultdict(dict)
        with open(pfad, encoding='utf-8') as f:
            for art, nr, text in EINTRAG.findall(f.read()):
                if art not in ARTEN:
                    continue
                t = _normal(text)
                zahlen = ''.join(str(n) for n, x in enumerate(ZAHL_ODER_RAUTE.findall(t)) if x == '#')
                e = self.texte[ZAHL_ODER_RAUTE.sub('#', t)].setdefault(nr[5:], [0, zahlen])
                e[0] |= ARTEN[art]

    def zeile(self, z):
        """Eine Mod-Zeile -> [Zahlen, Kennung, Arten, Kennung, Arten …] oder 0. Zahlen '01' heisst: Mittel aus erster und zweiter."""
        s = _normal(schablone(z)[0])
        for versuch, dreht in ((s, False), (s.replace('reduced', 'increased').replace('less', 'more'), True), (re.sub(r'\ban additional\b', '# additional', s), True),
                               (re.sub(r'(arrow|projectile|charm slot)$', r'\1s', re.sub(r'\ban additional\b', '# additional', s)), True), (re.sub(r'(slot|metre|second|charge)s?\b', r'\1s', s), False)):
            t = self.texte.get(versuch)
            if t:
                return ['' if dreht else next(iter(t.values()))[1]] + [y for k, e in sorted(t.items()) for y in (int(k), e[0])]
        return 0

    @staticmethod
    def ueber_werte(text, stat_ids, uebersetzungen):
        """Notweg, wenn der Wortlaut abweicht: RePoE nennt die Kennungen auch je Spielwert."""
        eintraege = {id(e): e for i in stat_ids for e in [uebersetzungen.get(i)] if e}
        if len(eintraege) != 1:
            return 0
        t, rauten = {}, 1
        for x in next(iter(eintraege.values())).get('trade_stats') or []:
            if x['type'] in ARTEN and '|' not in x['id']:
                nr = int(x['id'].split('stat_')[1])
                t[nr] = t.get(nr, 0) | ARTEN[x['type']]
                rauten = x['text'].count('#')
        negativ = re.search(r'reduced|less|-\(?\d', text)
        return [''.join(map(str, range(rauten))) if rauten <= 2 and not negativ else ''] + [y for k, a in sorted(t.items()) for y in (k, a)] if t else 0

    def familien(self, mods, fam_nr, anzahl, stat_ids, uebersetzungen):
        """Je Mod-Familie eine Liste, passend zu den Zeilen ihres englischen Texts."""
        aus = [0] * anzahl
        for text, f, s in zip(mods, fam_nr, stat_ids):
            l = [self.zeile(z) for z in text.split('\n')]
            if len(l) > 1 and not all(l):  # manche Texte sind auf der Handelsseite ein einziger Eintrag ueber mehrere Zeilen
                ganz = self.zeile(text)
                if ganz:
                    l = [ganz] + [0] * (len(l) - 1)
            if not any(l):
                l[0] = self.ueber_werte(text, s, uebersetzungen)
            if not aus[f] or sum(map(bool, l)) > sum(map(bool, aus[f])):
                aus[f] = l
        return [x if x and any(x) else 0 for x in aus]
