'use strict';

const assert = require('assert');
const {
  CALCULATORS,
  openApp,
  assertClean,
  state,
  selectCalculator,
  resetCalculator,
  blur,
} = require('./helpers.cjs');

module.exports = [
  {
    name: 'boots to HP-35 and switches through every calculator',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        let s = await state(page);
        assert.equal(s.id, 'hp-35');
        assert.equal(s.hash, '');
        assert.equal(s.title, 'Hewlett-Packard HP-35 \u2014 QALQ');
        assert.equal(s.notesTitle, 'Hewlett-Packard HP-35');
        assert.equal(s.status, 'Display 0.');
        assert.equal(s.aria, 'HP-35 calculator display: 0.');
        assert.deepEqual(s.rail, CALCULATORS.map((c) => c.id));
        assert.deepEqual(s.activeRail, ['hp-35']);
        assert.equal(s.brandTag, 'DIV');
        assert.equal(s.researchLink, false);

        const switchOrder = CALCULATORS.slice(1).concat(CALCULATORS[0]);
        for (const calc of switchOrder) {
          await selectCalculator(page, calc.id);
          s = await state(page);
          assert.equal(s.id, calc.id);
          assert.equal(s.hash, '#' + calc.id);
          assert.equal(s.title, calc.title + ' \u2014 QALQ');
          assert.equal(s.notesTitle, calc.title);
          assert.equal(s.demos, calc.demos);
          assert.deepEqual(s.activeRail, [calc.id]);
          assert.ok(s.rootClass.split(/\s+/).includes(calc.root.slice(1)), calc.id + ' root class ' + s.rootClass);
          assert.ok(s.status && s.status.indexOf('Running:') !== 0, calc.id + ' status ' + s.status);
          assert.ok(s.aria && s.aria.indexOf('display') !== -1, calc.id + ' aria-label ' + s.aria);
        }

        const before = (await state(page)).id;
        await page.locator('.brand').click();
        const after = await state(page);
        assert.equal(after.id, before);
        assert.equal(after.hash, '#' + before);
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
  {
    name: 'keyboard entry works for every calculator',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        const cases = [
          {
            id: 'hp-35',
            type: async () => {
              await page.keyboard.type('12');
              await page.keyboard.press('Enter');
              await page.keyboard.type('3+');
            },
            status: 'Display 15.',
          },
          {
            id: 'ti-51-iii',
            type: async () => { await page.keyboard.type('2+3'); await page.keyboard.press('Enter'); },
            status: 'Display 5.',
          },
          {
            id: 'casio-fx-570c',
            type: async () => { await page.keyboard.type('2+3'); await page.keyboard.press('Enter'); },
            status: 'COMP mode, degrees. Display 5.',
          },
          {
            id: 'sharp-el-5020',
            type: async () => { await page.keyboard.type('2+3'); await page.keyboard.press('Enter'); },
            status: 'Mode: normal, angle DEG. + 5.',
          },
          {
            id: 'casio-fx-83es',
            type: async () => { await page.keyboard.type('2+3'); await page.keyboard.press('Enter'); },
            status: 'COMP mode. 2+3 = 5',
          },
        ];

        for (const item of cases) {
          await selectCalculator(page, item.id);
          await resetCalculator(page);
          await blur(page);
          await item.type();
          const s = await state(page);
          assert.equal(s.status, item.status, item.id + ' keyboard status');
          assertClean(env);
        }
      } finally {
        await env.close();
      }
    },
  },
];
