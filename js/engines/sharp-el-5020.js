/*
 * Sharp EL-5020 (1993) - logic emulation.
 *
 * Reference: Sharp EL-5020 / Radio Shack EC-4027 owner's manual (60 pp.)
 * and the EL-5020 photographs in docs/sources/sharp-el-5020.
 *
 * The calculator is a formula-entry scientific calculator with:
 *   - five modes: NORMAL, AER, integral, STAT 1, STAT 2
 *   - algebraic expression entry with operator priority
 *   - fractions, sexagesimal values, base conversions and logic
 *   - six temporary memories A-F and independent memory M
 *   - 10-digit mantissa, 2-digit exponent, 12-digit internal precision
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else {
    root.QalqEngines = root.QalqEngines || {};
    root.QalqEngines.SharpEL5020 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PI = Math.PI;
  var MEM_NAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
  var MEM_KEYS = { mode: 'A', hyp: 'B', sin: 'C', cos: 'D', tan: 'E', pol: 'F', mplus: 'M' };

  function CalcError(code) {
    this.code = code || 'E1';
    this.isCalcError = true;
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function reduceFrac(n, d) {
    if (d === 0) throw new CalcError('E1');
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  function toFraction(v) {
    // Continued-fraction approximation used when converting a decimal
    // result to a fraction with a b/c.
    if (!isFinite(v)) return null;
    var sign = v < 0 ? -1 : 1;
    var x = Math.abs(v);
    var h1 = 1, h2 = 0, k1 = 0, k2 = 1, b = x;
    for (var i = 0; i < 30; i++) {
      var a = Math.floor(b);
      var h = a * h1 + h2, k = a * k1 + k2;
      if (k > 999) break;
      h2 = h1; h1 = h; k2 = k1; k1 = k;
      if (Math.abs(x - h / k) < 1e-11) break;
      var frac = b - a;
      if (frac < 1e-12) break;
      b = 1 / frac;
    }
    if (k1 === 0) return null;
    return { n: sign * h1, d: k1 };
  }

  function fractionFits(n, d) {
    if (d === 0 || Math.abs(n) > 999999 || d > 999) return false;
    var whole = Math.trunc(Math.abs(n) / d);
    var num = Math.abs(n) % d;
    if (num === 0) return false;
    if (whole > 0) {
      if (whole > 999 || num > 999 || d > 999) return false;
      // total digit positions including the two "r" separators
      if (String(whole).length + String(num).length + String(d).length + 2 > 10) return false;
    } else {
      if (String(num).length + String(d).length + 1 > 10) return false;
    }
    return true;
  }

  function fracToParts(frac, mixed) {
    var n = frac.n, d = frac.d;
    var sign = n < 0 ? '-' : '';
    var an = Math.abs(n);
    if (mixed && an >= d) {
      var whole = Math.trunc(an / d);
      var num = an % d;
      if (num === 0) return sign + whole + '.';
      return sign + whole + 'r' + num + 'r' + d;
    }
    return sign + an + 'r' + d;
  }

  function roundHalfUp(x, decimals) {
    if (!isFinite(x)) return x;
    var f = Math.pow(10, decimals);
    var r = Math.round(Math.abs(x) * f + 1e-9) / f;
    return x < 0 ? -r : r;
  }

  /* ------------------------------------------------------------------ */
  /* Numeric helpers                                                      */
  /* ------------------------------------------------------------------ */

  function roundSig(x, n) {
    if (x === 0) return 0;
    return Number(x.toPrecision(n));
  }

  function pow10(x) { return Math.pow(10, x); }

  /* ------------------------------------------------------------------ */
  /* Engine                                                              */
  /* ------------------------------------------------------------------ */

  function SharpEL5020Engine() {
    this.power = true;
    this.memory = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, M: 0 };
    this.programs = { 1: [], 2: [] };
    this.angle = 'DEG';
    this.notation = { type: 'FLOAT', tab: 9 };
    this.fracMixed = true;
    this.base = 'DEC';
    this.mode = 'NORMAL';
    this.statType = 1;
    this.statData = [];
    this.resetDisplayState();
    this.resetFlags();
  }

  SharpEL5020Engine.prototype.resetFlags = function () {
    this.second = false;
    this.alpha = false;
    this.hyp = 0;
    this.insMode = false;
    this.storePending = false;
    this.rclPending = false;
    this.modePending = false;
    this.tabPending = false;
    this.numEntry = { active: false, neg: false, exp: null };
  };

  SharpEL5020Engine.prototype.resetDisplayState = function () {
    // current value shown when not typing
    this.dv = this.makeValue(0);
    this.dv.fracShown = false;
    this.entryText = null;
    this.entryNeg = false;
    this.entryExp = null;
    this.fracState = null;
    this.dmsState = null;
    this.expr = [];
    this.label = '';
    this.resultShown = false;
    this.constMode = null;
    this.error = null;
    this.statStage = 'x';
    this.statX = null;
    this.statY = null;
    this.statRunning = false;
    this.aerRun = null;
    this.intState = null;
    this.menu = null;
  };

  SharpEL5020Engine.prototype.makeValue = function (v, frac, dms, statLabel) {
    return { v: v, frac: frac || null, dms: !!dms, statLabel: statLabel || null, fracShown: !!frac };
  };

  SharpEL5020Engine.prototype.clearAllState = function () {
    this.memory = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, M: 0 };
    this.programs = { 1: [], 2: [] };
    this.statData = [];
    this.base = 'DEC';
    this.angle = 'DEG';
    this.notation = { type: 'FLOAT', tab: 9 };
    this.fracMixed = true;
    this.statType = 1;
    this.resetDisplayState();
    this.resetFlags();
  };

  SharpEL5020Engine.prototype.press = function (key) {
    if (key === 'off') {
      if (this.second) { this.second = false; return this; }
      this.power = false;
      return this;
    }
    if (key === 'on-c') {
      if (!this.power) { this.power = true; this.resetFlags(); this.resetDisplayState(); return this; }
      if (this.second) {
        this.second = false;
        this.clearAllForCA();
        return this;
      }
      this.onClear();
      return this;
    }
    if (!this.power) return this;

    // Error state: ON/C was handled above; other keys either ignored or
    // recover editing on cursor keys.
    if (this.error) {
      if (key === 'left' || key === 'right' || key === 'del') {
        this.error = null;
        this.second = false;
      } else {
        this.second = false;
        return this;
      }
    }

    // Menus / pending prompts take precedence over the normal key mapping.
    if (this.tabPending) {
      if (/^[0-9]$/.test(key)) {
        this.notation.tab = Number(key);
        this.tabPending = false;
        this.second = false;
        if (this.notation.type === 'FLOAT') this.notation.type = 'FIX';
        this.refreshResultDisplay();
      } else {
        this.tabPending = false;
      }
      this.second = false;
      return this;
    }
    if (this.modePending) {
      this.modePending = false;
      this.second = false;
      if (/^[0-4]$/.test(key)) this.setModeByNumber(Number(key));
      return this;
    }
    if (this.storePending) { this.handleStore(key); return this; }
    if (this.rclPending) { this.handleRecall(key); return this; }

    // Mode specific input states.
    if (this.mode === 'AER') { this.pressAer(key); return this; }
    if (this.mode === 'INT') { this.pressInt(key); return this; }
    if ((this.mode === 'STAT1' || this.mode === 'STAT2') && this.pressStatSpecial(key)) return this;

    if (this.aerRun) { this.pressAerPrompt(key); return this; }

    // Prefix keys
    if (key === 'second') {
      this.second = !this.second;
      return this;
    }
    if (key === 'alpha') {
      if (this.second) {
        this.second = false;
        this.pressPostfix('fact');
        return this;
      }
      this.alpha = !this.alpha;
      if (this.alpha) this.second = false;
      return this;
    }
    if (key === 'hyp') {
      if (this.second) { this.hyp = 2; this.second = false; }
      else { this.hyp = this.hyp === 1 ? 0 : 1; this.alpha = false; }
      return this;
    }

    // Special second-function keys that alter calculator state
    if (this.second && key === 'mode') { // MDF
      this.second = false;
      this.modifyDisplay();
      return this;
    }
    if (this.second && key === 'fse') { // TAB (or NOT in non-decimal base modes)
      this.second = false;
      if (this.base !== 'DEC') { this.logicOp('NOT'); return this; }
      if (this.notation.type === 'FLOAT') this.notation.type = 'FIX';
      this.tabPending = true;
      return this;
    }
    if (this.second && key === 'equals') { // %
      this.second = false;
      this.pressPercent();
      return this;
    }
    if (this.second && key === 'dms') { // ->DEG
      this.second = false;
      this.convertDmsToDecimal();
      return this;
    }
    if (this.second && key === 'dot') { // 2ndF DRG : change angle unit only
      this.second = false;
      this.cycleAngle(false);
      return this;
    }
    if (this.second && key === 'chs') { // 2ndF DRG▶ : convert and change angle unit
      this.second = false;
      this.cycleAngle(true);
      return this;
    }
    if (this.second && key === 'log' && this.base !== 'DEC') { this.second = false; this.logicOp('AND'); return this; }
    if (this.second && key === 'ln' && this.base !== 'DEC') { this.second = false; this.logicOp('OR'); return this; }
    if (this.second && key === 'pow' && this.base !== 'DEC') { this.second = false; this.logicOp('XOR'); return this; }
    if (this.second && key === 'sqrt' && this.base !== 'DEC') { this.second = false; this.logicOp('XNOR'); return this; }
    if (this.second && key === 'div') { // ->BIN
      this.second = false; this.convertBase('BIN'); return this;
    }
    if (this.second && key === 'sub') { // ->OCT
      this.second = false; this.convertBase('OCT'); return this;
    }
    if (this.second && key === 'mul') { // ->HEX
      this.second = false; this.convertBase('HEX'); return this;
    }
    if (this.second && key === 'add') { // ->DEC
      this.second = false; this.convertBase('DEC'); return this;
    }
    if (this.second && key === 'frac') { // d/c
      this.second = false;
      if (this.dv.frac) {
        this.fracMixed = !this.fracMixed;
        this.dv.fracShown = true;
      }
      return this;
    }
    if (this.second && key === 'alpha') { // n!
      this.second = false;
      this.alpha = false;
      this.pressPostfix('fact');
      return this;
    }
    if (this.second && key === 'rcl') { // nCr
      this.second = false;
      this.pressBinary('nCr');
      return this;
    }
    if (this.second && key === 'sto') { // nPr
      this.second = false;
      this.pressBinary('nPr');
      return this;
    }
    if (this.second && key === 'mplus') { // M-
      this.second = false;
      this.memoryAccumulate(-1);
      return this;
    }
    if (this.second && key === 'mode') { // MDF (already handled)
      return this;
    }
    if (key === 'mode') {
      this.second = false; this.alpha = false;
      this.modePending = true;
      this.label = 'MODE';
      return this;
    }
    if (key === 'fse') {
      this.second = false; this.alpha = false;
      this.cycleFse();
      return this;
    }
    if (key === 'del') {
      if (this.second) {
        this.second = false;
        this.insMode = !this.insMode;
      } else {
        this.alpha = false;
        this.pressDelete();
      }
      return this;
    }
    if (key === 'left' || key === 'right') {
      if (this.second) {
        this.second = false;
        this.runProgram(key === 'left' ? 1 : 2);
        return this;
      }
      this.alpha = false;
      this.pressArrow(key);
      return this;
    }
    if (key === 'mplus') {
      this.second = false; this.alpha = false;
      this.memoryAccumulate(1);
      return this;
    }
    if (key === 'sto') {
      if (this.second) {
        this.second = false;
        this.pressBinary('nPr');
        return this;
      }
      this.alpha = false;
      this.prepareStore();
      return this;
    }
    if (key === 'rcl') {
      if (this.second) {
        this.second = false;
        this.storePending = true;
        this.label = 'STO';
        return this;
      }
      this.alpha = false;
      this.prepareRecall();
      return this;
    }
    if (key === 'pol') {
      var polSecond = this.second;
      this.second = false;
      if (this.hyp) { this.hyp = 0; }
      if (this.alpha) { this.alpha = false; this.insertVariable('F'); return this; }
      // →POL / 2ndF →REC
      this.pressBinary(polSecond ? 'rec' : 'pol');
      return this;
    }
    if (key === 'frac') {
      this.second = false; this.alpha = false;
      this.pressFractionKey();
      return this;
    }
    if (key === 'dms') {
      this.second = false; this.alpha = false;
      this.pressDms();
      return this;
    }

    // Trig / hyperbolic / inverse functions
    if (key === 'sin' || key === 'cos' || key === 'tan') {
      this.handleTrigKey(key);
      return this;
    }
    if (key === 'log') {
      this.alpha = false;
      if (this.second) { this.second = false; this.insertPrefixFunc('pow10'); }
      else if (this.base !== 'DEC') this.enterBaseDigit('A');
      else this.insertPrefixFunc('log10');
      return this;
    }
    if (key === 'ln') {
      this.alpha = false;
      if (this.second) { this.second = false; this.insertPrefixFunc('exp'); }
      else if (this.base !== 'DEC') this.enterBaseDigit('B');
      else this.insertPrefixFunc('ln');
      return this;
    }
    if (key === 'sq') {
      this.alpha = false;
      if (this.second) { this.second = false; this.pressPostfix('inv'); }
      else this.pressPostfix('sq');
      return this;
    }
    if (key === 'sqrt') {
      this.alpha = false;
      if (this.second) { this.second = false; this.insertPrefixFunc('cbrt'); }
      else this.insertPrefixFunc('sqrt');
      return this;
    }
    if (key === 'pow') {
      this.alpha = false;
      if (this.second) { this.second = false; this.pressBinary('xroot'); }
      else this.pressBinary('^');
      return this;
    }

    // Basic numeric / operator keys
    if (/^[0-9]$/.test(key)) {
      if (this.alpha) {
        if (this.handleAlphaKey(key)) return this;
      }
      this.second = false;
      this.enterDigit(key);
      return this;
    }
    if (key === 'dot') {
      this.second = false;
      if (this.alpha) { if (this.handleAlphaKey('dot')) return this; }
      this.alpha = false;
      this.enterDot();
      return this;
    }
    if (key === 'exp') {
      this.alpha = false;
      if (this.second) { this.second = false; this.insertConstant('pi'); return this; }
      this.enterExponent();
      return this;
    }
    if (key === 'chs') {
      this.second = false;
      if (this.alpha) { if (this.handleAlphaKey('chs')) return this; }
      this.alpha = false;
      this.toggleSign();
      return this;
    }
    if (key === 'add' || key === 'sub' || key === 'mul' || key === 'div') {
      var op = key === 'add' ? '+' : key === 'sub' ? '-' : key === 'mul' ? '×' : '÷';
      this.alpha = false;
      this.second = false;
      if (this.constMode) { this.constMode = null; }
      this.pressBinary(op);
      return this;
    }
    if (key === 'lparen' || key === 'rparen') {
      this.second = false; this.alpha = false;
      this.pressParen(key === 'lparen' ? '(' : ')');
      return this;
    }
    if (key === 'equals') {
      this.alpha = false;
      if (this.second) { this.second = false; this.pressPercent(); return this; }
      this.pressEquals();
      return this;
    }
    // Hex letter keys (keyboard shortcuts)
    if (/^[a-fA-F]$/.test(key) && this.base === 'HEX') {
      this.enterBaseDigit(key.toUpperCase());
      return this;
    }
    // Direct statistics estimates when in STAT 2 (keys x' and y')
    if (key === 'x-est' || key === 'y-est') {
      this.pressStatEstimate(key === 'x-est' ? 'x' : 'y');
      return this;
    }
    // fallthrough
    this.second = false;
    this.alpha = false;
  };

  /* ------------------------------------------------------------------ */
  /* Mode and option handling                                             */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.setModeByNumber = function (n) {
    var names = ['NORMAL', 'AER', 'INT', 'STAT1', 'STAT2'];
    this.setMode(names[n]);
  };

  SharpEL5020Engine.prototype.setMode = function (mode) {
    if (this.base !== 'DEC' && mode !== 'NORMAL') {
      // The manual requires returning to decimal before a mode change.
      this.base = 'DEC';
    }
    this.mode = mode;
    this.second = false; this.alpha = false; this.hyp = 0;
    this.storePending = false; this.rclPending = false; this.modePending = false; this.tabPending = false;
    this.error = null;
    this.entryText = null; this.entryExp = null; this.fracState = null; this.dmsState = null;
    this.expr = []; this.resultShown = false; this.constMode = null;
    this.dv = this.makeValue(0);
    this.aerRun = null;
    this.intState = null;
    if (mode !== 'NORMAL' && mode !== 'AER') {
      for (var i = 0; i < MEM_NAMES.length; i++) this.memory[MEM_NAMES[i]] = 0;
    }
    if (mode === 'NORMAL') {
      this.base = this.base || 'DEC';
      this.label = '';
    } else if (mode === 'AER') {
      this.base = 'DEC';
      this.aerArea = this.aerArea || 1;
      this.aerEditing = true;
      this.aerCursor = this.programs[this.aerArea].length;
      this.aerIns = false;
      this.label = this.aerArea + ':';
    } else if (mode === 'INT') {
      this.base = 'DEC';
      this.intArea = 1;
      this.intState = { stage: 'a', a: null, b: null, n: null, entry: '', active: true };
      this.label = 'a?';
    } else if (mode === 'STAT1' || mode === 'STAT2') {
      this.base = 'DEC';
      this.statType = mode === 'STAT1' ? 1 : 2;
      this.statData = [];
      this.statStage = 'x';
      this.statX = null; this.statY = null;
      this.label = mode === 'STAT1' ? 'x' : '(x,y)';
    }
  };

  SharpEL5020Engine.prototype.onClear = function () {
    if (this.mode === 'STAT1' || this.mode === 'STAT2') {
      this.entryText = null; this.entryExp = null; this.expr = [];
      this.statStage = 'x'; this.statX = null; this.statY = null;
      this.label = this.mode === 'STAT1' ? 'x' : '(x,y)';
      return;
    }
    if (this.mode === 'AER') {
      this.entryText = null; this.entryExp = null; this.fracState = null; this.dmsState = null;
      this.error = null;
      return;
    }
    if (this.mode === 'INT') {
      this.intState = { stage: 'a', a: null, b: null, n: null, entry: '', active: true };
      this.label = 'a?';
      return;
    }
    this.resetDisplayState();
    this.resultShown = false;
  };

  SharpEL5020Engine.prototype.clearAllForCA = function () {
    if (this.mode === 'STAT1' || this.mode === 'STAT2') {
      this.statData = [];
      this.entryText = null; this.statStage = 'x'; this.statX = null; this.statY = null;
      this.label = this.mode === 'STAT1' ? 'x' : '(x,y)';
      return;
    }
    if (this.mode === 'AER') {
      this.programs[this.aerArea || 1] = [];
      this.aerCursor = 0;
      this.entryText = null;
      this.label = (this.aerArea || 1) + ':';
      return;
    }
    if (this.mode === 'INT') {
      this.programs[1] = []; this.programs[2] = [];
      this.intState = { stage: 'a', a: null, b: null, n: null, entry: '', active: true };
      return;
    }
    this.clearAllState();
  };

  SharpEL5020Engine.prototype.cycleFse = function () {
    var seq = ['FIX', 'SCI', 'ENG', 'FLOAT'];
    var idx = seq.indexOf(this.notation.type);
    var next = seq[(idx + 1) % seq.length];
    if (next === 'FLOAT') this.notation = { type: 'FLOAT', tab: 9 };
    else if (next === this.notation.type) this.notation.type = next;
    else this.notation = { type: next, tab: this.notation.tab === 9 ? 9 : this.notation.tab, _hadTab: this.notation._hadTab };
    if (next === 'FIX' || next === 'SCI' || next === 'ENG') {
      if (this.notation.tab === undefined || this.notation.tab === null) this.notation.tab = 9;
      // If the user has never set TAB, the real calculator shows 9 digits
      // when cycling into FIX/SCI/ENG.
    }
    this.refreshResultDisplay();
  };

  SharpEL5020Engine.prototype.refreshResultDisplay = function () {
    if (this.entryText !== null) return;
    if (this.dv && this.dv.frac) this.dv.fracShown = true;
  };

  SharpEL5020Engine.prototype.modifyDisplay = function () {
    if (this.entryText !== null) this.commitEntry();
    var f = this.getDisplayFormatted();
    var rounded = f.roundedValue;
    if (rounded !== undefined && isFinite(rounded)) {
      this.dv = this.makeValue(rounded, null, false);
    }
    this.expr = [];
    this.resultShown = true;
  };

  SharpEL5020Engine.prototype.toggleSign = function () {
    if (this.mode === 'INT' || (this.mode === 'STAT1' || this.mode === 'STAT2') && this.statEntryActive()) {
      // handled by mode-specific sign handling
    }
    if (this.entryExp) {
      this.entryExp.neg = !this.entryExp.neg;
      return;
    }
    if (this.entryText !== null) {
      this.entryNeg = !this.entryNeg;
      return;
    }
    // Apply to displayed result
    this.dv = this.makeValue(-this.dv.v, this.dv.frac ? { n: -this.dv.frac.n, d: this.dv.frac.d } : null, this.dv.dms, this.dv.statLabel);
    this.dv.fracShown = this.dv.fracShown;
    if (this.dv.frac) this.dv.fracShown = true;
    this.resultShown = true;
  };

  /* ------------------------------------------------------------------ */
  /* Numeric entry                                                        */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.enterDigit = function (d) {
    if (this.base === 'BIN' && d !== '0' && d !== '1') return;
    if (this.base === 'OCT' && '01234567'.indexOf(d) < 0) return;
    if (this.base !== 'DEC' && d !== '0' && this.entryText === '0') { this.entryText = d; return; }
    if (this.base !== 'DEC' && this.entryText !== null && this.entryText.length >= 10) return;
    if (this.constMode) {
      // digits are the "input" value in a constant calculation
    } else if (this.resultShown) {
      this.expr = [];
      this.resultShown = false;
      this.label = '';
    }
    if (this.constMode) this.expr = [];
    if (this.entryExp) {
      if (this.entryExp.digits.length < 2) this.entryExp.digits += d;
      return;
    }
    if (this.fracState) {
      if (this.fracState.stage === 2 && this.entryText === null) {
        // typing denominator after whole r numerator r
      }
    }
    if (this.dmsState && this.dmsState.stage === 3) {
      // hundredths of a second after the third D°M'S
      if (this.dmsState.fracDigits.length < 2) this.dmsState.fracDigits += d;
      return;
    }
    if (this.entryText === null) {
      this.entryText = d;
      this.entryNeg = false;
    } else {
      if (d === '0' && this.entryText === '0') return;
      // limit to 12 significant input digits
      var sig = this.entryText.replace('.', '').replace(/^0+/, '');
      if (sig.length >= 12) return;
      this.entryText += d;
    }
  };

  SharpEL5020Engine.prototype.enterDot = function () {
    if (this.resultShown) { this.expr = []; this.resultShown = false; this.label = ''; }
    if (this.entryExp) return;
    if (this.entryText === null) { this.entryText = '0.'; this.entryNeg = false; return; }
    if (this.entryText.indexOf('.') < 0) this.entryText += '.';
  };

  SharpEL5020Engine.prototype.enterExponent = function () {
    if (this.entryText === null) {
      if (this.dv && isFinite(this.dv.v)) { this.entryText = this.formatEntryNumber(this.dv.v); this.entryNeg = false; this.resultShown = false; this.expr = []; }
      else this.entryText = '0';
    }
    if (!this.entryExp) this.entryExp = { digits: '', neg: false };
  };

  SharpEL5020Engine.prototype.formatEntryNumber = function (v) {
    if (v === 0) return '0';
    return Number(v).toPrecision(11).replace(/\.?0+$/, '').replace(/e.*$/, '');
  };

  SharpEL5020Engine.prototype.entryNumericValue = function () {
    var s = this.entryText === null ? '0' : this.entryText;
    if (s.charAt(s.length - 1) === '.') s = s.slice(0, -1);
    var v = Number(s || '0');
    if (this.entryExp) {
      var ex = this.entryExp.digits ? parseInt(this.entryExp.digits, 10) : 0;
      if (this.entryExp.neg) ex = -ex;
      v *= Math.pow(10, ex);
    }
    if (this.entryNeg) v = -v;
    return roundSig(v, 12);
  };

  /* ------------------------------------------------------------------ */
  /* Committing entries to tokens                                         */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.commitEntry = function () {
    if (this.constMode) {
      if (this.entryText === null) return null;
      var cv = this.entryNumericValue();
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      return this.makeValue(cv);
    }
    if (this.dmsState) {
      var dv = this.finishDmsEntry(false);
      var tokD = { t: 'num', v: dv.v, frac: null, dms: true };
      this.expr.push(tokD);
      this.dv = dv;
      this.dmsState = null;
      return dv;
    }
    if (this.fracState) {
      var fv = this.finishFractionEntry();
      if (!fv) return null;
      this.expr.push({ t: 'num', v: fv.v, frac: fv.frac });
      this.dv = fv;
      this.fracState = null;
      return fv;
    }
    if (this.entryText === null && !this.entryExp) return null;
    var val, text = this.entryText;
    if (this.base !== 'DEC') {
      var parsed = this.parseBaseValue(text || '0', this.base);
      val = parsed === null ? 0 : parsed;
      if (this.entryNeg) val = -val;
    } else {
      val = this.entryNumericValue();
    }
    var v = this.makeValue(val);
    this.expr.push({ t: 'num', v: val, frac: null, raw: text });
    this.dv = v;
    this.entryText = null; this.entryExp = null; this.entryNeg = false;
    return v;
  };

  SharpEL5020Engine.prototype.finishFractionEntry = function () {
    var fs = this.fracState;
    var second = this.entryText !== null ? this.entryNumericValue() : null;
    if (fs.stage === 1) {
      if (second === null) throw new CalcError('E1');
      var den = Math.abs(second);
      if (den === 0) throw new CalcError('E1');
      var num = Math.round(Math.abs(fs.first)) * (fs.first < 0 ? -1 : 1);
      var frac = reduceFrac(num, den);
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      if (!fractionFits(frac.n, frac.d)) {
        return this.makeValue(frac.n / frac.d);
      }
      return this.makeValue(frac.n / frac.d, frac, false);
    }
    if (fs.stage === 2) {
      var third = second === null ? 1 : Math.abs(second);
      if (third === 0) throw new CalcError('E1');
      var whole = Math.trunc(fs.first);
      var sgn = fs.first < 0 ? -1 : 1;
      var numerator = Math.round(Math.abs(fs.second));
      var n = sgn * (Math.abs(whole) * third + numerator);
      var fr = reduceFrac(n, third);
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      if (!fractionFits(fr.n, fr.d)) return this.makeValue(fr.n / fr.d);
      return this.makeValue(fr.n / fr.d, fr, false);
    }
    return null;
  };

  SharpEL5020Engine.prototype.pressFractionKey = function () {
    if (this.resultShown && this.entryText === null) {
      // Toggle decimal <-> fraction on a result.
      if (this.dv.frac) {
        if (this.dv.fracShown) {
          this.dv.fracShown = false;
        } else {
          this.dv.fracShown = true;
        }
      } else {
        var fr = toFraction(this.dv.v);
        if (fr && fractionFits(fr.n, fr.d)) {
          fr = reduceFrac(fr.n, fr.d);
          if (fractionFits(fr.n, fr.d)) {
            this.dv.frac = fr;
            this.dv.fracShown = true;
          }
        }
      }
      this.second = false;
      return;
    }
    if (this.entryExp) { this.second = false; return; }
    if (!this.fracState) {
      if (this.entryText === null) this.entryText = '0';
      var first = this.entryNumericValue();
      this.fracState = { stage: 1, first: first, second: null };
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      return;
    }
    if (this.fracState.stage === 1) {
      if (this.entryText === null) throw new CalcError('E1');
      var secondVal = this.entryNumericValue();
      this.fracState.stage = 2;
      this.fracState.second = secondVal;
      this.fracState.whole = this.fracState.first;
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      return;
    }
    if (this.fracState.stage === 2) {
      // finalise mixed fraction
      this.commitEntry();
      return;
    }
  };

  SharpEL5020Engine.prototype.getFractionDisplay = function () {
    // Build a display string for the in-progress fraction entry.
    var fs = this.fracState;
    if (!fs) return null;
    var whole = Math.trunc(fs.first);
    if (fs.stage === 1) {
      var num = Math.abs(whole);
      var den = this.entryText !== null ? this.entryText : '';
      var sign = fs.first < 0 ? '-' : '';
      return sign + num + 'r' + (den === '' ? '' : den);
    }
    if (fs.stage === 2) {
      var sign2 = fs.first < 0 ? '-' : '';
      var w = Math.abs(Math.trunc(fs.first));
      var n = Math.abs(Math.round(fs.second));
      var d = this.entryText !== null ? this.entryText : '';
      if (w === 0) return sign2 + n + 'r' + d;
      return sign2 + w + 'r' + n + 'r' + d;
    }
    return '';
  };

  /* ------------------------------------------------------------------ */
  /* DMS (degrees / minutes / seconds)                                    */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.pressDms = function () {
    if (this.entryText === null && !this.dmsState) {
      // Convert displayed decimal to sexagesimal.
      if (this.constMode) return;
      var x = this.dv.v;
      this.dmsState = null;
      this.expr = [];
      this.resultShown = true;
      var d = this.makeValue(x, null, true);
      this.dv = d;
      return;
    }
    if (!this.dmsState && this.entryText !== null && this.entryText.indexOf('.') >= 0) {
      // A decimal entry such as 123.678 is converted to 123°40'40.80".
      var decVal = this.entryNumericValue();
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      this.dmsState = null;
      this.expr = [];
      this.resultShown = true;
      this.dv = this.makeValue(decVal, null, true);
      return;
    }
    if (!this.dmsState) {
      var first = this.entryNumericValue();
      this.dmsState = { stage: 1, deg: first, min: 0, sec: 0, fracDigits: '' };
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      return;
    }
    if (this.dmsState.stage === 1) {
      this.dmsState.min = this.entryText !== null ? Math.abs(this.entryNumericValue()) : 0;
      this.dmsState.stage = 2;
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      return;
    }
    if (this.dmsState.stage === 2) {
      this.dmsState.sec = this.entryText !== null ? Math.abs(this.entryNumericValue()) : 0;
      this.dmsState.stage = 3;
      this.dmsState.fracDigits = '';
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      return;
    }
    if (this.dmsState.stage === 3) {
      this.finishDmsEntry(false);
      var dv = this.makeValue(this.finishDmsEntry(true), null, true);
      this.dmsState = null;
      this.expr = [];
      this.dv = dv;
      this.resultShown = true;
      this.label = '';
      return;
    }
  };

  SharpEL5020Engine.prototype.dmsParts = function () {
    var ds = this.dmsState;
    if (!ds) return null;
    var frac = ds.fracDigits ? parseInt(ds.fracDigits, 10) / Math.pow(10, ds.fracDigits.length) : 0;
    return { deg: ds.deg, min: ds.min, sec: ds.sec + frac, secInt: ds.sec, fracDigits: ds.fracDigits };
  };

  SharpEL5020Engine.prototype.dmsValue = function (ds) {
    ds = ds || this.dmsState;
    var frac = ds.fracDigits ? parseInt(ds.fracDigits, 10) / Math.pow(10, ds.fracDigits.length) : 0;
    var sign = ds.deg < 0 ? -1 : 1;
    return sign * (Math.abs(ds.deg) + (ds.min || 0) / 60 + ((ds.sec || 0) + frac) / 3600);
  };

  SharpEL5020Engine.prototype.finishDmsEntry = function (asNumber) {
    var v = this.dmsValue();
    if (asNumber) return v;
    return this.makeValue(v, null, true);
  };

  SharpEL5020Engine.prototype.formatDms = function (v) {
    var sign = v < 0 ? '-' : '';
    var a = Math.abs(v);
    var deg = Math.floor(a + 1e-12);
    var rem = (a - deg) * 60;
    var min = Math.floor(rem + 1e-10);
    var sec = (rem - min) * 60;
    // round seconds to two decimal places
    sec = Math.round(sec * 100 + 1e-7) / 100;
    if (sec >= 60) { sec -= 60; min += 1; }
    if (min >= 60) { min -= 60; deg += 1; }
    var ss = sec.toFixed(2).padStart(5, '0');
    var ms = String(min).padStart(2, '0');
    return { main: sign + deg + '\u00b0' + ms + "'" + ss + '"', short: sign + deg + '\u00b0' + ms + "'" + ss };
  };

  SharpEL5020Engine.prototype.formatDmsParts = function (parts) {
    var sign = parts.deg < 0 ? '-' : '';
    var deg = Math.abs(parts.deg);
    var ms = String(parts.min || 0).padStart(2, '0');
    var secStr;
    if (parts.fracDigits) {
      secStr = String(parts.secInt).padStart(2, '0') + '.' + parts.fracDigits;
    } else {
      secStr = String(parts.sec || 0).padStart(2, '0') + '.00';
    }
    return sign + deg + '\u00b0' + ms + "'" + secStr;
  };

  SharpEL5020Engine.prototype.convertDmsToDecimal = function () {
    if (this.constMode) { return; }
    if (this.dmsState) {
      var v = this.dmsValue();
      this.dmsState = null; this.entryText = null; this.entryExp = null;
      this.expr = [];
      this.dv = this.makeValue(v);
      this.resultShown = true;
      this.label = '';
      return;
    }
    if (this.dv && this.dv.dms) {
      this.dv = this.makeValue(this.dv.v);
      this.resultShown = true;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Expression editing (normal / STAT calculation mode)                  */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.normaliseInsertion = function () {
    // If there is a partial entry, commit it when an operator/function
    // is pressed.
    if (this.entryText !== null || this.entryExp || this.fracState || this.dmsState) {
      this.commitEntry();
    }
  };

  SharpEL5020Engine.prototype.funcName = function (key, inv, hyp) {
    if (hyp === 1) {
      return { sin: 'sinh', cos: 'cosh', tan: 'tanh' }[key];
    }
    if (hyp === 2) {
      return { sin: 'asinh', cos: 'acosh', tan: 'atanh' }[key];
    }
    if (inv) {
      return { sin: 'asin', cos: 'acos', tan: 'atan' }[key];
    }
    return key;
  };

  SharpEL5020Engine.prototype.handleTrigKey = function (key) {
    this.alpha = false;
    var inv = this.second;
    var hyp = this.hyp;
    this.second = false;
    this.hyp = 0;
    if (this.base !== 'DEC') return;
    var fn = this.funcName(key, inv, hyp);
    this.insertPrefixFunc(fn);
  };

  SharpEL5020Engine.prototype.insertPrefixFunc = function (name) {
    if (this.constMode) this.constMode = null;
    if (this.resultShown) {
      // Chain calculation: apply function to the previous result.
      this.expr = [{ t: 'func', name: name }, { t: 'num', v: this.dv.v, frac: null, raw: 'Ans' }];
      this.dv.frac = null;
      this.resultShown = false;
      this.label = fnLabel(name);
      return;
    }
    this.normaliseInsertion();
    this.expr.push({ t: 'func', name: name });
    this.label = fnLabel(name);
  };

  SharpEL5020Engine.prototype.cycleAngle = function (convert) {
    var order = ['DEG', 'RAD', 'GRAD'];
    var idx = order.indexOf(this.angle);
    var next = order[(idx + 1) % 3];
    if (convert) {
      if (this.entryText !== null) this.commitEntry();
      if (this.expr.length) this.evaluateCurrentValue();
      var v = this.dv.v;
      // convert from old unit to new unit
      var inDeg = this.angle === 'DEG' ? v : this.angle === 'RAD' ? v * 180 / PI : v * 0.9;
      var out = next === 'DEG' ? inDeg : next === 'RAD' ? inDeg * PI / 180 : inDeg * 10 / 9;
      this.dv = this.makeValue(roundSig(out, 12));
      this.expr = [];
      this.resultShown = true;
      this.label = next === 'DEG' ? 'DEG' : next === 'RAD' ? 'RAD' : 'GRAD';
    }
    this.angle = next;
  };

  SharpEL5020Engine.prototype.insertConstant = function (name) {
    if (this.resultShown) { this.expr = []; this.resultShown = false; }
    this.normaliseInsertion();
    // implicit multiplication if previous token ends a value
    if (this.expr.length && tokenEndsValue(this.expr[this.expr.length - 1])) {
      this.expr.push({ t: 'op', op: '×' });
    }
    this.expr.push({ t: 'const', name: name });
    this.label = '\u03c0';
    this.entryText = null;
  };

  SharpEL5020Engine.prototype.insertVariable = function (name) {
    if (this.resultShown) { this.expr = []; this.resultShown = false; }
    this.normaliseInsertion();
    if (this.expr.length && tokenEndsValue(this.expr[this.expr.length - 1])) {
      this.expr.push({ t: 'op', op: '×' });
    }
    this.expr.push({ t: 'var', name: name });
    this.label = name;
    this.alpha = false;
  };

  SharpEL5020Engine.prototype.handleAlphaKey = function (key) {
    var map = { mode: 'A', hyp: 'B', sin: 'C', cos: 'D', tan: 'E', pol: 'F', mplus: 'M' };
    this.alpha = false;
    if (map[key]) { this.insertVariable(map[key]); return true; }
    // Cyan statistics labels on the numeric keys, available in STAT modes
    // (and harmless to insert otherwise).
    var statMap = {
      '4': 'xbar', '5': 'sx', '6': 'sigmax', '0': 'n',
      '2': 'sumy', '3': 'sumy2', '1': 'sumxy', '8': 'ybar', '9': 'sigmay'
    };
    var statName = statMap[key];
    if (key === 'dot') statName = 'sumx';
    if (key === 'chs') statName = 'sumx2';
    if (statName) {
      if (this.resultShown) { this.expr = []; this.resultShown = false; }
      this.normaliseInsertion();
      if (this.expr.length && tokenEndsValue(this.expr[this.expr.length - 1])) {
        this.expr.push({ t: 'op', op: '×' });
      }
      this.expr.push({ t: 'stat', name: statName });
      this.label = statLabel(statName);
      return true;
    }
    return false;
  };

  SharpEL5020Engine.prototype.pressBinary = function (op) {
    if (this.base !== 'DEC' && !['+', '-', '×', '÷', 'AND', 'OR', 'XOR', 'XNOR'].indexOf(op) >= 0) {
      // Only integer arithmetic and logic are available in base modes.
    }
    if (this.resultShown) {
      // Chain calculation: the previous answer becomes the first operand.
      this.expr = [{ t: 'num', v: this.dv.v, frac: null, raw: 'Ans' }];
      this.resultShown = false;
    }
    if (this.entryText === null && !this.fracState && !this.dmsState && this.expr.length === 0) {
      // Use displayed value as first operand (no error)
      this.expr = [{ t: 'num', v: this.dv.v, frac: null, raw: 'Ans' }];
    }
    this.normaliseInsertion();
    this.expr.push({ t: 'op', op: op });
    this.label = opLabel(op);
  };

  SharpEL5020Engine.prototype.pressPostfix = function (op) {
    if (this.base !== 'DEC') return;
    if (this.constMode) this.constMode = null;
    // Direct postfix on a simple entry/result: evaluate immediately so
    // "12 x²" gives 144 without needing "=" (Quick Reference Guide p.40).
    if (this.entryText !== null || this.resultShown) {
      if (this.expr.length === 0) {
        var val;
        if (this.entryText !== null) {
          var ev = this.entryNumericValue();
          var fr = null;
          if (this.fracState) {
            var fv = this.finishFractionEntry();
            val = fv.v; fr = fv.frac;
          } else {
            val = ev;
          }
          this.entryText = null; this.entryExp = null; this.entryNeg = false;
        } else {
          val = this.dv.v; fr = this.dv.frac;
        }
        try {
          var res = this.applyPostfix(op, this.makeValue(val, fr));
          this.dv = res;
          this.resultShown = true;
          this.label = postLabel(op);
        } catch (e) { this.setError(e); }
        return;
      }
    }
    this.normaliseInsertion();
    this.expr.push({ t: 'post', op: op });
    this.label = postLabel(op);
  };

  SharpEL5020Engine.prototype.pressParen = function (p) {
    if (p === '(') {
      if (this.resultShown) { this.expr = []; this.resultShown = false; this.label = ''; }
      this.normaliseInsertion();
      if (this.expr.length && tokenEndsValue(this.expr[this.expr.length - 1])) {
        this.expr.push({ t: 'op', op: '×' });
      }
      this.expr.push({ t: 'tok', tok: 'lparen' });
      this.label = '(';
    } else {
      this.normaliseInsertion();
      this.expr.push({ t: 'tok', tok: 'rparen' });
      this.label = ')';
    }
  };

  SharpEL5020Engine.prototype.pressPercent = function () {
    // Percentage works as a postfix if no arithmetic operator is pending;
    // after + - × ÷ it modifies the pending operator (add-on/discount).
    if (this.resultShown && this.expr.length === 0) {
      var v = this.dv.v / 100;
      this.dv = this.makeValue(v);
      return;
    }
    var pendingOpIndex = -1;
    for (var i = this.expr.length - 1; i >= 0; i--) {
      var t = this.expr[i];
      if (t.t === 'op') { pendingOpIndex = i; break; }
      if (t.t === 'tok' && (t.tok === 'lparen' || t.tok === 'rparen')) break;
    }
    if (pendingOpIndex >= 0 && ['+', '-', '×', '÷'].indexOf(this.expr[pendingOpIndex].op) >= 0) {
      var op = this.expr[pendingOpIndex].op;
      this.expr[pendingOpIndex].op = { '+': '+%', '-': '-%', '×': '×%', '÷': '÷%' }[op];
      this.label = '%';
      return;
    }
    this.normaliseInsertion();
    this.expr.push({ t: 'post', op: 'pct' });
    this.label = '%';
  };

  SharpEL5020Engine.prototype.pressArrow = function (key) {
    if (this.constMode) {
      if (key === 'right') this.constMode.reversed = !this.constMode.reversed;
      return;
    }
    // "68 × ▶" or "23 − ▶ ▶" starts a constant calculation.
    if (key === 'right' && this.entryText === null && this.expr.length >= 2) {
      var last = this.expr[this.expr.length - 1];
      var prev = this.expr[this.expr.length - 2];
      if (last.t === 'op' && ['+', '-', '×', '÷'].indexOf(last.op) >= 0 &&
          (prev.t === 'num' || prev.t === 'const' || prev.t === 'var') && prev.v !== undefined) {
        this.constMode = { op: last.op, value: prev.v, reversed: false };
        this.expr = [];
        this.dv = this.makeValue(prev.v);
        this.resultShown = false;
        this.entryText = null;
        this.label = 'x ' + opLabel(last.op) + ' ?';
        return;
      }
    }
    // Right arrow does not delete pending formula operations (per EL-5020
    // behaviour notes); while entering digits it deletes the last digit.
    if (key === 'right' && this.entryText !== null) {
      if (this.entryExp) {
        if (this.entryExp.digits.length) this.entryExp.digits = this.entryExp.digits.slice(0, -1);
        else this.entryExp = null;
      } else {
        this.entryText = this.entryText.slice(0, -1);
        if (this.entryText === '' || this.entryText === '-') this.entryText = null;
      }
      return;
    }
    if (key === 'left' && this.entryText !== null && !this.entryExp) {
      this.entryText = this.entryText.slice(0, -1);
      if (this.entryText === '') this.entryText = null;
    }
  };

  SharpEL5020Engine.prototype.pressDelete = function () {
    if (this.error) { this.error = null; return; }
    if (this.entryExp) {
      if (this.entryExp.digits.length) this.entryExp.digits = this.entryExp.digits.slice(0, -1);
      else this.entryExp = null;
      return;
    }
    if (this.entryText !== null) {
      this.entryText = this.entryText.slice(0, -1);
      if (this.entryText === '') this.entryText = null;
      return;
    }
    if (this.fracState) {
      if (this.fracState.stage === 2) { this.fracState.stage = 1; this.fracState.second = null; }
      else if (this.fracState.stage === 1) this.fracState = null;
      return;
    }
    if (this.dmsState) {
      if (this.dmsState.stage === 3) this.dmsState.stage = 2;
      else if (this.dmsState.stage === 2) this.dmsState.stage = 1;
      else this.dmsState = null;
      return;
    }
    if (this.expr.length) {
      this.expr.pop();
      return;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Memory, constant mode                                                */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.evaluateCurrentValue = function () {
    if (this.entryText !== null || this.entryExp || this.fracState || this.dmsState) {
      this.normaliseInsertion();
    }
    if (this.expr.length) {
      var res = this.evaluateTokens(this.expr, {});
      this.expr = [];
      this.dv = res;
      this.resultShown = true;
      return res;
    }
    return this.dv;
  };

  SharpEL5020Engine.prototype.prepareStore = function () {
    this.storePending = true;
    this.second = false;
    this.label = 'STO';
  };

  SharpEL5020Engine.prototype.handleStore = function (key) {
    var name = null;
    if (key === 'alpha') { // STO ALPHA A ...
      this.storePending = false;
      this.storeWantAlpha = true;
      return;
    }
    if (this.storeWantAlpha) {
      var amap = { mode: 'A', hyp: 'B', sin: 'C', cos: 'D', tan: 'E', pol: 'F', mplus: 'M' };
      if (amap[key]) name = amap[key];
      this.storeWantAlpha = false;
    } else {
      name = MEM_KEYS[key] || null;
    }
    if (!name) { this.storePending = false; return; }
    this.storePending = false;
    if (['A', 'B', 'C', 'D', 'E', 'F'].indexOf(name) >= 0 && this.mode !== 'NORMAL' && this.mode !== 'AER') {
      return; // temporary memories unavailable in STAT/INT modes
    }
    try {
      var v = this.evaluateCurrentValue();
      if (name === 'M') { this.memory.M = Math.trunc(v.v * 1e10) / 1e10; this.label = '=M'; }
      else { this.memory[name] = v.v; this.label = '=>' + name; }
      this.resultShown = true;
    } catch (e) { this.setError(e); }
  };

  SharpEL5020Engine.prototype.prepareRecall = function () {
    this.rclPending = true;
    this.second = false;
    this.label = 'RCL';
  };

  SharpEL5020Engine.prototype.handleRecall = function (key) {
    // STAT modes use RCL to retrieve statistics.
    if (this.mode === 'STAT1' || this.mode === 'STAT2') {
      var statName = this.statKeyForRecall(key);
      if (statName) {
        this.rclPending = false;
        try {
          var v = this.getStat(statName);
          this.entryText = null; this.entryExp = null; this.fracState = null; this.dmsState = null;
          this.expr = [];
          this.dv = this.makeValue(v, null, false, statName);
          this.resultShown = true;
          this.label = statLabel(statName);
        } catch (e) { this.setError(e); }
        return;
      }
      if (key === 'second') { this.second = true; this.rclPending = false; return; }
      this.rclPending = false;
      return;
    }
    var name = MEM_KEYS[key] || null;
    if (!name) { this.rclPending = false; return; }
    this.rclPending = false;
    if (['A', 'B', 'C', 'D', 'E', 'F'].indexOf(name) >= 0 && this.mode !== 'NORMAL' && this.mode !== 'AER') return;
    var val = this.memory[name] || 0;
    if (this.resultShown) { this.expr = []; this.resultShown = false; }
    this.normaliseInsertion();
    if (this.expr.length && tokenEndsValue(this.expr[this.expr.length - 1])) {
      this.expr.push({ t: 'op', op: '×' });
    }
    this.expr.push({ t: 'num', v: val, frac: null, raw: name });
    this.dv = this.makeValue(val);
    this.entryText = null; this.entryExp = null; this.entryNeg = false;
    this.label = name;
  };

  SharpEL5020Engine.prototype.memoryAccumulate = function (sign) {
    try {
      var v = this.evaluateCurrentValue();
      var m = this.memory.M + sign * v.v;
      // independent memory holds 10-digit mantissa
      this.memory.M = roundSig(m, 10);
      this.label = sign > 0 ? 'M+' : 'M−';
      this.resultShown = true;
    } catch (e) { this.setError(e); }
  };

  SharpEL5020Engine.prototype.pressEquals = function () {
    if (this.constMode) {
      try {
        var input = this.entryNumericValue();
        this.entryText = null; this.entryExp = null; this.entryNeg = false;
        var cm = this.constMode;
        var out = this.applyConst(cm, input);
        this.dv = out;
        this.resultShown = true;
        this.label = (cm.reversed ? '? ' + opLabel(cm.op) + ' x' : 'x ' + opLabel(cm.op) + ' ?');
      } catch (e) { this.setError(e); }
      return;
    }
    // In STAT data-entry stage, "=" starts calculation of the expression
    // when an operator/function has already produced a formula token.
    try {
      if (this.resultShown && this.expr.length === 0 && !this.constMode) {
        return;
      }
      var res = this.evaluateCurrentValue();
      this.dv = res;
      this.resultShown = true;
      // Keep the last function/operator label, as on the real display
      // (e.g. "cos" remains visible after evaluating cos 0.57).
    } catch (e) { this.setError(e); }
  };

  SharpEL5020Engine.prototype.applyConst = function (cm, input) {
    var op = cm.op, c = cm.value;
    var left = cm.reversed ? input : c;
    var right = cm.reversed ? c : input;
    var res;
    switch (op) {
      case '+': res = left + right; break;
      case '-': res = left - right; break;
      case '×': res = left * right; break;
      case '÷':
        if (right === 0) throw new CalcError('E1');
        res = left / right; break;
      default: res = input;
    }
    return this.makeValue(roundSig(res, 12));
  };

  /* ------------------------------------------------------------------ */
  /* Base conversions and logic                                           */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.convertBase = function (base) {
    try {
      if (this.mode !== 'NORMAL') return;
      if (this.entryText !== null) this.commitEntry();
      if (this.expr.length) this.evaluateCurrentValue();
      var v = Math.trunc(this.dv.v);
      if (!isFinite(v)) throw new CalcError('E1');
      this.base = base;
      this.expr = [];
      this.entryText = null; this.entryExp = null;
      this.dv = this.makeValue(v, null, false);
      this.resultShown = true;
      this.label = base === 'DEC' ? '' : base;
    } catch (e) { this.setError(e); }
  };

  SharpEL5020Engine.prototype.parseBaseValue = function (str, base) {
    str = String(str).replace(/[^0-9A-Fa-f-]/g, '');
    if (!str) return null;
    if (str.charAt(0) === '-') return null;
    var radix = base === 'BIN' ? 2 : base === 'OCT' ? 8 : base === 'HEX' ? 16 : 10;
    var n = parseInt(str, radix);
    return isNaN(n) ? null : n;
  };

  SharpEL5020Engine.prototype.baseString = function (v) {
    var neg = v < 0;
    var width = this.base === 'BIN' ? 10 : this.base === 'OCT' ? 10 : 10;
    var radix = this.base === 'BIN' ? 2 : this.base === 'OCT' ? 8 : 16;
    var av = Math.abs(Math.trunc(v));
    var s = av.toString(radix).toUpperCase();
    if (neg) {
      // ten's complement with fixed width
      var mod = Math.pow(radix, width);
      var c = ((v % mod) + mod) % mod;
      s = c.toString(radix).toUpperCase().padStart(width, '0');
    }
    return s;
  };

  SharpEL5020Engine.prototype.enterBaseDigit = function (ch) {
    var allowed = this.base === 'BIN' ? '01' : this.base === 'OCT' ? '01234567' : this.base === 'HEX' ? '0123456789ABCDEF' : '0123456789';
    if (allowed.indexOf(ch) < 0) return;
    if (this.resultShown) { this.expr = []; this.resultShown = false; this.label = ''; }
    if (this.entryText === null) this.entryText = ch;
    else if (this.entryText === '0') this.entryText = ch;
    else if (this.entryText.length < 10) this.entryText += ch;
  };

  SharpEL5020Engine.prototype.logicOp = function (op) {
    if (this.base === 'DEC') return;
    if (op === 'NOT') {
      this.normaliseInsertion();
      this.expr.push({ t: 'func', name: 'NOT' });
      this.label = 'NOT';
    } else {
      this.pressBinary(op);
    }
  };

  /* ------------------------------------------------------------------ */
  /* Constants, trig and functions for the evaluator                      */
  /* ------------------------------------------------------------------ */

  function fnLabel(name) {
    var map = {
      sin: 'sin', cos: 'cos', tan: 'tan', asin: 'sin\u207b\u00b9', acos: 'cos\u207b\u00b9', atan: 'tan\u207b\u00b9',
      sinh: 'sinh', cosh: 'cosh', tanh: 'tanh', asinh: 'asinh', acosh: 'acosh', atanh: 'atanh',
      log10: 'log', pow10: '10\u02e3', ln: 'ln', exp: 'e\u02e3', sqrt: '\u221a', cbrt: '\u00b3\u221a',
      NOT: 'NOT'
    };
    return map[name] || name;
  }

  function opLabel(op) {
    var map = { '+': '+', '-': '−', '×': '×', '÷': '÷', '^': 'y\u02e3', xroot: 'x\u221a', nPr: 'nPr', nCr: 'nCr', pol: '→POL', rec: '→REC', '+%': '+%', '-%': '-%', '×%': '×%', '÷%': '÷%' };
    return map[op] || op;
  }

  function postLabel(op) {
    return { sq: 'x\u00b2', inv: 'x\u207b\u00b9', fact: 'n!', pct: '%' }[op] || op;
  }

  function tokenEndsValue(t) {
    if (!t) return false;
    if (t.t === 'num' || t.t === 'const' || t.t === 'var' || t.t === 'post') return true;
    if (t.t === 'tok' && t.tok === 'rparen') return true;
    return false;
  }

  function statLabel(name) {
    var map = {
      xbar: 'x\u0304', sx: 'sx', sigmax: '\u03c3x', n: 'n', sumx: '\u03a3x', sumx2: '\u03a3x\u00b2',
      ybar: 'y\u0304', sy: 'sy', sigmay: '\u03c3y', sumy: '\u03a3y', sumy2: '\u03a3y\u00b2', sumxy: '\u03a3xy',
      a: 'a', b: 'b', r: 'r', xest: "x'", yest: "y'"
    };
    return map[name] || name;
  }

  SharpEL5020Engine.prototype.toRadians = function (x) {
    if (this.angle === 'DEG') return x * PI / 180;
    if (this.angle === 'GRAD') return x * PI / 200;
    return x;
  };

  SharpEL5020Engine.prototype.fromRadians = function (x) {
    if (this.angle === 'DEG') return x * 180 / PI;
    if (this.angle === 'GRAD') return x * 200 / PI;
    return x;
  };

  SharpEL5020Engine.prototype.callUnary = function (name, v) {
    var r;
    switch (name) {
      case 'sin': r = Math.sin(this.toRadians(v)); break;
      case 'cos': r = Math.cos(this.toRadians(v)); break;
      case 'tan': {
        var deg = this.angle === 'DEG' ? v : this.angle === 'GRAD' ? v * 0.9 : v * 180 / PI;
        var m = ((deg % 180) + 180) % 180;
        if (Math.abs(m - 90) < 1e-10) throw new CalcError('E1');
        r = Math.tan(this.toRadians(v)); break;
      }
      case 'asin': if (v < -1 || v > 1) throw new CalcError('E1'); r = this.fromRadians(Math.asin(v)); break;
      case 'acos': if (v < -1 || v > 1) throw new CalcError('E1'); r = this.fromRadians(Math.acos(v)); break;
      case 'atan': r = this.fromRadians(Math.atan(v)); break;
      case 'sinh': r = Math.sinh(v); break;
      case 'cosh': r = Math.cosh(v); break;
      case 'tanh': r = Math.tanh(v); break;
      case 'asinh': r = Math.asinh(v); break;
      case 'acosh': if (v < 1) throw new CalcError('E1'); r = Math.acosh(v); break;
      case 'atanh': if (v <= -1 || v >= 1) throw new CalcError('E1'); r = Math.atanh(v); break;
      case 'log10': if (v <= 0) throw new CalcError('E1'); r = Math.log10(v); break;
      case 'pow10': r = Math.pow(10, v); break;
      case 'ln': if (v <= 0) throw new CalcError('E1'); r = Math.log(v); break;
      case 'exp': r = Math.exp(v); break;
      case 'sqrt': if (v < 0) throw new CalcError('E1'); r = Math.sqrt(v); break;
      case 'cbrt': r = Math.cbrt(v); break;
      case 'NOT': r = ~Math.trunc(v); break;
      default: r = v;
    }
    if (!isFinite(r) || isNaN(r)) throw new CalcError('E1');
    this.checkMagnitude(r);
    return r;
  };

  SharpEL5020Engine.prototype.checkMagnitude = function (r) {
    if (Math.abs(r) >= 1e100) throw new CalcError('E1');
  };

  SharpEL5020Engine.prototype.callBinary = function (op, aVal, bVal) {
    var a = aVal.v, b = bVal.v, r;
    var frac = null;
    var hasFrac = !!(aVal.frac || bVal.frac);
    if (hasFrac) {
      var fa = aVal.frac || (Number.isInteger(a) ? { n: a, d: 1 } : null);
      var fb = bVal.frac || (Number.isInteger(b) ? { n: b, d: 1 } : null);
      if (fa && fb) {
        var n = 0, d = 1;
        switch (op) {
          case '+': n = fa.n * fb.d + fb.n * fa.d; d = fa.d * fb.d; break;
          case '-': n = fa.n * fb.d - fb.n * fa.d; d = fa.d * fb.d; break;
          case '×': n = fa.n * fb.n; d = fa.d * fb.d; break;
          case '÷':
            if (fb.n === 0) throw new CalcError('E1');
            n = fa.n * fb.d; d = fa.d * fb.n; break;
          default: n = null;
        }
        if (n !== null) {
          var fr = reduceFrac(n, d);
          if (fractionFits(fr.n, fr.d)) frac = fr;
        }
      }
    }
    switch (op) {
      case '+': r = a + b; break;
      case '-': r = a - b; break;
      case '×': r = a * b; break;
      case '÷': if (b === 0) throw new CalcError('E1'); r = a / b; break;
      case '^': r = Math.pow(a, b); break;
      case 'xroot':
        // Sharp order: degree first, radicand second.  "4 x√ 81" is ⁴√81.
        if (a === 0) throw new CalcError('E1');
        if (b < 0) {
          if (!Number.isInteger(a) || Math.abs(a) % 2 === 0) throw new CalcError('E1');
          r = -Math.pow(-b, 1 / a);
        } else if (b === 0) {
          r = 0;
        } else r = Math.pow(b, 1 / a);
        break;
      case 'nPr': {
        var n1 = Math.trunc(a), r1 = Math.trunc(b);
        if (n1 < 0 || r1 < 0 || r1 > n1) throw new CalcError('E1');
        r = 1; for (var i = 0; i < r1; i++) r *= (n1 - i);
        break;
      }
      case 'nCr': {
        var n2 = Math.trunc(a), r2 = Math.trunc(b);
        if (n2 < 0 || r2 < 0 || r2 > n2) throw new CalcError('E1');
        r2 = Math.min(r2, n2 - r2);
        r = 1; for (var j = 1; j <= r2; j++) r = r * (n2 - r2 + j) / j;
        r = Math.round(r);
        break;
      }
      case 'AND': r = Math.trunc(a) & Math.trunc(b); frac = null; break;
      case 'OR': r = Math.trunc(a) | Math.trunc(b); frac = null; break;
      case 'XOR': r = Math.trunc(a) ^ Math.trunc(b); frac = null; break;
      case 'XNOR': r = ~(Math.trunc(a) ^ Math.trunc(b)); frac = null; break;
      case '+%': r = a + a * b / 100; frac = null; break;
      case '-%': r = a - a * b / 100; frac = null; break;
      case '×%': r = a * (b / 100); frac = null; break;
      case '÷%': if (b === 0) throw new CalcError('E1'); r = (a / b) * 100; frac = null; break;
      case 'pol': {
        r = Math.hypot(a, b);
        var th = this.fromRadians(Math.atan2(b, a));
        this.memory.E = r; this.memory.F = th;
        return this.makeValue(r, null, false, 'r');
      }
      case 'rec': {
        var rad = this.toRadians(b);
        var x = a * Math.cos(rad), y = a * Math.sin(rad);
        this.memory.E = x; this.memory.F = y;
        return this.makeValue(x, null, false, 'x');
      }
      default: throw new CalcError('E1');
    }
    if (!isFinite(r) || isNaN(r)) throw new CalcError('E1');
    this.checkMagnitude(r);
    if (this.base !== 'DEC') {
      // integer arithmetic in non-decimal bases
      if (['+', '-', '×', '÷'].indexOf(op) >= 0) {
        var ia = Math.trunc(a), ib = Math.trunc(b);
        if (op === '+') r = ia + ib;
        else if (op === '-') r = ia - ib;
        else if (op === '×') r = ia * ib;
        else { if (ib === 0) throw new CalcError('E1'); r = Math.trunc(ia / ib); }
      }
    }
    return this.makeValue(roundSig(r, 12), frac, false);
  };

  SharpEL5020Engine.prototype.applyPostfix = function (op, v) {
    switch (op) {
      case 'sq': {
        var r = v.v * v.v;
        var frac = null;
        if (v.frac) {
          var fr = reduceFrac(v.frac.n * v.frac.n, v.frac.d * v.frac.d);
          if (fractionFits(fr.n, fr.d)) frac = fr;
        }
        return this.makeValue(roundSig(r, 12), frac, false);
      }
      case 'inv': {
        if (v.v === 0) throw new CalcError('E1');
        var frac2 = null;
        if (v.frac) {
          var fr2 = reduceFrac(v.frac.d, v.frac.n);
          if (fractionFits(fr2.n, fr2.d)) frac2 = fr2;
        }
        return this.makeValue(roundSig(1 / v.v, 12), frac2, false);
      }
      case 'fact': {
        var x = v.v;
        if (x < 0 || x > 69 || !Number.isInteger(x)) throw new CalcError('E1');
        var f = 1; for (var i = 2; i <= x; i++) f *= i;
        return this.makeValue(f);
      }
      case 'pct':
        return this.makeValue(v.v / 100);
      default: return v;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Token evaluator                                                      */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.evaluateTokens = function (tokens, opts) {
    opts = opts || {};
    var self = this;
    var toks = tokens.slice();
    // In base modes, division is integer division; handled in callBinary.
    var pos = 0;
    function peek() { return toks[pos]; }
    function next() { return toks[pos++]; }
    function startsValue(t) {
      if (!t) return false;
      return t.t === 'num' || t.t === 'const' || t.t === 'var' || t.t === 'func' || (t.t === 'tok' && t.tok === 'lparen');
    }
    function parseExpr() { return parseAdd(); }
    function parseAdd() {
      var left = parseMul();
      while (peek() && peek().t === 'op' && (peek().op === '+' || peek().op === '-' || peek().op === '+%' || peek().op === '-%' || peek().op === 'AND' || peek().op === 'OR' || peek().op === 'XOR' || peek().op === 'XNOR')) {
        var op = next().op;
        var right = parseMul();
        left = self.callBinary(op, left, right);
      }
      return left;
    }
    function parseMul() {
      var left = parseUnary();
      for (;;) {
        var t = peek();
        if (!t) break;
        if (t.t === 'op' && (t.op === '×' || t.op === '÷' || t.op === '×%' || t.op === '÷%' || t.op === 'nPr' || t.op === 'nCr' || t.op === 'pol' || t.op === 'rec')) {
          var op = next().op;
          var right = parseUnary();
          left = self.callBinary(op, left, right);
        } else if (startsValue(t)) {
          // implicit multiplication (2π, 3A, 2(3+4), ...)
          var right2 = parseUnary();
          left = self.callBinary('×', left, right2);
        } else break;
      }
      return left;
    }
    function parseUnary() {
      var t = peek();
      if (t && t.t === 'func') {
        next();
        var arg = parseUnary();
        if (numericFuncNames.indexOf(t.name) >= 0) {
          var r = self.callUnary(t.name, arg.v);
          return self.makeValue(roundSig(r, 12));
        }
        return arg;
      }
      return parsePower();
    }
    function parsePowerOperand() {
      var t = peek();
      if (t && t.t === 'func') {
        next();
        var arg = parsePowerOperand();
        if (numericFuncNames.indexOf(t.name) >= 0) {
          return self.makeValue(roundSig(self.callUnary(t.name, arg.v), 12));
        }
        return arg;
      }
      return parsePostfix();
    }
    function parsePower() {
      // y^x and x√ are left-associative: 12 y^x 3 y^x 4⁻¹ =
      // (12^3)^(1/4), as in the owner's manual.
      var left = parsePostfix();
      while (peek() && peek().t === 'op' && (peek().op === '^' || peek().op === 'xroot')) {
        var op = next().op;
        var right = parsePowerOperand();
        left = self.callBinary(op, left, right);
      }
      return left;
    }
    function parsePostfix() {
      var v = parsePrimary();
      while (peek() && peek().t === 'post') {
        var p = next().op;
        v = self.applyPostfix(p, v);
      }
      return v;
    }
    function parsePrimary() {
      var t = next();
      if (!t) throw new CalcError('E1');
      if (t.t === 'num') {
        var v = t.v;
        if (t.dms && Array.isArray(t.dmsParts)) {}
        return self.makeValue(t.v, t.frac || null, !!t.dms);
      }
      if (t.t === 'const') return self.makeValue(PI);
      if (t.t === 'var') {
        if (opts.vars && Object.prototype.hasOwnProperty.call(opts.vars, t.name)) return self.makeValue(opts.vars[t.name]);
        if (t.name === 'M') return self.makeValue(opts.useMemory ? opts.useMemory : self.memory.M);
        if (opts.vars && Object.prototype.hasOwnProperty.call(opts.vars, 'M')) return self.makeValue(opts.vars.M);
        return self.makeValue(self.memory[t.name] || 0);
      }
      if (t.t === 'stat') return self.makeValue(self.getStat(t.name));
      if (t.t === 'func' && t.name === 'NOT') {
        var a = parseUnary();
        return self.makeValue(self.callUnary('NOT', a.v));
      }
      if (t.t === 'tok' && t.tok === 'lparen') {
        var e = parseExpr();
        if (!(peek() && peek().t === 'tok' && peek().tok === 'rparen')) throw new CalcError('E1');
        next();
        return e;
      }
      throw new CalcError('E1');
    }
    var result = parseExpr();
    // Allow omitted closing parentheses at the end of an expression.
    while (peek() && peek().t === 'tok' && peek().tok === 'rparen') next();
    if (pos < toks.length) throw new CalcError('E1');
    return result;
  };

  var numericFuncNames = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh', 'log10', 'pow10', 'ln', 'exp', 'sqrt', 'cbrt', 'NOT'];

  /* ------------------------------------------------------------------ */
  /* Statistics                                                           */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.statEntryActive = function () {
    return this.entryText !== null || this.statX !== null || this.statY !== null;
  };

  SharpEL5020Engine.prototype.statDataSets = function () {
    // Expand frequencies into weighted sums.
    var n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (var i = 0; i < this.statData.length; i++) {
      var d = this.statData[i];
      var f = d.f || 1;
      n += f;
      var x = d.x || 0, y = d.y || 0;
      sx += x * f; sy += y * f;
      sxx += x * x * f; syy += y * y * f; sxy += x * y * f;
    }
    return { n: n, sx: sx, sy: sy, sxx: sxx, syy: syy, sxy: sxy };
  };

  SharpEL5020Engine.prototype.getStat = function (name) {
    var s = this.statDataSets();
    var n = s.n;
    if (n <= 0) throw new CalcError('E1');
    var xbar = s.sx / n, ybar = s.sy / n;
    var v;
    switch (name) {
      case 'n': v = n; break;
      case 'sumx': v = s.sx; break;
      case 'sumx2': v = s.sxx; break;
      case 'sumy': v = s.sy; break;
      case 'sumy2': v = s.syy; break;
      case 'sumxy': v = s.sxy; break;
      case 'xbar': v = xbar; break;
      case 'ybar': v = ybar; break;
      case 'sigmax': v = Math.sqrt(Math.max(0, (s.sxx - n * xbar * xbar) / n)); break;
      case 'sx': if (n <= 1) throw new CalcError('E1'); v = Math.sqrt(Math.max(0, (s.sxx - n * xbar * xbar) / (n - 1))); break;
      case 'sigmay': v = Math.sqrt(Math.max(0, (s.syy - n * ybar * ybar) / n)); break;
      case 'sy': if (n <= 1) throw new CalcError('E1'); v = Math.sqrt(Math.max(0, (s.syy - n * ybar * ybar) / (n - 1))); break;
      case 'b': {
        var den = n * s.sxx - s.sx * s.sx;
        if (den === 0) throw new CalcError('E1');
        v = (n * s.sxy - s.sx * s.sy) / den; break;
      }
      case 'a': {
        var den2 = n * s.sxx - s.sx * s.sx;
        if (den2 === 0) throw new CalcError('E1');
        var bcoef = (n * s.sxy - s.sx * s.sy) / den2;
        v = (s.sy - bcoef * s.sx) / n; break;
      }
      case 'r': {
        var dx = n * s.sxx - s.sx * s.sx;
        var dy = n * s.syy - s.sy * s.sy;
        if (dx <= 0 || dy <= 0) throw new CalcError('E1');
        v = (n * s.sxy - s.sx * s.sy) / Math.sqrt(dx * dy); break;
      }
      case 'xest': {
        var bb = (n * s.sxy - s.sx * s.sy) / (n * s.sxx - s.sx * s.sx);
        if (bb === 0) throw new CalcError('E1');
        var aa = (s.sy - bb * s.sx) / n;
        v = (this._estimateInput - aa) / bb; break;
      }
      case 'yest': {
        var b2 = (n * s.sxy - s.sx * s.sy) / (n * s.sxx - s.sx * s.sx);
        var a2 = (s.sy - b2 * s.sx) / n;
        v = a2 + b2 * this._estimateInput; break;
      }
      default: throw new CalcError('E1');
    }
    if (!isFinite(v)) throw new CalcError('E1');
    return roundSig(v, 12);
  };

  SharpEL5020Engine.prototype.statKeyForRecall = function (key) {
    var map = {
      '4': 'xbar', '5': 'sx', '6': 'sigmax', '0': 'n',
      '.': 'sumx', 'chs': 'sumx2',
      '8': 'ybar', '9': 'sigmay', '3': 'sumy', '2': 'sumy2', '1': 'sumxy',
      'mul': 'a', 'add': 'b', 'lparen': 'r',
      '7': 'yest', 'exp': 'yest', 'dms': 'xest'
    };
    if (key === 'second') return null;
    return map[key] || null;
  };

  SharpEL5020Engine.prototype.pressStatEstimate = function (kind) {
    if (this.mode !== 'STAT2') return;
    try {
      var ov = this.entryText !== null ? this.entryNumericValue() : this.dv.v;
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      this.expr = [];
      this._estimateInput = ov;
      var v = this.getStat(kind === 'x' ? 'xest' : 'yest');
      this.dv = this.makeValue(v, null, false, kind === 'x' ? 'xest' : 'yest');
      this.resultShown = true;
      this.label = statLabel(kind === 'x' ? 'xest' : 'yest');
    } catch (e) { this.setError(e); }
  };

  SharpEL5020Engine.prototype.commitStatPoint = function (weighted) {
    var f = weighted ? this.entryNumericValue() : 1;
    if (!(f > 0) || !Number.isFinite(f)) throw new CalcError('E1');
    if (this.mode === 'STAT1') {
      var x = this.statX !== null ? this.statX : (this.entryText !== null ? this.entryNumericValue() : 0);
      this.statData.push({ x: x, f: f });
    } else {
      var x2 = this.statX !== null ? this.statX : 0;
      var y2 = this.statY !== null ? this.statY : 0;
      this.statData.push({ x: x2, y: y2, f: f });
    }
    this.entryText = null; this.entryExp = null; this.entryNeg = false;
    this.statStage = 'x'; this.statX = null; this.statY = null;
    var n = this.statDataSets().n;
    this.dv = this.makeValue(n, null, false, 'n');
    this.resultShown = true;
    this.label = 'n';
  };

  SharpEL5020Engine.prototype.pressStatSpecial = function (key) {
    var inStat = this.mode === 'STAT1' || this.mode === 'STAT2';
    if (!inStat) return false;
    // While computing a formula in STAT mode (operators present), treat
    // normal keys normally except DATA/CD/estimates.
    // second + ) = CD
    if (this.second && key === 'rparen') {
      this.second = false;
      try {
        var x = this.entryText !== null ? this.entryNumericValue() : this.statX;
        var y = this.statY;
        var idx = -1;
        if (x !== null && x !== undefined) {
          for (var i = this.statData.length - 1; i >= 0; i--) {
            var d = this.statData[i];
            if (Math.abs(d.x - x) < 1e-12 && (this.mode === 'STAT1' || y === null || Math.abs(d.y - y) < 1e-12)) { idx = i; break; }
          }
        }
        if (idx < 0 && this.statData.length) idx = this.statData.length - 1;
        if (idx >= 0) {
          if ((this.statData[idx].f || 1) > 1) this.statData[idx].f -= 1;
          else this.statData.splice(idx, 1);
        }
        this.entryText = null; this.entryExp = null; this.entryNeg = false;
        this.statStage = 'x'; this.statX = null; this.statY = null;
        this.dv = this.makeValue(this.statDataSets().n, null, false, 'n');
        this.resultShown = true; this.label = 'n';
      } catch (e) { this.setError(e); }
      return true;
    }
    // RCL / STO prefixes pass through to generic handling
    if (this.rclPending || this.storePending) return false;
    // Direct estimation keys are not physical keys; long-form inputs use
    // RCL 7 / RCL dms.  No special handling needed here.

    if (key === 'rparen') {
      if (this.expr.length === 0 && !this.resultShown) {
        try {
          if (this.statStage === 'x') {
            if (this.mode === 'STAT1') {
              this.statX = this.entryText !== null ? this.entryNumericValue() : 0;
            } else {
              this.statX = this.entryText !== null ? this.entryNumericValue() : this.dv.v;
              this.statY = 0;
            }
            this.commitStatPoint(false);
          } else if (this.statStage === 'freq') {
            this.commitStatPoint(true);
          } else if (this.statStage === 'y') {
            this.statY = this.entryText !== null ? this.entryNumericValue() : 0;
            this.commitStatPoint(false);
          } else if (this.statStage === 'yfreq') {
            this.commitStatPoint(true);
          }
        } catch (e) { this.setError(e); }
        return true;
      }
    }
    if (key === 'mul') {
      if (this.expr.length === 0 && !this.resultShown &&
          ((this.statStage === 'x' && this.entryText !== null) || (this.statStage === 'y' && this.entryText !== null))) {
        // separator between data and frequency
        try {
          if (this.statStage === 'x') {
            if (this.mode === 'STAT1') this.statX = this.entryNumericValue();
            else { this.statX = this.entryNumericValue(); this.statY = 0; }
            this.statStage = this.mode === 'STAT1' ? 'freq' : 'yfreq';
          } else if (this.statStage === 'y') {
            this.statY = this.entryNumericValue();
            this.statStage = 'yfreq';
          }
          this.entryText = null; this.entryExp = null; this.entryNeg = false;
          this.label = '×';
        } catch (e) { this.setError(e); }
        return true;
      }
    }
    if (key === 'lparen' && this.mode === 'STAT2') {
      if (this.expr.length === 0 && !this.resultShown) {
        if (this.statStage === 'x') {
          if (this.entryText === null && this.statX === null) { this.statX = 0; }
          else {
            this.statX = this.entryText !== null ? this.entryNumericValue() : this.dv.v;
            this.statStage = 'y';
            this.entryText = null; this.entryExp = null; this.entryNeg = false;
            this.label = '(x,y)';
            return true;
          }
        }
      }
    }
    return false;
  };

  /* ------------------------------------------------------------------ */
  /* AER mode                                                             */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.aerTokens = function () { return this.programs[this.aerArea || 1]; };

  SharpEL5020Engine.prototype.pressAer = function (key) {
    if (this.aerRun) { this.pressAerPrompt(key); return this; }

    // second + arrows select areas; second + digit keys are comparisons
    if (key === 'second') { this.second = !this.second; return; }
    if (key === 'alpha') { this.alpha = !this.alpha; return; }
    if (this.alpha) {
      var vmap = { mode: 'A', hyp: 'B', sin: 'C', cos: 'D', tan: 'E', pol: 'F', mplus: 'M' };
      if (vmap[key]) {
        this.alpha = false;
        this.aerCommitEntry();
        this.aerInsert({ t: 'var', name: vmap[key] });
        return;
      }
      this.alpha = false;
    }
    if (this.second && (key === 'left' || key === 'right')) {
      this.second = false;
      this.entryText = null; this.entryExp = null;
      this.aerArea = key === 'left' ? 1 : 2;
      this.aerCursor = this.programs[this.aerArea].length;
      this.label = this.aerArea + ':';
      return;
    }
    if (this.second && key === 'mode') { this.second = false; this.modifyDisplay(); return; }
    if (this.second && key === 'del') { this.second = false; this.aerIns = !this.aerIns; return; }
    if (this.second && /^[4-9]$/.test(key)) {
      var cmpMap = { '7': '=', '8': '>', '9': '≥', '4': '≠', '5': '<', '6': '≤' };
      this.second = false;
      this.aerCommitEntry();
      this.aerInsert({ t: 'cmp', op: cmpMap[key] });
      return;
    }
    if (this.second && key === '3') {
      this.second = false;
      this.aerCommitEntry();
      this.aerInsert({ t: 'sep', kind: ',' });
      return;
    }
    if (this.second && key === '2') {
      this.second = false;
      this.aerCommitEntry();
      this.aerInsert({ t: 'sep', kind: ' ' });
      return;
    }
    if (this.second && key === 'alpha') {
      this.second = false;
      this.aerCommitEntry();
      this.aerInsert({ t: 'post', op: 'fact' });
      return;
    }
    if (this.second && key === 'rcl') { this.second = false; this.aerPushOp('nCr'); return; }
    if (this.second && key === 'sto') { this.second = false; this.aerPushOp('nPr'); return; }
    if (this.second && key === 'dms') { this.second = false; /* →DEG is a conversion, ignored inside program */ return; }
    if (key === 'equals') {
      this.second = false;
      this.aerCommitEntry();
      // Program completed; strip trailing cursor reset
      this.label = this.aerArea + ':';
      this.dv = this.makeValue(0);
      return;
    }
    if (key === 'mode') {
      this.second = false; this.alpha = false; this.modePending = true; return;
    }
    if (key === 'del') {
      this.second = false;
      if (this.entryText !== null) {
        this.entryText = this.entryText.slice(0, -1);
        if (this.entryText === '') this.entryText = null;
      } else {
        var toksDel = this.aerTokens();
        if (this.aerCursor > 0) { toksDel.splice(this.aerCursor - 1, 1); this.aerCursor--; }
      }
      return;
    }
    if (key === 'left' || key === 'right') {
      this.second = false;
      this.aerCommitEntry();
      var toks = this.aerTokens();
      if (key === 'left' && this.aerCursor > 0) this.aerCursor--;
      if (key === 'right' && this.aerCursor < toks.length) this.aerCursor++;
      return;
    }
    if (key === 'sto') {
      this.second = false;
      this.aerCommitEntry();
      this.aerInsert({ t: 'assign' });
      return;
    }
    if (key === 'on-c') { return; }
    if (key === 'alpha') { return; }
    if (key === 'fse' || key === 'hyp' || key === 'mplus' || key === 'pol' || key === 'rcl') {
      if (key === 'pol') {
        this.aerCommitEntry();
        this.aerPushOp(this.second ? 'rec' : 'pol');
      }
      this.second = false;
      return;
    }
    if (key === 'log' || key === 'ln' || key === 'sqrt') {
      var fn = this.second ? { log: 'pow10', ln: 'exp', sqrt: 'cbrt' }[key] : { log: 'log10', ln: 'ln', sqrt: 'sqrt' }[key];
      this.second = false;
      this.aerCommitEntry();
      this.aerInsert({ t: 'func', name: fn });
      return;
    }
    if (key === 'sq' || key === 'pow') {
      var isSecond = this.second; this.second = false;
      this.aerCommitEntry();
      if (key === 'sq') this.aerInsert({ t: 'post', op: isSecond ? 'inv' : 'sq' });
      else this.aerPushOp(isSecond ? 'xroot' : '^');
      return;
    }
    if (key === 'sin' || key === 'cos' || key === 'tan') {
      var inv = this.second, hyp = this.hyp;
      this.second = false; this.hyp = 0;
      this.aerCommitEntry();
      this.aerInsert({ t: 'func', name: this.funcName(key, inv, hyp) });
      return;
    }
    if (key === 'frac') {
      this.second = false;
      this.aerCommitEntry();
      this.aerInsert({ t: 'tok', tok: key });
      return;
    }
    if (key === 'exp') {
      if (this.second) {
        this.second = false;
        this.aerCommitEntry();
        this.aerInsert({ t: 'const', name: 'pi' });
      } else {
        this.second = false;
        this.enterExponent();
      }
      return;
    }
    if (key === 'dms') { this.second = false; return; }
    if (/^[0-9]$/.test(key)) {
      // 2nd+7/8/9/4/5/6 comparisons already handled above.
      if (this.alpha) {
        this.alpha = false;
        // ALPHA + numeric does nothing in AER
        return;
      }
      this.second = false;
      if (this.entryExp) { if (this.entryExp.digits.length < 2) this.entryExp.digits += key; return; }
      if (this.entryText === null) this.entryText = key;
      else this.entryText += key;
      return;
    }
    if (key === 'dot') {
      this.second = false;
      if (this.entryText === null) this.entryText = '0.';
      else if (this.entryText.indexOf('.') < 0) this.entryText += '.';
      return;
    }
    if (key === 'chs') {
      this.second = false;
      if (this.entryExp) this.entryExp.neg = !this.entryExp.neg;
      else if (this.entryText !== null) this.entryNeg = !this.entryNeg;
      else { this.aerCommitEntry(); this.aerPushOp('-'); }
      return;
    }
    if (key === 'mul' || key === 'div' || key === 'add' || key === 'sub') {
      var op = { mul: '×', div: '÷', add: '+', sub: '−' }[key];
      var wasSecond = this.second; this.second = false;
      if (this.base !== 'DEC' && wasSecond) { /* handled above for mul/sub/add; none in AER */ }
      this.aerCommitEntry();
      this.aerPushOp(op);
      return;
    }
    if (key === 'lparen' || key === 'rparen') {
      this.second = false;
      this.aerCommitEntry();
      this.aerInsert({ t: 'tok', tok: key });
      return;
    }
    if (key === 'rcl' || key === 'pol' || key === 'dms' || key === 'mplus') {
      // RCL not available while editing programs in this emulation (values
      // may be recalled in normal mode before running).
      this.second = false;
      return;
    }
    if (this.second) this.second = false;
  };

  SharpEL5020Engine.prototype.aerCommitEntry = function () {
    if (this.entryText !== null || this.entryExp) {
      var v = this.entryNumericValue();
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      this.aerInsert({ t: 'num', v: v, frac: null });
    }
  };

  SharpEL5020Engine.prototype.aerInsert = function (tok) {
    var toks = this.aerTokens();
    // implicit multiplication before numbers after a value
    if (tok.t === 'func' || (tok.t === 'tok' && tok.tok === 'lparen')) {
      // no implicit multiply needed
    }
    var totalSteps = (this.programs[1] ? this.programs[1].length : 0) + (this.programs[2] ? this.programs[2].length : 0);
    var addsStep = this.aerIns || this.aerCursor >= toks.length;
    if (addsStep && totalSteps >= 40) return;
    if (this.aerIns) {
      toks.splice(this.aerCursor, 0, tok);
      this.aerCursor++;
    } else {
      if (this.aerCursor < toks.length) {
        toks[this.aerCursor] = tok;
        this.aerCursor++;
      } else {
        toks.push(tok);
        this.aerCursor = toks.length;
      }
    }
  };

  SharpEL5020Engine.prototype.aerPushOp = function (op) {
    this.aerInsert({ t: 'op', op: op });
  };

  SharpEL5020Engine.prototype.runProgram = function (area) {
    if (this.base !== 'DEC') return;
    var prog = this.programs[area] || [];
    if (!prog.length) return;
    // Need an expression parser for the current context.
    try {
      var info = this.analyseProgram(prog);
      var run = {
        area: area,
        program: prog,
        promptNames: info.promptNames,
        promptIndex: 0,
        vars: {},
        waiting: false,
        result: null
      };
      // Copy M and existing variables as starting values.
      for (var i = 0; i < MEM_NAMES.length; i++) run.vars[MEM_NAMES[i]] = this.memory[MEM_NAMES[i]] || 0;
      this.expr = []; this.entryText = null; this.entryExp = null; this.resultShown = false;
      this.aerRun = run;
      if (run.promptNames.length) {
        this.promptAerVar();
      } else {
        this.executeProgramRun(run);
      }
    } catch (e) { this.aerRun = null; this.setError(e); }
  };

  SharpEL5020Engine.prototype.promptAerVar = function () {
    var run = this.aerRun;
    if (!run) return;
    var name = run.promptNames[run.promptIndex];
    this.label = name + '?';
    this.dv = this.makeValue(0);
    this.entryText = null; this.entryExp = null; this.entryNeg = false; this.entryNumeric = { active: false };
    run.waiting = true;
    run.entryActive = false;
    run.entryBuffer = '';
    run.entryNeg = false;
  };

  SharpEL5020Engine.prototype.pressAerPrompt = function (key) {
    var run = this.aerRun;
    if (!run) return;
    if (this.resultShown && run.done) {
      // After completion, ENT can rerun; ON/C exits; any other key exits.
      if (key === 'equals') {
        // step/rerun: evaluate again with current vars (used in multi-formula programs)
        try { this.executeProgramRun(run); } catch (e) { this.aerRun = null; this.setError(e); }
        return;
      }
      if (key === 'on-c') { this.aerRun = null; this.resultShown = false; this.dv = this.makeValue(0); this.label = ''; return; }
      // leave run mode and reprocess key normally
      this.aerRun = null;
      this.resultShown = false;
      this.press(key);
      return;
    }
    if (!run.waiting) return;
    if (/^[0-9]$/.test(key)) {
      run.entryBuffer = (run.entryBuffer || '') + key;
      this.entryText = run.entryBuffer;
      this.entryExp = null; this.entryNeg = !!run.entryNeg;
      return;
    }
    if (key === 'dot') {
      run.entryBuffer = (run.entryBuffer || '') + '.';
      this.entryText = run.entryBuffer;
      return;
    }
    if (key === 'chs') {
      run.entryNeg = !run.entryNeg;
      this.entryNeg = run.entryNeg;
      return;
    }
    if (key === 'exp') {
      if (!this.entryExp) this.entryExp = { digits: '', neg: false };
      return;
    }
    if (key === 'del') {
      if (this.entryExp && this.entryExp.digits) { this.entryExp.digits = this.entryExp.digits.slice(0, -1); return; }
      run.entryBuffer = (run.entryBuffer || '').slice(0, -1);
      this.entryText = run.entryBuffer || null;
      return;
    }
    if (key === 'equals') {
      var val;
      if (run.entryBuffer || run.entryBuffer === '0' || this.entryExp) {
        val = this.entryNumericValue();
      } else {
        val = 0;
      }
      var name = run.promptNames[run.promptIndex];
      run.vars[name] = val;
      this.memory[name] = val;
      run.promptIndex++;
      this.entryText = null; this.entryExp = null; this.entryNeg = false;
      if (run.promptIndex < run.promptNames.length) {
        this.promptAerVar();
      } else {
        run.waiting = false;
        this.executeProgramRun(run);
      }
      return;
    }
    if (key === 'on-c') {
      this.aerRun = null; this.entryText = null; this.entryExp = null; this.resultShown = false;
      this.dv = this.makeValue(0); this.label = '';
      return;
    }
  };

  SharpEL5020Engine.prototype.analyseProgram = function (prog) {
    // Find variables read before being assigned.  Memory M is never
    // prompted (it is set by the user before running).
    var vars = {};
    var prompts = [];
    var assigned = {};
    for (var i = 0; i < prog.length; i++) {
      var t = prog[i];
      if (t.t === 'assign' || (t.t === 'tok' && t.tok === 'assign')) {
        // The variable immediately after the assignment arrow is a target.
        if (prog[i + 1] && prog[i + 1].t === 'var') {
          var target = prog[i + 1].name;
          assigned[target] = true;
          i++;
        }
        continue;
      }
      if (t.t === 'var') {
        var name = t.name;
        if (name !== 'M' && !assigned[name] && !vars[name]) {
          vars[name] = true;
          if (prompts.indexOf(name) < 0) prompts.push(name);
        }
      }
    }
    return { promptNames: prompts };
  };

  SharpEL5020Engine.prototype.splitProgram = function (prog) {
    // Split top-level tokens on separators.  Comparison tokens are kept
    // as standalone control steps and apply to the previous result.
    var steps = [];
    var cur = [];
    var depth = 0;
    for (var i = 0; i < prog.length; i++) {
      var t = prog[i];
      if (t.t === 'tok' && t.tok === 'lparen') depth++;
      if (t.t === 'tok' && t.tok === 'rparen') depth = Math.max(0, depth - 1);
      if (depth === 0 && t.t === 'sep') {
        if (cur.length) steps.push({ kind: 'stmt', tokens: cur });
        cur = [];
        continue;
      }
      if (depth === 0 && t.t === 'cmp') {
        if (cur.length) { steps.push({ kind: 'stmt', tokens: cur }); cur = []; }
        steps.push({ kind: 'cmp', op: t.op });
        continue;
      }
      cur.push(t);
    }
    if (cur.length) steps.push({ kind: 'stmt', tokens: cur });
    return steps;
  };

  SharpEL5020Engine.prototype.executeProgramRun = function (run) {
    var steps = this.splitProgram(run.program);
    var last = this.makeValue(0);
    var varState = run.vars;
    var maxLoops = 10000;
    this.label = 'ANS';
    for (var loop = 0; loop < maxLoops; loop++) {
      var restart = false;
      for (var s = 0; s < steps.length; s++) {
        var step = steps[s];
        if (step.kind === 'cmp') {
          var mx = this.memory.M;
          var xx = last.v;
          var cond = false;
          switch (step.op) {
            case '=': cond = Math.abs(xx - mx) < 1e-9; break;
            case '≠': cond = Math.abs(xx - mx) >= 1e-9; break;
            case '>': cond = xx > mx + 1e-12; break;
            case '<': cond = xx < mx - 1e-12; break;
            case '≥': cond = xx >= mx - 1e-12; break;
            case '≤': cond = xx <= mx + 1e-12; break;
          }
          if (cond) { restart = true; break; }
          continue;
        }
        var toks = step.tokens;
        // Assignment: expr => var
        var assignIdx = -1;
        var depth = 0;
        for (var i = 0; i < toks.length; i++) {
          var tt = toks[i];
          if (tt.t === 'tok' && tt.tok === 'lparen') depth++;
          if (tt.t === 'tok' && tt.tok === 'rparen') depth--;
          if (tt.t === 'assign' || (tt.t === 'tok' && tt.tok === 'assign')) { assignIdx = i; break; }
        }
        var exprToks = toks;
        var target = null;
        if (assignIdx >= 0) {
          exprToks = toks.slice(0, assignIdx);
          var targetTok = toks[assignIdx + 1];
          if (targetTok && targetTok.t === 'var') target = targetTok.name;
        }
        if (!exprToks.length) continue;
        // Make local variable bindings visible to the evaluator.
        this._programVars = varState;
        var res = this.evaluateTokens(exprToks, { vars: varState });
        last = res;
        if (target) {
          varState[target] = res.v;
          if (target === 'M') this.memory.M = res.v;
        }
        this.dv = res;
      }
      if (!restart) {
        run.done = true;
        this.resultShown = true;
        this.dv = last;
        this.label = 'ANS';
        this.expr = [];
        return;
      }
    }
    throw new CalcError('E1');
  };

  /* ------------------------------------------------------------------ */
  /* Integration mode                                                     */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.pressInt = function (key) {
    if (!this.intState) this.intState = { stage: 'a', a: null, b: null, n: null, entry: '', active: true };
    var st = this.intState;
    if (key === 'second') { this.second = !this.second; return; }
    if (this.second && (key === 'left' || key === 'right')) {
      this.second = false;
      this.intArea = key === 'left' ? 1 : 2;
      return;
    }
    if (key === 'mode' && !this.second) { this.modePending = true; return; }
    if (key === 'on-c') { this.intState = { stage: 'a', a: null, b: null, n: null, entry: '', active: true }; this.entryText = null; this.entryExp = null; this.label = 'a?'; this.resultShown = false; return; }
    if (key === 'del') {
      if (st.entry) { st.entry = st.entry.slice(0, -1); this.entryText = st.entry || null; }
      return;
    }
    // After a computed result, ENT restarts prompts.
    if (this.resultShown && st.stage === 'done') {
      if (key === 'equals') {
        this.intState = { stage: 'a', a: null, b: null, n: null, entry: '', active: true };
        this.entryText = null; this.entryExp = null; this.label = 'a?'; this.resultShown = false;
      }
      return;
    }
    if (/^[0-9]$/.test(key)) {
      st.entry += key; this.entryText = st.entry; this.entryExp = null; this.entryNeg = false;
      return;
    }
    if (key === 'dot') { st.entry += st.entry.indexOf('.') < 0 ? '.' : ''; this.entryText = st.entry; return; }
    if (key === 'chs') { this.entryNeg = !this.entryNeg; return; }
    if (key === 'exp') { if (!this.entryExp) this.entryExp = { digits: '', neg: false }; return; }
    if (key === 'equals' || key === 'mplus') {
      var raw = st.entry !== '' ? this.entryNumericValue() : (st.stage === 'a' ? 0 : (st.stage === 'b' ? 0 : 0));
      if (st.stage === 'a') {
        st.a = raw; st.stage = 'b'; st.entry = ''; this.entryText = null; this.entryExp = null; this.label = 'b?';
      } else if (st.stage === 'b') {
        st.b = raw; st.stage = 'n'; st.entry = ''; this.entryText = null; this.entryExp = null; this.label = 'n?';
      } else if (st.stage === 'n') {
        st.n = raw; st.entry = ''; this.entryText = null; this.entryExp = null;
        st.stage = 'done';
        try { this.computeIntegral(st); } catch (e) { this.setError(e); }
      }
      return;
    }
  };

  SharpEL5020Engine.prototype.computeIntegral = function (st) {
    var prog = this.programs[this.intArea || 1] || [];
    if (!prog.length) throw new CalcError('E1');
    var n = Math.trunc(st.n);
    if (!(n >= 1) || n > 4999999999) throw new CalcError('E1');
    var a = st.a, b = st.b;
    if (Math.abs(a - b) >= 1e10) throw new CalcError('E1');
    var N = 2 * n;
    var h = (b - a) / N;
    var savedM = this.memory.M;
    var self = this;
    function f(x) {
      var vars = { M: x };
      for (var i = 0; i < MEM_NAMES.length; i++) vars[MEM_NAMES[i]] = self.memory[MEM_NAMES[i]];
      return self.evaluateTokens(prog, { vars: vars }).v;
    }
    var sum = f(a) + f(b);
    for (var i = 1; i < N; i++) {
      sum += (i % 2 === 1 ? 4 : 2) * f(a + i * h);
    }
    var S = sum * h / 3;
    this.memory.M = savedM;
    if (!isFinite(S)) throw new CalcError('E1');
    this.dv = this.makeValue(roundSig(S, 12));
    this.resultShown = true;
    this.label = '\u222bdx';
  };

  /* ------------------------------------------------------------------ */
  /* Error display                                                        */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.setError = function (e) {
    var code = (e && e.code) || 'E1';
    this.error = { code: code };
    this.second = false; this.alpha = false; this.storePending = false; this.rclPending = false;
    this.entryText = null; this.entryExp = null; this.fracState = null; this.dmsState = null;
    this.label = 'ERROR';
  };

  /* ------------------------------------------------------------------ */
  /* Display formatting                                                   */
  /* ------------------------------------------------------------------ */

  SharpEL5020Engine.prototype.formatFloat = function (v) {
    // Returns {main, exp, roundedValue, summary}
    var absX = Math.abs(v);
    var neg = v < 0;
    var sign = neg ? '-' : '';
    var type = this.notation.type;
    var tab = this.notation.tab;
    var main = '0.', exp = '', roundedValue = v;

    if (type === 'FIX') {
      var dec = Math.max(0, Math.min(9, tab));
      if (absX < 1e10) {
        var s = roundHalfUp(absX, dec).toFixed(dec);
        if (neg) s = '-' + s;
        roundedValue = Number(s);
        return { main: s, exp: '', roundedValue: roundedValue, summary: s, isSci: false };
      } else {
        type = 'SCI';
      }
    }
    if (type === 'SCI' || type === 'ENG') {
      if (v === 0) return { main: '0.', exp: '', roundedValue: 0, summary: '0.' };
      var e = Math.floor(Math.log10(absX));
      var m = absX / Math.pow(10, e);
      var decSci = Math.max(0, Math.min(8, tab));
      if (type === 'ENG') {
        var e3 = Math.floor(e / 3) * 3;
        m = absX / Math.pow(10, e3);
        e = e3;
      }
      var ms = m.toFixed(decSci);
      if (Number(ms) >= 10) {
        // rounding carried into the next decade
        m /= 10; e += 1;
        if (type === 'ENG') { e3 = Math.floor(e / 3) * 3; m = absX / Math.pow(10, e3); e = e3; }
        ms = m.toFixed(Math.min(decSci, 8));
      }
      main = (neg ? '-' : '') + ms;
      exp = String(Math.abs(e)).padStart(2, '0');
      if (e < 0) exp = '-' + exp;
      roundedValue = Number((neg ? '-' : '') + ms) * Math.pow(10, e);
      return { main: main, exp: exp, roundedValue: roundedValue, expSign: e < 0, summary: (neg ? '-' : '') + ms + ' x10^' + (e < 0 ? '-' + Math.abs(e) : e), isSci: true };
    }

    // Floating point
    if (v === 0) return { main: '0.', exp: '', roundedValue: 0, summary: '0.' };
    if (absX < 1e-9 || absX >= 1e10) {
      // Scientific notation with up to 9 significant digits.
      var e2 = Math.floor(Math.log10(absX));
      var m2 = absX / Math.pow(10, e2);
      var ms2 = m2.toPrecision(9);
      if (ms2.indexOf('e') >= 0) { ms2 = Number(ms2).toFixed(8); }
      // trim trailing zeros but keep decimal point
      ms2 = ms2.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '.');
      main = sign + ms2;
      exp = String(Math.abs(e2)).padStart(2, '0');
      if (e2 < 0) exp = '-' + exp;
      roundedValue = Number(main) * Math.pow(10, e2);
      return { main: main, exp: exp, roundedValue: roundedValue, expSign: e2 < 0, summary: sign + ms2 + ' x10^' + (e2 < 0 ? '-' + Math.abs(e2) : e2), isSci: true };
    }
    if (absX < 1) {
      // 0. + nine decimal places = ten digit positions.  In floating
      // notation the mantissa is truncated at the last displayed digit.
      var trunc = Math.floor(absX * 1e9 + 1e-7) / 1e9;
      var s2 = trunc.toFixed(9).replace(/0+$/, '');
      if (s2.charAt(s2.length - 1) === '.') s2 += '0';
      main = (neg ? '-' : '') + s2;
      roundedValue = Number(main);
    } else {
      // Up to ten significant digits; the decimal point does not use one
      // of the ten digit positions.
      var s3 = Number(absX.toPrecision(10));
      var str = String(s3);
      if (str.indexOf('e') >= 0) {
        str = s3.toFixed(Math.max(0, 9 - String(Math.floor(absX)).length));
      }
      if (str.indexOf('.') >= 0) str = str.replace(/0+$/, '');
      if (str.charAt(str.length - 1) === '.') { /* keep dot */ } else if (str.indexOf('.') < 0) str += '.';
      main = (neg ? '-' : '') + str;
      roundedValue = Number(main);
    }
    return { main: main, exp: exp, roundedValue: roundedValue, summary: main, isSci: false };
  };

  SharpEL5020Engine.prototype.getDisplayFormatted = function () {
    // Public; also used by MDF.
    var vObj = this.dv;
    if (!vObj) return { main: '0.', exp: '', roundedValue: 0, summary: '0.' };
    if (vObj.frac && vObj.fracShown) {
      var s = fracToParts(vObj.frac, this.fracMixed);
      return { main: s, exp: '', roundedValue: vObj.v, summary: s.replace(/r/g, ' '), isFraction: true };
    }
    if (vObj.dms) {
      var dm = this.formatDms(vObj.v);
      return { main: dm.short, exp: '', roundedValue: vObj.v, summary: dm.main, isDms: true };
    }
    if (this.base !== 'DEC') {
      var bs = this.baseString(vObj.v);
      return { main: bs, exp: '', roundedValue: Math.trunc(vObj.v), summary: bs + ' (' + this.base + ')' };
    }
    return this.formatFloat(vObj.v);
  };

  SharpEL5020Engine.prototype.getDisplay = function () {
    var d = {
      on: this.power, mode: this.mode, modeIndex: { NORMAL: 0, AER: 1, INT: 2, STAT1: 3, STAT2: 4 }[this.mode],
      area: (this.mode === 'STAT1' || this.mode === 'STAT2') ? 3 + (this.mode === 'STAT2' ? 1 : 0) : (this.aerArea || this.intArea || 1),
      angle: this.angle, notation: this.notation.type, base: this.base,
      second: this.second, alpha: this.alpha, hyp: this.hyp === 1, invHyp: this.hyp === 2,
      ins: this.mode === 'AER' ? this.aerIns : this.insMode,
      m: this.memory.M !== 0,
      formula: '', main: '', exp: '', expSign: false,
      leftArrow: false, rightArrow: false, busy: false,
      summary: '', error: this.error ? this.error.code : null
    };
    if (!this.power) { d.summary = 'Display off'; return d; }

    if (this.error) {
      d.formula = 'ERROR'; d.main = this.error.code; d.summary = 'Error ' + d.main;
      return d;
    }

    if (this.mode === 'AER') {
      var toks = this.aerTokens();
      var text = this.aerDisplayText();
      if (this.entryText !== null) {
        d.formula = this.entryText;
        d.main = this.aerEntryMain();
        d.exp = this.entryExp ? (this.entryExp.neg ? '-' : '') + (this.entryExp.digits || '0') : '';
        d.summary = this.aerArea + ': ' + text + ' ' + d.formula + (d.exp ? ' E' + d.exp : '');
      } else {
        d.formula = this.aerWindow(text);
        d.main = text.length || this.entryText ? '' : '0.';
        d.main = '';
        d.summary = 'AER ' + this.aerArea + ': ' + text;
      }
      if (this.aerCursor < toks.length - 1) d.rightArrow = true;
      return d;
    }

    if (this.mode === 'INT') {
      var st = this.intState || { stage: 'a', entry: '', a: null, b: null, n: null };
      if (this.resultShown && st.stage === 'done') {
        var fm = this.getDisplayFormatted();
        d.formula = '\u222bdx';
        d.main = fm.main; d.exp = fm.exp;
        d.summary = 'integral = ' + fm.summary;
      } else {
        d.formula = st.stage === 'a' ? 'a?' : st.stage === 'b' ? 'b?' : 'n?';
        if (st.entry !== '') {
          var s = st.entry + (st.entry.indexOf('.') < 0 ? '.' : '');
          if (this.entryNeg) s = '-' + s;
          d.main = s;
          if (this.entryExp) d.exp = (this.entryExp.neg ? '-' : '') + (this.entryExp.digits || '0');
        } else {
          d.main = '0.';
        }
        d.summary = 'Integral ' + d.formula + ' ' + d.main + (d.exp ? ' E' + d.exp : '');
      }
      if (this.aerRun) {
        // never in INT
      }
      return d;
    }

    if (this.aerRun) {
      var run = this.aerRun;
      d.formula = this.label || 'ANS';
      if (run.waiting) {
        if (this.entryText !== null) {
          var es = this.entryText + (this.entryText.indexOf('.') < 0 ? '.' : '');
          if (this.entryNeg) es = '-' + es;
          d.main = es;
          if (this.entryExp) d.exp = (this.entryExp.neg ? '-' : '') + (this.entryExp.digits || '0');
        } else {
          d.main = '0.';
        }
        d.summary = this.label + ' ' + d.main + (d.exp ? ' E' + d.exp : '');
      } else {
        var fmr = this.getDisplayFormatted();
        d.formula = 'ANS'; d.main = fmr.main; d.exp = fmr.exp;
        d.summary = 'ANS ' + fmr.summary;
      }
      return d;
    }

    // Mode prompt states
    if (this.modePending) {
      d.formula = 'MODE'; d.main = '';
      d.summary = 'Select mode: 0 NORMAL, 1 AER, 2 integral, 3 STAT1, 4 STAT2';
      return d;
    }
    if (this.tabPending) {
      var f = this.getDisplayFormatted();
      d.formula = 'TAB'; d.main = f.main; d.exp = f.exp;
      d.summary = 'TAB ' + f.summary;
      return d;
    }
    if (this.storePending) {
      var fstore = this.getDisplayFormatted();
      d.formula = 'STO'; d.main = fstore.main; d.exp = fstore.exp;
      d.summary = 'STO ' + fstore.summary;
      return d;
    }
    if (this.rclPending) {
      var frcl = this.getDisplayFormatted();
      d.formula = 'RCL'; d.main = frcl.main; d.exp = frcl.exp;
      d.summary = 'RCL ' + frcl.summary;
      return d;
    }

    // STAT modes: data entry display
    if (this.mode === 'STAT1' || this.mode === 'STAT2') {
      if (this.entryText !== null && this.expr.length === 0 && !this.resultShown) {
        var fs = this.entryText + (this.entryText.indexOf('.') < 0 ? '.' : '');
        if (this.entryNeg) fs = '-' + fs;
        d.formula = this.statStage === 'x' ? (this.mode === 'STAT2' ? '(x,y)' : 'x') : this.statStage === 'y' ? '(x,y)' : '×';
        if (this.statStage === 'freq' || this.statStage === 'yfreq') d.formula = this.statX !== null ? '×' : this.label;
        d.main = fs;
        if (this.entryExp) d.exp = (this.entryExp.neg ? '-' : '') + (this.entryExp.digits || '0');
        d.summary = d.formula + ' ' + d.main + (d.exp ? ' E' + d.exp : '');
        return d;
      }
    }

    // Normal/formula entry or result
    var main, exp = '', formula = this.label;
    if (this.fracState) {
      main = this.getFractionDisplay() || '';
      d.formula = formula;
      d.summary = main.replace(/r/g, ' ');
    } else if (this.dmsState) {
      main = this.formatDmsParts(this.dmsParts());
      d.summary = main.replace(/\u00b0/g, ' deg ').replace(/'/g, ' min ').replace(/"/g, ' sec');
    } else if (this.entryText !== null) {
      main = this.entryText + (this.entryText.indexOf('.') < 0 ? '.' : '');
      if (this.entryNeg) main = '-' + main;
      if (this.entryExp) exp = (this.entryExp.neg ? '-' : '') + (this.entryExp.digits || '0');
      d.summary = main + (exp ? ' x10^' + exp : '');
    } else if (this.base !== 'DEC' && this.entryText !== null) {
      main = this.entryText;
    } else if ((this.mode === 'STAT1' || this.mode === 'STAT2') && this.expr.length > 0 && this.statStage === 'x' && !this.resultShown) {
      // formula in progress: show last entered number / result
      var fp = this.getDisplayFormatted();
      main = fp.main; exp = fp.exp;
      d.summary = fp.summary;
    } else {
      // If an expression with a partial entry is being typed, show the entry.
      var f2 = this.getDisplayFormatted();
      main = f2.main; exp = f2.exp;
      d.expSign = !!f2.expSign;
      d.summary = (formula ? formula + ' ' : '') + f2.summary;
    }
    if (this.base !== 'DEC' && this.entryText !== null && this.expr.length) {
      // display base entry as typed
      main = this.entryText;
    }
    d.formula = formula;
    d.main = main;
    d.exp = exp;
    if (d.exp.charAt(0) === '-') { d.expSign = true; d.exp = d.exp.slice(1); }
    if (!d.summary) d.summary = main;
    return d;
  };

  SharpEL5020Engine.prototype.aerDisplayText = function () {
    var toks = this.aerTokens();
    var out = '';
    for (var i = 0; i < toks.length; i++) out += tokenTextForAer(toks[i]);
    return out;
  };

  SharpEL5020Engine.prototype.aerEntryMain = function () {
    // AER shows program text in the dot-matrix window; the seven-segment
    // side displays a dash.
    if (this.entryText === null) return '';
    return this.entryNeg ? '-' + this.entryText : this.entryText;
  };

  SharpEL5020Engine.prototype.aerWindow = function (text) {
    // The dot-matrix window of the real display is about four characters
    // wide.  Show the tail of the program; arrows indicate hidden text.
    if (text.length <= 5) return text;
    return text.slice(-5);
  };

  function tokenTextForAer(t) {
    if (t.t === 'num') {
      var s = String(t.v);
      return s;
    }
    if (t.t === 'op') return t.op;
    if (t.t === 'func') return fnLabel(t.name);
    if (t.t === 'post') return postLabel(t.op);
    if (t.t === 'const') return 'π';
    if (t.t === 'var') return t.name;
    if (t.t === 'tok') {
      if (t.tok === 'lparen') return '(';
      if (t.tok === 'rparen') return ')';
      if (t.tok === 'frac') return 'ab/c';
    }
    if (t.t === 'assign') return '⇒';
    if (t.t === 'sep') return t.kind === ',' ? ',' : '␣';
    if (t.t === 'cmp') return 'x' + t.op + 'M';
    return '';
  }

  return SharpEL5020Engine;
});
