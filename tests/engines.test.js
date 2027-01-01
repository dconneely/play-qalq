/* Dependency-free engine checks. Run with: node tests/engines.test.js */
'use strict';
var assert = require('assert');
var path = require('path');

var HP35 = require(path.join(__dirname, '..', 'js', 'engines', 'hp-35.js'));
var TI = require(path.join(__dirname, '..', 'js', 'engines', 'ti-51-iii.js'));
var Sharp = require(path.join(__dirname, '..', 'js', 'engines', 'sharp-el-5020.js'));
var Casio = require(path.join(__dirname, '..', 'js', 'engines', 'casio-fx-83es.js'));
var Casio570C = require(path.join(__dirname, '..', 'js', 'engines', 'casio-fx-570c.js'));

var passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok  ' + name); }
  catch (e) { console.error('FAIL ' + name); throw e; }
}
function run(Engine, keys, pre) {
  var e = new Engine();
  if (pre) pre(e);
  keys.forEach(function (k) { e.press(k); });
  return e;
}
function sharp(keys) { return run(Sharp, keys); }
function casio(keys) { return run(Casio, keys); }
function hp35(keys) { return run(HP35, keys); }
function ti(keys) { return run(TI, keys); }
function casio570(keys) { return run(Casio570C, keys); }

/* ------------------------------------------------------------------ */
/* HP-35                                                               */
/* ------------------------------------------------------------------ */

test('HP-35: RPN stack and manual arithmetic', function () {
  assert.strictEqual(hp35(['1', '2', 'enter', '3', 'add']).getDisplay().summary, '15.');
  assert.strictEqual(hp35(['3', 'enter', 'mul']).getDisplay().summary, '9.');
  assert.strictEqual(hp35(['3', 'enter', '4', 'mul', '5', 'enter', '6', 'mul', 'add']).getDisplay().summary, '42.');
  assert.strictEqual(hp35(['1', 'enter', '3', 'add', '5', 'add', '7', 'add', '9', 'add']).getDisplay().summary, '25.');
  assert.strictEqual(hp35(['3', 'enter', 'mul', '4', 'enter', 'mul', 'add', 'sqrt']).getDisplay().summary, '5.');
  assert.strictEqual(hp35(['3', 'enter', '4', 'div']).getDisplay().summary, '.75');
  assert.strictEqual(hp35(['2', '5', 'recip']).getDisplay().summary, '.04');
  assert.strictEqual(hp35(['3', 'enter', 'mul', 'pi', 'mul']).getDisplay().summary, '28.27433389');
  var big = hp35(['9', '8', '7', '6', '5', '4', 'enter', 'mul']);
  assert.strictEqual(big.getDisplay().summary, '9.754604237 11');
  big.press('recip');
  assert.strictEqual(big.getDisplay().summary, '1.025156916-12');
});

test('HP-35: entry display, EEX and number formats', function () {
  var e = hp35([]);
  assert.strictEqual(e.getDisplay().summary, '0.');
  assert.strictEqual(e.getDisplay().cells.length, 15);
  assert.strictEqual(hp35(['0', '0', '5', 'dot', '2', '0']).getDisplay().summary, '005.20');
  var ex = hp35(['1', '5', 'dot', '6', 'eex', '1', '2']);
  assert.strictEqual(ex.getDisplay().summary, '15.6 12');
  var neg = hp35(['9', 'dot', '1', '0', '9', 'eex', 'chs', '3', '1']);
  assert.strictEqual(neg.getDisplay().summary, '9.109-31');
  var ov = hp35(['1', 'eex', '9', '9', 'enter', '1', '0', 'mul']);
  assert.strictEqual(ov.getDisplay().summary, '9.999999999 99');
  var un = hp35(['1', 'eex', 'chs', '9', '9', 'enter', '1', '0', 'div']);
  assert.strictEqual(un.getDisplay().summary, '0.');
});

test('HP-35: stack rotation, storage register and trig T side effect', function () {
  var e = hp35(['1', 'enter', '2', 'enter', '3', 'enter', '4']);
  assert.strictEqual(e.getDisplay().summary, '4.');
  e.press('roll');
  assert.strictEqual(e.getDisplay().summary, '3.');
  e.press('roll');
  assert.strictEqual(e.getDisplay().summary, '2.');
  e.press('roll');
  assert.strictEqual(e.getDisplay().summary, '1.');
  e.press('roll');
  assert.strictEqual(e.getDisplay().summary, '4.');
  assert.deepStrictEqual(e.peekStack(), [4, 3, 2, 1]);
  assert.strictEqual(hp35(['5', '1', '2', 'enter', '9', 'recip', 'xy', 'pow']).getDisplay().summary, '2.');
  assert.strictEqual(hp35(['2', '5', 'sto', '1', 'rcl', 'div']).getDisplay().summary, '.04');
  assert.strictEqual(hp35(['2', '5', 'sto', '3', 'rcl', 'div']).getDisplay().summary, '.12');
  assert.strictEqual(hp35(['2', '5', 'sto', '9', 'rcl', 'div']).getDisplay().summary, '.36');
  assert.strictEqual(hp35(['2', '5', 'sto', 'rcl']).getDisplay().summary, '25.');
  var t = hp35(['1', 'enter', '2', 'enter', '3', 'enter', '4', 'sin']);
  var s = t.peekStack();
  assert.ok(Math.abs(s[0] - 0.06975647374) < 1e-11);
  assert.deepStrictEqual([s[1], s[2], s[3]], [3, 2, 2]);
});

test('HP-35: logarithms, powers, trigonometry and corrected errata', function () {
  assert.strictEqual(hp35(['5', 'ln']).getDisplay().summary, '1.609437912');
  assert.strictEqual(hp35(['2', 'dot', '0', '2', 'ln', 'exp']).getDisplay().summary, '2.02');
  assert.strictEqual(hp35(['7', 'enter', '2', 'pow']).getDisplay().summary, '128.');
  assert.strictEqual(hp35(['2', 'enter', '3', 'div', '8', 'pow']).getDisplay().summary, '4.');
  assert.strictEqual(hp35(['1', '7', 'enter', '1', 'dot', '0', '5', 'pow']).getDisplay().summary, '2.292018318');
  assert.strictEqual(hp35(['5', 'sqrt', 'enter', 'mul']).getDisplay().summary, '4.999999998');
  assert.strictEqual(hp35(['3', '0', 'dot', '5', 'sin']).getDisplay().summary, '.507538363');
  assert.strictEqual(hp35(['1', '5', '0', 'cos']).getDisplay().summary, '-.8660254038');
  assert.strictEqual(hp35(['2', '5', 'dot', '6', 'chs', 'tan']).getDisplay().summary, '-.4791197214');
  assert.strictEqual(hp35(['dot', '3', 'arc', 'sin']).getDisplay().summary, '17.45760312');
  assert.strictEqual(hp35(['dot', '7', 'chs', 'arc', 'cos']).getDisplay().summary, '134.427004');
  assert.strictEqual(hp35(['1', '0', 'dot', '2', 'arc', 'tan']).getDisplay().summary, '84.40066066');
  assert.strictEqual(hp35(['dot', '0', '0', '0', '2', 'arc', 'sin']).getDisplay().summary, '.011459156');
  assert.strictEqual(hp35(['dot', '0', '0', '0', '2', 'arc', 'cos']).getDisplay().summary, '89.98854084');
});

