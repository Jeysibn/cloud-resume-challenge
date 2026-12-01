import { useSyncExternalStore } from "react";

function mediaStore(query: string) {
  return {
    subscribe: (cb: () => void) => {
      const m = window.matchMedia?.(query);
      m?.addEventListener("change", cb);
      return () => m?.removeEventListener("change", cb);
    },
    get: () => window.matchMedia?.(query).matches ?? false,
  };
}

export function useMedia(query: string) {
  const s = mediaStore(query);
  return useSyncExternalStore(s.subscribe, s.get, () => false);
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
export const useNarrow = () => useMedia("(max-width: 820px)");
