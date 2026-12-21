import type {
  Accelerator,
  BatterySpec,
  BenefitItem,
  BusinessLevel,
  BusinessSnapshot,
  LoyaltyCategory,
  PointMovement,
  QrBatterySample,
  RedemptionOrder,
  TrainingModule,
  UserProfile,
  UserRole,
  VehicleLookup,
  WarrantyCheckItem,
  WarrantyRecord,
  TravelDestination,
} from '../types';

export const BATTERY_SPECS: BatterySpec[] = [
  { type: 'FE', label: 'Full Equipo', basePoints: 10, warrantyMonths: 12, warrantyKm: 40000, voltage: '12 V', application: 'Autos livianos estándar' },
  { type: 'HP', label: 'High Power', basePoints: 20, warrantyMonths: 15, warrantyKm: 50000, voltage: '12 V', application: 'Sedanes y compactos' },
  { type: 'HD', label: 'Heavy Duty', basePoints: 30, warrantyMonths: 18, warrantyKm: 60000, voltage: '12 V', application: 'SUV y camionetas' },
  { type: 'SHD', label: 'Super Heavy Duty', basePoints: 40, warrantyMonths: 18, warrantyKm: 70000, voltage: '12 V', application: 'Camionetas de trabajo' },
  { type: 'MP', label: 'Mega Power', basePoints: 60, warrantyMonths: 24, warrantyKm: 80000, voltage: '12 V', application: 'Alto requerimiento eléctrico' },
  { type: 'MHD', label: 'Mega Heavy Duty', basePoints: 60, warrantyMonths: 24, warrantyKm: 90000, voltage: '12 V', application: 'Flotas y carga liviana' },
  { type: 'EFB', label: 'Enhanced Flooded', basePoints: 60, warrantyMonths: 24, warrantyKm: 85000, voltage: '12 V', application: 'Vehículos Start-Stop' },
  { type: 'AGM', label: 'Absorbent Glass Mat', basePoints: 60, warrantyMonths: 30, warrantyKm: 100000, voltage: '12 V', application: 'Alta gama y Start-Stop avanzado' },
];

export const LOYALTY_CATEGORIES: LoyaltyCategory[] = [
  { id: 'rayo-fe', name: 'Rayo FE', minPoints: 0, maxPoints: 5000, benefitNote: 'Acceso al catálogo general y capacitaciones mensuales.' },
  { id: 'full-equipo', name: 'Full Equipo', minPoints: 5001, maxPoints: 6500, benefitNote: 'Prioridad en stock de canjes de temporada.' },
  { id: 'high-power', name: 'High Power', minPoints: 6501, maxPoints: 8000, benefitNote: 'Invitación a lanzamientos técnicos regionales.' },
  { id: 'mega-power', name: 'Mega Power', minPoints: 8001, maxPoints: 10000, benefitNote: 'Reconocimiento trimestral en la red.' },
  { id: 'heavy-duty', name: 'Heavy Duty', minPoints: 10001, maxPoints: 13000, benefitNote: 'Acceso anticipado a aceleradores especiales.' },
  { id: 'legend-agm', name: 'Legend AGM', minPoints: 13001, maxPoints: null, benefitNote: 'Categoría máxima del Club de la Energía.' },
];

export const BUSINESS_LEVELS: BusinessLevel[] = [
  { id: 'bronce', name: 'Bronce', minUnits: 2000, minRegistrationPct: 75, benefitsCatalogPct: 40 },
  { id: 'plata', name: 'Plata', minUnits: 2200, minRegistrationPct: 80, benefitsCatalogPct: 60 },
  { id: 'oro', name: 'Oro', minUnits: 2420, minRegistrationPct: 85, benefitsCatalogPct: 80 },
  { id: 'diamante', name: 'Diamante', minUnits: 2662, minRegistrationPct: 90, benefitsCatalogPct: 100 },
];

export function getCategoryForPoints(accumulatedPoints: number): {
  current: LoyaltyCategory;
  next: LoyaltyCategory | null;
  progressPct: number;
  pointsToNext: number;
} {
  let current = LOYALTY_CATEGORIES[0];
  let idx = 0;
  for (let i = 0; i < LOYALTY_CATEGORIES.length; i++) {
    if (accumulatedPoints >= LOYALTY_CATEGORIES[i].minPoints) {
      current = LOYALTY_CATEGORIES[i];
      idx = i;
    }
  }
  const next = idx < LOYALTY_CATEGORIES.length - 1 ? LOYALTY_CATEGORIES[idx + 1] : null;
  if (!next) {
    return { current, next: null, progressPct: 100, pointsToNext: 0 };
  }
  const span = Math.max(1, next.minPoints - current.minPoints);
  const progress = Math.min(100, Math.max(0, ((accumulatedPoints - current.minPoints) / span) * 100));
  return {
    current,
    next,
    progressPct: Math.round(progress),
    pointsToNext: Math.max(0, next.minPoints - accumulatedPoints),
  };
}

/**
 * El nivel del negocio es el MENOR entre el criterio de unidades anuales y el % de registro.
 */
