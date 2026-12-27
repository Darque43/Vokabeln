#!/usr/bin/env python3
"""Packt die Gegenstandsbilder in wenige Sammelbilder (poe2/bilder/*.webp).

Aufruf: python3 -I bilder_bauen.py REPOE ICONLISTE ZIEL [NAME ...]     (mit NAME nur diese Sammelbilder, z. B. unikate)
Bilder: (c) Grinding Gear Games, aus dem RePoE-fork. Siehe poe2/LIZENZEN.md.
"""
import json
import os
import sys
from PIL import Image

REPOE, LISTE, ZIEL = sys.argv[1:4]
NUR = sys.argv[4:]
DAZU = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bilder_dazu')
SPALTEN = 24
GROESSE = {'basen': 84, 'waehrung': 64, 'unikate': 84, 'gemmen': 56, 'kampagne': 84}
GUETE = {'basen': 62, 'waehrung': 68, 'unikate': 62, 'gemmen': 58, 'kampagne': 66}

os.makedirs(ZIEL, exist_ok=True)
with open(LISTE, encoding='utf-8') as f:
    listen = json.load(f)
for name, g in GROESSE.items():
    if NUR and name not in NUR:
        continue
    bilder = listen[name]
    zeilen = (len(bilder) + SPALTEN - 1) // SPALTEN
    blatt = Image.new('RGBA', (SPALTEN * g, zeilen * g), (0, 0, 0, 0))
    for n, p in enumerate(bilder):
        # + davor: Bild aus quellen/bilder_dazu, weil es im Export fehlt
        b = Image.open(os.path.join(DAZU, p[1:]) if p.startswith('+') else os.path.join(REPOE, 'data', p)).convert('RGBA')
        kasten = b.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox()
        if kasten:
            b = b.crop(kasten)
        rand = 2
        f = min((g - 2 * rand) / b.width, (g - 2 * rand) / b.height)
        b = b.resize((max(1, round(b.width * f)), max(1, round(b.height * f))), Image.LANCZOS)
        blatt.paste(b, (n % SPALTEN * g + (g - b.width) // 2, n // SPALTEN * g + (g - b.height) // 2), b)
    ziel = os.path.join(ZIEL, name + '.webp')
    blatt.save(ziel, 'WEBP', quality=GUETE[name], alpha_quality=70, method=6)
    print(f'{ziel}: {len(bilder)} Bilder, {blatt.width}x{blatt.height}, {os.path.getsize(ziel) / 1024:.0f} KB')
