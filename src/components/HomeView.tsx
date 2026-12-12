import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  LayoutDashboard,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Store,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext.tsx';
import { formatCompactIDR, formatIDR } from '../shared/matching.ts';
import { ResilientImage } from './ResilientImage.tsx';

export function HomeView() {
  const {
    preferences,
    preferencesSaved,
    selectedVendors,
    aiPlan,
    totalExpenses,
    remainingBudget,
    planningProgress,
    checklist,
    setScreen,
  } = useWedding();

  const completedTasks = checklist.filter((c) => c.completed).length;

  const quickNavItems = [
    {
      screen: 'preferences' as const,
      step: '01',
      title: 'Wedding Preferences',
      subtitle: `${preferences.city} · ${preferences.guestCount} guests`,
      icon: SlidersHorizontal,
    },
    {
      screen: 'assistant' as const,
      step: '02',
      title: 'AI Wedding Planner',
      subtitle: aiPlan ? 'Proposal & checklist ready' : 'Generate Gemini blueprint',
      icon: Sparkles,
    },
    {
      screen: 'vendors' as const,
      step: '03',
      title: 'Vendor Marketplace',
      subtitle: 'Smart-matched Indonesian vendors',
      icon: Store,
    },
    {
      screen: 'venues' as const,
      step: '04',
      title: 'Venue Finder',
      subtitle: 'Capacity-checked & mapped',
      icon: MapPin,
    },
    {
      screen: 'budget' as const,
      step: '05',
      title: 'Budget Planner',
      subtitle: `${formatCompactIDR(totalExpenses)} allocated`,
      icon: Calculator,
    },
    {
      screen: 'dashboard' as const,
      step: '06',
      title: 'Wedding Dashboard',
      subtitle: `${completedTasks}/${checklist.length} prep tasks done`,
      icon: LayoutDashboard,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Hero Section */}
      <section className="rounded-3xl overflow-hidden bg-white border border-[#E3D8C8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#7B7063] tracking-wide">
                Weddikuh · Indonesian AI Wedding Planner
              </p>
              <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#231F1B] mt-2 leading-[1.12] [text-wrap:balance]">
                Plan Your Dream Wedding Without the Hassle.
              </h1>
              <p className="text-sm sm:text-base text-[#5C5247] mt-3 leading-relaxed max-w-xl">
                Coordinate your wedding date, IDR budget, Indonesian vendors, and venue
                shortlist in one calm workspace powered by smart matching and Gemini AI.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setScreen('preferences')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#9E7835] hover:bg-[#836228] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{preferencesSaved ? 'Update Wedding Plan' : 'Start Planning'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setScreen('assistant')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-[#F2EBE0] hover:bg-[#E7DEC9] text-[#231F1B] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4 text-[#9E7835]" aria-hidden="true" />
                <span>Open AI Planner</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] sm:min-h-[260px] lg:min-h-full">
            <ResilientImage
              src="/src/assets/images/wedding_hero_garden_1797056813375.jpg"
              alt="Indonesian outdoor garden wedding reception at golden hour"
              fallbackTitle="Weddikuh Garden Reception"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#231F1B]/75 via-[#231F1B]/15 to-transparent flex items-end p-5">
              <div className="text-white">
                <p className="text-xs text-white/85">
                  {preferences.coupleNames || 'Your Celebration'} · {preferences.city}
                </p>
                <p className="font-serif-display text-xl font-semibold mt-0.5">
                  {preferences.concept}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wedding Planning Progress Overview */}
      <section
        aria-labelledby="progress-heading"
        className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-5 md:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2
              id="progress-heading"
              className="font-serif-display text-2xl font-semibold text-[#231F1B]"
            >
              Planning Progress
            </h2>
            <p className="text-xs text-[#5C5247] mt-0.5">
              Target Date: {preferences.weddingDate} · {preferences.guestCount} Guests ·{' '}
              {preferences.venueType}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-num text-2xl font-semibold text-[#836228]">
              {planningProgress}%
            </span>
            <button
              type="button"
              onClick={() => setScreen('dashboard')}
              className="text-xs font-semibold text-[#231F1B] underline underline-offset-4 hover:text-[#836228] cursor-pointer whitespace-nowrap"
            >
              View Dashboard
            </button>
          </div>
        </div>

        <div
          className="mt-3 h-2.5 w-full rounded-full bg-white/80 overflow-hidden"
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          <div className="rounded-xl bg-white p-3.5 border border-[#E3D8C8]">
            <p className="text-xs text-[#7B7063]">Total Budget</p>
            <p className="font-mono-num text-sm sm:text-base font-semibold text-[#231F1B] mt-1">
              {formatIDR(preferences.totalBudget)}
            </p>
          </div>
          <div className="rounded-xl bg-white p-3.5 border border-[#E3D8C8]">
            <p className="text-xs text-[#7B7063]">Estimated Spend</p>
            <p className="font-mono-num text-sm sm:text-base font-semibold text-[#231F1B] mt-1">
              {formatIDR(totalExpenses)}
            </p>
          </div>
          <div className="rounded-xl bg-white p-3.5 border border-[#E3D8C8]">
            <p className="text-xs text-[#7B7063]">Remaining Budget</p>
            <p
              className={`font-mono-num text-sm sm:text-base font-semibold mt-1 ${
                remainingBudget < 0 ? 'text-[#A63A3A]' : 'text-[#3D6B4B]'
              }`}
            >
              {formatIDR(remainingBudget)}
            </p>
          </div>
          <div className="rounded-xl bg-white p-3.5 border border-[#E3D8C8]">
            <p className="text-xs text-[#7B7063]">Selected Vendors</p>
            <p className="font-mono-num text-sm sm:text-base font-semibold text-[#231F1B] mt-1">
              {selectedVendors.length} chosen · {completedTasks}/{checklist.length} tasks
            </p>
          </div>
        </div>
      </section>

      {/* Quick Navigation Guided Journey */}
      <section aria-labelledby="quick-nav-heading">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2
              id="quick-nav-heading"
              className="font-serif-display text-2xl font-semibold text-[#231F1B]"
            >
              Quick Navigation
            </h2>
            <p className="text-xs text-[#7B7063]">
              Follow the guided steps or jump directly to any planning tool
            </p>
          </div>
          <Compass className="w-5 h-5 text-[#9E7835]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickNavItems.map((item) => {
            const Icon = item.icon;
            const isComplete =
              (item.screen === 'preferences' && preferencesSaved) ||
              (item.screen === 'assistant' && Boolean(aiPlan)) ||
              (item.screen === 'vendors' && selectedVendors.length > 0) ||
              (item.screen === 'venues' &&
                selectedVendors.some((v) => v.category === 'Wedding Venue'));

            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => setScreen(item.screen)}
                className="group text-left rounded-2xl bg-white border border-[#E3D8C8] hover:border-[#9E7835] p-4 min-h-[76px] flex items-center gap-3.5 transition-colors cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F2EBE0] group-hover:bg-[#EFE4D0] flex items-center justify-center shrink-0 transition-colors">
                  <Icon className="w-5 h-5 text-[#836228]" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs text-[#7B7063]">
                    <span className="font-mono-num">{item.step}</span>
                    {isComplete && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#3D6B4B] font-medium">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          Ready
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#231F1B] truncate mt-0.5">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#7B7063] truncate">{item.subtitle}</p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#7B7063] group-hover:text-[#836228] shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
