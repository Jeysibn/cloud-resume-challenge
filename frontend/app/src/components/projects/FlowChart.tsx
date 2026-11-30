import type { CSSProperties } from "react";

/**
 * One ordered flow, drawn as numbered stations joined by arrows. The steps are
 * a real ordered list, so the sequence reads as text; the numbers, rail and
 * arrowheads are CSS decoration. `horizontal` falls back to the vertical
 * layout on narrow screens. Steps named in `manual` are tagged so manually
 * triggered stages are not mistaken for automation.
 */
export function FlowChart({
  nodes,
  orientation = "horizontal",
  label,
  manual = [],
}: {
  nodes: string[];
  orientation?: "horizontal" | "vertical";
  label?: string;
  manual?: string[];
}) {
  return (
    <ol
      className={`flow-steps flow-steps-${orientation}`}
      aria-label={label}
      style={{ "--n": nodes.length } as CSSProperties}
    >
      {nodes.map((node, index) => {
        const isManual = manual.includes(node);
        return (
          <li key={index} style={{ "--i": index } as CSSProperties} className={isManual ? "is-manual" : undefined}>
            <span className="flow-step-label">
              <span>
                {node}
                {isManual ? <span className="flow-step-tag"> Manual step</span> : null}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
