// baut lexikon.js: eingebautes Latein-Wörterbuch für den Text-Scanner (aus lexikon_*.txt + Grundwortschatz der Satz-Übungen)
const fs = require('fs'), vm = require('vm');
const D = __dirname+'/', OUT = process.argv[2] || D+'../lexikon.js';
const ctx = {console, Math, window:{}}; vm.createContext(ctx);
vm.runInContext(['la_engine.js','de_engine.js','satz_lex.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n').replace(/^const LAT = /m, 'var LAT = ')+'\nthis.LAT = LAT;', ctx);
ctx.DEU = vm.runInContext('DEU', ctx);
const LAT = ctx.LAT;
const lines = [], seen = new Set(), bad = [];
const pl = s=>LAT.plain(s).toLowerCase().replace(/j/g,'i').replace(/v/g,'u');
const headOf = fw=>pl(fw.split(',')[0].replace(/\(.*?\)/g,'').trim());
// Wortart für unveränderliche Wörter (aus der Abschnitts-Überschrift in lexikon_w.txt)
const TYPE = {'Präpositionen':'Präposition', 'Konjunktionen':'Konjunktion', 'Subjunktionen':'Subjunktion', 'Adverbien':'Adverb', 'Ausrufe':'Ausruf', 'Zahlwörter':'Zahlwort', 'Pronomen':'Pronomen'};
const FTYPE = {'lexikon_v.txt':'Verb', 'lexikon_a.txt':'Adjektiv'};
for(const f of ['lexikon_n.txt','lexikon_v.txt','lexikon_a.txt','lexikon_w.txt']){
  let type = null;
  for(const l of fs.readFileSync(D+f,'utf8').split('\n')){
    if(l.startsWith('#')){ const h = l.slice(1).trim(); if(f==='lexikon_w.txt'){ type = TYPE[h]; if(!type) bad.push('Abschnitt ohne Wortart: '+h); } continue; }
    if(!l.trim()) continue;
    const [fw, de, ...more] = l.split('|');
    if(!fw || !de){ bad.push('Format: '+l); continue; }
    const extra = more.find(x=>x[0]==='+'), ge = more.find(x=>x[0]==='=');
    if(more.some(x=>!/^[+=]/.test(x))) bad.push('Feld ohne + oder =: '+l);
    // deutsches Geschlecht: =m/f/n, =p (nur Plural), =a (wie ein Adjektiv: der Gefangene); * stark, ~ schwach; /Plural oder /- (kein Plural)
    if(ge && !/^=[mfnpa][*~]?(\/(-|[A-ZÄÖÜ][a-zäöüß]+))?$/.test(ge)) bad.push('Geschlecht falsch angegeben: '+l);
    if(ge && f!=='lexikon_n.txt') bad.push('Geschlecht nur bei Nomen: '+l);
    const k = pl(fw)+'|'+de;
    if(seen.has(k)){ bad.push('doppelt: '+l); continue; } seen.add(k);
    // flektierbar? Dann muss LAT es verstehen (sonst nur mit +Formen)
    let parsed = false;
    if(/,/.test(fw) && !/^\S+ \(/.test(fw)){ let x = null; try{ x = LAT.parse(fw); }catch(e){} if(!x || !x.pos) bad.push('LAT versteht nicht: '+fw); else parsed = true; }
    if(extra !== undefined && !/^\+\S/.test(extra)) bad.push('Zusatzformen leer: '+l);
    // Wortart nur, wo LAT sie nicht selbst erkennt
    const t = parsed ? null : (type || FTYPE[f] || (/^\p{Lu}/u.test(fw) ? 'Name' : 'Nomen'));
    lines.push([fw, de, extra, ge, t && '#'+t].filter(Boolean).join('|'));
    // Nomen: das deutsche Wort muss mit Artikel gebildet werden können (Geschlecht angegeben oder im Satz-Wörterbuch bekannt)
    const g1 = de.replace(/\(.*?\)/g, '').split(/[;,]/)[0].trim();
    if(f==='lexikon_n.txt' && !ge && /^\p{Ll}/u.test(fw) && /^[A-ZÄÖÜ][a-zäöüß]+$/.test(g1) && !ctx.DEU.noun(g1)) bad.push('deutsches Geschlecht fehlt (=m/f/n): '+l);
  }
}
// Grundwortschatz der Satz-Übungen ergänzen (was noch fehlt)
const heads = new Set(lines.map(l=>headOf(l.split('|')[0])));
const src = fs.readFileSync(D+'satz_lex.js','utf8');
let added = 0;
for(const name of ['CORE_N','CORE_V','CORE_A']){
  const m = src.match(new RegExp('const '+name+' = (\\[[\\s\\S]*?\\]);'));
  const arr = vm.runInNewContext(m[1]);
  for(const s of arr){ const [fw, de] = s.split('|'); const h = headOf(fw); if(heads.has(h)) continue; heads.add(h); lines.push(fw+'|'+de); added++; }
}
const body = lines.join('\n');
fs.writeFileSync(OUT, '/* Latein-Wörterbuch (Grundwortschatz) für den Text-Scanner – wird erst beim Öffnen des Scanners geladen. Format je Zeile: Grundform|Bedeutung|+weitere Formen|=deutsches Geschlecht|#Wortart */\nwindow.LEXIKON = '+JSON.stringify(body)+';\n');
console.log('Einträge', lines.length, '(davon aus dem Satz-Grundwortschatz', added+')', fs.statSync(OUT).size, 'Bytes');
if(bad.length){ console.log('PROBLEME:'); bad.forEach(b=>console.log('  '+b)); }
