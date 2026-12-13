# TokenLedger — AI API Cost Estimator

[![CI](https://github.com/samruddhik06/token-ledger/actions/workflows/ci.yml/badge.svg)](https://github.com/samruddhik06/token-ledger/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**TokenLedger** is a focused, client-side developer utility for estimating, comparing, and projecting AI model API costs across OpenAI, Anthropic, Google Gemini, DeepSeek, and custom endpoints.

---

## Problem Statement

LLM API billing depends on separate rates for input tokens, cached input tokens, and output tokens—where output tokens are typically 4x–10x more expensive than input tokens. Small per-request differences compound rapidly at production request volumes. TokenLedger provides a clean, offline-ready estimator with exact arithmetic and verifiable provider rate cards.

---

## Features

1. **Overview**
   - Summary cards for **Monthly Estimated Expenditure**, **Average Cost per Request**, and **Selected Model**
   - Cumulative monthly spending projection chart
   - Recent saved calculation snapshots (click to reload into the calculator)

2. **Cost Calculator**
   - Provider and model selection (built-in + custom models)
   - Input tokens, output tokens, optional cached input tokens (where supported), and request count
   - Live per-request cost, batch total cost, cache savings, exact formula breakdown, and Input vs. Output chart
   - Inline custom model manager modal

3. **Model Comparison**
   - Side-by-side comparison across multiple models using identical token and request inputs
   - Displays input, cached input, and output rates alongside per-request and total estimated costs
   - Highlights the least expensive model for the workload (noting that cost does not imply quality or latency)
   - Bar chart comparison and **CSV export**

4. **Usage Simulator**
   - Configurable daily requests, average input/cached/output tokens, active usage days per month (`1–31`), and selected model
   - **Daily**, **Monthly**, and **Annual** expenditure cards paired with a cumulative monthly projection chart

5. **Settings & Pricing Audit**
   - Compact custom model manager (add, edit, delete custom models persisted in `localStorage`)
   - Display precision and disclaimer preferences
   - Audited registry of 9 verified built-in models with official documentation links

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4
- **Charts & Icons**: Recharts, Lucide React
- **Testing**: Vitest, React Testing Library, JSDOM
- **Linting**: Oxlint
- **Persistence**: Browser `localStorage`

---

## Architecture Overview

Calculation logic and pricing data are cleanly separated from React UI components:

```text
src/
├── types/
│   └── pricing.ts              # TypeScript interfaces for models, calculations, and projections
├── data/
│   └── pricingDatabase.ts      # 9 manually verified built-in models (OpenAI, Anthropic, Gemini, DeepSeek)
├── utils/
│   ├── calculations.ts         # BigInt picodollar-precision math, validation, comparisons, projections
│   ├── formatters.ts           # Currency and compact token formatters
│   ├── storage.ts              # Safe localStorage persistence + sample snapshots
│   └── exportReports.ts        # Model comparison CSV export
└── components/
    ├── common/                 # Reusable MetricCard, NumericField, DisclaimerBanner
    ├── layout/                 # Responsive Sidebar and TopBar
    ├── overview/               # Overview dashboard
    ├── calculator/             # Cost Calculator view
    ├── comparison/             # Model Comparison matrix, chart, and CSV export
    ├── simulator/              # Usage Simulator view
    ├── models/                 # Reusable CustomModelManager (used in Calculator & Settings)
    └── settings/               # Combined Settings, Custom Models, and Pricing Audit view
```

### Precision Financial Math
To avoid IEEE-754 floating-point drift (e.g. `0.1 + 0.2 = 0.30000000000000004`), `src/utils/calculations.ts` converts per-million USD rates into integer picodollars per token (`1 USD = 1e12 picodollars`) and executes intermediate multiplications with `BigInt`.

---

## Pricing Calculation Formula

For each request:

$$\text{Cost}_{\text{req}} = \frac{T_{\text{input}} \times P_{\text{input}}}{1{,}000{,}000} + \frac{T_{\text{cached}} \times P_{\text{cached}}}{1{,}000{,}000} + \frac{T_{\text{output}} \times P_{\text{output}}}{1{,}000{,}000}$$

For $N$ requests:

$$\text{Total Cost} = \text{Cost}_{\text{req}} \times N$$

- Models without caching support ignore cached tokens in single-model mode and treat cached workload tokens as uncached input tokens in multi-model comparison so comparisons remain fair.

---

## Pricing Data Sources

All built-in rates in [`src/data/pricingDatabase.ts`](./src/data/pricingDatabase.ts) are **estimates** manually verified on **2026-12-13** against official provider documentation:

| Provider | Official Documentation |
| --- | --- |
| **OpenAI** | https://developers.openai.com/api/docs/pricing |
| **Anthropic** | https://platform.claude.com/docs/en/about-claude/pricing |
| **Google Gemini** | https://aistudio.google.com/docs/pricing |
| **DeepSeek** | https://api-docs.deepseek.com/quick_start/pricing/ |

> TokenLedger does **not** perform live price scraping or automatic synchronization. Verify official provider documentation before finalizing production budgets.

---

## Installation & Running Locally

```bash
git clone https://github.com/samruddhik06/token-ledger.git
cd token-ledger
npm install
npm run dev
```

Open the local URL printed by Vite (`http://localhost:5173`).

### Verification Commands

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

---

## Limitations & Future Improvements

- **Static Rate Snapshot**: Built-in prices reflect standard/peak tiers as of `2026-12-13` rather than live API billing feeds.
- **Browser-Scoped Storage**: Saved calculations and custom models are stored locally in browser `localStorage`.
- **Future Ideas**: Optional JSON workspace export/import and Batch API discount toggles.

---

## License

MIT License — see [LICENSE](./LICENSE).