test('HP-35: errors, overflow, clear and power switch', function () {
  var e = hp35(['1', 'enter', '0', 'div']);
  assert.strictEqual(e.error, true);
  assert.strictEqual(e.getDisplay().error, true);
  assert.strictEqual(e.getDisplay().summary, '0.');
  e.press('5');
  assert.strictEqual(e.error, true);
  e.press('clx');
  assert.strictEqual(e.error, false);
  assert.strictEqual(e.getDisplay().summary, '0.');
  assert.strictEqual(hp35(['1', 'chs', 'sqrt']).getDisplay().error, true);
  assert.strictEqual(hp35(['0', 'ln']).getDisplay().error, true);
  assert.strictEqual(hp35(['2', 'arc', 'sin']).getDisplay().error, true);
  assert.strictEqual(hp35(['2', 'enter', '2', 'chs', 'pow']).getDisplay().error, true);
  assert.strictEqual(hp35(['9', '0', 'tan']).getDisplay().summary, '9.999999999 99');
  assert.strictEqual(hp35(['9', '0', 'sin']).getDisplay().summary, '1.');
  var ov = hp35(['1', 'eex', '9', '9', 'enter', '1', '0', 'mul']);
  assert.strictEqual(ov.getDisplay().summary, '9.999999999 99');
  var un = hp35(['1', 'eex', 'chs', '9', '9', 'enter', '1', '0', 'div']);
  assert.strictEqual(un.getDisplay().summary, '0.');
  var mem = hp35(['5', 'sto', 'clr', 'rcl']);
  assert.strictEqual(mem.getDisplay().summary, '0.');
  var clx = hp35(['5', 'sto', '4', 'clx', 'rcl']);
  assert.strictEqual(clx.getDisplay().summary, '5.');
  var off = hp35([]);
  off.press('power');
  assert.strictEqual(off.power, false);
  assert.strictEqual(off.getDisplay().on, false);
  off.press('9');
  assert.strictEqual(off.getDisplay().on, false);
  off.press('power');
  assert.strictEqual(off.power, true);
  assert.strictEqual(off.getDisplay().summary, '0.');
});

/* ------------------------------------------------------------------ */
/* Texas Instruments TI-51-III                                          */
/* ------------------------------------------------------------------ */

test('TI-51-III: AOS hierarchy and parentheses', function () {
  assert.strictEqual(ti(['4', 'div', '5', 'x2', 'mul', '7', 'add', '3', 'mul', 'dot', '5', 'pow', '6', '0', 'cos', 'equals']).getDisplay().text, '3.2413203');
  assert.strictEqual(ti(['lparen', '2', 'add', '3', 'rparen', 'mul', 'lparen', '4', 'sub', '1', 'rparen', 'equals']).getDisplay().text, '15.');
  assert.strictEqual(ti(['4', 'mul', 'lparen', '5', 'add', '9', 'rparen', 'equals']).getDisplay().text, '56.');
  assert.strictEqual(ti(['8', 'div', '2', 'xy', 'equals']).getDisplay().text, '0.25');
  var e = ti(['5', 'add', 'mul', '2', 'equals']);
  assert.strictEqual(e.getDisplay().mode, 'error');
  assert.strictEqual(e.getDisplay().message, 'Operation');
});

test('TI-51-III: functions, powers, roots and angle modes', function () {
  assert.strictEqual(ti(['2', 'dot', '8', '6', 'pow', 'dot', '4', '2', 'chs', 'equals']).getDisplay().text, '0.64317072');
  assert.strictEqual(ti(['2', 'pow', '1', '0', 'equals']).getDisplay().text, '1024.');
  assert.strictEqual(ti(['8', 'root', '3', 'equals']).getDisplay().text, '2.');
  assert.strictEqual(ti(['5', 'second', 'root']).getDisplay().text, '120.');
  assert.strictEqual(ti(['1', '0', 'second', 'lnx']).getDisplay().text, '1.');
  assert.strictEqual(ti(['1', 'dot', '2', 'lnx']).getDisplay().text, '0.18232156');
  assert.strictEqual(ti(['3', '0', 'sin']).getDisplay().text, '0.5');
  assert.strictEqual(ti(['6', '0', 'cos']).getDisplay().text, '0.5');
  assert.strictEqual(ti(['dot', '5', 'inv', 'sin']).getDisplay().text, '30.');
  assert.strictEqual(ti(['1', 'second', 'sin']).getDisplay().text, '1.1752012');
  assert.strictEqual(ti(['1', 'inv', 'second', 'sin']).getDisplay().text, '0.88137359');
  assert.strictEqual(ti(['second', 'rparen']).getDisplay().text, '3.1415927');
  var e = ti(['second', '8', 'second', 'rparen', 'sin']);
  assert.strictEqual(e.angle, 'RAD');
  assert.strictEqual(e.getDisplay().text, '0.');
  assert.strictEqual(ti(['second', '9', '1', '0', '0', 'sin']).getDisplay().text, '1.');
  assert.strictEqual(ti(['1', '8', '0', 'second', '2']).getDisplay().text, '3.1415927');
  assert.strictEqual(ti(['1', '0', '8', '0', 'sub', '4', 'sub', 'lparen', '2', 'add', '3', 'rparen', 'equals']).getDisplay().text, '1071.');
});

