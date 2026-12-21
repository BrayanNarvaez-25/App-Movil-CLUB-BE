import type { AppRoute, UserRole } from '../types';

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortDesc: string;
  defaultRoute: AppRoute;
}

export const ROLE_META: Record<UserRole, RoleMeta> = {
  dependiente: {
    id: 'dependiente',
    label: 'Dependiente',
    shortDesc: 'Registra garantías, suma puntos, canjea y se capacita.',
    defaultRoute: 'inicio',
  },
  subdistribuidor: {
    id: 'subdistribuidor',
    label: 'Subdistribuidor',
    shortDesc: 'Acceso personal a puntos, garantías, canjes y capacitaciones.',
    defaultRoute: 'inicio',
  },
  distribuidor: {
    id: 'distribuidor',
    label: 'Distribuidor',
    shortDesc: 'Gestión integral de red, equipo, clientes, viajes y Club.',
    defaultRoute: 'negocio-resumen',
  },
  mayorista: {
    id: 'mayorista',
    label: 'Mayorista',
    shortDesc: 'Tablero, garantías, niveles, metas y beneficios del Club.',
    defaultRoute: 'negocio-resumen',
  },
  detallista: {
    id: 'detallista',
    label: 'Detallista',
    shortDesc: 'Módulos de dependiente más resumen, tablero, Club y viajes.',
    defaultRoute: 'inicio',
  },
};

export interface NavItemConfig {
  route: AppRoute;
  label: string;
  shortLabel: string;
  group: 'principal' | 'recompensas' | 'negocio' | 'cuenta';
  icon:
    | 'Home'
    | 'QrCode'
    | 'ShoppingBag'
    | 'Award'
    | 'GraduationCap'
    | 'Zap'
    | 'LayoutDashboard'
    | 'BarChart3'
    | 'ShieldCheck'
    | 'Trophy'
    | 'Gift'
    | 'Users'
    | 'Car'
    | 'Plane'
    | 'Bell'
    | 'User';
  roles: UserRole[];
}

export const GROUP_LABELS: Record<NavItemConfig['group'], string> = {
  principal: 'Operación',
  recompensas: 'Recompensas',
  negocio: 'Negocio',
  cuenta: 'Cuenta',
};

/**
 * Matriz exacta de permisos según la Sección 6 de la especificación.
 */
export const NAV_ITEMS: NavItemConfig[] = [
  {
    route: 'inicio',
    label: 'Inicio',
    shortLabel: 'Inicio',
    group: 'principal',
    icon: 'Home',
    roles: ['dependiente', 'subdistribuidor', 'detallista'],
  },
  {
    route: 'garantias',
    label: 'Garantías y QR',
    shortLabel: 'Registrar',
    group: 'principal',
    icon: 'QrCode',
    roles: ['dependiente', 'subdistribuidor', 'distribuidor', 'mayorista', 'detallista'],
  },
  {
    route: 'catalogo',
    label: 'Catálogo y canjes',
    shortLabel: 'Catálogo',
    group: 'recompensas',
    icon: 'ShoppingBag',
    roles: ['dependiente', 'subdistribuidor', 'detallista'],
  },
  {
    route: 'puntos',
    label: 'Mis puntos',
    shortLabel: 'Puntos',
    group: 'recompensas',
    icon: 'Award',
    roles: ['dependiente', 'subdistribuidor', 'detallista'],
  },
  {
    route: 'aceleradores',
    label: 'Aceleradores',
    shortLabel: 'Acelerador',
    group: 'recompensas',
    icon: 'Zap',
    roles: ['dependiente', 'subdistribuidor', 'detallista'],
  },
  {
    route: 'capacitaciones',
    label: 'Capacitaciones',
    shortLabel: 'Cursos',
    group: 'recompensas',
    icon: 'GraduationCap',
    roles: ['dependiente', 'subdistribuidor', 'detallista'],
  },
  {
    route: 'negocio-resumen',
    label: 'Resumen negocio',
    shortLabel: 'Resumen',
    group: 'negocio',
    icon: 'LayoutDashboard',
    roles: ['distribuidor', 'mayorista', 'detallista'],
  },
  {
    route: 'negocio-tablero',
    label: 'Tablero',
    shortLabel: 'Tablero',
    group: 'negocio',
    icon: 'BarChart3',
    roles: ['distribuidor', 'mayorista', 'detallista'],
  },
  {
    route: 'negocio-garantias',
    label: 'Garantías (lectura)',
    shortLabel: 'Registro',
    group: 'negocio',
    icon: 'ShieldCheck',
    roles: ['distribuidor', 'mayorista', 'detallista'],
  },
  {
    route: 'negocio-club',
    label: 'Club: niveles y metas',
    shortLabel: 'Club',
    group: 'negocio',
    icon: 'Trophy',
    roles: ['distribuidor', 'mayorista', 'detallista'],
  },
  {
    route: 'negocio-beneficios',
    label: 'Beneficios',
    shortLabel: 'Beneficios',
    group: 'negocio',
    icon: 'Gift',
    roles: ['distribuidor', 'mayorista', 'detallista'],
  },
  {
    route: 'negocio-equipo',
    label: 'Mi equipo',
    shortLabel: 'Equipo',
    group: 'negocio',
    icon: 'Users',
    roles: ['distribuidor'],
  },
  {
    route: 'negocio-clientes',
    label: 'Mis clientes',
    shortLabel: 'Clientes',
    group: 'negocio',
    icon: 'Car',
    roles: ['distribuidor'],
  },
  {
    route: 'negocio-viajes',
    label: 'Viajes',
    shortLabel: 'Viajes',
    group: 'negocio',
    icon: 'Plane',
    roles: ['distribuidor', 'detallista'],
  },
  {
    route: 'negocio-comunicaciones',
    label: 'Comunicaciones',
    shortLabel: 'Avisos',
    group: 'negocio',
    icon: 'Bell',
    roles: ['distribuidor'],
  },
  {
    route: 'perfil',
    label: 'Mi perfil y legales',
    shortLabel: 'Perfil',
    group: 'cuenta',
    icon: 'User',
    roles: ['dependiente', 'subdistribuidor', 'distribuidor', 'mayorista', 'detallista'],
  },
];

export function getNavForRole(role: UserRole): NavItemConfig[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function canAccessRoute(role: UserRole, route: AppRoute): boolean {
  return NAV_ITEMS.some((item) => item.route === route && item.roles.includes(role));
}

/**
 * 5 accesos para la barra inferior móvil (<1024px) con "Registrar" en el centro.
 */
export function getBottomNavRoutes(role: UserRole): AppRoute[] {
  if (role === 'dependiente' || role === 'subdistribuidor') {
    return ['inicio', 'catalogo', 'garantias', 'puntos', 'perfil'];
  }
  if (role === 'distribuidor') {
    return ['negocio-resumen', 'negocio-tablero', 'garantias', 'negocio-club', 'perfil'];
  }
  if (role === 'mayorista') {
    return ['negocio-resumen', 'negocio-tablero', 'garantias', 'negocio-beneficios', 'perfil'];
  }
  // detallista: combina puntos + negocio
  return ['inicio', 'catalogo', 'garantias', 'negocio-resumen', 'perfil'];
}

export function isPersonalPointsRole(role: UserRole): boolean {
  return role === 'dependiente' || role === 'subdistribuidor' || role === 'detallista';
}

export function isBusinessRole(role: UserRole): boolean {
  return role === 'distribuidor' || role === 'mayorista' || role === 'detallista';
}
