import { NAV_ITEMS, ROLE_META, canAccessRoute } from '../data/permissions';
import type { AppRoute, UserRole } from '../types';

const VALID_ROUTES = new Set<string>(NAV_ITEMS.map((item) => item.route));

function normalizeSegment(raw: string): string {
  return raw.replace(/^#?\/?/, '').split(/[?#]/)[0].trim().toLowerCase();
}

export function parseRouteFromUrl(pathname: string, hash: string): AppRoute | null {
  const hashSegment = normalizeSegment(hash);
  if (hashSegment && VALID_ROUTES.has(hashSegment)) {
    return hashSegment as AppRoute;
  }

  const pathSegment = normalizeSegment(pathname);
  if (pathSegment && VALID_ROUTES.has(pathSegment)) {
    return pathSegment as AppRoute;
  }

  return null;
}

export function hasUnknownModuleInUrl(pathname: string, hash: string): boolean {
  const hashSegment = normalizeSegment(hash);
  if (hashSegment && !VALID_ROUTES.has(hashSegment)) {
    return true;
  }

  const pathSegment = normalizeSegment(pathname);
  if (pathSegment && !VALID_ROUTES.has(pathSegment)) {
    return true;
  }

  return false;
}

export function resolveAccessibleRoute(
  role: UserRole,
  requested: AppRoute | null
): { route: AppRoute; redirected: boolean } {
  const fallback = ROLE_META[role].defaultRoute;
  if (!requested) {
    return { route: fallback, redirected: false };
  }
  if (canAccessRoute(role, requested)) {
    return { route: requested, redirected: false };
  }
  return { route: fallback, redirected: true };
}
