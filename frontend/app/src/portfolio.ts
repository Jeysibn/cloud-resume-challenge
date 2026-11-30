import canonicalContent from "../../../content/portfolio.json";

export type ThemePreference = "light" | "dark";

export type ChatRole = "user" | "assistant";

export interface ChatSource {
  id: string;
  label: string;
  url: string;
}

export interface ChatMessage {
  role: ChatRole;
  content: string;
  sources?: ChatSource[];
  error?: boolean;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface ExperienceItem {
  role: string;
  organization: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
}

/**
 * One architecture view. A flow is either a linear sequence (`nodes`) or a
 * shared origin that branches into parallel paths (`lanes`), for systems
 * whose requests do not all travel one line.
 */
export interface ArchitectureFlowDef {
  label: string;
  /** Linear sequence. Used when `lanes` is absent. */
  nodes: string[];
  /** Shared starting point for branching flows, e.g. "Browser". */
  origin?: string;
  lanes?: Array<{ label: string; nodes: string[] }>;
  /** Text equivalent of the diagram for assistive technology. */
  description?: string;
  /** Stages a person triggers, so automated and manual steps stay distinct. */
  manual?: string[];
}

/** Revised engineering challenge, every claim backed by `evidence`. */
export interface EngineeringChallenge {
  title: string;
  problem: string;
  solution: string;
  decisions: string[];
  validation: string;
  lesson: string;
}

export interface CaseStudy {
  /** Short verdict on how much of the narrative the repository evidence supports. */
  verification: "verified" | "partially-verified" | "blocked";
  verificationNote?: string;
  requirements: string[];
  components: Array<{ name: string; responsibility: string }>;
  securityBoundaries: string[];
  challenge: EngineeringChallenge;
  validation: string[];
  limitations: string[];
  planned: string[];
  screenshots?: Array<{ src: string; alt: string; caption: string; width: number; height: number }>;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  status: string;
  statusLabel: string;
  repositoryUrl: string;
  /** The repository is not public; hide links that would 404 for readers. */
  repositoryPrivate?: boolean;
  liveUrl?: string;
  /** Presentation: larger card with an architecture panel. */
  featured?: boolean;
  /** Which visual the card and case study lead with. */
  presentation?: "architecture" | "screenshots" | "workflow";
  /** Engineering accomplishments shown on the card, outcome first. */
  accomplishments?: string[];
  caseStudy?: CaseStudy;
  /** Short claims shown on the card, each backed by the case study. */
  proof?: Array<{ label: string; detail: string }>;
  /** One real problem hit while building the project, and how it was solved. */
  challenge?: { problem: string; fix: string; lesson?: string };
  /** Deep links into the repository that back the claims. */
  evidence?: Array<{ label: string; detail: string; url: string }>;
  preview: {
    summary: string;
    primaryOutcome: string;
    flow: {
      label: string;
      nodes: string[];
      accessible: string;
    };
    technologies: string[];
  };
  details: {
    summary: string;
    purpose: string;
    outcomes: string[];
    highlights: string[];
    technologies: string[];
    architectureFlows: ArchitectureFlowDef[];
  };
  architecture: {
    diagrams: Array<{
      id: string;
      title: string;
      svg: string;
      description: string;
      summary: string[];
    }>;
  };
}

export interface Certification {
  name: string;
  issuer?: string;
  status: "earned" | "in-progress";
  referenceUrl?: string;
}

export const navigation = canonicalContent.navigation;
export const skillGroups = canonicalContent.skills as SkillGroup[];
export const experience = canonicalContent.experience as ExperienceItem[];
export const projects = canonicalContent.projects as Project[];
export const certifications = canonicalContent.certifications as Certification[];
export const education = canonicalContent.education;
export const currentLearning = canonicalContent.current_learning as string[];
export const profile = canonicalContent.profile;
export const career = canonicalContent.career;
export const professionalSummary = canonicalContent.career.professional_summary;
export const portfolioUrl = canonicalContent.profile.portfolio;
