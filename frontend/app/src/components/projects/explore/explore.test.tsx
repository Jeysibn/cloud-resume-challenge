import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { projects } from "../../../portfolio";
import { CaseStudyPage } from "../CaseStudyPage";
import ExplorePage from "./ExplorePage";
import { pathD, pointAt, routeEdge, linearLayouts, type Layout } from "./geometry";
import { exploreRegistry } from "./registry";
import { scrubPos, viewAt } from "./trace";
import { awsRuntime } from "./aws.data";
import { homelabTopology } from "./homelab.data";

afterEach(cleanup);
const explorable = projects.filter((p) => p.explorable);

describe("explore registry", () => {
  it("has a scene for every explorable project and none for others", () => {
    expect(Object.keys(exploreRegistry).sort()).toEqual(explorable.map((p) => p.id).sort());
    expect(explorable.length).toBeGreaterThan(0);
  });
  it("tour layouts only connect nodes that exist, and steps reference real edges and nodes", () => {
    for (const { tour } of Object.values(exploreRegistry)) {
      for (const layout of [tour.layouts.wide, tour.layouts.narrow]) {
        const nodes = new Set(layout.nodes.map((n) => n.id));
        const edges = new Set(layout.edges.map((e) => e.id));
        for (const e of layout.edges) expect(nodes.has(e.from) && nodes.has(e.to)).toBe(true);
        for (const step of tour.steps) {
          expect(nodes.has(step.node)).toBe(true);
          if (step.edge) expect(edges.has(step.edge)).toBe(true);
        }
      }
    }
  });
});

describe("project page entry", () => {
  it.each(projects.map((p) => [p.slug, p] as const))("links to the explore page only when %s opts in", (_s, project) => {
    render(<CaseStudyPage project={project} />);
    const link = screen.queryByRole("link", { name: /Explore how it works/ });
    if (project.explorable) expect(link).toHaveAttribute("href", `/projects/${project.slug}/explore`);
    else expect(link).toBeNull();
  });
});

describe("explore page", () => {
  it.each(explorable.map((p) => [p.slug, p] as const))("opens on a guided tour for %s and steps with the keyboard", async (_s, project) => {
    const user = userEvent.setup();
    render(<ExplorePage project={project} />);
    expect(screen.getByRole("heading", { level: 1, name: `How ${project.shortTitle} works` })).toHaveFocus();
    expect(document.title).toContain(`How ${project.shortTitle} works`);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByText(/sends nothing/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.getByText(/Step 1 of/)).toBeInTheDocument();
    // Focus is still on the tour's own button after the click: arrows keep working.
    expect(document.activeElement?.closest(".tour-nav")).not.toBeNull();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText(/Step 2 of/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Back/ }));
    expect(screen.getByText(/Step 1 of/)).toBeInTheDocument();
    for (let k = 0; k < 40 && !screen.queryByText("That's the whole flow"); k++) await user.click(screen.getByRole("button", { name: /Next|Finish/ }));
    expect(screen.getByText("That's the whole flow")).toBeInTheDocument();
    // The end state clears the live highlight.
    expect(document.querySelector(".tour-stage .dg-node.is-active, .tour-stage .dg-packet, .tour-stage .dg-lit.is-live")).toBeNull();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", screen.getByRole("progressbar").getAttribute("aria-valuemax")!);
    await user.click(screen.getByRole("button", { name: "Restart" }));
    expect(screen.getByRole("button", { name: "Start" })).toBeInTheDocument();
  });

  it("ignores arrow keys while another control has focus", async () => {
    const user = userEvent.setup();
    render(<ExplorePage project={explorable[0]} />);
    await user.click(screen.getByRole("button", { name: "Start" }));
    await user.click(screen.getByRole("button", { name: /Next/ }));
    expect(screen.getByText(/Step 2 of/)).toBeInTheDocument();
    screen.getByRole("button", { name: "Guided tour" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText(/Step 2 of/)).toBeInTheDocument();
    (document.activeElement as HTMLElement).blur();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByText(/Step 1 of/)).toBeInTheDocument();
  });

  it("switches to free explore without any network access", async () => {
    const user = userEvent.setup();
    const original = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = (() => { calls += 1; return Promise.reject(new Error("no network")); }) as typeof fetch;
    render(<ExplorePage project={explorable[0]} />);
    await user.click(screen.getByRole("button", { name: "Free explore" }));
    expect(document.querySelector(".scene")).not.toBeNull();
    globalThis.fetch = original;
    expect(calls).toBe(0);
  });
});

describe("diagram legend", () => {
  it("shades exactly the nodes that keep data, the same way in wide and narrow layouts", () => {
    const stores = new Set<string>();
    for (const { tour, } of Object.values(exploreRegistry)) {
      const kinds = new Map(tour.layouts.wide.nodes.map((n) => [n.id, n.kind]));
      for (const n of tour.layouts.narrow.nodes) expect(n.kind ?? "compute", n.id).toBe(kinds.get(n.id) ?? "compute");
    }
    for (const layout of [homelabTopology.wide, awsRuntime.wide, ...Object.values(exploreRegistry).map((d) => d.tour.layouts.wide)]) {
      for (const n of layout.nodes) if (n.kind === "store") stores.add(n.label);
    }
    expect([...stores].sort()).toEqual(
      ["Amazon DynamoDB", "Amazon S3", "CloudWatch", "GHCR", "Error history", "Knowledge base", "Longhorn", "Loki", "Prometheus"].sort(),
    );
  });
});

