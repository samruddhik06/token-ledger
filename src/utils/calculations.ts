import type {
  CalculationInput,
  CostCalculationResult,
  CustomModelInput,
  DailyProjectionPoint,
  ModelComparisonRow,
  ModelPricing,
  MonthlyProjectionResult,
  MonthlySimulationInput,
} from '../types/pricing';

/** 1 USD = 1,000,000,000,000 picodollars (1e12). */
const PICODOLLARS_PER_USD = 1_000_000_000_000n;
const NANO_ROUNDING_OFFSET = 500n;
const NANODOLLARS_PER_USD = 1_000_000_000n;

function pricePerMillionToPicoPerToken(pricePerMillion: number): bigint {
  const safePrice = sanitizePrice(pricePerMillion);
  return BigInt(Math.round(safePrice * 1_000_000));
}

function picodollarsToUsd(pico: bigint): number {
  if (pico <= 0n) return 0;
  const nano = (pico + NANO_ROUNDING_OFFSET) / 1000n;
  const whole = nano / NANODOLLARS_PER_USD;
  const frac = nano % NANODOLLARS_PER_USD;
  return Number(`${whole}.${frac.toString().padStart(9, '0')}`);
}

export function sanitizeTokenCount(value: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.round(value);
}

export function sanitizeRequestCount(value: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.round(value);
}

export function sanitizePrice(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return value;
}

