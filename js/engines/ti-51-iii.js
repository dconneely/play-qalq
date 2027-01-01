/*
 * Texas Instruments TI-51-III (1977) - logic emulation.
 *
 * The TI-51-III is the European version of the TI-55: an AOS scientific
 * calculator with an 8-digit mantissa plus 2-digit exponent LED display,
 * ten memories, statistics and linear regression, unit conversions and
 * 32-step merged-keystroke programming.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else {
    root.QalqEngines = root.QalqEngines || {};
    root.QalqEngines.TI51III = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PI = 3.14159265358979323846;
  var MAX_EXP = 99;
  var PREC = { '+': 1, '-': 1, '*': 2, '/': 2, 'dpct': 2.5, '^': 3, 'root': 3 };

  function roundSig(x, digits) {
    if (!isFinite(x) || x === 0) return x;
    return Number(Number(x).toPrecision(digits));
  }

  function internalRound(x) {
    if (!isFinite(x) || isNaN(x)) return NaN;
    if (x === 0) return 0;
    if (Math.abs(x) >= 1e100) return x < 0 ? -Infinity : Infinity;
    return roundSig(x, 11);
  }

  function trimFrac(s) {
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '');
    return s;
  }

  function scientificParts(x) {
    // 8-digit mantissa (one digit before the decimal point), 2-digit exponent.
    var sign = x < 0 ? '-' : '';
    var absX = Math.abs(x);
    if (absX === 0) return { sign: '', mantissa: '0.', expSign: '', exp: '00', e: 0 };
    var e = Math.floor(Math.log10(absX));
    var m = absX / Math.pow(10, e);
    var ms = m.toPrecision(8);
    if (ms.indexOf('e') >= 0) ms = m.toFixed(7);
    if (Number(ms) >= 10) { ms = (Number(ms) / 10).toPrecision(8); e += 1; }
    ms = trimFrac(ms);
    if (ms.indexOf('.') < 0) ms += '.';
    var expNeg = e < 0;
    var expStr = String(Math.min(MAX_EXP, Math.abs(e))).padStart(2, '0');
    return { sign: sign, mantissa: ms, expSign: expNeg ? '-' : '', exp: expStr, e: e };
  }

  function engineeringParts(x) {
    var sign = x < 0 ? '-' : '';
    var absX = Math.abs(x);
    if (absX === 0) return { sign: '', mantissa: '0.', expSign: '', exp: '00', e: 0 };
    var e = Math.floor(Math.log10(absX));
    var e3 = 3 * Math.floor(e / 3);
    var intDigits = e - e3 + 1;
    if (intDigits < 1) { intDigits += 3; e3 -= 3; }
    if (intDigits > 3) { intDigits -= 3; e3 += 3; }
    var m = absX / Math.pow(10, e3);
    var dec = Math.max(0, 8 - intDigits);
    var ms = m.toFixed(dec);
    if (Number(ms) >= Math.pow(10, intDigits)) {
      // Rounding pushed the mantissa to the next decade.
      e3 += 3; intDigits = e - e3 + 1; m = absX / Math.pow(10, e3); ms = m.toFixed(dec);
    }
    ms = trimFrac(ms);
    if (ms.indexOf('.') < 0) ms += '.';
    var expNeg = e3 < 0;
    var expStr = String(Math.min(MAX_EXP, Math.abs(e3))).padStart(2, '0');
    return { sign: sign, mantissa: ms, expSign: expNeg ? '-' : '', exp: expStr, e: e3 };
  }

  function needsScientific(x) {
    var absX = Math.abs(x);
    return absX !== 0 && (absX >= 1e8 || absX < 1e-7);
  }

  function normalString(x, fix) {
    var sign = x < 0 ? '-' : '';
    var absX = Math.abs(x);
    if (absX === 0) {
      if (fix !== null && fix !== undefined && fix > 0) return '0.' + '0'.repeat(fix);
      return '0.';
    }
    if (fix !== null && fix !== undefined) {
      if (fix === 0) return sign + Math.round(absX) + '.';
      return sign + absX.toFixed(fix);
    }
    var e = Math.floor(Math.log10(absX));
    var dec = Math.max(0, 7 - e);
    var t = absX.toFixed(dec);
    if (Number(t) >= 1e8) return null;
    t = trimFrac(t);
    if (t.indexOf('.') < 0) t += '.';
    return sign + t;
  }

  function TI51Engine() {
    this.power = true;
    this.resetAll();
  }

  TI51Engine.prototype.resetAll = function () {
    this.angle = 'DEG';
    this.mem = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    this.stats = { xs: [], ys: [], autoX: 0 };
    this.program = [];
    this.learnMode = false;
    this.programPointer = 0;
    this.clearNumeric();
  };

  TI51Engine.prototype.clearNumeric = function () {
    this.values = [];
    this.ops = [];
    this.displayValue = 0;
    this.inEntry = false;
    this.entry = null;
    this.operandReady = true;
    this.justEquals = false;
    this.error = false;
    this.errorMsg = '';
    this.constMode = null;
    this.second = false;
    this.inv = false;
    this.notation = 'STD';
    this.fixDigits = null;
    this.pendingMem = null;
    this.swapStore = null;
    this.polarAlt = null;
    this.statPendingX = null;
    this.learnInv = false;
    this.lastKey = null;
    return this;
  };

  /* CLR: clears the calculation, constant and display, resets scientific
   * notation but leaves memories, program, Fix, angle mode and ENG alone. */
  TI51Engine.prototype._clearDisplayKey = function () {
    var fix = this.fixDigits;
    var eng = this.notation === 'ENG';
    this.clearNumeric();
    this.fixDigits = fix;
    this.notation = eng ? 'ENG' : 'STD';
    this.power = true;
  };

  TI51Engine.prototype.clearErrors = function () {
    this.error = false;
    this.errorMsg = '';
    this.second = false;
    this.inv = false;
    this.pendingMem = null;
    this.learnInv = false;
  };

  TI51Engine.prototype.togglePower = function () {
    if (this.power) {
      this.power = false;
      this.resetAll();
    } else {
      this.resetAll();
      this.power = true;
    }
    return this;
  };

  TI51Engine.prototype.enterError = function (msg) {
    this.error = true;
    this.errorMsg = msg || 'Error';
    this.inEntry = false;
    this.entry = null;
    this.pendingMem = null;
    this.second = false;
    this.inv = false;
    this.learnInv = false;
  };

  TI51Engine.prototype.checkRange = function (x) {
    if (!isFinite(x) || isNaN(x)) { this.enterError('Error'); return 0; }
    var absX = Math.abs(x);
    if (absX !== 0 && (absX >= 1e100 || absX < 1e-99)) {
      if (absX < 1e99 && absX !== 0 && absX >= 1e-100) {
        // Underflow is reported as an error only beyond the manual limits.
        this.enterError('Error');
        return 0;
      }
      this.enterError('Error');
      return 0;
    }
    return internalRound(x);
  };

  /* ------------------------------------------------------------------ */
  /* Key dispatch                                                        */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype.press = function (key) {
    if (key === 'power') return this.togglePower();
    if (!this.power) return this;

    // Prefix keys.
    if (key === 'second') {
      if (this.learnMode) {
        // 2nd alone is not recorded; it modifies the next key.
        this.second = !this.second;
        return this;
      }
      this.second = !this.second;
      return this;
    }
    if (key === 'inv') {
      if (this.learnMode) {
        this._recordToken({ key: 'inv', code: '21' });
        this.learnInv = true;
        return this;
      }
      this.inv = !this.inv;
      return this;
    }

    if (this.learnMode) return this._learnKey(key);

    if (this.error) {
      if (key === 'clr') {
        if (this.second) this.resetAll();
        else this._clearDisplayKey();
      } else if (key === 'ce') {
        this.clearErrors();
        this.inEntry = false;
        this.entry = null;
        this.justEquals = false;
      }
      return this;
    }

    var second = this.second;
    var inv = this.inv;
    this.second = false;
    this.inv = false;

    // Waiting for a memory register number.
    if (this.pendingMem) {
      if (/^[0-9]$/.test(key)) {
        var op = this.pendingMem.op;
        this.pendingMem = null;
        this._execMem(op, Number(key));
        return this;
      }
      this.pendingMem = null;
      this.enterError('Missing register number');
      return this;
    }

    this._execKey(key, second, inv);
    return this;
  };

  TI51Engine.prototype._execKey = function (key, second, inv) {
    // Digits and decimal point (with second-function conversions and modes).
    if (/^[0-9]$/.test(key)) {
      if (second) {
        switch (key) {
          case '0': this._resetProgram(); return;
          case '1': this._convert('f_c', inv); return;
          case '2': this._convert('d_r', inv); return;
          case '3': this._convert('g_r', inv); return;
          case '4': this._convert('in_mm', inv); return;
          case '5': this._convert('gal_l', inv); return;
          case '6': this._convert('lb_kg', inv); return;
          case '7': this.angle = 'DEG'; return;
          case '8': this.angle = 'RAD'; return;
          case '9': this.angle = 'GRAD'; return;
        }
      }
      this.enterDigit(key);
      return;
    }

    switch (key) {
      case 'dot':
        if (second) { this._toggleLearn(); return; }
        this.enterDigit('.');
        return;
      case 'chs':
        if (second) { this._singleStep(); return; }
        this.changeSign();
        return;
      case 'ce':
        if (second) { this._runProgram(); return; }
        this._clearEntry();
        return;
      case 'clr':
        // 2nd CLR is CA: clear everything and restore the power-up defaults.
        if (second) this.resetAll();
        else this._clearDisplayKey();
        return;
      case 'equals':
        if (second) { this._convert('dmsdd', inv); return; }
        this.equals();
        return;
      case 'add':
        if (second) { this._statEstimate('y'); return; }
        this.binaryOperator('+');
        return;
      case 'sub':
        if (second) { this._statEstimate('x'); return; }
        this.binaryOperator('-');
        return;
      case 'mul':
        if (second) { this._statSlopeIntercept('intcp'); return; }
        this.binaryOperator('*');
        return;
      case 'div':
        if (second) { this._statSlopeIntercept('slope'); return; }
        this.binaryOperator('/');
        return;
      case 'pow':
        if (second) { this._statCorr(); return; }
        this.binaryOperator('^');
        return;
      case 'root':
        if (second) { this.applyFn('fact'); return; }
        this.binaryOperator('root');
        return;
      case 'lparen':
        if (second) { this._storeConstant(); return; }
        this.handleParen('(');
        return;
      case 'rparen':
        if (second) { this._insertPi(); return; }
        this.handleParen(')');
        return;
      case 'ee':
        if (second) {
          if (inv) { this._removeEE(true); return; }
          this.notation = this.notation === 'ENG' ? 'STD' : 'ENG';
          return;
        }
        if (inv) { this._removeEE(false); return; }
        this.handleEE();
        return;
      case 'sto':
        if (second) {
          if (inv) { this.fixDigits = null; return; }
          this.pendingMem = { op: 'fix' };
          return;
        }
        if (inv) { this.fixDigits = null; return; }
        this.pendingMem = { op: 'sto' };
        return;
      case 'rcl':
        if (second) { this.pendingMem = { op: 'exc' }; return; }
        this.pendingMem = { op: 'rcl' };
        return;
      case 'sum':
        if (second) { this.pendingMem = { op: inv ? 'proddiv' : 'prod' }; return; }
        this.pendingMem = { op: inv ? 'sumsub' : 'sumadd' };
        return;
      case 'pct':
        if (second) { this.binaryOperator('dpct'); return; }
        this.percent();
        return;
      case 'lnx':
        this.applyFn(second ? 'log' : 'ln');
        return;
      case 'ex':
        this.applyFn(second ? 'tenx' : 'ex');
        return;
      case 'sin':
        this.applyFn(second ? (inv ? 'asinh' : 'sinh') : (inv ? 'asin' : 'sin'));
        return;
      case 'cos':
        this.applyFn(second ? (inv ? 'acosh' : 'cosh') : (inv ? 'acos' : 'cos'));
        return;
      case 'tan':
        this.applyFn(second ? (inv ? 'atanh' : 'tanh') : (inv ? 'atan' : 'tan'));
        return;
      case 'x2':
        if (second) { this._statBasic('mean', inv); return; }
        this.applyFn('sq');
        return;
      case 'sqrt':
        if (second) { this._statBasic('sdev', inv); return; }
        this.applyFn('sqrt');
        return;
      case 'recip':
        if (second) { this._statBasic('var', inv); return; }
        this.applyFn('recip');
        return;
      case 'xy':
        if (second) { this._coordConvert(inv); return; }
        this.exchangeXY();
        return;
      case 'splus':
        if (second) { this._statRemove(); return; }
        this._statAdd();
        return;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Number entry                                                        */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype.startEntry = function (ch) {
    this.inEntry = true;
    this.entry = { sign: 1, digits: '', hasDot: false, fracLen: 0, expStage: false, expDigits: '', expNeg: false };
    if (ch === '.') {
      this.entry.hasDot = true;
      this.entry.digits = '0';
    } else {
      this.entry.digits = ch;
    }
    this.justEquals = false;
    this.swapStore = this.swapStore; // preserved for x⇄y data entry / P→R
    this.polarAlt = null;
    this.operandReady = true;
  };

  TI51Engine.prototype.enterDigit = function (ch) {
    if (this.statPendingX !== null && !this.inEntry) {
      // A pending x value only lives until the next entry starts.
    }
    if (!this.inEntry || !this.entry) {
      this.startEntry(ch);
      return;
    }
    var e = this.entry;
    if (e.expStage) {
      if (ch === '.') return;
      e.expDigits = (e.expDigits + ch).slice(-2);
      return;
    }
    if (ch === '.') {
      if (!e.hasDot) {
        e.hasDot = true;
        e.fracLen = 0;
        if (!e.digits) e.digits = '0';
      }
      return;
    }
    var sig = e.digits.replace(/^0+(?=\d)/, '');
    if (sig === '0') sig = '';
    var count = e.hasDot ? e.digits.replace(/^0+/, '').length : sig.length;
    if (count >= 8) return;
    if (!e.hasDot && e.digits === '0') e.digits = ch;
    else e.digits += ch;
    if (e.hasDot) e.fracLen += 1;
    if (e.digits.length > 12) e.digits = e.digits.slice(0, 12);
  };

  TI51Engine.prototype.mantissaText = function (e) {
    var ds = e.digits || '0';
    if (!e.hasDot) return ds;
    var fl = e.fracLen || 0;
    if (fl === 0) return ds + '.';
    var cut = ds.length - fl;
    if (cut <= 0) return '0.' + '0'.repeat(-cut) + ds;
    return ds.slice(0, cut) + '.' + ds.slice(cut);
  };

  TI51Engine.prototype.entryNumber = function () {
    var e = this.entry;
    if (!e) return this.displayValue;
    var s = this.mantissaText(e);
    if (s.charAt(s.length - 1) === '.') s = s.slice(0, -1);
    var v = Number(s || '0');
    if (e.expStage) {
      var ex = e.expDigits ? parseInt(e.expDigits, 10) : 0;
      if (e.expNeg) ex = -ex;
      v = v * Math.pow(10, ex);
    }
    if (e.sign < 0) v = -v;
    return internalRound(v);
  };

  TI51Engine.prototype.finishEntry = function () {
    if (this.inEntry && this.entry) {
      var hadExp = !!this.entry.expStage;
      this.displayValue = this.entryNumber();
      this.inEntry = false;
      this.entry = null;
      if (hadExp) this.notation = 'SCI';
      if (this.notation === 'STD' && needsScientific(this.displayValue)) {
        // automatically displayed in scientific notation, not locked
      }
    }
    return this.displayValue;
  };

  TI51Engine.prototype.handleEE = function () {
    if (this.inEntry && this.entry) {
      if (this.entry.expStage) return;
      this.entry.expStage = true;
      this.entry.expDigits = '';
      this.entry.expNeg = false;
      if (!this.entry.hasDot) this.entry.hasDot = true;
      return;
    }
    // Start a scientific entry from the displayed value.
    var sp = scientificParts(this.displayValue);
    var m = sp.mantissa.replace(/\.$/, '').replace('.', '');
    this.inEntry = true;
    this.entry = { sign: this.displayValue < 0 ? -1 : 1, digits: m || '0', hasDot: true, fracLen: (m.split('.')[1] || '').length, expStage: true, expDigits: (sp.exp || '').replace(/^0+(?=\d)/, '').slice(-2), expNeg: sp.expSign === '-' };
    if (!this.entry.expDigits || this.entry.expDigits === '0') this.entry.expDigits = '';
    this.entry.hasDot = sp.mantissa.indexOf('.') >= 0;
    this.entry.fracLen = (sp.mantissa.split('.')[1] || '').replace(/^0+$/, '').length;
    this.operandReady = true;
  };

  TI51Engine.prototype._removeEE = function (eng) {
    if (eng) {
      if (this.notation === 'ENG') this.notation = 'STD';
      else if (this.notation === 'SCI') this.notation = 'STD';
      return;
    }
    if (this.notation === 'SCI') {
      if (this.inEntry) return;
      var absX = Math.abs(this.displayValue);
      if (absX === 0 || (absX >= 1e-7 && absX < 1e8)) this.notation = 'STD';
      else this.notation = 'STD';
    }
  };

  TI51Engine.prototype.changeSign = function () {
    if (this.inEntry && this.entry) {
      if (this.entry.expStage) this.entry.expNeg = !this.entry.expNeg;
      else this.entry.sign = -this.entry.sign;
      return;
    }
    this.displayValue = internalRound(-this.displayValue);
  };

  TI51Engine.prototype._insertPi = function () {
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    this.displayValue = internalRound(PI);
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = false;
    this.swapStore = null;
    this.polarAlt = null;
  };

  /* ------------------------------------------------------------------ */
  /* Immediate functions                                                 */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype.applyFn = function (fn) {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var x = this.displayValue;
    var r;
    switch (fn) {
      case 'sq': r = x * x; break;
      case 'sqrt':
        if (x < 0) return this.enterError('Square root of negative');
        r = Math.sqrt(x); break;
      case 'recip':
        if (x === 0) return this.enterError('Division by zero');
        r = 1 / x; break;
      case 'fact': {
        if (x < 0 || x > 69 || Math.floor(x) !== x) return this.enterError('Factorial');
        r = 1;
        for (var i = 2; i <= x; i++) r *= i;
        break;
      }
      case 'ln':
        if (x <= 0) return this.enterError('Logarithm');
        r = Math.log(x); break;
      case 'log':
        if (x <= 0) return this.enterError('Logarithm');
        r = Math.log10(x); break;
      case 'ex':
        r = Math.exp(x); break;
      case 'tenx':
        r = Math.pow(10, x); break;
      case 'sin': {
        var rad = this.toRadians(x);
        var ks = Math.round(rad / PI);
        r = Math.abs(rad - ks * PI) < 1e-9 ? 0 : Math.sin(rad);
        break;
      }
      case 'cos': {
        var radc = this.toRadians(x);
        var kc = Math.round(radc / PI - 0.5);
        r = Math.abs(radc - (kc + 0.5) * PI) < 1e-9 ? 0 : Math.cos(radc);
        break;
      }
      case 'tan': {
        var deg = this.angle === 'DEG' ? x : this.angle === 'GRAD' ? x * 0.9 : x * 180 / PI;
        var m = ((deg % 180) + 180) % 180;
        if (Math.abs(m - 90) < 1e-9) return this.enterError('Tangent undefined');
        var radt = this.toRadians(x);
        var kt = Math.round(radt / PI);
        r = Math.abs(radt - kt * PI) < 1e-9 ? 0 : Math.tan(radt);
        break;
      }
      case 'asin':
        if (x < -1 || x > 1) return this.enterError('Arcsine');
        r = this.fromRadians(Math.asin(x)); break;
      case 'acos':
        if (x < -1 || x > 1) return this.enterError('Arccosine');
        r = this.fromRadians(Math.acos(x)); break;
      case 'atan':
        r = this.fromRadians(Math.atan(x)); break;
      case 'sinh':
        if (Math.abs(x) >= 227.95592) return this.enterError('Hyperbolic');
        r = Math.sinh(x); break;
      case 'cosh':
        if (Math.abs(x) >= 227.95592) return this.enterError('Hyperbolic');
        r = Math.cosh(x); break;
      case 'tanh':
        r = Math.tanh(x); break;
      case 'asinh':
        r = Math.asinh(x); break;
      case 'acosh':
        if (x < 1) return this.enterError('Inverse hyperbolic');
        r = Math.acosh(x); break;
      case 'atanh':
        if (Math.abs(x) >= 1) return this.enterError('Inverse hyperbolic');
        r = Math.atanh(x); break;
      default:
        r = x;
    }
    r = this.checkRange(r);
    if (this.error) return;
    this.displayValue = r;
    this.operandReady = true;
    this.justEquals = false;
    this.swapStore = null;
    this.polarAlt = null;
    this.statPendingX = null;
  };

  TI51Engine.prototype.toRadians = function (x) {
    if (this.angle === 'DEG') return x * PI / 180;
    if (this.angle === 'GRAD') return x * PI / 200;
    return x;
  };

  TI51Engine.prototype.fromRadians = function (x) {
    if (this.angle === 'DEG') return x * 180 / PI;
    if (this.angle === 'GRAD') return x * 200 / PI;
    return x;
  };

  /* ------------------------------------------------------------------ */
  /* AOS arithmetic                                                      */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype.reduceTop = function () {
    var op = this.ops.pop();
    if (op === '(') { this.ops.push(op); return; }
    var b = this.values.pop();
    var a = this.values.pop();
    if (a === undefined || b === undefined) { this.enterError('Error'); return; }
    var r;
    switch (op) {
      case '+': r = a + b; break;
      case '-': r = a - b; break;
      case '*': r = a * b; break;
      case '/':
        if (b === 0) { this.enterError('Division by zero'); return; }
        r = a / b; break;
      case 'dpct':
        if (b === 0) { this.enterError('Percentage change'); return; }
        r = (a - b) / b * 100; break;
      case '^':
        if (a < 0 || (a === 0 && b <= 0)) { this.enterError('Power'); return; }
        r = Math.pow(a, b); break;
      case 'root':
        if (a < 0 || b === 0 || (a === 0 && b < 0)) { this.enterError('Root'); return; }
        r = Math.pow(a, 1 / b); break;
      default: r = a;
    }
    r = this.checkRange(r);
    if (this.error) return;
    this.values.push(r);
    this.displayValue = r;
  };

  TI51Engine.prototype.reduceFor = function (op) {
    var p = PREC[op];
    while (this.ops.length) {
      var top = this.ops[this.ops.length - 1];
      if (top === '(') break;
      if (PREC[top] >= p) {
        this.reduceTop();
        if (this.error) return;
      } else break;
    }
  };

  TI51Engine.prototype.binaryOperator = function (op) {
    if (this.error) return;
    if (this.constMode) this.constMode = null;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    this.swapStore = null;
    this.polarAlt = null;
    this.statPendingX = null;
    // Two binary operations in succession (or an operator before the first
    // operand) is an error on the TI-51-III: the display flashes.
    if (!this.operandReady) {
      this.enterError('Operation');
      return;
    }
    this.values.push(internalRound(this.displayValue));
    this.operandReady = false;
    this.justEquals = false;
    this.reduceFor(op);
    if (this.error) return;
    this.ops.push(op);
    if (this.values.length) this.displayValue = this.values[this.values.length - 1];
  };

  TI51Engine.prototype.handleParen = function (ch) {
    if (this.constMode) this.constMode = null;
    if (ch === '(') {
      if (this.inEntry) this.finishEntry();
      if (this.error) return;
      // Implicit multiplication: value ( ... )
      if (this.operandReady && (this.justEquals || this.values.length > 0 || this.ops.length > 0 || this.displayValue !== 0)) {
        this.values.push(internalRound(this.displayValue));
        this.ops.push('*');
      }
      var open = 0;
      for (var i = 0; i < this.ops.length; i++) if (this.ops[i] === '(') open++;
      if (open >= 9) return this.enterError('Parentheses');
      this.ops.push('(');
      this.operandReady = false;
      this.inEntry = false;
      this.justEquals = false;
      return;
    }
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    if (this.ops.indexOf('(') < 0) return this.enterError('Parentheses');
    if (this.operandReady) this.values.push(internalRound(this.displayValue));
    else this.values.push(internalRound(this.displayValue));
    this.operandReady = false;
    while (this.ops.length && this.ops[this.ops.length - 1] !== '(') {
      this.reduceTop();
      if (this.error) return;
    }
    if (this.ops[this.ops.length - 1] === '(') this.ops.pop();
    var groupResult = this.values.pop();
    this.displayValue = groupResult === undefined ? 0 : groupResult;
    this.operandReady = true;
    this.justEquals = false;
  };

  TI51Engine.prototype.equals = function () {
    if (this.error) return;
    if (this.constMode) {
      var inp;
      if (this.inEntry) {
        inp = this.entryNumber();
        this.inEntry = false;
        this.entry = null;
      } else {
        inp = this.displayValue;
      }
      var cm = this.constMode;
      var out = this.computeConst(cm.op, cm.value, inp);
      if (this.error) return;
      this.displayValue = out;
      this.operandReady = true;
      this.justEquals = true;
      this.inEntry = false;
      return;
    }
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    this.swapStore = null;
    this.polarAlt = null;
    if (this.values.length === 0 && this.ops.length === 0) {
      this.justEquals = true;
      return;
    }
    this.values.push(internalRound(this.displayValue));
    this.operandReady = false;
    while (this.ops.length) {
      if (this.ops[this.ops.length - 1] === '(') { this.ops.pop(); continue; }
      this.reduceTop();
      if (this.error) return;
    }
    this.displayValue = this.values.length ? this.values[this.values.length - 1] : 0;
    this.values = [];
    this.ops = [];
    this.operandReady = true;
    this.inEntry = false;
    this.justEquals = true;
  };

  TI51Engine.prototype.percent = function () {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var x = this.displayValue;
    var topOp = this.ops.length ? this.ops[this.ops.length - 1] : null;
    var result;
    if ((topOp === '+' || topOp === '-') && this.values.length) {
      var base = this.values[this.values.length - 1];
      result = internalRound(base * x / 100);
    } else if ((topOp === '*' || topOp === '/') && this.values.length) {
      result = internalRound(x / 100);
    } else {
      result = internalRound(x / 100);
    }
    // For + and -, the percentage amount is displayed now and = completes
    // the add-on or discount against the originally stored base value.
    this.displayValue = result;
    this.operandReady = true;
    this.justEquals = false;
    this.inEntry = false;
    this.entry = null;
  };

  /* ------------------------------------------------------------------ */
  /* Memory                                                              */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype._execMem = function (op, n) {
    if (this.error) return;
    if (op === 'fix') {
      if (n > 7) { this.enterError('Fix'); return; }
      this.fixDigits = n;
      return;
    }
    var x = this.inEntry ? this.entryNumber() : this.displayValue;
    if (this.inEntry) { this.displayValue = x; this.inEntry = false; this.entry = null; }
    switch (op) {
      case 'sto': this.mem[n] = internalRound(x); break;
      case 'rcl':
        this.displayValue = internalRound(this.mem[n]);
        this.operandReady = true;
        this.inEntry = false;
        this.entry = null;
        this.justEquals = false;
        this.swapStore = null;
        this.polarAlt = null;
        break;
      case 'sumadd':
        this.mem[n] = this.checkRange(this.mem[n] + x); break;
      case 'sumsub':
        this.mem[n] = this.checkRange(this.mem[n] - x); break;
      case 'prod':
        this.mem[n] = this.checkRange(this.mem[n] * x); break;
      case 'proddiv':
        if (x === 0) { this.enterError('Division by zero'); return; }
        this.mem[n] = this.checkRange(this.mem[n] / x); break;
      case 'exc':
        var old = this.mem[n];
        this.mem[n] = internalRound(x);
        this.displayValue = internalRound(old);
        this.operandReady = true;
        this.inEntry = false;
        this.entry = null;
        this.justEquals = false;
        break;
    }
    if (this.error) return;
  };

  /* ------------------------------------------------------------------ */
  /* Constant arithmetic                                                 */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype._storeConstant = function () {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    if (!this.ops.length || this.ops[this.ops.length - 1] === '(') {
      this.enterError('Constant');
      return;
    }
    var op = this.ops[this.ops.length - 1];
    var m = this.displayValue;
    if (this.values.length) this.values.pop();
    this.ops = [];
    this.values = [];
    this.constMode = { op: op, value: m };
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = false;
  };

  TI51Engine.prototype.computeConst = function (op, m, x) {
    var r;
    switch (op) {
      case '+': r = x + m; break;
      case '-': r = x - m; break;
      case '*': r = x * m; break;
      case '/':
        if (m === 0) { this.enterError('Division by zero'); return 0; }
        r = x / m; break;
      case 'dpct':
        if (m === 0) { this.enterError('Percentage change'); return 0; }
        r = (x - m) / m * 100; break;
      case '^':
        if (x < 0 || (x === 0 && m <= 0)) { this.enterError('Power'); return 0; }
        r = Math.pow(x, m); break;
      case 'root':
        if (x < 0 || m === 0) { this.enterError('Root'); return 0; }
        r = Math.pow(x, 1 / m); break;
      default: r = x;
    }
    return this.checkRange(r);
  };

  /* ------------------------------------------------------------------ */
  /* x⇄y, coordinates and conversions                                    */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype.exchangeXY = function () {
    if (this.error) return;
    // 1. Pending binary operator: swap the displayed operand with the stored one.
    if (this.values.length && this.ops.length && this.ops[this.ops.length - 1] !== '(') {
      var cur;
      if (this.inEntry) {
        cur = this.entryNumber();
      } else {
        cur = this.displayValue;
      }
      var i = this.values.length - 1;
      var t = this.values[i];
      this.values[i] = internalRound(cur);
      this.displayValue = t;
      this.operandReady = true;
      this.inEntry = false;
      this.entry = null;
      this.justEquals = false;
      this.swapStore = null;
      this.polarAlt = null;
      this.statPendingX = null;
      return;
    }
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    // 2. Toggle between the two results of a coordinate conversion.
    if (this.polarAlt !== null) {
      var alt = this.polarAlt;
      this.polarAlt = this.displayValue;
      this.displayValue = alt;
      this.operandReady = true;
      this.inEntry = false;
      return;
    }
    // 3. Store the displayed value for x⇄y entry (P→R, R→P, data pairs).
    this.swapStore = internalRound(this.displayValue);
    this.displayValue = 0;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = false;
    this.statPendingX = this.swapStore;
  };

  TI51Engine.prototype._coordConvert = function (inv) {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var swapped = this.swapStore;
    var cur = this.displayValue;
    if (swapped === null || swapped === undefined) {
      return this.enterError('Coordinate conversion');
    }
    if (!inv) {
      // Polar (r, θ) to rectangular (x, y): r was stored by x⇄y.
      var r = swapped, th = this.toRadians(cur);
      var x = r * Math.cos(th), y = r * Math.sin(th);
      x = this.checkRange(x);
      if (this.error) return;
      this.displayValue = x;
      this.polarAlt = this.checkRange(y);
      if (this.error) return;
    } else {
      // Rectangular (x, y) to polar: x stored by x⇄y, y displayed.
      var xr = swapped, yr = cur;
      var rad = Math.sqrt(xr * xr + yr * yr);
      var ang = this.fromRadians(Math.atan2(yr, xr));
      rad = this.checkRange(rad);
      if (this.error) return;
      ang = this.checkRange(ang);
      if (this.error) return;
      this.displayValue = ang;
      this.polarAlt = rad;
    }
    this.swapStore = null;
    this.statPendingX = null;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = true;
  };

  TI51Engine.prototype._convert = function (kind, inv) {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var x = this.displayValue;
    var r;
    switch (kind) {
      case 'in_mm': r = inv ? x / 25.4 : x * 25.4; break;
      case 'gal_l': r = inv ? x / 3.785411784 : x * 3.785411784; break;
      case 'lb_kg': r = inv ? x / 0.45359237 : x * 0.45359237; break;
      case 'f_c': r = inv ? x * 9 / 5 + 32 : (x - 32) * 5 / 9; break;
      case 'd_r': r = inv ? x * 180 / PI : x * PI / 180; break;
      case 'g_r': r = inv ? x * 200 / PI : x * PI / 200; break;
      case 'dmsdd': r = inv ? this._degToDMS(x) : this._dmsToDeg(x); break;
      default: r = x;
    }
    r = this.checkRange(r);
    if (this.error) return;
    this.displayValue = r;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = false;
    this.swapStore = null;
    this.polarAlt = null;
  };

  TI51Engine.prototype._dmsToDeg = function (x) {
    var sign = x < 0 ? -1 : 1;
    var absX = Math.abs(x);
    var d = Math.floor(absX + 1e-12);
    var mmss = (absX - d) * 100;
    var mm = Math.floor(mmss + 1e-9);
    var ss = (mmss - mm) * 100;
    if (mm >= 100 || ss >= 100) { this.enterError('DMS'); return 0; }
    return sign * (d + mm / 60 + ss / 3600);
  };

  TI51Engine.prototype._degToDMS = function (x) {
    var sign = x < 0 ? -1 : 1;
    var absX = Math.abs(x);
    var d = Math.floor(absX + 1e-12);
    var rem = (absX - d) * 60;
    var m = Math.floor(rem + 1e-9);
    var s = (rem - m) * 60;
    // Round seconds to two decimal places.
    s = Math.round(s * 100) / 100;
    if (s >= 60) { s -= 60; m += 1; }
    if (m >= 60) { m -= 60; d += 1; }
    return sign * (d + m / 100 + s / 10000);
  };

  /* ------------------------------------------------------------------ */
  /* Statistics and linear regression                                    */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype._statSums = function () {
    var s = this.stats, n = s.ys.length;
    var sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (var i = 0; i < n; i++) {
      var x = s.xs[i], y = s.ys[i];
      sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
    }
    return { n: n, sx: sx, sy: sy, sxx: sxx, syy: syy, sxy: sxy };
  };

  TI51Engine.prototype._statAdd = function () {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var y = this.displayValue;
    var s = this.stats;
    var x;
    if (this.statPendingX !== null && this.statPendingX !== undefined) {
      x = this.statPendingX;
      s.autoX = x + 1;
    } else {
      x = s.autoX;
      s.autoX = x + 1;
    }
    s.xs.push(internalRound(x));
    s.ys.push(internalRound(y));
    this.statPendingX = null;
    this.swapStore = null;
    // Display the number of entries entered so far.
    this.displayValue = s.ys.length;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = false;
  };

  TI51Engine.prototype._statRemove = function () {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var s = this.stats;
    if (!s.ys.length) return this.enterError('No data');
    var y = this.displayValue;
    var xwant = this.statPendingX;
    var idx = -1;
    for (var i = s.ys.length - 1; i >= 0; i--) {
      if (Math.abs(s.ys[i] - y) <= Math.max(1e-9, Math.abs(y) * 1e-9)) {
        if (xwant === null || xwant === undefined || Math.abs(s.xs[i] - xwant) <= Math.max(1e-9, Math.abs(xwant) * 1e-9)) { idx = i; break; }
      }
    }
    if (idx < 0) idx = s.ys.length - 1;
    s.xs.splice(idx, 1);
    s.ys.splice(idx, 1);
    this.statPendingX = null;
    this.swapStore = null;
    this.displayValue = s.ys.length;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = false;
  };

  TI51Engine.prototype._statBasic = function (kind, inv) {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var arr = inv ? this.stats.xs : this.stats.ys;
    var n = arr.length;
    if (n === 0) return this.enterError('No data');
    var mean = 0, i;
    for (i = 0; i < n; i++) mean += arr[i];
    mean /= n;
    var m2 = 0;
    for (i = 0; i < n; i++) m2 += (arr[i] - mean) * (arr[i] - mean);
    var r;
    if (kind === 'mean') r = mean;
    else if (kind === 'var') r = m2 / n;
    else {
      if (n < 2) return this.enterError('No data');
      r = Math.sqrt(m2 / (n - 1));
    }
    r = this.checkRange(r);
    if (this.error) return;
    this.displayValue = r;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = true;
    this.swapStore = null;
    this.polarAlt = null;
  };

  TI51Engine.prototype._regression = function () {
    var sm = this._statSums();
    if (sm.n < 2) return null;
    var den = sm.n * sm.sxx - sm.sx * sm.sx;
    var denY = sm.n * sm.syy - sm.sy * sm.sy;
    if (den === 0) return { vertical: true, sm: sm, den: den };
    var slope = (sm.n * sm.sxy - sm.sx * sm.sy) / den;
    var intcp = (sm.sy - slope * sm.sx) / sm.n;
    var corr = 0;
    if (denY > 0) corr = (sm.n * sm.sxy - sm.sx * sm.sy) / Math.sqrt(den * denY);
    return { slope: slope, intcp: intcp, corr: corr, sm: sm, vertical: false };
  };

  TI51Engine.prototype._statSlopeIntercept = function (kind) {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var reg = this._regression();
    if (!reg || reg.vertical) return this.enterError('Regression');
    var r = kind === 'slope' ? reg.slope : reg.intcp;
    r = this.checkRange(r);
    if (this.error) return;
    this.displayValue = r;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = true;
    this.swapStore = null;
    this.polarAlt = null;
  };

  TI51Engine.prototype._statCorr = function () {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var reg = this._regression();
    if (!reg || reg.vertical) return this.enterError('Correlation');
    var r = this.checkRange(reg.corr);
    if (this.error) return;
    this.displayValue = r;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = true;
    this.swapStore = null;
    this.polarAlt = null;
  };

  TI51Engine.prototype._statEstimate = function (which) {
    if (this.error) return;
    if (this.inEntry) this.finishEntry();
    if (this.error) return;
    var reg = this._regression();
    if (!reg || reg.vertical) return this.enterError('Regression');
    var x = this.displayValue;
    var r;
    if (which === 'y') r = reg.slope * x + reg.intcp;
    else r = (x - reg.intcp) / reg.slope;
    r = this.checkRange(r);
    if (this.error) return;
    this.displayValue = r;
    this.operandReady = true;
    this.inEntry = false;
    this.entry = null;
    this.justEquals = true;
    this.swapStore = null;
    this.polarAlt = null;
  };

  /* ------------------------------------------------------------------ */
  /* Programming                                                         */
  /* ------------------------------------------------------------------ */

  var KEY_CODE = {
    // row * 10 + column (1-based) for the primary key
    second: '11', sin: '12', cos: '13', tan: '14', clr: '15',
    inv: '21', pct: '22', lnx: '23', ex: '24', root: '25',
    xy: '31', x2: '32', sqrt: '33', recip: '34', pow: '35',
    splus: '41', ee: '42', lparen: '43', rparen: '44', div: '45',
    sto: '51', '7': '52', '8': '53', '9': '54', mul: '55',
    rcl: '61', '4': '62', '5': '63', '6': '64', sub: '65',
    sum: '71', '1': '72', '2': '73', '3': '74', add: '75',
    ce: '81', '0': '82', dot: '83', chs: '84', equals: '85'
  };
  // Second-function column codes: col 1..5 -> 6,7,8,9,0
  function secondCodeFor(key) {
    var c = KEY_CODE[key];
    if (!c) return '00';
    var col = Number(c.charAt(1));
    var secondCol = (col + 5) % 10;
    return c.charAt(0) + String(secondCol);
  }
  function codeFor(key, second) {
    if (second) return secondCodeFor(key);
    if (/^[0-9]$/.test(key)) return '0' + key;
    return KEY_CODE[key] || '00';
  }

  TI51Engine.prototype._toggleLearn = function () {
    if (this.learnMode) {
      this.learnMode = false;
      this.second = false;
      this.learnInv = false;
      this.displayValue = 0;
      this.inEntry = false;
      this.entry = null;
      this.operandReady = true;
      this.justEquals = false;
      this.learnInv = false;
      return;
    }
    this.clearErrors();
    this.clearNumeric2ForLearn();
    this.learnMode = true;
    this.programPointer = 0;
  };

  TI51Engine.prototype.clearNumeric2ForLearn = function () {
    this.values = [];
    this.ops = [];
    this.inEntry = false;
    this.entry = null;
    this.constMode = null;
    this.swapStore = null;
    this.polarAlt = null;
    this.statPendingX = null;
    this.pendingMem = null;
    this.error = false;
  };

  TI51Engine.prototype._resetProgram = function () {
    this.programPointer = 0;
    this.second = false;
    this.inv = false;
  };

  TI51Engine.prototype._singleStep = function () {
    if (!this.learnMode) return;
    this.programPointer = (this.programPointer + 1) % 32;
  };

  TI51Engine.prototype._recordToken = function (tok) {
    this.program[this.programPointer] = tok;
    this.programPointer = (this.programPointer + 1) % 32;
  };

  TI51Engine.prototype._learnKey = function (key) {
    var second = this.second;
    var inv = this.learnInv;
    this.second = false;
    if (key === 'dot' && second) {
      // Leave learn mode.
      this.learnMode = false;
      this.learnInv = false;
      this.displayValue = 0;
      this.inEntry = false;
      this.entry = null;
      this.operandReady = true;
      return;
    }
    var tok = { key: key, second: !!second, inv: !!inv, code: codeFor(key, second) };
    this._recordToken(tok);
    this.learnInv = false;
  };

  TI51Engine.prototype._runProgram = function () {
    if (this.error) { this.clearErrors(); return; }
    if (this.learnMode) return;
    if (this.polarAlt !== null) this.polarAlt = null;
    if (this.inEntry) this.finishEntry();
    var steps = 0;
    var maxSteps = 3200;
    this.programPointer = 0;
    var invArmed = false;
    while (steps < maxSteps) {
      var tok = this.program[this.programPointer];
      if (!tok) break;
      this.programPointer = (this.programPointer + 1) % 32;
      steps++;
      if (tok.key === 'inv') { invArmed = !invArmed; continue; }
      if (tok.key === 'ce' && tok.second) break;          // R/S: stop
      if (tok.key === '0' && tok.second) {                 // Rst: go to 00
        this.programPointer = 0;
        invArmed = false;
        continue;
      }
      if (tok.key === 'second') continue;
      var inv = !!tok.inv || invArmed;
      invArmed = false;
      this._execKey(tok.key, !!tok.second, inv);
      if (this.error) break;
    }
    if (steps >= maxSteps && !this.error) {
      this.enterError('Program loop');
    }
    this.second = false;
    this.inv = false;
  };

  /* ------------------------------------------------------------------ */
  /* Display                                                             */
  /* ------------------------------------------------------------------ */

  TI51Engine.prototype._blankCells = function () {
    var cells = [];
    for (var i = 0; i < 12; i++) cells.push({ ch: '', dot: false, lit: false, sign: i === 0 || i === 9 });
    return cells;
  };

  TI51Engine.prototype._putNumber = function (str, rightAlign) {
    // str like "-12.34"; returns 12 cells: sign, 8 digits, exp sign, 2 exp digits.
    var cells = this._blankCells();
    var neg = false;
    if (str.charAt(0) === '-') { neg = true; str = str.slice(1); }
    if (neg) { cells[0] = { ch: '-', dot: false, lit: true, sign: true }; }
    var chars = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charAt(i);
      if (c === '.') {
        if (chars.length) chars[chars.length - 1].dot = true;
        else chars.push({ ch: '', dot: true, lit: true });
      } else {
        chars.push({ ch: c, dot: false, lit: true });
      }
    }
    if (chars.length > 8) chars = chars.slice(chars.length - 8);
    var start = rightAlign ? 8 - chars.length : 0;
    for (var j = 0; j < chars.length && start + j < 8; j++) {
      if (start + j >= 0) cells[1 + start + j] = chars[j];
    }
    return cells;
  };

  TI51Engine.prototype._putScientific = function (sign, mant, expSign, exp, options) {
    var cells = this._blankCells();
    if (sign === '-') cells[0] = { ch: '-', dot: false, lit: true, sign: true };
    var chars = [];
    for (var i = 0; i < mant.length; i++) {
      var c = mant.charAt(i);
      if (c === '.') {
        if (chars.length) chars[chars.length - 1].dot = true;
        else chars.push({ ch: '', dot: true, lit: true });
      } else {
        chars.push({ ch: c, dot: false, lit: true });
      }
    }
    var leftJustify = options && options.left;
    var start = leftJustify ? 0 : 8 - chars.length;
    if (leftJustify) {
      for (var k = 0; k < chars.length && k < 8; k++) cells[1 + k] = chars[k];
    } else {
      for (var j = 0; j < chars.length && j < 8; j++) {
        var pos = start + j;
        if (pos >= 0 && pos < 8) cells[1 + pos] = chars[j];
      }
    }
    if (expSign === '-') cells[9] = { ch: '-', dot: false, lit: true, sign: true };
    var ex = (exp || '00').padStart(2, '0');
    cells[10] = { ch: ex.charAt(0), dot: false, lit: true };
    cells[11] = { ch: ex.charAt(1), dot: false, lit: true };
    return cells;
  };

  TI51Engine.prototype._formatResult = function () {
    var v = this.displayValue;
    var fix = this.fixDigits;
    var mode = this.notation;
    if (mode === 'SCI') {
      var sp = scientificParts(v);
      var m = sp.mantissa;
      if (fix !== null && fix !== undefined) {
        var mm = Number(m);
        m = mm.toFixed(fix);
      }
      return { mode: 'scientific', cells: this._putScientific(sp.sign, m, sp.expSign, sp.exp, { left: true }), text: (sp.sign || '') + m + ' ' + sp.exp, read: sp };
    }
    if (mode === 'ENG') {
      var ep = engineeringParts(v);
      var em = ep.mantissa;
      if (fix !== null && fix !== undefined) {
        // Keep 1-3 integer digits; fixed decimals after the point.
        em = Number(em).toFixed(fix);
      }
      return { mode: 'scientific', cells: this._putScientific(ep.sign, em, ep.expSign, ep.exp, { left: true }), text: (ep.sign || '') + em + ' ' + ep.exp, read: ep };
    }
    if (needsScientific(v)) {
      var sp2 = scientificParts(v);
      var m2 = sp2.mantissa;
      if (fix !== null && fix !== undefined) m2 = Number(m2).toFixed(fix);
      return { mode: 'scientific', cells: this._putScientific(sp2.sign, m2, sp2.expSign, sp2.exp, { left: true }), text: (sp2.sign || '') + m2 + ' ' + sp2.exp, read: sp2 };
    }
    var ns = normalString(v, fix);
    if (ns === null) ns = '0.';
    return { mode: 'normal', cells: this._putNumber(ns, true), text: ns };
  };

  TI51Engine.prototype._readableScientific = function (cells) {
    var sign = cells[0] && cells[0].ch === '-' ? '-' : '';
    var m = '';
    for (var i = 1; i <= 8; i++) {
      var c = cells[i];
      if (!c) continue;
      if (c.ch) m += c.ch;
      if (c.dot) m += '.';
    }
    if (m.indexOf('.') < 0) m += '.';
    var es = cells[9] && cells[9].ch === '-' ? '-' : '';
    var ex = ((cells[10] && cells[10].ch) || '0') + ((cells[11] && cells[11].ch) || '0');
    return sign + m + ' x10^' + (es === '-' ? '-' : '') + parseInt(ex, 10);
  };

  TI51Engine.prototype.getDisplay = function () {
    if (!this.power) {
      return { on: false, mode: 'off', cells: [], text: '', summary: 'Display off', angle: this.angle, second: false, inv: false, learn: false, message: '' };
    }
    if (this.learnMode) {
      var step = this.programPointer % 32;
      var tok = this.program[step];
      var code = tok ? tok.code : '00';
      var stepStr = String(step).padStart(2, '0');
      var cellsL = this._blankCells();
      cellsL[2] = { ch: stepStr.charAt(0), dot: false, lit: true };
      cellsL[3] = { ch: stepStr.charAt(1), dot: false, lit: true };
      cellsL[6] = { ch: code.charAt(0), dot: false, lit: true };
      cellsL[7] = { ch: code.charAt(1), dot: false, lit: true };
      return {
        on: true, mode: 'learn', cells: cellsL, text: stepStr + ' ' + code,
        summary: 'learn mode, step ' + stepStr + ', code ' + code,
        angle: this.angle, second: this.second, inv: false, learn: true, message: ''
      };
    }
    if (this.error) {
      // Flashing display: show the value and let the view flash it.
      var snap = this._formatResult();
      return {
        on: true, mode: 'error', cells: snap.cells, text: snap.text, flashing: true,
        summary: 'display flashing (' + (this.errorMsg || 'error') + ')',
        angle: this.angle, second: this.second, inv: this.inv, learn: false, message: this.errorMsg
      };
    }

    var cells, text, mode, summary;
    if (this.inEntry && this.entry) {
      var e = this.entry;
      var neg = e.sign < 0;
      var mStr = this.mantissaText(e);
      if (e.expStage) {
        var exp = e.expDigits ? e.expDigits.padStart(2, '0').slice(-2) : '00';
        cells = this._putScientific(neg ? '-' : '', mStr, e.expNeg ? '-' : '', exp, { left: true });
        text = (neg ? '-' : '') + mStr + (e.expNeg ? '-' : ' ') + exp;
        mode = 'scientific';
        summary = (neg ? '-' : '') + mStr + ' x10^' + (e.expNeg ? '-' : '') + parseInt(exp, 10);
      } else {
        var raw = (neg ? '-' : '') + mStr + (e.hasDot ? '' : '.');
        cells = this._putNumber((neg ? '-' : '') + mStr + (e.hasDot ? '' : '.'), false);
        text = raw;
        mode = 'entry';
        summary = raw;
      }
    } else {
      var snap2 = this._formatResult();
      cells = snap2.cells;
      text = snap2.text;
      mode = snap2.mode;
      if (mode === 'scientific') summary = this._readableScientific(cells);
      else summary = text;
    }
    if (this.second) summary += ' [2nd]';
    if (this.inv) summary += ' [INV]';
    return {
      on: true, mode: mode, cells: cells, text: text, summary: summary,
      angle: this.angle, second: this.second, inv: this.inv, learn: false, message: ''
    };
  };

  return TI51Engine;
});
