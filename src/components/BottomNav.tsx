import React from 'react';
import {
  Award,
  BarChart3,
  Gift,
  Home,
  LayoutDashboard,
  QrCode,
  ShoppingBag,
  Trophy,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getBottomNavRoutes, getNavForRole } from '../data/permissions';
import type { AppRoute } from '../types';

const ROUTE_ICON: Partial<Record<AppRoute, React.ComponentType<{ className?: string; strokeWidth?: number }>>> = {
  inicio: Home,
  catalogo: ShoppingBag,
  garantias: QrCode,
  puntos: Award,
  perfil: User,
  'negocio-resumen': LayoutDashboard,
  'negocio-tablero': BarChart3,
  'negocio-club': Trophy,
  'negocio-beneficios': Gift,
};

export function BottomNav() {
  const { user, route, navigate, setWarrantySubView, activeCartCount } = useApp();
  const routes = getBottomNavRoutes(user.role);
  const allNav = getNavForRole(user.role);

  return (
    <nav
      aria-label="Navegación inferior"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#2A2A2F] bg-black/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        {routes.map((itemRoute, index) => {
          const isCenter = index === 2 && itemRoute === 'garantias';
          const isActive = route === itemRoute;
          const Icon = ROUTE_ICON[itemRoute] ?? Home;
          const meta = allNav.find((n) => n.route === itemRoute);
          const label = isCenter ? 'Registrar' : meta?.shortLabel ?? itemRoute;

          if (isCenter) {
            return (
              <div key={itemRoute} className="flex items-center justify-center">
                <button
                  type="button"
                  data-tour="btn-registrar"
                  onClick={() => {
                    navigate('garantias');
                    setWarrantySubView('scanner');
                  }}
                  className={`flex h-12 min-w-[60px] flex-col items-center justify-center rounded-[12px] px-2 transition-colors ${
                    isActive
                      ? 'bg-[#C9251A] text-white'
                      : 'bg-[#EE3124] text-white hover:bg-[#C9251A]'
                  }`}
                  aria-label="Registrar garantía"
                >
                  <QrCode className="h-5 w-5" strokeWidth={1.75} />
                  <span className="mt-0.5 whitespace-nowrap text-[10px] font-semibold leading-none">
                    {label}
                  </span>
                </button>
              </div>
            );
          }

          return (
            <button
              key={itemRoute}
              type="button"
              onClick={() => navigate(itemRoute)}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[8px] px-1 transition-colors ${
                isActive ? 'text-[#FDB71A]' : 'text-[#878A8F] hover:text-white'
              }`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
                {itemRoute === 'catalogo' && activeCartCount > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FDB71A] px-1 text-[10px] font-bold text-black tabular-nums">
                    {activeCartCount}
                  </span>
                )}
              </span>
              <span className="truncate whitespace-nowrap text-[11px] font-medium leading-none">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
