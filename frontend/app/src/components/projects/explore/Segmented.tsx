import { useId } from "react";

/** A small visible caption above a control group. */
export function Field({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="ctl">
      <span className="ctl-label">{title}</span>
      {children}
    </div>
  );
}

export function Segmented<T extends string>({ label, title, value, options, onChange, className = "" }: {
  label: string; title?: string; value: T; options: Array<{ id: T; label: string }>; onChange: (v: T) => void; className?: string;
}) {
  const id = useId();
  const group = (
    <div className={`seg ${className}`} role="group" aria-label={title ? undefined : label} aria-labelledby={title ? id : undefined}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
  if (!title) return group;
  return (
    <div className="ctl">
      <span className="ctl-label" id={id}>{title}</span>
      {group}
    </div>
  );
}

/** An on/off option drawn like the other selectable controls. */
export function Toggle({ title, label, checked, onChange }: { title?: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const btn = (
    <div className="seg seg-toggle">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
        <span className="tg-box" aria-hidden />{label}
      </button>
    </div>
  );
  return title ? <Field title={title}>{btn}</Field> : btn;
}
