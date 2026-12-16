/* Grammatik, Formen-Bildung und Verblisten für den Vokabeltrainer – wird erst beim Öffnen des Grammatik-Bereichs geladen. */
var GRAM_LA = [], GRAM_EN = [];
/* ================= Latein: Formen bilden =================
   Aus einer Vokabel („vocāre, vocō, vocāvī“, „lēgātus, lēgātī m“, „bonus, bona, bonum“) alle Formen mit Längen bilden.
   parse(fw) → Lexem oder null, forms(lex) → {Schlüssel: [Form, Nebenformen…]} */
var LAT = (()=>{
  const nfd = s=>String(s||"").normalize("NFC");
  const plain = s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/j/g,"i").replace(/v/g,"u");
  const ends = (w, e)=>plain(w).endsWith(plain(e));
  const cut = (w, n)=>{ const a = [...nfd(w)]; return a.slice(0, a.length-n).join(""); };     // n Buchstaben hinten weg (Längenzeichen sind eigene Zeichen in NFC: ā = 1)
  const L = s=>[...nfd(s)].length;
  const P = ["1s","2s","3s","1p","2p","3p"];
  const six = (base, E)=>{ const o = {}; P.forEach((p, i)=>{ o[p] = base+E[i]; }); return o; };

  /* ---------- Verben ---------- */
  const PR = {   // Präsensstamm-Endungen je Konjugation (an den Stamm ohne Kennvokal)
    a:{ "ind.praes.act":"ō ās at āmus ātis ant", "ind.impf.act":"ābam ābās ābat ābāmus ābātis ābant", "ind.fut.act":"ābō ābis ābit ābimus ābitis ābunt",
        "konj.praes.act":"em ēs et ēmus ētis ent", "konj.impf.act":"ārem ārēs āret ārēmus ārētis ārent",
        "ind.praes.pass":"or āris ātur āmur āminī antur", "ind.impf.pass":"ābar ābāris ābātur ābāmur ābāminī ābantur", "ind.fut.pass":"ābor āberis ābitur ābimur ābiminī ābuntur",
        "konj.praes.pass":"er ēris ētur ēmur ēminī entur", "konj.impf.pass":"ārer ārēris ārētur ārēmur ārēminī ārentur",
        imp:"ā āte", impd:"āre āminī", inf:"āre", infp:"ārī", ppa:"āns antis", ger:"andī", gerv:"andus" },
    e:{ "ind.praes.act":"eō ēs et ēmus ētis ent", "ind.impf.act":"ēbam ēbās ēbat ēbāmus ēbātis ēbant", "ind.fut.act":"ēbō ēbis ēbit ēbimus ēbitis ēbunt",
        "konj.praes.act":"eam eās eat eāmus eātis eant", "konj.impf.act":"ērem ērēs ēret ērēmus ērētis ērent",
        "ind.praes.pass":"eor ēris ētur ēmur ēminī entur", "ind.impf.pass":"ēbar ēbāris ēbātur ēbāmur ēbāminī ēbantur", "ind.fut.pass":"ēbor ēberis ēbitur ēbimur ēbiminī ēbuntur",
        "konj.praes.pass":"ear eāris eātur eāmur eāminī eantur", "konj.impf.pass":"ērer ērēris ērētur ērēmur ērēminī ērentur",
        imp:"ē ēte", impd:"ēre ēminī", inf:"ēre", infp:"ērī", ppa:"ēns entis", ger:"endī", gerv:"endus" },
    i:{ "ind.praes.act":"iō īs it īmus ītis iunt", "ind.impf.act":"iēbam iēbās iēbat iēbāmus iēbātis iēbant", "ind.fut.act":"iam iēs iet iēmus iētis ient",
        "konj.praes.act":"iam iās iat iāmus iātis iant", "konj.impf.act":"īrem īrēs īret īrēmus īrētis īrent",
        "ind.praes.pass":"ior īris ītur īmur īminī iuntur", "ind.impf.pass":"iēbar iēbāris iēbātur iēbāmur iēbāminī iēbantur", "ind.fut.pass":"iar iēris iētur iēmur iēminī ientur",
        "konj.praes.pass":"iar iāris iātur iāmur iāminī iantur", "konj.impf.pass":"īrer īrēris īrētur īrēmur īrēminī īrentur",
        imp:"ī īte", impd:"īre īminī", inf:"īre", infp:"īrī", ppa:"iēns ientis", ger:"iendī", gerv:"iendus" },
    k:{ "ind.praes.act":"ō is it imus itis unt", "ind.impf.act":"ēbam ēbās ēbat ēbāmus ēbātis ēbant", "ind.fut.act":"am ēs et ēmus ētis ent",
        "konj.praes.act":"am ās at āmus ātis ant", "konj.impf.act":"erem erēs eret erēmus erētis erent",
        "ind.praes.pass":"or eris itur imur iminī untur", "ind.impf.pass":"ēbar ēbāris ēbātur ēbāmur ēbāminī ēbantur", "ind.fut.pass":"ar ēris ētur ēmur ēminī entur",
        "konj.praes.pass":"ar āris ātur āmur āminī antur", "konj.impf.pass":"erer erēris erētur erēmur erēminī erentur",
        imp:"e ite", impd:"ere iminī", inf:"ere", infp:"ī", ppa:"ēns entis", ger:"endī", gerv:"endus" },
    m:{ "ind.praes.act":"iō is it imus itis iunt", "ind.impf.act":"iēbam iēbās iēbat iēbāmus iēbātis iēbant", "ind.fut.act":"iam iēs iet iēmus iētis ient",
        "konj.praes.act":"iam iās iat iāmus iātis iant", "konj.impf.act":"erem erēs eret erēmus erētis erent",
        "ind.praes.pass":"ior eris itur imur iminī iuntur", "ind.impf.pass":"iēbar iēbāris iēbātur iēbāmur iēbāminī iēbantur", "ind.fut.pass":"iar iēris iētur iēmur iēminī ientur",
        "konj.praes.pass":"iar iāris iātur iāmur iāminī iantur", "konj.impf.pass":"erer erēris erētur erēmur erēminī erentur",
        imp:"e ite", impd:"ere iminī", inf:"ere", infp:"ī", ppa:"iēns ientis", ger:"iendī", gerv:"iendus" }
  };
  const PF = { "ind.perf":"ī istī it imus istis ērunt", "ind.plqpf":"eram erās erat erāmus erātis erant", "ind.fut2":"erō eris erit erimus eritis erint",
               "konj.perf":"erim eris erit erimus eritis erint", "konj.plqpf":"issem issēs isset issēmus issētis issent" };
  const ESSE = { "ind.praes":"sum es est sumus estis sunt", "ind.impf":"eram erās erat erāmus erātis erant", "ind.fut":"erō eris erit erimus eritis erunt",
                 "konj.praes":"sim sīs sit sīmus sītis sint", "konj.impf":"essem essēs esset essēmus essētis essent" };
  const PASSPF = {"ind.perf":"ind.praes", "ind.plqpf":"ind.impf", "ind.fut2":"ind.fut", "konj.perf":"konj.praes", "konj.plqpf":"konj.impf"};
  const sp = s=>s.split(" ");
  // unregelmäßige Präsens-Systeme (vollständige Formen; Präfix wird vorangestellt)
  const IRR = {
    ire:{ "ind.praes.act":"eō īs it īmus ītis eunt", "ind.impf.act":"ībam ībās ībat ībāmus ībātis ībant", "ind.fut.act":"ībō ībis ībit ībimus ībitis ībunt",
          "konj.praes.act":"eam eās eat eāmus eātis eant", "konj.impf.act":"īrem īrēs īret īrēmus īrētis īrent", imp:"ī īte", inf:"īre", ppa:"iēns euntis", ger:"eundī",
          "ind.praes.pass":"eor īris ītur īmur īminī euntur", "ind.impf.pass":"ībar ībāris ībātur ībāmur ībāminī ībantur", "ind.fut.pass":"ībor īberis ībitur ībimur ībiminī ībuntur",
          "konj.praes.pass":"ear eāris eātur eāmur eāminī eantur", "konj.impf.pass":"īrer īrēris īrētur īrēmur īrēminī īrentur", infp:"īrī", gerv:"eundus" },
    ferre:{ "ind.praes.act":"ferō fers fert ferimus fertis ferunt", "ind.impf.act":"ferēbam ferēbās ferēbat ferēbāmus ferēbātis ferēbant", "ind.fut.act":"feram ferēs feret ferēmus ferētis ferent",
          "konj.praes.act":"feram ferās ferat ferāmus ferātis ferant", "konj.impf.act":"ferrem ferrēs ferret ferrēmus ferrētis ferrent",
          "ind.praes.pass":"feror ferris fertur ferimur feriminī feruntur", "ind.impf.pass":"ferēbar ferēbāris ferēbātur ferēbāmur ferēbāminī ferēbantur", "ind.fut.pass":"ferar ferēris ferētur ferēmur ferēminī ferentur",
          "konj.praes.pass":"ferar ferāris ferātur ferāmur ferāminī ferantur", "konj.impf.pass":"ferrer ferrēris ferrētur ferrēmur ferrēminī ferrentur",
          imp:"fer ferte", inf:"ferre", infp:"ferrī", ppa:"ferēns ferentis", ger:"ferendī", gerv:"ferendus" },
    velle:{ "ind.praes.act":"volō vīs vult volumus vultis volunt", "ind.impf.act":"volēbam volēbās volēbat volēbāmus volēbātis volēbant", "ind.fut.act":"volam volēs volet volēmus volētis volent",
          "konj.praes.act":"velim velīs velit velīmus velītis velint", "konj.impf.act":"vellem vellēs vellet vellēmus vellētis vellent", inf:"velle", ppa:"volēns volentis" },
    nolle:{ "ind.praes.act":"nōlō nōn·vīs nōn·vult nōlumus nōn·vultis nōlunt", "ind.impf.act":"nōlēbam nōlēbās nōlēbat nōlēbāmus nōlēbātis nōlēbant", "ind.fut.act":"nōlam nōlēs nōlet nōlēmus nōlētis nōlent",
          "konj.praes.act":"nōlim nōlīs nōlit nōlīmus nōlītis nōlint", "konj.impf.act":"nōllem nōllēs nōllet nōllēmus nōllētis nōllent", imp:"nōlī nōlīte", inf:"nōlle", ppa:"nōlēns nōlentis" },
    malle:{ "ind.praes.act":"mālō māvīs māvult mālumus māvultis mālunt", "ind.impf.act":"mālēbam mālēbās mālēbat mālēbāmus mālēbātis mālēbant", "ind.fut.act":"mālam mālēs mālet mālēmus mālētis mālent",
          "konj.praes.act":"mālim mālīs mālit mālīmus mālītis mālint", "konj.impf.act":"māllem māllēs māllet māllēmus māllētis māllent", inf:"mālle" },
    fieri:{ "ind.praes.act":"fīō fīs fit fīmus fītis fīunt", "ind.impf.act":"fīēbam fīēbās fīēbat fīēbāmus fīēbātis fīēbant", "ind.fut.act":"fīam fīēs fīet fīēmus fīētis fīent",
          "konj.praes.act":"fīam fīās fīat fīāmus fīātis fīant", "konj.impf.act":"fierem fierēs fieret fierēmus fierētis fierent", imp:"fī fīte", inf:"fierī" },
    posse:{ "ind.praes.act":"possum potes potest possumus potestis possunt", "ind.impf.act":"poteram poterās poterat poterāmus poterātis poterant", "ind.fut.act":"poterō poteris poterit poterimus poteritis poterunt",
          "konj.praes.act":"possim possīs possit possīmus possītis possint", "konj.impf.act":"possem possēs posset possēmus possētis possent", inf:"posse" },
    dare:{ "ind.praes.act":"dō dās dat damus datis dant", "ind.impf.act":"dabam dabās dabat dabāmus dabātis dabant", "ind.fut.act":"dabō dabis dabit dabimus dabitis dabunt",
          "konj.praes.act":"dem dēs det dēmus dētis dent", "konj.impf.act":"darem darēs daret darēmus darētis darent",
          "ind.praes.pass":"dor daris datur damur daminī dantur", "ind.impf.pass":"dabar dabāris dabātur dabāmur dabāminī dabantur", "ind.fut.pass":"dabor daberis dabitur dabimur dabiminī dabuntur",
          "konj.praes.pass":"der dēris dētur dēmur dēminī dentur", "konj.impf.pass":"darer darēris darētur darēmur darēminī darentur",
          imp:"dā date", inf:"dare", infp:"darī", ppa:"dāns dantis", ger:"dandī", gerv:"dandus" }
  };
  // ohne (persönliches) Passiv – das Trainingsprogramm fragt dort kein Passiv ab
  const INTRANS0 = ["esse","posse","ire","venire","accidere","cadere","currere","stare","sedere","manere","iacere","dormire","ambulare","properare","festinare","vivere","parere","placere","nocere","studere","crescere","surgere","cedere","incedere","procedere","discedere","accedere","succedere","evenire","pervenire","convenire","advenire","invenire_","valere","florere","patere","latere","tacere","silere","errare","habitare","laborare","pugnare","navigare","clamare","cenare","exspectare_","fugere_","ruere","contendere","pergere","redire","exire","abire","adire_","inire_","perire","transire_","subire_","interire","prodire","fieri","velle","nolle","malle","egere","carere","abundare","constare","consistere","resistere","pertinere","pendere","dolere","gaudere","audere","solere","fidere","confidere","diffidere","durare","vigilare","militare","regnare","triumphare","oboedire","servire","dominari","prodesse","adesse","abesse","deesse","interesse","praeesse","obesse","superesse","subesse","inesse","nubere","occidere_","desinere","quiescere","senescere","pallere","tremere","timere_","sedere","dormire","esurire","sitire"];
  const INTRANS = new Set(INTRANS0.map(w=>plain(w)));
  const TRANS_IRE = new Set(["ad","in","praeter","trans","sub","ob","circum"]);     // adīre, inīre … haben ein Passiv (aditur)

  // Infinitiv/1. Sg./Perfekt/Supinum aus der Vokabel (Wendungen mit mehreren Wörtern werden nicht gebildet)
  function parseVerb(parts, extra){
    const inf = parts[0], p1 = parts[1]||"", pf = parts[2]||"", sup = parts[3]||"";
    if(!inf || /\s/.test(inf) || /\s/.test(p1)) return null;
    const pi = plain(inf), p1p = plain(p1);
    let cls = null, base = "", dep = false, irr = null, pre = "", pre1 = "";
    if(pi==="esse" || (pi.endsWith("esse") && p1p.endsWith("sum") && !pi.endsWith("isse"))){
      if(pi==="posse"){ irr = "posse"; }
      else { irr = "esse"; pre = cut(inf, 4); pre1 = cut(p1, 3); }
    }
    else if(pi==="posse") irr = "posse";
    else if(pi.endsWith("ire") && p1p.endsWith("eo") && plain(cut(inf, 3))===plain(cut(p1, 2)) && pi!=="ire" || pi==="ire"){ irr = "ire"; pre = cut(inf, 3); }
    else if(pi.endsWith("ferre") && p1p.endsWith("fero")){ irr = "ferre"; pre = cut(inf, 5); }
    else if(pi==="uelle") irr = "velle";
    else if(pi==="nolle") irr = "nolle";
    else if(pi==="malle") irr = "malle";
    else if(pi==="fieri") irr = "fieri";
    else if((pi==="dare" || pi==="circumdare") && p1p.endsWith("do")){ irr = "dare"; pre = cut(inf, 4); }
    else if(pi.endsWith("isse") && !p1) return null;                                     // nur Perfekt (meminisse) – nicht bilden
    else if(/(are|ere|ire)$/.test(pi)){
      if(pi.endsWith("are") && p1p.endsWith("o")) cls = "a";
      else if(pi.endsWith("ere") && p1p.endsWith("eo")) cls = "e";
      else if(pi.endsWith("ire") && p1p.endsWith("io")) cls = "i";
      else if(pi.endsWith("ere") && p1p.endsWith("io")) cls = "m";
      else if(pi.endsWith("ere") && p1p.endsWith("o")) cls = "k";
      else return null;
      base = cut(inf, 3);
    }
    else if(/(ari|eri|iri|i)$/.test(pi) && p1p.endsWith("or")){       // Deponens
      dep = true;
      if(pi.endsWith("ari")){ cls = "a"; base = cut(inf, 3); }
      else if(pi.endsWith("eri") && p1p.endsWith("eor")){ cls = "e"; base = cut(inf, 3); }
      else if(pi.endsWith("iri") && p1p.endsWith("ior")){ cls = "i"; base = cut(inf, 3); }
      else if(p1p.endsWith("ior")){ cls = "m"; base = cut(inf, 1); }
      else { cls = "k"; base = cut(inf, 1); }
    }
    else return null;
    if(!cls && !irr) return null;
    // Perfektstamm / PPP
    let perf = "", ppp = "";
    const pfw = pf.split(/\s+/);
    let semi = false;
    if(dep || irr==="fieri"){ if(pfw[0] && /us$/.test(plain(pfw[0]))) ppp = cut(pfw[0], 2); }
    else if(pfw[0] && /us$/.test(plain(pfw[0])) && plain(pfw[1]||"")==="sum"){ semi = true; ppp = cut(pfw[0], 2); }   // gaudēre, gāvīsus sum
    else {
      if(pfw[0] && /i$/.test(plain(pfw[0]))) perf = cut(pfw[0], 1);
      if(sup && /um$/.test(plain(sup))) ppp = cut(sup, 2);
      else if(sup && /us$/.test(plain(sup))) ppp = cut(sup, 2);
      else if(perf && cls==="a" && /av$/.test(plain(perf))) ppp = cut(perf, 2)+"āt";            // vocāvī → vocātum
      else if(perf && cls==="i" && /iv$/.test(plain(perf))) ppp = cut(perf, 2)+"īt";            // audīvī → audītum
    }
    if(irr==="esse" && !perf && !pre) perf = "fu";
    const lex = {pos:"verb", fw:extra.fw, inf, p1, cls, base, dep, irr, pre, pre1, perf, ppp};
    if(semi) lex.semi = true;
    // facere (auch calefacere, patefacere) hat im Präsensstamm kein eigenes Passiv: fīō, fierī
    if(cls==="m" && /facere$/.test(pi)) lex.fio = cut(inf, 6);
    const ireT = irr==="ire" && TRANS_IRE.has(plain(pre));
    lex.noPass = dep || semi || ["esse","posse","velle","nolle","malle","fieri"].includes(irr) || irr==="ire" && !ireT || INTRANS.has(plain(inf));
    return lex;
  }
  function verbForms(x){
    const F = {}, add = (k, v, alt)=>{ if(!v) return; F[k] = [v].concat(alt||[]); };
    const fill = (key, list, pre)=>{ sp(list).forEach((e, i)=>add(key+"."+P[i], (pre||"")+e.replace("·", " "))); };
    if(x.irr==="esse"){
      const pre = x.pre, pre1 = x.pre1;
      Object.entries(ESSE).forEach(([k, l])=>sp(l).forEach((e, i)=>add(k+".act."+P[i], (/^s/.test(e) ? pre1 : pre)+e)));
      add("imp.2s", pre+"es"); add("imp.2p", pre+"este"); add("inf.praes.act", pre+"esse");
      if(!pre){ add("inf.fut.act", "futūrum esse", ["fore"]); add("pfa", "futūrus"); }
    } else if(x.irr && IRR[x.irr]){
      const T = IRR[x.irr], pre = x.pre||"";
      Object.keys(T).forEach(k=>{ if(/^(ind|konj)\./.test(k)){ if(/pass$/.test(k) && x.noPass) return; fill(k, T[k], pre); } });
      if(T.imp){ const [a, b] = sp(T.imp); add("imp.2s", pre+a); add("imp.2p", pre+b); }
      if(T.inf) add("inf.praes.act", pre+T.inf);
      if(T.infp && !x.noPass) add("inf.praes.pass", pre+T.infp);
      if(T.ppa){ const [n, g] = sp(T.ppa); add("ppa", pre+n, [pre+g]); }
      if(T.ger) add("ger", pre+T.ger);
      if(T.gerv && !x.noPass) add("gerv", pre+T.gerv);
      if(x.irr==="fieri"){ /* Perfekt: factus sum */ }
    } else {
      const T = PR[x.cls], b = x.base;
      Object.keys(T).forEach(k=>{
        if(!/^(ind|konj)\./.test(k)) return;
        if(x.dep){ if(/pass$/.test(k)) fill(k.replace(/pass$/, "act"), T[k], b); return; }
        if(/pass$/.test(k) && x.noPass) return;
        fill(k, T[k], b);
      });
      if(x.dep){ const [a, c] = sp(T.impd); add("imp.2s", b+a); add("imp.2p", b+c); add("inf.praes.act", b+T.infp); }
      else {
        const [a, c] = sp(T.imp), pi = plain(x.inf);
        const short = /(dic|duc)ere$/.test(pi) || /facere$/.test(pi);                      // dīc!, dūc!, fac! (auch addūc!, calefac!)
        add("imp.2s", short ? b : b+a); add("imp.2p", b+c);
        add("inf.praes.act", b+T.inf); if(!x.noPass) add("inf.praes.pass", b+T.infp);
      }
      const [n, g] = sp(T.ppa); add("ppa", b+n, [b+g]);
      add("ger", b+T.ger);
      if(!x.noPass || x.dep) add("gerv", b+T.gerv);
      if(x.fio!=null && !x.noPass){      // Passiv von facere: fīō, fīēbam, fīam … fierī
        const Fi = IRR.fieri;
        ["ind.praes", "ind.impf", "ind.fut", "konj.praes", "konj.impf"].forEach(k=>fill(k+".pass", Fi[k+".act"], x.fio));
        add("inf.praes.pass", x.fio+"fierī");
      }
    }
    // Perfektstamm (aktiv)
    if(x.perf && !x.dep){
      const st = x.perf, ii = x.irr==="ire" || /i$/.test(plain(st)) && x.irr==="ire";
      Object.entries(PF).forEach(([k, l])=>sp(l).forEach((e, i)=>{
        let v = st+e, alt = [];
        if(x.irr==="ire" && /^(istī|istis|issem|issēs|isset|issēmus|issētis|issent)$/.test(e)){ alt = [v]; v = cut(st, 1)+"ī"+e.slice(1); }   // redīstī (rediistī)
        add(k+".act."+P[i], v, alt);
      }));
      if(x.irr==="ire") add("inf.perf.act", cut(st, 1)+"īsse", [st+"isse"]); else add("inf.perf.act", st+"isse");
    }
    // PPP: Passiv-Perfekt bzw. Deponens-Perfekt, PFA
    if(x.ppp){
      const S = x.ppp, voice = (x.dep || x.semi || x.irr==="fieri") ? "act" : "pass";
      if(voice==="act" || !x.noPass){
        Object.entries(PASSPF).forEach(([k, src])=>sp(ESSE[src]).forEach((e, i)=>{
          const pl = i>=3, m = S+(pl ? "ī" : "us"), f = S+(pl ? "ae" : "a"), n = S+(pl ? "a" : "um");
          add(k+"."+voice+"."+P[i], m+" "+e, [f+" "+e, n+" "+e]);
        }));
        if(voice==="pass") add("inf.perf.pass", S+"um esse", [S+"am esse", S+"a esse", S+"ōs esse", S+"ās esse"]);
        else add("inf.perf.act", S+"um esse", [S+"am esse"]);
        if(voice==="pass") add("ppp", S+"us", [S+"a", S+"um"]);
        else add("ppp", S+"us", [S+"a", S+"um"]);
      }
      if(x.irr!=="fieri"){ add("pfa", S+"ūrus", [S+"ūra", S+"ūrum"]); add("inf.fut.act", S+"ūrum esse", [S+"ūram esse"]); }
    }
    return F;
  }

  /* ---------- Substantive ---------- */
  const C = ["nom","gen","dat","akk","abl"];
  const DEKL = {
    a:  {s:"a ae ae am ā", p:"ae ārum īs ās īs"},
    o:  {s:"us ī ō um ō", p:"ī ōrum īs ōs īs", vok:"e"},
    oer:{s:"- ī ō um ō", p:"ī ōrum īs ōs īs"},
    on: {s:"um ī ō um ō", p:"a ōrum īs a īs"},
    k:  {s:"- is ī em e", p:"ēs um ibus ēs ibus"},
    ki: {s:"- is ī em e", p:"ēs ium ibus ēs ibus"},
    kn: {s:"- is ī - e", p:"a um ibus a ibus"},
    kni:{s:"- is ī - ī", p:"ia ium ibus ia ibus"},
    knm:{s:"- is ī - e", p:"a ium ibus a ibus"},
    u:  {s:"us ūs uī um ū", p:"ūs uum ibus ūs ibus"},
    un: {s:"ū ūs ū ū ū", p:"ua uum ibus ua ibus"},
    e:  {s:"ēs eī eī em ē", p:"ēs ērum ēbus ēs ēbus"},
    ev: {s:"ēs ēī ēī em ē", p:"ēs ērum ēbus ēs ēbus"}
  };
  const DEKL_NAME = {a:"a-Deklination", o:"o-Deklination", oer:"o-Deklination", on:"o-Deklination", k:"3. Deklination", ki:"3. Deklination (i-Stamm)", kn:"3. Deklination", knm:"3. Deklination", kni:"3. Deklination (i-Stamm)", u:"u-Deklination", un:"u-Deklination", e:"e-Deklination", ev:"e-Deklination"};
  const PURE_I = new Set(["turris","puppis","sitis","securis","febris","tussis","tiberis","neapolis"]);   // Akk. -im, Abl. -ī
  const ISTEM_X = new Set(["mus","nix","lis","fraus","dos","mas","glis","faux"]);                         // Gen. Pl. -ium trotz einem Konsonanten
  const UM_PL = new Set(["pater","mater","frater","canis","iuuenis","senex","panis","accipiter","uates","sedes"]);   // trotz Regel -um
  const IRR_N = {
    deus:{s:["deus","deī","deō","deum","deō"], p:["dī","deōrum","dīs","deōs","dīs"], alt:{"nom.p":["deī","diī"], "dat.p":["deīs","diīs"], "abl.p":["deīs","diīs"]}, vok:"deus", g:"m", d:"o-Deklination (unregelmäßig)"},
    domus:{s:["domus","domūs","domuī","domum","domō"], p:["domūs","domuum","domibus","domōs","domibus"], alt:{"abl.s":["domū"], "gen.p":["domōrum"], "akk.p":["domūs"]}, g:"f", d:"u-Deklination (mit o-Formen)"},
    uis:{s:["vīs","–","–","vim","vī"], p:["vīrēs","vīrium","vīribus","vīrēs","vīribus"], g:"f", d:"3. Deklination (unregelmäßig)"},
    iuppiter:{s:["Iuppiter","Iovis","Iovī","Iovem","Iove"], g:"m", sg:true, d:"3. Deklination (unregelmäßig)"},
    bos:{s:["bōs","bovis","bovī","bovem","bove"], p:["bovēs","boum","bōbus","bovēs","bōbus"], alt:{"dat.p":["būbus"], "abl.p":["būbus"]}, g:"m", d:"3. Deklination (unregelmäßig)"}
  };
  const sylls = w=>(plain(w).match(/[aeiouy]+/g)||[]).length;
  function nounCls(nom, gen, g, pl){
    const n = plain(nom), ge = plain(gen);
    if(pl){
      if(ge.endsWith("arum")) return "a";
      if(ge.endsWith("orum")) return g==="n" || n.endsWith("a") ? "on" : "o";
      if(ge.endsWith("uum")) return "u";
      if(ge.endsWith("erum")) return "e";
      if(ge.endsWith("ium")) return g==="n" ? "kni" : "ki";
      if(ge.endsWith("um")) return g==="n" ? "kn" : "k";
      return null;
    }
    if(ge.endsWith("ae") && n.endsWith("a")) return "a";
    if(ge.endsWith("ei") && n.endsWith("es")) return /[aeiou]ei$/.test(ge) ? "ev" : "e";
    if(ge.endsWith("i") && !ge.endsWith("is")){
      if(n.endsWith("um") && (g==="n" || !g)) return "on";
      if(n.endsWith("us")) return "o";
      if(/(er|ir)$/.test(n)) return "oer";
      return null;
    }
    if(ge.endsWith("us") && (n.endsWith("us") || n.endsWith("u"))){ if(gen.normalize("NFC").endsWith("ūs") || ge===n || n.endsWith("u")) return n.endsWith("u") ? "un" : "u"; }
    if(ge.endsWith("is")){
      const st = ge.slice(0, -2);
      if(g==="n") return /(e|al|ar)$/.test(n) && sylls(nom)<=sylls(gen) ? "kni" : /[^aeiou][^aeiou]$/.test(st) ? "knm" : "kn";   // os, ossis → ossium
      if(UM_PL.has(n)) return "k";
      if(ISTEM_X.has(n)) return "ki";
      if(/(is|es)$/.test(n) && sylls(nom)===sylls(gen)) return "ki";                    // gleichsilbig: cīvis, nūbēs
      if(/[^aeiou][^aeiourl]$/.test(st) && !/(qu|gu)$/.test(st)) return "ki";            // zwei Konsonanten: urbs, mōns, nox
      return "k";
    }
    return null;
  }
  function parseNoun(parts, g, pl, extra){
    const nom = parts[0], gen = parts[1];
    if(!nom || /\s/.test(nom)) return null;
    const key = plain(nom);
    if(IRR_N[key]) return {pos:"noun", fw:extra.fw, nom, gen:gen||IRR_N[key].s[1], g:g||IRR_N[key].g, irrN:key, pl:false, dekl:IRR_N[key].d};   // auch „vīs f.“
    if(!gen || /\s/.test(gen)) return null;
    const cls = nounCls(nom, gen, g, pl); if(!cls) return null;
    let stem;
    if(pl){ const ge = plain(gen); const k = ge.endsWith("ium") ? 3 : ge.endsWith("uum") ? 3 : ge.endsWith("arum")||ge.endsWith("orum")||ge.endsWith("erum") ? 4 : 2; stem = cut(gen, k); }
    else if(cls==="a") stem = cut(gen, 2);
    else if(cls==="o"||cls==="on"||cls==="oer") stem = cut(gen, 1);
    else if(cls==="u") stem = cut(nom, 2);
    else if(cls==="un") stem = cut(nom, 1);
    else if(cls==="e"||cls==="ev") stem = cut(gen, 2);
    else stem = cut(gen, 2);
    if(!g){ g = cls==="a"||cls==="e"||cls==="ev" ? "f" : cls==="on"||cls==="kn"||cls==="knm"||cls==="kni"||cls==="un" ? "n" : cls==="o"||cls==="oer"||cls==="u" ? "m" : ""; }
    if(!g) return null;
    return {pos:"noun", fw:extra.fw, nom, gen, g, cls, stem, pl, dekl:DEKL_NAME[cls]};
  }
  function nounForms(x){
    const F = {};
    if(x.irrN){
      const T = IRR_N[x.irrN];
      C.forEach((c, i)=>{ if(T.s[i]!=="–") F[c+".s"] = [T.s[i]]; if(T.p) F[c+".p"] = [T.p[i]]; });
      Object.entries(T.alt||{}).forEach(([k, a])=>{ if(F[k]) F[k] = F[k].concat(a); });
      F["vok.s"] = [T.vok || T.s[0]]; if(T.p) F["vok.p"] = [T.p[0]];
      return F;
    }
    const D = DEKL[x.cls], s = sp(D.s), p = sp(D.p), st = x.stem;
    if(!x.pl) C.forEach((c, i)=>{ F[c+".s"] = [s[i]==="-" ? x.nom : st+s[i]]; });
    if(!x.pl && /^(kn|knm|kni)$/.test(x.cls)) F["akk.s"] = [x.nom];
    if(!x.pl && x.cls==="ki" && PURE_I.has(plain(x.nom))){ F["akk.s"] = [st+"im"]; F["abl.s"] = [st+"ī"]; }   // turrim, turrī
    C.forEach((c, i)=>{ F[c+".p"] = [st+p[i]]; });
    if(x.pl){ F["nom.p"] = [x.nom]; F["gen.p"] = [x.gen]; }
    if(!x.pl){
      let v = x.nom;
      if(x.cls==="o"){ v = /ius$/.test(plain(x.nom)) && x.g==="m" ? cut(x.nom, 3)+"ī" : st+"e"; }
      F["vok.s"] = [v];
    }
    F["vok.p"] = F["nom.p"];
    if(x.cls==="ki" && /^(kn)$/.test(x.cls)){}
    if((x.cls==="k" || x.cls==="ki") && !x.pl && /^(parens|ciuitas)$/.test(plain(x.nom))) F["gen.p"] = F["gen.p"].concat([st+(x.cls==="k" ? "ium" : "um")]);
    return F;
  }

  /* ---------- Adjektive ---------- */
  const PRON_ADJ = new Set(["unus","solus","totus","ullus","nullus","alius","alter","uter","neuter","uterque"]);
  function parseAdj(parts, extra){
    const [a, b, c] = parts, pa = plain(a||""), pb = plain(b||""), pc = plain(c||"");
    if(!a || /\s/.test(a) || !b || /\s/.test(b) || (c && /\s/.test(c))) return null;
    if(c && pb.endsWith("a") && (pc.endsWith("um") || pa==="alius" && pc==="aliud") && (pa.endsWith("us") || pa.endsWith("er"))){
      const stem = cut(b, 1);
      return {pos:"adj", fw:extra.fw, typ:"ao", m:a, stem, pron:PRON_ADJ.has(pa), dekl:"a-/o-Deklination"};
    }
    if(c && pc.endsWith("e") && pb.endsWith("is")){                                  // ācer, ācris, ācre / brevis, brevis, breve
      return {pos:"adj", fw:extra.fw, typ:"3", m:a, f:b, n:c, stem:cut(c, 1), dekl:"3. Deklination ("+(pa===pb ? "zweiendig" : "dreiendig")+")"};
    }
    if(!c && pa.endsWith("is") && pb.endsWith("e")){                                 // fortis, forte
      return {pos:"adj", fw:extra.fw, typ:"3", m:a, f:a, n:b, stem:cut(b, 1), dekl:"3. Deklination (zweiendig)"};
    }
    if(!c && pb.endsWith("is") && !pa.endsWith("is")){                               // fēlīx, fēlīcis
      const st = cut(b, 2), cons = /^(uetus|diues|pauper|princeps|particeps|compos|superstes|memor)$/.test(pa);
      return {pos:"adj", fw:extra.fw, typ:"3e", m:a, stem:st, cons, dekl:"3. Deklination (einendig)"};
    }
    return null;
  }
  const G3 = ["m","f","n"];
  function adjForms(x){
    const F = {}, set = (k, v, alt)=>{ F[k] = [v].concat(alt||[]); };
    if(x.typ==="ao"){
      const st = x.stem, er = /er$/.test(plain(x.m));
      const m = {s:[x.m, st+"ī", st+"ō", st+"um", st+"ō"], p:[st+"ī", st+"ōrum", st+"īs", st+"ōs", st+"īs"]};
      const f = {s:[st+"a", st+"ae", st+"ae", st+"am", st+"ā"], p:[st+"ae", st+"ārum", st+"īs", st+"ās", st+"īs"]};
      const n = {s:[st+"um", st+"ī", st+"ō", st+"um", st+"ō"], p:[st+"a", st+"ōrum", st+"īs", st+"a", st+"īs"]};
      if(x.pron){ const al = plain(x.m)==="alius"; [m, f, n].forEach(T=>{ T.s[1] = al ? "alterīus" : st+"īus"; T.s[2] = st+"ī"; }); if(al){ n.s[0] = n.s[3] = st+"ud"; } }
      [["m", m], ["f", f], ["n", n]].forEach(([g, T])=>C.forEach((c, i)=>{ set(c+".s."+g, T.s[i]); set(c+".p."+g, T.p[i]); }));
      set("vok.s.m", er ? x.m : st+"e"); set("vok.s.f", f.s[0]); set("vok.s.n", n.s[0]);
      G3.forEach(g=>set("vok.p."+g, F["nom.p."+g][0]));
      if(!x.pron) compare(F, x, st, er ? x.m : "");
      return F;
    }
    const st = x.stem, cons = x.cons, pm = plain(x.m);
    const nomS = {m:x.m, f:x.typ==="3e" ? x.m : x.f, n:x.typ==="3e" ? x.m : x.n};
    G3.forEach(g=>{
      set("nom.s."+g, nomS[g]); set("gen.s."+g, st+"is"); set("dat.s."+g, st+"ī");
      set("akk.s."+g, g==="n" ? nomS.n : st+"em"); set("abl.s."+g, st+(cons && pm!=="memor" ? "e" : "ī"));   // memor: memorī
      set("nom.p."+g, g==="n" ? st+(cons ? "a" : "ia") : st+"ēs"); set("gen.p."+g, st+(cons || pm==="celer" ? "um" : "ium"));   // celer: celerum
      set("dat.p."+g, st+"ibus"); set("akk.p."+g, g==="n" ? st+(cons ? "a" : "ia") : st+"ēs", g==="n" ? [] : [st+"īs"]); set("abl.p."+g, st+"ibus");
    });
    G3.forEach(g=>{ set("vok.s."+g, nomS[g]); set("vok.p."+g, F["nom.p."+g][0]); });
    compare(F, x, st, /er$/.test(plain(x.m)) ? x.m : "");
    return F;
  }
  // Steigerung und Adverb (nur Nominativ m/f/n)
  const IRR_CMP = {bonus:["melior","melius","optimus","bene"], malus:["peior","peius","pessimus","male"], magnus:["maior","maius","maximus","magnopere"],
                   paruus:["minor","minus","minimus","paulum"], multus:["–","plūs","plūrimus","multum"], facilis:["facilior","facilius","facillimus","facile"],
                   difficilis:["difficilior","difficilius","difficillimus","difficulter"], uetus:["vetustior","vetustius","veterrimus",""],
                   diues:["dīvitior","dīvitius","dīvitissimus",""], pauper:["pauperior","pauperius","pauperrimus",""]};
  // ohne Steigerung (Ordnungszahlen, Superlative, Stoffadjektive …); Wert = Adverb oder ""
  const NO_CMP = {omnis:"", cunctus:"", medius:"", ceterus:"cēterum", primus:"prīmum", secundus:"", tertius:"", quartus:"", quintus:"", sextus:"", septimus:"",
                  octauus:"", nonus:"", decimus:"", summus:"", infimus:"", imus:"", supremus:"", extremus:"", ultimus:"", proximus:"", postremus:"", optimus:"",
                  pessimus:"", maximus:"", minimus:"", plurimus:"", aureus:"", argenteus:"", ferreus:"", ligneus:"", aeneus:"", marmoreus:"", princeps:"",
                  particeps:"", compos:"", superstes:"", memor:"memoriter", uiuus:"", mortuus:"", romanus:"Rōmānē", graecus:"Graecē", latinus:"Latīnē"};
  const ADV_X = {audax:"audācter"};
  const ILLIMUS = /^(facilis|difficilis|similis|dissimilis|humilis|gracilis)$/;
  function compare(F, x, st, erM){
    const pm = plain(x.m), I = IRR_CMP[pm];
    if(pm in NO_CMP){ if(NO_CMP[pm]) F["adv"] = [NO_CMP[pm]]; return; }
    const raw = String(x.m).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    if(!I && x.typ==="ao" && /[eiu]us$/.test(raw) && !/[qg]uus$/.test(raw)){        // idōneus → magis idōneus, maximē idōneus
      F["komp"] = ["magis "+x.m, "magis "+st+"um"]; F["sup"] = ["maximē "+x.m, "maximē "+st+"a", "maximē "+st+"um"]; F["adv"] = [st+"ē"];
      return;
    }
    const sup = I ? I[2] : erM ? erM+"rimus" : ILLIMUS.test(pm) ? cut(x.m, 2)+"limus" : st+"issimus";
    if(!I || I[0]!=="–") F["komp"] = [I ? I[0] : st+"ior", I ? I[1] : st+"ius"]; else F["komp"] = [I[1]];
    F["sup"] = [sup, cut(sup, 2)+"a", cut(sup, 2)+"um"];
    const adv = I ? I[3] : ADV_X[pm] || (x.typ==="ao" ? st+"ē" : /nt$/.test(plain(st)) ? st+"er" : st+"iter");
    if(adv) F["adv"] = [adv];
  }

  /* ---------- Abkürzungen: „amīcus, -ī“, „vocāre, -ō, -āvī, -ātum“, „pulcher, -chra, -chrum“ ---------- */
  const NOM_END = ["us","um","is","es","ēs","ās","ūs","ōs","er","en","or","ul","al","ar","a","ō","e","ū"];
  function expand(head, end, i, parts){
    const ph = plain(head), pe = plain(end);
    if(!pe) return end;
    const inf = ph.match(/(are|ere|ire|ari|eri|iri)$/) || (/(o|or)$/.test(plain(parts[1]||"")) && i>1 ? null : null);
    if(inf && /^[aeiou]/.test(pe)) return cut(head, 3)+end;                         // vocāre → voc + āvī
    if(/^[aeiouy]/.test(pe)){
      if(/[aeiou]x$/.test(ph) && ph[ph.length-2]===pe[0]) return cut(head, 2)+end;      // fēlīx, -īcis
      const e = NOM_END.find(x=>ph.endsWith(plain(x)) && ph.length>plain(x).length);
      if(e) return cut(head, plain(e).length)+end;
      return head+end;
    }
    const k = ph.lastIndexOf(pe[0]);                                                   // pulcher, -chra · ager, -grī · dīcere, -cō
    if(k>=1) return cut(head, ph.length-k)+end;
    return end;
  }

  /* ---------- Vokabel lesen ---------- */
  function parse(fw){
    let t = String(fw||"").replace(/\([^)]*\)/g, " ").replace(/\b(m\.\s*(Gen|Dat|Akk|Abl)\.?|Gen\.\s*\S+|Dat\.\s*\S+|Adv\.|Präp\.|Subj\.|Konj\.)/g, " ").replace(/\s+/g, " ").trim();
    let g = "", pl = false;
    const gm = t.match(/\s+(?:([mfn])\.?(?:\s*[\/,]?\s*([mfn])\.?)?)(?:\s+(Pl|Sg)\.?)?\s*$/);
    if(gm && (gm[1])){ g = gm[1]+(gm[2] ? "/"+gm[2] : ""); pl = gm[3]==="Pl"; t = t.slice(0, gm.index).trim(); }
    else { const pm = t.match(/\s+Pl\.?\s*$/); if(pm){ pl = true; t = t.slice(0, pm.index).trim(); } }
    const parts = t.split(",").map(s=>s.trim()).filter(Boolean);
    if(!parts.length) return null;
    for(let i = 1; i<parts.length; i++) if(/^[-–~]\s*\S/.test(parts[i])) parts[i] = expand(parts[0], parts[i].replace(/^[-–~]\s*/, ""), i, parts);
    const extra = {fw};
    const head = plain(parts[0]);
    if(PRONOUNS[head] && parts.length<=4) return {pos:"pron", fw, id:head, dekl:PRONOUNS[head].d};
    if(/(are|ere|ire|ari|eri|iri|i|esse|sse|lle|rre|isse)$/.test(head) && parts.length>=2 && /(o|or|m|eo|io)$/.test(plain(parts[1])) && !g) return parseVerb(parts, extra);
    if(g || pl){ const gg = g.split("/")[0]; return parseNoun(parts, g ? (g.includes("/") ? gg : g) : "", pl, extra); }
    if(parts.length>=2){ const a = parseAdj(parts, extra); if(a) return a; }
    if(parts.length>=2){ const n = parseNoun(parts, "", false, extra); if(n && n.cls && /^(a|o|on|oer|u|e|ev)$/.test(n.cls)) return n; }
    return null;
  }
  function forms(x){
    if(!x) return {};
    if(x.pos==="verb") return verbForms(x);
    if(x.pos==="noun") return nounForms(x);
    if(x.pos==="adj") return adjForms(x);
    if(x.pos==="pron") return pronForms(x.id);
    return {};
  }

  /* ---------- Pronomen (feste Tabellen) ---------- */
  const PT = (s, d)=>({t:s, d});
  const PRONOUNS = {
    is:PT({m:"is eius eī eum eō | eī/iī eōrum eīs/iīs eōs eīs/iīs", f:"ea eius eī eam eā | eae eārum eīs/iīs eās eīs/iīs", n:"id eius eī id eō | ea eōrum eīs/iīs ea eīs/iīs"}, "Demonstrativpronomen is, ea, id"),
    hic:PT({m:"hic huius huic hunc hōc | hī hōrum hīs hōs hīs", f:"haec huius huic hanc hāc | hae hārum hīs hās hīs", n:"hoc huius huic hoc hōc | haec hōrum hīs haec hīs"}, "Demonstrativpronomen hic, haec, hoc"),
    ille:PT({m:"ille illīus illī illum illō | illī illōrum illīs illōs illīs", f:"illa illīus illī illam illā | illae illārum illīs illās illīs", n:"illud illīus illī illud illō | illa illōrum illīs illa illīs"}, "Demonstrativpronomen ille, illa, illud"),
    iste:PT({m:"iste istīus istī istum istō | istī istōrum istīs istōs istīs", f:"ista istīus istī istam istā | istae istārum istīs istās istīs", n:"istud istīus istī istud istō | ista istōrum istīs ista istīs"}, "Demonstrativpronomen iste, ista, istud"),
    ipse:PT({m:"ipse ipsīus ipsī ipsum ipsō | ipsī ipsōrum ipsīs ipsōs ipsīs", f:"ipsa ipsīus ipsī ipsam ipsā | ipsae ipsārum ipsīs ipsās ipsīs", n:"ipsum ipsīus ipsī ipsum ipsō | ipsa ipsōrum ipsīs ipsa ipsīs"}, "Pronomen ipse, ipsa, ipsum"),
    idem:PT({m:"īdem eiusdem eīdem eundem eōdem | eīdem/īdem eōrundem eīsdem/īsdem eōsdem eīsdem/īsdem", f:"eadem eiusdem eīdem eandem eādem | eaedem eārundem eīsdem/īsdem eāsdem eīsdem/īsdem", n:"idem eiusdem eīdem idem eōdem | eadem eōrundem eīsdem/īsdem eadem eīsdem/īsdem"}, "Pronomen īdem, eadem, idem"),
    qui:PT({m:"quī cuius cui quem quō | quī quōrum quibus quōs quibus", f:"quae cuius cui quam quā | quae quārum quibus quās quibus", n:"quod cuius cui quod quō | quae quōrum quibus quae quibus"}, "Relativpronomen quī, quae, quod"),
    quis:PT({m:"quis cuius cui quem quō | quī quōrum quibus quōs quibus", f:"quis cuius cui quem quō | quae quārum quibus quās quibus", n:"quid cuius cui quid quō | quae quōrum quibus quae quibus"}, "Fragepronomen quis, quid"),
    ego:PT({x:"ego meī mihi mē mē | nōs nostrī/nostrum nōbīs nōs nōbīs"}, "Personalpronomen ego (ich) / nōs (wir)"),
    tu:PT({x:"tū tuī tibi tē tē | vōs vestrī/vestrum vōbīs vōs vōbīs"}, "Personalpronomen tū (du) / vōs (ihr)"),
    sui:PT({x:"– suī sibi sē sē | – suī sibi sē sē"}, "Reflexivpronomen suī, sibi, sē")
  };
  PRONOUNS.nos = PRONOUNS.ego; PRONOUNS.uos = PRONOUNS.tu;
  function pronForms(id){
    const T = PRONOUNS[id].t, F = {};
    Object.entries(T).forEach(([g, s])=>{
      const [sg, pl] = s.split(" | ");
      [sg, pl].forEach((row, j)=>row.split(" ").forEach((v, i)=>{ if(v==="–") return; const vv = v.split("/"); F[C[i]+"."+(j ? "p" : "s")+(g==="x" ? "" : "."+g)] = vv; }));
    });
    return F;
  }

  /* ---------- Beschriftungen ---------- */
  const CASE = {nom:"Nominativ", gen:"Genitiv", dat:"Dativ", akk:"Akkusativ", abl:"Ablativ", vok:"Vokativ"};
  const NUM = {s:"Singular", p:"Plural"}, GEN = {m:"maskulin", f:"feminin", n:"neutrum"};
  const TEMP = {praes:"Präsens", impf:"Imperfekt", fut:"Futur I", perf:"Perfekt", plqpf:"Plusquamperfekt", fut2:"Futur II"};
  function label(key, short){
    const k = key.split(".");
    if(CASE[k[0]]) return (short ? ({nom:"Nom.", gen:"Gen.", dat:"Dat.", akk:"Akk.", abl:"Abl.", vok:"Vok."})[k[0]]+" "+(k[1]==="s" ? "Sg." : "Pl.") : CASE[k[0]]+" "+NUM[k[1]])+(k[2] ? " "+(short ? k[2]+"." : GEN[k[2]]) : "");
    if(k[0]==="ind" || k[0]==="konj"){
      const p = k[3], pers = p[0]+". Pers. "+(p[1]==="s" ? "Sg." : "Pl.");
      return pers+" "+(k[0]==="konj" ? "Konjunktiv " : "")+TEMP[k[1]]+(k[2]==="pass" ? " Passiv" : "");
    }
    if(k[0]==="imp") return "Imperativ "+(k[1]==="2s" ? "Singular" : "Plural");
    if(k[0]==="inf") return "Infinitiv "+({praes:"Präsens", perf:"Perfekt", fut:"Futur"})[k[1]]+" "+(k[2]==="act" ? "Aktiv" : "Passiv");
    return ({komp:"Komparativ", sup:"Superlativ", adv:"Adverb", ppa:"Partizip Präsens Aktiv (PPA)", ppp:"Partizip Perfekt Passiv (PPP)", pfa:"Partizip Futur Aktiv (PFA)", ger:"Gerundium (Genitiv)", gerv:"Gerundivum"})[k[0]] || key;
  }
  return {parse, forms, label, plain, PRONOUNS, pronForms, DEKL_NAME, CONJ:{a:"a-Konjugation", e:"e-Konjugation", i:"i-Konjugation", k:"konsonantische Konjugation", m:"gemischte Konjugation (kurzvokalische i-Konj.)"}};
})();
/* ================= Englisch: unregelmäßige Verben (die 50 wichtigsten zuerst) ================= */
var EN_IRR = [
["be","was/were","been","sein"],["have","had","had","haben"],["do","did","done","tun, machen"],["go","went","gone","gehen, fahren"],
["come","came","come","kommen"],["get","got","got/gotten","bekommen, werden"],["make","made","made","machen, herstellen"],["take","took","taken","nehmen"],
["give","gave","given","geben"],["see","saw","seen","sehen"],["say","said","said","sagen"],["know","knew","known","wissen, kennen"],
["think","thought","thought","denken, glauben"],["find","found","found","finden"],["tell","told","told","erzählen, sagen"],["become","became","become","werden"],
["leave","left","left","verlassen, abfahren"],["feel","felt","felt","(sich) fühlen"],["bring","brought","brought","bringen"],["begin","began","begun","beginnen"],
["keep","kept","kept","behalten"],["hold","held","held","halten"],["write","wrote","written","schreiben"],["stand","stood","stood","stehen"],
["hear","heard","heard","hören"],["let","let","let","lassen"],["mean","meant","meant","bedeuten, meinen"],["put","put","put","legen, stellen, setzen"],
["meet","met","met","treffen"],["run","ran","run","rennen, laufen"],["pay","paid","paid","bezahlen"],["sit","sat","sat","sitzen"],
["speak","spoke","spoken","sprechen"],["read","read","read","lesen"],["eat","ate","eaten","essen"],["drink","drank","drunk","trinken"],
["swim","swam","swum","schwimmen"],["buy","bought","bought","kaufen"],["sell","sold","sold","verkaufen"],["sleep","slept","slept","schlafen"],
["sing","sang","sung","singen"],["win","won","won","gewinnen"],["lose","lost","lost","verlieren"],["forget","forgot","forgotten","vergessen"],
["teach","taught","taught","unterrichten, lehren"],["catch","caught","caught","fangen"],["fly","flew","flown","fliegen"],["drive","drove","driven","(Auto) fahren"],
["ride","rode","ridden","reiten, (Rad) fahren"],["wear","wore","worn","tragen (Kleidung)"],
["send","sent","sent","schicken"],["spend","spent","spent","ausgeben, verbringen"],["build","built","built","bauen"],["understand","understood","understood","verstehen"],
["break","broke","broken","(zer)brechen"],["choose","chose","chosen","(aus)wählen"],["fall","fell","fallen","fallen"],["grow","grew","grown","wachsen, anbauen"],
["draw","drew","drawn","zeichnen"],["throw","threw","thrown","werfen"],["cut","cut","cut","schneiden"],["hit","hit","hit","schlagen, treffen"],
["hurt","hurt","hurt","verletzen, wehtun"],["cost","cost","cost","kosten"],["shut","shut","shut","schließen"],["set","set","set","setzen, stellen"],
["lend","lent","lent","(ver)leihen"],["lie","lay","lain","liegen"],["lay","laid","laid","legen"],["lead","led","led","führen"],
["rise","rose","risen","steigen, aufgehen"],["shine","shone","shone","scheinen"],["show","showed","shown","zeigen"],["shoot","shot","shot","schießen"],
["steal","stole","stolen","stehlen"],["stick","stuck","stuck","kleben, stecken"],["strike","struck","struck","schlagen, streiken"],["swing","swung","swung","schwingen"],
["tear","tore","torn","zerreißen"],["wake","woke","woken","aufwachen, wecken"],["bite","bit","bitten","beißen"],["blow","blew","blown","blasen, wehen"],
["bend","bent","bent","biegen, beugen"],["bet","bet","bet","wetten"],["bleed","bled","bled","bluten"],["burn","burnt/burned","burnt/burned","brennen, verbrennen"],
["burst","burst","burst","platzen"],["deal","dealt","dealt","handeln, austeilen"],["dig","dug","dug","graben"],["dream","dreamt/dreamed","dreamt/dreamed","träumen"],
["feed","fed","fed","füttern"],["fight","fought","fought","kämpfen"],["flee","fled","fled","fliehen"],["forbid","forbade","forbidden","verbieten"],
["forgive","forgave","forgiven","vergeben, verzeihen"],["freeze","froze","frozen","frieren, einfrieren"],["hang","hung","hung","hängen"],["hide","hid","hidden","(sich) verstecken"],
["kneel","knelt","knelt","knien"],["learn","learnt/learned","learnt/learned","lernen"],["leap","leapt/leaped","leapt/leaped","springen"],["light","lit","lit","anzünden"],
["mistake","mistook","mistaken","verwechseln"],["overcome","overcame","overcome","überwinden"],["quit","quit","quit","aufhören, kündigen"],["ring","rang","rung","klingeln, läuten"],
["seek","sought","sought","suchen"],["shake","shook","shaken","schütteln"],["sink","sank","sunk","sinken, versenken"],["slide","slid","slid","rutschen, gleiten"],
["smell","smelt/smelled","smelt/smelled","riechen"],["spell","spelt/spelled","spelt/spelled","buchstabieren"],["spill","spilt/spilled","spilt/spilled","verschütten"],["spit","spat","spat","spucken"],
["split","split","split","spalten, teilen"],["spoil","spoilt/spoiled","spoilt/spoiled","verderben, verwöhnen"],["spread","spread","spread","(sich) ausbreiten"],["spring","sprang","sprung","springen"],
["sting","stung","stung","stechen"],["stink","stank","stunk","stinken"],["swear","swore","sworn","schwören, fluchen"],["sweep","swept","swept","fegen, kehren"],
["upset","upset","upset","aufregen, verärgern"],["weep","wept","wept","weinen"],["wind","wound","wound","wickeln, (Uhr) aufziehen"],["withdraw","withdrew","withdrawn","zurückziehen, (Geld) abheben"],
["arise","arose","arisen","entstehen"],["awake","awoke","awoken","erwachen"],["bear","bore","borne","ertragen"],["beat","beat","beaten","schlagen, besiegen"],
["bind","bound","bound","binden"],["broadcast","broadcast","broadcast","senden, ausstrahlen"],["cling","clung","clung","sich klammern"],["creep","crept","crept","kriechen, schleichen"],
["forecast","forecast","forecast","vorhersagen"],["foresee","foresaw","foreseen","vorhersehen"],["grind","ground","ground","mahlen"],["lean","leant/leaned","leant/leaned","(sich) lehnen"],
["misunderstand","misunderstood","misunderstood","missverstehen"],["overtake","overtook","overtaken","überholen"],["prove","proved","proved/proven","beweisen"],["rewrite","rewrote","rewritten","umschreiben"],
["sew","sewed","sewn/sewed","nähen"],["shrink","shrank","shrunk","schrumpfen"],["speed","sped","sped","rasen"],["spin","spun","spun","(sich) drehen, spinnen"],
["swell","swelled","swollen/swelled","anschwellen"],["tread","trod","trodden","treten"],["undertake","undertook","undertaken","unternehmen"],["wake up","woke up","woken up","aufwachen"],
["dive","dived/dove","dived","tauchen, springen"],["breed","bred","bred","züchten"],["shed","shed","shed","vergießen, abwerfen"],["sow","sowed","sown/sowed","säen"],["rid","rid","rid","befreien (get rid of: loswerden)"],["mow","mowed","mown/mowed","mähen"],["strive","strove","striven","streben"],["forsake","forsook","forsaken","im Stich lassen"]
];

