import type { UserRole } from '../types';
import type {
  Ejecucion,
  Local,
  MontoPorNivel,
  NivelBeneficio,
  Periodo,
  PlanBeneficios,
} from '../types/benefitsContract';

export const MONTOS_POR_NIVEL: MontoPorNivel[] = [
  { nivel: 'Bronce', perfil: 'Distribuidor', montoMensual: 450 },
  { nivel: 'Plata', perfil: 'Distribuidor', montoMensual: 800 },
  { nivel: 'Oro', perfil: 'Distribuidor', montoMensual: 1200 },
  { nivel: 'Diamante', perfil: 'Distribuidor', montoMensual: 1550 },
  { nivel: 'Bronce', perfil: 'Mayorista', montoMensual: 450 },
  { nivel: 'Plata', perfil: 'Mayorista', montoMensual: 800 },
  { nivel: 'Oro', perfil: 'Mayorista', montoMensual: 1200 },
  { nivel: 'Diamante', perfil: 'Mayorista', montoMensual: 1550 },
  { nivel: 'Bronce', perfil: 'Detallista', montoMensual: 450 },
  { nivel: 'Plata', perfil: 'Detallista', montoMensual: 800 },
  { nivel: 'Oro', perfil: 'Detallista', montoMensual: 1200 },
  { nivel: 'Diamante', perfil: 'Detallista', montoMensual: 1550 },
];

export const PERIODOS_BENEFICIOS: Periodo[] = [
  { id: 'per-2026-12', tipo: 'mes', nombre: 'Diciembre 2026', desde: '2026-12-01', hasta: '2026-12-31', estado: 'abierto' },
  { id: 'per-2026-11', tipo: 'mes', nombre: 'Noviembre 2026', desde: '2026-11-01', hasta: '2026-11-30', estado: 'en_ajuste' },
  { id: 'per-2026-10', tipo: 'mes', nombre: 'Octubre 2026', desde: '2026-10-01', hasta: '2026-10-31', estado: 'cerrado', saldoTrasladado: 120 },
];

export const ROLE_TO_CLIENTE_ID: Partial<Record<UserRole, string>> = {
  distribuidor: 'cli-dist-01',
  mayorista: 'cli-may-01',
  detallista: 'cli-det-01',
};

export const ROLE_CURRENT_LEVEL: Partial<Record<UserRole, NivelBeneficio>> = {
  distribuidor: 'Oro',
  mayorista: 'Plata',
  detallista: 'Bronce',
};

export const PLANES_BENEFICIOS: PlanBeneficios[] = [
  {
    clienteId: 'cli-dist-01',
    anio: 2026,
    modo: 'categoria',
    montoMensual: 1550,
    porCategoria: {
      branding: 550,
      pauta_digital: 450,
      material_pop: 300,
      soporte_capacitacion: 150,
      experiencias_viajes: 100,
    },
    origen: 'personalizado',
  },
  {
    clienteId: 'cli-may-01',
    anio: 2026,
    modo: 'monto',
    montoMensual: 800,
    origen: 'nivel',
  },
  {
    clienteId: 'cli-det-01',
    anio: 2026,
    modo: 'categoria',
    montoMensual: 450,
    porCategoria: {
      branding: 200,
      material_pop: 150,
      pauta_digital: 100,
    },
    origen: 'nivel',
  },
];

export const LOCALES_BENEFICIOS: Local[] = [
  { id: 'loc-01', clienteId: 'cli-dist-01', nombre: 'Sucursal Norte', ciudad: 'Quito' },
  { id: 'loc-02', clienteId: 'cli-dist-01', nombre: 'Sucursal Sur', ciudad: 'Quito' },
  { id: 'loc-03', clienteId: 'cli-dist-01', nombre: 'Sucursal Kennedy', ciudad: 'Guayaquil' },
  { id: 'loc-04', clienteId: 'cli-may-01', nombre: 'Bodega Central', ciudad: 'Guayaquil' },
  { id: 'loc-05', clienteId: 'cli-may-01', nombre: 'Centro Logístico Durán', ciudad: 'Durán' },
  { id: 'loc-06', clienteId: 'cli-det-01', nombre: 'Local Matriz', ciudad: 'Cuenca' },
  { id: 'loc-07', clienteId: 'cli-det-01', nombre: 'Local Av. Américas', ciudad: 'Cuenca' },
];

