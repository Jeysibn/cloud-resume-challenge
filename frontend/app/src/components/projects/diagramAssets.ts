/**
 * Each architecture diagram is exported twice by diagrams/export.sh:
 * `runtime.svg` (light) and `runtime-dark.svg`. This maps one to the other.
 */
export function darkVariant(svg: string) {
  return svg.replace(/\.svg$/, "-dark.svg");
}

/**
 * Intrinsic size of each exported diagram (both variants share it), so the
 * page reserves the right space before the lazy image arrives. Checked against
 * the files by architectureAssets.test.ts.
 */
export const diagramSizes: Record<string, { width: number; height: number }> = {
  "/architecture/homelab/gitops.svg": { width: 1594, height: 821 },
  "/architecture/homelab/system.svg": { width: 1595, height: 906 },
  "/architecture/monikey/application.svg": { width: 1595, height: 816 },
  "/architecture/monikey/database.svg": { width: 1594, height: 836 },
  "/architecture/monikey/gitops.svg": { width: 1594, height: 796 },
  "/architecture/noc-operations-hub/overview.svg": { width: 1570, height: 785 },
  "/architecture/noc-operations-hub/intake.svg": { width: 1570, height: 785 },
  "/architecture/noc-operations-hub/knowledge.svg": { width: 1570, height: 785 },
  "/architecture/noc-operations-hub/reports.svg": { width: 1570, height: 785 },
  "/architecture/noc-operations-hub/automation.svg": { width: 1570, height: 785 },
  "/architecture/noc-operations-hub/runtime.svg": { width: 1570, height: 785 },
  "/architecture/portfolio/delivery.svg": { width: 1594, height: 796 },
  "/architecture/portfolio/runtime.svg": { width: 1594, height: 886 },
};

/** Fallback for a diagram missing from the table: the typical draw.io export ratio. */
export function diagramSize(svg: string) {
  return diagramSizes[svg] ?? { width: 1594, height: 840 };
}