test('TI-51-III: percentage, percentage change, constant and display formats', function () {
  assert.strictEqual(ti(['4', '5', 'add', '5', 'pct']).getDisplay().text, '2.25');
  assert.strictEqual(ti(['4', '5', 'add', '5', 'pct', 'equals']).getDisplay().text, '47.25');
  assert.strictEqual(ti(['1', '1', '0', 'sub', '1', '5', 'pct', 'equals']).getDisplay().text, '93.5');
  assert.strictEqual(ti(['6', '2', 'mul', '3', '5', 'pct', 'equals']).getDisplay().text, '21.7');
  assert.strictEqual(ti(['7', '6', '6', 'dot', '4', '8', 'second', 'pct', '5', '1', '5', 'dot', '2', '2', 'equals']).getDisplay().text, '48.767517');
  var c = ti(['2', 'add', '5', 'second', 'lparen', '3', 'equals']);
  assert.strictEqual(c.getDisplay().text, '8.');
  c.press('4'); c.press('equals');
  assert.strictEqual(c.getDisplay().text, '9.');
  var e = ti(['1', 'dot', '2', 'ee', '3', 'equals']);
  assert.strictEqual(e.getDisplay().summary, '1.2 x10^3');
  e.press('inv'); e.press('ee');
  assert.strictEqual(e.getDisplay().text, '1200.');
  var eng = ti(['1', '2', '3', '4', '5', 'equals', 'second', 'ee']);
  assert.strictEqual(eng.getDisplay().summary, '12.345 x10^3');
  var f = ti(['second', 'sto', '3', '1', 'div', '3', 'equals']);
  assert.strictEqual(f.getDisplay().text, '0.333');
  f.press('clr'); f.press('2'); f.press('div'); f.press('3'); f.press('equals');
  assert.strictEqual(f.getDisplay().text, '0.667');
  f.press('inv'); f.press('sto'); f.press('1'); f.press('div'); f.press('3'); f.press('equals');
  assert.strictEqual(f.getDisplay().text, '0.33333333');
});

test('TI-51-III: memories, conversions and polar coordinates', function () {
  var e = ti(['4', '2', 'sto', '3', 'clr', 'rcl', '3']);
  assert.strictEqual(e.getDisplay().text, '42.');
  e = ti(['5', 'sum', '0', '3', 'sum', '0', '2', 'inv', 'sum', '0', 'rcl', '0']);
  assert.strictEqual(e.getDisplay().text, '6.');
  e = ti(['3', 'sto', '1', '6', 'inv', 'second', 'sum', '1', 'rcl', '1']);
  assert.strictEqual(e.getDisplay().text, '0.5');
  e = ti(['5', 'sto', '1', '9', 'second', 'rcl', '1']);
  assert.strictEqual(e.getDisplay().text, '5.');
  e = ti(['1', 'second', '4']);
  assert.strictEqual(e.getDisplay().text, '25.4');
  e.press('inv'); e.press('second'); e.press('4');
  assert.strictEqual(e.getDisplay().text, '1.');
  assert.strictEqual(ti(['1', '0', '0', 'second', '1']).getDisplay().text, '37.777778');
  assert.strictEqual(ti(['1', 'dot', '3', 'second', 'equals']).getDisplay().text, '1.5');
  assert.strictEqual(ti(['1', 'dot', '5', 'inv', 'second', 'equals']).getDisplay().text, '1.3');
  var p = ti(['1', '0', 'xy', '3', '0', 'second', 'xy']);
  assert.strictEqual(p.getDisplay().text, '8.660254');
  p.press('xy');
  assert.strictEqual(p.getDisplay().text, '5.');
  var r = ti(['3', 'xy', '4', 'inv', 'second', 'xy']);
  assert.strictEqual(r.getDisplay().text, '53.130102');
  r.press('xy');
  assert.strictEqual(r.getDisplay().text, '5.');
});

test('TI-51-III: statistics and linear regression', function () {
  var data = ['1', 'xy', '2', 'splus', '2', 'xy', '4', 'splus'];
  assert.strictEqual(ti(['1', 'splus', '3', 'splus']).getDisplay().text, '2.');
  var mean = ti(data.concat('second', 'x2'));
  assert.strictEqual(mean.getDisplay().text, '3.');
  mean.press('inv'); mean.press('second'); mean.press('x2');
  assert.strictEqual(mean.getDisplay().text, '1.5');
  assert.strictEqual(ti(data.concat('second', 'sqrt')).getDisplay().text, '1.4142136');
  assert.strictEqual(ti(data.concat('second', 'recip')).getDisplay().text, '1.');
  assert.strictEqual(ti(data.concat('second', 'div')).getDisplay().text, '2.');
  assert.strictEqual(ti(data.concat('second', 'mul')).getDisplay().text, '0.');
  assert.strictEqual(ti(data.concat('second', 'pow')).getDisplay().text, '1.');
  assert.strictEqual(ti(data.concat('3', 'second', 'add')).getDisplay().text, '6.');
  assert.strictEqual(ti(data.concat('6', 'second', 'sub')).getDisplay().text, '3.');
  var removed = ti(data.concat('4', 'xy', '2', 'second', 'splus', 'second', 'x2'));
  assert.strictEqual(removed.getDisplay().text, '2.');
});

test('TI-51-III: merged-keystroke programming and error handling', function () {
  var p = ti(['second', 'dot']);
  assert.strictEqual(p.getDisplay().mode, 'learn');
  ['2', 'add', '1', 'equals'].forEach(function (k) { p.press(k); });
  p.press('second'); p.press('ce');
  assert.strictEqual(p.program.length, 5);
  assert.strictEqual(p.program[3].code, '85');
  p.press('second'); p.press('dot');
  assert.strictEqual(p.getDisplay().mode, 'normal');
  p.press('5'); p.press('second'); p.press('ce');
  assert.strictEqual(p.getDisplay().text, '3.');
  var invProg = ti(['second', 'dot', 'dot', '5', 'inv', 'sin', 'second', 'ce', 'second', 'dot']);
  invProg.press('second'); invProg.press('ce');
  assert.strictEqual(invProg.getDisplay().text, '30.');
  var errs = [
    [['1', 'div', '0', 'equals'], 'Division by zero'],
    [['1', 'chs', 'sqrt'], 'Square root of negative'],
    [['9', '0', 'tan'], 'Tangent undefined'],
    [['7', '0', 'second', 'root'], 'Factorial'],
    [['2', 'inv', 'sin'], 'Arcsine'],
    [['4', 'sto', 'add'], 'Missing register number'],
    [['lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen'], 'Parentheses']
  ];
  errs.forEach(function (pair) {
    var e = ti(pair[0]);
    assert.strictEqual(e.getDisplay().mode, 'error');
    assert.strictEqual(e.getDisplay().message, pair[1]);
  });
  var clr = ti(['1', 'div', '0', 'equals']);
  clr.press('ce');
  assert.strictEqual(clr.getDisplay().mode, 'normal');
  clr.press('4'); clr.press('sto'); clr.press('2');
  clr.press('second'); clr.press('8');
  clr.press('second'); clr.press('clr');
  assert.strictEqual(clr.angle, 'DEG');
  assert.strictEqual(clr.mem[2], 0);
  assert.strictEqual(clr.power, true);
  clr.press('power');
  assert.strictEqual(clr.power, false);
  assert.strictEqual(clr.getDisplay().on, false);
});

