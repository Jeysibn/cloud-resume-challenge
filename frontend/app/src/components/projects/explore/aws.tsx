import { useMemo, useState } from "react";
import { awsFrontend, awsFrontendSteps, awsInfra, awsInfraSteps, awsPageSteps, awsRuntime, awsVisitSteps, nodeDetails } from "./aws.data";
import TracedDiagram from "./TracedDiagram";
import { Segmented } from "./Segmented";

/** Local-only model of the visit-counting rule (rolling 24-hour inactivity window). */
function VisitSim() {
  const [state, setState] = useState({ id: "", digest: "", total: 0, loads: 0, deadlineH: -1, nowH: 0, note: "No browser ID yet." });
  const act = async (kind: "visit" | "again" | "day") => {
    if (kind === "day") {
      setState((s) => ({ ...s, nowH: s.nowH + 24, note: "24 simulated hours pass with no activity." }));
      return;
    }
    let id = state.id;
    let digest = state.digest;
    if (!id) {
      id = crypto.randomUUID();
      const bytes = new TextEncoder().encode(id);
      const hash = await crypto.subtle.digest("SHA-256", bytes);
      digest = Array.from(new Uint8Array(hash)).slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    setState((s) => {
      const counted = s.deadlineH < 0 || s.nowH >= s.deadlineH;
      return {
        ...s, id, digest, loads: s.loads + 1,
        total: counted ? s.total + 1 : s.total,
        deadlineH: s.nowH + 24,
        note: counted ? "Eligible visit: the aggregate increments." : "Inside the 24-hour window: the page load is recorded; the aggregate does not move.",
      };
    });
  };
  return (
    <div className="sim">
      <div className="sim-head"><strong>Try the counting rule</strong><span>Local model, no network</span></div>
      <dl className="sim-grid">
        <div><dt>Random browser ID</dt><dd className="mono">{state.id ? `${state.id.slice(0, 8)}…` : "—"}</dd></div>
        <div><dt>Illustrative digest</dt><dd className="mono">{state.digest ? `${state.digest}…` : "—"}</dd></div>
        <div><dt>Simulated total</dt><dd className="big">{state.total}</dd></div>
        <div><dt>Page loads recorded</dt><dd className="big">{state.loads}</dd></div>
      </dl>
      <div className="sim-actions">
        <button type="button" className="btn btn-primary" onClick={() => act("visit")}>Register a visit</button>
        <button type="button" className="btn" onClick={() => act("day")}>Wait 24 hours</button>
      </div>
      <p className="sim-note" aria-live="polite">{state.note}</p>
      <p className="sim-fine">The real service stores an HMAC-SHA256 digest using a server-side secret; this model uses plain SHA-256 purely to illustrate that only a digest is kept. It counts browser visits, not people.</p>
    </div>
  );
}

function Compare() {
  const [v, setV] = useState<"v1" | "v2">("v2");
  return (
    <div className="compare">
      <Segmented label="Version" title="Version" value={v} onChange={setV} options={[{ id: "v1", label: "V1 · by hand" }, { id: "v2", label: "V2 · Terraform" }]} />
      <div className={`compare-board is-${v}`} aria-live="polite">
        {["CloudFront", "S3 (private)", "API Gateway", "Lambda", "DynamoDB", "IAM role"].map((n) => (
          <div key={n} className="chip-res"><span>{n}</span><i aria-hidden>{v === "v2" ? "main.tf" : "console"}</i></div>
        ))}
      </div>
      <p className="compare-text">
        {v === "v1"
          ? "V1 was built by hand in the AWS console, in an older AWS project that is now closed. It taught how the services fit together."
          : "V2 rebuilds the same idea as reviewed, repeatable infrastructure: every V2 resource is in Terraform, state is remote, and changes go through plan, review, then a manual apply."}
      </p>
    </div>
  );
}

type Mode = "runtime" | "release" | "iac";
type Lane = "page" | "visit";

export default function AwsScene() {
  const [mode, setMode] = useState<Mode>("runtime");
  const [lane, setLane] = useState<Lane>("page");
  const [flow, setFlow] = useState<"frontend" | "infra">("frontend");
  const dim = useMemo(() => (lane === "page" ? ["apigw", "lambda", "dynamodb", "cloudwatch"] : ["cloudfront", "s3"]), [lane]);
  return (
    <div className="scene">
      <div className="scene-modes">
        <Segmented label="Architecture view" title="View" value={mode} onChange={setMode}
          options={[{ id: "runtime", label: "Runtime" }, { id: "release", label: "Deployment" }, { id: "iac", label: "V1 → V2" }]} />
        {mode === "runtime" && <Segmented label="Request" title="Request" value={lane} onChange={setLane} options={[{ id: "page", label: "Load the page" }, { id: "visit", label: "Register a visit" }]} />}
        {mode === "release" && <Segmented label="Release path" title="Pipeline" value={flow} onChange={setFlow} options={[{ id: "frontend", label: "Frontend" }, { id: "infra", label: "Infrastructure & backend" }]} />}
      </div>
      {mode === "runtime" && (
        <div className="scene-split">
          <TracedDiagram key={`rt-${lane}`} layouts={awsRuntime} steps={lane === "page" ? awsPageSteps : awsVisitSteps} dim={dim}
            label="AWS runtime: website delivery and visitor registration" details={nodeDetails} />
          {lane === "visit" && <VisitSim />}
        </div>
      )}
      {mode === "release" && (
        <TracedDiagram key={`rel-${flow}`} layouts={flow === "frontend" ? awsFrontend : awsInfra} steps={flow === "frontend" ? awsFrontendSteps : awsInfraSteps} label="Release pipeline" />
      )}
      {mode === "iac" && <Compare />}
    </div>
  );
}
