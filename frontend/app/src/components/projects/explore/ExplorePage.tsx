import { useEffect, useRef, useState } from "react";
import type { Project } from "../../../portfolio";
import { profile } from "../../../portfolio";
import { Arrow } from "../../Arrow";
import { Segmented } from "./Segmented";
import Tour from "./Tour";
import { exploreRegistry } from "./registry";
import "./explore.css";

/**
 * The opt-in interactive page for a project: a guided tour first, free
 * exploration on request. The models run locally in the browser and make no
 * requests. (The site footer's visitor counter behaves as on every other page.)
 */
export default function ExplorePage({ project }: { project: Project }) {
  const def = exploreRegistry[project.id];
  const [mode, setMode] = useState<"tour" | "free">("tour");
  const heading = useRef<HTMLHeadingElement>(null);
  const title = `How ${project.shortTitle} works | ${profile.name}`;
  useEffect(() => {
    document.title = title;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [title]);
  if (!def) return null;
  const projectHref = `/projects/${project.slug}`;
  return (
    <article className="case-study explore" aria-labelledby="case-title">
      <header className="explore-head">
        <nav aria-label="Breadcrumb" className="case-breadcrumb">
          <ol>
            <li><a href="/#projects">Projects</a></li>
            <li><a href={projectHref}>{project.shortTitle}</a></li>
            <li aria-current="page">How it works</li>
          </ol>
        </nav>
        <div className="explore-titlebar">
          <h1 id="case-title" ref={heading} tabIndex={-1}>How {project.shortTitle} works</h1>
        </div>
        <p className="explore-sub">
          This illustrative model runs in your browser and sends nothing.
          <a className="project-link" href={projectHref}><Arrow dir="left" /> Back to the project</a>
        </p>
      </header>
      <section className="case-showcase explore-main" aria-label={`${project.title} walkthrough`}>
        <Segmented label="Mode" className="seg-mode" value={mode} onChange={setMode} options={[{ id: "tour", label: "Guided tour" }, { id: "free", label: "Free explore" }]} />
        {mode === "tour" ? <Tour tour={def.tour} /> : <def.Scene />}
      </section>
      <section className="tour-print" aria-label="Steps (print)">
        <p className="print-only">
          Printed from an interactive page. The live model is at jeysibn.dev{`/projects/${project.slug}/explore`}.
        </p>
        <h2>The flow, step by step</h2>
        <ol>
          {def.tour.steps.map((step, index) => (
            <li key={index}>
              <strong>{step.title}</strong>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
