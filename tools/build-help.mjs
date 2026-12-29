#!/usr/bin/env node
// Builds the /help center from content/help.json and keeps sitemap.xml in sync.
// Zero dependencies. Run: node tools/build-help.mjs   (--check fails if output is stale)
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pagePhotoFigure } from "./page-photos.mjs";
const WEB = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://frontstepsites.com";
const HELP = "/help";
const help = JSON.parse(readFileSync(join(WEB, "content", "help.json"), "utf8"));
const ORG = { "@type": "Organization", name: "Front Step Sites", url: SITE + "/" };
const CONTACT_HTML = 'Email <a href="mailto:hello@frontstepsites.com">hello@frontstepsites.com</a> or <a href="https://app.frontstepsites.com/login">sign in to your account</a> to send a request.';

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ld = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "<\/script>";
const PUBLISHED = help.published || "2026-12-16";
const UPDATED_LABEL = new Date(PUBLISHED + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const bySlug = new Map(help.articles.map((a) => [a.slug, a]));
const categories = [...new Set(help.articles.map((a) => a.category))];
function validate() {
  const banned = /free trial|no card|no credit card|without a card|free plan/i;
  const seen = new Set();
  for (const a of help.articles) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)) throw new Error("bad slug " + a.slug);
    if (seen.has(a.slug)) throw new Error("duplicate slug " + a.slug);
    seen.add(a.slug);
    const text = JSON.stringify(a);
    if (banned.test(text)) throw new Error("banned phrase in " + a.slug);
    for (const r of a.related || []) if (!bySlug.has(r)) throw new Error(a.slug + " links missing related " + r);
  }
}
function articleBody(a) {
  const steps = (a.steps || []).map((s) => "<li>" + esc(s) + "</li>").join("");
  const tips = (a.tips || []).map((s) => "<li>" + esc(s) + "</li>").join("");
  const faq = (a.faq || []).map((f) => "<h3>" + esc(f.q) + "</h3><p>" + esc(f.a) + "</p>").join("");
  const related = (a.related || []).map((r) => '<li><a href="' + HELP + "/" + r + '/">' + esc(bySlug.get(r).title) + "</a></li>").join("");
  return '<p class="help-summary">' + esc(a.summary) + "</p>"
    + (steps ? "<h2>Steps</h2><ol>" + steps + "</ol>" : "")
    + (tips ? "<h2>Practical tips</h2><ul>" + tips + "</ul>" : "")
    + (faq ? "<h2>Common questions</h2>" + faq : "")
    + (related ? "<h2>Related articles</h2><ul>" + related + "</ul>" : "")
    + "<h2>Need more help?</h2><p>" + CONTACT_HTML + "</p>";
}
function articleLd(a) {
  const url = SITE + HELP + "/" + a.slug + "/";
  const out = [
    { "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.description, url, mainEntityOfPage: url, datePublished: PUBLISHED, dateModified: PUBLISHED, articleSection: a.category, author: ORG, publisher: ORG },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: "Help center", item: SITE + HELP + "/" },
      { "@type": "ListItem", position: 3, name: a.title, item: url } ] },
  ];
  if ((a.faq || []).length) out.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  return out;
}
function hubBody() {
  return '<p class="help-summary">' + esc(help.hubDescription) + "</p>" + categories.map((c) => "<h2>" + esc(c) + "</h2><ul>" + help.articles.filter((a) => a.category === c).map((a) => '<li><a href="' + HELP + "/" + a.slug + '/">' + esc(a.title) + "</a><br><span>" + esc(a.description) + "</span></li>").join("") + "</ul>").join("")
    + "<h2>Need more help?</h2><p>" + CONTACT_HTML + "</p>";
}
function hubLd() {
  const url = SITE + HELP + "/";
  return [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: help.hubTitle, description: help.hubDescription, url, publisher: ORG, mainEntity: { "@type": "ItemList", itemListElement: help.articles.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + HELP + "/" + a.slug + "/", name: a.title })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [ { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: "Help center", item: url } ] },
  ];
}
const helpPaths = () => [HELP + "/", ...help.articles.map((a) => HELP + "/" + a.slug + "/")];

