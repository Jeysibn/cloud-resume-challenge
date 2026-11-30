import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Project } from "../../portfolio";
import { ProjectDiagram } from "./ProjectDiagram";

/**
 * Every architecture view from the canonical content, one at a time behind
 * tabs (WAI-ARIA tabs pattern: arrow keys, Home and End move between tabs).
 */
export function ProjectVisual({
  project,
  orientation = "vertical",
}: {
  project: Project;
  orientation?: "horizontal" | "vertical";
}) {
  const flows = project.details.architectureFlows;
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();
  if (!flows.length) return null;

  const select = (index: number) => {
    setActive(index);
    tabs.current[index]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const last = flows.length - 1;
    const next =
      event.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : event.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (next === null) return;
    event.preventDefault();
    select(next);
  };

  const flow = flows[active];
  return (
    <div className={`project-visual project-visual-${orientation}`}>
      {flows.length > 1 && (
        <div className="project-visual-tabs" role="tablist" aria-label={`${project.title} architecture`}>
          {flows.map((item, index) => (
            <button
              key={item.label}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={index === active}
              aria-controls={`${baseId}-panel`}
              tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={onKeyDown}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
      <figure
        className="project-visual-panel"
        id={`${baseId}-panel`}
        role={flows.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={flows.length > 1 ? `${baseId}-tab-${active}` : undefined}
      >
        {flows.length === 1 && <figcaption>{flow.label}</figcaption>}
        <ProjectDiagram key={flow.label} flow={flow} orientation={orientation} />
      </figure>
    </div>
  );
}