export function calculateBusinessLevel(annualUnits: number, registrationPct: number): {
  current: BusinessLevel | null;
  byUnits: BusinessLevel | null;
  byPct: BusinessLevel | null;
  next: BusinessLevel;
  canRequestBenefits: boolean;
} {
  let unitsIdx = -1;
  let pctIdx = -1;
  BUSINESS_LEVELS.forEach((lvl, i) => {
    if (annualUnits >= lvl.minUnits) unitsIdx = i;
    if (registrationPct >= lvl.minRegistrationPct) pctIdx = i;
  });
  const effectiveIdx = Math.min(unitsIdx, pctIdx);
  const current = effectiveIdx >= 0 ? BUSINESS_LEVELS[effectiveIdx] : null;
  const next = BUSINESS_LEVELS[Math.min(BUSINESS_LEVELS.length - 1, effectiveIdx + 1)];
  return {
    current,
    byUnits: unitsIdx >= 0 ? BUSINESS_LEVELS[unitsIdx] : null,
    byPct: pctIdx >= 0 ? BUSINESS_LEVELS[pctIdx] : null,
    next,
    canRequestBenefits: registrationPct >= 80,
  };
}

export const INITIAL_ACCELERATORS: Accelerator[] = [
  {
    id: 'acc-agm-2x',
    title: 'Doble de puntos en AGM',
    batteryType: 'AGM',
    condition: 'Todas las activaciones de baterías AGM registradas por QR suman 120 puntos en lugar de 60.',
    multiplier: 2,
    validity: 'Vigente del 01/12/2026 al 31/12/2026',
    active: true,
  },
  {
    id: 'acc-efb-ene',
    title: 'Impulso Start-Stop EFB',
    batteryType: 'EFB',
    condition: 'Por cada 5 activaciones EFB consecutivas en el mes se acredita un bono adicional de 90 puntos.',
    multiplier: 1.5,
    validity: 'Próxima vigencia: 01/01/2027 al 31/01/2027',
    active: false,
  },
  {
    id: 'acc-mant',
    title: 'Mes del mantenimiento preventivo',
    condition: 'Completar el control de 6 meses dentro de plazo asegura la vigencia extendida de garantía.',
    multiplier: 1,
    validity: 'Campaña informativa permanente',
    active: false,
  },
];

export const WARRANTY_CHECK_ITEMS: WarrantyCheckItem[] = [
  { id: 'fuga-desfogue', label: 'Fuga por desfogue', disqualifies: true, hint: 'Evidencia de derrame por válvula o respiradero.' },
  { id: 'carga-baja', label: 'Carga baja', disqualifies: false, hint: 'Voltaje menor a 12,4 V; requiere recarga de evaluación.' },
  { id: 'fuga-sellado', label: 'Fuga en sellado', disqualifies: false, hint: 'Defecto en unión de tapa y caja (posible fábrica).' },
  { id: 'vaso-circuitado', label: 'Vaso circuitado', disqualifies: false, hint: 'Falla interna de celda detectada en prueba de descarga.' },
  { id: 'vastago-vacio', label: 'Vástago vacío', disqualifies: true, hint: 'Falta de mantenimiento o nivel no atendido.' },
  { id: 'bornes-mal', label: 'Bornes en mal estado', disqualifies: true, hint: 'Golpe, derretimiento o sulfatación severa externa.' },
  { id: 'caja-rota', label: 'Caja o tapa rota', disqualifies: true, hint: 'Daño mecánico o impacto en la carcasa.' },
  { id: 'odometro-danado', label: 'Contador de km dañado', disqualifies: true, hint: 'No permite verificar el recorrido real del vehículo.' },
  { id: 'electrolito-contam', label: 'Electrolito contaminado', disqualifies: true, hint: 'Presencia de agua no destilada o aditivos ajenos.' },
  { id: 'instalacion-inaprop', label: 'Instalación inapropiada', disqualifies: true, hint: 'Sujeción incorrecta o polaridad invertida.' },
  { id: 'electrolito-bajo', label: 'Electrolito bajo', disqualifies: true, hint: 'Nivel por debajo de las placas internas.' },
  { id: 'placas-sulfatadas', label: 'Placas sulfatadas', disqualifies: true, hint: 'Descarga prolongada sin recarga oportuna.' },
  { id: 'recalentamiento', label: 'Recalentamiento', disqualifies: true, hint: 'Deformación térmica o temperatura excesiva de alternador.' },
  { id: 'sobrecarga', label: 'Sobrecarga', disqualifies: true, hint: 'Regulador fuera de rango superior a 14,8 V.' },
];

export const QR_BATTERY_SAMPLES: QrBatterySample[] = [
  { serial: 'BE-AGM-26-841902', batteryType: 'AGM', batteryModel: 'Batería Ecuador AGM 75 Ah L3', lot: 'Lote 26-Q4A' },
  { serial: 'BE-EFB-26-509211', batteryType: 'EFB', batteryModel: 'Batería Ecuador EFB 65 Ah Start-Stop', lot: 'Lote 26-Q4B' },
  { serial: 'BE-MP-26-392844', batteryType: 'MP', batteryModel: 'Batería Ecuador Mega Power 80 Ah', lot: 'Lote 26-Q3C' },
  { serial: 'BE-HD-26-112945', batteryType: 'HD', batteryModel: 'Batería Ecuador Heavy Duty 70 Ah', lot: 'Lote 26-Q4A' },
  { serial: 'BE-HP-26-773018', batteryType: 'HP', batteryModel: 'Batería Ecuador High Power 55 Ah', lot: 'Lote 26-Q4D' },
];

