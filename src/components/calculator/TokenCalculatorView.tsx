import {
  BookmarkPlus,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Info,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { useMemo, useState } from 'react';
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
import type {
  CustomModelInput,
  ModelPricing,
  SavedCalculation,
} from '../../types/pricing';
import { calculateTokenCost } from '../../utils/calculations';
import { formatNumber, formatRatePerMillion, formatUsd } from '../../utils/formatters';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { NumericField } from '../common/NumericField';
import { CustomModelManager } from '../models/CustomModelManager';

interface TokenCalculatorViewProps {
  allModels: ModelPricing[];
  customModels: ModelPricing[];
  selectedModelId: string;
  onSelectModelId: (id: string) => void;
  inputTokens: number;
  onChangeInputTokens: (val: number) => void;
  cachedInputTokens: number;
  onChangeCachedInputTokens: (val: number) => void;
  outputTokens: number;
  onChangeOutputTokens: (val: number) => void;
  requestCount: number;
  onChangeRequestCount: (val: number) => void;
  highPrecision: boolean;
  showDisclaimers: boolean;
  onSaveCalculation: (calc: SavedCalculation) => void;
  onAddCustomModel: (input: CustomModelInput) => void;
  onUpdateCustomModel: (id: string, input: CustomModelInput) => void;
  onDeleteCustomModel: (id: string) => void;
}

export function TokenCalculatorView({
  allModels,
  customModels,
  selectedModelId,
  onSelectModelId,
  inputTokens,
  onChangeInputTokens,
  cachedInputTokens,
  onChangeCachedInputTokens,
  outputTokens,
  onChangeOutputTokens,
  requestCount,
  onChangeRequestCount,
  highPrecision,
  showDisclaimers,
  onSaveCalculation,
  onAddCustomModel,
  onUpdateCustomModel,
  onDeleteCustomModel,
}: TokenCalculatorViewProps) {
  const selectedModel =
    allModels.find((m) => m.id === selectedModelId) ?? allModels[0];

  const [providerFilter, setProviderFilter] = useState<string>('all');
  const [calculationName, setCalculationName] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);

  const providers = useMemo(
    () => Array.from(new Set(allModels.map((m) => m.providerName))),
    [allModels],
  );

  const filteredModels = useMemo(() => {
    if (providerFilter === 'all') return allModels;
    return allModels.filter((m) => m.providerName === providerFilter);
  }, [allModels, providerFilter]);

  const handleProviderChange = (nextProvider: string) => {
    setProviderFilter(nextProvider);
    if (nextProvider !== 'all') {
      const firstMatch = allModels.find((m) => m.providerName === nextProvider);
      if (firstMatch && selectedModel.providerName !== nextProvider) {
        onSelectModelId(firstMatch.id);
      }
    }
  };

  const result = useMemo(
    () =>
      calculateTokenCost({
        model: selectedModel,
        inputTokens,
        cachedInputTokens,
        outputTokens,
        requestCount,
      }),
    [selectedModel, inputTokens, cachedInputTokens, outputTokens, requestCount],
  );

  const chartData = useMemo(
    () => [
      { name: 'Uncached Input', cost: result.totalInputCost, color: '#38bdf8' },
      { name: 'Cached Input', cost: result.totalCachedInputCost, color: '#10b981' },
      { name: 'Output', cost: result.totalOutputCost, color: '#f59e0b' },
    ],
    [result],
  );

  const handleSave = () => {
    const label =
      calculationName.trim() ||
      `${selectedModel.displayName} (${formatNumber(requestCount)} req)`;
    onSaveCalculation({
      id: `calc-${Date.now()}`,
      name: label,
      createdAt: new Date().toISOString(),
      modelId: selectedModel.id,
      modelDisplayName: selectedModel.displayName,
      providerName: selectedModel.providerName,
      inputTokens: result.inputTokens,
      cachedInputTokens: result.effectiveCachedInputTokens,
      outputTokens: result.outputTokens,
      requestCount: result.requestCount,
      totalCost: result.totalCost,
      costPerRequest: result.totalCostPerRequest,
    });
    setCalculationName('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  const handleReset = () => {
    onChangeInputTokens(2500);
    onChangeCachedInputTokens(1000);
    onChangeOutputTokens(700);
    onChangeRequestCount(1000);
  };

  return (
    <div className="flex flex-col gap-6">
      {showDisclaimers ? <DisclaimerBanner compact /> : null}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Workload & Model Inputs */}
        <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Workload & Model Configuration
              </h2>
              <p className="text-xs text-slate-400">
                Select a provider and model, or add custom endpoint pricing.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCustomModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20"
              >
                <Cpu className="h-3.5 w-3.5" />
                Manage Custom Models ({customModels.length})
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0b111d] px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-700 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="calc-provider" className="text-xs font-medium text-slate-300">
                Provider
              </label>
              <select
                id="calc-provider"
                value={providerFilter}
                onChange={(e) => handleProviderChange(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500/70"
              >
                <option value="all">All Providers ({allModels.length} models)</option>
                {providers.map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="calc-model" className="text-xs font-medium text-slate-300">
                Model
              </label>
              <select
                id="calc-model"
                value={selectedModel.id}
                onChange={(e) => onSelectModelId(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500/70"
              >
                {filteredModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.providerName} — {model.displayName} ({model.modelId})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Model Pricing Pill Row */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0b111d] px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-mono text-sky-300">{selectedModel.modelId}</span>
              <span className="text-slate-400">
                Input:{' '}
                <strong className="font-mono text-slate-200">
                  {formatRatePerMillion(selectedModel.inputPricePerMillion)}/1M
                </strong>
              </span>
              <span className="text-slate-400">
                Output:{' '}
                <strong className="font-mono text-slate-200">
                  {formatRatePerMillion(selectedModel.outputPricePerMillion)}/1M
                </strong>
              </span>
              <span className="text-slate-400">
                Cached:{' '}
                <strong className="font-mono text-emerald-300">
                  {selectedModel.supportsCaching
                    ? `${formatRatePerMillion(selectedModel.cachedInputPricePerMillion)}/1M`
                    : 'Not supported'}
                </strong>
              </span>
            </div>
            <a
              href={selectedModel.pricingSourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300"
            >
              Verified {selectedModel.lastVerifiedDate}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {selectedModel.notes ? (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-800/70 bg-slate-900/40 px-3 py-2 text-[11px] text-slate-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{selectedModel.notes}</span>
            </div>
          ) : null}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumericField
              id="calc-input-tokens"
              label="Uncached Input Tokens / Request"
              value={inputTokens}
              onChange={onChangeInputTokens}
              min={0}
              step={100}
              unit="tokens"
              presets={[
                { label: '1K', value: 1000 },
                { label: '4K', value: 4000 },
                { label: '16K', value: 16000 },
              ]}
            />

            <NumericField
              id="calc-output-tokens"
              label="Output Tokens / Request"
              value={outputTokens}
              onChange={onChangeOutputTokens}
              min={0}
              step={50}
              unit="tokens"
              presets={[
                { label: '250', value: 250 },
                { label: '1K', value: 1000 },
                { label: '4K', value: 4000 },
              ]}
            />

            <NumericField
              id="calc-cached-tokens"
              label="Cached Input Tokens / Request"
              value={selectedModel.supportsCaching ? cachedInputTokens : 0}
              onChange={onChangeCachedInputTokens}
              min={0}
              step={100}
              unit="tokens"
              disabled={!selectedModel.supportsCaching}
              hint={
                selectedModel.supportsCaching
                  ? 'Prefix tokens billed at cached input rate.'
                  : 'Prompt caching not supported on this model.'
              }
              presets={
                selectedModel.supportsCaching
                  ? [
                      { label: '0', value: 0 },
                      { label: '1K', value: 1000 },
                      { label: '8K', value: 8000 },
                    ]
                  : undefined
              }
            />

            <NumericField
              id="calc-requests"
              label="Number of API Requests"
              value={requestCount}
              onChange={onChangeRequestCount}
              min={0}
              step={100}
              unit="reqs"
              presets={[
                { label: '1', value: 1 },
                { label: '1K', value: 1000 },
                { label: '10K', value: 10000 },
                { label: '100K', value: 100000 },
              ]}
            />
          </div>

          <div className="mt-6 flex flex-col gap-2 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center">
            <input
              type="text"
              value={calculationName}
              onChange={(e) => setCalculationName(e.target.value)}
              placeholder="Label this calculation (e.g. RAG Support Batch)..."
              aria-label="Calculation label"
              className="flex-1 rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-sky-500/70"
            />
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/15 px-4 py-2 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-500/25"
            >
              {justSaved ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Saved to Overview
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save Calculation
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right: Cost Result, Formula Breakdown & Split Chart */}
        <section className="flex flex-col gap-5 xl:col-span-5">
          <div className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
                Total Estimated Cost
              </span>
              <span className="rounded-full border border-slate-800 bg-[#0b111d] px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                {formatNumber(result.requestCount)} reqs
              </span>
            </div>

            <div className="mt-2 font-mono text-4xl font-semibold tracking-tight text-slate-50 tabular-nums">
              {formatUsd(result.totalCost, highPrecision)}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span>
                Per request:{' '}
                <strong className="font-mono text-slate-200">
                  {formatUsd(result.totalCostPerRequest, true)}
                </strong>
              </span>
              {result.cacheSavingsTotal > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                  Saved {formatUsd(result.cacheSavingsTotal, highPrecision)} via cache
                </span>
              ) : null}
            </div>

            <div className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  Uncached Input (
                  {formatNumber(result.effectiveUncachedInputTokens * result.requestCount)}{' '}
                  tokens)
                </span>
                <span className="font-mono text-slate-100 tabular-nums">
                  {formatUsd(result.totalInputCost, highPrecision)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Cached Input (
                  {formatNumber(result.effectiveCachedInputTokens * result.requestCount)}{' '}
                  tokens)
                </span>
                <span className="font-mono text-slate-100 tabular-nums">
                  {formatUsd(result.totalCachedInputCost, highPrecision)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  Output ({formatNumber(result.outputTokens * result.requestCount)} tokens)
                </span>
                <span className="font-mono text-slate-100 tabular-nums">
                  {formatUsd(result.totalOutputCost, highPrecision)}
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-slate-800/80 bg-[#090d16] p-3 font-mono text-[11px] leading-relaxed text-slate-400">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                <Layers className="h-3 w-3" />
                Calculation Formula
              </div>
              ({formatNumber(result.effectiveUncachedInputTokens)} × $
              {selectedModel.inputPricePerMillion} / 1M) + (
              {formatNumber(result.effectiveCachedInputTokens)} × $
              {selectedModel.supportsCaching
                ? (selectedModel.cachedInputPricePerMillion ?? 0)
                : 0}{' '}
              / 1M) + ({formatNumber(result.outputTokens)} × $
              {selectedModel.outputPricePerMillion} / 1M) ×{' '}
              {formatNumber(result.requestCount)} reqs
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5">
            <h3 className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
              Cost Breakdown by Token Type
            </h3>
            <div className="mt-3 h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={{ stroke: '#1e293b' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${Number(v).toFixed(2)}`}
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
                    formatter={(val) => [formatUsd(Number(val ?? 0), true), 'Estimated Cost']}
                  />
                  <Bar dataKey="cost" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>

      {/* Modal for Custom Model Creation/Editing/Deletion directly from Cost Calculator */}
      {showCustomModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-800 bg-[#0f1623] p-6">
            <CustomModelManager
              customModels={customModels}
              onAddCustomModel={onAddCustomModel}
              onUpdateCustomModel={onUpdateCustomModel}
              onDeleteCustomModel={onDeleteCustomModel}
              onClose={() => setShowCustomModal(false)}
              compact
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
