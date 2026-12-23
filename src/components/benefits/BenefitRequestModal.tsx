import { useState, type FormEvent } from 'react';
import type { BenefitAvailability } from '../../types/benefitsCatalog';
import type { Local } from '../../types/benefitsContract';

export interface BenefitRequestDraft {
  packages: number;
  branch: string;
  notes: string;
}

interface BenefitRequestModalProps {
  item: BenefitAvailability;
  locales: Local[];
  onClose: () => void;
  onSubmit: (draft: BenefitRequestDraft) => void;
}

const FIELD = 'w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[15px] text-white';

export function BenefitRequestModal({ item, locales, onClose, onSubmit }: BenefitRequestModalProps) {
  const [packages, setPackages] = useState(1);
  const [branch, setBranch] = useState(locales[0]?.nombre ?? '');
  const [notes, setNotes] = useState('');
  const { benefit, remaining } = item;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ packages, branch, notes: notes.trim() });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Solicitar ${benefit.name}`}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
      >
        <div className="flex items-center gap-3">
          <img
            src={`/assets/beneficios/${benefit.id}.svg`}
            alt=""
            className="h-16 w-24 shrink-0 rounded-[8px] object-cover"
          />
          <div>
            <h3 className="font-display text-[22px] font-bold leading-tight text-white">{benefit.name}</h3>
            <p className="text-[12px] text-[#878A8F]">Cada paquete trae {benefit.packageLabel}</p>
          </div>
        </div>
        <label className="block text-[13px] text-[#C7C9C8]">
          Paquetes
          <select
            value={packages}
            onChange={(event) => setPackages(Number(event.target.value))}
            className={`mt-1 min-h-[44px] ${FIELD}`}
          >
            {Array.from({ length: remaining }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="block text-[13px] text-[#C7C9C8]">
          Local de entrega
          <select
            value={branch}
            onChange={(event) => setBranch(event.target.value)}
            className={`mt-1 min-h-[44px] ${FIELD}`}
          >
            {locales.map((local) => (
              <option key={local.id} value={local.nombre}>{local.nombre} · {local.ciudad}</option>
            ))}
          </select>
        </label>
        <label className="block text-[13px] text-[#C7C9C8]">
          Notas (opcional)
          <textarea
            rows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className={`mt-1 py-2 ${FIELD}`}
          />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="min-h-[44px] flex-1 rounded-[8px] bg-[#EE3124] font-semibold text-white hover:bg-[#C9251A]">
            Enviar solicitud
          </button>
          <button type="button" onClick={onClose} className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] px-4 text-[#C7C9C8]">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