export const VEHICLE_DIRECTORY: VehicleLookup[] = [
  { plate: 'PBA-4821', vehicle: 'Chevrolet D-Max 2.5 CRDI', vehicleYear: 2022, clientName: 'Marco Andrade Paredes', clientPhone: '0990001420', lastKm: 42300 },
  { plate: 'GTR-9034', vehicle: 'Toyota Corolla Cross Hybrid', vehicleYear: 2024, clientName: 'Valeria Cedeño Mora', clientPhone: '0990002851', lastKm: 18500 },
  { plate: 'ABK-1572', vehicle: 'Kia Sportage 2.0 LX', vehicleYear: 2021, clientName: 'Jorge Salazar Quintero', clientPhone: '0990003904', lastKm: 61200 },
  { plate: 'PCE-7710', vehicle: 'Hyundai Tucson TL', vehicleYear: 2023, clientName: 'Gabriela Ríos Cevallos', clientPhone: '0990005112', lastKm: 29400 },
  { plate: 'GSB-3309', vehicle: 'Mazda CX-5 Touring', vehicleYear: 2020, clientName: 'Esteban Maldonado Vega', clientPhone: '0990006743', lastKm: 74800 },
];

export const DISTRIBUTOR_OPTIONS = [
  'AutoCentro Energía del Pacífico S.A.',
  'ElectroAutos de la Sierra Cía. Ltda.',
  'Distribuidora Potencia Austral',
  'Centro Técnico Voltaje Norte',
];

export const PROFILE_PRESETS: Record<UserRole, UserProfile> = {
  dependiente: {
    id: 'usr-dep-01',
    role: 'dependiente',
    cedula: '0999001122',
    fullName: 'Carlos Méndez Rojas',
    initials: 'CM',
    distributor: 'AutoCentro Energía del Pacífico S.A.',
    store: 'Sucursal Norte — Guayaquil',
    city: 'Guayaquil',
    phone: '0990001122',
    email: 'carlos.mendez@ejemplo-be.ec',
    birthDate: '1993-05-14',
    photoTone: 'rojo',
    acceptedRules: false,
    acceptedLopdp: false,
    profileCompleted: true,
    addresses: [
      {
        id: 'addr-1',
        label: 'Casa',
        street: 'Av. Los Álamos Mz 42, Solar 8',
        city: 'Guayaquil',
        province: 'Guayas',
        reference: 'Frente al parque comunal',
        isDefault: true,
      },
      {
        id: 'addr-2',
        label: 'Tienda',
        street: 'Av. de las Américas 210 y Calle 3ra',
        city: 'Guayaquil',
        province: 'Guayas',
        reference: 'Local 4, planta baja',
        isDefault: false,
      },
    ],
  },
  subdistribuidor: {
    id: 'usr-sub-01',
    role: 'subdistribuidor',
    cedula: '1799002233',
    fullName: 'Andrea Villacís Torres',
    initials: 'AV',
    distributor: 'ElectroAutos de la Sierra Cía. Ltda.',
    store: 'Punto Técnico Valle — Quito',
    city: 'Quito',
    phone: '0990002233',
    email: 'andrea.villacis@ejemplo-be.ec',
    birthDate: '1989-11-02',
    photoTone: 'amarillo',
    acceptedRules: false,
    acceptedLopdp: false,
    profileCompleted: true,
    addresses: [
      {
        id: 'addr-sub-1',
        label: 'Local principal',
        street: 'Av. General Rumiñahui 1145',
        city: 'Quito',
        province: 'Pichincha',
        reference: 'Sector San Rafael',
        isDefault: true,
      },
    ],
  },
  distribuidor: {
    id: 'usr-dis-01',
    role: 'distribuidor',
    cedula: '0999003344',
    fullName: 'Diego Zambrano León',
    initials: 'DZ',
    distributor: 'AutoCentro Energía del Pacífico S.A.',
    store: 'Casa Matriz — Guayaquil',
    city: 'Guayaquil',
    phone: '0990003344',
    email: 'diego.zambrano@ejemplo-be.ec',
    birthDate: '1982-08-21',
    photoTone: 'gris',
    acceptedRules: false,
    acceptedLopdp: false,
    profileCompleted: true,
    inviteCode: 'BE-PAC-2026',
    addresses: [
      {
        id: 'addr-dis-1',
        label: 'Matriz',
        street: 'Km 4,5 Vía a Daule, Parque Industrial',
        city: 'Guayaquil',
        province: 'Guayas',
        reference: 'Bodega 12',
        isDefault: true,
      },
    ],
  },
  mayorista: {
    id: 'usr-may-01',
    role: 'mayorista',
    cedula: '0199004455',
    fullName: 'Sofía Espinosa Bravo',
    initials: 'SE',
    distributor: 'Distribuidora Potencia Austral',
    store: 'Oficina Central — Cuenca',
    city: 'Cuenca',
    phone: '0990004455',
    email: 'sofia.espinosa@ejemplo-be.ec',
    birthDate: '1985-03-19',
    photoTone: 'rojo',
    acceptedRules: false,
    acceptedLopdp: false,
    profileCompleted: true,
    addresses: [
      {
        id: 'addr-may-1',
        label: 'Oficina',
        street: 'Av. España 890 y Gil Ramírez Dávalos',
        city: 'Cuenca',
        province: 'Azuay',
        reference: 'Edificio Sur, piso 2',
        isDefault: true,
      },
    ],
  },
  detallista: {
    id: 'usr-det-01',
    role: 'detallista',
    cedula: '1399005566',
    fullName: 'Luis Cárdenas Mera',
    initials: 'LC',
    distributor: 'Centro Técnico Voltaje Norte',
    store: 'Baterías y Servicios Portoviejo',
    city: 'Portoviejo',
    phone: '0990005566',
    email: 'luis.cardenas@ejemplo-be.ec',
    birthDate: '1988-01-27',
    photoTone: 'amarillo',
    acceptedRules: false,
    acceptedLopdp: false,
    profileCompleted: true,
    addresses: [
      {
        id: 'addr-det-1',
        label: 'Taller',
        street: 'Av. Manabí 410 y Calle América',
        city: 'Portoviejo',
        province: 'Manabí',
        reference: 'Junto al redondel',
        isDefault: true,
      },
    ],
  },
};

