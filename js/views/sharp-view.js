/* Sharp EL-5020 (1993) - photorealistic DOM view. */
(function (root) {
  'use strict';
  var C = root.QalqViews.common;

  function Y(t) { return '<b class="y">' + t + '</b>'; }
  function W(t) { return '<b class="w">' + t + '</b>'; }
  function Cy(t) { return '<b class="c">' + t + '</b>'; }
  /* Black-on-yellow chip used for the four base-conversion legends. */
  function H(t) { return '<b class="y sh-chip">' + t + '</b>'; }
  var X = '<i>x</i>';

  var ROW_B = [
    { key: 'mode', label: 'MODE', top: Y('MDF') + ' ' + W('A'), bot: Cy('A'), aria: 'Mode; second: modify' },
    { key: 'hyp', label: 'hyp', top: Y('arc hyp') + ' ' + W('B'), bot: Cy('B'), aria: 'Hyperbolic; second: inverse hyperbolic' },
    { key: 'sin', label: 'sin', top: Y('sin<sup>&minus;1</sup>') + ' ' + W('C'), bot: Cy('C'), aria: 'Sine; second: arcsine' },
    { key: 'cos', label: 'cos', top: Y('cos<sup>&minus;1</sup>') + ' ' + W('D'), bot: Cy('D'), aria: 'Cosine; second: arccosine' },
    { key: 'tan', label: 'tan', top: Y('tan<sup>&minus;1</sup>') + ' ' + W('E'), bot: Cy('E'), aria: 'Tangent; second: arctangent' },
    { key: 'pol', label: '&#8594;POL', top: Y('&#8594;REC') + ' ' + W('F'), bot: Cy('F'), aria: 'Rectangular to polar; second: polar to rectangular' }
  ];
  var ROW_C = [
    { key: 'fse', label: 'FSE', top: Y('TAB') + ' ' + W('NOT'), aria: 'Notation; second: TAB' },
    { key: 'log', label: 'log', top: Y('10<sup>' + X + '</sup>') + ' ' + W('AND'), aria: 'Common logarithm; second: 10 to the x' },
    { key: 'ln', label: 'ln', top: Y('e<sup>' + X + '</sup>') + ' ' + W('OR'), aria: 'Natural logarithm; second: e to the x' },
    { key: 'sq', label: X + '<sup>2</sup>', top: Y(X + '<sup>&minus;1</sup>') + ' ' + W('XOR'), aria: 'Square; second: reciprocal' },
    { key: 'sqrt', label: '&radic;', top: Y('<sup>3</sup>&radic;') + ' ' + W('XNOR'), aria: 'Square root; second: cube root' },
    { key: 'pow', label: '<i>y</i><sup>' + X + '</sup>', top: Y('<sup>' + X + '</sup>&radic;'), aria: 'Power; second: x-th root' }
  ];
  var ROW_D = [
    { key: 'alpha', label: 'ALPHA', blue: true, top: Y('n!'), aria: 'Alpha; second: factorial' },
    { key: 'rcl', label: 'RCL', top: Y('nCr'), aria: 'Recall; second: combinations' },
    { key: 'sto', label: 'STO', top: Y('nPr'), bot: W("x'"), aria: 'Store; second: permutations' },
    { key: 'mplus', label: 'M+', top: Y('M&minus;'), bot: Cy('M'), aria: 'Memory plus; second: memory minus' },
    { key: 'frac', label: '<span class="frac-label">a<sup>b</sup>&frasl;<sub>c</sub></span>', top: Y('d/c'), bot: W("y'"), aria: 'Fraction; second: improper fraction' },
    { key: 'dms', label: "D&deg;M'S", top: Y('&#8594;DEG'), aria: 'Degrees minutes seconds; second: convert to decimal degrees' }
  ];
  var ROW_E = [
    { key: '7', label: '7', top: Y('x=M'), aria: '7; in AER/stat: x=M' },
    { key: '8', label: '8', top: Cy('&#x0233;') + ' ' + Y('x&gt;M') + ' ' + Cy('sy'), aria: '8' },
    { key: '9', label: '9', top: Y('x&#8805;M') + ' ' + Cy('&#963;y'), aria: '9' },
    { key: 'lparen', label: '(', top: W('(x,y)') + ' ' + Cy('r'), aria: 'Open parenthesis; data pair' },
    { key: 'rparen', label: ')', top: W('DATA') + ' ' + Y('CD'), aria: 'Close parenthesis; DATA; second: CD' }
  ];
  var ROW_F = [
    { key: '4', label: '4', top: Y('x&#8800;M') + ' ' + Cy('x&#772;'), aria: '4' },
    { key: '5', label: '5', top: Y('x&lt;M') + ' ' + Cy('sx'), aria: '5' },
    { key: '6', label: '6', top: Y('x&#8804;M') + ' ' + Cy('&#963;x'), aria: '6' },
    { key: 'mul', label: '&times;', top: H('&#8594;HEX') + ' ' + Cy('a'), aria: 'Multiply; second: hexadecimal' },
    { key: 'div', label: '&divide;', top: H('&#8594;BIN'), aria: 'Divide; second: binary' }
  ];
  var ROW_G = [
    { key: '1', label: '1', top: Y('M.CK') + ' ' + Cy('&#931;xy'), aria: '1' },
    { key: '2', label: '2', top: Y('<span class="sh-brack"></span>') + ' ' + Cy('&#931;y'), aria: '2' },
    { key: '3', label: '3', top: Y(';') + ' ' + Cy('&#931;y<sup>2</sup>'), aria: '3' },
    { key: 'add', label: '+', top: H('&#8594;DEC') + ' ' + Cy('b'), aria: 'Add; second: decimal' },
    { key: 'sub', label: '&minus;', top: H('&#8594;OCT'), aria: 'Subtract; second: octal' }
  ];
  var ROW_H = [
    { key: '0', label: '0', top: Y('RANDOM') + ' ' + Cy('n'), aria: '0' },
    { key: 'dot', label: '&middot;', top: Y('DRG') + ' ' + Cy('&#931;x'), aria: 'Decimal point' },
    { key: 'chs', label: '&plusmn;', top: Y('DRG&#9654;') + ' ' + Cy('&#931;x<sup>2</sup>'), aria: 'Plus minus' },
    { key: 'exp', label: 'Exp', top: Y('&pi;'), aria: 'Exponent; second: pi' },
    { key: 'equals', label: '=', top: Y('%'), aria: 'Equals; second: percentage' }
  ];

  function SharpView(host, opts) {
    this.host = host;
    this.opts = opts || {};
    this.engine = new root.QalqEngines.SharpEL5020();
    this.keys = {};
    this.mount();
  }
  SharpView.DESIGN = { w: 560, h: 990 };

  SharpView.prototype.makeKey = function (k, cls, topExtra, botExtra) {
    var top = (k.top || '') + (topExtra || '');
    var clsBtn = 'sh-key' + (k.blue ? ' sh-key-blue' : '') + (k.key === 'on-c' ? ' sh-key-red' : '') + (k.key === 'second' ? ' sh-key-yellow' : '');
    return '<div class="sh-kw ' + (cls || '') + '">' +
      '<div class="sh-leg-top">' + top + '</div>' +
      '<button class="' + clsBtn + '" type="button" data-key="' + k.key + '" aria-label="' + C.esc(k.aria || k.label.replace(/<[^>]+>/g, '')) + '"><span class="sh-klab">' + k.label + '</span></button>' +
      '<div class="sh-leg-bot">' + (k.bot || '') + (botExtra || '') + '</div>' +
      '</div>';
  };

  SharpView.prototype.keysHTML = function (arr, cls) {
    var self = this;
    return arr.map(function (k) { return self.makeKey(k, cls); }).join('');
  };

  SharpView.prototype.mount = function () {
    var topRow = [
      { key: 'second', label: '2ndF', top: '', aria: 'Second function' },
      { key: 'del', label: 'DEL', top: Y('INS'), aria: 'Delete; second: insert mode' },
      { key: 'left', label: '&#9664;', top: Y('1:'), aria: 'Left / area 1' },
      { key: 'right', label: '&#9654;', top: Y('2:'), aria: 'Right / area 2' },
      { key: 'off', label: 'OFF', top: '', aria: 'Power off' },
      { key: 'on-c', label: 'ON/C', top: Y('CA'), aria: 'Power on / clear; second: clear all' }
    ];
    var modeLabels = ['0:NORMAL', '1: AER', '2: &#8747;dx', '3: STAT 1', '4: STAT 2'];
    var strip = modeLabels.map(function (m, i) { return '<span data-mode="' + i + '">' + m + '</span>'; }).join('');

    this.host.innerHTML = '' +
      '<div class="calc-fit"><div class="calc sharp" data-mode="0">' +
        '<div class="sh-body">' +
          '<div class="sh-head">' +
            '<div class="sh-logo"><svg class="sh-logo-svg" viewBox="0 0 1024 146" role="img" aria-label="Sharp"><g fill-rule="evenodd"><path d="M78 0 C118 0 164 5 191 16 C190 28 184 37 176 43 L168 41 C145 33 118 25 86 22 C68 21 57 27 57 35 C57 40 62 45 78 49 C112 52 148 60 178 73 C192 81 197 93 194 106 C190 128 163 146 112 146 C70 146 30 137 0 123 L19 94 C36 104 63 114 94 119 C108 121 118 120 131 117 C141 111 141 101 129 95 C115 88 95 83 72 76 C45 68 22 58 10 47 C-2 35 5 16 30 7 C44 2 60 0 78 0 Z"/><path d="M213 4 H260 V58 H350 V4 H397 V146 H350 V89 H260 V146 H213 Z"/><path d="M406 146 L486 4 H548 L626 146 H570 L558 112 H453 L441 146 Z M507 37 L476 89 H538 Z"/><path d="M637 4 H683 V146 H637 Z"/><path d="M637 8 C660 1 690 0 720 0 C785 0 819 18 819 47 C819 64 800 75 768 79 C748 82 720 81 695 75 C668 68 650 56 637 46 Z M683 27 C705 21 735 22 752 31 C765 38 768 49 764 59 C759 67 743 70 720 70 C704 70 690 67 683 63 Z"/><path d="M691 67 L744 70 L824 146 H762 Z"/><path d="M839 4 H886 V146 H839 Z"/><path d="M839 6 C862 1 893 0 930 0 C985 0 1024 16 1024 48 C1024 80 982 97 932 97 C900 97 878 88 862 78 L839 68 Z M886 27 C905 22 939 22 957 31 C971 38 976 47 974 55 C970 66 950 72 922 73 C904 73 892 69 886 66 Z"/></g></svg></div>' +
            '<div class="sh-model">Scientific calculator <b>EL-5020</b></div>' +
            '<div class="sh-prog">PROGRAMMABLE</div>' +
          '</div>' +
          '<div class="sh-mode-strip">' + strip + '</div>' +
          '<div class="sh-bezel">' +
            '<div class="sh-lcd">' +
              '<div class="sh-indicators"></div>' +
              '<div class="sh-lcd-main">' +
                '<div class="sh-formula-wrap"><canvas class="sh-formula" width="128" height="40"></canvas></div>' +
                '<div class="sh-num"></div>' +
                '<div class="sh-exp"></div>' +
              '</div>' +
              '<div class="sh-lcd-glare"></div>' +
            '</div>' +
          '</div>' +
          '<div class="sh-formula-label">Formula Window</div>' +
          '<div class="sh-toprow">' + this.keysHTML(topRow, 'sh-topkw') + '<i class="sh-formula-frame"></i></div>' +
          '<div class="sh-sciblock">' +
            '<div class="sh-scirow">' + this.keysHTML(ROW_B, 'sh-sci') + '</div>' +
            '<div class="sh-scirow">' + this.keysHTML(ROW_C, 'sh-sci') + '</div>' +
            '<div class="sh-scirow">' + this.keysHTML(ROW_D, 'sh-sci') + '</div>' +
          '</div>' +
          '<div class="sh-numblock">' + this.keysHTML(ROW_E, 'sh-numkw') + this.keysHTML(ROW_F, 'sh-numkw') + this.keysHTML(ROW_G, 'sh-numkw') + this.keysHTML(ROW_H, 'sh-numkw') + '</div>' +
          '<div class="sh-numbot" aria-hidden="true"><span></span><span></span><span>NEG(&minus;)</span><span></span><span>ENT</span></div>' +
          '<div class="sh-grain"></div>' +
        '</div>' +
      '</div></div>';

    this.fitEl = this.host.querySelector('.calc-fit');
    this.root = this.host.querySelector('.sharp');
    this.root.style.width = SharpView.DESIGN.w + 'px';
    this.root.style.height = SharpView.DESIGN.h + 'px';
    this.numEl = this.root.querySelector('.sh-num');
    this.expEl = this.root.querySelector('.sh-exp');
    this.indEl = this.root.querySelector('.sh-indicators');
    this.formulaCanvas = this.root.querySelector('.sh-formula');
    var self = this;
    this.root.querySelectorAll('[data-key]').forEach(function (btn) {
      var key = btn.getAttribute('data-key');
      self.keys[key] = btn;
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        self.press(key);
        btn.blur();
      });
    });
    this.render();
  };

  SharpView.prototype.press = function (key, opts) {
    opts = opts || {};
    this.engine.press(key);
    this.render();
    if (!opts.silent) {
      if (this.opts.playClick) this.opts.playClick('sharp');
      C.flashButton(this.keys[key], 110);
    }
    if (this.opts.onChange) this.opts.onChange(this);
  };

  SharpView.prototype.reset = function () {
    this.engine.power = true;
    this.engine.clearAllState();
    this.engine.setMode('NORMAL');
    this.render();
    if (this.opts.onChange) this.opts.onChange(this);
  };

  SharpView.prototype.normaliseFormula = function (s) {
    return String(s || '')
      .replace(/\u207b\u00b9/g, '-1')
      .replace(/\u00b2/g, '2').replace(/\u00b3/g, '3')
      .replace(/\u02e3/g, 'x')
      .replace(/\u221a/g, '\u221a')
      .replace(/\u2212/g, '-');
  };

  SharpView.prototype.drawFormula = function (text) {
    var cv = this.formulaCanvas, ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    var txt = this.normaliseFormula(text);
    if (!txt) return;
    var font = root.QalqPixelFont;
    // Up to ten characters fit in the 128 x 40 dot-matrix Formula Window
    // at the 5x7 font, two canvas pixels per font dot.
    if (txt.length > 10) txt = txt.slice(-10);
    var w = font.measureText(txt, { font: '5x7', scale: 2, spacing: 1 });
    var x = Math.max(3, Math.round((cv.width - w) / 2));
    font.drawText(ctx, txt, x, 13, { color: '#252a1c', font: '5x7', scale: 2, spacing: 1 });
  };

  SharpView.prototype.renderNumber = function (main) {
    this.numEl.innerHTML = '';
    var self = this;
    var text = String(main === undefined || main === null ? '0.' : main);
    var cells = [];
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '.') {
        if (cells.length) cells[cells.length - 1].dot = true;
        else cells.push({ ch: '', dot: true, sym: false });
      } else if (ch === '\u00b0' || ch === "'" || ch === '"') {
        cells.push({ ch: ch, sym: true });
      } else {
        cells.push({ ch: ch, dot: false, sym: false });
      }
    }
    if (!cells.length) cells.push({ ch: '0', dot: true, sym: false });
    cells.forEach(function (cell) {
      var el = document.createElement('span');
      if (cell.sym) {
        el.className = 'sh-cell sh-sym sh-sym-' + (cell.ch === '\u00b0' ? 'deg' : cell.ch === "'" ? 'min' : 'sec');
        el.textContent = cell.ch;
      } else if (cell.ch === '-') {
        el.className = 'sh-cell sh-cell-sign';
        var m = C.segMinusSVG('sh-minus');
        C.setSegMinus(m, true);
        el.appendChild(m);
      } else {
        var isR = cell.ch === 'r';
        el.className = 'sh-cell' + (isR ? ' sh-cell-r' : '');
        var svg = C.segDigitSVG('sh-digit');
        var ch2 = cell.ch;
        if (ch2 === 'B') ch2 = 'b'; else if (ch2 === 'D') ch2 = 'd';
        C.setSegDigit(svg, ch2 || ' ', true);
        el.appendChild(svg);
        if (cell.dot) {
          var dot = C.segDotSVG('sh-dot');
          var cd = dot.querySelector('circle');
          if (cd) cd.classList.add('on');
          el.appendChild(dot);
        }
      }
      self.numEl.appendChild(el);
    });
  };

  SharpView.prototype.renderExponent = function (d) {
    this.expEl.innerHTML = '';
    if (!d.exp) return;
    if (d.expSign) {
      var sign = document.createElement('span');
      sign.className = 'sh-cell sh-cell-sign sh-exp-sign';
      var m = C.segMinusSVG('sh-minus');
      C.setSegMinus(m, true);
      sign.appendChild(m);
      this.expEl.appendChild(sign);
    }
    var exp = String(d.exp).replace('-', '');
    for (var i = 0; i < 2; i++) {
      var cell = document.createElement('span');
      cell.className = 'sh-cell sh-cell-exp';
      var svg = C.segDigitSVG('sh-digit');
      C.setSegDigit(svg, exp.charAt(i) === '' ? ' ' : exp.charAt(i), true);
      cell.appendChild(svg);
      this.expEl.appendChild(cell);
    }
  };

  SharpView.prototype.render = function () {
    var d = this.engine.getDisplay();
    this.root.classList.toggle('is-off', !d.on);
    this.root.setAttribute('data-mode', String(d.modeIndex));
    this.root.setAttribute('data-base', d.base || 'DEC');
    this.root.querySelectorAll('.sh-mode-strip span').forEach(function (el, i) {
      el.classList.toggle('active', i === d.modeIndex);
    });
    if (!d.on) {
      this.numEl.innerHTML = '';
      this.expEl.innerHTML = '';
      this.indEl.innerHTML = '';
      this.drawFormula('');
      this.root.setAttribute('aria-label', 'Sharp EL-5020 display off');
      return;
    }
    // Indicators
    var inds = [];
    if (d.second) inds.push('2ndF');
    if (d.hyp) inds.push('hyp');
    if (d.invHyp) inds.push('2ndF hyp');
    if (d.alpha) inds.push('ALPHA');
    if (d.ins) inds.push('INS');
    inds.push(d.angle === 'DEG' ? 'DEG' : d.angle === 'RAD' ? 'RAD' : 'GRAD');
    if (d.notation === 'FIX') inds.push('FIX');
    if (d.notation === 'SCI') inds.push('SCI');
    if (d.notation === 'ENG') inds.push('ENG');
    if (d.leftArrow) inds.push('\u2190');
    if (d.rightArrow) inds.push('\u2192');
    if (d.busy) inds.push('BUSY');
    var indHTML = inds.map(function (t) { return '<span>' + C.esc(t) + '</span>'; }).join('');
    if (d.m) indHTML += '<span class="ind-m">M</span>';
    this.indEl.innerHTML = indHTML;
    this.drawFormula(d.formula);
    this.renderNumber(d.main);
    this.renderExponent(d);
    this.root.setAttribute('aria-label', 'Sharp EL-5020 display: ' + d.summary);
  };

  SharpView.prototype.getSummary = function () {
    var d = this.engine.getDisplay();
    if (!d.on) return 'Display off';
    var modeNames = ['normal', 'AER programming', 'numerical integration', 'single-variable statistics', 'two-variable statistics'];
    var s = 'Mode: ' + modeNames[d.modeIndex] + ', angle ' + d.angle + '. ';
    s += (d.error ? 'Error ' + d.error : d.summary);
    if (d.second) s += ', 2ndF armed';
    if (d.hyp) s += ', hyperbolic armed';
    return s;
  };

  SharpView.prototype.fit = function (w, h) {
    C.fitCalculator(this.fitEl, this.root, SharpView.DESIGN.w, SharpView.DESIGN.h, w, h);
  };

  SharpView.prototype.keyboardMap = function (ev) {
    var k = ev.key;
    if (/^[0-9]$/.test(k)) return k;
    if (k === '.') return 'dot';
    if (k === '+') return 'add';
    if (k === '-') return 'sub';
    if (k === '*') return 'mul';
    if (k === '/') return 'div';
    if (k === 'Enter' || k === '=') return 'equals';
    if (k === 'Backspace') return 'del';
    if (k === 'Escape') return 'on-c';
    if (k === '(') return 'lparen';
    if (k === ')') return 'rparen';
    if (k === 'ArrowLeft') return 'left';
    if (k === 'ArrowRight') return 'right';
    if (k === 'ArrowUp') return 'second'; // with shift ambiguity avoided: shift+7 uses keyboard 's'?
    if (k === 's' || k === 'S') return 'second';
    if (k === 'a' || k === 'A') return 'alpha';
    if (k === 'c' || k === 'C') return 'cos';
    if (k === 't' || k === 'T') return 'tan';
    if (k === 'n' || k === 'N') return 'sin';
    if (k === 'l' || k === 'L') return 'ln';
    if (k === 'g' || k === 'G') return 'log';
    if (k === 'q' || k === 'Q') return 'sq';
    if (k === 'r' || k === 'R') return 'sqrt';
    if (k === 'p' || k === 'P') return 'pow';
    if (k === 'm' || k === 'M') return 'mplus';
    if (k === 'e' || k === 'E') return 'exp';
    if (k === 'f' || k === 'F') return 'frac';
    return null;
  };

  root.QalqViews.SharpView = SharpView;
})(typeof globalThis !== 'undefined' ? globalThis : this);
