import { ExternalLink, RotateCcw, ShieldCheck } from 'lucide-react';
import { PRICING_LAST_VERIFIED_DATE } from '../../data/pricingDatabase';
import type { AppSettings, CustomModelInput, ModelPricing } from '../../types/pricing';
import { formatRatePerMillion } from '../../utils/formatters';
import { NumericField } from '../common/NumericField';
import { CustomModelManager } from '../models/CustomModelManager';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetWorkspace: () => void;
  builtInModels: ModelPricing[];
  customModels: ModelPricing[];
  onAddCustomModel: (input: CustomModelInput) => void;
  onUpdateCustomModel: (id: string, input: CustomModelInput) => void;
  onDeleteCustomModel: (id: string) => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetWorkspace,
  builtInModels,
  customModels,
  onAddCustomModel,
  onUpdateCustomModel,
  onDeleteCustomModel,
}: SettingsViewProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Compact Custom Model Management */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5">
        <CustomModelManager
          customModels={customModels}
          onAddCustomModel={onAddCustomModel}
          onUpdateCustomModel={onUpdateCustomModel}
          onDeleteCustomModel={onDeleteCustomModel}
          compact
        />
      </section>

      {/* Display Preferences + Pricing Governance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5 lg:col-span-6">
          <h2 className="text-sm font-semibold text-slate-100">
            Simulation & Display Preferences
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Preferences persist locally in your browser.
          </p>

          <div className="mt-4 flex flex-col gap-3.5">
            <NumericField
              id="set-default-days"
              label="Default Usage Days / Month"
              value={settings.defaultUsageDaysPerMonth}
              onChange={(val) =>
                onUpdateSettings({
                  defaultUsageDaysPerMonth: Math.max(1, Math.min(31, val)),
                })
              }
              min={1}
              max={31}
              step={1}
              unit="days"
            />

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-800/80 bg-[#0b111d] p-3">
              <input
                type="checkbox"
                checked={settings.highPrecisionPerRequest}
                onChange={(e) =>
                  onUpdateSettings({ highPrecisionPerRequest: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-900 text-sky-500"
              />
              <div>
                <div className="text-xs font-medium text-slate-200">
                  High-precision currency display
                </div>
                <div className="text-[11px] text-slate-400">
                  Show up to 6 decimals for micro-costs and sub-dollar calculations.
                </div>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-800/80 bg-[#0b111d] p-3">
              <input
                type="checkbox"
                checked={settings.showPricingDisclaimers}
                onChange={(e) =>
                  onUpdateSettings({ showPricingDisclaimers: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-900 text-sky-500"
              />
              <div>
                <div className="text-xs font-medium text-slate-200">
                  Show pricing estimate disclaimers
                </div>
                <div className="text-[11px] text-slate-400">
                  Display verification timestamps and cost-only comparison notes.
                </div>
              </div>
            </label>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0f1623] p-5 lg:col-span-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Pricing Data Governance
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Built-in rate cards live in{' '}
              <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] text-sky-300">
                src/data/pricingDatabase.ts
              </code>{' '}
              and are manually verified against official provider documentation.
              TokenLedger runs offline without backend APIs or live price scraping.
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                {builtInModels.length} built-in models last verified on{' '}
                <strong className="font-mono">{PRICING_LAST_VERIFIED_DATE}</strong>.
              </span>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-800/80 pt-4">
            <div className="text-xs font-medium text-slate-300">Workspace Storage</div>
            <p className="mt-1 text-[11px] text-slate-400">
              Clear custom models, saved calculations, and preferences from localStorage.
            </p>
            <button
              type="button"
              onClick={onResetWorkspace}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Local Data
            </button>
          </div>
        </section>
      </div>

      {/* Pricing Audit Table */}
      <section className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#0f1623]">
        <div className="border-b border-slate-800/80 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-100">
            Verified Built-In Pricing Audit ({builtInModels.length} Models)
          </h3>
          <p className="text-xs text-slate-400">
            Rates in USD per 1,000,000 tokens. Click any source URL to verify current rates.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 bg-[#0b111d] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Model</th>
                <th className="px-4 py-3">Identifier</th>
                <th className="px-4 py-3 text-right">Input / 1M</th>
                <th className="px-4 py-3 text-right">Cached / 1M</th>
                <th className="px-4 py-3 text-right">Output / 1M</th>
                <th className="px-4 py-3">Verified</th>
                <th className="px-4 py-3">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {builtInModels.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/25">
                  <td className="px-4 py-2.5 text-slate-300">{m.providerName}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-100">
                    {m.displayName}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-sky-300">
                    {m.modelId}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {formatRatePerMillion(m.inputPricePerMillion)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-300">
                    {formatRatePerMillion(m.cachedInputPricePerMillion)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {formatRatePerMillion(m.outputPricePerMillion)}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-400">
                    {m.lastVerifiedDate}
                  </td>
                  <td className="px-4 py-2.5">
                    <a
                      href={m.pricingSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                    >
                      Docs <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
