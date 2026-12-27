"""Dauerhafte Belohnungen der Kampagne, von Hand gepflegt (Stand Version 1.0.1).

Abgeglichen aus der Liste von PoE2DB, dem Wiki und mehreren Fan-Listen vom Dezember 2026; die Texte sind selbst geschrieben.
Namen setzt daten_bauen.py aus den Spieldaten ein:
  {g:G1_2}      Gebiet nach seiner Kennung (world_areas.json)
  {i:CroneDrop} Gegenstand nach dem letzten Teil seines Pfads (base_items.json)
  {Englisch|Deutsch}  Name, der in den Spieldaten fehlt. Ohne bekannten deutschen Namen steht nur der englische da.

Felder: id, a Akt (7 = Endspiel), g Gebiet, b Bild (Gegenstand oder Pfad unter Art/2DItems), r Belohnung, wer Kurztext,
tu Schritte, t eigener Titel, wahl [(Text, Bild, Belohnung)], fest Hinweis zur Wahl, tipp, rezept Name einer Runenform,
mehr (Seite der App, Linktext), art 'bank' fuer Werkbaenke.
Belohnung: punkte, wille, asz, leben, lebenp, manap, feuer, kalt, blitz, ele, phiole, st, ge, in.
"""

AKTE = [(1, 'Akt 1'), (2, 'Akt 2'), (3, 'Akt 3'), (4, 'Akt 4'), (5, 'Akt 5'), (6, 'Akt 6'), (7, 'Endspiel')]

BUCH = 'QuestItems/Skillbooks/BileSoakedTome'
AENDERN = 'Laut der Ankündigung zu 1.0 lässt sich die Wahl später dort ändern, wo du die passiven Fertigkeiten vergibst.'
FEST = 'Nach bisherigen Berichten lässt sich diese Wahl nicht mehr ändern. Meist lohnt sich der Widerstand, das Attribut nur, wenn dir genau das fehlt.'


def _taetowierung(kennung, wer, leer, farbe, name, klein, attribut):
    return {'id': kennung, 'a': 4, 'g': 'G4_4_2', 'b': leer.replace('Blank', ''), 'r': {}, 't': f'Tätowierung von {wer}', 'wer': f'Prüfung von {wer}',
            'tu': [f'Bestehe die Prüfung von <{wer}>.', f'Bring die Tätowierung ({{i:{leer}}}) zum Totem von Hinekora und wähle einen Bonus.', 'Benutze die fertige Tätowierung.'],
            'wahl': [(f'+5 % {name}', None, {farbe: 5}), (f'+5 {attribut}', None, {klein: 5})], 'fest': FEST}


