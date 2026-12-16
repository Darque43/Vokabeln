/* Satz-Generator für den Vokabeltrainer: lateinische Sätze aus deinen Vokabeln + deutsche Musterübersetzung. Wird erst bei den Satz-Übungen geladen. */
/* ===== Deutsche Satzbau-Engine: Musterübersetzungen für den Satz-Generator ===== */
var DEU = (function(){
  const PI = {"1s":0,"2s":1,"3s":2,"1p":3,"2p":4,"3p":5};
  // ---------- Verben ----------
  // Infinitiv|du,er (nur bei Vokalwechsel)|Präteritum|Partizip II|Hilfsverb
  const SV = "befehlen|befiehlst,befiehlt|befahl|befohlen|h;beginnen||begann|begonnen|h;beißen||biss|gebissen|h;bieten||bot|geboten|h;binden||band|gebunden|h;bitten||bat|gebeten|h;"+
  "blasen|bläst,bläst|blies|geblasen|h;bleiben||blieb|geblieben|s;braten|brätst,brät|briet|gebraten|h;brechen|brichst,bricht|brach|gebrochen|h;brennen||brannte|gebrannt|h;bringen||brachte|gebracht|h;"+
  "denken||dachte|gedacht|h;dringen||drang|gedrungen|s;empfehlen|empfiehlst,empfiehlt|empfahl|empfohlen|h;essen|isst,isst|aß|gegessen|h;fahren|fährst,fährt|fuhr|gefahren|s;fallen|fällst,fällt|fiel|gefallen|s;"+
  "fangen|fängst,fängt|fing|gefangen|h;fechten|fichtst,ficht|focht|gefochten|h;finden||fand|gefunden|h;fliegen||flog|geflogen|s;fliehen||floh|geflohen|s;fließen||floss|geflossen|s;fressen|frisst,frisst|fraß|gefressen|h;"+
  "frieren||fror|gefroren|h;geben|gibst,gibt|gab|gegeben|h;gehen||ging|gegangen|s;gelingen||gelang|gelungen|s;gelten|giltst,gilt|galt|gegolten|h;genießen||genoss|genossen|h;geschehen|geschiehst,geschieht|geschah|geschehen|s;"+
  "gewinnen||gewann|gewonnen|h;gießen||goss|gegossen|h;gleichen||glich|geglichen|h;graben|gräbst,gräbt|grub|gegraben|h;greifen||griff|gegriffen|h;halten|hältst,hält|hielt|gehalten|h;hängen||hing|gehangen|h;"+
  "heben||hob|gehoben|h;heißen||hieß|geheißen|h;helfen|hilfst,hilft|half|geholfen|h;kennen||kannte|gekannt|h;klingen||klang|geklungen|h;kommen||kam|gekommen|s;kriechen||kroch|gekrochen|s;laden|lädst,lädt|lud|geladen|h;"+
  "lassen|lässt,lässt|ließ|gelassen|h;laufen|läufst,läuft|lief|gelaufen|s;leiden||litt|gelitten|h;leihen||lieh|geliehen|h;lesen|liest,liest|las|gelesen|h;liegen||lag|gelegen|h;lügen||log|gelogen|h;meiden||mied|gemieden|h;"+
  "messen|misst,misst|maß|gemessen|h;nehmen|nimmst,nimmt|nahm|genommen|h;nennen||nannte|genannt|h;raten|rätst,rät|riet|geraten|h;reißen||riss|gerissen|h;reiten||ritt|geritten|s;rennen||rannte|gerannt|s;riechen||roch|gerochen|h;"+
  "rufen||rief|gerufen|h;schaffen||schuf|geschaffen|h;scheiden||schied|geschieden|h;scheinen||schien|geschienen|h;schieben||schob|geschoben|h;schießen||schoss|geschossen|h;schlafen|schläfst,schläft|schlief|geschlafen|h;"+
  "schlagen|schlägst,schlägt|schlug|geschlagen|h;schließen||schloss|geschlossen|h;schneiden||schnitt|geschnitten|h;schreiben||schrieb|geschrieben|h;schreien||schrie|geschrien|h;schreiten||schritt|geschritten|s;"+
  "schweigen||schwieg|geschwiegen|h;schwimmen||schwamm|geschwommen|s;schwören||schwor|geschworen|h;sehen|siehst,sieht|sah|gesehen|h;senden||sandte|gesandt|h;singen||sang|gesungen|h;sinken||sank|gesunken|s;sitzen||saß|gesessen|h;"+
  "sprechen|sprichst,spricht|sprach|gesprochen|h;springen||sprang|gesprungen|s;stechen|stichst,sticht|stach|gestochen|h;stehen||stand|gestanden|h;stehlen|stiehlst,stiehlt|stahl|gestohlen|h;steigen||stieg|gestiegen|s;"+
  "sterben|stirbst,stirbt|starb|gestorben|s;stoßen|stößt,stößt|stieß|gestoßen|h;streiten||stritt|gestritten|h;tragen|trägst,trägt|trug|getragen|h;treffen|triffst,trifft|traf|getroffen|h;treiben||trieb|getrieben|h;"+
  "treten|trittst,tritt|trat|getreten|h;trinken||trank|getrunken|h;verderben|verdirbst,verdirbt|verdarb|verdorben|h;vergessen|vergisst,vergisst|vergaß|vergessen|h;verlieren||verlor|verloren|h;wachsen|wächst,wächst|wuchs|gewachsen|s;"+
  "waschen|wäschst,wäscht|wusch|gewaschen|h;weichen||wich|gewichen|s;weisen||wies|gewiesen|h;wenden||wandte|gewandt|h;werben|wirbst,wirbt|warb|geworben|h;werfen|wirfst,wirft|warf|geworfen|h;ziehen||zog|gezogen|h;"+
  "zwingen||zwang|gezwungen|h;gefallen|gefällst,gefällt|gefiel|gefallen|h;missfallen|missfällst,missfällt|missfiel|missfallen|h;bekommen||bekam|bekommen|h;erscheinen||erschien|erschienen|s;verschwinden||verschwand|verschwunden|s;"+
  "entstehen||entstand|entstanden|s;entkommen||entkam|entkommen|s;entfliehen||entfloh|entflohen|s;vergehen||verging|vergangen|s;erschrecken|erschrickst,erschrickt|erschrak|erschrocken|s;"+
  "verstehen||verstand|verstanden|h;bestehen||bestand|bestanden|h;begreifen||begriff|begriffen|h;beschließen||beschloss|beschlossen|h;verlassen|verlässt,verlässt|verließ|verlassen|h;"+
  "empfangen|empfängst,empfängt|empfing|empfangen|h;erfahren|erfährst,erfährt|erfuhr|erfahren|h;verbergen|verbirgst,verbirgt|verbarg|verborgen|h;betrügen||betrog|betrogen|h";
  const STRONG = {};
  SV.split(";").forEach(s=>{ const [i, p, pt, p2, a] = s.split("|"); const q = p ? p.split(",") : []; STRONG[i] = {p2s:q[0], p3s:q[1], prt:pt, pii:p2, aux:a}; });
  const wk = b=>[b, b+"st", b, b+"n", b+"t", b+"n"];
  const SPEC = {
    sein:{pres:["bin","bist","ist","sind","seid","sind"], prt:["war","warst","war","waren","wart","waren"], pii:"gewesen", aux:"s", k2:["wäre","wärst","wäre","wären","wärt","wären"], imp:["sei","seid"]},
    haben:{pres:["habe","hast","hat","haben","habt","haben"], prt:wk("hatte"), pii:"gehabt", aux:"h", k2:wk("hätte"), imp:["hab","habt"]},
    werden:{pres:["werde","wirst","wird","werden","werdet","werden"], prt:wk("wurde"), pii:"geworden", aux:"s", k2:wk("würde"), imp:["werde","werdet"]},
    wissen:{pres:["weiß","weißt","weiß","wissen","wisst","wissen"], prt:wk("wusste"), pii:"gewusst", aux:"h", k2:wk("wüsste")},
    können:{pres:["kann","kannst","kann","können","könnt","können"], prt:wk("konnte"), pii:"gekonnt", aux:"h", k2:wk("könnte")},
    müssen:{pres:["muss","musst","muss","müssen","müsst","müssen"], prt:wk("musste"), pii:"gemusst", aux:"h", k2:wk("müsste")},
    dürfen:{pres:["darf","darfst","darf","dürfen","dürft","dürfen"], prt:wk("durfte"), pii:"gedurft", aux:"h", k2:wk("dürfte")},
    wollen:{pres:["will","willst","will","wollen","wollt","wollen"], prt:wk("wollte"), pii:"gewollt", aux:"h", k2:wk("wollte")},
    sollen:{pres:["soll","sollst","soll","sollen","sollt","sollen"], prt:wk("sollte"), pii:"gesollt", aux:"h", k2:wk("sollte")},
    mögen:{pres:["mag","magst","mag","mögen","mögt","mögen"], prt:wk("mochte"), pii:"gemocht", aux:"h", k2:wk("möchte")},
    tun:{pres:["tue","tust","tut","tun","tut","tun"], prt:["tat","tatst","tat","taten","tatet","taten"], pii:"getan", aux:"h", imp:["tu","tut"]}
  };
  const K2S = {kommen:"käme", gehen:"ginge", sehen:"sähe", geben:"gäbe", bleiben:"bliebe", finden:"fände", nehmen:"nähme", halten:"hielte", lassen:"ließe", stehen:"stünde", liegen:"läge", sitzen:"säße", wissen:"wüsste", bringen:"brächte", denken:"dächte"};
  const SEP = ["zurück","zusammen","entgegen","heraus","herein","herbei","hinaus","hinein","hinauf","hinab","herab","herauf","herunter","hervor","vorbei","voraus","voran","weiter","nieder","empor","umher","fort","frei","fest","heim","los","weg","teil","statt","nach","mit","vor","auf","aus","bei","ein","her","hin","ab","an","zu","dar"];
  const INS = ["miss","hinter","wider","unter","über","durch","emp","ent","zer","ver","be","er","ge"];
  const WEAK_FULL = new Set(["bereiten","begleiten","verbreiten","beenden","verwenden","beachten","gehören","gehorchen","erinnern","bewegen","beten","ernten","antworten","arbeiten","umarmen","heiraten","besetzen","ersetzen","entsetzen","beleidigen","verteidigen","erledigen","beschädigen","bestrafen","berichten","errichten","vernichten","verzichten","erlauben","verletzen","gebrauchen"]);
  const WEAK_PLAIN = new Set(["beten","ernten","antworten","arbeiten","heiraten"]);
  const INSEP_FULL = new Set(["umzingeln","umgeben","umarmen","umringen","widmen"]);
  const SEIN_W = new Set(["eilen","reisen","wandern","segeln","landen","zurückkehren","heimkehren","umkehren","folgen","begegnen","erwachen","aufwachen","klettern","marschieren","passieren","stürzen","vorrücken","gelangen","aufbrechen","eintreten","ankommen","abreisen","zurückweichen","flüchten","rudern","erfolgen","geschehen","werden","sterben","bleiben","sein","fallen","wachsen","sinken","verschwinden","entstehen","gelingen","erscheinen","vergehen","umkommen","aufstehen","einschlafen","spazieren","weggehen","hinausgehen"]);
  const verbLike = r=>!!(SPEC[r] || STRONG[r] || (r.length>=4 && /(en|ern|eln)$/.test(r)));
  function split(s){
    if(SPEC[s] || STRONG[s]) return {sep:"", ins:"", base:s};
    if(WEAK_FULL.has(s)) return {sep:"", ins:WEAK_PLAIN.has(s) ? "" : "-", base:s, weak:true};
    if(INSEP_FULL.has(s)) return {sep:"", ins:"-", base:s};
    for(const p of SEP) if(s.startsWith(p) && s.length-p.length>=4){ const r = s.slice(p.length); if(verbLike(r)){ const q = split(r); if(!q.sep) return {sep:p, ins:q.ins, base:q.base, weak:q.weak}; } }
    for(const p of INS) if(s.startsWith(p) && s.length-p.length>=4){ const r = s.slice(p.length); if((STRONG[r] || SPEC[r]) && !WEAK_FULL.has(s)) return {sep:"", ins:p, base:r}; if(verbLike(r)) return {sep:"", ins:p, base:r, weak:true}; }
    return {sep:"", ins:"", base:s};
  }
  function verb(str){
    let s = String(str||"").trim().toLowerCase(), refl = false;
    if(/^sich /.test(s)){ refl = true; s = s.slice(5).trim(); }
    if(!/^[a-zäöüß]{3,}$/.test(s) || !/(en|ern|eln|n)$/.test(s)) return null;
    const p = split(s);
    return {inf:s, refl, sep:p.sep, ins:p.ins, base:p.base, weak:!!p.weak};
  }
  const stemOf = b=>/(er|el)n$/.test(b) ? b.slice(0, -1) : /[^e]n$/.test(b) ? b.slice(0, -1) : b.slice(0, -2);
  const needE = st=>/[td]$/.test(st) || /([^aeiouäöülrhmn]|ch)[mn]$/.test(st);
  const strongOf = v=>v.weak ? null : (STRONG[v.ins==="-" ? "" : (v.ins||"")+v.base] || STRONG[v.base]);
  // Formen des Grundverbs (ohne abtrennbare Vorsilbe), mit untrennbarer Vorsilbe davor
  function body(v){ return (v.ins && v.ins!=="-" ? v.ins : "")+v.base; }
  function pres(v, i){
    const b = v.base, full = body(v), S = STRONG[full] || (v.weak ? null : STRONG[b]), pre = v.ins && v.ins!=="-" && !STRONG[full] ? v.ins : "";
    if(SPEC[b]) return pre+SPEC[b].pres[i];
    const st = stemOf(full), e = needE(st);
    if(i===0) return /eln$/.test(full) ? st.slice(0, -2)+"le" : st+"e";
    if(i===1) return S && S.p2s ? (STRONG[full] ? "" : pre)+S.p2s : st+(e ? "est" : /[sßxz]$/.test(st) ? "t" : "st");
    if(i===2) return S && S.p3s ? (STRONG[full] ? "" : pre)+S.p3s : st+(e ? "et" : "t");
    if(i===4) return st+(e ? "et" : "t");
    return full;
  }
  function prt(v, i){
    const b = v.base, full = body(v), pre = v.ins && v.ins!=="-" && !STRONG[full] ? v.ins : "";
    const P = (SPEC[b] && SPEC[b].prt) || (STRONG[full] && STRONG[full].prt) || (!v.weak && STRONG[b] && STRONG[b].prt);
    if(Array.isArray(P)) return pre+P[i];
    if(P){
      const x = STRONG[full] ? P : pre+P;
      if(/e$/.test(P)) return wk(x)[i];
      return [x, x+(/[sßztd]$/.test(P) ? "est" : "st"), x, x+"en", x+(/[td]$/.test(P) ? "et" : "t"), x+"en"][i];
    }
    const st = stemOf(full); return wk(st+(needE(st) ? "ete" : "te"))[i];
  }
  function pii(v){
    const b = v.base, full = body(v);
    if(STRONG[full]) return v.sep+STRONG[full].pii;
    const P = (SPEC[b] && SPEC[b].pii) || (!v.weak && STRONG[b] && STRONG[b].pii);
    if(P) return v.sep+(v.ins && v.ins!=="-" ? v.ins+P.replace(/^ge/, "") : P);
    const st = stemOf(full), end = st+(needE(st) ? "et" : "t");
    return v.sep+(v.ins || /ieren$/.test(b) ? end : "ge"+end);
  }
  function auxOf(v, frame){
    if(frame && /^(a|ap|at|ax|da)$/.test(frame)) return "haben";
    if(v.refl) return "haben";
    const full = v.sep+body(v);
    if(STRONG[full]) return STRONG[full].aux==="s" ? "sein" : "haben";
    if(SEIN_W.has(full) || SEIN_W.has(v.inf)) return "sein";
    if(frame==="m" || frame==="ms") return "sein";
    if(v.ins==="be") return "haben";
    const S = SPEC[v.base] || STRONG[v.base];
    return S && S.aux==="s" ? "sein" : "haben";
  }
  const SEINV = verb("sein"), HABV = verb("haben"), WERDV = verb("werden");
  const auxV = a=>a==="sein" ? SEINV : HABV;
  function k2(v, i){
    const b = v.base;
    if(SPEC[b] && SPEC[b].k2) return SPEC[b].k2[i];
    const k = K2S[body(v)] || (!v.ins && K2S[b]);
    return k ? wk(k)[i] : null;
  }
  function imp(v, n){
    const b = v.base, full = body(v), S = STRONG[full] || (!v.weak && STRONG[b]);
    if(SPEC[b] && SPEC[b].imp) return SPEC[b].imp[n==="s" ? 0 : 1];
    if(n!=="s") return pres(v, 4);
    const st = stemOf(full);
    if(S && S.p3s && /i/.test(S.p3s) && !/i/.test(stemOf(b))) return (STRONG[full] ? "" : (v.ins && v.ins!=="-" ? v.ins : ""))+S.p3s.replace(/t$/, "");
    if(/el$/.test(st)) return st.slice(0, -2)+"le";
    return st+(needE(st) || /(ig|er)$/.test(st) ? "e" : "");
  }
  const zuInf = v=>v.sep ? v.sep+"zu"+body(v) : "zu "+v.inf;
  // Verbkomplex: {fin, rest:[…], sep}; o = {t, pass, k2, wenn, p, frame}
  function vc(v, o){
    const i = PI[o.p||"3s"], a = auxOf(v, o.frame), P2 = pii(v);
    const A = auxV(a);
    if(o.k2){
      if(o.pass) return o.t==="past" ? {fin:SPEC.sein.k2[i], rest:[P2, "worden"]} : {fin:SPEC.werden.k2[i], rest:[P2, "werden"]};
      if(o.t==="past") return {fin:SPEC[a==="sein" ? "sein" : "haben"].k2[i], rest:[P2]};
      const s = (o.wenn || SPEC[v.base]) ? k2(v, i) : null;
      return s ? {fin:s, rest:[], sep:v.sep} : {fin:SPEC.werden.k2[i], rest:[v.inf]};
    }
    if(o.pass){
      switch(o.t){
        case "praes": return {fin:pres(WERDV, i), rest:[P2]};
        case "impf": return {fin:prt(WERDV, i), rest:[P2]};
        case "perf": return {fin:pres(SEINV, i), rest:[P2, "worden"]};
        case "plqpf": return {fin:prt(SEINV, i), rest:[P2, "worden"]};
        case "fut": return {fin:pres(WERDV, i), rest:[P2, "werden"]};
        case "fut2": return {fin:pres(WERDV, i), rest:[P2, "worden", "sein"]};
      }
    }
    switch(o.t){
      case "praes": return {fin:pres(v, i), rest:[], sep:v.sep};
      case "impf": return {fin:prt(v, i), rest:[], sep:v.sep};
      case "perf": return {fin:pres(A, i), rest:[P2]};
      case "plqpf": return {fin:prt(A, i), rest:[P2]};
      case "fut": return {fin:pres(WERDV, i), rest:[v.inf]};
      case "fut2": return {fin:pres(WERDV, i), rest:[P2, a]};
    }
    return {fin:pres(v, i), rest:[], sep:v.sep};
  }

  // ---------- Nomen ----------
  // Wort/Geschlecht/Plural (- = kein Plural)/Klasse[/w = schwach]
  // Klassen: P Person, G Gruppe, A Tier, T Sache, W Waffe/Werkzeug, L Ort (in), M Ort (auf), X Abstraktes, E Ereignis
  const NL = "Freund/m/Freunde/P;Freundin/f/Freundinnen/P;Feind/m/Feinde/P;König/m/Könige/P;Königin/f/Königinnen/P;Herr/m/Herren/P/w;Herrin/f/Herrinnen/P;Sklave/m/Sklaven/P/w;Sklavin/f/Sklavinnen/P;"+
  "Diener/m/Diener/P;Dienerin/f/Dienerinnen/P;Mann/m/Männer/P;Frau/f/Frauen/P;Kind/n/Kinder/P;Junge/m/Jungen/P/w;Mädchen/n/Mädchen/P;Sohn/m/Söhne/P;Tochter/f/Töchter/P;Vater/m/Väter/P;Mutter/f/Mütter/P;"+
  "Bruder/m/Brüder/P;Schwester/f/Schwestern/P;Eltern/p/Eltern/P;Gast/m/Gäste/P;Gastgeber/m/Gastgeber/P;Bote/m/Boten/P/w;Wächter/m/Wächter/P;Führer/m/Führer/P;Anführer/m/Anführer/P;Feldherr/m/Feldherren/P/w;"+
  "Soldat/m/Soldaten/P/w;Krieger/m/Krieger/P;Bürger/m/Bürger/P;Senator/m/Senatoren/P;Konsul/m/Konsuln/P;Kaiser/m/Kaiser/P;Gott/m/Götter/P;Göttin/f/Göttinnen/P;Priester/m/Priester/P;Priesterin/f/Priesterinnen/P;"+
  "Gesandte/m/Gesandten/P/w;Bevollmächtigte/m/Bevollmächtigten/P/w;Barbar/m/Barbaren/P/w;Römer/m/Römer/P;Römerin/f/Römerinnen/P;Grieche/m/Griechen/P/w;Händler/m/Händler/P;Kaufmann/m/Kaufleute/P;Bauer/m/Bauern/P/w;"+
  "Lehrer/m/Lehrer/P;Schüler/m/Schüler/P;Dichter/m/Dichter/P;Redner/m/Redner/P;Richter/m/Richter/P;Arzt/m/Ärzte/P;Nachbar/m/Nachbarn/P/w;Mensch/m/Menschen/P/w;Held/m/Helden/P/w;Fürst/m/Fürsten/P/w;Hirte/m/Hirten/P/w;"+
  "Gefährte/m/Gefährten/P/w;Begleiter/m/Begleiter/P;Herrscher/m/Herrscher/P;Tyrann/m/Tyrannen/P/w;Gefangene/m/Gefangenen/P/w;Verwandte/m/Verwandten/P/w;Ehemann/m/Ehemänner/P;Gattin/f/Gattinnen/P;Ehefrau/f/Ehefrauen/P;"+
  "Großmutter/f/Großmütter/P;Großvater/m/Großväter/P;Onkel/m/Onkel/P;Tante/f/Tanten/P;Matrose/m/Matrosen/P/w;Seemann/m/Seeleute/P;Räuber/m/Räuber/P;Dieb/m/Diebe/P;Wirt/m/Wirte/P;Philosoph/m/Philosophen/P/w;"+
  "Volk/n/Völker/G;Heer/n/Heere/G;Senat/m/Senate/G;Menge/f/Mengen/G;Familie/f/Familien/G;Truppe/f/Truppen/G;Leute/p/Leute/G;"+
  "Pferd/n/Pferde/A;Hund/m/Hunde/A;Tier/n/Tiere/A;Wolf/m/Wölfe/A;Löwe/m/Löwen/A/w;Vogel/m/Vögel/A;Stier/m/Stiere/A;Rind/n/Rinder/A;Schaf/n/Schafe/A;Esel/m/Esel/A;Schlange/f/Schlangen/A;Fisch/m/Fische/A;"+
  "Stadt/f/Städte/L;Haus/n/Häuser/L;Landhaus/n/Landhäuser/L;Gutshof/m/Gutshöfe/L;Tempel/m/Tempel/L;Wald/m/Wälder/L;Lager/n/Lager/L;Kurie/f/Kurien/L;Hafen/m/Häfen/L;Garten/m/Gärten/L;Dorf/n/Dörfer/L;"+
  "Provinz/f/Provinzen/L;Land/n/Länder/L;Heimat/f/-/L;Vaterland/n/-/L;Theater/n/Theater/L;Zimmer/n/Zimmer/L;Höhle/f/Höhlen/L;Burg/f/Burgen/L;Unterwelt/f/-/L;Palast/m/Paläste/L;Schule/f/Schulen/L;Gebiet/n/Gebiete/L;Reich/n/Reiche/L;"+
  "Forum/n/Foren/M;Markt/m/Märkte/M;Marktplatz/m/Marktplätze/M;Platz/m/Plätze/M;Feld/n/Felder/M;Acker/m/Äcker/M;Straße/f/Straßen/M;Weg/m/Wege/M;Insel/f/Inseln/M;Berg/m/Berge/M;Hügel/m/Hügel/M;Meer/n/Meere/M;Schiff/n/Schiffe/M;Erde/f/-/M;Land/n/Länder/L;Ufer/n/Ufer/M;Küste/f/Küsten/M;"+
  "Schwert/n/Schwerter/W;Speer/m/Speere/W;Lanze/f/Lanzen/W;Waffe/f/Waffen/W;Pfeil/m/Pfeile/W;Schild/m/Schilde/W;Stein/m/Steine/W;Stock/m/Stöcke/W;Hand/f/Hände/W;Kraft/f/Kräfte/X;"+
  "Brief/m/Briefe/T;Buch/n/Bücher/T;Geschenk/n/Geschenke/T;Gabe/f/Gaben/T;Geld/n/Gelder/T;Gold/n/-/T;Silber/n/-/T;Wasser/n/-/T;Wein/m/Weine/T;Brot/n/Brote/T;Speise/f/Speisen/T;Essen/n/-/T;Tisch/m/Tische/T;"+
  "Tür/f/Türen/T;Tor/n/Tore/T;Mauer/f/Mauern/T;Dach/n/Dächer/T;Statue/f/Statuen/T;Säule/f/Säulen/T;Bild/n/Bilder/T;Kleid/n/Kleider/T;Kranz/m/Kränze/T;Krone/f/Kronen/T;Ring/m/Ringe/T;Wagen/m/Wagen/T;Beute/f/-/T;"+
  "Opfer/n/Opfer/T;Altar/m/Altäre/T;Feuer/n/Feuer/T;Baum/m/Bäume/T;Blume/f/Blumen/T;Wort/n/Worte/T;Rede/f/Reden/T;Lied/n/Lieder/T;Gedicht/n/Gedichte/T;Stimme/f/Stimmen/T;Orakel/n/Orakel/T;Götterspruch/m/Göttersprüche/T;"+
  "Ruhm/m/-/X;Ehre/f/Ehren/X;Sieg/m/Siege/X;Hilfe/f/Hilfen/X;Macht/f/Mächte/X;Mittel/n/Mittel/X;Reichtum/m/Reichtümer/X;Mut/m/-/X;Geist/m/Geister/X;Herz/n/Herzen/X;Leben/n/Leben/X;Tod/m/-/X;Glück/n/-/X;Freude/f/Freuden/X;"+
  "Angst/f/Ängste/X;Furcht/f/-/X;Gefahr/f/Gefahren/X;Sache/f/Sachen/X;Art/f/Arten/X;Weise/f/Weisen/X;Maß/n/Maße/X;Grund/m/Gründe/X;Ursache/f/Ursachen/X;Gemeinde/f/Gemeinden/G;Staat/m/Staaten/G;Bürgerrecht/n/Bürgerrechte/X;"+
  "Gesetz/n/Gesetze/X;Recht/n/Rechte/X;Strafe/f/Strafen/X;Hinrichtung/f/Hinrichtungen/E;Stolz/m/-/X;Überheblichkeit/f/-/X;Ende/n/Enden/X;Krieg/m/Kriege/E;Schlacht/f/Schlachten/E;Kampf/m/Kämpfe/E;Frieden/m/-/X;"+
  "Fest/n/Feste/E;Spiel/n/Spiele/E;Mahl/n/Mahle/E;Gastmahl/n/Gastmähler/E;Reise/f/Reisen/E;Arbeit/f/Arbeiten/X;Mühe/f/Mühen/X;Sorge/f/Sorgen/X;Hoffnung/f/Hoffnungen/X;Liebe/f/-/X;Zorn/m/-/X;Ruhe/f/-/X;"+
  "Sitte/f/Sitten/X;Weisheit/f/-/X;Tugend/f/Tugenden/X;Tapferkeit/f/-/X;Fehler/m/Fehler/X;Schuld/f/-/X;Verbrechen/n/Verbrechen/X;Gericht/n/Gerichte/X;Rat/m/Ratschläge/X;Plan/m/Pläne/X;Befehl/m/Befehle/X;"+
  "Name/m/Namen/X;Zeit/f/Zeiten/Z;Tag/m/Tage/Z;Nacht/f/Nächte/Z;Jahr/n/Jahre/Z;Stunde/f/Stunden/Z;Wahrheit/f/-/X;Meinung/f/Meinungen/X;Geschichte/f/Geschichten/X;Schicksal/n/Schicksale/X;Freiheit/f/-/X;Not/f/Nöte/X;"+
  "Hof/m/Höfe/L;Unrecht/n/-/X;Schmerz/m/Schmerzen/X;Kunst/f/Künste/X;Nähe/f/-/X;Brunnen/m/Brunnen/T;Wache/f/Wachen/G;Ankunft/f/Ankünfte/E;Himmel/m/Himmel/N;Sonne/f/-/N;Mond/m/Monde/N;Stern/m/Sterne/N;Wind/m/Winde/N;Regen/m/-/N;Sturm/m/Stürme/N;Welle/f/Wellen/N;Fluss/m/Flüsse/M;Körper/m/Körper/T;Kopf/m/Köpfe/T;Auge/n/Augen/T;Ohr/n/Ohren/T;Blut/n/-/T";
  const NOUNS = {};
  NL.split(";").forEach(s=>{ const [w, g, pl, c, f] = s.split("/"); if(!NOUNS[w]) NOUNS[w] = {w, g, pl:pl==="-" ? null : pl, cls:c, weak:f==="w"}; });
  const GEN_IRR = {Herz:"Herzens", Name:"Namens", Glaube:"Glaubens", Wille:"Willens", Friede:"Friedens"};
  let dictHas = null;                                   // optional: deutsches Wörterbuch (aus dem Foto-Import)
  const UML = {a:"ä", o:"ö", u:"ü", au:"äu", A:"Ä", O:"Ö", U:"Ü"};
  function umlaut(w){ const m = w.match(/^(.*?)(au|a|o|u)([^aeiouäöü]*)$/); return m && !/[äöü]/.test(w) ? m[1]+UML[m[2]]+m[3] : null; }
  function guessPl(w, g){
    const has = x=>dictHas && dictHas(x);
    if(g==="f"){
      if(/e$/.test(w) || /(el|er)$/.test(w)) return w+"n";
      if(/in$/.test(w)) return w+"nen";
      if(/(ung|heit|keit|schaft|ion|tät|ei|ur|ik|enz|anz)$/.test(w)) return w+"en";
      const u = umlaut(w); if(u && has(u+"e")) return u+"e";
      return w+"en";
    }
    if(g==="m" && /e$/.test(w)) return w+"n";
    if(/(chen|lein)$/.test(w)) return w;
    if(/(er|el|en)$/.test(w)){ if(g==="m"){ const u = umlaut(w); if(u && has(u)) return u; } return w; }
    if(/or$/.test(w) && g==="m") return w+"en";
    if(/(ant|ent|ist|at|ot|og|oph)$/.test(w) && g==="m") return w+"en";
    if(/um$/.test(w) && g==="n") return w.slice(0, -2)+"en";
    if(/e$/.test(w)) return w+"n";
    const u = umlaut(w);
    if(u && has(u+"er")) return u+"er";
    if(g==="m" && u && has(u+"e")) return u+"e";
    return w+"e";
  }
  // „der Freund“, „die Hilfe“ → Nomen-Info (oder null)
  function noun(str){
    const s = String(str||"").trim().replace(/\s+/g, " ");
    let m = s.match(/^(der|die|das)\s+([A-ZÄÖÜ][a-zäöüß]+)$/), g = null, w;
    if(m){ g = {der:"m", die:"f", das:"n"}[m[1]]; w = m[2]; }
    else if(/^[A-ZÄÖÜ][a-zäöüß]+$/.test(s)){ w = s; }
    else return null;
    const L = NOUNS[w];
    if(L && (!g || L.g===g || L.g==="p")) return Object.assign({}, L);
    if(!g) return null;
    const weak = g==="m" && (/e$/.test(w) || /(ant|ent|ist|at|oph)$/.test(w));
    let cls = "T";
    if(/(in|er|ling|ant|ent|ist|at)$/.test(w) && /^(m|f)$/.test(g) && !/(Fehler|Körper|Hunger|Schmerz|Eifer|Winter|Sommer|Donner|Zauber|Kerker|Anker|Hammer|Keller|Teller|Zucker|Pfeffer|Koffer)$/.test(w)) cls = "P";
    if(/(ung|heit|keit|schaft|nis|tum|ion|tät|sal|mut|ei)$/.test(w)) cls = "X";
    return {w, g, pl:guessPl(w, g), cls, weak, guess:true};
  }
  function nForm(n, num, kas){
    if(num==="p" || n.g==="p"){ const pl = n.pl || n.w; return kas==="dat" && !/[ns]$/.test(pl) ? pl+"n" : pl; }
    if(n.weak && kas!=="nom") return /e$/.test(n.w) ? n.w+"n" : /(er|ar)$/.test(n.w) && n.w!=="Barbar" ? n.w+"n" : /rr$/.test(n.w) ? n.w+"n" : n.w+"en";
    if(kas==="gen" && n.g!=="f"){
      if(GEN_IRR[n.w]) return GEN_IRR[n.w];
      if(/(s|ß|x|z|sch|st)$/.test(n.w)) return n.w+"es";
      const syl = (n.w.match(/[aeiouäöüy]+/gi)||[]).length;
      return n.w+(syl===1 ? "es" : "s");
    }
    return n.w;
  }
  // ---------- Artikel, Pronomen, Adjektive ----------
  const KAS = ["nom","akk","dat","gen"], KI = {nom:0, akk:1, dat:2, gen:3};
  const DEF = {m:["der","den","dem","des"], f:["die","die","der","der"], n:["das","das","dem","des"], p:["die","die","den","der"]};
  const DERW = {m:["er","en","em","es"], f:["e","e","er","er"], n:["es","es","em","es"], p:["e","e","en","er"]};
  const EINW = {m:["","en","em","es"], f:["e","e","er","er"], n:["","","em","es"], p:["e","e","en","er"]};
  const ADJ_WEAK = {m:["e","en","en","en"], f:["e","e","en","en"], n:["e","e","en","en"], p:["en","en","en","en"]};
  const ADJ_MIX = {m:["er","en","en","en"], f:["e","e","en","en"], n:["es","es","en","en"], p:["en","en","en","en"]};
  const ADJ_STR = {m:["er","en","em","en"], f:["e","e","er","er"], n:["es","es","em","en"], p:["e","e","en","er"]};
  const PERS = {"1s":["ich","mich","mir"], "2s":["du","dich","dir"], "1p":["wir","uns","uns"], "2p":["ihr","euch","euch"], m:["er","ihn","ihm"], f:["sie","sie","ihr"], n:["es","es","ihm"], p:["sie","sie","ihnen"]};
  const REFL = {"1s":"mich","2s":"dich","3s":"sich","1p":"uns","2p":"euch","3p":"sich"};
  const RELP = {m:["der","den","dem","dessen"], f:["die","die","der","deren"], n:["das","das","dem","dessen"], p:["die","die","denen","deren"]};
  // Adjektive: Grundform|Komparativ (nur unregelmäßig)|Klasse (p = nur Personen, t = nur Sachen)
  const AL = "groß|größer;gut|besser;hoch|höher;alt|älter;jung|jünger;lang|länger|t;kurz|kürzer;stark|stärker;schwach|schwächer;arm|ärmer|p;kalt|kälter|t;warm|wärmer|t;hart|härter;klug|klüger|p;dumm|dümmer|p;"+
    "nah|näher;gesund|gesünder|p;scharf|schärfer|t;froh||p;fröhlich||p;traurig||p;tapfer||p;mutig||p;müde||p;ängstlich||p;zornig||p;wütend||p;fleißig||p;faul||p;freundlich||p;gerecht||p;ehrlich||p;stolz||p;"+
    "glücklich||p;unglücklich||p;weise||p;erfahren||p;grausam||p;treu||p;begierig||p;sicher;würdig||p;elend||p;schnell;langsam;berühmt;reich;schön;hässlich;neu;klein;schlecht;böse||p;heilig;römisch;griechisch;"+
    "fremd;frei||p;schwer|schwerer|t;leicht;breit||t;tief||t;weit||t;dunkel|dunkler|t;hell||t;teuer|teurer|t;ruhig;wild;lieb||p;kurz;unzivilisiert||p;barbarisch;edel|edler|p;ganz||t";
  const ADJ = {};
  AL.split(";").forEach(s=>{ const [a, k, c] = s.split("|"); ADJ[a] = {a, komp:k||null, cls:c||""}; });
  function adj(str){
    const s = String(str||"").trim().toLowerCase();
    if(!/^[a-zäöüß]{2,}$/.test(s)) return null;
    return ADJ[s] ? Object.assign({}, ADJ[s]) : {a:s, komp:null, cls:"", guess:true};
  }
  const aStem = a=>a.a==="hoch" ? "hoh" : /e$/.test(a.a) ? a.a.slice(0, -1) : /el$/.test(a.a) ? a.a.slice(0, -2)+"l" : /(au|eu)er$/.test(a.a) ? a.a.slice(0, -2)+"r" : a.a;
  const sup = a=>{ const st = aStem(a); return a.a==="groß" ? "größt" : a.a==="gut" ? "best" : a.a==="hoch" ? "höchst" : a.a==="nah" ? "nächst" : (a.komp ? a.komp.replace(/er$/, "") : st)+(/([dtsßxz]|sch)$/.test(st) ? "est" : "st"); };
  const komp = a=>a.komp || (/e$/.test(a.a) ? a.a+"r" : /el$/.test(a.a) ? a.a.slice(0, -2)+"ler" : a.a+"er");
  // Nominalphrase: N = {k:"n"|"name"|"pr"|"q"|"rp", e, num, det, adjs, gen, rel, poss, per, g}
  function gOf(N){ return N.k==="n" ? (N.num==="p" || N.e.g==="p" ? "p" : N.e.g) : N.k==="name" ? (N.num==="p" ? "p" : N.e.g) : N.num==="p" ? "p" : (N.g||"m"); }
  const aInf = (a, end)=>a.deg==="komp" ? komp(a)+end : a.deg==="sup" ? "sehr "+aStem(a)+end : aStem(a)+end;
  function np(N, kas){
    const ki = KI[kas];
    if(N.k==="coord") return N.items.map(x=>np(x, kas)).join(" und ");
    if(N.k==="raw") return typeof N.w==="string" ? N.w : N.w[ki];
    if(N.k==="pr"){
      if(N.per==="1" || N.per==="2") return PERS[N.per+(N.num==="p" ? "p" : "s")][Math.min(ki, 2)];
      return PERS[gOf(N.ref||N)][Math.min(ki, 2)];
    }
    if(N.k==="q") return N.what ? (ki===2 ? "was" : "was") : ["wer","wen","wem","wessen"][ki];
    if(N.k==="name"){
      let s = N.e.de;
      if(N.adjs && N.adjs.length) s = DEF[N.e.g][ki]+" "+N.adjs.map(a=>aInf(a, ADJ_WEAK[N.e.g][ki])).join(" ")+" "+s;
      else if(kas==="gen") s = DEF[N.e.g][3]+" "+s;
      if(N.sfx) s += " "+N.sfx;
      return s+(N.rel ? relTail(N) : "");
    }
    const g = gOf(N), parts = [];
    let adjEnd = ADJ_WEAK;
    if(N.det==="dies" || N.det==="jen") parts.push((N.det==="dies" ? "dies" : "jen")+DERW[g][ki]);
    else if(N.det==="poss"){
      const R = N.poss.ref, rg = R ? gOf(R) : "m";
      if(N.poss.refl){ const b = R && (R.k==="pr" && R.per!=="3") ? {"1s":"mein","2s":"dein","1p":"unser","2p":"euer"}[R.per+(R.num==="p" ? "p" : "s")] : (rg==="f" || rg==="p" ? "ihr" : "sein");
        let e = EINW[g][ki]; parts.push(b==="euer" && e ? "eur"+e : b+e); adjEnd = ADJ_MIX; }
      else { parts.push(rg==="f" || rg==="p" ? "deren" : "dessen"); adjEnd = ADJ_STR; }
    }
    else if(N.det==="none") adjEnd = ADJ_STR;
    else if(N.det==="indef"){ parts.push("ein"+EINW[g][ki]); adjEnd = ADJ_MIX; }
    else parts.push(DEF[g][ki]);
    (N.adjs||[]).forEach(a=>parts.push(aInf(a, adjEnd[g][ki])));
    parts.push(nForm(N.e, N.num, kas));
    let s = parts.join(" ");
    if(N.sfx) s += " "+N.sfx;
    if(N.gen) s += " "+np(N.gen, "gen");
    if(N.rel) s += relTail(N);
    return s;
  }
  function relTail(N){ const R = N.rel; return ", "+clause(R.cl, {kind:"rel", rp:(R.prep ? R.prep+" " : "")+RELP[gOf(N)][KI[R.kas]]})+","; }
  const CONTR = {"zu dem":"zum", "zu der":"zur", "in dem":"im", "in das":"ins", "an dem":"am", "von dem":"vom", "bei dem":"beim"};
  function pp(P){
    let s = P.prep+" "+np(P.np, P.kas);
    const m = s.match(/^(\S+ \S+)(.*)$/);
    if(m && CONTR[m[1]] && !(P.np.adjs && P.np.adjs.length && false)) s = CONTR[m[1]]+m[2];
    return s;
  }
  // ---------- Sätze ----------
  // c = {subj, per, num, v, frame, t, pass, k2, wenn, neg, objs:[{np,kas}], pps:[pp], advs:[], pred:{adj|np|komp|sup}, agent, inf:{c, zu}, vf:"wort" (Vorfeld), pre:{conj, c}, post:[{conj, c}|{zu:c}], q:"yn"|wort, imp, voc}
  function pkey(c){ if(c.subj && c.subj.k==="pr" && c.subj.per!=="3") return c.subj.per+(c.subj.num==="p" ? "p" : "s"); if(c.per) return c.per; return "3"+(c.subj && (c.subj.num==="p" || (c.subj.k==="n" && c.subj.e.g==="p") || c.subj.plural) ? "p" : "s"); }
  function subjStr(c){ if(!c.subj) return ""; if(c.subj.k==="coord") return c.subj.items.map(x=>np(x, "nom")).join(" und "); return np(c.subj, "nom"); }
  function midfield(c, withSubj){
    const out = [];
    if(withSubj) out.push(subjStr(c));
    if(c.v && c.v.refl && !c.pass) out.push(REFL[pkey(c)]);
    const objs = c.objs||[], pron = objs.filter(o=>o.np.k==="pr"), full = objs.filter(o=>o.np.k!=="pr");
    pron.sort((a, b)=>a.kas==="akk" ? -1 : 1).forEach(o=>out.push(np(o.np, o.kas)));
    (c.advs||[]).forEach(a=>out.push(a));
    full.sort((a, b)=>a.kas==="dat" ? -1 : b.kas==="dat" ? 1 : 0).forEach(o=>out.push(np(o.np, o.kas)));
    if(c.agent) out.push(pp({prep:"von", kas:"dat", np:c.agent}));
    if(c.neg) out.push("nicht");
    (c.madvs||[]).forEach(a=>out.push(a));
    (c.pps||[]).forEach(p=>out.push(typeof p==="string" ? p : pp(p)));
    (c.tail||[]).forEach(x=>out.push(x));
    if(c.pred){
      const P = c.pred;
      if(P.adj) out.push(P.sup ? "sehr "+P.adj.a : P.komp ? komp(P.adj)+(P.than ? " als "+np(P.than, "nom") : "") : P.adj.a);
      else if(P.np) out.push(np(P.np, "nom"));
      else if(P.s) out.push(P.s);
    }
    return out.filter(Boolean);
  }
  function infPart(c){
    // Infinitiv-Ergänzung (können, beschließen …): Mittelfeld + Infinitiv
    const I = c.inf; if(!I) return null;
    const m = midfield(I.c, false), v = I.c.v;
    let vf = I.c.pass ? [pii(v), I.zu ? "zu werden" : "werden"] : [I.zu ? zuInf(v) : v.inf];
    if(I.perf) vf = I.c.pass ? [pii(v), "worden", I.zu ? "zu sein" : "sein"] : [pii(v), I.zu ? "zu "+auxOf(v, I.c.frame) : auxOf(v, I.c.frame)];
    if(v.refl) m.unshift(REFL[pkey(c)]);
    return {words:m.concat(vf), zu:I.zu};
  }
  function clause(c, o){
    o = o||{};
    const kind = o.kind||"main";
    const p = pkey(c);
    const V = c.imp ? {fin:imp(c.v, c.num==="p" ? "p" : "s"), rest:[], sep:c.v.sep} : vc(c.v, {t:c.t, pass:c.pass, k2:c.k2, wenn:c.wenn, p, frame:c.frame});
    const ip = infPart(c);
    let rest = V.rest.slice(), tail = [];
    if(ip){ if(ip.zu && !c.inf.tight) tail.push(ip.words.length>1 ? ", "+ip.words.join(" ")+"," : " "+ip.words.join(" ")); else rest = ip.words.concat(rest); }
    const post = (c.post||[]).map(x=>", "+(x.zu ? x.zu : x.conj+" "+clause(x.c, {kind:"sub"}))+",");
    let s;
    if(kind==="sub" || kind==="rel"){
      const lead = kind==="rel" ? o.rp : "";
      const m = midfield(c, true);
      const fin = (V.sep||"")+V.fin;
      s = [lead].concat(m, rest, [fin]).filter(Boolean).join(" ");
    } else if(c.imp){
      const m = midfield(c, false);
      s = (c.voc ? c.voc+", " : "")+[V.fin].concat(m, rest, [V.sep]).filter(Boolean).join(" ");
    } else {
      let vf = null, withSubj = true, pre = "";
      if(c.pre){ pre = c.pre.conj+" "+clause(c.pre.c, {kind:"sub"})+","; }
      if(c.q==="yn"){ vf = null; }
      else if(c.q){ vf = c.q; }
      else if(c.vf){ vf = c.vf; }
      else if(!pre){ vf = subjStr(c); withSubj = false; }
      const m = midfield(c, withSubj);
      const words = [pre, vf, V.fin].concat(m, rest, [V.sep]).filter(Boolean);
      s = (c.conj ? c.conj+" " : "")+words.join(" ");
    }
    s += tail.join("")+post.join("");
    return s;
  }
  // „um den Freund zu sehen“ / „zu arbeiten“
  function zu(c, lead){
    const m = midfield(c, false), v = c.v;
    if(v.refl && !c.pass) m.unshift(REFL[c.per||"3s"]);
    const vf = c.pass ? [pii(v), "zu werden"] : [zuInf(v)];
    return [lead].concat(m, vf).filter(Boolean).join(" ");
  }
  function tidy(s, end){
    s = String(s).replace(/\s+/g, " ").replace(/\s+,/g, ",").replace(/,(\s*,)+/g, ",").replace(/,\s*$/, "").trim();
    s = s.charAt(0).toUpperCase()+s.slice(1);
    return s+(end||".");
  }
  function sentence(c, end){ return tidy(clause(c, {kind:"main"}), end || (c.q ? "?" : c.imp ? "!" : ".")); }
  function nominal(v){ const i = v.inf; return i.charAt(0).toUpperCase()+i.slice(1); }   // das Kämpfen
  return {verb, noun, adj, np, pp, clause, sentence, tidy, zu, aStem, sup, vc, pres, prt, pii, imp, zuInf, auxOf, komp, nForm, nominal, NOUNS, ADJ, STRONG,
          setDict:f=>{ dictHas = f; }, PERS, REFL, RELP, gOf};
})();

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

