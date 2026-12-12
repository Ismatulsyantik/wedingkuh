import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Plus,
  Repeat,
  Trash2,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext.tsx';
import {
  CATEGORY_BUDGET_SHARES,
  evaluateVendorMatch,
  formatIDR,
} from '../shared/matching.ts';
import { VENDOR_CATEGORIES } from '../shared/vendors.ts';
import type { Vendor } from '../shared/types.ts';

export function BudgetPlannerView() {
  const {
    preferences,
    updatePreferences,
    vendors,
    selectedVendors,
    toggleVendorSelection,
    totalExpenses,
    remainingBudget,
    setScreen,
  } = useWedding();

  const [budgetDraft, setBudgetDraft] = useState<number>(preferences.totalBudget);
  const [budgetUpdated, setBudgetUpdated] = useState(false);

  const handleBudgetSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(budgetDraft) || budgetDraft < 10_000_000) return;
    updatePreferences({
      ...preferences,
      totalBudget: Math.round(budgetDraft),
    });
    setBudgetUpdated(true);
    setTimeout(() => setBudgetUpdated(false), 2500);
  };

  // Exact JavaScript numeric aggregation by category
  const categoryBreakdown = useMemo(() => {
    return VENDOR_CATEGORIES.map((category) => {
      const chosenInCat = selectedVendors.filter((v) => v.category === category);
      const spent = chosenInCat.reduce((sum, v) => sum + v.price, 0);
      const targetShare = CATEGORY_BUDGET_SHARES[category] ?? 0.1;
      const recommendedAmount = Math.round(preferences.totalBudget * targetShare);
      const variance = recommendedAmount - spent;

      // Find cheaper eligible alternatives if over recommended or none selected
      const eligibleInCat = vendors
        .filter((v) => v.category === category)
        .map((v) => evaluateVendorMatch(v, preferences))
        .filter((m) => m.eligible)
        .sort((a, b) => a.vendor.price - b.vendor.price);

      const cheapestEligible = eligibleInCat[0]?.vendor;
      const hasCheaperAlternative =
        chosenInCat.length > 0 &&
        cheapestEligible &&
        cheapestEligible.price < spent &&
        !chosenInCat.some((v) => v.id === cheapestEligible.id);

      return {
        category,
        chosenInCat,
        spent,
        targetPct: Math.round(targetShare * 100),
        recommendedAmount,
        variance,
        cheapestEligible,
        hasCheaperAlternative,
      };
    });
  }, [selectedVendors, preferences, vendors]);

  const overBudget = remainingBudget < 0;
  const spendRatio =
    preferences.totalBudget > 0
      ? Math.min(100, Math.round((totalExpenses / preferences.totalBudget) * 100))
      : 0;

  const swapVendor = (oldVendors: Vendor[], replacement: Vendor) => {
    oldVendors.forEach((ov) => toggleVendorSelection(ov.id));
    toggleVendorSelection(replacement.id);
  };

  return (
    <div className="space-y-5">
      {/* Header + Total Budget Control */}
      <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
        <p className="text-xs font-medium text-[#7B7063]">
          Step 05 · Indonesian Rupiah (IDR) Calculator
        </p>
        <h1 className="font-serif-display text-3xl font-semibold text-[#231F1B] mt-1">
          Wedding Budget Planner
        </h1>
        <p className="text-xs sm:text-sm text-[#5C5247] mt-1">
          Calculated dynamically from your selected vendor prices in Indonesian Rupiah.
        </p>

        <form
          onSubmit={handleBudgetSave}
          className="mt-4 flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <div className="flex-1">
            <label
              htmlFor="budgetInput"
              className="block text-xs font-semibold text-[#231F1B] mb-1"
            >
              Total Wedding Budget (IDR)
            </label>
            <input
              id="budgetInput"
              type="number"
              min={10_000_000}
              step={5_000_000}
              value={budgetDraft || ''}
              onChange={(e) => setBudgetDraft(Number(e.target.value))}
              className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] font-mono-num text-sm text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            />
          </div>
          <button
            type="submit"
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#231F1B] hover:bg-[#3B342D] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {budgetUpdated ? 'Budget Updated' : 'Update Total Budget'}
          </button>
        </form>

        {/* 3 Numeric KPI Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] p-4">
            <p className="text-xs text-[#7B7063]">Total Budget</p>
            <p className="font-mono-num text-lg sm:text-xl font-semibold text-[#231F1B] mt-1">
              {formatIDR(preferences.totalBudget)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] p-4">
            <p className="text-xs text-[#7B7063]">
              Total Expenses ({selectedVendors.length} vendors)
            </p>
            <p className="font-mono-num text-lg sm:text-xl font-semibold text-[#231F1B] mt-1">
              {formatIDR(totalExpenses)}
            </p>
          </div>
          <div
            className={`rounded-xl border p-4 ${
              overBudget
                ? 'bg-[#FDF2F2] border-[#E6B8B8]'
                : 'bg-[#F2F7F3] border-[#C5DEC9]'
            }`}
          >
            <p className="text-xs text-[#5C5247] flex items-center gap-1">
              {overBudget ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-[#A63A3A]" aria-hidden="true" />
                  <span>Over Budget</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#3D6B4B]" aria-hidden="true" />
                  <span>Remaining Budget</span>
                </>
              )}
            </p>
            <p
              className={`font-mono-num text-lg sm:text-xl font-semibold mt-1 ${
                overBudget ? 'text-[#A63A3A]' : 'text-[#2D5539]'
              }`}
            >
              {formatIDR(Math.abs(remainingBudget))}
            </p>
          </div>
        </div>

        {/* Utilization Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-[#5C5247] mb-1.5">
            <span>Budget Utilization</span>
            <span className="font-mono-num font-semibold text-[#231F1B]">
              {spendRatio}% used
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#F2EBE0] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                overBudget ? 'bg-[#A63A3A]' : 'bg-[#9E7835]'
              }`}
              style={{ width: `${spendRatio}%` }}
            />
          </div>
        </div>
      </section>

      {/* Selected Vendors List */}
      <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
              Selected Vendors ({selectedVendors.length})
            </h2>
            <p className="text-xs text-[#7B7063]">
              Add or remove vendors from Marketplace or Venues to recalculate totals
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen('vendors')}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F2EBE0] hover:bg-[#E7DEC9] text-[#231F1B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Vendor</span>
          </button>
        </div>

        {selectedVendors.length === 0 ? (
          <div className="mt-4 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] p-6 text-center">
            <p className="text-sm font-medium text-[#231F1B]">
              No vendors selected yet
            </p>
            <p className="text-xs text-[#5C5247] mt-1">
              Pick a venue or vendor in the Marketplace to see live IDR calculations.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#E3D8C8]">
            {selectedVendors.map((vendor) => (
              <div
                key={vendor.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#7B7063]">
                    {vendor.category} · {vendor.city} · Demo Data
                  </p>
                  <p className="text-sm font-semibold text-[#231F1B] truncate">
                    {vendor.name}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-num text-sm font-semibold text-[#231F1B]">
                    {formatIDR(vendor.price)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${vendor.name}`}
                    onClick={() => toggleVendorSelection(vendor.id)}
                    className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-[#7B7063] hover:text-[#A63A3A] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Category Breakdown & Alternative Recommendations */}
      <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
        <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
          Category Breakdown & Alternatives
        </h2>
        <p className="text-xs text-[#7B7063] mt-0.5">
          Actual spend compared against recommended Indonesian wedding budget ratios
        </p>

        <div className="mt-4 space-y-4">
          {categoryBreakdown.map((row) => {
            const pctUsed =
              row.recommendedAmount > 0
                ? Math.min(100, Math.round((row.spent / row.recommendedAmount) * 100))
                : 0;
            const isOverCategory = row.spent > row.recommendedAmount;

            return (
              <div
                key={row.category}
                className="rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] p-4 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="text-sm font-semibold text-[#231F1B]">
                      {row.category}
                    </span>
                    <span className="text-xs text-[#7B7063] ml-2">
                      Target {row.targetPct}% ({formatIDR(row.recommendedAmount)})
                    </span>
                  </div>
                  <div className="font-mono-num text-xs sm:text-sm font-semibold">
                    <span className={isOverCategory ? 'text-[#A63A3A]' : 'text-[#231F1B]'}>
                      {formatIDR(row.spent)}
                    </span>
                    <span className="text-[#7B7063]">
                      {' '}
                      / {formatIDR(row.recommendedAmount)}
                    </span>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-white overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isOverCategory ? 'bg-[#A63A3A]' : 'bg-[#9E7835]'
                    }`}
                    style={{ width: `${pctUsed}%` }}
                  />
                </div>

                {/* Alternative recommendation when over category budget or missing */}
                {row.hasCheaperAlternative && row.cheapestEligible && (
                  <div className="pt-2 border-t border-[#E3D8C8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <p className="text-[#5C5247]">
                      Alternative savings:{' '}
                      <strong className="text-[#231F1B]">
                        {row.cheapestEligible.name}
                      </strong>{' '}
                      ({row.cheapestEligible.city}) at{' '}
                      <span className="font-mono-num font-semibold text-[#3D6B4B]">
                        {formatIDR(row.cheapestEligible.price)}
                      </span>{' '}
                      saves{' '}
                      <span className="font-mono-num font-semibold">
                        {formatIDR(row.spent - row.cheapestEligible.price)}
                      </span>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        swapVendor(row.chosenInCat, row.cheapestEligible!)
                      }
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#231F1B] hover:bg-[#3B342D] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                      <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Switch Vendor</span>
                    </button>
                  </div>
                )}

                {row.chosenInCat.length === 0 && row.cheapestEligible && (
                  <div className="pt-2 border-t border-[#E3D8C8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <p className="text-[#5C5247]">
                      Suggested eligible match:{' '}
                      <strong className="text-[#231F1B]">
                        {row.cheapestEligible.name}
                      </strong>{' '}
                      ·{' '}
                      <span className="font-mono-num">
                        {formatIDR(row.cheapestEligible.price)}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleVendorSelection(row.cheapestEligible!.id)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#9E7835] hover:bg-[#836228] text-white font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add to Plan</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Guided Next Step */}
      <div className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#231F1B]">
            View your complete Wedding Dashboard
          </p>
          <p className="text-xs text-[#5C5247]">
            Track your wedding countdown, selected vendors, IDR balance, and preparation
            checklist.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setScreen('dashboard')}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#9E7835] hover:bg-[#836228] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Next: Wedding Dashboard</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
