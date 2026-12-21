import {
  ArrowRight,
  Calendar,
  LayoutDashboard,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Wrench,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BATTERY_SPECS } from '../data/seedData';
import { ROLE_META, isBusinessRole } from '../data/permissions';

function fmt(n: number) {
  return n.toLocaleString('es-EC');
}

export function HomePoints() {
  const {
    user,
    pointsSummary,
    warranties,
    accelerators,
    navigate,
    setWarrantySubView,
  } = useApp();

  const activeAcc = accelerators.find((a) => a.active);
  const totalMaintenances = warranties.reduce((acc, w) => acc + w.maintenances.length, 0);
  const isDetallista = isBusinessRole(user.role);

  return (
    <div className="space-y-5">
      {/* Saludo y avatar con iniciales */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EE3124] text-[16px] font-bold text-white">
            {user.initials}
          </div>
          <div>
            <h2 className="font-display text-[28px] font-extrabold leading-none text-white sm:text-[32px]">
              Hola, {user.fullName.split(' ')[0]}
            </h2>
            <p className="mt-1 text-[13px] text-[#878A8F]">
              {ROLE_META[user.role].label} · {user.distributor}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('catalogo')}
          className="flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] font-semibold text-white transition-colors hover:border-[#FDB71A]"
        >
          <ShoppingBag className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
          <span>Ir al catálogo</span>
        </button>
      </div>

      {/* Rejilla principal desktop */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Tarjeta principal de puntos en amarillo sólido con texto negro */}
        <section
          data-tour="card-puntos"
          className="be-slant-pattern-yellow rounded-[14px] bg-[#FDB71A] p-5 text-black lg:col-span-7 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold text-black/75">
                Puntos disponibles
              </p>
              <p className="font-display mt-1 text-[44px] font-extrabold leading-none text-black tabular-nums sm:text-[52px]">
                {fmt(pointsSummary.available)}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-[12px] font-semibold text-black/70">Ganados este mes</p>
              <p className="font-display text-[24px] font-bold leading-tight text-black tabular-nums">
                +{fmt(pointsSummary.earnedThisMonth)}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-black/75 sm:justify-end">
                <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Vencen: {pointsSummary.expiryDate}</span>
              </p>
            </div>
          </div>

          {/* Desglose acumulados y canjeados */}
          <div className="mt-5 grid grid-cols-2 gap-3 border-y border-black/15 py-3.5">
            <div>
              <p className="text-[12px] font-medium text-black/70">Acumulados</p>
              <p className="font-display text-[24px] font-bold text-black tabular-nums">
                {fmt(pointsSummary.accumulated)}
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-black/70">Canjeados</p>
              <p className="font-display text-[24px] font-bold text-black tabular-nums">
                {fmt(pointsSummary.redeemed)}
              </p>
            </div>
          </div>

          {/* Categoría y barra de avance */}
          <div data-tour="card-categoria" className="mt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[14px] font-bold text-black">
                Categoría: {pointsSummary.category.name}
              </p>
              <p className="text-[13px] font-semibold text-black/80 tabular-nums">
                {pointsSummary.nextCategory
                  ? `${fmt(pointsSummary.pointsToNext)} pts para ${pointsSummary.nextCategory.name}`
                  : 'Categoría máxima alcanzada'}
              </p>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-black/15">
              <div
                className="h-full rounded-full bg-black transition-all duration-300"
                style={{ width: `${pointsSummary.progressPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[12px] font-medium text-black/70">
              Tu categoría depende de los acumulados y no baja al canjear.
            </p>
          </div>
        </section>

        {/* Columna derecha: acciones principales y contadores */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Accesos rápidos */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <button
              type="button"
              data-tour="btn-registrar-home"
              onClick={() => {
                navigate('garantias');
                setWarrantySubView('scanner');
              }}
              className="flex min-h-[54px] w-full items-center justify-between rounded-[8px] bg-[#EE3124] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A]"
            >
              <span className="flex items-center gap-3">
                <QrCode className="h-5 w-5" strokeWidth={1.75} />
                <span>Registrar garantía</span>
              </span>
              <ArrowRight className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('garantias');
                setWarrantySubView('list');
              }}
              className="flex min-h-[52px] w-full items-center justify-between rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#1C1C20]"
            >
              <span className="flex items-center gap-3">
                <Wrench className="h-5 w-5 text-[#FDB71A]" strokeWidth={1.75} />
                <span>Mantenimiento y reconocimiento</span>
              </span>
              <ArrowRight className="h-4 w-4 text-[#878A8F]" strokeWidth={1.75} />
            </button>
          </div>

          {/* Contadores */}
          <div className="grid flex-1 grid-cols-2 gap-3">
            <div className="flex flex-col justify-between rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
              <ShieldCheck className="h-5 w-5 text-[#FDB71A]" strokeWidth={1.75} />
              <div className="mt-3">
                <p className="font-display text-[32px] font-extrabold leading-none text-white tabular-nums">
                  {warranties.length}
                </p>
                <p className="mt-1 text-[13px] text-[#878A8F]">Activaciones</p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
              <Wrench className="h-5 w-5 text-[#EE3124]" strokeWidth={1.75} />
              <div className="mt-3">
                <p className="font-display text-[32px] font-extrabold leading-none text-white tabular-nums">
                  {totalMaintenances}
                </p>
                <p className="mt-1 text-[13px] text-[#878A8F]">Mantenimientos</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Banner Acelerador del mes */}
      {activeAcc && (
        <section
          data-tour="banner-acelerador"
          className="be-slant-pattern-red flex flex-col justify-between gap-4 rounded-[14px] border border-[#EE3124]/40 bg-[#121214] p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#EE3124] text-white">
              <Zap className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-[#FDB71A]">
                Acelerador del mes · {activeAcc.multiplier}x puntos
              </p>
              <h3 className="font-display text-[24px] font-bold leading-tight text-white">
                {activeAcc.title}
              </h3>
              <p className="mt-1 text-[13px] text-[#C7C9C8]">{activeAcc.condition}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('aceleradores')}
            className="flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-4 text-[14px] font-semibold text-white hover:border-[#FDB71A]"
          >
            <span>Ver aceleradores</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </section>
      )}

      {/* Acceso a Negocio para Detallista */}
      {isDetallista && (
        <div className="flex flex-col justify-between gap-3 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="h-5 w-5 text-[#FDB71A]" strokeWidth={1.75} />
            <div>
              <p className="text-[15px] font-semibold text-white">Panel de negocio habilitado</p>
              <p className="text-[13px] text-[#878A8F]">
                Como detallista también tienes acceso a resumen, tablero, Club y viajes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('negocio-resumen')}
            className="min-h-[44px] shrink-0 rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
          >
            Ver resumen
          </button>
        </div>
      )}

      {/* Tabla de puntos por tipo de batería */}
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-[22px] font-bold text-white">
            Puntos por tipo de batería
          </h3>
          <span className="text-[12px] text-[#878A8F]">
            Valores base por activación QR válida
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {BATTERY_SPECS.map((spec) => {
            const boosted = activeAcc?.batteryType === spec.type;
            const totalPts = boosted ? spec.basePoints * (activeAcc?.multiplier ?? 1) : spec.basePoints;
            return (
              <div
                key={spec.type}
                className={`rounded-[10px] border p-3.5 ${
                  boosted
                    ? 'border-[#EE3124] bg-[#1C1C20]'
                    : 'border-[#2A2A2F] bg-[#0B0B0D]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-1">
                  <span className="font-display text-[22px] font-extrabold text-white">
                    {spec.type}
                  </span>
                  <span className="font-display text-[22px] font-extrabold text-[#FDB71A] tabular-nums">
                    {totalPts} pts
                  </span>
                </div>
                <p className="mt-1 truncate text-[12px] text-[#878A8F]">{spec.label}</p>
                {boosted && (
                  <p className="mt-1 text-[11px] font-semibold text-[#FDB71A]">
                    2x activo (base {spec.basePoints})
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
