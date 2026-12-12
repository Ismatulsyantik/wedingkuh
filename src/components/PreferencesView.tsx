import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  MapPin,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext.tsx';
import { formatIDR } from '../shared/matching.ts';
import {
  INDONESIAN_CITIES,
  SUGGESTED_DATES,
  VENUE_TYPES,
  WEDDING_CONCEPTS,
} from '../shared/vendors.ts';
import type { WeddingPreferences } from '../shared/types.ts';

interface FormErrors {
  coupleNames?: string;
  weddingDate?: string;
  city?: string;
  totalBudget?: string;
  guestCount?: string;
  concept?: string;
  venueType?: string;
}

const BUDGET_PRESETS = [
  { label: 'Rp 150 Jt', value: 150_000_000 },
  { label: 'Rp 280 Jt', value: 280_000_000 },
  { label: 'Rp 450 Jt', value: 450_000_000 },
  { label: 'Rp 700 Jt', value: 700_000_000 },
];

export function PreferencesView() {
  const {
    preferences,
    updatePreferences,
    generateAIPlan,
    aiLoading,
    setScreen,
  } = useWedding();

  const [form, setForm] = useState<WeddingPreferences>(preferences);
  const [errors, setErrors] = useState<FormErrors>({});
  const [savedNotice, setSavedNotice] = useState(false);

  const validate = (data: WeddingPreferences): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!data.coupleNames.trim()) {
      nextErrors.coupleNames = 'Please enter couple names or a celebration title.';
    }
    if (!data.weddingDate) {
      nextErrors.weddingDate = 'Please select a wedding date.';
    }
    if (!data.city) {
      nextErrors.city = 'Please choose a wedding city.';
    }
    if (!Number.isFinite(data.totalBudget) || data.totalBudget < 10_000_000) {
      nextErrors.totalBudget = 'Total budget must be at least Rp 10.000.000.';
    }
    if (
      !Number.isFinite(data.guestCount) ||
      data.guestCount < 10 ||
      data.guestCount > 5000
    ) {
      nextErrors.guestCount = 'Guest count must be between 10 and 5,000 guests.';
    }
    if (!data.concept) {
      nextErrors.concept = 'Please select a wedding concept.';
    }
    if (!data.venueType) {
      nextErrors.venueType = 'Please select a preferred venue type.';
    }
    return nextErrors;
  };

  const handleSaveOnly = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    updatePreferences(form);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleSaveAndGenerate = async () => {
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    updatePreferences(form);
    setScreen('assistant');
    await generateAIPlan(form);
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Sub-navigation Switcher for Plan Flow */}
      <div className="flex items-center gap-1 p-1 bg-[#F2EBE0] rounded-xl border border-[#E3D8C8]">
        <button
          type="button"
          onClick={() => setScreen('preferences')}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg bg-white text-[#231F1B] text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
        >
          1. Wedding Preferences
        </button>
        <button
          type="button"
          onClick={() => setScreen('assistant')}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg text-[#5C5247] hover:text-[#231F1B] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          2. Gemini AI Planner
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-7">
        <div className="border-b border-[#E3D8C8] pb-4">
          <p className="text-xs font-medium text-[#7B7063]">
            Step 01 · Personalized Planning Brief
          </p>
          <h1 className="font-serif-display text-3xl font-semibold text-[#231F1B] mt-1">
            Wedding Preferences
          </h1>
          <p className="text-sm text-[#5C5247] mt-1">
            Tell Weddikuh your target date, Indonesian city, IDR budget, and guest count so
            our matching engine and Gemini planner can tailor every recommendation.
          </p>
        </div>

        <form onSubmit={handleSaveOnly} noValidate className="mt-6 space-y-5">
          {/* Couple Names */}
          <div>
            <label
              htmlFor="coupleNames"
              className="block text-sm font-semibold text-[#231F1B] mb-1.5"
            >
              Couple Names *
            </label>
            <input
              id="coupleNames"
              type="text"
              value={form.coupleNames}
              onChange={(e) => setForm({ ...form, coupleNames: e.target.value })}
              placeholder="e.g. Raka & Nadia"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-sm text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            />
            {errors.coupleNames && (
              <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {errors.coupleNames}
              </p>
            )}
          </div>

          {/* Wedding Date + Quick-pick available weekend dates */}
          <div>
            <label
              htmlFor="weddingDate"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#231F1B] mb-1.5"
            >
              <Calendar className="w-4 h-4 text-[#9E7835]" aria-hidden="true" />
              <span>Wedding Date *</span>
            </label>
            <input
              id="weddingDate"
              type="date"
              value={form.weddingDate}
              onChange={(e) => setForm({ ...form, weddingDate: e.target.value })}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-sm text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            />
            <div className="mt-2">
              <p className="text-xs text-[#7B7063] mb-1.5">
                Popular 2027 weekend dates (demo vendor calendars):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_DATES.map((d) => (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setForm({ ...form, weddingDate: d.date })}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      form.weddingDate === d.date
                        ? 'bg-[#231F1B] text-white border-[#231F1B]'
                        : 'bg-[#FAF7F2] text-[#5C5247] border-[#E3D8C8] hover:border-[#9E7835]'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            {errors.weddingDate && (
              <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {errors.weddingDate}
              </p>
            )}
          </div>

          {/* City & Guest Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="weddingCity"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#231F1B] mb-1.5"
              >
                <MapPin className="w-4 h-4 text-[#9E7835]" aria-hidden="true" />
                <span>Wedding City *</span>
              </label>
              <select
                id="weddingCity"
                value={form.city}
                onChange={(e) =>
                  setForm({ ...form, city: e.target.value as WeddingPreferences['city'] })
                }
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-sm text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
              >
                {INDONESIAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              {errors.city && (
                <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="guestCount"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#231F1B] mb-1.5"
              >
                <Users className="w-4 h-4 text-[#9E7835]" aria-hidden="true" />
                <span>Estimated Guest Count *</span>
              </label>
              <input
                id="guestCount"
                type="number"
                min={10}
                max={5000}
                step={10}
                value={form.guestCount || ''}
                onChange={(e) =>
                  setForm({ ...form, guestCount: Number(e.target.value) })
                }
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-sm font-mono-num text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
              />
              {errors.guestCount && (
                <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {errors.guestCount}
                </p>
              )}
            </div>
          </div>

          {/* Total Budget in IDR */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="totalBudget"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#231F1B]"
              >
                <Wallet className="w-4 h-4 text-[#9E7835]" aria-hidden="true" />
                <span>Total Budget (IDR) *</span>
              </label>
              <span className="font-mono-num text-xs font-semibold text-[#836228]">
                {formatIDR(form.totalBudget)}
              </span>
            </div>
            <input
              id="totalBudget"
              type="number"
              min={10_000_000}
              step={5_000_000}
              value={form.totalBudget || ''}
              onChange={(e) =>
                setForm({ ...form, totalBudget: Number(e.target.value) })
              }
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-sm font-mono-num text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setForm({ ...form, totalBudget: preset.value })}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    form.totalBudget === preset.value
                      ? 'bg-[#231F1B] text-white border-[#231F1B]'
                      : 'bg-[#FAF7F2] text-[#5C5247] border-[#E3D8C8] hover:border-[#9E7835]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {errors.totalBudget && (
              <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {errors.totalBudget}
              </p>
            )}
          </div>

          {/* Wedding Concept */}
          <div>
            <label
              htmlFor="concept"
              className="block text-sm font-semibold text-[#231F1B] mb-1.5"
            >
              Wedding Concept *
            </label>
            <select
              id="concept"
              value={form.concept}
              onChange={(e) =>
                setForm({
                  ...form,
                  concept: e.target.value as WeddingPreferences['concept'],
                })
              }
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-sm text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            >
              {WEDDING_CONCEPTS.map((concept) => (
                <option key={concept} value={concept}>
                  {concept}
                </option>
              ))}
            </select>
            {errors.concept && (
              <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {errors.concept}
              </p>
            )}
          </div>

          {/* Preferred Venue Type */}
          <div>
            <span className="block text-sm font-semibold text-[#231F1B] mb-2">
              Preferred Venue Type *
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {VENUE_TYPES.map((vt) => {
                const active = form.venueType === vt;
                return (
                  <button
                    key={vt}
                    type="button"
                    onClick={() => setForm({ ...form, venueType: vt })}
                    className={`min-h-[48px] px-4 py-3 rounded-xl text-left text-sm font-medium border transition-colors flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-[#EFE4D0] border-[#9E7835] text-[#231F1B] font-semibold'
                        : 'bg-[#FAF7F2] border-[#E3D8C8] text-[#5C5247] hover:border-[#9E7835]'
                    }`}
                  >
                    <span>{vt}</span>
                    {active && <Check className="w-4 h-4 text-[#836228]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {errors.venueType && (
              <p className="mt-1.5 text-xs text-[#A63A3A] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {errors.venueType}
              </p>
            )}
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-[#E3D8C8] flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleSaveAndGenerate}
              className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[#9E7835] hover:bg-[#836228] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Save & Generate AI Plan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="submit"
              className="min-h-[48px] px-5 py-3 rounded-xl bg-[#F2EBE0] hover:bg-[#E7DEC9] text-[#231F1B] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4 text-[#3D6B4B]" aria-hidden="true" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save Preferences</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
