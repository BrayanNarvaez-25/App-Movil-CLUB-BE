import { FileText, Image, X } from 'lucide-react';
import type { Ejecucion } from '../../types/benefitsContract';

interface EvidencePreviewModalProps {
  item: Ejecucion | null;
  onClose: () => void;
}

export function EvidencePreviewModal({ item, onClose }: EvidencePreviewModalProps) {
  if (!item || !item.evidencia) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="font-display text-[22px] font-bold text-white">Vista previa de evidencia</h4>
            <p className="text-[12px] text-[#878A8F]">{item.evidencia.nombre}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-[8px] text-[#878A8F] hover:bg-[#1C1C20] hover:text-white"
            aria-label="Cerrar vista previa"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="mt-4 flex flex-col items-center justify-center rounded-[10px] border border-[#2A2A2F] bg-[#1C1C20] p-6 text-center">
          {item.evidencia.tipo === 'imagen' ? (
            <Image className="h-12 w-12 text-[#FDB71A]" strokeWidth={1.5} />
          ) : (
            <FileText className="h-12 w-12 text-[#FDB71A]" strokeWidth={1.5} />
          )}
          <p className="mt-3 text-[14px] font-semibold text-white">{item.descripcion}</p>
          <p className="mt-1 text-[12px] text-[#878A8F]">
            Registrado por {item.registradoPor} · {item.fecha}
          </p>
        </div>
      </div>
    </div>
  );
}