/* ------------------------------------------------------------------ */
/* Sharp EL-5020                                                        */
/* ------------------------------------------------------------------ */

test('Sharp: priority arithmetic and trig/log examples', function () {
  assert.strictEqual(sharp(['4', '5', 'add', '2', '8', '5', 'div', '3', 'equals']).getDisplay().main, '140.');
  assert.strictEqual(sharp(['lparen', '1', '8', 'add', '6', 'rparen', 'div', 'lparen', '1', '5', 'sub', '8', 'rparen', 'equals']).getDisplay().main, '3.428571429');
  assert.strictEqual(sharp(['sin', '6', '0', 'equals']).getDisplay().main, '0.866025403');
  assert.strictEqual(sharp(['second', 'dot', 'cos', 'lparen', 'second', 'exp', 'div', '4', 'rparen', 'equals']).getDisplay().main, '0.707106781');
});

test('Sharp: nested powers, roots and factorials', function () {
  assert.strictEqual(sharp(['1', '2', 'pow', '3', 'pow', '4', 'second', 'sq', 'equals']).getDisplay().main, '6.447419591');
  assert.strictEqual(sharp(['sqrt', '4', '9', 'sub', '4', 'second', 'pow', '8', '1', 'equals']).getDisplay().main, '4.');
  assert.strictEqual(sharp(['8', 'pow', '2', 'chs', 'sub', '3', 'pow', '4', 'mul', '5', 'sq', 'equals']).getDisplay().main, '-2024.984375');
  assert.strictEqual(sharp(['4', 'second', 'alpha']).getDisplay().main, '24.');
  assert.strictEqual(sharp(['1', '0', 'second', 'sto', '3', 'equals']).getDisplay().main, '720.');
});

test('Sharp: percentages and fractions', function () {
  assert.strictEqual(sharp(['5', '0', '0', 'mul', '2', '5', 'second', 'equals', 'equals']).getDisplay().main, '125.');
  assert.strictEqual(sharp(['1', '2', '0', 'div', '4', '0', '0', 'second', 'equals', 'equals']).getDisplay().main, '30.');
  var e = sharp(['3', 'frac', '1', 'frac', '2', 'add', '4', 'frac', '3', 'equals']);
  assert.strictEqual(e.getDisplay().main, '4r5r6');
  e.press('frac');
  assert.strictEqual(e.getDisplay().main, '4.833333333');
  e.press('second'); e.press('frac');
  assert.strictEqual(e.getDisplay().main, '29r6');
});

test('Sharp: DMS conversion, angle conversion and FIX', function () {
  assert.strictEqual(sharp(['1', '2', 'dms', '3', '9', 'dms', '1', '8', 'dms', '0', '5', 'second', 'dms']).getDisplay().main, '12.65501389');
  assert.strictEqual(sharp(['1', '2', '3', 'dot', '6', '7', '8', 'dms']).getDisplay().main, "123\u00b040'40.80");
  var e = sharp(['9', '0', 'second', 'chs']);
  assert.strictEqual(e.angle, 'RAD'); assert.strictEqual(e.getDisplay().main, '1.570796327');
  e.press('second'); e.press('chs');
  assert.strictEqual(e.angle, 'GRAD'); assert.strictEqual(e.getDisplay().main, '100.');
  e = sharp(['5', 'div', '9', 'equals', 'fse', 'second', 'fse', '1']);
  assert.strictEqual(e.getDisplay().main, '0.6');
});

test('Sharp: AER program and Simpson integration', function () {
  var e = sharp(['mode', '1', '4', '0', 'sq', 'add', 'alpha', 'mode', 'lparen', 'ln', 'alpha', 'hyp', 'add', 'ln', 'dot', '5', 'rparen', 'equals', 'mode', '0', 'second', 'left']);
  assert.strictEqual(e.getDisplay().formula, 'A?');
  e.press('3'); e.press('equals');
  assert.strictEqual(e.getDisplay().formula, 'B?');
  e.press('4'); e.press('equals');
  assert.strictEqual(e.getDisplay().formula, 'ANS');
  assert.strictEqual(e.getDisplay().main, '1602.079442');
  var i = sharp(['mode', '1', 'alpha', 'mplus', 'sq', 'add', 'dot', '5', 'alpha', 'mplus', 'equals', 'mode', '2', '2', 'equals', '8', 'equals', '1', '0', 'equals']);
  assert.strictEqual(i.getDisplay().formula, '\u222bdx');
  assert.strictEqual(i.getDisplay().main, '183.');
});

test('Sharp: statistics mode and memory', function () {
  var s = sharp(['mode', '4', '1', '2', 'lparen', '2', '4', 'rparen', 'equals', '1', '8', 'lparen', '3', '6', 'rparen', 'equals', '8', 'lparen', '1', '0', 'rparen', 'equals', '2', '0', 'lparen', '4', '6', 'rparen', 'equals', '1', '9', 'lparen', '3', '5', 'rparen', 'equals', '1', '5', 'lparen', '2', '5', 'rparen', 'equals']);
  assert.strictEqual(s.statData.length, 6);
  s.press('rcl'); s.press('mul');
  assert.strictEqual(s.getDisplay().main, '-10.28571429');
  s.press('rcl'); s.press('lparen');
  assert.strictEqual(s.getDisplay().main, '0.961369932');
  var m = sharp(['8', 'mul', '2', 'equals', 'sto', 'mode', '2', '4', 'div', 'rcl', 'mode', 'equals']);
  assert.strictEqual(m.getDisplay().main, '1.5');
  m.press('rcl'); m.press('mode'); m.press('mul'); m.press('5'); m.press('equals');
  assert.strictEqual(m.getDisplay().main, '80.');
});

test('Sharp: bases and logic', function () {
  var e = sharp(['2', '5', '5', 'second', 'mul']);
  assert.strictEqual(e.getDisplay().main, 'FF');
  e.press('1'); e.press('0'); e.press('add'); e.press('f'); e.press('equals');
  assert.strictEqual(e.getDisplay().main, '1F');
  e.press('second'); e.press('add');
  assert.strictEqual(e.getDisplay().main, '31.');
});

/* ------------------------------------------------------------------ */
/* Casio fx-83ES                                                        */
/* ------------------------------------------------------------------ */

function casioOut(e) { return e.resultPlainText(e.resultData); }

test('Casio: natural precedence and fractions', function () {
  assert.strictEqual(casioOut(casio(['7', 'mul', '8', 'sub', '4', 'mul', '5', 'equals'])), '36');
  assert.strictEqual(casioOut(casio(['lparen', '2', 'add', '3', 'rparen', 'mul', 'lparen', '4', 'sub', '1', 'rparen', 'equals'])), '15');
  assert.strictEqual(casioOut(casio(['frac', '1', 'replay-right', '2', 'replay-right', 'add', 'frac', '1', 'replay-right', '3', 'replay-right', 'equals'])), '5/6');
  assert.strictEqual(casioOut(casio(['1', 'div', '3', 'equals'])), '1/3');
  var e = casio(['1', 'div', '3', 'equals']); e.press('sd');
  assert.strictEqual(casioOut(e), '0.3333333333');
});

