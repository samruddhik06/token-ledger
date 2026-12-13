export type BuiltInProviderId = 'openai' | 'anthropic' | 'google' | 'deepseek';

export type NavSection =
  | 'overview'
  | 'calculator'
  | 'comparison'
  | 'simulator'
  | 'settings';

export interface ModelPricing {
  /** Unique internal key, e.g. "openai:gpt-5.4" or "custom:abc123" */
  id: string;
  /** Provider key ("openai", "anthropic", "google", "deepseek", or "custom") */
  provider: BuiltInProviderId | 'custom';
  /** Display name of the provider */
  providerName: string;
  /** Exact API model identifier */
  modelId: string;
  /** Human-friendly label */
  displayName: string;
  /** USD per 1,000,000 standard input tokens */
  inputPricePerMillion: number;
  /** USD per 1,000,000 output tokens */
  outputPricePerMillion: number;
  /** Optional USD per 1,000,000 cached input tokens */
  cachedInputPricePerMillion?: number;
  /** Whether prompt/context caching pricing is supported */
  supportsCaching: boolean;
  /** Optional context window in tokens */
  contextWindow?: number;
  /** Official pricing documentation URL */
  pricingSourceUrl: string;
  /** ISO date string (YYYY-MM-DD) when pricing was last verified */
  lastVerifiedDate: string;
  /** Optional tier or billing caveat */
  notes?: string;
  /** True for user-created custom models */
  isCustom?: boolean;
}

export interface CustomModelInput {
  providerName: string;
  modelId: string;
  displayName?: string;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion?: number;
  pricingSourceUrl: string;
  lastVerifiedDate: string;
  notes?: string;
}

export interface CalculationInput {
  model: ModelPricing;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens?: number;
  requestCount: number;
  /**
   * When comparing heterogeneous models on the same workload, models without
   * caching support process cachedInputTokens at their standard input rate.
   */
  treatUnsupportedCacheAsUncached?: boolean;
}

export interface CostCalculationResult {
  modelId: string;
  providerName: string;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  requestCount: number;
  effectiveUncachedInputTokens: number;
  effectiveCachedInputTokens: number;
  inputCostPerRequest: number;
  cachedInputCostPerRequest: number;
  outputCostPerRequest: number;
  totalCostPerRequest: number;
  totalInputCost: number;
  totalCachedInputCost: number;
  totalOutputCost: number;
  totalCost: number;
  cacheSavingsTotal: number;
}

export interface MonthlySimulationInput {
  model: ModelPricing;
  dailyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  avgCachedInputTokens?: number;
  usageDaysPerMonth: number;
}

export interface DailyProjectionPoint {
  day: number;
  label: string;
  dailyCost: number;
  cumulativeCost: number;
}

export interface MonthlyProjectionResult {
  model: ModelPricing;
  dailyRequests: number;
  usageDaysPerMonth: number;
  monthlyRequests: number;
  annualRequests: number;
  costPerRequest: number;
  dailyCost: number;
  monthlyCost: number;
  annualCost: number;
  dailyBreakdown: DailyProjectionPoint[];
}

export interface ModelComparisonRow {
  model: ModelPricing;
  calculation: CostCalculationResult;
  costPerRequest: number;
  monthlyCost: number;
  deltaFromCheapest: number;
  percentMoreExpensive: number;
  isLeastExpensive: boolean;
}

export interface SavedCalculation {
  id: string;
  name: string;
  createdAt: string;
  modelId: string;
  modelDisplayName: string;
  providerName: string;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  requestCount: number;
  totalCost: number;
  costPerRequest: number;
}

export interface AppSettings {
  defaultUsageDaysPerMonth: number;
  highPrecisionPerRequest: boolean;
  showPricingDisclaimers: boolean;
}