/* ================= Englisch: Zeitformen bilden ================= */
var EN_T = (()=>{
  // Grundform, 3. Person, Simple Past, Past Participle, -ing
  const V = `play plays played played playing|work works worked worked working|watch watches watched watched watching|live lives lived lived living|stop stops stopped stopped stopping|study studies studied studied studying|try tries tried tried trying|visit visits visited visited visiting|clean cleans cleaned cleaned cleaning|help helps helped helped helping|open opens opened opened opening|cook cooks cooked cooked cooking|walk walks walked walked walking|plan plans planned planned planning|carry carries carried carried carrying|dance dances danced danced dancing|wait waits waited waited waiting|go goes went gone going|come comes came come coming|see sees saw seen seeing|eat eats ate eaten eating|drink drinks drank drunk drinking|write writes wrote written writing|read reads read read reading|swim swims swam swum swimming|run runs ran run running|buy buys bought bought buying|make makes made made making|take takes took taken taking|do does did done doing|get gets got got getting|sleep sleeps slept slept sleeping|give gives gave given giving|find finds found found finding|meet meets met met meeting|leave leaves left left leaving|sing sings sang sung singing|speak speaks spoke spoken speaking|teach teaches taught taught teaching`.split("|").map(s=>s.split(" "));
  const SUBJ = ["I","you","he","she","we","they","Tom","my friends"];
  const third = s=>/^(he|she|it|Tom)$/.test(s);
  const be = s=>s==="I" ? "am" : third(s) ? "is" : "are";
  const was = s=>s==="I" || third(s) ? "was" : "were";
  const hv = s=>third(s) ? "has" : "have";
  // [Name, Gruppe, Signalwörter, Regel, bejaht, verneint, Frage]   (S = Subjekt, v = Verbformen)
  const T = [
    ["Simple Present", "easy", "every day, always, often, usually, never", "Grundform – bei he/she/it mit -s. Verneinung und Frage mit do/does.",
      (S,v)=>S+" "+(third(S) ? v[1] : v[0]), (S,v)=>S+" "+(third(S) ? "does" : "do")+" not "+v[0], (S,v)=>(third(S) ? "Does" : "Do")+" "+S+" "+v[0]+"?"],
    ["Present Progressive", "easy", "now, at the moment, look!, listen!", "am/is/are + Verb mit -ing.",
      (S,v)=>S+" "+be(S)+" "+v[4], (S,v)=>S+" "+be(S)+" not "+v[4], (S,v)=>cap(be(S))+" "+S+" "+v[4]+"?"],
    ["Simple Past", "easy", "yesterday, last week, in 2010, ago", "2. Form (regelmäßig: -ed). Verneinung und Frage mit did + Grundform.",
      (S,v)=>S+" "+v[2], (S,v)=>S+" did not "+v[0], (S,v)=>"Did "+S+" "+v[0]+"?"],
    ["Past Progressive", "easy", "while, when, at 8 o'clock yesterday", "was/were + Verb mit -ing.",
      (S,v)=>S+" "+was(S)+" "+v[4], (S,v)=>S+" "+was(S)+" not "+v[4], (S,v)=>cap(was(S))+" "+S+" "+v[4]+"?"],
    ["Present Perfect", "perf", "already, just, yet, ever, never, since, for", "have/has + 3. Form (past participle).",
      (S,v)=>S+" "+hv(S)+" "+v[3], (S,v)=>S+" "+hv(S)+" not "+v[3], (S,v)=>cap(hv(S))+" "+S+" "+v[3]+"?"],
    ["Present Perfect Progressive", "perf", "for two hours, since this morning, all day", "have/has + been + Verb mit -ing.",
      (S,v)=>S+" "+hv(S)+" been "+v[4], (S,v)=>S+" "+hv(S)+" not been "+v[4], (S,v)=>cap(hv(S))+" "+S+" been "+v[4]+"?"],
    ["Past Perfect", "perf", "before, after, already (in der Vergangenheit), by the time", "had + 3. Form.",
      (S,v)=>S+" had "+v[3], (S,v)=>S+" had not "+v[3], (S,v)=>"Had "+S+" "+v[3]+"?"],
    ["Past Perfect Progressive", "perf", "for … before, how long … before", "had + been + Verb mit -ing.",
      (S,v)=>S+" had been "+v[4], (S,v)=>S+" had not been "+v[4], (S,v)=>"Had "+S+" been "+v[4]+"?"],
    ["will-Future", "fut", "tomorrow, next year, I think, probably", "will + Grundform.",
      (S,v)=>S+" will "+v[0], (S,v)=>S+" will not "+v[0], (S,v)=>"Will "+S+" "+v[0]+"?"],
    ["going-to-Future", "fut", "Plan / Absicht, sichere Anzeichen: look at the clouds!", "am/is/are + going to + Grundform.",
      (S,v)=>S+" "+be(S)+" going to "+v[0], (S,v)=>S+" "+be(S)+" not going to "+v[0], (S,v)=>cap(be(S))+" "+S+" going to "+v[0]+"?"],
    ["Future Progressive", "fut", "this time tomorrow, at 8 o'clock tomorrow", "will + be + Verb mit -ing.",
      (S,v)=>S+" will be "+v[4], (S,v)=>S+" will not be "+v[4], (S,v)=>"Will "+S+" be "+v[4]+"?"],
    ["Future Perfect", "fut", "by tomorrow, by the end of the year", "will + have + 3. Form.",
      (S,v)=>S+" will have "+v[3], (S,v)=>S+" will not have "+v[3], (S,v)=>"Will "+S+" have "+v[3]+"?"],
    ["Conditional I", "fut", "if-Satz Typ 2: If I had time, …", "would + Grundform.",
      (S,v)=>S+" would "+v[0], (S,v)=>S+" would not "+v[0], (S,v)=>"Would "+S+" "+v[0]+"?"],
    ["Conditional II", "fut", "if-Satz Typ 3: If I had known, …", "would + have + 3. Form.",
      (S,v)=>S+" would have "+v[3], (S,v)=>S+" would not have "+v[3], (S,v)=>"Would "+S+" have "+v[3]+"?"]
  ];
  function cap(s){ return s[0].toUpperCase()+s.slice(1); }
  const NEG = {is:"isn't", are:"aren't", was:"wasn't", were:"weren't", do:"don't", does:"doesn't", did:"didn't", have:"haven't", has:"hasn't", had:"hadn't", will:"won't", would:"wouldn't"};
  const SHORT = {am:"'m", is:"'s", are:"'re", have:"'ve", has:"'s", had:"'d", will:"'ll", would:"'d"};
  // Kurzformen, die auch zählen: isn't / he's not / I'm not / she's played …
  function variants(full){
    const out = new Set([full]);
    const neg = full.replace(/\b(is|are|was|were|do|does|did|have|has|had|will|would) not\b/, (m, a)=>NEG[a]);
    out.add(neg);
    const m = full.match(/^(I|you|he|she|it|we|they) (am|is|are|have|has|had|will|would) (?=\S)/);
    if(m) out.add(m[1]+SHORT[m[2]]+" "+full.slice(m[0].length));
    return [...out];
  }
  function tasks(group){
    const list = [];
    // group: "all", eine Gruppe ("easy", "perf", "fut") oder eine einzelne Zeit ("t:Simple Past")
    T.forEach(t=>{ if(group!=="all" && t[1]!==group && "t:"+t[0]!==group) return; list.push(t); });
    if(!list.length) T.forEach(t=>list.push(t));
    const out = [];
    for(let i = 0; i<12; i++){
      const t = list[Math.floor(Math.random()*list.length)], S = SUBJ[Math.floor(Math.random()*SUBJ.length)], v = V[Math.floor(Math.random()*V.length)];
      const kind = ["pos","neg","q"][Math.floor(Math.random()*3)];
      const full = t[{pos:4, neg:5, q:6}[kind]](S, v);
      out.push({tense:t[0], sig:t[2], rule:t[0]+": "+t[3], subj:S, verb:v[0], kind, show:cap(full), ok:variants(full.replace(/\?$/, ""))});
    }
    return out;
  }
  return {tasks, variants, T, V};
})();
GRAM_LA.push(
/* ===== Grundlagen ===== */
{id:"la-aussprache", g:"Grundlagen", t:"Aussprache und Betonung", s:"c = k, v = w, ae = ai … und wo die Betonung liegt", k:"lesen sprechen lange silben", b:[
 "Latein wird in der Schule (fast) so gelesen, wie es geschrieben wird. Einige Buchstaben klingen aber anders als im Deutschen.",
 {t:[["Schrift","Aussprache","Beispiel"],["c","immer **k**","Cicerō → *Kikero*"],["v","wie deutsches **w**","vīlla → *willa*"],["qu","**kw**","quis → *kwis*"],["ae","**ai** (oft auch **ä**)","Caesar → *Kaisar*"],["oe","**oi** (oft auch **ö**)","poena → *poina*"],["au","**au**","aurum"],["eu","**e-u** (getrennt)","Europa"],["ei","meist getrennt: **e-i**","deī → *de-i*"],["s","immer stimmlos (scharf)","rosa → *roßa*"],["sp, st","getrennt: **s-p**, **s-t**","stāre → *s-tare*"],["ti","**ti** (nicht „zi“)","nātiō → *natio*"],["h","fast stumm","homō"],["i vor Vokal","am Wortanfang wie **j**","iam → *jam*, Iūlius"]]},
 {h:"Lange und kurze Vokale"},
 "Ein Strich über dem Vokal (das *Makron*: ā ē ī ō ū) zeigt, dass er **lang** gesprochen wird. Die Länge kann die Bedeutung ändern: *mālum* = der Apfel, *malum* = das Übel; *puellă* (Nominativ) – *puellā* (Ablativ).",
 {h:"Wo wird betont?"},
 {l:["Zweisilbige Wörter: immer auf der **ersten** Silbe: *ámō, rósa*.","Mehrsilbige Wörter: Man schaut auf die **vorletzte** Silbe (Pänultima).","Ist sie **lang**, wird sie betont: *amā́re, laudā́tus*.","Ist sie **kurz**, wird die **drittletzte** Silbe betont: *dóminus, legere* → *légere*.","Eine Silbe ist lang, wenn ihr Vokal lang ist **oder** wenn nach ihr zwei Konsonanten folgen: *puélla, magíster*."]},
 {m:"Die Betonung liegt nie auf der letzten Silbe (außer bei einsilbigen Wörtern) und nie weiter vorn als auf der drittletzten."},
 {tip:"Lies neue Vokabeln immer laut mit Länge und Betonung – dann merkst du dir z. B. den Unterschied zwischen *venit* (er kommt) und *vēnit* (er ist gekommen)."}
], q:[
 ["Wie spricht man „Cicerō“ aus?", ["Kikero","Zizero","Tschitschero","Sisero"], "c wird im Latein der Schule immer wie k gesprochen."],
 ["Wie spricht man „vīlla“?", ["willa","fila","wila mit kurzem i","vi-la"], "v klingt wie deutsches w, ī ist lang."],
 ["Welche Silbe wird in „dóminus“ betont?", ["die drittletzte: dó-","die vorletzte: -mí-","die letzte: -nus","die erste und letzte"], "Die vorletzte Silbe (-mi-) ist kurz, also wird die drittletzte betont."],
 ["Warum wird „amā́re“ auf dem ā betont?", ["Die vorletzte Silbe ist lang.","Lateinische Wörter werden immer vorne betont.","Weil das Wort auf -e endet.","Weil es ein Verb ist."], "Ist die vorletzte Silbe lang, trägt sie die Betonung."],
 ["Was zeigt der Strich über einem Vokal (ā)?", ["Der Vokal wird lang gesprochen.","Die Silbe wird betont.","Das Wort ist ein Fremdwort.","Der Vokal ist stumm."], "Das Makron kennzeichnet Länge, nicht Betonung."]
]},

{id:"la-satzglieder", g:"Grundlagen", t:"Wortarten und Satzglieder", s:"Subjekt, Prädikat, Objekt, Attribut, Adverbiale", k:"satzbau satzanalyse", b:[
 "Bevor du übersetzt, hilft es zu wissen, welche **Aufgabe** ein Wort im Satz hat. Im Lateinischen erkennst du sie an der **Endung**, nicht an der Stellung.",
 {t:[["Satzglied","Frage","Kasus im Latein","Beispiel"],["Subjekt","Wer oder was?","Nominativ","**Puella** cantat."],["Prädikat","Was tut …? Was geschieht?","Verb (finit)","Puella **cantat**."],["Akkusativobjekt","Wen oder was?","Akkusativ","Marcus **amīcum** videt."],["Dativobjekt","Wem?","Dativ","Puer **mātrī** rosam dat."],["Genitivattribut","Wessen?","Genitiv","domus **senātōris**"],["Adverbiale","Wo? Wann? Wie? Womit? Warum?","Abl., Präp., Adverb","**Rōmae** / **gladiō** / **subitō**"]]},
 {h:"Die Wortarten"},
 {l:["**Substantiv** (Nomen): Ding, Person, Begriff – *servus, amīcitia*.","**Adjektiv**: Eigenschaft, passt sich in **K**asus, **N**umerus, **G**enus an (KNG): *servus bonus*.","**Pronomen**: steht für ein Nomen – *is, hic, quī*.","**Verb**: Tätigkeit oder Zustand – *laudāre, esse*.","**Adverb**: wie, wann, wo – *bene, saepe, ibi*.","**Präposition**: mit Akkusativ oder Ablativ – *in, ad, cum*.","**Konjunktion/Subjunktion**: verbindet – *et, sed, quod, cum*."]},
 {m:"Im lateinischen Satz steht das Prädikat oft **am Ende**. Suche es zuerst – es verrät Person und Zahl des Subjekts."},
 {ex:[["Servus dominō epistulam portat.","Der Sklave bringt dem Herrn einen Brief. (Subjekt – Dativobjekt – Akkusativobjekt – Prädikat)"],["Mārcus cum amīcō in forum it.","Marcus geht mit dem Freund auf das Forum."]]}
], q:[
 ["Nach welchem Satzglied fragt „Wem?“", ["Dativobjekt","Akkusativobjekt","Subjekt","Genitivattribut"], "Wem? → Dativ."],
 ["In „Puer mātrī rosam dat.“ ist „rosam“ …", ["Akkusativobjekt","Subjekt","Dativobjekt","Prädikat"], "rosam ist Akkusativ: Wen oder was gibt er?"],
 ["Wo steht das Prädikat im lateinischen Satz meistens?", ["am Ende","immer an zweiter Stelle","am Anfang","direkt nach dem Subjekt"], "Lateinische Prädikate stehen häufig am Satzende."],
 ["Was bedeutet KNG-Kongruenz?", ["Ein Adjektiv stimmt mit seinem Nomen in Kasus, Numerus und Genus überein.","Kasus, Nominativ, Genitiv","Konjugation, Numerus, Genus verbi","Das Verb passt sich dem Objekt an."], "Kasus, Numerus und Genus müssen übereinstimmen."],
 ["Woran erkennt man im Latein, ob ein Wort Subjekt oder Objekt ist?", ["an der Endung","an der Stellung im Satz","am Artikel","gar nicht"], "Latein hat keine Artikel – die Endung zeigt den Kasus."]
]},

{id:"la-kasus", g:"Grundlagen", t:"Die sechs Fälle im Überblick", s:"Nominativ bis Vokativ – und was der Ablativ ist", k:"kasus fälle ablativ vokativ", b:[
 "Das Deutsche hat vier Fälle, das Lateinische **sechs**: dazu kommen der **Ablativ** und der **Vokativ**.",
 {t:[["Kasus","Frage","Aufgabe (meist)"],["Nominativ","Wer oder was?","Subjekt, Prädikatsnomen"],["Genitiv","Wessen?","Attribut (Besitz, Zugehörigkeit)"],["Dativ","Wem?","indirektes Objekt"],["Akkusativ","Wen oder was?","direktes Objekt, Richtung (mit Präp.)"],["Ablativ","Womit? Wodurch? Wo? Wann? Woher?","Adverbiale (Mittel, Ort, Zeit, Grund, Art und Weise)"],["Vokativ","–","Anrede: *Mārce!*, *amīce!*"]]},
 {h:"Der Ablativ"},
 "Für den Ablativ gibt es im Deutschen keinen eigenen Fall. Man übersetzt ihn meist mit einer **Präposition**: *mit, durch, von, in, an, wegen*.",
 {ex:[["Gladiō pugnat.","Er kämpft **mit dem** Schwert. (Mittel)"],["Prīmā lūce venit.","Er kommt **bei** Tagesanbruch. (Zeit)"],["Gaudiō clāmat.","Er ruft **vor** Freude. (Grund)"]]},
 {h:"Der Vokativ"},
 "Er ist fast immer gleich dem Nominativ. Ausnahme: Wörter auf **-us** der o-Deklination bilden ihn auf **-e** (*Mārce!, amīce!*), Wörter auf **-ius** auf **-ī** (*fīlī!, Gāī!*). *meus* wird zu *mī*: *mī fīlī!*",
 {m:"Neutra haben im Nominativ und Akkusativ immer **dieselbe Form**, im Plural enden beide auf **-a**."}
], q:[
 ["Wie viele Fälle hat das Lateinische?", ["sechs","vier","fünf","sieben"], "Nominativ, Genitiv, Dativ, Akkusativ, Ablativ, Vokativ."],
 ["Wie übersetzt man den Ablativ meistens?", ["mit einer Präposition (mit, durch, von …)","immer mit „des“","gar nicht","als Subjekt"], "Der Ablativ wird mit Präpositionen wiedergegeben."],
 ["Vokativ von „Mārcus“?", ["Mārce","Mārcus","Mārcī","Mārcum"], "-us wird im Vokativ zu -e."],
 ["Vokativ von „fīlius“?", ["fīlī","fīlie","fīlius","fīliī"], "Wörter auf -ius bilden den Vokativ auf -ī."],
 ["Welche Formen sind bei Neutra immer gleich?", ["Nominativ und Akkusativ","Genitiv und Dativ","Dativ und Ablativ im Singular","alle"], "Neutrum: Nom. = Akk., im Plural beide auf -a."]
]},

/* ===== Substantive ===== */
{id:"la-a-dekl", g:"Substantive", t:"a-Deklination", s:"puella, puellae f. – Endungen und Ausnahmen", k:"deklination 1. deklination", b:[
 "Zur a-Deklination gehören Wörter auf **-a** mit dem Genitiv auf **-ae**. Sie sind fast alle **feminin**.",
 {t:[["Kasus","Singular","Plural"],["Nom.","puell|a","puell|ae"],["Gen.","puell|ae","puell|ārum"],["Dat.","puell|ae","puell|īs"],["Akk.","puell|am","puell|ās"],["Abl.","puell|ā","puell|īs"],["Vok.","puell|a","puell|ae"]]},
 {w:"Die Endung **-ae** kann Gen. Sg., Dat. Sg. oder Nom. Pl. sein, **-īs** Dat. oder Abl. Pl. Entscheide nach dem Satzzusammenhang!"},
 {h:"Männliche Wörter der a-Deklination"},
 "Einige Wörter bezeichnen Männer und sind deshalb **maskulin**, obwohl sie auf -a enden: *agricola* (Bauer), *nauta* (Seemann), *poēta* (Dichter), *incola* (Einwohner), *pīrāta* (Seeräuber). Ein Adjektiv dazu steht im Maskulinum: *nauta bonus*.",
 {h:"Sonderformen"},
 "Um Verwechslungen mit männlichen Formen zu vermeiden, heißt es *fīliīs* (den Söhnen) – *fīliābus* (den Töchtern), *deīs* – *deābus* (den Göttinnen).",
 {ex:[["Puellae rosās amant.","Die Mädchen lieben Rosen."],["Agricola fīliae aquam dat.","Der Bauer gibt der Tochter Wasser."]]}
], q:[
 ["Genitiv Plural von „puella“?", ["puellārum","puellae","puellīs","puellōrum"], "a-Deklination: Gen. Pl. -ārum."],
 ["Welche Fälle kann „puellae“ sein?", ["Gen. Sg., Dat. Sg., Nom. Pl.","nur Nom. Pl.","Akk. Sg. und Abl. Sg.","Gen. Pl."], "-ae ist dreideutig."],
 ["Welches Genus hat „agricola“?", ["maskulin","feminin","neutrum","beides"], "Männliche Personen sind maskulin, auch auf -a."],
 ["Akkusativ Singular von „via“?", "=viam", "a-Deklination: Akk. Sg. -am."],
 ["Ablativ Singular von „terra“?", ["terrā","terrae","terram","terrīs"], "Abl. Sg. auf langes -ā."],
 ["Was heißt „fīliābus“?", ["den Töchtern / mit den Töchtern","den Söhnen","der Tochter","die Töchter"], "Sonderform für Dat./Abl. Pl. von fīlia."]
]},

{id:"la-o-dekl", g:"Substantive", t:"o-Deklination", s:"dominus, puer, ager, templum", k:"2. deklination maskulinum neutrum", b:[
 "Zur o-Deklination gehören Maskulina auf **-us** und **-er** sowie Neutra auf **-um**. Der Genitiv Singular endet immer auf **-ī**.",
 {t:[["Kasus","dominus (m)","puer (m)","ager (m)","templum (n)"],["Nom. Sg.","domin|us","puer","ager","templ|um"],["Gen.","domin|ī","puer|ī","agr|ī","templ|ī"],["Dat.","domin|ō","puer|ō","agr|ō","templ|ō"],["Akk.","domin|um","puer|um","agr|um","templ|um"],["Abl.","domin|ō","puer|ō","agr|ō","templ|ō"],["Vok.","domin|e","puer","ager","templ|um"],["Nom. Pl.","domin|ī","puer|ī","agr|ī","templ|a"],["Gen.","domin|ōrum","puer|ōrum","agr|ōrum","templ|ōrum"],["Dat.","domin|īs","puer|īs","agr|īs","templ|īs"],["Akk.","domin|ōs","puer|ōs","agr|ōs","templ|a"],["Abl.","domin|īs","puer|īs","agr|īs","templ|īs"]]},
 {m:"Bei Wörtern auf -er siehst du am **Genitiv**, ob das e bleibt: *puer, puerī* – aber *ager, agrī*. Darum lernst du den Genitiv immer mit!"},
 {h:"Die Neutrum-Regel"},
 "Bei allen Neutra (in jeder Deklination) gilt: Nominativ = Akkusativ, und im Plural enden beide auf **-a**. *templum – templa*.",
 {w:"*-a* kann also ein Nom. Sg. (puella) oder ein Nom./Akk. Pl. Neutrum (templa) sein! Und *-ī* ist Gen. Sg. **oder** Nom. Pl."},
 {h:"Besonderheiten"},
 {l:["*deus*: Nom. Pl. *dī* (auch *deī*), Dat./Abl. Pl. *dīs*, Vokativ *deus*.","*vir, virī* (Mann) geht wie *puer*.","*locus* (Ort): Plural *loca* (Gegend) und *locī* (Stellen im Buch).","Feminin trotz -us: Bäume (*fāgus*, Buche), Städte und Inseln (*Corinthus, Aegyptus*) und *humus* (Erde)."]},
 {ex:[["Dominus servōs vocat.","Der Herr ruft die Sklaven."],["In templīs deōrum multa dōna sunt.","In den Tempeln der Götter gibt es viele Geschenke."]]}
], q:[
 ["Genitiv Singular von „dominus“?", ["dominī","dominō","domine","dominōrum"], "o-Deklination: Gen. Sg. -ī."],
 ["Nominativ Plural von „templum“?", ["templa","templī","templōs","templae"], "Neutrum-Regel: Nom./Akk. Pl. auf -a."],
 ["Genitiv von „ager“?", ["agrī","agerī","agrae","agris"], "ager verliert das e: agrī."],
 ["Vokativ von „amīcus“?", ["amīce","amīcus","amīcī","amīcō"], "-us → -e im Vokativ."],
 ["Welche Fälle kann „dominīs“ sein?", ["Dat. Pl. und Abl. Pl.","Gen. Sg.","Akk. Pl.","Nom. Pl."], "-īs = Dativ oder Ablativ Plural."],
 ["Akkusativ Plural von „servus“?", "=servōs", "Akk. Pl. maskulin: -ōs."],
 ["Was ist bei Neutra immer gleich?", ["Nominativ und Akkusativ","Genitiv und Ablativ","Dativ und Akkusativ","Nominativ und Genitiv"], "Die Neutrum-Regel gilt in allen Deklinationen."]
]},

{id:"la-3-dekl", g:"Substantive", t:"3. Deklination (konsonantisch)", s:"rēx, rēgis m. – Stamm aus dem Genitiv", k:"konsonantische deklination dritte", b:[
 "Die 3. Deklination ist die größte. Der Nominativ sieht sehr unterschiedlich aus – den **Stamm** findest du nur am **Genitiv** (Genitiv minus *-is*). Deshalb musst du den Genitiv immer mitlernen: *rēx, rēgis* → Stamm *rēg-*.",
 {t:[["Kasus","rēx (m)","mulier (f)","corpus (n)"],["Nom. Sg.","rēx","mulier","corpus"],["Gen.","rēg|is","mulier|is","corpor|is"],["Dat.","rēg|ī","mulier|ī","corpor|ī"],["Akk.","rēg|em","mulier|em","corpus"],["Abl.","rēg|e","mulier|e","corpor|e"],["Nom. Pl.","rēg|ēs","mulier|ēs","corpor|a"],["Gen.","rēg|um","mulier|um","corpor|um"],["Dat.","rēg|ibus","mulier|ibus","corpor|ibus"],["Akk.","rēg|ēs","mulier|ēs","corpor|a"],["Abl.","rēg|ibus","mulier|ibus","corpor|ibus"]]},
 {m:"Maskulina und Feminina haben dieselben Endungen: **-is, -ī, -em, -e | -ēs, -um, -ibus, -ēs, -ibus**. Neutra: Akk. = Nom., Plural auf **-a**."},
 {h:"Typische Nominativ-Formen"},
 {t:[["Nominativ","Genitiv","Stamm","Bedeutung"],["homō","hominis","homin-","Mensch"],["nōmen","nōminis","nōmin-","Name"],["lībertās","lībertātis","lībertāt-","Freiheit"],["virtūs","virtūtis","virtūt-","Tapferkeit"],["mīles","mīlitis","mīlit-","Soldat"],["pater","patris","patr-","Vater"],["tempus","temporis","tempor-","Zeit"],["opus","operis","oper-","Werk"],["iter","itineris","itiner-","Weg"],["lēx","lēgis","lēg-","Gesetz"]], hd:true},
 {w:"*-um* ist hier der **Genitiv Plural** (*rēgum* = der Könige) – nicht verwechseln mit dem Akk. Sg. der o-Deklination! Und *-e* ist der Ablativ Singular."},
 {ex:[["Mīlitēs rēgī pārent.","Die Soldaten gehorchen dem König."],["Nōmina hominum nōn scīmus.","Die Namen der Menschen kennen wir nicht."]]}
], q:[
 ["Wo findet man den Stamm eines Wortes der 3. Deklination?", ["im Genitiv Singular","im Nominativ","im Akkusativ","im Vokativ"], "Genitiv minus -is = Stamm."],
 ["Akkusativ Singular von „rēx“?", ["rēgem","rēgum","rēgis","rēgī"], "Akk. Sg. m/f: -em."],
 ["Was ist „rēgum“?", ["Genitiv Plural","Akkusativ Singular","Dativ Plural","Nominativ Plural"], "-um ist in der 3. Dekl. Gen. Pl."],
 ["Nominativ Plural von „corpus“?", ["corpora","corporēs","corpī","corpus"], "Neutrum: Plural auf -a, Stamm corpor-."],
 ["Dativ Plural von „mīles, mīlitis“?", "=mīlitibus", "3. Dekl.: Dat./Abl. Pl. -ibus."],
 ["Ablativ Singular von „homō, hominis“?", ["homine","hominī","hominem","homō"], "Abl. Sg. der konsonantischen Deklination: -e."]
]},

{id:"la-3-istamm", g:"Substantive", t:"3. Deklination: i-Stämme und Mischklasse", s:"urbs, urbium · mare, marī, maria", k:"i-stamm mischdeklination gleichsilbig", b:[
 "Manche Wörter der 3. Deklination haben ein **i** in einigen Endungen: Gen. Pl. auf **-ium**, bei Neutra auch Abl. Sg. **-ī** und Nom./Akk. Pl. **-ia**.",
 {h:"Mischklasse (die meisten i-Wörter): nur Gen. Pl. -ium"},
 {l:["**Gleichsilbige** Wörter auf -is oder -ēs (gleich viele Silben in Nom. und Gen.): *cīvis, cīvis* → *cīvium*; *nāvis* → *nāvium*; *nūbēs* → *nūbium*.","Wörter, deren **Stamm auf zwei Konsonanten** endet: *urbs, urbis* → *urbium*; *mōns, montis* → *montium*; *nox, noctis* → *noctium*; *pars, partis* → *partium*."]},
 {t:[["Kasus","cīvis (m)","urbs (f)"],["Gen. Sg.","cīv|is","urb|is"],["Abl. Sg.","cīv|e","urb|e"],["Nom. Pl.","cīv|ēs","urb|ēs"],["Gen. Pl.","cīv|ium","urb|ium"],["Akk. Pl.","cīv|ēs (-īs)","urb|ēs (-īs)"]]},
 {h:"Reine i-Stämme: Neutra auf -e, -al, -ar"},
 {t:[["Kasus","mare (n)","animal (n)"],["Nom./Akk. Sg.","mare","animal"],["Gen.","mar|is","animāl|is"],["Dat.","mar|ī","animāl|ī"],["Abl.","mar|ī","animāl|ī"],["Nom./Akk. Pl.","mar|ia","animāl|ia"],["Gen. Pl.","mar|ium","animāl|ium"],["Dat./Abl. Pl.","mar|ibus","animāl|ibus"]]},
 "Einige Wörter haben sogar Akk. Sg. **-im** und Abl. Sg. **-ī**: *turris* (Turm): *turrim, turrī*; *Tiberis*: *Tiberim, Tiberī*; *vīs* (Kraft): *vim, vī*, Pl. *vīrēs, vīrium*.",
 {w:"Ausnahmen mit **-um** trotz Regel: *pater – patrum, māter – mātrum, frāter – frātrum, canis – canum, iuvenis – iuvenum, senex – senum*."},
 {ex:[["Multae nāvēs in portū sunt.","Viele Schiffe sind im Hafen."],["Moenia urbium alta erant.","Die Mauern der Städte waren hoch."]]}
], q:[
 ["Genitiv Plural von „urbs, urbis“?", ["urbium","urbum","urbōrum","urbis"], "Stamm urb- endet auf zwei Konsonanten → -ium."],
 ["Genitiv Plural von „cīvis, cīvis“?", ["cīvium","cīvum","cīvōrum","cīvēs"], "Gleichsilbig → -ium."],
 ["Ablativ Singular von „mare“?", ["marī","mare","marem","maris"], "Neutra auf -e haben Abl. Sg. -ī."],
 ["Nominativ Plural von „animal“?", ["animālia","animāla","animālēs","animālī"], "Neutra auf -al: Plural -ia."],
 ["Genitiv Plural von „pater“?", ["patrum","patrium","patrōrum","patris"], "pater ist eine Ausnahme: patrum."],
 ["Akkusativ Singular von „turris“?", "=turrim", "turris hat Akk. -im."]
]},

{id:"la-u-dekl", g:"Substantive", t:"u-Deklination", s:"manus, manūs f. · cornū, cornūs n.", k:"4. deklination domus", b:[
 "Zur u-Deklination gehören Wörter auf **-us** mit dem Genitiv auf **-ūs** (langes ū!) und wenige Neutra auf **-ū**. Die meisten sind maskulin; *manus* (Hand) und *domus* (Haus) sind feminin.",
 {t:[["Kasus","senātus (m)","manus (f)","cornū (n)"],["Nom. Sg.","senāt|us","man|us","corn|ū"],["Gen.","senāt|ūs","man|ūs","corn|ūs"],["Dat.","senāt|uī","man|uī","corn|ū"],["Akk.","senāt|um","man|um","corn|ū"],["Abl.","senāt|ū","man|ū","corn|ū"],["Nom. Pl.","senāt|ūs","man|ūs","corn|ua"],["Gen.","senāt|uum","man|uum","corn|uum"],["Dat.","senāt|ibus","man|ibus","corn|ibus"],["Akk.","senāt|ūs","man|ūs","corn|ua"],["Abl.","senāt|ibus","man|ibus","corn|ibus"]]},
 {w:"Nicht mit der o-Deklination verwechseln: *dominus, dominī* (o-Dekl.) – aber *senātus, senātūs* (u-Dekl.). Der Genitiv entscheidet! *-ūs* kann Gen. Sg., Nom. Pl. oder Akk. Pl. sein."},
 {h:"domus – eine Mischung"},
 "*domus, domūs f.* hat einige Formen der o-Deklination: Abl. *domō*, Akk. Pl. *domōs*. Merke außerdem: *domī* = zu Hause, *domum* = nach Hause, *domō* = von zu Hause.",
 {ex:[["Senātus cōnsulem laudat.","Der Senat lobt den Konsul."],["Manibus labōrāmus.","Wir arbeiten mit den Händen."],["Domum redīmus.","Wir kehren nach Hause zurück."]]}
], q:[
 ["Genitiv Singular von „manus“?", ["manūs","manī","manuī","manuum"], "u-Deklination: Gen. Sg. -ūs."],
 ["Welches Genus hat „manus“?", ["feminin","maskulin","neutrum","maskulin oder neutrum"], "manus ist eine Ausnahme: feminin."],
 ["Dativ Singular von „exercitus“?", ["exercituī","exercitō","exercitūs","exercitū"], "Dat. Sg.: -uī."],
 ["Was bedeutet „domī“?", ["zu Hause","nach Hause","von zu Hause","des Hauses (immer)"], "domī ist der Lokativ: zu Hause."],
 ["Genitiv Plural von „senātus“?", "=senātuum", "u-Deklination: Gen. Pl. -uum."]
]},

{id:"la-e-dekl", g:"Substantive", t:"e-Deklination", s:"rēs, reī f. · diēs, diēī m.", k:"5. deklination res publica", b:[
 "Die e-Deklination ist die kleinste. Ihre Wörter enden auf **-ēs** mit dem Genitiv auf **-eī** bzw. **-ēī**. Fast alle sind feminin; *diēs* (Tag) ist meist maskulin.",
 {t:[["Kasus","rēs (f)","diēs (m)"],["Nom. Sg.","r|ēs","di|ēs"],["Gen.","r|eī","di|ēī"],["Dat.","r|eī","di|ēī"],["Akk.","r|em","di|em"],["Abl.","r|ē","di|ē"],["Nom. Pl.","r|ēs","di|ēs"],["Gen.","r|ērum","di|ērum"],["Dat.","r|ēbus","di|ēbus"],["Akk.","r|ēs","di|ēs"],["Abl.","r|ēbus","di|ēbus"]]},
 {h:"rēs – ein Wort mit vielen Bedeutungen"},
 "*rēs* heißt Sache, Ding, Angelegenheit – übersetze immer passend zum Zusammenhang: *rēs pūblica* = der Staat, *rēs gestae* = die Taten, *rēs adversae* = das Unglück, *rēs secundae* = das Glück, *rēs familiāris* = das Vermögen.",
 "Weitere Wörter: *fidēs* (Treue, Vertrauen), *spēs* (Hoffnung), *aciēs* (Schlachtreihe), *faciēs* (Gesicht), *perniciēs* (Verderben).",
 {ex:[["Rēs pūblica in perīculō est.","Der Staat ist in Gefahr."],["Multōs diēs exspectāvimus.","Wir haben viele Tage gewartet."]]}
], q:[
 ["Genitiv Singular von „rēs“?", ["reī","rēs","rērum","rē"], "e-Deklination: Gen. Sg. -eī."],
 ["Was bedeutet „rēs pūblica“?", ["der Staat","die öffentliche Sache (wörtlich, aber falsch übersetzt)","das Volk","der Markt"], "rēs pūblica = der Staat."],
 ["Dativ Plural von „diēs“?", "=diēbus", "e-Deklination: Dat./Abl. Pl. -ēbus."],
 ["Welches Genus hat „diēs“ meistens?", ["maskulin","feminin","neutrum","gar keins"], "diēs ist meist maskulin (als Termin auch feminin)."],
 ["Ablativ Singular von „spēs“?", ["spē","speī","spem","spēbus"], "Abl. Sg.: -ē."]
]},

{id:"la-genus", g:"Substantive", t:"Genus-Regeln der 3. Deklination", s:"Woran erkennt man maskulin, feminin, neutrum?", k:"geschlecht genusregeln merkverse", b:[
 "In der a-, o-, u- und e-Deklination ist das Genus meist leicht zu erkennen. In der 3. Deklination helfen diese Faustregeln (mit Ausnahmen – lerne das Genus trotzdem mit der Vokabel!).",
 {t:[["Genus","typische Endungen","Beispiele"],["maskulin","-or, -ōs, -er, -es (ungleichsilbig)","dolor, mōs, pater, mīles"],["feminin","-ās, -ūs (-tūtis), -iō, -dō, -gō, -x, -s nach Konsonant, -is/-ēs (gleichsilbig)","cīvitās, virtūs, ratiō, multitūdō, imāgō, lūx, urbs, nāvis, nūbēs"],["neutrum","-men, -us (-oris/-eris), -e, -al, -ar, -c, -t, -ut","nōmen, corpus, genus, mare, animal, exemplar, lac, caput"]]},
 {m:"Personen richten sich nach dem natürlichen Geschlecht: *pater* m, *māter* f, *homō* m, *cīvis* m/f. Bäume, Länder, Städte und Inseln sind meist feminin."},
 {w:"Wichtige Ausnahmen: *arbor* f (Baum), *mare* n, *lēx* f, *mōns* m, *pōns* m, *fōns* m, *dēns* m, *ōs, ōris* n (Mund), *os, ossis* n (Knochen), *vēr* n (Frühling), *iter* n."},
 {tip:"Ein passendes Adjektiv verrät das Genus: *tempus breve* → neutrum, *ratiō bona* → feminin."}
], q:[
 ["Welches Genus haben Wörter auf -iō (z. B. ratiō)?", ["feminin","maskulin","neutrum","wechselt"], "Wörter auf -iō sind feminin."],
 ["Welches Genus hat „nōmen“?", ["neutrum","maskulin","feminin","maskulin oder feminin"], "-men → neutrum."],
 ["Welches Genus hat „dolor“?", ["maskulin","feminin","neutrum","beides"], "-or → maskulin."],
 ["Welches Wort ist eine Ausnahme und feminin?", ["arbor","dolor","clāmor","labor"], "arbor (Baum) ist feminin."],
 ["Welches Genus hat „cīvitās“?", ["feminin","maskulin","neutrum","maskulin oder neutrum"], "-ās → feminin."]
]},

/* ===== Kasusfunktionen ===== */
{id:"la-genitiv", g:"Fälle genau", t:"Der Genitiv", s:"possessivus, partitivus, obiectivus, qualitatis …", k:"genitivus kasuslehre", b:[
 "Der Genitiv steht meist als **Attribut** bei einem Nomen und antwortet auf *Wessen?*. Je nach Sinn heißt er anders:",
 {t:[["Art","Bedeutung","Beispiel","Übersetzung"],["Gen. possessivus","Besitz","domus patris","das Haus des Vaters"],["Gen. subiectivus","Subjekt der Handlung","amor patris","die Liebe des Vaters (er liebt)"],["Gen. obiectivus","Objekt der Handlung","amor patriae","die Liebe **zur** Heimat"],["Gen. partitivus","Teil eines Ganzen","multī mīlitum / satis cibī","viele **der** Soldaten / genug Essen"],["Gen. qualitatis","Eigenschaft","vir magnae virtūtis","ein Mann **von** großer Tapferkeit"],["Gen. explicativus","Erklärung","nōmen rēgis","der Titel „König“"],["Gen. pretii","Wert","magnī aestimāre","hoch schätzen"]]},
 {h:"Genitiv beim Prädikat"},
 {l:["*est* + Genitiv = **es ist Aufgabe / Pflicht / Zeichen von**: *Patris est fīliōs monēre.* – Es ist Aufgabe des Vaters, die Söhne zu ermahnen.","Bei Verben des Erinnerns und Vergessens: *meminisse, oblīvīscī* + Gen.","Bei Adjektiven wie *cupidus* (begierig nach), *perītus* (erfahren in), *plēnus* (voll von)."]},
 {tip:"Wenn „des …“ holprig klingt, probier „zu“, „nach“, „vor“ oder „von“: *timor hostium* = die Furcht **vor** den Feinden (obiectivus)."}
], q:[
 ["„amor patriae“ ist ein …", ["Genitivus obiectivus","Genitivus possessivus","Genitivus partitivus","Genitivus qualitatis"], "Die Heimat wird geliebt → Objekt."],
 ["„vir magnae virtūtis“ übersetzt man mit …", ["ein Mann von großer Tapferkeit","ein Mann der großen Tapferkeit gehört","die Tapferkeit eines großen Mannes","ein großer Mann"], "Genitivus qualitatis: Eigenschaft."],
 ["Welcher Genitiv steckt in „multī cīvium“?", ["partitivus","possessivus","subiectivus","explicativus"], "viele der Bürger – Teil eines Ganzen."],
 ["„Rēgis est lēgēs dare.“ bedeutet:", ["Es ist Aufgabe des Königs, Gesetze zu geben.","Der König gibt Gesetze.","Die Gesetze gehören dem König.","Der König ist ein Gesetz."], "esse + Genitiv: es ist Aufgabe von …"],
 ["„timor hostium“ kann heißen:", ["die Furcht vor den Feinden","die Feinde der Furcht","die furchtsamen Feinde","die Furcht für die Feinde"], "Genitivus obiectivus."]
]},

{id:"la-dativ", g:"Fälle genau", t:"Der Dativ", s:"commodi, possessivus, finalis, auctoris", k:"dativus kasuslehre", b:[
 "Der Dativ bezeichnet die Person oder Sache, **für** die etwas geschieht oder **der** etwas gilt.",
 {t:[["Art","Beispiel","Übersetzung"],["Dativobjekt","Puerō librum dō.","Ich gebe **dem** Jungen ein Buch."],["Dat. commodi/incommodi (Vorteil/Nachteil)","Nōn scholae, sed vītae discimus.","Nicht **für** die Schule, sondern **für** das Leben lernen wir."],["Dat. possessivus (bei esse)","Mihi liber est.","**Ich habe** ein Buch. (wörtl.: mir ist ein Buch)"],["Dat. finalis (Zweck)","Hoc mihi gaudiō est.","Das **macht** mir Freude. / dient mir **zur** Freude"],["Dat. auctoris (beim Gerundivum)","Mihi labōrandum est.","**Ich** muss arbeiten."]]},
 {m:"**Dativ + esse = haben**: *Puellae multae rosae sunt.* – Das Mädchen hat viele Rosen. Der Dativ wird zum Subjekt, das Subjekt zum Objekt!"},
 {h:"Doppelter Dativ"},
 "Dativ des Zwecks + Dativ der Person: *Ea rēs mihi cūrae est.* – Diese Sache liegt mir am Herzen (ist mir zur Sorge). *Auxiliō venīre* = zu Hilfe kommen.",
 {h:"Verben mit Dativ"},
 "Einige Verben haben im Latein ein Dativobjekt, im Deutschen aber ein Akkusativobjekt: *parcere* (schonen), *invidēre* (beneiden), *persuādēre* (überreden), *studēre* (sich bemühen um), *favēre* (begünstigen), *nūbere* (heiraten – von der Frau).",
 {ex:[["Fortūna fortibus favet.","Das Glück begünstigt die Tapferen."],["Hostibus nōn pepercērunt.","Sie schonten die Feinde nicht."]]}
], q:[
 ["„Mihi equus est.“ übersetzt man am besten mit …", ["Ich habe ein Pferd.","Mir ist ein Pferd.","Das Pferd ist ich.","Ich bin ein Pferd."], "Dativus possessivus + esse = haben."],
 ["„Nōn scholae, sed vītae discimus.“ – welcher Dativ?", ["Dativus commodi","Dativus possessivus","Dativus auctoris","Dativus finalis"], "Für die Schule / für das Leben – zum Vorteil."],
 ["„auxiliō venīre“ heißt …", ["zu Hilfe kommen","mit Hilfe kommen","ohne Hilfe kommen","die Hilfe kommt"], "Dativus finalis: Zweck."],
 ["Welches Verb steht mit dem Dativ?", ["parcere (schonen)","laudāre (loben)","vidēre (sehen)","amāre (lieben)"], "parcere + Dativ."],
 ["„Mihi labōrandum est.“ heißt …", ["Ich muss arbeiten.","Ich arbeite gern.","Mir wird gearbeitet.","Ich habe gearbeitet."], "Gerundivum + Dativus auctoris."]
]},

{id:"la-akkusativ", g:"Fälle genau", t:"Der Akkusativ", s:"Objekt, Richtung, Ausdehnung, doppelter Akkusativ", k:"accusativus kasuslehre", b:[
 "Der Akkusativ ist vor allem der Fall des **direkten Objekts** (*Wen oder was?*). Dazu kommen:",
 {t:[["Art","Beispiel","Übersetzung"],["Akk. der Richtung (Städte, kleine Inseln, domum)","Rōmam īre / domum redīre","nach Rom gehen / nach Hause zurückkehren"],["Akk. der zeitlichen Ausdehnung","decem annōs","zehn Jahre lang"],["Akk. der räumlichen Ausdehnung","mūrus decem pedēs altus","eine zehn Fuß hohe Mauer"],["doppelter Akkusativ","Cicerōnem cōnsulem creāvērunt.","Sie wählten Cicero **zum** Konsul."],["Akk. des Ausrufs","Ō mē miserum!","Oh ich Armer!"]]},
 {h:"Doppelter Akkusativ"},
 "Bei Verben des *Nennens, Machens, Wählens, Haltens für* (*appellāre, facere, creāre, putāre, habēre*) stehen zwei Akkusative: ein Objekt und ein **Prädikatsnomen**. Im Deutschen hilft „zu“ oder „als“.",
 {ex:[["Rōmānī Rōmulum rēgem appellāvērunt.","Die Römer nannten Romulus König."],["Tē amīcum putō.","Ich halte dich für einen Freund."]]},
 {w:"Präpositionen mit Akkusativ: *ad, ante, apud, circum, contrā, inter, ob, per, post, prope, propter, trāns* und *in/sub* bei Richtung (wohin?)."}
], q:[
 ["„Rōmam īre“ heißt …", ["nach Rom gehen","in Rom gehen","von Rom gehen","Rom gehen lassen"], "Akkusativ der Richtung bei Städtenamen ohne Präposition."],
 ["„decem annōs“ bedeutet …", ["zehn Jahre lang","vor zehn Jahren","in zehn Jahren","nach zehn Jahren"], "Akkusativ der zeitlichen Ausdehnung."],
 ["„Caesarem ducem creāvērunt.“", ["Sie wählten Caesar zum Anführer.","Caesar wählte den Anführer.","Sie schufen Caesar und den Anführer.","Der Anführer wählte Caesar."], "Doppelter Akkusativ: Objekt + Prädikatsnomen."],
 ["Welche Präposition steht NICHT mit dem Akkusativ?", ["cum","ad","per","post"], "cum steht mit dem Ablativ."],
 ["„domum“ (ohne Präposition) bedeutet …", ["nach Hause","zu Hause","von zu Hause","das Haus (nur Objekt)"], "domum = nach Hause."]
]},

{id:"la-ablativ", g:"Fälle genau", t:"Der Ablativ", s:"Mittel, Trennung, Ort, Zeit, Art, Grund, Vergleich", k:"ablativus instrumentalis separativus temporis loci modi causae comparationis", b:[
 "Der Ablativ vereint drei alte Fälle: den **Instrumental** (womit?), den **Separativ** (woher? wovon?) und den **Lokativ** (wo? wann?).",
 {t:[["Art","Frage","Beispiel","Übersetzung"],["instrumentalis / instrumenti","Womit? Wodurch?","gladiō pugnāre","mit dem Schwert kämpfen"],["modi (Art und Weise)","Wie?","magnā (cum) cūrā","mit großer Sorgfalt"],["causae (Grund)","Warum?","metū fugere","aus Furcht fliehen"],["separativus (Trennung)","Wovon? Woher?","perīculō līberāre","von der Gefahr befreien"],["temporis (Zeitpunkt)","Wann?","prīmā lūce / eō annō","bei Tagesanbruch / in jenem Jahr"],["loci (Ort)","Wo?","tōtā Graeciā / eō locō","in ganz Griechenland / an dieser Stelle"],["comparationis (Vergleich)","Als wer?","Paulus Petrō maior est.","Paulus ist größer **als** Petrus."],["qualitatis (Eigenschaft)","Wie beschaffen?","vir magnā virtūte","ein Mann von großer Tapferkeit"],["mensurae (Maß)","Um wie viel?","multō maior","viel größer"],["sociativus (Begleitung)","Mit wem?","cum amīcīs","mit den Freunden"]]},
 {m:"Beim Mittel steht **kein** *cum* (*gladiō*), bei Begleitung schon (*cum amīcō*). Personen als Urheber im Passiv: *ā/ab* + Abl.: *ā mīlite vulnerātus* = vom Soldaten verwundet."},
 {h:"Verben und Adjektive mit Ablativ"},
 {l:["*ūtī* (gebrauchen), *fruī* (genießen), *fungī* (verwalten), *potīrī* (sich bemächtigen), *vescī* (sich ernähren) + Abl.: *Pecūniā bene ūtitur.* – Er geht gut mit Geld um.","*carēre* (nicht haben), *egēre* (brauchen) + Abl.","*dignus* (würdig) + Abl.: *laude dignus* – des Lobes würdig."]},
 {tip:"Probiere bei einem Ablativ nacheinander: *mit – durch – von – in/an/bei – wegen – als*. Was passt am besten zum Satz?"}
], q:[
 ["„gladiō pugnāre“ – welcher Ablativ?", ["instrumentalis","sociativus","temporis","separativus"], "Womit? – mit dem Schwert (Mittel, ohne cum)."],
 ["„prīmā lūce“ heißt …", ["bei Tagesanbruch","mit dem ersten Licht als Werkzeug","vom ersten Licht weg","das erste Licht"], "Ablativus temporis."],
 ["„Mārcus Quīntō maior est.“", ["Marcus ist größer als Quintus.","Marcus ist mit Quintus groß.","Quintus ist größer als Marcus.","Marcus ist der größte Quintus."], "Ablativus comparationis = als."],
 ["Welches Verb steht mit dem Ablativ?", ["ūtī (gebrauchen)","dare (geben)","vidēre (sehen)","dīcere (sagen)"], "ūtī + Ablativ."],
 ["„metū fugere“ bedeutet …", ["aus Furcht fliehen","vor der Furcht fliehen (Richtung)","mit der Furcht fliehen","die Furcht flieht"], "Ablativus causae: Grund."],
 ["„ā mīlite“ beim Passiv bezeichnet …", ["den Urheber: von dem Soldaten","das Mittel","den Ort","die Zeit"], "Personen als Urheber: ā/ab + Ablativ."]
]},

{id:"la-praep", g:"Fälle genau", t:"Präpositionen", s:"mit Akkusativ, mit Ablativ – und in/sub mit beiden", k:"praepositionen verhältniswörter", b:[
 {t:[["mit Akkusativ","Bedeutung"],["ad","zu, an, bei"],["ante","vor"],["apud","bei"],["circum","um … herum"],["contrā","gegen"],["inter","zwischen, unter, während"],["ob / propter","wegen"],["per","durch, hindurch"],["post","nach, hinter"],["prope","nahe bei"],["trāns","über … hinüber, jenseits"],["extrā / intrā","außerhalb / innerhalb"],["praeter","außer, an … vorbei"],["super","über"]], c:"Merkspruch: *ante, apud, ad, adversus, circum, circā, citrā, cis …* – oder einfach mit der Vokabel lernen."},
 {t:[["mit Ablativ","Bedeutung"],["ā / ab","von, von … her"],["cum","mit"],["dē","von … herab, über (ein Thema)"],["ē / ex","aus"],["prō","vor, für, anstelle von"],["sine","ohne"],["prae","vor (Grund: vor Freude)"]], c:"Merkspruch: *ā, ab, cum, dē, ē, ex, sine, prō und prae – stehen mit dem Ablativ, sonst geht’s schief, oh weh!*"},
 {h:"in und sub – mit zwei Fällen"},
 {t:[["","Wohin? → Akkusativ","Wo? → Ablativ"],["in","in forum īre – **auf** das Forum gehen","in forō esse – **auf** dem Forum sein"],["sub","sub mēnsam – **unter** den Tisch","sub mēnsā – **unter** dem Tisch"]]},
 {m:"*cum* wird an Personalpronomen **angehängt**: *mēcum* (mit mir), *tēcum, sēcum, nōbīscum, vōbīscum*, ebenso oft *quōcum, quibuscum*."},
 {w:"*ā/ē* vor Konsonanten, *ab/ex* vor Vokalen: *ā rēge, ab urbe; ē forō, ex urbe*."}
], q:[
 ["Welcher Kasus steht nach „cum“?", ["Ablativ","Akkusativ","Genitiv","Dativ"], "cum + Ablativ."],
 ["„in forum“ bedeutet …", ["auf das Forum (wohin?)","auf dem Forum (wo?)","vom Forum","ohne Forum"], "in + Akkusativ = Richtung."],
 ["Was bedeutet „sēcum“?", ["mit sich","ohne sich","vor sich","über sich"], "cum wird angehängt: sēcum."],
 ["Welche Präposition steht mit dem Akkusativ?", ["per","sine","dē","prō"], "per + Akkusativ."],
 ["„propter perīculum“ heißt …", ["wegen der Gefahr","trotz der Gefahr","ohne Gefahr","vor der Gefahr (räumlich)"], "propter = wegen."]
]},

{id:"la-ort-zeit", g:"Fälle genau", t:"Orts- und Zeitangaben", s:"Rōmae, Rōmam, Rōmā · domī · Lokativ", k:"lokativ städtenamen wann wie lange", b:[
 "Bei **Städtenamen**, **kleinen Inseln** und *domus* stehen Ortsangaben **ohne** Präposition:",
 {t:[["Frage","Kasus","Beispiel"],["Wohin?","Akkusativ","Rōmam (nach Rom), Athēnās, domum (nach Hause)"],["Woher?","Ablativ","Rōmā (aus Rom), Athēnīs, domō (von zu Hause)"],["Wo?","Lokativ","Rōmae (in Rom), Corinthī, Athēnīs, Carthāgine, domī (zu Hause), rūrī (auf dem Land), humī (am Boden)"]]},
 {m:"Der **Lokativ** sieht bei Singular-Wörtern der a- und o-Deklination aus wie der **Genitiv** (*Rōmae, Corinthī*), sonst wie der **Ablativ** (*Athēnīs, Carthāgine*)."},
 {h:"Zeitangaben"},
 {t:[["Frage","Kasus","Beispiel"],["Wann?","Ablativ","eō diē (an diesem Tag), aestāte (im Sommer), mediā nocte (um Mitternacht)"],["Wie lange?","Akkusativ","trēs annōs (drei Jahre lang), multās hōrās"],["Seit wann / vor wie langer Zeit?","abhinc + Akk., ante/post + Akk.","abhinc decem annōs (vor zehn Jahren), post bellum"],["Innerhalb welcher Zeit?","Ablativ","paucīs diēbus (innerhalb weniger Tage)"]]},
 {ex:[["Mārcus Rōmae habitat, sed cotīdiē rūs it.","Marcus wohnt in Rom, geht aber täglich aufs Land."],["Paucīs diēbus Athēnās advēnērunt.","Innerhalb weniger Tage kamen sie in Athen an."]]}
], q:[
 ["„Rōmae“ als Ortsangabe heißt …", ["in Rom","nach Rom","aus Rom","Roms (nur Genitiv)"], "Lokativ."],
 ["„domum“ heißt …", ["nach Hause","zu Hause","von zu Hause","im Haus"], "Akkusativ der Richtung."],
 ["„tōtam noctem“ bedeutet …", ["die ganze Nacht lang","in der ganzen Nacht (Zeitpunkt)","vor der Nacht","nach der Nacht"], "Akkusativ der Ausdehnung: wie lange?"],
 ["„eō annō“ bedeutet …", ["in diesem Jahr","ein Jahr lang","vor einem Jahr","für dieses Jahr"], "Ablativus temporis: wann?"],
 ["Wie heißt „von zu Hause“?", ["domō","domī","domum","ad domum"], "Ablativ der Trennung: domō."]
]}
);

