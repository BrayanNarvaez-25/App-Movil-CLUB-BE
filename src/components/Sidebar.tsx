import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  Car,
  ChevronDown,
  FileText,
  Gift,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  Pin,
  PinOff,
  Plane,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  User,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GROUP_LABELS, ROLE_META, getNavForRole, type NavItemConfig } from '../data/permissions';
import { BrandLogo } from './BrandLogo';

const ICON_MAP: Record<NavItemConfig['icon'], React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Home,
  QrCode,
  Wrench,
  ShoppingBag,
  PackageCheck,
  Award,
  GraduationCap,
  Zap,
  LayoutDashboard,
  BarChart3,
  ShieldCheck,
  Trophy,
  Gift,
  Users,
  Car,
  Plane,
  Bell,
  User,
  FileText,
};

export function Sidebar() {
  const {
    user,
    route,
    navigate,
    sidebarPinned,
    setSidebarPinned,
    mobileMenuOpen,
    setMobileMenuOpen,
    tourForceSidebarOpen,
    unreadCommunicationsCount,
    activeCartCount,
    logout,
  } = useApp();

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const navItems = getNavForRole(user.role);

  const activeItem = navItems.find((i) => i.route === route);
  const activeGroup = activeItem?.group ?? 'principal';

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    principal: true,
    recompensas: true,
    negocio: true,
    cuenta: true,
  });

  useEffect(() => {
    setOpenGroups((prev) => ({ ...prev, [activeGroup]: true }));
  }, [activeGroup]);

  const expanded = sidebarPinned || hovered || focused || tourForceSidebarOpen;

  const clearTimers = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    openTimerRef.current = null;
    closeTimerRef.current = null;
  };

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFocused(false);
        setHovered(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setMobileMenuOpen]);

  const handleMouseEnter = () => {
    clearTimers();
    openTimerRef.current = window.setTimeout(() => setHovered(true), 80);
  };

  const handleMouseLeave = () => {
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => setHovered(false), 200);
  };

  const groups: NavItemConfig['group'][] = ['principal', 'recompensas', 'negocio', 'cuenta'];

  const getBadgeCount = (itemRoute: string) => {
    if (itemRoute === 'comunicaciones') return unreadCommunicationsCount;
    if (itemRoute === 'catalogo') return activeCartCount;
    return 0;
  };

  const renderNavContent = (isExpanded: boolean, isMobile: boolean) => (
    <div className="flex h-full flex-col bg-black text-white">
      {/* Cabecera de logo */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-[#2A2A2F] ${
          isExpanded ? 'justify-between px-4' : 'justify-center px-2'
        }`}
      >
        {isExpanded ? (
          <div className="flex items-center overflow-hidden">
            <BrandLogo variant="horizontal-color" className="h-9 w-auto max-w-[168px]" />
          </div>
        ) : (
          <BrandLogo variant="symbol" className="h-10 w-10 shrink-0" />
        )}
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-[#C7C9C8] hover:bg-[#1C1C20] hover:text-white"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Navegación por grupos */}
      <nav
        aria-label="Navegación principal"
        className="flex-1 overflow-y-auto overflow-x-hidden py-3"
      >
        {groups.map((group) => {
          const items = navItems.filter((item) => item.group === group);
          if (items.length === 0) return null;
          const isOpen = openGroups[group] || group === activeGroup;

          return (
            <div key={group} className="mb-2">
              {isExpanded ? (
                <button
                  type="button"
                  onClick={() =>
                    setOpenGroups((prev) => ({
                      ...prev,
                      [group]: group === activeGroup ? true : !prev[group],
                    }))
                  }
                  className="flex w-full items-center justify-between px-4 py-1.5 text-left text-[12px] font-semibold tracking-wide text-[#878A8F] hover:text-white"
                >
                  <span>{GROUP_LABELS[group]}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isOpen ? 'rotate-0' : '-rotate-90'
                    }`}
                    strokeWidth={1.75}
                  />
                </button>
              ) : (
                <div className="mx-3 my-2 border-t border-[#2A2A2F]" aria-hidden="true" />
              )}

              {(isOpen || !isExpanded) && (
                <ul className="space-y-0.5 px-2">
                  {items.map((item) => {
                    const Icon = ICON_MAP[item.icon];
                    const isActive = route === item.route;
                    const badge = getBadgeCount(item.route);

                    return (
                      <li key={item.route}>
                        <button
                          type="button"
                          onClick={() => navigate(item.route)}
                          title={!isExpanded ? item.label : undefined}
                          className={`group relative flex min-h-[44px] w-full items-center rounded-[8px] transition-colors duration-150 ${
                            isExpanded ? 'gap-3 px-3' : 'justify-center px-0'
                          } ${
                            isActive
                              ? 'bg-[#EE3124] text-white'
                              : 'text-[#C7C9C8] hover:bg-[#1C1C20] hover:text-white'
                          }`}
                        >
                          {/* Barra amarilla de 3 px a la izquierda en activo (especificación §4) */}
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-1 left-0 top-1 w-[3px] rounded-r bg-[#FDB71A]"
                            />
                          )}
                          <span className="relative flex shrink-0 items-center justify-center">
                            <Icon
                              className={`h-5 w-5 ${
                                isActive ? 'text-white' : 'text-[#878A8F] group-hover:text-white'
                              }`}
                              strokeWidth={1.75}
                            />
                            {!isExpanded && badge > 0 && (
                              <span
                                aria-label={`${badge} pendiente`}
                                className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#FDB71A] ring-2 ring-black"
                              />
                            )}
                          </span>
                          {isExpanded && (
                            <>
                              <span className="truncate whitespace-nowrap text-[14px] font-medium">
                                {item.label}
                              </span>
                              {badge > 0 && (
                                <span className="ml-auto shrink-0 rounded-[6px] bg-[#FDB71A] px-1.5 py-0.5 text-[11px] font-bold text-black tabular-nums">
                                  {badge}
                                </span>
                              )}
                            </>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Pie del sidebar */}
      <div className="shrink-0 border-t border-[#2A2A2F] p-2">
        {isExpanded && (
          <div className="mb-2 flex items-center gap-2.5 rounded-[8px] bg-[#121214] px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FDB71A] text-[12px] font-bold text-black">
              {user.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-white">{user.fullName}</p>
              <p className="truncate text-[12px] text-[#878A8F]">{ROLE_META[user.role].label}</p>
            </div>
          </div>
        )}

        {!isMobile && (
          <button
            type="button"
            onClick={() => setSidebarPinned(!sidebarPinned)}
            className={`flex min-h-[44px] w-full items-center rounded-[8px] text-[13px] font-medium transition-colors ${
              isExpanded ? 'gap-3 px-3' : 'justify-center px-0'
            } ${
              sidebarPinned
                ? 'bg-[#1C1C20] text-[#FDB71A]'
                : 'text-[#878A8F] hover:bg-[#1C1C20] hover:text-white'
            }`}
            title={sidebarPinned ? 'Soltar navegación' : 'Fijar navegación'}
          >
            {sidebarPinned ? (
              <PinOff className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <Pin className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            )}
            {isExpanded && (
              <span className="truncate whitespace-nowrap">
                {sidebarPinned ? 'Soltar navegación' : 'Fijar navegación'}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={logout}
          title={!isExpanded ? 'Cerrar sesión' : undefined}
          aria-label="Cerrar sesión"
          className={`flex min-h-[44px] w-full items-center rounded-[8px] text-[13px] font-medium text-[#FCA5A5] transition-colors hover:bg-[#B91C1C]/20 hover:text-white ${
            isExpanded ? 'gap-3 px-3' : 'justify-center px-0'
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          {isExpanded && (
            <span className="truncate whitespace-nowrap">Cerrar sesión</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar escritorio (>=1024px): superpuesto al expandir, sin mover el contenido */}
      <aside
        data-tour="sidebar"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocused(false);
          }
        }}
        style={{
          width: expanded ? 264 : 72,
          transition: 'width 220ms ease-out',
        }}
        className={`fixed bottom-0 left-0 top-0 z-40 hidden border-r border-[#2A2A2F] bg-black lg:block ${
          expanded ? 'shadow-2xl shadow-black/70' : ''
        }`}
      >
        {renderNavContent(expanded, false)}
      </aside>

      {/* Drawer móvil y tablet (<1024px) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú lateral">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative h-full w-[280px] max-w-[85vw] border-r border-[#2A2A2F] bg-black">
            {renderNavContent(true, true)}
          </aside>
        </div>
      )}
    </>
  );
}
