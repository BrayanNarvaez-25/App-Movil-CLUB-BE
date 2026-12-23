import type { BenefitRequest } from '../../types';

interface BenefitRequestsCardProps {
  requests: BenefitRequest[];
}

export function BenefitRequestsCard({ requests }: BenefitRequestsCardProps) {
  return (
    <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
      <h3 className="font-display text-[22px] font-bold text-white">Mis solicitudes</h3>
      {requests.length === 0 && (
        <p className="mt-2 text-[13px] text-[#878A8F]">Aún no has solicitado beneficios.</p>
      )}
      <div className="mt-3 divide-y divide-[#2A2A2F]">
        {requests.map((req) => (
          <div key={req.id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-[13px]">
            <div>
              <p className="font-semibold text-white">
                {req.benefitName}
                {(req.packages ?? 1) > 1 && ` · ${req.packages} paquetes`}
              </p>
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
  );
}
