/* Casio fx-570C (1985) - photorealistic DOM view. */
(function (root) {
  'use strict';
  var C = root.QalqViews.common;

  function B(t) { return '<span class="cv-brk">' + t + '</span>'; }
  var X = '<i>x</i>';

  var FN_ROWS = [
    [
      { key: 'shift', label: '', top: 'SHIFT', aria: 'Shift' },
      { key: 'kout', label: 'Kout', top: 'Kin', aria: 'Recall constant memory; shift: store constant memory' },
      { key: 'eng', label: 'ENG', top: 'nPr', bot: 'DEC<span class="cv-div">|</span>BIN', aria: 'Engineering notation; shift: permutations; in BASE-N: decimal, shift: binary' },
      { key: 'engLeft', label: '<span class="cv-arrow-label"><span>&#8592;</span>ENG</span>', top: 'nCr', bot: 'HEX<span class="cv-div">|</span>OCT', aria: 'Reverse engineering notation; shift: combinations; in BASE-N: hexadecimal, shift: octal' },
      { key: 'mode', label: 'MODE', aria: 'Mode' },
      { key: 'off', label: 'OFF', aria: 'Power off' }
    ],
    [
      { key: 'recip', label: '1/<i>x</i>', top: 'x!', bot: 'NOT', aria: 'Reciprocal; shift: factorial; in BASE-N: NOT' },
      { key: 'sqrt', label: '<svg class="cv-key-svg cv-sqrt-svg" viewBox="0 0 50 34" aria-hidden="true"><path d="M2 23 L10 20 L17 31 L27 4 H48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', top: 'X&harr;Y', bot: 'AND', aria: 'Square root; shift: exchange registers; in BASE-N: AND' },
      { key: 'sq', label: X + '<sup>2</sup>', top: 'X&harr;K', bot: 'OR', aria: 'Square; shift: exchange constant register; in BASE-N: OR' },
      { key: 'log', label: 'log', top: '10<sup>' + X + '</sup>', bot: 'XOR', aria: 'Common logarithm; shift: ten to the x; in BASE-N: XOR' },
      { key: 'ln', label: 'ln', top: 'e<sup>' + X + '</sup>', bot: 'XNOR', aria: 'Natural logarithm; shift: e to the x; in BASE-N: XNOR' },
      { key: 'pow', label: X + '<sup><i>y</i></sup>', top: X + '<sup>1/<i>y</i></sup>', aria: 'Power; shift: y-th root' }
    ],
    [
      { key: 'frac', label: '<span class="cv-frac-label"><i>a</i><sup><i>b</i></sup>&frasl;<sub><i>c</i></sub></span>', top: 'd/c', bot: 'A', aria: 'Fraction; shift: improper fraction; in BASE-N: A' },
      { key: 'dms', label: '<svg class="cv-key-svg cv-dms-svg" viewBox="0 0 56 26" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="10" cy="13" r="5"/><path d="M27 6 C26 10 24 13 22 16"/><path d="M39 6 C38 10 36 13 34 16 M47 6 C46 10 44 13 42 16"/></g></svg>', top: '&#8592;', bot: 'B', aria: 'Degrees minutes seconds; shift: convert to sexagesimal; in BASE-N: B' },
      { key: 'hyp', label: 'hyp', bot: 'C', aria: 'Hyperbolic; in BASE-N: C' },
      { key: 'sin', label: 'sin', top: 'sin<sup>&minus;1</sup>', bot: 'D', aria: 'Sine; shift: arcsine; in BASE-N: D' },
      { key: 'cos', label: 'cos', top: 'cos<sup>&minus;1</sup>', bot: 'E', aria: 'Cosine; shift: arccosine; in BASE-N: E' },
      { key: 'tan', label: 'tan', top: 'tan<sup>&minus;1</sup>', bot: 'F', aria: 'Tangent; shift: arctangent; in BASE-N: F' }
    ],
    [
      { key: 'neg', label: '+/&minus;', top: '<sup>3</sup>&radic;', bot: 'NEG', aria: 'Sign change; shift: cube root; in BASE-N: NEG' },
      { key: 'back', label: '&#9654;', aria: 'Backspace' },
      { key: 'lparen', label: '<span class="cv-paren-key">[((<span class="cv-dash3"><i></i><i></i><i></i></span></span>', bot: B('x<sub>D</sub>,y<sub>D</sub>'), aria: 'Open parenthesis; in LR: data pair separator' },
      { key: 'rparen', label: '<span class="cv-paren-key"><span class="cv-dash3"><i></i><i></i><i></i></span>))]</span>', bot: B('y&#770;') + B('x&#770;'), aria: 'Close parenthesis; in LR: estimate y; shift: estimate x' },
      { key: 'min', label: 'Min', aria: 'Store independent memory' },
      { key: 'mr', label: 'MR', aria: 'Recall independent memory' }
    ]
  ];

  var NUM_ROWS = [
    [
      { key: '7', label: '7', top: 'NA(mol<sup>&minus;1</sup>)', bot: B('A'), aria: '7; shift: Avogadro constant; statistics: A' },
      { key: '8', label: '8', top: 'k(JK<sup>&minus;1</sup>)', bot: B('B'), aria: '8; shift: Boltzmann constant; statistics: B' },
      { key: '9', label: '9', top: 'Vm(m<sup>3</sup>mol<sup>&minus;1</sup>)', bot: B('r'), aria: '9; shift: molar volume; statistics: correlation coefficient' },
      { key: 'c', label: 'C', red: true, aria: 'Clear entry' },
      { key: 'ac', label: 'AC', red: true, top: 'KAC', side: 'ON', aria: 'All clear; shift: clear constant or statistical registers; switches on' }
    ],
    [
      { key: '4', label: '4', top: 'e(C)', bot: B('<span class="cv-ovl">y</span>') + B('&#931;y<sup>2</sup>'), aria: '4; shift: elementary charge; statistics: mean y and sum of y squares' },
      { key: '5', label: '5', top: 'me(kg)', bot: B('y&#963;n') + B('&#931;y'), aria: '5; shift: electron mass; statistics: population deviation y and sum y' },
      { key: '6', label: '6', top: 'u(kg)', bot: B('y&#963;n-1') + B('&#931;xy'), aria: '6; shift: atomic mass unit; statistics: sample deviation y and sum xy' },
      { key: 'mul', label: '&times;', aria: 'Multiply' },
      { key: 'div', label: '&divide;', aria: 'Divide' }
    ],
    [
      { key: '1', label: '1', top: 'C(ms<sup>&minus;1</sup>)', bot: B('<span class="cv-ovl">x</span>') + B('&#931;x<sup>2</sup>'), aria: '1; shift: speed of light; statistics: mean x and sum of x squares' },
      { key: '2', label: '2', top: 'h(Js)', bot: B('x&#963;n') + B('&#931;x'), aria: '2; shift: Planck constant; statistics: population deviation x and sum x' },
      { key: '3', label: '3', top: 'G(Nm<sup>2</sup>kg<sup>&minus;2</sup>)', bot: B('x&#963;n-1') + B('n'), aria: '3; shift: gravitational constant; statistics: sample deviation x and n' },
      { key: 'add', label: '+', top: 'R&rarr;P', aria: 'Add; shift: rectangular to polar' },
      { key: 'sub', label: '&minus;', top: 'P&rarr;R', aria: 'Subtract; shift: polar to rectangular' }
    ],
    [
      { key: '0', label: '0', top: 'RND', aria: '0; shift: round' },
      { key: 'dot', label: '&middot;', top: 'RAN#', aria: 'Decimal point; shift: random number' },
      { key: 'exp', label: 'EXP', top: '&pi;', aria: 'Exponent; shift: pi' },
      { key: 'equals', label: '=', top: '%', aria: 'Equals; shift: percentage' },
      { key: 'mplus', label: 'M+', top: 'M&minus;', bot: B('DATA') + B('DEL'), aria: 'Memory plus; shift: memory minus; in statistics: DATA, shift: DEL' }
    ]
  ];

  function Casio570CView(host, opts) {
    this.host = host;
    this.opts = opts || {};
    this.engine = new root.QalqEngines.CasioFx570C();
    this.keys = {};
    this.mount();
  }
  Casio570CView.DESIGN = { w: 620, h: 1200 };

  Casio570CView.prototype.keyHTML = function (k) {
    var cls = 'cv-key' + (k.red ? ' cv-key-red' : '');
    return '<div class="cv-kw' + (k.side ? ' cv-kw-on' : '') + '">' +
      '<div class="cv-leg-top">' + (k.top || '') + '</div>' +
      '<button class="' + cls + '" type="button" data-key="' + k.key + '" aria-label="' + C.esc(k.aria || k.label.replace(/<[^>]+>/g, '')) + '"><span class="cv-klab">' + k.label + '</span></button>' +
      '<div class="cv-leg-bot">' + (k.bot || '') + '</div>' +
      (k.side ? '<span class="cv-side" aria-hidden="true">' + k.side + '</span>' : '') +
      '</div>';
  };

  Casio570CView.prototype.rowsHTML = function (rows) {
    var self = this;
    return rows.map(function (row) {
      return row.map(function (k) { return self.keyHTML(k); }).join('');
    }).join('');
  };

  Casio570CView.prototype.mount = function () {
    var fnHTML = this.rowsHTML(FN_ROWS);
    var numHTML = this.rowsHTML(NUM_ROWS);
    this.host.innerHTML = '' +
      '<div class="calc-fit"><div class="calc casio570">' +
        '<div class="cv-body">' +
          '<div class="cv-top">' +
            '<div class="cv-head">' +
              '<div class="cv-logo"><svg class="cv-logo-svg" viewBox="0 0 999 189" role="img" aria-label="Casio"><g fill-rule="evenodd"><path d="M106 1 C166 1 203 16 216 49 C219 55 220 61 220 69 H162 V64 C162 56 157 51 146 51 H88 C69 51 58 62 58 79 V111 C58 128 69 139 88 139 H147 C158 139 163 133 163 123 V115 H222 V122 C222 158 201 178 170 185 C149 190 129 189 106 188 C72 188 47 183 31 170 C12 154 2 130 0 100 V84 C1 56 10 31 28 16 C45 4 72 1 106 1 Z"/><path d="M300 4 H383 L460 183 H398 L387 151 H296 L285 183 H224 Z M342 31 L309 115 H374 Z"/><path d="M567 1 C617 1 650 10 658 36 C660 43 660 50 660 58 H606 C604 48 595 42 579 41 H537 C523 41 518 46 518 54 C518 62 525 67 541 70 C575 75 617 77 641 87 C661 96 667 110 667 128 V140 C667 169 645 185 605 187 C585 188 559 187 545 187 C511 186 485 174 472 152 C467 144 464 138 463 131 H519 C521 140 529 146 545 148 C561 150 587 151 605 149 C617 148 625 143 625 134 C625 123 614 117 595 115 C565 112 531 109 508 98 C483 86 464 70 464 46 C464 20 501 2 567 1 Z"/><path d="M699 5 H741 C745 5 748 8 748 12 V177 C748 181 745 184 741 184 H699 C695 184 692 181 692 177 V12 C692 8 695 5 699 5 Z"/><path d="M856 0 H920 C964 0 998 22 998 62 V126 C998 166 964 188 920 188 H856 C812 188 778 166 778 126 V62 C778 22 812 0 856 0 Z M866 52 C848 52 837 64 837 82 V110 C837 128 848 139 866 139 H913 C931 139 942 128 942 110 V82 C942 64 931 52 913 52 Z"/></g></svg></div>' +
              '<div class="cv-head-mid">SCIENTIFIC CALCULATOR</div>' +
              '<div class="cv-head-model"><svg class="cv-model-svg" viewBox="0 0 296 64" role="img" aria-label="fx-570C"><g transform="matrix(1 0 -0.16 1 10 0)" fill="none" stroke="#b2c6dc" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"><path d="M34 10 C25 10 21 15 21 22 V52 M11 30 H34"/><path d="M48 27 L72 53 M72 27 L48 53"/><path d="M84 40 H104"/><path d="M141 12 H117 V28 C126 24 144 26 144 39 C144 51 130 55 115 50"/><path d="M156 12 H186 L166 53"/><path d="M211 11 C223 11 230 19 230 32 C230 45 223 53 211 53 C199 53 192 45 192 32 C192 19 199 11 211 11 Z"/><path d="M280 22 C275 14 267 11 256 11 C243 11 235 20 235 32 C235 44 243 54 257 54 C267 54 275 50 280 43"/></g></svg></div>' +
            '</div>' +
            '<div class="cv-bezel">' +
              '<div class="cv-lcd">' +
                '<div class="cv-indicators"></div>' +
                '<div class="cv-lcd-main">' +
                  '<div class="cv-sign"></div>' +
                  '<div class="cv-digits"></div>' +
                  '<div class="cv-exp"></div>' +
                '</div>' +
                '<div class="cv-lcd-glare"></div>' +
              '</div>' +
            '</div>' +
            '<div class="cv-footline"><span><i class="cv-bullet"></i>10+2 DIGITS</span><span><i class="cv-bullet"></i>AUTO POWER-OFF</span></div>' +
          '</div>' +
          '<div class="cv-deck">' +
            '<div class="cv-mode-panel" aria-hidden="true">' +
              '<div class="cv-mcell cv-mtitle">MODE <span>&#9654;</span></div>' +
              '<div class="cv-mcell"><span class="cv-mnum">7</span>FIX</div>' +
              '<div class="cv-mcell"><span class="cv-mnum">8</span>SCI</div>' +
              '<div class="cv-mcell"><span class="cv-mnum">9</span>NORM</div>' +
              '<div class="cv-mcell"></div>' +
              '<div class="cv-mcell"><span class="cv-mnum">4</span>DEG</div>' +
              '<div class="cv-mcell"><span class="cv-mnum">5</span>RAD</div>' +
              '<div class="cv-mcell"><span class="cv-mnum">6</span>GRA</div>' +
              '<div class="cv-mcell"><span class="cv-mnum">0</span>COMP</div>' +
              '<div class="cv-mcell"><span class="cv-mnum cv-mnum-green">1</span>BASE-N</div>' +
              '<div class="cv-mcell"><span class="cv-mnum">2</span>LR</div>' +
              '<div class="cv-mcell"><span class="cv-mnum">3</span>SD</div>' +
            '</div>' +
            '<div class="cv-keys cv-keys-fn">' + fnHTML + '<div class="cv-paren-bracket" aria-hidden="true"><i></i><b>6</b><i></i></div></div>' +
            '<div class="cv-keys cv-keys-num">' + numHTML + '</div>' +
          '</div>' +
          '<div class="cv-grain"></div>' +
        '</div>' +
      '</div></div>';

    this.fitEl = this.host.querySelector('.calc-fit');
    this.root = this.host.querySelector('.casio570');
    this.root.style.width = Casio570CView.DESIGN.w + 'px';
    this.root.style.height = Casio570CView.DESIGN.h + 'px';
    this.indEl = this.root.querySelector('.cv-indicators');
    this.digitsEl = this.root.querySelector('.cv-digits');
    this.signEl = this.root.querySelector('.cv-sign');
    this.expEl = this.root.querySelector('.cv-exp');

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

  Casio570CView.prototype.press = function (key, opts) {
    opts = opts || {};
    this.engine.press(key);
    this.render();
    if (!opts.silent) {
      if (this.opts.playClick) this.opts.playClick('casio570');
      C.flashButton(this.keys[key], 110);
    }
    if (this.opts.onChange) this.opts.onChange(this);
  };

  Casio570CView.prototype.reset = function () {
    this.engine.reset();
    this.render();
    if (this.opts.onChange) this.opts.onChange(this);
  };

  Casio570CView.prototype.makeCell = function (cell) {
    var el = document.createElement('span');
    var ch = cell.ch;
    if (ch === '\u231f') {
      el.className = 'cv-cell cv-cell-sep';
      el.innerHTML = '<i></i>';
      return el;
    }
    if (ch === '\u00b0' || ch === '\u2032' || ch === '\u2033') {
      el.className = 'cv-cell cv-cell-sym';
      el.textContent = ch;
      return el;
    }
    el.className = 'cv-cell';
    var svg = C.segDigitSVG('cv-digit');
    if (/[0-9A-Fa-f.\-]/.test(ch)) {
      var mapCh = ch;
      if (mapCh === 'A') mapCh = 'A';
      else if (mapCh === 'B') mapCh = 'b';
      else if (mapCh === 'D') mapCh = 'd';
      C.setSegDigit(svg, mapCh, true);
    } else if (ch === '-') {
      C.setSegDigit(svg, '-', true);
    } else {
      C.setSegDigit(svg, '8', false);
    }
    el.appendChild(svg);
    if (cell.dot) {
      var dot = C.segDotSVG('cv-dot');
      var circle = dot.querySelector('circle');
      if (circle) circle.classList.add('on');
      el.appendChild(dot);
    }
    return el;
  };

  Casio570CView.prototype.render = function () {
    var d = this.engine.getDisplay();
    this.root.classList.toggle('is-off', !d.on);
    if (!d.on) {
      this.indEl.innerHTML = '';
      this.digitsEl.innerHTML = '';
      this.signEl.innerHTML = '';
      this.expEl.innerHTML = '';
      this.root.setAttribute('aria-label', 'Casio fx-570C display off');
      return;
    }
    var ind = d.indicators || {};
    var html = '';
    function item(txt, cls) {
      html += '<span class="cv-ind' + (cls ? ' ' + cls : '') + '">' + txt + '</span>';
    }
    if (ind.shift) item('S', 'cv-ind-box');
    if (ind.modePending) item('M', 'cv-ind-box');
    if (ind.error) item(ind.error, 'cv-ind-box cv-ind-err');
    if (ind.m) item('M');
    if (ind.k) item('K');
    if (ind.hyp) item('hyp');
    if (ind.baseN) item('BASE-N');
    if (ind.sd) item('SD');
    if (ind.lr) item('LR');
    if (ind.angle) item(ind.angle, 'cv-ind-box cv-ind-angle');
    if (ind.fix) item('FIX');
    if (ind.sci) item('SCI');
    this.indEl.innerHTML = html;

    this.signEl.innerHTML = '';
    var minus = C.segMinusSVG('cv-minus');
    C.setSegMinus(minus, !!d.neg);
    this.signEl.appendChild(minus);

    this.digitsEl.innerHTML = '';
    var cells = d.cells || [];
    for (var i = 0; i < cells.length; i++) {
      this.digitsEl.appendChild(this.makeCell(cells[i]));
    }

    this.expEl.innerHTML = '';
    if (d.suffix) {
      var suf = document.createElement('span');
      suf.className = 'cv-basis';
      suf.textContent = d.suffix;
      this.expEl.appendChild(suf);
    } else {
      var sign = document.createElement('span');
      sign.className = 'cv-cell cv-exp-sign';
      var sm = C.segMinusSVG('cv-minus');
      C.setSegMinus(sm, !!(d.exp && d.exp.shown && d.exp.sign === '-'));
      sign.appendChild(sm);
      this.expEl.appendChild(sign);
      for (var e = 0; e < 2; e++) {
        var cell = document.createElement('span');
        cell.className = 'cv-cell cv-cell-exp';
        var esvg = C.segDigitSVG('cv-digit');
        if (d.exp && d.exp.shown) {
          C.setSegDigit(esvg, d.exp.digits.charAt(e) || ' ', true);
        } else {
          C.setSegDigit(esvg, '8', false);
        }
        cell.appendChild(esvg);
        this.expEl.appendChild(cell);
      }
    }
    this.root.setAttribute('aria-label', 'Casio fx-570C display: ' + d.summary);
  };

  Casio570CView.prototype.getSummary = function () {
    var d = this.engine.getDisplay();
    if (!d.on) return 'Display off';
    if (d.error) return 'Error: ' + (d.errorMsg || d.error);
    var mode = this.engine.mode;
    var angleName = this.engine.angle === 'DEG' ? 'degrees' : this.engine.angle === 'RAD' ? 'radians' : 'grads';
    var s;
    if (mode === 'BASE-N') {
      s = 'BASE-N mode (' + this.engine.base + '). Display ' + d.summary;
    } else {
      s = mode + ' mode, ' + angleName + '. Display ' + d.summary;
    }
    if (this.engine.shift) s += ', SHIFT armed';
    if (this.engine.hyp) s += ', hyperbolic armed';
    return s;
  };

  Casio570CView.prototype.fit = function (w, h) {
    C.fitCalculator(this.fitEl, this.root, Casio570CView.DESIGN.w, Casio570CView.DESIGN.h, w, h);
  };

  Casio570CView.prototype.keyboardMap = function (ev) {
    var k = ev.key;
    if (/^[0-9]$/.test(k)) return k;
    if (k === '.') return 'dot';
    if (k === '+') return 'add';
    if (k === '-') return 'sub';
    if (k === '*') return 'mul';
    if (k === '/') return 'div';
    if (k === 'Enter' || k === '=') return 'equals';
    if (k === 'Backspace') return 'back';
    if (k === 'Escape') return 'ac';
    if (k === 'Delete') return 'c';
    if (k === '(') return 'lparen';
    if (k === ')') return 'rparen';
    if (k === '^') return 'pow';
    if (k === 's' || k === 'S') return 'sin';
    if (k === 'c' || k === 'C') return 'cos';
    if (k === 't' || k === 'T') return 'tan';
    if (k === 'l' || k === 'L') return 'log';
    if (k === 'n' || k === 'N') return 'ln';
    if (k === 'r' || k === 'R') return 'sqrt';
    if (k === 'q' || k === 'Q') return 'sq';
    if (k === 'i' || k === 'I') return 'recip';
    if (k === 'h' || k === 'H') return 'hyp';
    if (k === 'f' || k === 'F') return 'frac';
    if (k === 'd' || k === 'D') return 'dms';
    if (k === 'e' || k === 'E') return 'exp';
    if (k === 'm' || k === 'M') return 'mode';
    if (k === 'k' || k === 'K') return 'kout';
    if (k === 'p' || k === 'P') return 'mplus';
    return null;
  };

  root.QalqViews.Casio570CView = Casio570CView;
})(typeof globalThis !== 'undefined' ? globalThis : this);