export const INITIAL_WARRANTIES: WarrantyRecord[] = [
  {
    id: 'gar-001',
    serial: 'BE-AGM-26-712041',
    batteryType: 'AGM',
    batteryModel: 'Batería Ecuador AGM 75 Ah L3',
    plate: 'GTR-9034',
    vehicle: 'Toyota Corolla Cross Hybrid',
    vehicleYear: 2024,
    clientName: 'Valeria Cedeño Mora',
    clientPhone: '0990002851',
    activationDate: '2026-12-08',
    activationKm: 16200,
    warrantyMonths: 30,
    warrantyKm: 100000,
    pointsAwarded: 120,
    multiplierApplied: 2,
    branch: 'Sucursal Norte',
    registeredBy: 'Carlos Méndez Rojas',
    maintenances: [
      {
        id: 'mnt-001',
        date: '2026-12-18',
        km: 18500,
        voltage: '12,7 V',
        notes: 'Control preventivo inicial. Bornes limpios y carga nominal.',
        technician: 'Carlos Méndez Rojas',
      },
    ],
  },
  {
    id: 'gar-002',
    serial: 'BE-EFB-26-441802',
    batteryType: 'EFB',
    batteryModel: 'Batería Ecuador EFB 65 Ah Start-Stop',
    plate: 'PCE-7710',
    vehicle: 'Hyundai Tucson TL',
    vehicleYear: 2023,
    clientName: 'Gabriela Ríos Cevallos',
    clientPhone: '0990005112',
    activationDate: '2026-09-14',
    activationKm: 22100,
    warrantyMonths: 24,
    warrantyKm: 85000,
    pointsAwarded: 60,
    multiplierApplied: 1,
    branch: 'Sucursal Centro',
    registeredBy: 'María José Quiñónez',
    maintenances: [
      {
        id: 'mnt-002',
        date: '2026-11-20',
        km: 26800,
        voltage: '12,5 V',
        notes: 'Revisión de alternador en 14,1 V. Sin novedades.',
        technician: 'Carlos Méndez Rojas',
      },
    ],
  },
  {
    id: 'gar-003',
    serial: 'BE-HD-26-290118',
    batteryType: 'HD',
    batteryModel: 'Batería Ecuador Heavy Duty 70 Ah',
    plate: 'PBA-4821',
    vehicle: 'Chevrolet D-Max 2.5 CRDI',
    vehicleYear: 2022,
    clientName: 'Marco Andrade Paredes',
    clientPhone: '0990001420',
    activationDate: '2026-05-03',
    activationKm: 31500,
    warrantyMonths: 18,
    warrantyKm: 60000,
    pointsAwarded: 30,
    multiplierApplied: 1,
    branch: 'Sucursal Norte',
    registeredBy: 'Carlos Méndez Rojas',
    maintenances: [],
  },
  {
    id: 'gar-004',
    serial: 'BE-MP-25-998123',
    batteryType: 'MP',
    batteryModel: 'Batería Ecuador Mega Power 80 Ah',
    plate: 'ABK-1572',
    vehicle: 'Kia Sportage 2.0 LX',
    vehicleYear: 2021,
    clientName: 'Jorge Salazar Quintero',
    clientPhone: '0990003904',
    activationDate: '2025-11-22',
    activationKm: 45000,
    warrantyMonths: 24,
    warrantyKm: 80000,
    pointsAwarded: 60,
    multiplierApplied: 1,
    branch: 'Sucursal Sur',
    registeredBy: 'Kevin Loor Castillo',
    maintenances: [
      {
        id: 'mnt-003',
        date: '2026-05-25',
        km: 53400,
        voltage: '12,6 V',
        notes: 'Mantenimiento de 6 meses conforme.',
        technician: 'Kevin Loor Castillo',
      },
      {
        id: 'mnt-004',
        date: '2026-11-28',
        km: 61200,
        voltage: '12,4 V',
        notes: 'Limpieza de terminales y ajuste de soporte.',
        technician: 'Carlos Méndez Rojas',
      },
    ],
  },
];

/**
 * Movimientos consistentes:
 * Acumulados = 6.240 pts (Categoría: Full Equipo 5.001 - 6.500)
 * Canjeados  = 1.950 pts
 * Disponibles = 6.240 - 1.950 = 4.290 pts
 */
export const INITIAL_MOVEMENTS: PointMovement[] = [
  { id: 'mov-01', date: '2026-12-08', type: 'bonus', description: 'Activación QR AGM (acelerador 2x)', reference: 'BE-AGM-26-712041', points: 120 },
  { id: 'mov-02', date: '2026-12-04', type: 'earn', description: 'Activación QR Mega Power', reference: 'BE-MP-26-662014', points: 60 },
  { id: 'mov-03', date: '2026-12-02', type: 'earn', description: 'Activación QR SHD', reference: 'BE-SHD-26-501122', points: 40 },
  { id: 'mov-04', date: '2026-11-18', type: 'redeem', description: 'Canje: Cafetera programable 12 tazas', reference: 'ORD-BE-2026-0412', points: -1350 },
  { id: 'mov-05', date: '2026-11-10', type: 'earn', description: 'Resumen acumulado octubre 2026', reference: 'CIERRE-10-2026', points: 1120 },
  { id: 'mov-06', date: '2026-10-05', type: 'redeem', description: 'Canje: Bono de combustible $20', reference: 'ORD-BE-2026-0289', points: -600 },
  { id: 'mov-07', date: '2026-09-28', type: 'earn', description: 'Histórico acumulado 2026 (enero–septiembre)', reference: 'SALDO-INICIAL-2026', points: 4900 },
];

