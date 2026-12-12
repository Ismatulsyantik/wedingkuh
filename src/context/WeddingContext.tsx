import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_VENDORS } from '../shared/vendors.ts';
import { rankVendors } from '../shared/matching.ts';
import type {
  AIPlanResponse,
  AppScreen,
  ChecklistItem,
  MatchedVendor,
  Vendor,
  WeddingPreferences,
} from '../shared/types.ts';

const STORAGE_KEY = 'weddikuh_planner_state_v1';

const DEFAULT_PREFERENCES: WeddingPreferences = {
  coupleNames: 'Raka & Nadia',
  weddingDate: '2027-06-12',
  city: 'Jakarta',
  totalBudget: 280_000_000,
  guestCount: 300,
  concept: 'Intimate Garden',
  venueType: 'Garden Outdoor',
};

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'chk-1',
    phase: 'Foundation',
    task: 'Confirm wedding date, city, and guest count with both families',
    timeframe: '9–12 months before',
    completed: false,
  },
  {
    id: 'chk-2',
    phase: 'Venue & Catering',
    task: 'Lock wedding venue and verify capacity & rain-backup plan',
    timeframe: '8–10 months before',
    completed: false,
  },
  {
    id: 'chk-3',
    phase: 'Vendors',
    task: 'Book catering package and schedule Nusantara menu tasting',
    timeframe: '6–8 months before',
    completed: false,
  },
  {
    id: 'chk-4',
    phase: 'Bridal & Decor',
    task: 'Reserve Makeup Artist, Pelaminan Decoration, and Photography team',
    timeframe: '5–7 months before',
    completed: false,
  },
  {
    id: 'chk-5',
    phase: 'Administration',
    task: 'Prepare KUA or civil registry documents & N1–N4 letters',
    timeframe: '2–3 months before',
    completed: false,
  },
  {
    id: 'chk-6',
    phase: 'Final Prep',
    task: 'Conduct vendor technical meeting and final venue walkthrough',
    timeframe: '2–4 weeks before',
    completed: false,
  },
];

interface PersistedState {
  preferences: WeddingPreferences;
  preferencesSaved: boolean;
  selectedVendorIds: string[];
  checklist: ChecklistItem[];
  aiPlan: AIPlanResponse | null;
}

interface WeddingContextValue {
  screen: AppScreen;
  setScreen: (screen: AppScreen) => void;
  preferences: WeddingPreferences;
  preferencesSaved: boolean;
  updatePreferences: (next: WeddingPreferences) => void;
  vendors: Vendor[];
  matchedVendors: MatchedVendor[];
  selectedVendorIds: string[];
  selectedVendors: Vendor[];
  toggleVendorSelection: (vendorId: string) => void;
  selectExclusiveVenue: (vendorId: string) => void;
  clearSelectedVendors: () => void;
  checklist: ChecklistItem[];
  toggleChecklistItem: (id: string) => void;
  addChecklistItem: (task: string, phase?: string, timeframe?: string) => void;
  aiPlan: AIPlanResponse | null;
  aiLoading: boolean;
  aiError: string | null;
  generateAIPlan: (overridePrefs?: WeddingPreferences) => Promise<boolean>;
  totalExpenses: number;
  remainingBudget: number;
  planningProgress: number;
}

const WeddingContext = createContext<WeddingContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        preferences: DEFAULT_PREFERENCES,
        preferencesSaved: false,
        selectedVendorIds: [],
        checklist: DEFAULT_CHECKLIST,
        aiPlan: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      preferences: parsed.preferences ?? DEFAULT_PREFERENCES,
      preferencesSaved: Boolean(parsed.preferencesSaved),
      selectedVendorIds: Array.isArray(parsed.selectedVendorIds)
        ? parsed.selectedVendorIds
        : [],
      checklist:
        Array.isArray(parsed.checklist) && parsed.checklist.length > 0
          ? parsed.checklist
          : DEFAULT_CHECKLIST,
      aiPlan: parsed.aiPlan ?? null,
    };
  } catch {
    return {
      preferences: DEFAULT_PREFERENCES,
      preferencesSaved: false,
      selectedVendorIds: [],
      checklist: DEFAULT_CHECKLIST,
      aiPlan: null,
    };
  }
}

