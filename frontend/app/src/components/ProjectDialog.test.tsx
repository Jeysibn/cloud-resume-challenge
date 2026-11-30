import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { projects } from "../portfolio";
import { ProjectDialog } from "./Dialogs";
import { darkVariant } from "./projects/diagramAssets";

afterEach(cleanup);

beforeAll(() => {
  // jsdom does not implement modal dialogs.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

describe("project dialog evidence", () => {
  it("links each piece of implementation evidence in a new tab", () => {
    const aws = projects.find((project) => project.slug === "aws-cloud-resume-challenge")!;
    render(<ProjectDialog project={aws} onClose={vi.fn()} />);

    const section = screen.getByRole("region", { name: "Inspect the implementation" });
    const links = within(section).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(aws.evidence!.map((item) => item.url));
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAccessibleName(expect.stringContaining("opens in a new tab"));
    }
  });

  it("omits the evidence section for projects without evidence", () => {
    const project = projects.find((p) => !p.evidence)!;
    render(<ProjectDialog project={project} onClose={vi.fn()} />);
    expect(screen.queryByRole("region", { name: "Inspect the implementation" })).toBeNull();
  });

  it("ships a light and a dark copy of every architecture diagram", () => {
    const aws = projects.find((project) => project.slug === "aws-cloud-resume-challenge")!;
    const { container } = render(<ProjectDialog project={aws} onClose={vi.fn()} />);
    const light = [...container.querySelectorAll("img.diagram-light")].map((img) => img.getAttribute("src"));
    const dark = [...container.querySelectorAll("img.diagram-dark")].map((img) => img.getAttribute("src"));
    expect(light).toEqual(aws.architecture.diagrams.map((diagram) => diagram.svg));
    expect(dark).toEqual(light.map((src) => darkVariant(src!)));
    expect(darkVariant("/architecture/portfolio/runtime.svg")).toBe("/architecture/portfolio/runtime-dark.svg");
  });
});
