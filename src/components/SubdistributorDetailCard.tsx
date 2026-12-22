import { Users } from 'lucide-react';
import type { SubdistributorRecord } from '../data/subdistributorsData';

interface SubdistributorDetailCardProps {
  selected: SubdistributorRecord | null;
}

export function SubdistributorDetailCard({ selected }: SubdistributorDetailCardProps) {
  if (!selected) {
    return (
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 lg:col-span-5">
        <p className="text-[14px] text-[#878A8F]">
          Selecciona un subdistribuidor del ranking para ver su detalle completo.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 lg:col-span-5">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-[#FDB71A]">
          <Users className="h-5 w-5" strokeWidth={1.75} />
          <h3 className="font-display text-[22px] font-bold text-white">
            Detalle del subdistribuidor
          </h3>
        </div>
        <p className="text-[16px] font-bold text-white">{selected.name}</p>
        <div className="space-y-2 border-t border-[#2A2A2F] pt-3 text-[13px]">
          <p className="flex justify-between">
            <span className="text-[#878A8F]">Responsable</span>
            <span className="text-white">{selected.ownerName}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-[#878A8F]">Ciudad</span>
            <span className="text-white">{selected.city}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-[#878A8F]">Contacto</span>
            <span className="text-white tabular-nums">{selected.phone}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-[#878A8F]">Estado</span>
            <span className="font-semibold text-white">
              {selected.active ? 'Activo' : 'Sin actividad reciente'}
            </span>
          </p>
          <p className="flex justify-between">
            <span className="text-[#878A8F]">Garantías del mes</span>
            <span className="font-bold text-[#FDB71A] tabular-nums">
              {selected.warrantiesMonth}
            </span>
          </p>
          <p className="flex justify-between">
            <span className="text-[#878A8F]">Acumulado anual</span>
            <span className="text-white tabular-nums">{selected.warrantiesYear}</span>
          </p>
          <p className="flex justify-between">
            <span className="text-[#878A8F]">Último registro</span>
            <span className="text-white tabular-nums">{selected.lastRegistrationDate}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
