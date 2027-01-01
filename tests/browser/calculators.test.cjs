'use strict';

const assert = require('assert');
const {
  openApp,
  assertClean,
  state,
  selectCalculator,
  clickKeys,
  resetCalculator,
} = require('./helpers.cjs');

module.exports = [
  {
    name: 'HP-35 keypad entry, errors, CLX, power switch and reset work',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        await clickKeys(page, ['1', '2', 'enter', '3', 'add']);
        let s = await state(page);
        assert.equal(s.status, 'Display 15.');
        assert.equal(s.aria, 'HP-35 calculator display: 15.');

        await resetCalculator(page);
        await clickKeys(page, ['1', 'enter', '0', 'div']);
        s = await state(page);
        assert.equal(s.status, 'Error \u2014 blinking zero. Press CLX to clear.');
        assert.ok(s.rootClass.split(/\s+/).includes('is-error'));

        await clickKeys(page, ['clx']);
        s = await state(page);
        assert.equal(s.status, 'Display 0.');
        assert.ok(!s.rootClass.split(/\s+/).includes('is-error'));

        await clickKeys(page, ['power']);
        s = await state(page);
        assert.equal(s.status, 'Calculator is switched off');
        assert.equal(s.aria, 'HP-35 calculator display: off');

        await clickKeys(page, ['power']);
        s = await state(page);
        assert.equal(s.status, 'Display 0.');
        assert.equal(s.aria, 'HP-35 calculator display: 0.');
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
  {
    name: 'TI-51-III keypad entry evaluates expressions and percentages',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        await selectCalculator(page, 'ti-51-iii');
        await clickKeys(page, ['4', 'div', '5', 'x2', 'mul', '7', 'add', '3', 'mul', 'dot', '5', 'pow', '6', '0', 'cos', 'equals']);
        let s = await state(page);
        assert.equal(s.status, 'Display 3.2413203');
        assert.equal(s.aria, 'Texas Instruments TI-51-III display: 3.2413203');

        await resetCalculator(page);
        await clickKeys(page, ['4', '5', 'add', '5', 'pct', 'equals']);
        s = await state(page);
        assert.equal(s.status, 'Display 47.25');
        assert.equal(s.aria, 'Texas Instruments TI-51-III display: 47.25');
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
  {
    name: 'Casio fx-570C keypad entry covers algebraic and BASE-N modes',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        await selectCalculator(page, 'casio-fx-570c');
        await clickKeys(page, ['2', '3', 'add', '4', 'dot', '5', 'sub', '5', '3', 'equals']);
        let s = await state(page);
        assert.equal(s.status, 'COMP mode, degrees. Display -25.5');
        assert.equal(s.aria, 'Casio fx-570C display: -25.5');

        await resetCalculator(page);
        await clickKeys(page, ['mode', '1', 'shift', 'eng', '1', '0', '1', '0', 'sqrt', '1', '1', '0', '0', 'equals']);
        s = await state(page);
        assert.equal(s.status, 'BASE-N mode (BIN). Display 1000. b');
        assert.equal(s.aria, 'Casio fx-570C display: 1000. b');
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
  {
    name: 'Sharp EL-5020 keypad entry evaluates priority arithmetic',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        await selectCalculator(page, 'sharp-el-5020');
        await clickKeys(page, ['4', '5', 'add', '2', '8', '5', 'div', '3', 'equals']);
        const s = await state(page);
        assert.equal(s.status, 'Mode: normal, angle DEG. \u00f7 140.');
        assert.equal(s.aria, 'Sharp EL-5020 display: \u00f7 140.');
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
  {
    name: 'Casio fx-83ES keypad entry covers exact fractions and replay input',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        await selectCalculator(page, 'casio-fx-83es');
        await clickKeys(page, ['7', 'mul', '8', 'sub', '4', 'mul', '5', 'equals']);
        let s = await state(page);
        assert.equal(s.status, 'COMP mode. 7\u00d78\u22124\u00d75 = 36');
        assert.equal(s.aria, 'Casio fx-83ES display: 7\u00d78\u22124\u00d75 = 36');

        await resetCalculator(page);
        await clickKeys(page, ['frac', '1', 'replay-right', '2', 'replay-right', 'add', 'frac', '1', 'replay-right', '3', 'replay-right', 'equals']);
        s = await state(page);
        assert.equal(s.status, 'COMP mode. (1)/(2)+(1)/(3) = 5/6');
        assert.equal(s.aria, 'Casio fx-83ES display: (1)/(2)+(1)/(3) = 5/6');
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
];
