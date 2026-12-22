import { AppProvider, useApp } from './context/AppContext';
import { AccessFlow } from './components/AccessFlow';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { TopHeader } from './components/TopHeader';
import { WhatsAppFab } from './components/WhatsAppFab';
import { HomePoints } from './components/HomePoints';
import { WarrantiesView } from './components/WarrantiesView';
import { CatalogView } from './components/CatalogView';
import {
  AcceleratorsView,
  PointsHistoryView,
  TrainingsView,
} from './components/PointsExtrasView';
import {
  BusinessClubView,
  BusinessCommunicationsView,
  BusinessDashboardView,
  BusinessSummaryView,
  BusinessTeamView,
  BusinessTripsView,
  BusinessWarrantiesReadOnlyView,
} from './components/BusinessView';
import { BenefitsPortalView } from './components/benefits/BenefitsPortalView';
import { DistributorClientsView } from './components/DistributorClientsView';
import { AccountView } from './components/AccountView';
import { DemoTour } from './components/DemoTour';
import { ToastStack } from './components/ToastStack';

function AppShell() {
  const { isAuthenticated, route, sidebarPinned } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <AccessFlow />
        <ToastStack />
      </>
    );
  }

  const renderScreen = () => {
    switch (route) {
      case 'inicio':
        return <HomePoints />;
      case 'activar':
      case 'mantenimiento':
        return <WarrantiesView />;
      case 'catalogo':
      case 'canjes':
        return <CatalogView />;
      case 'puntos':
        return <PointsHistoryView />;
      case 'aceleradores':
        return <AcceleratorsView />;
      case 'capacitaciones':
        return <TrainingsView />;
      case 'resumen':
        return <BusinessSummaryView />;
      case 'tablero':
        return <BusinessDashboardView />;
      case 'garantias':
        return <BusinessWarrantiesReadOnlyView />;
      case 'club':
        return <BusinessClubView />;
      case 'beneficios':
        return <BenefitsPortalView />;
      case 'equipo':
        return <BusinessTeamView />;
      case 'clientes':
        return <DistributorClientsView />;
      case 'viajes':
        return <BusinessTripsView />;
      case 'comunicaciones':
        return <BusinessCommunicationsView />;
      case 'perfil':
        return <AccountView />;
      case 'terminos':
        return <AccountView focusLegals />;
      default:
        return <HomePoints />;
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-black text-white">
      <Sidebar />

      <div
        className={`flex min-h-screen flex-col transition-none ${
          sidebarPinned ? 'lg:pl-[264px]' : 'lg:pl-[72px]'
        }`}
      >
        <TopHeader />

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-24 pt-5 sm:px-6 lg:pb-10 lg:pt-6">
          {renderScreen()}
        </main>
      </div>

      <BottomNav />
      {route === 'inicio' && <WhatsAppFab />}
      <DemoTour />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
