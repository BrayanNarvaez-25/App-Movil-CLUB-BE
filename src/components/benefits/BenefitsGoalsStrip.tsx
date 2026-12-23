import { Lock, Unlock } from 'lucide-react';
import { COMMERCIAL_TARGET_PCT, REGISTRATION_TARGET_PCT } from '../../utils/benefitAvailability';

interface BenefitsGoalsStripProps {
  bimesterLabel: string;
  commercialPct: number;
  registrationPct: number;
  goalsMet: boolean;
}

export function BenefitsGoalsStrip({
  bimesterLabel,
  commercialPct,
  registrationPct,
  goalsMet,
}: BenefitsGoalsStripProps) {
  const goals = [
    { label: 'Meta comercial', value: commercialPct, target: COMMERCIAL_TARGET_PCT },
    { label: 'Meta de activación', value: registrationPct, target: REGISTRATION_TARGET_PCT },
  ];
  const Icon = goalsMet ? Unlock : Lock;

  return (
    <section
      data-tour="biz-beneficios-metas"
      className={`rounded-[14px] border p-4 ${
        goalsMet ? 'border-[#15803D]/50 bg-[#15803D]/10' : 'border-[#FDB71A]/40 bg-[#FDB71A]/10'
      }`}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${goalsMet ? 'text-[#4ADE80]' : 'text-[#FDB71A]'}`}
          strokeWidth={1.75}
        />
        <div>
          <h3 className="text-[15px] font-semibold text-white">
            {goalsMet ? 'Cumpliste tus metas: ya puedes elegir' : 'Tus beneficios se habilitan al cumplir las dos metas'}
          </h3>
          <p className="text-[12px] text-[#C7C9C8]">{bimesterLabel}</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {goals.map((goal) => {
          const met = goal.value >= goal.target;
          return (
            <div key={goal.label}>
              <p className="text-[12px] text-[#C7C9C8]">{goal.label}</p>
              <p className="text-[13px] font-semibold text-white tabular-nums">
                {goal.value} % <span className="font-normal text-[#878A8F]">de {goal.target} %</span>
              </p>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#2A2A2F]">
                <div
                  className={`h-full rounded-full ${met ? 'bg-[#4ADE80]' : 'bg-[#FDB71A]'}`}
                  style={{ width: `${Math.min(100, Math.round((goal.value / goal.target) * 100))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
