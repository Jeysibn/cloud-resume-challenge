export function Segmented<T extends string>({ label, value, options, onChange, className = "" }: {
  label: string; value: T; options: Array<{ id: T; label: string }>; onChange: (v: T) => void; className?: string;
}) {
  return (
    <div className={`seg ${className}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

