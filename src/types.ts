export type UserRole =
  | 'dependiente'
  | 'subdistribuidor'
  | 'distribuidor'
  | 'mayorista'
  | 'detallista';

export type AccessStep =
  | 'login'
  | 'primer-ingreso'
  | 'completar-datos'
  | 'cuenta-eliminada';

export type AppRoute =
  | 'inicio'
  | 'activar'
  | 'mantenimiento'
  | 'catalogo'
  | 'canjes'
  | 'puntos'
  | 'aceleradores'
  | 'capacitaciones'
  | 'resumen'
  | 'equipo'
  | 'tablero'
  | 'garantias'
  | 'club'
  | 'beneficios'
  | 'viajes'
  | 'clientes'
  | 'comunicaciones'
  | 'perfil'
  | 'terminos';

export type BatteryType = 'FE' | 'HP' | 'HD' | 'SHD' | 'MP' | 'MHD' | 'EFB' | 'AGM';

export interface BatterySpec {
  type: BatteryType;
  label: string;
  basePoints: number;
  warrantyMonths: number;
  warrantyKm: number;
  voltage: string;
  application: string;
}

export interface LoyaltyCategory {
  id: string;
  name: string;
  minPoints: number;
  maxPoints: number | null;
  benefitNote: string;
}

export interface UserAddress {
  id: string;
  label: string;
  street: string;
  city: string;
  province: string;
  reference: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  role: UserRole;
  cedula: string;
  fullName: string;
  initials: string;
  distributor: string;
  store: string;
  city: string;
  phone: string;
  email: string;
  birthDate: string;
  photoTone: 'rojo' | 'amarillo' | 'gris';
  acceptedRules: boolean;
  acceptedLopdp: boolean;
  profileCompleted: boolean;
  addresses: UserAddress[];
  inviteCode?: string;
}

export interface MaintenanceEntry {
  id: string;
  date: string;
  km: number;
  voltage: string;
  notes: string;
  technician: string;
}

export interface WarrantyCheckItem {
  id: string;
  label: string;
  disqualifies: boolean;
  hint: string;
}

export interface WarrantyRecognitionResult {
  date: string;
  kmAtCheck: number;
  status: 'aceptada' | 'rechazada' | 'comercial';
  coveragePct: number;
  clientPct: number;
  reason: string;
  checkedIds: string[];
}

export interface WarrantyRecord {
  id: string;
  serial: string;
  batteryType: BatteryType;
  batteryModel: string;
  plate: string;
  vehicle: string;
  vehicleYear: number;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  status?: 'Registrada';
  activationDate: string;
  activationKm: number;
  warrantyMonths: number;
  warrantyKm: number;
  pointsAwarded: number;
  multiplierApplied: number;
  branch: string;
  registeredBy: string;
  maintenances: MaintenanceEntry[];
  recognition?: WarrantyRecognitionResult;
}

export type CatalogCategory =
  | 'Hogar'
  | 'Cocina'
  | 'Tecnología'
  | 'Cuidado personal'
  | 'Tarjetas';

export interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: CatalogCategory;
  subcategory: string;
  points: number;
  stock: number;
  isNew?: boolean;
  isTopRedeemed?: boolean;
  description: string;
  features: string[];
  accentIcon: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus = 'Recibido' | 'En preparación' | 'En camino' | 'Entregado';

export interface RedemptionSurvey {
  easeRating: number;
  catalogRating: number;
  comment: string;
  submittedAt: string;
}

export interface RedemptionOrder {
  id: string;
  orderNumber: string;
  date: string;
  estimatedBusinessDays: number;
  status: OrderStatus;
  totalPoints: number;
  items: {
    productId: string;
    name: string;
    brand: string;
    quantity: number;
    pointsEach: number;
  }[];
  addressLabel: string;
  addressText: string;
  thirdParty?: {
    name: string;
    cedula: string;
    phone: string;
  };
  trackingCode?: string;
  trackingUrl?: string;
  refunded?: boolean;
  survey?: RedemptionSurvey;
}

