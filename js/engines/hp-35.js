/*
 * Hewlett-Packard HP-35 (1972) - independent high-level logic emulation.
 *
 * Part of QALQ, released under the MIT licence. This engine follows the
 * published HP-35 operating manual, HP errata, Hewlett-Packard Journal and
 * Cochran's design notes. It contains no HP ROM contents, microcode tables
 * or copied emulator code.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else {
    root.QalqEngines = root.QalqEngines || {};
    root.QalqEngines.HP35 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DIGITS = 10;
  var OVERFLOW = 9.999999999e99;
  var UNDERFLOW = 1e-99;
  var PI = 3.141592654;
  var DISPLAY_CELLS = 15;

  function round10(value) {
    if (value === 0) return 0;
    if (!isFinite(value)) return value;
    var sign = value < 0 ? -1 : 1;
    var abs = Math.abs(value);
    var rounded = Number(abs.toPrecision(DIGITS));
    return sign * rounded;
  }

  function clamp(value) {
    if (isNaN(value)) return 0;
    if (!isFinite(value)) return value < 0 ? -OVERFLOW : OVERFLOW;
    var v = round10(value);
    var abs = Math.abs(v);
    if (abs >= 1e100) return v < 0 ? -OVERFLOW : OVERFLOW;
    if (abs !== 0 && abs < UNDERFLOW) return 0;
    return v;
  }

  function pad2(digits) {
    var s = String(digits || '');
    if (s.length === 0) return '00';
    if (s.length === 1) return '0' + s;
    return s.slice(-2);
  }

  function blankCells() {
    var cells = [];
    for (var i = 0; i < DISPLAY_CELLS; i++) cells.push(' ');
    return cells;
  }

  function makeCells(sign, mantissa, expNeg, expDigits) {
    var cells = [' '];
    var m = mantissa || '0.';
    if (m.length > 11) m = m.slice(0, 11);
    for (var i = 0; i < 11; i++) cells.push(m.charAt(i) || ' ');
    cells[0] = sign ? '-' : ' ';
    if (expDigits) {
      cells.push(expNeg ? '-' : ' ');
      var ed = pad2(expDigits);
      cells.push(ed.charAt(0), ed.charAt(1));
    } else {
      cells.push(' ', ' ', ' ');
    }
    return cells;
  }

  function trimFixed(s) {
    if (s.indexOf('.') < 0) s += '.';
    s = s.replace(/(\.\d*?)0+$/, '$1');
    if (s.charAt(0) === '0' && s.charAt(1) === '.') s = s.slice(1);
    if (s === '.') return '0.';
    return s;
  }

  function formatValue(value) {
    if (value === 0) return { cells: makeCells(false, '0.', false, null), summary: '0.' };
    var sign = value < 0;
    var abs = Math.abs(value);
    if (abs >= 1e100) {
      var oc = makeCells(sign, '9.999999999', false, '99');
      return { cells: oc, summary: (sign ? '-' : '') + '9.999999999 99' };
    }
    if (abs < UNDERFLOW) {
      return { cells: makeCells(false, '0.', false, null), summary: '0.' };
    }
    abs = round10(abs);
    if (abs >= 1e10 || abs < 1e-2) {
      var expStr = abs.toExponential(9);
      var parts = expStr.split('e');
      var mant = parts[0];
      var exp = parseInt(parts[1], 10);
      if (mant.indexOf('.') >= 0) {
        mant = mant.replace(/(\.\d*?)0+$/, '$1');
        if (mant.charAt(mant.length - 1) === '.') {
          // keep the decimal point after the first significant digit
        } else if (mant.indexOf('.') < 0) {
          mant += '.';
        }
      } else {
        mant += '.';
      }
      if (mant.length > 11) mant = mant.slice(0, 11);
      var expNeg = exp < 0;
      var expDigits = pad2(Math.abs(exp));
      var cells = makeCells(sign, mant, expNeg, expDigits);
      var summary = (sign ? '-' : '') + mant + (expNeg ? '-' : ' ') + expDigits;
      return { cells: cells, summary: summary };
    }
    // A fixed-point value below 0.1 uses one mantissa position for the zero
    // after the decimal point, so it has room for nine significant digits.
    var fixed = abs.toPrecision(abs < 0.1 ? DIGITS - 1 : DIGITS);
    if (fixed.indexOf('e') >= 0) {
      // Defensive fallback; the fixed range should not take this branch.
      return formatValue(Number(fixed));
    }
    fixed = trimFixed(fixed);
    var fc = makeCells(sign, fixed, false, null);
    return { cells: fc, summary: (sign ? '-' : '') + fixed };
  }

  function newEntry() {
    return {
      neg: false,
      text: '',
      expMode: false,
      expNeg: false,
      expDigits: ''
    };
  }

  function entryDigitCount(entry) {
    return entry.text.replace(/[^0-9]/g, '').length;
  }

  function entryValue(entry) {
    var mant;
    if (!entry.text || entry.text === '.') mant = 0;
    else mant = parseFloat(entry.text);
    if (isNaN(mant)) mant = 0;
    if (entry.neg) mant = -mant;
    var exp = parseInt(entry.expDigits || '0', 10);
    if (isNaN(exp)) exp = 0;
    if (entry.expNeg) exp = -exp;
    if (exp !== 0) mant *= Math.pow(10, exp);
    return mant;
  }

  function entryCells(entry) {
    var m = entry.text;
    if (!m) m = '0';
    if (m.indexOf('.') < 0) m += '.';
    var expDigits = entry.expMode ? pad2(entry.expDigits) : null;
    var cells = makeCells(entry.neg, m, entry.expNeg, expDigits);
    var summary = (entry.neg ? '-' : '') + m;
    if (entry.expMode) summary += (entry.expNeg ? '-' : ' ') + expDigits;
    return { cells: cells, summary: summary };
  }

  function HP35Engine() {
    this.power = true;
    this.stack = [0, 0, 0, 0];
    this.memory = 0;
    this.entry = null;
    this.error = false;
    this.errorMsg = null;
    this.liftEnabled = false;
    this.arc = false;
    this.resetState();
  }

  HP35Engine.prototype.resetState = function () {
    this.stack = [0, 0, 0, 0];
    this.memory = 0;
    this.entry = null;
    this.error = false;
    this.errorMsg = null;
    this.liftEnabled = false;
    this.arc = false;
  };

  HP35Engine.prototype.clear = function () {
    this.resetState();
    return this;
  };

  HP35Engine.prototype.reset = function () {
    this.power = true;
    this.resetState();
    return this;
  };

  HP35Engine.prototype.setPower = function (on) {
    on = !!on;
    if (on && !this.power) {
      this.power = true;
      this.resetState();
    } else if (!on) {
      this.power = false;
      this.arc = false;
    }
    return this;
  };

  HP35Engine.prototype.togglePower = function () {
    return this.setPower(!this.power);
  };

  HP35Engine.prototype._fail = function (message) {
    this.error = true;
    this.errorMsg = message || 'Math ERROR';
    this.entry = null;
    this.arc = false;
    this.liftEnabled = false;
    this.stack[0] = 0;
  };

  HP35Engine.prototype._lift = function () {
    var s = this.stack;
    s[3] = s[2];
    s[2] = s[1];
    s[1] = s[0];
  };

  HP35Engine.prototype._startEntry = function (initialText) {
    if (this.liftEnabled) this._lift();
    this.entry = newEntry();
    if (initialText !== undefined) this.entry.text = initialText;
    this.liftEnabled = true;
  };

  HP35Engine.prototype._commitEntry = function () {
    if (!this.entry) return false;
    var value = entryValue(this.entry);
    this.stack[0] = clamp(value);
    this.entry = null;
    return true;
  };

  HP35Engine.prototype._beginEntryFromValue = function (value) {
    var entry = newEntry();
    if (value === 0) {
      entry.text = '0';
    } else {
      var sign = value < 0;
      var abs = round10(Math.abs(value));
      if (abs >= 1e10 || abs < 1e-2) {
        var parts = abs.toExponential(9).split('e');
        var mant = parts[0].replace(/(\.\d*?)0+$/, '$1');
        if (mant.indexOf('.') < 0) mant += '.';
        entry.text = mant.slice(0, 11);
        entry.expMode = true;
        var exp = parseInt(parts[1], 10);
        entry.expNeg = exp < 0;
        entry.expDigits = pad2(Math.abs(exp));
      } else {
        entry.text = trimFixed(abs.toPrecision(DIGITS));
      }
      entry.neg = sign;
    }
    this.entry = entry;
    this.liftEnabled = true;
  };

  HP35Engine.prototype._finishUnary = function (result, trig) {
    if (trig) this.stack[3] = this.stack[2];
    this.stack[0] = clamp(result);
    this.liftEnabled = true;
  };

  HP35Engine.prototype._binary = function (op) {
    if (this.entry) this._commitEntry();
    var s = this.stack;
    var x = s[0], y = s[1];
    var result;
    var failure = null;
    if (op === 'add') result = y + x;
    else if (op === 'sub') result = y - x;
    else if (op === 'mul') result = y * x;
    else if (op === 'div') {
      if (x === 0) failure = 'Division by zero';
      else result = y / x;
    } else if (op === 'pow') {
      if (x <= 0) failure = 'Math ERROR';
      else if (y === 0) result = 1;
      else result = Math.pow(x, y);
    }
    if (failure) {
      this._fail(failure);
      return;
    }
    if (isNaN(result)) {
      this._fail('Math ERROR');
      return;
    }
    var z = s[2], t = s[3];
    s[0] = clamp(result);
    s[1] = z;
    s[2] = t;
    s[3] = t;
    this.liftEnabled = true;
  };

  HP35Engine.prototype._unary = function (op) {
    if (this.entry) this._commitEntry();
    var x = this.stack[0];
    var result;
    var failure = null;
    var trig = false;
    if (op === 'sqrt') {
      if (x < 0) failure = 'Math ERROR';
      else result = Math.sqrt(x);
    } else if (op === 'recip') {
      if (x === 0) failure = 'Division by zero';
      else result = 1 / x;
    } else if (op === 'log') {
      if (x <= 0) failure = 'Math ERROR';
      else result = Math.log(x) / Math.LN10;
    } else if (op === 'ln') {
      if (x <= 0) failure = 'Math ERROR';
      else result = Math.log(x);
    } else if (op === 'exp') {
      result = Math.exp(x);
    } else if (op === 'sin' || op === 'cos' || op === 'tan') {
      trig = true;
      var deg = ((x % 360) + 360) % 360;
      var rad = deg * Math.PI / 180;
      if (op === 'sin') result = Math.sin(rad);
      else if (op === 'cos') result = Math.cos(rad);
      else {
        var q = deg % 180;
        if (Math.abs(q - 90) < 1e-9) result = OVERFLOW;
        else result = Math.tan(rad);
      }
    } else if (op === 'asin' || op === 'acos' || op === 'atan') {
      trig = true;
      if ((op === 'asin' || op === 'acos') && (x < -1 || x > 1)) failure = 'Math ERROR';
      else if (op === 'asin') result = Math.asin(x) * 180 / Math.PI;
      else if (op === 'acos') result = Math.acos(x) * 180 / Math.PI;
      else result = Math.atan(x) * 180 / Math.PI;
    }
    if (failure) {
      this._fail(failure);
      return;
    }
    if (isNaN(result)) {
      this._fail('Math ERROR');
      return;
    }
    this._finishUnary(result, trig);
  };

  HP35Engine.prototype._digit = function (d) {
    if (this.error || !this.power) return this;
    if (!this.entry) this._startEntry();
    var e = this.entry;
    if (e.expMode) {
      var ed = e.expDigits || '';
      if (ed.length < 2) e.expDigits = ed + d;
      else e.expDigits = ed.slice(1) + d;
    } else if (entryDigitCount(e) < DIGITS) {
      e.text += d;
    }
    return this;
  };

  HP35Engine.prototype._dot = function () {
    if (this.error || !this.power) return this;
    if (!this.entry) this._startEntry();
    if (!this.entry.expMode && this.entry.text.indexOf('.') < 0) {
      this.entry.text += '.';
    }
    return this;
  };

  HP35Engine.prototype._eex = function () {
    if (this.error || !this.power) return this;
    if (!this.entry) {
      this._beginEntryFromValue(this.stack[0]);
    }
    if (!this.entry.expMode) {
      this.entry.expMode = true;
      this.entry.expNeg = false;
      this.entry.expDigits = '';
    }
    return this;
  };

  HP35Engine.prototype._chs = function () {
    if (this.error || !this.power) return this;
    if (this.entry) {
      if (this.entry.expMode) this.entry.expNeg = !this.entry.expNeg;
      else this.entry.neg = !this.entry.neg;
    } else if (this.stack[0] !== 0) {
      this.stack[0] = -this.stack[0];
      this.liftEnabled = true;
    }
    return this;
  };

  HP35Engine.prototype._enter = function () {
    if (this.error || !this.power) return this;
    if (this.entry) this._commitEntry();
    this._lift();
    this.liftEnabled = false;
    return this;
  };

  HP35Engine.prototype._clx = function () {
    if (!this.power) return this;
    this.entry = null;
    this.error = false;
    this.errorMsg = null;
    this.arc = false;
    this.stack[0] = 0;
    this.liftEnabled = false;
    return this;
  };

  HP35Engine.prototype._sto = function () {
    if (this.error || !this.power) return this;
    if (this.entry) this._commitEntry();
    this.memory = this.stack[0];
    this.liftEnabled = false;
    return this;
  };

  HP35Engine.prototype._rcl = function () {
    if (this.error || !this.power) return this;
    if (this.entry) this._commitEntry();
    if (this.liftEnabled) this._lift();
    this.stack[0] = this.memory;
    this.liftEnabled = true;
    return this;
  };

  HP35Engine.prototype._pi = function () {
    if (this.error || !this.power) return this;
    if (this.entry) {
      this.entry = null;
    } else if (this.liftEnabled) {
      this._lift();
    }
    this.stack[0] = PI;
    this.liftEnabled = true;
    return this;
  };

  HP35Engine.prototype.press = function (key) {
    if (key === 'power') {
      this.togglePower();
      return this;
    }
    if (!this.power) return this;
    if (this.error) {
      if (key === 'clx') this._clx();
      else if (key === 'clr') this.clear();
      return this;
    }
    if (key === 'arc') {
      this.arc = !this.arc;
      return this;
    }
    var inv = this.arc;
    if (key !== 'sin' && key !== 'cos' && key !== 'tan') this.arc = false;

    if (/^[0-9]$/.test(key)) {
      this._digit(key);
      return this;
    }
    switch (key) {
      case 'dot': this._dot(); break;
      case 'pi': this._pi(); break;
      case 'add': case 'sub': case 'mul': case 'div': case 'pow':
        this._binary(key); break;
      case 'sqrt': case 'recip': case 'log': case 'ln': case 'exp':
        this._unary(key); break;
      case 'sin': this._unary(inv ? 'asin' : 'sin'); break;
      case 'cos': this._unary(inv ? 'acos' : 'cos'); break;
      case 'tan': this._unary(inv ? 'atan' : 'tan'); break;
      case 'enter': this._enter(); break;
      case 'chs': this._chs(); break;
      case 'eex': this._eex(); break;
      case 'clx': this._clx(); break;
      case 'clr': this.resetState(); break;
      case 'sto': this._sto(); break;
      case 'rcl': this._rcl(); break;
      case 'xy': {
        if (this.entry) this._commitEntry();
        var sx = this.stack[0];
        this.stack[0] = this.stack[1];
        this.stack[1] = sx;
        this.liftEnabled = true;
        break;
      }
      case 'roll': {
        if (this.entry) this._commitEntry();
        var s = this.stack;
        var oldX = s[0];
        s[0] = s[1];
        s[1] = s[2];
        s[2] = s[3];
        s[3] = oldX;
        this.liftEnabled = true;
        break;
      }
      default:
        break;
    }
    return this;
  };

  HP35Engine.prototype.getDisplay = function () {
    if (!this.power) {
      return {
        on: false, cells: blankCells(), summary: 'Display off',
        error: false, errorMsg: null, entering: false, arc: false
      };
    }
    if (this.error) {
      return {
        on: true, cells: makeCells(false, '0.', false, null), summary: '0.',
        error: true, errorMsg: this.errorMsg, entering: false, arc: false
      };
    }
    if (this.entry) {
      var ec = entryCells(this.entry);
      return {
        on: true, cells: ec.cells, summary: ec.summary, error: false,
        errorMsg: null, entering: true, arc: this.arc
      };
    }
    var fc = formatValue(this.stack[0]);
    return {
      on: true, cells: fc.cells, summary: fc.summary, error: false,
      errorMsg: null, entering: false, arc: this.arc
    };
  };

  HP35Engine.prototype.peekStack = function () {
    return this.stack.slice();
  };

  HP35Engine.PI = PI;
  HP35Engine.OVERFLOW = OVERFLOW;
  return HP35Engine;
});
