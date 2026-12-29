// Local, network-isolated validation. Requires playwright-core and installed Chrome.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { createServer } = require('node:http');
const { readFile, mkdir } = require('node:fs/promises');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const evidence = path.join(root, '.seo-evidence/posthog-20261228');
const config = { key: 'phc_test', product: 'frontstepsites.com', hosts: ['127.0.0.1'], consentKey: 'frontstep_analytics_consent' };
const sdk = `window.posthog = {
  __loaded: true,
  init(key, options) { window.sdkOptions = options; options.loaded(this); },
  register() {},
  capture(name, props) { if (!window.optedOut) window.captured.push({name, props}); },
  getFeatureFlag() { return window.testVariant; },
  stopSessionRecording() { window.replayStopped = true; },
  opt_out_capturing() { window.optedOut = true; },
  opt_in_capturing() { window.optedOut = false; },
  reset() {}, identify() {}
};`;
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://local').pathname;
    if (pathname === '/posthog-config.json') {
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify(config));
    }
    // Never serve real configuration, hidden files, keys, or other checkouts.
    if (pathname.split('/').some(s => s.startsWith('.')) || !/\.(?:html|js|mjs|css|svg|png|jpg|webp|woff2?)$/.test(pathname) && !pathname.endsWith('/')) {
      res.writeHead(404); return res.end();
    }
    const file = path.resolve(root, '.' + pathname, pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
    res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' })[path.extname(file)] || 'application/octet-stream');
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
});
(async () => {
  await mkdir(evidence, { recursive: true });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const pageFor = async ({ width = 1280, variant = 'control', consent = 'accepted', gpc = false, dnt = false, webdriver = false } = {}) => {
      const page = await browser.newPage({ viewport: { width, height: 1000 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.href === 'https://us-assets.i.posthog.com/static/array.full.js') return route.fulfill({ contentType: 'text/javascript', body: sdk });
        if (url.origin === origin && route.request().method() === 'GET') return route.continue();
        return route.abort();
      });
      await page.addInitScript(({ variant, consent, gpc, dnt, webdriver }) => {
        Object.defineProperty(navigator, 'webdriver', { get: () => webdriver });
        Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => gpc });
        Object.defineProperty(navigator, 'doNotTrack', { get: () => dnt ? '1' : null });
        if (consent) localStorage.setItem('frontstep_analytics_consent', consent);
        window.testVariant = variant;
        window.captured = [];
      }, { variant, consent, gpc, dnt, webdriver });
      await page.goto(origin + '/');
      return { page, errors };
    };
    let planContents;
    for (const width of [390, 1280]) for (const variant of ['control', 'test']) {
      const { page, errors } = await pageFor({ width, variant });
      await page.waitForFunction(() => window.captured.some(e => e.name === 'page_view'));
      await page.waitForFunction(v => document.querySelector('.pricing-panel').dataset.pricingLayout === v, variant);
      const contents = await page.locator('#pricing .plan').evaluateAll(nodes => nodes.map(n => n.outerHTML));
      planContents ||= contents;
      assert.deepEqual(contents, planContents, 'Plan content and destinations are identical');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      assert.equal(await page.locator('#hero-title').innerText().then(s => s.includes('Focus on Your Business')), variant === 'test');
      assert.equal(await page.evaluate(() => window.sdkOptions.session_recording.maskAllInputs), true);
      await page.screenshot({ path: path.join(evidence, `${width}-${variant}-hero.png`) });
      await page.locator('#pricing').scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(evidence, `${width}-${variant}-pricing.png`) });
      await page.evaluate(() => document.querySelector('#hero-start').addEventListener('click', e => e.preventDefault()));
      await page.locator('#hero-start').click();
      assert.equal(await page.evaluate(() => window.captured.filter(e => e.name === 'signup_started').length), 1);
      await page.locator('#current-cost').fill('36.50');
      await page.locator('#cost-form button').click();
      assert.equal(await page.locator('#cost-result').isVisible(), true);
      assert.deepEqual(await page.evaluate(() => window.captured.filter(e => e.name === 'feature_used').map(e => e.props.feature)), ['annual_cost_calculator']);
      const properties = await page.evaluate(() => window.captured.filter(e => e.name === 'feature_used').map(e => e.props));
      assert.equal(JSON.stringify(properties).includes('36.50'), false);
      assert.deepEqual(errors, []);
      await page.close();
    }
    for (const options of [{ consent: null }, { consent: 'declined' }, { gpc: true }, { dnt: true }, { webdriver: true }]) {
      const { page, errors } = await pageFor(options);
      await page.waitForTimeout(250);
      assert.equal(await page.evaluate(() => Boolean(window.sdkOptions)), false);
      assert.equal(await page.locator('#hero-title').innerText().then(s => s.includes('Focus on Your Business')), false);
      assert.deepEqual(errors, []);
      await page.close();
    }
    const { page } = await pageFor({ consent: null });
    await page.getByRole('button', { name: 'Allow analytics', exact: true }).click();
    await page.waitForFunction(() => window.captured.some(e => e.name === 'page_view'));
    await page.getByRole('button', { name: 'Cookie settings', exact: true }).click();
    await page.getByRole('button', { name: 'Keep analytics off', exact: true }).click();
    assert.equal(await page.evaluate(() => window.replayStopped && window.optedOut), true);
    const count = await page.evaluate(() => window.captured.length);
    await page.evaluate(() => window.mooreAnalytics.track('feature_used', { feature: 'annual_cost_calculator' }));
    assert.equal(await page.evaluate(() => window.captured.length), count);
    await page.close();
    console.log('PASS: responsive control/test, identical plans, CTA counts, calculator success, masked inputs, consent, GPC, DNT, webdriver and withdrawal.');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
