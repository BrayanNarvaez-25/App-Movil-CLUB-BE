import type {
  Categoria,
  Ejecucion,
  Local,
  MontoPorNivel,
  NivelBeneficio,
  PlanBeneficios,
} from '../types/benefitsContract';

const LEVEL_ORDER: NivelBeneficio[] = ['Bronce', 'Plata', 'Oro', 'Diamante'];

export function getActiveExecutions(
  executions: Ejecucion[],
  clienteId: string,
  periodoId: string
): Ejecucion[] {
  return executions.filter(
    (e) => e.clienteId === clienteId && e.periodoId === periodoId && e.estado !== 'anulada'
  );
}

export function getExecutedAmount(executions: Ejecucion[]): number {
  return executions
    .filter((e) => e.estado === 'registrada' || e.estado === 'validada')
    .reduce((sum, e) => sum + e.monto, 0);
}

export function getBalance(montoMensual: number, ejecutado: number): number {
  return montoMensual - ejecutado;
}

export interface CategoryProgressItem {
  categoria: Categoria;
  asignado: number;
  ejecutado: number;
  saldo: number;
  pct: number;
}

export function getCategoryBreakdown(
  plan: PlanBeneficios,
  activeExecutions: Ejecucion[]
): CategoryProgressItem[] {
  if (plan.modo !== 'categoria' || !plan.porCategoria) {
    return [];
  }
  return (Object.entries(plan.porCategoria) as [Categoria, number][])
    .filter(([, asignado]) => typeof asignado === 'number' && asignado > 0)
    .map(([categoria, asignado]) => {
      const ejecutado = activeExecutions
        .filter((e) => e.categoria === categoria)
        .reduce((sum, e) => sum + e.monto, 0);
      const pct = Math.min(100, Math.round((ejecutado / Math.max(1, asignado)) * 100));
      return {
        categoria,
        asignado,
        ejecutado,
        saldo: asignado - ejecutado,
        pct,
      };
    });
}

export interface NextLevelUpgrade {
  currentNivel: NivelBeneficio;
  currentMonto: number;
  nextNivel: NivelBeneficio | null;
  nextMonto: number | null;
  diffMonthly: number;
}

export function getNextLevelUpgrade(
  currentNivel: NivelBeneficio,
  perfil: string,
  montos: MontoPorNivel[]
): NextLevelUpgrade {
  const byPerfil = montos.filter((m) => m.perfil === perfil);
  const currentEntry = byPerfil.find((m) => m.nivel === currentNivel);
  const currentMonto = currentEntry?.montoMensual ?? 0;
  const idx = LEVEL_ORDER.indexOf(currentNivel);

  if (idx < 0 || idx >= LEVEL_ORDER.length - 1) {
    return {
      currentNivel,
      currentMonto,
      nextNivel: null,
      nextMonto: null,
      diffMonthly: 0,
    };
  }

  const nextNivel = LEVEL_ORDER[idx + 1];
  const nextEntry = byPerfil.find((m) => m.nivel === nextNivel);
  const nextMonto = nextEntry?.montoMensual ?? currentMonto;

  return {
    currentNivel,
    currentMonto,
    nextNivel,
    nextMonto,
    diffMonthly: Math.max(0, nextMonto - currentMonto),
  };
}

export function groupExecutionsByLocal(
  executions: Ejecucion[],
  locales: Local[]
): { local: Local; items: Ejecucion[]; total: number }[] {
  return locales
    .map((local) => {
      const items = executions.filter((e) => e.localId === local.id);
      const total = items.reduce((sum, e) => sum + e.monto, 0);
      return { local, items, total };
    })
    .filter((group) => group.items.length > 0);
}
