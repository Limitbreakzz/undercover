import { Clock } from 'lucide-react';

function formatSec(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function TimerBar({ timer, label }) {
  const duration = timer?.durationSec || 0;
  const remaining = timer?.remainingSec || 0;
  const pct = duration > 0 ? Math.max(0, Math.min(100, (remaining / duration) * 100)) : 0;
  const urgent = duration > 0 && remaining <= 10;

  return (
    <div className="tabletop-card rounded-2xl px-4 py-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold">
        <span className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
          <Clock aria-hidden="true" className={`h-3.5 w-3.5 ${urgent ? 'text-[var(--accent-undercover)]' : 'text-[var(--accent-primary)]'}`} />
          {label}
        </span>
        <span
          className={`font-mono-code text-sm font-bold tabular-nums ${
            urgent ? 'text-[var(--accent-undercover)]' : 'text-[var(--ink-primary)]'
          }`}
        >
          {formatSec(remaining)}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
        <div
          style={{ width: `${pct}%` }}
          className={`h-full rounded-full transition-all duration-500 ${
            urgent ? 'bg-[var(--accent-undercover)]' : 'bg-[var(--accent-primary)]'
          }`}
        />
      </div>
    </div>
  );
}
