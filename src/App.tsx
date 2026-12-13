import { useEffect, useMemo, useState } from 'react';
import { TokenCalculatorView } from './components/calculator/TokenCalculatorView';
import { ModelComparisonView } from './components/comparison/ModelComparisonView';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { OverviewDashboard } from './components/overview/OverviewDashboard';
import { SettingsView } from './components/settings/SettingsView';
import { UsageSimulatorView } from './components/simulator/UsageSimulatorView';
import { DEFAULT_MODELS } from './data/pricingDatabase';
import type {
  AppSettings,
  CustomModelInput,
  ModelPricing,
  NavSection,
  SavedCalculation,
} from './types/pricing';
import { simulateMonthlyCost } from './utils/calculations';
import {
  DEFAULT_COMPARISON_MODEL_IDS,
  DEFAULT_SETTINGS,
  DEFAULT_SIMULATOR_STATE,
  loadComparisonModelIds,
  loadCustomModels,
  loadSavedCalculations,
  loadSettings,
  loadSimulatorState,
  resetAllWorkspaceData,
  saveComparisonModelIds,
  saveCustomModels,
  saveSavedCalculations,
  saveSettings,
  saveSimulatorState,
} from './utils/storage';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [customModels, setCustomModels] = useState<ModelPricing[]>(loadCustomModels);
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>(
    loadSavedCalculations,
  );
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [comparisonModelIds, setComparisonModelIds] = useState<string[]>(
    loadComparisonModelIds,
  );
  const [simState, setSimState] = useState(loadSimulatorState);

  const [calcModelId, setCalcModelId] = useState<string>(simState.modelId);
  const [calcInputTokens, setCalcInputTokens] = useState<number>(2500);
  const [calcCachedTokens, setCalcCachedTokens] = useState<number>(1000);
  const [calcOutputTokens, setCalcOutputTokens] = useState<number>(700);
  const [calcRequests, setCalcRequests] = useState<number>(10000);

  const allModels = useMemo(
    () => [...DEFAULT_MODELS, ...customModels],
    [customModels],
  );

  useEffect(() => {
    saveCustomModels(customModels);
  }, [customModels]);

  useEffect(() => {
    saveSavedCalculations(savedCalculations);
  }, [savedCalculations]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveComparisonModelIds(comparisonModelIds);
  }, [comparisonModelIds]);

  useEffect(() => {
    saveSimulatorState(simState);
  }, [simState]);

  const activeSimModel = useMemo(
    () => allModels.find((m) => m.id === simState.modelId) ?? allModels[0],
    [allModels, simState.modelId],
  );

  const activeCalcModel = useMemo(
    () => allModels.find((m) => m.id === calcModelId) ?? allModels[0],
    [allModels, calcModelId],
  );

  const monthlyRequests = simState.dailyRequests * simState.usageDaysPerMonth;

  const monthlyProjection = useMemo(
    () =>
      simulateMonthlyCost({
        model: activeSimModel,
        dailyRequests: simState.dailyRequests,
        avgInputTokens: simState.avgInputTokens,
        avgCachedInputTokens: simState.avgCachedInputTokens,
        avgOutputTokens: simState.avgOutputTokens,
        usageDaysPerMonth: simState.usageDaysPerMonth,
      }),
    [activeSimModel, simState],
  );

  const handleAddCustomModel = (input: CustomModelInput) => {
    const newModel: ModelPricing = {
      id: `custom:${Date.now()}`,
      provider: 'custom',
      providerName: input.providerName,
      modelId: input.modelId,
      displayName: input.displayName || input.modelId,
      inputPricePerMillion: input.inputPricePerMillion,
      outputPricePerMillion: input.outputPricePerMillion,
      cachedInputPricePerMillion: input.cachedInputPricePerMillion,
      supportsCaching: input.cachedInputPricePerMillion !== undefined,
      pricingSourceUrl: input.pricingSourceUrl,
      lastVerifiedDate: input.lastVerifiedDate,
      notes: input.notes,
      isCustom: true,
    };
    setCustomModels((prev) => [newModel, ...prev]);
    setComparisonModelIds((prev) => [...prev, newModel.id]);
  };

  const handleUpdateCustomModel = (id: string, input: CustomModelInput) => {
    setCustomModels((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              providerName: input.providerName,
              modelId: input.modelId,
              displayName: input.displayName || input.modelId,
              inputPricePerMillion: input.inputPricePerMillion,
              outputPricePerMillion: input.outputPricePerMillion,
              cachedInputPricePerMillion: input.cachedInputPricePerMillion,
              supportsCaching: input.cachedInputPricePerMillion !== undefined,
              pricingSourceUrl: input.pricingSourceUrl,
              lastVerifiedDate: input.lastVerifiedDate,
              notes: input.notes,
            }
          : m,
      ),
    );
  };

  const handleDeleteCustomModel = (id: string) => {
    setCustomModels((prev) => prev.filter((m) => m.id !== id));
    setComparisonModelIds((prev) => prev.filter((cid) => cid !== id));
    if (simState.modelId === id) {
      setSimState((prev) => ({ ...prev, modelId: DEFAULT_SIMULATOR_STATE.modelId }));
    }
    if (calcModelId === id) {
      setCalcModelId(DEFAULT_SIMULATOR_STATE.modelId);
    }
  };

  const handleToggleComparisonModel = (id: string) => {
    setComparisonModelIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSaveCalculation = (calc: SavedCalculation) => {
    setSavedCalculations((prev) => [calc, ...prev].slice(0, 20));
  };

  const handleDeleteSavedCalculation = (id: string) => {
    setSavedCalculations((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadSavedCalculation = (calc: SavedCalculation) => {
    const exists = allModels.some((m) => m.id === calc.modelId);
    setCalcModelId(exists ? calc.modelId : DEFAULT_SIMULATOR_STATE.modelId);
    setCalcInputTokens(calc.inputTokens);
    setCalcCachedTokens(calc.cachedInputTokens);
    setCalcOutputTokens(calc.outputTokens);
    setCalcRequests(calc.requestCount);
    setActiveSection('calculator');
  };

  const handleResetWorkspace = () => {
    resetAllWorkspaceData();
    setCustomModels([]);
    setSavedCalculations(loadSavedCalculations());
    setSettings(DEFAULT_SETTINGS);
    setComparisonModelIds(DEFAULT_COMPARISON_MODEL_IDS);
    setSimState(DEFAULT_SIMULATOR_STATE);
    setCalcModelId(DEFAULT_SIMULATOR_STATE.modelId);
  };

  return (
    <div className="flex min-h-screen bg-[#090d16] text-slate-200">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        customModelCount={customModels.length}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeSection={activeSection}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeSection === 'overview' ? (
            <OverviewDashboard
              selectedModel={activeSimModel}
              projection={monthlyProjection}
              savedCalculations={savedCalculations}
              onDeleteSavedCalculation={handleDeleteSavedCalculation}
              onLoadSavedCalculation={handleLoadSavedCalculation}
              onNavigate={setActiveSection}
              highPrecision={settings.highPrecisionPerRequest}
              showDisclaimers={settings.showPricingDisclaimers}
            />
          ) : null}

          {activeSection === 'calculator' ? (
            <TokenCalculatorView
              allModels={allModels}
              customModels={customModels}
              selectedModelId={activeCalcModel.id}
              onSelectModelId={setCalcModelId}
              inputTokens={calcInputTokens}
              onChangeInputTokens={setCalcInputTokens}
              cachedInputTokens={calcCachedTokens}
              onChangeCachedInputTokens={setCalcCachedTokens}
              outputTokens={calcOutputTokens}
              onChangeOutputTokens={setCalcOutputTokens}
              requestCount={calcRequests}
              onChangeRequestCount={setCalcRequests}
              highPrecision={settings.highPrecisionPerRequest}
              showDisclaimers={settings.showPricingDisclaimers}
              onSaveCalculation={handleSaveCalculation}
              onAddCustomModel={handleAddCustomModel}
              onUpdateCustomModel={handleUpdateCustomModel}
              onDeleteCustomModel={handleDeleteCustomModel}
            />
          ) : null}

          {activeSection === 'comparison' ? (
            <ModelComparisonView
              allModels={allModels}
              selectedModelIds={comparisonModelIds}
              onToggleModelId={handleToggleComparisonModel}
              onSelectAllModels={() =>
                setComparisonModelIds(allModels.map((m) => m.id))
              }
              onClearModels={() => setComparisonModelIds([])}
              inputTokens={simState.avgInputTokens}
              onChangeInputTokens={(val) =>
                setSimState((prev) => ({ ...prev, avgInputTokens: val }))
              }
              cachedInputTokens={simState.avgCachedInputTokens}
              onChangeCachedInputTokens={(val) =>
                setSimState((prev) => ({ ...prev, avgCachedInputTokens: val }))
              }
              outputTokens={simState.avgOutputTokens}
              onChangeOutputTokens={(val) =>
                setSimState((prev) => ({ ...prev, avgOutputTokens: val }))
              }
              monthlyRequests={monthlyRequests}
              onChangeMonthlyRequests={(val) => {
                const days = Math.max(1, simState.usageDaysPerMonth);
                setSimState((prev) => ({
                  ...prev,
                  dailyRequests: Math.round(val / days),
                }));
              }}
              highPrecision={settings.highPrecisionPerRequest}
              showDisclaimers={settings.showPricingDisclaimers}
            />
          ) : null}

          {activeSection === 'simulator' ? (
            <UsageSimulatorView
              allModels={allModels}
              selectedModelId={activeSimModel.id}
              onSelectModelId={(id) =>
                setSimState((prev) => ({ ...prev, modelId: id }))
              }
              dailyRequests={simState.dailyRequests}
              onChangeDailyRequests={(val) =>
                setSimState((prev) => ({ ...prev, dailyRequests: val }))
              }
              avgInputTokens={simState.avgInputTokens}
              onChangeAvgInputTokens={(val) =>
                setSimState((prev) => ({ ...prev, avgInputTokens: val }))
              }
              avgCachedInputTokens={simState.avgCachedInputTokens}
              onChangeAvgCachedInputTokens={(val) =>
                setSimState((prev) => ({ ...prev, avgCachedInputTokens: val }))
              }
              avgOutputTokens={simState.avgOutputTokens}
              onChangeAvgOutputTokens={(val) =>
                setSimState((prev) => ({ ...prev, avgOutputTokens: val }))
              }
              usageDaysPerMonth={simState.usageDaysPerMonth}
              onChangeUsageDaysPerMonth={(val) =>
                setSimState((prev) => ({ ...prev, usageDaysPerMonth: val }))
              }
              projection={monthlyProjection}
              highPrecision={settings.highPrecisionPerRequest}
              showDisclaimers={settings.showPricingDisclaimers}
            />
          ) : null}

          {activeSection === 'settings' ? (
            <SettingsView
              settings={settings}
              onUpdateSettings={(patch) =>
                setSettings((prev) => {
                  const next = { ...prev, ...patch };
                  if (patch.defaultUsageDaysPerMonth !== undefined) {
                    setSimState((s) => ({
                      ...s,
                      usageDaysPerMonth: next.defaultUsageDaysPerMonth,
                    }));
                  }
                  return next;
                })
              }
              onResetWorkspace={handleResetWorkspace}
              builtInModels={DEFAULT_MODELS}
              customModels={customModels}
              onAddCustomModel={handleAddCustomModel}
              onUpdateCustomModel={handleUpdateCustomModel}
              onDeleteCustomModel={handleDeleteCustomModel}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}

export default App;
