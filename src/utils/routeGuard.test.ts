import { describe, expect, it } from 'vitest';
import {
  hasUnknownModuleInUrl,
  parseRouteFromUrl,
  resolveAccessibleRoute,
} from './routeGuard';

describe('routeGuard', () => {
  it('parses valid module routes from hash or pathname', () => {
    expect(parseRouteFromUrl('/', '#/tablero')).toBe('tablero');
    expect(parseRouteFromUrl('/tablero', '')).toBe('tablero');
    expect(parseRouteFromUrl('/registro-subdistribuidor', '')).toBeNull();
    expect(hasUnknownModuleInUrl('/registro-subdistribuidor', '')).toBe(true);
  });

  it('redirects dependiente attempting to open tablero via URL', () => {
    const result = resolveAccessibleRoute('dependiente', 'tablero');
    expect(result.route).toBe('inicio');
    expect(result.redirected).toBe(true);
  });

  it('allows distribuidor and mayorista to open tablero and equipo via URL', () => {
    expect(resolveAccessibleRoute('distribuidor', 'tablero')).toEqual({
      route: 'tablero',
      redirected: false,
    });
    expect(resolveAccessibleRoute('mayorista', 'equipo')).toEqual({
      route: 'equipo',
      redirected: false,
    });
    expect(resolveAccessibleRoute('mayorista', 'clientes')).toEqual({
      route: 'resumen',
      redirected: true,
    });
  });
});