export const INITIAL_ORDERS: RedemptionOrder[] = [
  {
    id: 'ord-01',
    orderNumber: 'ORD-BE-2026-0412',
    date: '2026-11-18',
    estimatedBusinessDays: 20,
    status: 'En camino',
    totalPoints: 1350,
    items: [
      {
        productId: 'prod-06',
        name: 'Cafetera programable 12 tazas',
        brand: 'Hamilton Beach',
        quantity: 1,
        pointsEach: 1350,
      },
    ],
    addressLabel: 'Casa',
    addressText: 'Av. Los Álamos Mz 42, Solar 8, Guayaquil',
  },
  {
    id: 'ord-02',
    orderNumber: 'ORD-BE-2026-0289',
    date: '2026-10-05',
    estimatedBusinessDays: 20,
    status: 'Entregado',
    totalPoints: 600,
    items: [
      {
        productId: 'prod-04',
        name: 'Bono de combustible $20',
        brand: 'Estaciones Aliadas',
        quantity: 1,
        pointsEach: 600,
      },
    ],
    addressLabel: 'Tienda',
    addressText: 'Av. de las Américas 210 y Calle 3ra, Guayaquil',
    survey: {
      easeRating: 5,
      catalogRating: 4,
      comment: 'Llegó dentro del plazo acordado.',
      submittedAt: '2026-10-28',
    },
  },
];