export function WeddingProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [vendors, setVendors] = useState<Vendor[]>(DEMO_VENDORS);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    let active = true;
    fetch('/api/vendors')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.vendors && Array.isArray(data.vendors)) {
          setVendors(data.vendors);
        }
      })
      .catch(() => {
        // Keep bundled demo catalog if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const matchedVendors = useMemo(
    () => rankVendors(vendors, state.preferences),
    [vendors, state.preferences]
  );

  const selectedVendors = useMemo(
    () => vendors.filter((v) => state.selectedVendorIds.includes(v.id)),
    [vendors, state.selectedVendorIds]
  );

  const totalExpenses = useMemo(
    () => selectedVendors.reduce((sum, v) => sum + v.price, 0),
    [selectedVendors]
  );

  const remainingBudget = state.preferences.totalBudget - totalExpenses;

  const planningProgress = useMemo(() => {
    let score = 0;
    if (state.preferencesSaved) score += 20;
    if (state.aiPlan) score += 20;
    const hasVenue = selectedVendors.some((v) => v.category === 'Wedding Venue');
    if (hasVenue) score += 20;
    if (selectedVendors.length >= 3) score += 15;
    const doneTasks = state.checklist.filter((c) => c.completed).length;
    const taskRatio = state.checklist.length > 0 ? doneTasks / state.checklist.length : 0;
    score += Math.round(taskRatio * 25);
    return Math.min(100, score);
  }, [state.preferencesSaved, state.aiPlan, selectedVendors, state.checklist]);

  const updatePreferences = (next: WeddingPreferences) => {
    setState((prev) => ({
      ...prev,
      preferences: next,
      preferencesSaved: true,
    }));
  };

  const toggleVendorSelection = (vendorId: string) => {
    setState((prev) => {
      const exists = prev.selectedVendorIds.includes(vendorId);
      return {
        ...prev,
        selectedVendorIds: exists
          ? prev.selectedVendorIds.filter((id) => id !== vendorId)
          : [...prev.selectedVendorIds, vendorId],
      };
    });
  };

  const selectExclusiveVenue = (vendorId: string) => {
    setState((prev) => {
      const venueIds = new Set(
        vendors.filter((v) => v.category === 'Wedding Venue').map((v) => v.id)
      );
      const alreadySelected = prev.selectedVendorIds.includes(vendorId);
      const withoutVenues = prev.selectedVendorIds.filter((id) => !venueIds.has(id));
      return {
        ...prev,
        selectedVendorIds: alreadySelected ? withoutVenues : [...withoutVenues, vendorId],
      };
    });
  };

  const clearSelectedVendors = () => {
    setState((prev) => ({ ...prev, selectedVendorIds: [] }));
  };

  const toggleChecklistItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const addChecklistItem = (
    task: string,
    phase = 'Custom',
    timeframe = 'Before Wedding'
  ) => {
    const trimmed = task.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      checklist: [
        {
          id: `custom-${Date.now()}`,
          phase,
          task: trimmed,
          timeframe,
          completed: false,
        },
        ...prev.checklist,
      ],
    }));
  };

  const generateAIPlan = async (overridePrefs?: WeddingPreferences): Promise<boolean> => {
    const prefsToUse = overridePrefs ?? state.preferences;
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences: prefsToUse,
          selectedVendorIds: state.selectedVendorIds,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to generate AI wedding plan.');
      }
      const plan = data as AIPlanResponse;
      setState((prev) => {
        const existingCompleted = new Map(
          prev.checklist.map((item) => [item.task.toLowerCase(), item.completed])
        );
        const syncedChecklist: ChecklistItem[] =
          plan.planning_checklist && plan.planning_checklist.length > 0
            ? plan.planning_checklist.map((item, idx) => ({
                id: item.id || `ai-${idx}`,
                phase: item.phase || 'Preparation',
                task: item.task,
                timeframe: item.timeframe || 'Scheduled',
                completed: existingCompleted.get(item.task.toLowerCase()) ?? false,
              }))
            : prev.checklist;

        return {
          ...prev,
          preferences: prefsToUse,
          preferencesSaved: true,
          aiPlan: plan,
          checklist: syncedChecklist,
        };
      });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to connect to Gemini AI planner.';
      setAiError(msg);
      return false;
    } finally {
      setAiLoading(false);
    }
  };

  const navigateAndScroll = (nextScreen: AppScreen) => {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <WeddingContext.Provider
      value={{
        screen,
        setScreen: navigateAndScroll,
        preferences: state.preferences,
        preferencesSaved: state.preferencesSaved,
        updatePreferences,
        vendors,
        matchedVendors,
        selectedVendorIds: state.selectedVendorIds,
        selectedVendors,
        toggleVendorSelection,
        selectExclusiveVenue,
        clearSelectedVendors,
        checklist: state.checklist,
        toggleChecklistItem,
        addChecklistItem,
        aiPlan: state.aiPlan,
        aiLoading,
        aiError,
        generateAIPlan,
        totalExpenses,
        remainingBudget,
        planningProgress,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) {
    throw new Error('useWedding must be used inside WeddingProvider');
  }
  return ctx;
}
