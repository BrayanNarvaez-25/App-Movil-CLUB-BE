import { Lock } from 'lucide-react';
import type { BenefitAvailability, BenefitStatus } from '../../types/benefitsCatalog';

interface BenefitCardProps {
  item: BenefitAvailability;
  onRequest: (item: BenefitAvailability) => void;
}

const STATUS_LABELS: Record<Exclude<BenefitStatus, 'disponible'>, string> = {
  solicitado: 'Solicitado',
  bloqueado: 'Bloqueado',
  programado: 'Otro bimestre',
  coordinado: 'Con tu asesor',
  fuera_plan: 'No incluido',
};

export function BenefitCard({ item, onRequest }: BenefitCardProps) {
  const { benefit, status, message } = item;
  const isLocked = status === 'bloqueado' || status === 'programado' || status === 'fuera_plan';

  return (
    <article className="flex flex-col overflow-hidden rounded-[14px] border border-[#2A2A2F] bg-[#121214]">
      <div className="relative aspect-[3/2] bg-[#1C1C20]">
        <img
          src={`/assets/beneficios/${benefit.id}.svg`}
          alt={benefit.name}
          loading="lazy"
          className={`h-full w-full object-cover ${isLocked ? 'opacity-45 grayscale' : ''}`}
        />
        {isLocked && (
          <span className="absolute right-2 top-2 rounded-[8px] bg-black/70 p-1.5">
            <Lock className="h-4 w-4 text-white" strokeWidth={1.75} />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="text-[11px] font-semibold text-[#FDB71A]">{benefit.category}</p>
        <h3 className="font-display text-[19px] font-bold leading-tight text-white">{benefit.name}</h3>
        <p className="mt-1 text-[12px] leading-snug text-[#C7C9C8]">{benefit.description}</p>
        <p className="mt-1.5 mb-3 text-[12px] text-[#878A8F]">Paquete: {benefit.packageLabel}</p>
        <div className="mt-auto">
          <p className={`mb-2 text-[12px] ${status === 'disponible' ? 'font-semibold text-[#4ADE80]' : 'text-[#C7C9C8]'}`}>
            {message}
          </p>
          {status === 'disponible' ? (
            <button
              type="button"
              aria-label={`Solicitar ${benefit.name}`}
              onClick={() => onRequest(item)}
              className="min-h-[44px] w-full rounded-[8px] bg-[#EE3124] text-[14px] font-semibold text-white hover:bg-[#C9251A]"
            >
              Solicitar
            </button>
          ) : (
            <p
              className={`flex min-h-[44px] items-center justify-center rounded-[8px] border border-[#2A2A2F] text-[13px] font-semibold ${
                status === 'solicitado' ? 'text-[#FDB71A]' : 'text-[#878A8F]'
              }`}
            >
              {STATUS_LABELS[status]}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
