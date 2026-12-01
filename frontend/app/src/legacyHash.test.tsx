import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveLegacyHash, useInitialHashScroll, useLegacyHashRedirect } from "./legacyHash";

function Probe() {
  useLegacyHashRedirect();
  return <section id="top">top</section>;
}

describe("legacy hash redirect", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it("maps removed anchors to the section that now holds the content", () => {
    expect(resolveLegacyHash("#about")).toBe("top");
    expect(resolveLegacyHash("#resume")).toBe("contact");
    expect(resolveLegacyHash("#credentials-title")).toBe("credentials");
    expect(resolveLegacyHash("#projects")).toBeNull();
    expect(resolveLegacyHash("#%E0%A4%A")).toBeNull();
  });

  it("rewrites a legacy hash on load and scrolls to its replacement", () => {
    window.history.replaceState(null, "", "/#about");
    render(<Probe />);

    expect(window.location.hash).toBe("#top");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("leaves current anchors untouched", () => {
    window.history.replaceState(null, "", "/#experience");
    render(<Probe />);

    expect(window.location.hash).toBe("#experience");
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
  });
});

function HomeProbe() {
  useLegacyHashRedirect();
  useInitialHashScroll();
  return (
    <>
      <section id="top">top</section>
      <section id="contact">contact</section>
    </>
  );
}

describe("section links from other pages", () => {
  let scrolled: Array<{ id: string; options: unknown }>;
  beforeEach(() => {
    scrolled = [];
    Element.prototype.scrollIntoView = vi.fn(function (this: Element, options?: unknown) {
      scrolled.push({ id: this.id, options });
    });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("scrolls to the hash target once the homepage has rendered", async () => {
    window.history.replaceState(null, "", "/#contact");
    render(<HomeProbe />);
    await waitFor(() => expect(scrolled.map((s) => s.id)).toContain("contact"));
  });

  it("jumps instantly when the visitor prefers reduced motion", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    window.history.replaceState(null, "", "/#contact");
    render(<HomeProbe />);
    await waitFor(() => expect(scrolled).toContainEqual({ id: "contact", options: { behavior: "instant", block: "start" } }));
  });

  it("does nothing for a hash with no matching element", async () => {
    window.history.replaceState(null, "", "/#nowhere");
    render(<HomeProbe />);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(scrolled).toEqual([]);
  });

  it("still lands on the replacement for a legacy anchor", async () => {
    window.history.replaceState(null, "", "/#resume");
    render(<HomeProbe />);
    expect(window.location.hash).toBe("#contact");
    await waitFor(() => expect(scrolled.filter((s) => s.id === "contact").length).toBeGreaterThan(0));
  });
});
