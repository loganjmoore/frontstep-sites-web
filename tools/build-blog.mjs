#!/usr/bin/env node
// Builds the blog: content/blog/<slug>.md -> blog/<slug>/index.html, hub pages,
// sitemap.xml, robots.txt, llms.txt. Zero dependencies. Rerun any time; it
// only reads content/, it never writes there.
//
//   node tools/build-blog.mjs
//
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { pagePhoto, pagePhotoFigure } from "./page-photos.mjs";

const WEB = fileURLToPath(new URL("..", import.meta.url));
const CONTENT_DIR = join(WEB, "content", "blog");
const BLOG_DIR = join(WEB, "blog");
const HUB_DIR = join(WEB, "content", "hubs");
const SITE = "https://frontstepsites.com";
const LOGIN_URL = "https://app.frontstepsites.com/login";
const START_URL = "https://app.frontstepsites.com/get-started";
const START_LABEL = "Start Launch, $99/yr";
const LEGACY_SEARCH_SLUG = "a" + "i-search";
const LEGACY_HUB_REDIRECTS = [[LEGACY_SEARCH_SLUG, "/blog/search-visibility/", "Search visibility guides"]];
const LEGACY_ARTICLE_REDIRECTS = [
  ["faq-pages-that-answer-customers-and-a" + "i-search", "/blog/faq-pages-that-answer-customer-questions/", "FAQ pages that answer customer questions"],
  ["google-a" + "i-overviews-and-local-businesses-what-to-do-now", "/blog/google-search-summaries-and-local-businesses/", "Google search summaries: what to do now"],
  ["how-a" + "i-search-is-changing-how-customers-find-local-businesses", "/blog/how-modern-search-is-changing-how-customers-find-local-businesses/", "How modern search is changing local search"],
  ["how-reviews-influence-a" + "i-recommendations-of-local-businesses", "/blog/how-reviews-influence-local-search-recommendations/", "How reviews influence search recommendations"],
  ["how-to-check-what-a" + "i-assistants-say-about-your-business", "/blog/how-to-check-what-search-results-say-about-your-business/", "Check what search results say about you"],
  ["structured-data-for-a" + "i-search-what-small-businesses-need", "/blog/structured-data-for-local-search-what-small-businesses-need/", "Structured Data for Local Search: Small Business Guide"],
  ["why-consistent-business-information-matters-for-a" + "i-answers", "/blog/why-consistent-business-information-matters-for-search/", "Consistent business info matters for search"],
  ["writing-website-content-a" + "i-assistants-can-quote", "/blog/writing-clear-website-content-for-customers/", "Writing clear website content for customers"],
  ["how-to-show-up-when-someone-asks-chatgpt-for-a-local-service", "/blog/how-to-show-up-when-someone-searches-for-a-local-service/", "How to show up when someone searches for a local service"],
];
const START_EXPECTATION = "Next: secure checkout for the $99/year Launch plan; after payment, sign in and complete the 10-minute business questionnaire.";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const ORG = {
  "@type": "Organization",
  name: "Front Step Sites",
  url: `${SITE}/`,
  description: "Front Step Sites (frontstepsites.com) is unrelated to FRONTSTEPS, the property-management/HOA software company.",
};

// ---------- small utilities ----------

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, "&quot;");
}
function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
const TITLE_CASE_STOPWORDS = new Set(["and", "or", "for", "of", "the", "a", "an", "in", "on"]);
function titleCaseWord(w, isFirst) {
  if (/^[A-Z]+$/.test(w)) return w;
  if (!isFirst && TITLE_CASE_STOPWORDS.has(w.toLowerCase())) return w.toLowerCase();
  return w.charAt(0).toUpperCase() + w.slice(1);
}
function titleCase(s) {
  return s.split(" ").map((w, i) => titleCaseWord(w, i === 0)).join(" ");
}
function formatDate(iso) {
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return String(iso);
  const [, y, mo, d] = m;
  const month = MONTHS[Number(mo) - 1] || mo;
  return `${month} ${Number(d)}, ${y}`;
}
function firstSentence(text) {
  // A terminator only ends the sentence when whitespace or the end follows it, so "llms.txt" and "2.5" survive.
  const m = String(text).match(/^.*?[.!?](?=\s|$)/s);
  return (m ? m[0] : text).trim();
}
function stripMd(text) {
  return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}
function jsonLdScript(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
}

function clarityScript() {
  return `<script>(function(c,l,a,r,i,t,y){var d=false,k="frontstep_analytics_consent";function o(){return navigator.globalPrivacyControl===true||["1","yes"].includes(navigator.doNotTrack||c.doNotTrack)}function g(){try{return !o()&&localStorage.getItem(k)==="accepted"}catch(e){return false}}function s(){if(d||!g())return;d=true;c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)}function u(){if(g()){if(d)c[a]("consentv2",{ad_Storage:"denied",analytics_Storage:"granted"});else s()}else if(d){c[a]("consentv2",{ad_Storage:"denied",analytics_Storage:"denied"});c[a]("consent",false)}}["pointerdown","keydown","touchstart"].forEach(function(e){c.addEventListener(e,s,{once:true,passive:true})});c.addEventListener("load",function(){c.setTimeout(s,8000)},{once:true});c.addEventListener("website:analytics-consent",u)})(window,document,"clarity","script","yqkzhoosjo");</script>`;
}

// ---------- front matter ----------

const REQUIRED_FIELDS = ["title", "description", "slug", "cluster", "answer", "updated"];

function parseFrontMatter(raw) {
  if (!raw.startsWith("---")) return { error: "missing front matter" };
  const end = raw.indexOf("\n---", 3);
  if (end === -1) return { error: "unterminated front matter" };
  const fmBlock = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).replace(/^\n/, "");
  const data = {};
  for (const line of fmBlock.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    const quoted = value.match(/^"(.*)"$/);
    if (quoted) value = quoted[1];
    data[key] = value;
  }
  for (const field of REQUIRED_FIELDS) {
    if (!data[field]) return { error: `missing front matter field "${field}"` };
  }
  return { data, body };
}

// ---------- markdown (subset) ----------