GRAM_LA.push(
/* ===== Adjektive ===== */
{id:"la-adj-ao", g:"Adjektive und Adverbien", t:"Adjektive der a-/o-Deklination", s:"bonus, bona, bonum · KNG-Kongruenz", k:"adjektiv kongruenz", b:[
 "Adjektive der a-/o-Deklination haben drei Formen im Nominativ: maskulin (o-Dekl.), feminin (a-Dekl.), neutrum (o-Dekl.).",
 {t:[["Kasus","m","f","n"],["Nom. Sg.","bon|us","bon|a","bon|um"],["Gen.","bon|ī","bon|ae","bon|ī"],["Dat.","bon|ō","bon|ae","bon|ō"],["Akk.","bon|um","bon|am","bon|um"],["Abl.","bon|ō","bon|ā","bon|ō"],["Nom. Pl.","bon|ī","bon|ae","bon|a"],["Gen.","bon|ōrum","bon|ārum","bon|ōrum"],["Dat./Abl.","bon|īs","bon|īs","bon|īs"],["Akk.","bon|ōs","bon|ās","bon|a"]]},
 "Auch Adjektive auf **-er** gibt es: *miser, misera, miserum* (e bleibt) und *pulcher, pulchra, pulchrum* (e fällt weg) – wie bei *puer* und *ager*.",
 {h:"KNG-Kongruenz"},
 "Ein Adjektiv richtet sich in **K**asus, **N**umerus und **G**enus nach seinem Bezugswort – aber **nicht** unbedingt in der Endung! *agricola bonus* (beide m, aber -a und -us), *rēx bonus*, *corpus magnum*.",
 {m:"Steht ein Adjektiv allein, ergänzt man sinngemäß: *bonī* = die Guten (Menschen), *bona* (n Pl.) = die Güter, das Gute, *multa* = vieles."},
 {h:"Prädikativum"},
 "Manche Adjektive beschreiben, **wie** jemand etwas tut: *Laetī cantant.* – Sie singen **fröhlich** / Sie singen **voller Freude**. *Prīmus vēnit.* – Er kam **als Erster**.",
 {ex:[["Servus fīdus dominō pāret.","Der treue Sklave gehorcht dem Herrn."],["Nauta audāx mare nōn timet.","Der kühne Seemann fürchtet das Meer nicht."]]}
], q:[
 ["Welche Form passt zu „agricola“ (m)?", ["bonus","bona","bonum","bonae"], "agricola ist maskulin → bonus."],
 ["Welche Form passt zu „templa“?", ["magna","magnī","magnae","magnōs"], "templa = Nom./Akk. Pl. n → magna."],
 ["Was bedeutet „multa“ (n Pl.) allein?", ["vieles","viele Frauen","der viele","oft"], "Substantiviertes Neutrum Plural."],
 ["Femininum von „pulcher“?", ["pulchra","pulchera","pulcheria","pulchris"], "pulcher, pulchra, pulchrum."],
 ["„Laetī cantant“ übersetzt man am besten …", ["Sie singen fröhlich.","Die Fröhlichen singen nicht.","Sie singen über Fröhliche.","Er singt fröhlich."], "Prädikativum: Art und Weise."]
]},

{id:"la-adj-3", g:"Adjektive und Adverbien", t:"Adjektive der 3. Deklination", s:"ācer, ācris, ācre · fortis, forte · fēlīx, fēlīcis", k:"dreiendig zweiendig einendig", b:[
 "Adjektive der 3. Deklination gehen fast wie die **i-Stämme**: Ablativ Singular **-ī**, Genitiv Plural **-ium**, Neutrum Plural **-ia**.",
 {t:[["Art","Nominativ","Lernform"],["dreiendig","ācer (m), ācris (f), ācre (n)","ācer, ācris, ācre"],["zweiendig","fortis (m/f), forte (n)","fortis, forte"],["einendig","fēlīx (m/f/n)","fēlīx, Gen. fēlīcis"]]},
 {t:[["Kasus","m/f","n"],["Nom. Sg.","fort|is","fort|e"],["Gen.","fort|is","fort|is"],["Dat.","fort|ī","fort|ī"],["Akk.","fort|em","fort|e"],["Abl.","fort|ī","fort|ī"],["Nom. Pl.","fort|ēs","fort|ia"],["Gen.","fort|ium","fort|ium"],["Dat./Abl.","fort|ibus","fort|ibus"],["Akk.","fort|ēs (-īs)","fort|ia"]]},
 {w:"Einige einendige Adjektive gehen konsonantisch (Abl. -e, Gen. Pl. -um, n Pl. -a): *vetus, veteris* (alt), *dīves, dīvitis* (reich), *pauper, pauperis* (arm), *prīnceps* und alle **Komparative**: *maior, maius* → *maiōre, maiōrum, maiōra*."},
 {m:"Auch das **PPA** (*vocāns, vocantis*) geht wie ein einendiges Adjektiv – im Abl. Sg. meist auf *-e*, wenn es als Partizip steht."},
 {ex:[["Mīlitēs fortēs hostēs ācrēs vīcērunt.","Die tapferen Soldaten besiegten die wilden Feinde."],["Omnia tempora fēlīcia nōn sunt.","Nicht alle Zeiten sind glücklich."]]}
], q:[
 ["Ablativ Singular von „fortis“?", ["fortī","forte","fortem","fortis"], "Adjektive der 3. Dekl.: Abl. Sg. -ī."],
 ["Neutrum Plural von „omnis, omne“?", ["omnia","omna","omnēs","omnium"], "-ia im Neutrum Plural."],
 ["Wie viele Nominativformen hat „ācer, ācris, ācre“?", ["drei (dreiendig)","zwei","eine","vier"], "ācer m, ācris f, ācre n."],
 ["Genitiv Plural von „ingēns, ingentis“?", "=ingentium", "Gen. Pl. -ium."],
 ["Welches Adjektiv geht konsonantisch (Gen. Pl. -um)?", ["vetus, veteris","fortis, forte","ācer, ācris, ācre","fēlīx, fēlīcis"], "vetus: veterum."]
]},

{id:"la-steigerung", g:"Adjektive und Adverbien", t:"Steigerung (Komparation)", s:"longior, longissimus · melior, optimus", k:"komparativ superlativ elativ", b:[
 {t:[["Stufe","Bildung","Beispiel"],["Positiv","Grundform","longus – lang"],["Komparativ","Stamm + **-ior** (m/f), **-ius** (n)","longior, longius – länger"],["Superlativ","Stamm + **-issimus, -a, -um**","longissimus – der längste / sehr lang"]]},
 {h:"Sonderfälle"},
 {l:["Adjektive auf **-er**: Superlativ **-errimus**: *miser → miserrimus, pulcher → pulcherrimus, ācer → ācerrimus*.","*facilis, difficilis, similis, dissimilis, humilis, gracilis*: Superlativ **-illimus**: *facillimus*."]},
 {t:[["Positiv","Komparativ","Superlativ"],["bonus (gut)","melior, melius","optimus"],["malus (schlecht)","peior, peius","pessimus"],["magnus (groß)","maior, maius","maximus"],["parvus (klein)","minor, minus","minimus"],["multī (viele)","plūrēs, plūra","plūrimī"],["multum (viel)","plūs (+ Gen.)","plūrimum"]], c:"Unregelmäßige Steigerung – auswendig lernen!"},
 {h:"Deklination des Komparativs"},
 "Der Komparativ geht **konsonantisch** nach der 3. Deklination: *longior, longiōris, longiōrī, longiōrem, longiōre; Pl. longiōrēs, longiōrum, …; n Pl. longiōra*.",
 {h:"Übersetzung"},
 {l:["Vergleich mit **quam** oder **Ablativus comparationis**: *Mārcus maior est quam Paulus.* = *Mārcus Paulō maior est.* – Marcus ist größer als Paulus.","Komparativ **ohne** Vergleich: „ziemlich, allzu“: *Iter longius est.* – Der Weg ist ziemlich/zu lang.","Superlativ **ohne** Vergleich (**Elativ**): „sehr, äußerst“: *vir doctissimus* – ein sehr gelehrter Mann.","*quam* + Superlativ = möglichst: *quam celerrimē* – möglichst schnell."]}
], q:[
 ["Komparativ von „longus“ (m)?", ["longior","longius","longissimus","longer"], "-ior für m/f."],
 ["Superlativ von „miser“?", ["miserrimus","miserissimus","miserimus","miserior"], "Adjektive auf -er: -errimus."],
 ["Superlativ von „bonus“?", ["optimus","bonissimus","melior","maximus"], "unregelmäßig: bonus – melior – optimus."],
 ["„vir doctissimus“ ohne Vergleich übersetzt man …", ["ein sehr gelehrter Mann","der gelehrtere Mann","ein gelehrter Mann","ein Mann der Lehre"], "Elativ: sehr."],
 ["„quam celerrimē“ heißt …", ["möglichst schnell","schneller als","sehr langsam","wie schnell?"], "quam + Superlativ = möglichst."],
 ["Komparativ von „magnus“ (m)?", "=maior", "magnus – maior – maximus."]
]},

{id:"la-adverb", g:"Adjektive und Adverbien", t:"Adverbien", s:"lībere, fortiter, prūdenter – und ihre Steigerung", k:"adverb bildung", b:[
 "Adverbien sagen, **wie** etwas geschieht. Sie werden aus Adjektiven gebildet und **nicht** dekliniert.",
 {t:[["Adjektiv","Bildung","Adverb"],["a-/o-Dekl.: longus","Stamm + **-ē**","longē – weit"],["miser","Stamm + **-ē**","miserē – elend"],["3. Dekl.: fortis","Stamm + **-iter**","fortiter – tapfer"],["ācer, ācris","Stamm + **-iter**","ācriter – heftig"],["Stamm auf -nt: prūdēns","Stamm + **-er**","prūdenter – klug"]]},
 {t:[["Adjektiv","Adverb"],["bonus","bene – gut"],["malus","male – schlecht"],["facilis","facile – leicht"],["magnus","magnopere – sehr"],["multus","multum – viel"],["parvus","paulum – wenig"]], c:"Unregelmäßige Adverbien"},
 {h:"Steigerung"},
 "Komparativ = Neutrum Singular des Komparativs (**-ius**), Superlativ auf **-issimē**: *fortiter – fortius – fortissimē*; *bene – melius – optimē*; *male – peius – pessimē*; *multum – plūs – plūrimum*; *magnopere – magis – maximē*.",
 {w:"Nicht verwechseln: *-ē* (Adverb: *longē*) und *-e* (Ablativ/Vokativ: *amīce*). Und *-ius* ist Komparativ-Adverb **oder** Neutrum des Komparativs."}
], q:[
 ["Adverb zu „fortis“?", ["fortiter","fortē","fortius","forter"], "3. Dekl.: -iter."],
 ["Adverb zu „līber“?", ["līberē","līberiter","līber","lībenter"], "a-/o-Dekl.: -ē."],
 ["Adverb zu „bonus“?", ["bene","bonē","boniter","melius"], "unregelmäßig: bene."],
 ["Superlativ des Adverbs „fortiter“?", ["fortissimē","fortissimus","fortius","fortiter"], "-issimē."],
 ["Adverb zu „prūdēns, prūdentis“?", "=prūdenter", "Stamm auf -nt: -er."]
]},

{id:"la-pronadj", g:"Adjektive und Adverbien", t:"Pronominaladjektive", s:"ūnus, sōlus, tōtus, ūllus, nūllus, alius, alter, uter, neuter", k:"genitiv ius dativ i unus nauta", b:[
 "Neun Adjektive bilden den **Genitiv Singular auf -īus** und den **Dativ Singular auf -ī** – in allen drei Genera. Sonst gehen sie wie *bonus*.",
 {t:[["Kasus","m","f","n"],["Nom.","tōt|us","tōt|a","tōt|um"],["Gen.","tōt|īus","tōt|īus","tōt|īus"],["Dat.","tōt|ī","tōt|ī","tōt|ī"],["Akk.","tōt|um","tōt|am","tōt|um"],["Abl.","tōt|ō","tōt|ā","tōt|ō"]]},
 {m:"Merkwort **UNUS NAUTA**: **Ū**nus, **N**ūllus, **U**ter, **S**ōlus, **N**euter, **A**lius, **U**llus, **T**ōtus, **A**lter."},
 {l:["*alius, alia, aliud* (ein anderer) – Neutrum auf **-ud**, Genitiv meist *alterīus*.","*alter, altera, alterum* – der andere (von zweien).","*uter?* – wer von beiden? *neuter* – keiner von beiden. *uterque* – jeder von beiden."]},
 {ex:[["Tōtīus urbis cīvēs convēnērunt.","Die Bürger der ganzen Stadt kamen zusammen."],["Aliī rīdent, aliī flent.","Die einen lachen, die anderen weinen."]]}
], q:[
 ["Genitiv Singular von „tōtus“?", ["tōtīus","tōtī","tōtae","tōtōrum"], "Pronominaladjektive: Gen. -īus."],
 ["Dativ Singular feminin von „ūnus“?", ["ūnī","ūnae","ūnā","ūnīus"], "Dat. Sg. -ī in allen Genera."],
 ["„Aliī …, aliī …“ heißt …", ["die einen …, die anderen …","andere …, andere …","der eine …, der andere …(von zweien)","alle …"], "aliī – aliī."],
 ["Neutrum von „alius“?", ["aliud","alium","alia","alid"], "aliud."],
 ["Was bedeutet „neuter“?", ["keiner von beiden","neutral (Genus)","jeder von beiden","einer von beiden"], "neuter = keiner von beiden."]
]},

/* ===== Pronomen ===== */
{id:"la-perspron", g:"Pronomen", t:"Personal-, Reflexiv- und Possessivpronomen", s:"ego, tū, nōs, vōs · sē · meus, suus – oder eius?", k:"pronomen reflexiv possessiv suus eius", b:[
 {t:[["Kasus","ich","du","wir","ihr","sich (reflexiv)"],["Nom.","ego","tū","nōs","vōs","–"],["Gen.","meī","tuī","nostrī / nostrum","vestrī / vestrum","suī"],["Dat.","mihi","tibi","nōbīs","vōbīs","sibi"],["Akk.","mē","tē","nōs","vōs","sē"],["Abl.","mē (mēcum)","tē (tēcum)","nōbīs (nōbīscum)","vōbīs (vōbīscum)","sē (sēcum)"]]},
 "Das Subjekt-Pronomen steht nur zur **Betonung**: *Ego labōrō, tū dormīs.* – **Ich** arbeite, **du** schläfst. Sonst steckt die Person in der Verbendung.",
 {h:"Possessivpronomen"},
 "*meus, tuus, suus, noster, vester* gehen wie *bonus* bzw. *miser/pulcher*: *meus amīcus, mea māter, nostra patria*. Vokativ von *meus*: *mī*.",
 {h:"Reflexiv oder nicht? suus und eius"},
 {t:[["","bezieht sich auf das Subjekt (reflexiv)","bezieht sich auf jemand anderen"],["Pronomen","sē, sibi, suī","eum, eī, eius"],["Possessiv","suus, sua, suum (sein/ihr eigener)","eius (sein/ihr), eōrum/eārum (ihr, Pl.)"]]},
 {ex:[["Mārcus amīcum suum laudat.","Marcus lobt seinen (eigenen) Freund."],["Mārcus amīcum eius laudat.","Marcus lobt dessen Freund (den Freund eines anderen)."],["Puellae mātrem suam amant.","Die Mädchen lieben ihre Mutter."]]},
 {m:"Im **AcI** und in Gliedsätzen, die die Gedanken des Subjekts wiedergeben, bezieht sich *sē/suus* auf das Subjekt des **übergeordneten** Satzes: *Caesar dīcit sē venīre.* – Caesar sagt, dass **er** (Caesar) komme."}
], q:[
 ["Dativ von „ego“?", ["mihi","mē","meī","tibi"], "ego – meī – mihi – mē – mē."],
 ["„nōbīscum“ heißt …", ["mit uns","von uns","uns","für euch"], "cum wird angehängt."],
 ["„Paulus librum suum legit.“", ["Paulus liest sein (eigenes) Buch.","Paulus liest dessen Buch (eines anderen).","Paulus liest ihr Buch.","Paulus liest das Buch."], "suus bezieht sich aufs Subjekt."],
 ["„Paulus librum eius legit.“", ["Paulus liest dessen Buch (eines anderen).","Paulus liest sein eigenes Buch.","Paulus liest Bücher.","Er liest Paulus’ Buch vor."], "eius = nicht reflexiv."],
 ["„Caesar dīcit sē victōrem esse.“ – wer ist Sieger?", ["Caesar","jemand anderes","sie (Plural)","man weiß es nicht"], "sē im AcI bezieht sich aufs Subjekt des Hauptsatzes."]
]},

{id:"la-demonstr", g:"Pronomen", t:"Demonstrativpronomen", s:"is, hic, ille, iste, ipse, īdem", k:"is ea id hic haec hoc ille illa illud ipse idem", b:[
 "Demonstrativpronomen weisen auf etwas hin. Sie haben (wie die Pronominaladjektive) im Genitiv Sg. **-ius** und im Dativ Sg. **-ī**.",
 {t:[["Kasus","m","f","n"],["Nom. Sg.","is","ea","id"],["Gen.","eius","eius","eius"],["Dat.","eī","eī","eī"],["Akk.","eum","eam","id"],["Abl.","eō","eā","eō"],["Nom. Pl.","eī (iī)","eae","ea"],["Gen.","eōrum","eārum","eōrum"],["Dat./Abl.","eīs (iīs)","eīs (iīs)","eīs (iīs)"],["Akk.","eōs","eās","ea"]], c:"is, ea, id – er, sie, es; dieser; der(jenige)"},
 {t:[["Kasus","m","f","n"],["Nom. Sg.","hic","haec","hoc"],["Gen.","huius","huius","huius"],["Dat.","huic","huic","huic"],["Akk.","hunc","hanc","hoc"],["Abl.","hōc","hāc","hōc"],["Nom. Pl.","hī","hae","haec"],["Gen.","hōrum","hārum","hōrum"],["Dat./Abl.","hīs","hīs","hīs"],["Akk.","hōs","hās","haec"]], c:"hic, haec, hoc – dieser (hier); der Letztgenannte"},
 {t:[["Kasus","m","f","n"],["Nom. Sg.","ille","illa","illud"],["Gen.","illīus","illīus","illīus"],["Dat.","illī","illī","illī"],["Akk.","illum","illam","illud"],["Abl.","illō","illā","illō"],["Nom. Pl.","illī","illae","illa"],["Gen.","illōrum","illārum","illōrum"]], c:"ille, illa, illud – jener (dort); jener berühmte. *iste, ista, istud* (dieser da – oft abwertend) geht genauso."},
 {h:"ipse und īdem"},
 {l:["*ipse, ipsa, ipsum* – selbst: *rēx ipse* = der König selbst. Formen wie *ille*, aber Neutrum *ipsum*.","*īdem, eadem, idem* – derselbe: *is* + *-dem*; Akk. *eundem, eandem* (m vor d wird n), Gen. Pl. *eōrundem, eārundem*."]},
 {w:"*haec* kann Nom. Sg. f **oder** Nom./Akk. Pl. n sein. *hōc* (Abl.) und *hoc* (Nom./Akk. n) unterscheiden sich nur in der Länge."}
], q:[
 ["Genitiv Singular von „is, ea, id“?", ["eius","eī","eōrum","is"], "Gen. Sg. in allen Genera: eius."],
 ["Akkusativ Singular m von „hic“?", ["hunc","hanc","hoc","huic"], "hic – huius – huic – hunc – hōc."],
 ["Was bedeutet „ille“?", ["jener","dieser hier","er selbst","derselbe"], "ille = jener (dort)."],
 ["„rēx ipse“ heißt …", ["der König selbst","derselbe König","jener König","dieser König"], "ipse = selbst."],
 ["Was kann „haec“ sein?", ["Nom. Sg. f oder Nom./Akk. Pl. n","nur Nom. Pl. f","Abl. Sg.","Gen. Sg."], "haec ist doppeldeutig."],
 ["Akkusativ Singular m von „īdem“?", "=eundem", "eum + dem → eundem."]
]},

{id:"la-relativ", g:"Pronomen", t:"Relativpronomen und Relativsätze", s:"quī, quae, quod · relativischer Satzanschluss", k:"relativsatz qui quae quod satzanschluss", b:[
 {t:[["Kasus","m","f","n"],["Nom. Sg.","quī","quae","quod"],["Gen.","cuius","cuius","cuius"],["Dat.","cui","cui","cui"],["Akk.","quem","quam","quod"],["Abl.","quō","quā","quō"],["Nom. Pl.","quī","quae","quae"],["Gen.","quōrum","quārum","quōrum"],["Dat./Abl.","quibus","quibus","quibus"],["Akk.","quōs","quās","quae"]]},
 {m:"Das Relativpronomen richtet sich in **Genus und Numerus** nach seinem Bezugswort, den **Kasus** bekommt es aus **seinem eigenen Satz**."},
 {ex:[["Puella, quam vidēs, mea soror est.","Das Mädchen, das du siehst, ist meine Schwester. (quam: f Sg. wie puella, Akk. als Objekt zu vidēs)"],["Amīcī, quibus librōs dedī, gaudent.","Die Freunde, denen ich Bücher gegeben habe, freuen sich."]]},
 {h:"Relativischer Satzanschluss"},
 "Steht ein Relativpronomen **am Satzanfang nach einem Punkt** (oder Semikolon), übersetzt man es mit einem **Demonstrativpronomen**: *Quae cum ita sint, …* – Da **dies** so ist, … *Quō audītō …* – Als **dies** gehört worden war …",
 {h:"Relativsätze im Konjunktiv"},
 "Steht im Relativsatz ein Konjunktiv, hat er oft einen Nebensinn: **final** (*Lēgātōs mīsit, quī pācem peterent.* – Er schickte Gesandte, **die um Frieden bitten sollten**), **konsekutiv** (*Nēmō est, quī hoc nesciat.* – Es gibt niemanden, **der** das **nicht wüsste**) oder **kausal**.",
 {w:"*quae* hat vier Möglichkeiten: Nom. Sg. f, Nom. Pl. f, Nom. Pl. n, Akk. Pl. n. Achte auf das Bezugswort!"}
], q:[
 ["Woher bekommt das Relativpronomen seinen Kasus?", ["aus seinem eigenen (Relativ-)Satz","vom Bezugswort","immer Nominativ","vom Hauptsatz-Prädikat"], "Genus und Numerus vom Bezugswort, Kasus aus dem Relativsatz."],
 ["„Vir, ___ librum dedī, gaudet.“ (dem ich …)", ["cui","quem","quī","cuius"], "Dativ Singular: cui."],
 ["„Quō factō …“ am Satzanfang übersetzt man …", ["Nachdem dies getan worden war …","Wodurch getan …","Wer tat …","Was er tat …"], "Relativischer Satzanschluss: Demonstrativ."],
 ["Genitiv Plural feminin von „quī“?", "=quārum", "quī, quae, quod: quārum."],
 ["„Lēgātōs mīsit, quī pācem peterent.“ – Sinn des Relativsatzes?", ["final (Zweck)","temporal","konzessiv","nur beschreibend"], "Konjunktiv im Relativsatz: Zweck."]
]},

{id:"la-frage-indef", g:"Pronomen", t:"Frage- und Indefinitpronomen, Fragesätze", s:"quis? quid? · -ne, nōnne, num · aliquis, quīdam, quisque", k:"fragesatz indefinit aliquis quidam quisque nonne num", b:[
 {h:"Fragepronomen"},
 "Substantivisch: *quis?* (wer?), *quid?* (was?) – sonst wie *quī*: *cuius?* (wessen?), *cui?* (wem?), *quem?* (wen?), *quō?* (womit?). Adjektivisch: *quī, quae, quod?* (welcher?): *Quem librum legis?* – Welches Buch liest du?",
 {h:"Fragepartikeln"},
 {t:[["Partikel","erwartete Antwort","Beispiel"],["-ne (angehängt)","offen","Venitne? – Kommt er?"],["nōnne","Ja!","Nōnne venit? – Kommt er etwa nicht? / Er kommt doch?"],["num","Nein!","Num venit? – Kommt er etwa?"],["utrum … an","Entscheidung","Utrum venit an nōn? – Kommt er oder nicht?"]]},
 "Weitere Fragewörter: *ubi?* (wo?), *unde?* (woher?), *quō?* (wohin?), *cūr? quārē?* (warum?), *quandō?* (wann?), *quōmodo?* (wie?), *quot?* (wie viele?), *quantus?* (wie groß?), *quālis?* (wie beschaffen?).",
 {h:"Indefinitpronomen (irgendwer, jeder, ein gewisser)"},
 {t:[["Pronomen","Bedeutung"],["aliquis, aliquid","irgendwer, irgendetwas"],["quis, quid (nach sī, nisi, nē, num)","irgendwer – *sī quis* = wenn jemand"],["quīdam, quaedam, quiddam/quoddam","ein gewisser, ein (bestimmter)"],["quisque, quidque","jeder (einzelne)"],["quisquam, quicquam","(irgend)jemand (in verneinten Sätzen)"],["nēmō / nihil","niemand / nichts"],["quīvīs, quīlibet","jeder Beliebige"]]},
 {m:"**Nach sī, nisi, num, nē fällt das ali- weg**: *sī quis* = wenn jemand, *nē quid* = damit nicht irgendetwas."}
], q:[
 ["„Num venit?“ erwartet die Antwort …", ["Nein","Ja","Vielleicht","keine"], "num erwartet Nein."],
 ["„Nōnne venit?“ erwartet …", ["Ja","Nein","eine Zahl","keine Antwort"], "nōnne erwartet Ja."],
 ["Was heißt „sī quis“?", ["wenn jemand","wenn wer?","wenn jeder","wenn niemand"], "Nach sī fällt ali- weg."],
 ["„quīdam“ bedeutet …", ["ein gewisser","jeder","niemand","welcher?"], "quīdam = ein gewisser."],
 ["Wie heißt „wer?“", "=quis", "quis? quid?"]
]},

{id:"la-zahlen", g:"Pronomen", t:"Zahlwörter und römische Zahlen", s:"ūnus, duo, trēs … · prīmus, secundus … · I V X L C D M", k:"zahlen ordnungszahlen roemische ziffern", b:[
 {t:[["Zahl","Grundzahl","Ordnungszahl","Ziffer"],["1","ūnus, a, um","prīmus","I"],["2","duo, duae, duo","secundus / alter","II"],["3","trēs, tria","tertius","III"],["4","quattuor","quārtus","IV"],["5","quīnque","quīntus","V"],["6","sex","sextus","VI"],["7","septem","septimus","VII"],["8","octō","octāvus","VIII"],["9","novem","nōnus","IX"],["10","decem","decimus","X"],["20","vīgintī","vīcēsimus","XX"],["50","quīnquāgintā","quīnquāgēsimus","L"],["100","centum","centēsimus","C"],["500","quīngentī","quīngentēsimus","D"],["1000","mīlle","mīllēsimus","M"]]},
 {h:"Deklinierbare Grundzahlen"},
 {l:["*ūnus* geht wie *tōtus* (Gen. *ūnīus*, Dat. *ūnī*).","*duo*: Gen. *duōrum, duārum*, Dat./Abl. *duōbus, duābus*, Akk. *duōs, duās, duo*.","*trēs, tria*: Gen. *trium*, Dat./Abl. *tribus*.","*mīlle* ist undeklinierbar; der Plural *mīlia* ist ein Substantiv mit Genitiv: *tria mīlia mīlitum* – dreitausend Soldaten.","4 bis 100 sind undeklinierbar, die Hunderter (*ducentī, -ae, -a*) gehen wie *bonī*."]},
 {h:"Römische Ziffern"},
 "Steht eine kleinere Ziffer **vor** einer größeren, wird sie abgezogen: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. Sonst wird addiert: MMXXVI = 2026.",
 {ex:[["Duo cōnsulēs quotannīs creābantur.","Jedes Jahr wurden zwei Konsuln gewählt."],["Ūnā hōrā tria mīlia passuum ambulāvimus.","In einer Stunde gingen wir drei Meilen."]]}
], q:[
 ["Was bedeutet „tertius“?", ["der Dritte","drei","dreimal","der Zweite"], "Ordnungszahl."],
 ["Welche Zahl ist XL?", ["40","60","90","110"], "X vor L wird abgezogen: 50 − 10."],
 ["„tria mīlia mīlitum“ heißt …", ["dreitausend Soldaten","drei Soldaten","dreihundert Soldaten","der dritte Soldat"], "mīlia + Genitiv."],
 ["Dativ von „duo“ (m)?", ["duōbus","duīs","duōrum","duō"], "duo – duōrum – duōbus."],
 ["Schreibe 2026 in römischen Ziffern.", "=MMXXVI", "M + M + X + X + V + I."]
]}
);

