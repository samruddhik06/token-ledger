import {
  BarChart3,
  Calculator,
  GitCompare,
  LayoutDashboard,
  Settings,
  Terminal,
  X,
} from 'lucide-react';
import { PRICING_LAST_VERIFIED_DATE } from '../../data/pricingDatabase';
import type { NavSection } from '../../types/pricing';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  customModelCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const MAIN_NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'calculator', label: 'Cost Calculator', icon: Calculator },
  { id: 'comparison', label: 'Model Comparison', icon: GitCompare },
  { id: 'simulator', label: 'Usage Simulator', icon: BarChart3 },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  customModelCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#0b111d] px-3 py-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-400">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-slate-100">
                TokenLedger
              </div>
              <div className="font-mono text-[10px] text-slate-500">
                AI API Cost Estimator
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-2 pb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
          Core Tools
        </div>

        <nav className="flex flex-col gap-1" aria-label="Main navigation">
          {MAIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                  active
                    ? 'border border-sky-500/25 bg-sky-500/12 text-sky-300'
                    : 'border border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${active ? 'text-sky-400' : 'text-slate-500'}`}
                  />
                  {item.label}
                </span>
              </button>
            );
          })}

          <div className="my-2 border-t border-slate-800/80" />

          <button
            type="button"
            onClick={() => handleSelect('settings')}
            aria-current={activeSection === 'settings' ? 'page' : undefined}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
              activeSection === 'settings'
                ? 'border border-sky-500/25 bg-sky-500/12 text-sky-300'
                : 'border border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Settings
                className={`h-4 w-4 ${
                  activeSection === 'settings' ? 'text-sky-400' : 'text-slate-500'
                }`}
              />
              Settings & Pricing
            </span>
            {customModelCount > 0 ? (
              <span className="rounded-full bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                +{customModelCount}
              </span>
            ) : null}
          </button>
        </nav>
      </div>

      <div className="rounded-xl border border-slate-800/80 bg-[#0f1623] p-3">
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
          <span>Pricing Snapshot</span>
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Static
          </span>
        </div>
        <p className="mt-1 font-mono text-[11px] text-slate-400">
          Verified: {PRICING_LAST_VERIFIED_DATE}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-slate-800/80 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-60 border-r border-slate-800 bg-[#0b111d]">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
