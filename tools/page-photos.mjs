// Topic photos for pages that would otherwise be text only.
// The manifest (content/page-photos.json) maps a page path to a free-license
// stock photo in assets/page-photos/ and its alt text.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = fileURLToPath(new URL("..", import.meta.url));
const MANIFEST = JSON.parse(readFileSync(join(WEB, "content", "page-photos.json"), "utf8"));

function escapeAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function pagePhoto(path) {
  return MANIFEST[path] || null;
}

// Figure markup for a doc-style page (blog, help, legal). Empty when the page has no entry.
export function pagePhotoFigure(path) {
  const p = MANIFEST[path];
  if (!p) return "";
  return `<figure class="doc-figure doc-cover page-photo"><img src="${escapeAttr(p.src)}" alt="${escapeAttr(p.alt)}" width="1200" height="675" fetchpriority="high"></figure>\n`;
}

// Figure markup for the trade landing pages.
export function landingPhotoFigure(path) {
  const p = MANIFEST[path];
  if (!p) return "";
  return `<figure class="page-photo" style="margin:0 0 28px"><img src="${escapeAttr(p.src)}" alt="${escapeAttr(p.alt)}" width="1200" height="675" fetchpriority="high" style="display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:14px"></figure>\n`;
}
