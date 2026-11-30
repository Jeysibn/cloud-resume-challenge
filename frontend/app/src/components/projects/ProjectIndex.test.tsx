import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { projects } from "../../portfolio";
import { ProjectIndex } from "./ProjectIndex";

afterEach(cleanup);

describe("project index", () => {
  it("shows every canonical project with a case study link, no dialog buttons", () => {
    render(<ProjectIndex projects={projects} />);

    for (const project of projects) {
      expect(screen.getByRole("heading", { name: project.title })).toBeVisible();
      expect(screen.getByText(project.preview.summary)).toBeVisible();
      expect(screen.getByRole("link", { name: `Explore case study: ${project.title}` })).toHaveAttribute(
        "href",
        `/projects/${project.slug}`,
      );
    }
    expect(screen.queryByRole("button", { name: /View project/ })).toBeNull();
  });

  it("keeps featured designation data-driven", () => {
    render(<ProjectIndex projects={projects} />);
    const [featured, building] = screen
      .getAllByRole("list")
      .filter((list) => list.classList.contains("project-list"));
    expect(within(featured).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      projects.filter((p) => p.featured).map((p) => p.title),
    );
    expect(within(building).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual(
      projects.filter((p) => !p.featured).map((p) => p.title),
    );
  });

  it("leads each card with engineering accomplishments rather than badges", () => {
    render(<ProjectIndex projects={projects} />);
    for (const project of projects) {
      const list = screen.getByRole("list", { name: `${project.title} engineering accomplishments` });
      expect(within(list).getAllByRole("listitem").length).toBeGreaterThanOrEqual(2);
    }
  });

  it("keeps public repository links and links the live site only off-site", () => {
    render(<ProjectIndex projects={projects} />);
    for (const project of projects.filter((p) => !p.repositoryPrivate)) {
      expect(
        screen.getByRole("link", { name: `${project.title} GitHub repository (opens in a new tab)` }),
      ).toHaveAttribute("href", project.repositoryUrl);
    }
    expect(screen.queryAllByRole("link", { name: /live site/ })).toHaveLength(
      projects.filter((p) => p.liveUrl && new URL(p.liveUrl).host !== window.location.host).length,
    );
  });

  it("does not link a private repository that would 404", () => {
    render(<ProjectIndex projects={projects} />);
    for (const project of projects.filter((p) => p.repositoryPrivate)) {
      expect(screen.queryByRole("link", { name: new RegExp(`${project.title} GitHub`) })).toBeNull();
    }
  });

  it("switches architecture views with tabs and arrow keys", () => {
    render(<ProjectIndex projects={projects} />);
    const aws = projects.find((project) => project.slug === "aws-cloud-resume-challenge")!;
    const tablist = screen.getByRole("tablist", { name: `${aws.title} architecture` });
    const tabs = within(tablist).getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual(aws.details.architectureFlows.map((flow) => flow.label));
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[1]).toHaveFocus();

    fireEvent.keyDown(tabs[1], { key: "End" });
    expect(tabs[tabs.length - 1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs[tabs.length - 1], { key: "ArrowRight" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });

  it("draws the AWS runtime as two parallel paths from the browser, not one chain", () => {
    render(<ProjectIndex projects={projects} />);
    const aws = projects.find((project) => project.slug === "aws-cloud-resume-challenge")!;
    const panel = screen.getByRole("tabpanel", { name: aws.details.architectureFlows[0].label });
    const website = within(panel).getByRole("region", { name: "Browser: Website requests" });
    const api = within(panel).getByRole("region", { name: "Browser: Visitor API requests" });
    expect(within(website).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "CloudFront",
      "Origin Access Control",
      "Private S3 bucket",
    ]);
    expect(within(api).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "API Gateway HTTP API",
      "Lambda (Python)",
      "DynamoDB",
    ]);
    expect(within(api).queryByText("CloudFront")).toBeNull();
  });
});
