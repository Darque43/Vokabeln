# Quellen für die nachgeladenen Dateien

Die App selbst steckt in `latein-vokabeln.html`. Drei größere Teile werden erst geladen, wenn man sie braucht. Sie werden aus den Dateien in diesem Ordner gebaut:

| Datei | Inhalt | gebaut aus |
|---|---|---|
| `grammatik.js` | Grammatik-Kapitel, Formen-Bildung (Latein), Zeitformen (Englisch) | `la_engine.js`, `en_engine.js`, `ch_la_*.js`, `ch_en_*.js` |
| `saetze.js` | Satz-Generator für „Sätze & Texte“ | `de_engine.js`, `satz_lex.js`, `satz_gen.js` |
| `lexikon.js` | Wörterbuch für den Text-Scanner | `lexikon_n.txt` (Nomen und Namen), `lexikon_v.txt` (Verben), `lexikon_a.txt` (Adjektive), `lexikon_w.txt` (unveränderliche Wörter) |

## Neu bauen

```
bash quellen/build.sh
```

Dafür wird Node.js gebraucht. Das Skript prüft die Dateien gleich mit: Der Satz-Generator muss zu jedem Thema Sätze bilden können, und jede Wörterbuch-Zeile muss sich beugen lassen. Probleme werden am Ende aufgelistet.

Nach einer Änderung muss in `latein-vokabeln.html` die Versionsnummer der Datei erhöht werden, zum Beispiel `lexikon.js?v=2` → `?v=3`. Außerdem muss in `sw.js` der Name des Speichers erhöht werden, zum Beispiel `vokabeln-v7` → `v8`. Sonst behalten iPhones die alte Fassung.

## Wörterbuch-Format

Eine Zeile pro Wort: `Grundform|Bedeutung`, optional mit `|+weitere Formen` (durch Leerzeichen getrennt).

- Nomen, Verben und Adjektive werden in der üblichen Schreibweise angegeben (`aqua, -ae f.`, `laudare, -o, -avi, -atum`, `fortis, forte`). Daraus bildet die App alle Formen selbst, auch Steigerungen und Partizipien.
- Unveränderliche Wörter stehen in `lexikon_w.txt` unter einer Überschrift (`# Präpositionen`, `# Adverbien` …). Diese Überschrift wird beim Scannen als Wortart angezeigt.
