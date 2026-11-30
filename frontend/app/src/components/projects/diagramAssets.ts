/**
 * Each architecture diagram is exported twice by diagrams/export.sh:
 * `runtime.svg` (light) and `runtime-dark.svg`. This maps one to the other.
 */
export function darkVariant(svg: string) {
  return svg.replace(/\.svg$/, "-dark.svg");
}
