/*
 * Casio fx-570C (1985-1989) - logic emulation.
 *
 * Reference: Casio fx-570A / fx-570C / fx-991N Operating Instructions
 * (60-page two-up scan) and the collector photographs in docs/sources/casio-fx-570c.
 *
 * The calculator is an algebraic scientific machine with:
 *   - COMP, BASE-N, LR and SD modes
 *   - 10-digit mantissa and 2-digit exponent
 *   - six pending-operation levels and up to 18 nested parentheses
 *   - independent memory, six constant memories, nine physical constants
 *   - fractions, percentages, sexagesimal values, coordinate conversion
 *   - BASE-N arithmetic, conversions and logic
 *   - single-variable statistics and linear regression
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else {
    root.QalqEngines = root.QalqEngines || {};
    root.QalqEngines.CasioFx570C = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PI = 3.141592654;
  var FRAC_SEP = '\u231f';
  var MAX_PARENS = 18;

  var CONSTANTS = {
    1: 299792458,             // speed of light in vacuum, m/s
    2: 6.626176e-34,          // Planck constant, J s
    3: 6.672e-11,             // gravitational constant, N m^2/kg^2
    4: 1.6021892e-19,         // elementary charge, C
    5: 9.109534e-31,          // electron rest mass, kg
    6: 1.6605655e-27,         // atomic mass unit, kg
    7: 6.022045e23,           // Avogadro constant, mol^-1
    8: 1.380662e-23,          // Boltzmann constant, J/K
    9: 0.02241383             // molar volume at s.t.p., m^3/mol
  };

  /* Inner bit width and signed range for each BASE-N mode. */
  var BASE_INFO = {
    BIN: { bits: 10, min: -512, max: 511, suffix: 'b' },
    OCT: { bits: 30, min: -536870912, max: 536870911, suffix: 'o' },
    DEC: { bits: 32, min: -2147483648, max: 2147483647, suffix: 'd' },
    HEX: { bits: 32, min: -2147483648, max: 2147483647, suffix: 'H' }
  };

  /* ------------------------------------------------------------------ */
  /* Numeric and rational helpers                                         */
  /* ------------------------------------------------------------------ */

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function makeRat(n, d) {
    if (!isFinite(n) || !isFinite(d) || d === 0) return null;
    if (Math.floor(n) !== n || Math.floor(d) !== d) return null;
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  function ratValue(r) { return r.n / r.d; }

  function operand(v, rat) {
    return { v: v, rat: rat || null };
  }

  function clampZero(v) {
    return v === 0 ? 0 : v;
  }

  function sigDigits(v, sig) {
    var neg = v < 0;
    var s = Math.abs(v).toExponential(sig - 1);
    var p = s.indexOf('e');
    var mant = s.slice(0, p);
    var exp = parseInt(s.slice(p + 1), 10);
    var digits = mant.replace('.', '');
    return { neg: neg, digits: digits, exp: exp };
  }

  function sigDigitsTrunc(v, sig) {
    var neg = v < 0;
    var s = Math.abs(v).toExponential(14);
    var p = s.indexOf('e');
    var digits = s.slice(0, p).replace('.', '');
    var exp = parseInt(s.slice(p + 1), 10);
    return { neg: neg, digits: digits.slice(0, sig), exp: exp };
  }

  function trimFractionZeros(s) {
    if (s.indexOf('.') < 0) return s;
    s = s.replace(/0+$/, '');
    if (s.charAt(s.length - 1) === '.') return s;
    return s;
  }

  /* Build a plain decimal string from the significant-digit decomposition. */
  function plainFromParts(digits, exp) {
    var s;
    if (exp >= 0) {
      if (digits.length <= exp + 1) {
        s = digits + new Array(exp + 2 - digits.length).join('0') + '.';
      } else {
        s = digits.slice(0, exp + 1) + '.' + digits.slice(exp + 1);
      }
    } else {
      s = '0.' + new Array(-exp).join('0') + digits;
    }
    s = trimFractionZeros(s);
    if (s.indexOf('.') < 0) s += '.';
    return s;
  }

  function sciMantissa(digits, keepZeros, sig) {
    if (!keepZeros) digits = digits.replace(/0+$/, '');
    if (!digits) digits = '0';
    if (keepZeros && sig && digits.length < sig) {
      digits += new Array(sig - digits.length + 1).join('0');
    }
    var m = digits.charAt(0);
    if (digits.length > 1) m += '.' + digits.slice(1);
    else m += '.';
    return m;
  }

  function expParts(exp) {
    var a = Math.abs(exp);
    return { sign: exp < 0 ? '-' : '', digits: (a < 10 ? '0' : '') + String(a) };
  }

  function digitCount(s) {
    var m = String(s).match(/[0-9]/g);
    return m ? m.length : 0;
  }

  function cellsFromString(str, trailingDot) {
    // str excludes sign; returns array of {ch,dot} at most 10 positions.
    var cells = [];
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch === '.') {
        if (cells.length && cells[cells.length - 1].ch !== FRAC_SEP &&
            cells[cells.length - 1].ch !== '\u00b0' &&
            cells[cells.length - 1].ch !== '\u2032' &&
            cells[cells.length - 1].ch !== '\u2033') {
          cells[cells.length - 1].dot = true;
        } else {
          cells.push({ ch: '0', dot: true });
        }
      } else if (ch !== ' ') {
        cells.push({ ch: ch, dot: false });
      }
    }
    if (trailingDot && cells.length && !cells[cells.length - 1].dot) {
      var last = cells[cells.length - 1];
      if (/[0-9]/.test(last.ch)) last.dot = true;
    }
    return cells;
  }

  function padCells(cells) {
    while (cells.length < 10) cells.unshift({ ch: ' ', dot: false });
    if (cells.length > 10) cells = cells.slice(cells.length - 10);
    return cells;
  }

  function cellsSummary(cells, neg, exp, suffix) {
    var s = '';
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (c.ch !== ' ') s += c.ch;
      if (c.dot) s += '.';
    }
    if (neg) s = '-' + s;
    if (exp && exp.shown) {
      s += ' ' + (exp.sign === '-' ? '-' : '') + exp.digits;
    }
    if (suffix) s += ' ' + suffix;
    return s;
  }

  function engPlain(mant) {
    if (mant === 0) return '0.';
    var parts = sigDigits(mant, 10);
    var digits = parts.digits.replace(/0+$/, '');
    if (!digits) digits = '0';
    var plain = plainFromParts(digits, parts.exp);
    while (digitCount(plain) > 10 && digits.length > 1) {
      digits = digits.slice(0, -1);
      plain = plainFromParts(digits, parts.exp);
    }
    if (digitCount(plain) > 10) return null;
    return plain;
  }

  function numberCells(v, notation, engExp) {
    // Returns {cells, neg, exp, suffix, summary}
    var neg = v < 0 || (v === 0 && 1 / v < 0);
    var av = Math.abs(v);
    var cells, exp = { shown: false, sign: '', digits: '' };

    if (av === 0) {
      cells = padCells(cellsFromString('0.', false));
      return { cells: cells, neg: false, exp: exp, summary: '0.' };
    }

    if (engExp !== null && engExp !== undefined) {
      var mant = av / Math.pow(10, engExp);
      var strE = engPlain(mant);
      if (strE === null) strE = plainFromParts(sigDigits(mant, 10).digits, sigDigits(mant, 10).exp);
      cells = padCells(cellsFromString(strE, false));
      exp = { shown: true, sign: engExp < 0 ? '-' : '', digits: expParts(engExp).digits };
      return { cells: cells, neg: neg, exp: exp, summary: cellsSummary(cells, neg, exp, null) };
    }

    if (notation && notation.type === 'FIX') {
      var n = notation.digits;
      if (n === undefined) n = 2;
      var fixed = av.toFixed(n);
      if (digitCount(fixed) > 10) {
        // Too many digits for the fixed display: fall back to scientific notation.
        var partsF = sigDigits(av, 10);
        var mantF = sciMantissa(partsF.digits, false);
        var cF = padCells(cellsFromString(mantF));
        exp = { shown: true, sign: partsF.exp < 0 ? '-' : '', digits: expParts(partsF.exp).digits };
        return { cells: cF, neg: neg, exp: exp, summary: cellsSummary(cF, neg, exp, null) };
      }
      if (fixed.indexOf('.') < 0) fixed += '.';
      cells = padCells(cellsFromString(fixed));
      return { cells: cells, neg: neg, exp: exp, summary: cellsSummary(cells, neg, exp, null) };
    }

    if (notation && notation.type === 'SCI') {
      var sig = notation.digits === 0 ? 10 : (notation.digits || 10);
      var partsS = sigDigits(av, sig);
      var mantS = sciMantissa(partsS.digits, true, sig);
      cells = padCells(cellsFromString(mantS));
      exp = { shown: true, sign: partsS.exp < 0 ? '-' : '', digits: expParts(partsS.exp).digits };
      return { cells: cells, neg: neg, exp: exp, summary: cellsSummary(cells, neg, exp, null) };
    }

    // NORM: normal display when the plain form fits ten digit positions.
    // The leading zero of a value below one consumes one of the ten cells,
    // as do zeros between the decimal point and the first significant digit.
    var probe = sigDigits(av, 10);
    var e0 = probe.exp;
    var sig = e0 < 0 ? Math.max(1, 10 + e0) : 10;
    var parts = e0 < 0 ? sigDigitsTrunc(av, sig) : sigDigits(av, sig);
    var plain = plainFromParts(parts.digits, parts.exp);
    var ok = digitCount(plain) <= 10 && parts.exp >= -9 && parts.exp <= 9;
    if (ok) {
      cells = padCells(cellsFromString(plain));
      return { cells: cells, neg: neg, exp: exp, summary: cellsSummary(cells, neg, exp, null) };
    }
    var partsSci = sigDigits(av, 10);
    var mantSci = sciMantissa(partsSci.digits, false);
    cells = padCells(cellsFromString(mantSci));
    exp = { shown: true, sign: partsSci.exp < 0 ? '-' : '', digits: expParts(partsSci.exp).digits };
    return { cells: cells, neg: neg, exp: exp, summary: cellsSummary(cells, neg, exp, null) };
  }

  function fractionFits(rat, improper) {
    if (!rat) return null;
    if (rat.d <= 0) return null;
    var n = Math.abs(rat.n), d = rat.d;
    if (n === 0) return null;
    var whole = improper ? 0 : Math.trunc(n / d);
    var num = improper ? n : (n % d);
    if (num === 0) return null;
    if (whole > 999 || num > 999 || d > 999) return null;
    var sum = String(whole || 0).length + String(num).length + String(d).length;
    if (whole > 0) sum = String(whole).length + String(num).length + String(d).length;
    else sum = String(num).length + String(d).length;
    if (sum > 8) return null;
    var parts = [];
    if (whole > 0) parts.push(String(whole), FRAC_SEP, String(num), FRAC_SEP, String(d));
    else parts.push(String(num), FRAC_SEP, String(d));
    var str = parts.join('') + '.';
    return str;
  }

  function dmsString(v) {
    var neg = v < 0;
    var a = Math.abs(v);
    var deg = Math.floor(a + 1e-10);
    var rem = (a - deg) * 60;
    var min = Math.floor(rem + 1e-10);
    var sec = (rem - min) * 60;
    if (sec >= 59.9999999) { sec = 0; min += 1; }
    if (min >= 60) { min -= 60; deg += 1; }
    sec = Math.round(sec * 100) / 100;
    var secStr = String(sec);
    if (secStr.indexOf('.') >= 0) secStr = secStr.replace(/0+$/, '').replace(/\.$/, '.');
    if (sec === 0) secStr = '0';
    return (neg ? '-' : '') + deg + '\u00b0' + min + '\u2032' + secStr + '\u2033';
  }

  /* ------------------------------------------------------------------ */
  /* Engine                                                              */
  /* ------------------------------------------------------------------ */

  function CasioFx570CEngine() {
    this.reset();
  }

  CasioFx570CEngine.prototype.reset = function () {
    this.power = true;
    this.mode = 'COMP';
    this.angle = 'DEG';
    this.notation = { type: 'NORM', digits: 0 };
    this.base = 'DEC';
    this.mem = 0;
    this.kMem = [0, 0, 0, 0, 0, 0, 0];
    this.lastK = 1;
    this.kActive = false;
    this.yReg = 0;
    this.lastAnswer = 0;
    this.stats = { data: [], pairs: [], pendingX: null };
    this.fracImproper = false;
    this.fracUsed = false;
    this.error = null;
    this.errorMsg = null;
    this.clearFlags();
    this.clearWork();
  };

  CasioFx570CEngine.prototype.clearFlags = function () {
    this.shift = false;
    this.modePending = false;
    this.notationPending = null;
    this.koutPending = false;
    this.kinPending = false;
    this.hyp = 0; // 0 off, 1 hyperbolic, 2 inverse hyperbolic
  };

  CasioFx570CEngine.prototype.newEntry = function (raw) {
    return {
      raw: raw || '0',
      neg: false,
      expOn: false,
      expDigits: '',
      expNeg: false,
      frac: null
    };
  };

  CasioFx570CEngine.prototype.clearWork = function () {
    this.entry = this.newEntry();
    this.cur = null;
    this.values = [];
    this.ops = [];
    this.resultShown = false;
    this.fracView = false;
    this.fracUsed = false;
    this.dmsView = false;
    this.engExp = null;
    this.dmsEntry = null;
  };

  CasioFx570CEngine.prototype.raiseError = function (code, msg) {
    this.error = { code: code || 'E' };
    this.errorMsg = msg || 'Error';
    this.entry = null;
    this.cur = null;
    this.values = [];
    this.ops = [];
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
    this.fracImproper = this.fracImproper;
  };

  CasioFx570CEngine.prototype.clearErrorOnly = function () {
    this.error = null;
    this.errorMsg = null;
  };

  CasioFx570CEngine.prototype.checkRange = function (v) {
    if (!isFinite(v)) { this.raiseError('E', 'Overflow'); return false; }
    if (v !== 0 && Math.abs(v) >= 1e100) { this.raiseError('E', 'Overflow'); return false; }
    return true;
  };

  /* ------------------------------------------------------------------ */
  /* Key dispatch                                                        */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.press = function (key) {
    if (key === 'off') {
      this.power = false;
      this.shift = false;
      return this;
    }
    if (!this.power) {
      if (key === 'ac' || key === 'on') {
        this.power = true;
        this.clearFlags();
        this.clearWork();
      }
      return this;
    }
    if (this.error) {
      if (key === 'ac' || key === 'c') {
        this.clearErrorOnly();
        if (key === 'c') {
          // C releases a level error and keeps an intermediate result where possible.
          this.clearWork();
        } else {
          this.clearWork();
        }
      }
      return this;
    }

    if (key === 'shift') {
      this.shift = !this.shift;
      this.koutPending = false;
      this.kinPending = false;
      this.modePending = false;
      this.notationPending = null;
      return this;
    }

    var sh = this.shift;
    this.shift = false;

    if (this.modePending) {
      this.modePending = false;
      this.handleModeDigit(key);
      return this;
    }
    if (this.notationPending) {
      var nt = this.notationPending;
      this.notationPending = null;
      if (/^[0-9]$/.test(key)) {
        var d = parseInt(key, 10);
        if (nt === 'SCI' && d === 0) d = 10;
        this.notation = { type: nt, digits: d };
        this.fracView = false;
        this.dmsView = false;
        this.engExp = null;
      }
      return this;
    }
    if (this.koutPending) {
      this.koutPending = false;
      this.handleKoutDigit(key);
      return this;
    }
    if (this.kinPending) {
      this.kinPending = false;
      this.handleKinDigit(key);
      return this;
    }

    if (key === 'mode') {
      if (sh) return this;
      this.modePending = true;
      this.notationPending = null;
      this.fracView = false;
      return this;
    }

    if (key === 'kout') {
      if (sh) this.kinPending = true;
      else this.koutPending = true;
      return this;
    }

    if (key === 'ac') {
      if (sh) { this.kac(); return this; }
      this.clearWork();
      this.clearFlags();
      return this;
    }
    if (key === 'c') {
      this.clearEntry();
      return this;
    }
    if (key === 'hyp' && this.mode !== 'BASE-N') {
      if (sh) this.hyp = 2;
      else this.hyp = this.hyp ? 0 : 1;
      return this;
    }

    if (this.mode === 'BASE-N') {
      this.pressBaseN(key, sh);
      return this;
    }

    /* Aliases used by keyboards, demonstrations and tests. */
    if (key === 'pct') { this.percent(); return this; }
    if (key === 'rnd') { this.roundInternal(); return this; }
    if (key === 'ran') { this.randomNumber(); return this; }
    if (key === 'pi') { this.insertConstantValue(PI); return this; }
    if (key === 'xy') { this.dataPairKey(); return this; }
    if (key === 'xhat') { this.estimate('x'); return this; }
    if (key === 'yhat') { this.estimate('y'); return this; }

    if (key === 'min') { this.memoryStore(); return this; }
    if (key === 'mr') { this.memoryRecall(); return this; }

    if (key === 'eq') key = 'equals';

    if (/^[0-9]$/.test(key)) {
      if (sh) { this.shiftDigit(key); return this; }
      this.inputDigit(key);
      return this;
    }
    if (key === 'dot') {
      if (sh) this.randomNumber(); else this.inputDot();
      return this;
    }
    if (key === 'exp') {
      if (sh) this.insertConstantValue(PI); else this.inputExp();
      return this;
    }
    if (key === 'equals') {
      if (sh) this.percent(); else this.equalsKey();
      return this;
    }
    if (key === 'mplus') {
      if (sh) {
        if (this.mode === 'SD' || this.mode === 'LR') this.deleteData();
        else this.memoryMinus();
      } else {
        if (this.mode === 'SD' || this.mode === 'LR') this.dataEntry();
        else this.memoryPlus();
      }
      return this;
    }
    if (key === 'back') {
      if (!sh) this.backspace();
      return this;
    }
    if (key === 'neg') {
      if (sh) this.unary('cbrt');
      else if (this.mode === 'BASE-N') this.baseNegate();
      else this.signChange();
      return this;
    }
    if (key === 'recip') {
      if (sh) this.unary('fact');
      else this.unary('recip');
      return this;
    }
    if (key === 'sqrt') {
      if (sh) this.swapXY();
      else this.unary('sqrt');
      return this;
    }
    if (key === 'sq') {
      if (sh) this.swapK();
      else this.unary('sq');
      return this;
    }
    if (key === 'log') {
      if (sh) this.unary('pow10');
      else this.unary('log10');
      return this;
    }
    if (key === 'ln') {
      if (sh) this.unary('expE');
      else this.unary('ln');
      return this;
    }
    if (key === 'pow') {
      this.binaryOperator(sh ? 'root' : '^');
      return this;
    }
    if (key === 'frac') {
      if (sh) this.toggleImproper();
      else this.fractionKey();
      return this;
    }
    if (key === 'dms') {
      if (sh) this.toggleDmsView();
      else this.dmsKey();
      return this;
    }
    if (key === 'sin' || key === 'cos' || key === 'tan') {
      if (this.hyp) {
        var invHyp = this.hyp === 2;
        this.hyp = 0;
        this.unary((invHyp ? 'a' : '') + (key === 'sin' ? 'sinh' : key === 'cos' ? 'cosh' : 'tanh'));
      } else if (sh) {
        this.unary(key === 'sin' ? 'asin' : key === 'cos' ? 'acos' : 'atan');
      } else {
        this.unary(key);
      }
      return this;
    }
    if (key === 'lparen') {
      if (this.mode === 'LR') this.dataPairKey();
      else if (!sh) this.openParen();
      return this;
    }
    if (key === 'rparen') {
      if (this.mode === 'LR') {
        if (sh) this.estimate('x');
        else this.estimate('y');
      } else if (!sh) {
        this.closeParen();
      }
      return this;
    }
    if (key === 'eng') {
      if (sh) this.binaryOperator('nPr');
      else this.engineering(-3);
      return this;
    }
    if (key === 'engLeft') {
      if (sh) this.binaryOperator('nCr');
      else this.engineering(3);
      return this;
    }
    if (key === 'mul') { this.binaryOperator('\u00d7'); return this; }
    if (key === 'div') { this.binaryOperator('\u00f7'); return this; }
    if (key === 'add') {
      if (sh) this.binaryOperator('R\u2192P');
      else this.binaryOperator('+');
      return this;
    }
    if (key === 'sub') {
      if (sh) this.binaryOperator('P\u2192R');
      else this.binaryOperator('-');
      return this;
    }
    return this;
  };

  /* ------------------------------------------------------------------ */
  /* Mode selection, memories and constants                              */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.handleModeDigit = function (key) {
    if (!/^[0-9]$/.test(key)) return;
    var d = parseInt(key, 10);
    if (d >= 0 && d <= 3) {
      if (d === 0) this.mode = 'COMP';
      else if (d === 1) { this.mode = 'BASE-N'; this.base = 'DEC'; }
      else if (d === 2) this.mode = 'LR';
      else if (d === 3) this.mode = 'SD';
      this.clearErrorOnly();
      this.clearWork();
      this.clearFlags();
      return;
    }
    if (this.mode === 'BASE-N') return;
    if (d >= 4 && d <= 6) {
      this.angle = d === 4 ? 'DEG' : d === 5 ? 'RAD' : 'GRA';
      this.fracView = false;
      this.dmsView = false;
      this.engExp = null;
      return;
    }
    if (d === 7 || d === 8) {
      this.notationPending = d === 7 ? 'FIX' : 'SCI';
      return;
    }
    if (d === 9) {
      this.notation = { type: 'NORM', digits: 0 };
      this.engExp = null;
    }
  };

  CasioFx570CEngine.prototype.kac = function () {
    if (this.mode === 'SD' || this.mode === 'LR') {
      this.stats = { data: [], pairs: [], pendingX: null };
      this.fracView = false;
      this.dmsView = false;
    } else {
      this.kMem = [0, 0, 0, 0, 0, 0, 0];
      this.kActive = false;
    }
  };

  CasioFx570CEngine.prototype.handleKoutDigit = function (key) {
    if (!/^[0-9]$/.test(key)) return;
    var d = parseInt(key, 10);
    if (d < 1 || d > 6) return;
    if (this.mode === 'SD' || this.mode === 'LR') {
      var v = this.statRecallKout(d);
      if (v !== null && !this.error) {
        this.entry = null;
        this.cur = operand(v, null);
        this.resultShown = true;
        this.fracView = false;
        this.dmsView = false;
        this.engExp = null;
      }
      return;
    }
    var k = this.kMem[d];
    this.lastK = d;
    this.kActive = true;
    this.entry = null;
    this.cur = operand(k, null);
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.handleKinDigit = function (key) {
    if (!/^[0-9]$/.test(key)) return;
    var d = parseInt(key, 10);
    if (d < 1 || d > 6) return;
    var opnd = this.finishEntry();
    if (this.error) return;
    this.kMem[d] = opnd.v;
    this.lastK = d;
    this.kActive = true;
    this.entry = this.newEntry();
    this.cur = opnd;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.shiftDigit = function (key) {
    var d = parseInt(key, 10);
    if (d === 0) { this.roundInternal(); return; }
    if (this.mode === 'SD' || this.mode === 'LR') {
      var v = this.statRecallShift(d);
      if (v !== null && !this.error) {
        this.entry = null;
        this.cur = operand(v, null);
        this.resultShown = true;
        this.fracView = false;
        this.dmsView = false;
        this.engExp = null;
      }
      return;
    }
    if (this.mode === 'COMP' && CONSTANTS[d] !== undefined) {
      this.insertConstantValue(CONSTANTS[d]);
      return;
    }
  };

  CasioFx570CEngine.prototype.insertConstantValue = function (v) {
    this.entry = null;
    this.cur = operand(v, null);
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.memoryStore = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    this.mem = opnd.v;
    this.entry = this.newEntry();
    this.cur = opnd;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.memoryRecall = function () {
    this.entry = null;
    this.cur = operand(this.mem, null);
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.memoryPlus = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    this.mem += opnd.v;
    if (!this.checkRange(this.mem)) return;
    this.entry = this.newEntry();
    this.cur = operand(this.mem, null);
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.memoryMinus = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    this.mem -= opnd.v;
    if (!this.checkRange(this.mem)) return;
    this.entry = this.newEntry();
    this.cur = operand(this.mem, null);
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  /* ------------------------------------------------------------------ */
  /* Entry handling                                                      */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.clearEntry = function () {
    this.entry = this.newEntry();
    this.cur = null;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
    this.dmsEntry = null;
  };

  CasioFx570CEngine.prototype.inputDigit = function (digit) {
    if (!this.entry) {
      this.entry = this.newEntry();
      this.cur = null;
      this.fracUsed = false;
      this.fracView = false;
      this.dmsView = false;
      this.engExp = null;
      this.dmsEntry = null;
    }
    if (this.entry.frac) {
      // Fractions only accept integer parts.
      if (this.entry.expOn) return;
    }
    if (this.entry.expOn) {
      if (this.entry.expDigits.length >= 2) return;
      if (this.entry.expDigits === '' && digit === '0') {
        this.entry.expDigits = '0';
        return;
      }
      this.entry.expDigits += digit;
      return;
    }
    var raw = this.entry.raw;
    var digits = raw.replace(/[^0-9]/g, '');
    if (digits.length >= 10 && raw !== '0') return;
    if (raw === '0') raw = '';
    raw += digit;
    if (raw === '') raw = '0';
    if (raw.charAt(0) === '.' ) raw = '0' + raw;
    this.entry.raw = raw;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
    this.resultShown = false;
    // A pending dms part sequence remains until the next dms key.
  };

  CasioFx570CEngine.prototype.inputDot = function () {
    if (!this.entry) {
      this.entry = this.newEntry('0');
      this.cur = null;
      this.fracView = false;
      this.dmsView = false;
      this.engExp = null;
      this.dmsEntry = null;
    }
    if (this.entry.frac || this.entry.expOn) return;
    if (this.entry.raw.indexOf('.') >= 0) return;
    if (this.entry.raw === '') this.entry.raw = '0';
    this.entry.raw += '.';
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.inputExp = function () {
    if (!this.entry) {
      var v = this.cur ? this.cur.v : 0;
      var neg = v < 0;
      var av = Math.abs(v);
      var raw;
      if (av === 0) raw = '0';
      else {
        var p = sigDigits(av, 10);
        raw = plainFromParts(p.digits, p.exp);
        if (raw.charAt(raw.length - 1) === '.') raw = raw.slice(0, -1);
        if (digitCount(raw) > 10) raw = raw.slice(0, 10);
      }
      this.entry = this.newEntry(raw);
      this.entry.neg = neg;
      this.cur = null;
      this.fracView = false;
      this.dmsView = false;
      this.engExp = null;
    }
    if (this.entry.frac) return;
    if (!this.entry.expOn) {
      this.entry.expOn = true;
      this.entry.expDigits = '';
      this.entry.expNeg = false;
    }
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.backspace = function () {
    if (!this.entry) return;
    if (this.entry.frac) {
      if (this.entry.expOn) return;
      if (this.entry.raw.length > 1) this.entry.raw = this.entry.raw.slice(0, -1);
      else this.entry.raw = '0';
      return;
    }
    if (this.entry.expOn) {
      if (this.entry.expDigits.length > 0) {
        this.entry.expDigits = this.entry.expDigits.slice(0, -1);
      } else {
        this.entry.expOn = false;
        this.entry.expNeg = false;
      }
      return;
    }
    if (this.entry.raw.length > 1) {
      this.entry.raw = this.entry.raw.slice(0, -1);
      if (this.entry.raw === '' || this.entry.raw === '-') this.entry.raw = '0';
    } else {
      this.entry.raw = '0';
    }
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.signChange = function () {
    if (this.entry) {
      if (this.entry.frac) {
        this.entry.frac.neg = !this.entry.frac.neg;
      } else if (this.entry.expOn) {
        this.entry.expNeg = !this.entry.expNeg;
      } else {
        this.entry.neg = !this.entry.neg;
      }
      return;
    }
    var opnd = this.cur || operand(0, makeRat(0, 1));
    opnd = operand(-opnd.v, opnd.rat ? makeRat(-opnd.rat.n, opnd.rat.d) : null);
    this.cur = opnd;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  /* ------------------------------------------------------------------ */
  /* Fractions                                                           */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.fractionKey = function () {
    if (this.entry) {
      if (!this.entry.frac) {
        if (this.entry.expOn) return;
        var first = this.entry.raw;
        var neg = this.entry.neg;
        this.entry.frac = {
          stage: 1,
          firstRaw: first,
          neg: neg,
          secondRaw: ''
        };
        this.entry.raw = '0';
        this.entry.neg = false;
        this.entry.expOn = false;
        this.entry.expDigits = '';
        this.entry.expNeg = false;
        this.fracView = false;
        this.engExp = null;
        return;
      }
      if (this.entry.frac.stage === 1) {
        this.entry.frac.secondRaw = this.entry.raw;
        this.entry.raw = '0';
        this.entry.frac.stage = 2;
        this.engExp = null;
        return;
      }
      return;
    }
    // After a result: toggle fraction/decimal display.
    if (this.cur && this.cur.rat) {
      this.fracView = !this.fracView;
      this.dmsView = false;
      this.engExp = null;
    }
  };

  CasioFx570CEngine.prototype.toggleImproper = function () {
    this.fracImproper = !this.fracImproper;
    if (this.cur && this.cur.rat) {
      this.fracView = true;
      this.dmsView = false;
      this.engExp = null;
    }
  };

  function parseEntryInt(raw) {
    var s = String(raw).replace(/[^0-9]/g, '');
    if (!s) return 0;
    return parseInt(s, 10);
  }

  CasioFx570CEngine.prototype.finishEntry = function (skipDms) {
    if (!this.entry) return this.cur || operand(0, makeRat(0, 1));
    var entry = this.entry;
    this.entry = null;
    var opnd;

    if (entry.frac) {
      this.fracUsed = true;
      var fr = entry.frac;
      var first = parseEntryInt(fr.firstRaw);
      var current = parseEntryInt(entry.raw);
      var sign = fr.neg ? -1 : 1;
      var rat;
      if (fr.stage === 2) {
        var num = parseEntryInt(fr.secondRaw);
        var den = current;
        if (den === 0) { this.raiseError('E', 'Division by zero'); return operand(0, null); }
        rat = makeRat(sign * (first * den + num), den);
      } else {
        if (current === 0) { this.raiseError('E', 'Division by zero'); return operand(0, null); }
        rat = makeRat(sign * first, current);
      }
      if (!rat) { this.raiseError('E', 'Fraction error'); return operand(0, null); }
      opnd = operand(ratValue(rat), rat);
      this.cur = opnd;
      this.resultShown = true;
      this.fracView = false;
      return opnd;
    }

    var value;
    var rat2 = null;
    if (entry.expOn) {
      var mant = parseFloat(entry.raw) || 0;
      var exp = entry.expDigits === '' ? 0 : parseInt(entry.expDigits, 10);
      if (entry.expNeg) exp = -exp;
      value = mant * Math.pow(10, exp);
    } else if (entry.raw.indexOf('.') >= 0) {
      value = parseFloat(entry.raw) || 0;
    } else {
      var n = parseEntryInt(entry.raw);
      value = n;
      rat2 = makeRat(n, 1);
    }
    if (entry.neg) {
      value = -value;
      if (rat2) rat2 = makeRat(-rat2.n, rat2.d);
    }
    if (!isFinite(value) || Math.abs(value) >= 1e100) {
      this.raiseError('E', 'Overflow');
      return operand(0, null);
    }
    opnd = operand(clampZero(value), rat2);

    if (this.mode === 'BASE-N') {
      var braw = entry.raw;
      var radix = this.base === 'BIN' ? 2 : this.base === 'OCT' ? 8 : this.base === 'DEC' ? 10 : 16;
      var bval = parseInt(braw || '0', radix);
      if (!isFinite(bval)) bval = 0;
      if (entry.neg) bval = -bval;
      opnd = operand(bval, null);
      this.cur = opnd;
      this.resultShown = true;
      return opnd;
    }

    if (this.dmsEntry && !skipDms) {
      var parts = this.dmsEntry.parts.slice();
      var part = opnd.v;
      if (parts.length === 1) {
        opnd = operand(parts[0] + part / 60, null);
      } else if (parts.length >= 2) {
        opnd = operand(parts[0] + parts[1] / 60 + part / 3600, null);
      }
      this.dmsEntry = null;
    }

    this.cur = opnd;
    this.resultShown = true;
    return opnd;
  };

  /* ------------------------------------------------------------------ */
  /* Parentheses, binary operators and evaluation                        */
  /* ------------------------------------------------------------------ */

  function precedence(op) {
    if (op === '(') return 0;
    if (op === 'AND' || op === 'OR' || op === 'XOR' || op === 'XNOR') return 1;
    if (op === '+' || op === '-') return 2;
    if (op === '\u00d7' || op === '\u00f7') return 3;
    if (op === '^' || op === 'root' || op === 'nPr' || op === 'nCr' ||
        op === 'R\u2192P' || op === 'P\u2192R') return 4;
    return 0;
  }

  CasioFx570CEngine.prototype.openParen = function () {
    var depth = 0;
    for (var i = 0; i < this.ops.length; i++) if (this.ops[i] === '(') depth++;
    if (depth >= MAX_PARENS) {
      this.raiseError('L', 'Parenthesis levels exceeded');
      return;
    }
    if (this.entry && !this.entry.frac && this.entry.raw !== '0') {
      // No implied multiplication: parentheses must follow an operator.
    }
    this.entry = null;
    this.cur = null;
    this.ops.push('(');
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.closeParen = function () {
    var idx = this.ops.lastIndexOf('(');
    if (idx < 0) { this.raiseError('E', 'Syntax error'); return; }
    var opnd = this.finishEntry();
    if (this.error) return;
    this.values.push(opnd);
    while (this.ops.length && this.ops[this.ops.length - 1] !== '(') {
      this.applyTop();
      if (this.error) return;
    }
    this.ops.pop();
    this.cur = this.values.pop();
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.binaryOperator = function (op) {
    var opnd = this.finishEntry();
    if (this.error) return;
    this.values.push(opnd);
    var p = precedence(op);
    while (this.ops.length) {
      var top = this.ops[this.ops.length - 1];
      if (top === '(') break;
      if (precedence(top) >= p) this.applyTop();
      else break;
      if (this.error) return;
    }
    this.ops.push(op);
    this.cur = null;
    this.entry = this.newEntry();
    this.resultShown = false;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.applyTop = function () {
    var op = this.ops.pop();
    var b = this.values.pop();
    var a = this.values.pop();
    if (!a || !b) { this.raiseError('E', 'Syntax error'); return; }
    var r = this.applyBinary(op, a, b);
    if (this.error) return;
    this.values.push(r);
  };

  CasioFx570CEngine.prototype.applyBinary = function (op, a, b) {
    if (this.mode === 'BASE-N') return this.applyBaseBinary(op, a, b);
    var av = a.v, bv = b.v;
    var v, rat = null;

    if (op === '+' || op === '-' || op === '\u00d7' || op === '\u00f7') {
      if (op === '+' && a.rat && b.rat) rat = makeRat(a.rat.n * b.rat.d + b.rat.n * a.rat.d, a.rat.d * b.rat.d);
      else if (op === '-' && a.rat && b.rat) rat = makeRat(a.rat.n * b.rat.d - b.rat.n * a.rat.d, a.rat.d * b.rat.d);
      else if (op === '\u00d7' && a.rat && b.rat) rat = makeRat(a.rat.n * b.rat.n, a.rat.d * b.rat.d);
      else if (op === '\u00f7' && a.rat && b.rat) {
        if (b.rat.n === 0) { this.raiseError('E', 'Division by zero'); return operand(0, null); }
        rat = makeRat(a.rat.n * b.rat.d, a.rat.d * b.rat.n);
      }
      if (op === '+') v = av + bv;
      else if (op === '-') v = av - bv;
      else if (op === '\u00d7') v = av * bv;
      else {
        if (bv === 0) { this.raiseError('E', 'Division by zero'); return operand(0, null); }
        v = av / bv;
      }
      if (!this.checkRange(v)) return operand(0, null);
      if (rat && rat.d !== 0) v = ratValue(rat);
      return operand(clampZero(v), rat);
    }

    if (op === '^') {
      if (av === 0 && bv < 0) { this.raiseError('E', 'Division by zero'); return operand(0, null); }
      if (av < 0 && Math.floor(bv) !== bv) { this.raiseError('E', 'Math error'); return operand(0, null); }
      v = Math.pow(av, bv);
      if (!this.checkRange(v)) return operand(0, null);
      return operand(v, null);
    }
    if (op === 'root') {
      if (bv === 0) { this.raiseError('E', 'Math error'); return operand(0, null); }
      if (av < 0 && Math.abs(bv % 2) === 1) {
        v = -Math.pow(-av, 1 / bv);
      } else if (av < 0) {
        this.raiseError('E', 'Math error'); return operand(0, null);
      } else {
        v = Math.pow(av, 1 / bv);
      }
      if (!this.checkRange(v)) return operand(0, null);
      return operand(v, null);
    }
    if (op === 'nPr' || op === 'nCr') {
      var n = av, r = bv;
      if (n < 0 || r < 0 || Math.floor(n) !== n || Math.floor(r) !== r || r > n || n >= 1e10) {
        this.raiseError('E', 'Math error'); return operand(0, null);
      }
      var result = 1;
      var k;
      if (op === 'nPr') {
        for (k = 0; k < r; k++) result *= (n - k);
      } else {
        r = Math.min(r, n - r);
        for (k = 1; k <= r; k++) result = result * (n - r + k) / k;
        result = Math.round(result);
      }
      if (!this.checkRange(result)) return operand(0, null);
      return operand(result, null);
    }
    if (op === 'R\u2192P') {
      v = Math.sqrt(av * av + bv * bv);
      var theta = Math.atan2(bv, av);
      if (this.angle === 'DEG') theta = theta * 180 / Math.PI;
      else if (this.angle === 'GRA') theta = theta * 200 / Math.PI;
      this.yReg = theta;
      if (!this.checkRange(v)) return operand(0, null);
      return operand(v, null);
    }
    if (op === 'P\u2192R') {
      var rad = bv;
      if (this.angle === 'DEG') rad = bv * Math.PI / 180;
      else if (this.angle === 'GRA') rad = bv * Math.PI / 200;
      var x = av * Math.cos(rad);
      var y = av * Math.sin(rad);
      if (Math.abs(x) < 1e-13) x = 0;
      if (Math.abs(y) < 1e-13) y = 0;
      this.yReg = y;
      if (!this.checkRange(x)) return operand(0, null);
      return operand(x, null);
    }
    this.raiseError('E', 'Syntax error');
    return operand(0, null);
  };

  CasioFx570CEngine.prototype.equalsKey = function () {
    if (this.dmsEntry && this.entry) {
      this.finishEntry();
      if (this.error) return;
    }
    var opnd = this.finishEntry();
    if (this.error) return;
    this.values.push(opnd);
    while (this.ops.length) {
      if (this.ops[this.ops.length - 1] === '(') {
        this.ops.pop();
      } else {
        this.applyTop();
      }
      if (this.error) return;
    }
    var res = this.values.pop();
    if (!res) { this.raiseError('E', 'Syntax error'); return; }
    this.cur = res;
    this.lastAnswer = res.v;
    this.resultShown = true;
    this.values = [];
    this.ops = [];
    this.fracView = !!(res.rat && this.fracUsed && fractionFits(res.rat, this.fracImproper));
    this.dmsView = false;
    this.engExp = null;
    this.dmsEntry = null;
  };

  /* ------------------------------------------------------------------ */
  /* Unary functions                                                     */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.unary = function (fn) {
    var opnd = this.finishEntry();
    if (this.error) return;
    var x = opnd.v;
    var v;
    var deg = this.angle === 'DEG' ? Math.PI / 180 : this.angle === 'GRA' ? Math.PI / 200 : 1;
    var radToAngle = this.angle === 'DEG' ? 180 / Math.PI : this.angle === 'GRA' ? 200 / Math.PI : 1;

    switch (fn) {
      case 'sin':
        if (Math.abs(x * radToAngle) >= 9e9) { this.raiseError('E', 'Math error'); return; }
        if (this.angle === 'DEG' && Math.abs(Math.abs(x) % 180 - 90) < 1e-9) { this.raiseError('E', 'Math error'); return; }
        v = Math.sin(x * deg);
        break;
      case 'cos':
        if (Math.abs(x * radToAngle) >= 9e9) { this.raiseError('E', 'Math error'); return; }
        v = Math.cos(x * deg);
        break;
      case 'tan':
        if (Math.abs(x * radToAngle) >= 9e9) { this.raiseError('E', 'Math error'); return; }
        if (Math.abs(Math.cos(x * deg)) < 1e-9) { this.raiseError('E', 'Math error'); return; }
        v = Math.tan(x * deg);
        break;
      case 'asin':
        if (x < -1 || x > 1) { this.raiseError('E', 'Math error'); return; }
        v = Math.asin(x) * radToAngle;
        break;
      case 'acos':
        if (x < -1 || x > 1) { this.raiseError('E', 'Math error'); return; }
        v = Math.acos(x) * radToAngle;
        break;
      case 'atan':
        if (Math.abs(x) >= 1e100) { this.raiseError('E', 'Math error'); return; }
        v = Math.atan(x) * radToAngle;
        break;
      case 'sinh':
        if (Math.abs(x) > 230.2585092) { this.raiseError('E', 'Math error'); return; }
        v = Math.sinh(x);
        break;
      case 'cosh':
        if (Math.abs(x) > 230.2585092) { this.raiseError('E', 'Math error'); return; }
        v = Math.cosh(x);
        break;
      case 'tanh':
        if (Math.abs(x) >= 1e100) { this.raiseError('E', 'Math error'); return; }
        v = Math.tanh(x);
        break;
      case 'asinh':
        v = Math.asinh(x);
        break;
      case 'acosh':
        if (x < 1) { this.raiseError('E', 'Math error'); return; }
        v = Math.acosh(x);
        break;
      case 'atanh':
        if (x <= -1 || x >= 1) { this.raiseError('E', 'Math error'); return; }
        v = Math.atanh(x);
        break;
      case 'log10':
        if (x <= 0 || x < 1e-99 || x >= 1e100) { this.raiseError('E', 'Math error'); return; }
        v = Math.log10(x);
        break;
      case 'ln':
        if (x <= 0 || x < 1e-99 || x >= 1e100) { this.raiseError('E', 'Math error'); return; }
        v = Math.log(x);
        break;
      case 'pow10':
        if (x >= 100 || x <= -1e100) { this.raiseError('E', 'Math error'); return; }
        v = Math.pow(10, x);
        break;
      case 'expE':
        if (x > 230.2585092 || x <= -1e100) { this.raiseError('E', 'Math error'); return; }
        v = Math.exp(x);
        break;
      case 'sqrt':
        if (x < 0 || x >= 1e100) { this.raiseError('E', 'Math error'); return; }
        v = Math.sqrt(x);
        break;
      case 'cbrt':
        if (Math.abs(x) >= 1e100) { this.raiseError('E', 'Math error'); return; }
        v = Math.cbrt(x);
        break;
      case 'sq':
        if (Math.abs(x) >= 1e50) { this.raiseError('E', 'Math error'); return; }
        v = x * x;
        break;
      case 'recip':
        if (x === 0 || Math.abs(x) >= 1e100) { this.raiseError('E', 'Division by zero'); return; }
        v = 1 / x;
        break;
      case 'fact':
        if (Math.floor(x) !== x || x < 0 || x > 69) { this.raiseError('E', 'Math error'); return; }
        v = 1;
        for (var i = 2; i <= x; i++) v *= i;
        break;
      default:
        this.raiseError('E', 'Math error'); return;
    }
    if (!this.checkRange(v)) return;
    this.cur = operand(clampZero(v), null);
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  /* ------------------------------------------------------------------ */
  /* Percent, DMS, coordinate/register exchange                          */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.percent = function () {
    var b = this.finishEntry();
    if (this.error) return;
    var B = b.v;
    var top = this.ops.length ? this.ops[this.ops.length - 1] : null;
    if (top && (top === '+' || top === '-' || top === '\u00d7' || top === '\u00f7') && this.values.length) {
      this.ops.pop();
      var a = this.values.pop();
      var v;
      if (top === '+') v = a.v + a.v * B / 100;
      else if (top === '-') v = a.v - a.v * B / 100;
      else if (top === '\u00d7') v = a.v * B / 100;
      else {
        if (B === 0) { this.raiseError('E', 'Division by zero'); return; }
        v = a.v / B * 100;
      }
      if (!this.checkRange(v)) return;
      this.cur = operand(clampZero(v), null);
    } else {
      this.cur = operand(B / 100, null);
    }
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.dmsKey = function () {
    if (this.entry) {
      var val = this.finishEntry(true);
      if (this.error) return;
      if (!this.dmsEntry) {
        this.dmsEntry = { parts: [val.v] };
        this.entry = this.newEntry();
        this.cur = null;
      } else if (this.dmsEntry.parts.length === 1) {
        this.dmsEntry.parts.push(val.v);
        this.entry = this.newEntry();
        this.cur = null;
      } else {
        var p = this.dmsEntry.parts;
        var d = p[0] + p[1] / 60 + val.v / 3600;
        d = Number(d.toPrecision(10));
        this.dmsEntry = null;
        this.cur = operand(d, null);
        this.entry = null;
        this.resultShown = true;
      }
      this.fracView = false;
      this.engExp = null;
      return;
    }
    // Toggle between decimal and sexagesimal display.
    if (!this.cur) return;
    this.dmsView = !this.dmsView;
    this.fracView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.toggleDmsView = function () {
    if (this.entry) {
      var opnd = this.finishEntry();
      if (this.error) return;
      this.cur = opnd;
    }
    if (!this.cur) return;
    this.dmsView = !this.dmsView;
    this.fracView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.swapXY = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    var oldX = opnd.v;
    var oldY = this.yReg;
    this.yReg = oldX;
    this.cur = operand(oldY, null);
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.swapK = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    var old = this.kMem[this.lastK];
    this.kMem[this.lastK] = opnd.v;
    this.kActive = true;
    this.cur = operand(old, null);
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  /* ------------------------------------------------------------------ */
  /* Engineering and miscellaneous functions                             */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.engineering = function (step) {
    var opnd = this.finishEntry();
    if (this.error) return;
    var v = opnd.v;
    if (v === 0) { this.engExp = 0; this.cur = opnd; this.resultShown = true; return; }
    var nextExp;
    if (this.engExp === null || this.engExp === undefined) {
      nextExp = step < 0 ? 0 : 3;
    } else {
      nextExp = this.engExp + step;
    }
    // Stop when the shifted mantissa cannot fit ten display positions.
    var mant = Math.abs(v) / Math.pow(10, nextExp);
    if (engPlain(mant) === null) return;
    // Stop at the end of the display range.
    var absExp = Math.abs(nextExp);
    if (absExp > 99) return;
    this.engExp = nextExp;
    this.cur = operand(v, opnd.rat);
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
  };

  CasioFx570CEngine.prototype.roundInternal = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    var v = opnd.v;
    var rounded = v;
    if (this.notation.type === 'FIX') {
      var f = Math.pow(10, this.notation.digits);
      rounded = Math.round(Math.abs(v) * f) / f * (v < 0 ? -1 : 1);
    } else if (this.notation.type === 'SCI') {
      var sig = this.notation.digits === 0 ? 10 : this.notation.digits;
      rounded = Number(Math.abs(v).toPrecision(sig)) * (v < 0 ? -1 : 1);
    } else {
      var p = Number(Math.abs(v).toPrecision(Math.abs(v) < 1 ? 9 : 10));
      rounded = p * (v < 0 ? -1 : 1);
    }
    this.cur = operand(rounded, null);
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.randomNumber = function () {
    var r = Math.floor(Math.random() * 1000) / 1000;
    this.cur = operand(r, null);
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  /* ------------------------------------------------------------------ */
  /* STAT and LR data                                                    */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.dataPairKey = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    this.stats.pendingX = opnd.v;
    this.entry = this.newEntry();
    this.cur = null;
    this.resultShown = false;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.dataEntry = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    if (this.mode === 'SD') {
      this.stats.data.push(opnd.v);
      this.cur = operand(opnd.v, null);
      this.entry = this.newEntry();
      this.resultShown = false;
      return;
    }
    if (this.mode === 'LR') {
      var x = this.stats.pendingX !== null ? this.stats.pendingX : 0;
      this.stats.pairs.push({ x: x, y: opnd.v });
      this.stats.pendingX = null;
      this.cur = operand(opnd.v, null);
      this.entry = this.newEntry();
      this.resultShown = false;
      return;
    }
  };

  CasioFx570CEngine.prototype.deleteData = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    if (this.mode === 'SD') {
      var arr = this.stats.data;
      for (var i = arr.length - 1; i >= 0; i--) {
        if (Math.abs(arr[i] - opnd.v) < 1e-12) { arr.splice(i, 1); break; }
      }
      this.entry = this.newEntry();
      this.cur = null;
      this.resultShown = false;
      return;
    }
    if (this.mode === 'LR') {
      var arr2 = this.stats.pairs;
      var x = this.stats.pendingX !== null ? this.stats.pendingX : 0;
      for (var j = arr2.length - 1; j >= 0; j--) {
        if (Math.abs(arr2[j].x - x) < 1e-12 && Math.abs(arr2[j].y - opnd.v) < 1e-12) {
          arr2.splice(j, 1); break;
        }
      }
      this.stats.pendingX = null;
      this.entry = this.newEntry();
      this.cur = null;
      this.resultShown = false;
      return;
    }
  };

  CasioFx570CEngine.prototype.sdStats = function () {
    var arr = this.stats.data;
    var n = arr.length;
    if (!n) return null;
    var sx = 0, sx2 = 0;
    for (var i = 0; i < n; i++) { sx += arr[i]; sx2 += arr[i] * arr[i]; }
    var mean = sx / n;
    var varN = 0;
    for (var j = 0; j < n; j++) varN += (arr[j] - mean) * (arr[j] - mean);
    varN /= n;
    var varN1 = n > 1 ? (varN * n) / (n - 1) : 0;
    return {
      n: n, sx: sx, sx2: sx2, mean: mean,
      sigmaN: Math.sqrt(varN), sigmaN1: Math.sqrt(varN1)
    };
  };

  CasioFx570CEngine.prototype.lrStats = function () {
    var arr = this.stats.pairs;
    var n = arr.length;
    if (!n) return null;
    var sx = 0, sy = 0, sx2 = 0, sy2 = 0, sxy = 0;
    for (var i = 0; i < n; i++) {
      var x = arr[i].x, y = arr[i].y;
      sx += x; sy += y; sx2 += x * x; sy2 += y * y; sxy += x * y;
    }
    var meanX = sx / n, meanY = sy / n;
    var varX = 0, varY = 0;
    for (var j = 0; j < n; j++) {
      var dx = arr[j].x - meanX, dy = arr[j].y - meanY;
      varX += dx * dx; varY += dy * dy;
    }
    var sigmaX = Math.sqrt(varX / n);
    var sigmaX1 = n > 1 ? Math.sqrt(varX / (n - 1)) : 0;
    var sigmaY = Math.sqrt(varY / n);
    var sigmaY1 = n > 1 ? Math.sqrt(varY / (n - 1)) : 0;
    var denom = n * sx2 - sx * sx;
    var B = denom === 0 ? 0 : (n * sxy - sx * sy) / denom;
    var A = (sy - B * sx) / n;
    var rDen = Math.sqrt(denom * (n * sy2 - sy * sy));
    var r = rDen === 0 ? 0 : (n * sxy - sx * sy) / rDen;
    return {
      n: n, sx: sx, sy: sy, sx2: sx2, sy2: sy2, sxy: sxy,
      meanX: meanX, meanY: meanY,
      sigmaX: sigmaX, sigmaX1: sigmaX1,
      sigmaY: sigmaY, sigmaY1: sigmaY1,
      A: A, B: B, r: r
    };
  };

  CasioFx570CEngine.prototype.statRecallShift = function (d) {
    if (this.mode === 'SD') {
      var s = this.sdStats();
      if (!s) { this.raiseError('E', 'No data'); return null; }
      if (d === 1) return s.mean;
      if (d === 2) return s.sigmaN;
      if (d === 3) return s.sigmaN1;
      if (d === 4) return null;
      if (d === 5) return null;
      if (d === 6) return null;
      if (d === 7 || d === 8 || d === 9) { this.raiseError('E', 'Stat error'); return null; }
    }
    if (this.mode === 'LR') {
      var l = this.lrStats();
      if (!l) { this.raiseError('E', 'No data'); return null; }
      if (d === 1) return l.meanX;
      if (d === 2) return l.sigmaX;
      if (d === 3) return l.sigmaX1;
      if (d === 4) return l.meanY;
      if (d === 5) return l.sigmaY;
      if (d === 6) return l.sigmaY1;
      if (d === 7) return l.A;
      if (d === 8) return l.B;
      if (d === 9) return l.r;
    }
    return null;
  };

  CasioFx570CEngine.prototype.statRecallKout = function (d) {
    if (this.mode === 'SD') {
      var s = this.sdStats();
      if (!s) { this.raiseError('E', 'No data'); return null; }
      if (d === 1) return s.sx2;
      if (d === 2) return s.sx;
      if (d === 3) return s.n;
      return null;
    }
    if (this.mode === 'LR') {
      var l = this.lrStats();
      if (!l) { this.raiseError('E', 'No data'); return null; }
      if (d === 1) return l.sx2;
      if (d === 2) return l.sx;
      if (d === 3) return l.n;
      if (d === 4) return l.sy2;
      if (d === 5) return l.sy;
      if (d === 6) return l.sxy;
      return null;
    }
    return null;
  };

  CasioFx570CEngine.prototype.estimate = function (kind) {
    var opnd = this.finishEntry();
    if (this.error) return;
    if (this.mode !== 'LR') return;
    var l = this.lrStats();
    if (!l) { this.raiseError('E', 'No data'); return; }
    var v;
    if (kind === 'y') {
      v = l.A + l.B * opnd.v;
    } else {
      if (l.B === 0) { this.raiseError('E', 'Stat error'); return; }
      v = (opnd.v - l.A) / l.B;
    }
    this.cur = operand(v, null);
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
    this.dmsView = false;
    this.engExp = null;
  };

  /* ------------------------------------------------------------------ */
  /* BASE-N                                                              */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.baseFormat = function (v, baseName) {
    var info = BASE_INFO[baseName];
    var pattern = v < 0 ? (Math.pow(2, info.bits) + v) : v;
    if (baseName === 'DEC') return v < 0 ? '-' + Math.abs(v) : String(v);
    var radix = baseName === 'BIN' ? 2 : baseName === 'OCT' ? 8 : 16;
    var s = Math.round(pattern).toString(radix).toUpperCase();
    if (baseName === 'HEX') {
      s = s.replace(/[BD]/g, function (c) { return c.toLowerCase(); });
    }
    return s;
  };

  CasioFx570CEngine.prototype.baseRangeOk = function (v) {
    var info = BASE_INFO[this.base];
    if (Math.floor(v) !== v) return false;
    return v >= info.min && v <= info.max;
  };

  CasioFx570CEngine.prototype.baseBitsWidth = function () {
    return BASE_INFO[this.base].bits;
  };

  CasioFx570CEngine.prototype.baseNegateValue = function (v) {
    var bits = this.baseBitsWidth();
    var mod = Math.pow(2, bits);
    var pattern = ((v % mod) + mod) % mod;
    var neg = (mod - pattern) % mod;
    return neg >= mod / 2 ? neg - mod : neg;
  };

  CasioFx570CEngine.prototype.baseNegate = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    var v = Math.trunc(opnd.v);
    if (!this.baseRangeOk(v)) { this.raiseError('E', 'Range error'); return; }
    v = this.baseNegateValue(v);
    if (!this.baseRangeOk(v)) { this.raiseError('E', 'Range error'); return; }
    this.cur = operand(v, null);
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
  };

  CasioFx570CEngine.prototype.pressBaseN = function (key, sh) {
    if (key === 'eng') {
      this.changeBase(sh ? 'BIN' : 'DEC');
      return;
    }
    if (key === 'engLeft') {
      this.changeBase(sh ? 'OCT' : 'HEX');
      return;
    }
    if (/^[0-9]$/.test(key)) {
      if (sh) return;
      this.inputBaseDigit(key);
      return;
    }
    if (key === 'dot') return;
    if (key === 'exp') return;
    if (key === 'neg') { this.baseNegate(); return; }
    if (key === 'recip') { this.baseLogicUnary(); return; }
    if (key === 'sqrt') { this.binaryOperator('AND'); return; }
    if (key === 'sq') { this.binaryOperator('OR'); return; }
    if (key === 'log') { this.binaryOperator('XOR'); return; }
    if (key === 'ln') { this.binaryOperator('XNOR'); return; }
    if (key === 'frac') { this.inputBaseLetter('A'); return; }
    if (key === 'dms') { this.inputBaseLetter('B'); return; }
    if (key === 'hyp') { this.inputBaseLetter('C'); return; }
    if (key === 'sin') { this.inputBaseLetter('D'); return; }
    if (key === 'cos') { this.inputBaseLetter('E'); return; }
    if (key === 'tan') { this.inputBaseLetter('F'); return; }
    if (key === 'mul') { this.binaryOperator('\u00d7'); return; }
    if (key === 'div') { this.binaryOperator('\u00f7'); return; }
    if (key === 'add') {
      if (sh) return;
      this.binaryOperator('+'); return;
    }
    if (key === 'sub') {
      if (sh) return;
      this.binaryOperator('-'); return;
    }
    if (key === 'equals') { this.equalsKey(); return; }
    if (key === 'lparen') { this.openParen(); return; }
    if (key === 'rparen') { this.closeParen(); return; }
    if (key === 'back') { this.backspace(); return; }
    if (key === 'pow') { this.binaryOperator(sh ? 'root' : '^'); return; }
    if (key === 'min') { this.memoryStore(); return; }
    if (key === 'mr') { this.memoryRecall(); return; }
    if (key === 'mplus') { this.memoryPlus(); return; }
    if (key === 'kout') { this.koutPending = true; return; }
    if (key === 'back') { this.backspace(); return; }
  };

  CasioFx570CEngine.prototype.validBaseDigit = function (digit, baseName) {
    var v = parseInt(digit, 10);
    if (baseName === 'BIN') return v <= 1;
    if (baseName === 'OCT') return v <= 7;
    return true;
  };

  CasioFx570CEngine.prototype.inputBaseDigit = function (digit) {
    if (!this.validBaseDigit(digit, this.base)) return;
    if (!this.entry) {
      this.entry = this.newEntry();
      this.cur = null;
      this.values = this.values;
      this.resultShown = false;
    }
    if (this.entry.expOn) return;
    var raw = this.entry.raw;
    var radix = this.base === 'BIN' ? 2 : this.base === 'OCT' ? 8 : this.base === 'DEC' ? 10 : 16;
    var trial = (raw === '0' ? '' : raw) + digit;
    if (!trial) trial = '0';
    if (trial.length > (this.base === 'HEX' ? 8 : 10)) return;
    var val = parseInt(trial, radix);
    if (!this.baseRangeOk(val)) return;
    this.entry.raw = trial;
    this.entry.neg = false;
    this.fracView = false;
    this.resultShown = false;
  };

  CasioFx570CEngine.prototype.inputBaseLetter = function (ch) {
    if (this.base !== 'HEX') return;
    if (!this.entry) {
      this.entry = this.newEntry();
      this.cur = null;
      this.resultShown = false;
    }
    var raw = this.entry.raw;
    if (ch === 'B' || ch === 'D') ch = ch.toLowerCase();
    var trial = (raw === '0' ? '' : raw) + ch;
    if (!trial) trial = '0';
    if (trial.length > 8) return;
    var val = parseInt(trial, 16);
    if (!this.baseRangeOk(val)) return;
    this.entry.raw = trial;
    this.resultShown = false;
  };

  CasioFx570CEngine.prototype.changeBase = function (baseName) {
    var opnd = this.finishEntry();
    if (this.error) return;
    var v = Math.trunc(opnd.v);
    var newInfo = BASE_INFO[baseName];
    if (v < newInfo.min || v > newInfo.max) {
      this.raiseError('E', 'Range error');
      return;
    }
    this.base = baseName;
    this.entry = null;
    this.cur = operand(v, null);
    this.resultShown = true;
    this.fracView = false;
    this.engExp = null;
  };

  CasioFx570CEngine.prototype.baseLogicUnary = function () {
    var opnd = this.finishEntry();
    if (this.error) return;
    var info = BASE_INFO[this.base];
    var mask = info.bits >= 32 ? 0xFFFFFFFF : Math.pow(2, info.bits) - 1;
    var v = Math.trunc(opnd.v);
    if (v < info.min || v > info.max) { this.raiseError('E', 'Range error'); return; }
    var pattern = v < 0 ? Math.pow(2, info.bits) + v : v;
    var res;
    if (info.bits >= 32) {
      res = (~pattern) >>> 0;
      res = res & mask;
    } else {
      res = (~pattern) & mask;
    }
    var signed = res >= Math.pow(2, info.bits - 1) ? res - Math.pow(2, info.bits) : res;
    this.cur = operand(signed, null);
    this.entry = null;
    this.resultShown = true;
    this.fracView = false;
  };

  CasioFx570CEngine.prototype.applyBaseBinary = function (op, a, b) {
    var av = Math.trunc(a.v), bv = Math.trunc(b.v);
    if (!this.baseRangeOk(av) || !this.baseRangeOk(bv)) {
      this.raiseError('E', 'Range error'); return operand(0, null);
    }
    var bits = this.baseBitsWidth();
    var mod = Math.pow(2, bits);
    if (op === '+' || op === '-' || op === '\u00d7' || op === '\u00f7') {
      var v;
      if (op === '+') v = av + bv;
      else if (op === '-') v = av - bv;
      else if (op === '\u00d7') v = av * bv;
      else {
        if (bv === 0) { this.raiseError('E', 'Division by zero'); return operand(0, null); }
        v = av / bv;
      }
      v = Math.trunc(v);
      if (!this.baseRangeOk(v)) { this.raiseError('E', 'Range error'); return operand(0, null); }
      return operand(v, null);
    }
    if (op === 'AND' || op === 'OR' || op === 'XOR' || op === 'XNOR') {
      var pa = av < 0 ? mod + av : av;
      var pb = bv < 0 ? mod + bv : bv;
      var pr;
      if (bits >= 32) {
        pa = pa >>> 0; pb = pb >>> 0;
        if (op === 'AND') pr = (pa & pb) >>> 0;
        else if (op === 'OR') pr = (pa | pb) >>> 0;
        else if (op === 'XOR') pr = (pa ^ pb) >>> 0;
        else pr = (~(pa ^ pb)) >>> 0;
      } else {
        if (op === 'AND') pr = pa & pb;
        else if (op === 'OR') pr = pa | pb;
        else if (op === 'XOR') pr = pa ^ pb;
        else pr = (~(pa ^ pb)) & (mod - 1);
      }
      var sv = pr >= Math.pow(2, bits - 1) ? pr - mod : pr;
      return operand(sv, null);
    }
    if (op === '^') {
      var p = Math.pow(av, bv);
      if (!isFinite(p)) { this.raiseError('E', 'Range error'); return operand(0, null); }
      p = Math.trunc(p);
      if (!this.baseRangeOk(p)) { this.raiseError('E', 'Range error'); return operand(0, null); }
      return operand(p, null);
    }
    this.raiseError('E', 'Syntax error');
    return operand(0, null);
  };

  /* ------------------------------------------------------------------ */
  /* Display construction                                                */
  /* ------------------------------------------------------------------ */

  CasioFx570CEngine.prototype.entryDisplayString = function () {
    // Returns {str, neg, exp, frac}
    var e = this.entry;
    if (e.frac) {
      var fr = e.frac;
      var sign = fr.neg ? '-' : '';
      var s;
      if (fr.stage === 2) {
        s = fr.firstRaw + FRAC_SEP + fr.secondRaw + FRAC_SEP + e.raw + '.';
      } else {
        s = fr.firstRaw + FRAC_SEP + e.raw + '.';
      }
      return { str: s, neg: false, negPrefix: sign, exp: { shown: false, sign: '', digits: '' } };
    }
    if (this.dmsEntry && this.dmsEntry.parts.length) {
      var parts = this.dmsEntry.parts;
      var ds = String(parts[0]) + '\u00b0';
      if (parts.length > 1) ds += String(parts[1]) + '\u2032';
      ds += e.raw;
      if (e.raw.indexOf('.') < 0) ds += '.';
      if (e.raw.indexOf('.') >= 0) ds = ds.replace(/(\.\d*?)\.$/, '$1');
      return { str: ds, neg: false, negPrefix: '', exp: { shown: false, sign: '', digits: '' } };
    }
    var raw = e.raw;
    if (raw === '' ) raw = '0';
    var str = raw;
    if (e.expOn) {
      // Mantissa normally keeps its typed decimal point; add trailing dot for integers.
      if (str.indexOf('.') < 0) str += '.';
      if (str.charAt(str.length - 1) !== '.') {
        // keep typed decimal as-is
      } else if (str.length > 1 && str.charAt(str.length - 2) === '.') {
        // no-op
      }
      var expDigits = e.expDigits === '' ? '00' : (e.expDigits.length < 2 ? '0' + e.expDigits : e.expDigits);
      return {
        str: str,
        neg: e.neg,
        negPrefix: '',
        exp: { shown: true, sign: e.expNeg ? '-' : '', digits: expDigits }
      };
    }
    if (str.indexOf('.') < 0 && str !== '') str += '.';
    if (str.indexOf('.') >= 0) {
      // Trim insignificant trailing zeros after the decimal point only while typing?
      // Keep the typed text so the user sees what was entered.
    }
    if (str.charAt(0) === '.') str = '0' + str;
    return { str: str, neg: e.neg, negPrefix: '', exp: { shown: false, sign: '', digits: '' } };
  };

  CasioFx570CEngine.prototype.baseDisplay = function (v) {
    var s = this.baseFormat(v, this.base);
    var neg = false;
    var body = s;
    if (this.base === 'DEC' && s.charAt(0) === '-') {
      neg = true;
      body = s.slice(1);
    }
    if (body.indexOf('.') < 0) body += '.';
    var cells = padCells(cellsFromString(body));
    var info = BASE_INFO[this.base];
    // Decimal entry may contain a decimal point; BASE-N results are truncated.
    return {
      cells: cells,
      neg: neg,
      exp: { shown: false, sign: '', digits: '' },
      suffix: info.suffix,
      summary: cellsSummary(cells, neg, null, info.suffix)
    };
  };

  CasioFx570CEngine.prototype.getDisplay = function () {
    if (!this.power) {
      return {
        on: false,
        mode: this.mode,
        angle: this.angle,
        summary: 'off',
        indicators: {},
        cells: padCells([]),
        neg: false,
        exp: { shown: false, sign: '', digits: '' },
        suffix: null,
        error: null,
        errorMsg: null
      };
    }
    var indicators = {
      shift: this.shift,
      modePending: this.modePending || !!this.notationPending,
      m: this.mem !== 0,
      k: this.kActive,
      hyp: this.hyp !== 0,
      baseN: this.mode === 'BASE-N',
      sd: this.mode === 'SD',
      lr: this.mode === 'LR',
      angle: this.mode === 'BASE-N' ? null : (this.angle === 'DEG' ? 'D' : this.angle === 'RAD' ? 'R' : 'G'),
      fix: this.notation.type === 'FIX',
      sci: this.notation.type === 'SCI',
      error: this.error ? this.error.code : null
    };

    if (this.error) {
      return {
        on: true,
        mode: this.mode,
        angle: this.angle,
        summary: this.error.code,
        indicators: indicators,
        cells: padCells([]),
        neg: false,
        exp: { shown: false, sign: '', digits: '' },
        suffix: null,
        error: this.error.code,
        errorMsg: this.errorMsg
      };
    }

    if (this.entry) {
      if (this.mode === 'BASE-N') {
        var rawB = this.entry.raw || '0';
        var strB = rawB + '.';
        var cellsB = padCells(cellsFromString(strB));
        var infoB = BASE_INFO[this.base];
        var dispB = {
          cells: cellsB, neg: false,
          exp: { shown: false, sign: '', digits: '' },
          suffix: infoB.suffix,
          summary: cellsSummary(cellsB, false, null, infoB.suffix)
        };
        return this.wrapDisplay(dispB, indicators);
      }
      // In FIX/SCI notation the entry is shown rounded like a result.
      if ((this.notation.type === 'FIX' || this.notation.type === 'SCI') &&
          !this.entry.frac && !this.entry.expOn && !this.dmsEntry) {
        var ev = parseFloat(this.entry.raw) || 0;
        if (this.entry.neg) ev = -ev;
        var dNot = numberCells(ev, this.notation, null);
        return this.wrapDisplay(dNot, indicators);
      }
      var es = this.entryDisplayString();
      var full = es.negPrefix + es.str;
      var negEntry = es.neg;
      if (full.charAt(0) === '-') { negEntry = true; full = full.slice(1); }
      var cellsE = cellsFromString(full);
      // Keep fraction / dms symbols inside the ten-cell display.
      cellsE = padCells(cellsE);
      var expE = es.exp;
      var summaryE = cellsSummary(cellsE, negEntry, expE, null);
      return {
        on: true,
        mode: this.mode,
        angle: this.angle,
        summary: summaryE,
        indicators: indicators,
        cells: cellsE,
        neg: negEntry,
        exp: expE,
        suffix: null,
        error: null,
        errorMsg: null
      };
    }

    var opnd = this.cur || operand(0, makeRat(0, 1));
    if (this.mode === 'BASE-N') {
      var db = this.baseDisplay(Math.trunc(opnd.v));
      return this.wrapDisplay(db, indicators);
    }

    if (this.fracView && opnd.rat) {
      var fdef = fractionFits(opnd.rat, this.fracImproper);
      if (fdef) return this.wrapDisplay(this.cellsWrap(fdef, opnd.v < 0, null), indicators);
    }
    if (this.dmsView) {
      var ds2 = dmsString(opnd.v);
      var negD = ds2.charAt(0) === '-';
      if (negD) ds2 = ds2.slice(1);
      var cellsD = padCells(cellsFromString(ds2));
      var dispD = {
        cells: cellsD, neg: negD, exp: { shown: false, sign: '', digits: '' },
        summary: cellsSummary(cellsD, negD, null, null)
      };
      return this.wrapDisplay(dispD, indicators);
    }

    var dn = numberCells(opnd.v, this.notation, this.engExp);
    return this.wrapDisplay(dn, indicators);
  };

  CasioFx570CEngine.prototype.cellsWrap = function (str, neg, exp) {
    var cells = padCells(cellsFromString(str));
    return {
      cells: cells,
      neg: !!neg,
      exp: exp || { shown: false, sign: '', digits: '' },
      summary: cellsSummary(cells, !!neg, exp || null, null)
    };
  };

  CasioFx570CEngine.prototype.wrapDisplay = function (d, indicators) {
    return {
      on: true,
      mode: this.mode,
      angle: this.angle,
      summary: d.summary,
      indicators: indicators,
      cells: d.cells,
      neg: d.neg,
      exp: d.exp,
      suffix: d.suffix || null,
      error: null,
      errorMsg: null
    };
  };

  return CasioFx570CEngine;
});
