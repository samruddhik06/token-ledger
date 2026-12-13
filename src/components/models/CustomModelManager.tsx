import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { CustomModelInput, ModelPricing } from '../../types/pricing';
import { validateCustomModelInput } from '../../utils/calculations';
import { formatRatePerMillion } from '../../utils/formatters';

interface CustomModelManagerProps {
  customModels: ModelPricing[];
  onAddCustomModel: (input: CustomModelInput) => void;
  onUpdateCustomModel: (id: string, input: CustomModelInput) => void;
  onDeleteCustomModel: (id: string) => void;
  onClose?: () => void;
  compact?: boolean;
}

const createInitialForm = () => ({
  providerName: '',
  modelId: '',
  displayName: '',
  inputPricePerMillion: '1.00',
  outputPricePerMillion: '3.00',
  cachedInputEnabled: false,
  cachedInputPricePerMillion: '0.25',
  pricingSourceUrl: 'https://',
  lastVerifiedDate: new Date().toISOString().slice(0, 10),
  notes: '',
});

export function CustomModelManager({
  customModels,
  onAddCustomModel,
  onUpdateCustomModel,
  onDeleteCustomModel,
  onClose,
  compact = false,
}: CustomModelManagerProps) {
  const [form, setForm] = useState(createInitialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setForm(createInitialForm());
    setEditingId(null);
    setErrors({});
  };

  const handleEdit = (model: ModelPricing) => {
    setEditingId(model.id);
    setForm({
      providerName: model.providerName,
      modelId: model.modelId,
      displayName: model.displayName,
      inputPricePerMillion: String(model.inputPricePerMillion),
      outputPricePerMillion: String(model.outputPricePerMillion),
      cachedInputEnabled: model.supportsCaching,
      cachedInputPricePerMillion:
        model.cachedInputPricePerMillion !== undefined
          ? String(model.cachedInputPricePerMillion)
          : '0.25',
      pricingSourceUrl: model.pricingSourceUrl,
      lastVerifiedDate: model.lastVerifiedDate,
      notes: model.notes ?? '',
    });
    setErrors({});
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const parsedInput: CustomModelInput = {
      providerName: form.providerName.trim(),
      modelId: form.modelId.trim(),
      displayName: form.displayName.trim() || form.modelId.trim(),
      inputPricePerMillion: Number(form.inputPricePerMillion),
      outputPricePerMillion: Number(form.outputPricePerMillion),
      cachedInputPricePerMillion: form.cachedInputEnabled
        ? Number(form.cachedInputPricePerMillion)
        : undefined,
      pricingSourceUrl: form.pricingSourceUrl.trim(),
      lastVerifiedDate: form.lastVerifiedDate.trim(),
      notes: form.notes.trim() || undefined,
    };

    const validation = validateCustomModelInput(parsedInput);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    if (editingId) {
      onUpdateCustomModel(editingId, parsedInput);
    } else {
      onAddCustomModel(parsedInput);
    }
    resetForm();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            {editingId ? 'Edit Custom Model' : 'Custom Model Pricing'}
          </h3>
          <p className="text-xs text-slate-400">
            Add custom or self-hosted endpoints ($ / 1M tokens) saved in localStorage.
          </p>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom model manager"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className={compact ? 'grid grid-cols-1 gap-5 lg:grid-cols-12' : 'flex flex-col gap-5'}>
        <form
          onSubmit={handleSubmit}
          noValidate
          className={`flex flex-col gap-3 ${compact ? 'lg:col-span-6' : ''}`}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="cm-provider" className="text-xs font-medium text-slate-300">
                Provider Name *
              </label>
              <input
                id="cm-provider"
                type="text"
                value={form.providerName}
                onChange={(e) => setForm({ ...form, providerName: e.target.value })}
                placeholder="e.g. Groq, Together AI"
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/70"
              />
              {errors.providerName ? (
                <span className="text-[11px] text-amber-400">{errors.providerName}</span>
              ) : null}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="cm-display" className="text-xs font-medium text-slate-300">
                Display Name
              </label>
              <input
                id="cm-display"
                type="text"
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                placeholder="e.g. Llama 3.3 70B"
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/70"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cm-model-id" className="text-xs font-medium text-slate-300">
              Model Name / Identifier *
            </label>
            <input
              id="cm-model-id"
              type="text"
              value={form.modelId}
              onChange={(e) => setForm({ ...form, modelId: e.target.value })}
              placeholder="e.g. llama-3.3-70b-versatile"
              className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 font-mono text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/70"
            />
            {errors.modelId ? (
              <span className="text-[11px] text-amber-400">{errors.modelId}</span>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="cm-input-price" className="text-xs font-medium text-slate-300">
                Input Cost ($ / 1M tokens) *
              </label>
              <input
                id="cm-input-price"
                type="number"
                min={0}
                step="0.001"
                value={form.inputPricePerMillion}
                onChange={(e) =>
                  setForm({ ...form, inputPricePerMillion: e.target.value })
                }
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-sky-500/70"
              />
              {errors.inputPricePerMillion ? (
                <span className="text-[11px] text-amber-400">
                  {errors.inputPricePerMillion}
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="cm-output-price" className="text-xs font-medium text-slate-300">
                Output Cost ($ / 1M tokens) *
              </label>
              <input
                id="cm-output-price"
                type="number"
                min={0}
                step="0.001"
                value={form.outputPricePerMillion}
                onChange={(e) =>
                  setForm({ ...form, outputPricePerMillion: e.target.value })
                }
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-sky-500/70"
              />
              {errors.outputPricePerMillion ? (
                <span className="text-[11px] text-amber-400">
                  {errors.outputPricePerMillion}
                </span>
              ) : null}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800/80 bg-[#0b111d] p-2.5">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-300">
              <input
                type="checkbox"
                checked={form.cachedInputEnabled}
                onChange={(e) =>
                  setForm({ ...form, cachedInputEnabled: e.target.checked })
                }
                className="h-3.5 w-3.5 rounded border-slate-700 bg-slate-900 text-sky-500"
              />
              Supports cached input pricing
            </label>

            {form.cachedInputEnabled ? (
              <div className="mt-2 flex flex-col gap-1">
                <label htmlFor="cm-cached-price" className="text-[11px] text-slate-400">
                  Cached Input Cost ($ / 1M tokens)
                </label>
                <input
                  id="cm-cached-price"
                  type="number"
                  min={0}
                  step="0.001"
                  value={form.cachedInputPricePerMillion}
                  onChange={(e) =>
                    setForm({ ...form, cachedInputPricePerMillion: e.target.value })
                  }
                  className="rounded-lg border border-slate-800 bg-[#090d16] px-3 py-1.5 font-mono text-xs text-slate-100 outline-none focus:border-sky-500/70"
                />
                {errors.cachedInputPricePerMillion ? (
                  <span className="text-[11px] text-amber-400">
                    {errors.cachedInputPricePerMillion}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="cm-url" className="text-xs font-medium text-slate-300">
                Pricing Source URL *
              </label>
              <input
                id="cm-url"
                type="url"
                value={form.pricingSourceUrl}
                onChange={(e) => setForm({ ...form, pricingSourceUrl: e.target.value })}
                placeholder="https://provider.com/pricing"
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500/70"
              />
              {errors.pricingSourceUrl ? (
                <span className="text-[11px] text-amber-400">
                  {errors.pricingSourceUrl}
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="cm-date" className="text-xs font-medium text-slate-300">
                Last Verified Date *
              </label>
              <input
                id="cm-date"
                type="date"
                value={form.lastVerifiedDate}
                onChange={(e) => setForm({ ...form, lastVerifiedDate: e.target.value })}
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-sky-500/70"
              />
              {errors.lastVerifiedDate ? (
                <span className="text-[11px] text-amber-400">
                  {errors.lastVerifiedDate}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/15 px-4 py-2 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-500/25"
            >
              <Plus className="h-3.5 w-3.5" />
              {editingId ? 'Save Changes' : 'Add Custom Model'}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-800 bg-[#0b111d] px-4 py-2 text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        {/* Custom Model List */}
        <div className={`flex flex-col gap-2.5 ${compact ? 'lg:col-span-6' : ''}`}>
          <div className="text-xs font-medium text-slate-300">
            Saved Custom Models ({customModels.length})
          </div>

          {customModels.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 bg-[#0b111d]/60 p-5 text-center text-xs text-slate-400">
              No custom models added yet. Add one to use it across the calculator,
              comparison, and simulator.
            </div>
          ) : (
            <div className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
              {customModels.map((model) => (
                <div
                  key={model.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0b111d] p-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-medium text-violet-300">
                        {model.providerName}
                      </span>
                      <span className="truncate text-xs font-semibold text-slate-100">
                        {model.displayName}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-sky-300">
                      {model.modelId}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 font-mono text-[11px] text-slate-400">
                      <span>In: {formatRatePerMillion(model.inputPricePerMillion)}</span>
                      <span>Out: {formatRatePerMillion(model.outputPricePerMillion)}</span>
                      {model.supportsCaching ? (
                        <span className="text-emerald-300">
                          Cached: {formatRatePerMillion(model.cachedInputPricePerMillion)}
                        </span>
                      ) : null}
                      <a
                        href={model.pricingSourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-sky-400 hover:underline"
                      >
                        Docs <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(model)}
                      aria-label={`Edit ${model.displayName}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0f1623] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-700 hover:text-white"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === model.id) resetForm();
                        onDeleteCustomModel(model.id);
                      }}
                      aria-label={`Delete ${model.displayName}`}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-500/25 bg-rose-500/10 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
