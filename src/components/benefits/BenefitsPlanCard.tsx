import { CATEGORIA_LABELS, type Periodo, type PlanBeneficios } from '../../types/benefitsContract';
import type { CategoryProgressItem } from '../../utils/benefitsCalculations';

interface BenefitsPlanCardProps {
  plan: PlanBeneficios;
  periodo: Periodo;
  ejecutado: number;
  saldo: number;
  categories: CategoryProgressItem[];
}

function fmtUsd(value: number): string {
  return `USD ${value.toLocaleString('es-EC')}`;
}

export function BenefitsPlanCard({
  plan,
  periodo,
  ejecutado,
  saldo,
  categories,
}: BenefitsPlanCardProps) {
  const progressPct = Math.min(100, Math.round((ejecutado / Math.max(1, plan.montoMensual)) * 100));
  const periodoBadge =
    periodo.estado === 'abierto'
      ? 'Vigente'
      : periodo.estado === 'en_ajuste'
        ? 'En ajuste'
        : 'Cerrado';

  return (
    <section
      data-tour="biz-beneficios"
      className="flex flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-semibold text-[#FDB71A]">Mi plan de beneficios</p>
          <p className="mt-0.5 text-[13px] text-[#878A8F]">
            {periodo.nombre} · {periodoBadge}
          </p>
        </div>
        {plan.origen === 'personalizado' && (
          <span className="rounded-[6px] bg-[#FDB71A] px-2.5 py-1 text-[11px] font-bold text-black">
            Personalizado
          </span>
        )}
      </div>

      <div className="mt-4 rounded-[12px] bg-[#FDB71A] p-4 text-black">
        <p className="text-[12px] font-bold text-black/75">Monto mensual asignado</p>
        <p className="font-display mt-1 text-[40px] font-extrabold leading-none tabular-nums">
          {fmtUsd(plan.montoMensual)}
        </p>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-black/20">
          <div className="h-full rounded-full bg-black" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-[13px] font-semibold tabular-nums">
          <span>Ejecutado: {fmtUsd(ejecutado)} ({progressPct}%)</span>
          <span>Saldo: {fmtUsd(Math.max(0, saldo))}</span>
        </div>
      </div>

      {periodo.estado === 'cerrado' && (
        <div className="mt-3 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 py-2.5 text-[12px] text-[#C7C9C8]">
          Resumen de cierre: saldo trasladado al siguiente periodo{' '}
          <span className="font-bold text-[#FDB71A] tabular-nums">
            {fmtUsd(periodo.saldoTrasladado ?? Math.max(0, saldo))}
          </span>
          .
        </div>
      )}

      {plan.modo === 'categoria' && categories.length > 0 && (
        <div className="mt-4 space-y-3 border-t border-[#2A2A2F] pt-4">
          <p className="text-[12px] font-semibold tracking-wide text-[#878A8F]">
            Distribución por categoría
          </p>
          {categories.map((cat) => (
            <div key={cat.categoria} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="font-medium text-white">{CATEGORIA_LABELS[cat.categoria]}</span>
                <span className="text-[#C7C9C8] tabular-nums">
                  {fmtUsd(cat.ejecutado)} / {fmtUsd(cat.asignado)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#2A2A2F]">
                <div
                  className="h-full rounded-full bg-[#EE3124]"
                  style={{ width: `${cat.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
