import { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  EJECUCIONES_BENEFICIOS,
  LOCALES_BENEFICIOS,
  MONTOS_POR_NIVEL,
  PERIODOS_BENEFICIOS,
  PLANES_BENEFICIOS,
  ROLE_CURRENT_LEVEL,
  ROLE_TO_CLIENTE_ID,
} from '../../data/benefitsSeed';
import { ROLE_META } from '../../data/permissions';
import {
  getActiveExecutions,
  getBalance,
  getCategoryBreakdown,
  getExecutedAmount,
} from '../../utils/benefitsCalculations';
import { BenefitRequestsCard } from './BenefitRequestsCard';
import { BenefitsExecutionList } from './BenefitsExecutionList';
import { BenefitsGoalsVisualizer } from './BenefitsGoalsVisualizer';
import { BenefitsPlanCard } from './BenefitsPlanCard';

export function BenefitsPortalView() {
  const { user, business, notify } = useApp();
  const [selectedPeriodId, setSelectedPeriodId] = useState(PERIODOS_BENEFICIOS[0].id);
  const [simulatedError, setSimulatedError] = useState(false);

  const clienteId = ROLE_TO_CLIENTE_ID[user.role] ?? 'cli-dist-01';
  const currentNivel = ROLE_CURRENT_LEVEL[user.role] ?? 'Oro';
  const perfilLabel = ROLE_META[user.role].label;

  const periodo =
    PERIODOS_BENEFICIOS.find((p) => p.id === selectedPeriodId) ?? PERIODOS_BENEFICIOS[0];
  const plan = PLANES_BENEFICIOS.find((p) => p.clienteId === clienteId) ?? null;
  const locales = useMemo(
    () => LOCALES_BENEFICIOS.filter((l) => l.clienteId === clienteId),
    [clienteId]
  );

  const activeExecutions = useMemo(
    () => getActiveExecutions(EJECUCIONES_BENEFICIOS, clienteId, periodo.id),
    [clienteId, periodo.id]
  );
  const ejecutado = useMemo(() => getExecutedAmount(activeExecutions), [activeExecutions]);
  const saldo = plan ? getBalance(plan.montoMensual, ejecutado) : 0;
  const categories = useMemo(
    () => (plan ? getCategoryBreakdown(plan, activeExecutions) : []),
    [plan, activeExecutions]
  );

  const registrationPct = Math.round(
    (business.annualRegisteredUnits / Math.max(1, business.annualPurchasedUnits)) * 100
  );

  if (simulatedError) {
    return (
      <div className="rounded-[14px] border border-[#B91C1C]/50 bg-[#B91C1C]/10 p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-[#FCA5A5]" strokeWidth={1.75} />
        <h2 className="font-display mt-3 text-[26px] font-bold text-white">No pudimos cargar tu plan de beneficios</h2>
        <p className="mt-1 text-[13px] text-[#FCA5A5]">Verifica tu conexión e intenta nuevamente.</p>
        <button
          type="button"
          onClick={() => { setSimulatedError(false); notify('Plan de beneficios recargado.', 'success'); }}
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#EE3124] px-5 text-[14px] font-semibold text-white hover:bg-[#C9251A]"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
          <span>Reintentar</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-extrabold text-white">
            Beneficios del Club
          </h2>
          <p className="text-[13px] text-[#878A8F]">
            Consulta tu monto mensual, avance de metas y ejecución registrada por local.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-3">
            <Calendar className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
            <select
              aria-label="Seleccionar periodo"
              value={selectedPeriodId}
              onChange={(e) => setSelectedPeriodId(e.target.value)}
              className="min-h-[44px] bg-transparent text-[14px] font-medium text-white focus:outline-none"
            >
              {PERIODOS_BENEFICIOS.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#121214]">
                  {p.nombre} ({p.estado === 'abierto' ? 'Vigente' : p.estado === 'en_ajuste' ? 'En ajuste' : 'Cerrado'})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setSimulatedError(true)}
            className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] px-3 text-[12px] font-medium text-[#878A8F] hover:text-white"
          >
            Simular error
          </button>
        </div>
      </div>

      {!plan ? (
        <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-8 text-center">
          <p className="text-[15px] font-semibold text-white">Aún no tienes un plan asignado.</p>
          <p className="mt-1 text-[13px] text-[#878A8F]">
            Baterías Ecuador asignará tu monto mensual al activar el periodo comercial.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <BenefitsPlanCard
              plan={plan}
              periodo={periodo}
              ejecutado={ejecutado}
              saldo={saldo}
              categories={categories}
            />
          </div>
          <div className="lg:col-span-6">
            <BenefitsGoalsVisualizer
              currentNivel={currentNivel}
              perfilLabel={perfilLabel}
              montosPorNivel={MONTOS_POR_NIVEL}
              annualUnits={business.annualRegisteredUnits}
              registrationPct={registrationPct}
              commercialCompliancePct={92}
            />
          </div>
        </div>
      )}

      <BenefitsExecutionList executions={activeExecutions} locales={locales} />
      <BenefitRequestsCard requests={business.benefitRequests} />
    </div>
  );
}
