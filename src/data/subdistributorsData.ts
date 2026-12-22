export interface SubdistributorRecord {
  id: string;
  name: string;
  ownerName: string;
  city: string;
  phone: string;
  enabled: boolean;
  active: boolean;
  warrantiesMonth: number;
  warrantiesYear: number;
  lastRegistrationDate: string;
  daysSinceLastRecord: number;
}

export const INITIAL_SUBDISTRIBUTORS: SubdistributorRecord[] = [
  {
    id: 'sub-01',
    name: 'Lubricadora y Baterías del Norte',
    ownerName: 'Patricio Cevallos',
    city: 'Quito',
    phone: '0991102201',
    enabled: true,
    active: true,
    warrantiesMonth: 42,
    warrantiesYear: 418,
    lastRegistrationDate: '2026-12-20',
    daysSinceLastRecord: 1,
  },
  {
    id: 'sub-02',
    name: 'TecniAuto Centro Sur',
    ownerName: 'Gabriela Espinoza',
    city: 'Guayaquil',
    phone: '0991102202',
    enabled: true,
    active: true,
    warrantiesMonth: 35,
    warrantiesYear: 364,
    lastRegistrationDate: '2026-12-19',
    daysSinceLastRecord: 2,
  },
  {
    id: 'sub-03',
    name: 'Energía Express Cuenca',
    ownerName: 'Fernando Ordoñez',
    city: 'Cuenca',
    phone: '0991102203',
    enabled: true,
    active: true,
    warrantiesMonth: 24,
    warrantiesYear: 279,
    lastRegistrationDate: '2026-12-17',
    daysSinceLastRecord: 4,
  },
  {
    id: 'sub-04',
    name: 'AutoEléctrico Ambato',
    ownerName: 'Verónica Paredes',
    city: 'Ambato',
    phone: '0991102204',
    enabled: true,
    active: false,
    warrantiesMonth: 0,
    warrantiesYear: 96,
    lastRegistrationDate: '2026-11-12',
    daysSinceLastRecord: 39,
  },
  {
    id: 'sub-05',
    name: 'Servicentro Costa Azul',
    ownerName: 'Diego Zambrano',
    city: 'Manta',
    phone: '0991102205',
    enabled: true,
    active: false,
    warrantiesMonth: 0,
    warrantiesYear: 74,
    lastRegistrationDate: '2026-10-28',
    daysSinceLastRecord: 54,
  },
];

export function buildSubdistributorsCsv(rows: SubdistributorRecord[]): string {
  const header = 'Subdistribuidor,Responsable,Ciudad,Habilitado,Activo,GarantiasMes,GarantiasAnio,UltimaActivacion,DiasSinRegistro';
  const lines = rows.map((r) =>
    [
      `"${r.name}"`,
      `"${r.ownerName}"`,
      r.city,
      r.enabled ? 'Si' : 'No',
      r.active ? 'Si' : 'No',
      r.warrantiesMonth,
      r.warrantiesYear,
      r.lastRegistrationDate,
      r.daysSinceLastRecord,
    ].join(',')
  );
  return [header, ...lines].join('\n');
}

export function getSubdistributorSummary(rows: SubdistributorRecord[]) {
  return {
    enabledCount: rows.filter((s) => s.enabled).length,
    activeCount: rows.filter((s) => s.active).length,
    monthTotal: rows.reduce((acc, s) => acc + s.warrantiesMonth, 0),
    alertCount: rows.filter((s) => s.daysSinceLastRecord > 30).length,
  };
}
