import {
  BOTTOM_NAV_CONFIG,
  GROUP_LABELS,
  MODULES_CONFIG,
  ROLE_META,
  type BottomNavSlot,
  type ModuleConfig,
  type RoleMeta,
} from '../config/modulesConfig';
import type { AppRoute, UserRole } from '../types';

export { GROUP_LABELS, MODULES_CONFIG as NAV_ITEMS, ROLE_META };
export type { BottomNavSlot, ModuleConfig as NavItemConfig, RoleMeta };

export function getNavForRole(role: UserRole): ModuleConfig[] {
  return MODULES_CONFIG.filter((item) => item.roles.includes(role));
}

export function canAccessRoute(role: UserRole, route: AppRoute): boolean {
  return MODULES_CONFIG.some((item) => item.route === route && item.roles.includes(role));
}

export function getBottomNavSlots(role: UserRole): BottomNavSlot[] {
  return BOTTOM_NAV_CONFIG[role];
}

export function isPersonalPointsRole(role: UserRole): boolean {
  return role === 'dependiente' || role === 'subdistribuidor' || role === 'detallista';
}

export function isBusinessRole(role: UserRole): boolean {
  return role === 'distribuidor' || role === 'mayorista' || role === 'detallista';
}
