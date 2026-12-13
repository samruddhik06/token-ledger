import { Menu, ShieldCheck } from 'lucide-react';
import { PRICING_LAST_VERIFIED_DATE } from '../../data/pricingDatabase';
import type { NavSection } from '../../types/pricing';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileNav: () => void;
}

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'Overview',
    subtitle: 'Monthly estimate, per-request unit cost, spending curve, and saved snapshots.',
  },
  calculator: {
    title: 'Cost Calculator',
    subtitle: 'Calculate exact per-request and batch token costs with cached input support.',
  },
  comparison: {
    title: 'Model Comparison',
    subtitle: 'Compare models on an identical token workload and export results to CSV.',
  },
  simulator: {
    title: 'Usage Simulator',
    subtitle: 'Project daily, monthly, and annual expenditure from traffic assumptions.',
  },
  settings: {
    title: 'Settings & Pricing Audit',
    subtitle: 'Manage custom models, display preferences, and verified official rates.',
  },
};

export function TopBar({ activeSection, onOpenMobileNav }: TopBarProps) {
  const meta = SECTION_META[activeSection];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation"
            className="rounded-lg border border-slate-800 bg-[#0f1623] p-2 text-slate-300 hover:border-slate-700 hover:text-white lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-100 sm:text-lg">
              {meta.title}
            </h1>
            <p className="hidden text-xs text-slate-400 sm:block">{meta.subtitle}</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-[#0f1623] px-3 py-1.5 text-[11px] text-slate-300">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>Estimates</span>
          <span className="text-slate-600">•</span>
          <span className="font-mono text-slate-400">{PRICING_LAST_VERIFIED_DATE}</span>
        </div>
      </div>
    </header>
  );
}
