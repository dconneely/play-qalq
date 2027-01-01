/* Casio fx-83ES (Natural Display) - photorealistic DOM view + 96x31 LCD renderer. */
(function (root) {
  'use strict';
  var C = root.QalqViews.common;
  var PF = root.QalqPixelFont;
  var INK = '#293d63';

  function G(t) { return '<b class="g">' + t + '</b>'; }
  function R(t) { return '<b class="r">' + t + '</b>'; }

  var XI = '<i>x</i>';

  var SCI_ROW1 = [
    { key: 'abs', label: 'Abs', leg: '', aria: 'Absolute value' },
    { key: 'cube', label: XI + '<sup>3</sup>', leg: R(':'), aria: 'Cube' },
    { spacer: true }, { spacer: true },
    { key: 'recip', label: XI + '<sup>&minus;1</sup>', leg: G(XI + '!'), aria: 'Reciprocal; second: factorial' },
    { key: 'logbase', label: '<span class="ca-logbase">log<span class="ca-lb-mark"><i></i><b></b></span></span>', leg: '', aria: 'Logarithm with base' }
  ];
  var SCI_ROW2 = [
    { key: 'frac', label: '<span class="ca-frac-icon"><i></i><i></i></span>', leg: '<span class="ca-frac-mix"><i></i><i></i><i></i></span>', aria: 'Fraction' },
    { key: 'sqrt', label: '<svg class="ca-key-svg ca-sqrt-key" viewBox="0 0 52 34" aria-hidden="true"><path d="M2 22 L10 19 L17 31 L27 4 H49" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="32" y="18" width="12" height="12" fill="currentColor"/></svg>', leg: G('<sup>3</sup>&radic;<span class="ca-placeholder"></span>'), aria: 'Square root; second: cube root' },
    { key: 'sq', label: XI + '<sup>2</sup>', leg: '', aria: 'Square' },
    { key: 'pow', label: XI + '<sup><span class="ca-sq-solid"></span></sup>', leg: G('<sup>' + XI + '</sup>&radic;<span class="ca-placeholder"></span>'), aria: 'Power; second: x-th root' },
    { key: 'log', label: 'log', leg: G('10<sup><span class="ca-placeholder"></span></sup>'), aria: 'Common logarithm; second: 10 to the x' },
    { key: 'ln', label: 'ln', leg: G('e<sup><span class="ca-placeholder"></span></sup>'), aria: 'Natural logarithm; second: e to the x' }
  ];
  var SCI_ROW3 = [
    { key: 'neg', label: '(&minus;)', leg: R('A'), aria: 'Negative sign; alpha A' },
    { key: 'dms', label: '<svg class="ca-key-svg ca-dms-key" viewBox="0 0 68 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><circle cx="9" cy="12" r="4.8"/><path d="M27 5 C26 9 24 12 21 15"/><path d="M40 5 C39 9 37 12 34 15 M50 5 C49 9 47 12 44 15"/></g></svg>', leg: G('&#8592;') + ' ' + R('B'), aria: 'Degrees minutes seconds; second: backspace; alpha B' },
    { key: 'hyp', label: 'hyp', leg: R('C'), aria: 'Hyperbolic; alpha C' },
    { key: 'sin', label: 'sin', leg: G('sin<sup>&minus;1</sup>') + ' ' + R('D'), aria: 'Sine; second: arcsine; alpha D' },
    { key: 'cos', label: 'cos', leg: G('cos<sup>&minus;1</sup>'), aria: 'Cosine; second: arccosine' },
    { key: 'tan', label: 'tan', leg: G('tan<sup>&minus;1</sup>'), aria: 'Tangent; second: arctangent' }
  ];
  var SCI_ROW4 = [
    { key: 'rcl', label: 'RCL', leg: G('STO'), aria: 'Recall; second: store' },
    { key: 'eng', label: 'ENG', leg: G('&#8592;'), aria: 'Engineering notation; second: shift left' },
    { key: 'lparen', label: '(', leg: G('%'), aria: 'Open parenthesis; second: percentage' },
    { key: 'rparen', label: ')', leg: G(',') + ' ' + R('X'), aria: 'Close parenthesis; second: comma; alpha X' },
    { key: 'sd', label: 'S&#8660;D', leg: G('<span class="ca-frac-toggle">a<sup>b</sup>&frasl;<sub>c</sub> &#8660; d/c</span>') + ' ' + R('Y'), aria: 'Standard to decimal; second: fraction format; alpha Y' },
    { key: 'mplus', label: 'M+', leg: G('M&minus;') + ' ' + R('M'), aria: 'Memory plus; second: memory minus; alpha M' }
  ];
  var NUM_ROW1 = [
    { key: '7', label: '7', leg: '' }, { key: '8', label: '8', leg: '' }, { key: '9', label: '9', leg: G('CLR') },
    { key: 'del', label: 'DEL', red: true, leg: G('INS'), aria: 'Delete; second: insert' },
    { key: 'ac', label: 'AC', red: true, leg: G('OFF'), aria: 'All clear; second: off' }
  ];
  var NUM_ROW2 = [
    { key: '4', label: '4', leg: '' }, { key: '5', label: '5', leg: '' }, { key: '6', label: '6', leg: '' },
    { key: 'mul', label: '&times;', leg: G('nPr'), aria: 'Multiply; second: permutations' },
    { key: 'div', label: '&divide;', leg: G('nCr'), aria: 'Divide; second: combinations' }
  ];
  var NUM_ROW3 = [
    { key: '1', label: '1', leg: G('<span class="ca-stat-mark">STAT</span>') }, { key: '2', label: '2', leg: '' }, { key: '3', label: '3', leg: '' },
    { key: 'add', label: '+', leg: G('Pol'), aria: 'Add; second: rectangular to polar' },
    { key: 'sub', label: '&minus;', leg: G('Rec'), aria: 'Subtract; second: polar to rectangular' }
  ];
  var NUM_ROW4 = [
    { key: '0', label: '0', leg: G('Rnd') }, { key: 'dot', label: '&middot;', leg: G('Ran#'), aria: 'Decimal point; second: random' },
    { key: 'exp10', label: '&times;10<sup>' + XI + '</sup>', leg: G('&pi;') + ' ' + R('e'), aria: 'Times ten to the x; second: pi; alpha e' },
    { key: 'ans', label: 'Ans', leg: G('DRG&#9654;'), aria: 'Answer; second: angle conversion' },
    { key: 'equals', label: '=', leg: '', aria: 'Equals' }
  ];

  function CasioView(host, opts) {
    this.host = host;
    this.opts = opts || {};
    this.engine = new root.QalqEngines.CasioFx83ES();
    this.keys = {};
    this.cursorOn = true;
    this.blinkTimer = null;
    this.blinkPhase = 0;
    this.destroyed = false;
    this.mount();
    this.scheduleBlink(900);
  }

  CasioView.prototype.scheduleBlink = function (delay) {
    var self = this;
    clearTimeout(this.blinkTimer);
    if (this.destroyed) return;
    this.blinkTimer = setTimeout(function () {
      if (self.destroyed) return;
      var d = self.engine.getDisplay();
      if (d.on && d.screen && d.screen.type === 'expr' && d.screen.editing) {
        self.blinkPhase++;
        self.cursorOn = self.blinkPhase % 2 === 0;
        self.drawDisplay();
      } else {
        self.cursorOn = true;
      }
      self.scheduleBlink(self.cursorOn ? 820 : 420);
    }, delay);
  };
  CasioView.DESIGN = { w: 580, h: 1110 };

  CasioView.prototype.sciHTML = function (arr) {
    var self = this;
    return arr.map(function (k) {
      if (k.spacer) return '<div class="ca-spacer"></div>';
      return self.keyHTML(k);
    }).join('');
  };

  CasioView.prototype.keyHTML = function (k) {
    var cls = 'ca-key' + (k.red ? ' ca-key-red' : '') + (k.wide ? ' ca-key-wide' : '');
    return '<div class="ca-kw">' +
      '<div class="ca-leg">' + (k.leg || '') + '</div>' +
      '<button class="' + cls + '" type="button" data-key="' + k.key + '" aria-label="' + C.esc(k.aria || k.label.replace(/<[^>]+>/g, '')) + '"><span class="ca-klab">' + k.label + '</span></button>' +
      '</div>';
  };

  CasioView.prototype.mount = function () {
    var topRowSci = this.sciHTML(SCI_ROW1);
    var restSci = this.sciHTML(SCI_ROW2) + this.sciHTML(SCI_ROW3) + this.sciHTML(SCI_ROW4);
    var nums = this.sciHTML(NUM_ROW1) + this.sciHTML(NUM_ROW2) + this.sciHTML(NUM_ROW3) + this.sciHTML(NUM_ROW4);
    this.host.innerHTML = '' +
      '<div class="calc-fit"><div class="calc casio">' +
        '<div class="ca-body">' +
          '<div class="ca-head">' +
            '<div class="ca-logo"><svg class="ca-logo-svg" viewBox="0 0 999 189" role="img" aria-label="Casio"><g fill-rule="evenodd"><path d="M106 1 C166 1 203 16 216 49 C219 55 220 61 220 69 H162 V64 C162 56 157 51 146 51 H88 C69 51 58 62 58 79 V111 C58 128 69 139 88 139 H147 C158 139 163 133 163 123 V115 H222 V122 C222 158 201 178 170 185 C149 190 129 189 106 188 C72 188 47 183 31 170 C12 154 2 130 0 100 V84 C1 56 10 31 28 16 C45 4 72 1 106 1 Z"/><path d="M300 4 H383 L460 183 H398 L387 151 H296 L285 183 H224 Z M342 31 L309 115 H374 Z"/><path d="M567 1 C617 1 650 10 658 36 C660 43 660 50 660 58 H606 C604 48 595 42 579 41 H537 C523 41 518 46 518 54 C518 62 525 67 541 70 C575 75 617 77 641 87 C661 96 667 110 667 128 V140 C667 169 645 185 605 187 C585 188 559 187 545 187 C511 186 485 174 472 152 C467 144 464 138 463 131 H519 C521 140 529 146 545 148 C561 150 587 151 605 149 C617 148 625 143 625 134 C625 123 614 117 595 115 C565 112 531 109 508 98 C483 86 464 70 464 46 C464 20 501 2 567 1 Z"/><path d="M699 5 H741 C745 5 748 8 748 12 V177 C748 181 745 184 741 184 H699 C695 184 692 181 692 177 V12 C692 8 695 5 699 5 Z"/><path d="M856 0 H920 C964 0 998 22 998 62 V126 C998 166 964 188 920 188 H856 C812 188 778 166 778 126 V62 C778 22 812 0 856 0 Z M866 52 C848 52 837 64 837 82 V110 C837 128 848 139 866 139 H913 C931 139 942 128 942 110 V82 C942 64 931 52 913 52 Z"/></g></svg></div>' +
            '<div class="ca-head-right">' +
              '<div class="ca-head-mid">SCIENTIFIC CALCULATOR</div>' +
              '<div class="ca-head-model"><svg class="ca-model-svg" viewBox="-81 -753 4081 998" role="img" aria-label="fx-83ES"><g transform="matrix(1 0 0.22 -1 0 0)"><g fill="none" stroke="#f3f4f6" stroke-linecap="round" stroke-linejoin="round"><path d="M390 640 C338 662 252 650 228 560 L228 -60 C228 -155 180 -198 92 -190" stroke-width="70"/><path d="M84 408 H424" stroke-width="46"/><path d="M600 405 C666 304 786 118 874 0" stroke-width="66"/><path d="M866 405 C786 292 690 128 594 0" stroke-width="44"/></g><g fill="#f3f4f6"><path transform="translate(1120 0)" d="M40 321.2861328125H340L347.619140625 292L340 261.7138671875H40L32.380859375 292Z"/><path transform="translate(1518 0)" d="M84.666015625 529.9990234375Q84.666015625 585.0947265625 110.61865234375 626.23779296875Q136.5712890625 667.380859375 183.345458984375 690.392822265625Q230.11962890625 713.40478515625 291.3818359375 714Q349.048828125 714.59521484375 396.025390625 694.1904296875Q443.001953125 673.78564453125 470.95458984375 635.583251953125Q498.9072265625 597.380859375 498.9072265625 544.59521484375Q498.9072265625 499.380859375 476.64501953125 464.90478515625Q454.3828125 430.4287109375 416.525390625 408.9765625Q378.66796875 387.5244140625 331.4775390625 380.3818359375L301.64404296875 389.31005859375Q334.3818359375 407.02392578125 353.04833984375 435.226318359375Q371.71484375 463.4287109375 379.595703125 495.5478515625Q387.4765625 527.6669921875 387.07177734375 556.23828125Q386.6669921875 608.54736328125 361.298095703125 641.61865234375Q335.92919921875 674.68994140625 290.7626953125 675.49951171875Q245.4296875 676.30908203125 220.76318359375 644.368896484375Q196.0966796875 612.4287109375 196.0966796875 567.69091796875Q196.0966796875 536.71484375 208.703857421875 511.155517578125Q221.31103515625 485.59619140625 247.9541015625 462.90576171875Q274.59716796875 440.21533203125 317.31201171875 416.35791015625Q353.40771484375 396.71484375 392.229248046875 377.19091796875Q431.05078125 357.6669921875 464.83642578125 332.76220703125Q498.6220703125 307.857421875 519.395751953125 272.57177734375Q540.16943359375 237.2861328125 540.16943359375 185.11962890625Q540.16943359375 123.45263671875 508.609619140625 78.726318359375Q477.0498046875 34 419.64453125 10.0Q362.2392578125 -14 284.9052734375 -14Q236.71484375 -14 192.88134765625 -2.631103515625Q149.0478515625 8.73779296875 115.6904296875 31.404296875Q82.3330078125 54.07080078125 63.487548828125 89.26123046875Q44.64208984375 124.45166015625 45.83251953125 172.0947265625Q46.427734375 207.1904296875 58.78515625 234.535888671875Q71.142578125 261.88134765625 91.321533203125 282.38134765625Q111.50048828125 302.88134765625 136.060302734375 317.95263671875Q160.6201171875 333.02392578125 186.52490234375 343.868896484375Q212.4296875 354.7138671875 235.333984375 362.45166015625L269.048828125 355.59521484375Q223.048828125 333.26220703125 191.26318359375 290.38134765625Q159.4775390625 247.50048828125 158.88232421875 178.2861328125Q158.287109375 107.69091796875 193.048828125 66.9052734375Q227.810546875 26.11962890625 288.73876953125 24.095703125Q331.26220703125 22.88134765625 360.5478515625 39.4287109375Q389.83349609375 55.97607421875 405.440673828125 83.916259765625Q421.0478515625 111.8564453125 421.0478515625 144.40380859375Q421.0478515625 174.49853515625 409.9765625 196.248291015625Q398.9052734375 217.998046875 378.5244140625 235.390869140625Q358.1435546875 252.78369140625 330.61962890625 268.21240234375Q303.095703125 283.64111328125 270.1904296875 300.09375Q237.23828125 317.6650390625 204.4287109375 338.748291015625Q171.619140625 359.83154296875 144.380859375 387.33154296875Q117.142578125 414.83154296875 100.904296875 450.272216796875Q84.666015625 485.712890625 84.666015625 529.9990234375Z"/><path transform="translate(2122 0)" d="M242.0966796875 712Q310.78759765625 713.78564453125 359.847412109375 693.880859375Q408.9072265625 673.97607421875 435.538330078125 638.059326171875Q462.16943359375 602.142578125 462.16943359375 553.68994140625Q462.16943359375 515.26123046875 445.967041015625 483.4755859375Q429.7646484375 451.68994140625 403.657470703125 430.11865234375Q377.55029296875 408.54736328125 347.24072265625 400.0712890625Q316.93115234375 391.59521484375 289.12158203125 399Q320.9072265625 399 354.919189453125 388.3095703125Q388.93115234375 377.619140625 418.752685546875 354.821533203125Q448.57421875 332.02392578125 466.895751953125 295.90478515625Q485.21728515625 259.78564453125 485.21728515625 209.5234375Q485.21728515625 153.21337890625 460.455078125 106.558349609375Q435.69287109375 59.9033203125 392.894775390625 25.99853515625Q350.0966796875 -7.90625 294.393798828125 -27.16796875Q238.69091796875 -46.4296875 176.3095703125 -48.2626953125Q113.92822265625 -50.095703125 51.49951171875 -32L53.49951171875 -22Q114.30908203125 -23 168.11865234375 -6.40478515625Q221.92822265625 10.1904296875 263.8330078125 41.988037109375Q305.73779296875 73.78564453125 329.642578125 118.583251953125Q353.54736328125 163.380859375 353.54736328125 217.78564453125Q353.54736328125 276.40478515625 326.23779296875 312.90478515625Q298.92822265625 349.40478515625 254.344970703125 366.702392578125Q209.76171875 384 156.64306640625 384L158.64306640625 394Q204.0478515625 393.59521484375 245.4287109375 414.607177734375Q286.8095703125 435.619140625 312.083251953125 474.226318359375Q337.35693359375 512.83349609375 333.54736328125 565Q331.73779296875 597.83349609375 316.416259765625 622.71435546875Q301.0947265625 647.59521484375 274.5947265625 661.35693359375Q248.0947265625 675.11865234375 210.9521484375 673.904296875Q149.76171875 671.88037109375 119.40478515625 630.33251953125Q89.0478515625 588.78466796875 91.64306640625 515.6171875H81.64306640625L48.45166015625 641Q78.11865234375 670.02392578125 126.155029296875 690.119140625Q174.19140625 710.21435546875 242.0966796875 712Z"/><path transform="translate(2683 0)" d="M246.5263671875 700V0H124.8564453125V700ZM512.478515625 39.095703125 528.669921875 0H243.5263671875V39.095703125ZM473.5263671875 364.0478515625V325.9521484375H243.5263671875V364.0478515625ZM520.57421875 700V660.904296875H243.5263671875V700ZM581.57421875 190.3349609375 531.669921875 0H345.4306640625L381.4306640625 39.095703125Q432.40673828125 39.095703125 469.14501953125 57.61962890625Q505.88330078125 76.1435546875 530.93115234375 110.393798828125Q555.97900390625 144.64404296875 571.7299053485577 190.3349609375ZM473.5263671875 327.9521484375V241.712890625H463.5263671875V252.6650390625Q463.5263671875 283.59423828125 442.847412109375 304.57080078125Q422.16845703125 325.54736328125 391.2392578125 325.9521484375V327.9521484375ZM473.5263671875 448.287109375V362.0478515625H391.2392578125V364.0478515625Q422.16845703125 365.0478515625 443.0498046875 386.226806640625Q463.93115234375 407.40576171875 463.5263671875 438.3349609375V448.287109375ZM520.57421875 663.904296875V559.6171875H510.57421875V573.5693359375Q510.57421875 612.1416015625 486.69287109375 636.52294921875Q462.8115234375 660.904296875 423.2392578125 661.904296875V663.904296875ZM520.57421875 718V689L398.57421875 700Q420.57421875 700 445.07421875 703.0Q469.57421875 706 490.57421875 710.0Q511.57421875 714 520.57421875 718ZM127.8564453125 73V0H47.8564453125V10Q47.8564453125 10 54.3564453125 10.0Q60.8564453125 10 60.8564453125 10Q86.8564453125 10 105.3564453125 28.5Q123.8564453125 47 124.8564453125 73ZM127.8564453125 627H124.8564453125Q124.45166015625 653 105.57183074951172 671.5Q86.69200134277344 690 60.8564453125 690Q60.8564453125 690 54.654052734375 690.0Q48.45166015625 690 48.45166015625 690L47.8564453125 700H127.8564453125Z"/><path transform="translate(3314 0)" d="M268.40576171875 714Q286.83447265625 714 312.822998046875 712.0Q338.8115234375 710 365.419189453125 706.5Q392.02685546875 703 412.801025390625 699.5Q433.5751953125 696 441.97998046875 692L433.88427734375 564.80859375H424.4794921875Q424.4794921875 615.64208984375 387.634033203125 645.773193359375Q350.78857421875 675.904296875 292.859375 675.904296875Q235.4306640625 675.904296875 200.62109375 645.85693359375Q165.8115234375 615.8095703125 164.59716796875 573.45263671875Q163.3828125 547.5712890625 179.57373046875 524.297607421875Q195.7646484375 501.02392578125 224.431640625 481.0478515625L417.3837890625 337.50244140625Q457.908203125 310.716796875 476.8134765625 272.240234375Q495.71875 233.763671875 493.69482421875 186.35791015625Q490.861328125 93.64306640625 427.408203125 39.821533203125Q363.955078125 -14 255.287109375 -14Q217.5244140625 -14 179.155029296875 -7.380859375Q140.78564453125 -0.76171875 109.0712890625 12.5478515625Q77.35693359375 25.857421875 58.16650390625 45.0478515625Q51.92822265625 64.69091796875 52.73779296875 93.54833984375Q53.54736328125 122.40576171875 60.583251953125 152.548828125Q67.619140625 182.69189453125 78.26220703125 204.287109375H87.26220703125Q83.07177734375 152.88232421875 103.9052734375 111.2392578125Q124.73876953125 69.59619140625 165.512939453125 46.250732421875Q206.287109375 22.9052734375 260.8115234375 24.095703125Q322.69287109375 25.88134765625 360.1689453125 59.155029296875Q397.64501953125 92.4287109375 397.64501953125 143.5234375Q397.64501953125 173.73779296875 381.775634765625 198.249755859375Q365.90625 222.76171875 331.5244140625 243.40478515625L151.26318359375 380.11669921875Q105.4765625 409.73583984375 85.583251953125 452.343505859375Q65.68994140625 494.951171875 69.3330078125 540.9521484375Q72.16650390625 589.4287109375 96.21435546875 628.83349609375Q120.26220703125 668.23828125 163.81005859375 691.119140625Q207.35791015625 714 268.40576171875 714ZM442.78955078125 704 441.5751953125 683H337.64501953125V704Z"/></g></g></svg></div>' +
            '</div>' +
          '</div>' +
          '<div class="ca-natural"><svg class="ca-natural-svg" viewBox="0 6 620 74" role="img" aria-label="Natural Display"><g transform="matrix(0.92 0 -0.18 1 18 0)" fill="none" stroke="#20b8c4" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path transform="translate(0 0)" d="M0 67 V31 C0 24 5 20 12 20 H22 C29 20 34 24 34 31 V67"/><path transform="translate(48 0)" d="M0 67 L9 30 C11 23 15 20 18 20 C21 20 25 23 27 30 L36 67 M8 50 H28"/><path transform="translate(98 0)" d="M0 20 H32 M16 20 V67"/><path transform="translate(144 0)" d="M0 20 V52 C0 61 6 67 17 67 C28 67 34 61 34 52 V20"/><path transform="translate(192 0)" d="M0 67 V20 H19 C29 20 35 25 35 34 C35 43 29 48 19 48 H0 M19 48 L35 67"/><path transform="translate(241 0)" d="M0 67 L9 30 C11 23 15 20 18 20 C21 20 25 23 27 30 L36 67 M8 50 H28"/><path transform="translate(291 0)" d="M0 20 V53 C0 62 5 67 14 67 H26"/><path transform="translate(355 0)" d="M0 67 V20 H18 C33 20 41 30 41 43 C41 57 33 67 18 67 Z"/><path transform="translate(413 0)" d="M0 20 V67"/><path transform="translate(430 0)" d="M31 27 C27 20 19 17 11 19 C3 21 1 28 7 34 C13 40 25 41 30 49 C34 57 26 67 15 66 C7 65 2 60 0 53"/><path transform="translate(475 0)" d="M0 67 V20 H19 C29 20 35 25 35 34 C35 44 29 49 19 49 H0"/><path transform="translate(524 0)" d="M0 20 V53 C0 62 5 67 14 67 H26"/><path transform="translate(564 0)" d="M0 67 L9 30 C11 23 15 20 18 20 C21 20 25 23 27 30 L36 67 M8 50 H28"/><path transform="translate(614 0)" d="M0 20 C8 29 14 37 18 45 C22 37 28 29 36 20 M18 45 V67"/></g></svg></div>' +
          '<div class="ca-display-bezel">' +
            '<div class="ca-lcd-frame">' +
              '<div class="ca-lcd">' +
                '<canvas class="ca-screen" width="192" height="62" aria-hidden="true"></canvas>' +
                '<div class="ca-lcd-grid"></div>' +
                '<div class="ca-lcd-glare"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="ca-topkeys">' +
            '<div class="ca-oval-wrap"><span class="ca-oval-label gold">SHIFT</span><button class="ca-oval" type="button" data-key="shift" aria-label="Shift"><i></i></button></div>' +
            '<div class="ca-oval-wrap"><span class="ca-oval-label red">ALPHA</span><button class="ca-oval" type="button" data-key="alpha" aria-label="Alpha"><i></i></button></div>' +
            '<div class="ca-replay" aria-label="Replay">' +
              '<div class="ca-replay-ring">' +
                '<button class="ca-replay-arrow up" type="button" data-key="replay-up" aria-label="Up"><svg class="ca-replay-tri" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 L22 19.5 H2 Z"/></svg></button>' +
                '<button class="ca-replay-arrow right" type="button" data-key="replay-right" aria-label="Right"><svg class="ca-replay-tri" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 L22 19.5 H2 Z"/></svg></button>' +
                '<button class="ca-replay-arrow down" type="button" data-key="replay-down" aria-label="Down"><svg class="ca-replay-tri" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 L22 19.5 H2 Z"/></svg></button>' +
                '<button class="ca-replay-arrow left" type="button" data-key="replay-left" aria-label="Left"><svg class="ca-replay-tri" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 L22 19.5 H2 Z"/></svg></button>' +
                '<div class="ca-replay-centre"><span class="ca-replay-word">REPLAY</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="ca-oval-wrap"><span class="ca-oval-label-row"><span class="white">MODE</span><span class="gold">SETUP</span></span><button class="ca-oval" type="button" data-key="mode" aria-label="Mode; shift: setup"><i></i></button></div>' +
            '<div class="ca-oval-wrap"><span class="ca-oval-label white">ON</span><button class="ca-oval" type="button" data-key="on" aria-label="On"><i></i></button></div>' +
          '</div>' +
          '<div class="ca-sci ca-sci-row1">' + topRowSci + '</div>' +
          '<div class="ca-sci ca-sci-rest">' + restSci + '</div>' +
          '<div class="ca-numpad">' + nums + '</div>' +
          '<div class="ca-texture"></div>' +
        '</div>' +
      '</div></div>';
    this.fitEl = this.host.querySelector('.calc-fit');
    this.root = this.host.querySelector('.casio');
    this.root.style.width = CasioView.DESIGN.w + 'px';
    this.root.style.height = CasioView.DESIGN.h + 'px';
    this.canvas = this.root.querySelector('.ca-screen');
    this.ctx = this.canvas.getContext('2d');
    this.off = document.createElement('canvas');
    this.off.width = 1000; this.off.height = 62;
    this.offCtx = this.off.getContext('2d');
    var self = this;
    this.root.querySelectorAll('[data-key]').forEach(function (el) {
      var key = el.getAttribute('data-key');
      self.keys[key] = el;
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        self.press(key);
        el.blur();
      });
    });
    this.render();
  };

  CasioView.prototype.press = function (key, opts) {
    opts = opts || {};
    this.engine.press(key);
    this.cursorOn = true;
    this.blinkPhase = 0;
    this.render();
    this.scheduleBlink(850);
    if (!opts.silent) {
      if (this.opts.playClick) this.opts.playClick('casio');
      C.flashButton(this.keys[key], 110);
    }
    if (this.opts.onChange) this.opts.onChange(this);
  };

  CasioView.prototype.reset = function () {
    this.engine.power = true;
    this.engine.confirmClear('all');
    this.engine.press('on');
    this.cursorOn = true;
    this.render();
    if (this.opts.onChange) this.opts.onChange(this);
  };

  /* ================================================================== */
  /* LCD drawing primitives                                               */
  /* ================================================================== */

  function fontInfo(small) {
    return small ? { name: '4x6', w: 4, h: 6, adv: 5 } : { name: '5x7', w: 5, h: 7, adv: 6 };
  }
  function drawArrow(ctx, dir, x, y) {
    ctx.save();
    ctx.fillStyle = INK;
    var widths = (dir === 'right' || dir === 'left') ? [1, 2, 3, 2, 1] : dir === 'up' ? [1, 3, 5] : [5, 3, 1];
    for (var r = 0; r < widths.length; r++) {
      var w = widths[r];
      var ox;
      if (dir === 'right') ox = x;
      else if (dir === 'left') ox = x + (3 - w);
      else ox = x + Math.floor((5 - w) / 2);
      ctx.fillRect(ox, y + r, w, 1);
    }
    ctx.restore();
  }
  function textWidth(text, small) {
    if (!text) return 0;
    var f = fontInfo(small);
    return text.length * f.adv - 1;
  }
  function drawText(ctx, text, x, y, small, color) {
    if (!text) return x;
    return x + PF.drawText(ctx, text, x, y, { font: small ? '4x6' : '5x7', color: color || INK, scale: 1, spacing: 1 }) + 1;
  }
  function drawTextRight(ctx, text, right, y, small, color) {
    var w = textWidth(text, small);
    drawText(ctx, text, right - w, y, small, color);
    return right - w;
  }
  function supText(op) {
    switch (op) {
      case 'sq': return '2';
      case 'cube': return '3';
      case 'inv': return '-1';
      case 'fact': return '!';
      case 'pct': return '%';
      case 'dms': return '\u00b0';
      default: return '';
    }
  }
  function funcBase(name) {
    var map = { asin: ['sin', '-1'], acos: ['cos', '-1'], atan: ['tan', '-1'], asinh: ['sinh', '-1'], acosh: ['cosh', '-1'], atanh: ['tanh', '-1'] };
    if (map[name]) return map[name];
    return [name, ''];
  }

  /* Width measurement for the expression layout. */
  CasioView.prototype.measureSeq = function (tokens, small) {
    var self = this;
    var w = 0;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      w += self.measureToken(t, small);
    }
    return w;
  };

  CasioView.prototype.measureToken = function (t, small) {
    var self = this, f = fontInfo(small);
    switch (t.t) {
      case 'digit': return f.adv;
      case 'num': return textWidth(t.text !== undefined ? t.text : String(t.v), small) + 1;
      case 'op':
        if (t.op === '^') return 0;
        if (t.op === 'nPr' || t.op === 'nCr') return textWidth(t.op, small) + 4;
        return f.w + 3;
      case 'neg': return textWidth('-', small) + 1;
      case 'lparen': case 'rparen': case 'comma': return f.adv;
      case 'const':
        if (t.name === 'pi') return f.adv;
        if (t.name === 'e') return f.adv;
        if (t.name === 'Ans') return textWidth('Ans', small) + 1;
        return textWidth('Ran#', small) + 1;
      case 'var': return f.adv;
      case 'func': {
        var fb = funcBase(t.name);
        return textWidth(fb[0], small) + (fb[1] ? 2 * 5 + 1 : 0) + 1;
      }
      case 'post': {
        if (t.op.indexOf('drg:') === 0) return 11;
        var s = supText(t.op);
        return s ? Math.max(s.length * 5 - 1, 4) + 1 : 0;
      }
      case 'stat': {
        var txt = root.QalqEngines.CasioFx83ES.helpers.statDisplay(t.name);
        return self.measureRichStat(txt, small);
      }
      case 'frac': {
        var nw = Math.max(self.measureSeq(t.num.tokens, true), 6);
        var dw = Math.max(self.measureSeq(t.den.tokens, true), 6);
        return Math.max(nw, dw) + 4;
      }
      case 'mixed': {
        var ww = self.measureSeq(t.whole.tokens, small) + 2;
        var fw = Math.max(self.measureSeq(t.num.tokens, true), self.measureSeq(t.den.tokens, true), 6) + 4;
        return ww + fw;
      }
      case 'sqrt': {
        var bw = Math.max(self.measureSeq(t.body.tokens, small), 5);
        return 6 + bw + 2;
      }
      case 'root': {
        var iw = Math.max(self.measureSeq(t.index.tokens, true), 4);
        var bw2 = Math.max(self.measureSeq(t.body.tokens, small), 5);
        return iw + 2 + 6 + bw2 + 2;
      }
      case 'logbase': {
        var baseW = Math.max(self.measureSeq(t.base.tokens, true), 4);
        var argW = self.measureSeq(t.arg.tokens, small);
        return textWidth('log', small) + 1 + baseW + 1 + f.adv + argW + f.adv + 1;
      }
      case 'pow10': {
        var expW = Math.max(self.measureSeq(t.exp.tokens, true), 4);
        return textWidth('10', small) + 1 + expW + 1;
      }
      case 'expow': {
        var expW2 = Math.max(self.measureSeq(t.exp.tokens, true), 4);
        return f.adv + expW2 + 1;
      }
      case 'sci': {
        var expW3 = Math.max(self.measureSeq(t.exp.tokens, true), 4);
        return textWidth('\u00d710', small) + 1 + expW3 + 1;
      }
      case 'expo': {
        return Math.max(self.measureSeq(t.body.tokens, true), 4) + 1;
      }
      default: return 0;
    }
  };

  CasioView.prototype.measureRichStat = function (txt, small) {
    // Statistic labels are drawn as a single string (macron composition works).
    return textWidth(txt, small) + 1;
  };

  /*
   * Draw a container's tokens left-to-right starting at x on the given
   * baseline (top row of normal text).  Returns {x, cursorX}.
   */
  CasioView.prototype.drawSeq = function (ctx, container, x, baseY, small, cursorInfo, state) {
    var self = this;
    var tokens = container.tokens || [];
    var f = fontInfo(small);
    var cx = x;
    for (var i = 0; i <= tokens.length; i++) {
      if (cursorInfo && cursorInfo.container === container && cursorInfo.index === i) {
        if (self.cursorOn) {
          ctx.fillRect(cx, baseY - 2, 0.5, f.h + 4);
        }
        if (state) state.cursorX = cx;
        cx += 2;
      }
      if (i === tokens.length) break;
      cx = self.drawToken(ctx, tokens[i], cx, baseY, small, cursorInfo, state);
    }
    return { x: cx, cursorX: state ? state.cursorX : undefined };
  };

  CasioView.prototype.drawToken = function (ctx, t, x, baseY, small, cursorInfo, state) {
    var self = this;
    var f = fontInfo(small);
    switch (t.t) {
      case 'digit': drawText(ctx, t.ch, x, baseY, small); return x + f.adv;
      case 'num': {
        var txt = t.text !== undefined ? t.text : String(t.v);
        drawText(ctx, txt, x, baseY, small); return x + textWidth(txt, small) + 1;
      }
      case 'op': {
        if (t.op === '^') return x; // rendered by following expo token
        var opTxt = t.op === '×' ? '\u00d7' : t.op === '÷' ? '\u00f7' : t.op === '−' ? '\u2212' : t.op;
        var w = textWidth(opTxt, small);
        drawText(ctx, opTxt, x + 1, baseY, small);
        return x + w + 3;
      }
      case 'neg': drawText(ctx, '-', x, baseY, small); return x + textWidth('-', small) + 1;
      case 'lparen': drawText(ctx, '(', x, baseY, small); return x + f.adv;
      case 'rparen': drawText(ctx, ')', x, baseY, small); return x + f.adv;
      case 'comma': drawText(ctx, ',', x, baseY, small); return x + f.adv;
      case 'const': {
        if (t.name === 'pi') { drawText(ctx, '\u03c0', x, baseY, small); return x + f.adv; }
        if (t.name === 'e') { drawText(ctx, 'e', x, baseY, small); return x + f.adv; }
        if (t.name === 'Ans') { drawText(ctx, 'Ans', x, baseY, small); return x + textWidth('Ans', small) + 1; }
        drawText(ctx, 'Ran#', x, baseY, small); return x + textWidth('Ran#', small) + 1;
      }
      case 'var': drawText(ctx, t.name, x, baseY, small); return x + f.adv;
      case 'func': {
        var fb = funcBase(t.name);
        var absX = drawText(ctx, fb[0], x, baseY, small);
        if (fb[1]) {
          // -1 superscript in 4x6, raised above the line
          drawText(ctx, fb[1], absX, baseY - 3, true);
          absX += fb[1].length * 5 + 1;
        } else {
          absX += 1;
        }
        return absX;
      }
      case 'post': {
        if (t.op.indexOf('drg:') === 0) {
          var unit = t.op === 'drg:r' ? 'r' : t.op === 'drg:g' ? 'g' : '\u00b0';
          drawText(ctx, '\u25b8' + unit, x, baseY - 1, true);
          return x + 11;
        }
        var s = supText(t.op);
        if (!s) return x;
        if (s === '!') { drawText(ctx, '!', x, baseY - 2, true); return x + 6; }
        drawText(ctx, s, x, baseY - 3, true);
        return x + Math.max(s.length * 5 - 1, 4) + 1;
      }
      case 'stat': {
        var txt = root.QalqEngines.CasioFx83ES.helpers.statDisplay(t.name);
        drawText(ctx, txt, x, baseY, small);
        return x + textWidth(txt, small) + 1;
      }
      case 'frac': {
        var nw = Math.max(self.measureSeq(t.num.tokens, true), 6);
        var dw = Math.max(self.measureSeq(t.den.tokens, true), 6);
        var w = Math.max(nw, dw) + 4;
        var barY = baseY + (small ? 2 : 3);
        var numY = barY - 6 - 1;
        var denY = barY + 2;
        self.drawSeq(ctx, t.num, x + 2 + Math.floor((w - 4 - nw) / 2), numY, true, cursorInfo, state);
        ctx.fillRect(x + 1, barY, w - 2, 1);
        self.drawSeq(ctx, t.den, x + 2 + Math.floor((w - 4 - dw) / 2), denY, true, cursorInfo, state);
        return x + w;
      }
      case 'mixed': {
        var wx = self.drawSeq(ctx, t.whole, x, baseY + 3, true, cursorInfo, state).x;
        // Draw fraction slightly smaller aligned with whole
        var fake = { t: 'frac', num: t.num, den: t.den };
        return self.drawToken(ctx, fake, wx + 1, baseY + (small ? 0 : 1), true, cursorInfo, state);
      }
      case 'sqrt': {
        var bw = Math.max(self.measureSeq(t.body.tokens, small), 5);
        drawText(ctx, '\u221a', x, baseY, small);
        // overbar
        ctx.fillRect(x + 5, baseY - 1, bw + 3, 1);
        self.drawSeq(ctx, t.body, x + 6, baseY, small, cursorInfo, state);
        return x + 6 + bw + 2;
      }
      case 'root': {
        var iw = Math.max(self.measureSeq(t.index.tokens, true), 4);
        var bw2 = Math.max(self.measureSeq(t.body.tokens, small), 5);
        self.drawSeq(ctx, t.index, x, baseY - 3, true, cursorInfo, state);
        var rx = x + iw + 2;
        drawText(ctx, '\u221a', rx, baseY, small);
        ctx.fillRect(rx + 5, baseY - 1, bw2 + 3, 1);
        self.drawSeq(ctx, t.body, rx + 6, baseY, small, cursorInfo, state);
        return rx + 6 + bw2 + 2;
      }
      case 'logbase': {
        var baseW = Math.max(self.measureSeq(t.base.tokens, true), 4);
        var argW = self.measureSeq(t.arg.tokens, small);
        var lx = drawText(ctx, 'log', x, baseY, small);
        self.drawSeq(ctx, t.base, lx, baseY + 2, true, cursorInfo, state);
        lx += baseW + 1;
        drawText(ctx, '(', lx, baseY, small); lx += f.adv;
        self.drawSeq(ctx, t.arg, lx, baseY, small, cursorInfo, state); lx += argW;
        drawText(ctx, ')', lx, baseY, small); lx += f.adv;
        return lx + 1;
      }
      case 'pow10': {
        var ew = Math.max(self.measureSeq(t.exp.tokens, true), 4);
        var px = drawText(ctx, '10', x, baseY, small);
        self.drawSeq(ctx, t.exp, px, baseY - 3, true, cursorInfo, state);
        return px + ew + 1;
      }
      case 'expow': {
        var ew2 = Math.max(self.measureSeq(t.exp.tokens, true), 4);
        var ex = drawText(ctx, 'e', x, baseY, small);
        self.drawSeq(ctx, t.exp, ex, baseY - 3, true, cursorInfo, state);
        return ex + ew2 + 1;
      }
      case 'sci': {
        var ew3 = Math.max(self.measureSeq(t.exp.tokens, true), 4);
        var sx = drawText(ctx, '\u00d710', x, baseY, small);
        self.drawSeq(ctx, t.exp, sx, baseY - 3, true, cursorInfo, state);
        return sx + ew3 + 1;
      }
      case 'expo': {
        var ew4 = Math.max(self.measureSeq(t.body.tokens, true), 4);
        self.drawSeq(ctx, t.body, x, baseY - 3, true, cursorInfo, state);
        return x + ew4 + 1;
      }
      default: return x;
    }
  };

  /* ================================================================== */
  /* Status bar and main screen drawing                                   */
  /* ================================================================== */

  CasioView.prototype.drawStatus = function (ctx, d) {
    var ind = d.indicators || {};
    var y = 2;
    var arrows = ind.arrows || {};
    var angleOn = this.engine.calcMode !== 'TABLE';
    var slots = [
      { t: 'S', box: true, on: !!ind.shift },
      { t: 'A', box: true, on: !!ind.alpha },
      { t: 'M', on: !!ind.m },
      { t: 'STO', on: !!ind.sto },
      { t: 'RCL', on: !!ind.rcl },
      { t: 'STAT', on: !!ind.stat },
      { t: 'CMPLX', on: false },
      { t: 'MAT', on: false },
      { t: 'VCT', on: false },
      { t: 'D', box: true, on: angleOn && ind.angle === 'D' },
      { t: 'R', box: true, on: angleOn && ind.angle === 'R' },
      { t: 'G', box: true, on: angleOn && ind.angle === 'G' },
      { t: 'FIX', on: !!ind.fix },
      { t: 'SCI', on: !!ind.sci },
      { t: 'Math', on: !!ind.math && this.engine.calcMode !== 'TABLE' },
      { arrows: true, on: !!(arrows.up || arrows.down) },
      { t: 'Disp', on: !!ind.disp }
    ];
    var widths = [];
    var total = 0;
    for (var i = 0; i < slots.length; i++) {
      var sl = slots[i];
      var w = sl.arrows ? 11 : sl.box ? 6 : sl.t.length * 4;
      widths.push(w);
      total += w;
    }
    var gap = slots.length > 1 ? (190 - total) / (slots.length - 1) : 0;
    function drawBox(x) {
      ctx.fillStyle = INK;
      ctx.fillRect(x, y - 1, 6, 1);
      ctx.fillRect(x, y + 6, 6, 1);
      ctx.fillRect(x, y - 1, 1, 8);
      ctx.fillRect(x + 5, y - 1, 1, 8);
    }
    function drawTriangle(x, up, color) {
      ctx.fillStyle = color;
      var rows = up ? [1, 3, 5] : [5, 3, 1];
      for (var r = 0; r < rows.length; r++) {
        var w = rows[r];
        ctx.fillRect(x + Math.floor((5 - w) / 2), y + 1 + r, w, 1);
      }
    }
    var x = 1;
    for (var j = 0; j < slots.length; j++) {
      var slot = slots[j];
      if (slot.arrows) {
        if (arrows.down) drawTriangle(x, false, INK);
        if (arrows.up) drawTriangle(x + 6, true, INK);
      } else if (slot.on) {
        if (slot.box) {
          drawBox(x);
          PF.drawText(ctx, slot.t, x + 1, y, { font: '4x6', color: INK, scale: 1, spacing: 0 });
        } else {
          PF.drawText(ctx, slot.t, x, y, { font: '4x6', color: INK, scale: 1, spacing: 0 });
        }
      }
      x += widths[j] + gap;
    }
  };

  CasioView.prototype.drawMenu = function (ctx, screen) {
    var lines = screen.lines || [];
    var maxLen = 0;
    for (var m = 0; m < lines.length; m++) maxLen = Math.max(maxLen, lines[m].length);
    var useSmall = lines.length > 4 || maxLen > 16;
    var step;
    if (!useSmall) step = 8;
    else if (lines.length <= 4) step = 7;
    else step = 6;
    var y = 1;
    for (var i = 0; i < lines.length && y + (useSmall ? 6 : 7) <= 31; i++) {
      drawText(ctx, lines[i], 2, y, useSmall);
      y += step;
    }
  };

  CasioView.prototype.drawStatType = function (ctx, screen) {
    var labels = screen.labels || [];
    // Two columns of four rows at a 7-pixel pitch; the title is omitted so
    // every line keeps a clear dot row of spacing.
    for (var i = 0; i < labels.length; i++) {
      var col = i < 4 ? 0 : 1;
      var row = i % 4;
      var txt = labels[i];
      var x = col === 0 ? 3 : 50;
      var y = 4 + row * 7;
      drawText(ctx, txt, x, y, true);
    }
    var cur = screen.cursor || 0;
    var cx = (cur < 4 ? 1 : 48), cy = 4 + (cur % 4) * 7;
    ctx.fillRect(cx, cy, 1, 5);
    drawArrow(ctx, 'right', 90, 14);
  };

  CasioView.prototype.drawStatEditor = function (ctx, screen) {
    drawText(ctx, 'STAT ' + (screen.statTypeLabel || '').replace('1:1-VAR', '1-VAR'), 2, 4, true);
    var cols = screen.columns || ['X'];
    // Fixed column positions keep the narrow LCD readable.
    var colX = cols.length === 3 ? [4, 34, 62] : cols.length === 2 ? [4, 46] : [4];
    for (var h = 0; h < cols.length; h++) drawText(ctx, cols[h], colX[h], 11, true);
    var selectedRow = screen.row;
    var rowsCount = 2;
    var dataLen = screen.data.length;
    var start = 0;
    if (selectedRow >= rowsCount) start = selectedRow - rowsCount + 1;
    if (dataLen < rowsCount) start = 0;
    if (selectedRow === dataLen && dataLen >= rowsCount) start = dataLen - rowsCount + 1;
    for (var r = 0; r < rowsCount; r++) {
      var rowIdx = start + r;
      var row = screen.data[rowIdx];
      var y = 17 + r * 7;
      if (rowIdx === selectedRow) ctx.fillRect(1, y, 1, 5);
      var dataRow = row || { x: 0, y: 0, freq: 1 };
      for (var c2 = 0; c2 < cols.length; c2++) {
        var val = cols[c2] === 'X' ? dataRow.x : cols[c2] === 'Y' ? dataRow.y : dataRow.freq;
        var txt;
        if (rowIdx === selectedRow && screen.col === c2 && screen.buffer !== null) txt = screen.buffer;
        else if (!row && rowIdx > dataLen) txt = '';
        else txt = formatStatCell(val);
        if (txt.length > 6) txt = txt.slice(0, 6);
        if (rowIdx === selectedRow && screen.col === c2 && screen.buffer === null) {
          var uw = textWidth(txt, true);
          ctx.fillRect(colX[c2], y + 6, Math.max(uw, 4), 1);
          if (!screen.data[rowIdx]) txt = '';
        }
        drawText(ctx, txt, colX[c2], y, true);
      }
    }
  };

  function formatStatCell(v) {
    if (v === undefined || v === null) return '';
    if (Number.isInteger(v)) return String(v);
    return cleanNum(v);
  }
  function cleanNum(v) {
    var s = Number(v).toPrecision(7);
    if (s.indexOf('e') >= 0) return s;
    return s.replace(/\.?0+$/, '');
  }

  CasioView.prototype.drawTableSetup = function (ctx, screen) {
    drawText(ctx, 'TABLE  f(x)=', 2, 4, true);
    var fTxt = screen.fText || '';
    if (fTxt.length > 17) fTxt = fTxt.slice(-17);
    drawText(ctx, fTxt, 2, 11, true);
    drawText(ctx, screen.label, 2, 18, true);
    var inp = screen.input || '';
    drawText(ctx, inp, 2 + textWidth(screen.label, true) + 2, 18, false);
    drawText(ctx, '=', 86, 18, false);
  };

  CasioView.prototype.drawTableResult = function (ctx, screen) {
    drawText(ctx, 'x', 4, 4, true);
    var fx = 'f(x)';
    drawText(ctx, fx, 91 - textWidth(fx, true), 4, true);
    var rows = screen.rows || [];
    var selected = screen.scroll || 0;
    var start = Math.max(0, Math.min(selected, Math.max(0, rows.length - 3)));
    for (var i = 0; i < 3 && start + i < rows.length; i++) {
      var r = rows[start + i];
      var y = 11 + i * 7;
      if (start + i === selected) ctx.fillRect(0, y + 1, 1, 4);
      var xs = cleanNum(r.x);
      if (xs.length > 7) xs = xs.slice(0, 7);
      drawText(ctx, xs, 4, y, true);
      var ys = cleanNum(r.y);
      if (ys.length > 7) ys = ys.slice(0, 7);
      drawText(ctx, ys, 91 - textWidth(ys, true), y, true);
    }
  };

  CasioView.prototype.drawExprScreen = function (ctx, screen, d) {
    var editing = screen.editing;
    var rd = screen.resultData;
    if (editing) {
      // Expression editing: draw on wide offscreen and scroll to cursor.
      var off = this.offCtx;
      off.setTransform(1, 0, 0, 1, 0, 0);
      off.clearRect(0, 0, this.off.width, 62);
      off.setTransform(2, 0, 0, 2, 0, 0);
      var state = {};
      var res = this.drawSeq(off, screen.root, 2, 11, false, screen.cursor, state);
      var totalW = res.x - 2;
      var curX = state.cursorX === undefined ? res.x : state.cursorX;
      var offset = 0;
      if (totalW > 92) {
        if (curX > 92) offset = Math.min(totalW - 88, curX - 84);
        else if (curX < 4) offset = Math.max(0, curX - 4);
        if (offset > totalW - 92) offset = Math.max(0, totalW - 92);
      }
      offset = Math.max(0, Math.min(offset, Math.max(0, this.off.width - 96)));
      // Copy only the expression region (rows 7..30) so the status bar survives.
      ctx.drawImage(this.off, offset * 2, 14, 192, 48, 0, 7, 96, 24);
      // Scroll arrows sit at the right end of the status bar and appear only
      // when part of the expression is scrolled out of view. They are drawn
      // at the same half-dot scale as the annunciators.
      if (offset > 0) {
        ctx.save(); ctx.scale(0.5, 0.5);
        drawArrow(ctx, 'left', 172, 4);
        ctx.restore();
      }
      if (totalW - offset > 92) {
        ctx.save(); ctx.scale(0.5, 0.5);
        drawArrow(ctx, 'right', 184, 4);
        ctx.restore();
      }
      return;
    }
    if (!rd) return;
    // Result screen: pick natural/compact layout.
    var info = screen.resultInfo;
    var tall = info && (info.kind === 'fraction' || info.kind === 'mixed' || info.kind === 'piFrac' || (info.kind === 'sqrt' && info.d > 1));
    // Top expression: use the smaller 4x6 face when the full expression
    // would not fit across the 96-dot screen (rather than hiding its left end).
    var off2 = this.offCtx;
    off2.setTransform(1, 0, 0, 1, 0, 0);
    off2.clearRect(0, 0, this.off.width, 62);
    off2.setTransform(2, 0, 0, 2, 0, 0);
    var expr = rd.tokens || [];
    var normalW = this.measureSeq(expr, false);
    var useSmall = !!tall || normalW > 92;
    var baseY = tall ? 7 : (useSmall ? 8 : 12);
    if (tall) baseY = 7;
    var res2 = this.drawSeq(off2, { tokens: expr }, 2, baseY, useSmall, null, null);
    var wExpr = res2.x - 2;
    var offX = wExpr > 92 ? Math.max(0, wExpr - 92) : 0;
    // Copy only rows 7..(14 or 21); status bar remains untouched.
    if (tall) {
      ctx.clearRect(0, 7, 96, 24);
      ctx.drawImage(this.off, offX * 2, 14, 192, 16, 0, 7, 96, 8);
      this.drawNaturalResult(ctx, info);
    } else {
      ctx.clearRect(0, 7, 96, 24);
      ctx.drawImage(this.off, offX * 2, 14, 192, 30, 0, 7, 96, 15);
      if (info) this.drawInlineResult(ctx, info);
    }
  };

  CasioView.prototype.drawInlineResult = function (ctx, info) {
    // Draw on rows 23-29, right-aligned.
    var baseY = 23;
    var right = 94;
    if (info.kind === 'decimal' || info.kind === 'dms') {
      var txt = info.text;
      var w = textWidth(txt, false);
      if (w > 92) {
        drawTextRight(ctx, txt, right, 24, true);
      } else {
        drawTextRight(ctx, txt, right, baseY, false);
      }
      return;
    }
    if (info.kind === 'sci') {
      var mant = (info.sign ? '-' : '') + info.mant + '\u00d710';
      var expTxt = String(Math.abs(info.exp));
      if (info.exp < 0) expTxt = '-' + expTxt;
      var expW = textWidth(expTxt, true);
      var mw = textWidth(mant, false);
      var total = mw + 2 + expW;
      var x = right - total;
      if (x < 1) { // shrink to small font
        var mwS = textWidth(mant, true);
        x = right - (mwS + 2 + expW);
        drawText(ctx, mant, x, 24, true);
        drawText(ctx, expTxt, x + mwS + 2, 21, true);
      } else {
        drawText(ctx, mant, x, baseY, false);
        drawText(ctx, expTxt, x + mw + 2, baseY - 3, true);
      }
      return;
    }
    // simple exact forms (integer pi, integer sqrt, sum)
    var s = root.QalqEngines.CasioFx83ES.helpers.exactInfoSummary(info);
    if (s.length <= 15) drawTextRight(ctx, s, right, baseY, false);
    else drawTextRight(ctx, s, right, baseY + 1, true);
  };

  CasioView.prototype.drawNaturalResult = function (ctx, info) {
    // Natural stacked result occupying rows 15..30 (height ~15).
    var right = 94;
    var barY = 22;
    var numY = 15, denY = 24;
    if (info.kind === 'fraction' || info.kind === 'piFrac') {
      var num = info.kind === 'piFrac' ? (info.n === 1 ? '\u03c0' : info.n + '\u03c0') : String(info.n);
      var den = String(info.d);
      // allow 5x7 digits; if wider than 90, shrink to small font stacked at 16/25
      var nw = textWidth(num, false), dw = textWidth(den, false);
      var sign = info.sign ? '-' : '';
      var sw = sign ? 6 : 0;
      var w = Math.max(nw, dw) + 6 + sw;
      var x0 = right - w;
      if (x0 < 1) {
        nw = textWidth(num, true); dw = textWidth(den, true);
        w = Math.max(nw, dw) + 6 + sw; x0 = Math.max(1, right - w);
        drawText(ctx, num, x0 + sw + Math.floor((Math.max(nw, dw) - nw) / 2), 16, true);
        ctx.fillRect(x0 + sw, 22, Math.max(nw, dw) + 4, 1);
        drawText(ctx, den, x0 + sw + Math.floor((Math.max(nw, dw) - dw) / 2), 25, true);
      } else {
        var cmax = Math.max(nw, dw);
        drawText(ctx, num, x0 + sw + Math.floor((cmax - nw) / 2), numY, false);
        drawText(ctx, den, x0 + sw + Math.floor((cmax - dw) / 2), denY, false);
        ctx.fillRect(x0 + sw, barY, cmax + 4, 1);
      }
      if (info.sign) drawText(ctx, '-', x0, 21, false);
      return;
    }
    if (info.kind === 'mixed') {
      var whole = String(info.whole) + (info.sign ? '' : '');
      var sign2 = info.sign ? '-' : '';
      var wtxt = sign2 + whole;
      var ntxt = String(info.n), dtxt = String(info.d);
      var ww = textWidth(wtxt, false);
      var fw = Math.max(textWidth(ntxt, false), textWidth(dtxt, false)) + 4;
      var totalW = ww + 3 + fw;
      var x = right - totalW;
      if (x < 1) {
        // tiny variant
        ww = textWidth(wtxt, true); fw = Math.max(textWidth(ntxt, true), textWidth(dtxt, true)) + 4;
        x = Math.max(1, right - (ww + 2 + fw));
        drawText(ctx, wtxt, x, 20, true);
        var fx = x + ww + 2;
        drawText(ctx, ntxt, fx + 1, 16, true);
        ctx.fillRect(fx, 22, Math.max(textWidth(ntxt, true), textWidth(dtxt, true)) + 2, 1);
        drawText(ctx, dtxt, fx + 1, 25, true);
      } else {
        drawText(ctx, wtxt, x, 20, false);
        var fx2 = x + ww + 3;
        var cw = Math.max(textWidth(ntxt, false), textWidth(dtxt, false));
        drawText(ctx, ntxt, fx2 + Math.floor((cw - textWidth(ntxt, false)) / 2), numY, false);
        ctx.fillRect(fx2, barY, cw + 4, 1);
        drawText(ctx, dtxt, fx2 + Math.floor((cw - textWidth(dtxt, false)) / 2), denY, false);
      }
      return;
    }
    if (info.kind === 'sqrt' && info.d > 1) {
      var coeff = (info.n === 1 ? '' : String(info.n)) + '\u221a' + info.r;
      var dstr = String(info.d);
      var cw2 = textWidth(coeff, false), dw2 = textWidth(dstr, false);
      var wS = Math.max(cw2, dw2) + 4;
      var sx = right - wS - (info.sign ? 6 : 0);
      if (sx < 1) {
        drawText(ctx, coeff, 2, 16, true);
        ctx.fillRect(2, 22, Math.max(textWidth(coeff, true), textWidth(dstr, true)) + 2, 1);
        drawText(ctx, dstr, 2, 25, true);
        return;
      }
      drawText(ctx, coeff, sx + 2 + Math.floor((Math.max(cw2, dw2) - cw2) / 2), numY, false);
      ctx.fillRect(sx + 2, barY, Math.max(cw2, dw2) + 2, 1);
      drawText(ctx, dstr, sx + 2 + Math.floor((Math.max(cw2, dw2) - dw2) / 2), denY, false);
      if (info.sign) drawText(ctx, '-', sx - 6, 21, false);
      return;
    }
    var txt = root.QalqEngines.CasioFx83ES.helpers.exactInfoSummary(info);
    drawTextRight(ctx, txt, right, 20, false);
  };

  CasioView.prototype.drawDisplay = function () {
    var ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 192, 62);
    var d = this.engine.getDisplay();
    if (!d.on) {
      return;
    }
    if (d.screen && d.screen.type !== 'expr') {
      if (d.screen.type !== 'menu') {
        ctx.save();
        this.drawStatus(ctx, d);
        ctx.restore();
      }
      ctx.save();
      ctx.scale(2, 2);
      switch (d.screen.type) {
        case 'menu': this.drawMenu(ctx, d.screen); break;
        case 'error':
          ctx.clearRect(0, 7, 96, 24);
          drawText(ctx, 'Err', 4, 12, false);
          drawText(ctx, d.screen.message || 'Math ERROR', 31, 13, true);
          break;
        case 'statType': this.drawStatType(ctx, d.screen); break;
        case 'statEditor': this.drawStatEditor(ctx, d.screen); break;
        case 'tableSetup': this.drawTableSetup(ctx, d.screen); break;
        case 'tableResult': this.drawTableResult(ctx, d.screen); break;
        default: break;
      }
      ctx.restore();
      return;
    }
    // Expression or result: draw the half-dot annunciator row at native
    // supersampled resolution, then the main dot-matrix area at 2x scale.
    ctx.save();
    this.drawStatus(ctx, d);
    ctx.restore();
    ctx.save();
    ctx.scale(2, 2);
    ctx.clearRect(0, 7, 96, 24);
    if (d.screen && d.screen.type === 'expr') this.drawExprScreen(ctx, d.screen, d);
    ctx.restore();
  };

  CasioView.prototype.render = function () {
    var d = this.engine.getDisplay();
    this.root.classList.toggle('is-off', !d.on);
    this.indicators = d.indicators;
    this.drawDisplay();
    this.root.setAttribute('aria-label', 'Casio fx-83ES display: ' + (d.on ? d.summary : 'off'));
  };

  CasioView.prototype.getSummary = function () {
    var d = this.engine.getDisplay();
    if (!d.on) return 'Display off';
    var body = (d.summary || '').trim();
    if (!body) body = (d.screen && d.screen.editing) ? 'Ready for input' : 'Display ready';
    var s = this.engine.calcMode + ' mode. ' + body;
    if (this.engine.shift) s += ', SHIFT armed';
    if (this.engine.alpha) s += ', ALPHA armed';
    return s;
  };

  CasioView.prototype.fit = function (w, h) {
    C.fitCalculator(this.fitEl, this.root, CasioView.DESIGN.w, CasioView.DESIGN.h, w, h);
  };

  CasioView.prototype.keyboardMap = function (ev) {
    var k = ev.key;
    if (/^[0-9]$/.test(k)) return k;
    if (k === '.') return 'dot';
    if (k === '+') return 'add';
    if (k === '-') return 'sub';
    if (k === '*') return 'mul';
    if (k === '/') return 'div';
    if (k === 'Enter' || k === '=') return 'equals';
    if (k === 'Backspace') return 'del';
    if (k === 'Escape') return 'ac';
    if (k === 'Delete') return 'on';
    if (k === '(') return 'lparen';
    if (k === ')') return 'rparen';
    if (k === 'ArrowLeft') return 'replay-left';
    if (k === 'ArrowRight') return 'replay-right';
    if (k === 'ArrowUp') return 'replay-up';
    if (k === 'ArrowDown') return 'replay-down';
    if (k === 'm' || k === 'M') return 'mode';
    if (k === 'h' || k === 'H') return 'hyp';
    if (k === 'l' || k === 'L') return 'log';
    if (k === 'n' || k === 'N') return 'ln';
    if (k === 'q' || k === 'Q') return 'sq';
    if (k === 'r' || k === 'R') return 'sqrt';
    if (k === 'p' || k === 'P') return 'pow';
    if (k === 'f' || k === 'F') return 'frac';
    if (k === 's' || k === 'S') return 'sin';
    if (k === 'c' || k === 'C') return 'cos';
    if (k === 't' || k === 'T') return 'tan';
    if (k === 'e' || k === 'E') return 'exp10';
    return null;
  };

  root.QalqViews.CasioView = CasioView;
})(typeof globalThis !== 'undefined' ? globalThis : this);
