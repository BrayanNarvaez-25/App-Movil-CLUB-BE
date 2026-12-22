import { useMemo, useState } from 'react';
import { FileText, Image, MapPin } from 'lucide-react';
import {
  CATEGORIA_LABELS,
  type Categoria,
  type Ejecucion,
  type Local,
} from '../../types/benefitsContract';
import { groupExecutionsByLocal } from '../../utils/benefitsCalculations';
import { EvidencePreviewModal } from './EvidencePreviewModal';

interface BenefitsExecutionListProps {
  executions: Ejecucion[];
  locales: Local[];
}

export function BenefitsExecutionList({ executions, locales }: BenefitsExecutionListProps) {
  const [localFilter, setLocalFilter] = useState<string>('todos');
  const [catFilter, setCatFilter] = useState<Categoria | 'todas'>('todas');
  const [previewItem, setPreviewItem] = useState<Ejecucion | null>(null);

  const filtered = useMemo(
    () =>
      executions.filter((e) => {
        if (localFilter !== 'todos' && e.localId !== localFilter) return false;
        if (catFilter !== 'todas' && e.categoria !== catFilter) return false;
        return true;
      }),
    [executions, localFilter, catFilter]
  );

  const grouped = useMemo(() => groupExecutionsByLocal(filtered, locales), [filtered, locales]);

  return (
    <section
      data-tour="biz-beneficios-ejecucion"
      className="space-y-4 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-[24px] font-bold text-white">
            Lo ejecutado en tu negocio
          </h3>
          <p className="text-[13px] text-[#878A8F]">
            Acciones registradas por Marketing por local (solo lectura).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filtrar por local"
            value={localFilter}
            onChange={(e) => setLocalFilter(e.target.value)}
            className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[14px] text-white"
          >
            <option value="todos">Todos los locales</option>
            {locales.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.nombre}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por categoría"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as Categoria | 'todas')}
            className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[14px] text-white"
          >
            <option value="todas">Todas las categorías</option>
            {(Object.keys(CATEGORIA_LABELS) as Categoria[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORIA_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-[10px] border border-[#2A2A2F] bg-[#1C1C20] p-6 text-center">
          <p className="text-[14px] text-[#C7C9C8]">
            No hay ejecuciones registradas para este periodo y filtro.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(({ local, items, total }) => (
            <div key={local.id} className="rounded-[12px] border border-[#2A2A2F] bg-[#1C1C20] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2A2F] pb-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
                  <span className="font-semibold text-white">
                    {local.nombre} · <span className="font-normal text-[#878A8F]">{local.ciudad}</span>
                  </span>
                </div>
                <span className="font-display text-[20px] font-extrabold text-[#FDB71A] tabular-nums">
                  USD {total.toLocaleString('es-EC')}
                </span>
              </div>

              <div className="mt-3 divide-y divide-[#2A2A2F]">
                {items.map((ej) => (
                  <div key={ej.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-[#FDB71A]">
                        {CATEGORIA_LABELS[ej.categoria]} · <span className="text-[#878A8F] tabular-nums">{ej.fecha}</span>
                      </p>
                      <p className="mt-0.5 text-[14px] text-white">{ej.descripcion}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-display text-[20px] font-bold text-white tabular-nums">
                        USD {ej.monto.toLocaleString('es-EC')}
                      </span>
                      {ej.evidencia && (
                        <button
                          type="button"
                          onClick={() => setPreviewItem(ej)}
                          className="flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-3 text-[12px] font-semibold text-[#C7C9C8] hover:border-[#FDB71A] hover:text-white"
                        >
                          {ej.evidencia.tipo === 'imagen' ? (
                            <Image className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
                          ) : (
                            <FileText className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
                          )}
                          <span>Evidencia</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <EvidencePreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </section>
  );
}
