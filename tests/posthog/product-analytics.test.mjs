import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../../', import.meta.url);
const source = readFileSync(new URL('assets/product-analytics.js', root), 'utf8');
function mount(variant, throws = false) {
  const events = [], flags = [], listeners = new Map();
  const headline = { innerHTML: 'Original headline' };
  const pricing = { setAttribute: (key, value) => { pricing[key] = value; } };
  const api = variant === undefined ? undefined : {
    track(name, props) { if (throws) throw Error('Unavailable'); events.push({ name, props }); },
    onVariant(flag, cb) { if (throws) throw Error('Unavailable'); flags.push(flag); cb(variant); },
  };
  vm.runInNewContext(source, {
    window: { mooreAnalytics: api }, URL, location: { href: 'https://frontstepsites.com/' },
    document: { addEventListener: (name, cb) => listeners.set(name, cb), getElementById: () => headline, querySelector: () => pricing },
  });
  return { headline, pricing, events, flags, click: href => listeners.get('click')({ target: { closest: () => ({ href }) } }) };
}
test('only the exact portal get-started destination adds a signup event', () => {
  const page = mount('control');
  for (const href of ['https://app.frontstepsites.com/get-started', 'https://app.frontstepsites.com/get-started/?plan=launch']) page.click(href);
  for (const href of ['https://app.frontstepsites.com/register', 'https://app.frontstepsites.com/pricing', 'https://app.frontstepsites.com/login', 'https://other.example/get-started', 'mailto:hello@frontstepsites.com']) page.click(href);
  assert.equal(page.events.length, 2);
  assert.equal(page.events[0].name, 'signup_started');
  assert.equal(JSON.stringify(page.events[0].props), '{"source":"cta"}');
});
test('control, unavailable and unknown flags preserve the original headline and layout', () => {
  for (const variant of [undefined, 'control', false, 'unknown']) {
    const page = mount(variant);
    assert.equal(page.headline.innerHTML, 'Original headline');
    assert.notEqual(page.pricing['data-pricing-layout'], 'test');
    assert.doesNotThrow(() => page.click('https://app.frontstepsites.com/get-started'));
  }
  const broken = mount('test', true);
  assert.equal(broken.headline.innerHTML, 'Original headline');
  assert.doesNotThrow(() => broken.click('https://app.frontstepsites.com/get-started'));
});
test('only the two requested test flags change presentation', () => {
  const page = mount('test');
  assert.deepEqual(page.flags, ['frontstep_hero_headline', 'frontstep_pricing_layout']);
  assert.match(page.headline.innerHTML, /Focus on Your Business/);
  assert.match(page.headline.innerHTML, /\$99\/Year/);
  assert.equal(page.pricing['data-pricing-layout'], 'test');
});
test('every public HTML document loads both assets once, after the legacy loader', () => {
  let count = 0;
  function walk(dir) {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      if (item.name.startsWith('.') || item.name === 'node_modules') continue;
      const path = new URL(item.name + (item.isDirectory() ? '/' : ''), dir);
      if (item.isDirectory()) walk(path);
      else if (item.name.endsWith('.html')) {
        const html = readFileSync(path, 'utf8');
        if (!html.includes('/posthog-web.js')) continue;
        count++;
        for (const asset of ['/moore-product-analytics.js', '/assets/product-analytics.js']) {
          assert.equal(html.split(`src="${asset}"`).length - 1, 1, path.pathname);
          assert.ok(html.indexOf(asset) > html.indexOf('/posthog-web.js'));
        }
      }
    }
  }
  walk(root);
  assert.ok(count >= 490);
});

async function sharedBrowser({ consent = 'accepted', gpc = false, dnt = null, webdriver = false } = {}) {
  const captures = [], listeners = new Map(), values = new Map(), scripts = [], pixels = [];
  if (consent) values.set('frontstep_analytics_consent', consent);
  let options;
  const sdk = {
    __loaded: true, init(key, opts) { options = opts; opts.loaded(this); },
    register() {}, capture(name, props) { captures.push({ name, props }); },
    stopSessionRecording() {}, opt_out_capturing() {}, reset() {},
  };
  const win = { posthog: sdk, mooreTrack: name => pixels.push(name), addEventListener: (name, cb) => listeners.set(name, cb) };
  const ctx = {
    window: win, document: { referrer: '', getElementById: () => null, addEventListener() {}, createElement: () => ({}), head: { appendChild: el => scripts.push(el) } },
    navigator: { globalPrivacyControl: gpc, doNotTrack: dnt, webdriver },
    location: { hostname: 'frontstepsites.com', pathname: '/', origin: 'https://frontstepsites.com', search: '' },
    localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) },
    history: { pushState() {}, replaceState() {} }, URL, URLSearchParams,
    setTimeout() {}, setInterval() {}, clearInterval() {},
    fetch: async () => ({ ok: true, json: async () => ({ key: 'phc_test', product: 'frontstepsites.com', consentKey: 'frontstep_analytics_consent' }) }),
  };
  vm.runInNewContext(readFileSync(new URL('moore-product-analytics.js', root), 'utf8'), ctx);
  await new Promise(resolve => setImmediate(resolve));
  return { win, captures, listeners, scripts, options };
}
test('shared loader emits one page view and configures masked-input replay after consent', async () => {
  const page = await sharedBrowser();
  assert.deepEqual(page.captures.map(e => e.name), ['page_view']);
  assert.equal(page.options.capture_pageview, false);
  assert.equal(page.options.autocapture, true);
  assert.equal(page.options.session_recording.maskAllInputs, true);
});
test('shared loader keeps pending, declined, GPC, DNT and automation sessions off', async () => {
  for (const options of [{ consent: null }, { consent: 'declined' }, { gpc: true }, { dnt: '1' }, { webdriver: true }]) {
    const page = await sharedBrowser(options);
    assert.equal(page.options, undefined);
    assert.equal(page.captures.length, 0);
    assert.equal(page.scripts.length, 0);
  }
});
test('legacy lead maps once and pixel bus survives either initialization order', async () => {
  const page = await sharedBrowser();
  page.listeners.get('website:analytics-event')({ detail: { name: 'lead_submitted' } });
  assert.equal(page.captures.filter(e => e.name === 'first_key_action').length, 1);
  assert.equal(page.captures.at(-1).props.action, 'lead_form');
  const pixels = [];
  page.win.mooreTrack = name => pixels.push(name);
  page.win.mooreTrack('StartTrial');
  assert.deepEqual(pixels, ['StartTrial']);
  assert.equal(page.captures.at(-1).name, 'trial_started');
});
