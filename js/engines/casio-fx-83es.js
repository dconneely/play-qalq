/*
 * Casio fx-83ES (Natural Display) - logic emulation.
 *
 * References: Casio fx-82ES / fx-83ES / fx-85ES / fx-300ES / fx-350ES
 * User's Guide (RCA502136-001V01) and the front photograph on Wikimedia
 * Commons (Multicherry, CC BY-SA 4.0).
 *
 * The display is modelled as the real 96 x 31 dot LCD.  Input is edited
 * in a token tree so fractions, roots, powers and log bases can be shown
 * naturally and navigated with the REPLAY key.  Results are worked in
 * 15-digit floating point, rounded to 10 digits for display, with exact
 * rational / pi / square-root forms where they are supported.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else {
    root.QalqEngines = root.QalqEngines || {};
    root.QalqEngines.CasioFx83ES = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PI = 3.14159265358979323846;
  var E = Math.E;
  var MAX_DEN = 1000000000;

  function CalcError(msg) { this.message = msg || 'Math ERROR'; }
  function err(msg) { throw new CalcError(msg); }

  /* ================================================================== */
  /* Exact-value algebra: rational linear combinations of 1, pi and √n  */
  /* ================================================================== */

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }
  function rat(n, d) {
    if (d === 0) return null;
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  function rAdd(a, b) { return rat(a.n * b.d + b.n * a.d, a.d * b.d); }
  function rMul(a, b) { return rat(a.n * b.n, a.d * b.d); }
  function rDiv(a, b) { return b.n === 0 ? null : rat(a.n * b.d, a.d * b.n); }
  function squareFree(n) {
    // n positive integer -> {k, r} with n = k^2 r, r square-free
    if (!Number.isFinite(n) || n <= 0 || Math.abs(n) > 1e12) return null;
    n = Math.round(n);
    var k = 1, r = n;
    for (var p = 2; p * p <= r; p++) {
      while (r % (p * p) === 0) { r /= p * p; k *= p; }
    }
    return { k: k, r: r };
  }

  function exactZero() { return { terms: {}, decimal: false }; }
  function exactRatTerm(n, d, decimal) {
    var q = rat(n, d);
    if (!q) return null;
    var ex = { terms: {}, decimal: !!decimal };
    if (q.n !== 0) ex.terms['1'] = q;
    return ex;
  }
  function exactPi(decimal) {
    return { terms: { pi: { n: 1, d: 1 } }, decimal: !!decimal };
  }
  function exactFromLiteral(s) {
    s = s || '0';
    var neg = false;
    if (s.charAt(0) === '-') { neg = true; s = s.slice(1); }
    var hasDot = s.indexOf('.') >= 0;
    var digits = s.replace('.', '');
    var fracLen = hasDot ? (s.split('.')[1] || '').length : 0;
    digits = digits.replace(/^0+(?=\d)/, '') || '0';
    if (digits.length > 14) return null;
    var n = Number(digits);
    if (!Number.isFinite(n)) return null;
    var d = Math.pow(10, fracLen);
    if (neg) n = -n;
    return exactRatTerm(n, d, hasDot && fracLen > 0);
  }
  function exactCopy(ex) {
    if (!ex) return null;
    var t = {};
    for (var k in ex.terms) if (Object.prototype.hasOwnProperty.call(ex.terms, k)) t[k] = { n: ex.terms[k].n, d: ex.terms[k].d };
    return { terms: t, decimal: ex.decimal };
  }
  function exactClean(ex) {
    if (!ex) return null;
    var out = { terms: {}, decimal: !!ex.decimal };
    var count = 0;
    for (var k in ex.terms) {
      if (!Object.prototype.hasOwnProperty.call(ex.terms, k)) continue;
      var q = ex.terms[k];
      if (!q || q.n === 0) continue;
      if (Math.abs(q.n) > MAX_DEN || q.d > MAX_DEN) return null;
      out.terms[k] = { n: q.n, d: q.d };
      count++;
      if (count > 4) return null;
    }
    return out;
  }
  function exactAddSub(a, b, sign) {
    if (!a || !b) return null;
    var out = exactCopy(a);
    out.decimal = !!(a.decimal || b.decimal);
    for (var k in b.terms) {
      if (!Object.prototype.hasOwnProperty.call(b.terms, k)) continue;
      var qb = b.terms[k];
      if (sign < 0) qb = { n: -qb.n, d: qb.d };
      var qa = out.terms[k] || { n: 0, d: 1 };
      var sum = rAdd(qa, qb);
      if (!sum || sum.n === 0) delete out.terms[k];
      else out.terms[k] = sum;
    }
    return exactClean(out);
  }
  function exactNeg(a) {
    if (!a) return null;
    var out = exactCopy(a);
    for (var k in out.terms) out.terms[k].n = -out.terms[k].n;
    return out;
  }
  function onlyKey(ex) { var keys = Object.keys(ex.terms); return keys.length === 1 ? keys[0] : null; }
  function sqrtKeyCoeff(n, d) {
    // sqrt(n/d) = (k/d) sqrt(r) after rationalising: sqrt(n*d)/d
    if (n < 0) return null;
    if (n === 0) return { k: 0, r: 1 };
    var nn = n * d;
    if (nn > 1e12) return null;
    var sf = squareFree(nn);
    if (!sf) return null;
    return { k: sf.k, d: d, r: sf.r };
  }
  function exactSqrt(ex) {
    if (!ex) return null;
    var k = onlyKey(ex);
    if (k !== '1' || ex.decimal) return null;
    var q = ex.terms['1'];
    if (q.n < 0) return null;
    if (q.n === 0) return exactZero();
    var res = sqrtKeyCoeff(q.n, q.d);
    if (!res) return null;
    if (res.r === 1) return exactRatTerm(res.k, res.d, false);
    return exactClean({ terms: { ['sqrt' + res.r]: rat(res.k, res.d) }, decimal: false });
  }
  function exactMul(a, b) {
    if (!a || !b) return null;
    var out = { terms: {}, decimal: !!(a.decimal || b.decimal) };
    var keysA = Object.keys(a.terms), keysB = Object.keys(b.terms);
    if (keysA.length === 0 || keysB.length === 0) return exactZero();
    function mulTerm(ka, qa, kb, qb) {
      var q = rMul(qa, qb);
      if (!q) return null;
      if (ka === '1') return [[kb, q]];
      if (kb === '1') return [[ka, q]];
      if (ka === 'pi' && kb === 'pi') return null;
      if (ka === 'pi' || kb === 'pi') return null;
      if (ka.indexOf('sqrt') === 0 && kb.indexOf('sqrt') === 0) {
        var ra = Number(ka.slice(4)), rb = Number(kb.slice(4));
        var sf = squareFree(ra * rb);
        if (!sf) return null;
        if (sf.r === 1) return [['1', rMul(q, { n: sf.k, d: 1 })]];
        return [['sqrt' + sf.r, rMul(q, { n: sf.k, d: 1 })]];
      }
      return null;
    }
    if (keysA.length === 1 && keysB.length === 1) {
      var ka = keysA[0], kb = keysB[0];
      var res = mulTerm(ka, a.terms[ka], kb, b.terms[kb]);
      if (!res) return null;
      for (var i = 0; i < res.length; i++) out.terms[res[i][0]] = res[i][1];
      return exactClean(out);
    }
    // Distribution: allow one side to be a single rational scalar.
    if (keysA.length === 1 && keysA[0] === '1' && !a.terms['1']) return exactZero();
    if (keysB.length === 1 && keysB[0] === '1') {
      var sc = b.terms['1'];
      for (var j = 0; j < keysA.length; j++) out.terms[keysA[j]] = rMul(a.terms[keysA[j]], sc);
      return exactClean(out);
    }
    if (keysA.length === 1 && keysA[0] === '1') {
      var sc2 = a.terms['1'];
      for (var l = 0; l < keysB.length; l++) out.terms[keysB[l]] = rMul(b.terms[keysB[l]], sc2);
      return exactClean(out);
    }
    return null;
  }
  function exactDiv(a, b) {
    if (!a || !b) return null;
    var kb = onlyKey(b);
    if (!kb) return null;
    var qb = b.terms[kb];
    if (qb.n === 0) return null;
    var out = { terms: {}, decimal: !!(a.decimal || b.decimal) };
    if (kb === '1') {
      for (var k in a.terms) {
        var q = rDiv(a.terms[k], qb);
        if (!q) return null;
        out.terms[k] = q;
      }
      return exactClean(out);
    }
    if (kb === 'pi') {
      // only pi/pi -> rational allowed
      if (onlyKey(a) === 'pi') {
        var q2 = rDiv(a.terms['pi'], qb);
        if (!q2) return null;
        if (q2.n !== 0) out.terms['1'] = q2;
        return exactClean(out);
      }
      return null;
    }
    if (kb.indexOf('sqrt') === 0) {
      // Rationalise a single-term numerator: (A)/(C√r) = A√r/(C r)
      var ka = onlyKey(a);
      if (!ka) return null;
      var ra = Number(kb.slice(4));
      var qa = a.terms[ka];
      if (ka === '1') {
        // (n/d) / (c√r) = n√r / (d c r)
        out.terms['sqrt' + ra] = rat(qa.n, qa.d * qb.n * ra);
        return exactClean(out);
      }
      if (ka.indexOf('sqrt') === 0) {
        var rb = Number(ka.slice(4));
        var sf = squareFree(rb * ra);
        if (!sf) return null;
        var coef = rat(qa.n * sf.k, qa.d * qb.n * ra);
        if (sf.r === 1) out.terms['1'] = coef;
        else out.terms['sqrt' + sf.r] = coef;
        return exactClean(out);
      }
      return null;
    }
    return null;
  }
  function exactPowInt(a, n) {
    if (!a || !Number.isInteger(n)) return null;
    if (n === 0) return exactRatTerm(1, 1, false);
    if (n < 0) return exactDiv(exactRatTerm(1, 1, false), exactPowInt(a, -n));
    if (n > 12) return null;
    var res = exactRatTerm(1, 1, a.decimal);
    for (var i = 0; i < n; i++) {
      res = exactMul(res, a);
      if (!res) return null;
    }
    return res;
  }
  function exactAbs(a) {
    if (!a) return null;
    var out = exactCopy(a);
    for (var k in out.terms) out.terms[k].n = Math.abs(out.terms[k].n);
    return exactClean(out);
  }
  function exactToNumber(a) {
    var s = 0;
    for (var k in a.terms) {
      var q = a.terms[k], v = q.n / q.d;
      if (k === 'pi') s += v * PI;
      else if (k.indexOf('sqrt') === 0) s += v * Math.sqrt(Number(k.slice(4)));
      else s += v;
    }
    return s;
  }
  /* ================================================================== */
  /* Display/exact info helpers                                          */
  /* ================================================================== */

  function digitsLen(n) { return String(Math.abs(n)).length; }

  function fractionInfo(ex, mixed) {
    var q = ex.terms['1'];
    if (!q || q.d === 1) return null;
    var n = q.n, d = q.d;
    var neg = n < 0;
    var an = Math.abs(n);
    // Total digits of numerator and denominator + separator <= 10.
    if (digitsLen(n) + digitsLen(d) + 1 > 10) return null;
    if (mixed && an > d) {
      var whole = Math.floor(an / d);
      var rem = an % d;
      if (rem === 0) return null;
      if (digitsLen(whole) + digitsLen(rem) + digitsLen(d) + 2 > 10) return null;
      return { kind: 'mixed', sign: neg, whole: whole, n: rem, d: d };
    }
    return { kind: 'fraction', sign: neg, n: an, d: d };
  }

  function buildExactInfo(ex, mixed) {
    if (!ex) return null;
    ex = exactClean(ex);
    if (!ex) return null;
    var keys = Object.keys(ex.terms);
    if (keys.length === 0) return null;
    if (keys.length === 1) {
      var key = keys[0], q = ex.terms[key];
      if (key === '1') return fractionInfo(ex, mixed);
      if (key === 'pi') {
        if (q.n === 0) return null;
        var neg = q.n < 0, an = Math.abs(q.n);
        if (digitsLen(an) + digitsLen(q.d) + 1 > 10) return null;
        if (q.d === 1) return { kind: 'pi', sign: neg, n: an, d: 1 };
        return { kind: 'piFrac', sign: neg, n: an, d: q.d };
      }
      if (key.indexOf('sqrt') === 0) {
        var r = Number(key.slice(4));
        if (q.n === 0) return null;
        var neg2 = q.n < 0, an2 = Math.abs(q.n);
        if (digitsLen(an2) + digitsLen(q.d) + digitsLen(r) + 1 > 10) return null;
        return { kind: 'sqrt', sign: neg2, n: an2, d: q.d, r: r };
      }
      return null;
    }
    // Two terms: integer + sqrt, or two square roots.  Coefficients must be
    // integers so the result can be shown as a compact √ form.
    if (keys.length === 2) {
      var parts = [];
      var hasRadical = false;
      for (var i = 0; i < keys.length; i++) {
        var k2 = keys[i], q2 = ex.terms[k2];
        if (q2.d !== 1) return null;
        if (k2 === '1') parts.push({ kind: 'int', value: q2.n });
        else if (k2.indexOf('sqrt') === 0) { parts.push({ kind: 'sqrtTerm', value: q2.n, r: Number(k2.slice(4)) }); hasRadical = true; }
        else return null;
      }
      if (!hasRadical) return null;
      return { kind: 'sum', parts: parts };
    }
    return null;
  }

  /* ================================================================== */
  /* Rounding and decimal formatting                                     */
  /* ================================================================== */

  function roundHalfUp(x, decimals) {
    if (!isFinite(x)) return x;
    var f = Math.pow(10, decimals);
    var r = Math.round(Math.abs(x) * f + 1e-9) / f;
    return x < 0 ? -r : r;
  }
  function roundSignificant(x, sig) {
    if (x === 0) return 0;
    return Number(x.toPrecision(Math.max(1, Math.min(15, sig))));
  }
  function cleanZeros(s) {
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }
  function fmtSciNumberExp(x, sig) {
    // returns {mant, exp} with mantissa text using sig digits (trimmed)
    var absX = Math.abs(x);
    var e = Math.floor(Math.log10(absX));
    var m = absX / Math.pow(10, e);
    if (Number(m.toPrecision(sig)) >= 10) { m /= 10; e += 1; }
    var ms = cleanZeros(Number(m.toPrecision(sig)).toString());
    while (ms.length < 0) ms += '0';
    return { mant: ms, exp: e };
  }
  function decimalDisplayInfo(v, settings) {
    var type = settings.type, tab = settings.tab;
    if (!isFinite(v)) err('Math ERROR');
    if (type === 'FIX') {
      var s = roundHalfUp(v, Math.min(9, tab)).toFixed(Math.min(9, tab));
      if (Number(s) === 0) s = s.replace('-', '');
      return { kind: 'decimal', text: s, roundedValue: Number(s) };
    }
    if (type === 'SCI') {
      if (v === 0) return { kind: 'decimal', text: '0', roundedValue: 0 };
      var sig = tab === 0 ? 10 : tab;
      var sc = fmtSciNumberExp(v, sig + 1 > 10 ? 10 : sig + 1);
      var negs = v < 0 ? '-' : '';
      return { kind: 'sci', sign: v < 0, mant: sc.mant, exp: sc.exp, text: negs + sc.mant + '×10^' + sc.exp };
    }
    var norm = settings.norm;
    var absX = Math.abs(v);
    if (v === 0) return { kind: 'decimal', text: '0', roundedValue: 0 };
    var lower = norm === 2 ? 1e-9 : 1e-2;
    if (absX < lower || absX >= 1e10) {
      var sc2 = fmtSciNumberExp(v, 10);
      return { kind: 'sci', sign: v < 0, mant: sc2.mant, exp: sc2.exp, text: (v < 0 ? '-' : '') + sc2.mant + '×10^' + sc2.exp };
    }
    // 10 significant digits, trailing zeros trimmed
    var rounded = Number(absX.toPrecision(10));
    var str = cleanZeros(String(rounded));
    if (str.indexOf('e') >= 0) {
      var sc3 = fmtSciNumberExp(v, 10);
      return { kind: 'sci', sign: v < 0, mant: sc3.mant, exp: sc3.exp, text: (v < 0 ? '-' : '') + sc3.mant + '×10^' + sc3.exp };
    }
    return { kind: 'decimal', text: (v < 0 ? '-' : '') + str, roundedValue: Number((v < 0 ? '-' : '') + str) };
  }

  /* ================================================================== */
  /* Expression containers and tokens                                    */
  /* ================================================================== */

  function container(role, parentTok, parentCont, parentIdx) {
    return { tokens: [], role: role || 'root', parentTok: parentTok || null, parentCont: parentCont || null, parentIdx: parentIdx === undefined ? -1 : parentIdx };
  }

  var CHILDREN = {
    frac: ['num', 'den'],
    mixed: ['whole', 'num', 'den'],
    sqrt: ['body'],
    root: ['index', 'body'],
    logbase: ['base', 'arg'],
    pow10: ['exp'],
    expow: ['exp'],
    sci: ['exp'],
    expo: ['body']
  };

  function prepareTemplate(tok) {
    if (CHILDREN[tok.t]) tok._children = CHILDREN[tok.t].slice();
    return tok;
  }

  function makeTemplate(type, cont, extra) {
    var tok = prepareTemplate(Object.assign({ t: type }, extra || {}));
    var names = CHILDREN[type];
    for (var i = 0; i < names.length; i++) {
      tok[names[i]] = container(names[i], tok, cont, -1);
    }
    return tok;
  }

  function tokenStatic(tok) {
    return !tok || !tok._children;
  }

  /* ================================================================== */
  /* Engine                                                              */
  /* ================================================================== */

  function CasioFx83ESEngine() {
    this.power = true;
    this.variables = { A: 0, B: 0, C: 0, D: 0, X: 0, Y: 0, M: 0 };
    this.ans = 0;
    this.ansExact = null;
    this.settings = { io: 'MATH', angle: 'DEG', norm: 1, type: 'NORM', tab: 0, frac: 'd/c', statFreq: false, dot: '.' };
    this.calcMode = 'COMP';
    this.history = [];
    this.historyIndex = -1;
    this.shift = false;
    this.alpha = false;
    this.insMode = false; // Linear overwrite mode when true
    this.menu = null;
    this.freqOn = false;
    this.memoryCursor = null;
    this.cursor = null;
    this.resetExpr();
    this.stat = { type: null, data: [], screen: 'type', editorRow: 0, editorCol: 0, editorBuffer: null, menu: null, scroll: 0 };
    this.table = null;
  }

  CasioFx83ESEngine.prototype.resetExpr = function () {
    this.root = container('root', null, null, -1);
    this.cursor = { container: this.root, index: 0 };
    this.resultShown = false;
    this.resultData = null;
    this.errorMsg = null;
    this.previewValue = null;
    this.memoryCursor = null;
    this.stoPending = false;
    this.rclPending = false;
    this.drgPending = false;
    this.showCursor = true;
  };

  CasioFx83ESEngine.prototype.press = function (key) {
    if (key === 'on') {
      this.power = true;
      this.shift = false; this.alpha = false;
      this.history = [];
      this.historyIndex = -1;
      if (this.calcMode === 'COMP') this.resetExpr();
      else if (this.calcMode === 'STAT') { this.stat.screen = 'type'; this.stat.type = null; this.stat.data = []; this.resetExpr(); }
      else if (this.calcMode === 'TABLE') { this.table = null; this.resetExpr(); }
      this.menu = null;
      return this;
    }
    if (!this.power) return this;

    // SHIFT + AC = OFF
    if (key === 'ac' && this.shift) {
      this.power = false;
      this.shift = false; this.alpha = false;
      return this;
    }

    // Active popup menu intercepts all keys.
    if (this.menu) {
      this.handleMenuKey(key);
      return this;
    }

    if (this.errorMsg) {
      if (key === 'ac') { this.resetExpr(); if (this.calcMode === 'TABLE' && this.table) this.table.state = 'f'; if (this.calcMode === 'STAT') { this.stat.screen = 'calc'; } this.shift = false; this.alpha = false; return this; }
      if (key === 'replay-left' || key === 'replay-right') { this.errorMsg = null; this.resultShown = false; this.showCursor = true; this.shift = false; this.alpha = false; return this; }
      if (key === 'shift' || key === 'alpha') { /* allow? no */ return this; }
      this.shift = false; this.alpha = false;
      return this;
    }

    if (!this.shift && !this.alpha && key === 'shift') { this.shift = true; this.alpha = false; return this; }
    if (!this.alpha && !this.shift && key === 'alpha') { this.alpha = true; return this; }
    if (key === 'shift' && this.alpha) { this.alpha = false; this.shift = true; return this; }
    if (key === 'alpha' && this.shift) { this.shift = false; this.alpha = true; return this; }

    // Mode specific screens
    if (this.calcMode === 'TABLE') { this.pressTable(key); return this; }
    if (this.calcMode === 'STAT' && this.stat.screen !== 'calc') { this.pressStat(key); return this; }

    // STO / RCL pending states
    if (this.stoPending) { this.handleStore(key); return this; }
    if (this.rclPending) { this.handleRecall(key); return this; }
    if (this.drgPending) {
      // DRG conversion menu: 1=° 2=r 3=g
      if (/^[123]$/.test(key)) {
        this.applyDrgConversion(Number(key));
      }
      this.drgPending = false; this.shift = false; this.alpha = false;
      return this;
    }

    // Prefix key combinations
    if (this.shift) {
      this.shift = false;
      if (!this.handleShiftedKey(key)) {
        // unknown shifted key: just clear
      }
      return this;
    }
    if (this.alpha) {
      this.alpha = false;
      if (!this.handleAlphaKey(key)) { /* clear */ }
      return this;
    }

    this.handleNormalKey(key);
  };

  /* ------------------------------------------------------------------ */
  /* Shifted and alpha mappings                                           */
  /* ------------------------------------------------------------------ */

  CasioFx83ESEngine.prototype.handleShiftedKey = function (key) {
    switch (key) {
      case 'mode': this.openSetup(); return true;
      case 'ac': return true; // OFF handled earlier
      case 'frac': this.insertMixedFraction(); return true;
      case 'sqrt': this.insertCubeRoot(); return true;
      case 'recip': this.applyPostfixKey('fact'); return true;
      case 'pow': this.insertRootTemplate(); return true;
      case 'log': this.insertPrefixTemplate('pow10'); return true;
      case 'ln': this.insertPrefixTemplate('expow'); return true;
      case 'sq': this.insertPowerTemplate(); return true;
      case 'sin': this.insertFunc('asin'); return true;
      case 'cos': this.insertFunc('acos'); return true;
      case 'tan': this.insertFunc('atan'); return true;
      case 'rparen': this.insertComma(); return true;
      case 'sd': this.toggleFractionImproper(); return true;
      case 'mplus': this.memoryCalc(-1); return true;
      case 'rcl': this.beginStore(); return true;
      case 'del': this.insMode = !this.insMode; return true;
      case 'lparen': this.applyPostfixKey('pct'); return true;
      case 'ans': this.openDrgMenu(); return true;
      case 'div': this.insertBinary('nCr'); return true;
      case 'mul': this.insertBinary('nPr'); return true;
      case 'add': this.insertFunc('Pol'); return true;
      case 'sub': this.insertFunc('Rec'); return true;
      case '0': this.insertFunc('Rnd'); return true;
      case 'dot': this.insertConstant('Ran#'); return true;
      case 'exp10': this.insertConstant('pi'); return true;
      case 'dms': this.deleteBack(); return true;
      case 'eng': this.applyEngShift(); return true;
      case '9': this.openClrMenu(); return true;
      case '1': if (this.calcMode === 'COMP') this.enterStatMode(); return true;
      case '7': this.openStatMenu(); return true;
      default:
        return false;
    }
  };

  CasioFx83ESEngine.prototype.handleAlphaKey = function (key) {
    var map = { 'neg': 'A', 'dms': 'B', 'hyp': 'C', 'sin': 'D', 'rparen': 'X', 'sd': 'Y', 'mplus': 'M', 'exp10': 'e' };
    if (map[key]) {
      if (this.resultShown) this.resetExpr();
      if (map[key] === 'e') this.insertToken({ t: 'const', name: 'e' });
      else this.insertToken({ t: 'var', name: map[key] });
      return true;
    }
    return false;
  };

  CasioFx83ESEngine.prototype.insertComma = function () {
    if (this.resultShown) this.resetExpr();
    this.insertToken({ t: 'comma' });
  };

  CasioFx83ESEngine.prototype.applyPostfixKey = function (op) {
    if (this.resultShown && this.resultData) {
      var rd = this.resultData;
      try {
        var a = new CVal(rd.value, rd.exact ? exactCopy(rd.exact) : null);
        var b = this.applyPostfix(op, a);
        var snap = this.cloneTokens(rd.tokens || []);
        snap.push({ t: 'post', op: op });
        var editable = this.cloneTokensAsRoot(snap);
        var res = this.buildResultData(b, snap, editable, false);
        this.resultData = res;
        this.ans = b.v;
        this.ansExact = b.ex || null;
        this.history.push(res);
        if (this.history.length > 30) this.history.shift();
        this.historyIndex = -1;
      } catch (e) {
        this.errorMsg = e instanceof CalcError ? e.message : 'Math ERROR';
        this.resultShown = false;
      }
      return;
    }
    // A postfix key pressed on a plain number evaluates straight away, as
    // in the Quick Reference examples "12 x^2" and "4 n!".
    var toks = this.root.tokens;
    var plainNumber = toks.length > 0;
    for (var i = 0; i < toks.length; i++) {
      if (toks[i].t !== 'digit') { plainNumber = false; break; }
    }
    if (plainNumber) {
      this.cursor = { container: this.root, index: toks.length };
      this.insertToken({ t: 'post', op: op });
      this.evaluate();
      return;
    }
    this.insertToken({ t: 'post', op: op });
  };

  /* ------------------------------------------------------------------ */
  /* Normal key handling (COMP, STAT calc, TABLE fallback)                */
  /* ------------------------------------------------------------------ */

  CasioFx83ESEngine.prototype.handleNormalKey = function (key) {
    // REPLAY / cursor
    if (key === 'replay-left' || key === 'replay-right' || key === 'replay-up' || key === 'replay-down') {
      this.handleReplay(key);
      return;
    }
    if (key === 'mode') { this.openModeMenu(); return; }
    if (key === 'ac') {
      if (this.calcMode === 'STAT' && this.stat.screen === 'calc' && !this.resultShown && this.emptyExpr()) { this.stat.screen = 'type'; this.stat.type = null; this.stat.data = []; this.resetExpr(); return; }
      this.resetExpr();
      return;
    }
    if (key === 'del') { this.deleteBack(); return; }
    if (key === 'sd') { this.toggleSD(); return; }
    if (key === 'eng') { this.toggleEng(); return; }
    if (key === 'setup') { this.openSetup(); return; }
    if (key === 'sto') { this.beginStore(); return; }
    if (key === 'rcl') { this.rclPending = true; return; }
    if (key === 'mplus') { this.memoryCalc(1); return; }
    if (key === 'ans') { this.startNewIfResultForValue(); this.insertToken({ t: 'const', name: 'Ans' }); return; }
    if (key === 'exp10') { this.insertSciToken(); return; }
    if (key === 'dot') { this.insertDigit('.'); return; }
    if (/^[0-9]$/.test(key)) { this.insertDigit(key); return; }
    if (key === 'add' || key === 'sub' || key === 'mul' || key === 'div') {
      if (this.resultShown) {
        // Chain: operator begins a new expression with Ans.
        this.resetExpr();
        this.insertToken({ t: 'const', name: 'Ans' });
        this.insertToken({ t: 'op', op: key === 'add' ? '+' : key === 'sub' ? '−' : key === 'mul' ? '×' : '÷' });
        return;
      }
      this.insertToken({ t: 'op', op: key === 'add' ? '+' : key === 'sub' ? '−' : key === 'mul' ? '×' : '÷' });
      return;
    }
    if (key === 'equals') { this.evaluate(); return; }
    if (key === 'lparen') { this.insertToken({ t: 'lparen' }); return; }
    if (key === 'rparen') { this.insertToken({ t: 'rparen' }); return; }
    if (key === 'neg') { this.startNewIfResultForValue(); this.insertToken({ t: 'neg' }); return; }
    if (key === 'dms') { this.handleDmsKey(); return; }
    if (key === 'hyp') { this.openHypMenu(); return; }
    if (key === 'sin' || key === 'cos' || key === 'tan') { this.insertFunc(key); return; }
    if (key === 'log') { this.insertFunc('log'); return; }
    if (key === 'ln') { this.insertFunc('ln'); return; }
    if (key === 'logbase') { this.insertLogBase(); return; }
    if (key === 'abs') { this.insertFunc('Abs'); return; }
    if (key === 'frac') { this.insertFraction(); return; }
    if (key === 'mixed?') { return; }
    if (key === 'sqrt') { this.insertSqrt(); return; }
    if (key === 'sq') { this.applyPostfixKey('sq'); return; }
    if (key === 'cube') { this.applyPostfixKey('cube'); return; }
    if (key === 'recip') { this.applyPostfixKey('inv'); return; }
    if (key === 'pow') { this.insertPowerTemplate(); return; }
  };

  CasioFx83ESEngine.prototype.emptyExpr = function () {
    return this.root.tokens.length === 0;
  };

  CasioFx83ESEngine.prototype.startNewIfResultForValue = function () {
    if (this.resultShown) {
      this.resetExpr();
    }
  };

  /* ------------------------------------------------------------------ */
  /* Cursor and insertion helpers                                         */
  /* ------------------------------------------------------------------ */
  CasioFx83ESEngine.prototype.insertToken = function (tok) {
    var c = this.cursor;
    if (this.insMode && this.settings.io === 'LINE' && !tok._children && c.index < c.container.tokens.length) {
      var old = c.container.tokens[c.index];
      if (tokenStatic(old) && !old._children) {
        c.container.tokens[c.index] = tok;
        c.index++;
        return tok;
      }
    }
    c.container.tokens.splice(c.index, 0, tok);
    c.index++;
    return tok;
  };

  CasioFx83ESEngine.prototype.insertDigit = function (ch) {
    if (this.resultShown) {
      this.resetExpr();
    }
    // In Math mode, inserting a digit immediately after a fraction/root
    // template continues outside it; the cursor is already outside.
    this.insertToken({ t: 'digit', ch: ch });
  };

  CasioFx83ESEngine.prototype.insertFunc = function (name) {
    if (this.resultShown) {
      // Starting a new expression with a function clears the result;
      // unlike a binary operator, Casio does not automatically insert Ans.
      this.resetExpr();
    }
    this.insertToken({ t: 'func', name: name });
    this.insertToken({ t: 'lparen' });
  };

  CasioFx83ESEngine.prototype.insertBinary = function (opName) {
    if (this.resultShown) {
      this.resetExpr();
      this.insertToken({ t: 'const', name: 'Ans' });
    }
    this.insertToken({ t: 'op', op: opName });
  };

  CasioFx83ESEngine.prototype.insertConstant = function (name) {
    this.startNewIfResultForValue();
    this.insertToken({ t: 'const', name: name });
  };

  CasioFx83ESEngine.prototype.insertFraction = function () {
    this.startNewIfResultForValue();
    var parentCont = this.cursor.container, parentIdx = this.cursor.index;
    var tok = makeTemplate('frac', parentCont);
    tok.num.parentIdx = parentIdx; tok.den.parentIdx = parentIdx;
    this.insertToken(tok);
    this.cursor = { container: tok.num, index: 0 };
  };

  CasioFx83ESEngine.prototype.insertMixedFraction = function () {
    this.startNewIfResultForValue();
    var parentCont = this.cursor.container, parentIdx = this.cursor.index;
    var tok = makeTemplate('mixed', parentCont);
    tok.whole.parentIdx = parentIdx; tok.num.parentIdx = parentIdx; tok.den.parentIdx = parentIdx;
    this.insertToken(tok);
    this.cursor = { container: tok.whole, index: 0 };
  };

  CasioFx83ESEngine.prototype.insertSqrt = function () {
    this.startNewIfResultForValue();
    var tok = makeTemplate('sqrt', this.cursor.container);
    tok.body.parentIdx = this.cursor.index;
    this.insertToken(tok);
    this.cursor = { container: tok.body, index: 0 };
  };

  CasioFx83ESEngine.prototype.insertCubeRoot = function () {
    this.startNewIfResultForValue();
    var tok = makeTemplate('root', this.cursor.container, { fixedIndex: '3' });
    tok.index.tokens.push({ t: 'digit', ch: '3' });
    tok.index.fixed = true;
    tok.body.parentIdx = this.cursor.index;
    this.insertToken(tok);
    this.cursor = { container: tok.body, index: 0 };
  };

  CasioFx83ESEngine.prototype.insertRootTemplate = function () {
    this.startNewIfResultForValue();
    var tok = makeTemplate('root', this.cursor.container);
    tok.index.parentIdx = this.cursor.index; tok.body.parentIdx = this.cursor.index;
    this.insertToken(tok);
    this.cursor = { container: tok.index, index: 0 };
  };

  CasioFx83ESEngine.prototype.insertPrefixTemplate = function (type) {
    this.startNewIfResultForValue();
    var tok = makeTemplate(type, this.cursor.container);
    tok.exp.parentIdx = this.cursor.index;
    this.insertToken(tok);
    this.cursor = { container: tok.exp, index: 0 };
  };

  CasioFx83ESEngine.prototype.insertPowerTemplate = function () {
    if (this.resultShown) this.resetExpr();
    // x^ applies to the previous value; insert operator then exponent box.
    this.insertToken({ t: 'op', op: '^' });
    var tok = makeTemplate('expo', this.cursor.container);
    tok.body.parentIdx = this.cursor.index;
    this.insertToken(tok);
    this.cursor = { container: tok.body, index: 0 };
  };

  CasioFx83ESEngine.prototype.insertSciToken = function () {
    if (this.resultShown) this.resetExpr();
    var tok = makeTemplate('sci', this.cursor.container);
    tok.exp.parentIdx = this.cursor.index;
    this.insertToken(tok);
    this.cursor = { container: tok.exp, index: 0 };
  };

  CasioFx83ESEngine.prototype.insertLogBase = function () {
    this.startNewIfResultForValue();
    var tok = makeTemplate('logbase', this.cursor.container);
    tok.base.parentIdx = this.cursor.index; tok.arg.parentIdx = this.cursor.index;
    this.insertToken(tok);
    this.cursor = { container: tok.base, index: 0 };
  };

  CasioFx83ESEngine.prototype.handleDmsKey = function () {
    if (this.resultShown) {
      // Toggle result between decimal and DMS display.
      if (!this.resultData) return;
      this.resultData.dmsView = !this.resultData.dmsView;
      return;
    }
    this.insertToken({ t: 'post', op: 'dms' });
  };

  /* ------------------------------------------------------------------ */
  /* Deletion and cursor movement                                         */
  /* ------------------------------------------------------------------ */

  CasioFx83ESEngine.prototype.deleteBack = function () {
    if (this.resultShown) { this.resetExpr(); return; }
    var c = this.cursor;
    if (c.index > 0) {
      c.container.tokens.splice(c.index - 1, 1);
      c.index--;
      return;
    }
    // At the beginning of a sub-container: step out and remove the template.
    var cont = c.container;
    if (cont.parentTok && cont.parentCont) {
      var parentCont = cont.parentCont;
      // Find parent token in its container.
      var idx = parentCont.tokens.indexOf(cont.parentTok);
      if (idx >= 0) {
        // For fractions, backspace in the numerator first moves to denominator?
        // Casio removes the whole template when deleting from the left edge.
        var t = cont.parentTok;
        if (t.t === 'root' && cont.role === 'body' && !t.index.fixed) {
          this.cursor = { container: t.index, index: t.index.tokens.length };
          return;
        }
        parentCont.tokens.splice(idx, 1);
        this.cursor = { container: parentCont, index: idx };
      }
    }
  };

  CasioFx83ESEngine.prototype.handleReplay = function (key) {
    if (this.resultShown) {
      if (key === 'replay-left' || key === 'replay-right') {
        // In Linear format left/right edit the previous expression directly.
        // In Math format AC must be pressed first, as in the manual.
        if (this.settings.io === 'LINE') {
          this.resultShown = false;
          this.showCursor = true;
          this.cursor = { container: this.root, index: this.root.tokens.length };
        }
        return;
      }
      if (key === 'replay-up') { this.recallHistory(-1); return; }
      if (key === 'replay-down') { this.recallHistory(1); return; }
      return;
    }
    if (key === 'replay-up' || key === 'replay-down') {
      var dir = key === 'replay-up' ? -1 : 1;
      // Inside a multi-part template, move between its editable parts.
      var cont = this.cursor && this.cursor.container;
      if (cont && cont.parentTok) {
        var pt = cont.parentTok;
        var names = pt._children || [];
        var pos = names.indexOf(cont.role);
        var next = pos + dir;
        while (next >= 0 && next < names.length && pt[names[next]].fixed) next += dir;
        if (next >= 0 && next < names.length) {
          var target = pt[names[next]];
          this.cursor = { container: target, index: target.tokens.length };
          return;
        }
      }
      if (this.calcMode === 'COMP') {
        this.recallHistory(dir);
        return;
      }
      this.moveCursorVertical(dir);
      return;
    }
    if (key === 'replay-left' || key === 'replay-right') {
      // After AC, left/right recalls the most recent expression for replay.
      if (this.calcMode === 'COMP' && this.emptyExpr() && this.history.length) {
        this.historyIndex = this.history.length - 1;
        this.recallHistory(0);
        return;
      }
      if (key === 'replay-left') this.moveLeft();
      else this.moveRight();
    }
  };

  CasioFx83ESEngine.prototype.moveInto = function (cont, fromEnd) {
    // Move into a template's child container, preferring a sensible part.
    var names = cont._children;
    var first = cont[names[0]];
    if (first && first.fixed) {
      // cube root index is fixed; go to next editable child
      this.cursor = { container: cont[names[1]], index: fromEnd ? cont[names[1]].tokens.length : 0 };
      return;
    }
    this.cursor = { container: first, index: fromEnd ? first.tokens.length : 0 };
  };

  CasioFx83ESEngine.prototype.moveRight = function () {
    var c = this.cursor;
    var cont = c.container;
    if (c.index < cont.tokens.length) {
      var tok = cont.tokens[c.index];
      if (tok._children) { this.moveInto(tok, false); return; }
      c.index++;
      return;
    }
    // At end of container: ascend.
    while (cont && cont.parentTok) {
      var parentTok = cont.parentTok, role = cont.role;
      var parentCont = cont.parentCont;
      var names = parentTok._children;
      var pos = names.indexOf(role);
      // Skip fixed containers.
      var nextPos = pos + 1;
      while (nextPos < names.length && parentTok[names[nextPos]].fixed) nextPos++;
      if (nextPos < names.length) {
        var nextCont = parentTok[names[nextPos]];
        this.cursor = { container: nextCont, index: 0 };
        return;
      }
      // Done with this template: continue ascending from parent container.
      var idxInParent = parentCont.tokens.indexOf(parentTok);
      c = { container: parentCont, index: idxInParent + 1 };
      // Continue the loop as if at end of parent container.
      this.cursor = c;
      cont = parentCont;
    }
  };

  CasioFx83ESEngine.prototype.moveLeft = function () {
    var c = this.cursor;
    var cont = c.container;
    if (c.index > 0) {
      var tok = cont.tokens[c.index - 1];
      if (tok._children) {
        // Enter last editable child.
        var names = tok._children;
        var p = names.length - 1;
        while (p >= 0 && tok[names[p]].fixed) p--;
        if (p >= 0) {
          var child = tok[names[p]];
          this.cursor = { container: child, index: child.tokens.length };
          return;
        }
      }
      c.index--;
      return;
    }
    // At start: ascend to previous child of parent, or before parent token.
    while (cont && cont.parentTok) {
      var parentTok = cont.parentTok, role = cont.role, parentCont = cont.parentCont;
      var names = parentTok._children;
      var pos = names.indexOf(role);
      var prevPos = pos - 1;
      while (prevPos >= 0 && parentTok[names[prevPos]].fixed) prevPos--;
      if (prevPos >= 0) {
        var prevCont = parentTok[names[prevPos]];
        this.cursor = { container: prevCont, index: prevCont.tokens.length };
        return;
      }
      var idxInParent = parentCont.tokens.indexOf(parentTok);
      this.cursor = { container: parentCont, index: idxInParent };
      return;
    }
  };

  CasioFx83ESEngine.prototype.moveCursorVertical = function (dir) {
    // In templates Up/Down move between numerator/denominator or index/body
    // when applicable; otherwise behave like left/right at the ends.
    var c = this.cursor;
    var cont = c.container;
    if (cont.parentTok) {
      var pt = cont.parentTok;
      var names = pt._children;
      var pos = names.indexOf(cont.role);
      var next = pos + dir;
      while (next >= 0 && next < names.length && pt[names[next]].fixed) next += dir;
      if (next >= 0 && next < names.length) {
        var target = pt[names[next]];
        this.cursor = { container: target, index: target.tokens.length };
        return;
      }
    }
    if (dir < 0) this.moveLeft(); else this.moveRight();
  };

  /* ------------------------------------------------------------------ */
  /* History, evaluation and result handling                              */
  /* ------------------------------------------------------------------ */

  CasioFx83ESEngine.prototype.cloneTokens = function (tokens) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) out.push(this.cloneToken(tokens[i]));
    return out;
  };
  CasioFx83ESEngine.prototype.cloneToken = function (tok) {
    var t = { t: tok.t };
    for (var k in tok) {
      if (k === 't' || k === '_children' || k === 'parentTok' || k === 'parentCont' || k === 'fixed') continue;
      var v = tok[k];
      if (v && Array.isArray(v.tokens) && typeof v.role === 'string') {
        var c = container(v.role, null, null, -1);
        c.tokens = this.cloneTokens(v.tokens);
        c.fixed = v.fixed;
        t[k] = c;
      } else if (v && typeof v === 'object') {
        // No other nested objects are expected in tokens; copy by value.
        try { t[k] = JSON.parse(JSON.stringify(v)); } catch (e2) { t[k] = v; }
      } else {
        t[k] = v;
      }
    }
    if (CHILDREN[t.t]) {
      t._children = CHILDREN[t.t].slice();
      for (var j = 0; j < t._children.length; j++) {
        var name = t._children[j];
        if (t[name] && t[name].tokens) { t[name].parentTok = t; }
      }
    }
    return t;
  };

  CasioFx83ESEngine.prototype.recallHistory = function (dir) {
    if (!this.history.length) return;
    if (this.historyIndex === -1) {
      if (dir > 0) return;
      this.historyIndex = this.history.length - 1;
    } else {
      this.historyIndex = Math.max(0, Math.min(this.history.length - 1, this.historyIndex + dir));
    }
    var h = this.history[this.historyIndex];
    this.root = this.cloneTokensAsRoot(this.cloneTokens(h.tokens || []));
    this.cursor = { container: this.root, index: this.root.tokens.length };
    this.resultShown = false;
    this.resultData = null;
    this.errorMsg = null;
  };

  CasioFx83ESEngine.prototype.buildResultData = function (val, tokens, editableRoot, forceDms) {
    var ex = val.ex || null;
    var info = ex ? buildExactInfo(ex, this.settings.frac === 'ab/c') : null;
    var autoExact = !!(info && this.settings.io === 'MATH' && this.settings.type === 'NORM' && ex && !ex.decimal);
    var res = {
      value: val.v,
      exact: ex,
      info: info,
      autoExact: autoExact,
      view: autoExact ? 'exact' : 'decimal',
      dmsView: !!forceDms,
      engView: false,
      engExp: null,
      tokens: tokens || [],
      editableRoot: editableRoot || null
    };
    return res;
  };

  CasioFx83ESEngine.prototype.evaluate = function () {
    if (this.calcMode === 'TABLE') { this.pressTableEquals(); return; }
    if (this.resultShown) {
      // Pressing = again after a result leaves the display unchanged.
      return;
    }
    try {
      var ctx = this.makeEvalContext();
      var parser = this.makeParser(this.root.tokens, ctx);
      var val = parser.parseAll();
      if (!isFinite(val.v)) err('Math ERROR');
      var snap = this.cloneTokens(this.root.tokens);
      // Casio closes omitted trailing parentheses automatically; show the
      // closed expression on the result screen.
      var missing = this.parenBalance(snap);
      while (missing-- > 0) snap.push({ t: 'rparen' });
      var editable = this.cloneTokensAsRoot(snap);
      var forceDms = !!this._forceDmsResult;
      this._forceDmsResult = false;
      var res = this.buildResultData(val, snap, editable, forceDms);
      this.resultData = res;
      this.resultShown = true;
      this.showCursor = false;
      this.ans = val.v;
      this.ansExact = val.ex || null;
      if (ctx.usedMemory) this.variables.M = ctx.memoryUsed;
      this.history.push(res);
      if (this.history.length > 30) this.history.shift();
      this.historyIndex = -1;
    } catch (e) {
      if (e instanceof CalcError) this.errorMsg = e.message || 'Math ERROR';
      else this.errorMsg = 'Syntax ERROR';
      this.resultShown = false;
      this.showCursor = false;
    }
  };

  CasioFx83ESEngine.prototype.parenBalance = function (tokens) {
    var bal = 0;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.t === 'lparen') bal++;
      else if (t.t === 'rparen') bal--;
      if (t._children) {
        for (var j = 0; j < t._children.length; j++) {
          var child = t[t._children[j]];
          if (child && child.tokens) bal += this.parenBalance(child.tokens);
        }
      }
    }
    return Math.max(0, bal);
  };

  CasioFx83ESEngine.prototype.cloneTokensAsRoot = function (snap) {
    // Re-create a root container and parent pointers from cloned tokens.
    var root = container('root', null, null, -1);
    function rebuild(tokens, parentCont, parentTok, parentIdx, role) {
      var cs = container(role, parentTok, parentCont, parentIdx);
      cs.tokens = tokens;
      for (var i = 0; i < tokens.length; i++) {
        var tok = tokens[i];
        if (tok._children) {
          for (var j = 0; j < tok._children.length; j++) {
            var name = tok._children[j];
            if (tok[name] && tok[name].tokens) {
              var child = rebuild(tok[name].tokens, cs, tok, i, name);
              child.fixed = tok[name].fixed;
              tok[name] = child;
            }
          }
        }
      }
      return cs;
    }
    root = rebuild(snap, null, null, -1, 'root');
    return root;
  };

  CasioFx83ESEngine.prototype.makeEvalContext = function (ctx) {
    var c = ctx || {};
    c.vars = this.variables;
    c.ans = this.ans;
    c.ansExact = this.ansExact;
    c.settings = this.settings;
    c.engine = this;
    c.usedMemory = false;
    return c;
  };

  /* ------------------------------------------------------------------ */
  /* Numeric/exact evaluation                                            */
  /* ------------------------------------------------------------------ */

  function CVal(v, ex) { this.v = v; this.ex = ex || null; }
  CasioFx83ESEngine.prototype.valExact = function (ex) {
    if (!ex) return new CVal(0, null);
    return new CVal(exactToNumber(ex), ex);
  };

  CasioFx83ESEngine.prototype.combineBinary = function (op, a, b) {
    var v, ex = null;
    // Contextual percentage: 150×20% = 30, 2500+15% = 2875, 3500−25% = 2625.
    if (b && b.isPercent && ['+', '−', '×', '÷'].indexOf(op) >= 0) {
      var pv = b.pctOriginal;
      if (op === '+') v = a.v + a.v * pv / 100;
      else if (op === '−') v = a.v - a.v * pv / 100;
      else if (op === '×') v = a.v * pv / 100;
      else { if (pv === 0) err('Math ERROR'); v = (a.v / pv) * 100; }
      if (!isFinite(v) || Math.abs(v) >= 1e100) err('Math ERROR');
      return new CVal(v, null);
    }
    switch (op) {
      case '+': v = a.v + b.v; ex = exactAddSub(a.ex, b.ex, 1); break;
      case '−': v = a.v - b.v; ex = exactAddSub(a.ex, b.ex, -1); break;
      case '×': v = a.v * b.v; ex = exactMul(a.ex, b.ex); break;
      case '÷':
        if (b.v === 0) err('Math ERROR');
        v = a.v / b.v; ex = exactDiv(a.ex, b.ex); break;
      case '^': {
        v = Math.pow(a.v, b.v);
        if (isNaN(v)) err('Math ERROR');
        if (Number.isInteger(b.v) && b.ex && onlyKey(b.ex) === '1' && b.ex.terms['1'].d === 1) {
          ex = exactPowInt(a.ex, b.ex.terms['1'].n);
        }
        break;
      }
      case 'nPr': {
        var n = a.v, r = b.v;
        if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n >= 1e10) err('Math ERROR');
        v = 1; for (var i = 0; i < r; i++) v *= (n - i);
        break;
      }
      case 'nCr': {
        var n2 = a.v, r2 = b.v;
        if (!Number.isInteger(n2) || !Number.isInteger(r2) || n2 < 0 || r2 < 0 || r2 > n2 || n2 >= 1e10) err('Math ERROR');
        r2 = Math.min(r2, n2 - r2);
        v = 1; for (var j = 1; j <= r2; j++) { v = v * (n2 - r2 + j) / j; if (v > 1e100) err('Math ERROR'); }
        v = Math.round(v);
        break;
      }
    }
    if (!isFinite(v)) err('Math ERROR');
    if (Math.abs(v) >= 1e100) err('Math ERROR');
    var out = new CVal(v, ex);
    // Exact values are used only when they agree numerically (guards
    // against overflow/rounding divergences).
    if (ex && Math.abs(exactToNumber(ex) - v) > 1e-7 * Math.max(1, Math.abs(v))) out.ex = null;
    return out;
  };

  CasioFx83ESEngine.prototype.applyPostfix = function (op, a) {
    var v = a.v, ex = null;
    switch (op) {
      case 'sq': v = a.v * a.v; ex = exactMul(a.ex, a.ex); break;
      case 'cube': v = a.v * a.v * a.v; ex = exactMul(a.ex, exactMul(a.ex, a.ex)); break;
      case 'inv':
        if (a.v === 0) err('Math ERROR');
        v = 1 / a.v; ex = exactDiv(exactRatTerm(1, 1, false), a.ex); break;
      case 'fact': {
        if (!Number.isInteger(a.v) || a.v < 0 || a.v > 69) err('Math ERROR');
        v = 1; for (var i = 2; i <= a.v; i++) v *= i;
        break;
      }
      case 'pct': {
        var out = new CVal(a.v / 100, exactDiv(a.ex, exactRatTerm(100, 1, true)));
        out.isPercent = true;
        out.pctOriginal = a.v;
        return out;
      }
      default:
        if (op && op.indexOf('drg:') === 0) {
          var from = op.slice(4);
          var deg = from === 'g' ? a.v * 0.9 : from === 'r' ? a.v * 180 / PI : a.v;
          var outv = this.settings.angle === 'RAD' ? deg * PI / 180 : this.settings.angle === 'GRA' ? deg * 10 / 9 : deg;
          return new CVal(outv, null);
        }
        return a;
    }
    if (!isFinite(v) || Math.abs(v) >= 1e100) err('Math ERROR');
    return new CVal(v, ex);
  };

  CasioFx83ESEngine.prototype.angleToRad = function (x) {
    if (this.settings.angle === 'DEG') return x * PI / 180;
    if (this.settings.angle === 'GRA') return x * PI / 200;
    return x;
  };
  CasioFx83ESEngine.prototype.radToAngle = function (x) {
    if (this.settings.angle === 'DEG') return x * 180 / PI;
    if (this.settings.angle === 'GRA') return x * 200 / PI;
    return x;
  };

  /* Table of exact trigonometric values for common angles.
   * Returns exact for angle in degrees or null. */
  function exactTrigDegrees(fn, deg) {
    var a = ((deg % 360) + 360) % 360;
    var table = {
      0: { sin: '0', cos: '1', tan: '0' },
      30: { sin: '1/2', cos: '√3/2', tan: '√3/3' },
      45: { sin: '√2/2', cos: '√2/2', tan: '1' },
      60: { sin: '√3/2', cos: '1/2', tan: '√3' },
      90: { sin: '1', cos: '0', tan: null },
      120: { sin: '√3/2', cos: '-1/2', tan: '-√3' },
      135: { sin: '√2/2', cos: '-√2/2', tan: '-1' },
      150: { sin: '1/2', cos: '-√3/2', tan: '-√3/3' },
      180: { sin: '0', cos: '-1', tan: '0' },
      210: { sin: '-1/2', cos: '-√3/2', tan: '√3/3' },
      225: { sin: '-√2/2', cos: '-√2/2', tan: '1' },
      240: { sin: '-√3/2', cos: '-1/2', tan: '√3' },
      270: { sin: '-1', cos: '0', tan: null },
      300: { sin: '-√3/2', cos: '1/2', tan: '-√3' },
      315: { sin: '-√2/2', cos: '√2/2', tan: '-1' },
      330: { sin: '-1/2', cos: '√3/2', tan: '-√3/3' }
    };
    // Use rounded matching for values produced by pi expressions in RAD
    var key = Math.round(a * 1e9) / 1e9;
    var near = Math.round(key);
    if (Math.abs(key - near) < 1e-7 && table[near % 360]) return table[near % 360][fn];
    return null;
  }

  function exactFromTrigString(s) {
    if (s === null || s === undefined) return null;
    if (s === '0') return exactZero();
    var sign = 1;
    if (s.charAt(0) === '-') { sign = -1; s = s.slice(1); }
    if (s === '1') return exactRatTerm(sign, 1, false);
    if (s === '1/2') return exactRatTerm(sign, 2, false);
    var m = /^√(\d+)\/(\d+)$/.exec(s);
    if (m) {
      var r = Number(m[1]), d = Number(m[2]);
      return exactClean({ terms: { ['sqrt' + r]: rat(sign, d) }, decimal: false });
    }
    m = /^√(\d+)$/.exec(s);
    if (m) return exactClean({ terms: { ['sqrt' + Number(m[1])]: rat(sign, 1) }, decimal: false });
    return null;
  }

  CasioFx83ESEngine.prototype.exactInverseTrig = function (name, x) {
    function angleExact(deg, piN, piD) {
      if (this.settings.angle === 'RAD') return exactPiFrac(piN, piD);
      if (this.settings.angle === 'DEG') return exactRatTerm(deg, 1, false);
      // Grads: 30° = 100/3 g, 45° = 50 g, 60° = 200/3 g, 90° = 100 g
      var gr = rat(deg * 10, 9);
      return gr && gr.d === 1 ? exactRatTerm(gr.n, 1, false) : null;
    }
    var r2 = Math.sqrt(2) / 2, r3 = Math.sqrt(3) / 2, ir3 = 1 / Math.sqrt(3), r3v = Math.sqrt(3);
    var table = {
      asin: [
        [0, 0, 0, 1], [0.5, 30, 1, 6], [r2, 45, 1, 4], [r3, 60, 1, 3], [1, 90, 1, 2],
        [-0.5, -30, -1, 6], [-r2, -45, -1, 4], [-r3, -60, -1, 3], [-1, -90, -1, 2]
      ],
      acos: [
        [1, 0, 0, 1], [r3, 30, 1, 6], [r2, 45, 1, 4], [0.5, 60, 1, 3], [0, 90, 1, 2],
        [-0.5, 120, 2, 3], [-r2, 135, 3, 4], [-r3, 150, 5, 6], [-1, 180, 1, 1]
      ],
      atan: [
        [0, 0, 0, 1], [ir3, 30, 1, 6], [1, 45, 1, 4], [r3v, 60, 1, 3],
        [-ir3, -30, -1, 6], [-1, -45, -1, 4], [-r3v, -60, -1, 3]
      ]
    };
    var list = table[name];
    for (var i = 0; i < list.length; i++) {
      if (Math.abs(x - list[i][0]) < 1e-10) {
        return angleExact.call(this, list[i][1], list[i][2], list[i][3]);
      }
    }
    return null;
  };

  CasioFx83ESEngine.prototype.applyFunction = function (name, args) {
    var a = args[0];
    var v, ex = null;
    var angle = this.settings.angle;
    switch (name) {
      case 'sin': case 'cos': case 'tan': {
        // Undefined tangent points
        if (name === 'tan') {
          var deg = angle === 'DEG' ? a.v : angle === 'GRA' ? a.v * 0.9 : a.v * 180 / PI;
          var rem = ((deg % 180) + 180) % 180;
          if (Math.abs(rem - 90) < 1e-9) err('Math ERROR');
        }
        v = name === 'sin' ? Math.sin(this.angleToRad(a.v)) : name === 'cos' ? Math.cos(this.angleToRad(a.v)) : Math.tan(this.angleToRad(a.v));
        // Exact forms for special angles
        var deg2 = null;
        if (angle === 'DEG') deg2 = a.v;
        else if (angle === 'GRA') deg2 = a.v * 0.9;
        else {
          // radians: recognise simple multiples of pi
          var k = a.v / PI;
          var snap = Math.round(k * 12) / 12;
          if (Math.abs(k - snap) < 1e-9) deg2 = snap * 180;
        }
        if (deg2 !== null) {
          var es = exactTrigDegrees(name, deg2);
          if (es !== null) ex = exactFromTrigString(es);
          else if (es === null && (name === 'tan')) err('Math ERROR');
        }
        // Round tiny trig artefacts at familiar angles to exact 0/±1 when exact found
        if (ex) v = exactToNumber(ex);
        break;
      }
      case 'asin': case 'acos': case 'atan': {
        if ((name === 'asin' || name === 'acos') && (a.v < -1 || a.v > 1)) err('Math ERROR');
        var rad = name === 'asin' ? Math.asin(a.v) : name === 'acos' ? Math.acos(a.v) : Math.atan(a.v);
        v = this.radToAngle(rad);
        ex = this.exactInverseTrig(name, a.v);
        if (ex) v = exactToNumber(ex);
        break;
      }
      case 'sinh': v = Math.sinh(a.v); break;
      case 'cosh': v = Math.cosh(a.v); break;
      case 'tanh': v = Math.tanh(a.v); break;
      case 'asinh': v = Math.asinh(a.v); break;
      case 'acosh': if (a.v < 1) err('Math ERROR'); v = Math.acosh(a.v); break;
      case 'atanh': if (a.v <= -1 || a.v >= 1) err('Math ERROR'); v = Math.atanh(a.v); break;
      case 'log': if (a.v <= 0) err('Math ERROR'); v = Math.log10(a.v); break;
      case 'ln': if (a.v <= 0) err('Math ERROR'); v = Math.log(a.v); break;
      case 'sqrt': v = this.applySqrtValue(a); ex = exactSqrt(a.ex); if (ex) v = exactToNumber(ex); break;
      case 'cbrt': v = Math.cbrt(a.v); break;
      case 'Abs':
        v = Math.abs(a.v); ex = exactAbs(a.ex); break;
      case 'Rnd': {
        v = this.roundForRnd(a.v); break;
      }
      case 'logbase': {
        var base = args[0].v, arg = args[1].v;
        if (base <= 0 || base === 1 || arg <= 0) err('Math ERROR');
        v = Math.log(arg) / Math.log(base); break;
      }
      case 'Pol': {
        var x = args[0].v, y = args[1].v;
        var r = Math.hypot(x, y);
        var th = this.radToAngle(Math.atan2(y, x));
        this.variables.X = r; this.variables.Y = th;
        v = r;
        break;
      }
      case 'Rec': {
        var rr = args[0].v, tt = this.angleToRad(args[1].v);
        var xx = rr * Math.cos(tt), yy = rr * Math.sin(tt);
        this.variables.X = xx; this.variables.Y = yy;
        v = xx;
        break;
      }
      case 'pow10': {
        v = Math.pow(10, a.v); break;
      }
      case 'expow': {
        v = Math.exp(a.v); break;
      }
      default: err('Syntax ERROR');
    }
    if (name === 'cbrt' && args.length > 1) err('Syntax ERROR');
    if (!isFinite(v) || isNaN(v)) err('Math ERROR');
    if (Math.abs(v) >= 1e100) err('Math ERROR');
    return new CVal(v, ex);
  };
  function exactPiFrac(n, d) {
    var q = rat(n, d);
    if (!q) return null;
    var ex = { terms: {}, decimal: false };
    if (q.n !== 0) ex.terms['pi'] = q;
    return ex;
  }
  CasioFx83ESEngine.prototype.applySqrtValue = function (a) {
    if (a.v < 0) err('Math ERROR');
    return Math.sqrt(a.v);
  };

  CasioFx83ESEngine.prototype.roundForRnd = function (v) {
    var s = this.settings;
    if (s.type === 'FIX') return roundHalfUp(v, s.tab);
    if (s.type === 'SCI') return roundSignificant(v, s.tab === 0 ? 10 : s.tab);
    return roundSignificant(v, 10);
  };

  /* ------------------------------------------------------------------ */
  /* Parser                                                               */
  /* ------------------------------------------------------------------ */

  CasioFx83ESEngine.prototype.makeParser = function (tokens, ctx) {
    var self = this;
    var pos = 0;
    function peek(offset) { return tokens[pos + (offset || 0)]; }
    function next() { return tokens[pos++]; }
    function startsValue(t) {
      if (!t) return false;
      if (t.t === 'digit' || t.t === 'const' || t.t === 'var' || t.t === 'func' || t.t === 'lparen' || t.t === 'neg' || t.t === 'num' || t.t === 'stat') return true;
      if (t._children) return true;
      return false;
    }
    function parseAll() {
      var v = parseExpr();
      if (pos < tokens.length) err('Syntax ERROR');
      return v;
    }
    function parseExpr() {
      return parseAdd();
    }
    function parseAdd() {
      var left = parseMul();
      while (peek() && peek().t === 'op' && (peek().op === '+' || peek().op === '−')) {
        var op = next().op;
        var right = parseMul();
        left = self.combineBinary(op, left, right);
      }
      return left;
    }
    function parseMul() {
      var left = parseNpr();
      for (;;) {
        var t = peek();
        if (!t) break;
        if (t.t === 'op' && (t.op === '×' || t.op === '÷')) {
          var op = next().op;
          var right = parseNpr();
          left = self.combineBinary(op, left, right);
        } else if (t.t === 'op' && (t.op === 'nPr' || t.op === 'nCr')) {
          var opn = next().op;
          var rightn = parseNpr();
          left = self.combineBinary(opn, left, rightn);
        } else if (t.t === 'stat' && (t.name === 'yest' || t.name === 'xest' || t.name === 'xest2')) {
          next();
          self._predInput = left.v;
          left = new CVal(self.statValue(t.name), null);
        } else if (startsValue(t)) {
          // Implicit multiplication.  Exception: a comma/rparen ends args.
          var right2 = parseNpr();
          left = self.combineBinary('×', left, right2);
        } else break;
      }
      return left;
    }
    function parseNpr() {
      // nPr / nCr are handled at mul level in this grammar (same result
      // for ordinary expressions); this level exists for symmetry.
      return parseUnary();
    }
    function parseUnary() {
      if (peek() && peek().t === 'neg') {
        next();
        var v = parseUnary();
        var ex = exactNeg(v.ex);
        return new CVal(-v.v, ex);
      }
      return parsePower();
    }
    function parsePower() {
      var left = parsePostfix();
      if (peek() && peek().t === 'op' && peek().op === '^') {
        next();
        var right = parseExponent();
        return self.combineBinary('^', left, right);
      }
      return left;
    }
    function parseExponent() {
      var t = peek();
      if (!t) err('Syntax ERROR');
      if (t.t === 'expo') {
        next();
        var p = self.makeParser(t.body.tokens, ctx);
        var v = p.parseAll();
        // Allow a further ^ inside? Not in this stream.
        return v;
      }
      return parseUnary();
    }
    function parsePostfix() {
      var v = parsePrimary();
      for (;;) {
        var t = peek();
        if (!t) break;
        if (t.t === 'post') {
          next();
          if (t.op === 'dms') continue; // handled by primary number
          v = self.applyPostfix(t.op, v);
        } else if (t.t === 'sci') {
          next();
          var expParser = self.makeParser(t.exp.tokens, ctx);
          var ev = expParser.parseAll();
          var tenEx = new CVal(Math.pow(10, ev.v), null);
          v = self.combineBinary('×', v, tenEx);
        } else break;
      }
      return v;
    }
    function parseNumberToken() {
      var s = '';
      while (peek() && peek().t === 'digit') s += next().ch;
      if (s === '' || s === '.') err('Syntax ERROR');
      var v = Number(s);
      if (!isFinite(v)) err('Math ERROR');
      return { s: s, val: v };
    }
    function parsePrimary() {
      var t = peek();
      if (!t) err('Syntax ERROR');
      if (t.t === 'digit') {
        var num = parseNumberToken();
        var val = num.val, ex = exactFromLiteral(num.s);
        // Sexagesimal input: number ° number ° number
        if (peek() && peek().t === 'post' && peek().op === 'dms') {
          var parts = [num.val];
          while (peek() && peek().t === 'post' && peek().op === 'dms') {
            next();
            // next component can be digits or an expression? Keep numeric.
            if (peek() && peek().t === 'digit') {
              var comp = parseNumberToken();
              parts.push(comp.val);
            } else {
              // fallback: parse unary
              parts.push(parseUnary().v);
            }
          }
          val = 0;
          for (var pi = 0; pi < parts.length; pi++) val += parts[pi] / Math.pow(60, pi);
          self._forceDmsResult = true;
          ex = null;
        }
        return new CVal(val, ex);
      }
      if (t.t === 'num') {
        next();
        return new CVal(t.v, t.ex || null);
      }
      if (t.t === 'stat') {
        next();
        // Prediction commands (x̂ / ŷ) use the current result as input.
        if (t.name === 'yest' || t.name === 'xest' || t.name === 'xest2') {
          self._predInput = ctx.ans;
        }
        return new CVal(self.statValue(t.name), null);
      }
      if (t.t === 'const') {
        next();
        if (t.name === 'pi') return self.valExact(exactPi(false));
        if (t.name === 'e') return new CVal(E, null);
        if (t.name === 'Ans') return new CVal(ctx.ans, ctx.ansExact ? exactCopy(ctx.ansExact) : null);
        if (t.name === 'Ran#') return new CVal(Math.floor(Math.random() * 1000) / 1000, null);
        err('Syntax ERROR');
      }
      if (t.t === 'var') {
        next();
        var name = t.name;
        return new CVal(ctx.vars[name] || 0, null);
      }
      if (t.t === 'func') {
        next();
        var fname = t.name;
        var args = [];
        if (peek() && peek().t === 'lparen') {
          next();
          if (!(peek() && peek().t === 'rparen')) {
            args.push(parseExpr());
            while (peek() && peek().t === 'comma') {
              next();
              args.push(parseExpr());
            }
          }
          if (peek() && peek().t === 'rparen') next();
          else if (pos < tokens.length) {
            // Missing ")" is only allowed at the end of the expression.
            err('Syntax ERROR');
          }
        } else {
          args.push(parseUnary());
        }
        if ((fname === 'Pol' || fname === 'Rec') && args.length !== 2) err('Syntax ERROR');
        if (fname !== 'Pol' && fname !== 'Rec' && fname !== 'logbase' && args.length !== 1) err('Syntax ERROR');
        if (fname === 'logbase') {
          if (args.length === 1) return self.applyFunction('log', [args[0]]);
          if (args.length !== 2) err('Syntax ERROR');
          return self.applyFunction('logbase', [args[1], args[0]]);
        }
        return self.applyFunction(fname, args);
      }
      if (t.t === 'lparen') {
        next();
        var v = parseExpr();
        if (peek() && peek().t === 'rparen') next();
        else if (pos < tokens.length) err('Syntax ERROR');
        return v;
      }
      if (t.t === 'frac') {
        next();
        var np = self.makeParser(t.num.tokens, ctx), dp = self.makeParser(t.den.tokens, ctx);
        if (!t.num.tokens.length || !t.den.tokens.length) err('Syntax ERROR');
        var nv = np.parseAll(), dv = dp.parseAll();
        return self.combineBinary('÷', nv, dv);
      }
      if (t.t === 'mixed') {
        next();
        var wp = self.makeParser(t.whole.tokens, ctx), np2 = self.makeParser(t.num.tokens, ctx), dp2 = self.makeParser(t.den.tokens, ctx);
        if (!t.whole.tokens.length || !t.num.tokens.length || !t.den.tokens.length) err('Syntax ERROR');
        var wv = wp.parseAll(), nv2 = np2.parseAll(), dv2 = dp2.parseAll();
        var fracV = self.combineBinary('÷', nv2, dv2);
        // Mixed numbers with negative whole part: -(whole + fraction) if whole negative and fraction positive
        var sum = self.combineBinary('+', new CVal(Math.abs(wv.v), wv.v < 0 && wv.ex && wv.ex.terms['1'] ? exactAbs(wv.ex) : wv.ex), fracV);
        return wv.v < 0 ? new CVal(-sum.v, exactNeg(sum.ex)) : sum;
      }
      if (t.t === 'sqrt') {
        next();
        if (!t.body.tokens.length) err('Syntax ERROR');
        var bp = self.makeParser(t.body.tokens, ctx);
        var bv = bp.parseAll();
        return self.applyFunction('sqrt', [bv]);
      }
      if (t.t === 'root') {
        next();
        if (!t.body.tokens.length) err('Syntax ERROR');
        var ip = self.makeParser(t.index.tokens, ctx), bp2 = self.makeParser(t.body.tokens, ctx);
        var iv = ip.parseAll(), bv2 = bp2.parseAll();
        if (iv.v === 0) err('Math ERROR');
        if (bv2.v < 0) {
          if (!Number.isInteger(iv.v) || Math.abs(iv.v) % 2 === 0) err('Math ERROR');
          return new CVal(-Math.pow(-bv2.v, 1 / iv.v), null);
        }
        return new CVal(Math.pow(bv2.v, 1 / iv.v), null);
      }
      if (t.t === 'logbase') {
        next();
        if (!t.base.tokens.length || !t.arg.tokens.length) err('Syntax ERROR');
        var baseP = self.makeParser(t.base.tokens, ctx), argP = self.makeParser(t.arg.tokens, ctx);
        return self.applyFunction('logbase', [baseP.parseAll(), argP.parseAll()]);
      }
      if (t.t === 'pow10' || t.t === 'expow') {
        next();
        if (!t.exp.tokens.length) err('Syntax ERROR');
        var ep = self.makeParser(t.exp.tokens, ctx);
        return self.applyFunction(t.t === 'pow10' ? 'pow10' : 'expow', [ep.parseAll()]);
      }
      if (t.t === 'expo') {
        next();
        if (!t.body.tokens.length) err('Syntax ERROR');
        return self.makeParser(t.body.tokens, ctx).parseAll();
      }
      err('Syntax ERROR');
    }
    return { parseAll: parseAll };
  };

  /* ================================================================== */
  /* Menus                                                               */
  /* ================================================================== */

  CasioFx83ESEngine.prototype.openModeMenu = function () {
    this.shift = false; this.alpha = false;
    this.menu = { type: 'mode', lines: ['1:COMP', '2:STAT', '3:TABLE'] };
  };

  CasioFx83ESEngine.prototype.openSetup = function () {
    this.menu = { type: 'setup', page: 1 };
  };

  CasioFx83ESEngine.prototype.openHypMenu = function () {
    this.menu = {
      type: 'hyp', title: 'HYP',
      lines: ['HYP', '1:sinh( 2:cosh(', '3:tanh( 4:sinh-1(', '5:cosh-1(', '6:tanh-1('],
      options: [
        { key: '1', name: 'sinh' }, { key: '2', name: 'cosh' }, { key: '3', name: 'tanh' },
        { key: '4', name: 'asinh' }, { key: '5', name: 'acosh' }, { key: '6', name: 'atanh' }
      ]
    };
  };

  CasioFx83ESEngine.prototype.openDrgMenu = function () {
    this.menu = { type: 'drg', title: 'DRG', lines: ['1:\u00b0   2:r   3:g'] };
  };

  CasioFx83ESEngine.prototype.openClrMenu = function () {
    this.menu = {
      type: 'clr', title: 'CLR',
      lines: ['1:Setup  2:Memory', '3:All']
    };
  };

  CasioFx83ESEngine.prototype.menuLines = function (menu) {
    if (!menu) return [];
    switch (menu.type) {
      case 'mode': return ['MODE', '', '1:COMP', '2:STAT', '3:TABLE'];
      case 'setup':
        if (menu.page === 1) return ['SETUP      \u25b6', '1:MthIO  2:LineIO', '3:Deg 4:Rad 5:Gra', '6:Fix 7:Sci 8:Norm'];
        return ['\u25c0 SETUP', '1:ab/c  2:d/c', '3:STAT  4:Disp', '5:CONT'];
      case 'hyp': return ['HYP', '1:sinh( 2:cosh(', '3:tanh( 4:sinh-1(', '5:cosh-1(', '6:tanh-1('];
      case 'drg': return ['DRG\u25b8', '', '1:\u00b0   2:r   3:g'];
      case 'clr': return ['CLR', '', '1:Setup 2:Memory', '3:All'];
      case 'confirm': return [menu.action === 'all' ? 'Reset All?' : menu.action === 'memory' ? 'Reset Memory?' : 'Reset Setup?', '', '=:Yes  AC:No'];
      case 'tabDigit': return [menu.target === 'FIX' ? 'Fix 0-9?' : 'Sci 0-9?', ''];
      case 'normChoice': return ['Norm', '', '1:Norm1  2:Norm2'];
      case 'statFreqChoice': return ['STAT FREQ', '', '1:ON   2:OFF'];
      case 'dotChoice': return ['Disp', '', '1:Dot  2:Comma'];
      case 'contrast':
        return ['CONTRAST', '', '\u25c0 ' + '\u2588'.repeat(Math.max(0, Math.min(8, menu.value))) + '\u00b7'.repeat(Math.max(0, 8 - menu.value)) + ' \u25b6', '= : Exit'];
      case 'statMenu': return menu.lines || ['STAT', '1:Type 2:Data', '3:Edit', '4:Sum  5:Var', '6:MinMax'];
      default: return [''];
    }
  };

  CasioFx83ESEngine.prototype.handleMenuKey = function (key) {
    var m = this.menu;
    if (!m) return;
    if (key === 'shift' || key === 'alpha') return; // ignore within menus
    if (key === 'ac') {
      // Cancel menu / go back one level.
      if (m.type === 'setup' || m.type === 'confirm' || m.type === 'clr' || m.type === 'contrast') { this.menu = null; return; }
      if (m.parent) { this.menu = m.parent; return; }
      this.menu = null;
      return;
    }
    if (m.type === 'mode') {
      if (key === '1') { this.menu = null; this.leaveToComp(); }
      else if (key === '2') { this.menu = null; this.enterStatMode(); }
      else if (key === '3') { this.menu = null; this.enterTableMode(); }
      return;
    }
    if (m.type === 'setup') {
      if (key === 'replay-right' || key === 'replay-down') { m.page = m.page === 1 ? 2 : 1; return; }
      if (key === 'replay-left' || key === 'replay-up') { m.page = m.page === 1 ? 2 : 1; return; }
      if (m.page === 1) {
        switch (key) {
          case '1': this.settings.io = 'MATH'; this.dropNonCalcState(); this.menu = null; return;
          case '2': this.settings.io = 'LINE'; this.dropNonCalcState(); this.menu = null; return;
          case '3': this.settings.angle = 'DEG'; this.menu = null; return;
          case '4': this.settings.angle = 'RAD'; this.menu = null; return;
          case '5': this.settings.angle = 'GRA'; this.menu = null; return;
          case '6': this.menu = { type: 'tabDigit', target: 'FIX', parent: m }; return;
          case '7': this.menu = { type: 'tabDigit', target: 'SCI', parent: m }; return;
          case '8': this.menu = { type: 'normChoice', parent: m }; return;
        }
      } else {
        switch (key) {
          case '1': this.settings.frac = 'ab/c'; this.menu = null; this.refreshResultInfo(); return;
          case '2': this.settings.frac = 'd/c'; this.menu = null; this.refreshResultInfo(); return;
          case '3': this.menu = { type: 'statFreqChoice', parent: m }; return;
          case '4': this.menu = { type: 'dotChoice', parent: m }; return;
          case '5': this.menu = { type: 'contrast', value: 4, parent: m }; return;
        }
      }
      return;
    }
    if (m.type === 'hyp') {
      for (var i = 0; i < m.options.length; i++) {
        if (key === m.options[i].key) {
          var name = m.options[i].name;
          this.menu = null;
          this.insertFunc(name);
          return;
        }
      }
      return;
    }
    if (m.type === 'drg') {
      if (key === '1' || key === '2' || key === '3') {
        var from = key === '1' ? 'd' : key === '2' ? 'r' : 'g';
        this.menu = null;
        this.insertDrgConversion(from);
      }
      return;
    }
    if (m.type === 'clr') {
      if (key === '1') this.menu = { type: 'confirm', action: 'setup', parent: null };
      else if (key === '2') this.menu = { type: 'confirm', action: 'memory', parent: null };
      else if (key === '3') this.menu = { type: 'confirm', action: 'all', parent: null };
      return;
    }
    if (m.type === 'confirm') {
      if (key === 'equals') { this.confirmClear(m.action); this.menu = null; }
      return;
    }
    if (m.type === 'tabDigit') {
      if (/^[0-9]$/.test(key)) {
        this.settings.type = m.target;
        this.settings.tab = Number(key);
        this.menu = null;
      }
      return;
    }
    if (m.type === 'normChoice') {
      if (key === '1') { this.settings.type = 'NORM'; this.settings.norm = 1; this.menu = null; }
      else if (key === '2') { this.settings.type = 'NORM'; this.settings.norm = 2; this.menu = null; }
      return;
    }
    if (m.type === 'statFreqChoice') {
      if (key === '1') { this.settings.statFreq = true; this.stat.data = []; this.menu = null; this.stat.screen = 'editor'; }
      else if (key === '2') { this.settings.statFreq = false; this.stat.data = []; this.menu = null; this.stat.screen = 'editor'; }
      return;
    }
    if (m.type === 'dotChoice') {
      if (key === '1') { this.settings.dot = '.'; this.menu = null; }
      else if (key === '2') { this.settings.dot = ','; this.menu = null; }
      return;
    }
    if (m.type === 'contrast') {
      if (key === 'replay-left') m.value = Math.max(1, m.value - 1);
      else if (key === 'replay-right') m.value = Math.min(8, m.value + 1);
      else if (key === 'equals' || key === 'ac') { this.menu = null; }
      return;
    }
    if (m.type.indexOf('stat') === 0) { this.handleStatMenuKey(key, m); return; }
  };

  CasioFx83ESEngine.prototype.leaveToComp = function () {
    this.calcMode = 'COMP';
    this.history = [];
    this.historyIndex = -1;
    this.stat = { type: null, data: [], screen: 'type', editorRow: 0, editorCol: 0, editorBuffer: null, menu: null, scroll: 0 };
    this.table = null;
    this.resetExpr();
  };

  CasioFx83ESEngine.prototype.dropNonCalcState = function () {
    this.history = [];
    this.historyIndex = -1;
    if (this.calcMode === 'STAT') { this.stat.data = []; this.stat.screen = 'type'; this.stat.type = null; this.stat.typeCursor = 0; }
    if (this.calcMode === 'TABLE') { this.table = null; this.resetExpr(); }
  };

  CasioFx83ESEngine.prototype.confirmClear = function (action) {
    if (action === 'memory') {
      this.variables = { A: 0, B: 0, C: 0, D: 0, X: 0, Y: 0, M: 0 };
      this.ans = 0; this.ansExact = null;
      this.resetExpr();
      return;
    }
    if (action === 'setup') {
      this.settings = { io: 'MATH', angle: 'DEG', norm: 1, type: 'NORM', tab: 0, frac: 'd/c', statFreq: false, dot: '.' };
      this.history = [];
      this.historyIndex = -1;
      this.resetExpr();
      return;
    }
    // all
    this.variables = { A: 0, B: 0, C: 0, D: 0, X: 0, Y: 0, M: 0 };
    this.ans = 0; this.ansExact = null;
    this.settings = { io: 'MATH', angle: 'DEG', norm: 1, type: 'NORM', tab: 0, frac: 'd/c', statFreq: false, dot: '.' };
    this.history = [];
    this.stat = { type: null, data: [], screen: 'type', editorRow: 0, editorCol: 0, editorBuffer: null, menu: null, scroll: 0 };
    this.calcMode = 'COMP';
    this.table = null;
    this.resetExpr();
  };

  /* ================================================================== */
  /* S-D, ENG and fraction format                                         */
  /* ================================================================== */

  CasioFx83ESEngine.prototype.refreshResultInfo = function () {
    if (this.resultShown && this.resultData) {
      var rd = this.resultData;
      rd.info = rd.exact ? buildExactInfo(rd.exact, this.settings.frac === 'ab/c') : rd.info;
      if (rd.autoExact) rd.view = 'exact';
    }
  };

  CasioFx83ESEngine.prototype.toggleSD = function () {
    if (!this.resultShown || !this.resultData) return;
    var rd = this.resultData;
    if (!rd.info && rd.exact) rd.info = buildExactInfo(rd.exact, this.settings.frac === 'ab/c');
    if (!rd.info) {
      // Try converting a simple decimal to a fraction (S-D on a decimal result).
      var approx = decimalToFraction(rd.value);
      if (approx) rd.info = approx.kind === 'fraction' ? approx : approx;
    }
    if (!rd.info) return;
    rd.engView = false;
    rd.dmsView = false;
    rd.view = rd.view === 'exact' ? 'decimal' : 'exact';
  };

  function decimalToFraction(v) {
    if (!isFinite(v) || Math.abs(v) > 999999) return null;
    var sign = v < 0 ? -1 : 1;
    var x = Math.abs(v);
    var h1 = 1, h2 = 0, k1 = 0, k2 = 1, b = x;
    for (var i = 0; i < 24; i++) {
      var a = Math.floor(b);
      var h = a * h1 + h2, k = a * k1 + k2;
      if (k > 999999) break;
      h2 = h1; h1 = h; k2 = k1; k1 = k;
      if (Math.abs(x - h / k) < 1e-11) break;
      var fr = b - a;
      if (fr < 1e-12) break;
      b = 1 / fr;
    }
    if (!k1) return null;
    var g = gcd(h1, k1);
    var n = sign * (h1 / g), d = k1 / g;
    if (d === 1) return null;
    if (Math.abs(x - Math.abs(n) / d) > 1e-10 * Math.max(1, x)) return null;
    var ex = exactRatTerm(n, d, false);
    return buildExactInfo(ex, false);
  }

  CasioFx83ESEngine.prototype.toggleFractionImproper = function () {
    if (this.resultShown && this.resultData && this.resultData.exact) {
      var rd = this.resultData;
      var info = buildExactInfo(rd.exact, this.settings.frac !== 'ab/c');
      if (info && (info.kind === 'fraction' || info.kind === 'mixed')) {
        this.settings.frac = this.settings.frac === 'ab/c' ? 'd/c' : 'ab/c';
        rd.info = buildExactInfo(rd.exact, this.settings.frac === 'ab/c');
        rd.view = 'exact';
      }
    }
  };

  CasioFx83ESEngine.prototype.toggleEng = function () {
    if (!this.resultShown || !this.resultData) return;
    var rd = this.resultData;
    var v = rd.value;
    if (v === 0) { rd.engView = false; return; }
    if (!rd.engView) {
      var e = Math.floor(Math.log10(Math.abs(v)));
      var e3 = Math.floor(e / 3) * 3;
      rd.engView = true; rd.engExp = e3;
      rd.view = 'decimal'; rd.dmsView = false;
      rd.engInfo = this.makeEngInfo(v, e3);
    } else {
      // Shift the decimal point one engineering step at a time.
      var nextExp = rd.engExp - 3;
      var absMant = Math.abs(v) / Math.pow(10, nextExp);
      if (absMant >= 1000) return;
      rd.engExp = nextExp;
      rd.engInfo = this.makeEngInfo(v, nextExp);
    }
  };

  CasioFx83ESEngine.prototype.applyEngShift = function () {
    if (!this.resultShown || !this.resultData) return;
    var rd = this.resultData;
    if (!rd.engView) return;
    var nextExp = rd.engExp + 3;
    var absMant = Math.abs(rd.value) / Math.pow(10, nextExp);
    if (absMant < 1) return;
    rd.engExp = nextExp;
    rd.engInfo = this.makeEngInfo(rd.value, nextExp);
  };

  CasioFx83ESEngine.prototype.makeEngInfo = function (v, exp) {
    var m = v / Math.pow(10, exp);
    var rounded = Number(m.toPrecision(10));
    var s = cleanZeros(String(rounded));
    var mant = s.replace('-', '');
    return { kind: 'sci', sign: rounded < 0, mant: mant, exp: exp, eng: true, text: (rounded < 0 ? '-' : '') + mant + '×10^' + exp };
  };

  /* ================================================================== */
  /* STO / RCL and memory                                                 */
  /* ================================================================== */

  var VAR_KEY_MAP = { neg: 'A', dms: 'B', hyp: 'C', sin: 'D', rparen: 'X', sd: 'Y', mplus: 'M' };

  CasioFx83ESEngine.prototype.beginStore = function () {
    this.stoPending = true;
    this.shift = false;
    if (this.resultShown) { /* keep display */ }
    else if (this.root.tokens.length === 0) { this.stoPending = false; }
  };

  CasioFx83ESEngine.prototype.currentValueForMemory = function () {
    if (this.resultShown && this.resultData) {
      return { v: this.resultData.value, ex: this.resultData.exact || null };
    }
    if (this.root.tokens.length) {
      var ctx = this.makeEvalContext();
      var val = this.makeParser(this.root.tokens, ctx).parseAll();
      return { v: val.v, ex: val.ex || null };
    }
    return { v: this.ans, ex: this.ansExact || null };
  };

  CasioFx83ESEngine.prototype.handleStore = function (key) {
    this.stoPending = false;
    var name = VAR_KEY_MAP[key];
    if (!name) return;
    try {
      var cur = this.currentValueForMemory();
      this.variables[name] = cur.v;
      this.ans = cur.v;
      this.ansExact = cur.ex;
      // Keep display on the stored value as a result.
      if (!this.resultShown) {
        var snap = this.cloneTokens(this.root.tokens);
        var editable = this.cloneTokensAsRoot(snap);
        this.resultData = this.buildResultData(new CVal(cur.v, cur.ex), snap, editable, false);
        this.resultShown = true;
        this.showCursor = false;
        this.history.push(this.resultData);
        this.historyIndex = -1;
      }
      this.lastStoreName = name;
    } catch (e) {
      this.errorMsg = e instanceof CalcError ? e.message : 'Syntax ERROR';
    }
  };

  CasioFx83ESEngine.prototype.handleRecall = function (key) {
    this.rclPending = false;
    var name = VAR_KEY_MAP[key];
    if (!name) return;
    if (this.resultShown) this.resetExpr();
    var val = this.variables[name] || 0;
    this.insertToken({ t: 'num', v: val, text: name, ex: null });
  };

  CasioFx83ESEngine.prototype.memoryCalc = function (sign) {
    try {
      var cur = this.currentValueForMemory();
      this.variables.M = this.variables.M + sign * cur.v;
      this.ans = cur.v; this.ansExact = cur.ex;
      if (!this.resultShown) {
        var snap = this.cloneTokens(this.root.tokens);
        var editable = this.cloneTokensAsRoot(snap);
        this.resultData = this.buildResultData(new CVal(cur.v, cur.ex), snap, editable, false);
        this.resultShown = true; this.showCursor = false;
        this.history.push(this.resultData);
        this.historyIndex = -1;
      }
    } catch (e) {
      this.errorMsg = e instanceof CalcError ? e.message : 'Syntax ERROR';
    }
  };

  /* ================================================================== */
  /* DMS and DRG                                                          */
  /* ================================================================== */

  CasioFx83ESEngine.prototype.insertDrgConversion = function (from) {
    if (this.resultShown) {
      this.resetExpr();
      this.insertToken({ t: 'const', name: 'Ans' });
    }
    this.insertToken({ t: 'post', op: 'drg:' + from });
  };

  CasioFx83ESEngine.prototype.applyDrgConversion = function (unit) {
    // Called by older menu flow if used; the menu inserts a token instead.
    var from = unit === 1 ? 'd' : unit === 2 ? 'r' : 'g';
    this.insertDrgConversion(from);
  };

  CasioFx83ESEngine.prototype.formatDmsText = function (v) {
    var sign = v < 0 ? '-' : '';
    var a = Math.abs(v);
    var deg = Math.floor(a + 1e-12);
    var rem = (a - deg) * 60;
    var min = Math.floor(rem + 1e-10);
    var sec = (rem - min) * 60;
    sec = Math.round(sec * 1e6) / 1e6;
    if (sec >= 60) { sec -= 60; min += 1; }
    if (min >= 60) { min -= 60; deg += 1; }
    var secStr;
    if (Math.abs(sec - Math.round(sec)) < 1e-7) secStr = String(Math.round(sec)) + '\u2033';
    else secStr = cleanZeros(sec.toFixed(4)) + '\u2033';
    return sign + deg + '\u00b0' + min + '\u2032' + secStr;
  };

  /* ================================================================== */
  /* STAT mode                                                            */
  /* ================================================================== */

  var STAT_TYPES = ['1VAR', 'A+BX', '_+CX2', 'lnX', 'e^X', 'AB^X', 'A^XB', '1/X'];
  var STAT_TYPE_LABELS = ['1:1-VAR', '2:A+BX', '3:_+CX2', '4:ln X', '5:e^X', '6:A*B^X', '7:A*X^B', '8:1/X'];

  CasioFx83ESEngine.prototype.enterStatMode = function () {
    this.calcMode = 'STAT';
    this.history = [];
    this.historyIndex = -1;
    this.stat = { type: null, data: [], screen: 'type', typeCursor: 0, editorRow: 0, editorCol: 0, editorBuffer: null, menu: null, scroll: 0 };
    this.resetExpr();
  };

  CasioFx83ESEngine.prototype.statIsPaired = function () {
    return this.stat.type && this.stat.type !== '1VAR';
  };

  CasioFx83ESEngine.prototype.pressStat = function (key) {
    var st = this.stat;
    if (key === 'shift') { this.shift = !this.shift; this.alpha = false; return; }
    if (key === 'alpha') { this.alpha = !this.alpha; this.shift = false; return; }
    // Shifted commands in stat screens
    if (this.shift) {
      this.shift = false;
      if (key === 'ac') { st.data = []; st.editorBuffer = null; st.editorRow = 0; st.editorCol = 0; return; }
      if (key === 'mode') { this.openSetup(); return; }
      if (key === '7' && st.type) { this.openStatMenu(); return; }
      if (key === '9') { this.openClrMenu(); return; }
      if (key === '1' && st.type) { this.openStatMenu(); return; }
      return;
    }
    if (st.screen === 'type') {
      if (key === 'mode') { this.openModeMenu(); return; }
      if (key === 'ac') { this.leaveToComp(); return; }
      if (key === 'replay-up') { st.typeCursor = (st.typeCursor + STAT_TYPES.length - 1) % STAT_TYPES.length; return; }
      if (key === 'replay-down') { st.typeCursor = (st.typeCursor + 1) % STAT_TYPES.length; return; }
      if (/^[1-8]$/.test(key)) {
        st.typeCursor = Number(key) - 1;
        this.selectStatType(STAT_TYPES[st.typeCursor]);
        return;
      }
      if (key === 'equals' || key === 'replay-right') { this.selectStatType(STAT_TYPES[st.typeCursor]); return; }
      return;
    }
    if (st.screen === 'editor') {
      this.pressStatEditor(key);
      return;
    }
    // calc screen goes through normal handling (handled by press caller).
  };

  CasioFx83ESEngine.prototype.selectStatType = function (type) {
    this.stat.type = type;
    this.stat.data = [];
    this.stat.screen = 'editor';
    this.stat.editorRow = 0; this.stat.editorCol = 0; this.stat.editorBuffer = null;
    this.stat.typeCursor = STAT_TYPES.indexOf(type);
  };

  CasioFx83ESEngine.prototype.statColumns = function () {
    var cols = [];
    if (this.statIsPaired()) { cols.push('X'); cols.push('Y'); }
    else cols.push('X');
    if (this.settings.statFreq) cols.push('FREQ');
    return cols;
  };

  CasioFx83ESEngine.prototype.pressStatEditor = function (key) {
    var st = this.stat;
    if (key === 'mode') { this.openModeMenu(); return; }
    if (key === 'del') {
      if (st.editorBuffer !== null) {
        st.editorBuffer = st.editorBuffer.slice(0, -1);
        if (st.editorBuffer === '') st.editorBuffer = null;
      }
      return;
    }
    if (key === 'ac') {
      if (st.editorBuffer !== null) { st.editorBuffer = null; return; }
      // Switch to STAT calculation screen (expression editing).
      st.screen = 'calc';
      this.resetExpr();
      return;
    }
    if (key === 'replay-up') {
      if (st.editorBuffer === null) st.editorRow = Math.max(0, st.editorRow - 1);
      return;
    }
    if (key === 'replay-down') {
      if (st.editorBuffer === null) st.editorRow = Math.min(st.data.length, st.editorRow + 1);
      return;
    }
    if (key === 'replay-left') {
      if (st.editorBuffer === null) st.editorCol = Math.max(0, st.editorCol - 1);
      return;
    }
    if (key === 'replay-right') {
      if (st.editorBuffer === null) st.editorCol = Math.min(this.statColumns().length - 1, st.editorCol + 1);
      return;
    }
    if (key === 'equals') {
      var text = st.editorBuffer === null ? null : st.editorBuffer;
      if (text === null) {
        // Commit zero in an empty cell, or just move on.
        text = '0';
      }
      try {
        var val = text === '0' ? 0 : this.evaluateSimpleText(text);
        if (!isFinite(val)) err('Math ERROR');
        var row = st.data[st.editorRow];
        var cols = this.statColumns();
        var colName = cols[st.editorCol];
        if (!row) {
          row = { x: 0, y: 0, freq: 1 };
          st.data.push(row);
        }
        if (colName === 'X') row.x = val;
        else if (colName === 'Y') row.y = val;
        else if (colName === 'FREQ') {
          if (!(val > 0) || !Number.isInteger(val)) err('Math ERROR');
          row.freq = val;
        }
        st.editorBuffer = null;
        st.editorRow = Math.min(st.data.length, st.editorRow + 1);
      } catch (e) {
        this.errorMsg = e instanceof CalcError ? e.message : 'Syntax ERROR';
      }
      return;
    }
    // Character input for the active cell
    if (/^[0-9]$/.test(key)) { st.editorBuffer = (st.editorBuffer || '') + key; return; }
    if (key === 'dot') { st.editorBuffer = (st.editorBuffer || '') + '.'; return; }
    if (key === 'neg') { st.editorBuffer = (st.editorBuffer || '') + '-'; return; }
    if (key === 'add') { st.editorBuffer = (st.editorBuffer || '') + '+'; return; }
    if (key === 'sub') { st.editorBuffer = (st.editorBuffer || '') + '-'; return; }
    if (key === 'mul') { st.editorBuffer = (st.editorBuffer || '') + '*'; return; }
    if (key === 'div') { st.editorBuffer = (st.editorBuffer || '') + '/'; return; }
    if (key === 'lparen') { st.editorBuffer = (st.editorBuffer || '') + '('; return; }
    if (key === 'rparen') { st.editorBuffer = (st.editorBuffer || '') + ')'; return; }
  };

  CasioFx83ESEngine.prototype.evaluateSimpleText = function (text) {
    // Convert a cell/limit expression string into tokens and evaluate.
    var tokens = [];
    var i = 0;
    var prevCanEnd = false;
    while (i < text.length) {
      var ch = text.charAt(i);
      if (ch === ' ') { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        tokens.push({ t: 'digit', ch: ch });
        prevCanEnd = true;
      } else if (ch === '+' || ch === '*' || ch === '/') {
        tokens.push({ t: 'op', op: ch === '*' ? '×' : ch === '/' ? '÷' : '+' });
        prevCanEnd = false;
      } else if (ch === '-') {
        if (prevCanEnd) { tokens.push({ t: 'op', op: '−' }); prevCanEnd = false; }
        else tokens.push({ t: 'neg' });
      } else if (ch === '(') { tokens.push({ t: 'lparen' }); prevCanEnd = false; }
      else if (ch === ')') { tokens.push({ t: 'rparen' }); prevCanEnd = true; }
      else if (ch === 'E' || ch === 'e') {
        // simple exponent suffix: 2E3 -> 2×10^3 via sci template is complex;
        // treat as syntax error for now
        err('Syntax ERROR');
      } else {
        err('Syntax ERROR');
      }
      i++;
    }
    var ctx = this.makeEvalContext();
    var val = this.makeParser(tokens, ctx).parseAll();
    return val.v;
  };

  CasioFx83ESEngine.prototype.openStatMenu = function () {
    if (this.calcMode !== 'STAT' || !this.stat.type) return;
    this.shift = false;
    var paired = this.statIsPaired();
    this.menu = {
      type: 'statMenu', level: 0,
      lines: paired ? ['STAT MENU', '1:Type 2:Data 3:Edit', '4:Sum 5:Var', '6:MinMax 7:Reg'] : ['STAT MENU', '1:Type 2:Data', '3:Edit', '4:Sum 5:Var', '6:MinMax']
    };
  };

  CasioFx83ESEngine.prototype.statSubMenu = function (level) {
    var st = this.stat, paired = this.statIsPaired();
    if (level === 3) return { type: 'statSub', level: 3, lines: ['EDIT', '', '1:Ins  2:Del-A'], options: [{ k: '1', label: 'Ins', action: 'ins' }, { k: '2', label: 'Del-A', action: 'delall' }] };
    if (level === 4) {
      var opts = [
        { k: '1', label: 'Σx²', stat: 'sumx2' }, { k: '2', label: 'Σx', stat: 'sumx' }
      ];
      if (paired) {
        opts.push({ k: '3', label: 'Σy²', stat: 'sumy2' }, { k: '4', label: 'Σy', stat: 'sumy' }, { k: '5', label: 'Σxy', stat: 'sumxy' },
          { k: '6', label: 'Σx³', stat: 'sumx3' }, { k: '7', label: 'Σx²y', stat: 'sumx2y' }, { k: '8', label: 'Σx⁴', stat: 'sumx4' });
      }
      return { type: 'statSub', level: 4, lines: ['SUM', paired ? '1:Σx² 2:Σx 3:Σy²' : '1:Σx²  2:Σx', paired ? '4:Σy 5:Σxy 6:Σx³' : '', paired ? '7:Σx²y 8:Σx⁴' : ''], options: opts };
    }
    if (level === 5) {
      var opts2 = [
        { k: '1', label: 'n', stat: 'n' }, { k: '2', label: 'x̄', stat: 'xbar' }, { k: '3', label: 'σx', stat: 'sigmax' }, { k: '4', label: 'sx', stat: 'sx' }
      ];
      if (paired) opts2.push({ k: '5', label: 'ȳ', stat: 'ybar' }, { k: '6', label: 'σy', stat: 'sigmay' }, { k: '7', label: 'sy', stat: 'sy' });
      return { type: 'statSub', level: 5, lines: ['VAR', paired ? '1:n 2:x̄ 3:σx 4:sx' : '1:n 2:x̄ 3:σx 4:sx', paired ? '5:ȳ 6:σy 7:sy' : ''], options: opts2 };
    }
    if (level === 6) {
      var opts3 = [{ k: '1', label: 'minX', stat: 'minx' }, { k: '2', label: 'maxX', stat: 'maxx' }];
      if (paired) opts3.push({ k: '3', label: 'minY', stat: 'miny' }, { k: '4', label: 'maxY', stat: 'maxy' });
      return { type: 'statSub', level: 6, lines: ['MINMAX', paired ? '1:minX 2:maxX' : '1:minX 2:maxX', paired ? '3:minY 4:maxY' : ''], options: opts3 };
    }
    if (level === 7) {
      var opts4;
      var extra = '';
      if (st.type === '_+CX2') {
        opts4 = [
          { k: '1', label: 'A', stat: 'rega' }, { k: '2', label: 'B', stat: 'regb' }, { k: '3', label: 'C', stat: 'regc' },
          { k: '4', label: 'x1', stat: 'xest' }, { k: '5', label: 'x2', stat: 'xest2' }, { k: '6', label: 'ŷ', stat: 'yest' }
        ];
        extra = '4:x1 5:x2 6:ŷ';
      } else {
        opts4 = [
          { k: '1', label: 'A', stat: 'rega' }, { k: '2', label: 'B', stat: 'regb' }, { k: '3', label: 'r', stat: 'regr' },
          { k: '4', label: 'x̂', stat: 'xest' }, { k: '5', label: 'ŷ', stat: 'yest' }
        ];
        extra = '4:x̂ 5:ŷ';
      }
      return { type: 'statSub', level: 7, lines: ['REG', '1:A 2:B 3:' + (st.type === '_+CX2' ? 'C' : 'r'), extra], options: opts4 };
    }
    return null;
  };

  CasioFx83ESEngine.prototype.handleStatMenuKey = function (key, menu) {
    if (key === 'ac') {
      if (menu.level > 0) this.menu = { type: 'statMenu', level: 0, lines: this.menuLines({ type: 'statMenu' }) };
      else this.menu = null;
      if (this.stat.screen !== 'calc') { /* stay in current screen */ }
      return;
    }
    if (menu.type === 'statSub') {
      for (var i = 0; i < menu.options.length; i++) {
        if (key === menu.options[i].k) {
          var opt = menu.options[i];
          this.menu = null;
          if (opt.action === 'delall') { this.stat.data = []; this.stat.screen = 'editor'; this.stat.editorRow = 0; this.stat.editorCol = 0; this.stat.editorBuffer = null; return; }
          if (opt.action === 'ins') {
            this.stat.screen = 'editor';
            this.stat.data.splice(Math.min(this.stat.editorRow, this.stat.data.length), 0, { x: 0, y: 0, freq: 1 });
            return;
          }
          if (opt.stat) {
            this.stat.screen = 'calc';
            if (this.resultShown) this.resetExpr();
            if (this.root.tokens.length === 0) {
              this.insertToken({ t: 'stat', name: opt.stat });
            } else {
              this.insertToken({ t: 'stat', name: opt.stat });
            }
          }
          return;
        }
      }
      return;
    }
    // Top-level stat menu
    if (key === '1') { this.menu = null; this.stat.type = null; this.stat.screen = 'type'; this.stat.typeCursor = 0; return; }
    if (key === '2') { this.menu = null; this.stat.screen = 'editor'; return; }
    if (key >= '3' && key <= '7') {
      var sub = this.statSubMenu(Number(key));
      if (sub) {
        sub.parentTop = true;
        this.menu = sub;
      }
      return;
    }
  };

  CasioFx83ESEngine.prototype.statSums = function () {
    var n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxxx = 0, sxxy = 0, sxxxx = 0;
    var minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    for (var i = 0; i < this.stat.data.length; i++) {
      var d = this.stat.data[i];
      var f = this.settings.statFreq ? (d.freq === undefined ? 1 : d.freq) : 1;
      if (!(f > 0)) continue;
      var x = d.x, y = this.statIsPaired() ? (d.y || 0) : 0;
      n += f; sx += x * f; sy += y * f;
      sxx += x * x * f; syy += y * y * f; sxy += x * y * f;
      sxxx += x * x * x * f; sxxy += x * x * y * f; sxxxx += x * x * x * x * f;
      if (x < minx) minx = x; if (x > maxx) maxx = x;
      if (this.statIsPaired()) { if (y < miny) miny = y; if (y > maxy) maxy = y; }
    }
    return { n: n, sx: sx, sy: sy, sxx: sxx, syy: syy, sxy: sxy, sxxx: sxxx, sxxy: sxxy, sxxxx: sxxxx, minx: minx, maxx: maxx, miny: miny, maxy: maxy };
  };

  CasioFx83ESEngine.prototype.statLinear = function (xs, ys, fs) {
    var n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (var i = 0; i < xs.length; i++) {
      var f = fs[i];
      n += f; sx += xs[i] * f; sy += ys[i] * f; sxx += xs[i] * xs[i] * f; syy += ys[i] * ys[i] * f; sxy += xs[i] * ys[i] * f;
    }
    var den = n * sxx - sx * sx;
    var b = den === 0 ? NaN : (n * sxy - sx * sy) / den;
    var a = (sy - b * sx) / n;
    var rden = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
    var r = rden === 0 ? NaN : (n * sxy - sx * sy) / rden;
    return { a: a, b: b, r: r, n: n, sx: sx, sy: sy };
  };

  CasioFx83ESEngine.prototype.statFit = function () {
    var data = this.stat.data;
    var type = this.stat.type;
    var xs = [], ys = [], fs = [];
    for (var i = 0; i < data.length; i++) {
      var f = this.settings.statFreq ? (data[i].freq === undefined ? 1 : data[i].freq) : 1;
      if (!(f > 0)) continue;
      xs.push(data[i].x); ys.push(this.statIsPaired() ? (data[i].y || 0) : 0); fs.push(f);
    }
    if (!xs.length) err('Math ERROR');
    if (type === '1VAR') {
      return { kind: '1VAR' };
    }
    if (type === 'A+BX') {
      var lin = this.statLinear(xs, ys, fs);
      return { kind: 'lin', a: lin.a, b: lin.b, r: lin.r };
    }
    if (type === '_+CX2') {
      // Normal equations for y = A + Bx + Cx²
      var sums = this.statSums();
      var n = sums.n;
      if (n < 3) err('Math ERROR');
      var M = [
        [n, sums.sx, sums.sxx, sums.sy],
        [sums.sx, sums.sxx, sums.sxxx, sums.sxy],
        [sums.sxx, sums.sxxx, sums.sxxxx, sums.sxxy]
      ];
      // Gaussian elimination
      for (var c = 0; c < 3; c++) {
        var piv = c;
        for (var r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
        if (Math.abs(M[piv][c]) < 1e-15) err('Math ERROR');
        var tmp = M[c]; M[c] = M[piv]; M[piv] = tmp;
        for (var r2 = 0; r2 < 3; r2++) {
          if (r2 === c) continue;
          var factor = M[r2][c] / M[c][c];
          for (var k = c; k < 4; k++) M[r2][k] -= factor * M[c][k];
        }
      }
      var A = M[0][3] / M[0][0], B = M[1][3] / M[1][1], C = M[2][3] / M[2][2];
      return { kind: 'quad', a: A, b: B, c: C };
    }
    // Transformable regressions
    var tx = [], ty = [], tf = fs.slice();
    for (var j = 0; j < xs.length; j++) {
      var x = xs[j], y = ys[j];
      if (type === 'lnX') { if (!(x > 0)) err('Math ERROR'); tx.push(Math.log(x)); ty.push(y); }
      else if (type === 'e^X') { if (!(y > 0)) err('Math ERROR'); tx.push(x); ty.push(Math.log(y)); }
      else if (type === 'AB^X') { if (!(x > 0) || !(y > 0)) err('Math ERROR'); tx.push(Math.log(x)); ty.push(Math.log(y)); }
      else if (type === 'A^XB') { if (!(x > 0)) err('Math ERROR'); tx.push(Math.log(x)); ty.push(Math.log(y)); }
      else if (type === '1/X') { if (x === 0) err('Math ERROR'); tx.push(1 / x); ty.push(y); }
    }
    var tl = this.statLinear(tx, ty, tf);
    if (type === 'lnX') return { kind: 'ln', a: tl.a, b: tl.b, r: tl.r };
    if (type === 'e^X') return { kind: 'exp', a: Math.exp(tl.a), b: tl.b, r: tl.r };
    if (type === 'AB^X') return { kind: 'abx', a: Math.exp(tl.a), b: Math.exp(tl.b), r: tl.r };
    if (type === 'A^XB') return { kind: 'axb', a: Math.exp(tl.a), b: tl.b, r: tl.r };
    if (type === '1/X') return { kind: 'inv', a: tl.a, b: tl.b, r: tl.r };
  };

  CasioFx83ESEngine.prototype.statPredY = function (x, fit) {
    switch (fit.kind) {
      case 'lin': return fit.a + fit.b * x;
      case 'quad': return fit.a + fit.b * x + fit.c * x * x;
      case 'ln': if (!(x > 0)) err('Math ERROR'); return fit.a + fit.b * Math.log(x);
      case 'exp': return fit.a * Math.exp(fit.b * x);
      case 'abx': return fit.a * Math.pow(fit.b, x);
      case 'axb': if (!(x > 0)) err('Math ERROR'); return fit.a * Math.pow(x, fit.b);
      case 'inv': if (x === 0) err('Math ERROR'); return fit.a + fit.b / x;
    }
    err('Math ERROR');
  };

  CasioFx83ESEngine.prototype.statValue = function (name) {
    if (!this.stat.type) err('Math ERROR');
    if (!this.stat.data.length) err('Math ERROR');
    var s = this.statSums();
    var n = s.n;
    if (!(n > 0)) err('Math ERROR');
    var xbar = s.sx / n, ybar = s.sy / n;
    switch (name) {
      case 'n': return n;
      case 'sumx': return s.sx;
      case 'sumx2': return s.sxx;
      case 'sumx3': return s.sxxx;
      case 'sumx4': return s.sxxxx;
      case 'sumx2y': return s.sxxy;
      case 'sumy': return s.sy;
      case 'sumy2': return s.syy;
      case 'sumxy': return s.sxy;
      case 'xbar': return xbar;
      case 'ybar': return ybar;
      case 'sigmax': return Math.sqrt(Math.max(0, (s.sxx - n * xbar * xbar) / n));
      case 'sx': if (n <= 1) err('Math ERROR'); return Math.sqrt(Math.max(0, (s.sxx - n * xbar * xbar) / (n - 1)));
      case 'sigmay': return Math.sqrt(Math.max(0, (s.syy - n * ybar * ybar) / n));
      case 'sy': if (n <= 1) err('Math ERROR'); return Math.sqrt(Math.max(0, (s.syy - n * ybar * ybar) / (n - 1)));
      case 'minx': return s.minx;
      case 'maxx': return s.maxx;
      case 'miny': return s.miny;
      case 'maxy': return s.maxy;
    }
    var fit = this.statFit();
    switch (name) {
      case 'rega': if (fit.a === undefined) err('Math ERROR'); return fit.a;
      case 'regb': if (fit.b === undefined) err('Math ERROR'); return fit.b;
      case 'regc': if (fit.c === undefined) err('Math ERROR'); return fit.c;
      case 'regr': if (fit.r === undefined || isNaN(fit.r)) err('Math ERROR'); return fit.r;
      case 'yest': return this.statPredY(this._predInput || 0, fit);
      case 'xest': case 'xest2': {
        var y = this._predInput || 0;
        if (fit.kind === 'lin') { if (fit.b === 0) err('Math ERROR'); return (y - fit.a) / fit.b; }
        if (fit.kind === 'ln') { if (fit.b === 0) err('Math ERROR'); return Math.exp((y - fit.a) / fit.b); }
        if (fit.kind === 'exp' || fit.kind === 'abx') {
          var base = fit.kind === 'exp' ? Math.E : fit.b;
          if (!(y / fit.a > 0) || base === 1 || base <= 0) err('Math ERROR');
          return Math.log(y / fit.a) / Math.log(base);
        }
        if (fit.kind === 'axb') { if (fit.b === 0 || !(y / fit.a > 0)) err('Math ERROR'); return Math.pow(y / fit.a, 1 / fit.b); }
        if (fit.kind === 'inv') { if (y - fit.a === 0) err('Math ERROR'); return fit.b / (y - fit.a); }
        if (fit.kind === 'quad') {
          // Solve c x² + b x + (a - y) = 0
          var A = fit.c, B = fit.b, C = fit.a - y;
          if (Math.abs(A) < 1e-15) { if (B === 0) err('Math ERROR'); return -C / B; }
          var disc = B * B - 4 * A * C;
          if (disc < 0) err('Math ERROR');
          var r1 = (-B + Math.sqrt(disc)) / (2 * A), r2 = (-B - Math.sqrt(disc)) / (2 * A);
          return name === 'xest2' ? Math.min(r1, r2) : Math.max(r1, r2);
        }
        err('Math ERROR');
      }
    }
    err('Math ERROR');
  };

  /* ================================================================== */
  /* TABLE mode                                                           */
  /* ================================================================== */

  CasioFx83ESEngine.prototype.enterTableMode = function () {
    this.calcMode = 'TABLE';
    this.history = [];
    this.historyIndex = -1;
    this.root = container('root', null, null, -1);
    this.cursor = { container: this.root, index: 0 };
    this.resultShown = false;
    this.resultData = null;
    this.errorMsg = null;
    this.stoPending = false; this.rclPending = false; this.drgPending = false;
    this.table = { state: 'f', fTokens: this.root.tokens, fRoot: this.root, fCursor: this.cursor, start: null, end: null, step: null, input: '', sets: {}, tableData: null, scroll: 0 };
  };

  CasioFx83ESEngine.prototype.pressTable = function (key) {
    var tb = this.table;
    if (!tb) { this.enterTableMode(); tb = this.table; }
    if (this.shift) {
      // Shifted functions while editing f(x) behave as in COMP.
      if (tb.state === 'f') {
        this.shift = false;
        if (key === 'ac') { this.shift = true; this.press('ac'); return; }
        this.handleShiftedKey(key);
        return;
      }
      this.shift = false;
      if (key === 'mode') { this.openSetup(); return; }
      if (key === 'ac') { /* fallthrough handled below as shift+ac off already checked in press() */ }
      return;
    }
    if (this.alpha) {
      this.alpha = false;
      if (tb.state === 'f') this.handleAlphaKey(key);
      return;
    }
    if (tb.state === 'f') {
      if (key === 'equals') {
        if (this.root.tokens.length) {
          tb.fTokens = this.root.tokens;
          tb.fRoot = this.root; tb.fCursor = this.cursor;
          tb.state = 'start'; tb.input = ''; tb.sets = { start: 1, end: 5, step: 1 };
          this.shift = false;
        }
        return;
      }
      if (key === 'mode') { this.openModeMenu(); return; }
      if (key === 'ac') {
        this.root = container('root', null, null, -1);
        this.cursor = { container: this.root, index: 0 };
        tb.fTokens = this.root.tokens; tb.fRoot = this.root; tb.fCursor = this.cursor;
        this.resultShown = false; this.resultData = null;
        return;
      }
      this.handleNormalKey(key);
      tb.fTokens = this.root.tokens; tb.fRoot = this.root; tb.fCursor = this.cursor;
      return;
    }
    if (tb.state === 'start' || tb.state === 'end' || tb.state === 'step') {
      if (key === 'mode') { this.openModeMenu(); return; }
      if (key === 'ac') { tb.state = 'f'; tb.input = ''; this.root = tb.fRoot; this.cursor = tb.fCursor; this.resultShown = false; this.resultData = null; return; }
      if (key === 'del') { tb.input = tb.input.slice(0, -1); return; }
      if (/^[0-9.]$/.test(key)) { tb.input += key; return; }
      if (key === 'neg' || key === 'sub') {
        if (tb.input === '' || tb.input.charAt(0) === '-') tb.input = tb.input === '' ? '-' : tb.input.slice(1);
        else tb.input = '-' + tb.input;
        return;
      }
      if (key === 'equals') {
        try {
          var def = tb.state === 'start' ? 1 : tb.state === 'end' ? 5 : 1;
          var val = tb.input === '' ? def : this.evaluateSimpleText(tb.input);
          if (!isFinite(val)) err('Math ERROR');
          tb.sets[tb.state] = val;
          tb.input = '';
          if (tb.state === 'start') { tb.state = 'end'; return; }
          if (tb.state === 'end') { tb.state = 'step'; return; }
          // generate table
          var a = tb.sets.start, b = tb.sets.end, h = tb.sets.step;
          if (!(h > 0) || b < a) err('Math ERROR');
          var count = Math.floor((b - a) / h + 1e-9) + 1;
          if (count > 30) err('Math ERROR');
          var rows = [];
          for (var i = 0; i < count; i++) {
            var x = a + i * h;
            // guard against tiny floating drift
            var ctx = this.makeEvalContext();
            var vars = {};
            for (var vn in this.variables) vars[vn] = this.variables[vn];
            vars.X = x;
            ctx.vars = vars;
            var yy = this.makeParser(tb.fTokens, ctx).parseAll();
            rows.push({ x: x, y: yy.v });
          }
          tb.tableData = rows;
          tb.state = 'result'; tb.scroll = 0;
          this.variables.X = a;
        } catch (e) {
          this.errorMsg = e instanceof CalcError ? e.message : 'Syntax ERROR';
        }
        return;
      }
      return;
    }
    if (tb.state === 'result') {
      if (key === 'mode') { this.openModeMenu(); return; }
      if (key === 'ac') { tb.state = 'f'; tb.tableData = null; this.root = tb.fRoot; this.cursor = tb.fCursor; this.resultShown = false; this.resultData = null; return; }
      if (key === 'replay-up') { tb.scroll = Math.max(0, tb.scroll - 1); return; }
      if (key === 'replay-down') { tb.scroll = Math.min(Math.max(0, tb.tableData.length - 1), tb.scroll + 1); return; }
      return;
    }
  };

  CasioFx83ESEngine.prototype.pressTableEquals = function () {};

  /* ================================================================== */
  /* Result presentation helpers                                          */
  /* ================================================================== */

  function exactInfoSummary(info) {
    if (!info) return '';
    var sign = info.sign ? '-' : '';
    switch (info.kind) {
      case 'fraction': return sign + info.n + '/' + info.d;
      case 'mixed': return sign + info.whole + ' ' + info.n + '/' + info.d;
      case 'pi': return sign + (info.n === 1 && info.d === 1 ? '' : info.n) + '\u03c0';
      case 'piFrac': return sign + (info.n === 1 ? '' : info.n) + '\u03c0/' + info.d;
      case 'sqrt': {
        var num = (info.n === 1 ? '' : info.n) + '\u221a' + info.r;
        return sign + (info.d === 1 ? num : num + '/' + info.d);
      }
      case 'sum': {
        var out = '';
        for (var i = 0; i < info.parts.length; i++) {
          var p = info.parts[i];
          var val = p.value;
          var term = p.kind === 'sqrtTerm' ? (Math.abs(val) === 1 ? '' : Math.abs(val)) + '\u221a' + p.r : String(Math.abs(val));
          if (i === 0) out += (val < 0 ? '-' : '') + term;
          else out += (val < 0 ? ' \u2212 ' : ' + ') + term;
        }
        return out;
      }
      default: return '';
    }
  }

  CasioFx83ESEngine.prototype.resolveResultInfo = function (rd) {
    if (!rd) return null;
    if (rd.dmsView) {
      var text = this.formatDmsText(rd.value);
      return { kind: 'dms', text: text };
    }
    if (rd.engView && rd.engInfo) return rd.engInfo;
    if (rd.view === 'exact' && rd.info) return rd.info;
    return decimalDisplayInfo(rd.value, this.settings);
  };

  CasioFx83ESEngine.prototype.resultPlainText = function (rd) {
    var info = this.resolveResultInfo(rd);
    if (!info) return '';
    if (info.kind === 'decimal' || info.kind === 'sci' || info.kind === 'dms') return info.text;
    return exactInfoSummary(info);
  };

  /* ================================================================== */
  /* Expression text rendering for summary and simple display             */
  /* ================================================================== */

  function tokenText(tok) {
    switch (tok.t) {
      case 'digit': return tok.ch;
      case 'num': return tok.text !== undefined ? tok.text : String(tok.v);
      case 'op': return tok.op === '×' ? '×' : tok.op === '÷' ? '÷' : tok.op === '−' ? '−' : tok.op;
      case 'neg': return '-';
      case 'lparen': return '(';
      case 'rparen': return ')';
      case 'comma': return ',';
      case 'const': return tok.name === 'pi' ? 'π' : tok.name === 'Ran#' ? 'Ran#' : tok.name;
      case 'var': return tok.name;
      case 'func': return funcDisplay(tok.name);
      case 'post':
        if (tok.op === 'sq') return '²';
        if (tok.op === 'cube') return '³';
        if (tok.op === 'inv') return '⁻¹';
        if (tok.op === 'fact') return '!';
        if (tok.op === 'pct') return '%';
        if (tok.op === 'dms') return '°';
        if (tok.op.indexOf('drg:') === 0) return '▸' + (tok.op === 'drg:r' ? 'r' : tok.op === 'drg:g' ? 'g' : '°');
        return '';
      case 'stat': return statDisplay(tok.name);
      case 'frac': return '(' + tokensText(tok.num.tokens) + ')/(' + tokensText(tok.den.tokens) + ')';
      case 'mixed': return tokensText(tok.whole.tokens) + ' ' + tokensText(tok.num.tokens) + '/' + tokensText(tok.den.tokens);
      case 'sqrt': return '√(' + tokensText(tok.body.tokens) + ')';
      case 'root': return tokensText(tok.index.tokens) + '√(' + tokensText(tok.body.tokens) + ')';
      case 'logbase': return 'log(' + tokensText(tok.base.tokens) + ',' + tokensText(tok.arg.tokens) + ')';
      case 'pow10': return '10^(' + tokensText(tok.exp.tokens) + ')';
      case 'expow': return 'e^(' + tokensText(tok.exp.tokens) + ')';
      case 'sci': return '×10^(' + tokensText(tok.exp.tokens) + ')';
      case 'expo': return '^(' + tokensText(tok.body.tokens) + ')';
      default: return '';
    }
  }

  function tokensText(tokens) {
    var s = '';
    for (var i = 0; i < tokens.length; i++) s += tokenText(tokens[i]);
    return s;
  }

  function funcDisplay(name) {
    var map = {
      asin: 'sin\u207b\u00b9', acos: 'cos\u207b\u00b9', atan: 'tan\u207b\u00b9',
      asinh: 'sinh\u207b\u00b9', acosh: 'cosh\u207b\u00b9', atanh: 'tanh\u207b\u00b9'
    };
    return map[name] || name;
  }

  function statDisplay(name) {
    var map = {
      xbar: 'x\u0304', ybar: 'y\u0304', sigmax: '\u03c3x', sigmay: '\u03c3y', sx: 'sx', sy: 'sy',
      sumx: '\u03a3x', sumx2: '\u03a3x\u00b2', sumx3: '\u03a3x\u00b3', sumx4: '\u03a3x\u2074', sumx2y: '\u03a3x\u00b2y',
      sumy: '\u03a3y', sumy2: '\u03a3y\u00b2', sumxy: '\u03a3xy', minx: 'minX', maxx: 'maxX', miny: 'minY', maxy: 'maxY',
      rega: 'A', regb: 'B', regc: 'C', regr: 'r', yest: 'y\u0302', xest: 'x\u0302', xest2: 'x\u03022'
    };
    return map[name] || name;
  }

  /* ================================================================== */
  /* Display snapshot                                                     */
  /* ================================================================== */

  CasioFx83ESEngine.prototype.getDisplay = function () {
    var d = {
      on: this.power, mode: this.calcMode,
      indicators: {
        shift: this.shift, alpha: this.alpha, m: this.variables.M !== 0,
        sto: this.stoPending, rcl: this.rclPending, stat: this.calcMode === 'STAT',
        angle: this.settings.angle === 'DEG' ? 'D' : this.settings.angle === 'RAD' ? 'R' : this.settings.angle === 'GRA' ? 'G' : '',
        fix: this.settings.type === 'FIX', sci: this.settings.type === 'SCI',
        math: this.settings.io === 'MATH',
        arrows: { left: false, right: false, up: this.history.length > 0 && this.calcMode === 'COMP', down: false },
        disp: false
      },
      screen: null,
      summary: ''
    };
    if (!this.power) { d.screen = { type: 'off' }; d.summary = 'Display off'; return d; }

    if (this.menu) {
      d.screen = { type: 'menu', menu: this.menu, lines: this.menuLines(this.menu) };
      d.summary = d.screen.lines.join(' ');
      return d;
    }
    if (this.errorMsg) {
      d.screen = { type: 'error', message: this.errorMsg };
      d.summary = this.errorMsg;
      return d;
    }

    if (this.calcMode === 'STAT') {
      var st = this.stat;
      if (st.screen === 'type') {
        d.screen = { type: 'statType', cursor: st.typeCursor || 0, labels: STAT_TYPE_LABELS };
        d.summary = 'Select statistical calculation type. ' + STAT_TYPE_LABELS.join(', ');
        return d;
      }
      if (st.screen === 'editor') {
        d.screen = {
          type: 'statEditor', statType: st.type, statTypeLabel: STAT_TYPE_LABELS[STAT_TYPES.indexOf(st.type)] || st.type,
          columns: this.statColumns(), data: st.data, row: st.editorRow, col: st.editorCol, buffer: st.editorBuffer,
          freqOn: this.settings.statFreq
        };
        var bufText = st.editorBuffer !== null ? st.editorBuffer : '';
        d.summary = 'STAT editor ' + st.type + ', row ' + (st.editorRow + 1) + ' column ' + this.statColumns()[st.editorCol] + (bufText ? ' input ' + bufText : '');
        return d;
      }
    }

    if (this.calcMode === 'TABLE' && this.table) {
      var tb = this.table;
      if (tb.state === 'start' || tb.state === 'end' || tb.state === 'step') {
        var label = tb.state === 'start' ? 'Start?' : tb.state === 'end' ? 'End?' : 'Step?';
        var val = tb.input !== '' ? tb.input : String(tb.state === 'start' ? 1 : tb.state === 'end' ? 5 : 1);
        d.screen = { type: 'tableSetup', state: tb.state, label: label, input: val, fText: tokensText(tb.fTokens) };
        d.summary = 'TABLE ' + label + ' ' + val + ' for f(x)=' + tokensText(tb.fTokens);
        return d;
      }
      if (tb.state === 'result') {
        d.screen = { type: 'tableResult', rows: tb.tableData, scroll: tb.scroll, fText: tokensText(tb.fTokens), start: tb.sets.start, end: tb.sets.end, step: tb.sets.step };
        d.summary = 'Table for f(x)=' + tokensText(tb.fTokens) + ': ' + tb.tableData.map(function (r) { return 'x=' + r.x + ' f=' + r.y; }).join('; ');
        return d;
      }
    }

    // Expression editing / result screen
    var editing = !this.resultShown;
    var cursorInfo = null;
    if (editing) {
      var cont = this.cursor.container, idx = this.cursor.index;
      // Determine REPLAY scroll arrows: count visible width? The renderer tells us;
      // expose the full tree and approximate arrows from token count.
      cursorInfo = { container: cont, index: idx };
      d.indicators.arrows.left = false;
      d.indicators.arrows.right = false;
    }
    var rd = this.resultShown ? this.resultData : null;
    d.screen = {
      type: 'expr',
      editing: editing,
      root: this.root,
      cursor: cursorInfo,
      resultShown: this.resultShown,
      resultData: rd,
      resultInfo: rd ? this.resolveResultInfo(rd) : null
    };
    if (editing) {
      d.summary = tokensText(this.root.tokens) + (cursorInfo ? '' : '');
    } else if (rd) {
      d.summary = tokensText(rd.tokens) + ' = ' + this.resultPlainText(rd);
    }
    return d;
  };

  /* Small helpers exposed for the view. */
  CasioFx83ESEngine.helpers = {
    statDisplay: statDisplay,
    exactInfoSummary: exactInfoSummary
  };

  return CasioFx83ESEngine;
});
