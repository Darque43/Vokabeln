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