function buildTenQuestions(topic: 'agm' | 'garantia' | 'alternador') {
  if (topic === 'agm') {
    return [
      { id: 'q1', question: '¿Qué significa la sigla AGM en baterías automotrices?', options: ['Absorbent Glass Mat', 'Active Grid Module', 'Advanced Gas Motor', 'Auto Grade Metal'], correctIndex: 0 },
      { id: 'q2', question: '¿Cuál es el voltaje en reposo esperado de una batería de 12 V cargada?', options: ['11,2 V', '12,6 V', '13,9 V', '15,1 V'], correctIndex: 1 },
      { id: 'q3', question: '¿En qué tipo de vehículos se recomienda principalmente AGM?', options: ['Solo motocicletas', 'Vehículos con Start-Stop avanzado y alta demanda eléctrica', 'Bicicletas asistidas', 'Remolques sin energía'], correctIndex: 1 },
      { id: 'q4', question: '¿Qué ventaja ofrece el separador de fibra de vidrio absorbente?', options: ['Permite abrir las celdas cada semana', 'Retiene el electrolito y evita derrames', 'Duplica el tamaño físico', 'Elimina el uso de bornes'], correctIndex: 1 },
      { id: 'q5', question: '¿Cuál es la garantía estándar configurada para AGM en este programa?', options: ['6 meses', '12 meses', '18 meses', '30 meses'], correctIndex: 3 },
      { id: 'q6', question: '¿Qué debe evitarse al cargar una batería AGM?', options: ['Usar cargadores inteligentes', 'Sobrecargar por encima de 14,8 V', 'Limpiar terminales', 'Revisar el estado del alternador'], correctIndex: 1 },
      { id: 'q7', question: '¿Qué herramienta permite registrar la garantía en tienda?', options: ['Correo postal', 'Escaneo de código QR en la app', 'Llamada a radio', 'Planilla física únicamente'], correctIndex: 1 },
      { id: 'q8', question: '¿Qué causa frecuente reduce la vida útil de una AGM?', options: ['Instalación con sujeción firme', 'Descargas profundas prolongadas', 'Revisión periódica de voltaje', 'Uso en climas templados'], correctIndex: 1 },
      { id: 'q9', question: '¿Cuántos puntos base otorga registrar una batería AGM?', options: ['20 puntos', '30 puntos', '60 puntos', '100 puntos'], correctIndex: 2 },
      { id: 'q10', question: 'Con el acelerador mensual 2x activo, ¿cuántos puntos suma una AGM?', options: ['60 puntos', '90 puntos', '120 puntos', '180 puntos'], correctIndex: 2 },
    ];
  }
  if (topic === 'garantia') {
    return [
      { id: 'g1', question: '¿Qué dato del vehículo es obligatorio para activar la garantía?', options: ['Color del tapiz', 'Placa y kilometraje', 'Número de radio', 'Marca de neumáticos'], correctIndex: 1 },
      { id: 'g2', question: '¿Cuál de estas condiciones descalifica la garantía de fábrica?', options: ['Vaso circuitado', 'Fuga en sellado', 'Caja o tapa rota por golpe', 'Carga baja inicial'], correctIndex: 2 },
      { id: 'g3', question: '¿Qué se verifica en el contador de kilómetros del vehículo?', options: ['Que esté limpio', 'Que funcione para validar el recorrido real', 'Que sea digital', 'Que tenga pantalla a color'], correctIndex: 1 },
      { id: 'g4', question: 'Si los bornes están derretidos por mala instalación, el caso suele ser:', options: ['Rechazado por daño externo', 'Aprobado automático al 100 %', 'Doble garantía', 'Sin revisión'], correctIndex: 0 },
      { id: 'g5', question: '¿Para qué sirve la lista de verificación física?', options: ['Aumentar el precio', 'Documentar de forma objetiva el estado de la batería', 'Cambiar el modelo', 'Omitir el historial'], correctIndex: 1 },
      { id: 'g6', question: '¿Qué opción puede evaluarse cuando una garantía es rechazada?', options: ['Borrar la cuenta', 'Garantía comercial según política', 'Duplicar el serial', 'Ignorar al cliente'], correctIndex: 1 },
      { id: 'g7', question: '¿Cuándo se recomienda realizar mantenimientos preventivos?', options: ['Nunca', 'Cada 6 meses o según pauta del programa', 'Solo al cambiar llantas', 'Cada 5 años'], correctIndex: 1 },
      { id: 'g8', question: '¿Qué ocurre con el electrolito contaminado?', options: ['Mejora la capacidad', 'Descalifica la garantía de fábrica', 'No afecta la batería', 'Extiende la cobertura'], correctIndex: 1 },
      { id: 'g9', question: '¿Cómo se entrega la información de vehículo y cliente al buscar placa?', options: ['Se completa automáticamente en el formulario', 'Se borra la serie', 'Se cierra la sesión', 'Se descarga un PDF externo'], correctIndex: 0 },
      { id: 'g10', question: '¿Las capacitaciones mensuales otorgan puntos canjeables?', options: ['Sí, 500 puntos', 'No, otorgan certificado descargable', 'Sí, 120 puntos', 'Solo los lunes'], correctIndex: 1 },
    ];
  }
  return [
    { id: 'a1', question: '¿Cuál es el rango típico de voltaje del alternador con motor encendido?', options: ['10,0 a 11,5 V', '13,8 a 14,5 V', '16,0 a 17,5 V', '18,0 a 20,0 V'], correctIndex: 1 },
    { id: 'a2', question: 'Un voltaje superior a 14,8 V continuo indica riesgo de:', options: ['Subcarga', 'Sobrecarga', 'Falta de combustible', 'Corte de frenos'], correctIndex: 1 },
    { id: 'a3', question: '¿Qué herramienta básica se usa para medir el voltaje en bornes?', options: ['Calibrador de llantas', 'Multímetro digital', 'Llave de ruedas', 'Termómetro ambiental'], correctIndex: 1 },
    { id: 'a4', question: '¿Qué efecto tiene una batería descargada sobre el sistema de arranque?', options: ['Aumenta la potencia', 'Dificulta el giro del motor de arranque', 'Ahorra gasolina', 'No tiene efecto'], correctIndex: 1 },
    { id: 'a5', question: 'Antes de desconectar la batería se recomienda:', options: ['Apagar el encendido y accesorios', 'Acelerar a fondo', 'Encender luces altas', 'Dejar el radio al máximo'], correctIndex: 0 },
    { id: 'a6', question: '¿Qué debe revisarse en las correas del alternador?', options: ['Color de pintura', 'Tensión y desgaste', 'Fecha de compra del auto', 'Número de pasajeros'], correctIndex: 1 },
    { id: 'a7', question: 'La sulfatación leve en terminales se corrige mediante:', options: ['Golpes con martillo', 'Limpieza adecuada y ajuste correcto', 'Pintura en aerosol', 'Agua salada'], correctIndex: 1 },
    { id: 'a8', question: '¿Qué ocurre si un accesorio consume corriente con el auto apagado?', options: ['Consumo parásito que descarga la batería', 'Carga rápida', 'Mayor garantía', 'Ningún efecto'], correctIndex: 0 },
    { id: 'a9', question: 'Al instalar una batería nueva, el terminal que se conecta primero suele ser:', options: ['Negativo', 'Positivo', 'Cualquiera al mismo tiempo', 'Ninguno'], correctIndex: 1 },
    { id: 'a10', question: '¿Cuál es el objetivo del diagnóstico eléctrico previo al cambio?', options: ['Demorar la venta', 'Confirmar si la falla es batería o sistema de carga', 'Eliminar el QR', 'Evitar registrar placa'], correctIndex: 1 },
  ];
}

export const TRAINING_MODULES: TrainingModule[] = [
  {
    id: 'cap-dic-2026',
    month: 'Diciembre 2026',
    title: 'Tecnología AGM y vehículos Start-Stop',
    duration: '12 min',
    summary: 'Características constructivas, diagnóstico rápido en mostrador y buenas prácticas de activación por QR.',
    keyPoints: [
      'Identificación correcta de aplicaciones Start-Stop.',
      'Diferencias clave entre EFB y AGM en ciclos de descarga.',
      'Recomendaciones de carga y voltaje máximo permitido.',
    ],
    questions: buildTenQuestions('agm'),
  },
  {
    id: 'cap-nov-2026',
    month: 'Noviembre 2026',
    title: 'Protocolo de reconocimiento de garantías',
    duration: '15 min',
    summary: 'Revisión de la lista física de 14 puntos, lectura de odómetro y diferenciación entre defecto y daño externo.',
    keyPoints: [
      'Validación de placa, kilometraje e historial de mantenimiento.',
      'Criterios objetivos para aceptar, rechazar o derivar a garantía comercial.',
      'Registro fotográfico y comunicación clara al cliente final.',
    ],
    questions: buildTenQuestions('garantia'),
  },
  {
    id: 'cap-oct-2026',
    month: 'Octubre 2026',
    title: 'Diagnóstico del sistema de carga y alternador',
    duration: '10 min',
    summary: 'Pruebas básicas con multímetro para detectar sobrecarga, subcarga y consumos parásitos en el vehículo.',
    keyPoints: [
      'Rangos normales en reposo y con motor encendido.',
      'Impacto del regulador defectuoso en las placas internas.',
      'Instalación segura y orden de conexión de terminales.',
    ],
    questions: buildTenQuestions('alternador'),
  },
];