GRAM_LA.push(
/* ===== Verben ===== */
{id:"la-verb-grund", g:"Verben", t:"Verben: Grundbegriffe und Konjugationen", s:"Stammformen, Personalendungen, Konjugationsklassen", k:"konjugation stammformen personalendungen", b:[
 "Ein lateinisches Verb zeigt in **einer** Form: Person, Numerus, Tempus, Modus und Genus verbi (Aktiv/Passiv). *vocāverātis* = 2. Person Plural Plusquamperfekt Indikativ Aktiv – „ihr hattet gerufen“.",
 {h:"Personalendungen (Aktiv)"},
 {t:[["Person","Endung","Beispiel"],["1. Sg. (ich)","-ō / -m","vocō, vocābam"],["2. Sg. (du)","-s","vocās"],["3. Sg. (er, sie, es)","-t","vocat"],["1. Pl. (wir)","-mus","vocāmus"],["2. Pl. (ihr)","-tis","vocātis"],["3. Pl. (sie)","-nt","vocant"]]},
 {h:"Die Stammformen"},
 "Jedes Verb lernst du mit seinen Stammformen – aus ihnen kannst du **alle** Formen bilden: *vocāre* (Infinitiv) – *vocō* (1. Sg. Präsens) – *vocāvī* (1. Sg. Perfekt) – *vocātum* (Supinum/PPP).",
 {h:"Die Konjugationsklassen"},
 {t:[["Klasse","Infinitiv","1. Sg.","Kennzeichen"],["a-Konjugation","voc|āre","vocō","langes ā"],["e-Konjugation","mon|ēre","moneō","langes ē, 1. Sg. -eō"],["i-Konjugation","aud|īre","audiō","langes ī"],["konsonantische","dīc|ere","dīcō","kurzes e, Stamm auf Konsonant"],["gemischte (kurzvokalische i-)","cap|ere","capiō","kurzes e, aber 1. Sg. -iō"]]},
 {m:"*-ēre* (lang) = e-Konjugation, *-ere* (kurz) = konsonantisch oder gemischt. Die 1. Sg. entscheidet: *-iō* → gemischt (*capiō, faciō*), sonst konsonantisch (*dīcō*)."}
], q:[
 ["Welche Person zeigt die Endung „-tis“?", ["2. Pl. (ihr)","3. Pl. (sie)","1. Pl. (wir)","2. Sg. (du)"], "-tis = ihr."],
 ["Zu welcher Konjugation gehört „monēre, moneō“?", ["e-Konjugation","a-Konjugation","konsonantische","i-Konjugation"], "langes ē, 1. Sg. -eō."],
 ["Zu welcher Konjugation gehört „capere, capiō“?", ["gemischte Konjugation","i-Konjugation","konsonantische","e-Konjugation"], "kurzes -ere, aber -iō."],
 ["Was ist „vocātum“ in der Reihe „vocāre, vocō, vocāvī, vocātum“?", ["Supinum / PPP-Stamm","Perfekt","Präsens","Infinitiv"], "Die vierte Stammform."],
 ["Welche Endung hat die 1. Pers. Pl.?", "=-mus|mus", "wir: -mus."]
]},

{id:"la-praesens", g:"Verben", t:"Präsens Aktiv", s:"vocō, moneō, audiō, dīcō, capiō – und esse", k:"praesens gegenwart", b:[
 {t:[["","a-Konj.","e-Konj.","i-Konj.","kons.","gemischt"],["ich","voc|ō","mon|eō","aud|iō","dīc|ō","cap|iō"],["du","voc|ās","mon|ēs","aud|īs","dīc|is","cap|is"],["er/sie/es","voc|at","mon|et","aud|it","dīc|it","cap|it"],["wir","voc|āmus","mon|ēmus","aud|īmus","dīc|imus","cap|imus"],["ihr","voc|ātis","mon|ētis","aud|ītis","dīc|itis","cap|itis"],["sie","voc|ant","mon|ent","aud|iunt","dīc|unt","cap|iunt"],["Infinitiv","voc|āre","mon|ēre","aud|īre","dīc|ere","cap|ere"]]},
 {m:"In der konsonantischen Konjugation steht ein **Bindevokal**: *-i-* (dīcis, dīcit, dīcimus, dīcitis), aber *-u-* in der 3. Pl. (dīcunt)."},
 {h:"esse – sein"},
 {t:[["Person","esse","posse (können)"],["ich","sum","possum"],["du","es","potes"],["er/sie/es","est","potest"],["wir","sumus","possumus"],["ihr","estis","potestis"],["sie","sunt","possunt"]]},
 "Das lateinische Präsens kann man oft auch mit „gerade“ übersetzen. In Erzählungen steht manchmal das **historische Präsens** – dann übersetzt man mit Präteritum.",
 {ex:[["Mārcus amīcōs exspectat.","Marcus wartet auf die Freunde."],["Puerī in forum currunt.","Die Jungen laufen auf das Forum."]]}
], q:[
 ["3. Pers. Pl. Präsens von „dīcere“?", ["dīcunt","dīcent","dīcint","dīcant"], "Konsonantisch: -unt."],
 ["2. Pers. Sg. Präsens von „audīre“?", ["audīs","audis","audiēs","audiās"], "i-Konjugation: audīs."],
 ["„potestis“ heißt …", ["ihr könnt","sie können","du kannst","wir können"], "posse: potestis = ihr könnt."],
 ["1. Pers. Pl. Präsens von „monēre“?", "=monēmus", "e-Konjugation: monēmus."],
 ["3. Pers. Pl. Präsens von „capere“?", ["capiunt","capunt","capient","capant"], "gemischt: capiunt."],
 ["Was ist „estis“?", ["ihr seid","sie sind","wir sind","du bist"], "esse: estis."]
]},

{id:"la-imperativ", g:"Verben", t:"Imperativ", s:"vocā! vocāte! · dīc! dūc! fac! fer! · nōlī + Infinitiv", k:"befehl aufforderung verbot", b:[
 {t:[["","a-Konj.","e-Konj.","i-Konj.","kons.","gemischt","esse"],["Singular","vocā!","monē!","audī!","mitt|e!","cap|e!","es!"],["Plural","vocāte!","monēte!","audīte!","mitt|ite!","cap|ite!","este!"]]},
 {m:"Kurzformen ohne -e: **dīc!** (sag!), **dūc!** (führe!), **fac!** (mach!), **fer!** (trag!) – Plural regelmäßig: *dīcite, dūcite, facite, ferte*."},
 {h:"Verbote"},
 "Verneinte Befehle bildet man mit **nōlī / nōlīte + Infinitiv** („wolle nicht …“) oder mit **nē + Konjunktiv Perfekt**: *Nōlī timēre!* – Fürchte dich nicht! *Nē timueris!* – Fürchte dich nicht!",
 {h:"Imperativ II (Futur)"},
 "In Gesetzen und Anweisungen gibt es einen Imperativ auf **-tō / -tōte**: *estō!* (du sollst sein), *mementō!* (denke daran!).",
 {ex:[["Audīte, amīcī!","Hört, Freunde!"],["Nōlīte clāmāre!","Schreit nicht!"]]}
], q:[
 ["Imperativ Singular von „laudāre“?", ["laudā!","laudāte!","laudāre!","lauda!"], "a-Konj.: Stamm laudā."],
 ["Imperativ Singular von „dīcere“?", ["dīc!","dīce!","dīcā!","dīcite!"], "Kurzform: dīc!"],
 ["„Nōlī timēre!“ heißt …", ["Fürchte dich nicht!","Ich will nicht fürchten.","Fürchtet euch!","Du fürchtest dich nicht."], "nōlī + Infinitiv = Verbot."],
 ["Imperativ Plural von „audīre“?", "=audīte", "audīte!"],
 ["Imperativ Singular von „esse“?", ["es!","sum!","este!","esse!"], "es! – sei!"]
]},

{id:"la-imperfekt", g:"Verben", t:"Imperfekt", s:"Kennzeichen -ba-: vocābam, audiēbam, eram", k:"imperfekt vergangenheit -ba-", b:[
 "Das Imperfekt beschreibt Vorgänge in der Vergangenheit, die **andauerten**, sich **wiederholten** oder den **Hintergrund** bilden. Kennzeichen: **-ba-**.",
 {t:[["","a-Konj.","e-Konj.","i-Konj./gem.","kons.","esse"],["ich","vocā|bam","monē|bam","audi|ēbam","dīc|ēbam","eram"],["du","vocā|bās","monē|bās","audi|ēbās","dīc|ēbās","erās"],["er","vocā|bat","monē|bat","audi|ēbat","dīc|ēbat","erat"],["wir","vocā|bāmus","monē|bāmus","audi|ēbāmus","dīc|ēbāmus","erāmus"],["ihr","vocā|bātis","monē|bātis","audi|ēbātis","dīc|ēbātis","erātis"],["sie","vocā|bant","monē|bant","audi|ēbant","dīc|ēbant","erant"]]},
 {m:"Imperfekt = **Hintergrund, Zustand, Wiederholung** („pflegte zu …“). Perfekt = **einmalige, vorwärtstreibende Handlung**. *Dum Mārcus dormiēbat, fūr intrāvit.* – Während Marcus schlief, kam ein Dieb herein."},
 {ex:[["Ōlim Rōmānī cum Gallīs saepe pugnābant.","Einst kämpften die Römer oft mit den Galliern."],["Puer in hortō lūdēbat.","Der Junge spielte im Garten."]]}
], q:[
 ["Kennzeichen des Imperfekts?", ["-ba-","-v-","-erā-","-bi-"], "Imperfekt: -ba-."],
 ["„vocābāmus“ heißt …", ["wir riefen","wir werden rufen","wir haben gerufen","ihr rieft"], "1. Pl. Imperfekt."],
 ["1. Pers. Sg. Imperfekt von „esse“?", ["eram","erō","fuī","sim"], "eram – ich war."],
 ["3. Pers. Pl. Imperfekt von „audīre“?", "=audiēbant", "audiēbant."],
 ["Wofür steht das Imperfekt typischerweise?", ["Hintergrund, Dauer, Wiederholung","eine einmalige plötzliche Handlung","die Zukunft","einen Befehl"], "Imperfekt = Hintergrund."]
]},

{id:"la-futur", g:"Verben", t:"Futur I", s:"vocābō – aber dīcam, dīcēs! · erō", k:"futur zukunft bo bi bu", b:[
 "Beim Futur gibt es **zwei Bildungsweisen**:",
 {t:[["","a-/e-Konjugation: -b- + Bindevokal","kons./i-/gem.: -a-/-e-","esse"],["ich","vocā|bō","dīc|am","erō"],["du","vocā|bis","dīc|ēs","eris"],["er","vocā|bit","dīc|et","erit"],["wir","vocā|bimus","dīc|ēmus","erimus"],["ihr","vocā|bitis","dīc|ētis","eritis"],["sie","vocā|bunt","dīc|ent","erunt"]], c:"monēbō wie vocābō; audiam, audiēs wie dīcam; capiam, capiēs wie dīcam."},
 {m:"Merkvers: **„a und e – bo, bi, bu; i und kons. – a und e“**. Also: *vocābō, monēbō* – aber *dīcam, audiam, capiam*."},
 {w:"Verwechslungsgefahr: *dīcet* (er wird sagen, Futur) – *dīcit* (er sagt, Präsens) – *dīcat* (er soll sagen, Konjunktiv). *audiam* kann Futur **oder** Konjunktiv Präsens sein!"},
 {ex:[["Crās vōs vīsitābō.","Morgen werde ich euch besuchen."],["Mox veniet.","Bald wird er kommen."]]}
], q:[
 ["Futur I, 1. Pers. Sg. von „laudāre“?", ["laudābō","laudam","laudābam","laudāverō"], "a-Konj.: -bō."],
 ["Futur I, 3. Pers. Sg. von „dīcere“?", ["dīcet","dīcit","dīcat","dīcēbit"], "kons.: -et."],
 ["„erunt“ heißt …", ["sie werden sein","sie waren","sie sind gewesen","sie wären"], "Futur von esse."],
 ["Futur I, 1. Pers. Pl. von „monēre“?", "=monēbimus", "e-Konj.: -bimus."],
 ["Was kann „audiam“ sein?", ["Futur I oder Konjunktiv Präsens","nur Präsens","Imperfekt","Perfekt"], "doppeldeutig."]
]},

{id:"la-perfekt", g:"Verben", t:"Perfekt Aktiv", s:"vocāvī, monuī, dīxī, vēnī, dedī, ascendī", k:"perfekt bildung perfektstamm", b:[
 "Das Perfekt erzählt **einmalige, abgeschlossene** Handlungen der Vergangenheit. Im Deutschen meist **Präteritum**: *vēnī, vīdī, vīcī* – ich kam, sah, siegte.",
 {h:"Endungen (für alle Verben gleich)"},
 {t:[["Person","Endung","Beispiel"],["ich","-ī","vocāv|ī"],["du","-istī","vocāv|istī"],["er","-it","vocāv|it"],["wir","-imus","vocāv|imus"],["ihr","-istis","vocāv|istis"],["sie","-ērunt","vocāv|ērunt"]]},
 {h:"Wie wird der Perfektstamm gebildet?"},
 {t:[["Art","Beispiel"],["v-Perfekt","vocāre → vocā**v**ī, audīre → audī**v**ī"],["u-Perfekt","monēre → mon**u**ī, tacēre → tacuī"],["s-Perfekt","dīcere → dī**x**ī (c+s), scrībere → scrīpsī, manēre → mānsī"],["Dehnungsperfekt","venīre → v**ē**nī, legere → l**ē**gī, facere → f**ē**cī"],["Reduplikationsperfekt","dare → **de**dī, currere → **cu**currī, pellere → **pe**pulī"],["Stammperfekt (ohne Änderung)","dēfendere → dēfendī, ascendere → ascendī"]]},
 {m:"Darum lernt man die **3. Stammform** auswendig: Der Perfektstamm lässt sich nicht sicher vorhersagen. *esse → fuī*, *īre → iī*, *ferre → tulī*."},
 {w:"*venit* (er kommt) – *vēnit* (er kam): nur die Länge unterscheidet Präsens und Perfekt!"}
], q:[
 ["Endung der 3. Pers. Pl. Perfekt?", ["-ērunt","-unt","-ant","-erant"], "vocāvērunt."],
 ["Perfekt von „dīcere“ (1. Sg.)?", ["dīxī","dīcī","dīcāvī","dīcuī"], "s-Perfekt: dīxī."],
 ["Was für ein Perfekt ist „dedī“?", ["Reduplikationsperfekt","Dehnungsperfekt","v-Perfekt","s-Perfekt"], "Die Silbe de- wird verdoppelt."],
 ["„monuistī“ heißt …", ["du hast ermahnt","ihr habt ermahnt","du ermahnst","er hat ermahnt"], "2. Sg. Perfekt."],
 ["Perfekt von „esse“ (1. Sg.)?", "=fuī", "esse, sum, fuī."],
 ["Wie übersetzt man das lateinische Perfekt in Erzählungen meistens?", ["mit dem Präteritum","mit dem Präsens","mit dem Futur","mit dem Konjunktiv"], "vēnī, vīdī, vīcī – ich kam, sah, siegte."]
]},

{id:"la-plqpf-fut2", g:"Verben", t:"Plusquamperfekt und Futur II", s:"vocāveram – vocāverō", k:"plusquamperfekt vorvergangenheit futur 2 vorzeitigkeit", b:[
 "Beide werden vom **Perfektstamm** gebildet. Die Endungen sehen aus wie das Imperfekt bzw. Futur von *esse*.",
 {t:[["Person","Plusquamperfekt","Futur II"],["ich","vocāv|eram","vocāv|erō"],["du","vocāv|erās","vocāv|eris"],["er","vocāv|erat","vocāv|erit"],["wir","vocāv|erāmus","vocāv|erimus"],["ihr","vocāv|erātis","vocāv|eritis"],["sie","vocāv|erant","vocāv|erint"]]},
 {l:["**Plusquamperfekt** = Vorvergangenheit: *Cum vēnissem, amīcus iam abierat.* – Als ich kam, war der Freund schon weggegangen.","**Futur II** = Vorzeitigkeit in der Zukunft. Im Deutschen meist **Präsens oder Perfekt**: *Sī vēneris, gaudēbō.* – Wenn du kommst (gekommen bist), werde ich mich freuen."]},
 {w:"Futur II 3. Pl. *-erint* ≠ Perfekt *-ērunt*. Und Futur II 3. Pl. sieht genauso aus wie der Konjunktiv Perfekt (*vocāverint*)!"}
], q:[
 ["„vocāverant“ ist …", ["3. Pl. Plusquamperfekt","3. Pl. Perfekt","3. Pl. Futur II","3. Pl. Imperfekt"], "-erant = Plusquamperfekt."],
 ["Wie übersetzt man Futur II im Nebensatz meist?", ["mit Präsens oder Perfekt","immer mit „werde … haben“","mit Plusquamperfekt","mit Konjunktiv"], "Sī vēneris – wenn du kommst."],
 ["1. Pers. Sg. Plusquamperfekt von „dīcere“?", "=dīxeram", "Perfektstamm dīx- + eram."],
 ["„fuerat“ heißt …", ["er war gewesen","er wird gewesen sein","er ist gewesen","er war"], "Plusquamperfekt von esse."],
 ["Was zeigt das Plusquamperfekt?", ["Vorvergangenheit","Gleichzeitigkeit","Zukunft","Befehl"], "vor einem anderen vergangenen Ereignis."]
]},

{id:"la-passiv", g:"Verben", t:"Passiv (Präsensstamm)", s:"vocor, vocāris, vocātur … · vocābar · vocābor", k:"passiv leideform r ris tur", b:[
 "Im Passiv wird mit dem Subjekt **etwas gemacht**: *Puer laudātur.* – Der Junge wird gelobt. Die Passiv-Endungen ersetzen die Aktiv-Endungen.",
 {t:[["Person","Endung","Präsens","Imperfekt","Futur I"],["ich","-r / -or","voc|or","vocāba|r","vocāb|or"],["du","-ris","vocā|ris","vocābā|ris","vocābe|ris"],["er","-tur","vocā|tur","vocābā|tur","vocābi|tur"],["wir","-mur","vocā|mur","vocābā|mur","vocābi|mur"],["ihr","-minī","vocā|minī","vocābā|minī","vocābi|minī"],["sie","-ntur","voca|ntur","vocāba|ntur","vocābu|ntur"]]},
 {t:[["","kons. (dīcere)","i-Konj. (audīre)"],["Präsens","dīcor, dīceris, dīcitur, dīcimur, dīciminī, dīcuntur","audior, audīris, audītur, audīmur, audīminī, audiuntur"],["Futur I","dīcar, dīcēris, dīcētur …","audiar, audiēris, audiētur …"]]},
 "Infinitiv Präsens Passiv: **-rī** (*vocārī, monērī, audīrī*), in der konsonantischen und gemischten Konjugation nur **-ī** (*dīcī, capī*).",
 {m:"Der **Urheber** (Person) steht mit *ā/ab* + Ablativ, das **Mittel** im bloßen Ablativ: *Urbs ā Rōmānīs igne dēlēta est.* – Die Stadt wurde von den Römern durch Feuer zerstört."},
 {tip:"Ein Passiv kann man oft mit „man“ übersetzen: *Dīcitur* – man sagt. Oder reflexiv: *movērī* – sich bewegen; *lavārī* – sich waschen."}
], q:[
 ["„laudātur“ heißt …", ["er wird gelobt","er lobt","er wurde gelobt","er hat gelobt"], "3. Sg. Präsens Passiv."],
 ["Endung der 2. Pers. Pl. Passiv?", ["-minī","-tis","-ntur","-mur"], "vocāminī – ihr werdet gerufen."],
 ["Infinitiv Präsens Passiv von „dīcere“?", ["dīcī","dīcerī","dīcārī","dictum esse"], "kons. Konj.: nur -ī."],
 ["„vocābantur“ ist …", ["3. Pl. Imperfekt Passiv","3. Pl. Präsens Passiv","3. Pl. Futur Passiv","3. Pl. Perfekt Passiv"], "-ba- + -ntur."],
 ["Infinitiv Präsens Passiv von „laudāre“?", "=laudārī", "a-Konj.: -ārī."],
 ["Wie steht der Urheber (Person) beim Passiv?", ["ā/ab + Ablativ","bloßer Ablativ","Dativ","Genitiv"], "ā mīlite = vom Soldaten."]
]},

{id:"la-passiv-perf", g:"Verben", t:"Passiv (Perfektstamm)", s:"vocātus est, vocātus erat, vocātus erit", k:"perfekt passiv ppp esse", b:[
 "Perfekt, Plusquamperfekt und Futur II Passiv werden aus **PPP + Form von esse** gebildet. Das PPP passt sich dem Subjekt in **Kasus, Numerus und Genus** an.",
 {t:[["Person","Perfekt","Plusquamperfekt","Futur II"],["ich","vocātus, -a sum","vocātus, -a eram","vocātus, -a erō"],["du","vocātus, -a es","vocātus, -a erās","vocātus, -a eris"],["er/sie/es","vocātus, -a, -um est","vocātus, -a, -um erat","vocātus, -a, -um erit"],["wir","vocātī, -ae sumus","vocātī, -ae erāmus","vocātī, -ae erimus"],["ihr","vocātī, -ae estis","vocātī, -ae erātis","vocātī, -ae eritis"],["sie","vocātī, -ae, -a sunt","vocātī, -ae, -a erant","vocātī, -ae, -a erunt"]]},
 {w:"Nicht wörtlich übersetzen! *vocātus **est*** = er **ist gerufen worden** / er wurde gerufen (nicht: „er ist gerufen“). *vocātus **erat*** = er **war gerufen worden**."},
 {ex:[["Urbs capta est.","Die Stadt wurde eingenommen / ist eingenommen worden."],["Puellae laudātae sunt.","Die Mädchen wurden gelobt."],["Epistula scrīpta erat.","Der Brief war geschrieben worden."]]},
 "Infinitiv Perfekt Passiv: **PPP + esse**: *vocātum, -am, -um esse* (gerufen worden sein)."
], q:[
 ["„laudātus est“ heißt …", ["er ist gelobt worden / wurde gelobt","er ist gelobt (Zustand)","er wird gelobt","er hat gelobt"], "Perfekt Passiv."],
 ["„Puellae vocātae ___.“ (sie sind gerufen worden)", ["sunt","est","erant","sumus"], "Plural, Perfekt: sunt."],
 ["„captus erat“ ist …", ["Plusquamperfekt Passiv","Perfekt Passiv","Futur II Passiv","Imperfekt Passiv"], "PPP + erat."],
 ["Welche Form passt: „Templum ___ est.“ (wurde gebaut)", ["aedificātum","aedificātus","aedificāta","aedificātī"], "templum ist n Sg."],
 ["Infinitiv Perfekt Passiv von „vocāre“ (m)?", "=vocātum esse", "PPP + esse."]
]},

{id:"la-deponens", g:"Verben", t:"Deponentien und Semideponentien", s:"hortārī, hortor, hortātus sum · audēre, ausus sum", k:"deponens passive form aktive bedeutung", b:[
 "**Deponentien** haben **passive Formen**, aber **aktive Bedeutung**: *hortor* – ich ermahne (nicht: ich werde ermahnt).",
 {t:[["Konj.","Stammformen","Bedeutung"],["a","hortārī, hortor, hortātus sum","ermahnen, auffordern"],["e","verērī, vereor, veritus sum","fürchten, verehren"],["i","partīrī, partior, partītus sum","teilen"],["kons.","sequī, sequor, secūtus sum","folgen"],["gemischt","patī, patior, passus sum","erleiden, zulassen"]]},
 {t:[["","Form","Übersetzung"],["Präsens","hortātur","er ermahnt"],["Imperfekt","hortābātur","er ermahnte"],["Perfekt","hortātus est","er hat ermahnt"],["Infinitiv","hortārī","ermahnen"],["Imperativ","hortāre! hortāminī!","ermahne! ermahnt!"]]},
 {m:"Deponentien haben auch **aktive** Formen: PPA (*hortāns*), PFA (*hortātūrus*), Gerundium (*hortandī*). Ihr **PPP** wird **aktiv** und meist **vorzeitig** übersetzt: *hortātus* = einer, der ermahnt hat."},
 {h:"Semideponentien"},
 "Sie sind nur im Perfekt Deponentien: *audēre, audeō, ausus sum* (wagen), *gaudēre, gaudeō, gāvīsus sum* (sich freuen), *solēre, soleō, solitus sum* (gewohnt sein), *fīdere, fīdō, fīsus sum* (vertrauen). Umgekehrt: *revertī, revertor, revertī* (zurückkehren).",
 {tip:"Wichtige Deponentien: *cōnārī* (versuchen), *arbitrārī* (glauben), *loquī* (sprechen), *proficīscī* (aufbrechen), *nāscī* (geboren werden), *morī* (sterben), *orīrī* (entstehen), *ūtī* (gebrauchen), *fruī* (genießen), *pollicērī* (versprechen), *cōnfitērī* (gestehen)."}
], q:[
 ["„hortātur“ heißt …", ["er ermahnt","er wird ermahnt","er hat ermahnt","er ermahnte"], "Deponens: passive Form, aktive Bedeutung."],
 ["„secūtus est“ heißt …", ["er ist gefolgt","er wurde verfolgt","er folgt","er wird folgen"], "Perfekt eines Deponens: aktiv."],
 ["Was ist ein Semideponens?", ["ein Verb, das nur im Perfekt passive Formen mit aktiver Bedeutung hat","ein halbes Verb","ein Verb ohne Perfekt","ein unpersönliches Verb"], "z. B. audēre – ausus sum."],
 ["„locūtī sunt“ bedeutet …", ["sie haben gesprochen","sie wurden besprochen","sie sprechen","sie werden sprechen"], "loquī – locūtus sum."],
 ["Imperativ Singular von „cōnārī“?", ["cōnāre!","cōnā!","cōnārī!","cōnātor!"], "Deponens-Imperativ: -re."]
]},

{id:"la-esse-komp", g:"Unregelmäßige Verben", t:"esse, posse, prōdesse und Komposita", s:"sum, fuī · possum, potuī · adsum, absum …", k:"esse posse prodesse adesse abesse", b:[
 {t:[["","Präsens","Imperfekt","Futur I","Perfekt"],["ich","sum","eram","erō","fuī"],["du","es","erās","eris","fuistī"],["er","est","erat","erit","fuit"],["wir","sumus","erāmus","erimus","fuimus"],["ihr","estis","erātis","eritis","fuistis"],["sie","sunt","erant","erunt","fuērunt"]]},
 "Konjunktiv: *sim, sīs, sit, sīmus, sītis, sint* (Präsens), *essem, essēs, esset …* (Imperfekt). Infinitiv Futur: *futūrum esse* oder *fore*. PFA: *futūrus*.",
 {h:"Komposita"},
 {t:[["Verb","Bedeutung","Kasus"],["adesse, adsum, adfuī","da sein, helfen","+ Dativ"],["abesse, absum, āfuī","abwesend sein","+ ā/ab"],["dēesse, dēsum, dēfuī","fehlen","+ Dativ"],["interesse, intersum, interfuī","teilnehmen","+ Dativ"],["praeesse, praesum, praefuī","an der Spitze stehen","+ Dativ"],["prōdesse, prōsum, prōfuī","nützen","+ Dativ"],["posse, possum, potuī","können","+ Infinitiv"]]},
 {m:"**posse** = *pot-* + *esse*: vor **s** wird *pot-* zu **pos-** (*possum, possunt*), vor Vokal bleibt *pot-* (*potes, poteram, poterō*). **prōdesse**: vor Vokal *prōd-* (*prōdest, prōderam*), vor Konsonant *prō-* (*prōsum, prōsunt*)."},
 {ex:[["Amīcīs adesse dēbēmus.","Wir müssen den Freunden helfen."],["Hoc mihi multum prōdest.","Das nützt mir viel."]]}
], q:[
 ["Futur I, 3. Pers. Pl. von „esse“?", ["erunt","erant","sunt","fuērunt"], "erunt – sie werden sein."],
 ["„potuērunt“ heißt …", ["sie konnten / haben gekonnt","sie können","sie werden können","sie hatten gekonnt"], "Perfekt von posse."],
 ["„prōdest“ heißt …", ["es nützt","es fehlt","er ist da","er ist abwesend"], "prōdesse = nützen."],
 ["1. Pers. Sg. Imperfekt von „posse“?", "=poteram", "pot- + eram."],
 ["Mit welchem Kasus steht „adesse“ (helfen)?", ["Dativ","Akkusativ","Ablativ","Genitiv"], "alicui adesse."]
]},

{id:"la-ire-ferre", g:"Unregelmäßige Verben", t:"īre und ferre mit Komposita", s:"eō, iī, itum · ferō, tulī, lātum", k:"ire ferre redire abire transire", b:[
 {t:[["","īre (gehen)","ferre (tragen, bringen)","ferrī (Passiv)"],["ich","eō","ferō","feror"],["du","īs","fers","ferris"],["er","it","fert","fertur"],["wir","īmus","ferimus","ferimur"],["ihr","ītis","fertis","feriminī"],["sie","eunt","ferunt","feruntur"],["Imperfekt","ībam","ferēbam","ferēbar"],["Futur I","ībō, ībis …","feram, ferēs …","ferar, ferēris …"],["Perfekt","iī, īstī, iit …","tulī","lātus sum"],["Imperativ","ī! īte!","fer! ferte!",""],["PPA","iēns, euntis","ferēns, ferentis",""]]},
 {m:"*īre* bildet das Futur mit **-b-** (*ībō*) wie die a-/e-Konjugation. Vor a, o, u wird der Stamm zu **e-**: *eō, eunt, eam*. Im Perfekt wird *ii* oft zu *ī* zusammengezogen: *īstī, īsse, redīsse*."},
 {t:[["Kompositum","Bedeutung"],["abīre","weggehen"],["adīre","herangehen, angreifen, aufsuchen"],["exīre","hinausgehen"],["inīre","hineingehen, beginnen"],["perīre","zugrunde gehen"],["redīre","zurückkehren"],["trānsīre","hinübergehen, überschreiten"],["afferre (attulī, allātum)","herbeibringen, melden"],["auferre (abstulī, ablātum)","wegtragen, rauben"],["cōnferre (contulī, collātum)","zusammentragen, vergleichen; sē c. = sich begeben"],["īnferre (intulī, illātum)","hineintragen; bellum īnferre = Krieg beginnen gegen"],["offerre (obtulī, oblātum)","anbieten"],["referre (rettulī, relātum)","zurückbringen, berichten"],["tollere (sustulī, sublātum)","aufheben, beseitigen"]]},
 {ex:[["Cūr in forum nōn īs?","Warum gehst du nicht auf das Forum?"],["Mīlitēs Rōmam rediērunt.","Die Soldaten kehrten nach Rom zurück."]]}
], q:[
 ["3. Pers. Pl. Präsens von „īre“?", ["eunt","īunt","īnt","eant"], "eō, īs, it, īmus, ītis, eunt."],
 ["„fert“ heißt …", ["er trägt","er trug","er wird getragen","er wird tragen"], "ferre: fert."],
 ["Perfekt von „ferre“ (1. Sg.)?", "=tulī", "ferō, tulī, lātum."],
 ["Was bedeutet „redīre“?", ["zurückkehren","weggehen","angreifen","untergehen"], "red- + īre."],
 ["Futur I, 1. Pers. Sg. von „īre“?", ["ībō","eam","ībam","iī"], "īre bildet das Futur mit -b-."]
]},

{id:"la-velle", g:"Unregelmäßige Verben", t:"velle, nōlle, mālle", s:"volō – nōlō – mālō", k:"wollen nicht wollen lieber wollen", b:[
 {t:[["","velle (wollen)","nōlle (nicht wollen)","mālle (lieber wollen)"],["ich","volō","nōlō","mālō"],["du","vīs","nōn vīs","māvīs"],["er","vult","nōn vult","māvult"],["wir","volumus","nōlumus","mālumus"],["ihr","vultis","nōn vultis","māvultis"],["sie","volunt","nōlunt","mālunt"],["Imperfekt","volēbam","nōlēbam","mālēbam"],["Futur I","volam, volēs …","nōlam, nōlēs …","mālam, mālēs …"],["Perfekt","voluī","nōluī","māluī"],["Konj. Präs.","velim, velīs …","nōlim, nōlīs …","mālim, mālīs …"],["Konj. Impf.","vellem","nōllem","māllem"]]},
 {m:"*nōlle* = *nē* + *velle*, *mālle* = *magis* + *velle*. Den Imperativ gibt es nur von *nōlle*: **nōlī! nōlīte!** – und damit bildet man Verbote: *Nōlī flēre!* – Weine nicht!"},
 {w:"*vīs* kann „du willst“ (von velle) **oder** „Kraft/Gewalt“ (Nomen *vīs, vim, vī*) heißen."},
 {ex:[["Quid vīs?","Was willst du?"],["Mālō pācem quam bellum.","Ich will lieber Frieden als Krieg."]]}
], q:[
 ["„vult“ heißt …", ["er will","er wollte","du willst","sie wollen"], "volō, vīs, vult."],
 ["„nōlumus“ heißt …", ["wir wollen nicht","wir wollen lieber","wir wollen","ihr wollt nicht"], "nōlle: nōlumus."],
 ["„Nōlīte timēre!“", ["Fürchtet euch nicht!","Ihr wollt euch fürchten.","Fürchtet euch lieber!","Wir fürchten nicht."], "Verbot mit nōlīte + Infinitiv."],
 ["2. Pers. Sg. Präsens von „mālle“?", "=māvīs", "mālō, māvīs, māvult."],
 ["Konjunktiv Imperfekt von „velle“ (1. Sg.)?", ["vellem","velim","volēbam","voluissem"], "vellem."]
]},

{id:"la-fieri", g:"Unregelmäßige Verben", t:"fierī und unvollständige Verben", s:"fīō, factus sum · meminī, ōdī, coepī · inquit, ait", k:"fieri werden geschehen defektiva", b:[
 "*fierī* (werden, geschehen, gemacht werden) dient als **Passiv von facere** im Präsensstamm.",
 {t:[["Person","Präsens","Imperfekt","Futur I","Perfekt"],["ich","fīō","fīēbam","fīam","factus sum"],["du","fīs","fīēbās","fīēs","factus es"],["er","fit","fīēbat","fīet","factus est"],["wir","fīmus","fīēbāmus","fīēmus","factī sumus"],["ihr","fītis","fīēbātis","fīētis","factī estis"],["sie","fīunt","fīēbant","fīent","factī sunt"]], c:"Konj. Präsens: fīam, fīās …; Konj. Imperfekt: fierem, fierēs …; Infinitiv: fierī."},
 {ex:[["Quid fit?","Was geschieht?"],["Cicerō cōnsul factus est.","Cicero wurde Konsul."],["Fierī potest, ut …","Es kann geschehen, dass …"]]},
 {h:"Unvollständige Verben (Defektiva)"},
 {t:[["Verb","Bedeutung","Hinweis"],["meminī, meminisse","sich erinnern","Perfektform, Präsens-Bedeutung"],["ōdī, ōdisse","hassen","Perfektform, Präsens-Bedeutung"],["nōvī (von nōscere)","ich kenne, weiß","eigentlich: ich habe kennengelernt"],["coepī, coepisse","ich habe angefangen","Präsens: incipere"],["inquit","sagt(e) er","steht in wörtlicher Rede"],["ait / aiunt","sagt er / sagen sie",""]]},
 {m:"Bei *meminī, ōdī, nōvī* gilt: Perfekt = Präsens-Bedeutung, Plusquamperfekt = Präteritum (*memineram* – ich erinnerte mich)."}
], q:[
 ["„fit“ heißt …", ["es geschieht / wird","er macht","es wurde gemacht","er hat gemacht"], "fierī: fit."],
 ["Perfekt von „fierī“ (3. Sg. m)?", ["factus est","fīt","fuit","fēcit"], "factus est – er ist geworden."],
 ["„ōdī“ bedeutet …", ["ich hasse","ich hasste","ich habe gehasst (Vergangenheit)","ich werde hassen"], "Perfektform mit Präsens-Bedeutung."],
 ["„meminī“ heißt …", ["ich erinnere mich","ich erinnerte mich","ich werde mich erinnern","erinnere dich!"], "Perfektform, Präsens-Bedeutung."],
 ["Wie heißt „sie werden“ (fierī, Präsens)?", "=fīunt", "fīō, fīs, fit, fīmus, fītis, fīunt."]
]},

{id:"la-konj-bildung", g:"Verben", t:"Konjunktiv: Bildung", s:"vocem – vocārem – vocāverim – vocāvissem", k:"konjunktiv bildung moduszeichen", b:[
 "Der Konjunktiv hat **vier Tempora** (kein Futur). Die Kennzeichen:",
 {t:[["Tempus","Kennzeichen","a-Konj.","kons./andere","esse"],["Präsens","a-Konj.: **-e-**, sonst: **-a-**","vocem, vocēs, vocet …","dīcam, dīcās; moneam; audiam; capiam","sim, sīs, sit"],["Imperfekt","Infinitiv Präsens + Endung","vocārem, vocārēs …","dīcerem, monērem, audīrem","essem"],["Perfekt","Perfektstamm + **-eri-**","vocāverim, vocāveris …","dīxerim","fuerim"],["Plusquamperfekt","Perfektstamm + **-isse-**","vocāvissem …","dīxissem","fuissem"]]},
 {m:"Merkwort für den Konj. Präsens: **„Ein Riese isst Kaviar“** → a-Konj.: **e**, die anderen: **a**. Oder: *Wer ā hat, nimmt e – wer kein ā hat, nimmt a.*"},
 {h:"Passiv"},
 "*vocer, vocēris, vocētur* (Präsens), *vocārer* (Imperfekt), *vocātus sim* (Perfekt), *vocātus essem* (Plusquamperfekt).",
 {w:"*dīcam* ist Konj. Präsens **oder** Futur I (1. Sg.)! *dīcēs* (Futur) – *dīcās* (Konjunktiv). Der Konj. Imperfekt sieht dem Infinitiv sehr ähnlich: *esse – essem, posse – possem*."}
], q:[
 ["Konjunktiv Präsens, 3. Sg. von „laudāre“?", ["laudet","laudat","laudāret","laudābit"], "a-Konj.: -e-."],
 ["Konjunktiv Präsens, 3. Sg. von „audīre“?", ["audiat","audiet","audit","audīret"], "nicht-a-Konj.: -a-."],
 ["Wie bildet man den Konjunktiv Imperfekt?", ["Infinitiv Präsens + Personalendung","Perfektstamm + -isse-","Präsensstamm + -ba-","PPP + sim"], "vocāre → vocārem."],
 ["„dīxissent“ ist …", ["Konj. Plusquamperfekt","Konj. Perfekt","Konj. Imperfekt","Indikativ Plusquamperfekt"], "-isse- = Plusquamperfekt."],
 ["Konjunktiv Imperfekt, 1. Sg. von „esse“?", "=essem", "esse + m."]
]},

{id:"la-konj-hs", g:"Verben", t:"Konjunktiv im Hauptsatz", s:"Wunsch, Aufforderung, Möglichkeit, Irrealis", k:"optativ hortativ iussiv prohibitiv potentialis irrealis deliberativ", b:[
 "Steht der Konjunktiv im **Hauptsatz**, drückt er keine Wirklichkeit aus, sondern einen Wunsch, eine Aufforderung, eine Möglichkeit oder etwas Unwirkliches.",
 {t:[["Art","Form","Beispiel","Übersetzung"],["Hortativ (Aufforderung an „uns“)","Konj. Präs. 1. Pl.","Gaudeāmus!","Lasst uns fröhlich sein!"],["Iussiv (Befehl an 3. Person)","Konj. Präs.","Veniat!","Er soll kommen!"],["Prohibitiv (Verbot)","nē + Konj. Perf.","Nē dubitāveris!","Zweifle nicht!"],["Optativ erfüllbar","(utinam) + Konj. Präs.","Utinam veniat!","Hoffentlich kommt er!"],["Optativ unerfüllbar","utinam + Konj. Impf./Plqpf.","Utinam adessēs!","Wenn du doch hier wärst!"],["Potentialis (vielleicht)","Konj. Präs./Perf.","Dīcat aliquis …","Es könnte jemand sagen …"],["Irrealis Gegenwart","Konj. Impf.","Hoc nōn facerem.","Das würde ich nicht tun."],["Irrealis Vergangenheit","Konj. Plqpf.","Hoc nōn fēcissem.","Das hätte ich nicht getan."],["Deliberativ (Überlegung)","Konj. in Fragen","Quid faciam?","Was soll ich tun?"]]},
 {m:"Verneinung: Wünsche und Befehle mit **nē**, Möglichkeit und Irrealis mit **nōn**."}
], q:[
 ["„Gaudeāmus!“ ist ein …", ["Hortativ: Lasst uns fröhlich sein!","Irrealis","Prohibitiv","Indikativ"], "1. Pl. Konj. Präsens = Aufforderung."],
 ["„Quid faciam?“ heißt …", ["Was soll ich tun?","Was tue ich?","Was werde ich tun?","Was habe ich getan?"], "Deliberativ."],
 ["„Utinam adessēs!“", ["Wenn du doch hier wärst!","Hoffentlich bist du hier!","Du sollst hier sein!","Du warst hier."], "utinam + Konj. Impf.: unerfüllbarer Wunsch."],
 ["„Nē dubitāveris!“", ["Zweifle nicht!","Du wirst nicht zweifeln.","Er zweifelt nicht.","Hättest du nicht gezweifelt!"], "Prohibitiv: nē + Konj. Perfekt."],
 ["Welcher Konjunktiv steht im Irrealis der Vergangenheit?", ["Plusquamperfekt","Präsens","Imperfekt","Perfekt"], "„hätte … getan“ = Konj. Plqpf."]
]},

{id:"la-infinitive", g:"Verben", t:"Infinitive", s:"vocāre, vocārī, vocāvisse, vocātum esse, vocātūrum esse", k:"infinitiv zeitverhältnis", b:[
 {t:[["","Aktiv","Passiv","Zeitverhältnis"],["Präsens","vocāre – rufen","vocārī – gerufen werden","gleichzeitig"],["Perfekt","vocāvisse – gerufen haben","vocātum, -am, -um esse – gerufen worden sein","vorzeitig"],["Futur","vocātūrum, -am, -um esse – rufen werden","(vocātum īrī)","nachzeitig"]]},
 "Infinitive stehen als **Subjekt** (*Errāre hūmānum est.* – Irren ist menschlich), als **Objekt** (*Cantāre amō.* – Ich singe gern), nach Hilfsverben (*possum, dēbeō, volō*) und vor allem im **AcI**.",
 {m:"Im AcI zeigt der Infinitiv nur das **Zeitverhältnis**: Präsens = gleichzeitig, Perfekt = vorzeitig, Futur = nachzeitig zum Prädikat des Satzes."},
 {w:"Die Infinitive mit *esse* (*vocātum esse, vocātūrum esse*) richten sich in **KNG** nach dem Subjektsakkusativ: *Dīcit urbem captam esse.*"}
], q:[
 ["Infinitiv Perfekt Aktiv von „laudāre“?", ["laudāvisse","laudātum esse","laudārī","laudātūrum esse"], "Perfektstamm + -isse."],
 ["Welches Zeitverhältnis zeigt der Infinitiv Futur?", ["nachzeitig","vorzeitig","gleichzeitig","gar keins"], "Futur = nachzeitig."],
 ["„dīcī“ ist …", ["Infinitiv Präsens Passiv","Infinitiv Perfekt","Imperativ","Dativ"], "kons. Konj.: -ī."],
 ["Infinitiv Perfekt von „esse“?", "=fuisse", "fu- + isse."],
 ["„captam esse“ ist …", ["Infinitiv Perfekt Passiv","Infinitiv Futur","Infinitiv Präsens Passiv","Partizip Präsens"], "PPP + esse."]
]},

{id:"la-partizipien", g:"Verben", t:"Partizipien: PPA, PPP, PFA", s:"vocāns – vocātus – vocātūrus", k:"partizip ppa ppp pfa zeitverhältnis", b:[
 {t:[["Partizip","Bildung","Beispiel","Zeitverhältnis","Übersetzung"],["PPA (Präsens Aktiv)","Präsensstamm + **-ns, -ntis**","vocāns, vocantis","gleichzeitig","rufend"],["PPP (Perfekt Passiv)","4. Stammform: **-tus/-sus, -a, -um**","vocātus","vorzeitig","gerufen (worden)"],["PFA (Futur Aktiv)","PPP-Stamm + **-ūrus, -a, -um**","vocātūrus","nachzeitig","einer, der rufen wird / will"]]},
 {l:["PPA geht wie ein einendiges Adjektiv der 3. Dekl.: *vocāns, vocantis*; in der i-/gemischten Konj.: *audiēns, capiēns*.","PPP und PFA gehen wie *bonus, -a, -um*.","Bei **Deponentien** ist das PPP **aktiv**: *hortātus* = einer, der ermahnt hat."]},
 {m:"Partizipien sind **Verbaladjektive**: Sie haben KNG wie ein Adjektiv, können aber Objekte und Adverbiale bei sich haben – die **Klammer**: *mīles **ab hoste** vulnerātus* – der vom Feind verwundete Soldat."},
 {tip:"Das PFA mit *esse* zeigt eine Absicht oder ein Bevorstehen: *Bellum gestūrus est.* – Er wird / will Krieg führen (Coniugatio periphrastica activa)."}
], q:[
 ["PPA von „vocāre“?", ["vocāns","vocātus","vocātūrus","vocandus"], "-ns."],
 ["Welches Zeitverhältnis zeigt das PPP?", ["vorzeitig","gleichzeitig","nachzeitig","keins"], "PPP = vorzeitig."],
 ["„audiēns“ ist …", ["PPA","PPP","PFA","Gerundivum"], "-ns = Partizip Präsens Aktiv."],
 ["PFA von „dīcere“ (dictum)?", "=dictūrus", "PPP-Stamm dict- + ūrus."],
 ["Wie übersetzt man das PPP eines Deponens, z. B. „secūtus“?", ["aktiv: einer, der gefolgt ist","passiv: verfolgt","gleichzeitig: folgend","nachzeitig: der folgen wird"], "Deponens = aktive Bedeutung."]
]},

{id:"la-supinum", g:"Verben", t:"Supinum und Coniugatio periphrastica", s:"spectātum īre · mīrābile dictū · factūrus sum", k:"supin supinum umschreibende konjugation", b:[
 {h:"Supinum I (auf -um)"},
 "Steht nach **Verben der Bewegung** und gibt den **Zweck** an: *Spectātum veniunt.* – Sie kommen, **um zuzuschauen**. *Lēgātī pācem petītum vēnērunt.* – Die Gesandten kamen, um Frieden zu erbitten.",
 {h:"Supinum II (auf -ū)"},
 "Steht bei Adjektiven: *mīrābile dictū* – wunderbar **zu sagen**, *facile factū* – leicht **zu tun**, *horribile vīsū* – schrecklich anzusehen.",
 {h:"Coniugatio periphrastica"},
 {t:[["Form","Bedeutung","Beispiel"],["PFA + esse (aktiv)","im Begriff sein, wollen, werden","Abitūrus sum. – Ich will / werde gleich weggehen."],["Gerundivum + esse (passiv)","müssen (verneint: dürfen nicht)","Carthāgō dēlenda est. – Karthago muss zerstört werden."]]},
 {m:"Bei der passiven Coniugatio periphrastica steht die handelnde Person im **Dativ** (Dativus auctoris): *Nōbīs labōrandum est.* – Wir müssen arbeiten."}
], q:[
 ["„Spectātum veniunt.“ heißt …", ["Sie kommen, um zuzuschauen.","Sie kommen, nachdem sie zugeschaut haben.","Sie werden zuschauen.","Das Schauspiel kommt."], "Supinum I nach Verb der Bewegung = Zweck."],
 ["„mīrābile dictū“ heißt …", ["wunderbar zu sagen","das Wunder wurde gesagt","ich sage ein Wunder","er sagt Wunderbares"], "Supinum II."],
 ["„Carthāgō dēlenda est.“", ["Karthago muss zerstört werden.","Karthago ist zerstört.","Karthago wird zerstört werden.","Karthago zerstört."], "Gerundivum + esse = müssen."],
 ["„Profectūrus sum.“", ["Ich bin im Begriff aufzubrechen.","Ich bin aufgebrochen.","Ich muss aufbrechen.","Ich breche auf."], "PFA + esse = Absicht."],
 ["Wer handelt in „Tibi legendum est“?", ["du (Dativus auctoris)","der Leser","niemand","ich"], "Du musst lesen."]
]}
);