export function sanitizeUsageDays(value: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.min(31, Math.round(value));
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateCustomModelInput(input: CustomModelInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.providerName.trim()) {
    errors.providerName = 'Provider name is required.';
  }
  if (!input.modelId.trim()) {
    errors.modelId = 'Exact model identifier is required.';
  }
  if (!Number.isFinite(input.inputPricePerMillion) || input.inputPricePerMillion < 0) {
    errors.inputPricePerMillion = 'Input price per 1M tokens must be 0 or greater.';
  }
  if (!Number.isFinite(input.outputPricePerMillion) || input.outputPricePerMillion < 0) {
    errors.outputPricePerMillion = 'Output price per 1M tokens must be 0 or greater.';
  }
  if (
    input.cachedInputPricePerMillion !== undefined &&
    (!Number.isFinite(input.cachedInputPricePerMillion) || input.cachedInputPricePerMillion < 0)
  ) {
    errors.cachedInputPricePerMillion = 'Cached input price must be 0 or greater.';
  }
  if (!input.pricingSourceUrl.trim()) {
    errors.pricingSourceUrl = 'Pricing source URL is required for auditability.';
  } else {
    try {
      const parsed = new URL(input.pricingSourceUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.pricingSourceUrl = 'Pricing source URL must start with http:// or https://.';
      }
    } catch {
      errors.pricingSourceUrl = 'Enter a valid pricing documentation URL.';
    }
  }
  if (!input.lastVerifiedDate.trim()) {
    errors.lastVerifiedDate = 'Last verified date is required.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Computes exact per-request and total API token costs using BigInt picodollar math.
 */
export function calculateTokenCost(input: CalculationInput): CostCalculationResult {
  const { model, treatUnsupportedCacheAsUncached = false } = input;

  const inputTokens = sanitizeTokenCount(input.inputTokens);
  const rawCachedTokens = sanitizeTokenCount(input.cachedInputTokens ?? 0);
  const outputTokens = sanitizeTokenCount(input.outputTokens);
  const requestCount = sanitizeRequestCount(input.requestCount);

  const cachingAvailable =
    model.supportsCaching &&
    typeof model.cachedInputPricePerMillion === 'number' &&
    Number.isFinite(model.cachedInputPricePerMillion) &&
    model.cachedInputPricePerMillion >= 0;

  const effectiveCachedInputTokens = cachingAvailable ? rawCachedTokens : 0;
  const effectiveUncachedInputTokens =
    !cachingAvailable && treatUnsupportedCacheAsUncached
      ? inputTokens + rawCachedTokens
      : inputTokens;

  const inputPicoPerToken = pricePerMillionToPicoPerToken(model.inputPricePerMillion);
  const cachedPicoPerToken = cachingAvailable
    ? pricePerMillionToPicoPerToken(model.cachedInputPricePerMillion!)
    : 0n;
  const outputPicoPerToken = pricePerMillionToPicoPerToken(model.outputPricePerMillion);

  const reqInputPico = BigInt(effectiveUncachedInputTokens) * inputPicoPerToken;
  const reqCachedPico = BigInt(effectiveCachedInputTokens) * cachedPicoPerToken;
  const reqOutputPico = BigInt(outputTokens) * outputPicoPerToken;
  const reqTotalPico = reqInputPico + reqCachedPico + reqOutputPico;

  const reqBig = BigInt(requestCount);
  const totalInputPico = reqInputPico * reqBig;
  const totalCachedPico = reqCachedPico * reqBig;
  const totalOutputPico = reqOutputPico * reqBig;
  const totalPico = reqTotalPico * reqBig;

  const diffPerCachedToken =
    cachingAvailable && inputPicoPerToken > cachedPicoPerToken
      ? inputPicoPerToken - cachedPicoPerToken
      : 0n;
  const cacheSavingsPico = BigInt(effectiveCachedInputTokens) * diffPerCachedToken * reqBig;

  return {
    modelId: model.modelId,
    providerName: model.providerName,
    inputTokens,
    cachedInputTokens: rawCachedTokens,
    outputTokens,
    requestCount,
    effectiveUncachedInputTokens,
    effectiveCachedInputTokens,
    inputCostPerRequest: picodollarsToUsd(reqInputPico),
    cachedInputCostPerRequest: picodollarsToUsd(reqCachedPico),
    outputCostPerRequest: picodollarsToUsd(reqOutputPico),
    totalCostPerRequest: picodollarsToUsd(reqTotalPico),
    totalInputCost: picodollarsToUsd(totalInputPico),
    totalCachedInputCost: picodollarsToUsd(totalCachedPico),
    totalOutputCost: picodollarsToUsd(totalOutputPico),
    totalCost: picodollarsToUsd(totalPico),
    cacheSavingsTotal: picodollarsToUsd(cacheSavingsPico),
  };
}

/**
 * Simulates daily, monthly, and annual expenditure along with a cumulative daily series.
 */
export function simulateMonthlyCost(input: MonthlySimulationInput): MonthlyProjectionResult {
  const dailyRequests = sanitizeRequestCount(input.dailyRequests);
  const avgInputTokens = sanitizeTokenCount(input.avgInputTokens);
  const avgOutputTokens = sanitizeTokenCount(input.avgOutputTokens);
  const avgCachedInputTokens = sanitizeTokenCount(input.avgCachedInputTokens ?? 0);
  const usageDaysPerMonth = sanitizeUsageDays(input.usageDaysPerMonth);

  const singleRequest = calculateTokenCost({
    model: input.model,
    inputTokens: avgInputTokens,
    cachedInputTokens: avgCachedInputTokens,
    outputTokens: avgOutputTokens,
    requestCount: 1,
  });

  const dailyCalc = calculateTokenCost({
    model: input.model,
    inputTokens: avgInputTokens,
    cachedInputTokens: avgCachedInputTokens,
    outputTokens: avgOutputTokens,
    requestCount: dailyRequests,
  });

  const monthlyRequests = dailyRequests * usageDaysPerMonth;
  const monthlyCalc = calculateTokenCost({
    model: input.model,
    inputTokens: avgInputTokens,
    cachedInputTokens: avgCachedInputTokens,
    outputTokens: avgOutputTokens,
    requestCount: monthlyRequests,
  });

  const annualRequests = monthlyRequests * 12;
  const annualCalc = calculateTokenCost({
    model: input.model,
    inputTokens: avgInputTokens,
    cachedInputTokens: avgCachedInputTokens,
    outputTokens: avgOutputTokens,
    requestCount: annualRequests,
  });

  const inputPicoPerToken = pricePerMillionToPicoPerToken(input.model.inputPricePerMillion);
  const cachingAvailable =
    input.model.supportsCaching && typeof input.model.cachedInputPricePerMillion === 'number';
  const cachedPicoPerToken = cachingAvailable
    ? pricePerMillionToPicoPerToken(input.model.cachedInputPricePerMillion!)
    : 0n;
  const outputPicoPerToken = pricePerMillionToPicoPerToken(input.model.outputPricePerMillion);

  const dailyReqBig = BigInt(dailyRequests);
  const dailyTotalPico =
    (BigInt(singleRequest.effectiveUncachedInputTokens) * inputPicoPerToken +
      BigInt(singleRequest.effectiveCachedInputTokens) * cachedPicoPerToken +
      BigInt(avgOutputTokens) * outputPicoPerToken) *
    dailyReqBig;

  const dailyBreakdown: DailyProjectionPoint[] = [];
  let runningPico = 0n;
  for (let day = 1; day <= usageDaysPerMonth; day += 1) {
    runningPico += dailyTotalPico;
    dailyBreakdown.push({
      day,
      label: `Day ${day}`,
      dailyCost: picodollarsToUsd(dailyTotalPico),
      cumulativeCost: picodollarsToUsd(runningPico),
    });
  }

  return {
    model: input.model,
    dailyRequests,
    usageDaysPerMonth,
    monthlyRequests,
    annualRequests,
    costPerRequest: singleRequest.totalCostPerRequest,
    dailyCost: dailyCalc.totalCost,
    monthlyCost: monthlyCalc.totalCost,
    annualCost: annualCalc.totalCost,
    dailyBreakdown,
  };
}

/**
 * Compares multiple models for an identical workload and identifies the least expensive option.
 * Note: Lowest estimated cost reflects token pricing only, not model quality or latency.
 */
export function compareModels(params: {
  models: ModelPricing[];
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens?: number;
  monthlyRequests: number;
}): ModelComparisonRow[] {
  const { models, inputTokens, outputTokens, cachedInputTokens = 0, monthlyRequests } = params;
  if (models.length === 0) return [];

  const sanitizedMonthlyRequests = sanitizeRequestCount(monthlyRequests);

  const computed = models.map((model) => {
    const calculation = calculateTokenCost({
      model,
      inputTokens,
      outputTokens,
      cachedInputTokens,
      requestCount: sanitizedMonthlyRequests,
      treatUnsupportedCacheAsUncached: true,
    });
    return {
      model,
      calculation,
      costPerRequest: calculation.totalCostPerRequest,
      monthlyCost: calculation.totalCost,
    };
  });

  const minMonthlyPico = computed.reduce((min, item) => {
    const pico = BigInt(Math.round(item.monthlyCost * Number(PICODOLLARS_PER_USD)));
    return pico < min ? pico : min;
  }, BigInt(Math.round(computed[0].monthlyCost * Number(PICODOLLARS_PER_USD))));

  const minMonthlyCost = picodollarsToUsd(minMonthlyPico);

  return computed
    .map((item) => {
      const deltaPico =
        BigInt(Math.round(item.monthlyCost * Number(PICODOLLARS_PER_USD))) - minMonthlyPico;
      const deltaFromCheapest = picodollarsToUsd(deltaPico > 0n ? deltaPico : 0n);
      const percentMoreExpensive =
        minMonthlyCost > 0
          ? Number((((item.monthlyCost - minMonthlyCost) / minMonthlyCost) * 100).toFixed(2))
          : 0;

      return {
        ...item,
        deltaFromCheapest,
        percentMoreExpensive,
        isLeastExpensive: item.monthlyCost === minMonthlyCost,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}
