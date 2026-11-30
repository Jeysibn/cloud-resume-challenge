# Project catalog and case study pages

Every project on the portfolio comes from one place: the `projects` array in [`content/portfolio.json`](../content/portfolio.json). The homepage cards, the case study pages, their static metadata and the assistant knowledge all read it. Do not hard-code project content in components.

## Adding a project

1. Add an object to `projects` with a unique, URL-safe `slug`. The slug becomes the URL `/projects/<slug>` and must not change after it is shared. If you must rename, add the old slug to `SLUG_ALIASES` in [`projectNavigation.ts`](../frontend/app/src/projectNavigation.ts).
2. Fill the card fields: `title`, `shortTitle`, `category` (engineering domain), `status`, `statusLabel`, `preview.summary`, `preview.technologies` (the card shows five at most) and `accomplishments` (2–4 outcome-first sentences; the card shows four on featured cards, three otherwise).
3. Fill `details` (summary, purpose, technologies, `architectureFlows`) and `architecture.diagrams` (optional SVG exports).
4. Fill `caseStudy` (see below) and `evidence`.
5. Set `featured: true` to show it in the large layout with a visual. Order in the array is display order.
6. If the repository is private, set `repositoryPrivate: true`. The site then shows "Private repository" instead of a link that would 404, and `caseStudy.verification` should be `blocked`.
7. Run `npm run build && npm run test:metadata` in `frontend/app`. The build writes `dist/projects/<slug>.html`.

## Presentation types

`presentation` picks the lead visual on the card and case study page:

| Value | Use for | Shows |
| --- | --- | --- |
| `architecture` | Infrastructure and cloud projects | Tabbed `architectureFlows` |
| `screenshots` | Application projects with real UI captures | `caseStudy.screenshots[0]` on the card; all screenshots and the flows on the page |
| `workflow` | Pipelines and operational tools | Tabbed flows, same component as architecture |

## Architecture flow conventions

Each entry in `details.architectureFlows` is one tab:

- `label`: tab name. Keep runtime, delivery and provisioning in separate tabs.
- `nodes`: a linear sequence. Use only when the steps really are one chain.
- `origin` + `lanes`: a shared starting point that branches into parallel paths. Use this whenever requests take different routes (for example, the AWS site: browser → CloudFront → S3, and browser → API Gateway → Lambda → DynamoDB). Set `nodes` to `[]`.
- `manual`: node names that a person triggers. They get a "Manual step" tag, so manual stages are not presented as automation.
- `description`: a text version of the diagram, shown under it and read by screen readers.

Diagram labels must match the verified configuration (Terraform, workflow files, source). Do not draw a component in a path unless the configuration routes traffic through it.

## Case study content (`caseStudy`)

| Field | Purpose |
| --- | --- |
| `verification` | `verified`, `partially-verified` or `blocked`, with `verificationNote`. Shown at the top of the page. |
| `requirements` | Requirements and constraints. |
| `components` | `{ name, responsibility }` for each system component. |
| `securityBoundaries` | Trust and access boundaries. |
| `challenge` | `title`, `problem`, `solution`, `decisions[]`, `validation`, `lesson`. |
| `validation` | Tests, CI checks and deployment verification that actually exist. |
| `limitations` | Current limits. |
| `planned` | Future work. It is rendered under "Planned, not implemented". |
| `screenshots` | `{ src, alt, caption, width, height }`. |

The legacy `challenge` field (`problem`, `fix`, `lesson`) mirrors `caseStudy.challenge` for the portfolio assistant.

### Writing rules

- Each challenge must come from repository evidence: source, commits, PRs, workflows or docs. Do not describe a design consideration as an incident unless the repository records it as one.
- Separate CI results that were verified from deployment claims that only appear in docs.
- Do not add metrics without a source.

## Evidence links

`evidence` items are `{ label, detail, url }`. Link to specific files (use `#Lx-Ly` line ranges where useful), PRs or workflow files on `main`, not to the repository homepage. A unit test checks that evidence links are GitHub URLs and differ from `repositoryUrl`.

## Screenshots and assets

- Use real captures only, from a local or authorized environment, and only with fictional or sanitized data. Never show a generated mockup as a screenshot.
- Put them in `frontend/app/public/screenshots/<slug>/` as WebP, cropped to the relevant area (about 60 KB each). Do not use `public/projects/`: that path belongs to page routes.
- Always set `width` and `height` to the real pixel size. This prevents layout shift. Images load lazily.
- Write `alt` text that describes what the screenshot shows, and say when the data is fictional.

## Routing and hosting

- `/projects/<slug>` is a case study page. An unknown slug renders a not-found page with links to every case study.
- `/?project=<slug>` (the old dialog deep link) and aliased slugs are rewritten client-side with `history.replaceState` to the canonical path. `/projects/<slug>.html` also resolves.
- Case study links are ordinary anchors. Back, forward, refresh and sharing behave like any other web page. On entry, the page sets `document.title` and moves focus to the `h1`.
- **Static pages:** `scripts/generate-case-pages.mjs` runs after `vite build`. It copies the built `index.html` to `dist/projects/<slug>.html` with project-specific `<title>`, description, canonical URL, Open Graph and Twitter tags, plus `TechArticle` JSON-LD. Because these tags are in the static HTML, crawlers that do not run JavaScript can read them. The preview image is still the shared `social-preview.png`.
- **S3/CloudFront:** the S3 REST origin behind Origin Access Control does not resolve directory indexes. The deploy workflow therefore uploads each page to the extensionless key `projects/<slug>` with `Content-Type: text/html`. No CloudFront error-response rewrite is used, and the existing deploy role (`s3:PutObject` on `bucket/*`) already covers these keys. Vite uses `base: "/"` so assets load from nested paths.
- **Known gap:** an unknown `/projects/<slug>` in production returns CloudFront's S3 `403 AccessDenied` response, not the in-app not-found page. The narrow fix is a CloudFront Function on viewer-request, scoped to `/projects/*`, that rewrites unknown slugs to a `projects/404` object. It would not use a distribution-wide custom error response, which would mask real errors. This change is documented only. It has not been applied.
- After deploying, check: `curl -sI https://jeysibn.dev/projects/monikey` returns `200` and `text/html`, and the HTML includes the project `og:title`. Then paste a URL into a social preview debugger. Social previews are **not verified** until someone runs these checks after a deploy.

## Testing

From `frontend/app`:

```bash
npm run typecheck && npm run lint
npm test -- --run          # unit: routing, cards, case study structure, AWS branching diagram
npm run build && npm run test:metadata   # static case-study metadata
PLAYWRIGHT_SKIP_BUILD=1 npm run test:ui  # browser: navigation, back/forward, legacy links, axe
```
