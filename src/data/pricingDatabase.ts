import type { ModelPricing } from '../types/pricing';

/**
 * Date when all built-in pricing entries were manually verified directly against
 * official provider API pricing documentation. TokenLedger does NOT claim
 * live automatic price syncing; all figures are planning estimates.
 */
export const PRICING_LAST_VERIFIED_DATE = '2026-12-13';

export const DEFAULT_MODELS: ModelPricing[] = [
  // OpenAI — verified via https://developers.openai.com/api/docs/pricing (2026-12-13)
  {
    id: 'openai:gpt-5.4',
    provider: 'openai',
    providerName: 'OpenAI',
    modelId: 'gpt-5.4',
    displayName: 'GPT-5.4',
    inputPricePerMillion: 2.5,
    outputPricePerMillion: 15.0,
    cachedInputPricePerMillion: 0.25,
    supportsCaching: true,
    contextWindow: 1050000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes:
      'Standard short-context tier (<=272K input tokens); >272K billed at $5.00 in / $22.50 out / $0.50 cached.',
  },
  {
    id: 'openai:gpt-5.4-mini',
    provider: 'openai',
    providerName: 'OpenAI',
    modelId: 'gpt-5.4-mini',
    displayName: 'GPT-5.4 mini',
    inputPricePerMillion: 0.75,
    outputPricePerMillion: 4.5,
    cachedInputPricePerMillion: 0.075,
    supportsCaching: true,
    contextWindow: 400000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes: 'Standard tier (max 272K input tokens); Batch API offers a 50% discount.',
  },

  // Anthropic — verified via https://platform.claude.com/docs/en/about-claude/pricing (2026-12-13)
  {
    id: 'anthropic:claude-opus-5-5',
    provider: 'anthropic',
    providerName: 'Anthropic',
    modelId: 'claude-opus-5-5',
    displayName: 'Claude Opus 5.5',
    inputPricePerMillion: 4.0,
    outputPricePerMillion: 20.0,
    cachedInputPricePerMillion: 0.2,
    supportsCaching: true,
    contextWindow: 1000000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes:
      'Cache hit/refresh rate shown ($0.20/1M); cache writes ($5.00/1M 5m, $8.00/1M 1h) excluded.',
  },
  {
    id: 'anthropic:claude-sonnet-5-5',
    provider: 'anthropic',
    providerName: 'Anthropic',
    modelId: 'claude-sonnet-5-5',
    displayName: 'Claude Sonnet 5.5',
    inputPricePerMillion: 2.0,
    outputPricePerMillion: 10.0,
    cachedInputPricePerMillion: 0.1,
    supportsCaching: true,
    contextWindow: 1000000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes:
      'Cache hit/refresh rate shown ($0.10/1M); cache writes ($2.50/1M 5m, $4.00/1M 1h) excluded.',
  },
  {
    id: 'anthropic:claude-haiku-5-5',
    provider: 'anthropic',
    providerName: 'Anthropic',
    modelId: 'claude-haiku-5-5',
    displayName: 'Claude Haiku 5.5',
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    supportsCaching: true,
    contextWindow: 1000000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes:
      'Base tier (prompts <=100K tokens); >100K billed at $0.50 in / $2.50 out / $0.05 cache hit.',
  },

  // Google Gemini — verified via https://aistudio.google.com/docs/pricing (2026-12-13)
  {
    id: 'google:gemini-4-neon',
    provider: 'google',
    providerName: 'Google Gemini',
    modelId: 'gemini-4-neon',
    displayName: 'Gemini 4 Neon',
    inputPricePerMillion: 3.0,
    outputPricePerMillion: 15.0,
    cachedInputPricePerMillion: 0.15,
    supportsCaching: true,
    contextWindow: 1000000,
    pricingSourceUrl: 'https://aistudio.google.com/docs/pricing',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes:
      'Paid Standard tier (output includes thinking tokens); implicit context caching only.',
  },
  {
    id: 'google:gemini-3.8-flash',
    provider: 'google',
    providerName: 'Google Gemini',
    modelId: 'gemini-3.8-flash',
    displayName: 'Gemini 3.8 Flash',
    inputPricePerMillion: 0.75,
    outputPricePerMillion: 3.75,
    cachedInputPricePerMillion: 0.075,
    supportsCaching: true,
    contextWindow: 1048576,
    pricingSourceUrl: 'https://aistudio.google.com/docs/pricing',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes:
      'Paid Standard intro rate through 2026-12-31 ($1.50 in / $7.50 out / $0.15 cached starting 2027-01-01).',
  },

  // DeepSeek — verified via https://api-docs.deepseek.com/quick_start/pricing/ (2026-12-13)
  {
    id: 'deepseek:deepseek-flash',
    provider: 'deepseek',
    providerName: 'DeepSeek',
    modelId: 'deepseek-flash',
    displayName: 'DeepSeek Flash (Peak)',
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 1.2,
    cachedInputPricePerMillion: 0.006,
    supportsCaching: true,
    contextWindow: 1000000,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes:
      'Serves DeepSeek-V4.1-Flash-1017. Peak UTC rate shown (01-04 & 06-10 UTC Mon-Fri); Off-Peak is 50% off.',
  },
  {
    id: 'deepseek:deepseek-v4-pro',
    provider: 'deepseek',
    providerName: 'DeepSeek',
    modelId: 'deepseek-v4-pro',
    displayName: 'DeepSeek V4 Pro (Peak)',
    inputPricePerMillion: 1.32,
    outputPricePerMillion: 3.96,
    cachedInputPricePerMillion: 0.044,
    supportsCaching: true,
    contextWindow: 1000000,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    lastVerifiedDate: PRICING_LAST_VERIFIED_DATE,
    notes:
      'Serves DeepSeek-V4-Pro-0813. Peak UTC rate shown (01-04 & 06-10 UTC Mon-Fri); Off-Peak is 50% off.',
  },
];
