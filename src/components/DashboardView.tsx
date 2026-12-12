import { useState } from 'react';
import {
  Calendar,
  Check,
  ExternalLink,
  MapPin,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Store,
  Trash2,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext.tsx';
import { formatIDR } from '../shared/matching.ts';

function computeDaysUntil(targetDate: string): number | null {
  if (!targetDate) return null;
  const target = new Date(`${targetDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function DashboardView() {
  const {
    preferences,
    selectedVendors,
    toggleVendorSelection,
    totalExpenses,
    remainingBudget,
    planningProgress,
    checklist,
    toggleChecklistItem,
    addChecklistItem,
    aiPlan,
    setScreen,
  } = useWedding();

  const [newTask, setNewTask] = useState('');
  const daysLeft = computeDaysUntil(preferences.weddingDate);
  const completedCount = checklist.filter((item) => item.completed).length;
  const overBudget = remainingBudget < 0;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addChecklistItem(newTask);
    setNewTask('');
  };

  return (
    <div className="space-y-5">
      {/* Header Summary Card */}
      <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#7B7063]">
              Weddikuh · Wedding Command Center
            </p>
            <h1 className="font-serif-display text-3xl font-semibold text-[#231F1B] mt-1">
              {preferences.coupleNames}
            </h1>
            <p className="text-xs sm:text-sm text-[#5C5247] mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#9E7835]" aria-hidden="true" />
                <span className="font-mono-num">{preferences.weddingDate}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{preferences.city}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{preferences.guestCount} guests</span>
              <span aria-hidden="true">·</span>
              <span>{preferences.concept}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {daysLeft !== null && (
              <div className="rounded-xl bg-[#F2EBE0] border border-[#E3D8C8] px-4 py-2.5 text-center">
                <p className="font-mono-num text-xl font-semibold text-[#836228]">
                  {daysLeft > 0 ? daysLeft : 0}
                </p>
                <p className="text-[11px] text-[#5C5247]">Days to Go</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setScreen('preferences')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F2EBE0] hover:bg-[#E7DEC9] text-[#231F1B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* Planning Progress Bar */}
        <div className="mt-5 pt-4 border-t border-[#E3D8C8]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-[#231F1B]">Overall Planning Progress</span>
            <span className="font-mono-num font-semibold text-[#836228]">
              {planningProgress}%
            </span>
          </div>
          <div
            className="h-2.5 w-full rounded-full bg-[#F2EBE0] overflow-hidden"
            role="progressbar"
            aria-valuenow={planningProgress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-[#9E7835] transition-all duration-300"
              style={{ width: `${planningProgress}%` }}
            />
          </div>
        </div>

        {/* Budget KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] p-3.5">
            <p className="text-xs text-[#7B7063]">Total Budget</p>
            <p className="font-mono-num text-base sm:text-lg font-semibold text-[#231F1B] mt-0.5">
              {formatIDR(preferences.totalBudget)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] p-3.5">
            <p className="text-xs text-[#7B7063]">Estimated Expenses</p>
            <p className="font-mono-num text-base sm:text-lg font-semibold text-[#231F1B] mt-0.5">
              {formatIDR(totalExpenses)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] p-3.5">
            <p className="text-xs text-[#7B7063]">
              {overBudget ? 'Over Budget' : 'Remaining Budget'}
            </p>
            <p
              className={`font-mono-num text-base sm:text-lg font-semibold mt-0.5 ${
                overBudget ? 'text-[#A63A3A]' : 'text-[#2D5539]'
              }`}
            >
              {formatIDR(Math.abs(remainingBudget))}
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-Column Dashboard Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Selected Vendors Panel */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-[#E3D8C8] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
                Selected Vendors ({selectedVendors.length})
              </h2>
              <button
                type="button"
                onClick={() => setScreen('vendors')}
                className="text-xs font-semibold text-[#836228] hover:underline cursor-pointer"
              >
                Browse Vendors
              </button>
            </div>

            {selectedVendors.length === 0 ? (
              <div className="mt-4 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] p-6 text-center">
                <Store className="w-6 h-6 text-[#9E7835] mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-[#231F1B] mt-2">
                  No vendors shortlisted yet
                </p>
                <p className="text-xs text-[#5C5247] mt-1">
                  Select a venue and vendors in the Marketplace to track them here.
                </p>
                <div className="mt-3 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScreen('vendors')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#231F1B] text-white text-xs font-semibold cursor-pointer"
                  >
                    Open Marketplace
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('venues')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F2EBE0] text-[#231F1B] text-xs font-semibold cursor-pointer"
                  >
                    Find Venue
                  </button>
                </div>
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
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${vendor.coordinates.lat},${vendor.coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[#836228] hover:underline mt-0.5"
                      >
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        <span>Google Maps</span>
                        <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                      </a>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-num text-xs sm:text-sm font-semibold text-[#231F1B]">
                        {formatIDR(vendor.price)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${vendor.name}`}
                        onClick={() => toggleVendorSelection(vendor.id)}
                        className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-[#7B7063] hover:text-[#A63A3A] hover:bg-[#FDF2F2] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#E3D8C8] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setScreen('budget')}
              className="font-semibold text-[#836228] hover:underline cursor-pointer"
            >
              Open Full Budget Planner →
            </button>
            <button
              type="button"
              onClick={() => setScreen('assistant')}
              className="inline-flex items-center gap-1 font-semibold text-[#231F1B] hover:text-[#836228] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#9E7835]" aria-hidden="true" />
              <span>{aiPlan ? 'View AI Proposal' : 'Ask Gemini AI'}</span>
            </button>
          </div>
        </section>

        {/* Preparation Checklist Panel */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-[#E3D8C8] p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
                Preparation Checklist
              </h2>
              <p className="text-xs text-[#7B7063]">
                <span className="font-mono-num font-semibold text-[#231F1B]">
                  {completedCount}/{checklist.length}
                </span>{' '}
                tasks completed
              </p>
            </div>
          </div>

          {/* Add Custom Task */}
          <form onSubmit={handleAddTask} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add custom preparation task..."
              aria-label="Add custom preparation task"
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-xs sm:text-sm text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            />
            <button
              type="submit"
              aria-label="Add checklist task"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#231F1B] hover:bg-[#3B342D] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          <div className="mt-4 divide-y divide-[#E3D8C8]">
            {checklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleChecklistItem(item.id)}
                className="w-full py-3 min-h-[56px] text-left flex items-start gap-3 hover:bg-[#FAF7F2] rounded-lg px-2 transition-colors cursor-pointer"
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    item.completed
                      ? 'bg-[#3D6B4B] border-[#3D6B4B] text-white'
                      : 'bg-white border-[#CDBE9F]'
                  }`}
                >
                  {item.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                </span>
                <span className="flex-1 min-w-0">
                  <span
                    className={`block text-xs sm:text-sm font-medium ${
                      item.completed
                        ? 'line-through text-[#7B7063]'
                        : 'text-[#231F1B]'
                    }`}
                  >
                    {item.task}
                  </span>
                  <span className="block text-[11px] text-[#7B7063] mt-0.5">
                    {item.phase} · {item.timeframe}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