GRAM_LA.push(
/* ===== Satzlehre: Konstruktionen ===== */
{id:"la-aci", g:"Satzlehre", t:"AcI (Accusativus cum Infinitivo)", s:"Videō puerum currere. – Ich sehe, dass der Junge läuft.", k:"aci akkusativ mit infinitiv dass-satz", b:[
 "Nach Verben des **Sagens, Denkens, Wahrnehmens, Wissens und Fühlens** (*dīcere, putāre, vidēre, audīre, scīre, gaudēre* …) steht oft ein **Akkusativ mit Infinitiv**. Man übersetzt ihn mit einem **dass-Satz**:",
 {ex:[["Videō **puerum currere**.","Ich sehe, **dass der Junge läuft**. (puerum → Subjekt, currere → Prädikat)"],["Scīmus **terram rotundam esse**.","Wir wissen, dass die Erde rund ist."]]},
 {m:"Der Akkusativ wird im dass-Satz zum **Subjekt**, der Infinitiv zum **Prädikat**."},
 {h:"Das Zeitverhältnis"},
 {t:[["Infinitiv","Zeitverhältnis","Beispiel","Übersetzung"],["Präsens","gleichzeitig","Dīcit amīcum venīre.","Er sagt, dass der Freund kommt."],["Perfekt","vorzeitig","Dīcit amīcum vēnisse.","Er sagt, dass der Freund gekommen ist."],["Futur","nachzeitig","Dīcit amīcum ventūrum esse.","Er sagt, dass der Freund kommen wird."],["Präsens (nach Vergangenheit)","gleichzeitig","Dīxit amīcum venīre.","Er sagte, dass der Freund komme / kam."]]},
 {h:"Pronomen im AcI"},
 "*sē* im AcI meint das **Subjekt des übergeordneten Satzes**, *eum/eam/eōs* jemand anderen: *Mārcus dīcit **sē** aegrum esse.* – Marcus sagt, dass **er (selbst)** krank sei. *Mārcus dīcit **eum** aegrum esse.* – … dass **jener (ein anderer)** krank sei.",
 {h:"So gehst du vor"},
 {l:["Prädikat finden – ist es ein Verb des Sagens/Denkens/Wahrnehmens?","Den Infinitiv suchen, der nicht von *posse, velle, dēbēre* … abhängt.","Den dazugehörigen Akkusativ suchen (Subjektsakkusativ).","Mit „dass“ übersetzen, Zeitverhältnis beachten."]},
 {w:"Hat der Infinitiv ein Akkusativobjekt, gibt es **zwei Akkusative**. Meist steht der Subjektsakkusativ zuerst: *Audiō **Mārcum** **Paulum** laudāre* – Ich höre, dass Marcus den Paulus lobt."},
 {tip:"Auch nach unpersönlichen Ausdrücken steht ein AcI: *Cōnstat …* (es steht fest, dass …), *Necesse est …* (es ist notwendig, dass …), *Apertum est …* (es ist offensichtlich, dass …)."}
], q:[
 ["Wie übersetzt man einen AcI meist?", ["mit einem dass-Satz","mit einem Relativsatz","mit „um … zu“","gar nicht"], "Akkusativ → Subjekt, Infinitiv → Prädikat."],
 ["„Videō puellam cantāre.“", ["Ich sehe, dass das Mädchen singt.","Ich sehe das Mädchen und singe.","Das Mädchen sieht mich singen.","Ich will das Mädchen singen sehen."], "puellam = Subjekt im dass-Satz."],
 ["„Dīcit hostēs fūgisse.“", ["Er sagt, dass die Feinde geflohen sind.","Er sagt, dass die Feinde fliehen.","Er sagt, dass die Feinde fliehen werden.","Er sagte den Feinden zu fliehen."], "Infinitiv Perfekt = vorzeitig."],
 ["Was zeigt ein Infinitiv Futur im AcI?", ["Nachzeitigkeit","Vorzeitigkeit","Gleichzeitigkeit","einen Befehl"], "ventūrum esse = kommen werde."],
 ["„Caesar dīxit sē venīre.“ – Wer kommt?", ["Caesar selbst","ein anderer","alle","niemand"], "sē = Subjekt des übergeordneten Satzes."],
 ["Nach welchem Verb steht typischerweise ein AcI?", ["putāre (glauben)","pugnāre (kämpfen)","currere (laufen)","dormīre (schlafen)"], "Verben des Denkens und Sagens."]
]},

{id:"la-nci", g:"Satzlehre", t:"NcI (Nominativus cum Infinitivo)", s:"Mārcus dīcitur venīre. – Marcus soll kommen / Man sagt, dass Marcus kommt.", k:"nci nominativ mit infinitiv dicitur videtur", b:[
 "Der NcI ist sozusagen ein **AcI im Passiv**: Das Verb des Sagens steht im Passiv, das „Subjekt“ des Infinitivs steht deshalb im **Nominativ**.",
 {ex:[["Hōmērus caecus fuisse **dīcitur**.","Man sagt, dass Homer blind gewesen ist. / Homer **soll** blind gewesen sein."],["Mārcus aeger esse **vidētur**.","Marcus **scheint** krank zu sein."],["Lēgātī venīre **iubentur**.","Die Gesandten **werden aufgefordert** zu kommen."]]},
 {t:[["Verb","Übersetzung"],["dīcitur / dīcuntur","man sagt, dass … / er soll …"],["putātur / exīstimātur","man glaubt, dass …"],["trāditur / trāduntur","man überliefert, dass …"],["vidētur / videntur","er scheint … / sie scheinen …"],["iubētur / vetātur","er wird aufgefordert / man verbietet ihm …"]]},
 {m:"*vidērī* = **scheinen** – nicht „gesehen werden“! *Beātus esse vidēris.* – Du scheinst glücklich zu sein."},
 {tip:"Zwei elegante Übersetzungen: „Man sagt, dass X …“ oder „X soll …“. Wähle, was besser klingt."}
], q:[
 ["„Rōmulus urbem condidisse dīcitur.“", ["Romulus soll die Stadt gegründet haben.","Romulus sagt, die Stadt gegründet zu haben.","Man sagt Romulus, er solle die Stadt gründen.","Romulus wird gesagt."], "NcI mit dīcitur."],
 ["Was bedeutet „vidētur“ meist im NcI?", ["er scheint","er wird gesehen","er sieht","man sieht ihn nicht"], "vidērī = scheinen."],
 ["Warum steht im NcI ein Nominativ?", ["weil das Verb des Sagens im Passiv steht","weil es ein Vokativ ist","weil der Satz eine Frage ist","weil der Infinitiv Futur steht"], "Das „Subjekt“ wird zum Subjekt des ganzen Satzes."],
 ["„Nūntiī venīre iubentur.“", ["Die Boten werden aufgefordert zu kommen.","Die Boten befehlen zu kommen.","Man sagt, die Boten kommen.","Die Boten kamen auf Befehl."], "iubērī = aufgefordert werden."],
 ["„Beātus esse vidēris.“", ["Du scheinst glücklich zu sein.","Du wirst glücklich gesehen.","Du siehst Glückliche.","Du willst glücklich sein."], "vidērī = scheinen."]
]},

{id:"la-pc", g:"Satzlehre", t:"Participium coniunctum (PC)", s:"Partizip + Bezugswort – fünf Übersetzungsmöglichkeiten", k:"pc participium coniunctum partizip uebersetzen", b:[
 "Ein Partizip, das sich in **KNG** auf ein Nomen des Satzes bezieht und weitere Satzteile bei sich hat, heißt *Participium coniunctum* („verbundenes Partizip“). Partizip und Bezugswort bilden oft eine **Klammer**.",
 {ex:[["**Mīlitēs** ab hostibus **victī** fūgērunt.","Die Soldaten, **die von den Feinden besiegt worden waren**, flohen."]]},
 {h:"Übersetzungsmöglichkeiten"},
 {t:[["Art","Übersetzung von: Mīlitēs ab hostibus victī fūgērunt."],["wörtlich","Die von den Feinden besiegten Soldaten flohen."],["Relativsatz","Die Soldaten, die von den Feinden besiegt worden waren, flohen."],["Adverbialsatz (temporal)","Nachdem die Soldaten von den Feinden besiegt worden waren, flohen sie."],["Adverbialsatz (kausal)","Weil die Soldaten … besiegt worden waren, flohen sie."],["Beiordnung","Die Soldaten wurden von den Feinden besiegt und flohen (deshalb)."],["Präpositionalausdruck","Nach ihrer Niederlage gegen die Feinde flohen die Soldaten."]]},
 {m:"Zeitverhältnis: **PPA = gleichzeitig** („während, als“), **PPP = vorzeitig** („nachdem“), **PFA = nachzeitig** („um zu, in der Absicht“)."},
 "Mögliche Sinnrichtungen: temporal (als, nachdem), kausal (weil), konzessiv (obwohl), modal (indem), konditional (wenn), final (beim PFA: um zu).",
 {ex:[["Puer **flēns** domum rediit.","Der Junge kehrte **weinend** nach Hause zurück."],["Cicerō, **cōnsul factus**, rem pūblicam servāvit.","Nachdem Cicero Konsul geworden war, rettete er den Staat."],["Lēgātī Rōmam vēnērunt pācem **petītūrī**.","Die Gesandten kamen nach Rom, **um um Frieden zu bitten**."]]}
], q:[
 ["Welches Zeitverhältnis drückt das PPP im PC aus?", ["vorzeitig","gleichzeitig","nachzeitig","keins"], "PPP = nachdem."],
 ["„Puer currēns cecidit.“", ["Als der Junge lief, fiel er hin.","Der Junge lief, nachdem er gefallen war.","Der Junge wird laufen und fallen.","Der gefallene Junge lief."], "PPA = gleichzeitig."],
 ["Was bedeutet „coniunctum“?", ["verbunden (mit einem Bezugswort)","allein stehend","im Ablativ","passiv"], "Das Partizip ist mit einem Nomen verbunden."],
 ["Wie übersetzt man ein PFA im PC häufig?", ["um zu / in der Absicht","nachdem","obwohl","während"], "PFA = nachzeitig, oft final."],
 ["Was ist KEINE Übersetzungsmöglichkeit für ein PC?", ["ein dass-Satz","ein Relativsatz","ein Adverbialsatz","eine Beiordnung"], "dass-Sätze gehören zum AcI."]
]},

{id:"la-ablabs", g:"Satzlehre", t:"Ablativus absolutus", s:"Urbe captā … – Nachdem die Stadt eingenommen worden war, …", k:"ablativ absolut abl abs nominal", b:[
 "Der Ablativus absolutus besteht aus einem **Nomen im Ablativ** und einem **Partizip im Ablativ**, die zusammen einen eigenen, „losgelösten“ (*absolūtus*) Satzteil bilden. Das Nomen kommt im übrigen Satz **nicht** noch einmal vor.",
 {ex:[["**Urbe captā** hostēs fūgērunt.","**Nachdem die Stadt eingenommen worden war**, flohen die Feinde."],["**Sōle oriente** profectī sunt.","**Als die Sonne aufging**, brachen sie auf. / Bei Sonnenaufgang …"]]},
 {h:"Übersetzung Schritt für Schritt"},
 {l:["Abl. abs. erkennen: Nomen + Partizip, beide im Ablativ, oft durch Kommas abgegrenzt.","Nomen im Ablativ → **Subjekt** des Nebensatzes.","Partizip → **Prädikat** (PPP passiv und vorzeitig, PPA aktiv und gleichzeitig).","Passendes Bindewort wählen: nachdem, als, während, weil, obwohl, wenn.","Wenn möglich elegant: Präpositionalausdruck (*urbe captā* → nach der Eroberung der Stadt) oder aktiv: *Caesar urbe captā* → nachdem Caesar die Stadt eingenommen hatte."]},
 {t:[["Partizip","Zeitverhältnis","Beispiel","Übersetzung"],["PPA","gleichzeitig","Caesare imperante","während/als Caesar befahl; unter Caesars Befehl"],["PPP","vorzeitig","hostibus victīs","nachdem die Feinde besiegt worden waren; nach dem Sieg über die Feinde"]]},
 {h:"Nominaler Ablativus absolutus"},
 "Ohne Partizip, nur zwei Nomen (oder Nomen + Adjektiv) – man ergänzt „sein“: *Cicerōne cōnsule* – als Cicero Konsul war / unter dem Konsulat Ciceros. *mē puerō* – als ich ein Junge war. *Caesare duce* – unter Caesars Führung. *invītō patre* – gegen den Willen des Vaters.",
 {w:"Nicht jeder Ablativ mit Partizip ist ein Abl. abs.: In *gladiō strictō pugnāvit* (er kämpfte mit gezogenem Schwert) ist es eigentlich ein Mittel. Probiere beide Übersetzungen."}
], q:[
 ["„Hostibus victīs Rōmānī gaudēbant.“", ["Nachdem die Feinde besiegt worden waren, freuten sich die Römer.","Die Römer freuten sich mit den besiegten Feinden.","Die Feinde freuten sich über die Römer.","Weil die Römer besiegt waren, freuten sich die Feinde."], "Abl. abs. mit PPP: vorzeitig."],
 ["Was wird im Abl. abs. zum Subjekt des Nebensatzes?", ["das Nomen im Ablativ","das Partizip","das Prädikat des Hauptsatzes","das Objekt"], "Nomen → Subjekt, Partizip → Prädikat."],
 ["„Cicerōne cōnsule“ heißt …", ["als Cicero Konsul war","mit dem Konsul Cicero","Cicero machte den Konsul","Cicero wird Konsul"], "Nominaler Abl. abs."],
 ["Welches Zeitverhältnis drückt ein PPA im Abl. abs. aus?", ["gleichzeitig","vorzeitig","nachzeitig","keins"], "PPA = gleichzeitig."],
 ["„Sōle oriente“ übersetzt man elegant mit …", ["bei Sonnenaufgang","nach Sonnenaufgang","vor Sonnenaufgang","die aufgehende Sonne"], "gleichzeitig → bei."],
 ["Was gilt für das Nomen im Abl. abs.?", ["Es kommt im restlichen Satz nicht noch einmal vor.","Es ist immer das Subjekt des Hauptsatzes.","Es steht im Nominativ.","Es braucht eine Präposition."], "Der Abl. abs. ist „losgelöst“."]
]},

{id:"la-gerundium", g:"Satzlehre", t:"Gerundium", s:"ars vīvendī – die Kunst zu leben · ad discendum – zum Lernen", k:"gerundium substantivierter infinitiv", b:[
 "Das Gerundium ist ein **substantiviertes Verb** (wie im Deutschen „das Lesen“). Es dekliniert den Infinitiv und hat nur **Gen., Dat., Akk. (mit Präposition) und Abl.** im Singular.",
 {t:[["Kasus","Form","Übersetzung"],["Nom.","(legere – der Infinitiv)","das Lesen / zu lesen"],["Gen.","leg|endī","des Lesens / zu lesen: ars legendī – die Kunst zu lesen"],["Dat.","leg|endō","dem Lesen (selten)"],["Akk.","ad leg|endum","zum Lesen / um zu lesen"],["Abl.","leg|endō","durch Lesen / beim Lesen / indem man liest"]]},
 {m:"Kennzeichen: **-nd-**. a-Konj.: *vocandī*, e-Konj.: *monendī*, kons.: *legendī*, i-/gemischt: *audiendī, capiendī*."},
 {ex:[["Cupidus sum discendī.","Ich bin begierig zu lernen. / … aufs Lernen."],["Mēns discendō alitur.","Der Geist wird durch Lernen genährt."],["Ad pugnandum parātī sumus.","Wir sind zum Kämpfen bereit."],["Cōnsilium urbis capiendī","der Plan, die Stadt einzunehmen"]]},
 {tip:"Wichtige Wendungen: *causā* / *grātiā* + Gen. des Gerundiums = um zu: *discendī causā* – um zu lernen. *ad* + Akk. des Gerundiums = zu, um zu."}
], q:[
 ["Kennzeichen des Gerundiums?", ["-nd-","-nt-","-ūr-","-isse-"], "legendī, vocandō …"],
 ["„ars scrībendī“ heißt …", ["die Kunst zu schreiben","die geschriebene Kunst","die Kunst wird geschrieben","er schreibt Kunst"], "Genitiv des Gerundiums."],
 ["„ad pugnandum“ heißt …", ["zum Kämpfen / um zu kämpfen","durch Kämpfen","nach dem Kampf","während des Kampfes"], "ad + Akk. des Gerundiums."],
 ["„Discendō discimus.“ – welcher Kasus ist „discendō“?", ["Ablativ: durch Lernen","Dativ: dem Lernen","Akkusativ","Nominativ"], "Abl. instrumentalis."],
 ["Gerundium im Genitiv von „vocāre“?", "=vocandī", "vocā- + ndī."]
]},

{id:"la-gerundivum", g:"Satzlehre", t:"Gerundivum", s:"liber legendus · Carthāgō dēlenda est · ad urbem capiendam", k:"gerundiv gerundivum attributiv praedikativ muessen nd-form", b:[
 "Das Gerundivum ist ein **Verbaladjektiv** mit **-nd-** und den Endungen von *bonus, -a, -um*: *laudandus, -a, -um*. Es hat **passiven** Sinn.",
 {h:"1. Prädikativ mit esse: müssen"},
 {ex:[["Liber legendus est.","Das Buch muss gelesen werden."],["Nōbīs labōrandum est.","Wir müssen arbeiten. (Dativus auctoris: nōbīs)"],["Hoc nōn faciendum est.","Das darf man nicht tun."]]},
 {m:"**Verneint** heißt es „darf nicht“: *Nōn dēspērandum est.* – Man darf nicht verzweifeln."},
 {h:"2. Attributiv: statt eines Gerundiums mit Objekt"},
 "Statt *ad capiendum urbem* (Gerundium + Objekt) sagt man lieber *ad urbem capiendam*: Das Objekt tritt in den Kasus des Gerundiums, das Gerundivum passt sich in KNG an. Übersetzt wird **wie ein Gerundium mit Objekt**:",
 {t:[["Kasus","Beispiel","Übersetzung"],["Gen.","cōnsilium urbis capiendae","der Plan, die Stadt einzunehmen"],["Gen. + causā","pācis petendae causā","um Frieden zu erbitten"],["Akk. + ad","ad urbem capiendam","um die Stadt einzunehmen"],["Abl.","librīs legendīs","durch das Lesen von Büchern"],["Abl. + in","in rē pūblicā administrandā","bei der Verwaltung des Staates"]]},
 {h:"3. Bei Verben des Gebens und Überlassens"},
 "*Caesar pontem faciendum cūrāvit.* – Caesar ließ eine Brücke bauen. *Librum tibi legendum dō.* – Ich gebe dir das Buch zum Lesen.",
 {w:"Gerundium oder Gerundivum? **Gerundium** ist ein Substantiv (*-ndī, -ndō, -ndum*, ohne Bezugswort). **Gerundivum** ist ein Adjektiv mit Bezugswort und allen Endungen (*-nda, -ndae, -ndōs* …)."}
], q:[
 ["„Carthāgō dēlenda est.“", ["Karthago muss zerstört werden.","Karthago ist zerstört worden.","Karthago zerstört.","Karthago soll man retten."], "Gerundivum + esse = müssen."],
 ["„Tibi tacendum est.“", ["Du musst schweigen.","Du schweigst.","Dir wird geschwiegen.","Du hast geschwiegen."], "Dativus auctoris = handelnde Person."],
 ["„ad urbem capiendam“ heißt …", ["um die Stadt einzunehmen","bei der eingenommenen Stadt","nach der Einnahme der Stadt","die Stadt muss eingenommen werden"], "attributives Gerundivum mit ad."],
 ["„Nōn dēspērandum est.“", ["Man darf nicht verzweifeln.","Man muss verzweifeln.","Er verzweifelt nicht.","Man hat nicht verzweifelt."], "verneint: nicht dürfen."],
 ["Was unterscheidet Gerundivum vom Gerundium?", ["Das Gerundivum ist ein Adjektiv mit Bezugswort (KNG).","Das Gerundivum hat kein -nd-.","Das Gerundium hat passiven Sinn.","Es gibt keinen Unterschied."], "Gerundivum = Verbaladjektiv."]
]},

/* ===== Satzlehre: Gliedsätze ===== */
{id:"la-gliedsaetze", g:"Satzlehre", t:"Gliedsätze im Indikativ", s:"quod, quia, postquam, ubi, dum, sī, quamquam …", k:"nebensatz subjunktion konjunktion indikativ", b:[
 "Viele Nebensätze stehen im **Indikativ** und werden wie im Deutschen übersetzt. Wichtig ist, die **Subjunktion** (das einleitende Wort) richtig zu kennen.",
 {t:[["Subjunktion","Bedeutung","Art"],["quod, quia, quoniam","weil, da","kausal"],["quod (nach Verben des Gefühls)","dass","faktisch: Gaudeō, quod vēnistī."],["postquam","nachdem","temporal (meist + Perfekt!)"],["ubi (prīmum), cum prīmum, simulac","sobald","temporal"],["ut (+ Indikativ)","wie; sobald","vergleichend/temporal"],["dum, dōnec, quoad","während; solange; bis","temporal"],["cum (+ Indikativ)","als, wenn, (immer) wenn","temporal/iterativ"],["sī / nisi","wenn, falls / wenn nicht","konditional"],["quamquam, etsī, etiamsī","obwohl, auch wenn","konzessiv"],["quotiēns","sooft","iterativ"]]},
 {m:"*postquam* steht meist mit dem **Perfekt**, das man im Deutschen mit dem **Plusquamperfekt** übersetzt: *Postquam hostēs vīcit, Rōmam rediit.* – Nachdem er die Feinde besiegt **hatte**, kehrte er nach Rom zurück."},
 {h:"dum"},
 "*dum* + Präsens (auch in der Vergangenheit) = **während**: *Dum Rōmānī cōnsulunt, Saguntum expugnātum est.* – Während die Römer berieten, wurde Sagunt erobert. *dum* + Konjunktiv = **bis** (Absicht) oder **wenn nur** (*dum modo*).",
 {w:"*quod* kann Relativpronomen (das, welches) **oder** Subjunktion (weil, dass) sein. Prüfe: Hat *quod* ein Bezugswort im Neutrum Singular?"}
], q:[
 ["„postquam“ bedeutet …", ["nachdem","bevor","obwohl","weil"], "postquam = nachdem."],
 ["Wie übersetzt man „postquam“ + Perfekt meist?", ["mit Plusquamperfekt","mit Präsens","mit Futur","mit Perfekt"], "Nachdem er besiegt hatte …"],
 ["„quamquam“ heißt …", ["obwohl","weil","sobald","wenn"], "konzessiv."],
 ["„dum“ + Präsens in einer Erzählung heißt …", ["während","bis","nachdem","damit"], "dum Rōmānī cōnsulunt – während die Römer berieten."],
 ["„Gaudeō, quod vēnistī.“", ["Ich freue mich, dass du gekommen bist.","Ich freue mich, weil ich gekommen bin.","Ich freue mich, damit du kommst.","Ich freute mich, als du kamst."], "quod nach Verben des Gefühls = dass."]
]},

{id:"la-ut-ne", g:"Satzlehre", t:"ut- und nē-Sätze", s:"final, konsekutiv, Begehrssätze, Furcht", k:"ut ne final konsekutiv begehrssatz verba timendi", b:[
 "*ut* + **Konjunktiv** hat drei Hauptbedeutungen. Welche passt, zeigen der Hauptsatz und Signalwörter.",
 {t:[["Art","Verneinung","Übersetzung","Beispiel"],["Finalsatz (Absicht)","nē","damit, um zu","Edimus, ut vīvāmus. – Wir essen, um zu leben."],["Begehrssatz (nach Bitten, Befehlen, Streben)","nē","dass","Tē rogō, ut veniās. – Ich bitte dich, dass du kommst / zu kommen."],["Konsekutivsatz (Folge)","ut nōn","so dass","Tam fessus erat, ut dormīret. – Er war so müde, dass er schlief."]]},
 {m:"Signalwörter für **konsekutiv** im Hauptsatz: *tam, ita, sīc, tantus, tālis, tot, adeō* (so, so sehr, so groß …). Verneinung: **ut nōn**."},
 {h:"Nach Verben des Fürchtens"},
 "*timeō, metuō, vereor* + **nē** = **dass**; + **nē nōn** / **ut** = dass nicht: *Timeō, nē veniat.* – Ich fürchte, **dass** er kommt. *Timeō, ut veniat.* – Ich fürchte, dass er **nicht** kommt.",
 {h:"ut mit Indikativ"},
 "*ut* + **Indikativ** = **wie** oder **sobald**: *Ut dīxī, …* – Wie ich gesagt habe, … *Ut vēnit, …* – Sobald er gekommen war, …",
 {ex:[["Lēgātōs mīsit, nē bellum gererētur.","Er schickte Gesandte, damit kein Krieg geführt würde."],["Accidit, ut lūna plēna esset.","Es geschah, dass Vollmond war."]]}
], q:[
 ["„Edimus, ut vīvāmus.“", ["Wir essen, um zu leben.","Wir essen, sodass wir leben.","Wir essen, wie wir leben.","Wir essen, sobald wir leben."], "Finalsatz."],
 ["Wie wird ein Konsekutivsatz verneint?", ["ut nōn","nē","nēve","nisi"], "Folge: ut nōn."],
 ["„Timeō, nē veniat.“", ["Ich fürchte, dass er kommt.","Ich fürchte, dass er nicht kommt.","Ich fürchte mich nicht, wenn er kommt.","Er kommt nicht aus Furcht."], "nē nach Verben des Fürchtens = dass."],
 ["„Ut dīxī …“ (Indikativ)", ["Wie ich gesagt habe …","Damit ich sage …","Sodass ich sage …","Dass ich sage …"], "ut + Indikativ = wie."],
 ["Welches Wort im Hauptsatz deutet auf einen Konsekutivsatz?", ["tam (so)","quod (weil)","postquam","nē"], "tam, ita, sīc, tantus … → so dass."]
]},

{id:"la-cum", g:"Satzlehre", t:"cum-Sätze", s:"als, nachdem, weil, obwohl, während (dagegen)", k:"cum narrativum historicum causale concessivum adversativum temporale", b:[
 "*cum* ist als **Präposition** (+ Abl.: mit) und als **Subjunktion** möglich. Als Subjunktion hat es je nach Modus verschiedene Bedeutungen.",
 {h:"cum mit Indikativ"},
 {t:[["Art","Bedeutung","Beispiel"],["cum temporale","als, wenn, (damals) als","Cum Caesar in Galliam vēnit, … – Als Caesar nach Gallien kam, …"],["cum iterativum","(immer) wenn, sooft","Cum vēnerat, salūtābat. – Immer wenn er gekommen war, grüßte er."],["cum inversum","als (plötzlich)","Iam dormiēbam, cum clāmor ortus est. – Ich schlief schon, als (plötzlich) Lärm entstand."]]},
 {h:"cum mit Konjunktiv"},
 {t:[["Art","Bedeutung","Beispiel"],["cum narrativum / historicum","als, nachdem","Cum Caesar vēnisset, hostēs fūgērunt. – Als/Nachdem Caesar gekommen war, flohen die Feinde."],["cum causale","weil, da","Cum aeger sīs, domī manē! – Weil du krank bist, bleib zu Hause!"],["cum concessivum","obwohl (oft mit tamen)","Cum dīves esset, tamen avārus erat. – Obwohl er reich war, war er doch geizig."],["cum adversativum","während (dagegen)","Cum Mārcus labōret, Paulus dormit. – Während Marcus arbeitet, schläft Paulus."]]},
 {m:"Beim *cum narrativum* zeigt der Konjunktiv das Zeitverhältnis: **Konj. Imperfekt = gleichzeitig** („als“), **Konj. Plusquamperfekt = vorzeitig** („nachdem“)."},
 {tip:"Probiere bei *cum* + Konjunktiv der Reihe nach: **als/nachdem – weil – obwohl – während**. *tamen* im Hauptsatz verrät „obwohl“."}
], q:[
 ["„Cum hostēs vīdisset, fūgit.“", ["Nachdem er die Feinde gesehen hatte, floh er.","Mit den Feinden floh er.","Obwohl er die Feinde sah, floh er nicht.","Während er floh, sah er die Feinde."], "cum narrativum + Konj. Plqpf. = vorzeitig."],
 ["„cum“ + Konjunktiv und „tamen“ im Hauptsatz bedeutet meist …", ["obwohl","weil","als","sobald"], "cum concessivum."],
 ["Welcher Konjunktiv drückt beim cum narrativum Gleichzeitigkeit aus?", ["Konjunktiv Imperfekt","Konjunktiv Plusquamperfekt","Konjunktiv Präsens","Konjunktiv Perfekt"], "Impf. = gleichzeitig."],
 ["„Cum aeger esset, domī mānsit.“ – Sinn?", ["kausal: weil","konzessiv: obwohl","temporal mit Indikativ","final: damit"], "Der Sinn ergibt sich aus dem Inhalt."],
 ["„cum“ mit Ablativ ist …", ["eine Präposition: mit","eine Subjunktion: als","ein Pronomen","ein Adverb"], "cum amīcō = mit dem Freund."]
]},

{id:"la-si", g:"Satzlehre", t:"Konditionalsätze (sī-Sätze)", s:"Realis, Potentialis, Irrealis", k:"si wenn bedingung realis potentialis irrealis nisi", b:[
 {t:[["Art","Modus und Tempus","Beispiel","Übersetzung"],["Realis","Indikativ (alle Tempora)","Sī hoc dīcis, errās.","Wenn du das sagst, irrst du."],["Potentialis","Konj. Präsens / Perfekt","Sī hoc dīcās, errēs.","Wenn du das sagen solltest, würdest du dich irren."],["Irrealis der Gegenwart","Konj. Imperfekt","Sī hoc dīcerēs, errārēs.","Wenn du das sagtest (sagen würdest), irrtest du (würdest du dich irren)."],["Irrealis der Vergangenheit","Konj. Plusquamperfekt","Sī hoc dīxissēs, errāvissēs.","Wenn du das gesagt hättest, hättest du dich geirrt."]]},
 {m:"**Imperfekt = Gegenwart, Plusquamperfekt = Vergangenheit** – beim Irrealis „verschiebt“ sich die Zeit um eine Stufe nach hinten!"},
 {l:["*nisi* = wenn nicht, außer wenn","*sī nōn* = wenn nicht (betont ein einzelnes Wort)","*sīve … sīve* = sei es, dass … oder dass","*dum (modo)* + Konj. = wenn nur"]},
 {ex:[["Sī tacuissēs, philosophus mānsissēs.","Wenn du geschwiegen hättest, wärst du ein Philosoph geblieben."],["Nisi vēneris, īrātus erō.","Wenn du nicht kommst, werde ich wütend sein."]]}
], q:[
 ["„Sī hoc scīrem, tibi dīcerem.“", ["Wenn ich das wüsste, würde ich es dir sagen.","Wenn ich das gewusst hätte, hätte ich es dir gesagt.","Wenn ich das weiß, sage ich es dir.","Ich weiß es und sage es dir."], "Irrealis der Gegenwart (Konj. Impf.)."],
 ["Welcher Konjunktiv steht im Irrealis der Vergangenheit?", ["Plusquamperfekt","Imperfekt","Präsens","Perfekt"], "„hätte …“"],
 ["„nisi“ bedeutet …", ["wenn nicht","weil nicht","damit nicht","obwohl nicht"], "nisi = wenn nicht."],
 ["„Sī vīs, venī!“ ist …", ["Realis","Irrealis","Potentialis","kein Konditionalsatz"], "Indikativ = Realis."],
 ["„Sī tacuissēs …“", ["Wenn du geschwiegen hättest …","Wenn du schweigst …","Wenn du schweigen würdest …","Weil du geschwiegen hast …"], "Konj. Plqpf. = Irrealis der Vergangenheit."]
]},

{id:"la-indfrage", g:"Satzlehre", t:"Indirekte Fragesätze", s:"Nescio, quid faciās. · num = ob", k:"indirekte frage fragesatz konjunktiv num ob", b:[
 "Abhängige (indirekte) Fragen stehen im Lateinischen **immer im Konjunktiv**. Im Deutschen übersetzt man aber mit dem **Indikativ**.",
 {ex:[["Nescio, quid faciās.","Ich weiß nicht, was du tust."],["Rogō, cūr vēneris.","Ich frage, warum du gekommen bist."],["Quaerit, num vēnerim.","Er fragt, **ob** ich gekommen bin."],["Dubitō, utrum veniam an maneam.","Ich bin unschlüssig, ob ich kommen oder bleiben soll."]]},
 {m:"In der indirekten Frage heißt **num** bzw. **-ne** einfach **„ob“** (nicht „etwa“)."},
 {h:"Zeitverhältnis"},
 "Das Tempus des Konjunktivs richtet sich nach der **Consecutio temporum**: gleichzeitig Präsens/Imperfekt, vorzeitig Perfekt/Plusquamperfekt, nachzeitig PFA + *sim/essem*: *Nescio, quid factūrus sīs.* – Ich weiß nicht, was du tun wirst."
], q:[
 ["In welchem Modus stehen indirekte Fragen im Lateinischen?", ["Konjunktiv","Indikativ","Imperativ","Infinitiv"], "immer Konjunktiv."],
 ["„Rogat, num veniam.“", ["Er fragt, ob ich komme.","Er fragt, ob ich etwa komme?","Er fragt nicht, wann ich komme.","Er bittet mich zu kommen."], "num = ob."],
 ["„Nescīmus, ubi sīs.“", ["Wir wissen nicht, wo du bist.","Wir wissen nicht, wo du wärst.","Wir wissen, wo du bist.","Wo bist du? Wir wissen es."], "Konjunktiv wird indikativisch übersetzt."],
 ["„Quaesīvit, quis id fēcisset.“", ["Er fragte, wer das getan hatte.","Er fragte, wer das tut.","Er fragt, wer das tun wird.","Wer hatte gefragt?"], "Konj. Plqpf. = vorzeitig."],
 ["Was zeigt „factūrus sīs“ in einer indirekten Frage?", ["Nachzeitigkeit","Vorzeitigkeit","Gleichzeitigkeit","einen Befehl"], "PFA + sim."]
]},

{id:"la-consecutio", g:"Satzlehre", t:"Consecutio temporum (Zeitenfolge)", s:"Welcher Konjunktiv steht im Nebensatz?", k:"zeitenfolge consecutio temporum konjunktiv nebensatz", b:[
 "In Nebensätzen mit Konjunktiv hängt das Tempus vom **Hauptsatz** und vom **Zeitverhältnis** ab.",
 {t:[["Hauptsatz","gleichzeitig","vorzeitig","nachzeitig"],["Haupttempus (Präsens, Futur)","Konj. **Präsens**","Konj. **Perfekt**","PFA + **sim**"],["Nebentempus (Vergangenheit)","Konj. **Imperfekt**","Konj. **Plusquamperfekt**","PFA + **essem**"]]},
 {ex:[["Rogō, quid faciās.","Ich frage, was du tust. (gleichzeitig)"],["Rogō, quid fēcerīs.","Ich frage, was du getan hast. (vorzeitig)"],["Rogāvī, quid facerēs.","Ich fragte, was du tatest. (gleichzeitig)"],["Rogāvī, quid fēcissēs.","Ich fragte, was du getan hattest. (vorzeitig)"],["Rogāvī, quid factūrus essēs.","Ich fragte, was du tun würdest. (nachzeitig)"]]},
 {m:"Der Konjunktiv im Nebensatz zeigt meist **keine Unwirklichkeit**, sondern nur die Zeitenfolge – also **indikativisch** übersetzen (außer im Irrealis)."}
], q:[
 ["Hauptsatz Präsens, gleichzeitig → Konjunktiv …", ["Präsens","Imperfekt","Perfekt","Plusquamperfekt"], "Haupttempus + gleichzeitig."],
 ["Hauptsatz Perfekt (Vergangenheit), vorzeitig → Konjunktiv …", ["Plusquamperfekt","Perfekt","Präsens","Imperfekt"], "Nebentempus + vorzeitig."],
 ["„Scīvī, quid facerēs.“", ["Ich wusste, was du tatest.","Ich weiß, was du tust.","Ich wusste, was du getan hattest.","Ich wüsste, was du tätest."], "Konj. Imperfekt = gleichzeitig zur Vergangenheit."],
 ["Wie drückt man Nachzeitigkeit nach einem Nebentempus aus?", ["PFA + essem","PFA + sim","Konj. Präsens","Konj. Perfekt"], "factūrus essem."],
 ["Wie übersetzt man den Konjunktiv der Consecutio temporum meist?", ["mit Indikativ","immer mit „würde“","mit Imperativ","mit Infinitiv"], "Er zeigt nur die Zeitenfolge."]
]},

{id:"la-oratio", g:"Satzlehre", t:"Oratio obliqua (indirekte Rede)", s:"Aussagen im AcI, Befehle und Nebensätze im Konjunktiv", k:"oratio obliqua indirekte rede reflexiv", b:[
 "In der indirekten Rede (z. B. bei Caesar) wird wiedergegeben, was jemand gesagt hat. Dabei gilt:",
 {t:[["direkte Rede","indirekte Rede","Beispiel"],["Aussage-Hauptsatz","**AcI**","„Rōmānī veniunt.“ → Dīxit Rōmānōs venīre."],["Befehl / Bitte","**Konjunktiv** (Verneinung nē)","„Venīte!“ → Dīxit, venīrent. – sie sollten kommen."],["echte Frage","**Konjunktiv**","„Quid vultis?“ → Quaesīvit, quid vellent."],["rhetorische Frage","**AcI**","„Num …?“ → AcI"],["alle Nebensätze","**Konjunktiv**","„… quod fortēs estis“ → … quod fortēs essent."]]},
 {h:"Pronomen werden „verschoben“"},
 "*ego, meus, nōs* → **sē, suus** (bezogen auf den Sprecher); *tū, vōs* → **ille, is**; *hic* → *ille*; *nunc* → *tum*; *hodiē* → *illō diē*.",
 {tip:"Übersetze die indirekte Rede mit dem deutschen **Konjunktiv I** (er sagte, er komme / sie sollten kommen) – oder setze sie als wörtliche Rede in Anführungszeichen, wenn es natürlicher klingt."}
], q:[
 ["Wie stehen Aussagesätze in der oratio obliqua?", ["im AcI","im Indikativ","im Imperativ","im Konjunktiv Präsens"], "Hauptsätze mit Aussage → AcI."],
 ["Wie stehen Befehle in der oratio obliqua?", ["im Konjunktiv","im AcI","im Imperativ","im Gerundivum"], "Venīrent – sie sollten kommen."],
 ["Was wird in der indirekten Rede aus „ego“ (des Sprechers)?", ["sē","ille","is","tū"], "reflexiv auf den Sprecher."],
 ["In welchem Modus stehen Nebensätze in der oratio obliqua?", ["Konjunktiv","Indikativ","Infinitiv","Imperativ"], "immer Konjunktiv."],
 ["Mit welchem deutschen Modus gibt man die indirekte Rede gut wieder?", ["Konjunktiv I","Imperativ","Indikativ Futur","Plusquamperfekt"], "Er sagte, er komme."]
]},

/* ===== Übersetzen & Stil ===== */
{id:"la-uebersetzen", g:"Übersetzen und Stil", t:"Übersetzungstipps: So knackst du jeden Satz", s:"Prädikat zuerst, Konstruktionen markieren, Satzbild", k:"uebersetzen methode satzanalyse tipps", b:[
 {h:"Schritt für Schritt"},
 {l:["**Ganzen Satz lesen** – noch nicht übersetzen. Was ist das Thema?","**Prädikat(e) suchen** und bestimmen (Person, Zahl, Tempus, Modus, Aktiv/Passiv). Jedes finite Verb = ein Teilsatz.","**Subjekt** suchen (Nominativ – passt zur Person des Prädikats). Fehlt es, steckt es im Verb.","**Nebensätze abgrenzen**: Kommas, Subjunktionen (*cum, ut, quod, postquam, sī* …), Relativpronomen. Klammern drum!","**Konstruktionen markieren**: AcI, Abl. abs., PC, Gerundivum.","**Objekte und Adverbiale** zuordnen (KNG-Kongruenz nutzen!).","Erst **wörtlich**, dann in **gutes Deutsch** umformen."]},
 {h:"Typische Stolperfallen"},
 {l:["**Mehrdeutige Endungen**: *-ae, -ī, -īs, -a, -us, -is, -e, -um* – immer alle Möglichkeiten prüfen.","**Wortstellung**: Adjektiv und Nomen können weit auseinander stehen (*Hyperbaton*).","**Kleine Wörter** genau lesen: *nē, num, -ne, quidem* (*nē … quidem* = nicht einmal), *etiam, tamen, enim* (denn, nachgestellt), *autem* (aber, nachgestellt), *igitur* (also).","**Falsche Freunde**: *familia* = Hausgemeinschaft (mit Sklaven), *ōrātiō* = Rede, *fābula* = Geschichte, Theaterstück."]},
 {m:"Ein guter Test: Kann jedes lateinische Wort in deiner Übersetzung „wiedergefunden“ werden – und klingt der Satz wie normales Deutsch?"},
 {tip:"Übersetze Passiv bei Bedarf **aktiv**, Partizipien als **Nebensätze**, lange Sätze als **zwei Sätze**. Im Präteritum erzählen, nicht im Perfekt („er kam“, nicht „er ist gekommen“)."}
], q:[
 ["Was suchst du in einem lateinischen Satz zuerst?", ["das Prädikat","das erste Wort","das längste Wort","die Präpositionen"], "Das Prädikat verrät Person, Zahl und Satzbau."],
 ["Was zeigt jedes finite Verb an?", ["einen eigenen (Teil-)Satz","einen Ablativ","ein Adjektiv","nichts"], "Ein Prädikat pro Satz."],
 ["„enim“ steht meist …", ["an zweiter Stelle und heißt „denn“","am Satzanfang und heißt „aber“","am Satzende und heißt „also“","nie allein"], "nachgestelltes enim = denn."],
 ["„nē … quidem“ heißt …", ["nicht einmal","damit nicht","ob nicht","weder … noch"], "nē Caesar quidem – nicht einmal Caesar."],
 ["Was heißt „familia“ meist?", ["die Hausgemeinschaft (mit Sklaven)","die Kleinfamilie","die Verwandten","der Vater"], "falscher Freund!"]
]},

{id:"la-stilmittel", g:"Übersetzen und Stil", t:"Stilmittel", s:"Alliteration, Anapher, Chiasmus, Hyperbaton, Litotes …", k:"rhetorik stilfiguren interpretation", b:[
 {t:[["Stilmittel","Erklärung","Beispiel"],["Alliteration","gleicher Anlaut aufeinanderfolgender Wörter","**v**ēnī, **v**īdī, **v**īcī"],["Anapher","Wiederholung am Anfang von Sätzen/Satzteilen","**Nihil** … **nihil** … **nihil** …"],["Antithese","Gegenüberstellung von Gegensätzen","Nōn scholae, sed vītae discimus."],["Asyndeton","Aufzählung ohne Bindewort","vēnī, vīdī, vīcī"],["Polysyndeton","Aufzählung mit vielen Bindewörtern","et … et … et …"],["Chiasmus","Überkreuzstellung (a b – b a)","**satis** *ēloquentiae*, *sapientiae* **parum**"],["Parallelismus","gleicher Satzbau (a b – a b)","Vēnī, vīdī, vīcī."],["Hyperbaton","Trennung zusammengehöriger Wörter","**magnā** cum **cūrā**"],["Klimax","Steigerung","Abiit, excessit, ēvāsit, ērūpit."],["Trikolon","Dreiergruppe","vēnī, vīdī, vīcī"],["Ellipse","Auslassung eines Wortes","Quid plūra? (sc. dīcam)"],["Hendiadyoin","ein Begriff durch zwei Wörter","ferrō ignīque (mit Feuer und Schwert = mit Waffengewalt)"],["Litotes","Verneinung des Gegenteils","nōn ignōrō = ich weiß sehr wohl"],["Metapher","bildlicher Ausdruck","portus (Hafen) für Zuflucht"],["Metonymie","Namensvertauschung","Mārs (für Krieg), Cerēs (für Getreide)"],["Personifikation","Dinge handeln wie Menschen","Patria tē rogat."],["Rhetorische Frage","Frage ohne erwartete Antwort","Quō ūsque tandem …?"],["Apostrophe","Anrede einer Person/Sache","Ō tempora, ō mōrēs!"],["Hyperbel","Übertreibung","mīlle perīcula"],["Polyptoton","dasselbe Wort in verschiedenen Formen","homō hominī lupus"],["Paronomasie","Wortspiel mit ähnlich klingenden Wörtern","amantēs āmentēs"],["Oxymoron","Verbindung von Widersprüchlichem","concordia discors"],["Pleonasmus","überflüssige Wiederholung des Inhalts","oculīs vidēre"],["Enjambement","Satz geht über das Versende hinaus","(in Gedichten)"]]},
 {m:"In einer Interpretation reicht es nicht, ein Stilmittel zu **nennen** – erkläre auch seine **Wirkung**: Was wird betont? Welches Gefühl entsteht?"}
], q:[
 ["„Vēnī, vīdī, vīcī“ enthält u. a. …", ["Alliteration und Asyndeton","Chiasmus und Litotes","Hyperbel und Oxymoron","Metapher und Ellipse"], "Gleicher Anlaut v-, keine Bindewörter."],
 ["Was ist ein Chiasmus?", ["Überkreuzstellung a-b-b-a","gleicher Satzbau a-b-a-b","Übertreibung","Wiederholung am Satzanfang"], "Nach dem griechischen Buchstaben χ."],
 ["„nōn ignōrō“ ist eine …", ["Litotes","Hyperbel","Anapher","Klimax"], "Verneinung des Gegenteils."],
 ["Was ist ein Hyperbaton?", ["Trennung zusammengehöriger Wörter","eine Übertreibung","eine Frage ohne Antwort","eine Aufzählung"], "magnā cum cūrā."],
 ["„Ō tempora, ō mōrēs!“ ist eine …", ["Apostrophe (Ausruf/Anrede)","Litotes","Ellipse","Klimax"], "Anrede der Zeiten und Sitten."],
 ["„homō hominī lupus“ zeigt ein …", ["Polyptoton","Oxymoron","Asyndeton","Hendiadyoin"], "dasselbe Wort in verschiedenen Fällen."]
]},

{id:"la-metrik", g:"Übersetzen und Stil", t:"Metrik: Hexameter und Distichon", s:"Länge, Kürze und der Rhythmus der Verse", k:"versmass hexameter pentameter distichon skandieren", b:[
 "Lateinische Verse beruhen auf dem Wechsel von **langen** (–) und **kurzen** (◡) Silben, nicht auf Betonung.",
 {h:"Wann ist eine Silbe lang?"},
 {l:["**Naturlänge**: Der Vokal ist lang (ā, ē …) oder ein Diphthong (ae, au, oe, ei, eu).","**Positionslänge**: Auf den Vokal folgen zwei Konsonanten (auch über die Wortgrenze), x und z zählen als zwei.","Ausnahme: *muta cum liquida* (b, p, d, t, g, c + l oder r) kann kurz bleiben."]},
 {h:"Elision"},
 "Endet ein Wort auf Vokal oder **-m** und beginnt das nächste mit Vokal oder **h**, wird die Endsilbe **verschluckt**: *multum ille* → *mult(um) ille*.",
 {h:"Der Hexameter"},
 "Sechs Versfüße, meist **Daktylen** (– ◡ ◡) oder **Spondeen** (– –). Der 5. Fuß ist fast immer ein Daktylus, der 6. hat zwei Silben (– x). Verse von Vergil und Ovid sind meist Hexameter:",
 {t:[["Fuß","1","2","3","4","5","6"],["Schema","– ◡◡ / – –","– ◡◡ / – –","– ◡◡ / – –","– ◡◡ / – –","– ◡◡","– x"]]},
 "Eine Sprechpause (**Zäsur**) liegt meist im 3. Fuß nach der ersten Länge (*Penthemimeres*).",
 {h:"Das Distichon"},
 "Ein **Hexameter** und ein **Pentameter** im Wechsel (z. B. Ovid, Martial). Der Pentameter: – ◡◡ – ◡◡ – ‖ – ◡◡ – ◡◡ –."
], q:[
 ["Worauf beruht der lateinische Vers?", ["auf langen und kurzen Silben","auf Reimen","auf der Betonung","auf der Wortzahl"], "quantitierende Metrik."],
 ["Ein Daktylus ist …", ["– ◡ ◡","– –","◡ –","◡ ◡ –"], "lang – kurz – kurz."],
 ["Wann ist eine Silbe positionslang?", ["wenn zwei Konsonanten folgen","wenn sie betont ist","wenn sie am Wortende steht","wenn ein h folgt"], "Positionslänge."],
 ["Was ist eine Elision?", ["eine Endsilbe auf Vokal/-m wird vor Vokal verschluckt","ein Vers mit sechs Füßen","ein Wortspiel","eine Pause im Vers"], "multum ille → mult' ille."],
 ["Aus welchen Versen besteht ein Distichon?", ["Hexameter und Pentameter","zwei Hexametern","Pentameter und Trimeter","Jambus und Trochäus"], "elegisches Distichon."]
]}
);

