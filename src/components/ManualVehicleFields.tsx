import type { ManualVehicleInput } from '../utils/warrantyRules';

interface ManualVehicleFieldsProps {
  value: ManualVehicleInput;
  onChange: (next: ManualVehicleInput) => void;
}

export function ManualVehicleFields({ value, onChange }: ManualVehicleFieldsProps) {
  const update = (field: keyof ManualVehicleInput, nextVal: string) => {
    onChange({ ...value, [field]: nextVal });
  };

  return (
    <div className="space-y-3 rounded-[10px] border border-[#FDB71A]/40 bg-[#FDB71A]/5 p-4">
      <p className="text-[13px] font-semibold text-[#FDB71A]">
        Placa no encontrada: completa los datos del vehículo y cliente final
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="man-brand" className="mb-1 block text-[12px] text-[#C7C9C8]">
            Marca
          </label>
          <input
            id="man-brand"
            type="text"
            value={value.brand}
            onChange={(e) => update('brand', e.target.value)}
            placeholder="Ej: Toyota"
            className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="man-model" className="mb-1 block text-[12px] text-[#C7C9C8]">
            Modelo
          </label>
          <input
            id="man-model"
            type="text"
            value={value.model}
            onChange={(e) => update('model', e.target.value)}
            placeholder="Ej: Corolla"
            className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="man-year" className="mb-1 block text-[12px] text-[#C7C9C8]">
            Año
          </label>
          <input
            id="man-year"
            type="tel"
            inputMode="numeric"
            maxLength={4}
            value={value.year}
            onChange={(e) => update('year', e.target.value.replace(/\D/g, ''))}
            placeholder="2023"
            className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[16px] text-white tabular-nums placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="man-client" className="mb-1 block text-[12px] text-[#C7C9C8]">
            Nombre del cliente final
          </label>
          <input
            id="man-client"
            type="text"
            value={value.clientName}
            onChange={(e) => update('clientName', e.target.value)}
            placeholder="Nombre y apellido"
            className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="man-phone" className="mb-1 block text-[12px] text-[#C7C9C8]">
            Celular del cliente (10 dígitos)
          </label>
          <input
            id="man-phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={value.clientPhone}
            onChange={(e) => update('clientPhone', e.target.value.replace(/\D/g, ''))}
            placeholder="0990001122"
            className="min-h-[44px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[16px] text-white tabular-nums placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
