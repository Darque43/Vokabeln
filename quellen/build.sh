#!/bin/bash
# baut grammatik.js, saetze.js und lexikon.js aus den Quellen in diesem Ordner (Aufruf: bash quellen/build.sh)
D=$(dirname "$0")
OUT=${1:-$D/../grammatik.js}
{
  echo "/* Grammatik, Formen-Bildung und Verblisten für den Vokabeltrainer – wird erst beim Öffnen des Grammatik-Bereichs geladen. */"
  echo "var GRAM_LA = [], GRAM_EN = [];"
  sed -e 's/^const LAT = /var LAT = /' "$D/la_engine.js"
  sed -e 's/^const EN_IRR = /var EN_IRR = /' -e 's/^const EN_T = /var EN_T = /' "$D/en_engine.js"
  for f in $(ls "$D"/ch_la_*.js 2>/dev/null | sort) $(ls "$D"/ch_en_*.js 2>/dev/null | sort); do cat "$f"; echo; done
  echo "(function(){ const grp = a=>{ const o = []; a.forEach(c=>{ if(!o.includes(c.g)) o.push(c.g); }); return o.flatMap(g=>a.filter(c=>c.g===g)); }; GRAM_LA = grp(GRAM_LA); GRAM_EN = grp(GRAM_EN); })();"
  echo "window.GRAM = {la:GRAM_LA, en:GRAM_EN};"
} > "$OUT"
node -e "require('vm').runInNewContext(require('fs').readFileSync('$OUT','utf8'), {window:{}, console})" && echo "built $(wc -c < "$OUT") bytes"
# Satz-Generator (braucht LAT aus grammatik.js) – eigene Datei, wird erst bei den Satz-Übungen geladen
OUT2=$(dirname "$OUT")/saetze.js
{
  echo "/* Satz-Generator für den Vokabeltrainer: lateinische Sätze aus deinen Vokabeln + deutsche Musterübersetzung. Wird erst bei den Satz-Übungen geladen. */"
  cat "$D/de_engine.js"; echo
  cat "$D/satz_lex.js"; echo
  cat "$D/satz_gen.js"; echo
  echo "window.SATZ = SATZ; window.DEU = DEU;"
} > "$OUT2"
node -e "const vm=require('vm'),fs=require('fs');const c={window:{},console};vm.createContext(c);vm.runInContext(fs.readFileSync('$OUT','utf8'),c);vm.runInContext(fs.readFileSync('$OUT2','utf8'),c);const S=c.window.SATZ;S.setVocab([]);let bad=0;S.TOPICS.forEach(t=>{for(let i=0;i<5;i++) if(!S.sentence(t.id,{})) bad++;});const T=S.text(['perf','aci'],8);if(bad||T.sents.length<6) throw new Error('Satz-Test: '+bad);" && echo "built saetze.js $(wc -c < "$OUT2") bytes"
# eingebautes Latein-Wörterbuch für den Text-Scanner
node "$D/lex_build.js" "$(dirname "$OUT")/lexikon.js"
