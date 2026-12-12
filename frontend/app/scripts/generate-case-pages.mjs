// Emits dist/projects/<slug>.html for every published project: the same SPA
// shell as index.html, with project-specific <title>, description, canonical
// and Open Graph tags in the static HTML so crawlers that do not run
// JavaScript still read them. The deploy workflow uploads each file to the
// extensionless S3 key projects/<slug> (see docs/project-catalog.md).
// Projects marked "explorable" also get dist/projects/<slug>/explore.html for the
// opt-in interactive page, uploaded to the key projects/<slug>/explore.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

function render(project, { path, title, description, type, headline }) {
  const dom = new JSDOM(shell);
  const { document } = dom.window;
  const url = `${origin}${path}`;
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
    "@type": type,
    headline,
    description,
    url,
    author: { "@type": "Person", name: content.profile.name, url: content.profile.portfolio },
    codeRepository: project.repositoryPrivate ? undefined : project.repositoryUrl,
  });
  return dom.serialize();
}

let explorePages = 0;
for (const project of content.projects) {
  const challenge = project.caseStudy?.challenge?.title ? `Engineering challenge: ${project.caseStudy.challenge.title}.` : "";
  writeFileSync(
    new URL(`../dist/projects/${project.slug}.html`, import.meta.url),
    render(project, {
      path: `/projects/${project.slug}`,
      title: `${project.title} | ${content.profile.name}`,
      description: `${project.preview.summary} ${challenge}`.trim(),
      type: "TechArticle",
      headline: project.title,
    }),
  );
  if (project.explorable) {
    mkdirSync(new URL(`../dist/projects/${project.slug}/`, import.meta.url), { recursive: true });
    writeFileSync(
      new URL(`../dist/projects/${project.slug}/explore.html`, import.meta.url),
      render(project, {
        path: `/projects/${project.slug}/explore`,
        title: `How ${project.shortTitle} works | ${content.profile.name}`,
        description: `An interactive, illustrative walkthrough of ${project.title}. It runs in the browser and sends nothing anywhere. ${project.preview.summary}`,
        type: "TechArticle",
        headline: `How ${project.shortTitle} works`,
      }),
    );
    explorePages += 1;
  }
}
console.log(`Generated ${content.projects.length} case study pages and ${explorePages} explore pages.`);

// Replace the old static S3 pages too, so shared links load the current SPA
// and its legacyRedirect handler even after previous asset bundles expire.
const pages = new URL("../dist/projects/", import.meta.url);
mkdirSync(new URL("noc-report/", pages), { recursive: true });
for (const suffix of [".html", "/explore.html"]) {
  copyFileSync(new URL("noc-operations-hub" + suffix, pages), new URL("noc-report" + suffix, pages));
}
