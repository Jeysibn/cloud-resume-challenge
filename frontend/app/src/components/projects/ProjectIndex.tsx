import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Project } from "../../portfolio";
import { Arrow } from "../Arrow";
import { FlowChart } from "./FlowChart";

/** True when a project's live URL is the site the visitor is already on. */
function isCurrentSite(url: string) {
  try {
    return new URL(url).host === window.location.host;
  } catch {
    return false;
  }
}

/**
 * Every architecture flow from the canonical content, one at a time behind
 * tabs (WAI-ARIA tabs pattern: arrow keys, Home and End move between tabs).
 */
function ProjectVisual({ project }: { project: Project }) {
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
    <div className="project-visual">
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
        <FlowChart key={flow.label} nodes={flow.nodes} orientation="vertical" />
      </figure>
    </div>
  );
}

function ProjectCard({
  project,
  onInspect,
  featured = false,
}: {
  project: Project;
  onInspect: (project: Project) => void;
  featured?: boolean;
}) {
  const titleId = `${project.id}-card-title`;
  const Title = featured ? "h3" : "h4";
  return (
    <li>
      <article className={featured ? "project-card project-feature" : "project-card"} aria-labelledby={titleId}>
        <div className="project-copy">
          <p className="project-status">{project.statusLabel}</p>
          <Title id={titleId}>{project.title}</Title>
          <p className="project-summary">{project.preview.summary}</p>
          {project.challenge ? (
            <p className="project-challenge">
              <span>Problem I hit</span> {project.challenge.problem}
            </p>
          ) : null}
          {featured && project.proof?.length ? (
            <dl className="project-proof-points">
              {project.proof.map((point) => (
                <div key={point.label}>
                  <dt>{point.label}</dt>
                  <dd>{point.detail}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <>
              <p className="project-proof">{project.preview.primaryOutcome}</p>
              <ul className="project-tech" aria-label={`${project.title} technologies`}>
                {project.preview.technologies.slice(0, 3).map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
            </>
          )}
          <div className="project-actions">
            <button
              className="action-primary"
              type="button"
              onClick={() => onInspect(project)}
              aria-label={`View project: ${project.title}`}
            >
              View project <Arrow dir="right" />
            </button>
            <a
              className="project-link"
              href={project.repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} GitHub repository (opens in a new tab)`}
            >
              GitHub <Arrow dir="out" />
            </a>
            {project.liveUrl && !isCurrentSite(project.liveUrl) ? (
              <a
                className="project-link"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live site (opens in a new tab)`}
              >
                Live site <Arrow dir="out" />
              </a>
            ) : null}
          </div>
        </div>
        {featured && <ProjectVisual project={project} />}
      </article>
    </li>
  );
}

export function ProjectIndex({
  projects,
  onInspect,
}: {
  projects: Project[];
  onInspect: (project: Project) => void;
}) {
  const featured = projects.filter((project) => project.featured);
  const building = projects.filter((project) => !project.featured);

  return (
    <div className="project-index">
      <ul className="project-list project-list-featured" aria-label="Featured projects" data-reveal>
        {featured.map((project) => (
          <ProjectCard key={project.id} project={project} onInspect={onInspect} featured />
        ))}
      </ul>
      <h3 className="project-group-title" data-reveal>
        Currently building
      </h3>
      <ul className="project-list project-list-building" aria-label="Projects in progress" data-reveal>
        {building.map((project) => (
          <ProjectCard key={project.id} project={project} onInspect={onInspect} />
        ))}
      </ul>
    </div>
  );
}
