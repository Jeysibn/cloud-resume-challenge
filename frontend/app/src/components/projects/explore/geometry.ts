export type Side = "l" | "r" | "t" | "b";
export interface Pt { x: number; y: number }

export interface NodeDef {
  id: string;
  label: string;
  sub?: string;
  x: number; y: number; w: number; h: number;
  detail?: string;
  /** Visual role, drives stroke style. */
  kind?: "user" | "edge" | "store" | "compute" | "gate" | "ghost";
}
export interface GroupDef { id: string; label: string; x: number; y: number; w: number; h: number; tone?: "solid" | "dashed" | "plain"; labelAnchor?: "start" | "end" }
export interface EdgeDef { id: string; from: string; to: string; fromSide?: Side; toSide?: Side; label?: string; labelAt?: Pt; dashed?: boolean }
export interface Layout {
  viewBox: [number, number];
  nodes: NodeDef[];
  groups?: GroupDef[];
  edges: EdgeDef[];
  notes?: Array<{ x: number; y: number; text: string; anchor?: "start" | "middle" | "end"; cls?: string }>;
}
export interface LayoutPair { wide: Layout; narrow: Layout }

function anchor(n: NodeDef, s: Side): Pt {
  switch (s) {
    case "l": return { x: n.x, y: n.y + n.h / 2 };
    case "r": return { x: n.x + n.w, y: n.y + n.h / 2 };
    case "t": return { x: n.x + n.w / 2, y: n.y };
    default: return { x: n.x + n.w / 2, y: n.y + n.h };
  }
}

function autoSide(a: NodeDef, b: NodeDef): [Side, Side] {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2);
  const dy = b.y + b.h / 2 - (a.y + a.h / 2);
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ["r", "l"] : ["l", "r"];
  return dy >= 0 ? ["b", "t"] : ["t", "b"];
}

const horizontal = (s: Side) => s === "l" || s === "r";

/** Orthogonal route between two nodes, as a polyline. */
export function routeEdge(layout: Layout, e: EdgeDef): Pt[] {
  const a = layout.nodes.find((n) => n.id === e.from);
  const b = layout.nodes.find((n) => n.id === e.to);
  if (!a || !b) return [];
  const [fs, ts] = e.fromSide && e.toSide ? [e.fromSide, e.toSide] : autoSide(a, b);
  const p0 = anchor(a, fs);
  const p1 = anchor(b, ts);
  const pts: Pt[] = [p0];
  if (horizontal(fs) && horizontal(ts)) {
    const mx = (p0.x + p1.x) / 2;
    if (p0.y !== p1.y) pts.push({ x: mx, y: p0.y }, { x: mx, y: p1.y });
  } else if (!horizontal(fs) && !horizontal(ts)) {
    const my = (p0.y + p1.y) / 2;
    if (p0.x !== p1.x) pts.push({ x: p0.x, y: my }, { x: p1.x, y: my });
  } else if (horizontal(fs)) {
    pts.push({ x: p1.x, y: p0.y });
  } else {
    pts.push({ x: p0.x, y: p1.y });
  }
  pts.push(p1);
  return pts;
}

export const pathD = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");

/** Point at fraction t (0..1) along a polyline, by arc length. */
export function pointAt(pts: Pt[], t: number): Pt {
  if (pts.length < 2) return pts[0] ?? { x: 0, y: 0 };
  const segs: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    segs.push(d);
    total += d;
  }
  let want = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (want <= segs[i] || i === segs.length - 1) {
      const f = segs[i] === 0 ? 0 : want / segs[i];
      return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * f, y: pts[i].y + (pts[i + 1].y - pts[i].y) * f };
    }
    want -= segs[i];
  }
  return pts[pts.length - 1];
}

export interface LinearItem { id: string; label: string; sub?: string; detail?: string; kind?: NodeDef["kind"] }

/**
 * Sequential pipeline. Wide: a snake of `perRow` nodes per row (rows alternate
 * direction so every hand-off is a short hop). Narrow: one column.
 */
export function linearLayouts(items: LinearItem[], perRow: number, groups?: (rows: number) => GroupDef[]): LayoutPair {
  const rows = Math.ceil(items.length / perRow);
  const W = 1000, nw = 148, nh = 84, rowGap = 74;
  const gap = (W - 40 - perRow * nw) / (perRow - 1);
  const wideNodes: NodeDef[] = items.map((it, i) => {
    const r = Math.floor(i / perRow);
    const c0 = i % perRow;
    const c = r % 2 === 0 ? c0 : perRow - 1 - c0;
    return { ...it, x: 20 + c * (nw + gap), y: 44 + r * (nh + rowGap), w: nw, h: nh };
  });
  const edges = (): EdgeDef[] => items.slice(1).map((it, i) => ({ id: `${items[i].id}>${it.id}`, from: items[i].id, to: it.id }));
  const nnw = 250, nnh = 70, ng = 40;
  const narrowNodes: NodeDef[] = items.map((it, i) => ({ ...it, x: 55, y: 20 + i * (nnh + ng), w: nnw, h: nnh }));
  return {
    wide: { viewBox: [W, 44 + rows * nh + (rows - 1) * rowGap + 30], nodes: wideNodes, edges: edges(), groups: groups?.(rows) },
    narrow: { viewBox: [360, 40 + items.length * (nnh + ng) - ng], nodes: narrowNodes, edges: edges() },
  };
}
