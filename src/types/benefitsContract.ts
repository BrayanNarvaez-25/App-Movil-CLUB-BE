export type ModoPlan = 'monto' | 'categoria';
export type Categoria =
  | 'branding'
  | 'pauta_digital'
  | 'material_pop'
  | 'soporte_capacitacion'
  | 'experiencias_viajes';
export type EstadoEjecucion = 'registrada' | 'validada' | 'anulada';
export type TipoPeriodo = 'mes' | 'subperiodo' | 'evento';
export type NivelBeneficio = 'Bronce' | 'Plata' | 'Oro' | 'Diamante';

export interface PlanBeneficios {
  clienteId: string;
  anio: number;
  modo: ModoPlan;
  montoMensual: number;
  porCategoria?: Partial<Record<Categoria, number>>;
  origen: 'nivel' | 'personalizado';
}

export interface MontoPorNivel {
  nivel: NivelBeneficio;
  perfil: string;
  montoMensual: number;
}

export interface Local {
  id: string;
  clienteId: string;
  nombre: string;
  ciudad: string;
}

export interface Periodo {
  id: string;
  tipo: TipoPeriodo;
  nombre: string;
  desde: string;
  hasta: string;
  estado: 'abierto' | 'en_ajuste' | 'cerrado';
  saldoTrasladado?: number;
}

export interface Campana {
  id: string;
  periodoId: string;
  nombre: string;
  categoria: Categoria;
  montoPlanificado: number;
  clienteIds: string[];
  estado: 'planificada' | 'en_curso' | 'finalizada';
}

export interface Ejecucion {
  id: string;
  periodoId: string;
  clienteId: string;
  localId: string;
  campanaId?: string;
  categoria: Categoria;
  fecha: string;
  descripcion: string;
  monto: number;
  evidencia?: { nombre: string; tipo: 'imagen' | 'pdf' };
  estado: EstadoEjecucion;
  motivoAnulacion?: string;
  registradoPor: string;
}

export const CATEGORIA_LABELS: Record<Categoria, string> = {
  branding: 'Branding local',
  pauta_digital: 'Pauta digital',
  material_pop: 'Material POP',
  soporte_capacitacion: 'Soporte y capacitación',
  experiencias_viajes: 'Experiencias y viajes',
};
