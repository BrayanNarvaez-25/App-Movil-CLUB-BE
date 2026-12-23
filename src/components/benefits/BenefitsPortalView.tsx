import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { COMMERCIAL_COMPLIANCE, CURRENT_BIMESTER } from '../../data/benefitsPackages';
import { LOCALES_BENEFICIOS, ROLE_TO_CLIENTE_ID } from '../../data/benefitsSeed';
import { areGoalsMet } from '../../utils/benefitAvailability';
import { BenefitRequestsCard } from './BenefitRequestsCard';
import { BenefitsCatalog } from './BenefitsCatalog';
import { BenefitsGoalsStrip } from './BenefitsGoalsStrip';
import { BenefitsPlanSection } from './BenefitsPlanSection';

const TABS = [
  { id: 'elegir', label: 'Elegir' },
  { id: 'plan', label: 'Mi plan' },
  { id: 'solicitudes', label: 'Solicitudes' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function BenefitsPortalView() {
  const { user, business } = useApp();
  const [tab, setTab] = useState<TabId>('elegir');

  const clienteId = ROLE_TO_CLIENTE_ID[user.role] ?? 'cli-dist-01';
  const locales = LOCALES_BENEFICIOS.filter((local) => local.clienteId === clienteId);
  const requests = business.benefitRequests.filter((request) => !request.clienteId || request.clienteId === clienteId);
  const commercialPct = COMMERCIAL_COMPLIANCE[user.role] ?? 0;
  const registrationPct = Math.round(
    (business.annualRegisteredUnits / Math.max(1, business.annualPurchasedUnits)) * 100
  );
  const goalsMet = areGoalsMet(commercialPct, registrationPct);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[28px] font-extrabold text-white">Beneficios del Club</h2>
        <p className="text-[13px] text-[#878A8F]">
          Elige tus beneficios del bimestre y revisa tu plan.
        </p>
      </div>
      <BenefitsGoalsStrip
        bimesterLabel={CURRENT_BIMESTER.label}
        commercialPct={commercialPct}
        registrationPct={registrationPct}
        goalsMet={goalsMet}
      />
      <div role="tablist" className="grid grid-cols-3 gap-1 rounded-[10px] border border-[#2A2A2F] bg-[#121214] p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[44px] rounded-[8px] text-[14px] font-semibold ${
              tab === item.id ? 'bg-[#FDB71A] text-black' : 'text-[#C7C9C8]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === 'elegir' && (
        <BenefitsCatalog clienteId={clienteId} locales={locales} goalsMet={goalsMet} />
      )}
      {tab === 'plan' && (
        <BenefitsPlanSection
          clienteId={clienteId}
          commercialPct={commercialPct}
          registrationPct={registrationPct}
        />
      )}
      {tab === 'solicitudes' && <BenefitRequestsCard requests={requests} />}
    </div>
  );
}
