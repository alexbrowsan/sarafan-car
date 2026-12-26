type Opt<T extends string> = { id: T; label: string };

export function Chips<T extends string>({
  value,
  onChange,
  options,
  nowrap = false,
}: {
  value: T;
  onChange: (id: T) => void;
  options: Opt<T>[];
  nowrap?: boolean;
}) {
  return (
    <div className={nowrap ? "flex flex-nowrap gap-1.5 shrink-0" : "flex flex-wrap gap-2"}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={value === o.id ? "chip chip-on" : "chip"}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
