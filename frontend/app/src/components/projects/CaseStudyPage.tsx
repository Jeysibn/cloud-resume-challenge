import { useEffect, useRef, type ReactNode } from "react";
import type { Project } from "../../portfolio";
import { profile, projects } from "../../portfolio";
import { caseStudyPath } from "../../projectNavigation";
import { Arrow } from "../Arrow";
import { darkVariant } from "./diagramAssets";
import { ProjectVisual } from "./ProjectVisual";

const VERIFICATION_LABEL = {
  verified: "Claims verified against the repository",
  "partially-verified": "Partially verified against the repository",
  blocked: "Source repository not publicly accessible",
} as const;

function caseStudyTitle(project: Project) {
  return `${project.title} — Case study | ${profile.name}`;
}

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

function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children} <Arrow dir="out" />
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

function Screenshots({ project }: { project: Project }) {
  const shots = project.caseStudy?.screenshots ?? [];
  if (!shots.length) return null;
  return (
    <div className="case-shots">
      {shots.map((shot) => (
        <figure key={shot.src} className="case-shot">
          <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" />
          <figcaption>{shot.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function Diagrams({ project }: { project: Project }) {
  return (
    <>
      {project.architecture.diagrams.map((diagram) => (
        <figure className="architecture-figure case-diagram" key={diagram.id}>
          <figcaption>
            <h4>{diagram.title}</h4>
            <p>{diagram.description}</p>
          </figcaption>
          <div
            className="architecture-diagram-frame"
            tabIndex={0}
            role="region"
            aria-label={`${diagram.title} diagram; scroll horizontally on smaller screens`}
          >
            {/* Both themes ship; CSS shows the one matching the site toggle. */}
            <img className="diagram-light" src={diagram.svg} alt="" aria-hidden="true" loading="lazy" />
            <img className="diagram-dark" src={darkVariant(diagram.svg)} alt="" aria-hidden="true" loading="lazy" />
          </div>
          <details className="architecture-summary">
            <summary>Read diagram as text</summary>
            <ul>{diagram.summary.map((item) => <li key={item}>{item}</li>)}</ul>
          </details>
        </figure>
      ))}
    </>
  );
}

function CaseSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="case-section" aria-labelledby={`case-${id}`}>
      <h2 id={`case-${id}`}>{title}</h2>
      {children}
    </section>
  );
}

export function CaseStudyPage({ project }: { project: Project }) {
  const heading = usePageEntry(caseStudyTitle(project));
  const study = project.caseStudy;
  const others = projects.filter((item) => item.slug !== project.slug);
  const challenge = study?.challenge;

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
          <span className="project-status">{project.status}</span>
          <span className="project-domain">{project.category}</span>
        </p>
        <h1 id="case-title" ref={heading} tabIndex={-1}>{project.title}</h1>
        <p className="case-lead">{project.details.summary}</p>
        <div className="project-actions">
          {project.repositoryPrivate ? (
            <span className="project-link project-link-muted">Private repository</span>
          ) : (
            <ExternalLink className="action-primary" href={project.repositoryUrl}>Source repository</ExternalLink>
          )}
          {project.liveUrl ? <ExternalLink className="project-link" href={project.liveUrl}>Live site</ExternalLink> : null}
        </div>
        {study ? (
          <p className={`case-verification is-${study.verification}`}>
            {VERIFICATION_LABEL[study.verification]}
            {study.verificationNote ? `. ${study.verificationNote}` : ""}
          </p>
        ) : null}
      </header>

      <section className="case-showcase" aria-label={`${project.title} visual overview`}>
        {project.presentation === "screenshots" ? <Screenshots project={project} /> : null}
        <ProjectVisual project={project} orientation="vertical" />
      </section>

      <CaseSection id="overview" title="Engineering overview">
        <p>{project.details.purpose}</p>
        <div className="case-columns">
          {study?.requirements.length ? (
            <div>
              <h3>Requirements and constraints</h3>
              <ul>{study.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ) : null}
          <div>
            <h3>Accomplishments</h3>
            <ul>{(project.accomplishments ?? project.details.outcomes).map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
        <h3>Technology stack</h3>
        <ul className="project-toolkit" aria-label="Technology stack">
          {project.details.technologies.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </CaseSection>

      <CaseSection id="architecture" title="System architecture">
        {study?.components.length ? (
          <dl className="case-components">
            {study.components.map((item) => (
              <div key={item.name}>
                <dt>{item.name}</dt>
                <dd>{item.responsibility}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {study?.securityBoundaries.length ? (
          <>
            <h3>Security boundaries</h3>
            <ul>{study.securityBoundaries.map((item) => <li key={item}>{item}</li>)}</ul>
          </>
        ) : null}
        <h3>Diagrams</h3>
        <Diagrams project={project} />
      </CaseSection>

      {challenge ? (
        <CaseSection id="challenge" title="Engineering challenge">
          <h3 className="case-challenge-title">{challenge.title}</h3>
          <p className="case-lead">{challenge.problem}</p>
          <h3>Technical solution</h3>
          <p>{challenge.solution}</p>
          <h3>Engineering decisions</h3>
          <ul>{challenge.decisions.map((item) => <li key={item}>{item}</li>)}</ul>
          <h3>Validation and outcome</h3>
          <p>{challenge.validation}</p>
          <h3>Lessons learned</h3>
          <p>{challenge.lesson}</p>
        </CaseSection>
      ) : null}

      {study?.validation.length ? (
        <CaseSection id="validation" title="Validation and results">
          <ul>{study.validation.map((item) => <li key={item}>{item}</li>)}</ul>
        </CaseSection>
      ) : null}

      {project.evidence?.length ? (
        <CaseSection id="evidence" title="Implementation evidence">
          <ul className="case-evidence">
            {project.evidence.map((item) => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  <span>{item.label} <Arrow dir="out" /></span>
                  <span className="project-evidence-detail">{item.detail}</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </CaseSection>
      ) : null}

      {study ? (
        <CaseSection id="next" title="Limitations and future improvements">
          <div className="case-columns">
            <div>
              <h3>Current limitations</h3>
              <ul>{study.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            {study.planned.length ? (
              <div>
                <h3>Planned, not implemented</h3>
                <ul>{study.planned.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ) : null}
          </div>
        </CaseSection>
      ) : null}

      <nav className="case-nav" aria-label="More case studies">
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
  return (
    <article className="case-study case-not-found" aria-labelledby="case-title">
      <p className="project-status">404 · Project not found</p>
      <h1 id="case-title" ref={heading} tabIndex={-1}>No case study at “{slug}”</h1>
      <p className="case-lead">The link may be out of date. These case studies are published:</p>
      <ul className="case-not-found-list">
        {projects.map((item) => (
          <li key={item.slug}><a href={caseStudyPath(item)}>{item.title}</a></li>
        ))}
      </ul>
      <a className="action-primary" href="/#projects"><Arrow dir="left" /> Back to projects</a>
    </article>
  );
}
