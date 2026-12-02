import { memo, useId } from "react";
import { pathD, pointAt, routeEdge, type Layout, type Pt } from "./geometry";
import type { TraceStep, TraceView } from "./trace";

interface Props {
  layout: Layout;
  steps: TraceStep[];
  view: TraceView;
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** Nodes to draw faded (e.g. the other lane). */
  dim?: string[];
  failedNode?: string | null;
  label: string;
}

const Static = memo(function Static({ layout, dim = [], marker }: { layout: Layout; dim?: string[]; marker: string }) {
  return (
    <>
      {layout.groups?.map((g) => (
        <g key={g.id} className={`dg-group dg-${g.tone ?? "solid"}`}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} />
          <text x={g.labelAnchor === "end" ? g.x + g.w - 14 : g.x + 14} y={g.y + 22} textAnchor={g.labelAnchor ?? "start"}>{g.label}</text>
        </g>
      ))}
      {layout.edges.map((e) => (
        <path key={e.id} d={pathD(routeEdge(layout, e))} className={`dg-edge${e.dashed ? " is-dashed" : ""}${dim.includes(e.to) ? " is-dim" : ""}`} markerEnd={`url(#${marker}-e)`} />
      ))}
      {layout.notes?.map((n, i) => (
        <text key={i} x={n.x} y={n.y} textAnchor={n.anchor ?? "start"} className={`dg-note ${n.cls ?? ""}`}>{n.text}</text>
      ))}
    </>
  );
});

function Diagram({ layout, steps, view, selected, onSelect, dim = [], failedNode, label }: Props) {
  const [w, h] = layout.viewBox;
  const marker = `ah${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const done = new Set<string>();
  const doneEdges = new Set<string>();
  steps.forEach((s, i) => {
    if (i < view.index || (i === view.index && view.local > 0.98)) {
      done.add(s.node);
      if (s.edge) doneEdges.add(s.edge);
    }
  });
  const cur = view.index >= 0 ? steps[view.index] : undefined;
  const curEdge = cur?.edge ? layout.edges.find((e) => e.id === cur.edge) : undefined;
  const curPts: Pt[] = curEdge ? routeEdge(layout, curEdge) : [];
  const packet = curPts.length && view.local < 0.995 ? pointAt(curPts, view.local) : null;
  const activeNode = cur && view.local > 0.5 ? cur.node : null;

  return (
    <svg className="dg" viewBox={`0 0 ${w} ${h}`} role="group" aria-label={label}>
      <defs>
        <marker id={`${marker}-e`} viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path className="dg-arrow" d="M0 1 L10 5 L0 9 z" /></marker>
        <marker id={`${marker}-l`} viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto"><path className="dg-arrow-lit" d="M0 1 L10 5 L0 9 z" /></marker>
      </defs>
      <Static layout={layout} dim={dim} marker={marker} />
      {layout.edges.map((e) => {
        const isCur = cur?.edge === e.id;
        const full = doneEdges.has(e.id);
        if (!full && !isCur) return null;
        return (
          <g key={`lit-${e.id}`}>
            <path d={pathD(routeEdge(layout, e))} fill="none" pathLength={1} className={isCur && !full ? "dg-lit is-live" : "dg-lit"} strokeDasharray={1} strokeDashoffset={full ? 0 : 1 - view.local} />
            <path d={pathD(routeEdge(layout, e))} fill="none" pathLength={1} className="dg-lit-core" strokeDasharray={1} strokeDashoffset={full ? 0 : 1 - view.local} markerEnd={full || view.local > 0.985 ? `url(#${marker}-l)` : undefined} />
          </g>
        );
      })}
      {layout.edges.filter((e) => e.label).map((e) => {
        const pts = routeEdge(layout, e);
        const at = e.labelAt ?? pointAt(pts, 0.5);
        return <text key={`l-${e.id}`} x={at.x} y={at.y - 6} textAnchor="middle" className="dg-edge-label">{e.label}</text>;
      })}
      {layout.nodes.map((n) => {
        const state = failedNode === n.id ? "is-failed" : activeNode === n.id ? "is-active" : done.has(n.id) ? "is-done" : "";
        const faded = dim.includes(n.id) ? " is-dim" : "";
        const sel = selected === n.id ? " is-selected" : "";
        const lines = (n.sub ?? "").split("\n");
        const cx = n.x + n.w / 2;
        const narrowText = n.w < 130;
        return (
          <g
            key={n.id}
            data-node={n.id}
            className={`dg-node k-${n.kind ?? "compute"} ${state}${faded}${sel}`}
            role={onSelect ? "button" : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-pressed={onSelect ? selected === n.id : undefined}
            aria-label={onSelect ? `${n.label}${n.sub ? ", " + n.sub.replace("\n", " ") : ""}` : undefined}
            onClick={onSelect ? () => onSelect(n.id) : undefined}
            onKeyDown={onSelect ? (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onSelect(n.id); } } : undefined}
          >
            <rect x={n.x} y={n.y} width={n.w} height={n.h} />
            <text x={cx} y={n.y + (lines[0] ? n.h / 2 - 3 : n.h / 2 + 5)} textAnchor="middle" className={`dg-label${narrowText ? " is-small" : ""}`}>{n.label}</text>
            {lines[0] && lines.map((l, i) => (
              <text key={i} x={cx} y={n.y + n.h / 2 + 14 + i * 13} textAnchor="middle" className="dg-sub">{l}</text>
            ))}
          </g>
        );
      })}
      {packet && <circle cx={packet.x} cy={packet.y} r={6.5} className="dg-packet" />}
    </svg>
  );
}

/** Reads the diagram's visual language: direction, shaded stores, and any scene-specific note. */
export function Legend({ layout, extra }: { layout: Layout; extra?: string }) {
  const stores = layout.nodes.some((n) => n.kind === "store");
  return (
    <p className="dg-legend">
      <span>Arrows show the direction of the flow.</span>
      {stores && <span><i className="lg-store" aria-hidden />Shaded = stores data.</span>}
      {extra && <span>{extra}</span>}
    </p>
  );
}

export default memo(Diagram);
