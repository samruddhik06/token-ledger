import { ArrowRight, Cpu, DollarSign, Trash2, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  ModelPricing,
  MonthlyProjectionResult,
  NavSection,
  SavedCalculation,
} from '../../types/pricing';
import { formatNumber, formatUsd } from '../../utils/formatters';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { MetricCard } from '../common/MetricCard';

interface OverviewDashboardProps {
  selectedModel: ModelPricing;
  projection: MonthlyProjectionResult;
  savedCalculations: SavedCalculation[];
  onDeleteSavedCalculation: (id: string) => void;
  onLoadSavedCalculation: (calc: SavedCalculation) => void;
  onNavigate: (section: NavSection) => void;
  highPrecision: boolean;
  showDisclaimers: boolean;
}

export function OverviewDashboard({
  selectedModel,
  projection,
  savedCalculations,
  onDeleteSavedCalculation,
  onLoadSavedCalculation,
  onNavigate,
  highPrecision,
  showDisclaimers,
}: OverviewDashboardProps) {
  return (
    <div className="flex flex-col gap-6">
      {showDisclaimers ? <DisclaimerBanner compact /> : null}

      {/* Three Core Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          label="Monthly Estimated Expenditure"
          value={formatUsd(projection.monthlyCost, highPrecision)}
          sublabel={`${formatNumber(projection.monthlyRequests)} requests over ${projection.usageDaysPerMonth} days`}
          icon={DollarSign}
          accent="sky"
          onClick={() => onNavigate('simulator')}
        />
        <MetricCard
          label="Average Cost per Request"
          value={formatUsd(projection.costPerRequest, true)}
          sublabel={`${formatUsd(projection.dailyCost, highPrecision)} daily · ${formatUsd(projection.annualCost)}/yr`}
          icon={TrendingUp}
          accent="amber"
          onClick={() => onNavigate('calculator')}
        />
        <MetricCard
          label="Selected Model"
          value={selectedModel.displayName}
          sublabel={`${selectedModel.providerName} · ${selectedModel.modelId}`}
          icon={Cpu}
          accent="violet"
          onClick={() => onNavigate('comparison')}
        />
      </div>

      {/* Monthly Spending Chart + Recent Saved Calculations */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Monthly Spending Projection
              </h2>
              <p className="text-xs text-slate-400">
                Cumulative spend across {projection.usageDaysPerMonth} active days using{' '}
                <span className="font-mono text-sky-300">{selectedModel.modelId}</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300"
            >
              Adjust Simulation
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={projection.dailyBreakdown}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="overviewGrad" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#overviewGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3 text-xs">
            <span className="text-slate-400">
              Explore detailed unit costs or benchmark alternatives:
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('calculator')}
                className="font-medium text-sky-400 hover:text-sky-300"
              >
                Cost Calculator →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('comparison')}
                className="font-medium text-emerald-400 hover:text-emerald-300"
              >
                Compare Models →
              </button>
            </div>
          </div>
        </section>

        {/* Recent Saved Calculations */}
        <section className="rounded-xl border border-slate-800/90 bg-[#0f1623] p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Recent Saved Calculations
              </h2>
              <p className="text-xs text-slate-400">
                Click any item to load its workload into Cost Calculator.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="text-xs font-medium text-sky-400 hover:text-sky-300"
            >
              + New
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            {savedCalculations.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
                No saved calculations yet. Save any estimate from Cost Calculator.
              </div>
            ) : (
              savedCalculations.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="group flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0b111d] p-3 transition-colors hover:border-slate-700"
                >
                  <button
                    type="button"
                    onClick={() => onLoadSavedCalculation(item)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-xs font-medium text-slate-100 group-hover:text-sky-300">
                      {item.name}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                      {item.modelDisplayName} · {formatNumber(item.requestCount)} reqs ·{' '}
                      {formatNumber(item.inputTokens)} in / {formatNumber(item.outputTokens)}{' '}
                      out
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-100 tabular-nums">
                      {formatUsd(item.totalCost, highPrecision)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedCalculation(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
