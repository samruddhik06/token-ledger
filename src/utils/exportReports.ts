import type { ModelComparisonRow } from '../types/pricing';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildComparisonCsv(
  rows: ModelComparisonRow[],
  assumptions: {
    inputTokens: number;
    cachedInputTokens: number;
    outputTokens: number;
    monthlyRequests: number;
  },
): string {
  const headers = [
    'Provider',
    'Model Name',
    'Model Identifier',
    'Input $/1M',
    'Cached Input $/1M',
    'Output $/1M',
    'Supports Caching',
    'Estimated Cost/Request (USD)',
    'Estimated Monthly Cost (USD)',
    'Delta vs Least Expensive (USD)',
    'Percent Above Least Expensive (%)',
    'Least Expensive for Workload',
    'Pricing Last Verified',
    'Pricing Source URL',
  ];

  const lines = [
    '# TokenLedger Model Comparison Export (Estimates Only)',
    `# Workload Assumptions: ${assumptions.inputTokens} uncached input tokens, ${assumptions.cachedInputTokens} cached input tokens, ${assumptions.outputTokens} output tokens, ${assumptions.monthlyRequests} monthly requests`,
    '# Note: Least expensive option reflects estimated token cost only and does not imply superior model quality or capability.',
    headers.map(escapeCsvCell).join(','),
  ];

  for (const row of rows) {
    lines.push(
      [
        row.model.providerName,
        row.model.displayName,
        row.model.modelId,
        row.model.inputPricePerMillion,
        row.model.supportsCaching && row.model.cachedInputPricePerMillion !== undefined
          ? row.model.cachedInputPricePerMillion
          : 'N/A',
        row.model.outputPricePerMillion,
        row.model.supportsCaching ? 'Yes' : 'No',
        row.costPerRequest.toFixed(8),
        row.monthlyCost.toFixed(4),
        row.deltaFromCheapest.toFixed(4),
        row.percentMoreExpensive.toFixed(2),
        row.isLeastExpensive ? 'Yes' : 'No',
        row.model.lastVerifiedDate,
        row.model.pricingSourceUrl,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }

  return lines.join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
