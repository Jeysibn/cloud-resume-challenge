import { useEffect } from "react";

/**
 * Anchors that older links or assistant replies may still use, mapped to the
 * section that now holds the closest content. The About section was removed
 * (docs/redesign/DECISIONS.md D21); its identity content lives at the top. The
 * Resume section was removed (D31); the resume links now live in the hero,
 * header and Contact.
 */
const LEGACY_HASHES: Record<string, string> = {
  about: "top",
  resume: "contact",
  "credentials-title": "credentials",
};

export function resolveLegacyHash(hash: string): string | null {
  let id: string;
  try {
    id = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return null;
  }
  return LEGACY_HASHES[id] ?? null;
}

function redirectLegacyHash() {
  const target = resolveLegacyHash(window.location.hash);
  if (!target) return;
  const url = new URL(window.location.href);
  url.hash = target;
  window.history.replaceState(window.history.state, "", url);
  document.getElementById(target)?.scrollIntoView();
}

export function useLegacyHashRedirect() {
  useEffect(() => {
    redirectLegacyHash();
    window.addEventListener("hashchange", redirectLegacyHash);
    return () => window.removeEventListener("hashchange", redirectLegacyHash);
  }, []);
}

/**
 * Section links from other pages (/projects/*, the 404 page) point at `/#contact`
 * and friends, but the target only exists once React has rendered, so the
 * browser's own jump finds nothing. After the homepage mounts and the web fonts
 * have settled (they change the layout), scroll to the hash target if it exists.
 * Runs after useLegacyHashRedirect, so a legacy anchor is already rewritten.
 */
export function useInitialHashScroll() {
  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    const scroll = () => {
      if (cancelled) return;
      let id: string;
      try {
        id = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      } catch {
        return;
      }
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      target.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
    };
    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => {
      frame = window.requestAnimationFrame(scroll);
    }, scroll);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, []);
}