BELOHNUNGEN = [
    # ---------------------------------------------------------------- Akt 1
    {'id': 'beira', 'a': 1, 'g': 'G1_2', 'b': 'CroneDrop', 'r': {'kalt': 10}, 'wer': '{Beira of the Rotten Pack|Beira des Verrotteten Rudels}',
     'tu': ['Besiege {Beira of the Rotten Pack|Beira des Verrotteten Rudels}.', 'Benutze den {i:CroneDrop}.']},
    {'id': 'umschmiedebank', 'a': 1, 'g': 'G1_8', 'b': 'Crimson Iron', 'r': {}, 'art': 'bank', 't': 'Umschmiedewerkbank', 'wer': 'Aufgabe von Varric',
     'tu': ['Folge der Aufgabe von <Varric> bis ins Mausoleum.', 'Benutze dort das Blutbecken und besiege den Akolythen, der erscheint.', 'Bring den {i:ReforgingHammer} zu Varric ins Lager.'],
     'tipp': 'Hier werden Schmiedespuren zu neuen, brüchigen Mods.', 'mehr': ('wissen/schmiedespuren', 'So funktionieren Schmiedespuren')},
    {'id': 'glockenkraehe', 'a': 1, 'g': 'G1_11', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{The Crowbell|Die Glockenkrähe}',
     'tu': ['Besiege {The Crowbell|Die Glockenkrähe}.', 'Benutze das {i:CrowbellSkillBook}.']},
    {'id': 'koenig', 'a': 1, 'g': 'G1_12', 'b': 'SpiritDraught1', 'r': {'wille': 30}, 'wer': '{The King in the Mists|Der König in den Nebeln}',
     'tu': ['Beende alle Rituale im Gebiet, danach erscheint der Boss.', 'Besiege {The King in the Mists|Der König in den Nebeln}.', 'Benutze den Schädel ({i:SpiritDraught1}).']},
    {'id': 'laute', 'a': 1, 'g': 'G1_13_1', 'b': 'Lute', 'r': {'punkte': 2}, 'wer': 'Unas Laute finden',
     'tu': ['Nimm {i:Lute} aus der Kiste im Bauernhaus.', 'Bring sie zu <Una> ins Lager.', 'Benutze das {i:UnaSkillBook}.']},
    {'id': 'zerlegebank', 'a': 1, 'g': 'G1_13_2', 'b': 'CraftingBenchTools', 'r': {}, 'art': 'bank', 't': 'Werkbank zum Zerlegen', 'wer': 'Werkzeug für Renly',
     'tu': ['Nimm die {i:CraftingBenchTools} aus der Schmiede im Dorf.', 'Bring sie zu <Renly> ins Lager.'],
     'tipp': 'Sie macht aus Gegenständen mit Fassungen oder Qualität wieder Material (Salvage Bench).'},
    {'id': 'lichtmess', 'a': 1, 'g': 'G1_15', 'b': 'ManorGargoyleDrop', 'r': {'leben': 20}, 'wer': '{Candlemass, the Living Rite|Lichtmess, Lebendiger Ritus}',
     'tu': ['Besiege {Candlemass, the Living Rite|Lichtmess, Lebendiger Ritus} auf der ersten Ebene.', 'Benutze die {i:ManorGargoyleDrop}.']},
    # ---------------------------------------------------------------- Akt 2
    {'id': 'aszendenz1', 'a': 2, 'g': 'G2_13', 'b': 'SanctumKeyQuest', 'r': {'asz': 2}, 'wer': 'Erste Aszendenz',
     'tu': ['Im Gebiet {g:G2_2}: Befreie und besiege {Balbala, the Traitor|Balbala, die Verräterin}. Sie hat {i:SanctumKeyQuest}.', 'Bring sie in die {g:G2_13} und schaffe eine Ebene.',
            'Wähle am Altar deine Aszendenz.']},
    {'id': 'kabala', 'a': 2, 'g': 'G2_4_1', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Kabala, Constrictor Queen|Kabala, Würgekönigin}',
     'tu': ['Besiege {Kabala, Constrictor Queen|Kabala, Würgekönigin}.', 'Benutze das {i:SerpentClanCasterBossDrop}.'],
     'tipp': 'Nimm hier auch das {i:MedallionSerpentClan} mit, das brauchst du für den Phiolen-Platz.'},
    {'id': 'relikte', 'a': 2, 'g': 'G2_6', 'b': 'QuestItems/MedallionCombined', 'r': {'phiole': 1}, 'wer': 'Zwei Relikte zum Altar bringen',
     'tu': ['Besiege Schlangen im Gebiet {g:G2_4_1}, bis das {i:MedallionSerpentClan} fällt.', 'Besiege Hyänen im Gebiet {g:G2_5_2}, bis das {i:MedallionHyenaClan} fällt.',
            'Leg beide auf den Altar im Gebiet {g:G2_6}, nahe am Wegpunkt.', 'Wähle dort noch einen Bonus.'],
     'wahl': [('30 % erhöhte erhaltene Phiolenfüllungen', None, {}), ('30 % verlängerte Phiolen-Wirkdauer', None, {})], 'fest': 'Am Altar lässt sich die Wahl jederzeit ändern.'},
    {'id': 'abschiedsbrief', 'a': 2, 'g': 'G2_8', 'b': 'SuicideNote', 'r': {'punkte': 2}, 'wer': 'Brief für Shambrin',
     'tu': ['Am Fuß eines Turms liegt eine gefallene Dekhara. Nimm dort den {i:SuicideNote}.', 'Bring ihn zu <Shambrin> in die Karawane.', 'Benutze das {i:FinalLetterSkillBook}.']},
    {'id': 'schwestern', 'a': 2, 'g': 'G2_9_2', 'b': 'Greater Storm Rune', 'r': {'blitz': 10}, 'wer': '{Sisters of Garukhan|Schwestern von Garukhan}',
     'tu': ['Berühre im Gebiet den Schrein {Sisters of Garukhan|Schwestern von Garukhan}.']},
    # ---------------------------------------------------------------- Akt 3
    {'id': 'silberfaust', 'a': 3, 'g': 'G3_3', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Mighty Silverfist|Mächtige Silberfaust}',
     'tu': ['Besiege {Mighty Silverfist|Mächtige Silberfaust}.', 'Benutze das {i:QuadrillaSkillBook}.']},
    {'id': 'gift', 'a': 3, 'g': 'G3_4', 'b': 'SnakeLadyPotion', 'r': {}, 't': 'Giftgemisch deiner Wahl', 'wer': 'Gift für Servi',
     'tu': ['Nimm das {i:SnakeLadyPotion} von der Leiche im Nest der Schlangenpriesterin.', 'Bring es zu <Servi> ins Lager.', 'Wähle ein Gemisch und benutze es.'],
     'wahl': [('25 % erhöhte Betäubungsschwelle', 'SnakeLadyPotionConsumable', {}), ('30 % erhöhte Schwelle für elementare Beeinträchtigungen', 'SnakeLadyPotionConsumable2', {}),
              ('25 % erhöhte Manaregenerations-Rate', 'SnakeLadyPotionConsumable3', {})], 'fest': AENDERN},
    {'id': 'aszendenz2', 'a': 3, 'g': 'G3_10', 'b': 'UltimatumKeyQuest', 'r': {'asz': 2}, 'wer': 'Zweite Aszendenz',
     'tu': ['Im Gebiet {g:G3_5}: Besiege den Boss {Xyclucian, the Chimera|Xyclucian}. Er hat {i:UltimatumKeyQuest}.', 'Benutze sie am Tempel des Chaos und überstehe alle Runden.', 'Hol dir die Punkte am Altar.']},
    {'id': 'flammenkern', 'a': 3, 'g': 'G3_6_1', 'b': 'SoulCoreConsumable', 'r': {'feuer': 10}, 'wer': '{Blackjaw, the Remnant|Schwarzkiefer, das Überbleibsel}',
     'tu': ['Such im Gebiet nach einem Seelenkern ({i:VaalKeyGem}), es gibt mehrere davon.', 'Öffne damit die Tür zu {Blackjaw, the Remnant|Schwarzkiefer, das Überbleibsel} und besiege ihn.', 'Benutze den Kern ({i:SoulCoreConsumable}).']},
    {'id': 'moorhexe', 'a': 3, 'g': 'G3_7', 'b': 'SpiritDraught2', 'r': {'wille': 30}, 'wer': '{Ignagduk, the Bog Witch|Ignagduk, die Moorhexe}',
     'tu': ['Besiege {Ignagduk, the Bog Witch|Ignagduk, die Moorhexe}.', 'Benutze den Schädel ({i:SpiritDraught2}).']},
    {'id': 'meisterbank', 'a': 3, 'g': 'G3_9', 'b': 'VaalForgermasterHammer', 'r': {}, 'art': 'bank', 't': 'Werkbank des Schmiedemeisters', 'wer': '{Mektul, the Forgemaster|Mektul, der Schmiedemeister}',
     'tu': ['Besiege {Mektul, the Forgemaster|Mektul, der Schmiedemeister}.', 'Bring seinen Hammer ({i:VaalForgermasterHammer}) zu <Oswald> ins Lager.'],
     'tipp': 'Sie macht aus mehreren Gegenständen einen neuen, oft 3 zu 1 (Forgemaster’s Bench).', 'mehr': ('rezepte', 'Alle Rezepte der Werkbank')},
    {'id': 'opferherz', 'a': 3, 'g': 'G3_16', 'b': 'SacrificialHeart', 'r': {'punkte': 2}, 'wer': 'Opferherz am Altar',
     'tu': ['Besiege im Gebiet {g:G3_14} oder hier Kolosse der Vaal mit einem Behälter auf der Schulter, bis ein {i:SacrificialHeart} fällt.', 'Such den Opferaltar und nimm den {i:AggoratDagger}.', 'Leg das Herz auf den Altar und stich zu.']},
    # ---------------------------------------------------------------- Akt 4
    {'id': 'blindebestie', 'a': 4, 'g': 'G4_1_1', 'b': 'DigestedSulphitePotion', 'r': {'blitz': 10}, 'wer': '{The Blind Beast|Die blinde Bestie}',
     'tu': ['Besiege {The Blind Beast|Die blinde Bestie}, einen Boss abseits des Wegs.', 'Benutze den {i:DigestedSulphitePotion}.'], 'tipp': 'Manche Listen vergessen diese Belohnung.'},
    {'id': 'haiflosse', 'a': 4, 'g': 'G4_3_1', 'b': 'GreatWhiteOneDrop', 'r': {}, 't': 'Lektion deiner Wahl', 'wer': '{Great White One|Großer Weißer Hai}',
     'tu': ['Besiege {Great White One|Großer Weißer Hai} in der Haigrube.', 'Bring die {i:GreatWhiteOneDrop} zu <Kaimana>. Du findest sie je nach Fortschritt in {g:G4_11_1a} oder {g:G4_town}.', 'Wähle eine Lektion und benutze sie.'],
     'wahl': [('{i:KaomTotem}: 30 % erhöhte Rüstung, Ausweichwert und Energieschild', 'KaomTotem', {}),
              ('{i:RakiataTotem}: 15 % der Rüstung gelten auch für Elementarschaden, Abwendungswert in Höhe von 12 % des Ausweichwerts, Energieschild lädt 12 % früher auf', 'RakiataTotem', {})], 'fest': AENDERN},
    {'id': 'navali', 'a': 4, 'g': 'G4_4_1', 'b': 'QuestItems/GrandManaRuneCharged', 'r': {'manap': 5}, 'wer': 'Navali die Ehre erweisen',
     'tu': ['Geh durch die Prüfungen im Gebiet bis in die stille Halle dahinter.', 'Erweise am Altar <Navali> die Ehre.']},
    _taetowierung('tawhoa', 'Tawhoa', 'BlankTattoo1', 'blitz', 'Blitzwiderstand', 'ge', 'Geschick'),
    _taetowierung('tasalio', 'Tasalio', 'BlankTattoo2', 'kalt', 'Kältewiderstand', 'in', 'Intelligenz'),
    _taetowierung('ngamahu', 'Ngamahu', 'BlankTattoo3', 'feuer', 'Feuerwiderstand', 'st', 'Stärke'),
    {'id': 'yama', 'a': 4, 'g': 'G4_4_2', 'b': 'BlankTattoo4', 'r': {'punkte': 2}, 'wer': '{Yama The White|Yama, der Weiße}',
     'tu': ['Besiege {Yama The White|Yama, der Weiße} und nimm die {i:BlankTattoo4}.', 'Geh durch das Portal und sprich mit <Navali>.', 'Benutze die {i:Tattoo4}.']},
    {'id': 'gerechtigkeit', 'a': 4, 'g': 'G4_5_1', 'b': 'QuestItems/CrystalGoddess', 'r': {}, 't': 'Fläschchen-Bonus deiner Wahl', 'wer': '{Goddess of Justice|Göttin der Gerechtigkeit}',
     'tu': ['Besiege Gegner, bis der {i:PrisonKey} fällt, und öffne damit die Kapelle.', 'Wähle an der Statue {Goddess of Justice|Göttin der Gerechtigkeit} einen Bonus.'],
     'wahl': [('30 % erhöhte Lebenswiederherstellung von Fläschchen', None, {}), ('30 % erhöhte Manawiederherstellung von Fläschchen', None, {})], 'fest': 'An der Statue lässt sich die Wahl jederzeit ändern.'},
    {'id': 'omniphobia', 'a': 4, 'g': 'G4_2_2', 'b': 'BlindBeastSkillBook', 'r': {'punkte': 2}, 'wer': 'Omniphobia',
     'tu': ['Sprich im Gebiet mit <Tujen>, überstehe den Nebel und besiege <Omniphobia>.', 'Sprich in {g:G4_town} noch einmal mit Tujen.', 'Benutze das Buch ({i:BlindBeastSkillBook}).']},
    # ---------------------------------------------------------------- Akt 5
    {'id': 'wasserrad', 'a': 5, 'g': 'G5_3_1', 'b': 'WaterWheelVial', 'r': {'lebenp': 5}, 'wer': 'Das Wasserrad befreien',
     'tu': ['Sprich im Lager mit <Elwynian> über den Brunnen.', 'Zerstöre die Schabennester am Wasserrad.', 'Hol dir bei Elwynian die Phiole ({i:WaterWheelVial}) und benutze sie.']},
    {'id': 'thrax', 'a': 5, 'g': 'G5_6', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Thrax, Cyclops of Trarthus|Thrax, Zyklop von Trarthus}',
     'tu': ['Der Eingang zur Arena liegt im Gebiet {g:G5_5}.', 'Besiege {Thrax, Cyclops of Trarthus|Thrax, Zyklop von Trarthus} und nimm <Veronica> mit.', 'Bring Veronica zu <Cedrus> ins Lager.', 'Benutze das {i:CyclopsBossSkillBook}.']},
    {'id': 'pilzkrypta', 'a': 5, 'g': 'G5_8_2', 'b': 'SpiritDraught3', 'r': {'wille': 40}, 'wer': 'Das Herz der Pilzkrypta',
     'tu': ['Der Eingang liegt im Gebiet {g:G5_8_1}.', 'Zerstöre das Herz (Heart of the Blight) und besiege den Boss.', 'Benutze den Schädel ({i:SpiritDraught3}).']},
    {'id': 'armando', 'a': 5, 'g': 'G5_4', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Armando, the Showman|Armando, der Unterhalter}',
     'tu': ['Der Eingang liegt im Gebiet {g:G5_10} oder {g:G5_12}.', 'Besiege {Armando, the Showman|Armando, der Unterhalter}.', 'Benutze das {i:CrowbellSkillBook}.']},
    # ---------------------------------------------------------------- Akt 6
    {'id': 'oriana', 'a': 6, 'g': 'G6_5', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Oriana, the Fractured|Oriana, die Zersplitterte}',
     'tu': ['Rette zuerst alle drei Gefährten aus ihren Träumen.', 'Besiege {Oriana, the Fractured|Oriana, die Zersplitterte}.', 'Benutze das {i:OrianaSkillBook}, bevor du den Traum verlässt.']},
    {'id': 'bestie', 'a': 6, 'g': 'G6_6_2', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{The Beast|Die Bestie}',
     'tu': ['Besiege {The Beast|Die Bestie}, den letzten Boss der Kampagne.', 'Sprich danach mit <Doryani>. Er wartet hier: {g:G_Endgame_Town}.', 'Benutze das {i:BeastKilledSkillBook}.']},
    # ---------------------------------------------------------------- Endspiel
    {'id': 'aszendenz3', 'a': 7, 'g': None, 'b': 'SanctumKey', 'r': {'asz': 2}, 'wer': 'Dritte Aszendenz',
     'tu': ['Entweder {g:G2_13}: eine {i:SanctumKey} ab Stufe 60 mit drei Ebenen.', 'Oder {g:G3_10}: eine {i:UltimatumKey} mit zehn Runden. Die Angaben zur Stufe schwanken zwischen 60 und 65.', 'Hol dir die Punkte am Altar.']},
    {'id': 'aszendenz4', 'a': 7, 'g': None, 'b': 'UltimatumKey', 'r': {'asz': 2}, 'wer': 'Vierte Aszendenz',
     'tu': ['Entweder {g:G2_13}: eine {i:SanctumKey} ab Stufe 75 mit vier Ebenen, am Ende wartet {Zarokh, the Temporal|Zarokh, Meister der Zeit}.',
            'Oder {g:G3_10}: alle zehn Runden, danach {The Trialmaster|Der Prüfungsmeister}. Zu ihm kommst du nur mit {i:TrialmasterKey1}, {i:TrialmasterKey2} und {i:TrialmasterKey3}.', 'Hol dir die Punkte am Altar.']},
    {'id': 'olroth', 'a': 7, 'g': None, 'b': 'LogbookQuestRune1', 'r': {'punkte': 1}, 'wer': '{i:LogbookQuestRune1}', 'rezept': "Olroth's Boon"},
    {'id': 'vorana', 'a': 7, 'g': None, 'b': 'LogbookQuestRune2', 'r': {'ele': 5}, 'wer': '{i:LogbookQuestRune2}', 'rezept': "Vorana's Boon"},
    {'id': 'uhtred', 'a': 7, 'g': None, 'b': 'LogbookQuestRune3', 'r': {'wille': 10}, 'wer': '{i:LogbookQuestRune3}', 'rezept': "Uhtred's Boon"},
    {'id': 'medved', 'a': 7, 'g': None, 'b': 'LogbookQuestRune4', 'r': {'lebenp': 5, 'manap': 5}, 'wer': '{i:LogbookQuestRune4}', 'rezept': "Medved's Boon"},
]
SEGEN = ['Such in einer Expedition ein {Verisium Remnant|Verisium-Relikt} mit zehn Plätzen für Runen. Das geht ab Gebietslevel 78.', 'Lege die Runen in dieser Reihenfolge:', 'Benutze den Segen. Er wirkt nur einmal je Charakter.']
