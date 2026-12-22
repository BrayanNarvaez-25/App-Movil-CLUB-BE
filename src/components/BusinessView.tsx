import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Car,
  Check,
  Copy,
  Download,
  Gift,
  Plane,
  ShieldCheck,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BENEFIT_ITEMS,
  BUSINESS_LEVELS,
  TRAVEL_DESTINATIONS,
  calculateBusinessLevel,
} from '../data/seedData';
import type { BenefitCategory } from '../types';
import { buildSpreadsheetXml, downloadTextFile } from '../utils/exportUtils';

function fmt(n: number) {
  return n.toLocaleString('es-EC');
}

function getRegistrationPct(registered: number, purchased: number) {
  return Math.min(100, Math.round((registered / Math.max(1, purchased)) * 100));
}

function RingChart({ pct }: { pct: number }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
      <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#2A2A2F"
          strokeWidth="12"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#FDB71A"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 450ms ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-[36px] font-extrabold leading-none text-white tabular-nums">
          {pct}%
        </span>
        <span className="mt-1 text-[11px] font-medium text-[#878A8F]">registradas</span>
      </div>
    </div>
  );
}

// 1. Resumen del negocio
export function BusinessSummaryView() {
  const { business, warranties, navigate, user } = useApp();
  const pct = getRegistrationPct(business.annualRegisteredUnits, business.annualPurchasedUnits);
  const levelInfo = calculateBusinessLevel(business.annualRegisteredUnits, pct);

  const rankedBranches = useMemo(
    () =>
      [...business.branches].sort(
        (a, b) =>
          getRegistrationPct(b.registeredUnits, b.purchasedUnits) -
          getRegistrationPct(a.registeredUnits, a.purchasedUnits)
      ),
    [business.branches]
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[28px] font-extrabold text-white sm:text-[32px]">
          Resumen del negocio
        </h2>
        <p className="mt-1 text-[13px] text-[#878A8F]">
          {user.distributor} · Consolidado anual 2026
        </p>
      </div>

      {/* Rejilla superior: anillo + métricas + nivel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section
          data-tour="biz-ring"
          className="flex flex-col items-center gap-5 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 sm:flex-row lg:col-span-7"
        >
          <RingChart pct={pct} />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-[12px] font-semibold text-[#FDB71A]">
              Baterías registradas frente a compradas
            </p>
            <h3 className="font-display mt-1 text-[32px] font-extrabold leading-none text-white tabular-nums">
              {fmt(business.annualRegisteredUnits)} / {fmt(business.annualPurchasedUnits)}
            </h3>
            <p className="mt-2 text-[13px] text-[#C7C9C8]">
              {pct >= 80
                ? 'Cumples el mínimo del 80 % para solicitar beneficios del Club.'
                : `Te faltan ${80 - pct} puntos porcentuales para habilitar solicitudes de beneficios.`}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-4 border-t border-[#2A2A2F] pt-3 sm:justify-start">
              <div>
                <p className="font-display text-[24px] font-bold text-white tabular-nums">
                  {fmt(business.monthlyRegisteredUnits)}
                </p>
                <p className="text-[12px] text-[#878A8F]">Registros del mes</p>
              </div>
              <div>
                <p className="font-display text-[24px] font-bold text-white tabular-nums">
                  {business.activeDependientes}
                </p>
                <p className="text-[12px] text-[#878A8F]">Dependientes activos</p>
              </div>
            </div>
          </div>
        </section>

        {/* Tarjeta nivel */}
        <section
          data-tour="biz-level"
          className="be-slant-pattern-yellow flex flex-col justify-between rounded-[14px] bg-[#FDB71A] p-5 text-black lg:col-span-5"
        >
          <div>
            <p className="text-[12px] font-bold text-black/75">Club de la Energía</p>
            <h3 className="font-display mt-1 text-[40px] font-extrabold leading-none text-black">
              Nivel {levelInfo.current?.name ?? 'Inicial'}
            </h3>
            <p className="mt-2 text-[13px] font-medium text-black/80">
              Por unidades: <span className="font-bold">{levelInfo.byUnits?.name ?? 'En progreso'}</span> · Por registro:{' '}
              <span className="font-bold">{levelInfo.byPct?.name ?? 'En progreso'}</span>. El nivel final es el menor de ambos.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/15 pt-3">
            <span className="text-[12px] font-bold text-black/80">
              Catálogo beneficios: {levelInfo.current?.benefitsCatalogPct ?? 0} %
            </span>
            <button
              type="button"
              onClick={() => navigate('club')}
              className="flex min-h-[38px] items-center gap-1.5 rounded-[8px] bg-black px-3 text-[13px] font-semibold text-white"
            >
              <span>Ver metas</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </section>
      </div>

      {/* Accesos rápidos operativos para registrar garantía o mantenimiento */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => navigate('activar')}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-[8px] bg-[#EE3124] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#C9251A]"
        >
          <span>Registrar garantía (QR)</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => navigate('mantenimiento')}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-5 text-[15px] font-semibold text-white transition-colors hover:border-[#FDB71A]"
        >
          <span>Mantenimiento y reconocimiento</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Ranking por local + Garantías recientes */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section
          data-tour="biz-ranking"
          className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-[22px] font-bold text-white">Ranking por local</h3>
            <button
              type="button"
              onClick={() => navigate('tablero')}
              className="text-[13px] font-semibold text-[#FDB71A] hover:underline"
            >
              Abrir tablero
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {rankedBranches.map((br, idx) => {
              const brPct = getRegistrationPct(br.registeredUnits, br.purchasedUnits);
              return (
                <div key={br.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[14px]">
                    <span className="font-semibold text-white">
                      {idx + 1}. {br.name} <span className="text-[12px] font-normal text-[#878A8F]">· {br.city}</span>
                    </span>
                    <span className="font-display text-[18px] font-bold text-[#FDB71A] tabular-nums">
                      {brPct}% ({fmt(br.registeredUnits)})
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#2A2A2F]">
                    <div
                      className={`h-full rounded-full ${brPct >= 80 ? 'bg-[#FDB71A]' : 'bg-[#EE3124]'}`}
                      style={{ width: `${brPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-[22px] font-bold text-white">Garantías recientes</h3>
            <button
              type="button"
              onClick={() => navigate('garantias')}
              className="text-[13px] font-semibold text-[#FDB71A] hover:underline"
            >
              Ver todas
            </button>
          </div>

          <div className="mt-3 divide-y divide-[#2A2A2F]">
            {warranties.slice(0, 4).map((w) => (
              <div key={w.id} className="flex items-center justify-between gap-2 py-3 text-[13px]">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">
                    {w.plate} · {w.batteryType}
                  </p>
                  <p className="truncate text-[12px] text-[#878A8F]">
                    {w.branch} · {w.registeredBy}
                  </p>
                </div>
                <span className="shrink-0 text-[12px] text-[#C7C9C8] tabular-nums">
                  {w.activationDate}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

// 2. Tablero y exportación CSV
export function BusinessDashboardView() {
  const { business, notify } = useApp();
  const [branchFilter, setBranchFilter] = useState('Todas');

  const visibleBranches = useMemo(
    () =>
      branchFilter === 'Todas'
        ? business.branches
        : business.branches.filter((b) => b.name === branchFilter),
    [business.branches, branchFilter]
  );

  const visibleStaff = useMemo(
    () =>
      branchFilter === 'Todas'
        ? business.staff
        : business.staff.filter((s) => s.branch === branchFilter),
    [business.staff, branchFilter]
  );

  const maxMonthly = Math.max(...business.monthlySeries.map((m) => m.purchased), 1);

  const handleDownloadCsv = () => {
    const headers = ['Sucursal', 'Ciudad', 'Compradas', 'Registradas', 'Porcentaje Registro', 'Registros Mes', 'Personal Activo'];
    const dataRows = visibleBranches.map((b) => [
      b.name,
      b.city,
      String(b.purchasedUnits),
      String(b.registeredUnits),
      `${getRegistrationPct(b.registeredUnits, b.purchasedUnits)}%`,
      String(b.monthlyRegistered),
      String(b.activeStaff),
    ]);
    const csv = [headers, ...dataRows]
      .map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    downloadTextFile(csv, 'tablero-club-energia-2026.csv', 'text/csv;charset=utf-8;');
    notify('Reporte CSV de tu negocio descargado.', 'success');
  };

  const handleDownloadExcel = () => {
    const headers = ['Sucursal', 'Ciudad', 'Compradas', 'Registradas', 'Porcentaje Registro', 'Registros Mes', 'Personal Activo'];
    const dataRows = visibleBranches.map((b) => [
      b.name,
      b.city,
      b.purchasedUnits,
      b.registeredUnits,
      `${getRegistrationPct(b.registeredUnits, b.purchasedUnits)}%`,
      b.monthlyRegistered,
      b.activeStaff,
    ]);
    const xml = buildSpreadsheetXml(headers, dataRows);
    downloadTextFile(xml, 'tablero-club-energia-2026.xls', 'application/vnd.ms-excel;charset=utf-8;');
    notify('Reporte Excel de tu negocio descargado.', 'success');
  };

  return (
    <div className="space-y-5" data-tour="biz-tablero">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-extrabold text-white">Tablero comercial</h2>
          <p className="text-[13px] text-[#878A8F]">
            Registros de tu negocio por sucursal, dependiente y evolución mensual compradas vs. registradas.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadExcel}
            className="flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] font-semibold text-white hover:border-[#FDB71A]"
          >
            <Download className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* Filtro por sucursal */}
      <div className="flex flex-wrap gap-2">
        {['Todas', ...business.branches.map((b) => b.name)].map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setBranchFilter(name)}
            className={`min-h-[38px] rounded-[8px] border px-3 text-[13px] font-medium whitespace-nowrap ${
              branchFilter === name
                ? 'border-[#EE3124] bg-[#EE3124] text-white'
                : 'border-[#2A2A2F] bg-[#121214] text-[#C7C9C8] hover:text-white'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Evolución mensual compradas vs registradas */}
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-[22px] font-bold text-white">
            Evolución mensual: compradas frente a registradas
          </h3>
          <div className="flex items-center gap-4 text-[12px]">
            <span className="flex items-center gap-1.5 text-[#C7C9C8]">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#2A2A2F]" /> Compradas
            </span>
            <span className="flex items-center gap-1.5 text-[#C7C9C8]">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#FDB71A]" /> Registradas
            </span>
          </div>
        </div>

        <div className="mt-5 grid h-52 grid-cols-6 items-end gap-2 sm:gap-4">
          {business.monthlySeries.map((pt) => {
            const pH = Math.round((pt.purchased / maxMonthly) * 100);
            const rH = Math.round((pt.registered / maxMonthly) * 100);
            return (
              <div key={pt.month} className="flex h-full flex-col items-center justify-end gap-1.5">
                <div className="flex h-36 w-full max-w-[54px] items-end justify-center gap-1">
                  <div
                    className="w-1/2 rounded-t bg-[#2A2A2F]"
                    style={{ height: `${pH}%` }}
                    title={`Compradas: ${pt.purchased}`}
                  />
                  <div
                    className="w-1/2 rounded-t bg-[#FDB71A]"
                    style={{ height: `${rH}%` }}
                    title={`Registradas: ${pt.registered}`}
                  />
                </div>
                <span className="text-[12px] font-medium text-[#C7C9C8]">{pt.month}</span>
                <span className="text-[11px] text-[#878A8F] tabular-nums">
                  {getRegistrationPct(pt.registered, pt.purchased)}%
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tabla sucursales y dependientes */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="overflow-x-auto rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
          <h3 className="font-display text-[22px] font-bold text-white">Por sucursal</h3>
          <table className="mt-3 w-full min-w-[320px] text-left text-[13px]">
            <thead className="border-b border-[#2A2A2F] text-[#878A8F]">
              <tr>
                <th className="py-2 font-medium">Sucursal</th>
                <th className="py-2 text-right font-medium">Compradas</th>
                <th className="py-2 text-right font-medium">Registradas</th>
                <th className="py-2 text-right font-medium">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A2F]">
              {visibleBranches.map((b) => (
                <tr key={b.id}>
                  <td className="py-2.5 font-medium text-white">{b.name}</td>
                  <td className="py-2.5 text-right text-[#C7C9C8] tabular-nums">{fmt(b.purchasedUnits)}</td>
                  <td className="py-2.5 text-right text-white tabular-nums">{fmt(b.registeredUnits)}</td>
                  <td className="py-2.5 text-right font-bold text-[#FDB71A] tabular-nums">
                    {getRegistrationPct(b.registeredUnits, b.purchasedUnits)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="overflow-x-auto rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
          <h3 className="font-display text-[22px] font-bold text-white">Por dependiente</h3>
          <table className="mt-3 w-full min-w-[300px] text-left text-[13px]">
            <thead className="border-b border-[#2A2A2F] text-[#878A8F]">
              <tr>
                <th className="py-2 font-medium">Nombre</th>
                <th className="py-2 font-medium">Sucursal</th>
                <th className="py-2 text-right font-medium">Act.</th>
                <th className="py-2 text-right font-medium">Mant.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A2F]">
              {visibleStaff.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 font-medium text-white">{s.name}</td>
                  <td className="py-2.5 text-[#878A8F]">{s.branch}</td>
                  <td className="py-2.5 text-right font-semibold text-[#FDB71A] tabular-nums">
                    {s.activationsMonth}
                  </td>
                  <td className="py-2.5 text-right text-[#C7C9C8] tabular-nums">
                    {s.maintenancesMonth}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

// 3. Garantías solo lectura
export function BusinessWarrantiesReadOnlyView() {
  const { warranties } = useApp();
  const [fromDate, setFromDate] = useState('2025-01-01');
  const [toDate, setToDate] = useState('2026-12-31');

  const filtered = useMemo(
    () =>
      warranties.filter(
        (w) => w.activationDate >= fromDate && w.activationDate <= toDate
      ),
    [warranties, fromDate, toDate]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-extrabold text-white">
            Garantías registradas (solo lectura)
          </h2>
          <p className="text-[13px] text-[#878A8F]">
            Consulta histórica de tu negocio filtrable por rango de fechas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              const headers = ['Fecha', 'Serie', 'Tipo', 'Placa', 'Sucursal', 'Registrado por'];
              const rows = filtered.map((w) => [w.activationDate, w.serial, w.batteryType, w.plate, w.branch, w.registeredBy]);
              const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
              downloadTextFile(csv, 'garantias-negocio-2026.csv', 'text/csv;charset=utf-8;');
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const headers = ['Fecha', 'Serie', 'Tipo', 'Placa', 'Sucursal', 'Registrado por'];
              const rows = filtered.map((w) => [w.activationDate, w.serial, w.batteryType, w.plate, w.branch, w.registeredBy]);
              downloadTextFile(
                buildSpreadsheetXml(headers, rows),
                'garantias-negocio-2026.xls',
                'application/vnd.ms-excel;charset=utf-8;'
              );
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] font-semibold text-white hover:border-[#FDB71A]"
          >
            <Download className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
            <span>Excel</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[12px] text-[#878A8F]">Desde</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12px] text-[#878A8F]">Hasta</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-[14px] border border-[#2A2A2F] bg-[#121214]">
        <table className="w-full min-w-[600px] text-left text-[13px]">
          <thead className="border-b border-[#2A2A2F] text-[#878A8F]">
            <tr>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Serie</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Placa</th>
              <th className="px-4 py-3 font-medium">Sucursal</th>
              <th className="px-4 py-3 font-medium">Registrado por</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2A2F]">
            {filtered.map((w) => (
              <tr key={w.id}>
                <td className="px-4 py-3 text-[#C7C9C8] tabular-nums">{w.activationDate}</td>
                <td className="px-4 py-3 font-medium text-white tabular-nums">{w.serial}</td>
                <td className="px-4 py-3 font-semibold text-[#FDB71A]">{w.batteryType}</td>
                <td className="px-4 py-3 text-white">{w.plate}</td>
                <td className="px-4 py-3 text-[#C7C9C8]">{w.branch}</td>
                <td className="px-4 py-3 text-[#878A8F]">{w.registeredBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 4. Club de la Energía: niveles y metas
export function BusinessClubView() {
  const { business } = useApp();
  const pct = getRegistrationPct(business.annualRegisteredUnits, business.annualPurchasedUnits);
  const info = calculateBusinessLevel(business.annualRegisteredUnits, pct);

  return (
    <div className="space-y-5">
      <section className="be-slant-pattern-yellow rounded-[14px] bg-[#FDB71A] p-5 text-black sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold text-black/75">Nivel actual (menor de ambos criterios)</p>
            <h2 className="font-display mt-1 text-[44px] font-extrabold leading-none text-black">
              {info.current?.name ?? 'Sin nivel aún'}
            </h2>
          </div>
          <Trophy className="h-10 w-10 text-black" strokeWidth={1.75} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-black/15 pt-4">
          <div>
            <p className="text-[12px] font-medium text-black/70">Unidades registradas</p>
            <p className="font-display text-[28px] font-extrabold text-black tabular-nums">
              {fmt(business.annualRegisteredUnits)}
            </p>
            <p className="text-[12px] font-semibold text-black/80">
              Criterio unidades: {info.byUnits?.name ?? 'Inicial'}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-black/70">% registro QR</p>
            <p className="font-display text-[28px] font-extrabold text-black tabular-nums">
              {pct}%
            </p>
            <p className="text-[12px] font-semibold text-black/80">
              Criterio registro: {info.byPct?.name ?? 'Inicial'}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {BUSINESS_LEVELS.map((lvl) => {
          const isCurrent = info.current?.id === lvl.id;
          return (
            <article
              key={lvl.id}
              className={`rounded-[14px] border p-5 ${
                isCurrent ? 'border-[#FDB71A] bg-[#1C1C20]' : 'border-[#2A2A2F] bg-[#121214]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-[28px] font-extrabold text-white">{lvl.name}</h3>
                {isCurrent && <span className="text-[12px] font-bold text-[#FDB71A]">Actual</span>}
              </div>
              <div className="mt-3 space-y-2 text-[13px]">
                <p className="flex justify-between">
                  <span className="text-[#878A8F]">Meta anual</span>
                  <span className="font-semibold text-white tabular-nums">{fmt(lvl.minUnits)} u</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-[#878A8F]">Registro mínimo</span>
                  <span className="font-semibold text-white tabular-nums">{lvl.minRegistrationPct}%</span>
                </p>
                <p className="flex justify-between border-t border-[#2A2A2F] pt-2">
                  <span className="text-[#878A8F]">Catálogo beneficios</span>
                  <span className="font-bold text-[#FDB71A] tabular-nums">{lvl.benefitsCatalogPct}%</span>
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

// 5. Beneficios
export function BusinessBenefitsView() {
  const { business, requestBenefit } = useApp();
  const pct = getRegistrationPct(business.annualRegisteredUnits, business.annualPurchasedUnits);
  const levelInfo = calculateBusinessLevel(business.annualRegisteredUnits, pct);
  const catalogPct = levelInfo.current?.benefitsCatalogPct ?? 40;
  const canRequest = pct >= 80;
  const assignedBenefits = business.benefitRequests.filter(
    (r) => r.status === 'Aprobada' || r.status === 'Entregada'
  );

  const [catFilter, setCatFilter] = useState<BenefitCategory | 'Todas'>('Todas');
  const [selectedBenefitId, setSelectedBenefitId] = useState<string | null>(null);
  const [branch, setBranch] = useState(business.branches[0]?.name ?? 'Todas las sucursales');
  const [notes, setNotes] = useState('');

  const filtered =
    catFilter === 'Todas'
      ? BENEFIT_ITEMS
      : BENEFIT_ITEMS.filter((b) => b.category === catFilter);

  const selectedBenefit = BENEFIT_ITEMS.find((b) => b.id === selectedBenefitId);

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBenefit) return;
    const ok = requestBenefit({
      benefitId: selectedBenefit.id,
      benefitName: selectedBenefit.name,
      category: selectedBenefit.category,
      branch,
      notes: notes.trim() || 'Solicitud generada desde Club de la Energía.',
    });
    if (ok) {
      setSelectedBenefitId(null);
      setNotes('');
    }
  };

  return (
    <div className="space-y-5" data-tour="biz-beneficios">
      <div>
        <h2 className="font-display text-[28px] font-extrabold text-white">Beneficios del Club</h2>
        <p className="text-[13px] text-[#878A8F]">
          Nivel {levelInfo.current?.name ?? 'Inicial'}: acceso al{' '}
          <span className="font-semibold text-white tabular-nums">{catalogPct} %</span> del catálogo. Solicitar requiere al menos 80 % de registro QR (actual:{' '}
          <span className="font-semibold text-[#FDB71A] tabular-nums">{pct}%</span>).
        </p>
      </div>

      {assignedBenefits.length > 0 && (
        <section className="rounded-[14px] border border-[#15803D]/50 bg-[#15803D]/10 p-4">
          <h3 className="font-display text-[20px] font-bold text-white">Beneficios asignados</h3>
          <div className="mt-2 space-y-2">
            {assignedBenefits.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span className="font-semibold text-white">
                  {item.benefitName} · <span className="font-normal text-[#C7C9C8]">{item.branch}</span>
                </span>
                <span className="font-semibold text-[#4ADE80]">{item.status}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        {(['Todas', 'Branding local', 'Pauta digital', 'Material POP'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`min-h-[38px] rounded-[8px] border px-3 text-[13px] font-medium whitespace-nowrap ${
              catFilter === cat
                ? 'border-[#EE3124] bg-[#EE3124] text-white'
                : 'border-[#2A2A2F] bg-[#121214] text-[#C7C9C8]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <Gift className="h-5 w-5 text-[#FDB71A]" strokeWidth={1.75} />
              <span className="text-[12px] font-medium text-[#878A8F] capitalize">
                Desde {item.minLevel}
              </span>
            </div>
            <p className="mt-2 text-[12px] font-semibold text-[#FDB71A]">{item.category}</p>
            <h3 className="font-display mt-0.5 text-[22px] font-bold text-white">{item.name}</h3>
            <p className="mt-1.5 text-[13px] text-[#C7C9C8]">{item.description}</p>
            <p className="mt-2 text-[12px] text-[#878A8F]">Entrega: {item.deliveryEstimate}</p>
            <button
              type="button"
              disabled={!canRequest}
              onClick={() => setSelectedBenefitId(item.id)}
              className="mt-4 min-h-[42px] w-full rounded-[8px] bg-[#EE3124] text-[14px] font-semibold text-white hover:bg-[#C9251A] disabled:opacity-40"
              style={{ marginTop: 'auto' }}
            >
              Solicitar beneficio
            </button>
          </article>
        ))}
      </div>

      {/* Modal de solicitud */}
      {selectedBenefit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedBenefitId(null)}
        >
          <form
            onSubmit={handleSubmitRequest}
            className="w-full max-w-md space-y-4 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-[24px] font-bold text-white">
              Solicitar: {selectedBenefit.name}
            </h3>
            <div>
              <label className="mb-1 block text-[13px] text-[#C7C9C8]">Sucursal destino</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
              >
                <option value="Todas las sucursales">Todas las sucursales</option>
                {business.branches.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[13px] text-[#C7C9C8]">Notas adicionales</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detalles de ubicación o cantidad..."
                className="w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3 text-[15px] text-white"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="min-h-[44px] flex-1 rounded-[8px] bg-[#EE3124] font-semibold text-white"
              >
                Enviar solicitud
              </button>
              <button
                type="button"
                onClick={() => setSelectedBenefitId(null)}
                className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] px-4 text-[#C7C9C8]"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Historial de solicitudes */}
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
        <h3 className="font-display text-[22px] font-bold text-white">Mis solicitudes</h3>
        <div className="mt-3 divide-y divide-[#2A2A2F]">
          {business.benefitRequests.map((req) => (
            <div key={req.id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-[13px]">
              <div>
                <p className="font-semibold text-white">{req.benefitName}</p>
                <p className="text-[12px] text-[#878A8F]">
                  {req.category} · {req.branch} · {req.date}
                </p>
              </div>
              <span
                className={`font-semibold ${
                  req.status === 'Rechazada'
                    ? 'text-[#FCA5A5]'
                    : req.status === 'Entregada' || req.status === 'Aprobada'
                      ? 'text-[#4ADE80]'
                      : 'text-[#FDB71A]'
                }`}
              >
                {req.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// 6. Mi equipo (distribuidor y mayorista)
export function BusinessTeamView() {
  const {
    business,
    user,
    inviteStaffMember,
    moveStaffBranch,
    deactivateStaffMember,
    notify,
  } = useApp();
  const [copied, setCopied] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [name, setName] = useState('');
  const [branch, setBranch] = useState(business.branches[0]?.name ?? 'Sucursal Norte');
  const [roleTitle, setRoleTitle] = useState('Asesor de mostrador');
  const inviteCode = user.inviteCode ?? 'BE-PAC-2026';

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(inviteCode);
    } catch {
      // Ignorar
    }
    setCopied(true);
    notify('Código de invitación copiado.', 'success');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-extrabold text-white">Mi equipo</h2>
          <p className="text-[13px] text-[#878A8F]">
            Los puntos y la membresía de cada dependiente los administra Baterías Ecuador.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowInvite((v) => !v)}
          className="flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#EE3124] px-4 text-[14px] font-semibold text-white"
        >
          <UserPlus className="h-4 w-4" strokeWidth={1.75} />
          <span>Registrar invitación</span>
        </button>
      </div>

      {/* Código de invitación */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-[#FDB71A]" strokeWidth={1.75} />
          <div>
            <p className="text-[12px] text-[#878A8F]">Código de invitación de tu red</p>
            <p className="font-display text-[28px] font-extrabold tracking-wider text-white">
              {inviteCode}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex min-h-[42px] items-center gap-2 rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black"
        >
          {copied ? <Check className="h-4 w-4" strokeWidth={1.75} /> : <Copy className="h-4 w-4" strokeWidth={1.75} />}
          <span>{copied ? 'Copiado' : 'Copiar código'}</span>
        </button>
      </section>

      {showInvite && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            inviteStaffMember(name.trim(), branch, roleTitle.trim() || 'Asesor');
            setName('');
            setShowInvite(false);
          }}
          className="grid grid-cols-1 gap-3 rounded-[14px] border border-[#FDB71A]/40 bg-[#121214] p-4 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Nombre del dependiente"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
          />
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
          >
            {business.branches.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="min-h-[44px] flex-1 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black"
            >
              Enviar
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {business.staff.map((m) => (
          <div key={m.id} className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[15px] font-semibold text-white">{m.name}</p>
                <p className="text-[12px] text-[#878A8F]">
                  {m.roleTitle} · {m.branch}
                </p>
              </div>
              <span
                className={`text-[12px] font-semibold ${
                  m.status === 'Activo'
                    ? 'text-[#4ADE80]'
                    : m.status === 'Inactivo'
                      ? 'text-[#878A8F]'
                      : 'text-[#FDB71A]'
                }`}
              >
                {m.status}
              </span>
            </div>
            <div className="mt-3 flex gap-4 border-t border-[#2A2A2F] pt-2.5 text-[12px] text-[#C7C9C8] tabular-nums">
              <span>Activaciones mes: {m.activationsMonth}</span>
              <span>Mantenimientos: {m.maintenancesMonth}</span>
            </div>
            {m.status !== 'Inactivo' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#2A2A2F] pt-3">
                <select
                  aria-label={`Sucursal de ${m.name}`}
                  value={m.branch}
                  onChange={(e) => moveStaffBranch(m.id, e.target.value)}
                  className="min-h-[44px] flex-1 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-2.5 text-[13px] text-white"
                >
                  {business.branches.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => deactivateStaffMember(m.id)}
                  className="min-h-[44px] rounded-[8px] border border-[#B91C1C]/50 bg-[#B91C1C]/10 px-3 text-[12px] font-semibold text-[#FCA5A5] hover:bg-[#B91C1C]/20"
                >
                  Dar de baja
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// 7. Mis clientes (distribuidor)
export function BusinessClientsView() {
  const { business } = useApp();
  const [filter, setFilter] = useState<'Todos' | 'Mantenimiento vencido' | 'Reposición sugerida' | 'Al día'>('Todos');

  const filtered =
    filter === 'Todos'
      ? business.clientAlerts
      : business.clientAlerts.filter((c) => c.status === filter);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[28px] font-extrabold text-white">Mis clientes</h2>
        <p className="text-[13px] text-[#878A8F]">
          Placas registradas con alertas de seguimiento preventivo y reposición.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['Todos', 'Mantenimiento vencido', 'Reposición sugerida', 'Al día'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`min-h-[38px] rounded-[8px] border px-3 text-[13px] font-medium whitespace-nowrap ${
              filter === st
                ? 'border-[#EE3124] bg-[#EE3124] text-white'
                : 'border-[#2A2A2F] bg-[#121214] text-[#C7C9C8]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((c) => {
          const colorClass =
            c.status === 'Mantenimiento vencido'
              ? 'text-[#FCA5A5]'
              : c.status === 'Reposición sugerida'
                ? 'text-[#FDB71A]'
                : 'text-[#4ADE80]';
          return (
            <div key={c.id} className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Car className="h-5 w-5 text-[#FDB71A]" strokeWidth={1.75} />
                  <div>
                    <p className="font-display text-[22px] font-bold leading-none text-white">
                      {c.plate}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#878A8F]">{c.vehicle}</p>
                  </div>
                </div>
                <span className={`text-[12px] font-semibold ${colorClass}`}>{c.status}</span>
              </div>
              <div className="mt-3 space-y-1 border-t border-[#2A2A2F] pt-3 text-[13px] text-[#C7C9C8]">
                <p>{c.ownerName} · Batería {c.batteryModel}</p>
                <p className="text-[12px] text-[#878A8F] tabular-nums">
                  Activada: {c.activationDate} · Próx. control: {c.nextServiceDate} · {fmt(c.kmLast)} km
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 8. Viajes
export function BusinessTripsView() {
  const { user, business, applyToTrip, advanceTripStatus } = useApp();
  const unitsOverBase = Math.max(0, business.annualRegisteredUnits - 2200);
  const registrationPct = getRegistrationPct(
    business.annualRegisteredUnits,
    business.annualPurchasedUnits
  );

  return (
    <div className="space-y-5" data-tour="biz-viajes">
      <div>
        <h2 className="font-display text-[28px] font-extrabold text-white">Viajes del Club</h2>
        <p className="text-[13px] text-[#878A8F]">
          Unidades sobre meta anual:{' '}
          <span className="font-bold text-[#FDB71A] tabular-nums">+{fmt(unitsOverBase)}</span> · Registro QR:{' '}
          <span className="font-bold text-white tabular-nums">{registrationPct}%</span> (mínimo 80 %).
          {user.role === 'distribuidor' && ' Alcance: solo tu red de subdistribuidores.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {TRAVEL_DESTINATIONS.map((trip) => {
          const applied = business.appliedTripIds.includes(trip.id);
          const tripStatus = business.tripStatuses?.[trip.id] ?? (applied ? 'Postulada' : null);
          const pct = Math.min(100, Math.round((unitsOverBase / trip.unitsOverTarget) * 100));
          const metTarget = unitsOverBase >= trip.unitsOverTarget && registrationPct >= 80;

          return (
            <article
              key={trip.id}
              className="flex flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
            >
              <div className="be-slant-pattern-red flex items-center justify-between rounded-[10px] border border-[#2A2A2F] bg-[#1C1C20] p-4">
                <div>
                  <p className="text-[12px] font-semibold text-[#FDB71A]">{trip.season}</p>
                  <h3 className="font-display mt-0.5 text-[32px] font-extrabold leading-none text-white">
                    {trip.name}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#C7C9C8]">{trip.region}</p>
                </div>
                <Plane className="h-9 w-9 text-[#FDB71A]" strokeWidth={1.75} />
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-[13px]">
                  <span className="text-[#C7C9C8]">
                    Meta: <span className="font-bold text-white tabular-nums">+{trip.unitsOverTarget} unidades</span>
                  </span>
                  <span className="font-semibold text-[#FDB71A] tabular-nums">
                    {trip.remainingSlots} / {trip.totalSlots} cupos disponibles
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#2A2A2F]">
                  <div
                    className={`h-full rounded-full ${metTarget ? 'bg-[#15803D]' : 'bg-[#FDB71A]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1 text-[12px] text-[#878A8F] tabular-nums">
                  Avance actual: {pct}% ({fmt(unitsOverBase)} de {fmt(trip.unitsOverTarget)})
                </p>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-[#2A2A2F] pt-3 text-[13px] text-[#C7C9C8]">
                <p className="font-semibold text-white">Requisitos</p>
                {trip.requirements.map((r) => (
                  <p key={r} className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FDB71A]" strokeWidth={1.75} />
                    <span>{r}</span>
                  </p>
                ))}
              </div>

              {applied && tripStatus ? (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[#15803D]/50 bg-[#15803D]/15 px-4 py-3" style={{ marginTop: 'auto' }}>
                  <span className="text-[13px] font-semibold text-[#4ADE80]">
                    Estado: {tripStatus}
                  </span>
                  {tripStatus !== 'Confirmada' && (
                    <button
                      type="button"
                      onClick={() => advanceTripStatus(trip.id)}
                      className="min-h-[36px] rounded-[6px] border border-[#2A2A2F] bg-[#121214] px-3 text-[12px] font-semibold text-white hover:border-[#FDB71A]"
                    >
                      Avanzar estado (demo)
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => applyToTrip(trip.id, trip.name)}
                  className="mt-5 min-h-[46px] w-full rounded-[8px] bg-[#EE3124] px-5 text-[15px] font-semibold text-white hover:bg-[#C9251A]"
                  style={{ marginTop: 'auto' }}
                >
                  {metTarget ? 'Postular ahora' : 'Registrar interés / Postular'}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

// 9. Comunicaciones
export function BusinessCommunicationsView() {
  const { business, toggleCommunicationRead } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[28px] font-extrabold text-white">Comunicaciones</h2>
        <p className="text-[13px] text-[#878A8F]">
          Avisos oficiales y novedades del Club de la Energía.
        </p>
      </div>

      <div className="space-y-3">
        {business.communications.map((c) => (
          <article
            key={c.id}
            className={`rounded-[14px] border p-5 ${
              c.read ? 'border-[#2A2A2F] bg-[#121214]' : 'border-[#FDB71A] bg-[#1C1C20]'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell
                  className={`h-4 w-4 ${c.read ? 'text-[#878A8F]' : 'text-[#FDB71A]'}`}
                  strokeWidth={1.75}
                />
                <span className="text-[12px] font-semibold text-[#FDB71A]">{c.category}</span>
                <span className="text-[12px] text-[#878A8F] tabular-nums">· {c.date}</span>
              </div>
              <button
                type="button"
                onClick={() => toggleCommunicationRead(c.id)}
                className="min-h-[34px] rounded-[6px] border border-[#2A2A2F] px-3 text-[12px] font-medium text-[#C7C9C8] hover:text-white"
              >
                {c.read ? 'Marcar como no leído' : 'Marcar como leído'}
              </button>
            </div>
            <h3 className="font-display mt-2 text-[23px] font-bold text-white">{c.title}</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#C7C9C8]">{c.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
