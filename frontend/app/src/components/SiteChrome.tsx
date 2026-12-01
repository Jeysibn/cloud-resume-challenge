import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import type { ThemeOrigin } from "../hooks";
import type { ThemePreference } from "../portfolio";
import { JiMark } from "./hero/Monogram";
import { VisitorCounter } from "./VisitorCounter";

/**
 * One header destination per numbered section (01-05), in page order. A
 * destination is current while any of its sections is active.
 */
const primaryNav = [
  { label: "Work", ids: ["projects"] },
  { label: "Experience", ids: ["experience"] },
  { label: "Toolkit", ids: ["skills"] },
  { label: "Credentials", ids: ["credentials"] },
  { label: "Contact", ids: ["contact"] },
] as const;

export function SiteHeader({
  activeSection,
  theme,
  onTheme,
  homeHref = "",
}: {
  /** Prefix for section links: "" on the homepage, "/" on case study pages. */
  homeHref?: string;
  activeSection: string;
  theme: ThemePreference;
  onTheme: (t: ThemePreference, origin?: ThemeOrigin) => void;
}) {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navToggleRef = useRef<HTMLButtonElement>(null);
  const cycle = (event: MouseEvent<HTMLButtonElement>) => {
    // The new theme spreads from the switch's glyph (or the button on small screens).
    const glyph = event.currentTarget.querySelector("span") ?? event.currentTarget;
    const rect = glyph.getBoundingClientRect();
    onTheme(theme === "dark" ? "light" : "dark", {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  useEffect(() => {
    if (!open) return;
    // Opening the menu moves focus to its first link, so Tab walks the links next.
    headerRef.current?.querySelector<HTMLAnchorElement>("#primary-nav a")?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      navToggleRef.current?.focus();
    };
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
    };
  }, [open]);

  return (
    <header className="site-header" ref={headerRef}>
      <a className="wordmark" href={`${homeHref}#top`} aria-label="Jerome Christian Ibon, home">
        <JiMark className="wordmark-mark" />
        <small>JEYSIBN</small>
      </a>
      <nav
        id="primary-nav"
        className={open ? "site-nav is-open" : "site-nav"}
        aria-label="Primary navigation"
      >
        {primaryNav.map((item) => (
          <a
            key={item.label}
            href={`${homeHref}#${item.ids[0]}`}
            aria-current={
              (item.ids as readonly string[]).includes(activeSection) ? "location" : undefined
            }
            onClick={() => setOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <div className="header-tools">
        <button
          className="theme-switch"
          type="button"
          onClick={cycle}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
        >
          <span aria-hidden="true" />
          {theme}
        </button>
        <button
          ref={navToggleRef}
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="footer-brand">JEYSIBN · Jerome Christian Ibon</p>
      <VisitorCounter />
      <p>React + TypeScript · AWS Lambda + DynamoDB</p>
    </footer>
  );
}
