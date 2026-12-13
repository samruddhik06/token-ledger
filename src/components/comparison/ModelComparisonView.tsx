import { Check, Download, ExternalLink, Info, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ModelPricing } from '../../types/pricing';
import { compareModels } from '../../utils/calculations';
import { buildComparisonCsv, triggerFileDownload } from '../../utils/exportReports';
import { formatNumber, formatRatePerMillion, formatUsd } from '../../utils/formatters';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { NumericField } from '../common/NumericField';

interface ModelComparisonViewProps {
  allModels: ModelPricing[];
  selectedModelIds: string[];
  onToggleModelId: (id: string) => void;
  onSelectAllModels: () => void;
  onClearModels: () => void;
  inputTokens: number;
  onChangeInputTokens: (val: number) => void;
  cachedInputTokens: number;
  onChangeCachedInputTokens: (val: number) => void;
  outputTokens: number;
  onChangeOutputTokens: (val: number) => void;
  monthlyRequests: number;
  onChangeMonthlyRequests: (val: number) => void;
  highPrecision: boolean;
  showDisclaimers: boolean;
}

export function ModelComparisonView({
  allModels,
  selectedModelIds,
  onToggleModelId,
  onSelectAllModels,
  onClearModels,
  inputTokens,
  onChangeInputTokens,
  cachedInputTokens,
  onChangeCachedInputTokens,
  outputTokens,
  onChangeOutputTokens,
  monthlyRequests,
  onChangeMonthlyRequests,
  highPrecision,
  showDisclaimers,
}: ModelComparisonViewProps) {
  const selectedModels = useMemo(
    () => allModels.filter((m) => selectedModelIds.includes(m.id)),
    [allModels, selectedModelIds],
  );

  const comparisonRows = useMemo(
    () =>
      compareModels({
        models: selectedModels,
        inputTokens,
        cachedInputTokens,
        outputTokens,
        monthlyRequests,
      }),
    [selectedModels, inputTokens, cachedInputTokens, outputTokens, monthlyRequests],
  );

  const chartData = useMemo(
    () =>
      comparisonRows.map((row) => ({
        name: row.model.displayName,
        totalCost: row.monthlyCost,
        isLeastExpensive: row.isLeastExpensive,
      })),
    [comparisonRows],
  );

  const handleExportCsv = () => {
    const csv = buildComparisonCsv(comparisonRows, {
      inputTokens,
      cachedInputTokens,
      outputTokens,
      monthlyRequests,
    });
    triggerFileDownload('tokenledger-model-comparison.csv', csv, 'text/csv;charset=utf-8;');
  };

  return (
    <div className="flex flex-col gap-6">
      {showDisclaimers ? (
        <DisclaimerBanner extraMessage="Least expensive highlights lowest estimated token cost only — not highest quality or capability." />
      ) : null}

      {/* Workload & Model Picker */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Identical Workload Parameters
            </h2>
            <p className="text-xs text-slate-400">
              Evaluate multiple models against the same token and request assumptions.
            </p>
          </div>
          <button
            type="button"
            disabled={comparisonRows.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131c2e] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/50 hover:bg-sky-500/15 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            Export CSV
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumericField
            id="cmp-input"
            label="Uncached Input / Req"
            value={inputTokens}
            onChange={onChangeInputTokens}
            min={0}
            step={100}
            unit="tokens"
          />
          <NumericField
            id="cmp-cached"
            label="Cached Input / Req"
            value={cachedInputTokens}
            onChange={onChangeCachedInputTokens}
            min={0}
            step={100}
            unit="tokens"
            hint="Billed as uncached if caching unsupported."
          />
          <NumericField
            id="cmp-output"
            label="Output Tokens / Req"
            value={outputTokens}
            onChange={onChangeOutputTokens}
            min={0}
            step={50}
            unit="tokens"
          />
          <NumericField
            id="cmp-requests"
            label="Total Requests"
            value={monthlyRequests}
            onChange={onChangeMonthlyRequests}
            min={0}
            step={1000}
            unit="reqs"
          />
        </div>

        <div className="mt-5 border-t border-slate-800/80 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              Models ({selectedModelIds.length} selected)
            </span>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={onSelectAllModels}
                className="text-sky-400 hover:text-sky-300"
              >
                Select all
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={onClearModels}
                className="text-slate-400 hover:text-slate-200"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {allModels.map((model) => {
              const selected = selectedModelIds.includes(model.id);
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => onToggleModelId(model.id)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                    selected
                      ? 'border-sky-500/45 bg-sky-500/10 text-slate-100'
                      : 'border-slate-800 bg-[#0b111d] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium">
                      {model.displayName}
                      {model.isCustom ? (
                        <span className="ml-1.5 rounded bg-violet-500/20 px-1 py-0.5 text-[9px] text-violet-300">
                          Custom
                        </span>
                      ) : null}
                    </div>
                    <div className="truncate font-mono text-[10px] text-slate-500">
                      {model.providerName} · {model.modelId}
                    </div>
                  </div>
                  <div
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      selected
                        ? 'border-sky-400 bg-sky-500 text-slate-950'
                        : 'border-slate-700 bg-slate-900'
                    }`}
                  >
                    {selected ? <Check className="h-3 w-3 stroke-[3]" /> : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {comparisonRows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0d1422]/60 px-6 py-12 text-center">
          <Info className="h-6 w-6 text-slate-400" />
          <h3 className="mt-3 text-sm font-semibold text-slate-200">
            No models selected for comparison
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Select two or more models above to compare estimated costs side by side.
          </p>
          <button
            type="button"
            onClick={onSelectAllModels}
            className="mt-4 rounded-lg border border-sky-500/30 bg-sky-500/15 px-3.5 py-2 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
          >
            Select All Models
          </button>
        </div>
      ) : (
        <>
          {/* Simple Cost Comparison Chart */}
          <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Total Estimated Cost Comparison
                </h3>
                <p className="text-xs text-slate-400">
                  Total cost across {formatNumber(monthlyRequests)} requests (sorted lowest to
                  highest).
                </p>
              </div>
              <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
                Green = Least Expensive
              </span>
            </div>

            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 16, left: 4, bottom: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={{ stroke: '#1e293b' }}
                    tickLine={false}
                    interval={0}
                    angle={chartData.length > 6 ? -18 : 0}
                    textAnchor={chartData.length > 6 ? 'end' : 'middle'}
                    height={chartData.length > 6 ? 56 : 30}
                  />
                  <YAxis
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${Number(v).toLocaleString()}`}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.06)' }}
                    contentStyle={{
                      backgroundColor: '#0b111d',
                      borderColor: '#1e293b',
                      borderRadius: '0.5rem',
                      fontSize: '12px',
                      color: '#e2e8f0',
                    }}
                    formatter={(val) => [
                      formatUsd(Number(val ?? 0), highPrecision),
                      'Estimated Total Cost',
                    ]}
                  />
                  <Bar dataKey="totalCost" radius={[5, 5, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.isLeastExpensive ? '#10b981' : '#38bdf8'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Comparison Matrix */}
          <section className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#0f1623]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#0b111d] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    <th className="px-4 py-3">Provider / Model</th>
                    <th className="px-4 py-3">Model ID</th>
                    <th className="px-4 py-3 text-right">Input / 1M</th>
                    <th className="px-4 py-3 text-right">Cached / 1M</th>
                    <th className="px-4 py-3 text-right">Output / 1M</th>
                    <th className="px-4 py-3 text-right">Est. / Req</th>
                    <th className="px-4 py-3 text-right">Estimated Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {comparisonRows.map((row) => (
                    <tr
                      key={row.model.id}
                      className={
                        row.isLeastExpensive
                          ? 'bg-emerald-500/[0.06] hover:bg-emerald-500/[0.1]'
                          : 'hover:bg-slate-800/30'
                      }
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 font-medium text-slate-100">
                          {row.model.displayName}
                          {row.isLeastExpensive ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                              <Sparkles className="h-2.5 w-2.5" />
                              Least Expensive
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                          <span>{row.model.providerName}</span>
                          <span>·</span>
                          <a
                            href={row.model.pricingSourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-sky-400 hover:underline"
                          >
                            Docs <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-sky-300">
                        {row.model.modelId}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-200 tabular-nums">
                        {formatRatePerMillion(row.model.inputPricePerMillion)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {row.model.supportsCaching ? (
                          <span className="text-emerald-300">
                            {formatRatePerMillion(row.model.cachedInputPricePerMillion)}
                          </span>
                        ) : (
                          <span className="text-slate-500">N/A</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-200 tabular-nums">
                        {formatRatePerMillion(row.model.outputPricePerMillion)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-200 tabular-nums">
                        {formatUsd(row.costPerRequest, true)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-50 tabular-nums">
                        {formatUsd(row.monthlyCost, highPrecision)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
