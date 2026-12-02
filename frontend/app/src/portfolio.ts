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

/** Short project overview. Detailed documentation stays in the repository. */
export interface CaseStudy {
  /** Shown only when readers cannot check the claims themselves. */
  verificationNote?: string;
  challenge: { title: string; problem: string; solution: string };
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
  /** Has an opt-in interactive page at /projects/<slug>/explore. */
  explorable?: boolean;
  /** Presentation: larger card with an architecture panel. */
  featured?: boolean;
  /** "screenshots" leads the card with a real UI capture instead of the diagram. */
  presentation?: "architecture" | "screenshots";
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
    architectureFlows: Array<{ label: string; nodes: string[] }>;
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
