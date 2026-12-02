import type { ComponentType } from "react";
import type { LayoutPair } from "./geometry";
import type { TraceStep } from "./trace";
import AwsScene from "./aws";
import { awsAllSteps, awsRuntime } from "./aws.data";
import HomelabScene from "./homelab";
import { homelabTopology, requestSteps } from "./homelab.data";
import MonikeyScene from "./monikey";
import { releaseLayouts, releaseSteps } from "./monikey.data";
import NocScene from "./noc";
import { nocLayouts, nocSteps } from "./noc.data";

export interface ExploreDef {
  /** Free-explore mode: the full interactive model. */
  Scene: ComponentType;
  /** Guided tour: one diagram, one ordered walk-through. */
  tour: { layouts: LayoutPair; steps: TraceStep[]; label: string; intro: string };
}

/** Keyed by project id. A project opts in with `"explorable": true` in content/portfolio.json. */
export const exploreRegistry: Record<string, ExploreDef> = {
  "aws-cloud-resume-challenge": {
    Scene: AwsScene,
    tour: { layouts: awsRuntime, steps: awsAllSteps, label: "AWS runtime", intro: "Follow one visit: first the page loads, then the visit is registered on a separate path." },
  },
  "homelab-gitops": {
    Scene: HomelabScene,
    tour: { layouts: homelabTopology, steps: requestSteps, label: "Homelab network", intro: "Follow one request from a laptop on the LAN to a workload on the single k3s node." },
  },
  monikey: {
    Scene: MonikeyScene,
    tour: { layouts: releaseLayouts, steps: releaseSteps, label: "MoniKey release", intro: "Follow a commit until the exact image that passed CI is running in the cluster." },
  },
  "noc-report": {
    Scene: NocScene,
    tour: { layouts: nocLayouts, steps: nocSteps, label: "NOC report pipeline", intro: "Follow evidence from a frozen snapshot to a finished report. Sample data only." },
  },
};
