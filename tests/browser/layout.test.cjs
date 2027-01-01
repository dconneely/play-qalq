'use strict';

const assert = require('assert');
const {
  CALCULATORS,
  openApp,
  assertClean,
  state,
  selectCalculator,
  settle,
  waitForApp,
} = require('./helpers.cjs');

module.exports = [
  {
    name: 'theme, notes, sound and calculator selection persist across reload',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        let s = await state(page);
        assert.equal(s.theme, 'dark');
        assert.equal(s.notesOpen, 'true');

        await page.locator('#themeToggle').click();
        s = await state(page);
        assert.equal(s.theme, 'light');
        assert.equal(await page.locator('#themeToggle').getAttribute('aria-label'), 'Switch to dark mode');
        assert.equal(await page.evaluate(() => localStorage.getItem('qalq.theme')), 'light');

        await page.locator('#soundToggle').click();
        assert.equal(await page.locator('#soundToggle').getAttribute('aria-pressed'), 'false');
        assert.equal(await page.evaluate(() => localStorage.getItem('qalq.soundOn')), 'false');

        await page.locator('#notesToggle').click();
        await settle(page);
        s = await state(page);
        assert.equal(s.notesOpen, 'false');
        assert.equal(await page.evaluate(() => localStorage.getItem('qalq.notesOpen')), 'false');

        await selectCalculator(page, 'casio-fx-570c');
        assert.equal(await page.evaluate(() => localStorage.getItem('qalq.selectedCalculator')), 'casio-fx-570c');

        await page.reload({ waitUntil: 'load' });
        await waitForApp(page);
        s = await state(page);
        assert.equal(s.id, 'casio-fx-570c');
        assert.equal(s.theme, 'light');
        assert.equal(s.notesOpen, 'false');
        assert.equal(await page.locator('#soundToggle').getAttribute('aria-pressed'), 'false');
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
  {
    name: 'invalid stored settings fall back to safe defaults',
    async run(browser) {
      const env = await openApp(browser);
      const { page } = env;
      try {
        await page.evaluate(() => {
          localStorage.setItem('qalq.selectedCalculator', 'missing-calculator');
          localStorage.setItem('qalq.theme', 'sepia');
          localStorage.setItem('qalq.notesOpen', 'maybe');
          localStorage.setItem('qalq.soundOn', 'yes');
        });
        await page.reload({ waitUntil: 'load' });
        await waitForApp(page);
        const s = await state(page);
        assert.equal(s.id, 'hp-35');
        assert.equal(s.theme, 'dark');
        assert.equal(s.notesOpen, 'true');
        assert.equal(await page.locator('#soundToggle').getAttribute('aria-pressed'), 'true');
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
  {
    name: 'mobile layout fits the viewport and toggles the notes panel',
    async run(browser) {
      const env = await openApp(browser, { viewport: { width: 390, height: 844 } });
      const { page } = env;
      try {
        let s = await state(page);
        assert.equal(s.notesOpen, 'false');

        const fit = async () => page.evaluate(() => {
          const fit = document.querySelector('.calc-slot.active .calc-fit').getBoundingClientRect();
          return {
            innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            left: fit.left,
            right: fit.right,
            width: fit.width,
            height: fit.height,
          };
        });

        for (const calc of CALCULATORS) {
          await selectCalculator(page, calc.id);
          const f = await fit();
          assert.ok(f.scrollWidth <= f.innerWidth + 1, calc.id + ' overflows horizontally: ' + JSON.stringify(f));
          assert.ok(f.width > 0 && f.height > 0, calc.id + ' should have a rendered size');
          assert.ok(f.left >= -1 && f.right <= f.innerWidth + 1, calc.id + ' should fit the viewport: ' + JSON.stringify(f));
        }

        await page.locator('#notesToggle').click();
        await page.waitForTimeout(400);
        s = await state(page);
        assert.equal(s.notesOpen, 'true');
        const notes = await page.evaluate(() => {
          const r = document.querySelector('.notes').getBoundingClientRect();
          return { left: r.left, right: r.right, width: r.width, innerWidth };
        });
        assert.ok(notes.width > 0 && notes.left >= -1 && notes.right <= notes.innerWidth + 1, 'notes should open inside the viewport: ' + JSON.stringify(notes));

        await page.locator('.notes-close').click();
        await page.waitForTimeout(400);
        s = await state(page);
        assert.equal(s.notesOpen, 'false');
        assertClean(env);
      } finally {
        await env.close();
      }
    },
  },
];