GRAM_EN.push(
/* ===== Zeiten ===== */
{id:"en-overview", g:"Zeitformen (Tenses)", t:"Alle Zeiten auf einen Blick", s:"Bildung und Signalwörter aller 12 Zeiten", k:"tenses uebersicht signalwoerter zeitformen", b:[
 {t:[["Zeit","Bildung","Beispiel","Signalwörter"],["Simple Present","Grundform (he/she/it **-s**)","She **plays**.","always, often, every day"],["Present Progressive","am/is/are + **-ing**","She **is playing**.","now, at the moment, Look!"],["Simple Past","**-ed** / 2. Form","She **played**.","yesterday, last week, ago, in 2020"],["Past Progressive","was/were + **-ing**","She **was playing**.","while, when, at 5 pm yesterday"],["Present Perfect","have/has + **3. Form**","She **has played**.","already, just, yet, ever, never, since, for"],["Present Perfect Progressive","have/has been + **-ing**","She **has been playing**.","for two hours, since 9 o’clock, all day"],["Past Perfect","had + **3. Form**","She **had played**.","before, after, by the time"],["Past Perfect Progressive","had been + **-ing**","She **had been playing**.","for … (before)"],["will-Future","will + Grundform","She **will play**.","tomorrow, next year, I think, probably"],["going-to-Future","am/is/are going to + Grundform","She **is going to play**.","Plan, sichere Anzeichen"],["Future Progressive","will be + **-ing**","She **will be playing**.","this time tomorrow"],["Future Perfect","will have + **3. Form**","She **will have played**.","by tomorrow, by then"]]},
 {m:"**Simple** = Handlung als Ganzes / regelmäßig. **Progressive** = Handlung ist gerade im Verlauf. **Perfect** = Handlung ist vor einem Zeitpunkt passiert und hat Bezug zu ihm."},
 {tip:"Übe alle Zeiten im **Zeitformen-Trainer** oben auf der Grammatik-Seite!"}
], q:[
 ["Welche Zeit passt zu „yesterday“?", ["Simple Past","Present Perfect","Present Progressive","Future Perfect"], "Ein abgeschlossener Zeitpunkt in der Vergangenheit."],
 ["Wie bildet man das Present Perfect?", ["have/has + 3. Form","had + 3. Form","am/is/are + -ing","will + Grundform"], "She has played."],
 ["„She ___ (read) a book at the moment.“", ["is reading","reads","has read","read"], "at the moment → Present Progressive."],
 ["Welche Zeit ist „they had been waiting“?", ["Past Perfect Progressive","Present Perfect Progressive","Past Progressive","Past Perfect"], "had been + -ing."],
 ["Signalwort für das Present Perfect?", ["already","yesterday","last week","ago"], "already, just, yet, ever, never …"]
]},

{id:"en-simple-present", g:"Zeitformen (Tenses)", t:"Simple Present", s:"he/she/it – das s muss mit! · do/does", k:"simple present einfache gegenwart s-endung", b:[
 "Das Simple Present benutzt du für **Gewohnheiten**, **regelmäßige Handlungen**, **Fakten** und **Fahrpläne**.",
 {t:[["","bejaht","verneint","Frage"],["I/you/we/they","I **play**.","I **don’t** play.","**Do** you play?"],["he/she/it","She **plays**.","She **doesn’t** play.","**Does** she play?"]]},
 {m:"**He, she, it – das s muss mit!** Aber: Nach *does/doesn’t* steht die **Grundform** ohne -s: *Does she play?* (nicht: *Does she plays?*)"},
 {h:"Rechtschreibung der 3. Person"},
 {l:["nach s, sh, ch, x, o → **-es**: *watches, goes, does, fixes*","Konsonant + y → **-ies**: *try – tries, study – studies* (aber: *play – plays*)","*have → has*, *be → is*"]},
 {ex:[["I usually get up at seven.","Ich stehe normalerweise um sieben auf."],["Water boils at 100 degrees.","Wasser kocht bei 100 Grad."],["The train leaves at 8.15.","Der Zug fährt um 8.15 Uhr ab."]]},
 {h:"Position der Häufigkeitsadverbien"},
 "*always, usually, often, sometimes, never* stehen **vor dem Vollverb**, aber **nach *be***: *She **often** plays tennis.* – *She is **often** late.*"
], q:[
 ["„She ___ to school by bus.“", ["goes","go","is go","going"], "he/she/it → -es nach o."],
 ["„___ he like pizza?“", ["Does","Do","Is","Has"], "Frage 3. Person: Does."],
 ["„My brother ___ (not/watch) TV.“", "=doesn't watch|does not watch", "doesn’t + Grundform."],
 ["3. Person von „study“?", ["studies","studys","studyes","study"], "Konsonant + y → -ies."],
 ["Wo steht „always“?", ["vor dem Vollverb: She always walks.","am Satzende","vor dem Subjekt","nach dem Objekt"], "Häufigkeitsadverbien vor dem Vollverb."],
 ["„She is ___ late.“ – wohin gehört „never“?", ["She is never late.","She never is late.","Never she is late.","She is late never."], "nach be."]
]},

{id:"en-present-progressive", g:"Zeitformen (Tenses)", t:"Present Progressive", s:"am/is/are + -ing · was gerade passiert", k:"present continuous verlaufsform ing", b:[
 "Das Present Progressive (auch *Present Continuous*) beschreibt, was **gerade jetzt** passiert, **vorübergehende** Situationen und **feste Pläne** für die Zukunft.",
 {t:[["","bejaht","verneint","Frage"],["I","I **am** reading.","I**’m not** reading.","**Am** I reading?"],["he/she/it","He **is** reading.","He **isn’t** reading.","**Is** he reading?"],["you/we/they","They **are** reading.","They **aren’t** reading.","**Are** they reading?"]]},
 {h:"Rechtschreibung von -ing"},
 {l:["stummes -e fällt weg: *make → making, write → writing* (aber: *see → seeing*)","-ie → -y: *lie → lying, die → dying*","kurzer betonter Vokal + Konsonant → Konsonant verdoppeln: *stop → stopping, run → running, swim → swimming* (BE auch *travel → travelling*)"]},
 {h:"Verben, die (fast) nie in der -ing-Form stehen"},
 "Zustandsverben (*state verbs*): *know, believe, understand, like, love, hate, want, need, belong, own, seem, mean*. Also: *I know the answer* (nicht: *I’m knowing*).",
 {ex:[["Look! It’s raining.","Schau! Es regnet."],["I’m meeting Tom tomorrow.","Ich treffe Tom morgen. (fester Plan)"],["She’s living with her aunt at the moment.","Sie wohnt zurzeit bei ihrer Tante."]]}
], q:[
 ["„Listen! The baby ___.“", ["is crying","cries","cried","has cried"], "Listen! → gerade jetzt."],
 ["-ing-Form von „swim“?", ["swimming","swiming","swimmming","swimeing"], "kurzer Vokal + Konsonant → verdoppeln."],
 ["-ing-Form von „lie“?", ["lying","lieing","liing","lyeing"], "-ie → -y."],
 ["Welcher Satz ist richtig?", ["I know the answer.","I’m knowing the answer.","I am know the answer.","I knowing the answer."], "know ist ein Zustandsverb."],
 ["„We ___ (meet) Anna tomorrow – it’s arranged.“", "=are meeting|'re meeting", "fester Plan → Present Progressive."]
]},

{id:"en-simple-past", g:"Zeitformen (Tenses)", t:"Simple Past", s:"played, went · did / didn’t", k:"simple past vergangenheit ed unregelmaessig did", b:[
 "Das Simple Past erzählt von **abgeschlossenen** Handlungen zu einem **bestimmten Zeitpunkt** in der Vergangenheit.",
 {t:[["","bejaht","verneint","Frage"],["regelmäßig","She **played**.","She **didn’t play**.","**Did** she **play**?"],["unregelmäßig","She **went**.","She **didn’t go**.","**Did** she **go**?"],["be","I/he **was** · you/we/they **were**","wasn’t / weren’t","Was he …? Were they …?"]]},
 {m:"Nach **did / didn’t** steht immer die **Grundform**: *Did you see him?* (nicht: *Did you saw*)."},
 {h:"Rechtschreibung von -ed"},
 {l:["auf -e: nur **-d**: *live → lived*","Konsonant + y → **-ied**: *study → studied* (aber: *play → played*)","kurzer betonter Vokal + Konsonant → verdoppeln: *stop → stopped, plan → planned*"]},
 {h:"Aussprache von -ed"},
 "**[t]** nach stimmlosen Lauten (*worked, watched*), **[d]** nach stimmhaften (*played, lived*), **[ɪd]** nach t und d (*wanted, needed*).",
 {tip:"Die unregelmäßigen Verben übst du im Trainer **Unregelmäßige Verben** (go – went – gone …)."}
], q:[
 ["„Yesterday I ___ to the cinema.“", ["went","go","have gone","goed"], "yesterday → Simple Past."],
 ["„___ you see the film?“", ["Did","Do","Were","Have"], "Frage im Simple Past mit did."],
 ["Simple Past von „stop“?", ["stopped","stoped","stopt","stopping"], "Konsonant verdoppeln."],
 ["„She didn’t ___ the answer.“", ["know","knew","known","knows"], "nach didn’t: Grundform."],
 ["„They ___ at home last night.“", "=were", "they → were."],
 ["Wie spricht man „wanted“ aus?", ["mit [ɪd]","mit [t]","mit [d]","stumm"], "nach t und d → [ɪd]."]
]},

{id:"en-past-progressive", g:"Zeitformen (Tenses)", t:"Past Progressive", s:"was/were + -ing · while & when", k:"past continuous verlaufsform vergangenheit when while", b:[
 "Das Past Progressive beschreibt, was zu einem Zeitpunkt in der Vergangenheit **gerade im Gange** war.",
 {t:[["","bejaht","verneint","Frage"],["I/he/she/it","He **was reading**.","He **wasn’t reading**.","**Was** he reading?"],["you/we/they","They **were reading**.","They **weren’t reading**.","**Were** they reading?"]]},
 {h:"Mit Simple Past kombiniert"},
 "Eine **längere Handlung** (Past Progressive) wird von einer **kurzen, neuen** Handlung (Simple Past) unterbrochen:",
 {ex:[["I **was having** a shower **when** the phone **rang**.","Ich duschte gerade, als das Telefon klingelte."],["**While** she **was cooking**, he **was laying** the table.","Während sie kochte, deckte er den Tisch. (zwei gleichzeitige Handlungen)"],["At 8 pm yesterday we **were watching** a film.","Gestern um 20 Uhr schauten wir gerade einen Film."]]},
 {m:"**when** leitet oft die kurze Handlung ein (Simple Past), **while** die lange (Past Progressive)."}
], q:[
 ["„I ___ (sleep) when the alarm went off.“", ["was sleeping","slept","am sleeping","have slept"], "längere Handlung, unterbrochen."],
 ["„While they ___ football, it started to rain.“", ["were playing","played","are playing","was playing"], "they → were + -ing."],
 ["„What ___ you doing at 9 pm yesterday?“", "=were", "Frage mit were."],
 ["Welches Wort leitet meist die lange, andauernde Handlung ein?", ["while","when","ago","yet"], "while + Past Progressive."],
 ["„She ___ TV when I came in.“", ["was watching","watched","has watched","is watching"], "Hintergrundhandlung."]
]},

{id:"en-present-perfect", g:"Zeitformen (Tenses)", t:"Present Perfect", s:"have/has + 3. Form · since & for · vs. Simple Past", k:"present perfect since for already yet just ever never", b:[
 "Das Present Perfect verbindet **Vergangenheit und Gegenwart**: Etwas ist passiert, der **Zeitpunkt ist unwichtig** oder das **Ergebnis** ist jetzt wichtig – oder ein Zustand dauert **bis jetzt** an.",
 {t:[["","bejaht","verneint","Frage"],["I/you/we/they","I **have (’ve) finished**.","I **haven’t finished**.","**Have** you finished?"],["he/she/it","She **has (’s) finished**.","She **hasn’t finished**.","**Has** she finished?"]]},
 {h:"since oder for?"},
 {t:[["","Bedeutung","Beispiel"],["since","seit einem **Zeitpunkt**","since Monday, since 2020, since I was ten"],["for","seit einem **Zeitraum**","for three days, for ages, for a long time"]]},
 {w:"Deutsch „Ich wohne **seit** drei Jahren hier“ = *I **have lived** here **for** three years* – **nicht** Simple Present!"},
 {h:"Present Perfect oder Simple Past?"},
 {t:[["Present Perfect","Simple Past"],["Zeitpunkt unbestimmt / unwichtig","Zeitpunkt genannt oder klar"],["I **have been** to London.","I **went** to London **last year**."],["Signalwörter: already, just, yet, ever, never, so far, since, for, recently","Signalwörter: yesterday, last …, … ago, in 2019, when …"]]},
 {m:"*yet* steht in Fragen und Verneinungen am Satzende: *Have you finished **yet**? I haven’t finished **yet**.* – *already, just, ever, never* stehen vor der 3. Form."}
], q:[
 ["„I ___ (live) here since 2018.“", ["have lived","live","lived","am living"], "since → Present Perfect."],
 ["„since“ oder „for“: ___ two weeks", ["for","since","ago","yet"], "Zeitraum → for."],
 ["„She ___ to Paris last summer.“", ["went","has gone","has been","goes"], "last summer → Simple Past."],
 ["„Have you finished your homework ___?“", ["yet","already ago","since","last"], "yet in Fragen am Ende."],
 ["„He ___ just ___ (arrive).“", "=has just arrived|'s just arrived", "has + just + 3. Form."],
 ["„Ich kenne ihn seit zehn Jahren.“", ["I have known him for ten years.","I know him since ten years.","I know him for ten years.","I knew him since ten years."], "Present Perfect + for."]
]},

{id:"en-ppp", g:"Zeitformen (Tenses)", t:"Present Perfect Progressive", s:"have/has been + -ing · wie lange schon?", k:"present perfect continuous how long", b:[
 "Das Present Perfect Progressive betont die **Dauer** einer Handlung, die in der Vergangenheit begonnen hat und **bis jetzt andauert** (oder gerade erst aufgehört hat und Spuren hinterlässt).",
 {t:[["","bejaht","verneint","Frage"],["I/you/we/they","I **have been waiting**.","I **haven’t been waiting**.","**Have** you **been waiting**?"],["he/she/it","She **has been waiting**.","She **hasn’t been waiting**.","**Has** she **been waiting**?"]]},
 {ex:[["I’ve been waiting for an hour!","Ich warte schon seit einer Stunde!"],["How long have you been learning English?","Wie lange lernst du schon Englisch?"],["Your eyes are red. Have you been crying?","Deine Augen sind rot. Hast du geweint?"]]},
 {m:"**Present Perfect Simple** betont das **Ergebnis** (*I’ve written three letters.*), **Progressive** die **Dauer** (*I’ve been writing letters all morning.*)."}
], q:[
 ["„She ___ for two hours.“ (lernt schon)", ["has been studying","is studying","studies","studied"], "Dauer bis jetzt."],
 ["„How long ___ you ___ here?“ (wartest du schon)", ["have … been waiting","are … waiting","did … wait","do … wait"], "How long … → Present Perfect Progressive."],
 ["Was betont das Present Perfect Progressive?", ["die Dauer","das Ergebnis","die Zukunft","einen Zeitpunkt"], "Wie lange schon?"],
 ["„I’ve written five emails.“ betont …", ["das Ergebnis","die Dauer","einen Plan","eine Gewohnheit"], "Anzahl/Ergebnis → Simple."],
 ["Ergänze: „They ___ (play) since 3 o’clock.“", "=have been playing|'ve been playing", "they → have been + -ing."]
]},

{id:"en-past-perfect", g:"Zeitformen (Tenses)", t:"Past Perfect (Simple und Progressive)", s:"had + 3. Form · Vorvergangenheit", k:"past perfect plusquamperfekt had", b:[
 "Das Past Perfect zeigt, dass etwas **vor** einem anderen Ereignis in der Vergangenheit passiert ist (deutsch: Plusquamperfekt).",
 {t:[["Form","Bildung","Beispiel"],["Past Perfect Simple","had + 3. Form","When I arrived, the film **had** already **started**."],["Past Perfect Progressive","had been + -ing","She was tired because she **had been working** all day."]]},
 {ex:[["After he had eaten, he went to bed.","Nachdem er gegessen hatte, ging er ins Bett."],["By the time we got there, everyone had left.","Als wir ankamen, waren alle schon gegangen."]]},
 {m:"Signalwörter: **after, before, by the time, already, when** (+ zwei Ereignisse in der Vergangenheit). Für das **frühere** Ereignis → Past Perfect, für das **spätere** → Simple Past."},
 {tip:"Das Past Perfect brauchst du auch in **if-Sätzen Typ 3** und in der **indirekten Rede**."}
], q:[
 ["„When we arrived, the train ___.“", ["had left","left","has left","was leaving"], "früheres Ereignis → Past Perfect."],
 ["Wie bildet man das Past Perfect?", ["had + 3. Form","have + 3. Form","was + -ing","had + Grundform"], "had + past participle."],
 ["„After she ___ (finish) her homework, she went out.“", "=had finished|'d finished", "after → Past Perfect."],
 ["„He was exhausted because he ___ all day.“", ["had been running","has been running","ran","is running"], "Dauer vor einem Punkt in der Vergangenheit."],
 ["Welche deutsche Zeit entspricht dem Past Perfect?", ["Plusquamperfekt","Perfekt","Präteritum","Futur II"], "hatte gemacht."]
]},

{id:"en-future", g:"Zeitformen (Tenses)", t:"Die Zukunft: will, going to, Present Progressive, Simple Present", s:"Welches Futur wann?", k:"future will going to zukunft", b:[
 {t:[["Form","Wann?","Beispiel"],["**will** + Grundform","Vermutung, spontane Entscheidung, Versprechen, Vorhersage","I think it **will** rain. – The phone’s ringing. I**’ll** get it!"],["**going to** + Grundform","Plan, Absicht; sichere Anzeichen","I**’m going to** study medicine. – Look at the clouds! It**’s going to** rain."],["**Present Progressive**","feste Verabredung (Zeit + Ort stehen fest)","I**’m meeting** Sarah at 6 tomorrow."],["**Simple Present**","Fahrpläne, Programme","The bus **leaves** at 7.30."]]},
 {m:"Verneinung von will: **won’t** (= will not). *I won’t tell anybody.*"},
 {h:"Future Progressive und Future Perfect"},
 {t:[["Form","Bildung","Bedeutung","Beispiel"],["Future Progressive","will be + -ing","wird gerade im Gange sein","This time tomorrow I**’ll be lying** on the beach."],["Future Perfect","will have + 3. Form","wird bis dann abgeschlossen sein","By 2030 I **will have finished** school."]]},
 {w:"Im **if-Satz** und nach **when, as soon as, until** steht kein will: *When I **arrive**, I’ll call you.* (nicht: *When I will arrive*)."}
], q:[
 ["„Look at those clouds! It ___ rain.“", ["is going to","will","rains","is raining"], "sichere Anzeichen → going to."],
 ["„The phone’s ringing.“ – „I ___ get it!“", ["’ll","’m going to","get","am getting"], "spontane Entscheidung → will."],
 ["„I ___ my grandma on Sunday – it’s all arranged.“", ["am visiting","will visit","visit","visited"], "feste Verabredung → Present Progressive."],
 ["„When I ___ home, I’ll call you.“", ["get","will get","am going to get","got"], "nach when kein will."],
 ["Verneinte Kurzform von „will not“?", "=won't|won’t", "won’t."],
 ["„By next year she ___ her exams.“", ["will have passed","will pass","passes","is passing"], "by … → Future Perfect."]
]},

/* ===== Verb und Satz ===== */
{id:"en-passive", g:"Verb und Satz", t:"Passiv (Passive Voice)", s:"be + 3. Form in allen Zeiten · by-agent", k:"passive passiv leideform by", b:[
 "Im Passiv ist wichtig, **was passiert** – nicht, wer es tut. Bildung: **Form von *be* + 3. Form (past participle)**.",
 {t:[["Zeit","Aktiv","Passiv"],["Simple Present","They **build** houses.","Houses **are built**."],["Present Progressive","They **are building** a house.","A house **is being built**."],["Simple Past","They **built** it.","It **was built**."],["Past Progressive","They **were building** it.","It **was being built**."],["Present Perfect","They **have built** it.","It **has been built**."],["Past Perfect","They **had built** it.","It **had been built**."],["will-Future","They **will build** it.","It **will be built**."],["Modalverb","They **must build** it.","It **must be built**."]]},
 {m:"Der Handelnde (*agent*) wird mit **by** angeschlossen – aber nur, wenn er wichtig ist: *The Mona Lisa was painted **by** Leonardo da Vinci.*"},
 {h:"Passiv mit zwei Objekten"},
 "*They gave **me** a book.* → ***I** was given a book.* (häufiger) oder *A book was given to me.*",
 {h:"Persönliches Passiv"},
 "*He **is said to be** rich.* – Er soll reich sein. / Man sagt, er sei reich. Ebenso: *is thought to, is believed to, is known to*.",
 {ex:[["English is spoken all over the world.","Englisch wird auf der ganzen Welt gesprochen."],["The thief has been caught.","Der Dieb ist gefasst worden."]]}
], q:[
 ["„Cars ___ in this factory.“ (werden gebaut)", ["are built","are building","built","have build"], "Simple Present Passiv."],
 ["Passiv von „They stole my bike.“", ["My bike was stolen.","My bike is stolen.","My bike has stolen.","My bike stole."], "Simple Past → was + 3. Form."],
 ["Wie schließt man den Handelnden an?", ["by","from","of","with"], "by + agent."],
 ["„The road ___ at the moment.“ (wird gerade repariert)", ["is being repaired","is repaired","has repaired","is repairing"], "Present Progressive Passiv."],
 ["„The letter ___ (write) yesterday.“", "=was written", "Simple Past Passiv."],
 ["„He is said to be rich.“ heißt …", ["Er soll reich sein.","Er sagt, er sei reich.","Man sagt ihm, er sei reich.","Er war reich."], "persönliches Passiv."]
]},

{id:"en-if", g:"Verb und Satz", t:"if-Sätze (Conditional Sentences)", s:"Typ 0, 1, 2, 3 und gemischt · unless · I wish", k:"if clauses conditional bedingungssaetze typ wish", b:[
 {t:[["Typ","if-Satz","Hauptsatz","Bedeutung","Beispiel"],["0","Simple Present","Simple Present","immer gültig","If you heat ice, it melts."],["1","Simple Present","**will** + Grundform","wahrscheinlich, real","If it rains, I **will** stay at home."],["2","Simple **Past**","**would** + Grundform","unwahrscheinlich / unwirklich (jetzt)","If I **had** money, I **would buy** a car."],["3","**Past Perfect**","**would have** + 3. Form","unwirklich (Vergangenheit)","If I **had studied**, I **would have passed**."]]},
 {m:"**Im if-Satz steht nie *will* oder *would*!** Merkspruch: *If-Satz ohne will und would – sonst ist der Lehrer nicht gut.*"},
 {l:["Typ 2 mit *be*: oft **were** für alle Personen: *If I **were** you, I would …* (Wenn ich du wäre …)","Statt *would* geht auch *could* oder *might*: *If you asked, she might help.*","Der if-Satz kann auch hinten stehen – dann **ohne Komma**: *I’ll stay at home if it rains.*","**unless** = if … not: *Unless you hurry, you’ll miss the bus.*"]},
 {h:"Gemischte if-Sätze"},
 "Vergangene Bedingung, Folge in der Gegenwart: *If I **had taken** the map, we **wouldn’t be** lost now.*",
 {h:"I wish / If only"},
 {t:[["Wunsch über","Form","Beispiel"],["Gegenwart","Simple Past","I wish I **had** more time. – Ich wünschte, ich hätte mehr Zeit."],["Vergangenheit","Past Perfect","I wish I **had listened**. – Hätte ich doch zugehört!"],["Ärger über andere","would","I wish you **would stop** talking."]]}
], q:[
 ["„If it ___ tomorrow, we will stay inside.“", ["rains","will rain","rained","would rain"], "Typ 1: if + Simple Present."],
 ["„If I ___ rich, I would travel the world.“", ["were","am","will be","have been"], "Typ 2: Simple Past (were)."],
 ["„If she had called, I ___ her.“", ["would have helped","would help","will help","helped"], "Typ 3: would have + 3. Form."],
 ["Was bedeutet „unless“?", ["if … not","because","although","when"], "Unless you hurry = If you don’t hurry."],
 ["„I wish I ___ (can) fly.“", "=could", "Wunsch Gegenwart → Simple Past."],
 ["„If you heat water to 100 °C, it ___.“", ["boils","will boil","would boil","boiled"], "Typ 0: allgemeine Wahrheit."]
]},

{id:"en-reported", g:"Verb und Satz", t:"Indirekte Rede (Reported Speech)", s:"Zeitverschiebung, Fragen, Aufforderungen", k:"reported speech indirect speech backshift", b:[
 "Steht das einleitende Verb in der Vergangenheit (*said, told, asked*), wird die Zeit meist **eine Stufe zurückversetzt** (*backshift*).",
 {t:[["direkte Rede","indirekte Rede"],["Simple Present: „I **am** tired.“","She said (that) she **was** tired."],["Present Progressive: „I**’m working**.“","He said he **was working**."],["Simple Past: „I **saw** it.“","He said he **had seen** it."],["Present Perfect: „I**’ve finished**.“","She said she **had finished**."],["will: „I**’ll** help.“","He said he **would** help."],["can: „I **can** swim.“","She said she **could** swim."],["must: „I **must** go.“","He said he **had to** go."]]},
 {h:"Zeit- und Ortsangaben ändern sich"},
 {t:[["direkt","indirekt"],["now","then"],["today","that day"],["yesterday","the day before"],["tomorrow","the next day / the following day"],["last week","the week before"],["here","there"],["this","that"],["ago","before"]]},
 {h:"Fragen und Aufforderungen"},
 {l:["Fragen mit Fragewort: **Wortstellung wie im Aussagesatz**, kein *do*: „Where **do you live**?“ → She asked me where **I lived**.","Ja/Nein-Fragen mit **if/whether**: „Are you hungry?“ → He asked **if** I **was** hungry.","Aufforderungen mit **to + Grundform**: „Close the door!“ → She told me **to close** the door. – „Don’t shout!“ → He told us **not to shout**."]},
 {m:"**say** (+ that), aber **tell** + Person: *He **said** that … / He **told me** that …*"}
], q:[
 ["„I am hungry,“ she said. → She said she ___ hungry.", ["was","is","has been","will be"], "Present → Past."],
 ["„I have lost my key.“ → He said he ___ his key.", ["had lost","has lost","lost","was losing"], "Present Perfect → Past Perfect."],
 ["„Where do you live?“ → She asked me where ___.", ["I lived","did I live","do I live","I do live"], "keine Frage-Wortstellung."],
 ["„tomorrow“ wird in der indirekten Rede zu …", ["the next day","yesterday","today","the day before"], "tomorrow → the next/following day."],
 ["„Don’t be late!“ → She told us ___ late.", ["not to be","don’t be","to not being","we weren’t"], "verneinte Aufforderung: not to."],
 ["„Are you ready?“ → He asked ___ I was ready.", "=if|whether", "Ja/Nein-Frage → if/whether."]
]},

{id:"en-relative", g:"Verb und Satz", t:"Relativsätze (Relative Clauses)", s:"who, which, that, whose · notwendig oder nicht · contact clauses", k:"relative clauses who which that whose contact clause", b:[
 {t:[["Pronomen","für","Beispiel"],["who","Personen","The girl **who** lives next door is my friend."],["which","Dinge, Tiere","The book **which** I read was great."],["that","Personen und Dinge (nur notwendige Relativsätze)","The film **that** we saw was boring."],["whose","wessen (Besitz)","That’s the man **whose** car was stolen."],["where / when","Ort / Zeit","the town **where** I was born"]]},
 {h:"Notwendige und nicht notwendige Relativsätze"},
 {l:["**Notwendig** (*defining*): Ohne ihn weiß man nicht, wer/was gemeint ist. **Keine Kommas**, *that* möglich: *The boy **who/that** won the race is my brother.*","**Nicht notwendig** (*non-defining*): Zusatzinformation, **mit Kommas**, **kein that**: *My brother, **who** lives in London, is a teacher.*"]},
 {h:"Contact clauses"},
 "Ist das Relativpronomen **Objekt** des Relativsatzes, kann es im notwendigen Relativsatz **wegfallen**: *The book (**that**) I read was great.* – Aber nicht, wenn es Subjekt ist: *The girl **who** lives next door …*",
 {m:"Test: Folgt auf das Relativpronomen direkt ein **neues Subjekt** (*I, you, Tom …*), kann es wegfallen."},
 {w:"Deutsch „was“ nach *everything, nothing, something* heißt **that** oder **which** – bezieht es sich auf den ganzen Satz, **which**: *He passed, **which** surprised everyone.*"}
], q:[
 ["„The woman ___ helped me was very kind.“", ["who","which","whose","where"], "Person → who."],
 ["„That’s the dog ___ bit me.“", ["which","who","whose","when"], "Tier → which (oder that)."],
 ["„This is the girl ___ father is a pilot.“", ["whose","who","which","that"], "Besitz → whose."],
 ["In welchem Satz kann das Relativpronomen wegfallen?", ["The cake that I baked was delicious.","The man who called you is here.","My dad, who is 40, likes jazz.","The bus which goes to town is late."], "that ist Objekt → contact clause."],
 ["Nicht notwendige Relativsätze stehen …", ["mit Kommas und ohne that","ohne Kommas, mit that","immer am Satzende","nur mit whose"], "non-defining."],
 ["„That’s the hotel ___ we stayed.“", "=where|in which", "Ort → where."]
]},

{id:"en-gerund", g:"Verb und Satz", t:"Gerund oder Infinitiv?", s:"enjoy doing · want to do · stop doing vs. stop to do", k:"gerund infinitive ing to verben", b:[
 "Das **Gerund** ist die -ing-Form als Nomen: *Swimming is fun.* Nach manchen Verben steht ein Gerund, nach anderen der Infinitiv mit *to*.",
 {t:[["+ Gerund (-ing)","+ to-Infinitiv"],["enjoy, mind, finish, avoid, suggest, keep, miss, practise, imagine, risk, can’t help, give up, look forward to","want, hope, decide, plan, agree, refuse, promise, learn, manage, offer, expect, would like, seem"],["I **enjoy reading**.","I **want to read**."]]},
 {m:"Nach **Präpositionen** steht immer das Gerund: *interested **in learning**, good **at swimming**, **before leaving**, **instead of waiting**, I’m looking forward **to seeing** you.*"},
 {h:"Bedeutungsunterschied"},
 {t:[["Verb","+ Gerund","+ to-Infinitiv"],["stop","aufhören mit: *He stopped **smoking**.*","anhalten, um zu: *He stopped **to smoke**.*"],["remember","sich erinnern (Vergangenheit): *I remember **meeting** her.*","daran denken (Zukunft): *Remember **to lock** the door!*"],["forget","vergessen, dass man …: *I’ll never forget **seeing** it.*","vergessen zu …: *I forgot **to call** him.*"],["try","ausprobieren: *Try **adding** salt.*","versuchen: *I tried **to open** it.*"]]},
 "Mit beiden ohne großen Unterschied: *like, love, hate, start, begin, continue, prefer*.",
 {h:"Infinitiv ohne to"},
 "Nach Modalverben (*can, must …*), nach *let* und *make*: *She **made** me **laugh**. They **let** us **go**.*"
], q:[
 ["„I enjoy ___ books.“", ["reading","to read","read","reads"], "enjoy + Gerund."],
 ["„She decided ___ a new phone.“", ["to buy","buying","buy","bought"], "decide + to-Infinitiv."],
 ["„He stopped smoking.“ heißt …", ["Er hörte auf zu rauchen.","Er blieb stehen, um zu rauchen.","Er rauchte weiter.","Er fing an zu rauchen."], "stop + Gerund = aufhören."],
 ["„I’m looking forward to ___ you.“", ["seeing","see","to see","saw"], "to ist hier Präposition → Gerund."],
 ["„Remember ___ (buy) milk!“", "=to buy", "an etwas Zukünftiges denken → to-Infinitiv."],
 ["„My parents let me ___ late.“", ["stay","to stay","staying","stayed"], "let + Infinitiv ohne to."]
]},

{id:"en-participles", g:"Verb und Satz", t:"Partizipien und Partizipialsätze", s:"boring/bored · Walking home, I met … · Having finished …", k:"participle clauses partizip ing ed adjektiv", b:[
 {h:"-ing oder -ed als Adjektiv?"},
 "**-ing** beschreibt, wie etwas **ist / wirkt**, **-ed** wie sich jemand **fühlt**: *The film was **boring**. – I was **bored**.* Ebenso: *interesting/interested, exciting/excited, tiring/tired, surprising/surprised*.",
 {h:"Partizipialsätze"},
 "Partizipien können Nebensätze **verkürzen**, wenn das Subjekt gleich ist:",
 {t:[["Form","ersetzt","Beispiel"],["Present Participle (-ing)","gleichzeitige Handlung / Grund","**Walking** home, I met Tom. (= While I was walking home …)"],["Past Participle (3. Form)","Passiv","**Built** in 1890, the house is very old. (= It was built …)"],["Perfect Participle","vorzeitige Handlung","**Having finished** my homework, I went out. (= After I had finished …)"],["statt Relativsatz","who/which …","The boy **sitting** next to me is new. / The car **stolen** yesterday was found."]]},
 {w:"Das Subjekt muss passen! Falsch: *Walking home, the rain started.* (Der Regen ging nicht nach Hause.)"}
], q:[
 ["„The lesson was very ___.“ (langweilig)", ["boring","bored","bore","boredom"], "wie etwas ist → -ing."],
 ["„I was ___ by the news.“", ["surprised","surprising","surprise","surprisingly"], "wie man sich fühlt → -ed."],
 ["„___ the door, she saw a stranger.“ (Als sie die Tür öffnete …)", ["Opening","Opened","Open","Having been opened"], "gleichzeitig → -ing."],
 ["„Having finished“ zeigt …", ["eine vorzeitige Handlung","eine gleichzeitige Handlung","eine zukünftige Handlung","ein Passiv"], "After I had finished …"],
 ["„The girl ___ (sit) next to me is my cousin.“", "=sitting", "statt Relativsatz: who is sitting."]
]},

{id:"en-modals", g:"Verb und Satz", t:"Modalverben und ihre Ersatzformen", s:"can, may, must, should – be able to, have to, needn’t", k:"modal verbs can could must have to should may might needn't", b:[
 {t:[["Modalverb","Bedeutung","Ersatzform (andere Zeiten)"],["can","können, dürfen","be able to / be allowed to"],["could","konnte; könnte (höflich)","was able to"],["may","dürfen; vielleicht","be allowed to"],["might","könnte vielleicht",""],["must","müssen","have to"],["mustn’t","**nicht dürfen**","not be allowed to"],["needn’t / don’t have to","**nicht müssen, nicht brauchen**",""],["should / ought to","sollte(n)",""],["shall (I/we)","soll ich / sollen wir?",""],["would","würde",""]]},
 {w:"**mustn’t ≠ nicht müssen!** *You **mustn’t** smoke here.* – Du **darfst** hier **nicht** rauchen. *You **don’t have to / needn’t** come.* – Du **musst nicht** kommen."},
 {m:"Modalverben haben **kein -s** in der 3. Person, bilden Fragen und Verneinungen **ohne do** und stehen mit der **Grundform ohne to**: *She can swim. Can she swim? She can’t swim.*"},
 {h:"Ersatzformen in anderen Zeiten"},
 {ex:[["I **will be able to** come tomorrow.","Ich werde morgen kommen können."],["We **had to** wait for an hour.","Wir mussten eine Stunde warten."],["She **has been allowed to** stay up late.","Sie durfte lange aufbleiben."]]},
 {h:"Modalverb + have + 3. Form"},
 "Vermutungen über die Vergangenheit: *He **must have** forgotten.* (Er hat es bestimmt vergessen.) *She **might have** missed the bus.* (Vielleicht hat sie den Bus verpasst.) *You **should have** told me.* (Du hättest es mir sagen sollen.)"
], q:[
 ["„You ___ smoke here – it’s forbidden.“", ["mustn’t","needn’t","don’t have to","couldn’t to"], "verboten → mustn’t."],
 ["„You ___ bring food – there’s enough.“ (musst nicht)", ["needn’t","mustn’t","can’t","shouldn’t"], "nicht müssen → needn’t / don’t have to."],
 ["Ersatzform für „must“ in der Vergangenheit?", ["had to","musted","must have","was must"], "We had to wait."],
 ["„She ___ swim when she was four.“", ["could","can","must","may"], "Vergangenheit von can."],
 ["„You ___ have told me!“ (hättest sollen)", "=should", "should have + 3. Form."],
 ["Welcher Satz ist richtig?", ["She can play the piano.","She cans play the piano.","She can to play the piano.","She can plays the piano."], "kein -s, kein to."]
]},

{id:"en-questions", g:"Verb und Satz", t:"Fragen, Kurzantworten und Question Tags", s:"do-Fragen, Subjektfragen, indirekte Fragen, …, isn’t it?", k:"questions question tags short answers subject questions", b:[
 {h:"Fragen bilden"},
 {l:["Mit Hilfsverb (be, have, can …): Hilfsverb **vor** das Subjekt: *She is tired.* → ***Is** she tired?*","Ohne Hilfsverb: **do/does/did** + Subjekt + Grundform: *Do you like it? Where did he go?*","Fragewörter: *who, what, where, when, why, how, which, whose, how much/many, how long, how often*."]},
 {h:"Subjektfragen – ohne do!"},
 "Fragt man nach dem **Subjekt**, gibt es kein *do*: ***Who** called you?* (nicht: *Who did call you?*) – ***What** happened?* Vergleich: *Who **did** you call?* (Objektfrage).",
 {h:"Kurzantworten"},
 "*Do you like tea? – Yes, I **do**. / No, I **don’t**. Can she swim? – Yes, she **can**.* Man wiederholt das Hilfsverb.",
 {h:"Question Tags"},
 "Ein kurzes Anhängsel („…, oder?“, „…, nicht wahr?“). **Bejahter Satz → verneinter Tag** und umgekehrt, mit dem passenden Hilfsverb:",
 {t:[["Satz","Tag"],["You **are** tired,","**aren’t** you?"],["She **likes** pizza,","**doesn’t** she?"],["They **went** home,","**didn’t** they?"],["He **can’t** swim,","**can** he?"],["You **haven’t** seen it,","**have** you?"],["I **am** right,","**aren’t** I?"],["Let’s go,","**shall** we?"]]},
 {h:"Indirekte Fragen"},
 "Höfliche Fragen haben **Aussagesatz-Stellung**: *Can you tell me where **the station is**?* (nicht: *where is the station*) – *Do you know if **he is** coming?*"
], q:[
 ["„___ called you?“ (Subjektfrage)", ["Who","Who did","Whom did","Who does"], "Subjektfrage ohne do."],
 ["„She’s from Spain, ___?“", ["isn’t she","is she","doesn’t she","wasn’t she"], "bejaht → verneinter Tag mit is."],
 ["„They didn’t come, ___?“", ["did they","didn’t they","do they","weren’t they"], "verneint → bejahter Tag."],
 ["„Can you tell me where ___?“", ["the bank is","is the bank","does the bank","the bank does be"], "indirekte Frage: Aussagestellung."],
 ["„Does he play tennis?“ – „Yes, he ___.“", "=does", "Kurzantwort mit Hilfsverb."],
 ["„I’m late, ___?“", ["aren’t I","amn’t I","am I","isn’t it"], "I am → aren’t I."]
]},

{id:"en-word-order", g:"Verb und Satz", t:"Satzstellung (Word Order)", s:"S-V-O · Ort vor Zeit · Adverbien", k:"word order satzstellung svo place time", b:[
 "Im englischen Aussagesatz gilt fast immer: **Subjekt – Verb – Objekt (S-V-O)**. Anders als im Deutschen bleibt diese Reihenfolge auch, wenn der Satz mit einer Zeitangabe beginnt.",
 {ex:[["Yesterday **I bought** a new bike.","Gestern **kaufte ich** ein neues Fahrrad. (keine Umstellung im Englischen!)"],["**She speaks English** very well.","nicht: *She speaks very well English.* – Verb und Objekt nicht trennen!"]]},
 {m:"**Ort vor Zeit** (Merkhilfe: *P before T* – place before time): *I went **to the cinema** **yesterday**.* Und: **Wie – Wo – Wann**: *She sang **beautifully** **at the concert** **last night**.*"},
 {h:"Stellung der Adverbien"},
 {l:["Häufigkeit (*always, often, never*): vor dem Vollverb, nach *be*/Hilfsverb: *I **often** go … – She is **never** late. – I have **never** been …*","Art und Weise (*quickly, well*): meist nach dem Objekt / am Satzende: *He did the job **well**.*","Zeit (*today, tomorrow*): am Anfang oder Ende."]},
 {h:"Indirektes Objekt"},
 "*She gave **her brother** a present.* oder *She gave a present **to her brother**.*"
], q:[
 ["Welcher Satz ist richtig?", ["Yesterday I met my friends.","Yesterday met I my friends.","I met yesterday my friends.","Met I yesterday my friends."], "S-V-O bleibt."],
 ["Welcher Satz ist richtig?", ["He speaks French very well.","He speaks very well French.","He very well speaks French.","Very well he French speaks."], "Verb und Objekt nicht trennen."],
 ["Was kommt zuerst?", ["Ort, dann Zeit","Zeit, dann Ort","egal","immer das Kürzere"], "place before time."],
 ["„She is ___ late.“ – wo steht „always“?", ["She is always late.","She always is late.","Always she is late.","She is late always."], "nach be."],
 ["Englische Grundstellung im Aussagesatz?", ["Subjekt – Verb – Objekt","Verb – Subjekt – Objekt","Objekt – Verb – Subjekt","Subjekt – Objekt – Verb"], "S-V-O."]
]},

{id:"en-used-to", g:"Verb und Satz", t:"used to, would, be used to, get used to", s:"früher – gewohnt sein – sich gewöhnen", k:"used to would gewohnheit", b:[
 {t:[["Form","Bedeutung","Beispiel"],["used to + Grundform","früher (heute nicht mehr)","I **used to** play the piano. – Früher spielte ich Klavier."],["would + Grundform","früher immer (wiederholte Handlung)","Every summer we **would** go to the sea."],["be used to + -ing / Nomen","an etwas **gewöhnt sein**","I**’m used to getting** up early."],["get used to + -ing / Nomen","sich an etwas **gewöhnen**","You’ll soon **get used to** the food."]]},
 {l:["Verneinung: *I **didn’t use to** like vegetables.*","Frage: ***Did** you **use to** live here?*","*would* geht nur für Handlungen, nicht für Zustände: *I used to have a dog.* (nicht: *I would have a dog*)."]},
 {w:"Bei *be/get used to* ist *to* eine **Präposition** → danach -ing: *I’m used to **driving** on the left.*"}
], q:[
 ["„I ___ live in Berlin, but now I live in Munich.“", ["used to","am used to","would","get used to"], "früher, heute nicht mehr."],
 ["„She is used to ___ hard.“", ["working","work","worked","works"], "be used to + -ing."],
 ["„Ich gewöhne mich an das Wetter.“", ["I’m getting used to the weather.","I used to the weather.","I’m used the weather.","I use to the weather."], "get used to."],
 ["Verneinung von „I used to smoke.“", ["I didn’t use to smoke.","I usedn’t smoke.","I don’t used to smoke.","I wasn’t used smoke."], "didn’t use to."],
 ["Welcher Satz ist FALSCH?", ["I would have a cat when I was young.","I used to have a cat.","We would play outside every day.","I didn’t use to like fish."], "would nicht für Zustände."]
]},

{id:"en-causative", g:"Verb und Satz", t:"have something done, let und make", s:"etwas machen lassen", k:"causative have something done let make get", b:[
 {t:[["Form","Bedeutung","Beispiel"],["have + Objekt + 3. Form","etwas machen **lassen** (von jemandem)","I **had my hair cut**. – Ich habe mir die Haare schneiden lassen."],["get + Objekt + 3. Form","etwas machen lassen (umgangssprachlich)","We **got the car repaired**."],["let + Person + Grundform","**erlauben**, lassen","My parents **let me go** to the party."],["make + Person + Grundform","**zwingen**, bringen zu","The teacher **made us repeat** it."],["have + Person + Grundform","jemanden etwas tun lassen (beauftragen)","I’ll **have him call** you back."]]},
 {m:"*have something done* funktioniert in allen Zeiten: *I’m having my bike repaired. – I’ve had my bike repaired.*"},
 {w:"Deutsch „lassen“ hat zwei Bedeutungen: erlauben = **let**, veranlassen = **have / make / get**."}
], q:[
 ["„Ich lasse mein Fahrrad reparieren.“", ["I’m having my bike repaired.","I’m letting my bike repair.","I repair my bike.","I make my bike repaired."], "have + Objekt + 3. Form."],
 ["„My mum ___ me stay up late.“ (erlaubt)", ["lets","makes","has","gets"], "erlauben = let."],
 ["„She made him ___ sorry.“", ["say","to say","saying","said"], "make + Grundform."],
 ["„We had the house ___.“ (streichen lassen)", "=painted", "have + Objekt + 3. Form."],
 ["Was bedeutet „make somebody do something“?", ["jemanden zwingen, etwas zu tun","jemandem erlauben","etwas selbst machen","etwas reparieren"], "make = zwingen/veranlassen."]
]}
);

