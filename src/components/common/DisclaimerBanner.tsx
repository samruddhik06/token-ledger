import { AlertCircle, ExternalLink } from 'lucide-react';
import { PRICING_LAST_VERIFIED_DATE } from '../../data/pricingDatabase';

interface DisclaimerBannerProps {
  compact?: boolean;
  extraMessage?: string;
}

export function DisclaimerBanner({ compact = false, extraMessage }: DisclaimerBannerProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-[#0d1422] ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs'
      } text-slate-400`}
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sky-400 sm:mt-0" />
        <span>
          <strong className="font-medium text-slate-200">Estimates only:</strong>{' '}
          Built-in rates were manually verified on{' '}
          <span className="font-mono text-slate-300">{PRICING_LAST_VERIFIED_DATE}</span> against
          official provider docs (no automatic live syncing).{' '}
          {extraMessage ? <span className="text-slate-300">{extraMessage}</span> : null}
        </span>
      </div>
      <a
        href="https://developers.openai.com/api/docs/pricing"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-400 hover:text-sky-300"
      >
        Verify provider docs
        <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}
