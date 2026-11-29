import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { projects } from "../../portfolio";
import { ProjectIndex } from "./ProjectIndex";

afterEach(cleanup);

describe("project index", () => {
  it("shows all four canonical projects without any selector or hover", () => {
    render(<ProjectIndex projects={projects} onInspect={vi.fn()} />);

    for (const project of projects) {
      expect(screen.getByRole("heading", { name: project.title })).toBeVisible();
      expect(screen.getByText(project.preview.summary)).toBeVisible();
      if (!(project.featured && project.proof)) {
        expect(screen.getByText(project.preview.primaryOutcome)).toBeVisible();
      }
    }
    expect(screen.getAllByRole("button", { name: /^View project:/ })).toHaveLength(projects.length);
  });

  it("features Homelab GitOps and AWS Cloud Resume Challenge and lists the others as in progress", () => {
    render(<ProjectIndex projects={projects} onInspect={vi.fn()} />);

    const [featured, building] = screen.getAllByRole("list").filter((list) =>
      list.classList.contains("project-list"),
    );
    expect(within(featured).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "AWS Cloud Resume Challenge",
      "Homelab GitOps Environment",
    ]);
    expect(within(building).getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual([
      "MoniKey",
      "NOC Report Builder",
    ]);
    expect(screen.getByRole("heading", { level: 3, name: "Currently building" })).toBeInTheDocument();
  });

  it("opens the matching case study and keeps public repository links", () => {
    const onInspect = vi.fn();
    render(<ProjectIndex projects={projects} onInspect={onInspect} />);

    fireEvent.click(screen.getByRole("button", { name: "View project: MoniKey" }));
    expect(onInspect).toHaveBeenCalledWith(projects.find((project) => project.slug === "monikey"));

    for (const project of projects) {
      expect(
        screen.getByRole("link", { name: `${project.title} GitHub repository (opens in a new tab)` }),
      ).toHaveAttribute("href", project.repositoryUrl);
    }
  });

  it("links the live site only for the project that has one", () => {
    render(<ProjectIndex projects={projects} onInspect={vi.fn()} />);

    const live = screen.getAllByRole("link", { name: /live site/ });
    expect(live).toHaveLength(projects.filter((project) => project.liveUrl).length);
    expect(live[0]).toHaveAttribute("href", "https://jeysibn.dev/");
  });

  it("switches architecture flows with tabs and arrow keys", () => {
    render(<ProjectIndex projects={projects} onInspect={vi.fn()} />);
    const aws = projects.find((project) => project.slug === "aws-cloud-resume-challenge")!;
    const tablist = screen.getByRole("tablist", { name: `${aws.title} architecture` });
    const tabs = within(tablist).getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual(aws.details.architectureFlows.map((flow) => flow.label));
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[1]).toHaveFocus();
    const panel = screen.getByRole("tabpanel", { name: aws.details.architectureFlows[1].label });
    expect(within(panel).getAllByRole("listitem").map((li) => li.textContent)).toEqual(
      aws.details.architectureFlows[1].nodes,
    );

    fireEvent.keyDown(tabs[1], { key: "End" });
    expect(tabs[tabs.length - 1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs[tabs.length - 1], { key: "ArrowRight" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });

  it("shows proof points on featured cards that define them", () => {
    render(<ProjectIndex projects={projects} onInspect={vi.fn()} />);
    for (const project of projects.filter((p) => p.featured && p.proof)) {
      for (const point of project.proof!) {
        expect(screen.getByText(point.label)).toBeVisible();
        expect(screen.getByText(point.detail)).toBeVisible();
      }
    }
  });
});
