import type { CSSProperties } from "react";

/**
 * One ordered flow, drawn as numbered stations joined by arrows. The steps are
 * a real ordered list, so the sequence reads as text; the numbers, rail and
 * arrowheads are CSS decoration. `horizontal` falls back to the vertical
 * layout on narrow screens.
 */
export function FlowChart({
  nodes,
  orientation = "horizontal",
  label,
}: {
  nodes: string[];
  orientation?: "horizontal" | "vertical";
  label?: string;
}) {
  return (
    <ol
      className={`flow-steps flow-steps-${orientation}`}
      aria-label={label}
      style={{ "--n": nodes.length } as CSSProperties}
    >
      {nodes.map((node, index) => (
        <li key={index} style={{ "--i": index } as CSSProperties}>
          <span className="flow-step-label">{node}</span>
        </li>
      ))}
    </ol>
  );
}