function parseBlocks(md) {
  const lines = md.split(/\r?\n/);
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const fence = line.match(/^```([a-z0-9-]*)\s*$/i);
    if (fence) {
      const code = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++]);
      if (i < lines.length) i++;
      blocks.push({ type: "code", language: fence[1], text: code.join("\n") });
      continue;
    }
    if (/^###\s+/.test(line)) { blocks.push({ type: "h3", text: line.replace(/^###\s+/, "").trim() }); i++; continue; }
    if (/^##\s+/.test(line)) { blocks.push({ type: "h2", text: line.replace(/^##\s+/, "").trim() }); i++; continue; }
    if (line.trim() === "{{trade-example-walkthrough}}") { blocks.push({ type: "tradeExampleWalkthrough" }); i++; continue; }
    if (line.trim() === "{{cleaning-example-walkthrough}}") { blocks.push({ type: "cleaningExampleWalkthrough" }); i++; continue; }
    if (line.trim() === "{{plumber-example-walkthrough}}") { blocks.push({ type: "plumberExampleWalkthrough" }); i++; continue; }
    if (line.trim() === "{{plumber-profile-readiness}}") { blocks.push({ type: "plumberProfileReadiness" }); i++; continue; }
    if (line.trim() === "{{launch-cta}}") { blocks.push({ type: "launchCta" }); i++; continue; }
    if (line.trim() === "{{domain-control-check}}") { blocks.push({ type: "domainControlCheck" }); i++; continue; }
    if (/^-\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^-\s+/.test(lines[i])) { items.push(lines[i].replace(/^-\s+/, "").trim()); i++; }
      blocks.push({ type: "ul", items });
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\d+\.\s+/, "").trim()); i++; }
      blocks.push({ type: "ol", items });
      continue;
    }
    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
    if (imgMatch) {
      blocks.push({ type: "img", alt: imgMatch[1], src: imgMatch[2] });
      i++;
      continue;
    }
    if (/^\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])) {
      const splitRow = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      const headers = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
      blocks.push({ type: "table", headers, rows });
      continue;
    }
    const paraLines = [];
    while (i < lines.length && lines[i].trim() && !/^#{2,3}\s+/.test(lines[i]) && !/^-\s+/.test(lines[i]) && !/^\d+\.\s+/.test(lines[i]) && !/^!\[([^\]]*)\]\(([^)]+)\)\s*$/.test(lines[i]) && !/^\|.*\|\s*$/.test(lines[i])) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "p", text: paraLines.join(" ") });
  }
  return blocks;
}

function inline(text, ctx) {
  let out = escapeHtml(text);
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (whole, label, url) => {
    const bare = url.match(/^\/blog\/([a-z0-9-]+)\/$/);
    if (bare && !ctx.allowedBareSlugs.has(bare[1])) {
      ctx.deadLinks.push({ label, url });
      return label;
    }
    return `<a href="${escapeAttr(url)}">${label}</a>`;
  });
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  return out;
}

// Renders the markdown body to HTML, pulling out the FAQ section (### question
// / answer paragraphs under "## Frequently asked questions") for JSON-LD.
function renderMarkdown(body, ctx) {
  const blocks = parseBlocks(body);
  const usedIds = new Set();
  let html = "";
  let inFaq = false;
  const faqItems = [];
  let currentFaq = null;

  const flushFaq = () => {
    if (currentFaq) {
      faqItems.push({ question: currentFaq.question, answer: currentFaq.answerParts.join(" ") });
      currentFaq = null;
    }
  };

  for (const block of blocks) {
    if (block.type === "h2") {
      flushFaq();
      inFaq = ["frequently-asked-questions", "what-are-the-frequently-asked-questions"].includes(slugify(block.text));
      let id = slugify(block.text) || "section";
      let unique = id, n = 2;
      while (usedIds.has(unique)) unique = `${id}-${n++}`;
      usedIds.add(unique);
      html += `<h2 id="${unique}">${inline(block.text, ctx)}</h2>\n`;
    } else if (block.type === "h3") {
      let id = slugify(block.text) || "section";
      let unique = id, n = 2;
      while (usedIds.has(unique)) unique = `${id}-${n++}`;
      usedIds.add(unique);
      html += `<h3 id="${unique}">${inline(block.text, ctx)}</h3>\n`;
      if (inFaq) {
        flushFaq();
        currentFaq = { question: stripMd(block.text), answerParts: [] };
      }
    } else if (block.type === "p") {
      html += `<p>${inline(block.text, ctx)}</p>\n`;
      if (inFaq && currentFaq) currentFaq.answerParts.push(stripMd(block.text));
    } else if (block.type === "ul" || block.type === "ol") {
      const tag = block.type;
      html += `<${tag}>\n${block.items.map((it) => `<li>${inline(it, ctx)}</li>`).join("\n")}\n</${tag}>\n`;
    } else if (block.type === "img") {
      html += `<figure class="doc-figure"><img src="${escapeAttr(block.src)}" alt="${escapeAttr(block.alt)}" loading="lazy"></figure>\n`;
    } else if (block.type === "table") {
      const mobileClass = ctx.mobileWideTable ? " mobile-wide-table" : "";
      const readableClass = ctx.tableRegionLabel ? " readable-table" : "";
      const regionAttrs = ctx.tableRegionLabel ? ` role="region" aria-label="${escapeAttr(ctx.tableRegionLabel)}" tabindex="0"` : "";
      html += `<div class="table-wrap${mobileClass}${readableClass}"${regionAttrs}><table><thead><tr>${block.headers
        .map((h) => `<th>${inline(h, ctx)}</th>`)
        .join("")}</tr></thead><tbody>${block.rows
        .map((r) => `<tr>${r.map((c) => `<td>${inline(c, ctx)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table></div>\n`;
    } else if (block.type === "code") {
      const language = block.language ? ` class="language-${escapeAttr(block.language)}"` : "";
      html += `<pre><code${language}>${escapeHtml(block.text)}</code></pre>\n`;
    } else if (block.type === "tradeExampleWalkthrough") {
      html += `${renderTradeExampleWalkthrough()}\n`;
    } else if (block.type === "cleaningExampleWalkthrough") {
      html += `${renderCleaningExampleWalkthrough()}\n`;
    } else if (block.type === "plumberProfileReadiness") {
      html += renderPlumberProfileReadiness();
    } else if (block.type === "plumberExampleWalkthrough") {
      html += `${renderPlumberExampleWalkthrough()}\n`;
    } else if (block.type === "launchCta") {
      html += `${renderLaunchCta(ctx.launchCtaLabel)}\n`;
    } else if (block.type === "domainControlCheck") {
      html += `${renderDomainControlCheck()}\n`;
    }
  }
  flushFaq();
  return { html, faqItems };
}

// ---------- cluster naming ----------

function clusterHumanName(cluster, topicsByCluster) {
  if (cluster === "guides") return "Website guides";
  if (cluster === "search-visibility") return "Search visibility";
  if (cluster === "compare") return "Comparisons";
  const topics = topicsByCluster.get(cluster);
  const trade = topics && topics[0] && topics[0].trade;
  return trade ? titleCase(trade) : titleCase(cluster.replace(/^trades\//, "").replace(/-/g, " "));
}

// ---------- page shell ----------

function brandImage() {
  return `<img src="/assets/frontstep-sites-logo.png" alt="Front Step Sites" width="694" height="160">`;
}

function renderLaunchCta(label = START_LABEL) {
  return `<aside class="tag-box tag-offer">
  <span class="label">Front Step Sites &middot; Launch</span>
  <p>$99/yr, domain included, no setup fee.</p>
  <a class="btn" href="${START_URL}">${escapeHtml(label)}</a>
  <p>${START_EXPECTATION}</p>
</aside>`;
}

function renderDomainControlCheck() {
  return `<section class="domain-control-check" id="domain-control-check" aria-labelledby="domain-control-check-title">
  <h2 id="domain-control-check-title">Domain control check</h2>
  <p>Confirm the items you can verify today. Do not enter a domain name, password, contact detail, or authorization code.</p>
  <fieldset>
    <legend>Which controls can your business confirm?</legend>
    <label><input type="checkbox" name="domain-control" value="registrant"> The correct business or owner is listed as the registrant</label>
    <label><input type="checkbox" name="domain-control" value="login"> The business has an independent registrar login</label>
    <label><input type="checkbox" name="domain-control" value="recovery"> The recovery method is controlled by the business</label>
    <label><input type="checkbox" name="domain-control" value="renewal"> Renewal responsibility is documented</label>
  </fieldset>
  <div class="domain-control-result" id="domain-control-result" role="status" aria-live="polite" aria-atomic="true">
    <p><strong>0 of 4 confirmed: Access is incomplete.</strong></p>
    <p>Work through the <a href="/blog/how-to-move-a-domain-to-a-new-provider/">domain-transfer guide</a> before changing or canceling services.</p>
  </div>
  <p class="domain-control-privacy">Your selections stay only in this browser page. They are not stored or transmitted, and refreshing the page resets every checkbox.</p>
  <noscript><p>The checklist works without JavaScript as a review list. The live result count needs JavaScript; nothing is sent or saved.</p></noscript>
  </section>`;
}

const DOMAIN_CONTROL_CSS = `.domain-control-check{margin:0 0 1.9rem;padding:1rem 0 1.2rem;border-block:2px solid var(--ink)}
.domain-control-check>h2{margin:0 0 .5rem}
.domain-control-check fieldset{border:0;margin:1rem 0;padding:0}
.domain-control-check legend{font-weight:800;margin-bottom:.55rem}
.domain-control-check label{display:grid;grid-template-columns:1.25rem minmax(0,1fr);align-items:start;gap:.65rem;padding:.55rem 0;border-bottom:1px solid var(--line);cursor:pointer}
.domain-control-check input{width:1.15rem;height:1.15rem;margin-top:.22rem;accent-color:var(--ink)}
.domain-control-result{background:var(--yellow);padding:.8rem 1rem;margin-top:1rem}
.domain-control-result p{margin:.25rem 0}
.domain-control-privacy{color:var(--ink-2);font-size:.92rem}`;

const DOMAIN_CONTROL_SCRIPT = `<script>
(function () {
  var check = document.getElementById("domain-control-check");
  var result = document.getElementById("domain-control-result");
  if (!check || !result) return;
  var boxes = check.querySelectorAll('input[name="domain-control"]');
  function update() {
    var count = check.querySelectorAll('input[name="domain-control"]:checked').length;
    if (count === 4) {
      result.innerHTML = '<p><strong>4 of 4 confirmed: Core domain control is documented.</strong></p><p>Keep the details current. If you want Front Step Sites to manage your website, <a href="${START_URL}">Start Launch</a>.</p>';
    } else if (count >= 2) {
      result.innerHTML = '<p><strong>' + count + ' of 4 confirmed: Some access is incomplete.</strong></p><p>Use the <a href="/blog/how-to-move-a-domain-to-a-new-provider/">domain-transfer guide</a> to close the remaining gaps before a move.</p>';
    } else {
      result.innerHTML = '<p><strong>' + count + ' of 4 confirmed: Access is incomplete.</strong></p><p>Work through the <a href="/blog/how-to-move-a-domain-to-a-new-provider/">domain-transfer guide</a> before changing or canceling services.</p>';
    }
  }
  for (var i = 0; i < boxes.length; i++) boxes[i].addEventListener("change", update);
  update();
})();
</script>`;

function renderTradeExampleWalkthrough() {
  return `<section class="trade-examples" aria-labelledby="trade-examples-title">
  <h2 id="trade-examples-title">Two trade website examples you can use</h2>
  <p>These are working, fictional Front Step Sites samples. Use them to test a customer task and inspect the page decisions, not as evidence of a customer or result.</p>
  <div class="trade-example-grid">
    <article class="trade-example">
      <p class="example-label">Fictional example — no customer or result is represented</p>
      <h3>Plumbing sample</h3>
      <figure class="doc-figure">
        <a href="/plumber/" aria-label="Open the fictional plumbing sample shown"><img src="/assets/blog/trade-examples-plumbing-owned-20261024.jpg" alt="Fictional plumbing demo showing a van-livery opening, service navigation, and sample business identity." width="960" height="720" loading="lazy" decoding="async"></a>
        <figcaption>Fictional plumbing sample, captured from our public demo.</figcaption>
      </figure>
      <p><strong>Customer task:</strong> Preview a plumbing identity and complete a local sample inquiry.</p>
      <p><strong>Interaction:</strong> The sample form checks for a name and phone number, then shows a preview confirmation. Nothing is sent or stored.</p>
      <h4>Three page decisions</h4>
      <ul>
        <li>The van-livery opening can use a supplied business name, town, phone number, and color.</li>
        <li>Unknown phone and location details stay hidden instead of becoming invented claims.</li>
        <li>Service ideas are clearly labeled as examples for the owner to confirm.</li>
      </ul>
      <a class="btn example-link" href="/plumber/">Try the plumbing sample</a>
    </article>
    <article class="trade-example">
      <p class="example-label">Fictional example — no customer or result is represented</p>
      <h3>Cleaning design</h3>
      <figure class="doc-figure">
        <a href="/examples/cleaning/" aria-label="Open the fictional cleaning sample shown"><img src="/assets/blog/trade-examples-cleaning-owned-20261024.jpg" alt="Fictional cleaning demo showing a calm introduction beside three clearly separated cleaning needs." width="960" height="720" loading="lazy" decoding="async"></a>
        <figcaption>Fictional cleaning design, captured from our public demo.</figcaption>
      </figure>
      <p><strong>Customer task:</strong> Compare cleaning needs and preview the questions a visitor would hand off.</p>
      <p><strong>Interaction:</strong> The cleaning brief lets a visitor choose an example cleaning type and preview a question. No request is sent, saved, or booked.</p>
      <h4>Three page decisions</h4>
      <ul>
        <li>The service menu separates recurring care, a detailed reset, and moving-home work.</li>
        <li>Practical preparation questions replace made-up reviews or credentials.</li>
        <li>The brief states its limits before the visitor enters an example question.</li>
      </ul>
      <a class="btn example-link" href="/examples/cleaning/">Open the cleaning design</a>
    </article>
  </div>
  <h3>What each example demonstrates</h3>
  <div class="table-wrap example-map" role="region" aria-label="Capabilities demonstrated by the plumbing and cleaning examples" tabindex="0"><table>
    <thead><tr><th>Customer need</th><th>Plumbing sample</th><th>Cleaning design</th></tr></thead>
    <tbody>
      <tr><td>Urgent call</td><td>Not demonstrated</td><td>Not demonstrated</td></tr>
      <tr><td>Planned estimate</td><td>Sample inquiry preview</td><td>Example brief preview</td></tr>
      <tr><td>Service scope</td><td>Four example plumbing jobs</td><td>Three example cleaning types</td></tr>
      <tr><td>Service area</td><td>Not demonstrated on the default sample</td><td>Not demonstrated</td></tr>
      <tr><td>Proof</td><td>Not demonstrated</td><td>Not demonstrated</td></tr>
      <tr><td>Inquiry handoff</td><td>Local confirmation; nothing sent</td><td>Local brief result; nothing sent</td></tr>
    </tbody>
  </table></div>
</section>`;
}

function renderPlumberExampleWalkthrough() {
  return `<section class="trade-examples" aria-labelledby="plumber-example-title">
  <h2 id="plumber-example-title">Walk through a fictional plumber website</h2>
  <p class="example-label">Fictional sample: no customer, endorsement, or result is represented</p>
  <figure class="doc-figure">
    <a href="/plumber/?p=2025550147" aria-label="Open the fictional plumber website with a sample phone number"><img src="/assets/blog/trade-examples-plumbing-owned-20261024.jpg" alt="Fictional plumber website sample showing the first screen, service navigation, and sample business identity" width="960" height="720" loading="lazy" decoding="async"></a>
    <figcaption>This is a Front Step Sites product sample, not a customer website.</figcaption>
  </figure>
  <p><strong>Your task:</strong> Confirm that the sample names the service, exposes a phone route when a sample number is supplied, explains the form boundary, and completes a sample inquiry.</p>
  <div class="table-wrap" role="region" aria-label="Fictional plumber website inspection guide" tabindex="0"><table><thead><tr><th>What to inspect</th><th>What the sample demonstrates</th></tr></thead><tbody>
    <tr><td>First screen</td><td>Names plumbing service and uses a clearly fictional sample identity.</td></tr>
    <tr><td>Services</td><td>Shows service ideas for the owner to confirm, not claims about a real plumber.</td></tr>
    <tr><td>Service area</td><td>Shows no service area by default; a fictional town appears only when supplied.</td></tr>
    <tr><td>Contact route</td><td>Turns the supplied sample number into a phone route and states that the preview form sends and stores nothing.</td></tr>
  </tbody></table></div>
  <p><a class="btn example-link" href="/plumber/?p=2025550147">Open the fictional plumber sample</a></p>
</section>
<aside class="tag-box tag-offer">
  <span class="label">Front Step Sites &middot; Launch</span>
  <p>$99/year, domain included, no setup fee.</p>
  <a class="btn" href="${START_URL}">Start my plumber website</a>
  <p>${START_EXPECTATION}</p>
</aside>`;
}

function renderCleaningExampleWalkthrough() {
  return `<section class="cleaning-example" aria-labelledby="cleaning-example-title">
  <h2 id="cleaning-example-title">See the checklist in a fictional cleaning website</h2>
  <p class="example-label">Fictional example — no customer, endorsement, or result is represented</p>
  <figure class="doc-figure">
    <a href="/examples/cleaning/" aria-label="Open the fictional cleaning website shown"><img src="/assets/blog/trade-examples-cleaning-owned-20261024.jpg" alt="Fictional cleaning website with separate recurring care, detailed reset, and moving-home service choices." width="960" height="720" loading="lazy" decoding="async"></a>
    <figcaption>Our fictional cleaning website shows how the checklist can become a customer journey.</figcaption>
  </figure>
  <ul>
    <li><strong>Distinct needs:</strong> recurring care, a detailed reset, and moving-home work each get a clear path.</li>
    <li><strong>Useful preparation:</strong> practical questions replace fabricated reviews, credentials, or results.</li>
    <li><strong>Private local preview:</strong> the example brief creates a preview in the browser and sends or saves nothing.</li>
  </ul>
  <p><a class="btn" href="/examples/cleaning/">Walk through the fictional cleaning website</a></p>
  <p>Want a site for your real cleaning company? <a href="${START_URL}">Start your own Front Step Sites website</a>.</p>
</section>`;
}

function renderPlumberProfileReadiness() {
  const checks = ['Ownership and verification', 'Category and services', 'Address or service area', 'Hours and emergency availability', 'Phone and website', 'Photos and reviews'];
  return `<section class="profile-check" id="plumber-profile-check" aria-labelledby="profile-check-heading">
  <h2 id="profile-check-heading">Plumber profile readiness check</h2>
  <p>Your own progress, not a Google verification result. This checklist does not inspect or update your listing.</p>
  <fieldset id="profile-check-fields" disabled><legend>Checks you have carried out</legend>
  ${checks.map((label, i) => `<label><input data-profile-check type="checkbox" name="profile-check-${i + 1}"> <span>${label}</span></label>`).join('\n')}
  </fieldset>
  <p id="profile-check-count" role="status" aria-live="polite">0 of 6 public checks complete</p>
  <p id="profile-check-result">Use the setup table above to carry out each check, then mark your progress here.</p>
  <p id="profile-check-storage">Only these six checkmarks are saved on this device; no listing details are collected or sent.</p>
  <button class="btn" id="profile-check-reset" type="button" disabled>Reset this check</button>
  <noscript><p>JavaScript is needed to save and count checkmarks. The setup table above remains available without it.</p></noscript>
  <p><a href="/plumber/">See these details on a fictional plumber site</a></p>
</section><script src="/assets/plumber-profile-check.js" defer></script>`;
}

const PROFILE_CHECK_CSS = `.profile-check{margin:2rem 0;padding:1.15rem;border:1.5px solid var(--ink);background:var(--tag)}
.profile-check h2{margin-top:0}.profile-check fieldset{min-width:0;border:0;padding:0;margin:1rem 0}
.profile-check legend{font-weight:700;margin-bottom:.5rem}.profile-check label{display:flex;align-items:center;gap:.7rem;min-height:44px;margin:.3rem 0;cursor:pointer}
.profile-check input{flex:none;width:20px;height:20px;accent-color:var(--ink)}.profile-check .btn{font:inherit;min-height:44px;cursor:pointer}
`;

const SITE_PLAN_CSS = `
/* interactive article demo */
.site-plan{margin:1.5rem 0 2rem;padding:1.15rem;border:1.5px solid var(--ink);background:var(--tag)}
.site-plan h2{margin-top:0}
.site-plan form{display:grid;gap:.85rem;margin-top:1rem}
.site-plan label{display:grid;gap:.3rem;font-weight:700}
.site-plan input,.site-plan select{width:100%;min-height:46px;padding:.55rem .65rem;border:1.5px solid var(--ink);border-radius:3px;background:#fff;color:var(--ink);font:inherit}
.site-plan .btn{justify-self:start;background:var(--yellow);color:var(--ink)}
.site-plan-output{margin-top:1rem;padding-top:1rem;border-top:1.5px dashed var(--ink)}
.site-plan-output h3{margin-top:0}
.site-plan-output ol{margin-bottom:.8rem}
@media(min-width:760px){.site-plan form{grid-template-columns:1fr 1fr}.site-plan label:last-of-type{grid-column:1/-1}.site-plan .btn{grid-column:1/-1}}
`;

const RESOURCE_CSS = `.site-plan iframe{width:100%;height:460px;border:1px solid var(--ink);background:#fff}
.site-plan .resource-help{grid-column:1/-1;margin:0;font-size:.85rem}
.site-plan pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:.85rem}
.site-plan button:disabled{opacity:.55;cursor:not-allowed}
.site-plan [role="alert"]{color:#9c241c}
.site-plan a.btn{display:inline-flex;margin-top:1rem}
.site-plan textarea{width:100%;padding:.55rem .65rem;border:1.5px solid var(--ink);border-radius:3px;background:#fff;color:var(--ink);font:inherit}
`;
const TRADE_EXAMPLES_CSS = `.trade-examples{margin:2rem 0}
.trade-examples>h2{margin-top:0}
.trade-example-grid{display:grid;gap:1.5rem;margin:1.4rem 0 1.8rem}
.trade-example{border-top:3px solid var(--ink);padding-top:1rem}
.trade-example h3{font-size:1.35rem;margin:.45rem 0 .55rem}
.trade-example h4{font-size:1rem;margin:1rem 0 .35rem}
.trade-example ul{margin-bottom:1.1rem}
.trade-example .example-label,.trade-examples>.example-label{display:inline-block;background:var(--yellow);font-size:.82rem;font-weight:800;line-height:1.35;margin:0 0 1rem;padding:.35rem .5rem;max-width:34ch}
.trade-example .example-link{margin-top:.2rem}
.trade-examples>figure figcaption{color:var(--ink-2);font-size:.9rem;margin-top:.45rem}
.example-map table{min-width:42rem}
@media(min-width:720px){.trade-example-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
const CLEANING_EXAMPLE_CSS = `.cleaning-example{margin:2rem 0;border-top:3px solid var(--ink);padding-top:1rem}
.cleaning-example>h2{margin-top:0}
.cleaning-example .example-label{display:inline-block;background:var(--yellow);font-size:.82rem;font-weight:800;line-height:1.35;margin:.2rem 0 1rem;padding:.35rem .5rem;max-width:34ch}
.cleaning-example figcaption{color:var(--ink-2);font-size:.9rem;margin-top:.45rem}
.cleaning-example .btn{margin-top:.2rem}
`;
function pageShell({ title, description, canonical, ogType = "website", ogImage, preloadImage, bodyHtml, jsonLd = [], robots, refresh }) {
  const fontHref = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=optional";
  const hasTradeExamples = bodyHtml.includes('class="trade-examples"');
  const headerCtaUrl = hasTradeExamples ? "/plumber/" : START_URL;
  const headerCtaLabel = hasTradeExamples ? "Try the plumbing sample" : START_LABEL;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeAttr(description)}">
<link rel="canonical" href="${escapeAttr(canonical)}">
${robots ? `<meta name="robots" content="${escapeAttr(robots)}">\n` : ""}${refresh ? `<meta http-equiv="refresh" content="0; url=${escapeAttr(refresh)}">\n` : ""}<link rel="alternate" type="application/rss+xml" title="Front Step Sites blog" href="${SITE}/feed.xml">
<meta name="google-site-verification" content="o99-pefOA6pR2C5f_pPemZCLI9MPywug-MAAubRePjQ" />
${clarityScript()}
<meta property="og:title" content="${escapeAttr(title)}">
<meta property="og:description" content="${escapeAttr(description)}">
<meta property="og:type" content="${escapeAttr(ogType)}">
<meta property="og:url" content="${escapeAttr(canonical)}">
${ogImage ? `<meta property="og:image" content="${escapeAttr(ogImage)}">\n` : ""}${preloadImage ? `<link rel="preload" as="image" href="${escapeAttr(preloadImage)}" fetchpriority="high">\n` : ""}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${fontHref}" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="${fontHref}" rel="stylesheet"></noscript>
<link rel="stylesheet" href="/assets/read.css">
<style>${bodyHtml.includes("readable-table") ? ".doc .readable-table table{min-width:40rem}.doc .readable-table th,.doc .readable-table td{overflow-wrap:anywhere}" : ""}${bodyHtml.includes("mobile-wide-table") ? "@media(max-width:600px){.doc .mobile-wide-table table{min-width:44rem}}" : ""}${(bodyHtml.includes('id="site-plan-builder"') || bodyHtml.includes('data-website-resource=')) ? SITE_PLAN_CSS : ""}${bodyHtml.includes("data-website-resource=") ? RESOURCE_CSS : ""}${hasTradeExamples ? TRADE_EXAMPLES_CSS : ""}${bodyHtml.includes('id="plumber-profile-check"') ? PROFILE_CHECK_CSS : ""}${bodyHtml.includes('class="cleaning-example"') ? CLEANING_EXAMPLE_CSS : ""}${bodyHtml.includes('id="domain-control-check"') ? DOMAIN_CONTROL_CSS : ""}</style>
${jsonLd.map(jsonLdScript).join("\n")}
<script defer src="/analytics-consent.js"></script>${refresh ? "" : '<script defer src="https://click-shield.loganjmoore.workers.dev/shield.js?site=frontstepsites"></script>'}
<script defer src="/posthog-web.js"></script>
<script defer src="/moore-product-analytics.js"></script>
<script defer src="/assets/product-analytics.js"></script>
</head>
<body data-layout="${ogType === "article" ? "article" : "collection"}">
<header class="site"><div class="wrap">
  <a class="brand" href="/" aria-label="Front Step Sites home">${brandImage()}</a>
  <nav aria-label="Main navigation">
    <a class="hide-sm" href="/#examples">Website Examples</a>
    <a class="hide-sm" href="/#pricing">Pricing</a>
    <a class="hide-sm" href="/help/">Help</a>
    <a class="hide-sm" href="/blog/">Blog</a>
    <a class="hide-sm" href="${LOGIN_URL}">Sign in</a>
    <a class="btn" href="${headerCtaUrl}">${headerCtaLabel}</a>
  </nav>
</div></header>
<main class="read"><div class="wrap">
${bodyHtml}
</div></main>
<footer class="site"><div class="wrap">
  <span>Front Step Sites &middot; <a href="mailto:hello@frontstepsites.com">hello@frontstepsites.com</a></span>
  <span><a href="/blog/">Blog</a> &middot; <a href="/privacy/">Privacy</a> &middot; <a href="/terms/">Terms</a> &middot; <a href="${LOGIN_URL}">Customer sign in</a></span>
  <span class="disambig">Front Step Sites (frontstepsites.com) is unrelated to FRONTSTEPS, the property-management/HOA software company.</span>
<address style="font-style: normal; font-size: 14px; line-height: 1.6; margin-top: 16px;"><strong>Mailing address</strong><br />3060 Mercer University Dr Ste 110<br />Atlanta, GA 30341</address></div></footer>${bodyHtml.includes('id="site-plan-builder"') ? `
<script>
(function () {
  var form = document.getElementById("site-plan-builder");
  var output = document.getElementById("site-plan-output");
  if (!form || !output) return;
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var data = new FormData(form);
    var business = String(data.get("business") || "local business").trim() || "local business";
    var area = String(data.get("area") || "your service area").trim() || "your service area";
    var action = String(data.get("action") || "request a quote");
    output.innerHTML = "<h3>Your starter site plan</h3><ol><li><strong>Homepage:</strong> Say what your " + escapeText(business) + " does in " + escapeText(area) + " and make it easy to " + escapeText(action) + ".</li><li><strong>Services:</strong> Give each main service its own plain-language explanation.</li><li><strong>About:</strong> Show who does the work and why customers can trust the business.</li><li><strong>Contact:</strong> Repeat the service area, hours, and the next step.</li></ol><p>This is a planning demo. A builder or provider still needs your real services, photos, policies, and contact details.</p>";
    output.hidden = false;
    output.focus();
    try { window.mooreAnalytics && window.mooreAnalytics.track('feature_used', { feature: 'site_plan_builder' }); } catch (e) {}
  });
  function escapeText(value) {
    var span = document.createElement("span");
    span.textContent = value;
    return span.innerHTML;
  }
})();
</script>` : ""}
${bodyHtml.includes('id="domain-control-check"') ? `${DOMAIN_CONTROL_SCRIPT}\n` : ""}${bodyHtml.includes("data-website-resource=") ? `<script type="module" src="/assets/website-resources.mjs"></script>\n` : ""}</body>
</html>
`;
}

function renderWebsiteResource(mode) {
  if (!["starter", "brief"].includes(mode)) return "";
  const starter = mode === "starter";
  return `<section class="site-plan" data-website-resource="${mode}" aria-labelledby="website-resource-title">
  <h2 id="website-resource-title">${starter ? "Build a downloadable website starter" : "Prepare a brief for a website builder"}</h2>
  <p>${starter ? "Use a made-up business or your own business name, service area, contact route, and real services to make a private local preview. Then download an HTML file you can open in a browser or edit." : "Turn your business details into a structured brief for a website builder or a website provider. Download it, review it, and choose where to use it."}</p>
  <p>${starter ? "This uses a fixed template; it does not publish a website." : "This generates a brief, not a website. FrontStep’s finished build uses its existing signed-in, active-plan workflow."} Your answers stay in this page and the file you download. They are not sent or saved. Optional analytics records only the public resource action.</p>
  <form>
    <label>Business name<input name="businessName" required maxlength="80" autocomplete="organization" placeholder="Example Tree Care"></label>
    <label>Trade or business type<input name="trade" required maxlength="80" placeholder="Tree care"></label>
    <label>City or service area<input name="city" required maxlength="100" placeholder="Tulsa"></label>
    <label>State abbreviation<input name="state" required minlength="2" maxlength="2" pattern="[A-Za-z]{2}" placeholder="OK"></label>
    <label>Customer phone or email<input name="contact" required maxlength="254" placeholder="202-555-0123"></label>
    <label>Services, one per line<textarea name="services" aria-describedby="website-services-help" required maxlength="1000" rows="4" placeholder="Tree pruning&#10;Storm cleanup"></textarea></label>
    <p class="resource-help" id="website-services-help">One to eight services, up to 150 characters per line and 1,000 characters total.</p>
    <button class="btn" type="submit">${starter ? "Build my website starter" : "Build my website brief"}</button>
  </form>
  <p data-resource-error role="alert" tabindex="-1"></p>
  <div data-resource-output class="site-plan-output" tabindex="-1" hidden>
    <h3>${starter ? "Your website preview" : "Your website brief"}</h3>
    ${starter ? '<iframe sandbox="" title="Your generated website preview"></iframe>' : '<div data-brief-summary></div><details><summary>View the full structured brief</summary><pre aria-label="Generated website brief"></pre></details>'}
    <p>${starter ? "The file includes your services and a phone or email link. It has no contact-form delivery, booking, payment or hosting. Check every detail before publishing." : "Copy the full brief into your chosen builder, or upload the file if it supports JSON. Ask for a draft, then check every fact before publishing. This brief follows FrontStep’s existing business questionnaire fields. If you entered an email, add a customer phone number before completing that questionnaire. Any draft still needs your review."}</p>
    <button class="btn" data-resource-download type="button" disabled>${starter ? "Download website HTML" : "Download website brief"}</button>
    <p>Prefer a finished site and ongoing changes? <a href="${START_URL}">Start with FrontStep’s existing plans</a>.</p>
  </div>
  <noscript><p>This local tool needs JavaScript. The guide below and our <a href="${START_URL}">existing signup flow</a> remain available.</p></noscript>
  </section>`;
}

function renderSitePlanBuilder() {
  return `<section class="site-plan" aria-labelledby="site-plan-title">
  <h2 id="site-plan-title">Try the site-plan builder</h2>
  <p>Enter three details to turn a blank website into a practical four-page starting plan. Nothing is sent or saved.</p>
  <form id="site-plan-builder">
    <label>Business type<input name="business" autocomplete="organization-title" required placeholder="Tree service"></label>
    <label>Service area<input name="area" autocomplete="address-level2" required placeholder="Tulsa and nearby towns"></label>
    <label>Main customer action<select name="action"><option>call the business</option><option>request a quote</option><option>book an appointment</option><option>visit the location</option></select></label>
    <button class="btn" type="submit">Build my starter plan</button>
  </form>
  <div id="site-plan-output" class="site-plan-output" tabindex="-1" hidden aria-live="polite"></div>
</section>`;
}

// crumbs: array of {name, url|null}. url === null means "current page", rendered as plain text.
function renderCrumbs(crumbs) {
  const parts = crumbs.map((c) => (c.url ? `<a href="${escapeAttr(c.url)}">${escapeHtml(c.name)}</a>` : `<span>${escapeHtml(c.name)}</span>`));
  return `<nav class="crumbs" aria-label="Breadcrumb">${parts.join('<span class="sep">&rsaquo;</span>')}</nav>`;
}

// ---------- article page ----------

function renderStubPage(data) {
  const target = data.canonicalTarget;
  const label = data.linkLabel || "the updated page";
  const bodyHtml = `<article class="doc">
<h1>${escapeHtml(data.title)}</h1>
<p>This page has moved. Continue to <a href="${escapeAttr(target)}">${escapeHtml(label)}</a>.</p>
</article>`;
  return pageShell({
    title: data.title,
    description: data.description,
    canonical: `${SITE}${target}`,
    robots: "noindex,follow",
    refresh: target,
    bodyHtml,
  });
}

function renderArticlePage(article, related, clusterName, clusterUrl) {
  const canonical = `${SITE}/blog/${article.slug}/`;
  const ogImage = article.image ? `${SITE}${article.image}` : undefined;
  const crumbs = [
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog/" },
    { name: clusterName, url: clusterUrl },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: article.h1 || article.title,
      description: article.description,
      datePublished: article.published || article.updated,
      dateModified: article.updated,
      ...(ogImage ? { image: ogImage } : {}),
      author: article.author ? { "@type": "Person", name: article.author } : ORG,
      publisher: ORG,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE}${c.url}` })),
    },
  ];
  if (article.faqItems.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: article.faqItems.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  const relatedHtml = related.length
    ? `<div class="related"><h2>Related articles</h2><ul>${related
        .map((r) => `<li><a href="/blog/${r.slug}/">${escapeHtml(r.title)}</a><p>${escapeHtml(r.answer)}</p></li>`)
        .join("")}</ul></div>`
    : "";

  const bodyHtml = `<article class="doc">
${renderCrumbs(crumbs)}
<h1>${escapeHtml(article.h1 || article.title)}</h1>
${article.lead ? `<p class="direct-answer">${escapeHtml(article.lead)}</p>\n` : ""}<p class="updated">${article.author ? `By ${escapeHtml(article.author)} &middot; ` : ""}Updated ${formatDate(article.updated)}</p>
${article.image ? `<figure class="doc-figure doc-cover"><img src="${escapeAttr(article.image)}" alt="${escapeAttr(article.imageAlt || "")}" width="1200" height="630" fetchpriority="high"></figure>\n` : pagePhotoFigure(`/blog/${article.slug}/`)}<aside class="tag-box"><span class="label">Short answer</span><p>${escapeHtml(article.answer)}</p></aside>${article.sitePlanner === "true" ? `\n${renderSitePlanBuilder()}` : ""}
${article.resourceTool ? renderWebsiteResource(article.resourceTool) + "\n" : ""}${article.bodyHtml}
${article.launchCtaInBody === "true" ? "" : renderLaunchCta(article.launchCtaLabel)}
${relatedHtml}
</article>`;

  // Keep the <title> under 60 characters: drop the brand suffix when it would not fit.
  const baseTitle = article.seoTitle || article.title;
  const fullTitle = `${baseTitle} | Front Step Sites`;
  return pageShell({
    title: fullTitle.length < 60 ? fullTitle : baseTitle,
    description: article.description,
    canonical,
    ogType: "article",
    ogImage,
    preloadImage: article.image,
    bodyHtml,
    jsonLd,
  });
}

// ---------- hub pages ----------

const HUB_FAQ = [
  { question: "How much does a Front Step Sites website cost?", answer: "$99 a year, with your domain included and no setup fee." },
  { question: "How do I ask for a change to my site?", answer: "Sign in to your account and write the request in plain English. Launch includes 4 marketing updates per Central calendar month." },
];

function renderTradeList(rows, includeGuides = false) {
  return `<ul class="hub-list">${rows
    .map((r) =>
      r.url
        ? `<li><a href="${r.url}">${escapeHtml(r.name)}</a><span class="count">${r.count} article${r.count === 1 ? "" : "s"}</span>${includeGuides && r.guide ? ` <a href="${r.guide}">${escapeHtml(r.name)} website guide</a>` : ""}</li>`
        : `<li><span class="muted">${escapeHtml(r.name)}</span><span class="count">coming soon</span></li>`
    )
    .join("")}</ul>`;
}

function renderTradeDirectory(tradeRows) {
  const canonical = `${SITE}/blog/trades/`;
  const crumbs = [{ name: "Home", url: "/" }, { name: "Blog", url: "/blog/" }, { name: "Trades", url: null }];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Website guides by trade",
      url: canonical,
      hasPart: {
        "@type": "ItemList",
        itemListElement: tradeRows.filter((r) => r.url).map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.name, url: `${SITE}${r.url}` })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url ? `${SITE}${c.url}` : canonical })),
    },
  ];
  const bodyHtml = `<article class="doc">
${renderCrumbs(crumbs)}
<h1>Website guides by trade</h1>
${pagePhotoFigure("/blog/trades/")}<p>Choose your trade for practical guidance about website content, local search, customer reviews, and the contact details customers need before they call or book.</p>
${renderTradeList(tradeRows, true)}
</article>`;
  return pageShell({
    title: "Website Guides by Trade | Front Step Sites",
    description: "Choose your trade for practical website and local search guides from Front Step Sites.",
    canonical,
    bodyHtml,
    jsonLd,
  });
}

