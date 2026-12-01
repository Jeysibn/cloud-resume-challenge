import { useState } from "react";
import { nocLayouts, nocSteps } from "./noc.data";
import TracedDiagram from "./TracedDiagram";

const EVIDENCE = ["E-01 · Sample alert", "E-02 · Sample alert", "E-03 · Sample note", "E-04 · Sample capture"];
const LINES: Array<{ who: "app" | "ai"; text: string }> = [
  { who: "app", text: "Shift coverage: every alert in the snapshot, in order" },
  { who: "app", text: "Incident 1 · evidence E-01, E-02" },
  { who: "ai", text: "Narrative: a short written summary of the incident, written by the model" },
  { who: "app", text: "Incident 2 · evidence E-03, E-04" },
  { who: "ai", text: "Narrative: a second written summary, bound to the evidence above" },
];

export function Companions({ index, local, reject, show, setShow }: { index: number; local: number; reject: boolean; show: boolean; setShow: (v: boolean) => void }) {
  const frozen = index >= 1;
  const queue = index === 3 || (index === 2 && local > 0.6);
  const lines = index < 7 ? 0 : index > 7 ? LINES.length : Math.ceil(local * LINES.length);
  const blocked = reject && index >= 6;
  return (
    <div className="noc-co">
      <div className="noc-evidence">
        <div className="cluster-head"><strong>Evidence</strong><span>{frozen ? "Frozen snapshot" : "Open"}</span></div>
        <ul>
          {EVIDENCE.map((e) => <li key={e} className={frozen ? "is-frozen" : ""}>{e}</li>)}
        </ul>
        <div className={`envelope${queue ? " is-on" : ""}`} aria-hidden={!queue}>
          <span>RabbitMQ message</span>
          <code>job id + snapshot id</code>
          <small>no evidence bytes</small>
        </div>
      </div>
      <div className="noc-doc">
        <div className="cluster-head">
          <strong>Report (sample)</strong>
          <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /><span>Show who wrote what</span></label>
        </div>
        <div className={`paper${show ? " show-owner" : ""}`}>
          {blocked ? (
            <p className="rej"><strong>Rejected.</strong> The model's narrative cites E-99, which is not in the frozen snapshot. It never reaches the document.</p>
          ) : lines === 0 ? (
            <p className="paper-empty">Nothing composed yet.</p>
          ) : (
            LINES.slice(0, lines).map((l, i) => <p key={i} className={`ln ln-${l.who}`}><i>{l.who === "app" ? "App" : "AI"}</i>{l.text}</p>)
          )}
        </div>
        <p className="sim-fine">Application-owned: coverage, ordering, evidence. Model-written: the narrative only.</p>
      </div>
    </div>
  );
}

export default function NocScene() {
  const [reject, setReject] = useState(false);
  const [show, setShow] = useState(true);
  return (
    <div className="scene">
      <p className="banner"><strong>Personal project · active development.</strong> Built on my own time with sample data. Not an employer-owned or production service. The repository is private, so these details can’t be checked from this site.</p>
      <div className="scene-modes">
        <label className="check"><input type="checkbox" checked={reject} onChange={(e) => setReject(e.target.checked)} /><span>Make the model cite unknown evidence</span></label>
      </div>
      <TracedDiagram key={`n-${reject}`} layouts={nocLayouts} steps={nocSteps} label="NOC Report Builder: evidence to report pipeline"
        haltAt={reject ? 6 : null}
        failMessage="Validation rejects the result: it references evidence that is not in the frozen snapshot, so the report is never composed from it.">
        {(view) => <Companions index={reject && view.index > 6 ? 6 : view.index} local={view.local} reject={reject} show={show} setShow={setShow} />}
      </TracedDiagram>
      <p className="sim-fine">Dashed nodes are where a model runs; solid nodes are application code.</p>
    </div>
  );
}

