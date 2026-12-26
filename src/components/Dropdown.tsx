import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type Opt = { value: string; label: string };

export function Dropdown({
  value,
  placeholder,
  options,
  onChange,
}: {
  value: string;
  placeholder: string;
  options: Opt[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function close(e: MouseEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="dropdown" ref={root}>
      <button
        type="button"
        className="dropdown-btn"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={selected ? "" : "dropdown-placeholder"}>{selected?.label ?? placeholder}</span>
        <ChevronDown size={18} className={open ? "dropdown-chevron open" : "dropdown-chevron"} />
      </button>
      {open && (
        <ul className="dropdown-list" id={listId} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={o.value === value ? "dropdown-item on" : "dropdown-item"}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
