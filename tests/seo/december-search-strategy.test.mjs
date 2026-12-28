import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const faqSchema = (html) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
  .map((match) => JSON.parse(match[1]))
  .find((value) => value["@type"] === "FAQPage");

test("domain ownership guide includes a private four-item control check and matching FAQ", () => {
  const html = read("blog/who-owns-your-domain-name-and-why-it-matters/index.html");
  assert.match(html, /<title>Website Domain Ownership: Who Controls Your Domain\?<\/title>/);
  assert.match(html, /<meta name="description" content="Learn registrant rights, registrar-account access, DNS control, and how to check each part of your website domain ownership\.">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/frontstepsites\.com\/blog\/who-owns-your-domain-name-and-why-it-matters\/">/);
  const checkMarkup = html.slice(html.indexOf('<section class="domain-control-check"'), html.indexOf("</section>", html.indexOf('<section class="domain-control-check"')));
  assert.equal((checkMarkup.match(/type="checkbox"/g) || []).length, 4);
  assert.match(html, /refreshing the page resets every checkbox/);
  assert.match(html, /not stored or transmitted/);
  assert.match(html, /Can a web designer manage DNS without owning my domain\?/);
  assert.ok(html.indexOf('id="domain-control-check"') < html.indexOf("If a web designer registers a domain for you"));
  const faq = faqSchema(html);
  assert.equal(faq.mainEntity.length, 5);
  assert.equal(faq.mainEntity.at(-1).name, "Can a web designer manage DNS without owning my domain?");
});

test("domain control controller returns all three result bands without persistence or network calls", () => {
  const html = read("blog/who-owns-your-domain-name-and-why-it-matters/index.html");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  const source = scripts.find((script) => script.includes('document.getElementById("domain-control-check")'));
  assert.ok(source);
  const events = [];
  const boxes = Array.from({ length: 4 }, () => ({ checked: false, addEventListener: (name, fn) => events.push(fn) }));
  const result = { innerHTML: "" };
  const check = {
    querySelectorAll(selector) {
      return selector.endsWith(":checked") ? boxes.filter((box) => box.checked) : boxes;
    },
  };
  vm.runInNewContext(source, { document: { getElementById: (id) => id === "domain-control-check" ? check : result } });
  assert.match(result.innerHTML, /0 of 4 confirmed: Access is incomplete/);
  boxes[0].checked = boxes[1].checked = true;
  events[0]();
  assert.match(result.innerHTML, /2 of 4 confirmed: Some access is incomplete/);
  boxes[2].checked = boxes[3].checked = true;
  events[2]();
  assert.match(result.innerHTML, /4 of 4 confirmed: Core domain control is documented/);
  assert.match(result.innerHTML, /Start Launch/);
  assert.doesNotMatch(source, /fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/);
});

test("domain transfer guide distinguishes ownership and provider changes before preflight", () => {
  const html = read("blog/how-to-move-a-domain-to-a-new-provider/index.html");
  const choice = html.indexOf('id="new-owner-or-new-registrar-choose-the-right-transfer"');
  const preflight = html.indexOf('id="domain-transfer-preflight-checklist"');
  assert.ok(choice > 0 && choice < preflight);
  for (const row of ["Registrant change", "Same-registrar account move", "Registrar transfer"]) assert.match(html, new RegExp(`<td>${row}<\\/td>`));
  assert.match(html, /assets\/domain-transfer-preflight\.csv/);
  const faq = faqSchema(html);
  for (const question of ["Does transferring a domain to a new registrar change its owner?", "Can I give a domain to a new owner without moving registrars?"]) {
    assert.ok(faq.mainEntity.some((item) => item.name === question));
    assert.match(html, new RegExp(question.replace("?", "\\?")));
  }
});

test("restaurant description guide has a framework, three fictional examples, CTA, and matching FAQ", () => {
  const html = read("blog/restaurant-homepage-copy/index.html");
  assert.match(html, /<title>Restaurant Page Description: Homepage Copy Examples<\/title>/);
  assert.match(html, /"datePublished":"2026-09-26","dateModified":"2026-12-04"/);
  assert.match(html, /A restaurant homepage description you can adapt/);
  assert.match(html, /\[Cuisine\].*\[location\].*\[service style\].*\[signature detail you can verify\].*\[Real next action/);
  assert.equal((html.match(/This fictional example uses made-up details/g) || []).length, 3);
  assert.match(html, /Replace before publishing/);
  assert.match(html, /href="\/blog\/website-restaurant\/"/);
  assert.match(html, /href="https:\/\/app\.frontstepsites\.com\/get-started">Start my restaurant website<\/a>/);
  const faq = faqSchema(html);
  assert.equal(faq.mainEntity.at(-1).name, "How long should a restaurant homepage description be?");
});

test("restaurant review guide leads with verified phone and computer steps and preserves owner assets", () => {
  const html = read("blog/restaurant-get-more-reviews/index.html");
  const guest = html.indexOf('id="how-a-guest-leaves-a-google-review-for-a-restaurant"');
  const owner = html.indexOf('id="set-up-your-google-review-link-and-qr-code"');
  assert.ok(guest > 0 && guest < owner);
  for (const text of ["On a phone in Google Maps", "On a computer in Google Maps", "real experience", "should not dictate the sentiment", "Google-provided QR code"]) assert.match(html, new RegExp(text));
  assert.match(html, /assets\/restaurant-review-routine\.csv/);
  assert.match(html, /support\.google\.com\/contributionpolicy\/answer\/7400114/);
  assert.match(html, /support\.google\.com\/business\/answer\/16816815/);
  const faq = faqSchema(html);
  const account = faq.mainEntity.find((item) => item.name === "Does someone need a Gmail address to leave a Google review?");
  assert.match(account.acceptedAnswer.text, /Google Account.*non-Gmail email address/);
});