/* ===== Satz-Generator, Teil 2: lateinische Sätze + deutsche Musterübersetzung ===== */
var SATZ = (function(){
  const X = SATZ_LEX, pl = LAT.plain;
  const R = a=>a[Math.floor(Math.random()*a.length)];
  const ch = p=>Math.random()<p;
  const RETRY = {retry:true};
  const need = x=>{ if(!x) throw RETRY; return x; };
  const PT = {praes:"p", impf:"v", perf:"v", plqpf:"v", fut:"f", fut2:"f"};
  const PERF = new Set(["perf","plqpf","fut2"]);
  let W = null, USED = new Set(), CTX = {};
  // OWN: nur Nomen, Verben und Adjektive aus der eigenen Vokabelliste. STRICT: Grundwortschatz gar nicht verwenden
  let OWN = false, STRICT = false, LOOSE = false;
  function setOwn(on){ OWN = !!on; }
  const TNAME = {praes:"Präsens", impf:"Imperfekt", perf:"Perfekt", plqpf:"Plusquamperfekt", fut:"Futur I", fut2:"Futur II"};

  /* ---------- Wortschatz ---------- */
  function setVocab(cards){
    const C = X.core(), U = X.fromCards(cards);
    W = {C, U};
    return {total:U.total, used:U.n.length+U.v.length+U.a.length+U.names.length, n:U.n.length+U.names.length, v:U.v.length, a:U.a.length, topic:U.topic};
  }
  const lk = e=>pl(e.lem||"");
  function pick(kind, pred, pu){
    pu = pu===undefined ? 0.8 : pu;
    const ok = e=>pred(e) && !USED.has(lk(e));
    if(OWN && kind!=="names" && !LOOSE) pu = 1;
    let u = W.U[kind].filter(ok);
    const c = OWN && STRICT && kind!=="names" ? [] : W.C[kind].filter(ok);
    // Sachthema: dessen Wörter meistens vorziehen
    if(W.U.topic && u.length && ch(0.75)){ const t = u.filter(e=>e.topic); if(t.length) u = t; }
    let pool = u.length && (!c.length || ch(pu)) ? u : c.length ? c : u;
    if(!pool.length) return null;
    if(kind==="a"){ const good = pool.filter(a=>!a.guess); if(good.length && ch(0.75)) pool = good; }
    const e = R(pool); USED.add(lk(e)); return e;
  }
  const hasF = (v, k)=>!!(v && v.F && v.F[k] && v.F[k][0]);
  const pickV = pred=>pick("v", v=>pred(v));
  function nounNP(cls, o){
    o = o||{};
    if(o.pref) for(const p of o.pref){ if(p && fitsNP(p, cls) && !USED.has(lk(p.e)) && (!o.filter || o.filter(p.e))){ USED.add(lk(p.e)); return Object.assign({}, p); } }
    if(/P/.test(cls) && !o.noName && cls[0]!=="=" && ch(o.name===undefined ? 0.3 : o.name)){ const e = pick("names", ()=>true); if(e) return {e, num:"s"}; }
    const e = pick("n", n=>X.fits(n, cls) && (!o.filter || o.filter(n)), o.pu);
    if(!e) return null;
    let num = o.num || "s";
    if(!o.num && !e.sg && e.cls!=="G" && ch(o.pp!==undefined ? o.pp : /[PA]/.test(e.cls) ? 0.35 : 0.2)) num = "p";
    if(e.sg) num = "s";
    return {e, num};
  }
  const fitsNP = (np, cls)=>np.e.name ? /P/.test(cls) && cls[0]!=="=" : X.fits(np.e, cls);
  const ncls = n=>n.name ? "P" : n.cls;
  const aFits = (a, n)=>a.cls.includes(ncls(n));
  function pickAdj(n){ return pick("a", a=>aFits(a, n)); }
  const PRO = {"1":{t:"pr", per:"1", lem:"ego"}, "2":{t:"pr", per:"2", lem:"tū"}, "3":{t:"pr", per:"3", lem:"is"}};
  const proNP = (per, num, ref)=>({e:PRO[per], num:num||(ref ? numOf(ref) : "s"), ref:ref||null});

  /* ---------- lateinische Formen ---------- */
  const lgOf = np=>!np ? "m" : np.co ? (np.co.every(x=>lgOf(x)==="f") ? "f" : "m") : np.e.t==="pr" ? (np.ref ? lgOf(np.ref) : np.g||"m") : np.e.lg;
  const numOf = np=>!np ? "s" : np.co ? "p" : np.num||"s";
  const perOf = C=>C.per || (C.s && C.s.e && C.s.e.t==="pr" && C.s.e.per!=="3" ? C.s.e.per+numOf(C.s) : "3"+numOf(C.s || C.sref));
  function tk(w, e, key, x){ return Object.assign({w, e:e||null, key:key||null, lem:e ? e.lem : w}, x||{}); }
  const pu = w=>({w, p:true});
  const nf = (e, kas, num)=>{ const a = e.F[kas+"."+num] || (kas==="vok" ? e.F["nom."+num] : null); return a && a[0] ? a[0] : null; };
  function comp(a, kas, num, g){
    const k = a.F.komp; if(!k || /\s/.test(k[0])) return null;
    const st = k[0].replace(/or$/, "ōr"), n = g==="n";
    const S = {nom:n ? k[1] : k[0], gen:st+"is", dat:st+"ī", akk:n ? k[1] : st+"em", abl:st+"e"};
    const P = {nom:st+(n ? "a" : "ēs"), gen:st+"um", dat:st+"ibus", akk:st+(n ? "a" : "ēs"), abl:st+"ibus"};
    return (num==="p" ? P : S)[kas];
  }
  function supE(a){
    if(a._sup!==undefined) return a._sup;
    const s = a.F.sup; let e = null;
    if(s){ const x = LAT.parse(s.join(", ")); if(x && x.pos==="adj") e = {t:"a", x, F:LAT.forms(x), lem:a.lem}; }
    return a._sup = e;
  }
  function af(a, kas, num, g, deg){
    if(deg==="komp") return comp(a, kas, num, g);
    if(deg==="sup"){ const s = supE(a); return s && s.F[kas+"."+num+"."+g] ? s.F[kas+"."+num+"."+g][0] : null; }
    const f = a.F[kas+"."+num+"."+g]; return f ? f[0] : null;
  }
  function der(v, key){
    v._d = v._d || {};
    if(v._d[key]!==undefined) return v._d[key];
    const f = v.F[key]; let e = null;
    if(f && f[0]){
      const fw = key==="gerv" ? f[0]+", "+f[0].replace(/us$/, "a")+", "+f[0].replace(/us$/, "um") : f.join(", ");
      const x = LAT.parse(fw); if(x && x.pos==="adj") e = {t:"a", x, F:LAT.forms(x), lem:v.lem, fw:v.fw, de:v.de, v, card:v.card, user:v.user};
    }
    return v._d[key] = e;
  }
  const PNAME = {ppp:"PPP", ppa:"PPA", pfa:"PFA", gerv:"Gerundivum"};
  function partTok(v, key, kas, num, g, x){
    const p = need(der(v, key));
    let w = need(p.F[kas+"."+num+"."+g] && p.F[kas+"."+num+"."+g][0]);
    if(key==="ppa" && kas==="abl" && num==="s" && x && x.abs) w = w.replace(/ī$/, "e");
    return tk(w, p, kas+"."+num+"."+g, Object.assign({pre:PNAME[key]+", ", vlem:v}, x||{}));
  }
  function vform(v, key, g){
    const f = v.F[key]; if(!f || !f[0]) return null;
    if(f.length>1 && / /.test(f[0]) && / /.test(f[1]) && /^(ind|konj)\.(perf|plqpf|fut2)\./.test(key)) return f["mfn".indexOf(g||"m")] || f[0];
    if(f.length>1 && / /.test(f[0]) && /^inf\./.test(key)) return f["mf".indexOf(g==="f" ? "f" : "m")] || f[0];
    return f[0];
  }
  const vkey = C=>(C.m||"ind")+"."+C.t+"."+(C.pass && !C.v.dep ? "pass" : "act")+"."+perOf(C);
  const DETL = {hic:["hic, haec, hoc","dieser"], ille:["ille, illa, illud","jener"], is:["is, ea, id","dieser"], ipse:["ipse, ipsa, ipsum","selbst"]};
  const BEFORE = new Set(["magnus","paruus","bonus","malus","multus","ingens"]);
  const POSSL = {suus:"suus, sua, suum", meus:"meus, mea, meum", tuus:"tuus, tua, tuum", noster:"noster, nostra, nostrum", vester:"vester, vestra, vestrum"};
  const POSSD = {suus:"sein / ihr", meus:"mein", tuus:"dein", noster:"unser", vester:"euer"};
  function laNP(np, kas, out){
    if(np.co){ np.co.forEach((x, i)=>{ if(i) out.push(tk("et", null, null, {lem:"et", de:"und", an:"Konjunktion"})); laNP(x, kas, out); }); return; }
    const e = np.e, num = numOf(np), g = lgOf(np), P = X.pron();
    if(np.raw){ out.push(np.raw(kas)); return; }
    if(e.t==="pr"){
      let w, lem, an, de;
      if(np.refl){ w = P.sui[kas+".s"] ? P.sui[kas+".s"][0] : "sē"; lem = "sē"; an = "Reflexivpronomen, "+LAT.label(kas+"."+num); de = "sich (er/sie)"; }
      else if(e.per==="3"){ const kk = kas+"."+num+"."+g; w = P.is[kk][0]; lem = "is, ea, id"; an = "Personalpronomen, "+LAT.label(kk); de = "er, sie, es"; }
      else { const kk = kas+"."+num; w = (e.per==="1" ? P.ego : P.tu)[kk][0]; lem = e.per==="1" ? "ego" : "tū"; an = "Personalpronomen, "+LAT.label(kk); de = e.per==="1" ? "ich" : "du"; }
      out.push(tk(w, null, null, {lem, de, an, f:np.f, pk:{t:np.refl ? "sui" : e.per==="3" ? "is" : e.per==="1" ? "ego" : "tu", kk:np.refl ? kas+".s" : e.per==="3" ? kas+"."+num+"."+g : kas+"."+num}}));
      return;
    }
    const pre = [], post = [];
    if(np.det){ const kk = kas+"."+num+"."+g; pre.push(tk(P[np.det][kk][0], null, null, {lem:DETL[np.det][0], de:DETL[np.det][1], an:"Demonstrativpronomen, "+LAT.label(kk), f:np.fd, pk:{t:np.det, kk}})); }
    (np.adjs||[]).forEach(a=>{
      const w = need(af(a.e, kas, num, g, a.deg)), kk = kas+"."+num+"."+g;
      const t = tk(w, a.e, a.deg ? null : kk, {an:(a.deg==="komp" ? "Komparativ, " : a.deg==="sup" ? "Superlativ, " : "")+LAT.label(kk), f:np.fa, deg:a.deg});
      (BEFORE.has(pl(a.e.lem)) && !a.deg ? pre : post).push(t);
    });
    const head = tk(need(nf(e, kas==="vok" && e.name ? "vok" : kas, num)), e, (kas==="vok" && e.name ? "vok" : kas)+"."+num, {f:np.f});
    if(np.ipse){ const kk = kas+"."+num+"."+g; post.push(tk(P.ipse[kk][0], null, null, {lem:DETL.ipse[0], de:"selbst", an:"Demonstrativpronomen, "+LAT.label(kk), f:np.fd, pk:{t:"ipse", kk}})); }
    if(np.poss){
      const ps = np.poss;
      if(ps.eius){ const r = ps.ref, kk = "gen."+numOf(r)+"."+lgOf(r); post.push(tk(P.is[kk][0], null, null, {lem:"is, ea, id", de:numOf(r)==="p" ? "deren" : lgOf(r)==="f" ? "deren (ihr)" : "dessen (sein)", an:"Personalpronomen, "+LAT.label(kk), f:np.fp, pk:{t:"is", kk}})); }
      else { const kk = kas+"."+num+"."+g; post.push(tk(P[ps.w].F[kk][0], P[ps.w], kk, {lem:POSSL[ps.w], de:POSSD[ps.w], an:"Possessivpronomen, "+LAT.label(kk), f:np.fp})); }
    }
    out.push(...pre, head, ...post);
    if(np.gen) laNP(np.gen, "gen", out);
    if(np.pc) laPC(np, kas, out);
    if(np.rel) laRel(np, out);
  }
  function deFirst(toks){ const t = toks.find(x=>!x.p); return t ? pl(t.w) : ""; }
  function prepTok(p, next){
    let w = p;
    if(p==="ā/ab") w = /^[aeiouh]/.test(next) ? "ab" : "ā";
    if(p==="ē/ex") w = /^[aeiouh]/.test(next) ? "ex" : "ē";
    return tk(w, null, null, {lem:p, de:PDE[p]||"", an:"Präposition"+(PK[p] ? " mit "+PK[p] : "")});
  }
  const PDE = {"in":"in, nach, auf", "ad":"zu, an, bei", "ē/ex":"aus, von … her", "ā/ab":"von, von … her", "cum":"mit", "sine":"ohne", "per":"durch", "post":"nach, hinter", "ante":"vor",
    "prō":"für, vor", "dē":"von, über", "apud":"bei", "propter":"wegen", "contrā":"gegen", "trāns":"über … hinüber", "quam":"als"};
  const PK = {"ad":"Akkusativ", "ē/ex":"Ablativ", "ā/ab":"Ablativ", "cum":"Ablativ", "sine":"Ablativ", "per":"Akkusativ", "post":"Akkusativ", "ante":"Akkusativ", "prō":"Ablativ",
    "dē":"Ablativ", "apud":"Akkusativ", "propter":"Akkusativ", "contrā":"Akkusativ", "trāns":"Akkusativ"};
  function laPP(p, out){
    const t = []; laNP(p.np, p.la.k, t);
    const pt = prepTok(p.la.p, deFirst(t));
    if(p.la.p==="in") pt.an = "Präposition mit "+(p.la.k==="akk" ? "Akkusativ (wohin?)" : "Ablativ (wo?)");
    if(p.f) pt.f = true;
    if(p.la.p==="cum" && p.np.e.t==="pr"){ t[0].w += "cum"; out.push(...t); return; }      // mēcum, tēcum
    out.push(pt, ...t);
  }
  function laVerb(C, out){
    if(C.vtok){ out.push(...C.vtok); return; }
    const key = vkey(C), g = C.g || lgOf(C.s);
    const w = need(vform(C.v, key, g));
    out.push(tk(w, C.v, key, {f:C.fv, suf:C.ne ? "ne" : ""}));
  }
  function laPred(C, out){
    const P = C.pred, num = numOf(C.s) || "s", g = C.g || lgOf(C.s);
    if(P.a){
      const kk = "nom."+(C.per && C.per[1]==="p" ? "p" : num)+"."+g;
      out.push(tk(need(af(P.a, "nom", kk.split(".")[1], g, P.deg)), P.a, P.deg ? null : kk, {an:(P.deg==="komp" ? "Komparativ, " : P.deg==="sup" ? "Superlativ, " : "")+LAT.label(kk), f:P.f, deg:P.deg}));
      if(P.than){
        if(P.abl) laNP(P.than, "abl", out);
        else { out.push(tk("quam", null, null, {lem:"quam", de:"als", an:"Vergleichswort"})); laNP(P.than, "nom", out); }
      }
    } else if(P.np) laNP(P.np, "nom", out);
    else if(P.pp) laPP(P.pp, out);
  }
  function laInf(I, out){
    (I.o||[]).forEach(o=>laNP(o.np, o.la, out));
    (I.pp||[]).forEach(p=>laPP(p, out));
    const key = I.key || (I.pass ? "inf.praes.pass" : "inf.praes.act");
    out.push(tk(need(vform(I.v, key, I.g)), I.v, key, {f:I.f}));
  }
  function laClause(C, out){
    if(C.lead) C.lead.forEach(t=>out.push(t));
    if(C.s && !C.drop) laNP(C.s, "nom", out);
    if(C.pre) C.pre.forEach(t=>out.push(t));
    (C.adv||[]).forEach(a=>out.push(tk(a.la, null, null, {lem:a.la, de:a.de, an:a.an||"Adverb", f:a.f})));
    if(C.ag){ const t = []; laNP(C.ag, "abl", t); out.push(prepTok("ā/ab", deFirst(t)), ...t); }
    C.o.filter(x=>x.la==="dat").forEach(x=>laNP(x.np, "dat", out));
    C.o.filter(x=>x.la!=="dat").forEach(x=>laNP(x.np, x.la, out));
    (C.pp||[]).forEach(p=>laPP(p, out));
    if(C.instr) laNP(C.instr, "abl", out);
    if(C.extra) C.extra.forEach(t=>out.push(t));
    if(C.pred) laPred(C, out);
    if(C.inf) laInf(C.inf, out);
    if(C.neg) out.push(tk("nōn", null, null, {lem:"nōn", de:"nicht", an:"Verneinung"}));
    laVerb(C, out);
    if(C.post) C.post.forEach(t=>out.push(t));
  }
  // Relativsatz: Relativpronomen + Satz
  function laRel(np, out){
    const r = np.rel, num = numOf(np), g = lgOf(np), kk = r.kas+"."+num+"."+g, P = X.pron();
    out.push(pu(","));
    if(r.prep) out.push(prepTok(r.prep, ""));
    out.push(tk(P.qui[kk][0], null, null, {lem:"quī, quae, quod", de:"der, die, das; welcher", an:"Relativpronomen, "+LAT.label(kk), f:r.f, pk:{t:"qui", kk}, bez:np}));
    laClause(r.C, out);
    out.push(pu(","));
  }
  // Participium coniunctum: Partizip (+ Ergänzungen) beim Bezugswort
  function laPC(np, kas, out){
    const p = np.pc, I = p.C;
    if(I.ag){ const t = []; laNP(I.ag, "abl", t); out.push(prepTok("ā/ab", deFirst(t)), ...t); }
    (I.o||[]).forEach(o=>laNP(o.np, o.la, out));
    (I.pp||[]).forEach(q=>laPP(q, out));
    out.push(partTok(I.v, p.key, kas, numOf(np), lgOf(np), {f:true}));
  }

  /* ---------- deutsche Übersetzung ---------- */
  function deNP(np){
    if(!np) return null;
    if(np.co) return {k:"coord", items:np.co.map(deNP), num:"p"};
    if(np.deraw) return np.deraw;
    const e = np.e;
    if(e.t==="pr"){
      if(e.per==="3"){ const r = np.ref ? deNP(np.ref) : null; return {k:"pr", per:"3", num:numOf(np), g:r ? DEU.gOf(r) : (np.g||"m")}; }
      return {k:"pr", per:e.per, num:numOf(np)};
    }
    const adjs = (np.adjs||[]).map(a=>Object.assign({}, a.e.d, {deg:a.deg}));
    let N;
    if(e.name) N = {k:"name", e:{de:e.d.de, g:e.d.g}, num:"s", adjs};
    else N = {k:"n", e:e.d, num:numOf(np), adjs, det:np.vok ? "none" : np.indef ? "indef" : np.det==="hic" || np.det==="is" ? "dies" : np.det==="ille" ? "jen" : "def", gen:deNP(np.gen)};
    if(np.ipse) N.sfx = "selbst";
    if(np.poss && !e.name){ N.det = "poss"; N.poss = {refl:!np.poss.eius, ref:np.poss.ref ? deNP(np.poss.ref) : null}; }
    if(np.rel) N.rel = {kas:np.rel.dek || np.rel.kas, prep:np.rel.dprep, cl:deClause(np.rel.C)};
    if(np.pc && np.pc.drel) N.rel = np.pc.drel;
    return N;
  }
  function deT(C, o){
    if(C.dt) return C.dt;
    let t = C.t;
    if(t==="perf" && ((o && o.narr) || CTX.narr || C.v.fr.k==="v" || C.v.fr.k==="e" || C.v.fr.k==="z" && C.inf)) t = "impf";
    return t;
  }
  function proSubj(C){
    const p = perOf(C);
    if(p[0]!=="3") return {k:"pr", per:p[0], num:p[1]};
    if(C.sref) return deNP(proNP("3", numOf(C.sref), C.sref));
    return {k:"pr", per:"3", num:p[1], g:C.g||"m"};
  }
  function dePred(P){
    if(P.a) return {adj:Object.assign({}, P.a.d), komp:P.deg==="komp", sup:P.deg==="sup", than:P.than ? deNP(P.than) : null};
    if(P.np) return {np:deNP(P.np)};
    if(P.s) return {s:P.s};
    return null;
  }
  function deClause(C, o){
    o = o||{};
    const c = {v:C.dv || C.v.d, t:deT(C, o), pass:!!C.pass && !C.v.dep, neg:!!(C.neg || C.v.neg) !== !!C.dneg, objs:[], pps:[], advs:[], tail:[], per:perOf(C)};
    if(C.s && !C.desubj) c.subj = deNP(C.s);
    else if(!C.noSubj) c.subj = proSubj(C);
    if(C.dadv) c.advs.push(...C.dadv);
    c.madvs = [];
    (C.adv||[]).forEach(a=>(a.m ? c.madvs : c.advs).push(a.de));
    (C.o||[]).forEach(x=>{
      if(x.de.includes("_")){ const [p, k] = x.de.split("_"); c.pps.push({prep:p, kas:k, np:deNP(x.np)}); }
      else c.objs.push({np:deNP(x.np), kas:x.de});
    });
    (C.pp||[]).forEach(p=>c.pps.push({prep:p.de.p, kas:p.de.k, np:deNP(p.np)}));
    if(C.instr) c.pps.push(C.dinstr || {prep:"mit", kas:"dat", np:deNP(C.instr)});
    if(C.ag) c.agent = deNP(C.ag);
    if(C.dtail) c.tail.push(...C.dtail);
    if(C.pred) c.pred = dePred(C.pred);
    if(C.inf) c.inf = {c:deClause(Object.assign({o:[], pp:[]}, C.inf, {s:null, noSubj:true, per:c.per, dt:"praes"})), zu:C.v.fr.k==="z" || C.izu, tight:C.itight, perf:C.iperf};
    c.frame = c.objs.some(x=>x.kas==="akk") ? "a" : C.v.fr.k;
    if(C.dk2){ c.k2 = true; c.t = C.dk2==="past" ? "past" : "praes"; c.wenn = !!C.dwenn; }
    ["q","vf","conj","pre","post","imp","voc","num"].forEach(k=>{ if(C["d"+k]!==undefined) c[k] = C["d"+k]; });
    return c;
  }
  const deS = (c, end)=>DEU.sentence(c, end);

  /* ---------- Bausteine ---------- */
  const ADVS = ()=>X.ADV.map(a=>({la:a[0], de:a[1], t:a[2], m:a[2].includes("m")}));
  function advFor(t){ const k = PT[t]||"p"; return R(ADVS().filter(a=>a.t.includes(k))); }
  function tense(def){
    const T = (CTX.tenses && CTX.tenses.length ? CTX.tenses : def||["praes"]);
    return R(T);
  }
  const placeNP = (cls, o)=>{ if(CTX.place && X.fits(CTX.place.e, cls) && !USED.has(lk(CTX.place.e)) && ch(0.7)){ USED.add(lk(CTX.place.e)); return Object.assign({}, CTX.place, {num:"s"}); } return nounNP(cls, Object.assign({num:"s"}, o||{})); };
  // Richtung / Ort / Herkunft
  function ppTo(pc){
    if(pc){ const n = need(nounNP(pc, {num:"s"})); return {np:n, la:{p:"in", k:"akk"}, de:{p:n.e.cls==="M" ? "auf" : "in", k:"akk"}}; }
    if(ch(0.25)){ const n = nounNP("PG", {num:ch(0.3) ? "p" : "s"}); if(n) return {np:n, la:{p:"ad", k:"akk"}, de:{p:"zu", k:"dat"}}; }
    const n = need(placeNP("LM"));
    return {np:n, la:{p:"in", k:"akk"}, de:{p:n.e.cls==="M" ? "auf" : "in", k:"akk"}};
  }
  function ppAt(pc){ const n = need(pc ? nounNP(pc, {num:"s"}) : placeNP("LM")); return {np:n, la:{p:"in", k:"abl"}, de:{p:n.e.cls==="M" ? "auf" : "in", k:"dat"}}; }
  function ppFrom(v){
    if(v && v.d.inf==="weggehen" && ch(0.25)){ const n = nounNP("PG", {num:"s"}); if(n) return {np:n, la:{p:"ā/ab", k:"abl"}, de:{p:"von", k:"dat"}}; }
    const n = need(placeNP("LM"));
    return {np:n, la:{p:"ē/ex", k:"abl"}, de:{p:n.e.cls==="M" ? "von" : "aus", k:"dat"}};
  }
  function ppArr(){ const n = need(placeNP("LM")); return {np:n, la:{p:"in", k:"akk"}, de:{p:n.e.cls==="M" ? "auf" : "in", k:"dat"}}; }
  function subjNP(cls, o){
    o = o||{};
    if(o.s!==undefined) return o.s;
    if(CTX.cast && !o.noCast && ch(0.75)){ const c = CTX.cast.filter(x=>fitsNP(x, cls) && !USED.has(lk(x.e))); if(c.length){ const x = R(c); USED.add(lk(x.e)); return Object.assign({}, x); } }
    return nounNP(cls, o);
  }
  // einfacher Satz zu einem Verb
  function fill(v, C, o){
    o = o||{};
    const fr = v.fr;
    for(const ob of fr.objs){
      if(o.skipObj && o.skipObj(ob)) continue;
      const n = need(nounNP(ob.cls, {pref:CTX.cast && ob.cls[0]!=="=" && /[PG]/.test(ob.cls) && ch(0.4) ? CTX.cast : null}));
      C.o.push({np:n, la:ob.la, de:ob.de});
    }
    if(!o.noPlace){
      if(fr.k==="m" && ch(o.place!==undefined ? o.place : 0.85)) C.pp.push(ppTo(fr.place));
      else if(fr.k==="w" && ch(o.place!==undefined ? o.place : 0.6)) C.pp.push(ppAt(fr.place));
      else if(fr.k==="f" && ch(o.place!==undefined ? o.place : 0.8)) C.pp.push(ppFrom(v));
      else if(fr.k==="ma") C.pp.push(ppArr());
    }
    return C;
  }
  const plainV = v=>!/^(v|z|e|c)$/.test(v.fr.k);
  function basic(o){
    o = o||{};
    const t = o.t || "praes";
    const v = need(o.v || pickV(v=>plainV(v) && (!o.vf || o.vf(v)) && (!PERF.has(t) || hasF(v, "ind.perf.act.3s")) && (!o.vpred || o.vpred(v))));
    const C = {v, t, m:o.m||"ind", o:[], pp:[], adv:[]};
    if(o.pers && ch(o.pers)){
      const p = R(["1","2"]), num = ch(0.4) ? "p" : "s";
      C.s = proNP(p, num); C.drop = !ch(0.15);
      if(C.drop) C.per = p+num;
    } else C.s = need(subjNP(v.fr.subj==="PG" ? "PG" : v.fr.subj, v.fr.pl ? Object.assign({}, o, {num:"p", noName:true, noCast:true}) : o));
    fill(v, C, o);
    return C;
  }
  function mk(C, x){
    const out = []; laClause(C, out);
    const end = (x && x.end) || ".";
    const dc = deClause(C);
    return Object.assign({toks:fin(out, end), dc, end, plain:!C.lead && !C.dpre && !C.dq && !C.dimp}, x||{});
  }
  function fin(out, end){
    const t = [];
    out.forEach(x=>{ if(x.p && x.w==="," && (!t.length || (t[t.length-1].p && t[t.length-1].w===","))) return; t.push(x); });
    while(t.length && t[t.length-1].p && t[t.length-1].w===",") t.pop();
    if(end) t.push(pu(end));
    return t;
  }
  const finalize = S=>{
    if(!S.de) S.de = S.dc ? DEU.sentence(S.dc, S.end) : "";
    S.toks.forEach(t=>{ if(!t.p && t.w==null) throw RETRY; });
    const f = S.toks.find(t=>!t.p); if(f) f.cap = true;
    return S;
  };

  /* ---------- Themen ---------- */
  const G = {};
  // Zeiten
  function gTense(t){
    const C = basic({t, pers:CTX.story ? 0 : 0.3});
    C.fv = true;
    if(ch(0.35)){ const a = advFor(t); if(a && !CTX.story) C.adv.push(a); }
    const S = mk(C, {note:TNAME[t]+": "+vform(C.v, vkey(C), lgOf(C.s))+" ("+LAT.label(vkey(C))+")"});
    if(t==="perf" && !CTX.narr){ S.alt = [deS(deClause(C, {narr:true}), ".")]; }
    return S;
  }
  function gFut2(){
    const w = R([["sī","wenn"],["ubi","sobald"],["cum","wenn"],["postquam","nachdem"]]);
    const S1 = basic({t:"fut2", place:0.5, vpred:v=>hasF(v, "ind.fut2.act.3s")});
    S1.fv = true;
    S1.lead = [tk(w[0], null, null, {lem:w[0], de:w[1], an:"Subjunktion"})];
    const C = basic({t:"fut", place:0.4});
    const same = ch(0.4) && S1.s.e.t!=="pr";
    if(same){ USED.delete(lk(C.s.e)); C.s = S1.s; C.drop = true; }
    const out = []; laClause(S1, out); out.push(pu(",")); laClause(C, out);
    const dc = deClause(Object.assign({}, C, same ? {s:proNP("3", numOf(S1.s), S1.s), drop:false} : {}));
    dc.pre = {conj:w[1], c:deClause(Object.assign({}, S1, {dt:"perf"}))};
    const alt = deClause(Object.assign({}, C, same ? {s:proNP("3", numOf(S1.s), S1.s), drop:false} : {}));
    alt.pre = {conj:w[1], c:deClause(Object.assign({}, S1, {dt:"fut2"}))};
    return {toks:fin(out, "."), dc, end:".", alt:[deS(alt, ".")], note:"Futur II ("+vform(S1.v, vkey(S1), lgOf(S1.s))+"): vorzeitig zur Zukunft – auf Deutsch meist mit Perfekt übersetzt"};
  }
  ["praes","impf","perf","plqpf","fut"].forEach(t=>{ G[t] = ()=>gTense(t); });
  G.fut2 = ()=>CTX.story ? gTense("fut2") : gFut2();
  G.intro = ()=>{
    const t = tense(["perf"]);
    const v = need(pickV(v=>/^(ire|uenire|properare|currere)$/.test(pl(v.lem)) && !v.user));
    const hero = CTX.cast && CTX.cast[0];
    const fr = CTX.cast && CTX.cast[1];
    const s = hero ? (fr && ch(0.5) ? {co:[hero, fr]} : Object.assign({}, hero)) : need(nounNP("PG"));
    const C = {v, t, s, o:[], pp:[], adv:[], fv:true};
    const n = CTX.place || need(placeNP("LM"));
    C.pp.push({np:Object.assign({}, n, {num:"s"}), la:{p:"in", k:"akk"}, de:{p:n.e.cls==="M" ? "auf" : "in", k:"akk"}});
    if(ch(0.4)){ const a = advFor(t); if(a && !a.m) C.adv.push(a); }
    return mk(C, {note:TNAME[t]});
  };
  G.pass = ()=>{
    const t = tense(["praes","impf","perf","fut","plqpf"]);
    const v = need(pickV(v=>!v.fr.np && !v.dep && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].de==="akk" && hasF(v, "ppp") && hasF(v, "ind.praes.pass.3s")));
    const s = need(subjNP(v.fr.objs[0].cls));
    const C = {v, t, pass:true, s, o:[], pp:[], adv:[], fv:true};
    if(ch(0.65)){ const a = nounNP(v.fr.subj.replace(/[^PGA]/g, "")||"PG", {name:0.4}); if(a) C.ag = a; }
    const S = mk(C, {note:"Passiv: "+vform(v, vkey(C), lgOf(s))+" ("+LAT.label(vkey(C))+")"+(C.ag ? ". ā/ab + Ablativ = „von …“ (Urheber)" : "")});
    if(t==="perf" && !CTX.narr) S.alt = [deS(deClause(C, {narr:true}), ".")];
    return S;
  };
  G.imp = ()=>{
    const num = ch(0.5) ? "s" : "p";
    const v = need(pickV(v=>plainV(v) && hasF(v, "imp.2"+num)));
    const C = {v, t:"praes", o:[], pp:[], adv:[], s:null, per:"2"+num};
    fill(v, C, {place:0.6});
    let vok = null;
    if(ch(0.85)){ vok = num==="s" ? (ch(0.6) ? pick("names", ()=>true) : null) : null; vok = vok ? {e:vok, num:"s"} : nounNP("P", {num, noName:true}); }
    const neg = ch(0.25);
    const out = [];
    if(vok){ const t = []; laNP(vok, "vok", t); t.forEach(x=>{ x.f = true; x.an = LAT.label("vok."+num); }); out.push(...t, pu(",")); }
    if(neg) out.push(tk(num==="s" ? "nōlī" : "nōlīte", null, null, {lem:"nōlle", de:"nicht wollen; nōlī/nōlīte + Infinitiv = Verbot", an:"Imperativ "+(num==="s" ? "Singular" : "Plural")+" von nōlle"}));
    else out.push(tk(need(vform(v, "imp.2"+num)), v, "imp.2"+num, {f:true}));
    C.o.forEach(o=>laNP(o.np, o.la, out)); C.pp.forEach(p=>laPP(p, out));
    if(neg) out.push(tk(need(vform(v, "inf.praes.act")), v, "inf.praes.act", {f:true}));
    const dc = deClause(Object.assign({}, C, {noSubj:true, dimp:true, dneg:false, neg:neg}));
    dc.imp = true; dc.num = num;
    if(vok){ const d = deNP(Object.assign({}, vok, {vok:true})); dc.voc = DEU.np(d, "nom"); }
    return {toks:fin(out, "!"), dc, end:"!", note:(neg ? "Verbot: nōlī/nōlīte + Infinitiv" : "Imperativ "+(num==="s" ? "Singular" : "Plural"))+(vok ? ", Anrede im Vokativ" : "")};
  };
  G.dep = ()=>{
    const t = tense(["praes","impf","perf","fut"]);
    const C = basic({t, vf:v=>v.dep, pers:CTX.story ? 0 : 0.25});
    C.fv = true;
    const S = mk(C, {note:"Deponens: passive Form – aktive Bedeutung. "+vform(C.v, vkey(C), lgOf(C.s))+" = "+LAT.label(vkey(C)).replace(" Passiv", "")});
    return S;
  };
  G.modal = ()=>{
    const t = tense(["praes","impf","perf","fut"]);
    const m = need(pickV(v=>v.fr.k==="v" || v.fr.k==="z"));
    const iv = need(pickV(v=>plainV(v) && hasF(v, "inf.praes.act") && !(v.d && v.d.refl && m.fr.k==="v" && false)));
    const C = {v:m, t, o:[], pp:[], adv:[], fv:true};
    C.s = need(subjNP(iv.fr.subj==="PG" ? "PG" : iv.fr.subj));
    const I = {v:iv, o:[], pp:[], f:true};
    fill(iv, I, {place:0.5});
    C.inf = I;
    if(!hasF(m, vkey(C))) throw RETRY;
    return mk(C, {note:"Infinitiv als Ergänzung: "+vform(m, vkey(C), lgOf(C.s))+" + "+vform(iv, "inf.praes.act")});
  };
  G.gen = ()=>{
    const C = basic({t:tense(["praes","perf","impf"]), noPlace:ch(0.5)});
    const slots = [C.s].concat(C.o.map(o=>o.np), C.pp.map(p=>p.np)).filter(n=>n && n.e && !n.e.name && n.e.t!=="pr" && /[PTWLMA]/.test(n.e.cls));
    const h = need(R(slots));
    const g = need(nounNP(/[TL]/.test(h.e.cls) && ch(0.35) ? "L" : "PG", {name:0.45}));
    h.gen = g; g.f = true;
    return mk(C, {note:"Genitiv-Attribut: "+nf(g.e.name ? g.e : g.e, "gen", numOf(g))+" = „"+DEU.np(deNP(g), "gen")+"“"});
  };
  G.dat = ()=>{
    const C = basic({t:tense(["praes","perf","impf"]), vpred:v=>v.fr.objs.some(o=>o.la==="dat"), pers:0.15});
    C.o.forEach(o=>{ if(o.la==="dat") o.np.f = true; });
    const d = C.o.find(o=>o.la==="dat");
    return mk(C, {note:"Dativ-Objekt („wem?“)"+(d && d.de!=="dat" ? " – im Deutschen steht hier ein anderer Fall" : "")});
  };
  const INSTR_V = new Set(["kämpfen","verwunden","töten","verteidigen","besiegen","angreifen","retten","schützen","bestrafen","vertreiben","ergreifen","erobern","einnehmen","bewachen"]);
  G.abl = ()=>{
    const k = R(["instr","instr","causae","temp"]);
    if(k==="instr"){
      const C = basic({t:tense(["praes","perf","impf"]), vpred:v=>INSTR_V.has(v.d.inf), noPlace:true});
      C.instr = need(nounNP("W", {num:ch(0.3) ? "p" : "s", filter:n=>n.d.w!=="Hand" || true}));
      C.instr.f = true;
      return mk(C, {note:"Ablativ des Mittels (instrumentalis): womit? → „mit …“"});
    }
    if(k==="causae"){
      const n = need(pick("n", n=>/^(Angst|Zorn|Freude|Schmerz|Furcht)$/.test(n.d.w)));
      const C = basic({t:tense(["praes","perf","impf"]), vpred:v=>/^(fliehen|schreien|schweigen|weinen|zögern|kämpfen|laufen|eilen)$/.test(v.d.inf) && !v.fr.objs.length, place:0.3});
      C.instr = {e:n, num:"s", f:true};
      C.dinstr = "aus "+n.d.w;
      C.dtail = []; const cc = C; cc.dinstrS = true;
      const S = mk(Object.assign(C, {instr:C.instr}), {note:"Ablativ des Grundes (causae): warum? → „aus …“"});
      return S;
    }
    // Zeit
    const n = need(pick("n", n=>/^(Nacht|Tag)$/.test(n.d.w), 0));
    const C = basic({t:tense(["praes","perf","impf"]), place:0.5});
    const night = n.d.w==="Nacht";
    if(night){ C.extra = [tk(nf(n, "abl", "s"), n, "abl.s", {f:true})]; C.dadv = ["in der Nacht"]; }
    else { const P = X.pron(); C.extra = [tk(P.ille["abl.s.m"][0], null, null, {lem:"ille, illa, illud", de:"jener", an:"Demonstrativpronomen, Ablativ Singular maskulin", pk:{t:"ille", kk:"abl.s.m"}}), tk(nf(n, "abl", "s"), n, "abl.s", {f:true})]; C.dadv = ["an jenem Tag"]; }
    return mk(C, {note:"Ablativ der Zeit (temporis): wann? – ohne Präposition"});
  };
  G.praep = ()=>{
    const k = R(["to","at","from","cum","sine","per","apud","ad","time","prop","contra","pro"]);
    const t = tense(["praes","perf","impf"]);
    let C, p;
    const mk2 = (C, note)=>{ C.pp.forEach(x=>{ x.f = true; }); return mk(C, {note}); };
    if(k==="to"){ C = basic({t, vpred:v=>v.fr.k==="m", noPlace:true}); const n = need(placeNP("LM")); C.pp.push({np:n, la:{p:"in", k:"akk"}, de:{p:n.e.cls==="M" ? "auf" : "in", k:"akk"}}); return mk2(C, "in + Akkusativ: wohin?"); }
    if(k==="ad"){ C = basic({t, vpred:v=>v.fr.k==="m", noPlace:true}); C.pp.push({np:need(nounNP(ch(0.5) ? "PG" : "LM", {num:"s"})), la:{p:"ad", k:"akk"}, de:{p:"zu", k:"dat"}}); return mk2(C, "ad + Akkusativ: „zu …“ (wohin?)"); }
    if(k==="at"){ C = basic({t, vpred:v=>v.fr.k==="w", noPlace:true}); C.pp.push(ppAt()); return mk2(C, "in + Ablativ: wo?"); }
    if(k==="from"){ C = basic({t, vpred:v=>v.fr.k==="f" || v.fr.k==="m" && /gehen|eilen|laufen|kommen/.test(v.d.inf) && false, noPlace:true}); C.pp.push(ppFrom()); return mk2(C, "ē/ex + Ablativ: woher? (aus …) · ā/ab + Ablativ: von … weg"); }
    if(k==="cum" || k==="sine"){
      C = basic({t, vpred:v=>/^(m|w|i|f)$/.test(v.fr.k), place:0.5});
      const n = need(nounNP("PG", {num:ch(0.3) ? "p" : "s", name:0.4}));
      C.pp.push({np:n, la:{p:k, k:"abl"}, de:{p:k==="cum" ? "mit" : "ohne", k:k==="cum" ? "dat" : "akk"}});
      return mk2(C, k==="cum" ? "cum + Ablativ: „mit …“" : "sine + Ablativ: „ohne …“");
    }
    if(k==="per"){ C = basic({t, vpred:v=>/^(m|w)$/.test(v.fr.k) && !/wohnen|sitzen|liegen|schlafen|bleiben/.test(v.d.inf), noPlace:true}); const n = need(placeNP("LM")); C.pp.push({np:n, la:{p:"per", k:"akk"}, de:{p:"durch", k:"akk"}}); return mk2(C, "per + Akkusativ: „durch …“"); }
    if(k==="apud"){ C = basic({t, vpred:v=>v.fr.k==="w" || v.fr.k==="i", noPlace:true}); C.pp.push({np:need(nounNP("PG", {num:"s", name:0.5})), la:{p:"apud", k:"akk"}, de:{p:"bei", k:"dat"}}); return mk2(C, "apud + Akkusativ: „bei …“"); }
    if(k==="time"){ C = basic({t, place:0.4}); const n = need(nounNP("E", {num:"s"})); const pr = ch(0.5) ? "post" : "ante"; C.pp.push({np:n, la:{p:pr, k:"akk"}, de:{p:pr==="post" ? "nach" : "vor", k:"dat"}}); return mk2(C, pr+" + Akkusativ: „"+(pr==="post" ? "nach" : "vor")+" …“ (zeitlich)"); }
    if(k==="prop"){ C = basic({t, vpred:v=>/^(i|m|f|w)$/.test(v.fr.k), place:0.4}); const n = need(nounNP("XE", {num:"s", filter:n=>/^(Gefahr|Krieg|Sturm|Angst|Zorn|Kampf|Sieg|Freude|Arbeit|Schmerz)$/.test(n.d.w)})); C.pp.push({np:n, la:{p:"propter", k:"akk"}, de:{p:"wegen", k:"gen"}}); return mk2(C, "propter + Akkusativ: „wegen …“"); }
    if(k==="contra"){ C = basic({t, v:need(pickV(v=>v.d.inf==="kämpfen")), noPlace:true}); C.pp.push({np:need(nounNP("PGA", {num:ch(0.6) ? "p" : "s"})), la:{p:"contrā", k:"akk"}, de:{p:"gegen", k:"akk"}}); return mk2(C, "contrā + Akkusativ: „gegen …“"); }
    C = basic({t, v:need(pickV(v=>v.d.inf==="kämpfen")), noPlace:true});
    C.pp.push({np:need(nounNP("LPG", {num:"s", filter:n=>n.cls!=="L" || /^(Heimat|Stadt|Vaterland)$/.test(n.d.w)})), la:{p:"prō", k:"abl"}, de:{p:"für", k:"akk"}});
    return mk2(C, "prō + Ablativ: „für …“");
  };
  G.adj = ()=>{
    if(ch(0.3)){
      const s = need(subjNP("PG", {name:0.4}));
      const a = need(pick("a", a=>aFits(a, s.e)));
      const v = need(W.C.v.find(v=>pl(v.lem)==="esse"));
      const C = {v, t:tense(["praes","impf"]), s, o:[], pp:[], adv:[], pred:{a, f:true}};
      return mk(C, {note:"Adjektiv als Prädikatsnomen – richtet sich in Kasus, Numerus und Genus (KNG) nach dem Subjekt"});
    }
    const C = basic({t:tense(["praes","perf","impf"]), place:0.4});
    const slots = [C.s].concat(C.o.map(o=>o.np), C.pp.map(p=>p.np)).filter(n=>n && n.e && n.e.t!=="pr" && !n.e.name && !n.adjs);
    const h = need(R(slots));
    const a = need(pickAdj(h.e));
    h.adjs = [{e:a}]; h.fa = true;
    return mk(C, {note:"KNG-Kongruenz: "+af(a, "nom", "s", "m")+" passt sich in Kasus, Numerus und Genus an „"+h.e.lem+"“ an"});
  };
  const ADV_NO = new Set(["magnus","paruus","romanus","nouus","altus","latus","longus","antiquus","ingens","liber","diues","pauper","clarus","nobilis","grauis","facilis","malus"]);
  // Adverb und Verb müssen zusammenpassen (nicht „fürchtete weise“, „schwieg schnell“)
  const ADV_V_NO = new Set(["timere","metuere","uereri","tacere","habere","tenere","iacere","dormire","manere","sedere","stare","uidere","conspicere","cernere",
    "audire","scire","nescire","credere","putare","arbitrari","esse","posse","placere","displicere","dolere","amare","mirari","spectare","exspectare","inuenire",
    "accipere","habitare","uiuere","cupere","debere","sequi","fugere","quaerere","petere","relinquere","tradere","dare","mittere","nocere","capere","parere","obsequi"]);
  const ADV_V_OK = {miser:["uiuere"], bonus:["uiuere","dormire","habitare"], liber:["uiuere"], laetus:["uiuere","exspectare","accipere"], fortis:["sedere","stare","manere"]};
  const ADV_V_ONLY = {iustus:["punire","regere","iudicare","diuidere","respondere","agere","laudare","imperare","docere","monere"],
    crudelis:["punire","interficere","necare","uulnerare","regere","agere","pugnare","oppugnare","uerberare","tractare","occidere"],
    superbus:["respondere","dicere","loqui","ambulare","ridere","agere","clamare","uocare","salutare","intrare","ingredi"],
    iratus:["respondere","dicere","loqui","clamare","punire","uocare","rogare","monere","discedere","abire","exire"],
    sapiens:["respondere","dicere","loqui","cogitare","regere","docere","monere","agere","iudicare","consulere","scribere","rogare","laborare"],
    miser:["uiuere","perire","mori","interire","flere","lacrimare"],
    laetus:["cantare","ridere","ludere","ambulare","salutare","respondere","conuenire","uenire","currere","laborare","uiuere","accipere","exspectare","saltare",
      "clamare","intrare","redire","narrare","dicere","loqui","cenare","bibere","nauigare","properare","discedere","abire"],
    fortis:["pugnare","defendere","resistere","superare","uincere","oppugnare","sustinere","ferre","seruare","adiuuare","laborare","stare","manere","ire",
      "procedere","progredi","intrare","ingredi","mori","perire","respondere","dicere","loqui","agere","tolerare","pati","expugnare","capere","nauigare"],
    liber:["uiuere","loqui","dicere","agere","respondere","cogitare","ambulare","currere","scribere"]};
  const advFits = (a, v)=>{ const k = pl(a.lem), w = pl(v.lem); if(ADV_V_ONLY[k]) return ADV_V_ONLY[k].includes(w); return !ADV_V_NO.has(w) || (ADV_V_OK[k]||[]).includes(w); };
  G.adv = ()=>{
    const a = need(pick("a", a=>a.manner && a.F.adv && a.F.adv[0] && !ADV_NO.has(pl(a.lem))));
    const C = basic({t:tense(["praes","perf","impf"]), vpred:v=>(/^(i|w|m)$/.test(v.fr.k) || v.fr.objs.length===1 && /[PG]/.test(v.fr.objs[0].cls)) && advFits(a, v), place:0.4});
    if(!/[PG]/.test(C.s.e.name ? "P" : C.s.e.cls || "P")) throw RETRY;
    C.adv.push({la:a.F.adv[0], de:a.manner, an:"Adverb (von "+a.lem+")", f:true, m:true});
    return mk(C, {note:"Adverb: "+a.F.adv[0]+" (von "+a.lem+") sagt, wie etwas geschieht"});
  };
  G.komp = ()=>{
    const esse = need(W.C.v.find(v=>pl(v.lem)==="esse"));
    const k = R(["komp","komp","sup","attr"]);
    if(k==="attr"){
      const C = basic({t:tense(["praes","perf","impf"]), vpred:v=>v.fr.objs.length===1 && v.fr.objs[0].la==="akk", place:0});
      const o = C.o[0].np; if(o.e.t==="pr" || o.e.name) throw RETRY;
      const a = need(pick("a", a=>!a.guess && !a.nokomp && a.F.sup && !/\s/.test(a.F.sup[0]) && aFits(a, o.e)));
      o.adjs = [{e:a, deg:"sup"}]; o.fa = true; o.indef = ch(0.5) && numOf(o)==="s" && !(o.e.d.weak && /e$/.test(o.e.d.w));
      return mk(C, {note:"Superlativ als Attribut: „sehr …“ (Elativ) oder „der …ste“"});
    }
    const s = need(subjNP("PGLT", {name:0.5}));
    const pers = /[PG]/.test(ncls(s.e));
    const a = need(pick("a", a=>!a.guess && !a.nokomp && a.F.komp && !/\s/.test(a.F.komp[0]) && aFits(a, s.e)));
    const C = {v:esse, t:tense(["praes","impf"]), s, o:[], pp:[], adv:[], pred:{a, deg:k, f:true}};
    if(k==="komp"){
      C.pred.than = need(nounNP(pers ? "PG" : s.e.cls, {num:numOf(s), name:pers ? 0.5 : 0, filter:n=>aFits(a, n)}));
      C.pred.abl = ch(0.4);
    }
    const S = mk(C, {note:k==="komp" ? "Komparativ"+(C.pred.abl ? " mit Ablativ des Vergleichs (ablativus comparationis) = „als …“" : " + quam = „als …“") : "Superlativ ohne Vergleich: meist „sehr …“ (Elativ)"});
    if(k==="sup") S.alt = [DEU.tidy(DEU.np(deNP(s), "nom")+" "+DEU.vc(DEU.verb("sein"), {t:deT(C), p:perOf(C)}).fin+" "+(numOf(s)==="p" ? "die" : DEU.gOf(deNP(s))==="f" ? "die" : DEU.gOf(deNP(s))==="n" ? "das" : "der")+" "+(DEU.sup(a.d).charAt(0).toUpperCase()+DEU.sup(a.d).slice(1))+(numOf(s)==="p" ? "en" : "e"), ".")];
    return S;
  };
  G.pers = ()=>{
    const k = R(["12","is","suus","eius"]);
    const t = tense(["praes","perf"]);
    if(k==="12"){
      const v = need(pickV(v=>plainV(v) && v.fr.objs.some(o=>/P/.test(o.cls) && o.cls[0]!=="=") && (!PERF.has(t) || hasF(v, "ind.perf.act.3s"))));
      const sp = R(["1","2"]), op = sp==="1" ? "2" : "1", sn = ch(0.4) ? "p" : "s";
      const C = {v, t, o:[], pp:[], adv:[], s:proNP(sp, sn), drop:!ch(0.3)};
      if(C.drop) C.per = sp+sn;
      const ob = v.fr.objs.find(o=>/P/.test(o.cls) && o.cls[0]!=="=");
      fill(v, C, {skipObj:o=>o===ob, place:0.3});
      const onp = proNP(op, ch(0.4) ? "p" : "s"); onp.f = true;
      C.o.unshift({np:onp, la:ob.la, de:ob.de});
      return mk(C, {note:"Personalpronomen: ego, tū, nōs, vōs – das Subjekt steckt meist in der Verbendung"});
    }
    if(k==="is"){
      const v1 = need(pickV(v=>plainV(v) && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].cls!=="*" && (!PERF.has(t) || hasF(v, "ind.perf.act.3s"))));
      const C1 = basic({t, v:v1, noPlace:true});
      const o = C1.o[0].np; if(o.e.t==="pr") throw RETRY;
      const v2 = need(pickV(v=>plainV(v) && v!==v1 && v.fr.objs.length===1 && X.fits(o.e.name ? {cls:"P", d:{w:""}} : o.e, v.fr.objs[0].cls) && (!PERF.has(t) || hasF(v, "ind.perf.act.3s"))));
      const ob = v2.fr.objs[0];
      const p = proNP("3", numOf(o), o); p.f = true;
      const C2 = {v:v2, t, o:[{np:p, la:ob.la, de:ob.de}], pp:[], adv:[], s:null, per:perOf(C1), g:lgOf(C1.s), lead:[tk("et", null, null, {lem:"et", de:"und", an:"Konjunktion"})], noSubj:true, dconj:"und"};
      const out = []; laClause(C1, out); laClause(C2, out);
      const de = DEU.tidy(DEU.clause(deClause(C1))+" "+DEU.clause(deClause(C2)), ".");
      return {toks:fin(out, "."), de, end:".", note:"is, ea, id verweist auf „"+o.e.lem+"“ zurück → „"+DEU.np(deNP(p), ob.de.includes("+") ? "dat" : ob.de)+"“"};
    }
    if(k==="suus"){
      const C = basic({t, vpred:v=>v.fr.objs.length>=1 && v.fr.objs.some(o=>/[PTAW]/.test(o.cls) && o.cls[0]!=="="), noPlace:true, pers:0.2});
      const o = C.o.map(x=>x.np).find(n=>n.e.t!=="pr" && !n.e.name); if(!o) throw RETRY;
      const sp = C.s.e.t==="pr" ? C.s.e.per : "3", sn = numOf(C.s);
      o.poss = {w:sp==="3" ? "suus" : sp==="1" ? (sn==="p" ? "noster" : "meus") : (sn==="p" ? "vester" : "tuus"), ref:C.s}; o.fp = true;
      return mk(C, {note:sp==="3" ? "suus, sua, suum ist reflexiv: es bezieht sich auf das Subjekt → „sein/ihr“" : "Possessivpronomen: "+POSSL[o.poss.w]});
    }
    // eius: zweiter Satz mit Besitz einer anderen Person
    const v1 = need(pickV(v=>plainV(v) && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && /P/.test(v.fr.objs[0].cls) && v.fr.objs[0].cls[0]!=="=" && (!PERF.has(t) || hasF(v, "ind.perf.act.3s"))));
    const C1 = basic({t, v:v1, noPlace:true});
    const ref = C1.o[0].np; if(ref.e.t==="pr" || !/[PG]/.test(ref.e.name ? "P" : ref.e.cls)) throw RETRY;
    const v2 = need(pickV(v=>plainV(v) && v!==v1 && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].de==="akk" && (!PERF.has(t) || hasF(v, "ind.perf.act.3s"))));
    const o2 = need(nounNP(v2.fr.objs[0].cls, {noName:true}));
    o2.poss = {eius:true, ref}; o2.fp = true;
    const C2 = {v:v2, t, o:[{np:o2, la:"akk", de:"akk"}], pp:[], adv:[], s:null, per:perOf(C1), g:lgOf(C1.s), lead:[tk("et", null, null, {lem:"et", de:"und", an:"Konjunktion"})], noSubj:true, dconj:"und"};
    const out = []; laClause(C1, out); laClause(C2, out);
    const de = DEU.tidy(DEU.clause(deClause(C1))+" "+DEU.clause(deClause(C2)), ".");
    return {toks:fin(out, "."), de, end:".", note:"eius/eōrum/eārum ist nicht reflexiv: es meint eine andere Person als das Subjekt → „dessen/deren“"};
  };
  G.demo = ()=>{
    const k = R(["det","det","ipse","pair"]);
    if(k==="pair"){
      const s = need(nounNP("PG", {noName:true, num:"s"}));
      const v1 = need(pickV(v=>/^(i|w)$/.test(v.fr.k) && v.fr.subj.includes(s.e.cls))), v2 = need(pickV(v=>/^(i|w)$/.test(v.fr.k) && v!==v1 && v.fr.subj.includes(s.e.cls)));
      const t = tense(["praes","impf"]);
      s.det = "hic"; s.fd = true;
      const C1 = {v:v1, t, s, o:[], pp:[], adv:[]};
      const g = lgOf(s), dg = DEU.gOf(deNP(s));
      const ille = {e:s.e, num:"s", raw:kas=>tk(X.pron().ille[kas+".s."+g][0], null, null, {lem:"ille, illa, illud", de:"jener", an:"Demonstrativpronomen, "+LAT.label(kas+".s."+g), f:true, pk:{t:"ille", kk:kas+".s."+g}}),
        deraw:{k:"raw", w:{m:"jener", f:"jene", n:"jenes"}[dg]||"jener", num:"s"}};
      const C2 = {v:v2, t, s:ille, o:[], pp:[], adv:[]};
      const out = []; laClause(C1, out); out.push(pu(",")); laClause(C2, out);
      const de = DEU.tidy(DEU.clause(deClause(C1))+", "+DEU.clause(deClause(C2)), ".");
      return {toks:fin(out, "."), de, end:".", note:"hic = dieser (hier, nah) · ille = jener (dort, fern)"};
    }
    const C = basic({t:tense(["praes","perf","impf"]), place:0.3});
    const slots = [C.s].concat(C.o.map(o=>o.np)).filter(n=>n && n.e && n.e.t!=="pr");
    const h = need(R(slots));
    if(k==="ipse" || h.e.name){ h.ipse = true; h.fd = true; return mk(C, {note:"ipse, ipsa, ipsum = selbst"}); }
    h.det = R(["hic","ille","is"]); h.fd = true;
    return mk(C, {note:{hic:"hic, haec, hoc = dieser (hier)", ille:"ille, illa, illud = jener (dort)", is:"is, ea, id als Begleiter = dieser"}[h.det]});
  };
  // Relativsatz an ein Nomen hängen
  function relFor(h, t){
    const role = R(/[PG]/.test(h.e.name ? "P" : h.e.cls) ? ["akk","nom","nom","dat"] : ["akk","akk","nom"]);
    const cls = h.e.name ? {cls:"P", d:{w:""}} : h.e;
    let v, C;
    const rt = R(PT[t]==="v" ? ["perf","impf","plqpf"] : ["praes","perf"]);
    if(role==="akk"){
      v = need(pickV(v=>plainV(v) && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && /^(akk|dat)$/.test(v.fr.objs[0].de) && X.fits(cls, v.fr.objs[0].cls) && (!PERF.has(rt) || hasF(v, "ind.perf.act.3s"))));
      C = {v, t:rt, o:[], pp:[], adv:[]};
      if(ch(0.25)){ const p = R(["1","2"]), n = ch(0.3) ? "p" : "s"; C.s = proNP(p, n); C.drop = true; C.per = p+n; }
      else C.s = need(subjNP(v.fr.subj==="PG" ? "PG" : v.fr.subj, {name:0.45}));
      return {kas:"akk", dek:v.fr.objs[0].de, C};
    }
    if(role==="dat"){
      v = need(pickV(v=>plainV(v) && v.fr.objs.length && v.fr.objs[0].la==="dat" && v.fr.objs[0].de==="dat" && (!PERF.has(rt) || hasF(v, "ind.perf.act.3s"))));
      C = {v, t:rt, o:[], pp:[], adv:[]};
      C.s = need(subjNP("PG", {name:0.45}));
      fill(v, C, {skipObj:o=>o.la==="dat", noPlace:true});
      return {kas:"dat", C};
    }
    v = need(pickV(v=>plainV(v) && (!v.fr.pl || numOf(h)==="p") && (v.fr.subj.includes(h.e.name ? "P" : h.e.cls) || v.fr.subj[0]==="=" && X.fits(cls, v.fr.subj)) && (!PERF.has(rt) || hasF(v, "ind.perf.act.3s"))));
    C = {v, t:rt, o:[], pp:[], adv:[], s:null, noSubj:true, per:"3"+numOf(h), g:lgOf(h)};
    fill(v, C, {place:0.5});
    return {kas:"nom", C};
  }
  G.rel = ()=>{
    const t = tense(["praes","perf","impf"]);
    const C = basic({t, place:0.3});
    const slots = [C.s].concat(C.o.map(o=>o.np)).filter(n=>n && n.e && n.e.t!=="pr");
    const h = need(R(slots));
    h.rel = relFor(h, t); h.rel.f = true;
    return mk(C, {note:"Relativpronomen: Numerus und Genus vom Bezugswort („"+h.e.lem+"“), Kasus aus dem Relativsatz ("+LAT.label(h.rel.kas+".s").replace(" Singular", "")+")"});
  };
  G.frage = ()=>{
    const k = R(["ne","nonne","num","cur","wo","quis","quem","cui"]);
    const t = tense(["praes","perf","impf","fut"]);
    const Q = (C, la, de, note)=>{ C.lead = [tk(la, null, null, {lem:la.toLowerCase(), de, an:"Fragewort", f:true})]; return mk(C, {end:"?", note}); };
    if(k==="ne"){
      const C = basic({t, pers:0.2});
      C.ne = true; C.fv = true;
      const out = []; const vt = []; laVerb(C, vt); C.vtok = [];
      laClause(C, out); out.unshift(...vt);
      C.dq = "yn";
      return {toks:fin(out, "?"), dc:deClause(C), end:"?", note:"-ne am ersten Wort macht eine Entscheidungsfrage (Antwort ja oder nein) – „-ne“ selbst wird nicht übersetzt"};
    }
    if(k==="nonne"){ const C = basic({t}); C.dq = "yn"; C.dneg = true; C.neg = false; const S = Q(C, "Nōnne", "etwa nicht? (Antwort: ja)", "nōnne erwartet die Antwort „ja“: „… nicht?“"); S.dc.neg = true; return S; }
    if(k==="num"){ const C = basic({t}); C.dq = "yn"; C.dadv = ["etwa"]; return Q(C, "Num", "etwa? (Antwort: nein)", "num erwartet die Antwort „nein“: „etwa …?“"); }
    if(k==="cur"){ const w = R([["Cūr","warum","Warum"],["Quandō","wann","Wann"]]); const C = basic({t}); C.dq = w[2]; return Q(C, w[0], w[1], w[0]+" = „"+w[1]+"“"); }
    if(k==="wo"){
      const C = basic({t, vpred:v=>/^(w|m|f)$/.test(v.fr.k), noPlace:true});
      const w = {w:["Ubi","wo","Wo"], m:["Quō","wohin","Wohin"], f:["Unde","woher","Woher"]}[C.v.fr.k];
      C.dq = w[2]; return Q(C, w[0], w[1], w[0]+" = „"+w[1]+"“");
    }
    if(k==="quis"){
      const C = basic({t, s:null});
      C.s = null; C.per = "3s"; C.noSubj = true; C.dq = "Wer";
      return Q(C, "Quis", "wer", "quis? = wer? (Nominativ)");
    }
    if(k==="quem"){
      const C = basic({t, vpred:v=>v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].de==="akk"});
      const o = C.o.shift(), person = o.np.e.name || /[PGA]/.test(o.np.e.cls);
      C.dq = person ? "Wen" : "Was";
      return Q(C, person ? "Quem" : "Quid", person ? "wen" : "was", person ? "quem? = wen? (Akkusativ)" : "quid? = was?");
    }
    const C = basic({t, vpred:v=>v.fr.objs.some(o=>o.la==="dat" && o.de==="dat")});
    C.o = C.o.filter(o=>o.la!=="dat");
    C.dq = "Wem";
    return Q(C, "Cui", "wem", "cui? = wem? (Dativ)");
  };
  G.konjhs = ()=>{
    const k = R(["hort","iuss","opt","opt2","proh"]);
    if(k==="hort"){
      const v = need(pickV(v=>plainV(v) && hasF(v, "konj.praes.act.1p")));
      const C = {v, t:"praes", m:"konj", o:[], pp:[], adv:[], s:null, per:"1p", fv:true};
      fill(v, C, {place:0.5});
      const out = []; laClause(C, out);
      const I = deClause(Object.assign({}, C, {noSubj:true}));
      const dc = {v:DEU.verb("lassen"), imp:true, num:"p", per:"2p", objs:[{np:{k:"pr", per:"1", num:"p"}, kas:"akk"}], inf:{c:Object.assign(I, {per:"1p"})}};
      return {toks:fin(out, "!"), dc, end:"!", alt:[deS(Object.assign(deClause(Object.assign({}, C, {noSubj:false})), {v:DEU.verb("wollen"), inf:{c:Object.assign(deClause(Object.assign({}, C, {noSubj:true})), {per:"1p"})}, objs:[], pps:[], advs:[]}), "!")], note:"Konjunktiv Präsens 1. Person Plural = Aufforderung (hortativ): „Lasst uns …!“"};
    }
    if(k==="iuss"){
      const C = basic({t:"praes", m:"konj", vpred:v=>hasF(v, "konj.praes.act.3s")});
      C.fv = true;
      const S = mk(C, {end:"!"});
      S.dc = deClause(Object.assign({}, C, {dv:DEU.verb("sollen")}));
      S.dc.inf = {c:Object.assign(deClause(Object.assign({}, C, {noSubj:true})), {objs:S.dc.objs, pps:S.dc.pps, advs:[]})};
      S.dc.objs = []; S.dc.pps = [];
      S.note = "Konjunktiv Präsens 3. Person = Befehl (iussiv): „… soll …“";
      return S;
    }
    if(k==="opt" || k==="opt2"){
      const C = basic({t:k==="opt" ? "praes" : "impf", m:"konj", vpred:v=>hasF(v, "konj."+(k==="opt" ? "praes" : "impf")+".act.3s")});
      C.fv = true; C.lead = [tk("Utinam", null, null, {lem:"utinam", de:"hoffentlich; wenn doch", an:"Wunschpartikel"})];
      const out = []; laClause(C, out);
      let de;
      if(k==="opt"){ const dc = deClause(C); dc.vf = "hoffentlich"; de = DEU.sentence(dc, "!"); }
      else { const dc = deClause(C); dc.k2 = true; dc.t = "praes"; dc.wenn = true; de = DEU.tidy("wenn doch "+DEU.clause(dc, {kind:"sub"}), "!"); }
      return {toks:fin(out, "!"), de, end:"!", note:k==="opt" ? "utinam + Konjunktiv Präsens: erfüllbarer Wunsch („hoffentlich …“)" : "utinam + Konjunktiv Imperfekt: unerfüllbarer Wunsch in der Gegenwart („wenn doch …!“)"};
    }
    const v = need(pickV(v=>plainV(v) && hasF(v, "konj.perf.act.2s") && !v.dep));
    const num = ch(0.6) ? "s" : "p";
    const C = {v, t:"perf", m:"konj", o:[], pp:[], adv:[], s:null, per:"2"+num, fv:true, lead:[tk("Nē", null, null, {lem:"nē", de:"nicht (Verbot)", an:"Verneinung (Verbot)"})]};
    fill(v, C, {place:0.4});
    const out = []; laClause(C, out);
    const dc = deClause(Object.assign({}, C, {noSubj:true})); dc.imp = true; dc.num = num; dc.neg = true;
    return {toks:fin(out, "!"), dc, end:"!", note:"nē + Konjunktiv Perfekt = Verbot (prohibitiv): „… nicht!“"};
  };
  // AcI
  const REL3 = {gz:"gleichzeitig (Infinitiv Präsens)", vz:"vorzeitig (Infinitiv Perfekt)", nz:"nachzeitig (Infinitiv Futur)"};
  function inner(rel, o){
    o = o||{};
    const pass = o.pass!==undefined ? o.pass : ch(0.3);
    if(pass){
      const v = need(pickV(v=>plainV(v) && !v.fr.np && !v.dep && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].de==="akk" && hasF(v, "ppp") && hasF(v, "inf.praes.pass")));
      const s = need(nounNP(v.fr.objs[0].cls, {name:0.3}));
      return {v, s, pass:true, o:[], pp:[], adv:[]};
    }
    const v = need(pickV(v=>plainV(v) && (rel!=="vz" || hasF(v, "inf.perf.act")) && (rel!=="nz" || hasF(v, "pfa"))));
    const C = {v, o:[], pp:[], adv:[]};
    C.s = o.s || need(subjNP(v.fr.subj==="PG" ? "PG" : v.fr.subj, {name:0.35}));
    fill(v, C, {place:0.5});
    return C;
  }
  function infTok(I, rel, kasSubj){
    const v = I.v, g = lgOf(I.s), num = numOf(I.s);
    let w, key;
    if(rel==="gz"){ key = I.pass ? "inf.praes.pass" : "inf.praes.act"; w = vform(v, key, g); }
    else if(rel==="vz"){
      if(I.pass || v.dep){ const p = need(der(v, "ppp")); w = need(p.F[kasSubj+"."+num+"."+g])[0]+" esse"; key = I.pass ? "inf.perf.pass" : "inf.perf.act"; }
      else { key = "inf.perf.act"; w = vform(v, key, g); }
    } else { const p = need(der(v, "pfa")); w = need(p.F[kasSubj+"."+num+"."+g])[0]+" esse"; key = "inf.fut.act"; }
    return tk(need(w), v, key, {f:true, an:LAT.label(key)});
  }
  function deDass(I, rel, past){
    const C = Object.assign({}, I);
    if(rel==="gz") C.dt = past ? "impf" : "praes";
    else if(rel==="vz") C.dt = past ? "plqpf" : "perf";
    else { if(past){ C.dk2 = "praes"; } else C.dt = "fut"; }
    return deClause(C);
  }
  G.aci = ()=>{
    const t = tense(["praes","perf","impf"]), past = PT[t]==="v";
    const m = need(pickV(v=>v.fr.aci && (!PERF.has(t) || hasF(v, "ind.perf.act.3s"))));
    const rel = R(["gz","gz","vz","nz"]);
    const s = need(subjNP("PG", {name:0.5}));
    const self0 = !/^(uidere|audire|sentire)$/.test(pl(m.lem)) && ch(0.3);
    const I = inner(rel, {pass:rel==="nz" ? false : undefined, s:self0 ? {e:PRO["3"], num:numOf(s), ref:s, refl:true} : null});
    const self = !!(self0 && I.s && I.s.refl);      // im Passiv wird das Objekt zum Subjekt – dann gibt es kein sē
    if(self && /^(mori|perire|interire)$/.test(pl(I.v.lem))) need(null);      // nicht: „freut sich, dass er gestorben ist“
    const C = {v:m, t, s, o:[], pp:[], adv:[], fv:false};
    const at = [];
    laNP(I.s, "akk", at); at.forEach(x=>{ if(!x.p) x.f = x.f || false; });
    const it = [];
    (I.o||[]).forEach(o=>laNP(o.np, o.la, it)); (I.pp||[]).forEach(p=>laPP(p, it));
    it.push(infTok(I, rel, "akk"));
    const acc = at.concat(it);
    const out = [];
    if(ch(0.5)){ C.extra = acc; laClause(C, out); }
    else { C.post = acc; laClause(C, out); }
    const dI = deDass(Object.assign({}, I, {s:self ? null : I.s, sref:self ? s : null, per:self ? "3"+numOf(s) : undefined}), rel, past);
    const dc = deClause(C); dc.post = [{conj:"dass", c:dI}];
    return {toks:fin(out, "."), dc, end:".", kq:"AcI", note:"AcI: Akkusativ = Subjekt, Infinitiv = Prädikat des dass-Satzes · "+REL3[rel]+(self ? " · sē meint das Subjekt des Hauptsatzes" : "")};
  };
  G.nci = ()=>{
    const k = ch(0.5) ? "videtur" : "dicitur";
    const t = tense(["praes","impf"]);
    const mv = need(W.C.v.find(v=>pl(v.lem)===(k==="videtur" ? "uidere" : "dicere")));
    const rel = k==="dicitur" && ch(0.4) ? "vz" : "gz";
    const I = inner(rel, {pass:false});
    const C = {v:mv, t, s:I.s, o:[], pp:[], adv:[], pass:true};
    const it = []; (I.o||[]).forEach(o=>laNP(o.np, o.la, it)); (I.pp||[]).forEach(p=>laPP(p, it)); it.push(infTok(I, rel, "nom"));
    C.extra = it;
    const out = []; laClause(C, out);
    const inf = Object.assign({}, I, {s:null});
    let dc;
    if(k==="videtur"){ dc = deClause({v:mv, dv:DEU.verb("scheinen"), t, s:I.s, o:[], pp:[], adv:[], inf, izu:true, itight:true, iperf:rel==="vz"}); }
    else dc = deClause({v:mv, dv:DEU.verb("sollen"), t:"praes", s:I.s, o:[], pp:[], adv:[], inf, iperf:rel==="vz"});
    if(k==="dicitur") dc.t = "praes";
    const S = {toks:fin(out, "."), dc, end:".", kq:"NcI", note:"NcI: "+(k==="videtur" ? "vidētur = „scheint zu …“" : "dīcitur = „soll …“ / „man sagt, dass …“")+" – das Subjekt steht im Nominativ"};
    if(k==="dicitur"){
      const d = deDass(Object.assign({}, I), rel, t==="impf"), man = DEU.tidy("man "+(t==="impf" ? "sagte" : "sagt")+", dass "+DEU.clause(d, {kind:"sub"}), ".");
      if(t==="impf"){     // dīcēbātur: Vergangenheit → „Man sagte, dass …“ (nicht „soll“)
        const alt = deClause({v:mv, dv:DEU.verb("sollen"), t:"impf", s:I.s, o:[], pp:[], adv:[], inf, iperf:rel==="vz"});
        S.de = man; S.alt = [DEU.sentence(alt, ".")];
        S.note = "NcI: dīcēbātur = „man sagte, dass …“ (auch: „… sollte …“) – das Subjekt steht im Nominativ";
      } else S.alt = [man];
    }
    return S;
  };
  // Partizipien
  function partInner(key, host){
    if(key==="ppp"){
      const cls = host.e.name ? {cls:"P", d:{w:""}} : host.e;
      const dep = ch(0.25);
      const v = need(pickV(v=>plainV(v) && (dep ? v.dep && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" : !v.dep && !v.fr.np && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].de==="akk" && X.fits(cls, v.fr.objs[0].cls)) && hasF(v, "ppp")));
      const I = {v, o:[], pp:[], adv:[], pass:!v.dep};
      if(v.dep) fill(v, I, {place:0.3});
      else if(ch(0.4)){ const a = nounNP("PG", {name:0.4}); if(a) I.ag = a; }
      return I;
    }
    const v = need(pickV(v=>plainV(v) && hasF(v, key) && (!v.fr.pl || numOf(host)==="p") && (v.fr.subj.includes(host.e.name ? "P" : host.e.cls)) && (key!=="pfa" || v.fr.objs.length)));
    const I = {v, o:[], pp:[], adv:[]};
    fill(v, I, {place:0.6});
    return I;
  }
  G.pc = ()=>{
    const key = R(["ppp","ppp","ppa","ppa","pfa"]);
    const t = tense(["praes","perf","impf"]), past = PT[t]==="v";
    const onObj = key!=="pfa" && ch(0.4);
    let C;
    if(onObj){
      C = basic({t, vpred:v=>v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && /[PGA]/.test(v.fr.objs[0].cls), noPlace:true});
      const h = C.o[0].np; if(h.e.t==="pr") throw RETRY;
      const I = partInner(key, h);
      h.pc = {key, C:I};
      const rc = Object.assign({}, I, {s:null, noSubj:true, per:"3"+numOf(h), g:lgOf(h)});
      if(key==="ppp"){ rc.dt = past ? "plqpf" : "perf"; }
      else rc.dt = past ? "impf" : "praes";
      h.pc.drel = {kas:"nom", cl:deClause(rc)};
      const S = mk(C, {kq:"Participium coniunctum", note:"PC: "+PNAME[key]+" gehört zu „"+h.e.lem+"“ (KNG) – hier mit Relativsatz übersetzt; "+(key==="ppp" ? "PPP = vorzeitig, passiv" : "PPA = gleichzeitig, aktiv")});
      return S;
    }
    C = basic({t, vpred:v=>v.fr.k!=="ma", noPlace:ch(0.5), noName:false});
    const h = C.s; if(h.e.t==="pr") throw RETRY;
    const I = partInner(key, h);
    h.pc = {key, C:I};
    const out = []; laClause(C, out);
    const main = deClause(Object.assign({}, C, {s:proNP("3", numOf(h), h), desubj:false}));
    let note;
    if(key==="pfa"){
      main.subj = deNP(h);
      main.post = [{zu:DEU.zu(deClause(Object.assign({}, I, {s:null, noSubj:true, per:"3"+numOf(h)})), "um")}];
      note = "PC mit PFA: nachzeitig → „um … zu …“ (Absicht)";
    } else {
      const sc = Object.assign({}, I, {s:h});
      if(key==="ppp") sc.dt = I.v.dep ? (past ? "plqpf" : "perf") : (past ? "plqpf" : "perf");
      else sc.dt = past ? "impf" : "praes";
      main.pre = {conj:key==="ppp" ? "nachdem" : (ch(0.5) ? "während" : "als"), c:deClause(sc)};
      if(key==="ppa" && !past) main.pre.conj = "während";
      if(key==="ppp" && !past) main.t = main.t==="perf" ? "perf" : main.t;
      note = "PC: "+PNAME[key]+" gehört zum Subjekt „"+h.e.lem+"“ – "+(key==="ppp" ? (I.v.dep ? "PPP eines Deponens: vorzeitig, aktiv → „nachdem …“" : "PPP: vorzeitig, passiv → „nachdem … worden …“") : "PPA: gleichzeitig → „während/als …“");
    }
    return {toks:fin(out, "."), dc:main, end:".", kq:"Participium coniunctum", note};
  };
  G.ablabs = ()=>{
    const key = ch(0.6) ? "ppp" : "ppa";
    const t = tense(["perf","impf","praes"]), past = PT[t]==="v";
    let I, h;
    if(key==="ppp"){
      const v = need(pickV(v=>plainV(v) && !v.dep && !v.fr.np && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].de==="akk" && hasF(v, "ppp")));
      h = need(nounNP(v.fr.objs[0].cls, {name:0.3}));
      I = {v, o:[], pp:[], adv:[], pass:true, s:h};
    } else {
      const v = need(pickV(v=>plainV(v) && hasF(v, "ppa") && /^(i|w|m)$/.test(v.fr.k)));
      h = need(nounNP(v.fr.subj==="PG" ? "PG" : v.fr.subj, v.fr.pl ? {num:"p", noName:true} : {name:0.4}));
      I = {v, o:[], pp:[], adv:[], s:h};
      fill(v, I, {place:0.9});
    }
    const C = basic({t, place:0.4});
    const at = [];
    (I.pp||[]).forEach(p=>laPP(p, at));
    const nt = []; laNP(h, "abl", nt); nt.forEach(x=>{ if(!x.p) x.f = true; });
    const pt = partTok(I.v, key, "abl", numOf(h), lgOf(h), {abs:true, f:true});
    C.pre = nt.concat(at, [pt]);
    const out = [];
    if(ch(0.6)){ const save = C.pre; C.pre = null; out.push(...save); laClause(C, out); }
    else laClause(C, out);
    const sc = Object.assign({}, I);
    sc.dt = key==="ppp" ? (past ? "plqpf" : "perf") : (past ? "impf" : "praes");
    const dc = deClause(C);
    dc.pre = {conj:key==="ppp" ? "nachdem" : "während", c:deClause(sc)};
    return {toks:fin(out, "."), dc, end:".", kq:"Ablativus absolutus", note:"Abl. abs.: Nomen + Partizip im Ablativ, nicht mit dem Satz verbunden → eigener Nebensatz; "+(key==="ppp" ? "PPP = vorzeitig, passiv → „nachdem … worden …“" : "PPA = gleichzeitig → „während …“")};
  };
  // „durch das …“: nur sinnvolle Paare („hilft durch das Arbeiten“, nicht „verwundet durch das Leben“)
  const GER_ABL = new Set(["arbeiten","kämpfen","singen","lernen","lesen","schreiben","sprechen","laufen","spielen","helfen","jagen","siegen"]);
  const GER_MAIN = new Set(["adiuuare","iuuare","superare","uincere","delectare","seruare","defendere","docere","monere","terrere","mouere","adiuuare","laudare","exercere","sustinere","alere"]);
  const GER_OK = new Set(["arbeiten","kämpfen","singen","schlafen","spazieren","lernen","lesen","schreiben","segeln","trinken","sprechen","schreien","laufen","leben","essen","spielen","lachen","reisen","wandern","schwimmen","jagen","helfen","siegen"]);
  function gerForms(v){ const g = need(v.F.ger && v.F.ger[0]); const st = g.replace(/ī$/, ""); return {gen:g, akk:st+"um", abl:st+"ō", dat:st+"ō"}; }
  G.ger = ()=>{
    const k = R(["ad","causa","abl","tempus"]);
    const iv = need(pickV(v=>plainV(v) && GER_OK.has(v.d.inf) && (k!=="abl" || GER_ABL.has(v.d.inf)) && hasF(v, "ger") && !(v.d && v.d.refl)));
    const gf = gerForms(iv), nom = DEU.nominal(iv.d);
    const gt = (kas)=>tk(gf[kas], iv, null, {f:true, an:"Gerundium, "+LAT.label(kas+".s").replace(" Singular", ""), gerk:kas});
    if(k==="tempus"){
      const n = need(W.C.n.find(n=>n.d.w==="Zeit"));
      const esse = need(W.C.v.find(v=>pl(v.lem)==="esse"));
      const out = [tk(nf(n, "nom", "s"), n, "nom.s"), gt("gen"), tk("est", esse, "ind.praes.act.3s")];
      return {toks:fin(out, "."), de:DEU.tidy("es ist Zeit "+DEU.zuInf(iv.d), "."), end:".", note:"Gerundium im Genitiv: tempus "+gf.gen+" = „Zeit zu …“"};
    }
    const C = basic({t:tense(["praes","perf","impf"]), vpred:v=>v!==iv && (k==="abl" ? v.fr.objs.length===1 && /[PG]/.test(v.fr.objs[0].cls) && v.fr.objs[0].la==="akk" && GER_MAIN.has(pl(v.lem)) : v.fr.k==="m"), place:0.9});
    if(k==="ad"){ C.post = [tk("ad", null, null, {lem:"ad", de:"zu", an:"Präposition mit Akkusativ"}), gt("akk")]; C.dtail = ["zum "+nom]; return mk(C, {note:"ad + Gerundium (Akkusativ) = „zum …“ (Zweck)"}); }
    if(k==="causa"){ C.post = [gt("gen"), tk("causā", null, null, {lem:"causā", de:"wegen, um … willen", an:"nachgestellte Präposition mit Genitiv"})]; const S = mk(C, {note:"Gerundium im Genitiv + causā = „um zu …“"}); S.dc.post = [{zu:"um "+DEU.zuInf(iv.d)}]; return S; }
    C.pre = [gt("abl")];
    C.dtail = ["durch das "+nom];
    return mk(C, {note:"Gerundium im Ablativ = „durch das …“ / „indem …“"});
  };
  G.gerv = ()=>{
    const k = R(["pred","pred","ad","causa"]);
    const v = need(pickV(v=>plainV(v) && !v.dep && !v.fr.np && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].de==="akk" && hasF(v, "gerv")));
    const o = need(nounNP(v.fr.objs[0].cls, {name:0.3}));
    if(k==="pred"){
      const esse = need(W.C.v.find(v=>pl(v.lem)==="esse"));
      const t = ch(0.75) ? "praes" : "impf";
      const C = {v:esse, t, s:o, o:[], pp:[], adv:[]};
      const auct = ch(0.4) ? need(nounNP("PG", {name:0.5, num:"s"})) : null;
      const neg = ch(0.2);
      C.pre = auct ? (()=>{ const a = []; laNP(auct, "dat", a); return a; })() : [];
      C.extra = [partTok(v, "gerv", "nom", numOf(o), lgOf(o), {f:true})];
      C.neg = neg;
      const out = []; laClause(C, out);
      let dc, alt;
      const pas = deClause({v, t:"praes", s:null, noSubj:true, per:perOf({s:o}), o:[], pp:[], adv:[], pass:true});
      if(auct){
        dc = deClause({v, dv:DEU.verb(neg ? "dürfen" : "müssen"), t, s:auct, o:[], pp:[], adv:[]});
        dc.inf = {c:deClause({v, t:"praes", s:null, noSubj:true, o:[{np:o, la:"akk", de:"akk"}], pp:[], adv:[], neg})};
        alt = [DEU.sentence(Object.assign(deClause({v, dv:DEU.verb(neg ? "dürfen" : "müssen"), t, s:o, o:[], pp:[], adv:[], neg}), {agent:deNP(auct), inf:{c:pas}}), ".")];
      } else {
        dc = deClause({v, dv:DEU.verb(neg ? "dürfen" : "müssen"), t, s:o, o:[], pp:[], adv:[], neg});
        dc.inf = {c:pas};
        alt = [DEU.tidy("man "+(neg ? (t==="impf" ? "durfte" : "darf") : (t==="impf" ? "musste" : "muss"))+" "+DEU.np(deNP(o), "akk")+(neg ? " nicht" : "")+" "+v.d.inf, ".")];
      }
      return {toks:fin(out, "."), dc, end:".", alt, kq:"Gerundivum", note:"Gerundivum + esse = „muss … werden“ (Notwendigkeit)"+(neg ? ", verneint „darf nicht“" : "")+(auct ? " · Dativ (dativus auctoris) = wer es tun muss" : "")};
    }
    const C = basic({t:tense(["praes","perf","impf"]), vpred:v=>/^(m)$/.test(v.fr.k), place:0.7});
    const ot = []; laNP(o, k==="ad" ? "akk" : "gen", ot);
    const gt = partTok(v, "gerv", k==="ad" ? "akk" : "gen", numOf(o), lgOf(o), {f:true});
    C.post = k==="ad" ? [tk("ad", null, null, {lem:"ad", de:"zu", an:"Präposition mit Akkusativ"})].concat(ot, [gt]) : ot.concat([gt, tk("causā", null, null, {lem:"causā", de:"wegen, um … willen", an:"nachgestellte Präposition mit Genitiv"})]);
    const S = mk(C, {kq:"Gerundivum", note:"Gerundivum ("+(k==="ad" ? "ad + Akkusativ" : "Genitiv + causā")+") = „um … zu …“"});
    S.dc.post = [{zu:DEU.zu(deClause({v, t:"praes", s:null, noSubj:true, per:"3s", o:[{np:o, la:"akk", de:"akk"}], pp:[], adv:[]}), "um")}];
    return S;
  };
  // Gliedsätze
  function subFor(t, o){
    o = o||{};
    const C = basic(Object.assign({t, place:0.5, pers:0}, o));
    return C;
  }
  G.glied = ()=>{
    const k = R(["postquam","quod","dum","quamquam","ubi"]);
    const past = ch(0.65);
    const mt = past ? R(["perf","impf"]) : "praes";
    const st = {postquam:"perf", ubi:"perf", quod:past ? "impf" : "praes", dum:"praes", quamquam:past ? "impf" : "praes"}[k];
    if((k==="postquam" || k==="ubi") && !past) return G.glied();
    const S1 = subFor(st);
    const C = basic({t:mt, place:0.4});
    const same = ch(0.35) && !(S1.s && S1.s.e.t==="pr");
    if(same){ USED.delete(lk(C.s.e)); C.s = S1.s; }
    const conj = {postquam:["postquam","nachdem"], ubi:["ubi","sobald"], quod:[R(["quod","quia"]),"weil"], dum:["dum","während"], quamquam:["quamquam","obwohl"]}[k];
    S1.lead = [tk(conj[0], null, null, {lem:conj[0], de:conj[1], an:"Subjunktion (mit Indikativ)", f:true})];
    S1.fv = true;
    const out = [];
    const first = k!=="quod" || ch(0.4);
    // gleiches Subjekt: im Lateinischen nur einmal nennen, im Deutschen zuerst das Nomen, danach „er/sie“
    const sub = []; laClause(Object.assign({}, S1, same && !first ? {drop:true} : {}), sub);
    if(first){ out.push(...sub, pu(",")); if(same) C.drop = true; laClause(C, out); }
    else { laClause(C, out); out.push(pu(","), ...sub); }
    const d1 = Object.assign({}, S1, same && !first ? {s:proNP("3", numOf(S1.s), S1.s)} : {});
    if(k==="postquam" || k==="ubi") d1.dt = "plqpf";
    if(k==="dum") d1.dt = past ? "impf" : "praes";
    const dc = deClause(Object.assign({}, C, same && first ? {s:proNP("3", numOf(S1.s), S1.s)} : {}));
    if(first) dc.pre = {conj:conj[1], c:deClause(d1)}; else dc.post = [{conj:conj[1], c:deClause(d1)}];
    if(k==="quamquam") dc.advs.push("trotzdem");
    return {toks:fin(out, "."), dc, end:".", note:conj[0]+" + Indikativ = „"+conj[1]+"“"+(k==="postquam" ? " – postquam + Perfekt wird mit Plusquamperfekt übersetzt" : k==="dum" ? " – dum + Präsens bleibt im Lateinischen auch in der Vergangenheit" : "")};
  };
  G.ut = ()=>{
    const k = R(["fin","fin","fin2","beg","ne"]);
    const past = ch(0.5), mt = past ? R(["perf","impf"]) : "praes", kt = past ? "impf" : "praes";
    const out = [];
    if(k==="beg"){
      const m = need(pickV(v=>v.fr.ut && (!PERF.has(mt) || hasF(v, "ind.perf.act.3s"))));
      const C = basic({t:mt, v:m});
      const h = C.o[0].np;
      const I = {v:need(pickV(v=>plainV(v) && hasF(v, "konj."+kt+".act.3s") && v.fr.subj.includes(h.e.name ? "P" : h.e.cls))), o:[], pp:[], adv:[], s:null, per:"3"+numOf(h), g:lgOf(h), m:"konj", t:kt, fv:true};
      fill(I.v, I, {place:0.4});
      const neg = ch(0.3);
      I.lead = [tk(neg ? "nē" : "ut", null, null, {lem:neg ? "nē" : "ut", de:neg ? "dass nicht" : "dass", an:"Subjunktion (mit Konjunktiv)", f:true})];
      laClause(C, out); out.push(pu(",")); laClause(I, out);
      const dc = deClause(C);
      if(m.d.inf==="fragen") dc.v = DEU.verb("bitten");
      const di = deClause(Object.assign({}, I, {noSubj:true, neg}));
      dc.post = [{zu:DEU.zu(di, neg ? "" : "")}];
      if(neg) dc.post = [{zu:DEU.zu(Object.assign(di, {neg:true}), "")}];
      const alt = deClause(C); alt.v = dc.v; alt.post = [{conj:neg ? "dass" : "dass", c:deClause(Object.assign({}, I, {s:null, sref:h, neg, dt:past ? "impf" : "praes"}))}];
      return {toks:fin(out, "."), dc, end:".", alt:[deS(alt, ".")], kq:"ut-/nē-Satz", note:(neg ? "nē" : "ut")+" nach "+m.lem.split(",")[0]+(m.d.inf==="fragen" ? " (hier: „bitten“)" : "")+" (Begehrsatz): „"+(neg ? "nicht zu …" : "zu …")+"“ / „dass …“ · Konjunktiv "+(kt==="impf" ? "Imperfekt (Vergangenheit im Hauptsatz)" : "Präsens")};
    }
    if(k==="fin" || k==="ne"){
      const C = basic({t:mt, vpred:v=>/^(m|w|f|i)$/.test(v.fr.k) || v.fr.objs.length===1, place:0.5});
      const neg = k==="ne";
      let I;
      if(neg){
        const v = need(pickV(v=>!v.dep && !v.fr.np && v.fr.objs.length===1 && v.fr.objs[0].la==="akk" && v.fr.objs[0].de==="akk" && hasF(v, "konj."+kt+".pass.3s") && X.fits(C.s.e.name ? {cls:"P", d:{w:""}} : C.s.e, v.fr.objs[0].cls)));
        I = {v, o:[], pp:[], adv:[], s:null, per:perOf(C), g:lgOf(C.s), m:"konj", t:kt, pass:true, fv:true};
        if(ch(0.5)){ const a = nounNP("PG", {name:0.3}); if(a) I.ag = a; }
      } else {
        I = {v:need(pickV(v=>plainV(v) && hasF(v, "konj."+kt+".act.3s") && v.fr.objs.length)), o:[], pp:[], adv:[], s:null, per:perOf(C), g:lgOf(C.s), m:"konj", t:kt, fv:true};
        fill(I.v, I, {place:0.3});
      }
      if(C.s.e.t==="pr") throw RETRY;
      I.lead = [tk(neg ? "nē" : "ut", null, null, {lem:neg ? "nē" : "ut", de:neg ? "damit nicht" : "damit, um zu", an:"Subjunktion (mit Konjunktiv)", f:true})];
      laClause(C, out); out.push(pu(",")); laClause(I, out);
      const dc = deClause(C);
      if(neg){ dc.post = [{conj:"damit", c:deClause(Object.assign({}, I, {s:null, sref:C.s, neg:true, dt:past ? "impf" : "praes"}))}]; }
      else dc.post = [{zu:DEU.zu(deClause(Object.assign({}, I, {noSubj:true})), "um")}];
      return {toks:fin(out, "."), dc, end:".", kq:"ut-/nē-Satz", note:(neg ? "nē" : "ut")+" + Konjunktiv (final, Absicht): „"+(neg ? "damit nicht" : "um zu / damit")+"“ · Konjunktiv "+(kt==="impf" ? "Imperfekt, weil der Hauptsatz in der Vergangenheit steht" : "Präsens")};
    }
    // anderes Subjekt: damit
    const m = need(pickV(v=>v.d.inf==="schicken" || v.d.inf==="rufen"));
    const C = basic({t:mt, v:m, noPlace:true});
    const h = C.o[0].np; if(h.e.t==="pr") throw RETRY;
    const I = {v:need(pickV(v=>plainV(v) && hasF(v, "konj."+kt+".act.3s") && v.fr.objs.length && v.fr.subj.includes(h.e.name ? "P" : h.e.cls))), o:[], pp:[], adv:[], s:null, per:"3"+numOf(h), g:lgOf(h), m:"konj", t:kt, fv:true};
    fill(I.v, I, {place:0.3});
    I.lead = [tk("ut", null, null, {lem:"ut", de:"damit", an:"Subjunktion (mit Konjunktiv)", f:true})];
    laClause(C, out); out.push(pu(",")); laClause(I, out);
    const dc = deClause(C);
    dc.post = [{conj:"damit", c:deClause(Object.assign({}, I, {s:null, sref:h, dt:past ? "impf" : "praes"}))}];
    return {toks:fin(out, "."), dc, end:".", kq:"ut-/nē-Satz", note:"ut + Konjunktiv (final) mit anderem Subjekt: „damit …“"};
  };
  G.cum = ()=>{
    const k = R(["narr","narr","caus","conc"]);
    const past = k==="narr" || ch(0.7);
    const mt = past ? R(["perf","impf"]) : "praes";
    const vz = k==="narr" && ch(0.6);
    const kt = past ? (vz ? "plqpf" : "impf") : "praes";
    let S1;
    if(k!=="narr" && ch(0.6)){
      const esse = need(W.C.v.find(v=>pl(v.lem)==="esse"));
      const s = need(subjNP("PG", {name:0.4}));
      const a = need(pick("a", a=>a.cls==="p" && /^(fessus|iratus|laetus|miser|tristis|superbus|fortis|sapiens|pauper)$/.test(pl(a.lem)), 0.3));
      S1 = {v:esse, s, o:[], pp:[], adv:[], pred:{a}};
    } else S1 = basic({t:kt, place:0.5, vpred:v=>!PERF.has(kt) || hasF(v, "konj.plqpf.act.3s")});
    S1.t = kt; S1.m = "konj"; S1.fv = true;
    S1.lead = [tk("cum", null, null, {lem:"cum", de:{narr:"als, nachdem", caus:"da, weil", conc:"obwohl"}[k], an:"Subjunktion (mit Konjunktiv)", f:true})];
    if(!hasF(S1.v, vkey(S1))) throw RETRY;
    const C = basic({t:mt, place:0.4, vpred:v=>k!=="caus" || true});
    const same = ch(0.5) && S1.s && S1.s.e.t!=="pr";
    if(same){ USED.delete(lk(C.s.e)); C.s = S1.s; C.drop = true; }
    if(k==="conc") C.adv.unshift({la:"tamen", de:"trotzdem", an:"Adverb"});
    const out = []; laClause(S1, out); out.push(pu(",")); laClause(C, out);
    const d1 = Object.assign({}, S1, {dt:kt==="plqpf" ? "plqpf" : kt==="impf" ? "impf" : "praes"});
    const dc = deClause(Object.assign({}, C, same ? {s:proNP("3", numOf(S1.s), S1.s), drop:false} : {}));
    if(k==="conc"){ dc.advs = dc.advs.filter(a=>a!=="trotzdem"); dc.advs.push("trotzdem"); }
    const conj = {narr:vz ? "nachdem" : "als", caus:R(["da","weil"]), conc:"obwohl"}[k];
    dc.pre = {conj, c:deClause(d1)};
    return {toks:fin(out, "."), dc, end:".", kq:"cum-Satz", note:"cum + Konjunktiv "+TNAME[kt]+": "+{narr:vz ? "vorzeitig → „nachdem …“" : "gleichzeitig → „als …“", caus:"Grund → „da / weil …“", conc:"Einräumung (oft mit tamen) → „obwohl …“"}[k]};
  };
  G.si = ()=>{
    const k = R(["real","realf","pot","irr","irrv"]);
    const T = {real:["ind","praes","praes"], realf:["ind","fut2","fut"], pot:["konj","praes","praes"], irr:["konj","impf","impf"], irrv:["konj","plqpf","plqpf"]}[k];
    const vp = v=>hasF(v, T[0]+"."+T[1]+".act.3s") && hasF(v, (T[0]==="ind" ? "ind" : "konj")+"."+T[2]+".act.3s");
    const S1 = basic({t:T[1], m:T[0], place:0.5, vpred:vp});
    S1.fv = true;
    const neg = ch(0.2);
    S1.lead = [tk(neg ? "nisi" : "sī", null, null, {lem:neg ? "nisi" : "sī", de:neg ? "wenn nicht" : "wenn, falls", an:"Subjunktion", f:true})];
    const C = basic({t:k==="realf" ? "fut" : T[2], m:T[0], place:0.4, vpred:vp});
    const same = ch(0.4) && S1.s.e.t!=="pr";
    if(same){ USED.delete(lk(C.s.e)); C.s = S1.s; C.drop = true; }
    if(!hasF(S1.v, vkey(S1)) || !hasF(C.v, vkey(Object.assign({}, C, {s:S1.s})))) throw RETRY;
    C.fv = true;
    const out = []; laClause(S1, out); out.push(pu(",")); laClause(C, out);
    const d1 = Object.assign({}, S1, {neg});
    const dm = Object.assign({}, C, same ? {s:proNP("3", numOf(S1.s), S1.s), drop:false} : {});
    if(k==="real"){ d1.dt = "praes"; dm.dt = "praes"; }
    else if(k==="realf"){ d1.dt = "perf"; dm.dt = "fut"; }
    else if(k==="irrv"){ d1.dk2 = "past"; dm.dk2 = "past"; }
    else { d1.dk2 = "praes"; d1.dwenn = true; dm.dk2 = "praes"; }
    const dc = deClause(dm); dc.pre = {conj:"wenn", c:deClause(d1)};
    const name = {real:"Realis", realf:"Realis (Zukunft)", pot:"Potentialis", irr:"Irrealis der Gegenwart", irrv:"Irrealis der Vergangenheit"}[k];
    return {toks:fin(out, "."), dc, end:".", kq:name, kqs:["Realis","Potentialis","Irrealis der Gegenwart","Irrealis der Vergangenheit"], note:name+": "+{real:"Indikativ – wirklich so", realf:"Indikativ Futur II / Futur – auf Deutsch Perfekt / Futur", pot:"Konjunktiv Präsens – gut möglich („wenn … würde“)", irr:"Konjunktiv Imperfekt – nicht wirklich, jetzt („wenn … wäre/würde“)", irrv:"Konjunktiv Plusquamperfekt – nicht geschehen („wenn … gewesen wäre / hätte“)"}[k]};
  };
  G.indfrage = ()=>{
    const past = ch(0.4), mt = past ? "perf" : "praes";
    const vz = ch(0.35);
    const kt = past ? (vz ? "plqpf" : "impf") : (vz ? "perf" : "praes");
    const m = need(pickV(v=>/^(uidere|scire|nescire|rogare|audire)$/.test(pl(v.lem)) && hasF(v, "ind.perf.act.3s")));
    if(pl(m.lem)==="uidere" || pl(m.lem)==="audire") throw RETRY;
    const C = {v:m, t:mt, o:[], pp:[], adv:[], s:need(subjNP("PG", {name:0.5}))};
    const w = R([["cūr","warum"],["num","ob"],["quis","wer"],["ubi","wo"]]);
    let I;
    if(w[0]==="quis"){ I = basic({t:kt, m:"konj", s:null}); I.s = null; I.per = "3s"; I.noSubj = true; }
    else if(w[0]==="ubi") I = basic({t:kt, m:"konj", vpred:v=>v.fr.k==="w", noPlace:true});
    else I = basic({t:kt, m:"konj", place:0.4});
    I.fv = true;
    if(!hasF(I.v, vkey(I))) throw RETRY;
    I.lead = [tk(w[0], null, null, {lem:w[0], de:w[1], an:"Fragewort", f:true})];
    const out = []; laClause(C, out); out.push(pu(",")); laClause(I, out);
    const dc = deClause(C);
    dc.post = [{conj:w[1], c:deClause(Object.assign({}, I, {dt:kt}))}];
    return {toks:fin(out, "."), dc, end:".", note:"Indirekte Frage: Konjunktiv "+TNAME[kt]+" ("+(vz ? "vorzeitig" : "gleichzeitig")+") – auf Deutsch im Indikativ"};
  };

  /* ---------- Themenliste ---------- */
  const TOPICS = [
    {id:"praes", g:"Zeiten", t:"Präsens", ch:["la-praesens"]},
    {id:"impf", g:"Zeiten", t:"Imperfekt", ch:["la-imperfekt"]},
    {id:"perf", g:"Zeiten", t:"Perfekt", ch:["la-perfekt"]},
    {id:"plqpf", g:"Zeiten", t:"Plusquamperfekt", ch:["la-plqpf-fut2"]},
    {id:"fut", g:"Zeiten", t:"Futur I", ch:["la-futur"]},
    {id:"fut2", g:"Zeiten", t:"Futur II", ch:["la-plqpf-fut2"]},
    {id:"pass", g:"Verben", t:"Passiv", ch:["la-passiv","la-passiv-perf"]},
    {id:"imp", g:"Verben", t:"Imperativ und Vokativ", ch:["la-imperativ"]},
    {id:"dep", g:"Verben", t:"Deponentien", ch:["la-deponens"]},
    {id:"modal", g:"Verben", t:"Infinitiv bei posse, velle, dēbēre …", ch:["la-esse-komp","la-velle","la-infinitive"]},
    {id:"konjhs", g:"Verben", t:"Konjunktiv im Hauptsatz", ch:["la-konj-hs","la-konj-bildung"]},
    {id:"gen", g:"Fälle", t:"Genitiv", ch:["la-genitiv"]},
    {id:"dat", g:"Fälle", t:"Dativ", ch:["la-dativ"]},
    {id:"abl", g:"Fälle", t:"Ablativ", ch:["la-ablativ","la-kasus"]},
    {id:"praep", g:"Fälle", t:"Präpositionen", ch:["la-praep","la-ort-zeit","la-akkusativ"]},
    {id:"adj", g:"Adjektive", t:"Adjektive (KNG)", ch:["la-adj-ao","la-adj-3"]},
    {id:"adv", g:"Adjektive", t:"Adverbien", ch:["la-adverb"]},
    {id:"komp", g:"Adjektive", t:"Steigerung", ch:["la-steigerung"]},
    {id:"pers", g:"Pronomen", t:"Personal- und Possessivpronomen", ch:["la-perspron"]},
    {id:"demo", g:"Pronomen", t:"hic, ille, is, ipse", ch:["la-demonstr"]},
    {id:"rel", g:"Pronomen", t:"Relativsätze", ch:["la-relativ"]},
    {id:"frage", g:"Pronomen", t:"Fragesätze", ch:["la-frage-indef"]},
    {id:"aci", g:"Satzlehre", t:"AcI", ch:["la-aci"]},
    {id:"nci", g:"Satzlehre", t:"NcI", ch:["la-nci"]},
    {id:"pc", g:"Satzlehre", t:"Participium coniunctum", ch:["la-pc","la-partizipien"]},
    {id:"ablabs", g:"Satzlehre", t:"Ablativus absolutus", ch:["la-ablabs"]},
    {id:"ger", g:"Satzlehre", t:"Gerundium", ch:["la-gerundium"]},
    {id:"gerv", g:"Satzlehre", t:"Gerundivum", ch:["la-gerundivum"]},
    {id:"glied", g:"Satzlehre", t:"Gliedsätze (postquam, quod, dum …)", ch:["la-gliedsaetze"]},
    {id:"cum", g:"Satzlehre", t:"cum-Sätze", ch:["la-cum","la-consecutio"]},
    {id:"ut", g:"Satzlehre", t:"ut- und nē-Sätze", ch:["la-ut-ne","la-consecutio"]},
    {id:"si", g:"Satzlehre", t:"sī-Sätze (Konditional)", ch:["la-si"]},
    {id:"indfrage", g:"Satzlehre", t:"Indirekte Fragen", ch:["la-indfrage","la-consecutio"]}
  ];
  const TBY = {}; TOPICS.forEach(t=>{ TBY[t.id] = t; });
  const KQ = ["AcI","NcI","Participium coniunctum","Ablativus absolutus","Gerundium","Gerundivum","cum-Satz","ut-/nē-Satz"];

  /* ---------- Satz erzeugen ---------- */
  function sentence(topic, ctx){
    if(!W) setVocab([]);
    CTX = ctx || {};
    let last = null;
    // Nur eigene Vokabeln: erst streng versuchen; reicht die Liste für diesen Satz nicht, mit wenigen Grundwörtern ergänzen
    for(let k=0; k<(OWN ? 135 : 60); k++){
      USED = new Set(CTX.keep || []);
      STRICT = OWN && k<60; LOOSE = OWN && k>=75;
      try{
        const S = finalize(G[topic]());
        S.topic = topic; S.tname = TBY[topic] ? TBY[topic].t : topic;
        if(!S.toks.some(t=>t.f)){ const v = S.toks.find(t=>t.e && t.e.t==="v"); if(v) v.f = true; }
        if(OWN){ S.extra = extraWords(S); S.xde = {}; S.extra.forEach(w=>{ S.xde[w] = XDE[w]; }); }
        STRICT = LOOSE = false;
        return S;
      }catch(e){ if(e!==RETRY) last = e; }
    }
    STRICT = LOOSE = false;
    if(last && typeof console!=="undefined") console.warn("SATZ", topic, last);
    return null;
  }
  // Inhaltswörter eines Satzes, die nicht aus der eigenen Liste stammen (Grundwortschatz)
  // (Wörter zum Sachthema zählen dazu, wenn sie nicht auch in der eigenen Liste stehen; Namen nur, wenn sie zum Sachthema gehören)
  const XDE = {};
  function extraWords(S){
    const out = [];
    S.toks.forEach(t=>{
      const e = t.e && t.e.v ? t.e.v : t.e;
      if(!e || e.user || (e.name && !e.topic) || !/^[nva]$/.test(e.t||"") || (e.t==="v" && /^(esse|posse)$/.test(pl(e.lem||"")))) return;
      const w = e.fw || e.lem; if(!w || out.includes(w)) return;
      out.push(w); XDE[w] = {de:String(e.de || (e.d && (e.d.de || e.d.w)) || "").trim(), topic:!!e.topic};
    });
    return out;
  }
  const hasTense = ts=>ts.filter(t=>PT[t]);
  function sentences(topics, n, ctx){
    const out = [], T = topics.slice();
    const tens = hasTense(T);
    for(let i=0; out.length<n && i<n*3; i++){
      const tp = T[i % T.length];
      const c = Object.assign({}, ctx||{});
      if(!PT[tp] && tens.length) c.tenses = tens;
      const S = sentence(tp, c);
      if(S && !out.some(x=>x.de===S.de)) out.push(S);
    }
    return out;
  }
  // Übersetzungstext: kleine Geschichte mit festen Figuren
  function text(topics, n){
    if(!W) setVocab([]);
    USED = new Set();
    const hero = (W.U.names.length ? R(W.U.names) : R(W.C.names));
    const heroNP = {e:hero, num:"s"};
    USED.add(lk(hero));
    let friend = pick("names", ()=>true);
    const friendNP = friend ? {e:friend, num:"s"} : null;
    const grp = pick("n", n=>n.cls==="P" && !n.sg, 0.8);
    const grpNP = grp ? {e:grp, num:"p"} : null;
    const place = pick("n", n=>/[LM]/.test(n.cls), 0.85) || W.C.n.find(n=>n.d.w==="Forum");
    const placeNP = {e:place, num:"s"};
    const cast = [heroNP, friendNP, grpNP].filter(Boolean);
    const tens = hasTense(topics);
    const narr = true;
    const ctx = {story:true, cast, place:placeNP, narr, tenses:tens.length ? tens : ["perf","impf","perf"]};
    const T = topics.slice();
    for(let i=T.length-1; i>0; i--){ const j = Math.floor(Math.random()*(i+1)); [T[i], T[j]] = [T[j], T[i]]; }
    n = Math.max(n||8, Math.min(12, T.length+1));
    const out = [];
    // Einstieg: wer geht wohin?
    const intro = sentence("intro", Object.assign({}, ctx, {tenses:[tens.length ? R(tens) : "perf"]}));
    if(intro) out.push(intro);
    let k = 0;
    while(out.length<n && k<n*4){
      const tp = T[k % T.length]; k++;
      const c = Object.assign({}, ctx);
      const S = sentence(tp, c);
      if(!S || out.some(x=>x.de===S.de)) continue;
      out.push(S);
    }
    // Satzverbindungen
    const conns = X.CONN.filter(c=>!/^(Postrēmō|Prīmum|Nam)$/.test(c[0]));
    out.forEach((S, i)=>{
      if(!i || !S.plain || !S.dc || S.dc.vf || S.dc.conj || S.dc.pre) return;
      const last = i===out.length-1;
      if(!last && !ch(0.5)) return;
      const c = last ? X.CONN.find(c=>c[0]==="Postrēmō") : conns.splice(Math.floor(Math.random()*conns.length), 1)[0]; if(!c) return;
      const f = S.toks.find(t=>!t.p); if(f) f.cap = false;
      S.toks.unshift(tk(c[0], null, null, {lem:c[0].toLowerCase(), de:c[1], an:"Satzverbindung", cap:true}));
      if(c[2]==="vf") S.dc.vf = c[1]; else S.dc.conj = c[1];
      S.de = DEU.sentence(S.dc, S.end);
    });
    const pd = DEU.pp({prep:place.cls==="M" ? "auf" : "in", kas:"dat", np:deNP(placeNP)});
    const title = hero.d.de+" "+pd;
    return {title, sents:out, cast, narr};
  }

  /* ---------- Übungen ---------- */
  const SKIP = new Set();
  // Bestimmen: richtige Bestimmung + 3 falsche (die nicht auch passen)
  function bestimmen(t){
    const surf = pl(t.w);
    let F = null, pre = t.pre||"", lab = k=>pre+LAT.label(k);
    if(t.pk){ F = X.pron()[t.pk.t]; }
    else if(t.e && t.e.F) F = t.e.F;
    if(!F) return null;
    const key = t.key || (t.pk && t.pk.kk);
    if(!key) return null;
    const right = lab(key);
    const same = new Set(), all = [];
    Object.keys(F).forEach(k=>{
      if(!/\./.test(k) && !/^(ppp|ppa|pfa|ger|gerv)$/.test(k)) return;
      const fs = (F[k]||[]).map(pl);
      if(fs.includes(surf)) same.add(lab(k));
      else all.push(k);
    });
    // ähnliche zuerst: gleiche Teile der Bestimmung
    const parts = key.split(".");
    const score = k=>{ const p = k.split("."); let s = 0; p.forEach((x, i)=>{ if(parts[i]===x) s++; }); return s+Math.random()*0.8; };
    const cand = all.filter(k=>k.split(".").length===parts.length && !same.has(lab(k))).sort((a, b)=>score(b)-score(a));
    const wrong = [];
    for(const k of cand){ const l = lab(k); if(!wrong.includes(l) && l!==right && !same.has(l)) wrong.push(l); if(wrong.length>=3) break; }
    if(wrong.length<2) return null;
    const opts = wrong.concat([right]).sort(()=>Math.random()-0.5);
    return {q:"Bestimme „"+t.w+"“", a:right, also:[...same].filter(x=>x!==right), opts};
  }
  // Form einsetzen: Lücke + Grundform
  function luecke(S){
    const T = S.toks;
    let c = T.filter(t=>t.f && !t.p && (t.e || t.pk) && t.w && t.w.length>1);
    // Präposition: dann das Wort danach (z. B. der Ablativ nach „ē“)
    if(!c.length) c = T.filter((t, i)=>i>0 && T[i-1].f && /Präposition/.test(T[i-1].an||"") && t.e && t.key && !t.p);
    // Adverb: aus dem Adjektiv bilden
    let adv = null;
    if(!c.length){ const a = T.find(t=>t.f && !t.p && /von ([^)\s]+)\)/.test(t.an||"")); if(a){ c = [a]; adv = a.an.match(/von ([^)\s]+)\)/)[1]; } }
    // Fragewort, Bindewort …: das Wort selbst, Hilfe = Bedeutung
    if(!c.length) c = T.filter(t=>t.f && !t.p && t.de && t.w.length>1);
    if(!c.length) return null;
    const t = R(c);
    const i = T.indexOf(t);
    let hint = t.lem;
    if(t.e && t.e.t==="v") hint = t.e.lem;
    if(t.vlem) hint = t.vlem.lem;
    if(adv) hint = adv;
    if(pl(hint)===pl(t.w) && t.de) hint = t.de;
    return {i, a:t.w, hint, an:adv ? "Adverb" : t.an || (t.key ? (t.pre||"")+LAT.label(t.key) : "")};
  }
  // ein Wort zum Bestimmen aussuchen: zuerst die Grammatik-Stelle, sonst Verb/Nomen
  function bestimmeEins(S){
    const T = S.toks, sc = new Map();
    T.forEach((t, i)=>{
      if(t.p) return;
      let s = t.f ? 4 : (i>0 && T[i-1].f && !T[i-1].e && !T[i-1].p) ? 3 : t.e && t.e.t==="v" ? 2 : 1;
      sc.set(t, s+Math.random());
    });
    for(const t of [...sc.keys()].sort((a, b)=>sc.get(b)-sc.get(a))){ const b = bestimmen(t); if(b){ b.i = T.indexOf(t); return b; } }
    return null;
  }
  // Bausteine (Deutsch → Latein): richtige Wörter + falsche Formen
  function bausteine(S){
    const ws = S.toks.filter(t=>!t.p);
    if(ws.length<3 || ws.length>11) return null;
    const right = ws.map(t=>t.w+(t.suf||""));
    const wrong = [];
    shuffleA(ws.filter(t=>t.e && t.e.F && t.key)).forEach(t=>{
      if(wrong.length>=Math.min(4, Math.ceil(ws.length/2))) return;
      const keys = Object.keys(t.e.F).filter(k=>/\./.test(k) && k.split(".").length===t.key.split(".").length);
      const forms = shuffleA(keys.map(k=>t.e.F[k] && t.e.F[k][0]).filter(f=>f && !/ /.test(f) && pl(f)!==pl(t.w) && !right.some(r=>pl(r)===pl(f))));
      if(forms[0] && !wrong.includes(forms[0])) wrong.push(forms[0]);
    });
    return {right, tiles:shuffleA(right.concat(wrong))};
  }
  function shuffleA(a){ a = a.slice(); for(let i=a.length-1; i>0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function kq(S){
    if(!S.kq) return null;
    const pool = S.kqs || KQ;
    const opts = shuffleA(pool.filter(x=>x!==S.kq)).slice(0, 3).concat([S.kq]);
    return {q:S.kqs ? "Welcher Fall liegt vor?" : "Welche Konstruktion steckt in diesem Satz?", a:S.kq, opts:shuffleA(opts)};
  }
  const latin = S=>S.toks.map(t=>(t.cap ? t.w.charAt(0).toUpperCase()+t.w.slice(1) : t.w)+(t.suf||"")).join(" ").replace(/ ([,.!?;])/g, "$1");
  return {setVocab, setOwn, sentence, sentences, text, TOPICS, TBY, bestimmen, bestimmeEins, luecke, bausteine, kq, latin, norm:s=>pl(s).replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim(), _G:G, _X:X};
})();

window.SATZ = SATZ; window.DEU = DEU;
