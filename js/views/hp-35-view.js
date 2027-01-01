/* Hewlett-Packard HP-35 (1972) - photorealistic DOM view. */
(function (root) {
  'use strict';
  var C = root.QalqViews.common;

  var WORDMARK =
    '<svg class="hp-wordmark-svg" viewBox="0 0 1260 64" preserveAspectRatio="none" role="img" aria-label="Hewlett-Packard">' +
      '<g fill="none" stroke="currentColor" stroke-width="5.0" stroke-linecap="square" stroke-linejoin="miter">' +
        '<g transform="translate(0 0)"><path d="M0 10V54 M30 10V54 M0 32H30"/></g>' +
        '<g transform="translate(90 0)"><path d="M26 10H0V54H26 M0 32H22"/></g>' +
        '<g transform="translate(170 0)"><path d="M0 10L11 54L25 20L39 54L50 10"/></g>' +
        '<g transform="translate(288 0)"><path d="M0 10V54H24"/></g>' +
        '<g transform="translate(360 0)"><path d="M26 10H0V54H26 M0 32H22"/></g>' +
        '<g transform="translate(440 0)"><path d="M0 10H32 M16 10V54"/></g>' +
        '<g transform="translate(520 0)"><path d="M0 10H32 M16 10V54"/></g>' +
        '<circle cx="610" cy="32" r="5.2" fill="currentColor" stroke="none"/>' +
        '<g transform="translate(660 0)"><path d="M0 54V10H19C31 10 36 16 36 24C36 32 31 38 19 38H0"/></g>' +
        '<g transform="translate(750 0)"><path d="M0 54L17 10L34 54 M7 38H27"/></g>' +
        '<g transform="translate(850 0)"><path d="M30 18C25 11 18 9 12 12C4 17 0 24 0 32C0 43 6 51 15 54C22 55 27 52 30 47"/></g>' +
        '<g transform="translate(940 0)"><path d="M0 10V54 M28 10L0 34 M11 24L29 54"/></g>' +
        '<g transform="translate(1030 0)"><path d="M0 54L17 10L34 54 M7 38H27"/></g>' +
        '<g transform="translate(1120 0)"><path d="M0 54V10H19C31 10 36 16 36 24C36 32 31 38 19 38H0 M17 38L36 54"/></g>' +
        '<g transform="translate(1200 0)"><path d="M0 10V54H14C30 54 40 44 40 32C40 20 30 10 14 10Z"/></g>' +
      '</g>' +
    '</svg>';

  var HP_LOGO =
    '<svg class="hp-logo-svg" viewBox="0 0 140 46" role="img" aria-label="hp">' +
      '<rect x="2.5" y="2.5" width="135" height="41" rx="3.5" fill="#3a3938" stroke="#efede5" stroke-width="4.5"/>' +
      '<path d="M68 5H131a3 3 0 0 1 3 3v30a3 3 0 0 1-3 3H47Z" fill="#2b7fae"/>' +
      '<ellipse cx="70" cy="23" rx="38" ry="18.5" fill="#efede6"/>' +
      '<g fill="none" stroke="#151617" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M49 37L61 9 M53 27C57 19 68 18 72 24L68 37"/>' +
        '<path d="M88 18L77 44 M79 26C85 19 95 22 93 28C91 35 82 35 77 31"/>' +
      '</g>' +
    '</svg>';

  var OP_SUB = '<svg class="hp-op-icon" viewBox="0 0 40 40" aria-hidden="true"><path d="M4 20H36"/></svg>';
  var OP_ADD = '<svg class="hp-op-icon" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4V36M4 20H36"/></svg>';
  var OP_MUL = '<svg class="hp-op-icon" viewBox="0 0 40 40" aria-hidden="true"><path d="M7 7L33 33M33 7L7 33"/></svg>';
  var OP_DIV = '<svg class="hp-op-icon" viewBox="0 0 40 40" aria-hidden="true"><path d="M4 20H36"/><circle cx="20" cy="8.5" r="3.4"/><circle cx="20" cy="31.5" r="3.4"/></svg>';
  var KEY_DOT = '<svg class="hp-dot-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.2" fill="currentColor"/></svg>';

  // Heavier seven-segment geometry for the HP-35's larger, rounder LED digits.
  var HP_SEGMENTS = {
    a: '10,2 46,2 39,11 17,11',
    b: '51,8 51,47 40,40 40,15',
    c: '51,53 51,92 40,85 40,60',
    d: '10,98 46,98 39,89 17,89',
    e: '5,53 16,60 16,85 5,92',
    f: '5,8 16,15 16,40 5,47',
    g: '10,50 18,41 38,41 46,50 38,59 18,59'
  };
  var HP_SEG_ORDER = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

  function hpSegDigitSVG() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 56 100');
    svg.setAttribute('class', 'seg7 hp-seg');
    svg.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < HP_SEG_ORDER.length; i++) {
      var k = HP_SEG_ORDER[i];
      var poly = document.createElementNS(ns, 'polygon');
      poly.setAttribute('points', HP_SEGMENTS[k]);
      poly.setAttribute('data-seg', k);
      poly.setAttribute('class', 'seg seg-' + k);
      svg.appendChild(poly);
    }
    return svg;
  }

  function HP35View(host, opts) {
    this.host = host;
    this.opts = opts || {};
    this.engine = new root.QalqEngines.HP35();
    this.keys = {};
    this.cells = [];
    this.enterTimer = null;
    this.mount();
  }

  HP35View.DESIGN = { w: 560, h: 1050 };

  HP35View.prototype.fnCell = function (key, legend, variant, aria) {
    var cls = variant === 'blue' ? 'hp-key hp-key-fn hp-key-blue' : 'hp-key hp-key-fn hp-key-black';
    return '<div class="hp-fn-cell">' +
      '<div class="hp-legend" aria-hidden="true">' + legend + '</div>' +
      '<button class="' + cls + '" type="button" data-key="' + key + '" aria-label="' + C.esc(aria) + '">' +
        '<span class="hp-keycap"><span class="hp-klab"></span></span>' +
      '</button>' +
      '</div>';
  };

  HP35View.prototype.numButton = function (key, label, variant, aria) {
    var cls = variant === 'blue' ? 'hp-key hp-key-blue hp-key-op' : 'hp-key hp-key-ivory';
    return '<button class="' + cls + '" type="button" data-key="' + key + '" aria-label="' + C.esc(aria) + '">' +
      '<span class="hp-keycap"><span class="hp-klab">' + label + '</span></span>' +
      '</button>';
  };

  HP35View.prototype.mount = function () {
    var fnRow1 =
      this.fnCell('pow', '<i>x</i><sup><i>y</i></sup>', 'black', 'Power; y to the x') +
      this.fnCell('log', 'log', 'black', 'Common logarithm') +
      this.fnCell('ln', 'ln', 'black', 'Natural logarithm') +
      this.fnCell('exp', '<i>e</i><sup><i>x</i></sup>', 'black', 'Exponential; e to the x') +
      this.fnCell('clr', 'CLR', 'blue', 'Clear all registers');
    var fnRow2 =
      this.fnCell('sqrt', '&radic;<i>x</i>', 'black', 'Square root') +
      this.fnCell('arc', 'arc', 'black', 'Arc prefix for inverse trigonometric functions') +
      this.fnCell('sin', 'sin', 'black', 'Sine') +
      this.fnCell('cos', 'cos', 'black', 'Cosine') +
      this.fnCell('tan', 'tan', 'black', 'Tangent');
    var fnRow3 =
      this.fnCell('recip', '1/<i>x</i>', 'black', 'Reciprocal') +
      this.fnCell('xy', '<i>x</i>&#8644;<i>y</i>', 'black', 'Exchange X and Y') +
      this.fnCell('roll', '<i>R</i>&#8595;', 'black', 'Roll stack down') +
      this.fnCell('sto', 'STO', 'black', 'Store in memory') +
      this.fnCell('rcl', 'RCL', 'black', 'Recall from memory');
    var fnRow4 =
      '<div class="hp-fn-cell hp-enter-cell"><div class="hp-legend" aria-hidden="true"></div>' +
        '<button class="hp-key hp-key-blue hp-key-enter" type="button" data-key="enter" aria-label="Enter; push X onto the stack">' +
          '<span class="hp-keycap"><span class="hp-klab">ENTER<svg class="hp-enter-arrow" viewBox="0 0 18 20" aria-hidden="true"><path d="M9 19V2M2.5 8.5L9 2l6.5 6.5"/></svg></span></span>' +
        '</button></div>' +
      this.fnCell('chs', 'CHS', 'blue', 'Change sign') +
      this.fnCell('eex', 'EEX', 'blue', 'Enter exponent') +
      this.fnCell('clx', 'CLX', 'blue', 'Clear X');

    this.host.innerHTML = '' +
      '<div class="calc-fit"><div class="calc hp35" data-power="on">' +
        '<div class="hp-case">' +
          '<div class="hp-deck">' +
          '<div class="hp-display-bay">' +
            '<div class="hp-display-bezel">' +
              '<div class="hp-display">' +
                '<div class="hp-cells" aria-hidden="true"></div>' +
                '<div class="hp-glass-glow"></div>' +
                '<div class="hp-glass-glare"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="hp-trim"></div>' +
          '<div class="hp-face">' +
            '<div class="hp-panel" aria-hidden="true"></div>' +
            '<div class="hp-switch-row">' +
              '<span class="hp-switch-label">OFF</span>' +
              '<button class="hp-switch" type="button" data-key="power" aria-label="On/off switch"><span></span></button>' +
              '<span class="hp-switch-label">ON</span>' +
              '<span class="hp-red-dot" aria-hidden="true"></span>' +
            '</div>' +
            '<div class="hp-fn-grid hp-row1">' + fnRow1 + '</div>' +
            '<div class="hp-fn-grid hp-row2">' + fnRow2 + '</div>' +
            '<div class="hp-fn-grid hp-row3">' + fnRow3 + '</div>' +
            '<div class="hp-fn-grid hp-row4">' + fnRow4 + '</div>' +
            '<div class="hp-num-row hp-num-row1">' +
              this.numButton('sub', OP_SUB, 'blue', 'Subtract') +
              this.numButton('7', '7', 'ivory', '7') +
              this.numButton('8', '8', 'ivory', '8') +
              this.numButton('9', '9', 'ivory', '9') +
            '</div>' +
            '<div class="hp-num-row hp-num-row2">' +
              this.numButton('add', OP_ADD, 'blue', 'Add') +
              this.numButton('4', '4', 'ivory', '4') +
              this.numButton('5', '5', 'ivory', '5') +
              this.numButton('6', '6', 'ivory', '6') +
            '</div>' +
            '<div class="hp-num-row hp-num-row3">' +
              this.numButton('mul', OP_MUL, 'blue', 'Multiply') +
              this.numButton('1', '1', 'ivory', '1') +
              this.numButton('2', '2', 'ivory', '2') +
              this.numButton('3', '3', 'ivory', '3') +
            '</div>' +
            '<div class="hp-num-row hp-num-row4">' +
              this.numButton('div', OP_DIV, 'blue', 'Divide') +
              this.numButton('0', '0', 'ivory', '0') +
              this.numButton('dot', KEY_DOT, 'ivory', 'Decimal point') +
              this.numButton('pi', '&pi;', 'ivory', 'Pi') +
            '</div>' +
            '<div class="hp-fascia">' +
              '<div class="hp-footer">' +
                HP_LOGO + WORDMARK +
              '</div>' +
            '</div>' +
            '<div class="hp-face-grain" aria-hidden="true"></div>' +
            '<svg class="hp-frame-detail" viewBox="0 0 480 880" aria-hidden="true">' +
              '<defs>' +
                '<linearGradient id="hp-frame-shine" x1="0" y1="0" x2="1" y2="1">' +
                  '<stop offset="0" stop-color="#fffdf3" stop-opacity=".85"/>' +
                  '<stop offset=".36" stop-color="#d6d0c1" stop-opacity=".36"/>' +
                  '<stop offset=".66" stop-color="#403c35" stop-opacity=".6"/>' +
                  '<stop offset="1" stop-color="#fffdf2" stop-opacity=".8"/>' +
                '</linearGradient>' +
              '</defs>' +
              '<path d="M 24 0 L 456 0 C 464 0 469 5 470 14 Q 472 90 473 204 Q 479 430 480 690 L 480 835 C 480 855 478 874 472 880 L 8 880 C 2 874 0 855 0 835 L 0 690 Q 1 430 7 204 Q 8 90 10 14 C 11 5 16 0 24 0 Z" fill="none" stroke="#11100d" stroke-width="2.6" opacity=".72"/>' +
              '<path d="M 24 0 L 456 0 C 464 0 469 5 470 14 Q 472 90 473 204 Q 479 430 480 690 L 480 835 C 480 855 478 874 472 880 L 8 880 C 2 874 0 855 0 835 L 0 690 Q 1 430 7 204 Q 8 90 10 14 C 11 5 16 0 24 0 Z" fill="none" stroke="url(#hp-frame-shine)" stroke-width="1.3" opacity=".62" transform="translate(1.1 1.2)"/>' +
              '<path d="M 32 7 L 448 7 C 454 7 457 10 458 17 Q 462 100 464 205 Q 470 430 472 690 L 473 839 L 7 839 L 8 690 Q 10 430 16 205 Q 18 100 22 17 C 23 10 26 7 32 7 Z" fill="none" stroke="#0a0908" stroke-width="2.2" opacity=".8"/>' +
              '<path d="M 32 7 L 448 7 C 454 7 457 10 458 17 Q 462 100 464 205 Q 470 430 472 690 L 473 839 L 7 839 L 8 690 Q 10 430 16 205 Q 18 100 22 17 C 23 10 26 7 32 7 Z" fill="none" stroke="#f6efdc" stroke-width=".9" opacity=".32" transform="translate(0 1.4)"/>' +
              '<path d="M 7 839 L 473 839 C 473 853 471 865 463 869 L 17 869 C 9 865 7 853 7 839 Z" fill="none" stroke="#0c0b09" stroke-width="2" opacity=".72"/>' +
            '</svg>' +
          '</div>' +
          '</div>' +
          '<div class="hp-front-wall" aria-hidden="true"></div>' +
          '<div class="hp-case-grain" aria-hidden="true"></div>' +
        '</div>' +
      '</div></div>';

    this.fitEl = this.host.querySelector('.calc-fit');
    this.root = this.host.querySelector('.hp35');
    this.root.style.width = HP35View.DESIGN.w + 'px';
    this.root.style.height = HP35View.DESIGN.h + 'px';
    this.displayEl = this.root.querySelector('.hp-display');
    this.cellsEl = this.root.querySelector('.hp-cells');

    var self = this;
    for (var i = 0; i < 15; i++) {
      var slot = document.createElement('span');
      slot.className = 'hp-cell is-blank';
      var svg = hpSegDigitSVG();
      var dot = document.createElement('i');
      dot.className = 'hp-dot-led';
      slot.appendChild(svg);
      slot.appendChild(dot);
      this.cellsEl.appendChild(slot);
      this.cells.push({ slot: slot, svg: svg, dot: dot });
    }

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

  HP35View.prototype.press = function (key, opts) {
    opts = opts || {};
    var wasOn = this.engine.power;
    this.engine.press(key);
    this.render();
    if (!opts.silent) {
      if (this.opts.playClick) this.opts.playClick(key === 'power' ? 'switch' : 'hp');
      C.flashButton(this.keys[key], key === 'power' ? 220 : 110);
    }
    if (key === 'enter' && this.engine.power && wasOn) {
      clearTimeout(this.enterTimer);
      this.displayEl.classList.add('is-enter-blink');
      var self = this;
      this.enterTimer = setTimeout(function () {
        if (self.displayEl) self.displayEl.classList.remove('is-enter-blink');
      }, 120);
    }
    if (this.opts.onChange) this.opts.onChange(this);
  };

  HP35View.prototype.reset = function () {
    this.engine.reset();
    this.render();
    if (this.opts.onChange) this.opts.onChange(this);
  };

  HP35View.prototype.render = function () {
    var d = this.engine.getDisplay();
    this.root.classList.toggle('is-off', !d.on);
    this.root.classList.toggle('is-error', !!d.error);
    this.root.setAttribute('data-power', d.on ? 'on' : 'off');
    for (var i = 0; i < this.cells.length; i++) {
      var cell = this.cells[i];
      var ch = d.cells[i] || ' ';
      if (!d.on || ch === ' ') {
        C.setSegDigit(cell.svg, ' ', false);
        cell.slot.className = 'hp-cell is-blank';
        cell.dot.classList.remove('on');
      } else if (ch === '.') {
        C.setSegDigit(cell.svg, ' ', false);
        cell.slot.className = 'hp-cell is-dot';
        cell.dot.classList.add('on');
      } else {
        C.setSegDigit(cell.svg, ch, true);
        cell.slot.className = 'hp-cell';
        cell.dot.classList.remove('on');
      }
    }
    this.root.setAttribute('aria-label', 'HP-35 calculator display: ' + (d.on ? d.summary : 'off'));
  };

  HP35View.prototype.getSummary = function () {
    var d = this.engine.getDisplay();
    if (!d.on) return 'Calculator is switched off';
    if (d.error) return 'Error \u2014 blinking zero. Press CLX to clear.';
    var text = 'Display ' + d.summary;
    if (d.arc) text += '. Arc armed: choose sin, cos or tan for the inverse function.';
    return text;
  };

  HP35View.prototype.fit = function (w, h) {
    C.fitCalculator(this.fitEl, this.root, HP35View.DESIGN.w, HP35View.DESIGN.h, w, h);
  };

  HP35View.prototype.keyboardMap = function (ev) {
    var k = ev.key;
    if (/^[0-9]$/.test(k)) return k;
    if (k === '.') return 'dot';
    if (k === '+') return 'add';
    if (k === '-') return 'sub';
    if (k === '*') return 'mul';
    if (k === '/') return 'div';
    if (k === 'Enter') return 'enter';
    if (k === 'Backspace' || k === 'Delete') return 'clx';
    if (k === 'Escape') return 'clr';
    if (k === '^') return 'pow';
    var lower = k.length === 1 ? k.toLowerCase() : k;
    switch (lower) {
      case 's': return 'sin';
      case 'c': return 'cos';
      case 't': return 'tan';
      case 'a': return 'arc';
      case 'l': return 'log';
      case 'n': return 'ln';
      case 'q': return 'sqrt';
      case 'i': return 'recip';
      case 'h': return 'chs';
      case 'e': return 'eex';
      case 'x': return 'exp';
      case 'p': return 'pi';
      case 'b': return 'xy';
      case 'd': return 'roll';
      case 'm': return 'sto';
      case 'k': return 'rcl';
      case 'w': return 'power';
      default: return null;
    }
  };

  root.QalqViews.HP35View = HP35View;
})(typeof globalThis !== 'undefined' ? globalThis : this);
