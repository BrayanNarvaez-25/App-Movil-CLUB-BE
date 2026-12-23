import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BATTERY_SPECS,
  INITIAL_ACCELERATORS,
  INITIAL_BUSINESS,
  INITIAL_MOVEMENTS,
  INITIAL_ORDERS,
  INITIAL_WARRANTIES,
  PROFILE_PRESETS,
  getCategoryForPoints,
} from '../data/seedData';
import { ROLE_META, canAccessRoute } from '../data/permissions';
import { catalogService } from '../data/catalogService';
import {
  hasUnknownModuleInUrl,
  parseRouteFromUrl,
  resolveAccessibleRoute,
} from '../utils/routeGuard';
import {
  calculateWarrantyPoints,
  findActivatedSerial,
  getDuplicateSerialError,
} from '../utils/warrantyRules';
import type {
  AccessStep,
  Accelerator,
  AppNotification,
  AppRoute,
  BatteryType,
  BenefitCategory,
  BusinessSnapshot,
  CartItem,
  OrderStatus,
  PointMovement,
  RedemptionOrder,
  RedemptionSurvey,
  ToastNotice,
  TrainingProgress,
  TripApplicationStatus,
  UserAddress,
  UserProfile,
  UserRole,
  WarrantyRecognitionResult,
  WarrantyRecord,
} from '../types';

const STORAGE_KEY = 'be_club_energia_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  accessStep: AccessStep;
  user: UserProfile;
  warranties: WarrantyRecord[];
  movements: PointMovement[];
  orders: RedemptionOrder[];
  cart: CartItem[];
  trainingProgress: Record<string, TrainingProgress>;
  business: BusinessSnapshot;
  notifications: AppNotification[];
  tourInvitedRoles: UserRole[];
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'not-welcome',
    title: 'Bienvenido al Club de la Energía',
    body: 'Registra garantías por QR, revisa tu categoría y accede a tus beneficios.',
    date: '2026-12-21',
    category: 'bienvenida',
    read: false,
  },
];

function getDefaultState(): PersistedState {
  return {
    isAuthenticated: false,
    accessStep: 'login',
    user: { ...PROFILE_PRESETS.dependiente },
    warranties: INITIAL_WARRANTIES.map((w) => ({ ...w, maintenances: [...w.maintenances] })),
    movements: INITIAL_MOVEMENTS.map((m) => ({ ...m })),
    orders: INITIAL_ORDERS.map((o) => ({ ...o, items: [...o.items] })),
    cart: [],
    trainingProgress: {
      'cap-oct-2026': {
        moduleId: 'cap-oct-2026',
        videoWatched: true,
        attempts: 1,
        bestScore: 9,
        passed: true,
        completedAt: '2026-10-22',
      },
    },
    business: JSON.parse(JSON.stringify(INITIAL_BUSINESS)) as BusinessSnapshot,
    notifications: INITIAL_NOTIFICATIONS.map((n) => ({ ...n })),
    tourInvitedRoles: [],
  };
}

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || !parsed.user || !parsed.warranties || !parsed.movements) {
      return getDefaultState();
    }
    const validSteps: AccessStep[] = [
      'login',
      'primer-ingreso',
      'completar-datos',
      'cuenta-eliminada',
    ];
    const safeAccessStep =
      parsed.accessStep && validSteps.includes(parsed.accessStep) ? parsed.accessStep : 'login';
    return {
      ...getDefaultState(),
      ...parsed,
      accessStep: safeAccessStep,
    };
  } catch {
    return getDefaultState();
  }
}

interface PointsSummary {
  accumulated: number;
  redeemed: number;
  available: number;
  earnedThisMonth: number;
  category: ReturnType<typeof getCategoryForPoints>['current'];
  nextCategory: ReturnType<typeof getCategoryForPoints>['next'];
  progressPct: number;
  pointsToNext: number;
  expiryDate: string;
}

interface AppContextValue {
  isAuthenticated: boolean;
  accessStep: AccessStep;
  setAccessStep: (step: AccessStep) => void;
  user: UserProfile;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  sidebarPinned: boolean;
  setSidebarPinned: (val: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (val: boolean) => void;
  tourForceSidebarOpen: boolean;
  setTourForceSidebarOpen: (val: boolean) => void;

  // Subvistas controladas (para botones directos y recorrido demo)
  warrantySubView: 'list' | 'scanner' | 'activation' | 'detail';
  setWarrantySubView: (v: 'list' | 'scanner' | 'activation' | 'detail') => void;
  catalogSubView: 'home' | 'list' | 'detail' | 'cart' | 'orders' | 'confirmation' | 'survey';
  setCatalogSubView: (v: 'home' | 'list' | 'detail' | 'cart' | 'orders' | 'confirmation' | 'survey') => void;

  // Datos
  warranties: WarrantyRecord[];
  movements: PointMovement[];
  orders: RedemptionOrder[];
  cart: CartItem[];
  accelerators: Accelerator[];
  trainingProgress: Record<string, TrainingProgress>;
  business: BusinessSnapshot;
  pointsSummary: PointsSummary;
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  markAllNotificationsRead: () => void;
  unreadCommunicationsCount: number;
  activeCartCount: number;

  // Recorrido demo
  showTourInvite: boolean;
  dismissTourInvite: () => void;
  isTourActive: boolean;
  startTour: () => void;
  endTour: () => void;

  // Toasts
  toasts: ToastNotice[];
  notify: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: string) => void;