test('Casio: surds, pi, trig exact values and S-D', function () {
  assert.strictEqual(casioOut(casio(['sqrt', '2', 'replay-right', 'add', 'sqrt', '8', 'replay-right', 'equals'])), '3\u221a2');
  assert.strictEqual(casioOut(casio(['2', 'mul', 'shift', 'exp10', 'equals'])), '2\u03c0');
  assert.strictEqual(casioOut(casio(['sin', '3', '0', 'rparen', 'equals'])), '1/2');
  assert.strictEqual(casioOut(casio(['cos', '6', '0', 'rparen', 'equals'])), '1/2');
  var e = casio(['sin', '4', '5', 'rparen', 'equals']);
  assert.strictEqual(e.resultData.info.kind, 'sqrt');
  e.press('sd');
  assert.ok(Math.abs(e.resultData.value - Math.SQRT1_2) < 1e-12);
  e = casio(['shift', 'mode', '4', 'shift', 'sin', '0', 'dot', '5', 'rparen', 'equals']);
  assert.strictEqual(casioOut(e), '\u03c0/6');
});

test('Casio: photograph expression in radians', function () {
  var e = casio(['shift', 'mode', '4', 'shift', 'exp10', 'div', '2', 'add', '2', 'alpha', 'exp10', 'add', 'lparen', '3', 'sin', 'shift', 'exp10', 'rparen', 'rparen', 'equals']);
  assert.strictEqual(casioOut(e), '7.007359984');
});

test('Casio: contextual percentage and FIX/SCI formats', function () {
  assert.strictEqual(casioOut(casio(['1', '5', '0', 'mul', '2', '0', 'shift', 'lparen', 'equals'])), '30');
  assert.strictEqual(casioOut(casio(['2', '5', '0', '0', 'add', '1', '5', 'shift', 'lparen', 'equals'])), '2875');
  assert.strictEqual(casioOut(casio(['3', '5', '0', '0', 'sub', '2', '5', 'shift', 'lparen', 'equals'])), '2625');
  assert.strictEqual(casioOut(casio(['shift', 'mode', '6', '3', '1', '0', '0', 'div', '7', 'equals'])), '14.286');
  var e = casio(['1', '2', '3', '4', 'equals', 'eng']);
  assert.strictEqual(casioOut(e), '1.234\u00d710^3');
});

test('Casio: STO/RCL, Ans and functions', function () {
  var e = casio(['8', 'mul', '2', 'equals', 'shift', 'rcl', 'neg', 'ac', 'rcl', 'neg', 'mul', '5', 'equals']);
  assert.strictEqual(casioOut(e), '80');
  assert.strictEqual(e.variables.A, 16);
  assert.strictEqual(casioOut(casio(['2', 'pow', '1', '0', 'equals'])), '1024');
  assert.strictEqual(casioOut(casio(['4', 'shift', 'recip'])), '24');
  assert.strictEqual(casioOut(casio(['1', '0', 'shift', 'mul', '3', 'equals'])), '720');
  e = casio(['tan', '9', '0', 'rparen', 'equals']);
  assert.strictEqual(e.errorMsg, 'Math ERROR');
});

test('Casio: display indicators follow the manual', function () {
  var e = casio([]);
  var ind = e.getDisplay().indicators;
  assert.strictEqual(ind.angle, 'D');
  assert.strictEqual(ind.math, true);
  assert.strictEqual(ind.m, false);
  assert.strictEqual(ind.arrows.up, false);
  e.press('shift');
  assert.strictEqual(e.getDisplay().indicators.shift, true);
  e.press('alpha');
  assert.strictEqual(e.getDisplay().indicators.alpha, true);
  e.press('alpha');
  e.press('1'); e.press('mplus');
  assert.strictEqual(e.getDisplay().indicators.m, true);
  e.press('shift'); e.press('mplus');
  assert.strictEqual(e.getDisplay().indicators.m, false);
  e.press('shift'); e.press('rcl');
  assert.strictEqual(e.getDisplay().indicators.sto, true);
  e.press('neg');
  assert.strictEqual(e.getDisplay().indicators.sto, false);
  e.press('rcl');
  assert.strictEqual(e.getDisplay().indicators.rcl, true);
  e.press('neg');
  assert.strictEqual(e.getDisplay().indicators.rcl, false);
  var s = casio(['mode', '2']);
  assert.strictEqual(s.getDisplay().indicators.stat, true);
  var line = casio(['shift', 'mode', '2']);
  assert.strictEqual(line.getDisplay().indicators.math, false);
  assert.strictEqual(casio(['shift', 'mode', '4']).getDisplay().indicators.angle, 'R');
  var gra = casio(['shift', 'mode', '5']);
  assert.strictEqual(gra.getDisplay().indicators.angle, 'G');
  var calc = casio(['1', 'add', '2', 'equals']);
  assert.strictEqual(calc.getDisplay().indicators.arrows.up, true);
});

test('Casio: replay and calculation history follow the manual', function () {
  var e = casio(['1', 'add', '2', 'equals']);
  assert.strictEqual(casioOut(e), '3');
  e.press('replay-left');
  assert.strictEqual(e.resultShown, true);
  e.press('ac');
  e.press('replay-left');
  assert.strictEqual(e.getDisplay().summary, '1+2');
  e.press('replay-left');
  e.press('3');
  e.press('equals');
  assert.strictEqual(casioOut(e), '33');

  var h = casio(['1', 'add', '2', 'equals', 'ac', '4', 'add', '5', 'equals']);
  h.press('replay-up');
  assert.strictEqual(h.getDisplay().summary, '4+5');
  h.press('replay-up');
  assert.strictEqual(h.getDisplay().summary, '1+2');
  h.press('replay-down');
  assert.strictEqual(h.getDisplay().summary, '4+5');
  h.press('on');
  h.press('replay-up');
  assert.strictEqual(h.getDisplay().summary, '');

  var line = casio(['shift', 'mode', '2', '1', 'add', '2', 'equals']);
  line.press('replay-left');
  assert.strictEqual(line.resultShown, false);
  assert.strictEqual(line.getDisplay().summary, '1+2');
});

