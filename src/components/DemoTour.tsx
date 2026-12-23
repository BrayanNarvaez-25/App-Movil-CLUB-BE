import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, PlayCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { canAccessRoute } from '../data/permissions';
import type { TourStep, UserRole } from '../types';

const DEPENDIENTE_STEPS: TourStep[] = [
  {
    id: 'dep-1',
    title: 'Tarjeta de puntos',
    body: 'Consulta tus puntos disponibles, acumulados, canjeados y la fecha de vencimiento anual.',
    route: 'inicio',
    target: 'card-puntos',
  },
  {
    id: 'dep-2',
    title: 'Tu categoría',
    body: 'Avanza según tus puntos acumulados; canjear premios nunca reduce tu categoría.',
    route: 'inicio',
    target: 'card-categoria',
  },
  {
    id: 'dep-3',
    title: 'Acelerador del mes',
    body: 'Este mes las baterías AGM multiplican por dos los puntos acreditados al registrar.',
    route: 'inicio',
    target: 'banner-acelerador',
  },
  {
    id: 'dep-4',
    title: 'Registrar garantía',
    body: 'Pulsa aquí para iniciar el flujo de activación de una batería mediante código QR.',
    route: 'inicio',
    target: 'btn-registrar-home',
  },
  {
    id: 'dep-5',
    title: 'Lector QR',
    body: 'Usa el visor simulado para leer la serie y el modelo automáticamente.',
    route: 'activar',
    target: 'qr-scanner',
    subView: 'scanner',
  },
  {
    id: 'dep-6',
    title: 'Activación con puntos',
    body: 'Ingresa la placa, busca el vehículo y guarda para sumar puntos al instante.',
    route: 'activar',
    target: 'activation-view',
    subView: 'activation',
  },
  {
    id: 'dep-7',
    title: 'Mantenimiento y reconocimiento',
    body: 'Accede en un toque al historial de mantenimientos y evaluación física de garantías.',
    route: 'mantenimiento',
    target: 'btn-registrar',
  },
  {
    id: 'dep-8',
    title: 'Catálogo y Mis canjes',
    body: 'Filtra por tus puntos disponibles, revisa tu guía de rastreo y califica tus entregas.',
    route: 'canjes',
    target: 'mis-canjes-view',
    subView: 'orders',
  },
  {
    id: 'dep-9',
    title: 'Menú lateral y Más',
    body: 'Navega entre todos los módulos de tu perfil desde el menú lateral o el botón Más.',
    route: 'inicio',
    target: 'sidebar',
    requiresSidebar: true,
  },
];

const DISTRIBUIDOR_STEPS: TourStep[] = [
  {
    id: 'dis-1',
    title: 'Anillo de registro QR',
    body: 'Visualiza el porcentaje de baterías registradas frente a las unidades compradas.',
    route: 'resumen',
    target: 'biz-ring',
  },
  {
    id: 'dis-2',
    title: 'Nivel del Club',
    body: 'Tu nivel se calcula como el menor entre unidades anuales y porcentaje de registro.',
    route: 'resumen',
    target: 'biz-level',
  },
  {
    id: 'dis-3',
    title: 'Ranking por local',
    body: 'Compara el desempeño de tus sucursales y detecta oportunidades de mejora.',
    route: 'resumen',
    target: 'biz-ranking',
  },
  {
    id: 'dis-4',
    title: 'Tablero, CSV y Excel',
    body: 'Filtra por sucursal, revisa la evolución mensual y descarga reportes en CSV o Excel.',
    route: 'tablero',
    target: 'biz-tablero',
  },
  {
    id: 'dis-5',
    title: 'Elige tus beneficios',
    body: 'Mira todos los beneficios del Club, los que ya puedes solicitar y los que se habilitan con tus metas.',
    route: 'beneficios',
    target: 'biz-beneficios',
  },
  {
    id: 'dis-5b',
    title: 'Tus metas del bimestre',
    body: 'Al cumplir las dos metas se habilitan tus beneficios. En Mi plan ves tu monto y lo ejecutado.',
    route: 'beneficios',
    target: 'biz-beneficios-metas',
  },
  {
    id: 'dis-6',
    title: 'Viajes',
    body: 'Sigue tu avance hacia Galápagos y Punta Cana sobre la meta anual asignada.',
    route: 'viajes',
    target: 'biz-viajes',
  },
  {
    id: 'dis-7',
    title: 'Menú lateral y Más',
    body: 'Accede a equipo, subdistribuidores, mantenimiento, comunicaciones y garantías.',
    route: 'resumen',
    target: 'sidebar',
    requiresSidebar: true,
  },
];

