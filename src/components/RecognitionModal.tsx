import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { WARRANTY_CHECK_ITEMS } from '../data/seedData';

interface RecognitionModalProps {
  open: boolean;
  maintenancesCount: number;
  recKm: string;
  checkedIds: string[];
  onChangeKm: (value: string) => void;
  onToggleCheck: (id: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function RecognitionModal({
  open,
  maintenancesCount,
  recKm,
  checkedIds,
  onChangeKm,
  onToggleCheck,
  onSubmit,
  onClose,
}: RecognitionModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Reconocimiento de garantía"
      onClick={onClose}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[14px] border border-[#EE3124]/50 bg-[#121214]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#2A2A2F] p-5">
          <div>
            <h3 className="font-display text-[24px] font-bold text-white">
              Reconocimiento de garantía
            </h3>
            <p className="mt-0.5 text-[13px] text-[#878A8F]">
              Marca únicamente las condiciones físicas encontradas en la revisión.
            </p>
            <span className="mt-1 inline-block text-[12px] font-semibold text-[#FDB71A] tabular-nums">
              {maintenancesCount} mantenimientos registrados
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] text-[#878A8F] hover:bg-[#1C1C20] hover:text-white"
            aria-label="Cerrar modal de reconocimiento"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="max-w-xs">
            <label className="mb-1 block text-[13px] text-[#C7C9C8]">Kilometraje actual</label>
            <input
              type="number"
              inputMode="numeric"
              required
              value={recKm}
              onChange={(e) => onChangeKm(e.target.value)}
              className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums focus:border-[#FDB71A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {WARRANTY_CHECK_ITEMS.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-[8px] border p-3 transition-colors ${
                    checked
                      ? item.disqualifies
                        ? 'border-[#B91C1C] bg-[#B91C1C]/15'
                        : 'border-[#FDB71A] bg-[#FDB71A]/10'
                      : 'border-[#2A2A2F] bg-[#1C1C20] hover:border-[#878A8F]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCheck(item.id)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[#EE3124]"
                  />
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-white">{item.label}</p>
                    <p className="text-[12px] text-[#878A8F]">{item.hint}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-[#2A2A2F] p-4 sm:flex-row">
          <button
            type="submit"
            className="min-h-[48px] flex-1 rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white hover:bg-[#C9251A]"
          >
            Evaluar garantía
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] rounded-[8px] border border-[#2A2A2F] px-5 text-[15px] text-[#C7C9C8] hover:text-white"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
