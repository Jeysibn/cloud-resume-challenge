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

describe("not-found metadata", () => {
  it("asks search engines not to index the page while it is shown, then restores the tag", () => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "index,follow";
    document.head.append(meta);
    const { unmount } = render(<ProjectNotFound slug="nope" />);
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    unmount();
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute("content", "index,follow");
    meta.remove();
  });

  it("adds and later removes a robots tag when the page has none", () => {
    const { unmount } = render(<ProjectNotFound slug="nope" />);
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    unmount();
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
  });
});