export const BENEFIT_ITEMS: BenefitItem[] = [
  { id: 'ben-01', category: 'Branding local', name: 'Fachada y letrero luminoso', description: 'Adecuación visual del frente del local con lineamientos oficiales.', minLevel: 'bronce', deliveryEstimate: '25 días hábiles' },
  { id: 'ben-02', category: 'Branding local', name: 'Señalética de bahía de instalación', description: 'Placas acrílicas informativas para el área técnica y recepción.', minLevel: 'plata', deliveryEstimate: '18 días hábiles' },
  { id: 'ben-03', category: 'Pauta digital', name: 'Campaña geolocalizada en redes', description: 'Anuncios segmentados en tu ciudad destacando punto de venta autorizado.', minLevel: 'plata', deliveryEstimate: '10 días hábiles' },
  { id: 'ben-04', category: 'Pauta digital', name: 'Ficha optimizada y piezas mensuales', description: 'Paquete de gráficos editables aprobados para WhatsApp y estados.', minLevel: 'bronce', deliveryEstimate: '7 días hábiles' },
  { id: 'ben-05', category: 'Material POP', name: 'Exhibidor modular para 6 baterías', description: 'Estructura metálica resistente con cabecera gráfica.', minLevel: 'oro', deliveryEstimate: '20 días hábiles' },
  { id: 'ben-06', category: 'Material POP', name: 'Kit de mostrador y porta QR', description: 'Habladores, banderolas y soportes para escaneo ágil de garantías.', minLevel: 'bronce', deliveryEstimate: '12 días hábiles' },
  { id: 'ben-07', category: 'Material POP', name: 'Uniformes técnicos bordados (set x 5)', description: 'Camisetas polo de trabajo con identidad corporativa vigente.', minLevel: 'oro', deliveryEstimate: '18 días hábiles' },
  { id: 'ben-08', category: 'Branding local', name: 'Renovación integral sala de espera', description: 'Vinilos, mobiliario liviano y pantalla informativa.', minLevel: 'diamante', deliveryEstimate: '35 días hábiles' },
];

export const TRAVEL_DESTINATIONS: TravelDestination[] = [
  {
    id: 'viaje-galapagos',
    name: 'Islas Galápagos',
    region: 'Ecuador · 4 días / 3 noches',
    unitsOverTarget: 300,
    totalSlots: 15,
    remainingSlots: 6,
    season: 'Abril 2027',
    requirements: [
      'Superar en +300 unidades la meta anual asignada.',
      'Mantener al menos 80 % de baterías registradas por QR.',
      'No registrar cuentas vencidas en el cierre anual.',
    ],
    includes: ['Pasajes ida y vuelta desde Quito o Guayaquil', 'Alojamiento y alimentación', 'Recorridos guiados autorizados'],
  },
  {
    id: 'viaje-punta-cana',
    name: 'Punta Cana',
    region: 'República Dominicana · 5 días / 4 noches',
    unitsOverTarget: 500,
    totalSlots: 10,
    remainingSlots: 4,
    season: 'Junio 2027',
    requirements: [
      'Superar en +500 unidades la meta anual asignada.',
      'Mantener al menos 85 % de baterías registradas por QR.',
      'Participación en al menos 1 convención regional.',
    ],
    includes: ['Vuelo internacional redondo', 'Resort todo incluido', 'Traslados aeropuerto — hotel'],
  },
];

