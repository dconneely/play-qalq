/* QALQ application shell: collection rail, stage, field notes, sound and demos. */
(function () {
  'use strict';

  var CALCS = [
    {
      id: 'hp-35',
      railBrand: 'Hewlett-Packard',
      railModel: 'HP-35',
      brand: 'Hewlett-Packard &middot; United States &middot; 1972',
      title: 'Hewlett-Packard HP-35',
      blurb: 'The HP-35 was the first handheld scientific calculator: a shirt-pocket machine with a sloping wedge case, red LED digits and RPN logic. It replaced the slide rule for a generation of engineers with trigonometric, logarithmic, exponential and power functions over a full two-hundred-decade range, plus a four-register operational stack and one constant-storage register.',
      facts: [
        ['Display', 'Red LED; 10-digit mantissa + 2-digit exponent'],
        ['Logic', 'RPN; four-register stack and one storage register'],
        ['Precision', '10 significant digits; 200-decade range'],
        ['Introduced', '1972; first production &quot;Red Dot&quot; version']
      ],
      hint: 'Enter numbers in RPN order: value, ENTER, next value, operator. CHS changes sign; arc prefixes sin, cos and tan for their inverses.',
      keyboard: [
        ['0-9 .', 'Digits'], ['+ &minus; * /', 'Operators'], ['Enter', 'ENTER&uarr;'],
        ['Backspace / Del', 'CLX'], ['Esc', 'CLR'], ['E', 'EEX'], ['H', 'CHS'], ['P', '&pi;'],
        ['X', 'e<sup>x</sup>'], ['^', 'x<sup>y</sup>'], ['S / C / T', 'Sin / Cos / Tan'],
        ['A', 'arc'], ['L / N', 'log / ln'], ['Q / I', '&radic;x / 1/x'],
        ['B / D', 'x&#8644;y / R&#8595;'], ['M / K', 'STO / RCL'], ['W', 'Power switch']
      ],
      demos: [
        { name: 'Stack arithmetic (RPN)', notation: '3 ENTER 4 × 5 ENTER 6 × + = 42', keys: ['3', 'enter', '4', 'mul', '5', 'enter', '6', 'mul', 'add'] },
        { name: 'Powers: 2 to the 7th', notation: '7 ENTER 2 xʸ = 128', keys: ['7', 'enter', '2', 'pow'] },
        { name: 'Scientific notation', notation: '987654² = 9.754604237 × 10¹¹', keys: ['9', '8', '7', '6', '5', '4', 'enter', 'mul'] },
        { name: 'Trigonometry in degrees', notation: 'sin 30.5° = .507538363', keys: ['3', '0', 'dot', '5', 'sin'] },
        { name: 'Storage register', notation: '25 STO 1 RCL ÷ = .04', keys: ['2', '5', 'sto', '1', 'rcl', 'div'] }
      ]
    },
    {
      id: 'ti-51-iii',
      railBrand: 'Texas Instruments',
      railModel: 'TI-51-III',
      brand: 'Texas Instruments &middot; United States &middot; 1977',
      title: 'Texas Instruments TI-51-III',
      blurb: 'The TI-51-III is the European version of the TI-55: an Algebraic Operating System scientific calculator in the bulky Majestic wedge housing. Its red LED stick shows an eight-digit mantissa and a two-digit exponent, while inside are ten memories, statistics and linear regression, unit and coordinate conversions, and a 32-step merged-keystroke program store. Second functions are printed in cream above the keys, with conversions in cyan and CA in green.',
      facts: [
        ['Display', 'Red LED; 8-digit mantissa + 2-digit exponent'],
        ['Logic', 'AOS; 9 parentheses and 4 pending operations'],
        ['Memory', '10 registers; 32-step merged-keystroke programming'],
        ['Introduced', '1977; European version of the TI-55']
      ],
      hint: 'Enter expressions as written, then press =. 2nd selects the legend above a key and INV reverses it; the slide switch on the display module is the power control.',
      keyboard: [
        ['0-9 .', 'Digits'], ['+ &minus; * /', 'Operators'], ['Enter / =', 'Equals'],
        ['( )', 'Parentheses'], ['N', '2nd'], ['I', 'INV'], ['S / C / T', 'Sin / Cos / Tan'],
        ['L', 'Lnx'], ['E', 'e<sup>x</sup>'], ['R', '&radic;x'], ['Q', 'x&sup2;'], ['X', 'x&#8644;y'], ['V', 'y<sup>x</sup>'],
        ['A', 'Percentage'], ['H', '+/−'], ['J', '&Sigma;+'], ['Backspace / Esc', 'CE / CLR'], ['P', 'Power switch']
      ],
      demos: [
        { name: 'Hierarchy in action', notation: '4 ÷ 5 x² × 7 + 3 × .5 yˣ 60 cos =', keys: ['4', 'div', '5', 'x2', 'mul', '7', 'add', '3', 'mul', 'dot', '5', 'pow', '6', '0', 'cos', 'equals'] },
        { name: 'Percentage add-on', notation: '45 + 5 % =', keys: ['4', '5', 'add', '5', 'pct', 'equals'] },
        { name: 'Slope of paired data', notation: '(1, 2) (2, 4) Σ+ 2nd ÷', keys: ['1', 'xy', '2', 'splus', '2', 'xy', '4', 'splus', 'second', 'div'] },
        { name: 'Polar to rectangular', notation: '10 x⇄y 30 2nd x⇄y x⇄y', keys: ['1', '0', 'xy', '3', '0', 'second', 'xy', 'xy'] }
      ]
    },
    {
      id: 'casio-fx-570c',
      railBrand: 'Casio',
      railModel: 'fx-570C',
      brand: 'Casio Computer Co. &middot; Japan &middot; 1985',
      title: 'Casio fx-570C',
      blurb: 'A slim scientific from the mid-1980s with a pale silver-grey deck, charcoal keypad and a 10+2 digit grey-green LCD. Behind the simple algebraic keyboard sit fractions, percentages, sexagesimal values, six pending operation levels, up to eighteen nested parentheses, binary/octal/decimal/hexadecimal logic and arithmetic, nine physical constants, six constant memories, statistics and linear regression.',
      facts: [
        ['Display', 'Grey-green LCD; 10-digit mantissa + 2-digit exponent'],
        ['Modes', 'COMP, BASE-N, LR and SD; degrees, radians or grads'],
        ['Memory', '1 independent memory, 6 constant memories, 9 constants'],
        ['Sold', '1985&ndash;1989; 44 keys and 60 functions']
      ],
      hint: 'Enter expressions as written and press =. Brown legends need SHIFT; MODE selects COMP, BASE-N, LR, SD, angle unit and display format.',
      keyboard: [
        ['0-9 .', 'Digits'], ['+ &minus; * /', 'Operators'], ['Enter / =', 'Equals'],
        ['( )', 'Parentheses'], ['Backspace', 'Backspace'], ['Esc', 'AC'], ['Delete', 'C'],
        ['S / C / T', 'Sin / Cos / Tan'], ['L / N', 'Log / Ln'], ['Q / R / I', 'x&sup2; / &radic; / 1/x'],
        ['P', 'x<sup>y</sup>'], ['E', 'EXP'], ['F', 'Fraction'], ['D', 'DMS'], ['H', 'Hyp'],
        ['M', 'MODE'], ['K', 'Kout'], ['Shift + digit?', 'Use the keypad for brown SHIFT functions']
      ],
      demos: [
        { name: 'Algebraic precedence', notation: '23 + 4.5 − 53 =', keys: ['2', '3', 'add', '4', 'dot', '5', 'sub', '5', '3', 'equals'] },
        { name: 'Fractions and mixed numbers', notation: '4 5/6 × (3 1/4 + 1 2/3) ÷ 7 8/9 =', keys: ['4', 'frac', '5', 'frac', '6', 'mul', 'lparen', '3', 'frac', '1', 'frac', '4', 'add', '1', 'frac', '2', 'frac', '3', 'rparen', 'div', '7', 'frac', '8', 'frac', '9', 'equals'] },
        { name: 'Trigonometry with DMS', notation: 'cos 63°52′41″ =', keys: ['6', '3', 'dms', '5', '2', 'dms', '4', '1', 'dms', 'cos'] },
        { name: 'Percentage add-on', notation: '2500 + 15 % =', keys: ['2', '5', '0', '0', 'add', '1', '5', 'shift', 'equals'] },
        { name: 'Binary conversion and AND', notation: '1010 AND 1100 = 1000', keys: ['mode', '1', 'shift', 'eng', '1', '0', '1', '0', 'sqrt', '1', '1', '0', '0', 'equals'] }
      ]
    },
    {
      id: 'sharp-el-5020',
      railBrand: 'Sharp',
      railModel: 'EL-5020',
      brand: 'Sharp Corporation &middot; Japan &middot; 1993',
      title: 'Sharp EL-5020',
      blurb: 'A slim, serious scientific from Sharp with a hybrid LCD: ten seven-segment digits and two exponent digits beside a dot-matrix Formula Window that shows the function or prompt. The EL-5020 is a formula-entry machine with five modes, fractions, sexagesimal arithmetic, binary/octal/hexadecimal logic, statistics, Simpson integration and 40 steps of algebraic expression programming.',
      facts: [
        ['Display', 'Mixed segment and dot-matrix LCD; 10+2 digits'],
        ['Modes', 'Normal, AER, &int;dx, STAT 1, STAT 2'],
        ['Memory', 'A&ndash;F temporary registers and independent M'],
        ['Precision', '12 digits inside, 10 shown; 40 program steps']
      ],
      hint: 'Type the formula as written, then press =. Second functions are printed in gold; the blue labels are variables and statistics.',
      keyboard: [
        ['0-9 .', 'Digits'], ['+ &minus; * /', 'Operators'], ['Enter / =', 'Equals'],
        ['( )', 'Parentheses'], ['S', '2ndF'], ['A', 'Alpha'], ['M', 'Mode'],
        ['L', 'Log'], ['N', 'Ln'], ['Q', 'x²'], ['R', '&radic;'], ['P', 'yˣ'],
        ['C / T', 'Trig'], ['F', 'Fraction'], ['E', 'Exp'], ['Backspace', 'DEL'], ['Esc', 'ON/C']
      ],
      demos: [
        { name: 'Priority arithmetic', notation: '45 + 285 ÷ 3 =', keys: ['4', '5', 'add', '2', '8', '5', 'div', '3', 'equals'] },
        { name: 'Nested powers, left to right', notation: '12 yˣ 3 yˣ 4 x⁻¹ =', keys: ['1', '2', 'pow', '3', 'pow', '4', 'second', 'sq', 'equals'] },
        { name: 'Mixed fractions', notation: '3 a b/c 1 a b/c 2 + 4 a b/c 3 =', keys: ['3', 'frac', '1', 'frac', '2', 'add', '4', 'frac', '3', 'equals'] },
        { name: 'Simpson integral in AER', notation: '∫ from 2 to 8 of x² + 0.5x, n = 10', keys: ['mode', '1', 'alpha', 'mplus', 'sq', 'add', 'dot', '5', 'alpha', 'mplus', 'equals', 'mode', '2', '2', 'equals', '8', 'equals', '1', '0', 'equals'] }
      ]
    },
    {
      id: 'casio-fx-83es',
      railBrand: 'Casio',
      railModel: 'fx-83ES',
      brand: 'Casio Computer Co. &middot; Japan &middot; 2005',
      title: 'Casio fx-83ES',
      blurb: 'The classroom workhorse of the mid-2000s. Its 96 by 31 dot LCD shows fractions, roots, powers and logarithms as they look in a textbook, and the 15-digit engine can present answers as exact fractions, multiples of π or simplified surds. The calculator seen in the reference photograph, down to the tangle of π, e, sin and a long decimal answer.',
      facts: [
        ['Display', '96 &times; 31 dot matrix, Natural Display'],
        ['Modes', 'COMP, STAT and TABLE'],
        ['Engine', '15 internal digits, 10 shown; 249 functions'],
        ['Power', 'One AAA battery (fx-83ES); 2005&ndash;2010']
      ],
      hint: 'Press = to evaluate. S⇔D toggles exact and decimal forms; colour-coded legends above keys need SHIFT (gold) or ALPHA (red).',
      keyboard: [
        ['0-9 .', 'Digits'], ['+ &minus; * /', 'Operators'], ['Enter / =', 'Equals'],
        ['( )', 'Parentheses'], ['Arrows', 'Replay'], ['M', 'Mode'], ['F', 'Fraction'],
        ['S / C / T', 'Sin / Cos / Tan'], ['L / N', 'Log / Ln'], ['Q / R / P', 'x² / &radic; / x^'],
        ['E', '&times;10ˣ'], ['H', 'Hyp'], ['Backspace', 'DEL'], ['Esc', 'AC']
      ],
      demos: [
        { name: 'Natural arithmetic', notation: '7 × 8 − 4 × 5 =', keys: ['7', 'mul', '8', 'sub', '4', 'mul', '5', 'equals'] },
        { name: 'Exact fraction 1/2 + 1/3', notation: '1/2 + 1/3 = 5/6', keys: ['frac', '1', 'replay-right', '2', 'replay-right', 'add', 'frac', '1', 'replay-right', '3', 'replay-right', 'equals'] },
        { name: "The photograph's expression", notation: 'π/2 + 2e + (3sin(π)) in Radians', keys: ['shift', 'mode', '4', 'shift', 'exp10', 'div', '2', 'add', '2', 'alpha', 'exp10', 'add', 'lparen', '3', 'sin', 'shift', 'exp10', 'rparen', 'rparen', 'equals'] },
        { name: 'Surds: &radic;2 + &radic;8 = 3&radic;2', notation: '&radic;2 + &radic;8 =', keys: ['sqrt', '2', 'replay-right', 'add', 'sqrt', '8', 'replay-right', 'equals'] }
      ]
    }
  ];

  var CALC_BY_ID = {};
  CALCS.forEach(function (c) { CALC_BY_ID[c.id] = c; });

  var VIEW_CLASSES = {
    'hp-35': 'HP35View',
    'ti-51-iii': 'TIView',
    'casio-fx-570c': 'Casio570CView',
    'sharp-el-5020': 'SharpView',
    'casio-fx-83es': 'CasioView'
  };

  var STORAGE_KEY = 'qalq.selectedCalculator';
  var THEME_KEY = 'qalq.theme';
  var NOTES_KEY = 'qalq.notesOpen';
  var SOUND_KEY = 'qalq.soundOn';

  function readStoredCalc() {
    try {
      var id = window.localStorage.getItem(STORAGE_KEY);
      return CALC_BY_ID[id] ? id : null;
    } catch (e) {
      return null;
    }
  }

  function storeCalc(id) {
    try { window.localStorage.setItem(STORAGE_KEY, id); } catch (e) {}
  }

  function readStoredFlag(key, fallback) {
    try {
      var value = window.localStorage.getItem(key);
      if (value === 'true') return true;
      if (value === 'false') return false;
    } catch (e) {}
    return fallback;
  }

  function storeFlag(key, on) {
    try { window.localStorage.setItem(key, on ? 'true' : 'false'); } catch (e) {}
  }

  function readStoredTheme() {
    try {
      var theme = window.localStorage.getItem(THEME_KEY);
      return theme === 'light' || theme === 'dark' ? theme : null;
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme, persist) {
    theme = theme === 'light' ? 'light' : 'dark';
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    var btn = document.getElementById('themeToggle');
    if (btn) {
      var next = theme === 'light' ? 'dark' : 'light';
      var label = 'Switch to ' + next + ' mode';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
    if (persist) {
      try { window.localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    }
  }

  var appEl = document.getElementById('app');
  var stageInner = document.getElementById('stageInner');
  var calcHost = document.getElementById('calcHost');
  var calcList = document.getElementById('calcList');
  var statusText = document.getElementById('statusText');
  var toastEl = document.getElementById('toast');

  var state = {
    activeId: null,
    theme: 'dark',
    views: {},
    hosts: {},
    soundOn: true,
    busy: false,
    toastTimer: null
  };

  /* ------------------------------------------------------------------ */
  /* Mechanical key sound                                                */
  /* ------------------------------------------------------------------ */

  var audioCtx = null;
  var noiseBuffer = null;
  var SOUND_PROFILES = {
    hp: { freq: 1500, q: 1.1, dur: 0.04, vol: 0.16, thump: 210, thumpVol: 0.07 },
    switch: { freq: 520, q: 1.2, dur: 0.07, vol: 0.24, thump: 95, thumpVol: 0.18 },
    ti: { freq: 1700, q: 1.1, dur: 0.035, vol: 0.16, thump: 220, thumpVol: 0.07 },
    sharp: { freq: 1300, q: 1.3, dur: 0.04, vol: 0.16, thump: 190, thumpVol: 0.08 },
    casio: { freq: 1000, q: 1.0, dur: 0.045, vol: 0.15, thump: 175, thumpVol: 0.09 },
    casio570: { freq: 920, q: 1.1, dur: 0.048, vol: 0.15, thump: 165, thumpVol: 0.09 }
  };

  function ensureAudio() {
    if (!state.soundOn) return null;
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audioCtx = new AC(); } catch (e) { return null; }
      var len = Math.floor(audioCtx.sampleRate * 0.09);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      var data = noiseBuffer.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    }
    if (audioCtx.state === 'suspended') { audioCtx.resume().catch(function () {}); }
    return audioCtx;
  }

  function playClick(kind) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var p = SOUND_PROFILES[kind] || SOUND_PROFILES.casio;
    var now = ctx.currentTime;
    // Noise burst through a band-pass filter: the plastic click.
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = p.freq;
    filter.Q.value = p.q;
    var g = ctx.createGain();
    g.gain.setValueAtTime(p.vol, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + p.dur * 1.8);
    src.connect(filter); filter.connect(g); g.connect(ctx.destination);
    src.start(now);
    src.stop(now + p.dur * 2.2);
    // Low thump: the key bottoming out against the case.
    if (p.thump) {
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.thump, now);
      osc.frequency.exponentialRampToValueAtTime(p.thump * 0.55, now + p.dur * 1.5);
      var og = ctx.createGain();
      og.gain.setValueAtTime(p.thumpVol, now);
      og.gain.exponentialRampToValueAtTime(0.0005, now + p.dur * 1.6);
      osc.connect(og); og.connect(ctx.destination);
      osc.start(now); osc.stop(now + p.dur * 2);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Rail, notes and stage                                               */
  /* ------------------------------------------------------------------ */

  function buildRail() {
    calcList.innerHTML = '';
    CALCS.forEach(function (c) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calc-item';
      btn.setAttribute('data-id', c.id);
      btn.innerHTML =
        '<span class="ci-main"><span class="ci-name"><span class="ci-bullet" aria-hidden="true">&gt;</span><b>' + c.railBrand + '</b> ' + c.railModel + '</span></span>';
      btn.addEventListener('click', function () { selectCalc(c.id); btn.blur(); });
      calcList.appendChild(btn);
    });
  }

  function renderNotes(calc) {
    document.getElementById('notesBrand').innerHTML = calc.brand;
    document.getElementById('notesTitle').textContent = calc.title;
    document.getElementById('notesBlurb').textContent = calc.blurb;
    var facts = document.getElementById('notesFacts');
    facts.innerHTML = calc.facts.map(function (f) {
      return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>';
    }).join('');
    var keymap = document.getElementById('keymap');
    keymap.innerHTML = calc.keyboard.map(function (k) {
      return '<div><span class="kb-keys"><kbd>' + k[0] + '</kbd></span><span class="kb-desc">' + k[1] + '</span></div>';
    }).join('');
    var demos = document.getElementById('demos');
    demos.innerHTML = '';
    calc.demos.forEach(function (d) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'demo-btn';
      btn.innerHTML = '<span class="demo-play" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg></span>' +
        '<span class="demo-text"><span class="demo-name">' + d.name + '</span><code class="demo-seq">' + (d.notation || '') + '</code></span>';
      btn.addEventListener('click', function () { btn.blur(); runDemo(d, btn); });
      demos.appendChild(btn);
    });
  }

  function updateStageMeta(calc) {
    appEl.setAttribute('data-calc', calc.id);
    document.getElementById('hintText').textContent = calc.hint;
    document.title = calc.title + ' \u2014 QALQ';
  }

  function selectCalc(id, opts) {
    if (!CALC_BY_ID[id]) id = CALCS[0].id;
    if (state.activeId === id && !(opts && opts.force)) { fitActive(); return; }
    state.activeId = id;
    storeCalc(id);
    var calc = CALC_BY_ID[id];
    updateStageMeta(calc);
    renderNotes(calc);
    calcList.querySelectorAll('.calc-item').forEach(function (b) {
      var on = b.getAttribute('data-id') === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });
    // Lazy-create the view.
    if (!state.views[id]) {
      var host = document.createElement('div');
      host.className = 'calc-slot';
      host.setAttribute('data-id', id);
      calcHost.appendChild(host);
      state.hosts[id] = host;
      var Cls = window.QalqViews[VIEW_CLASSES[id]];
      var view = new Cls(host, {
        playClick: playClick,
        onChange: function (v) {
          if (state.activeId === id) statusText.textContent = v.getSummary();
        }
      });
      state.views[id] = view;
    }
    Object.keys(state.hosts).forEach(function (hid) {
      state.hosts[hid].classList.toggle('active', hid === id);
    });
    if ((!opts || opts.updateHash !== false) && location.hash !== '#' + id) {
      try { history.replaceState(null, '', '#' + id); } catch (e) {}
      if (location.hash !== '#' + id) location.hash = id;
    }
    fitActive();
    var v = state.views[id];
    statusText.textContent = v.getSummary();
    requestAnimationFrame(fitActive);
  }

  var fitQueued = false;
  function fitActive() {
    if (fitQueued) return;
    fitQueued = true;
    requestAnimationFrame(function () {
      fitQueued = false;
      var id = state.activeId;
      if (!id || !state.views[id]) return;
      var host = state.hosts[id];
      if (!host || !host.classList.contains('active')) return;
      var rect = stageInner.getBoundingClientRect();
      var style = getComputedStyle(stageInner);
      var padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      var padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      var w = Math.max(180, rect.width - padX);
      var h = Math.max(260, rect.height - padY);
      state.views[id].fit(w, h);
    });
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  function sleep(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

  function runDemo(demo, btn) {
    if (state.busy) return;
    var id = state.activeId;
    var view = state.views[id];
    if (!view) return;
    state.busy = true;
    btn.classList.add('running');
    try { view.reset(); } catch (e) {}
    statusText.textContent = 'Running: ' + demo.name;
    sleep(180).then(function () {
      var chain = Promise.resolve();
      demo.keys.forEach(function (key) {
        chain = chain.then(function () {
          view.press(key);
          statusText.textContent = view.getSummary();
          return sleep(key === 'shift' || key === 'second' || key === 'alpha' ? 170 : 230);
        });
      });
      return chain;
    }).then(function () {
      btn.classList.remove('running');
      state.busy = false;
      statusText.textContent = view.getSummary();
      showToast('Example complete \u2014 the display shows the result');
    }).catch(function () {
      btn.classList.remove('running');
      state.busy = false;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Toolbar and global keyboard                                         */
  /* ------------------------------------------------------------------ */

  function setSound(on, persist) {
    state.soundOn = on;
    var btn = document.getElementById('soundToggle');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('off', !on);
    if (persist) storeFlag(SOUND_KEY, on);
  }

  function setNotes(open, persist) {
    var btn = document.getElementById('notesToggle');
    appEl.classList.toggle('notes-hidden', !open);
    document.documentElement.setAttribute('data-notes', open ? 'true' : 'false');
    btn.setAttribute('aria-pressed', open ? 'true' : 'false');
    if (persist) storeFlag(NOTES_KEY, open);
    setTimeout(fitActive, 40);
  }

  function onKeyDown(ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var id = state.activeId;
    var view = state.views[id];
    if (!view) return;
    var t = ev.target;
    var tag = t && t.tagName ? t.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    // Let native activation work on focused real buttons/links for Enter/Space.
    if ((ev.key === 'Enter' || ev.key === ' ') && t && (tag === 'button' || tag === 'a')) return;
    var key = view.keyboardMap ? view.keyboardMap(ev) : null;
    if (!key) return;
    ev.preventDefault();
    if (state.busy) return;
    view.press(key);
    if (state.views[id]) statusText.textContent = view.getSummary();
  }

  function init() {
    applyTheme(readStoredTheme() || document.documentElement.getAttribute('data-theme') || 'dark', false);
    setSound(readStoredFlag(SOUND_KEY, true), false);
    buildRail();
    document.getElementById('themeToggle').addEventListener('click', function (ev) {
      applyTheme(state.theme === 'light' ? 'dark' : 'light', true);
      showToast(state.theme === 'light' ? 'Light mode' : 'Dark mode');
      ev.currentTarget.blur();
    });
    document.getElementById('soundToggle').addEventListener('click', function (ev) {
      setSound(!state.soundOn, true);
      if (state.soundOn) { ensureAudio(); showToast('Key sounds on'); } else showToast('Key sounds off');
      ev.currentTarget.blur();
    });
    document.getElementById('notesToggle').addEventListener('click', function (ev) {
      setNotes(appEl.classList.contains('notes-hidden'), true);
      ev.currentTarget.blur();
    });
    document.getElementById('notesClose').addEventListener('click', function (ev) {
      setNotes(false, true);
      ev.currentTarget.blur();
    });
    document.getElementById('resetCalc').addEventListener('click', function (ev) {
      var v = state.views[state.activeId];
      ev.currentTarget.blur();
      if (!v) return;
      v.reset();
      statusText.textContent = v.getSummary();
      showToast('Calculator reset');
    });
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', fitActive);
    window.addEventListener('hashchange', function () {
      var id = location.hash.replace(/^#/, '');
      if (CALC_BY_ID[id] && id !== state.activeId) selectCalc(id, { updateHash: false });
    });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { fitActive(); });
      ro.observe(stageInner);
      ro.observe(document.querySelector('.workspace'));
    }
    // Initial notes state: restore the saved choice; otherwise open on wide screens.
    setNotes(readStoredFlag(NOTES_KEY, window.innerWidth >= 1180), false);
    var startId = location.hash.replace(/^#/, '');
    if (!CALC_BY_ID[startId]) startId = readStoredCalc() || CALCS[0].id;
    selectCalc(startId, { force: true, updateHash: false });
    // Fonts and layout settle after first paint.
    setTimeout(fitActive, 120);
    window.addEventListener('load', fitActive);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
