'use strict';

const assert = require('assert');
const {
  CALCULATORS,
  openApp,
  assertClean,
  selectCalculator,
  clickDemo,
} = require('./helpers.cjs');

const DEMO_STATUSES = {
  'hp-35': [
    'Display 42.',
    'Display 128.',
    'Display 9.754604237 11',
    'Display .507538363',
    'Display .04',
  ],
  'ti-51-iii': [
    'Display 3.2413203',
    'Display 47.25',
    'Display 2.',
    'Display 5.',
  ],
  'casio-fx-570c': [
    'COMP mode, degrees. Display -25.5',
    'COMP mode, degrees. Display 3\u231f7\u231f568.',
    'COMP mode, degrees. Display 0.440283084',
    'COMP mode, degrees. Display 2875.',
    'BASE-N mode (BIN). Display 1000. b',
  ],
  'sharp-el-5020': [
    'Mode: normal, angle DEG. \u00f7 140.',
    'Mode: normal, angle DEG. x\u207b\u00b9 6.447419591',
    'Mode: normal, angle DEG. + 4 5 6',
    'Mode: numerical integration, angle DEG. integral = 183.',
  ],
  'casio-fx-83es': [
    'COMP mode. 7\u00d78\u22124\u00d75 = 36',
    'COMP mode. (1)/(2)+(1)/(3) = 5/6',
    'COMP mode. \u03c0\u00f72+2e+(3sin(\u03c0)) = 7.007359984',
    'COMP mode. \u221a(2)+\u221a(8) = 3\u221a2',
  ],
};

module.exports = CALCULATORS.map((calc) => ({
  name: 'runs every demonstration for ' + calc.title,
  async run(browser) {
    const env = await openApp(browser);
    const { page } = env;
    try {
      await selectCalculator(page, calc.id);
      const count = await page.locator('#demos .demo-btn').count();
      assert.equal(count, calc.demos);
      assert.equal(DEMO_STATUSES[calc.id].length, count);
      for (let i = 0; i < count; i++) {
        await clickDemo(page, i);
        const result = await page.evaluate(() => ({
          status: document.getElementById('statusText').textContent,
          toast: document.getElementById('toast').textContent,
        }));
        assert.equal(result.status, DEMO_STATUSES[calc.id][i], calc.id + ' demo ' + (i + 1));
        assert.equal(result.toast, 'Example complete \u2014 the display shows the result');
        assertClean(env);
      }
    } finally {
      await env.close();
    }
  },
}));