export interface PointMovement {
  id: string;
  date: string;
  type: 'earn' | 'redeem' | 'bonus';
  description: string;
  reference: string;
  points: number;
}

export interface Accelerator {
  id: string;
  title: string;
  batteryType?: BatteryType;
  condition: string;
  multiplier: number;
  validity: string;
  active: boolean;
}

export interface ExamQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface TrainingModule {
  id: string;
  month: string;
  title: string;
  duration: string;
  summary: string;
  keyPoints: string[];
  questions: ExamQuestion[];
}

export interface TrainingProgress {
  moduleId: string;
  videoWatched: boolean;
  attempts: number;
  bestScore: number | null;
  passed: boolean;
  completedAt?: string;
}

export interface BusinessLevel {
  id: 'bronce' | 'plata' | 'oro' | 'diamante';
  name: string;
  minUnits: number;
  minRegistrationPct: number;
  benefitsCatalogPct: number;
}

export interface BusinessBranch {
  id: string;
  name: string;
  city: string;
  purchasedUnits: number;
  registeredUnits: number;
  monthlyRegistered: number;
  activeStaff: number;
}

export interface BusinessStaffMember {
  id: string;
  name: string;
  branch: string;
  roleTitle: string;
  activationsMonth: number;
  maintenancesMonth: number;
  status: 'Activo' | 'Pendiente' | 'Inactivo';
}

export interface MonthlyMetricPoint {
  month: string;
  purchased: number;
  registered: number;
}

export type BenefitCategory = 'Branding local' | 'Pauta digital' | 'Material POP';
export type BenefitRequestStatus =
  | 'Enviada'
  | 'En evaluación'
  | 'Aprobada'
  | 'Entregada'
  | 'Rechazada';

export type TripApplicationStatus = 'Postulada' | 'En revisión' | 'Confirmada';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  category: 'bienvenida' | 'puntos' | 'pedido';
  read: boolean;
}

export interface BenefitItem {
  id: string;
  category: BenefitCategory;
  name: string;
  description: string;
  minLevel: BusinessLevel['id'];
  deliveryEstimate: string;
}

export interface BenefitRequest {
  id: string;
  benefitId: string;
  benefitName: string;
  category: BenefitCategory;
  date: string;
  branch: string;
  notes: string;
  status: BenefitRequestStatus;
}

export interface TravelDestination {
  id: string;
  name: string;
  region: string;
  unitsOverTarget: number;
  totalSlots: number;
  remainingSlots: number;
  season: string;
  requirements: string[];
  includes: string[];
}

export interface ClientPlateAlert {
  id: string;
  plate: string;
  vehicle: string;
  ownerName: string;
  batteryModel: string;
  activationDate: string;
  nextServiceDate: string;
  status: 'Mantenimiento vencido' | 'Reposición sugerida' | 'Al día';
  kmLast: number;
}

export interface CommunicationItem {
  id: string;
  title: string;
  date: string;
  category: 'Programa' | 'Producto' | 'Campaña';
  summary: string;
  body: string;
  read: boolean;
}

export interface TourStep {
  id: string;
  title: string;
  body: string;
  route: AppRoute;
  target: string;
  requiresSidebar?: boolean;
  subView?: 'scanner' | 'activation' | 'orders' | 'catalog-home';
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}

export interface BusinessSnapshot {
  annualPurchasedUnits: number;
  annualRegisteredUnits: number;
  monthlyRegisteredUnits: number;
  activeDependientes: number;
  branches: BusinessBranch[];
  staff: BusinessStaffMember[];
  monthlySeries: MonthlyMetricPoint[];
  benefitRequests: BenefitRequest[];
  appliedTripIds: string[];
  tripStatuses?: Record<string, TripApplicationStatus>;
  clientAlerts: ClientPlateAlert[];
  communications: CommunicationItem[];
}

export interface VehicleLookup {
  plate: string;
  vehicle: string;
  vehicleYear: number;
  clientName: string;
  clientPhone: string;
  lastKm: number;
}

export interface QrBatterySample {
  serial: string;
  batteryType: BatteryType;
  batteryModel: string;
  lot: string;
}