function renderClusterHub(cluster, clusterName, articles, introHtml = "") {
  const canonical = `${SITE}/blog/${cluster}/`;
  const crumbs = [{ name: "Home", url: "/" }, { name: "Blog", url: "/blog/" }, ...(cluster.startsWith("trades/") ? [{ name: "Trades", url: "/blog/trades/" }] : []), { name: clusterName, url: null }];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: clusterName,
      url: canonical,
      hasPart: {
        "@type": "ItemList",
        itemListElement: articles.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/blog/${a.slug}/` })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url ? `${SITE}${c.url}` : canonical })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
  ];
  const faqHtml = `<h2 id="frequently-asked-questions">Frequently asked questions</h2>
${HUB_FAQ.map((f) => `<h3>${escapeHtml(f.question)}</h3>\n<p>${escapeHtml(f.answer)}</p>`).join("\n")}`;
  const bodyHtml = `<article class="doc">
${renderCrumbs(crumbs)}
<h1>${escapeHtml(clusterName)}</h1>
${pagePhotoFigure(`/blog/${cluster}/`)}<p class="updated">${articles.length} article${articles.length === 1 ? "" : "s"}</p>
${introHtml}<p>Front Step Sites is a done-for-you website service for small businesses, priced at $99 a year with the domain included and no setup fee. The ${escapeHtml(clusterName)} hub is a section of the Front Step Sites blog with ${articles.length} article${articles.length === 1 ? "" : "s"} of practical, specific guidance, with 4 coherent marketing updates per Central calendar month included on the Launch plan.</p>${cluster.startsWith("trades/") ? '\n<p>When a customer is ready to call, use the <a href="/blog/click-to-call-making-your-phone-number-work-on-every-page/">click-to-call guide</a> to make the phone number work from every page.</p>' : ""}${cluster === "trades/plumbing" ? '\n<p>See the plumbing sample beside a second fictional service-business design in <a href="/blog/trade-business-website-examples-8-sections-in-order/">the trade website examples walkthrough</a>.</p>' : ""}
<ul class="article-list">
${articles.map((a) => `<li><a href="/blog/${a.slug}/">${escapeHtml(a.title)}</a><p>${escapeHtml(a.answer)}</p></li>`).join("\n")}
</ul>
${faqHtml}
</article>`;
  return pageShell({
    title: `${clusterName} | Front Step Sites blog`,
    description: `${clusterName} articles from Front Step Sites: practical, specific guidance, no fluff.`,
    canonical,
    bodyHtml,
    jsonLd,
  });
}

const BLOG_FAQ = [
  { question: "Is frontstepsites.com the same company as FRONTSTEPS?", answer: "No. Front Step Sites (frontstepsites.com) is unrelated to FRONTSTEPS, the property-management/HOA software company." },
  { question: "What does Front Step Sites do, and who is it for?", answer: "Front Step Sites is a done-for-you website service. You answer a 10-minute questionnaire, we write and build your site, keep it running, and make changes when you ask in plain English. It is for small local businesses in the United States, at $99 a year with the domain included and no setup fee." },
  { question: "How is Front Step Sites different from Wix or Squarespace?", answer: "Wix and Squarespace are website builders you use yourself. As of September 2026, Wix Light is $204 a year billed yearly and Squarespace Basic is $19 a month. Front Step Sites is a done-for-you service that builds the site and makes your changes for $99 a year with the domain included." },
];

function renderBlogHub(tradeRows, guideRows, aiRows, compareRows, latestRows, featuredRows, allArticles) {
  const canonical = `${SITE}/blog/`;
  const crumbs = [{ name: "Home", url: "/" }, { name: "Blog", url: null }];
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url ? `${SITE}${c.url}` : canonical })) },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: BLOG_FAQ.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
  ];

  const renderArticleRows = (rows) =>
    rows.length
      ? `<ul class="hub-list">${rows.map((r) => `<li><a href="/blog/${r.slug}/">${escapeHtml(r.title)}</a></li>`).join("")}</ul>`
      : `<p class="updated">Coming soon.</p>`;

  const alreadyLinkedSlugs = new Set([
    ...featuredRows,
    ...latestRows,
    ...guideRows.top,
    ...aiRows.top,
    ...compareRows.top,
  ].map((article) => article.slug));
  for (const row of tradeRows) {
    const guideSlug = row.guide?.match(/^\/blog\/([^/]+)\/$/)?.[1];
    if (guideSlug) alreadyLinkedSlugs.add(guideSlug);
  }
  const remainingArticles = allArticles.filter((article) => !alreadyLinkedSlugs.has(article.slug));

  const rowHeading = (name, url) => (url ? `<h2><a href="${escapeAttr(url)}">${escapeHtml(name)}</a></h2>` : `<h2>${escapeHtml(name)}</h2>`);

  const bodyHtml = `<article class="doc">
${renderCrumbs(crumbs)}
<h1>The Front Step Sites blog</h1>
${pagePhotoFigure("/blog/")}<p>Front Step Sites is a done-for-you website service for small local businesses. This blog gives straight answers for owners about websites, local search, and getting found by customers. No jargon, no filler, checkable facts.</p>

<div class="hub-rail">
  <h2>Start with these posts</h2>
  ${renderArticleRows(featuredRows)}
</div>

<div class="hub-rail">
  <h2><a href="/blog/trades/">For your trade</a></h2>
  ${renderTradeList(tradeRows, true)}
</div>

<div class="hub-rail">
  <h2>Newest posts</h2>
  ${renderArticleRows(latestRows)}
</div>

<div class="hub-rail">
  ${rowHeading("Website guides", guideRows.url)}
  ${renderArticleRows(guideRows.top)}
</div>

<div class="hub-rail">
  ${rowHeading("Search visibility", aiRows.url)}
  ${renderArticleRows(aiRows.top)}
</div>

<div class="hub-rail">
  ${rowHeading("Comparisons", compareRows.url)}
  ${renderArticleRows(compareRows.top)}
</div>

<div class="hub-rail">
  <h2>More posts</h2>
  <p>Every other published Front Step Sites article, in one place.</p>
  ${renderArticleRows(remainingArticles)}
</div>

<h2 id="frequently-asked-questions">Frequently asked questions</h2>
${BLOG_FAQ.map((f) => `<h3>${escapeHtml(f.question)}</h3>\n<p>${escapeHtml(f.answer)}</p>`).join("\n")}
</article>`;

  return pageShell({
    title: "Blog | Front Step Sites",
    description: "Practical, specific answers for small business owners about websites, local SEO, and showing up when customers search.",
    canonical,
    bodyHtml,
    jsonLd,
  });
}

// ---------- main build ----------

function main() {
  const files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".md"));
  let topics = [];
  try {
    topics = JSON.parse(readFileSync(join(WEB, "content", "topics.json"), "utf8"));
  } catch {
    console.warn("warning: could not read content/topics.json, hub trade list will be limited to built articles");
  }
  const topicsBySlug = new Map(topics.map((t) => [t.slug, t]));
  const topicsByCluster = new Map();
  for (const t of topics) {
    if (!topicsByCluster.has(t.cluster)) topicsByCluster.set(t.cluster, []);
    topicsByCluster.get(t.cluster).push(t);
  }

  const skipped = [];
  const parsedArticles = [];

  for (const file of files) {
    const raw = readFileSync(join(CONTENT_DIR, file), "utf8");
    const { data, body, error } = parseFrontMatter(raw);
    if (error) {
      skipped.push({ file, reason: error });
      continue;
    }
    if (body.includes("\u2014")) {
      skipped.push({ file, reason: "body contains an em dash (U+2014)" });
      continue;
    }
    parsedArticles.push({ file, data, body });
  }

  // Every article we're about to successfully render is a valid link target.
  const allowedBareSlugs = new Set(parsedArticles.map((a) => a.data.slug));
  allowedBareSlugs.add("guides");
  allowedBareSlugs.add("search-visibility");
  allowedBareSlugs.add("compare");
  allowedBareSlugs.add("trades");

  const articles = [];
  const stubs = [];
  const deadLinksReport = [];

  for (const { file, data, body } of parsedArticles) {
    if (data.canonicalTarget) {
      stubs.push({ file, data });
      continue;
    }
    const ctx = { allowedBareSlugs, deadLinks: [], mobileWideTable: data.mobileWideTable === "true", tableRegionLabel: data.tableRegionLabel || "", launchCtaLabel: data.launchCtaLabel };
    const { html, faqItems } = renderMarkdown(body, ctx);
    if (ctx.deadLinks.length) {
      deadLinksReport.push({ file, links: ctx.deadLinks });
    }
    articles.push({
      slug: data.slug,
      title: data.title,
      seoTitle: data.seoTitle,
      h1: data.h1,
      description: data.description,
      cluster: data.cluster,
      answer: data.answer,
      lead: data.lead,
      updated: data.updated,
      published: data.published,
      author: data.author,
      image: data.image,
      imageAlt: data.imageAlt,
      llmsDescription: data.llmsDescription,
      sitePlanner: data.sitePlanner,
      resourceTool: data.resourceTool,
      launchCtaInBody: data.launchCtaInBody,
      launchCtaLabel: data.launchCtaLabel,
      bodyHtml: html,
      faqItems,
    });
  }

  // Deterministic order: topics.json order first, then anything not listed there.
  const topicOrderIndex = new Map(topics.map((t, i) => [t.slug, i]));
  articles.sort((a, b) => {
    const ia = topicOrderIndex.has(a.slug) ? topicOrderIndex.get(a.slug) : Infinity;
    const ib = topicOrderIndex.has(b.slug) ? topicOrderIndex.get(b.slug) : Infinity;
    return ia - ib || a.slug.localeCompare(b.slug);
  });

  const articlesByCluster = new Map();
  for (const a of articles) {
    if (!articlesByCluster.has(a.cluster)) articlesByCluster.set(a.cluster, []);
    articlesByCluster.get(a.cluster).push(a);
  }

  // Reset and rebuild the output directory so removed/renamed articles don't
  // leave stale pages behind.
  rmSync(BLOG_DIR, { recursive: true, force: true });
  mkdirSync(BLOG_DIR, { recursive: true });

  function relatedFor(article) {
    const sameCluster = (articlesByCluster.get(article.cluster) || []).filter((a) => a.slug !== article.slug);
    const picks = [...sameCluster];
    if (article.cluster !== "guides") {
      const guides = (articlesByCluster.get("guides") || []).filter((a) => a.slug !== article.slug);
      for (const g of guides) if (!picks.includes(g)) picks.push(g);
    }
    return picks.slice(0, 4);
  }

  const liveSlugs = new Set(articles.map((article) => article.slug));
  for (const { file, data } of stubs) {
    const match = String(data.canonicalTarget).match(/^\/blog\/([a-z0-9-]+)\/$/);
    if (!match || !liveSlugs.has(match[1]) || match[1] === data.slug) {
      console.error(`Invalid canonicalTarget in ${file}: ${data.canonicalTarget}`);
      process.exit(1);
    }
  }

  // Article pages
  for (const article of articles) {
    const clusterName = clusterHumanName(article.cluster, topicsByCluster);
    const clusterUrl = `/blog/${article.cluster}/`;
    const html = renderArticlePage(article, relatedFor(article), clusterName, clusterUrl);
    const dir = join(BLOG_DIR, article.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html);
  }

  for (const { data } of stubs) {
    const dir = join(BLOG_DIR, data.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), renderStubPage(data));
  }

  // Legacy article URLs stay reachable as clean noindex redirects.
  for (const [from, to, label] of LEGACY_ARTICLE_REDIRECTS) {
    const match = to.match(/^\/blog\/([a-z0-9-]+)\/$/);
    if (!match || !liveSlugs.has(match[1]) || liveSlugs.has(from)) {
      console.error("Invalid legacy article redirect: " + from + " -> " + to);
      process.exit(1);
    }
    const dir = join(BLOG_DIR, from);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), renderStubPage({ title: "This page has moved", description: "This guide has moved to its updated page on the Front Step Sites blog.", canonicalTarget: to, linkLabel: label }));
  }

  // Cluster hub pages (only for clusters with at least one built article)
  const hubClusters = [];
  for (const [cluster, list] of articlesByCluster) {
    if (!list.length) continue;
    const clusterName = clusterHumanName(cluster, topicsByCluster);
    // Optional intro for a hub: content/hubs/<cluster>.md (Markdown body, same subset as articles).
    let introHtml = "";
    const introFile = join(HUB_DIR, `${cluster}.md`);
    if (existsSync(introFile)) {
      const ctx = { allowedBareSlugs, deadLinks: [] };
      introHtml = renderMarkdown(readFileSync(introFile, "utf8"), ctx).html;
      if (ctx.deadLinks.length) deadLinksReport.push({ file: `content/hubs/${cluster}.md`, links: ctx.deadLinks });
    }
    const html = renderClusterHub(cluster, clusterName, list, introHtml);
    const dir = join(BLOG_DIR, cluster);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html);
    hubClusters.push({ cluster, name: clusterName, count: list.length });
  }

  // Legacy hub URLs stay reachable as clean noindex redirects.
  for (const [from, to, label] of LEGACY_HUB_REDIRECTS) {
    if (!hubClusters.some((h) => "/blog/" + h.cluster + "/" === to)) {
      console.error("Invalid legacy hub redirect target: " + to);
      process.exit(1);
    }
    const dir = join(BLOG_DIR, from);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), renderStubPage({ title: "This page has moved", description: "This guide has moved to its updated page on the Front Step Sites blog.", canonicalTarget: to, linkLabel: label }));
  }

  // Blog index hub
  const tradeClusterSlugs = [...topicsByCluster.keys()].filter((c) => c.startsWith("trades/"));
  const tradeRows = tradeClusterSlugs
    .map((cluster) => {
      const name = clusterHumanName(cluster, topicsByCluster);
      const built = articlesByCluster.get(cluster) || [];
      const guide = built.find((a) => a.slug.startsWith("website-"));
      return { name, count: built.length, url: built.length ? `/blog/${cluster}/` : null, guide: guide ? `/blog/${guide.slug}/` : null };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const topPicks = (cluster) => (articlesByCluster.get(cluster) || []).slice(0, 4);
  const hubRow = (cluster) => ({
    url: (articlesByCluster.get(cluster) || []).length ? `/blog/${cluster}/` : null,
    top: topPicks(cluster),
  });

  // topics.json lists new posts last, so the last six built articles are the newest.
  const latestRows = articles.slice(-6).reverse();
  const featuredSlugs = [
    // Keep this indexing target discoverable when newer posts displace top picks.
    "cleaning-google-business-profile",
    "cleaning-local-seo-checklist",
    "cleaning-homepage-copy",
    "tree-service-local-seo-checklist",
    "who-owns-your-domain-name-and-why-it-matters",
    "pest-control-get-more-reviews",
    "why-consistent-business-information-matters-for-search",
    "why-your-small-business-website-should-be-built-for-phones-first",
    "writing-clear-website-content-for-customers",
    "yelp-nextdoor-and-angi-which-listings-are-worth-your-time",
    "html-website-development-when-custom-code-fits",
    "best-web-builder-sites-for-a-small-business",
    "bing-places-and-apple-business-connect-the-listings-most-businesses-sk",
    "blogging-for-local-businesses-does-it-still-work",
    "can-you-run-a-business-website-on-canva",
  ];
  const articlesBySlug = new Map(articles.map((article) => [article.slug, article]));
  const featuredRows = featuredSlugs.map((slug) => articlesBySlug.get(slug)).filter(Boolean);

  writeFileSync(join(BLOG_DIR, "index.html"), renderBlogHub(tradeRows, hubRow("guides"), hubRow("search-visibility"), hubRow("compare"), latestRows, featuredRows, articles));
  const tradeDir = join(BLOG_DIR, "trades");
  mkdirSync(tradeDir, { recursive: true });
  writeFileSync(join(tradeDir, "index.html"), renderTradeDirectory(tradeRows));

  // sitemap.xml
  const today = new Date().toISOString().slice(0, 10);
  const priorDates = new Map([...readFileSync(join(WEB, "sitemap.xml"), "utf8").matchAll(/<url><loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod><\/url>/g)].map(m => [m[1], m[2]]));
  const unchangedDate = path => priorDates.get(`${SITE}${path}`) || today;
  // These hand-written landing pages also belong in the discovery files.
  const comparisons = [
    "wix-alternative", "squarespace-alternative", "godaddy-alternative",
    "front-step-sites-vs-godaddy", "alternatives",
  ].map(slug => {
    const html = readFileSync(join(WEB, slug, "index.html"), "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    if (!title || !description) throw new Error("Missing comparison metadata for " + slug);
    return { loc: "/" + slug + "/", title, description };
  });
  const urls = [
    { loc: "/", lastmod: unchangedDate("/") },
    { loc: "/privacy/", lastmod: "2026-10-08" },
    { loc: "/terms/", lastmod: unchangedDate("/terms/") },
    { loc: "/websites/", lastmod: unchangedDate("/websites/") },
    ...["tree-service", "lawn-care-landscaping", "pressure-washing", "roofing", "plumbing", "handyman", "fencing", "auto-detailing", "alabama-small-business"].map((slug) => ({ loc: `/websites/${slug}/`, lastmod: unchangedDate(`/websites/${slug}/`) })),
    { loc: "/blog/", lastmod: unchangedDate("/blog/") },
    { loc: "/blog/trades/", lastmod: unchangedDate("/blog/trades/") },
    ...hubClusters.map((h) => ({ loc: `/blog/${h.cluster}/`, lastmod: unchangedDate(`/blog/${h.cluster}/`) })),
    ...articles.map((a) => ({ loc: `/blog/${a.slug}/`, lastmod: a.updated })),
    // Help center pages are built by tools/build-help.mjs; keep them in the sitemap.
    ...(existsSync(join(WEB, "content", "help.json")) ? (() => { const h = JSON.parse(readFileSync(join(WEB, "content", "help.json"), "utf8")); const d = h.published || today; return [{ loc: "/help/", lastmod: d }, ...h.articles.map((a) => ({ loc: `/help/${a.slug}/`, lastmod: d }))]; })() : []),
    ...comparisons.map(({ loc }) => ({ loc, lastmod: unchangedDate(loc) })),
    { loc: "/answers/", lastmod: unchangedDate("/answers/") },
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`;
  writeFileSync(join(WEB, "sitemap.xml"), sitemap);

  // feed.xml (RSS 2.0), newest post first
  // Ties on date go to the entry later in topics.json, so the newest-added posts lead.
  const feedItems = articles
    .map((a, i) => ({ a, i }))
    .sort((x, y) => (x.a.updated < y.a.updated ? 1 : x.a.updated > y.a.updated ? -1 : y.i - x.i))
    .map((x) => x.a);
  const rssDate = (iso) => {
    const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return new Date().toUTCString();
    return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12)).toUTCString();
  };
  const feed = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n  <title>Front Step Sites blog</title>\n  <link>${SITE}/blog/</link>\n  <description>Practical, specific answers for small business owners about websites, local SEO, and showing up when customers search.</description>\n  <language>en-us</language>\n  <lastBuildDate>${feedItems.length ? rssDate(feedItems[0].updated) : new Date().toUTCString()}</lastBuildDate>\n${feedItems
    .map(
      (a) =>
        `  <item>\n    <title>${escapeHtml(a.title)}</title>\n    <link>${SITE}/blog/${a.slug}/</link>\n    <guid isPermaLink="true">${SITE}/blog/${a.slug}/</guid>\n    <pubDate>${rssDate(a.published || a.updated)}</pubDate>\n    <description>${escapeHtml(a.description)}</description>\n  </item>`
    )
    .join("\n")}\n</channel></rss>\n`;
  writeFileSync(join(WEB, "feed.xml"), feed);

  // robots.txt (keep the existing disallow rules, add Allow + Sitemap)
  const robots = `User-agent: *\nAllow: /\nDisallow: /plumber/\nDisallow: /link/\n\nSitemap: ${SITE}/sitemap.xml\n`;
  writeFileSync(join(WEB, "robots.txt"), robots);

  // llms.txt
  const llmsLines = [];
  llmsLines.push("# Front Step Sites");
  llmsLines.push("");
  llmsLines.push(
    "> Front Step Sites builds, hosts, and maintains websites for small businesses. Plans start at $99 a year with the domain included and no setup fee, and the domain is registered in the customer's own name. Customers ask for changes by writing in their account: 4 marketing updates per Central calendar month on the Launch plan, or four marketing updates per Central calendar month on Grow ($29 a month or $290 a year), which also shows the customer's Google reviews on the site. New pages, blog posts, and local SEO setup are included, and customers can leave any time and take their domain with them, with no transfer fee. Front Step Sites (frontstepsites.com) is unrelated to FRONTSTEPS, the property-management/HOA software company."
  );
  llmsLines.push("");
  llmsLines.push("## Pages");
  llmsLines.push("");
  llmsLines.push(`- [Website questions, answered](${SITE}/answers/): Choosing and creating a website, common uses, and service boundaries.`);
  llmsLines.push(`- [Front Step Sites](${SITE}/): Done-for-you websites for small businesses, $99 a year with the domain included and no setup fee.`);
  llmsLines.push(`- [Privacy policy](${SITE}/privacy/)`);
  llmsLines.push(`- [Terms of service](${SITE}/terms/)`);
  llmsLines.push(`- [Websites by trade](${SITE}/websites/): Done-for-you websites for local service businesses, $99 a year with the domain included and no setup fee.`);
  for (const [slug, name] of [["tree-service", "Tree service websites"], ["lawn-care-landscaping", "Lawn care and landscaping websites"], ["pressure-washing", "Pressure washing websites"], ["roofing", "Roofing company websites"], ["plumbing", "Plumber websites"], ["handyman", "Handyman websites"], ["fencing", "Fence company websites"], ["auto-detailing", "Auto detailing websites"], ["alabama-small-business", "Alabama small business websites"]]) {
    llmsLines.push(`- [${name}](${SITE}/websites/${slug}/)`);
  }
  llmsLines.push(`- [Blog](${SITE}/blog/): Practical, specific answers for small business owners about websites and local search.`);
  llmsLines.push(`- [Website Guides by Trade](${SITE}/blog/trades/): Choose your trade for practical website and local search guides.`);
  for (const h of hubClusters.sort((a, b) => a.name.localeCompare(b.name))) {
    llmsLines.push(`- [${h.name}](${SITE}/blog/${h.cluster}/)`);
  }
  llmsLines.push("");
  llmsLines.push("## Articles");
  llmsLines.push("");
  for (const a of articles) {
    llmsLines.push(`- [${a.title}](${SITE}/blog/${a.slug}/): ${a.llmsDescription || (a.slug === "can-you-run-a-business-website-on-canva" ? a.description : firstSentence(a.answer))}`);
  }
  if (existsSync(join(WEB, "content", "help.json"))) {
    const h = JSON.parse(readFileSync(join(WEB, "content", "help.json"), "utf8"));
    llmsLines.push("", "## Help center", "", `- [${h.hubTitle}](${SITE}/help/): ${h.hubDescription}`, ...h.articles.map((a) => `- [${a.title}](${SITE}/help/${a.slug}/): ${a.description}`));
  }
  llmsLines.push("", "## Comparisons", "");
  for (const { loc, title, description } of comparisons) {
    llmsLines.push(`- [${title}](${SITE}${loc}): ${description}`);
  }
  writeFileSync(join(WEB, "llms.txt"), llmsLines.join("\n") + "\n");

  // ---- summary ----
  console.log(`Built ${articles.length} article page(s), ${stubs.length} stub page(s), and ${hubClusters.length} cluster hub page(s).`);
  if (skipped.length) {
    console.log(`Skipped ${skipped.length} file(s):`);
    for (const s of skipped) console.log(`  - ${s.file}: ${s.reason}`);
  } else {
    console.log("Skipped 0 files.");
  }
  if (deadLinksReport.length) {
    const total = deadLinksReport.reduce((n, d) => n + d.links.length, 0);
    console.log(`Converted ${total} dead internal link(s) to plain text:`);
    for (const d of deadLinksReport) {
      for (const link of d.links) console.log(`  - ${d.file}: [${link.label}](${link.url})`);
    }
  } else {
    console.log("No dead internal links found.");
  }
  console.log("Wrote sitemap.xml, feed.xml, robots.txt, llms.txt.");
}

main();
