import { useState } from "react";
import { initialCase, scenario, workflows, type AnalysisMode, type Workflow } from "./noc.workflows";
import TracedDiagram from "./TracedDiagram";
import { Segmented, Toggle } from "./Segmented";

export default function NocScene() {
  const [view, setView] = useState<Workflow>("upload");
  const [sample, setSample] = useState(initialCase);
  const { repeat, mode, match } = sample;
  const { layouts, steps, question } = scenario(view, sample);
  const toggle = (field: Exclude<keyof typeof sample, "mode">, label: string) => (
    <Toggle label={label} checked={sample[field]} onChange={value => setSample({ ...sample, [field]: value })} />
  );
  const details = Object.fromEntries(steps.map(step => [step.node, step.text]));

  return (
    <div className="scene">
      <div className="scene-modes">
        <Segmented label="Workflow" value={view} onChange={setView} options={[...workflows]} />
      </div>
      <p className="banner"><strong>{question}</strong> Change the sample below. Your choices carry across workflows.</p>
      <div className="scene-modes noc-options">
        {view === "upload" && toggle("repeat", "Upload the same file again")}
        {view === "history" && toggle("recurring", "Same timeout yesterday")}
        {view === "knowledge" && <>
          <Segmented<AnalysisMode> label="Analysis mode" value={mode} onChange={mode => setSample({ ...sample, mode })}
            options={[{ id: "local", label: "Local only" }, { id: "knowledge", label: "Knowledge first" }, { id: "ai", label: "AI-assisted" }]} />
          {mode === "knowledge" && toggle("match", "Matching knowledge entry")}
          {(mode === "ai" || (mode === "knowledge" && !match)) && toggle("unavailable", "Model unavailable")}
        </>}
        {view === "automation" && toggle("scheduled", "Use report schedule")}
        {(view === "period" || (view === "automation" && sample.scheduled)) &&
          <Segmented label="Report period" value={sample.monthly ? "month" : "week"}
            options={[{ id: "week", label: "Weekly" }, { id: "month", label: "Monthly" }]}
            onChange={period => setSample({ ...sample, monthly: period === "month" })} />}
        {(["shift", "risk", "period"].includes(view) || (view === "automation" && !sample.scheduled)) &&
          toggle("finalized", "Evening report finalized")}
        {(view === "risk" || view === "period") && toggle("gap", "Morning monitoring gap")}
        {view === "automation" && toggle("retry", "Repeat the trigger")}
        <button type="button" className="btn" onClick={() => setSample(initialCase)}>Reset sample</button>
      </div>
      <TracedDiagram key={view + JSON.stringify(sample)} layouts={layouts} steps={steps} details={details}
        label={"NOC Operations Hub · " + workflows.find(w => w.id === view)?.label}>
        {view === "upload" ? ({ index }) => (
          <div className="noc-co">
            <div className="noc-evidence">
              <div className="cluster-head"><strong>shift.json</strong><span>Upload {repeat ? 2 : 1}</span></div>
              <ul>
                <li>08:02 · Connection timeout</li>
                <li>08:03 · Retry started</li>
                <li>08:04 · Connection restored</li>
              </ul>
            </div>
            <div className="noc-doc" aria-live="polite">
              <div className="cluster-head"><strong>Source history</strong></div>
              <p>{index < 2 ? "Checking upload" : repeat ? "Exact match" : "New file"}</p>
              <p>{index >= 3 ? (repeat ? "2 uploads · 3 observations" : "1 upload · 3 observations") : (repeat ? "1 previous upload · 3 observations" : "No previous uploads")}</p>
            </div>
          </div>
        ) : undefined}
      </TracedDiagram>
    </div>
  );
}
