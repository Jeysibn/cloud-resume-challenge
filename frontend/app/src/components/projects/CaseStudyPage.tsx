import { useEffect, useRef, type ReactNode } from "react";
import type { Project } from "../../portfolio";
import { profile, projects } from "../../portfolio";
import { caseStudyPath, explorePath } from "../../projectNavigation";
import { Arrow } from "../Arrow";
import { ProjectVisual } from "./ProjectVisual";

/** Title and focus follow the page, so screen readers announce where they landed. */
function usePageEntry(title: string) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = title;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [title]);
  return heading;
}

/** Keeps search engines from indexing a not-found state while it is shown. */
function useNoIndex() {
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previous = meta?.getAttribute("content") ?? null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.append(meta);
    }
    meta.setAttribute("content", "noindex");
    return () => {
      if (previous === null) meta.remove();
      else meta.setAttribute("content", previous);
    };
  }, []);
}

function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children} <Arrow dir="out" />
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * A one-screen overview of a project. Full documentation lives in the
 * project's repository; this page only summarises and links to it.
 */
export function CaseStudyPage({ project }: { project: Project }) {
  const heading = usePageEntry(`${project.title} | ${profile.name}`);
  const study = project.caseStudy;
  const others = projects.filter((item) => item.slug !== project.slug);
  const shots = study?.screenshots ?? [];

  return (
    <article className="case-study" aria-labelledby="case-title">
      <header className="case-intro">
        <nav aria-label="Breadcrumb" className="case-breadcrumb">
          <ol>
            <li><a href="/#projects">Projects</a></li>
            <li aria-current="page">{project.shortTitle}</li>
          </ol>
        </nav>
        <p className="project-meta">
          <span className="project-status">{project.statusLabel}</span>
          <span className="project-domain">{project.category}</span>
        </p>
        <h1 id="case-title" ref={heading} tabIndex={-1}>{project.title}</h1>
        <p className="case-lead">{project.preview.summary}</p>
        <div className="project-actions">
          {project.repositoryPrivate ? (
            <span className="project-link project-link-muted">Private repository</span>
          ) : (
            <ExternalLink className="action-primary" href={project.repositoryUrl}>Full documentation on GitHub</ExternalLink>
          )}
          {project.liveUrl ? <ExternalLink className="project-link" href={project.liveUrl}>Live site</ExternalLink> : null}
        </div>
        {study?.verificationNote ? <p className="case-verification">{study.verificationNote}</p> : null}
      </header>

      <section className="case-showcase" aria-label={`${project.title} architecture`}>
        <ProjectVisual
          project={project}
          action={project.explorable ? (
            <a className="explore-btn" href={explorePath(project)}>
              Explore how it works <Arrow dir="right" />
            </a>
          ) : undefined}
        />
      </section>

      {shots.length ? (
        <div className="case-shots">
          {shots.map((shot) => (
            <figure key={shot.src} className="case-shot">
              <a href={shot.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size screenshot in a new tab — ${shot.alt}`}>
                <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" />
              </a>
              <figcaption>{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}

      <div className="case-summary">
        <section aria-labelledby="case-highlights">
          <h2 id="case-highlights">Highlights</h2>
          <ul>{(project.accomplishments ?? project.details.outcomes).map((item) => <li key={item}>{item}</li>)}</ul>
          <p className="project-tech">
            <span>Built with</span> {project.details.technologies.join(" · ")}
          </p>
        </section>
        {study?.challenge ? (
          <section aria-labelledby="case-challenge">
            <h2 id="case-challenge">Engineering challenge</h2>
            <h3>{study.challenge.title}</h3>
            <p>{study.challenge.problem}</p>
            <p>{study.challenge.solution}</p>
          </section>
        ) : null}
      </div>

      <nav className="case-nav" aria-label="More projects">
        <a className="project-link" href="/#projects"><Arrow dir="left" /> All projects</a>
        <ul>
          {others.map((item) => (
            <li key={item.slug}>
              <a href={caseStudyPath(item)}>
                <span className="project-status">{item.statusLabel}</span>
                <span>{item.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}

export function ProjectNotFound({ slug }: { slug: string }) {
  const heading = usePageEntry(`Project not found | ${profile.name}`);
  useNoIndex();
  return (
    <article className="case-study case-not-found" aria-labelledby="case-title">
      <p className="project-status">404 · Project not found</p>
      <h1 id="case-title" ref={heading} tabIndex={-1}>No project at “{slug}”</h1>
      <p className="case-lead">The link may be out of date. These projects are published:</p>
      <ul className="case-not-found-list">
        {projects.map((item) => (
          <li key={item.slug}><a href={caseStudyPath(item)}>{item.title}</a></li>
        ))}
      </ul>
      <a className="action-primary" href="/#projects"><Arrow dir="left" /> Back to projects</a>
    </article>
  );
}
