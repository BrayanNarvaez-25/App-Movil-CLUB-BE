import { describe, expect, it } from 'vitest';
import { MODULES_CONFIG } from './modulesConfig';
import { canAccessRoute, getBottomNavSlots } from '../data/permissions';

describe('modulesConfig and permissions matrix (N1, N2, N8)', () => {
  it('defines exactly 19 fixed module IDs', () => {
    expect(MODULES_CONFIG).toHaveLength(19);
  });

  it('matches exact role matrix for mayorista, detallista, and distribuidor', () => {
    expect(canAccessRoute('mayorista', 'equipo')).toBe(true);
    expect(canAccessRoute('mayorista', 'viajes')).toBe(true);
    expect(canAccessRoute('mayorista', 'comunicaciones')).toBe(true);
    expect(canAccessRoute('mayorista', 'clientes')).toBe(false);

    expect(canAccessRoute('detallista', 'comunicaciones')).toBe(true);
    expect(canAccessRoute('detallista', 'viajes')).toBe(true);
    expect(canAccessRoute('detallista', 'equipo')).toBe(false);
    expect(canAccessRoute('detallista', 'clientes')).toBe(false);

    expect(canAccessRoute('distribuidor', 'clientes')).toBe(true);
    expect(canAccessRoute('distribuidor', 'inicio')).toBe(false);
    expect(canAccessRoute('dependiente', 'mantenimiento')).toBe(true);
    expect(canAccessRoute('dependiente', 'canjes')).toBe(true);
    expect(canAccessRoute('dependiente', 'terminos')).toBe(true);
  });

  it('configures exact bottom navigation slots per role', () => {
    expect(getBottomNavSlots('dependiente')).toEqual([
      'inicio',
      'activar',
      'mantenimiento',
      'catalogo',
      'mas',
    ]);
    expect(getBottomNavSlots('subdistribuidor')).toEqual([
      'inicio',
      'activar',
      'mantenimiento',
      'catalogo',
      'mas',
    ]);
    expect(getBottomNavSlots('detallista')).toEqual([
      'inicio',
      'activar',
      'mantenimiento',
      'catalogo',
      'mas',
    ]);
    expect(getBottomNavSlots('distribuidor')).toEqual([
      'resumen',
      'clientes',
      'tablero',
      'garantias',
      'mas',
    ]);
    expect(getBottomNavSlots('mayorista')).toEqual([
      'resumen',
      'equipo',
      'tablero',
      'garantias',
      'mas',
    ]);
  });
});
