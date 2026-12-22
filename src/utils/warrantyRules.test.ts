import { describe, expect, it } from 'vitest';
import { INITIAL_ACCELERATORS, INITIAL_WARRANTIES } from '../data/seedData';
import {
  calculateWarrantyPoints,
  findActivatedSerial,
  getDuplicateSerialError,
  getLastKnownKmForPlate,
  isValidClientEmail,
  validateActivationKm,
  validateManualVehicle,
} from './warrantyRules';

describe('warrantyRules (G1-G5)', () => {
  it('G1: detects already activated serial and formats dd/mm/aaaa rejection message', () => {
    const existing = INITIAL_WARRANTIES[0];
    const found = findActivatedSerial(INITIAL_WARRANTIES, existing.serial.toLowerCase());
    expect(found).toBeDefined();
    expect(getDuplicateSerialError(found!)).toMatch(
      /^Esta batería ya fue activada el \d{2}\/\d{2}\/\d{4}$/
    );
    expect(findActivatedSerial(INITIAL_WARRANTIES, 'BE-NEW-999999')).toBeUndefined();
  });

  it('G2: awards 0 points to distribuidor and mayorista, and applies 2x AGM to personal roles', () => {
    expect(calculateWarrantyPoints('distribuidor', 'AGM', INITIAL_ACCELERATORS)).toEqual({
      points: 0,
      multiplier: 1,
      earnsPoints: false,
    });
    expect(calculateWarrantyPoints('mayorista', 'AGM', INITIAL_ACCELERATORS)).toEqual({
      points: 0,
      multiplier: 1,
      earnsPoints: false,
    });
    expect(calculateWarrantyPoints('dependiente', 'AGM', INITIAL_ACCELERATORS)).toEqual({
      points: 120,
      multiplier: 2,
      earnsPoints: true,
    });
    expect(calculateWarrantyPoints('subdistribuidor', 'HP', INITIAL_ACCELERATORS)).toEqual({
      points: 20,
      multiplier: 1,
      earnsPoints: true,
    });
    expect(calculateWarrantyPoints('detallista', 'AGM', INITIAL_ACCELERATORS)).toEqual({
      points: 120,
      multiplier: 2,
      earnsPoints: true,
    });
  });

  it('G3: validates manual vehicle and final client fields for unknown plates', () => {
    const valid = {
      brand: 'Toyota',
      model: 'Corolla',
      year: '2022',
      clientName: 'Carlos Mendez',
      clientPhone: '0991234567',
    };
    expect(validateManualVehicle(valid)).toBeNull();
    expect(validateManualVehicle({ ...valid, brand: '' })).not.toBeNull();
    expect(validateManualVehicle({ ...valid, year: '1970' })).not.toBeNull();
    expect(validateManualVehicle({ ...valid, clientPhone: '0812345678' })).not.toBeNull();
  });

  it('G4: validates mandatory client email format', () => {
    expect(isValidClientEmail('cliente@ejemplo.ec')).toBe(true);
    expect(isValidClientEmail('')).toBe(false);
    expect(isValidClientEmail('correo-invalido')).toBe(false);
  });

  it('G5: enforces positive integer mileage not lower than last known record', () => {
    const plate = INITIAL_WARRANTIES[0].plate;
    const lastKm = getLastKnownKmForPlate(plate, INITIAL_WARRANTIES, 0);
    expect(lastKm).toBeGreaterThan(0);
    expect(validateActivationKm(100, lastKm)).not.toBeNull();
    expect(validateActivationKm(0, 0)).not.toBeNull();
    expect(validateActivationKm('42500.5', 42000)).not.toBeNull();
    expect(validateActivationKm(lastKm, lastKm)).toBeNull();
    expect(validateActivationKm(lastKm + 250, lastKm)).toBeNull();
  });
});
