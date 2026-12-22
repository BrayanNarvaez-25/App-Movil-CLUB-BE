import type { AppRoute, UserRole } from '../types';

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortDesc: string;
  defaultRoute: AppRoute;
}

export type NavGroup = 'principal' | 'recompensas' | 'negocio' | 'cuenta';

export type NavIconName =
  | 'Home'
  | 'QrCode'
  | 'Wrench'
  | 'ShoppingBag'
  | 'PackageCheck'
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
  | 'User'
  | 'FileText';

export interface ModuleConfig {
  route: AppRoute;
  label: string;
  shortLabel: string;
  group: NavGroup;
  icon: NavIconName;
  roles: UserRole[];
}

export type BottomNavSlot = AppRoute | 'mas';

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
    defaultRoute: 'resumen',
  },
  mayorista: {
    id: 'mayorista',
    label: 'Mayorista',
    shortDesc: 'Tablero, equipo, garantías, niveles, viajes y comunicaciones.',
    defaultRoute: 'resumen',
  },
  detallista: {
    id: 'detallista',
    label: 'Detallista',
    shortDesc: 'Módulos de dependiente más resumen, tablero, Club, viajes y avisos.',
    defaultRoute: 'inicio',
  },
};

export const GROUP_LABELS: Record<NavGroup, string> = {
  principal: 'Operación',
  recompensas: 'Recompensas',
  negocio: 'Mi negocio',
  cuenta: 'Cuenta',
};

const ALL_ROLES: UserRole[] = [
  'dependiente',
  'subdistribuidor',
  'distribuidor',
  'mayorista',
  'detallista',
];
const PERSONAL_ROLES: UserRole[] = ['dependiente', 'subdistribuidor', 'detallista'];
const BUSINESS_ROLES: UserRole[] = ['distribuidor', 'mayorista', 'detallista'];

export const MODULES_CONFIG: ModuleConfig[] = [
  { route: 'inicio', label: 'Inicio', shortLabel: 'Inicio', group: 'principal', icon: 'Home', roles: PERSONAL_ROLES },
  { route: 'activar', label: 'Registrar garantía', shortLabel: 'Activar', group: 'principal', icon: 'QrCode', roles: ALL_ROLES },
  { route: 'mantenimiento', label: 'Mantenimiento y reconocimiento', shortLabel: 'Mantenimiento', group: 'principal', icon: 'Wrench', roles: ALL_ROLES },
  { route: 'catalogo', label: 'Catálogo y canjes', shortLabel: 'Catálogo', group: 'recompensas', icon: 'ShoppingBag', roles: PERSONAL_ROLES },
  { route: 'canjes', label: 'Mis canjes', shortLabel: 'Canjes', group: 'recompensas', icon: 'PackageCheck', roles: PERSONAL_ROLES },
  { route: 'puntos', label: 'Mis puntos y categorías', shortLabel: 'Puntos', group: 'recompensas', icon: 'Award', roles: PERSONAL_ROLES },
  { route: 'aceleradores', label: 'Aceleradores', shortLabel: 'Acelerador', group: 'recompensas', icon: 'Zap', roles: PERSONAL_ROLES },
  { route: 'capacitaciones', label: 'Capacitaciones', shortLabel: 'Cursos', group: 'recompensas', icon: 'GraduationCap', roles: PERSONAL_ROLES },
  { route: 'resumen', label: 'Resumen del negocio', shortLabel: 'Resumen', group: 'negocio', icon: 'LayoutDashboard', roles: BUSINESS_ROLES },
  { route: 'equipo', label: 'Mi equipo', shortLabel: 'Equipo', group: 'negocio', icon: 'Users', roles: ['distribuidor', 'mayorista'] },
  { route: 'tablero', label: 'Tablero de registro', shortLabel: 'Tablero', group: 'negocio', icon: 'BarChart3', roles: BUSINESS_ROLES },
  { route: 'garantias', label: 'Garantías (solo lectura)', shortLabel: 'Garantías', group: 'negocio', icon: 'ShieldCheck', roles: BUSINESS_ROLES },
  { route: 'club', label: 'Club de la Energía', shortLabel: 'Club', group: 'negocio', icon: 'Trophy', roles: BUSINESS_ROLES },
  { route: 'beneficios', label: 'Beneficios', shortLabel: 'Beneficios', group: 'negocio', icon: 'Gift', roles: BUSINESS_ROLES },
  { route: 'viajes', label: 'Viajes', shortLabel: 'Viajes', group: 'negocio', icon: 'Plane', roles: BUSINESS_ROLES },
  { route: 'clientes', label: 'Mis clientes', shortLabel: 'Clientes', group: 'negocio', icon: 'Car', roles: ['distribuidor'] },
  { route: 'comunicaciones', label: 'Comunicaciones', shortLabel: 'Avisos', group: 'negocio', icon: 'Bell', roles: BUSINESS_ROLES },
  { route: 'perfil', label: 'Mi perfil', shortLabel: 'Perfil', group: 'cuenta', icon: 'User', roles: ALL_ROLES },
  { route: 'terminos', label: 'Términos, LOPDP y FAQ', shortLabel: 'Legales', group: 'cuenta', icon: 'FileText', roles: ALL_ROLES },
];

export const BOTTOM_NAV_CONFIG: Record<UserRole, BottomNavSlot[]> = {
  dependiente: ['inicio', 'activar', 'mantenimiento', 'catalogo', 'mas'],
  subdistribuidor: ['inicio', 'activar', 'mantenimiento', 'catalogo', 'mas'],
  detallista: ['inicio', 'activar', 'mantenimiento', 'catalogo', 'mas'],
  distribuidor: ['resumen', 'clientes', 'tablero', 'garantias', 'mas'],
  mayorista: ['resumen', 'equipo', 'tablero', 'garantias', 'mas'],
};
