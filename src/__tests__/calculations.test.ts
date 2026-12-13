import { describe, expect, it } from 'vitest';
import { DEFAULT_MODELS } from '../data/pricingDatabase';
import type { ModelPricing } from '../types/pricing';
import {
  calculateTokenCost,
  compareModels,
  simulateMonthlyCost,
  validateCustomModelInput,
} from '../utils/calculations';

const gpt54 = DEFAULT_MODELS.find((m) => m.id === 'openai:gpt-5.4')!;
const claudeSonnet = DEFAULT_MODELS.find((m) => m.id === 'anthropic:claude-sonnet-5-5')!;
const claudeHaiku = DEFAULT_MODELS.find((m) => m.id === 'anthropic:claude-haiku-5-5')!;

const customNoCacheModel: ModelPricing = {
  id: 'custom:local-llama-70b',
  provider: 'custom',
  providerName: 'Self-Hosted',
  modelId: 'llama-3.3-70b-fp8',
  displayName: 'Llama 3.3 70B FP8',
  inputPricePerMillion: 0.6,
  outputPricePerMillion: 0.9,
  supportsCaching: false,
  pricingSourceUrl: 'https://example.com/pricing',
  lastVerifiedDate: '2026-12-13',
  isCustom: true,
};

describe('pricing database curation', () => {
  it('keeps a focused set of 8-10 verified built-in models across major providers', () => {
    expect(DEFAULT_MODELS.length).toBeGreaterThanOrEqual(8);
    expect(DEFAULT_MODELS.length).toBeLessThanOrEqual(10);
    const providers = new Set(DEFAULT_MODELS.map((m) => m.provider));
    expect(providers).toEqual(new Set(['openai', 'anthropic', 'google', 'deepseek']));
  });
});

describe('calculateTokenCost', () => {
  it('computes input-only token cost accurately', () => {
    const result = calculateTokenCost({
      model: gpt54,
      inputTokens: 1_000_000,
      outputTokens: 0,
      cachedInputTokens: 0,
      requestCount: 1,
    });

    expect(result.inputCostPerRequest).toBe(2.5);
    expect(result.outputCostPerRequest).toBe(0);
    expect(result.cachedInputCostPerRequest).toBe(0);
    expect(result.totalCost).toBe(2.5);
  });

  it('computes output-only token cost accurately', () => {
    const result = calculateTokenCost({
      model: gpt54,
      inputTokens: 0,
      outputTokens: 200_000,
      cachedInputTokens: 0,
      requestCount: 1,
    });

    expect(result.inputCostPerRequest).toBe(0);
    expect(result.outputCostPerRequest).toBe(3.0);
    expect(result.totalCost).toBe(3.0);
  });

  it('computes combined input + output cost without floating-point drift', () => {
    const result = calculateTokenCost({
      model: claudeHaiku,
      inputTokens: 1_000_000,
      outputTokens: 400_000,
      requestCount: 1,
    });

    expect(result.inputCostPerRequest).toBe(0.1);
    expect(result.outputCostPerRequest).toBe(0.2);
    expect(result.totalCostPerRequest).toBe(0.3);
    expect(result.totalCost).toBe(0.3);
  });

  it('accounts for cached input tokens separately and calculates cache savings', () => {
    const result = calculateTokenCost({
      model: claudeSonnet,
      inputTokens: 500_000,
      cachedInputTokens: 500_000,
      outputTokens: 100_000,
      requestCount: 1,
    });

    expect(result.effectiveCachedInputTokens).toBe(500_000);
    expect(result.inputCostPerRequest).toBe(1);
    expect(result.cachedInputCostPerRequest).toBe(0.05);
    expect(result.outputCostPerRequest).toBe(1);
    expect(result.totalCostPerRequest).toBe(2.05);
    expect(result.cacheSavingsTotal).toBe(0.95);
  });

  it('handles unsupported cache models properly in single vs comparison mode', () => {
    const singleResult = calculateTokenCost({
      model: customNoCacheModel,
      inputTokens: 500_000,
      cachedInputTokens: 500_000,
      outputTokens: 0,
      requestCount: 1,
      treatUnsupportedCacheAsUncached: false,
    });

    expect(singleResult.effectiveCachedInputTokens).toBe(0);
    expect(singleResult.totalCost).toBe(0.3);

    const compareResult = calculateTokenCost({
      model: customNoCacheModel,
      inputTokens: 500_000,
      cachedInputTokens: 500_000,
      outputTokens: 0,
      requestCount: 1,
      treatUnsupportedCacheAsUncached: true,
    });

    expect(compareResult.effectiveUncachedInputTokens).toBe(1_000_000);
    expect(compareResult.totalCost).toBe(0.6);
  });

  it('scales accurately across multiple requests', () => {
    const result = calculateTokenCost({
      model: gpt54,
      inputTokens: 2_000,
      cachedInputTokens: 1_000,
      outputTokens: 500,
      requestCount: 10_000,
    });

    expect(result.totalCostPerRequest).toBe(0.01275);
    expect(result.totalCost).toBe(127.5);
  });

  it('handles zero-token and zero-request scenarios cleanly', () => {
    const zeroTokens = calculateTokenCost({
      model: gpt54,
      inputTokens: 0,
      cachedInputTokens: 0,
      outputTokens: 0,
      requestCount: 500,
    });
    expect(zeroTokens.totalCost).toBe(0);

    const zeroRequests = calculateTokenCost({
      model: gpt54,
      inputTokens: 5_000,
      outputTokens: 1_000,
      requestCount: 0,
    });
    expect(zeroRequests.totalCostPerRequest).toBeGreaterThan(0);
    expect(zeroRequests.totalCost).toBe(0);
  });

  it('sanitizes negative, NaN, and Infinite inputs to zero', () => {
    const invalidResult = calculateTokenCost({
      model: gpt54,
      inputTokens: -5000,
      cachedInputTokens: Number.NaN,
      outputTokens: Number.POSITIVE_INFINITY,
      requestCount: -10,
    });

    expect(invalidResult.inputTokens).toBe(0);
    expect(invalidResult.cachedInputTokens).toBe(0);
    expect(invalidResult.outputTokens).toBe(0);
    expect(invalidResult.requestCount).toBe(0);
    expect(invalidResult.totalCost).toBe(0);
  });
});