test('Casio: STAT 2 regression and TABLE', function () {
  var e = casio(['shift', '1', '2']);
  ['1', '2', 'equals', '1', '8', 'equals', '8', 'equals', '2', '0', 'equals', '1', '9', 'equals', '1', '5', 'equals'].forEach(function (k) { e.press(k); });
  for (var i = 0; i < 6; i++) e.press('replay-up');
  e.press('replay-right');
  ['2', '4', 'equals', '3', '6', 'equals', '1', '0', 'equals', '4', '6', 'equals', '3', '5', 'equals', '2', '5', 'equals', 'ac'].forEach(function (k) { e.press(k); });
  e.press('shift'); e.press('7'); e.press('7'); e.press('1'); e.press('equals');
  assert.strictEqual(casioOut(e), '-10.28571429');
  e.press('ac');
  e.press('shift'); e.press('7'); e.press('7'); e.press('3'); e.press('equals');
  assert.strictEqual(casioOut(e), '0.9613699327');
  var t = casio(['mode', '3', 'alpha', 'rparen', 'sq', 'add', '1', 'equals', '1', 'equals', '3', 'equals', '1', 'equals']);
  assert.deepStrictEqual(t.table.tableData, [{ x: 1, y: 2 }, { x: 2, y: 5 }, { x: 3, y: 10 }]);
});


/* ------------------------------------------------------------------ */
/* Casio fx-570C                                                        */
/* ------------------------------------------------------------------ */

test('Casio fx-570C: algebraic precedence and parentheses', function () {
  assert.strictEqual(casio570(['2', '3', 'add', '4', 'dot', '5', 'sub', '5', '3', 'equals']).getDisplay().summary, '-25.5');
  assert.strictEqual(casio570(['5', '6', 'mul', '1', '2', 'neg', 'div', '2', 'dot', '5', 'neg', 'equals']).getDisplay().summary, '268.8');
  assert.strictEqual(casio570(['7', 'pow', '8', 'sub', '4', 'pow', '5', 'equals']).getDisplay().summary, '5763777.');
  assert.strictEqual(casio570(['lparen', '2', 'add', '3', 'rparen', 'mul', 'lparen', '4', 'sub', '1', 'rparen', 'equals']).getDisplay().summary, '15.');
  assert.strictEqual(casio570(['2', 'mul', 'lparen', '7', 'add', '6', 'mul', 'lparen', '5', 'add', '4', 'rparen', 'rparen', 'equals']).getDisplay().summary, '122.');
  var e = casio570(['1', 'exp', '1', '0', 'equals']);
  assert.strictEqual(e.getDisplay().summary, '1. 10');
});

test('Casio fx-570C: trigonometry, hyperbolic and logarithms', function () {
  assert.strictEqual(casio570(['3', '0', 'sin']).getDisplay().summary, '0.5');
  assert.strictEqual(casio570(['2', 'mul', '4', '5', 'sin', 'mul', '6', '5', 'cos', 'equals']).getDisplay().summary, '0.597672477');
  assert.strictEqual(casio570(['6', '3', 'dms', '5', '2', 'dms', '4', '1', 'dms', 'cos']).getDisplay().summary, '0.440283084');
  assert.strictEqual(casio570(['0', 'dot', '6', '1', '0', '4', 'shift', 'tan']).getDisplay().summary, '31.39989118');
  assert.strictEqual(casio570(['mode', '5', 'shift', 'exp', 'div', '6', 'equals', 'sin']).getDisplay().summary, '0.5');
  assert.strictEqual(casio570(['mode', '6', '3', '5', 'neg', 'tan']).getDisplay().summary, '-0.612800788');
  assert.strictEqual(casio570(['3', 'dot', '6', 'hyp', 'sin']).getDisplay().summary, '18.28545536');
  assert.strictEqual(casio570(['2', 'dot', '5', 'hyp', 'tan']).getDisplay().summary, '0.986614298');
  assert.strictEqual(casio570(['3', '0', 'shift', 'hyp', 'sin']).getDisplay().summary, '4.094622224');
  assert.strictEqual(casio570(['0', 'dot', '8', '8', 'shift', 'hyp', 'tan', 'div', '4', 'equals']).getDisplay().summary, '0.343941914');
  assert.strictEqual(casio570(['1', 'dot', '2', '3', 'log']).getDisplay().summary, '0.089905111');
  assert.strictEqual(casio570(['9', '0', 'ln']).getDisplay().summary, '4.49980967');
  assert.strictEqual(casio570(['4', '5', '6', 'log', 'div', '4', '5', '6', 'ln', 'equals']).getDisplay().summary, '0.434294481');
  assert.strictEqual(casio570(['4', '0', 'sin', 'log', 'add', '3', '5', 'cos', 'log', 'equals']).getDisplay().summary, '-0.278567983');
  assert.strictEqual(casio570(['5', 'dot', '6', 'pow', '2', 'dot', '3', 'equals']).getDisplay().summary, '52.58143837');
  assert.strictEqual(casio570(['1', '2', '3', 'shift', 'pow', '7', 'equals']).getDisplay().summary, '1.988647795');
  assert.strictEqual(casio570(['5', 'shift', 'neg', 'add', '2', '7', 'neg', 'shift', 'neg', 'equals']).getDisplay().summary, '-1.290024053');
  assert.strictEqual(casio570(['8', 'shift', 'recip']).getDisplay().summary, '40320.');
  assert.strictEqual(casio570(['7', 'shift', 'eng', '4', 'equals']).getDisplay().summary, '840.');
  assert.strictEqual(casio570(['1', '0', 'shift', 'engLeft', '4', 'equals']).getDisplay().summary, '210.');
  assert.strictEqual(casio570(['lparen', '7', '8', 'sub', '2', '3', 'rparen', 'pow', '1', '2', 'neg', 'equals']).getDisplay().summary, '1.305111829 -21');
});

test('Casio fx-570C: coordinate conversion and register exchange', function () {
  var e = casio570(['2', 'shift', 'sub', '6', '0', 'equals']);
  assert.strictEqual(e.getDisplay().summary, '1.');
  e.press('shift'); e.press('sqrt');
  assert.strictEqual(e.getDisplay().summary, '1.732050808');
  var r = casio570(['1', 'shift', 'add', '3', 'sqrt', 'equals']);
  assert.strictEqual(r.getDisplay().summary, '2.');
  r.press('shift'); r.press('sqrt');
  assert.strictEqual(r.getDisplay().summary, '60.');
});

