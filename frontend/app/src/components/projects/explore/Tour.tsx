import { useEffect, useRef, useState } from "react";
import { Arrow } from "../../Arrow";
import Diagram, { Legend } from "./Diagram";
import type { ExploreDef } from "./registry";
import { scrubPos, viewAt, type TraceView } from "./trace";
import { useNarrow, useReducedMotion } from "./hooks";

/**
 * Guided walk-through: Back / Next move one step; the packet glides there.
 * States: -1 = intro, 0..n-1 = steps, n = closing.
 */
export default function Tour({ tour }: { tour: ExploreDef["tour"] }) {
  const { layouts, steps, label, intro } = tour;
  const reduced = useReducedMotion();
  const narrow = useNarrow();
  const [i, setI] = useState(-1);
  const [shown, setShown] = useState(-1);
  const raf = useRef(0);
  const card = useRef<HTMLDivElement>(null);
  const n = steps.length;
  const done = i >= n;
  const at = Math.min(i, n - 1); // the step the diagram shows

  // Glide the displayed position toward the chosen step (instant for reduced motion).
  useEffect(() => {
    cancelAnimationFrame(raf.current);
    const target = at < 0 ? 0 : (at + 1 - 0.001) / n;
    if (reduced) {
      raf.current = requestAnimationFrame(() => setShown(target));
      return () => cancelAnimationFrame(raf.current);
    }
    const from = Math.max(0, shown);
    const start = performance.now();
    const dur = 900;
    // When moving forward one step the packet travels exactly that step's edge.
    const base = at < 0 ? 0 : at / n;
    const tick = (t: number) => {
      const f = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - f, 3);
      setShown((at >= 0 && from >= base - 1e-6 ? base + (target - base) * e : from + (target - from) * e));
      if (f < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, n, reduced]);

  // Arrow keys step the tour from the page itself or from the tour's own
  // Back / Next buttons; other controls and fields keep their arrow keys.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement;
      const inTourNav = target instanceof HTMLButtonElement && target.closest(".tour-nav");
      if (!inTourNav && target.closest("input, textarea, select, button, a, [role='button'], [role='switch'], [role='group'], [contenteditable]")) return;
      if (e.key === "ArrowRight") setI((v) => Math.min(n, v + 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(-1, v - 1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [n]);

  // On narrow screens keep the active node visible above the pinned step card.
  useEffect(() => {
    if (!narrow || i < 0 || i >= n) return;
    const id = requestAnimationFrame(() => {
      const el = document.querySelector(`.tour-stage [data-node="${steps[i].node}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
      const top = header + 8;
      const bottom = window.innerHeight - (card.current?.offsetHeight ?? 0) - 12;
      const delta = r.top + r.height / 2 - (top + bottom) / 2;
      if (Math.abs(delta) > 4) window.scrollBy({ top: delta, behavior: reduced ? "auto" : "smooth" });
    });
    return () => cancelAnimationFrame(id);
  }, [i, narrow, reduced, steps, n]);

  // At the end every step reads as done and nothing is live: no highlighted node, edge or packet.
  const view: TraceView = done ? { index: n, local: 0, idle: false } : viewAt(scrubPos(Math.max(0, shown) < 0.0005 && i < 0 ? 0 : shown, n));
  const step = i >= 0 && i < n ? steps[i] : null;
  const layout = narrow ? layouts.narrow : layouts.wide;
  const pct = i < 0 ? 0 : done ? 100 : ((i + 1) / (n + 1)) * 100;
  return (
    <div className="tour">
      <div className="tour-stage">
        <Diagram layout={layout} steps={steps} view={view} label={label} />
        <Legend layout={layout} />
      </div>
      <div className="tour-card" ref={card} aria-live="polite">
        <p className="tour-count">{i < 0 ? `${n} steps` : done ? "Complete" : `Step ${i + 1} of ${n}`}</p>
        <h2>{done ? "That's the whole flow" : step ? step.title : "Guided walkthrough"}</h2>
        <p>{done ? `You have followed all ${n} steps from start to finish. Restart to walk through it again, or switch to Free explore to play it at your own pace.` : step ? step.text : intro}</p>
        <div className="tour-nav">
          {i >= 0 && <button type="button" className="btn" onClick={() => setI(i - 1)}><Arrow dir="left" /> Back</button>}
          <button type="button" className="btn btn-primary" onClick={() => setI(done ? -1 : i + 1)}>{i < 0 ? "Start" : done ? "Restart" : i === n - 1 ? "Finish" : <>Next <Arrow dir="right" /></>}</button>
        </div>
        <div className="tour-bar" role="progressbar" aria-label="Tour progress" aria-valuemin={0} aria-valuemax={n + 1} aria-valuenow={i < 0 ? 0 : done ? n + 1 : i + 1}><i style={{ width: `${pct}%` }} /></div>
      </div>
    </div>
  );
}
