import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

// Check the actual build artifact, including Vite's substitutions and JSON encoding.
const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const document = new JSDOM(html).window.document;
const base = "https://jeysibn.dev/";
assert.equal(document.querySelector('link[rel="canonical"]').getAttribute("href"), base);
assert.equal(document.querySelector('meta[property="og:url"]').content, base);
for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
  assert.equal(document.querySelector(selector).content, `${base}social-preview.png`);
}
for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
  const description = document.querySelector(selector).content;
  assert.match(description, /AWS Cloud Resume Challenge Version 2/);
  assert.match(description, /Terraform and GitHub Actions OIDC/);
  assert.doesNotMatch(description, /manually configured infrastructure|Azure/);
}
const structured = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
assert.equal(structured.url, base);
assert.equal(structured.mainEntity.url, base);
assert.equal(structured.mainEntity.name, "Jerome Christian V. Ibon");
assert.doesNotMatch(html, /__PORTFOLIO_|jeysibn\.github\.io|Terraform-managed/);
assert.ok(readFileSync(new URL("../dist/social-preview.png", import.meta.url)).length > 0);
assert.equal(document.querySelector('link[rel="apple-touch-icon"]').getAttribute("href"), "/apple-touch-icon.png");
assert.ok(readFileSync(new URL("../dist/apple-touch-icon.png", import.meta.url)).length > 0);
assert.equal(document.querySelector('meta[name="theme-color"]').content, "#eef0f2");
console.log("Production canonical, Open Graph, social image and structured-data metadata passed.");

// Case study pages carry their own metadata in static HTML (no JavaScript needed).
const content = JSON.parse(readFileSync(new URL("../../../content/portfolio.json", import.meta.url), "utf8"));
for (const project of content.projects) {
  const page = new JSDOM(readFileSync(new URL(`../dist/projects/${project.slug}.html`, import.meta.url), "utf8")).window.document;
  const url = `${base}projects/${project.slug}`;
  assert.equal(page.querySelector('link[rel="canonical"]').getAttribute("href"), url);
  assert.equal(page.querySelector('meta[property="og:url"]').content, url);
  assert.match(page.title, new RegExp(project.title));
  assert.match(page.querySelector('meta[property="og:title"]').content, new RegExp(project.title));
  assert.ok(page.querySelector('meta[name="description"]').content.includes(project.preview.summary));
  assert.equal(page.querySelector('meta[property="og:image"]').content, `${base}social-preview.png`);
  for (const script of page.querySelectorAll("script[src]")) assert.match(script.getAttribute("src"), /^\//);
}
console.log(`Case study metadata passed for ${content.projects.length} projects.`);

// Explore pages (opt-in interactive pages) carry their own static metadata too.
let exploreCount = 0;
for (const project of content.projects.filter((item) => item.explorable)) {
  const page = new JSDOM(readFileSync(new URL(`../dist/projects/${project.slug}/explore.html`, import.meta.url), "utf8")).window.document;
  const url = `${base}projects/${project.slug}/explore`;
  assert.equal(page.querySelector('link[rel="canonical"]').getAttribute("href"), url);
  assert.equal(page.querySelector('meta[property="og:url"]').content, url);
  assert.match(page.title, new RegExp(`^How ${project.shortTitle} works`));
  assert.ok(page.querySelector('meta[name="description"]').content.includes("interactive"));
  assert.equal(page.querySelector('meta[property="og:image"]').content, `${base}social-preview.png`);
  for (const script of page.querySelectorAll("script[src]")) assert.match(script.getAttribute("src"), /^\//);
  exploreCount += 1;
}
assert.ok(exploreCount > 0, "No explore pages were generated.");
console.log(`Explore page metadata passed for ${exploreCount} projects.`);
