import { describe, expect, it } from 'vitest';
import {
  hasUnknownModuleInUrl,
  parseRouteFromUrl,
  resolveAccessibleRoute,
} from './routeGuard';

describe('routeGuard', () => {
  it('parses valid module routes from hash or pathname', () => {
    expect(parseRouteFromUrl('/', '#/negocio-tablero')).toBe('negocio-tablero');
    expect(parseRouteFromUrl('/negocio-tablero', '')).toBe('negocio-tablero');
    expect(parseRouteFromUrl('/registro-subdistribuidor', '')).toBeNull();
    expect(hasUnknownModuleInUrl('/registro-subdistribuidor', '')).toBe(true);
  });

  it('redirects dependiente attempting to open negocio-tablero via URL', () => {
    const result = resolveAccessibleRoute('dependiente', 'negocio-tablero');
    expect(result.route).toBe('inicio');
    expect(result.redirected).toBe(true);
  });

  it('allows distribuidor to open negocio-tablero via URL', () => {
    const result = resolveAccessibleRoute('distribuidor', 'negocio-tablero');
    expect(result.route).toBe('negocio-tablero');
    expect(result.redirected).toBe(false);
  });
});
