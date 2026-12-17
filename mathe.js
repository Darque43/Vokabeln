// Mathe: Rechen-Engine mit Lösungsweg, Themen mit Erklärungen und Aufgaben, Formelsammlung.
// Wird erst geladen, wenn man „Mathe“ öffnet. Alles wird auf dem Gerät gerechnet.
var MATHE = (function(){
"use strict";

/* ========================================================================
   1. Zahlen: exakte Brüche {n, d} oder Näherung {f}
   ======================================================================== */
const BIG = 1e15;
function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
function lcm(a, b){ return a && b ? Math.abs(a / gcd(a, b) * b) : 0; }
function Q(n, d){
  if(d === undefined) d = 1;
  if(typeof n !== "number" || typeof d !== "number" || !isFinite(n) || !isFinite(d) || d === 0) return {f:NaN};
  if(!Number.isInteger(n) || !Number.isInteger(d)) return fromFloat(n / d);
  if(d < 0){ n = -n; d = -d; }
  const g = gcd(n, d) || 1; n /= g; d /= g;
  if(Math.abs(n) > BIG || d > BIG) return {f:n / d};
  return {n:n || 0, d};
}
// kurze Kommazahl → exakter Bruch (0,125 → 1/8), sonst Näherung
function fromFloat(x){
  if(typeof x !== "number" || !isFinite(x)) return {f:NaN};
  for(let k = 0, p = 1; k <= 9; k++, p *= 10){
    const r = Math.round(x * p);
    if(Math.abs(r - x * p) < 1e-9 && Math.abs(r) < BIG) return Q(r, p);
  }
  return {f:x};
}
const isF = a => a.f !== undefined;
const val = a => isF(a) ? a.f : a.n / a.d;
const isZero = a => isF(a) ? Math.abs(a.f) < 1e-12 : a.n === 0;
const isInt = a => !isF(a) && a.d === 1;
const isOne = a => !isF(a) && a.n === 1 && a.d === 1;
const sgn = a => Math.sign(val(a));
function qneg(a){ return isF(a) ? {f:-a.f} : {n:(-a.n) || 0, d:a.d}; }
function qadd(a, b){ if(isF(a) || isF(b)) return {f:val(a) + val(b)}; const l = lcm(a.d, b.d); return Q(a.n * (l / a.d) + b.n * (l / b.d), l); }
function qsub(a, b){ return qadd(a, qneg(b)); }
function qmul(a, b){
  if(isF(a) || isF(b)) return {f:val(a) * val(b)};
  const g1 = gcd(a.n, b.d) || 1, g2 = gcd(b.n, a.d) || 1;
  return Q((a.n / g1) * (b.n / g2), (a.d / g2) * (b.d / g1));
}
function qinv(a){ return isF(a) ? {f:1 / a.f} : a.n === 0 ? {f:NaN} : Q(a.d * Math.sign(a.n), Math.abs(a.n)); }
function qdiv(a, b){ if(isZero(b)) return {f:NaN}; return qmul(a, qinv(b)); }
function qeq(a, b){ if(isF(a) || isF(b)) return Math.abs(val(a) - val(b)) <= 1e-9 * Math.max(1, Math.abs(val(a)), Math.abs(val(b))); return a.n === b.n && a.d === b.d; }
function qcmp(a, b){ const x = val(a), y = val(b); return qeq(a, b) ? 0 : x < y ? -1 : 1; }
function qabs(a){ return sgn(a) < 0 ? qneg(a) : a; }
// ganzzahlige Wurzel, falls exakt
function isqrt(n){ if(n < 0) return null; const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; }
function qsqrt(a){
  if(sgn(a) < 0) return {f:NaN};
  if(!isF(a)){ const p = isqrt(a.n), q = isqrt(a.d); if(p !== null && q !== null) return Q(p, q); }
  return {f:Math.sqrt(val(a))};
}
function qpow(a, e){
  // e: Q
  if(isInt(e) && Math.abs(e.n) <= 64){
    let k = Math.abs(e.n), r = Q(1), b = a;
    if(isF(a)) return {f:Math.pow(a.f, e.n)};
    while(k){ if(k & 1) r = qmul(r, b); b = qmul(b, b); k >>= 1; if(isF(r) && !isFinite(r.f)) break; }
    return e.n < 0 ? qinv(r) : r;
  }
  if(!isF(e) && !isF(a) && e.d <= 4 && sgn(a) >= 0){
    // a^(p/q): exakte q-te Wurzel?
    const root = (x, q)=>{ const r = Math.round(Math.pow(x, 1 / q)); return Math.pow(r, q) === x ? r : null; };
    const rn = root(a.n, e.d), rd = root(a.d, e.d);
    if(rn !== null && rd !== null) return qpow(Q(rn, rd), Q(e.n));
  }
  const x = Math.pow(val(a), val(e));
  return isFinite(x) ? fromFloat(x) : {f:NaN};
}
// abbrechende Dezimalzahl? (Nenner nur aus 2 und 5)
function terminates(a){ if(isF(a)) return false; let d = a.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; }

// Zahl als Text: 3,5 · −2 · 1/3 (Bruch) · 0,333… (Näherung)
function fmtFloat(x, dec){
  if(!isFinite(x)) return "?";
  if(dec === undefined) dec = 4;
  let r = Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec);
  if(Object.is(r, -0) || Math.abs(r) < 1e-12) r = 0;
  let s = String(r);
  if(/e/.test(s)) s = r.toFixed(dec).replace(/\.?0+$/, "");
  return s.replace("-", "−").replace(".", ",");
}
function qText(a, o){
  o = o || {};
  if(isF(a)) return fmtFloat(a.f, o.digits === undefined ? 4 : o.digits);
  if(a.d === 1) return String(a.n).replace("-", "−");
  if(o.dec && terminates(a)) return fmtFloat(a.n / a.d, 9);
  return (a.n < 0 ? "−" : "") + Math.abs(a.n) + "/" + a.d;
}

/* ========================================================================
   2. Ausdrücke lesen (Parser)
   Knoten: n (Zahl), fr (Bruch), v (Variable), c (π, e), + - * / ^ ±, neg, p (Klammer),
           f (Funktion), pct (%), deg (°), abs (Betrag), fac (!)
   ======================================================================== */
const FUNCS = {sqrt:"sqrt", wurzel:"sqrt", sin:"sin", cos:"cos", tan:"tan", ln:"ln", log:"log", lg:"lg", abs:"abs", exp:"exp", ggt:"ggT", kgv:"kgV", arcsin:"asin", arccos:"acos", arctan:"atan", asin:"asin", acos:"acos", atan:"atan"};
const GREEK = "αβγδεφωλμσ";
const SUP = {"⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9","⁻":"-"};
const SUB = {"₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9"};
const UNITS = ["mm³","cm³","dm³","km³","m³","mm²","cm²","dm²","km²","m²","mm","cm","dm","km","ml","hl","mg","kg","ha","min","m","l","g","t","a","h","s","d","€","ct"];
function normalize(s){
  s = String(s || "");
  s = s.replace(/[−–—‒]/g, "-").replace(/[·⋅×∙•]/g, "*").replace(/÷/g, ":").replace(/[„“”]/g, "\"")
    .replace(/\u00a0|\u2009|\u202f/g, " ").replace(/π/g, "π").replace(/≦/g, "≤").replace(/≧/g, "≥");
  // hochgestellte Zahlen: x² → x^2, x⁻¹ → x^(-1)
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m=>{ const t = [...m].map(c=>SUP[c]).join(""); return t.length > 1 ? "^(" + t + ")" : "^" + t; });
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, m=>"_" + [...m].map(c=>SUB[c]).join(""));
  s = s.replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/!=/g, "≠");
  return s;
}
function tokenize(s, o){
  o = o || {};
  s = normalize(s);
  const T = []; let i = 0;
  const isD = c => c >= "0" && c <= "9";
  while(i < s.length){
    const c = s[i];
    if(c === " " || c === "\t" || c === "\n"){ i++; continue; }
    // Zahl: 3 · 3,5 · 3.5 · ,5
    if(isD(c) || ((c === "," || c === ".") && isD(s[i + 1] || "") && !(T.length && T[T.length - 1].t === "num"))){
      let j = i, txt = "";
      while(j < s.length && isD(s[j])) txt += s[j++];
      let dec = false;
      if((s[j] === "," || s[j] === ".") && isD(s[j + 1] || "") && !o.commaSep){
        // „3,5“ ist eine Kommazahl, „3, 5“ (mit Leerzeichen) eine Aufzählung
        dec = true; txt += "."; j++;
        while(j < s.length && isD(s[j])) txt += s[j++];
      }
      if(txt[0] === ".") txt = "0" + txt;
      // Tausenderpunkte wie 1.000.000: nur, wenn genau Dreiergruppen folgen
      T.push({t:"num", v:txt, dec});
      i = j; continue;
    }
    if(/\p{L}/u.test(c) && c !== "π"){
      let j = i, w = "";
      while(j < s.length && /[\p{L}]/u.test(s[j]) && s[j] !== "π") w += s[j++];
      // Index: x_1, x_12, a_n
      let sub = "";
      if(s[j] === "_"){ j++; if(s[j] === "("){ j++; while(j < s.length && s[j] !== ")") sub += s[j++]; j++; } else while(j < s.length && /[0-9A-Za-z]/.test(s[j])) { sub += s[j++]; if(!isD(s[j - 1])) break; } }
      const lw = w.toLowerCase();
      if(o.units){
        // Einheit direkt nach einer Zahl (Anzeige): „5 cm“, „3 m²“
        const prev = T[T.length - 1];
        let u = null;
        for(const U of UNITS){ if(s.startsWith(U, i) && !/[\p{L}]/u.test(s[i + U.length] || "")) { u = U; break; } }
        if(u && prev && s[i - 1] === " " && (prev.t === "num" || (prev.t === "op" && prev.v === ")"))){ T.push({t:"unit", v:u}); i += u.length; continue; }
      }
      if(FUNCS[lw] && !sub){ T.push({t:"fn", v:FUNCS[lw]}); i = j; continue; }
      if(lw === "pi"){ T.push({t:"const", v:"π"}); i = j; continue; }
      // Wörter wie „ab“ = a·b, aber Funktionsnamen am Wortanfang erkennen („sinx“ = sin x)
      let k = 0;
      while(k < w.length){
        let hit = null;
        for(const f of Object.keys(FUNCS)) if(w.toLowerCase().startsWith(f, k) && f.length > 1){ if(!hit || f.length > hit.length) hit = f; }
        if(hit){ T.push({t:"fn", v:FUNCS[hit]}); k += hit.length; continue; }
        const last = k === w.length - 1;
        T.push({t:"var", v:w[k], sub:last ? sub : ""});
        k++;
      }
      i = j; continue;
    }
    if(c === "π"){ T.push({t:"const", v:"π"}); i++; continue; }
    if(c === "√" || c === "∛"){ T.push({t:"fn", v:c === "√" ? "sqrt" : "cbrt"}); i++; continue; }
    if("+-*/:^()[]{}|%°!±=<>≤≥≠≈,;'".includes(c)){ T.push({t:"op", v:c}); i++; continue; }
    if(c === "∞"){ T.push({t:"const", v:"∞"}); i++; continue; }
    throw new Error("Unbekanntes Zeichen „" + c + "“");
  }
  return T;
}
const N = (v, dec) => ({k:"n", v:typeof v === "object" ? v : Q(v), dec:!!dec});
const FR = (n, d) => ({k:"fr", n, d});
const V = (n, sub) => ({k:"v", n, sub:sub || ""});
const B = (k, l, r, x) => Object.assign({k, l, r}, x || {});
const NEG = a => ({k:"neg", a});
const P = a => ({k:"p", a});
const F = (f, a) => ({k:"f", f, a});
function parseTokens(T, o){
  o = o || {};
  let i = 0;
  const peek = () => T[i], next = () => T[i++];
  const isOp = (t, v) => t && t.t === "op" && (v === undefined || t.v === v);
  const fail = m => { throw new Error(m || "Der Ausdruck ist unvollständig."); };
  function expr(){
    let n = term();
    for(;;){
      const t = peek();
      if(isOp(t, "+") || isOp(t, "-") || isOp(t, "±")){ next(); n = B(t.v, n, term()); }
      else break;
    }
    return n;
  }
  const startsAtom = t => t && (t.t === "num" || t.t === "var" || t.t === "const" || t.t === "fn" || isOp(t, "(") || isOp(t, "[") || (isOp(t, "|") && o.absOk !== false));
  // 3/4 aus zwei ganzen Zahlen ist ein Bruch und bindet stärker als mal/geteilt: 2/3 · 9/4
  function frac(n){
    const t = peek(), u = T[i + 1], w = T[i + 2];
    if(n.k === "n" && !n.dec && isInt(n.v) && isOp(t, "/") && u && u.t === "num" && !/\./.test(u.v) && +u.v > 0 && !(w && w.t === "op" && w.v === "^")){
      next(); next(); return FR(n.v.n, +u.v);
    }
    return n;
  }
  function term(){
    let n = frac(unary());
    for(;;){
      const t = peek();
      if(isOp(t, "*")){ next(); n = B("*", n, frac(unary())); }
      else if(isOp(t, "/") || isOp(t, ":")){ next(); n = B("/", n, t.v === ":" ? frac(unary()) : unary(), t.v === ":" ? {col:true} : null); }
      else if(startsAtom(t) && !(t.t === "num" && !o.numImplicit) && !(isOp(t, "|") && o.inAbs)){ n = B("*", n, power(), {imp:true}); }
      else break;
    }
    return n;
  }
  function unary(){
    const t = peek();
    if(isOp(t, "-")){ next(); const a = unary(); return a.k === "n" && !o.keepNeg ? Object.assign({}, a, {v:qneg(a.v), negLit:true}) : NEG(a); }
    if(isOp(t, "+")){ next(); return unary(); }
    return power();
  }
  function power(){
    let b = postfix();
    if(isOp(peek(), "^")){
      next();
      let e;
      if(isOp(peek(), "-")){ next(); const a = postfix(); e = a.k === "n" ? Object.assign({}, a, {v:qneg(a.v)}) : NEG(a); }
      else e = power();
      return B("^", b, e);
    }
    return b;
  }
  function postfix(){
    let a = atom();
    for(;;){
      const t = peek();
      if(isOp(t, "%")){ next(); a = {k:"pct", a}; }
      else if(isOp(t, "°")){ next(); a = {k:"deg", a}; }
      else if(isOp(t, "!")){ next(); a = {k:"fac", a}; }
      else if(isOp(t, "'")){ next(); a = {k:"prime", a}; }
      else if(t && t.t === "unit"){ next(); a = {k:"unit", a, u:t.v}; }
      else break;
    }
    return a;
  }
  function atom(){
    const t = next();
    if(!t) fail();
    if(t.t === "num"){ const v = fromFloat(parseFloat(t.v)); return {k:"n", v, dec:t.dec}; }
    if(t.t === "var") return V(t.v, t.sub);
    if(t.t === "const") return {k:"c", n:t.v};
    if(t.t === "fn"){
      if(t.v === "ggT" || t.v === "kgV"){
        if(!isOp(peek(), "(")) fail("Nach " + t.v + " gehört eine Klammer: " + t.v + "(12; 18)");
        next(); const args = [expr()];
        while(isOp(peek(), ";") || isOp(peek(), ",")){ next(); args.push(expr()); }
        if(!isOp(next(), ")")) fail("Klammer zu fehlt.");
        return {k:"f", f:t.v, args, a:args[0]};
      }
      if(isOp(peek(), "(")){ next(); const a = expr(); if(!isOp(next(), ")")) fail("Klammer zu fehlt."); return F(t.v, t.v === "sqrt" ? a : P(a)); }
      // √16, √x, sin x, √2x → √2 · x (nur das nächste Stück)
      const a = postfixNoImp();
      return F(t.v, a);
    }
    if(isOp(t, "(") || isOp(t, "[") || isOp(t, "{")){
      const close = t.v === "(" ? ")" : t.v === "[" ? "]" : "}";
      const a = expr();
      if(!isOp(next(), close)) fail("Klammer zu fehlt.");
      return {k:"p", a, sq:t.v === "["};
    }
    if(isOp(t, "|")){
      const save = o.inAbs; o.inAbs = true;
      const a = expr(); o.inAbs = save;
      if(!isOp(next(), "|")) fail("Betragsstrich fehlt.");
      return {k:"abs", a};
    }
    fail("Unerwartetes Zeichen „" + (t.v || "") + "“.");
  }
  function postfixNoImp(){
    let a = atom();
    if(isOp(peek(), "^")){ next(); const e = power(); a = B("^", a, e); }
    return a;
  }
  const r = expr();
  if(i < T.length) fail("Unerwartetes Zeichen „" + (T[i].v || "") + "“.");
  return r;
}
function parse(s, o){
  const T = tokenize(s, o);
  if(!T.length) throw new Error("Leer.");
  return parseTokens(T, o);
}
const RELS = ["=", "<", ">", "≤", "≥", "≠", "≈"];
// „3x + 5 = 2x − 7“ → {parts:[…], ops:["="]}
function parseRel(s, o){
  const T = tokenize(s, o), parts = [[]], ops = [];
  let depth = 0;
  T.forEach(t=>{
    if(t.t === "op" && "([{".includes(t.v)) depth++;
    if(t.t === "op" && ")]}".includes(t.v)) depth--;
    if(t.t === "op" && RELS.includes(t.v) && depth === 0){ ops.push(t.v); parts.push([]); }
    else parts[parts.length - 1].push(t);
  });
  if(parts.some(p=>!p.length)) throw new Error("Auf einer Seite fehlt etwas.");
  return {parts:parts.map(p=>parseTokens(p, o)), ops};
}

/* ========================================================================
   3. Darstellung: HTML (Brüche übereinander, Hochzahlen, Wurzelstrich) und Text
   ======================================================================== */
const esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;"}[c]));
const PREC = {"±":1, "+":1, "-":1, "*":2, "/":2, neg:2, "^":4};
function prec(n){
  if(n.k === "n") return sgn(n.v) < 0 ? 2 : 9;
  if(n.k === "fr") return n.n < 0 ? 2 : 9;
  if(n.k === "/" && !n.col) return 8;          // Bruchstrich gruppiert selbst
  return PREC[n.k] || 9;
}
const isNegLead = n => (n.k === "n" && sgn(n.v) < 0) || (n.k === "fr" && n.n < 0) || n.k === "neg" || ((n.k === "*" || (n.k === "/" && n.col)) && isNegLead(n.l));
const strip = n => n.k === "p" ? strip(n.a) : n;
function hasVar(n){
  if(!n || typeof n !== "object") return false;
  if(n.k === "v") return true;
  return ["l", "r", "a"].some(k=>n[k] && hasVar(n[k])) || (n.args || []).some(hasVar);
}
// Startet der Ausdruck mit einem Buchstaben, einer Klammer oder Wurzel? (dann ohne Malpunkt: 3x, 2(x+1), 3√2)
function leadKind(n){
  switch(n.k){
    case "v": case "c": return "L";
    case "f": return "L";
    case "p": case "abs": return "P";
    case "^": return leadKind(n.l);
    case "*": return leadKind(n.l);
    case "/": return n.col ? leadKind(n.l) : "F";
    case "n": return sgn(n.v) < 0 ? "-" : "D";
    case "fr": return n.n < 0 ? "-" : "F";
    case "neg": return "-";
    case "pct": case "deg": case "unit": return leadKind(n.a);
    default: return "?";
  }
}
function tailKind(n){
  switch(n.k){
    case "v": case "c": return "L";
    case "n": return "D";
    case "fr": return "F";
    case "p": case "abs": return "P";
    case "^": return "E";
    case "*": return tailKind(n.r);
    case "f": return "P";
    default: return "?";
  }
}
function omitDot(l, r, node){
  if(node && node.dot) return false;
  const a = tailKind(l), b = leadKind(r);
  if(b === "-" || b === "D") return false;              // 3 · 4, x · (−2)
  if(b === "L") return a === "D" || a === "F" || a === "L" || a === "P" || a === "E";   // 3x, ½x, ab, (a+b)x, x²y
  if(b === "P") return hasVar(l) || hasVar(r) || (node && node.imp && a !== "D");          // 2(x+1), (a+b)(a−b)
  return false;
}
function numHTML(v, dec){ return esc(qText(v, {dec})); }
function fracHTML(a, b){ return "<span class=\"mfr\"><span class=\"mnu\">" + a + "</span><span class=\"mde\">" + b + "</span></span>"; }
function html(n, o){
  o = o || {};
  const H = x => html(x, o);
  const wrap = (x, need) => need ? "<span class=\"mpa\">(</span>" + H(x) + "<span class=\"mpa\">)</span>" : H(x);
  switch(n.k){
    case "n": {
      const v = n.v;
      if(!isF(v) && v.d !== 1 && !(n.dec && terminates(v))){
        const s = v.n < 0 ? "−" : "";
        return s + fracHTML(String(Math.abs(v.n)), String(v.d));
      }
      return numHTML(v, n.dec || isF(v)).replace("−", "−");
    }
    case "fr": return (n.n < 0 ? "−" : "") + fracHTML(String(Math.abs(n.n)), String(n.d));
    case "v": return "<i>" + esc(n.n) + "</i>" + (n.sub ? "<sub>" + esc(n.sub) + "</sub>" : "");
    case "c": return n.n === "e" ? "<i>e</i>" : esc(n.n);
    case "p": return (n.sq ? "[" : "<span class=\"mpa\">(</span>") + H(n.a) + (n.sq ? "]" : "<span class=\"mpa\">)</span>");
    case "abs": return "|" + H(n.a) + "|";
    case "neg": return "−" + wrap(n.a, prec(n.a) <= 1 || isNegLead(n.a));
    case "pct": return H(n.a) + "&#8239;%";
    case "deg": return H(n.a) + "°";
    case "fac": return wrap(n.a, prec(n.a) < 9) + "!";
    case "prime": return H(n.a) + "′";
    case "unit": return H(n.a) + "&#8239;<span class=\"mu\">" + esc(n.u) + "</span>";
    case "f": {
      if(n.f === "sqrt") return "<span class=\"msq\">√<span class=\"msqa\">" + H(strip(n.a)) + "</span></span>";
      if(n.f === "cbrt") return "<span class=\"msq\">∛<span class=\"msqa\">" + H(strip(n.a)) + "</span></span>";
      if(n.args) return esc(n.f) + "(" + n.args.map(H).join("; ") + ")";
      const nm = {asin:"sin<sup>−1</sup>", acos:"cos<sup>−1</sup>", atan:"tan<sup>−1</sup>"}[n.f] || esc(n.f);
      const a = n.a.k === "p" ? H(n.a) : (n.a.k === "v" || n.a.k === "n" || n.a.k === "deg") ? "&#8239;" + H(n.a) : wrap(n.a, true);
      return nm + a;
    }
    case "/":
      if(n.col) return wrap(n.l, prec(n.l) < 2 || (n.l.k === "/" && !n.l.col)) + " : " + wrap(n.r, prec(n.r) <= 2 || isNegLead(n.r));
      return fracHTML(H(strip(n.l)), H(strip(n.r)));
    case "^": {
      const b = n.l, needB = prec(b) < 9 || b.k === "fr" || b.k === "/" || b.k === "^" || (b.k === "n" && (sgn(b.v) < 0 || (!isInt(b.v) && !(b.dec && terminates(b.v)))));
      return wrap(b, needB) + "<sup>" + H(strip(n.r)) + "</sup>";
    }
    case "*": {
      const l = wrap(n.l, prec(n.l) < 2 || (o.first === false && false));
      const needR = prec(n.r) < 2 || (n.r.k === "/" && n.r.col) || isNegLead(n.r);
      const r = wrap(n.r, needR);
      if(!needR && omitDot(n.l, n.r, n)) return l + r;
      if(needR && n.r.k !== "neg" && !isNegLead(n.r) && (hasVar(n.l) || hasVar(n.r)) && !n.dot) return l + r;
      return l + " · " + r;
    }
    case "+": case "-": case "±": {
      const op = n.k === "+" ? " + " : n.k === "-" ? " − " : " ± ";
      const needR = isNegLead(n.r) || (n.k !== "+" && prec(n.r) <= 1);
      return H(n.l) + op + wrap(n.r, needR);
    }
  }
  return "?";
}
// Text in derselben Schreibweise, die parse() wieder lesen kann
function text(n){
  const T = text;
  const wrap = (x, need) => need ? "(" + T(x) + ")" : T(x);
  switch(n.k){
    case "n": {
      const v = n.v;
      if(!isF(v) && v.d !== 1 && !(n.dec && terminates(v))) return (v.n < 0 ? "−" : "") + Math.abs(v.n) + "/" + v.d;
      return qText(v, {dec:true});
    }
    case "fr": return (n.n < 0 ? "−" : "") + Math.abs(n.n) + "/" + n.d;
    case "v": return n.n + (n.sub ? "_" + (/^(?:\d+|[A-Za-z])$/.test(n.sub) ? n.sub : "(" + n.sub + ")") : "");
    case "c": return n.n;
    case "p": return (n.sq ? "[" : "(") + T(n.a) + (n.sq ? "]" : ")");
    case "abs": return "|" + T(n.a) + "|";
    case "neg": return "−" + wrap(n.a, prec(n.a) <= 1 || isNegLead(n.a));
    case "pct": return T(n.a) + " %";
    case "deg": return T(n.a) + "°";
    case "fac": return wrap(n.a, prec(n.a) < 9) + "!";
    case "prime": return T(n.a) + "'";
    case "unit": return T(n.a) + " " + n.u;
    case "f":
      if(n.args) return n.f + "(" + n.args.map(T).join("; ") + ")";
      if(n.f === "sqrt"){ const a = strip(n.a); return "√" + ((a.k === "n" && sgn(a.v) >= 0 && (isInt(a.v) || a.dec)) || a.k === "v" ? T(a) : "(" + T(a) + ")"); }
      return n.f + (n.a.k === "p" ? T(n.a) : "(" + T(n.a) + ")");
    case "/": {
      const op = n.col ? " : " : "/";
      const fracLike = !n.col;
      const L = wrap(n.l, fracLike ? !(n.l.k === "n" && isInt(n.l.v) && sgn(n.l.v) >= 0 && !n.l.dec) && !(n.l.k === "v") && n.l.k !== "p" && !(n.l.k === "f" && n.l.f === "sqrt") : prec(n.l) < 2);
      const R = wrap(n.r, fracLike ? !(n.r.k === "n" && isInt(n.r.v) && sgn(n.r.v) > 0 && !n.r.dec) && !(n.r.k === "v") && n.r.k !== "p" : prec(n.r) <= 2 || isNegLead(n.r));
      return L + op + R;
    }
    case "^": {
      const b = n.l, needB = prec(b) < 9 || b.k === "fr" || b.k === "/" || b.k === "^" || (b.k === "n" && (sgn(b.v) < 0 || !isInt(b.v)));
      const e = strip(n.r), simpleE = (e.k === "n" && isInt(e.v) && sgn(e.v) >= 0) || e.k === "v";
      return wrap(b, needB) + "^" + (simpleE ? T(e) : "(" + T(e) + ")");
    }
    case "*": {
      const needR = prec(n.r) < 2 || (n.r.k === "/" && n.r.col) || isNegLead(n.r);
      const L = wrap(n.l, prec(n.l) < 2), R = wrap(n.r, needR);
      if(!needR && omitDot(n.l, n.r, n)) return L + R;
      if(needR && !isNegLead(n.r) && (hasVar(n.l) || hasVar(n.r)) && !n.dot) return L + R;
      return L + " · " + R;
    }
    case "+": case "-": case "±": {
      const op = n.k === "+" ? " + " : n.k === "-" ? " − " : " ± ";
      const needR = isNegLead(n.r) || (n.k !== "+" && prec(n.r) <= 1);
      return T(n.l) + op + wrap(n.r, needR);
    }
  }
  return "?";
}
// Text mit Rechenzeichen (=, <, ≈, ⇒ …) und Mathe-Stücken in HTML umwandeln; Unlesbares bleibt Text
const REL_RE = /(\s*(?:=|≈|≠|≤|≥|<|>|⇒|⇔|∨|→)\s*)/;
function mathHTML(s, o){
  o = Object.assign({units:true, absOk:false}, o || {});
  const parts = String(s).split(REL_RE);
  return parts.map((p, i)=>{
    if(i % 2) return "<span class=\"mrel\">" + esc(p.trim()) + "</span>";
    const t = p.trim(); if(!t) return "";
    // Mengen und Punkte: L = {2; −3}, P(2|3)
    if(/^[A-Z]?\s*\(.*\|.*\)$/.test(t) || /^\{.*\}$/.test(t) || /^[A-Z]$/.test(t) && false) return setHTML(t, o);
    try{ return html(parse(t, o), o); }catch(e){ return setHTML(t, o); }
  }).join("");
}
// {2; −3} · P(2|3) · ℝ … stückweise
function setHTML(t, o){
  return esc(t).replace(/−?\d+(?:[.,]\d+)?(?:\/\d+)?|[a-z](?:_\d+)?/g, m=>{
    try{ return /^[a-z]/.test(m) ? html(parse(m), o) : html(parse(m, o), o); }catch(e){ return m; }
  });
}
// Fließtext mit $…$ für Mathe-Stellen
function richHTML(s){
  return String(s).split(/\$([^$]*)\$/).map((p, i)=>i % 2 ? "<span class=\"mx\">" + mathHTML(p) + "</span>" : esc(p).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")).join("");
}

/* ========================================================================
   4. Ausrechnen (exakt, wo es geht) und als Kommazahl
   ======================================================================== */
const DEG = Math.PI / 180;
function hasPi(n){ if(!n || typeof n !== "object") return false; if(n.k === "c" && n.n === "π") return true; return ["l", "r", "a"].some(k=>n[k] && hasPi(n[k])); }
function fact(k){ let r = 1; for(let i = 2; i <= k; i++) r *= i; return r; }
function varKey(n){ return n.n + (n.sub ? "_" + n.sub : ""); }
function evalQ(n, env){
  env = env || {};
  const E = x => evalQ(x, env);
  switch(n.k){
    case "n": return n.v;
    case "fr": return Q(n.n, n.d);
    case "v": {
      const k = varKey(n);
      if(env[k] !== undefined) return env[k];
      if(n.n === "e" && !n.sub) return {f:Math.E};
      throw new Error("Variable " + k);
    }
    case "c": return n.n === "π" ? {f:Math.PI} : n.n === "e" ? {f:Math.E} : {f:NaN};
    case "p": case "unit": return E(n.a);
    case "neg": return qneg(E(n.a));
    case "+": return qadd(E(n.l), E(n.r));
    case "-": return qsub(E(n.l), E(n.r));
    case "*": return qmul(E(n.l), E(n.r));
    case "/": return qdiv(E(n.l), E(n.r));
    case "^": return qpow(E(n.l), E(n.r));
    case "pct": return qdiv(E(n.a), Q(100));
    case "deg": return E(n.a);
    case "abs": return qabs(E(n.a));
    case "fac": { const a = E(n.a); if(!isInt(a) || a.n < 0 || a.n > 20) return {f:NaN}; return Q(fact(a.n)); }
    case "f": {
      if(n.f === "ggT" || n.f === "kgV"){
        const xs = n.args.map(E); if(!xs.every(x=>isInt(x))) return {f:NaN};
        return Q(xs.map(x=>Math.abs(x.n)).reduce((a, b)=>n.f === "ggT" ? gcd(a, b) : lcm(a, b)));
      }
      const a = E(n.a), x = val(a);
      const rad = env.$rad || hasPi(n.a) ? 1 : DEG;
      switch(n.f){
        case "sqrt": return qsqrt(a);
        case "cbrt": return qpow(a, Q(1, 3));
        case "sin": return fromTrig(Math.sin(x * rad));
        case "cos": return fromTrig(Math.cos(x * rad));
        case "tan": return fromTrig(Math.tan(x * rad));
        case "asin": return {f:Math.asin(x) / (env.$rad ? 1 : DEG)};
        case "acos": return {f:Math.acos(x) / (env.$rad ? 1 : DEG)};
        case "atan": return {f:Math.atan(x) / (env.$rad ? 1 : DEG)};
        case "ln": return x > 0 ? fromLog(Math.log(x)) : {f:NaN};
        case "log": case "lg": return x > 0 ? fromLog(Math.log10(x)) : {f:NaN};
        case "exp": return {f:Math.exp(x)};
        case "abs": return qabs(a);
      }
      return {f:NaN};
    }
    case "±": throw new Error("±");
  }
  throw new Error("?");
}
// sin 30° = 0,5 genau, nicht 0,49999999
function fromTrig(x){ const r = Math.round(x * 1e10) / 1e10; return Math.abs(r - Math.round(r * 2) / 2) < 1e-12 ? Q(Math.round(r * 2), 2) : {f:x}; }
function fromLog(x){ return Math.abs(x - Math.round(x)) < 1e-12 ? Q(Math.round(x)) : {f:x}; }
// schnell als Zahl (für Graphen und Kontrolle), NaN bei Fehlern
function evalN(n, env){ try{ return val(evalQ(n, env)); }catch(e){ return NaN; } }
function vars(n, out){
  out = out || new Set();
  if(!n || typeof n !== "object") return out;
  if(n.k === "v" && !(n.n === "e" && !n.sub)) out.add(varKey(n));
  ["l", "r", "a"].forEach(k=>{ if(n[k]) vars(n[k], out); });
  (n.args || []).forEach(a=>vars(a, out));
  return out;
}

/* ========================================================================
   5. Polynome (Terme mit Variablen): Map „Monom“ → Koeffizient
   ======================================================================== */
const mkey = o => Object.keys(o).filter(v=>o[v]).sort(vcmp).map(v=>v + "^" + o[v]).join("*");
const mvars = k => { const o = {}; if(k) k.split("*").forEach(p=>{ const i = p.lastIndexOf("^"); o[p.slice(0, i)] = +p.slice(i + 1); }); return o; };
const mdeg = k => { let d = 0; const o = mvars(k); for(const v in o) d += o[v]; return d; };
// Reihenfolge der Variablen: a, b, c … x, y, z (griechische danach)
function vcmp(a, b){ return a < b ? -1 : a > b ? 1 : 0; }
function poly(entries){ const p = new Map(); (entries || []).forEach(([k, c])=>padd1(p, k, c)); return p; }
function padd1(p, k, c){ const o = p.get(k); const s = o ? qadd(o, c) : c; if(isZero(s)) p.delete(k); else p.set(k, s); }
const pconst = c => poly([["", c]]);
const pvar = (v, e) => poly([[mkey({[v]:e || 1}), Q(1)]]);
function padd(a, b){ const p = new Map(a); b.forEach((c, k)=>padd1(p, k, c)); return p; }
function pscale(a, s){ const p = new Map(); if(isZero(s)) return p; a.forEach((c, k)=>p.set(k, qmul(c, s))); return p; }
function psub(a, b){ return padd(a, pscale(b, Q(-1))); }
function pmul(a, b){
  const p = new Map();
  a.forEach((c1, k1)=>b.forEach((c2, k2)=>{
    const o = mvars(k1), o2 = mvars(k2); for(const v in o2) o[v] = (o[v] || 0) + o2[v];
    padd1(p, mkey(o), qmul(c1, c2));
  }));
  return p;
}
function ppow(a, e){ let r = pconst(Q(1)); for(let i = 0; i < e; i++) r = pmul(r, a); return r; }
const pIsConst = p => p.size === 0 || (p.size === 1 && p.has(""));
const pConstVal = p => p.get("") || Q(0);
const pIsZero = p => p.size === 0;
function pdeg(p, v){ let d = 0; p.forEach((c, k)=>{ d = Math.max(d, v ? (mvars(k)[v] || 0) : mdeg(k)); }); return d; }
function pvarsOf(p){ const s = new Set(); p.forEach((c, k)=>Object.keys(mvars(k)).forEach(v=>s.add(v))); return [...s].sort(vcmp); }
function peq(a, b){ const d = psub(a, b); for(const c of d.values()) if(!isZero(c)) return false; return true; }
const pIsFloat = p => [...p.values()].some(isF);
// Koeffizienten einer Variablen: [a0, a1, …] (nur wenn sonst keine Variablen vorkommen)
function coeffs(p, v){
  const n = pdeg(p, v), out = Array.from({length:n + 1}, ()=>Q(0));
  for(const [k, c] of p){ const o = mvars(k); const e = o[v] || 0; delete o[v]; if(Object.keys(o).length) return null; out[e] = qadd(out[e], c); }
  return out;
}
function fromCoeffs(cs, v){ const p = new Map(); cs.forEach((c, e)=>{ if(!isZero(c)) p.set(e ? mkey({[v]:e}) : "", c); }); return p; }
// Ausdruck → Polynom (oder null, wenn es keins ist: Wurzel aus x, x im Nenner …)
function toPoly(n){
  switch(n.k){
    case "n": return pconst(n.v);
    case "fr": return pconst(Q(n.n, n.d));
    case "v": return n.n === "e" && !n.sub ? pconst({f:Math.E}) : pvar(varKey(n));
    case "c": return pconst(n.n === "π" ? {f:Math.PI} : {f:Math.E});
    case "p": return toPoly(n.a);
    case "neg": { const a = toPoly(n.a); return a && pscale(a, Q(-1)); }
    case "+": case "-": { const a = toPoly(n.l), b = toPoly(n.r); return a && b && (n.k === "+" ? padd(a, b) : psub(a, b)); }
    case "*": { const a = toPoly(n.l), b = toPoly(n.r); return a && b && pmul(a, b); }
    case "/": { const a = toPoly(n.l), b = toPoly(n.r); if(!a || !b || !pIsConst(b) || pIsZero(b)) return null; return pscale(a, qinv(pConstVal(b))); }
    case "^": {
      const a = toPoly(n.l), e = toPoly(n.r);
      if(!a || !e || !pIsConst(e)) return null;
      const k = pConstVal(e);
      if(pIsConst(a)) return pconst(qpow(pConstVal(a), k));
      if(!isInt(k) || k.n < 0 || k.n > 12) return null;
      return ppow(a, k.n);
    }
    case "pct": { const a = toPoly(n.a); return a && pscale(a, Q(1, 100)); }
    case "f": case "abs": case "fac": {
      if(hasVar(n)) return null;
      const v = evalQ(n); return isNaN(val(v)) ? null : pconst(v);
    }
    case "deg": return toPoly(n.a);
  }
  return null;
}
// Reihenfolge der Glieder: höchster Grad zuerst (x² + 2xy + y²), dann nach Variablen, Zahl am Ende
function termOrder(p){
  const vs = pvarsOf(p);
  return [...p.keys()].sort((a, b)=>{
    const da = mdeg(a), db = mdeg(b);
    if(da !== db) return db - da;
    const oa = mvars(a), ob = mvars(b);
    for(const v of vs){ const x = oa[v] || 0, y = ob[v] || 0; if(x !== y) return y - x; }
    return 0;
  });
}
function monoNode(k, c){
  const o = mvars(k); let n = c || null;
  Object.keys(o).sort(vcmp).forEach(v=>{
    const i = v.indexOf("_"), base = i < 0 ? V(v) : V(v.slice(0, i), v.slice(i + 1));
    const f = o[v] === 1 ? base : B("^", base, N(o[v]));
    n = n ? B("*", n, f, {imp:true}) : f;
  });
  return n;
}
function coefNode(c, dec){
  if(isF(c)) return N(c, true);
  if(c.d === 1 || (dec && terminates(c))) return N(c, dec);
  return FR(c.n, c.d);
}
// Polynom → Ausdruck zur Anzeige (dec: Kommazahlen statt Brüche, wo möglich)
function polyNode(p, o){
  o = o || {};
  const keys = o.order || termOrder(p);
  let out = null;
  keys.forEach(k=>{
    const c = p.get(k); if(!c || isZero(c)) return;
    const neg = sgn(c) < 0, a = qabs(c), m = monoNode(k);
    let t;
    if(!m) t = coefNode(a, o.dec);
    else if(isOne(a)) t = m;
    else t = monoNode(k, coefNode(a, o.dec));
    if(!out) out = neg ? negLead(t) : t;
    else out = B(neg ? "-" : "+", out, t);
  });
  return out || N(0);
}
function negLead(t){
  if(t.k === "n") return N(qneg(t.v), t.dec);
  if(t.k === "fr") return FR(-t.n, t.d);
  if(t.k === "*" && (t.l.k === "n" || t.l.k === "fr" || (t.l.k === "*" && leadNum(t.l)))) return B("*", negLead(t.l), t.r, {imp:t.imp});
  return NEG(t);
}
const leadNum = t => t.k === "n" || t.k === "fr" || (t.k === "*" && leadNum(t.l));
const polyText = (p, o) => text(polyNode(p, o));
// Kommazahlen in der Aufgabe? Dann auch im Ergebnis Kommazahlen
function usesDec(n){ if(!n || typeof n !== "object") return false; if(n.k === "n" && n.dec) return true; return ["l", "r", "a"].some(k=>n[k] && usesDec(n[k])); }
function usesFrac(n){ if(!n || typeof n !== "object") return false; if(n.k === "fr" || (n.k === "/" && !n.col)) return true; return ["l", "r", "a"].some(k=>n[k] && usesFrac(n[k])); }

/* ========================================================================
   6. Rechnen Schritt für Schritt (ohne Variablen)
   Jeder Schritt: {why: Erklärung, m: Ausdruck danach (Text)}
   ======================================================================== */
const isValN = n => n.k === "n" || n.k === "fr" || (n.k === "c");
function valOf(n){ return n.k === "n" ? n.v : n.k === "fr" ? Q(n.n, n.d) : n.k === "c" ? (n.n === "π" ? {f:Math.PI} : {f:Math.E}) : null; }
// Klammer um einen einzelnen Wert weglassen, −(Zahl) zusammenziehen
function tidyVals(n){
  if(!n || typeof n !== "object") return n;
  const c = Object.assign({}, n);
  ["l", "r", "a"].forEach(k=>{ if(c[k]) c[k] = tidyVals(c[k]); });
  if(c.args) c.args = c.args.map(tidyVals);
  if(c.k === "p" && isValN(c.a)) return c.a;
  if(c.k === "neg" && c.a.k === "n") return Object.assign({}, c.a, {v:qneg(c.a.v)});
  if(c.k === "neg" && c.a.k === "fr") return Object.assign({}, c.a, {n:-c.a.n});
  return c;
}
// Wert als Knoten: ganze Zahl, Kommazahl (dec) oder Bruch
function valNode(q, dec, keepFr){
  if(isF(q)) return N(q, true);
  if(q.d === 1) return N(q, dec);
  if(dec && terminates(q)) return N(q, true);
  return FR(q.n, q.d);
}
const frParts = n => n.k === "fr" ? [n.n, n.d] : n.k === "n" && isInt(n.v) ? [n.v.n, 1] : null;
const isFracVal = n => n.k === "fr";
function anyDec(n){ return n.k === "n" && (n.dec || isF(n.v)); }
// Was ist in diesem Knoten als Nächstes ausrechenbar?
function readyOps(n, depth, out, parent){
  if(!n || typeof n !== "object") return out;
  const kids = ["l", "r", "a"].filter(k=>n[k]);
  const inner = (n.k === "p" || n.k === "abs" || n.k === "f") ? depth + 1 : depth;
  kids.forEach(k=>readyOps(n[k], inner, out, n));
  if(n.args) n.args.forEach(a=>readyOps(a, inner, out, n));
  const lvl = {"+":1, "-":1, "*":2, "/":2, "^":3, f:3, pct:3, fac:3, abs:3, deg:3}[n.k];
  if(!lvl) return out;
  const ready = n.k === "f" && n.args ? n.args.every(isValN) : n.k === "f" || n.k === "pct" || n.k === "fac" || n.k === "abs" || n.k === "deg" ? isValN(n.a) : isValN(n.l) && isValN(n.r);
  if(ready) out.push({n, depth, lvl});
  return out;
}
// einen fertigen Knoten ausrechnen → {node, say, sub (Hauptnenner …)}
function reduceOp(n, ctx){
  const dec = ctx.dec;
  if(n.k === "f" || n.k === "pct" || n.k === "fac" || n.k === "abs" || n.k === "deg"){
    const q = evalQ(n), d = dec || isF(q) || anyDec(n.a) || (n.k === "pct" && terminates(q));
    const nm = n.k === "pct" ? "Prozent: " + text(n) + " = " + text(n.a) + " : 100" : n.k === "f" && n.f === "sqrt" ? "Wurzel ziehen" : n.k === "fac" ? "Fakultät" : n.k === "abs" ? "Betrag" : "";
    return {node:valNode(q, d), say:nm};
  }
  const a = n.l, b = n.r, A = valOf(a), Bv = valOf(b);
  const fa = frParts(a), fb = frParts(b);
  const fracMode = (isFracVal(a) || isFracVal(b)) && fa && fb && !anyDec(a) && !anyDec(b);
  if(fracMode){
    if(n.k === "+" || n.k === "-"){
      if(fa[1] !== fb[1]){
        const L = lcm(fa[1], fb[1]);
        const ea = FR(fa[0] * (L / fa[1]), L), eb = FR(fb[0] * (L / fb[1]), L);
        ea.keep = eb.keep = true;
        return {node:B(n.k, ea, eb), say:"Auf den Hauptnenner " + L + " bringen (erweitern)", again:true, kind:"hn"};
      }
      const z = n.k === "+" ? fa[0] + fb[0] : fa[0] - fb[0];
      const r = FR(z, fa[1]); r.fresh = true;
      return {node:r, say:"Gleicher Nenner: Zähler " + (n.k === "+" ? "addieren" : "subtrahieren"), kind:"zn"};
    }
    if(n.k === "*"){
      const r = FR(fa[0] * fb[0], fa[1] * fb[1]); r.fresh = true;
      return {node:r, say:"Zähler mal Zähler, Nenner mal Nenner", kind:"mul"};
    }
    if(n.k === "/"){
      if(fb[0] === 0) throw new Error("Durch 0 kann man nicht teilen.");
      const inv = FR(fb[1] * Math.sign(fb[0]), Math.abs(fb[0])); inv.keep = true;
      const ka = a.k === "n" ? FR(fa[0], 1) : a;
      return {node:B("*", a, inv, {dot:true}), say:"Durch einen Bruch teilt man, indem man mit dem Kehrwert malnimmt", again:true, kind:"kw"};
    }
    if(n.k === "^" && b.k === "n" && isInt(b.v) && b.v.n >= 0){
      const k = b.v.n, r = FR(Math.pow(fa[0], k), Math.pow(fa[1], k)); r.fresh = true;
      return {node:r, say:"Zähler und Nenner hoch " + k};
    }
  }
  let q;
  if(n.k === "+") q = qadd(A, Bv);
  else if(n.k === "-") q = qsub(A, Bv);
  else if(n.k === "*") q = qmul(A, Bv);
  else if(n.k === "/"){ if(isZero(Bv)) throw new Error("Durch 0 kann man nicht teilen."); q = qdiv(A, Bv); }
  else if(n.k === "^"){ q = qpow(A, Bv); if(isNaN(val(q))) throw new Error("Diese Potenz gibt es nicht."); }
  const d = dec || anyDec(a) || anyDec(b) || isF(q) || (n.k === "/" && n.col && !isInt(q) && terminates(q));
  const out = valNode(q, d);
  if(out.k === "fr" && n.k === "/" && !n.col) out.fresh = true;
  return {node:out};
}
function replaceNodes(n, map){
  if(map.has(n)) return map.get(n);
  if(!n || typeof n !== "object") return n;
  const c = Object.assign({}, n);
  ["l", "r", "a"].forEach(k=>{ if(c[k]) c[k] = replaceNodes(c[k], map); });
  if(c.args) c.args = c.args.map(a=>replaceNodes(a, map));
  return c;
}
// Brüche kürzen, die frisch ausgerechnet wurden
function kuerzen(n, notes, all){
  if(!n || typeof n !== "object") return n;
  if(n.k === "fr" && !n.keep && (n.fresh || all)){
    const g = gcd(n.n, n.d);
    if(g > 1 || n.d === 1){
      const z = n.n / g, d = n.d / g;
      notes.push(g > 1 ? text(FR(n.n, n.d)) + " mit " + g + " kürzen" : "");
      return d === 1 ? N(Q(z)) : FR(z, d);
    }
    if(n.fresh){ const c = Object.assign({}, n); delete c.fresh; return c; }
    return n;
  }
  const c = Object.assign({}, n);
  ["l", "r", "a"].forEach(k=>{ if(c[k]) c[k] = kuerzen(c[k], notes, all); });
  return c;
}
function unkeep(n){
  if(!n || typeof n !== "object") return n;
  const c = Object.assign({}, n); delete c.keep; delete c.fresh;
  ["l", "r", "a"].forEach(k=>{ if(c[k]) c[k] = unkeep(c[k]); });
  return c;
}
function hasOp(n, ks){ if(!n || typeof n !== "object") return false; if(ks.includes(n.k)) return true; return ["l", "r", "a"].some(k=>n[k] && hasOp(n[k], ks)); }
const LVL_SAY = {3:"Zuerst Potenzen und Wurzeln", 2:"Punktrechnung vor Strichrechnung: zuerst mal und geteilt", 1:"Jetzt plus und minus, von links nach rechts"};
// Rechenausdruck ohne Variablen Schritt für Schritt ausrechnen
function arithSteps(n0, o){
  o = o || {};
  const ctx = {dec:usesDec(n0) && !usesFrac(n0)};
  let n = tidyVals(n0);
  const steps = [];
  let guard = 0;
  while(!isValN(n) && guard++ < 60){
    const R = readyOps(n, 0, []);
    if(!R.length) throw new Error("Das kann ich nicht ausrechnen.");
    const md = Math.max(...R.map(r=>r.depth));
    let pick = R.filter(r=>r.depth === md);
    const ml = Math.max(...pick.map(r=>r.lvl));
    pick = pick.filter(r=>r.lvl === ml);
    // gleiche Stufe innerhalb einer Kette: von links nach rechts nur den ersten (12 : 4 · 3)
    const map = new Map(), says = [];
    pick.forEach(r=>{ const x = reduceOp(r.n, ctx); map.set(r.n, x.node); says.push(x.say || ""); });
    const before = n;
    n = tidyVals(replaceNodes(n, map));
    const pm = cnt(before, ["+", "-"]);
    let why;
    if(says[0] && says.every(x=>x === says[0])) why = says[0];
    else if(md > 0) why = "Klammer zuerst ausrechnen";
    else if(ml === 3) why = LVL_SAY[3];
    else if(ml === 2) why = pm ? LVL_SAY[2] : cnt(before, ["*", "/"]) > 1 ? "Von links nach rechts rechnen" : "Ausrechnen";
    else why = pm > 1 ? LVL_SAY[1] : "Ausrechnen";
    steps.push({why, m:text(n)});
    // frisch ausgerechnete Brüche gleich kürzen
    const notes = [];
    const k = kuerzen(n, notes, false);
    n = tidyVals(k);
    if(notes.some(Boolean)) steps.push({why:"Kürzen: " + notes.filter(Boolean).join(", "), m:text(n)});
  }
  { const notes = []; const k = tidyVals(kuerzen(n, notes, true)); if(notes.some(Boolean)){ n = k; steps.push({why:"Kürzen: " + notes.filter(Boolean).join(", "), m:text(n)}); } else n = k; }
  n = unkeep(n);
  const q = valOf(n);
  const res = {steps, value:q, approx:isF(q), node:n};
  if(!isF(q) && q.d !== 1 && n.k === "fr"){
    res.alt = [];
    if(terminates(q)) res.alt.push(qText(q, {dec:true}));
    else res.alt.push("≈ " + fmtFloat(val(q), 3));
    if(Math.abs(q.n) > q.d){ const w = Math.trunc(q.n / q.d), r = Math.abs(q.n % q.d); res.mixed = (q.n < 0 ? "−" : "") + Math.abs(w) + " " + r + "/" + q.d; }
  }
  return res;
}
function cnt(n, ks){ if(!n || typeof n !== "object") return 0; return (ks.includes(n.k) ? 1 : 0) + ["l", "r", "a"].reduce((a, k)=>a + (n[k] ? cnt(n[k], ks) : 0), 0); }

/* ========================================================================
   7. Terme: zusammenfassen, Klammern auflösen (binomische Formeln), ausklammern
   ======================================================================== */
// Summe in Glieder zerlegen: [{neg, node}]
function summandsOf(n){
  const out = [];
  (function go(x, neg){
    if(x.k === "+" || x.k === "-"){ go(x.l, neg); go(x.r, x.k === "-" ? !neg : neg); }
    else if(x.k === "neg" && x.a.k !== "p"){ go(x.a, !neg); }
    else if(x.k === "neg"){ out.push({neg:!neg, node:x.a}); }
    else if(x.k === "*" && flipLead(x)){ go(flipLead(x), !neg); }
    else if(x.k === "*" && x.l.k === "neg"){ go(B("*", x.l.a, x.r, {imp:x.imp, dot:x.dot}), !neg); }
    else if(x.k === "n" && sgn(x.v) < 0) out.push({neg:!neg, node:N(qneg(x.v), x.dec)});
    else if(x.k === "fr" && x.n < 0) out.push({neg:!neg, node:FR(-x.n, x.d)});
    else out.push({neg, node:x});
  })(n, false);
  return out;
}
// −6·x² → 6·x² (führende negative Zahl in einem Produkt), sonst null
function flipLead(x){
  if(x.k === "*"){
    const l = flipLead(x.l); if(!l) return null;
    if(l.k === "n" && isOne(l.v)) return x.r;
    return B("*", l, x.r, {imp:x.imp, dot:x.dot});
  }
  if(x.k === "n" && sgn(x.v) < 0) return N(qneg(x.v), x.dec);
  if(x.k === "fr" && x.n < 0) return FR(-x.n, x.d);
  return null;
}
function joinSummands(list){
  let out = null;
  list.forEach(({neg, node})=>{
    if(!out) out = neg ? negLead(node) : node;
    else out = B(neg ? "-" : "+", out, node);
  });
  return out || N(0);
}
const hasSum = n => !!n && typeof n === "object" && ((n.k === "+" || n.k === "-") || ["l", "r", "a"].some(k=>n[k] && hasSum(n[k])));
const isSumP = n => n.k === "p" && (n.a.k === "+" || n.a.k === "-");
// binomische Formel erkennen: (a ± b)² und (a + b)(a − b)
function binomKind(n){
  if(n.k === "^" && isSumP(n.l) && n.r.k === "n" && isInt(n.r.v) && n.r.v.n === 2){
    const S = summandsOf(n.l.a);
    if(S.length === 2) return {k:S[1].neg ? 2 : 1, a:S[0], b:S[1]};
  }
  if(n.k === "*" && isSumP(n.l) && isSumP(n.r)){
    const A = summandsOf(n.l.a), Bs = summandsOf(n.r.a);
    if(A.length === 2 && Bs.length === 2){
      const pa = A.map(x=>toPoly(x.node)), pb = Bs.map(x=>toPoly(x.node));
      if(pa.every(Boolean) && pb.every(Boolean) && peq(pa[0], pb[0]) && peq(pa[1], pb[1]) && A[0].neg === Bs[0].neg && A[1].neg !== Bs[1].neg) return {k:3, a:A[0], b:A[1]};
    }
  }
  return null;
}
function signed(s){ return s.neg ? negLead(s.node) : s.node; }
// Name der Regel für ein Glied, das ausmultipliziert wird
function expandRule(n){
  const b = binomKind(n);
  if(b) return b.k + ". binomische Formel";
  if(n.k === "^" && isSumP(n.l)) return "Potenz einer Klammer ausmultiplizieren";
  let sums = 0;
  (function c(x){ if(isSumP(x)) sums++; else if(x.k === "*" ) { c(x.l); c(x.r); } })(n);
  if(sums >= 2) return "Jedes Glied der einen Klammer mal jedes Glied der anderen";
  return "Ausmultiplizieren: jedes Glied in der Klammer mit dem Faktor davor malnehmen";
}
// (a+b)² → a² + 2·a·b + b² (zum Einsetzen in die Formel)
function binomPattern(b){
  const A = b.a.node, Bn = b.b.node, two = N(2);
  const sq = x => B("^", needP(x) ? P(x) : x, N(2));
  const mp = x => hasSum(x) || isNegLead(x) ? P(x) : x;
  if(b.k === 3) return B("-", sq(A), sq(Bn));
  const mid = B("*", B("*", two, mp(A), {dot:true}), mp(Bn), {dot:true});
  return B("+", B(b.k === 1 ? "+" : "-", sq(A), mid), sq(Bn));
}
const needP = x => !(x.k === "v" || (x.k === "n" && sgn(x.v) >= 0 && isInt(x.v)));
// Glieder sortieren, damit gleichartige nebeneinander stehen
function groupLike(list){
  const keys = [], by = new Map();
  list.forEach(s=>{
    const p = toPoly(s.node), k = p && p.size === 1 ? [...p.keys()][0] : p && p.size === 0 ? "" : "#" + keys.length;
    if(!by.has(k)){ by.set(k, []); keys.push(k); }
    by.get(k).push(s);
  });
  const ordered = [];
  const ks = keys.filter(k=>k !== "").concat(keys.includes("") ? [""] : []);
  ks.forEach(k=>ordered.push(...by.get(k)));
  return {ordered, groups:ks.map(k=>by.get(k))};
}
// Term vereinfachen / ausmultiplizieren mit Lösungsweg
function termSteps(n0, o){
  o = o || {};
  const dec = usesDec(n0);
  const steps = [];
  let list = summandsOf(n0);
  const P0 = toPoly(n0);
  if(!P0) throw new Error("Diesen Term kann ich nicht vereinfachen.");
  // A: Produkte und Potenzen mit Klammern ausmultiplizieren
  const rules = [];
  let changed = false;
  const next = [];
  const isProdSums = n => n.k === "*" && (isSumP(n.l) || n.l.k === "^") && (isSumP(n.r) || n.r.k === "^");
  list.forEach(s=>{
    const n = s.node;
    if(isSumP(n) || !hasSum(n)){ next.push(s); return; }
    const b = binomKind(n), p = toPoly(n);
    rules.push(expandRule(n)); changed = true;
    const ord = b || n.k === "^" || isProdSums(n) ? undefined : [...p.keys()];
    // (a + b)(c + d): jedes Glied mal jedes Glied hinschreiben
    const two = !b && n.k === "*" && isSumP(n.l) && isSumP(n.r);
    let prods = null;
    if(two && !o.short){
      prods = [];
      summandsOf(n.l.a).forEach(u=>summandsOf(n.r.a).forEach(w=>prods.push({neg:u.neg !== w.neg, node:B("*", needP(u.node) && u.node.k !== "v" && hasSum(u.node) ? P(u.node) : u.node, w.node.k === "n" || isNegLead(w.node) ? w.node : w.node, {dot:true})})));
    }
    const pat = (!!b || !!prods) && !o.short;
    const patNode = () => b ? binomPattern(b) : joinSummands(prods);
    // jedes Produkt einzeln ausrechnen (noch nicht zusammenfassen)
    const each = prods ? () => { const r = []; prods.forEach(q=>summandsOf(polyNode(toPoly(q.node), {dec})).forEach(t=>r.push({neg:q.neg !== t.neg, node:t.node}))); return r; } : null;
    if(s.neg && (b || n.k === "^" || isProdSums(n))){
      // − (a + b)²: erst als Klammer ausrechnen, dann die Minusklammer auflösen
      next.push({neg:true, node:P(pat ? patNode() : polyNode(p, {dec})), pat, p, par:true, each});
    } else if(pat) next.push({neg:false, node:patNode(), pat, p, each});
    else {
      // Faktor (mit Vorzeichen) mal jedes Glied der Klammer: 4 − 2(3 − x) = 4 − 6 + 2x
      const sp = s.neg ? pscale(p, Q(-1)) : p;
      summandsOf(polyNode(sp, {dec, order:ord && [...sp.keys()]})).forEach(t=>next.push(t));
    }
  });
  const ruleSay = rs => { const u = [...new Set(rs)]; return u.length === 1 ? u[0] : "Klammern auflösen (" + u.join("; ") + ")"; };
  let cur = next;
  if(changed){
    if(cur.some(s=>s.pat)){
      const bt = rules.filter(r=>/binomische/.test(r)).map(r=>BINOM_TXT[r[0]]).filter((x, i, a)=>a.indexOf(x) === i).join("; ");
      steps.push({why:ruleSay(rules) + (bt ? ": " + bt : ""), m:text(joinSummands(cur))});
      const nx = [];
      cur.forEach(s=>{
        if(!s.pat) nx.push(s);
        else if(s.par) nx.push({neg:true, node:P(s.each ? joinSummands(s.each()) : polyNode(s.p, {dec}))});
        else (s.each ? s.each() : summandsOf(polyNode(s.p, {dec}))).forEach(t=>nx.push(t));
      });
      cur = nx;
      steps.push({why:"Ausrechnen", m:text(joinSummands(cur))});
    } else steps.push({why:ruleSay(rules), m:text(joinSummands(cur))});
  }
  list = cur;
  // B: Klammern mit + oder − davor auflösen
  if(list.some(s=>isSumP(s.node))){
    const anyMinus = list.some(s=>isSumP(s.node) && s.neg), anyPlus = list.some(s=>isSumP(s.node) && !s.neg);
    const flat = [];
    list.forEach(s=>{
      if(isSumP(s.node)) summandsOf(s.node.a).forEach(t=>flat.push({neg:s.neg ? !t.neg : t.neg, node:t.node}));
      else flat.push(s);
    });
    list = flat;
    steps.push({why:anyMinus ? "Minus vor der Klammer: Klammer weglassen und alle Vorzeichen darin umdrehen" + (anyPlus ? "; Plus vor der Klammer: Klammer einfach weglassen" : "") : "Plus vor der Klammer: Klammer einfach weglassen", m:text(joinSummands(list))});
  }
  // C: gleichartige Glieder zusammenfassen
  const P1 = toPoly(joinSummands(list));
  const finalN = polyNode(P0, {dec});
  const curT = text(joinSummands(list)), finT = text(finalN);
  if(curT !== finT){
    const G = groupLike(list);
    const grouped = text(joinSummands(G.ordered));
    const multi = G.groups.some(g=>g.length > 1);
    if(multi && grouped !== curT && G.groups.length > 1 && list.length > 3) steps.push({why:"Gleichartige Glieder nebeneinander schreiben (mit ihrem Vorzeichen)", m:grouped});
    steps.push({why:multi ? "Gleichartige Glieder zusammenfassen" : "Ausrechnen und ordnen", m:finT});
  }
  return {steps:dedupe(steps), poly:P0, node:finalN, dec};
}
function dedupe(st){ return st.filter((x, i)=>!i || x.m !== st[i - 1].m); }
const BINOM_TXT = {"1":"(a + b)² = a² + 2ab + b²", "2":"(a − b)² = a² − 2ab + b²", "3":"(a + b)(a − b) = a² − b²"};

// gemeinsamen Faktor bestimmen: Zahl (ggT) und Variablen (kleinste Hochzahl)
function commonFactor(p){
  const cs = [...p.values()];
  if(!cs.length || cs.some(c=>!isInt(c))) return null;
  let g = 0; cs.forEach(c=>{ g = gcd(g, c.n); });
  const lead = p.get(termOrder(p)[0]);
  if(sgn(lead) < 0 && cs.every(c=>sgn(c) < 0)) g = -g;
  const ks = [...p.keys()], vs = pvarsOf(p), o = {};
  vs.forEach(v=>{ o[v] = Math.min(...ks.map(k=>mvars(k)[v] || 0)); });
  return {c:Q(g || 1), k:mkey(o)};
}
function pdivMono(p, c, k){
  const out = new Map(), d = mvars(k);
  p.forEach((cv, key)=>{ const o = mvars(key); for(const v in d) o[v] -= d[v]; out.set(mkey(o), qdiv(cv, c)); });
  return out;
}
function monoPoly(c, k){ return poly([[k, c]]); }
// a² − b², a² ± 2ab + b² erkennen (für Faktorisieren)
function sqrtMono(c, k){
  if(!isInt(c) && isF(c)) return null;
  const s = qsqrt(c); if(isF(s) || sgn(c) < 0) return null;
  const o = mvars(k), h = {};
  for(const v in o){ if(o[v] % 2) return null; h[v] = o[v] / 2; }
  return {c:s, k:mkey(h)};
}
function factorBinom(p){
  const ks = termOrder(p);
  if(ks.length === 2){
    const [k1, k2] = ks, c1 = p.get(k1), c2 = p.get(k2);
    if(sgn(c1) > 0 && sgn(c2) < 0){
      const a = sqrtMono(c1, k1), b = sqrtMono(qneg(c2), k2);
      if(a && b){ const A = polyNode(monoPoly(a.c, a.k)), Bn = polyNode(monoPoly(b.c, b.k)); return {k:3, node:B("*", P(B("+", A, Bn)), P(B("-", A, Bn)), {imp:true}), a:A, b:Bn}; }
    }
  }
  if(ks.length === 3){
    const [k1, k2, k3] = ks, c1 = p.get(k1), c2 = p.get(k2), c3 = p.get(k3);
    const a = sqrtMono(c1, k1), b = sqrtMono(c3, k3);
    if(a && b){
      const mid = pmul(pscale(monoPoly(a.c, a.k), Q(2)), monoPoly(b.c, b.k));
      const midK = [...mid.keys()][0];
      if(midK === k2){
        const m = mid.get(midK);
        const A = polyNode(monoPoly(a.c, a.k)), Bn = polyNode(monoPoly(b.c, b.k));
        if(qeq(m, c2)) return {k:1, node:B("^", P(B("+", A, Bn)), N(2)), a:A, b:Bn};
        if(qeq(qneg(m), c2)) return {k:2, node:B("^", P(B("-", A, Bn)), N(2)), a:A, b:Bn};
      }
    }
  }
  return null;
}
// Ausklammern / Faktorisieren mit Lösungsweg
function factorSteps(n0){
  const p = toPoly(n0);
  if(!p) throw new Error("Diesen Term kann ich nicht faktorisieren.");
  const steps = [];
  const S0 = summandsOf(n0);
  if(S0.some(x=>hasSum(x.node)) || S0.length !== p.size){ const ex = termSteps(n0, {short:true}); steps.push(...ex.steps); }
  let inner = p, pre = null;
  const cf = commonFactor(p);
  if(cf && (!isOne(cf.c) || cf.k) && p.size > 1){
    inner = pdivMono(p, cf.c, cf.k);
    pre = polyNode(monoPoly(cf.c, cf.k));
    steps.push({why:"Gemeinsamen Faktor " + text(pre) + " ausklammern (jedes Glied durch " + text(pre) + " teilen)", m:text(B("*", pre, P(polyNode(inner, {order:[...inner.keys()]})), {imp:true}))});
  }
  const fb = factorBinom(inner);
  let out;
  if(fb){
    out = pre ? B("*", pre, fb.node, {imp:true}) : fb.node;
    steps.push({why:"Rückwärts die " + fb.k + ". binomische Formel: " + BINOM_TXT[fb.k] + " mit a = " + text(fb.a) + ", b = " + text(fb.b), m:text(out)});
  } else {
    // quadratisch in einer Variablen mit Nullstellen: a(x − x₁)(x − x₂)
    const vs = pvarsOf(inner);
    if(vs.length === 1 && pdeg(inner, vs[0]) === 2){
      const cs = coeffs(inner, vs[0]);
      const D = qsub(qmul(cs[1], cs[1]), qmul(Q(4), qmul(cs[2], cs[0])));
      const r = qsqrt(D);
      if(!isF(r) && sgn(D) > 0){
        const x1 = qdiv(qadd(qneg(cs[1]), r), qmul(Q(2), cs[2])), x2 = qdiv(qsub(qneg(cs[1]), r), qmul(Q(2), cs[2]));
        const lin = x => P(polyNode(poly([[mkey({[vs[0]]:1}), Q(1)], ["", qneg(x)]])));
        let f = B("*", lin(x1), lin(x2), {imp:true});
        if(!isOne(cs[2])) f = B("*", coefNode(cs[2]), f, {imp:true});
        out = pre ? B("*", pre, f, {imp:true}) : f;
        steps.push({why:"Nullstellen der Klammer bestimmen (" + vs[0] + " = " + qText(x1) + " und " + vs[0] + " = " + qText(x2) + ") und als Linearfaktoren schreiben", m:text(out)});
      }
    }
  }
  if(!out) out = pre ? B("*", pre, P(polyNode(inner, {order:[...inner.keys()]})), {imp:true}) : polyNode(p);
  if(!pre && !fb && text(out) === text(polyNode(p))) steps.push({why:"Hier gibt es keinen gemeinsamen Faktor zum Ausklammern.", m:text(out)});
  return {steps, node:out, poly:p};
}

/* ========================================================================
   8. Gleichungen und Ungleichungen mit Lösungsweg
   Schritt: {why, m, op?, lab?}  · why darf $…$ (Mathe) enthalten
   Lösung: {node, v (Zahl), ex (genau?)}
   ======================================================================== */
const FLIP = {"<":">", ">":"<", "≤":"≥", "≥":"≤", "=":"=", "≠":"≠"};
const qN = (q, dec) => coefNode(q, dec);
const pT = (p, dec) => polyText(p, {dec});
const eqm = (l, r, rel) => l + " " + (rel || "=") + " " + r;
const sol = (q, dec) => ({node:qN(q, dec), v:val(q), ex:!isF(q)});
const solText = s => text(s.node) + (s.ex && !isInt(s.q || Q(0)) ? "" : "");
// Zahl in der Umformungszeile: | − 3 · | : (−2)
function opNum(q, dec){ const t = text(qN(q, dec)); return sgn(q) < 0 ? "(" + t + ")" : t; }
function monoText(c, v, dec){ return pT(poly([[mkey({[v]:1}), c]]), dec); }
// Polynom in einer Variablen: Koeffizienten (fehlende = 0)
function cof(p, v, k){ const c = coeffs(p, v); return c ? (c[k] || Q(0)) : Q(0); }
function onlyVar(p, v){ return pvarsOf(p).every(x=>x === v); }
function denLcm(p){ let l = 1; p.forEach(c=>{ if(!isF(c)) l = lcm(l, c.d); }); return l; }
function hasFracCoef(p){ for(const c of p.values()) if(!isF(c) && c.d !== 1) return true; return false; }
// √N = k·√m  (N ganze Zahl ≥ 0)
function surd(N){
  let k = 1, m = N;
  for(let f = 2; f * f <= m; f++) while(m % (f * f) === 0){ m /= f * f; k *= f; }
  return {k, m};
}
// r ± s·√m als Ausdruck (gemeinsamer Nenner: (−3 + √5)/2)
function surdNode(r, s, m, plus){
  const sq = F("sqrt", N(m));
  if(isF(r) || isF(s)){ const x = val(r) + (plus ? 1 : -1) * val(s) * Math.sqrt(m); return N({f:x}, true); }
  const L = lcm(r.d, s.d), rn = r.n * (L / r.d), sn = Math.abs(s.n) * (L / s.d);
  const sp = sn === 1 ? sq : B("*", N(sn), sq, {imp:true});
  let num;
  if(rn === 0) num = plus ? sp : NEG(sp);
  else num = B(plus ? "+" : "-", N(rn), sp);
  if(L === 1) return num;
  if(rn === 0 && !plus) return NEG(B("/", sp, N(L)));
  return B("/", num, N(L));
}
// Lösungen sortieren, doppelte entfernen
function tidySols(S){
  const out = [];
  S.slice().sort((a, b)=>a.v - b.v).forEach(s=>{ if(!out.some(o=>Math.abs(o.v - s.v) < 1e-9)) out.push(s); });
  return out;
}
const fmt2 = x => fmtFloat(x, 2);
function solLine(name, s){
  const t = text(s.node);
  return name + " = " + t + (s.ex ? "" : "") + (!s.ex || /√|\//.test(t) && !/^\−?\d+\/\d+$/.test(t) ? (s.ex ? " ≈ " + fmt2(s.v) : "") : "");
}
function setText(S, v){
  if(!S.length) return "L = { }";
  const ap = S.some(s=>!s.ex);
  return "L " + (ap ? "≈" : "=") + " {" + S.map(s=>s.ex ? text(s.node) : fmtFloat(s.v, 3) + (s.deg ? "°" : "")).join("; ") + "}";
}

/* ---------- lineare Gleichungen / Ungleichungen ---------- */
function linSolve(L, R, v, ctx){
  const {dec, steps} = ctx; let rel = ctx.rel || "=";
  // gleiche x²-Glieder auf beiden Seiten fallen weg
  if(pdeg(L, v) > 1 || pdeg(R, v) > 1){
    const hi = new Map(); L.forEach((c, k)=>{ if((mvars(k)[v] || 0) > 1) hi.set(k, c); });
    const L2 = psub(L, hi), R2 = psub(R, hi);
    if(pdeg(L2, v) <= 1 && pdeg(R2, v) <= 1){
      const ht = pT(hi, dec);
      steps.push({why:"Auf beiden Seiten $" + ht + "$ abziehen – " + (hi.size > 1 ? "diese Glieder fallen" : "das Glied fällt") + " weg", op:"| − " + (hi.size > 1 ? "(" + ht + ")" : ht), m:eqm(pT(L2, dec), pT(R2, dec), rel)});
      L = L2; R = R2;
    }
  }
  let a1 = cof(L, v, 1), b1 = cof(L, v, 0), a2 = cof(R, v, 1), b2 = cof(R, v, 0);
  const line = () => eqm(pT(fromCoeffs([b1, a1], v), dec), pT(fromCoeffs([b2, a2], v), dec), rel);
  // Brüche weg: mit dem Hauptnenner malnehmen
  if(!dec){
    const l = [a1, b1, a2, b2].reduce((x, c)=>isF(c) ? x : lcm(x, c.d), 1);
    if(l > 1 && [a1, b1, a2, b2].every(c=>!isF(c))){
      [a1, b1, a2, b2] = [a1, b1, a2, b2].map(c=>qmul(c, Q(l)));
      steps.push({why:"Mit dem Hauptnenner " + l + " malnehmen, damit die Brüche verschwinden", op:"| · " + l, m:line()});
    }
  }
  if(isZero(a1) && !isZero(a2)){
    [a1, b1, a2, b2] = [a2, b2, a1, b1]; rel = FLIP[rel];
    steps.push({why:"Seiten tauschen, damit $" + v + "$ links steht" + (rel !== "=" ? " (das Zeichen dreht sich dabei mit)" : ""), m:line()});
  }
  if(!isZero(a2) && sgn(a1) > 0 && sgn(a2) > 0 && qcmp(a2, a1) > 0){
    // x-Glieder nach rechts, damit vor x eine positive Zahl bleibt
    const t = monoText(a1, v, dec);
    a2 = qsub(a2, a1); a1 = Q(0);
    steps.push({why:"Auf beiden Seiten $" + t + "$ abziehen (so bleibt vor $" + v + "$ eine positive Zahl)", op:"| − " + t, m:line()});
    [a1, b1, a2, b2] = [a2, b2, a1, b1]; rel = FLIP[rel];
    steps.push({why:"Seiten tauschen, damit $" + v + "$ links steht" + (rel !== "=" ? " (das Zeichen dreht sich dabei mit)" : ""), m:line()});
  }
  if(!isZero(a2)){
    const t = monoText(qabs(a2), v, dec), plus = sgn(a2) < 0;
    // lieber so, dass vor x eine positive Zahl bleibt
    a1 = qsub(a1, a2); a2 = Q(0);
    steps.push({why:(plus ? "Auf beiden Seiten $" + t + "$ addieren" : "Auf beiden Seiten $" + t + "$ abziehen") + (isZero(a1) ? "" : ", damit $" + v + "$ nur noch links steht"), op:"| " + (plus ? "+ " : "− ") + t, m:line()});
  }
  if(isZero(a1)){
    const ok = rel === "=" ? qeq(b1, b2) : cmpRel(val(b1), val(b2), rel);
    steps.push({why:ok ? "$" + v + "$ ist weggefallen und die Aussage stimmt immer: **jede Zahl** ist eine Lösung." : "$" + v + "$ ist weggefallen und die Aussage ist falsch: **keine Lösung**.", m:eqm(qText(b1, {dec}), qText(b2, {dec}), ok ? rel : (rel === "=" ? "≠" : "⇏"))});
    return {all:ok, none:!ok, sols:[], rel};
  }
  if(!isZero(b1)){
    const t = text(qN(qabs(b1), dec)), plus = sgn(b1) < 0;
    b2 = qsub(b2, b1); b1 = Q(0);
    steps.push({why:(plus ? "Auf beiden Seiten " + t + " addieren" : "Auf beiden Seiten " + t + " abziehen") + ", damit links nur noch $" + monoText(a1, v, dec) + "$ steht", op:"| " + (plus ? "+ " : "− ") + t, m:line()});
  }
  if(!isOne(a1)){
    const neg = sgn(a1) < 0, x = qdiv(b2, a1);
    let op, why;
    if(isInt(qneg(a1)) && qeq(a1, Q(-1))){ op = "| · (−1)"; why = "Mal (−1) nehmen"; }
    else if(!isF(a1) && !isInt(a1) && Math.abs(a1.n) === 1){ op = "| · " + opNum(Q(a1.d * Math.sign(a1.n)), dec); why = "Mit " + opNum(Q(a1.d * Math.sign(a1.n)), dec) + " malnehmen"; }
    else if(!isF(a1) && !isInt(a1) && !dec){ op = "| · " + opNum(qinv(a1), dec); why = "Mit dem Kehrwert " + opNum(qinv(a1), dec) + " malnehmen"; }
    else { op = "| : " + opNum(a1, dec); why = "Durch " + opNum(a1, dec) + " teilen"; }
    if(neg && rel !== "=" && rel !== "≠"){ rel = FLIP[rel]; why += " – **Achtung:** Beim Malnehmen oder Teilen mit einer negativen Zahl dreht sich das Zeichen um!"; }
    a1 = Q(1); b2 = x;
    steps.push({why, op, m:line()});
  }
  return {sols:[sol(b2, dec)], rel, x:b2};
}
function cmpRel(a, b, rel){
  const e = 1e-12;
  switch(rel){ case "<": return a < b - e; case ">": return a > b + e; case "≤": return a <= b + e; case "≥": return a >= b - e; case "≠": return Math.abs(a - b) > e; }
  return Math.abs(a - b) <= e;
}

/* ---------- quadratische Gleichungen ---------- */
// D: Polynom = 0 (Grad 2 in v). Gibt Lösungen zurück, Schritte in ctx.steps
function quadSolve(D, v, ctx){
  const {dec, steps} = ctx;
  let a = cof(D, v, 2), b = cof(D, v, 1), c = cof(D, v, 0);
  const X = V(v), X2 = B("^", V(v), N(2));
  const line = () => eqm(pT(fromCoeffs([c, b, a], v), dec), "0");
  if(sgn(a) < 0){
    a = qneg(a); b = qneg(b); c = qneg(c);
    steps.push({why:"Mit (−1) malnehmen, damit vor $" + v + "^2$ ein Plus steht", op:"| · (−1)", m:line()});
  }
  // b = 0: reinquadratisch
  if(isZero(b)){
    if(isZero(c)){
      steps.push({why:"Durch " + qText(a, {dec}) + " teilen und Wurzel ziehen: nur $" + v + " = 0$ passt", m:eqm(v, "0")});
      return {sols:[sol(Q(0), dec)]};
    }
    steps.push({why:"Reinquadratische Gleichung (ohne $" + v + "$-Glied): nach $" + v + "^2$ auflösen", op:"| " + (sgn(c) < 0 ? "+ " : "− ") + qText(qabs(c), {dec}) + (isOne(a) ? "" : " | : " + opNum(a, dec)), m:eqm(text(X2), text(qN(qdiv(qneg(c), a), dec)))});
    const r = qdiv(qneg(c), a);
    if(sgn(r) < 0){
      steps.push({why:"Ein Quadrat ist nie negativ: **keine Lösung**.", m:"L = { }"});
      return {sols:[], none:true};
    }
    const s = qsqrt(r);
    if(!isF(s)){
      steps.push({why:"Wurzel ziehen – es gibt **zwei** Lösungen (plus und minus)!", m:eqm(v + "_(1,2)", "± " + text(qN(s, dec)))});
      return {sols:tidySols([sol(s, dec), sol(qneg(s), dec)])};
    }
    const ex = exactRoot(r);
    steps.push({why:"Wurzel ziehen – es gibt **zwei** Lösungen (plus und minus)!", m:eqm(v + "_(1,2)", "± " + text(ex.node)) + " ≈ ± " + fmt2(Math.sqrt(val(r)))});
    return {sols:tidySols([{node:ex.node, v:Math.sqrt(val(r)), ex:ex.ex}, {node:negLead(ex.node), v:-Math.sqrt(val(r)), ex:ex.ex}])};
  }
  // c = 0: x ausklammern
  if(isZero(c)){
    const inner = fromCoeffs([b, a], v);
    steps.push({why:"$" + v + "$ ausklammern", m:eqm(text(B("*", X, P(polyNode(inner, {dec})), {imp:true})), "0")});
    const x2 = qdiv(qneg(b), a);
    steps.push({why:"**Satz vom Nullprodukt:** Ein Produkt ist 0, wenn einer der Faktoren 0 ist", m:eqm(v + "_1", "0") + " ∨ " + eqm(pT(inner, dec), "0")});
    steps.push({why:"Die Klammer = 0 nach $" + v + "$ auflösen", m:eqm(v + "_2", text(qN(x2, dec)))});
    return {sols:tidySols([sol(Q(0), dec), sol(x2, dec)])};
  }
  const method = ctx.method === "abc" && !isOne(a) ? "abc" : ctx.method === "abc" ? "abc" : "pq";
  if(method === "pq"){
    if(!isOne(a)){
      b = qdiv(b, a); c = qdiv(c, a); const a0 = a; a = Q(1);
      steps.push({why:"Durch " + opNum(a0, dec) + " teilen, damit vor $" + v + "^2$ nur noch 1 steht (Normalform)", op:"| : " + opNum(a0, dec), m:line()});
    }
    const p = b, q = c, h = qdiv(p, Q(2));
    steps.push({why:"**pq-Formel** $" + v + "_(1,2) = −p/2 ± √((p/2)^2 − q)$ mit $p = " + text(qN(p, dec)) + "$ und $q = " + text(qN(q, dec)) + "$", m:eqm(v + "_(1,2)", text(B("±", qN(qneg(h), dec), F("sqrt", P(B("-", B("^", P(qN(h, dec)), N(2)), qN(q, dec))))))).replace("(" + text(qN(h, dec)) + ")^2", needPar(h, dec) ? "(" + text(qN(h, dec)) + ")^2" : text(qN(h, dec)) + "^2")});
    const Dq = qsub(qmul(h, h), q);
    return finishQuad(qneg(h), Dq, Q(1), v, ctx, "pq");
  }
  // abc-Formel (Mitternachtsformel)
  steps.push({why:"**abc-Formel (Mitternachtsformel)** $" + v + "_(1,2) = (−b ± √(b^2 − 4ac))/(2a)$ mit $a = " + text(qN(a, dec)) + "$, $b = " + text(qN(b, dec)) + "$, $c = " + text(qN(c, dec)) + "$",
    m:eqm(v + "_(1,2)", "(" + text(qN(qneg(b), dec)) + " ± √(" + parN(b, dec) + "^2 − 4 · " + parN(a, dec) + " · " + parN(c, dec) + "))/(2 · " + parN(a, dec) + ")")});
  const Dq = qsub(qmul(b, b), qmul(Q(4), qmul(a, c)));
  return finishQuad(qdiv(qneg(b), qmul(Q(2), a)), qdiv(Dq, qmul(qmul(Q(4), a), a)), a, v, ctx, "abc", b, Dq);
}
const needPar = (q, dec) => sgn(q) < 0 || (!isInt(q) && !(dec && terminates(q)));
const parN = (q, dec) => needPar(q, dec) && sgn(q) < 0 ? "(" + text(qN(q, dec)) + ")" : text(qN(q, dec));
// √r genau: k·√m / d
function exactRoot(r){
  if(isF(r)) return {node:N({f:Math.sqrt(val(r))}, true), ex:false};
  const s = surd(r.n * r.d);
  let core = s.m === 1 ? N(s.k) : (s.k === 1 ? F("sqrt", N(s.m)) : B("*", N(s.k), F("sqrt", N(s.m)), {imp:true}));
  if(s.m !== 1 && s.k % r.d === 0 && r.d !== 1){ const k2 = s.k / r.d; core = k2 === 1 ? F("sqrt", N(s.m)) : B("*", N(k2), F("sqrt", N(s.m)), {imp:true}); return {node:core, ex:true}; }
  return {node:r.d === 1 ? core : B("/", core, N(r.d)), ex:true};
}
// x = r ± √W  (W = Diskriminante/(4a²) bzw. (p/2)² − q)
function finishQuad(r, W, a, v, ctx, how, b, Dabc){
  const {dec, steps} = ctx;
  const showD = how === "abc" ? Dabc : W;
  const dName = how === "abc" ? "b^2 − 4ac" : "(p/2)^2 − q";
  if(how === "abc"){
    steps.push({why:"Unter der Wurzel ausrechnen: Diskriminante $D = " + dName + " = " + text(qN(Dabc, dec)) + "$", m:eqm(v + "_(1,2)", "(" + text(qN(qneg(b), dec)) + " ± √" + parN(Dabc, dec) + ")/" + opNum(qmul(Q(2), a), dec))});
  } else {
    steps.push({why:"Unter der Wurzel ausrechnen: $D = " + dName + " = " + text(qN(W, dec)) + "$", m:eqm(v + "_(1,2)", text(qN(r, dec)) + " ± √" + (needPar(W, dec) ? "(" + text(qN(W, dec)) + ")" : text(qN(W, dec))))});
  }
  if(sgn(showD) < 0){
    steps.push({why:"Die Zahl unter der Wurzel ist negativ ($D < 0$): Die Gleichung hat **keine Lösung**.", m:"L = { }"});
    return {sols:[], none:true, D:val(showD)};
  }
  if(isZero(showD)){
    steps.push({why:"$D = 0$: Es gibt genau **eine** Lösung", m:eqm(v, text(qN(r, dec)))});
    return {sols:[sol(r, dec)], D:0};
  }
  const s = qsqrt(W);
  if(!isF(s)){
    const x1 = qadd(r, s), x2 = qsub(r, s);
    if(how === "abc"){
      const sd = qsqrt(Dabc), den = qmul(Q(2), a);
      steps.push({why:"Wurzel ziehen: $√" + parN(Dabc, dec) + " = " + text(qN(sd, dec)) + "$, dann einmal mit Plus und einmal mit Minus rechnen", m:eqm(v + "_1", "(" + text(qN(qneg(b), dec)) + " + " + text(qN(sd, dec)) + ")/" + opNum(den, dec)) + " = " + text(qN(x1, dec))});
      steps.push({why:"…und mit Minus", m:eqm(v + "_2", "(" + text(qN(qneg(b), dec)) + " − " + text(qN(sd, dec)) + ")/" + opNum(den, dec)) + " = " + text(qN(x2, dec))});
    } else {
      steps.push({why:"Wurzel ziehen: $√" + (needPar(W, dec) ? "(" + text(qN(W, dec)) + ")" : text(qN(W, dec))) + " = " + text(qN(s, dec)) + "$, dann einmal mit Plus und einmal mit Minus rechnen", m:eqm(v + "_1", text(qN(r, dec)) + " + " + text(qN(s, dec))) + " = " + text(qN(x1, dec))});
      steps.push({why:"…und mit Minus", m:eqm(v + "_2", text(qN(r, dec)) + " − " + text(qN(s, dec))) + " = " + text(qN(x2, dec))});
    }
    return {sols:tidySols([sol(x1, dec), sol(x2, dec)]), D:val(showD)};
  }
  // nicht aufgehende Wurzel: genaue Form und gerundet
  let n1, n2;
  if(isF(W) || isF(r)){
    const w = Math.sqrt(val(W));
    n1 = {node:N({f:val(r) + w}, true), v:val(r) + w, ex:false}; n2 = {node:N({f:val(r) - w}, true), v:val(r) - w, ex:false};
  } else {
    const t = surd(W.n * W.d), sC = Q(t.k, W.d);
    n1 = {node:surdNode(r, sC, t.m, true), v:val(r) + Math.sqrt(val(W)), ex:true};
    n2 = {node:surdNode(r, sC, t.m, false), v:val(r) - Math.sqrt(val(W)), ex:true};
  }
  let part = "";
  const RD = how === "abc" ? Dabc : W;
  if(!isF(RD)){ const t = surd(RD.n * RD.d); if(t.k > 1 || RD.d > 1) part = ": $√" + (RD.d > 1 ? "(" + text(qN(RD)) + ")" : text(qN(RD))) + " = " + text(exactRoot(RD).node) + "$" + (how === "abc" ? ", dann kürzen" : ""); }
  steps.push({why:"Die Wurzel geht nicht auf – teilweise ziehen" + part + ", genau lassen und zusätzlich runden", m:eqm(v + "_1", text(n1.node)) + " ≈ " + fmt2(n1.v)});
  steps.push({why:"…und mit Minus", m:eqm(v + "_2", text(n2.node)) + " ≈ " + fmt2(n2.v)});
  return {sols:tidySols([n1, n2]), D:val(showD)};
}

/* ---------- höhere Grade ---------- */
function pdiv1(num, den, v){
  // Polynomdivision in einer Variablen → {q, r}
  const a = coeffs(num, v), b = coeffs(den, v);
  if(!a || !b) return null;
  while(b.length > 1 && isZero(b[b.length - 1])) b.pop();
  const r = a.slice(), q = [];
  const db = b.length - 1;
  for(let k = r.length - 1 - db; k >= 0; k--){
    const c = qdiv(r[k + db], b[db]); q[k] = c;
    for(let j = 0; j <= db; j++) r[k + j] = qsub(r[k + j], qmul(c, b[j]));
  }
  for(let k = 0; k < q.length; k++) if(!q[k]) q[k] = Q(0);
  return {q:fromCoeffs(q.length ? q : [Q(0)], v), r:fromCoeffs(r.slice(0, db), v)};
}
function divisors(n){ n = Math.abs(n); const out = []; for(let d = 1; d <= Math.min(n, 1000); d++) if(n % d === 0) out.push(d); return out; }
function polyEval(p, v, x){ let s = 0; p.forEach((c, k)=>{ const e = mvars(k)[v] || 0; s += val(c) * Math.pow(x, e); }); return s; }
function polySolve(D, v, ctx, depth){
  depth = depth || 0;
  const {dec, steps} = ctx;
  const d = pdeg(D, v);
  if(d === 0){ const ok = pIsZero(D); return {sols:[], all:ok, none:!ok}; }
  if(d === 1) return linSolve(D, new Map(), v, Object.assign({}, ctx, {rel:"="}));
  if(d === 2) return quadSolve(D, v, ctx);
  const cs = coeffs(D, v);
  // kleinste Hochzahl ausklammern
  let k = 0; while(isZero(cs[k])) k++;
  if(k > 0){
    const rest = fromCoeffs(cs.slice(k), v);
    const xk = k === 1 ? V(v) : B("^", V(v), N(k));
    steps.push({why:"$" + text(xk) + "$ ausklammern", m:eqm(text(B("*", xk, P(polyNode(rest, {dec})), {imp:true})), "0")});
    steps.push({why:"**Satz vom Nullprodukt:** " + (k === 1 ? "$" + v + "_1 = 0$ ist eine Lösung." : "$" + text(xk) + " = 0$ ergibt $" + v + "_1 = 0$.") + " Jetzt noch die Klammer = 0 lösen", m:eqm(pT(rest, dec), "0")});
    const r = polySolve(rest, v, ctx, depth + 1);
    return {sols:tidySols([sol(Q(0), dec)].concat(r.sols || []))};
  }
  // biquadratisch: nur gerade Hochzahlen, Grad 4
  if(d === 4 && isZero(cs[1]) && isZero(cs[3])){
    const z = v === "z" ? "u" : "z";
    const Zp = fromCoeffs([cs[0], cs[2], cs[4]], z);
    steps.push({why:"Biquadratische Gleichung: **Substitution** $" + z + " = " + v + "^2$", m:eqm(pT(Zp, dec), "0")});
    const r = quadSolve(Zp, z, Object.assign({}, ctx));
    const out = [];
    (r.sols || []).forEach((s, i)=>{
      if(s.v < -1e-12){ steps.push({why:"Rücksubstitution: $" + v + "^2 = " + text(s.node) + "$ hat keine Lösung (Quadrat nie negativ)", m:eqm(v + "^2", text(s.node))}); return; }
      if(Math.abs(s.v) < 1e-12){ steps.push({why:"Rücksubstitution: $" + v + "^2 = 0$", m:eqm(v, "0")}); out.push(sol(Q(0), dec)); return; }
      const q = s.ex && s.node.k === "n" ? s.node.v : s.node.k === "fr" ? Q(s.node.n, s.node.d) : null;
      let root;
      if(q && !isF(qsqrt(q))) root = sol(qsqrt(q), dec);
      else if(q){ const e = exactRoot(q); root = {node:e.node, v:Math.sqrt(s.v), ex:e.ex}; }
      else root = {node:N({f:Math.sqrt(s.v)}, true), v:Math.sqrt(s.v), ex:false};
      steps.push({why:"Rücksubstitution: $" + v + "^2 = " + text(s.node) + "$, also Wurzel ziehen (plus und minus)", m:eqm(v, "± " + text(root.node)) + (root.ex && root.node.k !== "n" ? " ≈ ± " + fmt2(root.v) : "")});
      out.push(root, {node:negLead(root.node), v:-root.v, ex:root.ex});
    });
    if(!out.length) steps.push({why:"Damit hat die Gleichung **keine Lösung**.", m:"L = { }"});
    return {sols:tidySols(out)};
  }
  // ganzzahlige Lösung durch Probieren + Polynomdivision
  if(cs.every(c=>!isF(c))){
    const l = cs.reduce((x, c)=>lcm(x, c.d), 1);
    const ic = cs.map(c=>qmul(c, Q(l)).n);
    const cands = [];
    divisors(ic[0]).forEach(p=>divisors(ic[d]).forEach(q=>{ [p / q, -p / q].forEach(x=>{ if(!cands.some(y=>Math.abs(y - x) < 1e-12)) cands.push(x); }); }));
    cands.sort((a, b)=>Math.abs(a) - Math.abs(b) || b - a);
    for(const x of cands){
      if(Math.abs(polyEval(D, v, x)) < 1e-9){
        const xq = fromFloat(x);
        const lin = fromCoeffs([qneg(xq), Q(1)], v);
        const dv = pdiv1(D, lin, v);
        if(!dv || !pIsZero(dv.r)) continue;
        steps.push({why:"Eine Lösung durch Probieren finden (Teiler von " + Math.abs(ic[0]) + " einsetzen): $" + v + " = " + text(qN(xq, dec)) + "$ passt, denn es kommt 0 heraus", m:eqm(v + "_1", text(qN(xq, dec)))});
        steps.push({why:"**Polynomdivision** durch $(" + pT(lin, dec) + ")$", m:eqm("(" + pT(D, dec) + ") : (" + pT(lin, dec) + ")", pT(dv.q, dec))});
        steps.push({why:"Jetzt den Rest = 0 lösen", m:eqm(pT(dv.q, dec), "0")});
        const r = polySolve(dv.q, v, ctx, depth + 1);
        return {sols:tidySols([sol(xq, dec)].concat(r.sols || []))};
      }
    }
  }
  return numSolve(x=>polyEval(D, v, x), v, ctx);
}
// näherungsweise: Vorzeichenwechsel suchen, dann Intervallhalbierung
function numRoots(f, lo, hi, n){
  lo = lo === undefined ? -60 : lo; hi = hi === undefined ? 60 : hi; n = n || 12000;
  const out = [], h = (hi - lo) / n;
  let x0 = lo, y0 = f(x0);
  const add = x => { if(isFinite(x) && !out.some(y=>Math.abs(y - x) < 1e-6)) out.push(x); };
  for(let i = 1; i <= n; i++){
    const x1 = lo + i * h, y1 = f(x1);
    if(isFinite(y0) && isFinite(y1)){
      if(Math.abs(y0) < 1e-12) add(x0);
      else if(y0 * y1 < 0){
        let a = x0, b = x1, fa = y0;
        for(let j = 0; j < 80; j++){ const m = (a + b) / 2, fm = f(m); if(!isFinite(fm)) break; if(fa * fm <= 0) b = m; else { a = m; fa = fm; } }
        const r = (a + b) / 2;
        // Polstelle (1/x) ist keine Nullstelle
        if(Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(y0), Math.abs(y1)) || Math.abs(f(r)) < 1e-4) add(r);
      } else if(i > 1){
        // Berührpunkt: lokales Minimum von |f| nahe 0
        const ym = f(x0 - h);
        if(isFinite(ym) && Math.abs(y0) < Math.abs(ym) && Math.abs(y0) < Math.abs(y1) && Math.abs(y0) < 1e-3){
          let a = x0 - h, b = x1;
          for(let j = 0; j < 100; j++){ const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if(Math.abs(f(m1)) < Math.abs(f(m2))) b = m2; else a = m1; }
          const r = (a + b) / 2; if(Math.abs(f(r)) < 1e-9) add(r);
        }
      }
    }
    x0 = x1; y0 = y1;
    if(out.length > 20) break;
  }
  return out.map(x=>Math.abs(x - Math.round(x)) < 1e-7 ? Math.round(x) : x).sort((a, b)=>a - b);
}
function numSol(x){
  const q = fromFloat(Math.round(x * 1e9) / 1e9);
  if(!isF(q) && q.d <= 100 && Math.abs(val(q) - x) < 1e-8) return sol(q, true);
  return {node:N({f:x}, true), v:x, ex:false};
}
function numSolve(f, v, ctx, lo, hi){
  const r = numRoots(f, lo, hi);
  ctx.steps.push({why:"Diese Gleichung kann man nicht einfach umformen. Ich suche die Lösungen **näherungsweise** (dort, wo die Differenz der beiden Seiten das Vorzeichen wechselt, Intervall immer weiter halbieren)" + (lo !== undefined ? "" : " im Bereich von −60 bis 60"), m:r.length ? r.map(x=>v + " ≈ " + fmtFloat(x, 3)).join("; ").split("; ")[0] : "L = { }"});
  if(r.length > 1) r.slice(1).forEach(x=>ctx.steps.push({why:"Weitere Lösung", m:v + " ≈ " + fmtFloat(x, 3)}));
  return {sols:r.map(numSol), approx:true, none:!r.length};
}

/* ---------- Bruchterme (x im Nenner) ---------- */
// Ausdruck → {n: Polynom, d: Polynom} oder null
function toRat(n){
  switch(n.k){
    case "p": return toRat(n.a);
    case "neg": { const a = toRat(n.a); return a && {n:pscale(a.n, Q(-1)), d:a.d}; }
    case "+": case "-": {
      const a = toRat(n.l), b = toRat(n.r); if(!a || !b) return null;
      const s = n.k === "+" ? 1 : -1;
      if(peq(a.d, b.d)) return {n:padd(a.n, pscale(b.n, Q(s))), d:a.d};
      return {n:padd(pmul(a.n, b.d), pscale(pmul(b.n, a.d), Q(s))), d:pmul(a.d, b.d)};
    }
    case "*": { const a = toRat(n.l), b = toRat(n.r); return a && b && {n:pmul(a.n, b.n), d:pmul(a.d, b.d)}; }
    case "/": { const a = toRat(n.l), b = toRat(n.r); if(!a || !b || pIsZero(b.n)) return null; return {n:pmul(a.n, b.d), d:pmul(a.d, b.n)}; }
    case "^": {
      const e = toPoly(n.r); if(!e || !pIsConst(e)) return null;
      const k = pConstVal(e); if(!isInt(k) || Math.abs(k.n) > 8) return null;
      const a = toRat(n.l); if(!a) return null;
      return k.n >= 0 ? {n:ppow(a.n, k.n), d:ppow(a.d, k.n)} : {n:ppow(a.d, -k.n), d:ppow(a.n, -k.n)};
    }
  }
  const p = toPoly(n);
  return p && {n:p, d:pconst(Q(1))};
}
function varDens(n, out){
  out = out || [];
  if(!n || typeof n !== "object") return out;
  if(n.k === "/" && hasVar(n.r)){ const p = toPoly(n.r); if(p && !out.some(q=>peq(q, p))) out.push(p); }
  if(n.k === "^" && hasVar(n.l)){ const e = toPoly(n.r); if(e && pIsConst(e) && sgn(pConstVal(e)) < 0){ const p = toPoly(n.l); if(p && !out.some(q=>peq(q, p))) out.push(p); } }
  ["l", "r", "a"].forEach(k=>n[k] && varDens(n[k], out));
  return out;
}
function ratSolve(Ln, Rn, v, ctx){
  const {dec, steps} = ctx;
  const dens = varDens(Ln, varDens(Rn));
  // Definitionsmenge
  const bad = [];
  dens.forEach(p=>{ const c = {dec, steps:[]}; const r = polySolve(p, v, c); (r.sols || []).forEach(s=>{ if(!bad.some(b=>Math.abs(b.v - s.v) < 1e-9)) bad.push(s); }); });
  bad.sort((a, b)=>a.v - b.v);
  steps.push({why:"**Definitionsmenge:** Kein Nenner darf 0 werden" + (bad.length ? ", also " + bad.map(s=>"$" + v + " ≠ " + text(s.node) + "$").join(" und ") : ""), m:bad.length ? "D = ℝ \\ {" + bad.map(s=>text(s.node)).join("; ") + "}" : "D = ℝ"});
  // Hauptnenner: kgV der Zahlen mal die verschiedenen Klammer-Faktoren (die nicht schon in anderen stecken)
  const split = p => { const ic = [...p.values()]; let g = 0, l = 1; ic.forEach(c=>{ if(!isF(c)){ g = gcd(g, c.n); l = lcm(l, c.d); } }); const lead = p.get(termOrder(p)[0]); const c = Q((sgn(lead) < 0 ? -1 : 1) * (g || 1), l); return {c, m:pscale(p, qinv(c))}; };
  const parts = dens.map(split);
  let cL = 1; parts.forEach(x=>{ if(!isF(x.c)) cL = lcm(cL, Math.abs(x.c.n)); });
  let keep = [];
  parts.forEach(x=>{ if(!pIsConst(x.m) && !keep.some(q=>peq(q, x.m))) keep.push(x.m); });
  keep = keep.filter((p, i)=>!keep.some((q, j)=>j !== i && pdeg(q, v) > pdeg(p, v) && (()=>{ const r = pdiv1(q, p, v); return r && pIsZero(r.r); })()));
  let H = keep.reduce((a, p)=>pmul(a, p), pconst(Q(cL)));
  const side = n => { const r = toRat(n); if(!r) return null; const t = pdiv1(pmul(r.n, H), r.d, v); return t && pIsZero(t.r) ? t.q : null; };
  let Lp = side(Ln), Rp = side(Rn);
  if(!Lp || !Rp){ const all = dens.reduce((a, p)=>pmul(a, p), pconst(Q(1))); H = all; Lp = side(Ln); Rp = side(Rn); }
  if(!Lp || !Rp) return null;
  // Anzeige: 6x · (x + 1) · (x − 1)
  let fs = keep.slice(), cTxt = cL > 1 ? String(cL) : "";
  const mono = fs.findIndex(p=>p.size === 1);
  const shown = fs.map((p, i)=>i === mono ? pT(pscale(p, Q(cL)), dec) : "(" + pT(p, dec) + ")");
  if(mono < 0 && cTxt) shown.unshift(cTxt);
  let Ht = shown.join(" · ") || "1";
  if(shown.length === 1 && !/^\(/.test(Ht)) Ht = Ht; else if(shown.length === 1) Ht = Ht.slice(1, -1);
  const HtOp = shown.length === 1 && H.size > 1 ? "(" + Ht + ")" : Ht;
  steps.push({why:"Beide Seiten mit dem **Hauptnenner** $" + Ht + "$ malnehmen und kürzen – dann sind die Brüche weg", op:"| · " + HtOp, m:eqm(pT(Lp, dec), pT(Rp, dec))});
  const r = solvePolyEq(Lp, Rp, v, ctx);
  const good = [], out = [];
  (r.sols || []).forEach(s=>{ if(bad.some(b=>Math.abs(b.v - s.v) < 1e-9)) out.push(s); else good.push(s); });
  if(out.length) steps.push({why:out.map(s=>"$" + v + " = " + text(s.node) + "$").join(", ") + " ist nicht erlaubt (ein Nenner wäre 0) und fällt weg", m:setText(good, v)});
  else if(bad.length && good.length) steps.push({why:"Mit der Definitionsmenge vergleichen: alle Lösungen sind erlaubt", m:setText(good, v)});
  return Object.assign({}, r, {sols:good, none:!good.length && !r.all, D:bad});
}

/* ---------- Polynom-Gleichung L = R ---------- */
function solvePolyEq(L, R, v, ctx){
  const {dec, steps} = ctx;
  const D = psub(L, R), d = pdeg(D, v);
  if(d <= 1) return linSolve(L, R, v, ctx);
  // alles auf eine Seite
  let Dn = D;
  // reinquadratisch (kein x-Glied): x²-Glieder links, Zahlen rechts
  if(d === 2 && isZero(cof(D, v, 1)) && onlyVar(D, v)){
    const a = cof(D, v, 2), c = qneg(cof(D, v, 0));
    const X2 = v + "^2";
    const aL = cof(L, v, 2), cL = cof(L, v, 0), aR = cof(R, v, 2);
    if(!(isZero(aR) && isZero(cL))) steps.push({why:"Reinquadratische Gleichung (ohne $" + v + "$-Glied): $" + X2 + "$ nach links, Zahlen nach rechts", op:"| " + [!isZero(aR) ? (sgn(aR) > 0 ? "− " : "+ ") + monoText(qabs(aR), v, dec).replace(v, X2) : "", !isZero(cL) ? (sgn(cL) > 0 ? "− " : "+ ") + qText(qabs(cL), {dec}) : ""].filter(Boolean).join(" "), m:eqm(pT(poly([[mkey({[v]:2}), a]]), dec), text(qN(c, dec)))});
    let r = c;
    if(!isOne(a)){ r = qdiv(c, a); steps.push({why:"Durch " + opNum(a, dec) + " teilen", op:"| : " + opNum(a, dec), m:eqm(X2, text(qN(r, dec)))}); }
    if(sgn(r) < 0){ steps.push({why:"Ein Quadrat ist nie negativ: **keine Lösung**.", m:"L = { }"}); return {sols:[], none:true}; }
    if(isZero(r)){ steps.push({why:"Nur 0 · 0 = 0", m:eqm(v, "0")}); return {sols:[sol(Q(0), dec)]}; }
    const s = qsqrt(r);
    if(!isF(s)){ steps.push({why:"Wurzel ziehen – es gibt **zwei** Lösungen (plus und minus)!", m:eqm(v + "_(1,2)", "± " + text(qN(s, dec)))}); return {sols:tidySols([sol(s, dec), sol(qneg(s), dec)])}; }
    const ex = exactRoot(r), w = Math.sqrt(val(r));
    steps.push({why:"Wurzel ziehen – es gibt **zwei** Lösungen (plus und minus)!", m:eqm(v + "_(1,2)", "± " + text(ex.node)) + " ≈ ± " + fmt2(w)});
    return {sols:tidySols([{node:ex.node, v:w, ex:ex.ex}, {node:negLead(ex.node), v:-w, ex:ex.ex}])};
  }
  const lead = D.get(termOrder(D)[0]);
  if(!pIsZero(R) && !pIsZero(L) && sgn(lead) < 0){
    // auf die Seite bringen, auf der die höchste Potenz positiv bleibt
    Dn = psub(R, L);
    const lt = pT(L, dec);
    steps.push({why:"Alles auf die rechte Seite bringen (dann ist vor der höchsten Potenz ein Plus) und die Seiten tauschen", op:"| − " + (L.size > 1 ? "(" + lt + ")" : lt), m:eqm(pT(Dn, dec), "0")});
  } else if(!pIsZero(R)){
    const rt = pT(R, dec);
    steps.push({why:"Alles auf eine Seite bringen, damit rechts 0 steht", op:"| − " + (R.size > 1 ? "(" + rt + ")" : rt), m:eqm(pT(D, dec), "0")});
  }
  return polySolve(Dn, v, ctx);
}

/* ---------- quadratische Ungleichungen ---------- */
function quadIneq(L, R, v, ctx){
  const {dec, steps} = ctx; let rel = ctx.rel;
  let D = psub(L, R);
  if(!pIsZero(R)) steps.push({why:"Alles auf eine Seite bringen", m:eqm(pT(D, dec), "0", rel)});
  if(sgn(cof(D, v, 2)) < 0){ D = pscale(D, Q(-1)); rel = FLIP[rel]; steps.push({why:"Mit (−1) malnehmen – **das Zeichen dreht sich um**", op:"| · (−1)", m:eqm(pT(D, dec), "0", rel)}); }
  steps.push({why:"Nullstellen bestimmen: Wo ist $" + pT(D, dec) + " = 0$?", m:eqm(pT(D, dec), "0")});
  const c = {dec, steps:[], method:ctx.method};
  const r = quadSolve(D, v, c);
  c.steps.forEach(s=>steps.push(s));
  const S = r.sols || [];
  const strict = rel === "<" || rel === ">";
  const below = rel === "<" || rel === "≤";
  let ans, iv;
  const t = s => text(s.node);
  if(S.length === 2){
    if(below){ ans = t(S[0]) + " " + (strict ? "<" : "≤") + " " + v + " " + (strict ? "<" : "≤") + " " + t(S[1]); iv = [{lo:S[0].v, hi:S[1].v, lc:!strict, hc:!strict}]; }
    else { ans = v + " " + (strict ? "<" : "≤") + " " + t(S[0]) + " oder " + v + " " + (strict ? ">" : "≥") + " " + t(S[1]); iv = [{lo:-Infinity, hi:S[0].v, hc:!strict}, {lo:S[1].v, hi:Infinity, lc:!strict}]; }
    steps.push({why:"Die Parabel ist nach oben geöffnet: " + (below ? "**zwischen** den Nullstellen liegt sie unter der x-Achse" : "**außerhalb** der Nullstellen liegt sie über der x-Achse"), m:ans});
  } else if(S.length === 1){
    const x0 = S[0];
    if(rel === "<"){ ans = "keine Lösung"; iv = []; }
    else if(rel === "≤"){ ans = v + " = " + t(x0); iv = [{lo:x0.v, hi:x0.v, lc:true, hc:true}]; }
    else if(rel === ">"){ ans = v + " ≠ " + t(x0); iv = [{lo:-Infinity, hi:x0.v}, {lo:x0.v, hi:Infinity}]; }
    else { ans = "alle Zahlen"; iv = [{lo:-Infinity, hi:Infinity}]; }
    steps.push({why:"Die Parabel berührt die x-Achse nur in $" + v + " = " + t(x0) + "$ und ist sonst darüber", m:ans});
  } else {
    if(below){ ans = "keine Lösung"; iv = []; } else { ans = "alle Zahlen"; iv = [{lo:-Infinity, hi:Infinity}]; }
    steps.push({why:"Keine Nullstellen: Die nach oben geöffnete Parabel liegt ganz über der x-Achse", m:ans});
  }
  return {ineq:true, iv, ansText:ans, sols:S};
}

/* ---------- Wurzel-, Exponential-, Log-, Trig- und Betragsgleichungen ---------- */
function findF(n, pred){ if(!n || typeof n !== "object") return null; if(pred(n)) return n; for(const k of ["l", "r", "a"]){ const r = n[k] && findF(n[k], pred); if(r) return r; } return null; }
function countF(n, pred){ if(!n || typeof n !== "object") return 0; return (pred(n) ? 1 : 0) + ["l", "r", "a"].reduce((a, k)=>a + (n[k] ? countF(n[k], pred) : 0), 0); }
// ein Glied (mit Faktor) vom Rest trennen: L = c·T + Rest
function isolate(side, pred){
  const S = summandsOf(side);
  const i = S.findIndex(s=>findF(s.node, pred));
  if(i < 0 || S.filter(s=>findF(s.node, pred)).length > 1) return null;
  const t = S[i], rest = S.filter((_, j)=>j !== i);
  // Faktor davor: c · T oder T
  let c = Q(t.neg ? -1 : 1), T = t.node;
  if(T.k === "*" && !hasVar(T.l) && pred(strip(T.r))){ c = qmul(c, evalQ(T.l)); T = strip(T.r); }
  else if(T.k === "*" && !hasVar(T.r) && pred(strip(T.l))){ c = qmul(c, evalQ(T.r)); T = strip(T.l); }
  else if(T.k === "/" && !hasVar(T.r) && pred(strip(T.l))){ c = qdiv(c, evalQ(T.r)); T = strip(T.l); }
  T = strip(T);
  if(!pred(T)) return null;
  const restP = toPoly(joinSummands(rest.length ? rest : [{neg:false, node:N(0)}]));
  if(!restP) return null;
  return {c, T, rest:restP};
}
function probeCheck(n0, n1, v, x){
  const a = evalN(n0, {[v]:Q(x)}), b = evalN(n1, {[v]:Q(x)});
  // Gleitkomma-Werte für die Probe
  const A = isFinite(a) ? a : evalN(n0, {[v]:{f:x}}), Bv = isFinite(b) ? b : evalN(n1, {[v]:{f:x}});
  return {a:A, b:Bv, ok:isFinite(A) && isFinite(Bv) && Math.abs(A - Bv) < 1e-7 * Math.max(1, Math.abs(A))};
}
function sqrtSolve(Ln, Rn, v, ctx){
  const {dec, steps} = ctx;
  const isSq = n => n.k === "f" && n.f === "sqrt" && hasVar(n.a);
  let side = countF(Ln, isSq) ? Ln : Rn, other = side === Ln ? Rn : Ln;
  if(countF(side, isSq) !== 1 || countF(other, isSq) > 1) return null;
  const I = isolate(side, isSq);
  const O = toPoly(other);
  if(!I || !O) {
    // zwei Wurzeln (√a = √b): direkt quadrieren
    if(countF(other, isSq) === 1 && isSq(strip(side)) && isSq(strip(other))){
      const A = toPoly(strip(side).a), Bp = toPoly(strip(other).a); if(!A || !Bp) return null;
      steps.push({why:"Beide Seiten **quadrieren**", op:"| ( )²", m:eqm(pT(A, dec), pT(Bp, dec))});
      return probe(solvePolyEq(A, Bp, v, ctx), Ln, Rn, v, ctx);
    }
    return null;
  }
  const A = toPoly(I.T.a); if(!A) return null;
  let rhs = psub(O, I.rest);
  const sqT = text(I.T);
  if(!pIsZero(I.rest)) steps.push({why:"Die Wurzel allein auf eine Seite bringen", op:"| " + (sgn(I.rest.get("") || Q(1)) < 0 && I.rest.size === 1 ? "+ " + pT(pscale(I.rest, Q(-1)), dec) : "− " + (I.rest.size > 1 ? "(" + pT(I.rest, dec) + ")" : pT(I.rest, dec))), m:eqm(text(I.c && !isOne(I.c) ? B("*", qN(I.c, dec), I.T, {imp:true}) : I.T), pT(rhs, dec))});
  if(!isOne(I.c)){ rhs = pscale(rhs, qinv(I.c)); steps.push({why:"Durch " + opNum(I.c, dec) + " teilen", op:"| : " + opNum(I.c, dec), m:eqm(sqT, pT(rhs, dec))}); }
  if(pIsConst(rhs) && sgn(pConstVal(rhs)) < 0){
    steps.push({why:"Eine Wurzel ist nie negativ: **keine Lösung**.", m:"L = { }"});
    return {sols:[], none:true};
  }
  const R2 = pmul(rhs, rhs);
  steps.push({why:"Beide Seiten **quadrieren** (dabei können Scheinlösungen entstehen – darum am Ende die Probe!)", op:"| ( )²", m:eqm(pT(A, dec), pT(R2, dec))});
  return probe(solvePolyEq(A, R2, v, ctx), Ln, Rn, v, ctx);
}
function probe(r, Ln, Rn, v, ctx){
  const good = [];
  (r.sols || []).forEach(s=>{
    const c = probeCheck(Ln, Rn, v, s.v);
    ctx.steps.push({why:"**Probe** mit $" + v + " = " + text(s.node) + "$: links " + fmtFloat(c.a, 3) + ", rechts " + fmtFloat(c.b, 3) + (c.ok ? " ✓ passt" : " ✗ – Scheinlösung, fällt weg"), m:fmtFloat(c.a, 3) + (c.ok ? " = " : " ≠ ") + fmtFloat(c.b, 3)});
    if(c.ok) good.push(s);
  });
  ctx.steps.push({why:"Ergebnis", m:setText(good)});
  return Object.assign({}, r, {sols:good, none:!good.length});
}
function expSolve(Ln, Rn, v, ctx){
  const {dec, steps} = ctx;
  const isE = n => (n.k === "^" && !vars(n.l).size && hasVar(n.r)) || (n.k === "f" && n.f === "exp" && hasVar(n.a));
  let side = countF(Ln, isE) ? Ln : Rn, other = side === Ln ? Rn : Ln;
  if(countF(side, isE) !== 1 || hasVar(other)) return null;
  const I = isolate(side, isE); if(!I) return null;
  const O = toPoly(other); if(!O || !pIsConst(O)) return null;
  const base = I.T.k === "f" ? {f:Math.E} : evalQ(I.T.l);
  const isEuler = I.T.k === "f" || (I.T.l.k === "v" && I.T.l.n === "e") || (I.T.l.k === "c" && I.T.l.n === "e");
  const U = strip(I.T.k === "f" ? I.T.a : I.T.r), Up = toPoly(U);
  if(!Up) return null;
  let r = qsub(pConstVal(O), pConstVal(I.rest));
  const pw = text(I.T);
  if(!pIsZero(I.rest)) steps.push({why:"Die Potenz allein auf eine Seite bringen", op:"| " + (sgn(pConstVal(I.rest)) < 0 ? "+ " + qText(qneg(pConstVal(I.rest)), {dec}) : "− " + qText(pConstVal(I.rest), {dec})), m:eqm(text(isOne(I.c) ? I.T : B("*", qN(I.c, dec), I.T, {imp:true})), text(qN(r, dec)))});
  if(!isOne(I.c)){ r = qdiv(r, I.c); steps.push({why:"Durch " + opNum(I.c, dec) + " teilen", op:"| : " + opNum(I.c, dec), m:eqm(pw, text(qN(r, dec)))}); }
  if(sgn(r) <= 0){ steps.push({why:"Eine Potenz mit positiver Basis ist immer positiv: **keine Lösung**.", m:"L = { }"}); return {sols:[], none:true}; }
  if(sgn(base) <= 0 || qeq(base, Q(1))) return null;
  // gleiche Basis? r = b^k
  let k = null;
  if(!isF(base) && !isF(r)) for(let e = -12; e <= 12; e++){ if(qeq(qpow(base, Q(e)), r)){ k = Q(e); break; } }
  if(!k && !isF(base) && !isF(r)) for(const q of [2, 3]) for(let e = -12; e <= 12; e++){ if(e % q && qeq(qpow(base, Q(e, q)), r)){ k = Q(e, q); break; } }
  let uval;
  if(k){
    steps.push({why:"Als Potenz mit gleicher Basis schreiben: $" + text(qN(r, dec)) + " = " + text(B("^", I.T.l, P(qN(k, dec)))).replace(/\((\d+)\)$/, "$1") + "$ – dann müssen die Hochzahlen gleich sein (**Exponentenvergleich**)", m:eqm(text(U), text(qN(k, dec)))});
    uval = k;
  } else {
    const lv = Math.log(val(r)) / Math.log(val(base));
    if(isEuler) steps.push({why:"**Logarithmieren** mit dem natürlichen Logarithmus ln", op:"| ln", m:eqm(text(U), "ln(" + text(qN(r, dec)) + ")") + " ≈ " + fmtFloat(lv, 4)});
    else steps.push({why:"**Logarithmieren**: $" + text(U) + " = log_" + qText(base) + "(" + text(qN(r, dec)) + ") = ln(" + text(qN(r, dec)) + ") / ln(" + qText(base, {dec:true}) + ")$", op:"| log", m:eqm(text(U), "ln(" + text(qN(r, dec)) + ")/ln(" + qText(base, {dec:true}) + ")") + " ≈ " + fmtFloat(lv, 4)});
    uval = {f:lv};
  }
  if(U.k === "v") return {sols:[k ? sol(k, dec) : numSol(val(uval))], approx:!k};
  const c2 = Object.assign({}, ctx, {dec:dec || !k});
  const res = linSolve(Up, pconst(uval), v, Object.assign(c2, {rel:"="}));
  if(!k) res.sols = res.sols.map(s=>numSol(s.v)), res.approx = true;
  return res;
}
function logSolve(Ln, Rn, v, ctx){
  const {dec, steps} = ctx;
  const isL = n => n.k === "f" && (n.f === "ln" || n.f === "log" || n.f === "lg") && hasVar(n.a);
  let side = countF(Ln, isL) ? Ln : Rn, other = side === Ln ? Rn : Ln;
  if(countF(side, isL) !== 1 || hasVar(other)) return null;
  const I = isolate(side, isL); if(!I) return null;
  const O = toPoly(other); if(!O || !pIsConst(O)) return null;
  let r = qsub(pConstVal(O), pConstVal(I.rest));
  if(!pIsZero(I.rest)) steps.push({why:"Den Logarithmus allein auf eine Seite bringen", m:eqm(text(isOne(I.c) ? I.T : B("*", qN(I.c, dec), I.T, {imp:true})), text(qN(r, dec)))});
  if(!isOne(I.c)){ r = qdiv(r, I.c); steps.push({why:"Durch " + opNum(I.c, dec) + " teilen", op:"| : " + opNum(I.c, dec), m:eqm(text(I.T), text(qN(r, dec)))}); }
  const A = toPoly(I.T.a); if(!A) return null;
  const e = I.T.f === "ln";
  const value = e ? {f:Math.exp(val(r))} : qpow(Q(10), r);
  steps.push({why:e ? "Umkehren mit der e-Funktion: aus $ln(u) = r$ wird $u = e^r$" : "Umkehren: aus $log(u) = r$ wird $u = 10^r$", op:e ? "| e^( )" : "| 10^( )", m:eqm(pT(A, dec), (e ? "e^" : "10^") + (isInt(r) && sgn(r) >= 0 ? qText(r) : "(" + text(qN(r, dec)) + ")")) + (isF(value) ? " ≈ " + fmtFloat(val(value), 4) : " = " + text(qN(value, dec)))});
  const res = solvePolyEq(A, pconst(value), v, Object.assign({}, ctx, {rel:"=", dec:dec || isF(value)}));
  // Bedingung: Argument > 0
  const good = (res.sols || []).filter(s=>polyEval(A, v, s.v) > 0);
  if(good.length < (res.sols || []).length) steps.push({why:"Im Logarithmus muss eine positive Zahl stehen – eine Lösung fällt weg", m:setText(good)});
  if(isF(value)) res.approx = true;
  return Object.assign({}, res, {sols:good.map(s=>s.ex ? s : numSol(s.v)), none:!good.length});
}
function trigSolve(Ln, Rn, v, ctx){
  const {dec, steps} = ctx;
  const isT = n => n.k === "f" && ["sin", "cos", "tan"].includes(n.f) && hasVar(n.a);
  let side = countF(Ln, isT) ? Ln : Rn, other = side === Ln ? Rn : Ln;
  if(countF(side, isT) !== 1 || hasVar(other)) return null;
  const I = isolate(side, isT); if(!I) return null;
  if(strip(I.T.a).k !== "v") return null;
  const O = toPoly(other); if(!O || !pIsConst(O)) return null;
  let r = qsub(pConstVal(O), pConstVal(I.rest));
  if(!pIsZero(I.rest)) steps.push({why:"Den " + I.T.f + "-Term allein auf eine Seite bringen", m:eqm(text(isOne(I.c) ? I.T : B("*", qN(I.c, dec), I.T, {imp:true})), text(qN(r, dec)))});
  if(!isOne(I.c)){ r = qdiv(r, I.c); steps.push({why:"Durch " + opNum(I.c, dec) + " teilen", op:"| : " + opNum(I.c, dec), m:eqm(text(I.T), text(qN(r, dec)))}); }
  const x = val(r), f = I.T.f, rad = !!ctx.rad;
  const U = rad ? 1 : 180 / Math.PI, full = rad ? 2 * Math.PI : 360, half = full / 2;
  if((f === "sin" || f === "cos") && Math.abs(x) > 1 + 1e-12){ steps.push({why:"$" + f + "$ liegt immer zwischen −1 und 1: **keine Lösung**.", m:"L = { }"}); return {sols:[], none:true}; }
  const inv = {sin:Math.asin, cos:Math.acos, tan:Math.atan}[f](Math.max(-1, Math.min(1, x)) === x || f === "tan" ? x : Math.sign(x)) * U;
  const nrm = a => { a = a % full; if(a < -1e-9) a += full; return Math.abs(a - full) < 1e-9 ? 0 : a; };
  let S = f === "sin" ? [inv, half - inv] : f === "cos" ? [inv, -inv] : [inv, inv + half];
  S = S.map(nrm).filter((a, i, A)=>A.findIndex(b=>Math.abs(a - b) < 1e-9) === i).sort((a, b)=>a - b);
  const unit = rad ? "" : "°";
  const show = a => rad ? fmtFloat(a, 4) : fmtFloat(a, 2) + "°";
  steps.push({why:"Mit der Umkehrfunktion ($" + f + "^(−1)$ auf dem Taschenrechner) den ersten Winkel bestimmen", m:eqm(v + "_1", show(nrm(inv)))});
  steps.push({why:f === "sin" ? "Der Sinus hat im Bereich " + (rad ? "0 bis 2π" : "0° bis 360°") + " meistens zwei Lösungen: $" + (rad ? "π" : "180°") + " − " + v + "_1$" : f === "cos" ? "Der Kosinus ist symmetrisch: zweite Lösung $" + (rad ? "2π" : "360°") + " − " + v + "_1$" : "Der Tangens wiederholt sich alle " + (rad ? "π" : "180°") + ": zweite Lösung $" + v + "_1 + " + (rad ? "π" : "180°") + "$", m:S.map((a, i)=>v + "_" + (i + 1) + " = " + show(a)).join(" ; ").split(" ; ").slice(-1)[0]});
  return {sols:S.map(a=>({node:rad ? N({f:a}, true) : B("*", N(fromFloat(Math.round(a * 100) / 100), true), N(1), {deg:true}), v:a, ex:Math.abs(a - Math.round(a)) < 1e-9, deg:!rad})).map(s=>(s.deg ? Object.assign(s, {node:{k:"deg", a:N(fromFloat(Math.round(s.v * 100) / 100), true)}}) : s)), approx:true, periodic:true};
}
function absSolve(Ln, Rn, v, ctx){
  const {dec, steps} = ctx;
  const isA = n => (n.k === "abs" || (n.k === "f" && n.f === "abs")) && hasVar(n.a);
  let side = countF(Ln, isA) ? Ln : Rn, other = side === Ln ? Rn : Ln;
  if(countF(side, isA) !== 1 || hasVar(other)) return null;
  const I = isolate(side, isA); if(!I) return null;
  const O = toPoly(other); if(!O || !pIsConst(O)) return null;
  let r = qdiv(qsub(pConstVal(O), pConstVal(I.rest)), I.c);
  const A = toPoly(I.T.a); if(!A) return null;
  if(!pIsZero(I.rest) || !isOne(I.c)) steps.push({why:"Den Betrag allein auf eine Seite bringen", m:eqm(text(I.T), text(qN(r, dec)))});
  if(sgn(r) < 0){ steps.push({why:"Ein Betrag ist nie negativ: **keine Lösung**.", m:"L = { }"}); return {sols:[], none:true}; }
  steps.push({why:"Der Betrag ist " + text(qN(r, dec)) + ", wenn innen $" + text(qN(r, dec)) + "$ **oder** $" + text(qN(qneg(r), dec)) + "$ steht. Zwei Fälle:", m:eqm(pT(A, dec), text(qN(r, dec))) + " ∨ " + eqm(pT(A, dec), text(qN(qneg(r), dec)))});
  const c1 = Object.assign({}, ctx, {steps:[]}), c2 = Object.assign({}, ctx, {steps:[]});
  const r1 = solvePolyEq(A, pconst(r), v, c1), r2 = isZero(r) ? {sols:[]} : solvePolyEq(A, pconst(qneg(r)), v, c2);
  c1.steps.forEach(s=>steps.push(Object.assign({}, s, {why:"1. Fall: " + s.why})));
  c2.steps.forEach(s=>steps.push(Object.assign({}, s, {why:"2. Fall: " + s.why})));
  return {sols:tidySols((r1.sols || []).concat(r2.sols || []))};
}

/* ---------- Gleichung lösen (Hauptfunktion) ---------- */
function prepSide(n){ return n; }
function pickVar(ns){
  const S = new Set(); ns.forEach(n=>vars(n, S));
  const vs = [...S];
  return vs;
}
function simplifySides(Ln, Rn, ctx){
  const {steps} = ctx;
  let Ls = [], Rs = [];
  try{ if(toPoly(Ln)) Ls = termSteps(Ln, {short:false}).steps; }catch(e){}
  try{ if(toPoly(Rn)) Rs = termSteps(Rn, {short:false}).steps; }catch(e){}
  const n = Math.max(Ls.length, Rs.length);
  const lt = i => Ls.length ? Ls[Math.min(i, Ls.length - 1)].m : text(Ln);
  const rt = i => Rs.length ? Rs[Math.min(i, Rs.length - 1)].m : text(Rn);
  for(let i = 0; i < n; i++){
    const w = [Ls[i] && Ls[i].why, Rs[i] && Rs[i].why].filter(Boolean);
    const why = [...new Set(w)].join(" · ");
    steps.push({why:(Ls[i] && Rs[i] ? "Beide Seiten: " : Ls[i] ? "Links: " : "Rechts: ") + why, m:eqm(lt(i), rt(i), ctx.rel)});
  }
}
function solveEquation(s, o){
  o = o || {};
  const R = parseRel(s);
  if(R.ops.length !== 1) throw new Error("Bitte genau ein = (oder <, >) eingeben.");
  const rel = R.ops[0] === "≈" ? "=" : R.ops[0];
  const [Ln, Rn] = R.parts;
  const vs = pickVar([Ln, Rn]);
  if(!vs.length) throw new Error("In der Gleichung kommt keine Variable vor.");
  let v = o.v || (vs.length === 1 ? vs[0] : vs.includes("x") ? "x" : null);
  if(!v || (vs.length > 1 && !o.v)) throw new Error("Mehrere Variablen (" + vs.join(", ") + "): Für ein Gleichungssystem die Gleichungen mit ; trennen.");
  const dec = usesDec(Ln) || usesDec(Rn);
  const ctx = {dec, steps:[], rel, method:o.method || "pq", rad:o.rad};
  const Lp = toPoly(Ln), Rp = toPoly(Rn);
  let res = null, kind = "";
  if(Lp && Rp){
    simplifySides(Ln, Rn, ctx);
    const d = pdeg(psub(Lp, Rp), v);
    if(rel !== "=" && rel !== "≠"){
      kind = d <= 1 ? "Lineare Ungleichung" : d === 2 ? "Quadratische Ungleichung" : "Ungleichung";
      if(d <= 1){ res = linSolve(Lp, Rp, v, ctx); res.ineq = true; }
      else if(d === 2) res = quadIneq(Lp, Rp, v, ctx);
      else throw new Error("Ungleichungen ab Grad 3 kann ich noch nicht lösen.");
    } else {
      kind = d <= 1 ? "Lineare Gleichung" : d === 2 ? "Quadratische Gleichung" : "Gleichung " + d + ". Grades";
      res = solvePolyEq(Lp, Rp, v, ctx);
    }
  } else if(rel === "=") {
    const tries = [["Bruchgleichung", ()=>varDens(Ln, varDens(Rn)).length ? ratSolve(Ln, Rn, v, ctx) : null],
      ["Wurzelgleichung", ()=>sqrtSolve(Ln, Rn, v, ctx)], ["Exponentialgleichung", ()=>expSolve(Ln, Rn, v, ctx)],
      ["Logarithmusgleichung", ()=>logSolve(Ln, Rn, v, ctx)], ["Trigonometrische Gleichung", ()=>trigSolve(Ln, Rn, v, ctx)],
      ["Betragsgleichung", ()=>absSolve(Ln, Rn, v, ctx)]];
    for(const [k, f] of tries){
      const save = ctx.steps.length;
      let r = null; try{ r = f(); }catch(e){ r = null; }
      if(r){ res = r; kind = k; break; }
      ctx.steps.length = save;
    }
    if(!res){
      kind = "Gleichung";
      const f = x => { const env = {[v]:{f:x}}; return evalN(Ln, env) - evalN(Rn, env); };
      res = numSolve(f, v, ctx);
    }
  } else throw new Error("Diese Ungleichung kann ich noch nicht lösen.");
  const S = res.sols || [];
  let answer;
  if(res.ineq && res.iv) answer = res.ansText;
  else if(res.ineq) answer = res.all ? "alle Zahlen" : res.none ? "keine Lösung" : v + " " + res.rel + " " + text(S[0].node);
  else answer = res.all ? "L = ℝ (alle Zahlen)" : !S.length ? "L = { } (keine Lösung)" : setText(S, v);
  if(!res.ineq && S.length && !res.all){
    const last = ctx.steps[ctx.steps.length - 1];
    if(!last || last.m !== answer) ctx.steps.push({why:S.length > 1 ? "Lösungsmenge" : "Lösung", m:answer});
    // ungefähre Werte dazu
    const ap = S.filter(x=>x.ex && /√|\//.test(text(x.node)) && !/^−?\d+\/\d+$/.test(text(x.node)));
    if(ap.length) ctx.steps[ctx.steps.length - 1].m += " ≈ {" + S.map(x=>fmt2(x.v)).join("; ") + "}";
  }
  if(res.ineq && !res.iv && ctx.steps.length && ctx.steps[ctx.steps.length - 1].m !== answer) ctx.steps.push({why:"Lösung: alle Zahlen, für die das gilt", m:answer});
  return {kind, title:kind, steps:ctx.steps, sols:S, all:!!res.all, none:!S.length && !res.all, answer, v, ineq:!!res.ineq, rel:res.rel, iv:res.iv, approx:!!res.approx, periodic:!!res.periodic, D:res.D,
    plot:{f:"(" + text(Ln) + ") − (" + text(Rn) + ")", L:text(Ln), R:text(Rn), v}};
}

/* ========================================================================
   9. Lineare Gleichungssysteme (2 oder 3 Variablen)
   ======================================================================== */
const ROMAN = ["I", "II", "III", "IV"];
function vorder(a, b){ const o = "xyzabcdmnpqrstuvw"; const i = o.indexOf(a[0]), j = o.indexOf(b[0]); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || vcmp(a, b); }
function substNode(n, v, val){
  if(!n || typeof n !== "object") return n;
  if(n.k === "v" && varKey(n) === v) return isNegLead(val) || prec(val) <= 2 ? P(val) : val;
  let ch = false; const o = Object.assign({}, n);
  ["l", "r", "a"].forEach(k=>{ if(n[k]){ o[k] = substNode(n[k], v, val); if(o[k] !== n[k]) ch = true; } });
  if(!ch) return n;
  if(o.k === "*") o.dot = true, o.imp = false;
  return o;
}
// Zeile: {c:{x:Q, y:Q}, r:Q}
function rowOf(p, vs){ const c = {}; vs.forEach(v=>c[v] = Q(0)); let r = Q(0); for(const [k, q] of p){ if(!k) r = qneg(q); else { const o = mvars(k), ks = Object.keys(o); if(ks.length !== 1 || o[ks[0]] !== 1) return null; c[ks[0]] = qadd(c[ks[0]], q); } } return {c, r}; }
function rowText(row, vs, dec){
  const p = new Map(); vs.forEach(v=>{ if(!isZero(row.c[v])) p.set(mkey({[v]:1}), row.c[v]); });
  return eqm(pT(p, dec), text(qN(row.r, dec)));
}
function rowScale(row, f){ const c = {}; for(const v in row.c) c[v] = qmul(row.c[v], f); return {c, r:qmul(row.r, f)}; }
function rowAdd(a, b, f){ const c = {}; for(const v in a.c) c[v] = qadd(a.c[v], qmul(b.c[v], f)); return {c, r:qadd(a.r, qmul(b.r, f))}; }
// Ist die Gleichung schon nach einer Variablen aufgelöst? (y = 2x − 1)
function solvedFor(Ln, Rn, vs){
  for(const [A, Bn] of [[Ln, Rn], [Rn, Ln]]){
    if(A.k === "v" && vs.includes(varKey(A)) && !vars(Bn).has(varKey(A))) return {v:varKey(A), expr:Bn};
  }
  return null;
}
function solveSystem(lines, o){
  o = o || {};
  const E = lines.map(s=>{ const R = parseRel(s); if(R.ops.length !== 1 || R.ops[0] !== "=") throw new Error("Jede Zeile braucht genau ein =."); return {L:R.parts[0], R:R.parts[1], src:s}; });
  const S = new Set(); E.forEach(e=>{ vars(e.L, S); vars(e.R, S); });
  const vs = [...S].sort(vorder);
  if(vs.length < 2 || vs.length > 3) throw new Error("Gleichungssysteme mit 2 oder 3 Variablen kann ich lösen.");
  if(E.length !== vs.length) throw new Error(vs.length + " Variablen brauchen " + vs.length + " Gleichungen (mit ; trennen).");
  const dec = E.some(e=>usesDec(e.L) || usesDec(e.R));
  const steps = [];
  const rows = E.map((e, i)=>{
    const Lp = toPoly(e.L), Rp = toPoly(e.R);
    if(!Lp || !Rp) throw new Error("Gleichung " + ROMAN[i] + " ist nicht linear.");
    const row = rowOf(psub(Lp, Rp), vs);
    if(!row) throw new Error("Gleichung " + ROMAN[i] + " ist nicht linear (" + vs.join(", ") + " nur einfach, nicht im Quadrat oder miteinander mal).");
    return row;
  });
  E.forEach((e, i)=>steps.push({lab:ROMAN[i], why:i ? "" : "Die Gleichungen nummerieren", m:text(e.L) + " = " + text(e.R)}));
  let res;
  if(vs.length === 2){
    const sf = E.map(e=>solvedFor(e.L, e.R, vs));
    let method = o.method || (sf[0] && sf[1] && sf[0].v === sf[1].v ? "gleich" : (sf[0] || sf[1]) ? "ein" : "add");
    if(method === "gleich" && !(sf[0] && sf[1] && sf[0].v === sf[1].v)) method = (sf[0] || sf[1]) ? "ein" : "add";
    if(method === "ein" && !(sf[0] || sf[1])) method = "add";
    res = method === "gleich" ? gleichsetzen(E, sf, vs, rows, steps, dec) : method === "ein" ? einsetzen(E, sf, vs, rows, steps, dec) : addieren(rows, vs, steps, dec);
    res.method = {gleich:"Gleichsetzungsverfahren", ein:"Einsetzungsverfahren", add:"Additionsverfahren"}[method];
  } else { res = gauss(rows, vs, steps, dec); res.method = "Gauß-Verfahren (Additionsverfahren)"; }
  let answer;
  if(res.none) answer = "L = { } (keine Lösung)";
  else if(res.inf) answer = "unendlich viele Lösungen";
  else answer = "L = {(" + vs.map(v=>text(qN(res.sol[v], dec))).join(" | ") + ")}";
  steps.push({why:res.none ? "Widerspruch: Das System hat **keine Lösung**." : res.inf ? "Die Gleichungen sagen dasselbe: **unendlich viele Lösungen**." : "Lösung (als " + (vs.length === 3 ? "Zahlentripel" : "Zahlenpaar") + ")", m:answer.replace(" (keine Lösung)", "")});
  if(!res.none && !res.inf){
    // Probe
    E.forEach((e, i)=>{
      const env = {}; vs.forEach(v=>env[v] = res.sol[v]);
      let L = e.L, R = e.R; vs.forEach(v=>{ L = substNode(L, v, qN(res.sol[v], dec)); R = substNode(R, v, qN(res.sol[v], dec)); });
      const a = evalQ(L, env), b = evalQ(R, env), ok = qeq(a, b);
      steps.push({lab:ROMAN[i], why:i ? "" : "**Probe:** Lösung in jede Gleichung einsetzen", m:text(L) + " = " + text(R) + (ok ? "  ✓" : "  ✗")});
    });
  }
  return {kind:"Lineares Gleichungssystem", title:"Lineares Gleichungssystem (" + res.method + ")", method:res.method, steps, vs, sol:res.sol, none:!!res.none, inf:!!res.inf, answer,
    plot:vs.length === 2 ? {lines:E.map(e=>({L:text(e.L), R:text(e.R)})), vs, pt:res.sol && !res.none && !res.inf ? [val(res.sol[vs[0]]), val(res.sol[vs[1]])] : null} : null};
}
// eine Gleichung mit nur einer Variablen lösen und Schritte anhängen
function solve1(row, v, steps, dec, lab){
  const L = poly([[mkey({[v]:1}), row.c[v]]]), R = pconst(row.r);
  const st = [];
  const r = linSolve(L, R, v, {dec, steps:st, rel:"="});
  st.forEach(s=>steps.push(Object.assign({lab}, s)));
  return r;
}
function backSub(E, idx, vs, known, steps, dec){
  // bekannte Werte in Gleichung idx einsetzen, nach der fehlenden Variablen auflösen
  const e = E[idx];
  let L = e.L, R = e.R;
  Object.keys(known).forEach(v=>{ L = substNode(L, v, qN(known[v], dec)); R = substNode(R, v, qN(known[v], dec)); });
  const miss = vs.find(v=>known[v] === undefined);
  steps.push({lab:ROMAN[idx], why:Object.keys(known).map(v=>"$" + v + " = " + text(qN(known[v], dec)) + "$").join(" und ") + " in " + ROMAN[idx] + " einsetzen", m:text(L) + " = " + text(R)});
  const st = [], ctx = {dec, steps:st, rel:"="};
  simplifySides(L, R, ctx);
  const r = linSolve(toPoly(L), toPoly(R), miss, ctx);
  st.forEach(s=>steps.push(Object.assign({lab:ROMAN[idx]}, s)));
  return r.x;
}
function addieren(rows, vs, steps, dec){
  let [I, II] = rows;
  // Brüche weg
  // Variable mit dem kleinsten gemeinsamen Vielfachen eliminieren
  const score = v => { const a = I.c[v], b = II.c[v]; if(isZero(a) || isZero(b)) return 0; if(isF(a) || isF(b)) return 1e9; return lcm(Math.abs(a.n) * b.d, Math.abs(b.n) * a.d); };
  let el = vs[1];
  if(isZero(I.c[vs[0]]) || isZero(II.c[vs[0]])) el = vs[0];
  else if(isZero(I.c[vs[1]]) || isZero(II.c[vs[1]])) el = vs[1];
  else el = score(vs[1]) <= score(vs[0]) ? vs[1] : vs[0];
  const keep = vs.find(v=>v !== el);
  if(steps[0].m !== rowText(I, vs, dec) || steps[1].m !== rowText(II, vs, dec)) steps.push({why:"Ordnen (Standardform): Variablen links, Zahlen rechts", lab:"I", m:rowText(I, vs, dec)}, {why:"", lab:"II", m:rowText(II, vs, dec)});
  let single, labS;
  if(isZero(I.c[el]) || isZero(II.c[el])){
    // eine Gleichung hat die Variable schon nicht mehr
    const which = isZero(I.c[el]) ? 0 : 1;
    single = which ? II : I; labS = ROMAN[which];
  } else {
    const a = qabs(I.c[el]), b = qabs(II.c[el]);
    let f1 = Q(1), f2 = Q(1);
    if(!qeq(a, b)){
      if(isInt(a) && isInt(b)){ const l = lcm(a.n, b.n); f1 = Q(l / a.n); f2 = Q(l / b.n); }
      else { f1 = b; f2 = a; }
    }
    const same = sgn(I.c[el]) === sgn(II.c[el]);
    const I2 = rowScale(I, f1), II2 = rowScale(II, f2);
    if(!isOne(f1) || !isOne(f2)){
      steps.push({why:"Die Gleichungen so malnehmen, dass vor $" + el + "$ dieselbe Zahl steht" + (same ? "" : " (mit verschiedenem Vorzeichen)"), lab:isOne(f1) ? "I" : "I · " + opNum(f1, dec), m:rowText(I2, vs, dec)});
      steps.push({why:"", lab:isOne(f2) ? "II" : "II · " + opNum(f2, dec), m:rowText(II2, vs, dec)});
    }
    single = same ? rowAdd(I2, II2, Q(-1)) : rowAdd(I2, II2, Q(1));
    labS = same ? "I − II" : "I + II";
    steps.push({why:(same ? "Gleichungen **voneinander abziehen**" : "Gleichungen **addieren**") + ": $" + el + "$ fällt weg", lab:labS, m:rowText(single, vs, dec)});
  }
  if(isZero(single.c[keep])){
    const none = !isZero(single.r);
    steps.push({why:none ? "Es bleibt eine falsche Aussage" : "Es bleibt eine wahre Aussage", m:"0 " + (none ? "≠" : "=") + " " + text(qN(single.r, dec)).replace(/^0$/, "0")});
    return none ? {none:true} : {inf:true};
  }
  const r = solve1(single, keep, steps, dec, labS);
  const known = {[keep]:r.x};
  const idx = !isZero(I.c[el]) ? 0 : 1;
  const sol = {[keep]:r.x};
  const E2 = [{L:polyNode(new Map(vs.filter(v=>!isZero(rows[0].c[v])).map(v=>[mkey({[v]:1}), rows[0].c[v]])), {dec}), R:qN(rows[0].r, dec)}, {L:polyNode(new Map(vs.filter(v=>!isZero(rows[1].c[v])).map(v=>[mkey({[v]:1}), rows[1].c[v]])), {dec}), R:qN(rows[1].r, dec)}];
  sol[el] = backSub(E2, idx, vs, known, steps, dec);
  return {sol};
}
function einsetzen(E, sf, vs, rows, steps, dec){
  const k = sf[0] ? 0 : 1, other = 1 - k, s = sf[k];
  const ins = substNode(E[other].L, s.v, P(s.expr)), insR = substNode(E[other].R, s.v, P(s.expr));
  const fix = n => n.k === "p" && n.a.k === "p" ? n.a : n;
  steps.push({lab:ROMAN[k] + " in " + ROMAN[other], why:"**Einsetzen:** $" + s.v + "$ aus " + ROMAN[k] + " in " + ROMAN[other] + " einsetzen", m:text(ins).replace(/\(\((.*?)\)\)/g, "($1)") + " = " + text(insR).replace(/\(\((.*?)\)\)/g, "($1)")});
  const keep = vs.find(v=>v !== s.v);
  const st = [], ctx = {dec, steps:st, rel:"="};
  simplifySides(ins, insR, ctx);
  const Lp = toPoly(ins), Rp = toPoly(insR);
  const r = linSolve(Lp, Rp, keep, ctx);
  st.forEach(x=>steps.push(Object.assign({lab:ROMAN[other]}, x)));
  if(r.none) return {none:true};
  if(r.all) return {inf:true};
  const sub = substNode(s.expr, keep, qN(r.x, dec));
  const yv = evalQ(sub);
  steps.push({lab:ROMAN[k], why:"$" + keep + " = " + text(qN(r.x, dec)) + "$ in " + ROMAN[k] + " einsetzen und ausrechnen", m:s.v + " = " + text(sub) + " = " + text(qN(yv, dec))});
  return {sol:{[keep]:r.x, [s.v]:yv}};
}
function gleichsetzen(E, sf, vs, rows, steps, dec){
  const u = sf[0].v, keep = vs.find(v=>v !== u);
  steps.push({lab:"I = II", why:"**Gleichsetzen:** Beide Gleichungen sind nach $" + u + "$ aufgelöst, also müssen die rechten Seiten gleich sein", m:text(sf[0].expr) + " = " + text(sf[1].expr)});
  const st = [], ctx = {dec, steps:st, rel:"="};
  simplifySides(sf[0].expr, sf[1].expr, ctx);
  const r = linSolve(toPoly(sf[0].expr), toPoly(sf[1].expr), keep, ctx);
  st.forEach(x=>steps.push(Object.assign({lab:"I = II"}, x)));
  if(r.none) return {none:true};
  if(r.all) return {inf:true};
  const sub = substNode(sf[0].expr, keep, qN(r.x, dec));
  const yv = evalQ(sub);
  steps.push({lab:"I", why:"$" + keep + " = " + text(qN(r.x, dec)) + "$ in I einsetzen", m:u + " = " + text(sub) + " = " + text(qN(yv, dec))});
  return {sol:{[keep]:r.x, [u]:yv}};
}
// 3×3: Gauß (Stufenform), ganze Zahlen
function gauss(rows, vs, steps, dec){
  let R = rows.map(r=>r);
  const L = ["I", "II", "III"];
  if([0, 1, 2].some(i=>steps[i].m !== rowText(R[i], vs, dec))) steps.push({why:"Ordnen (Standardform): Variablen links, Zahlen rechts", lab:"I", m:rowText(R[0], vs, dec)}, {why:"", lab:"II", m:rowText(R[1], vs, dec)}, {why:"", lab:"III", m:rowText(R[2], vs, dec)});
  const elim = (a, b, v) => {
    // b so mit a kombinieren, dass v wegfällt (ganzzahlig)
    const x = R[a].c[v], y = R[b].c[v];
    if(isZero(y)) return null;
    let fa, fb;
    if(isInt(x) && isInt(y)){ const l = lcm(Math.abs(x.n), Math.abs(y.n)); fb = Q(l / Math.abs(y.n)); fa = Q(-Math.sign(x.n) * Math.sign(y.n) * l / Math.abs(x.n)); }
    else { fb = qabs(x); fa = qmul(Q(-sgn(x) * sgn(y)), qabs(y)); }
    const nr = rowAdd(rowScale(R[b], fb), R[a], fa);
    const lab = (isOne(fb) ? "" : opNum(fb, dec) + " · ") + L[b] + (sgn(fa) < 0 ? " − " : " + ") + (isOne(qabs(fa)) ? "" : text(qN(qabs(fa), dec)) + " · ") + L[a];
    return {nr, lab};
  };
  // Zeile mit x ≠ 0 nach oben
  let p = R.findIndex(r=>!isZero(r.c[vs[0]]));
  if(p < 0) return {inf:true};
  if(p !== 0){ [R[0], R[p]] = [R[p], R[0]]; steps.push({why:"Gleichungen tauschen, damit oben " + vs[0] + " vorkommt", m:rowText(R[0], vs, dec), lab:"I"}); }
  for(const b of [1, 2]){
    const e = elim(0, b, vs[0]); if(!e) continue;
    R[b] = e.nr; steps.push({why:b === 1 ? "$" + vs[0] + "$ aus II und III entfernen" : "", lab:e.lab, m:rowText(R[b], vs, dec)});
  }
  if(isZero(R[1].c[vs[1]]) && !isZero(R[2].c[vs[1]])){ [R[1], R[2]] = [R[2], R[1]]; }
  if(!isZero(R[1].c[vs[1]])){
    const e = elim(1, 2, vs[1]);
    if(e){ R[2] = e.nr; steps.push({why:"$" + vs[1] + "$ aus III entfernen (jetzt Stufenform)", lab:e.lab, m:rowText(R[2], vs, dec)}); }
  }
  if(isZero(R[2].c[vs[2]])){ const none = !isZero(R[2].r); steps.push({why:none ? "Falsche Aussage" : "Wahre Aussage", m:"0 " + (none ? "≠" : "=") + " " + text(qN(R[2].r, dec))}); return none ? {none:true} : {inf:true}; }
  const sol = {};
  const z = solve1(R[2], vs[2], steps, dec, "III"); sol[vs[2]] = z.x;
  // y aus II
  const back = (row, v, lab) => {
    let rest = row.r; const known = [];
    vs.forEach(w=>{ if(w !== v && sol[w] !== undefined && !isZero(row.c[w])){ rest = qsub(rest, qmul(row.c[w], sol[w])); known.push(w); } });
    steps.push({lab, why:known.map(w=>"$" + w + " = " + text(qN(sol[w], dec)) + "$").join(" und ") + " einsetzen", m:eqm(monoText(row.c[v], v, dec), text(qN(rest, dec)))});
    const x = qdiv(rest, row.c[v]);
    if(!isOne(row.c[v])) steps.push({lab, why:"Durch " + opNum(row.c[v], dec) + " teilen", m:eqm(v, text(qN(x, dec)))});
    return x;
  };
  if(isZero(R[1].c[vs[1]])) return {inf:true};
  sol[vs[1]] = back(R[1], vs[1], "II");
  sol[vs[0]] = back(R[0], vs[0], "I");
  return {sol};
}

/* ========================================================================
   10. Ableiten, Integrieren, Funktionen untersuchen
   ======================================================================== */
const isC = (n, v) => !vars(n).has(v);
const ZERO = () => N(0), ONE = () => N(1);
// einfache Vereinfachung nach dem Ableiten
function simp(n){
  if(!n || typeof n !== "object") return n;
  const s = Object.assign({}, n);
  ["l", "r", "a"].forEach(k=>{ if(n[k]) s[k] = simp(n[k]); });
  if(n.args) s.args = n.args.map(simp);
  const num = x => x.k === "n" ? x.v : x.k === "fr" ? Q(x.n, x.d) : null;
  const z = x => { const q = num(x); return q && isZero(q); }, one = x => { const q = num(x); return q && isOne(q); };
  switch(s.k){
    case "p": if(["n", "v", "f", "fr", "p", "^", "c"].includes(s.a.k) || (s.a.k === "*" && !hasSum(s.a) && !isNegLead(s.a))) return s.a; return s;
    case "+": if(z(s.l)) return s.r; if(z(s.r)) return s.l; if(num(s.l) && num(s.r)) return coefNode(qadd(num(s.l), num(s.r))); if(s.r.k === "neg") return simp(B("-", s.l, s.r.a)); if(isNegLead(s.r) && (s.r.k === "n" || s.r.k === "fr")) return B("-", s.l, coefNode(qneg(num(s.r)))); return s;
    case "-": if(z(s.r)) return s.l; if(z(s.l)) return simp(NEG(s.r)); if(num(s.l) && num(s.r)) return coefNode(qsub(num(s.l), num(s.r))); return s;
    case "*":
      if(z(s.l) || z(s.r)) return N(0);
      if(one(s.l)) return s.r; if(one(s.r)) return s.l;
      if(num(s.l) && num(s.r)) return coefNode(qmul(num(s.l), num(s.r)));
      if(num(s.r) && !num(s.l)) return simp(B("*", s.r, s.l, {imp:true}));
      if(num(s.l) && s.r.k === "*" && num(s.r.l)) return simp(B("*", coefNode(qmul(num(s.l), num(s.r.l))), s.r.r, {imp:true}));
      if(num(s.l) && sgn(num(s.l)) < 0 && isOne(qneg(num(s.l)))) return NEG(s.r);
      if(s.l.k === "neg") return simp(NEG(B("*", s.l.a, s.r, {imp:s.imp})));
      if(s.r.k === "neg") return simp(NEG(B("*", s.l, s.r.a, {imp:s.imp})));
      // 1/u · w = w/u
      if(s.l.k === "/" && one(s.l.l)) return B("/", s.r, s.l.r);
      if(s.r.k === "/" && one(s.r.l)) return B("/", s.l, s.r.r);
      // c · x^(−k) = c/x^k
      if(s.r.k === "^" && num(s.r.r) && sgn(num(s.r.r)) < 0){ const den = simp(B("^", s.r.l, coefNode(qneg(num(s.r.r))))); return num(s.l) && sgn(num(s.l)) < 0 ? NEG(B("/", coefNode(qneg(num(s.l))), den)) : B("/", s.l, den); }
      // Zahl nach vorn: sin(x²) · 2x → 2x · sin(x²)
      if(!num(s.l) && s.r.k === "*" && num(s.r.l) && !hasSum(s.r)) return B("*", s.r, s.l, {dot:true});
      if(num(s.l)) return Object.assign(s, {imp:true, dot:false});
      return s;
    case "/": if(z(s.l)) return N(0); if(one(s.r)) return s.l; if(num(s.l) && num(s.r)) return coefNode(qdiv(num(s.l), num(s.r)));
      { const pl = toPoly(s.l), pr = toPoly(s.r);
        if(pl && pr && pl.size === 1 && pr.size === 1){ const [kl, cl] = [...pl][0], [kr, cr] = [...pr][0]; const o = mvars(kl), d = mvars(kr); let ok = true; for(const w in d){ o[w] = (o[w] || 0) - d[w]; if(o[w] < 0) ok = false; } if(ok) return polyNode(poly([[mkey(o), qdiv(cl, cr)]])); } }
      if(num(s.l) && s.r.k === "*" && num(s.r.l)){ const q = qdiv(num(s.l), num(s.r.l)); if(!isF(q)) return isInt(q) ? B("/", N(q), s.r.r) : B("/", N(q.n), B("*", N(q.d), s.r.r, {imp:true})); }
      return s;
    case "^": if(z(s.r)) return N(1); if(one(s.r)) return s.l; if(num(s.l) && num(s.r)) { const q = qpow(num(s.l), num(s.r)); if(!isF(q)) return coefNode(q); } return s;
    case "neg": if(s.a.k === "neg") return s.a.a; { const q = num(s.a); if(q) return coefNode(qneg(q)); }
      if(s.a.k === "^" && num(s.a.r) && sgn(num(s.a.r)) < 0) return NEG(B("/", N(1), simp(B("^", s.a.l, coefNode(qneg(num(s.a.r)))))));
      return s;
  }
  return s;
}
// Ableitung (symbolisch). rules: gesammelte Regelnamen
function deriv(n, v, rules){
  rules = rules || new Set();
  const D = x => deriv(x, v, rules);
  if(isC(n, v)){ return N(0); }
  switch(n.k){
    case "v": return N(1);
    case "p": return D(n.a);
    case "neg": return NEG(D(n.a));
    case "+": case "-": rules.add("Summenregel"); return B(n.k, D(n.l), D(n.r));
    case "*": {
      if(isC(n.l, v)){ rules.add("Faktorregel"); return B("*", n.l, D(n.r), {dot:true}); }
      if(isC(n.r, v)){ rules.add("Faktorregel"); return B("*", n.r, D(n.l), {dot:true}); }
      rules.add("Produktregel");
      return B("+", B("*", D(n.l), n.r, {dot:true}), B("*", n.l, D(n.r), {dot:true}));
    }
    case "/": {
      if(isC(n.r, v)){ rules.add("Faktorregel"); return B("/", D(n.l), n.r); }
      if(isC(n.l, v)){
        // c / u = c · u^(−1)
        rules.add("Potenzregel");
        const c = evalQ(n.l), u = strip(n.r);
        if(u.k === "v") return qeq(c, Q(1)) ? NEG(B("^", u, N(-2))) : B("*", coefNode(qneg(c)), B("^", u, N(-2)), {imp:true});
        if(u.k === "^" && strip(u.l).k === "v" && isC(u.r, v)){ const k = evalQ(u.r); return B("*", coefNode(qneg(qmul(c, k))), B("^", strip(u.l), coefNode(qneg(qadd(k, Q(1))))), {imp:true}); }
        rules.add("Kettenregel");
        return B("/", B("*", coefNode(qneg(c)), P(tidy(D(u))), {imp:true}), B("^", P(u), N(2)));
      }
      rules.add("Quotientenregel");
      const wr = x => hasSum(x) && x.k !== "p" ? P(x) : x;
      return B("/", B("-", B("*", wr(tidy(D(n.l))), wr(n.r), {dot:true}), B("*", wr(n.l), wr(tidy(D(n.r))), {dot:true})), B("^", P(strip(n.r)), N(2)));
    }
    case "^": {
      if(isC(n.r, v)){
        const k = evalQ(n.r);
        rules.add("Potenzregel");
        const inner = strip(n.l);
        const out = B("*", coefNode(k), B("^", inner.k === "v" ? inner : P(inner), coefNode(qsub(k, Q(1)))), {imp:true});
        if(inner.k === "v") return out;
        rules.add("Kettenregel");
        const di = tidy(D(inner));
        if(isC(di, v)){ const c = evalQ(di); return B("*", coefNode(qmul(k, c)), B("^", P(inner), coefNode(qsub(k, Q(1)))), {imp:true, chainShow:B("*", out, P(di), {dot:true})}); }
        return B("*", out, P(di), {dot:true});
      }
      if(isC(n.l, v)){
        const e = n.l.k === "v" && n.l.n === "e" || (n.l.k === "c" && n.l.n === "e");
        rules.add(e ? "e-Funktion bleibt beim Ableiten gleich" : "(a^x)' = ln(a) · a^x");
        const base = e ? n : B("*", F("ln", n.l), n, {dot:true});
        if(strip(n.r).k === "v") return base;
        rules.add("Kettenregel");
        const di = tidy(D(n.r));
        return isC(di, v) ? B("*", di, base, {imp:true}) : B("*", P(di), base, {dot:true});
      }
      // x^x: über e^(x ln x)
      rules.add("Kettenregel");
      return B("*", n, D(B("*", n.r, F("ln", n.l))), {dot:true});
    }
    case "f": {
      const u = strip(n.a), du = tidy(D(u)), chain = u.k !== "v";
      if(chain) rules.add("Kettenregel");
      let outer;
      switch(n.f){
        case "sin": rules.add("sin' = cos"); outer = F("cos", n.a); break;
        case "cos": rules.add("cos' = −sin"); outer = NEG(F("sin", n.a)); break;
        case "tan": rules.add("tan' = 1/cos²"); outer = B("/", N(1), B("^", F("cos", n.a), N(2))); break;
        case "exp": rules.add("e-Funktion bleibt beim Ableiten gleich"); outer = n; break;
        case "ln": rules.add("ln' = 1/x"); outer = B("/", N(1), u.k === "v" ? u : P(u)); break;
        case "sqrt": rules.add("Wurzel: (√x)' = 1/(2√x)"); outer = B("/", N(1), B("*", N(2), n, {imp:true})); break;
        case "log": case "lg": rules.add("log' = 1/(x · ln 10)"); outer = B("/", N(1), B("*", u.k === "v" ? u : P(u), F("ln", N(10)), {dot:true})); break;
        default: throw new Error("Ableitung von " + n.f + " kann ich nicht.");
      }
      return chain ? (isC(du, v) ? B("*", du, outer, {imp:true}) : B("*", outer, P(du), {dot:true})) : outer;
    }
  }
  throw new Error("Das kann ich nicht ableiten.");
}
// Ergebnis hübsch: Polynom → geordnet; sonst vereinfachen
const powSum = n => !!n && typeof n === "object" && ((n.k === "^" && hasSum(n.l) && !(n.r.k === "n" && isOne(n.r.v))) || ["l", "r", "a"].some(k=>powSum(n[k])));
function tidy(n, dec){
  const p = powSum(n) ? null : toPoly(n);
  if(p) return polyNode(p, {dec});
  let s = n;
  if(["+", "-", "*", "/"].includes(n.k)){ s = Object.assign({}, n, {l:tidy(n.l, dec), r:tidy(n.r, dec)}); if(n.k === "/" && hasSum(s.l) && s.l.k !== "p") s.l = P(s.l); }
  for(let i = 0; i < 4; i++) s = simp(s);
  return s;
}
// Ableitung mit Lösungsweg
function derivSteps(n0, v, o){
  o = o || {}; v = v || "x";
  const dec = usesDec(n0);
  const steps = [];
  const name = o.name || "f";
  const p = powSum(n0) ? null : toPoly(n0);
  if(p && onlyVar(p, v)){
    // gliedweise: Potenzregel
    const ks = termOrder(p);
    const parts = [], res = new Map();
    ks.forEach(k=>{
      const c = p.get(k), e = mvars(k)[v] || 0;
      if(e === 0) return;
      const nc = qmul(c, Q(e));
      parts.push({c, e, nc});
      padd1(res, e - 1 ? mkey({[v]:e - 1}) : "", nc);
    });
    steps.push({why:"**Potenzregel** $(x^n)' = n · x^(n−1)$ für jedes Glied (die Zahl davor bleibt stehen, eine Zahl allein fällt weg)", m:name + "'(" + v + ") = " + (parts.length ? parts.map((t, i)=>{
      const cs = text(qN(qabs(t.c), dec)), sg = sgn(t.c) < 0 ? (i ? " − " : "−") : (i ? " + " : "");
      return sg + (isOne(qabs(t.c)) ? "" : cs + " · ") + t.e + (t.e - 1 > 1 ? " · " + v + "^" + (t.e - 1) : t.e - 1 === 1 ? " · " + v : "");
    }).join("") : "0")});
    const out = polyNode(res, {dec});
    steps.push({why:"Ausrechnen", m:name + "'(" + v + ") = " + text(out)});
    return {steps:dedupe(steps), node:out, poly:res, rules:["Potenzregel", "Faktorregel", "Summenregel"]};
  }
  const rules = new Set();
  const raw = deriv(n0, v, rules);
  const r = [...rules];
  const RT = {"Kettenregel":"äußere mal innere Ableitung", "Produktregel":"(u·v)' = u'v + uv'", "Quotientenregel":"(u/v)' = (u'v − uv')/v²"};
  steps.push({why:"Regeln: " + r.map(x=>"**" + x + "**" + (RT[x] ? " (" + RT[x] + ")" : "")).join(", "), m:name + "'(" + v + ") = " + text(raw.chainShow || raw)});
  if(raw.chainShow) steps.push({why:"Zusammenfassen", m:name + "'(" + v + ") = " + text(raw)});
  const out = tidy(raw, dec);
  if(text(out) !== text(raw)) steps.push({why:"Vereinfachen", m:name + "'(" + v + ") = " + text(out)});
  return {steps, node:out, rules:r};
}
// Stammfunktion (Polynome und Grundfunktionen)
function antideriv(n, v){
  const p = toPoly(n);
  if(p && onlyVar(p, v)){
    const res = new Map();
    for(const [k, c] of p){ const e = mvars(k)[v] || 0; padd1(res, mkey({[v]:e + 1}), qdiv(c, Q(e + 1))); }
    return {node:polyNode(res), poly:res};
  }
  // Summe gliedweise
  const S = summandsOf(n);
  if(S.length > 1){
    const parts = S.map(s=>antideriv(s.node, v));
    if(parts.some(x=>!x)) return null;
    return {node:tidy(joinSummands(S.map((s, i)=>({neg:s.neg, node:parts[i].node})))), parts};
  }
  let c = Q(1), T = strip(n);
  if(T.k === "*" && isC(T.l, v)){ c = evalQ(T.l); T = strip(T.r); }
  const lin = u => { const q = toPoly(u); return q && onlyVar(q, v) && pdeg(q, v) === 1 ? cof(q, v, 1) : null; };
  const k = (x => x && (isC(x, v) ? null : lin(x)));
  let F0 = null;
  if(T.k === "f"){
    const a = k(strip(T.a)); if(!a) return null;
    const f = qdiv(c, a);
    if(T.f === "sin") F0 = B("*", coefNode(qneg(f)), F("cos", T.a), {imp:true});
    if(T.f === "cos") F0 = B("*", coefNode(f), F("sin", T.a), {imp:true});
    if(T.f === "exp") F0 = B("*", coefNode(f), T, {imp:true});
  } else if(T.k === "^" && (T.l.k === "v" && T.l.n === "e" || T.l.k === "c")){
    const a = k(strip(T.r)); if(!a) return null;
    F0 = B("*", coefNode(qdiv(c, a)), T, {imp:true});
  } else if(T.k === "/" && isC(T.l, v) && strip(T.r).k === "v"){
    F0 = B("*", coefNode(qmul(c, evalQ(T.l))), F("ln", {k:"abs", a:strip(T.r)}), {imp:true});
  }
  return F0 ? {node:tidy(F0)} : null;
}
function integralSteps(n0, v, a, b){
  v = v || "x";
  const steps = [];
  const F0 = antideriv(n0, v);
  if(!F0) throw new Error("Für diese Funktion finde ich keine Stammfunktion.");
  steps.push({why:F0.poly ? "**Stammfunktion** bilden: $x^n$ wird zu $x^(n+1)/(n+1)$ (Probe: Ableiten ergibt wieder f)" : "**Stammfunktion** mit den Grundintegralen ($∫ sin(x) = −cos(x)$, $∫ cos(x) = sin(x)$, $∫ e^x = e^x$, $∫ 1/x = ln|x|$)", m:"F(" + v + ") = " + text(F0.node) + (a === undefined ? " + C" : "")});
  if(a === undefined) return {steps, node:F0.node, answer:"F(" + v + ") = " + text(F0.node) + " + C"};
  const Fa = evalQ(F0.node, {[v]:a, $rad:true}), Fb = evalQ(F0.node, {[v]:b, $rad:true});
  const sub = (x) => text(substNode(F0.node, v, qN(x)));
  steps.push({why:"**Hauptsatz:** obere Grenze einsetzen minus untere Grenze einsetzen", m:"∫ = F(" + qText(b) + ") − F(" + qText(a) + ")"});
  steps.push({why:"Einsetzen", m:"(" + sub(b) + ") − (" + sub(a) + ")"});
  const r = qsub(Fb, Fa);
  steps.push({why:"Ausrechnen", m:text(qN(Fb)) + " − " + (sgn(Fa) < 0 ? "(" + text(qN(Fa)) + ")" : text(qN(Fa))) + " = " + text(qN(r)) + (!isF(r) && !isInt(r) ? " ≈ " + fmt2(val(r)) : "")});
  return {steps, node:F0.node, value:r, answer:"∫ = " + text(qN(r)) + (!isF(r) && !isInt(r) ? " ≈ " + fmt2(val(r)) : "")};
}

/* ---------- Funktionen untersuchen ---------- */
function fnSections(n0, v, o){
  o = o || {}; v = v || "x";
  const dec = usesDec(n0);
  const p = toPoly(n0);
  const secs = [];
  const fT = text(n0);
  const fx = x => evalN(n0, {[v]:{f:x}, $rad:true});
  if(p && onlyVar(p, v)){
    const d = pdeg(p, v);
    const a = cof(p, v, d);
    if(d <= 1){
      const m = cof(p, v, 1), b = cof(p, v, 0);
      secs.push({h:"Lineare Funktion", steps:[{why:"Form $f(x) = mx + b$: **Steigung** $m = " + text(qN(m, dec)) + "$, **y-Achsenabschnitt** $b = " + text(qN(b, dec)) + "$", m:"f(" + v + ") = " + pT(p, dec)},
        {why:isZero(m) ? "Steigung 0: Die Gerade ist waagerecht." : "Steigungsdreieck: 1 nach rechts, " + qText(qabs(m), {dec:true}) + (sgn(m) > 0 ? " nach oben (steigend)" : " nach unten (fallend)"), m:"m = " + text(qN(m, dec))},
        {why:"Schnittpunkt mit der y-Achse", m:"S_y(0 | " + text(qN(b, dec)) + ")"}]});
      if(!isZero(m)){
        const c = {dec, steps:[], rel:"="};
        const r = linSolve(p, new Map(), v, c);
        secs.push({h:"Nullstelle", steps:[{why:"$f(x) = 0$ setzen", m:eqm(pT(p, dec), "0")}].concat(c.steps, [{why:"Schnittpunkt mit der x-Achse", m:"N(" + text(r.sols[0].node) + " | 0)"}]), sols:r.sols});
      }
      return {kind:"Lineare Funktion", secs, d, poly:p};
    }
    if(d === 2){
      const b = cof(p, v, 1), c = cof(p, v, 0);
      const xs = qdiv(qneg(b), qmul(Q(2), a)), ys = qsub(c, qdiv(qmul(b, b), qmul(Q(4), a)));
      const st = [];
      st.push({why:"**Öffnung:** $a = " + text(qN(a, dec)) + "$ " + (sgn(a) > 0 ? "> 0: nach **oben** geöffnet" : "< 0: nach **unten** geöffnet") + (Math.abs(val(a)) > 1 ? ", gestreckt (schmaler)" : Math.abs(val(a)) < 1 ? ", gestaucht (breiter)" : ", Normalparabel-Form"), m:"f(" + v + ") = " + pT(p, dec)});
      // quadratische Ergänzung
      const inner = fromCoeffs([Q(0), qdiv(b, a), Q(1)], v);
      const h = qdiv(qdiv(b, a), Q(2));
      if(!isOne(a)) st.push({why:"**Quadratische Ergänzung:** $a$ ausklammern (nur bei den $x$-Gliedern)", m:"f(" + v + ") = " + text(qN(a, dec)) + "(" + pT(inner, dec) + ")" + (isZero(c) ? "" : (sgn(c) < 0 ? " − " : " + ") + text(qN(qabs(c), dec)))});
      const hh = qmul(h, h);
      st.push({why:(isOne(a) ? "**Quadratische Ergänzung:** " : "") + "Die Hälfte der Zahl vor $x$ ist $" + text(qN(h, dec)) + "$; ihr Quadrat $" + text(qN(hh, dec)) + "$ ergänzen und gleich wieder abziehen", m:"f(" + v + ") = " + (isOne(a) ? "" : text(qN(a, dec)) + "(") + pT(inner, dec) + " + " + text(qN(hh, dec)) + " − " + text(qN(hh, dec)) + (isOne(a) ? "" : ")") + (isZero(c) ? "" : (sgn(c) < 0 ? " − " : " + ") + text(qN(qabs(c), dec)))});
      const sq = "(" + v + (sgn(h) < 0 ? " − " : " + ") + text(qN(qabs(h), dec)) + ")^2";
      st.push({why:"Binomische Formel rückwärts und zusammenfassen: **Scheitelpunktform** $f(x) = a(x − d)^2 + e$", m:"f(" + v + ") = " + (isOne(a) ? "" : (qeq(a, Q(-1)) ? "−" : text(qN(a, dec)))) + sq + (isZero(ys) ? "" : (sgn(ys) < 0 ? " − " : " + ") + text(qN(qabs(ys), dec)))});
      st.push({why:"Scheitelpunkt ablesen (Vorzeichen in der Klammer umdrehen!)", m:"S(" + text(qN(xs, dec)) + " | " + text(qN(ys, dec)) + ")"});
      secs.push({h:"Scheitelpunkt", steps:st, S:[xs, ys]});
      const c2 = {dec, steps:[], method:o.method || "pq"};
      c2.steps.push({why:"Nullstellen: $f(x) = 0$ setzen", m:eqm(pT(p, dec), "0")});
      const r = quadSolve(p, v, c2);
      if((r.sols || []).length) c2.steps.push({why:"Schnittpunkte mit der x-Achse", m:r.sols.map((s, i)=>"N_" + (i + 1) + "(" + text(s.node) + " | 0)").join(" ; ").split(" ; ").join("; ")});
      secs.push({h:"Nullstellen", steps:c2.steps, sols:r.sols || []});
      secs.push({h:"Weitere Eigenschaften", steps:[{why:"Schnittpunkt mit der y-Achse: $f(0) = c$", m:"S_y(0 | " + text(qN(c, dec)) + ")"}, {why:"Symmetrieachse durch den Scheitelpunkt", m:v + " = " + text(qN(xs, dec))}, {why:sgn(a) > 0 ? "Tiefster Punkt ist der Scheitel: Wertebereich" : "Höchster Punkt ist der Scheitel: Wertebereich", m:"W = {y | y " + (sgn(a) > 0 ? "≥" : "≤") + " " + text(qN(ys, dec)) + "}"}]});
      return {kind:"Quadratische Funktion", secs, d, poly:p, S:[xs, ys]};
    }
    // Kurvendiskussion
    const ks = [...p.keys()].map(k=>mvars(k)[v] || 0);
    const even = ks.every(e=>e % 2 === 0), odd = ks.every(e=>e % 2 === 1);
    secs.push({h:"Symmetrie und Verlauf", steps:[{why:even ? "Nur gerade Hochzahlen: **achsensymmetrisch** zur y-Achse" : odd ? "Nur ungerade Hochzahlen: **punktsymmetrisch** zum Ursprung" : "Gerade und ungerade Hochzahlen gemischt: keine einfache Symmetrie", m:"f(" + v + ") = " + pT(p, dec)},
      {why:"Für sehr große und sehr kleine $x$ bestimmt das Glied mit der höchsten Hochzahl den Verlauf", m:"x → +∞: f(x) → " + (sgn(a) > 0 ? "+∞" : "−∞") + " ; x → −∞: f(x) → " + ((d % 2 === 0) === (sgn(a) > 0) ? "+∞" : "−∞")}]});
    const c1 = {dec, steps:[{why:"Nullstellen: $f(x) = 0$", m:eqm(pT(p, dec), "0")}], method:o.method || "pq"};
    const rN = polySolve(p, v, c1);
    secs.push({h:"Nullstellen", steps:c1.steps, sols:rN.sols || []});
    const d1 = derivSteps(n0, v, {name:"f"}), p1 = d1.poly;
    const d2 = derivSteps(d1.node, v, {name:"f'"}), p2 = d2.poly;
    const d3 = derivSteps(d2.node, v, {name:"f''"}), p3 = d3.poly;
    secs.push({h:"Ableitungen", steps:[{why:"Erste Ableitung (Steigung)", m:"f'(" + v + ") = " + pT(p1, dec)}, {why:"Zweite Ableitung (Krümmung)", m:"f''(" + v + ") = " + pT(p2, dec)}, {why:"Dritte Ableitung", m:"f'''(" + v + ") = " + pT(p3, dec)}]});
    const c2 = {dec, steps:[{why:"**Notwendige Bedingung:** $f'(x) = 0$", m:eqm(pT(p1, dec), "0")}], method:o.method || "pq"};
    const rE = polySolve(p1, v, c2);
    const ext = [];
    (rE.sols || []).forEach(s=>{
      const k = polyEval(p2, v, s.v), y = polyEval(p, v, s.v);
      const yq = s.ex && s.node.k === "n" || s.node.k === "fr" ? evalQ(n0, {[v]:s.node.k === "fr" ? Q(s.node.n, s.node.d) : s.node.v, $rad:true}) : {f:y};
      const kind = k > 1e-12 ? "Tiefpunkt" : k < -1e-12 ? "Hochpunkt" : "kein Extremum (Sattelpunkt prüfen)";
      c2.steps.push({why:"**Hinreichende Bedingung:** $f''(" + text(s.node) + ") " + (k > 1e-12 ? "> 0" : k < -1e-12 ? "< 0" : "= 0") + "$ → " + kind, m:"f''(" + text(s.node) + ") = " + fmtFloat(k, 3)});
      if(Math.abs(k) > 1e-12){ c2.steps.push({why:"y-Wert: in $f$ einsetzen", m:(k > 0 ? "T" : "H") + "(" + text(s.node) + " | " + (isF(yq) ? niceY(y, dec) : text(qN(yq, dec))) + ")"}); ext.push({x:s.v, y, t:k > 0 ? "T" : "H"}); }
    });
    if(!(rE.sols || []).length) c2.steps.push({why:"$f'$ wird nie 0: keine Extrempunkte", m:"—"});
    secs.push({h:"Extrempunkte", steps:c2.steps, pts:ext});
    if(pdeg(p2, v) >= 1){
      const c3 = {dec, steps:[{why:"**Notwendige Bedingung:** $f''(x) = 0$", m:eqm(pT(p2, dec), "0")}], method:o.method || "pq"};
      const rW = polySolve(p2, v, c3);
      const wp = [];
      (rW.sols || []).forEach(s=>{
        const k = polyEval(p3, v, s.v), y = polyEval(p, v, s.v);
        if(Math.abs(k) > 1e-12){ c3.steps.push({why:"$f'''(" + text(s.node) + ") ≠ 0$ → **Wendepunkt**", m:"W(" + text(s.node) + " | " + niceY(y, dec) + ")"}); wp.push({x:s.v, y}); }
        else c3.steps.push({why:"$f'''(" + text(s.node) + ") = 0$ – hier ist es kein sicherer Wendepunkt", m:v + " = " + text(s.node)});
      });
      secs.push({h:"Wendepunkte", steps:c3.steps, pts:wp});
    }
    return {kind:"Ganzrationale Funktion " + d + ". Grades", secs, d, poly:p};
  }
  // andere Funktionen: Ableitung, Nullstellen und Extrempunkte näherungsweise
  try{ const d1 = derivSteps(n0, v); secs.push({h:"Ableitung", steps:d1.steps}); }catch(e){}
  const TRIG = /(?:sin|cos|tan)\((?:[^()]|\([^()]*\))*\)/g;
  const per = /(?:sin|cos|tan)\(/.test(fT) && !fT.replace(TRIG, "T").includes(v);
  const onlyTan = per && !/sin\(|cos\(/.test(fT);
  const LO = per ? -2 * Math.PI - .01 : -10, HI = per ? 2 * Math.PI + .01 : 10, rng = per ? "−2π bis 2π" : "−10 bis 10";
  const P = specialPts(fx, LO, HI);
  const nx = x => {
    if(Math.abs(x) < 1e-6) return "0";
    if(per) for(const dn of [1, 2, 3, 4, 6]){
      const k = x / Math.PI * dn, z = Math.round(k);
      if(z && Math.abs(k - z) < 2e-5){ const g = gcd(z, dn), zz = z / g, dd = dn / g, sg = zz < 0 ? "−" : "", az = Math.abs(zz); return sg + (az === 1 ? "" : az) + "π" + (dd === 1 ? "" : "/" + dd); }
    }
    return fmtFloat(x, 3);
  };
  const Ns = P.filter(q=>q.t === "N"), Xs = P.filter(q=>q.t !== "N");
  const zs = Ns.map(q=>nx(q.x)), rl = z => /π|^−?\d+$/.test(z) ? " = " : " ≈ ";
  secs.push({h:"Nullstellen" + (zs.some(z=>/,/.test(z)) ? " (gerundet)" : ""), zs, steps:Ns.length ? [{why:"$f(x) = 0$: Vorzeichenwechsel gesucht und eingegrenzt (Bereich " + rng + ")", m:v + rl(zs[0]) + zs[0]}].concat(zs.slice(1).map(z=>({why:"", m:v + rl(z) + z}))) : [{why:"Im Bereich " + rng + " keine Nullstelle gefunden", m:"—"}]});
  const pts = Xs.map(q=>({x:q.x, y:q.y, t:q.t}));
  secs.push({h:"Extrempunkte" + (Xs.some(q=>/,/.test(nx(q.x) + fmtFloat(q.y, 3))) ? " (gerundet)" : ""), pts:[], steps:Xs.length ? [{why:"$f'(x) = 0$ mit **Vorzeichenwechsel** von $f'$: von + nach − ist ein Hochpunkt, von − nach + ein Tiefpunkt", m:Xs.map(q=>q.t + "(" + nx(q.x) + " | " + fmtFloat(q.y, 3) + ")")[0]}].concat(Xs.slice(1).map(q=>({why:"", m:q.t + "(" + nx(q.x) + " | " + fmtFloat(q.y, 3) + ")"}))) : [{why:"Im Bereich " + rng + " hat $f'$ keinen Vorzeichenwechsel: **keine Extrempunkte**", m:"—"}], ptsTxt:Xs.map(q=>q.t + "(" + nx(q.x) + " | " + fmtFloat(q.y, 3) + ")")});
  if(per) secs.push({h:"Periode", steps:[{why:"Winkelfunktion: Die Funktion ist **periodisch** – Nullstellen, Hoch- und Tiefpunkte wiederholen sich alle " + (onlyTan ? "π" : "2π") + " (hier im Bogenmaß gerechnet).", m:"f(" + v + " + " + (onlyTan ? "π" : "2π") + ") = f(" + v + ")"}]});
  const y0 = fx(0);
  if(isFinite(y0)) secs.push({h:"y-Achse", steps:[{why:"$f(0)$ ausrechnen", m:"S_y(0 | " + fmtFloat(y0, 3) + ")"}]});
  else secs.push({h:"y-Achse", steps:[{why:"$f(0)$ ist nicht definiert: **kein** Schnittpunkt mit der y-Achse", m:"—"}]});
  const kind = per ? "Trigonometrische Funktion" : /e\^|exp\(/.test(fT) ? "Exponentialfunktion" : /ln\(|log\(/.test(fT) ? "Logarithmusfunktion" : /√|sqrt/.test(fT) ? "Wurzelfunktion" : /\//.test(fT) ? "Gebrochenrationale Funktion" : "Funktion";
  return {kind, secs};
}
// Bruch mit kleinem Nenner erkennen (−0,5555… = −5/9)
function ratApprox(x, maxD){
  maxD = maxD || 1000;
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
  for(let i = 0; i < 30; i++){
    const a = Math.floor(b), h = a * h1 + h0, k = a * k1 + k0;
    if(k > maxD) break;
    h0 = h1; h1 = h; k0 = k1; k1 = k;
    if(Math.abs(x - h / k) < 1e-10) return Q(h, k);
    b = 1 / (b - a); if(!isFinite(b)) break;
  }
  return null;
}
function niceY(y, dec){ const q = ratApprox(y, 200); return q ? text(qN(q, dec)) : fmtFloat(y, 3); }
function valueTable(n0, v, xs){
  v = v || "x"; xs = xs || [-3, -2, -1, 0, 1, 2, 3];
  return xs.map(x=>{ const q = evalQ0(n0, v, x); return {x, y:q}; });
}
function evalQ0(n, v, x){ try{ const q = evalQ(n, {[v]:Q(x), $rad:true}); return isNaN(val(q)) ? null : q; }catch(e){ return null; } }

/* ========================================================================
   11. Weitere Rechner: Primfaktoren, ggT/kgV, Prozent, Zinsen, Einheiten, Runden
   ======================================================================== */
function primeFactors(n){
  const f = []; let m = Math.abs(n);
  for(let p = 2; p * p <= m; p++) while(m % p === 0){ f.push(p); m /= p; }
  if(m > 1) f.push(m);
  return f;
}
function powForm(fs){
  const c = {}; fs.forEach(p=>c[p] = (c[p] || 0) + 1);
  return Object.keys(c).map(Number).sort((a, b)=>a - b).map(p=>c[p] > 1 ? p + "^" + c[p] : String(p)).join(" · ");
}
function primeSteps(n){
  if(!Number.isInteger(n) || n < 2 || n > 1e12) throw new Error("Bitte eine ganze Zahl ab 2 eingeben.");
  const steps = []; let m = n;
  const fs = primeFactors(n);
  if(fs.length === 1){ steps.push({why:n + " lässt sich nur durch 1 und sich selbst teilen: **" + n + " ist eine Primzahl**.", m:String(n)}); return {kind:"Primzahl", steps, answer:n + " ist eine Primzahl", fs}; }
  fs.forEach(p=>{ steps.push({why:"Durch die kleinste Primzahl teilen, die passt: " + p, m:m + " : " + p + " = " + (m / p)}); m /= p; });
  steps.push({why:"Alle Primfaktoren malnehmen (gleiche als Potenz)", m:n + " = " + powForm(fs)});
  return {kind:"Primfaktorzerlegung", steps, answer:n + " = " + powForm(fs), fs};
}
function gcdSteps(nums, kind){
  nums = nums.map(x=>Math.abs(Math.round(x)));
  if(nums.length < 2 || nums.some(x=>!x)) throw new Error("Bitte mindestens zwei Zahlen (größer 0) eingeben.");
  const steps = [];
  const F = nums.map(primeFactors);
  nums.forEach((n, i)=>steps.push({why:i ? "" : "Jede Zahl in Primfaktoren zerlegen", m:n + " = " + (F[i].length ? powForm(F[i]) : "1")}));
  const cnt = fs => { const c = {}; fs.forEach(p=>c[p] = (c[p] || 0) + 1); return c; };
  const C = F.map(cnt), ps = [...new Set(F.flat())].sort((a, b)=>a - b);
  let r = 1; const used = [];
  ps.forEach(p=>{
    const e = kind === "ggT" ? Math.min(...C.map(c=>c[p] || 0)) : Math.max(...C.map(c=>c[p] || 0));
    if(e){ r *= Math.pow(p, e); used.push(e > 1 ? p + "^" + e : String(p)); }
  });
  if(kind === "ggT") steps.push({why:"**ggT:** nur die Primfaktoren, die in **allen** Zahlen vorkommen – jeweils mit der **kleinsten** Hochzahl", m:"ggT = " + (used.length ? used.join(" · ") + " = " + r : "1")});
  else steps.push({why:"**kgV:** **alle** Primfaktoren, die irgendwo vorkommen – jeweils mit der **größten** Hochzahl", m:"kgV = " + used.join(" · ") + " = " + r});
  if(kind === "ggT" && r === 1) steps.push({why:"Die Zahlen haben keinen gemeinsamen Teiler außer 1 (sie sind teilerfremd).", m:"ggT = 1"});
  if(nums.length === 2){
    const o = kind === "ggT" ? nums[0] * nums[1] / r : nums[0] * nums[1] / r;
    steps.push({why:"Tipp: ggT · kgV = " + nums[0] + " · " + nums[1] + " (gilt für zwei Zahlen)", m:(kind === "ggT" ? "kgV = " : "ggT = ") + nums[0] + " · " + nums[1] + " : " + r + " = " + o});
  }
  return {kind:kind === "ggT" ? "Größter gemeinsamer Teiler" : "Kleinstes gemeinsames Vielfaches", steps, answer:kind + " = " + r, value:Q(r)};
}
function divisorSteps(n){
  const d = divisors(n);
  const pairs = [];
  for(let i = 0; i < d.length && d[i] * d[i] <= n; i++) pairs.push(d[i] + " · " + (n / d[i]) + " = " + n);
  return {kind:"Teilermenge", steps:[{why:"Teiler paarweise suchen: immer zwei Zahlen, die malgenommen " + n + " ergeben", m:pairs.join(" ; ").split(" ; ")[0]}].concat(pairs.slice(1).map(p=>({why:"", m:p}))).concat([{why:"Alle Teiler (der Größe nach)", m:"T_" + n + " = {" + d.join("; ") + "}"}]), answer:"T = {" + d.join("; ") + "}"};
}
const numIn = s => parseFloat(String(s).replace(/\s/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
const nf = (x, d) => fmtFloat(x, d === undefined ? 2 : d);
// Prozentrechnung: Grundwert G, Prozentsatz p %, Prozentwert W
function percentSolve(s){
  const t = s.toLowerCase().replace(/prozent/g, "%").replace(/€|euro/g, " € ").replace(/\s+/g, " ").trim();
  const N1 = "(\\d+(?:[.,]\\d+)?)";
  let m;
  const steps = [];
  // 15 % von 80
  if((m = t.match(new RegExp(N1 + " ?% (?:von|aus) " + N1)))){
    const p = numIn(m[1]), G = numIn(m[2]), W = G * p / 100;
    steps.push({why:"Gesucht ist der **Prozentwert** $W$. Formel: $W = G · p/100$", m:"W = " + nf(G, 4) + " · " + nf(p, 4) + "/100"});
    steps.push({why:"Tipp: " + nf(p, 4) + " % = " + nf(p / 100, 6) + " als Dezimalzahl", m:"W = " + nf(G, 4) + " · " + nf(p / 100, 6) + " = " + nf(W, 4)});
    return {kind:"Prozentwert", steps, answer:"W = " + nf(W, 4), value:fromFloat(W)};
  }
  // wie viel % sind 12 von 80 · 12 von 80 in %
  if((m = t.match(new RegExp("(?:wie ?viel %? ?(?:sind|ist)? ?)?" + N1 + "(?: €)? von " + N1 + "(?: €)?(?: in %| sind wie ?viel %|\\?)?"))) && /%|wie ?viel/.test(t)){
    const W = numIn(m[1]), G = numIn(m[2]), p = W / G * 100;
    steps.push({why:"Gesucht ist der **Prozentsatz** $p$. Formel: $p = W/G · 100$", m:"p = " + nf(W, 4) + "/" + nf(G, 4) + " · 100"});
    steps.push({why:"Ausrechnen", m:"p = " + nf(W / G, 6) + " · 100 = " + nf(p, 3) + " %"});
    return {kind:"Prozentsatz", steps, answer:"p = " + nf(p, 3) + " %", value:fromFloat(Math.round(p * 1000) / 1000)};
  }
  // 12 sind 15 % (von wie viel)
  if((m = t.match(new RegExp(N1 + "(?: €)? (?:sind|ist|entsprechen|entspricht) " + N1 + " ?%")))){
    const W = numIn(m[1]), p = numIn(m[2]), G = W * 100 / p;
    steps.push({why:"Gesucht ist der **Grundwert** $G$ (das Ganze = 100 %). Formel: $G = W · 100/p$", m:"G = " + nf(W, 4) + " · 100/" + nf(p, 4)});
    steps.push({why:"Ausrechnen", m:"G = " + nf(G, 4)});
    return {kind:"Grundwert", steps, answer:"G = " + nf(G, 4), value:fromFloat(G)};
  }
  // Zinseszins: 2000 € zu 3 % für 5 Jahre
  if((m = t.match(new RegExp(N1 + " ?€? (?:zu|mit|bei) " + N1 + " ?%(?: zinsen)? (?:für|über|in) " + N1 + " jahr")))){
    const K = numIn(m[1]), p = numIn(m[2]), n = numIn(m[3]), q = 1 + p / 100, Kn = K * Math.pow(q, n);
    steps.push({why:"**Zinseszins:** Jedes Jahr wird mit dem Zinsfaktor $q = 1 + p/100$ malgenommen", m:"q = 1 + " + nf(p, 4) + "/100 = " + nf(q, 6)});
    steps.push({why:"Formel $K_n = K_0 · q^n$", m:"K_" + n + " = " + nf(K, 2) + " · " + nf(q, 6) + "^" + n});
    steps.push({why:"Ausrechnen (auf Cent runden)", m:"K_" + n + " ≈ " + nf(Kn, 2) + " €"});
    steps.push({why:"Davon sind Zinsen", m:nf(Kn, 2) + " − " + nf(K, 2) + " = " + nf(Kn - K, 2) + " €"});
    return {kind:"Zinseszins", steps, answer:"K ≈ " + nf(Kn, 2) + " €", value:fromFloat(Math.round(Kn * 100) / 100)};
  }
  // einfache Jahreszinsen: Zinsen für 2000 € bei 3 %
  if((m = t.match(new RegExp("zinsen (?:für|von|auf) " + N1 + " ?€? (?:zu|mit|bei) " + N1 + " ?%")))){
    const K = numIn(m[1]), p = numIn(m[2]), Z = K * p / 100;
    steps.push({why:"Jahreszinsen: $Z = K · p/100$", m:"Z = " + nf(K, 2) + " · " + nf(p, 4) + "/100 = " + nf(Z, 2) + " €"});
    return {kind:"Zinsen", steps, answer:"Z = " + nf(Z, 2) + " €", value:fromFloat(Z)};
  }
  // 80 um 15 % erhöhen / verringern
  if((m = t.match(new RegExp(N1 + " ?€?(?: [a-zäöüß,]+){0,6} (?:um|plus|\\+|minus|−|-) ?" + N1 + " ?%(?: (erhöh|vergrößer|steiger|mehr|teurer|verringer|reduzier|senk|weniger|billiger|rabatt|vermindert))?")))){
    const G = numIn(m[1]), p = numIn(m[2]);
    const down = /minus|−|-/.test(m[0].replace(/\d/g, "")) || /verringer|reduzier|senk|weniger|billiger|rabatt|vermindert/.test(t);
    const q = down ? 1 - p / 100 : 1 + p / 100, r = G * q;
    steps.push({why:(down ? "Verminderter" : "Vermehrter") + " Grundwert: mit dem **Wachstumsfaktor** malnehmen (" + (down ? "100 % − " : "100 % + ") + nf(p, 4) + " %)", m:"q = " + nf(q, 6)});
    steps.push({why:"Ausrechnen", m:nf(G, 4) + " · " + nf(q, 6) + " = " + nf(r, 4)});
    return {kind:down ? "Prozentuale Abnahme" : "Prozentuale Zunahme", steps, answer:nf(r, 4), value:fromFloat(Math.round(r * 1e6) / 1e6)};
  }
  return null;
}
// Einheiten
const UNIT_T = {
  len:{mm:0.001, cm:0.01, dm:0.1, m:1, km:1000},
  area:{"mm²":1e-6, "cm²":1e-4, "dm²":0.01, "m²":1, a:100, ha:10000, "km²":1e6},
  vol:{"mm³":1e-9, "cm³":1e-6, ml:1e-6, cl:1e-5, "dm³":0.001, l:0.001, hl:0.1, "m³":1},
  mass:{mg:0.001, g:1, kg:1000, t:1e6},
  time:{ms:0.001, s:1, sek:1, min:60, h:3600, std:3600, d:86400, tag:86400, tage:86400, woche:604800, wochen:604800, jahr:31536000, jahre:31536000},
  speed:{"m/s":1, "km/h":1 / 3.6}
};
function unitOf(u){
  u = u.replace(/2$/, "²").replace(/3$/, "³").replace("^2", "²").replace("^3", "³").toLowerCase();
  if(u === "liter") u = "l";
  for(const d in UNIT_T) if(UNIT_T[d][u] !== undefined) return {d, u, f:UNIT_T[d][u]};
  return null;
}
function convertSolve(s){
  const m = s.replace(/\s+/g, " ").replace(/\^([23])/g, "$1").match(/^(?:rechne |wandle )?(−?\d+(?:[.,]\d+)?) ?([a-zA-Zäöü²³\/]+[23]?) (?:in|zu|nach|=) ?([a-zA-Zäöü²³\/]+[23]?)(?: um)?\??$/i);
  if(!m) return null;
  const x = numIn(m[1].replace("−", "-")), A = unitOf(m[2]), Bu = unitOf(m[3]);
  if(!A || !Bu) return null;
  if(A.d !== Bu.d) throw new Error(m[2] + " und " + m[3] + " passen nicht zusammen (verschiedene Größen).");
  const r = x * A.f / Bu.f, k = A.f / Bu.f;
  const steps = [];
  const step = {len:10, area:100, vol:1000}[A.d];
  if(step) steps.push({why:A.d === "len" ? "Bei Längen ist die Umrechnungszahl **10** (mm → cm → dm → m), zu km 1000" : A.d === "area" ? "Bei Flächen ist die Umrechnungszahl **100** (mm² → cm² → dm² → m² → a → ha → km²)" : "Bei Volumen ist die Umrechnungszahl **1000** (mm³ → cm³ → dm³ → m³); 1 dm³ = 1 l, 1 cm³ = 1 ml", m:"1 " + A.u + " = " + nf(k, 9) + " " + Bu.u});
  else steps.push({why:A.d === "time" ? "Zeit: 1 min = 60 s, 1 h = 60 min, 1 Tag = 24 h" : A.d === "speed" ? "1 m/s = 3,6 km/h" : "1 t = 1000 kg, 1 kg = 1000 g, 1 g = 1000 mg", m:"1 " + A.u + " = " + nf(k, 9) + " " + Bu.u});
  steps.push({why:k >= 1 ? "In eine kleinere Einheit: **malnehmen**" : "In eine größere Einheit: **teilen**", m:k >= 1 ? nf(x, 6) + " · " + nf(k, 9) + " = " + nf(r, 9) : nf(x, 6) + " : " + nf(1 / k, 9) + " = " + nf(r, 9)});
  return {kind:"Einheiten umrechnen", steps, answer:nf(x, 6) + " " + A.u + " = " + nf(r, 9) + " " + Bu.u, value:fromFloat(Math.round(r * 1e9) / 1e9)};
}
function roundSolve(s){
  const t = s.toLowerCase().replace(/\s+/g, " ");
  let m = t.match(/runde (−?\d+(?:[.,]\d+)?) auf (\d+|eine|zwei|drei|vier) (?:nachkomma)?stelle/);
  const W = {eine:1, zwei:2, drei:3, vier:4};
  if(m){
    const x = numIn(m[1].replace("−", "-")), d = W[m[2]] || +m[2];
    const r = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    const nx = String(m[1]).replace(".", ",").split(",")[1] || "";
    const next = nx[d] || "0";
    return {kind:"Runden", steps:[{why:"Auf die Ziffer **nach** der " + d + ". Nachkommastelle schauen: " + next, m:m[1]}, {why:+next >= 5 ? "5 oder mehr: **aufrunden**" : "0 bis 4: **abrunden**", m:m[1] + " ≈ " + fmtFloat(r, d)}], answer:fmtFloat(r, d), value:fromFloat(r)};
  }
  m = t.match(/runde (−?\d+(?:[.,]\d+)?) auf (zehner|hunderter|tausender|zehntausender|ganze)/);
  if(m){
    const x = numIn(m[1].replace("−", "-")), p = {ganze:1, zehner:10, hunderter:100, tausender:1000, zehntausender:10000}[m[2]];
    const r = Math.round(x / p) * p;
    return {kind:"Runden", steps:[{why:"Auf die Stelle **rechts** neben den " + m[2].replace(/^./, c=>c.toUpperCase()) + "n schauen: 5 oder mehr → aufrunden, sonst abrunden", m:m[1] + " ≈ " + fmtFloat(r, 0)}], answer:fmtFloat(r, 0), value:Q(r)};
  }
  return null;
}

/* ========================================================================
   12. Aufgabe erkennen und lösen
   ======================================================================== */
const CMD = [
  [/^(?:bestimme |berechne )?(?:die )?ableitung(?:en)? (?:von )?|^leite (?:\S+ )?ab:?|^(?:bilde )?(?:die )?ableitung:?|^ableiten:?|^d\/dx/i, "d"],
  [/^(?:bestimme |berechne )?(?:die |eine )?stammfunktion (?:von )?|^integriere:?|^(?:berechne )?(?:das )?integral (?:von )?/i, "i"],
  [/^(?:faktorisiere|klammere (?:\S+ )?aus|ausklammern|zerlege in faktoren):?/i, "fac"],
  [/^(?:vereinfache|fasse (?:\S+ )?zusammen|zusammenfassen|multipliziere (?:\S+ )?aus|ausmultiplizieren|löse (?:die )?klammern? auf):?/i, "simp"],
  [/^(?:untersuche|kurvendiskussion|diskutiere|zeichne|skizziere)(?: (?:die )?funktion)?:?/i, "fn"],
  [/^(?:bestimme |berechne )?(?:den )?scheitel(?:punkt)?(?: von)?:?/i, "fn"],
  [/^(?:bestimme |berechne )?(?:die )?nullstellen?(?: von)?:?/i, "zero"],
  [/^(?:löse|bestimme (?:die )?lösung(?:smenge)?|berechne x):?/i, "solve"],
  [/^(?:berechne|rechne aus|rechne|wie viel ist|was ist|bestimme):?/i, ""]
];
function splitTop(s){
  const out = []; let d = 0, cur = "";
  for(const c of s){ if("([{".includes(c)) d++; if(")]}".includes(c)) d--; if((c === ";" || c === "\n") && d === 0){ out.push(cur); cur = ""; } else cur += c; }
  out.push(cur);
  return out.map(x=>x.trim()).filter(Boolean);
}
function wrapErr(f){ try{ return f(); }catch(e){ return {error:e.message}; } }
// Umwandeln: kürzen, Dezimalzahl ↔ Bruch, in Prozent
function convSolve(s){
  const t = s.trim().replace(/\s+/g, " ");
  const N = "(−?\\d+(?:[.,]\\d+)?)", F = "(\\d+)\\s*\\/\\s*(\\d+)";
  const kurz = (a, b, steps)=>{
    const g = gcd(a, b);
    if(g === 1){ steps.push({why:"Zähler und Nenner haben keinen gemeinsamen Teiler außer 1 – der Bruch ist **schon vollständig gekürzt**", m:a + "/" + b}); return [a, b]; }
    steps.push({why:"Größten gemeinsamen Teiler von Zähler und Nenner suchen", m:"ggT(" + a + "; " + b + ") = " + g});
    steps.push({why:"Zähler und Nenner **durch " + g + " teilen**", m:a + "/" + b + " = (" + a + " : " + g + ")/(" + b + " : " + g + ") = " + (a / g) + "/" + (b / g)});
    return [a / g, b / g];
  };
  let m;
  if((m = t.match(new RegExp("^(?:kürze|kürzen)(?: den bruch)?:? " + F + "(?: so weit wie möglich| vollständig)?$", "i")))){
    const a = +m[1], b = +m[2], steps = []; if(!b) return null;
    const [x, y] = kurz(a, b, steps);
    return {kind:"Bruch kürzen", steps, answer:y === 1 ? String(x) : x + "/" + y, value:Q(a, b)};
  }
  if((m = t.match(new RegExp("^(?:schreibe |wandle )?" + N + " (?:als|in(?: einen)?) (?:gekürzten |vollständig gekürzten )?bruch(?: um)?$", "i")))){
    const raw = m[1].replace("−", "-").replace(".", ","), neg = raw.startsWith("-"), parts = raw.replace("-", "").split(",");
    const dec = (parts[1] || "").length, p = Math.pow(10, dec), z = parseInt(parts[0] + (parts[1] || ""), 10), steps = [];
    if(!dec) return {kind:"Als Bruch", steps:[{why:"Eine ganze Zahl ist ein Bruch mit dem Nenner 1", m:raw + " = " + raw + "/1"}], answer:raw, value:Q(neg ? -z : z, 1)};
    steps.push({why:"Die Stellen nach dem Komma geben den Nenner: " + dec + (dec === 1 ? " Stelle → Zehntel" : dec === 2 ? " Stellen → Hundertstel" : " Stellen → Tausendstel"), m:raw + " = " + (neg ? "−" : "") + z + "/" + p});
    const [x, y] = kurz(z, p, steps);
    return {kind:"Dezimalzahl als Bruch", steps, answer:(neg ? "−" : "") + (y === 1 ? x : x + "/" + y), value:Q(neg ? -z : z, p)};
  }
  if((m = t.match(new RegExp("^(?:schreibe |wandle )?" + F + " (?:als|in(?: eine)?) (?:dezimalzahl|kommazahl)(?: um)?$", "i")))){
    const a = +m[1], b = +m[2]; if(!b) return null;
    const v = a / b, steps = [], ex = fromFloat(v), fin = !isF(ex);
    if([10, 100, 1000].includes(b)) steps.push({why:"Der Nenner ist " + b + ": einfach das Komma setzen", m:a + "/" + b + " = " + nf(v, 6)});
    else{
      const e = [10, 100, 1000, 10000].find(k=>k % b === 0);
      if(e) steps.push({why:"Auf den Nenner " + e + " **erweitern** (mal " + (e / b) + "), dann das Komma setzen", m:a + "/" + b + " = " + (a * e / b) + "/" + e + " = " + nf(v, 6)});
      else steps.push({why:"**Zähler durch Nenner teilen** (schriftlich oder im Kopf)" + (fin ? "" : " – die Ziffern wiederholen sich, also eine **periodische** Dezimalzahl"), m:a + " : " + b + (fin ? " = " : " ≈ ") + nf(v, 6)});
    }
    return {kind:"Bruch als Dezimalzahl", steps, answer:(fin ? "" : "≈ ") + nf(v, 6), value:fin ? ex : {f:v}, approx:!fin};
  }
  if((m = t.match(new RegExp("^(?:schreibe |wandle )?(?:" + F + "|" + N + ") (?:als|in) (?:prozent|%)(?: um)?$", "i")))){
    const v = m[1] ? +m[1] / +m[2] : numIn(m[3].replace("−", "-")), steps = [];
    if(m[1]) steps.push({why:"Erst als Dezimalzahl: Zähler durch Nenner teilen", m:m[1] + "/" + m[2] + " = " + nf(v, 6)});
    steps.push({why:"Prozent heißt „von Hundert“: **mal 100** nehmen", m:nf(v, 6) + " = " + nf(v * 100, 4) + " %"});
    return {kind:"In Prozent", steps, answer:nf(v * 100, 4) + " %", value:fromFloat(Math.round(v * 1e6) / 1e4)};
  }
  return null;
}
function solve(input, o){
  o = o || {};
  const raw0 = String(input || "").replace(/\u00a0/g, " ").trim();
  let s = normalize(raw0).trim();
  if(!s) throw new Error("Bitte eine Aufgabe eingeben.");
  s = s.replace(/^\s*(?:aufgabe\s*)?\d+[.)]\s+/i, "").replace(/^[a-h]\)\s*/i, "");
  // Teilaufgaben „a) … b) …“ und Zeilen-Nummern (I, II) wegnehmen
  if(/\n|\s\(?[b-h]\)\s/.test(s)){
    s = s.replace(/\s+(?=\(?[b-h]\)\s)/g, "\n").split("\n").map(l=>l.trim().replace(/^(?:aufgabe\s*)?\d{1,2}[.)]\s+/i, "").replace(/^\(?[a-h]\)\s*/i, "").replace(/^(?:I{1,3}|IV)\s*[.:)]?\s+(?=[^]*=)/, "")).filter(Boolean).join("\n");
  }
  // Wörter-Aufgaben
  let r;
  if(/bruch|dezimal|kommazahl|prozent|%|kürze/i.test(s) && (r = convSolve(s))) return finish(r, s);
  // gemischte Zahl „1 1/2“ → (1 + 1/2)
  s = s.replace(/(^|[^\d,.\/^·:])(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d,.]|\s*[\/^(])/g, "$1($2 + $3/$4)");
  const low = s.toLowerCase();
  if(/primfaktor|zerlege .* in primfaktoren|ist \d+ (?:eine )?primzahl/.test(low)){ const n = parseInt(low.replace(/^\D*/, ""), 10); return finish(primeSteps(n), s); }
  if(/^(?:alle )?teiler (?:von )?\d+|teilermenge/.test(low)){ const n = parseInt(low.replace(/^\D*/, ""), 10); return finish(divisorSteps(n), s); }
  if(/\b(ggt|kgv)\b/.test(low)){
    const kind = /ggt/.test(low) ? "ggT" : "kgV";
    const nums = (low.match(/\d+/g) || []).map(Number);
    return finish(gcdSteps(nums, kind), s);
  }
  if(/%|prozent|zinse/.test(low) && (r = percentSolve(s))) return finish(r, s);
  if(/^runde/.test(low) && (r = roundSolve(s))) return finish(r, s);
  if(/\d\s*[a-zäöü²³\/]+\^?[23]?\s+(in|zu|nach)\s+[a-zäöü²³\/]+/i.test(raw0) && (r = convertSolve(raw0.replace(/^\s*(?:rechne|wandle)\s+(?:um\s*:?\s*)?/i, "")))) return finish(r, s);
  // Befehlswort vorne
  let intent = o.intent || "";
  for(const [re, k] of CMD){ if(re.test(s)){ s = s.replace(re, "").trim(); if(!intent) intent = k; break; } }
  s = s.replace(/^(?:die |den |der )?(?:gleichung(?:ssystem)?|ungleichung|term|funktion|aufgabe)\s*:?\s*/i, "").replace(/\s*=\s*\?*\s*$/, "").replace(/\s*\?\s*$/, "").trim();
  if(!s) throw new Error("Da fehlt die eigentliche Aufgabe.");
  // Integral-Schreibweisen
  if(intent === "i" || /∫|\bdx\b/.test(s)){
    let a, b, m;
    let t = s.replace(/∫/g, " ").replace(/\bd\s*x\b/g, " ");
    if((m = t.match(/_\s*\(?(−?(?:[\d.,]+|e|π|pi)(?:\/\d+)?)\)?\s*\^\s*\(?(−?(?:[\d.,]*(?:e|π|pi)|[\d.,]+)(?:\/\d+)?)\)?/))){ a = m[1]; b = m[2]; t = t.replace(m[0], " "); }
    if((m = t.match(/(?:von|zwischen)\s+(−?[\d.,]+)\s+(?:bis|und)\s+(−?[\d.,]+)/i)) || (m = t.match(/^\s*(−?[\d.,]+)\s+bis\s+(−?[\d.,]+)/i))){ a = m[1]; b = m[2]; t = t.replace(m[0], " "); }
    t = t.replace(/^\s*(?:von|über|:)\s*/i, "").replace(/\s*(?:von|über)\s*$/i, "");
    t = t.replace(/^\s*(?:f\(x\)\s*=)/, "").trim();
    const n = parse(t);
    const num = x => evalQ(parse(x.replace("−", "-")));
    return finish(Object.assign({kind:a !== undefined ? "Bestimmtes Integral" : "Stammfunktion"}, integralSteps(n, "x", a !== undefined ? num(a) : undefined, b !== undefined ? num(b) : undefined), {plot:{f:text(n), v:"x", area:a !== undefined ? [val(num(a)), val(num(b))] : null}}), s);
  }
  // mehrere Zeilen / Gleichungssystem
  const parts = splitTop(s.replace(/\s+(?:und|∧)\s+(?=[^]*=)/gi, ";"));
  if(parts.length > 1 && parts.every(p=>/=/.test(p))){
    const S = new Set(); parts.forEach(p=>{ const R = parseRel(p); R.parts.forEach(x=>vars(x, S)); });
    if(S.size >= 2) return finish(solveSystem(parts, {method:o.sysMethod}), s);
  }
  if(parts.length > 1) return {multi:parts.map(p=>wrapErr(()=>solve(p, o))), input:s};
  // Funktion f(x) = …
  let fm = s.match(/^([fghpk])\s*\(\s*([a-z])\s*\)\s*=\s*(.+)$/i) || s.match(/^(y)\s*=\s*(.+)$/);
  if(fm){
    const name = fm[1], v = fm.length === 4 ? fm[2] : "x", body = fm.length === 4 ? fm[3] : fm[2];
    const n = parse(body);
    if(!vars(n).size || (vars(n).size === 1 && vars(n).has(v)) || name === "y"){
      if(intent === "d"){ const d = derivSteps(n, v, {name}); return finish(Object.assign({kind:"Ableitung"}, d, {answer:name + "'(" + v + ") = " + text(d.node), plot:{f:text(n), v, d:text(d.node)}}), s); }
      if(intent === "i") return finish(Object.assign({kind:"Stammfunktion"}, integralSteps(n, v), {plot:{f:text(n), v}}), s);
      if(intent === "zero"){ const r2 = solveEquation(text(n) + " = 0", o); r2.kind = "Nullstellen"; r2.plot = {f:text(n), v}; return finish(r2, s); }
      const fs = fnSections(n, v, o);
      return finish({kind:fs.kind, title:fs.kind, secs:fs.secs, answer:fnAnswer(fs), plot:{f:text(n), v, S:fs.S}, fn:fs}, s);
    }
  }
  // Gleichung / Ungleichung
  if(/[=<>≤≥≠]/.test(s)){
    const R = parseRel(s);
    if(R.ops.length === 1){
      const r2 = solveEquation(s, o);
      return finish(r2, s);
    }
    if(R.ops.length === 2 && R.ops.every(x=>x === "<" || x === "≤")) throw new Error("Doppel-Ungleichungen bitte in zwei Teile aufteilen.");
    throw new Error("Bitte genau ein Gleichheitszeichen verwenden.");
  }
  const n = parse(s);
  const vs = vars(n);
  if(vs.size){
    const v = vs.has("x") ? "x" : [...vs][0];
    if(intent === "d"){ const d = derivSteps(n, v); return finish(Object.assign({kind:"Ableitung"}, d, {answer:"f'(" + v + ") = " + text(d.node), plot:vs.size === 1 ? {f:text(n), v, d:text(d.node)} : null}), s); }
    if(intent === "zero"){ const r2 = solveEquation(text(n) + " = 0", o); r2.kind = "Nullstellen"; return finish(r2, s); }
    if(intent === "fn" && vs.size === 1){ const fs = fnSections(n, v, o); return finish({kind:fs.kind, secs:fs.secs, answer:fnAnswer(fs), plot:{f:text(n), v}}, s); }
    if(intent === "fac"){ const f = factorSteps(n); return finish({kind:"Faktorisieren", steps:f.steps, answer:text(f.node), node:f.node}, s); }
    let t;
    try{ t = termSteps(n); }catch(e){ t = null; }
    if(t){
      const res = {kind:"Term vereinfachen", steps:t.steps, answer:text(t.node), node:t.node};
      if(!t.steps.length) res.steps = [{why:"Der Term ist schon so einfach wie möglich", m:text(t.node)}];
      // ausklammern als Bonus anbieten
      try{ const f = factorSteps(t.node); if(text(f.node) !== text(t.node)) res.alt = {h:"Faktorisiert (ausgeklammert)", steps:f.steps, answer:text(f.node)}; }catch(e){}
      if(vs.size === 1) res.plot = {f:text(n), v};
      return finish(res, s);
    }
    if(vs.size === 1){ const fs = fnSections(n, v, o); return finish({kind:fs.kind, secs:fs.secs, answer:fnAnswer(fs), plot:{f:text(n), v}}, s); }
    throw new Error("Diesen Term kann ich nicht vereinfachen.");
  }
  const a = arithSteps(n);
  const ans = text(a.node) + (a.alt ? " " + a.alt : "");
  return finish({kind:"Ausrechnen", steps:a.steps.length ? a.steps : [{why:"Das ist schon das Ergebnis", m:text(a.node)}], answer:text(a.node), alt:a.alt, mixed:a.mixed, value:a.value, approx:a.approx}, s);
}
function fnAnswer(fs){
  const out = [];
  fs.secs.forEach(sc=>{
    if(sc.S) out.push("S(" + text(qN(sc.S[0])) + " | " + text(qN(sc.S[1])) + ")");
    if(sc.sols && sc.h.startsWith("Null")) out.push(sc.sols.length ? "Nullstellen: " + sc.sols.map(s=>text(s.node)).join("; ") : "keine Nullstellen");
    if(sc.zs) out.push(sc.zs.length ? "Nullstellen: " + sc.zs.join("; ") : "keine Nullstellen");
    if(sc.ptsTxt && sc.ptsTxt.length) out.push(sc.ptsTxt.join(", "));
    if(sc.pts && sc.pts.length) out.push(sc.pts.map(p=>(p.t || "W") + "(" + niceY(p.x) + " | " + niceY(p.y) + ")").join(", "));
  });
  return out.join(" · ");
}
function finish(r, input){
  r.input = input;
  r.title = r.title || r.kind;
  return r;
}

/* ========================================================================
   13. Antworten prüfen
   spec: {t:"num", v, tol?, dp?} · {t:"set", vals:[…], none?, all?} · {t:"pt", x, y}
         {t:"tuple", names, vals} · {t:"expr", p:"Term", form?:"exp"|"fac"} · {t:"ineq", rel, v}
         {t:"mc"} (Oberfläche) · {t:"text", a:[…]}
   ======================================================================== */
function cleanIn(s){
  return normalize(String(s || "")).replace(/\u00a0/g, " ").replace(/^\s*(?:[a-z](?:_?\d)?\s*=|l\s*=|ergebnis\s*:?|antwort\s*:?)\s*/i, "").trim();
}
// eine Zahl lesen: 3,5 · −2 · 7/2 · 1 1/2 · √2 · 2π · 12 cm · 45°
function readNum(s){
  let t = String(s).trim().replace(/\s*(?:€|eur|euro|(?:mm|cm|dm|km|m)(?:\^\(?[23]\)?|[²³])?|ml|l|kg|mg|g|t|ha|a|h|min|s|°|grad|einheiten|fe|le)\.?\s*$/i, "").trim();
  t = t.replace(/^\+/, "");
  // Prozent: 16,7 % → 0,167
  const pm = t.match(/^(.*\d)\s*%$/);
  if(pm){ const r = readNum(pm[1]); return r && {v:r.v / 100, dp:r.dp === null ? (Number.isInteger(r.v) ? 2 : null) : r.dp + 2, exact:r.exact}; }
  // gemischte Zahl 1 1/2
  let m = t.match(/^(−|-)?(\d+)\s+(\d+)\/(\d+)$/);
  if(m){ const v = (+m[2] + m[3] / m[4]) * (m[1] ? -1 : 1); return {v, dp:null, exact:true}; }
  // Tausenderpunkte 1.000.000
  if(/^−?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const dm = t.match(/[.,](\d+)\s*$/);
  const dp = dm && /^[−-]?\d*[.,]\d+$/.test(t) ? dm[1].length : null;
  try{
    const n = parse(t);
    if(vars(n).size) return null;
    const v = evalN(n);
    if(!isFinite(v)) return null;
    return {v, dp, exact:!dp};
  }catch(e){ return null; }
}
function near(u, v, dp, tol){
  if(tol !== undefined && Math.abs(u - v) <= tol) return true;
  if(Math.abs(u - v) <= 1e-9 * Math.max(1, Math.abs(v))) return true;
  // gerundete Eingabe: passt, wenn richtig gerundet (mindestens 1 Stelle; bei 0 Stellen nur, wenn v fast ganz ist)
  if(dp){ const h = 0.5 * Math.pow(10, -dp) + 1e-9; return Math.abs(u - v) <= h * 1.2; }
  return false;
}
function splitVals(s){
  s = s.replace(/^\{|\}$/g, "").replace(/\b(?:oder|und|bzw\.?|∨)\b/gi, ";").replace(/[|]/g, ";");
  // Komma als Trenner nur, wenn danach ein Leerzeichen kommt („2, 3“)
  s = s.replace(/,\s+/g, ";");
  return s.split(/;/).map(x=>x.replace(/^\s*[a-z](?:_?\(?\d\)?)?\s*=\s*/i, "").trim()).filter(Boolean);
}
function check(spec, input){
  const raw = String(input || "").trim();
  if(!raw) return {ok:false, empty:true, msg:"Bitte eine Antwort eingeben."};
  const s = cleanIn(raw), low = s.toLowerCase();
  switch(spec.t){
    case "num": {
      const r = readNum(s);
      if(!r) return {ok:false, msg:"Das kann ich nicht als Zahl lesen."};
      if(spec.exact){
        if(Math.abs(r.v - spec.v) > 1e-9 * Math.max(1, Math.abs(spec.v))) return {ok:false, msg:r.dp && near(r.v, spec.v, r.dp) ? "Bitte genau angeben (z. B. als Bruch), nicht gerundet." : ""};
        if(spec.form === "frac"){
          const m = s.replace(/\s/g, "").match(/^(−|-)?(\d+)\/(\d+)$/);
          if(spec.den){ if(!(m && +m[3] === spec.den)) return {ok:false, part:true, msg:"Der Wert stimmt, aber der Nenner soll " + spec.den + " sein."}; }
          else if(m && gcd(+m[2], +m[3]) > 1) return {ok:false, part:true, msg:"Richtig – aber du kannst noch kürzen."};
        }
        if(spec.form === "root" && !/√|sqrt|wurzel/i.test(s)) return {ok:false, part:true, msg:"Der Wert stimmt – schreib es mit Wurzel (teilweise radiziert)."};
        if(spec.form === "sci" && !/10\s*\^/.test(s)) return {ok:false, part:true, msg:"Der Wert stimmt – schreib es als a · 10^n."};
        return {ok:true};
      }
      if(near(r.v, spec.v, r.dp, spec.tol)) return {ok:true, msg:r.dp && Math.abs(r.v - spec.v) > 1e-9 ? "Richtig (gerundet)." : ""};
      if(spec.dp !== undefined && r.dp === null && Math.abs(r.v - spec.v) < 0.5 * Math.pow(10, -spec.dp) + 1e-9) return {ok:true};
      if(Math.abs(Math.abs(r.v) - Math.abs(spec.v)) < 1e-9 && spec.v) return {ok:false, msg:"Fast – das Vorzeichen stimmt nicht."};
      return {ok:false};
    }
    case "set": {
      if(/kein|leer|^\{\s*\}$|^∅$|nicht lösbar|unlösbar/.test(low)) return {ok:!!spec.none && !spec.vals.length};
      if(/alle|unendlich|ℝ|^r$/.test(low)) return {ok:!!spec.all};
      const parts = splitVals(s).map(x=>x.replace(/^±\s*/, "±"));
      const got = [];
      for(const p of parts){
        if(p.startsWith("±")){ const r = readNum(p.slice(1)); if(!r) return {ok:false, msg:"„" + p + "“ kann ich nicht lesen."}; got.push(r, {v:-r.v, dp:r.dp}); continue; }
        const r = readNum(p); if(!r) return {ok:false, msg:"„" + p + "“ kann ich nicht lesen."}; got.push(r);
      }
      if(spec.none) return {ok:false, msg:"Schau noch mal genau hin."};
      const want = spec.vals.slice();
      const hit = want.map(v=>got.some(g=>near(g.v, v, g.dp, spec.tol)));
      const extra = got.filter(g=>!want.some(v=>near(g.v, v, g.dp, spec.tol)));
      if(hit.every(Boolean) && !extra.length) return {ok:true};
      if(hit.some(Boolean) && !extra.length) return {ok:false, part:true, msg:"Teilweise richtig – es fehlt noch " + (want.length - hit.filter(Boolean).length === 1 ? "eine Lösung" : "etwas") + "."};
      if(hit.every(Boolean)) return {ok:false, part:true, msg:"Da ist eine Lösung zu viel dabei."};
      return {ok:false};
    }
    case "pt": case "tuple": {
      let vals;
      const s = normalize(raw).replace(/^\s*(?:l\s*=\s*)?\{?|\}?\s*$/gi, "").trim();
      const names = spec.names || ["x", "y"];
      const named = {};
      s.replace(/([a-z])\s*=\s*(−?[^;|,\s)]+(?:,\d+)?)/gi, (m, k, v)=>{ named[k.toLowerCase()] = v; return m; });
      if(names.every(n=>named[n] !== undefined)) vals = names.map(n=>named[n]);
      else vals = s.replace(/^[A-Z]?\s*\(|\)$/g, "").split(/[|;]/).map(x=>x.trim()).filter(Boolean);
      if(vals.length !== names.length) return {ok:false, msg:"Bitte " + names.length + " Werte angeben, z. B. (" + names.map(()=>"…").join(" | ") + ")."};
      const want = spec.t === "pt" ? [spec.x, spec.y] : spec.vals;
      const ok = vals.every((v, i)=>{ const r = readNum(v); return r && near(r.v, want[i], r.dp, spec.tol); });
      if(ok) return {ok:true};
      const sw = vals.length === 2 && (()=>{ const a = readNum(vals[1]), b = readNum(vals[0]); return a && b && near(a.v, want[0], a.dp) && near(b.v, want[1], b.dp); })();
      return {ok:false, msg:sw ? "Die Werte sind vertauscht – zuerst " + names[0] + ", dann " + names[1] + "." : ""};
    }
    case "expr": {
      let n;
      try{ n = parse(s.replace(/^[a-z]\s*\(\s*x\s*\)\s*=|^[a-z]'+\s*\(\s*x\s*\)\s*=/i, "")); }catch(e){ return {ok:false, msg:"Das kann ich nicht lesen: " + e.message}; }
      const want = parse(spec.p);
      const pa = toPoly(n), pb = toPoly(want);
      let same;
      if(pa && pb) same = peq(pa, pb);
      else {
        // numerisch an Stellen vergleichen
        const vs = [...new Set([...vars(n), ...vars(want)])];
        let fin = 0;
        same = [0.37, 1.73, -2.11, 3.3, 0.9, 2.6, -0.7, 5.1].every(t=>{ const env = {}; vs.forEach((v, i)=>env[v] = {f:t + i * 0.61}); const a = evalN(n, env), b = evalN(want, env); if(!isFinite(b)) return true; fin++; return isFinite(a) && Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b)); }) && fin >= 3;
      }
      if(!same) return {ok:false};
      if(spec.form === "fac"){
        const isProd = x => { x = strip(x); return x.k === "*" || x.k === "^" || x.k === "neg" && isProd(x.a); };
        if(!isProd(n)) return {ok:false, part:true, msg:"Der Term stimmt, aber er soll als Produkt (ausgeklammert) dastehen."};
        if(spec.full){ // vollständig: kein Faktor mehr zerlegbar → Vergleich der Faktoranzahl
          const cntF = x => { x = strip(x); if(x.k === "*") return cntF(x.l) + cntF(x.r); if(x.k === "^" && x.r.k === "n") return cntF(x.l) * x.r.v.n; return hasVar(x) ? 1 : 0; };
          if(cntF(n) < cntF(parse(spec.p))) return {ok:false, part:true, msg:"Richtig, aber es geht noch weiter zu zerlegen."};
        }
      }
      if(spec.form === "exp" && /\(/.test(s) && hasSum(n) && !pIsConst(pa || new Map())){
        const S = summandsOf(n);
        if(S.some(x=>hasSum(x.node))) return {ok:false, part:true, msg:"Der Wert stimmt, aber bitte die Klammern noch auflösen."};
      }
      if(spec.form === "exp" && pa){
        const S = summandsOf(n);
        if(S.length > Math.max(1, pa.size)) return {ok:false, part:true, msg:"Richtig, aber fasse noch weiter zusammen."};
      }
      return {ok:true};
    }
    case "ineq": {
      const m = s.replace(/\s/g, "").match(/^([a-z])?(<|>|≤|≥|<=|>=)(.+)$/i) || s.replace(/\s/g, "").match(/^(.+?)(<|>|≤|≥|<=|>=)([a-z])$/i);
      if(!m) return {ok:false, msg:"Bitte so schreiben: x < 3"};
      let rel = m[2].replace("<=", "≤").replace(">=", "≥"), num = m[3];
      if(/^[a-z]$/i.test(m[3])){ rel = FLIP[rel]; num = m[1]; }
      const r = readNum(num); if(!r) return {ok:false};
      if(rel !== spec.rel) return {ok:false, msg:near(r.v, spec.v, r.dp) ? "Die Zahl stimmt, aber das Zeichen nicht (umdrehen?)." : ""};
      return {ok:near(r.v, spec.v, r.dp, spec.tol)};
    }
    case "pf": {
      // Primfaktorzerlegung: nur Primzahlen, Produkt = n
      const toks = s.replace(/\s/g, "").replace(/[·*x×]/g, "·").split("·").filter(Boolean);
      let prod = 1;
      for(const tk of toks){
        const m = tk.match(/^(\d+)(?:\^(\d+))?$/); if(!m) return {ok:false, msg:"Schreib es so: 2^3 · 3 · 5"};
        const p = +m[1], e = m[2] ? +m[2] : 1;
        if(primeFactors(p).length !== 1) return {ok:false, part:true, msg:p + " ist keine Primzahl – weiter zerlegen."};
        prod *= Math.pow(p, e);
      }
      return {ok:prod === spec.n, msg:prod === spec.n ? "" : "Das Produkt ergibt " + prod + ", nicht " + spec.n + "."};
    }
    case "text": {
      const norm = x => String(x).toLowerCase().replace(/[^a-zäöüß0-9]/g, "");
      return {ok:spec.a.some(a=>norm(a) === norm(s))};
    }
  }
  return {ok:false};
}

/* ========================================================================
   14. Themen: Erklärungen und Aufgaben-Generatoren (3 Stufen)
   Aufgabe: {q (Text mit $…$), a (Antwort-Spezifikation), s? (Text für den Löser),
             st? (eigener Lösungsweg), hint, fig? (SVG), show? (Lösung als Text), kb? (Tastatur)}
   ======================================================================== */
const RND = {
  i:(a, b)=>a + Math.floor(Math.random() * (b - a + 1)),
  nz:(a, b)=>{ let x; do x = RND.i(a, b); while(x === 0); return x; },
  p:a=>a[Math.floor(Math.random() * a.length)],
  sh:a=>{ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
};
const fz = (x, d) => fmtFloat(x, d === undefined ? 6 : d);
const PX = (cs, v) => polyText(fromCoeffs(cs.map(c=>typeof c === "object" ? c : Q(c)), v || "x"));
const LX = (a, b, v) => PX([b, a], v);
const num = (v, o) => Object.assign({t:"num", v:typeof v === "object" ? val(v) : v}, o || {});
const setA = (vals, o) => Object.assign({t:"set", vals}, o || {});
const qs = q => text(qN(q));
function showAns(a){
  switch(a.t){
    case "num": {
      if(a.txt) return a.txt;
      if(Math.abs(a.v - Math.round(a.v)) < 1e-9) return fz(Math.round(a.v), 0);
      const q = ratApprox(a.v, 200);
      if(a.exact) return q ? qs(q) : fz(a.v, 9);
      if(a.tol) return fz(a.v, a.tol < 0.004 ? 3 : a.tol < 0.04 ? 2 : a.tol < 0.4 ? 1 : 0);
      return q ? qs(q) : fz(a.v, 4);
    }
    case "set": return a.none ? "keine Lösung" : a.all ? "alle Zahlen" : (a.txt || "L = {" + a.vals.slice().sort((x, y)=>x - y).map(v=>fz(v, 3)).join("; ") + "}");
    case "pt": return "(" + fz(a.x, 3) + " | " + fz(a.y, 3) + ")";
    case "tuple": return a.names.map((n, i)=>n + " = " + fz(a.vals[i], 3)).join("; ");
    case "expr": return a.p;
    case "ineq": return "x " + a.rel + " " + fz(a.v, 3);
    case "pf": return a.txt;
    case "text": return a.a[0];
    case "mc": return a.opts[a.ok];
  }
  return "";
}
const isPrime = n => n > 1 && primeFactors(n).length === 1;
const fracQ = (n, d) => Q(n, d);
// gut lesbare Zufallsbrüche
function rfrac(maxD){ const d = RND.i(2, maxD), n = RND.i(1, d - 1); return Q(n, d); }

/* ---------- Abbildungen (SVG) ---------- */
const SV = (w, h, body) => "<svg class=\"mfig\" viewBox=\"0 0 " + w + " " + h + "\" role=\"img\" aria-label=\"Skizze\">" + body + "</svg>";
const LBL = (x, y, t, a) => "<text x=\"" + x + "\" y=\"" + y + "\" text-anchor=\"" + (a || "middle") + "\">" + esc(t) + "</text>";
function figRect(a, b, la, lb){
  const W = 150, H = Math.max(40, Math.min(110, 150 * b / a));
  return SV(210, H + 50, "<rect x=\"30\" y=\"14\" width=\"" + W + "\" height=\"" + H + "\" class=\"mf-s\"/>" + LBL(105, H + 36, la) + LBL(192, 18 + H / 2, lb, "start"));
}
function figTri(base, h, lb, lh){
  return SV(220, 140, "<polygon points=\"20,120 200,120 80,20\" class=\"mf-s\"/><line x1=\"80\" y1=\"20\" x2=\"80\" y2=\"120\" class=\"mf-d\"/><rect x=\"80\" y=\"110\" width=\"10\" height=\"10\" class=\"mf-r\"/>" + LBL(110, 136, lb) + LBL(86, 75, lh, "start"));
}
function figRight(la, lb, lc, ang){
  // rechtwinkliges Dreieck: rechter Winkel unten links; a senkrecht, b waagerecht, c Hypotenuse
  return SV(230, 150, "<polygon points=\"30,125 200,125 30,25\" class=\"mf-s\"/><rect x=\"30\" y=\"113\" width=\"12\" height=\"12\" class=\"mf-r\"/>" +
    LBL(18, 80, la, "end") + LBL(115, 142, lb) + LBL(125, 66, lc, "start") + (ang ? "<path d=\"M172,125 A28,28 0 0 1 176,111\" class=\"mf-a\"/>" + LBL(160, 116, ang, "end") : ""));
}
function figCircle(lab){ return SV(180, 150, "<circle cx=\"90\" cy=\"75\" r=\"60\" class=\"mf-s\"/><circle cx=\"90\" cy=\"75\" r=\"2.5\" class=\"mf-p\"/><line x1=\"90\" y1=\"75\" x2=\"150\" y2=\"75\" class=\"mf-d\"/>" + LBL(120, 68, lab)); }
function figCuboid(la, lb, lc){
  return SV(230, 160, "<polygon points=\"20,140 160,140 160,60 20,60\" class=\"mf-s\"/><polygon points=\"20,60 60,25 200,25 160,60\" class=\"mf-s\"/><polygon points=\"160,140 200,105 200,25 160,60\" class=\"mf-s\"/><polyline points=\"20,140 60,105 200,105\" class=\"mf-h\"/><line x1=\"60\" y1=\"105\" x2=\"60\" y2=\"25\" class=\"mf-h\"/>" +
    LBL(90, 156, la) + LBL(192, 130, lb, "start") + LBL(14, 104, lc, "end"));
}
function figCyl(lr, lh){
  return SV(200, 170, "<ellipse cx=\"100\" cy=\"30\" rx=\"60\" ry=\"14\" class=\"mf-s\"/><path d=\"M40,30 V140 A60,14 0 0 0 160,140 V30\" class=\"mf-s\"/><path d=\"M40,140 A60,14 0 0 1 160,140\" class=\"mf-h\"/><line x1=\"100\" y1=\"30\" x2=\"160\" y2=\"30\" class=\"mf-d\"/>" + LBL(130, 24, lr) + LBL(168, 90, lh, "start"));
}
function figAngles(a, lab){
  // zwei Geraden schneiden sich: gegebener Winkel und gesuchter
  return SV(220, 140, "<line x1=\"10\" y1=\"110\" x2=\"210\" y2=\"30\" class=\"mf-s\"/><line x1=\"10\" y1=\"70\" x2=\"210\" y2=\"70\" class=\"mf-s\"/>" +
    "<path d=\"M140,70 A30,30 0 0 0 137,58\" class=\"mf-a\"/>" + LBL(150, 62, a + "°", "start") + "<path d=\"M80,70 A30,30 0 0 1 57,51\" class=\"mf-a\"/>" + LBL(58, 62, lab, "end"));
}
// Koordinatensystem mit Gerade/Punkten (Einheit 20 px, −5…5)
function figGrid(fn, pts){
  let g = "";
  for(let i = -5; i <= 5; i++){ g += "<line x1=\"" + (110 + i * 20) + "\" y1=\"10\" x2=\"" + (110 + i * 20) + "\" y2=\"210\" class=\"mf-g\"/><line x1=\"10\" y1=\"" + (110 + i * 20) + "\" x2=\"210\" y2=\"" + (110 + i * 20) + "\" class=\"mf-g\"/>"; }
  g += "<line x1=\"10\" y1=\"110\" x2=\"210\" y2=\"110\" class=\"mf-x\"/><line x1=\"110\" y1=\"10\" x2=\"110\" y2=\"210\" class=\"mf-x\"/>";
  for(let i = -4; i <= 4; i++) if(i) g += LBL(110 + i * 20, 123, String(i)) + LBL(103, 114 - i * 20, String(i), "end");
  g += LBL(204, 104, "x") + LBL(118, 18, "y", "start");
  if(fn){
    let d = "";
    for(let x = -5; x <= 5.001; x += 0.1){ const y = fn(x); if(!isFinite(y) || Math.abs(y) > 6) { d += " "; continue; } d += (d.trim() && !/\s$/.test(d) ? "L" : "M") + (110 + x * 20).toFixed(1) + "," + (110 - y * 20).toFixed(1); }
    g += "<path d=\"" + d.trim().replace(/\s+M/g, " M") + "\" class=\"mf-f\"/>";
  }
  (pts || []).forEach(p=>{ g += "<circle cx=\"" + (110 + p[0] * 20) + "\" cy=\"" + (110 - p[1] * 20) + "\" r=\"3.5\" class=\"mf-p\"/>"; });
  return SV(220, 220, g);
}
function figBars(data){
  const mx = Math.max(...data);
  return SV(220, 130, data.map((v, i)=>{ const h = 90 * v / mx, x = 16 + i * (190 / data.length); return "<rect x=\"" + x.toFixed(1) + "\" y=\"" + (105 - h).toFixed(1) + "\" width=\"" + (150 / data.length).toFixed(1) + "\" height=\"" + h.toFixed(1) + "\" class=\"mf-b\"/>" + LBL(x + 75 / data.length, 120, String(v)); }).join(""));
}

/* ---------- Themen ---------- */
const AREAS = [
  {id:"zahl", t:"Zahlen & Rechnen", e:"🔢"}, {id:"bruch", t:"Brüche & Dezimalzahlen", e:"🍰"},
  {id:"proz", t:"Prozent & Zuordnungen", e:"💶"}, {id:"term", t:"Terme & Gleichungen", e:"🧩"},
  {id:"fun", t:"Funktionen", e:"📈"}, {id:"geo", t:"Geometrie", e:"📐"},
  {id:"dat", t:"Daten & Zufall", e:"🎲"}, {id:"ana", t:"Analysis (Oberstufe)", e:"∫"}
];
const GRADES = [{id:"56", t:"Klasse 5–6"}, {id:"78", t:"Klasse 7–8"}, {id:"910", t:"Klasse 9–10"}, {id:"ob", t:"Oberstufe"}];
const TOPICS = [];
function topic(o){ TOPICS.push(o); return o; }

topic({id:"kopf", area:"zahl", g:"56", t:"Kopfrechnen", e:"🧠",
  ex:[{h:"Tricks", p:"**Zerlegen:** $47 + 38 = 47 + 30 + 8 = 85$. **Ergänzen:** $83 − 47$: von 47 bis 50 sind 3, bis 83 noch 33 → 36. **Verdoppeln/Halbieren:** $25 · 16 = 50 · 8 = 100 · 4 = 400$."},
    {h:"Malnehmen großer Zahlen", p:"Zerlege eine Zahl: $14 · 7 = 10 · 7 + 4 · 7 = 70 + 28 = 98$. Bei 9 und 11: $9 · 23 = 230 − 23$, $11 · 23 = 230 + 23$."},
    {h:"Geteilt", p:"Rückwärts denken: $96 : 8$ – welche Zahl mal 8 gibt 96? $8 · 12 = 96$, also 12."}],
  gen(l){
    const op = RND.p(l === 1 ? ["+", "-", "*", ":"] : ["+", "-", "*", ":", "*"]);
    let a, b, r;
    if(op === "+"){ a = l === 1 ? RND.i(11, 60) : l === 2 ? RND.i(120, 600) : RND.i(1200, 8000); b = l === 1 ? RND.i(8, 39) : l === 2 ? RND.i(45, 390) : RND.i(450, 3900); r = a + b; }
    if(op === "-"){ a = l === 1 ? RND.i(30, 99) : l === 2 ? RND.i(300, 999) : RND.i(3000, 9999); b = l === 1 ? RND.i(6, a - 5) : RND.i(Math.floor(a / 5), a - 9); r = a - b; }
    if(op === "*"){ if(l === 1){ a = RND.i(2, 10); b = RND.i(2, 10); } else if(l === 2){ a = RND.i(11, 19); b = RND.i(3, 9); } else { a = RND.i(12, 29); b = RND.i(11, 19); } r = a * b; }
    if(op === ":"){ b = l === 1 ? RND.i(2, 10) : l === 2 ? RND.i(3, 12) : RND.i(6, 19); r = l === 1 ? RND.i(2, 10) : l === 2 ? RND.i(6, 20) : RND.i(11, 40); a = b * r; }
    const sym = {"+":"+", "-":"−", "*":"·", ":":":"}[op];
    return {q:"$" + a + " " + sym + " " + b + "$", a:num(r), s:a + " " + sym + " " + b, hint:op === "*" ? "Zerlege eine Zahl: z. B. " + a + " · " + b + " = " + (a - a % 10 || a) + " · " + b + " + …" : op === ":" ? "Welche Zahl mal " + b + " ergibt " + a + "?" : "Erst Zehner/Hunderter, dann Einer.", kb:"num"};
  }});
topic({id:"regeln", area:"zahl", g:"56", t:"Rechenregeln", e:"📏",
  ex:[{h:"Reihenfolge", p:"1. **Klammern** zuerst · 2. **Potenzen** · 3. **Punkt vor Strich** (mal/geteilt vor plus/minus) · 4. sonst **von links nach rechts**."},
    {h:"Beispiel", p:"$3 + 4 · (5 − 2)^2 = 3 + 4 · 3^2 = 3 + 4 · 9 = 3 + 36 = 39$"},
    {h:"Typischer Fehler", p:"$20 − 8 − 2$ ist **10**, nicht 14: Minus wird von links nach rechts gerechnet. Und $18 : 3 · 2 = 6 · 2 = 12$."}],
  gen(l){
    let s;
    const a = RND.i(2, 9), b = RND.i(2, 9), c = RND.i(2, 9), d = RND.i(1, 9);
    if(l === 1) s = RND.p([a + " + " + b + " · " + c, a * c + b + " − " + b + " · " + RND.i(1, 3), b * c + " : " + c + " + " + a, a + " · " + b + " − " + c]);
    else if(l === 2) s = RND.p(["(" + a + " + " + b + ") · " + c, a + " · (" + (b + c) + " − " + c + ") + " + d, (a * c) + " : (" + (c + 2) + " − 2) + " + b, "(" + (a + 10) + " − " + b + ") · " + c + " − " + d]);
    else s = RND.p([a + " + " + b + " · (" + (c + 2) + " − " + c + ")^2", "(" + a + " − " + (a + b) + ") · " + c + " + " + d + "^2", "2^" + RND.i(2, 4) + " · " + b + " − (" + c + " + " + d + ")", a + " · " + b + " − " + c + " · (" + d + " − " + (d + RND.i(1, 3)) + ")"]);
    const r = evalQ(parse(s));
    return {q:"Berechne: $" + s + "$", a:num(r), s, hint:"Klammern zuerst, dann Potenzen, dann Punkt vor Strich.", kb:"num"};
  }});
topic({id:"neg", area:"zahl", g:"56", t:"Negative Zahlen", e:"➖",
  ex:[{h:"Plus und Minus", p:"Auf dem Zahlenstrahl: **+** geht nach rechts, **−** nach links. $−3 + 5 = 2$, $2 − 7 = −5$. Zwei Zeichen nebeneinander: $+(−) = −$ und $−(−) = +$: $4 − (−3) = 4 + 3 = 7$."},
    {h:"Mal und geteilt", p:"**Gleiche** Vorzeichen → Ergebnis **positiv**, **verschiedene** → **negativ**. $(−4) · (−3) = 12$, $(−12) : 4 = −3$."}],
  gen(l){
    const a = RND.nz(-15, 15), b = RND.nz(-15, 15), w = x => x < 0 ? "(" + qs(Q(x)) + ")" : String(x);
    let s;
    if(l === 1) s = RND.p([qs(Q(a)) + " + " + w(b), qs(Q(a)) + " − " + RND.i(1, 15), RND.i(1, 9) + " − " + RND.i(10, 20)]);
    else if(l === 2) s = RND.p([qs(Q(a)) + " − " + w(b), w(a) + " · " + w(b), (a * RND.nz(-6, 6)) + " : " + w(a)]);
    else s = RND.p([w(a) + " · " + w(b) + " − " + w(RND.nz(-9, 9)), "(" + qs(Q(a)) + " − " + w(b) + ") · " + w(RND.nz(-4, 4)), w(a * 2) + " : " + w(2) + " + " + w(b) + " · " + w(-2)]);
    return {q:"Berechne: $" + s + "$", a:num(evalQ(parse(s))), s, hint:"Gleiche Vorzeichen beim Malnehmen → plus, verschiedene → minus.", kb:"num"};
  }});
topic({id:"teil", area:"zahl", g:"56", t:"Teiler, ggT & kgV", e:"🧮",
  ex:[{h:"Teilbarkeitsregeln", p:"durch **2**: letzte Ziffer gerade · **3**: Quersumme durch 3 teilbar · **4**: letzte zwei Ziffern durch 4 · **5**: endet auf 0 oder 5 · **9**: Quersumme durch 9 · **10**: endet auf 0."},
    {h:"ggT und kgV", p:"**ggT** (größter gemeinsamer Teiler): größte Zahl, die beide teilt – braucht man zum **Kürzen**. **kgV** (kleinstes gemeinsames Vielfaches): kleinste Zahl, die beide teilen – braucht man für den **Hauptnenner**."},
    {h:"Mit Primfaktoren", p:"$12 = 2^2 · 3$, $18 = 2 · 3^2$. ggT: gemeinsame Faktoren mit kleinster Hochzahl $2 · 3 = 6$. kgV: alle Faktoren mit größter Hochzahl $2^2 · 3^2 = 36$."}],
  gen(l){
    const k = RND.p(l === 1 ? [["ggT", 1]] : [["ggT", 1], ["kgV", 1]]);
    let a, b;
    const g = l === 1 ? RND.i(2, 6) : l === 2 ? RND.i(2, 12) : RND.i(4, 18);
    do { a = g * RND.i(2, l === 3 ? 12 : 8); b = g * RND.i(2, l === 3 ? 12 : 8); } while(a === b);
    const kind = l === 1 ? "ggT" : RND.p(["ggT", "kgV"]);
    if(l >= 2 && Math.random() < 0.25){
      const n = RND.p([3, 4, 6, 9]); const m = RND.i(100, 999) * (Math.random() < 0.5 ? n : 1) + (Math.random() < 0.3 ? 1 : 0);
      const ok = m % n === 0;
      return {q:"Ist $" + m + "$ durch $" + n + "$ teilbar?", a:{t:"mc", opts:["Ja", "Nein"], ok:ok ? 0 : 1}, st:[{why:"Teilbarkeitsregel für " + n + (n === 3 || n === 9 ? ": Quersumme " + String(m).split("").join(" + ") + " = " + String(m).split("").reduce((x, y)=>x + +y, 0) : n === 4 ? ": letzte zwei Ziffern " + String(m).slice(-2) : ": durch 2 und durch 3 teilbar?"), m:m + " : " + n + " = " + fz(m / n, 3)}], hint:"Teilbarkeitsregel anwenden."};
    }
    const r = kind === "ggT" ? gcd(a, b) : lcm(a, b);
    return {q:"Bestimme den **" + kind + "** von $" + a + "$ und $" + b + "$.", a:num(r), s:kind + "(" + a + "; " + b + ")", hint:kind === "ggT" ? "Welche größte Zahl teilt beide?" : "Vielfache der größeren Zahl durchgehen, bis die andere passt.", kb:"num"};
  }});
topic({id:"prim", area:"zahl", g:"56", t:"Primzahlen & Primfaktoren", e:"🔑",
  ex:[{h:"Primzahl", p:"Eine Primzahl hat **genau zwei** Teiler: 1 und sich selbst. 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 … (1 ist keine Primzahl!)"},
    {h:"Zerlegen", p:"Immer durch die kleinste passende Primzahl teilen: $60 : 2 = 30$, $30 : 2 = 15$, $15 : 3 = 5$ → $60 = 2^2 · 3 · 5$."}],
  gen(l){
    if(Math.random() < 0.3){
      const cand = l === 1 ? RND.i(10, 50) : RND.i(50, 200);
      const ok = isPrime(cand);
      return {q:"Ist $" + cand + "$ eine Primzahl?", a:{t:"mc", opts:["Ja", "Nein"], ok:ok ? 0 : 1}, s:"Primfaktorzerlegung von " + cand, hint:"Teste die Teiler 2, 3, 5, 7, 11 …"};
    }
    const ps = l === 1 ? [2, 3, 5] : l === 2 ? [2, 3, 5, 7] : [2, 3, 5, 7, 11, 13];
    let n = 1; const k = l + 2; for(let i = 0; i < k; i++) n *= RND.p(ps);
    if(n < 12) n *= RND.p([2, 3]);
    return {q:"Zerlege $" + n + "$ in Primfaktoren (z. B. $2^3 · 3$).", a:{t:"pf", n, txt:powForm(primeFactors(n))}, s:"Primfaktorzerlegung von " + n, hint:"Teile immer durch die kleinste Primzahl, die passt.", kb:"pf"};
  }});
topic({id:"runden", area:"zahl", g:"56", t:"Runden & Überschlagen", e:"🎯",
  ex:[{h:"Regel", p:"Schau auf die Ziffer **rechts** neben der Rundungsstelle: **0–4 abrunden**, **5–9 aufrunden**. $3,1462$ auf 2 Stellen: dritte Stelle ist 6 → $3,15$."},
    {h:"Überschlag", p:"Vor dem Rechnen grob runden, um das Ergebnis zu prüfen: $49 · 21 ≈ 50 · 20 = 1000$."}],
  gen(l){
    if(l === 1){ const x = RND.i(1000, 99999), p = RND.p([10, 100, 1000]); return {q:"Runde $" + x + "$ auf **" + {10:"Zehner", 100:"Hunderter", 1000:"Tausender"}[p] + "**.", a:num(Math.round(x / p) * p, {exact:true}), s:"runde " + x + " auf " + {10:"Zehner", 100:"Hunderter", 1000:"Tausender"}[p], hint:"Auf die Ziffer rechts daneben schauen.", kb:"num"}; }
    const d = l === 2 ? RND.i(1, 2) : RND.i(1, 3);
    const x = Math.round((Math.random() * 90 + 0.5) * 1e5) / 1e5;
    const r = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    return {q:"Runde $" + fz(x, 5) + "$ auf **" + d + "** Nachkommastelle" + (d > 1 ? "n" : "") + ".", a:num(r, {exact:true, txt:fz(r, d)}), s:"runde " + fz(x, 5) + " auf " + d + " Stellen", hint:"Die " + (d + 1) + ". Nachkommastelle entscheidet.", kb:"num"};
  }});
topic({id:"einheit", area:"zahl", g:"56", t:"Größen & Einheiten", e:"📏",
  ex:[{h:"Umrechnungszahlen", p:"**Länge:** mm →10→ cm →10→ dm →10→ m →1000→ km · **Fläche:** jeweils **100** (mm², cm², dm², m², a, ha, km²) · **Volumen:** jeweils **1000** (mm³, cm³, dm³, m³); 1 dm³ = 1 l, 1 cm³ = 1 ml · **Masse:** mg →1000→ g →1000→ kg →1000→ t · **Zeit:** 60 s = 1 min, 60 min = 1 h."},
    {h:"Merke", p:"In eine **kleinere** Einheit → **mal**, in eine **größere** → **geteilt**. $3,5 km = 3500 m$, $250 cm = 2,5 m$."}],
  gen(l){
    const L1 = [["km", "m", 1000], ["m", "cm", 100], ["cm", "mm", 10], ["kg", "g", 1000], ["h", "min", 60], ["l", "ml", 1000], ["min", "s", 60], ["t", "kg", 1000]];
    const L3 = [["m²", "cm²", 10000], ["dm²", "cm²", 100], ["ha", "m²", 10000], ["m³", "dm³", 1000], ["dm³", "cm³", 1000], ["m³", "l", 1000], ["cm³", "ml", 1]];
    const [A, Bu, f] = RND.p(l === 3 ? L3 : L1);
    const down = Math.random() < (l === 1 ? 0.75 : 0.5);
    let x = l === 1 ? RND.i(2, 15) : Math.round((RND.i(1, 99) + RND.i(0, 9) / 10) * 10) / 10;
    let from = A, to = Bu, r = x * f;
    if(!down){ from = Bu; to = A; x = RND.i(1, 99) * f / RND.p([1, 2, 4, 10]); r = x / f; }
    if(from === "h" && to === "min" && !Number.isInteger(x)) x = Math.round(x * 2) / 2, r = x * 60;
    r = Math.round(r * 1e6) / 1e6;
    return {q:"Rechne um: $" + fz(x) + "$ " + from + " = ? " + to, a:num(r, {exact:true}), s:fz(x) + " " + from + " in " + to, hint:"1 " + A + " = " + fz(f) + " " + Bu + ". " + (down ? "Kleinere Einheit → mal." : "Größere Einheit → geteilt."), kb:"num"};
  }});
topic({id:"potenz", area:"zahl", g:"78", t:"Potenzen", e:"⚡",
  ex:[{h:"Was ist eine Potenz?", p:"$a^n$ heißt: $a$ wird $n$-mal mit sich selbst malgenommen. $2^5 = 2 · 2 · 2 · 2 · 2 = 32$. Basis $a$, Hochzahl (Exponent) $n$."},
    {h:"Besondere Hochzahlen", p:"$a^1 = a$, $a^0 = 1$, $a^(−n) = 1/a^n$: $2^(−3) = 1/8$. Vorsicht: $(−3)^2 = 9$, aber $−3^2 = −9$."},
    {h:"Potenzgesetze", p:"$a^m · a^n = a^(m+n)$ · $a^m : a^n = a^(m−n)$ · $(a^m)^n = a^(m·n)$ · $a^n · b^n = (a·b)^n$"}],
  gen(l){
    if(l === 3 && Math.random() < 0.6){
      const m = RND.i(2, 6), n = RND.i(2, 5), v = RND.p(["a", "x", "b"]);
      const k = RND.p(["*", ":", "^"]);
      const e = k === "*" ? m + n : k === ":" ? m + n - n : m * n;
      const q = k === "*" ? v + "^" + m + " · " + v + "^" + n : k === ":" ? v + "^" + (m + n) + " : " + v + "^" + n : "(" + v + "^" + m + ")^" + n;
      return {q:"Vereinfache mit den Potenzgesetzen: $" + q + "$", a:{t:"expr", p:v + "^" + e}, st:[{why:k === "*" ? "Gleiche Basis: Hochzahlen **addieren**" : k === ":" ? "Gleiche Basis: Hochzahlen **subtrahieren**" : "Potenz einer Potenz: Hochzahlen **malnehmen**", m:v + "^" + e}], hint:k === "*" ? "Hochzahlen addieren." : k === ":" ? "Hochzahlen abziehen." : "Hochzahlen malnehmen.", kb:"x"};
    }
    const b = l === 1 ? RND.i(2, 5) : RND.nz(-5, 10), e = l === 1 ? RND.i(2, 3) : l === 2 ? RND.i(0, 4) : RND.i(-3, 3);
    const q = (b < 0 ? "(" + qs(Q(b)) + ")" : b) + "^" + (e < 0 ? "(" + qs(Q(e)) + ")" : e);
    return {q:"Berechne: $" + q + "$", a:num(qpow(Q(b), Q(e)), {exact:true}), s:q, hint:e < 0 ? "Negative Hochzahl: Kehrwert nehmen." : e === 0 ? "Hochzahl 0 ergibt immer 1." : "Basis " + Math.abs(e) + "-mal mit sich malnehmen.", kb:"num"};
  }});
topic({id:"wurzel", area:"zahl", g:"78", t:"Quadratzahlen & Wurzeln", e:"√",
  ex:[{h:"Quadratwurzel", p:"$√a$ ist die **positive** Zahl, die mit sich selbst malgenommen $a$ ergibt: $√49 = 7$, weil $7 · 7 = 49$. Aus negativen Zahlen gibt es keine Wurzel."},
    {h:"Quadratzahlen bis 20", p:"1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225, 256, 289, 324, 361, 400"},
    {h:"Teilweise Wurzel ziehen", p:"Quadratzahl als Faktor suchen: $√50 = √(25 · 2) = 5√2$. Rechenregeln: $√a · √b = √(a·b)$, $√(a/b) = √a/√b$."}],
  gen(l){
    if(l === 3){
      const k = RND.i(2, 9), m = RND.p([2, 3, 5, 6, 7]);
      const n = k * k * m;
      return {q:"Ziehe die Wurzel teilweise: $√" + n + "$", a:num(k * Math.sqrt(m), {exact:true, form:"root", txt:k + "√" + m}), st:[{why:"Größte Quadratzahl als Faktor finden: " + n + " = " + k * k + " · " + m, m:"√" + n + " = √(" + k * k + " · " + m + ")"}, {why:"Aus der Quadratzahl die Wurzel ziehen", m:"√" + n + " = " + k + "√" + m}], hint:"Welche Quadratzahl steckt in " + n + "?", kb:"root"};
    }
    if(l === 2 && Math.random() < 0.5){ const a = RND.i(1, 12), d = RND.p([10, 100]); const r = a / Math.sqrt(d * d) ; return {q:"Berechne: $√" + fz(a * a / (d * d), 6) + "$", a:num(a / d, {exact:true}), s:"√" + fz(a * a / (d * d), 6), hint:"Denke an " + a * a + " und " + d * d + ".", kb:"num"}; }
    const a = l === 1 ? RND.i(2, 12) : RND.i(11, 20);
    return {q:"Berechne: $√" + a * a + "$", a:num(a, {exact:true}), s:"√" + a * a, hint:"Welche Zahl mal sich selbst ergibt " + a * a + "?", kb:"num"};
  }});
topic({id:"zehner", area:"zahl", g:"78", t:"Zehnerpotenzen", e:"🔟",
  ex:[{h:"Wissenschaftliche Schreibweise", p:"Große und kleine Zahlen schreibt man als $a · 10^n$ mit $1 ≤ a < 10$: $45 000 = 4,5 · 10^4$, $0,0032 = 3,2 · 10^(−3)$."},
    {h:"Komma verschieben", p:"$· 10^n$: Komma um $n$ Stellen nach **rechts**. $· 10^(−n)$: Komma um $n$ Stellen nach **links**."}],
  gen(l){
    const a = RND.i(11, 99) / 10, n = l === 1 ? RND.i(2, 5) : RND.p([RND.i(-5, -1), RND.i(3, 7)]);
    const v = a * Math.pow(10, n);
    if(l >= 2 && Math.random() < 0.5) return {q:"Schreibe $" + fz(v, 9) + "$ in der Form $a · 10^n$.", a:num(v, {exact:true, form:"sci", txt:fz(a, 2) + " · 10^" + (n < 0 ? "(" + qs(Q(n)) + ")" : n)}), st:[{why:"Komma so verschieben, dass genau eine Ziffer (nicht 0) davor steht – die Anzahl der Stellen ist die Hochzahl" + (n < 0 ? " (nach rechts verschoben → negativ)" : ""), m:fz(v, 9) + " = " + fz(a, 2) + " · 10^" + (n < 0 ? "(" + qs(Q(n)) + ")" : n)}], hint:"Komma zählen: wie viele Stellen verschieben?", kb:"sci"};
    return {q:"Schreibe als Zahl: $" + fz(a, 2) + " · 10^" + (n < 0 ? "(" + qs(Q(n)) + ")" : n) + "$", a:num(v, {exact:true}), st:[{why:"Komma um " + Math.abs(n) + " Stellen nach " + (n > 0 ? "rechts" : "links") + " verschieben", m:fz(a, 2) + " · 10^" + (n < 0 ? "(" + qs(Q(n)) + ")" : n) + " = " + fz(v, 9)}], hint:"Komma verschieben.", kb:"num"};
  }});

/* --- Brüche --- */
topic({id:"bkuerz", area:"bruch", g:"56", t:"Brüche kürzen & erweitern", e:"✂️",
  ex:[{h:"Kürzen", p:"Zähler **und** Nenner durch dieselbe Zahl teilen: $12/18 = (12 : 6)/(18 : 6) = 2/3$. Am schnellsten mit dem **ggT**. Vollständig gekürzt ist der Bruch, wenn Zähler und Nenner keinen gemeinsamen Teiler mehr haben."},
    {h:"Erweitern", p:"Zähler **und** Nenner mit derselben Zahl malnehmen: $3/4 = 15/20$ (mit 5 erweitert). Der Wert bleibt gleich!"}],
  gen(l){
    if(Math.random() < 0.4){
      const f = rfrac(9), k = RND.i(2, l === 1 ? 5 : 9), D = f.d * k;
      return {q:"Erweitere $" + qs(f) + "$ auf den Nenner $" + D + "$.", a:num(f, {exact:true, form:"frac", den:D, txt:f.n * k + "/" + D}), st:[{why:D + " : " + f.d + " = " + k + " → mit " + k + " erweitern", m:qs(f) + " = " + f.n * k + "/" + D}], hint:"Womit muss man " + f.d + " malnehmen, um " + D + " zu bekommen?", kb:"frac"};
    }
    const f = rfrac(l === 1 ? 6 : 12), k = l === 1 ? RND.i(2, 5) : l === 2 ? RND.i(3, 9) : RND.i(6, 16);
    const n = f.n * k, d = f.d * k;
    return {q:"Kürze vollständig: $" + n + "/" + d + "$", a:num(f, {exact:true, form:"frac", txt:qs(f)}), st:[{why:"ggT von " + n + " und " + d + " ist " + gcd(n, d), m:n + "/" + d + " = " + qs(f)}], hint:"Suche den ggT von " + n + " und " + d + ".", kb:"frac"};
  }});
topic({id:"bplus", area:"bruch", g:"56", t:"Brüche addieren & subtrahieren", e:"➕",
  ex:[{h:"Gleiche Nenner", p:"Zähler addieren, Nenner bleibt: $2/7 + 3/7 = 5/7$."},
    {h:"Verschiedene Nenner", p:"Erst auf den **Hauptnenner** (kgV der Nenner) erweitern: $1/4 + 1/6 = 3/12 + 2/12 = 5/12$. Am Ende **kürzen**!"},
    {h:"Gemischte Zahlen", p:"$2 1/2 = 5/2$ (2 · 2 + 1 = 5). Dann ganz normal rechnen."}],
  gen(l){
    let a = rfrac(l === 1 ? 6 : 10), b = l === 1 ? Q(RND.i(1, a.d), a.d) : rfrac(l === 2 ? 8 : 12);
    if(l === 3 && Math.random() < 0.5) a = qadd(a, Q(RND.i(1, 3)));
    const op = Math.random() < 0.5 ? "+" : "-";
    if(op === "-" && qcmp(a, b) < 0) [a, b] = [b, a];
    const r = op === "+" ? qadd(a, b) : qsub(a, b);
    const s = qs(a) + " " + (op === "+" ? "+" : "−") + " " + qs(b);
    return {q:"Berechne und kürze: $" + s + "$", a:num(r, {exact:true, form:"frac", txt:qs(r)}), s, hint:a.d === b.d ? "Gleicher Nenner: nur die Zähler rechnen." : "Hauptnenner: kgV(" + a.d + "; " + b.d + ") = " + lcm(a.d, b.d), kb:"frac"};
  }});
topic({id:"bmal", area:"bruch", g:"56", t:"Brüche multiplizieren & dividieren", e:"✖️",
  ex:[{h:"Malnehmen", p:"**Zähler mal Zähler, Nenner mal Nenner**: $2/3 · 9/4 = 18/12 = 3/2$. Tipp: vorher über Kreuz kürzen."},
    {h:"Teilen", p:"Durch einen Bruch teilt man, indem man mit dem **Kehrwert** malnimmt: $3/4 : 2/5 = 3/4 · 5/2 = 15/8$."},
    {h:"Ganze Zahlen", p:"$3 · 2/7 = 6/7$ (nur der Zähler) und $2/7 : 3 = 2/21$ (nur der Nenner)."}],
  gen(l){
    const a = rfrac(l === 1 ? 6 : 10), b = rfrac(l === 1 ? 6 : 10);
    const op = l === 1 ? "·" : RND.p(["·", ":"]);
    let s = qs(a) + " " + op + " " + qs(b);
    if(l === 3 && Math.random() < 0.5){ const k = RND.i(2, 9); s = k + " " + op + " " + qs(b); }
    const r = evalQ(parse(s));
    return {q:"Berechne und kürze: $" + s + "$", a:num(r, {exact:true, form:"frac", txt:qs(r)}), s, hint:op === "·" ? "Zähler · Zähler, Nenner · Nenner." : "Mit dem Kehrwert malnehmen.", kb:"frac"};
  }});
topic({id:"dez", area:"bruch", g:"56", t:"Dezimalzahlen", e:"🔸",
  ex:[{h:"Plus und minus", p:"Komma unter Komma schreiben: $3,75 + 1,6 = 5,35$."},
    {h:"Malnehmen", p:"Ohne Komma rechnen, dann so viele Nachkommastellen wie beide Faktoren zusammen: $2,5 · 0,4$ → $25 · 4 = 100$ → 2 Stellen → $1,00 = 1$."},
    {h:"Teilen", p:"Beim Teiler das Komma wegschieben – beim anderen genauso weit: $7,2 : 0,8 = 72 : 8 = 9$."},
    {h:"Bruch ↔ Dezimal", p:"$1/2 = 0,5$ · $1/4 = 0,25$ · $3/4 = 0,75$ · $1/5 = 0,2$ · $1/8 = 0,125$ · $1/3 = 0,333…$"}],
  gen(l){
    if(Math.random() < 0.3){ const f = RND.p([Q(1, 2), Q(1, 4), Q(3, 4), Q(1, 5), Q(2, 5), Q(3, 5), Q(1, 8), Q(3, 8), Q(7, 20), Q(9, 25), Q(1, 20)]); return {q:"Schreibe als Dezimalzahl: $" + qs(f) + "$", a:num(f, {exact:true}), st:[{why:"Auf Zehntel, Hundertstel oder Tausendstel erweitern oder Zähler : Nenner rechnen", m:qs(f) + " = " + fz(val(f), 4)}], hint:"Nenner auf 10, 100 oder 1000 erweitern.", kb:"num"}; }
    const d1 = l === 1 ? 1 : 2, a = RND.i(11, l === 1 ? 99 : 999) / Math.pow(10, d1), b = RND.i(2, l === 1 ? 9 : 99) / Math.pow(10, RND.i(1, d1));
    const op = l === 1 ? RND.p(["+", "−"]) : RND.p(["+", "−", "·", ":"]);
    let A = a, Bv = b;
    if(op === ":"){ Bv = RND.p([0.2, 0.4, 0.5, 0.8, 1.2, 2.5, 0.25]); A = Math.round(Bv * RND.i(2, 40) * 100) / 100; }
    if(op === "·") Bv = RND.p([0.2, 0.3, 0.5, 1.5, 2.5, 0.4, 1.2]);
    const s = fz(A) + " " + op + " " + fz(Bv);
    const r = Math.round(val(evalQ(parse(s))) * 1e8) / 1e8;
    return {q:"Berechne: $" + s + "$", a:num(r, {exact:true}), s, hint:op === "·" ? "Ohne Komma rechnen, dann Nachkommastellen zählen." : op === ":" ? "Komma beim Teiler wegschieben – bei beiden gleich weit." : "Komma unter Komma.", kb:"num"};
  }});

/* --- Prozent & Zuordnungen --- */
topic({id:"proz", area:"proz", g:"78", t:"Prozentrechnung", e:"％",
  ex:[{h:"Drei Größen", p:"**Grundwert** $G$ (das Ganze, 100 %), **Prozentsatz** $p$ %, **Prozentwert** $W$ (der Anteil). Grundformel: $W = G · p/100$."},
    {h:"Umgestellt", p:"$p = W/G · 100$ und $G = W · 100/p$. Tipp: 1 % ist $G : 100$ – dann hochrechnen (Dreisatz)."},
    {h:"Zu- und Abnahme", p:"Um 15 % erhöhen: $· 1,15$. Um 20 % senken: $· 0,8$. Das ist der **Wachstumsfaktor**."}],
  gen(l){
    const p = RND.p(l === 1 ? [10, 20, 25, 50, 5, 1] : [12, 15, 8, 30, 40, 2.5, 35, 75]);
    const G = l === 1 ? RND.i(1, 20) * 20 : RND.i(4, 90) * 10;
    const W = G * p / 100;
    const k = l === 1 ? "W" : RND.p(["W", "p", "G", l === 3 ? "auf" : "W"]);
    if(k === "W") return {q:"Wie viel sind $" + fz(p) + " %$ von $" + G + "$ €?", a:num(W, {tol:0.005}), s:fz(p) + " % von " + G, hint:"W = G · p/100", kb:"num"};
    if(k === "p") return {q:"Wie viel Prozent sind $" + fz(W) + "$ € von $" + G + "$ €?", a:num(p, {tol:0.05}), s:"Wie viel Prozent sind " + fz(W) + " von " + G, hint:"p = W/G · 100", kb:"num"};
    if(k === "G") return {q:"$" + fz(W) + "$ € sind $" + fz(p) + " %$. Wie groß ist der Grundwert?", a:num(G, {tol:0.005}), s:fz(W) + " sind " + fz(p) + " %", hint:"G = W · 100/p", kb:"num"};
    const up = Math.random() < 0.5, q = up ? 1 + p / 100 : 1 - p / 100;
    return {q:"Ein Preis von $" + G + "$ € wird um $" + fz(p) + " %$ " + (up ? "erhöht" : "gesenkt") + ". Neuer Preis?", a:num(G * q, {tol:0.005}), s:G + " € um " + fz(p) + " % " + (up ? "erhöhen" : "verringern"), hint:"Mit dem Faktor " + fz(q) + " malnehmen.", kb:"num"};
  }});
topic({id:"zins", area:"proz", g:"78", t:"Zinsen & Zinseszins", e:"🏦",
  ex:[{h:"Jahreszinsen", p:"$Z = K · p/100$ (Kapital $K$, Zinssatz $p$ %). Für Monate: $Z = K · p/100 · m/12$, für Tage: $· t/360$."},
    {h:"Zinseszins", p:"Die Zinsen werden mitverzinst: $K_n = K_0 · q^n$ mit $q = 1 + p/100$. Beispiel: $1000 € · 1,05^3 ≈ 1157,63 €$."}],
  gen(l){
    const K = RND.i(2, 50) * 100, p = RND.p([1, 1.5, 2, 2.5, 3, 4, 5]);
    if(l === 1) return {q:"Wie viele Zinsen bringen $" + K + "$ € bei $" + fz(p) + " %$ in einem Jahr?", a:num(K * p / 100, {tol:0.005}), s:"Zinsen für " + K + " € bei " + fz(p) + " %", hint:"Z = K · p/100", kb:"num"};
    if(l === 2){ const m = RND.p([3, 4, 6, 8, 9]); const Z = K * p / 100 * m / 12; return {q:"Wie viele Zinsen bringen $" + K + "$ € bei $" + fz(p) + " %$ in $" + m + "$ Monaten?", a:num(Z, {tol:0.006}), st:[{why:"Jahreszinsen", m:"Z = " + K + " · " + fz(p) + "/100 = " + fz(K * p / 100, 2) + " €"}, {why:"Nur " + m + " von 12 Monaten", m:"Z = " + fz(K * p / 100, 2) + " · " + m + "/12 = " + fz(Z, 2) + " €"}], hint:"Jahreszinsen · m/12", kb:"num"}; }
    const n = RND.i(2, 10);
    return {q:"$" + K + "$ € werden zu $" + fz(p) + " %$ angelegt (Zinseszins). Wie viel Geld ist es nach $" + n + "$ Jahren?", a:num(K * Math.pow(1 + p / 100, n), {tol:0.01}), s:K + " € zu " + fz(p) + " % für " + n + " Jahre", hint:"K_n = K_0 · q^n mit q = " + fz(1 + p / 100), kb:"num"};
  }});
topic({id:"dreisatz", area:"proz", g:"56", t:"Dreisatz", e:"⚖️",
  ex:[{h:"Proportional", p:"**Je mehr, desto mehr** (doppelt so viele Hefte → doppelter Preis). Dreisatz: 1. Gegebenes aufschreiben, 2. **auf 1 rechnen** (teilen), 3. **auf das Gesuchte** rechnen (malnehmen)."},
    {h:"Antiproportional", p:"**Je mehr, desto weniger** (mehr Arbeiter → weniger Tage). Hier ist es umgekehrt: beim Schritt auf 1 **malnehmen**, dann **teilen**. Das Produkt bleibt gleich."},
    {h:"Beispiel", p:"3 Hefte kosten 4,50 €. 1 Heft: $4,50 : 3 = 1,50 €$. 7 Hefte: $1,50 · 7 = 10,50 €$."}],
  gen(l){
    const anti = l >= 2 && Math.random() < 0.45;
    if(!anti){
      const items = RND.p([["Hefte", "kosten", "€"], ["Liter Benzin", "kosten", "€"], ["kg Äpfel", "kosten", "€"], ["Stunden Arbeit", "bringen", "€"]]);
      const a = RND.i(2, 8), unit = l === 1 ? RND.i(1, 9) : RND.i(11, 99) / 10, b = RND.i(2, 12);
      const A = Math.round(a * unit * 100) / 100, r = Math.round(unit * b * 100) / 100;
      return {q:a + " " + items[0] + " " + items[1] + " " + fz(A, 2) + " " + items[2] + ". Wie viel " + items[1] + " " + b + " " + items[0] + "?", a:num(r, {tol:0.006}), st:[{why:"Gegeben", m:a + " → " + fz(A, 2)}, {why:"Auf 1 rechnen: teilen durch " + a, m:"1 → " + fz(A, 2) + " : " + a + " = " + fz(unit, 2)}, {why:"Auf " + b + " rechnen: mal " + b, m:b + " → " + fz(unit, 2) + " · " + b + " = " + fz(r, 2)}], hint:"Erst ausrechnen, was 1 kostet.", kb:"num"};
    }
    const T = RND.i(2, 12), w = RND.i(2, 8); const total = T * w;
    const ds = [2, 3, 4, 5, 6, 8, 10, 12].filter(z=>z !== w && total % z === 0);
    if(!ds.length) return this.gen(l);
    const w2 = RND.p(ds);
    const ctx = RND.p([["Arbeiter", "Tage"], ["Pumpen", "Stunden"], ["Bagger", "Tage"]]);
    return {q:w + " " + ctx[0] + " brauchen " + T + " " + ctx[1] + ". Wie lange brauchen " + w2 + " " + ctx[0] + " (gleich schnell)?", a:num(total / w2, {tol:0.01}), st:[{why:"Antiproportional: mehr " + ctx[0] + " → weniger " + ctx[1], m:w + " → " + T}, {why:"Auf 1 rechnen: **mal** " + w + " (einer braucht länger)", m:"1 → " + T + " · " + w + " = " + total}, {why:"Auf " + w2 + " rechnen: **geteilt** durch " + w2, m:w2 + " → " + total + " : " + w2 + " = " + fz(total / w2, 2)}], hint:"Antiproportional: erst mal, dann geteilt.", kb:"num"};
  }});

/* --- Terme & Gleichungen --- */
topic({id:"terme", area:"term", g:"78", t:"Terme zusammenfassen", e:"🧩",
  ex:[{h:"Gleichartige Glieder", p:"Nur Glieder mit **gleicher Variable und gleicher Hochzahl** darf man zusammenfassen: $3a + 5b − a + 2b = 2a + 7b$. $x^2$ und $x$ sind verschieden!"},
    {h:"Malnehmen", p:"Zahlen mit Zahlen, Buchstaben mit Buchstaben: $3a · 4b = 12ab$, $2x · 5x = 10x^2$."}],
  gen(l){
    const vs = l === 1 ? ["a", "b"] : ["x", "y"];
    if(l === 3 && Math.random() < 0.4){ const a = RND.i(2, 6), b = RND.nz(-6, 6), w = RND.p(["y", "x"]); const q = a + "x · " + (b < 0 ? "(" + qs(Q(b)) + "y)" : b + "y") + " · " + w; return {q:"Vereinfache: $" + q + "$", a:{t:"expr", p:polyText(toPoly(parse(q))), form:"exp"}, st:[{why:"Zahlen mit Zahlen, Buchstaben mit Buchstaben malnehmen", m:q + " = " + polyText(toPoly(parse(q)))}], hint:"Zahlen zusammen malnehmen, gleiche Buchstaben als Potenz.", kb:"x"}; }
    const n = l === 1 ? 4 : l === 2 ? 5 : 6;
    const parts = [];
    for(let i = 0; i < n; i++){ const c = RND.nz(-9, 9); const v = l === 3 && Math.random() < 0.3 ? "x^2" : RND.p(vs); parts.push({c, v}); }
    if(l >= 2) parts.push({c:RND.nz(-9, 9), v:""});
    const s = parts.map((p, i)=>(i ? (p.c < 0 ? " − " : " + ") : (p.c < 0 ? "−" : "")) + (Math.abs(p.c) === 1 && p.v ? "" : Math.abs(p.c)) + p.v).join("");
    const P0 = toPoly(parse(s));
    return {q:"Fasse zusammen: $" + s + "$", a:{t:"expr", p:polyText(P0), form:"exp"}, s:"vereinfache " + s, hint:"Sortiere nach Buchstaben und fasse gleiche zusammen.", kb:"x"};
  }});
topic({id:"klammer", area:"term", g:"78", t:"Klammern auflösen", e:"( )",
  ex:[{h:"Plus- und Minusklammer", p:"**+** vor der Klammer: Klammer einfach weglassen. **−** vor der Klammer: Klammer weglassen und **alle Vorzeichen umdrehen**: $5 − (2x − 3) = 5 − 2x + 3$."},
    {h:"Ausmultiplizieren", p:"Jedes Glied in der Klammer mit dem Faktor malnehmen: $3(2x − 4) = 6x − 12$, $−2(x − 5) = −2x + 10$."},
    {h:"Zwei Klammern", p:"Jedes Glied mal jedes Glied: $(x + 2)(x + 3) = x^2 + 3x + 2x + 6 = x^2 + 5x + 6$."}],
  gen(l){
    let s;
    const a = RND.nz(-6, 6), b = RND.nz(-9, 9), c = RND.i(2, 6), d = RND.nz(-9, 9), e = RND.nz(-5, 5);
    if(l === 1) s = RND.p([c + "(" + LX(RND.i(1, 5), b) + ")", RND.i(1, 9) + "x − (" + LX(RND.i(1, 5), b) + ")", qs(Q(a)) + "(" + LX(1, b) + ")"]);
    else if(l === 2) s = RND.p([c + "(" + LX(RND.i(1, 4), b) + ") − " + RND.i(2, 5) + "(" + LX(1, d) + ")", LX(RND.i(1, 9), RND.nz(-9, 9)) + " − " + c + "(" + LX(RND.nz(-4, 4), d) + ")"]);
    else s = RND.p(["(" + LX(1, b) + ")(" + LX(1, d) + ")", "(" + LX(RND.i(2, 3), b) + ")(" + LX(1, e) + ")", "(" + LX(1, b) + ")(" + LX(1, d) + ") − " + c + "x"]);
    const P0 = toPoly(parse(s));
    return {q:"Löse die Klammern auf und fasse zusammen: $" + s + "$", a:{t:"expr", p:polyText(P0), form:"exp"}, s:"vereinfache " + s, hint:"Jedes Glied in der Klammer mit dem Faktor davor malnehmen – auf das Vorzeichen achten!", kb:"x"};
  }});
topic({id:"binom", area:"term", g:"78", t:"Binomische Formeln", e:"🅱️",
  ex:[{h:"Die drei Formeln", p:"1. $(a + b)^2 = a^2 + 2ab + b^2$ · 2. $(a − b)^2 = a^2 − 2ab + b^2$ · 3. $(a + b)(a − b) = a^2 − b^2$"},
    {h:"Beispiel", p:"$(x + 3)^2 = x^2 + 2 · x · 3 + 3^2 = x^2 + 6x + 9$. **Fehler-Klassiker:** $(x + 3)^2$ ist **nicht** $x^2 + 9$ – das mittlere Glied $2ab$ nicht vergessen!"},
    {h:"Rückwärts", p:"$x^2 − 10x + 25$: $a = x$, $b = 5$, $2ab = 10x$ passt → $(x − 5)^2$. $x^2 − 49 = (x + 7)(x − 7)$."}],
  gen(l){
    const k = RND.i(1, 9), m = l === 1 ? 1 : RND.i(1, 4), kind = RND.i(1, 3);
    const A = m === 1 ? "x" : m + "x";
    if(l === 3){
      // rückwärts
      const s = kind === 3 ? PX([-k * k, 0, m * m]) : PX([k * k, kind === 1 ? 2 * m * k : -2 * m * k, m * m]);
      const f = kind === 3 ? "(" + A + " + " + k + ")(" + A + " − " + k + ")" : "(" + A + (kind === 1 ? " + " : " − ") + k + ")^2";
      return {q:"Schreibe als Produkt (binomische Formel rückwärts): $" + s + "$", a:{t:"expr", p:f, form:"fac"}, s:"faktorisiere " + s, hint:"Welche Zahl ist b? Prüfe das mittlere Glied 2ab.", kb:"x"};
    }
    const s = kind === 3 ? "(" + A + " + " + k + ")(" + A + " − " + k + ")" : "(" + A + (kind === 1 ? " + " : " − ") + k + ")^2";
    return {q:"Multipliziere mit der binomischen Formel aus: $" + s + "$", a:{t:"expr", p:polyText(toPoly(parse(s))), form:"exp"}, s:"vereinfache " + s, hint:BINOM_TXT[kind], kb:"x"};
  }});
topic({id:"ausklam", area:"term", g:"78", t:"Ausklammern & Faktorisieren", e:"🎁",
  ex:[{h:"Ausklammern", p:"Den **gemeinsamen Faktor** aller Glieder vor die Klammer: $6x + 9 = 3(2x + 3)$, $4x^2 − 8x = 4x(x − 2)$. Probe: wieder ausmultiplizieren."},
    {h:"Vollständig faktorisieren", p:"Erst ausklammern, dann binomische Formel prüfen: $3x^2 − 12 = 3(x^2 − 4) = 3(x + 2)(x − 2)$."}],
  gen(l){
    const g = RND.i(2, 9), a = RND.nz(1, 7), b = RND.nz(-9, 9);
    if(l === 1){ const s = PX([g * b, g * a]); return {q:"Klammere aus: $" + s + "$", a:{t:"expr", p:g + "(" + LX(a, b) + ")", form:"fac"}, s:"faktorisiere " + s, hint:"Welche Zahl steckt in beiden Gliedern?", kb:"x"}; }
    if(l === 2){ const s = PX([0, g * b, g * a]); return {q:"Klammere so viel wie möglich aus: $" + s + "$", a:{t:"expr", p:g + "x(" + LX(a, b) + ")", form:"fac"}, s:"faktorisiere " + s, hint:"Auch x lässt sich ausklammern.", kb:"x"}; }
    const k = RND.i(1, 6); const s = PX([-g * k * k, 0, g]);
    return {q:"Faktorisiere vollständig: $" + s + "$", a:{t:"expr", p:g + "(x + " + k + ")(x − " + k + ")", form:"fac", full:true}, s:"faktorisiere " + s, hint:"Erst " + g + " ausklammern, dann 3. binomische Formel.", kb:"x"};
  }});
topic({id:"lingl", area:"term", g:"78", t:"Lineare Gleichungen", e:"⚖️",
  ex:[{h:"Waage-Prinzip", p:"Eine Gleichung ist wie eine Waage: Was du links machst, musst du **auch rechts** machen. Ziel: $x$ allein auf einer Seite."},
    {h:"Reihenfolge", p:"1. Klammern auflösen und zusammenfassen · 2. $x$-Glieder auf eine Seite ($| − 2x$) · 3. Zahlen auf die andere ($| + 5$) · 4. durch die Zahl vor $x$ teilen ($| : 3$)."},
    {h:"Beispiel", p:"$3x + 5 = x − 7$ → $| − x$: $2x + 5 = −7$ → $| − 5$: $2x = −12$ → $| : 2$: $x = −6$. **Probe:** $3 · (−6) + 5 = −13$ und $−6 − 7 = −13$ ✓"}],
  gen(l){
    const x = RND.nz(-9, 9);
    let s;
    if(l === 1){ const a = RND.i(2, 9), b = RND.nz(-20, 20); s = LX(a, b) + " = " + (a * x + b); }
    else if(l === 2){ const a = RND.i(2, 9), c = RND.nz(-6, 6); const b = RND.nz(-15, 15); let cc = c; if(cc === a) cc = a + 1; const d = a * x + b - cc * x; s = LX(a, b) + " = " + LX(cc, d); }
    else {
      const k = RND.p([0, 1, 2]);
      if(k === 0){ const a = RND.i(2, 5), b = RND.nz(-6, 6); let c = RND.i(2, 4); if(c === a) c = a + 1; const d = a * (x + b) - c * x; s = a + "(" + LX(1, b) + ") = " + LX(c, d); }
      else if(k === 1){ const p = RND.p([2, 3]), q = RND.p([4, 5, 6]); const xx = x * p * q; const r = xx / p - xx / q; s = "x/" + p + " − x/" + q + " = " + qs(Q(r)); return {q:"Löse die Gleichung: $" + s + "$", a:setA([xx]), s, hint:"Mit dem Hauptnenner " + lcm(p, q) + " malnehmen.", kb:"num"}; }
      else { const a = RND.i(2, 4), b = RND.nz(-5, 5), c = RND.p([1, 2, 3, 4].filter(z=>z !== a)), d = RND.nz(-5, 5); const rhs = a * (x + b) - c * (x - d); s = a + "(" + LX(1, b) + ") − " + c + "(" + LX(1, -d) + ") = " + rhs; }
    }
    return {q:"Löse die Gleichung: $" + s + "$", a:setA([x]), s, hint:"x-Glieder auf eine Seite, Zahlen auf die andere.", kb:"num"};
  }});
topic({id:"ungl", area:"term", g:"78", t:"Ungleichungen", e:"≶",
  ex:[{h:"Wie Gleichungen – fast", p:"Man formt um wie bei Gleichungen. **Aber:** Beim Malnehmen oder Teilen mit einer **negativen** Zahl dreht sich das Zeichen um! $−2x < 6$ → $| : (−2)$ → $x > −3$."},
    {h:"Lösung", p:"Die Lösung ist ein ganzer Bereich: $x < 4$ heißt „alle Zahlen kleiner als 4“."}],
  gen(l){
    const x = RND.nz(-8, 8), rel = RND.p(["<", ">", "≤", "≥"]);
    const a = l === 1 ? RND.i(2, 9) : RND.nz(-9, 9) || 2, b = RND.nz(-12, 12);
    let s = LX(a, b) + " " + rel + " " + (a * x + b), out = a < 0 ? FLIP[rel] : rel;
    if(l === 3){ const c = RND.nz(-5, 5); const aa = a === c ? a + 1 : a; s = LX(aa, b) + " " + rel + " " + LX(c, aa * x + b - c * x); out = aa - c < 0 ? FLIP[rel] : rel; }
    return {q:"Löse die Ungleichung: $" + s + "$", a:{t:"ineq", rel:out, v:x}, s, hint:"Achtung bei negativen Zahlen: Zeichen umdrehen!", kb:"ineq"};
  }});
topic({id:"lgs", area:"term", g:"78", t:"Gleichungssysteme", e:"🔀",
  ex:[{h:"Was ist gesucht?", p:"Zwei Gleichungen mit zwei Variablen: Gesucht ist das Zahlenpaar $(x | y)$, das **beide** erfüllt – grafisch der **Schnittpunkt** zweier Geraden."},
    {h:"Einsetzungsverfahren", p:"Eine Gleichung nach einer Variablen auflösen ($y = …$) und in die andere einsetzen."},
    {h:"Gleichsetzungsverfahren", p:"Beide nach derselben Variablen auflösen und gleichsetzen: $2x + 1 = −x + 7$."},
    {h:"Additionsverfahren", p:"Die Gleichungen so malnehmen, dass beim Addieren eine Variable wegfällt. $2x + 3y = 12$ und $x − y = 1$ → II · 3 und addieren: $5x = 15$."}],
  gen(l){
    const x = RND.nz(-6, 6), y = RND.nz(-6, 6);
    let e1, e2;
    if(l === 1){ const m = RND.nz(-3, 3); const b = y - m * x; const a = RND.i(1, 4), c = RND.nz(-3, 3); e1 = "y = " + LX(m, b); e2 = PX([0, a]) + " + " + (c < 0 ? "(" + c + ")" : c) + "y = " + (a * x + c * y); e2 = e2.replace("+ (" + c + ")y", "− " + Math.abs(c) + "y").replace(" 1y", " y"); }
    else { const a = RND.nz(-5, 5), b = RND.nz(-5, 5), c = RND.nz(-5, 5), d = RND.nz(-5, 5); if(a * d === b * c) return this.gen(l); const lin = (p, q, r) => polyText(new Map([["x^1", Q(p)], ["y^1", Q(q)]].filter(t=>t[1].n))) + " = " + r; e1 = lin(a, b, a * x + b * y); e2 = lin(c, d, c * x + d * y); }
    return {q:"Löse das Gleichungssystem:<br>I: $" + e1 + "$<br>II: $" + e2 + "$", a:{t:"tuple", names:["x", "y"], vals:[x, y]}, s:e1 + "; " + e2, hint:l === 1 ? "y aus I in II einsetzen." : "Additionsverfahren: eine Variable durch Malnehmen wegfallen lassen.", kb:"pt"};
  }});
topic({id:"quadgl", area:"term", g:"910", t:"Quadratische Gleichungen", e:"²",
  ex:[{h:"Sonderfälle zuerst", p:"Ohne $x$-Glied: $x^2 = 16$ → $x = ±4$ (zwei Lösungen!). Ohne Zahl: $x^2 − 5x = 0$ → $x(x − 5) = 0$ → $x = 0$ oder $x = 5$ (Satz vom Nullprodukt)."},
    {h:"pq-Formel", p:"Für $x^2 + px + q = 0$: $x_(1,2) = −p/2 ± √((p/2)^2 − q)$. Vorher durch die Zahl vor $x^2$ teilen!"},
    {h:"abc-Formel (Mitternachtsformel)", p:"Für $ax^2 + bx + c = 0$: $x_(1,2) = (−b ± √(b^2 − 4ac))/(2a)$."},
    {h:"Wie viele Lösungen?", p:"Die **Diskriminante** $D$ (unter der Wurzel) entscheidet: $D > 0$ zwei, $D = 0$ eine, $D < 0$ keine Lösung."}],
  gen(l){
    if(l === 1){
      if(Math.random() < 0.5){ const k = RND.i(1, 12), a = RND.p([1, 1, 2, 3]); const s = PX([-a * k * k, 0, a]) + " = 0"; return {q:"Löse: $" + s + "$", a:setA([k, -k]), s, hint:"Nach x² auflösen, dann Wurzel ziehen (±).", kb:"set"}; }
      const k = RND.nz(-9, 9), a = RND.i(1, 3); const s = PX([0, -a * k, a]) + " = 0"; return {q:"Löse: $" + s + "$", a:setA([0, k]), s, hint:"x ausklammern.", kb:"set"};
    }
    const r1 = RND.nz(-9, 9), r2 = RND.nz(-9, 9), a = l === 2 ? 1 : RND.p([1, 2, -1, 3]);
    if(l === 3 && Math.random() < 0.35){
      const p = RND.nz(-6, 6), q = RND.nz(-8, 3);
      const D = p * p / 4 - q;
      const s = PX([q, p, 1]) + " = 0";
      return {q:"Löse (auf 2 Stellen runden): $" + s + "$", a:D < 0 ? setA([], {none:true}) : setA(D === 0 ? [-p / 2] : [-p / 2 + Math.sqrt(D), -p / 2 - Math.sqrt(D)]), s, hint:"pq-Formel mit p = " + p + " und q = " + q + ".", kb:"set"};
    }
    const s = PX([a * r1 * r2, -a * (r1 + r2), a]) + " = 0";
    return {q:"Löse: $" + s + "$", a:setA(r1 === r2 ? [r1] : [r1, r2]), s, hint:a === 1 ? "pq-Formel: p und q ablesen." : "Erst durch " + a + " teilen, dann pq-Formel.", kb:"set"};
  }});
topic({id:"bruchgl", area:"term", g:"910", t:"Bruchgleichungen", e:"➗",
  ex:[{h:"Definitionsmenge", p:"Zuerst aufschreiben, welche Zahlen **nicht** eingesetzt werden dürfen (Nenner = 0): Bei $3/(x − 2)$ ist $x ≠ 2$."},
    {h:"Brüche weg", p:"Beide Seiten mit dem **Hauptnenner** malnehmen und kürzen. Dann ist es eine normale Gleichung. Am Ende prüfen, ob die Lösung erlaubt ist!"}],
  gen(l){
    const x = RND.nz(-6, 8);
    if(l === 1){ const a = RND.nz(-12, 12) * 1; const b = RND.nz(-5, 5); if(x === 0) return this.gen(l); const c = a / x + b; if(!Number.isInteger(c)) return this.gen(l); const s = a + "/x " + (b < 0 ? "− " + -b : "+ " + b) + " = " + c; return {q:"Löse: $" + s + "$", a:setA([x]), s, hint:"Mit x malnehmen.", kb:"num"}; }
    const k = RND.nz(-4, 4); if(x + k === 0 || x === 0) return this.gen(l);
    const a = RND.i(1, 6), b = RND.i(1, 6);
    // a/(x+k) = b/x  →  a x = b(x + k) → x(a − b) = bk
    if(a === b) return this.gen(l);
    const xs = b * k / (a - b); if(!Number.isInteger(xs) || xs === 0 || xs + k === 0) return this.gen(l);
    const s = a + "/(" + LX(1, k) + ") = " + b + "/x";
    return {q:"Löse: $" + s + "$", a:setA([xs]), s, hint:"Hauptnenner x · (" + LX(1, k) + ").", kb:"num"};
  }});
topic({id:"expgl", area:"term", g:"910", t:"Exponentialgleichungen & Logarithmus", e:"📈",
  ex:[{h:"Gleiche Basis", p:"$2^x = 32 = 2^5$ → $x = 5$ (Exponentenvergleich)."},
    {h:"Logarithmus", p:"$log_b(a)$ ist die Hochzahl, mit der man $b$ potenzieren muss, um $a$ zu erhalten: $log_2(8) = 3$, $lg(1000) = 3$. Für $b^x = a$ gilt $x = ln(a)/ln(b)$."},
    {h:"Regeln", p:"$log(a·b) = log a + log b$ · $log(a/b) = log a − log b$ · $log(a^n) = n · log a$"}],
  gen(l){
    if(l === 1){ const b = RND.p([2, 3, 5, 10]), e = RND.i(2, b === 2 ? 8 : 4); const s = b + "^x = " + Math.pow(b, e); return {q:"Löse: $" + s + "$", a:setA([e]), s, hint:"Schreibe " + Math.pow(b, e) + " als Potenz von " + b + ".", kb:"num"}; }
    if(l === 2){ const b = RND.p([2, 3, 5]), e = RND.i(1, 4), c = RND.i(2, 6); const s = c + " · " + b + "^x = " + c * Math.pow(b, e); return {q:"Löse: $" + s + "$", a:setA([e]), s, hint:"Erst durch " + c + " teilen.", kb:"num"}; }
    const b = RND.p([2, 3, 1.5, 1.05]), r = RND.i(3, 50);
    const s = fz(b) + "^x = " + r;
    return {q:"Löse (auf 2 Stellen runden): $" + s + "$", a:setA([Math.log(r) / Math.log(b)]), s, hint:"Logarithmieren: x = ln(" + r + ")/ln(" + fz(b) + ").", kb:"num"};
  }});

/* --- Funktionen --- */
topic({id:"linf", area:"fun", g:"78", t:"Lineare Funktionen", e:"📉",
  ex:[{h:"Form", p:"$f(x) = mx + b$: $m$ ist die **Steigung**, $b$ der **y-Achsenabschnitt** (dort schneidet die Gerade die y-Achse)."},
    {h:"Steigung aus zwei Punkten", p:"$m = (y_2 − y_1)/(x_2 − x_1)$. Dann $b$: einen Punkt einsetzen und nach $b$ auflösen."},
    {h:"Nullstelle", p:"$f(x) = 0$ setzen: $2x − 4 = 0$ → $x = 2$."}],
  gen(l){
    const m = RND.p(l === 1 ? [1, 2, -1, -2, 3] : [1, 2, -1, -2, 3, 0.5, -0.5, -3]), b = RND.i(-3, 3);
    if(l === 1){
      return {q:"Lies die Steigung $m$ und den y-Achsenabschnitt $b$ ab und gib die Funktion an.", fig:figGrid(x=>m * x + b), a:{t:"expr", p:LX(fromFloat(m), b)}, st:[{why:"y-Achsenabschnitt: Dort schneidet die Gerade die y-Achse", m:"b = " + b}, {why:"Steigungsdreieck: 1 nach rechts, dann hoch/runter", m:"m = " + fz(m)}, {why:"In f(x) = mx + b einsetzen", m:"f(x) = " + LX(fromFloat(m), b)}], hint:"Wo schneidet die Gerade die y-Achse? Wie viel geht es pro Kästchen nach oben?", kb:"x"};
    }
    if(l === 2){
      const x1 = RND.i(-4, 1), x2 = x1 + RND.i(1, 4), mm = RND.nz(-3, 3), bb = RND.i(-5, 5);
      const y1 = mm * x1 + bb, y2 = mm * x2 + bb;
      return {q:"Eine Gerade geht durch $P(" + x1 + " | " + y1 + ")$ und $Q(" + x2 + " | " + y2 + ")$. Bestimme die Funktionsgleichung.", a:{t:"expr", p:LX(mm, bb)}, st:[{why:"Steigung: $m = (y_2 − y_1)/(x_2 − x_1)$", m:"m = (" + y2 + " − " + (y1 < 0 ? "(" + qs(Q(y1)) + ")" : y1) + ")/(" + x2 + " − " + (x1 < 0 ? "(" + qs(Q(x1)) + ")" : x1) + ") = " + mm}, {why:"P einsetzen: $" + y1 + " = " + mm + " · " + (x1 < 0 ? "(" + qs(Q(x1)) + ")" : x1) + " + b$", m:"b = " + bb}, {why:"Ergebnis", m:"f(x) = " + LX(mm, bb)}], hint:"Erst m mit dem Steigungsdreieck, dann b durch Einsetzen.", kb:"x"};
    }
    const mm = RND.nz(-5, 5), r = RND.nz(-6, 6), bb = -mm * r;
    return {q:"Bestimme die Nullstelle von $f(x) = " + LX(mm, bb) + "$.", a:setA([r]), s:"Nullstellen von f(x) = " + LX(mm, bb), hint:"f(x) = 0 setzen.", kb:"num"};
  }});
topic({id:"quadf", area:"fun", g:"910", t:"Quadratische Funktionen", e:"🏹",
  ex:[{h:"Parabeln", p:"$f(x) = ax^2 + bx + c$. $a > 0$: nach oben offen, $a < 0$: nach unten. $|a| > 1$: schmaler (gestreckt), $|a| < 1$: breiter (gestaucht)."},
    {h:"Scheitelpunktform", p:"$f(x) = a(x − d)^2 + e$ hat den Scheitel $S(d | e)$ – **Vorsicht:** $(x + 3)^2$ bedeutet $d = −3$!"},
    {h:"Von der Normalform zum Scheitel", p:"Quadratische Ergänzung: $x^2 − 4x + 3 = (x^2 − 4x + 4) − 4 + 3 = (x − 2)^2 − 1$ → $S(2 | −1)$. Oder: $x_S = −b/(2a)$, $y_S = f(x_S)$."}],
  gen(l){
    const d = RND.i(-4, 4), e = RND.i(-5, 5), a = l === 1 ? 1 : RND.p([1, -1, 2, -2, 0.5]);
    if(l === 1){
      const s = "f(x) = (x" + (d < 0 ? " + " + -d : d > 0 ? " − " + d : "") + ")^2" + (e < 0 ? " − " + -e : e > 0 ? " + " + e : "");
      return {q:"Gib den Scheitelpunkt an: $" + s + "$", a:{t:"pt", x:d, y:e}, st:[{why:"Scheitelpunktform $f(x) = (x − d)^2 + e$: Vorzeichen in der Klammer umdrehen", m:"S(" + d + " | " + e + ")"}], fig:figGrid(x=>(x - d) * (x - d) + e, [[d, e]]), hint:"Vorzeichen in der Klammer umdrehen!", kb:"pt"};
    }
    if(l === 2){
      const A = fromFloat(a), s = PX([qadd(qmul(A, Q(d * d)), Q(e)), qmul(A, Q(-2 * d)), A]);
      return {q:"Bestimme den Scheitelpunkt von $f(x) = " + s + "$.", a:{t:"pt", x:d, y:e}, s:"f(x) = " + s, hint:"Quadratische Ergänzung oder x_S = −b/(2a).", kb:"pt"};
    }
    const r1 = RND.nz(-5, 5), r2 = RND.nz(-5, 5), aa = RND.p([1, -1, 2]);
    const s = PX([aa * r1 * r2, -aa * (r1 + r2), aa]);
    return {q:"Bestimme die Nullstellen von $f(x) = " + s + "$.", a:setA(r1 === r2 ? [r1] : [r1, r2]), s:"Nullstellen von f(x) = " + s, hint:"f(x) = 0 setzen und pq-Formel.", kb:"set"};
  }});
topic({id:"expf", area:"fun", g:"910", t:"Exponentielles Wachstum", e:"🦠",
  ex:[{h:"Formel", p:"$f(t) = a · q^t$: Startwert $a$, Wachstumsfaktor $q$. Wachstum um $p$ %: $q = 1 + p/100$. Abnahme um $p$ %: $q = 1 − p/100$."},
    {h:"Verdopplung/Halbierung", p:"Bei Verdopplung pro Zeitschritt ist $q = 2$, bei Halbwertszeit $q = 0,5$ pro Halbwertszeit."}],
  gen(l){
    const a = RND.i(1, 20) * 50, p = RND.p([2, 3, 5, 8, 10, 12, 20]), t = RND.i(2, l === 3 ? 12 : 6);
    const up = l === 1 || Math.random() < 0.6, q = up ? 1 + p / 100 : 1 - p / 100;
    const r = a * Math.pow(q, t);
    const ctx = up ? RND.p(["Eine Bakterienkultur hat " + a + " Bakterien und wächst um " + p + " % pro Stunde. Wie viele sind es nach " + t + " Stunden?", "Ein Konto mit " + a + " € wächst jährlich um " + p + " %. Wie viel ist es nach " + t + " Jahren?"]) : "Ein Auto kostet " + a * 20 + " € und verliert jedes Jahr " + p + " % an Wert. Wert nach " + t + " Jahren?";
    const A = up ? a : a * 20, R = A * Math.pow(q, t);
    return {q:ctx, a:num(R, {tol:Math.max(0.6, R * 0.002)}), st:[{why:"Wachstumsfaktor", m:"q = 1 " + (up ? "+ " : "− ") + p + "/100 = " + fz(q)}, {why:"Formel $f(t) = a · q^t$", m:"f(" + t + ") = " + A + " · " + fz(q) + "^" + t + " ≈ " + fz(R, 2)}], hint:"q = " + fz(q) + ", dann a · q^t.", kb:"num"};
  }});
topic({id:"trig", area:"fun", g:"910", t:"Trigonometrie", e:"📐",
  ex:[{h:"Im rechtwinkligen Dreieck", p:"**sin** α = Gegenkathete/Hypotenuse · **cos** α = Ankathete/Hypotenuse · **tan** α = Gegenkathete/Ankathete. Merkhilfe: **GAGA HHAG** (sin = G/H, cos = A/H, tan = G/A)."},
    {h:"Welche Seite ist welche?", p:"Die **Hypotenuse** liegt dem rechten Winkel gegenüber (längste Seite). Die **Gegenkathete** liegt dem Winkel α gegenüber, die **Ankathete** liegt an α an."},
    {h:"Winkel berechnen", p:"Mit der Umkehrfunktion: $α = sin^(−1)(G/H)$. Taschenrechner auf **DEG** stellen!"}],
  gen(l){
    const al = RND.i(20, 70), c = RND.i(4, 20);
    const a = c * Math.sin(al * DEG), b = c * Math.cos(al * DEG);
    if(l === 3){ const G = RND.i(3, 12), H = G + RND.i(2, 9); const A = Math.asin(G / H) / DEG; return {q:"Im rechtwinkligen Dreieck ist die Gegenkathete von α $" + G + "$ cm, die Hypotenuse $" + H + "$ cm lang. Berechne α.", fig:figRight("a = " + G + " cm", "b", "c = " + H + " cm", "α"), a:num(A, {tol:0.06}), st:[{why:"sin α = Gegenkathete/Hypotenuse", m:"sin(α) = " + G + "/" + H}, {why:"Umkehrfunktion", m:"α = sin^(−1)(" + G + "/" + H + ") ≈ " + fz(A, 1) + "°"}], hint:"sin α = G/H, dann sin⁻¹.", kb:"num"}; }
    const k = l === 1 ? "a" : RND.p(["a", "b"]);
    const r = k === "a" ? a : b;
    return {q:"Rechtwinkliges Dreieck: Hypotenuse $c = " + c + "$ cm, Winkel $α = " + al + "°$. Berechne " + (k === "a" ? "die Gegenkathete $a$" : "die Ankathete $b$") + " (auf 2 Stellen).", fig:figRight("a", "b", "c = " + c + " cm", "α = " + al + "°"), a:num(r, {tol:0.011}), st:[{why:k === "a" ? "sin α = a/c, also a = c · sin α" : "cos α = b/c, also b = c · cos α", m:k + " = " + c + " · " + (k === "a" ? "sin" : "cos") + "(" + al + "°) ≈ " + fz(r, 2) + " cm"}], hint:k === "a" ? "sin α = Gegenkathete/Hypotenuse" : "cos α = Ankathete/Hypotenuse", kb:"num"};
  }});

/* --- Geometrie --- */
topic({id:"winkel", area:"geo", g:"56", t:"Winkel", e:"∠",
  ex:[{h:"Winkelarten", p:"spitz (< 90°), recht (= 90°), stumpf (90°–180°), gestreckt (= 180°), überstumpf (> 180°), Vollwinkel (360°)."},
    {h:"An Geraden", p:"**Nebenwinkel** ergänzen sich zu 180°. **Scheitelwinkel** (gegenüber) sind gleich groß. An Parallelen: **Stufenwinkel** und **Wechselwinkel** sind gleich groß."},
    {h:"Winkelsummen", p:"Im **Dreieck** 180°, im **Viereck** 360°, allgemein im n-Eck $(n − 2) · 180°$."}],
  gen(l){
    if(l === 1){ const a = RND.i(25, 155); const nb = Math.random() < 0.5; return {q:nb ? "Ein Winkel ist $" + a + "°$. Wie groß ist sein **Nebenwinkel**?" : "Ein Winkel ist $" + a + "°$. Wie groß ist sein **Scheitelwinkel**?", fig:figAngles(a, "?"), a:num(nb ? 180 - a : a), st:[{why:nb ? "Nebenwinkel ergänzen sich zu 180°" : "Scheitelwinkel sind gleich groß", m:nb ? "180° − " + a + "° = " + (180 - a) + "°" : a + "°"}], hint:nb ? "Zusammen 180°." : "Gegenüberliegend → gleich groß.", kb:"num"}; }
    if(l === 2){ const a = RND.i(20, 100), b = RND.i(20, 150 - a); return {q:"In einem Dreieck sind $α = " + a + "°$ und $β = " + b + "°$. Berechne $γ$.", a:num(180 - a - b), st:[{why:"Winkelsumme im Dreieck: 180°", m:"γ = 180° − " + a + "° − " + b + "° = " + (180 - a - b) + "°"}], hint:"Winkelsumme im Dreieck = 180°.", kb:"num"}; }
    const n = RND.i(5, 10);
    if(Math.random() < 0.5) return {q:"Wie groß ist die Innenwinkelsumme in einem " + n + "-Eck?", a:num((n - 2) * 180), st:[{why:"In (n − 2) Dreiecke zerlegen", m:"(" + n + " − 2) · 180° = " + (n - 2) * 180 + "°"}], hint:"(n − 2) · 180°", kb:"num"};
    return {q:"Wie groß ist **ein** Innenwinkel im regelmäßigen " + n + "-Eck (auf 1 Stelle)?", a:num((n - 2) * 180 / n, {tol:0.051}), st:[{why:"Winkelsumme durch Anzahl der Ecken", m:"(" + n + " − 2) · 180° : " + n + " ≈ " + fz((n - 2) * 180 / n, 1) + "°"}], hint:"Winkelsumme : Anzahl Ecken", kb:"num"};
  }});
topic({id:"flaeche", area:"geo", g:"56", t:"Umfang & Flächeninhalt", e:"⬛",
  ex:[{h:"Rechteck und Quadrat", p:"Rechteck: $A = a · b$, $u = 2a + 2b$. Quadrat: $A = a^2$, $u = 4a$."},
    {h:"Dreieck, Parallelogramm, Trapez", p:"Dreieck: $A = g · h/2$ · Parallelogramm: $A = g · h$ · Trapez: $A = (a + c)/2 · h$ (Mittelwert der parallelen Seiten mal Höhe)."},
    {h:"Einheiten", p:"Fläche hat **Quadrat**einheiten (cm²), Umfang normale Längeneinheiten (cm)."}],
  gen(l){
    const a = RND.i(3, 15), b = RND.i(2, 12);
    if(l === 1){ const u = Math.random() < 0.5; return {q:"Ein Rechteck ist $" + a + "$ cm lang und $" + b + "$ cm breit. Berechne " + (u ? "den **Umfang**." : "den **Flächeninhalt**."), fig:figRect(a, b, a + " cm", b + " cm"), a:num(u ? 2 * a + 2 * b : a * b), st:[{why:u ? "u = 2a + 2b" : "A = a · b", m:u ? "u = 2 · " + a + " + 2 · " + b + " = " + (2 * a + 2 * b) + " cm" : "A = " + a + " · " + b + " = " + a * b + " cm²"}], hint:u ? "Alle Seiten zusammen." : "Länge mal Breite.", kb:"num"}; }
    if(l === 2){ const g = RND.i(4, 16), h = RND.i(3, 12); const tri = Math.random() < 0.6; return {q:tri ? "Ein Dreieck hat die Grundseite $g = " + g + "$ cm und die Höhe $h = " + h + "$ cm. Flächeninhalt?" : "Ein Parallelogramm hat $g = " + g + "$ cm und $h = " + h + "$ cm. Flächeninhalt?", fig:tri ? figTri(g, h, "g = " + g + " cm", "h = " + h + " cm") : null, a:num(tri ? g * h / 2 : g * h), st:[{why:tri ? "A = g · h / 2" : "A = g · h", m:"A = " + g + " · " + h + (tri ? " : 2" : "") + " = " + fz(tri ? g * h / 2 : g * h) + " cm²"}], hint:tri ? "Grundseite mal Höhe, durch 2." : "Grundseite mal Höhe.", kb:"num"}; }
    const A2 = RND.i(6, 15), c = RND.i(2, A2 - 1), h = RND.i(3, 10);
    if(Math.random() < 0.5) return {q:"Ein Trapez hat die parallelen Seiten $a = " + A2 + "$ cm und $c = " + c + "$ cm und die Höhe $h = " + h + "$ cm. Flächeninhalt?", a:num((A2 + c) / 2 * h), st:[{why:"A = (a + c)/2 · h", m:"A = (" + A2 + " + " + c + ")/2 · " + h + " = " + fz((A2 + c) / 2 * h) + " cm²"}], hint:"Mittelwert der parallelen Seiten mal Höhe.", kb:"num"};
    const s = RND.i(3, 12), A = s * s * RND.i(1, 1);
    return {q:"Ein Quadrat hat den Flächeninhalt $" + A + "$ cm². Wie groß ist der Umfang?", a:num(4 * s), st:[{why:"Seitenlänge: Wurzel aus der Fläche", m:"a = √" + A + " = " + s + " cm"}, {why:"Umfang u = 4a", m:"u = 4 · " + s + " = " + 4 * s + " cm"}], hint:"Erst die Seite: a = √A.", kb:"num"};
  }});
topic({id:"kreis", area:"geo", g:"78", t:"Kreis", e:"⭕",
  ex:[{h:"Formeln", p:"Umfang $u = 2πr = πd$ · Fläche $A = πr^2$ · $π ≈ 3,14159$. Durchmesser $d = 2r$."},
    {h:"Rückwärts", p:"Aus dem Umfang: $r = u/(2π)$. Aus der Fläche: $r = √(A/π)$."},
    {h:"Kreisteile", p:"Kreisausschnitt mit Winkel α: $A = πr^2 · α/360°$, Bogen $b = 2πr · α/360°$."}],
  gen(l){
    const r = RND.i(2, 15);
    if(l === 1){ const u = Math.random() < 0.5; return {q:"Ein Kreis hat den Radius $r = " + r + "$ cm. Berechne " + (u ? "den Umfang" : "den Flächeninhalt") + " (auf 2 Stellen).", fig:figCircle("r = " + r), a:num(u ? 2 * Math.PI * r : Math.PI * r * r, {tol:0.011}), st:[{why:u ? "u = 2πr" : "A = πr²", m:(u ? "u = 2 · π · " + r : "A = π · " + r + "^2") + " ≈ " + fz(u ? 2 * Math.PI * r : Math.PI * r * r, 2)}], hint:u ? "u = 2πr" : "A = πr²", kb:"num"}; }
    if(l === 2){ const d = 2 * r; const u = Math.random() < 0.5; return {q:"Ein Kreis hat den **Durchmesser** $d = " + d + "$ cm. Berechne " + (u ? "den Umfang" : "den Flächeninhalt") + " (auf 2 Stellen).", a:num(u ? Math.PI * d : Math.PI * r * r, {tol:0.011}), st:[{why:"Radius ist der halbe Durchmesser", m:"r = " + d + " : 2 = " + r + " cm"}, {why:u ? "u = πd" : "A = πr²", m:(u ? "u = π · " + d : "A = π · " + r + "^2") + " ≈ " + fz(u ? Math.PI * d : Math.PI * r * r, 2)}], hint:"Erst den Radius bestimmen.", kb:"num"}; }
    const al = RND.p([30, 45, 60, 90, 120, 135, 150, 270]);
    return {q:"Kreisausschnitt: $r = " + r + "$ cm, Winkel $α = " + al + "°$. Flächeninhalt (auf 2 Stellen)?", a:num(Math.PI * r * r * al / 360, {tol:0.011}), st:[{why:"Anteil am ganzen Kreis: α/360°", m:"A = π · " + r + "^2 · " + al + "/360 ≈ " + fz(Math.PI * r * r * al / 360, 2) + " cm²"}], hint:"πr² · α/360°", kb:"num"};
  }});
topic({id:"koerper", area:"geo", g:"78", t:"Volumen & Oberfläche", e:"🧊",
  ex:[{h:"Quader und Würfel", p:"Quader: $V = a · b · c$, $O = 2(ab + ac + bc)$. Würfel: $V = a^3$, $O = 6a^2$."},
    {h:"Prisma und Zylinder", p:"$V = G · h$ (Grundfläche mal Höhe). Zylinder: $V = πr^2h$, $O = 2πr^2 + 2πrh$."},
    {h:"Pyramide, Kegel, Kugel", p:"Pyramide und Kegel: $V = 1/3 · G · h$. Kugel: $V = 4/3 πr^3$, $O = 4πr^2$."}],
  gen(l){
    const a = RND.i(2, 12), b = RND.i(2, 10), c = RND.i(2, 9);
    if(l === 1){ const cube = Math.random() < 0.4; return cube ? {q:"Ein Würfel hat die Kantenlänge $" + a + "$ cm. Volumen?", a:num(a * a * a), st:[{why:"V = a³", m:"V = " + a + "^3 = " + a * a * a + " cm³"}], hint:"a · a · a", kb:"num"} : {q:"Ein Quader ist $" + a + "$ cm lang, $" + b + "$ cm breit und $" + c + "$ cm hoch. Volumen?", fig:figCuboid(a + " cm", b + " cm", c + " cm"), a:num(a * b * c), st:[{why:"V = a · b · c", m:"V = " + a + " · " + b + " · " + c + " = " + a * b * c + " cm³"}], hint:"Länge · Breite · Höhe", kb:"num"}; }
    if(l === 2){ const o = Math.random() < 0.5; return o ? {q:"Berechne die **Oberfläche** eines Quaders mit $a = " + a + "$ cm, $b = " + b + "$ cm, $c = " + c + "$ cm.", fig:figCuboid(a + " cm", b + " cm", c + " cm"), a:num(2 * (a * b + a * c + b * c)), st:[{why:"Je zwei gleiche Rechtecke", m:"O = 2 · (" + a + " · " + b + " + " + a + " · " + c + " + " + b + " · " + c + ") = " + 2 * (a * b + a * c + b * c) + " cm²"}], hint:"O = 2(ab + ac + bc)", kb:"num"} : {q:"Ein Zylinder hat $r = " + b + "$ cm und $h = " + a + "$ cm. Volumen (auf 2 Stellen)?", fig:figCyl("r = " + b, "h = " + a), a:num(Math.PI * b * b * a, {tol:0.011}), st:[{why:"V = πr²h", m:"V = π · " + b + "^2 · " + a + " ≈ " + fz(Math.PI * b * b * a, 2) + " cm³"}], hint:"Grundfläche πr² mal Höhe.", kb:"num"}; }
    const k = RND.p(["kugel", "kegel", "pyr"]);
    if(k === "kugel") return {q:"Eine Kugel hat den Radius $r = " + b + "$ cm. Volumen (auf 2 Stellen)?", a:num(4 / 3 * Math.PI * b * b * b, {tol:0.011}), st:[{why:"V = 4/3 πr³", m:"V = 4/3 · π · " + b + "^3 ≈ " + fz(4 / 3 * Math.PI * b * b * b, 2) + " cm³"}], hint:"4/3 · π · r³", kb:"num"};
    if(k === "kegel") return {q:"Ein Kegel hat $r = " + b + "$ cm und $h = " + a + "$ cm. Volumen (auf 2 Stellen)?", a:num(Math.PI * b * b * a / 3, {tol:0.011}), st:[{why:"V = 1/3 · πr² · h", m:"V = 1/3 · π · " + b + "^2 · " + a + " ≈ " + fz(Math.PI * b * b * a / 3, 2) + " cm³"}], hint:"Ein Drittel vom Zylinder.", kb:"num"};
    return {q:"Eine quadratische Pyramide hat die Grundseite $a = " + b + "$ cm und die Höhe $h = " + a + "$ cm. Volumen?", a:num(b * b * a / 3, {tol:0.011}), st:[{why:"V = 1/3 · G · h mit G = a²", m:"V = 1/3 · " + b + "^2 · " + a + " = " + fz(b * b * a / 3, 2) + " cm³"}], hint:"Ein Drittel von Grundfläche mal Höhe.", kb:"num"};
  }});
topic({id:"pyth", area:"geo", g:"910", t:"Satz des Pythagoras", e:"📐",
  ex:[{h:"Der Satz", p:"Im **rechtwinkligen** Dreieck gilt $a^2 + b^2 = c^2$. $c$ ist die **Hypotenuse** – die längste Seite, gegenüber dem rechten Winkel."},
    {h:"Hypotenuse berechnen", p:"$c = √(a^2 + b^2)$: $a = 3$, $b = 4$ → $c = √25 = 5$."},
    {h:"Kathete berechnen", p:"$a = √(c^2 − b^2)$ – hier wird **abgezogen**!"}],
  gen(l){
    const trip = RND.p([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]]);
    if(l === 1) return {q:"Rechtwinkliges Dreieck mit den Katheten $a = " + trip[0] + "$ cm und $b = " + trip[1] + "$ cm. Wie lang ist die Hypotenuse $c$?", fig:figRight("a = " + trip[0], "b = " + trip[1], "c = ?"), a:num(trip[2]), st:[{why:"c² = a² + b²", m:"c^2 = " + trip[0] + "^2 + " + trip[1] + "^2 = " + trip[2] * trip[2]}, {why:"Wurzel ziehen", m:"c = √" + trip[2] * trip[2] + " = " + trip[2] + " cm"}], hint:"c = √(a² + b²)", kb:"num"};
    if(l === 2) return {q:"Rechtwinkliges Dreieck: Hypotenuse $c = " + trip[2] + "$ cm, Kathete $a = " + trip[0] + "$ cm. Wie lang ist $b$?", fig:figRight("a = " + trip[0], "b = ?", "c = " + trip[2]), a:num(trip[1]), st:[{why:"b² = c² − a²", m:"b^2 = " + trip[2] + "^2 − " + trip[0] + "^2 = " + trip[1] * trip[1]}, {why:"Wurzel ziehen", m:"b = " + trip[1] + " cm"}], hint:"Kathete: b = √(c² − a²)", kb:"num"};
    const a = RND.i(2, 15), b = RND.i(2, 15), c = Math.sqrt(a * a + b * b);
    if(Math.random() < 0.5) return {q:"Ein Rechteck ist $" + a + "$ m lang und $" + b + "$ m breit. Wie lang ist die **Diagonale** (auf 2 Stellen)?", fig:figRect(a, b, a + " m", b + " m"), a:num(c, {tol:0.011}), st:[{why:"Die Diagonale ist die Hypotenuse", m:"d = √(" + a + "^2 + " + b + "^2) = √" + (a * a + b * b) + " ≈ " + fz(c, 2) + " m"}], hint:"d = √(a² + b²)", kb:"num"};
    return {q:"Eine Leiter ist $" + Math.ceil(c + 1) + "$ m lang und steht $" + a + "$ m von der Wand entfernt. Wie hoch reicht sie (auf 2 Stellen)?", a:num(Math.sqrt(Math.pow(Math.ceil(c + 1), 2) - a * a), {tol:0.011}), st:[{why:"Die Leiter ist die Hypotenuse", m:"h = √(" + Math.ceil(c + 1) + "^2 − " + a + "^2) ≈ " + fz(Math.sqrt(Math.pow(Math.ceil(c + 1), 2) - a * a), 2) + " m"}], hint:"Höhe = √(Leiter² − Abstand²)", kb:"num"};
  }});

/* --- Daten & Zufall --- */
topic({id:"stat", area:"dat", g:"56", t:"Mittelwert, Median & Co.", e:"📊",
  ex:[{h:"Mittelwert", p:"Alle Werte addieren und durch die **Anzahl** teilen: $(2 + 4 + 9)/3 = 5$."},
    {h:"Median (Zentralwert)", p:"Werte **sortieren**, der mittlere ist der Median. Bei gerader Anzahl: Mittelwert der beiden mittleren."},
    {h:"Spannweite und Modalwert", p:"Spannweite = größter − kleinster Wert. Modalwert = der häufigste Wert."}],
  gen(l){
    const n = l === 1 ? 5 : l === 2 ? RND.p([6, 7]) : RND.p([8, 9]);
    const xs = Array.from({length:n}, ()=>RND.i(1, l === 1 ? 10 : 40));
    const k = l === 1 ? RND.p(["mw", "sp"]) : RND.p(["mw", "med", "sp", "med"]);
    const sum = xs.reduce((a, b)=>a + b, 0), so = xs.slice().sort((a, b)=>a - b);
    const med = n % 2 ? so[(n - 1) / 2] : (so[n / 2 - 1] + so[n / 2]) / 2;
    const L = xs.join("; ");
    if(k === "mw") return {q:"Berechne den **Mittelwert** (auf 2 Stellen): " + L, fig:figBars(xs), a:num(sum / n, {tol:0.006}), st:[{why:"Summe", m:xs.join(" + ") + " = " + sum}, {why:"Durch die Anzahl " + n + " teilen", m:sum + " : " + n + " ≈ " + fz(sum / n, 2)}], hint:"Summe : Anzahl", kb:"num"};
    if(k === "med") return {q:"Bestimme den **Median**: " + L, a:num(med), st:[{why:"Sortieren", m:so.join("; ")}, {why:n % 2 ? "Der mittlere Wert" : "Mittelwert der beiden mittleren Werte", m:"Median = " + fz(med)}], hint:"Erst sortieren!", kb:"num"};
    return {q:"Bestimme die **Spannweite**: " + L, a:num(so[n - 1] - so[0]), st:[{why:"Größter minus kleinster Wert", m:so[n - 1] + " − " + so[0] + " = " + (so[n - 1] - so[0])}], hint:"Max − Min", kb:"num"};
  }});
topic({id:"wkeit", area:"dat", g:"78", t:"Wahrscheinlichkeit", e:"🎲",
  ex:[{h:"Laplace", p:"Wenn alle Ergebnisse gleich wahrscheinlich sind: $P(E) = (Anzahl günstige)/(Anzahl mögliche)$. Würfel: $P(6) = 1/6$, $P(gerade) = 3/6 = 1/2$."},
    {h:"Gegenereignis", p:"$P(nicht E) = 1 − P(E)$. $P(keine 6) = 1 − 1/6 = 5/6$."},
    {h:"Schreibweisen", p:"Als Bruch $1/4$, Dezimalzahl $0,25$ oder Prozent $25 %$ – alles richtig."}],
  gen(l){
    if(l === 1){
      const ev = RND.p([["eine 6", 1], ["eine gerade Zahl", 3], ["eine Zahl größer als 4", 2], ["eine 1 oder 2", 2], ["höchstens 3", 3], ["eine Primzahl", 3]]);
      return {q:"Ein Würfel wird geworfen. Wie groß ist die Wahrscheinlichkeit für " + ev[0] + "?", a:num(ev[1] / 6), st:[{why:"Günstige durch mögliche Ergebnisse", m:"P = " + ev[1] + "/6" + (gcd(ev[1], 6) > 1 ? " = " + qs(Q(ev[1], 6)) : "")}], hint:"Wie viele der 6 Zahlen passen?", kb:"frac"};
    }
    const r = RND.i(2, 8), b = RND.i(2, 8), g = l === 3 ? RND.i(1, 5) : 0, N0 = r + b + g;
    if(l === 2) return {q:"In einer Urne sind $" + r + "$ rote und $" + b + "$ blaue Kugeln. Wie wahrscheinlich ist es, eine **rote** zu ziehen?", a:num(r / N0), st:[{why:"Rote durch alle Kugeln", m:"P(rot) = " + r + "/" + N0 + (gcd(r, N0) > 1 ? " = " + qs(Q(r, N0)) : "")}], hint:"Günstige durch alle.", kb:"frac"};
    return {q:"Urne: $" + r + "$ rote, $" + b + "$ blaue, $" + g + "$ grüne Kugeln. Wie wahrscheinlich ist **nicht grün**?", a:num((r + b) / N0), st:[{why:"Gegenereignis: 1 − P(grün)", m:"P = 1 − " + g + "/" + N0 + " = " + qs(Q(r + b, N0))}], hint:"1 − P(grün)", kb:"frac"};
  }});
topic({id:"baum", area:"dat", g:"910", t:"Baumdiagramme", e:"🌳",
  ex:[{h:"Pfadregeln", p:"**1. Pfadregel (Produktregel):** Wahrscheinlichkeiten **entlang** eines Pfades malnehmen. **2. Pfadregel (Summenregel):** Wahrscheinlichkeiten verschiedener passender Pfade **addieren**."},
    {h:"Mit / ohne Zurücklegen", p:"**Mit** Zurücklegen bleiben die Wahrscheinlichkeiten gleich. **Ohne** Zurücklegen ändert sich der Inhalt: aus 3 roten von 5 wird beim zweiten Zug 2 von 4."}],
  gen(l){
    const r = RND.i(2, 6), b = RND.i(2, 6), N0 = r + b, back = l === 1 || Math.random() < 0.4;
    const k = l === 3 ? RND.p(["gleich", "rr"]) : "rr";
    const prr = back ? (r / N0) * (r / N0) : (r / N0) * ((r - 1) / (N0 - 1));
    const pbb = back ? (b / N0) * (b / N0) : (b / N0) * ((b - 1) / (N0 - 1));
    const how = back ? "mit Zurücklegen" : "ohne Zurücklegen";
    if(k === "rr") return {q:"Urne mit $" + r + "$ roten und $" + b + "$ blauen Kugeln. Es wird zweimal " + how + " gezogen. Wie groß ist $P(rot, rot)$?", a:num(prr), st:[{why:"1. Pfadregel: entlang des Pfades malnehmen", m:"P = " + r + "/" + N0 + " · " + (back ? r + "/" + N0 : (r - 1) + "/" + (N0 - 1)) + " = " + qs(Q(back ? r * r : r * (r - 1), back ? N0 * N0 : N0 * (N0 - 1)))}], hint:"Pfadregel: malnehmen.", kb:"frac"};
    const p = prr + pbb;
    return {q:"Urne mit $" + r + "$ roten und $" + b + "$ blauen Kugeln. Zweimal " + how + " ziehen. Wie groß ist die Wahrscheinlichkeit für **zwei gleiche Farben**?", a:num(p), st:[{why:"Zwei passende Pfade: rot-rot und blau-blau", m:"P(rr) = " + qs(Q(back ? r * r : r * (r - 1), back ? N0 * N0 : N0 * (N0 - 1))) + ", P(bb) = " + qs(Q(back ? b * b : b * (b - 1), back ? N0 * N0 : N0 * (N0 - 1)))}, {why:"2. Pfadregel: addieren", m:"P = " + qs(Q(back ? r * r + b * b : r * (r - 1) + b * (b - 1), back ? N0 * N0 : N0 * (N0 - 1)))}], hint:"Beide Pfade ausrechnen und addieren.", kb:"frac"};
  }});

/* --- Analysis --- */
topic({id:"abl", area:"ana", g:"ob", t:"Ableitungen", e:"📉",
  ex:[{h:"Grundregeln", p:"**Potenzregel** $(x^n)' = n · x^(n−1)$ · **Faktorregel** $(c · f)' = c · f'$ · **Summenregel** gliedweise · Zahlen allein fallen weg."},
    {h:"Weitere Regeln", p:"$(e^x)' = e^x$ · $(sin x)' = cos x$ · $(cos x)' = −sin x$ · $(ln x)' = 1/x$. **Kettenregel:** äußere mal innere Ableitung: $(e^(3x))' = 3e^(3x)$. **Produktregel:** $(u·v)' = u'v + uv'$."},
    {h:"Bedeutung", p:"$f'(x)$ ist die **Steigung** des Graphen an der Stelle $x$ (Tangentensteigung)."}],
  gen(l){
    if(l === 1){ const cs = [RND.nz(-9, 9), RND.nz(-9, 9), RND.nz(-6, 6), Math.random() < 0.6 ? RND.nz(-4, 4) : 0]; const s = PX(cs); return {q:"Bilde die Ableitung: $f(x) = " + s + "$", a:{t:"expr", p:text(derivSteps(parse(s), "x").node)}, s:"Leite ab: f(x) = " + s, hint:"Potenzregel für jedes Glied.", kb:"x"}; }
    if(l === 2){ const k = RND.i(2, 5), c = RND.nz(-4, 4); const s = RND.p([c + "e^(" + k + "x)", c + "sin(" + k + "x)", c + "cos(" + k + "x)", "(" + LX(k, c) + ")^" + RND.i(2, 4)]).replace(/^1(?=[a-z(])/, "").replace(/^-1(?=[a-z(])/, "−"); const n = parse(s); return {q:"Bilde die Ableitung (Kettenregel): $f(x) = " + text(n) + "$", a:{t:"expr", p:text(derivSteps(n, "x").node)}, s:"Leite ab: f(x) = " + text(n), hint:"Äußere Ableitung mal innere Ableitung.", kb:"x"}; }
    const s = RND.p(["x^2 · e^x", "x · sin(x)", "x^3 · ln(x)", "(x + 1) · e^x", "x^2 · cos(x)"]); const n = parse(s);
    return {q:"Bilde die Ableitung (Produktregel): $f(x) = " + text(n) + "$", a:{t:"expr", p:text(derivSteps(n, "x").node)}, s:"Leite ab: f(x) = " + text(n), hint:"(u·v)' = u'v + uv'", kb:"x"};
  }});
topic({id:"ext", area:"ana", g:"ob", t:"Extrem- & Wendepunkte", e:"⛰️",
  ex:[{h:"Extrempunkte", p:"**Notwendig:** $f'(x) = 0$. **Hinreichend:** $f''(x) < 0$ → Hochpunkt, $f''(x) > 0$ → Tiefpunkt. Dann $y = f(x)$ ausrechnen."},
    {h:"Wendepunkte", p:"**Notwendig:** $f''(x) = 0$. **Hinreichend:** $f'''(x) ≠ 0$. Dort ändert sich die Krümmung (links ↔ rechts)."}],
  gen(l){
    if(l <= 2){
      const a = RND.i(1, 4), c = RND.i(-5, 5);
      // f(x) = x³ − 3a²x + c → Extrema bei ±a
      const s = PX([c, -3 * a * a, 0, 1]);
      const hi = -a, lo = a, fy = x => x * x * x - 3 * a * a * x + c;
      if(l === 1) return {q:"An welchen Stellen hat $f(x) = " + s + "$ Extremstellen? (x-Werte)", a:setA([-a, a]), s:"f(x) = " + s, hint:"f'(x) = 0 setzen.", kb:"set"};
      return {q:"Bestimme den **Hochpunkt** von $f(x) = " + s + "$.", a:{t:"pt", x:hi, y:fy(hi)}, s:"f(x) = " + s, hint:"f'(x) = 0, dann f''(x) < 0 prüfen.", kb:"pt"};
    }
    const b = RND.nz(-3, 3), c = RND.i(-4, 4), d = RND.i(-5, 5);
    // f = x³ + 3b x² + c x + d → f'' = 6x + 6b → x_W = −b
    const s = PX([d, c, 3 * b, 1]), xw = -b, yw = xw * xw * xw + 3 * b * xw * xw + c * xw + d;
    return {q:"Bestimme den **Wendepunkt** von $f(x) = " + s + "$.", a:{t:"pt", x:xw, y:yw}, s:"f(x) = " + s, hint:"f''(x) = 0 setzen.", kb:"pt"};
  }});
topic({id:"integ", area:"ana", g:"ob", t:"Integrale", e:"∫",
  ex:[{h:"Stammfunktion", p:"$F$ ist Stammfunktion von $f$, wenn $F' = f$. Für Potenzen: $x^n$ → $x^(n+1)/(n+1)$. Dazu kommt $+ C$."},
    {h:"Bestimmtes Integral", p:"**Hauptsatz:** $∫_a^b f(x) dx = F(b) − F(a)$. Beispiel: $∫_0^3 x^2 dx = [x^3/3]_0^3 = 9 − 0 = 9$."},
    {h:"Fläche", p:"Liegt der Graph unter der x-Achse, ist das Integral negativ. Für die Fläche dann den Betrag nehmen (und an Nullstellen aufteilen)."}],
  gen(l){
    const cs = [RND.nz(-6, 6), RND.nz(-4, 4) * 2, l >= 2 ? RND.nz(-3, 3) * 3 : 0];
    const s = PX(cs);
    if(l === 1) return {q:"Bestimme eine Stammfunktion von $f(x) = " + s + "$.", a:{t:"expr", p:text(antideriv(parse(s), "x").node) + " + 0"}, s:"Stammfunktion von " + s, hint:"x^n → x^(n+1)/(n+1)", kb:"x", anti:true};
    const a = RND.i(-2, 1), b = a + RND.i(1, 3);
    const F = antideriv(parse(s), "x").node, r = qsub(evalQ(F, {x:Q(b)}), evalQ(F, {x:Q(a)}));
    return {q:"Berechne: $∫_(" + a + ")^(" + b + ") (" + s + ") dx$", a:num(r, {tol:0.006}), s:"Integral von " + a + " bis " + b + " von " + s, hint:"Stammfunktion bilden, dann F(" + b + ") − F(" + a + ").", kb:"num"};
  }});

/* ---------- Aufgabe erzeugen (mit Absicherung) ---------- */
function makeTask(id, lvl){
  const tp = TOPICS.find(t=>t.id === id);
  if(!tp) throw new Error("Thema fehlt: " + id);
  for(let i = 0; i < 25; i++){
    try{
      const t = tp.gen.call(tp, lvl || 1);
      if(!t || !t.a) continue;
      if(t.a.t === "num" && !isFinite(t.a.v)) continue;
      if(t.a.t === "set" && t.a.vals.some(v=>!isFinite(v))) continue;
      t.topic = id; t.lvl = lvl || 1;
      t.show = t.show || showAns(t.a);
      return t;
    }catch(e){ if(i === 24) throw e; }
  }
  throw new Error("Keine Aufgabe erzeugt: " + id);
}
// Lösungsweg zu einer Aufgabe
function taskSteps(t){
  if(t.st) return {steps:t.st};
  if(t.s){ try{ const r = solve(t.s); return r; }catch(e){ return {steps:[{why:"Lösung", m:t.show}]}; } }
  return {steps:[{why:"Lösung", m:t.show}]};
}

/* ---------- Formelsammlung ---------- */
const FORMULAS = [
  {h:"Rechengesetze", f:[["Kommutativgesetz", "a + b = b + a ; a · b = b · a"], ["Assoziativgesetz", "(a + b) + c = a + (b + c)"], ["Distributivgesetz", "a · (b + c) = a · b + a · c"]]},
  {h:"Binomische Formeln", f:[["1.", "(a + b)^2 = a^2 + 2ab + b^2"], ["2.", "(a − b)^2 = a^2 − 2ab + b^2"], ["3.", "(a + b)(a − b) = a^2 − b^2"]]},
  {h:"Potenzen & Wurzeln", f:[["Gleiche Basis mal", "a^m · a^n = a^(m + n)"], ["Gleiche Basis geteilt", "a^m : a^n = a^(m − n)"], ["Potenz einer Potenz", "(a^m)^n = a^(m · n)"], ["Negative Hochzahl", "a^(−n) = 1/a^n"], ["Wurzel als Potenz", "√a = a^(1/2)"], ["Wurzeln malnehmen", "√a · √b = √(a · b)"]]},
  {h:"Logarithmus", f:[["Definition", "b^x = a ⇔ x = log_b(a)"], ["Produkt", "log(a · b) = log(a) + log(b)"], ["Quotient", "log(a/b) = log(a) − log(b)"], ["Potenz", "log(a^n) = n · log(a)"], ["Basiswechsel", "log_b(a) = ln(a)/ln(b)"]]},
  {h:"Prozent & Zinsen", f:[["Prozentwert", "W = G · p/100"], ["Prozentsatz", "p = W/G · 100"], ["Grundwert", "G = W · 100/p"], ["Jahreszinsen", "Z = K · p/100"], ["Zinseszins", "K_n = K_0 · (1 + p/100)^n"]]},
  {h:"Gleichungen", f:[["pq-Formel", "x_(1,2) = −p/2 ± √((p/2)^2 − q)"], ["abc-Formel", "x_(1,2) = (−b ± √(b^2 − 4ac))/(2a)"], ["Diskriminante", "D = b^2 − 4ac"], ["Satz von Vieta", "x_1 + x_2 = −p ; x_1 · x_2 = q"]]},
  {h:"Funktionen", f:[["Gerade", "f(x) = mx + b"], ["Steigung", "m = (y_2 − y_1)/(x_2 − x_1)"], ["Scheitelpunktform", "f(x) = a(x − d)^2 + e"], ["Scheitel", "x_S = −b/(2a)"], ["Exponentiell", "f(x) = a · q^x"]]},
  {h:"Flächen", f:[["Rechteck", "A = a · b ; u = 2a + 2b"], ["Quadrat", "A = a^2 ; u = 4a"], ["Dreieck", "A = g · h/2"], ["Parallelogramm", "A = g · h"], ["Trapez", "A = (a + c)/2 · h"], ["Kreis", "A = πr^2 ; u = 2πr"], ["Kreisausschnitt", "A = πr^2 · α/360"]]},
  {h:"Körper", f:[["Quader", "V = a · b · c ; O = 2(ab + ac + bc)"], ["Würfel", "V = a^3 ; O = 6a^2"], ["Prisma", "V = G · h"], ["Zylinder", "V = πr^2h ; O = 2πr^2 + 2πrh"], ["Pyramide", "V = 1/3 · G · h"], ["Kegel", "V = 1/3 · πr^2 · h"], ["Kugel", "V = 4/3 · πr^3 ; O = 4πr^2"]]},
  {h:"Dreiecke", f:[["Pythagoras", "a^2 + b^2 = c^2"], ["Sinus", "sin(α) = Gegenkathete/Hypotenuse"], ["Kosinus", "cos(α) = Ankathete/Hypotenuse"], ["Tangens", "tan(α) = Gegenkathete/Ankathete"], ["Winkelsumme", "α + β + γ = 180°"]]},
  {h:"Wahrscheinlichkeit & Statistik", f:[["Laplace", "P(E) = günstige/mögliche"], ["Gegenereignis", "P(nicht E) = 1 − P(E)"], ["Mittelwert", "x̄ = (x_1 + … + x_n)/n"]]},
  {h:"Ableitungen", f:[["Potenzregel", "(x^n)' = n · x^(n − 1)"], ["e-Funktion", "(e^x)' = e^x"], ["Sinus/Kosinus", "(sin x)' = cos x ; (cos x)' = −sin x"], ["Logarithmus", "(ln x)' = 1/x"], ["Produktregel", "(u · v)' = u' · v + u · v'"], ["Kettenregel", "(f(g(x)))' = f'(g(x)) · g'(x)"], ["Quotientenregel", "(u/v)' = (u'v − uv')/v^2"]]},
  {h:"Integrale", f:[["Potenz", "∫ x^n dx = x^(n + 1)/(n + 1) + C"], ["Hauptsatz", "∫_a^b f(x) dx = F(b) − F(a)"], ["e-Funktion", "∫ e^x dx = e^x + C"], ["1/x", "∫ 1/x dx = ln|x| + C"]]}
];

/* ========================================================================
   16. Hilfen für die Oberfläche: Selbst rechnen, Foto-Text aufräumen, Graphen
   ======================================================================== */
// Aus einem Lösungs-Ergebnis eine Prüf-Vorgabe machen (für „Selbst rechnen“); null = nicht automatisch prüfbar
function selfSpec(r){
  if(!r || r.error || r.multi) return null;
  try{
    if(r.kind === "Lineares Gleichungssystem"){
      if(r.none) return {t:"set", none:true, vals:[]};
      if(r.inf || !r.sol || !r.vs) return null;
      return {t:"tuple", names:r.vs, vals:r.vs.map(v=>val(r.sol[v])), tol:r.sol && r.vs.some(v=>isF(r.sol[v])) ? 0.01 : undefined};
    }
    if(r.ineq){
      if(r.rel && r.sols && r.sols.length === 1 && isFinite(r.sols[0].v)) return {t:"ineq", rel:r.rel, v:r.sols[0].v, tol:r.sols[0].ex ? undefined : 0.006};
      return null;
    }
    if(r.sols){
      if(r.none) return {t:"set", none:true, vals:[]};
      if(r.all) return {t:"set", all:true, vals:[]};
      const vs = r.sols.map(s=>s.v).filter(v=>isFinite(v));
      if(!vs.length) return null;
      return {t:"set", vals:vs, tol:r.approx || r.periodic || r.sols.some(s=>!s.ex) ? 0.006 : undefined};
    }
    if(/^(Ableitung|Term vereinfachen|Faktorisieren)$/.test(r.kind) && r.node) return {t:"expr", p:text(r.node), form:r.kind === "Faktorisieren" ? "fac" : undefined};
    if(r.kind === "Primfaktorzerlegung" && r.fs){ return {t:"pf", n:r.fs.reduce((a, b)=>a * b, 1), txt:r.answer}; }
    if(r.value !== undefined && r.value !== null){
      const v = typeof r.value === "number" ? r.value : val(r.value);
      if(!isFinite(v)) return null;
      const exact = typeof r.value === "object" && !isF(r.value);
      return exact ? {t:"num", v, tol:Math.abs(v) >= 1 ? 0.0051 : 0.00051} : {t:"num", v, tol:Math.max(0.0051, Math.abs(v) * 1e-6)};
    }
  }catch(e){}
  return null;
}
// Kopf einer Aufgabe entfernen: „a)“, „1.“, „Aufgabe 3:“, „Nr. 2“
function stripLabel(s){
  return String(s).replace(/^\s*(?:(?:aufgabe|aufg\.?|nr\.?|übung)\s*\d+[a-z]?\s*[:.)]?\s*)/i, "")
    .replace(/^\s*(?:\d{1,2}|[a-h])\s*[).]\s+/i, "").replace(/^\s*\(?[a-h]\)\s*/i, "").trim();
}
// Befehlswörter einer Überschrift („Löse die Gleichungen“) → was mit den Aufgaben darunter gemeint ist
const HEAD_CMD = [
  [/leite .*ab|ableitung|ableiten|differenzier/i, "Leite ab: "],
  [/stammfunktion|integrier/i, "Stammfunktion von "],
  [/faktorisier|klammere .*aus|ausklammern|zerlege .* faktoren/i, "Faktorisiere "],
  [/nullstelle/i, "Nullstellen von "],
  [/vereinfach|fasse .*zusammen|zusammenfassen|löse .*klammern .*auf|multipliziere .*aus/i, "Vereinfache "],
  [/kurvendiskussion|untersuche .*funktion|extrem|wendepunkt|scheitel/i, "Untersuche "]
];
// Vom Foto gelesenen Text in Aufgaben-Zeilen umwandeln
function ocrFix(raw){
  let s = String(raw || "").replace(/\r/g, "");
  s = s.replace(/[“”„"]/g, "").replace(/[‘’`´]/g, "'").replace(/[—–−‒]/g, "-").replace(/×/g, "·").replace(/÷/g, ":").replace(/\u00a0/g, " ");
  s = s.replace(/\s*\|\s*$/gm, "");
  const W3 = /[A-Za-zÄÖÜäöüß]{3,}/g, nW = x=>(x.match(W3) || []).length;
  const lines0 = s.split("\n").map(l=>l.replace(/\s+/g, " ").trim()).filter(l=>/[0-9A-Za-zÄÖÜäöüß]/.test(l));
  // Textaufgabe über mehrere Zeilen: Zeilen wieder zusammensetzen
  const lines = [];
  lines0.forEach(l=>{
    const last = lines[lines.length - 1];
    if(last && nW(last) >= 3 && !/[.?!:]$/.test(last) && !/=/.test(last) && nW(l) >= 1 && /^[a-zäöüß0-9]/.test(l) && !/^\(?[a-h]\)\s/.test(l)) lines[lines.length - 1] = last + " " + l;
    else lines.push(l);
  });
  // mehrere Teilaufgaben in einer Zeile: „a) 2x+3=7   b) x-4=1“
  const parts = [];
  lines.forEach(l=>{ l.split(/\s+(?=\(?[b-h]\)\s)/).forEach(p=>parts.push(p)); });
  let cmd = "";
  const out = [];
  parts.forEach(p=>{
    const abc = /^\s*(?:\(?[a-h]\)|\d{1,2}[.)])/.test(p);
    let t = stripLabel(p), rom = false;
    // Zeilen-Nummern eines Gleichungssystems: I, II, III (oft als „I]“, „Il“, „HN“ gelesen)
    t = t.replace(/^(?:[IlHN|!\][]{1,3}|IV|V)[.:)\]]*\s+(?=[^=]*[0-9a-z(][^=]*=)/, ()=>{ rom = true; return ""; });
    if(!t) return;
    const digits = (t.match(/\d/g) || []).length, words = nW(t);
    const mathy = /[=<>≤≥^√+\-·*:\/()²³]/.test(t) || /\d\s*[a-z]\b/i.test(t);
    // Überschrift („Löse die Gleichungen.“) – eine einzelne Ziffer ist meist nur ein Krümel
    const head = HEAD_CMD.find(([re])=>re.test(t));
    if(words >= 2 && digits <= 1 && !/[=<>≤≥^√+·*\/()²³%€]/.test(t) && (words < 6 || head || /^(?:löse|berechne|bestimme|vereinfache|gib|schreibe|ermittle|zeichne)\b/i.test(t))){
      if(head) cmd = head[1];
      return;
    }
    if(!digits && words){
      for(const [re, c] of HEAD_CMD) if(re.test(t)){ cmd = c; break; }
      if(words >= 6 && !mathy) out.push({t, text:true});
      return;
    }
    // Wörter-Aufgabe (Text mit Zahlen)
    if(words >= 5 && !/=/.test(t.replace(/[A-Za-zÄÖÜäöüß]{3,}.*/, ""))){
      if(/[%€]|prozent|zins|ggt|kgv|teiler|primfaktor|runde|wandle|rechne .* um|\d\s*[a-zäöü²³]{1,3}\^?[23]?\s+in\s+[a-zäöü]/i.test(t) && words < 9){ out.push({t:mathClean(t)}); return; }
      out.push({t, text:true}); return;
    }
    t = mathClean(t);
    if(!t) return;
    if(cmd && !/^(?:leite|stammfunktion|faktorisiere|nullstellen|vereinfache|untersuche|löse)/i.test(t) && !/[=<>≤≥]/.test(t.replace(/^[fghpk]\s*\(\s*x\s*\)\s*=/i, ""))) t = cmd + t;
    else if(cmd && /^[fghpk]\s*\(\s*x\s*\)\s*=/i.test(t) && !/[=<>≤≥]/.test(t.replace(/^[fghpk]\s*\(\s*x\s*\)\s*=/i, ""))) t = cmd + t;
    out.push(abc ? {t, abc} : rom ? {t, rom} : {t});
  });
  // Gleichungssystem: 2–3 Gleichungen mit (denselben) zwei Variablen nacheinander → eine Aufgabe
  const vset = x=>new Set((x.replace(/\b(?:sin|cos|tan|ln|log|sqrt)\b/g, "").match(/[a-z]/g) || []));
  const res = [];
  for(let i = 0; i < out.length; i++){
    const a = out[i];
    if(!a.text && !a.abc && /=/.test(a.t) && !/[<>≤≥]/.test(a.t) && !/^[a-zäöü]{2,}\s/i.test(a.t)){
      let j = i + 1; const vs = vset(a.t);
      while(j < out.length && j - i < 3 && !out[j].text && !out[j].abc && /=/.test(out[j].t) && !/^[a-zäöü]{2,}\s/i.test(out[j].t)){ vset(out[j].t).forEach(v=>vs.add(v)); j++; }
      if(j - i >= 2 && vs.size >= 2 && vs.size <= j - i){ res.push({t:out.slice(i, j).map(x=>x.t).join("; ")}); i = j - 1; continue; }
    }
    res.push(a.text ? {t:a.t, text:true} : {t:a.t});
  }
  return res;
}
// typische Lesefehler in einer Mathe-Zeile reparieren
function mathClean(t){
  t = String(t).trim();
  // O/o/l/I mitten in Zahlen → 0/1
  t = t.replace(/(\d)[Oo](?=\d|\b)/g, "$10").replace(/\b[Oo](?=[.,]?\d)/g, "0").replace(/(\d)[lI|](?=\d)/g, "$11").replace(/(^|[^A-Za-z])[lI](?=\d)/g, "$11");
  // Wurzelzeichen: V2, \/2, v(…)
  t = t.replace(/(^|[^A-Za-z])[Vv√]{1,2}\s*(?=[\d(])/g, "$1√").replace(/\\\/\s*(?=[\d(])/g, "√");
  // „05“ → 0,5 (Komma nicht gelesen – mit 0 fängt sonst keine Zahl an)
  t = t.replace(/(^|[^\d,.^])0(\d+)(?![\d,.])/g, "$10,$2");
  // Hochzahl als normale Ziffer gelesen: x2 → x^2, (x+1)2 → (x+1)^2
  t = t.replace(/([a-z])([23])(?![\d,.])/g, (m, v, e, off, all)=>{ const before = all[off - 1] || ""; return /[a-z]/i.test(before) ? m : v + "^" + e; });
  t = t.replace(/\)\s?([23])(?![\d,.]|\s*[a-z(])/g, ")^$1");
  // doppelt gelesenes Minus „--7“
  t = t.replace(/-{2,}/g, "-");
  // „x?“ – hochgestellte 2 als Fragezeichen gelesen
  t = t.replace(/(^|[^a-zäöüß])([a-z]|\))\?(?=\s*(?:[+\-−·=)<>]|$))/gi, "$1$2^2");
  // Malzeichen
  t = t.replace(/(\d)\s*[x×]\s*(\d)/g, (m, a, b)=>/\d\s+[x×]\s+\d/.test(m) ? a + " · " + b : m);
  t = t.replace(/\s*\*\s*/g, " · ").replace(/(\d)\s*[•∙]\s*(\d)/g, "$1 · $2");
  // Doppelpunkt zwischen Zahlen = geteilt; „=“ doppelt
  t = t.replace(/={2,}/g, "=").replace(/\s*=\s*$/, " =").replace(/\s+/g, " ").trim();
  t = t.replace(/\s*=\s*$/, "");
  // Satzzeichen am Ende
  t = t.replace(/[.;]+$/, "").trim();
  return t;
}
// Funktion für Graphen: text → x ↦ Zahl
function compileFn(s, v){
  v = v || "x";
  let t = String(s || "").trim().replace(/^(?:[a-z]\s*\(\s*[a-z]\s*\)|y)\s*=\s*/i, "");
  if(!t) return null;
  const n = parse(t);
  const vs = vars(n); vs.delete(v);
  if(vs.size) throw new Error("Im Graphen darf nur " + v + " als Variable vorkommen.");
  const env = {$rad:true};
  const f = x => { env[v] = {f:x}; return evalN(n, env); };
  return {f, n, t:text(n)};
}
// Nullstellen, Extrem- und Schnittpunkte numerisch in einem Bereich (für den Plotter)
function specialPts(f, lo, hi){
  const N = 600, h = (hi - lo) / N, out = [];
  const fx = []; for(let i = 0; i <= N; i++) fx.push(f(lo + i * h));
  const bis = (g, a, b)=>{ let ga = g(a); for(let k = 0; k < 60; k++){ const m = (a + b) / 2, gm = g(m); if(!isFinite(gm)) return null; if((gm < 0) === (ga < 0)){ a = m; ga = gm; } else b = m; } return (a + b) / 2; };
  for(let i = 0; i < N; i++){
    const a = fx[i], b = fx[i + 1];
    if(!isFinite(a) || !isFinite(b)) continue;
    if(a === 0){ if(i > 0 && fx[i - 1] !== 0 && b !== 0) out.push({t:"N", x:lo + i * h, y:0}); }
    else if((a < 0) !== (b < 0) && b !== 0 && Math.abs(a - b) < (Math.abs(a) + Math.abs(b) + 1) * 50){
      const x = bis(f, lo + i * h, lo + (i + 1) * h); if(x !== null && Math.abs(f(x)) < 1e-6 * Math.max(1, Math.abs(a - b) * 10)) out.push({t:"N", x, y:0});
    }
  }
  // Extrema: Vorzeichenwechsel der Steigung
  const d = x => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
  for(let i = 1; i < N - 1; i++){
    const a = fx[i - 1], b = fx[i], c = fx[i + 1];
    if(![a, b, c].every(isFinite)) continue;
    if(Math.abs(a - b) < 1e-14 && Math.abs(b - c) < 1e-14) continue;
    const e2 = fx[i + 2];
    const pk = (b > a && (b > c || b === c && isFinite(e2) && e2 < c)) || (b < a && (b < c || b === c && isFinite(e2) && e2 > c));
    if(pk){
      const x = bis(d, lo + (i - 1) * h, lo + (i + 1) * h);
      if(x === null) continue;
      const y = f(x); if(!isFinite(y)) continue;
      // echte Steigungs-Wende? (sonst Polstelle, z. B. bei tan)
      const dl = d(x - h / 2), dr = d(x + h / 2);
      if(!(isFinite(dl) && isFinite(dr)) || (dl > 0) === (dr > 0) || Math.abs(y) > 1e5 * (1 + Math.abs(a) + Math.abs(c))) continue;
      const hp = b > a;
      if(Math.abs(y) > 1e7) continue;
      out.push({t:hp ? "H" : "T", x, y});
    }
  }
  const clean = v => Math.abs(v - Math.round(v)) < 1e-7 ? Math.round(v) : Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-5 ? Math.round(v * 1000) / 1000 : v;
  const seen = [];
  return out.map(p=>({t:p.t, x:clean(p.x), y:clean(p.y)})).filter(p=>{ if(seen.some(q=>q.t === p.t && Math.abs(q.x - p.x) < h * 2)) return false; seen.push(p); return true; });
}
// Zahl kurz und deutsch: 1,25 · −3 · 0,333
function nice(v, dp){
  if(!isFinite(v)) return "–";
  dp = dp === undefined ? 3 : dp;
  const r = Math.round(v * Math.pow(10, dp)) / Math.pow(10, dp);
  return (r < 0 ? "−" : "") + String(Math.abs(r)).replace(".", ",");
}
// Aufgabenart eines Ergebnisses → passendes Übungsthema
function topicFor(r){
  if(!r || r.error) return null;
  const k = r.kind || "";
  const pairs = [[/Gleichungssystem/, "lgs"], [/Ungleichung/, "ungl"], [/Bruchgleichung/, "bruchgl"], [/Exponential|Logarithmus/, "expgl"], [/Wurzelgleichung|Betrags/, "quadgl"], [/Quadratische Gleichung|Gleichung 2|Nullstellen/, "quadgl"],
    [/Trigon|Sinus|Kosinus|Tangens/, "trig"], [/Lineare Gleichung|Gleichung/, "lingl"], [/Ableitung/, "abl"], [/Integral|Stammfunktion/, "integ"], [/Kurvendiskussion|Polynom|ganzrational/i, "ext"],
    [/Quadratische Funktion|Parabel/i, "quadf"], [/Lineare Funktion|Gerade/, "linf"], [/Faktorisieren/, "ausklam"], [/Term/, "terme"], [/Zinseszins|Zinsen/, "zins"], [/Prozent|Grundwert|Zunahme|Abnahme/, "proz"],
    [/Teiler|ggT|kgV|Vielfach/, "teil"], [/Prim/, "prim"], [/Einheiten/, "einheit"], [/Runden/, "runden"], [/Ausrechnen/, "regeln"]];
  for(const [re, id] of pairs) if(re.test(k) || re.test(r.title || "")) return TOPICS.some(t=>t.id === id) ? id : null;
  return null;
}
return {parse, text, html, mathHTML, richHTML, normalize, evalN, solve, solveEquation, check, TOPICS, AREAS, GRADES, makeTask, taskSteps, showAns, FORMULAS, selfSpec, ocrFix, mathClean, compileFn, specialPts, nice, topicFor};
})();

/* ========================================================================
   Mathe-Oberfläche (läuft nur in der App; nutzt deren Helfer wie E, toast, addXP)
   ======================================================================== */
var MATHE_UI = (typeof document === "undefined") ? null : (function(M){
"use strict";
const K = "vok_mathe", STAR_N = 5, DAYCAP = 400, LV = ["", "Leicht", "Mittel", "Schwer"];
const GR = {"56":"Klasse 5–6", "78":"Klasse 7–8", "910":"Klasse 9–10", "ob":"Oberstufe"};
const ARR = x => Array.isArray(x) ? x : [];
const nice = M.nice;
const OBJ = x => x && typeof x === "object" && !Array.isArray(x) ? x : {};
let MS = null;
function ms(){
  if(MS) return MS;
  const d = OBJ(load(K, {}));
  MS = Object.assign({t:{}, g:["56"], n:10, diff:"auto", mode:"explain", meth:"pq", sys:"auto", hist:[], wrong:[], blitz:0, day:null, dc:null, last:null, plot:["x^2 − 2", "", ""], tool:"plot", exam:null, best:null, gf:"all"}, d);
  MS.t = OBJ(MS.t); MS.hist = ARR(MS.hist).filter(x=>typeof x === "string").slice(0, 20); MS.wrong = ARR(MS.wrong).filter(x=>x && x.task && x.task.a).slice(0, 40);
  MS.g = ARR(MS.g).filter(g=>GR[g]); if(!MS.g.length) MS.g = ["56"];
  if(![5, 10, 20].includes(+MS.n)) MS.n = 10;
  if(!["auto", "1", "2", "3"].includes(String(MS.diff))) MS.diff = "auto";
  MS.diff = String(MS.diff);
  if(!["explain", "full", "self"].includes(MS.mode)) MS.mode = "explain";
  if(!["pq", "abc"].includes(MS.meth)) MS.meth = "pq";
  if(!["auto", "add", "ein", "gleich"].includes(MS.sys)) MS.sys = "auto";
  MS.plot = ARR(MS.plot).slice(0, 3).map(x=>typeof x === "string" ? x : ""); while(MS.plot.length < 3) MS.plot.push("");
  return MS;
}
const saveMS = ()=>save(K, MS);
const TOP = id => M.TOPICS.find(t=>t.id === id);
function tp(id){
  const T = ms().t, P = T[id] = OBJ(T[id]);
  P.ok = ARR(P.ok).slice(0, 3).map(x=>+x || 0); while(P.ok.length < 3) P.ok.push(0);
  P.n = +P.n || 0; P.c = +P.c || 0; P.lv = [1, 2, 3].includes(+P.lv) ? +P.lv : 1; P.s = +P.s || 0; P.w = +P.w || 0;
  return P;
}
const starsOf = id => { const P = ms().t[id]; return P ? ARR(P.ok).filter(x=>x >= STAR_N).length : 0; };
const allStars = ()=>M.TOPICS.reduce((s, t)=>s + starsOf(t.id), 0);
function dayS(){ const d = today(); if(!MS.day || MS.day.d !== d) MS.day = {d, n:0, c:0, xp:0}; return MS.day; }
function givePts(n){
  const D = dayS(), g = Math.max(0, Math.min(Math.round(n), DAYCAP - D.xp));
  D.xp += g; saveMS();
  if(g) addXP(g); else checkBadges(true);
  return g;
}
function bump(k, n){ XP[k] = (+XP[k] || 0) + (n || 1); saveXP(); }

/* ---------- Darstellung ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"}[c]));
const mh = s => { try{ return M.mathHTML(String(s)); }catch(e){ return esc(s); } };
const rh = s => { try{ return M.richHTML(String(s)); }catch(e){ return esc(s); } };
// Text mit Wörtern und Mathe gemischt: „2x + y = 7 und x − y = 2“, „15 % von 80“
const SHORTW = /^(?:in|zu|um|ab|an|im|am|und|oder|von|bis|für|mit|aus|bei|auf|der|die|das|den|dem|des|ein|eine|ist|sind|wie|was|viel)$/i;
const UNITW = /^(mm|cm|dm|km|m|mg|g|kg|t|ml|l|ha|a|h|min|s|€)(?:\^?([23²³]))?$/;
const FNW = /^(?:sin|cos|tan|ln|log|lg|sqrt|exp|ggt|kgv|abs|asin|acos|atan)$/i;
function isWord(tok){
  const w = tok.replace(/^\(+|\)+$/g, "").replace(/[:,.?!)]+$/, "");
  if(!/^[A-Za-zÄÖÜäöüß]+$/.test(w) || FNW.test(w)) return false;
  return w.length >= 3 || SHORTW.test(w);
}
function mixHTML(s){
  return String(s).replace(/\*/g, "·").split("\n").map(line=>{
    let pre = "";
    line = line.replace(/^\s*(\(?[a-h]\)|\d{1,2}[.)])\s+/i, m=>{ pre = esc(m.trim()) + " "; return ""; });
    const ig = line.match(/^(.*?)(∫|(?:das\s+)?(?:Integral|Stammfunktion)(?:\s+(?:von|zu))?:?)\s*(?:_\(?([^\s^()]+)\)?\^\(?([^\s()]+?)\)?(?=\s|$))?\s*(.+?)\s*d([a-z])\s*$/i);
    if(ig) return pre + (ig[1].trim() ? esc(ig[1].trim()) + " " : "") + (ig[2] === "∫" ? "" : esc(ig[2]) + " ") + "<span class=\"mx\">" + (ig[2] === "∫" ? "∫" : "") + (ig[3] != null ? "<sub>" + mh(ig[3]) + "</sub><sup>" + mh(ig[4]) + "</sup>" : "") + (ig[2] === "∫" ? "&#8202;" : "") + mh(ig[5]) + "&#8239;d<i>" + ig[6] + "</i></span>";
    if(/∫\S/.test(line)) return pre + esc(line);
    const out = []; let buf = [], prev = "";
    const flush = ()=>{ if(buf.length){ out.push("<span class=\"mx\">" + mh(buf.join(" ")) + "</span>"); buf = []; } };
    const toks = line.split(/\s+/).filter(Boolean);
    toks.forEach((t, i)=>{
      const u = t.match(UNITW), nx = toks[i + 1] || "";
      if(u && (/^(?:in|nach)$/i.test(prev) || /^[\d.,]+$/.test(prev)) && (u[1].length > 1 || u[2] || !nx || isWord(nx))){ flush(); out.push("<span class=\"mu\">" + esc(u[1]) + "</span>" + (u[2] ? "<sup>" + u[2].replace("²", "2").replace("³", "3") + "</sup>" : "")); }
      else if(isWord(t)){ flush(); out.push(esc(t)); } else buf.push(t);
      prev = t;
    });
    flush();
    return pre + out.join(" ");
  }).join("<br>");
}
function H(tag, cls, html){ const e = E(tag, cls); e.innerHTML = html; return e; }
function opHTML(op){
  const s = String(op).replace(/^\|\s*/, "");
  const m = s.match(/^([+−\-·:])\s*(.+)$/);
  return "| " + (m && !/[()]\s*[²³]?$/.test(s.replace(/^.\s*/, "")) || (m && /\d|[a-z]/i.test(m[2])) ? esc(m[1] === "-" ? "−" : m[1]) + " " + mh(m[2]) : esc(s));
}
function stepsEl(steps, o){
  o = o || {};
  const ol = E("ol", "ma-steps"); let n = 0;
  ARR(steps).forEach(st=>{
    if(!st) return;
    const li = E("li", "ma-st" + (st.why ? "" : " cont"));
    if(st.why){ n++; li.appendChild(E("span", "ma-n", String(n))); li.appendChild(H("div", "ma-why", rh(st.why))); }
    if(st.m){
      const m = E("div", "ma-m");
      if(st.lab) m.appendChild(E("span", "ma-lab", st.lab));
      m.appendChild(H("span", "ma-mx", mh(st.m)));
      if(st.op) m.appendChild(H("span", "ma-op", opHTML(st.op)));
      if(o.hide){ m.classList.add("hid"); m.title = "Antippen zum Anzeigen"; m.onclick = ()=>{ m.classList.remove("hid"); sfx("tap"); }; }
      li.appendChild(m);
    }
    ol.appendChild(li);
  });
  return ol;
}
// Lösungsweg eines Ergebnisses (steps, secs, alt) in eine Box
function resultBody(r, o){
  o = o || {};
  const box = E("div", "ma-rb");
  if(r.steps && r.steps.length) box.appendChild(stepsEl(r.steps, o));
  ARR(r.secs).forEach(sc=>{
    const d = E("div", "ma-sec");
    d.appendChild(E("h4", "", sc.h));
    d.appendChild(stepsEl(sc.steps, o));
    box.appendChild(d);
  });
  if(r.alt && r.alt.steps && !o.noAlt){
    const d = E("details", "ma-alt"); d.appendChild(E("summary", "", "➕ " + (r.alt.h || "Andere Schreibweise")));
    d.appendChild(stepsEl(r.alt.steps, o)); if(r.alt.answer) d.appendChild(H("div", "ma-ans sm", "<span>Ergebnis</span>" + mh(r.alt.answer)));
    box.appendChild(d);
  }
  return box;
}
// Schritt für Schritt aufdecken
function stepReveal(box, r, o){
  const body = resultBody(r, o), items = [...body.querySelectorAll(".ma-st, .ma-sec > h4, .ma-alt")];
  items.forEach(x=>x.classList.add("off"));
  box.appendChild(body);
  let i = 0;
  const bar = E("div", "ma-row"), nx = E("button", "primary", "Nächster Schritt ▸"), all = E("button", "", "Alle Schritte");
  const step = ()=>{
    // einen Schritt (mit seinen Folgezeilen) zeigen
    if(i >= items.length) return;
    while(i < items.length && items[i].tagName === "H4"){ items[i].classList.remove("off"); anim(items[i], "ma-in"); i++; }
    if(i < items.length) do{ items[i].classList.remove("off"); anim(items[i], "ma-in"); i++; }while(i < items.length && items[i].classList.contains("cont"));
    if(items.slice(i).every(x=>x.tagName === "H4")) while(i < items.length){ items[i].classList.remove("off"); i++; }
    if(i >= items.length){ bar.remove(); if(o.onEnd) o.onEnd(); }
    else nx.textContent = "Nächster Schritt ▸ (" + (items.slice(0, i).filter(x=>!x.classList.contains("cont") && x.tagName !== "H4").length) + "/" + items.filter(x=>!x.classList.contains("cont") && x.tagName !== "H4").length + ")";
  };
  nx.onclick = ()=>{ sfx("flip"); step(); };
  all.onclick = ()=>{ while(i < items.length) step(); };
  bar.appendChild(nx); bar.appendChild(all); box.appendChild(bar);
  step();
}
function starsEl(n, big){ const s = E("span", "ma-stars" + (big ? " big" : "")); for(let k = 0; k < 3; k++) s.appendChild(E("i", k < n ? "on" : "", "★")); s.setAttribute("aria-label", n + " von 3 Sternen"); return s; }
function backBtn(box, txt, fn){ const b = E("button", "ghost gback", "‹ " + txt); b.onclick = ()=>{ sfx("tap"); fn(); window.scrollTo(0, 0); }; box.appendChild(b); return b; }
function chips(box, opts, cur, cb, cls){
  const w = E("div", "gopts" + (cls ? " " + cls : ""));
  opts.forEach(([v, n])=>{ const b = E("button", "lchip" + (String(v) === String(cur) ? " on" : ""), n); b.onclick = ()=>{ w.querySelectorAll("button").forEach(x=>x.classList.toggle("on", x === b)); sfx("tap"); cb(v); }; w.appendChild(b); });
  box.appendChild(w); return w;
}
// Zusatz-Tasten über der Tastatur (die Tastatur bleibt offen)
const KEYS = {
  num:["−", ",", "/", "√", "π"], frac:["/", "−", "(", ")"], x:["x", "²", "^", "(", ")", "−", "/", "√", "·"],
  set:[";", "−", ",", "/", "√", "keine"], pt:["(", "|", ")", "−", ","], tuple:[";", "=", "−", ",", "/"], ineq:["x", "<", ">", "≤", "≥", "−", ","],
  pf:["·", "^", "2", "3", "5", "7"], root:["√", "(", ")", "·", "/"], sci:["·", "10^", "−", ","],
  free:["x", "²", "^", "√", "(", ")", "=", "·", "/", "π", ";"]
};
function insText(inp, s){
  if(s === "keine"){ inp.value = "keine Lösung"; }
  else {
    const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, b = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = inp.value.slice(0, a) + s + inp.value.slice(b);
    const p = a + s.length; try{ inp.setSelectionRange(p, p); }catch(e){}
  }
  inp.dispatchEvent(new Event("input"));
}
function keysEl(inp, kb){
  const w = E("div", "ma-keys"), list = KEYS[kb] || KEYS.free;
  list.forEach(k=>{
    const b = E("button", "ma-key", k === "keine" ? "keine Lösung" : k); b.type = "button";
    const keep = e=>{ if(document.activeElement === inp) e.preventDefault(); };
    b.addEventListener("pointerdown", keep); b.addEventListener("mousedown", keep);
    b.onclick = ()=>{ insText(inp, k); sfx("tap"); };
    w.appendChild(b);
  });
  return w;
}
function mInput(ph, kb){
  const i = E("input", "ma-inp"); i.type = "text"; i.placeholder = ph || "";
  i.autocomplete = "off"; i.spellcheck = false; i.setAttribute("autocorrect", "off"); i.setAttribute("autocapitalize", "off");
  i.setAttribute("enterkeyhint", "done");
  if(kb === "num" || kb === "frac" || kb === "pf") i.inputMode = "decimal";
  return i;
}
// Vorschau: so liest die App die Eingabe
function previewEl(inp, onlyMath){
  const p = E("div", "ma-prev"); p.hidden = true;
  const upd = ()=>{
    const v = inp.value.trim();
    if(!v || (onlyMath && /^[\d\s,.−-]+$/.test(v))){ p.hidden = true; return; }
    let h; try{ h = mixHTML(v); }catch(e){ h = null; }
    p.hidden = !h; if(h) p.innerHTML = "<small>So lese ich das:</small> " + h;
  };
  inp.addEventListener("input", upd); p._upd = upd;
  return p;
}

/* ---------- Stil ---------- */
function css(){
  if(document.getElementById("maCss")) return;
  const s = document.createElement("style"); s.id = "maCss";
  s.textContent = `
.mx,.ma-m,.ma-q,.ma-ans,.ma-prev{font-variant-numeric:normal}
.mx i,.ma-m i,.ma-q i,.ma-ans i,.ma-prev i,.ma-fm i{font-family:Georgia,"Times New Roman",serif;font-size:1.07em;letter-spacing:.01em}
.mfr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .1em;font-size:.9em;line-height:1.2}
.mnu{padding:0 .2em .06em;border-bottom:.07em solid currentColor}
.mde{padding:.06em .2em 0}
.msq{white-space:nowrap}.msqa{border-top:.07em solid currentColor;padding:0 .12em 0 .05em;margin-left:.02em}
.mrel{margin:0 .32em;white-space:nowrap}.mu{color:var(--mute)}
.ma sup{line-height:0;font-size:.72em}
.ma sub{line-height:0;font-size:.72em}
.mfig{display:block;width:100%;max-width:290px;height:auto;margin:8px auto 2px;overflow:visible;font:13px var(--body)}
.mfig text{fill:var(--ink);font-size:12.5px}
.mfig .mf-s{fill:color-mix(in srgb,var(--acc) 12%,transparent);stroke:var(--ink);stroke-width:1.6;stroke-linejoin:round}
.mfig .mf-d{stroke:var(--acc);stroke-width:1.5;stroke-dasharray:4 3;fill:none}
.mfig .mf-r{fill:none;stroke:var(--ink);stroke-width:1.1}
.mfig .mf-a{fill:none;stroke:var(--acc);stroke-width:1.6}
.mfig .mf-p{fill:var(--acc)}
.mfig .mf-h{fill:none;stroke:var(--mute);stroke-width:1.1;stroke-dasharray:3 3}
.mfig .mf-g{stroke:var(--line);stroke-width:1}
.mfig .mf-x{stroke:var(--mute);stroke-width:1.3}
.mfig .mf-f{fill:none;stroke:var(--acc);stroke-width:2.2;stroke-linecap:round}
.mfig .mf-b{fill:color-mix(in srgb,var(--acc) 70%,var(--card));stroke:none;rx:3}
.ma h2{font:700 1.35rem/1.2 var(--disp);margin:6px 0 4px}
.ma h3{font:600 1rem var(--disp);margin:18px 2px 8px;color:var(--mute)}
.ma .gopts{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0 12px}
.ma-hero{background:linear-gradient(135deg,color-mix(in srgb,var(--acc) 22%,var(--card)),var(--card) 72%);border:1px solid var(--line);border-radius:22px;padding:16px;margin:4px 0 14px;position:relative;overflow:hidden}
.ma-hero h2{margin:0 0 2px}.ma-hero p{margin:0;color:var(--mute);font-size:.88rem}
.ma-hero .sig{position:absolute;right:-6px;top:-18px;font:700 6.2rem/1 var(--disp);color:var(--acc);opacity:.13;pointer-events:none}
.ma-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.ma-tiles div{background:color-mix(in srgb,var(--card) 80%,transparent);border:1px solid var(--line);border-radius:14px;padding:8px 10px;min-width:0}
.ma-tiles b{display:block;font:700 1.15rem/1.2 var(--disp);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ma-tiles span{font-size:.72rem;color:var(--mute)}
.ma-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}
.ma-card{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:13px 14px;border:1px solid var(--line);border-radius:18px;background:var(--card);min-width:0;position:relative}
.ma-card .e{font-size:1.5rem;line-height:1.2}.ma-card b{font:600 .96rem/1.25 var(--disp)}.ma-card small{color:var(--mute);font-size:.76rem;line-height:1.3}
.ma-card:hover{border-color:var(--acc)}.ma-card.big{grid-column:1/-1;flex-direction:row;align-items:center;gap:12px;background:linear-gradient(120deg,color-mix(in srgb,var(--acc) 16%,var(--card)),var(--card))}
.ma-card.big .e{font-size:1.9rem}.ma-card .tag{position:absolute;top:9px;right:10px;font:700 .68rem var(--disp);background:var(--acc);color:var(--accInk);padding:2px 7px;border-radius:99px}
.ma-card:disabled{opacity:.45}
.ma-set{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:2px 0}
.ma-set>span{font-size:.8rem;color:var(--mute);min-width:84px}
.ma-set .gopts{margin:4px 0}
.ma-list{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}
.ma-tp{display:flex;align-items:center;gap:12px;text-align:left;padding:11px 13px;border:1px solid var(--line);border-radius:16px;background:var(--card);width:100%}
.ma-tp .e{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--soft);font:600 1.1rem var(--disp);color:var(--acc)}
.ma-tp .tx{flex:1;min-width:0}.ma-tp b{display:block;font:600 .95rem/1.25 var(--disp)}.ma-tp small{display:block;color:var(--mute);font-size:.75rem}
.ma-tp .ck{flex:none;width:24px;height:24px;border-radius:8px;border:2px solid var(--line);display:grid;place-items:center;font-size:.85rem;color:transparent}
.ma-tp.sel{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 8%,var(--card))}.ma-tp.sel .ck{background:var(--acc);border-color:var(--acc);color:var(--accInk)}
.ma-tp .bar{display:block;height:4px;border-radius:9px;background:var(--line);margin-top:5px;overflow:hidden}.ma-tp .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc),var(--ok));border-radius:9px}
.ma-stars{display:inline-flex;gap:1px;flex:none}.ma-stars i{font-style:normal;color:var(--line);font-size:1rem}.ma-stars i.on{color:#f5b82e}.ma-stars.big i{font-size:1.6rem}
.ma-area{display:flex;align-items:center;gap:8px;font:600 .95rem var(--disp);margin:18px 2px 8px}.ma-area small{color:var(--mute);font:500 .78rem var(--body);margin-left:auto}
.ma-pickbar{position:sticky;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:5;display:flex;gap:8px;align-items:center;padding:10px;margin:12px -4px 0;border:1px solid var(--line);border-radius:18px;background:var(--card);box-shadow:var(--shadow)}
.ma-pickbar .primary{flex:1}
.ma-top{display:flex;align-items:center;gap:10px;margin:4px 0 12px}
.ma-top .x{background:none;padding:6px 8px;font-size:1.1rem;color:var(--mute)}
.ma-top .pb{flex:1;height:9px;border-radius:99px;background:var(--line);overflow:hidden}.ma-top .pb i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--acc),var(--ok));border-radius:99px;transition:width .35s}
.ma-top b{font:600 .85rem var(--disp);color:var(--mute);font-variant-numeric:tabular-nums}
.ma-task{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:16px 16px 14px;margin-bottom:12px;box-shadow:var(--shadow)}
.ma-chip{display:inline-flex;align-items:center;gap:6px;font-size:.76rem;color:var(--acc);background:var(--soft);padding:3px 10px;border-radius:99px;font-weight:600}
.ma-chip .lv{display:inline-flex;gap:2px}.ma-chip .lv i{width:6px;height:6px;border-radius:50%;background:color-mix(in srgb,var(--acc) 30%,transparent)}.ma-chip .lv i.on{background:var(--acc)}
.ma-q{font-size:1.14rem;line-height:1.55;margin:12px 0 6px;overflow-wrap:anywhere}
.ma-q .mx{white-space:normal}
.ma-ansrow{display:flex;gap:8px;margin-top:12px}
.ma-inp{flex:1;min-width:0;background:var(--bg);border:1.5px solid var(--line);border-radius:14px;padding:12px 13px;font:500 1.12rem var(--body);color:var(--ink)}
.ma-inp:focus{outline:none;border-color:var(--acc);box-shadow:0 0 0 3px var(--soft)}
.ma-ansrow .primary{flex:none;padding:12px 16px}
.ma-keys{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.ma-key{min-width:40px;padding:8px 10px;border-radius:11px;background:var(--card2);border:1px solid var(--line);font:600 1rem var(--body);color:var(--ink)}
.ma-key:active{background:var(--soft)}
.ma-prev{margin-top:8px;font-size:1.02rem;color:var(--ink);padding:7px 11px;border-radius:12px;background:var(--card2)}
.ma-prev small{color:var(--mute);font-size:.74rem;margin-right:4px}
.ma-mc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.ma-mc button{padding:14px;border:1.5px solid var(--line);border-radius:16px;font-weight:600;background:var(--bg)}
.ma-mc button.ok{border-color:var(--ok);background:var(--okbg);color:var(--ok)}.ma-mc button.bad{border-color:var(--bad);background:var(--badbg);color:var(--bad)}
.ma-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.ma-acts button{font-size:.86rem;padding:8px 12px;background:var(--card2)}
.ma-hint{margin-top:10px;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,#f5b82e 14%,var(--card));font-size:.9rem}
.ma-fb{margin-top:12px;padding:12px 14px;border-radius:16px;font-weight:600;display:flex;gap:10px;align-items:flex-start}
.ma-fb.ok{background:var(--okbg);color:var(--ok)}.ma-fb.bad{background:var(--badbg);color:var(--bad)}.ma-fb.part{background:color-mix(in srgb,#f5b82e 16%,var(--card));color:var(--ink)}
.ma-fb .e{font-size:1.3rem;line-height:1}.ma-fb small{display:block;font-weight:500;color:var(--ink);opacity:.85;margin-top:2px}
.ma-sol{margin-top:12px;border:1px solid var(--line);border-radius:16px;background:var(--bg);padding:2px 12px}
.ma-sol>summary{cursor:pointer;padding:10px 0;font:600 .92rem var(--disp);color:var(--acc);list-style:none}.ma-sol>summary::-webkit-details-marker{display:none}
.ma-sol[open]>summary{border-bottom:1px solid var(--line);margin-bottom:6px}
.ma-steps{list-style:none;margin:6px 0;padding:0}
.ma-st{position:relative;padding:4px 0 6px 32px}
.ma-st.cont{padding-top:0}
.ma-st .ma-n{position:absolute;left:0;top:5px;width:22px;height:22px;border-radius:50%;background:var(--soft);color:var(--acc);font:700 .74rem/22px var(--disp);text-align:center}
.ma-why{font-size:.9rem;color:var(--mute);line-height:1.45}.ma-why b{color:var(--ink)}
.ma-m{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:1.06rem;margin-top:3px;padding:6px 10px;border-radius:11px;background:var(--card);border:1px solid var(--line);overflow-x:auto}
.ma-m.hid{color:transparent;cursor:pointer;position:relative;user-select:none;-webkit-user-select:none}
.ma-m.hid *{color:transparent!important;border-color:transparent!important}
.ma-m.hid::after{content:"👆 Antippen: Rechnung zeigen";position:absolute;inset:0;display:grid;place-items:center;color:var(--mute);font-size:.8rem;background:repeating-linear-gradient(45deg,var(--card),var(--card) 8px,var(--card2) 8px,var(--card2) 16px);border-radius:11px}
.ma-mx{flex:1 1 auto;min-width:0}.ma-op{flex:none;margin-left:auto;color:var(--acc);font-size:.9rem;white-space:nowrap}
.ma-lab{flex:none;font:700 .72rem var(--disp);color:var(--accInk);background:var(--acc);border-radius:7px;padding:1px 6px}
.ma-sec h4{font:600 .95rem var(--disp);margin:14px 0 4px;padding-top:10px;border-top:1px dashed var(--line)}
.ma-sec:first-child h4{border-top:0;padding-top:0}
.ma-alt{margin-top:10px}.ma-alt summary{cursor:pointer;color:var(--acc);font-size:.88rem;font-weight:600}
.ma-ans{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0 8px;padding:11px 14px;border-radius:14px;background:var(--okbg);border:1px solid color-mix(in srgb,var(--ok) 35%,transparent);font-size:1.1rem;font-weight:600}
.ma-ans>span:first-child{font:700 .72rem var(--disp);text-transform:uppercase;letter-spacing:.05em;color:var(--ok)}
.ma-ans.sm{font-size:1rem;padding:8px 12px}
.ma-lock{width:100%;margin:10px 0;padding:13px;border:1.5px dashed var(--line);border-radius:14px;background:none;color:var(--mute);font-weight:600}
.ma-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.ma-row>button{flex:1 1 auto}
.off{display:none!important}
.ma-in{animation:maIn .35s cubic-bezier(.2,.9,.3,1.2)}
@keyframes maIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.ma-end{text-align:center}
.ma-rlist{display:flex;flex-direction:column;gap:8px;margin:14px 0;text-align:left}
.ma-ritem{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:0 12px}
.ma-ritem>summary{display:flex;gap:10px;align-items:center;padding:10px 0;cursor:pointer;list-style:none;font-size:.92rem}.ma-ritem>summary::-webkit-details-marker{display:none}
.ma-ritem>summary .q{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-ritem .r{flex:none;font-size:1.05rem}
.ma-note{font:800 3.4rem/1 var(--disp);color:var(--acc);margin:6px 0}
.ma-blitz{text-align:center}
.ma-bq{font:700 2.1rem/1.2 var(--disp);margin:18px 0 10px;min-height:2.6rem}
.ma-bin{font:700 1.8rem var(--disp);min-height:2.6rem;border-bottom:3px solid var(--acc);display:inline-block;min-width:120px;padding:0 10px;margin-bottom:14px}
.ma-bin.ok{color:var(--ok);border-color:var(--ok)}.ma-bin.bad{color:var(--bad);border-color:var(--bad)}
.ma-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:320px;margin:0 auto}
.ma-pad button{padding:16px 0;font:700 1.35rem var(--disp);border-radius:16px;border:1px solid var(--line)}
.ma-time{height:8px;border-radius:9px;background:var(--line);overflow:hidden;margin:6px 0 4px}.ma-time i{display:block;height:100%;background:var(--acc);border-radius:9px}
.ma-bstat{display:flex;justify-content:space-between;font:600 .9rem var(--disp);color:var(--mute)}
.ma-scan .seg{margin:6px 0 4px}
.ma-scan .seg button{flex-direction:column;gap:1px;font-size:.84rem;line-height:1.2;padding:8px 4px}
.ma-scan .seg button .em{font-size:1.15rem}
.ma-task .ma-row>button:not(.primary),.ma-res .ma-row>button:not(.primary){background:var(--card2);border:1px solid var(--line)}
.ma-ans.col{flex-direction:column;align-items:flex-start;gap:4px}.ma-ans.col div{font-weight:600}
.ma-mdesc{font-size:.82rem;color:var(--mute);margin:4px 2px 12px}
.ma-ta{width:100%;min-height:72px;background:var(--bg);border:1.5px solid var(--line);border-radius:14px;padding:12px 13px;font:500 1.08rem/1.4 var(--body);color:var(--ink);resize:vertical}
.ma-ta:focus{outline:none;border-color:var(--acc);box-shadow:0 0 0 3px var(--soft)}
.ma-photo{display:flex;gap:8px;margin-bottom:12px}.ma-photo button{flex:1;padding:14px 10px}
.ma-st0{font-size:.85rem;color:var(--mute);margin:2px 2px 10px;min-height:1em}
.ma-ex{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.ma-ex button{font-size:.8rem;padding:6px 10px;border-radius:99px;background:var(--card2);border:1px solid var(--line)}
.ma-res{margin-top:14px}
.ma-rhead{display:flex;align-items:center;gap:8px;margin-bottom:6px}.ma-rhead b{font:600 1.05rem var(--disp)}
.ma-task .ma-in0{font-size:1.1rem;margin:4px 0 4px;overflow-wrap:anywhere}
.ma-found{display:flex;flex-direction:column;gap:8px;margin:10px 0}
.ma-fi{display:flex;gap:8px;align-items:center}.ma-fi input{flex:1;min-width:0;font-size:1rem;padding:10px 12px}.ma-fi button{flex:none;padding:10px 13px}
.ma-fi.tx{align-items:flex-start;flex-direction:column}.ma-fi.tx p{margin:0;font-size:.9rem}
.ma-err{padding:12px 14px;border-radius:14px;background:var(--badbg);color:var(--ink);font-size:.92rem}
.ma-err b{color:var(--bad)}
.ma-tips{font-size:.82rem;color:var(--mute);margin:8px 0 0;padding-left:18px}
.ma-plotw{position:relative;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--card);touch-action:none;margin:10px 0}
.ma-plotw canvas{display:block;width:100%}
.ma-pz{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px}
.ma-pz button{width:36px;height:36px;padding:0;border-radius:11px;background:color-mix(in srgb,var(--card) 88%,transparent);border:1px solid var(--line);font:700 1.1rem var(--disp)}
.ma-ptip{position:absolute;left:8px;bottom:8px;font-size:.8rem;padding:4px 9px;border-radius:9px;background:color-mix(in srgb,var(--card) 90%,transparent);border:1px solid var(--line)}
.ma-fx{display:flex;align-items:center;gap:8px;margin:6px 0}.ma-fx .dot{flex:none;width:14px;height:14px;border-radius:50%}
.ma-fx b{flex:none;font:600 1rem Georgia,serif;font-style:italic;white-space:nowrap;min-width:44px}
.ma-fx input{flex:1;min-width:0;padding:10px 12px;font-size:1rem}
.ma-fxe{font-size:.78rem;color:var(--bad);margin:-2px 0 4px 66px}
.ma-pts{font-size:.88rem;margin:6px 0}.ma-pts li{margin:3px 0}
.ma-tbl{width:100%;border-collapse:collapse;font-size:.9rem;font-variant-numeric:tabular-nums}
.ma-tbl th,.ma-tbl td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:right}.ma-tbl th:first-child,.ma-tbl td:first-child{text-align:left;color:var(--mute)}
.ma-tblw{overflow-x:auto;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.ma-fg{border:1px solid var(--line);border-radius:16px;background:var(--card);margin-bottom:8px;padding:0 14px}
.ma-fg>summary{padding:12px 0;font:600 .96rem var(--disp);cursor:pointer;list-style:none;display:flex;justify-content:space-between}.ma-fg>summary::-webkit-details-marker{display:none}
.ma-fg>summary::after{content:"›";color:var(--mute);transition:transform .2s}.ma-fg[open]>summary::after{transform:rotate(90deg)}
.ma-fm{display:flex;flex-direction:column;gap:2px;padding:8px 0;border-top:1px solid var(--line)}
.ma-fm small{color:var(--mute);font-size:.76rem}.ma-fm div{font-size:1.04rem;overflow-x:auto}
.ma-unit{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ma-unit input{grid-column:1/-1}
.ma-ki textarea{min-height:110px;font-size:.86rem}
.ma-ex2 .panel{margin-bottom:10px}
.ma-expl p{margin:6px 0;line-height:1.55}
.ma-detail .ma-stat{display:flex;gap:14px;align-items:center;color:var(--mute);font-size:.85rem;margin:2px 0 12px}
.ma-empty{text-align:center;color:var(--mute);padding:18px 6px}
@media (max-width:360px){.ma-grid{gap:8px}.ma-card{padding:11px}.ma-q{font-size:1.06rem}.ma-key{min-width:36px;padding:8px}}
`;
  document.head.appendChild(s);
}

/* ---------- Ansichten ---------- */
let VIEW = "mu", SUBT = null, PICK = null, SESS = null, BLZ = null, SCAN = {text:"", res:null, found:null};
const root = ()=>document.getElementById("mathe");
function showView(v){
  ms(); css();
  if(v !== "mu" && BLZ) stopBlitz();
  VIEW = v;
  const box = root(); if(!box) return;
  box.innerHTML = ""; box.classList.add("ma");
  if(v === "mt") viewThemen(box);
  else if(v === "ms") viewScan(box);
  else if(v === "mw") viewTools(box);
  else viewUeben(box);
}
const rerender = ()=>{ if(root() && !root().hidden) showView(VIEW); };

/* ===== Üben ===== */
function viewUeben(box){
  if(BLZ) return renderBlitz();
  if(SESS) return SESS.done ? renderEnd() : renderSess();
  const D = dayS(), st = allStars(), max = M.TOPICS.length * 3;
  const hero = E("div", "ma-hero"); hero.appendChild(E("span", "sig", "∑"));
  hero.appendChild(E("h2", "", "Mathe üben"));
  hero.appendChild(E("p", "", D.n ? "Heute: " + D.n + (D.n === 1 ? " Aufgabe" : " Aufgaben") + " · " + Math.round(D.c / D.n * 100) + " % richtig" : "Such dir aus, was du üben willst – oder fotografiere eine Aufgabe im Scanner."));
  const tl = E("div", "ma-tiles");
  [[st + "/" + max, "Sterne ⭐"], [fmt(Object.values(MS.t).reduce((s, p)=>s + (+p.c || 0), 0)), "Richtig ✅"], [MS.blitz ? String(MS.blitz) : "–", "Blitz-Rekord ⚡"]].forEach(([b, s])=>{ const d = E("div"); d.appendChild(E("b", "", b)); d.appendChild(E("span", "", s)); tl.appendChild(d); });
  hero.appendChild(tl); box.appendChild(hero);
  // Klasse
  const gs = E("div", "ma-set"); gs.appendChild(E("span", "", "Deine Klasse"));
  const gw = E("div", "gopts");
  Object.entries(GR).forEach(([g, t])=>{
    const b = E("button", "lchip" + (MS.g.includes(g) ? " on" : ""), t.replace("Klasse ", ""));
    b.onclick = ()=>{ const on = MS.g.includes(g); if(on && MS.g.length === 1) return toast("☝️", "Mindestens eine Klasse", "Wähle aus, welche Themen dran sind."); MS.g = on ? MS.g.filter(x=>x !== g) : MS.g.concat(g); saveMS(); sfx("tap"); rerender(); };
    gw.appendChild(b);
  });
  gs.appendChild(gw); box.appendChild(gs);
  const grid = E("div", "ma-grid");
  const card = (e, b, s, fn, o)=>{ o = o || {}; const c = E("button", "ma-card" + (o.big ? " big" : "")); c.appendChild(E("span", "e", e)); const t = E("div"); t.appendChild(E("b", "", b)); t.appendChild(E("small", "", s)); if(!o.big){ c.appendChild(E("b", "", b)); c.appendChild(E("small", "", s)); } else c.appendChild(t); if(o.tag) c.appendChild(E("span", "tag", o.tag)); c.disabled = !!o.off; c.onclick = ()=>{ sfx("tap"); fn(); }; grid.appendChild(c); return c; };
  const L = MS.last && TOP(MS.last);
  if(L) card(L.e, "Weiter: " + L.t, "★".repeat(starsOf(L.id)) + "☆".repeat(3 - starsOf(L.id)) + " · " + (MS.diff === "auto" ? "Stufe " + LV[tp(L.id).lv] : LV[+MS.diff]), ()=>startSess({kind:"topic", ids:[L.id], title:L.t}), {big:true});
  const gIds = gradeIds();
  card("🎲", "Gemischt", gIds.length + " Themen aus " + MS.g.map(g=>GR[g].replace("Klasse ", "Kl. ")).join(", "), ()=>startSess({kind:"mix", ids:gIds, title:"Gemischte Aufgaben"}));
  card("🧩", "Themen wählen", "Eins oder mehrere – du entscheidest", ()=>{ PICK = {sel:new Set(), act:"mix"}; SUBT = null; tab("mt"); });
  const dDone = MS.dc === today();
  card("📅", "Tages-Challenge", dDone ? "Heute geschafft ✓ – morgen gibt's eine neue" : "5 Aufgaben · +20 Bonuspunkte", ()=>startSess({kind:"daily", ids:gIds, n:5, title:"Tages-Challenge"}), {tag:dDone ? "" : "Bonus"});
  card("⚡", "Kopfrechen-Blitz", "60 Sekunden – so viele wie möglich", startBlitz);
  card("📝", "Probe-Klassenarbeit", "Ohne Tipps, mit Note am Ende", ()=>{ PICK = {sel:new Set(ARR(MS.exam).filter(TOP)), act:"exam"}; SUBT = null; tab("mt"); });
  const nw = MS.wrong.length;
  card("🔁", "Fehler wiederholen", nw ? nw + (nw === 1 ? " Aufgabe wartet" : " Aufgaben warten") : "Noch keine Fehler gesammelt", ()=>startSess({kind:"wrong", ids:[...new Set(MS.wrong.map(w=>w.task.topic))].filter(TOP), n:Math.min(nw, 10), title:"Fehler wiederholen"}), {off:!nw});
  box.appendChild(grid);
  // Einstellungen
  const p = E("div", "panel");
  const r1 = E("div", "ma-set"); r1.appendChild(E("span", "", "Anzahl")); chips(r1, [[5, "5"], [10, "10"], [20, "20"]], MS.n, v=>{ MS.n = +v; saveMS(); }); p.appendChild(r1);
  const r2 = E("div", "ma-set"); r2.appendChild(E("span", "", "Schwierigkeit")); chips(r2, [["auto", "🤖 Passt sich an"], ["1", "Leicht"], ["2", "Mittel"], ["3", "Schwer"]], MS.diff, v=>{ MS.diff = String(v); saveMS(); }); p.appendChild(r2);
  p.appendChild(E("p", "small", "„Passt sich an“: Nach zwei richtigen Aufgaben wird es schwerer, nach Fehlern wieder leichter. Für jede Stufe gibt es einen Stern, wenn du " + STAR_N + " Aufgaben richtig hast."));
  box.appendChild(p);
  // Empfehlungen
  const rec = gIds.map(TOP).filter(Boolean).sort((a, b)=>starsOf(a.id) - starsOf(b.id) || (tp(a.id).n - tp(b.id).n)).slice(0, 3);
  if(rec.length){
    box.appendChild(E("h3", "", "Empfohlen für dich"));
    const l = E("div", "ma-list"); rec.forEach(t=>l.appendChild(topicRow(t, ()=>{ SUBT = t.id; tab("mt"); }))); box.appendChild(l);
  }
  stagger(grid, true);
}
function gradeIds(){ return M.TOPICS.filter(t=>MS.g.includes(t.g)).map(t=>t.id); }
function topicRow(t, fn, sel){
  const b = E("button", "ma-tp" + (sel ? " sel" : ""));
  b.appendChild(E("span", "e", t.e));
  const tx = E("span", "tx"), P = tp(t.id);
  tx.appendChild(E("b", "", t.t));
  tx.appendChild(E("small", "", GR[t.g] + (P.n ? " · " + P.c + " von " + P.n + " richtig" : " · noch nicht geübt")));
  const bar = E("span", "bar"), f = E("i"); f.style.width = Math.round(P.ok.reduce((s, x)=>s + Math.min(STAR_N, x), 0) / (STAR_N * 3) * 100) + "%"; bar.appendChild(f); tx.appendChild(bar);
  b.appendChild(tx);
  if(sel !== undefined) b.appendChild(E("span", "ck", "✓")); else b.appendChild(starsEl(starsOf(t.id)));
  b.onclick = ()=>{ sfx("tap"); fn(b); };
  return b;
}

/* ===== Übungsrunde ===== */
function startSess(o){
  const ids = ARR(o.ids).filter(TOP);
  if(!ids.length && o.kind !== "wrong") return toast("☝️", "Keine Themen", "Wähle erst ein Thema aus.");
  if(BLZ) stopBlitz();
  SESS = Object.assign({i:0, n:MS.n, diff:o.kind === "exam" ? "mix" : MS.diff, res:[], streak:0, best:0, pts:0, t0:Date.now(), bag:[], seen:new Set(), queue:[]}, o, {ids});
  if(o.kind === "wrong") SESS.queue = MS.wrong.slice(0, SESS.n).map(w=>w.task);
  if(o.kind === "exam"){
    // Klassenarbeit: Aufgaben nach Schwierigkeit sortiert (erst leicht, dann schwer)
    const n = SESS.n, lv = Array.from({length:n}, (x, i)=>i < Math.round(n * .4) ? 1 : i < Math.round(n * .8) ? 2 : 3);
    const bag = []; while(bag.length < n) bag.push(...shuffle(ids.slice()));
    SESS.queue = lv.map((l, i)=>safeTask(bag[i], l)).filter(Boolean);
    SESS.n = SESS.queue.length;
  }
  if(ids.length === 1){ MS.last = ids[0]; saveMS(); }
  VIEW = "mu";
  nextTask(curTab !== "mu");
  if(curTab !== "mu") tab("mu");
}
function safeTask(id, l){ try{ return M.makeTask(id, l); }catch(e){ return null; } }
function pickTask(){
  const S = SESS;
  if(S.queue.length) return S.queue.shift();
  for(let k = 0; k < 8; k++){
    if(!S.bag.length) S.bag = shuffle(S.ids.slice());
    const id = S.bag.pop(), l = S.diff === "auto" ? tp(id).lv : +S.diff || 1;
    const t = safeTask(id, l);
    if(t && (!S.seen.has(t.q) || k === 7)){ S.seen.add(t.q); return t; }
  }
  return null;
}
function nextTask(noRender){
  const S = SESS;
  if(S.i >= S.n){ finishSess(noRender); return; }
  const t = pickTask();
  if(!t){ S.n = S.i; finishSess(noRender); return; }
  S.cur = {task:t, tries:0, parts:0, hint:false, done:false, ok:false, input:"", fb:null, gave:false};
  if(!noRender) renderSess(true);
}
function lvDots(l){ const s = E("span", "lv"); for(let k = 1; k <= 3; k++) s.appendChild(E("i", k <= l ? "on" : "")); return s; }
function renderSess(focus){
  const box = root(); if(!box || VIEW !== "mu" || !SESS || !SESS.cur) return;
  box.innerHTML = "";
  const S = SESS, C = S.cur, t = C.task, T = TOP(t.topic) || {e:"∑", t:"Mathe"}, exam = S.kind === "exam";
  const top = E("div", "ma-top");
  const x = E("button", "x", "✕"); x.setAttribute("aria-label", "Runde beenden");
  x.onclick = ()=>{ if(S.res.length && !confirm(exam ? "Klassenarbeit abbrechen? Dein Ergebnis geht verloren." : "Runde beenden? Deine Punkte bleiben.")) return; if(exam || !S.res.length){ SESS = null; rerender(); } else { S.n = S.res.length; finishSess(); } };
  top.appendChild(x);
  const pb = E("div", "pb"), pi = E("i"); pi.style.width = Math.round(S.i / S.n * 100) + "%"; pb.appendChild(pi); top.appendChild(pb);
  top.appendChild(E("b", "", (S.i + 1) + " / " + S.n + (S.streak >= 3 && !exam ? " 🔥" + S.streak : "")));
  box.appendChild(top);
  const card = E("div", "ma-task");
  const chip = E("span", "ma-chip", T.e + " " + T.t + " "); chip.appendChild(lvDots(t.lvl)); card.appendChild(chip);
  card.appendChild(H("div", "ma-q", rh(t.q)));
  if(t.fig) card.insertAdjacentHTML("beforeend", t.fig);
  let inp = null;
  if(t.a.t === "mc"){
    const w = E("div", "ma-mc");
    t.a.opts.forEach((o, i)=>{
      const b = E("button", "", o); b.disabled = C.done;
      if(C.done){ if(i === t.a.ok) b.classList.add("ok"); else if(C.pick === i) b.classList.add("bad"); }
      b.onclick = ()=>{ if(C.done) return; C.pick = i; answer(i === t.a.ok ? {ok:true} : {ok:false}, true); };
      w.appendChild(b);
    });
    card.appendChild(w);
  } else {
    const row = E("div", "ma-ansrow");
    inp = mInput(phFor(t), t.kb); inp.value = C.input; inp.disabled = C.done; inp.setAttribute("aria-label", "Deine Antwort");
    const go = E("button", "primary", exam ? "Weiter" : "Prüfen");
    go.onclick = ()=>check(inp);
    inp.onkeydown = e=>{ if(e.key === "Enter"){ e.preventDefault(); if(!C.done) check(inp); else nextBtn && nextBtn.click(); } };
    inp.oninput = ()=>{ C.input = inp.value; };
    row.appendChild(inp); if(!C.done) row.appendChild(go);
    card.appendChild(row);
    if(!C.done){
      card.appendChild(keysEl(inp, t.kb));
      if(!["num", "frac"].includes(t.kb)){ const pv = previewEl(inp, true); card.appendChild(pv); pv._upd(); }
    }
  }
  if(C.hint && t.hint && !exam) card.appendChild(H("div", "ma-hint", "💡 " + rh(t.hint)));
  if(C.fb){
    const f = E("div", "ma-fb " + (C.ok ? "ok" : C.fb.part ? "part" : "bad"));
    f.appendChild(E("span", "e", C.ok ? "✅" : C.fb.part ? "🤏" : "❌"));
    const ft = E("div"); ft.appendChild(document.createTextNode(C.ok ? (C.tries > 1 ? "Richtig – im zweiten Versuch!" : pick(["Richtig!", "Super!", "Genau!", "Stark!", "Perfekt!"])) + (C.pts ? " +" + C.pts + " P" : "") : C.fb.part ? "Fast!" : C.done ? "Leider falsch." : "Noch nicht richtig."));
    if(C.fb.msg) ft.appendChild(E("small", "", C.fb.msg));
    if(!C.ok && !C.done) ft.appendChild(E("small", "", C.fb.part ? "Verbessere deine Antwort." : "Probier es noch einmal" + (t.hint ? " – ein Tipp steht oben." : ".")));
    f.appendChild(ft); card.appendChild(f);
  }
  let nextBtn = null;
  if(!C.done && !exam){
    const a = E("div", "ma-acts");
    if(t.hint && !C.hint){ const h = E("button", "", "💡 Tipp"); h.onclick = ()=>{ C.hint = true; sfx("tap"); renderSess(true); }; a.appendChild(h); }
    const g = E("button", "", "🤷 Lösung zeigen"); g.onclick = ()=>{ C.gave = true; answer({ok:false}, true); }; a.appendChild(g);
    card.appendChild(a);
  }
  if(C.done && !exam){
    if(!C.ok) card.appendChild(H("div", "ma-ans", "<span>Lösung</span>" + mh(t.show)));
    card.appendChild(solEl(t, !C.ok));
  }
  box.appendChild(card);
  if(C.done || exam && C.done){
    nextBtn = E("button", "primary wide", S.i + 1 >= S.n ? "Ergebnis ansehen 🏁" : "Weiter ▸");
    nextBtn.onclick = ()=>{ sfx("tap"); S.i++; nextTask(); window.scrollTo(0, 0); };
    box.appendChild(nextBtn);
  }
  if(focus){
    window.scrollTo(0, 0);
    if(inp && !C.done) try{ inp.focus({preventScroll:true}); }catch(e){}
    else if(nextBtn) try{ nextBtn.focus({preventScroll:true}); }catch(e){}
  }
  anim(card, "enter");
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function phFor(t){
  return {num:"Zahl, z. B. 12 oder 3,5", frac:"z. B. 3/4", x:"z. B. 3x + 2", set:"z. B. 2; −3", pt:"z. B. (2 | −1)", tuple:"z. B. x = 2; y = 1", ineq:"z. B. x < 3", pf:"z. B. 2^3 · 5", root:"z. B. 2√3", sci:"z. B. 3,2 · 10^5"}[t.kb] || "Deine Antwort";
}
function check(inp){
  const S = SESS, C = S.cur, t = C.task, v = inp.value.trim();
  if(S.kind === "exam"){
    let r = {ok:false}; try{ r = v ? M.check(t.a, v) : {ok:false}; }catch(e){}
    C.input = v; record(r.ok ? 1 : r.part ? .5 : 0, v);
    S.i++; nextTask(); return;
  }
  if(!v){ anim(inp, "shake"); toast("✏️", "Erst eine Antwort eintippen", t.hint ? "Tipp: " + t.hint.replace(/\$/g, "") : ""); return; }
  let r; try{ r = M.check(t.a, v); }catch(e){ r = {ok:false, msg:"Das kann ich nicht lesen."}; }
  C.input = v;
  answer(r, false);
}
function answer(r, final){
  const S = SESS, C = S.cur, t = C.task;
  if(r.part && !r.ok && C.parts < 2 && !final){ C.parts++; C.fb = r; sfx("flip"); renderSess(true); return; }
  C.tries++;
  if(r.ok){
    C.ok = true; C.done = true; C.fb = r;
    const base = 2 + (t.lvl || 1), p = C.tries > 1 ? Math.ceil(base / 2) : base - (C.hint ? 1 : 0);
    S.streak++; S.best = Math.max(S.best, S.streak);
    progress(t, true, C.tries === 1 && !C.hint);
    C.pts = givePts(p + (S.streak && S.streak % 5 === 0 ? 3 : 0)); S.pts += C.pts;
    bump("mOk"); sfx("ok"); if(S.streak && S.streak % 5 === 0){ toast("🔥", S.streak + " richtig in Folge!", "+3 Bonuspunkte"); confetti(); }
    if(S.kind === "wrong") MS.wrong = MS.wrong.filter(w=>w.task.q !== t.q);
    S.res.push({task:t, ok:true, input:C.input, tries:C.tries});
  } else if(C.tries >= 2 || final || t.a.t === "mc"){
    C.done = true; C.fb = Object.assign({}, r, {msg:C.gave ? "" : r.msg}); S.streak = 0;
    progress(t, false); sfx("bad");
    addWrong(t);
    S.res.push({task:t, ok:false, input:C.input, tries:C.tries});
  } else {
    C.fb = r; C.hint = true; sfx("bad");
  }
  saveMS();
  renderSess(true);
}
function record(score, v){
  const S = SESS, t = S.cur.task;
  S.res.push({task:t, ok:score === 1, score, input:v});
  progress(t, score === 1, false, true);
  if(score < 1) addWrong(t);
  saveMS();
}
function addWrong(t){
  try{ const c = JSON.parse(JSON.stringify(t)); MS.wrong = [{task:c, d:today()}].concat(MS.wrong.filter(w=>w.task.q !== t.q)).slice(0, 40); }catch(e){}
}
// Fortschritt pro Thema: Sterne und passende Stufe
function progress(t, ok, clean, quiet){
  const P = tp(t.topic), D = dayS(), T = TOP(t.topic);
  P.n++; D.n++;
  if(ok){
    P.c++; D.c++;
    const L = (t.lvl || 1) - 1, before = P.ok[L];
    P.ok[L]++;
    if(before < STAR_N && P.ok[L] >= STAR_N && T){
      const s = starsOf(t.topic);
      if(!quiet) setTimeout(()=>toast("⭐", "Neuer Stern: " + T.t, s >= 3 ? "Alle 3 Sterne – Thema gemeistert! 🏆" : "Stufe „" + LV[L + 1] + "“ geschafft"), 400);
      if(s >= 3){ bump("mMaster"); confetti(); }
    }
    P.w = 0;
    if(clean){ P.s++; if(P.s >= 2 && P.lv < 3 && (+t.lvl || 1) >= P.lv){ P.lv++; P.s = 0; if(SESS && SESS.diff === "auto" && !quiet) setTimeout(()=>toast("📈", "Es wird schwerer", T ? T.t + ": jetzt Stufe „" + LV[P.lv] + "“" : ""), 600); } }
  } else {
    P.s = 0; P.w++;
    if(P.w >= 2 && P.lv > 1){ P.lv--; P.w = 0; }
  }
  P.last = today();
}
function solEl(t, open){
  const d = E("details", "ma-sol"); if(open) d.open = true;
  d.appendChild(E("summary", "", "📖 Lösungsweg"));
  let r; try{ r = M.taskSteps(t); }catch(e){ r = {steps:[{why:"Lösung", m:t.show}]}; }
  if(r && r.multi) r = r.multi.find(x=>!x.error) || {steps:[]};
  if(r && r.error) r = {steps:[{why:"Lösung", m:t.show}]};
  d.appendChild(resultBody(r, {noAlt:true}));
  return d;
}
function finishSess(noRender){
  const S = SESS; S.done = true;
  if(S.kind === "exam"){
    const sc = S.res.reduce((s, r)=>s + (r.score || 0), 0), pct = S.n ? sc / S.n : 0;
    S.note = pct >= .92 ? 1 : pct >= .81 ? 2 : pct >= .67 ? 3 : pct >= .5 ? 4 : pct >= .3 ? 5 : 6;
    S.pts = givePts(Math.round(sc * 4));
    if(S.note === 1) bump("mOne");
    MS.best = MS.best ? Math.min(MS.best, S.note) : S.note;
  }
  if(S.kind === "daily" && MS.dc !== today() && S.res.filter(r=>r.ok).length >= 3){ MS.dc = today(); S.bonus = givePts(20); gainCoins(10); renderTop(); }
  saveMS(); checkBadges(true);
  if(!noRender) renderEnd();
}
function renderEnd(){
  const box = root(); if(!box) return; box.innerHTML = "";
  const S = SESS, ok = S.res.filter(r=>r.ok).length, n = S.res.length || 1, pct = ok / n, exam = S.kind === "exam";
  const stars = pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .4 ? 1 : 0;
  const d = E("div", "panel gdone ma-end");
  d.appendChild(E("div", "gmic", exam ? "📝" : stars === 3 ? "🏆" : stars === 2 ? "🎉" : stars ? "👍" : "💪"));
  d.appendChild(E("h2", "", exam ? "Deine Note" : S.title || "Runde geschafft!"));
  if(exam){ d.appendChild(E("div", "ma-note", String(S.note))); d.appendChild(E("p", "", (Math.round(S.res.reduce((s, r)=>s + (r.score || 0), 0) * 2) / 2).toString().replace(".", ",") + " von " + S.n + " Punkten · " + mmss(Date.now() - S.t0) + " Minuten")); }
  else { d.appendChild(starsEl(stars, true)); d.appendChild(E("p", "", ok + " von " + S.res.length + " richtig" + (S.best >= 3 ? " · beste Serie: " + S.best : ""))); }
  if(S.pts) d.appendChild(E("div", "xpgain", "⭐ +" + S.pts + " Punkte" + (S.bonus ? " (inkl. Bonus)" : "")));
  if(dayS().xp >= DAYCAP) d.appendChild(E("p", "small", "Für heute hast du das Punkte-Maximum in Mathe erreicht – üben geht natürlich trotzdem weiter."));
  const bar = E("div", "bar");
  const again = E("button", "primary", "Nochmal");
  again.onclick = ()=>{ const o = {kind:S.kind === "daily" ? "mix" : S.kind, ids:S.ids, title:S.title, n:S.kind === "daily" ? 5 : S.kind === "wrong" ? Math.min(MS.wrong.length, 10) : S.kind === "exam" ? S.n : undefined}; if(o.kind === "wrong" && !MS.wrong.length){ SESS = null; rerender(); return; } startSess(o); };
  const back = E("button", "", "Fertig"); back.onclick = ()=>{ SESS = null; rerender(); window.scrollTo(0, 0); };
  bar.appendChild(again); bar.appendChild(back); d.appendChild(bar);
  box.appendChild(d);
  box.appendChild(E("h3", "", "Deine Aufgaben"));
  const l = E("div", "ma-rlist");
  S.res.forEach((r, i)=>{
    const it = E("details", "ma-ritem"), sm = E("summary");
    sm.appendChild(E("span", "r", r.ok ? "✅" : r.score ? "🤏" : "❌"));
    sm.appendChild(H("span", "q", (i + 1) + ". " + rh(r.task.q.replace(/<br>/g, " "))));
    it.appendChild(sm);
    if(r.input) it.appendChild(H("p", "small", "Deine Antwort: " + esc(r.input)));
    it.appendChild(H("div", "ma-ans sm", "<span>Lösung</span>" + mh(r.task.show)));
    const sb = E("div"); sb.appendChild(solEl(r.task, true)); it.appendChild(sb);
    if(!r.ok) it.open = exam ? false : false;
    l.appendChild(it);
  });
  box.appendChild(l);
  if(stars >= 2 || exam && S.note <= 2) confetti();
  sfx(stars >= 2 ? "win" : "badge");
  window.scrollTo(0, 0);
}
const mmss = ms0 => { const s = Math.max(0, Math.round(ms0 / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

/* ===== Kopfrechen-Blitz ===== */
function startBlitz(){
  SESS = null;
  BLZ = {score:0, wrong:0, lv:1, streak:0, t0:0, dur:60000, cur:null, inp:"", run:false, timer:null};
  VIEW = "mu"; if(curTab !== "mu") tab("mu"); else renderBlitz();
}
function stopBlitz(){ if(BLZ && BLZ.timer) clearInterval(BLZ.timer); BLZ = null; }
function blitzTask(){
  const ids = BLZ.lv >= 3 ? ["kopf", "neg", "regeln"] : BLZ.lv === 2 ? ["kopf", "kopf", "neg"] : ["kopf"];
  for(let k = 0; k < 10; k++){
    const t = safeTask(pick(ids), Math.min(3, BLZ.lv));
    if(t && t.a.t === "num" && Number.isInteger(t.a.v) && Math.abs(t.a.v) < 100000 && t.q.length < 40) return t;
  }
  return M.makeTask("kopf", 1);
}
function renderBlitz(){
  const box = root(); if(!box) return; box.innerHTML = "";
  const B = BLZ;
  if(!B.run && !B.over){
    const d = E("div", "panel gmode ma-blitz");
    d.appendChild(E("div", "gmic", "⚡")); d.appendChild(E("h2", "", "Kopfrechen-Blitz"));
    d.appendChild(E("p", "", "60 Sekunden Kopfrechnen. Tippe das Ergebnis ein – stimmt es, kommt sofort die nächste Aufgabe. Je besser du bist, desto schwerer wird es."));
    if(MS.blitz) d.appendChild(E("p", "small gmbest", "Dein Rekord: " + MS.blitz + " richtig"));
    const g = E("button", "primary wide", "Los geht's!"); g.onclick = ()=>{ B.run = true; B.t0 = Date.now(); B.cur = blitzTask(); B.inp = ""; B.timer = setInterval(blitzTick, 200); sfx("tap"); renderBlitz(); };
    d.appendChild(g);
    const bk = E("button", "ghost", "Zurück"); bk.onclick = ()=>{ stopBlitz(); rerender(); }; d.appendChild(bk);
    box.appendChild(d); return;
  }
  if(B.over){
    const got = gameXP("m_blitz", B.score); saveXP(); if(got) givePts(got); else checkBadges(true);
    const rec = B.score > (MS.blitz || 0); if(rec){ MS.blitz = B.score; saveMS(); }
    XP.mBlitz = Math.max(+XP.mBlitz || 0, B.score); saveXP(); checkBadges(true);
    gmEnd(box, {icon:rec && B.score ? "🏆" : "⚡", title:rec && B.score ? "Neuer Rekord!" : "Zeit ist um!", big:B.score, sub:B.score === 1 ? "Aufgabe richtig" : "Aufgaben richtig" + (B.wrong ? " · " + B.wrong + " falsch" : "") + (MS.blitz && !rec ? " · Rekord: " + MS.blitz : ""), got,
      again:()=>{ stopBlitz(); startBlitz(); BLZ.run = true; BLZ.t0 = Date.now(); BLZ.cur = blitzTask(); BLZ.timer = setInterval(blitzTick, 200); renderBlitz(); }, back:()=>{ stopBlitz(); rerender(); }, backT:"Fertig"});
    if(rec && B.score) confetti();
    BLZ.over = 2; return;
  }
  const w = E("div", "ma-blitz");
  const st = E("div", "ma-bstat"); st.appendChild(E("span", "", "✅ " + B.score)); st.appendChild(E("span", "", "Stufe " + B.lv)); const tm = E("span"); tm.id = "maBT"; st.appendChild(tm); w.appendChild(st);
  const tb = E("div", "ma-time"), ti = E("i"); ti.id = "maBTi"; tb.appendChild(ti); w.appendChild(tb);
  w.appendChild(H("div", "ma-bq", mh(B.cur.q.replace(/\$/g, "").replace(/^\s*[A-Za-zÄÖÜäöüß ]+:\s*/, ""))));
  const iv = E("div", "ma-bin" + (B.flash ? " " + B.flash : ""), B.inp || " "); iv.id = "maBIn"; w.appendChild(iv);
  const pad = E("div", "ma-pad");
  ["7", "8", "9", "4", "5", "6", "1", "2", "3", "−", "0", "⌫"].forEach(k=>{
    const b = E("button", "", k);
    b.onclick = ()=>blitzKey(k);
    pad.appendChild(b);
  });
  w.appendChild(pad);
  const sk = E("button", "ghost", "Überspringen"); sk.onclick = ()=>{ B.wrong++; B.streak = 0; B.cur = blitzTask(); B.inp = ""; renderBlitz(); }; w.appendChild(sk);
  box.appendChild(w);
  blitzTick();
}
function blitzKey(k){
  const B = BLZ; if(!B || !B.run || B.lock) return;
  if(k === "⌫") B.inp = B.inp.slice(0, -1);
  else if(k === "−"){ B.inp = B.inp.startsWith("−") ? B.inp.slice(1) : "−" + B.inp; }
  else if(B.inp.replace("−", "").length < 7) B.inp += k;
  sfx("tap");
  const want = (B.cur.a.v < 0 ? "−" : "") + Math.abs(B.cur.a.v);
  const el = $("maBIn"); if(el) el.textContent = B.inp || " ";
  if(B.inp === want){
    B.score++; B.streak++; if(B.streak >= 3 && B.lv < 3){ B.lv++; B.streak = 0; }
    sfx("ok"); B.flash = "ok"; B.lock = true;
    setTimeout(()=>{ if(!BLZ || !BLZ.run) return; B.lock = false; B.flash = ""; B.cur = blitzTask(); B.inp = ""; renderBlitz(); }, 180);
  } else if(B.inp.length >= want.length && !want.startsWith(B.inp)){
    B.wrong++; B.streak = 0; if(B.lv > 1 && B.wrong % 2 === 0) B.lv--;
    sfx("bad"); B.flash = "bad"; B.lock = true;
    if(el){ el.className = "ma-bin bad"; el.textContent = B.inp + "  →  " + want; }
    setTimeout(()=>{ if(!BLZ || !BLZ.run) return; B.lock = false; B.flash = ""; B.cur = blitzTask(); B.inp = ""; renderBlitz(); }, 900);
  }
}
function blitzTick(){
  const B = BLZ; if(!B || !B.run) return;
  const left = B.dur - (Date.now() - B.t0);
  const t = $("maBT"), ti = $("maBTi");
  if(t) t.textContent = "⏱ " + Math.max(0, Math.ceil(left / 1000)) + " s";
  if(ti) ti.style.width = Math.max(0, left / B.dur * 100) + "%";
  if(left <= 0){ clearInterval(B.timer); B.run = false; B.over = 1; if(curTab === "mu") renderBlitz(); }
}

/* ===== Themen ===== */
function viewThemen(box){
  if(SUBT && TOP(SUBT)) return topicDetail(box, TOP(SUBT));
  if(PICK){
    backBtn(box, "Abbrechen", ()=>{ PICK = null; rerender(); });
    box.appendChild(E("h2", "", PICK.act === "exam" ? "📝 Probe-Klassenarbeit" : "🧩 Themen auswählen"));
    box.appendChild(E("p", "small", PICK.act === "exam" ? "Kreuze an, was in der Arbeit drankommt. Es gibt keine Tipps und keine Lösungen zwischendurch – am Ende bekommst du eine Note und alle Lösungswege." : "Tippe ein Thema oder mehrere an. Die Aufgaben kommen dann gemischt."));
  } else {
    box.appendChild(E("h2", "", "Themen"));
    box.appendChild(E("p", "small", "Tippe ein Thema an: Erklärung, Beispiele mit Lösungsweg und Aufgaben in drei Stufen."));
  }
  const gopt = [["all", "Alle"]].concat(Object.entries(GR).map(([g, t])=>[g, t.replace("Klasse ", "")]));
  chips(box, gopt, MS.gf || "all", v=>{ MS.gf = v; saveMS(); draw(); });
  const sr = E("input"); sr.type = "search"; sr.placeholder = "🔎 Thema suchen, z. B. Brüche, pq-Formel"; sr.setAttribute("aria-label", "Thema suchen"); box.appendChild(sr);
  const list = E("div"); box.appendChild(list);
  let bar = null;
  if(PICK){
    bar = E("div", "ma-pickbar");
    const all = E("button", "", "Alle"); all.onclick = ()=>{ visible().forEach(t=>PICK.sel.add(t.id)); draw(); };
    const go = E("button", "primary", "");
    go.onclick = ()=>{
      const ids = [...PICK.sel]; if(!ids.length) return toast("☝️", "Noch nichts ausgewählt", "Tippe die Themen an, die du üben willst.");
      const act = PICK.act; PICK = null;
      if(act === "exam"){ MS.exam = ids; saveMS(); startSess({kind:"exam", ids, n:MS.n >= 20 ? 15 : MS.n === 5 ? 6 : 10, title:"Probe-Klassenarbeit"}); }
      else startSess({kind:ids.length === 1 ? "topic" : "mix", ids, title:ids.length === 1 ? TOP(ids[0]).t : ids.length + " Themen gemischt"});
    };
    bar._go = go; bar.appendChild(all); bar.appendChild(go); box.appendChild(bar);
  } else {
    const mb = E("button", "wide", "☑️ Mehrere Themen gemischt üben"); mb.style.marginTop = "12px";
    mb.onclick = ()=>{ PICK = {sel:new Set(), act:"mix"}; rerender(); };
    box.insertBefore(mb, list);
  }
  const visible = ()=>{
    const q = sr.value.trim().toLowerCase();
    return M.TOPICS.filter(t=>(MS.gf === "all" || !MS.gf || t.g === MS.gf) && (!q || (t.t + " " + t.ex.map(x=>x.h + " " + x.p).join(" ")).toLowerCase().includes(q)));
  };
  const draw = ()=>{
    list.innerHTML = "";
    const vs = visible();
    if(!vs.length){ list.appendChild(E("p", "ma-empty", "Nichts gefunden. Probier ein anderes Wort.")); }
    M.AREAS.forEach(A=>{
      const ts = vs.filter(t=>t.area === A.id); if(!ts.length) return;
      const h = E("div", "ma-area"); h.appendChild(E("span", "", A.e)); h.appendChild(E("span", "", A.t));
      const st = ts.reduce((s, t)=>s + starsOf(t.id), 0); h.appendChild(E("small", "", st + "/" + ts.length * 3 + " ★"));
      list.appendChild(h);
      const l = E("div", "ma-list");
      ts.forEach(t=>l.appendChild(topicRow(t, b=>{
        if(PICK){ PICK.sel.has(t.id) ? PICK.sel.delete(t.id) : PICK.sel.add(t.id); b.classList.toggle("sel", PICK.sel.has(t.id)); upd(); }
        else { SUBT = t.id; rerender(); window.scrollTo(0, 0); }
      }, PICK ? PICK.sel.has(t.id) : undefined)));
      list.appendChild(l);
    });
    upd();
  };
  const upd = ()=>{ if(bar){ const n = PICK.sel.size; bar._go.textContent = n ? (PICK.act === "exam" ? "▶ Arbeit starten (" + n + (n === 1 ? " Thema)" : " Themen)") : "▶ " + n + (n === 1 ? " Thema" : " Themen") + " üben") : "Themen antippen"; bar._go.disabled = !n; } };
  sr.oninput = draw;
  draw();
}
const FORM_OF = {regeln:"Rechengesetze", klammer:"Rechengesetze", terme:"Rechengesetze", binom:"Binomische Formeln", ausklam:"Binomische Formeln", potenz:"Potenzen & Wurzeln", wurzel:"Potenzen & Wurzeln", zehner:"Potenzen & Wurzeln",
  expgl:"Logarithmus", proz:"Prozent & Zinsen", zins:"Prozent & Zinsen", quadgl:"Gleichungen", linf:"Funktionen", quadf:"Funktionen", expf:"Funktionen", flaeche:"Flächen", kreis:"Flächen", koerper:"Körper", pyth:"Dreiecke", trig:"Dreiecke", winkel:"Dreiecke",
  stat:"Wahrscheinlichkeit & Statistik", wkeit:"Wahrscheinlichkeit & Statistik", baum:"Wahrscheinlichkeit & Statistik", abl:"Ableitungen", ext:"Ableitungen", integ:"Integrale"};
function topicDetail(box, T){
  backBtn(box, "Themen", ()=>{ SUBT = null; rerender(); });
  const P = tp(T.id), w = E("div", "ma-detail");
  const h = E("div", "ma-hero"); h.appendChild(E("span", "sig", T.e.length <= 2 ? T.e : "∑"));
  h.appendChild(E("h2", "", T.t)); h.appendChild(E("p", "", GR[T.g] + " · " + (M.AREAS.find(a=>a.id === T.area) || {}).t));
  const st = E("div", "ma-stat"); st.appendChild(starsEl(starsOf(T.id))); st.appendChild(E("span", "", P.n ? P.c + " von " + P.n + " richtig · Stufe " + LV[P.lv] : "Noch nicht geübt"));
  h.appendChild(st);
  w.appendChild(h);
  // Üben
  const pr = E("div", "panel");
  pr.appendChild(E("b", "", "▶ Aufgaben üben"));
  const lvl = E("div", "ma-grid"); lvl.style.marginTop = "10px";
  [["auto", "🤖", "Passt sich an", "Stufe " + LV[P.lv]], ["1", "🟢", "Leicht", P.ok[0] + "/" + STAR_N], ["2", "🟡", "Mittel", P.ok[1] + "/" + STAR_N], ["3", "🔴", "Schwer", P.ok[2] + "/" + STAR_N]].forEach(([d, e, n, s], i)=>{
    const c = E("button", "ma-card"); c.appendChild(E("span", "e", e)); c.appendChild(E("b", "", n)); c.appendChild(E("small", "", i ? (P.ok[i - 1] >= STAR_N ? "⭐ geschafft" : s + " richtig für ⭐") : s));
    c.onclick = ()=>{ sfx("tap"); startSess({kind:"topic", ids:[T.id], title:T.t, diff:d}); };
    lvl.appendChild(c);
  });
  pr.appendChild(lvl);
  const r1 = E("div", "ma-set"); r1.appendChild(E("span", "", "Anzahl")); chips(r1, [[5, "5"], [10, "10"], [20, "20"]], MS.n, v=>{ MS.n = +v; saveMS(); }); pr.appendChild(r1);
  w.appendChild(pr);
  // Erklärung
  w.appendChild(E("h3", "", "📖 So geht's"));
  const ex = E("div", "ma-ex2");
  T.ex.forEach(x=>{ const p = E("div", "panel ma-expl"); p.appendChild(E("b", "", x.h)); p.appendChild(H("p", "", rh(x.p))); ex.appendChild(p); });
  w.appendChild(ex);
  // Beispiel
  w.appendChild(E("h3", "", "🔍 Beispiel mit Lösungsweg"));
  const bx = E("div"); w.appendChild(bx);
  let bl = 1;
  const demo = ()=>{
    bx.innerHTML = "";
    const t = safeTask(T.id, bl); if(!t){ bx.appendChild(E("p", "small", "Gerade kein Beispiel möglich.")); return; }
    const c = E("div", "ma-task");
    const chip = E("span", "ma-chip", "Beispiel · " + LV[bl] + " "); chip.appendChild(lvDots(bl)); c.appendChild(chip);
    c.appendChild(H("div", "ma-q", rh(t.q))); if(t.fig) c.insertAdjacentHTML("beforeend", t.fig);
    const lock = E("button", "ma-lock", "👀 Erst selbst überlegen – dann hier tippen für den Lösungsweg");
    lock.onclick = ()=>{ lock.remove(); c.appendChild(H("div", "ma-ans", "<span>Lösung</span>" + mh(t.show))); c.appendChild(solEl(t, true)); sfx("flip"); };
    c.appendChild(lock);
    bx.appendChild(c);
    const row = E("div", "ma-row");
    const nb = E("button", "", "🔄 Neues Beispiel"); nb.onclick = ()=>{ sfx("tap"); demo(); };
    const lb = E("button", "", "Stufe: " + LV[bl]); lb.onclick = ()=>{ bl = bl % 3 + 1; sfx("tap"); demo(); };
    row.appendChild(nb); row.appendChild(lb); bx.appendChild(row);
  };
  demo();
  // Formeln
  const fg = FORM_OF[T.id] && M.FORMULAS.find(f=>f.h === FORM_OF[T.id]);
  if(fg){ w.appendChild(E("h3", "", "📚 Formeln dazu")); w.appendChild(formGroup(fg, true)); }
  box.appendChild(w);
}

/* ===== Scanner & Lösen ===== */
const MODES = [["explain", "💡 Nur erklären"], ["full", "✅ Mit Lösung"], ["self", "✍️ Selbst rechnen"]];
const MODE_T = {explain:"Die App erklärt dir Schritt für Schritt, was zu tun ist – die Rechnungen und das Ergebnis siehst du erst, wenn du sie antippst.", full:"Du siehst den ganzen Lösungsweg mit allen Rechnungen und dem Ergebnis.", self:"Du rechnest selbst und gibst dein Ergebnis ein. Die App prüft es und zeigt dir danach den Lösungsweg."};
const EXAMPLES = ["3x + 5 = 2x − 7", "x² − 5x + 6 = 0", "2x + y = 7 und x − y = 2", "f(x) = x³ − 3x", "Leite ab: x² · sin(x)", "(2x + 3)²", "3/4 + 5/6", "15 % von 80", "ggT(24; 36)", "∫_0^2 x² dx", "√50", "2^x = 32", "Faktorisiere x² − 9", "2500 cm² in m²", "2000 € zu 3 % für 5 Jahre"];
function viewScan(box){
  const w = E("div", "ma-scan");
  w.appendChild(E("h2", "", "📷 Aufgaben-Scanner"));
  const sg = E("div", "seg"); sg.setAttribute("role", "group");
  const desc = E("p", "ma-mdesc", MODE_T[MS.mode]);
  MODES.forEach(([k, n])=>{ const b = E("button", MS.mode === k ? "on" : ""); const [em, ...tx] = n.split(" "); b.appendChild(E("span", "em", em)); b.appendChild(E("span", "", tx.join(" "))); b.setAttribute("aria-pressed", MS.mode === k); b.onclick = ()=>{ MS.mode = k; saveMS(); sg.querySelectorAll("button").forEach(x=>{ x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); desc.textContent = MODE_T[k]; sfx("tap"); if(SCAN.res) drawRes(); }; sg.appendChild(b); });
  w.appendChild(sg); w.appendChild(desc);
  const p = E("div", "panel");
  const ph = E("div", "ma-photo");
  const fi = E("input"); fi.type = "file"; fi.accept = "image/*"; fi.hidden = true;
  const pb = E("button", "primary", "📷 Aufgabe fotografieren"); pb.onclick = ()=>{ sfx("tap"); fi.click(); };
  ph.appendChild(pb); p.appendChild(ph); p.appendChild(fi);
  const st = E("div", "ma-st0", ""); p.appendChild(st);
  const ta = E("textarea", "ma-ta"); ta.placeholder = "… oder eintippen, z. B. 2x + 3 = 7"; ta.value = SCAN.text; ta.rows = 2; ta.setAttribute("aria-label", "Aufgabe");
  ta.spellcheck = false; ta.setAttribute("autocorrect", "off"); ta.setAttribute("autocapitalize", "off");
  p.appendChild(ta);
  p.appendChild(keysEl(ta, "free"));
  const pv = previewEl(ta); p.appendChild(pv);
  ta.addEventListener("input", ()=>{ SCAN.text = ta.value; });
  const go = E("button", "primary wide", "Lösen ▸"); go.style.marginTop = "10px";
  go.onclick = ()=>{ ta.blur(); runSolve(ta.value); };
  ta.onkeydown = e=>{ if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); go.click(); } };
  p.appendChild(go);
  const set = E("details", "ma-alt"); set.appendChild(E("summary", "", "⚙️ Rechenweg einstellen"));
  const s1 = E("div", "ma-set"); s1.appendChild(E("span", "", "Quadratische Gleichungen")); chips(s1, [["pq", "pq-Formel"], ["abc", "abc-Formel"]], MS.meth, v=>{ MS.meth = v; saveMS(); if(SCAN.res) runSolve(SCAN.last, true); }); set.appendChild(s1);
  const s2 = E("div", "ma-set"); s2.appendChild(E("span", "", "Gleichungssysteme")); chips(s2, [["auto", "Automatisch"], ["add", "Addition"], ["ein", "Einsetzen"], ["gleich", "Gleichsetzen"]], MS.sys, v=>{ MS.sys = v; saveMS(); if(SCAN.res) runSolve(SCAN.last, true); }); set.appendChild(s2);
  p.appendChild(set);
  w.appendChild(p);
  const found = E("div"); found.id = "maFound"; w.appendChild(found);
  const res = E("div", "ma-res"); res.id = "maRes"; w.appendChild(res);
  // Beispiele & Verlauf
  const exb = E("div", "panel");
  exb.appendChild(E("b", "", MS.hist.length ? "🕘 Zuletzt gelöst" : "💡 Beispiele zum Ausprobieren"));
  const ex = E("div", "ma-ex");
  (MS.hist.length ? MS.hist.slice(0, 8) : EXAMPLES).forEach(s=>{ const b = E("button", ""); b.innerHTML = mixHTML(s); b.onclick = ()=>{ ta.value = SCAN.text = s; pv._upd(); runSolve(s); }; ex.appendChild(b); });
  exb.appendChild(ex);
  if(MS.hist.length){ const m = E("details", "ma-alt"); m.appendChild(E("summary", "", "💡 Beispiele")); const e2 = E("div", "ma-ex"); EXAMPLES.forEach(s=>{ const b = E("button", ""); b.innerHTML = mixHTML(s); b.onclick = ()=>{ ta.value = SCAN.text = s; pv._upd(); runSolve(s); }; e2.appendChild(b); }); m.appendChild(e2); exb.appendChild(m); }
  w.appendChild(exb);
  const tips = E("details", "panel ma-alt"); tips.appendChild(E("summary", "", "✏️ So schreibst du Aufgaben"));
  tips.appendChild(H("ul", "ma-tips", ["Hochzahl: <b>x^2</b> oder x² (Taste ²)", "Wurzel: <b>√(x+1)</b> oder sqrt(x+1)", "Bruch: <b>3/4</b>, mit Klammern: (x+1)/(x−1)", "Mal: 3·x, 3*x oder einfach 3x", "Gleichungssystem: mit „und“ oder ; trennen", "Ableitung: „Leite ab: …“ · Stammfunktion: „Integral von …“", "Kurvendiskussion: f(x) = …"].map(x=>"<li>" + x + "</li>").join("")));
  w.appendChild(tips);
  w.appendChild(kiPanel());
  box.appendChild(w);
  fi.onchange = e=>{ const f = e.target.files && e.target.files[0]; e.target.value = ""; if(f) scanPhoto(f, {st:t=>{ st.textContent = t; }, btn:pb, ta, pv}); };
  pv._upd();
  if(SCAN.found) drawFound();
  if(SCAN.res) drawRes();
}
function runSolve(s, quiet){
  s = String(s || "").trim();
  if(!s){ toast("✏️", "Erst eine Aufgabe eingeben", "Tippe sie ein oder fotografiere sie."); return; }
  let r;
  try{ r = M.solve(s, {method:MS.meth, sysMethod:MS.sys === "auto" ? undefined : MS.sys}); }catch(e){ r = {error:e.message || "Unbekannter Fehler"}; }
  SCAN.res = r; SCAN.last = s; SCAN.self = null;
  if(!r.error){
    MS.hist = [s].concat(MS.hist.filter(x=>x !== s)).slice(0, 20); saveMS();
    if(!quiet){ bump("mScan"); checkBadges(true); }
  }
  drawRes();
  if(!quiet){ const el = $("maRes"); if(el) setTimeout(()=>el.scrollIntoView({behavior:RM ? "auto" : "smooth", block:"start"}), 50); }
}
function drawRes(){
  const box = $("maRes"); if(!box) return;
  box.innerHTML = "";
  const r = SCAN.res; if(!r) return;
  if(r.error){ box.appendChild(errBox(r.error, SCAN.last)); return; }
  if(r.multi){
    box.appendChild(E("h3", "", r.multi.length + " Aufgaben"));
    r.multi.forEach((x, i)=>{
      const d = E("details", "ma-ritem"); if(i === 0) d.open = true;
      const sm = E("summary"); sm.appendChild(E("span", "r", String.fromCharCode(97 + i) + ")")); sm.appendChild(H("span", "q", mixHTML(x.input || ""))); d.appendChild(sm);
      const b = E("div"); b.style.paddingBottom = "10px";
      if(x.error) b.appendChild(errBox(x.error, x.input)); else oneRes(b, x);
      d.appendChild(b); box.appendChild(d);
    });
    return;
  }
  oneRes(box, r);
}
function oneRes(box, r){
  const card = E("div", "ma-task");
  const hd = E("div", "ma-rhead"); hd.appendChild(E("span", "ma-chip", "🧠 " + (r.title || r.kind || "Lösung"))); card.appendChild(hd);
  card.appendChild(H("div", "ma-in0", mixHTML(r.input || SCAN.last || "")));
  box.appendChild(card);
  const mode = MS.mode;
  const body = E("div"); card.appendChild(body);
  const ansEl = ()=>r.answer ? H("div", "ma-ans" + (r.secs ? " col" : ""), "<span>Ergebnis</span>" + (r.secs ? String(r.answer).split(" · ").map(x=>"<div>" + mixHTML(x) + "</div>").join("") : mixHTML(r.answer))) : null;
  const extras = ()=>{
    const row = E("div", "ma-row");
    if(r.plot && r.plot.f){ const g = E("button", "", "📈 Graph zeigen"); g.onclick = ()=>{ g.remove(); miniPlot(card, r); sfx("tap"); }; row.appendChild(g); }
    if(r.plot && r.plot.lines && r.plot.vs && r.plot.vs.length === 2){ const g = E("button", "", "📈 Geraden zeichnen"); g.onclick = ()=>{ g.remove(); miniPlot(card, r); sfx("tap"); }; row.appendChild(g); }
    const id = M.topicFor(r);
    if(id){ const T = TOP(id); const b = E("button", "", "🎯 Ähnliche üben"); b.title = T.t; b.onclick = ()=>startSess({kind:"topic", ids:[id], title:T.t}); row.appendChild(b); }
    if(row.children.length) card.appendChild(row);
  };
  if(mode === "self"){
    const spec = M.selfSpec(r);
    if(spec){
      const S = SCAN.self || (SCAN.self = {input:"", done:false, fb:null, tries:0, hint:0});
      if(!S.done){
        body.appendChild(E("p", "small", "Rechne selbst und gib dein Ergebnis ein" + (spec.t === "set" ? " (mehrere Lösungen mit ; trennen)" : spec.t === "tuple" ? " (z. B. x = 2; y = 1)" : spec.t === "expr" ? " (als Term)" : "") + "."));
        const row = E("div", "ma-ansrow"), inp = mInput(spec.t === "set" ? "z. B. 2; −3" : spec.t === "tuple" ? "z. B. x = 2; y = 1" : spec.t === "ineq" ? "z. B. x < 3" : spec.t === "expr" ? "Term" : "Ergebnis", spec.t === "num" ? "num" : "");
        inp.value = S.input; inp.oninput = ()=>{ S.input = inp.value; };
        const go = E("button", "primary", "Prüfen");
        const doCheck = ()=>{
          const v = inp.value.trim(); if(!v) return anim(inp, "shake");
          let c; try{ c = M.check(spec, v); }catch(e){ c = {ok:false}; }
          S.tries++; S.fb = c;
          if(c.ok){ S.done = true; sfx("ok"); const g = gameXP("m_self", 4); saveXP(); if(g) givePts(g); bump("mOk"); confetti(); }
          else sfx("bad");
          drawRes();
        };
        go.onclick = doCheck; inp.onkeydown = e=>{ if(e.key === "Enter"){ e.preventDefault(); doCheck(); } };
        row.appendChild(inp); row.appendChild(go); body.appendChild(row);
        body.appendChild(keysEl(inp, {set:"set", tuple:"tuple", ineq:"ineq", expr:"x", num:"num", pf:"pf"}[spec.t] || "free"));
        if(S.fb && !S.fb.ok){ const f = E("div", "ma-fb " + (S.fb.part ? "part" : "bad")); f.appendChild(E("span", "e", S.fb.part ? "🤏" : "❌")); const t = E("div", "", S.fb.part ? "Fast!" : "Das stimmt noch nicht."); if(S.fb.msg) t.appendChild(E("small", "", S.fb.msg)); f.appendChild(t); body.appendChild(f); }
        // Tipps: Schritt für Schritt die Erklärungen
        const whys = [].concat(ARR(r.steps), ...ARR(r.secs).map(s=>s.steps)).filter(s=>s && s.why);
        if(S.hint) body.appendChild(stepsEl(whys.slice(0, S.hint).map(s=>({why:s.why})), {}));
        const a = E("div", "ma-acts");
        if(S.hint < whys.length){ const h = E("button", "", S.hint ? "💡 Nächster Tipp" : "💡 Tipp: Wie fange ich an?"); h.onclick = ()=>{ S.hint++; sfx("tap"); drawRes(); }; a.appendChild(h); }
        const sh = E("button", "", "🤷 Lösung zeigen"); sh.onclick = ()=>{ S.done = true; S.gave = true; drawRes(); }; a.appendChild(sh);
        body.appendChild(a);
        if(!S.fb) setTimeout(()=>{ try{ inp.focus({preventScroll:true}); }catch(e){} }, 60);
        return;
      }
      const f = E("div", "ma-fb " + (S.gave ? "bad" : "ok")); f.appendChild(E("span", "e", S.gave ? "📖" : "✅")); f.appendChild(E("div", "", S.gave ? "Hier ist der Lösungsweg:" : "Richtig gerechnet! So geht der Lösungsweg:")); body.appendChild(f);
    } else body.appendChild(E("p", "small", "Diese Aufgabe kann ich nicht automatisch prüfen – hier ist der Lösungsweg zum Vergleichen:"));
    body.appendChild(resultBody(r));
    const a = ansEl(); if(a) body.appendChild(a);
    extras(); return;
  }
  if(mode === "explain"){
    const hasSteps = (r.steps && r.steps.length) || (r.secs && r.secs.length);
    if(hasSteps) stepReveal(body, r, {hide:true, onEnd:()=>{}});
    const a = ansEl();
    if(a){
      const lk = E("button", "ma-lock", "🔒 Ergebnis anzeigen");
      lk.onclick = ()=>{ lk.replaceWith(a); anim(a, "ma-in"); sfx("flip"); };
      card.appendChild(lk);
    }
    extras(); return;
  }
  body.appendChild(resultBody(r));
  const a = ansEl(); if(a) card.appendChild(a);
  extras();
}
function errBox(msg, input){
  const d = E("div", "ma-err");
  d.appendChild(H("p", "", "<b>Das habe ich nicht verstanden.</b> " + esc(msg)));
  d.appendChild(H("ul", "ma-tips", ["Steht alles da? Ein Rechenzeichen zu viel oder zu wenig?", "Hochzahlen mit ^ schreiben: x^2", "Ist es eine Textaufgabe? Dann frag unten die KI – oder schreib die Rechnung selbst hin, z. B. „15 % von 80“."].map(x=>"<li>" + x + "</li>").join("")));
  if(input && /[a-zäöü]{4,}.*[a-zäöü]{4,}/i.test(input)){ const b = E("button", "", "🤖 KI um Hilfe fragen"); b.onclick = ()=>{ const k = $("maKI"); if(k){ k.open = true; k._set(input); k.scrollIntoView({behavior:"smooth"}); } }; d.appendChild(b); }
  return d;
}
// Fotos lesen
function ocrMathText(d, cands){
  const lines = ARR(d && d.lines);
  if(!lines.length) return String((d && d.text) || "");
  return lines.map(l=>{
    const ws = ARR(l.words);
    const syms = []; ws.forEach(w=>ARR(w.symbols).forEach(s=>s && s.bbox && syms.push(s)));
    if(!syms.length) return String(l.text || "").trim();
    const hs = re => syms.filter(s=>re.test(s.text)).map(s=>s.bbox.y1 - s.bbox.y0).sort((a, b)=>a - b);
    let full = hs(/^[0-9A-Zbdfhklt()]$/); if(full.length < 2) full = hs(/^[0-9A-Za-z(]$/);
    const med = full.length ? full[full.length >> 1] : 0;
    const bots = syms.filter(s=>/^[0-9a-fhik-oruvwxzA-Z]$/.test(s.text) && s.bbox.y1 - s.bbox.y0 >= med * .5).map(s=>s.bbox.y1).sort((a, b)=>a - b);
    const base = bots.length ? bots[bots.length >> 1] : 0;
    let out = "", prev = null, pb = null;
    ws.forEach(w=>{
      const ss = ARR(w.symbols).length ? w.symbols : [{text:w.text, bbox:w.bbox}];
      if(out && !(prev && prev.sup)) out += " ";
      ss.forEach(s=>{
        if(!s || !s.text) return;
        const b = s.bbox, h = b ? b.y1 - b.y0 : med, wd = b ? b.x1 - b.x0 : med;
        if(b && med && wd <= Math.max(2, med * .06) && !/^[1lI|!:;.,]$/.test(s.text)) return;   // Krümel
        // Geister-Zeichen: viel zu hohe Satzzeichen/Striche oder ein Zeichen, das fast ganz im vorigen steckt
        if(b && med && (/^[:;.,'"`]$/.test(s.text) && h > med * 1.05 || /^[-–—−]$/.test(s.text) && h > med * .6)) return;
        if(b && pb && !/^[0-9A-Za-z]$/.test(s.text) && pb.x1 - b.x0 > wd * .4) return;
        let t = s._fix || s.text, sup = false;
        const raised = !!(b && med && base && b.y1 < base - med * .3);
        const afterBase = !!(prev && /[0-9a-zA-Z)\]]$/.test(prev.t));
        if(afterBase && raised && h < med * .95 && !/^[A-Za-mo-z+\-−–—_~=·•:\/()\[\]{}<>.,;|!]$/.test(t)) sup = true;
        else if(afterBase && s.is_superscript && /^[0-9n]$/.test(t) && h < med * .85) sup = true;
        else if(afterBase && /^[²³]$/.test(t)) sup = true;
        if(sup){
          if(t === "²") t = "2"; else if(t === "³") t = "3";
          else if(!/^[0-9n]$/.test(t)){ if(cands) cands.push(s); t = "2"; }
        } else if(t === "_" || t === "~"){ t = "-";
        } else if(b && med && /^[-–—−.•·]$/.test(t)){
          const onBase = b.y1 > base - med * .15;
          if(t === "."){ if(base && !onBase && prev && /[0-9a-z)]$/i.test(prev.t)) t = "·"; }
          else if(wd < h * 1.8 && wd < med * .45) t = "·";
        }
        if(sup && !(prev && prev.sup)) out += "^";
        out += t; prev = {sup, t}; pb = b;
      });
      if(prev && prev.sup) prev = {sup:false, t:prev.t};
    });
    return out.replace(/\^(\d{2,})/g, (m, x)=>"^(" + x + ")").replace(/\^\(\s*(\d)\s*\)/g, "^$1");
  }).join("\n");
}
// unsicher gelesene Hochzahlen einzeln nachlesen (nur Ziffern, Einzelzeichen-Modus)
async function fixSup(w, img, data, cands){
  if(!cands.length || cands.length > 12) return false;
  let any = false;
  for(const s of cands){
    const b = s.bbox, pw = b.x1 - b.x0, ph = b.y1 - b.y0, pad = Math.round(Math.max(pw, ph) * .3);
    const left = Math.max(0, b.x0 - pad), top = Math.max(0, b.y0 - pad);
    try{
      const r = await w.recognize(img, {rotateRadians:data.rotateRadians || 0, rectangle:{left, top, width:Math.min(img.width - left, pw + 2 * pad), height:Math.min(img.height - top, ph + 2 * pad)}, tessedit_pageseg_mode:"10", tessedit_char_whitelist:"0123456789"});
      const t = String((r.data && r.data.text) || "").replace(/\s/g, "");
      if(/^\d$/.test(t)){ s._fix = t; any = true; }
    }catch(e){}
  }
  return any;
}
async function scanPhoto(file, U){
  if(ocrBusy){ toast("⏳", "Einen Moment", "Es wird gerade schon ein Foto gelesen."); return; }
  ocrBusy = true; U.btn.disabled = true;
  const cT = $("cropT"), cH = document.querySelector("#crop .crophint"), t0 = cT.textContent, h0 = cH ? cH.innerHTML : "", more = $("cropMore"), m0 = more.hidden;
  cT.textContent = "Rahmen um die Aufgabe ziehen";
  if(cH) cH.textContent = "Zieh die 4 Punkte eng um die Aufgabe(n) – ohne Bilder und Text drumherum klappt das Lesen am besten. Mehrere Stellen? Erst eine einrahmen, dann „＋ Bereich“.";
  more.hidden = true;
  let im = null, w = null;
  try{
    U.st("Öffne das Foto …");
    const wp = ocrWorker({ocr:"deu"}, m=>{ if(m.status === "recognizing text") U.st("Lese die Aufgabe … " + Math.round(m.progress * 100) + " %"); });
    wp.catch(()=>{});
    im = await loadImg(file, null);
    U.st("Rahme die Aufgabe ein …");
    let quads = await cropDialog(im, 0, 1, {});
    while(quads && quads.retake){ freeCanvas(im.src); im = null; im = await loadImg(quads.retake, null); quads = await cropDialog(im, 0, 1, {}); }
    if(!quads){ U.st("Abgebrochen. Du kannst jederzeit ein neues Foto machen."); return; }
    U.st("Lade Texterkennung … (beim ersten Mal dauert das etwas)");
    w = await wp;
    try{ await w.setParameters({tessedit_pageseg_mode:"6", preserve_interword_spaces:"1"}); }catch(e){}
    const texts = [];
    for(const q of quads){
      im.src.flat = true;
      const img = prepImage(im.src, q);
      const r = await w.recognize(img, {rotateAuto:true});
      let t = ""; try{ const cands = []; t = ocrMathText(r.data, cands); if(cands.length && await fixSup(w, img, r.data, cands)) t = ocrMathText(r.data); }catch(e){ t = String((r.data && r.data.text) || ""); }
      texts.push(t);
      freeCanvas(img);
    }
    const raw = texts.join("\n");
    const items = M.ocrFix(raw);
    if(!items.length){ U.st("⚠️ Auf dem Foto habe ich keine Aufgabe gefunden. Versuch es heller, gerader und enger eingerahmt – oder tippe die Aufgabe ein."); return; }
    SCAN.found = items;
    const math = items.filter(x=>!x.text);
    if(math.length === 1 && items.length === 1){
      U.ta.value = SCAN.text = math[0].t; U.pv._upd();
      U.st("✓ Gelesen! Prüf kurz, ob alles stimmt – Fotos werden nicht immer ganz genau gelesen.");
      SCAN.found = null; drawFound(); runSolve(math[0].t);
    } else {
      U.ta.value = SCAN.text = ""; U.pv._upd(); SCAN.res = null; drawRes();
      U.st("✓ " + items.length + (items.length === 1 ? " Aufgabe" : " Aufgaben") + " gefunden. Prüf sie kurz und tippe auf „Lösen“.");
      drawFound();
    }
    sfx("ok");
  }catch(e){
    U.st("⚠️ " + ((e && e.message) || "Das Foto konnte nicht gelesen werden."));
  }finally{
    if(im && im.src) freeCanvas(im.src);
    if(w) try{ await w.terminate(); }catch(e){}
    cT.textContent = t0; if(cH) cH.innerHTML = h0; more.hidden = m0;
    U.btn.disabled = false; ocrBusy = false;
  }
}
function drawFound(){
  const box = $("maFound"); if(!box) return;
  box.innerHTML = "";
  const F = SCAN.found; if(!F || !F.length) return;
  const p = E("div", "panel");
  const hd = E("div", "ma-rhead"); hd.appendChild(E("b", "", "📄 Vom Foto gelesen")); const x = E("button", "ghost", "✕"); x.style.marginLeft = "auto"; x.onclick = ()=>{ SCAN.found = null; drawFound(); }; hd.appendChild(x); p.appendChild(hd);
  p.appendChild(E("p", "small", "Stimmt alles? Du kannst jede Zeile noch verbessern."));
  const l = E("div", "ma-found");
  F.forEach((it, i)=>{
    if(it.text){
      const r = E("div", "ma-fi tx"); r.appendChild(E("p", "", "📝 " + it.t));
      const row = E("div", "ma-row"); const k = E("button", "", "🤖 KI erklären lassen"); k.onclick = ()=>{ const el = $("maKI"); if(el){ el.open = true; el._set(it.t); el.scrollIntoView({behavior:"smooth"}); } };
      let can = false; try{ const r0 = M.solve(it.t); can = !!(r0 && !r0.error && !r0.multi); }catch(e){}
      const tr = E("button", can ? "primary" : "", can ? "✅ Rechnen" : "Trotzdem rechnen"); tr.onclick = ()=>runSolve(it.t);
      row.appendChild(k); row.appendChild(tr); r.appendChild(row); l.appendChild(r); return;
    }
    const r = E("div", "ma-fi"), inp = E("input"); inp.type = "text"; inp.value = it.t; inp.spellcheck = false; inp.setAttribute("autocorrect", "off"); inp.setAttribute("autocapitalize", "off");
    inp.oninput = ()=>{ it.t = inp.value; };
    const b = E("button", "primary", "Lösen"); b.onclick = ()=>{ const ta = document.querySelector(".ma-scan .ma-ta"); if(ta){ ta.value = SCAN.text = inp.value; ta.dispatchEvent(new Event("input")); } runSolve(inp.value); };
    r.appendChild(inp); r.appendChild(b); l.appendChild(r);
  });
  p.appendChild(l);
  const ms0 = F.filter(x=>!x.text);
  if(ms0.length > 1){ const all = E("button", "wide", "Alle " + ms0.length + " lösen"); all.onclick = ()=>runSolve(ms0.map(x=>x.t).join("\n")); p.appendChild(all); }
  box.appendChild(p);
}
function kiPanel(){
  const d = E("details", "panel ma-alt ma-ki"); d.id = "maKI";
  d.appendChild(E("summary", "", "🤖 Textaufgabe? Lass sie dir von einer KI erklären"));
  d.appendChild(E("p", "small", "Schreib oder kopier die Aufgabe hier rein. Die App baut daraus eine Anfrage für ChatGPT oder Claude."));
  const ta = E("textarea", "ma-ta"); ta.placeholder = "z. B. Ein Fahrrad kostet 240 €. Es wird um 15 % billiger. Wie viel kostet es jetzt?"; ta.rows = 3; d.appendChild(ta);
  const q = E("textarea", "ma-ta"); q.readOnly = true; q.rows = 4; q.setAttribute("aria-label", "Anfrage für die KI");
  const gpt = E("a", "ubtn", "ChatGPT öffnen"), cl = E("a", "ubtn", "Claude öffnen");
  gpt.target = cl.target = "_blank"; gpt.rel = cl.rel = "noopener";
  const re = ()=>{
    const t = ta.value.trim();
    const how = MS.mode === "explain" ? "Erkläre mir Schritt für Schritt, wie ich die Aufgabe lösen kann, aber verrate mir das Ergebnis noch nicht. Stell mir Rückfragen, damit ich selbst draufkomme." : MS.mode === "self" ? "Gib mir nur Tipps, wie ich anfange. Ich rechne selbst und schicke dir dann mein Ergebnis zum Überprüfen." : "Erkläre mir die Lösung Schritt für Schritt, so dass ich sie verstehe, und nenne am Ende das Ergebnis.";
    q.value = "Ich bin Schüler/in und brauche Hilfe bei dieser Mathe-Aufgabe:\n\n" + (t || "…") + "\n\n" + how + " Bitte einfach und auf Deutsch erklären.";
    const enc = encodeURIComponent(q.value.slice(0, 6000));
    gpt.href = "https://chatgpt.com/?q=" + enc; cl.href = "https://claude.ai/new?q=" + enc;
  };
  ta.oninput = re; re();
  d._set = t=>{ ta.value = t; re(); };
  d.appendChild(q);
  const copy = async ()=>{ try{ await navigator.clipboard.writeText(q.value); toast("📋", "Anfrage kopiert", "Füge sie in ChatGPT oder Claude ein."); }catch(e){ q.focus(); q.select(); } };
  const cb = E("button", "primary wide", "📋 Anfrage kopieren"); cb.onclick = copy; d.appendChild(cb);
  const lk = E("div", "ukil"); [gpt, cl].forEach(a=>{ a.onclick = ()=>{ try{ navigator.clipboard.writeText(q.value); }catch(e){} }; lk.appendChild(a); }); d.appendChild(lk);
  return d;
}

/* ===== Graphen ===== */
const PCOL = ["--k1", "--k4", "--k3"];
function cssVar(n, fb){ try{ return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb; }catch(e){ return fb; } }
function niceStep(range, px){ const raw = range / Math.max(2, px / 60), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
// Zeichenfläche mit Verschieben/Zoomen; fns: [{f, col, name}], pts: [{x, y, t}]
function plotter(host, o){
  o = o || {};
  const wrap = E("div", "ma-plotw"), cv = document.createElement("canvas"), tip = E("div", "ma-ptip"); tip.hidden = true;
  wrap.appendChild(cv); wrap.appendChild(tip);
  const zz = E("div", "ma-pz");
  const V = Object.assign({cx:0, cy:0, sc:0}, o.view || {});
  const P = {fns:o.fns || [], pts:o.pts || [], area:o.area || null, mark:null};
  [["＋", 1.5], ["−", 1 / 1.5], ["⌂", 0]].forEach(([t, k])=>{ const b = E("button", "", t); b.setAttribute("aria-label", k ? (k > 1 ? "Hineinzoomen" : "Herauszoomen") : "Ansicht zurücksetzen"); b.onclick = e=>{ e.stopPropagation(); if(k) V.sc *= k; else Object.assign(V, o.view || {cx:0, cy:0}, {sc:0}); draw(); sfx("tap"); }; zz.appendChild(b); });
  wrap.appendChild(zz);
  host.appendChild(wrap);
  let W = 0, Hh = 0, dpr = 1;
  const size = ()=>{ W = wrap.clientWidth || 320; Hh = Math.round(Math.min(o.h || 330, W * .9)); dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = Hh * dpr; cv.style.height = Hh + "px"; if(!V.sc) V.sc = W / (o.span || 14); };
  const X = x => W / 2 + (x - V.cx) * V.sc, Y = y => Hh / 2 - (y - V.cy) * V.sc;
  const ix = px => V.cx + (px - W / 2) / V.sc, iy = py => V.cy - (py - Hh / 2) / V.sc;
  function draw(){
    if(!W) size();
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ink = cssVar("--ink", "#eee"), mute = cssVar("--mute", "#999"), line = cssVar("--line", "#333"), card = cssVar("--card", "#111");
    g.fillStyle = card; g.fillRect(0, 0, W, Hh);
    const x0 = ix(0), x1 = ix(W), y0 = iy(Hh), y1 = iy(0), st = niceStep(x1 - x0, W);
    g.lineWidth = 1; g.strokeStyle = line; g.beginPath();
    for(let x = Math.ceil(x0 / st) * st; x <= x1; x += st){ g.moveTo(Math.round(X(x)) + .5, 0); g.lineTo(Math.round(X(x)) + .5, Hh); }
    for(let y = Math.ceil(y0 / st) * st; y <= y1; y += st){ g.moveTo(0, Math.round(Y(y)) + .5); g.lineTo(W, Math.round(Y(y)) + .5); }
    g.stroke();
    // Achsen
    g.strokeStyle = mute; g.lineWidth = 1.4; g.beginPath();
    const ax = Math.min(Hh - 1, Math.max(1, Y(0))), ay = Math.min(W - 1, Math.max(1, X(0)));
    g.moveTo(0, ax); g.lineTo(W, ax); g.moveTo(ay, 0); g.lineTo(ay, Hh); g.stroke();
    g.fillStyle = mute; g.font = "11px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "top";
    const lab = v => nice(v, Math.max(0, -Math.floor(Math.log10(st)) + (st / Math.pow(10, Math.floor(Math.log10(st))) === 5 ? 0 : 0)));
    for(let x = Math.ceil(x0 / st) * st; x <= x1; x += st){ if(Math.abs(x) < st / 2) continue; g.fillText(lab(x), X(x), Math.min(Hh - 14, ax + 3)); }
    g.textAlign = "right"; g.textBaseline = "middle";
    for(let y = Math.ceil(y0 / st) * st; y <= y1; y += st){ if(Math.abs(y) < st / 2) continue; g.fillText(lab(y), Math.max(24, ay - 4), Y(y)); }
    g.textAlign = "left"; g.fillText("x", W - 10, ax - 8); g.fillText("y", ay + 5, 8);
    // Fläche unter dem Graphen
    if(P.area && P.fns[0]){
      const [a, b] = P.area, f = P.fns[0].f;
      g.fillStyle = cssVar(P.fns[0].col, "#6ea8ff") + "33"; g.beginPath(); g.moveTo(X(a), Y(0));
      for(let i = 0; i <= 120; i++){ const x = a + (b - a) * i / 120, y = f(x); if(isFinite(y)) g.lineTo(X(x), Y(y)); }
      g.lineTo(X(b), Y(0)); g.closePath(); g.fill();
    }
    // Graphen
    P.fns.forEach(F=>{
      if(!F || !F.f) return;
      g.strokeStyle = cssVar(F.col, "#6ea8ff"); g.lineWidth = 2.4; g.lineJoin = g.lineCap = "round"; g.beginPath();
      let pen = false, py = 0;
      for(let px = 0; px <= W; px += 1.5){
        const y = F.f(ix(px)), sy = Y(y);
        if(!isFinite(y) || Math.abs(sy) > 1e5){ pen = false; continue; }
        if(pen && Math.abs(sy - py) > Hh * 1.5){ pen = false; }
        if(pen) g.lineTo(px, sy); else g.moveTo(px, sy);
        pen = true; py = sy;
      }
      g.stroke();
    });
    // besondere Punkte
    P.pts.forEach(p=>{
      const sx = X(p.x), sy = Y(p.y); if(sx < -10 || sx > W + 10 || sy < -10 || sy > Hh + 10) return;
      g.fillStyle = card; g.strokeStyle = p.col ? cssVar(p.col, ink) : ink; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, 4.5, 0, 7); g.fill(); g.stroke();
      if(p.t){ g.fillStyle = ink; g.font = "600 11px system-ui,sans-serif"; g.textAlign = "left"; g.textBaseline = "bottom"; g.fillText(p.t, sx + 6, sy - 4); }
    });
    if(P.mark){ const m = P.mark; g.fillStyle = cssVar(m.col, ink); g.beginPath(); g.arc(X(m.x), Y(m.y), 5.5, 0, 7); g.fill(); }
  }
  // Bedienung: ziehen = verschieben, zwei Finger = zoomen, tippen = Wert anzeigen
  const ps = new Map(); let pinch = null, moved = false, down = null;
  cv.addEventListener("pointerdown", e=>{ cv.setPointerCapture(e.pointerId); ps.set(e.pointerId, {x:e.offsetX, y:e.offsetY}); moved = false; down = {x:e.offsetX, y:e.offsetY, t:Date.now()}; if(ps.size === 2){ const [a, b] = [...ps.values()]; pinch = {d:Math.hypot(a.x - b.x, a.y - b.y), sc:V.sc}; } });
  cv.addEventListener("pointermove", e=>{
    if(!ps.has(e.pointerId)) return;
    const p0 = ps.get(e.pointerId), p1 = {x:e.offsetX, y:e.offsetY};
    if(ps.size === 2 && pinch){ ps.set(e.pointerId, p1); const [a, b] = [...ps.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if(d > 10){ V.sc = Math.max(2, Math.min(4000, pinch.sc * d / pinch.d)); moved = true; draw(); } return; }
    if(Math.abs(p1.x - down.x) + Math.abs(p1.y - down.y) > 6) moved = true;
    if(moved){ V.cx -= (p1.x - p0.x) / V.sc; V.cy += (p1.y - p0.y) / V.sc; draw(); }
    ps.set(e.pointerId, p1);
  });
  const up = e=>{
    ps.delete(e.pointerId); if(ps.size < 2) pinch = null;
    if(!moved && down && Date.now() - down.t < 500 && P.fns.length){
      const x = ix(down.x); let best = null;
      P.fns.forEach(F=>{ if(!F || !F.f) return; const y = F.f(x); if(!isFinite(y)) return; const d = Math.abs(Y(y) - down.y); if(!best || d < best.d) best = {d, y, F}; });
      if(best){ P.mark = {x, y:best.y, col:best.F.col}; tip.hidden = false; tip.textContent = best.F.name + "(" + nice(x, 2) + ") = " + nice(best.y, 3); draw(); }
    }
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e=>{ e.preventDefault(); V.sc = Math.max(2, Math.min(4000, V.sc * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); draw(); }, {passive:false});
  requestAnimationFrame(()=>{ size(); draw(); });
  const api = {draw, set(o2){ Object.assign(P, o2); P.mark = null; tip.hidden = true; draw(); }, view:V, range:()=>[ix(0), ix(W)]};
  return api;
}
// kleiner Graph unter einem Ergebnis
function miniPlot(card, r){
  const box = E("div"); card.appendChild(box);
  const fns = [], pts = [], P = r.plot; let view = {cx:0, cy:0};
  if(P.f){
    const v = P.v || "x";
    if(P.L !== undefined && P.R !== undefined && !/^0$/.test(String(P.R).trim())){
      // Gleichung: linke und rechte Seite als zwei Graphen – die Schnittstellen sind die Lösungen
      try{ const a = M.compileFn(P.L, v), b = M.compileFn(P.R, v); fns.push({f:a.f, col:"--k1", name:"links"}, {f:b.f, col:"--k4", name:"rechts"});
        let sp = []; try{ sp = M.specialPts(x=>a.f(x) - b.f(x), -15, 15).filter(p=>p.t === "N"); }catch(e){}
        sp.forEach(p=>pts.push({x:p.x, y:a.f(p.x), t:v + " = " + nice(p.x, 2)}));
        if(sp.length && sp.every(p=>Math.abs(p.x) > 5)) view = {cx:sp[0].x, cy:a.f(sp[0].x)};
      }catch(e){}
    } else {
      try{ const c = M.compileFn(P.L !== undefined ? P.L : P.f, v); fns.push({f:c.f, col:"--k1", name:"f"}); }catch(e){}
      if(P.d){ try{ const d = M.compileFn(P.d, v); fns.push({f:d.f, col:"--k4", name:"f′"}); }catch(e){} }
      if(fns[0]){
        let sp = []; try{ sp = M.specialPts(fns[0].f, -12, 12); }catch(e){}
        sp.forEach(p=>pts.push({x:p.x, y:p.y, t:p.t === "N" ? "" : p.t, col:"--k1"}));
        const ext = sp.filter(p=>p.t !== "N");
        const sx = P.S ? numV(P.S[0]) : NaN, sy = P.S ? numV(P.S[1]) : NaN;
        if(isFinite(sx) && isFinite(sy)) view = {cx:sx, cy:sy};
        else if(ext.length) view = {cx:ext.reduce((s, p)=>s + p.x, 0) / ext.length, cy:ext.reduce((s, p)=>s + p.y, 0) / ext.length};
        if(Math.abs(view.cx) < 3 && Math.abs(view.cy) < 3) view = {cx:0, cy:0};
        if(P.area) view = {cx:(P.area[0] + P.area[1]) / 2, cy:0};
      }
    }
  } else if(P.lines && P.vs && P.vs.length === 2){
    const [a, b] = P.vs;
    P.lines.forEach((ln, i)=>{ const f = lineFn(ln, a, b); if(f) fns.push({f, col:PCOL[i % 3], name:["I", "II", "III"][i]}); });
    if(P.pt){ const x = P.pt[0], y = P.pt[1]; if(isFinite(x) && isFinite(y)){ pts.push({x, y, t:"(" + nice(x, 2) + " | " + nice(y, 2) + ")"}); if(Math.abs(x) > 4 || Math.abs(y) > 4) view = {cx:x, cy:y}; } }
  }
  if(!fns.length){ box.appendChild(E("p", "small", "Dazu kann ich keinen Graphen zeichnen.")); return; }
  plotter(box, {fns, pts, view, area:P.area, h:280});
  box.appendChild(E("p", "small", (P.lines ? "Jede Gleichung ist eine Gerade – der Schnittpunkt ist die Lösung. " : fns.length > 1 ? "Blau: f, Rosa: f′ (die Ableitung). " : "") + "Ziehen verschiebt, zwei Finger zoomen, Antippen zeigt den Wert."));
}
function numV(q){ if(q == null) return NaN; if(typeof q === "number") return q; if(q.f !== undefined) return q.f; if(q.n !== undefined && q.d) return q.n / q.d; return NaN; }
// Gerade a·x + b·y = c → x ↦ y (aus zwei Auswertungen, die Gleichung ist linear)
function lineFn(ln, a, b){
  let L, R; try{ L = M.parse(ln.L), R = M.parse(ln.R); }catch(e){ return null; }
  const g = (x, y)=>{ const env = {$rad:true}; env[a] = {f:x}; env[b] = {f:y}; return M.evalN(L, env) - M.evalN(R, env); };
  return x=>{ const g0 = g(x, 0), g1 = g(x, 1), k = g1 - g0; if(!isFinite(k) || Math.abs(k) < 1e-12) return NaN; return -g0 / k; };
}

/* ===== Werkzeuge ===== */
function viewTools(box){
  box.appendChild(E("h2", "", "🧰 Werkzeuge"));
  chips(box, [["plot", "📈 Funktionsplotter"], ["form", "📚 Formelsammlung"], ["unit", "📏 Einheiten"]], MS.tool, v=>{ MS.tool = v; saveMS(); body.innerHTML = ""; draw(); });
  const body = E("div"); box.appendChild(body);
  const draw = ()=>{ if(MS.tool === "form") toolForm(body); else if(MS.tool === "unit") toolUnit(body); else toolPlot(body); };
  draw();
}
function toolPlot(body){
  body.appendChild(E("p", "small", "Gib bis zu drei Funktionen ein. Die App zeichnet sie und findet Nullstellen, Hoch-, Tief- und Schnittpunkte."));
  const names = ["f", "g", "h"], errs = [], comp = [null, null, null];
  const ins = [];
  names.forEach((n, i)=>{
    const r = E("div", "ma-fx"), dot = E("span", "dot"); dot.style.background = cssVar(PCOL[i], "#6ea8ff");
    r.appendChild(dot); r.appendChild(E("b", "", n + "(x) ="));
    const inp = E("input"); inp.type = "text"; inp.value = MS.plot[i]; inp.placeholder = i ? "(leer lassen)" : "z. B. x^2 − 2"; inp.spellcheck = false; inp.setAttribute("autocorrect", "off"); inp.setAttribute("autocapitalize", "off"); inp.setAttribute("aria-label", n + " von x");
    r.appendChild(inp); body.appendChild(r);
    const er = E("div", "ma-fxe"); er.hidden = true; body.appendChild(er); errs.push(er); ins.push(inp);
  });
  body.appendChild(keysEl({get value(){ return last.value; }, set value(v){ last.value = v; }, get selectionStart(){ return last.selectionStart; }, get selectionEnd(){ return last.selectionEnd; }, setSelectionRange(a, b){ last.setSelectionRange(a, b); }, dispatchEvent(e){ last.dispatchEvent(e); }}, "x"));
  let last = ins[0]; ins.forEach(i=>i.addEventListener("focus", ()=>{ last = i; }));
  const host = E("div"); body.appendChild(host);
  const pl = plotter(host, {fns:[], pts:[], span:14});
  const info = E("div", "panel"); body.appendChild(info);
  const tblP = E("details", "panel ma-alt"); tblP.appendChild(E("summary", "", "📋 Wertetabelle")); body.appendChild(tblP);
  const tctl = E("div", "ma-row"), tA = E("input"), tB = E("input"), tS = E("input");
  [[tA, "von", "−3"], [tB, "bis", "3"], [tS, "Schritt", "1"]].forEach(([el, l, v])=>{ el.type = "text"; el.inputMode = "decimal"; el.value = v; el.setAttribute("aria-label", l); el.placeholder = l; el.style.flex = "1"; el.style.minWidth = "0"; tctl.appendChild(el); });
  tblP.appendChild(tctl); const tw = E("div", "ma-tblw"); tblP.appendChild(tw);
  const num = s => { const v = parseFloat(String(s).replace(",", ".").replace("−", "-")); return isFinite(v) ? v : NaN; };
  const table = ()=>{
    tw.innerHTML = "";
    const a = num(tA.value), b = num(tB.value), s = Math.abs(num(tS.value));
    if(!isFinite(a) || !isFinite(b) || !s || (b - a) / s > 60){ tw.appendChild(E("p", "small", "Bitte Start, Ende und Schritt angeben (höchstens 60 Werte).")); return; }
    const t = E("table", "ma-tbl"), hr = E("tr"); hr.appendChild(E("th", "", "x")); t.appendChild(hr);
    const xs = []; for(let x = Math.min(a, b); x <= Math.max(a, b) + 1e-9; x += s) xs.push(Math.round(x * 1e9) / 1e9);
    xs.forEach(x=>hr.appendChild(E("th", "", nice(x, 3))));
    comp.forEach((c, i)=>{ if(!c) return; const tr = E("tr"); tr.appendChild(E("td", "", names[i] + "(x)")); xs.forEach(x=>tr.appendChild(E("td", "", nice(c.f(x), 3)))); t.appendChild(tr); });
    tw.appendChild(t);
  };
  [tA, tB, tS].forEach(el=>el.oninput = table);
  let tm = 0;
  const upd = ()=>{
    const fns = [], pts = [];
    ins.forEach((inp, i)=>{
      MS.plot[i] = inp.value; comp[i] = null; errs[i].hidden = true;
      if(!inp.value.trim()) return;
      try{ comp[i] = M.compileFn(inp.value); fns.push({f:comp[i].f, col:PCOL[i], name:names[i]}); }
      catch(e){ errs[i].hidden = false; errs[i].textContent = "⚠️ " + (e.message || "Das kann ich nicht lesen."); }
    });
    saveMS();
    const [lo, hi] = pl.range();
    info.innerHTML = "";
    info.appendChild(E("b", "", "Besondere Punkte im Bild"));
    const ul = E("ul", "ma-pts"); let any = false;
    comp.forEach((c, i)=>{
      if(!c) return;
      let sp = []; try{ sp = M.specialPts(c.f, lo, hi); }catch(e){}
      sp.forEach(p=>pts.push({x:p.x, y:p.y, t:p.t === "N" ? "" : p.t, col:PCOL[i]}));
      const ns = sp.filter(p=>p.t === "N"), ex = sp.filter(p=>p.t !== "N");
      const li = E("li"); li.innerHTML = "<b>" + names[i] + "</b>: " + (ns.length ? "Nullstellen " + ns.map(p=>nice(p.x, 3)).join("; ") : "keine Nullstelle im Bild") + (ex.length ? " · " + ex.map(p=>(p.t === "H" ? "Hochpunkt" : "Tiefpunkt") + " (" + nice(p.x, 2) + " | " + nice(p.y, 2) + ")").join(", ") : "") + " · y-Achse bei " + nice(c.f(0), 3);
      ul.appendChild(li); any = true;
    });
    // Schnittpunkte
    for(let i = 0; i < 3; i++) for(let j = i + 1; j < 3; j++){
      if(!comp[i] || !comp[j]) continue;
      const fi = comp[i].f, fj = comp[j].f;
      let sp = []; try{ sp = M.specialPts(x=>fi(x) - fj(x), lo, hi).filter(p=>p.t === "N"); }catch(e){}
      sp.forEach(p=>pts.push({x:p.x, y:fi(p.x), t:"S"}));
      const li = E("li"); li.innerHTML = "<b>" + names[i] + " ∩ " + names[j] + "</b>: " + (sp.length ? sp.map(p=>"(" + nice(p.x, 2) + " | " + nice(fi(p.x), 2) + ")").join(", ") : "kein Schnittpunkt im Bild");
      ul.appendChild(li);
    }
    if(!any) ul.appendChild(E("li", "", "Gib oben eine Funktion ein."));
    info.appendChild(ul);
    info.appendChild(E("p", "small", "Ziehen verschiebt, zwei Finger (oder ＋/−) zoomen, Antippen zeigt den Funktionswert. Winkelfunktionen rechnen hier im Bogenmaß."));
    pl.set({fns, pts});
    table();
  };
  ins.forEach(inp=>inp.addEventListener("input", ()=>{ clearTimeout(tm); tm = setTimeout(upd, 250); }));
  requestAnimationFrame(upd);
  // nach dem Verschieben die Punkte neu suchen
  let lastR = "";
  const tick = setInterval(()=>{ if(!body.isConnected){ clearInterval(tick); return; } const r = pl.range().map(x=>x.toFixed(2)).join(); if(r !== lastR){ lastR = r; upd(); } }, 700);
}
function formGroup(g, open){
  const d = E("details", "ma-fg"); if(open) d.open = true;
  d.appendChild(E("summary", "", g.h));
  g.f.forEach(([n, f])=>{
    const r = E("div", "ma-fm"); r.appendChild(E("small", "", n));
    r.appendChild(H("div", "mx", f.split(" ; ").map(x=>mh(x)).join("<span class=\"mrel\">;</span>")));
    d.appendChild(r);
  });
  return d;
}
function toolForm(body){
  const sr = E("input"); sr.type = "search"; sr.placeholder = "🔎 Formel suchen, z. B. Kreis, pq, Ableitung"; sr.setAttribute("aria-label", "Formel suchen"); body.appendChild(sr);
  const l = E("div"); l.style.marginTop = "10px"; body.appendChild(l);
  const draw = ()=>{
    l.innerHTML = ""; const q = sr.value.trim().toLowerCase();
    let n = 0;
    M.FORMULAS.forEach(g=>{
      const fs = q ? g.f.filter(([a, b])=>(g.h + " " + a + " " + b).toLowerCase().includes(q)) : g.f;
      if(!fs.length) return; n++;
      l.appendChild(formGroup({h:g.h, f:fs}, !!q));
    });
    if(!n) l.appendChild(E("p", "ma-empty", "Keine Formel gefunden."));
  };
  sr.oninput = draw; draw();
}
const UNITS = [["Länge", ["mm", "cm", "dm", "m", "km"]], ["Fläche", ["mm²", "cm²", "dm²", "m²", "a", "ha", "km²"]], ["Volumen", ["mm³", "cm³", "ml", "dm³", "l", "m³"]], ["Masse", ["mg", "g", "kg", "t"]], ["Zeit", ["s", "min", "h", "d"]], ["Tempo", ["m/s", "km/h"]]];
function toolUnit(body){
  let cat = MS.ucat && UNITS.find(u=>u[0] === MS.ucat) ? MS.ucat : "Länge";
  const p = E("div", "panel");
  chips(p, UNITS.map(u=>[u[0], u[0]]), cat, v=>{ cat = v; MS.ucat = v; saveMS(); fill(); });
  const g = E("div", "ma-unit");
  const val = E("input"); val.type = "text"; val.inputMode = "decimal"; val.placeholder = "Zahl, z. B. 2,5"; val.value = MS.uval || "1"; val.setAttribute("aria-label", "Wert");
  const a = E("select"), b = E("select"); a.setAttribute("aria-label", "von"); b.setAttribute("aria-label", "nach");
  g.appendChild(val); g.appendChild(a); g.appendChild(b); p.appendChild(g);
  const sw = E("button", "wide", "⇅ Tauschen"); sw.style.marginTop = "8px"; p.appendChild(sw);
  body.appendChild(p);
  const out = E("div"); body.appendChild(out);
  const fill = ()=>{
    const us = UNITS.find(u=>u[0] === cat)[1];
    [a, b].forEach((s, i)=>{ s.innerHTML = ""; us.forEach(u=>{ const o = E("option", "", u); o.value = u; s.appendChild(o); }); s.value = us[Math.min(us.length - 1, i ? 2 : 1)]; });
    calc();
  };
  const calc = ()=>{
    out.innerHTML = ""; MS.uval = val.value; saveMS();
    const v = val.value.trim(); if(!v) return;
    let r; try{ r = M.solve(v + " " + a.value + " in " + b.value); }catch(e){ r = {error:e.message}; }
    if(r.error || !r.steps){ out.appendChild(E("p", "ma-err", r.error || "Das kann ich nicht umrechnen.")); return; }
    const c = E("div", "ma-task");
    c.appendChild(H("div", "ma-ans", "<span>Ergebnis</span>" + esc(r.answer)));
    c.appendChild(resultBody(r));
    out.appendChild(c);
  };
  [val, a, b].forEach(el=>{ el.oninput = calc; el.onchange = calc; });
  sw.onclick = ()=>{ const t = a.value; a.value = b.value; b.value = t; calc(); sfx("tap"); };
  fill();
}

return {show:showView, state:()=>ms(), rerender, _ocrMathText:ocrMathText, _s:()=>({SESS, BLZ, SCAN})};
})(MATHE);
if(typeof module !== "undefined" && module.exports) module.exports = MATHE;
