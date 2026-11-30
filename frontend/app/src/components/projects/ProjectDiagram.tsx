import type { ArchitectureFlowDef } from "../../portfolio";
import { FlowChart } from "./FlowChart";

/**
 * Draws one architecture view. Linear flows are a single ordered list; branching
 * flows show the shared origin once, then each parallel path as its own list,
 * so independent request paths are never drawn as one chain.
 */
export function ProjectDiagram({
  flow,
  orientation = "vertical",
}: {
  flow: ArchitectureFlowDef;
  orientation?: "horizontal" | "vertical";
}) {
  const description = flow.description ? <p className="diagram-description">{flow.description}</p> : null;
  if (!flow.lanes?.length) {
    return (
      <div className="project-diagram">
        <FlowChart nodes={flow.nodes} orientation={orientation} manual={flow.manual} label={flow.label} />
        {description}
      </div>
    );
  }
  return (
    <div className="project-diagram project-diagram-branching">
      {flow.origin ? (
        <p className="diagram-origin">
          <span>{flow.origin}</span>
        </p>
      ) : null}
      <div className="diagram-lanes" style={{ ["--lanes" as string]: flow.lanes.length }}>
        {flow.lanes.map((lane) => (
          <section className="diagram-lane" key={lane.label} aria-label={`${flow.origin ? `${flow.origin}: ` : ""}${lane.label}`}>
            <p className="diagram-lane-label">{lane.label}</p>
            <FlowChart nodes={lane.nodes} orientation="vertical" manual={flow.manual} />
          </section>
        ))}
      </div>
      {description}
    </div>
  );
}
