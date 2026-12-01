import { useEffect, useRef, useState } from "react";
import Diagram from "./Diagram";
import type { ExploreDef } from "./registry";
import { scrubPos, viewAt } from "./trace";
import { useNarrow, useReducedMotion } from "./hooks";

/** Guided walk-through: Back / Next move one step; the packet glides there. */
export default function Tour({ tour }: { tour: ExploreDef["tour"] }) {
  const { layouts, steps, label, intro } = tour;
  const reduced = useReducedMotion();
  const narrow = useNarrow();
  const [i, setI] = useState(-1); // -1 = before the first step
  const [shown, setShown] = useState(-1);
  const raf = useRef(0);
  const n = steps.length;

  // Glide the displayed position toward the chosen step (instant for reduced motion).
  useEffect(() => {
    cancelAnimationFrame(raf.current);
    const target = i < 0 ? 0 : (i + 1 - 0.001) / n;
    if (reduced) {
      raf.current = requestAnimationFrame(() => setShown(target));
      return () => cancelAnimationFrame(raf.current);
    }
    const from = Math.max(0, shown);
    const start = performance.now();
    const dur = 900;
    // When moving forward one step the packet travels exactly that step's edge.
    const base = i < 0 ? 0 : i / n;
    const tick = (t: number) => {
      const f = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - f, 3);
      setShown((i >= 0 && from >= base - 1e-6 ? base + (target - base) * e : from + (target - from) * e));
      if (f < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, n, reduced]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") setI((v) => Math.min(n - 1, v + 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(-1, v - 1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [n]);

  const view = viewAt(scrubPos(Math.max(0, shown) < 0.0005 && i < 0 ? 0 : shown, n));
  const step = i >= 0 ? steps[i] : null;
  return (
    <div className="tour">
      <div className="tour-stage">
        <Diagram layout={narrow ? layouts.narrow : layouts.wide} steps={steps} view={view} label={label} />
      </div>
      <div className="tour-card" aria-live="polite">
        <p className="tour-count">{i < 0 ? "Start" : `Step ${i + 1} of ${n}`}</p>
        <h2>{step ? step.title : "Guided walkthrough"}</h2>
        <p>{step ? step.text : intro}</p>
        <div className="tour-nav">
          <button type="button" className="btn" disabled={i < 0} onClick={() => setI(i - 1)}>← Back</button>
          <button type="button" className="btn btn-primary" onClick={() => setI(i >= n - 1 ? -1 : i + 1)}>{i < 0 ? "Start" : i >= n - 1 ? "Restart" : "Next →"}</button>
          <span className="tour-hint">Arrow keys work too</span>
        </div>
        <div className="tour-bar" role="progressbar" aria-label="Tour progress" aria-valuemin={0} aria-valuemax={n} aria-valuenow={Math.max(0, i + 1)}><i style={{ width: `${((i + 1) / n) * 100}%` }} /></div>
      </div>
    </div>
  );
}
