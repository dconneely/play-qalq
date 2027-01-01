'use strict';

const assert = require('assert');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..', '..');
const APP_URL = pathToFileURL(path.join(ROOT, 'index.html')).href;

const CALCULATORS = [
  { id: 'hp-35', root: '.hp35', title: 'Hewlett-Packard HP-35', demos: 5 },
  { id: 'ti-51-iii', root: '.ti-51iii', title: 'Texas Instruments TI-51-III', demos: 4 },
  { id: 'casio-fx-570c', root: '.casio570', title: 'Casio fx-570C', demos: 5 },
  { id: 'sharp-el-5020', root: '.sharp', title: 'Sharp EL-5020', demos: 4 },
  { id: 'casio-fx-83es', root: '.casio', title: 'Casio fx-83ES', demos: 4 },
];

function loadPlaywright() {
  try {
    return require('playwright-core');
  } catch (e) {
    throw new Error('playwright-core is required for the browser tests. Run `npm ci` first.');
  }
}

async function launchBrowser() {
  const { chromium } = loadPlaywright();
  const preferred = process.env.BROWSER_CHANNEL ? [process.env.BROWSER_CHANNEL] : ['msedge', 'chrome'];
  const failures = [];
  for (const channel of preferred) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch (e) {
      failures.push(channel + ': ' + String(e.message).split('\n')[0]);
    }
  }
  try {
    return await chromium.launch({ headless: true });
  } catch (e) {
    failures.push('default Chromium: ' + String(e.message).split('\n')[0]);
  }
  throw new Error('Could not launch a Chromium browser.\n  ' + failures.join('\n  '));
}

async function settle(page) {
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
}

async function waitForApp(page) {
  await page.waitForFunction(() => window.QalqViews && document.querySelector('.calc-slot.active'), null, { timeout: 5000 });
  await settle(page);
}

async function openApp(browser, options = {}) {
  const context = await browser.newContext({
    viewport: options.viewport || { width: 1440, height: 1000 },
    ...(options.contextOptions || {}),
  });
  const page = await context.newPage();
  const errors = [];
  const externalRequests = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console: ' + m.text());
  });
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
  page.on('request', (r) => {
    const url = r.url();
    if (!/^(file|data|blob):/.test(url)) externalRequests.push(url);
  });
  if (options.initScript) await page.addInitScript(options.initScript);
  await page.goto(APP_URL, { waitUntil: 'load' });
  try {
    await waitForApp(page);
  } catch (e) {
    const detail = errors.length ? ' (' + errors.join('; ') + ')' : '';
    throw new Error('QALQ did not initialise' + detail);
  }
  return {
    context,
    page,
    errors,
    externalRequests,
    close: () => context.close(),
  };
}

function assertClean(env) {
  assert.deepEqual(env.errors, [], 'unexpected page errors');
  assert.deepEqual(env.externalRequests, [], 'unexpected external requests');
}

async function state(page) {
  return page.evaluate(() => {
    const app = document.getElementById('app');
    const slot = document.querySelector('.calc-slot.active');
    const root = slot && slot.querySelector('.hp35, .ti-51iii, .casio570, .sharp, .casio');
    return {
      id: app.getAttribute('data-calc'),
      hash: location.hash,
      title: document.title,
      status: document.getElementById('statusText').textContent,
      notesTitle: document.getElementById('notesTitle').textContent,
      demos: document.querySelectorAll('#demos .demo-btn').length,
      rail: Array.from(document.querySelectorAll('.calc-item')).map((el) => el.getAttribute('data-id')),
      activeRail: Array.from(document.querySelectorAll('.calc-item.active')).map((el) => el.getAttribute('data-id')),
      rootClass: root ? root.className : null,
      aria: root ? root.getAttribute('aria-label') : null,
      notesOpen: document.documentElement.getAttribute('data-notes'),
      theme: document.documentElement.getAttribute('data-theme'),
      brandTag: document.querySelector('.brand') ? document.querySelector('.brand').tagName : null,
      researchLink: Boolean(document.getElementById('researchLink')),
    };
  });
}

async function selectCalculator(page, id) {
  await page.click('.calc-item[data-id="' + id + '"]');
  await page.waitForFunction((expected) => document.getElementById('app').getAttribute('data-calc') === expected, id);
  await settle(page);
}

async function clickKeys(page, keys) {
  for (const key of keys) {
    const locator = page.locator('.calc-slot.active [data-key="' + key + '"]');
    assert.equal(await locator.count(), 1, 'expected one active key for "' + key + '"');
    await locator.click();
  }
}

async function resetCalculator(page) {
  await page.locator('#resetCalc').click();
  await settle(page);
}

async function blur(page) {
  await page.evaluate(() => {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  });
}

async function clickDemo(page, index) {
  const button = page.locator('#demos .demo-btn').nth(index);
  await button.click();
  await page.waitForFunction(() => !!document.querySelector('#demos .demo-btn.running'), null, { timeout: 2000 });
  await page.waitForFunction(() => !document.querySelector('#demos .demo-btn.running'), null, { timeout: 30000 });
  await settle(page);
}

module.exports = {
  ROOT,
  APP_URL,
  CALCULATORS,
  loadPlaywright,
  launchBrowser,
  settle,
  waitForApp,
  openApp,
  assertClean,
  state,
  selectCalculator,
  clickKeys,
  resetCalculator,
  blur,
  clickDemo,
};
