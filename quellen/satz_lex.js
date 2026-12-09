/* ===== Satz-Generator, Teil 1: Wortschatz (eigene Vokabeln + Grundwortschatz) ===== */
var SATZ_LEX = (function(){
  const pl = LAT.plain;
  // Nomen: lateinisch | deutsch mit Artikel
  const CORE_N = ["amīcus, amīcī m.|der Freund","amīca, amīcae f.|die Freundin","servus, servī m.|der Sklave","serva, servae f.|die Sklavin","dominus, dominī m.|der Herr",
    "domina, dominae f.|die Herrin","puer, puerī m.|der Junge","puella, puellae f.|das Mädchen","fīlius, fīliī m.|der Sohn","fīlia, fīliae f.|die Tochter","pater, patris m.|der Vater",
    "māter, mātris f.|die Mutter","frāter, frātris m.|der Bruder","soror, sorōris f.|die Schwester","senātor, senātōris m.|der Senator","mercātor, mercātōris m.|der Händler",
    "mīles, mīlitis m.|der Soldat","hostis, hostis m.|der Feind","rēx, rēgis m.|der König","rēgīna, rēgīnae f.|die Königin","hospes, hospitis m.|der Gast","nūntius, nūntiī m.|der Bote",
    "custōs, custōdis m.|der Wächter","dux, ducis m.|der Anführer","agricola, agricolae m.|der Bauer","poēta, poētae m.|der Dichter","magister, magistrī m.|der Lehrer",
    "discipulus, discipulī m.|der Schüler","medicus, medicī m.|der Arzt","vir, virī m.|der Mann","fēmina, fēminae f.|die Frau","populus, populī m.|das Volk","turba, turbae f.|die Menge",
    "familia, familiae f.|die Familie","equus, equī m.|das Pferd","canis, canis m.|der Hund","lupus, lupī m.|der Wolf","leō, leōnis m.|der Löwe",
    "forum, forī n.|das Forum","vīlla, vīllae f.|das Landhaus","templum, templī n.|der Tempel","urbs, urbis f.|die Stadt","silva, silvae f.|der Wald","cūria, cūriae f.|die Kurie",
    "portus, portūs m.|der Hafen","hortus, hortī m.|der Garten","īnsula, īnsulae f.|die Insel","via, viae f.|die Straße","campus, campī m.|das Feld","theātrum, theātrī n.|das Theater",
    "patria, patriae f.|die Heimat","mōns, montis m.|der Berg","nāvis, nāvis f.|das Schiff","epistula, epistulae f.|der Brief","liber, librī m.|das Buch","dōnum, dōnī n.|das Geschenk",
    "pecūnia, pecūniae f.|das Geld","aurum, aurī n.|das Gold","vīnum, vīnī n.|der Wein","cibus, cibī m.|die Speise","aqua, aquae f.|das Wasser","gladius, gladiī m.|das Schwert",
    "pīlum, pīlī n.|der Speer","saxum, saxī n.|der Stein","porta, portae f.|das Tor","mūrus, mūrī m.|die Mauer","statua, statuae f.|die Statue","mēnsa, mēnsae f.|der Tisch",
    "corōna, corōnae f.|der Kranz","carmen, carminis n.|das Lied","fābula, fābulae f.|die Geschichte","praeda, praedae f.|die Beute","victōria, victōriae f.|der Sieg",
    "auxilium, auxiliī n.|die Hilfe","perīculum, perīculī n.|die Gefahr","vīta, vītae f.|das Leben","mors, mortis f.|der Tod","glōria, glōriae f.|der Ruhm","cūra, cūrae f.|die Sorge",
    "spēs, speī f.|die Hoffnung","timor, timōris m.|die Angst","īra, īrae f.|der Zorn","bellum, bellī n.|der Krieg","pugna, pugnae f.|der Kampf","cēna, cēnae f.|das Essen",
    "lūdus, lūdī m.|das Spiel","iter, itineris n.|die Reise","cōnsilium, cōnsiliī n.|der Plan","lēx, lēgis f.|das Gesetz","labor, labōris m.|die Arbeit","arbor, arboris f.|der Baum",
    "flōs, flōris m.|die Blume","vōx, vōcis f.|die Stimme","sōl, sōlis m.|die Sonne","ventus, ventī m.|der Wind","tempestās, tempestātis f.|der Sturm","unda, undae f.|die Welle","nox, noctis f.|die Nacht","diēs, diēī m.|der Tag","gaudium, gaudiī n.|die Freude","dolor, dolōris m.|der Schmerz","tempus, temporis n.|die Zeit"];
  const CORE_NAMES = ["Mārcus, Mārcī m.|Markus","Quīntus, Quīntī m.|Quintus","Lūcius, Lūciī m.|Lucius","Gāius, Gāiī m.|Gaius","Titus, Titī m.|Titus","Aulus, Aulī m.|Aulus",
    "Cornēlia, Cornēliae f.|Cornelia","Claudia, Claudiae f.|Claudia","Iūlia, Iūliae f.|Julia","Flāvia, Flāviae f.|Flavia","Syrus, Syrī m.|Syrus","Dāvus, Dāvī m.|Davus"];
  // Verben: lateinisch | deutsch | Rahmen
  // Rahmen: Objekte „Fall:Klassen“ (lateinischer Fall/deutscher Fall, + für mehrere) · i ohne Objekt · m Richtung (wohin) · ma ankommen (wo) · f weg von · w Ort (wo)
  //         e sein · v Infinitiv · z zu-Infinitiv · c AcI · u ut-Satz · n kein Passiv · s: Subjektklassen
  // Klassen: P Person, G Gruppe, A Tier, T Sache, W Waffe/Werkzeug, L Ort (in), M Ort (auf), X Abstraktes, E Ereignis, * alles Konkrete, =Wort,Wort
  const CORE_V = ["vocāre, vocō, vocāvī, vocātum|rufen|akk:PGA","laudāre, laudō, laudāvī, laudātum|loben|akk:PG","amāre, amō, amāvī, amātum|lieben|akk:PGAL",
    "spectāre, spectō, spectāvī, spectātum|betrachten|akk:PGATLMEN","exspectāre, exspectō, exspectāvī, exspectātum|erwarten|akk:PG","servāre, servō, servāvī, servātum|retten|akk:PGL",
    "parāre, parō, parāvī, parātum|vorbereiten|akk:=Essen,Krieg,Reise,Spiel","dare, dō, dedī, datum|geben|dat:PG+akk:TW","mōnstrāre, mōnstrō, mōnstrāvī, mōnstrātum|zeigen|dat:PG+akk:TWL",
    "nārrāre, nārrō, nārrāvī, nārrātum|erzählen|dat:PG+akk:=Geschichte","portāre, portō, portāvī, portātum|tragen|akk:TW","pugnāre, pugnō, pugnāvī, pugnātum|kämpfen|i",
    "labōrāre, labōrō, labōrāvī, labōrātum|arbeiten|w","clāmāre, clāmō, clāmāvī, clāmātum|schreien|i s:PGA","intrāre, intrō, intrāvī, intrātum|betreten|akk:LM",
    "properāre, properō, properāvī, properātum|eilen|m","nāvigāre, nāvigō, nāvigāvī, nāvigātum|segeln|m p:=Insel,Hafen,Meer,Küste","habitāre, habitō, habitāvī, habitātum|wohnen|w",
    "rogāre, rogō, rogāvī, rogātum|fragen|akk:PG u","ōrāre, ōrō, ōrāvī, ōrātum|bitten|akk:PG u","superāre, superō, superāvī, superātum|besiegen|akk:PG",
    "occupāre, occupō, occupāvī, occupātum|besetzen|akk:LM","oppugnāre, oppugnō, oppugnāvī, oppugnātum|angreifen|akk:L","cantāre, cantō, cantāvī, cantātum|singen|i",
    "iuvāre, iuvō, iūvī, iūtum|helfen|akk/dat:PG n","adiuvāre, adiuvō, adiūvī, adiūtum|unterstützen|akk:PG","nūntiāre, nūntiō, nūntiāvī, nūntiātum|melden|dat:PG+akk:=Sieg c",
    "cōgitāre, cōgitō, cōgitāvī, cōgitātum|nachdenken|i","dēlectāre, dēlectō, dēlectāvī, dēlectātum|erfreuen|akk:PG s:=Geschichte,Lied,Spiel,Geschenk,Blume",
    "ambulāre, ambulō, ambulāvī, ambulātum|spazieren|w","vulnerāre, vulnerō, vulnerāvī, vulnerātum|verwunden|akk:PGA",
    "vidēre, videō, vīdī, vīsum|sehen|akk:*N c","habēre, habeō, habuī, habitum|haben|akk:TWA n","tenēre, teneō, tenuī, tentum|halten|akk:TW n",
    "timēre, timeō, timuī|fürchten|akk:PGAXN n","monēre, moneō, monuī, monitum|ermahnen|akk:PG u","respondēre, respondeō, respondī, respōnsum|antworten|dat:PG n",
    "pārēre, pāreō, pāruī|gehorchen|dat:PG","placēre, placeō, placuī|gefallen|dat:PG s:TWLEA","nocēre, noceō, nocuī|schaden|dat:PG s:PGAX",
    "tacēre, taceō, tacuī|schweigen|i","manēre, maneō, mānsī, mānsum|bleiben|w","sedēre, sedeō, sēdī, sessum|sitzen|w","iacēre, iaceō, iacuī|liegen|w s:PGATW",
    "dēbēre, dēbeō, dēbuī, dēbitum|müssen|v","gaudēre, gaudeō, gāvīsus sum|sich freuen|i c","docēre, doceō, docuī, doctum|unterrichten|akk:PG",
    "dēlēre, dēleō, dēlēvī, dēlētum|zerstören|akk:LT","dīcere, dīcō, dīxī, dictum|sagen|c","dūcere, dūcō, dūxī, ductum|führen|akk:PGA",
    "mittere, mittō, mīsī, missum|schicken|akk:PG","scrībere, scrībō, scrīpsī, scrīptum|schreiben|dat:PG+akk:=Brief,Buch,Lied","legere, legō, lēgī, lēctum|lesen|akk:=Brief,Buch",
    "petere, petō, petīvī, petītum|aufsuchen|akk:LM","relinquere, relinquō, relīquī, relictum|verlassen|akk:LMPG","quaerere, quaerō, quaesīvī, quaesītum|suchen|akk:PGATW",
    "vincere, vincō, vīcī, victum|besiegen|akk:PG","dēfendere, dēfendō, dēfendī, dēfēnsum|verteidigen|akk:LPG","cōnstituere, cōnstituō, cōnstituī, cōnstitūtum|beschließen|z",
    "currere, currō, cucurrī, cursum|laufen|m s:PGA","discēdere, discēdō, discessī, discessum|weggehen|f","vīvere, vīvō, vīxī, vīctum|leben|w s:PGA","iubēre, iubeō, iussī, iussum|befehlen|akk/dat:PG","convenīre, conveniō, convēnī, conventum|zusammenkommen|w pl",
    "bibere, bibō, bibī|trinken|akk:=Wein,Wasser n s:PGA","trādere, trādō, trādidī, trāditum|übergeben|dat:PG+akk:TW","crēdere, crēdō, crēdidī, crēditum|glauben|dat:PG c n",
    "discere, discō, didicī|lernen|i","incipere, incipiō, coepī, inceptum|beginnen|z","cupere, cupiō, cupīvī, cupītum|wünschen|z",
    "capere, capiō, cēpī, captum|ergreifen|akk:PGAW","fugere, fugiō, fūgī|fliehen|akk/vor_dat:PGA n s:PGA","accipere, accipiō, accēpī, acceptum|annehmen|akk:TW",
    "iacere, iaciō, iēcī, iactum|werfen|akk:W","interficere, interficiō, interfēcī, interfectum|töten|akk:PGA","cōnspicere, cōnspiciō, cōnspexī, cōnspectum|erblicken|akk:*N",
    "audīre, audiō, audīvī, audītum|hören|akk:PGA c","venīre, veniō, vēnī, ventum|kommen|m s:PGA","invenīre, inveniō, invēnī, inventum|finden|akk:*",
    "dormīre, dormiō, dormīvī, dormītum|schlafen|w s:PGA","scīre, sciō, scīvī, scītum|wissen|c","nescīre, nesciō, nescīvī, nescītum|wissen|c","pūnīre, pūniō, pūnīvī, pūnītum|bestrafen|akk:PG",
    "custōdīre, custōdiō, custōdīvī, custōdītum|bewachen|akk:LPGAT","aperīre, aperiō, aperuī, apertum|öffnen|akk:=Tor,Brief","sentīre, sentiō, sēnsī, sēnsum|merken|c",
    "pervenīre, perveniō, pervēnī, perventum|ankommen|ma","esse, sum, fuī|sein|e","posse, possum, potuī|können|v","īre, eō, iī, itum|gehen|m","redīre, redeō, rediī, reditum|zurückkehren|m",
    "abīre, abeō, abiī, abitum|weggehen|f","velle, volō, voluī|wollen|v","nōlle, nōlō, nōluī|wollen|v","ferre, ferō, tulī, lātum|bringen|dat:PG+akk:TW",
    "hortārī, hortor, hortātus sum|auffordern|akk:PG u","cōnārī, cōnor, cōnātus sum|versuchen|z","mīrārī, mīror, mīrātus sum|bewundern|akk:PGALT",
    "arbitrārī, arbitror, arbitrātus sum|glauben|c","verērī, vereor, veritus sum|fürchten|akk:PGAX","pollicērī, polliceor, pollicitus sum|versprechen|dat:PG+akk:=Hilfe,Geld,Geschenk",
    "sequī, sequor, secūtus sum|folgen|akk/dat:PGA s:PGA","loquī, loquor, locūtus sum|sprechen|i","proficīscī, proficīscor, profectus sum|aufbrechen|m",
    "ingredī, ingredior, ingressus sum|betreten|akk:LM","ēgredī, ēgredior, ēgressus sum|hinausgehen|f","ūtī, ūtor, ūsus sum|benutzen|abl/akk:TW",
    "patī, patior, passus sum|erleiden|akk:=Strafe,Unrecht,Schmerz","morī, morior, mortuus sum|sterben|i s:PGA"];
  // Adjektive: lateinisch | deutsch
  const CORE_A = ["bonus, bona, bonum|gut","malus, mala, malum|schlecht","magnus, magna, magnum|groß","parvus, parva, parvum|klein","laetus, laeta, laetum|froh",
    "miser, misera, miserum|unglücklich","fessus, fessa, fessum|müde","clārus, clāra, clārum|berühmt","pulcher, pulchra, pulchrum|schön","novus, nova, novum|neu",
    "longus, longa, longum|lang","altus, alta, altum|hoch","antīquus, antīqua, antīquum|alt","iūstus, iūsta, iūstum|gerecht","īrātus, īrāta, īrātum|zornig",
    "validus, valida, validum|stark","superbus, superba, superbum|stolz","Rōmānus, Rōmāna, Rōmānum|römisch","fortis, fortis, forte|tapfer","celer, celeris, celere|schnell",
    "dīves, dīvitis|reich","pauper, pauperis|arm","sapiēns, sapientis|weise","crūdēlis, crūdēlis, crūdēle|grausam","trīstis, trīstis, trīste|traurig","līber, lībera, līberum|frei",
    "ingēns, ingentis|riesig","gravis, gravis, grave|schwer","facilis, facilis, facile|leicht","nōbilis, nōbilis, nōbile|berühmt"];
  // Klasse der Adjektive: p nur Personen, t nur Sachen, sonst beides
  const ACLS = {laetus:"PG", miser:"PG", fessus:"PGA", iustus:"PG", iratus:"PG", superbus:"PG", fortis:"PG", diues:"PG", pauper:"PG", sapiens:"PG", crudelis:"PGA", tristis:"PG", liber:"PG",
    nouus:"TWLME", longus:"MTXE", altus:"LMT", ingens:"TLMWAG", grauis:"TWXE", facilis:"XE", antiquus:"TLMW", pulcher:"PGATLMW", bonus:"PGATWX", malus:"PGX", magnus:"PGATWLMXEN",
    paruus:"PGATWLM", clarus:"PGL", ualidus:"PGA", romanus:"PGL", celer:"PGA", nobilis:"PG"};
  const MANNER = {fortis:"tapfer", celer:"schnell", iustus:"gerecht", superbus:"stolz", crudelis:"grausam", sapiens:"weise", bonus:"gut", laetus:"fröhlich", iratus:"zornig", miser:"elend", liber:"frei"};
  const NOKOMP = new Set(["romanus","liber","ingens","iratus","fessus"]);
  // Adverbien: lateinisch | deutsch | erlaubte Zeiten (p = Gegenwart, v = Vergangenheit, f = Zukunft)
  const ADV = [["hodiē","heute","pvf"],["crās","morgen","f"],["herī","gestern","v"],["nunc","jetzt","p"],["iam","schon","pvf"],["saepe","oft","pvf"],["semper","immer","pvf"],
    ["diū","lange","pvfm"],["tandem","endlich","pvf"],["subitō","plötzlich","pv"],["statim","sofort","pvf"],["libenter","gern","pvfm"],["celeriter","schnell","pvfm"]];
  const CONN = [["Tum","dann","vf"],["Deinde","danach","vf"],["Subitō","plötzlich","vf"],["Itaque","deshalb","vf"],["Sed","aber","conj"],["Nam","denn","conj"],["Postrēmō","schließlich","vf"],
    ["Prīmum","zuerst","vf"],["Posteā","später","vf"],["Ibi","dort","vf"]];
  // Rahmen lesen
  function frame(s){
    const f = {objs:[], k:"t", subj:"PG", aci:false, ut:false, np:false, src:s||""};
    String(s||"").split(" ").filter(Boolean).forEach(tok=>{
      if(/^(i|m|ma|f|w|e|v|z)$/.test(tok)){ f.k = tok; return; }
      if(tok==="c"){ f.aci = true; return; }
      if(tok==="u"){ f.ut = true; return; }
      if(tok==="n"){ f.np = true; return; }
      if(tok==="pl"){ f.pl = true; return; }
      if(tok.startsWith("s:")){ f.subj = tok.slice(2); return; }
      if(tok.startsWith("p:")){ f.place = tok.slice(2); return; }
      tok.split("+").forEach(o=>{ const [cs, cls] = o.split(":"); const [la, de] = cs.split("/"); f.objs.push({la, de:de||la, cls:cls||"*"}); });
    });
    if(!f.objs.length && f.k==="t") f.k = f.aci ? "c" : "i";
    if(!f.objs.length && f.k==="i" && f.aci) f.k = "c";
    return f;
  }
  // passt ein Nomen in eine Klasse?
  function fits(n, cls){
    if(!n || !cls) return false;
    if(cls[0]==="=") return cls.slice(1).split(",").includes(n.d.w);
    if(cls.includes("*")) return /[PGATWLME]/.test(n.cls) || cls.includes(n.cls);
    return cls.includes(n.cls);
  }
  const safe = f=>{ try{ return f(); }catch(e){ return null; } };
  // ----- Einträge bauen -----
  function nounE(x, deStr, user, card, common){
    if(!x || x.pos!=="noun" || x.pl || !x.g) return null;
    const F = safe(()=>LAT.forms(x)); if(!F || !F["nom.s"] || !F["akk.s"]) return null;
    const lg = String(x.g).charAt(0);
    if(!/^[mfn]$/.test(lg)) return null;
    // Eigenname? (common: großgeschriebenes Nomen wie Germānus „der Germane“)
    if(/^[A-ZĀĒĪŌŪ]/.test(x.nom||"") && !common){
      if(lg==="n") return null;
      let de = String(deStr||"").split(/[;,(]/)[0].trim();
      if(!/^[A-ZÄÖÜ][a-zäöüß]+$/.test(de)) de = pl(x.nom).replace(/^./, c=>c.toUpperCase());
      return {t:"n", name:true, fw:x.fw, x, F, lg, d:{de, g:lg}, cls:"P", user, card, de:deStr||de, lem:x.nom};
    }
    let d = null;
    for(const raw of String(deStr||"").replace(/\([^)]*\)/g, " ").split(/[;,]/)){
      const m = raw.trim().replace(/\s+/g, " ");
      if(!/^(der|die|das) [A-ZÄÖÜ][a-zäöüß]+$/.test(m) && !DEU.NOUNS[m]) continue;
      d = DEU.noun(m); if(d) break;
    }
    if(!d) return null;
    const c = CORE_IDX.n[pl(x.nom)];
    let cls = d.cls;
    if(d.guess && c && c.d.w===d.w) cls = c.cls;
    return {t:"n", fw:x.fw, x, F, lg, d, cls, user, card, de:deStr, lem:x.nom, sg:!d.pl};
  }
  function verbE(x, deStr, fr, user, card){
    if(!x || x.pos!=="verb") return null;
    const F = safe(()=>LAT.forms(x)); if(!F || !F["ind.praes.act.3s"]) return null;
    const cands = [];
    for(const raw of String(deStr||"").replace(/\([^)]*\)/g, " ").split(/[;,]/)){
      const m = raw.trim();
      if(!m || /^[A-ZÄÖÜ]/.test(m)) continue;
      const mk = (/\b(jmdn|jemanden)\b/.test(m) ? "P" : "")+(/\b(jmdm|jemandem)\b/.test(m) ? "D" : "")+(/\b(etw|etwas)\b/.test(m) ? "T" : "");
      const w = m.replace(/\b(jmdn|jmdm|jmds|jemanden|jemandem|etw|etwas)\b\.?/g, " ").replace(/\s+/g, " ").trim();
      if(!/^(sich )?[a-zäöüß]+$/.test(w)) continue;
      const d = DEU.verb(w); if(d) cands.push({d, mk});
    }
    if(!cands.length) return null;
    const gkey = d=>(d.refl ? "sich " : "")+d.inf;
    let d = cands[0].d, f = null;
    if(fr) f = frame(fr);
    else {
      const c = CORE_IDX.v[pl(x.inf)];
      if(c){
        const same = cands.find(k=>gkey(k.d)===gkey(c.d));
        if(same){ d = same.d; f = frame(c.fr.src); }
        else {
          let ok = null;
          for(const k of cands){ const g = GF[gkey(k.d)]; if(!g) continue; const gf = frame(g); if(gf.objs.length===c.fr.objs.length && gf.k===c.fr.k){ ok = {k, gf}; break; } }
          if(ok){ d = ok.k.d; f = frame(c.fr.src); f.objs = f.objs.map((o, i)=>({la:o.la, de:ok.gf.objs[i].de, cls:ok.gf.objs[i].cls})); if(ok.gf.pl) f.pl = true; }
          else { d = c.d; f = frame(c.fr.src); }
        }
      } else {
        const k = cands.find(k=>GF[gkey(k.d)]) || cands[0];
        d = k.d;
        let s = GF[gkey(d)];
        if(!s) s = /D/.test(k.mk) ? (/T/.test(k.mk) ? "dat:PG+akk:T" : "dat:PG") : /P/.test(k.mk) ? "akk:PG" : /T/.test(k.mk) ? "akk:T" : "i";
        if(/m\.\s*Dat/.test(x.fw||"") && /^akk:/.test(s)) s = s.replace(/^akk/, "dat/akk");
        f = frame(s);
      }
    }
    if(x.noPass) f.np = true;
    if(f.k==="v" || f.k==="z" || f.k==="e") f.np = true;
    return {t:"v", fw:x.fw, x, F, d, fr:f, user, card, de:deStr, lem:x.inf, dep:!!x.dep};
  }
  function adjE(x, deStr, user, card){
    if(!x || x.pos!=="adj") return null;
    const F = safe(()=>LAT.forms(x)); if(!F || !F["nom.s.m"]) return null;
    let d = null;
    for(const raw of String(deStr||"").replace(/\([^)]*\)/g, " ").split(/[;,]/)){
      const m = raw.trim();
      if(/^Subst/.test(m) || !/^[a-zäöüß]{3,}$/.test(m)) continue;
      d = DEU.adj(m); if(d) break;
    }
    if(!d) return null;
    const key = pl(x.m);
    let cls = ACLS[key], guess = false;
    if(cls===undefined){ const A = DEU.ADJ[d.a]; cls = A ? (A.cls==="p" ? "PG" : A.cls==="t" ? "TWLM" : "PGATWLM") : "PGATWLM"; guess = !A; }
    return {t:"a", fw:x.fw, x, F, d, cls, guess, user, card, de:deStr, lem:x.m, manner:MANNER[key] || (DEU.ADJ[d.a] && DEU.ADJ[d.a].cls==="p" && !ACLS[key] ? d.a : null), nokomp:NOKOMP.has(key)};
  }
  // deutsche Verbrahmen (für eigene Vokabeln, die nicht im Grundwortschatz stehen)
  const GF = {};
  ("rufen=akk:PGA;loben=akk:PG;lieben=akk:PGAL;betrachten=akk:*;erwarten=akk:PG;retten=akk:PGL;geben=dat:PG+akk:TW;zeigen=dat:PG+akk:TWL;erzählen=dat:PG+akk:=Geschichte;"+
   "tragen=akk:TW;kämpfen=i;arbeiten=w;schreien=i;betreten=akk:LM;eilen=m;segeln=m;wohnen=w;fragen=akk:PG;bitten=akk:PG;besiegen=akk:PG;besetzen=akk:LM;angreifen=akk:LPG;singen=i;"+
   "helfen=dat:PG;unterstützen=akk:PG;melden=dat:PG+akk:=Sieg;nachdenken=i;erfreuen=akk:PG;sehen=akk:*;haben=akk:TWA n;halten=akk:TW n;fürchten=akk:PGAX;ermahnen=akk:PG;"+
   "antworten=dat:PG;gehorchen=dat:PG;gefallen=dat:PG s:TWLEA;schaden=dat:PG;schweigen=i;bleiben=w;sitzen=w;liegen=w;müssen=v;sich freuen=i;unterrichten=akk:PG;"+
   "zerstören=akk:LT;sagen=i;führen=akk:PGA;schicken=akk:PG;schreiben=akk:=Brief,Buch,Lied;lesen=akk:=Brief,Buch;aufsuchen=akk:LM;verlassen=akk:LMPG;suchen=akk:PGATW;"+
   "verteidigen=akk:LPG;beschließen=z;laufen=m;weggehen=f;leben=w;trinken=akk:=Wein,Wasser;übergeben=dat:PG+akk:TW;glauben=dat:PG;lernen=i;beginnen=z;wünschen=z;ergreifen=akk:PGAW;"+
   "fangen=akk:PGA;fliehen=i;erhalten=akk:TW;bekommen=akk:TW;werfen=akk:W;töten=akk:PGA;erblicken=akk:*;hören=akk:PGA;kommen=m;finden=akk:*;schlafen=w;wissen=i;bestrafen=akk:PG;"+
   "bewachen=akk:LPGAT;öffnen=akk:=Tor,Tür,Brief;merken=i;ankommen=ma;gehen=m;zurückkehren=m;wollen=v;bringen=dat:PG+akk:TW;auffordern=akk:PG;versuchen=z;bewundern=akk:PGALT;"+
   "versprechen=dat:PG+akk:=Hilfe,Geld,Geschenk;folgen=dat:PGA;sprechen=i;aufbrechen=m;benutzen=akk:TW;erleiden=akk:=Strafe,Unrecht;sterben=i;besuchen=akk:PGL;begrüßen=akk:PG;"+
   "verwunden=akk:PGA;einnehmen=akk:L;erobern=akk:L;bauen=akk:=Haus,Tempel,Mauer,Schiff,Landhaus;fürchten=akk:PGAX;vertrauen=dat:PG;dienen=dat:PG;danken=dat:PG;begegnen=dat:PGA;"+
   "verlangen=akk:=Geld,Hilfe,Frieden;fordern=akk:=Geld,Hilfe,Frieden;regieren=akk:LG;herrschen=i;erreichen=akk:LM;verkaufen=dat:PG+akk:TA;kaufen=akk:TA;lachen=i;weinen=i;"+
   "spielen=i;essen=akk:=Speise,Brot,Essen;warten=i;erkennen=akk:PGA;erfahren=i;verstehen=i;denken=i;tun=i;machen=i;stehen=w;sitzen=w;schützen=akk:PGL;befreien=akk:PGL;"+
   "vertreiben=akk:PGA;verbergen=akk:TW;verstecken=akk:TW;empfangen=akk:PG;aufnehmen=akk:PG;herbeirufen=akk:PG;zusammenrufen=akk:G;versammeln=akk:G;rühmen=akk:PG;ehren=akk:PG;"+
   "anklagen=akk:PG;verurteilen=akk:PG;erschrecken=i;zögern=i;handeln=i;reisen=m;wandern=m;fahren=m;springen=m;fallen=i;stürzen=m;siegen=i;regnen=i;"+
   "stärken=akk:PG;ermutigen=akk:PG;aufstellen=akk:=Statue,Altar,Tisch;geschehen=i s:XE;fehlen=i;zusammenkommen=w pl;sich versammeln=w pl;nehmen=akk:TW;fassen=akk:PGAW;"+
   "bewahren=akk:TL;befehlen=dat:PG;anordnen=i;festsetzen=i;bekräftigen=i;begreifen=i;beenden=akk:=Krieg,Kampf,Spiel,Reise;freilassen=akk:PG;opfern=i;beten=i;"+
   "einladen=akk:PG;grüßen=akk:PG;begrüßen=akk:PG;erwarten=akk:PG;loben=akk:PG;tadeln=akk:PG;verspotten=akk:PG;beleidigen=akk:PG;erblicken=akk:*N;bemerken=akk:PGA;verlassen=akk:LMPG").split(";").forEach(s=>{
    const i = s.indexOf("="); GF[s.slice(0, i)] = s.slice(i+1);
  });
  // ----- Grundwortschatz vorbereiten -----
  const CORE_IDX = {n:{}, v:{}};
  let CORE = null;
  function core(){
    if(CORE) return CORE;
    const n = [], v = [], a = [], names = [];
    CORE_N.forEach(s=>{ const [fw, de] = s.split("|"); const e = nounE(safe(()=>LAT.parse(fw)), de, false, null); if(e){ n.push(e); CORE_IDX.n[pl(e.x.nom)] = e; } });
    CORE_NAMES.forEach(s=>{ const [fw, de] = s.split("|"); const e = nounE(safe(()=>LAT.parse(fw)), de, false, null); if(e) names.push(e); });
    CORE_V.forEach(s=>{ const [fw, de, fr] = s.split("|"); const e = verbE(safe(()=>LAT.parse(fw)), de, fr, false, null); if(e){ v.push(e); CORE_IDX.v[pl(e.x.inf)] = e; } });
    CORE_A.forEach(s=>{ const [fw, de] = s.split("|"); const e = adjE(safe(()=>LAT.parse(fw)), de, false, null); if(e) a.push(e); });
    // nōlle = nicht wollen
    v.forEach(e=>{ if(/^(nolle|nescire)$/.test(pl(e.x.inf))) e.neg = true; });
    CORE = {n, v, a, names};
    return CORE;
  }
  // deutsches Nomen mit richtigem Plural bekannt machen (Wörter zu Sachthemen): „der Laden“ + „Läden“ (+ „,w“ = schwach: den Nachbarn)
  function regNoun(de, dpl, cls){
    const m = String(de||"").trim().match(/^(der|die|das) ([A-ZÄÖÜ][a-zäöüß]+)$/); if(!m) return;
    const w = m[2], g = {der:"m", die:"f", das:"n"}[m[1]], L = DEU.NOUNS[w];
    if(L && L.g===g) return;
    let p = String(dpl||""), weak = /,w$/.test(p);
    if(weak) p = p.slice(0, -2);
    if(g==="m" && (/e$/.test(w) || /(ant|ist|at)$/.test(w))) weak = true;
    DEU.NOUNS[w] = {w, g, pl:!p || p==="-" ? null : p, cls:cls||"T", weak};
  }
  // eigene Vokabeln einlesen; c.topic = Wort zu einem Sachthema (c.mine = dieselbe Vokabel aus der eigenen Liste),
  // c.cls = Wortklasse (Nomen/Adjektiv), c.fr = Verbrahmen, c.dpl = deutscher Plural, Klasse "0" = nicht im Satz verwenden
  function fromCards(cards){
    core();
    const out = {n:[], v:[], a:[], names:[], skipped:0, total:0, topic:0};
    const seen = new Set();
    (cards||[]).forEach(c=>{
      if(!c || !c.fw || seen.has(c.fw)) return; seen.add(c.fw);
      if(c.cls==="0" || c.fr==="0") return;
      const x = safe(()=>LAT.parse(c.fw));
      if(!x || !/^(noun|verb|adj)$/.test(x.pos)) return;
      out.total++;
      const user = c.topic ? !!c.mine : true, card = c.topic ? c.mine || null : c;
      let e = null;
      if(x.pos==="noun"){
        if(c.dpl) regNoun(c.de, c.dpl, c.cls);
        e = nounE(x, c.de, user, card, !!(c.topic && c.dpl));
        if(e){ if(c.cls && !e.name) e.cls = c.cls; if(c.dpl==="-") e.sg = true; (e.name ? out.names : out.n).push(e); }
      }
      else if(x.pos==="verb"){ e = verbE(x, c.de, c.fr || null, user, card); if(e) out.v.push(e); }
      else { e = adjE(x, c.de, user, card); if(e){ if(c.cls){ e.cls = c.cls; e.guess = false; } out.a.push(e); } }
      if(e && c.topic){ e.topic = true; out.topic++; }
      if(!e) out.skipped++;
    });
    return out;
  }
  // Pronomen und Possessivpronomen
  let PR = null;
  function pron(){
    if(PR) return PR;
    PR = {ego:LAT.pronForms("ego"), tu:LAT.pronForms("tu"), sui:LAT.pronForms("sui"), is:LAT.pronForms("is"), hic:LAT.pronForms("hic"), ille:LAT.pronForms("ille"),
      ipse:LAT.pronForms("ipse"), qui:LAT.pronForms("qui"), quis:LAT.pronForms("quis")};
    const P = fw=>{ const x = LAT.parse(fw); return {x, F:LAT.forms(x), fw}; };
    PR.suus = P("suus, sua, suum"); PR.meus = P("meus, mea, meum"); PR.tuus = P("tuus, tua, tuum");
    PR.noster = P("noster, nostra, nostrum"); PR.vester = P("vester, vestra, vestrum");
    return PR;
  }
  return {core, fromCards, fits, frame, pron, ADV, CONN, GF};
})();
