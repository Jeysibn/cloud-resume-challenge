import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { projects } from "../../portfolio";
import { CaseStudyPage, ProjectNotFound } from "./CaseStudyPage";

afterEach(cleanup);

describe("project overview page", () => {
  it.each(projects.map((p) => [p.slug, p] as const))("stays a short overview for %s", (_slug, project) => {
    render(<CaseStudyPage project={project} />);
    expect(screen.getByRole("heading", { level: 1, name: project.title })).toHaveFocus();
    expect(document.title).toContain(project.title);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Highlights",
      "Engineering challenge",
    ]);
    if (!project.repositoryPrivate) {
      expect(screen.getByRole("link", { name: /Full documentation on GitHub/ })).toHaveAttribute(
        "href",
        project.repositoryUrl,
      );
    }
    const others = screen.getByRole("navigation", { name: "More projects" });
    expect(within(others).getAllByRole("link")).toHaveLength(projects.length);
  });

  it("offers every published project from the not-found page", () => {
    render(<ProjectNotFound slug="nope" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("nope");
    for (const project of projects) {
      expect(screen.getByRole("link", { name: project.title })).toHaveAttribute("href", `/projects/${project.slug}`);
    }
  });
});
