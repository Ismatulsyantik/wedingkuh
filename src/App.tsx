/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WeddingProvider, useWedding } from './context/WeddingContext.tsx';
import { AppShell } from './components/AppShell.tsx';
import { HomeView } from './components/HomeView.tsx';
import { PreferencesView } from './components/PreferencesView.tsx';
import { AIAssistantView } from './components/AIAssistantView.tsx';
import { VendorMarketplaceView } from './components/VendorMarketplaceView.tsx';
import { VenueFinderView } from './components/VenueFinderView.tsx';
import { BudgetPlannerView } from './components/BudgetPlannerView.tsx';
import { DashboardView } from './components/DashboardView.tsx';

function ScreenRouter() {
  const { screen } = useWedding();

  switch (screen) {
    case 'home':
      return <HomeView />;
    case 'preferences':
      return <PreferencesView />;
    case 'assistant':
      return <AIAssistantView />;
    case 'vendors':
      return <VendorMarketplaceView />;
    case 'venues':
      return <VenueFinderView />;
    case 'budget':
      return <BudgetPlannerView />;
    case 'dashboard':
      return <DashboardView />;
    default:
      return <HomeView />;
  }
}

export default function App() {
  return (
    <WeddingProvider>
      <AppShell>
        <ScreenRouter />
      </AppShell>
    </WeddingProvider>
  );
}
