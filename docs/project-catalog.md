# Project catalog and project pages

Every project on the portfolio comes from one place: the `projects` array in [`content/portfolio.json`](../content/portfolio.json). The homepage cards, the case study pages, their static metadata and the assistant knowledge all read it. Do not hard-code project content in components.

## Adding a project

1. Add an object to `projects` with a unique, URL-safe `slug`. The slug becomes the URL `/projects/<slug>` and must not change after it is shared. If you must rename, add the old slug to `SLUG_ALIASES` in [`projectNavigation.ts`](../frontend/app/src/projectNavigation.ts).
2. Fill the card fields: `title`, `shortTitle`, `category` (engineering domain), `status`, `statusLabel`, `preview.summary`, `preview.technologies` (the card shows five at most) and `accomplishments` (2–4 outcome-first sentences; the card shows four on featured cards, three otherwise).
3. Fill `details` (summary, purpose, technologies, `architectureFlows`) and `architecture.diagrams` (optional SVG exports).
4. Fill `caseStudy` (see below) and `evidence`.
5. Set `featured: true` to show it in the large layout with a visual. Order in the array is display order.
6. If the repository is private, set `repositoryPrivate: true`. The site then shows "Private repository" instead of a link that would 404, and `caseStudy.verification` should be `blocked`.
7. Run `npm run build && npm run test:metadata` in `frontend/app`. The build writes `dist/projects/<slug>.html`.

## Project pages are overviews

A project page is a one-screen summary: intro, the draw.io diagrams, a few highlights, one short engineering challenge and a link to the repository. Detailed documentation belongs in the project's own repository, not here.

## Explore pages (opt-in interactive walkthroughs)

A project with `"explorable": true` gets a second page at `/projects/<slug>/explore`. The project page links to it with one quiet "Explore how it works" button beside the diagram; nothing links to it from the homepage cards, so visitors only reach it from inside a project.

- The page opens on a guided tour (Back / Next, arrow keys) and offers "Free explore", the full interactive model. Both are illustrative simulations that run in the browser and make no requests.
- The models live in [`frontend/app/src/components/projects/explore/`](../frontend/app/src/components/projects/explore): `*.data.ts` holds each project's layout, steps and node descriptions, `*.tsx` the interactive scene, `registry.ts` maps project id to scene and tour. A project must have an entry in `registry.ts` to set `explorable`; a unit test enforces both directions.
- Model content must match the real architecture (the `.drawio` sources and `project-content-verification.md`). Use fictional data only and say so on the page.
- The explore code is a lazy chunk (`ExplorePage-*.js`), so overview pages and the 180 KiB budget on `index-*.js` are unaffected.
- Static metadata: `generate-case-pages.mjs` also writes `dist/projects/<slug>/explore.html` (title "How <short title> works"), and `npm run test:metadata` checks it. The deploy workflow uploads it to the extensionless key `projects/<slug>/explore`.
- Aliased slugs and `.html` variants redirect to the canonical explore URL like project pages do.

## Diagrams (draw.io)

Card and page visuals are the draw.io diagrams in [`diagrams/`](../diagrams). Edit the `.drawio` source, run `diagrams/export.sh` (it exports light and dark SVGs into `frontend/app/public/architecture/`), and list each one in the project's `architecture.diagrams` (`title`, `svg`, `description`, `summary`). Each diagram becomes a tab. `description` is used as the image alt text and the caption. Diagram content must match the real configuration (Terraform, workflows, source).

`presentation: "screenshots"` makes the homepage card lead with `caseStudy.screenshots[0]` instead of a diagram.

## `caseStudy`

| Field | Purpose |
| --- | --- |
| `challenge` | `title`, `problem`, `solution`. Two or three sentences each, based on repository evidence. |
| `screenshots` | Optional `{ src, alt, caption, width, height }`. |
| `verificationNote` | Optional. Shown only when readers can't check the claims, for example because the repository is private. |

## Evidence links

`evidence` items are `{ label, detail, url }` that point to specific files, PRs or workflows. They are not rendered on the site. They feed the portfolio assistant and back the claims recorded in [project-content-verification.md](project-content-verification.md).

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
npm test -- --run          # unit: routing, cards, overview page, diagram tabs
npm run build && npm run test:metadata   # static case-study metadata
PLAYWRIGHT_SKIP_BUILD=1 npm run test:ui  # browser: navigation, back/forward, legacy links, axe
```

## Accent colour: 60 / 30 / 10

60% neutral surfaces, 30% ink and structure (text, outlines, dark buttons), 10% accent. The accent is `--aqua` (`#85CED1`, PANTONE 14-4812 Aqua Splash, Color of the Year 2027) in `styles.css`, and it marks **only where the visitor should look**:

- the one main call-to-action per screen: "View work" (hero), "Explore how it works" (project page), Start / Next / Restart (guided tour), "Send email" (contact);
- the live point of an explore diagram: the node the flow is on, the edge being travelled and the moving packet (a selected layer in the homelab layer view);
- the contact email (an aqua underline).

Nothing else uses it: no decorative numerals, status dots, link underlines, hovers, selected tabs or lists. Aqua is a light colour, so it is always a fill or band with ink text and outline, never text. The hex is the value commonly published for the TCX swatch; Pantone's own page could not be read automatically, so verify against a swatch or Pantone's colour finder before print use.
