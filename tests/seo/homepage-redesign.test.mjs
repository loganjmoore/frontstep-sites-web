import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const faq = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(([,json])=>JSON.parse(json)).find(x=>x['@type']==='FAQPage');
test('homepage keeps existing navigation and buyer flows', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>id);
  assert.equal(ids.length, new Set(ids).size);
  for (const [,anchor] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(anchor), anchor);
  for (const id of ['hero-start','nav-start','pricing-start','final-start']) assert.match(html,new RegExp(`id="${id}"[^>]*href="https://app\\.frontstepsites\\.com/get-started"`));
  assert.match(html,/id="nav-login"[^>]*href="https:\/\/app\.frontstepsites\.com\/login"/);
  assert.match(html,/id="pricing-grow"[^>]*href="https:\/\/app\.frontstepsites\.com\/pricing"/);
  assert.match(html,/action="\/plumber\/" method="get"/);
  assert.match(html,/name="n"[^>]*required/);
  assert.match(html,/href="\/examples\/cleaning\/"/);
  assert.match(html,/\/posthog-web\.js/);
  assert.match(html,/\/analytics-consent\.js/);
});
test('approved redesign preserves verified prices, scope and example identity', () => {
  assert.match(html,/\$99<span>\/year<\/span>/);
  assert.match(html,/\$29<span>\/month<\/span>/);
  assert.match(html,/Or \$290\/yr/);
  assert.match(html,/4 marketing updates per Central calendar month/);
  assert.doesNotMatch(html,/\$199|most popular/i);
  assert.match(html,/illustrative example/);
  for (const path of ['frontstep-sites-logo.png','joes-plumbing-logo.png','frontstep-faucet-hero.webp']) assert.ok(existsSync(new URL(`../../assets/${path}`,import.meta.url)),path);
  assert.equal((html.match(/<details>/g)||[]).length,faq.mainEntity.length);
});