export const INITIAL_BUSINESS: BusinessSnapshot = {
  annualPurchasedUnits: 3120,
  annualRegisteredUnits: 2621, // 84% -> nivel Oro en unidades (2.420), Plata en % (80%). Efectivo = Plata (menor de ambos)
  monthlyRegisteredUnits: 248,
  activeDependientes: 14,
  branches: [
    { id: 'br-1', name: 'Sucursal Norte', city: 'Guayaquil', purchasedUnits: 1180, registeredUnits: 1050, monthlyRegistered: 102, activeStaff: 6 },
    { id: 'br-2', name: 'Sucursal Centro', city: 'Guayaquil', purchasedUnits: 920, registeredUnits: 745, monthlyRegistered: 71, activeStaff: 4 },
    { id: 'br-3', name: 'Sucursal Sur', city: 'Guayaquil', purchasedUnits: 610, registeredUnits: 482, monthlyRegistered: 44, activeStaff: 2 },
    { id: 'br-4', name: 'Agencia Samborondón', city: 'Samborondón', purchasedUnits: 410, registeredUnits: 344, monthlyRegistered: 31, activeStaff: 2 },
  ],
  staff: [
    { id: 'st-1', name: 'Carlos Méndez Rojas', branch: 'Sucursal Norte', roleTitle: 'Especialista de mostrador', activationsMonth: 38, maintenancesMonth: 19, status: 'Activo' },
    { id: 'st-2', name: 'María José Quiñónez', branch: 'Sucursal Centro', roleTitle: 'Asesora técnica', activationsMonth: 31, maintenancesMonth: 14, status: 'Activo' },
    { id: 'st-3', name: 'Kevin Loor Castillo', branch: 'Sucursal Sur', roleTitle: 'Instalador certificado', activationsMonth: 27, maintenancesMonth: 12, status: 'Activo' },
    { id: 'st-4', name: 'Paola Intriago Vélez', branch: 'Sucursal Norte', roleTitle: 'Asesora de ventas', activationsMonth: 24, maintenancesMonth: 11, status: 'Activo' },
    { id: 'st-5', name: 'Bryan Saltos Vera', branch: 'Agencia Samborondón', roleTitle: 'Técnico junior', activationsMonth: 15, maintenancesMonth: 6, status: 'Pendiente' },
  ],
  monthlySeries: [
    { month: 'Jul', purchased: 460, registered: 368 },
    { month: 'Ago', purchased: 495, registered: 406 },
    { month: 'Sep', purchased: 510, registered: 433 },
    { month: 'Oct', purchased: 540, registered: 459 },
    { month: 'Nov', purchased: 555, registered: 483 },
    { month: 'Dic', purchased: 560, registered: 472 },
  ],
  benefitRequests: [
    {
      id: 'req-01',
      benefitId: 'ben-06',
      benefitName: 'Kit de mostrador y porta QR',
      category: 'Material POP',
      date: '2026-11-12',
      branch: 'Sucursal Norte',
      notes: 'Renovación de dos mostradores principales.',
      status: 'Entregada',
    },
    {
      id: 'req-02',
      benefitId: 'ben-03',
      benefitName: 'Campaña geolocalizada en redes',
      category: 'Pauta digital',
      date: '2026-12-03',
      branch: 'Todas las sucursales',
      notes: 'Campaña fin de año enfocada en línea AGM.',
      status: 'En evaluación',
    },
  ],
  appliedTripIds: [],
  clientAlerts: [
    { id: 'cli-01', plate: 'PBA-4821', vehicle: 'Chevrolet D-Max 2.5', ownerName: 'Marco Andrade Paredes', batteryModel: 'HD 70 Ah', activationDate: '2026-05-03', nextServiceDate: '2026-11-03', status: 'Mantenimiento vencido', kmLast: 42300 },
    { id: 'cli-02', plate: 'GSB-3309', vehicle: 'Mazda CX-5 Touring', ownerName: 'Esteban Maldonado Vega', batteryModel: 'HP 55 Ah', activationDate: '2024-06-18', nextServiceDate: '2026-12-20', status: 'Reposición sugerida', kmLast: 74800 },
    { id: 'cli-03', plate: 'GTR-9034', vehicle: 'Toyota Corolla Cross', ownerName: 'Valeria Cedeño Mora', batteryModel: 'AGM 75 Ah', activationDate: '2026-12-08', nextServiceDate: '2027-06-08', status: 'Al día', kmLast: 18500 },
    { id: 'cli-04', plate: 'PCE-7710', vehicle: 'Hyundai Tucson TL', ownerName: 'Gabriela Ríos Cevallos', batteryModel: 'EFB 65 Ah', activationDate: '2026-09-14', nextServiceDate: '2027-03-14', status: 'Al día', kmLast: 29400 },
  ],
  communications: [
    {
      id: 'com-01',
      title: 'Acelerador diciembre: doble de puntos en AGM',
      date: '2026-12-01',
      category: 'Campaña',
      summary: 'Durante todo diciembre cada registro QR de la línea AGM otorga 120 puntos.',
      body: 'Informamos a toda la red comercial que del 1 al 31 de diciembre de 2026 las activaciones válidas de baterías AGM multiplican por dos los puntos base acreditados al dependiente.',
      read: false,
    },
    {
      id: 'com-02',
      title: 'Cierre de calificación para viajes 2027',
      date: '2026-11-24',
      category: 'Programa',
      summary: 'Verifica tu porcentaje de registro QR antes del 31 de diciembre.',
      body: 'Para postular a los destinos Galápagos (+300 unidades) y Punta Cana (+500 unidades) se evaluará tanto el excedente sobre la meta anual como el porcentaje mínimo de baterías registradas.',
      read: false,
    },
    {
      id: 'com-03',
      title: 'Nueva guía de verificación física de 14 puntos',
      date: '2026-11-10',
      category: 'Producto',
      summary: 'Actualización del protocolo de reconocimiento de garantías en la aplicación.',
      body: 'Todas las evaluaciones de garantía deben documentar el estado de carga, sellado, bornes, caja y odómetro directamente desde el módulo de Garantías.',
      read: true,
    },
  ],
};

export const FAQ_ITEMS = [
  {
    q: '¿Los puntos vencen al final del año?',
    a: 'Sí. Los puntos disponibles tienen fecha de corte el 31 de diciembre de cada año según el reglamento vigente del programa.',
  },
  {
    q: '¿Si canjeo un premio baja mi categoría?',
    a: 'No. Tu categoría se calcula únicamente sobre el total de puntos acumulados, por lo que canjear premios nunca reduce tu categoría.',
  },
  {
    q: '¿Cuál es el plazo estimado de entrega de los canjes?',
    a: 'El plazo estándar de entrega es de 20 días hábiles desde la confirmación de la orden. Las tarjetas digitales llegan en menor tiempo.',
  },
  {
    q: '¿Las capacitaciones mensuales suman puntos?',
    a: 'No. Las capacitaciones permiten aprobar un examen de 10 preguntas (con 1 reintento) y descargar tu certificado oficial.',
  },
  {
    q: '¿Cómo se determina el nivel de mi negocio en el Club?',
    a: 'Se evalúan dos criterios: unidades compradas al año y porcentaje de registro QR. Tu nivel final es el menor de ambos criterios.',
  },
];