const HELP_CSS = ".help-summary{font-size:1.1em}.doc ol li,.doc ul li{margin:.35em 0}.doc h3{margin-top:1.2em}";
const fullTitle = (t) => {
  if (/Help Center/.test(t)) return t;
  const full = t + ' | Front Step Sites Help';
  // Drop the help suffix when it would push the title past 60 characters.
  return full.length <= 60 || t.length > 60 ? full : t;
};
function page({ title, description, path, body, lds, crumb }) {
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
  + "<title>" + esc(fullTitle(title)) + "</title>\n"
  + '<meta name="description" content="' + esc(description) + '">\n'
  + '<link rel="canonical" href="' + SITE + path + '">\n'
  + '<meta name="robots" content="index, follow">\n'
  + '<meta name="google-site-verification" content="o99-pefOA6pR2C5f_pPemZCLI9MPywug-MAAubRePjQ" />\n'
  + '<meta property="og:title" content="' + esc(fullTitle(title)) + '">\n<meta property="og:description" content="' + esc(description) + '">\n<meta property="og:type" content="article">\n<meta property="og:url" content="' + SITE + path + '">\n'
  + '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=optional" rel="stylesheet" media="print" onload="this.media=\'all\'">\n'
  + '<link rel="stylesheet" href="/assets/read.css">\n<style>' + HELP_CSS + "</style>\n"
  + lds.map(ld).join("\n") + "\n"
  + '<script defer src="/analytics-consent.js"><\/script><script defer src="https://click-shield.loganjmoore.workers.dev/shield.js?site=frontstepsites"><\/script>\n<script defer src="/posthog-web.js"><\/script>\n<script defer src="/moore-product-analytics.js"><\/script>\n<script defer src="/assets/product-analytics.js"><\/script>\n</head>\n<body data-layout="' + (path === HELP + "/" ? "help-index" : "article") + '">\n'
  + '<header class="site"><div class="wrap">\n  <a class="brand" href="/" aria-label="Front Step Sites home"><img src="/assets/frontstep-sites-logo.png" alt="Front Step Sites" width="694" height="160"></a>\n  <nav aria-label="Main navigation">\n    <a class="hide-sm" href="/#examples">Website Examples</a>\n    <a class="hide-sm" href="/#pricing">Pricing</a>\n    <a class="hide-sm" href="/help/">Help</a>\n    <a class="hide-sm" href="/blog/">Blog</a>\n    <a class="hide-sm" href="https://app.frontstepsites.com/login">Sign in</a>\n    <a class="btn" href="https://app.frontstepsites.com/get-started">Start Launch, $99/yr</a>\n  </nav>\n</div></header>\n'
  + '<main class="read"><div class="wrap">\n<article class="doc">\n<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">&rsaquo;</span>' + crumb + "</nav>\n"
  + "<h1>" + esc(title) + '</h1>\n<p class="updated">Updated ' + UPDATED_LABEL + "</p>\n" + pagePhotoFigure(path) + body + "\n</article>\n</div></main>\n"
  + '<footer class="site"><div class="wrap">\n  <span>Front Step Sites &middot; <a href="mailto:hello@frontstepsites.com">hello@frontstepsites.com</a></span>\n  <span><a href="/help/">Help</a> &middot; <a href="/blog/">Blog</a> &middot; <a href="/privacy/">Privacy</a> &middot; <a href="/terms/">Terms</a> &middot; <a href="https://app.frontstepsites.com/login">Customer sign in</a></span>\n  <span class="disambig">Front Step Sites (frontstepsites.com) is unrelated to FRONTSTEPS, the property-management/HOA software company.</span>\n<address style="font-style: normal; font-size: 14px; line-height: 1.6; margin-top: 16px;"><strong>Mailing address</strong><br />3060 Mercer University Dr Ste 110<br />Atlanta, GA 30341</address></div></footer>\n</body>\n</html>\n';
}
validate();
const out = new Map();
out.set("help/index.html", page({ title: help.hubTitle, description: help.hubDescription, path: HELP + "/", body: hubBody(), lds: hubLd(), crumb: "<span>Help center</span>" }));
for (const a of help.articles) out.set("help/" + a.slug + "/index.html", page({ title: a.title, description: a.description, path: HELP + "/" + a.slug + "/", body: articleBody(a), lds: articleLd(a), crumb: '<a href="/help/">Help center</a>' }));
// sitemap: replace any /help/ entries with the current set, keep everything else untouched
const smPath = join(WEB, "sitemap.xml");
const sm = readFileSync(smPath, "utf8").split("\n").filter((l) => !l.includes(SITE + HELP + "/"));
const close = sm.findIndex((l) => l.trim() === "</urlset>");
sm.splice(close, 0, ...helpPaths().map((p) => "  <url><loc>" + SITE + p + "</loc><lastmod>" + PUBLISHED + "</lastmod></url>"));
out.set("sitemap.xml", sm.join("\n"));

function withHelpLlms(text) {
  const base = text.replace(/\n## Help center\n[\s\S]*$/, "").replace(/\n*$/, "\n");
  const lines = ["- [" + help.hubTitle + "](" + SITE + HELP + "/): " + help.hubDescription, ...help.articles.map((a) => "- [" + a.title + "](" + SITE + HELP + "/" + a.slug + "/): " + a.description)];
  return base + "\n## Help center\n\n" + lines.join("\n") + "\n";
}
out.set("llms.txt", withHelpLlms(readFileSync(join(WEB, "llms.txt"), "utf8")));
if (process.argv.includes("--check")) {
  const stale = [...out].filter(([f, c]) => !existsSync(join(WEB, f)) || readFileSync(join(WEB, f), "utf8") !== c).map(([f]) => f);
  if (stale.length) { console.error("Stale help output: " + stale.slice(0, 10).join(", ")); process.exit(1); }
  console.log("Verified " + help.articles.length + " help articles and sitemap.");
  process.exit(0);
}
rmSync(join(WEB, "help"), { recursive: true, force: true });
for (const [f, c] of out) { mkdirSync(dirname(join(WEB, f)), { recursive: true }); writeFileSync(join(WEB, f), c); }
console.log("Built " + help.articles.length + " help articles, help hub, sitemap.");
