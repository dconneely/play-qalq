/* Shared view helpers: seven-segment digits, DOM utilities, key flashes. */
(function (root) {
  'use strict';
  root.QalqViews = root.QalqViews || {};

  var SEGMENTS = {
    a: '9,4 47,4 41,11 15,11',
    b: '50,8 50,47 43,42 43,15',
    c: '50,53 50,92 43,85 43,58',
    d: '9,96 47,96 41,89 15,89',
    e: '6,53 13,58 13,85 6,92',
    f: '6,8 13,15 13,42 6,47',
    g: '9,50 15,46 41,46 47,50 41,54 15,54'
  };
  var DIGIT_SEGMENTS = {
    '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
    '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
    'A': 'abcefg', 'b': 'cdefg', 'C': 'adef', 'd': 'bcdeg', 'E': 'adefg', 'F': 'aefg',
    'r': 'eg', 'L': 'def', 'n': 'ceg', 'o': 'cdeg', 'P': 'abefg', 'S': 'afgcd', 't': 'defg', 'u': 'bcde', 'y': 'bcdfg',
    '-': 'g', ' ': ''
  };
  var SEG_ORDER = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

  function segDigitSVG(extraClass) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 56 100');
    svg.setAttribute('class', 'seg7 ' + (extraClass || ''));
    svg.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < SEG_ORDER.length; i++) {
      var k = SEG_ORDER[i];
      var poly = document.createElementNS(ns, 'polygon');
      poly.setAttribute('points', SEGMENTS[k]);
      poly.setAttribute('data-seg', k);
      poly.setAttribute('class', 'seg seg-' + k);
      svg.appendChild(poly);
    }
    return svg;
  }

  function setSegDigit(svg, ch, on) {
    var map = DIGIT_SEGMENTS[ch] || '';
    var polys = svg.querySelectorAll('polygon');
    for (var i = 0; i < polys.length; i++) {
      var k = polys[i].getAttribute('data-seg');
      var lit = on !== false && map.indexOf(k) >= 0;
      polys[i].classList.toggle('on', lit);
      polys[i].style.display = (ch === ' ' || ch === '') ? 'none' : '';
    }
  }

  function segDotSVG(extraClass) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('class', 'seg-dot ' + (extraClass || ''));
    svg.setAttribute('aria-hidden', 'true');
    var r = document.createElementNS(ns, 'circle');
    r.setAttribute('cx', '10'); r.setAttribute('cy', '10'); r.setAttribute('r', '6');
    r.setAttribute('class', 'seg-dot-dot');
    svg.appendChild(r);
    return svg;
  }

  function segMinusSVG(extraClass) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 56 100');
    svg.setAttribute('class', 'seg-minus ' + (extraClass || ''));
    svg.setAttribute('aria-hidden', 'true');
    var poly = document.createElementNS(ns, 'polygon');
    poly.setAttribute('points', '8,46 48,46 42,54 14,54');
    poly.setAttribute('class', 'seg seg-g');
    svg.appendChild(poly);
    return svg;
  }

  function setSegMinus(svg, on) {
    if (!svg) return;
    var p = svg.querySelector('polygon');
    if (p) p.classList.toggle('on', !!on);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  function flashButton(btn, ms) {
    if (!btn) return;
    btn.classList.add('is-active');
    clearTimeout(btn._flashTimer);
    btn._flashTimer = setTimeout(function () { btn.classList.remove('is-active'); }, ms || 130);
  }

  function fitCalculator(fitEl, innerEl, designW, designH, availW, availH) {
    var scale = Math.min(availW / designW, availH / designH);
    // Avoid sub-pixel blurring of thin borders and keep a sensible upper bound.
    scale = Math.max(0.2, Math.min(1.35, scale));
    fitEl.style.width = Math.round(designW * scale) + 'px';
    fitEl.style.height = Math.round(designH * scale) + 'px';
    innerEl.style.transform = 'scale(' + scale + ')';
    return scale;
  }

  root.QalqViews.common = {
    segDigitSVG: segDigitSVG,
    setSegDigit: setSegDigit,
    segDotSVG: segDotSVG,
    segMinusSVG: segMinusSVG,
    setSegMinus: setSegMinus,
    esc: esc,
    flashButton: flashButton,
    fitCalculator: fitCalculator
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
