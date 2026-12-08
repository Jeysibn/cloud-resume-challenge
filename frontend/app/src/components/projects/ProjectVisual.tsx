import { type ReactNode, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Project } from "../../portfolio";
import { Arrow } from "../Arrow";
import { darkVariant, diagramSize } from "./diagramAssets";

/**
 * The project's draw.io architecture diagrams (diagrams/*.drawio, exported by
 * diagrams/export.sh), one at a time behind tabs (WAI-ARIA tabs pattern).
 * Both theme variants ship; CSS shows the one matching the site theme.
 */
/** `action` renders in the toolbar row beside the diagram tabs (e.g. the explore link). */
export function ProjectVisual({ project, action }: { project: Project; action?: ReactNode }) {
  const diagrams = project.architecture.diagrams;
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();
  if (!diagrams.length) return null;

  const select = (index: number) => {
    setActive(index);
    tabs.current[index]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const last = diagrams.length - 1;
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

  const diagram = diagrams[active];
  const size = diagramSize(diagram.svg);
  const multiple = diagrams.length > 1;
  return (
    <div className="project-visual">
      {(multiple || action) && (
      <div className="project-visual-bar">
      {multiple && (
        <div className="project-visual-tabs" role="tablist" aria-label={`${project.title} architecture`}>
          {diagrams.map((item, index) => (
            <button
              key={item.id}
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
              {item.title}
            </button>
          ))}
        </div>
      )}
      {action}
      </div>
      )}
      <div
        className="project-visual-panel"
        id={`${baseId}-panel`}
        role={multiple ? "tabpanel" : undefined}
        aria-labelledby={multiple ? `${baseId}-tab-${active}` : undefined}
      >
        <figure className="project-diagram">
          <img className="project-diagram-image diagram-light" src={diagram.svg} alt={diagram.description} width={size.width} height={size.height} loading="lazy" decoding="async" />
          <img className="project-diagram-image diagram-dark" src={darkVariant(diagram.svg)} alt={diagram.description} width={size.width} height={size.height} loading="lazy" decoding="async" />
          <figcaption>{multiple ? diagram.description : `${diagram.title}. ${diagram.description}`}</figcaption>
          {/* One link per theme; CSS shows the one matching the diagram on screen. */}
          <a className="project-diagram-open diagram-light" href={diagram.svg} target="_blank" rel="noopener noreferrer">
            Open full-size diagram <Arrow dir="out" />
            <span className="visually-hidden">: {diagram.title} (opens in a new tab)</span>
          </a>
          <a className="project-diagram-open diagram-dark" href={darkVariant(diagram.svg)} target="_blank" rel="noopener noreferrer">
            Open full-size diagram <Arrow dir="out" />
            <span className="visually-hidden">: {diagram.title} (opens in a new tab)</span>
          </a>
        </figure>
      </div>
    </div>
  );
}
