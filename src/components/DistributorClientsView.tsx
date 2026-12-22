import { useMemo, useState } from 'react';
import { AlertTriangle, Download, Search, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  INITIAL_SUBDISTRIBUTORS,
  buildSubdistributorsCsv,
  type SubdistributorRecord,
} from '../data/subdistributorsData';

export function DistributorClientsView() {
  const { notify } = useApp();
  const [query, setQuery] = useState('');
  const [onlyInactiveAlert, setOnlyInactiveAlert] = useState(false);
  const [selected, setSelected] = useState<SubdistributorRecord | null>(null);

  const ranked = useMemo(
    () => [...INITIAL_SUBDISTRIBUTORS].sort((a, b) => b.warrantiesMonth - a.warrantiesMonth),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ranked.filter((s) => {
      if (onlyInactiveAlert && s.daysSinceLastRecord <= 30) return false;
      if (!q) return true;
      return `${s.name} ${s.ownerName} ${s.city}`.toLowerCase().includes(q);
    });
  }, [ranked, query, onlyInactiveAlert]);

  const enabledCount = INITIAL_SUBDISTRIBUTORS.filter((s) => s.enabled).length;
  const activeCount = INITIAL_SUBDISTRIBUTORS.filter((s) => s.active).length;
  const monthTotal = INITIAL_SUBDISTRIBUTORS.reduce((acc, s) => acc + s.warrantiesMonth, 0);
  const alertCount = INITIAL_SUBDISTRIBUTORS.filter((s) => s.daysSinceLastRecord > 30).length;

  const handleDownloadCsv = () => {
    const csv = buildSubdistributorsCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subdistribuidores-club-energia.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Archivo CSV de subdistribuidores descargado.', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-extrabold text-white">
            Mis clientes (Subdistribuidores)
          </h2>
          <p className="text-[13px] text-[#878A8F]">
            Desempeño mensual, ranking y alertas de inactividad mayores a 30 días.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
        >
          <Download className="h-4 w-4" strokeWidth={1.75} />
          <span>Descargar CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
          <p className="text-[12px] text-[#878A8F]">Habilitados</p>
          <p className="font-display mt-1 text-[32px] font-extrabold text-white tabular-nums">{enabledCount}</p>
        </div>
        <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
          <p className="text-[12px] text-[#878A8F]">Activos</p>
          <p className="font-display mt-1 text-[32px] font-extrabold text-[#4ADE80] tabular-nums">{activeCount}</p>
        </div>
        <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
          <p className="text-[12px] text-[#878A8F]">Garantías del mes</p>
          <p className="font-display mt-1 text-[32px] font-extrabold text-[#FDB71A] tabular-nums">{monthTotal}</p>
        </div>
        <div className="rounded-[14px] border border-[#B45309]/50 bg-[#B45309]/10 p-4">
          <p className="text-[12px] text-[#FDB71A]">Más de 30 días sin registro</p>
          <p className="font-display mt-1 text-[32px] font-extrabold text-[#FCA5A5] tabular-nums">{alertCount}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#878A8F]" strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar subdistribuidor, responsable o ciudad"
            className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#121214] pl-10 pr-4 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyInactiveAlert((v) => !v)}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] border px-4 text-[14px] font-semibold ${
            onlyInactiveAlert
              ? 'border-[#EE3124] bg-[#EE3124] text-white'
              : 'border-[#2A2A2F] bg-[#121214] text-[#C7C9C8] hover:text-white'
          }`}
        >
          <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
          <span>Alerta +30 días ({alertCount})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <section className="space-y-2.5 lg:col-span-7">
          {filtered.map((sub, idx) => {
            const inactiveAlert = sub.daysSinceLastRecord > 30;
            const isSelected = selected?.id === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelected(sub)}
                className={`flex w-full items-center justify-between gap-3 rounded-[14px] border p-4 text-left transition-colors ${
                  isSelected
                    ? 'border-[#FDB71A] bg-[#1C1C20]'
                    : 'border-[#2A2A2F] bg-[#121214] hover:border-[#878A8F]'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold text-white">
                    #{idx + 1} · {sub.name}
                  </p>
                  <p className="mt-0.5 text-[13px] text-[#878A8F]">
                    {sub.ownerName} · {sub.city}
                  </p>
                  {inactiveAlert && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-[#B91C1C]/20 px-2 py-0.5 text-[11px] font-semibold text-[#FCA5A5]">
                      <AlertTriangle className="h-3 w-3" strokeWidth={1.75} />
                      {sub.daysSinceLastRecord} días sin registros
                    </span>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-[24px] font-extrabold text-[#FDB71A] tabular-nums">
                    {sub.warrantiesMonth}
                  </p>
                  <p className="text-[11px] text-[#878A8F]">este mes</p>
                </div>
              </button>
            );
          })}
        </section>

        <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 lg:col-span-5">
          {selected ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#FDB71A]">
                <Users className="h-5 w-5" strokeWidth={1.75} />
                <h3 className="font-display text-[22px] font-bold text-white">Detalle del subdistribuidor</h3>
              </div>
              <p className="text-[16px] font-bold text-white">{selected.name}</p>
              <div className="space-y-2 border-t border-[#2A2A2F] pt-3 text-[13px]">
                <p className="flex justify-between"><span className="text-[#878A8F]">Responsable</span><span className="text-white">{selected.ownerName}</span></p>
                <p className="flex justify-between"><span className="text-[#878A8F]">Ciudad</span><span className="text-white">{selected.city}</span></p>
                <p className="flex justify-between"><span className="text-[#878A8F]">Contacto</span><span className="text-white tabular-nums">{selected.phone}</span></p>
                <p className="flex justify-between"><span className="text-[#878A8F]">Estado</span><span className="font-semibold text-white">{selected.active ? 'Activo' : 'Sin actividad reciente'}</span></p>
                <p className="flex justify-between"><span className="text-[#878A8F]">Garantías del mes</span><span className="font-bold text-[#FDB71A] tabular-nums">{selected.warrantiesMonth}</span></p>
                <p className="flex justify-between"><span className="text-[#878A8F]">Acumulado anual</span><span className="text-white tabular-nums">{selected.warrantiesYear}</span></p>
                <p className="flex justify-between"><span className="text-[#878A8F]">Último registro</span><span className="text-white tabular-nums">{selected.lastRegistrationDate}</span></p>
              </div>
            </div>
          ) : (
            <p className="text-[14px] text-[#878A8F]">
              Selecciona un subdistribuidor del ranking para ver su detalle completo.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
