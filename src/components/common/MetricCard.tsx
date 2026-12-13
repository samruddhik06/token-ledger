import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  sublabel?: string;
  icon: LucideIcon;
  accent?: 'sky' | 'emerald' | 'amber' | 'violet';
  badge?: ReactNode;
  onClick?: () => void;
}

const ACCENT_STYLES: Record<NonNullable<MetricCardProps['accent']>, string> = {
  sky: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
  emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  violet: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
};

export function MetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = 'sky',
  badge,
  onClick,
}: MetricCardProps) {
  const interactive = Boolean(onClick);
  const Wrapper = interactive ? 'button' : 'div';

  return (
    <Wrapper
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={`group relative flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0f1623] p-5 text-left transition-colors ${
        interactive
          ? 'cursor-pointer hover:border-slate-700 hover:bg-[#131c2e]'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
          {label}
        </span>
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${ACCENT_STYLES[accent]}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tracking-tight text-slate-100 tabular-nums">
          {value}
        </span>
        {badge}
      </div>

      {sublabel ? (
        <p className="mt-1.5 text-xs text-slate-400 line-clamp-1">{sublabel}</p>
      ) : null}
    </Wrapper>
  );
}
