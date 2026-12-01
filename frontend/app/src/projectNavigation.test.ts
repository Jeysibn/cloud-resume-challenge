import { describe, expect, it } from "vitest";
import { projects } from "./portfolio";
import { caseStudyPath, explorePath, legacyRedirect, routeFromLocation } from "./projectNavigation";

describe("project routing", () => {
  it("resolves every published project to its own case study path", () => {
    for (const project of projects) {
      const route = routeFromLocation(caseStudyPath(project));
      expect(route).toEqual({ kind: "project", project });
      expect(routeFromLocation(`${caseStudyPath(project)}/`)).toEqual({ kind: "project", project });
    }
  });

  it("treats unknown project slugs as not found and other paths as home", () => {
    expect(routeFromLocation("/projects/not-a-project")).toEqual({ kind: "not-found", slug: "not-a-project" });
    expect(routeFromLocation("/projects/%E0%A4%A")).toMatchObject({ kind: "not-found" });
    expect(routeFromLocation("/")).toEqual({ kind: "home" });
    expect(routeFromLocation("/index.html")).toEqual({ kind: "home" });
  });

  it("redirects legacy ?project= links and renamed slugs to canonical URLs", () => {
    expect(legacyRedirect("/", "?project=monikey")).toBe("/projects/monikey");
    expect(legacyRedirect("/", "?project=cloud-portfolio")).toBe("/projects/aws-cloud-resume-challenge");
    expect(legacyRedirect("/", "?project=monikey&utm=x")).toBe("/projects/monikey?utm=x");
    expect(legacyRedirect("/projects/cloud-portfolio", "")).toBe("/projects/aws-cloud-resume-challenge");
    expect(legacyRedirect("/projects/monikey.html", "")).toBe("/projects/monikey");
    expect(legacyRedirect("/", "?project=not-a-project")).toBeNull();
    expect(legacyRedirect("/projects/monikey", "")).toBeNull();
  });

  it("resolves /projects/<slug>/explore only for projects that opt in", () => {
    for (const project of projects) {
      const route = routeFromLocation(explorePath(project));
      expect(route).toEqual(project.explorable ? { kind: "explore", project } : { kind: "not-found", slug: project.slug });
      if (project.explorable) expect(routeFromLocation(`${explorePath(project)}/`)).toEqual(route);
    }
    expect(routeFromLocation("/projects/not-a-project/explore")).toEqual({ kind: "not-found", slug: "not-a-project" });
    expect(routeFromLocation("/projects/monikey/explore/extra")).toEqual({ kind: "home" });
  });

  it("canonicalises aliased and .html explore URLs", () => {
    expect(legacyRedirect("/projects/cloud-portfolio/explore", "")).toBe("/projects/aws-cloud-resume-challenge/explore");
    expect(legacyRedirect("/projects/monikey/explore.html", "")).toBe("/projects/monikey/explore");
    expect(legacyRedirect("/projects/monikey/explore", "")).toBeNull();
  });
});
