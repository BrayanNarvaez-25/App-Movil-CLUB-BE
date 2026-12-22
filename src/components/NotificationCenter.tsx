import { useState } from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function NotificationCenter() {
  const { notifications, unreadNotificationsCount, markAllNotificationsRead } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-[#2A2A2F] bg-[#121214] text-white hover:border-[#FDB71A]"
        aria-label={`Notificaciones (${unreadNotificationsCount} sin leer)`}
      >
        <Bell className="h-4 w-4" strokeWidth={1.75} />
        {unreadNotificationsCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EE3124] px-1 text-[10px] font-bold text-white tabular-nums">
            {unreadNotificationsCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="fixed right-3 top-16 z-50 w-[min(340px,calc(100vw-24px))] rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4 shadow-2xl shadow-black/70"
          role="dialog"
          aria-label="Centro de notificaciones"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A2F] pb-3">
            <h2 className="font-display text-[20px] font-bold text-white">Notificaciones</h2>
            <div className="flex items-center gap-1">
              {unreadNotificationsCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="flex min-h-[36px] items-center gap-1 rounded-[6px] px-2 text-[12px] font-medium text-[#FDB71A] hover:bg-[#1C1C20]"
                >
                  <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Leídas</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#878A8F] hover:bg-[#1C1C20] hover:text-white"
                aria-label="Cerrar notificaciones"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="py-4 text-center text-[13px] text-[#878A8F]">
                No tienes notificaciones pendientes.
              </p>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-[10px] border p-3 text-[13px] ${
                    item.read
                      ? 'border-[#2A2A2F] bg-[#0B0B0D]'
                      : 'border-[#FDB71A]/40 bg-[#1C1C20]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-white">{item.title}</p>
                    <span className="text-[11px] text-[#878A8F] tabular-nums">{item.date}</span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#C7C9C8]">{item.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
