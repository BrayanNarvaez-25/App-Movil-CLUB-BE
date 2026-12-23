import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BENEFITS_CATALOG } from '../data/benefitsCatalog';
import { PACKAGES_BY_ROLE } from '../data/benefitsPackages';
import type { BenefitRequest } from '../types';
import {
  areGoalsMet,
  countRequestedPackages,
  getBenefitAvailability,
  sortByAvailability,
} from './benefitAvailability';

const find = (id: string) => BENEFITS_CATALOG.find((b) => b.id === id)!;
const packages = { gorras: [1, 0, 0, 1, 0, 2], chompas: [0, 0, 1, 0, 1, 0] };
const check = (id: string, goalsMet = true, requested = 0) =>
  getBenefitAvailability({ benefit: find(id), packages, bimesterIndex: 5, requested, goalsMet });

const request = (overrides: Partial<BenefitRequest>): BenefitRequest => ({
  id: 'r', benefitId: 'gorras', benefitName: 'Gorras', clienteId: 'cli-1', packages: 1,
  category: 'Material POP', date: '2026-12-01', branch: 'Norte', notes: '', status: 'Enviada',
  ...overrides,
});

describe('benefit availability', () => {
  it('unlocks only with 100 % commercial and 80 % activation', () => {
    expect(areGoalsMet(100, 80)).toBe(true);
    expect(areGoalsMet(99, 95)).toBe(false);
    expect(areGoalsMet(100, 79)).toBe(false);
  });

  it('resolves the status of each benefit', () => {
    expect(check('gorras')).toMatchObject({ status: 'disponible', remaining: 2 });
    expect(check('gorras', true, 1)).toMatchObject({ status: 'disponible', remaining: 1 });
    expect(check('gorras', true, 2).status).toBe('solicitado');
    expect(check('gorras', false).status).toBe('bloqueado');
    expect(check('chompas')).toMatchObject({
      status: 'programado',
      message: 'En tu plan para may-jun, sep-oct',
    });
    expect(check('termos').status).toBe('fuera_plan');
    expect(check('letreros').status).toBe('coordinado');
  });

  it('counts only active requests of the client in the bimester', () => {
    const requests = [
      request({ packages: 2 }),
      request({ status: 'Rechazada' }),
      request({ clienteId: 'cli-2' }),
      request({ date: '2026-10-31' }),
    ];
    expect(countRequestedPackages(requests, 'cli-1', 'gorras', '2026-11-01', '2026-12-31')).toBe(2);
  });

  it('puts available benefits first without hiding any', () => {
    const sorted = sortByAvailability(BENEFITS_CATALOG.map((b) => check(b.id)));
    expect(sorted).toHaveLength(29);
    expect(sorted[0].benefit.id).toBe('gorras');
  });

  it('has an image per benefit and only known ids in the plans', () => {
    BENEFITS_CATALOG.forEach((b) =>
      expect(existsSync(`public/assets/beneficios/${b.id}.svg`), b.id).toBe(true)
    );
    const ids = Object.values(PACKAGES_BY_ROLE).flatMap((plan) => Object.keys(plan));
    ids.forEach((id) => expect(find(id), id).toBeDefined());
  });
});
