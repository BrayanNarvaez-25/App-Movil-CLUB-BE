import type { BenefitCategory } from '../types';

export interface CatalogBenefit {
  id: string;
  name: string;
  category: BenefitCategory;
  description: string;
  packageLabel: string;
}

export type PackagesByBimester = Record<string, number[]>;

export type BenefitStatus =
  | 'disponible'
  | 'solicitado'
  | 'bloqueado'
  | 'programado'
  | 'coordinado'
  | 'fuera_plan';

export interface BenefitAvailability {
  benefit: CatalogBenefit;
  status: BenefitStatus;
  remaining: number;
  message: string;
}
