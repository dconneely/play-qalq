'use strict';

const fs = require('fs');
const path = require('path');
const { launchBrowser } = require('./helpers.cjs');

(async () => {
  const files = fs.readdirSync(__dirname)
    .filter((name) => name.endsWith('.test.cjs'))
    .sort();
  const tests = [];
  for (const file of files) {
    const suite = require(path.join(__dirname, file));
    if (!Array.isArray(suite)) throw new Error(file + ' should export an array of tests');
    for (const test of suite) tests.push({ file, name: test.name, run: test.run });
  }
  if (!tests.length) throw new Error('No browser tests found');

  console.log(`Running ${tests.length} browser tests in ${files.length} files...\n`);
  const browser = await launchBrowser();
  const started = Date.now();
  let passed = 0;
  let failed = 0;
  try {
    for (const test of tests) {
      const t0 = Date.now();
      try {
        await test.run(browser);
        passed++;
        console.log(`  ok  ${test.file} > ${test.name} (${Date.now() - t0} ms)`);
      } catch (err) {
        failed++;
        console.error(`FAIL  ${test.file} > ${test.name} (${Date.now() - t0} ms)`);
        const text = String(err && err.stack ? err.stack : err);
        console.error(text.split('\n').map((line) => '      ' + line).join('\n'));
      }
    }
  } finally {
    await browser.close();
  }
  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`\n${passed} passed, ${failed} failed in ${secs}s`);
  if (failed) process.exitCode = 1;
})().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exitCode = 1;
});
