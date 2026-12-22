import { describe, expect, it } from 'vitest';
import { MODULES_CONFIG } from '../config/modulesConfig';
import { catalogService } from '../data/catalogService';
import { canAccessRoute, getBottomNavSlots, isPersonalPointsRole } from '../data/permissions';
import { INITIAL_ACCELERATORS, INITIAL_WARRANTIES } from '../data/seedData';
import type { UserRole } from '../types';
import { isValidCedulaOrRuc, validateCompleteProfile } from '../utils/accessValidation';
import { resolveAccessibleRoute } from '../utils/routeGuard';
import {
  calculateWarrantyPoints,
  findActivatedSerial,
  getDuplicateSerialError,
  isValidClientEmail,
  validateActivationKm,
} from '../utils/warrantyRules';

const ALL_ROLES: UserRole[] = [
  'dependiente',
  'subdistribuidor',
  'distribuidor',
  'mayorista',
  'detallista',
];

describe('End-to-end regression across all 5 roles', () => {
  it('validates login credentials (cedula/RUC) and step 2 mandatory consents', () => {
    expect(isValidCedulaOrRuc('0999001122')).toBe(true);
    expect(isValidCedulaOrRuc('1790012345001')).toBe(true);
    expect(isValidCedulaOrRuc('12345')).toBe(false);

    expect(
      validateCompleteProfile({
        phone: '0991234567',
        email: 'test@ejemplo.ec',
        birthDate: '1990-01-15',
        newPassword: 'Password2026',
        acceptTerms: true,
        acceptCommunications: true,
        acceptDataTreatment: true,
      })
    ).toBeNull();
  });

  it('enforces warranty rules and role-based points across all 5 roles', () => {
    const duplicate = findActivatedSerial(INITIAL_WARRANTIES, INITIAL_WARRANTIES[0].serial);
    expect(duplicate).toBeDefined();
    expect(getDuplicateSerialError(duplicate!)).toContain('Esta batería ya fue activada el ');
    expect(isValidClientEmail('cliente@ejemplo.ec')).toBe(true);
    expect(validateActivationKm(50000, 42000)).toBeNull();
    expect(validateActivationKm(100, 42000)).not.toBeNull();

    for (const role of ALL_ROLES) {
      const calc = calculateWarrantyPoints(role, 'AGM', INITIAL_ACCELERATORS);
      if (isPersonalPointsRole(role)) {
        expect(calc.earnsPoints).toBe(true);
        expect(calc.points).toBe(120);
      } else {
        expect(calc.earnsPoints).toBe(false);
        expect(calc.points).toBe(0);
      }
    }
  });

  it('verifies module permissions, URL guards, and 5-slot bottom nav for all 5 roles', () => {
    for (const role of ALL_ROLES) {
      const slots = getBottomNavSlots(role);
      expect(slots).toHaveLength(5);
      expect(slots[4]).toBe('mas');

      for (const mod of MODULES_CONFIG) {
        const expected = mod.roles.includes(role);
        expect(canAccessRoute(role, mod.route)).toBe(expected);
        const resolved = resolveAccessibleRoute(role, mod.route);
        expect(resolved.redirected).toBe(!expected);
      }
    }
  });

  it('verifies catalog fuzzy search and points filter', () => {
    expect(catalogService.filter({ query: 'cafetra' }).length).toBeGreaterThan(0);
    const items = catalogService.filter({ onlyAffordable: true, availablePoints: 650 });
    expect(items.every((p) => p.points <= 650)).toBe(true);
  });
});
