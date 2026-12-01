import { useEffect, useRef, useState } from "react";
import { GROUPS, PLATES, gitopsLayouts, gitopsSteps, homelabTopology, requestSteps, topoDetails } from "./homelab.data";
import TracedDiagram from "./TracedDiagram";
import { useReducedMotion } from "./hooks";
import { Segmented, Toggle } from "./Segmented";

function Cluster({ index, local }: { index: number; local: number }) {
  const reduced = useReducedMotion();
  const [drift, setDrift] = useState<null | { app: string; phase: "drifted" | "healed" }>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const ready = index >= 8;
  const stateOf = (gi: number): "pending" | "syncing" | "synced" => {
    if (index >= 8) return "synced";
    if (index < 7) return "pending";
    const f = local * GROUPS.length;
    return f >= gi + 1 ? "synced" : f > gi ? "syncing" : "pending";
  };
  const poke = (app: string) => {
    if (!ready) return;
    window.clearTimeout(timer.current);
    setDrift({ app, phase: "drifted" });
    if (!reduced) timer.current = window.setTimeout(() => setDrift({ app, phase: "healed" }), 1600);
  };
  return (
    <div className="cluster">
      <div className="cluster-head">
        <strong>Cluster desired state</strong>
        <span>{index < 6 ? "Waiting for bootstrap" : index < 7 ? "Argo CD installed" : index < 8 ? "Syncing in waves" : "In sync"}</span>
      </div>
      <div className="cluster-groups">
        {GROUPS.map((g, gi) => (
          <div key={g.id} className={`cg is-${stateOf(gi)}`}>
            <span className="cg-label">{String(gi + 1).padStart(2, "0")} · {g.label}</span>
            <div className="cg-apps">
              {g.apps.map((a) => {
                const d = drift?.app === a ? drift.phase : null;
                return (
                  <button type="button" key={a} className={`pod${d ? ` is-${d}` : ""}`} disabled={!ready} onClick={() => poke(a)}
                    aria-label={ready ? `${a}: change by hand to see Argo CD self-heal` : `${a}: not synced yet`}>
                    {a}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="cluster-note" aria-live="polite">
        {!ready ? "Order shown: storage, DNS and ingress, monitoring, apps. Once synced, select a component to change it by hand." :
          drift?.phase === "drifted" ? `${drift.app} was edited directly in the cluster. Git still says otherwise.${reduced ? " Select it again to reconcile." : " Argo CD notices the drift…"}` :
          drift?.phase === "healed" ? `Argo CD self-healed ${drift.app} back to what main declares.` :
          "Everything matches main. Select a component to simulate a manual change."}
      </p>
      {drift?.phase === "drifted" && reduced && (
        <button type="button" className="btn" onClick={() => setDrift({ app: drift.app, phase: "healed" })}>Let Argo CD reconcile</button>
      )}
    </div>
  );
}

function Layers() {
  // Opens part-way apart so every layer label is readable before any interaction.
  const [open, setOpen] = useState(0.6);
  const [sel, setSel] = useState(1);
  const reduced = useReducedMotion();
  return (
    <div className="layers">
      <div className="layers-stage" style={{ "--x": reduced ? 1 : open } as React.CSSProperties}>
        <div className="layers-stack" aria-hidden>
          {PLATES.map((p, i) => (
            <div key={p.id} className={`plate${i === sel ? " is-sel" : ""}`} style={{ "--i": i } as React.CSSProperties}>
              <span><i>{String(i + 1).padStart(2, "0")}</i>{p.t}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="layers-side">
        <label className="range">
          <span>Pull the layers apart</span>
          <input type="range" min={0} max={1} step={0.01} value={reduced ? 1 : open} disabled={reduced} onChange={(e) => setOpen(Number(e.target.value))} />
        </label>
        {/* Listed top-down like the stack, numbered bottom-up: 01 is the Proxmox host. */}
        <ol className="plate-list" reversed>
          {PLATES.map((p, i) => ({ p, i })).reverse().map(({ p, i }) => (
            <li key={p.id}>
              <button type="button" aria-pressed={i === sel} onClick={() => { setSel(i); if (!reduced && open < 0.6) setOpen(1); }}>
                <span>{String(i + 1).padStart(2, "0")}</span>{p.t}
              </button>
            </li>
          ))}
        </ol>
        <p className="plate-text" aria-live="polite"><strong>{PLATES[sel].t}.</strong> {PLATES[sel].d}</p>
      </div>
    </div>
  );
}

export default function HomelabScene() {
  const [mode, setMode] = useState<"topology" | "layers" | "gitops">("topology");
  const [fail, setFail] = useState(false);
  return (
    <div className="scene">
      <div className="scene-modes">
        <Segmented label="Homelab view" title="View" value={mode} onChange={setMode}
          options={[{ id: "topology", label: "Network trace" }, { id: "layers", label: "Layers" }, { id: "gitops", label: "GitOps" }]} />
        {mode === "gitops" && (
          <Toggle title="Scenario" label="Make the network test fail" checked={fail} onChange={setFail} />
        )}
      </div>
      {mode === "topology" && <TracedDiagram layouts={homelabTopology} steps={requestSteps} label="Homelab network topology: LAN client to workload" details={topoDetails} />}
      {mode === "layers" && <Layers />}
      {mode === "gitops" && (
        <TracedDiagram key={`g-${fail}`} layouts={gitopsLayouts} steps={gitopsSteps} label="GitOps provisioning and reconciliation"
          haltAt={fail ? 5 : null}
          failMessage="The acceptance test failed, so bootstrap stops here: do not install Argo CD or workloads. Fix the network first, or every sync would fail in ways that hide the real fault.">
          {(view) => <Cluster index={fail && view.index > 5 ? 5 : view.index} local={view.local} />}
        </TracedDiagram>
      )}
    </div>
  );
}