describe("diagram geometry and timeline", () => {
  const layout: Layout = { viewBox: [100, 100], nodes: [
    { id: "a", label: "a", x: 0, y: 0, w: 20, h: 20 }, { id: "b", label: "b", x: 80, y: 60, w: 20, h: 20 },
  ], edges: [{ id: "e", from: "a", to: "b" }] };
  it("routes orthogonally with the packet staying on the path", () => {
    const pts = routeEdge(layout, layout.edges[0]);
    for (let i = 1; i < pts.length; i++) expect(pts[i].x === pts[i - 1].x || pts[i].y === pts[i - 1].y).toBe(true);
    expect(pointAt(pts, 0)).toEqual(pts[0]);
    expect(pointAt(pts, 1)).toEqual(pts[pts.length - 1]);
    expect(pathD(pts).startsWith("M")).toBe(true);
  });
  it("builds linear layouts with an edge for each hand-off", () => {
    const items = Array.from({ length: 8 }, (_, i) => ({ id: `n${i}`, label: `n${i}` }));
    const { wide, narrow } = linearLayouts(items, 3);
    expect(wide.edges).toHaveLength(7);
    expect(narrow.edges).toHaveLength(7);
  });
  it("maps scroll-style progress without overshooting", () => {
    expect(viewAt(-1).idle).toBe(true);
    expect(viewAt(scrubPos(1, 5)).index).toBe(4);
  });
  it("keeps the AWS website-delivery and visitor-registration lanes separate", () => {
    const delivery = new Set(["cloudfront", "s3"]);
    const api = new Set(["apigw", "lambda", "dynamodb", "cloudwatch"]);
    for (const e of awsRuntime.wide.edges) {
      if (e.from === "browser") continue;
      expect((delivery.has(e.from) && delivery.has(e.to)) || (api.has(e.from) && api.has(e.to))).toBe(true);
    }
  });
  it("represents the homelab as a single node", () => {
    const labels = homelabTopology.wide.groups?.map((g) => g.label).join(" ") ?? "";
    expect(labels).toMatch(/Single-node k3s/);
    expect(homelabTopology.wide.nodes.filter((n) => /k3s-node/.test(n.label))).toHaveLength(0);
  });
});

it("keeps the same observation count when a log is uploaded twice", async () => {
  const user = userEvent.setup();
  const { Scene } = exploreRegistry["noc-operations-hub"];
  render(<Scene />);
  await user.click(screen.getByRole("button", { name: /Preserve the upload history/ }));
  expect(screen.getByText("1 upload · 3 observations")).toBeInTheDocument();
  await user.click(screen.getByText("Upload the same file again"));
  await user.click(screen.getByRole("button", { name: /Preserve the upload history/ }));
  expect(screen.getByText("2 uploads · 3 observations")).toBeInTheDocument();
});

describe("NOC workflow choices", () => {
  function setup() {
    const user = userEvent.setup();
    const { Scene } = exploreRegistry["noc-operations-hub"];
    render(<Scene />);
    return {
      select: (name: string) => user.click(screen.getByRole("button", { name })),
      toggle: (name: string) => user.click(screen.getByRole("switch", { name })),
    };
  }

  it("propagates incomplete shifts and evidence gaps into the report and trigger", async () => {
    const { select, toggle } = setup();
    await select("Shift report");
    await toggle("Evening report finalized");
    await select("Daily risk");
    expect(screen.getByText("Provisional")).toBeInTheDocument();
    await select("Automation");
    expect(screen.getByText("0 jobs")).toBeInTheDocument();
    await toggle("Evening report finalized");
    await toggle("Repeat the trigger");
    expect(screen.getByText("Duplicate ignored")).toBeInTheDocument();
    expect(screen.getByText("1 job")).toBeInTheDocument();
    await select("Daily risk");
    await toggle("Morning monitoring gap");
    await select("Period reports");
    await select("Monthly");
    expect(screen.getByText("Inconclusive")).toBeInTheDocument();
    await select("Reset sample");
    expect(screen.getByText("25% fewer")).toBeInTheDocument();
  });

  it("distinguishes recurrence, reuse and model fallback", async () => {
    const { select, toggle } = setup();
    await select("Error history");
    await toggle("Same timeout yesterday");
    await select("Knowledge & AI");
    expect(screen.getByText("Newly observed")).toBeInTheDocument();
    expect(screen.getByText("Reused entry")).toBeInTheDocument();
    await toggle("Matching knowledge entry");
    expect(screen.getByText("Validated AI note")).toBeInTheDocument();
    await toggle("Model unavailable");
    expect(screen.getByText("Local findings")).toBeInTheDocument();
    await select("Local only");
    expect(screen.getByText("No model call")).toBeInTheDocument();
  });
});
