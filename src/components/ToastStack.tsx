import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastStack() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed left-1/2 top-16 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const icon =
          t.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ADE80]" strokeWidth={1.75} />
          ) : t.tone === 'error' ? (
            <XCircle className="h-4 w-4 shrink-0 text-[#FCA5A5]" strokeWidth={1.75} />
          ) : t.tone === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#FDB71A]" strokeWidth={1.75} />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-[#60A5FA]" strokeWidth={1.75} />
          );

        return (
          <div
            key={t.id}
            className="flex items-center justify-between gap-3 rounded-[10px] border border-[#2A2A2F] bg-[#1C1C20] px-4 py-3 text-[13px] font-medium text-white shadow-xl"
          >
            <span className="flex items-center gap-2.5">
              {icon}
              <span>{t.message}</span>
            </span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[#878A8F] hover:text-white"
              aria-label="Cerrar aviso"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
