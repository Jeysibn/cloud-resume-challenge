import { describe, expect, it } from "vitest";
import { darkVariant, diagramSizes } from "./components/projects/diagramAssets";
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

  it("records the intrinsic size of every diagram, matching both exported files", () => {
    const sources = import.meta.glob("../public/architecture/**/*.svg", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    const sizeOf = (svg: string) => {
      const tag = /<svg[^>]*>/.exec(sources[`../public${svg}`])?.[0] ?? "";
      return { width: Number(/width="(\d+)/.exec(tag)?.[1]), height: Number(/height="(\d+)/.exec(tag)?.[1]) };
    };
    for (const svg of projects.flatMap((project) => project.architecture.diagrams.map((diagram) => diagram.svg))) {
      expect(diagramSizes[svg], svg).toEqual(sizeOf(svg));
      expect(sizeOf(darkVariant(svg)), darkVariant(svg)).toEqual(sizeOf(svg));
    }
  });
});
