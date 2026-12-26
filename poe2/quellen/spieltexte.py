"""Hilfen fuer die Spieltexte: Auszeichnungen entfernen, Werte einsetzen, Englisch -> Deutsch."""
import html
import json
import os
import re

MARKE = re.compile(r'\[([^\[\]|]*)(?:\|([^\[\]]*))?\]')
FALL = re.compile(r'<(?:el)?if:([A-Z]+)>\{([^{}]*)\}')
ZAHL = re.compile(r'\(\s*-?\d+(?:\.\d+)?\s*[-–]\s*-?\d+(?:\.\d+)?\s*\)|\d+(?:\.\d+)?')


def lade(pfad):
    with open(pfad, encoding='utf-8') as f:
        return json.load(f)


def ohne_faelle(text):
    """Deutsche Mod-Namen haben je Geschlecht eine Form: <if:MS>{Heiler}<elif:FS>{Heile}. Wir nehmen die erste."""
    if '<if:' not in text and '<elif:' not in text:
        return text
    erster = {}
    for art, wort in FALL.findall(text):
        erster.setdefault(art, wort)
    wahl = erster.get('MS') or next(iter(erster.values()), '')
    return FALL.sub('', text).strip() + wahl if not FALL.sub('', text).strip() else FALL.sub('', text).strip() + ' ' + wahl


def rein(text, begriffe=None):
    """[Schluessel|Anzeige] -> Anzeige, [Schluessel] -> Begriff aus dem Glossar oder Schluessel."""
    if not text:
        return ''

    def ersatz(m):
        if m.group(2) is not None:
            return m.group(2)
        if begriffe and m.group(1) in begriffe and begriffe[m.group(1)]:
            return begriffe[m.group(1)]
        return m.group(1)
    vorher = None
    while vorher != text:
        vorher = text
        text = MARKE.sub(ersatz, text)
    text = ohne_faelle(text)
    text = html.unescape(text).replace('\r', '').replace('\u00a0', ' ')
    return '\n'.join(re.sub(r'[ \t]+', ' ', z).strip() for z in text.split('\n')).strip()


def schablone(text):
    """Zahlen und Spannen durch # ersetzen; gibt (Schablone, Zahlen) zurueck."""
    zahlen = ZAHL.findall(text)
    return ZAHL.sub('#', text), zahlen


# ---- Werte-Umrechnungen der Spieldaten (index_handlers) ----
def _mal(f, nk=None):
    def g(v):
        r = v * f
        return round(r, nk) if nk is not None else r
    return g


UMRECHNEN = {
    'negate': lambda v: -v,
    'double': lambda v: v * 2,
    'negate_and_double': lambda v: -2 * v,
    'per_minute_to_per_second': _mal(1 / 60, 1),
    'per_minute_to_per_second_0dp': _mal(1 / 60, 0),
    'per_minute_to_per_second_1dp': _mal(1 / 60, 1),
    'per_minute_to_per_second_2dp': _mal(1 / 60, 2),
    'per_minute_to_per_second_2dp_if_required': _mal(1 / 60, 2),
    'milliseconds_to_seconds': _mal(1 / 1000, 2),
    'milliseconds_to_seconds_0dp': _mal(1 / 1000, 0),
    'milliseconds_to_seconds_1dp': _mal(1 / 1000, 1),
    'milliseconds_to_seconds_2dp': _mal(1 / 1000, 2),
    'milliseconds_to_seconds_2dp_if_required': _mal(1 / 1000, 2),
    'deciseconds_to_seconds': _mal(1 / 10, 1),
    'divide_by_two_0dp': _mal(1 / 2, 0),
    'divide_by_three': _mal(1 / 3, 2),
    'divide_by_four': _mal(1 / 4, 2),
    'divide_by_five': _mal(1 / 5, 1),
    'divide_by_six': _mal(1 / 6, 2),
    'divide_by_ten_0dp': _mal(1 / 10, 0),
    'divide_by_ten_1dp': _mal(1 / 10, 1),
    'divide_by_ten_1dp_if_required': _mal(1 / 10, 1),
    'divide_by_twelve': _mal(1 / 12, 1),
    'divide_by_fifteen_0dp': _mal(1 / 15, 0),
    'divide_by_twenty_then_double_0dp': _mal(1 / 10, 0),
    'divide_by_fifty': _mal(1 / 50, 2),
    'divide_by_one_hundred': _mal(1 / 100, 2),
    'divide_by_one_hundred_0dp': _mal(1 / 100, 0),
    'divide_by_one_hundred_1dp': _mal(1 / 100, 1),
    'divide_by_one_hundred_2dp': _mal(1 / 100, 2),
    'divide_by_one_hundred_2dp_if_required': _mal(1 / 100, 2),
    'divide_by_one_hundred_and_negate': lambda v: round(-v / 100, 2),
    'divide_by_one_thousand': _mal(1 / 1000, 2),
    '30%_of_value': _mal(0.3, 1),
    '60%_of_value': _mal(0.6, 1),
    'times_twenty': _mal(20),
    'times_one_point_five': _mal(1.5, 1),
    'old_leech_percent': _mal(1 / 5, 2),
    'old_leech_permyriad': _mal(1 / 500, 2),
    'multiplicative_damage_modifier': lambda v: v + 100,
    'multiply_by_ten': _mal(10),
    'multiply_by_four': _mal(4),
    'plus_two_hundred': lambda v: v + 200,
    'invert_chance': lambda v: 100 - v,
}


