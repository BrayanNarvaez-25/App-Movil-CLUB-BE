import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface MaintenanceModalProps {
  open: boolean;
  activationKm: number;
  maintKm: string;
  maintVoltage: string;
  maintNotes: string;
  onChangeKm: (value: string) => void;
  onChangeVoltage: (value: string) => void;
  onChangeNotes: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function MaintenanceModal({
  open,
  activationKm,
  maintKm,
  maintVoltage,
  maintNotes,
  onChangeKm,
  onChangeVoltage,
  onChangeNotes,
  onSubmit,
  onClose,
}: MaintenanceModalProps) {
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
      aria-label="Registrar mantenimiento"
      onClick={onClose}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-[14px] border border-[#FDB71A]/50 bg-[#121214] p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[24px] font-bold text-white">
              Registrar mantenimiento
            </h3>
            <p className="mt-0.5 text-[13px] text-[#878A8F]">
              Ingresa los datos del control preventivo realizado en tienda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] text-[#878A8F] hover:bg-[#1C1C20] hover:text-white"
            aria-label="Cerrar modal de mantenimiento"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[13px] text-[#C7C9C8]">Kilometraje actual</label>
            <input
              type="number"
              inputMode="numeric"
              required
              value={maintKm}
              onChange={(e) => onChangeKm(e.target.value)}
              placeholder={`Mínimo ${activationKm}`}
              className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums focus:border-[#FDB71A] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[13px] text-[#C7C9C8]">Voltaje medido</label>
            <input
              type="text"
              value={maintVoltage}
              onChange={(e) => onChangeVoltage(e.target.value)}
              className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums focus:border-[#FDB71A] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[13px] text-[#C7C9C8]">Observaciones</label>
            <textarea
              rows={3}
              value={maintNotes}
              onChange={(e) => onChangeNotes(e.target.value)}
              placeholder="Estado de bornes, alternador, sujeción..."
              className="w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <button
            type="submit"
            className="min-h-[46px] flex-1 rounded-[8px] bg-[#FDB71A] px-5 text-[15px] font-semibold text-black hover:bg-[#e5a616]"
          >
            Guardar mantenimiento
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-[8px] border border-[#2A2A2F] px-5 text-[14px] text-[#C7C9C8] hover:text-white"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
