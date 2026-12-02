import { Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { navigation } from "./portfolio";
import { useActiveSection, useScrollReveal, useTheme } from "./hooks";
import { useInitialHashScroll, useLegacyHashRedirect } from "./legacyHash";
import { SiteHeader, SiteFooter } from "./components/SiteChrome";
import {
  Hero,
  Projects,
  Experience,
  Skills,
  Credentials,
  Contact,
  PrintResume,
} from "./sections/PortfolioSections";
import { SkillDialog } from "./components/Dialogs";
import { CaseStudyPage, ProjectNotFound } from "./components/projects/CaseStudyPage";
import type { SkillSelection } from "./components/capabilities/SkillGroups";
import { legacyRedirect, routeFromLocation } from "./projectNavigation";

/** The interactive models load only on /projects/<slug>/explore, so overview pages stay light. */
const ExplorePage = lazy(() => import("./components/projects/explore/ExplorePage"));

/** Old `?project=` links and aliased slugs land on the canonical case study URL. */
function currentRoute() {
  const target = legacyRedirect(window.location.pathname, window.location.search);
  if (target) window.history.replaceState(null, "", target + window.location.hash);
  return routeFromLocation(window.location.pathname);
}

function HomePage() {
  const activeSection = useActiveSection(navigation.map((item) => item.id));
  const { preference, switchTheme } = useTheme();
  useScrollReveal();
  useLegacyHashRedirect();
  useInitialHashScroll();
  const [skill, setSkill] = useState<SkillSelection | null>(null);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip navigation
      </a>
      <SiteHeader activeSection={activeSection} theme={preference} onTheme={switchTheme} />
      <main id="main-content">
        <Hero />
        <Projects />
        <Experience />
        <Skills onOpen={setSkill} />
        <Credentials />
        <Contact />
      </main>
      <SiteFooter />
      <SkillDialog selection={skill} onClose={() => setSkill(null)} />
      <PrintResume />
    </>
  );
}

function CaseStudyShell({ children }: { children: ReactNode }) {
  const { preference, switchTheme } = useTheme();
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip navigation
      </a>
      <SiteHeader activeSection="projects" theme={preference} onTheme={switchTheme} homeHref="/" />
      <main id="main-content" className="case-main">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const sync = () => setRoute(currentRoute());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  if (route.kind === "project") {
    return (
      <CaseStudyShell>
        <CaseStudyPage key={route.project.slug} project={route.project} />
      </CaseStudyShell>
    );
  }
  if (route.kind === "explore") {
    return (
      <CaseStudyShell>
        <Suspense fallback={<p className="case-lead explore-loading" role="status">Loading the walkthrough…</p>}>
          <ExplorePage key={route.project.slug} project={route.project} />
        </Suspense>
      </CaseStudyShell>
    );
  }
  if (route.kind === "not-found") {
    return (
      <CaseStudyShell>
        <ProjectNotFound slug={route.slug} />
      </CaseStudyShell>
    );
  }
  return <HomePage />;
}