def zahl(v):
    if isinstance(v, float):
        v = round(v, 3)
        if v == int(v):
            v = int(v)
    return str(v)


class Uebersetzung:
    """Setzt Werte in die Textvorlagen des Spiels ein (stat_translations)."""

    def __init__(self, ordner, sprache, begriffe, dateien):
        self.sprache = sprache
        self.begriffe = begriffe
        self.nach_id = {}
        self.eintraege = []
        for d in dateien:
            for e in lade(os.path.join(ordner, d)):
                self.eintraege.append(e)
                for i in e['ids']:
                    self.nach_id.setdefault(i, e)

    def zeilen(self, werte):
        """werte: {stat_id: zahl} -> Liste fertiger Textzeilen."""
        fertig, zeilen = set(), []
        for sid in werte:
            e = self.nach_id.get(sid)
            if e is None or id(e) in fertig:
                continue
            fertig.add(id(e))
            zahlen = [werte.get(i, 0) for i in e['ids']]
            for v in e.get(self.sprache) or []:
                passt = True
                for b, w in zip(v['condition'], zahlen):
                    drin = not ((b.get('min') is not None and w < b['min']) or (b.get('max') is not None and w > b['max']))
                    if b.get('negated'):
                        drin = not drin
                    if not drin:
                        passt = False
                        break
                if passt:
                    zeilen.append(self._einsetzen(v, zahlen))
                    break
        return [z for z in zeilen if z]

    def _einsetzen(self, v, zahlen):
        aus = []
        for n, w in enumerate(zahlen):
            for h in (v['index_handlers'][n] if n < len(v['index_handlers']) else []):
                w = UMRECHNEN.get(h, lambda x: x)(w)
            f = v['format'][n] if n < len(v['format']) else '#'
            if f == 'ignore':
                aus.append('')
            elif f.startswith('+'):
                aus.append(('+' if w >= 0 else '') + zahl(w))
            else:
                aus.append(zahl(w))
        text = v['string']
        for n, a in enumerate(aus):
            text = text.replace('{%d}' % n, a)
        return rein(text, self.begriffe)


def einzeilig(text, wie=None):
    """Zeilen verbinden. Mit wie = englischer Text bleibt der Umbruch dort, wo im Englischen ein neuer Satz beginnt."""
    if wie:
        z, neu = [x.strip() for x in text.split('\n')], [x.strip()[:1].isupper() for x in wie.split('\n')[1:]]
        if len(z) - 1 == len(neu):
            return z[0] + ''.join(('\n' if n else ' ') + y for n, y in zip(neu, z[1:]))
        if len(z) - 1 == sum(neu):
            return '\n'.join(z)
    return re.sub(r'\s*\n\s*', ' ', text)


def reihenfolge(von, nach):
    """An welcher Stelle steht jede Zahl der Uebersetzung im Original?"""
    folge, frei = [], list(range(len(von)))
    for x in nach:
        k = next(j for j in frei if von[j] == x)
        frei.remove(k)
        folge.append(k)
    return folge


