import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { projects } from "../../portfolio";
import { CaseStudyPage, ProjectNotFound } from "./CaseStudyPage";

afterEach(cleanup);

describe("case study page", () => {
  it.each(projects.map((p) => [p.slug, p] as const))("renders the full structure for %s", (_slug, project) => {
    render(<CaseStudyPage project={project} />);
    expect(screen.getByRole("heading", { level: 1, name: project.title })).toHaveFocus();
    expect(document.title).toContain(project.title);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    for (const name of [
      "Engineering overview",
      "System architecture",
      "Engineering challenge",
      ...(project.evidence?.length ? ["Implementation evidence"] : []),
      "Limitations and future improvements",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
    }
    for (const name of ["Technical solution", "Engineering decisions", "Validation and outcome", "Lessons learned"]) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument();
    }
    const evidence = screen.queryByRole("heading", { level: 2, name: "Implementation evidence" })?.closest("section");
    for (const link of evidence ? within(evidence).getAllByRole("link") : []) {
      expect(link.getAttribute("href")).toMatch(/^https:\/\/github\.com\/Jeysibn\//);
      expect(link.getAttribute("href")).not.toBe(project.repositoryUrl);
    }
    const others = screen.getByRole("navigation", { name: "More case studies" });
    expect(within(others).getAllByRole("link")).toHaveLength(projects.length);
    expect(screen.queryByText(/Problem I hit|How I fixed it|What I changed after|Inspect the implementation/)).toBeNull();
  });

  it("offers every published case study from the not-found page", () => {
    render(<ProjectNotFound slug="nope" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("nope");
    for (const project of projects) {
      expect(screen.getByRole("link", { name: project.title })).toHaveAttribute("href", `/projects/${project.slug}`);
    }
  });
});
