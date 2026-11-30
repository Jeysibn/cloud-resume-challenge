import { useEffect, useRef } from "react";
import { skillDetails } from "../skill-details";
import type { SkillSelection } from "./capabilities/SkillGroups";

function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // dialog.close() fires its `close` event asynchronously. Without this flag a
  // programmatic close (for example from browser Back) could report itself as a
  // user close after a quick Forward and wipe the restored ?project= state.
  const closedByState = useRef(false);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-dialog-close]")?.focus();
    }
    if (!open && dialog.open) {
      closedByState.current = true;
      dialog.close();
      opener.current?.focus();
      opener.current = null;
    }
  }, [open]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const close = () => {
      if (closedByState.current) {
        closedByState.current = false;
        return;
      }
      onClose();
    };
    dialog.addEventListener("close", close);
    return () => dialog.removeEventListener("close", close);
  }, [onClose]);
  return ref;
}

export function SkillDialog({
  selection,
  onClose,
}: {
  selection: SkillSelection | null;
  onClose: () => void;
}) {
  const group = selection?.group ?? null;
  const ref = useDialog(Boolean(selection), onClose);
  const detail = group ? skillDetails[group.label] : null;
  useEffect(() => {
    if (!selection?.item) return;
    window.requestAnimationFrame(() =>
      ref.current
        ?.querySelector(".is-emphasized")
        ?.scrollIntoView({ block: "center" }),
    );
  }, [ref, selection]);
  return (
    <dialog
      ref={ref}
      className="inspection-dialog skill-dialog"
      aria-labelledby="skill-dialog-title"
      aria-describedby="skill-dialog-summary"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {group && detail && (
        <article>
          <header>
            <p>Capability inspection</p>
            <h2 id="skill-dialog-title">{group.label}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close skill details"
              data-dialog-close
            >
              Close
            </button>
          </header>
          <p className="dialog-lead" id="skill-dialog-summary">
            {detail.summary}
          </p>
          <p>{detail.practice}</p>
          <div className="skill-inspection-list">
            {group.items.map((item) => (
              <section
                key={item}
                className={
                  selection?.item === item ? "is-emphasized" : undefined
                }
                aria-current={selection?.item === item ? "true" : undefined}
              >
                <h3>{item}</h3>
                <p>{detail.itemDescriptions[item]}</p>
              </section>
            ))}
          </div>
        </article>
      )}
    </dialog>
  );
}
