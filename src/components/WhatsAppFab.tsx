import { useState } from 'react';
import { Check, Copy, MessageCircle, X } from 'lucide-react';
import { WHATSAPP_SUPPORT_CONFIG } from '../config/appConfig';
import { useApp } from '../context/AppContext';

export function WhatsAppFab() {
  const { user, notify } = useApp();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const supportNumber = WHATSAPP_SUPPORT_CONFIG.phoneDisplay;

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(supportNumber);
    } catch {
      // Ignorar si no hay permiso de portapapeles
    }
    setCopied(true);
    notify('Número de soporte copiado.', 'success');
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Soporte por WhatsApp"
        className="fixed bottom-20 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[#15803D] text-white shadow-lg shadow-black/50 transition-transform hover:scale-105 active:scale-95 lg:bottom-6 lg:right-6"
      >
        <MessageCircle className="h-6 w-6" strokeWidth={1.75} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Soporte Club de la Energía"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[22px] font-bold leading-tight">
                  Soporte por WhatsApp
                </h2>
                <p className="mt-1 text-[13px] text-[#878A8F]">
                  {WHATSAPP_SUPPORT_CONFIG.deskLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#878A8F] hover:bg-[#1C1C20] hover:text-white"
                aria-label="Cerrar soporte"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <div className="mt-4 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3.5 text-[14px]">
              <p className="text-[12px] text-[#878A8F]">Línea ficticia de demostración</p>
              <p className="mt-0.5 font-display text-[22px] font-bold tracking-wide text-white tabular-nums">
                {supportNumber}
              </p>
              <p className="mt-1 text-[12px] text-[#C7C9C8]">
                {WHATSAPP_SUPPORT_CONFIG.schedule}
              </p>
            </div>

            <p className="mt-3 text-[13px] text-[#C7C9C8]">
              Consulta preparada para <span className="font-semibold text-white">{user.fullName}</span> ({user.cedula}).
            </p>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
              >
                {copied ? <Check className="h-4 w-4" strokeWidth={1.75} /> : <Copy className="h-4 w-4" strokeWidth={1.75} />}
                <span>{copied ? 'Copiado' : 'Copiar número'}</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-[8px] border border-[#2A2A2F] px-4 text-[14px] font-medium text-white hover:bg-[#1C1C20]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
