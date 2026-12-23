import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BENEFITS_CATALOG } from '../../data/benefitsCatalog';
import { CURRENT_BIMESTER, PACKAGES_BY_ROLE } from '../../data/benefitsPackages';
import type { BenefitCategory } from '../../types';
import type { BenefitAvailability } from '../../types/benefitsCatalog';
import type { Local } from '../../types/benefitsContract';
import {
  countRequestedPackages,
  getBenefitAvailability,
  sortByAvailability,
} from '../../utils/benefitAvailability';
import { BenefitCard } from './BenefitCard';
import { BenefitRequestModal, type BenefitRequestDraft } from './BenefitRequestModal';

interface BenefitsCatalogProps {
  clienteId: string;
  locales: Local[];
  goalsMet: boolean;
}

type Filter = 'Todos' | 'Disponibles' | BenefitCategory;

const FILTERS: Filter[] = [
  'Todos',
  'Disponibles',
  'Material POP',
  'Activaciones de marca',
  'Capacitación técnica',
  'Pauta digital',
  'Branding local',
];

export function BenefitsCatalog({ clienteId, locales, goalsMet }: BenefitsCatalogProps) {
  const { user, business, requestBenefit } = useApp();
  const [filter, setFilter] = useState<Filter>('Todos');
  const [selected, setSelected] = useState<BenefitAvailability | null>(null);

  const items = useMemo(() => {
    const { index, from, to } = CURRENT_BIMESTER;
    const packages = PACKAGES_BY_ROLE[user.role] ?? {};
    return sortByAvailability(
      BENEFITS_CATALOG.map((benefit) =>
        getBenefitAvailability({
          benefit,
          packages,
          bimesterIndex: index,
          requested: countRequestedPackages(business.benefitRequests, clienteId, benefit.id, from, to),
          goalsMet,
        })
      )
    );
  }, [user.role, business.benefitRequests, clienteId, goalsMet]);

  const availableCount = items.filter((item) => item.status === 'disponible').length;
  const visible = items.filter(
    (item) =>
      filter === 'Todos' ||
      (filter === 'Disponibles' ? item.status === 'disponible' : item.benefit.category === filter)
  );

  const handleSubmit = (draft: BenefitRequestDraft) => {
    if (!selected) return;
    const { id, name, category } = selected.benefit;
    const sent = requestBenefit({ benefitId: id, benefitName: name, category, clienteId, ...draft });
    if (sent) setSelected(null);
  };

  return (
    <section className="space-y-4">
      <div data-tour="biz-beneficios" className="space-y-3">
      <p className="text-[13px] text-[#C7C9C8]">
        <span className="font-semibold text-white">{items.length} beneficios</span> en el Club ·{' '}
        <span className="font-semibold text-[#4ADE80]">{availableCount} para solicitar ahora</span>
      </p>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
            className={`min-h-[44px] shrink-0 rounded-[8px] border px-3 text-[13px] font-medium whitespace-nowrap ${
              filter === option
                ? 'border-[#EE3124] bg-[#EE3124] text-white'
                : 'border-[#2A2A2F] bg-[#121214] text-[#C7C9C8]'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      </div>
      {visible.length === 0 ? (
        <p className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6 text-center text-[13px] text-[#C7C9C8]">
          No tienes beneficios para solicitar en este momento.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((item) => (
            <BenefitCard key={item.benefit.id} item={item} onRequest={setSelected} />
          ))}
        </div>
      )}
      {selected && (
        <BenefitRequestModal
          item={selected}
          locales={locales}
          onClose={() => setSelected(null)}
          onSubmit={handleSubmit}
        />
      )}
    </section>
  );
}
