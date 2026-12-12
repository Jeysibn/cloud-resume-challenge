import type { Project } from "./portfolio";
import { projects } from "./portfolio";

/** Slugs renamed after links were shared; old values keep resolving. */
const SLUG_ALIASES: Record<string, string> = {
  "cloud-portfolio": "aws-cloud-resume-challenge",
  "noc-report": "noc-operations-hub",
};

export function projectBySlug(slug: string | null | undefined): Project | null {
  if (!slug) return null;
  const canonical = SLUG_ALIASES[slug] ?? slug;
  return projects.find((project) => project.slug === canonical) ?? null;
}

/** Legacy `?project=<slug>` deep link, from when case studies were dialogs. */
export function projectFromSearch(search: string) {
  return projectBySlug(new URLSearchParams(search).get("project"));
}

export function caseStudyPath(project: Pick<Project, "slug">) {
  return `/projects/${project.slug}`;
}

export function explorePath(project: Pick<Project, "slug">) {
  return `${caseStudyPath(project)}/explore`;
}

export type Route =
  | { kind: "home" }
  | { kind: "project"; project: Project }
  | { kind: "explore"; project: Project }
  | { kind: "not-found"; slug: string };

/**
 * Resolve a location to a page. `/projects/<slug>` is a case study; an unknown
 * slug under /projects is a not-found page, never a silent homepage.
 */
export function routeFromLocation(pathname: string): Route {
  const explore = /^\/projects\/([^/]+?)\/explore(?:\.html)?\/?$/.exec(pathname);
  if (explore) {
    let slug: string;
    try {
      slug = decodeURIComponent(explore[1]);
    } catch {
      return { kind: "not-found", slug: explore[1] };
    }
    const project = projectBySlug(slug);
    return project?.explorable ? { kind: "explore", project } : { kind: "not-found", slug };
  }
  const match = /^\/projects\/([^/]+?)(?:\.html)?\/?$/.exec(pathname);
  if (!match) return { kind: "home" };
  let slug: string;
  try {
    slug = decodeURIComponent(match[1]);
  } catch {
    return { kind: "not-found", slug: match[1] };
  }
  const project = projectBySlug(slug);
  return project ? { kind: "project", project } : { kind: "not-found", slug };
}

/**
 * Where an old URL should go now: `/?project=x` and aliased slugs map to the
 * canonical case study path. Returns null when the URL is already current.
 */
export function legacyRedirect(pathname: string, search: string): string | null {
  const params = new URLSearchParams(search);
  if (params.has("project")) {
    const project = projectFromSearch(search);
    params.delete("project");
    const rest = params.toString();
    if (project) return caseStudyPath(project) + (rest ? `?${rest}` : "");
    return null;
  }
  const exploreMatch = /^\/projects\/([^/]+?)\/explore(?:\.html)?\/?$/.exec(pathname);
  if (exploreMatch) {
    const project = projectBySlug(exploreMatch[1]);
    if (project?.explorable && pathname !== explorePath(project)) return explorePath(project) + search;
    return null;
  }
  const match = /^\/projects\/([^/]+?)(?:\.html)?\/?$/.exec(pathname);
  if (match) {
    const project = projectBySlug(match[1]);
    if (project && pathname !== caseStudyPath(project)) return caseStudyPath(project) + search;
  }
  return null;
}