GRAM_EN.push(
/* ===== Wörter ===== */
{id:"en-plural", g:"Nomen, Artikel, Pronomen", t:"Plural und zählbare/nicht zählbare Nomen", s:"boxes, babies, knives, children · information, advice", k:"plural nouns countable uncountable", b:[
 {t:[["Regel","Beispiel"],["normal: **-s**","book → books"],["nach s, sh, ch, x: **-es**","bus → buses, dish → dishes, box → boxes"],["Konsonant + y: **-ies**","baby → babies (aber: boy → boys)"],["-f / -fe: oft **-ves**","knife → knives, leaf → leaves, wife → wives (aber: roof → roofs)"],["-o: manchmal **-es**","tomato → tomatoes, potato → potatoes, hero → heroes (aber: photo → photos, piano → pianos)"]]},
 {t:[["Singular","Plural"],["man / woman","men / women"],["child","children"],["person","people"],["foot / tooth","feet / teeth"],["mouse","mice"],["sheep / fish / deer","sheep / fish / deer"]], c:"Unregelmäßige Plurale"},
 {h:"Nicht zählbare Nomen (uncountable)"},
 "Sie haben **keinen Plural** und stehen mit dem Verb im **Singular**, ohne *a/an*: *information, advice, news, furniture, homework, money, luggage, bread, water, weather, knowledge, progress*.",
 {ex:[["The news **is** good.","Die Nachrichten **sind** gut."],["Can you give me **some advice**?","Kannst du mir **einen Rat / ein paar Ratschläge** geben?"],["**a piece of** information / furniture","eine Information / ein Möbelstück"]]},
 {w:"Immer Plural: *trousers, jeans, glasses, scissors, clothes* – *My jeans **are** new.* Und *police* ist Plural: *The police **are** coming.*"}
], q:[
 ["Plural von „knife“?", ["knives","knifes","knifs","knive"], "-fe → -ves."],
 ["Plural von „child“?", "=children", "unregelmäßig."],
 ["„The information ___ correct.“", ["is","are","were","be"], "information ist nicht zählbar → Singular."],
 ["Plural von „baby“?", ["babies","babys","babyes","baby"], "Konsonant + y → -ies."],
 ["Welches Nomen ist nicht zählbar?", ["advice","idea","tip","suggestion"], "advice – kein Plural, kein a."],
 ["„My new jeans ___ blue.“", ["are","is","be","am"], "jeans ist immer Plural."]
]},

{id:"en-articles", g:"Nomen, Artikel, Pronomen", t:"Artikel: a, an, the – oder keiner", s:"an hour, a university · kein Artikel bei Allgemeinem", k:"articles a an the kein artikel", b:[
 {h:"a oder an?"},
 "Entscheidend ist der **Laut**, nicht der Buchstabe: **an** vor Vokal-*Laut* (*an apple, an hour, an MP3 player*), **a** vor Konsonanten-*Laut* (*a book, a university, a European, a one-way street*).",
 {h:"the – der bestimmte Artikel"},
 "Für etwas **Bestimmtes**, schon Bekanntes oder Einzigartiges: *the sun, the Internet, the book I told you about*. Auch: *the USA, the UK, the Alps, the Thames, the Atlantic*.",
 {h:"Kein Artikel bei …"},
 {l:["**allgemeinen** Aussagen mit Plural oder nicht zählbaren Nomen: *I love dogs. Life is beautiful. Money isn’t everything.*","Mahlzeiten, Sportarten, Schulfächern: *have breakfast, play football, I like history*.","Namen, Ländern (meist), Straßen, Seen, Bergen: *Germany, Oxford Street, Lake Garda, Mount Everest*.","festen Wendungen: *go to school / bed / work, at home, by bus*."]},
 {m:"Typischer Fehler von Deutschsprachigen: *~~The~~ life is hard.* – richtig: ***Life** is hard.* (allgemein)"},
 {h:"a/an bei Berufen"},
 "Im Englischen braucht man bei Berufen den Artikel: *She is **a** doctor.* – Sie ist Ärztin."
], q:[
 ["„___ hour“", ["an","a","the (immer)","–"], "hour beginnt mit Vokal-Laut [aʊ]."],
 ["„___ university“", ["a","an","–","the (immer)"], "university beginnt mit [ju:]."],
 ["Welcher Satz ist richtig?", ["I love music.","I love the music. (allgemein)","I love a music.","I love musics."], "allgemein → kein Artikel."],
 ["„My father is ___ engineer.“", ["an","a","the","–"], "Beruf mit Artikel, Vokal-Laut → an."],
 ["„She plays ___ tennis every weekend.“", ["–","the","a","an"], "Sportarten ohne Artikel."],
 ["Welcher Ländername braucht „the“?", ["the USA","the Germany","the France","the Spain"], "Staatenbünde/Republiken im Namen: the USA, the UK."]
]},

{id:"en-possessive", g:"Nomen, Artikel, Pronomen", t:"Besitz: ’s, s’ und of", s:"Tom’s bike · the girls’ room · the end of the film", k:"possessive genitive apostrophe s of", b:[
 {t:[["Form","Wann?","Beispiel"],["**’s**","Personen und Tiere (Singular)","Tom**’s** bike, my sister**’s** room"],["**’s**","unregelmäßiger Plural ohne -s","the children**’s** toys, the men**’s** room"],["**s’** (nur Apostroph)","Plural auf -s","my parents**’** car, the girls**’** room"],["**of**","Dinge, Teile von etwas","the end **of** the film, the roof **of** the house"]]},
 {l:["Auch bei Zeitangaben: *today’s newspaper, a week’s holiday*.","Bei Geschäften und Wohnungen fällt das Nomen oft weg: *at the baker’s, at my aunt’s*.","Doppelter Genitiv: *a friend of mine / of Tom’s* = ein Freund von mir / von Tom."]},
 {w:"*its* (sein/ihr, Besitz) hat **keinen** Apostroph! *it’s* = it is / it has. *The dog wagged **its** tail.*"}
], q:[
 ["„das Auto meiner Eltern“", ["my parents’ car","my parent’s car","my parents car","the car of my parents’s"], "Plural auf -s → nur Apostroph."],
 ["„das Spielzeug der Kinder“", ["the children’s toys","the childrens’ toys","the childrens toys","the children toys"], "unregelmäßiger Plural → ’s."],
 ["„das Ende der Geschichte“", ["the end of the story","the story’s end of","the end’s story","the story end"], "Dinge → of."],
 ["„The cat licked ___ paw.“", ["its","it’s","its’","it is"], "Besitz: its ohne Apostroph."],
 ["„ein Freund von mir“", "=a friend of mine", "doppelter Genitiv."]
]},

{id:"en-pronouns", g:"Nomen, Artikel, Pronomen", t:"Pronomen", s:"I/me/my/mine/myself · each other", k:"pronouns personal possessive reflexive each other", b:[
 {t:[["Subjekt","Objekt","Possessivbegleiter","Possessivpronomen","Reflexiv"],["I","me","my","mine","myself"],["you","you","your","yours","yourself"],["he","him","his","his","himself"],["she","her","her","hers","herself"],["it","it","its","–","itself"],["we","us","our","ours","ourselves"],["you","you","your","yours","yourselves"],["they","them","their","theirs","themselves"]]},
 {l:["Possessivbegleiter steht **vor** einem Nomen: *This is **my** book.*","Possessivpronomen steht **allein**: *This book is **mine**.*","Nach Präpositionen und als Objekt: Objektform: *with **me**, for **him**, tell **them**.*"]},
 {h:"myself oder each other?"},
 "*They looked at **themselves** in the mirror.* – Sie sahen sich (selbst) im Spiegel an. *They looked at **each other**.* – Sie sahen sich (gegenseitig) an.",
 {w:"Viele deutsche reflexive Verben sind im Englischen **nicht** reflexiv: *sich freuen – be happy, sich erinnern – remember, sich fühlen – feel, sich beeilen – hurry, sich entspannen – relax, sich treffen – meet*."}
], q:[
 ["„This pen is ___.“ (meiner)", ["mine","my","me","myself"], "allein stehend → mine."],
 ["„Can you help ___?“ (uns)", ["us","we","our","ours"], "Objektform."],
 ["„They help ___.“ (sich gegenseitig)", ["each other","themselves","theirself","them"], "gegenseitig → each other."],
 ["„Ich freue mich.“", ["I’m happy.","I’m happying myself.","I happy me.","I glad myself."], "nicht reflexiv im Englischen."],
 ["Reflexivpronomen zu „she“?", "=herself", "she – her – herself."]
]},

{id:"en-some-any", g:"Nomen, Artikel, Pronomen", t:"some, any, no, every – und ihre Zusammensetzungen", s:"something, anybody, nowhere, everyone", k:"some any no every somebody anything", b:[
 {t:[["","bejahte Sätze","Fragen und Verneinungen","„kein / nichts“","„jeder / alles“"],["Grundwort","some","any","no","every"],["Person","somebody / someone","anybody / anyone","nobody / no one","everybody / everyone"],["Sache","something","anything","nothing","everything"],["Ort","somewhere","anywhere","nowhere","everywhere"]]},
 {m:"**some** in bejahten Sätzen, **any** in Fragen und Verneinungen. Aber: *some* in **Angeboten und Bitten**, wenn man ein Ja erwartet: *Would you like **some** tea? Can I have **some** water?*"},
 {l:["*any* in bejahten Sätzen = **jeder beliebige**: *You can come **any** time.*","Nur **eine** Verneinung pro Satz: *I didn’t see **anybody**.* = *I saw **nobody**.* (nicht: *I didn’t see nobody*)","*everybody, nobody …* stehen mit dem Verb im **Singular**: *Everybody **is** here.*"]}
], q:[
 ["„Is there ___ milk in the fridge?“", ["any","some","no","every"], "Frage → any."],
 ["„Would you like ___ cake?“", ["some","any","no","none"], "Angebot → some."],
 ["„I didn’t see ___.“", ["anybody","nobody","somebody","everybody"], "Verneinung mit didn’t → anybody."],
 ["„___ is perfect.“ (Niemand)", ["Nobody","Anybody","Somebody","Not anybody"], "nobody = niemand."],
 ["„Everyone ___ tired.“", ["is","are","were","be"], "everyone + Singular."],
 ["„Ich kann meine Brille nirgends finden.“ → I can’t find my glasses ___.", "=anywhere", "Verneinung → anywhere."]
]},

{id:"en-quantifiers", g:"Nomen, Artikel, Pronomen", t:"much, many, a lot of, few, little", s:"Mengenangaben richtig benutzen", k:"quantifiers much many little few a lot of", b:[
 {t:[["","zählbar (Plural)","nicht zählbar"],["viel / viele","**many** (books)","**much** (water)"],["viel(e) – überall","**a lot of / lots of** books","**a lot of / lots of** water"],["wenig(e) (negativ: fast keine)","**few** friends","**little** time"],["ein paar / ein bisschen (positiv)","**a few** friends","**a little** time"],["wie viel(e)?","**How many** books?","**How much** money?"],["zu viel(e)","**too many**","**too much**"],["genug","**enough** chairs","**enough** time"]]},
 {m:"*much* und *many* vor allem in **Fragen und Verneinungen**; in bejahten Sätzen klingt **a lot of** natürlicher: *I have **a lot of** friends. – I don’t have **many** friends.*"},
 {ex:[["I have **a few** friends here, so I’m happy.","Ich habe ein paar Freunde hier."],["I have **few** friends here, so I’m lonely.","Ich habe kaum Freunde hier."]]}
], q:[
 ["„How ___ money do you need?“", ["much","many","few","a lot"], "money ist nicht zählbar."],
 ["„How ___ brothers have you got?“", ["many","much","little","a little"], "zählbar."],
 ["„I have ___ time, let’s have a coffee.“ (ein bisschen)", ["a little","little","a few","few"], "nicht zählbar, positiv."],
 ["„There are too ___ people here.“", ["many","much","little","a little"], "people – zählbar."],
 ["„She has ___ friends – she’s lonely.“", ["few","a few","little","much"], "kaum welche → few."]
]},

{id:"en-adj-adv", g:"Adjektive und Adverbien", t:"Adjektiv oder Adverb?", s:"quick – quickly · good – well · She looks happy.", k:"adjective adverb ly good well", b:[
 "**Adjektive** beschreiben **Nomen** (*a quick runner*), **Adverbien** beschreiben **Verben, Adjektive oder ganze Sätze** (*He runs quickly. It’s really cold.*).",
 {t:[["Regel","Beispiel"],["Adjektiv + **-ly**","quick → quickly, careful → carefully"],["-y → **-ily**","happy → happily, easy → easily"],["-le → **-ly**","terrible → terribly, simple → simply"],["-ic → **-ically**","fantastic → fantastically"]]},
 {t:[["Adjektiv","Adverb"],["good","**well**"],["fast","fast"],["hard","hard (*hardly* = kaum!)"],["late","late (*lately* = in letzter Zeit)"],["early","early"]], c:"Unregelmäßige Adverbien"},
 {m:"Nach **Verben der Sinneswahrnehmung und des Zustands** steht ein **Adjektiv**: *be, look, seem, sound, feel, smell, taste, become, get*: *She **looks happy**. The soup **tastes good**. I **feel bad**.*"},
 {w:"Adjektive auf -ly haben **kein** eigenes Adverb: *friendly, lovely, lonely, silly* → *in a friendly way*."}
], q:[
 ["„He drives very ___.“", ["carefully","careful","carefuly","care"], "beschreibt das Verb → Adverb."],
 ["„She speaks English ___.“", ["well","good","goodly","best"], "good → well."],
 ["„The cake smells ___.“", ["delicious","deliciously","delicioulsy","delicacy"], "smell + Adjektiv."],
 ["Was bedeutet „hardly“?", ["kaum","hart","schwer arbeitend","sehr"], "Achtung: hardly = kaum."],
 ["Adverb zu „happy“?", "=happily", "-y → -ily."],
 ["„She smiled at me in a ___ way.“", ["friendly","friendlily","friend","friendlyly"], "friendly hat kein -ly-Adverb."]
]},

{id:"en-comparison", g:"Adjektive und Adverbien", t:"Steigerung (Comparison)", s:"bigger, more interesting, the best · as … as", k:"comparison comparative superlative than as as", b:[
 {t:[["Adjektiv","Komparativ","Superlativ"],["einsilbig: small","small**er**","the small**est**"],["auf -e: nice","nice**r**","the nice**st**"],["kurzer Vokal + Konsonant: big","bi**gg**er","the bi**gg**est"],["auf -y: happy","happ**ier**","the happ**iest**"],["mehrsilbig: interesting","**more** interesting","the **most** interesting"]]},
 {t:[["Adjektiv","Komparativ","Superlativ"],["good","better","the best"],["bad","worse","the worst"],["much / many","more","the most"],["little","less","the least"],["far","further / farther","the furthest / farthest"]], c:"Unregelmäßig"},
 {h:"Vergleiche"},
 {l:["**than** = als: *Tom is taller **than** me.*","**as … as** = so … wie: *She is **as** tall **as** her brother.* / *not as … as* = nicht so … wie","**the … the** = je … desto: ***The more** you practise, **the better** you get.*","**more and more** / **bigger and bigger** = immer mehr / immer größer"]},
 {w:"Deutsches „als“ beim Vergleich = **than**, nicht *as*: *He is older **than** me.*"},
 "Adverbien steigert man mit *more / most*: *more carefully, most quickly* – außer *fast, hard, early, well* (*better, best*)."
], q:[
 ["Komparativ von „big“?", ["bigger","biger","more big","biggest"], "Konsonant verdoppeln."],
 ["Superlativ von „good“?", ["the best","the goodest","the better","the most good"], "good – better – best."],
 ["„This book is ___ than that one.“", ["more interesting","interestinger","most interesting","as interesting"], "mehrsilbig → more."],
 ["„She is taller ___ her sister.“", ["than","as","then","like"], "als = than."],
 ["„Je eher, desto besser.“", ["The sooner, the better.","More sooner, more better.","As soon, as good.","The soon, the good."], "the … the …"],
 ["Komparativ von „bad“?", "=worse", "bad – worse – worst."]
]},

{id:"en-prepositions", g:"Präpositionen und Bindewörter", t:"Präpositionen der Zeit und des Ortes", s:"at 5 o’clock, on Monday, in May · since, for, ago, by, until", k:"prepositions at on in time place since for ago", b:[
 {t:[["","Zeit","Beispiele"],["at","Uhrzeit, Feiertage, feste Ausdrücke","at 6 o’clock, at Christmas, at the weekend (BE), at night, at the moment"],["on","Tage, Datum","on Monday, on 3rd May, on my birthday, on Friday evening"],["in","Monate, Jahre, Jahreszeiten, Tageszeiten, Zeiträume","in May, in 2025, in summer, in the morning, in two weeks"]]},
 {t:[["","Ort","Beispiele"],["at","Punkt, Adresse, Veranstaltung","at the bus stop, at school, at home, at a party, at 12 Main Street"],["in","innerhalb, Städte, Länder","in the room, in London, in Germany, in the car, in bed"],["on","auf einer Fläche, Stockwerk, Verkehrsmittel","on the table, on the wall, on the second floor, on the bus, on the left"]]},
 {h:"Weitere Zeitpräpositionen"},
 {t:[["Präposition","Bedeutung","Beispiel"],["since","seit (Zeitpunkt)","since 2010"],["for","seit / für (Zeitraum)","for three years"],["ago","vor (nachgestellt!)","two days ago"],["by","bis spätestens","by Friday"],["until / till","bis (andauernd)","wait until 5"],["during","während (+ Nomen)","during the lesson"],["while","während (+ Satz)","while I was reading"]]},
 {m:"Ohne Präposition: *this/next/last/every* + Zeit: *next week, last Monday, every day* (nicht: *on next Monday*)."}
], q:[
 ["„___ Monday“", ["on","at","in","–"], "Tage → on."],
 ["„___ 7 o’clock“", ["at","on","in","by"], "Uhrzeit → at."],
 ["„___ 2020“", ["in","on","at","since the"], "Jahr → in."],
 ["„I saw him three days ___.“", ["ago","before ago","since","for"], "vor → ago, nachgestellt."],
 ["„Please finish it ___ Friday.“ (bis spätestens)", ["by","until","since","during"], "bis spätestens → by."],
 ["„We met ___ the holidays.“ (während)", "=during", "während + Nomen → during."]
]},

{id:"en-linking", g:"Präpositionen und Bindewörter", t:"Bindewörter und Linking Words", s:"although, however, because of, despite, so that …", k:"conjunctions linking words although however despite because", b:[
 {t:[["Funktion","+ Satz","+ Nomen / -ing","am Satzanfang (mit Komma)"],["Grund","because, as, since","because of, due to",""],["Gegensatz","although, even though, while, whereas","despite, in spite of","However, … / Nevertheless, …"],["Folge","so, so that","","Therefore, … / As a result, …"],["Zusatz","and","as well as","In addition, … / Moreover, … / Furthermore, …"],["Zweck","so that","in order to + Grundform",""],["Beispiel","","such as, like","For example, … / For instance, …"],["Abschluss","","","In conclusion, … / All in all, … / To sum up, …"]]},
 {ex:[["**Although** it was raining, we went out.","Obwohl es regnete, gingen wir hinaus."],["**Despite** the rain, we went out.","Trotz des Regens gingen wir hinaus."],["It was raining. **However**, we went out.","Es regnete. Trotzdem gingen wir hinaus."]]},
 {w:"*because* + Satz, *because of* + Nomen: *because it rained* / *because of the rain*. *despite* **ohne** *of*: *despite the rain* (nicht: *despite of*)."},
 {tip:"Gute Linking Words machen jeden Text (Comment, Summary, E-Mail) besser – verwende jedes nur einmal und wechsle ab."}
], q:[
 ["„___ the bad weather, we had fun.“", ["Despite","Although","However","Because"], "+ Nomen → despite."],
 ["„___ it was late, he kept working.“", ["Although","Despite","In spite of","However,"], "+ Satz → although."],
 ["„We stayed inside ___ the rain.“", ["because of","because","although","so that"], "+ Nomen → because of."],
 ["Welches Wort leitet eine Folge ein?", ["Therefore","Although","Despite","Whereas"], "therefore = deshalb."],
 ["„She studied hard ___ pass the exam.“ (um … zu)", "=in order to|to", "Zweck."]
]},

{id:"en-false-friends", g:"Wortschatz", t:"Falsche Freunde (False Friends)", s:"become ≠ bekommen, chef ≠ Chef, gift ≠ Gift …", k:"false friends falsche freunde", b:[
 "Diese Wörter sehen deutsch aus, bedeuten aber etwas anderes:",
 {t:[["Englisch","bedeutet","deutsch … heißt"],["become","werden","bekommen = get, receive"],["chef","Koch, Köchin","Chef = boss"],["gift","Geschenk","Gift = poison"],["handy","praktisch, nützlich","Handy = mobile phone"],["also","auch","also = so, therefore"],["actual / actually","tatsächlich, eigentlich","aktuell = current, up to date"],["eventually","schließlich, endlich","eventuell = possibly, perhaps"],["sensible","vernünftig","sensibel = sensitive"],["sympathetic","mitfühlend","sympathisch = nice, likeable"],["brave","mutig, tapfer","brav = good, well-behaved"],["fast","schnell","fast (beinahe) = almost"],["map","Landkarte, Stadtplan","Mappe = folder"],["meaning","Bedeutung","Meinung = opinion"],["oversee","beaufsichtigen","übersehen = overlook"],["undertaker","Bestatter","Unternehmer = entrepreneur"],["who","wer","wo = where"],["will","wird / will (Zukunft)","ich will = I want"],["bald","glatzköpfig","bald = soon"],["art","Kunst","Art = kind, type"],["chips (BE)","Pommes frites","Chips = crisps (BE)"],["note","Notiz; Geldschein","Note (Schule) = mark, grade"]]},
 {tip:"Mach dir eine eigene Liste mit falschen Freunden aus deinen Lektionen – und schreib sie als Eselsbrücke auf deine Karteikarten!"}
], q:[
 ["„I became a present.“ ist falsch. Richtig:", ["I got a present.","I become a present.","I becomed a present.","I was a present."], "bekommen = get."],
 ["Was heißt „gift“?", ["Geschenk","Gift","Gabe für Kranke","Mitgift"], "Gift = poison."],
 ["Was heißt „Handy“ auf Englisch?", ["mobile phone","handy","hand phone","cellular"], "handy = praktisch."],
 ["„eventually“ bedeutet …", ["schließlich","eventuell","vielleicht","sofort"], "eventuell = possibly."],
 ["„Sie ist sehr sympathisch.“", ["She is very nice.","She is very sympathetic.","She is very sensible.","She is very symphatic."], "sympathisch = nice, likeable."],
 ["„Note“ in der Schule heißt …", ["mark / grade","note","notice","sign"], "a good mark."]
]},

{id:"en-phrasal", g:"Wortschatz", t:"Phrasal Verbs", s:"get up, look after, give up, put on …", k:"phrasal verbs partikelverben", b:[
 "Phrasal Verbs bestehen aus einem **Verb + Partikel** (*up, on, off, out, after …*). Die Bedeutung ist oft ganz anders als die des einzelnen Verbs.",
 {t:[["Phrasal Verb","Bedeutung"],["get up","aufstehen"],["wake up","aufwachen"],["look after","sich kümmern um"],["look for","suchen"],["look forward to","sich freuen auf"],["look up","nachschlagen"],["give up","aufgeben"],["put on / take off","anziehen / ausziehen; (Flugzeug) starten"],["turn on / turn off","einschalten / ausschalten"],["find out","herausfinden"],["go on","weitermachen; passieren"],["get on (with)","einsteigen; (gut) auskommen mit"],["pick up","aufheben; abholen"],["run out of","ausgehen (Vorrat)"],["set off","aufbrechen"],["take part in","teilnehmen an"],["fill in","ausfüllen"],["break down","kaputtgehen, zusammenbrechen"],["carry on","weitermachen"],["grow up","aufwachsen"]]},
 {m:"Bei vielen Phrasal Verbs kann das Objekt **zwischen** Verb und Partikel stehen: *Put **your coat** on. / Put on your coat.* Ist das Objekt ein **Pronomen**, muss es dazwischen: *Put **it** on.* (nicht: *Put on it.*)"}
], q:[
 ["„look after“ heißt …", ["sich kümmern um","nachsehen","suchen","sich umsehen"], "look after the kids."],
 ["„give up“ heißt …", ["aufgeben","aufheben","hochgeben","ausgeben"], "Don’t give up!"],
 ["Welcher Satz ist richtig?", ["Turn it off.","Turn off it.","Turn of it.","It turn off."], "Pronomen dazwischen."],
 ["„We’ve run out of milk.“ bedeutet …", ["Die Milch ist alle.","Wir sind mit der Milch gelaufen.","Wir haben Milch verschüttet.","Wir kaufen Milch."], "run out of = ausgehen."],
 ["„aufstehen“ heißt …", "=get up", "get up."]
]},

{id:"en-numbers", g:"Wortschatz", t:"Zahlen, Datum und Uhrzeit", s:"first, second · 3rd May · quarter past ten", k:"numbers dates time ordinal", b:[
 {t:[["Zahl","Ordnungszahl"],["1 one","1st first"],["2 two","2nd second"],["3 three","3rd third"],["5 five","5th fifth"],["9 nine","9th ninth"],["12 twelve","12th twelfth"],["20 twenty","20th twentieth"],["21 twenty-one","21st twenty-first"]]},
 {l:["Große Zahlen: *1,000* (Komma statt Punkt!) = one thousand, *2.5* (Punkt statt Komma) = two point five.","*a hundred / one hundred*, *three hundred* (ohne -s!), aber *hundreds of people*.","Jahreszahlen: *1999* = nineteen ninety-nine, *2025* = twenty twenty-five, *2005* = two thousand and five."]},
 {h:"Datum"},
 "Geschrieben: *3rd May 2025* (BE) oder *May 3, 2025* (AE). Gesprochen: *the third of May* / *May the third*.",
 {h:"Uhrzeit"},
 {t:[["Uhrzeit","sagen"],["10:00","ten o’clock"],["10:15","(a) quarter past ten"],["10:30","half past ten (≠ deutsch „halb zehn“!)"],["10:45","(a) quarter to eleven"],["10:20","twenty past ten"],["10:50","ten to eleven"]]},
 {w:"„halb zehn“ (9:30) = **half past nine**! Und *a.m.* = vormittags, *p.m.* = nachmittags/abends."}
], q:[
 ["„halb zehn“ (9:30) heißt …", ["half past nine","half past ten","half nine o’clock","half to ten"], "Achtung: half past nine."],
 ["Ordnungszahl zu 3?", ["third","threeth","thirdth","three"], "3rd = third."],
 ["Wie liest man „2.5“?", ["two point five","two comma five","two and five","twenty-five"], "Dezimalpunkt."],
 ["„quarter to eleven“ ist …", ["10:45","11:15","10:15","11:45"], "Viertel vor elf."],
 ["Ordnungszahl zu 12?", "=twelfth", "12th."]
]},

{id:"en-writing", g:"Schreiben", t:"Texte schreiben: Comment, Summary, E-Mail", s:"Aufbau und nützliche Wendungen", k:"writing summary comment email letter phrases", b:[
 {h:"Summary (Zusammenfassung)"},
 {l:["Einleitung: Titel, Autor, Textart, Thema: *The article “…” by …, published in …, deals with …*","Nur das **Wichtigste**, in **eigenen Worten**, im **Simple Present**.","**Keine** Zitate, **keine** eigene Meinung, keine wörtliche Rede."]},
 {h:"Comment (Stellungnahme)"},
 {l:["Einleitung: Thema nennen, Interesse wecken.","Hauptteil: Argumente **dafür und dagegen**, jeweils mit Beispiel; das stärkste Argument zuletzt.","Schluss: eigene Meinung, Zusammenfassung: *In conclusion, I believe that …*"]},
 {t:[["Zweck","Wendungen"],["Meinung","In my opinion, … / I think / believe that … / From my point of view, …"],["Argumente ordnen","First of all, … / Secondly, … / Another point is … / Finally, …"],["Gegenargument","On the other hand, … / However, … / Some people claim that …"],["Beispiel","For example, … / For instance, … / such as …"],["Schluss","To sum up, … / All in all, … / In conclusion, …"]]},
 {h:"E-Mail / Brief"},
 {t:[["","informell","formell"],["Anrede","Hi Tom, / Dear Tom,","Dear Sir or Madam, / Dear Mr Smith,"],["Einstieg","Thanks for your email.","I am writing to enquire about …"],["Schluss","Write soon! / Love, / Best wishes,","I look forward to hearing from you. Yours faithfully, (Name unbekannt) / Yours sincerely, (Name bekannt)"]]},
 {m:"In formellen Texten **keine Kurzformen** (*I am* statt *I’m*) und keine Umgangssprache."}
], q:[
 ["In welcher Zeit schreibt man eine Summary?", ["Simple Present","Simple Past","Present Perfect","Future"], "Summary im Simple Present."],
 ["Gehört die eigene Meinung in eine Summary?", ["Nein","Ja, am Ende","Ja, am Anfang","Nur bei Sachtexten"], "Summary = neutral."],
 ["Formeller Briefschluss, wenn du den Namen kennst?", ["Yours sincerely,","Yours faithfully,","Love,","Cheers,"], "Name bekannt → sincerely."],
 ["Welche Wendung leitet ein Gegenargument ein?", ["On the other hand, …","For example, …","First of all, …","To sum up, …"], "Gegenargument."],
 ["Was gehört NICHT in einen formellen Brief?", ["Kurzformen wie „I’m“","Dear Sir or Madam","I look forward to hearing from you.","Yours faithfully"], "keine Kurzformen."]
]}
);

(function(){ const grp = a=>{ const o = []; a.forEach(c=>{ if(!o.includes(c.g)) o.push(c.g); }); return o.flatMap(g=>a.filter(c=>c.g===g)); }; GRAM_LA = grp(GRAM_LA); GRAM_EN = grp(GRAM_EN); })();
window.GRAM = {la:GRAM_LA, en:GRAM_EN};
