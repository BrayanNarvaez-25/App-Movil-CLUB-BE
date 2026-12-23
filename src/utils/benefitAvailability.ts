import type { BenefitRequest } from '../types';
import type {
  BenefitAvailability,
  BenefitStatus,
  CatalogBenefit,
  PackagesByBimester,
} from '../types/benefitsCatalog';

export const COMMERCIAL_TARGET_PCT = 100;
export const REGISTRATION_TARGET_PCT = 80;

const STATUS_ORDER: BenefitStatus[] = [
  'disponible',
  'solicitado',
  'bloqueado',
  'programado',
  'coordinado',
  'fuera_plan',
];

export function areGoalsMet(commercialPct: number, registrationPct: number): boolean {
  return commercialPct >= COMMERCIAL_TARGET_PCT && registrationPct >= REGISTRATION_TARGET_PCT;
}

export function countRequestedPackages(
  requests: BenefitRequest[],
  clienteId: string,
  benefitId: string,
  from: string,
  to: string
): number {
  return requests
    .filter(
      (r) =>
        r.clienteId === clienteId &&
        r.benefitId === benefitId &&
        r.status !== 'Rechazada' &&
        r.date >= from &&
        r.date <= to
    )
    .reduce((sum, r) => sum + (r.packages ?? 1), 0);
}

interface AvailabilityInput {
  benefit: CatalogBenefit;
  packages: PackagesByBimester;
  bimesterIndex: number;
  requested: number;
  goalsMet: boolean;
}

const BIMESTER_MONTHS = ['ene-feb', 'mar-abr', 'may-jun', 'jul-ago', 'sep-oct', 'nov-dic'];

function packagesText(count: number): string {
  return count === 1 ? '1 paquete' : `${count} paquetes`;
}

export function getBenefitAvailability(input: AvailabilityInput): BenefitAvailability {
  const { benefit, packages, bimesterIndex, requested, goalsMet } = input;
  const build = (status: BenefitStatus, message: string, remaining = 0): BenefitAvailability => ({
    benefit,
    status,
    message,
    remaining,
  });

  if (benefit.category === 'Branding local') {
    return build('coordinado', 'Lo coordina Baterías Ecuador contigo');
  }
  const plan = packages[benefit.id];
  if (!plan?.some((n) => n > 0)) {
    return build('fuera_plan', 'No incluido en tu nivel actual');
  }
  const assigned = plan[bimesterIndex] ?? 0;
  if (assigned === 0) {
    const months = plan.flatMap((n, i) => (n > 0 ? [BIMESTER_MONTHS[i]] : [])).join(', ');
    return build('programado', `En tu plan para ${months}`);
  }
  if (!goalsMet) {
    return build('bloqueado', `${packagesText(assigned)} al cumplir tus metas`);
  }
  const remaining = Math.max(0, assigned - requested);
  if (remaining === 0) {
    return build('solicitado', 'Ya solicitaste todos tus paquetes');
  }
  return build('disponible', `${packagesText(remaining)} para solicitar`, remaining);
}

export function sortByAvailability(items: BenefitAvailability[]): BenefitAvailability[] {
  return [...items].sort(
    (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
  );
}