describe('simulateMonthlyCost', () => {
  it('computes daily, monthly, and annual projections with cumulative series', () => {
    const projection = simulateMonthlyCost({
      model: claudeSonnet,
      dailyRequests: 1_000,
      avgInputTokens: 2_000,
      avgCachedInputTokens: 1_000,
      avgOutputTokens: 500,
      usageDaysPerMonth: 30,
    });

    expect(projection.costPerRequest).toBe(0.0091);
    expect(projection.dailyCost).toBe(9.1);
    expect(projection.monthlyCost).toBe(273);
    expect(projection.annualCost).toBe(3276);
    expect(projection.dailyBreakdown).toHaveLength(30);
    expect(projection.dailyBreakdown[29].cumulativeCost).toBe(273);
  });

  it('clamps usage days to [0, 31] and sanitizes negative daily requests', () => {
    const projection = simulateMonthlyCost({
      model: gpt54,
      dailyRequests: -100,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      usageDaysPerMonth: 45,
    });

    expect(projection.usageDaysPerMonth).toBe(31);
    expect(projection.dailyCost).toBe(0);
    expect(projection.monthlyCost).toBe(0);
  });
});

describe('compareModels & custom model validation', () => {
  it('sorts models by estimated cost and identifies the least expensive model', () => {
    const rows = compareModels({
      models: [gpt54, claudeSonnet, claudeHaiku, customNoCacheModel],
      inputTokens: 2_000,
      cachedInputTokens: 1_000,
      outputTokens: 500,
      monthlyRequests: 10_000,
    });

    expect(rows).toHaveLength(4);
    expect(rows[0].model.id).toBe('anthropic:claude-haiku-5-5');
    expect(rows[0].isLeastExpensive).toBe(true);
    expect(rows[0].deltaFromCheapest).toBe(0);

    const customRow = rows.find((r) => r.model.id === customNoCacheModel.id)!;
    expect(customRow.monthlyCost).toBe(22.5);
    expect(rows[rows.length - 1].model.id).toBe('openai:gpt-5.4');
  });

  it('validates custom model inputs and rejects negative prices or malformed URLs', () => {
    const invalid = validateCustomModelInput({
      providerName: '',
      modelId: '',
      inputPricePerMillion: -1,
      outputPricePerMillion: Number.NaN,
      cachedInputPricePerMillion: -0.5,
      pricingSourceUrl: 'not-a-url',
      lastVerifiedDate: '',
    });

    expect(invalid.valid).toBe(false);
    expect(Object.keys(invalid.errors)).toHaveLength(7);

    const valid = validateCustomModelInput({
      providerName: 'Mistral',
      modelId: 'mistral-large-latest',
      inputPricePerMillion: 2.0,
      outputPricePerMillion: 6.0,
      pricingSourceUrl: 'https://mistral.ai/pricing',
      lastVerifiedDate: '2026-12-13',
    });

    expect(valid.valid).toBe(true);
  });
});
