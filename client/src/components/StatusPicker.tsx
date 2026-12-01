import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { STATUSES, type Status } from "../types";
const tone: Record<Status, string> = {
  Новый: "blue",
  "В работе": "amber",
  Клиент: "green",
  Неактивен: "gray",
};
export function StatusPill({
  value,
  onChange,
}: {
  value: Status;
  onChange: (v: Status) => void;
}) {
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);
  return (
    <div className="status-picker" ref={root}>
      <button
        type="button"
        className={`status-pill ${tone[value]}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        {value}
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="status-menu">
          {STATUSES.length > 8 && (
            <div className="menu-search">
              <Search size={14} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Найти статус"
              />
            </div>
          )}
          {STATUSES.filter((s) =>
            s.toLowerCase().includes(query.toLowerCase())
          ).map((s) => (
            <button
              type="button"
              className="status-option"
              key={s}
              onClick={() => {
                onChange(s);
                setOpen(false);
              }}
            >
              <span className={`dot ${tone[s]}`} />
              {s}
              {s === value && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