function getStepsForRole(role: UserRole): TourStep[] {
  if (role === 'dependiente' || role === 'subdistribuidor') {
    return DEPENDIENTE_STEPS.filter((s) => canAccessRoute(role, s.route));
  }
  if (role === 'distribuidor' || role === 'mayorista') {
    return DISTRIBUIDOR_STEPS.filter((s) => canAccessRoute(role, s.route));
  }
  // Detallista reutiliza pasos combinados de los módulos habilitados
  const combined = [
    ...DEPENDIENTE_STEPS.slice(0, 7),
    ...DISTRIBUIDOR_STEPS.slice(0, 3),
    DISTRIBUIDOR_STEPS[4],
    DISTRIBUIDOR_STEPS[5],
    DISTRIBUIDOR_STEPS[6],
    DISTRIBUIDOR_STEPS[7],
  ];
  return combined.filter((s) => canAccessRoute(role, s.route));
}

export function DemoTour() {
  const {
    user,
    showTourInvite,
    dismissTourInvite,
    isTourActive,
    startTour,
    endTour,
    navigate,
    setWarrantySubView,
    setCatalogSubView,
    setTourForceSidebarOpen,
    setMobileMenuOpen,
  } = useApp();

  const steps = useMemo(() => getStepsForRole(user.role), [user.role]);
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const step = steps[stepIdx];

  useEffect(() => {
    if (isTourActive) {
      setStepIdx(0);
    }
  }, [isTourActive, user.role]);

  // Navegar automáticamente y posicionar foco cuando cambia el paso
  useEffect(() => {
    if (!isTourActive || !step) return;

    navigate(step.route);
    if (step.subView === 'scanner') setWarrantySubView('scanner');
    if (step.subView === 'activation') setWarrantySubView('activation');
    if (step.subView === 'catalog-home') setCatalogSubView('home');
    if (step.subView === 'orders') setCatalogSubView('orders');

    const isDesktop = window.innerWidth >= 1024;
    if (step.requiresSidebar) {
      if (isDesktop) {
        setTourForceSidebarOpen(true);
      } else {
        setMobileMenuOpen(true);
      }
    } else {
      setTourForceSidebarOpen(false);
      setMobileMenuOpen(false);
    }

    const findRect = () => {
      const el = document.querySelector(`[data-tour="${step.target}"]`);
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      const visible = r.width > 8 && r.height > 8;
      if (visible) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        window.setTimeout(() => {
          const updated = el.getBoundingClientRect();
          setRect(updated.width > 8 && updated.height > 8 ? updated : null);
        }, 220);
      } else {
        setRect(null);
      }
    };

    const t = window.setTimeout(findRect, 140);
    window.addEventListener('resize', findRect);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', findRect);
    };
  }, [
    isTourActive,
    step,
    navigate,
    setWarrantySubView,
    setCatalogSubView,
    setTourForceSidebarOpen,
    setMobileMenuOpen,
  ]);

  // Atajos de teclado
  useEffect(() => {
    if (!isTourActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') endTour();
      if (e.key === 'ArrowRight') setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setStepIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isTourActive, steps.length, endTour]);

  // Invitación al primer ingreso
  if (showTourInvite && !isTourActive) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 sm:items-center"
        role="dialog"
        aria-modal="true"
        aria-label="Invitación al recorrido demo"
      >
        <div className="w-full max-w-md rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#FDB71A] text-black">
              <PlayCircle className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="font-display text-[26px] font-extrabold leading-tight text-white">
                ¿Quieres un recorrido rápido?
              </h2>
              <p className="mt-1 text-[14px] text-[#C7C9C8]">
                Te mostramos en {steps.length} pasos las funciones principales habilitadas para tu perfil.
              </p>
            </div>
          </div>

          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              onClick={startTour}
              className="min-h-[46px] flex-1 rounded-[8px] bg-[#EE3124] px-4 text-[15px] font-semibold text-white hover:bg-[#C9251A]"
            >
              Iniciar recorrido
            </button>
            <button
              type="button"
              onClick={dismissTourInvite}
              className="min-h-[46px] rounded-[8px] border border-[#2A2A2F] px-4 text-[14px] font-medium text-[#C7C9C8] hover:text-white"
            >
              Ahora no
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isTourActive || !step) return null;

  const pad = 8;
  const isMobileSheet = !rect || window.innerWidth < 768;

  // Posición segura del globo flotante en escritorio
  let tooltipStyle: React.CSSProperties = {};
  if (!isMobileSheet && rect) {
    const spaceBelow = window.innerHeight - rect.bottom;
    const width = 340;
    const left = Math.min(window.innerWidth - width - 16, Math.max(16, rect.left));
    if (spaceBelow > 190) {
      tooltipStyle = { top: rect.bottom + 14, left, width };
    } else if (rect.top > 190) {
      tooltipStyle = { bottom: window.innerHeight - rect.top + 14, left, width };
    } else {
      tooltipStyle = { bottom: 24, right: 24, width };
    }
  }

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Recorrido demo">
      {/* Foco / fondo atenuado */}
      {rect && !isMobileSheet ? (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: Math.max(0, rect.top - pad),
            left: Math.max(0, rect.left - pad),
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            borderRadius: 12,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.72)',
            border: '2px solid #FDB71A',
            pointerEvents: 'none',
            transition: 'all 220ms ease-out',
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/70" aria-hidden="true" />
      )}

      {/* Globo o hoja inferior */}
      <div
        style={isMobileSheet ? undefined : { position: 'fixed', ...tooltipStyle }}
        className={
          isMobileSheet
            ? 'fixed bottom-0 left-0 right-0 rounded-t-[16px] border-t border-[#FDB71A] bg-[#121214] p-5 shadow-2xl'
            : 'rounded-[14px] border border-[#FDB71A] bg-[#121214] p-5 shadow-2xl'
        }
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold text-[#FDB71A] tabular-nums">
              Paso {stepIdx + 1} de {steps.length}
            </p>
            <h3 className="font-display mt-0.5 text-[24px] font-extrabold leading-tight text-white">
              {step.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={endTour}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[#878A8F] hover:bg-[#1C1C20] hover:text-white"
            aria-label="Cerrar recorrido"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <p className="mt-2 line-clamp-2 text-[14px] leading-snug text-[#C7C9C8]">
          {step.body}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={endTour}
            className="text-[13px] font-medium text-[#878A8F] hover:text-white"
          >
            Saltar
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="flex min-h-[40px] items-center gap-1 rounded-[8px] border border-[#2A2A2F] px-3 text-[13px] font-semibold text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (stepIdx >= steps.length - 1) {
                  endTour();
                } else {
                  setStepIdx((i) => i + 1);
                }
              }}
              className="flex min-h-[40px] items-center gap-1 rounded-[8px] bg-[#EE3124] px-4 text-[13px] font-semibold text-white hover:bg-[#C9251A]"
            >
              <span>{stepIdx >= steps.length - 1 ? 'Finalizar' : 'Siguiente'}</span>
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
