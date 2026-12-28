import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const slugs = [
  "calculate-website-break-even-jobs",
  "carpet-cleaning-website-drying-times",
  "chimney-sweep-website-checklist",
  "commercial-cleaning-walkthrough-page",
  "compare-website-quotes-scope-checklist",
  "concrete-contractor-project-gallery",
  "customer-question-to-website-faq",
  "dog-walker-service-area-website",
  "domain-renewal-handover-checklist",
  "duplicate-service-pages-merge-checklist",
  "fence-installer-estimate-page",
  "flooring-installer-website-materials",
  "gutter-cleaning-quote-page",
  "holiday-closure-website-message",
  "hvac-maintenance-plan-website-copy",
  "junk-removal-website-accepted-items",
  "launch-vs-grow-website-plan-choice",
  "local-project-case-study-template",
  "minimum-job-charge-website-wording",
  "mobile-welding-business-website-checklist",
  "monthly-website-update-request-plan",
  "painter-occupied-home-project-page",
  "pdf-brochure-vs-website-service-page",
  "pet-groomer-website-first-appointment",
  "pool-service-route-website",
  "protect-email-when-changing-website",
  "quote-request-vs-booking-button",
  "remove-discontinued-service-from-website",
  "repair-vs-replacement-service-pages",
  "second-domain-for-offline-marketing",
  "separate-business-websites-vs-one-brand",
  "septic-service-website-content",
  "service-page-internal-link-checklist",
  "website-before-business-opens",
  "website-budget-for-seasonal-business",
  "website-contact-form-thank-you-message",
  "website-cost-after-first-year",
  "website-domain-inventory-template",
  "website-for-part-time-tradesperson",
  "website-for-referral-only-business",
  "website-images-cropped-on-phones",
  "website-inquiries-outside-service-area",
  "website-link-preview-outdated-photo",
  "website-portfolio-vs-service-pages",
  "website-rebrand-without-confusing-customers",
  "website-waitlist-when-fully-booked",
  "website-without-business-photos",
  "website-wrong-phone-number-checklist",
  "window-cleaning-commercial-residential-pages",
  "www-and-non-www-website-check"
];
const forbidden = new RegExp("\\b(?:" + ["a"+"i", "ag"+"ents?", "b"+"ots?", "automat"+"ion"].join("|") + ")\\b", "i");
const fields = (source) => Object.fromEntries(source.split("---")[1].trim().split("\n").map(line => {
  const colon = line.indexOf(":");
  return [line.slice(0, colon), line.slice(colon + 1).trim().replace(/^"|"$/g, "")];
}));
const visible = html => html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<[^>]*>/g, " ");
const articles = readdirSync(join(root, "content/blog")).filter(name => name.endsWith(".md"))
  .map(name => ({ name, source: read(`content/blog/${name}`) }))
  .map(article => ({ ...article, data: fields(article.source) }));
const topics = JSON.parse(read("content/topics.json"));

test("December local guide batch contains exactly 50 distinct new titles and slugs", () => {
  assert.equal(slugs.length, 50);
  assert.equal(new Set(slugs).size, 50);
  for (const slug of slugs) {
    const matches = articles.filter(article => article.data.slug === slug);
    assert.equal(matches.length, 1, slug);
    const article = matches[0];
    assert.equal(article.name, `${slug}.md`);
    const title = article.data.title.toLowerCase();
    assert.equal(articles.filter(other => other.data.title.toLowerCase() === title).length, 1, title);
    const entries = topics.filter(topic => topic.slug === slug);
    assert.equal(entries.length, 1, slug);
    assert.equal(entries[0].title, article.data.title);
    assert.equal(entries[0].cluster, "guides");
    assert.equal(article.data.published, "2026-12-20");
    assert.equal(article.data.updated, "2026-12-20");
    assert.ok(!article.data.canonicalTarget);
  }
});

test("all 50 guides have substantive structured copy and compliant generated pages", () => {
  for (const slug of slugs) {
    const source = read(`content/blog/${slug}.md`);
    const data = fields(source);
    const body = source.split("---").slice(2).join("---");
    const plain = body.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    const count = (plain.match(/\b\w+(?:['’-]\w+)*\b/g) || []).length;
    assert.ok(count >= 450 && count <= 800, `${slug}: ${count} words`);
    assert.doesNotMatch(source, forbidden, slug);
    assert.doesNotMatch(body, /\u2014/);
    assert.ok((body.match(/^## /gm) || []).length >= 4, slug);
    assert.match(body, /^## Frequently asked questions$/m);
    assert.ok((body.match(/^### /gm) || []).length >= 2, slug);
    assert.match(body, /^(?:- |\d+\. |### \d+\. |\|)/m, `${slug}: practical list or table`);
    for (const key of ["title", "description", "slug", "cluster", "answer", "updated"]) assert.ok(data[key], `${slug}: ${key}`);
    const html = read(`blog/${slug}/index.html`);
    assert.doesNotMatch(visible(html), forbidden, slug);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://frontstepsites.com/blog/${slug}/">`));
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    for (const meta of html.matchAll(/<meta\b[^>]*>/g)) assert.doesNotMatch(meta[0], forbidden);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
    const article = schemas.find(schema => schema["@type"] === "BlogPosting");
    assert.ok(article, slug);
    assert.equal(article.datePublished, "2026-12-20");
    assert.equal(article.headline, data.title);
    const faq = schemas.find(schema => schema["@type"] === "FAQPage");
    assert.ok(faq.mainEntity.length >= 2, slug);
    for (const item of faq.mainEntity) {
      assert.ok(item.acceptedAnswer.text.length > 20, slug);
      assert.ok(visible(html).includes(item.name), `${slug}: FAQ matches visible question`);
    }
  }
});

test("all 50 guides are discoverable and their local links resolve", () => {
  const index = read("blog/index.html");
  const hub = read("blog/guides/index.html");
  const sitemap = read("sitemap.xml");
  const feed = read("feed.xml");
  const catalog = read("llms.txt");
  for (const slug of slugs) {
    const url = `https://frontstepsites.com/blog/${slug}/`;
    assert.ok(index.includes(`href="/blog/${slug}/"`), slug);
    assert.ok(hub.includes(`href="/blog/${slug}/"`), slug);
    assert.equal(sitemap.split(`<loc>${url}</loc>`).length - 1, 1, slug);
    assert.equal(feed.split(`<link>${url}</link>`).length - 1, 1, slug);
    assert.ok(catalog.includes(`](${url})`), slug);
    const html = read(`blog/${slug}/index.html`);
    for (const match of html.matchAll(/(?:href|src)="(\/[^\"]*)"/g)) {
      const path = match[1].split(/[?#]/)[0];
      assert.ok(existsSync(join(root, path.endsWith("/") ? `${path}index.html` : path)), `${slug}: ${path}`);
    }
  }
});
