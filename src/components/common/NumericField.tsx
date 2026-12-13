import { useState } from 'react';

interface NumericFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  hint?: string;
  disabled?: boolean;
  allowDecimals?: boolean;
  presets?: Array<{ label: string; value: number }>;
}

export function NumericField({
  id,
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  unit,
  hint,
  disabled = false,
  allowDecimals = false,
  presets,
}: NumericFieldProps) {
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (raw: string) => {
    if (raw.trim() === '') {
      setError(null);
      onChange(min);
      return;
    }

    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      setError('Enter a valid number.');
      return;
    }

    if (parsed < min) {
      setError(`Value cannot be less than ${min}. Clamped to ${min}.`);
      onChange(min);
      return;
    }

    if (max !== undefined && parsed > max) {
      setError(`Max allowed is ${max}. Clamped to ${max}.`);
      onChange(max);
      return;
    }

    setError(null);
    onChange(allowDecimals ? parsed : Math.round(parsed));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-slate-300">
          {label}
        </label>
        {presets && presets.length > 0 && !disabled ? (
          <div className="flex flex-wrap items-center gap-1">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setError(null);
                  onChange(preset.value);
                }}
                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
                  value === preset.value
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative flex items-center">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => handleInputChange(e.target.value)}
          className={`w-full rounded-lg border bg-[#0b111d] px-3 py-2 font-mono text-sm text-slate-100 tabular-nums outline-none transition-colors ${
            unit ? 'pr-16' : ''
          } ${
            disabled
              ? 'cursor-not-allowed border-slate-800/60 bg-slate-900/40 text-slate-500'
              : error
                ? 'border-amber-500/60 focus:border-amber-400'
                : 'border-slate-800 focus:border-sky-500/70'
          }`}
        />
        {unit ? (
          <span className="pointer-events-none absolute right-3 font-mono text-[11px] text-slate-500">
            {unit}
          </span>
        ) : null}
      </div>

      {error ? (
        <p className="text-[11px] text-amber-400">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
