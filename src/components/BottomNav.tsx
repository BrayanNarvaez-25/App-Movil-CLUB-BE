import React from 'react';
import {
  BarChart3,
  Car,
  Home,
  LayoutDashboard,
  MoreHorizontal,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getBottomNavSlots, getNavForRole } from '../data/permissions';
import type { AppRoute } from '../types';

const ROUTE_ICON: Partial<Record<AppRoute, React.ComponentType<{ className?: string; strokeWidth?: number }>>> = {
  inicio: Home,
  activar: QrCode,
  mantenimiento: Wrench,
  catalogo: ShoppingBag,
  resumen: LayoutDashboard,
  clientes: Car,
  equipo: Users,
  tablero: BarChart3,
  garantias: ShieldCheck,
};

export function BottomNav() {
  const { user, route, navigate, setMobileMenuOpen, mobileMenuOpen, activeCartCount } = useApp();
  const slots = getBottomNavSlots(user.role);
  const allNav = getNavForRole(user.role);

  return (
    <nav
      aria-label="Navegación inferior"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#2A2A2F] bg-black/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        {slots.map((slot) => {
          if (slot === 'mas') {
            return (
              <button
                key="mas"
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[8px] px-1 transition-colors ${
                  mobileMenuOpen ? 'text-[#FDB71A]' : 'text-[#878A8F] hover:text-white'
                }`}
                aria-label="Abrir menú Más"
              >
                <MoreHorizontal className="h-5 w-5" strokeWidth={1.75} />
                <span className="truncate whitespace-nowrap text-[11px] font-medium leading-none">
                  Más
                </span>
              </button>
            );
          }

          const isActive = route === slot;
          const Icon = ROUTE_ICON[slot] ?? Home;
          const meta = allNav.find((n) => n.route === slot);
          const label = meta?.shortLabel ?? slot;

          if (slot === 'activar') {
            return (
              <div key={slot} className="flex items-center justify-center">
                <button
                  type="button"
                  data-tour="btn-registrar"
                  onClick={() => navigate('activar')}
                  className={`flex h-12 min-w-[60px] flex-col items-center justify-center rounded-[12px] px-2 transition-colors ${
                    isActive
                      ? 'bg-[#C9251A] text-white'
                      : 'bg-[#EE3124] text-white hover:bg-[#C9251A]'
                  }`}
                  aria-label="Activar garantía"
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
              key={slot}
              type="button"
              onClick={() => navigate(slot)}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[8px] px-1 transition-colors ${
                isActive ? 'text-[#FDB71A]' : 'text-[#878A8F] hover:text-white'
              }`}
            >
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
                {slot === 'catalogo' && activeCartCount > 0 && (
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
