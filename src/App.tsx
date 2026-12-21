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
  BusinessBenefitsView,
  BusinessClientsView,
  BusinessClubView,
  BusinessCommunicationsView,
  BusinessDashboardView,
  BusinessSummaryView,
  BusinessTeamView,
  BusinessTripsView,
  BusinessWarrantiesReadOnlyView,
} from './components/BusinessView';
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
      case 'garantias':
        return <WarrantiesView />;
      case 'catalogo':
        return <CatalogView />;
      case 'puntos':
        return <PointsHistoryView />;
      case 'aceleradores':
        return <AcceleratorsView />;
      case 'capacitaciones':
        return <TrainingsView />;
      case 'negocio-resumen':
        return <BusinessSummaryView />;
      case 'negocio-tablero':
        return <BusinessDashboardView />;
      case 'negocio-garantias':
        return <BusinessWarrantiesReadOnlyView />;
      case 'negocio-club':
        return <BusinessClubView />;
      case 'negocio-beneficios':
        return <BusinessBenefitsView />;
      case 'negocio-equipo':
        return <BusinessTeamView />;
      case 'negocio-clientes':
        return <BusinessClientsView />;
      case 'negocio-viajes':
        return <BusinessTripsView />;
      case 'negocio-comunicaciones':
        return <BusinessCommunicationsView />;
      case 'perfil':
        return <AccountView />;
      default:
        return <HomePoints />;
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-black text-white">
      <Sidebar />

      {/* El sidebar expandido por hover se superpone al contenido sin desplazarlo; solo cuando se fija se reserva 264px */}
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
      <WhatsAppFab />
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
