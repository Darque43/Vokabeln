"""Dauerhafte Belohnungen der Kampagne, von Hand gepflegt (Stand Version 1.0.1).

Abgeglichen aus der Liste von PoE2DB, dem Wiki und mehreren Fan-Listen vom Dezember 2026; die Texte sind selbst geschrieben.
Alles, was die App zeigt, ist englisch. Namen stehen in {geschweiften Klammern} und erscheinen fett. Aus den Spieldaten setzt daten_bauen.py ein:
  {g:G1_2}      Gebiet nach seiner Kennung (world_areas.json)
  {i:CroneDrop} Gegenstand nach dem letzten Teil seines Pfads (base_items.json)

Felder: id, a Akt (7 = Endspiel), g Gebiet, b Bild (Gegenstand oder Pfad unter Art/2DItems), r Belohnung, wer Kurztext,
tu Schritte, t eigener Titel, wahl [(Text, Bild, Belohnung)], fest Hinweis zur Wahl, tipp, rezept Name einer Runenform,
mehr (Seite der App, Linktext), art 'bank' fuer Werkbaenke.
Belohnung: punkte, wille, asz, leben, lebenp, manap, feuer, kalt, blitz, ele, phiole, st, ge, in.
"""

AKTE = [(1, 'Act 1'), (2, 'Act 2'), (3, 'Act 3'), (4, 'Act 4'), (5, 'Act 5'), (6, 'Act 6'), (7, 'Endgame')]

BUCH = 'QuestItems/Skillbooks/BileSoakedTome'
AENDERN = 'According to the 1.0 announcement you can change this choice later, in the place where you allocate your passive skills.'
FEST = 'According to reports so far this choice cannot be changed later. The resistance is usually the better pick. Take the attribute only if that is exactly what you are missing.'


def _taetowierung(kennung, wer, leer, farbe, name, klein, attribut):
    return {'id': kennung, 'a': 4, 'g': 'G4_4_2', 'b': leer.replace('Blank', ''), 'r': {}, 't': f'Tattoo of {wer}', 'wer': f'Trial of {wer}',
            'tu': [f'Pass the trial of {{{wer}}}.', f'Bring the tattoo ({{i:{leer}}}) to the totem of Hinekora and choose a bonus.', 'Use the finished tattoo.'],
            'wahl': [(f'+5% to {name} Resistance', None, {farbe: 5}), (f'+5 to {attribut}', None, {klein: 5})], 'fest': FEST}


