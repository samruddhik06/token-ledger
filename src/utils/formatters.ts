/**
 * Formats USD monetary amounts with context-appropriate precision:
 * - Zero -> "$0.00"
 * - Micro-costs (< $0.01) -> up to 6 significant decimals (e.g. "$0.000425")
 * - Sub-dollar (< $1) -> 4 decimals (e.g. "$0.1450")
 * - Standard (>= $1) -> 2 decimals with grouping (e.g. "$1,248.50")
 */
export function formatUsd(amount: number, highPrecision = false): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return '$0.00';
  }

  if (amount < 0.000001) {
    return `$${amount.toFixed(8).replace(/0+$/, '').replace(/\.$/, '.00')}`;
  }

  if (amount < 0.01) {
    return `$${amount.toFixed(6)}`;
  }

  if (amount < 1 || highPrecision) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: amount < 1 ? 4 : 2,
      maximumFractionDigits: highPrecision ? 6 : 4,
    }).format(amount);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats USD strictly to 2-4 decimals for tables where alignment matters.
 */
export function formatRatePerMillion(price: number | undefined): string {
  if (price === undefined || !Number.isFinite(price)) {
    return 'N/A';
  }
  if (price === 0) return '$0.00';
  if (price < 0.01) return `$${price.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}`;
  if (price < 1) return `$${price.toFixed(3).replace(/0+$/, '')}`;
  return `$${price.toFixed(2)}`;
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(Math.round(value));
}
