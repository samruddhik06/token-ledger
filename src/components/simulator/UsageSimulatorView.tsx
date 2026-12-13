import { Calendar, DollarSign, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ModelPricing, MonthlyProjectionResult } from '../../types/pricing';
import { formatNumber, formatUsd } from '../../utils/formatters';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { MetricCard } from '../common/MetricCard';
import { NumericField } from '../common/NumericField';

interface UsageSimulatorViewProps {
  allModels: ModelPricing[];
  selectedModelId: string;
  onSelectModelId: (id: string) => void;
  dailyRequests: number;
  onChangeDailyRequests: (val: number) => void;
  avgInputTokens: number;
  onChangeAvgInputTokens: (val: number) => void;
  avgCachedInputTokens: number;
  onChangeAvgCachedInputTokens: (val: number) => void;
  avgOutputTokens: number;
  onChangeAvgOutputTokens: (val: number) => void;
  usageDaysPerMonth: number;
  onChangeUsageDaysPerMonth: (val: number) => void;
  projection: MonthlyProjectionResult;
  highPrecision: boolean;
  showDisclaimers: boolean;
}

export function UsageSimulatorView({
  allModels,
  selectedModelId,
  onSelectModelId,
  dailyRequests,
  onChangeDailyRequests,
  avgInputTokens,
  onChangeAvgInputTokens,
  avgCachedInputTokens,
  onChangeAvgCachedInputTokens,
  avgOutputTokens,
  onChangeAvgOutputTokens,
  usageDaysPerMonth,
  onChangeUsageDaysPerMonth,
  projection,
  highPrecision,
  showDisclaimers,
}: UsageSimulatorViewProps) {
  const selectedModel =
    allModels.find((m) => m.id === selectedModelId) ?? allModels[0];

  return (
    <div className="flex flex-col gap-6">
      {showDisclaimers ? <DisclaimerBanner compact /> : null}

      {/* Daily, Monthly & Annual Expenditure Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          label="Daily Expenditure"
          value={formatUsd(projection.dailyCost, highPrecision)}
          sublabel={`${formatNumber(dailyRequests)} requests / active day`}
          icon={TrendingUp}
          accent="sky"
        />
        <MetricCard
          label="Monthly Expenditure"
          value={formatUsd(projection.monthlyCost, highPrecision)}
          sublabel={`${formatNumber(projection.monthlyRequests)} requests (${usageDaysPerMonth} days)`}
          icon={DollarSign}
          accent="amber"
        />
        <MetricCard
          label="Annual Expenditure"
          value={formatUsd(projection.annualCost)}
          sublabel={`${formatNumber(projection.annualRequests)} requests / 12 months`}
          icon={Calendar}
          accent="emerald"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Simulation Parameters */}
        <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5 xl:col-span-5">
          <div className="border-b border-slate-800/80 pb-3.5">
            <h2 className="text-sm font-semibold text-slate-100">
              Traffic & Token Assumptions
            </h2>
            <p className="text-xs text-slate-400">
              Configure daily request volume, average tokens, and active billing days.
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="sim-model" className="text-xs font-medium text-slate-300">
                Selected Model
              </label>
              <select
                id="sim-model"
                value={selectedModel.id}
                onChange={(e) => onSelectModelId(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500/70"
              >
                {allModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.providerName} — {model.displayName} (${model.inputPricePerMillion}/$
                    {model.outputPricePerMillion})
                  </option>
                ))}
              </select>
            </div>

            <NumericField
              id="sim-daily-reqs"
              label="Daily Requests"
              value={dailyRequests}
              onChange={onChangeDailyRequests}
              min={0}
              step={100}
              unit="req/day"
              presets={[
                { label: '500', value: 500 },
                { label: '5K', value: 5000 },
                { label: '25K', value: 25000 },
                { label: '100K', value: 100000 },
              ]}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumericField
                id="sim-avg-input"
                label="Avg Input Tokens"
                value={avgInputTokens}
                onChange={onChangeAvgInputTokens}
                min={0}
                step={100}
                unit="tokens"
              />
              <NumericField
                id="sim-avg-output"
                label="Avg Output Tokens"
                value={avgOutputTokens}
                onChange={onChangeAvgOutputTokens}
                min={0}
                step={50}
                unit="tokens"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumericField
                id="sim-avg-cached"
                label="Avg Cached Input"
                value={selectedModel.supportsCaching ? avgCachedInputTokens : 0}
                onChange={onChangeAvgCachedInputTokens}
                min={0}
                step={100}
                unit="tokens"
                disabled={!selectedModel.supportsCaching}
                hint={
                  selectedModel.supportsCaching
                    ? 'Cached prefix tokens per call.'
                    : 'Not supported on model.'
                }
              />
              <NumericField
                id="sim-usage-days"
                label="Usage Days / Month"
                value={usageDaysPerMonth}
                onChange={onChangeUsageDaysPerMonth}
                min={1}
                max={31}
                step={1}
                unit="days"
                presets={[
                  { label: '22d', value: 22 },
                  { label: '30d', value: 30 },
                ]}
              />
            </div>
          </div>
        </section>

        {/* Single Useful Usage Projection Chart */}
        <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Cumulative Monthly Usage Projection
              </h3>
              <p className="text-xs text-slate-400">
                Cumulative spend over {usageDaysPerMonth} days at{' '}
                {formatUsd(projection.dailyCost, highPrecision)}/day (
                {formatUsd(projection.costPerRequest, true)}/req).
              </p>
            </div>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={projection.dailyBreakdown}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="simCumGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: '#1e293b' }}
                  tickLine={false}
                  tickFormatter={(d) => `D${d}`}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${Number(v).toLocaleString()}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b111d',
                    borderColor: '#1e293b',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: '#e2e8f0',
                  }}
                  labelFormatter={(d) => `Day ${d}`}
                  formatter={(val) => [
                    formatUsd(Number(val ?? 0), highPrecision),
                    'Cumulative Spend',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="cumulativeCost"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#simCumGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
