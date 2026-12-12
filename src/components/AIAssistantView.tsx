import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Store,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext.tsx';
import { formatIDR } from '../shared/matching.ts';
import { ResilientImage } from './ResilientImage.tsx';

export function AIAssistantView() {
  const {
    preferences,
    matchedVendors,
    vendors,
    selectedVendorIds,
    toggleVendorSelection,
    aiPlan,
    aiLoading,
    aiError,
    generateAIPlan,
    setScreen,
  } = useWedding();

  const eligibleVendors = matchedVendors.filter((m) => m.eligible);
  const excludedVendors = matchedVendors.filter((m) => !m.eligible);
  const vendorById = new Map(vendors.map((v) => [v.id, v]));
  const matchById = new Map(matchedVendors.map((m) => [m.vendor.id, m]));

  return (
    <div className="space-y-6">
      {/* Sub-navigation Switcher for Plan Flow */}
      <div className="flex items-center gap-1 p-1 bg-[#F2EBE0] rounded-xl border border-[#E3D8C8] max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => setScreen('preferences')}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg text-[#5C5247] hover:text-[#231F1B] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          1. Wedding Preferences
        </button>
        <button
          type="button"
          onClick={() => setScreen('assistant')}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg bg-white text-[#231F1B] text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
        >
          2. Gemini AI Planner
        </button>
      </div>

      {/* Brief Header + Generate Button */}
      <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#7B7063]">
              Step 02 · Gemini AI Wedding Proposal & Deterministic Matching
            </p>
            <h1 className="font-serif-display text-3xl font-semibold text-[#231F1B] mt-1">
              AI Wedding Assistant
            </h1>
            <p className="text-xs sm:text-sm text-[#5C5247] mt-1">
              {preferences.coupleNames} · {preferences.weddingDate} · {preferences.city} ·{' '}
              <span className="font-mono-num">{formatIDR(preferences.totalBudget)}</span> ·{' '}
              <span className="font-mono-num">{preferences.guestCount} guests</span> ·{' '}
              {preferences.concept}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('preferences')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F2EBE0] hover:bg-[#E7DEC9] text-[#231F1B] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit Brief</span>
            </button>
            <button
              type="button"
              disabled={aiLoading}
              onClick={() => generateAIPlan()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#9E7835] hover:bg-[#836228] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Planning with Gemini...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>{aiPlan ? 'Refresh AI Plan' : 'Generate AI Wedding Plan'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Error State */}
      {aiError && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FDF2F2] border border-[#E6B8B8] p-4 flex items-start gap-3 text-sm text-[#7D2B2B]"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-semibold">Unable to generate AI wedding plan</p>
            <p className="mt-0.5 text-xs">{aiError}</p>
          </div>
          <button
            type="button"
            onClick={() => generateAIPlan()}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-[#E6B8B8] text-xs font-semibold hover:bg-[#FAF7F2] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {aiLoading && (
        <div className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-8 text-center">
          <Loader2
            className="w-8 h-8 text-[#9E7835] animate-spin mx-auto"
            aria-hidden="true"
          />
          <p className="font-serif-display text-2xl font-semibold text-[#231F1B] mt-3">
            Crafting your Indonesian wedding blueprint
          </p>
          <p className="text-xs sm:text-sm text-[#5C5247] mt-1 max-w-md mx-auto">
            Analyzing {eligibleVendors.length} eligible demo vendors against your IDR{' '}
            budget, {preferences.city} location, and {preferences.weddingDate} schedule.
          </p>
        </div>
      )}

      {/* Empty Prompt State before First AI Generation */}
      {!aiPlan && !aiLoading && (
        <div className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-6 md:p-8 text-center">
          <Sparkles className="w-8 h-8 text-[#9E7835] mx-auto" aria-hidden="true" />
          <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B] mt-2">
            Ready to Generate Your AI Proposal
          </h2>
          <p className="text-sm text-[#5C5247] mt-1.5 max-w-lg mx-auto">
            Gemini will build a structured IDR budget allocation, wedding checklist, and
            explanations grounded strictly in our verified demo vendor catalog.
          </p>
          <button
            type="button"
            onClick={() => generateAIPlan()}
            className="mt-5 min-h-[48px] px-6 py-3 rounded-xl bg-[#9E7835] hover:bg-[#836228] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Generate Wedding Plan Now</span>
          </button>
        </div>
      )}

      {/* Generated Gemini Structured Results */}
      {aiPlan && !aiLoading && (
        <div className="space-y-6">
          {/* Wedding Summary */}
          <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
            <p className="text-xs text-[#7B7063]">
              Wedding Proposal · Generated {new Date(aiPlan.generatedAt).toLocaleTimeString()}
            </p>
            <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B] mt-1">
              Executive Wedding Summary
            </h2>
            <p className="text-sm sm:text-base text-[#3B342D] mt-2 leading-relaxed">
              {aiPlan.wedding_summary}
            </p>
          </section>

          {/* Budget Allocation & Recommended Categories */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
              <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
                Suggested IDR Budget Allocation
              </h2>
              <p className="text-xs text-[#7B7063] mt-0.5">
                Proportional breakdown based on {formatIDR(preferences.totalBudget)}
              </p>

              <div className="mt-4 space-y-4">
                {aiPlan.budget_allocation.map((item) => (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-semibold text-[#231F1B]">{item.category}</span>
                      <span className="font-mono-num text-xs sm:text-sm font-semibold text-[#836228]">
                        {item.percentage}% · {formatIDR(item.amount_idr)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2EBE0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#9E7835]"
                        style={{ width: `${Math.min(100, item.percentage)}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#5C5247]">{item.rationale}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
              <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
                Recommended Categories
              </h2>
              <p className="text-xs text-[#7B7063] mt-0.5">
                Prioritized for {preferences.concept}
              </p>

              <div className="mt-4 divide-y divide-[#E3D8C8]">
                {aiPlan.recommended_categories.map((cat) => (
                  <div key={cat.category} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#231F1B]">
                        {cat.category}
                      </span>
                      <span className="text-xs font-medium text-[#836228]">
                        {cat.priority}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C5247] mt-1">{cat.reason}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Grounded AI Vendor Recommendations */}
          <section className="space-y-3">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
                  AI-Explained Vendor Matches
                </h2>
                <p className="text-xs text-[#7B7063]">
                  Deterministic score (40% Budget · 30% Location · 20% Availability · 10%
                  Rating) · Grounded Demo Data
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScreen('vendors')}
                className="text-xs font-semibold text-[#836228] hover:underline whitespace-nowrap cursor-pointer"
              >
                All Vendors →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiPlan.recommendations.map((rec) => {
                const vendor = vendorById.get(rec.vendor_id);
                const match = matchById.get(rec.vendor_id);
                if (!vendor || !match) return null;
                const isSelected = selectedVendorIds.includes(vendor.id);

                return (
                  <article
                    key={vendor.id}
                    className="rounded-2xl bg-white border border-[#E3D8C8] overflow-hidden flex flex-col"
                  >
                    <div className="h-40 relative">
                      <ResilientImage
                        src={vendor.image}
                        alt={vendor.name}
                        fallbackTitle={vendor.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#7B7063]">
                          {vendor.category} · {vendor.city} · ★ {vendor.rating.toFixed(1)} ·
                          Match{' '}
                          <span className="font-mono-num font-semibold text-[#836228]">
                            {match.breakdown.totalScore}/100
                          </span>{' '}
                          · Demo Data
                        </p>
                        <h3 className="font-serif-display text-xl font-semibold text-[#231F1B] mt-1">
                          {vendor.name}
                        </h3>
                        <p className="font-mono-num text-sm font-semibold text-[#231F1B] mt-0.5">
                          {formatIDR(vendor.price)}
                        </p>
                        <p className="text-xs text-[#5C5247] mt-2 leading-relaxed">
                          {rec.match_explanation}
                        </p>
                        <p className="text-xs text-[#7B7063] mt-1.5">{rec.why_it_fits}</p>
                      </div>

                      <div className="pt-3 border-t border-[#E3D8C8] flex items-center justify-between gap-3">
                        <span className="font-mono-num text-[11px] text-[#7B7063]">
                          B:{match.breakdown.budgetScore} L:{match.breakdown.locationScore} A:
                          {match.breakdown.availabilityScore} R:{match.breakdown.ratingScore}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleVendorSelection(vendor.id)}
                          className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                            isSelected
                              ? 'bg-[#3D6B4B] text-white'
                              : 'bg-[#231F1B] hover:bg-[#3B342D] text-white'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Selected</span>
                            </>
                          ) : (
                            <span>Select Vendor</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Suggestions, Constraints & Alternatives */}
          <section className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-5 md:p-6">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-[#9E7835]" aria-hidden="true" />
              <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
                Budget Insights & Smart Alternatives
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {aiPlan.suggestions.map((sug, idx) => {
                const altVendor = sug.alternative_vendor_id
                  ? vendorById.get(sug.alternative_vendor_id)
                  : undefined;
                const altSelected = altVendor
                  ? selectedVendorIds.includes(altVendor.id)
                  : false;

                return (
                  <div
                    key={`${sug.title}-${idx}`}
                    className="rounded-xl bg-white border border-[#E3D8C8] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#836228] capitalize">
                        {sug.type.replace('_', ' ')}
                      </p>
                      <h3 className="text-sm font-semibold text-[#231F1B] mt-0.5">
                        {sug.title}
                      </h3>
                      <p className="text-xs text-[#5C5247] mt-1 leading-relaxed">
                        {sug.detail}
                      </p>
                    </div>
                    {altVendor && (
                      <div className="pt-2.5 border-t border-[#E3D8C8] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#231F1B] truncate">
                            {altVendor.name}
                          </p>
                          <p className="font-mono-num text-xs text-[#7B7063]">
                            {formatIDR(altVendor.price)} · {altVendor.city}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleVendorSelection(altVendor.id)}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                            altSelected
                              ? 'bg-[#3D6B4B] text-white'
                              : 'bg-[#9E7835] hover:bg-[#836228] text-white'
                          }`}
                        >
                          {altSelected ? 'Selected' : 'Use Alternative'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Deterministic Eligibility Transparency Footer */}
      <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#231F1B]">
              Deterministic Smart Matching Rules Active
            </h2>
            <p className="text-xs text-[#5C5247] mt-0.5">
              {eligibleVendors.length} eligible vendors for {preferences.weddingDate} and{' '}
              {preferences.guestCount} guests · {excludedVendors.length} excluded by date
              unavailability or venue capacity.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen('vendors')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#231F1B] hover:bg-[#3B342D] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Store className="w-4 h-4" aria-hidden="true" />
            <span>Explore Vendor Marketplace</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
