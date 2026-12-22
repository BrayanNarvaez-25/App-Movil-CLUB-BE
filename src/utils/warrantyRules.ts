import { isPersonalPointsRole } from '../data/permissions';
import { BATTERY_SPECS } from '../data/seedData';
import type { Accelerator, BatteryType, UserRole, WarrantyRecord } from '../types';

export function formatDateDdMmYyyy(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${day}/${month}/${year}`;
}

export function findActivatedSerial(
  warranties: WarrantyRecord[],
  serial: string
): WarrantyRecord | undefined {
  const clean = serial.trim().toUpperCase();
  return warranties.find((w) => w.serial.trim().toUpperCase() === clean);
}

export function getDuplicateSerialError(existing: WarrantyRecord): string {
  return `Esta batería ya fue activada el ${formatDateDdMmYyyy(existing.activationDate)}`;
}

export function calculateWarrantyPoints(
  role: UserRole,
  batteryType: BatteryType,
  accelerators: Accelerator[]
): { points: number; multiplier: number; earnsPoints: boolean } {
  if (!isPersonalPointsRole(role)) {
    return { points: 0, multiplier: 1, earnsPoints: false };
  }
  const spec = BATTERY_SPECS.find((s) => s.type === batteryType) ?? BATTERY_SPECS[0];
  const activeAcc = accelerators.find((a) => a.active && a.batteryType === batteryType);
  const multiplier = activeAcc ? activeAcc.multiplier : 1;
  return {
    points: Math.round(spec.basePoints * multiplier),
    multiplier,
    earnsPoints: true,
  };
}

export function isValidClientEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function getLastKnownKmForPlate(
  plate: string,
  warranties: WarrantyRecord[],
  directoryKm = 0
): number {
  const clean = plate.trim().toUpperCase();
  let maxKm = Math.max(0, directoryKm);
  for (const w of warranties) {
    if (w.plate.trim().toUpperCase() !== clean) continue;
    maxKm = Math.max(maxKm, w.activationKm);
    for (const m of w.maintenances) {
      maxKm = Math.max(maxKm, m.km);
    }
  }
  return maxKm;
}

export function validateActivationKm(kmRaw: string | number, lastKnownKm: number): string | null {
  const rawStr = String(kmRaw).trim();
  if (!/^\d+$/.test(rawStr)) {
    return 'Ingresa un kilometraje entero positivo.';
  }
  const kmNum = Number(rawStr);
  if (!Number.isInteger(kmNum) || kmNum <= 0) {
    return 'Ingresa un kilometraje entero positivo.';
  }
  if (lastKnownKm > 0 && kmNum < lastKnownKm) {
    return `El kilometraje no puede ser menor al último registro (${lastKnownKm.toLocaleString('es-EC')} km).`;
  }
  return null;
}

export interface ManualVehicleInput {
  brand: string;
  model: string;
  year: string;
  clientName: string;
  clientPhone: string;
}

export function validateManualVehicle(input: ManualVehicleInput): string | null {
  if (input.brand.trim().length < 2) {
    return 'Ingresa la marca del vehículo.';
  }
  if (input.model.trim().length < 2) {
    return 'Ingresa el modelo del vehículo.';
  }
  const yearNum = Number(input.year);
  if (!Number.isInteger(yearNum) || yearNum < 1980 || yearNum > 2027) {
    return 'Ingresa un año de vehículo válido (1980–2027).';
  }
  if (input.clientName.trim().length < 3) {
    return 'Ingresa el nombre del cliente final.';
  }
  if (!/^09\d{8}$/.test(input.clientPhone.trim())) {
    return 'El celular del cliente debe tener 10 dígitos e iniciar en 09.';
  }
  return null;
}
