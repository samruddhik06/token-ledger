import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_MODELS } from '../data/pricingDatabase';
import type { ModelPricing } from '../types/pricing';
import { compareModels } from '../utils/calculations';
import { buildComparisonCsv } from '../utils/exportReports';
import {
  loadCustomModels,
  resetAllWorkspaceData,
  saveCustomModels,
} from '../utils/storage';

describe('custom model persistence and CSV export', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists, updates, and resets custom models in localStorage', () => {
    expect(loadCustomModels()).toEqual([]);

    const customModel: ModelPricing = {
      id: 'custom:together-qwen-72b',
      provider: 'custom',
      providerName: 'Together AI',
      modelId: 'Qwen/Qwen2.5-72B-Instruct-Turbo',
      displayName: 'Qwen 2.5 72B Turbo',
      inputPricePerMillion: 1.2,
      outputPricePerMillion: 1.2,
      cachedInputPricePerMillion: 0.3,
      supportsCaching: true,
      pricingSourceUrl: 'https://www.together.ai/pricing',
      lastVerifiedDate: '2026-12-13',
      isCustom: true,
    };

    saveCustomModels([customModel]);
    const loaded = loadCustomModels();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].modelId).toBe('Qwen/Qwen2.5-72B-Instruct-Turbo');

    saveCustomModels([{ ...customModel, outputPricePerMillion: 1.5 }]);
    expect(loadCustomModels()[0].outputPricePerMillion).toBe(1.5);

    resetAllWorkspaceData();
    expect(loadCustomModels()).toEqual([]);
  });

  it('generates valid comparison CSV with workload assumptions and estimates disclaimer', () => {
    const model = DEFAULT_MODELS[0];
    const comparisonRows = compareModels({
      models: DEFAULT_MODELS.slice(0, 3),
      inputTokens: 2000,
      cachedInputTokens: 500,
      outputTokens: 600,
      monthlyRequests: 30000,
    });

    const csv = buildComparisonCsv(comparisonRows, {
      inputTokens: 2000,
      cachedInputTokens: 500,
      outputTokens: 600,
      monthlyRequests: 30000,
    });
    expect(csv).toContain('Provider,Model Name,Model Identifier');
    expect(csv).toContain(model.modelId);
    expect(csv).toContain('Estimates Only');
  });
});
