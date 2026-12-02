import { linearLayouts, type LayoutPair } from "./geometry";
import type { TraceStep } from "./trace";

export const releaseLayouts: LayoutPair = linearLayouts([
  { id: "commit", label: "Commit", sub: "monikey repo" },
  { id: "ci", label: "GitHub Actions", sub: "Lint · tests\ncontainer builds" },
  { id: "ghcr", label: "GHCR", sub: "SHA-tagged images", kind: "store" },
  { id: "release", label: "Release workflow", sub: "Manual dispatch\nre-checks CI + tags", kind: "gate" },
  { id: "backup", label: "Database backup", sub: "Before promotion" },
  { id: "pr", label: "Pull request", sub: "Pins image SHAs\nGitOps CI checked" },
  { id: "argo", label: "Argo CD", sub: "Auto-sync · self-heal" },
  { id: "k3s", label: "k3s · monikey", sub: "Frontend + API\nPostgreSQL" },
], 3, () => [
  { id: "r1", label: "BUILD + PUBLISH · Jeysibn/monikey", x: 4, y: 10, w: 992, h: 132, tone: "dashed" },
  { id: "r2", label: "PROMOTE · Jeysibn/homelab-gitops", x: 4, y: 168, w: 992, h: 132, tone: "dashed" },
  // Label on the right: the hand-off from the PROMOTE row enters this row on the left.
  { id: "r3", label: "DEPLOY · homelab cluster", x: 4, y: 326, w: 992, h: 132, tone: "dashed", labelAnchor: "end" },
]);
export const releaseSteps: TraceStep[] = [
  { node: "commit", title: "Commit", text: "Application code is committed to the monikey repository." },
  { edge: "commit>ci", node: "ci", title: "CI", text: "GitHub Actions runs lint, tests and container builds on every push and pull request." },
  { edge: "ci>ghcr", node: "ghcr", title: "Publish images", text: "From main, CI publishes frontend and API images tagged with the full commit SHA. Publishing does not deploy anything." },
  { edge: "ghcr>release", node: "release", title: "Start a release", text: "A release is started by hand in the homelab-gitops repository. It re-checks the CI run and the image tags before promoting." },
  { edge: "release>backup", node: "backup", title: "Back up first", text: "The database is backed up before promotion." },
  { edge: "backup>pr", node: "pr", title: "Open a reviewed change", text: "A pull request changes the pinned image SHAs in the manifests. It has to pass GitOps CI." },
  { edge: "pr>argo", node: "argo", title: "Argo CD syncs", text: "Argo CD watches main and applies the merged change. Git, not CI, decides what runs." },
  { edge: "argo>k3s", node: "k3s", title: "Running the pinned image", text: "The frontend and API Deployments and the PostgreSQL StatefulSet run in the monikey namespace." },
];

