import { useState } from "react";
import Diagram, { Legend } from "./Diagram";
import type { Layout, LayoutPair } from "./geometry";
import { useTrace, scrubPos, viewAt, type TraceStep, type TraceView } from "./trace";
import { useNarrow, useReducedMotion } from "./hooks";

interface Props {
  layouts: LayoutPair;
  steps: TraceStep[];
  label: string;
  dim?: string[];
  /** Step index where the workflow stops when `failAt` is true. */
  haltAt?: number | null;
  failMessage?: string;
  /** Click-to-inspect text per node id. */
  details?: Record<string, string>;
  /** Companion visuals (tiles, pages) that follow the trace state. */
  children?: (view: TraceView, blocked: boolean) => React.ReactNode;
  /** When set the diagram is driven by scroll, not by buttons. */
  scrub?: number;
  hideControls?: boolean;
  /** Scene-specific note shown directly under the diagram. */
  legend?: string;
}

export default function TracedDiagram({ layouts, steps, label, dim, haltAt = null, failMessage, details, scrub, hideControls, legend, children }: Props) {
  const reduced = useReducedMotion();
  const narrow = useNarrow();
  const t = useTrace(steps.length, reduced, haltAt);
  const [selected, setSelected] = useState<string | null>(null);
  const layout: Layout = narrow ? layouts.narrow : layouts.wide;
  const view = scrub === undefined ? t.view : viewAt(scrubPos(scrub, steps.length));
  const step = view.index >= 0 ? steps[view.index] : null;
  const blocked = haltAt !== null && view.index >= haltAt && view.local > 0.99 && scrub === undefined;
  const sel = selected ? layout.nodes.find((n) => n.id === selected) : null;

  return (
    <div className="traced">
      {!hideControls && (
        <div className="traced-bar">
          <span className="ctl-label">Playback</span>
          <button type="button" className="btn btn-primary" onClick={() => { setSelected(null); t.play(); }} aria-label={reduced ? "Next step" : t.playing ? "Pause" : t.finished ? "Replay" : "Play"}>
            {reduced ? "Next step" : t.playing ? "Pause" : t.finished || blocked ? "Replay" : "Play"}
          </button>
          {!reduced && <button type="button" className="btn" onClick={() => { setSelected(null); t.next(); }}>Step</button>}
          <button type="button" className="btn" onClick={() => { t.reset(); setSelected(null); }}>Reset</button>
          <span className="traced-note">Simulated in your browser · nothing is sent</span>
        </div>
      )}
      <div className="traced-stage">
        <Diagram layout={layout} steps={steps} view={view} dim={dim} label={label}
          selected={selected} onSelect={details ? (id) => setSelected((s) => (s === id ? null : id)) : undefined}
          failedNode={blocked ? steps[haltAt ?? 0]?.node : null} />
        <Legend layout={layout} extra={legend} />
      </div>
      <div className="traced-side">
      <div className="readout" aria-live="polite">
        {blocked && failMessage ? (
          <><strong className="is-fail">Stopped</strong><p>{failMessage}</p></>
        ) : sel && details?.[sel.id] ? (
          <><strong>{sel.label}</strong><p>{details[sel.id]}</p></>
        ) : step ? (
          <><strong><span className="readout-n">{String(view.index + 1).padStart(2, "0")}</span>{step.title}</strong><p>{step.text}</p></>
        ) : (
          <><strong>Ready</strong><p>{scrub === undefined ? "Press play, pick a step, or select a component to inspect it." : "Keep scrolling to follow the request."}</p></>
        )}
      </div>
      {!hideControls && (
        <ol className="rail" aria-label="Steps">
          {steps.map((s, i) => {
            return (
              <li key={s.title + i}>
                <button type="button" aria-current={i === view.index ? "step" : undefined} data-done={i < view.index || undefined} onClick={() => { setSelected(null); t.goto(i); }}>
                  <span>{String(i + 1).padStart(2, "0")}</span>{s.title}
                </button>
              </li>
            );
          })}
        </ol>
      )}
      </div>
      {children?.(view, blocked)}
    </div>
  );
}
