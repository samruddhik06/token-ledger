import { DEFAULT_MODELS } from '../data/pricingDatabase';
import type { AppSettings, ModelPricing, SavedCalculation } from '../types/pricing';

export const STORAGE_KEYS = {
  CUSTOM_MODELS: 'tokenledger:custom_models:v1',
  SAVED_CALCULATIONS: 'tokenledger:saved_calculations:v1',
  SETTINGS: 'tokenledger:settings:v1',
  SELECTED_COMPARISON_IDS: 'tokenledger:comparison_ids:v1',
  SIMULATOR_STATE: 'tokenledger:simulator_state:v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  defaultUsageDaysPerMonth: 30,
  highPrecisionPerRequest: true,
  showPricingDisclaimers: true,
};

export const DEFAULT_SAMPLE_CALCULATIONS: SavedCalculation[] = [
  {
    id: 'sample-rag-support',
    name: 'Customer Support RAG Pipeline',
    createdAt: '2026-12-13T09:30:00.000Z',
    modelId: 'openai:gpt-5.4-mini',
    modelDisplayName: 'GPT-5.4 mini',
    providerName: 'OpenAI',
    inputTokens: 2400,
    cachedInputTokens: 1600,
    outputTokens: 450,
    requestCount: 15000,
    totalCost: 59.175,
    costPerRequest: 0.003945,
  },
  {
    id: 'sample-code-review',
    name: 'PR Code Review Agent',
    createdAt: '2026-12-13T11:15:00.000Z',
    modelId: 'anthropic:claude-sonnet-5-5',
    modelDisplayName: 'Claude Sonnet 5.5',
    providerName: 'Anthropic',
    inputTokens: 6000,
    cachedInputTokens: 2500,
    outputTokens: 1400,
    requestCount: 3000,
    totalCost: 78.75,
    costPerRequest: 0.02625,
  },
  {
    id: 'sample-triage-classifier',
    name: 'High-Volume Ticket Classifier',
    createdAt: '2026-12-13T12:00:00.000Z',
    modelId: 'anthropic:claude-haiku-5-5',
    modelDisplayName: 'Claude Haiku 5.5',
    providerName: 'Anthropic',
    inputTokens: 1200,
    cachedInputTokens: 800,
    outputTokens: 180,
    requestCount: 50000,
    totalCost: 10.9,
    costPerRequest: 0.000218,
  },
];

export const DEFAULT_COMPARISON_MODEL_IDS: string[] = [
  'openai:gpt-5.4',
  'openai:gpt-5.4-mini',
  'anthropic:claude-sonnet-5-5',
  'anthropic:claude-haiku-5-5',
  'google:gemini-3.8-flash',
  'deepseek:deepseek-flash',
];

export interface SimulatorPersistedState {
  modelId: string;
  dailyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  avgCachedInputTokens: number;
  usageDaysPerMonth: number;
}

export const DEFAULT_SIMULATOR_STATE: SimulatorPersistedState = {
  modelId: 'anthropic:claude-sonnet-5-5',
  dailyRequests: 5000,
  avgInputTokens: 2500,
  avgOutputTokens: 700,
  avgCachedInputTokens: 1000,
  usageDaysPerMonth: 30,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function loadCustomModels(): ModelPricing[] {
  const parsed = safeReadJson<ModelPricing[]>(STORAGE_KEYS.CUSTOM_MODELS, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (m) =>
      m &&
      typeof m.id === 'string' &&
      typeof m.modelId === 'string' &&
      typeof m.inputPricePerMillion === 'number' &&
      typeof m.outputPricePerMillion === 'number',
  );
}

export function saveCustomModels(models: ModelPricing[]): void {
  safeWriteJson(STORAGE_KEYS.CUSTOM_MODELS, models);
}

export function loadSavedCalculations(): SavedCalculation[] {
  const parsed = safeReadJson<SavedCalculation[] | null>(
    STORAGE_KEYS.SAVED_CALCULATIONS,
    null,
  );
  if (parsed === null) return DEFAULT_SAMPLE_CALCULATIONS;
  return Array.isArray(parsed) ? parsed : DEFAULT_SAMPLE_CALCULATIONS;
}

export function saveSavedCalculations(items: SavedCalculation[]): void {
  safeWriteJson(STORAGE_KEYS.SAVED_CALCULATIONS, items);
}

export function loadSettings(): AppSettings {
  const parsed = safeReadJson<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, {});
  return {
    ...DEFAULT_SETTINGS,
    ...parsed,
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWriteJson(STORAGE_KEYS.SETTINGS, settings);
}

export function loadComparisonModelIds(): string[] {
  const parsed = safeReadJson<string[] | null>(STORAGE_KEYS.SELECTED_COMPARISON_IDS, null);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return DEFAULT_COMPARISON_MODEL_IDS;
  }
  const customModels = loadCustomModels();
  const validIds = new Set([
    ...DEFAULT_MODELS.map((m) => m.id),
    ...customModels.map((m) => m.id),
  ]);
  const filtered = parsed.filter((id) => validIds.has(id));
  return filtered.length > 0 ? filtered : DEFAULT_COMPARISON_MODEL_IDS;
}

export function saveComparisonModelIds(ids: string[]): void {
  safeWriteJson(STORAGE_KEYS.SELECTED_COMPARISON_IDS, ids);
}

export function loadSimulatorState(): SimulatorPersistedState {
  const parsed = safeReadJson<Partial<SimulatorPersistedState>>(
    STORAGE_KEYS.SIMULATOR_STATE,
    {},
  );
  const merged = {
    ...DEFAULT_SIMULATOR_STATE,
    ...parsed,
  };
  const validModelExists = DEFAULT_MODELS.some((m) => m.id === merged.modelId);
  if (!validModelExists && !merged.modelId.startsWith('custom:')) {
    merged.modelId = DEFAULT_SIMULATOR_STATE.modelId;
  }
  return merged;
}

export function saveSimulatorState(state: SimulatorPersistedState): void {
  safeWriteJson(STORAGE_KEYS.SIMULATOR_STATE, state);
}

export function resetAllWorkspaceData(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage errors
  }
}