export const EJECUCIONES_BENEFICIOS: Ejecucion[] = [
  {
    id: 'ej-01', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-01',
    categoria: 'branding', fecha: '2026-12-05', descripcion: 'Renovación de rótulo luminoso frontal y cenefa oficial',
    monto: 480, evidencia: { nombre: 'rotulo-norte-dic.jpg', tipo: 'imagen' }, estado: 'validada', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-02', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-02',
    categoria: 'pauta_digital', fecha: '2026-12-10', descripcion: 'Campaña geolocalizada en redes sociales zona sur Quito',
    monto: 420, evidencia: { nombre: 'reporte-pauta-sur.pdf', tipo: 'pdf' }, estado: 'validada', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-03', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-03',
    categoria: 'material_pop', fecha: '2026-12-14', descripcion: 'Instalación de exhibidor metálico y señalética de mostrador',
    monto: 290, evidencia: { nombre: 'exhibidor-kennedy.jpg', tipo: 'imagen' }, estado: 'registrada', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-04', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-01',
    categoria: 'soporte_capacitacion', fecha: '2026-12-16', descripcion: 'Jornada técnica de diagnóstico AGM para asesores',
    monto: 150, evidencia: { nombre: 'acta-capacitacion.pdf', tipo: 'pdf' }, estado: 'validada', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-05', periodoId: 'per-2026-12', clienteId: 'cli-dist-01', localId: 'loc-02',
    categoria: 'branding', fecha: '2026-12-17', descripcion: 'Vinil duplicado anulado por error de proveedor',
    monto: 180, estado: 'anulada', motivoAnulacion: 'Registro duplicado por proveedor externo', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-06', periodoId: 'per-2026-10', clienteId: 'cli-dist-01', localId: 'loc-01',
    categoria: 'branding', fecha: '2026-10-18', descripcion: 'Pintura corporativa de fachada y tótem exterior',
    monto: 980, evidencia: { nombre: 'fachada-oct.jpg', tipo: 'imagen' }, estado: 'validada', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-07', periodoId: 'per-2026-10', clienteId: 'cli-dist-01', localId: 'loc-03',
    categoria: 'pauta_digital', fecha: '2026-10-25', descripcion: 'Pauta digital cierre de mes Guayaquil',
    monto: 450, evidencia: { nombre: 'pauta-gye-oct.pdf', tipo: 'pdf' }, estado: 'validada', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-08', periodoId: 'per-2026-12', clienteId: 'cli-may-01', localId: 'loc-04',
    categoria: 'branding', fecha: '2026-12-08', descripcion: 'Señalética de andén y lona corporativa bodega central',
    monto: 520, evidencia: { nombre: 'lona-bodega.jpg', tipo: 'imagen' }, estado: 'validada', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-09', periodoId: 'per-2026-12', clienteId: 'cli-may-01', localId: 'loc-05',
    categoria: 'material_pop', fecha: '2026-12-15', descripcion: 'Kit de exhibidores para clientes mayoristas en Durán',
    monto: 210, evidencia: { nombre: 'kit-duran.pdf', tipo: 'pdf' }, estado: 'registrada', registradoPor: 'Marketing BE',
  },
  {
    id: 'ej-10', periodoId: 'per-2026-12', clienteId: 'cli-det-01', localId: 'loc-06',
    categoria: 'branding', fecha: '2026-12-11', descripcion: 'Microperforado corporativo para vitrina principal',
    monto: 190, evidencia: { nombre: 'vitrina-cuenca.jpg', tipo: 'imagen' }, estado: 'validada', registradoPor: 'Marketing BE',
  },
];
