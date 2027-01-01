/* Texas Instruments TI-51-III (1977) - photorealistic DOM view.
 *
 * European sibling of the TI-55: forty keys in eight rows, grey-taupe
 * function keys, ivory digits, gold arithmetic keys, red 8+2 LED display,
 * slide power switch on the raised display module and gold Compute/Program
 * brackets on the keypad panel.
 */
(function (root) {
  'use strict';
  var C = root.QalqViews.common;

  var X = '<i class="ti-x">x</i>';
  var Y = '<i class="ti-y">y</i>';

  var KEYS = [
    /* row 1 */
    { k: 'second', l: '2nd', c: 'fn', leg: '', a: 'Second function' },
    { k: 'sin', l: 'sin', c: 'fn', leg: 'sinh', a: 'Sine; second: hyperbolic sine' },
    { k: 'cos', l: 'cos', c: 'fn', leg: 'cosh', a: 'Cosine; second: hyperbolic cosine' },
    { k: 'tan', l: 'tan', c: 'fn', leg: 'tanh', a: 'Tangent; second: hyperbolic tangent' },
    { k: 'clr', l: 'CLR', c: 'fn', leg: 'CA', lc: 'green', a: 'Clear; second: clear all' },
    /* row 2 */
    { k: 'inv', l: 'INV', c: 'fn', leg: '', a: 'Inverse' },
    { k: 'pct', l: '%', c: 'fn', leg: '&Delta;%', a: 'Percentage; second: percentage change' },
    { k: 'lnx', l: 'ln' + X, c: 'fn', leg: 'log', a: 'Natural logarithm; second: common logarithm' },
    { k: 'ex', l: 'e<sup>' + X + '</sup>', c: 'fn', leg: '10<sup>' + X + '</sup>', a: 'e to the x; second: 10 to the x' },
    { k: 'root', l: '<i class="ti-x">x</i>&radic;<i class="ti-y">y</i>', c: 'fn', leg: X + '!', a: 'x-th root of y; second: factorial' },
    /* row 3 */
    { k: 'xy', l: '<i class="ti-x">x</i>&#8644;<i class="ti-y">y</i>', c: 'fn', leg: 'P&rarr;R', lc: 'cyan', a: 'Exchange x and y; second: polar to rectangular' },
    { k: 'x2', l: X + '<sup>2</sup>', c: 'fn', leg: 'Mean', a: 'Square; second: mean' },
    { k: 'sqrt', l: '&radic;' + X, c: 'fn', leg: 'S. Dev', a: 'Square root; second: sample standard deviation' },
    { k: 'recip', l: '1/' + X, c: 'fn', leg: 'Var', a: 'Reciprocal; second: variance' },
    { k: 'pow', l: Y + '<sup>' + X + '</sup>', c: 'fn', leg: 'Corr', a: 'Power; second: correlation coefficient' },
    /* row 4 */
    { k: 'splus', l: '&Sigma;+', c: 'fn', leg: '&Sigma;&minus;', a: 'Sum statistics; second: remove last data point' },
    { k: 'ee', l: 'EE', c: 'fn', leg: 'Eng', a: 'Enter exponent; second: engineering notation' },
    { k: 'lparen', l: '(', c: 'fn', leg: 'Const', a: 'Open parenthesis; second: constant' },
    { k: 'rparen', l: ')', c: 'fn', leg: '&pi;', a: 'Close parenthesis; second: pi' },
    { k: 'div', l: '&divide;', c: 'op', leg: 'Slope', a: 'Divide; second: regression slope' },
    /* row 5 */
    { k: 'sto', l: 'STO', c: 'fn', leg: 'Fix', a: 'Store; second: fix decimal places' },
    { k: '7', l: '7', c: 'num', leg: 'Deg', a: '7; second: degrees' },
    { k: '8', l: '8', c: 'num', leg: 'Rad', a: '8; second: radians' },
    { k: '9', l: '9', c: 'num', leg: 'Grad', a: '9; second: grads' },
    { k: 'mul', l: '&times;', c: 'op', leg: 'Intcp', a: 'Multiply; second: regression intercept' },
    /* row 6 */
    { k: 'rcl', l: 'RCL', c: 'fn', leg: 'Exc', a: 'Recall; second: exchange display and memory' },
    { k: '4', l: '4', c: 'num', leg: 'in&middot;mm', lc: 'cyan', a: '4; second: inches and millimetres' },
    { k: '5', l: '5', c: 'num', leg: 'gal&middot;l', lc: 'cyan', a: '5; second: US gallons and litres' },
    { k: '6', l: '6', c: 'num', leg: 'lb&middot;kg', lc: 'cyan', a: '6; second: pounds and kilograms' },
    { k: 'sub', l: '&minus;', c: 'op', leg: '<i class="ti-x">x</i>&prime;', a: 'Subtract; second: estimate x from y' },
    /* row 7 */
    { k: 'sum', l: 'SUM', c: 'fn', leg: 'Prod', a: 'Sum into memory; second: product into memory' },
    { k: '1', l: '1', c: 'num', leg: '&deg;F&middot;&deg;C', lc: 'cyan', a: '1; second: Fahrenheit and Celsius' },
    { k: '2', l: '2', c: 'num', leg: 'D&middot;R', lc: 'cyan', a: '2; second: degrees and radians' },
    { k: '3', l: '3', c: 'num', leg: 'G&middot;R', lc: 'cyan', a: '3; second: grads and radians' },
    { k: 'add', l: '+', c: 'op', leg: '<i class="ti-y">y</i>&prime;', a: 'Add; second: estimate y from x' },
    /* row 8 */
    { k: 'ce', l: 'CE', c: 'fn', leg: 'R/S', a: 'Clear entry; second: run or stop program' },
    { k: '0', l: '0', c: 'num', leg: 'Rst', a: '0; second: reset program to step 00' },
    { k: 'dot', l: '&middot;', c: 'num', leg: 'Lrn', a: 'Decimal point; second: learn program' },
    { k: 'chs', l: '+/&minus;', c: 'num', leg: 'Sst', a: 'Change sign; second: single step' },
    { k: 'equals', l: '=', c: 'op', leg: 'DMS&middot;DD', lc: 'cyan', a: 'Equals; second: degrees, minutes, seconds and decimal degrees' }
  ];

  var SEG_MAP = {
    '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
    '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg'
  };

  function TIView(host, opts) {
    this.host = host;
    this.opts = opts || {};
    this.engine = new root.QalqEngines.TI51III();
    this.keys = {};
    this.slots = [];
    this.mount();
  }
  TIView.DESIGN = { w: 560, h: 1045 };

  TIView.prototype.keyHTML = function (k) {
    var legCls = 'ti-leg' + (k.lc ? ' ti-leg-' + k.lc : '');
    return '<div class="ti-kw">' +
      '<div class="' + legCls + '">' + (k.leg || '') + '</div>' +
      '<button class="ti-key ti-key-' + k.c + '" type="button" data-key="' + k.k + '" aria-label="' + C.esc(k.a) + '"><span class="ti-klab">' + k.l + '</span></button>' +
      '</div>';
  };

  TIView.prototype.mount = function () {
    var keypadHTML = '';
    for (var i = 0; i < KEYS.length; i++) keypadHTML += this.keyHTML(KEYS[i]);
    this.host.innerHTML = '' +
      '<div class="calc-fit"><div class="calc ti-51iii">' +
        '<div class="ti-body">' +
          '<div class="ti-shell"></div>' +
          '<div class="ti-module">' +
            '<div class="ti-frame">' +
              '<div class="ti-led">' +
                '<div class="ti-cells" aria-hidden="true"></div>' +
                '<div class="ti-led-bloom" aria-hidden="true"></div>' +
                '<div class="ti-led-glare" aria-hidden="true"></div>' +
              '</div>' +
              '<div class="ti-strip">' +
                '<div class="ti-brand">' +
                  '<svg class="ti-logo" viewBox="0 0 46 40" aria-hidden="true"><path d="M9 3 H18 V11 L27 10 L33 11 L38 12 L42 15 L44 21 L45 25 L43 29 L39 32 L34 34 L30 36 L28 39 L25 37 L21 36 L16 35 L12 33 L8 30 L5 28 L3 24 L6 20 L8 16 Z"/><g fill="none" stroke="#4a3f45" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="25.5,14.5 22.5,26 23.2,27.8 25.2,28.1"/><line x1="20.8" y1="18.3" x2="28.2" y2="17.2"/><line x1="31.2" y1="17.4" x2="29.4" y2="27"/></g><circle cx="31.8" cy="13.8" r="1.35" fill="#4a3f45"/></svg>' +
                  '<svg class="ti-wordmark" viewBox="0 0 495.5 36.0" role="img" aria-label="Texas Instruments"><path d="M22.86 2.92V32H14.31V2.92ZM32.75 2.75V4.84H4.42V2.75ZM32.75 4.71V10.6L32.33 10.55V10.26Q32.33 7.76 30.91 6.32Q29.49 4.88 26.95 4.84V4.71ZM32.75 2V3.21L27.66 2.75Q28.58 2.75 29.6 2.63Q30.62 2.5 31.5 2.33Q32.37 2.17 32.75 2ZM14.43 28.95V32H11.09V31.58Q11.09 31.58 11.36 31.58Q11.64 31.58 11.64 31.58Q12.72 31.58 13.49 30.81Q14.26 30.04 14.31 28.95ZM22.73 28.95H22.86Q22.9 30.04 23.67 30.81Q24.45 31.58 25.53 31.58Q25.53 31.58 25.8 31.58Q26.07 31.58 26.07 31.58V32H22.73ZM10.22 4.71V4.84Q7.67 4.88 6.25 6.32Q4.83 7.76 4.83 10.26V10.55L4.42 10.6V4.71ZM4.42 2Q4.83 2.17 5.69 2.33Q6.55 2.5 7.59 2.63Q8.63 2.75 9.51 2.75L4.42 3.21Z M50.24 11.55V32H44.25V11.55ZM57.83 30.51 59 32H50.15V30.51ZM56.87 21.19V22.65H50.15V21.19ZM58.41 11.55V13.04H50.15V11.55ZM60.2 25.22 59.09 32H52.78L53.83 30.51Q55.23 30.51 56.44 29.88Q57.66 29.25 58.56 28.07Q59.47 26.89 59.92 25.22ZM56.87 22.6V25.98H56.57V25.84Q56.57 24.46 55.68 23.57Q54.79 22.68 53.42 22.65V22.6ZM56.87 17.86V21.25H53.42V21.19Q54.79 21.16 55.7 20.26Q56.6 19.35 56.57 17.98V17.86ZM58.41 12.96V17.05H58.12V16.81Q58.12 15.06 57.13 14.05Q56.14 13.04 54.35 13.02V12.96ZM58.41 11.03V11.88L54.85 11.55Q55.49 11.55 56.21 11.47Q56.92 11.38 57.54 11.26Q58.15 11.15 58.41 11.03ZM44.34 29.87V32H42V31.71Q42 31.71 42.19 31.71Q42.38 31.71 42.38 31.71Q43.14 31.71 43.68 31.17Q44.22 30.63 44.25 29.87ZM44.34 13.69H44.25Q44.22 12.93 43.67 12.39Q43.13 11.85 42.38 11.85Q42.38 11.85 42.19 11.85Q42 11.85 42 11.85V11.55H44.34Z M76.31 11.55 89.69 31.97H82.68L69.36 11.55ZM73.33 29.9Q73.07 30.31 73.17 30.73Q73.27 31.15 73.62 31.43Q73.97 31.71 74.36 31.71Q74.36 31.71 74.55 31.71Q74.74 31.71 74.74 31.71V32H67.14V31.71H67.55Q68.48 31.71 69.21 31.18Q69.95 30.66 70.47 29.98ZM76.6 21.63 78.5 22.62 71.84 32H69.01ZM81.34 29.9 88.4 30.01Q88.84 30.69 89.64 31.2Q90.44 31.71 91.35 31.71H91.76V32H79.96V31.71Q79.96 31.71 80.15 31.71Q80.34 31.71 80.34 31.71Q80.94 31.71 81.33 31.12Q81.72 30.54 81.34 29.9ZM79.06 11.55V11.85Q79.06 11.85 78.88 11.85Q78.71 11.85 78.71 11.85Q78.3 11.85 77.97 12.12Q77.65 12.4 77.55 12.83Q77.45 13.25 77.71 13.66L70.68 13.57Q70.21 12.9 69.43 12.37Q68.66 11.85 67.73 11.85H67.32V11.55ZM88.58 11.55 81.39 22.27 80.08 20.4 85.75 11.55ZM90.57 11.55V11.85H90.16Q89.25 11.85 88.49 12.37Q87.73 12.9 87.24 13.57L84.4 13.66Q84.67 13.25 84.55 12.83Q84.43 12.4 84.11 12.12Q83.79 11.85 83.38 11.85Q83.38 11.85 83.21 11.85Q83.03 11.85 83.03 11.85L83 11.55Z M108.43 10.85 118.54 31.82H111.53L105.89 18.33ZM102.15 29.87Q101.89 30.45 102.04 30.86Q102.18 31.27 102.55 31.49Q102.91 31.71 103.26 31.71H103.53V32H97.01V31.71Q97.01 31.71 97.15 31.71Q97.28 31.71 97.28 31.71Q97.95 31.71 98.66 31.28Q99.38 30.86 99.85 29.87ZM108.43 10.85V15.41L101.25 31.91H98.88L106.51 15.21Q106.65 14.94 106.9 14.37Q107.15 13.8 107.43 13.13Q107.7 12.46 107.92 11.85Q108.14 11.23 108.17 10.85ZM110.83 25.69V27.15H102.56V25.69ZM110.68 29.87H117.58Q118.07 30.86 118.77 31.28Q119.47 31.71 120.15 31.71Q120.15 31.71 120.26 31.71Q120.38 31.71 120.38 31.71V32H109.31V31.71H109.57Q110.16 31.71 110.61 31.23Q111.06 30.74 110.68 29.87Z M135.3 11.15Q135.94 11.15 137.02 11.2Q138.1 11.26 139.27 11.37Q140.44 11.47 141.32 11.57Q142.19 11.67 142.45 11.79L141.87 16.2H141.58Q141.58 14.59 140.34 13.6Q139.1 12.61 136.93 12.61Q135.15 12.61 134.1 13.29Q133.05 13.98 132.96 15.06Q132.87 16.11 133.68 16.7Q134.48 17.28 135.56 17.78L141.02 20.32Q142.66 21.05 143.59 22.45Q144.53 23.85 144.38 25.98Q144.18 29.11 141.77 30.76Q139.36 32.41 135.21 32.41Q133.52 32.41 132.14 32.15Q130.77 31.88 129.79 31.46Q128.81 31.04 128.29 30.51Q127.97 29.78 128.03 28.73Q128.08 27.68 128.42 26.64Q128.76 25.6 129.22 24.99H129.49Q129.4 26.51 130.13 27.88Q130.86 29.25 132.32 30.1Q133.78 30.95 135.82 30.95Q137.93 30.95 138.93 30.07Q139.94 29.2 139.94 28.09Q139.94 27.15 139.23 26.39Q138.51 25.63 136.85 24.87L132.09 22.65Q130.07 21.72 129.15 20.08Q128.23 18.45 128.49 16.37Q128.7 14.68 129.57 13.51Q130.45 12.34 131.9 11.74Q133.34 11.15 135.3 11.15ZM142.51 11.44 142.42 12.05H138.19V11.44Z M186.07 2.79V32H177.51V2.79ZM177.64 28.95V32H174.3V31.58Q174.3 31.58 174.57 31.58Q174.84 31.58 174.84 31.58Q175.93 31.58 176.7 30.81Q177.47 30.04 177.51 28.95ZM177.64 5.84H177.51Q177.47 4.75 176.7 3.98Q175.93 3.21 174.84 3.21Q174.84 3.21 174.57 3.21Q174.3 3.21 174.3 3.21V2.79H177.64ZM185.94 28.95H186.07Q186.11 30.04 186.88 30.81Q187.65 31.58 188.74 31.58Q188.74 31.58 188.99 31.58Q189.24 31.58 189.28 31.58V32H185.94ZM185.94 5.84V2.79H189.28V3.21Q189.24 3.21 188.99 3.21Q188.74 3.21 188.74 3.21Q187.65 3.21 186.88 3.98Q186.11 4.75 186.07 5.84Z M201.32 11.12 221.04 28.64 221.42 32.41 201.7 14.91ZM201.5 29.93V32H199.08V31.71Q199.08 31.71 199.34 31.71Q199.6 31.71 199.63 31.71Q200.36 31.71 200.89 31.18Q201.41 30.66 201.41 29.93ZM207.43 29.93Q207.43 30.66 207.95 31.18Q208.48 31.71 209.21 31.71Q209.24 31.71 209.5 31.71Q209.76 31.71 209.76 31.71V32H207.34V29.93ZM201.32 11.12 207.4 17.43 207.43 32H201.41V14.77Q201.41 13.04 201.22 12.08Q201.03 11.12 201.03 11.12ZM221.3 11.55V28.67Q221.3 29.87 221.4 30.71Q221.51 31.56 221.59 31.99Q221.68 32.41 221.68 32.41H221.42L215.31 25.63V11.55ZM223.64 11.55V11.85Q223.64 11.85 223.38 11.85Q223.11 11.85 223.11 11.85Q222.38 11.85 221.86 12.36Q221.33 12.87 221.3 13.63H221.21V11.55ZM212.95 11.55H215.37V13.63H215.31Q215.29 12.87 214.77 12.36Q214.26 11.85 213.5 11.85Q213.5 11.85 213.24 11.85Q212.98 11.85 212.95 11.85Z M240.31 11.15Q240.95 11.15 242.03 11.2Q243.11 11.26 244.28 11.37Q245.45 11.47 246.33 11.57Q247.2 11.67 247.47 11.79L246.88 16.2H246.59Q246.59 14.59 245.35 13.6Q244.11 12.61 241.95 12.61Q240.16 12.61 239.11 13.29Q238.06 13.98 237.97 15.06Q237.89 16.11 238.69 16.7Q239.49 17.28 240.57 17.78L246.03 20.32Q247.67 21.05 248.6 22.45Q249.54 23.85 249.39 25.98Q249.19 29.11 246.78 30.76Q244.37 32.41 240.22 32.41Q238.53 32.41 237.16 32.15Q235.78 31.88 234.8 31.46Q233.83 31.04 233.3 30.51Q232.98 29.78 233.04 28.73Q233.1 27.68 233.43 26.64Q233.77 25.6 234.23 24.99H234.5Q234.41 26.51 235.14 27.88Q235.87 29.25 237.33 30.1Q238.79 30.95 240.84 30.95Q242.94 30.95 243.95 30.07Q244.95 29.2 244.95 28.09Q244.95 27.15 244.24 26.39Q243.52 25.63 241.86 24.87L237.1 22.65Q235.08 21.72 234.16 20.08Q233.24 18.45 233.5 16.37Q233.71 14.68 234.58 13.51Q235.46 12.34 236.91 11.74Q238.35 11.15 240.31 11.15ZM247.52 11.44 247.44 12.05H243.2V11.44Z M271.26 11.64V32H265.28V11.64ZM278.18 11.53V12.99H258.35V11.53ZM278.18 12.9V17.02L277.89 16.99V16.78Q277.89 15.03 276.9 14.02Q275.91 13.02 274.13 12.99V12.9ZM278.18 11V11.85L274.62 11.53Q275.26 11.53 275.98 11.44Q276.7 11.35 277.31 11.23Q277.92 11.12 278.18 11ZM265.36 29.87V32H263.03V31.71Q263.03 31.71 263.22 31.71Q263.41 31.71 263.41 31.71Q264.17 31.71 264.71 31.17Q265.25 30.63 265.28 29.87ZM271.18 29.87H271.26Q271.29 30.63 271.83 31.17Q272.37 31.71 273.13 31.71Q273.13 31.71 273.32 31.71Q273.51 31.71 273.51 31.71V32H271.18ZM262.41 12.9V12.99Q260.63 13.02 259.64 14.02Q258.65 15.03 258.65 16.78V16.99L258.35 17.02V12.9ZM258.35 11Q258.65 11.12 259.24 11.23Q259.84 11.35 260.57 11.44Q261.3 11.53 261.92 11.53L258.35 11.85Z M294.86 11.55H298.39Q299.7 11.55 301.08 11.79Q302.45 12.02 303.59 12.62Q304.73 13.22 305.43 14.3Q306.13 15.38 306.13 17.08Q306.13 18.18 305.72 19.37Q305.31 20.55 304.3 21.44Q303.3 22.33 301.46 22.62Q302.68 22.97 303.59 23.82Q304.49 24.67 305.02 25.55Q305.08 25.63 305.31 26.04Q305.55 26.45 305.91 27.05Q306.28 27.65 306.68 28.29Q307.09 28.93 307.5 29.49Q308.17 30.39 308.67 30.86Q309.17 31.33 309.68 31.5Q310.19 31.68 310.89 31.71V32H307.24Q305.49 32 304 31.8Q302.51 31.59 301.33 30.89Q300.14 30.19 299.24 28.67Q298.92 28.14 298.71 27.62Q298.51 27.09 298.36 26.6Q298.21 26.1 298.11 25.65Q298.01 25.19 297.92 24.77Q297.84 24.35 297.72 23.97Q297.43 22.92 297.02 22.54Q296.61 22.16 296.2 22.01V21.72Q296.32 21.72 296.46 21.72Q296.61 21.72 296.67 21.72Q297.48 21.72 298.13 21.34Q298.77 20.96 299.21 20.17Q299.65 19.38 299.79 18.13Q299.82 17.89 299.85 17.62Q299.88 17.34 299.85 16.93Q299.73 14.77 298.78 13.92Q297.84 13.07 296.52 13.07Q296.37 13.07 296.14 13.07Q295.91 13.07 295.64 13.07Q295.38 13.07 295.15 13.07Q295.15 13.07 295.08 12.69Q295 12.31 294.93 11.93Q294.86 11.55 294.86 11.55ZM295.24 11.55V32H289.22V11.55ZM289.31 29.87V32H286.97V31.71Q287.03 31.71 287.17 31.71Q287.32 31.71 287.35 31.71Q288.11 31.71 288.65 31.17Q289.19 30.63 289.22 29.87ZM289.31 13.69H289.22Q289.19 12.93 288.65 12.39Q288.11 11.85 287.35 11.85Q287.32 11.85 287.17 11.85Q287.03 11.85 286.97 11.85V11.55H289.31ZM295.15 29.87H295.24Q295.24 30.63 295.79 31.17Q296.35 31.71 297.11 31.71Q297.16 31.71 297.29 31.71Q297.43 31.71 297.46 31.71V32H295.15Z M325.49 11.55V24.41Q325.49 26.45 326.13 27.91Q326.77 29.37 327.96 30.15Q329.14 30.92 330.8 30.92Q332.5 30.92 333.68 30.19Q334.86 29.46 335.51 28.09Q336.15 26.71 336.15 24.79V11.55H338.69V24.49Q338.69 26.95 337.67 28.73Q336.65 30.51 334.69 31.46Q332.73 32.41 329.93 32.41Q326.36 32.41 324.04 31.46Q321.72 30.51 320.61 28.74Q319.5 26.98 319.5 24.52V11.55ZM319.59 11.55V13.31H319.5Q319.5 12.66 319.05 12.26Q318.6 11.85 317.95 11.85Q317.95 11.85 317.72 11.85Q317.49 11.85 317.49 11.85V11.55ZM327.5 11.55V11.85Q327.5 11.85 327.27 11.85Q327.04 11.85 327.04 11.85Q326.39 11.85 325.94 12.26Q325.49 12.66 325.49 13.31H325.43V11.55ZM336.24 11.55V13.31H336.15Q336.15 12.66 335.7 12.26Q335.24 11.85 334.6 11.85Q334.6 11.85 334.37 11.85Q334.13 11.85 334.13 11.85V11.55ZM340.71 11.55V11.85Q340.71 11.85 340.47 11.85Q340.24 11.85 340.24 11.85Q339.6 11.85 339.14 12.26Q338.69 12.66 338.69 13.31H338.63V11.55Z M372.3 11.15 372.53 15.12 362.98 29.31Q362.98 29.31 362.66 29.84Q362.34 30.36 362.03 31.14Q361.73 31.91 361.76 32.7H361.49L359.86 29.69ZM351.3 29.87V32H348.06V31.71Q348.09 31.71 348.31 31.71Q348.53 31.71 348.53 31.71Q349.32 31.71 349.93 31.23Q350.54 30.74 350.66 29.87ZM352.88 30.34Q352.88 30.36 352.88 30.39Q352.88 30.42 352.88 30.48Q352.88 30.95 353.21 31.34Q353.55 31.74 354.02 31.74H354.48V32H352.67V30.34ZM353.23 11.15H353.49L354.81 14.86L352.67 32H350.37ZM353.49 11.15 363.77 25.19 361.49 32.7 352.62 20.43ZM372.56 11.15 375.51 32H369.26L367.86 21.34L372.3 11.15ZM374.58 29.87H375.22Q375.37 30.74 375.97 31.23Q376.57 31.71 377.35 31.71Q377.35 31.71 377.57 31.71Q377.79 31.71 377.82 31.71V32H374.58ZM369.06 30.34H369.26V32H367.45V31.74H367.92Q368.39 31.74 368.72 31.34Q369.06 30.95 369.06 30.48Q369.06 30.42 369.06 30.39Q369.06 30.36 369.06 30.34Z M393.67 11.55V32H387.69V11.55ZM401.27 30.51 402.44 32H393.59V30.51ZM400.3 21.19V22.65H393.59V21.19ZM401.85 11.55V13.04H393.59V11.55ZM403.63 25.22 402.52 32H396.22L397.27 30.51Q398.67 30.51 399.88 29.88Q401.09 29.25 402 28.07Q402.9 26.89 403.35 25.22ZM400.3 22.6V25.98H400.01V25.84Q400.01 24.46 399.12 23.57Q398.23 22.68 396.86 22.65V22.6ZM400.3 17.86V21.25H396.86V21.19Q398.23 21.16 399.14 20.26Q400.04 19.35 400.01 17.98V17.86ZM401.85 12.96V17.05H401.56V16.81Q401.56 15.06 400.57 14.05Q399.57 13.04 397.79 13.02V12.96ZM401.85 11.03V11.88L398.29 11.55Q398.93 11.55 399.65 11.47Q400.36 11.38 400.98 11.26Q401.59 11.15 401.85 11.03ZM387.77 29.87V32H385.44V31.71Q385.44 31.71 385.63 31.71Q385.82 31.71 385.82 31.71Q386.58 31.71 387.12 31.17Q387.66 30.63 387.69 29.87ZM387.77 13.69H387.69Q387.66 12.93 387.11 12.39Q386.57 11.85 385.82 11.85Q385.82 11.85 385.63 11.85Q385.44 11.85 385.44 11.85V11.55H387.77Z M414.38 11.12 434.09 28.64 434.47 32.41 414.76 14.91ZM414.55 29.93V32H412.13V31.71Q412.13 31.71 412.39 31.71Q412.65 31.71 412.68 31.71Q413.41 31.71 413.94 31.18Q414.46 30.66 414.46 29.93ZM420.48 29.93Q420.48 30.66 421.01 31.18Q421.53 31.71 422.26 31.71Q422.29 31.71 422.55 31.71Q422.82 31.71 422.82 31.71V32H420.39V29.93ZM414.38 11.12 420.45 17.43 420.48 32H414.46V14.77Q414.46 13.04 414.27 12.08Q414.08 11.12 414.08 11.12ZM434.35 11.55V28.67Q434.35 29.87 434.46 30.71Q434.56 31.56 434.65 31.99Q434.73 32.41 434.73 32.41H434.47L428.37 25.63V11.55ZM436.69 11.55V11.85Q436.69 11.85 436.43 11.85Q436.16 11.85 436.16 11.85Q435.43 11.85 434.91 12.36Q434.38 12.87 434.35 13.63H434.27V11.55ZM426 11.55H428.42V13.63H428.37Q428.34 12.87 427.83 12.36Q427.32 11.85 426.56 11.85Q426.56 11.85 426.29 11.85Q426.03 11.85 426 11.85Z M457.98 11.64V32H451.99V11.64ZM464.9 11.53V12.99H445.07V11.53ZM464.9 12.9V17.02L464.61 16.99V16.78Q464.61 15.03 463.61 14.02Q462.62 13.02 460.84 12.99V12.9ZM464.9 11V11.85L461.34 11.53Q461.98 11.53 462.69 11.44Q463.41 11.35 464.02 11.23Q464.64 11.12 464.9 11ZM452.08 29.87V32H449.74V31.71Q449.74 31.71 449.93 31.71Q450.12 31.71 450.12 31.71Q450.88 31.71 451.42 31.17Q451.96 30.63 451.99 29.87ZM457.89 29.87H457.98Q458.01 30.63 458.55 31.17Q459.09 31.71 459.85 31.71Q459.85 31.71 460.04 31.71Q460.23 31.71 460.23 31.71V32H457.89ZM449.13 12.9V12.99Q447.34 13.02 446.35 14.02Q445.36 15.03 445.36 16.78V16.99L445.07 17.02V12.9ZM445.07 11Q445.36 11.12 445.96 11.23Q446.56 11.35 447.29 11.44Q448.02 11.53 448.63 11.53L445.07 11.85Z M481.25 11.15Q481.89 11.15 482.97 11.2Q484.05 11.26 485.22 11.37Q486.39 11.47 487.26 11.57Q488.14 11.67 488.4 11.79L487.82 16.2H487.53Q487.53 14.59 486.29 13.6Q485.05 12.61 482.88 12.61Q481.1 12.61 480.05 13.29Q479 13.98 478.91 15.06Q478.82 16.11 479.63 16.7Q480.43 17.28 481.51 17.78L486.97 20.32Q488.61 21.05 489.54 22.45Q490.48 23.85 490.33 25.98Q490.13 29.11 487.72 30.76Q485.31 32.41 481.16 32.41Q479.47 32.41 478.09 32.15Q476.72 31.88 475.74 31.46Q474.76 31.04 474.24 30.51Q473.92 29.78 473.98 28.73Q474.03 27.68 474.37 26.64Q474.71 25.6 475.17 24.99H475.44Q475.35 26.51 476.08 27.88Q476.81 29.25 478.27 30.1Q479.73 30.95 481.77 30.95Q483.88 30.95 484.88 30.07Q485.89 29.2 485.89 28.09Q485.89 27.15 485.18 26.39Q484.46 25.63 482.8 24.87L478.04 22.65Q476.02 21.72 475.1 20.08Q474.18 18.45 474.44 16.37Q474.65 14.68 475.52 13.51Q476.4 12.34 477.85 11.74Q479.29 11.15 481.25 11.15ZM488.46 11.44 488.37 12.05H484.14V11.44Z"/></svg>' +
                '</div>' +
                '<button class="ti-switch" type="button" data-key="power" aria-label="Power switch" aria-pressed="true" title="Power switch">' +
                  '<i class="ti-switch-mark" aria-hidden="true"></i>' +
                  '<span class="ti-switch-knob" aria-hidden="true"></span>' +
                '</button>' +
                '<i class="ti-rivet" aria-hidden="true"></i>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="ti-keyframe">' +
            '<span class="ti-model"><svg class="ti-model-svg" viewBox="0 0 180.8 38.0" role="img" aria-label="TI-51-III"><path d="M19.76 5.86V33H12.85V5.86ZM29.14 5.7V7.5H3.47V5.7ZM29.14 7.38V12.41L28.75 12.37V12.02Q28.75 9.95 27.56 8.74Q26.36 7.53 24.27 7.5V7.38ZM29.14 5V6.13L24.39 5.7Q25.25 5.7 26.2 5.58Q27.16 5.47 27.98 5.31Q28.79 5.16 29.14 5ZM12.97 30.16V33H9.85V32.61Q9.85 32.61 10.1 32.61Q10.36 32.61 10.36 32.61Q11.37 32.61 12.09 31.89Q12.81 31.17 12.85 30.16ZM19.64 30.16H19.76Q19.8 31.17 20.52 31.89Q21.24 32.61 22.25 32.61Q22.25 32.61 22.51 32.61Q22.76 32.61 22.76 32.61V33H19.64ZM8.34 7.38V7.5Q6.24 7.53 5.05 8.74Q3.86 9.95 3.86 12.02V12.37L3.47 12.41V7.38ZM3.47 5Q3.86 5.16 4.65 5.31Q5.45 5.47 6.43 5.58Q7.4 5.7 8.22 5.7L3.47 6.13Z M43.07 5.74V33H36.16V5.74ZM36.27 30.16V33H33.16V32.61Q33.16 32.61 33.41 32.61Q33.66 32.61 33.66 32.61Q34.68 32.61 35.4 31.89Q36.12 31.17 36.16 30.16ZM36.27 8.58H36.16Q36.12 7.57 35.4 6.85Q34.68 6.13 33.66 6.13Q33.66 6.13 33.41 6.13Q33.16 6.13 33.16 6.13V5.74H36.27ZM42.95 30.16H43.07Q43.11 31.17 43.83 31.89Q44.55 32.61 45.56 32.61Q45.56 32.61 45.79 32.61Q46.03 32.61 46.07 32.61V33H42.95ZM42.95 8.58V5.74H46.07V6.13Q46.03 6.13 45.79 6.13Q45.56 6.13 45.56 6.13Q44.55 6.13 43.83 6.85Q43.11 7.57 43.07 8.58Z M51.17 20.21H62.85L63.21 21.63L62.85 23.09H51.17L50.81 21.63Z M83.35 11.58 71.94 12.48 71 16.28Q74.48 15.44 77.24 15.76Q79.99 16.07 81.9 17.31Q83.81 18.55 84.75 20.52Q85.69 22.49 85.58 24.99Q85.46 27.86 84.03 29.94Q82.61 32.03 80.39 33.3Q78.17 34.57 75.59 35.1Q73.01 35.63 70.53 35.39Q68.05 35.15 66.11 34.21L66.19 33.82Q67.19 33.86 68.66 33.59Q70.12 33.33 71.72 32.73Q73.32 32.13 74.74 31.15Q76.16 30.17 77.1 28.8Q78.03 27.44 78.15 25.61Q78.31 23.31 76.94 21.97Q75.56 20.64 73.16 20.45Q70.77 20.27 67.76 21.45L67.41 21.23L70.61 7.14L81.45 6.24Q82.69 6.24 83.39 5.7Q84.1 5.15 84.52 4.3H84.91Z M104.43 33V32.61H103.61Q102.75 32.61 102.11 32.01Q101.47 31.4 101.47 30.55V5.19H101.08Q100.12 5.83 98.79 6.27Q97.47 6.72 96.05 7.01Q94.64 7.29 93.39 7.46Q92.13 7.63 91.32 7.69V8.08H92.18Q93.29 8.08 93.94 8.64Q94.6 9.21 94.6 10.61V30.51Q94.6 31.36 93.97 31.99Q93.35 32.61 92.45 32.61H91.64L91.6 33Z M109.57 20.21H121.26L121.62 21.63L121.26 23.09H109.57L109.21 21.63Z M135.32 5.74V33H128.41V5.74ZM128.53 30.16V33H125.41V32.61Q125.41 32.61 125.66 32.61Q125.92 32.61 125.92 32.61Q126.93 32.61 127.65 31.89Q128.37 31.17 128.41 30.16ZM128.53 8.58H128.41Q128.37 7.57 127.65 6.85Q126.93 6.13 125.92 6.13Q125.92 6.13 125.66 6.13Q125.41 6.13 125.41 6.13V5.74H128.53ZM135.21 30.16H135.32Q135.36 31.17 136.08 31.89Q136.8 32.61 137.82 32.61Q137.82 32.61 138.05 32.61Q138.28 32.61 138.32 32.61V33H135.21ZM135.21 8.58V5.74H138.32V6.13Q138.28 6.13 138.05 6.13Q137.82 6.13 137.82 6.13Q136.8 6.13 136.08 6.85Q135.36 7.57 135.32 8.58Z M152.78 5.74V33H145.87V5.74ZM145.98 30.16V33H142.87V32.61Q142.87 32.61 143.12 32.61Q143.37 32.61 143.37 32.61Q144.39 32.61 145.11 31.89Q145.83 31.17 145.87 30.16ZM145.98 8.58H145.87Q145.83 7.57 145.11 6.85Q144.39 6.13 143.37 6.13Q143.37 6.13 143.12 6.13Q142.87 6.13 142.87 6.13V5.74H145.98ZM152.66 30.16H152.78Q152.82 31.17 153.54 31.89Q154.26 32.61 155.27 32.61Q155.27 32.61 155.5 32.61Q155.74 32.61 155.78 32.61V33H152.66ZM152.66 8.58V5.74H155.78V6.13Q155.74 6.13 155.5 6.13Q155.27 6.13 155.27 6.13Q154.26 6.13 153.54 6.85Q152.82 7.57 152.78 8.58Z M170.23 5.74V33H163.32V5.74ZM163.44 30.16V33H160.32V32.61Q160.32 32.61 160.57 32.61Q160.83 32.61 160.83 32.61Q161.84 32.61 162.56 31.89Q163.28 31.17 163.32 30.16ZM163.44 8.58H163.32Q163.28 7.57 162.56 6.85Q161.84 6.13 160.83 6.13Q160.83 6.13 160.57 6.13Q160.32 6.13 160.32 6.13V5.74H163.44ZM170.12 30.16H170.23Q170.27 31.17 170.99 31.89Q171.71 32.61 172.73 32.61Q172.73 32.61 172.96 32.61Q173.19 32.61 173.23 32.61V33H170.12ZM170.12 8.58V5.74H173.23V6.13Q173.19 6.13 172.96 6.13Q172.73 6.13 172.73 6.13Q171.71 6.13 170.99 6.85Q170.27 7.57 170.23 8.58Z"/><rect x="120.8" y="5.0" width="57.0" height="2.6" fill="#d6bd80"/><rect x="120.8" y="34.0" width="57.0" height="2.6" fill="#d6bd80"/></svg></span>' +
            '<div class="ti-keypad">' + keypadHTML + '</div>' +
            '<div class="ti-compute" aria-hidden="true"><span>Compute</span></div>' +
            '<div class="ti-program" aria-hidden="true"><span>Program</span></div>' +
          '</div>' +
        '</div>' +
      '</div></div>';
    this.fitEl = this.host.querySelector('.calc-fit');
    this.root = this.host.querySelector('.ti-51iii');
    this.root.style.width = TIView.DESIGN.w + 'px';
    this.root.style.height = TIView.DESIGN.h + 'px';
    this.cellsEl = this.root.querySelector('.ti-cells');
    this.buildCells();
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

  /* Twelve slots: minus, eight mantissa digits, exponent minus, two
   * exponent digits. Every slot keeps its unlit segments faintly visible
   * behind the glass, as on the real red LED stick. */
  TIView.prototype.buildCells = function () {
    this.slots = [];
    for (var i = 0; i < 12; i++) {
      var slot = document.createElement('span');
      var isSign = (i === 0 || i === 9);
      slot.className = 'ti-slot ' + (isSign ? 'ti-slot-sign' : 'ti-slot-digit') + (i >= 9 ? ' ti-slot-exp' : '') + (i === 1 ? ' ti-slot-first' : '');
      if (isSign) {
        var minus = C.segMinusSVG('ti-minus');
        slot.appendChild(minus);
        this.slots.push({ type: 'sign', svg: minus });
      } else {
        var svg = C.segDigitSVG('ti-digit');
        slot.appendChild(svg);
        var dot = C.segDotSVG('ti-dot');
        slot.appendChild(dot);
        this.slots.push({ type: 'digit', svg: svg, dot: dot });
      }
      this.cellsEl.appendChild(slot);
    }
  };

  TIView.prototype.press = function (key, opts) {
    opts = opts || {};
    this.engine.press(key);
    this.render();
    if (!opts.silent) {
      if (this.opts.playClick) this.opts.playClick(key === 'power' ? 'switch' : 'ti');
      C.flashButton(this.keys[key], 115);
    }
    if (this.opts.onChange) this.opts.onChange(this);
  };

  TIView.prototype.reset = function () {
    this.engine.power = true;
    this.engine.resetAll();
    this.render();
    if (this.opts.onChange) this.opts.onChange(this);
  };

  TIView.prototype.setDigit = function (slot, ch, dot) {
    var map = SEG_MAP[ch] || '';
    var polys = slot.svg.querySelectorAll('polygon');
    for (var i = 0; i < polys.length; i++) {
      var p = polys[i];
      p.style.display = '';
      p.classList.toggle('on', map.indexOf(p.getAttribute('data-seg')) >= 0);
    }
    var circle = slot.dot.querySelector('circle');
    if (circle) circle.classList.toggle('on', !!dot);
  };

  TIView.prototype.render = function () {
    var d = this.engine.getDisplay();
    this.root.classList.toggle('is-off', !d.on);
    this.root.classList.toggle('is-flashing', !!d.flashing);
    this.root.setAttribute('data-mode', d.mode || 'off');
    this.root.setAttribute('data-angle', this.engine.angle);
    var sw = this.keys.power;
    if (sw) sw.setAttribute('aria-pressed', d.on ? 'true' : 'false');
    var cells = d.cells || [];
    for (var i = 0; i < this.slots.length; i++) {
      var slot = this.slots[i];
      var cell = cells[i];
      if (slot.type === 'sign') {
        C.setSegMinus(slot.svg, !!(cell && cell.ch === '-'));
      } else {
        this.setDigit(slot, cell && cell.ch ? cell.ch : '', cell && cell.dot);
      }
    }
    var label = 'Texas Instruments TI-51-III display: ' + (d.on ? d.summary : 'off');
    if (d.on && this.engine.second) label += ', 2nd armed';
    if (d.on && this.engine.inv) label += ', INV armed';
    this.root.setAttribute('aria-label', label);
  };

  TIView.prototype.getSummary = function () {
    var d = this.engine.getDisplay();
    if (!d.on) return 'Display off';
    if (d.mode === 'error') return 'Display flashing: ' + (d.message || 'error');
    if (d.mode === 'learn') return 'Learn mode, step ' + String(this.engine.programPointer).padStart(2, '0');
    var parts = ['Display ' + d.summary];
    if (d.angle && d.angle !== 'DEG') parts.push('angle mode ' + d.angle);
    if (this.engine.second) parts.push('2nd armed');
    if (this.engine.inv) parts.push('INV armed');
    if (this.engine.notation === 'ENG') parts.push('engineering notation');
    if (this.engine.fixDigits !== null && this.engine.fixDigits !== undefined) parts.push('fixed ' + this.engine.fixDigits + ' decimal places');
    if (this.engine.constMode) parts.push('constant stored');
    return parts.join(', ');
  };

  TIView.prototype.fit = function (w, h) {
    C.fitCalculator(this.fitEl, this.root, TIView.DESIGN.w, TIView.DESIGN.h, w, h);
  };

  TIView.prototype.keyboardMap = function (ev) {
    var k = ev.key;
    if (/^[0-9]$/.test(k)) return k;
    if (k === '.') return 'dot';
    if (k === '+') return 'add';
    if (k === '-') return 'sub';
    if (k === '*') return 'mul';
    if (k === '/') return 'div';
    if (k === 'Enter' || k === '=') return 'equals';
    if (k === 'Backspace') return 'ce';
    if (k === 'Escape' || k === 'Delete') return 'clr';
    if (k === '(') return 'lparen';
    if (k === ')') return 'rparen';
    if (k === 'x' || k === 'X') return 'xy';
    if (k === 'i' || k === 'I') return 'inv';
    if (k === 'n' || k === 'N') return 'second';
    if (k === 'e' || k === 'E') return 'ex';
    if (k === 'l' || k === 'L') return 'lnx';
    if (k === 'r' || k === 'R') return 'sqrt';
    if (k === 'q' || k === 'Q') return 'x2';
    if (k === 's' || k === 'S') return 'sin';
    if (k === 'c' || k === 'C') return 'cos';
    if (k === 't' || k === 'T') return 'tan';
    if (k === 'v' || k === 'V') return 'pow';
    if (k === 'a' || k === 'A') return 'pct';
    if (k === 'p' || k === 'P') return 'power';
    if (k === 'h' || k === 'H') return 'chs';
    if (k === 'j' || k === 'J') return 'splus';
    return null;
  };

  root.QalqViews.TIView = TIView;
})(typeof globalThis !== 'undefined' ? globalThis : this);