test('Casio fx-570C: percentage, fractions and sexagesimal', function () {
  assert.strictEqual(casio570(['1', '5', '0', '0', 'mul', '1', '2', 'shift', 'equals']).getDisplay().summary, '180.');
  assert.strictEqual(casio570(['2', '5', '0', '0', 'add', '1', '5', 'shift', 'equals']).getDisplay().summary, '2875.');
  assert.strictEqual(casio570(['3', '5', '0', '0', 'sub', '2', '5', 'shift', 'equals']).getDisplay().summary, '2625.');
  assert.strictEqual(casio570(['6', '6', '0', 'div', '8', '8', '0', 'shift', 'equals']).getDisplay().summary, '75.');
  assert.strictEqual(casio570(['1', '5', '6', 'div', '1', '9', '2', 'shift', 'equals']).getDisplay().summary, '81.25');
  assert.strictEqual(casio570(['lparen', '1', '2', '0', '0', 'add', '6', '0', '0', 'rparen', 'div', '1', '2', '0', '0', 'shift', 'equals']).getDisplay().summary, '150.');
  var f = casio570(['4', 'frac', '5', 'frac', '6', 'mul', 'lparen', '3', 'frac', '1', 'frac', '4', 'add', '1', 'frac', '2', 'frac', '3', 'rparen', 'div', '7', 'frac', '8', 'frac', '9', 'equals']);
  assert.strictEqual(f.getDisplay().summary, '3\u231f7\u231f568.');
  f.press('frac');
  assert.strictEqual(f.getDisplay().summary, '3.012323944');
  f.press('frac');
  assert.strictEqual(f.getDisplay().summary, '3\u231f7\u231f568.');
  var m = casio570(['2', 'frac', '4', 'frac', '5', 'add', '3', 'frac', '4', 'sub', '1', 'frac', '1', 'frac', '2', 'equals']);
  assert.strictEqual(m.getDisplay().summary, '2\u231f1\u231f20.');
  m.press('frac');
  assert.strictEqual(m.getDisplay().summary, '2.05');
  m.press('shift'); m.press('frac');
  assert.strictEqual(m.getDisplay().summary, '41\u231f20.');
  m.press('shift'); m.press('frac');
  assert.strictEqual(m.getDisplay().summary, '2\u231f1\u231f20.');
  assert.strictEqual(casio570(['1', '2', 'dms', '3', 'dms', '4', '5', 'dot', '6', 'dms']).getDisplay().summary, '12.06266667');
  assert.strictEqual(casio570(['1', '4', 'dot', '4', '1', '6', '6', '6', '6', '6', '7', 'shift', 'dms']).getDisplay().summary, '14\u00b025\u20320\u2033');
});

test('Casio fx-570C: memories, constants and engineering display', function () {
  assert.strictEqual(casio570(['1', '2', 'min', '3', 'mul', 'mr', 'equals']).getDisplay().summary, '36.');
  assert.strictEqual(casio570(['1', '0', 'mplus', '3', 'shift', 'mplus', 'mr']).getDisplay().summary, '7.');
  assert.strictEqual(casio570(['4', '5', 'shift', 'kout', '1', 'ac', 'kout', '1']).getDisplay().summary, '45.');
  assert.strictEqual(casio570(['4', '5', 'shift', 'kout', '1', '0', 'shift', 'kout', '1', 'kout', '1']).getDisplay().summary, '0.');
  assert.strictEqual(casio570(['4', '5', 'shift', 'kout', '1', 'shift', 'ac', 'kout', '1']).getDisplay().summary, '0.');
  var constants = ['299792458.', '6.626176 -34', '6.672 -11', '1.6021892 -19', '9.109534 -31', '1.6605655 -27', '6.022045 23', '1.380662 -23', '0.02241383'];
  for (var i = 1; i <= 9; i++) {
    assert.strictEqual(casio570(['shift', String(i)]).getDisplay().summary, constants[i - 1]);
  }
  var eng = casio570(['1', '2', 'dot', '3', '4', '5', '6', 'eng']);
  assert.strictEqual(eng.getDisplay().summary, '12.3456 00');
  eng.press('eng'); assert.strictEqual(eng.getDisplay().summary, '12345.6 -03');
  eng.press('eng'); assert.strictEqual(eng.getDisplay().summary, '12345600. -06');
  eng.press('eng'); assert.strictEqual(eng.getDisplay().summary, '12345600. -06');
  var left = casio570(['1', '2', 'dot', '3', '4', '5', '6', 'engLeft']);
  assert.strictEqual(left.getDisplay().summary, '0.0123456 03');
  left.press('engLeft'); assert.strictEqual(left.getDisplay().summary, '0.000012345 06');
  left.press('engLeft'); assert.strictEqual(left.getDisplay().summary, '0.000000012 09');
  left.press('engLeft'); assert.strictEqual(left.getDisplay().summary, '0.000000012 09');
});

test('Casio fx-570C: FIX, SCI, NORM and rounding', function () {
  assert.strictEqual(casio570(['mode', '7', '2', '1', 'dot', '2', '3', '4', '5']).getDisplay().summary, '1.23');
  var fix = casio570(['mode', '7', '2', '1', 'dot', '2', '3', '4', 'add', '1', 'dot', '2', '3', '4', 'equals']);
  assert.strictEqual(fix.getDisplay().summary, '2.47');
  fix.press('mode'); fix.press('9');
  assert.strictEqual(fix.getDisplay().summary, '2.468');
  assert.strictEqual(casio570(['mode', '8', '2', '1', 'div', '3', 'equals']).getDisplay().summary, '3.3 -01');
  var sci = casio570(['mode', '8', '2', '2', 'div', '3', 'equals']);
  assert.strictEqual(sci.getDisplay().summary, '6.7 -01');
  sci.press('mode'); sci.press('9');
  assert.strictEqual(sci.getDisplay().summary, '0.666666666');
  var rnd = casio570(['mode', '7', '2', '1', 'dot', '2', '3', '4', 'shift', '0']);
  assert.strictEqual(rnd.getDisplay().summary, '1.23');
  rnd.press('mode'); rnd.press('9');
  assert.strictEqual(rnd.getDisplay().summary, '1.23');
});

