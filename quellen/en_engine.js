/* ================= Englisch: unregelmäßige Verben (die 50 wichtigsten zuerst) ================= */
const EN_IRR = [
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
["swell","swelled","swollen/swelled","anschwellen"],["tread","trod","trodden","treten"],["undertake","undertook","undertaken","unternehmen"],["wake up","woke up","woken up","aufwachen"]
];

/* ================= Englisch: Zeitformen bilden ================= */
const EN_T = (()=>{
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
