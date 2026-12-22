import type { UserRole } from '../types';

export const WHATSAPP_SUPPORT_CONFIG = {
  phoneDisplay: '+593 99 000 0800',
  phoneRaw: '593990000800',
  schedule: 'Lunes a viernes · 08:30 a 18:00 (ECT)',
  deskLabel: 'Mesa de ayuda del Club de la Energía',
} as const;

export const ROLE_SEGMENT_LABEL: Record<UserRole, string> = {
  dependiente: 'Fuerza de ventas',
  subdistribuidor: 'Fuerza de ventas',
  distribuidor: 'Clientes',
  mayorista: 'Clientes',
  detallista: 'Clientes',
};
