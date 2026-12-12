import React from 'react';
import {
  Calculator,
  HeartHandshake,
  Home,
  LayoutDashboard,
  MapPin,
  Sparkles,
  Store,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext.tsx';
import type { AppScreen } from '../shared/types.ts';

const MOBILE_TABS: Array<{
  id: AppScreen;
  label: string;
  matchScreens: AppScreen[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', matchScreens: ['home'], icon: Home },
  {
    id: 'preferences',
    label: 'Plan',
    matchScreens: ['preferences', 'assistant'],
    icon: Sparkles,
  },
  { id: 'vendors', label: 'Vendors', matchScreens: ['vendors'], icon: Store },
  { id: 'venues', label: 'Venues', matchScreens: ['venues'], icon: MapPin },
  {
    id: 'budget',
    label: 'Budget',
    matchScreens: ['budget', 'dashboard'],
    icon: Calculator,
  },
];

const DESKTOP_NAV: Array<{ id: AppScreen; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'assistant', label: 'AI Planner' },
  { id: 'vendors', label: 'Vendors' },
  { id: 'venues', label: 'Venues' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { screen, setScreen } = useWedding();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#231F1B]">
      {/* Sticky Top App Bar: 52px high, strict 3-zone contract */}
      <header className="sticky top-0 z-30 h-[52px] bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E3D8C8]">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#9E7835] rounded-lg"
          >
            <HeartHandshake className="w-5 h-5 text-[#9E7835]" aria-hidden="true" />
            <span className="font-serif-display text-2xl font-semibold tracking-tight text-[#231F1B]">
              Weddikuh
            </span>
          </button>

          {/* Zone 2: Desktop concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C5247]"
          >
            {DESKTOP_NAV.map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#9E7835] text-[#231F1B] font-semibold'
                      : 'border-transparent hover:text-[#231F1B] hover:border-[#D5C7B2]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setScreen('budget')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                screen === 'budget'
                  ? 'border-[#9E7835] text-[#231F1B] font-semibold'
                  : 'border-transparent hover:text-[#231F1B] hover:border-[#D5C7B2]'
              }`}
            >
              Budget
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setScreen('dashboard')}
              className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'dashboard'
                  ? 'bg-[#231F1B] text-[#FAF7F2]'
                  : 'bg-[#9E7835] text-white hover:bg-[#836228]'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dashboard</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Bottom Tab Bar: 64px high, thumb-zone anchored */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E3D8C8] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.matchScreens.includes(screen);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScreen(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center min-h-[44px] h-full transition-colors cursor-pointer ${
                  active ? 'text-[#836228]' : 'text-[#7B7063] hover:text-[#231F1B]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[11px] mt-1 tracking-tight whitespace-nowrap ${
                    active ? 'font-semibold text-[#231F1B]' : 'font-medium'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
