import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./components/SiteChrome";
import {
  Contact,
  Credentials,
  Experience,
  Hero,
  Projects,
  Skills,
} from "./sections/PortfolioSections";

afterEach(cleanup);

describe("home navigation", () => {
  it("keeps the wordmark as a relative link to the top anchor", () => {
    render(<SiteHeader activeSection="" theme="light" onTheme={vi.fn()} />);

    const wordmark = screen.getByRole("link", { name: "Jerome Christian Ibon, home" });
    expect(wordmark).toHaveAttribute("href", "#top");
    expect(wordmark).not.toHaveAttribute("href", "https://jeysibn.github.io/");
  });

  it("provides one top anchor on the hero", () => {
    render(<Hero />);

    expect(document.querySelectorAll("#top")).toHaveLength(1);
    expect(document.querySelector("#top")).toHaveClass("hero");
  });

  it("exposes one destination per numbered section with stable anchors", () => {
    render(<SiteHeader activeSection="" theme="light" onTheme={vi.fn()} />);

    const nav = screen.getByRole("navigation", { name: "Primary navigation" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Work", "#projects"],
      ["Experience", "#experience"],
      ["Toolkit", "#skills"],
      ["Credentials", "#credentials"],
      ["Contact", "#contact"],
    ]);
  });

  it("marks Toolkit and Credentials current for their own sections only", () => {
    const { rerender } = render(
      <SiteHeader activeSection="skills" theme="light" onTheme={vi.fn()} />,
    );
    expect(screen.getByRole("link", { name: "Toolkit" })).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("link", { name: "Credentials" })).not.toHaveAttribute("aria-current");

    rerender(<SiteHeader activeSection="credentials" theme="light" onTheme={vi.fn()} />);
    expect(screen.getByRole("link", { name: "Credentials" })).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("link", { name: "Toolkit" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Work" })).not.toHaveAttribute("aria-current");
  });

  it("keeps every legacy section anchor present in the page", () => {
    render(
      <>
        <Projects />
        <Experience />
        <Skills onOpen={vi.fn()} />
        <Credentials />
        <Contact />
      </>,
    );
    for (const id of ["projects", "experience", "skills", "credentials", "contact"]) {
      expect(document.getElementById(id), `#${id}`).not.toBeNull();
    }
    expect(document.getElementById("about")).toBeNull();
    expect(document.getElementById("resume")).toBeNull();
  });
});

describe("hero", () => {
  it("names the engineer and offers work, resume and profile links", () => {
    render(<Hero />);

    expect(screen.getByRole("heading", { level: 1, name: "Jerome Christian Ibon" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View work/ })).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("link", { name: /Resume/ })).toHaveAttribute("href", "./resume.pdf");
    expect(screen.getByRole("link", { name: /Resume/ })).toHaveAttribute("download", "Jerome-Ibon-Resume.pdf");
    expect(screen.getByRole("link", { name: "GitHub (opens in a new tab)" })).toHaveAttribute(
      "href",
      "https://github.com/Jeysibn",
    );
    expect(screen.getByRole("link", { name: "LinkedIn (opens in a new tab)" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/jeromeibon",
    );
  });

  it("sets the name as two lines inside one H1 and keeps the monogram decorative", () => {
    render(<Hero />);

    const heading = screen.getByRole("heading", { level: 1, name: "Jerome Christian Ibon" });
    expect(Array.from(heading.querySelectorAll(".hero-name-line"), (line) => line.textContent)).toEqual([
      "Jerome",
      "Christian Ibon",
    ]);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const monogram = document.querySelector(".hero .monogram");
    expect(monogram).toHaveAttribute("aria-hidden", "true");
    expect(monogram?.querySelector("svg")).toHaveAttribute("focusable", "false");
  });

  it("wraps only the primary action in the magnet and keeps it a plain link", () => {
    render(<Hero />);

    const primary = screen.getByRole("link", { name: /View work/ });
    expect(document.querySelectorAll(".hero .magnet")).toHaveLength(1);
    expect(document.querySelector(".hero .magnet")).toContainElement(primary);
    expect(primary.tagName).toBe("A");
  });

  it("keeps the API status out of the hero", () => {
    render(<Hero />);

    expect(screen.queryByText(/API (checking|online|unavailable)/)).not.toBeInTheDocument();
  });
});

describe("mobile menu", () => {
  it("moves focus into the menu, tabs through the links and returns to the toggle on Escape", async () => {
    const user = userEvent.setup();
    render(<SiteHeader activeSection="" theme="light" onTheme={vi.fn()} homeHref="/" />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const links = within(screen.getByRole("navigation", { name: "Primary navigation" })).getAllByRole("link");
    expect(links[0]).toHaveFocus();
    await user.tab();
    expect(links[1]).toHaveFocus();
    await user.tab();
    expect(links[2]).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });
});
