import { describe, expect, it } from "vitest";
import { darkVariant } from "./components/projects/diagramAssets";
import { projects } from "./portfolio";

// Every SVG under public/architecture, keyed as the site serves it.
const published = new Set(
  Object.keys(import.meta.glob("../public/architecture/**/*.svg")).map((path) => path.replace("../public", "")),
);

describe("architecture diagram assets", () => {
  it("has a light and a dark SVG for every diagram in the content", () => {
    const missing = projects
      .flatMap((project) => project.architecture.diagrams.map((diagram) => diagram.svg))
      .flatMap((svg) => [svg, darkVariant(svg)])
      .filter((svg) => !published.has(svg));
    expect(published.size).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });
});