  // Acciones de acceso y cuenta
  loginAsRole: (role: UserRole, skipFirstTimeFlow?: boolean) => void;
  acceptConsents: (rules: boolean, lopdp: boolean) => void;
  completeProfile: (data: { phone: string; email: string; birthDate: string }) => void;
  updateProfile: (data: Partial<Pick<UserProfile, 'phone' | 'email' | 'birthDate' | 'photoTone'>>) => void;
  addAddress: (addr: Omit<UserAddress, 'id' | 'isDefault'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  logout: () => void;
  deleteAccount: () => void;
  resetDemo: () => void;

  // Acciones de garantías
  activateWarranty: (payload: {
    serial: string;
    batteryType: BatteryType;
    batteryModel: string;
    plate: string;
    vehicle: string;
    vehicleYear: number;
    clientName: string;
    clientPhone: string;
    clientEmail: string;
    km: number;
  }) => { ok: true; record: WarrantyRecord } | { ok: false; error: string };
  addMaintenance: (warrantyId: string, payload: { km: number; voltage: string; notes: string }) => void;
  saveRecognition: (warrantyId: string, result: WarrantyRecognitionResult) => void;

  // Acciones de catálogo y canje
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkoutCart: (payload: {
    addressId: string;
    thirdParty?: { name: string; cedula: string; phone: string };
  }) => RedemptionOrder | null;
  submitOrderSurvey: (orderId: string, survey: Omit<RedemptionSurvey, 'submittedAt'>) => void;
  advanceOrderStatus: (orderId: string) => void;
  refundOrder: (orderId: string) => void;

  // Capacitaciones
  markVideoWatched: (moduleId: string) => void;
  submitExam: (moduleId: string, score: number) => TrainingProgress;

  // Negocio
  requestBenefit: (payload: {
    benefitId: string;
    benefitName: string;
    category: BenefitCategory;
    clienteId: string;
    packages: number;
    branch: string;
    notes: string;
  }) => boolean;
  applyToTrip: (tripId: string, tripName: string) => void;
  advanceTripStatus: (tripId: string) => void;
  toggleCommunicationRead: (commId: string) => void;
  inviteStaffMember: (name: string, branch: string, roleTitle: string) => void;
  moveStaffBranch: (staffId: string, nextBranch: string) => void;
  deactivateStaffMember: (staffId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [route, setRoute] = useState<AppRoute>(() => {
    const initial = loadPersistedState();
    const requested = parseRouteFromUrl(window.location.pathname, window.location.hash);
    return resolveAccessibleRoute(initial.user.role, requested).route;
  });
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tourForceSidebarOpen, setTourForceSidebarOpen] = useState(false);
  const [warrantySubView, setWarrantySubView] = useState<'list' | 'scanner' | 'activation' | 'detail'>('list');
  const [catalogSubView, setCatalogSubView] = useState<
    'home' | 'list' | 'detail' | 'cart' | 'orders' | 'confirmation' | 'survey'
  >('home');
  const [showTourInvite, setShowTourInvite] = useState(false);
  const [isTourActive, setIsTourActive] = useState(false);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const inFlightSerialsRef = useRef<Set<string>>(new Set());
  const checkoutInFlightRef = useRef(false);

  // Persistencia segura en localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si almacenamiento está restringido
    }
  }, [state]);

  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const syncRouteFromUrl = useCallback(
    (role: UserRole, authenticated: boolean) => {
      const requested = parseRouteFromUrl(window.location.pathname, window.location.hash);
      const unknown = hasUnknownModuleInUrl(window.location.pathname, window.location.hash);

      if (!authenticated) {
        if (requested || unknown) {
          window.history.replaceState(null, '', '/');
        }
        return;
      }

      const { route: safeRoute, redirected } = resolveAccessibleRoute(role, requested);
      if (redirected || unknown) {
        setRoute(safeRoute);
        window.history.replaceState(null, '', `/#/${safeRoute}`);
        notify('Este módulo no está habilitado para tu perfil actual.', 'warning');
        return;
      }

      if (requested) {
        setRoute(requested);
        if (window.location.pathname !== '/' || window.location.hash !== `#/${requested}`) {
          window.history.replaceState(null, '', `/#/${requested}`);
        }
      }
    },
    [notify]
  );

  const navigate = useCallback(
    (target: AppRoute) => {
      if (!canAccessRoute(state.user.role, target)) {
        const fallback = ROLE_META[state.user.role].defaultRoute;
        setRoute(fallback);
        window.history.replaceState(null, '', `/#/${fallback}`);
        notify('Este módulo no está habilitado para tu perfil actual.', 'warning');
        return;
      }
      setRoute(target);
      if (target === 'activar') {
        setWarrantySubView('scanner');
      } else if (target === 'mantenimiento') {
        setWarrantySubView('list');
      } else if (target === 'canjes') {
        setCatalogSubView('orders');
      } else if (target === 'catalogo') {
        setCatalogSubView('home');
      }
      if (window.location.hash !== `#/${target}`) {
        window.history.pushState(null, '', `/#/${target}`);
      }
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [state.user.role, notify]
  );

  useEffect(() => {
    syncRouteFromUrl(state.user.role, state.isAuthenticated);
  }, [state.isAuthenticated, state.user.role, syncRouteFromUrl]);

  useEffect(() => {
    const handleLocationChange = () => {
      syncRouteFromUrl(state.user.role, state.isAuthenticated);
    };
    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, [state.isAuthenticated, state.user.role, syncRouteFromUrl]);

  useEffect(() => {
    if (state.isAuthenticated && !canAccessRoute(state.user.role, route)) {
      const fallback = ROLE_META[state.user.role].defaultRoute;
      setRoute(fallback);
      window.history.replaceState(null, '', `/#/${fallback}`);
      notify('Este módulo no está habilitado para tu perfil actual.', 'warning');
    }
  }, [state.isAuthenticated, state.user.role, route, notify]);

  const pointsSummary = useMemo<PointsSummary>(() => {
    let accumulated = 0;
    let redeemed = 0;
    let earnedThisMonth = 0;
    const currentMonthPrefix = '2026-12';
    for (const mov of state.movements) {
      if (mov.points > 0) {
        accumulated += mov.points;
        if (mov.date.startsWith(currentMonthPrefix)) {
          earnedThisMonth += mov.points;
        }
      } else {
        redeemed += Math.abs(mov.points);
      }
    }
    const available = Math.max(0, accumulated - redeemed);
    const cat = getCategoryForPoints(accumulated);
    return {
      accumulated,
      redeemed,
      available,
      earnedThisMonth,
      category: cat.current,
      nextCategory: cat.next,
      progressPct: cat.progressPct,
      pointsToNext: cat.pointsToNext,
      expiryDate: '31/12/2026',
    };
  }, [state.movements]);

  const unreadCommunicationsCount = useMemo(
    () => state.business.communications.filter((c) => !c.read).length,
    [state.business.communications]
  );

  const unreadNotificationsCount = useMemo(
    () => (state.notifications ?? []).filter((n) => !n.read).length,
    [state.notifications]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: (prev.notifications ?? []).map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const activeCartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const setAccessStep = useCallback((step: AccessStep) => {
    setState((prev) => ({ ...prev, accessStep: step }));
  }, []);

  const maybeOfferTour = useCallback((role: UserRole, alreadyInvited: UserRole[]) => {
    if (!alreadyInvited.includes(role)) {
      setShowTourInvite(true);
    }
  }, []);

  const loginAsRole = useCallback(
    (role: UserRole, skipFirstTimeFlow = false) => {
      const preset = PROFILE_PRESETS[role];
      setState((prev) => {
        const nextUser: UserProfile = {
          ...preset,
          acceptedRules: skipFirstTimeFlow,
          acceptedLopdp: skipFirstTimeFlow,
          profileCompleted: true,
        };
        if (skipFirstTimeFlow) {
          maybeOfferTour(role, prev.tourInvitedRoles);
        }
        return {
          ...prev,
          user: nextUser,
          isAuthenticated: skipFirstTimeFlow,
          accessStep: skipFirstTimeFlow ? 'login' : 'primer-ingreso',
        };
      });
      const targetRoute = ROLE_META[role].defaultRoute;
      setRoute(targetRoute);
      if (skipFirstTimeFlow) {
        window.history.replaceState(null, '', `/#/${targetRoute}`);
      }
      setWarrantySubView('list');
      setCatalogSubView('home');
      if (skipFirstTimeFlow) {
        notify(`Sesión iniciada como ${ROLE_META[role].label}.`, 'success');
      }
    },
    [notify, maybeOfferTour]
  );

  const acceptConsents = useCallback((rules: boolean, lopdp: boolean) => {
    if (!rules || !lopdp) return;
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, acceptedRules: true, acceptedLopdp: true },
      accessStep: 'completar-datos',
    }));
  }, []);

  const completeProfile = useCallback(
    (data: { phone: string; email: string; birthDate: string }) => {
      setState((prev) => {
        const role = prev.user.role;
        maybeOfferTour(role, prev.tourInvitedRoles);
        return {
          ...prev,
          isAuthenticated: true,
          accessStep: 'login',
          user: {
            ...prev.user,
            phone: data.phone,
            email: data.email,
            birthDate: data.birthDate,
            profileCompleted: true,
          },
        };
      });
      const targetRoute = ROLE_META[state.user.role].defaultRoute;
      setRoute(targetRoute);
      window.history.replaceState(null, '', `/#/${targetRoute}`);
      notify('Datos confirmados. Bienvenido al Club de la Energía.', 'success');
    },
    [state.user.role, notify, maybeOfferTour]
  );

  const updateProfile = useCallback(
    (data: Partial<Pick<UserProfile, 'phone' | 'email' | 'birthDate' | 'photoTone'>>) => {
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, ...data },
      }));
      notify('Perfil actualizado correctamente.', 'success');
    },
    [notify]
  );

  const addAddress = useCallback(
    (addr: Omit<UserAddress, 'id' | 'isDefault'>) => {
      setState((prev) => {
        const newAddr: UserAddress = {
          ...addr,
          id: `addr-${Date.now()}`,
          isDefault: prev.user.addresses.length === 0,
        };
        return {
          ...prev,
          user: { ...prev.user, addresses: [...prev.user.addresses, newAddr] },
        };
      });
      notify('Dirección guardada.', 'success');
    },
    [notify]
  );

  const removeAddress = useCallback(
    (id: string) => {
      setState((prev) => {
        const filtered = prev.user.addresses.filter((a) => a.id !== id);
        if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
          filtered[0] = { ...filtered[0], isDefault: true };
        }
        return {
          ...prev,
          user: { ...prev.user, addresses: filtered },
        };
      });
      notify('Dirección eliminada.', 'info');
    },
    [notify]
  );

  const setDefaultAddress = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        addresses: prev.user.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
      },
    }));
  }, []);

  const logout = useCallback(() => {
    setIsTourActive(false);
    setShowTourInvite(false);
    setMobileMenuOpen(false);
    setTourForceSidebarOpen(false);
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      accessStep: 'login',
    }));
  }, []);

  const deleteAccount = useCallback(() => {
    setIsTourActive(false);
    setShowTourInvite(false);
    setMobileMenuOpen(false);
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      accessStep: 'cuenta-eliminada',
      warranties: prev.warranties.map((w) =>
        w.registeredBy === prev.user.fullName
          ? { ...w, registeredBy: 'Usuario anónimo' }
          : w
      ),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = getDefaultState();
    setState((prev) => ({
      ...fresh,
      isAuthenticated: prev.isAuthenticated,
      accessStep: prev.isAuthenticated ? 'login' : 'login',
      user: prev.isAuthenticated
        ? {
            ...PROFILE_PRESETS[prev.user.role],
            acceptedRules: true,
            acceptedLopdp: true,
            profileCompleted: true,
          }
        : fresh.user,
      tourInvitedRoles: [],
    }));
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignorar
    }
    setWarrantySubView('list');
    setCatalogSubView('home');
    setIsTourActive(false);
    notify('Datos de ejemplo restaurados.', 'info');
  }, [notify]);

  const dismissTourInvite = useCallback(() => {
    setShowTourInvite(false);
    setState((prev) => ({
      ...prev,
      tourInvitedRoles: prev.tourInvitedRoles.includes(prev.user.role)
        ? prev.tourInvitedRoles
        : [...prev.tourInvitedRoles, prev.user.role],
    }));
  }, []);

  const startTour = useCallback(() => {
    setShowTourInvite(false);
    setIsTourActive(true);
    setState((prev) => ({
      ...prev,
      tourInvitedRoles: prev.tourInvitedRoles.includes(prev.user.role)
        ? prev.tourInvitedRoles
        : [...prev.tourInvitedRoles, prev.user.role],
    }));
  }, []);

  const endTour = useCallback(() => {
    setIsTourActive(false);
    setTourForceSidebarOpen(false);
  }, []);

  const activateWarranty = useCallback(
    (payload: {
      serial: string;
      batteryType: BatteryType;
      batteryModel: string;
      plate: string;
      vehicle: string;
      vehicleYear: number;
      clientName: string;
      clientPhone: string;
      clientEmail: string;
      km: number;
    }): { ok: true; record: WarrantyRecord } | { ok: false; error: string } => {
      const serialKey = payload.serial.trim().toUpperCase();
      const existing = findActivatedSerial(state.warranties, serialKey);
      if (existing) {
        const error = getDuplicateSerialError(existing);
        notify(error, 'error');
        return { ok: false, error };
      }

      if (inFlightSerialsRef.current.has(serialKey)) {
        return { ok: false, error: 'Activación en proceso para esta serie.' };
      }
      inFlightSerialsRef.current.add(serialKey);
      window.setTimeout(() => {
        inFlightSerialsRef.current.delete(serialKey);
      }, 400);

      const spec = BATTERY_SPECS.find((s) => s.type === payload.batteryType) ?? BATTERY_SPECS[0];
      const { points: pointsAwarded, multiplier, earnsPoints } = calculateWarrantyPoints(
        state.user.role,
        payload.batteryType,
        INITIAL_ACCELERATORS
      );
      const today = '2026-12-21';

      const newWarranty: WarrantyRecord = {
        id: `gar-${Date.now()}`,
        serial: serialKey,
        batteryType: payload.batteryType,
        batteryModel: payload.batteryModel,
        plate: payload.plate.toUpperCase(),
        vehicle: payload.vehicle,
        vehicleYear: payload.vehicleYear,
        clientName: payload.clientName,
        clientPhone: payload.clientPhone,
        clientEmail: payload.clientEmail.trim(),
        status: 'Registrada',
        activationDate: today,
        activationKm: payload.km,
        warrantyMonths: spec.warrantyMonths,
        warrantyKm: spec.warrantyKm,
        pointsAwarded,
        multiplierApplied: multiplier,
        branch: state.user.store.split('—')[0].trim(),
        registeredBy: state.user.fullName,
        maintenances: [],
      };

      const movement: PointMovement | null =
        earnsPoints && pointsAwarded > 0
          ? {
              id: `mov-${Date.now()}`,
              date: today,
              type: multiplier > 1 ? 'bonus' : 'earn',
              description:
                multiplier > 1
                  ? `Activación QR ${payload.batteryType} (acelerador ${multiplier}x)`
                  : `Activación QR ${payload.batteryType}`,
              reference: serialKey,
              points: pointsAwarded,
            }
          : null;

      setState((prev) => {
        if (findActivatedSerial(prev.warranties, serialKey)) {
          return prev;
        }
        return {
          ...prev,
          warranties: [newWarranty, ...prev.warranties],
          movements: movement ? [movement, ...prev.movements] : prev.movements,
          notifications:
            earnsPoints && pointsAwarded > 0
              ? [
                  {
                    id: `not-${Date.now()}`,
                    title: `+${pointsAwarded} puntos acreditados`,
                    body: `Activación QR ${payload.batteryType} (${serialKey}).`,
                    date: today,
                    category: 'puntos',
                    read: false,
                  },
                  ...(prev.notifications ?? []),
                ]
              : prev.notifications ?? [],
          business: {
            ...prev.business,
            annualRegisteredUnits: prev.business.annualRegisteredUnits + 1,
            monthlyRegisteredUnits: prev.business.monthlyRegisteredUnits + 1,
            branches: prev.business.branches.map((b, i) =>
              i === 0
                ? { ...b, registeredUnits: b.registeredUnits + 1, monthlyRegistered: b.monthlyRegistered + 1 }
                : b
            ),
          },
        };
      });

      notify(
        earnsPoints ? `Garantía activada: +${pointsAwarded} puntos.` : 'Garantía registrada.',
        'success'
      );
      return { ok: true, record: newWarranty };
    },
    [state.warranties, state.user.role, state.user.fullName, state.user.store, notify]
  );

  const addMaintenance = useCallback(
    (warrantyId: string, payload: { km: number; voltage: string; notes: string }) => {
      const today = '2026-12-21';
      setState((prev) => ({
        ...prev,
        warranties: prev.warranties.map((w) =>
          w.id === warrantyId
            ? {
                ...w,
                maintenances: [
                  {
                    id: `mnt-${Date.now()}`,
                    date: today,
                    km: payload.km,
                    voltage: payload.voltage,
                    notes: payload.notes,
                    technician: prev.user.fullName,
                  },
                  ...w.maintenances,
                ],
              }
            : w
        ),
      }));
      notify('Mantenimiento registrado correctamente.', 'success');
    },
    [notify]
  );

  const saveRecognition = useCallback(
    (warrantyId: string, result: WarrantyRecognitionResult) => {
      setState((prev) => ({
        ...prev,
        warranties: prev.warranties.map((w) => (w.id === warrantyId ? { ...w, recognition: result } : w)),
      }));
      notify(
        result.status === 'aceptada'
          ? 'Reconocimiento aprobado.'
          : result.status === 'comercial'
            ? 'Derivado a garantía comercial.'
            : 'Reconocimiento registrado como rechazado.',
        result.status === 'rechazada' ? 'warning' : 'success'
      );
    },
    [notify]
  );

  const addToCart = useCallback(
    (productId: string, qty = 1) => {
      const product = catalogService.getById(productId);
      if (!product) return;
      setState((prev) => {
        const existing = prev.cart.find((item) => item.productId === productId);
        const nextQty = Math.min(product.stock, (existing?.quantity ?? 0) + qty);
        const nextCart = existing
          ? prev.cart.map((item) => (item.productId === productId ? { ...item, quantity: nextQty } : item))
          : [...prev.cart, { productId, quantity: nextQty }];
        return { ...prev, cart: nextCart };
      });
      notify(`Agregado al carrito: ${product.name}.`, 'success');
    },
    [notify]
  );

  const updateCartQty = useCallback((productId: string, qty: number) => {
    const product = catalogService.getById(productId);
    if (!product) return;
    if (qty <= 0) {
      setState((prev) => ({ ...prev, cart: prev.cart.filter((i) => i.productId !== productId) }));
      return;
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(product.stock, qty) } : i)),
    }));
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((i) => i.productId !== productId) }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const checkoutCart = useCallback(
    (payload: {
      addressId: string;
      thirdParty?: { name: string; cedula: string; phone: string };
    }): RedemptionOrder | null => {
      if (checkoutInFlightRef.current) {
        return null;
      }
      const address = state.user.addresses.find((a) => a.id === payload.addressId);
      if (!address) {
        notify('Selecciona o agrega una dirección de entrega.', 'error');
        return null;
      }
      const resolvedItems = state.cart
        .map((c) => {
          const p = catalogService.getById(c.productId);
          return p ? { product: p, qty: c.quantity } : null;
        })
        .filter((x): x is { product: NonNullable<ReturnType<typeof catalogService.getById>>; qty: number } => Boolean(x));

      if (resolvedItems.length === 0) {
        notify('El carrito está vacío.', 'warning');
        return null;
      }

      const totalPoints = resolvedItems.reduce((sum, entry) => sum + entry.product.points * entry.qty, 0);
      if (totalPoints > pointsSummary.available) {
        notify('No tienes suficientes puntos disponibles para este canje.', 'error');
        return null;
      }

      checkoutInFlightRef.current = true;
      window.setTimeout(() => {
        checkoutInFlightRef.current = false;
      }, 500);

      const seq = String(415 + state.orders.length).padStart(4, '0');
      const orderNumber = `ORD-BE-2026-${seq}`;
      const trackingCode = `EC-SRV-${904800 + state.orders.length}`;
      const today = '2026-12-21';

      const newOrder: RedemptionOrder = {
        id: `ord-${Date.now()}`,
        orderNumber,
        date: today,
        estimatedBusinessDays: 20,
        status: 'Recibido',
        totalPoints,
        trackingCode,
        trackingUrl: `https://rastreo.bateriasecuador.ec/guia/${trackingCode}`,
        items: resolvedItems.map((entry) => ({
          productId: entry.product.id,
          name: entry.product.name,
          brand: entry.product.brand,
          quantity: entry.qty,
          pointsEach: entry.product.points,
        })),
        addressLabel: address.label,
        addressText: `${address.street}, ${address.city}`,
        thirdParty: payload.thirdParty,
      };

      const movement: PointMovement = {
        id: `mov-${Date.now()}`,
        date: today,
        type: 'redeem',
        description:
          resolvedItems.length === 1
            ? `Canje: ${resolvedItems[0].product.name}`
            : `Canje de ${resolvedItems.length} productos`,
        reference: orderNumber,
        points: -totalPoints,
      };

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        movements: [movement, ...prev.movements],
        notifications: [
          {
            id: `not-${Date.now()}`,
            title: `Pedido ${orderNumber} recibido`,
            body: `Guía asignada: ${trackingCode}. Entrega estimada en 20 días hábiles.`,
            date: today,
            category: 'pedido',
            read: false,
          },
          ...(prev.notifications ?? []),
        ],
        cart: [],
      }));
      notify(`Orden ${orderNumber} confirmada.`, 'success');
      return newOrder;
    },
    [state.user.addresses, state.cart, state.orders.length, pointsSummary.available, notify]
  );

  const submitOrderSurvey = useCallback(
    (orderId: string, survey: Omit<RedemptionSurvey, 'submittedAt'>) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, survey: { ...survey, submittedAt: '2026-12-21' } } : o
        ),
      }));
      notify('Gracias por responder la encuesta.', 'success');
    },
    [notify]
  );

  const advanceOrderStatus = useCallback(
    (orderId: string) => {
      const flow: OrderStatus[] = ['Recibido', 'En preparación', 'En camino', 'Entregado'];
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target) return prev;
        const nextIdx = Math.min(flow.length - 1, flow.indexOf(target.status) + 1);
        const nextStatus = flow[nextIdx];
        return {
          ...prev,
          orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
          notifications: [
            {
              id: `not-${Date.now()}`,
              title: `Pedido ${target.orderNumber}: ${nextStatus}`,
              body: `El estado de tu canje se actualizó a ${nextStatus}.`,
              date: '2026-12-21',
              category: 'pedido',
              read: false,
            },
            ...(prev.notifications ?? []),
          ],
        };
      });
      notify('Estado de entrega actualizado.', 'info');
    },
    [notify]
  );

  const refundOrder = useCallback(
    (orderId: string) => {
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target || target.refunded) return prev;
        return {
          ...prev,
          orders: prev.orders.map((o) => (o.id === orderId ? { ...o, refunded: true } : o)),
          movements: [
            {
              id: `mov-${Date.now()}`,
              date: '2026-12-21',
              type: 'bonus',
              description: `Devolución por error en canje ${target.orderNumber}`,
              reference: target.orderNumber,
              points: target.totalPoints,
            },
            ...prev.movements,
          ],
          notifications: [
            {
              id: `not-${Date.now()}`,
              title: `Puntos devueltos (${target.orderNumber})`,
              body: `Se acreditaron +${target.totalPoints} puntos por anulación de canje.`,
              date: '2026-12-21',
              category: 'pedido',
              read: false,
            },
            ...(prev.notifications ?? []),
          ],
        };
      });
      notify('Canje anulado y puntos devueltos al saldo.', 'success');
    },
    [notify]
  );

  const markVideoWatched = useCallback((moduleId: string) => {
    setState((prev) => {
      const cur = prev.trainingProgress[moduleId] ?? {
        moduleId,
        videoWatched: false,
        attempts: 0,
        bestScore: null,
        passed: false,
      };
      return {
        ...prev,
        trainingProgress: {
          ...prev.trainingProgress,
          [moduleId]: { ...cur, videoWatched: true },
        },
      };
    });
  }, []);

  const submitExam = useCallback(
    (moduleId: string, score: number): TrainingProgress => {
      const passed = score >= 7;
      let updated: TrainingProgress = {
        moduleId,
        videoWatched: true,
        attempts: 1,
        bestScore: score,
        passed,
        completedAt: passed ? '2026-12-21' : undefined,
      };
      setState((prev) => {
        const cur = prev.trainingProgress[moduleId];
        const attempts = (cur?.attempts ?? 0) + 1;
        const bestScore = cur?.bestScore !== null && cur?.bestScore !== undefined ? Math.max(cur.bestScore, score) : score;
        updated = {
          moduleId,
          videoWatched: true,
          attempts,
          bestScore,
          passed: Boolean(cur?.passed || passed),
          completedAt: cur?.completedAt ?? (passed ? '2026-12-21' : undefined),
        };
        return {
          ...prev,
          trainingProgress: {
            ...prev.trainingProgress,
            [moduleId]: updated,
          },
        };
      });
      notify(
        passed
          ? `Examen aprobado con ${score}/10. Ya puedes descargar tu certificado.`
          : `Obtuviste ${score}/10. Se requiere al menos 7/10 para aprobar.`,
        passed ? 'success' : 'warning'
      );
      return updated;
    },
    [notify]
  );

  const requestBenefit = useCallback(
    (payload: {
      benefitId: string;
      benefitName: string;
      category: BenefitCategory;
      clienteId: string;
      packages: number;
      branch: string;
      notes: string;
    }) => {
      const pct = Math.round(
        (state.business.annualRegisteredUnits / Math.max(1, state.business.annualPurchasedUnits)) * 100
      );
      if (pct < 80) {
        notify('Se requiere al menos 80 % de registro QR para solicitar beneficios.', 'error');
        return false;
      }
      setState((prev) => ({
        ...prev,
        business: {
          ...prev.business,
          benefitRequests: [
            {
              id: `req-${Date.now()}`,
              benefitId: payload.benefitId,
              benefitName: payload.benefitName,
              clienteId: payload.clienteId,
              packages: payload.packages,
              category: payload.category,
              date: '2026-12-21',
              branch: payload.branch,
              notes: payload.notes,
              status: 'Enviada',
            },
            ...prev.business.benefitRequests,
          ],
        },
      }));
      notify(`Solicitud enviada: ${payload.benefitName}.`, 'success');
      return true;
    },
    [state.business.annualPurchasedUnits, state.business.annualRegisteredUnits, notify]
  );

  const applyToTrip = useCallback(
    (tripId: string, tripName: string) => {
      setState((prev) => {
        if (prev.business.appliedTripIds.includes(tripId)) return prev;
        return {
          ...prev,
          business: {
            ...prev.business,
            appliedTripIds: [...prev.business.appliedTripIds, tripId],
            tripStatuses: {
              ...(prev.business.tripStatuses ?? {}),
              [tripId]: 'Postulada',
            },
          },
        };
      });
      notify(`Postulación registrada para ${tripName}.`, 'success');
    },
    [notify]
  );

  const advanceTripStatus = useCallback(
    (tripId: string) => {
      const flow: TripApplicationStatus[] = ['Postulada', 'En revisión', 'Confirmada'];
      setState((prev) => {
        const current = prev.business.tripStatuses?.[tripId] ?? 'Postulada';
        const next = flow[Math.min(flow.length - 1, flow.indexOf(current) + 1)];
        return {
          ...prev,
          business: {
            ...prev.business,
            tripStatuses: {
              ...(prev.business.tripStatuses ?? {}),
              [tripId]: next,
            },
          },
        };
      });
      notify('Estado de postulación de viaje actualizado.', 'info');
    },
    [notify]
  );

  const toggleCommunicationRead = useCallback((commId: string) => {
    setState((prev) => ({
      ...prev,
      business: {
        ...prev.business,
        communications: prev.business.communications.map((c) =>
          c.id === commId ? { ...c, read: !c.read } : c
        ),
      },
    }));
  }, []);

  const inviteStaffMember = useCallback(
    (name: string, branch: string, roleTitle: string) => {
      setState((prev) => ({
        ...prev,
        business: {
          ...prev.business,
          staff: [
            {
              id: `st-${Date.now()}`,
              name,
              branch,
              roleTitle,
              activationsMonth: 0,
              maintenancesMonth: 0,
              status: 'Pendiente',
            },
            ...prev.business.staff,
          ],
        },
      }));
      notify(`Invitación registrada para ${name}.`, 'success');
    },
    [notify]
  );

  const moveStaffBranch = useCallback(
    (staffId: string, nextBranch: string) => {
      setState((prev) => ({
        ...prev,
        business: {
          ...prev.business,
          staff: prev.business.staff.map((m) =>
            m.id === staffId ? { ...m, branch: nextBranch } : m
          ),
        },
      }));
      notify(`Dependiente trasladado a ${nextBranch}.`, 'success');
    },
    [notify]
  );

  const deactivateStaffMember = useCallback(
    (staffId: string) => {
      setState((prev) => ({
        ...prev,
        business: {
          ...prev.business,
          staff: prev.business.staff.map((m) =>
            m.id === staffId ? { ...m, status: 'Inactivo' } : m
          ),
        },
      }));
      notify('Dependiente dado de baja. Sus registros históricos se conservan.', 'info');
    },
    [notify]
  );

  const value: AppContextValue = {
    isAuthenticated: state.isAuthenticated,
    accessStep: state.accessStep,
    setAccessStep,
    user: state.user,
    route,
    navigate,
    sidebarPinned,
    setSidebarPinned,
    mobileMenuOpen,
    setMobileMenuOpen,
    tourForceSidebarOpen,
    setTourForceSidebarOpen,
    warrantySubView,
    setWarrantySubView,
    catalogSubView,
    setCatalogSubView,
    warranties: state.warranties,
    movements: state.movements,
    orders: state.orders,
    cart: state.cart,
    accelerators: INITIAL_ACCELERATORS,
    trainingProgress: state.trainingProgress,
    business: state.business,
    pointsSummary,
    notifications: state.notifications ?? [],
    unreadNotificationsCount,
    markAllNotificationsRead,
    unreadCommunicationsCount,
    activeCartCount,
    showTourInvite,
    dismissTourInvite,
    isTourActive,
    startTour,
    endTour,
    toasts,
    notify,
    dismissToast,
    loginAsRole,
    acceptConsents,
    completeProfile,
    updateProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
    logout,
    deleteAccount,
    resetDemo,
    activateWarranty,
    addMaintenance,
    saveRecognition,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    checkoutCart,
    submitOrderSurvey,
    advanceOrderStatus,
    refundOrder,
    markVideoWatched,
    submitExam,
    requestBenefit,
    applyToTrip,
    advanceTripStatus,
    toggleCommunicationRead,
    inviteStaffMember,
    moveStaffBranch,
    deactivateStaffMember,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe utilizarse dentro de AppProvider');
  return ctx;
}
