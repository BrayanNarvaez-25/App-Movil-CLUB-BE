import { Award, TrendingUp } from 'lucide-react';
import type { MontoPorNivel, NivelBeneficio } from '../../types/benefitsContract';
import { getNextLevelUpgrade } from '../../utils/benefitsCalculations';

interface BenefitsGoalsVisualizerProps {
  currentNivel: NivelBeneficio;
  perfilLabel: string;
  montosPorNivel: MontoPorNivel[];
  annualUnits: number;
  registrationPct: number;
  commercialCompliancePct: number;
}

const NEXT_TARGETS: Record<NivelBeneficio, { units: number; regPct: number; commercialPct: number }> = {
  Bronce: { units: 2200, regPct: 80, commercialPct: 85 },
  Plata: { units: 2420, regPct: 85, commercialPct: 90 },
  Oro: { units: 2662, regPct: 90, commercialPct: 95 },
  Diamante: { units: 2662, regPct: 90, commercialPct: 95 },
};

export function BenefitsGoalsVisualizer({
  currentNivel,
  perfilLabel,
  montosPorNivel,
  annualUnits,
  registrationPct,
  commercialCompliancePct,
}: BenefitsGoalsVisualizerProps) {
  const ladder = montosPorNivel.filter((m) => m.perfil === perfilLabel);
  const upgrade = getNextLevelUpgrade(currentNivel, perfilLabel, montosPorNivel);
  const targets = NEXT_TARGETS[currentNivel];

  const goals = [
    {
      label: 'Unidades registradas al año',
      currentText: `${annualUnits.toLocaleString('es-EC')} u`,
      missingText:
        annualUnits >= targets.units
          ? 'Meta cubierta'
          : `Faltan ${(targets.units - annualUnits).toLocaleString('es-EC')} u`,
      pct: Math.min(100, Math.round((annualUnits / targets.units) * 100)),
    },
    {
      label: 'Porcentaje de registro QR',
      currentText: `${registrationPct} %`,
      missingText:
        registrationPct >= targets.regPct
          ? 'Meta cubierta'
          : `Falta ${targets.regPct - registrationPct} %`,
      pct: Math.min(100, Math.round((registrationPct / targets.regPct) * 100)),
    },
    {
      label: 'Cumplimiento comercial',
      currentText: `${commercialCompliancePct} %`,
      missingText:
        commercialCompliancePct >= targets.commercialPct
          ? 'Meta cubierta'
          : `Falta ${targets.commercialPct - commercialCompliancePct} %`,
      pct: Math.min(100, Math.round((commercialCompliancePct / targets.commercialPct) * 100)),
    },
  ];

  return (
    <section
      data-tour="biz-beneficios-metas"
      className="flex flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold text-[#FDB71A]">
            Lo que ganas al llegar a tus metas
          </p>
          <h3 className="font-display mt-0.5 text-[24px] font-extrabold text-white">
            Nivel actual: {currentNivel}
          </h3>
        </div>
        <TrendingUp className="h-6 w-6 shrink-0 text-[#FDB71A]" strokeWidth={1.75} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ladder.map((item) => {
          const isCurrent = item.nivel === currentNivel;
          const isNext = item.nivel === upgrade.nextNivel;
          return (
            <div
              key={item.nivel}
              className={`rounded-[10px] border p-3 ${
                isCurrent
                  ? 'border-[#FDB71A] bg-[#FDB71A]/15'
                  : isNext
                    ? 'border-[#EE3124] bg-[#EE3124]/10'
                    : 'border-[#2A2A2F] bg-[#1C1C20]'
              }`}
            >
              <p className="text-[12px] font-bold text-white">{item.nivel}</p>
              <p className="font-display mt-1 text-[20px] font-extrabold text-[#FDB71A] tabular-nums">
                USD {item.montoMensual.toLocaleString('es-EC')}
              </p>
              <p className="text-[11px] text-[#C7C9C8]">
                {isCurrent
                  ? 'Actual'
                  : isNext
                    ? `+USD ${upgrade.diffMonthly.toLocaleString('es-EC')} al mes`
                    : 'Mensual'}
              </p>
            </div>
          );
        })}
      </div>

      {upgrade.nextNivel === null ? (
        <div className="mt-4 flex items-center gap-3 rounded-[10px] border border-[#15803D]/50 bg-[#15803D]/15 p-4">
          <Award className="h-6 w-6 shrink-0 text-[#4ADE80]" strokeWidth={1.75} />
          <p className="text-[14px] font-semibold text-white">
            Estás en el nivel más alto.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3 border-t border-[#2A2A2F] pt-4">
          <p className="text-[13px] font-semibold text-white">
            Metas hacia {upgrade.nextNivel} (+USD {upgrade.diffMonthly.toLocaleString('es-EC')} al mes)
          </p>
          {goals.map((g) => (
            <div key={g.label} className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="text-[#C7C9C8]">{g.label}</span>
                <span className="font-semibold text-white tabular-nums">
                  {g.currentText} · <span className="text-[#FDB71A]">{g.missingText}</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#2A2A2F]">
                <div className="h-full rounded-full bg-[#FDB71A]" style={{ width: `${g.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 border-t border-[#2A2A2F] pt-3 text-[12px] text-[#878A8F]">
        Baterías Ecuador evalúa tu nivel según estas metas.
      </p>
    </section>
  );
}
