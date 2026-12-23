import type { UserRole } from '../types';
import type { PackagesByBimester } from '../types/benefitsCatalog';

export const CURRENT_BIMESTER = {
  index: 5,
  label: 'Noviembre y diciembre 2026',
  from: '2026-11-01',
  to: '2026-12-31',
};

export const COMMERCIAL_COMPLIANCE: Partial<Record<UserRole, number>> = {
  distribuidor: 100,
  mayorista: 92,
  detallista: 100,
};

export const PACKAGES_BY_ROLE: Partial<Record<UserRole, PackagesByBimester>> = {
  distribuidor: {
    mandiles: [0, 1, 0, 1, 0, 1],
    afiches: [1, 2, 0, 0, 0, 1],
    esferos: [1, 1, 0, 1, 0, 1],
    franelas: [1, 1, 0, 0, 1, 1],
    termos: [1, 0, 1, 0, 0, 1],
    gorras: [1, 0, 0, 1, 0, 1],
    chompas: [0, 0, 1, 0, 1, 0],
    camisetas: [0, 1, 0, 1, 0, 1],
    chalecos: [0, 1, 0, 1, 1, 0],
    sportbag: [1, 0, 1, 0, 2, 0],
    jarros: [1, 0, 1, 0, 1, 0],
    'guantes-de-nitrilo': [1, 0, 1, 0, 1, 0],
    basica: [0, 0, 1, 0, 0, 1],
    'capacitacion-tecnica': [2, 2, 2, 2, 1, 2],
    'pauta-en-redes': [1, 1, 1, 1, 1, 1],
  },
  mayorista: {
    mandiles: [1, 0, 0, 0, 1, 0],
    afiches: [2, 1, 0, 2, 0, 1],
    esferos: [1, 2, 0, 0, 0, 0],
    franelas: [1, 0, 0, 0, 2, 0],
    llaveros: [1, 1, 0, 1, 0, 0],
    ambientales: [1, 0, 0, 2, 0, 0],
    'mangas-para-taxi': [0, 1, 1, 0, 0, 1],
    gorras: [0, 0, 1, 1, 1, 0],
    camisetas: [0, 0, 0, 1, 0, 1],
    chalecos: [0, 0, 1, 0, 0, 1],
    'guantes-de-nitrilo': [0, 2, 0, 1, 0, 0],
    'capacitacion-tecnica': [1, 0, 1, 1, 1, 1],
  },
  detallista: {
    afiches: [2, 0, 0, 0, 2, 0],
    esferos: [0, 1, 0, 1, 0, 0],
    franelas: [0, 0, 0, 1, 0, 0],
    cubresol: [0, 0, 0, 0, 1, 0],
    ambientales: [0, 0, 1, 0, 0, 1],
    'capacitacion-tecnica': [0, 1, 1, 0, 0, 0],
  },
};
