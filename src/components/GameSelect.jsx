import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function GameSelect({ label, value, options, disabled = false, testId, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      {label && (
        <span className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">{label}</span>
      )}
      <button
        type="button"
        data-testid={testId}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-table)] px-3.5 py-2.5 text-left text-xs font-semibold transition-colors hover:border-[var(--ink-secondary)]/50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <div className="min-w-0">
          <div className="truncate font-bold text-[var(--ink-primary)]">{selected?.label}</div>
          {selected?.hint && (
            <div className="truncate text-[11px] font-normal text-[var(--ink-secondary)]">
              {selected.hint}
            </div>
          )}
        </div>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] p-1.5 shadow-lg">
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                    : 'hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-bold">{opt.label}</div>
                  {opt.hint && (
                    <div className="truncate text-[11px] text-[var(--ink-secondary)]">{opt.hint}</div>
                  )}
                </div>
                {active && <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
