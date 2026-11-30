import type { Project } from "../../portfolio";
import { caseStudyPath } from "../../projectNavigation";
import { Arrow } from "../Arrow";
import { ProjectVisual } from "./ProjectVisual";

/** True when a project's live URL is the site the visitor is already on. */
function isCurrentSite(url: string) {
  try {
    return new URL(url).host === window.location.host;
  } catch {
    return false;
  }
}

/** The card's lead visual: a real screenshot when one exists, else the architecture. */
function CardVisual({ project }: { project: Project }) {
  const shot = project.caseStudy?.screenshots?.[0];
  if (project.presentation === "screenshots" && shot) {
    return (
      <figure className="project-visual project-shot">
        <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" />
        <figcaption>{shot.caption}</figcaption>
      </figure>
    );
  }
  return <ProjectVisual project={project} />;
}

export function ProjectCard({
  project,
  featured = false,
}: {
  project: Project;
  featured?: boolean;
}) {
  const titleId = `${project.id}-card-title`;
  const Title = featured ? "h3" : "h4";
  const accomplishments = project.accomplishments ?? project.details.outcomes;
  return (
    <li>
      <article className={featured ? "project-card project-feature" : "project-card"} aria-labelledby={titleId}>
        <div className="project-copy">
          <p className="project-meta">
            <span className="project-status">{project.statusLabel}</span>
            <span className="project-domain">{project.category}</span>
          </p>
          <Title id={titleId}>{project.title}</Title>
          <p className="project-summary">{project.preview.summary}</p>
          <ul className="project-accomplishments" aria-label={`${project.title} engineering accomplishments`}>
            {accomplishments.slice(0, featured ? 4 : 3).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="project-tech">
            <span>Built with</span> {project.preview.technologies.slice(0, 5).join(" · ")}
          </p>
          <div className="project-actions">
            <a className="action-primary" href={caseStudyPath(project)} aria-label={`Explore case study: ${project.title}`}>
              Explore case study <Arrow dir="right" />
            </a>
            {project.repositoryPrivate ? (
              <span className="project-link project-link-muted">Private repository</span>
            ) : (
            <a
              className="project-link"
              href={project.repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} GitHub repository (opens in a new tab)`}
            >
              GitHub <Arrow dir="out" />
            </a>
            )}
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
        {featured && <CardVisual project={project} />}
      </article>
    </li>
  );
}

export function ProjectIndex({ projects }: { projects: Project[] }) {
  const featured = projects.filter((project) => project.featured);
  const building = projects.filter((project) => !project.featured);

  return (
    <div className="project-index">
      <ul className="project-list project-list-featured" aria-label="Featured projects" data-reveal>
        {featured.map((project) => (
          <ProjectCard key={project.id} project={project} featured />
        ))}
      </ul>
      {building.length ? (
        <>
          <h3 className="project-group-title" data-reveal>
            Currently building
          </h3>
          <ul className="project-list project-list-building" aria-label="Projects in progress" data-reveal>
            {building.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
