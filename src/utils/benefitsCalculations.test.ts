import { describe, expect, it } from 'vitest';
import {
  EJECUCIONES_BENEFICIOS,
  LOCALES_BENEFICIOS,
  MONTOS_POR_NIVEL,
  PLANES_BENEFICIOS,
} from '../data/benefitsSeed';
import {
  getActiveExecutions,
  getBalance,
  getCategoryBreakdown,
  getExecutedAmount,
  getNextLevelUpgrade,
  groupExecutionsByLocal,
} from './benefitsCalculations';

describe('benefitsCalculations (Fase B5)', () => {
  it('excludes anulada executions and calculates executed total and balance', () => {
    const active = getActiveExecutions(EJECUCIONES_BENEFICIOS, 'cli-dist-01', 'per-2026-12');
    expect(active.some((e) => e.estado === 'anulada')).toBe(false);
    const executed = getExecutedAmount(active);
    expect(executed).toBe(1340);
    expect(getBalance(1550, executed)).toBe(210);
  });

  it('returns category breakdown only when plan mode is categoria', () => {
    const distPlan = PLANES_BENEFICIOS.find((p) => p.clienteId === 'cli-dist-01')!;
    const mayPlan = PLANES_BENEFICIOS.find((p) => p.clienteId === 'cli-may-01')!;
    const activeDist = getActiveExecutions(EJECUCIONES_BENEFICIOS, 'cli-dist-01', 'per-2026-12');

    const distCats = getCategoryBreakdown(distPlan, activeDist);
    expect(distCats.length).toBeGreaterThan(0);
    expect(distCats.find((c) => c.categoria === 'branding')?.ejecutado).toBe(480);

    const mayCats = getCategoryBreakdown(mayPlan, []);
    expect(mayCats).toEqual([]);
  });

  it('calculates next level monthly difference and returns null for Diamante', () => {
    const oroUpgrade = getNextLevelUpgrade('Oro', 'Distribuidor', MONTOS_POR_NIVEL);
    expect(oroUpgrade.nextNivel).toBe('Diamante');
    expect(oroUpgrade.diffMonthly).toBe(350);

    const diamanteUpgrade = getNextLevelUpgrade('Diamante', 'Distribuidor', MONTOS_POR_NIVEL);
    expect(diamanteUpgrade.nextNivel).toBeNull();
    expect(diamanteUpgrade.diffMonthly).toBe(0);
  });

  it('groups visible executions by local', () => {
    const active = getActiveExecutions(EJECUCIONES_BENEFICIOS, 'cli-dist-01', 'per-2026-12');
    const locales = LOCALES_BENEFICIOS.filter((l) => l.clienteId === 'cli-dist-01');
    const grouped = groupExecutionsByLocal(active, locales);
    expect(grouped).toHaveLength(3);
    expect(grouped.reduce((sum, g) => sum + g.total, 0)).toBe(1340);
  });
});
