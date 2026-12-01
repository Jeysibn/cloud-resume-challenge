import { useRef, useState } from "react";
import { projects } from "../../../portfolio";
import { releaseLayouts, releaseSteps } from "./monikey.data";
import TracedDiagram from "./TracedDiagram";
import { useMedia, useReducedMotion } from "./hooks";
import { Segmented } from "./Segmented";

const shots = () => projects.find((p) => p.id === "monikey")?.caseStudy?.screenshots ?? [];
const NAMES = ["Monthly plan", "Classify expenses", "Envelopes · 1024px"];

/** Layered real screenshots (fictional data). Pointer parallax, click to bring forward. */
export function Windows({ front, onFront, progress }: { front: number; onFront: (i: number) => void; progress?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const fine = useMedia("(pointer: fine)");
  const list = shots();
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || reduced || !fine) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    el.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  };
  const leave = () => {
    ref.current?.style.setProperty("--mx", "0");
    ref.current?.style.setProperty("--my", "0");
  };
  const spread = progress === undefined ? 0 : 1 - Math.min(1, progress * 1.6);
  return (
    <div ref={ref} className="windows" onPointerMove={move} onPointerLeave={leave} style={{ "--spread": spread } as React.CSSProperties}>
      {list.map((s, i) => {
        const rank = (i - front + list.length) % list.length;
        return (
          <figure key={s.src} className="win" data-rank={rank} style={{ "--rank": rank, "--i": i } as React.CSSProperties}>
            <button type="button" className="win-hit" onClick={() => onFront(i)} aria-label={rank === 0 ? `${NAMES[i]} (in front)` : `Bring ${NAMES[i]} to the front`} aria-pressed={rank === 0} />
            <div className="win-bar" aria-hidden><i /><i /><i /><span>{NAMES[i]}</span></div>
            <img src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" />
          </figure>
        );
      })}
    </div>
  );
}

export default function MonikeyScene() {
  const [front, setFront] = useState(0);
  const [mode, setMode] = useState<"app" | "release">("app");
  const [bad, setBad] = useState(false);
  const list = shots();
  return (
    <div className="scene">
      <div className="scene-modes">
        <Segmented label="MoniKey view" value={mode} onChange={setMode} options={[{ id: "app", label: "The application" }, { id: "release", label: "Release promotion" }]} />
        {mode === "release" && (
          <label className="check"><input type="checkbox" checked={bad} onChange={(e) => setBad(e.target.checked)} /><span>Try an image that did not pass CI</span></label>
        )}
      </div>
      {mode === "app" ? (
        <div className="app-view">
          <Windows front={front} onFront={setFront} />
          <div className="app-side">
            <ol className="plate-list">
              {list.map((s, i) => (
                <li key={s.src}><button type="button" aria-pressed={i === front} onClick={() => setFront(i)}><span>{String(i + 1).padStart(2, "0")}</span>{NAMES[i]}</button></li>
              ))}
            </ol>
            <p className="plate-text" aria-live="polite">{list[front]?.caption}</p>
            <p className="sim-fine">Real captures from the running application with fictional data. Private homelab deployment, no authentication; one node, manual backups.</p>
          </div>
        </div>
      ) : (
        <TracedDiagram key={`rel-${bad}`} layouts={releaseLayouts} steps={releaseSteps} label="MoniKey release promotion across two repositories"
          haltAt={bad ? 3 : null}
          failMessage="The release workflow refuses to promote. It re-checks the CI run and the image tags, so only an image that passed CI can reach the GitOps repository. (Illustrative: this page cannot run the real workflow.)" />
      )}
    </div>
  );
}