test('Casio fx-570C: BASE-N conversions, arithmetic and logic', function () {
  var b = casio570(['mode', '1', '2', '2', 'shift', 'eng']);
  assert.strictEqual(b.getDisplay().summary, '10110. b');
  assert.strictEqual(b.getDisplay().indicators.baseN, true);
  b.press('engLeft');
  assert.strictEqual(b.getDisplay().summary, '16. H');
  b.press('shift'); b.press('engLeft');
  assert.strictEqual(b.getDisplay().summary, '26. o');
  assert.strictEqual(casio570(['mode', '1', 'shift', 'eng', '1', '0', '1', '1', '0', 'eng']).getDisplay().summary, '22. d');
  assert.strictEqual(casio570(['mode', '1', 'shift', 'eng', '1', '0', '1', 'add', '1', '1', '0', 'equals']).getDisplay().summary, '1011. b');
  assert.strictEqual(casio570(['mode', '1', 'shift', 'eng', '1', '0', '1', '0', 'div', '1', '1', 'equals']).getDisplay().summary, '11. b');
  assert.strictEqual(casio570(['mode', '1', '5', 'div', '2', 'equals']).getDisplay().summary, '2. d');
  assert.strictEqual(casio570(['mode', '1', 'engLeft', '1', 'frac', 'sqrt', '2', 'tan', 'equals']).getDisplay().summary, 'A. H');
  assert.strictEqual(casio570(['mode', '1', 'engLeft', '1', '2', '3', '5', 'mul', 'frac', 'dms', 'hyp', 'equals']).getDisplay().summary, 'C370EC. H');
  assert.strictEqual(casio570(['mode', '1', 'shift', 'eng', '1', '0', '1', '0', 'sqrt', '1', '1', '0', '0', 'equals']).getDisplay().summary, '1000. b');
  assert.strictEqual(casio570(['mode', '1', 'shift', 'eng', '1', '0', '1', '1', '0', 'recip']).getDisplay().summary, '1111101001. b');
  assert.strictEqual(casio570(['mode', '1', 'shift', 'engLeft', '1', '2', '3', '4', 'recip']).getDisplay().summary, '7777776543. o');
  var neg = casio570(['mode', '1', 'shift', 'eng', '1', '0', '1', '0', 'neg']);
  assert.strictEqual(neg.getDisplay().summary, '1111110110. b');
  neg.press('eng');
  assert.strictEqual(neg.getDisplay().summary, '-10. d');
  var hneg = casio570(['mode', '1', 'engLeft', '1', 'neg']);
  assert.strictEqual(hneg.getDisplay().summary, 'FFFFFFFF. H');
  hneg.press('eng');
  assert.strictEqual(hneg.getDisplay().summary, '-1. d');
  assert.strictEqual(casio570(['mode', '1', 'shift', 'eng', '1', '2', '0', 'equals']).getDisplay().summary, '10. b');
  assert.strictEqual(casio570(['mode', '1', 'engLeft', '2', 'dms', 'sin', 'equals']).getDisplay().summary, '2bd. H');
  var err = casio570(['mode', '1', '6', '0', '0', 'shift', 'eng']);
  assert.strictEqual(err.getDisplay().error, 'E');
  assert.strictEqual(err.errorMsg, 'Range error');
});

test('Casio fx-570C: SD statistics and linear regression', function () {
  var s = casio570(['mode', '3', 'shift', 'ac']);
  ['5', '5', 'mplus', '5', '4', 'mplus', '5', '1', 'mplus', '5', '5', 'mplus', '5', '3', 'mplus', '5', '3', 'mplus', '5', '4', 'mplus', '5', '2', 'mplus'].forEach(function (k) { s.press(k); });
  assert.strictEqual(s.stats.data.length, 8);
  s.press('shift'); s.press('1');
  assert.strictEqual(s.getDisplay().summary, '53.375');
  s.press('shift'); s.press('2');
  assert.strictEqual(s.getDisplay().summary, '1.316956719');
  s.press('shift'); s.press('3');
  assert.strictEqual(s.getDisplay().summary, '1.407885953');
  s.press('kout'); s.press('1');
  assert.strictEqual(s.getDisplay().summary, '22805.');
  s.press('kout'); s.press('2');
  assert.strictEqual(s.getDisplay().summary, '427.');
  s.press('kout'); s.press('3');
  assert.strictEqual(s.getDisplay().summary, '8.');
  s.press('shift'); s.press('ac');
  s.press('kout'); s.press('3');
  assert.strictEqual(s.getDisplay().error, 'E');

  var lr = casio570(['mode', '2', 'shift', 'ac']);
  [[10, 1003], [15, 1005], [20, 1010], [25, 1008], [30, 1014]].forEach(function (pair) {
    String(pair[0]).split('').forEach(function (c) { lr.press(c); });
    lr.press('lparen');
    String(pair[1]).split('').forEach(function (c) { lr.press(c); });
    lr.press('mplus');
  });
  assert.strictEqual(lr.stats.pairs.length, 5);
  lr.press('shift'); lr.press('1');
  assert.strictEqual(lr.getDisplay().summary, '20.');
  lr.press('shift'); lr.press('4');
  assert.strictEqual(lr.getDisplay().summary, '1008.');
  lr.press('shift'); lr.press('7');
  assert.strictEqual(lr.getDisplay().summary, '998.');
  lr.press('shift'); lr.press('8');
  assert.strictEqual(lr.getDisplay().summary, '0.5');
  lr.press('shift'); lr.press('9');
  assert.strictEqual(lr.getDisplay().summary, '0.919018277');
  lr.press('1'); lr.press('8'); lr.press('rparen');
  assert.strictEqual(lr.getDisplay().summary, '1007.');
  lr.press('1'); lr.press('0'); lr.press('0'); lr.press('0'); lr.press('shift'); lr.press('rparen');
  assert.strictEqual(lr.getDisplay().summary, '4.');
});

test('Casio fx-570C: errors, power and reset', function () {
  var e = casio570(['1', 'div', '0', 'equals']);
  assert.strictEqual(e.getDisplay().error, 'E');
  assert.strictEqual(e.errorMsg, 'Division by zero');
  e.press('ac');
  assert.strictEqual(e.getDisplay().summary, '0.');
  assert.strictEqual(e.getDisplay().error, null);
  assert.strictEqual(casio570(['1', 'neg', 'sqrt']).getDisplay().error, 'E');
  assert.strictEqual(casio570(['7', '0', 'shift', 'recip']).getDisplay().error, 'E');
  assert.strictEqual(casio570(['9', '0', 'tan']).getDisplay().error, 'E');
  var parens = ['lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen', 'lparen'];
  var pe = casio570(parens);
  assert.strictEqual(pe.getDisplay().error, 'L');
  pe.press('c');
  assert.strictEqual(pe.getDisplay().error, null);

  var p = casio570(['4', '5', 'min', 'mode', '4', '1', '2', 'off']);
  assert.strictEqual(p.getDisplay().on, false);
  p.press('ac');
  assert.strictEqual(p.getDisplay().on, true);
  assert.strictEqual(p.getDisplay().summary, '0.');
  assert.strictEqual(p.mode, 'COMP');
  assert.strictEqual(p.angle, 'DEG');
  p.press('mr');
  assert.strictEqual(p.getDisplay().summary, '45.');
  p.press('mode'); p.press('5');
  p.reset();
  assert.strictEqual(p.mode, 'COMP');
  assert.strictEqual(p.angle, 'DEG');
  assert.strictEqual(p.mem, 0);
  assert.strictEqual(p.getDisplay().summary, '0.');
});

console.log('\n' + passed + ' checks passed.');
