import { describe, expect, it } from 'vitest';
import {
  isValidCedulaOrRuc,
  isValidOptionalPassword,
  validateCompleteProfile,
} from './accessValidation';

describe('accessValidation', () => {
  it('accepts 10-digit cedula and 13-digit RUC and rejects other formats', () => {
    expect(isValidCedulaOrRuc('0999001122')).toBe(true);
    expect(isValidCedulaOrRuc('1790012345001')).toBe(true);
    expect(isValidCedulaOrRuc('123456789')).toBe(false);
    expect(isValidCedulaOrRuc('123456789012')).toBe(false);
    expect(isValidCedulaOrRuc('179001234500A')).toBe(false);
  });

  it('allows empty optional password and validates format when provided', () => {
    expect(isValidOptionalPassword('')).toBe(true);
    expect(isValidOptionalPassword('Energia26')).toBe(true);
    expect(isValidOptionalPassword('short1')).toBe(false);
    expect(isValidOptionalPassword('sololetras')).toBe(false);
    expect(isValidOptionalPassword('12345678')).toBe(false);
  });

  it('blocks profile completion unless all three checkboxes are checked', () => {
    const base = {
      phone: '0991234567',
      email: 'usuario@ejemplo.ec',
      birthDate: '1995-05-10',
      newPassword: '',
      acceptTerms: true,
      acceptCommunications: true,
      acceptDataTreatment: true,
    };

    expect(validateCompleteProfile(base)).toBeNull();
    expect(validateCompleteProfile({ ...base, acceptTerms: false })).not.toBeNull();
    expect(validateCompleteProfile({ ...base, acceptCommunications: false })).not.toBeNull();
    expect(validateCompleteProfile({ ...base, acceptDataTreatment: false })).not.toBeNull();
    expect(validateCompleteProfile({ ...base, newPassword: 'abc' })).not.toBeNull();
    expect(validateCompleteProfile({ ...base, newPassword: 'Clave2026' })).toBeNull();
  });
});
