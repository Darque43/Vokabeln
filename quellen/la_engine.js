/* ================= Latein: Formen bilden =================
   Aus einer Vokabel („vocāre, vocō, vocāvī“, „lēgātus, lēgātī m“, „bonus, bona, bonum“) alle Formen mit Längen bilden.
   parse(fw) → Lexem oder null, forms(lex) → {Schlüssel: [Form, Nebenformen…]} */
const LAT = (()=>{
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
          "konj.praes.act":"eam eās eat eāmus eātis eant", "konj.impf.act":"īrem īrēs īret īrēmus īrētis īrent", imp:"ī īte", inf:"īre", ppa:"iēns euntis", ger:"eundī" },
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
    if(dep || irr==="fieri"){ if(pfw[0] && /us$/.test(plain(pfw[0]))) ppp = cut(pfw[0], 2); }
    else {
      if(pfw[0] && /i$/.test(plain(pfw[0]))) perf = cut(pfw[0], 1);
      if(sup && /um$/.test(plain(sup))) ppp = cut(sup, 2);
      else if(sup && /us$/.test(plain(sup))) ppp = cut(sup, 2);
      else if(perf && cls==="a" && /av$/.test(plain(perf))) ppp = cut(perf, 2)+"āt";            // vocāvī → vocātum
      else if(perf && cls==="i" && /iv$/.test(plain(perf))) ppp = cut(perf, 2)+"īt";            // audīvī → audītum
    }
    if(irr==="esse" && !perf && !pre) perf = "fu";
    const lex = {pos:"verb", fw:extra.fw, inf, p1, cls, base, dep, irr, pre, pre1, perf, ppp};
    lex.noPass = dep || ["esse","posse","ire","velle","nolle","malle","fieri"].includes(irr) || INTRANS.has(plain(inf)) || (irr==="ire");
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
        const short = /(dic|duc)ere$/.test(pi) || pi==="facere";                           // dīc!, dūc!, fac! (auch addūc!)
        add("imp.2s", short ? b : b+a); add("imp.2p", b+c);
        add("inf.praes.act", b+T.inf); if(!x.noPass) add("inf.praes.pass", b+T.infp);
      }
      const [n, g] = sp(T.ppa); add("ppa", b+n, [b+g]);
      add("ger", b+T.ger);
      if(!x.noPass || x.dep) add("gerv", b+T.gerv);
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
      const S = x.ppp, voice = (x.dep || x.irr==="fieri") ? "act" : "pass";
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
    u:  {s:"us ūs uī um ū", p:"ūs uum ibus ūs ibus"},
    un: {s:"ū ūs ū ū ū", p:"ua uum ibus ua ibus"},
    e:  {s:"ēs eī eī em ē", p:"ēs ērum ēbus ēs ēbus"},
    ev: {s:"ēs ēī ēī em ē", p:"ēs ērum ēbus ēs ēbus"}
  };
  const DEKL_NAME = {a:"a-Deklination", o:"o-Deklination", oer:"o-Deklination", on:"o-Deklination", k:"3. Deklination", ki:"3. Deklination (i-Stamm)", kn:"3. Deklination", kni:"3. Deklination (i-Stamm)", u:"u-Deklination", un:"u-Deklination", e:"e-Deklination", ev:"e-Deklination"};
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
      if(g==="n") return /(e|al|ar)$/.test(n) && sylls(nom)<=sylls(gen) ? "kni" : "kn";
      const st = ge.slice(0, -2);
      if(UM_PL.has(n)) return "k";
      if(/(is|es)$/.test(n) && sylls(nom)===sylls(gen)) return "ki";                    // gleichsilbig: cīvis, nūbēs
      if(/[^aeiou][^aeiourl]$/.test(st) && !/(qu|gu)$/.test(st)) return "ki";            // zwei Konsonanten: urbs, mōns, nox
      return "k";
    }
    return null;
  }
  function parseNoun(parts, g, pl, extra){
    const nom = parts[0], gen = parts[1];
    if(!nom || !gen || /\s/.test(nom) || /\s/.test(gen)) return null;
    const key = plain(nom);
    if(IRR_N[key]) return {pos:"noun", fw:extra.fw, nom, gen, g:g||IRR_N[key].g, irrN:key, pl:false, dekl:IRR_N[key].d};
    const cls = nounCls(nom, gen, g, pl); if(!cls) return null;
    let stem;
    if(pl){ const ge = plain(gen); const k = ge.endsWith("ium") ? 3 : ge.endsWith("uum") ? 3 : ge.endsWith("arum")||ge.endsWith("orum")||ge.endsWith("erum") ? 4 : 2; stem = cut(gen, k); }
    else if(cls==="a") stem = cut(gen, 2);
    else if(cls==="o"||cls==="on"||cls==="oer") stem = cut(gen, 1);
    else if(cls==="u") stem = cut(nom, 2);
    else if(cls==="un") stem = cut(nom, 1);
    else if(cls==="e"||cls==="ev") stem = cut(gen, 2);
    else stem = cut(gen, 2);
    if(!g){ g = cls==="a"||cls==="e"||cls==="ev" ? "f" : cls==="on"||cls==="kn"||cls==="kni"||cls==="un" ? "n" : cls==="o"||cls==="oer"||cls==="u" ? "m" : ""; }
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
    if(!x.pl) C.forEach((c, i)=>{ F[c+".s"] = [s[i]==="-" ? (c==="akk" && /^(kn|kni)$/.test(x.cls) ? x.nom : x.nom) : st+s[i]]; });
    if(!x.pl && /^(kn|kni)$/.test(x.cls)) F["akk.s"] = [x.nom];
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
    const st = x.stem, cons = x.cons;
    const nomS = {m:x.m, f:x.typ==="3e" ? x.m : x.f, n:x.typ==="3e" ? x.m : x.n};
    G3.forEach(g=>{
      set("nom.s."+g, nomS[g]); set("gen.s."+g, st+"is"); set("dat.s."+g, st+"ī");
      set("akk.s."+g, g==="n" ? nomS.n : st+"em"); set("abl.s."+g, st+(cons ? "e" : "ī"));
      set("nom.p."+g, g==="n" ? st+(cons ? "a" : "ia") : st+"ēs"); set("gen.p."+g, st+(cons ? "um" : "ium"));
      set("dat.p."+g, st+"ibus"); set("akk.p."+g, g==="n" ? st+(cons ? "a" : "ia") : st+"ēs", g==="n" ? [] : [st+"īs"]); set("abl.p."+g, st+"ibus");
    });
    G3.forEach(g=>{ set("vok.s."+g, nomS[g]); set("vok.p."+g, F["nom.p."+g][0]); });
    compare(F, x, st, /er$/.test(plain(x.m)) ? x.m : "");
    return F;
  }
  // Steigerung und Adverb (nur Nominativ m/f/n)
  const IRR_CMP = {bonus:["melior","melius","optimus","bene"], malus:["peior","peius","pessimus","male"], magnus:["maior","maius","maximus","magnopere"],
                   parvus:["minor","minus","minimus","paulum"], multus:["–","plūs","plūrimus","multum"], facilis:["facilior","facilius","facillimus","facile"]};
  const ILLIMUS = /^(facilis|difficilis|similis|dissimilis|humilis|gracilis)$/;
  function compare(F, x, st, erM){
    const pm = plain(x.m), I = IRR_CMP[pm];
    const sup = I ? I[2] : erM ? erM+"rimus" : ILLIMUS.test(pm) ? cut(x.m, 2)+"limus" : st+"issimus";
    if(!I || I[0]!=="–") F["komp"] = [I ? I[0] : st+"ior", I ? I[1] : st+"ius"]; else F["komp"] = [I[1]];
    F["sup"] = [sup, cut(sup, 2)+"a", cut(sup, 2)+"um"];
    F["adv"] = [I ? I[3] : x.typ==="ao" ? st+"ē" : /nt$/.test(plain(st)) ? st+"er" : st+"iter"];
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