BELOHNUNGEN = [
    # ---------------------------------------------------------------- Akt 1
    {'id': 'beira', 'a': 1, 'g': 'G1_2', 'b': 'CroneDrop', 'r': {'kalt': 10}, 'wer': '{Beira of the Rotten Pack}',
     'tu': ['Defeat {Beira of the Rotten Pack}.', 'Use the {i:CroneDrop}.']},
    {'id': 'umschmiedebank', 'a': 1, 'g': 'G1_8', 'b': 'Crimson Iron', 'r': {}, 'art': 'bank', 't': 'Reforging Bench', 'wer': 'Quest from Varric',
     'tu': ['Follow the quest from {Varric} to the Mausoleum.', 'Use the blood basin there and defeat the acolyte that appears.', 'Bring the {i:ReforgingHammer} to Varric in camp.'],
     'tipp': 'This is where Forgemarks turn into new, fractured mods.', 'mehr': ('wissen/schmiedespuren', 'How Forgemarks work')},
    {'id': 'glockenkraehe', 'a': 1, 'g': 'G1_11', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{The Crowbell}',
     'tu': ['Defeat {The Crowbell}.', 'Use the {i:CrowbellSkillBook}.']},
    {'id': 'koenig', 'a': 1, 'g': 'G1_12', 'b': 'SpiritDraught1', 'r': {'wille': 30}, 'wer': '{The King in the Mists}',
     'tu': ['Finish all rituals in the area, then the boss appears.', 'Defeat {The King in the Mists}.', 'Use the skull ({i:SpiritDraught1}).']},
    {'id': 'laute', 'a': 1, 'g': 'G1_13_1', 'b': 'Lute', 'r': {'punkte': 2}, 'wer': 'Find the lute for Una',
     'tu': ['Take {i:Lute} from the chest in the farmhouse.', 'Bring it to {Una} in camp.', 'Use the {i:UnaSkillBook}.']},
    {'id': 'zerlegebank', 'a': 1, 'g': 'G1_13_2', 'b': 'CraftingBenchTools', 'r': {}, 'art': 'bank', 't': 'Salvage Bench', 'wer': 'Tools for Renly',
     'tu': ['Take the {i:CraftingBenchTools} from the smithy in the village.', 'Bring them to {Renly} in camp.'],
     'tipp': 'It turns items with sockets or quality back into material.'},
    {'id': 'lichtmess', 'a': 1, 'g': 'G1_15', 'b': 'ManorGargoyleDrop', 'r': {'leben': 20}, 'wer': '{Candlemass, the Living Rite}',
     'tu': ['Defeat {Candlemass, the Living Rite} on the first floor.', 'Use the {i:ManorGargoyleDrop}.']},
    # ---------------------------------------------------------------- Akt 2
    {'id': 'aszendenz1', 'a': 2, 'g': 'G2_13', 'b': 'SanctumKeyQuest', 'r': {'asz': 2}, 'wer': 'First Ascendancy',
     'tu': ['In {g:G2_2}: free {Balbala, the Traitor} and defeat her. She has {i:SanctumKeyQuest}.', 'Bring it to {g:G2_13} and clear one floor.',
            'Choose your Ascendancy at the altar.']},
    {'id': 'kabala', 'a': 2, 'g': 'G2_4_1', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Kabala, Constrictor Queen}',
     'tu': ['Defeat {Kabala, Constrictor Queen}.', 'Use the {i:SerpentClanCasterBossDrop}.'],
     'tipp': 'Take the {i:MedallionSerpentClan} here as well. You need it for the Charm Slot.'},
    {'id': 'relikte', 'a': 2, 'g': 'G2_6', 'b': 'QuestItems/MedallionCombined', 'r': {'phiole': 1}, 'wer': 'Bring two relics to the altar',
     'tu': ['Defeat snakes in {g:G2_4_1} until the {i:MedallionSerpentClan} drops.', 'Defeat hyenas in {g:G2_5_2} until the {i:MedallionHyenaClan} drops.',
            'Put both on the altar in {g:G2_6}, close to the waypoint.', 'Choose an extra bonus there.'],
     'wahl': [('30% increased Charm Charges gained', None, {}), ('30% increased Charm Effect Duration', None, {})], 'fest': 'You can change this choice at the altar at any time.'},
    {'id': 'abschiedsbrief', 'a': 2, 'g': 'G2_8', 'b': 'SuicideNote', 'r': {'punkte': 2}, 'wer': 'Letter for Shambrin',
     'tu': ['There is a fallen Dekhara at the foot of a tower. Take the {i:SuicideNote} there.', 'Bring it to {Shambrin} in the caravan.', 'Use the {i:FinalLetterSkillBook}.']},
    {'id': 'schwestern', 'a': 2, 'g': 'G2_9_2', 'b': 'Greater Storm Rune', 'r': {'blitz': 10}, 'wer': '{Sisters of Garukhan}',
     'tu': ['Touch the {Sisters of Garukhan} shrine in the area.']},
    # ---------------------------------------------------------------- Akt 3
    {'id': 'silberfaust', 'a': 3, 'g': 'G3_3', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Mighty Silverfist}',
     'tu': ['Defeat {Mighty Silverfist}.', 'Use the {i:QuadrillaSkillBook}.']},
    {'id': 'gift', 'a': 3, 'g': 'G3_4', 'b': 'SnakeLadyPotion', 'r': {}, 't': 'Venom Draught of your choice', 'wer': 'Venom for Servi',
     'tu': ['Take the {i:SnakeLadyPotion} from the corpse in the nest of the snake priestess.', 'Bring it to {Servi} in camp.', 'Choose a draught and use it.'],
     'wahl': [('25% increased Stun Threshold', 'SnakeLadyPotionConsumable', {}), ('30% increased Elemental Ailment Threshold', 'SnakeLadyPotionConsumable2', {}),
              ('25% increased Mana Regeneration Rate', 'SnakeLadyPotionConsumable3', {})], 'fest': AENDERN},
    {'id': 'aszendenz2', 'a': 3, 'g': 'G3_10', 'b': 'UltimatumKeyQuest', 'r': {'asz': 2}, 'wer': 'Second Ascendancy',
     'tu': ['In {g:G3_5}: defeat the boss {Xyclucian, the Chimera}. He has the {i:UltimatumKeyQuest}.', 'Use it in {g:G3_10} and survive all rounds.', 'Get your points at the altar.']},
    {'id': 'flammenkern', 'a': 3, 'g': 'G3_6_1', 'b': 'SoulCoreConsumable', 'r': {'feuer': 10}, 'wer': '{Blackjaw, the Remnant}',
     'tu': ['Look for a soul core ({i:VaalKeyGem}) in the area. There are several.', 'Use it to open the door to {Blackjaw, the Remnant} and defeat the boss.', 'Use the core ({i:SoulCoreConsumable}).']},
    {'id': 'moorhexe', 'a': 3, 'g': 'G3_7', 'b': 'SpiritDraught2', 'r': {'wille': 30}, 'wer': '{Ignagduk, the Bog Witch}',
     'tu': ['Defeat {Ignagduk, the Bog Witch}.', 'Use the skull ({i:SpiritDraught2}).']},
    {'id': 'meisterbank', 'a': 3, 'g': 'G3_9', 'b': 'VaalForgermasterHammer', 'r': {}, 'art': 'bank', 't': "Forgemaster's Bench", 'wer': '{Mektul, the Forgemaster}',
     'tu': ['Defeat {Mektul, the Forgemaster}.', 'Bring his hammer ({i:VaalForgermasterHammer}) to {Oswald} in camp.'],
     'tipp': 'It turns several items into a new one, often 3 to 1.', 'mehr': ('rezepte', 'All recipes of the bench')},
    {'id': 'opferherz', 'a': 3, 'g': 'G3_16', 'b': 'SacrificialHeart', 'r': {'punkte': 2}, 'wer': 'Heart for the sacrificial altar',
     'tu': ['In {g:G3_14} or here, defeat the huge Vaal enemies with a container on their shoulder until a {i:SacrificialHeart} drops.', 'Find the sacrificial altar and take the {i:AggoratDagger}.', 'Put the heart on the altar and stab it.']},
    # ---------------------------------------------------------------- Akt 4
    {'id': 'blindebestie', 'a': 4, 'g': 'G4_1_1', 'b': 'DigestedSulphitePotion', 'r': {'blitz': 10}, 'wer': '{The Blind Beast}',
     'tu': ['Defeat {The Blind Beast}, a boss off the main path.', 'Use the {i:DigestedSulphitePotion}.'], 'tipp': 'Some lists forget this reward.'},
    {'id': 'haiflosse', 'a': 4, 'g': 'G4_3_1', 'b': 'GreatWhiteOneDrop', 'r': {}, 't': 'Lesson of your choice', 'wer': '{Great White One}',
     'tu': ['Defeat the {Great White One} in the shark pit.', 'Bring the {i:GreatWhiteOneDrop} to {Kaimana}. Depending on your progress that is in {g:G4_11_1a} or {g:G4_town}.', 'Choose a lesson and use it.'],
     'wahl': [('{i:KaomTotem}: 30% increased Armour, Evasion and Energy Shield', 'KaomTotem', {}),
              ('{i:RakiataTotem}: 15% of Armour also applies to Elemental Damage, Deflection Rating equal to 12% of Evasion Rating, 12% faster start of Energy Shield Recharge', 'RakiataTotem', {})], 'fest': AENDERN},
    {'id': 'navali', 'a': 4, 'g': 'G4_4_1', 'b': 'QuestItems/GrandManaRuneCharged', 'r': {'manap': 5}, 'wer': 'Honour Navali',
     'tu': ['Go through the trials in the area to the silent hall behind them.', 'Honour {Navali} at the altar.']},
    _taetowierung('tawhoa', 'Tawhoa', 'BlankTattoo1', 'blitz', 'Lightning', 'ge', 'Dexterity'),
    _taetowierung('tasalio', 'Tasalio', 'BlankTattoo2', 'kalt', 'Cold', 'in', 'Intelligence'),
    _taetowierung('ngamahu', 'Ngamahu', 'BlankTattoo3', 'feuer', 'Fire', 'st', 'Strength'),
    {'id': 'yama', 'a': 4, 'g': 'G4_4_2', 'b': 'BlankTattoo4', 'r': {'punkte': 2}, 'wer': '{Yama The White}',
     'tu': ['Defeat {Yama The White} and take the {i:BlankTattoo4}.', 'Go through the portal and talk to {Navali}.', 'Use the {i:Tattoo4}.']},
    {'id': 'gerechtigkeit', 'a': 4, 'g': 'G4_5_1', 'b': 'QuestItems/CrystalGoddess', 'r': {}, 't': 'Flask bonus of your choice', 'wer': '{Goddess of Justice}',
     'tu': ['Defeat enemies until the {i:PrisonKey} drops, then open the chapel with it.', 'Choose a bonus at the {Goddess of Justice} statue.'],
     'wahl': [('30% increased Life Recovery from Flasks', None, {}), ('30% increased Mana Recovery from Flasks', None, {})], 'fest': 'You can change this choice at the statue at any time.'},
    {'id': 'omniphobia', 'a': 4, 'g': 'G4_2_2', 'b': 'BlindBeastSkillBook', 'r': {'punkte': 2}, 'wer': 'Omniphobia',
     'tu': ['Talk to {Tujen} in the area, survive the fog and defeat {Omniphobia}.', 'Talk to Tujen again in {g:G4_town}.', 'Use the book ({i:BlindBeastSkillBook}).']},
    # ---------------------------------------------------------------- Akt 5
    {'id': 'wasserrad', 'a': 5, 'g': 'G5_3_1', 'b': 'WaterWheelVial', 'r': {'lebenp': 5}, 'wer': 'Free the water wheel',
     'tu': ['Talk to {Elwynian} in camp about the well.', 'Destroy the cockroach nests at the water wheel.', 'Get the vial ({i:WaterWheelVial}) from Elwynian and use it.']},
    {'id': 'thrax', 'a': 5, 'g': 'G5_6', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Thrax, Cyclops of Trarthus}',
     'tu': ['The entrance to the arena is in {g:G5_5}.', 'Defeat {Thrax, Cyclops of Trarthus} and take {Veronica} with you.', 'Bring Veronica to {Cedrus} in camp.', 'Use the {i:CyclopsBossSkillBook}.']},
    {'id': 'pilzkrypta', 'a': 5, 'g': 'G5_8_2', 'b': 'SpiritDraught3', 'r': {'wille': 40}, 'wer': 'The heart in the fungal crypt',
     'tu': ['The entrance is in {g:G5_8_1}.', 'Destroy the {Heart of the Blight} and defeat the boss.', 'Use the skull ({i:SpiritDraught3}).']},
    {'id': 'armando', 'a': 5, 'g': 'G5_4', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Armando, the Showman}',
     'tu': ['The entrance is in {g:G5_10} or {g:G5_12}.', 'Defeat {Armando, the Showman}.', 'Use the {i:CrowbellSkillBook}.']},
    # ---------------------------------------------------------------- Akt 6
    {'id': 'oriana', 'a': 6, 'g': 'G6_5', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{Oriana, the Fractured}',
     'tu': ['First rescue all three companions from their dreams.', 'Defeat {Oriana, the Fractured}.', 'Use the {i:OrianaSkillBook} before you leave the dream.']},
    {'id': 'bestie', 'a': 6, 'g': 'G6_6_2', 'b': BUCH, 'r': {'punkte': 2}, 'wer': '{The Beast}',
     'tu': ['Defeat {The Beast}, the last boss of the campaign.', 'Then talk to {Doryani} in {g:G_Endgame_Town}.', 'Use the {i:BeastKilledSkillBook}.']},
    # ---------------------------------------------------------------- Endspiel
    {'id': 'aszendenz3', 'a': 7, 'g': None, 'b': 'SanctumKey', 'r': {'asz': 2}, 'wer': 'Third Ascendancy',
     'tu': ['Either {g:G2_13}: a {i:SanctumKey} from level 60 on with three floors.', 'Or {g:G3_10}: an {i:UltimatumKey} with ten rounds. Sources disagree whether it needs level 60 or 65.', 'Get your points at the altar.']},
    {'id': 'aszendenz4', 'a': 7, 'g': None, 'b': 'UltimatumKey', 'r': {'asz': 2}, 'wer': 'Fourth Ascendancy',
     'tu': ['Either {g:G2_13}: a {i:SanctumKey} from level 75 on with four floors. {Zarokh, the Temporal} is waiting at the end.',
            'Or {g:G3_10}: all ten rounds, then {The Trialmaster}. You only get to him with {i:TrialmasterKey1}, {i:TrialmasterKey2} and {i:TrialmasterKey3}.', 'Get your points at the altar.']},
    {'id': 'olroth', 'a': 7, 'g': None, 'b': 'LogbookQuestRune1', 'r': {'punkte': 1}, 'wer': '{i:LogbookQuestRune1}', 'rezept': "Olroth's Boon"},
    {'id': 'vorana', 'a': 7, 'g': None, 'b': 'LogbookQuestRune2', 'r': {'ele': 5}, 'wer': '{i:LogbookQuestRune2}', 'rezept': "Vorana's Boon"},
    {'id': 'uhtred', 'a': 7, 'g': None, 'b': 'LogbookQuestRune3', 'r': {'wille': 10}, 'wer': '{i:LogbookQuestRune3}', 'rezept': "Uhtred's Boon"},
    {'id': 'medved', 'a': 7, 'g': None, 'b': 'LogbookQuestRune4', 'r': {'lebenp': 5, 'manap': 5}, 'wer': '{i:LogbookQuestRune4}', 'rezept': "Medved's Boon"},
]
SEGEN = ['In an Expedition, find a {Verisium Remnant} with ten rune slots. They appear from area level 78 on.', 'Put in the runes in this order:', 'Use the boon. It works only once per character.']