class ZeilenUebersetzer:
    """Uebersetzt fertige englische Zeilen ueber die Vorlagen des Spiels ins Deutsche."""

    def __init__(self, en_ordner, de_ordner, en_begriffe, de_begriffe, dateien, en_mods, de_mods):
        self.vorlagen = {}
        self.ganz = {}  # mehrzeilige Texte, zu einer Zeile verbunden
        for d in dateien:
            en = lade(os.path.join(en_ordner, d))
            de = lade(os.path.join(de_ordner, d))
            nach = {tuple(e['ids']): e for e in de}
            for e in en:
                g = nach.get(tuple(e['ids']))
                if not g:
                    continue
                for a, b in zip(e.get('English') or [], g.get('German') or []):
                    self._merke(a, b, en_begriffe, de_begriffe)
        self.fertig = {}
        for i, m in en_mods.items():
            g = de_mods.get(i)
            if not g or not m.get('text') or not g.get('text'):
                continue
            te, td = rein(m['text'], en_begriffe), rein(g['text'], de_begriffe)
            if '\n' in te:
                (sa, na), (sb, nb) = schablone(einzeilig(te)), schablone(einzeilig(td, te))
                if sorted(na) == sorted(nb):
                    self.ganz.setdefault(sa.lower(), (sb, reihenfolge(na, nb)))
            ze, zd = te.split('\n'), td.split('\n')
            paare = list(zip(ze, zd)) if len(ze) == len(zd) else [(te, td)]
            if len(paare) > 1 and any(len(schablone(a)[1]) != len(schablone(b)[1]) for a, b in paare):
                continue  # Zahlen wechseln die Zeile: steht schon in self.ganz
            for a, b in paare:
                sa, na = schablone(a)
                sb, nb = schablone(b)
                if len(na) != len(nb):
                    continue
                folge = reihenfolge(na, nb) if sorted(na) == sorted(nb) else list(range(len(na)))
                self.fertig.setdefault(sa.lower(), (sb, folge))

    def _merke(self, a, b, eb, db):
        def vor(v, begriffe):
            t = rein(v['string'], begriffe)
            for n, f in enumerate(v['format']):
                t = t.replace('{%d}' % n, '\x01%d\x01' % n if f != 'ignore' else '')
                if f.startswith('+'):
                    t = t.replace('\x01%d\x01' % n, '+\x01%d\x01' % n)
            return t
        ta, tb = vor(a, eb), vor(b, db)
        za, zb = ta.split('\n'), tb.split('\n')
        paare = [(x, y, self.vorlagen) for x, y in (zip(za, zb) if len(za) == len(zb) else [(ta, tb)])]
        if len(za) > 1:
            paare.append((einzeilig(ta), einzeilig(tb, ta), self.ganz))
        fertig = [(x, self._vorlage(x, y), wohin) for x, y, wohin in paare]
        if any(v is None for _, v, w in fertig if w is self.vorlagen):  # Zahlen wechseln beim Uebersetzen die Zeile: nur als Ganzes brauchbar
            fertig = [e for e in fertig if e[2] is self.ganz]
        for x, v, wohin in fertig:
            if v:
                wohin.setdefault(v[0], v[1:])

    @staticmethod
    def _vorlage(x, y):
        """Englische Vorlage x und deutsche y -> (Schluessel, Zieltext mit #, Reihenfolge der Zahlen); None, wenn sie nicht zusammenpassen."""
        ordnung = re.findall(r'\x01(\d+)\x01|(\d+(?:\.\d+)?)', x)
        schluessel = re.sub(r'\x01\d+\x01|\d+(?:\.\d+)?', '#', x)
        ziel, folge = '', []
        platz = {o[0]: n for n, o in enumerate(ordnung) if o[0]}
        feste = [n for n, o in enumerate(ordnung) if not o[0]]
        for t in re.split(r'(\x01\d+\x01|\d+(?:\.\d+)?)', y):
            m = re.fullmatch(r'\x01(\d+)\x01', t)
            if m:
                if m.group(1) not in platz:
                    return None
                ziel += '#'
                folge.append(platz[m.group(1)])
            elif re.fullmatch(r'\d+(?:\.\d+)?', t):
                gleich = [n for n in feste if ordnung[n][1] == t]
                if gleich:
                    ziel += '#'
                    folge.append(gleich[0])
                else:
                    ziel += t
            else:
                ziel += t
        return schluessel.lower(), ziel, folge

    def __call__(self, zeile):
        s, z = schablone(zeile)
        for quelle in (self.fertig, self.vorlagen, self.ganz):
            t = quelle.get(s.lower())
            if t:
                teile = t[0].split('#')
                if len(teile) - 1 != len(t[1]) or any(k >= len(z) for k in t[1]):
                    continue
                aus = teile[0]
                for k, rest in zip(t[1], teile[1:]):
                    aus += z[k] + rest
                return aus
        return None
