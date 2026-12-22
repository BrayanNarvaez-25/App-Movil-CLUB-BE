import { Menu, PlayCircle, ShoppingCart } from 'lucide-react';
import { ROLE_SEGMENT_LABEL } from '../config/appConfig';
import { useApp } from '../context/AppContext';
import { ROLE_META, getNavForRole, isPersonalPointsRole } from '../data/permissions';
import { calculateBusinessLevel } from '../data/seedData';
import { NotificationCenter } from './NotificationCenter';

export function TopHeader() {
  const {
    user,
    route,
    navigate,
    setMobileMenuOpen,
    startTour,
    activeCartCount,
    setCatalogSubView,
    pointsSummary,
    business,
  } = useApp();

  const currentNav = getNavForRole(user.role).find((n) => n.route === route);
  const title = currentNav?.label ?? 'Club de la Energía';

  const registrationPct = Math.round(
    (business.annualRegisteredUnits / Math.max(1, business.annualPurchasedUnits)) * 100
  );
  const businessLevel = calculateBusinessLevel(business.annualRegisteredUnits, registrationPct);
  const levelLabel =
    user.role === 'distribuidor' || user.role === 'mayorista'
      ? businessLevel.current?.name ?? 'Inicial'
      : pointsSummary.category.name;

  const headerContext = `${ROLE_SEGMENT_LABEL[user.role]} · ${ROLE_META[user.role].label} · ${levelLabel}`;

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[#2A2A2F] bg-black/95 px-4 backdrop-blur-md lg:h-16 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-[#2A2A2F] bg-[#121214] text-white hover:bg-[#1C1C20] lg:hidden"
          aria-label="Abrir menú lateral"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>

        <div className="min-w-0">
          <h1 className="font-display truncate text-[20px] font-bold leading-none tracking-wide text-white sm:text-[22px] lg:text-[24px]">
            {title}
          </h1>
          <p className="mt-0.5 truncate text-[12px] font-medium text-[#FDB71A]">
            {headerContext}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <NotificationCenter />

        <button
          type="button"
          onClick={startTour}
          className="flex h-11 shrink-0 items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-3 text-[13px] font-semibold text-white transition-colors hover:border-[#FDB71A] hover:text-[#FDB71A] whitespace-nowrap"
        >
          <PlayCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span className="hidden sm:inline">Recorrido demo</span>
          <span className="sm:hidden">Tour</span>
        </button>

        {isPersonalPointsRole(user.role) && (
          <button
            type="button"
            onClick={() => {
              navigate('catalogo');
              setCatalogSubView('cart');
            }}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-[#2A2A2F] bg-[#121214] text-white hover:border-[#EE3124]"
            aria-label={`Abrir carrito (${activeCartCount})`}
          >
            <ShoppingCart className="h-4 w-4" strokeWidth={1.75} />
            {activeCartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FDB71A] px-1 text-[10px] font-bold text-black tabular-nums">
                {activeCartCount}
              </span>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
