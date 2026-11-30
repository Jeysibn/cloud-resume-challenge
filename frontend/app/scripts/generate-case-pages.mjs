// Emits dist/projects/<slug>.html for every published project: the same SPA
// shell as index.html, with project-specific <title>, description, canonical
// and Open Graph tags in the static HTML so crawlers that do not run
// JavaScript still read them. The deploy workflow uploads each file to the
// extensionless S3 key projects/<slug> (see docs/project-catalog.md).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const content = JSON.parse(readFileSync(new URL("../../../content/portfolio.json", import.meta.url), "utf8"));
const shell = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const origin = new URL(content.profile.portfolio).origin;
mkdirSync(new URL("../dist/projects/", import.meta.url), { recursive: true });

const set = (document, selector, attribute, value) => {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`index.html is missing ${selector}`);
  element.setAttribute(attribute, value);
};

for (const project of content.projects) {
  const dom = new JSDOM(shell);
  const { document } = dom.window;
  const url = `${origin}/projects/${project.slug}`;
  const title = `${project.title} — Case study | ${content.profile.name}`;
  const description = `${project.preview.summary} ${project.caseStudy?.challenge?.title ? `Engineering challenge: ${project.caseStudy.challenge.title}.` : ""}`.trim();
  document.title = title;
  set(document, 'meta[name="description"]', "content", description);
  set(document, 'link[rel="canonical"]', "href", url);
  set(document, 'meta[property="og:url"]', "content", url);
  set(document, 'meta[property="og:type"]', "content", "article");
  for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) set(document, selector, "content", title);
  for (const selector of ['meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    set(document, selector, "content", description);
  }
  const ld = document.querySelector('script[type="application/ld+json"]');
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: project.title,
    description,
    url,
    author: { "@type": "Person", name: content.profile.name, url: content.profile.portfolio },
    codeRepository: project.repositoryUrl,
  });
  writeFileSync(new URL(`../dist/projects/${project.slug}.html`, import.meta.url), dom.serialize());
}
console.log(`Generated ${content.projects.length} case study pages.`);
